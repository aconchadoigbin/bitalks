// Um trecho de legenda é um elemento com o texto dividido em palavras,
// mais as informações de que a voz precisa para falar e iluminar cada uma.
import { el } from '../dom.js';

const LANG_PT = 'pt-BR';

export function legenda(texto, { idioma = null, classe = '', pausa = 0, tag = 'span' } = {}) {
  const palavras = [];
  const no = el(tag, { class: `legenda ${classe}`.trim(), lang: idioma?.reconhecimento ?? LANG_PT });
  for (const m of texto.matchAll(/\S+|\s+/g)) {
    if (/^\s/.test(m[0])) { no.append(' '); continue; }
    const p = el('span', { class: 'palavra' }, m[0]);
    palavras.push({ no: p, inicio: m.index, fim: m.index + m[0].length });
    no.append(p);
  }
  return { no, texto, idioma, palavras, pausa };
}

export const silencio = (ms) => ({ no: null, texto: '', palavras: [], pausa: ms });

export function iluminar(trecho, indice) {
  trecho.palavras.forEach((p, i) => p.no.classList.toggle('falando', i === indice));
}
export const iluminarPorCaractere = (trecho, c) => {
  const i = trecho.palavras.findIndex((p) => c < p.fim);
  if (i >= 0) iluminar(trecho, i);
};
export const apagar = (trecho) => iluminar(trecho, -1);
