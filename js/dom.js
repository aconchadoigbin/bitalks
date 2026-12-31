// Cria elementos sem innerHTML: nada que vem do aluno ou do conteúdo vira marcação.
export function el(tag, props = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'dataset') Object.assign(n.dataset, v);
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list' && !k.startsWith('aria')) n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...filhos.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false));
  return n;
}

const ICONES = {
  ouvir: 'M4 9h4l5-4v14l-5-4H4z M16 9c1.5 1.5 1.5 4.500 0 6 M18.500 6.500c3 3 3 8 0 11',
  mic: 'M9 4h6v9H9z M6 11v2c0 6 12 6 12 0v-2 M12 18v3',
  parar: 'M6 6h12v12H6z',
  sair: 'M5 5l14 14M19 5L5 19',
  aulas: 'M4 5h7v14H4z M13 5h7v14h-7z',
  revisao: 'M19 12a7 7 0 1 1-2-5 M19 3v5h-5',
  historico: 'M5 20V11 M12 20V4 M19 20v-6',
  ajustes: 'M4 7h16 M4 17h16 M9 4v6 M15 14v6',
  ir: 'M9 5l7 7-7 7',
};
export function icone(nome) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', ICONES[nome]);
  s.append(p);
  return s;
}

export function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
