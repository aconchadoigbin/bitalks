// O idioma da aula toca gravações (assets/audio). O português, e o que não tiver
// gravação, sai na voz do aparelho.
import { chaveAudio } from './chave.js';
import { iluminar, iluminarPorCaractere, apagar } from './legendas.js';

const sintese = globalThis.speechSynthesis;
const config = { som: true, vozBituca: true, velocidade: 1 };
let vez = 0;
let encerrarAtual = null;
let atual = null; // referência viva: alguns navegadores descartam a fala no meio
let destravado = false;
let gravacoes = { idioma: null, indice: {}, pasta: '' };
const tocador = globalThis.Audio ? new Audio() : null; // um só: o iPhone libera por elemento
const SILENCIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

export const definirGravacoes = (g) => { gravacoes = g; };
const gravacao = (texto) => gravacoes.indice[chaveAudio(texto)];
const endereco = (arquivo) => new URL(arquivo, gravacoes.pasta).href;

/** Deixa os áudios dos trechos no cache, para não haver espera na hora de falar. */
export function preparar(trechos) {
  for (const t of trechos) {
    const a = t.idioma && gravacao(t.texto);
    if (a && gravacoes.pasta.startsWith('http')) fetch(endereco(a)).catch(() => {});
  }
}

export const temVoz = () => Boolean(sintese);
export const configurar = (novo) => Object.assign(config, novo);

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// iPhone só libera a voz depois de uma fala disparada direto por um toque.
export function destravar() {
  if (destravado) return;
  destravado = true;
  if (tocador) { tocador.src = SILENCIO; tocador.play().catch(() => {}); }
  if (!sintese) return;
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
  tocador?.pause();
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

// Toca a gravação e ilumina as palavras conforme o tempo do áudio. Devolve false se não deu para tocar.
function tocarGravacao(t, arquivo, ritmo) {
  return new Promise((pronto) => {
    let acabou = false, quadro = 0;
    const peso = t.palavras.map((p) => 2 + p.fim - p.inicio);
    const soma = peso.reduce((s, x) => s + x, 0);
    const fim = (ok = true) => {
      if (acabou) return;
      acabou = true;
      clearTimeout(relogio);
      cancelAnimationFrame(quadro);
      tocador.onended = tocador.onerror = null;
      apagar(t);
      if (encerrarAtual === fim) encerrarAtual = null;
      pronto(ok !== false);
    };
    const acompanhar = () => {
      if (tocador.duration) {
        let resta = (tocador.currentTime / tocador.duration) * soma;
        const i = peso.findIndex((x) => (resta -= x) < 0);
        iluminar(t, i < 0 ? peso.length - 1 : i);
      }
      quadro = requestAnimationFrame(acompanhar);
    };
    const relogio = setTimeout(() => { if (!tocador.currentTime) { tocador.pause(); fim(false); } }, 6000); // internet travada
    encerrarAtual = fim;
    tocador.onended = () => fim();
    tocador.onerror = () => fim(false);
    tocador.src = endereco(arquivo);
    tocador.defaultPlaybackRate = tocador.playbackRate = ritmo;
    tocador.preservesPitch = true;
    tocador.play().then(() => { if (!acabou) acompanhar(); }, () => fim(false));
  });
}

// Uma fala em português pode citar o idioma da aula entre aspas: “poquito”.
// Cada pedaço vai para a voz certa, sem mexer no texto da tela.
export function fatiar(t, temGravacao = gravacao, idioma = gravacoes.idioma) {
  if (t.idioma || !idioma) return [t];
  const cortes = [];
  let i = 0;
  for (const m of t.texto.matchAll(/“([^”]+)”/g)) {
    if (!temGravacao(m[1])) continue;
    cortes.push([i, m.index, null], [m.index + 1, m.index + 1 + m[1].length, idioma]);
    i = m.index + m[0].length;
  }
  cortes.push([i, t.texto.length, null]);
  return cortes.map(([de, ate, id]) => ({
    texto: t.texto.slice(de, ate), idioma: id, pausa: 0,
    palavras: t.palavras.filter((p) => { const meio = (p.inicio + p.fim) / 2; return meio >= de && meio < ate; })
      .map((p) => ({ ...p, inicio: Math.max(0, p.inicio - de), fim: Math.min(ate, p.fim) - de })),
  })).filter((f) => chaveAudio(f.texto));
}

/** Fala uma lista de trechos em ordem. Devolve false se foi interrompida. */
export async function falar(trechos, { lento = false, bituca = false } = {}) {
  parar();
  const minha = vez;
  const semSom = !config.som || (bituca && !config.vozBituca);
  if (!semSom) await espera(70); // alguns Chrome engolem a fala logo após um cancelamento
  for (const t of trechos) {
    for (const f of fatiar(t)) {
      if (vez !== minha) return false;
      if (!chaveAudio(f.texto)) continue; // só pontuação: nada a dizer
      const ritmo = config.velocidade * (lento ? 0.7 : 1);
      const arquivo = !semSom && tocador && f.idioma && gravacao(f.texto);
      boca(true);
      const tocou = arquivo && await tocarGravacao(f, arquivo, ritmo);
      if (vez !== minha) return false;
      if (!tocou) await falarTrecho(f, { ritmo, tom: f.idioma ? 1 : 1.15, mudo: semSom || !sintese });
      if (vez !== minha) return false;
    }
    boca(false);
    if (t.pausa) await espera(t.pausa);
  }
  return vez === minha;
}
