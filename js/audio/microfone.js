const Reconhecedor = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
let ativo = null;
let bloqueado = false;

export const disponivel = () => Boolean(Reconhecedor) && !bloqueado;
export const ouvindo = () => Boolean(ativo);

const MOTIVOS = {
  'not-allowed': 'O microfone está bloqueado. Libere nas permissões do navegador, ou responda escrevendo ou tocando.',
  'service-not-allowed': 'Este navegador não liberou o reconhecimento de fala. Responda escrevendo ou tocando.',
  'audio-capture': 'Não encontrei um microfone neste aparelho.',
  network: 'O reconhecimento de fala precisa de internet, e ela falhou.',
  'language-not-supported': 'Este navegador não reconhece fala neste idioma.',
  'no-speech': null,
  aborted: null,
};

/** Resolve com { alternativas: [...] } ou { alternativas: [], erro, vazio } */
export function ouvir(lang, aoFalar) {
  parar();
  return new Promise((pronto) => {
    const r = new Reconhecedor();
    let alternativas = [], erro = null, cancelado = false;
    r.lang = lang;
    r.interimResults = true;
    r.maxAlternatives = 4;
    r.continuous = false;
    r.onresult = (e) => {
      const partes = [...e.results];
      aoFalar(partes.map((p) => p[0].transcript).join(' ').trim());
      const ultima = partes.at(-1);
      const antes = partes.slice(0, -1).map((p) => p[0].transcript).join(' ');
      alternativas = [...ultima].map((a) => `${antes} ${a.transcript}`.trim()).filter(Boolean);
    };
    r.onerror = (e) => {
      if (e.error === 'aborted') cancelado = true;
      erro = e.error in MOTIVOS ? MOTIVOS[e.error] : 'O microfone falhou. Tente de novo.';
      if (['not-allowed', 'service-not-allowed'].includes(e.error)) bloqueado = true;
    };
    r.onend = () => {
      if (ativo === r) ativo = null;
      pronto({ alternativas, erro, vazio: !alternativas.length && !erro && !cancelado });
    };
    ativo = r;
    try { r.start(); } catch { ativo = null; pronto({ alternativas: [], erro: 'O microfone falhou. Tente de novo.' }); }
  });
}

export const concluir = () => ativo?.stop();   // termina e usa o que já ouviu
export function parar() { const r = ativo; ativo = null; r?.abort(); }
