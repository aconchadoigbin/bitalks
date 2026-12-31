import { el } from '../dom.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';
import * as fala from '../audio/fala.js';

const grupo = (titulo, nome, itens, atual, aoMudar) => el('fieldset', { class: 'escolhas' }, el('legend', {}, titulo),
  itens.map(([valor, rotulo, nota]) => el('label', {},
    el('input', { type: 'radio', name: nome, id: `${nome}-${valor}`, value: valor, checked: valor === atual, onchange: () => aoMudar(valor) }),
    el('span', {}, el('b', {}, rotulo), nota && el('small', {}, nota)))));

export function escolhasDaBituca(app) {
  const a = app.estado.ajustes;
  const mudar = (c) => (v) => { a[c] = v; app.salvar(); app.saudacao = null; };
  return [
    grupo('Como a Bituca te xinga?', 'tratamento', [['a', 'Sua burra'], ['o', 'Seu burro'], ['n', 'Criatura']], a.tratamento, mudar('tratamento')),
    grupo('Quão suja é a boca dela?', 'boca', [['suja', 'Suja', 'Palavrão sem dó'], ['leve', 'Leve', 'Só deboche, dá para ouvir perto da avó']], a.boca, mudar('boca')),
  ];
}

export function telaIdiomas(app) {
  const { estado, idiomas, falas } = app;
  const palco = criarPalco().humor('debochada');
  palco.balao(legenda(dizer(falas, 'apresentacao', {}, { ...estado.ajustes }), { classe: 'principal', tag: 'p' }).no);
  let escolhido = estado.idioma ?? idiomas[0].id;
  const lista = grupo('Que idioma você vai maltratar?', 'idioma',
    idiomas.map((i) => [i.id, i.nomeNativo, `Como se fala no ${i.variante}`]), escolhido, (v) => { escolhido = v; });
  return el('main', {}, palco.no, el('div', { class: 'miolo' },
    el('h1', {}, 'BiTalks'),
    lista,
    !estado.comecou && escolhasDaBituca(app),
    el('button', { class: 'botao forte', type: 'button', onclick: async () => {
      fala.destravar();
      estado.idioma = escolhido;
      estado.comecou = true;
      app.saudacao = null;
      app.salvar();
      await app.abrirCurso();
      app.ir('inicio');
    } }, estado.comecou ? 'Usar este idioma' : 'Bora começar')));
}
