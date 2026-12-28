// natureza.hpp : terra, pedra, montanha, cerca, casa, cata-vento, caixote, metralhadora e caminhao.
//   m.chapa(-9, -9, 9, 9, 0, chao4({"#C27A48", "#E0A066", "#F2C68C", "#FCE2B4"}));     // terra rachada; cores: escura, media, clara, po
//   No* c = caixote(m, {1, 0, 0}, {.7, .5, .4}, .2);  cai(c, 40, 4);                   // cai no quadro 40 e quica
//   Caminhao k = caminhao(m, "#E8402E");  move_cam(k, [](double q) { return Marcha{q * .2, 0}; }, m.q0, m.q1);
#pragma once
#include "verde.hpp"
inline double nz(double x, double y, double s) { return perlin(F3(x, y, s)) * 1.15; }
// ------------------------------------------------------------------ chao de terra
/// rachadura e pedrinha ja calculadas num azulejo que repete (32 celulas de lado)
struct Racha {
  static constexpr int C = 32, N1 = 1536, N2 = 1024; vector<float> borda, perto;
  /// os pontos moram em 3D e o chao corta por eles: uma celula sai grande, a outra pequena, como na terra seca
  Racha() : borda(size_t(N1) * N1), perto(size_t(N2) * N2) {
    auto pt = [](int i, int j, int k, int s) { uint32_t h = emb(uint32_t(((i % C) + C) % C) * 7919u + uint32_t(((j % C) + C) % C) * 104729u + uint32_t(k + 9) * 15485863u + uint32_t(s) * 1299709u), g = emb(h ^ 0x5bd1e995u); return F3(i + (h & 65535) / 65536.f, j + (h >> 16) / 65536.f, k + (g & 65535) / 65536.f); };
    paralelo(N1, [&](int y) { for (int x = 0; x < N1; x++) { F3 p((x + .5f) * C / N1, (y + .5f) * C / N1, .5f); int i = int(p.x), j = int(p.y); F3 m, L[100]; float d = 1e9f; int n = 0; for (int c = -1; c <= 1; c++) for (int b = -2; b <= 2; b++) for (int a = -2; a <= 2; a++) { F3 q = pt(i + a, j + b, c, 1) - p; float e = ponto(q, q); if (e < d) { d = e; m = q; } if (e < 7) L[n++] = q; } float r = 1e9f; for (int k = 0; k < n; k++) { F3 w = L[k] - m; float l = tam(w); if (l > 1e-5f) r = min(r, ponto(m + L[k], w) * .5f / l); } borda[size_t(y) * N1 + x] = r; } }, 8);
    paralelo(N2, [&](int y) { for (int x = 0; x < N2; x++) { F3 p((x + .5f) * C / N2, (y + .5f) * C / N2, .5f); int i = int(p.x), j = int(p.y); float d = 1e9f; for (int c = -1; c <= 1; c++) for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { F3 q = pt(i + a, j + b, c, 2) - p; d = min(d, ponto(q, q)); } perto[size_t(y) * N2 + x] = std::sqrt(d); } }, 8);
  }
  /// valor e subida num ponto (em celulas)
  static float le(const vector<float>& v, int N, float x, float y, float& gx, float& gy) { float k = float(N) / C; x = x * k - .5f; y = y * k - .5f; float fx = std::floor(x), fy = std::floor(y); int i = ((int(fx) % N) + N) % N, j = ((int(fy) % N) + N) % N, i2 = i + 1 == N ? 0 : i + 1, j2 = j + 1 == N ? 0 : j + 1; float a = x - fx, b = y - fy, A = v[size_t(j) * N + i], B = v[size_t(j) * N + i2], D = v[size_t(j2) * N + i], E = v[size_t(j2) * N + i2], p = A + (B - A) * a, q = D + (E - D) * a; gx = ((B - A) * (1 - b) + (E - D) * b) * k; gy = (q - p) * k; return p + (q - p) * b; }
  static const Racha& o() { static Racha r; return r; }
};
inline float degrau(float v, float a, float b, float* d = nullptr) { float t = limita((v - a) / (b - a), 0.f, 1.f); if (d) *d = 6 * t * (1 - t) / (b - a); return t * t * (3 - 2 * t); }
/// tamanho do desenho, brilho, pedrinhas, rachaduras, tom (menor escurece), cor da distancia
struct OpChao { double esc = 1, rug = .96, cascalho = 1, racha = .6, tom = 1; Nevoa nevoa{}; };
/// terra de verdade: tres tons, graos, rachaduras. A textura (uv) vem em metros. cores = escura, media, clara, po
inline Tinta chao4(const vector<string>& cores, OpChao o = {}) {
  auto m = std::make_shared<Material>(); m->rug = float(o.rug); m->esp = .18f; m->classe = LISA; if (o.nevoa.max > 0) { m->nev = lin(o.nevoa.cor); m->n0 = float(o.nevoa.d0); m->n1 = float(o.nevoa.d1); m->nm = float(o.nevoa.max); } auto K = cores_lin(cores); float e = float(o.esc), ca = float(o.cascalho), ra = float(o.racha), rg = float(o.rug), tom = float(o.tom) * .86f; m->cor = K[1] * tom; Racha::o(); Bloco::o();
  m->pinta = [K, e, ca, ra, rg, tom](Aqui& a) {
    const Bloco& B = Bloco::o(); float u = float(a.uv.x) * e, v = float(a.uv.y) * e, px = a.lod;   // px = tamanho de um ponto da tela no chao, em metros
    // corta o bloco de ruido em diagonal: no plano, o desenho nunca volta igual
    auto R = [&](float k, float s, F3* g = nullptr) { float x = u * k, y = v * k; float r = B.em({x * .8f + y * .36f + s, y * .8f - x * .48f, x * .36f + y * .48f + s * 1.7f}, g); if (g) *g = F3(g->x * .8f - g->y * .48f + g->z * .36f, g->x * .36f + g->y * .8f + g->z * .48f, 0) * k; return r; };
    F3 gd, gf; float g = R(.35f, 1.3f), d = R(2.6f, 3.1f, &gd), po = R(.9f, 5.7f), f = px < .03f ? R(24, 2.2f, &gf) : .5f; float lf = limita(1.4f - px * 60, 0.f, 1.f);
    F3 c = mistura(K[0], K[1], degrau(g, .36f, .64f)); c = mistura(c, K[2], degrau(d, .42f, .74f) * .80f); c = mistura(c, K[3], degrau(po, .58f, .80f) * .55f); c = c * mistura(F3(1, 1, 1), F3(.35f, .17f, .15f), degrau(f, .50f, .28f) * .28f * lf); F3 gh = gd + gf * (.16f * lf);
    if (px < .05f) { float gx, gy, dd, D = Racha::le(Racha::o().perto, Racha::N2, u * 11, v * 11, gx, gy), k = degrau(D, .36f, .12f, &dd) * degrau(d, .42f, .60f) * limita(1.5f - px * 40, 0.f, 1.f), kk = degrau(d, .42f, .60f) * limita(1.5f - px * 40, 0.f, 1.f); c = mistura(c, mistura(K[0], K[3], degrau(R(5, 8.4f), .4f, .6f)), k * .42f * ca); gh = gh + F3(gx, gy, 0) * (dd * kk * 11 * .30f * ca); }
    float w1 = R(1.9f, 11.f) - .5f, w2 = R(1.9f, 17.f) - .5f, gx, gy, x = u * 1.15f + w1 * .42f, y = v * 1.15f + w2 * .42f, D = Racha::le(Racha::o().borda, Racha::N1, x, y, gx, gy), larg = .023f + px * .6f, dd, fe = degrau(D, larg, .004f, &dd), mk = degrau(g, .33f, .60f) * min(1.f, ra * 1.55f) * min(1.f, .023f / larg * 2.f) * .86f; c = c * mistura(F3(1, 1, 1), F3(.22f, .09f, .09f), fe * mk); if (px < .03f) gh = gh - F3(gx, gy, 0) * (dd * mk * 1.15f * .55f);
    a.cor = c * tom; a.rug = rg - .10f + .10f * degrau(d, .3f, .7f); a.rampa = gh * (.045f * .85f * e);
  };
  return m;
}
// ------------------------------------------------------------------ pedras
inline const vector<string> CORES_PEDRA{"#A5583E", "#8D4A3A", "#B8694A", "#8F868C", "#A79C9C", "#6F6268", "#C69C74", "#7E4A40", "#9A5540", "#B9AEAC", "#D0AE86", "#59505A"};
/// sub: 1 = 20 faces, 2 = 80
struct OpPedra { int sub = 1; vector<string> pal{}; pair<double, double> ach = {.45, .75}, irr = {.30, .12}; double claro = 1; Tinta tinta = nullptr; };
/// uma malha so com todas as pedras. P = base no chao; t = raio de cada uma; ach = achatamento; irr = irregular
inline No* pedras(Mundo& m, const vector<V3>& P, const vector<double>& t, int seed = 0, OpPedra o = {}) {
  if (P.empty()) return nullptr; Sorte r(uint64_t(seed) + 301); auto I = Mundo::ico(o.sub); auto pc = cores_lin(o.pal.empty() ? CORES_PEDRA : o.pal); vector<vector<V3>> Fo(10, I.first); for (int k = 0; k < 10; k++) for (auto& v : Fo[k]) v = v * (1 + o.irr.first * perlin(F3(v * 1.3 + V3(k * 7.1, k * 7.1, k * 7.1))) * 1.6 + o.irr.second * perlin(F3(v * 2.7 + V3(k * 3.3, k * 3.3, k * 3.3))) * 1.6); Broto b; b.v.reserve(P.size() * I.first.size());
  for (size_t i = 0; i < P.size(); i++) { double s = t[min(i, t.size() - 1)], a = r.entre(0, 6.28); V3 e(r.entre(.85, 1.35) * s, r.entre(.75, 1.05) * s, r.entre(o.ach.first, o.ach.second) * s); auto& F = Fo[r.inteiro(0, 9)]; F3 c = r.escolhe(pc) * float(r.entre(.80, 1.15) * o.claro); M3 g = eixo({0, 0, 1}, a); int i0 = int(b.v.size()); for (auto& v : F) b.em(g * (v * e) + P[i] + V3(0, 0, e.z * .45), c); for (auto& f : I.second) b.f.push_back({i0 + f[0], i0 + f[1], i0 + f[2]}); }
  Tinta mt = o.tinta ? o.tinta : mat("#FFFFFF", {.rug = .75, .esp = .25, .classe = PEDRINHA, .vcor = true}); No* n = m.malha(b.v, b.f, mt, {.liso = 1, .cor = b.c}); n->tamanho = .1; return n;
}
inline No* moitas(Mundo& m, const vector<V3>& P, const vector<double>& t, int seed = 1, const vector<string>& pal = {"#4E7A62", "#6C9A74", "#3E6656"}) { return pedras(m, P, t, seed, {.pal = pal, .ach = {.5, .8}}); }
// ------------------------------------------------------------------ montanhas
inline Tinta estrato(const string& tex, V2 esc, Nevoa n = {}, double emi = 0, double rug = .95) { return mtex(tex, esc, {.rug = rug, .esp = .03, .emi = emi, .nevoa = n}); }
/// montanha de topo reto, com terracos e entulho na base
inline No* mesa(Mundo& m, V3 p, double r, double h, Tinta t, int seed = 1, double rx = 1, double ang = 0, double tal = .22, int n = 72) {
  const vector<V2> pf{{1 + tal * 2.2, 0}, {1 + tal * 1.2, .10}, {1 + tal * .55, .24}, {1 + tal * .42, .27}, {1 + tal * .40, .48}, {1 + tal * .22, .52}, {1 + tal * .18, .74}, {1, .78}, {.97, .985}, {.93, 1}, {0, 1}}; vector<V3> V; vector<V2> U, uv; vector<Face> F; for (size_t j = 0; j < pf.size(); j++) for (int i = 0; i < n; i++) { double a = 2 * PI * i / n, c = std::cos(a), s = std::sin(a), d = 1 + .16 * nz(c * 1.6 + seed * 3.1, s * 1.6, 1) + .07 * nz(c * 5, s * 5, seed) + .035 * nz(c * 14, s * 14, seed + j * .4), x = pf[j].x * d * r * c * rx, y = pf[j].x * d * r * s; V.push_back(p + V3(x * std::cos(ang) - y * std::sin(ang), x * std::sin(ang) + y * std::cos(ang), pf[j].y * h)); U.push_back({a * r, pf[j].y * h}); }
  for (int j = 0; j + 1 < int(pf.size()); j++) for (int i = 0; i < n; i++) { int i2 = (i + 1) % n; Face f{j * n + i, j * n + i2, (j + 1) * n + i2, (j + 1) * n + i}; F.push_back(f); double w = i2 == 0 ? 2 * PI * r : 0; uv.push_back(U[f[0]]); uv.push_back({U[f[1]].x + w, U[f[1]].y}); uv.push_back({U[f[2]].x + w, U[f[2]].y}); uv.push_back(U[f[3]]); } return m.malha(V, F, t, {.uv = uv});
}
/// silhueta de montanha em arco, na cor pronta (sem luz)
inline No* serra(Mundo& m, const string& cor, double dist, double h, double yaw0, double yaw1, int seed = 1, double z = -3, V2 c = {0, 0}, double passo = .6) { vector<V3> V; vector<Face> F; for (double yw : passos(yaw0, yaw1 + passo, passo)) { double t = rad(yw), x = c.x - std::sin(t) * dist, y = c.y + std::cos(t) * dist, e = h * (.30 + .70 * max(0., .35 + 1.5 * nz(yw * .055, 0, seed)) + .16 * nz(yw * .22, 3, seed) + .05 * nz(yw * .9, 5, seed)); int i = int(V.size()); V.push_back({x, y, z - dist * .02}); V.push_back({x, y, z + max(e, h * .06)}); if (i) F.push_back({i - 2, i - 1, i + 1, i}); } auto t = std::make_shared<Material>(); t->cor = lin(cor); t->crua = true; t->classe = LISA; No* n = m.malha(V, F, t); n->sombra = false; return n; }
/// passaro no ceu batendo asa: lugar e velocidade (m por quadro)
inline void passaros(Mundo& m, const vector<pair<V3, V3>>& P, const string& cor = "#1C1A2C", double env = 1.2, int seed = 1, double esc = 1) { auto t = mat(cor, {.rug = 1, .esp = 0, .classe = LISA}); Sorte r(uint64_t(seed) + 7); for (auto& k : P) { double f = r.entre(0, 6), w = r.entre(.3, .5); No* n = m.viva([env, f, w](double q, Malha& M) { double b = .22 * std::sin(q * w + f) + .05; Mundo::malha_em(M, {{-env, 0, b * 1.8}, {-env * .45, 0, .18 + b * .4}, {0, -.12, 0}, {env * .45, 0, .18 + b * .4}, {env, 0, b * 1.8}, {0, .12, 0}}, {{0, 1, 5}, {1, 2, 5}, {2, 3, 5}, {3, 4, 5}}, {}, 0); }, {t}); n->sombra = false; V3 p = k.first, v = k.second; double q0 = m.q0; n->move = [p, v, q0, esc](double q) { return lugar(p + v * (q - q0), {}, {esc, esc, esc}); }; } }
// ------------------------------------------------------------------ cerca, casa, cata-vento
inline void cerca(Mundo& m, V3 a, V3 b, double passo = 2.4, double h = 1.15, int seed = 0, int fios_ = 3) {
  int n = max(1, int(tam(b - a) / passo)); Sorte r(uint64_t(seed) + 41); auto t = mtex("dormente", {1, 1.6}, {.alt = "dormente_alt", .rug = .9, .tinta = "#D8B090"}); vector<V3> T; for (int i = 0; i <= n; i++) { V3 p = a + (b - a) * (double(i) / n); double g0 = r.normal(0, .05), g1 = r.normal(0, .05); m.caixa({.11, .10, h + .3}, p + V3(0, 0, h / 2 - .12), t, {.r = {g0, g1, r.entre(0, .4)}, .bis = .012}); T.push_back(p); }
  auto f = mat("#5A4A50", {.rug = .5, .met = .6}); for (int k = 0; k < fios_; k++) { double z = h * (.35 + .27 * k); vector<V3> P; for (int i = 0; i < n; i++) for (double u : {0., .25, .5, .75}) P.push_back(T[i] + (T[i + 1] - T[i]) * u + V3(0, 0, z - .16 * u * (1 - u))); P.push_back(T.back() + V3(0, 0, z)); m.tubo(P, .008, f, {.n = 6}); }
}
inline No* casa(Mundo& m, V3 p, double s = 1, double rot = 0, const string& par = "#E4C9A0", const string& tel = "#B2452E") {
  No* v = m.vazio(p); v->l = lugar(p, {0, 0, rot}, {s, s, s}); auto mp = mtex("tabuado9", {.35, .35}, {.alt = "tabuado9_alt", .fb = .5, .rug = .9, .tinta = par, .mul = 1.7}), mt = mtex("verde_ond", {.5, .5}, {.alt = "verde_ond_alt", .fb = .5, .rug = .6, .esp = .35, .tinta = tel, .mul = 1.9}), mm = mtex("dormente", {1, 1}, {.alt = "dormente_alt", .rug = .9}), esc = mat("#2A1A2C", {.rug = .6});
  m.caixa({6, 4, 2.7}, {0, 0, 1.45}, mp, {.pai = v, .eixo = 0}); m.malha({{-3, -2, 2.8}, {-3, 2, 2.8}, {-3, 0, 4.3}, {3, -2, 2.8}, {3, 2, 2.8}, {3, 0, 4.3}}, {{0, 2, 1}, {3, 4, 5}}, mp, {.pai = v, .uv = {{0, 0}, {2, 1.5}, {4, 0}, {0, 0}, {4, 0}, {2, 1.5}}}); for (int k : {-1, 1}) m.caixa({6.7, 2.75, .07}, {0, k * 1.12, 3.62}, mt, {.r = {-k * std::atan2(1.5, 2.), 0, 0}, .pai = v, .eixo = 1});
  m.caixa({6.7, 1.9, .07}, {0, -2.85, 2.62}, mt, {.r = {.20, 0, 0}, .pai = v, .eixo = 1}); m.caixa({6.4, 1.8, .20}, {0, -2.8, .10}, mm, {.pai = v, .eixo = 0}); for (double x : {-3., -1., 1., 3.}) m.caixa({.12, .12, 2.35}, {x, -3.6, 1.3}, mm, {.pai = v}); m.caixa({.95, .06, 2}, {0, -2.03, 1.15}, mat("#3E6A58"), {.pai = v});
  for (double x : {-1.9, 1.9}) { m.caixa({1, .05, 1}, {x, -2.02, 1.65}, esc, {.pai = v}); m.caixa({1.2, .07, .10}, {x, -2.05, 1.10}, mm, {.pai = v}); m.caixa({.06, .07, 1}, {x, -2.05, 1.65}, mm, {.pai = v}); m.caixa({1, .07, .06}, {x, -2.05, 1.65}, mm, {.pai = v}); } m.caixa({.6, .6, 1.5}, {1.8, .6, 4.4}, mat("#A84A38", {.rug = .9}), {.pai = v}); return v;
}
/// acende as duas janelas de uma casa (cena de noite)
inline void acende(Mundo& m, No* casa_, const string& cor = "#FFC860") { for (double x : {-1.9, 1.9}) m.caixa({.92, .03, .92}, {x, -2.055, 1.65}, mat(cor, {.emi = 1.3}), {.bis = 0, .pai = casa_}); }
/// cata-vento de fazenda; vel = giro por quadro
inline No* cata(Mundo& m, V3 p, double h = 8, double q0 = 0, double vel = .05) {
  auto mm = mtex("ferrugem", {1, 1}, {.rug = .7, .tinta = "#C8B8B0", .mul = 1.7}); for (int sx : {-1, 1}) for (int sy : {-1, 1}) m.tubo({p + V3(sx, sy, 0), p + V3(sx * .16, sy * .16, h)}, .05, mm, {.n = 8}); auto w = [h](double z) { return 1 - .84 * z / h; }; static const int L[4][4] = {{-1, -1, 1, -1}, {1, -1, 1, 1}, {1, 1, -1, 1}, {-1, 1, -1, -1}};
  for (int k = 0; k < 6; k++) { double z0 = h * k / 6, z1 = h * (k + 1) / 6; for (auto& l : L) { V3 A = p + V3(l[0] * w(z0), l[1] * w(z0), z0), B = p + V3(l[2] * w(z1), l[3] * w(z1), z1), C = p + V3(l[0] * w(z1), l[1] * w(z1), z1); m.tubo({A, B}, .022, mm, {.n = 6}); m.tubo({C, B}, .022, mm, {.n = 6}); } }
  V3 c = p + V3(0, -.45, h + .1); No* v = m.vazio(c); v->move = [c, q0, vel](double q) { return lugar(c, {0, vel * (q - q0), 0}); }; auto m2 = mat("#D8D2DC", {.rug = .4, .met = .5}); for (int k = 0; k < 16; k++) { double a = k * PI / 8; m.caixa({.34, .02, 1.15}, {std::sin(a) * .95, 0, std::cos(a) * .95}, m2, {.r = {0, a, 0}, .bis = 0, .pai = v}); } m.cil(.16, .3, {}, mm, {.r = {PI / 2, 0, 0}, .pai = v}); m.caixa({.05, 1.5, .7}, p + V3(0, .9, h + .1), mat("#B2452E")); return v;
}
// ------------------------------------------------------------------ caixote, arma, caminhao
inline No* caixote(Mundo& m, V3 p, V3 d = {.7, .45, .42}, double rot = 0, No* pai = nullptr, Tinta t = nullptr) {
  static Tinta T1, T2; static std::once_flag f; std::call_once(f, [] { T1 = mtex("tabuado9", {1.1, 1.1}, {.alt = "tabuado9_alt", .fb = .6, .rug = .85, .tinta = "#C8B27A", .mul = 2}); T2 = mtex("dormente", {1.2, 1.2}, {.alt = "dormente_alt", .rug = .85, .tinta = "#B89A66", .mul = 1.3}); }); if (!t) t = T1; No* v = m.vazio(p, pai); v->l = lugar(p, {0, 0, rot}); double x = d.x, y = d.y, z = d.z; m.caixa(d, {0, 0, z / 2}, t, {.pai = v, .eixo = 0});
  for (int sx : {-1, 1}) for (int sy : {-1, 1}) m.caixa({.06, .06, z + .02}, {sx * (x / 2 - .01), sy * (y / 2 - .01), z / 2}, T2, {.pai = v}); for (double zz : {.04, z - .04}) { for (int s : {-1, 1}) m.caixa({x + .04, .035, .07}, {0, s * (y / 2 + .01), zz}, T2, {.pai = v}); for (int s : {-1, 1}) m.caixa({.035, y + .04, .07}, {s * (x / 2 + .01), 0, zz}, T2, {.pai = v}); } return v;
}
/// metralhadora de prato, cano grosso; aponta para +y
inline No* metralha(Mundo& m, V3 p, double rot = 0, No* pai = nullptr, double s = 1, bool tripe = true) {
  No* v = m.vazio(p, pai); v->l = lugar(p, {0, 0, rot}, {s, s, s}); auto a = mat("#3A3E4C", {.rug = .38, .met = .75, .esp = .6}), b = mat("#5C6274", {.rug = .35, .met = .8, .esp = .6}), w = mtex("dormente", {2, 2}, {.alt = "dormente_alt", .rug = .6, .tinta = "#C8744A", .mul = 1.1}), l = mat("#E0B040", {.rug = .3, .met = .8}); V3 R(PI / 2, 0, 0);
  m.cil(.055, .74, {0, .52, .62}, a, {.r = R, .pai = v, .n = 28}); for (int i = 0; i < 13; i++) m.cil(.0585, .012, {0, .20 + i * .052, .62}, b, {.r = R, .pai = v, .n = 28}); m.cil(.026, .16, {0, .96, .62}, b, {.r = R, .pai = v}); m.cil(.036, .05, {0, 1.02, .62}, a, {.r = R, .pai = v}); m.caixa({.085, .46, .13}, {0, -.02, .61}, a, {.pai = v}); m.cil(.155, .055, {0, .06, .715}, b, {.pai = v, .n = 40}); m.cil(.12, .02, {0, .06, .75}, a, {.pai = v, .n = 40}); for (int k = 0; k < 12; k++) m.cil(.012, .012, {std::cos(k * .52) * .135, .06 + std::sin(k * .52) * .135, .745}, l, {.pai = v, .n = 10});
  m.caixa({.05, .34, .12}, {0, -.42, .57}, w, {.r = {-.16, 0, 0}, .bis = .02, .pai = v}); m.caixa({.04, .07, .15}, {0, -.20, .49}, w, {.r = {-.25, 0, 0}, .bis = .012, .pai = v}); m.caixa({.012, .02, .05}, {0, .86, .70}, a, {.pai = v}); if (tripe) for (V2 k : {V2{-.34, .80}, V2{.34, .80}, V2{0, -.15}}) m.tubo({{0, .60, .58}, {k.x, k.y, 0}}, .017, a, {.pai = v, .n = 10}); return v;
}
inline No* roda(Mundo& m, V3 p, double r = .42, double l = .16, No* pai = nullptr) {
  No* v = m.vazio(p, pai); auto pn = mat("#2E2A34", {.rug = .9}), ar = mat("#C8A24A", {.rug = .5}); V3 R(0, PI / 2, 0); m.torno({{r * .72, -l / 2}, {r * .93, -l / 2}, {r, -l * .3}, {r, l * .3}, {r * .93, l / 2}, {r * .72, l / 2}, {r * .72, -l / 2}}, {}, pn, {.r = R, .pai = v}); m.cil(r * .20, l * 1.25, {}, ar, {.r = R, .pai = v, .n = 20}); m.torno({{r * .62, -l * .36}, {r * .75, -l * .40}, {r * .75, l * .40}, {r * .62, l * .36}, {r * .62, -l * .36}}, {}, ar, {.r = R, .pai = v});
  for (int k = 0; k < 10; k++) { double a = k * PI / 5; m.caixa({l * .34, .035, r * .56}, {0, std::sin(a) * r * .42, std::cos(a) * r * .42}, ar, {.r = {-a, 0, 0}, .bis = .004, .pai = v}); } return v;
}
struct Caminhao { No *raiz, *carroceria; vector<No*> rodas; };
/// anda para +x. raiz leva tudo; carroceria balanca; rodas giram
inline Caminhao caminhao(Mundo& m, const string& cor = "#7A8A52", bool arma = true, No* pai = nullptr) {
  No *v = m.vazio({}, pai), *k = m.vazio({}, v); auto t = mat(cor, {.rug = .42, .esp = .55}), m2 = mat(cor == "#E8402E" ? "#8E1E1C" : "#4E5A36", {.rug = .5, .esp = .5}), pr = mat("#2A2730", {.rug = .5, .esp = .5}), cr = mat("#D9D2C2", {.rug = .22, .met = .85, .esp = .8}), md = mtex("tabuado9", {.8, .8}, {.alt = "tabuado9_alt", .fb = .6, .rug = .85, .tinta = "#C89A62", .mul = 1.8}), vd = mat("#9CC4E0", {.rug = .1, .emi = .12, .esp = .9}), lz = mat("#FFF0B8", {.emi = 1.2});
  for (int s : {1, -1}) m.caixa({4.1, .16, .16}, {.1, s * .42, .62}, pr, {.pai = k}); m.caixa({1.15, .86, .60}, {1.45, 0, 1.05}, t, {.bis = .09, .pai = k}); m.caixa({.07, .78, .66}, {2.04, 0, 1.03}, cr, {.bis = .03, .pai = k}); for (int i = 0; i < 7; i++) { m.caixa({.03, .02, .54}, {2.085, -.30 + i * .10, 1.03}, pr, {.bis = 0, .pai = k}); for (int s : {-1, 1}) m.caixa({.05, .012, .30}, {1.15 + i * .10, s * .435, 1.05}, m2, {.bis = 0, .pai = k}); }
  for (int s : {-1, 1}) { m.torno({{.02, -.10}, {.10, -.06}, {.135, .05}, {.135, .08}}, {2, s * .52, 1.22}, cr, {.r = {0, PI / 2, 0}, .pai = k, .n = 24}); m.cil(.125, .02, {2.07, s * .52, 1.22}, lz, {.r = {0, PI / 2, 0}, .pai = k, .n = 24}); }
  m.caixa({1.05, 1.36, .12}, {.42, 0, .82}, m2, {.pai = k}); m.caixa({1, 1.40, .62}, {.42, 0, 1.15}, t, {.bis = .05, .pai = k}); m.caixa({1.22, 1.52, .09}, {.40, 0, 2.18}, m2, {.bis = .04, .pai = k}); for (double x : {.90, -.05}) for (double y : {-.66, .66}) m.caixa({.07, .07, .78}, {x, y, 1.80}, t, {.pai = k}); m.caixa({.05, 1.36, .78}, {-.05, 0, 1.80}, t, {.pai = k}); m.caixa({.03, 1.28, .66}, {.92, 0, 1.80}, vd, {.bis = 0, .pai = k}); m.caixa({2, 1.62, .10}, {-1.12, 0, .98}, md, {.pai = k, .eixo = 0});
  for (int s : {-1, 1}) { for (int i = 0; i < 2; i++) m.caixa({2, .05, .13}, {-1.12, s * .80, 1.14 + i * .20}, md, {.pai = k, .eixo = 0}); for (int i = 0; i < 4; i++) m.caixa({.07, .09, .52}, {-2.02 + i * .60, s * .83, 1.22}, m2, {.pai = k}); } for (double z : {1.14, 1.34}) m.caixa({.05, 1.62, .13}, {-2.12, 0, z}, md, {.pai = k, .eixo = 1});
  Caminhao c{v, k, {}}; for (double x : {1.42, -1.35}) for (int s : {-1, 1}) { No* a = m.vazio({}, v); a->l = lugar({x, s * .78, .44}, {0, 0, PI / 2}); c.rodas.push_back(roda(m, {}, .44, .18, a)); vector<pair<V3, V3>> P; for (double w : faixa(-.15, PI + .15, 14)) P.push_back({{x + std::cos(w) * .58, s * .80, .48 + std::sin(w) * .56}, {0, 1, 0}}); m.varre({{-.16, -.02}, {.16, -.02}, {.16, .02}, {-.16, .02}}, P, m2, {.pai = k, .liso = 2}); }
  for (int s : {-1, 1}) m.caixa({1.5, .26, .05}, {.10, s * .86, .55}, pr, {.pai = k}); if (arma) metralha(m, {-1, 0, 1.03}, -PI / 2, k, 1.05); return c;
}
/// lugar, rumo (graus de radiano), balanco para cima e inclinacao do caminhao
struct Marcha { double x = 0, y = 0, rumo = 0, z = 0, inclina = 0; };
/// poe o caminhao para andar: a roda gira o tanto que ele anda
inline void move_cam(const Caminhao& c, function<Marcha(double)> pos, int q0, int q1) {
  auto S = std::make_shared<vector<double>>(); double s = 0; Marcha a = pos(q0 - 2); for (int q = q0 - 2; q <= q1 + 3; q++) { Marcha b = pos(q); double dx = b.x - a.x, dy = b.y - a.y; s += std::hypot(dx, dy) * (dx * std::cos(b.rumo) + dy * std::sin(b.rumo) >= 0 ? 1 : -1); S->push_back(s); a = b; }
  c.raiz->move = [pos](double q) { Marcha k = pos(q); return lugar({k.x, k.y, 0}, {0, 0, k.rumo}); }; c.carroceria->move = [pos](double q) { Marcha k = pos(q); return lugar({0, 0, k.z}, {0, k.inclina, 0}); }; for (No* w : c.rodas) w->move = [S, q0](double q) { double x = limita(q - (q0 - 2), 0., S->size() - 1.001); int i = int(x); return lugar({}, {-mistura((*S)[i], (*S)[i + 1], x - i) / .44, 0, 0}); };
}
/// entra caindo no quadro q e quica. h = de que altura; z = onde pousa; dur = quadros da queda
inline No* cai(No* o, double q, double h = 4, double z = 0, int dur = 9) {
  vector<double> K{q - 1, q}, Z{z + h + 60, z + h}; for (int i = 1; i <= dur; i++) { K.push_back(q + i); Z.push_back(z + h * (1 - std::pow(double(i) / dur, 2))); } double t = dur; for (auto& b : {pair<double, int>{.22, 8}, {.07, 6}, {.02, 4}}) { for (int i = 1; i <= b.second; i++) { K.push_back(q + t + i); Z.push_back(z + h * b.first * .45 * 4 * (double(i) / b.second) * (1 - double(i) / b.second)); } t += b.second; }
  Lugar l = o->l; o->move = [l, K, Z](double k) { Lugar r = l; r.t.z = interp(k, K, Z); return r; }; return o;
}
