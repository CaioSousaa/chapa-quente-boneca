# Animação 2D: comentários de filmes

Roteiros para vídeos curtos em animação 2D que comentam filmes. Cada vídeo:
1. apresenta os pontos da crítica;
2. mostra o que o público está dizendo (X, notas de público, bilheteria);
3. levanta uma questão;
4. chama quem assiste para comentar.

## Canal

**Me Devolve o Ingresso** (@medevolveoingresso). A foto de perfil fica em `canal/avatar.png`, com o desenho editável em `canal/avatar.svg`.

## Estrutura

- `filmes/<filme>/pesquisa.md`: o que a crítica e o público estão falando, com notas, furos, polêmicas e elogios, e as fontes.
- `filmes/<filme>/roteiros.md`: os roteiros, com a cena 2D de cada fala, a legenda e a capa.
- `filmes/<filme>/fala-0N.txt`: só a narração de cada roteiro, para gerar a voz.

## Regras dos roteiros

- **Duração:** de 61 a 75 s (de 810 a 860 caracteres de narração).
- **Gancho:** em forma de pergunta, falado e escrito no quadro 0.
- **Final:** pergunta para os comentários.
- **Pesquisa:** vem antes do roteiro. Números só entram se estiverem confirmados em site ou imprensa; o que só aparece no X fica marcado [A CONFERIR] e não vai para a fala.
- **Na tela:** personagens e objetos 2D genéricos. Nada de logo, pôster, trecho do filme ou rosto de ator. Os tweets são parafraseados e nunca aparecem os @ de pessoas comuns.
- **Spoiler:** os roteiros com spoiler levam o selo "⚠️ SPOILER" no quadro 0 e na legenda.
- **Palavrão:** só na narração e censurado na tela. Nunca na legenda, na capa ou nas hashtags.

## Filmes

- `vingadores-doutor-destino/`: Vingadores: Doutor Destino (Avengers: Doomsday), pesquisa de 21/12/2026 e 5 roteiros:
  1. Bom ou bomba?
  2. Quem é o Capitão América agora?
  3. Os 5 furos mais comentados
  4. A cena exclusiva da sala premium
  5. O Homem de Ferro de vilão
