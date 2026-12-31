import test from 'node:test';
import assert from 'node:assert/strict';
import { corrigir, expandir, principal, casarOpcao, extrairLacuna, comparar, acharArmadilha } from '../js/exercicios/correcao.js';

const es = { idioma: 'es' };
test('expande opcionais e alternativas', () => {
  assert.deepEqual(expandir('[yo] quiero (a|b)'), ['quiero a', 'quiero b', 'yo quiero a', 'yo quiero b']);
  assert.equal(principal(['No, gracias. ¿(Cuánto es|x)?']), 'No, gracias. ¿Cuánto es?');
  assert.equal(principal(['[yo] tengo [mucha] hambre']), 'tengo hambre');
});
test('ignora maiúscula, pontuação e perdoa acento avisando', () => {
  assert.equal(corrigir('TENGO hambre!!', ['[yo] tengo hambre'], es).certo, true);
  assert.equal(corrigir('perdi las llaves', ['perdí las llaves'], es).aviso, 'acento');
  assert.equal(corrigir('tengo veinte anos', ['tengo veinte años'], es).aviso, 'enie');
  assert.equal(corrigir('perdi las llaves', ['perdí las llaves'], { ...es, origem: 'voz' }).aviso, null);
});
test('erro de gramática não passa como quase certo', () => {
  assert.equal(corrigir('hablo bien', ['habla bien'], es).certo, false);
  assert.equal(corrigir('', ['x'], es).certo, false);
});
test('acento vale quando é o que diferencia as opções', () => {
  const o = { ...es, opcoes: ['tú', 'tu'] };
  assert.equal(corrigir('tu', ['tú'], { ...o, origem: 'toque' }).certo, false);
  assert.equal(corrigir('tu', ['tú'], { ...o, origem: 'voz' }).certo, true);
});
test('números da transcrição viram palavras', () => {
  assert.equal(corrigir('nos vemos a las 8:00', ['nos vemos a las ocho'], es).certo, true);
  assert.equal(corrigir('quiero 3 de pollo', ['quiero tres de pollo'], es).certo, true);
});
test('entende a opção falada', () => {
  const o = ['Un jugo', 'Un zumo', 'Un sucio'];
  assert.equal(casarOpcao('un jugo', o, 'es'), 'Un jugo');
  assert.equal(casarOpcao('la segunda', o, 'es'), 'Un zumo');
  assert.equal(casarOpcao('helicóptero', o, 'es'), null);
});
test('tira a lacuna da frase inteira', () => {
  assert.equal(extrairLacuna('Yo soy de Brasil', 'Yo ___ de Brasil.', 'es'), 'soy');
  assert.equal(extrairLacuna('soy', 'Yo ___ de Brasil.', 'es'), 'soy');
  assert.equal(extrairLacuna('hace frío ponte la chamarra', 'Hace frío, ponte la ___.', 'es'), 'chamarra');
});
test('marca as palavras erradas', () => {
  assert.deepEqual(comparar('estoy con hambre', 'tengo hambre', 'es').map((p) => p.ok), [false, false, true]);
});
test('reconhece armadilhas', () => {
  assert.ok(acharArmadilha({ armadilhas: [{ se: ['puta'] }] }, 'Puta?', 'es'));
});
