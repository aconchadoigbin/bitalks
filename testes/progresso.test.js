import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial, registrarResposta, novaSessao, avancarSessao, encerrarSessao } from '../js/progresso.js';
import { completar, exportar, importar } from '../js/armazenamento.js';
import { reagir, preencher } from '../js/bituca/falas.js';

const r = (e, certo, revisao = false) => registrarResposta(e, { exId: 'x', aulaId: 'a', idioma: 'es', certo, resposta: 'z', revisao });

test('pontos crescem com a sequência e zeram com o erro', () => {
  const e = estadoInicial();
  assert.equal(r(e, true).pontos, 10);
  assert.equal(r(e, true).pontos, 11);
  assert.equal(r(e, false).sequenciaAnterior, 2);
  assert.deepEqual([e.sequencia, e.melhorSequencia, e.pontos], [0, 2, 21]);
});
test('erro só sai da lista depois de dois acertos na revisão', () => {
  const e = estadoInicial();
  r(e, false); r(e, true);
  assert.ok(e.erros.x);
  r(e, true, true); r(e, false, true); r(e, true, true);
  assert.ok(e.erros.x);
  r(e, true, true);
  assert.equal(e.erros.x, undefined);
});
test('sessão vira histórico e guarda a melhor nota', () => {
  const e = estadoInicial();
  for (const certo of [true, false]) {
    e.sessao = novaSessao({ chave: 'a', tipo: 'aula', titulo: 'A', idioma: 'es', ids: ['x'] });
    avancarSessao(e.sessao, { exId: 'x', certo, pontos: 10 });
    encerrarSessao(e, e.sessao);
  }
  assert.deepEqual(e.aulas.a, { vezes: 2, melhor: 1 });
  assert.equal(e.historico.length, 2);
  assert.equal(e.sessao, null);
});
test('dados salvos estranhos não quebram o app, e backup vai e volta', () => {
  assert.equal(completar({ pontos: 'mil', historico: {} }).pontos, 0);
  assert.equal(completar({ ajustes: { boca: 'leve' } }).ajustes.som, true);
  const e = estadoInicial(); e.pontos = 77;
  assert.equal(importar(exportar(e)).pontos, 77);
  assert.throws(() => importar('{"a":1}'));
});
test('reação combina com o desempenho', () => {
  const b = { certo: false, proximidade: 0, resposta: 'puta', sequencia: 0, sequenciaAnterior: 0, errosSeguidos: 1 };
  assert.equal(reagir({ ...b, sequenciaAnterior: 6 }).situacao, 'quebraSequencia');
  assert.equal(reagir({ ...b, errosSeguidos: 3 }).situacao, 'erros3');
  assert.equal(reagir({ ...b, certo: true, sequencia: 5 }).situacao, 'sequencia5');
  assert.equal(preencher('{RESPOSTA}? {g:BURRA|BURRO|X}', { resposta: 'puta' }, { tratamento: 'a' }), 'PUTA? BURRA');
});
