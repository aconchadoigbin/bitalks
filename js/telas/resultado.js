import { el } from '../dom.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';
import { falar } from '../audio/fala.js';

export function telaResultado(app) {
  const r = app.resumo ?? app.estado.historico[0];
  if (!r) { app.ir('inicio'); return el('main'); }
  const taxa = r.acertos / r.total;
  const [situacao, humor] = taxa === 1 ? ['fimPerfeito', 'euforica'] : taxa >= 0.6 ? ['fimBom', 'feliz'] : ['fimRuim', 'entediada'];
  const texto = legenda(dizer(app.falas, situacao, {}, app.estado.ajustes), { classe: 'principal', tag: 'p' });
  const palco = criarPalco().balao(texto.no).humor(humor);
  if (app.resumo) falar([texto], { bituca: true });
  app.resumo = null;
  const numero = (v, t) => el('div', {}, el('b', {}, v), el('span', {}, t));
  return el('main', {}, palco.no,
    el('section', { class: 'numeros' }, numero(`${r.acertos}/${r.total}`, 'acertos'), numero(`+${r.pontos}`, 'pontos'), numero(r.maior, 'maior sequência')),
    el('div', { class: 'miolo' },
      el('h1', {}, r.titulo),
      r.erradas.length > 0 && el('h2', {}, r.erradas.length === 1 ? 'O que você errou' : `Os ${r.erradas.length} que você errou`),
      r.erradas.length > 0 && el('ul', { class: 'lista' }, r.erradas.map((id) => app.itemDeErro(id))),
      el('div', { class: 'dupla' },
        el('button', { class: 'botao', type: 'button', onclick: () => app.ir('inicio') }, 'Outras aulas'),
        app.errosDoCurso().length > 0
          ? el('button', { class: 'botao forte', type: 'button', onclick: () => app.ir('revisao') }, 'Revisar erros')
          : r.tipo === 'aula' && el('button', { class: 'botao forte', type: 'button', onclick: () => app.ir(`aula-${r.chave}`) }, 'Repetir a aula'))));
}
