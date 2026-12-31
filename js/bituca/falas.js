// Escolhe o que a Bituca diz. Os textos ficam em dados/bituca-falas.json.
const TRATAMENTO = { a: 0, o: 1, n: 2 };
const recentes = [];

export function preencher(texto, dados = {}, ajustes = {}) {
  return texto
    .replace(/\{g:([^}]*)\}/g, (_, v) => { const p = v.split('|'); return p[TRATAMENTO[ajustes.tratamento] ?? 2] ?? p[0]; })
    .replace(/\{(\w+)\}/g, (_, c) => c === 'RESPOSTA' ? String(dados.resposta ?? '').toUpperCase() : String(dados[c] ?? ''));
}

export function sortear(lista) {
  const novas = lista.filter((f) => !recentes.includes(f));
  const base = novas.length ? novas : lista;
  const f = base[Math.floor(Math.random() * base.length)];
  recentes.push(f);
  if (recentes.length > 45) recentes.shift();
  return f;
}

export function dizer(falas, situacao, dados, ajustes) {
  const { leve, suja } = falas[situacao];
  const lista = ajustes.boca === 'suja' && suja.length && Math.random() < 0.75 ? suja : leve;
  return preencher(sortear(lista), dados, ajustes);
}

export function dizerArmadilha(armadilha, dados, ajustes) {
  const t = ajustes.boca === 'suja' ? armadilha.fala : armadilha.leve;
  return t ? preencher(t, dados, ajustes) : null;
}

/** Decide a situação e o humor a partir do resultado da resposta. */
export function reagir({ certo, aviso, naoSei, proximidade, resposta, sequencia, sequenciaAnterior, errosSeguidos }) {
  if (certo) {
    if (sequencia > 0 && sequencia % 10 === 0) return { situacao: 'sequencia10', humor: 'euforica', n: sequencia };
    if (sequencia === 5) return { situacao: 'sequencia5', humor: 'euforica', n: 5 };
    if (aviso) return { situacao: aviso === 'enie' ? 'acertoEnie' : 'acertoAcento', humor: 'debochada' };
    if (sequencia === 3) return { situacao: 'sequencia3', humor: 'euforica', n: 3 };
    return { situacao: 'acerto', humor: 'feliz' };
  }
  if (naoSei) return { situacao: 'naoSei', humor: 'entediada' };
  if (sequenciaAnterior >= 5) return { situacao: 'quebraSequencia', humor: 'brava', n: sequenciaAnterior };
  if (errosSeguidos % 3 === 0) return { situacao: 'erros3', humor: 'brava', n: errosSeguidos };
  if (proximidade >= 0.8) return { situacao: 'quase', humor: 'debochada' };
  const curta = resposta.trim().split(/\s+/).length <= 3;
  return { situacao: curta && Math.random() < 0.75 ? 'erroCurto' : 'erro', humor: 'brava' };
}
