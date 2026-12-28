// lugares.hpp : a rua das duas casas e a cozinha da Mandy.
#pragma once
#include "../../../estudio3d/leonida.hpp"
#include "interior.hpp"
const V3 SOL_RUA{-.50, .55, -.68}, SOL_COZ{.42, .62, -.66};
inline void lugar_rua(Mundo& m) {
  m.ceu("ceu4_dia", {.amb = "#94B0F4", .forca = .80, .rot = 40, .chao = "#B8B088"}); m.sol(SOL_RUA, 4.6, "#FFE8BE");
  m.chapa(-300, -300, 300, 300, 0, chao4({"#5E8E3A", "#76A846", "#90BE58", "#B8D880"}, {})); m.chapa(-60, -7, 60, 1.5, .012, CALCADA("#E8CDBC", 1.0)); m.caixa({120, .16, .14}, {0, 1.55, .04}, mat("#F0E4D8", {.rug = .8}), {.bis = .03, .eixo = 0});
  casa(m, {1.9, 6.6, 0}, 1.15, 0, "#B4FFF6", "#FFB49C"); casa(m, {-7.2, 8.0, 0}, 1.15, .12, "#FFF0A8", "#C8A8F0"); casa(m, {11.5, 9.0, 0}, 1.1, -.12, "#FFD0DC", "#A8D0F8");
  cerca(m, {-3.4, 3.4, 0}, {-1.4, 3.4, 0}); cerca(m, {5.4, 3.4, 0}, {9.0, 3.4, 0});
  palmeira(m, {-3.6, 4.6, 0}, 5.6, 1); palmeira(m, {6.6, 5.0, 0}, 6.2, 2); palmeira(m, {-11, 6, 0}, 6.0, 3); palmeira(m, {-1.6, 13, 0}, 7.0, 7); arv(m, {-4.0, 15, 0}, 1.7, 3); arv(m, {7.5, 16, 0}, 1.8, 4);
  canteiro(m, {-2.5, 2.2, 0}, 1.2, 2); canteiro(m, {3.9, 2.3, 0}, 1.2, 5); canteiro(m, {-2.7, -.9, 0}, 1.0, 6); canteiro(m, {3.0, -1.1, 0}, 1.0, 8); carro(m, {-6.2, .5, 0}, .1, "#FFD23E");
  vector<V3> G_; vector<double> h; Sorte r(8); for (int i = 0; i < 420; i++) { G_.push_back({r.entre(-14, 14), r.entre(1.8, 12), 0}); h.push_back(r.entre(.08, .20)); } capim(m, G_, h, 4, {"#5E9A3E", "#7CB850", "#4A7E34", "#A4D068"});
  passaros(m, {{{-12, 40, 14}, {.10, 0, 0}}, {{-9, 42, 15.4}, {.11, 0, 0}}});
}
/// cozinha verde-agua com cortina rosa. A pia fica em x = 0; o armario dela esta aberto. mesa = mostra a fruteira perto da lente
inline void cozinha(Mundo& m, V3 mesa_, double solto = 1e9) {
  m.ceu("ceu4_dia", {.amb = "#B8C4F4", .forca = .95, .rot = 40, .chao = "#E0B898"}); m.sol(SOL_COZ, 2.7, "#FFE4B8");
  auto br = mat("#FFF6EA", {.rug = .55, .esp = .4}), pa = mat("#58C0B4", {.rug = .85}), ar = mat("#FFD9A0", {.rug = .6, .esp = .3}), aco = mat("#D0D8E4", {.rug = .25, .met = .7}), esc = mat("#3A2438", {.rug = .95}), rosa = mat("#FF7AB0", {.rug = .8}), ou = mat("#E8B040", {.rug = .3, .met = .6});
  m.chapa(-9, -9, 9, 1.7, 0, mtex("paver", {.5, .5}, {.alt = "paver", .fb = .4, .rug = .4, .esp = .5, .tinta = "#F4D0B0", .mul = 1.25}));
  m.caixa({18, .2, 9}, {0, 1.80, 4.5}, pa, {.bis = 0}); m.caixa({18, .05, .56}, {0, 1.68, 1.20}, br, {.bis = 0}); m.caixa({18, .10, .10}, {0, 1.67, 1.50}, br, {.bis = .02, .eixo = 0}); m.caixa({18, .14, .16}, {0, 1.66, 4.0}, br, {.bis = .03, .eixo = 0});
  // bancada
  for (double x : {-2.55, -1.60, 1.10, 2.05}) { m.contorna(m.caixa({.92, .62, .84}, {x, 1.34, .44}, ar, {.bis = .02}), 2.4); m.caixa({.74, .03, .62}, {x, 1.02, .44}, br, {.bis = .015}); m.caixa({.05, .06, .16}, {x + .28, .99, .58}, ou, {.bis = .01}); }
  m.caixa({1.70, .04, .84}, {-.25, 1.62, .44}, esc, {.bis = 0}); m.caixa({1.70, .60, .04}, {-.25, 1.34, .05}, esc, {.bis = 0}); for (double x : {-1.10, .60}) m.caixa({.05, .62, .84}, {x, 1.34, .44}, ar, {.bis = .01});
  for (double s : {-1., 1.}) m.contorna(m.caixa({.60, .04, .74}, {-.25 + s * 1.02, .80, .44}, br, {.r = {0, 0, s * -1.05}, .bis = .015}), 2.2);
  m.contorna(m.caixa({5.6, .72, .08}, {-.25, 1.31, .90}, br, {.bis = .025, .eixo = 0}), 2.6); m.caixa({.92, .48, .03}, {-.25, 1.28, .955}, aco, {.bis = .012}); m.caixa({.78, .36, .012}, {-.25, 1.28, .972}, mat("#6A7890", {.rug = .3, .met = .5}), {.bis = 0});
  m.tubo({{-.25, 1.56, .94}, {-.25, 1.56, 1.28}, {-.25, 1.50, 1.40}, {-.25, 1.38, 1.42}, {-.25, 1.29, 1.36}, {-.25, 1.28, 1.26}}, .035, aco, {.n = 14}); for (double s : {-1., 1.}) m.torno({{.05, 0}, {.05, .06}, {.07, .08}, {.001, .10}}, {-.25 + s * .16, 1.56, .95}, ou, {.n = 16});
  m.tubo({{-.25, 1.22, .86}, {-.25, 1.22, .62}}, .055, aco, {.n = 14}); No* sif = m.vazio(); m.tubo({{-.25, 1.22, .64}, {-.25, 1.22, .40}, {-.18, 1.22, .28}, {-.06, 1.22, .28}, {.01, 1.22, .40}, {.01, 1.30, .52}, {.01, 1.60, .55}}, .055, aco, {.pai = sif, .n = 14}); m.torno({{.08, 0}, {.08, .07}}, {-.25, 1.22, .60}, ou, {.n = 16}); if (solto < 1e8) sif->vis = [solto](double q) { return q < solto; };
  // janela com cortina rosa
  m.caixa({1.50, .04, 1.10}, {-.25, 1.69, 2.42}, mat("#CFF0FF", {.emi = 1.1}), {.bis = 0}); for (double x : {-1.02, -.25, .52}) m.caixa({.08, .10, 1.24}, {x, 1.66, 2.42}, br, {.bis = .02}); for (double z : {1.84, 3.02}) m.caixa({1.72, .14, .10}, {-.25, 1.64, z}, br, {.bis = .02, .eixo = 0}); for (int i = 0; i < 5; i++) m.caixa({1.60, .05, .10}, {-.25, 1.60, 2.94 - i * .115}, rosa, {.r = {-.35, 0, 0}, .bis = .015, .eixo = 0});
  for (double x : {-1.95, 1.45}) { m.contorna(m.caixa({1.30, .40, .95}, {x, 1.50, 2.52}, ar, {.bis = .02}), 2.4); for (double s : {-1., 1.}) { m.caixa({.56, .03, .78}, {x + s * .31, 1.29, 2.52}, br, {.bis = .015}); m.caixa({.05, .05, .14}, {x + s * .08, 1.26, 2.24}, ou, {.bis = .01}); } }
  // geladeira, quadro, planta, panela
  m.contorna(m.caixa({1.0, .80, 2.05}, {3.15, 1.26, 1.03}, mat("#FF9A8A", {.rug = .25, .esp = .8}), {.bis = .08}), 3); m.caixa({1.0, .02, .03}, {3.15, .85, 1.35}, esc, {.bis = 0}); for (double z : {1.05, 1.62}) m.caixa({.05, .08, .34}, {2.80, .82, z}, aco, {.bis = .015}); for (int i = 0; i < 5; i++) m.caixa({.11, .02, .11}, {2.98 + .15 * (i % 3), .85, 1.55 + .17 * (i % 2) + .03 * i}, mat(i % 3 == 0 ? "#FFE060" : i % 3 == 1 ? "#58D0C0" : "#FFFFFF", {.rug = .7}), {.bis = .01});
  moldura(m, {-3.55, 1.66, 2.3}, .70, .90, .10, 0, {"ceu4_por", {.10, .50, .32, .66}}); m.torno({{.10, 0}, {.15, .20}, {.16, .20}, {.13, .02}}, {.62, 1.42, .95}, mat("#E8603A", {.rug = .6}), {.n = 20}); frente(m, "verde", {{.60, 1.42, .55}, {.66, 1.44, .48}});
  m.torno({{.001, 0}, {.17, 0}, {.18, .16}, {.16, .17}}, {-1.7, 1.30, .95}, mat("#E2404A", {.rug = .3, .esp = .8}), {.n = 26}); m.torno({{.18, .17}, {.10, .21}, {.03, .22}, {.03, .26}, {.001, .27}}, {-1.7, 1.30, .95}, aco, {.n = 26});
  // fruteira perto da lente
  if (mesa_.z > 0) { double x = mesa_.x, y = mesa_.y, z = mesa_.z; m.cil(.46, .05, {x, y, z}, mat("#D88A50", {.rug = .5}), {.bis = .015, .n = 36}); m.cil(.05, z, {x, y, z / 2}, aco, {.n = 14}); m.torno({{.05, 0}, {.20, .06}, {.25, .14}, {.23, .14}, {.17, .07}, {.001, .03}}, {x, y, z + .03}, mat("#58A8E8", {.rug = .3}), {.n = 28}); for (int i = 0; i < 6; i++) { double a = i * 1.05; m.torno({{.001, -.075}, {.06, -.06}, {.08, 0}, {.06, .06}, {.015, .055}, {.001, .045}}, {x + (i == 5 ? 0 : .11 * std::cos(a)), y + (i == 5 ? 0 : .11 * std::sin(a)), z + (i == 5 ? .25 : .17)}, mat(i % 2 ? "#E8343A" : "#8AC83A", {.rug = .3, .esp = .6}), {.n = 20}); } }
  m.luz({-.4, -.6, 3.0}, 55, "#FFE8C8", .5); m.luz({2.2, -.8, 2.2}, 30, "#FFC8D8", .4);
}
inline void coz_D(Mundo& m) { cozinha(m, {-1.75, -.75, .72}); }
inline void coz_E(Mundo& m) { cozinha(m, {1.35, -.45, .72}); }
inline void coz_F(Mundo& m) { cozinha(m, {-1.95, -.70, .72}); }
inline void coz_G(Mundo& m) { cozinha(m, {.98, -.05, .78}); }
inline void coz_H(Mundo& m) { cozinha(m, {-2.0, -.75, .72}, 516); }
inline void coz_J(Mundo& m) { cozinha(m, {1.9, -.95, .70}, -5); }
