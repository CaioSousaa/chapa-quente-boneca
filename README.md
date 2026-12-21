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

- **Duração:** de 61 a 75 s (de 800 a 870 caracteres de narração).
- **Gancho:** a primeira frase já é a questão do vídeo, curta e direta ("Quem porra é o velhinho do banco?"). Sem "atenção, spoiler" e sem o título completo do filme na abertura. O gancho também vai escrito no quadro 0 e na capa.
- **Final:** pergunta para os comentários.
- **Pesquisa:** vem antes do roteiro. Números só entram se estiverem confirmados em site ou imprensa; o que só aparece no X fica marcado [A CONFERIR] e não vai para a fala.
- **Na tela:** personagens e objetos 2D genéricos. Nada de logo, pôster, trecho do filme ou rosto de ator. Os tweets são parafraseados e nunca aparecem os @ de pessoas comuns.
- **Spoiler:** o aviso não é falado. Vai num selo pequeno "⚠️ spoiler" no canto do quadro 0 e na legenda.
- **Palavrão:** só na narração e censurado na tela. Nunca na legenda, na capa ou nas hashtags.

## Filmes

- `vingadores-doutor-destino/`: Vingadores: Doutor Destino (Avengers: Doomsday), pesquisa de 21/12/2026 e 15 roteiros:
  1. Bom ou bomba?
  2. Quem é o velhinho do banco?
  3. Mais furo que peneira
  4. Você viu na sala errada
  5. O Homem de Ferro virou o vilão
  6. Eu quero meu dinheiro de volta
  7. Últimos Jedi ou Ascensão Skywalker?
  8. Cadê a voz do Deadpool?
  9. Ressuscitaram a Wanda pra isso?
  10. Ela carregou o filme nas costas
  11. Como é que o Xavier tá vivo?
  12. Pra onde foi a cápsula do Tony?
  13. Filme ou álbum de figurinha?
  14. Uma IA escreveu esse roteiro?
  15. Em uma palavra
