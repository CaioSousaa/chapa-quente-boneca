# Animação cartoon noir (Blender + PyTorch)

Personagens em caricatura, contorno preto grosso, noite azul-petróleo e um filete de luz ciano no lado direito. É o estilo do vídeo "robô do Beto". Tudo é desenhado por código, sem gerador de imagem e sem gastar crédito. O único custo é a voz.

**Como reconhecer:** abra a pasta `referencias/`. Se a ideia é boneco branco de cabeça oval em mundo 3D, o guia é outro: `FORMULA-VIDEO-ANIMADO.md`, na raiz.

| Referência | O que mostra |
|---|---|
| `referencias/trump_1.jpg` a `_3.jpg` | neutro, falando, sorrindo |
| `referencias/lula_1.jpg` a `_3.jpg` | sorrindo, falando, sério; barba e bigode |
| `referencias/bolsonaro_1.jpg` a `_3.jpg` | neutro, falando, sorrindo; rosto magro |
| `referencias/mesa_1.jpg` | três personagens na mesma cena, com mesa na frente |

**A receita em uma linha:** pesquisa → texto → voz → cenas → câmera → personagens → prova → render → conferir → agendar.

## 1. Instalar (uma vez)

1. Blender 5.2 LTS, de blender.org, em `~/Applications/Blender.app`.
2. As bibliotecas, numa pasta só delas, com o Python que vem no Blender:

```bash
PY=~/Applications/Blender.app/Contents/Resources/5.2/python/bin/python3.13
$PY -m pip install --only-binary :all: --target "$HOME/Library/Application Support/noir2d/libs" torch shapely mapbox_earcut
```

3. FFmpeg, para montar o vídeo.

## 2. Quem faz o quê

| Arquivo | Função |
|---|---|
| `motor.py` | desenha: curva → polígono (shapely) → malha → Blender. Tem os traços, os degradês, as molas em PyTorch e a legenda |
| `elenco.py` | os personagens (`FICHA`), as peças do rosto e os cenários |
| `render.py` | expressões de teste, quadros parados e animação de 4 s |
| `prova.sh PASTA` | todos os quadros de teste, em 2 processos |
| `anima.sh PASTA` | 4 s de cada personagem, em 3 processos, já em mp4 |

O PyTorch calcula o movimento (giro da cabeça, mandíbula, molas). O Blender só pinta.

## 3. As regras do visual

1. **Contorno** quase preto (`05080B`), de 8 a 11 px, que afina nas pontas (`ink`).
2. **Uma sombra chapada**, de borda dura, sempre à direita. É azul-petróleo opaco; transparente, ela fica cinza.
3. **Contraluz ciano** (`rim`): só no lado direito, de 13 a 16 px.
4. **Luz de tela** subindo pelo queixo, em degradê (`ramp`). Desligue com `tela=0.2` quando não houver celular ou monitor em cena.
5. **Rosado** na bochecha (`glow`), fraco em rosto magro.
6. **Fundo escuro.** A cor forte fica no personagem e em uma luz quente (lustre, janela).
7. **Legenda:** caixa creme parada na tela, em y=280, com as palavras acendendo uma a uma.

## 4. Criar um personagem

Copie uma `FICHA` e mude. A cabeça usa coordenadas próprias: (0,0) entre os olhos, y para baixo, queixo perto de 450.

- **Exagere uma ou duas coisas.** Trump é topete e papada. Lula é barba. Bolsonaro é rosto comprido e franja.
- **O contorno do rosto** (`rosto`) é só o lado direito; o esquerdo é espelhado.
- **Idade** está nas rugas, na olheira e no grisalho. Sem isso, todo mundo sai com 30 anos.
- **Cabelo** é uma forma única mais mechas entre duas curvas-guia (`ga`, `gb`). `dente=0` deixa liso.
- Teste em três expressões antes de animar: a semelhança costuma quebrar no sorriso.

Expressão é um dicionário com valores de −1 a 1: `yaw` e `pitch` (giro), `roll` (inclina), `open` (boca), `wide`, `smile`, `brow`, `blink`, `gx` e `gy` (olhar), `tela` (luz do celular).

## 5. O movimento

- O vídeo tem 30 quadros por segundo, mas a **pose muda 15 vezes por segundo**, com um quadro intermediário. É isso que dá cara de desenho animado.
- **Nada muda de repente.** Toda pose é um alvo que as `molas` perseguem. A boca usa mola rápida (9), a cabeça usa mola lenta (3,4).
- Boca, mandíbula, bigode e sobrancelha se mexem juntos.
- Pisca a cada 1,5 a 3 s. O olho vira antes da cabeça.
- **A câmera anda a 30 por segundo**, o tempo todo, com o fundo em `z = -7` para dar profundidade.

## 6. Erros que já cometemos

| Sintoma | Causa e conserto |
|---|---|
| Terno marrom | luz quente forte demais: até 0,13 |
| Sombra do rosto cinza | sombra com transparência: use opaca |
| Cabelo parece serra | baixe `dente` ou use 0 |
| Legenda anda com a câmera | passe `cam=` para `legenda` |
| Contorno sobrando em objeto cortado | faça `difference` antes do `buffer` |

## 7. Pessoas reais

- Caricatura, nunca retrato realista.
- Não ponha na boca de ninguém uma frase que a pessoa não disse. Aspas, só com fonte.
- Em assunto que divide opinião, mostre o argumento de cada lado com a mesma força e diga o que ainda não se sabe.

## 8. Tempo, num Mac M1 com 8 GB

Cada quadro leva perto de 1 s. Com 3 processos juntos, saem uns 2 quadros por segundo. Mais que 3 processos não cabe na memória com folga.
