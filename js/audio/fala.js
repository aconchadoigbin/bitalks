// Síntese de voz do aparelho. Um trecho pode ter `audio` (caminho de MP3) no futuro:
// basta tocar o arquivo dentro de falarTrecho antes de cair na voz sintetizada.
import { iluminar, iluminarPorCaractere, apagar } from './legendas.js';

const sintese = globalThis.speechSynthesis;
const config = { som: true, vozBituca: true, velocidade: 1 };
let vez = 0;
let encerrarAtual = null;
let atual = null; // referência viva: alguns navegadores descartam a fala no meio
let destravado = false;

export const temVoz = () => Boolean(sintese);
export const configurar = (novo) => Object.assign(config, novo);

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// iPhone só libera a voz depois de uma fala disparada direto por um toque.
export function destravar() {
  if (destravado || !sintese) return;
  destravado = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  sintese.speak(u);
}

function acharVoz(codigos) {
  const limpa = (l) => l.replace('_', '-').toLowerCase();
  const vozes = sintese.getVoices();
  for (const c of codigos.map(limpa)) {
    const v = vozes.find((x) => limpa(x.lang) === c) ?? vozes.find((x) => limpa(x.lang).startsWith(c.split('-')[0] === c ? c : `${c}-`));
    if (v) return v;
  }
  return null;
}
export const vozDisponivel = (codigos) => Boolean(sintese && acharVoz(codigos));

// Enquanto há fala, a Bituca mexe a boca (css/bituca.css).
const boca = (aberta) => document.documentElement.classList.toggle('bituca-fala', aberta);

export function parar() {
  vez++;
  boca(false);
  sintese?.cancel();
  encerrarAtual?.();
}

const duracao = (p, ritmo) => (170 + (p.fim - p.inicio) * 55) / ritmo;

function falarTrecho(t, { ritmo, tom, mudo }) {
  return new Promise((pronto) => {
    let acabou = false;
    const relogios = [];
    const fim = () => {
      if (acabou) return;
      acabou = true;
      relogios.forEach(clearTimeout);
      apagar(t);
      if (encerrarAtual === fim) encerrarAtual = null;
      pronto();
    };
    encerrarAtual = fim;
    const total = t.palavras.reduce((s, p) => s + duracao(p, ritmo), 0);

    // Nem toda voz avisa em que palavra está. Até ela avisar, a legenda segue uma estimativa.
    const estimar = () => {
      let quando = 0;
      t.palavras.forEach((p, i) => {
        relogios.push(setTimeout(() => iluminar(t, i), quando));
        quando += duracao(p, ritmo);
      });
    };

    if (mudo) { estimar(); relogios.push(setTimeout(fim, total)); return; }

    const codigos = t.idioma?.vozes ?? ['pt-BR', 'pt'];
    // Tudo em maiúsculas faz algumas vozes soletrarem.
    const u = new SpeechSynthesisUtterance(t.texto.toLowerCase());
    const voz = acharVoz(codigos);
    if (voz) u.voice = voz;
    u.lang = voz?.lang ?? codigos[0];
    u.rate = ritmo;
    u.pitch = tom;
    let comecou = false, avisa = false;
    u.onstart = () => { comecou = true; estimar(); };
    u.onboundary = (e) => {
      if (e.name && e.name !== 'word') return;
      if (!avisa) { avisa = true; relogios.splice(0).forEach(clearTimeout); relogios.push(setTimeout(fim, total * 3 + 4000)); }
      iluminarPorCaractere(t, e.charIndex);
    };
    let semVoz = false;
    // Sem voz instalada, a legenda e a boca seguem no ritmo estimado.
    const seguirSemVoz = () => {
      if (acabou || semVoz) return;
      semVoz = true;
      estimar();
      relogios.push(setTimeout(fim, total));
    };
    u.onend = () => { if (!semVoz) fim(); };
    u.onerror = (e) => { if (comecou || ['canceled', 'interrupted'].includes(e.error)) { if (!semVoz) fim(); } else seguirSemVoz(); };
    atual = u;
    sintese.speak(u);
    // Alguns navegadores não avisam que falta voz: só ficam calados.
    relogios.push(setTimeout(() => {
      if (comecou || semVoz) return;
      seguirSemVoz();
      sintese.cancel();
    }, 2500));
    relogios.push(setTimeout(fim, total * 3 + 6000));
  });
}

/** Fala uma lista de trechos em ordem. Devolve false se foi interrompida. */
export async function falar(trechos, { lento = false, bituca = false } = {}) {
  parar();
  const minha = vez;
  const mudo = !sintese || !config.som || (bituca && !config.vozBituca);
  if (!mudo) await espera(70); // alguns Chrome engolem a fala logo após um cancelamento
  for (const t of trechos) {
    if (vez !== minha) return false;
    if (t.texto) {
      boca(true);
      await falarTrecho(t, { ritmo: config.velocidade * (lento ? 0.6 : 1), tom: t.idioma ? 1 : 1.15, mudo });
    }
    if (vez !== minha) return false;
    boca(false);
    if (t.pausa) await espera(t.pausa);
  }
  return vez === minha;
}
