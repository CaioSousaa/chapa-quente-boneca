// industria.hpp : palacio de ferro e vidro, guincho de Otis, palco, barril, predio, rua. Tudo recebe o Mundo na frente.
//   palacio(m);  palco3(m);                                            // salao de feira e o palco
//   elevador3(m, altura, mola, corta);                                 // altura(q) do piso, mola(q) 0..1 aberta, quadro em que a corda parte
//   barril(m, {1, 0, 0});   predio(m, {0, 34, 0}, 13, 13, 62, "arranha", "#FFE4C0", 1, 1004);   // o ultimo e o quadro em que ele brota do chao
#pragma once
#include "mundo.hpp"
#include "natureza.hpp"
#include "verde.hpp"
#include "joias.hpp"
// ------------------------------------------------------------------ tintas da casa
inline Tinta FE() { return mat("#DCE6EE", {.rug = .5, .met = .05, .esp = .5}); }                       // ferro pintado de claro
inline Tinta FD() { return mat("#E4B44A", {.rug = .35, .met = .5, .esp = .7}); }                       // latao
inline Tinta FER() { return mat("#5E6678", {.rug = .4, .met = .6, .esp = .7}); }                      // ferro escuro
inline Tinta MD() { return mtex("dormente", {.7, .7}, {.alt = "dormente_alt", .rug = .6, .esp = .35, .tinta = "#C4956E", .mul = 1.45}); }   // madeira de viga
inline Tinta MC() { return mtex("dormente", {.7, .7}, {.alt = "dormente_alt", .rug = .6, .esp = .35, .tinta = "#F0C48E", .mul = 1.75}); }   // viga clara
inline Tinta TB(const string& t = "#C89A78", double mul = 1.5) { return mtex("tabuado9", {.45, .45}, {.alt = "tabuado9_alt", .fb = .5, .rug = .7, .tinta = t, .mul = mul}); }   // tabuado
inline Tinta LONA(const string& t, double esc = 1, double mul = 1.7) { return mtex("lona", {esc, esc}, {.rug = .9, .tinta = t, .mul = mul}); }
/// peca com contorno: o contorno encosta nela e escurece a madeira ou o pano por inteiro. Esta e a cor que o filme aprovado tem
inline Tinta sombria(const Tinta& t, double f = .55) { auto n = std::make_shared<Material>(*t); n->tinta = n->tinta * (F3(1, 1, 1) * float(1 - f) + F3(.16, .075, .085) * float(f)); return n; }
// guincho: cor por funcao. Corda dourada, mola turquesa, gancho laranja, trilho azul com dente amarelo
inline Tinta AZ() { return tinta3("#2C4478", .40, .15); }
inline Tinta AM() { return tinta3("#FFC62E", .38, .1); }
inline Tinta TQM() { return tinta3("#12B8C4", .32, .1, .7); }
inline Tinta LA() { return tinta3("#FF5A24", .36, 0, .6); }
inline Tinta LT() { return tinta3("#F0B43C", .26, .7, .8); }
inline Tinta FE3() { return tinta3("#46527A", .42, .25); }
// ------------------------------------------------------------------ salao
/// salao de ferro e vidro, com galerias e arcos. Ja poe ceu, sol e luz
inline void palacio(Mundo& m, double fundo = 24, double larg = 11, double alt = 9) {
  auto fe = FE(), fd = mat("#9FB6CC", {.rug = .45, .met = .2, .esp = .5}), vi = mat("#8CC4EA", {.emi = .80, .cor_emi = "#8CC6F0", .some = true}), gal = TB("#A8B4C8"); double cm = fundo + 18, cy = (fundo - 18) / 2;
  m.malha({{-18, -18, 0}, {18, -18, 0}, {18, fundo, 0}, {-18, fundo, 0}}, {{0, 1, 2, 3}}, mtex("paver", {.35, .35}, {.alt = "paver", .fb = .25, .rug = .55, .esp = .4, .tinta = "#C9D2E4", .mul = 1.5}), {.uv = {{-18, -16}, {-18, 16}, {fundo, 16}, {fundo, -16}}}); auto ys = passos(-14, fundo + .1, 4);
  for (int s : {-1, 1}) {
    for (double y : ys) { m.torno({{.34, 0}, {.34, .25}, {.24, .35}, {.17, .5}, {.15, alt - .9}, {.20, alt - .8}, {.17, alt - .7}, {.34, alt - .25}, {.34, alt}}, {s * larg, y, 0}, fe, {.n = 20}); for (double z : {1.4, alt - 1}) m.torno({{.19, -.05}, {.24, 0}, {.19, .05}}, {s * larg, y, z}, fd, {.n = 20}); }
    m.caixa({4.2, cm, .22}, {s * (larg + 2), cy, 4.6}, gal, {.bis = 0, .eixo = 1}); m.caixa({.18, cm, .5}, {s * (larg - .08), cy, 4.55}, fe, {.bis = .03, .eixo = 1}); m.caixa({.08, cm, .09}, {s * (larg - .20), cy, 4.70}, fd, {.bis = .02, .eixo = 1}); m.caixa({.10, cm, .10}, {s * (larg - .05), cy, 5.75}, fd, {.bis = .03, .eixo = 1});
    vector<pair<V3, V3>> bal, mon; for (double y : passos(-17.8, fundo, .35)) bal.push_back({{.05, .05, .95}, {s * (larg - .05), y, 5.2}}); m.juntas(bal, fe); m.caixa({.1, cm, alt}, {s * (larg + 4.2), cy, alt / 2}, vi, {.bis = 0});
    for (double y : passos(-18, fundo, 1.33)) mon.push_back({{.12, .12, alt}, {s * (larg + 4.1), y, alt / 2}}); for (double z : {1.6, 3.2, 6.4, 8.0}) mon.push_back({{.12, cm, .12}, {s * (larg + 4.1), cy, z}}); m.juntas(mon, fe); m.caixa({.3, cm, .35}, {s * larg, cy, alt + .1}, fe, {.bis = .04, .eixo = 1});
  }
  const int n = 22; vector<V2> A; for (double a : faixa(0, PI, n)) A.push_back({larg * std::cos(a), alt + .25 + larg * .86 * std::sin(a)}); auto arco = [&](double y, double k, double kx = 1) { vector<V3> P; for (auto& q : A) P.push_back({q.x * k * kx, y, alt + .25 + (q.y - alt - .25) * k}); return P; };
  for (double y : ys) { m.tubo(arco(y, 1), .13, fe, {.n = 10}); m.tubo(arco(y, .93), .05, fd, {.n = 8}); } for (int i = 2; i < n - 2; i += 2) m.caixa({.10, cm, .10}, {A[i].x, cy, A[i].y}, fe, {.bis = 0, .eixo = 1});
  { vector<V3> V; vector<Face> F; for (double y : {-18., fundo}) for (auto& q : A) V.push_back({q.x * 1.02, y, q.y + .12}); for (int i = 0; i < n - 1; i++) F.push_back({i, i + 1, n + i + 1, n + i}); m.malha(V, F, vi); }
  for (double fim : {fundo, -18.}) {
    double f = fim + (fim > 0 ? .2 : -.2); vector<V3> V; for (auto& q : A) V.push_back({q.x * 1.3, f, q.y}); V.push_back({-larg * 1.6, f, 0}); V.push_back({larg * 1.6, f, 0}); Face g; for (int i = 0; i < int(V.size()); i++) g.push_back(i); m.malha(V, {g}, vi); for (double r : {.35, .65, .98}) m.tubo(arco(fim, r), .10, fe, {.n = 8});
    for (double a : faixa(0, PI, 9)) m.caixa({larg * .98, .12, .10}, {larg * .49 * std::cos(a), fim, alt + .25 + larg * .42 * std::sin(a)}, fe, {.r = {0, -a, 0}, .bis = 0}); vector<pair<V3, V3>> mf; for (double x : passos(-12, 12.1, 1.5)) mf.push_back({{.12, .12, alt}, {x, fim, alt / 2}}); for (double z : {2., 4.6, 7., 9.1}) mf.push_back({{24, .12, .12}, {0, fim, z}}); m.juntas(mf, fe);
  }
  Tinta ban[3]; const char* cb[3] = {"#7FA6D0", "#EEF2F8", "#A8BEDC"}; for (int i = 0; i < 3; i++) ban[i] = LONA(cb[i], .8, 1.6); for (size_t i = 0; i + 2 < ys.size(); i++) for (int s : {-1, 1}) m.caixa({.04, 1, 2.2}, {s * (larg - .35), ys[i + 2] + 2, 7.2}, ban[i % 3], {.bis = .01});
  m.ceu("ceu4_dia", {.amb = "#93A8F4", .forca = .95, .chao = "#C8A08A"}); m.sol({.42, .62, -.70}, 4.3, "#FFE6BE", 1.2); m.luz({0, -4, 8}, 260, "#FFF2DC", 1.2);
}
/// trilho com dentes de serra virados para dentro (s = lado para onde aponta)
inline No* dentes(Mundo& m, double x, int s, double z0, double z1, Tinta t, No* pai = nullptr, double passo = .24, double y = 0) {
  vector<V3> V; vector<Face> F; vector<V2> uv; int k = int((z1 - z0) / passo); for (int i = 0; i < k; i++) { double z = z0 + i * passo; int n = int(V.size()); for (double yy : {y - .09, y + .09}) for (V2 p : {V2{x, z}, V2{x + s * .13, z + passo * .06}, V2{x + s * .13, z + passo * .20}, V2{x, z + passo}}) V.push_back({p.x, yy, p.y}); for (Face f : {Face{0, 1, 2, 3}, Face{4, 7, 6, 5}, Face{0, 4, 5, 1}, Face{1, 5, 6, 2}, Face{2, 6, 7, 3}}) { for (int& q : f) { q += n; uv.push_back({V[q].x + V[q].y, V[q].z}); } F.push_back(f); } }
  return m.malha(V, F, t, {.pai = pai, .uv = uv});
}
/// barril de madeira com quatro arcos; s = tamanho
inline No* barril(Mundo& m, V3 p, No* pai = nullptr, double s = 1) { No* v = m.vazio(p, pai); v->l = lugar(p, {}, {s, s, s}); static const Tinta t = mtex("tabuado9", {1.4, 1.4}, {.alt = "tabuado9_alt", .fb = .6, .rug = .7, .tinta = "#C8804A", .mul = 1.8}), a = FER(); m.torno({{.001, 0}, {.20, 0}, {.255, .18}, {.27, .34}, {.255, .50}, {.20, .68}, {.19, .66}, {.001, .65}}, {}, t, {.pai = v, .n = 26}); for (V2 q : {V2{.232, .10}, V2{.262, .24}, V2{.262, .46}, V2{.232, .58}}) m.torno({{q.x, q.y - .025}, {q.x + .012, q.y - .025}, {q.x + .012, q.y + .025}, {q.x, q.y + .025}}, {}, a, {.pai = v, .n = 26}); return v; }
// ------------------------------------------------------------------ cidade
/// predio de w x d x h metros. topo: 0 liso, 1 escalonado com agulha, 2 caixa d'agua, 3 piramide, 4 dois blocos. q0: quadro em que ele brota do chao com mola
inline No* predio(Mundo& m, V3 p, double w, double d, double h, const string& tex = "arranha", const string& tinta = "", int topo = 0, double q0 = -1e9, No* pai = nullptr) {
  static map<string, pair<Tinta, Tinta>> g; auto& t = g[tex + tinta]; if (!t.first) t = {mtex(tex, {.085, .085}, {.alt = tex, .fb = .05, .rug = .6, .esp = .4, .tinta = tinta, .mul = 1.1}), mat(tinta.empty() ? "#F0DCC0" : tinta, {.rug = .7})}; static const Tinta zin = mat("#8FB8C0", {.rug = .4, .met = .4}), cxa = TB("#A8704A"), pe = FE(); No* v = m.vazio(p, pai);
  vector<V3> W{{w, d, h}}; if (topo == 1) W = {{w, d, h * .62}, {w * .74, d * .74, h * .26}, {w * .48, d * .48, h * .12}}; if (topo == 4) W = {{w, d, h * .8}, {w * .7, d * .7, h * .2}}; double z = 0; for (auto& b : W) { m.caixa(b, {0, 0, z + b.z / 2}, t.first, {.bis = 0, .pai = v, .eixo = 0}); z += b.z; m.caixa({b.x + .5, b.y + .5, .5}, {0, 0, z}, t.second, {.bis = .08, .pai = v}); }
  if (topo == 1) m.torno({{w * .16, 0}, {w * .10, 2.2}, {.12, 5}, {.001, 9}}, {0, 0, z}, zin, {.pai = v, .n = 12}); if (topo == 2) { m.torno({{1.1, 0}, {1.1, 2.2}, {1.25, 2.2}, {.001, 3.4}}, {w * .1, 0, z + 1.1}, cxa, {.pai = v, .n = 18}); for (int a : {-1, 1}) for (int b : {-1, 1}) m.caixa({.14, .14, 1.3}, {w * .1 + a * .7, b * .7, z + .6}, pe, {.pai = v}); }
  if (topo == 3) m.malha({{-w / 2, -d / 2, z}, {w / 2, -d / 2, z}, {w / 2, d / 2, z}, {-w / 2, d / 2, z}, {0, 0, z + w * .8}}, {{0, 1, 4}, {1, 2, 4}, {2, 3, 4}, {3, 0, 4}}, zin, {.pai = v});
  if (q0 > -1e8) { double T = z + 12; v->move = [=](double q) { double t = q - q0, k = t < 0 ? 1 : t >= 34 ? 0 : std::exp(-t * .17) * std::cos(t * .21) * .985; return lugar({p.x, p.y, p.z - T * k}); }; } return v;
}
/// poste de rua com lampada
inline void poste(Mundo& m, V3 p, double h = 3.6) { static const Tinta t = mat("#2E3A44", {.rug = .5, .met = .4}), l = mat("#FFF2C8", {.emi = .6}); m.torno({{.17, 0}, {.17, .15}, {.09, .35}, {.055, .6}, {.045, h * .9}, {.09, h * .92}, {.05, h * .95}}, p, t, {.n = 16}); m.torno({{.06, 0}, {.20, .42}, {.05, .55}, {.01, .7}}, {p.x, p.y, p.z + h * .95}, l, {.n = 6}); }
// ------------------------------------------------------------------ guincho
/// muitos dentes ou ganchos numa malha so: contorno P (x, z), espessura e em y, um em cada centro
inline No* prismas(Mundo& m, const vector<V2>& P, double e, const vector<V3>& C, Tinta t, Ajuste o = {}) { vector<V3> V; vector<Face> F; int n = int(P.size()); auto T = Mundo::triangula(P); for (auto& c : C) { int b = int(V.size()); for (int k = 0; k < 2; k++) for (auto& q : P) V.push_back(c + V3(q.x, k ? e / 2 : -e / 2, q.y)); for (auto& f : T) { F.push_back({b + f[0], b + f[1], b + f[2]}); F.push_back({b + n + f[2], b + n + f[1], b + n + f[0]}); } for (int i = 0; i < n; i++) { int j = (i + 1) % n; F.push_back({b + i, b + n + i, b + n + j, b + j}); } } return m.malha(V, F, t, o); }
/// elevador de Otis para ser visto de todo lado. zf(q) = altura do piso; af(q) = mola aberta 0..1; corta = quadro em que a corda parte
inline No* elevador3(Mundo& m, function<double(double)> zf, function<double(double)> af, double corta = 9999, double altura = 11.4, double X = 1.55, double zc = 9.62, double tomba = 1) {
  auto md = MC(), az = AZ(), am = AM(), tq = TQM(), la = LA(), lt = LT(), fe = FE3(); const V3 DE{0, PI / 2, 0}, DP{PI / 2, 0, 0}; auto ms = sombria(md); ms->tinta = ms->tinta * F3(.95, .87, 1.07);
  for (int s : {-1, 1}) {
    m.caixa({.24, .34, altura}, {s * (X + .20), 0, altura / 2}, md, {.bis = .03, .eixo = 2}); m.contorna(m.caixa({.12, .26, altura - .6}, {s * (X + .03), 0, altura / 2}, az, {.bis = .01}), 3.4); vector<V3> C; for (int i = 0; i < int((altura - 1.4) / .30); i++) C.push_back({s * (X - .02), 0, .55 + i * .30}); m.contorna(prismas(m, {{0, 0}, {-s * .20, .07}, {-s * .20, .21}, {0, .27}}, .24, C, am), 3.2);
    for (int y : {-1, 1}) m.caixa({.15, .15, 3.4}, {s * (X + .20), y * .85, 1.45}, md, {.r = {y * .52, 0, 0}, .eixo = 2}); m.caixa({.5, 2.6, .14}, {s * (X + .20), 0, .07}, md, {.eixo = 1});
  }
  double tp = altura - .72; m.contorna(m.caixa({4, .40, .36}, {0, 0, altura}, ms, {.bis = .04, .eixo = 0}), 3.4); m.contorna(m.torno({{.10, -.11}, {.44, -.11}, {.36, -.035}, {.36, .035}, {.44, .11}, {.10, .11}}, {0, .36, tp}, lt, {.r = DE, .n = 44}), 4.4); for (int k : {-1, 1}) m.contorna(m.caixa({.05, .20, .80}, {k * .16, .36, altura - .48}, fe), 3); m.contorna(m.cil(.07, .44, {0, .36, tp}, fe, {.r = DE, .n = 18}), 3); for (double a : {0., 1.05, 2.09}) m.caixa({.10, .10, .62}, {0, .36, tp}, lt, {.r = {a, 0, 0}});
  // passarela do ajudante
  m.caixa({2.7, 1.5, .13}, {2.45, .10, 8.62}, TB("#E8C294", 1.7), {.bis = .01, .eixo = 0}); for (double y : {-.52, .72}) m.caixa({.16, .16, 8.6}, {3.6, y, 4.3}, md, {.eixo = 2}); for (double z : passos(.5, 8.6, .42)) m.caixa({.08, 1.1, .07}, {3.72, .10, z}, md); m.caixa({1.9, .07, .09}, {2.8, .80, 9.62}, md, {.eixo = 0}); for (double x : {1.95, 2.8, 3.65}) m.caixa({.08, .08, 1.05}, {x, .80, 9.12}, md);
  No* v = m.vazio(); v->move = [zf](double q) { return lugar({0, 0, zf(q)}); }; m.contorna(m.caixa({2.75, 2, .16}, {0, 0, -.08}, sombria(TB("#F0C890", 1.8)), {.bis = .015, .pai = v, .eixo = 0}), 3.4); for (double y : {-.88, 0., .88}) m.caixa({2.8, .15, .17}, {0, y, -.23}, md, {.pai = v, .eixo = 0});
  for (int s : {-1, 1}) { m.caixa({.14, .22, 2.82}, {s * 1.25, 0, 1.33}, md, {.bis = .02, .pai = v, .eixo = 2}); m.caixa({.09, .11, .80}, {s * .98, 0, 2.38}, fe, {.r = {0, s * .8, 0}, .bis = .01, .pai = v}); for (double z : {2.60, .12}) m.caixa({.22, .38, .18}, {s * 1.33, 0, z}, fe, {.bis = .02, .pai = v}); }
  m.contorna(m.caixa({2.66, .28, .22}, {0, 0, 2.74}, ms, {.bis = .03, .pai = v, .eixo = 0}), 3.4); auto ax = [af](double q) { return min(af(q), 1.2); }; No* c = m.vazio({}, v); c->move = [ax](double q) { return lugar({0, 0, 3.14 - .20 * ax(q)}); }; m.contorna(m.torno({{.10, -.045}, {.16, -.045}, {.16, .045}, {.10, .045}, {.10, -.045}}, {0, 0, .24}, fe, {.r = DP, .pai = c, .n = 26}), 4); m.contorna(m.caixa({.32, .36, .18}, {0, 0, 0}, fe, {.bis = .02, .pai = c}), 4);
  for (int s : {-1, 1}) {   // mola de laminas: a corda puxa o meio e curva; sem corda ela abre e empurra o gancho
    No* b = m.vazio({}, c); b->move = [s, af](double q) { return lugar({s * .10, 0, 0}, {0, s * (.30 - .38 * af(q)), 0}); }; vector<V3> LV; vector<Face> LF; for (V2 k : {V2{1.14, 0}, V2{.88, .072}, V2{.60, .144}}) for (int j = 0; j < 9; j++) { double t = j / 8.; V3 c(s * k.x * t, 0, k.y + .10 * std::sin(PI * t) - .04 * t); int n = int(LV.size()); for (V2 q : {V2{-.14, -.032}, V2{.14, -.032}, V2{.14, .032}, V2{-.14, .032}}) LV.push_back(c + V3(0, q.x, q.y)); if (j) for (int i = 0; i < 4; i++) LF.push_back({n - 4 + i, n - 4 + (i + 1) % 4, n + (i + 1) % 4, n + i}); } m.contorna(m.malha(LV, LF, tq, {.pai = b}), 4.4);
    No* g = m.vazio({}, v); g->move = [s, af](double q) { return lugar({s * (1.13 + .20 * min(af(q), 1.1)), 0, 2.96}); }; vector<V2> P; for (V2 a : {V2{-.22, -.08}, V2{.06, -.13}, V2{.24, .07}, V2{.19, .14}, V2{-.22, .08}}) P.push_back({s * a.x, a.y}); m.contorna(m.prisma(P, .22, {}, la, {.pai = g}), 4.6); m.contorna(m.cil(.045, .30, {-s * .13, 0, 0}, lt, {.r = DP, .pai = g, .n = 18}), 3.4);
  }
  caixote(m, {-.86, .62, 0}, {.62, .55, .55}, .12, v); caixote(m, {-.82, .62, .55}, {.44, .40, .36}, -.2, v); barril(m, {.90, .58, 0}, v, .95);   // carga no fundo, longe do Otis
  // corda: pela roldana, ate o tambor no chao la atras. Cortada, a ponta de baixo tomba e a de cima chicoteia
  auto olho = [zf, ax](double q) { return zf(q) + 3.12 - .20 * ax(q) + .34; }; m.corda([=](double q) { vector<V3> P; for (double z : faixa(olho(q), tp, 30)) P.push_back({0, 0, z}); return P; }, .060, "#F2B63A", [corta](double q) { return q < corta; });
  if (corta < 9999) {
    auto dep = [corta](double q) { return q >= corta; }; m.corda([=](double q) { double t = max(q - corta, 0.), L = max(.75, zc - (zf(corta) + 3.46)), ds = L / 25; vector<V3> P{{0, 0, olho(q)}}; for (int i = 0; i < 25; i++) { double s = (i + 1) / 25., f = tomba * ((1 - std::exp(-t * .15 * (.6 + s))) * (2.7 * s + .30) + .30 * std::sin(t * .5 - 4 * s) * std::exp(-t * .07) * s); P.push_back(P.back() + V3(std::sin(f), -.22 * s * min(1., t / 8), std::cos(f)) * ds); } return P; }, .060, "#F2B63A", dep);
    m.corda([=](double q) { double t = max(q - corta, 0.), A = .34 * std::exp(-t * .045); vector<V3> P; for (double u : faixa(0, 1, 22)) P.push_back({A * std::sin(t * .42 - u * 2.2) * std::pow(u, 1.4) * min(1., t / 3), A * .5 * std::cos(t * .35) * u * u * min(1., t / 4), tp - (tp - zc - .10 * min(1., t / 3)) * u}); return P; }, .060, "#F2B63A", dep);
  }
  m.corda([=](double q) { vector<V3> P; for (double a : faixa(0, PI, 16)) P.push_back({0, .36 - .36 * std::cos(a), tp + .36 * std::sin(a)}); for (int i = 1; i < 19; i++) { double u = i / 18.; P.push_back({0, .72 + (3.3 - .72) * u, tp + (1 - tp) * u - .35 * std::sin(PI * u) * (q >= corta)}); } return P; }, .060);
  m.contorna(m.cil(.42, 1, {0, 3.55, .75}, ms, {.r = DE, .n = 30}), 3.6); for (int k : {-1, 1}) { m.contorna(m.cil(.60, .08, {k * .55, 3.55, .75}, lt, {.r = DE, .n = 36}), 3.6); m.caixa({.12, .9, .85}, {k * .72, 3.55, .42}, md); } return v;
}
/// palco de feira com saia de lona azul e borda de latao
inline void palco3(Mundo& m, double l = 6.4, double d = 4.4, double h = .45) { auto pn = LONA("#2F63B8"), fd = FD(); m.caixa({l, d, h}, {0, 0, h / 2 - .01}, TB("#E2B888", 1.6), {.bis = .02, .eixo = 0}); for (int k : {-1, 1}) { m.caixa({l + .04, .05, h - .06}, {0, k * (d / 2 + .02), h / 2 - .04}, pn, {.bis = .01}); m.caixa({.05, d + .04, h - .06}, {k * (l / 2 + .02), 0, h / 2 - .04}, pn, {.bis = .01}); m.caixa({l + .12, .12, .07}, {0, k * (d / 2 + .03), h - .03}, fd, {.bis = .02, .eixo = 0}); } }
// ------------------------------------------------------------------ rua
/// jardineira de pedra com flores, para o primeiro plano
inline void canteiro(Mundo& m, V3 p, double w = 1.3, int seed = 1, vector<string> cores = {"#E8524A", "#F2B83E", "#FFFFFF", "#D85A9A"}) {
  Sorte r(seed); static const Tinta t = mtex("marmore", {1, 1}, {.tinta = "#E8D4BC"}); m.caixa({w, .36, .34}, {p.x, p.y, p.z + .17}, t, {.bis = .03, .eixo = 0}); m.caixa({w + .08, .44, .07}, {p.x, p.y, p.z + .35}, t, {.bis = .02, .eixo = 0}); vector<V3> P; vector<double> H; auto X = faixa(-w * .42, w * .42, int(w * 9)); for (double x : X) { P.push_back({p.x + x, p.y + r.entre(-.1, .1), p.z + .36}); H.push_back(r.entre(.10, .18)); }
  capim(m, P, H, seed, {"#5E8E3E", "#7AAA4C", "#4A7434", "#9CC05E"}, {12, 20}, .010, .03); for (size_t i = 0; i < X.size(); i++) flor(m, {p.x + X[i], p.y + r.entre(-.12, .12), p.z + .33}, r.entre(.8, 1.15), cores[r.inteiro(0, int(cores.size()) - 1)], seed + int(i));
}
/// arvore de rua: tronco que afina, galhos e copa redonda de folhas soltas
inline void arv(Mundo& m, V3 p, double s = 1, int seed = 0, const vector<string>& pal = {"#5E8E3E", "#7AAA4C", "#4A7434", "#9CC05E"}) {
  Sorte r(uint64_t(seed) + 211); double d = std::hypot(p.x, p.y); int lj = d < 26 ? 0 : d < 60 ? 1 : 2; V3 topo = p + V3(r.entre(-.1, .1) * s, 0, 2.3 * s); Broto b; galho_em(b, {p - V3(0, 0, .1), p + V3(0, 0, .5 * s), p + V3(.05 * s, 0, 1.3 * s), topo}, {.24 * s, .16 * s, .13 * s, .09 * s}, lj == 2 ? 6 : 12, seed); string id; for (auto& c : pal) id += c; static const double DN[3] = {.9, .55, .30}, TM[3] = {.13, .19, .30}; map<int, vector<Lugar>> G; int n = lj == 2 ? 5 : 11;
  for (int i = 0; i < n; i++) { double a = i * 2.4 + r.entre(0, .5), u = std::sqrt((i + .5) / 11), alto = 1 - .55 * u; V3 e = topo + V3(std::cos(a) * u * 1.05, std::sin(a) * u * 1.05, .15 + 1.5 * alto * r.entre(.45, 1)) * s; double k = r.entre(.52, .72) * s * (lj == 2 ? 1.35 : 1) / .5; if (lj < 2) galho_em(b, {topo - V3(0, 0, .3 * s), (topo + e) / 2, e}, {.06 * s, .035 * s, .012 * s}, 6, seed + i); G[limita(int((e.z - topo.z) / (1.7 * s) * 3), 0, 2) * 4 + r.inteiro(0, 3)].push_back(lugar(e, {r.entre(-.12, .12), r.entre(-.12, .12), r.entre(0, 6.28)}, {k, k, k})); }
  No* t = m.malha(b.v, b.f, mcasca("#A88468"), {.liso = 1, .uv = b.uv}); t->tamanho = 2.3 * s; double base = p.z + 1.6 * s;
  for (auto& g : G) { int al = g.first / 4, v = g.first % 4; auto M = tufo_pronto(fmt("rua%d-%d-%d", al, v, lj) + id, [&] { return tufo_folhas(v + 40, pal, al, DN[lj], TM[lj] / 1.2); }); auto L = g.second; repete(m, M, mfolha(), L, [L, s, base](double q, int i) { V3 c = L[i].t; double D = .035 * s * std::pow(limita((c.z - base) / (3 * s), 0., 1.6), 1.6) * 1.6 * sopra(c, q, .8, 2.0); return Lugar{{}, {D, D * .25, 0}}; }); }
}
