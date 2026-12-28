// interior.hpp : salas por dentro. Galeria de museu, molduras, lambri, moveis, porta e bau que abrem.
//   galeria(m);   quadros(m, {{-2.55, 2.55, 1.25, .90, {"ceu4_por", {.10, .50, .32, .66}}}});          // parede de frente para -Y, em y = 4; quadro: x, z, largura, altura, pintura
//   corda(m, {-2.1, -.7, .7, 2.1}, 2.35);   banco(m, {3, .6, 0});                                        // cordao de veludo entre postes
//   auto p = porta(m, {.25, 2.42, 0}, 1.15, 2.25, [](double q) { return -1.4 * suav((q - 60) / 20); });  // quanto a folha gira (radianos) em cada quadro
//   auto b = bau(m, {0, 1.05, 0}, 0, [](double q) { return -1.75 * suav((q - 40) / 15); });              // tampa: negativo abre
#pragma once
#include "joias.hpp"
#include "natureza.hpp"
inline Tinta OURO() { return uma_vez("ouro_m", [] { return mat("#E0A83E", {.rug = .32, .met = .55, .esp = .8}); }); }
inline Tinta OURO2() { return uma_vez("ouro_e", [] { return mat("#B47A24", {.rug = .40, .met = .5, .esp = .7}); }); }
/// madeira nobre de parede e movel: clara e escura
inline Tinta LAMBRI() { return uma_vez("lambri", [] { return mtex("dormente", {.7, .7}, {.alt = "dormente_alt", .rug = .55, .esp = .35, .tinta = "#B86E48", .mul = 1.15}); }); }
inline Tinta LAMBRI2() { return uma_vez("lambri2", [] { return mtex("dormente", {.9, .9}, {.alt = "dormente_alt", .rug = .5, .esp = .4, .tinta = "#9A5638", .mul = 1.05}); }); }
/// marmore liso de coluna e pedestal
inline Tinta MARMORE() { return uma_vez("marm", [] { return mtex("marmore", {.5, .5}, {.rug = .3, .esp = .5}); }); }
/// rodape ou sanca reta de a ate b. pf = {saliencia, altura}; vira = para onde salta
inline No* perfil(Mundo& m, V3 a, V3 b, const vector<V2>& pf, Tinta t, V3 vira = {0, -1, 0}, No* pai = nullptr) { return m.varre(pf, {{a, vira}, {b, vira}}, t, {.pai = pai, .uvm = .5}); }
/// pintura de um quadro: textura, pedaco dela (u0, v0, u1, v1) e tinta que multiplica. Ou uma Tinta pronta em .pronta
struct Pintura { string tex = ""; array<double, 4> uv{0, 0, 1, 1}; string tinta = ""; Tinta pronta = nullptr; };
/// moldura dourada de w x h (medida de dentro), centro em p, virada para -Y
inline No* moldura(Mundo& m, V3 p, double w, double h, double esp = .12, double rot = 0, const Pintura& tela = {}, No* pai = nullptr) {
  No* v = m.vazio(p, pai); v->l = lugar(p, {0, 0, rot}); auto o = OURO(), o2 = OURO2(); for (int s : {-1, 1}) { m.caixa({esp, .09, h + 2 * esp}, {s * (w / 2 + esp / 2), 0, 0}, o, {.bis = .025, .pai = v}); m.caixa({esp * .35, .12, h + .02}, {s * (w / 2 + esp * .18), 0, 0}, o2, {.bis = .012, .pai = v}); m.caixa({esp * .3, .12, h + 2 * esp}, {s * (w / 2 + esp * .88), 0, 0}, o2, {.bis = .012, .pai = v}); }
  for (int s : {-1, 1}) { m.caixa({w + 2 * esp, .09, esp}, {0, 0, s * (h / 2 + esp / 2)}, o, {.bis = .025, .pai = v}); m.caixa({w + .02, .12, esp * .35}, {0, 0, s * (h / 2 + esp * .18)}, o2, {.bis = .012, .pai = v}); m.caixa({w + 2 * esp, .12, esp * .3}, {0, 0, s * (h / 2 + esp * .88)}, o2, {.bis = .012, .pai = v}); }
  vector<V3> C; for (int a : {-1, 1}) for (int b : {-1, 1}) C.push_back({a * (w / 2 + esp / 2), -.04, b * (h / 2 + esp / 2) - .02}); pedras(m, C, vector<double>(4, esp * .62), 1, {.sub = 3, .irr = {.1, .05}, .tinta = o})->pai = v;
  if (tela.pronta || !tela.tex.empty()) { Tinta t = tela.pronta ? tela.pronta : mtex(tela.tex, {1, 1}, {.rug = .5, .esp = .3, .tinta = tela.tinta}); auto& u = tela.uv; m.malha({{-w / 2, -.01, -h / 2}, {w / 2, -.01, -h / 2}, {w / 2, -.01, h / 2}, {-w / 2, -.01, h / 2}}, {{0, 1, 2, 3}}, t, {.pai = v, .uv = {{u[0], u[1]}, {u[2], u[1]}, {u[2], u[3]}, {u[0], u[3]}}}); } return v;
}
/// lambri de madeira com almofadas, de x0 a x1, na parede em y. face = -1: olha para -Y
inline void painel(Mundo& m, double x0, double x1, double y, double h = 1.05, int face = -1, Tinta t = nullptr) {
  if (!t) t = LAMBRI(); auto t2 = LAMBRI2(); double L = x1 - x0, c = (x0 + x1) / 2; int n = max(1, int(std::lround(L / .95))); double w = L / n; m.caixa({L, .06, h}, {c, y + face * .03, h / 2}, t, {.bis = 0, .eixo = 0}); m.caixa({L, .10, .20}, {c, y + face * .05, .10}, t2, {.bis = .02, .eixo = 0}); m.caixa({L, .13, .08}, {c, y + face * .06, h}, t2, {.bis = .025, .eixo = 0});
  for (int i = 0; i < n; i++) m.caixa({w * .74, .05, h * .56}, {x0 + (i + .5) * w, y + face * .065, h * .53}, t2, {.bis = .022, .eixo = 2});
}
struct Quadrinho { double x, z, w, h; Pintura p; };
/// varios quadros na mesma parede
inline void quadros(Mundo& m, const vector<Quadrinho>& L, double y = 3.94) { for (auto& k : L) moldura(m, {k.x, y, k.z}, k.w, k.h, .11, 0, k.p); }
/// sala de museu: piso de taco, papel de parede, lambri, colunas e claraboia. Nao poe ceu nem luz. papel: damasco_az (padrao), damasco, damasco_cl, damasco_no
inline void galeria(Mundo& m, double larg = 14, double fundo = 4, double alt = 5.6, bool noite = false, string papel = "") {
  if (papel.empty()) papel = noite ? "damasco_no" : "damasco_az"; auto fl = mtex("parquet", {.42, .42}, {.alt = "parquet", .fb = .25, .rug = .30, .esp = .5, .tinta = "#F4DCC8", .mul = 1.15}), pr = mtex(papel, {.42, .42}, {.alt = papel, .fb = .3, .rug = .75, .esp = .15, .mul = 1.12}), br = mat("#F4E6D0", {.rug = .7}), mm = MARMORE(), o = OURO(); double x = larg / 2 + 6, L = larg + 12;
  m.chapa(-x, -9, x, fundo, 0, fl); m.caixa({L, .2, alt}, {0, fundo + .1, alt / 2}, pr, {.bis = 0, .eixo = 0}); painel(m, -x, x, fundo); perfil(m, {-x, fundo, alt - .75}, {x, fundo, alt - .75}, {{0, 0}, {.06, .03}, {.10, .12}, {.22, .20}, {.26, .34}, {.42, .46}, {.46, .60}, {0, .62}}, br); for (double z : {1.10, alt - .92}) perfil(m, {-x, fundo, z}, {x, fundo, z}, {{0, 0}, {.05, .02}, {.05, .07}, {0, .09}}, o);
  for (int s : {-1, 1}) { double X = s * 4.4, Y = fundo - .42; m.torno({{.36, 0}, {.36, .14}, {.30, .20}, {.33, .28}, {.25, .38}, {.23, .6}, {.21, alt - 1.4}, {.24, alt - 1.3}, {.22, alt - 1.24}, {.34, alt - 1.0}, {.36, alt - .8}, {.36, alt - .7}}, {X, Y, 0}, mm, {.n = 36}); m.caixa({.86, .86, .12}, {X, Y, .06}, mm, {.bis = .02}); m.caixa({.9, .9, .14}, {X, Y, alt - .72}, o, {.bis = .03}); }
  auto te = mat("#FFF4E0", {.rug = .9}), vd = noite ? mat("#40508E", {.emi = .45}) : mat("#DCEBFF", {.emi = .9}); m.caixa({L, 1.8, .2}, {0, fundo - .8, alt + .05}, te, {.bis = 0}); m.caixa({L, .12, .9}, {0, fundo - 1.68, alt + .40}, te, {.bis = 0}); m.caixa({L, 8, .2}, {0, fundo - 8.9, alt + .45}, te, {.bis = 0}); m.caixa({L, 3.4, .05}, {0, fundo - 3.3, alt + .35}, vd, {.bis = 0}); for (int i = 0; i < 17; i++) m.caixa({.09, 3.4, .12}, {-12 + i * 1.5, fundo - 3.3, alt + .28}, te);
}
/// cordao de veludo entre postes dourados, nos x dados
inline void corda(Mundo& m, const vector<double>& xs, double y, double h = .98) { auto o = OURO(), c = uma_vez("veludo", [] { return mat("#B01E30", {.rug = .8, .esp = .1}); }); for (double x : xs) m.torno({{.17, 0}, {.17, .03}, {.05, .07}, {.03, .12}, {.03, h - .08}, {.05, h - .06}, {.06, h}, {.03, h + .05}, {.001, h + .06}}, {x, y, 0}, o, {.n = 24}); for (size_t i = 1; i < xs.size(); i++) { vector<V3> P; for (double t : faixa(0, 1, 14)) P.push_back({xs[i - 1] + (xs[i] - xs[i - 1]) * t, y, h - .05 - .22 * 4 * t * (1 - t)}); m.tubo(P, .030, c, {.n = 12}); } }
inline void banco(Mundo& m, V3 p, double w = 1.7) { auto t = LAMBRI(); m.caixa({w, .55, .14}, {p.x, p.y, p.z + .46}, uma_vez("veludo2", [] { return mat("#8E2030", {.rug = .85}); }), {.bis = .05}); m.caixa({w + .04, .58, .10}, {p.x, p.y, p.z + .37}, t, {.bis = .02, .eixo = 0}); for (int a : {-1, 1}) for (int b : {-1, 1}) m.caixa({.09, .09, .34}, {p.x + a * (w / 2 - .1), p.y + b * .2, p.z + .17}, t, {.bis = .02}); }
struct Porta { No *raiz, *folha, *macaneta; };
/// porta de madeira com ferragens e batente de pedra. gira(q) = quanto a folha roda, em radianos; lado = 1 dobradica a esquerda, -1 a direita. Para mexer a macaneta: porta(...).macaneta->move
inline Porta porta(Mundo& m, V3 p, double w = 1.15, double h = 2.25, function<double(double)> gira = nullptr, const string& cor = "#8A5A3A", int lado = 1, double rot = 0) {
  No* v = m.vazio(p); v->l = lugar(p, {0, 0, rot}); auto t = mtex("tabuado9", {.7, .7}, {.alt = "tabuado9_alt", .fb = .6, .rug = .7, .tinta = cor, .mul = 2}), f = uma_vez("ferro_p", [] { return mat("#3A3E4C", {.rug = .45, .met = .6}); }), g = uma_vez("marmp", [] { return mtex("marmore", {.6, .6}, {.rug = .6, .tinta = "#D8C4B4"}); }); for (int s : {-1, 1}) m.caixa({.20, .40, h + .2}, {s * (w / 2 + .10), 0, (h + .2) / 2}, g, {.bis = .03, .pai = v}); m.caixa({w + .62, .44, .26}, {0, 0, h + .26}, g, {.bis = .04, .pai = v});
  V3 dob(-lado * w / 2, -.06, 0); No* d = m.vazio(dob, v); if (gira) d->move = [=](double q) { return lugar(dob, {0, 0, -lado * gira(q)}); }; m.caixa({w, .08, h}, {lado * w / 2, 0, h / 2 + .02}, t, {.bis = .015, .pai = d, .eixo = 2}); for (double z : {.35, h * .5, h - .35}) { m.caixa({w * .86, .11, .09}, {lado * w * .46, 0, z}, f, {.bis = .01, .pai = d}); for (int i = 0; i < 5; i++) m.cil(.018, .13, {lado * (.12 + i * w * .19), 0, z}, f, {.r = DEITA, .pai = d, .n = 14}); }
  double X = lado * (w - .14); m.caixa({.15, .13, .26}, {X, 0, h * .46 + .12}, f, {.bis = .015, .pai = d}); No* mc = m.vazio({X, -.09, h * .46 + .18}, d); m.torno({{.02, 0}, {.02, .06}, {.055, .08}, {.06, .12}, {.03, .15}, {.001, .155}}, {}, OURO(), {.r = DEITA, .pai = mc, .n = 20}); m.cil(.022, .14, {X, 0, h * .46 + .05}, mat("#14101A"), {.r = DEITA, .pai = d, .n = 12}); return {v, d, mc};
}
struct Bau { No *raiz, *tampa; };
/// bau de madeira com cintas de latao. abre(q) = giro da tampa em radianos (0 fechada, -1.75 aberta)
inline Bau bau(Mundo& m, V3 p, double rot = 0, function<double(double)> abre = nullptr, double s = 1) {
  No* v = m.vazio(p); v->l = lugar(p, {0, 0, rot}, {s, s, s}); auto t = uma_vez("baum", [] { return mtex("tabuado9", {1, 1}, {.alt = "tabuado9_alt", .fb = .6, .rug = .7, .tinta = "#A8683E", .mul = 1.9}); }), f = uma_vez("ferrob", [] { return mat("#D0A044", {.rug = .4, .met = .55, .esp = .7}); }), i_ = mat("#6E1E34", {.rug = .95}); const double w = 1.35, d = .72, h = .58; const int n = 9;
  for (int k : {-1, 1}) { m.caixa({w, .05, h}, {0, k * d / 2, h / 2}, t, {.pai = v, .eixo = 0}); m.caixa({.05, d, h}, {k * w / 2, 0, h / 2}, t, {.pai = v, .eixo = 1}); } m.caixa({w, d, .04}, {0, 0, .04}, i_, {.pai = v}); m.caixa({w - .08, .02, h}, {0, d / 2 - .04, h / 2}, i_, {.pai = v}); for (int k : {-1, 0, 1}) m.caixa({.09, .02, h}, {k * w * .36, -d / 2 - .03, h / 2}, f, {.bis = .006, .pai = v}); for (int k : {-1, 1}) m.caixa({.07, .07, h}, {k * w / 2, -d / 2, h / 2}, f, {.bis = .012, .pai = v});
  V3 eixo_(0, d / 2, h); No* a = m.vazio(eixo_, v); if (abre) a->move = [=](double q) { return lugar(eixo_, {abre(q), 0, 0}); }; vector<V2> A; for (double g : faixa(0, PI, n)) A.push_back({-d / 2 + std::cos(g) * d / 2, std::sin(g) * .26}); auto T = A; T.push_back({-d, -.02}); T.push_back({0, -.02}); const V3 Y(0, 1, 0); m.varre(T, {{{-w / 2 - .01, 0, 0}, Y}, {{w / 2 + .01, 0, 0}, Y}}, t, {.pai = a});
  for (int k : {-1, 1}) { vector<V3> V; Face F; for (int i = 0; i < n; i++) V.push_back({k * w / 2, A[i].x, A[i].y}), F.push_back(i); m.malha(V, {F}, t, {.pai = a, .uv = A}); } vector<V2> C; for (auto& q : A) C.push_back({q.x, q.y + .012}); for (int i = n - 1; i >= 0; i--) C.push_back({A[i].x, A[i].y - .01}); for (int k : {-1, 0, 1}) m.varre(C, {{{k * w * .36 - .045, 0, 0}, Y}, {{k * w * .36 + .045, 0, 0}, Y}}, f, {.pai = a}); m.caixa({.14, .05, .18}, {0, -d - .03, -.02}, f, {.bis = .012, .pai = a}); return {v, a};
}
/// cama de solteiro, cabeceira em +Y. cor = colcha
inline No* cama(Mundo& m, V3 p, double rot = 0, const string& cor = "#4A78A8") {
  No* v = m.vazio(p); v->l = lugar(p, {0, 0, rot}); auto t = LAMBRI(); m.caixa({1.05, 2, .12}, {0, 0, .36}, t, {.pai = v, .eixo = 1}); m.caixa({1, 1.95, .24}, {0, 0, .52}, mat("#F4EEE6", {.rug = .95}), {.bis = .08, .pai = v}); m.caixa({1.10, 1.35, .30}, {0, -.32, .52}, mtex("lona", {1.2, 1.2}, {.rug = .95, .tinta = cor, .mul = 1.5}), {.bis = .10, .pai = v}); m.caixa({.72, .40, .20}, {0, .72, .70}, mat("#FFFFFF", {.rug = .95}), {.r = {.15, 0, 0}, .bis = .09, .pai = v});
  for (V2 k : {V2{1, 1.15}, V2{-1, .72}}) { double h = k.y; for (int s : {-1, 1}) m.torno({{.04, 0}, {.04, h}, {.06, h + .03}, {.05, h + .09}, {.001, h + .11}}, {s * .52, k.x, 0}, t, {.pai = v, .n = 16}); m.caixa({1, .05, h - .45}, {0, k.x, h * .5 + .18}, t, {.pai = v, .eixo = 0}); } return v;
}
