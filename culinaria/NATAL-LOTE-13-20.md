# Lote final da série: receitas 13 a 20 (10/12/2026)

Cada agente faz UM episódio. Leia antes o `culinaria/NATAL-PRODUCAO.md` inteiro e siga as regras dele, principalmente as seções "Personagens natalinos" e "Lições". Leia também a seção "Variedade e ordem de postagem" de `culinaria/NATAL-20.md`.

## O que vale para todos

- **Áudio pronto:** `audio.mp3`, `palavras.json` (cada palavra tem `"quem"`), `falas-tempos.json`, `falas.json`, `fala.txt`, `roteiro.txt` e os brutos `voz-*.mp3/json`. NÃO gere áudio, NÃO chame a ElevenLabs e NÃO edite esses arquivos.
- **`roteiro.md` antigo:** foi escrito antes dos personagens e descreve o gesto de juntar e abrir as mãos, que agora é PROIBIDO (só o ep. 71 tem esse gesto). Use o roteiro.md como base para as cenas da receita e para o texto do post. Ajuste tudo às falas de `falas.json` e atualize o roteiro.md com as cenas novas.
- **Frase da série:** a Bea em plano médio, falando natural, com piscadinha de um olho só no nome do prato. A placa "🎄 N/20" (desenho do ep. 72) entra e depois vai para o canto.
- **Fecho:** a Bea de gorro, com o bloco grande do nome do prato em duas linhas (desenho do ep. 75) e a placa "FALTAM N".
  - No ep. 20 não existe "FALTAM": o bloco final é "ACABOU! FELIZ NATAL" e entra confete.
- **Personagens:** reaproveite, sem redesenhar.
  - O Papai Noel (`noel`) e o gnomo/duende (`duende`) estão em `culinaria/episodios/81-natal11-torta-fria/natalinos.js`.
  - A Rena (`rena`) está em `culinaria/episodios/82-natal12-manjar-com-ameixa/natalinos.js`.
  - Copie as classes para um `natalinos.js` na sua pasta (cópia, nunca import entre pastas).
  - Para animar a boca por `quem`, copie o jeito do `cena.js` do 81 e do 82.
  - Quem não fala reage (olha, cruza os braços, comemora); ninguém fica congelado, e ninguém tapa o rosto da Bea nem o prato.
- **Vídeos simples (só a Bea):** não têm personagem nenhum, mas precisam ser vivos. O gancho é um close do prato que deu errado com a reação forte dela ao xingamento; o fecho é comemorativo.
- **COMIDA É PRIORIDADE** (palavras do usuário: "sempre tente deixar a comida mais bonita possível, isso é importante").
  - Comida realista: sem flatShading, com segmentos de sobra, molho brilhante, cores reais e reflexo especular.
  - O prato pronto aparece grande, bem iluminado e bonito.
  - A versão errada do gancho é o mesmo prato, estragado e com cara de nojo.
  - Antes do final, confira a comida em close a 1080.
- **Render:**
  - Sempre com `flock /tmp/natal-render.lock`, porque há outros agentes dividindo a GPU.
  - Arquivos de conferência no scratchpad com o prefixo `pNN-`.
  - No máximo 2 renders finais.
  - Duração final entre 61 e 76 s.
- **Entrega:**
  - `entregas/<data>_chapa_natalNN-<slug>.mp4` e o `.md` com o mesmo nome, no padrão dos .md natal01 a natal12 de `entregas/`.
  - Legenda com "Receita N/20 até o Natal 🎄" antes das hashtags e sem palavrão.
  - Capa "RECEITA N/20: NOME".
  - Depois de copiar, apague o `render/` da pasta do episódio.
- **Resposta final:** curta e em PT-BR, com o caminho do mp4 e do md, a duração, o que conferiu e corrigiu, e o que simplificou.

## Episódios

| N/20 | Pasta | Formato | Postar (linha do .md) | Arquivo de entrega |
|---|---|---|---|---|
| 13 | 83-natal13-chester | Rena + Noel | terça-feira, 15/12/2026, 09:00 | 2026-12-15_chapa_natal13-chester |
| 14 | 84-natal14-batata-gratinada | só a Bea | terça-feira, 15/12/2026, 19:00 | 2026-12-15_chapa_natal14-batata-gratinada |
| 15 | 85-natal15-gelado-de-abacaxi | gnomo | quarta-feira, 16/12/2026, 09:00 | 2026-12-16_chapa_natal15-gelado-de-abacaxi |
| 16 | 86-natal16-lagarto-recheado | só a Bea | quarta-feira, 16/12/2026, 19:00 | 2026-12-16_chapa_natal16-lagarto-recheado |
| 17 | 87-natal17-bacalhoada | Noel + gnomo | quinta-feira, 17/12/2026, 09:00 | 2026-12-17_chapa_natal17-bacalhoada |
| 18 | 88-natal18-tronco-de-natal | só a Bea | quinta-feira, 17/12/2026, 19:00 | 2026-12-17_chapa_natal18-tronco-de-natal |
| 19 | 89-natal19-camarao-na-moranga | só a Bea | sexta-feira, 18/12/2026, 09:00 | 2026-12-18_chapa_natal19-camarao-na-moranga |
| 20 | 90-natal20-torta-gelada-de-panetone | Noel + Rena + gnomo (final) | sexta-feira, 18/12/2026, 19:00 | 2026-12-18_chapa_natal20-torta-gelada-de-panetone |

### 13 · Chester (Rena + Noel)
- **Gancho:** a Rena xinga ao ver uma faca cortar a coxa de um chester dourado e brilhante que por dentro, perto do osso, está rosado e cru, escorrendo caldo rosado.
- **Noel ("tirei pela cor!"):** de luva de forno, orgulhoso e sem graça.
- **Meio:** o Noel diz "Dourou! Pode tirar!" e vai pegar a assadeira. A Rena o segura com "Tira nada, velho teimoso!". A Bea enfia o termômetro digital na coxa e no peito (placa 74 °C) e os dois olham o visor.
- **Elogio do Noel:** fatias suculentas, de carne clara e úmida.
- **Chester pronto:** pele dourado-acastanhada brilhante e forma de ave de verdade, com alecrim, rodelas de laranja e uvas na travessa.
- **Atenção:** um agente anterior foi interrompido no meio deste episódio. A pasta já tem `natalinos.js`, `pecas83.js` e talvez um `cena.js` incompletos, além de um `render/` velho. Revise o que serve e termine; se for mais rápido, refaça.

### 14 · Batata gratinada (só a Bea)
- **Gancho:** queijo dourado por cima e, cortando, batata crua e dura por baixo.
- **Prato pronto:** camadas de rodelas em escama, creme borbulhando nas bordas e queijo dourado com manchas tostadas.

### 15 · Gelado de abacaxi (gnomo)
- **Gancho:**
  - A Bea xinga ao ver o creme talhado: grumos, soro amarelado, pedaços de abacaxi cru.
  - O gnomo, orgulhoso, segura um abacaxi e diz "Fui eu, ué! Abacaxi é fruta...".
- **Meio:**
  - O gnomo pula na bancada com "Bate mais! Bate mais!" enquanto a batedeira faz o chantilly.
  - Ela responde calma: "Calma, baixinho. Bateu demais, vira manteiga."
- **Fim:** o gnomo, encantado, abraça a travessa com "Posso comer a travessa toda?".
- **Prato pronto:** travessa de vidro com camadas nítidas (creme amarelo-claro, abacaxi dourado em calda brilhante e chantilly branco bem armado), com rodelas de abacaxi por cima.

### 16 · Lagarto recheado (só a Bea)
- **Gancho:** o lagarto cortado, com o recheio caído no chão ou na tábua e a carne seca.
- **"Vem que a tia mostra":** ela chama a câmera com a mão.
- **Prato pronto:** rodelas grossas com o mosaico do recheio (calabresa, bacon, cenoura laranja e pimentão verde) no centro e molho escuro brilhante.

### 17 · Bacalhoada (Noel + gnomo)
- **Gancho:**
  - O Noel prova e cospe ou faz careta, com a bacalhoada salgada e o ovo cinza por cima.
  - O gnomo, ao lado da pia com o bacalhau numa bacia, diz "Eu dessalguei! Deixei dez minutinhos na pia!" e o Noel olha bravo para ele.
- **Meio:** o gnomo, com um ovo cru na mão, propõe "Joga o ovo no forno junto!". A Bea o impede e mostra o ovo cozido, picado com salsinha, só na hora de servir.
- **Fim:** o Noel elogia, feliz.
- **Prato pronto:**
  - Postas de bacalhau em lascas brancas, batatas douradas, pimentão vermelho, cebola, azeitonas pretas e um brilho de azeite.
  - Por cima, ovo amarelo-vivo e salsinha verde.

### 18 · Tronco de Natal (só a Bea)
- **Gancho:** o rocambole de chocolate rachando inteiro ao enrolar. Ela xinga e depois dá a virada: "Calma, que hoje vira tronco de Natal".
- **Prato pronto:** tronco com casca de ganache riscada de garfo, a ponta cortada na diagonal como galho, açúcar de confeiteiro como neve e espiral do recheio visível na fatia.

### 19 · Camarão na moranga (só a Bea)
- **Gancho:** camarão borrachudo fechado em "O" e a moranga desabando na mesa.
- **Meio:** placa ou desenho comparando o camarão em "C" (✓) com o camarão em "O" (✗).
- **Prato pronto:** moranga laranja inteira, de pé, cheia de creme rosado com camarões, parmesão gratinado dourado e a tampa ao lado.

### 20 · Torta gelada de panetone (FINAL, os três)
- **Gancho:**
  - O Noel, cercado de caixas de panetone empilhadas, desabafa e xinga.
  - A Rena, também com panetone no colo, diz "Nem eu, Noel!".
- **Meio:** o gnomo pergunta "Panetone fresquinho é melhor, né?" e a Bea responde.
- **Fim:**
  - A Rena diz "Que coisa linda!" diante da torta.
  - O Noel diz "Ho ho ho! Agora eu quero mais panetone!".
  - O fecho é uma festa: os três comemoram com a Bea, com confete e o bloco "ACABOU! FELIZ NATAL".
- **Prato pronto:** travessa com camadas de creme branco e panetone com frutas, ganache escura brilhante por cima e fatia mostrando as camadas.
