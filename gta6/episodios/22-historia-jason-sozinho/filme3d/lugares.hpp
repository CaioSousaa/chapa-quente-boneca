// lugares.hpp : calcadao ao por do sol, avenida de neon, praca e praia de manha.
#pragma once
#include "../../../estudio3d/leonida.hpp"
const V3 SOL_POENTE{-.55, .42, -.52}, SOL_DIA{-.50, .55, -.68};
inline void lugar_A(Mundo& m) {
  m.ceu("ceu4_por", {.amb = "#A878D8", .forca = .85, .rot = 0, .chao = "#D88A78"}); m.sol(SOL_POENTE, 4.2, "#FFC890");
  m.chapa(-60, -12, 60, 3.2, 0, CALCADA("#F0C8B8", 1.3)); m.caixa({120, .30, .34}, {0, 3.3, .10}, mat("#FFF0E0", {.rug = .7}), {.bis = .04, .eixo = 0}); m.chapa(-200, 3.4, 200, 13.6, .01, AREIA()); mar(m, 13, "#C86A8C", "#FFE8D8");
  orla(m, 12, 95, 95, 3, 34); orla(m, -110, -34, 110, 6, 22, -1e9, 7);
  palmeira(m, {-3.6, 4.6, 0}, 5.6, 1); palmeira(m, {3.3, 5.6, 0}, 6.4, 2); palmeira(m, {-8, 8, 0}, 6.0, 3); palmeira(m, {8.5, 7, 0}, 5.4, 4); palmeira(m, {.4, 10.5, 0}, 5.0, 7);
  for (double x : {-6.5, 6.0}) poste(m, {x, 2.7, 0}); canteiro(m, {-2.9, .2, 0}, 1.2, 2); canteiro(m, {2.95, -.9, 0}, 1.1, 5); carro(m, {7.4, .9, 0}, .5, "#FFD23E");
  passaros(m, {{{-14, 60, 16}, {.10, 0, 0}}, {{-10, 62, 18}, {.11, 0, 0}}, {{6, 70, 21}, {.09, 0, 0}}});
}
inline void lugar_B(Mundo& m) {
  m.ceu("ceu4_noite", {.amb = "#8A78FF", .forca = 1.35, .chao = "#5A4A9C"}); m.sol({-.45, .50, -.74}, 2.6, "#C8CCFF");
  m.chapa(-3.4, -20, 3.4, 90, 0, mtex("paver", {.30, .30}, {.alt = "paver", .fb = .3, .rug = .28, .esp = .9, .tinta = "#5A5488", .mul = 1.1})); for (double s : {-1., 1.}) { m.caixa({3.0, 110, .18}, {s * 4.9, 35, .06}, CALCADA("#A898D0", 1.1), {.bis = .03, .eixo = 1}); }
  auto faixa_c = mat("#FFD86A", {.rug = .7, .emi = .15}); for (double y = -8; y < 60; y += 3.2) m.caixa({.14, 1.6, .012}, {0, y, .004}, faixa_c, {.bis = 0});
  static const vector<string> P{"#C878D8", "#5AA8D8", "#E87898", "#6A78D8", "#D8886A"}, N{"#FF4FA8", "#30E8FF", "#FFD23E", "#8A6CFF", "#FF6A3A"}; const char* T[] = {"MOTEL", "CAFE", "NEON", "LEONIDA", "BAR", "DISCO", "HOTEL", "24H"}; int k = 0;
  for (int i = 0; i < 7; i++) for (double s : {-1., 1.}) { double y = 3 + i * 7.6 + (s > 0 ? 2.5 : 0), h = 7 + (k * 5 % 7); predio(m, {s * 9.6, y, 0}, 6.4, 7, h, "arranha", P[size_t(k) % 5], k % 3 == 1 ? 1 : 0); auto ne = mat(N[size_t(k) % 5], {.emi = 7}); m.caixa({.10, 5.4, .10}, {s * 6.3, y, 3.1}, ne, {.bis = 0}); m.caixa({.9, 5.8, .14}, {s * 6.0, y, 2.9}, mat("#3A2E5A", {.rug = .6}), {.bis = .02}); if (i < 5) { m.luz({s * 5.4, y, 2.5}, 170, N[size_t(k) % 5], .3); m.letreiro(T[k % 8], {s * 5.4, y - 2.9, 3.9}, 2.0, N[size_t(k) % 5]); } k++; }
  for (double y : {5., 13., 22.}) for (double s : {-1., 1.}) palmeira(m, {s * 4.3, y + s, .1}, 5.2, int(y) + int(s) + 3, .3);
  carro(m, {2.5, 6.5, 0}, PI / 2, "#E2323A"); carro(m, {-2.6, 11, 0}, -PI / 2, "#30B8E8"); m.luz({.4, -2.2, 3.4}, 95, "#FFE0F0", .4); m.luz({-2.4, 1.6, 2.6}, 110, "#FF4FA8", .3); m.luz({2.6, 1.8, 2.4}, 90, "#30D8FF", .3);
}
inline void lugar_praca(Mundo& m) {
  m.ceu("ceu4_dia", {.amb = "#94B0F4", .forca = .80, .rot = 40, .chao = "#B8B088"}); m.sol(SOL_DIA, 4.6, "#FFE8BE");
  m.chapa(-300, -300, 300, 300, 0, chao4({"#5E8E3A", "#76A846", "#90BE58", "#B8D880"}, {})); m.chapa(-40, -6, 40, 1.6, .012, CALCADA("#E8CDBC", 1.0)); for (double y : {-6., 1.65}) m.caixa({80, .16, .14}, {0, y, .04}, mat("#F0E4D8", {.rug = .8}), {.bis = .03, .eixo = 0});
  banco_praca(m, {-.75, .62, 0}, 2.0); poste(m, {-2.35, 1.0, 0}); poste(m, {4.6, 1.2, 0});
  arv(m, {-5.0, 6, 0}, 1.4, 1); arv(m, {4.2, 7.5, 0}, 1.5, 2); arv(m, {-1.0, 12, 0}, 1.7, 3); arv(m, {9.5, 10, 0}, 1.6, 4); palmeira(m, {1.7, 4.8, 0}, 5.4, 5); palmeira(m, {-8.2, 4.4, 0}, 6.2, 8); palmeira(m, {7.2, 4.4, 0}, 5.8, 9);
  canteiro(m, {-2.5, -1.9, 0}, 1.1, 1); canteiro(m, {2.9, 1.0, 0}, 1.3, 4); canteiro(m, {3.0, -1.7, 0}, .9, 6);
  orla(m, -58, 58, 48, 9, 17); vector<V3> G_; vector<double> h; Sorte r(8); for (int i = 0; i < 420; i++) { G_.push_back({r.entre(-14, 14), r.entre(1.9, 15), 0}); h.push_back(r.entre(.10, .26)); } capim(m, G_, h, 4, {"#5E9A3E", "#7CB850", "#4A7E34", "#A4D068"});
}
inline void lugar_E(Mundo& m) {
  m.ceu("ceu4_dia", {.amb = "#A8B0F4", .forca = .82, .rot = 200, .chao = "#E8C09A"}); m.sol({.45, .55, -.70}, 4.6, "#FFE2B0"); m.chapa(-300, -60, 300, 7.2, 0, AREIA()); mar(m, 6.8, "#22A4BC");
  orla(m, -52, 60, 72, 2, 34, 432, 12); orla(m, -70, 74, 98, 7, 50, 438, 11); m.chapa(-120, 58, 130, 125, .30, mat("#8AC070", {.rug = .9}));
  palmeira(m, {-3.4, 3.4, 0}, 5.6, 3, 1.0); palmeira(m, {4.4, 4.2, 0}, 6.2, 6, .9); palmeira(m, {-7.4, 5.2, 0}, 5.4, 10); m.torno({{.001, -.16}, {.10, -.13}, {.16, 0}, {.10, .13}, {.001, .16}}, {1.75, -.55, .16}, mat("#FF5A6A", {.rug = .35}), {.n = 28});
  auto br = mat("#E8463C", {.rug = .5}); m.torno({{.16, 0}, {.21, .26}, {.23, .26}, {.23, .30}, {.18, .30}, {.14, .03}, {.001, .03}}, {-1.55, -.75, 0}, br, {.n = 24}); m.torno({{.24, 0}, {.17, .22}, {.001, .24}}, {-1.95, -.35, 0}, AREIA(), {.n = 14});
  passaros(m, {{{-12, 40, 12}, {.10, 0, 0}}, {{-9, 42, 13.4}, {.11, 0, 0}}, {{8, 46, 15}, {-.09, 0, 0}}});
}
