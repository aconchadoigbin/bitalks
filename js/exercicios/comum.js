import { el } from '../dom.js';
import { legenda } from '../audio/legendas.js';
import { corrigir } from './correcao.js';

// Fala do outro personagem, usada nas aulas de conversação e em algumas expressões.
export function contexto(ex, idioma) {
  if (!ex.trecho) return { nos: [], trechos: [] };
  const t = legenda(ex.trecho, { idioma, classe: 'principal', pausa: 350, tag: 'p' });
  const nos = [t.no];
  if (ex.trechoPt) nos.push(el('details', { class: 'traduzir' }, el('summary', {}, 'Não entendi, traduz'), el('p', {}, ex.trechoPt)));
  return { nos, trechos: [t] };
}

export const enunciado = (texto) => legenda(texto, { classe: 'enunciado', pausa: 250, tag: 'p' });

export function campo({ id, rotulo, lang, aoMudar, aoEnviar }) {
  const entrada = el('input', {
    id, type: 'text', lang, autocomplete: 'off', spellcheck: false, autocapitalize: 'none', enterKeyHint: 'done',
    oninput: aoMudar, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); aoEnviar(); } },
  });
  entrada.setAttribute('autocorrect', 'off');
  return { entrada, no: el('div', { class: 'campo' }, el('label', { htmlFor: id }, rotulo), entrada) };
}

export const corretorPadrao = (ex, idioma, extra = {}) => (valor, origem) =>
  corrigir(valor, ex.respostas, { idioma: idioma.id, origem, ...extra });
