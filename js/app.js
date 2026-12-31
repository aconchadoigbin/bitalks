import { carregarBase, carregarIdioma } from './dados.js';
import * as arm from './armazenamento.js';
import * as fala from './audio/fala.js';
import * as mic from './audio/microfone.js';
import { definirVisual } from './bituca/palco.js';
import { principal } from './exercicios/correcao.js';
import { el, icone } from './dom.js';
import { telaInicio } from './telas/inicio.js';
import { telaIdiomas } from './telas/idiomas.js';
import { telaAula } from './telas/aula.js';
import { telaExercicio } from './telas/exercicio.js';
import { telaResultado } from './telas/resultado.js';
import { telaRevisao } from './telas/revisao.js';
import { telaHistorico } from './telas/historico.js';
import { telaAjustes } from './telas/ajustes.js';

const raiz = document.getElementById('app');
const MENU = [['inicio', 'Aulas', 'aulas'], ['revisao', 'Revisão', 'revisao'], ['historico', 'Histórico', 'historico'], ['ajustes', 'Ajustes', 'ajustes']];
const TELAS = { inicio: telaInicio, idiomas: telaIdiomas, praticar: telaExercicio, resultado: telaResultado, revisao: telaRevisao, historico: telaHistorico, ajustes: telaAjustes };

const app = {
  estado: arm.ler(),
  resumo: null,
  saudacao: null,
  salvar() { arm.salvar(app.estado); },
  ir(rota) { if (location.hash === `#${rota}`) desenhar(); else location.hash = rota; },
  redesenhar: () => desenhar(false),
  async abrirCurso() {
    const idioma = app.idiomas.find((i) => i.id === app.estado.idioma) ?? app.idiomas[0];
    app.curso = await carregarIdioma(idioma);
    fala.definirGravacoes(app.curso.gravacoes);
    // Se o conteúdo mudou desde a última visita, a sessão antiga pode não existir mais.
    const s = app.estado.sessao;
    if (s && (s.idioma !== idioma.id || s.i >= s.ids.length || s.ids.some((id) => !app.curso.exercicios.has(id)))) { app.estado.sessao = null; app.salvar(); }
  },
  async trocarEstado(novo) {
    app.estado = novo;
    app.saudacao = null;
    app.salvar();
    fala.configurar(novo.ajustes);
    await app.abrirCurso();
    app.ir('inicio');
  },
  errosDoCurso() {
    return Object.entries(app.estado.erros)
      .filter(([id]) => app.curso.exercicios.has(id))
      .sort((a, b) => a[1].quando - b[1].quando)
      .map(([id]) => id);
  },
  itemDeErro(id) {
    const ex = app.curso.exercicios.get(id), erro = app.estado.erros[id];
    if (!ex) return null;
    const enunciado = ex.tipo === 'escolha' ? [ex.trecho, ex.pergunta].filter(Boolean).join(' ') : ex.tipo === 'completar' ? ex.frase : ex.frase ?? ex.traducao;
    return el('li', {}, el('b', {}, enunciado),
      el('span', {}, `Certo: ${ex.correta ?? principal(ex.respostas)}`),
      erro && el('small', {}, `Você: ${erro.resposta}. ${erro.acertos ? 'Falta 1 acerto para sair.' : erro.vezes > 1 ? `Errou ${erro.vezes} vezes.` : ''}`));
  },
};

function desenhar(subir = true) {
  fala.parar();
  mic.parar();
  let rota = location.hash.slice(1) || 'inicio';
  if (!app.estado.comecou) rota = 'idiomas';
  if (rota === 'praticar' && !app.estado.sessao) rota = 'inicio';
  const aula = rota.startsWith('aula-') && rota.slice(5);
  const tela = aula ? telaAula(app, aula) : (TELAS[rota] ?? telaInicio)(app);
  const semMenu = rota === 'praticar' || !app.estado.comecou;
  const menu = semMenu ? null : el('nav', { class: 'menu', 'aria-label': 'Principal' }, MENU.map(([r, nome, ic]) =>
    el('a', { href: `#${r}`, 'aria-current': r === rota || (r === 'inicio' && aula) ? 'page' : null }, icone(ic), nome)));
  raiz.replaceChildren(...[tela, menu].filter(Boolean));
  if (subir) scrollTo(0, 0);
}

async function iniciar() {
  try {
    const base = await carregarBase();
    app.idiomas = base.idiomas;
    app.falas = base.falas;
    definirVisual(base.visual);
    fala.configurar(app.estado.ajustes);
    await app.abrirCurso();
    addEventListener('hashchange', () => desenhar());
    addEventListener('click', fala.destravar, { once: true, capture: true });
    addEventListener('pagehide', () => { fala.parar(); mic.parar(); });
    desenhar();
  } catch (e) {
    console.error(e);
    raiz.replaceChildren(el('main', { class: 'miolo' }, el('h1', {}, 'Não consegui carregar as aulas'),
      el('p', {}, location.protocol === 'file:'
        ? 'Este é o código do projeto. Para usar, abra o arquivo BiTalks.html.'
        : 'Confira sua internet e recarregue a página.')));
  }
}
iniciar();
