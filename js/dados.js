// Único lugar que sabe onde o conteúdo mora.
// No arquivo único (BiTalks.html) o conteúdo já vem embutido, porque ali não há fetch.
const buscar = async (caminho) => {
  const embutido = globalThis.BITALKS?.dados[caminho];
  if (embutido) return embutido;
  const r = await fetch(new URL(`../dados/${caminho}`, import.meta.url));
  if (!r.ok) throw new Error(`Não achei dados/${caminho}`);
  return r.json();
};

const cache = new Map();

export async function carregarBase() {
  const [idiomas, falas, visual] = await Promise.all(['idiomas.json', 'bituca-falas.json', 'bituca-visual.json'].map(buscar));
  return { idiomas, falas, visual };
}

export async function carregarIdioma(idioma) {
  if (!cache.has(idioma.id)) {
    const niveis = await Promise.all(idioma.niveis.map(async (n) => ({ ...n, ...(await buscar(n.arquivo)) })));
    const aulas = new Map(), exercicios = new Map();
    for (const n of niveis) for (const a of n.aulas) {
      aulas.set(a.id, { ...a, nivel: n.id });
      for (const e of a.exercicios) exercicios.set(e.id, { ...e, aulaId: a.id });
    }
    cache.set(idioma.id, { idioma, niveis, aulas, exercicios });
  }
  return cache.get(idioma.id);
}
