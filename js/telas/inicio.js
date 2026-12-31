import { el, icone } from '../dom.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';

export const CATEGORIAS = { vocabulario: 'Vocabulário', gramatica: 'Gramática', expressoes: 'Expressões', conversacao: 'Conversação' };

export function telaInicio(app) {
  const { estado, curso, falas } = app;
  const dias = estado.ultimaVisita ? Math.floor((Date.now() - estado.ultimaVisita) / 864e5) : 0;
  app.saudacao ??= dias >= 3 ? dizer(falas, 'sumico', { n: dias }, estado.ajustes) : dizer(falas, 'saudacao', {}, estado.ajustes);
  if (estado.ultimaVisita === null || Date.now() - estado.ultimaVisita > 6e4) { estado.ultimaVisita = Date.now(); app.salvar(); }

  const palco = criarPalco();
  palco.balao(legenda(app.saudacao, { classe: 'principal', tag: 'p' }).no);

  const nivel = curso.niveis.find((n) => n.id === estado.nivel) ?? curso.niveis[0];
  const abas = el('div', { class: 'abas', role: 'group', 'aria-label': 'Nível' }, curso.niveis.map((n) =>
    el('button', { type: 'button', 'aria-pressed': String(n === nivel), onclick: () => { estado.nivel = n.id; app.salvar(); app.redesenhar(); } }, n.nome)));

  const numero = (v, rotulo) => el('div', {}, el('b', {}, v.toLocaleString('pt-BR')), el('span', {}, rotulo));
  const s = estado.sessao;
  const quantos = app.errosDoCurso().length;

  return el('main', {},
    palco.no,
    el('section', { class: 'numeros' }, numero(estado.pontos, 'pontos'), numero(estado.sequencia, 'acertos seguidos'), numero(estado.melhorSequencia, 'melhor sequência')),
    el('div', { class: 'miolo' },
      s && s.idioma === curso.idioma.id && el('button', { class: 'faixa', type: 'button', onclick: () => app.ir('praticar') },
        el('span', {}, el('b', {}, 'Continuar de onde parou'), `${s.titulo}: ${s.i} de ${s.ids.length}`), icone('ir')),
      quantos > 0 && el('button', { class: 'faixa', type: 'button', onclick: () => app.ir('revisao') },
        el('span', {}, el('b', {}, quantos === 1 ? '1 erro para revisar' : `${quantos} erros para revisar`), 'Eles não vão se corrigir sozinhos.'), icone('ir')),
      el('div', { class: 'titulo-curso' },
        el('h1', {}, `Aulas de ${curso.idioma.nome}`),
        el('button', { class: 'chip', type: 'button', onclick: () => app.ir('idiomas') }, `${curso.idioma.variante}. Trocar`)),
      abas,
      el('p', { class: 'apoio' }, nivel.resumo),
      el('ul', { class: 'aulas' }, nivel.aulas.map((a) => {
        const feita = estado.aulas[a.id];
        return el('li', {}, el('a', { href: `#aula-${a.id}` },
          el('span', { class: 'cat' }, CATEGORIAS[a.categoria]),
          el('b', {}, a.titulo),
          el('span', { class: 'apoio' }, a.resumo),
          el('span', { class: 'nota' }, feita ? `Melhor: ${Math.round(feita.melhor * 100)}%` : `${a.exercicios.length} exercícios`)));
      }))));
}
