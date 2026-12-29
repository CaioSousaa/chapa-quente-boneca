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
4. A letra da legenda: baixe a [Bangers](https://github.com/google/fonts/tree/main/ofl/bangers) (licença aberta) em `~/Library/Application Support/noir2d/fontes/Bangers-Regular.ttf`.

## 2. Quem faz o quê

| Arquivo | Função |
|---|---|
| `motor.py` | desenha: curva → polígono (shapely) → malha → Blender. Tem os traços, os degradês, as molas em PyTorch e a legenda |
| `elenco.py` | os personagens (`FICHA`), as peças do rosto e os cenários |
| `render.py` | expressões de teste, quadros parados e animação de 4 s |
| `gente.py` | o resto do elenco, roupas, braços e mãos |
| `objetos.py` | objetos, bandeiras, títulos e os cenários (`f_...`) |
| `filme.py` | vídeo inteiro: tempo pela voz, câmera, troca de cena, legenda |
| `som.py` | trilha original e efeitos, embaixo da voz |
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
7. **Legenda:** letra de gibi (Bangers) com contorno grosso, **sem caixa de fundo**, parada na tela em y=290. A palavra da vez salta em dourado. A fonte da notícia vai pequena, logo acima.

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

## 6. Fazer um vídeo inteiro

Cada vídeo é uma pasta em `videos/`. Copie `videos/cuba-ataque/` e troque o conteúdo.

```bash
V=videos/meu-video; S=~/Movies/meu-video                     # S: pasta dos quadros, fora do repositório
(cd .. && python3 ferramentas/tts.py noticias animacao-cartoon-noir/$V)   # 1. voz
./preparar-voz.sh $V 1.12                                    # 2. acelera e acerta os tempos
./prova-filme.sh $V $S-prova 0 50 300 900                    # 3. quadros soltos: olhe SAIDA/folha1.jpg
./render-filme.sh $V $S                                      # 4. tudo em 1080x1920; se parar, rode de novo
~/Applications/Blender.app/Contents/MacOS/Blender -b -P som.py -- $V   # 5. trilha e efeitos
./junta.sh $V $S meu-video.mp4                               # 6. vídeo final em -14 LUFS
```

**Gancho.** Os três primeiros segundos decidem o vídeo:
- frase concreta, que cria uma dúvida: "Dar play em Harry Potter virou briga política. E a série nem é o motivo.";
- o quadro 0 já nasce enquadrado, com o objeto do assunto em primeiro plano;
- um título enorme bate na tela na palavra-chave (`impacto`), com tremida e som;
- no meio, reabra a curiosidade: "E as provas?", "Só que isso vem de longe".
- Trocar só a primeira frase custa uns 70 créditos: `gancho.txt`, `gancho-voz.txt` e `gta6/trocar_gancho.py PASTA 1 noticias`.

**Câmera** (a mesma regra da `FORMULA-VIDEO-ANIMADO.md`):
- nunca para; cada cena tem de 3 a 5 chaves: `(segundo, dict(x, y, perto, ox, oy, rol))`;
- `x, y` é para onde ela olha, `perto` aproxima, `ox, oy` tira a câmera do centro e dá a profundidade;
- a chave cai na palavra importante: use `T("frase falada")`;
- três camadas: fundo em `z=-7`, personagem em 0, algo escuro perto da lente em 13;
- a troca de cena é um objeto que cruza a lente: `coluna`, `cortina`, `faixa`, `fumaca` ou `asa`;
- tremida só em impacto.

**Voz:** o preset `noticias` em `vozes/config.json`. Em `voz.txt`, escreva como se fala, com o mesmo número de palavras do `roteiro.txt`. Diga "Twitter", nunca "X".

## 7. Erros que já cometemos

| Sintoma | Causa e conserto |
|---|---|
| Terno marrom | luz quente forte demais: até 0,13 |
| Sombra do rosto cinza | sombra com transparência: use opaca |
| Cabelo parece serra | baixe `dente` ou use 0 |
| Legenda anda com a câmera | passe `tela=True` (filme) ou `cam=` (quadro solto) |
| Câmera gira de lado sozinha | monte a orientação com o Y do mundo como "para cima" (`Palco.mira`) |
| Cartão cortado na borda | ele fica no cenário: ponha perto do `x` da chave da câmera, ou use `impacto`, que fica na tela |
| Render quebra no meio | um objeto que nasce com um ponto só. `render-filme.sh` agora testa o desenho de todos os quadros antes de pintar |
| Primeiro quadro torto | a corrida de entrada não vale para a cena 1 |
| Contorno sobrando em objeto cortado | faça `difference` antes do `buffer` |

## 8. Pessoas reais e personagens

- Caricatura, nunca retrato realista.
- Não ponha na boca de ninguém uma frase que a pessoa não disse. Aspas, só com fonte.
- Personagem de livro, filme ou jogo tem dono. Crie um original, com nome, forma e cores próprios, como Nilo, Bia e Tito em `gente.py`.
- Em assunto que divide opinião, mostre o argumento de cada lado com a mesma força e diga o que ainda não se sabe.

## 9. Tempo, num Mac M1 com 8 GB

Cada quadro leva perto de 1 s. Com 3 processos juntos, saem uns 2 quadros por segundo. Mais que 3 processos não cabe na memória com folga. Um vídeo de 98 s tem uns 2.950 quadros: perto de 25 minutos.
