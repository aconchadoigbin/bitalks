# BiTalks

Espanhol do México com a Bituca, a professora mais desbocada do ramo. HTML, CSS e JavaScript puro, sem servidor próprio nem banco de dados.

## Usar

Abra `BiTalks.html` com dois cliques. É um arquivo só, com aulas, imagens e fontes dentro. Não precisa de site, servidor nem instalação.

## Alterar

Mexa nos arquivos do projeto e gere o arquivo de novo: `npm install` na primeira vez e depois `npm run gerar`. Os testes rodam com `npm test`: use sempre que mexer em `dados/`. Precisa de Node 22 ou mais novo.

Abrir o `index.html` direto não funciona: ele é a versão de desenvolvimento e precisa de `npm start`.

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `dados/` | Aulas, exercícios e falas. Dá para mudar tudo sem tocar no código |
| `js/exercicios/` | Os quatro tipos de exercício e a correção |
| `js/audio/` | Voz, legendas e microfone |
| `js/bituca/` | Reações e escolha das falas |
| `js/telas/` | Uma tela por arquivo |
| `js/progresso.js` | Pontos, sequência, erros e histórico |
| `js/armazenamento.js` | LocalStorage e backup |
| `assets/bituca/` | Imagens da Bituca |

## Adicionar um exercício

Acrescente um item em `exercicios` no arquivo do nível. O `id` precisa ser único e não deve mudar depois, porque o progresso é salvo por ele.

```json
{ "id": "es-ini-voc-9", "tipo": "traducao", "de": "pt", "para": "es",
  "frase": "Quero uma cerveja.",
  "respostas": ["[yo] quiero una (cerveza|chela)"],
  "explicacao": "“Chela” é a gíria.",
  "armadilhas": [{ "se": ["quiero una cereza"], "fala": "Uma CEREJA, porra?", "leve": "Uma cereja?" }] }
```

- `[opcional]` e `(uma|outra)` dentro de `respostas` geram todas as formas aceitas. A primeira forma é a mostrada como certa.
- `armadilhas` são broncas sob medida para um erro específico. `leve` é a versão sem palavrão.
- `trecho` e `trechoPt` põem uma fala antes da pergunta, como nas aulas de conversação.
- `escolha` usa `pergunta`, `opcoes`, `correta` e `idiomaOpcoes`. `completar` usa `frase` com `___`, `traducao`, `opcoes` e `respostas`. `organizar` usa `traducao`, `respostas` e `extras`, que são palavras intrusas.

## Adicionar um idioma

1. Crie `dados/<id>/` com os arquivos dos níveis, no mesmo formato de `dados/es/`.
2. Acrescente o idioma em `dados/idiomas.json`, com os códigos de voz e de reconhecimento de fala.
3. Se quiser que “20” falado conte como “vinte”, inclua o idioma em `js/exercicios/numeros.js`.

## Mudar o desenho da Bituca

Ela é desenhada por código em `ferramentas/desenhar-bituca.py`. Cores, poses e expressões ficam lá, e o comando `python3 ferramentas/desenhar-bituca.py` refaz as imagens (precisa de Pillow e numpy). Também dá para editar os PNGs em um programa de pixel art: cada um é uma tira de 4 quadros de 64 × 72, na ordem normal, piscando, boca entreaberta e boca aberta. `dados/bituca-visual.json` diz qual arquivo vale para cada humor.

## Vozes

O espanhol é gravado em `assets/audio/es/`, com voz sintética livre (Kokoro, licença Apache 2.0). `dados/es/audio.json` liga cada texto ao arquivo. Depois de mudar ou criar exercícios:

1. `node ferramentas/listar-falas.js es > lista.json`
2. `python3 ferramentas/gravar-vozes.py lista.json PASTA_DOS_MODELOS`, que grava só o que falta
3. `node ferramentas/listar-falas.js es --indice`

Texto sem gravação sai na voz do aparelho. Palavra em espanhol entre aspas “assim”, no meio de uma fala em português, usa a gravação.

## Limites conhecidos

- O português sai na voz do aparelho e muda de um para outro.
- O reconhecimento de fala não existe em todos os navegadores. Sem ele, dá para responder escrevendo ou tocando. Alguns navegadores enviam o áudio ao Google ou à Apple para transcrever.
- O progresso fica no navegador usado e pode se perder se o arquivo mudar de pasta. O backup está em Ajustes.
