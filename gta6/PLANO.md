# GTA 6: plano da série de guias (22/12/2026)

Vídeos de dicas e curiosidades de GTA 6, no formato das duas referências que o usuário mandou. As ideias de vídeo estão em `PAUTA.md`.

## Decisões do usuário (22/12)

- 3 vídeos por dia, porque GTA 6 está muito buscado e a chance de estourar é alta.
- Posta na conta atual, que já é monetizada. O objetivo é alcance, não seguidores: sem card de "segue"; o vídeo pede para salvar e compartilhar.
- Voz da ElevenLabs. As vozes grátis (edge-tts) ficaram ruins para o usuário.
- Temas mais buscados: cortes e visuais, onde achar carros, armas lendárias, locais de roubo e easter eggs (Pé Grande, OVNI). Animais lendários ficam de fora.

## Visual (decisão do usuário, 22/12)

- A imagem ocupa a tela inteira. Nada de quadro centralizado com fundo desfocado: no celular fica feio e perde a atenção. O primeiro piloto foi rejeitado por isso.
- O zoom é o mínimo que ainda enche a tela, sem movimento de câmera: o item (o cabelo, por exemplo) tem que aparecer inteiro.
- O visual é de Vice City: neon rosa, ciano, laranja e roxo, cantos neon e um flash rosa em cada corte.
- Abertura de vídeo de lista (vários itens num lugar só, como os cortes): um quadro animado com a foto de cada item e o último como "?", com o título neon em cima.
- O enquadramento segue a cabeça do Jason (centro por capítulo em `itens.json`, campo `rosto`), para ele ficar no meio da tela.
- Pouco texto na tela: o título só na abertura e, depois, o marcador N/total no canto e uma legenda pequena embaixo com a transcrição da fala (para quem assiste sem som). Sem legenda grande no meio, sem card de nome e sem local escrito. (O piloto v2 foi rejeitado por legenda grande cobrindo o cabelo e por zoom e ritmo rápidos demais.)
- Ritmo normal: narração sem aceleração.
- Mapa sempre: todo item que tem um lugar (carro, arma, revista, loja, easter egg) abre com o mapa do jogo mostrando o local, antes da cena da coisa. Sem mapa ninguém assiste (regra do usuário em 22/12/2026; quatro vídeos sem mapa foram desagendados e refeitos). No `itens.json`, isso é o campo `mapa` de cada item.
- Gancho variado: cada vídeo abre com um gancho próprio do tema (pergunta, desafio, afirmação forte, mito a desmentir, número). Nada de todos começarem com "Quase ninguém sabe".
- O vídeo tem pelo menos 61 s, como na linha da boneca. O `montar.py` para se der menos.
- A voz Chris (ElevenLabs) foi aprovada. Nomes em inglês vão num `voz.txt` escrito como brasileiro lê ("Djêison", "Uótson Bêi", "Qui Lênto"), com o mesmo número de palavras do `roteiro.txt`, para a voz não falar com pronúncia inglesa.

## O que as referências fazem

Os arquivos estão em `referencias/`: o mp4, uma grade de frames (`*_grade.jpg`, um a cada 2,5 s) e o info.json do yt-dlp.

| | @gta6aloprado, "13 visuais secretos do Jason" | @luketuke_, "10 veículos sem rastreador" |
|---|---|---|
| Resultado | 28,7 mil views, 2,1 mil salvos, perfil com 1,8 mil seguidores | 176,9 mil views, 8,8 mil salvos, 7,9 mil seguidores |
| Duração | 65 s | 77 s |
| Imagem | Sem gameplay próprio: cards de retrato do personagem, mapa recortado com pino, ilustração do local, meme | Gameplay gravado pelo criador, mais o mapa do jogo |
| Voz | Narração rápida, um item a cada 4–5 s | Frase fixa por item: local, carro, "sem rastreador", preço |
| Na tela | Número "N/13", etiqueta de categoria (CABELO, BARBA, BIGODE), nome numa faixa azul, local com pino, legenda grande palavra por palavra | Card com número, local, nome e preço; legenda palavra por palavra |
| Retenção | Virada "até aí normal" no meio, "2 em 1", card "14?" pedindo para seguir, "o pior de todos" no fim, pergunta de fechamento | Gancho "10 veículos… já no capítulo 2", dica final "não achou?" |
| Legenda do post | Pede para salvar, credita as fontes dos mapas e a licença da música | Explica o que foi testado |

Os dois são listas numeradas de locais. Salvamentos quase do tamanho das curtidas: a pessoa guarda o vídeo como guia.

**O formato que dá para fazer é o do @gta6aloprado**, porque não precisa de gameplay nosso: tudo é montado com imagens (prints, mapas, retratos) em movimento, com texto e narração. O do @luketuke_ precisa de alguém jogando e gravando.

## Linha de produção

1. **Tema e pesquisa.** Os guias têm os fatos e os prints: PowerPyx, wiki de GTA 6 da Dexerto, GMTreks, Beebom. Quando as fontes discordam (o local do Pé Grande, por exemplo), o vídeo diz isso ou usa a mais recente.
2. **Clipes de referência.** O `yt-dlp` baixa do TikTok e do X de graça (detalhes abaixo). Os clipes servem para estudo e para tirar imagens do jogo. Repostar o clipe inteiro de outra pessoa arrisca strike de direito autoral e o filtro de "conteúdo não original" do TikTok, então só entram trechos curtos dentro da nossa edição, com crédito na legenda.
3. **Roteiro.** De 60 a 65 s (nunca menos de 61 s), um item a cada 4–5 s, virada no meio, melhor item no fim, pergunta de fechamento.
4. **Voz.** ElevenLabs, pelo `ferramentas/tts.py`, com uma voz nova para o nicho em `vozes/config.json`.
5. **Edição.** Cards com número, categoria, nome e local por cima do print ou clipe, legenda palavra por palavra. O motor `estudio/` já renderiza texto e imagem em mp4; outra opção é um modelo novo em ffmpeg/HTML para a série.
6. **Postagem.** O mesmo `ferramentas/postar-tiktok/postar.mjs`.

## Baixar vídeos de graça e automático (testado em 22/12)

As ferramentas estão em `ferramentas/.venv`: yt-dlp 2026.12.12 com curl-cffi, mais gallery-dl.

| O quê | Funciona? | Comando |
|---|---|---|
| Um vídeo do TikTok, sem marca d'água | Sim, sem login | `ferramentas/.venv/bin/yt-dlp -o "%(uploader)s_%(id)s.%(ext)s" <link>` |
| Lista de um perfil do TikTok com views (para achar o que funciona) | Sim, sem login | `yt-dlp --flat-playlist --print "%(id)s %(view_count)s %(title)s" https://www.tiktok.com/@perfil` |
| Busca ou hashtag do TikTok | Não, o extrator do yt-dlp está quebrado | Ler a página de busca no Brave do TikTok (porta 9222, já logado) com um script Playwright |
| Vídeo de um post do X | Sim, com a sessão do Brave (sem ela o X dá 403) | `node gta6/ferramentas/cookies-x.mjs ~/.cache/x-cookies.txt` e depois `yt-dlp --cookies ~/.cache/x-cookies.txt <link do post>` |
| Busca do X | Sim: o usuário entrou no X no Brave do TikTok em 22/12 | `node gta6/ferramentas/buscar-x.mjs "GTA 6 easter egg"` (lista posts, views, link e se tem vídeo) |
| Guia longo do YouTube (mapa + local + resultado) | Sim, sem login | `yt-dlp -f "bv*[height<=1080]+ba" --merge-output-format mp4 --write-info-json <link>`; os capítulos do vídeo marcam cada item |
| Assistir o clipe | Sim | Grade de frames com `ffmpeg` e transcrição com faster-whisper, como foi feito nas duas referências |

## Voz e custo

Um roteiro de 60 s tem uns 900 a 1.000 caracteres. 3 vídeos por dia gastam uns 90 mil caracteres por mês; 2 por dia, uns 60 mil.

- **ElevenLabs, conta atual:** plano grátis, 10 mil caracteres por mês (0 usados em 22/12). Dá uns 10 vídeos e não permite uso comercial. Para o volume combinado é preciso um plano pago; confirmar o preço atual no site.
- **edge-tts (Microsoft):** grátis, mas só tem duas vozes pt-BR (Antonio e Francisca), que o usuário achou ruins. As amostras estão em `amostras-voz/`.

## Pendente

- Qual plano da ElevenLabs comprar e qual voz usar na série.
