// Junta o projeto inteiro em BiTalks.html, que abre com dois cliques.
import { readFileSync as ler, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const texto = (p) => ler(raiz + p, 'utf8');
const embutir = (p, tipo) => `data:${tipo};base64,${ler(raiz + p).toString('base64')}`;
const json = (p) => JSON.parse(texto(`dados/${p}`));

const dados = {};
for (const p of ['idiomas.json', 'bituca-falas.json', 'bituca-visual.json']) dados[p] = json(p);
for (const i of dados['idiomas.json']) { if (i.audios) dados[i.audios] = json(i.audios); }
for (const i of dados['idiomas.json']) for (const n of i.niveis) dados[n.arquivo] = json(n.arquivo);
const imagens = Object.fromEntries(readdirSync(`${raiz}assets/bituca`).filter((f) => f.endsWith('.png')).map((f) => [f, embutir(`assets/bituca/${f}`, 'image/png')]));

const { outputFiles } = await build({
  entryPoints: [`${raiz}js/app.js`], bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8',
  define: { 'import.meta.url': 'location.href' },
});
const seguro = (s) => s.replace(/<\/(script)/gi, '<\\/$1');

let html = texto('index.html')
  .replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, p) =>
    `<style>\n${texto(p).replace(/url\(\.\.\/(assets\/fontes\/[^)]+)\)/g, (_m, f) => `url(${embutir(f, 'font/woff2')})`)}</style>`)
  .replaceAll('assets/bituca/icone.png', () => imagens['icone.png'])
  .replace('<script type="module" src="js/app.js"></script>', () =>
    `<script>globalThis.BITALKS=${JSON.stringify({ dados, imagens, audios: 'https://cdn.jsdelivr.net/gh/aconchadoigbin/bitalks@app/assets/audio/' }).replace(/</g, '\\u003c')};</script>\n<script>\n${seguro(outputFiles[0].text)}</script>`);

const fora = html.match(/(?:src|href)="(?!data:|#)[^"]+"/g);
if (fora) throw new Error(`Ficou dependência de fora: ${fora}`);
writeFileSync(`${raiz}BiTalks.html`, html);
console.log(`BiTalks.html: ${Math.round(html.length / 1024)} KB`);
