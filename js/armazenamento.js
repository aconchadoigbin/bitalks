import { estadoInicial } from './progresso.js';

const CHAVE = 'bitalks.estado';

// Junta o que foi salvo com o estado padrão, para que versões futuras
// possam criar campos novos sem quebrar o progresso de ninguém.
export function completar(salvo) {
  const base = estadoInicial();
  if (!salvo || typeof salvo !== 'object' || Array.isArray(salvo)) return base;
  const saida = { ...base };
  for (const c of Object.keys(base)) {
    const v = salvo[c];
    if (v === undefined || v === null) continue;
    if (base[c] === null) saida[c] = v;
    else if (Array.isArray(base[c]) === Array.isArray(v) && typeof base[c] === typeof v) saida[c] = v;
  }
  saida.ajustes = { ...base.ajustes, ...saida.ajustes };
  saida.versao = base.versao;
  return saida;
}

let memoria = null; // usado quando o navegador bloqueia o LocalStorage
export let persistente = true;

export function ler() {
  try { return completar(JSON.parse(localStorage.getItem(CHAVE))); }
  catch { return completar(memoria); }
}

export function salvar(estado) {
  memoria = estado;
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); persistente = true; }
  catch { persistente = false; }
}

export const exportar = (estado) => JSON.stringify({ app: 'bitalks', estado });

export function importar(texto) {
  const d = JSON.parse(texto);
  if (d?.app !== 'bitalks' || typeof d.estado !== 'object') throw new Error('Este texto não é um backup do BiTalks.');
  return completar(d.estado);
}
