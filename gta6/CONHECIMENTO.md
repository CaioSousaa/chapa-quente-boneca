# Conhecimento da série

O que já foi decidido, testado e aprendido nos primeiros 23 vídeos. O passo a passo está no [`README.md`](../README.md) (vídeo com gameplay) e em [`FORMULA-VIDEO-ANIMADO.md`](../FORMULA-VIDEO-ANIMADO.md) (vídeo animado).

## O que funciona

- **Lista numerada de lugares.** As duas referências estudadas (@gta6aloprado e @luketuke_) são guias que a pessoa salva para usar depois. O objetivo é alcance e salvamento: não peça para seguir.
- **Mapa em todo item que tem lugar.** Primeiro um quadro afastado, com o nome da região, depois o quadro perto, com o pino. Quatro vídeos sem mapa foram refeitos.
- **Melhor item no fim**, com uma virada antes dele ("Mas o mais raro é esse").
- **Temas mais buscados:** visuais, carros, armas lendárias, roubos e easter eggs. Animais lendários ficam de fora.
- **Ordem de postagem misturada:** nunca dois vídeos seguidos do mesmo tema.
- **Animação:** o estilo aprovado é o boneco 2D em mundo 3D, com humor escrachado: exagerar ao pé da letra e pôr a graça na reação.

## O que foi rejeitado

| Tentativa | Problema |
|---|---|
| Vídeo no centro com fundo desfocado | fica feio no celular; a imagem ocupa a tela inteira |
| Neon, marcador N/total e flash rosa | trocado pelo estilo limpo (`LIMPO = True`) |
| Legenda grande no meio, zoom e ritmo rápidos | tapa o que interessa |
| Todo vídeo abrir com "Quase ninguém sabe" | cada vídeo tem um gancho próprio |
| Vozes grátis (edge-tts) | soam ruins; usamos a voz Chris, da ElevenLabs |
| Boneco que só respira e pisca | não parece animado |

## Lições do motor chibi 2D (aposentado)

Os episódios 21 e 22 começaram num motor 2D próprio, no estilo do @ecoemcena. Ele foi trocado pelo motor 3D. O que vale levar para qualquer animação:

- A boca segue o volume da voz, só nas falas do personagem.
- O personagem entra e sai andando, aponta, leva a mão ao peito, pula e olha para os lados.
- A câmera se aproxima do rosto de quem fala.
- A legenda mostra 2 ou 3 palavras por vez.
- Contorno escuro e grosso em tudo; cabeça com uns 40% da altura do corpo.
- Personagem simples sobre cenário detalhado: o contraste é a graça do estilo.
- A história emocional tem umas 8 cenas e fecha com uma pergunta.

O código está no histórico do Git (commit `b13aad6`): `gta6/estudio/`, `gta6/animar.py` e `gta6/montar_historia.py`.

## Achar e baixar vídeos

- **YouTube:** `yt-dlp -f "bv*[height<=1080]+ba" --merge-output-format mp4 --write-info-json <link>`. Os capítulos do vídeo costumam marcar cada item.
- **TikTok, um vídeo:** `yt-dlp <link>`, sem login.
- **TikTok, perfil inteiro com views** (para achar o que funciona): `yt-dlp --flat-playlist --print "%(id)s %(view_count)s %(title)s" https://www.tiktok.com/@perfil`
- **TikTok, busca e hashtag:** não funcionava no `yt-dlp` em 22/12/2026. Use o navegador logado.
- **X (Twitter):** só com a sessão do navegador. Post de lá é pista, não fonte: confira num guia ou no gameplay.
- **Direito autoral:** use só trechos curtos dentro da nossa edição, com crédito na legenda. Clipe inteiro de outra pessoa arrisca strike e o filtro de "conteúdo não original".
- **Guias bons para fatos:** PowerPyx, Dexerto, Beebom, GMTreks, KeenGamer e GamesFuze. Confira em pelo menos dois; eles discordam bastante.

## Skills opcionais

- **`rickclips-style-cpp`** é o motor do vídeo animado. A `FORMULA-VIDEO-ANIMADO.md` mostra como instalar.
- **Higgsfield** gera imagem e vídeo por IA, com conta própria. Nenhuma das duas receitas precisa dela. As skills são do repositório `higgsfield-ai/skills`.

## Ideias que ainda não viraram vídeo

Confira os fatos antes de escrever. Os builds de carros têm pesquisa pronta em [`PESQUISA-BUILDS-CARROS.md`](briefing/PESQUISA-BUILDS-CARROS.md). O que já foi feito está em [`EPISODIOS-FEITOS.md`](EPISODIOS-FEITOS.md).

- **5 referências escondidas que só fã de série pega.** Inclui o prédio do Dexter em Washington Island. Fontes: [Dexerto](https://www.dexerto.com/wikis/gta-6/easter-eggs/), [Beebom](https://beebom.com/gta-6-easter-eggs/).
- **O corte mais caro e o mais barato do salão.** Inclui onde ficam os 18 salões. Fonte: [KeenGamer](https://www.keengamer.com/articles/guides/gta-6-all-18-hair-salon-locations-and-hairstyles/).
- **Carro raro que some se você não registrar.** Explica o registro, o capítulo 2 e o app WAiNK. Fontes: [Gamebrief](https://www.gamebrief.net/gta-6/gta-6-rare-cars-locations), [AlcastHQ](https://alcasthq.com/gta-6-standout-vehicles/).
- **As 10 melhores armas lendárias, e a pior.** Fontes: [KeenGamer](https://www.keengamer.com/articles/guides/gta-6-15-best-legendary-weapons-and-where-to-find-them/), [Everything Edinburgh](https://everythingedinburgh.com/games/gaming/gta-6-legendary-weapons/).
- **As joalherias mais fáceis de roubar.** As duas de Balsero têm segurança baixa. Fonte: [KeenGamer](https://www.keengamer.com/articles/guides/all-20-jewelry-store-locations-in-gta-6/).
- **Roubos que contam para os 100% e os que não contam.** Fontes: [PowerPyx](https://www.powerpyx.com/?p=375681), [Final Boss](https://finalboss.io/gta-6-smash-n-grab-locations).
- **O easter egg em que você é sequestrado e caçado.** Quem sobrevive ganha um sniper lendário e 20 mil. Fonte: [@mislead](https://x.com/mislead/status/2123868239524708577).
- **O easter egg de Star Wars** (26 mil views). Fonte: [@ragingluvYT](https://x.com/ragingluvYT/status/2131576893707055428).
- **Os bunkers secretos e o bunker do presidente.** Fontes: [@bestgta6news](https://x.com/bestgta6news/status/2134655082863943790), [@DiVicehub](https://x.com/DiVicehub/status/2127054671202107465).
- **O porta-malas no pântano que enche de novo toda vez.** Fonte: [@ItsLuk3r](https://x.com/ItsLuk3r/status/2131838759909924942).

## Glossário de pronúncia

Como escrever no `voz.txt` para a voz falar como um brasileiro. Saiu das narrações já gravadas.

| No roteiro | No `voz.txt` |
|---|---|
| 0072 | zero-zero-sete-dois |
| 0212 | zero-dois-um-dois |
| 1010 | dez-dez |
| 731997 | 7-3-1-9-9-7 |
| Albany | Ólbani |
| Ambrosia | Ambrôsia |
| Ammu-Nation | Âmiu-Nêichon |
| Andrew Node | Ândru Nôude |
| Annabelle | Ánabel |
| Ark Royal | Árqui Róial |
| Assassin Nipper .38 | Assássin Nípper trinta-e-oito |
| Badger | Bédjer |
| Balsero | Balsêro |
| Bayside | Bêissáide |
| Belpoint | Belpóint |
| Blanc & Giroux | Blân e Jirú |
| Bobcat Key | Bóbquet Qui |
| Boone Speedway | Búni Spídiuêi |
| Brian | Bráian |
| Bugatti | Bugáti |
| Capri | Cápri |
| CASH TALKS | Quéch Tóks |
| Catalan Key | Cátalan Qui |
| Chatfield | Tchétfild |
| CLEAVES | Clívs |
| Coconut Cove Court | Côconat Côuv Córt |
| Coquette | Cokéti |
| Corvette | Corvéti |
| Cottonmouth | Cótonmaus |
| Covgari | Cóvgari |
| Crabshack VF5 | Crébi-xéqui vê-éfe-cinco |
| Credit Check | Crédit Tchéc |
| Crimson Palms | Crímson Páums |
| Crosstown | Cróstáun |
| Crown Jewels | Cráun Djúous |
| Cuban Hermes | Quiúban Hérmes |
| Dawson | Dóson |
| deck | déque |
| Decor District | Decór Dístriqui |
| Don Gone | Dón Gón |
| Donnie | Dóni |
| Double Cross | Dâbou Cróss |
| Draper Island | Drêiper Áilend |
| Drug Mule | Drâg Miúl |
| Dyke | Dáique |
| easter egg | íster ég |
| Effluvia | Eflúvia |
| Elegy | Élegi |
| Emerald | Émerald |
| Emerus | Émerus |
| Eternity | Itérniti |
| Frank's Waffles | Frênques Uófous |
| Gauntlet | Góntlet |
| Ghostbusters | Goustbâsters |
| Gil | Guil |
| Grassrivers | Grás-rívers |
| Grayson | Grêison |
| Grisette Avenue | Grizét Évenu |
| Grotti | Grôti |
| Grotti Cheetah | Grôti Tchíta |
| GTA | gê-tê-á |
| GTA 6 | gê-tê-á seis |
| Halloween | Rálouin |
| Hamlet | Rémlet |
| Haymarket | Rêimarquet |
| Hunter's Laird 350 | Rânters Lérd trezentos-e-cinquenta |
| In House | Ín Ráus |
| influencer | influêncer |
| Internal Affairs | Intérnal Aféers |
| Jason | Djêison |
| jet | djét |
| Jewelry Place | Djúori Plêis |
| Jurassic Park | Jurássic Párque |
| Kalaga | Calága |
| Kelly County | Quéli Cáunti |
| Kent Paul | Quént Pól |
| Key Lento | Qui Lênto |
| Kingfishers Laird 350 | Quínguefíxers Lérd trezentos-e-cinquenta |
| Kirk | Quérqui |
| La Perle | Lá Pérle |
| Lagoon Schafter | Lagún Xêifter |
| Lamborghini | Lamborguíni |
| Leonida | Leônida |
| Life Is Passing Me By | Láif Iz Péssin Mi Bái |
| Little Hardin Island | Lírou Rárdin Áilend |
| Lombank | Lômbank |
| Lombank Downtown | Lômbank Dáuntáun |
| Low Point Nipper | Lôu Póint Nípper |
| lowrider | lôurráider |
| LPL | éle-pê-éle |
| Lucia | Lúcia |
| Luigi | Luídji |
| Lummox County | Lâmoks Cáunti |
| Malibu | Málibu |
| Malibu Zombie Bobber | Málibu Zômbi Bóber |
| Manatee Motel | Mánati Motél |
| Mandy | Mêndi |
| Marbelle | Marbéle |
| Mariana County | Mariána Cáunti |
| Mario | Mário |
| McLaren | Mequiláren |
| Mile Zero | Máiou Zírou |
| Millport | Mílpórt |
| Mirimar Drive | Mírimar Dráive |
| Mister Mangrove | Míster Mêngrouv |
| Moreau | Morô |
| Moses | Môuzes |
| Mullet | Mâlet |
| MyMy | Mái-mái |
| New Quay | Niú Qui |
| No Flusher | Nôu Flâsher |
| Nola | Nôla |
| Ocean Beach | Ôuchan Bítchi |
| Old Goliath | Ôuld Goláiath |
| Parlor | Párlor |
| Patriarch | Pêitriark |
| Patriarch DRX | Pêitriarc dê-erre-xis |
| Paul Walker | Pól Uólquer |
| Payday | Pêidei |
| Pelican Valley | Pélican Váli |
| Penumbra | Penúmbra |
| Permit Keys | Pérmit Quís |
| Piker | Páiquer |
| pixie | píqsi |
| Port Gellhorn | Pórt Guélhorn |
| RAWWRR | Ráurr |
| replay | riplêi |
| Rockridge | Róquiridj |
| Roval | Rôval |
| Rusty Anchor | Râsti Ênquer |
| Safe Word | Sêif Uôrd |
| Saint Attaway | Sêint Átauei |
| Salton | Sólton |
| Sandking | Séndiquim |
| save | sêiv |
| Scarface | Iscarfêice |
| SCOOP | Iscúp |
| Shark Knife | Xárk Náif |
| Silent Hill | Sáilent Ríl |
| Skeeter's | Squíters |
| Skunk Ape | Scânqui Êipi |
| Slator Towing | Slêitor Tôuin |
| Smuggler Gorse 425 | Ismâgler Górs quatrocentos-e-vinte-e-cinco |
| Snap Gun | Isnép Gân |
| Snapmatic | Snépmétic |
| sniper | snáiper |
| Southside | Sáufissáide |
| Starfish Island | Istárfish Áiland |
| Starlet | Stárlet |
| Starlet Motel | Istárlet Motél |
| Tequesta | Tequésta |
| The Siren's Chest | Dâ Sáirens Tchést |
| The Truth Is Out There | Dâ Trúf Iz Áut Dér |
| Thompson | Tâmpson |
| Thrax | Tráks |
| Tola Bay | Tôla Bêi |
| Tomas | Tômas |
| Tommy | Tômi |
| Tommy Vercetti | Tômi Versséti |
| Tony | Tôni |
| Toretto | Torêto |
| Toros | Tórus |
| TV | tevê |
| Undaunted | Andóntid |
| Vatra | Vátra |
| Vespucci Island | Vespúci Áilend |
| Vice Beach | Váice Bítchi |
| Vice City | Váice Síti |
| Vice-Dale | Váice-Dêil |
| Vitello | Vitélo |
| waffle | uáfol |
| WAiNK | Uêinque |
| Washington Beach | Uóchinton Bítchi |
| Watson Bay | Uótson Bêi |
| Waxman Island | Uáksman Áilend |
