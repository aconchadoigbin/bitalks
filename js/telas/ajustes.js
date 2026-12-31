import { el } from '../dom.js';
import { escolhasDaBituca } from './idiomas.js';
import { exportar, importar, persistente } from '../armazenamento.js';
import { estadoInicial } from '../progresso.js';
import * as fala from '../audio/fala.js';
import * as mic from '../audio/microfone.js';
import { legenda } from '../audio/legendas.js';

export function telaAjustes(app) {
  const { estado, curso } = app;
  const a = estado.ajustes;
  const mudar = (c, v) => { a[c] = v; fala.configurar(a); app.salvar(); };
  const chave = (c, titulo, nota) => el('label', { class: 'chave' }, el('span', {}, el('b', {}, titulo), el('small', {}, nota)),
    el('input', { type: 'checkbox', id: `aj-${c}`, checked: a[c], onchange: (e) => mudar(c, e.target.checked) }));
  const saida = el('span', {}, `${a.velocidade.toFixed(1).replace('.', ',')}×`);
  const teste = legenda('¡Órale! Así sueno yo.', { idioma: curso.idioma, tag: 'p' });
  const temEspanhol = fala.vozDisponivel(curso.idioma.vozes);

  const texto = el('textarea', { id: 'backup', rows: 4, spellcheck: false, placeholder: 'Cole aqui um backup para restaurar' });
  const recado = el('p', { class: 'aviso', role: 'status' });
  const trocar = (novo) => { app.trocarEstado(novo); };
  let confirma = false;

  return el('main', {},
    el('section', { class: 'cabeca' }, el('h1', {}, 'Ajustes')),
    el('div', { class: 'miolo' },
      escolhasDaBituca(app),
      el('h2', {}, 'Áudio'),
      chave('som', 'Voz ligada', 'Desligada, a legenda continua andando.'),
      chave('vozBituca', 'Bituca fala as broncas', 'Desligada, ela xinga só por escrito.'),
      el('label', { class: 'chave' }, el('span', {}, el('b', {}, 'Velocidade'), saida),
        el('input', { type: 'range', id: 'aj-velocidade', min: 0.6, max: 1.3, step: 0.1, value: a.velocidade,
          oninput: (e) => { mudar('velocidade', +e.target.value); saida.textContent = `${a.velocidade.toFixed(1).replace('.', ',')}×`; } })),
      teste.no,
      el('button', { class: 'botao', type: 'button', onclick: () => fala.falar([teste]) }, 'Testar a voz'),
      !temEspanhol && el('p', { class: 'apoio' }, `Não encontrei uma voz em ${curso.idioma.nome} neste aparelho. Instale uma nas configurações de texto para fala do sistema.`),
      el('p', { class: 'apoio' }, mic.disponivel()
        ? 'Microfone: disponível. Dependendo do navegador, sua fala é enviada ao Google ou à Apple para virar texto. O BiTalks não guarda áudio.'
        : 'Microfone: este navegador não reconhece fala. Responda escrevendo ou tocando.'),
      el('h2', {}, 'Seu progresso'),
      el('p', { class: 'apoio' }, persistente ? 'Fica salvo só neste navegador. Para levar para outro aparelho, copie o backup.' : 'Este navegador bloqueou o salvamento. Copie o backup antes de fechar.'),
      el('div', { class: 'campo' }, el('label', { htmlFor: 'backup' }, 'Backup'), texto),
      el('div', { class: 'dupla' },
        el('button', { class: 'botao', type: 'button', onclick: async () => {
          texto.value = exportar(estado); texto.select();
          try { await navigator.clipboard.writeText(texto.value); recado.textContent = 'Backup copiado. Guarde em um lugar seguro.'; }
          catch { recado.textContent = 'O backup está no campo acima. Copie o texto.'; }
        } }, 'Copiar backup'),
        el('button', { class: 'botao', type: 'button', onclick: () => {
          try { trocar(importar(texto.value)); } catch { recado.textContent = 'Isso não é um backup do BiTalks. Confira se copiou o texto inteiro.'; }
        } }, 'Restaurar')),
      recado,
      el('button', { class: 'botao perigo', type: 'button', onclick: (e) => {
        if (!confirma) { confirma = true; e.target.textContent = 'Tocar de novo apaga tudo'; return; }
        trocar(estadoInicial());
      } }, 'Apagar meu progresso')));
}
