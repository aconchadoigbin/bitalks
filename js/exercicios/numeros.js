// O reconhecimento de fala costuma devolver "20" ou "7:30" no lugar das palavras.
// Para um idioma novo, basta acrescentar uma entrada em CONVERSORES.
const ES = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
const DEZENAS = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };

function es(n) {
  if (n < 30) return ES[n];
  if (n < 100) return DEZENAS[Math.floor(n / 10)] + (n % 10 ? ` y ${ES[n % 10]}` : '');
  if (n === 100) return 'cien';
  return String(n);
}

const CONVERSORES = {
  es: (t) => t
    .replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => {
      const hora = +h === 1 ? 'una' : es(+h);
      if (m === '00') return hora;
      if (m === '30') return `${hora} y media`;
      if (m === '15') return `${hora} y cuarto`;
      return `${hora} y ${es(+m)}`;
    })
    .replace(/\b\d{1,3}\b/g, (n) => es(+n)),
};

export const numerosPorExtenso = (texto, idioma) => (CONVERSORES[idioma] ?? ((t) => t))(texto);
