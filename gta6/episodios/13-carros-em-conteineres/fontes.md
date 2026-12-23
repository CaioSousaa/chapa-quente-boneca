# Fontes: carros escondidos em contêineres e garagens, e o carro que some sem registro (PAUTA itens 12 e 13)

## Vídeos usados (crédito na legenda do post)

| Arquivo em `gta6/fontes/` | Canal | Vídeo | Uso |
|---|---|---|---|
| `LunarGaming_0XJyw-1TFLw.mp4` (fonte principal, 1080p, 02/12/2026, licença Creative Commons BY) | LunarGaming (@xLunarGaming) | [GTA 6 – 17 SECRET Cars Hidden in SCOOP Containers](https://www.youtube.com/watch?v=0XJyw-1TFLw) | Cortador no cadeado, Lagoon Schafter (capítulo 11:28), Cuban Hermes (capítulo 5:33) |
| `ConCon_7N4DYyKM9vI.mp4` (1080p, 20/11/2026) | ConCon (@ConCon) | [How to Steal, Sell or Register an untracked Car (Chapter 2)](https://www.youtube.com/watch?v=7N4DYyKM9vI) | Regra: app WAiNK, cartão de scan com rastreador e custo de registro, mapa de Port Gellhorn, oficina do Moses, "Register your new personal vehicle" |
| `ImHybrid_9Vn-Z6UiTa0.mp4` (1080p, já estava em `fontes/`) | ImHybrid (@ImHybrid) | [ALL RARE CAR LOCATIONS in GTA 6](https://www.youtube.com/watch?v=9Vn-Z6UiTa0) | Toros de ouro (capítulo "Kasanova Island SUV", 4:56) e fecho |

Legenda sugerida: "Imagens: LunarGaming (CC BY), ConCon e ImHybrid no YouTube."

Sobreposições: o LunarGaming escreve o nome do carro no canto inferior direito (x > 0,85) e o ImHybrid tem facecam no canto superior direito (x > 0,82). Os clipes escolhidos ficam entre x 0,2 e 0,6, fora das duas; o único em 0,75 é do ConCon, que não tem facecam (é o cartão de scan do WAiNK, que precisa aparecer). Nenhum dos três tem faixa fixa no topo: `corte_topo` 0.

Também baixado e consultado, mas sem clipe no `itens.json`: `BDZ_-A12dTUbhf8.mp4` ([25 HIDDEN Vehicle Locations in GTA 6](https://www.youtube.com/watch?v=-A12dTUbhf8), BDZ). Ele mostra a placa CASH TALKS e o cartão de scan do Toros de ouro (21:34 a 22:30), mas tem legenda grande queimada no meio da parte de baixo da tela, por isso ficou de fora da montagem.

## Fatos e onde foram conferidos

| Fato no roteiro | Fontes |
|---|---|
| Carro sem registro se perde: largado na rua ou destruído, não volta | [GamerBlurb](https://gamerblurb.com/articles/gta-6-how-to-keep-stolen-cars) ("can be lost if you abandon it, destroy it"; o carro largado "can disappear after you leave it behind"), [allthings.how](https://allthings.how/gta-6-how-to-keep-stolen-car-register-trackers/) (carro sem dono "can't be recovered if lost or destroyed"), [GameBrief](https://www.gamebrief.net/gta-6/gta-6-rare-cars-locations) (cita o canal Hazard: carro sem registro deixado fora da garagem "will vanish") |
| Registro a partir do capítulo 2, com o Moses, só para carro sem rastreador | Vídeo do ConCon (capítulo 2, missão do Moses em Kelly County), GamerBlurb ("Moses (Chapter 2): accepts cars without tracking systems"), GameBrief (Arekkz e DK Dynamite: capítulo 2, só carro "with no tracker installed") |
| O WAiNK escaneia o carro e mostra alarme, rastreador e custo de registro | Vídeo do ConCon (1:12 a 1:31 e o cartão na tela aos 1:32), allthings.how (scan mostra "alarms and trackers") |
| O primeiro registro é de graça | Vídeo do ConCon (narração aos 1:34 e fala do Moses na tela aos 2:37: "That one's free, the next one you pay for"); a busca também achou um guia dizendo o mesmo |
| A oficina do Moses fica em Kelly County (Port Gellhorn) | Vídeo do ConCon (mapa "Port Gellhorn", 2:19, e oficina Watkins Auto Parts); [ProdigyGamers](https://prodigygamers.com/?p=38017) ("Moses' shop", entrega em Port Gellhorn) |
| Os contêineres da SCOOP têm cadeado e abrem com o Cut-off Tool do capítulo 3 (missão "Meet the Heders") | [GTABoom](https://www.gtaboom.com/gta-6-scoop-container-locations-all-17-free-vehicles-b7c6), [GTAIntel](https://gtaintel.com/news/all-17-gta-6-scoop-container-locations), descrição do vídeo da Vicenox ([LOai-SBOeW0](https://www.youtube.com/watch?v=LOai-SBOeW0): "Cut-Off Tool, which unlocks in Chapter 3"); a GTABoom avisa que abrir o contêiner "doesn't put the car in your name" |
| Lagoon Schafter: verde-água com neon verde embaixo, num contêiner na beira do campo de beisebol de Vice Beach | GTABoom ("Teal with green underglow", "by the baseball field"), GTAIntel ("tucked into a row of blue containers at the field's edge"), capítulo da Vicenox ("Lagoon Schafter (Vice Beach)"); filmagem do LunarGaming (mapa de Vice Beach, 11:32) |
| Cuban Hermes: pintura de fogo, porto de Draper Island, com guardas e um contêiner vermelho que se tira com a empilhadeira (telehandler) | GTABoom ("Yellow with flames", "Guards; move a red container with the orange telehandler"), GTAIntel ("Dock workers guard this location"; "a red container, moved with a telehandler"), capítulo da Vicenox ("Cuban Hermes (Draper Island)"); filmagem do LunarGaming (mapa de Draper Island, empilhadeira, briga com o guarda, carro com chamas aos 6:55) |
| Toros de ouro (Lustrous Toros, o "Lamborghini Urus" dourado), placa CASH TALKS, na garagem de uma mansão em Casanova Island | ImHybrid (narração "Casanova Island", mapa da ilha, 5:06), ProdigyGamers ("House garage at the bottom-center of Casanova Island", "CASH TALKS"), GameBrief ("Gold Toros SUV, Garage, Casanova Island"), BDZ (mansão com garagem numa ilha da Rialto Causeway, área de Vice-Dale; placa "CASH TALKS") |
| Precisa do clonador de chave; registro de 29.900 | BDZ (cartão de scan: "Key Cloner", alarme, rastreador avançado; "costs 29,900 to register"), ImHybrid ("It will need the special key"), prompt "CLONE KEY" na tela do ImHybrid (5:27) |

## Pontos de atenção

- **"O carro raro que some"**: não achei um carro específico que desaparece por falta de registro confirmado em dois guias. A regra geral (carro sem registro se perde se for largado ou destruído) está em três guias, então o roteiro fala da regra. Um guia só (ProdigyGamers) diz que o Emperor Sultan do Moses, prêmio de missão, "vanish[es] forever" se não for registrado; ficou de fora. O Growler rosa da Vanessa (La Perle, código 92665) é perdível a partir do capítulo 4, mas por história, não por registro, e já foi citado no `fontes.md` do episódio 02.
- **Carros evitados para não repetir os episódios 02 e 08**: Pixel Elegy, Purple Drank Emerus, Seafoam Picador, Enforcer Coquette e Thrax (08), Penumbra do Brian e Gauntlet do Dom (02). Também evitei as variantes com o mesmo modelo, que na tela parecem o mesmo carro: Black Widow Emerus e Royal Ruby Emerus, Caliente Picador, Oubliette Coquette, Bullion Gauntlet e Drifter Elegy. Também evitei o Grotti Cheetah da garagem 1010, que parece ser o item 23 da pauta.
- **Burning Cypher** (contêiner num terreno com mato perto de Port Gellhorn, Kelly County; GTABoom e GTAIntel) entrou no primeiro rascunho, mas saiu para caber no limite de 840 caracteres. A filmagem está no LunarGaming (12:09 a 12:58), se quiser trocar por outro item.
- O roteiro chama o telehandler de "empilhadeira", que é como o jogador brasileiro reconhece a máquina.
- O registro do Toros (29.900) só aparece no BDZ; o "quase trinta mil" vem do cartão de scan mostrado na tela do vídeo dele. O BDZ também diz que o Toros tem rastreador avançado e precisa do serviço do Randy para ser registrado; o roteiro não entra nisso.
- O local do Toros varia no nome (Casanova Island, ou "ilha da Rialto Causeway, área de Vice-Dale" no BDZ), mas o mapa do ImHybrid e o do BDZ mostram a mesma ilha oval.
- A Dexerto, a AlcastHQ, a ExitLag e a Gameleap bloquearam a leitura (403 ou só menu).

## Mapas (regra do mapa, 22/12/2026)

- Regra: ConCon 2:17,5 (mapa de Kelly County com o marcador da oficina do Moses, depois zoom em Port Gellhorn).
- Lagoon Schafter: LunarGaming 11:32,8 (mapa com o nome Vice Beach e o marcador no campo de beisebol, zoom até o campo).
- Cuban Hermes: LunarGaming 5:36 (mapa com o nome Draper Island e o marcador no porto).
- Toros de ouro (Mas): ImHybrid 5:03,5 (pino "Destination" na ilha oval da mansão, x 0,45, fora da facecam).
- Cortador não tem lugar (vem pela história no capítulo 3): sem mapa.
