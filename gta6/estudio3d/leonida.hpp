// leonida.hpp : elenco e cenario da nossa serie (Jason, Lucia, Tomas, praia, avenida, praca), em cima do motor RickClips Style C++ (github.com/paullabs).
#pragma once
#include "historia.hpp"
// ------------------------------------------------------------------ elenco
/// camisa florida aberta sobre regata
inline Roupa florida(Tecido cor, string flor, string regata = "#F6F1EA") {
  return [=](Canvas& c, double, double b, double h, double t, bool costas) {
    tecido(c, b, h, cor); static const double F_[9][3] = {{-.24, .16, 1}, {.23, .20, .9}, {-.27, .46, .9}, {.27, .52, 1}, {-.20, .74, 1.1}, {.21, .80, .9}, {-.33, .92, .8}, {.02, .95, .8}, {.36, .30, .7}};
    for (auto& f : F_) { double x = f[0] + t * .3, y = f[1] * h, r = .040 * f[2]; for (int i = 0; i < 5; i++) { double a = 2 * PI * i / 5 + f[0] * 9; c.drawPath(el(x + r * std::cos(a), y + r * std::sin(a), r * .72, r * .72), F(flor)); } c.drawPath(el(x, y, r * .5, r * .5), F("#FFD23E")); }
    if (costas) return; double x = t * .6; cheio(c, pol({{x - .105, -.06}, {x + .105, -.06}, {x + .085, 1.1 * h}, {x - .085, 1.1 * h}}), F(regata), .020);
    for (double s : {-1., 1.}) cheio(c, pol({{x + s * .095, -.05}, {x + s * .215, .04}, {x + s * .110, .26 * h}}), F(cor[0]), .018);
  };
}
/// regata e calca jeans
inline Roupa regata_jeans(Tecido cor, string jeans = "#3E68A4") {
  return [=](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, cor); barra_baixo(c, b, h, .66, jeans); double x = t * .6; cheio(c, pol({{-b * 1.2, .64 * h}, {b * 1.2, .65 * h}, {b * 1.2, .72 * h}, {-b * 1.2, .71 * h}}), F("#4A2A20"), .012); if (!costas) { cheio(c, ret(x - .04, .635 * h, x + .04, .725 * h, .006), F("#E0B040"), .014); c.drawPath(cur({{x - .15, -.10}, {x - .08, .10 * h}, {x, .15 * h}, {x + .08, .10 * h}, {x + .15, -.10}}), S(.020, cor[3])); c.drawPath(cur({{x - .10, -.06}, {x, .20 * h}, {x + .10, -.06}}), S(.014, "#F2C84A")); c.drawPath(el(x, .20 * h, .022, .022), F("#F2C84A")); } };
}
inline Roupa camiseta(Tecido cor, string listra_) { return [=](Canvas& c, double, double b, double h, double t, bool) { tecido(c, b, h, cor); (void)t; for (double y : {.30, .52}) cheio(c, pol({{-b * 1.2, y * h}, {b * 1.2, y * h}, {b * 1.2, (y + .10) * h}, {-b * 1.2, (y + .10) * h}}), F(listra_), .008); barra_baixo(c, b, h, .80, "#3A4A78"); }; }
inline void elenco_leonida() {
  // topete: mechas espetadas que saem do contorno da cabeca
  HAT()["topete"] = {0, [](Canvas& c, const Pose& p) { double m = limita(p.vira, -.2, .2) * .5; Path q = pol({{-.475, .02}, {-.52, -.16}, {-.47, -.24}, {-.54, -.38}, {-.38, -.40}, {-.38, -.56}, {-.22, -.50}, {-.12, -.66}, {-.01, -.53}, {.14, -.65}, {.20, -.50}, {.38, -.55}, {.38, -.40}, {.53, -.37}, {.47, -.23}, {.52, -.15}, {.475, .02}, {.40, -.10}, {.37 + m, -.24}, {.22 + m, -.20}, {.13 + m, -.30}, {.00 + m, -.19}, {-.10 + m, -.30}, {-.22 + m, -.20}, {-.36 + m, -.25}, {-.40, -.10}});
    cheio(c, q, F(gl({-.3, -.6}, {.3, 0}, {"#7A5238", "#4E3222", "#35211A"}, {0, .45, 1})), ESP); for (V2 a : {V2{-.30, -.40}, V2{-.08, -.47}, V2{.16, -.45}}) c.drawPath(cur({a, {a.x + .03, a.y + .07}, {a.x + .02, a.y + .14}}), S(.016, "#9A7050", .8)); }};
  // cabelo comprido atras da cabeca (o motor desenha "coque" antes do rosto)
  HAT()["coque"] = {0, [](Canvas& c, const Pose& p) { double b = p.vira * .35; Path q = cur({{-.50, -.14}, {-.36, -.47}, {0, -.60}, {.36, -.47}, {.50, -.14}, {.55 - b, .22}, {.60 - b, .58}, {.47 - b, .72}, {.30 - b, .60}, {0, .52}, {-.30 - b, .60}, {-.47 - b, .72}, {-.60 - b, .58}, {-.55 - b, .22}}, true, 1); cheio(c, q, F(gl({-.5, -.4}, {.5, .5}, {"#6E3E30", "#43241E", "#2C1716"}, {0, .5, 1})), ESP); for (double s : {-1., 1.}) c.drawPath(cur({{s * .50 - b * .5, .14}, {s * .54 - b, .36}, {s * .47 - b, .60}}), S(.016, "#8A5444", .8)); }};
  EL()["jason"] = Personagem(personagem("vinc")).usa("topete").cabelo("#4E3222", "#35211A").veste(florida({"#3CC8C0", "#149E9C", "#0E7C80", "#0A5258"}, "#FFF4E4")).corpo(.265, .345, .98, .12); { auto& j = EL()["jason"]; j.bigCor = ""; j.topo = -.27; j.calca = "#4A4458"; j.caby = .55; j.cabr = .075; }
  EL()["lucia"] = Personagem(personagem("moderna")).usa("coque").cabelo("#43241E", "#2C1716").veste(regata_jeans({"#FF6A5E", "#E2323A", "#BC222E", "#7E121E"})).corpo(.225, .305, .96, .11); { auto& l = EL()["lucia"]; l.sino = false; l.topo = -.25; l.calca = "#3E68A4"; l.manga = "#E2323A"; l.caby = .55; l.cabr = .075; }
  EL()["tomas"] = Personagem(personagem("vinc")).usa("topete").cabelo("#43241E", "#2C1716").veste(camiseta({"#FFE070", "#F8C02C", "#D09A18", "#8A620A"}, "#F2603A")).corpo(.25, .32, .74, .11); { auto& t = EL()["tomas"]; t.bigCor = ""; t.topo = -.27; t.calca = "#3A4A78"; t.caby = .55; t.cabr = .075; }
}
// ------------------------------------------------------------------ cenario
/// palmeira: tronco curvo com aneis e folhas de laminas soltas
inline void palmeira(Mundo& m, V3 p, double h = 5, int seed = 1, double pende = .5) {
  Sorte r(uint64_t(seed) + 40); static const Tinta casca = mtex("casca", {1.2, 1.2}, {.rug = .9, .tinta = "#C89A70", .mul = 1.5}), coco = mat("#6A4426", {.rug = .7}); static const vector<Tinta> verde{mat("#3E9A4A", {.rug = .6, .esp = .3}), mat("#5CB848", {.rug = .6, .esp = .3}), mat("#2C7E48", {.rug = .6, .esp = .3})};
  double az = r.entre(0, 6.28); auto T = [&](double u) { return V3(p.x + std::cos(az) * pende * u * u, p.y + std::sin(az) * pende * u * u, p.z + h * u); }; for (int i = 0; i < 12; i++) { double u0 = i / 12., u1 = (i + 1) / 12.; m.tubo({T(u0), T((u0 + u1) / 2), T(u1)}, (.15 - .06 * u0) * (i % 2 ? 1.08 : 1) * h / 5, casca, {.n = 10}); }
  V3 C = T(1); for (int i = 0; i < 4; i++) m.torno({{.001, -.11}, {.10, -.05}, {.11, .02}, {.001, .11}}, C + V3(.15 * std::cos(i * 1.6), .15 * std::sin(i * 1.6), -.12), coco, {.n = 12});
  int nf = 11; for (int f = 0; f < nf; f++) {
    double a = 2 * PI * f / nf + r.entre(-.2, .2), L = h * r.entre(.40, .52), cai_ = r.entre(.55, 1.1), sobe_ = r.entre(.25, .60); V3 d(std::cos(a), std::sin(a), 0), l(-std::sin(a), std::cos(a), 0); auto E_ = [&](double u) { return d * (L * u) + V3(0, 0, L * (sobe_ * u - cai_ * u * u)); }; vector<V3> V; vector<Face> F_; int n = 20;
    for (int i = 1; i < n; i++) { double u = double(i) / n, w = L * .30 * std::pow(std::sin(PI * min(1., u * .92 + .06)), .7); V3 b0 = E_(u - .022), b1 = E_(u + .022); for (double s : {-1., 1.}) { V3 pt = E_(min(1.05, u + .09)) + l * (s * w) + V3(0, 0, -w * .45); int k = int(V.size()); V.push_back(b0); V.push_back(b1); V.push_back(pt); F_.push_back({k, k + 1, k + 2}); F_.push_back({k + 2, k + 1, k}); } }
    No* v = m.malha(V, F_, verde[f % 3], {.liso = 0}); v->l = lugar(C); double fa = r.entre(0, 6); v->move = [C, fa, a](double q) { double k = .035 * std::sin(q * .06 + fa) + .015 * std::sin(q * .15 + fa * 2); return lugar(C, {k * std::sin(a), -k * std::cos(a), k * .5}); };
  }
}
/// carro esportivo. anda para +x antes do giro
inline No* carro(Mundo& m, V3 p, double rot = 0, const string& cor = "#E2323A", No* pai = nullptr) {
  No* v = m.vazio(p, pai); v->l = lugar(p, {0, 0, rot}); auto t = mat(cor, {.rug = .22, .met = .15, .esp = .9}), vd = mat("#1C2C48", {.rug = .08, .met = .2, .esp = 1}), pn = mat("#1E1B22", {.rug = .8}), ar = mat("#D8DEE8", {.rug = .25, .met = .7}), fa = mat("#FFF4D0", {.emi = 2.2}), la = mat("#FF3A2A", {.emi = 1.6}), pr = mat("#26222A", {.rug = .6});
  m.contorna(m.prisma({{-2.10, .32}, {2.05, .30}, {2.15, .52}, {2.0, .72}, {.95, .84}, {-1.25, .88}, {-2.08, .86}, {-2.18, .60}}, 1.72, {0, 0, 0}, t, {.bis = .05, .pai = v}), 3.5); m.contorna(m.prisma({{.95, .82}, {.20, 1.22}, {-.85, 1.24}, {-1.55, .86}}, 1.44, {0, 0, 0}, vd, {.bis = .04, .pai = v}), 3); m.prisma({{.16, 1.20}, {.10, 1.27}, {-.80, 1.29}, {-.90, 1.22}}, 1.40, {0, 0, 0}, t, {.bis = .03, .pai = v}); m.caixa({4.1, 1.76, .10}, {0, 0, .32}, pr, {.bis = .02, .pai = v});
  for (double x : {-1.32, 1.30}) for (double y : {-.80, .80}) { m.cil(.35, .26, {x, y, .35}, pn, {.r = {PI / 2, 0, 0}, .pai = v, .n = 28}); m.cil(.21, .28, {x, y, .35}, ar, {.r = {PI / 2, 0, 0}, .pai = v, .n = 10}); }
  for (double y : {-.62, .62}) { m.caixa({.08, .34, .12}, {2.08, y, .60}, fa, {.pai = v}); m.caixa({.08, .40, .10}, {-2.15, y, .70}, la, {.pai = v}); } return v;
}
/// banco de praca, encosto para o fundo (+y)
inline void banco_praca(Mundo& m, V3 p, double w = 2.2) { auto md = TB("#E0A868", 1.7); auto fe = FER(); for (double y : {-.20, -.02, .16}) m.contorna(m.caixa({w, .15, .06}, p + V3(0, y, .44), md, {.bis = .015, .eixo = 0}), 2.6); for (double z : {.66, .84}) m.contorna(m.caixa({w, .05, .14}, p + V3(0, .30, z), md, {.r = {-.12, 0, 0}, .bis = .015, .eixo = 0}), 2.6); for (double s : {-1., 1.}) { double x = s * (w / 2 - .22); m.caixa({.07, .52, .07}, p + V3(x, 0, .39), fe); for (double y : {-.20, .22}) m.caixa({.07, .07, .40}, p + V3(x, y, .20), fe); m.caixa({.07, .06, .60}, p + V3(x, .30, .66), fe, {.r = {-.12, 0, 0}}); } }
inline Tinta AREIA() { return chao4({"#D8A868", "#EBC688", "#F6DCA6", "#FFF0CC"}, {.racha = 0}); }
inline Tinta CALCADA(const string& t = "#E8D8D0", double mul = 1.25) { return mtex("paver", {.42, .42}, {.alt = "paver", .fb = .5, .rug = .8, .tinta = t, .mul = mul}); }
/// mar com ondas que andam; y0 = beira
inline void mar(Mundo& m, double y0, const string& cor = "#1E8CB4", const string& espuma = "#FFFFFF") { m.chapa(-900, y0, 900, 1200, .02, mat(cor, {.rug = .16, .met = .1, .esp = .9})); auto e = mat(espuma, {.rug = .8}); Sorte r(12); for (int k = 0; k < 26; k++) { double y = y0 + .3 + k * k * .11, x = k ? r.entre(-22, 22) : 0, L = k ? r.entre(3, 11) : 80, fa = r.entre(0, 6), w = .05 + .012 * k; vector<V3> V; vector<Face> F_; int n = k ? 14 : 90; for (int i = 0; i <= n; i++) { double u = double(i) / n, a = w * (k ? std::sin(PI * u) : 1.6), yy = .22 * std::sin(u * L * .9 + fa); V.push_back({(u - .5) * L, yy - a, 0}); V.push_back({(u - .5) * L, yy + a, 0}); if (i) { int b = 2 * i; F_.push_back({b - 2, b, b + 1, b - 1}); } } No* v = m.malha(V, F_, e, {.liso = 0}); v->l = lugar({x, y, .04}); v->move = [=](double q) { return lugar({x + .25 * std::sin(q * .03 + fa), y - .35 * std::sin(q * .045 + fa), .04}); }; } }
/// fileira de predios em tom pastel. brota: quadro em que comecam a subir (muito negativo = ja estao la)
inline void orla(Mundo& m, double x0, double x1, double y, int seed, double alt = 24, double brota = -1e9, int n = 9) { static const vector<string> C{"#FFC8B4", "#FFE2A8", "#B8E8DC", "#F8B4C8", "#C8D4FF", "#FFF0DC"}; Sorte r(uint64_t(seed) + 5); for (int i = 0; i < n; i++) { double x = x0 + (x1 - x0) * (i + .5) / n, h = alt * r.entre(.45, 1.25); predio(m, {x, y + r.entre(-5, 5), 0}, (x1 - x0) / n * r.entre(.62, .90), 9, h, "arranha", C[size_t(i * 5 + seed) % C.size()], i % 4 == 1 ? 1 : i % 4 == 3 ? 4 : 0, brota > -1e8 ? brota + r.entre(0, 14) : -1e9); } }
