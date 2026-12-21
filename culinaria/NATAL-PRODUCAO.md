# Brief de produção: série "20 receitas até o Natal" (Chapa Quente), vídeos 3D da Cozinheira

Você produz UM vídeo completo, do áudio pronto até a entrega. Projeto: `/home/caio/Documentos/dev/tiktok-videos` (escreva tudo em PT-BR; responda ao final em PT-BR).

## O que já existe na pasta do seu episódio (`culinaria/episodios/NN-natalMM-slug/`)
- `roteiro.md`: cenas ([CENA]) alinhadas com cada fala (BEA), quadro 0, placas, quadro final, texto do post. É o seu storyboard-base.
- `roteiro.txt` = `fala.txt`: o texto exato narrado.
- `audio.mp3` (voz Bea - Calm & Friendly, eleven_v4, JÁ GERADA) e `palavras.json` (tempo de cada palavra), `alinhamento.json`.
- `pesquisa.md`: receita com fontes (use para acertar ingredientes, cores e utensílios).

## Proibido
- NÃO gere áudio nem chame a API da ElevenLabs (o áudio já está pronto e não há crédito sobrando). NÃO edite `roteiro.txt`, `fala.txt`, `audio.mp3`, `palavras.json`.
- NÃO edite nada fora da pasta do seu episódio, exceto criar os 2 arquivos de entrega em `entregas/`. NÃO mexa em `culinaria/base/`, `estudio/`, `ferramentas/` nem nas pastas de outros episódios (outros agentes estão trabalhando em paralelo nas pastas 71 a 75).
- NÃO crie subpastas além de `render/` (temporária). NÃO poste nada nem abra navegador.
- NÃO redesenhe a personagem: é SEMPRE a mesma Cozinheira (classe `Cozinheira` de `modelos.js`: dólmã branco, avental vermelho, lenço vermelho, chapéu de chef). O usuário frisou: "tem que ser a mesma boneca".

## Leia antes de começar (nessa ordem)
1. `culinaria/NATAL-20.md` (regras da série).
2. `culinaria/PROMPT.md`, seções "Visual" e todas as "Lições" (são as reclamações reais do usuário: bugs, mãos, objetos flutuando, fogo, comida feia).
3. `culinaria/base/LEIAME.md` e a cena-modelo `culinaria/base/modelo-receita-cena.js` (+ `modelo-receita-pecas53.js`).
4. O episódio mais recente e completo, para copiar o jeito de fazer: `culinaria/episodios/69-tilapia/` (`cena.js`, `pecas*.js`, `gente54.js`, `cenas.md`). Ele importa módulos que estão na própria pasta dele; você pode copiar para a sua pasta os que precisar (cópia, nunca import entre pastas de episódio).
5. Topo de `estudio/src/motor.js` (contrato da cena: `config`, `montar(ctx)`, `tempos.quando('palavra')`) e `estudio/render.mjs` (uso).

## Como montar
- Copie para a sua pasta: `modelos.js`, `efeitos.js`, `calmo.js`, `acoes.js` de `culinaria/base/` (ou as versões do 69, se forem mais novas; confira a data/tamanho) e os `pecas*.js` que reaproveitar. Crie `pecasNN.js` com as peças do seu prato e `cena.js`.
- Ancore TODO acontecimento no tempo da palavra (`tempos.quando('palavra').inicio`), nunca em segundos fixos.
- Siga o `roteiro.md`: cada [CENA] é o que aparece durante a fala logo abaixo dela. Pode simplificar uma cena difícil, mas mantenha o sentido (o ingrediente certo, a ação certa).

## Regras visuais obrigatórias
- **Quadro 0 = o gancho:** close em movimento do prato dando errado (descrito no "Quadro 0" do roteiro.md), com cor e algo inesperado no primeiro 1,5 s. Nada de plano parado, câmera distante, tela escura ou placa sozinha. Comida ruim tem de parecer nojenta (murcha, encharcada, pálida); comida boa, bonita e brilhante.
- **Frase da série** ("Trend das vinte receitas até o Natal, e hoje é..."): a Cozinheira em plano médio (cintura pra cima, rosto inteiro), de frente, sorrindo e falando natural. Uma mão acompanha a fala de leve, na altura da cintura ou do peito. NADA de juntar ou abrir as mãos: isso foi uma piada só do salpicão (ep. 71). No nome do prato ela dá uma PISCADINHA só com o olho (~0,3 s, `piscaE`/`piscaD` de `modelos.js`), com a cabeça inclinando de leve. Junto entra a placa "🎄 N/20" com "TREND 20 RECEITAS ATÉ O NATAL" (desenho do ep. 72), que depois vira selo pequeno no canto superior esquerdo até o fim.
- **Natal discreto:** pisca-pisca colorido na janela/parede da cozinha; gorro de Papai Noel por cima do chapéu de chef SÓ no gancho e no fecho (rosto e chapéu não mudam).
- **Câmera calma (regra v2, o usuário rejeitou um lote inteiro por isso):** de 3 a 5 planos fixos de 3 a 6 s por bloco; entre planos, voo suave de 0,6 a 0,9 s com easing ou corte limpo. Tudo com easing, nada teleporta, poses interpoladas.
- **Planos médios:** a Cozinheira da cintura pra cima, rosto inteiro, sem cabeça cortada. **Closes de ação:** limpos, câmera alta (60° a 70°), só a mão/braço fino dela entra; nada de braço gigante tapando a ação nem nuca enchendo o quadro.
- **Objetos na mão:** primeiro o alvo da mão (cabo, borda, alça), depois o IK, depois o objeto preso à mão já resolvida. Nada se move sozinho, nada surge com "puf", nada flutua, nada atravessa a bancada. Cada verbo da fala vira uma ação visível (pó caindo, líquido em filete, colher mexendo). Nunca corte do copo vazio para a forma cheia.
- **Placas de medida** (lista em "Placas" do roteiro.md): grandes, legíveis, pelo menos 2 s, presas à tela entre 11% e 30% da altura, uma por vez (ou duas lado a lado), nunca sobre o rosto.
- **Legenda:** o motor desenha (a 80% da altura) e censura "porra"/"merda" automaticamente; confira que saiu censurada.
- **Quadro final:** o nome do prato INTEIRO num bloco só (texto em "Quadro final" do roteiro.md), pelo menos 1,5 s, sem cobrir o rosto. Sem capa de apostila, sem preço.
- Fogo em línguas de chama em camadas (amarelo/laranja/vermelho), nunca bloco chapado. Sem bebida alcoólica em cena.

## Render (a GPU é dividida com outros agentes: use SEMPRE a trava)
- Quadros soltos para conferir: `flock /tmp/natal-render.lock node estudio/render.mjs culinaria/episodios/<pasta> --quadros=0,1,2,...` (rode da raiz do projeto). Olhe os PNGs de `render/quadros/` com a ferramenta Read (são imagens).
- Trechos curtos para checar movimento: `--de=X --ate=Y` (sai em 480p).
- Final: `flock .../render.lock node estudio/render.mjs culinaria/episodios/<pasta> --res=1080` → `render/final-1080p.mp4`. Rode em segundo plano se demorar mais de 2 min.
- NUNCA 4K.

## Conferência antes de entregar (obrigatória, liste o que corrigiu)
1. Quadros soltos no meio de cada plano e em cada ação, ANTES do final.
2. No final: folha de contato a 2 qps do vídeo inteiro (ffmpeg do `ferramentas/.venv`: o render.mjs mostra como acha o binário) e olhe tudo; tiras de 1 s a 30 qps no gancho, na frase da série (gesto + piscadinha), em cada transição e em cada ação de mão.
3. Caça aos bugs: objeto flutuando, mão fora do objeto, objeto atravessando bancada, algo sumindo por 1 quadro, cabeça cortada, câmera dentro do corpo, placa sobre o rosto, bancada vazia na transição, braço gigante.
4. `freezedetect` e `blackdetect` do ffmpeg, e a duração (tem que dar entre 61 e 70 s).
5. Corrija e renderize de novo até passar. Seja exigente: o usuário já rejeitou vídeos "todo bugado".

## Entrega
- `entregas/AAAA-MM-DD_chapa_natalMM-slug.mp4` (cópia do final-1080p) e `entregas/AAAA-MM-DD_chapa_natalMM-slug.md`, onde AAAA-MM-DD é a data de postagem do cabeçalho do roteiro.md.
- O .md segue `docs/REGRAS-PASTAS-E-ENTREGAS.md` §2 (modelo: `entregas/2026-12-06_viral_m-espelho-elevador.md`): título; "Postar: dia da semana, data, 09:30 · Série 20 receitas até o Natal · Duração: X s"; blocos de código separados com Legenda TikTok (a do roteiro.md, com as hashtags), Legenda Instagram (versão curta, até 5 hashtags), Texto da capa, Comentário fixado; Lembretes (só "fixar o comentário"). SEM palavrão, sem link, sem caminho de arquivo, sem fontes (elas ficam no pesquisa.md).
- Depois de copiar o mp4 para `entregas/`, apague `render/` da pasta do episódio. Ficam: roteiro, pesquisa, fala, áudio, palavras.json, alinhamento.json, cena.js e módulos.

## Resposta final (curta, PT-BR)
Caminho do mp4 e do md, duração, o que conferiu, os bugs que achou e corrigiu, e qualquer coisa do roteiro.md que precisou simplificar.

---

## Gesto da frase da série, v2 (SÓ do ep. 71, o salpicão; NÃO usar nos outros, ver "Frase da série" acima)

O usuário viu o ep. 71 e reclamou: "a boneca só estica as mãos". A versão 1 (palmas viradas pra câmera, paradas a frase inteira, como um "pare") está ERRADA. O pedido original foi "abrindo as mãos como assim 🫸🏻 🫷🏻 e dando uma piscadinha": as duas palmas viradas UMA PARA A OUTRA, e o movimento é de ABRIR. Tem de parecer vivo, nunca pose congelada.

Na frase "Trend das vinte receitas até o Natal, e hoje é [o prato].", sempre em plano médio, de frente, mãos inteiras no quadro:

1. **Em "Trend" (cerca de 0,3 s, com easing):** ela junta as mãos na frente do peito. As palmas ficam viradas uma para a outra, quase encostando (🫸🏻🫷🏻 juntinhas), com os dedos para cima e os cotovelos dobrados. Animação de quem vai fazer uma revelação.
2. **Em "das vinte receitas até o Natal":** as mãos continuam juntas, com um balancinho de ansiedade. Elas sobem e descem uns 2 cm no ritmo das sílabas, e a cabeça e o tronco balançam de leve. Nada parado.
3. **Em "e hoje é" (cerca de 0,4 s, com easing e um leve overshoot no fim):** ela ABRE as mãos para os lados até mais ou menos a largura dos ombros. As palmas CONTINUAM viradas uma para a outra, como quem abre uma cortina ou mostra o tamanho de algo. O sorriso abre junto.
4. **No nome do prato:** uma PISCADINHA de um olho só, de cerca de 0,3 s (`piscaE`/`piscaD` de `modelos.js`). Junto, a cabeça inclina uns 10° para o lado do olho que pisca. Desligue a piscada natural nessa frase, para não parecer uma segunda piscadinha.
5. **Depois do nome do prato:** as mãos descem naturais em cerca de 0,4 s, já para a próxima cena.

A placa da série (desenho do ep. 72) não muda: entra em "Trend" e vai para o canto superior esquerdo.

Confira com uma tira de 30 qps da frase inteira. Precisa dar para ver as mãos juntando, o balancinho, a abertura e a piscadinha.

## Lições dos eps. 71 a 75 (07/12/2026, valem para os próximos)

- **Gesto (atualizado em 08/12):** o gesto de juntar e abrir as mãos foi uma piada só do salpicão (ep. 71). Do ep. 72 em diante, na frase da série ela fala natural, com a mão acompanhando de leve, e dá uma piscadinha só com o olho no nome do prato. Não use o gesto v2 acima em nenhum outro vídeo.
- **Placa da série:** use o desenho do ep. 72 (`culinaria/episodios/72-natal02-rabanada/pecas72.js`): caixa vermelha com borda branca, árvore, "N/20" e faixa amarela "TREND 20 RECEITAS ATÉ O NATAL". Depois ela vira um selo pequeno no canto superior esquerdo.
- **Nome do prato no fecho:** bloco grande em duas linhas (desenho do ep. 75, `pecas75.js`), acima do rosto, por pelo menos 1,5 s antes do "FALTAM N". Pílula pequena foi reprovada.
- **Fogo:** línguas em três camadas (amarelo, laranja, vermelho), tremulando e mais baixas do lado da câmera, como nos eps. 72 e 75. Triângulo chapado foi reprovado. Sem luz rosa do fogo.
- **Comida reconhecível:** o usuário reprovou o primeiro salpicão ("parece algo genérico").
  - Use volume e as cores reais de cada ingrediente, que não podem se confundir (batata palha dourada x cenoura laranja).
  - No arroz à grega, cubos grandes de cenoura e pimentão, e passa dourada.
  - A versão ruim do gancho é o mesmo prato estragado.
- **Arquivos de conferência no scratchpad:** use um prefixo por episódio (ex.: `p73-`), porque agentes em paralelo sobrescreviam os PNGs uns dos outros.
- **Comida realista (usuário, 08/12, sobre a maionese do ep. 76: "pouco realista, não vai agradar o público"):** a boneca e a cozinha continuam low-poly, mas a COMIDA não.
  - Use `flatShading: false`, mais segmentos e quinas arredondadas.
  - Molhos e cremes têm brilho (rugosidade ~0,2–0,3) e cobrem os pedaços. Uma massa cremosa contínua preenche os espaços, para não virar "pilha de blocos".
  - As cores ficam perto das da comida de verdade, sem saturar.
  - Use luz quente e um reflexo especular no prato pronto. Confira em close a 1080 antes do final: tem de dar fome.
- **Nome do prato popular (usuário, 08/12):** fale o nome que o público conhece e procura. Ele reprovou "tender" ("ninguém vai se interessar por TENDER, use a palavra PERNIL"). Nome técnico ou de marca só no comentário fixado.
- **Voz de personagem:** o Tio usa a voz `culinaria_personagens.tio` (Manoel Lopes). A "Papai Noel" foi reprovada porque soava como gravada num banheiro.
- **Referências aprovadas para copiar o jeito:** maionese realista no ep. 76 (`pecas76.js`), biscoito decorado no ep. 77 (`pecas77.js`), calda brilhante e fogo em camadas no ep. 78 (`pecas78.js`), placa da série no ep. 72 e bloco do nome no ep. 75.

## Personagens natalinos (do ep. 81 em diante, pedido do usuário em 09/12)

O usuário pediu personagens de Natal "xingando, discutindo, elogiando". A Cozinheira (voz Bea) continua narrando e fazendo a receita; os personagens entram em 2 ou 3 falas curtas: gancho (xinga o prato que deu errado), meio (discute ou dá palpite errado, a Bea responde calma) e fim (elogia o prato pronto).

- **Áudio:** gerado por `ferramentas/tts_multi.py` a partir de `falas.json` (`[{quem, texto}]`). `palavras.json` tem o campo `"quem"` em cada palavra (`bea`, `noel`, `duende`, `rena`). `falas-tempos.json` traz o início e o fim de cada fala. A boca da Cozinheira mexe SÓ nas palavras `quem == "bea"`; a boca de cada personagem, só nas palavras dele. Enquanto um fala, os outros reagem: olham para quem fala, cruzam os braços, balançam a cabeça. Ninguém fica congelado.
- **Vozes:**
  - Papai Noel (`noel`): Manoel Lopes.
  - Duende/gnomo (`duende`): Gabriel com o tom 5 semitons acima.
  - Rena (`rena`): Gabriel um pouco mais grave.
- **Visual:** são cartuns low-poly no mesmo estilo da Cozinheira. Monte sobre o rig da `Cozinheira`, como o `Tio` do `pecas78.js` (classe que estende `Cozinheira`), para herdar braços, IK, boca e olhos. Classe nova num arquivo `natalinos.js` dentro da pasta do episódio; os próximos episódios copiam dali.
  - **Papai Noel:** roupa vermelha com barra de pelo branco; cinto preto com fivela dourada; barba e bigode brancos e fofos (a barba acompanha a boca); gorro vermelho com pompom; bochechas rosadas.
  - **Gnomo/duende:** pequeno (mais ou menos meia Cozinheira), gorro vermelho cônico e alto caindo até o nariz (sem olhos visíveis), barba grande e branca, nariz redondo e rosado, túnica verde. Fica em pé na bancada.
  - **Rena:** bípede, pelo marrom; focinho e barriga mais claros; chifres galhados; orelhas grandes; nariz PRETO; cachecol vermelho e verde.
- **Personagens de terceiros:** nada de personagem com dono (Grinch, Rudolph de nariz vermelho, os de filme), por risco de denúncia de direitos autorais. Só figuras genéricas do folclore: Papai Noel, rena, gnomo/duende, boneco de neve.
- **Duração:** com os personagens a voz passa de 70 s (ep. 81 tem 74,5 s, ep. 82 tem 69,8 s). Para esses vale até 76 s.
- **Tempo:** o usuário reclamou de "2 h por vídeo". Faça direto, sem ficar iterando à toa: quadros soltos nos momentos-chave, no máximo 2 renders finais e uma conferência objetiva.
