# Linha: duelo "Comida de petista x bolsonarista"

Criada em 12/11/2026 a pedido do usuário, que chamou a linha de "tudo ou nada". Em cada vídeo, um político do lado 22 (camisa amarela) e um do lado 13 (camisa vermelha) cozinham o prato favorito deles. A Cozinheira é a jurada e narra tudo. O vídeo tem até 100 s.

Agentes:
- `agentes/curtos/10-duelo-pauta-e-roteiro.txt`: escolhe o par, acha o prato e escreve o gancho, o roteiro e a legenda;
- `agentes/curtos/11-duelo-personagens-3d.txt`: escreve as fichas das cabeças;
- `agentes/curtos/00c-boss-aviso-duelo.txt`: o aviso para o BOSS.

## Estrutura (até 1.400 caracteres, cerca de 100 s com a voz Bea)

```
GANCHO      os dois lado a lado no quadro 0, com placa de nome; "Comida de petista contra comida de bolsonarista. Quem cozinha melhor: A ou B?"
PRATO 1     "O favorito do A é X, ele mesmo disse." Receita simples com quantidades e tempero; o político cozinha, a jurada narra
PRATO 2     o mesmo para B, com o mesmo tempo (±3 s); a ordem dos lados alterna a cada vídeo
JULGAMENTO  notas só em critérios objetivos da pesquisa: custo em R$, tempo, número de passos
FECHO       "E aí, quem ganhou? Comenta." (pode dar empate)
```

## Regras de neutralidade

- **Tempo e tom iguais:** o mesmo tempo de tela, o mesmo tom e o mesmo número de piadas para os dois lados. A piada mira a cozinha, nunca a pessoa.
- **Sem política:** nenhuma opinião, escândalo, eleição, voto ou pedido de voto. A legenda nunca traz "vote", "22" ou "13" (as camisetas já mostram o número).
- **O político não fala:** nunca há voz imitada nem frase inventada. Citação, só se for real e com fonte.
- **Prato favorito com fonte:** entrevista, post ou vídeo da própria pessoa. Sem fonte, troque a pessoa.
- **Partido real:** prefira filiados ao PL (22) e ao PT (13). Uma pessoa do mesmo campo, mas de outro partido, pode entrar, e a placa mostra o partido real. Exemplo: Erika Hilton é do PSOL, não do PT.
- **Respeito:** gênero, pronome, corpo, religião e cor são respeitados. A caricatura é de brinquedo, com o mesmo cuidado nos dois lados.

## Personagens 3D

- **Código:** `culinaria/politicos/personagens.js` traz a classe `Politico(ficha, lado)`, com lado `'22'` ou `'13'`, e `cabecaPolitico(ficha)`.
- **Corpo e mãos:** o corpo fica nas mesmas proporções da Cozinheira e as mãos usam o mesmo `maos()`.
- **Camisetas:** a de lado 22 é amarela, com o contorno do Brasil em verde e "22" em azul; a de lado 13 é vermelha, com estrela branca e "13".
- **Fichas:** ficam em `culinaria/politicos/fichas/<slug>.json`. Os campos estão no `CAMPOS` do `personagens.js`.
- **Exemplos:** `exemplo-a.json` e `exemplo-b.json` são fictícios, só para teste.
- **Modelo de cena:** `culinaria/episodios/00-exemplo-duelo/`, com os dois lado a lado e a jurada no meio, close em cada lado e a jurada no fim. Renderizado com sucesso em 12/11/2026.

## Riscos (pesquisa de 12/11/2026)

1. **Monetização da conta.** Os guias do Creator Rewards dizem que contas de governo, de políticos e de partidos ficam de fora, e que o TikTok pode marcar uma conta como política. Se a @chapa1quentee for marcada, pode perder a monetização inteira, não só a desta linha. Não achei o texto oficial do TikTok, só guias de terceiros. **Recomendação: testar o duelo numa conta separada.** ([Sirency](https://www.sirency.com/blog/tiktok-creator-rewards-program-eligibility), [ShortSync](https://www.shortsync.app/resources/tiktok-creator-rewards-program-2026), [TTCalculator](https://ttcalculator.net/learn/creator-rewards-program/))
2. **Pessoa pública em mídia sintética.** As diretrizes do TikTok permitem mídia sintética de pessoa pública, mas não para endosso nem quando ela viola outra regra (discurso de ódio, por exemplo). Conteúdo artístico tem mais espaço. O conteúdo de IA realista precisa de rótulo. A caricatura low-poly não é realista, mas o selo "conteúdo gerado por IA" é um cuidado barato. ([Diretrizes do TikTok](https://www.tiktok.com/community-guidelines/integrity-authenticity/), [Search Engine Journal](https://www.searchenginejournal.com/tiktok-ai-content-guidelines/482843/))
3. **Comentários quentes.** O formato puxa briga política nos comentários. Os comentários fixados e as respostas ficam só na comida, e ninguém é xingado.
