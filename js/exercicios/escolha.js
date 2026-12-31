import { el, icone, embaralhar } from '../dom.js';
import { legenda } from '../audio/legendas.js';
import { falar } from '../audio/fala.js';
import { casarOpcao } from './correcao.js';
import { contexto, enunciado } from './comum.js';

export function montar(ex, { idioma, aoMudar }) {
  const estrangeira = ex.idiomaOpcoes !== 'pt';
  const ctx = contexto(ex, idioma);
  const topo = enunciado(ex.pergunta);
  let escolhida = '';
  const opcoes = embaralhar(ex.opcoes).map((texto) => {
    const t = legenda(texto, { idioma: estrangeira ? idioma : null, pausa: 300 });
    const botao = el('button', { class: 'opcao', type: 'button', 'aria-pressed': 'false', onclick: () => marcar(texto) }, t.no);
    const ouvir = el('button', { class: 'mini', type: 'button', 'aria-label': `Ouvir: ${texto}`, onclick: () => falar([t]) }, icone('ouvir'));
    return { texto, t, botao, no: el('div', { class: 'linha-opcao' }, botao, ouvir) };
  });
  function marcar(texto) {
    escolhida = texto;
    opcoes.forEach((o) => o.botao.setAttribute('aria-pressed', String(o.texto === texto)));
    aoMudar();
  }
  return {
    balao: [...ctx.nos, topo.no],
    trechos: [...ctx.trechos, topo, ...opcoes.map((o) => o.t)],
    no: el('div', { class: 'opcoes', role: 'group', 'aria-label': 'Opções' }, opcoes.map((o) => o.no)),
    idiomaVoz: estrangeira ? idioma : null,
    valor: () => escolhida,
    receberVoz(t) {
      const o = casarOpcao(t, opcoes.map((x) => x.texto), estrangeira ? idioma.id : 'pt');
      if (o) marcar(o);
      return Boolean(o);
    },
    corrigir: (valor) => ({ certo: valor === ex.correta, aviso: null, correta: ex.correta, proximidade: 0 }),
    travar: () => opcoes.forEach((o) => {
      o.botao.disabled = true;
      if (o.texto === ex.correta) o.botao.classList.add('certa');
      else if (o.texto === escolhida) o.botao.classList.add('errada');
    }),
  };
}
