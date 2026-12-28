// personagens.hpp : quem aparece e o que faz. O desenho e 2D, dentro do mundo 3D.
#pragma once
#include "../../../estudio3d/leonida.hpp"
// A: o Jason ve o menino sair de tras da Lucia
inline void cena_A(Quadro& Q, int q) {
  static const Ator j("jason", V3(-.72, .3, 0), {{0, G().E(-.42, .9).D(.42, .9).r(16)}, {8, G().D(.60, -.25).cab(-4)}, {24, G().D(.42, .85).cab(3).r(34)}, {54, G().inc(-3)}, {63, G().E(-.72, -.40).D(.72, -.40).pula(.16).inc(-8).ramp(3)}, {70, G().pula(0).ag(.12)}, {84, G().E(-.30, -.52).D(.34, -.50).ag(.05).cab(5)}}, {{0, "sorri"}, {18, "feliz"}, {40, "calmo"}, {56, Cara("duvida").g(.7, .3)}, {63, "susto"}, {86, "medo"}}, 0, 102, Op().U(.62).sem(1).olhar({{0, nullptr}, {22, V3(.85, .4, 1.5)}, {55, V3(1.6, .1, .7)}}));
  static const Ator l("lucia", V3(.48, .45, 0), {{0, G().E(-.42, .9).D(.42, .9).r(-14)}, {34, G().D(.55, -.45).cab(5)}, {50, G().D(.52, .45).E(-.34, .30).cab(-4).r(6)}, {72, G().E(-.30, .22).D(.62, .62).inc(3)}}, {{0, "calmo"}, {30, "sorri"}, {50, Cara("triste").g(.5, .5)}, {74, Cara("sorri").g(-.7, 0)}}, 0, 102, Op().U(.60).sem(4).olhar({{0, V3(-.9, .3, 1.5)}, {48, V3(1.6, .1, .8)}, {74, V3(-.9, .3, 1.5)}}));
  static const Ator t("tomas", {{0, {.62, .95}}, {48, {.62, .95}}, {62, {1.26, .12}}, {102, {1.26, .12}}}, {{0, G().r(20)}, {60, G().D(.62, -.55).pula(.14).r(-6).ramp(3)}, {67, G().D(.72, -.30).pula(0)}, {72, G().D(.58, -.60)}, {78, G().D(.72, -.32)}, {84, G().D(.58, -.60)}, {92, G().D(.45, .6).cab(7)}}, {{0, "neutro"}, {52, "feliz"}, {90, "sorri"}}, 0, 102, Op().U(.46).sem(7).olhar({{0, nullptr}, {60, V3(-.9, .3, 1.5)}}));
  pinta(Q, q, j, l, t); exclama(Q, q, {-.72, .3, 2.20}, 63, "!", "#E8322E", 1.3, 34);
}
// B: a cabeca dele gira
inline void cena_B(Quadro& Q, int q) {
  static const Ator j("jason", {{93, {0, 3.0}}, {134, {0, .5}}, {214, {0, .5}}}, {{93, G().E(-.42, .8).D(.42, .8).r(0)}, {136, G().D(.16, -.42).E(-.36, .35).cab(8)}, {150, G().D(.30, -.62).cab(-4)}, {158, G().E(-.40, -.62).D(.40, -.62).inc(-7).ag(.22).ramp(3)}, {168, G().cab(9)}, {176, G().cab(-9).inc(5)}, {184, G().E(-.74, .10).D(.74, .10).ag(.02).cab(0).inc(0)}, {200, G().E(-.42, .9).D(.42, .9).s(.05)}}, {{93, "neutro"}, {118, "duvida"}, {146, Cara("duvida").g(.6, -.8)}, {158, "susto"}, {184, "confuso"}, {200, "triste"}}, 93, 214, Op().U(.62).sem(2).olhar({{93, nullptr}, {130, V3(1.6, -2, 2.4)}, {158, nullptr}, {190, V3(.4, -2.0, .2)}}));
  pinta(Q, q, j); for (int i = 0; i < 3; i++) exclama(Q, q, {-.55 + .55 * i, .5, 2.10 + (i == 1 ? .22 : 0)}, 108 + i * 9, "?", i == 1 ? "#FF6AB8" : "#FFD23E", .95, 48 - i * 9);
  double t = q - 158; if (t >= 0 && t < 10) { V2 p = Q.proj(q, {0, .6, 1.5}).p; Q.brilho(p.x, p.y, 620, "#FF8AD0", .22 * (1 - t / 10)); }
}
// C: sentado no banco da praca quando ela contou
inline void cena_C(Quadro& Q, int q) {
  static const Ator j("jason", V3(-.72, .42, 0), {{205, G().ag(.42).E(-.30, .72).D(.30, .72).r(6)}, {238, G().D(.34, .30).cab(-3)}, {256, G().D(.30, .72).cab(3).r(26)}, {284, G().E(-.34, .50).D(.36, .46).fr(4)}}, {{205, "calmo"}, {238, "sorri"}, {262, "neutro"}, {282, Cara("duvida").g(.8, -.3)}, {298, "susto"}}, 205, 310, Op().U(.62).sem(1).pes("sentado").olhar({{205, nullptr}, {250, V3(1.0, .3, 1.5)}}));
  static const Ator l("lucia", {{205, {4.0, .1}}, {262, {.62, .25}}, {310, {.62, .25}}}, {{205, G().E(-.42, .8).D(.42, .8).r(-30)}, {262, G().r(-32).E(-.26, .28).D(.26, .28).cab(5)}, {278, G().D(.60, .05).E(-.30, .20).cab(-4)}, {292, G().D(.24, .10).inc(-3)}}, {{205, "neutro"}, {250, "triste"}, {276, "fala"}, {298, "triste"}}, 205, 310, Op().U(.60).sem(4).fala(276, 300).olhar({{205, V3(-.9, .4, 1.1)}, {258, V3(.4, -1, .2)}, {276, V3(-.95, .4, 1.1)}}));
  pinta(Q, q, j, l);
}
// D: o nome: Tomas
inline void cena_D(Quadro& Q, int q) {
  static const Ator j("jason", V3(-.72, .42, 0), {{301, G().ag(.42).E(-.34, .50).D(.36, .46).r(30)}, {344, G().E(-.40, .1).D(.40, .1).cab(5)}}, {{301, "susto"}, {350, "uau"}}, 301, 378, Op().U(.62).sem(1).pes("sentado").olhar({{301, V3(1., .3, 1.5)}, {344, V3(1.9, .2, .8)}}));
  static const Ator l("lucia", V3(.62, .25, 0), {{301, G().E(-.26, .28).D(.26, .28).r(-22)}, {318, G().D(.44, .05).cab(4)}, {338, G().D(.66, .55).E(-.30, .16).r(10).cab(-5)}, {360, G().inc(4)}}, {{301, "triste"}, {306, "fala"}, {340, "sorri"}}, 301, 378, Op().U(.60).sem(4).fala(304, 360).olhar({{301, V3(-.95, .4, 1.1)}, {334, V3(1.85, .15, .8)}}));
  static const Ator t("tomas", {{301, {4.4, .5}}, {318, {4.4, .5}}, {342, {1.42, .12}}, {378, {1.42, .12}}}, {{301, G().E(-.42, .5).D(.42, .5)}, {342, G().E(-.66, -.55).D(.66, -.55).pula(.20).ramp(3)}, {349, G().pula(0).ag(.10)}, {354, G().ag(0).E(-.40, .5).D(.60, -.50)}, {361, G().D(.72, -.30)}, {368, G().D(.58, -.58).cab(6)}}, {{301, "feliz"}, {358, "sorri"}}, 301, 378, Op().U(.46).sem(7).olhar({{301, nullptr}, {346, V3(1.6, -3, 1.0)}}));
  pinta(Q, q, j, l, t); titulo(Q, q, 342, 376, "TOMAS", V2{540, 430}, 200, "#FFD23E"); poeira(Q, q, V3(1.42, .0, .05), .5, 346, 6, Po().vida(18).alfa(.7).cor({"#C8A898", "#E8D4C4", "#FFFFFF"}));
}
// E: um futuro melhor pra ele: a cidade nasce no horizonte
inline void cena_E(Quadro& Q, int q) {
  static const V3 MAOS(.52, .42, .74);
  static const Ator l("lucia", V3(.02, .5, 0), {{369, G().E(-.42, .9).D(.42, .7).wD(1).r(-6)}, {396, G().E(-.60, -.30).cab(-4)}, {420, G().E(-.42, .6).cab(4)}, {440, G().E(-.70, -.62).inc(-4).cab(-7)}, {470, G().E(-.42, .7).inc(4).cab(6)}}, {{369, "foco"}, {396, "orgulho"}, {436, "uau"}, {452, "feliz"}, {472, "sorri"}}, 369, 494, Op().U(.60).sem(4).liD(MAOS).olhar({{369, nullptr}, {390, V3(-2, -4, 2)}, {436, V3(-1.6, 8, 4.4)}, {470, V3(1., .4, .9)}}));
  static const Ator t("tomas", V3(.98, .38, 0), {{369, G().E(-.42, .7).D(.42, .8).wE(1).r(4)}, {404, G().D(.62, -.40)}, {446, G().D(.70, -.66).pula(.20).ramp(3)}, {453, G().pula(0).ag(.1)}, {458, G().pula(.18).ag(0).ramp(3)}, {465, G().pula(0).ag(.08)}, {474, G().ag(0).D(.42, .6).cab(-7)}}, {{369, "sorri"}, {404, "feliz"}, {440, "uau"}, {452, "feliz"}}, 369, 494, Op().U(.46).sem(7).liE(MAOS).olhar({{369, nullptr}, {436, V3(1.8, 8, 4.0)}, {472, V3(.02, .5, 1.5)}}));
  pinta(Q, q, l, t);
}
