// Para criar um tipo novo: um arquivo com montar() e uma linha aqui.
import { montar as traducao } from './traducao.js';
import { montar as escolha } from './escolha.js';
import { montar as completar } from './completar.js';
import { montar as organizar } from './organizar.js';

export const TIPOS = { traducao, escolha, completar, organizar };
