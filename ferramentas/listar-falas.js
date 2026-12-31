// Lista tudo que o app fala em outro idioma, para gravar. Uso: node ferramentas/listar-falas.js es
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chaveAudio } from '../js/audio/chave.js';
import { principal, expandir } from '../js/exercicios/correcao.js';

// Trechos entre aspas nas falas da Bituca que estão em português, não no idioma da aula.
const EM_PORTUGUES = ['um sujo', 'tenho homem', 'tenho vinte anos', 'e aí?', 'agora mesmo', 'sou um taco', 'vou pegar o ônibus', 'está a fim de...?', 'quando eu tiver',
  'se eu tivesse dinheiro, compraria uma casa', 'comprido', 'não sei'].map(chaveAudio);
const ler = (p) => JSON.parse(readFileSync(new URL(`../dados/${p}`, import.meta.url)));
const falas = new Map();
const por = (texto) => {
  const t = texto.trim(), k = chaveAudio(t);
  // Entre duas versões do mesmo texto, fica a que tem pergunta ou exclamação.
  if (k && (!falas.has(k) || (/[?!]/.test(t) && !/[?!]/.test(falas.get(k))))) falas.set(k, t);
};
const aspas = (texto) => { for (const m of (texto ?? '').matchAll(/“([^”{]+)”/g)) if (!EM_PORTUGUES.includes(chaveAudio(m[1]))) por(m[1]); };

for (const nivel of ler('idiomas.json').find((i) => i.id === process.argv[2]).niveis) for (const a of ler(nivel.arquivo).aulas) {
  aspas(a.explicacao);
  a.exemplos.forEach((e) => por(e.es));
  for (const ex of a.exercicios) {
    aspas(ex.pergunta);
    if (ex.trecho) por(ex.trecho);
    for (const t of ex.armadilhas ?? []) { aspas(t.fala); aspas(t.leve); }
    if (ex.tipo === 'escolha' && ex.idiomaOpcoes !== 'pt') ex.opcoes.forEach(por);
    if (ex.tipo === 'traducao') por(ex.para === 'pt' ? ex.frase : principal(ex.respostas));
    if (ex.tipo === 'completar') {
      ex.frase.split('___').forEach(por);
      ex.opcoes.forEach(por);
      ex.respostas.flatMap(expandir).forEach((r) => { por(r); por(ex.frase.replace('___', r)); });
    }
    if (ex.tipo === 'organizar') { const f = principal(ex.respostas); por(f); f.split(' ').forEach(por); (ex.extras ?? []).forEach(por); }
  }
}
if (process.argv[3] === '--indice') {
  // Depois de gravar: diz ao app qual arquivo é de qual texto.
  const nome = (k) => `${createHash('md5').update(k).digest('hex').slice(0, 10)}.mp3`;
  const idioma = process.argv[2];
  const prontos = [...falas.keys()].filter((k) => existsSync(new URL(`../assets/audio/${idioma}/${nome(k)}`, import.meta.url)));
  writeFileSync(new URL(`../dados/${idioma}/audio.json`, import.meta.url), `${JSON.stringify(Object.fromEntries(prontos.map((k) => [k, nome(k)])), null, 1)}\n`);
  console.log(`${prontos.length} de ${falas.size} falas gravadas`);
} else console.log(JSON.stringify(Object.fromEntries(falas), null, 1));
