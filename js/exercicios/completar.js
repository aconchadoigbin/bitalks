import { el, embaralhar } from '../dom.js';
import { legenda } from '../audio/legendas.js';
import { extrairLacuna } from './correcao.js';
import { contexto, enunciado, campo, corretorPadrao } from './comum.js';

export function montar(ex, { idioma, frase, aoMudar, aoEnviar }) {
  const ctx = contexto(ex, idioma);
  const topo = enunciado(frase('completar'));
  const [a, d] = ex.frase.split('___');
  const antes = legenda(a, { idioma, pausa: 900 });
  const depois = legenda(d, { idioma });
  const lacuna = el('span', { class: 'lacuna', 'aria-label': 'lacuna' });
  const c = campo({
    id: 'resposta', rotulo: 'A palavra que falta', lang: idioma.reconhecimento, aoEnviar,
    aoMudar: () => { origemToque = false; pintar(); aoMudar(); },
  });
  let origemToque = false;
  const chips = embaralhar(ex.opcoes).map((o) => el('button', {
    class: 'chip', type: 'button', lang: idioma.reconhecimento,
    onclick: () => { c.entrada.value = o; origemToque = true; pintar(); aoMudar(); },
  }, o));
  function pintar() {
    lacuna.textContent = c.entrada.value;
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x.textContent === c.entrada.value)));
  }
  pintar();
  const corretor = corretorPadrao(ex, idioma, { opcoes: ex.opcoes });
  return {
    balao: [...ctx.nos, topo.no, el('p', { class: 'principal' }, antes.no, lacuna, depois.no), el('p', { class: 'apoio' }, ex.traducao)],
    trechos: [...ctx.trechos, topo, antes, depois],
    no: el('div', {}, el('div', { class: 'chips' }, chips), c.no),
    idiomaVoz: idioma,
    valor: () => c.entrada.value,
    receberVoz: (t) => { c.entrada.value = extrairLacuna(t, ex.frase, idioma.id); origemToque = false; pintar(); return true; },
    corrigir: (v, origem) => corretor(v, origemToque ? 'toque' : origem),
    travar: () => { c.entrada.disabled = true; chips.forEach((x) => { x.disabled = true; }); },
  };
}
