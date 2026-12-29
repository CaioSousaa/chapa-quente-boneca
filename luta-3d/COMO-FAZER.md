# Luta 3D: história com briga em cenário 3D

Boneco 2D de proporção humana dentro de cenário 3D, sombra dura, luz de contorno, noite roxa e câmera que gira em volta da cena. É o visual do vídeo do vampiro do @orbita.curtas, com histórias e personagens nossos. Tudo em Python (moderngl + Skia), sem gerador de vídeo. O render de um vídeo de 1min30 leva de 30 s a 2 min.

A versão antiga, toda em 2D, está em `luta-2d/` e foi descartada. Dela só se usa o `preparar.py`.

## A história

1. **Regra absurda do mundo** na primeira frase ("Nesse mundo, cada pessoa nasce com um soco só").
2. **Exemplos engraçados** da regra, um por cena.
3. **Lutas em que a regra é a arma.** O herói perde a segunda.
4. **Final que vira a regra do avesso** e emociona.

Personagens sempre originais. Até 110 s.

## Passo a passo

1. `videos/N-nome/roteiro.txt` e `roteiro-com-pausas.txt`: a mesma narração, com `[3.6]` onde entra uma luta sem fala.
2. Narração com `ferramentas/tts.py` e uma voz `luta-*` de `vozes/config.json`.
3. `luta-2d/preparar.py luta-3d/videos/N-nome 1.12`: acelera a voz e abre as pausas.
4. `videos/N-nome/cenas.py`: copie de um vídeo pronto. Define `CLIMA`, `FORTE` (palavras laranja da legenda), `cenas(V)`, `sons` e `lutas`.
5. Provas, de dentro de `luta-3d/`:
   - `filme.py videos/N-nome folha SAIDA.jpg [segundos...]`: quadros soltos.
   - `filme.py videos/N-nome trecho SAIDA.jpg INI FIM 40`: movimento quadro a quadro.
6. `./pronto.sh videos/N-nome SAIDA.mp4`: som, render e conferência de duração, volume, tela preta, imagem parada e fala.

Rode com o Python do Blender e as bibliotecas em `~/Library/Application Support/luta2d/libs`, como em `pronto.sh`.

## Cena

`Cena(ini, monta, cam, clima, fx, treme, impacto, corte, lado, mapa)`

- **Medidas em metros**: x para a direita, y para cima, z para a câmera. No desenho do boneco, 274 unidades são 1 m.
- **`monta(S, t)`** põe `S.malha` (cenário), `S.luz` e `S.papel` (boneco, sempre virado para a câmera). `S.plano` é um desenho preso num plano do mundo, como sombra na parede.
- **`cam`**: lista de `(segundo, posição e alvo)`. A câmera passa por todas sem parar; `corta=1` abre um plano novo. Use a cada golpe.
- **Enquadramento em pé**: a largura visível é menos da metade da distância. Dois personagens lado a lado pedem a câmera a 5 m ou mais.
- **`impacto=[(t, cor)]`**: clarão com silhuetas pretas. Só aparece quem tem `fig=True`. Gigante perto da câmera usa `fig=False`, senão a tela fica toda preta.
- **`mapa=[(real, ação)]`**: câmera lenta. Impacto, tremor, câmera e som usam o tempo real; os bonecos usam o da ação. Termine com os dois iguais.

## O que olhar na prova

- Rosto coberto por mão, fumaça ou legenda.
- Personagem cortado na borda, ou quadro vazio depois do golpe.
- Personagem claro estourado: baixe a força da luz perto dele.
- Bicho parecido com personagem famoso: mude cor e silhueta.
- Apague a prova antiga antes de gerar outra. Se o script quebrar, você olha a velha sem perceber.

## Postar

Legenda e comentário fixado ficam em `legendas/DATA_nome.md`. No TikTok Studio, espere as duas verificações terminarem antes de clicar em **Agendar**. Antes disso ele oferece "Publicar agora" e não agenda.
