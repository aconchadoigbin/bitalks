import { el, icone } from '../dom.js';
import { TIPOS } from '../exercicios/index.js';
import { acharArmadilha, comparar } from '../exercicios/correcao.js';
import { registrarResposta, avancarSessao, encerrarSessao } from '../progresso.js';
import { criarPalco } from '../bituca/palco.js';
import { dizer, dizerArmadilha, preencher, reagir, sortear } from '../bituca/falas.js';
import { legenda } from '../audio/legendas.js';
import * as fala from '../audio/fala.js';
import * as mic from '../audio/microfone.js';

export function telaExercicio(app) {
  const { estado, falas, curso } = app;
  const sessao = estado.sessao;
  const { idioma } = curso;
  const tela = el('main', { class: 'exercicio' });

  function mostrar() {
    const ex = curso.exercicios.get(sessao.ids[sessao.i]);
    let origem = 'texto', respondido = false;
    const palco = criarPalco().humor('falando');

    const barra = el('progress', { max: sessao.ids.length, value: sessao.i, 'aria-label': 'Progresso da aula' });
    const topo = el('header', { class: 'topo-ex' },
      el('button', { class: 'mini', type: 'button', 'aria-label': 'Sair da aula', onclick: () => app.ir('inicio') }, icone('sair')),
      barra,
      el('span', { class: 'placar', title: 'Acertos seguidos' }, el('b', {}, estado.sequencia), ' seguidos'));

    const conferir = el('button', { class: 'botao forte', type: 'button', disabled: true, onclick: () => responder() }, 'Conferir');
    const naoSei = el('button', { class: 'botao', type: 'button', onclick: () => responder(true) }, 'Não sei');
    const aviso = el('p', { class: 'aviso', role: 'status' });
    const rotuloMic = el('span');
    const botaoMic = el('button', { class: 'mic', type: 'button', onclick: escutar }, icone('mic'), rotuloMic);

    const tipo = TIPOS[ex.tipo](ex, {
      idioma,
      frase: (chave) => preencher(sortear(falas.enunciados[chave]), { idioma: idioma.nome }),
      aoMudar: () => { origem = 'texto'; mic.parar(); pintarMic(false); conferir.disabled = !tipo.valor().trim(); },
      aoEnviar: () => { if (!respondido && tipo.valor().trim()) responder(); },
    });

    const pintarMic = (ouvindo) => {
      botaoMic.classList.toggle('ouvindo', ouvindo);
      rotuloMic.textContent = ouvindo ? 'Ouvindo. Toque para terminar' : `Responder falando em ${tipo.idiomaVoz ? idioma.nome : 'português'}`;
      botaoMic.hidden = !mic.disponivel();
    };
    pintarMic(false);
    if (!mic.disponivel()) aviso.textContent = 'Este navegador não reconhece fala. Responda escrevendo ou tocando.';

    async function escutar() {
      if (mic.ouvindo()) { mic.concluir(); return; }
      fala.parar();
      aviso.textContent = '';
      pintarMic(true);
      const r = await mic.ouvir(tipo.idiomaVoz?.reconhecimento ?? 'pt-BR', (parcial) => { aviso.textContent = `Você disse: “${parcial}”`; });
      if (respondido || !tela.contains(botaoMic)) return;
      if (mic.ouvindo()) return;
      pintarMic(false);
      if (r.alternativas.length) {
        // O reconhecedor dá vários palpites: se um deles é a resposta certa, vale esse.
        const aceita = r.alternativas.find((a) => tipo.receberVoz(a) && tipo.corrigir(tipo.valor(), 'voz').certo);
        const entendeu = aceita ? true : tipo.receberVoz(r.alternativas[0]);
        aviso.textContent = `Você disse: “${aceita ?? r.alternativas[0]}”`;
        if (entendeu) { origem = 'voz'; conferir.disabled = false; conferir.focus(); return; }
        conferir.disabled = !tipo.valor();
      } else if (r.erro) { aviso.textContent = r.erro; return; }
      else if (!r.vazio) return;
      aviso.textContent = `${aviso.textContent} ${dizer(falas, 'naoEntendi', {}, estado.ajustes)}`.trim();
    }

    const pe = el('footer', { class: 'pe-ex' }, aviso, botaoMic, el('div', { class: 'dupla' }, naoSei, conferir));
    const ouvirDeNovo = el('div', { class: 'ouvir' },
      el('button', { class: 'chip', type: 'button', onclick: () => tocar() }, icone('ouvir'), 'Ouvir de novo'),
      el('button', { class: 'chip', type: 'button', onclick: () => tocar(true) }, 'Mais devagar'));
    const area = el('div', { class: 'resposta' }, ouvirDeNovo, tipo.no);

    const tocar = (lento) => { mic.parar(); pintarMic(false); return fala.falar(tipo.trechos, { lento }); };

    function responder(desistiu = false) {
      if (respondido) return;
      respondido = true;
      mic.parar();
      const resposta = desistiu ? '' : tipo.valor().trim();
      const r = tipo.corrigir(resposta, origem);
      const reg = registrarResposta(estado, {
        exId: ex.id, aulaId: ex.aulaId, idioma: idioma.id, certo: r.certo, resposta: resposta || 'Não sei', revisao: sessao.tipo === 'revisao',
      });
      avancarSessao(sessao, { exId: ex.id, certo: r.certo, pontos: reg.pontos });
      app.salvar();

      const dados = { resposta: resposta.replace(/[.!?¡¿]+$/g, ''), correta: r.correta };
      const reacao = reagir({ ...r, ...reg, naoSei: desistiu, resposta });
      const armadilha = !r.certo && !desistiu && acharArmadilha(ex, resposta, idioma.id);
      const texto = (armadilha && dizerArmadilha(armadilha, dados, estado.ajustes))
        || dizer(falas, reacao.situacao, { ...dados, n: reacao.n }, estado.ajustes);
      const bronca = legenda(texto, { classe: 'principal', pausa: 250, tag: 'p' });
      palco.balao(bronca.no).humor(armadilha ? 'brava' : reacao.humor);

      const estrangeira = tipo.idiomaVoz ? idioma : null;
      const frase = ex.tipo === 'completar' ? ex.frase.replace('___', r.certo && !r.aviso ? resposta : r.correta) : r.correta;
      const certa = legenda(frase, { idioma: estrangeira });
      fala.preparar([certa]);
      const marcas = !r.certo && resposta && ex.tipo !== 'escolha'
        ? comparar(resposta, r.correta, idioma.id).flatMap((p) => [p.ok ? p.texto : el('mark', {}, p.texto), ' ']) : resposta;
      const continuar = el('button', { class: 'botao forte', type: 'button', onclick: seguir }, sessao.i < sessao.ids.length ? 'Continuar' : 'Ver o estrago');

      barra.value = sessao.i;
      topo.querySelector('.placar b').textContent = estado.sequencia;
      tipo.travar();
      ouvirDeNovo.remove();
      area.append(el('section', { class: `correcao ${r.certo ? 'ok' : 'nao'}`, role: 'status' },
        el('h2', {}, r.certo ? `Certo, +${reg.pontos} pontos` : desistiu ? 'A resposta era' : 'Errado'),
        !r.certo && !desistiu && el('p', {}, el('small', {}, 'Você: '), marcas),
        el('p', { class: 'certa-frase' }, certa.no,
          el('button', { class: 'mini', type: 'button', 'aria-label': 'Ouvir a resposta certa', onclick: () => fala.falar([certa]) }, icone('ouvir'))),
        el('p', {}, ex.explicacao)));
      pe.replaceChildren(continuar);
      continuar.focus({ preventScroll: true });
      tela.scrollTo?.({ top: 0 });
      scrollTo({ top: 0, behavior: 'smooth' });
      falarReacao(bronca, certa);
    }

    async function falarReacao(bronca, certa) {
      if (await fala.falar([bronca], { bituca: true })) fala.falar([certa]);
    }

    function seguir() {
      fala.parar();
      if (sessao.i < sessao.ids.length) { mostrar(); scrollTo(0, 0); return; }
      app.resumo = encerrarSessao(estado, sessao);
      app.salvar();
      app.ir('resultado');
    }

    palco.balao(...tipo.balao);
    fala.preparar(tipo.trechos);
    tela.replaceChildren(topo, palco.no, area, pe);
    tocar();
  }

  mostrar();
  return tela;
}
