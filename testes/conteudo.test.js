// Rode depois de mexer em dados/: pega id repetido, resposta impossível e campo faltando.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { corrigir, expandir, principal, normalizar, acharArmadilha } from '../js/exercicios/correcao.js';
import { TIPOS } from '../js/exercicios/index.js';

const ler = (p) => JSON.parse(readFileSync(new URL(`../dados/${p}`, import.meta.url)));
const vistos = new Set();
const unico = (id) => { assert.ok(id && !vistos.has(id), `id repetido ou vazio: ${id}`); vistos.add(id); };

for (const idioma of ler('idiomas.json')) for (const nivel of idioma.niveis) {
  test(`${idioma.id}: ${nivel.id}`, () => {
    for (const aula of ler(nivel.arquivo).aulas) {
      unico(aula.id);
      assert.ok(['vocabulario', 'gramatica', 'expressoes', 'conversacao'].includes(aula.categoria));
      assert.ok(aula.titulo && aula.resumo && aula.explicacao && aula.exemplos.length);
      for (const ex of aula.exercicios) {
        unico(ex.id);
        assert.ok(TIPOS[ex.tipo], `${ex.id}: tipo`);
        assert.ok(ex.explicacao, `${ex.id}: explicação`);
        const o = { idioma: ex.para === 'pt' ? 'pt' : idioma.id };
        if (ex.tipo === 'escolha') {
          assert.equal(ex.opcoes.filter((x) => x === ex.correta).length, 1, `${ex.id}: correta`);
          assert.equal(new Set(ex.opcoes).size, ex.opcoes.length, `${ex.id}: opções repetidas`);
        } else {
          assert.ok(corrigir(principal(ex.respostas), ex.respostas, o).certo, ex.id);
          for (const f of ex.respostas.flatMap(expandir)) assert.ok(!/[[\]()|]/.test(f), `${ex.id}: ${f}`);
        }
        if (ex.tipo === 'completar') {
          assert.equal(ex.frase.split('___').length, 2, ex.id);
          assert.equal(ex.opcoes.filter((x) => corrigir(x, ex.respostas, { ...o, opcoes: ex.opcoes, origem: 'toque' }).certo).length, 1, `${ex.id}: só uma opção pode servir`);
        }
        if (ex.tipo === 'organizar') {
          const chaves = principal(ex.respostas).split(' ').map((p) => normalizar(p, 'es'));
          assert.ok((ex.extras ?? []).every((x) => !chaves.includes(x)), `${ex.id}: extra repetido`);
        }
        for (const a of ex.armadilhas ?? []) for (const s of a.se) {
          assert.equal(acharArmadilha(ex, s, o.idioma), a, ex.id);
          if (ex.respostas) assert.ok(!corrigir(s, ex.respostas, o).certo, `${ex.id}: armadilha é resposta certa`);
        }
      }
    }
  });
}

test('falas e imagens da Bituca', () => {
  const { enunciados, _ajuda, ...falas } = ler('bituca-falas.json');
  for (const [k, v] of Object.entries(falas)) {
    assert.ok(v.leve.length, k);
    for (const f of [...v.leve, ...v.suja]) for (const m of f.matchAll(/\{([^}]*)\}/g))
      assert.match(m[1], /^(g:[^|]+\|[^|]+\|[^|]+|resposta|RESPOSTA|correta|n)$/, f);
  }
  for (const arquivo of Object.values(ler('bituca-visual.json').imagens))
    if (arquivo) assert.ok(existsSync(new URL(`../assets/bituca/${arquivo}`, import.meta.url)), arquivo);
});
