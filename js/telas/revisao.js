import { el } from '../dom.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';
import { novaSessao, ACERTOS_PARA_SAIR } from '../progresso.js';

const POR_RODADA = 10;

export function telaRevisao(app) {
  const { estado, curso, falas } = app;
  const ids = app.errosDoCurso();
  const palco = criarPalco().humor(ids.length ? 'debochada' : 'entediada');
  palco.balao(legenda(dizer(falas, ids.length ? 'revisaoCheia' : 'revisaoVazia', {}, estado.ajustes), { classe: 'principal', tag: 'p' }).no);
  const s = estado.sessao;
  return el('main', {}, palco.no, el('div', { class: 'miolo' },
    el('h1', {}, 'Revisão de erros'),
    el('p', {}, ids.length
      ? `Cada erro sai da lista depois de ${ACERTOS_PARA_SAIR} acertos na revisão, em rodadas diferentes.`
      : 'O que você errar nas aulas aparece aqui para refazer.'),
    ids.length > 0 && el('button', { class: 'botao forte', type: 'button', onclick: () => {
      if (s?.tipo !== 'revisao') {
        estado.sessao = novaSessao({ chave: 'revisao', tipo: 'revisao', titulo: 'Revisão de erros', idioma: curso.idioma.id, ids: ids.slice(0, POR_RODADA) });
        app.salvar();
      }
      app.ir('praticar');
    } }, s?.tipo === 'revisao' ? 'Continuar a revisão' : ids.length > POR_RODADA ? `Revisar ${POR_RODADA} de ${ids.length}` : `Revisar ${ids.length}`),
    s?.tipo === 'aula' && ids.length > 0 && el('p', { class: 'apoio' }, `Começar agora descarta o que falta de “${s.titulo}”.`),
    el('ul', { class: 'lista' }, ids.map((id) => app.itemDeErro(id)))));
}
