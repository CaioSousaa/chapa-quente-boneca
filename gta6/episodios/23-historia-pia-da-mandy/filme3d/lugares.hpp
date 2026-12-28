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
inline void coz_H(Mundo& m) { cozinha(m, {-2.0, -.75, .72}, 1136); }
inline void coz_J(Mundo& m) { cozinha(m, {1.9, -.95, .70}, -5); }
// ---- lugares da versao de 66 s
/// banheiro rosa: a pia errada fica em x = -.55
inline void banheiro(Mundo& m) {
  m.ceu("ceu4_dia", {.amb = "#C8C4F4", .forca = .95, .rot = 40, .chao = "#E0B898"}); m.sol(SOL_COZ, 2.7, "#FFE4B8");
  auto br = mat("#FFF6EA", {.rug = .35, .esp = .6}), pa = mat("#FF9CC0", {.rug = .85}), aco = mat("#D0D8E4", {.rug = .25, .met = .7}), az = mat("#8AD8E8", {.rug = .3, .esp = .6}), ou = mat("#E8B040", {.rug = .3, .met = .6});
  m.chapa(-9, -9, 9, 1.7, 0, mtex("paver", {.5, .5}, {.alt = "paver", .fb = .4, .rug = .4, .esp = .5, .tinta = "#C8E4EC", .mul = 1.25})); m.caixa({18, .2, 9}, {0, 1.80, 4.5}, pa, {.bis = 0}); m.caixa({18, .05, 1.35}, {0, 1.68, .68}, az, {.bis = 0}); for (int i = -8; i <= 8; i++) m.caixa({.02, .02, 1.33}, {i * .42, 1.645, .68}, br, {.bis = 0}); for (double z : {.45, .90}) m.caixa({18, .02, .02}, {0, 1.645, z}, br, {.bis = 0}); m.caixa({18, .10, .10}, {0, 1.66, 1.38}, br, {.bis = .02, .eixo = 0});
  m.contorna(m.torno({{.16, 0}, {.10, .10}, {.09, .55}, {.16, .72}, {.40, .84}, {.46, .95}, {.42, .95}, {.30, .86}, {.001, .84}}, {-.55, 1.20, 0}, br, {.n = 36}), 2.4); m.tubo({{-.55, 1.60, .94}, {-.55, 1.60, 1.16}, {-.55, 1.50, 1.22}, {-.55, 1.38, 1.20}, {-.55, 1.36, 1.12}}, .032, aco, {.n = 14}); for (double s : {-1., 1.}) m.torno({{.04, 0}, {.04, .05}, {.06, .07}, {.001, .09}}, {-.55 + s * .16, 1.56, .95}, ou, {.n = 16});
  m.contorna(m.torno({{.17, 0}, {.15, .14}, {.24, .36}, {.28, .42}, {.27, .46}, {.001, .47}}, {1.05, 1.10, 0}, br, {.n = 32}), 2.4); m.contorna(m.caixa({.62, .26, .46}, {1.05, 1.50, .72}, br, {.bis = .05}), 2.4); m.caixa({.10, .04, .04}, {.86, 1.35, .84}, aco, {.bis = .01});
  moldura(m, {-.55, 1.66, 2.25}, .90, 1.10, .10, 0, {.pronta = mat("#D8F2FA", {.rug = .1, .emi = .35, .esp = 1})}); m.torno({{.05, 0}, {.05, .30}, {.02, .30}}, {.55, 1.50, 1.45}, mat("#58C080", {.rug = .5}), {.n = 16}); frente(m, "verde", {{1.05, 1.50, .55}, {1.12, 1.52, .45}});
  m.cil(.03, 3.2, {-2.9, .9, 3.1}, aco, {.r = {0, PI / 2, 0}, .n = 12}); auto co = mat("#FFE070", {.rug = .8}), co2 = mat("#FFFFFF", {.rug = .8}); for (int i = 0; i < 11; i++) m.cil(.085, 2.7, {-3.6 + i * .15, .9 + .05 * (i % 2), 1.72}, i % 2 ? co : co2, {.n = 14});
  m.luz({.2, -.6, 3.0}, 50, "#FFF0E0", .5);
}
inline double nivel(double q) { return -.10 + .92 * suav((q - 862) / 70); }
/// a mesma cozinha virando piscina
inline void coz_K3(Mundo& m) {
  cozinha(m, {-5, -5, 0}); No* a = m.chapa(-9, -9, 9, 1.62, 0, mat("#38B4E8", {.rug = .10, .met = .1, .esp = 1})); a->move = [](double q) { return lugar({0, 0, nivel(q) + .02 * std::sin(q * .3)}); };
  auto e = mat("#E8FAFF", {.rug = .8}); Sorte r(5); for (int i = 0; i < 26; i++) { double x = r.entre(-3, 3), y = r.entre(-2.2, 1.4), f = r.entre(0, 6); No* o = m.caixa({r.entre(.25, .7), .035, .012}, {0, 0, 0}, e, {.bis = .005}); o->move = [=](double q) { return lugar({x + .12 * std::sin(q * .07 + f), y, nivel(q) + .02 * std::sin(q * .3) + .012}); }; }
  // patinhos de borracha
  auto am = mat("#FFD21E", {.rug = .35, .esp = .7}), la = mat("#FF7A1E", {.rug = .5}), pr = mat("#2A1C28", {.rug = .4}); int k = 0; for (V3 p : {V3(-1.35, -.75, 0), V3(1.55, -.35, 0), V3(.35, -1.05, 0)}) { No* v = m.vazio(); double f = k++ * 2.1; v->move = [=](double q) { return lugar({p.x + .10 * std::sin(q * .06 + f), p.y, nivel(q) + .03 * std::sin(q * .22 + f)}, {.08 * std::sin(q * .2 + f), .08 * std::cos(q * .17 + f), f + .2 * std::sin(q * .05)}); }; m.torno({{.001, -.06}, {.13, -.04}, {.17, .04}, {.12, .12}, {.001, .13}}, {0, 0, .03}, am, {.pai = v, .n = 24}); m.torno({{.001, -.09}, {.08, -.05}, {.095, 0}, {.08, .05}, {.001, .09}}, {.08, 0, .23}, am, {.pai = v, .n = 24}); m.caixa({.08, .07, .03}, {.18, 0, .22}, la, {.bis = .012, .pai = v}); for (double s : {-1., 1.}) m.torno({{.001, -.016}, {.016, 0}, {.001, .016}}, {.145, s * .055, .26}, pr, {.pai = v, .n = 10}); }
}
inline void coz_K2(Mundo& m) { cozinha(m, {-1.95, -.60, .72}); m.luz({.75, -1.0, 3.2}, 60, "#FFE0F0", .2); }
/// sala escura com o quadro de investigacao
inline void sala_mural(Mundo& m) {
  m.ceu("ceu4_noite", {.amb = "#9A84E0", .forca = 1.0, .chao = "#6A4A7C"}); m.sol(SOL_COZ, 1.0, "#C8B8FF"); m.chapa(-9, -9, 9, 1.7, 0, mtex("parquet", {.42, .42}, {.alt = "parquet", .fb = .25, .rug = .4, .esp = .4, .tinta = "#C89AA0", .mul = 1.0})); m.caixa({18, .2, 9}, {0, 1.80, 4.5}, mat("#5A4488", {.rug = .9}), {.bis = 0}); painel(m, -9, 9, 1.70, .95);
  m.contorna(m.caixa({3.3, .06, 2.1}, {0, 1.62, 2.25}, mat("#D89A5A", {.rug = .95}), {.bis = .02}), 3); for (double z : {1.18, 3.32}) m.caixa({3.5, .12, .10}, {0, 1.60, z}, LAMBRI(), {.bis = .02, .eixo = 0}); for (double x : {-1.70, 1.70}) m.caixa({.10, .12, 2.2}, {x, 1.60, 2.25}, LAMBRI(), {.bis = .02});
  m.tubo({{.1, -.1, 6}, {.1, -.1, 4.6}, {.1, -.1, 3.75}}, .015, mat("#2A2030", {.rug = .8}), {.n = 8}); m.torno({{.30, 0}, {.10, .20}, {.05, .28}, {.001, .28}}, {.1, -.1, 3.5}, mat("#2E9A6A", {.rug = .4, .esp = .6}), {.n = 30}); m.torno({{.001, -.07}, {.07, 0}, {.001, .07}}, {.1, -.1, 3.5}, mat("#FFF0B0", {.emi = 6}), {.n = 18}); m.luz({.1, -.4, 3.3}, 120, "#FFE2A0", .15); m.luz({-2.2, -1.2, 1.6}, 30, "#FF6AB0", .4);
  caixote(m, {-1.9, -.5, 0}, {.6, .5, .42}, .2); lampiao(m, {-1.9, -.5, .42}, {}, 1.1);
}
/// a rua com o carro dela de porta-malas aberto
inline void lugar_mala(Mundo& m) {
  lugar_rua(m); carro(m, {0, 2.45, 0}, PI / 2, "#FF5AA0"); auto t = mat("#FF5AA0", {.rug = .22, .met = .15, .esp = .9}), es = mat("#2A1C2E", {.rug = .95}), ta = mat("#5A3A4A", {.rug = .95});
  m.contorna(m.caixa({1.60, .08, .95}, {0, .98, 1.42}, t, {.r = {-.30, 0, 0}, .bis = .04}), 3); m.caixa({1.40, .03, .75}, {0, .92, 1.40}, ta, {.r = {-.30, 0, 0}, .bis = .02}); m.caixa({1.46, .62, .03}, {0, .60, .90}, es, {.bis = 0}); for (double s : {-1., 1.}) m.caixa({.08, .66, .10}, {s * .77, .58, .92}, t, {.bis = .02}); m.caixa({1.62, .08, .10}, {0, .27, .92}, t, {.bis = .02});
}
