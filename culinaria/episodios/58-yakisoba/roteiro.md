# ROTEIRO — YAKISOBA NA FRIGIDEIRA (ep. 58, linha A, receita)

Versão 3 (18/11): o usuário mandou tirar "Cabo pra dentro, que fogo alto espirra." (o BOSS tirou do fala.txt). A cena própria do cabo saiu; na cena da frigideira larga, o cabo só aparece virado pra dentro como detalhe da imagem, sem afirmar segurança. Fecho com silêncio previsto até passar de 61 s.
Versão 2 (18/11): aprovada pelo Revisor com ajustes, que o BOSS gravou na fala: molho sem açúcar e com "uma colher de sopa rasa de amido"; "já sai da panela" no ponto da carne, e saiu "Ela tem que sair pronta daqui."; "Repolho por último." (sem o flash do repolho mole); o cabo pra dentro subiu pra logo depois de "Então: frigideira larga e fogo alto."; o escorredor é uma ação contínua.
Base: `pesquisa.md` (mesma pasta). As linhas `[CENA]` não são faladas; todas são animação 3D.
Abertura do usuário: a Cozinheira comprando numa barraquinha de rua com um velho, que entrega o prato e diz "Tá aqui seu yakisoba." (voz masculina separada, `voz-velho.mp3`, de 1,5 a 1,9 s, que o BOSS põe na pasta). Essa fala NÃO está no `fala.txt`; é a cena 0. Depois, a Bea.
O velho é genérico e brasileiro: boné, avental, olhos e bigode, sem caricatura asiática e sem sotaque. A zoeira é do prato ruim e do erro, nunca dos japoneses.
Regras de 17/11: sem moldura, quadrado ou miniatura com o rosto. A Cozinheira só aparece nos momentos que contam (abertura, frigideira e fogo, molho, cabo, fecho e apostila). Closes de ação limpos. Legenda queimada a 80% da altura.
Sem termômetro e sem graus.

## Totais
- Texto da Bea (`fala.txt`): **825 caracteres**, contando espaços e unindo as linhas com um espaço (python `len(' '.join(linhas))`). Teto: 1.050.
- Voz da Bea: 62,5 s a 13,2 caracteres por segundo; 58,9 s a 14.
- Vídeo total (velho + Bea): 64,0 a 64,4 s a 13,2 e **60,4 a 60,8 s a 14, abaixo de 61 s**.
- **Previsto (mesmo recurso do brigadeiro):** o áudio é gerado uma vez só. Se a voz da Bea sair curta, a cena final (a Cozinheira apontando pra capa do Vol. 01, com o velho de joinha) segue EM SILÊNCIO até o vídeo passar de 61 s. Render de cerca de 61,5 s.
- Frase da apostila: 54 caracteres (teto 60).

## Abertura e gancho
- Cena 0, velho: "Tá aqui seu yakisoba."
- Bea, a piada do usuário (palavras mantidas): "Isso tá mais pra um 'ea que sobra', seu porra!" É trocadilho de som com "yaki-soba"; não explica nem zomba da língua. O "porra" fica na fala; na legenda queimada aparece "p*rra". A legenda do post nunca tem.
- Gancho que escrevi (a promessa), duas opções:

| # | Gancho | Caracteres / s | Nota |
|---|---|---|---|
| ★1 | Vem que eu mostro o de verdade. | 31 / 2,3 | Curto, puxa direto o erro na frase seguinte |
| 2 | Senta aí que hoje sai o de verdade. | 35 / 2,7 | Mais zoeira; se usar, a fala sobe 4 caracteres |

- O primeiro "Mas" cai por volta de 8 s do vídeo, logo depois da promessa.

## Roteiro (ordem de locução)

[CENA] 3D, CENA 0 (0 a cerca de 1,9 s; voz do velho, voz-velho.mp3): close numa barraquinha de rua, com cor e movimento: um velho genérico e brasileiro (boné, avental, olhos e bigode, sem caricatura nem sotaque) entrega à Cozinheira um prato de yakisoba empapado, com poça de molho, legume mole e macarrão grudado.
VELHO (voz masculina separada, fora do fala.txt): "Tá aqui seu yakisoba."
[CENA] 3D: A Cozinheira em plano médio olha o prato, levanta o garfo e o macarrão empapado escorre de volta, pingando; ela encara o velho
BEA: Isso tá mais pra um "ea que sobra", seu porra!
[CENA] 3D: A Cozinheira vira pra câmera com uma frigideira larga na mão e pisca
BEA: Vem que eu mostro o de verdade.
[CENA] 3D: Close limpo: carne, legumes e macarrão despejados de uma vez numa panela pequena (o erro)
BEA: Mas tu jogou tudo junto numa panela pequena?
[CENA] 3D: Close: poça de água no fundo, brócolis mole e sem cor, carne cinza
BEA: Esfriou, soltou água: legume mole e carne cinza.
[CENA] 3D: A Cozinheira em plano médio põe a frigideira larga no fogo e gira o botão pro alto (o cabo já fica virado pra dentro, só como detalhe da imagem, sem destaque nem placa)
BEA: Então: frigideira larga e fogo alto.
[CENA] 3D: Close limpo: o macarrão sai da água; um fio mordido mostra o meio ainda firme
BEA: Macarrão firme no meio, que termina na frigideira.
[CENA] 3D: Close limpo: o escorredor sacode enquanto o fio de óleo cai no macarrão (uma ação contínua; o visual pode começar 0,3 s antes da palavra)
BEA: Escorre bem e dá um fio de óleo.
[CENA] 3D: Duas tábuas: carne crua numa, legumes na outra; uma faca suja de carne indo pro repolho ganha X; placa: TÁBUA SEPARADA
BEA: Tábua e faca da carne crua longe dos legumes.
[CENA] 3D: A mão é lavada com sabão na pia; um pedaço de carne passa longe da torneira, com X sobre lavar a carne
BEA: Lava a mão, e a carne não se lava.
[CENA] 3D: Close limpo: poucas tiras de carne numa camada só na frigideira quente, chiando
BEA: Carne em tiras, pouca por vez.
[CENA] 3D: Close limpo: a pinça parte a tira mais grossa: sem parte crua; as tiras saem da panela pra um prato; flash de uma tira crua por dentro, com X
BEA: Doura, parte a mais grossa: sem parte crua, já sai da panela.
[CENA] 3D: Close limpo: palitos de cenoura caem na frigideira; depois cebola e brócolis juntos
BEA: Cenoura primeiro, depois cebola e brócolis.
[CENA] 3D: Close limpo: tiras de repolho caem na frigideira
BEA: Repolho por último.
[CENA] 3D: Close limpo: num pote, caem o shoyu, depois a água, depois a colher rasa de amido, e a colher mistura; flash de shoyu puro jogado direto na panela quente, queimando, com X
BEA: Molho no pote: três colheres de sopa de shoyu, meia xícara de água e uma colher de sopa rasa de amido.
[CENA] 3D: A Cozinheira em plano médio despeja o molho devagar, com o corpo afastado, e prova com uma colher
BEA: Shoyu salga: pouco, e prova antes de pôr sal.
[CENA] 3D: Close limpo: o macarrão e a carne voltam enquanto a espátula mistura até tudo brilhar (uma ação contínua); flash do "ea que sobra" do velho, com X
BEA: Volta o macarrão e a carne, e mexe até brilhar.
[CENA] 3D: A Cozinheira serve o yakisoba brilhante e entrega ao velho, que faz joinha
BEA: Parabéns! Agora você sabe fazer yakisoba.
[CENA] 3D: A Cozinheira aponta pro lado; a capa do Vol. 01 (apostilas/site/public/img/capa-vol01.jpg) entra com pop no lado oposto e fica até o fim, com o velho de joinha ao fundo. Se o áudio da Bea sair curto, esta cena SEGUE EM SILÊNCIO até o vídeo passar de 61 s (render de cerca de 61,5 s). Sem preço na tela
BEA: Tem mais receita assim na nossa apostila. Link na bio.

## Erros visíveis na tela
| s (vídeo) | Erro |
|---|---|
| 0 a 2 | O prato do velho: empapado, poça de molho, legume mole |
| 8 a 15 | O erro: tudo junto numa panela pequena; esfriou, soltou água, legume mole e carne cinza |
| 24 | Faca da carne crua indo pro repolho (com X) |
| 28 | Lavar a carne (com X) |
| 33 | Tira crua por dentro (flash, com X) |
| 42 | Shoyu puro na panela quente, queimando (flash, com X) |
| 54 | Volta o "ea que sobra" do velho (flash, com X) |

O maior intervalo entre erros é de 12 s (42 → 54).

## Orçamento de tempo por cena
Conta: segundos da fala (caracteres ÷ 13,2) ≥ ações visíveis × 1,2 s. O "Início" é o tempo do vídeo, com a Bea entrando depois de 1,9 s de velho (o pior caso).

| Início (s) | Fala | Caracteres | s | Ações | Mínimo (s) | OK | Nota |
|---|---|---|---|---|---|---|---|
| 0,0 | (velho) "Tá aqui seu yakisoba." | — | 1,5 a 1,9 | 1 | 1,2 | ok | entregar o prato empapado |
| 1,9 | Isso tá mais pra um "ea que sobra", seu po… | 46 | 3,5 | 2 | 2,4 | ok | levantar o garfo + encarar |
| 5,5 | Vem que eu mostro o de verdade. | 31 | 2,3 | 1 | 1,2 | ok | 1 ação |
| 7,9 | Mas tu jogou tudo junto numa panela pequen… | 44 | 3,3 | 1 | 1,2 | ok | momento do erro, 1,5 s ou mais |
| 11,3 | Esfriou, soltou água: legume mole e carne … | 48 | 3,6 | 2 | 2,4 | ok | poça + legume mole e carne cinza |
| 15,0 | Então: frigideira larga e fogo alto. | 36 | 2,7 | 2 | 2,4 | ok | frigideira + fogo alto |
| 17,8 | Macarrão firme no meio, que termina na fri… | 50 | 3,8 | 2 | 2,4 | ok | tirar + mordida |
| 21,7 | Escorre bem e dá um fio de óleo. | 32 | 2,4 | 1 | 1,2 | ok | 1 ação contínua |
| 24,2 | Tábua e faca da carne crua longe dos legum… | 45 | 3,4 | 2 | 2,4 | ok | duas tábuas + X |
| 27,7 | Lava a mão, e a carne não se lava. | 34 | 2,6 | 2 | 2,4 | ok | lavar a mão + X |
| 30,3 | Carne em tiras, pouca por vez. | 30 | 2,3 | 1 | 1,2 | ok | 1 ação |
| 32,7 | Doura, parte a mais grossa: sem parte crua… | 61 | 4,6 | 3 | 3,6 | ok | partir + tirar + flash |
| 37,4 | Cenoura primeiro, depois cebola e brócolis… | 43 | 3,3 | 2 | 2,4 | ok | cenoura + cebola e brócolis |
| 40,7 | Repolho por último. | 19 | 1,4 | 1 | 1,2 | ok | 1 ação |
| 42,2 | Molho no pote: três colheres de sopa de sh… | 102 | 7,7 | 5 | 6,0 | ok | shoyu + água + amido + misturar + flash |
| 50,0 | Shoyu salga: pouco, e prova antes de pôr s… | 45 | 3,4 | 2 | 2,4 | ok | despejar + provar |
| 53,5 | Volta o macarrão e a carne, e mexe até bri… | 47 | 3,6 | 2 | 2,4 | ok | voltar e misturar + flash |
| 57,1 | Parabéns! Agora você sabe fazer yakisoba. | 41 | 3,1 | 2 | 2,4 | ok | servir + joinha do velho |
| 60,3 | Tem mais receita assim na nossa apostila. … | 54 | 4,1 | 2 | 2,4 | ok | apontar + pop da capa; segura em silêncio até 61,5 s se preciso |

## Apostila (grep feito em 18/11)
- `grep -i "yakisoba" apostilas/conteudo/vol0*.js`: nenhum resultado. `grep -i "macarrão"` acha só o "Macarrão com molho de tomate caseiro" do Vol. 01 (outra receita) e o macarrão argolinha da sopa do Vol. 02. **Não há yakisoba em nenhum volume.**
- Por isso a frase é: "Tem mais receita assim na nossa apostila. Link na bio."
- Capa do volume mais próximo: **Vol. 01** (`apostilas/site/public/img/capa-vol01.jpg`). A Cozinheira aponta, a capa entra com pop no lado oposto e fica até o fim. Sem preço.

## Palavras amarelas
- Abertura: EA QUE SOBRA.
- O erro: TUDO JUNTO.
- Ponto: SEM PARTE CRUA.
- Molho: PROVA.
- Apostila: LINK NA BIO.

## Placas (poucas, uma por vez, sem número)
- TÁBUA SEPARADA (na linha da tábua e da faca).

## Notas para o Produtor
- Cena 0: a voz do velho é o `voz-velho.mp3` que o BOSS põe na pasta. A voz da Bea entra logo depois do fim dela (até 1,9 s).
- Legenda queimada: "p*rra" na primeira fala da Bea.
- A frigideira é larga e o fogo é alto em todas as cenas do jeito certo. A carne vai numa camada só e sai da panela já sem parte crua.
- Na cena do molho não aparece açúcar.
- O molho é misturado num pote antes e despejado devagar, com o corpo afastado.
- O velho volta no fecho, recebendo o yakisoba certo e fazendo joinha.
- Se o áudio da Bea terminar antes de 61 s do vídeo, a cena final segue em silêncio (Cozinheira apontando pra capa, velho de joinha) até cerca de 61,5 s.
- A fala não fala mais de cabo nem de respingo; o cabo virado pra dentro é só detalhe da imagem.

## Pronúncia (voz Bea)
- yakisoba → iá-qui-sô-ba
- shoyu → xô-iu
- brócolis → bró-co-lis

## Checagem de fatos
**Com fonte na pesquisa**
- Tudo junto numa panela pequena esfria a panela, solta água e cozinha no vapor: legume mole, carne cinza, poça no fundo.
- Frigideira larga e fogo alto; carne em levas, que sai da panela; cenoura antes, depois cebola e brócolis; repolho por último; molho misturado antes e posto no fim; macarrão e carne voltam até brilhar.
- Macarrão al dente, porque termina na frigideira; escorrer bem e dar um fio de óleo.
- Molho de duas pessoas: três colheres de sopa de shoyu, meia xícara de água e uma colher de sopa rasa de amido (a fala diz as três medidas; o açúcar saiu).
- Shoyu puro na panela quente queima e amarga: por isso o molho é misturado antes (aparece só no flash).
- Shoyu tem muito sódio: pouco, e provar antes de pôr sal (a fala não diz números de sódio).
- Cor não garante ponto (USDA): a fala usa "parte a mais grossa: sem parte crua", e a carne tem que sair pronta da primeira leva.
- Tábua separada, lavar as mãos, não lavar a carne crua (USDA).

**Não afirmado de propósito**
- Por que o nome tem "soba": não confirmado. O trocadilho do usuário é só de som.
- Passar o macarrão na água fria (disputado): ficou fora.

**Fora da fala**
- Quantidades de carne e macarrão, açúcar, frango, molho inglês, óleo de gergelim, custo, marca, termômetro e graus.

## Para o Social Media (sem palavrão)
- Pergunta de comentário: "Yakisoba com molho grosso, do jeito do Brasil, ou seco, do jeito do Japão?"
- Legenda sugerida: "Qual o segredo do yakisoba que não vira sopa?"
