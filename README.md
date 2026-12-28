# GTA 6: vídeos de dicas para TikTok

Este repositório guarda o processo e as ferramentas dos vídeos de dicas de GTA 6 da conta **@medevolveoingresso**. São vídeos verticais de cerca de 1 min a 1 min 20 s, narrados em português, montados com trechos de guias do YouTube. Cada vídeo mostra onde fica cada coisa no mapa do jogo e como chegar lá.

Os vídeos, os áudios e as gravações de origem não ficam aqui. São pesados e saem de novo dos scripts. Ficam aqui os roteiros, as listas de cortes, as legendas de postagem e as regras.

## Estrutura

| Caminho | O que é |
|---|---|
| `gta6/briefing/ESPEC-EPISODIO.md` | Especificação completa de um episódio, com todas as regras. **Leia antes de criar um vídeo.** |
| `gta6/PLANO.md`, `gta6/PAUTA.md` | Plano da série e lista de pautas. |
| `gta6/briefing/PESQUISA-BUILDS-CARROS.md` | Pesquisa de builds de carros (Batmóvel, carro de fuga) para pautas novas. |
| `gta6/episodios/<NN-nome>/` | Um episódio: `roteiro.txt`, `voz.txt`, `itens.json` e `fontes.md`, e às vezes `gancho*.txt`. |
| `gta6/legendas/` | Legendas de postagem do TikTok, em passo a passo. |
| `gta6/montar.py` | Monta o vídeo final a partir da narração e do `itens.json`. |
| `gta6/trocar_gancho.py` | Troca só a primeira frase de um vídeo já narrado, para gastar pouco crédito de voz. |
| `gta6/ferramentas/guia_recortes.py` | Folha de conferência: uma miniatura de cada trecho, com o recorte vertical desenhado. |
| `FORMULA-VIDEO-ANIMADO.md` | **Como fazer vídeo animado** (boneco 2D em mundo 3D), para qualquer tema. |
| `gta6/estudio3d/` | Elenco e cenário da série animada, e o script que liga a voz à animação. |
| `ferramentas/tts.py` | Gera a narração na ElevenLabs, com o tempo de cada palavra. |
| `ferramentas/postar-tiktok/` | Agenda o vídeo no TikTok Studio pelo navegador. |
| `vozes/config.json` | Voz e modelo da ElevenLabs. |

## Requisitos

- Python 3 com Pillow, além de `ffmpeg` e `ffprobe` no PATH.
- `yt-dlp` com `--js-runtimes node`, para baixar os guias do YouTube. Se o YouTube pedir login, use os cookies do navegador, num arquivo com permissão 600 que você apaga logo depois.
- Node 18 ou mais novo, com `npm install playwright-core`, para o agendador.
- Um arquivo `.env` na raiz com `ELEVENLABS_API_KEY=...`. Ele nunca vai para o Git. O plano Starter ou um superior permite uso comercial.
- O Brave aberto com `ferramentas/postar-tiktok/abrir-navegador.sh` (perfil próprio na porta 9222) e logado na conta do TikTok.

## Como criar um vídeo novo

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

Confira tudo antes de gerar: refazer a narração gasta crédito.

### 4. Cortes (`itens.json`)

Cada item tem:
- **`gatilho`:** a palavra da narração em que o item começa.
- **`clipes`:** lista de trechos com `t` (segundo no vídeo de origem), `x` (centro do recorte, de 0 a 1), `fonte` e, se precisar, `corte_topo` e `corte_base`.
- **`mapa`:** **obrigatório** em todo item que tem um lugar. Use primeiro um quadro afastado, com o nome da região, e depois o quadro perto, com o pino. Pode ser uma lista com dois clipes.

O topo do arquivo tem `fonte` (o vídeo padrão), `abertura` (os trechos do começo) e `fecho` (gatilho "Salva"). Veja os episódios em `gta6/episodios/` como modelo.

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
