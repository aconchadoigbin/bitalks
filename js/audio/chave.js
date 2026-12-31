// Como achar a gravação de um texto: só letras e números, em minúsculas.
export const chaveAudio = (t) => t.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
