# ROTEIRO — 3 ERROS NO CAFÉ (ep. 60, linha D, formato "3 erros", B1, sai sábado 21/11 às 19h)

Versão 3 (19/11, pedido do usuário via Revisor): todo vídeo "3 erros" passa a abrir com "Você provavelmente comete esses três erros ao fazer café.". O Revisor gerou só essa frase (Bea, 57 créditos, 3,97 s) e emendou antes do áudio antigo, com 0,3 s de silêncio: o áudio tem 78,6 s e o vídeo 79,2 s, acima do teto de 75 s (decisão do usuário). Cena da abertura (0 a 4,2 s), que também é a capa: a boneca embaixo, no jorrão (o erro 1 acontecendo), com a expressão de susto, e três cards em cima (1 amarelo, 2 laranja, 3 vermelho), balançando e pulsando. O "O 3º É O PIOR" entra com o gancho. Os tempos das 9 palavras novas vêm do tempos.py; o resto usa os tempos exatos da ElevenLabs deslocados em +4,27 s.
[CENA] 3D, ABERTURA (capa): a boneca no jorrão, embaixo; os cards 1, 2 e 3 coloridos se mexendo em cima.
Você provavelmente comete esses três erros ao fazer café.

Versão 2 (19/11): o Revisor aprovou com 2 trocas, aplicadas na fala. (1) "O segundo tá no seu armário." virou "O segundo tá no seu armário.", porque não há fonte para dizer que o 2 é pior que o 1. (2) "Pra começar: uma colher de sopa de pó pra cada cem mililitros de água." virou "Pra começar: uma colher de sopa de pó pra cada cem mililitros de água.", que é a medida do Vol. 05, linha 53. O Revisor tinha sugerido "Medida certa:", e o PREDADOR trocou por "Pra começar:" para não dizer que existe uma medida certa (a S25 mostra que a força é questão de gosto). Voz gerada uma vez: Bea, eleven_v4, 74,4 s, character-cost 380.
Versão 1 (19/11), para o Revisor.
- Base: `pauta.md`, aprovada pelo usuário com uma mudança, e `pesquisa.md`. Os dois estão nesta pasta.
- As linhas `[CENA]` não são faladas, e todas são animação 3D. A fala está em `fala.txt`.
- **Mudança do usuário:** saiu o mito da água fervendo. O vídeo não fala de água quente, temperatura nem fervura em lugar nenhum: nem na fala, nem na tela, nem na legenda, nem no comentário. O tempo que sobrou reforça o erro 3.
- **Sem conflito com a apostila:** o Vol. 05 ("Café coado do jeito certo") manda "1 colher (sopa) de pó pra cada 100 ml de água" e "Põe mais 1 colher de pó, sem mexer na água". O truque do vídeo ("mesma colher, do mesmo jeito, mesma água"; "Amargou? Menos pó. Ficou ralo? Mais pó.") combina com isso, e o vídeo não dá nenhuma medida.
- **Outros pontos que batem com o Vol. 05:**
  - O Vol. 05 manda "Despeja o resto devagar, em círculos", igual ao erro 1.
  - Também manda guardar o pó "num pote bem fechado e escuro, longe do fogão" e diz "Pó aberto: 1 a 2 semanas", o que combina com o erro 2.

## Totais
- **Texto falado:** 950 caracteres, com as linhas de `fala.txt` unidas por um espaço (`len(' '.join(linhas))`). A faixa da linha D é de 900 a 1.100.
- **Duração real:** a voz tem 74,4 s (12,8 caracteres por segundo), e o vídeo tem 74,9 s. A faixa da linha D é de 61 a 75 s.
- **Gancho:** 46 caracteres, ~3,0 s. A promessa traz a consequência do 3º.
- **Frase da apostila:** 50 caracteres. É do Vol. 05: a receita "Café coado do jeito certo" está em `apostilas/conteudo/vol05.js`, linha 44.
- **Palavrão:** nenhum.
- **Proibidas, conferidas por busca no texto:** "quente", "ferv", "temperatura", "grau" e "caseiro" não aparecem.

## Escalada
| # | Erro | Fonte | Gravidade |
|---|---|---|---|
| 1 | Água toda de uma vez | AIP / *Physics of Fluids* 2025 | A extração muda, mas a fonte não diz quanto muda o gosto: é o mais leve. |
| 2 | Pacote aberto o mês todo | Trenzová 2024 | Mais de 1/3 do aroma some em 30 dias, mas é aroma medido num aparelho. |
| 3 | Pó no olho | S25, UC Davis 2020 | Um painel treinado provou 270 cafés, e a força foi o que mais mudou o gosto: é o pior. |

## Tela, o vídeo todo
- **Texto fixo no topo:** "3 ERROS NO CAFÉ".
- **Contador embaixo do texto fixo:** "1/3", "2/3" e "3/3", com o 3/3 em vermelho.
- **Nos 0–3 s, embaixo:** "o 3º é o pior", em vermelho.
- **Legenda queimada:** a 80% da altura.
- **Fonte curta, só no erro 3:** "UC DAVIS · 2020".
- **Cozinheira:**
  - Nunca aparece em moldura, quadrado ou miniatura.
  - Aparece inteira na cozinha nos planos médios e some nos closes e no macro.
  - Tem olhos e dois braços, e alcança a bancada.
  - Chaleira, colher e pacote ficam presos à mão pelo cabo.
- **Marcas:** nenhuma. Pacote, chaleira e coador são genéricos.

## Roteiro (ordem de locução)

[CENA] 3D, QUADRO 0, close de cima e de lado: a chaleira vira de uma vez sobre o coador cheio de pó. Um jorro grosso cai, a água sobe até a borda do filtro e o pó boia e espirra pelas beiradas. Sem rosto e sem xícara pronta. Topo: "3 ERROS NO CAFÉ"; embaixo, "o 3º é o pior", em vermelho
O terceiro erro deixa o café amargo ou aguado.
[CENA] 3D: o mesmo close, e a água pinga rápido demais na garrafa. Contador "1/3"
O primeiro, quase todo mundo faz.
[CENA] 3D: plano médio da Cozinheira na bancada, virando a chaleira inteira no coador, com cara de pressa
Água toda de uma vez no coador.
[CENA] 3D: dois coadores lado a lado, com jorro grosso. O da esquerda recebe o jorro de baixo e o café sai mais claro. O da direita recebe o jorro do alto e o café sai mais escuro. Rótulos: "MAIS FRACO" e "MAIS FORTE"
Com jorro grosso, sai mais forte ou mais fraco, conforme a altura.
[CENA] 3D: corte lateral do coador: um fio fino cai e o pó gira devagar, em "minicascata", com a cor saindo por igual
Com fio fino, extrai bem toda vez.
[CENA] 3D: a Cozinheira despeja em fio fino, em círculos, com a chaleira presa pela alça
Vai em fio fino, devagar, em círculos.
[CENA] 3D: a porta do armário abre sozinha. Contador "2/3"
O segundo tá no seu armário.
[CENA] 3D: o armário ao lado do fogão aceso abre, e dentro está o pacote de pó sem marca, dobrado e preso com um prendedor. No lugar do calendário entra a barra "DIA / AROMA" presa à tela, que começa no dia 1
Pacote aberto durando o mês todo.
[CENA] 3D: a mão abre e fecha o pacote várias vezes. Fiapos de aroma (fumacinha marrom) escapam a cada abertura. Um contador sobe até "30 DIAS", e uma barra de aroma desce até ficar com menos de 2/3
Abrindo e fechando como em casa, mais de um terço do aroma some em trinta dias.
[CENA] 3D: a Cozinheira põe um pacote pequeno, bem fechado, na prateleira longe do fogão e da pia
Compra pacote menor, bem fechado, longe do fogão e da pia.
[CENA] 3D: corte para a lata de pó, com a colher entrando. Contador "3/3", em vermelho
E agora o que mais deixa o café amargo ou aguado.
[CENA] 3D: close da colher saindo do pacote com uma montanha de pó. Corte, e a mesma colher sai quase vazia
Pó no olho: um dia, montanha. No outro, quase nada.
[CENA] 3D, MACRO 1: uma grade de 270 xicrinhas enche a tela e se reorganiza por cor, do quase transparente ao quase preto. Na tela: "270 CAFÉS" e "UC DAVIS · 2020". A Cozinheira some
Um painel treinado provou duzentos e setenta cafés.
[CENA] 3D, MACRO 2: as xicrinhas se juntam numa só fileira, da mais fraca à mais forte. Depois, corte para dentro do coador: a colher de pó cai e a água passa. "UC DAVIS · 2020" continua na tela
O que mais mudou o gosto foi a força. Em casa, é quanto pó vai pra quanta água.
[CENA] 3D, MACRO 3, dentro da xícara: o café dissolvido aparece como bolinhas marrons. Com pó demais, a xícara lota de bolinhas escuras, o café fica opaco e quase preto e surgem os rótulos "AMARGO", "AZEDO" e "TRAVA A BOCA". Com pó de menos, ficam poucas bolinhas, a água quase clara e o rótulo "AGUADO"
Pó demais: amargo, azedo, trava a boca. Pó de menos: aguado.
[CENA] 3D: a Cozinheira nivela a colher e despeja o pó no filtro. O medidor ao lado tem o rótulo "100 ML"
Pra começar: uma colher de sopa de pó pra cada cem mililitros de água.
[CENA] 3D: duas xícaras. Na amarga, sai um pouco de pó da colher (rótulo "MENOS PÓ"). Na rala, entra mais pó (rótulo "MAIS PÓ")
Amargou? Menos pó. Ficou ralo? Mais pó.
[CENA] 3D, FECHO: close da xícara e da jarra cor de caramelo escuro, sem rosto, para o bloco não cobrir ninguém. Bloco único na tela por 1,5 s ou mais, nunca palavra por palavra: "1 · ÁGUA EM FIO FINO / 2 · PACOTE PEQUENO E FECHADO / 3 · PÓ MEDIDO SEMPRE IGUAL"
Fio fino, pacote pequeno e pó medido.
[CENA] 3D: a capa do Vol. 05 entra com um pop no lado oposto, e a Cozinheira aponta para ela até o fim. Sem preço
Essa receita tá na apostila da Chapa. Link na bio.

## Fatos e fontes
| Fala | Fonte | Status |
|---|---|---|
| Jorro grosso: mais forte ou mais fraco conforme a altura | AIP/EurekAlert sobre Park, Young e Mathijssen 2025: "For thicker water flow, they found that higher pours resulted in stronger coffee" | DOCUMENTADO. Fonte reaberta pelo Wayback de 01/06/2025 |
| Fio fino extrai bem toda vez | Mesma fonte: "When using a thinner water jet, the extraction remained consistently high across different pour heights" | DOCUMENTADO |
| Devagar, em círculos | Mesma fonte, "slower but more effective pours", e o Vol. 05 | DOCUMENTADO para "devagar". "Em círculos" é [I], igual ao Vol. 05 |
| Mais de 1/3 do aroma some em 30 dias, abrindo e fechando | Trenzová et al. 2024: "after 30 days of storage, 35 to 45% of the volatile substances… were lost regardless of the type of packaging used" | DOCUMENTADO. Fonte reaberta pelo Wayback de 03/10/2026. "Aroma" corresponde a "volatile substances" |
| Bem fechado, longe do fogão e da pia | ITAL 2004: inimigos "oxigênio, umidade e altas temperaturas" | DOCUMENTADO. "Pacote menor" é [I] |
| Painel treinado, 270 cafés | S25, Batali, Ristenpart e Guinard 2020: "a total of 270 separate brews" | DOCUMENTADO |
| O que mais mudou o gosto foi a força | S25: "the sensory profile is governed by differences in TDS and PE", com a força como dimensão principal (72,2%) | DOCUMENTADO. O número 72% não vai ao ar |
| Em casa, é quanto pó vai pra quanta água | S25 ajustou a força pela "dose (amount of ground coffee)", entre outros fatores | [I], como explicação prática |
| Pó demais: amargo, azedo, trava a boca | S25: "the most pronounced changes for Bitter taste, Sour taste, and Astringent mouthfeel" | DOCUMENTADO |
| Pó de menos: aguado | Consequência direta de força baixa | [I] |
| Uma colher de sopa de pó pra cada cem mililitros de água | Vol. 05, "Café coado do jeito certo", linha 53 (medida de partida da receita) | Receita da apostila, sem número de fonte externa |
| Amargou, menos pó; ralo, mais pó | Dica prática coerente com a S25 e com o Vol. 05 ("mais 1 colher de pó, sem mexer na água") | [I] |

## Pronúncia (sem voz.txt; só para conferir no áudio)
- "coador": co-a-DOR.
- "Chapa".
- Não há sigla nem número com algarismo na fala.
