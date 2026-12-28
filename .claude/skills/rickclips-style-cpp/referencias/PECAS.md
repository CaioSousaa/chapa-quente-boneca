# Peças prontas

Antes de criar, procure aqui. Os três modelos (`modelos/simples`, `modelos/otis`, `modelos/emus`) mostram quase todas em uso: procure o nome com `grep`. O começo de cada arquivo em `cpp/` traz um exemplo.

## Personagens (`personagens.hpp`)

![elenco](elenco.jpg)

```cpp
inline void cena_A(Quadro& Q, int q) {
  static const Ator otis("otis",                                   // nome no elenco
      {{0, {0, 0}}, {60, {2, 0}}},                                 // caminho em metros: {quadro, {x, y[, z]}}. Anda sozinho, com passo certo
      {{0, G().E(-.42, .9).D(.42, .9)}, {40, G().D(.7, -.6).inc(-4)}},   // gestos
      {{0, "neutro"}, {40, "grita"}},                              // expressões
      0, 120, Op().U(.62).olhar({{0, nullptr}, {35, V3(3, 5, 2)}}));
  pinta(Q, q, otis);                                               // vários de uma vez: pinta(Q, q, a, b, plateia)
}
```

O ator é `static`: nasce uma vez e serve para todos os quadros. Não use `Q` nem `q` dentro da criação dele.

| Gesto | O que faz |
|---|---|
| `E`, `D` | mão esquerda e direita: (para fora, altura). Altura negativa sobe. `(.42, .9)` é o braço solto; `(.7, -.6)` é a mão no alto. Três números = (fora, frente, cima) |
| `r` | para onde o corpo vira, em graus: 0 = câmera, 90 = direita, 180 = de costas |
| `inc`, `fr`, `to` | tomba de lado, inclina para a frente, torce o peito |
| `cab`, `vira`, `s` | cabeça: inclina, vira, sobe |
| `ag`, `pula` | agacha (0 a 1) e pula (altura em cabeças) |
| `ramp` | em quantos quadros o gesto chega (padrão 5). O quadro do gesto é quando ele **começa** |

Outras opções, em `Op()`: `treme` (medo), `frente` e `tras` (função que desenha um objeto na mão), `liE` e `liD` (prende a mão num ponto do mundo), `base` (anda dentro de algo que se move, como um caminhão), `apaga` (recua a cor de figurante), `fala(q0, q1)` com expressão `fala` ou `grita` (a boca segue a voz).

**Expressões:** neutro, calmo, feliz, sorri, orgulho, esperto, bravo, furia, grita, susto, medo, triste, cansado, duvida, foco, uau, bico, confuso, fala, ordem. Para combinar peças: `Cara("bravo").b("dentes")` dá sobrancelha de bravo com boca feliz.

![expressões](expressoes.jpg)

**Personagem novo:** some ao elenco dentro de `historia()`, no `historia.cpp`, antes do `return`. Não mexa no motor:

```cpp
EL()["inventora"] = Personagem(personagem("ruiva")).veste(terno({"#FFD868", "#F2B32E", "#C98A18", "#80520C"})).usa("cartola");
// cores: brilho, cor principal, sombra, contorno interno
```

Roupas: `terno`, `casaca`, `casaca_v`, `simples`, `macacao`, `avental`, `listra`, `vestido`, `farda`, `unif`, `xadrez`, `xale`. Chapéus (`.usa("nome")`): `coco`, `coco2`, `cocom`, `cartola`, `aba`, `slouch`, `panama`, `palheta`, `palheta2`, `plana`, `plana2`, `capazul`, `quepe`, `quepev`, `touca`, `coque`. Cabelo: `.cabelo("#cor", "#sombra")`.

**Multidão:** `turma(*Q.P, nomes, posicoes, q0, q1, expressoes, Tu().festa(q0, q1))`. Cada pessoa tem ritmo próprio, e quem taparia a lente sai sozinho.

**Bichos:** `Emu` e `bando`, em `cpp/bicho.hpp`. Para outro bicho, use o emu como molde.

**Objetos de mão:** `cpp/objetos.hpp` (martelinho, caneca, corneta, sanduíche, café...). Eles são desenhados dentro de `frente`.

## Efeitos 2D

| Função | O que faz |
|---|---|
| `titulo(Q, q, q0, q1, "BUM!", V3(x, y, z), 190, "#FFD23E")` | palavra grande que salta: tamanho em px e cor no fim. Com `V2{540, 420}`, fica presa na tela |
| `exclama(Q, q, {x, y, z}, q0, "!", "#E8322E", 1, 26)` | susto ou dúvida em cima de alguém: cor, tamanho e duração no fim |
| `poeira(Q, q, V3(x, y, z), tamanho, q0, 7, Po().cor({"#8A6A58", "#C8A488", "#F0DCC4"}))` | poeira do chão, passo, queda. A cor padrão é de terra ao sol: de noite, troque |
| `confete`, `moedas`, `lagrimas`, `suor` | comemoração, dinheiro, choro, nervoso |
| `Q.estrela(x, y, raio, cor)`, `Q.brilho(x, y, raio, cor)` | impacto e luz |
| `Q.pinta([&](Canvas& c) { ... })` | qualquer desenho de tela, em px de 1080 × 1920 |
| `parede(Q, q, P, U, desenho, caixa)` | desenho colado numa parede, que acompanha a perspectiva |

## Lugares e objetos 3D (`lugares.hpp`)

Toda peça recebe o `Mundo& m`. As opções vão entre chaves, pelo nome: `m.caixa({3, 2, .2}, {0, 0, .1}, tinta, {.r = {0, 0, .3}, .eixo = 0})`.

**A ordem das opções importa** (o compilador recusa fora dela). Nas peças: `r` (giro), `bis` (quina), `pai`, `uvm`, `eixo`, `n` (lados), `r2`, `liso`, `tampa`, `contorno`. Em `mat`: `rug`, `met`, `emi` (brilho próprio), `esp`, `cor_emi`. Em `mtex`: `alt`, `fb`, `rug`, `esp`, `tinta`, `mul`, `emi`, `alfa`, `nevoa`.

| De onde | O que tem |
|---|---|
| `mundo.hpp` | `m.ceu`, `m.sol`, `m.luz`; `m.caixa`, `m.cil`, `m.torno`, `m.tubo`, `m.varre`, `m.prisma`, `m.juntas`, `m.malha`, `m.chapa` (chão), `m.corda`, `m.letreiro` (letra em 3D), `m.tela` (quadro com desenho que muda), `m.contorna`. Tintas: `mat` (cor), `mtex` (textura), `tinta3` (lisa), `mdesenho` (desenhada na hora) |
| `natureza.hpp` | `chao4` (terra rachada), `mesa` (montanha de topo reto), `serra`, `estrato`, `pedras`, `moitas`, `cerca`, `casa`, `acende` (janelas da casa), `cata` (cata-vento), `caixote`, `metralha`, `caminhao` + `move_cam`, `cai` (objeto que cai e quica), `passaros` |
| `verde.hpp` | `arvore`, `capim`, `trigo`, com vento |
| `industria.hpp` | `palacio` (salão de ferro e vidro), `elevador3`, `palco3`, `barril`, `predio`, `poste`, `canteiro`, `arv` |
| `interior.hpp` | `galeria`, `quadros`, `moldura`, `porta`, `banco`, `cama`, `bau`, `corda` |
| `paris.hpp` | com `paris::` na frente: `torre`, `predio`, `cidade`, `sena`, `dirigivel`, `bandeiras`, `nuvens` |
| `joias.hpp` | objetos detalhados para perto da lente: `binoculo`, `lampiao`, `cantil`, `chapeu`, `medalha`, `relogio`, `chave`, `cadeado`, `engrenagem`, `helice`, `lupa`, `moedas`, `camera_antiga`, `rolo_corda`, `flor`, `frente` (mato perto da lente) |

**Como chamar as mais usadas** (medidas em metros, giro em radianos; `p` é o ponto do chão):

```cpp
casa(m, p, tamanho, giro, "#parede", "#telhado");      // 6 x 4 m, varanda para a frente (-y).  acende(m, casa(...)) liga as janelas
caixote(m, p, {.7, .45, .42}, giro, pai);              // largura, fundo, altura
barril(m, p, pai, tamanho);                            // 0,68 m de altura
lampiao(m, p, {}, tamanho);                            // {} = sem giro. Ilumina em volta
arvore(m, p, tamanho, semente);   cerca(m, de, ate);   cata(m, p, altura, 0, velocidade);
trigo(m, {x0, x1, y0, y1}, hastes, semente);           // 26000 hastes = campo cheio
capim(m, {p1, p2}, {.4, .5}, semente);                 // pontos e a altura de cada tufo
pedras(m, pontos, raios, semente);                     // muitas de uma vez
frente(m, "trigo", {{x, y, altura}, ...});             // mato perto da lente: "trigo", "seco" ou "verde"
engrenagem(m, p, raio, dentes);   helice(m, p, giro, tamanho, pai);   chapeu(m, p, giro, tamanho, "#cor");
predio(m, p, largura, fundo, altura, "arranha", "#cor", tipo_do_topo);
m.letreiro("PALAVRA", p, largura);                     // letra em 3D, virada para a frente
m.luz(p, forca, "#cor", raio, faz_sombra, pai);        // lâmpada: 20 a 50 perto, 100 a 200 num salão
```

Perto da lente e fora de foco, prefira forma fácil de reconhecer (lampião, caixote, binóculo, chapéu). Rolo de corda desfocado vira uma mancha estranha.

Céus em `tex/`: `ceu4_dia`, `ceu4_por` (pôr do sol), `ceu4_noite`, `ceu4_ny`, `ceu4_paris`. As texturas são os arquivos `.webp` da mesma pasta, usadas pelo nome sem terminação. Imagem sua também serve: passe o caminho completo.

**Noite:** `m.ceu("ceu4_noite", {.amb = "#5468F0", .forca = .95, .chao = "#5A5A9C"});`, `m.sol(direcao, 2.0, "#B8CCFF");`, `chao4` em tons de roxo com névoa azul, janelas com `acende` e uma `m.luz` quente (40 a 90) perto dos atores. Nos `tons`, `ar` azul. **Fim de tarde:** veja a cena I dos emus. **Dentro de casa:** veja as cenas B e C do Otis.

**Objeto que se mexe:** todo objeto aceita uma função do quadro. `objeto->move = [](double q) { return lugar({q * .02, 0, 0}, {0, 0, q * .1}); };` (lugar e giro). Um `m.vazio()` junta várias peças: passe `.pai = grupo` e mova só o grupo. Para aparecer ou sumir, `objeto->vis = [](double q) { return q >= 60; };`.

## Câmera e troca de cena (`plano.hpp`)

Uma chave é `{quadro, onde está, para onde olha, lente, giro}`. A câmera liga as chaves num caminho só, sem parar. `segue` faz ela acompanhar algo que anda; `treme` dá a pancada; `fo` leva o foco; `ab` abre ou fecha o desfoque.

`{"A", "B", quadro, direção x, direção y, "objeto"}` troca de cena com um objeto que cruza a lente. A direção é a da câmera: `1, 0` leva para a direita, e o objeto passa ao contrário. As duas cenas precisam existir 9 quadros antes e depois da troca. De lado: `tronco`, `tronco2`, `trigo`, `caixotes`, `sacos`, `barris`, `coluna`, `cortina`, `trelica`, `poste`. De cima para baixo: `viga`, `tijolo`.

## Som (`som.hpp`)

`M.X(som, quadro, volume em dB, lado)` põe um efeito no quadro da ação. `M.musica(quadros por batida, quadro inicial)` abre a música. Efeitos: `baque`, `passo`, `madeira`, `tinido`, `pop`, `estalo`, `vento`, `motor`, `aplauso`, `viva`, `vapor`, `assobio_cai`. Instrumentos: `pizz`, `baixo`, `banjo`, `assobio`, `fagote`, `metal_`, `celesta`, `arco`, `bumbo`, `caixa_`, `timpano`. Tudo está em `cpp/som.hpp`.

Efeito novo se faz com as peças de base: `gera` (uma fórmula no tempo), `branco` (chiado), `pf` (deixa passar uma faixa de som) e `norm` (acerta o volume):

```cpp
Som helice_no_ar = norm(pf(branco(1.2, 1), 120, 900).cada([](double t) { return .5 + .5 * std::sin(2 * PI * 13 * t); }));   // chiado que pulsa 13 vezes por segundo
M.X(helice_no_ar, 120, -16, .2);
```
