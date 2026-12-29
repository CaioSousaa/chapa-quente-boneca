# Fernanda: personagem principal do canal

História, elenco e formato dos vídeos: `FERNANDA-LORE.md`.

Ela conta as próprias experiências sentada no quarto, se arrumando. **A câmera é o espelho da penteadeira**: por isso ela olha para a gente e as lâmpadas ficam nas bordas da tela.

Desenho em `fernanda.py`, no mesmo estilo dos vídeos de notícia (`COMO-FAZER.md`). Quadros do molde:

```bash
~/Applications/Blender.app/Contents/MacOS/Blender -b -P fernanda.py -- SAIDA            # todas as poses
ESCALA=100 ~/Applications/Blender.app/Contents/MacOS/Blender -b -P fernanda.py -- SAIDA batom
```

## O molde (não muda entre vídeos)

| Parte | Como é |
|---|---|
| Cabelo | preto azulado, comprido, com ondas marcadas e volume, risca de lado, brilho em faixas, mecha solta na testa |
| Pele | branca, com sombra rosada |
| Rosto | maçã alta e larga com blush vermelho, afinando até um queixo pequeno, para destacar bochecha e boca, sombra vinho e dourada, delineado de gatinho |
| Boca | lábio carnudo, batom vermelho com brilho |
| Roupa | cropped preto com decote em V e corrente na alça, jeans de cintura alta, argolas, pulseiras, colar curto prateado e colar comprido com medalha F |
| Unhas | vermelhas, iguais ao batom |

É uma personagem original e adulta. Não copie o rosto de ninguém real.

## O quarto

- **Fundo:** parede ameixa com fita de led rosa, janela com a cidade à noite, varal de fotos, prateleira, cama com manta laranja.
- **Meio:** cadeira de concha rosa.
- **Frente:** penteadeira com pincéis, perfume, paleta, batons, xícara e celular (`celular`, que acende e treme).

## O que ela faz enquanto fala

`maos(...)` recebe uma lista de `(segundo, ação)` para cada mão. Para trocar de objeto, a mão desce atrás da mesa e volta com o outro.

`batom`, `batom-pausa`, `blush`, `escova`, `espelho`, `fala`, `peito`, `choque`, `mesa`

Regra: ela nunca fica parada. Troque a ação a cada 2 a 4 segundos. Na frase forte, ela larga tudo e reage.

## Diálogo e imaginação

`roteiro.txt`, uma fala por linha:

```
FERNANDA: E sabe o que ele me mandou?
VINI: Oi, sumida.
PAUSA: 0.5
```

`elenco-vozes.json` liga cada nome a uma voz de `vozes/config.json`. Depois, `python3 dialogo.py videos/PASTA`. Cada fala fica guardada: mudar uma linha só gasta crédito daquela linha.

Quem não é a Fernanda aparece no balão da imaginação (`nuvem`), com eco leve na voz. A legenda dela fica em cima; a do balão, embaixo.

## Fazer um vídeo

Copie `videos/fernanda-00-teste/`, troque o roteiro e as cenas e siga:

```bash
V=videos/fernanda-01-nome; S=~/Movies/fernanda-01
python3 dialogo.py $V
./prova-filme.sh $V $S-prova 0 50 300        # olhe os quadros antes
~/Applications/Blender.app/Contents/MacOS/Blender -b -P som.py -- $V
./render-filme.sh $V $S && ./junta.sh $V $S fernanda-01.mp4
```
