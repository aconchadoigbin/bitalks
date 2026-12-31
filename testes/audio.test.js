import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fatiar } from '../js/audio/fala.js';

const trecho = (texto) => ({ texto, idioma: null, pausa: 0, palavras: [...texto.matchAll(/\S+/g)].map((m) => ({ inicio: m.index, fim: m.index + m[0].length })) });

test('separa o espanhol citado no meio do português', () => {
  const es = { id: 'es' };
  const f = fatiar(trecho('PUTA É VOCÊ! É “poquito”!'), (t) => t === 'poquito', es);
  assert.deepEqual(f.map((x) => [x.texto.trim(), x.idioma?.id]), [['PUTA É VOCÊ! É', undefined], ['poquito', 'es']]);
  assert.equal(f.reduce((s, x) => s + x.palavras.length, 0), 5);
  assert.equal(fatiar(trecho('Disse “frango”.'), () => false, es).length, 1);
});

test('todo texto em espanhol tem gravação', () => {
  const raiz = new URL('..', import.meta.url);
  const lista = Object.keys(JSON.parse(execFileSync('node', ['ferramentas/listar-falas.js', 'es'], { cwd: raiz })));
  const indice = JSON.parse(readFileSync(new URL('dados/es/audio.json', raiz)));
  assert.deepEqual(lista.filter((k) => !indice[k] || !existsSync(new URL(`assets/audio/es/${indice[k]}`, raiz))), []);
});
