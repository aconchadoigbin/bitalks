import { el, icone } from '../dom.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';
import { falar } from '../audio/fala.js';
import { novaSessao } from '../progresso.js';
import { CATEGORIAS } from './inicio.js';

export function telaAula(app, id) {
  const { curso, estado, falas } = app;
  const aula = curso.aulas.get(id);
  if (!aula) { app.ir('inicio'); return el('main'); }
  const palco = criarPalco().humor('debochada');
  palco.balao(legenda(dizer(falas, 'inicioAula', {}, estado.ajustes), { classe: 'principal', tag: 'p' }).no);
  const explicacao = legenda(aula.explicacao, { tag: 'p' });
  const exemplos = aula.exemplos.map((e) => ({ ...e, t: legenda(e.es, { idioma: curso.idioma, pausa: 500 }) }));
  const outra = estado.sessao && estado.sessao.chave !== id;
  const continua = estado.sessao?.chave === id;

  return el('main', {}, palco.no, el('div', { class: 'miolo' },
    el('a', { class: 'voltar', href: '#inicio' }, 'Todas as aulas'),
    el('p', { class: 'cat' }, CATEGORIAS[aula.categoria]),
    el('h1', {}, aula.titulo),
    explicacao.no,
    el('div', { class: 'ouvir' },
      el('button', { class: 'chip', type: 'button', onclick: () => falar([explicacao]) }, icone('ouvir'), 'Ouvir a explicação'),
      el('button', { class: 'chip', type: 'button', onclick: () => falar(exemplos.map((e) => e.t)) }, icone('ouvir'), 'Ouvir os exemplos')),
    el('ul', { class: 'exemplos' }, exemplos.map((e) => el('li', {},
      el('button', { class: 'mini', type: 'button', 'aria-label': `Ouvir: ${e.es}`, onclick: () => falar([e.t]) }, icone('ouvir')),
      el('span', {}, el('b', {}, e.t.no), el('small', {}, e.pt))))),
    outra && el('p', { class: 'apoio' }, `Começar aqui descarta o que falta de “${estado.sessao.titulo}”.`),
    el('button', { class: 'botao forte', type: 'button', onclick: () => {
      if (!continua) {
        estado.sessao = novaSessao({ chave: id, tipo: 'aula', titulo: aula.titulo, idioma: curso.idioma.id, ids: aula.exercicios.map((e) => e.id) });
        app.salvar();
      }
      app.ir('praticar');
    } }, continua ? `Continuar do ${estado.sessao.i + 1}º exercício` : `Começar os ${aula.exercicios.length} exercícios`)));
}
