# Série "20 receitas até o Natal" (Chapa Quente, dezembro de 2026)

Criada em 07/12/2026 a pedido do usuário: volta aos vídeos da Cozinheira 3D com receitas, porque as linhas sem comida (Nessa cidade, VIRAIS, Mito ou verdade) não deram resultado e o canal perdeu seguidores. Este arquivo vale para os episódios 71 a 90 e, onde contradiz regras antigas de `PROMPT.md`, ganha ele.

## Por que este formato (o que os números do canal dizem)

- **Os vídeos que estouraram eram 100% Cozinheira 3D** com o erro do prato acontecendo de perto no quadro 0: feijão 625 mil, carne de panela 320 mil, arroz 277 mil, pirão 183 mil (contagem pública de 07/12/2026). O formato misto com foto real (baião 15 mil, feijão de 10/11 9 mil) foi pior. Por isso a série é toda em 3D.
- **Gancho que funciona é provocação a quem assiste + o erro visível**, nunca o nome do prato na abertura (`docs/13-pesquisa-o-que-bomba.md`, `docs/analise-declinio-do-canal.md`). Os flops abriram com o nome do prato.
- **Palavrão surpresa era o que mais gerava comentário** ("ai tia, a senhora fala palavrão?"). Volta forte, dentro dos limites abaixo.
- **Promessa de data festiva puxa muito:** um "pra você tirar onda no seu Natal" de outra conta fez 3,2 mi (`docs/13`). Bordão da série: "pra não passar vergonha na ceia".
- **Doce é salvo, salgado traz gente nova.** A série é 12 salgados + 8 doces, alternados.

## Formato de cada vídeo

```
GANCHO (0–3 s)   Provocação + erro do prato acontecendo no quadro 0. Xingamento brincalhão
                 ou palavrão leve aqui. Nunca abre com o nome do prato.
SÉRIE            "Trend das vinte receitas até o Natal, e hoje é [o prato]." (pedido do usuário, 07/12)
                 Gesto (SÓ no ep. 71, a piada do salpicão; nos outros ela fala natural e só pisca no nome do prato): em "Trend" junta as mãos no peito com as palmas viradas uma pra
                 outra (🫸🏻🫷🏻), balança de leve, em "e hoje é" ABRE as mãos pros lados (palmas ainda
                 uma de frente pra outra) e pisca um olho no nome do prato. Nunca palmas pra câmera paradas;
                 placa fixa no canto: 🎄 N/20
O ERRO           No máximo 1 ou 2 frases curtas logo depois do gancho, com o resultado visível.
                 Nada de ciclo "Mas → Então" no meio do vídeo (regra de 08/11).
RECEITA DIRETA   Passos em ordem, cada um com medida/tempo/fogo e o motivo numa frase.
                 Salgado: tempero com quantidades, sempre. Um "Parece estranho, mas..." no meio.
                 Segurança alimentar numa frase quando o prato pede (ave, maionese, óleo).
FECHO            "Parabéns! Agora tu sabe fazer [prato]."
                 + "Faltam N. Segue pra não passar vergonha na ceia." (bordão da série)
```

- **Duração:** 61 a 70 s. Texto da voz (Bea v4, 13,2 a 14 caracteres por segundo) entre **860 e 915 caracteres**, linhas unidas por espaço. Abaixo de 854 corre o risco de ficar com menos de 61 s; acima de 924 passa de 70 s.
- **Voz:** sempre a Bea - Calm & Friendly (chave `culinaria` de `vozes/config.json`, eleven_v4). **Personagem:** sempre a mesma Cozinheira (classe `Cozinheira` de `culinaria/base/modelos.js`); o usuário reforçou as duas coisas em 07/12. Nos episódios com diálogo de abertura, a fala do "Tio" é uma voz masculina separada, fora do `fala.txt`, como nos Eps. 58 e 69.
- **Sem frase da apostila na fala.** O lugar do fecho fica com o contador da série, que puxa o próximo vídeo. Se o usuário quiser a apostila, ela vai só no comentário fixado.

## Bordões da série

- "Trend das vinte receitas até o Natal, e hoje é [o prato]." com uma piscadinha no nome do prato (o gesto das mãos 🫸🏻 🫷🏻 foi só no salpicão).
- "Vem que a tia mostra." / "Vem que eu mostro."
- "Parece estranho, mas..."
- "Cabo pra dentro." (sempre que tem panela no fogo)
- "Parabéns! Agora tu sabe fazer [prato]."
- "Faltam N. Segue pra não passar vergonha na ceia."
- Último episódio: "Feliz Natal, porra!"

## Xingamento e palavrão (pedido do usuário: "sempre usando bordões, xingamentos")

- **Xingamento brincalhão a quem assiste**, no estilo dos ganchos do próprio usuário ("seu inútil", "véio do cão", "infeliz das costa oca"): pode, no gancho. Nunca sobre corpo, aparência, sexo, religião, origem ou qualquer grupo.
- **Palavrão leve** (porra, merda, cacete, desgraça): 1 ou 2 por vídeo, mirando a comida ou o erro.
- **Texto na tela:** censurado ("p*rra", "m*rda").
- **Legenda do post, capa, hashtags e comentário fixado:** zero palavrão.

## Visual (resumo; o resto segue `PROMPT.md`)

- A comida tem de ser reconhecível e apetitosa, nunca genérica (o usuário reprovou o primeiro salpicão: "parece algo genérico"): volume, cor e textura do prato de verdade.
- Quadro 0: close em movimento do prato dando errado (encharcado, rachado, cru no meio, desmanchando), com cor e algo inesperado no primeiro 1,5 s. A Cozinheira entra na reação.
- Decoração de Natal discreta e fixa no cenário: pisca-pisca na janela, gorro de Papai Noel por cima do chapéu de chef só no gancho e no fecho (o rosto e o chapéu dela não mudam).
- Placa fixa no canto superior: "🎄 N/20" o vídeo todo, fora da linha da legenda.
- Medidas e tempos em placa grande, pelo menos 2 s.
- Quadro final com o nome do prato inteiro, num bloco só.
- Sem limpeza de ave inteira crua (chester entra já temperado na assadeira) e sem bebida alcoólica em cena.
- Coadjuvante da série: **o Tio** (o "tio do pavê"), boneco genérico de `gente54.js`, que aparece com o prato que deu errado nos ganchos de diálogo dos Eps. 78 (tender) e 86 (lagarto). A fala dele é voz masculina separada, fora do `fala.txt`.

## Post

- **Legenda:** "Como fazer [prato] que não [erro]? [dica-chave em uma frase]. [polêmica de dois lados]? 👇" e depois "Receita N/20 até o Natal 🎄". Formato dos últimos vídeos que deram certo (pipoca 111 mil).
- **Hashtags:** #receitas #receitasfaceis #aprendanotiktok + #receitasdenatal + 1 do prato.
- **Capa:** "RECEITA N/20: [PRATO]".
- **Rótulo de IA:** desligado (decisão do usuário de 01/12, `postar.mjs` sem `--ia`).

## Calendário sugerido (um por dia às 9h30; dois por dia na reta final, 9h30 e 18h30)

A ordem alterna salgado e doce, põe o pernil (marina de véspera) e o chester (descongela 2 a 3 dias na geladeira) com folga antes do dia 24 e deixa por último a sobremesa sem forno de última hora. A bacalhoada sai em 22/12; o roteiro lembra que dá pra comprar o bacalhau já dessalgado se não der tempo do molho.

| Nº | Ep. | Prato | Tipo | Data |
|---|---|---|---|---|
| 1 | 71 | Salpicão de frango | salgado | 09/12 |
| 2 | 72 | Rabanada | doce | 10/12 |
| 3 | 73 | Pernil assado | salgado | 11/12 |
| 4 | 74 | Arroz à grega | salgado | 12/12 |
| 5 | 75 | Bombom de travessa | doce | 13/12 |
| 6 | 76 | Maionese de batata | salgado | 14/12 |
| 7 | 77 | Biscoito amanteigado de Natal | doce | 15/12 |
| 8 | 78 | Pernil defumado com abacaxi | salgado | 16/12 |
| 9 | 79 | Bolinho de bacalhau | salgado | 17/12 |
| 10 | 80 | Panetone | doce | 18/12 |
| 11 | 81 | Torta fria | salgado | 19/12 9h30 |
| 12 | 82 | Manjar com ameixa | doce | 19/12 18h30 |
| 13 | 83 | Chester assado | salgado | 20/12 9h30 |
| 14 | 84 | Batata gratinada | salgado | 20/12 18h30 |
| 15 | 85 | Gelado de abacaxi | doce | 21/12 9h30 |
| 16 | 86 | Lagarto recheado | salgado | 21/12 18h30 |
| 17 | 87 | Bacalhoada | salgado | 22/12 9h30 |
| 18 | 88 | Tronco de Natal | doce | 22/12 18h30 |
| 19 | 89 | Camarão na moranga | salgado | 23/12 9h30 |
| 20 | 90 | Torta gelada de panetone | doce | 24/12 9h30 |

O número da série ("Faltam N") está gravado na fala. Se a ordem mudar, troque o número no `fala.txt` antes de gerar a voz.

## Arquivos

- Cada episódio: `culinaria/episodios/NN-natalMM-slug/` com `pesquisa.md` (fontes), `roteiro.md` (cenas, placas, post) e `fala.txt` (texto exato da voz).
- `culinaria/NATAL-PRODUCAO.md`: brief de produção do vídeo 3D (gesto v2, placa, fecho, fogo, comida) usado nos eps. 71 a 75.
- `culinaria/NATAL-20-ROTEIROS.md`: as 20 falas juntas para leitura rápida (cópia; o que vale é o `fala.txt` de cada pasta).

## Variedade e ordem de postagem (usuário, 09/12/2026)

- **Intercalar:** os vídeos com personagens natalinos (Papai Noel, rena, gnomo) vão no meio dos vídeos simples, nunca todos juntos no começo ou no fim ("se torna maçante da mesma forma").
- **Cada vídeo traz algo diferente:** um xingamento, um diálogo com outro personagem, um palpite errado que a Cozinheira corrige ensinando. Não repita a mesma fórmula em dois vídeos seguidos.
- **Comida:** sempre o mais bonita possível. O usuário frisou que "isso é importante".
- **Numeração = ordem de postagem:** o N/20 da placa, o "Faltam N" falado e o "Receita N/20" da legenda seguem a ordem em que o vídeo vai ao ar, não a pasta.
  - Em 09/12 a torta fria (pasta 81) virou 6/20, o manjar (pasta 82) virou 9/20, a maionese (pasta 76) virou 11/20 e o bolinho (pasta 79) virou 12/20.
  - O "Faltam N" foi trocado entre os áudios, sem gastar crédito.
- **Agenda em 09/12:**
  - 09/12: 1 salpicão, 2 rabanada
  - 10/12: 3 pernil, 4 arroz à grega
  - 11/12: 5 bombom, 6 TORTA FRIA (personagens)
  - 12/12: 7 biscoito, 8 pernil com abacaxi
  - 13/12: 9 MANJAR (personagens), 10 panetone
  - 14/12: 11 maionese, 12 bolinho de bacalhau
  - Horários: 9h e 19h (o salpicão saiu às 9h30).
- **Próximos (13 a 20):** alterne com personagem e simples com uma "coisinha" diferente.
