import { el, embaralhar } from '../dom.js';
import { legenda } from '../audio/legendas.js';
import { normalizar, semAcento, principal } from './correcao.js';
import { contexto, enunciado, corretorPadrao } from './comum.js';

export function montar(ex, { idioma, frase, aoMudar }) {
  const ctx = contexto(ex, idioma);
  const topo = enunciado(frase('organizar'));
  const alvo = legenda(ex.traducao, { classe: 'principal', pausa: 400, tag: 'p' });
  const palavras = principal(ex.respostas).split(' ').map((p, i) => (i === 0 ? p.toLowerCase() : p));
  const vazio = el('span', { class: 'apoio' }, 'Toque nas palavras ou fale a frase inteira.');
  const mesa = el('div', { class: 'mesa', role: 'group', 'aria-label': 'Sua frase' });
  const banco = el('div', { class: 'chips', role: 'group', 'aria-label': 'Palavras' });
  const chave = (t) => semAcento(normalizar(t, idioma.id));
  let ordem = [];
  let falada = null; // frase dita com palavras que não estão no banco

  const pecas = embaralhar([...palavras, ...(ex.extras ?? [])]).map((texto) => {
    const t = legenda(texto, { idioma, pausa: 120 });
    const p = { texto, t };
    p.no = el('button', { class: 'chip', type: 'button', onclick: () => {
      falada = null;
      ordem = ordem.includes(p) ? ordem.filter((x) => x !== p) : [...ordem, p];
      pintar(); aoMudar();
    } }, t.no);
    return p;
  });
  function pintar() {
    mesa.replaceChildren(...(falada ? [el('p', { class: 'falada', lang: idioma.reconhecimento }, falada)] : ordem.length ? ordem.map((p) => p.no) : [vazio]));
    banco.replaceChildren(...pecas.filter((p) => falada || !ordem.includes(p)).map((p) => p.no));
  }
  pintar();
  return {
    balao: [...ctx.nos, topo.no, alvo.no],
    trechos: [...ctx.trechos, topo, alvo, ...pecas.map((p) => p.t)],
    no: el('div', {}, mesa, banco),
    idiomaVoz: idioma,
    valor: () => falada ?? ordem.map((p) => p.texto).join(' '),
    receberVoz(t) {
      const livres = [...pecas], nova = [];
      for (const dita of normalizar(t, idioma.id).split(' ')) {
        const i = livres.findIndex((p) => chave(p.texto) === semAcento(dita));
        if (i < 0) { ordem = []; falada = t; pintar(); return true; }
        nova.push(...livres.splice(i, 1));
      }
      falada = null; ordem = nova; pintar();
      return true;
    },
    corrigir: corretorPadrao(ex, idioma),
    travar: () => pecas.forEach((p) => { p.no.disabled = true; }),
  };
}
