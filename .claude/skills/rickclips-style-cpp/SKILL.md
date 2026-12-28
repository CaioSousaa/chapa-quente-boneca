---
name: rickclips-style-cpp
description: Cria Shorts, Reels e TikToks de histórias absurdas e reais no estilo "palitinhos 2D em mundo 3D" (cabeça oval branca, contorno marrom, cenário 3D pintado, câmera que nunca para, legenda palavra por palavra), tudo por código em C++, sem Blender, sem gerador de vídeo e sem crédito. Vem com o motor, o elenco, os cenários, a música e duas histórias prontas (Otis e a guerra dos emus). Use quando a pessoa pedir um short animado, uma história animada, "estilo Ricks Clips", "bonequinho 2D em cenário 3D", "faz igual ao do Otis", "igual ao dos emus", achar uma história absurda para virar vídeo, trocar personagem, cenário, câmera ou voz de uma história já feita, ou renderizar e corrigir uma cena.
---

# RickClips Style C++

`SKILL_DIR` é a pasta deste arquivo. Um comando faz tudo: `"SKILL_DIR/historia.sh"` (no Windows, `historia.bat`). Rode sem nada para ver a lista. Ele compila a história sozinho quando algo muda: cenário 3D, personagens, som e filme são C++ puro.

O estilo está travado e medido. O seu trabalho é a história, os lugares, os gestos e a câmera. **Não mude o motor, o traço, a legenda nem a luz** sem a pessoa pedir.

Leia antes de desenhar: `referencias/PADRAO.md` (o estilo em números) e `referencias/PECAS.md` (tudo que já existe pronto). Para o texto: `referencias/ROTEIRO.md`.

## Fluxo

Mostre o resultado e espere o "pode" nos passos marcados com ✋.

1. **Computador.** `historia.sh verificar`. Só precisa de um compilador de C++ e do FFmpeg. Faltou algo? Diga o que é, que é grátis, e peça licença antes de instalar.
2. **História ✋.** Ache histórias reais e absurdas, com a fonte de cada uma, ou use a que a pessoa trouxe. Confira nomes, datas e números na fonte. Escreva em até 90 palavras (uns 35 a 40 s), no molde do `ROTEIRO.md`.
3. **Projeto.** `historia.sh nova NOME`. O modelo `simples` é curto e comentado: é o melhor ponto de partida. `--de otis` e `--de emus` mostram histórias inteiras: consulte para copiar um gesto, um objeto ou um movimento de câmera.
4. **Voz ✋.** Escreva `roteiro.tsv`, uma frase por linha. Peça para a pessoa gravar com a própria voz, rápido e sem pausa. Depois `historia.sh voz NOME gravacao.m4a`. Ele devolve o quadro de cada palavra: é com ele que você marca a câmera, a expressão e o efeito. Ponha em `plano.hpp` o `NQ` que ele mandar. Antes de ter a voz, a legenda é a do modelo: escreva a sua em `som/legendas.tsv` (quadro inicial, quadro final e texto, separados por tab). O comando `voz` refaz esse arquivo.
5. **Cenas.** Uma ideia por cena, de 2 a 5 s. Escreva nesta ordem: `plano.hpp` (câmera e trocas), `lugares.hpp` (cenário), `personagens.hpp`, `som.hpp`.
6. **Prova ✋.** `historia.sh prova NOME A:20,60 B:150` e **abra a imagem `prova.jpg`**. Peça também o quadro de cada troca de cena. Confira a lista abaixo, corrija e repita. Leva segundos; o filme inteiro leva muito mais.
7. **Rascunho ✋.** `historia.sh medir NOME`, `historia.sh som NOME` e `historia.sh rascunho NOME`. Assista em folhas de quadros, com atenção às trocas de cena.
8. **Final.** `historia.sh final NOME`. Errou uma cena? `--so B` refaz só ela.

Renders longos: rode em segundo plano. Se cair, o mesmo comando continua de onde parou. O render usa o computador inteiro: para deixar parte livre, `NUCLEOS=6` antes do comando.

## Olhe a prova e responda

- Dá para entender a cena sem som, num celular?
- O personagem principal tem uma cor que não existe no fundo? A cabeça está longe da borda de cima e da legenda (y perto de 1376)?
- Tem algo perto da lente, algo no meio e algo longe? Tem alguma coisa viva (planta, bandeira, fumaça, gente)?
- A mão encosta mesmo no objeto? Os pés estão no chão? Alguém tapa a lente ou o protagonista?
- A câmera veio de um ângulo diferente da cena anterior? Todo letreiro está inteiro e legível?

## Regras que não mudam

- **Personagem é sempre desenho 2D** dentro do cenário 3D. Nunca modele boneco em 3D.
- **A câmera nunca para** e chega na palavra importante. `historia.sh medir` acusa trecho parado.
- **O olho vai primeiro, a cabeça depois** (`olhar`). A expressão troca seco e exagerada: a tela é pequena.
- **Troca de cena** é um objeto que passa rente à lente (`EMENDAS`), não sumiço nem corte seco.
- **Mostre antes de explicar.** O porquê vem depois da imagem.
- **Só história verdadeira é contada como verdade.** Guarde a fonte ao lado do projeto.
- **Uma letra só do começo ao fim.** No Mac, título e letreiro usam a Rockwell do sistema; sem ela, entra a Archivo Black, que vem junto. Termine o filme no computador em que começou.
- **Não copie ninguém.** O estilo pode inspirar; roteiro, personagem, quadro e áudio de outro canal, não.

## Quando algo sai errado

| Sinal | Causa provável | O que fazer |
|---|---|---|
| Pessoa enorme e borrada na frente | entrou no caminho da câmera | mova a pessoa ou o ponto da câmera; em plateia, use `turma`, que tira sozinha quem tapa |
| Pé flutuando ou afundado | `z` do caminho diferente do piso | piso alto entra no caminho: `(x, y, z)` |
| Tudo da mesma cor | protagonista com a cor do fundo | troque a roupa no `elenco` (veja `PECAS.md`) |
| Braço atravessa o corpo | mão pedida perto demais do peito | afaste `E` ou `D`, ou prenda a mão no objeto com `liE`/`liD` |
| Muito lento | render final cedo demais | volte para `prova`; feche outros programas pesados, porque o render usa todos os núcleos |
| Falta de espaço | os quadros prontos ocupam perto de 1,5 GB | depois de aprovado, apague a pasta `_obra` da história |
| Erro ao compilar | nome ou vírgula errada na história | o comando mostra o arquivo, a linha e o motivo; corrija a história, não o motor |

## O motor

Os arquivos ficam em `cpp/`, um por assunto: `mundo.hpp` (peças e tintas do cenário), `foto.hpp` (luz e sombra), `natureza.hpp`, `verde.hpp`, `joias.hpp`, `industria.hpp`, `boneco.hpp` (desenho e elenco), `ator.hpp` (movimento), `bicho.hpp`, `efeitos.hpp`, `som.hpp`, `voz.hpp`, `legenda.hpp`. O começo de cada um traz um exemplo de uso.

Peça nova é da história: escreva no `lugares.hpp` ou no `personagens.hpp` do projeto. Os 15 pedidos do vídeo, para quem quer criar o próprio estilo do zero, estão em `PROMPTS.md`, na raiz do repositório.
