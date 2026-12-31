// Regras de pontuação, sequência, erros e histórico. Recebe o estado e o altera.
export const ACERTOS_PARA_SAIR = 2;
const LIMITE_HISTORICO = 200;

export function estadoInicial() {
  return {
    versao: 1,
    comecou: false,
    idioma: null,
    nivel: null,
    ajustes: { boca: 'suja', tratamento: 'n', som: true, vozBituca: true, velocidade: 1 },
    pontos: 0,
    acertos: 0,
    respondidas: 0,
    sequencia: 0,
    melhorSequencia: 0,
    errosSeguidos: 0,
    erros: {},
    aulas: {},
    historico: [],
    sessao: null,
    ultimaVisita: null,
  };
}

export function registrarResposta(estado, { exId, aulaId, idioma, certo, resposta, revisao }, agora = Date.now()) {
  const sequenciaAnterior = estado.sequencia;
  let pontos = 0;
  estado.respondidas++;
  if (certo) {
    estado.acertos++;
    estado.sequencia++;
    estado.errosSeguidos = 0;
    estado.melhorSequencia = Math.max(estado.melhorSequencia, estado.sequencia);
    pontos = (revisao ? 5 : 10) + Math.min(estado.sequencia - 1, 10);
    estado.pontos += pontos;
    const erro = estado.erros[exId];
    if (revisao && erro) {
      erro.acertos++;
      if (erro.acertos >= ACERTOS_PARA_SAIR) delete estado.erros[exId];
    }
  } else {
    estado.sequencia = 0;
    estado.errosSeguidos++;
    const antes = estado.erros[exId];
    estado.erros[exId] = { aulaId, idioma, vezes: (antes?.vezes ?? 0) + 1, acertos: 0, resposta, quando: agora };
  }
  return { pontos, sequencia: estado.sequencia, sequenciaAnterior, errosSeguidos: estado.errosSeguidos };
}

export function novaSessao({ chave, tipo, titulo, idioma, ids }) {
  return { chave, tipo, titulo, idioma, ids, i: 0, acertos: 0, pontos: 0, corrente: 0, maior: 0, erradas: [] };
}

export function avancarSessao(sessao, { exId, certo, pontos }) {
  sessao.i++;
  sessao.pontos += pontos;
  if (certo) {
    sessao.acertos++;
    sessao.corrente++;
    sessao.maior = Math.max(sessao.maior, sessao.corrente);
  } else {
    sessao.corrente = 0;
    sessao.erradas.push(exId);
  }
}

export function encerrarSessao(estado, sessao, agora = Date.now()) {
  const { chave, tipo, titulo, idioma, acertos, pontos, maior, erradas } = sessao;
  const resumo = { chave, tipo, titulo, idioma, acertos, total: sessao.ids.length, pontos, maior, erradas, quando: agora };
  estado.historico.unshift(resumo);
  estado.historico.length = Math.min(estado.historico.length, LIMITE_HISTORICO);
  if (tipo === 'aula') {
    const a = estado.aulas[chave] ?? { vezes: 0, melhor: 0 };
    estado.aulas[chave] = { vezes: a.vezes + 1, melhor: Math.max(a.melhor, acertos / resumo.total) };
  }
  estado.sessao = null;
  return resumo;
}
