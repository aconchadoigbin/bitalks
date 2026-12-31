// Correção pura: não toca em tela, áudio nem armazenamento.
import { numerosPorExtenso } from './numeros.js';

export function normalizar(texto, idioma) {
  return numerosPorExtenso(String(texto).toLowerCase().normalize('NFC'), idioma)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '');

// "[yo] quiero (una cerveza|una chela)" vira todas as frases aceitas.
// A primeira é sempre a forma principal: sem os opcionais, com a primeira alternativa.
export function expandir(modelo) {
  const m = modelo.match(/\[([^\]]*)\]|\(([^)]*)\)/);
  if (!m) return [modelo.replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim()];
  const opcoes = m[1] !== undefined ? ['', m[1]] : m[2].split('|');
  return opcoes.flatMap((o) => expandir(modelo.slice(0, m.index) + o + modelo.slice(m.index + m[0].length)));
}

export function principal(respostas) {
  const f = expandir(respostas[0])[0];
  return f.split(' ').length > 2 ? f.replace(/\p{L}/u, (c) => c.toUpperCase()) : f;
}

function distancia(a, b) {
  let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const at = [i];
    for (let j = 1; j <= b.length; j++) {
      at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    ant = at;
  }
  return ant[b.length];
}

export function semelhanca(a, b) {
  const maior = Math.max(a.length, b.length);
  return maior ? 1 - distancia(a, b) / maior : 1;
}

/**
 * origem: 'voz' | 'texto' | 'toque'
 * opcoes: alternativas visíveis. Se a resposta é, letra por letra, outra opção
 * (tu x tú), o acento passa a valer. Por voz não dá para ouvir a diferença.
 */
export function corrigir(resposta, respostas, { idioma, origem = 'texto', opcoes = [] } = {}) {
  const dada = normalizar(resposta, idioma);
  const aceitas = respostas.flatMap(expandir).map((r) => normalizar(r, idioma));
  const correta = principal(respostas);
  if (!dada) return { certo: false, aviso: null, correta, proximidade: 0 };
  if (aceitas.includes(dada)) return { certo: true, aviso: null, correta, proximidade: 1 };

  const lisa = semAcento(dada);
  const ehOutraOpcao = opcoes.some((o) => normalizar(o, idioma) === dada);
  const irma = aceitas.find((a) => semAcento(a) === lisa);
  if (irma && (origem === 'voz' || !ehOutraOpcao)) {
    const aviso = origem === 'voz' ? null : irma.includes('ñ') && !dada.includes('ñ') ? 'enie' : 'acento';
    return { certo: true, aviso, correta, proximidade: 1 };
  }
  const proximidade = Math.max(...aceitas.map((a) => semelhanca(semAcento(a), lisa)));
  return { certo: false, aviso: null, correta, proximidade };
}

export function acharArmadilha(ex, resposta, idioma) {
  const dada = semAcento(normalizar(resposta, idioma));
  return (ex.armadilhas ?? []).find((a) => a.se.some((s) => semAcento(normalizar(s, idioma)) === dada)) ?? null;
}

const ORDEM = [
  ['a', 'uno', 'una', 'um', 'uma', 'primeira', 'primera', 'la primera', 'a primeira', 'opcion uno', 'letra a'],
  ['b', 'be', 'dos', 'dois', 'duas', 'segunda', 'la segunda', 'a segunda', 'opcion dos', 'letra b'],
  ['c', 'ce', 'tres', 'terceira', 'tercera', 'la tercera', 'a terceira', 'opcion tres', 'letra c'],
  ['d', 'de', 'cuatro', 'quatro', 'quarta', 'cuarta', 'la cuarta', 'a quarta', 'opcion cuatro', 'letra d'],
];

// Descobre qual opção a pessoa falou. Conteúdo tem prioridade sobre "a primeira".
export function casarOpcao(texto, opcoes, idioma) {
  const dada = semAcento(normalizar(texto, idioma));
  const lisas = opcoes.map((o) => semAcento(normalizar(o, idioma)));
  const exata = lisas.indexOf(dada);
  if (exata >= 0) return opcoes[exata];
  const pos = ORDEM.findIndex((nomes) => nomes.includes(dada));
  if (pos >= 0 && pos < opcoes.length) return opcoes[pos];
  const notas = lisas.map((o) => semelhanca(o, dada));
  const melhor = Math.max(...notas);
  const empate = notas.filter((n) => n === melhor).length > 1;
  return melhor >= 0.6 && !empate ? opcoes[notas.indexOf(melhor)] : null;
}

// Se a pessoa falou a frase inteira, fica só com o que entrou na lacuna.
export function extrairLacuna(texto, frase, idioma) {
  const dada = normalizar(texto, idioma);
  const [antes, depois] = frase.split('___').map((p) => normalizar(p, idioma));
  const lisa = semAcento(dada);
  const a = semAcento(antes), d = semAcento(depois);
  if (!(a || d) || !lisa.startsWith(a) || !lisa.endsWith(d)) return dada;
  const meio = dada.slice(a.length, dada.length - d.length).trim();
  return meio || dada;
}

// Marca as palavras da resposta que não aparecem na mesma ordem na correta.
export function comparar(resposta, correta, idioma) {
  const palavras = String(resposta).trim().split(/\s+/).filter(Boolean);
  const a = palavras.map((p) => semAcento(normalizar(p, idioma)));
  const b = normalizar(correta, idioma).split(' ').map(semAcento);
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const saida = [];
  let i = 0, j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) { saida.push({ texto: palavras[i], ok: true }); i++; j++; }
    else if (j < b.length && t[i][j + 1] >= t[i + 1][j]) j++;
    else { saida.push({ texto: palavras[i], ok: false }); i++; }
  }
  return saida;
}
