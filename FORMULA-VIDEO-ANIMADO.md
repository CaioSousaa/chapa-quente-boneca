# Fórmula: vídeo animado com boneco 2D em mundo 3D

Como fazer um vídeo vertical curto com personagens desenhados (cabeça oval branca, contorno marrom) dentro de um cenário 3D, com câmera que nunca para e legenda palavra por palavra. Serve para qualquer tema: história real, piada, curiosidade, produto, esporte, novela, jogo.

Tudo é desenhado por código em C++, no seu computador. Não usa gerador de vídeo nem gasta crédito de imagem. O único custo possível é a voz, e ela pode ser a sua.

**A receita em uma linha:** texto → voz → quadro de cada palavra → câmera → cenário → personagens → som → prova → rascunho → final.

## 1. Instalar (uma vez)

Precisa de um compilador de C++ (no Mac, `xcode-select --install`), do FFmpeg e do Python 3. O motor é o [RickClips Style C++](https://github.com/99phx/RickClips-Style). Na raiz do repositório:

```bash
mkdir -p .claude/skills
git clone https://github.com/99phx/RickClips-Style motor-tmp
git -C motor-tmp checkout 6ae8a49e02e8a7319104f67fe0887c44661d6270   # a versão testada aqui
cp -R motor-tmp/skills/rickclips-style-cpp .claude/skills/
cp motor-tmp/LICENSE .claude/skills/rickclips-style-cpp/
cp motor-tmp/docs/movimento.md .claude/skills/rickclips-style-cpp/referencias/MOVIMENTO.md
rm -rf motor-tmp
sh .claude/skills/rickclips-style-cpp/historia.sh verificar
```

O motor não vai para este repositório. A licença deixa usar de graça, inclusive em canal monetizado e para cliente. Não deixa vender o material nem tirar o crédito (github.com/paullabs).

Nos comandos abaixo:

```bash
H=.claude/skills/rickclips-style-cpp/historia.sh
EP=videos/meu-video          # texto e voz
P=$EP/filme                  # o projeto da animação
```

Rode sempre da raiz e passe o caminho do projeto. Com `.` no lugar do caminho, o vídeo sai com o nome errado.

## 2. Texto

Cada frase precisa virar uma imagem. Se não dá para desenhar, corte ou troque.

| Parte | O que faz | História real | Piada |
|---|---|---|---|
| Gancho | imagem estranha ou opinião forte, em até 3 s | "Um homem mandou cortar a corda do próprio elevador" | "Se a vizinha me chama pra arrumar a pia dela, eu vou dez vezes" |
| Situação | quem, onde, o que quer | feira de 1854, ninguém confia em elevador | foi só cobrar o aluguel |
| Cresce | dois ou três passos, cada um maior | sobe, chama a plateia, dá a ordem | nunca viu um cano, 2 s depois é encanador formado |
| Virada | "só que", "aí" | a corda arrebenta | sai um dedo do cano |
| Final | muda o sentido de tudo, e o vídeo acaba nela | é por isso que você sobe sem medo | pergunta se o chuveiro também tá entupido |

- **Tamanho:** 70 a 90 palavras dão 25 a 40 s. Se o canal precisa de mais de 1 minuto para monetizar, conte uns 200 a 230 palavras e mais cenas, não cenas mais longas.
- **Final de piada:** a reação do personagem é mais engraçada que o susto. Mostre primeiro o que uma pessoa normal faria, depois o que ele faz.
- **Fato é fato:** história contada como verdade precisa de duas fontes, guardadas em `fontes.md`. Na piada, separe o que é fato do que é exagero.
- **Humor picante:** a graça fica na cara, na pressa e no exagero. Todo mundo vestido, todo mundo adulto. Fica mais engraçado e não derruba o vídeo.

## 3. Voz e o quadro de cada palavra

O vídeo tem 30 quadros por segundo. Saber em que quadro cai cada palavra é o que faz a animação parecer viva.

**Opção A, voz gerada (a que usamos).** Ponha o texto em `$EP/roteiro.txt`. Em `$EP/voz.txt`, o mesmo texto com o mesmo número de palavras, mas com os nomes escritos como se fala. Cada canal tem a sua voz em `vozes/config.json`; o primeiro argumento é o nome dela.

```bash
python3 ferramentas/tts.py NOME-DA-VOZ $EP              # audio.mp3 e palavras.json (gasta crédito)
sh $H nova $P                                           # cria o projeto a partir do modelo curto
python3 gta6/estudio3d/voz_pronta.py $EP $P             # voz, legenda, boca e a lista quadro:palavra
```

Apesar da pasta, o `voz_pronta.py` serve para qualquer tema. Com um número no fim (`$EP $P 15`), ele usa só os primeiros 15 segundos: bom para um piloto.

**Opção B, a sua voz.** Escreva uma frase por linha em `$P/roteiro.tsv` e rode `sh $H voz $P gravacao.m4a`. Esse caminho é do motor e ainda não foi testado por nós.

**Ritmo:** piada e história pedem 200 a 230 palavras por minuto. Voz gerada costuma sair mais lenta. Dá para acelerar uns 12% sem deformar: `ffmpeg -i audio.mp3 -af atempo=1.12 ...`, e divida por 1,12 todos os tempos do `palavras.json`.

Copie o `NQ` (total de quadros) para o `plano.hpp`. Copie também a lista de palavras num comentário no topo: você vai consultar o tempo todo.

## 4. Dividir em cenas

Uma ideia por cena, de 2 a 5 s. Escreva a tabela antes do código:

| Cena | Quadros | Palavra-chave | O que se vê | Câmera | Troca |
|---|---|---|---|---|---|
| A | 0–72 | gostosa (16) | ela acena, ele pula com corações | da direita para a esquerda | tronco |
| B | 63–133 | dez (92) | dez iguais correndo, letreiro "10x" | acompanha a corrida e sobe | poste |

- As cenas vizinhas se sobrepõem uns 9 ou 10 quadros. A troca fica no meio.
- **Mostre ao pé da letra e exagere.** "Vou dez vezes" virou dez clones correndo. "Encanador formado" virou diploma na mão. É daí que vem a graça.
- Alterne lugar aberto e fechado, plano geral e rosto.

## 5. Câmera (`plano.hpp`)

Uma chave é `{quadro, onde a câmera está, para onde olha, lente}`. `x` é direita, `y` é fundo, `z` é altura, em metros.

1. **Nunca para.** Três a cinco chaves por cena, ligadas num caminho só.
2. **Chega na palavra-chave.** Sai de 6 a 20 quadros antes e assenta nela.
3. **Muda de ângulo a cada cena:** por baixo, por cima, em volta. Nunca duas cenas seguidas de frente.
4. **Três camadas:** algo perto da lente, a ação no meio, paisagem ao fundo.
5. **Troca de cena** é um objeto que cruza a lente (`poste`, `tronco`, `coluna`, `cortina`, `caixotes`, `viga`), na direção em que a câmera já anda.
6. **`treme`** só em pancada, de 0,01 a 0,03. **`fo`** é a distância do foco: acompanhe quem importa.

| Enquadramento | Distância | Lente | Olhar (z) |
|---|---|---|---|
| Uma pessoa, meio corpo | 1,7 a 2,4 m | 1330 a 1440 | 1,45 |
| Duas pessoas | 2,8 a 3,2 m | 1330 a 1400 | 1,40 |
| Grupo correndo | 4 a 5 m | 1350 a 1450 | 1,40 |

**Sobrou chão vazio embaixo?** Aumente a lente uns 13% e suba o ponto do olhar uns 15 cm. Foi o que mais melhorou o quadro nos dois vídeos.

## 6. Cenário (`lugares.hpp`)

- Procure pronto antes de criar: `referencias/PECAS.md`, na pasta do motor, lista casas, árvores, móveis, prédios, objetos e céus.
- **Uma luz só**, do mesmo lado na cena inteira. A cor da luz conta a hora do dia.
- **O protagonista tem uma cor que não existe no fundo.** Escolha a roupa depois do cenário.
- Algo vivo em toda cena: planta com vento, pássaro, água, gente.
- Interior: parede bem alta (a câmera por baixo mostra o céu por cima dela), sol mais fraco (perto de 2,7) e uma ou duas luzes. Bancada branca estoura com sol forte.
- `casa(...)` multiplica a cor pela madeira escura. Peça uma cor bem mais clara do que a que você quer ver.
- Faça o lugar como função com opções, como `cozinha(m, posição_da_mesa)`. Assim cinco cenas usam a mesma cozinha.

## 7. Personagens (`personagens.hpp`)

Personagem novo é um do elenco com outra roupa, cabelo ou chapéu:

```cpp
EL()["ana"] = Personagem(personagem("ruiva")).cabelo("#7E4E2C", "#5A3420").veste(vestido({"#FF8AC4", "#FF4F9E", "#D8327E", "#8A1C50"}));
```

Para reconhecer alguém bastam **silhueta do cabelo, uma cor de roupa e um acessório**. Não tente fazer retrato.

Cada ator recebe um caminho, gestos, expressões e para onde olha, sempre por quadro:

- **Expressão** troca a cada 1 ou 2 s, na palavra que muda o sentido, e exagerada.
- **O olho vai primeiro**, a cabeça depois (`olhar`).
- **Susto:** `pula(.15)` com `ramp(3)`, tronco para trás, mãos para cima e, 7 quadros depois, `pula(0).ag(.12)`.
- **Quem escuta reage.** Ninguém fica parado.
- **Fala:** expressão `"fala"` com `.fala(q0, q1)`, e a boca segue a voz.
- **Objeto na mão** é desenhado em `.frente(...)`, a partir de `s.D` ou `s.E` (mão direita ou esquerda). Confira se ele não tapa a boca.
- **Multidão de clones:** um laço que cria vários atores com posição, ritmo e cara um pouco diferentes.

## 8. Som (`som.hpp`)

- Música por código, que muda com a história: pizzicato malandro na conversa, banjo na corrida.
- Cada efeito cai no quadro da ação que se vê. Sem ação na tela, sem efeito.
- **Silêncio antes do momento forte.** Tire a música por mais ou menos 1 s antes da virada.
- `sh $H som $P` deixa a voz na frente e o volume em −14 LUFS.

## 9. Conferir e renderizar

```bash
sh $H prova $P A:1,40 B:98 C:172       # alguns quadros em segundos: abra o prova.jpg
sh $H medir $P                         # acusa câmera parada
sh $H som $P                           # mistura voz, música e efeitos
sh $H rascunho $P                      # filme inteiro em 540 x 960
sh $H final $P                         # 1080 x 1920
sh $H final $P --so B,F                # refaz só as cenas B e F
```

Prove **o primeiro quadro**, a palavra-chave de cada cena e um quadro logo depois de cada troca. Só vá para o rascunho com a prova boa.

| Olhe na prova | Se estiver errado |
|---|---|
| Dá para entender sem som, no celular? | uma ideia por cena, objeto maior |
| O primeiro quadro já mostra a graça? | um personagem não pode tapar o outro no começo |
| Alguém cortado na borda durante a reação? | abra a lente ou centralize o olhar |
| Objeto na frente da boca ou do rosto? | mude a altura da mão |
| Letreiro por cima de um rosto? | prenda na tela, em `V2{540, 430}` |
| Fundo da mesma cor do protagonista? | troque a roupa |
| Branco estourado? | baixe o sol |

**Tempo medido num Mac M1 com 8 GB:** cada quadro de prova leva de 1 a 2 s. O rascunho de um vídeo de 26 s (770 quadros) levou 10 minutos, uns 0,8 s por quadro. O final em 1080 x 1920 ainda não foi medido; conte com bem mais que o rascunho.

O vídeo sai dentro do projeto, com o nome da pasta: `filme-rascunho.mp4`. Para escolher outro, use `--saida ARQUIVO.mp4`.

O render usa o computador inteiro. Para deixar uma folga, ponha `NUCLEOS=6` antes do comando. Se cair, rode de novo: ele continua de onde parou. A pasta `_obra` guarda os quadros prontos e pode ser apagada depois de aprovar.

## 10. Pedir para o Claude

Com o motor instalado, um pedido assim basta:

> Leia `FORMULA-VIDEO-ANIMADO.md` e faça um vídeo sobre **[tema]**, em tom **[engraçado / dramático / curioso]**, com uns **[30]** segundos. Personagens: **[quem são, cabelo, cor de roupa]**. Lugar: **[onde]**. A frase de abertura é **"[gancho]"**. Me mostre a prova antes do rascunho e não poste nada.

## Exemplos prontos neste repositório

| Projeto | O que copiar dele |
|---|---|
| `gta6/episodios/23-historia-pia-da-mandy/filme3d/` | comédia completa: clones correndo, cozinha, objetos de mão, corações, água, plateia fugindo |
| `gta6/episodios/22-historia-jason-sozinho/filme3d/` | drama: pôr do sol, avenida de neon, praça, praia e cidade que nasce no horizonte (piloto de 16 s) |
| `gta6/estudio3d/leonida.hpp` | elenco e cenário que se repetem numa série: roupas, cabelos, palmeira, carro, mar, prédios |

Para uma série nova, faça um arquivo como o `leonida.hpp` com o elenco e os lugares dela. Do segundo vídeo em diante, você só escreve história, câmera e gestos.
