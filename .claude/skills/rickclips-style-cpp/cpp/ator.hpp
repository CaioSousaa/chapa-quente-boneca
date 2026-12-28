// ator.hpp : personagem 2D movido por um esqueleto com profundidade. O traco continua plano; o esqueleto so diz onde cada junta
// cai na tela, o que fica na frente e se vemos frente, lado ou costas.
//
//   static Ator a("otis", {{0, {0, 0}}, {60, {2, 0}}},                                     // caminho em metros: {quadro, {x, y[, z]}[, curva]}, ou uma funcao [](double q) { return V3(...); }
//                 {{0, G().E(-.42, .9).D(.42, .9)}, {40, G().D(.7, -.6).inc(-4).ramp(3)}},   // gestos
//                 {{0, "neutro"}, {40, "grita"}, {70, Cara("bravo").b("dentes").g(.4, -.8)}}, // expressoes
//                 0, 120, Op().U(.62).sem(1).olhar({{0, nullptr}, {35, {3, 5, 2}}}));         // tamanho da cabeca, jeito proprio, para onde olha
//   pinta(Q, q, plateia, a);                                                              // do mais longe para o mais perto
//
// Gestos (medidas em cabecas, a partir do pescoco):
//   E, D   mao: (para fora, altura). Altura negativa sobe: (.42, .9) = braco solto; (.7, -.6) = mao no alto. Com tres numeros: (fora, frente, cima)
//   r      para onde o corpo vira, em graus: 0 = camera inicial, 90 = direita, 180 = de costas
//   inc, fr, to   tomba de lado, inclina para a frente, torce o peito        cab, vira, s   cabeca: inclina, vira (-.2 a .2), sobe (- = para cima)
//   ag, pula      agacha (0 a 1) e pula (altura em cabecas)                  ramp        em quantos quadros o gesto chega (padrao 5)
//   pE, pD        pe parado: (para fora, altura)                             wE, wD      quanto a mao obedece a liE / liD (0 a 1)
#pragma once
#include "boneco.hpp"
#include "efeitos.hpp"
// ------------------------------------------------------------------ contas por quadro
typedef vector<double> Serie;
/// segue o alvo com inercia. f em Hz, z = quanto freia (menor balanca mais), r < 0 recua antes de ir
inline Serie mola(const Serie& X, double f = 2.8, double z = .52, double r = -.6) { double w = 2 * PI * f, k1 = z / (PI * f), k2 = 1 / (w * w), k3 = r * z / w, T = 1 / 120., y = X[0], v = 0; Serie Y{y}; for (size_t i = 1; i < X.size(); i++) { double a = X[i - 1], b = X[i], d = (b - a) * 30; for (int s = 0; s < 4; s++) { double x = a + (b - a) * (s + 1) / 4; y += T * v; v += T * (x + k3 * d - y - k1 * v) / k2; } Y.push_back(y); } return Y; }
inline Serie coluna(const vector<V3>& X, int j) { Serie r; for (auto& v : X) r.push_back(v[j]); return r; }
template <class Fn> vector<V3> por_eixo(const vector<V3>& X, Fn f) { Serie a = f(coluna(X, 0)), b = f(coluna(X, 1)), c = f(coluna(X, 2)); vector<V3> R; for (size_t i = 0; i < a.size(); i++) R.push_back({a[i], b[i], c[i]}); return R; }
inline vector<V3> mola(const vector<V3>& X, double f, double z, double r) { return por_eixo(X, [&](const Serie& s) { return mola(s, f, z, r); }); }
/// media em sino ao longo do tempo
inline Serie sino(const Serie& X, double s) { int n = int(3 * s) + 1, m = int(X.size()); Serie g, R(m); double t = 0; for (int i = -n; i <= n; i++) { g.push_back(std::exp(-.5 * (i / s) * (i / s))); t += g.back(); } for (int i = 0; i < m; i++) for (int k = -n; k <= n; k++) R[i] += X[limita(i + k, 0, m - 1)] * g[k + n] / t; return R; }
inline vector<V3> sino(const vector<V3>& X, double s) { return por_eixo(X, [&](const Serie& x) { return sino(x, s); }); }
inline Serie muda(const Serie& X) { int n = int(X.size()); Serie R(n); if (n > 1) for (int i = 0; i < n; i++) R[i] = i == 0 ? X[1] - X[0] : i == n - 1 ? X[n - 1] - X[n - 2] : (X[i + 1] - X[i - 1]) / 2; return R; }   // quanto muda por quadro
inline vector<V3> muda(const vector<V3>& X) { return por_eixo(X, [](const Serie& x) { return muda(x); }); }
// ------------------------------------------------------------------ o que se escreve a mao
struct Onde { double q; V3 p; Bez c; template <class A> Onde(A q_, V3 p_, Bez c_ = EASE) : q(double(q_)), p(p_), c(c_) {} template <class A> Onde(A q_, std::initializer_list<double> l, Bez c_ = EASE) : q(double(q_)), c(c_) { int k = 0; for (double x : l) if (k < 3) p[k++] = x; } };
/// caminho por chaves, lugar fixo ou funcao do quadro
struct Caminho {
  vector<Passo> k; function<V3(double)> f; Caminho(std::initializer_list<Onde> l) { for (auto& o : l) k.push_back({o.q, o.p, o.c}); } Caminho(const vector<Onde>& l) { for (auto& o : l) k.push_back({o.q, o.p, o.c}); } Caminho(V3 p) { k.push_back({0, p, EASE}); }
  template <class Fn, class = std::enable_if_t<std::is_invocable_r_v<V3, Fn, double> && !std::is_same_v<std::decay_t<Fn>, Caminho>>> Caminho(Fn g) : f(std::move(g)) {}
  V3 em(double q) const { return f ? f(q) : entre(k, q); }
};
struct G {
  map<string, V3> v; double ramp_ = 0; G& ramp(double r) { ramp_ = r; return *this; }
  G& E(double fora, double alt) { v["E"] = mao(fora, alt, -1); return *this; } G& E(double fora, double frente, double cima) { v["E"] = {fora, frente, cima}; return *this; }
  G& D(double fora, double alt) { v["D"] = mao(fora, alt, 1); return *this; } G& D(double fora, double frente, double cima) { v["D"] = {fora, frente, cima}; return *this; }
  G& pE(double fora, double alt) { v["pE"] = {fora, alt, 0}; return *this; } G& pD(double fora, double alt) { v["pD"] = {fora, alt, 0}; return *this; }
#define GESTO(n) G& n(double x) { v[#n] = {x, 0, 0}; return *this; }
  GESTO(r) GESTO(inc) GESTO(fr) GESTO(to) GESTO(cab) GESTO(s) GESTO(ag) GESTO(pula) GESTO(wE) GESTO(wD) GESTO(bico)
#undef GESTO
  G& vira(double x) { v["v"] = {x, 0, 0}; return *this; }                                    // vira a cabeca (-.2 a .2)
  G& cab(double dx, double dy) { v["cab"] = {dx, dy, 0}; return *this; }                      // so no emu: leva a cabeca
  G& junta(const G& o) { for (auto& k : o.v) v[k.first] = k.second; return *this; }           // soma outro gesto a este
  /// mao em (para fora, altura) vira (fora, frente, cima): perto do corpo, ela passa pela frente
  static V3 mao(double x, double y, int lado) { double o = x * lado, u = -y, per = limita(1 - std::fabs(o) / .60, 0., 1.); return {o, .10 + .40 * per * suav((u + 1.) / .35) + .10 * suav((u + .2) / .5), u}; }
};
typedef map<double, G> Gestos;
struct CaraEm { double q; Cara c; template <class A> CaraEm(A q_, Cara c_) : q(double(q_)), c(std::move(c_)) {} };
struct OlharEm { double q; Alvo p; template <class A> OlharEm(A q_, Alvo p_) : q(double(q_)), p(std::move(p_)) {} };
/// valor de cada gesto quadro a quadro: em cada chave comeca a ir para o valor novo
inline vector<V3> alvo(const Gestos& K, const string& nome, double q0, int n, V3 pad, double ramp = 5, bool repouso = true) {
  vector<pair<double, const G*>> ks; for (auto& k : K) if (k.second.v.count(nome)) ks.push_back({k.first, &k.second}); vector<V3> V(n, ks.empty() ? pad : ks[0].second->v.at(nome)); bool solto = repouso && !ks.empty() && ks[0].first > K.begin()->first; if (solto) V.assign(n, pad);
  for (size_t a = 0; a < ks.size(); a++) { if (a == 0 && !solto) continue; const G& g = *ks[a].second; V3 x = g.v.at(nome); double r = g.ramp_ > 0 ? g.ramp_ : ramp; for (int i = 0; i < n; i++) { double t = suav((i + q0 - ks[a].first) / r); V[i] = V[i] * (1 - t) + x * t; } } return V;
}
// ------------------------------------------------------------------ esqueleto
struct Junta3 { double lado = 1; V3 a, j, b; M3 R; double ab = 0; V3 w; };                      // ombro ou quadril, cotovelo ou joelho, mao ou pe (em cabecas)
struct Esqueleto { V3 P, H, M, N, Hc; M3 Rp, Rc, Rh; array<Junta3, 2> pernas, bracos; double amp = 0, baixa = 0; };   // H quadril, N pescoco, Hc centro da cabeca; giros do quadril, peito e cabeca: colunas (lado, frente, cima)
inline M3 base_de(double psi) { double c = std::cos(psi), s = std::sin(psi); return {{c, s, 0}, {s, -c, 0}, {0, 0, 1}}; }
/// junta do meio, com o lado da dobra dado por pl. Nunca estica: puxa B se estiver longe
inline V3 ik3(const V3& A, V3& B, double l1, double l2, const V3& pl) { V3 d = B - A; double L = tam(d), m = (l1 + l2) * .995; if (L > m) { B = A + d * (m / L); d = B - A; L = m; } L = max(L, .12); V3 u = uni(d); double c = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = std::sqrt(max(l1 * l1 - c * c, 0.)); return A + u * c + uni(pl - u * ponto(pl, u)) * h; }
// ------------------------------------------------------------------ desenho dentro do mundo
/// sistema local de um desenho: origem no chao, x para a direita, y para baixo, unidade = U metros
struct Mat {
  V3 P; double U = 1, q = 0, z = 0, D = 1, kv = 0; V2 p0; M23 M, I; V3 dir, dirs; bool ok = true; Cam c; Mat() {}
  Mat(const Quadro& Q, double q_, V3 P_, double U_) : P(P_), U(U_), q(q_), c(Q.cam(q_)) { Visto o = projeta(c, P), a = projeta(c, P + V3(0, 0, U)), b = projeta(c, P + c.R.a * U); p0 = o.p; z = o.z; D = o.f * U / max(z, .05); V2 up = a.z > .1 ? a.p - p0 : V2{0, -D}, ri = b.p - p0; eixos(ri, up * -1); V3 r = c.R.a; dir = uni(V3(r.x, r.y, 0)); dirs = dir; ok = z > .35; }
  void eixos(V2 x, V2 y) { M = {x.x, x.y, y.x, y.y, 0, 0}; I = inversa(M); }
  V2 tela(V2 p) const { return M * p + p0; } V2 loc(V3 W) const { return I * (projeta(c, W).p - p0); }
};
inline double tombo_de(V2 v) { return graus(std::atan2(v.x, -v.y)); }
/// cartao sempre de frente para a lente, sem achatar: a cabeca segue redonda mesmo com a camera no alto
struct MatTela : Mat {
  MatTela() {} MatTela(const Quadro& Q, double q_, V3 P_, double U_, double tombo = 13) { P = P_; U = U_; q = q_; c = Q.cam(q_); Visto o = projeta(c, P), m = projeta(c, P + V3(0, 0, U * 1.4)), b = projeta(c, P + V3(0, 0, U)); p0 = o.p; z = m.z; D = o.f * U / max(z, .05); dir = uni(V3(c.R.a.x, c.R.a.y, 0)); ok = z > .35; V3 e = uni(V3(-Q.sol.y, Q.sol.x, 0)); dirs = ponto(e, dir) >= 0 ? e : -e; kv = limita(tam(b.p - p0) / max(D, 1e-3), .30, 1.2); double t = tombo_de(b.p - p0), g = rad(tombo * std::tanh(t / tombo) - t); eixos({D * std::cos(g), D * std::sin(g)}, {-D * std::sin(g), D * std::cos(g)}); }   // visto de cima, inclina ate um limite: nunca deita
  V2 loc(V3 W) const { return (projeta(c, W).p - p0) * (1 / D); }
};
/// leva os 4 cantos A aos 4 cantos B
inline array<double, 9> quatro(const array<V2, 4>& A, const array<V2, 4>& B) { double m[8][9] = {}; for (int i = 0; i < 4; i++) { double x = A[i].x, y = A[i].y, u = B[i].x, v = B[i].y, r[2][9] = {{x, y, 1, 0, 0, 0, -u * x, -u * y, u}, {0, 0, 0, x, y, 1, -v * x, -v * y, v}}; memcpy(m[2 * i], r[0], sizeof r[0]); memcpy(m[2 * i + 1], r[1], sizeof r[1]); } for (int i = 0; i < 8; i++) { int p = i; for (int k = i; k < 8; k++) if (std::fabs(m[k][i]) > std::fabs(m[p][i])) p = k; for (int j = 0; j < 9; j++) std::swap(m[i][j], m[p][j]); double d = std::fabs(m[i][i]) < 1e-14 ? 1e-14 : m[i][i]; for (int j = i; j < 9; j++) m[i][j] /= d; for (int k = 0; k < 8; k++) if (k != i) { double f = m[k][i]; for (int j = i; j < 9; j++) m[k][j] -= f * m[i][j]; } } array<double, 9> h; for (int i = 0; i < 8; i++) h[i] = m[i][8]; h[8] = 1; return h; }
struct Caixa { double x0, x1, y0, y1; };
struct Sp { OPCAO(double, sombra, .50) OPCAO(double, chao, -1e9) OPCAO(bool, prof, true) OPCAO(bool, vol, true) OPCAO(double, alfa, 1) OPCAO(double, ks, .42) OPCAO(double, kr, .34) OPCAO(double, frente, 0) OPCAO(double, brilho, 1) };   // sombra 0..1; chao = altura do piso; prof = o cenario tapa; vol = volume; ks/kr = escuro/claro da borda; frente = metros para a frente
typedef function<void(Canvas&)> Desenho;
/// copia menor e desfocada da transparencia, lida em px da original
struct Macia { Img im; double kx = 1, ky = 1; Macia(const Img& a, double s) { double k = max(1., std::floor(s / 2.2)); int w = max(2, int(std::ceil(a.w / k))), h = max(2, int(std::ceil(a.h / k))); im = borra(redimensiona(a, w, h), std::sqrt(max(.02, s * s / (k * k) - (k > 1 ? 1 / 6. : 0)))); kx = double(im.w) / a.w; ky = double(im.h) / a.h; } float em(double x, double y) const { float r; pega(im, float((x + .5) * kx - .5), float((y + .5) * ky - .5), &r); return r; } };
/// mancha macia de sombra no chao
inline void mancha(Quadro& Q, V2 p, double rx, double ry, double borda, double f, double dureza, double zmin, double zfaixa) { Quadro::Ret k = Q.corte(p.x, p.y, rx * borda, ry * borda); if (!k || f <= 0) return; F3 cs = rgb(Q.tons.csombra), m = F3(1, 1, 1) - cs; bool tz = zmin > -1e8 && !Q.z.vazia(); for (int y = k.y0; y < k.y1; y++) { double dy = (y / Q.e - p.y) / ry; float* o = Q.a.em(k.x0, y); for (int x = k.x0; x < k.x1; x++, o += 3) { double dx = (x / Q.e - p.x) / rx; float g = float(std::exp(-(dx * dx + dy * dy) * dureza) * f); if (tz) g *= float(limita((*Q.z.em(x, y) - zmin) / zfaixa, 0., 1.)); if (g > .002f) { o[0] *= 1 - g * m.x; o[1] *= 1 - g * m.y; o[2] *= 1 - g * m.z; } } } }
/// desenha fn (unidade local, origem no pe, y para baixo) com volume, sombra do sol e o cenario tapando o que esta atras
inline void sprite(Quadro& Q, const Mat& m, const Desenho& fn, Caixa box = {-1.7, 1.7, -4.0, .35}, const Sp& o = {}) {
  if (!m.ok || o.alfa_ <= 0) return; double e = Q.e, a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9; for (double x : {box.x0, box.x1}) for (double y : {box.y0, box.y1}) { V2 p = m.tela({x, y}) * e; a0 = min(a0, p.x); a1 = max(a1, p.x); b0 = min(b0, p.y); b1 = max(b1, p.y); }
  auto it = [](double v) { return int(limita(v, -1e6, 1e6)); }; int X0 = max(it(std::floor(a0 - 4)), -Q.W / 2), Y0 = max(it(std::floor(b0 - 4)), -Q.H / 2), X1 = min(it(std::ceil(a1 + 4)), Q.W * 3 / 2), Y1 = min(it(std::ceil(b1 + 4)), Q.H * 3 / 2), w = X1 - X0, h = Y1 - Y0; if (w < 2 || h < 2 || X0 >= Q.W || X1 <= 0 || Y0 >= Q.H || Y1 <= 0) return;
  TelaEmprestada T(w, h); Canvas& c = *T; c.translate(-X0, -Y0); c.scale(e); { M23 k = m.M; k.e = m.p0.x; k.f = m.p0.y; c.concat(k); } V2 l = m.I * Q.luz2d; LUZ() = l * (1 / (tam(l) + 1e-9)); c.save(); fn(c); while (!c.pilha.empty()) c.restore(); if (c.sx1 <= c.sx0 || c.sy1 <= c.sy0) return;
  // so o pedaco pintado, com folga em volta para as bordas macias
  double d = limita(m.D * e, 4., 600.); int fo = int(d * .5) + 4, cx = max(0, c.sx0 - fo), cy = max(0, c.sy0 - fo), cw = min(w, c.sx1 + fo) - cx, ch = min(h, c.sy1 + fo) - cy; Img al(cw, ch, 1); for (int y = max(cy, c.sy0); y < min(cy + ch, c.sy1); y++) { const float* s = &c.px[(size_t(y) * w + c.sx0) * 4 + 3]; float* t = al.em(c.sx0 - cx, y - cy); for (int x = c.sx0; x < c.sx1; x++, s += 4) *t++ = *s; } int ox = X0 + cx, oy = Y0 + cy;
  const Tons& tn = Q.tons; double zc = o.chao_ > -1e8 ? o.chao_ : m.P.z, dz = m.P.z - zc;
  if (o.sombra_ > 0 && tn.csombra != "nao" && d > 9) {   // sombra projetada: cada ponto (u, altura) do desenho cai no chao seguindo o sol
    V3 ld = Q.sol / max(-Q.sol.z, .15); array<V2, 4> A, O; bool ok = true; double k = .5; double qx[4] = {double(ox), double(ox + cw), double(ox + cw), double(ox)}, qy[4] = {double(oy), double(oy), double(oy + ch), double(oy + ch)}; double mx0 = 1e9, my0 = 1e9, mx1 = -1e9, my1 = -1e9;
    for (int i = 0; i < 4; i++) { V2 u = m.I * (V2{qx[i] / e, qy[i] / e} - m.p0); double hh = m.kv ? -u.y * m.U / m.kv + dz : u.y < 0 ? max(-u.y * m.U + dz, 0.) : dz; V3 W = m.P + m.dirs * (u.x * m.U) + ld * hh; W.z = zc; Visto v = projeta(m.c, W); ok = ok && v.z > .3; O[i] = v.p * (e * k); A[i] = {qx[i] - ox, qy[i] - oy}; mx0 = min(mx0, O[i].x); my0 = min(my0, O[i].y); mx1 = max(mx1, O[i].x); my1 = max(my1, O[i].y); }
    if (ok && mx1 - mx0 < 6e3 && my1 - my0 < 6e3) {
      int bx0 = max(it(std::floor(mx0 - 6)), 0), by0 = max(it(std::floor(my0 - 6)), 0), bx1 = min(it(std::ceil(mx1 + 6)), int(Q.W * k)), by1 = min(it(std::ceil(my1 + 6)), int(Q.H * k));
      if (bx1 - bx0 > 2 && by1 - by0 > 2) {
        array<V2, 4> B; for (int i = 0; i < 4; i++) B[i] = O[i] - V2{double(bx0), double(by0)}; auto H = quatro(B, A); Img s2(bx1 - bx0, by1 - by0, 1); double rd = max(1., min(cw / max(1., mx1 - mx0), ch / max(1., my1 - my0))); Img am = rd > 1.6 ? redimensiona(al, max(2, int(cw / rd)), max(2, int(ch / rd))) : Img(); const Img& f = am.vazia() ? al : am; double fx = double(f.w) / cw, fy = double(f.h) / ch;
        paralelo(s2.h, [&](int y) { float* t = s2.em(0, y); for (int x = 0; x < s2.w; x++) { double g = H[6] * x + H[7] * y + H[8]; if (g <= 1e-9) continue; double u = (H[0] * x + H[1] * y + H[2]) / g, v = (H[3] * x + H[4] * y + H[5]) / g; if (u >= 0 && v >= 0 && u < cw && v < ch) pega(f, float(u * fx - .5), float(v * fy - .5), t + x); } }, 16);
        Macia S2(s2, max(.6, d * k * .022 * (1 + dz * 2))); float fs = float(min(o.sombra_ * 1.4, .82) * o.alfa_); F3 mc = F3(1, 1, 1) - rgb(tn.csombra); bool tz = !Q.z.vazia() && o.prof_; const Cam& C = m.c;
        paralelo(min(Q.H, by1 * 2) - by0 * 2, [&](int i) { int y = i + by0 * 2; float* p = Q.a.em(bx0 * 2, y); for (int x = bx0 * 2, fim = min(Q.W, bx1 * 2); x < fim; x++, p += 3) { float s = S2.em((x - bx0 * 2 + .5) / 2 - .5, (i + .5) / 2 - .5); if (s < .004f) continue; if (tz) { double dw = C.R.a.z * ((x / e - 540) / C.f) + C.R.b.z * ((y / e - 960) / C.f) + C.R.c.z, zg = dw < -1e-4 ? (zc - C.C.z) / dw : 1e6; s *= float(limita(1 - (std::fabs(*Q.z.em(x, y) - zg) / (.10 * zg + .12) - 1) * 2, 0., 1.)); } s *= fs; p[0] *= 1 - s * mc.x; p[1] *= 1 - s * mc.y; p[2] *= 1 - s * mc.z; } }, 16);
      }
    }
    double k_ = max(0., 1 - dz / 1.2) * min(1., o.sombra_ * 1.6) * o.alfa_; if (k_ > 0) { Visto v = projeta(m.c, {m.P.x, m.P.y, zc}); double rx = .40 * m.D * (1 + dz * .4), ry = max(rx * max(.24, std::fabs(m.c.R.c.z) + .14), 2.); mancha(Q, v.p, rx, ry, 1.8, k_ * .62, 2.2, o.prof_ ? v.z - .8 : -1e9, .4); }
  }
  double n = tam(Q.luz2d) + 1e-6, ux = Q.luz2d.x / n, uy = Q.luz2d.y / n; std::unique_ptr<Macia> m1, m2, m3; if (o.vol_) { m1 = std::make_unique<Macia>(al, max(.6, .105 * d)); m2 = std::make_unique<Macia>(al, max(.6, .030 * d)); m3 = std::make_unique<Macia>(al, .10 * d + .4); }
  F3 es = F3(1, 1, 1) - rgb(tn.esc), lu = rgb(tn.luz), am = tn.amb * float(o.brilho_); float A = float(o.alfa_), ks = float(o.ks_), kr = float(o.kr_), zf = float(max(m.z - o.frente_ * .5, .1)), zl = float(m.z - .10 - o.frente_); bool tz = o.prof_ && !Q.z.vazia(); int y0 = max(0, Y0 + c.sy0), y1 = min(Q.H, Y0 + c.sy1), x0 = max(0, X0 + c.sx0), x1 = min(Q.W, X0 + c.sx1);
  paralelo(max(0, y1 - y0), [&](int i) { int y = y0 + i; const float* s = &c.px[(size_t(y - Y0) * w + (x0 - X0)) * 4]; float* p = Q.a.em(x0, y); for (int x = x0; x < x1; x++, s += 4, p += 3) { float a = s[3]; if (a <= .001f) continue; F3 co(s[0], s[1], s[2]); double lx = x - ox, ly = y - oy;
      if (o.vol_) { float e1 = a * limita(1 - m1->em(lx - ux * .17 * d, ly - uy * .17 * d), 0.f, 1.f), c1 = a * limita(1 - m2->em(lx + ux * .050 * d, ly + uy * .050 * d), 0.f, 1.f); if (e1 > .001f) { e1 = std::pow(e1, 1.25f) * ks; co = co * F3(1 - e1 * es.x, 1 - e1 * es.y, 1 - e1 * es.z); } if (c1 > .001f) { c1 = std::pow(c1, 1.6f) * kr * limita(m3->em(lx, ly) * 2.2f - .75f, 0.f, 1.f); co = co + (F3(a, a, a) - co) * c1 * lu; } co = co * am; }
      if (tz) { float g = limita((*Q.z.em(x, y) - zl) / .06f, 0.f, 1.f); if (g <= 0) continue; a *= g; co = co * g; } float b = 1 - a * A; p[0] = p[0] * b + co.x * A; p[1] = p[1] * b + co.y * A; p[2] = p[2] * b + co.z * A; if (!Q.top.vazia()) { float* t = Q.top.em(x, y); for (int k = 0; k < 4; k++) t[k] *= b; } if (a * A > .4f && !Q.zf.vazia()) *Q.zf.em(x, y) = zf; } }, 16);
}
inline void sprite(Quadro& Q, double q, V3 P, double U, const Desenho& fn, Caixa box = {-1.7, 1.7, -4.0, .35}, const Sp& o = {}) { sprite(Q, Mat(Q, q, P, U), fn, box, o); }
/// desenho colado num plano de pe no mundo (acompanha o angulo da camera). dirx = para onde vai o x do desenho
inline void parede(Quadro& Q, double q, V3 P, double U, const Desenho& fn, Caixa box, V3 dirx = {1, 0, 0}, Sp o = Sp().ks(.12).kr(.08).frente(.12)) { Mat m(Q, q, P, U); if (!m.ok) return; V2 b = projeta(m.c, P + dirx * U).p - m.p0; m.eixos(b, {m.M.c, m.M.d}); m.dir = m.dirs = dirx; sprite(Q, m, fn, box, o.sombra(0)); }
// ------------------------------------------------------------------ quem fica de pe na cena
struct EmPe { virtual ~EmPe() {} virtual V3 onde(double q) const = 0; virtual void desenha(Quadro& Q, double q, const Sp& o) const = 0; void desenha(Quadro& Q, double q) const { desenha(Q, q, Sp()); } };
typedef vector<const EmPe*> Fila;
template <class T> void entra(Fila& f, const T& x) { if constexpr (std::is_base_of_v<EmPe, T>) f.push_back(&x); else for (auto& y : x) { if constexpr (std::is_pointer_v<std::decay_t<decltype(y)>>) f.push_back(y); else entra(f, y); } }
/// desenha todos, do mais longe para o mais perto. Aceita ator, bicho e lista deles, misturados: pinta(Q, q, plateia, otis, emu)
template <class... A> void pinta(Quadro& Q, double q, const A&... x) { Fila f; (entra(f, x), ...); vector<pair<double, const EmPe*>> L; for (auto p : f) L.push_back({-Q.proj(q, p->onde(q)).z, p}); std::stable_sort(L.begin(), L.end(), [](auto& a, auto& b) { return a.first < b.first; }); for (auto& p : L) p.second->desenha(Q, q); }
struct Ator;
/// o que chega ao desenho da mao, de tras e da frente. E, D = maos; cE, cD = cotovelos (origem na cabeca, y para baixo)
struct EmCena { const Ator& s; const Quadro& Q; double q; const Esqueleto& d; const MatTela& m; V2 Hc, E, D, cE, cD; V2 L(V3 p) const { return m.loc(p * m.U) - Hc; } double fundo(V3 p) const { return ponto(p * m.U - m.c.C, m.c.R.c) / m.U; } };   // L: ponto do esqueleto (em cabecas) no sistema do desenho; fundo: distancia da lente, em cabecas
typedef function<void(Canvas&, const EmCena&)> NaMao;
struct Op {
  OPCAO(double, U, .60)                       // tamanho da cabeca, em metros
  OPCAO(int, sem, 0)                          // jeito proprio: muda piscada e balanco
  OPCAO(string, pes, "passo")                 // passo (anda sozinho), fixo, livre (no ar), sentado
  OPCAO(vector<OlharEm>, olhar, {})           // cabeca e olhos seguem o ponto. {quadro, nullptr} solta
  OPCAO(double, treme, 0)                     // medo
  OPCAO(Alvo, liE, {}) OPCAO(Alvo, liD, {})   // ponto do mundo onde a mao prende (com wE e wD no gesto)
  OPCAO(function<double(double)>, mE, {}) OPCAO(function<double(double)>, mD, {})   // mao aberta 0..1
  OPCAO(Alvo, base, {})                       // anda dentro de algo que se move
  OPCAO(double, apaga, 0)                     // recua a cor (figurante)
  OPCAO(function<bool(double)>, semchapeu, {})
  OPCAO(NaMao, tras, {}) OPCAO(NaMao, meio, {}) OPCAO(NaMao, frente, {})   // objeto atras do corpo, entre o corpo e a cabeca, por cima de tudo
  OPCAO(function<void(Pose&, double)>, extra, {})   // ultimo retoque na pose
  OPCAO(double, sombra, .5) OPCAO(double, chao, -1e9) OPCAO(double, tombo, 13) OPCAO(double, f, 2.7) OPCAO(double, Lp, 1.06) OPCAO(double, h, 1) OPCAO(bool, pisca, true) OPCAO(bool, anda, true) OPCAO(Caixa, box, (Caixa{-2.2, 2.2, -4.6, 1.7}))   // Lp = perna, h = altura do corpo
  double fala0 = 1, fala1 = 0; Op& fala(double a, double b) { fala0 = a; fala1 = b; return *this; }                                          // com expressao "fala", "grita" ou "ordem", a boca segue a voz
};
struct Ator : EmPe {
  string nome; const Personagem* ch; Op o; Caminho P; vector<CaraEm> caras; double q0 = 0; int n = 0; vector<V3> W, E, D, T, G2, ac; vector<array<double, 4>> S4; Serie psi, vel, fase, amp, cor, inc, fr, to, cab, vv, ss, ag, pu, wE, wD, bx, az; vector<V3> pE, pD, po[2]; vector<int> un, pis; Serie Xf, Yp, Wx, Wy;
  Ator(const string& nome_, Caminho P_, const Gestos& K, vector<CaraEm> caras_, double q0_, double q1, Op o_ = {}) : nome(nome_), ch(&personagem(nome_)), o(std::move(o_)), P(std::move(P_)), caras(std::move(caras_)) {
    q0 = q0_ - 24; n = int(q1 - q0 + 4); double U = o.U_; for (int i = 0; i < n; i++) W.push_back(P.f ? P.f(max(q0 + i, q0_ - 2)) : entre(P.k, q0 + i)); vector<V3> V = muda(W); Serie V2_(n); for (int i = 0; i < n; i++) { V[i] = V[i] * 30.; V[i].z = 0; V2_[i] = tam(V[i]); }
    // rumo: vira para onde anda; parado, volta ao rumo pedido
    Serie r = coluna(alvo(K, "r", q0, n, {}, 10, false), 0); for (auto& x : r) x = rad(x); if (o.anda_ && o.pes_ == "passo") { Serie k(n), a(n), b(n); for (int i = 0; i < n; i++) k[i] = limita((V2_[i] - .22) / .35, 0., 1.); k = sino(k, 3); for (int i = 0; i < n; i++) { a[i] = std::sin(r[i]) * (1 - k[i]) + V[i].x / (V2_[i] + 1e-6) * k[i]; b[i] = -std::cos(r[i]) * (1 - k[i]) + V[i].y / (V2_[i] + 1e-6) * k[i]; } a = sino(a, 3.5); b = sino(b, 3.5); for (int i = 0; i < n; i++) { r[i] = std::atan2(a[i], -b[i]); if (i) r[i] = r[i - 1] + (resto(r[i] - r[i - 1] + PI, 2 * PI) - PI); } }
    psi = mola(r, 1.9, .72, 0); Serie gi = muda(psi); vel.resize(n); fase.resize(n); double s = 0; Serie am(n), cr = sino(V2_, 3); cor.resize(n); for (int i = 0; i < n; i++) { double g = std::fabs(gi[i]) * 30 * U * .42; vel[i] = max(V2_[i], g > .10 ? g : 0); s += vel[i] / 30 / (interp(V2_[i], {0, 1.2, 2.4, 4.}, {.80, 1.05, 1.75, 2.5}) * U / .60); fase[i] = s; am[i] = limita(vel[i] / .16, 0., 1.); cor[i] = limita((cr[i] - 2) / 1.2, 0., 1.); } un = {0}; for (int i = 1; i < n; i++) if (fase[i] - fase[i - 1] > 1e-7) un.push_back(i); amp = sino(am, 2.2); for (auto& x : amp) x = o.pes_ == "passo" ? limita(x, 0., 1.) : 0;
    for (int i : un) { Xf.push_back(fase[i]); Yp.push_back(psi[i]); Wx.push_back(W[i].x); Wy.push_back(W[i].y); }
    double f = o.f_; E = mola(alvo(K, "E", q0, n, G::mao(-.42, .98, -1)), f * 1.05, .50, -.8); D = mola(alvo(K, "D", q0, n, G::mao(.42, .98, 1)), f * .98, .50, -.8); auto A = [&](const char* k, double fk, double z, double r_) { return mola(coluna(alvo(K, k, q0, n, {}, 5, string(k) != "v"), 0), f * fk, z, r_); };
    inc = A("inc", .85, .52, -.9); fr = A("fr", .85, .52, -.8); to = A("to", .8, .55, -.8); cab = A("cab", .95, .45, -.5); vv = A("v", 1.05, .62, -.3); ss = A("s", 1.05, .62, -.3); ag = A("ag", .95, .48, -.7); pu = coluna(alvo(K, "pula", q0, n, {}), 0); wE = coluna(alvo(K, "wE", q0, n, {}, 6), 0); wD = coluna(alvo(K, "wD", q0, n, {}, 6), 0); pE = mola(alvo(K, "pE", q0, n, {-.17, 0, 0}, 5, false), f, .5, -.5); pD = mola(alvo(K, "pD", q0, n, {.17, 0, 0}, 5, false), f, .5, -.5);
    ac = muda(sino(V, 1.5)); for (auto& v : ac) for (int j = 0; j < 3; j++) v[j] = limita(v[j] * 30, -30., 30.); ac = mola(ac, 2.2, .4, 0); for (auto& v : ac) v = v * (.02 / U); az = muda(muda(sino(coluna(W, 2), 1.2))); for (auto& x : az) x = limita(x * 900, -40., 40.); az = mola(az, 2.6, .35, 0);
    // olhar: angulo da cabeca ate o ponto, com mola
    T.assign(n, {}); if (!o.olhar_.empty()) for (int i = 0; i < n; i++) { const Alvo* a = nullptr; for (auto& x : o.olhar_) if (x.q <= max(q0 + i, o.olhar_[0].q)) a = &x.p; if (!a || !*a) continue; V3 d = (*a)(q0 + i) - (W[i] + V3(0, 0, (o.Lp_ + .95 * ch->h * o.h_ + .45) * U)); double y = (resto(std::atan2(d.x, -d.y) - psi[i] + PI, 2 * PI) - PI); T[i] = {limita(y, -1.35, 1.35), limita(std::atan2(d.z, std::hypot(d.x, d.y)), -.75, .75), 1}; } T = mola(T, 2.4, .62, -.2);
    if (caras.empty()) caras.push_back({q0_, "neutro"}); Serie S[4], g[2]; for (int i = 0; i < n; i++) { const Rosto& c = rosto_em(q0 + i); for (int j = 0; j < 4; j++) S[j].push_back(c.s[j]); g[0].push_back(c.g.x); g[1].push_back(c.g.y); } for (auto& x : S) x = mola(x, 3.6, .42, .6); for (auto& x : g) x = mola(x, 4.2, .7, 0); for (int i = 0; i < n; i++) { S4.push_back({S[0][i], S[1][i], S[2][i], S[3][i]}); G2.push_back({g[0][i], g[1][i], 0}); }
    Dado R(o.sem_ * 7 + (long long)Fonte::letras(nome).size()); double q = q0 + R.inteiro(26, 60); while (o.pisca_ && q < q1) { pis.push_back(int(q)); int a = R.inteiro(38, 90), b = R.inteiro(60, 100); q += R.escolhe(vector<int>{a, b, 7}); }
    Serie x(n), y(n); for (int i = 0; i < n; i++) x[i] = conta(q0 + i).baixa; for (int i = 0; i < n; i++) { y[i] = x[i]; for (int k = -3; k <= 3; k++) y[i] = max(y[i], x[limita(i + k, 0, n - 1)]); } bx = sino(y, 1.6);
    // cotovelo: a direcao da dobra anda macia no tempo, para nao virar de lado de um quadro para o outro
    vector<V3> w[2]; for (int i = 0; i < n; i++) { Esqueleto e = conta(q0 + i); for (int k = 0; k < 2; k++) w[k].push_back(e.bracos[k].w); } for (int k = 0; k < 2; k++) po[k] = sino(w[k], 2.6);
  }
  int indice(double q) const { return int(std::lround(limita(q - q0, 0., n - 1.))); }
  V3 onde(double q) const override { return W[indice(q)]; }
  const Rosto& rosto_em(double q) const { const Rosto* r = &Cara::pronta("neutro"); for (auto& c : caras) if (q >= c.q) r = &c.c.r; return *r; }
  /// rosto do quadro com piscada, sobrancelha de mola e boca da voz
  Rosto cara(double q, double& tr) const {
    int i = indice(q); Rosto f = rosto_em(q); f.s = S4[i]; f.g = {G2[i].x + .10 * std::sin(q * .03 + o.sem_), G2[i].y}; double t = -999; for (size_t k = 0; k < caras.size(); k++) if (caras[k].q <= q) t = k ? caras[k].q : -999; tr = q - t; bool aberto = f.o != "feliz" && f.o != "dorme"; for (int a : pis) if (a <= q && q < a + 4 && aberto && f.o != "fecho") { f.o = (q == a || q == a + 3) && f.o == "lido" ? "sono" : "fecho"; f.od.clear(); } if (tr == 0 && aberto) { f.o = "fecho"; f.od.clear(); }
    if ((f.b == "falo" || f.b == "grito") && o.fala0 <= q && q <= o.fala1 && !BOCA().empty()) f.fala = BOCA()[size_t(limita(q, 0., BOCA().size() - 1.))]; return f;
  }
  /// pe no mundo: preso no chao no apoio; calcanhar, planta, ponta, e so entao sai
  struct Pe { V2 p; double alto, rumo, inc; bool apoio; };
  Pe pe(int i, int lado) const {
    double ap = .60 - .24 * cor[i], dl = lado > 0 ? .5 : 0, ph = fase[i] + dl, k = std::floor(ph), u = ph - k; auto onde_ = [&](double f, double& y) { f -= dl; y = interp(f, Xf, Yp); return V2{interp(f, Xf, Wx) + std::cos(y) * lado * .115 * o.U_, interp(f, Xf, Wy) + std::sin(y) * lado * .115 * o.U_}; }; double ya, yb; V2 a = onde_(k + ap / 2, ya), b = onde_(k + 1 + ap / 2, yb);
    if (u < ap) { double v = u / ap; return {a, 0, ya, -20 * max(0., 1 - v / .16) + 34 * suav((v - .62) / .38), true}; } double t = (u - ap) / (1 - ap), e = t * t * (3 - 2 * t); return {a * (1 - e) + b * e, std::sin(PI * std::pow(t, .86)) * (.15 + .42 * cor[i]), ya * (1 - e) + yb * e, 34 + 16 * std::sin(PI * min(1., t * 1.6)) - 54 * suav((t - .25) / .75), false};
  }
  /// esqueleto do quadro, em cabecas
  Esqueleto quadro(double q) const { Esqueleto d = conta(q); if (!o.base_) return d; V3 k = o.base_(q) / o.U_; for (V3* p : {&d.P, &d.H, &d.M, &d.N, &d.Hc}) *p += k; for (auto* g : {&d.pernas, &d.bracos}) for (auto& j : *g) { j.a += k; j.j += k; j.b += k; } return d; }
  Esqueleto conta(double q) const {
    int i = indice(q); const V3 UP(0, 0, 1); const double U = o.U_, t = q / 30, r = o.sem_ * 1.7, tr = o.treme_ * (std::sin(q * 2.6 + r) * .5 + std::sin(q * 4.1 + r) * .5), am = amp[i], co = cor[i], fs_ = fase[i], Lp = o.Lp_, ps = psi[i], res = std::sin(t * 2.5 + r), pul = pu[i], agh = limita(ag[i], -.12, 1.), agp = max(agh, 0.), wa = ch->wa; V3 P0 = W[i] / U; M3 B = base_de(ps); V3 S = B.a, F_ = B.b; double onda = std::sin(2 * PI * fs_); V3 Ti = T[i]; double ko = limita(Ti.z, 0., 1.), yaw = vv[i] * 4.2 * (1 - ko) + Ti.x, pit = -ss[i] * 5 * (1 - ko) + Ti.y;
    // quadril: sobe e desce no passo, vai para cima da perna de apoio, gira junto da perna que avanca
    double bal = onda * am, ppsi = ps + rad(9 + 7 * co) * bal, hz = Lp * (1 - .44 * agp) - .035 * am - (.02 + .075 * co) * am * std::cos(4 * PI * (fs_ - .08)) + .006 * res; V3 H = P0 + UP * (hz + pul) + S * (-.045 * bal * (1 - co) + .010 * std::sin(t * 1.7 + r)) - F_ * (.20 * agp);
    double fr_ = rad(fr[i] + am * (4 + 13 * co) + 26 * agp + 1.2 * std::sin(t * 1.9 + r) + tr * 3) - ponto(ac[i], F_) * .5, in = rad(inc[i] + 2.5 * bal) - ponto(ac[i], S) * .4; struct Pz { int lado; V3 par, an; double yp, pr; bool apo; } pes[2]; double baixa = 0; bool passo = o.pes_ == "passo", livre = o.pes_ == "livre";
    for (int k = 0; k < 2; k++) {
      int lado = k ? 1 : -1; V3 off = k ? pD[i] : pE[i]; V3 par = P0 + S * off.x + UP * max(-off.y, 0.) + F_ * (.03 * lado); double yp = ps + lado * .22, pr = 0; bool apo = true; if (o.pes_ == "sentado") par = P0 + S * (lado * .16) + F_ * (Lp * .50); double a = lado < 0 ? amp[i] : amp[max(i - 5, 0)];   // um pe acerta o passo antes do outro, e sai do chao para isso
      if (a > .01) { Pe g = pe(i, lado); double sb = 4 * a * (1 - a); par = par * (1 - a) + V3(g.p.x / U, g.p.y / U, P0.z + g.alto) * a + UP * (.10 * sb); yp = yp * (1 - a) + (g.rumo + lado * .10) * a; pr = g.inc * a + 14 * sb; apo = g.apoio && a > .98; } if (off.y < -.05) apo = false;
      if (livre || pul > .03) { double v = livre ? 1 : suav(pul / .10); par = livre ? H + S * (lado * (.16 + .05 * std::sin(t * 3 + lado))) + F_ * (.10 * std::sin(t * 4.1 + lado * 1.5)) - UP * (Lp * .90) : par + UP * (pul * .9); pr = pr * (1 - v) + (34 + 8 * std::sin(t * 2.7 + lado)) * v; apo = false; }
      pes[k] = {lado, par, par + UP * (.085 + .16 * max(0., std::sin(rad(max(pr, 0.))))) - V3(std::sin(yp), -std::cos(yp), 0) * .02, yp, pr, apo};
    }
    M3 Bh = base_de(ppsi); for (auto& g : pes) if (g.apo && passo) { V3 d = H + Bh.a * (g.lado * ch->perna) - g.an; baixa = max(baixa, d.z - std::sqrt(max(Lp * Lp - d.x * d.x - d.y * d.y, .05))); }   // perna nunca estica: o quadril desce ate alcancar o pe de apoio
    Esqueleto d; d.baixa = baixa; if (bx.empty()) return d; H = H - UP * bx[i];
    // coluna em dois lances e peito que gira ao contrario do quadril
    double cpsi = ps - rad(8 + 6 * co) * bal + rad(to[i]) + .30 * yaw; M3 Rp = eixo(S, fr_ * .45) * eixo(F_, -in * .45) * Bh, Rc = eixo(S, fr_ * .9) * eixo(F_, -in) * base_de(cpsi); double est = (1 + .010 * res + limita(az[i] * .0022, -.07, .09)) * (1 - .08 * agp), cl = .95 * ch->h * o.h_ * est; V3 M = H + Rp.c * (cl * .45), N = M + Rc.c * (cl * .55);
    // mao presa em objeto longe: o corpo vai junto
    V3 dv; double nd = 0; for (int k = 0; k < 2; k++) { double lado = k ? 1 : -1, w = k ? wD[i] : wE[i]; const Alvo& li = k ? o.liD_ : o.liE_; if (li && w > .01) { V3 g = li(q) / U - (N + Rc.a * (lado * wa * .9) - Rc.c * .08); double L = tam(g); dv += g * (max(L - .96, 0.) * w / (L + 1e-6)); nd += w; } } if (nd > 0) { dv = dv / max(nd, 1.); dv = dv * min(1., .55 / (tam(dv) + 1e-6)); H = H + dv * V3(.45, .45, .25); M = M + dv * .7; N = N + dv; }
    // cabeca: compensa a inclinacao do corpo e olha para o alvo
    M3 Hb = base_de(ps + yaw * .92); double hp = pit * .85 - fr_ * .18 + rad(2.2 * std::sin(t * 1.3 + r) * .5 - am * 1.5 * std::cos(4 * PI * fs_)), hr = rad(cab[i] + tr * 4 + 1.0 * std::sin(t * 2.1 + r * 1.3)) + in * .35; M3 Rh = eixo(Hb.a, -hp) * eixo(Hb.b, -hr) * Hb; V3 pc = N + Rc.c * .03 + uni(Rc.c * .6 + Rh.c) * .045; d.P = P0; d.H = H; d.M = M; d.N = N; d.Rp = Rp; d.Rc = Rc; d.Rh = Rh; d.Hc = pc + Rh.c * .455; d.amp = am;
    for (int k = 0; k < 2; k++) { auto& g = pes[k]; Junta3& j = d.pernas[k]; j.lado = g.lado; j.a = H + Bh.a * (g.lado * ch->perna); j.b = g.an; V3 fp(std::sin(g.yp), -std::cos(g.yp), 0); j.j = ik3(j.a, j.b, Lp * .505, Lp * .505, uni(fp * .75 + F_ * .55 + S * (g.lado * .10))); j.R = eixo({std::cos(g.yp), std::sin(g.yp), 0}, rad(g.pr)) * base_de(g.yp); }
    M3 Rb = eixo(S, fr_ * .5) * eixo(F_, -in * .5) * base_de(cpsi); for (int k = 0; k < 2; k++) {
      double lado = k ? 1 : -1, w = k ? wD[i] : wE[i]; const vector<V3>& XX = k ? D : E; V3 X = XX[i]; const Alvo& li = k ? o.liD_ : o.liE_; double subir = suav((X.z + .15) / .9), solto = 1 - min(1., std::fabs(X.z + .98) * 1.5), sw = am * (.26 + .30 * co) * (-onda * lado) * solto; V3 sh = N + Rc.a * (lado * (wa * .92 - .02 * subir)) - Rc.c * (.105 - .06 * subir), y = X + V3(.012 * std::sin(t * 2.6 + lado + r), sw, .012 * std::sin(t * 3.1 + lado * 2 + r) + std::fabs(sw) * .22 + .34 * co * am * solto);
      if (y.z > -1.05 && y.z < -.02) { double ra = wa + (ch->wb - wa) * limita(-y.z, 0., 1.) + .10, kk = std::hypot(y.x / ra, y.y / (ra * .86)); if (kk < 1 && y.y >= -.02) { y.x /= max(kk, .2); y.y /= max(kk, .2); } } else if (y.z >= -.02) { V3 c(0, .02, .49), e = y - c; double kk = tam(e); if (kk < .66) y = c + e * (.66 / max(kk, .1)); }   // nada de mao dentro do corpo ou da cabeca
      V3 b = N + Rb.a * (lado * y.x) + Rb.b * y.y + Rb.c * y.z; if (li && w > .001) b = b * (1 - w) + li(q) / U * w; b = b + V3(tr * .05, 0, tr * .03); double alto = suav(((b - sh).z + .12) / .45), perto = limita(1 - ponto(b - sh, Rb.a) * lado / .45, 0., 1.); V3 pl = po[k].empty() ? uni(UP * -(.95 - .45 * alto) - F_ * (.55 - .25 * alto) + Rb.a * (lado * (.30 + .75 * alto + .35 * perto))) : po[k][i]; Junta3& j = d.bracos[k]; j.lado = lado; j.a = sh; j.j = ik3(sh, b, .53, .53, pl); j.b = b; V3 u = uni(b - sh); j.w = uni((j.j - sh) - u * ponto(j.j - sh, u)); V3 fb = uni(b - j.j), pa = uni(Rb.a * (-lado * (1 - alto * .9)) + F_ * (alto + .25)); pa = uni(pa - fb * ponto(pa, fb)); j.R = {cruz(fb, pa), pa, fb};
      const auto& mm = k ? o.mD_ : o.mE_; j.ab = mm ? mm(q) : limita(.45 + tam(X - XX[max(i - 1, 0)]) * 4 + .4 * alto, 0., 1.) * (1 - .95 * min(1., w * 1.3));
    }
    return d;
  }
  /// do esqueleto para o desenho 2D visto pela camera do quadro
  struct Pronto { Pose p; MatTela m; V2 Hc, E, D, cE, cD; Esqueleto d; };
  Pronto desenho(const Quadro& Q, double q) const {
    Pronto R; Esqueleto& d = R.d; d = quadro(q); double U = o.U_; R.m = MatTela(Q, q, d.P * U, U, o.tombo_); const Cam& c = R.m.c; auto L0 = [&](V3 p) { return R.m.loc(p * U); }; V2 Hc = R.Hc = L0(d.Hc); auto L = [&](V3 p) { return L0(p) - Hc; }; auto fundo = [&](V3 p) { return ponto(p * U - c.C, c.R.c) / U; }; Pose& p = R.p; p.q = q;
    auto gira = [&](const M3& M, V3 o_, double& pt) { V3 v = c.C / U - o_; pt = std::asin(limita(ponto(uni(v), M.c), -1., 1.)); return std::atan2(ponto(v, M.a), ponto(v, M.b)); };   // 0 = de frente para a lente, pi = de costas
    double gp, bp, gy = gira(d.Rh, d.Hc, gp), by = gira(d.Rc, d.N, bp); p.vira = limita(-.21 * std::sin(gy), -.2, .2); p.sobe = limita(.17 * std::sin(gp), -.10, .15); p.hp = -p.sobe * 60; if (std::fabs(gy) > 1.95) { p.costas = gy < 0 ? 1 : -1; p.nuca = true; } p.giro = limita(-.21 * std::sin(by), -.2, .2); p.corpoCostas = std::fabs(by) > 1.75;
    V2 t = L0(d.Hc + d.Rh.c * .4) - Hc, N = L0(d.N), H = L0(d.H), v = N - H; p.ang = tam(t) > .12 ? tombo_de(t) : 0; p.h = limita(tam(v) / .95, .42, 1.6); p.corpo = N - Hc; p.corpoAng = tam(v) > .2 ? tombo_de(v) : 0; double zt = fundo((d.N + d.H) * .5); int k0 = fundo(d.pernas[0].j) >= fundo(d.pernas[1].j) ? 0 : 1;
    for (int k : {k0, 1 - k0}) { auto& g = d.pernas[k]; V3 f = g.R.b; double la = ponto(f, c.R.a); p.pernas.push_back({g.lado, L(g.a), L(g.j), L(g.b - V3(0, 0, .07)), (la < 0 ? -1 : 1) * limita(std::fabs(la) * 1.15, .45, 1.), graus(std::asin(limita(-f.z, -1., 1.)))}); }
    for (auto& g : d.bracos) { V2 b = L(g.b), j = L(g.j); double zf = fundo(g.b) * .6 + fundo(g.j) * .4; p.bracos.push_back({g.lado, L(g.a), j, b, g.ab, .060, .060, zf > zt + .10 ? -1 : tam(b) < .62 ? 2 : 1}); (g.lado < 0 ? R.E : R.D) = b; (g.lado < 0 ? R.cE : R.cD) = j; }
    double tr, ini = -999; p.cara = cara(q, tr); if (tr < 40) { p.rebO = reb(tr); p.rebB = reb(tr, .42, .74); } for (auto& x : caras) if (x.q <= q) ini = max(ini, x.q); p.rebC = 1 - .075 * (1 - reb(q - ini, 1, .62, .32)); if (o.semchapeu_ && o.semchapeu_(q)) p.semchapeu = true; if (o.extra_) o.extra_(p, q); return R;
  }
  using EmPe::desenha;
  void desenha(Quadro& Q, double q, const Sp& s) const override {
    Pronto R = desenho(Q, q); if (!R.m.ok) return; int i = indice(q); V3 p0 = W[i]; if (o.base_) p0 += o.base_(q); EmCena ec{*this, Q, q, R.d, R.m, R.Hc, R.E, R.D, R.cE, R.cD}; for (auto k : {pair{&Pose::tras, &o.tras_}, pair{&Pose::meio, &o.meio_}, pair{&Pose::frente, &o.frente_}}) if (*k.second) R.p.*k.first = [&ec, k](Canvas& c) { (*k.second)(c, ec); };
    if (o.sombra_ > 0 && o.pes_ == "passo") for (auto& g : R.d.pernas) { V3 b = g.b * o.U_; double k = max(0., 1 - max(0., b.z - p0.z - .09 * o.U_) / .22) * .80 * min(1., o.sombra_ * 2); Visto v = projeta(R.m.c, {b.x, b.y, p0.z}); if (k <= 0 || v.z < .3) continue; double rx = .19 * R.m.D; mancha(Q, v.p, rx, rx * limita(std::fabs(R.m.c.R.c.z) * 1.1 + .22, .25, 1.), 2, k, 2, v.z - .5, .3); }   // contato: uma mancha macia sob cada sola
    Sp k = s; k.sombra(o.sombra_); if (o.chao_ > -1e8) k.chao(o.chao_); R.m.P = p0;
    sprite(Q, R.m, [&](Canvas& c) { boneco(c, *ch, R.p, R.Hc.x, R.Hc.y, 1); if (o.apaga_ > 0) { float a = float(o.apaga_), b = 1 - a; for (int y = c.sy0; y < c.sy1; y++) { float* p = &c.px[(size_t(y) * c.w + c.sx0) * 4]; for (int x = c.sx0; x < c.sx1; x++, p += 4) if (p[3] > 0) { float l = (.30f * p[0] + .59f * p[1] + .11f * p[2]) * a; p[0] = min(p[3], l + b * p[0] + .02f * a * p[3]); p[1] = min(p[3], l + b * p[1] + .03f * a * p[3]); p[2] = min(p[3], l + b * p[2] + .07f * a * p[3]); } } } }, o.box_, k);
  }
};
// ------------------------------------------------------------------ plateia
/// esta pessoa entra na frente da lente em algum momento?
inline bool tapa(const Clipe& C, V3 P, double q0, double q1, double alt = 1.6, double perto = 3.4, double meio = 430) { for (double q = q0; q <= q1; q += 3) { Cam c = posec(C, q); for (double h : {.2, alt}) { Visto v = projeta(c, P + V3(0, 0, h)); if (v.z > .05 && v.z < perto && std::fabs(v.p.x - 540) < meio + v.f * .35 / v.z && v.p.y > -300 && v.p.y < 2300) return true; if (v.z <= .05 && std::hypot(c.C.x - P.x, c.C.y - P.y) < .8) return true; } } return false; }
struct CarasEm { double q; vector<Cara> c; template <class A> CarasEm(A q_, vector<Cara> c_) : q(double(q_)), c(std::move(c_)) {} template <class A> CarasEm(A q_, const char* n) : q(double(q_)), c{Cara(n)} {} };
struct Virada { double q; V3 centro; Alvo olha; };
struct Tu { OPCAO(int, sem, 1) OPCAO(double, U, .60) OPCAO(Par, centro, Par(0, 0)) OPCAO(Alvo, alvo, {}) OPCAO(double, apaga, .55) OPCAO(vector<Virada>, depois, {}) OPCAO(double, perto, 3.4) double festa0 = 0, festa1 = 0; Tu& festa(double a, double b) { festa0 = a; festa1 = b; return *this; } };   // alvo = para onde olham; festa = pulam de braco para cima; depois = todos se viram para outro lugar
/// multidao: cada um com ritmo proprio, virada para o centro, com a cor recuada. Quem taparia a lente sai sozinho.
///   static auto T = turma(*Q.P, {"pal", "verm", "ruiva"}, lugares, 0, 134, {{0, {"uau", "sorri"}}, {96, {"susto", "medo"}}}, Tu().sem(2).U(.62));
inline vector<Ator> turma(const Clipe& C, const vector<string>& nomes, const vector<V3>& pos, double q0, double q1, const vector<CarasEm>& caras, const Tu& o = {}) {
  Dado R(o.sem_); vector<Ator> T; int j = -1; for (V3 P : pos) {
    if (tapa(C, P, q0, q1, 1.6, o.perto_)) continue; j++; double r = graus(std::atan2(o.centro_.first - P.x, -(o.centro_.second - P.y))); Gestos K; double e = -.44 + R.entre(-.05, .05), ra = r + R.entre(-12, 12), cb = R.entre(-4, 4); K[q0 - 30] = G().E(e, .98).D(.44, .98).r(ra).cab(cb);
    for (auto& d : o.depois_) { double rd = graus(std::atan2(d.centro.x - P.x, -(d.centro.y - P.y))); rd = ra + resto(rd - ra + 180, 360) - 180; K[d.q + R.inteiro(0, 9)].r(rd); ra = rd; }
    if (o.festa1 > o.festa0) { double q = o.festa0 + R.inteiro(0, 14); while (q < o.festa1) { int p = R.inteiro(9, 13); double a = .62 + R.um() * .15, b = .75 + R.um() * .3, c = .62 + R.um() * .15, d = .75 + R.um() * .3; K[q] = G().E(a, .12, b).D(c, .12, d).ag(.22).ramp(7); K[q + 4] = G().pula(.24 + R.um() * .16).ag(-.08).ramp(4); K[q + 8] = G().pula(0).ag(.12).ramp(4); q += p + 4; } }
    vector<CaraEm> c; for (auto& x : caras) { double a = x.q + (x.q > q0 ? R.inteiro(0, 7) : 0); c.push_back({a, x.c.size() > 1 ? R.escolhe(x.c) : x.c[0]}); } vector<OlharEm> ol; ol.push_back({q0, o.alvo_ ? o.alvo_ : Alvo(V3(o.centro_.first, o.centro_.second, 3))}); for (auto& d : o.depois_) ol.push_back({d.q + (j * 5) % 9, d.olha});
    T.emplace_back(nomes[size_t(j) % nomes.size()], Caminho(P), K, c, q0, q1, Op().U(o.U_ * R.entre(.94, 1.05)).sem(j * 3 + o.sem_).olhar(ol).apaga(o.apaga_)); }
  return T;
}
/// dentro de frente(...): choro e suor caindo do rosto
inline void lagrimas(Canvas& c, double q, double q0, double q1) { if (q >= q0 && q < q1) for (int sg : {-1, 1}) { double t = resto((q - q0) * .06 + (sg > 0 ? .5 : 0), 1); gota(c, sg * (.22 + .12 * t), .02 + .42 * t, 1.1, 1 - t); } }
inline void suor(Canvas& c, double q, double q0, double q1, double sg = 1) { if (q >= q0 && q < q1) { double t = resto((q - q0) / 22, 1); gota(c, sg * (.44 + .10 * t), -.22 + .42 * t * t, 1.35, min(1., (1 - t) * 2.5)); } }
