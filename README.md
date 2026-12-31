# BiTalks

Espanhol do México com a Bituca, a professora mais desbocada do ramo. HTML, CSS e JavaScript puro, sem servidor próprio nem banco de dados.

## Publicar no GitHub Pages

1. Crie um repositório e envie o conteúdo desta pasta, com `index.html` na raiz.
2. No repositório, abra **Settings > Pages**.
3. Em **Source**, escolha **Deploy from a branch**, depois `main` e `/ (root)`, e salve.
4. Em alguns minutos o endereço aparece nessa mesma página.

O microfone exige HTTPS, que o GitHub Pages já oferece.

## Testar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura das aulas. Dentro da pasta, rode `python3 -m http.server 8080` e abra `http://localhost:8080`.

Testes, com Node 22 ou mais novo: `npm test`. Rode sempre que mexer em `dados/`: eles acham id repetido, resposta impossível e campo faltando.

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

## Limites conhecidos

- A voz é a do aparelho e muda de um para outro. Falta a de espanhol? Instale nas configurações de texto para fala do sistema.
- O reconhecimento de fala não existe em todos os navegadores. Sem ele, dá para responder escrevendo ou tocando. Alguns navegadores enviam o áudio ao Google ou à Apple para transcrever.
- O progresso fica só no navegador usado. O backup está em Ajustes.
- As fontes vêm do Google Fonts. Sem internet, entram as do sistema.
