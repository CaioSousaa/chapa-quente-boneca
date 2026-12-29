# GTA 6: como criar os vídeos para TikTok

Este repositório guarda só o necessário para criar os vídeos da conta **@medevolveoingresso**: o passo a passo, as ferramentas e o que já foi aprendido. Os vídeos são verticais e narrados em português.

| Tipo de vídeo | Como fazer |
|---|---|
| **Dicas com gameplay** (carros, armas, segredos, com o mapa) | siga este README |
| **Animado** (boneco 2D em mundo 3D, qualquer tema) | siga [`FORMULA-VIDEO-ANIMADO.md`](FORMULA-VIDEO-ANIMADO.md) |
| **Cartoon noir** (caricatura com contorno preto, notícia e pessoas reais) | siga [`animacao-cartoon-noir/COMO-FAZER.md`](animacao-cartoon-noir/COMO-FAZER.md) |
| **Fernanda** (personagem principal: conta experiências no quarto, se maquiando) | siga [`animacao-cartoon-noir/FERNANDA.md`](animacao-cartoon-noir/FERNANDA.md); história e formato em [`FERNANDA-LORE.md`](animacao-cartoon-noir/FERNANDA-LORE.md) |
| **Luta 3D** (história original com briga, boneco 2D em cenário 3D) | siga [`luta-3d/COMO-FAZER.md`](luta-3d/COMO-FAZER.md) |

Vídeos, áudios, imagens e gravações de origem não ficam aqui: são pesados e saem de novo dos scripts.

## Estrutura

| Caminho | O que é |
|---|---|
| `gta6/CONHECIMENTO.md` | O que funciona, o que foi rejeitado, ideias de pauta e glossário de pronúncia. **Leia antes de criar um vídeo.** |
| `gta6/briefing/ESPEC-EPISODIO.md` | Especificação de um episódio com gameplay, com o formato do `itens.json`. |
| `gta6/briefing/PESQUISA-BUILDS-CARROS.md` | Pesquisa pronta de builds de carros para pautas novas. |
| `gta6/EPISODIOS-FEITOS.md` | Roteiro, legenda e fontes dos episódios anteriores. |
| `gta6/episodios/` | Modelos: `18` (passo a passo) e `20` (lista) com gameplay; `22` (drama) e `23` (comédia) animados. |
| `gta6/legendas/` | Legendas de postagem dos modelos. |
| `gta6/montar.py` | Monta o vídeo com gameplay a partir da narração e do `itens.json`. |
| `gta6/trocar_gancho.py` | Troca só a primeira frase de um vídeo já narrado, para gastar pouco crédito de voz. |
| `gta6/ferramentas/guia_recortes.py` | Folha de conferência: uma miniatura de cada trecho, com o recorte vertical desenhado. |
| `gta6/estudio3d/` | Elenco e cenário da série animada, e o script que liga a voz à animação. |
| `ferramentas/tts.py`, `vozes/config.json` | Narração na ElevenLabs, com o tempo de cada palavra. |
| `ferramentas/postar-tiktok/` | Agenda o vídeo no TikTok Studio pelo navegador. |

## Requisitos

- Python 3 com Pillow, além de `ffmpeg` e `ffprobe` no PATH.
- A fonte Inter (Black, BlackItalic e ExtraBold) instalada: no Mac, em `~/Library/Fonts`.
- `yt-dlp` com `--js-runtimes node`, para baixar os guias do YouTube. Se o YouTube pedir login, use os cookies do navegador, num arquivo com permissão 600 que você apaga logo depois.
- Node 18 ou mais novo, com `npm install playwright-core`, para o agendador.
- Um arquivo `.env` na raiz com `ELEVENLABS_API_KEY=...`. Ele nunca vai para o Git. O plano Starter ou um superior permite uso comercial.
- O Brave aberto com `ferramentas/postar-tiktok/abrir-navegador.sh` (perfil próprio na porta 9222) e logado na conta do TikTok.

## Como criar um vídeo com gameplay

### 1. Pauta e pesquisa

Escolha um assunto concreto e visual: um carro raro e como pegar, um easter egg, armas que dá para perder. Ache dois ou três guias no YouTube que mostrem o lugar e o **mapa do jogo com o pino**. Baixe os guias para `gta6/fontes/<canal>_<id>.mp4` e anote os canais em `fontes.md`, porque eles vão nos créditos.

### 2. Roteiro (`roteiro.txt`)

- **Duração:** em média 1 min 20 s, uns 220 a 230 palavras. Nunca menos de 61 s, que é o mínimo para ser monetizado.
- **Gancho:** uma afirmação concreta e visual que deixa curiosidade, sem fofoca. Exemplos:
  - "O GTA 6 escondeu 4 carcaças de um dos carros mais raros do mundo."
  - "Tem um disco voador no GTA 6 que te abduz de madrugada."
- **Ganchos proibidos:** "Quase ninguém sabe", "O X jurou", e afirmar quantos existem no jogo inteiro ("os 7 carros espalhados pelo mapa"). Para coisas que existem em grande número, pergunte se a pessoa sabe onde ficam: "Cê sabe onde ficam esses carros no GTA 6?".
- **Narração natural:** conte como quem explica para um amigo, sem lista com rótulo e dois-pontos ("Popa: ...", "Cofre: ...").
- **Final:** um pedido para salvar ("Salva pra fazer depois") e uma pergunta para os comentários.
- **Rede social:** sempre "Twitter" ou "o antigo Twitter", nunca "X".

### 3. Pronúncia (`voz.txt`)

É o mesmo texto do roteiro, com o **mesmo número de palavras**, mas com os nomes em inglês escritos como um brasileiro fala. Exemplos:

| No roteiro | No `voz.txt` |
|---|---|
| GTA 6 | gê-tê-á seis |
| Jason | Djêison |
| Tommy Vercetti | Tômi Versséti |
| Vice City | Váice Síti |
| Starfish Island | Istárfish Áiland |
| Twitter | Tuíter |

O glossário completo está em `gta6/CONHECIMENTO.md`. Confira tudo antes de gerar: refazer a narração gasta crédito.

### 4. Cortes (`itens.json`)

Cada item tem:
- **`gatilho`:** a palavra da narração em que o item começa.
- **`clipes`:** lista de trechos com `t` (segundo no vídeo de origem), `x` (centro do recorte, de 0 a 1), `fonte` e, se precisar, `corte_topo` e `corte_base`.
- **`mapa`:** **obrigatório** em todo item que tem um lugar. Use primeiro um quadro afastado, com o nome da região, e depois o quadro perto, com o pino. Pode ser uma lista com dois clipes.

O topo do arquivo tem `fonte` (o vídeo padrão), `abertura` (os trechos do começo) e `fecho` (gatilho "Salva"). Use como modelo `gta6/episodios/20-fantasmas/` (lista) e `gta6/episodios/18-garagem-secreta/` (passo a passo).

Antes de montar, gere a folha de conferência:

```bash
python3 -I gta6/ferramentas/guia_recortes.py gta6/episodios/<ep> guia.jpg
```

Confira em cada trecho:
- a pessoa ou o objeto no centro;
- nada de legenda em inglês queimada no vídeo, tela de menu, celular com texto, logo ou emoji de outro canal dentro do recorte.

Para tirar o que sobrar, ajuste `x`, use `corte_topo` e `corte_base`, ou troque o trecho.

### 5. Narração

```bash
python3 ferramentas/tts.py gta6 gta6/episodios/<ep>
```

Isso gera `audio.mp3` e `palavras.json`, com o tempo de cada palavra. Para trocar só o gancho de um vídeo já narrado, escreva `gancho.txt` e `gancho-voz.txt` e rode o comando abaixo, onde N é quantas frases do começo o gancho novo substitui:

```bash
python3 gta6/trocar_gancho.py gta6/episodios/<ep> N
```

### 6. Montagem

```bash
python3 gta6/montar.py gta6/episodios/<ep>
```

- **Estilo limpo** (`LIMPO = True`): gameplay em tela cheia, cortes secos e legenda pequena embaixo, com contorno preto. Só uma faixa preta fina no topo esconde o título do guia de origem.
- **Duração:** se a narração ficar curta, o script desacelera até 0,92. Se mesmo assim não chegar a 61 s, ele para.
- **Conferência:** confira o `final.mp4` numa folha de quadros. Precisa ter pelo menos 61 s, menos de 50 MB e o mapa em cada lugar, e não pode ter tela preta.

### 7. Legenda e agendamento

A legenda de postagem segue o formato de `gta6/legendas/`:
- o gancho;
- os passos numerados (1️⃣ 2️⃣ ...);
- um aviso ⚠️ se houver requisito (capítulo, edição, ferramenta);
- "Salva pra não se perder 📌";
- os créditos ("Imagens: <canais>");
- as hashtags.

Não use "comenta MAPA".

```bash
node ferramentas/postar-tiktok/postar.mjs <legenda.md> AAAA-MM-DDTHH:MM --confirmar
```

O script só **agenda** e nunca usa "Publicar agora". Os horários da série são 8h, 12h e 16h. Se o TikTok disser que acabou o limite diário de verificações, o script segue sem ela.
