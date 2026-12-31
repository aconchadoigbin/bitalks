import { legenda } from '../audio/legendas.js';
import { contexto, enunciado, campo, corretorPadrao } from './comum.js';

export function montar(ex, { idioma, frase, aoMudar, aoEnviar }) {
  const ida = ex.para !== 'pt';
  const ctx = contexto(ex, idioma);
  const topo = enunciado(frase(ida ? 'traducaoIda' : 'traducaoVolta'));
  const texto = legenda(ex.frase, { idioma: ida ? null : idioma, classe: 'principal', tag: 'p' });
  const c = campo({ id: 'resposta', rotulo: ida ? `Sua resposta em ${idioma.nome}` : 'Sua resposta em português', lang: ida ? idioma.reconhecimento : 'pt-BR', aoMudar, aoEnviar });
  return {
    balao: [...ctx.nos, topo.no, texto.no],
    trechos: [...ctx.trechos, topo, texto],
    no: c.no,
    idiomaVoz: ida ? idioma : null,
    valor: () => c.entrada.value,
    receberVoz: (t) => { c.entrada.value = t; return true; },
    corrigir: corretorPadrao(ex, idioma),
    travar: () => { c.entrada.disabled = true; },
  };
}
