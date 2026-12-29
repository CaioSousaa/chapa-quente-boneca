# Luta 2D: histórias animadas com briga

Boneco 2D de corpo inteiro, contorno grosso, câmera que não para e golpe com quadro de impacto. Tudo em Python com Skia, sem Blender e sem gerador de vídeo. Um vídeo de 1min40 sai em poucos minutos.

## A história

1. **Regra absurda do mundo** na primeira frase ("Nesse mundo, cada pessoa nasce com um soco só").
2. **Exemplos engraçados** da regra, um por cena.
3. **Lutas em que a regra é a arma.** O herói perde a segunda.
4. **Final que vira a regra do avesso** e emociona.

Personagens sempre originais. Até 110 s.

## Passo a passo

1. `videos/N-nome/roteiro.txt` e `roteiro-com-pausas.txt`: a mesma narração, com `[3.6]` onde entra uma luta sem fala (3,5 a 5 s cada).
2. Narração com `ferramentas/tts.py` e uma voz `luta-*` de `vozes/config.json`. Cada vídeo tem a sua.
3. `python preparar.py videos/N-nome 1.12`: acelera a voz e abre as pausas.
4. `videos/N-nome/cenas.py`: define `CLIMA` (bravo, misterio, terno, noite), `cenas(V)`, `sons` e `lutas`. Copie de um vídeo pronto.
   - `V.T("frase")` é o segundo em que a frase começa; `V.pausas` são as lutas.
   - Na câmera, `corta=1` abre um plano novo dentro da cena. Use a cada golpe.
   - Nomes de variável únicos por cena: as funções leem a variável na hora de desenhar.
5. Prova: `filme.py PASTA folha SAIDA.jpg` (uma por cena) e `filme.py PASTA trecho SAIDA.jpg INI FIM 40` (luta quadro a quadro).
6. `./pronto.sh videos/N-nome saida.mp4`: som, render e conferência.

Rode com o Python do Blender e as bibliotecas em `~/Library/Application Support/luta2d/libs`, como em `pronto.sh`.

## O que olhar na prova

- Rosto coberto por mão, por fumaça ou pela legenda.
- Personagem saindo do quadro no meio do golpe, ou quadro vazio depois dele.
- Personagem escuro em fundo escuro: use `rim` na ficha.
- Bicho parecido com personagem famoso: mude cor e silhueta.
- Quadro que demora mais de 1 s: quase sempre é filtro na tela inteira.
