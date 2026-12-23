# Spec for preparing one GTA 6 TikTok episode (for research agents)

Project root: /home/caio/Documentos/dev/tiktok-videos (call it ROOT). The GTA 6 line lives in ROOT/gta6.
Read first: ROOT/gta6/PLANO.md (rules), ROOT/gta6/PAUTA.md (topic ideas and sources), and the finished
example episode ROOT/gta6/episodios/01-visuais-jason/ (roteiro.txt, voz.txt, itens.json).

The game is out (released Nov 2026); guides and gameplay videos exist on YouTube.

## What you deliver, in ROOT/gta6/episodios/<NN-slug>/

1. `roteiro.txt`: narration in Brazilian Portuguese, casual TikTok tone ("tá", "pra", "cê"), one paragraph.
   - 160 to 172 words and AT MOST 840 characters in voz.txt (hard limit: ElevenLabs credits). Prefer short
     words. The voice reads ~170 words/min and the builder slows it down to 0.92 at most, so fewer than 158
     words is too short (video must be at least 61 s).
   - Structure: a hook in the first sentence (curiosity, "quase ninguém sabe"), then the items or steps,
     the strongest item last, a "salva" call to action and a closing question that invites comments.
   - Each item starts with a distinctive word (the trigger) that appears at that point and is easy to match.
   - Facts checked in at least two recent sources (guides or the footage itself). Never invent locations.
2. `voz.txt`: the same text with every English name respelled the way a Brazilian reads it, so the voice does
   not use an English accent (examples: Jason -> Djêison, Lucia -> Lúcia, Watson Bay -> Uótson Bêi,
   Vice City -> Váice Síti, Key -> Qui, GTA 6 -> gê-tê-á seis). It MUST have exactly the same number of
   whitespace-separated words as roteiro.txt (check with python: len(text.split())). Multi-word names stay
   the same number of words (hyphenate inside a token when needed).
3. `itens.json` in the generic format below.
4. `fontes.md`: the source video URL(s), channel name(s) to credit, and the web sources used for the facts.

Do NOT call ElevenLabs or any TTS, and do not render the video. Do not post anything anywhere.

## Footage

- Find a YouTube guide/gameplay video that shows each item (ideally with chapters). Search and download with
  the venv: ROOT/ferramentas/.venv/bin/yt-dlp. Search: `yt-dlp --flat-playlist --print "%(id)s|%(title)s|%(channel)s|%(duration)s" "ytsearch15:gta 6 ..."`.
  Download into ROOT/gta6/fontes/ as `<Channel>_<id>.mp4` with `--write-info-json -f "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080]" --merge-output-format mp4 -o "ROOT/gta6/fontes/%(channel)s_%(id)s.%(ext)s"`. Prefer 1080p.
  If a file for that id already exists in fontes/, reuse it.
- Prefer footage of the game itself, with no facecam and no big on-screen text. Note in itens.json any
  permanent overlay band at the top (`corte_topo`, pixels at 1080p to crop off).
- Find exact timestamps by looking at frames: `ffmpeg -nostdin -v error -ss T -i file -frames:v 1 -vf scale=480:-1 out.jpg`
  or contact sheets (`-vf "fps=1/2,scale=240:-1,tile=8x6" -frames:v 1`). Look at the images (Read tool).
  Put scratch images in your own scratch dir, not in the project.
- Each clip timestamp must point at footage that shows that item (the car, the weapon, the place, the egg).
  Pick moments with the subject roughly centered or note its horizontal center `x` (0..1 of the source
  width): the vertical 9:16 frame shows only the middle ~32% of a 16:9 source, so `x` matters.

## itens.json (generic format)

```json
{
  "titulo": ["LINE 1 IN CAPS", "LINE 2"],
  "fonte": "fontes/<file>.mp4",
  "corte_topo": 0,
  "marcador": true,
  "itens": [
    {"gatilho": "Word", "clipes": [{"t": 123.4, "x": 0.5}, {"t": 130.0, "x": 0.55}], "foto": {"t": 125.0, "x": 0.5}}
  ],
  "fecho": {"gatilho": "Salva", "clipes": [{"t": 200.0, "x": 0.5}]}
}
```

- `titulo`: 2 short lines for the opening board (line 1 up to ~20 chars).
- `gatilho`: the first word of that item in roteiro.txt (with punctuation stripped), in order; items must
  appear in the same order as in the text. The opening (before the first trigger) shows an animated board
  with one photo per item (`foto`, a frame that identifies the item), the last one hidden as "?".
- The builder supports `fonte` and `corte_topo` on any clip or `foto`. A long item plays each clip for
  (item duration / number of clips), continuously from `t`, so for long items give more clips or make sure
  the footage after `t` has no cut for that long.
- `clipes`: 2 or 3 moments per item (each plays ~2-3 s from `t`, in order), so the screen changes often.
  An item may set `"fonte"` on a clip to use another downloaded file.
- `marcador`: true for numbered lists (shows N/total); false for a single easter egg told in steps.
- `fecho`: the call-to-action word ("Salva" or similar) and a good final clip (the best item again).

## MAP RULE (user, 22/12/2026): every location needs the in-game map

Viewers only watch these videos if they see WHERE things are. Every item that has a place (a car, a weapon,
a magazine, a store, an egg, a step that goes somewhere) must open with a shot of the in-game map (pause
map or minimap zoomed in) showing that location with its marker/waypoint, before the footage of the thing.
Add it to the item as `"mapa": {"t": 12.0, "x": 0.5}` (same fields as a clip: `fonte`, `corte_topo`,
`corte_base` allowed; may also be a list of 2 map clips). The builder plays the map for ~35% of the item
(1.6 to 2.6 s), then the `clipes`. Pick `t` where the map is already open and zoomed on the place (not
mid-transition) and set `x` to the marker's horizontal position so it is visible in the 9:16 crop (the
crop shows only the middle ~32% of a 16:9 frame around `x`). If the item's source has no map, find another
video (guide with map shots) of the same place and use it via `fonte`. Only items with no location at all
(e.g. "drink with the metalheads", "the reward") may skip `mapa`.

## HOOK RULE (user, 22/12/2026): no more "Quase ninguém sabe"

Every first draft opened with "Quase ninguém sabe...". The user wants each video to open with a DIFFERENT
hook that fits its topic. Vary the form: a direct question ("Cê sabia que dá pra..."), a challenge
("Aposto que cê passou do lado disso"), a strong claim ("O carro mais raro do GTA 6 tá numa garagem"),
an order ("Para tudo e salva esse vídeo"), a myth to bust ("O X jurou que..."), a number ("Sete cabelos
que o jogo esconde"). Short (under ~12 words), first sentence only, no two episodes with the same opening
words. Careful: the builder matches triggers case-insensitively, so the hook must not contain any trigger
word (e.g. "mas" when an item trigger is "Mas") before that item.

## REGRA DE NARRAÇÃO NATURAL (22/12/2026)

- Não narre em formato de lista com rótulo e dois-pontos ("Popa: ...", "Cofre: ...", "Casa: ..."). Isso soa mecânico. Conte como uma pessoa explicando pra um amigo: "Dá a volta e entra pela popa...", "O cofre fica na parede da direita".
- Gancho sem boato de terceiros ("O X jurou...", "dizem que..."). Vá direto ao que o jogador ganha ou descobre.
- Em listas de carros (ou qualquer coisa que existe em grande número), não afirme que são "os N do jogo" nem que estão "espalhados pelo mapa". Pergunte se a pessoa sabe onde ficam esses, e chame pelo nome do jogo: "Cê sabe onde ficam esses carros no GTA 6?".
- Os gatilhos do itens.json podem ser qualquer palavra da frase (sem rótulo). Escolha a palavra em que o lugar ou objeto é citado, pra o mapa entrar na hora certa.

## REGRA DE PRONÚNCIA (22/12/2026)

Todo nome em inglês no voz.txt vai escrito como um brasileiro fala, não como um americano: Tommy Vercetti = "Tômi Versséti", Jason = "Djêison", Vice City = "Váice Síti", Starfish Island = "Istárfish Áiland". Na dúvida, escreva a forma aportuguesada que um gamer brasileiro usaria. Refazer narração gasta crédito, então acerte antes de gerar.

## REGRA DE ENQUADRAMENTO (22/12/2026)

Antes de montar, gere a folha-guia de recortes (uma miniatura por clipe com a janela 9:16 desenhada) e confira:
- a pessoa ou o objeto principal no centro da janela (ajuste "x");
- nada de legenda queimada, aba de menu, celular com texto, tela de menu, emoji de edição de outro canal ou logo dentro da janela (use corte_topo / corte_base ou troque o trecho);
- mapas com corte_topo 80 para tirar a barra de abas do jogo.

## REGRA DO TWITTER (22/12/2026)

Na narração e nas legendas, nunca diga "X" para a rede social: diga "Twitter" ou "o antigo Twitter". Ninguém entende "o X". No voz.txt escreva "Tuíter".

## ESTILO LIMPO E DURAÇÃO (22/12/2026)

- Visual limpo (montar.py LIMPO = True): gameplay em tela cheia, cortes secos, só a legenda pequena. Sem cantos neon, faixas roxas, marcador N/total, flash rosa ou título neon.
- Gancho no estilo dos reels de referência (@mobilegamesofcc): uma afirmação concreta e visual que abre curiosidade. Ex.: "O GTA 6 escondeu 4 carcaças de um dos carros mais raros do mundo."
- Legenda do TikTok em passo a passo numerado (1️⃣ 2️⃣ ...), "Salva pra não se perder 📌", créditos e hashtags. Sem "comenta MAPA".
- Roteiros novos: média de 1 min 20 s (uns 220 a 230 palavras). Vídeos de visual (cabelo, roupa) podem ter muitos itens.
- Mapa: primeiro um quadro afastado com o nome da região, depois o quadro perto com o pino (mapa como lista de dois clipes).
