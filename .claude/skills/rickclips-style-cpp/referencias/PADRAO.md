# O padrão em números

Vídeo vertical, 1080 × 1920, 30 quadros por segundo. As medidas em "cabeça" usam `U`, o tamanho da cabeça em metros (perto de 0,62).

## Personagem

| Item | Padrão |
|---|---|
| Cabeça | oval branca, mais larga que alta (perto de 1,27 : 1), 16 a 18 % da altura da tela no plano médio |
| Pele | branca, mas pega a cor da luz da cena. Sombra fria só na borda |
| Contorno | marrom-ameixa, nunca preto puro. Grosso no lado da sombra e fino no lado da luz (2 a 7 % da largura da cabeça) |
| Rosto | olho, sobrancelha e boca são peças separadas. Troca seca, com um rebote curto |
| Corpo | cápsula de cor viva com degradê suave. Uma peça de roupa que identifica: chapéu, faixa, cinto |
| Braço e perna | risco fino, com cotovelo e joelho de verdade. Mão de luva, pé pequeno |
| Sombra | mancha macia de contato no pé, mais a sombra puxada pelo sol. Sem ela, flutua |

**Cor de protagonista:** cada história tem uma cor que não existe no fundo (Otis: vermelho. Major dos emus: azul).

## Mundo

- Três camadas sempre: um objeto detalhado perto da lente, a ação no meio, a paisagem ao fundo.
- Alguma coisa viva em toda cena: planta com vento, cata-vento, poeira, bandeira, gente que se mexe.
- Material com desgaste: madeira riscada, terra rachada, pedra com relevo. O motor já aplica.
- Cor longe embranquece (`ar` nos `tons`, no `plano.hpp`). O fundo nunca disputa com o personagem.
- A luz vem de um lado só e conta a hora: dia no começo, fim de tarde na derrota.

## Câmera

- Anda o tempo todo, sem velocidade constante: sai devagar, acelera e freia longo.
- Um movimento por ideia, e ele **chega na palavra importante**. Comece de 6 a 20 quadros antes dela.
- Varie o ângulo: por cima, por baixo, por trás, em volta. Duas cenas seguidas de frente parecem planas.
- Lente entre 1000 (abre) e 1500 (fecha). Perto do personagem: 1,5 a 3 m. Plano geral: 6 a 12 m.
- `fo` é a distância do foco. O melhor efeito é o foco sair do objeto da frente e achar o personagem.
- `treme` é pancada: use em queda, tiro, porta. Força de 0,01 a 0,07.
- Troca de cena com objeto que cruza a lente, na direção em que a câmera já ia.

## Expressão e gesto

- Uma troca de expressão a cada 1 ou 2 s, na palavra que muda o sentido.
- O gesto se prepara antes (recua uns 6 quadros), acontece rápido e assenta.
- Quem escuta também reage. Plateia parada mata a cena.
- Piscada automática. O olho sai 4 a 6 quadros antes da cabeça.

## Legenda

- Uma a três palavras por vez, branca, contorno preto, centro da tela, linha de base em y = 1376. Acima dos botões do Shorts e do Reels.
- Troca no começo da palavra. Artigo e preposição grudam na palavra seguinte. O comando `voz` já faz.

## Som

- Voz na frente: o comando `som` deixa o filme em −14 LUFS e abaixa a música quando há fala.
- Efeito cai no quadro da ação que aparece na tela. Sem ação visível, sem efeito.
- A música muda com a história: leve na zombaria, tensa na virada, cheia na prova. Um segundo de silêncio antes do momento mais forte vale mais que um efeito.

## O que quebra o estilo

Câmera parada. Movimento em velocidade constante. Contorno preto e igual em volta de tudo. Personagem 3D. Fundo vazio. Cena sem nada perto da lente. Legenda colorida ou no rodapé. Explicar antes de mostrar.
