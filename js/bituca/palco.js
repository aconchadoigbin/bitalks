// O palco: moldura da Bituca, balão e reação visual.
import { el } from '../dom.js';

let visual = { imagens: {}, substituto: {} };
export const definirVisual = (v) => { visual = v; };

const DESCRICAO = {
  neutra: 'Bituca sentada, com uma sobrancelha levantada', falando: 'Bituca apontando para o balão', feliz: 'Bituca sorrindo de olhos fechados',
  euforica: 'Bituca de patas para cima, com a bolinha no ar', brava: 'Bituca furiosa, com a pata na cintura',
  debochada: 'Bituca olhando de lado, com cara de deboche', entediada: 'Bituca de costas para você',
};

export function criarPalco({ compacto = false } = {}) {
  const imagem = el('div', { class: 'sprite', hidden: true }); // tira de 4 quadros: normal, piscando, boca meio aberta, aberta
  const cara = el('b', { 'aria-hidden': 'true' });
  const espera = el('small', {}, 'Bituca a caminho');
  const retrato = el('div', { class: 'retrato', role: 'img' }, cara, espera, imagem);
  const conteudo = el('div', { class: 'balao-texto' });
  const balao = el('div', { class: 'balao' }, conteudo);
  const confete = el('div', { class: 'confete', 'aria-hidden': 'true' });
  const no = el('section', { class: `palco${compacto ? ' compacto' : ''}` }, confete, retrato, balao);

  const palco = {
    no,
    humor(h) {
      const arquivo = visual.imagens[h] ?? visual.imagens.neutra;
      imagem.hidden = !arquivo;
      cara.hidden = espera.hidden = Boolean(arquivo);
      if (arquivo) imagem.style.backgroundImage = `url("${globalThis.BITALKS?.imagens[arquivo] ?? new URL(`../../assets/bituca/${arquivo}`, import.meta.url)}")`;
      retrato.classList.toggle('vazio', !arquivo);
      cara.textContent = visual.substituto[h] ?? '';
      retrato.setAttribute('aria-label', arquivo ? DESCRICAO[h] : 'Espaço da foto da Bituca');
      delete no.dataset.humor;
      void no.offsetWidth; // reinicia a animação mesmo com humor repetido
      no.dataset.humor = h;
      confete.replaceChildren(...(h === 'feliz' || h === 'euforica'
        ? Array.from({ length: h === 'euforica' ? 40 : 18 }, () => {
            const i = el('i');
            i.style.cssText = `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.4}s;--giro:${Math.random() * 90 - 45}px`;
            return i;
          })
        : []));
      return palco;
    },
    balao(...nos) { conteudo.replaceChildren(...nos.flat().filter(Boolean)); return palco; },
  };
  return palco.humor('neutra');
}
