// bicho.hpp : emu desenhado em vetor, com corrida, pescoco de mola e cara de bobo. Serve de molde para outro bicho.
//
//   static Emu e({{0, {-6, 3}}, {60, {0, 2.5}, FREIO}}, {{0, G()}, {60, G().cab(.05, 1.05).inc(34)}, {66, G().bico(1)}},
//                {{0, CaraEmu().pu(.024)}, {60, CaraEmu().olho("feliz")}}, 0, 120, OpEmu().U(.64).sem(4));
//   static auto B = bando(15, {-13, -2, 5.2, 16}, {5.2, -.2}, 0, 120, 3);      // caixa {x0, x1, y0, y1}; velocidade em m/s
//   pinta(Q, q, B, e);
//
// Gestos do emu: cab(dx, dy) leva a cabeca, inc inclina a cabeca, bico abre (0 a 1), ag agacha, pula.
#pragma once
#include "ator.hpp"
struct CaraEmu { OPCAO(string, olho, "anel") OPCAO(double, pu, .030) OPCAO(double, agacha, 0) OPCAO(double, bob, 0) V2 g_; CaraEmu& g(double x, double y) { g_ = {x, y}; return *this; } bool temSobr = false; double sy = 0, si = 0; CaraEmu& sobr(double alt, double inc) { temSobr = true; sy = alt; si = inc; return *this; } };
struct CaraEmuEm { double q; CaraEmu c; template <class A> CaraEmuEm(A q_, CaraEmu c_) : q(double(q_)), c(std::move(c_)) {} };
/// corpo peludo: contorno em mechas que balancam, mais mechas por dentro
inline void penas(Canvas& c, double x, double y, double rx, double ry, double t, double sem = 0, int n = 26, const Tres& cor = {"#54404E", "#7C6270", "#34262F"}, double rab = 1) {
  Linha P; for (int i = 0; i < n * 2; i++) { double a = 2 * PI * i / (n * 2), k = i % 2 ? 1 : 1.13 + .05 * std::sin(i * 2.7 + sem) + .035 * std::sin(t * 5 + i * .9 + sem), b = i % 2 == 0 ? .10 : 0, r = 1 + .24 * rab * std::pow(max(0., -std::cos(a)), 3); P.push_back({x + rx * k * r * std::cos(a) - b * rx * .6, y + ry * k * std::sin(a) + (i % 2 == 0 && std::sin(a) > -.2 ? .10 * ry : 0)}); }
  Path q = cur(P, true, .55); c.drawPath(q, F(gl({x, y - ry}, {x, y + ry}, {cor[1], cor[0], cor[2]}, {0, .5, 1}))); c.save(); c.clipPath(q); for (int j = 0; j < 5; j++) for (int i = 0; i < 9; i++) { double u = -.95 + i * .235 + (j % 2) * .11, v = -.70 + j * .34, X = x + u * rx, Y = y + v * ry, w = .03 * std::sin(t * 5 + i + j * 2 + sem); traco(c, {{X + .10 * rx, Y - .02}, {X, Y + .05 * ry + w * .3}, {X - .17 * rx, Y + .22 * ry + w}}, {.012, .026, .005}, (i + j) % 3 ? cor[2] : cor[1], .75, 8); } c.restore(); c.drawPath(q, S(ESP * .95));
}
/// joelho no plano do desenho
inline V2 ik2(V2 A, V2& B, double l1, double l2, double lado) { V2 d = B - A; double L = tam(d), m = (l1 + l2) * 1.04; if (L > m) { B = A + d * (m / L); d = B - A; L = m; } if (L >= (l1 + l2) * .999) return (A + B) * .5; double c = (l1 * l1 - l2 * l2 + L * L) / (2 * L + 1e-9), h = std::sqrt(max(l1 * l1 - c * c, 0.)); V2 u = d * (1 / (L + 1e-9)); return A + u * c + V2{-u.y, u.x} * (h * lado); }
/// o emu, origem no chao, olhando para +x. fs = fase do passo, run = quanto corre (0 a 1)
inline void emu(Canvas& c, double t, double fs, double run, V2 cab, double inc, double bico, const CaraEmu& f, double sem = 0, const string& chp = "", double ag = 0) {
  const Tres PEN = {"#54404E", "#7C6270", "#34262F"}; double b = run * .10 * std::cos(4 * PI * fs) + .015 * std::sin(t * 2.2 + sem) + ag * .25 + f.bob_, by = -1.30 + b;
  for (int k : {1, 0}) {   // pernas (a de tras primeiro)
    double an = 2 * PI * resto(fs + .5 * k, 1), alc = .62 * run, m = min(run * 3, 1.); V2 hp{-.02 + (k ? -.08 : .10), by + .26}, ft = run > .02 ? V2{alc * std::cos(an) + .05, -(.42 * run) * std::pow(max(0., -std::sin(an)), .8)} : V2{0, 0}; ft = ft * m + V2{k ? -.12 : .12, 0} * (1 - m); bool ti = std::sin(an) < -.15 && run > .1; V2 B = ft - V2{0, .05}, J = ik2(hp, B, .56, .58, 1); const string es = k ? "#A88A6C" : "#D8BC98"; Path q = cur({hp, J, B}, false, .35); c.drawPath(q, S(.135)); c.drawPath(q, S(.080, es));
    c.save(); c.translate(B.x, B.y); c.rotate(ti ? 28.6478897565 * 1.6 : 0); for (int v = 0; v < 2; v++) for (V2 d : {V2{.25, .045}, V2{.19, -.030}, V2{-.13, .03}}) c.drawLine(0, 0, d.x, d.y + .01, S(v ? .055 : .105, v ? es : TR)); c.restore(); if (k) penas(c, -.05, by, .64, .43, t, sem, 26, PEN);
  }
  double lag = .05 * std::sin(t * 3.1 + sem) + run * .07 * std::sin(4 * PI * fs + 1.2); V2 n0{.40, by - .18}, hd{.78 + cab.x + lag, by - 1.18 + cab.y + .02 * std::sin(t * 2.7 + sem)}, m1 = n0 * .62 + hd * .38 + V2{.16, .10}, m2 = n0 * .25 + hd * .75 + V2{-.02, .14}; Linha L = {n0 - V2{.10, -.12}, m1, m2, hd};
  traco(c, L, {.44, .27, .20, .19}, TR, 1, 40); traco(c, L, {.355, .185, .115, .105}, PEN[0], 1, 40); traco(c, {m1, m2, hd}, {.03, .105, .095}, "#3E9CE0", .95, 24); for (int i = -2; i < 3; i++) traco(c, {{m1.x - .02 + i * .03, m1.y + .12 - i * .02}, {m1.x - .05 + i * .03, m1.y + .24 - i * .02}}, {.02, .004}, PEN[2], .8, 6);
  c.save(); c.translate(hd.x, hd.y); c.rotate(inc + run * 4 * std::sin(4 * PI * fs + .5)); for (int i = 0; i < 7; i++) { double a = rad(-150 + i * 17), l = .20 + .05 * std::sin(i * 2.1 + sem) + .02 * std::sin(t * 7 + i); traco(c, {{.13 * std::cos(a), -.03 + .13 * std::sin(a)}, {l * 1.35 * std::cos(a) - .03, -.05 + l * 1.35 * std::sin(a)}}, {.05, .008}, TR, 1, 6); }
  double ab = bico * .5; cheio(c, pol({{.10, .03}, {.42, .075 + ab * .32}, {.36, .13 + ab * .36}, {.08, .13}}), F("#4E4048"), .026); if (bico > .15) c.drawPath(pol({{.12, .03}, {.34, .03}, {.33, .08 + ab * .22}, {.12, .08}}), F("#B2485A")); cheio(c, el(0, 0, .200, .170), F(gl({0, -.18}, {0, .18}, {"#7CC4F4", "#3E8CCC", "#245480"}, {0, .5, 1})), ESP * .9); cheio(c, cur({{.10, -.09}, {.28, -.065}, {.47, .035}, {.44, .075}, {.26, .055}, {.10, .055}}, true, .8), F(gl({0, -.08}, {0, .08}, {"#93828A", "#564850"})), .028); c.drawPath(el(.25, -.018, .014, .008), F(TR));
  for (V2 o : {V2{.155, .86}, V2{-.020, 1.0}}) { double sg = o.x > .1 ? 1 : -1; c.save(); c.translate(o.x, -.095); c.scale(1.18 * o.y); olho(c, f.olho_, 0, 0, sg, f.g_, 0, 1, f.pu_); c.restore(); if (f.temSobr) sobr(c, o.x, -.27 + f.sy, sg, f.si); }   // os dois olhos do lado de ca
  if (!chp.empty()) { Pose p; p.hp = 2; c.save(); c.translate(-.02, -.16); c.rotate(-7); c.scale(.52); chapeu_de(chp).f(c, p); c.restore(); } c.restore();
}
struct OpEmu { OPCAO(double, U, .72) OPCAO(int, sem, 0) OPCAO(int, dir, 1) OPCAO(string, chapeu, "") OPCAO(double, passo, 2.3) OPCAO(double, f, 3.0) OPCAO(double, chao, -1e9) };   // dir = para que lado olha parado (1 direita, -1 esquerda); passo = metros por passada
struct Emu : EmPe {
  OpEmu o; vector<CaraEmuEm> caras; double q0 = 0; int n = 0; vector<V3> W, V, cab; Serie vel, fase, run, inc, bi, ag, pu; vector<int> pis;
  Emu(Caminho P, const Gestos& K_, vector<CaraEmuEm> caras_, double q0_, double q1, OpEmu o_ = {}) : o(std::move(o_)), caras(std::move(caras_)) {
    q0 = q0_ - 20; n = int(q1 - q0 + 4); for (int i = 0; i < n; i++) W.push_back(P.f ? P.f(max(q0 + i, q0_ - 2)) : entre(P.k, q0 + i)); V = muda(W); double s = 0; for (auto& v : V) { v = v * 30.; vel.push_back(std::hypot(v.x, v.y)); s += vel.back() / 30 / o.passo_; fase.push_back(s + o.sem_ * .37); } for (int i = 0; i < n; i++) { double a = 0; for (int k = -3; k <= 3; k++) a += vel[limita(i + k, 0, n - 1)] / 7; run.push_back(limita(a / 3.2, 0., 1.)); }
    Gestos K = K_; if (K.empty()) K[q0_] = G(); double f = o.f_; cab = mola(alvo(K, "cab", q0, n, {}, 4), f, .38, -.8); inc = mola(coluna(alvo(K, "inc", q0, n, {}, 4), 0), f * 1.1, .40, -.5); bi = mola(coluna(alvo(K, "bico", q0, n, {}, 4, false), 0), 5, .5, 0); ag = mola(coluna(alvo(K, "ag", q0, n, {}, 4), 0), f, .42, -.6); pu = coluna(alvo(K, "pula", q0, n, {}, 4), 0); if (caras.empty()) caras.push_back({q0_, CaraEmu()}); Dado r(o.sem_); for (int k = 0; k < 12; k++) { int a = r.inteiro(8, 60), b = r.inteiro(46, 80); pis.push_back(int(q0_) + a + k * b); }
  }
  int indice(double q) const { return int(std::lround(limita(q - q0, 0., n - 1.))); } V3 onde(double q) const override { return W[indice(q)]; } using EmPe::desenha;
  void desenha(Quadro& Q, double q, const Sp& s) const override {
    int i = indice(q); V3 dir = Mat(Q, q, W[i], o.U_).dir; double dx = ponto(V[i], dir), d = vel[i] < .4 ? o.dir_ : dx > 0 ? 1 : -1; CaraEmu f; for (auto& c : caras) if (q >= c.q) f = c.c; for (int a : pis) if (a <= q && q < a + 3) f.olho_ = "fecho"; double est = 1 - .35 * (vel[i] > .4 ? 1 - min(1., std::fabs(dx) / (vel[i] + 1e-6)) : 0);
    Sp k = s; k.chao(o.chao_ > -1e8 ? o.chao_ : W[i].z); sprite(Q, q, W[i] + V3(0, 0, pu[i]), o.U_, [&](Canvas& c) { c.scale(d * est, 1); emu(c, q / 30, fase[i], run[i], {cab[i].x, cab[i].y}, inc[i], max(0., bi[i]), f, o.sem_, o.chapeu_, ag[i] + f.agacha_); }, {-1.6, 1.9, -3.9, .4}, k);
  }
};
/// bando correndo: caixa onde comecam no quadro q0 e velocidade media, com variacao
inline vector<Emu> bando(int n, array<double, 4> area, V2 v, double q0, double q1, int sem = 1, double U = .70) {
  Dado r(sem); vector<Emu> L; static const vector<CaraEmu> C = {CaraEmu().pu(.026), CaraEmu().pu(.036), CaraEmu().olho("meio"), CaraEmu().pu(.022).g(.4, .2)}; for (int j = 0; j < n; j++) { double x = r.entre(area[0], area[1]), y = r.entre(area[2], area[3]), k = r.entre(.86, 1.14), vx = v.x * k, vy = v.y * k + r.entre(-.4, .4), a = r.entre(0, 6), cx = r.entre(-.1, .15), cy = r.entre(-.1, .2); CaraEmu c = r.escolhe(C); double u = U * r.entre(.9, 1.1); L.emplace_back([=](double q) { return V3(x + vx * (q - q0) / 30, y + vy * (q - q0) / 30 + .5 * std::sin((q - q0) / 30 * 1.3 + a), 0); }, Gestos{{q0, G().cab(cx, cy)}}, vector<CaraEmuEm>{{q0, c}}, q0, q1, OpEmu().U(u).sem(j + sem * 50)); } return L;
}
