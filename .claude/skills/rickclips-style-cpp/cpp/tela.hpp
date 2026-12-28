// tela.hpp : desenho em vetor. Caminhos, contorno, degrade, recorte, desfoque e letra (le a fonte .ttf direto).
// A cor fica em 0..1 como na tela, com a transparencia ja multiplicada.
#pragma once
#include "base.hpp"
struct M23 {   // x' = a*x + c*y + e ; y' = b*x + d*y + f
  double a = 1, b = 0, c = 0, d = 1, e = 0, f = 0; V2 operator*(V2 p) const { return {a * p.x + c * p.y + e, b * p.x + d * p.y + f}; } double escala() const { return std::sqrt(std::fabs(a * d - b * c)); }
};
inline M23 operator*(const M23& m, const M23& n) { return {m.a * n.a + m.c * n.b, m.b * n.a + m.d * n.b, m.a * n.c + m.c * n.d, m.b * n.c + m.d * n.d, m.a * n.e + m.c * n.f + m.e, m.b * n.e + m.d * n.f + m.f}; }
inline M23 inversa(const M23& m) { double k = m.a * m.d - m.b * m.c; if (std::fabs(k) < 1e-18) k = 1e-18; M23 r{m.d / k, -m.b / k, -m.c / k, m.a / k}; r.e = -(r.a * m.e + r.c * m.f); r.f = -(r.b * m.e + r.d * m.f); return r; }
typedef vector<V2> Linha;
struct Path {
  string v; vector<V2> p;   // M L C (cubica) Z
  Path& moveTo(double x, double y) { v += 'M'; p.push_back({x, y}); return *this; } Path& moveTo(V2 a) { return moveTo(a.x, a.y); }
  Path& lineTo(double x, double y) { v += 'L'; p.push_back({x, y}); return *this; } Path& lineTo(V2 a) { return lineTo(a.x, a.y); }
  Path& cubicTo(double a, double b, double c, double d, double e, double f) { v += 'C'; p.push_back({a, b}); p.push_back({c, d}); p.push_back({e, f}); return *this; } Path& cubicTo(V2 a, V2 b, V2 c) { return cubicTo(a.x, a.y, b.x, b.y, c.x, c.y); }
  Path& quadTo(double a, double b, double c, double d) { V2 o = p.empty() ? V2{} : p.back(); return cubicTo(o.x + (a - o.x) * 2 / 3, o.y + (b - o.y) * 2 / 3, c + (a - c) * 2 / 3, d + (b - d) * 2 / 3, c, d); }
  Path& close() { v += 'Z'; return *this; } Path& addPath(const Path& o) { v += o.v; p.insert(p.end(), o.p.begin(), o.p.end()); return *this; }
  Path com(const M23& m) const { Path r = *this; for (auto& q : r.p) q = m * q; return r; }
  /// vira linhas retas curtas; fechada[i] diz se o contorno i fecha
  vector<Linha> linhas(const M23& m, double tol, vector<bool>* fechada = nullptr) const {
    vector<Linha> R; Linha L; size_t k = 0; V2 ini{}; auto fim = [&](bool f) { if (!L.empty()) { R.push_back(L); if (fechada) fechada->push_back(f); } L.clear(); };
    for (char c : v) {
      if (c == 'M') { fim(false); ini = m * p[k++]; L.push_back(ini); } else if (c == 'L') { if (L.empty()) L.push_back(ini); L.push_back(m * p[k++]); }
      else if (c == 'C') { if (L.empty()) L.push_back(ini); V2 a = L.back(), b = m * p[k], d = m * p[k + 1], e = m * p[k + 2]; k += 3; double s = max(tam(a - b * 2 + d), tam(b - d * 2 + e)); int n = limita(int(std::ceil(std::sqrt(.75 * s / tol))), 1, 64); for (int i = 1; i <= n; i++) { double t = double(i) / n, u = 1 - t; L.push_back(a * (u * u * u) + b * (3 * u * u * t) + d * (3 * u * t * t) + e * (t * t * t)); } }
      else if (c == 'Z') { fim(true); }
    }
    fim(false); return R;
  }
  /// o comeco do caminho, ate a fracao k do comprimento (linha que se desenha)
  Path trecho(double k) const { Path r; auto L = linhas({}, 1e-3); double t = 0; for (auto& l : L) for (size_t i = 1; i < l.size(); i++) t += tam(l[i] - l[i - 1]); double falta = t * limita(k, 0., 1.); for (auto& l : L) { if (falta <= 0) break; r.moveTo(l[0]); for (size_t i = 1; i < l.size() && falta > 0; i++) { double d = tam(l[i] - l[i - 1]); r.lineTo(d <= falta ? l[i] : l[i - 1] + (l[i] - l[i - 1]) * (falta / d)); falta -= d; } } return r; }
};
struct Degrade { int tipo = 0; V2 a, b; double r = 1; vector<array<float, 4>> cor; vector<float> pos; };   // 1 = em linha, 2 = redondo
struct Paint { F3 cor{1, 1, 1}; double alfa = 1; bool traco = false, redonda = true; double w = 1; Degrade sh; double borrao = 0; vector<double> tracejado; };
/// quanto cada ponto da tela esta coberto (0..1), num retangulo
struct Mascara { int x = 0, y = 0, w = 0, h = 0; vector<float> m; float em(int X, int Y) const { X -= x; Y -= y; return X < 0 || Y < 0 || X >= w || Y >= h ? 0.f : m[size_t(Y) * w + X]; } };
inline Mascara cobre(const vector<Linha>& P, int X0, int Y0, int X1, int Y1) {
  double a = 1e30, b = 1e30, c = -1e30, d = -1e30; for (auto& l : P) for (auto& q : l) { a = min(a, q.x); b = min(b, q.y); c = max(c, q.x); d = max(d, q.y); } Mascara M; if (!(c >= a) || !(d >= b)) return M;
  a = limita(a, -1e7, 1e7); b = limita(b, -1e7, 1e7); c = limita(c, -1e7, 1e7); d = limita(d, -1e7, 1e7); int x0 = max(X0, int(std::floor(a))), y0 = max(Y0, int(std::floor(b))), x1 = min(X1, int(std::ceil(c)) + 1), y1 = min(Y1, int(std::ceil(d)) + 1); if (x1 <= x0 || y1 <= y0) return M;
  M.x = x0; M.y = y0; M.w = x1 - x0; M.h = y1 - y0; M.m.assign(size_t(M.w) * M.h, 0.f); const int S = M.h < 260 ? 8 : 5; int N = M.h * S; vector<int> n(N + 1, 0); struct Ar { float x, dx; int a, b; int s; }; vector<Ar> A;
  for (auto& l : P) { size_t k = l.size(); if (k < 2) continue; for (size_t i = 0; i < k; i++) { V2 p = l[i], q = l[(i + 1) % k]; if (p.y == q.y) continue; int s = 1; if (p.y > q.y) { std::swap(p, q); s = -1; } double ya = (p.y - y0) * S - .5, yb = (q.y - y0) * S - .5; int i0 = max(0, int(std::ceil(ya))), i1 = min(N, int(std::ceil(yb))); if (i1 <= i0) continue; double dx = (q.x - p.x) / (yb - ya); A.push_back({float(p.x + (i0 - ya) * dx - x0), float(dx), i0, i1, s}); for (int j = i0; j < i1; j++) n[j + 1]++; } }
  for (int j = 0; j < N; j++) n[j + 1] += n[j]; struct Cz { float x; int s; }; vector<Cz> C(n[N]); vector<int> o(n.begin(), n.end() - 1); for (auto& e : A) { float x = e.x; for (int j = e.a; j < e.b; j++, x += e.dx) C[o[j]++] = {x, e.s}; }
  const float peso = 1.f / S; vector<float> D(M.w + 2);
  for (int y = 0; y < M.h; y++) {
    std::fill(D.begin(), D.end(), 0.f); float* m = &M.m[size_t(y) * M.w]; bool tem = false;
    for (int j = y * S; j < (y + 1) * S; j++) { int i0 = n[j], i1 = n[j + 1]; if (i1 - i0 < 2) continue; tem = true; std::sort(C.begin() + i0, C.begin() + i1, [](const Cz& u, const Cz& v) { return u.x < v.x; }); int w = 0; for (int i = i0; i < i1 - 1; i++) { w += C[i].s; if (!w) continue; float xa = limita(C[i].x, 0.f, float(M.w)), xb = limita(C[i + 1].x, 0.f, float(M.w)); if (xb <= xa) continue; int p = int(xa), q = int(xb); if (p == q) m[min(p, M.w - 1)] += (xb - xa) * peso; else { m[p] += (p + 1 - xa) * peso; if (q < M.w) m[q] += (xb - q) * peso; D[p + 1] += peso; D[q] -= peso; } } }
    if (tem) { float s = 0; for (int x = 0; x < M.w; x++) { s += D[x]; m[x] = min(1.f, m[x] + s); } }
  }
  return M;
}
/// o contorno (largura w) vira varios pedacos cheios, todos virados para o mesmo lado
inline vector<Linha> engrossa(const vector<Linha>& L, const vector<bool>& fecha, double w, bool redonda, double tol) {
  vector<Linha> R; double r = w / 2; int na = limita(int(std::ceil(PI / std::acos(limita(1 - tol / max(r, 1e-9), .2, .9995)))), 4, 48); auto poe = [&](Linha P) { double a = 0; for (size_t i = 0; i < P.size(); i++) { V2 u = P[i], v = P[(i + 1) % P.size()]; a += u.x * v.y - v.x * u.y; } if (a < 0) std::reverse(P.begin(), P.end()); R.push_back(std::move(P)); };
  auto leque = [&](V2 c, double a, double b) { int n = max(1, int(std::ceil(std::fabs(b - a) / PI * na))); Linha P{c}; for (int i = 0; i <= n; i++) { double t = a + (b - a) * i / n; P.push_back({c.x + r * std::cos(t), c.y + r * std::sin(t)}); } poe(P); };
  for (size_t k = 0; k < L.size(); k++) {
    Linha P; for (auto& q : L[k]) if (P.empty() || tam(q - P.back()) > 1e-9) P.push_back(q); bool f = k < fecha.size() && fecha[k]; if (f && P.size() > 1 && tam(P.back() - P[0]) < 1e-9) P.pop_back(); size_t n = P.size(); if (!n) continue; if (n == 1) { if (redonda) leque(P[0], 0, 2 * PI); continue; }
    size_t m = f ? n : n - 1; vector<double> an(m); for (size_t i = 0; i < m; i++) { V2 a = P[i], b = P[(i + 1) % n], d = b - a; an[i] = std::atan2(d.y, d.x); V2 q{-std::sin(an[i]) * r, std::cos(an[i]) * r}; poe({a + q, b + q, b - q, a - q}); }
    for (size_t i = f ? 0 : 1; i < m; i++) { double a = an[(i + m - 1) % m], b = an[i], d = std::remainder(b - a, 2 * PI); if (std::fabs(d) < 1e-6) continue; double s = d > 0 ? -PI / 2 : PI / 2; leque(P[i], a + s, a + s + d); }
    if (!f && redonda) { leque(P[0], an[0] + PI / 2, an[0] + PI * 1.5); leque(P[n - 1], an[m - 1] - PI / 2, an[m - 1] + PI / 2); }
  }
  return R;
}
struct Canvas {
  int w, h; vector<float> px; M23 m; shared_ptr<Mascara> clip; struct Est { M23 m; shared_ptr<Mascara> c; vector<float> camada; double alfa = -1; }; vector<Est> pilha;
  Canvas(int w_, int h_) : w(w_), h(h_), px(size_t(w_) * h_ * 4, 0.f) {}
  void save() { pilha.push_back({m, clip, {}, -1}); } void saveLayerAlpha(double a) { pilha.push_back({m, clip, std::move(px), a}); px.assign(size_t(w) * h * 4, 0.f); }
  void restore() { if (pilha.empty()) return; Est& e = pilha.back(); if (e.alfa >= 0) { vector<float> c = std::move(px); px = std::move(e.camada); for (int y = sy0; y < sy1; y++) for (size_t i = (size_t(y) * w + sx0) * 4, f = (size_t(y) * w + sx1) * 4; i < f; i += 4) { float a = c[i + 3] * float(e.alfa); for (int k = 0; k < 4; k++) px[i + k] = px[i + k] * (1 - a) + c[i + k] * float(e.alfa); } } m = e.m; clip = e.c; pilha.pop_back(); }
  int sx0 = 1 << 30, sy0 = 1 << 30, sx1 = 0, sy1 = 0;   // retangulo que ja recebeu tinta
  /// apaga so o que foi pintado e volta ao comeco, para usar a mesma tela de novo
  void limpa() { for (int y = sy0; y < sy1; y++) std::fill(px.begin() + (size_t(y) * w + sx0) * 4, px.begin() + (size_t(y) * w + sx1) * 4, 0.f); sx0 = sy0 = 1 << 30; sx1 = sy1 = 0; m = {}; clip.reset(); pilha.clear(); }
  void translate(double x, double y) { m = m * M23{1, 0, 0, 1, x, y}; } void scale(double x, double y) { m = m * M23{x, 0, 0, y, 0, 0}; } void scale(double k) { scale(k, k); } void rotate(double g) { double c = std::cos(rad(g)), s = std::sin(rad(g)); m = m * M23{c, s, -s, c, 0, 0}; } void concat(const M23& n) { m = m * n; }
  void clipPath(const Path& p) {
    auto M = std::make_shared<Mascara>(cobre(p.linhas(m, .12), clip ? clip->x : 0, clip ? clip->y : 0, clip ? clip->x + clip->w : w, clip ? clip->y + clip->h : h)); if (clip) for (int y = 0; y < M->h; y++) for (int x = 0; x < M->w; x++) M->m[size_t(y) * M->w + x] *= clip->em(x + M->x, y + M->y); clip = M;
  }
  void clipRect(double a, double b, double c, double d) { Path p; p.moveTo(a, b).lineTo(c, b).lineTo(c, d).lineTo(a, d).close(); clipPath(p); }
  void drawPath(const Path& p, const Paint& t) {
    if (t.alfa <= 0 || p.v.empty()) return; double k = m.escala(); if (k < 1e-9) return; int X0 = 0, Y0 = 0, X1 = w, Y1 = h; if (clip) { X0 = clip->x; Y0 = clip->y; X1 = X0 + clip->w; Y1 = Y0 + clip->h; if (X1 <= X0 || Y1 <= Y0) return; } double sg = t.borrao * k; int mg = sg > 0 ? int(sg * 3) + 2 : 0;
    vector<Linha> L; if (t.traco) { vector<bool> f; auto O = p.linhas({}, .12 / k, &f); if (!t.tracejado.empty()) { vector<Linha> N; for (size_t i = 0; i < O.size(); i++) { Linha l = O[i]; if (f[i]) l.push_back(l[0]); size_t d = 0; double falta = t.tracejado[0]; Linha at{l[0]}; for (size_t j = 1; j < l.size(); j++) { V2 a = l[j - 1], b = l[j]; double D = tam(b - a); while (D > falta) { a = a + (b - a) * (falta / D); D -= falta; at.push_back(a); if (d % 2 == 0) N.push_back(at); at = {a}; d++; falta = t.tracejado[d % t.tracejado.size()]; } falta -= D; at.push_back(b); } if (d % 2 == 0) N.push_back(at); } O = N; f.assign(O.size(), false); } L = engrossa(O, f, t.w, t.redonda, .1 / k); for (auto& l : L) for (auto& q : l) q = m * q; if (m.a * m.d - m.b * m.c < 0) for (auto& l : L) std::reverse(l.begin(), l.end()); }
    else L = p.linhas(m, .12);
    Mascara M = cobre(L, X0 - mg, Y0 - mg, X1 + mg, Y1 + mg); if (!M.w) return; if (mg) { Img I(M.w + 2 * mg, M.h + 2 * mg, 1); for (int y = 0; y < M.h; y++) memcpy(I.em(mg, y + mg), &M.m[size_t(y) * M.w], M.w * sizeof(float)); int f = fios(); fios() = 1; I = borra(I, sg); fios() = f; M.x -= mg; M.y -= mg; M.w = I.w; M.h = I.h; M.m = std::move(I.p); }
    pinta(M, t);
  }
  void drawLine(double a, double b, double c, double d, Paint t) { Path p; p.moveTo(a, b).lineTo(c, d); t.traco = true; drawPath(p, t); }
  void drawRect(double a, double b, double c, double d, const Paint& t) { Path p; p.moveTo(a, b).lineTo(c, b).lineTo(c, d).lineTo(a, d).close(); drawPath(p, t); }
  void pinta(const Mascara& M, const Paint& t) {
    int x0 = max(0, M.x), y0 = max(0, M.y), x1 = min(w, M.x + M.w), y1 = min(h, M.y + M.h); if (clip) { x0 = max(x0, clip->x); y0 = max(y0, clip->y); x1 = min(x1, clip->x + clip->w); y1 = min(y1, clip->y + clip->h); } if (x1 <= x0 || y1 <= y0) return; sx0 = min(sx0, x0); sy0 = min(sy0, y0); sx1 = max(sx1, x1); sy1 = max(sy1, y1); const Degrade& g = t.sh; M23 I = g.tipo ? inversa(m) : M23{}; V2 d = g.b - g.a; double n2 = d.x * d.x + d.y * d.y; if (n2 < 1e-18) n2 = 1e-18;
    vector<array<float, 4>> R; if (g.tipo) { R.resize(257); size_t n = g.cor.size(); for (int i = 0; i <= 256; i++) { float u = i / 256.f; size_t k = 0; auto ps = [&](size_t j) { return g.pos.empty() ? (n > 1 ? float(j) / (n - 1) : 0.f) : g.pos[j]; }; while (k + 2 < n && u > ps(k + 1)) k++; float f = n < 2 ? 0 : limita((u - ps(k)) / max(1e-6f, ps(k + 1) - ps(k)), 0.f, 1.f); for (int j = 0; j < 4; j++) R[i][j] = g.cor[k][j] * (1 - f) + g.cor[min(k + 1, n - 1)][j] * f; } }
    float A = float(t.alfa); for (int y = y0; y < y1; y++) { const float* mm = M.m.data() + (ptrdiff_t(y - M.y) * M.w - M.x); const float* cc = clip ? clip->m.data() + (ptrdiff_t(y - clip->y) * clip->w - clip->x) : nullptr; float* o = &px[(size_t(y) * w + x0) * 4]; for (int x = x0; x < x1; x++, o += 4) { float a = mm[x]; if (a <= 0) continue; if (cc) a *= cc[x]; if (a <= 0) continue; a *= A; F3 c = t.cor; if (g.tipo) { V2 q = I * V2{x + .5, y + .5}; double u = g.tipo == 1 ? ((q.x - g.a.x) * d.x + (q.y - g.a.y) * d.y) / n2 : tam(q - g.a) / g.r; auto& k = R[int(limita(u, 0., 1.) * 256)]; c = {k[0], k[1], k[2]}; a *= k[3]; } float b = 1 - a; o[0] = o[0] * b + c.x * a; o[1] = o[1] * b + c.y * a; o[2] = o[2] * b + c.z * a; o[3] = o[3] * b + a; } }
  }
};
// ------------------------------------------------------------------ atalhos usados em todo desenho (unidade livre, y para baixo)
struct CorA { string h; double a = 1; CorA(const char* s) : h(s) {} CorA(string s) : h(std::move(s)) {} CorA(string s, double al) : h(std::move(s)), a(al) {} };
typedef vector<CorA> Cores;
/// tinta cheia; com degrade, a cor e ignorada
inline Paint F(const string& c = "#FFFFFF", double a = 1) { Paint p; p.cor = rgb(c); p.alfa = limita(a, 0., 1.); return p; }
inline Paint F(const string& c, double a, const Degrade& g) { Paint p = F(c, a); p.sh = g; return p; }
inline Paint F(const Degrade& g) { Paint p; p.sh = g; return p; }
constexpr double ESP = .047;               // contorno da casa
inline const string TR = "#3A2B33";       // cor do contorno da casa
/// traco: largura, cor, transparencia, ponta reta
inline Paint S(double w = ESP, const string& c = TR, double a = 1, bool reta = false) { Paint p = F(c, a); p.traco = true; p.w = w; p.redonda = !reta; return p; }
inline Degrade degr(const Cores& C, vector<double> P) { Degrade g; for (auto& c : C) { F3 k = rgb(c.h); g.cor.push_back({k.x, k.y, k.z, float(limita(c.a, 0., 1.))}); } for (double x : P) g.pos.push_back(float(x)); return g; }
inline Degrade gl(V2 a, V2 b, const Cores& C, vector<double> P = {}) { Degrade g = degr(C, P); g.tipo = 1; g.a = a; g.b = b; return g; }
inline Degrade gr(V2 c, double r, const Cores& C, vector<double> P = {}) { Degrade g = degr(C, P); g.tipo = 2; g.a = c; g.r = r; return g; }
inline Path pol(const Linha& P, bool fecha = true) { Path p; for (size_t i = 0; i < P.size(); i++) i ? p.lineTo(P[i]) : p.moveTo(P[i]); if (fecha) p.close(); return p; }
/// curva macia que passa pelos pontos
inline Path cur(const Linha& P, bool fecha = false, double t = .5) { int n = int(P.size()); Path p; p.moveTo(P[0]); for (int i = 0; i < (fecha ? n : n - 1); i++) { V2 a = fecha || i > 0 ? P[(i - 1 + n) % n] : P[0], b = P[i], c = P[(i + 1) % n], d = fecha || i < n - 2 ? P[(i + 2) % n] : P[n - 1]; p.cubicTo(b + (c - a) * (t / 3), c - (d - b) * (t / 3), c); } if (fecha) p.close(); return p; }
inline Path el(double x, double y, double rx, double ry) { constexpr double k = .5522847498; Path p; p.moveTo(x + rx, y).cubicTo(x + rx, y + ry * k, x + rx * k, y + ry, x, y + ry).cubicTo(x - rx * k, y + ry, x - rx, y + ry * k, x - rx, y).cubicTo(x - rx, y - ry * k, x - rx * k, y - ry, x, y - ry).cubicTo(x + rx * k, y - ry, x + rx, y - ry * k, x + rx, y).close(); return p; }
inline Path ret(double x0, double y0, double x1, double y1, double r = 0) { Path p; r = min(r, min((x1 - x0) / 2, (y1 - y0) / 2)); if (r <= 0) return p.moveTo(x0, y0).lineTo(x1, y0).lineTo(x1, y1).lineTo(x0, y1).close(); double k = r * .4477152502; p.moveTo(x0 + r, y0).lineTo(x1 - r, y0).cubicTo(x1 - k, y0, x1, y0 + k, x1, y0 + r).lineTo(x1, y1 - r).cubicTo(x1, y1 - k, x1 - k, y1, x1 - r, y1).lineTo(x0 + r, y1).cubicTo(x0 + k, y1, x0, y1 - k, x0, y1 - r).lineTo(x0, y0 + r).cubicTo(x0, y0 + k, x0 + k, y0, x0 + r, y0).close(); return p; }
// ------------------------------------------------------------------ letra
struct Fonte {
  string d; size_t o = 0; map<string, size_t> t; int upm = 1000, nh = 1; bool longo = false; mutable map<int, pair<Path, double>> guarda; mutable std::mutex mx;
  uint32_t u16(size_t p) const { return p + 1 < d.size() ? (uint8_t(d[p]) << 8) | uint8_t(d[p + 1]) : 0; } int i16(size_t p) const { return int16_t(u16(p)); } uint32_t u32(size_t p) const { return (u16(p) << 16) | u16(p + 2); }
  void abre(size_t base) { t.clear(); int n = int(u16(base + 4)); for (int i = 0; i < n; i++) t[d.substr(base + 12 + i * 16, 4)] = u32(base + 12 + i * 16 + 8); }
  explicit Fonte(const fs::path& arq, bool negrito = true) { d = le_arquivo(arq); if (d.size() < 64) erro("nao consegui ler a fonte " + arq.string()); if (d.substr(0, 4) == "ttcf") { int n = int(u32(8)); abre(u32(12)); for (int i = 0; i < n; i++) { abre(u32(12 + i * 4)); if ((u16(t["head"] + 44) & 3) == (negrito ? 1u : 0u)) break; } } else abre(0); if (!t.count("glyf")) erro("fonte sem desenho em TrueType: " + arq.string()); upm = int(u16(t["head"] + 18)); longo = u16(t["head"] + 50); nh = int(u16(t["hhea"] + 34)); }
  int indice(uint32_t c) const { size_t m = t.at("cmap"); int n = int(u16(m + 2)); size_t b4 = 0, b12 = 0; for (int i = 0; i < n; i++) { size_t s = m + u32(m + 4 + i * 8 + 4); int f = int(u16(s)); if (f == 4) b4 = s; if (f == 12) b12 = s; } if (b12) { int g = int(u32(b12 + 12)); for (int i = 0; i < g; i++) { size_t s = b12 + 16 + i * 12; if (c >= u32(s) && c <= u32(s + 4)) return int(u32(s + 8) + c - u32(s)); } } if (b4 && c < 65536) { int k = int(u16(b4 + 6)) / 2; for (int i = 0; i < k; i++) if (c <= u16(b4 + 14 + i * 2)) { uint32_t s = u16(b4 + 16 + k * 2 + i * 2); if (c < s) break; int dl = i16(b4 + 16 + k * 4 + i * 2); size_t p = b4 + 16 + k * 6 + i * 2; uint32_t ro = u16(p); if (!ro) return (c + dl) & 65535; uint32_t g = u16(p + ro + (c - s) * 2); return g ? (g + dl) & 65535 : 0; } } return 0; }
  Path contorno(int g, int prof = 0) const {
    Path P; size_t l = t.at("loca"), a = longo ? u32(l + g * 4) : u16(l + g * 2) * 2, b = longo ? u32(l + g * 4 + 4) : u16(l + g * 2 + 2) * 2; if (b <= a || prof > 5) return P; size_t p = t.at("glyf") + a; int nc = i16(p); p += 10;
    if (nc < 0) { for (;;) { uint32_t f = u16(p); int gi = int(u16(p + 2)); p += 4; M23 m; if (f & 1) { m.e = i16(p); m.f = i16(p + 2); p += 4; } else { m.e = int8_t(d[p]); m.f = int8_t(d[p + 1]); p += 2; } if (f & 8) { m.a = m.d = i16(p) / 16384.; p += 2; } else if (f & 64) { m.a = i16(p) / 16384.; m.d = i16(p + 2) / 16384.; p += 4; } else if (f & 128) { m.a = i16(p) / 16384.; m.b = i16(p + 2) / 16384.; m.c = i16(p + 4) / 16384.; m.d = i16(p + 6) / 16384.; p += 8; } P.addPath(contorno(gi, prof + 1).com(m)); if (!(f & 32)) break; } return P; }
    vector<int> fim(nc); for (auto& x : fim) { x = int(u16(p)); p += 2; } p += 2 + u16(p); int n = nc ? fim.back() + 1 : 0; vector<uint8_t> fl; while (int(fl.size()) < n) { uint8_t f = uint8_t(d[p++]); fl.push_back(f); if (f & 8) for (int r = uint8_t(d[p++]); r > 0; r--) fl.push_back(f); } vector<V2> q(n); for (int e = 0; e < 2; e++) { int v = 0; for (int i = 0; i < n; i++) { int cu = e ? 4 : 2, mm = e ? 32 : 16; if (fl[i] & cu) { int x = uint8_t(d[p++]); v += (fl[i] & mm) ? x : -x; } else if (!(fl[i] & mm)) { v += i16(p); p += 2; } (e ? q[i].y : q[i].x) = v; } }
    int s = 0; for (int f : fim) { int k = f - s + 1; if (k > 1) { auto on = [&](int i) { return fl[s + (i % k)] & 1; }; auto pt = [&](int i) { return q[s + (i % k)]; }; int i0 = 0; V2 ini; if (on(0)) ini = pt(0); else if (on(k - 1)) { ini = pt(k - 1); i0 = k - 1; } else { ini = (pt(0) + pt(k - 1)) * .5; i0 = -1; } P.moveTo(ini); for (int i = i0 + 1; i <= i0 + k; i++) { if (on(i)) P.lineTo(pt(i)); else { V2 z = i == i0 + k && i0 >= 0 ? ini : on(i + 1) ? pt(i + 1) : (pt(i) + pt(i + 1)) * .5; if (i == i0 + k) z = ini; P.quadTo(pt(i).x, pt(i).y, z.x, z.y); if (on(i + 1)) i++; } } P.close(); } s = f + 1; } return P;
  }
  const pair<Path, double>& letra(uint32_t c) const { std::lock_guard<std::mutex> k(mx); auto i = guarda.find(int(c)); if (i != guarda.end()) return i->second; int g = indice(c); double av = u16(t.at("hmtx") + min(g, nh - 1) * 4) / double(upm); return guarda[int(c)] = {contorno(g).com({1. / upm, 0, 0, -1. / upm, 0, 0}), av}; }
  static vector<uint32_t> letras(const string& s) { vector<uint32_t> r; for (size_t i = 0; i < s.size();) { uint8_t c = uint8_t(s[i]); int n = c < 128 ? 1 : c < 224 ? 2 : c < 240 ? 3 : 4; uint32_t u = n == 1 ? c : c & (255 >> (n + 1)); for (int k = 1; k < n && i + k < s.size(); k++) u = (u << 6) | (uint8_t(s[i + k]) & 63); r.push_back(u); i += n; } return r; }
  double largura(const string& s, double tm) const { double x = 0; for (auto c : letras(s)) x += letra(c).second; return x * tm; }
  /// texto como caminho, com a linha de base em (x, y)
  Path texto(const string& s, double x, double y, double tm) const { Path P; for (auto c : letras(s)) { auto& g = letra(c); P.addPath(g.first.com({tm, 0, 0, tm, x, y})); x += g.second * tm; } return P; }
};
inline fs::path& PASTA_SKILL() { static fs::path p; return p; }                         // pasta da skill (com cpp/, tex/, passa/, fontes/)
inline const Fonte& fonte_de(std::initializer_list<const char*> L) { static map<string, std::unique_ptr<Fonte>> g; static std::mutex mx; std::lock_guard<std::mutex> k(mx); fs::path a = PASTA_SKILL() / "fontes/ArchivoBlack-Regular.ttf"; for (auto s : L) if (fs::exists(s)) { a = s; break; } auto& f = g[a.string()]; if (!f) f = std::make_unique<Fonte>(a); return *f; }
/// usa a letra do sistema se existir; senao, a Archivo Black que vem junto (licenca livre)
inline const Fonte& fonte_legenda() { return fonte_de({"/System/Library/Fonts/Supplemental/Arial Black.ttf", "C:/Windows/Fonts/ariblk.ttf"}); }
inline const Fonte& fonte_letreiro() { return fonte_de({"/System/Library/Fonts/Supplemental/Rockwell.ttc", "C:/Windows/Fonts/ROCKB.TTF"}); }
// ------------------------------------------------------------------ arquivos de imagem (pelo FFmpeg)
inline const string& ffmpeg() { static string s = getenv("FFMPEG") ? aspas(getenv("FFMPEG")) : "ffmpeg"; return s; }
/// le jpg, png ou webp -> 4 canais, 0..1 (sem multiplicar pela transparencia)
inline Img le_imagem(const fs::path& arq) {
  if (!fs::exists(arq)) erro("falta a imagem " + arq.string()); FILE* f = popen((ffmpeg() + " -nostdin -v error -i " + aspas(arq) + " -frames:v 1 -f image2pipe -c:v pam -pix_fmt rgba -").c_str(), LE_BIN); if (!f) erro("nao consegui chamar o FFmpeg"); string d; char b[1 << 16]; for (size_t n; (n = fread(b, 1, sizeof b, f)) > 0;) d.append(b, n); pclose(f); size_t e = d.find("ENDHDR\n"); if (e == string::npos) erro("nao consegui ler a imagem " + arq.string()); int w = 0, h = 0; sscanf(d.c_str() + d.find("WIDTH"), "WIDTH %d", &w); sscanf(d.c_str() + d.find("HEIGHT"), "HEIGHT %d", &h); e += 7; if (d.size() < e + size_t(w) * h * 4) erro("imagem cortada: " + arq.string()); Img I(w, h, 4); for (size_t i = 0; i < I.p.size(); i++) I.p[i] = uint8_t(d[e + i]) / 255.f; return I;
}
inline string em_bytes(const Img& a) { string s(size_t(a.w) * a.h * 3, 0); for (size_t i = 0, n = size_t(a.w) * a.h; i < n; i++) for (int k = 0; k < 3; k++) s[i * 3 + k] = char(int(limita(a.p[i * a.c + min(k, a.c - 1)], 0.f, 1.f) * 255 + .5f)); return s; }
/// grava jpg ou png (pela terminacao). Escreve num nome provisorio e so depois troca: arquivo pela metade nunca fica
inline void grava_imagem(const fs::path& arq, const Img& a, int q = 2) { fs::path t = arq; t.replace_extension(".meio" + arq.extension().string()); FILE* f = popen((ffmpeg() + fmt(" -v error -y -f rawvideo -pix_fmt rgb24 -s %dx%d -i - -frames:v 1 -pix_fmt %s -q:v %d ", a.w, a.h, arq.extension() == ".png" ? "rgb24" : "yuvj444p", q) + aspas(t)).c_str(), GRAVA_BIN); if (!f) erro("nao consegui chamar o FFmpeg"); string s = em_bytes(a); fwrite(s.data(), 1, s.size(), f); if (pclose(f)) erro("nao consegui gravar " + arq.string()); fs::rename(t, arq); }
