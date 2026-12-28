// base.hpp : vetores, curvas, sorteio, imagens e trabalho em paralelo. Sem biblioteca de fora.
#pragma once
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <functional>
#include <iostream>
#include <map>
#include <memory>
#include <mutex>
#include <set>
#include <sstream>
#include <string>
#include <thread>
#include <utility>
#include <vector>
namespace fs = std::filesystem;
using std::array; using std::function; using std::map; using std::max; using std::min; using std::pair; using std::shared_ptr; using std::string; using std::vector;
constexpr double PI = 3.14159265358979323846;
[[noreturn]] inline void erro(const string& t) { fprintf(stderr, "\nERRO: %s\n", t.c_str()); exit(1); }
// ------------------------------------------------------------------ numeros
template <class T> inline T limita(T x, T a, T b) { return x < a ? a : x > b ? b : x; }
inline double rad(double g) { return g * PI / 180; }
inline double graus(double r) { return r * 180 / PI; }
inline double mistura(double a, double b, double t) { return a + (b - a) * t; }
inline double suav(double t) { t = limita(t, 0., 1.); return t * t * (3 - 2 * t); }                       // 0..1 com saida e chegada macias
inline double suav(double x, double a, double b) { return suav((x - a) / (b - a)); }
inline double resto(double a, double b) { double r = std::fmod(a, b); return r < 0 ? r + b : r; }
inline vector<double> faixa(double a, double b, int n) { vector<double> r(n); for (int i = 0; i < n; i++) r[i] = n > 1 ? a + (b - a) * i / (n - 1) : a; return r; }
inline vector<double> passos(double a, double b, double p) { vector<double> r; for (int i = 0; a + i * p < b - 1e-9; i++) r.push_back(a + i * p); return r; }
/// valor em x numa linha quebrada (X crescente); fora das pontas, segura
inline double interp(double x, const vector<double>& X, const vector<double>& Y) {
  if (X.empty()) return 0; if (x <= X[0]) return Y[0]; if (x >= X.back()) return Y.back();
  size_t i = std::upper_bound(X.begin(), X.end(), x) - X.begin(); double d = X[i] - X[i - 1]; return d > 0 ? Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / d : Y[i];
}
/// linha quebrada escrita junto: lp(q, {{0,1},{10,5}})
inline double lp(double q, std::initializer_list<pair<double, double>> K) { vector<double> X, Y; for (auto& k : K) X.push_back(k.first), Y.push_back(k.second); return interp(q, X, Y); }
/// sobe de a ate b, fica, desce de c ate d
inline double env(double q, double a, double b, double c, double d) { return q < a || q > d ? 0 : q < b ? (q - a) / (b - a) : q <= c ? 1 : (d - q) / (d - c); }
// ------------------------------------------------------------------ vetores
struct V2 { double x = 0, y = 0; };
inline V2 operator+(V2 a, V2 b) { return {a.x + b.x, a.y + b.y}; } inline V2 operator-(V2 a, V2 b) { return {a.x - b.x, a.y - b.y}; } inline V2 operator*(V2 a, double k) { return {a.x * k, a.y * k}; }
inline double tam(V2 a) { return std::hypot(a.x, a.y); }
template <class T> struct Ve3 {
  T x = 0, y = 0, z = 0; Ve3() {} template <class A, class B, class C> Ve3(A a, B b, C c) : x(T(a)), y(T(b)), z(T(c)) {} template <class U> explicit Ve3(const Ve3<U>& o) : x(T(o.x)), y(T(o.y)), z(T(o.z)) {}
  T& operator[](int i) { return i == 0 ? x : i == 1 ? y : z; } T operator[](int i) const { return i == 0 ? x : i == 1 ? y : z; }
  Ve3 operator-() const { return {-x, -y, -z}; } Ve3& operator+=(const Ve3& b) { x += b.x; y += b.y; z += b.z; return *this; } Ve3& operator*=(T k) { x *= k; y *= k; z *= k; return *this; }
};
typedef Ve3<double> V3;   // posicoes e contas
typedef Ve3<float> F3;    // cor e luz
#define OPV(T, K) \
  inline T operator+(const T& a, const T& b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } inline T operator-(const T& a, const T& b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } \
  inline T operator*(const T& a, const T& b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; } inline T operator*(const T& a, K k) { return {a.x * k, a.y * k, a.z * k}; } inline T operator*(K k, const T& a) { return a * k; } \
  inline T operator/(const T& a, K k) { return a * (K(1) / k); } inline K ponto(const T& a, const T& b) { return a.x * b.x + a.y * b.y + a.z * b.z; } \
  inline T cruz(const T& a, const T& b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } inline K tam(const T& a) { return std::sqrt(ponto(a, a)); } \
  inline T uni(const T& a) { return a * (K(1) / (tam(a) + K(1e-12))); } inline T mistura(const T& a, const T& b, K t) { return a + (b - a) * t; }
OPV(V3, double) OPV(F3, float)
#undef OPV
/// matriz 3x3 guardada em colunas
struct M3 { V3 a{1, 0, 0}, b{0, 1, 0}, c{0, 0, 1}; V3& operator[](int i) { return i == 0 ? a : i == 1 ? b : c; } const V3& operator[](int i) const { return i == 0 ? a : i == 1 ? b : c; } };
inline V3 operator*(const M3& m, const V3& v) { return m.a * v.x + m.b * v.y + m.c * v.z; }
inline M3 operator*(const M3& m, const M3& n) { return {m * n.a, m * n.b, m * n.c}; }
inline M3 transposta(const M3& m) { return {{m.a.x, m.b.x, m.c.x}, {m.a.y, m.b.y, m.c.y}, {m.a.z, m.b.z, m.c.z}}; }
inline double det(const M3& m) { return ponto(m.a, cruz(m.b, m.c)); }
inline M3 inversa(const M3& m) { double d = det(m); if (std::fabs(d) < 1e-30) d = 1e-30; V3 r0 = cruz(m.b, m.c) / d, r1 = cruz(m.c, m.a) / d, r2 = cruz(m.a, m.b) / d; return transposta({r0, r1, r2}); }
/// gira g radianos em volta de um eixo
inline M3 eixo(V3 e, double g) {
  e = uni(e); double c = std::cos(g), s = std::sin(g), k = 1 - c, x = e.x, y = e.y, z = e.z;
  return {{c + x * x * k, y * x * k + z * s, z * x * k - y * s}, {x * y * k - z * s, c + y * y * k, z * y * k + x * s}, {x * z * k + y * s, y * z * k - x * s, c + z * z * k}};
}
/// giro em X, depois Y, depois Z (radianos)
inline M3 giros(V3 r) { return eixo({0, 0, 1}, r.z) * eixo({0, 1, 0}, r.y) * eixo({1, 0, 0}, r.x); }
/// lugar, giro e escala de um objeto
struct Lugar { M3 m; V3 t; };
inline V3 operator*(const Lugar& l, const V3& p) { return l.m * p + l.t; }
inline Lugar operator*(const Lugar& a, const Lugar& b) { return {a.m * b.m, a.m * b.t + a.t}; }
inline Lugar lugar(V3 p, V3 giro = {}, V3 esc = {1, 1, 1}) { M3 r = giros(giro); return {{r.a * esc.x, r.b * esc.y, r.c * esc.z}, p}; }
// ------------------------------------------------------------------ cor
/// "#A5583E" -> 0..1 como na tela
inline F3 rgb(const string& h) { int o = h.size() && h[0] == '#' ? 1 : 0; if (h.size() < size_t(o + 6)) erro("cor escrita errado: " + h); auto v = [&](int i) { return std::stoi(h.substr(o + i, 2), nullptr, 16) / 255.f; }; return {v(0), v(2), v(4)}; }
inline float lin1(float x) { return x <= .04045f ? x / 12.92f : std::pow((x + .055f) / 1.055f, 2.4f); }
inline float tela1(float x) { return x <= .0031308f ? x * 12.92f : 1.055f * std::pow(x, 1 / 2.4f) - .055f; }
/// "#A5583E" -> luz de verdade (linear), que o cenario 3D usa
inline F3 lin(const string& h) { F3 c = rgb(h); return {lin1(c.x), lin1(c.y), lin1(c.z)}; }
inline float claro(const F3& c) { return .3f * c.x + .59f * c.y + .11f * c.z; }
// ------------------------------------------------------------------ sorteio (sempre igual para a mesma semente)
inline uint32_t emb(uint32_t x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
struct Sorte {
  uint64_t s; explicit Sorte(uint64_t semente = 1) : s(semente * 0x9E3779B97F4A7C15ull + 0x1234567ull) { bits(); bits(); }
  uint64_t bits() { uint64_t z = (s += 0x9E3779B97F4A7C15ull); z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ull; z = (z ^ (z >> 27)) * 0x94D049BB133111EBull; return z ^ (z >> 31); }
  double um() { return (bits() >> 11) * 0x1.0p-53; }                                     // 0..1
  double entre(double a, double b) { return a + (b - a) * um(); }
  int inteiro(int a, int b) { return a + int(bits() % uint64_t(b - a + 1)); }              // a..b, com as pontas
  double normal(double m = 0, double d = 1) { double u = max(um(), 1e-12), v = um(); return m + d * std::sqrt(-2 * std::log(u)) * std::cos(2 * PI * v); }
  template <class T> const T& escolhe(const vector<T>& v) { return v[bits() % v.size()]; }
};
// ------------------------------------------------------------------ trabalho em paralelo
inline int& fios() { static thread_local int n = 0; return n; }                            // quantos nucleos esta parte pode usar (0 = todos)
inline int nucleos() { static int n = [] { const char* e = getenv("NUCLEOS"); int k = e ? atoi(e) : int(std::thread::hardware_concurrency()); return max(1, k); }(); return n; }
template <class F> void paralelo(int n, F f, int bloco = 1) {
  int k = min(fios() ? fios() : nucleos(), (n + bloco - 1) / bloco); if (k <= 1) { for (int i = 0; i < n; i++) f(i); return; }
  std::atomic<int> prox{0}; vector<std::thread> T; auto roda = [&] { fios() = 1; for (int a; (a = prox.fetch_add(bloco)) < n;) for (int i = a, b = min(n, a + bloco); i < b; i++) f(i); };
  for (int i = 0; i < k; i++) T.emplace_back(roda); for (auto& t : T) t.join();
}
// ------------------------------------------------------------------ imagem em numeros
struct Img {
  int w = 0, h = 0, c = 0; vector<float> p; Img() {} Img(int w_, int h_, int c_, float v = 0) : w(w_), h(h_), c(c_), p(size_t(w_) * h_ * c_, v) {}
  float* em(int x, int y) { return &p[(size_t(y) * w + x) * c]; } const float* em(int x, int y) const { return &p[(size_t(y) * w + x) * c]; } bool vazia() const { return p.empty(); }
  float* em_seguro(int x, int y) { return em(limita(x, 0, w - 1), limita(y, 0, h - 1)); } const float* em_seguro(int x, int y) const { return em(limita(x, 0, w - 1), limita(y, 0, h - 1)); }
};
/// cor num ponto quebrado, misturando os 4 vizinhos (borda repete)
inline void pega(const Img& a, float x, float y, float* s) {
  x = limita(x, -1e6f, 1e6f); y = limita(y, -1e6f, 1e6f); int i = int(std::floor(x)), j = int(std::floor(y)); float u = x - i, v = y - j; const float *A = a.em_seguro(i, j), *B = a.em_seguro(i + 1, j), *C = a.em_seguro(i, j + 1), *D = a.em_seguro(i + 1, j + 1);
  for (int k = 0; k < a.c; k++) s[k] = (A[k] * (1 - u) + B[k] * u) * (1 - v) + (C[k] * (1 - u) + D[k] * u) * v;
}
/// muda o tamanho: reduz pela media da area, aumenta misturando vizinhos
inline Img redimensiona(const Img& a, int W, int H) {
  if (a.w == W && a.h == H) return a; Img t(W, a.h, a.c), r(W, H, a.c); int c = a.c;
  auto pesos = [](int n, int m, int i, int& i0, vector<float>& w) {
    double e = double(n) / m; w.clear();
    if (e > 1) { double x0 = i * e, x1 = (i + 1) * e; i0 = int(x0); for (int k = i0; k < x1 - 1e-9 && k < n; k++) w.push_back(float((min(x1, k + 1.) - max(x0, double(k))) / e)); }
    else { double x = (i + .5) * e - .5; i0 = int(std::floor(x)); float u = float(x - i0); w = {1 - u, u}; }
  };
  { vector<vector<float>> P(W); vector<int> I(W); for (int x = 0; x < W; x++) pesos(a.w, W, x, I[x], P[x]);
    paralelo(a.h, [&](int y) { for (int x = 0; x < W; x++) { float* s = t.em(x, y); for (size_t k = 0; k < P[x].size(); k++) { const float* q = a.em_seguro(I[x] + int(k), y); for (int j = 0; j < c; j++) s[j] += q[j] * P[x][k]; } } }, 16); }
  paralelo(H, [&](int y) { vector<float> w; int i0; pesos(a.h, H, y, i0, w); float* s = r.em(0, y); for (size_t k = 0; k < w.size(); k++) { const float* q = t.em(0, limita(i0 + int(k), 0, a.h - 1)); for (int x = 0; x < W * c; x++) s[x] += q[x] * w[k]; } }, 16);
  return r;
}
/// desfoque em sino. A borda repete. Sigma grande trabalha numa copia menor: da na mesma e sai rapido
inline Img borra(const Img& a, double s) {
  if (s < .12 || a.vazia()) return a;
  if (s > 7) { int k = min(16, int(s / 3)); int W = max(2, (a.w + k - 1) / k), H = max(2, (a.h + k - 1) / k); if (W < a.w && H < a.h && W > 2 && H > 2) return redimensiona(borra(redimensiona(a, W, H), std::sqrt(max(.01, s * s / (k * k) - 1 / 6.))), a.w, a.h); }
  int r = int(std::ceil(s * 3)), c = a.c; vector<float> g(r + 1); double t = 0; for (int i = 0; i <= r; i++) t += (i ? 2 : 1) * (g[i] = float(std::exp(-.5 * i * i / (s * s)))); for (auto& x : g) x = float(x / t);
  Img h(a.w, a.h, c), o(a.w, a.h, c);
  paralelo(a.h, [&](int y) { vector<float> L((a.w + 2 * r) * c); for (int x = -r; x < a.w + r; x++) memcpy(&L[(x + r) * c], a.em_seguro(x, y), c * sizeof(float)); float* d = h.em(0, y); const float* m = &L[r * c]; int n = a.w * c; for (int i = 0; i < n; i++) d[i] = m[i] * g[0]; for (int k = 1; k <= r; k++) { float G = g[k]; const float *u = m - k * c, *v = m + k * c; for (int i = 0; i < n; i++) d[i] += (u[i] + v[i]) * G; } }, 8);
  paralelo(a.h, [&](int y) { float* d = o.em(0, y); int n = a.w * c; const float* m = h.em(0, y); for (int i = 0; i < n; i++) d[i] = m[i] * g[0]; for (int k = 1; k <= r; k++) { float G = g[k]; const float *u = h.em(0, max(0, y - k)), *v = h.em(0, min(a.h - 1, y + k)); for (int i = 0; i < n; i++) d[i] += (u[i] + v[i]) * G; } }, 8);
  return o;
}
// ------------------------------------------------------------------ ruido que serve de textura
inline float grad3(int x, int y, int z, float u, float v, float w) { uint32_t h = emb(uint32_t(x) * 73856093u ^ uint32_t(y) * 19349663u ^ uint32_t(z) * 83492791u) & 15; float a = h < 8 ? u : v, b = h < 4 ? v : h == 12 || h == 14 ? u : w; return ((h & 1) ? -a : a) + ((h & 2) ? -b : b); }
/// ruido macio, -1..1
inline float perlin(const F3& p) {
  int x = int(std::floor(p.x)), y = int(std::floor(p.y)), z = int(std::floor(p.z)); float u = p.x - x, v = p.y - y, w = p.z - z; auto f = [](float t) { return t * t * t * (t * (t * 6 - 15) + 10); }; float a = f(u), b = f(v), c = f(w); auto L = [](float t, float m, float n) { return m + t * (n - m); };
  return L(c, L(b, L(a, grad3(x, y, z, u, v, w), grad3(x + 1, y, z, u - 1, v, w)), L(a, grad3(x, y + 1, z, u, v - 1, w), grad3(x + 1, y + 1, z, u - 1, v - 1, w))), L(b, L(a, grad3(x, y, z + 1, u, v, w - 1), grad3(x + 1, y, z + 1, u - 1, v, w - 1)), L(a, grad3(x, y + 1, z + 1, u, v - 1, w - 1), grad3(x + 1, y + 1, z + 1, u - 1, v - 1, w - 1))));
}
/// ruido em camadas, 0..1 (media .5), do grosso ao fino
inline float ruido(F3 p, int camadas = 5, float rug = .6f, float torce = 0) {
  if (torce) p = p + F3(perlin(p + F3(13.5f, 0, 0)), perlin(p + F3(0, 13.5f, 0)), perlin(p + F3(0, 0, 13.5f))) * torce; float s = 0, a = 1, t = 0; for (int i = 0; i < camadas; i++) { s += a * perlin(p); t += a; a *= rug; p = p * 2.f + F3(17.3f, 9.1f, 4.7f); } return .5f + .5f * s / t * 1.25f;
}
// ------------------------------------------------------------------ texto e arquivos
inline vector<string> corta(const string& s, char d) { vector<string> r; std::stringstream f(s); string x; while (std::getline(f, x, d)) r.push_back(x); return r; }
inline string le_arquivo(const fs::path& p) { std::ifstream f(p, std::ios::binary); std::stringstream s; s << f.rdbuf(); return s.str(); }
inline bool grava_arquivo(const fs::path& p, const string& t) { std::ofstream f(p, std::ios::binary); f << t; return bool(f); }
template <class... A> string fmt(const char* f, A... a) { char b[2048]; snprintf(b, sizeof b, f, a...); return b; }
#ifdef _WIN32
#define popen _popen
#define pclose _pclose
#define LE_BIN "rb"
#define GRAVA_BIN "wb"
#else
#define LE_BIN "r"
#define GRAVA_BIN "w"
#endif
/// caminho pronto para a linha de comando
inline string aspas(const fs::path& p) { string s = p.string(), r = "\""; for (char c : s) { if (c == '"' || c == '$' || c == '`' || (c == '\\' && fs::path::preferred_separator == '/')) r += '\\'; r += c; } return r + "\""; }
