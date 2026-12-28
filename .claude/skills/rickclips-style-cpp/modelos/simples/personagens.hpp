// personagens.hpp : quem aparece e o que faz. Uma funcao por cena. O personagem e desenho 2D dentro do mundo 3D.
#pragma once
#include "historia.hpp"
// Ator(nome no elenco, caminho, gestos, expressoes, primeiro quadro, ultimo quadro, opcoes)
//   caminho:    V3 parado, ou {{quadro, {x, y}}, ...} para andar
//   gestos:     {quadro, G()...}   E e D = maos (fora, altura; negativo sobe)   r = para onde o corpo vira, em graus (0 = camera)
//               inc = tomba de lado   ag = agacha   pula   cab = inclina a cabeca   ramp = quadros que o gesto leva
//   expressoes: {quadro, "nome"}   troca seca, com um rebote
//   olhar:      {quadro, ponto do mundo ou nullptr}   o olho vai primeiro, a cabeca depois
inline void cena_A(Quadro& Q, int q) {
  static const Ator fazendeiro("fazend", V3(0, .5, 0),
      {{0, G().E(-.42, .90).D(.42, .90).r(10)}, {18, G().E(-.62, -.35).D(.62, -.35).inc(-3)}, {34, G().E(-.50, .30).D(.70, -.55).cab(5)},
       {62, G().D(.86, -.20).r(-24).inc(4)}, {84, G().E(-.72, -.50).D(.72, -.50).pula(.14).ramp(4)}, {90, G().pula(0).ag(.12)}, {108, G().E(-.42, .60).D(.42, .60).ag(0)}},
      {{0, "neutro"}, {12, "susto"}, {34, "fala"}, {62, "uau"}, {84, "grita"}, {108, "duvida"}}, 0, 140,
      Op().U(.64).sem(2).olhar({{0, nullptr}, {58, V3(2.4, 5, 1.6)}, {82, nullptr}}));
  pinta(Q, q, fazendeiro);
  exclama(Q, q, {.55, .5, 2.05}, 12);                                              // ponto de exclamacao que salta
}
/// rir: sobe e desce, tombando de um lado para o outro
inline Gestos rindo(int q0, Gestos g) { for (int i = 0; i < 9; i++) g[q0 + i * 9] = G().E(-.40, .15).D(.40, .15).ag(i % 2 ? .16 : .02).inc(i % 2 ? 5 : -5).ramp(5); return g; }
inline void cena_B(Quadro& Q, int q) {
  const V3 atras{.15, 4.2, 1.6};
  static const Ator a("riso2", V3(-.72, .7, 0), rindo(138, {{131, G().r(20)}, {226, G().E(-.42, .8).D(.42, .8).ag(0).inc(0).r(160)}}),
      {{131, "feliz"}, {214, "duvida"}, {232, "susto"}}, 131, 269, Op().U(.62).sem(3).olhar({{131, nullptr}, {222, atras}}));
  static const Ator b("riso3", V3(.92, .8, 0), rindo(142, {{131, G().r(-20)}, {230, G().E(-.42, .8).D(.42, .8).ag(0).inc(0).r(-160)}}),
      {{131, "feliz"}, {218, "duvida"}, {236, "medo"}}, 131, 269, Op().U(.62).sem(5).olhar({{131, nullptr}, {226, atras}}));
  static const Emu emu(V3(.15, 4.0, 0), {{131, G().cab(0, .3).inc(10)}, {200, G().cab(0, 0).inc(0)}, {224, G().cab(-.05, -.16).inc(-6)}},
      {{131, CaraEmu().pu(.022)}, {222, CaraEmu().olho("feliz")}}, 131, 269, OpEmu().U(.70).dir(-1).sem(2));
  pinta(Q, q, emu, a, b);
  exclama(Q, q, {.15, 4.0, 2.9}, 222, "?", "#FFD23E", 1.2, 40);
  titulo(Q, q, 142, 176, "HA HA!", V3(0, .7, 2.25), 130, "#FFFFFF");
}
