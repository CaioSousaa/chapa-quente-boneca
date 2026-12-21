> **SUSPENSO (usuário, 19/11/2026):** o molde antigo de curiosidade (Ep. 42/43) está suspenso enquanto roda o teste da linha D, erro comum. Os temas vão para os agentes 12 ("3 erros", agentes/curtos/12-produtor-3-erros.txt) e 13 ("Você conhece alguém que...", agentes/curtos/13-produtor-conhece-alguem.txt). Ver docs/10-pesquisa-nichos-erro-comum.md.

# Linha: curiosidades de comida

Criada em 10/11/2026 a pedido do usuário. É a segunda linha da conta @chapa1quentee, ao lado das receitas (`culinaria/PROMPT.md`). O agente que escreve é o `agentes/curtos/09-curiosidades.txt`, com as referências no `09b-curiosidades-referencias.txt`. O BOSS (`00-boss.txt`) decide entre as duas linhas.

## O que muda em relação às receitas

| | Receita | Curiosidade |
|---|---|---|
| Tema | um prato | um hábito errado ou "Como é feito?" |
| Gancho | provocação com palavrão, prato real no quadro 0 | "Você conhece alguém que...? Essa pessoa precisa saber de uma coisa. Olha só." |
| Cenário | cozinha | qualquer um: pasto, fábrica, laboratório, dentro do alimento |
| Cozinheira | da cintura para cima no canto, segurando o prato | apresentadora: no canto reagindo, dentro do cenário, ou fora de cena no macro |
| Planos | fixos, de 3 a 6 s | um corte a cada 1 ou 2 s, sem tranco dentro do plano |
| Marca visual | placas de medida | macro "por dentro" (pelo menos 3) e texto fixo no topo |
| Fecho | "Parabéns! Agora tu sabe fazer X." | o mito desmentido ou a última etapa; sem bordão |
| Legenda do post | "Eae, aprendeu..." | "Manda pra quem [hábito] 👇" e uma pergunta |

## Estrutura do roteiro

- **Hábito:**
  1. gancho;
  2. o hábito, mostrado sem julgar;
  3. "E o motivo faz sentido...";
  4. "O problema é que...", em macro;
  5. "O certo é...";
  6. o mito desmentido.
- **"Como é feito?":** gancho e depois de 4 a 6 etapas, da matéria-prima ao produto, cada uma com um fato que surpreende.

## Regras que continuam iguais

- Todo fato tem fonte.
- Segurança alimentar nunca é piada.
- Palavrão leve: 1 ou 2, mirando o hábito, nunca a pessoa marcada; aparece censurado na tela e nunca vai na legenda do post.
- O texto falado tem de 900 a 1.100 caracteres, e o vídeo, 61 s ou mais.
- Nunca use "caseiro".

## Como montar a cena

O modelo é `culinaria/episodios/00-exemplo-queijo/cena.js` (com cópias locais de `modelos.js`, `efeitos.js` e `calmo.js`, como todo episódio), que mostra os três jeitos de usar a Cozinheira e o texto fixo no topo (`placaLinhas` preso à tela com `Tela.pin`):
- **Apresentadora no canto:** câmera `orb(..., 0.76, 0.76)` com a boneca em primeiro plano.
- **Macro:** um cenário separado, longe do resto do mundo (por exemplo `x = 60`), com a boneca escondida.
- **Corpo inteiro no cenário:** câmera mais aberta, com a boneca apontando.

O exemplo usa áudio mudo e tempos falsos, só para testar o motor. Episódio de verdade usa o `audio.mp3` do usuário e o `palavras.json` gerado pelo `ferramentas/tempos.py`.

## Testes anteriores

O Ep. 42 (o ovo boia) e o Ep. 43 (óleo pegando fogo) foram postados em 07 e 08/11. Os números de 72 h ainda não foram coletados.
