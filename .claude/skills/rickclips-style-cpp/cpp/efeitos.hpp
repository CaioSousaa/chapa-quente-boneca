// efeitos.hpp : o quadro que esta sendo feito e os efeitos 2D (letreiro, susto, poeira, estrela, brilho, confete, moeda...).
// Coordenadas de tela sempre em px de 1080 x 1920; ponto do mundo em metros.
//
//   titulo(Q, q, 139, 206, "1854", V2{540, 420}, 230);            // preso na tela
//   titulo(Q, q, 287, 308, "BUM!", V3(0, -1, 1.6), 190);           // preso num ponto do mundo
//   exclama(Q, q, V3(0, -.3, 2.4), 99, "!", "#E8322E", 1.6);
//   poeira(Q, q, V3(0, .5, 0), 1.2, 40, 9, Po().vida(24).alfa(.7));
//   Q.pinta([&](Canvas& c) { c.drawLine(100, 100, 400, 300, S(9)); });
//
// Cada quadro pode ser feito num nucleo diferente: nao guarde nada entre um quadro e outro. O que e caro de montar (ator, sorteio) vai numa variavel static.
#pragma once
#include "camera.hpp"
#include "tela.hpp"
/// opcao com valor padrao, escrita em corrente: Po().vida(24).alfa(.7)
#define OPCAO(T, nome, padrao) T nome##_ = padrao; auto& nome(T v) { nome##_ = std::move(v); return *this; }
typedef pair<double, double> Par;
/// abertura da boca por quadro (0..1), medida na voz
inline vector<double>& BOCA() { static vector<double> b; return b; }
/// ponto do mundo parado, {x, y, z}, ou que anda, [&](double q) { return V3(...); }. nullptr = nenhum
struct Alvo {
  function<V3(double)> f; Alvo() {} Alvo(std::nullptr_t) {} Alvo(V3 p) : f([p](double) { return p; }) {} Alvo(std::initializer_list<double> l) { auto i = l.begin(); double v[3] = {0, 0, 0}; for (int k = 0; k < 3 && i != l.end(); k++) v[k] = *i++; V3 p(v[0], v[1], v[2]); f = [p](double) { return p; }; }
  template <class G, class = std::enable_if_t<std::is_invocable_r_v<V3, G, double> && !std::is_same_v<std::decay_t<G>, Alvo>>> Alvo(G g) : f(std::move(g)) {}
  explicit operator bool() const { return bool(f); } V3 operator()(double q) const { return f(q); }
};
/// sorteio com a mesma sequencia que os filmes aprovados usaram (piscada, plateia, poeira e confete saem iguais)
struct Dado {
  uint32_t s[624]; int i = 624;
  explicit Dado(long long semente = 0) { uint64_t n = uint64_t(semente < 0 ? -semente : semente); uint32_t k[2] = {uint32_t(n), uint32_t(n >> 32)}; int m = k[1] ? 2 : 1; s[0] = 19650218u; for (int j = 1; j < 624; j++) s[j] = 1812433253u * (s[j - 1] ^ (s[j - 1] >> 30)) + uint32_t(j); int a = 1, b = 0; for (int c = 624; c; c--) { s[a] = (s[a] ^ ((s[a - 1] ^ (s[a - 1] >> 30)) * 1664525u)) + k[b] + uint32_t(b); if (++a >= 624) { s[0] = s[623]; a = 1; } if (++b >= m) b = 0; } for (int c = 623; c; c--) { s[a] = (s[a] ^ ((s[a - 1] ^ (s[a - 1] >> 30)) * 1566083941u)) - uint32_t(a); if (++a >= 624) { s[0] = s[623]; a = 1; } } s[0] = 0x80000000u; }
  uint32_t u32() { if (i >= 624) { for (int k = 0; k < 624; k++) { uint32_t y = (s[k] & 0x80000000u) | (s[(k + 1) % 624] & 0x7fffffffu); s[k] = s[(k + 397) % 624] ^ (y >> 1) ^ (y & 1 ? 0x9908b0dfu : 0u); } i = 0; } uint32_t y = s[i++]; y ^= y >> 11; y ^= (y << 7) & 0x9d2c5680u; y ^= (y << 15) & 0xefc60000u; return y ^ (y >> 18); }
  double um() { uint32_t a = u32() >> 5, b = u32() >> 6; return (a * 67108864. + b) / 9007199254740992.; }                                              // 0..1
  double entre(double a, double b) { return a + (b - a) * um(); }
  int abaixo(int n) { int k = 0; while ((n >> k) > 0) k++; uint32_t r; do r = u32() >> (32 - k); while (int(r) >= n); return int(r); }
  int inteiro(int a, int b) { return a + abaixo(b - a + 1); }                                                                                             // a..b, com as pontas
  template <class T> const T& escolhe(const vector<T>& v) { return v[size_t(abaixo(int(v.size())))]; }
};
/// rebote de quem aparece: passa do tamanho e assenta
inline double salta(double t, double a = .9, double z = .45, double w = .75) { return t >= 0 ? 1 - a * std::exp(-t * z) * std::cos(t * w) : 0; }
inline double reb(double t, double a = .34, double w = .80, double z = .38) { return t >= 0 ? 1 - a * std::exp(-z * w * t) * std::cos(w * std::sqrt(1 - z * z) * t) : 1; }
/// tela reaproveitada pelo mesmo nucleo: pede limpa, devolve limpa
struct TelaEmprestada {
  static vector<std::unique_ptr<Canvas>>& pilha() { static thread_local vector<std::unique_ptr<Canvas>> p; return p; } std::unique_ptr<Canvas> c;
  TelaEmprestada(int w, int h) { auto& p = pilha(); if (p.empty()) c = std::make_unique<Canvas>(1, 1); else { c = std::move(p.back()); p.pop_back(); } if (c->px.size() < size_t(w) * h * 4) c->px.assign(size_t(w) * h * 4, 0.f); c->w = w; c->h = h; }
  ~TelaEmprestada() { c->limpa(); pilha().push_back(std::move(c)); } Canvas* operator->() { return c.get(); } Canvas& operator*() { return *c; }
};
struct Quadro {
  Img a, z, zf, top;                        // imagem (rgb 0..1); distancia (1 canal, pode estar vazia); distancia ja com os personagens; letra e desenho de tela (rgba, fica vazia ate alguem usar)
  double e = 1; int W = 0, H = 0, q = 0; const Clipe* P = nullptr; V3 sol{-.5, .4, -.75}; V2 luz2d{-.5, -.8}; Tons tons;
  /// comeca o quadro q do clipe: cor = imagem do cenario, dist = distancia em metros (pode ser vazia)
  void comeca(const Clipe& c, int quadro, Img cor, Img dist = {}) {
    a = std::move(cor); z = std::move(dist); zf = z; top = {}; W = a.w; H = a.h; e = W / 1080.; q = quadro; P = &c; sol = c.sol; tons = c.tons; nc = 0; Cam k = cam(q); V3 s = -sol; V2 l{ponto(s, k.R.a), ponto(s, k.R.b)}; luz2d = tam(l) > .25 ? l : V2{-.5, -.8};
  }
  Cam cam(double qq) const { for (int i = 0; i < min(nc, 2); i++) if (cq[i] == qq) return cc[i]; int i = nc++ & 1; cq[i] = qq; return cc[i] = posec(*P, qq); }
  Visto proj(double qq, const V3& p) const { return projeta(cam(qq), p); }
  struct Ret { int x0, x1, y0, y1; explicit operator bool() const { return x1 > x0 && y1 > y0; } };
  Ret corte(double x, double y, double rx, double ry) const { return {int(limita((x - rx) * e, 0., 1e6)), int(limita((x + rx) * e + 1, 0., double(W))), int(limita((y - ry) * e, 0., 1e6)), int(limita((y + ry) * e + 1, 0., double(H)))}; }
  /// soma luz sem estourar
  static void clareia(float* p, float r, float g, float b) { p[0] = 1 - (1 - p[0]) * (1 - limita(r, 0.f, 1.f)); p[1] = 1 - (1 - p[1]) * (1 - limita(g, 0.f, 1.f)); p[2] = 1 - (1 - p[2]) * (1 - limita(b, 0.f, 1.f)); }
  /// luz redonda e macia somada por cima
  void brilho(double x, double y, double r, const string& cor, double f = 1, double ry = 0) {
    if (ry <= 0) ry = r; Ret k = corte(x, y, r * 2.4, ry * 2.4); if (f <= 0 || r <= 0 || !k) return; F3 c = rgb(cor); vector<float> gx(k.x1 - k.x0); for (int X = k.x0; X < k.x1; X++) { double d = (X / e - x) / r; gx[X - k.x0] = float(std::exp(-d * d * 1.4)); }
    paralelo(k.y1 - k.y0, [&](int i) { double d = ((i + k.y0) / e - y) / ry; float g = float(std::exp(-d * d * 1.4) * f), *p = a.em(k.x0, i + k.y0); for (size_t j = 0; j < gx.size(); j++, p += 3) { float v = g * gx[j]; clareia(p, v * c.x, v * c.y, v * c.z); } }, 16);
  }
  static const Img& forma_estrela(int n, double fino) {
    static map<pair<int, double>, Img> G; static std::mutex mx; std::lock_guard<std::mutex> t(mx); Img& m = G[{n, fino}]; if (!m.vazia()) return m; const int T = 257; m = Img(T, T, 1);
    for (int j = 0; j < T; j++) for (int i = 0; i < T; i++) { double y = -1 + 2. * j / (T - 1), x = -1 + 2. * i / (T - 1), r = std::hypot(x, y), s = std::exp(-r * r / (.085 * .085)) * 1.5 + .30 * std::exp(-r * r / (.26 * .26)); for (int k = 0; k < n; k++) { double t2 = 2 * PI * k / n, u = x * std::cos(t2) + y * std::sin(t2), v = -x * std::sin(t2) + y * std::cos(t2), c = k % 2 == 0 || n <= 4 ? 1 : .55; if (u > 0 && u < c) s += c * std::exp(-std::fabs(v) / (fino * (1 - min(u, 1.)) + 1e-3)) * std::pow(1 - u / c, 2.2) * .9; } *m.em(i, j) = float(limita(s * limita((1 - r) / .15, 0., 1.), 0., 2.)); }
    return m;
  }
  /// estrela de impacto: n pontas, girada ang graus
  void estrela(double x, double y, double r, const string& cor = "#FFF3C8", double f = 1, double ang = 0, int n = 4, double fino = .016) {
    Ret k = corte(x, y, r * 1.42, r * 1.42); if (f <= 0 || r <= 0 || !k) return; const Img& T = forma_estrela(n, fino); double esc = T.w / (2 * r * e), co = std::cos(rad(ang)) * esc, si = std::sin(rad(ang)) * esc; F3 c = rgb(cor) * .75f + F3(.25, .25, .25);
    paralelo(k.y1 - k.y0, [&](int i) { double Y = i + k.y0 - y * e; float* p = a.em(k.x0, i + k.y0); for (int X = k.x0; X < k.x1; X++, p += 3) { double dx = X - x * e, u = co * dx - si * Y + T.w / 2., v = si * dx + co * Y + T.h / 2.; if (u < 0 || v < 0 || u > T.w - 1 || v > T.h - 1) continue; float g; pega(T, float(u), float(v), &g); if ((g *= float(f)) > .002f) clareia(p, g * c.x, g * c.y, g * c.z); } }, 16);
  }
  /// feixe de luz macio saindo de um ponto (ang e abre em radianos)
  void feixe(double x, double y, double ang, double abre, double comp, const string& cor, double f = .3) { Ret k = corte(x, y, comp, comp); if (!k) return; F3 c = rgb(cor); paralelo(k.y1 - k.y0, [&](int i) { float* p = a.em(k.x0, i + k.y0); for (int X = k.x0; X < k.x1; X++, p += 3) { double dx = X / e - x, dy = (i + k.y0) / e - y, r = std::hypot(dx, dy); if (r >= comp) continue; double t = (resto(std::atan2(dy, dx) - ang + PI, 2 * PI) - PI) / abre; float g = float(std::exp(-t * t * 1.6) * std::pow(1 - r / comp, 1.3) * f); clareia(p, g * c.x, g * c.y, g * c.z); } }, 16); }
  /// desenho de tela em vetor, em px de 1080 x 1920. Fica por cima de tudo e fora do desfoque da lente
  void pinta(const function<void(Canvas&)>& fn, double alfa = 1) {
    if (alfa <= 0) return; TelaEmprestada c(W, H); c->scale(e); fn(*c); if (c->sx1 <= c->sx0) return; if (top.vazia()) top = Img(W, H, 4); float A = float(alfa); paralelo(c->sy1 - c->sy0, [&](int i) { int y = i + c->sy0; const float* s = &c->px[(size_t(y) * W + c->sx0) * 4]; float* t = top.em(c->sx0, y); for (int x = c->sx0; x < c->sx1; x++, s += 4, t += 4) if (s[3] > 0) { float b = 1 - s[3] * A; for (int k = 0; k < 4; k++) t[k] = t[k] * b + s[k] * A; } }, 32);
  }
  struct Floco { double x, y, r, tom, alfa; int id = -1; };
  /// um floco: transparencia de borda irregular e macia, com tom que varia (luz de cima)
  static const Img& floco(int i, double macio, double amp) {
    static map<array<int, 3>, Img> G; static std::mutex mx; std::lock_guard<std::mutex> t(mx); i %= 64; Img& m = G[{i, int(macio * 100), int(amp * 100)}]; if (!m.vazia()) return m; const int T = 112; m = Img(T, T, 2); int k = i % 16, fl = i / 16;
    for (int b = 0; b < T; b++) for (int a = 0; a < T; a++) { float y = -1 + 2.f * b / (T - 1), x = -1 + 2.f * a / (T - 1), d = std::hypot(x, y), X = fl & 1 ? x : -x, Y = fl & 2 ? y : -y, n = 0, n2 = 0, g = 1; for (int j = 0; j < 3; j++, g *= .57f) n += g * perlin({X * .55f * float(1 << j) + k * 3.7f, Y * .55f * float(1 << j) + k * 1.9f, 31.5f + j * 7}); g = 1; for (int j = 0; j < 3; j++, g *= .68f) n2 += g * perlin({X * 1.9f * float(1 << j) + k * 1.3f, Y * 1.9f * float(1 << j) + k * 5.1f, 77.5f + j * 7}); n *= 3.4f; n2 *= 3.1f; float al = float(suav(1 - d - amp * .36 + n * amp * .30 + n2 * amp * .13, 0, macio) * suav(1 - d, 0, .10)); m.em(a, b)[0] = al; m.em(a, b)[1] = al * (.16f * (x * .5f - y * .8f) + .10f * (n * .7f + n2 * .45f)); }
    return m;
  }
  /// muitos flocos macios sobrepostos (poeira, fumaca). cores: do escuro ao claro
  void nuvem(const vector<Floco>& L, const vector<string>& cores, double macio = .5, double amp = .45, int seed = 0) {
    double w = e * .5, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (auto& f : L) if (f.alfa > .004 && f.r > 1) { x0 = min(x0, (f.x - f.r) * w); y0 = min(y0, (f.y - f.r) * w); x1 = max(x1, (f.x + f.r) * w); y1 = max(y1, (f.y + f.r) * w); }
    int X0 = int(max(0., x0)), Y0 = int(max(0., y0)), X1 = int(min(W * .5 + 1, x1 + 2)), Y1 = int(min(H * .5 + 1, y1 + 2)); if (X1 - X0 < 3 || Y1 - Y0 < 3) return; Img G(X1 - X0, Y1 - Y0, 2); int id = -1;
    for (auto& f : L) { id++; if (f.alfa <= .004 || f.r <= 1) continue; const Img& T = floco((f.id >= 0 ? f.id : id) * 5 + seed, macio, amp); int a0 = max(0, int((f.x - f.r) * w) - X0), a1 = min(G.w, int((f.x + f.r) * w) + 2 - X0), b0 = max(0, int((f.y - f.r) * w) - Y0), b1 = min(G.h, int((f.y + f.r) * w) + 2 - Y0); double k = T.w / (2 * f.r * w), ox = X0 - (f.x - f.r) * w, oy = Y0 - (f.y - f.r) * w; for (int y = b0; y < b1; y++) { float* o = G.em(a0, y); double v = (y + oy) * k; if (v < 0 || v > T.h - 1) continue; for (int x = a0; x < a1; x++, o += 2) { double u = (x + ox) * k; if (u < 0 || u > T.w - 1) continue; float g[2]; pega(T, float(u), float(v), g); float a_ = g[0] * float(f.alfa); if (a_ <= 0) continue; o[0] = o[0] * (1 - a_) + a_; o[1] = o[1] * (1 - a_) + a_ * float(f.tom) + g[1] * float(f.alfa); } } }
    vector<F3> C; for (auto& s : cores) C.push_back(rgb(s)); int n = int(C.size()); paralelo(min(H, Y1 * 2) - Y0 * 2, [&](int i) { int y = i + Y0 * 2; float* p = a.em(X0 * 2, y); for (int x = X0 * 2, f = min(W, X1 * 2); x < f; x++, p += 3) { float g[2]; pega(G, (x - X0 * 2 + .5f) / 2 - .5f, (i + .5f) / 2 - .5f, g); if (g[0] < .002f) continue; float t = limita(g[1] / max(g[0], 1e-4f), 0.f, .9999f) * (n - 1); int k = int(t); F3 c = mistura(C[k], C[min(k + 1, n - 1)], t - k); float A = min(g[0], 1.f), b = 1 - A; p[0] = p[0] * b + c.x * A; p[1] = p[1] * b + c.y * A; p[2] = p[2] * b + c.z * A; } }, 32);
  }
 private: mutable int nc = 0; mutable double cq[2] = {-1e9, -1e9}; mutable Cam cc[2];
};
// ------------------------------------------------------------------ letreiros
/// texto com contorno grosso, centrado em (x, y). Devolve a largura. larg = largura maxima (encolhe para caber)
inline double letra(Canvas& c, const string& s, double x, double y, double t, const string& cor = "#FFFFFF", double larg = 0, double esp = .16, const string& borda = "#1A1420", double ancora = .5, double alfa = 1) { const Fonte& f = fonte_letreiro(); double w = f.largura(s, t); if (larg > 0 && w > larg) { t *= larg / w; w = larg; } Path p = f.texto(s, x - w * ancora, y + t * .36, t); if (esp > 0) c.drawPath(p, S(t * esp, borda, alfa)); c.drawPath(p, F(cor, alfa)); return w; }
/// segura o letreiro inteiro dentro da tela enquanto o alvo dele estiver por perto
inline double cabe(double x, const string& txt, double t, double larg = 0, double folga = 34) { double m = fonte_letreiro().largura(txt, t); m = (larg > 0 ? min(m, larg) : m) / 2 + t * .08 + folga; return m < 540 && x > -m && x < 1080 + m ? limita(x, m, 1080 - m) : x; }
inline void titulo(Quadro& Q, double q, double q0, double q1, const string& txt, V2 xy, double t = 190, const string& cor = "#FFD23E") { if (q < q0 || q >= q1) return; double k = salta(q - q0, .7, .35, .55), X = cabe(xy.x, txt, t * k, 900 * k); Q.pinta([&](Canvas& c) { c.translate(X, xy.y); c.scale(k); letra(c, txt, 0, 0, t, cor, 900); }, min(1., (q1 - q) / 6)); }
/// texto grande que salta, de q0 a q1. Com V2, preso na tela; com V3, preso num ponto do mundo
inline void titulo(Quadro& Q, double q, double q0, double q1, const string& txt, V3 P, double t = 190, const string& cor = "#FFD23E") { if (q >= q0 && q < q1) titulo(Q, q, q0, q1, txt, Q.proj(q, P).p, t, cor); }
/// susto ou duvida em cima de alguem
inline void exclama(Quadro& Q, double q, V3 P, double q0, const string& txt = "!", const string& cor = "#E8322E", double esc = 1, double dur = 26) { double t = q - q0; if (t < 0 || t >= dur) return; Visto v = Q.proj(q, P); double k = salta(t) * esc * v.f / max(v.z, 1e-3) * .42 * min(1., (dur - t) / 5); if (v.z < .05) return; double X = Fonte::letras(txt).size() > 1 && k > 1 ? cabe(v.p.x, txt, k) : v.p.x; Q.pinta([&](Canvas& c) { c.translate(X, v.p.y); c.scale(k); c.rotate(6 * std::sin(t * .5) * std::exp(-t * .12)); letra(c, txt, 0, 0, 1, cor); }); }
// ------------------------------------------------------------------ poeira, confete, moeda
struct Po { OPCAO(Par, r, Par(.25, .9)) OPCAO(double, vida, 26) OPCAO(vector<string>, cor, (vector<string>{"#C98A56", "#E8B47C", "#FFE0B0"})) OPCAO(double, vx, 0) OPCAO(double, vz, .7) OPCAO(int, seed, 0) OPCAO(double, alfa, .7) OPCAO(bool, prof, true) Par cont_{0, -1}; Po& cont(double a, double b) { cont_ = {a, b}; return *this; } };
/// bolas de poeira no mundo, a partir do quadro q0. Po().cont(a, b) solta sem parar entre a e b
inline void poeira(Quadro& Q, double q, const Alvo& P, double U, int q0, int n = 7, const Po& o = {}) {
  vector<Quadro::Floco> L; bool ct = o.cont_.second > o.cont_.first; int fim = int(min(q, ct ? o.cont_.second : double(q0))); for (int k = q0; k <= fim; k += ct ? 3 : 1) for (int j = 0; j < (ct ? 2 : n); j++) {
    Dado g((long long)o.seed_ * 991 + k * 37 + j); double t = q - k; if (t < 0 || t > o.vida_ * g.entre(.7, 1.2)) continue; double u = t / o.vida_, s = 1 - std::exp(-t * .13), dx = g.entre(-1, 1), dy = g.entre(-.5, .5), dz = g.entre(.1, 1); Visto v = Q.proj(q, P(k) + V3(dx * 1.1 * s * U + o.vx_ * t / 30, dy * s * U, dz * o.vz_ * s * U)); if (v.z < .4) continue; double ra = (o.r_.first + (o.r_.second - o.r_.first) * s) * g.entre(.6, 1.2) * U * v.f / v.z, al = o.alfa_ * min(1., t / 2 + .4) * std::pow(max(0., 1 - u), 1.2);
    if (o.prof_ && !Q.z.vazia()) al *= limita((*Q.z.em_seguro(int(limita(v.p.x * Q.e, 0., Q.W - 1.)), int(limita(v.p.y * Q.e, 0., Q.H - 1.))) - v.z + .6) / .4, 0., 1.); L.push_back({v.p.x, v.p.y, ra, g.entre(.35, .95), al}); }
  if (!L.empty()) Q.nuvem(L, o.cor_, .5, .45, o.seed_);
}
/// papel picado: estoura de P no quadro q0 e desce balancando
inline void confete(Quadro& Q, double q, double q0, const Alvo& P_, int n = 70, Par esp = {3, 2}, double sobe = 2.6, int seed = 1, double dur = 110) {
  double t = q - q0; if (t < 0 || t > dur) return; static const vector<string> CR = {"#FFD23E", "#E8322E", "#3E8AE0", "#FFFFFF", "#4CB86A", "#FF8AB0"}; Dado r(seed); V3 P = P_(q0); struct Pp { V2 p; double w, a, al; string cr; }; vector<Pp> L; for (int j = 0; j < n; j++) { double a = r.entre(-2.7, -.45), v = r.entre(.35, 1), s = 1 - std::exp(-t * .07); V3 w(P.x + std::cos(a) * v * s * esp.first + .10 * std::sin(t * .17 + j), P.y + r.entre(-1, 1) * esp.second * s, P.z - std::sin(a) * v * s * sobe - .00055 * t * t); Visto k = Q.proj(q, w); if (k.z > .4) { string cr = r.escolhe(CR); L.push_back({k.p, k.f / k.z * .040, t * .3 + j, limita((dur - t) / 20, 0., 1.), cr}); } }
  Q.pinta([&](Canvas& c) { for (auto& k : L) { c.save(); c.translate(k.p.x, k.p.y); c.rotate(k.a * 50); c.scale(1, std::fabs(std::cos(k.a)) + .15); c.drawRect(-k.w, -k.w * .6, k.w, k.w * .6, F(k.cr, k.al)); c.restore(); } });
}
inline void moeda(Canvas& c, double x, double y, double r, double g = 0) { c.save(); c.translate(x, y); c.scale(max(.12, std::fabs(std::cos(g))), 1); c.drawPath(el(0, 0, r, r), F(gl({-r, -r}, {r, r}, {"#FFF0A0", "#FFC828", "#C8821A"}))); c.drawPath(el(0, 0, r, r), S(r * .22)); c.drawPath(el(0, 0, r * .62, r * .62), S(r * .12, "#B8761A")); c.restore(); }
/// moedas em arco de A ate B, uma atras da outra
inline void moedas(Quadro& Q, double q, double q0, const Alvo& A, const Alvo& B, int n = 8, double dt = 2, double dur = 20, double arco = 1, double r = .065, int seed = 0) { Dado g(seed); struct M { V2 p; double k, a; }; vector<M> L; for (int j = 0; j < n; j++) { double t = (q - q0 - j * dt) / dur, jx = g.entre(-.12, .12); if (t < 0 || t > 1) continue; Visto v = Q.proj(q, mistura(A(q), B(q), t) + V3(jx * std::sin(PI * t), 0, arco * 4 * t * (1 - t))); if (v.z > .4) L.push_back({v.p, v.f / v.z * r, q * .45 + j}); } if (!L.empty()) Q.pinta([&](Canvas& c) { for (auto& m : L) moeda(c, m.p.x, m.p.y, m.k, m.a); }); }
/// relogio de bolso; minutos 0..60 (pinta a fatia que ja passou); seg = ponteiro de segundos (-1 = sem)
inline void relogio(Canvas& c, double x, double y, double r, double minutos = 0, double ang = 0, const string& cor = "#E8B83E", double seg = -1) {
  c.save(); c.translate(x, y); c.rotate(ang); Path h = ret(-r * .10, -r * 1.30, r * .10, -r * .92); c.drawPath(h, F(cor)); c.drawPath(h, S(r * .06)); c.drawPath(el(0, -r * 1.45, r * .20, r * .20), S(r * .17)); c.drawPath(el(0, -r * 1.45, r * .20, r * .20), S(r * .08, cor)); c.drawPath(el(0, 0, r, r), F(gl({-r, -r}, {r, r}, {"#FFE9A0", "#E8B83E", "#9A6A1E"}))); c.drawPath(el(0, 0, r, r), S(r * .07)); c.drawPath(el(0, 0, r * .80, r * .80), F(gl({0, -r}, {0, r}, {"#FFFFFF", "#F0E4CC"}))); c.drawPath(el(0, 0, r * .80, r * .80), S(r * .035, "#7A5420"));
  if (minutos > 0) { Linha P{{0, 0}}; double a = 2 * PI * min(minutos, 59.98) / 60; for (int i = 0; i <= 60; i++) P.push_back({std::sin(a * i / 60) * r * .70, -std::cos(a * i / 60) * r * .70}); c.drawPath(pol(P), F("#E8322E", .55)); } for (int i = 0; i < 12; i++) { double a = i * PI / 6, k = i % 3 ? .60 : .54; c.drawLine(std::sin(a) * r * k, -std::cos(a) * r * k, std::sin(a) * r * .70, -std::cos(a) * r * .70, S(r * (i % 3 ? .045 : .08))); }
  double a = 2 * PI * minutos / 60; c.drawLine(0, 0, std::sin(a) * r * .60, -std::cos(a) * r * .60, S(r * .075)); c.drawLine(0, 0, std::sin(a / 12) * r * .36, -std::cos(a / 12) * r * .36, S(r * .10)); if (seg >= 0) { a = 2 * PI * seg / 60; c.drawLine(-std::sin(a) * r * .15, std::cos(a) * r * .15, std::sin(a) * r * .66, -std::cos(a) * r * .66, S(r * .035, "#E8322E")); } c.drawPath(el(0, 0, r * .07, r * .07), F(TR)); c.drawPath(cur({{-r * .55, -r * .30}, {-r * .38, -r * .52}, {-r * .12, -r * .64}}), S(r * .07, "#FFFFFF", .8)); c.restore();
}
/// saco amarrado; esm = quanto amassa
inline void saco(Canvas& c, double x, double y, double k = 1, double ang = 0, const string& txt = "$", const Cores& cor = {"#E8C084", "#C8965A", "#8E6236"}, double esm = 0) { c.save(); c.translate(x, y); c.rotate(ang); c.scale(k * (1 + esm * .5), k * (1 - esm)); Path q = cur({{-.10, -.44}, {-.20, -.26}, {-.40, .02}, {-.40, .30}, {-.18, .42}, {.18, .42}, {.40, .30}, {.40, .02}, {.20, -.26}, {.10, -.44}}, true, .8); c.drawPath(q, F(gl({-.4, -.4}, {.4, .4}, cor))); c.drawPath(q, S(.045)); Path b = cur({{-.11, -.36}, {-.24, -.60}, {-.08, -.54}, {0, -.62}, {.08, -.54}, {.24, -.60}, {.11, -.36}}, true, .6); c.drawPath(b, F(cor[0].h)); c.drawPath(b, S(.040)); c.drawLine(-.14, -.36, .14, -.36, S(.095)); c.drawLine(-.14, -.36, .14, -.36, S(.050, "#A8382E")); letra(c, txt, 0, .08, Fonte::letras(txt).size() == 1 ? .42 : .22, "#3A2B33", .6, 0); c.drawPath(cur({{-.30, .06}, {-.31, .18}, {-.26, .28}}), S(.03, "#FFFFFF", .55)); c.restore(); }
