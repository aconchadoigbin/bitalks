import { el } from '../dom.js';

const data = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function telaHistorico({ estado }) {
  const numero = (v, t) => el('div', {}, el('b', {}, v), el('span', {}, t));
  const taxa = estado.respondidas ? `${Math.round((estado.acertos / estado.respondidas) * 100)}%` : '0%';
  return el('main', {},
    el('section', { class: 'cabeca' }, el('h1', {}, 'Histórico')),
    el('section', { class: 'numeros' }, numero(estado.respondidas, 'respostas'), numero(taxa, 'de acerto'), numero(estado.melhorSequencia, 'melhor sequência')),
    el('div', { class: 'miolo' }, estado.historico.length
      ? el('ul', { class: 'lista' }, estado.historico.map((h) => el('li', {},
          el('b', {}, h.titulo), el('small', {}, data.format(h.quando)),
          el('span', { class: 'barra' }, Object.assign(el('i'), { style: `width:${(h.acertos / h.total) * 100}%` })),
          el('span', {}, `${h.acertos} de ${h.total} certos, ${h.pontos} pontos`))))
      : el('p', {}, 'Nada por aqui. Termine uma aula e a sua vergonha fica registrada.')));
}
