# Base da Chapa Quente

Esta pasta foi criada em 17/11/2026, quando os episódios já postados foram apagados a pedido do usuário. É daqui que se copia tudo para fazer um episódio novo. Os episódios não servem mais de modelo.

## Como começar um episódio

1. Crie a pasta `culinaria/episodios/NN-slug/`.
2. Copie para ela os módulos de que a cena precisa (todos aceitam cópia direta):
   - **Sempre:** `modelos.js`, `efeitos.js` e `calmo.js`. A classe `Cozinheira`, em `modelos.js`, é a personagem de sempre; nunca a redesenhe.
   - **Receita do formato atual (Ep. 49–53):** `acoes.js` (ações da Cozinheira), `inset.js` (InsetChef), `bisteca.js`, `bife.js`, `cuscuz.js` e `pecas49.js` (jarra, xícara).
   - **Peças extras:** `porco.js` (Ep. 46), `vaca.js` e `cenarios.js` (Ep. 47, curiosidade do leite) e `duelo.js` (Ep. 48, mesa do duelo).
   - **Duelo:** os políticos estão em `culinaria/politicos/personagens.js`, e as fichas das cabeças em `culinaria/politicos/fichas/`. Lá já tem `erika-hilton.json` e `lucas-pavanato.json`, do Ep. 48.
3. Use como ponto de partida a cena-modelo da linha:
   - **Receita:** `modelo-receita-cena.js` (Ep. 53, pipoca de panela). Ela importa `./pecas53.js`, que está aqui como `modelo-receita-pecas53.js`. Na pasta nova, crie o `pecasNN.js` do prato e troque o import.
   - **Curiosidade:** `modelo-curiosidade-cena.js` (Ep. 47, leite). Há também `episodios/00-exemplo-queijo/`.
   - **Duelo:** `modelo-duelo-cena.js` (Ep. 48). Há também `episodios/00-exemplo-duelo/`.
4. Formatos de texto para seguir:
   - `modelo-receita-roteiro.md`, o roteiro do Ep. 53;
   - `modelo-receita-storyboard.md`, o storyboard de ações.

## Capa

`capa.js` importa a cena do episódio como `./cena-ep.js`. O passo a passo está no comentário do topo do arquivo.

## Quando atualizar

Se um episódio melhorar um módulo daqui (por exemplo, um conserto em `modelos.js`), copie a versão nova de volta para `base/` antes da faxina do episódio.
