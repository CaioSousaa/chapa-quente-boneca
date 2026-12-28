// camera.hpp : o clipe (uma cena), as chaves de camera e o caminho continuo dela.
#pragma once
#include "base.hpp"
struct Quadro; struct Mundo;                                   // efeitos.hpp e mundo.hpp
/// C = lugar; R = colunas (direita, baixo, frente); f = lente em px de 1080; F = distancia do foco
struct Cam { V3 C; M3 R; double f = 1300, F = 5; };
struct Bez { double x1, y1, x2, y2; };
constexpr Bez PICO{.825, 0, .15, 1}, SUAVE{.695, 0, .29, 1}, FREIO{.35, 0, 0, 1}, ARRANCA{1, 0, .75, 1}, GEO{.37, 0, .33, .98}, EASE{.333, 0, .667, 1}, LIN{0, 0, 1, 1}, CHICOTE{.81, .10, .45, .98};
/// curva de velocidade: x = tempo 0..1 -> quanto andou
inline double bez(double x, const Bez& c) { if (x <= 0) return 0; if (x >= 1) return 1; double a = 0, b = 1, u = .5; for (int i = 0; i < 26; i++) { u = (a + b) / 2; double X = 3 * c.x1 * u * (1 - u) * (1 - u) + 3 * c.x2 * u * u * (1 - u) + u * u * u; (X < x ? a : b) = u; } return 3 * c.y1 * u * (1 - u) * (1 - u) + 3 * c.y2 * u * u * (1 - u) + u * u * u; }
/// chave de camera: quadro, lugar, para onde olha, lente (1000 abre, 1500 fecha), giro em graus
struct Chave { double q; V3 pos, alvo; double lente; double giro = 0; };
struct Tranco { double q, forca, dur; };                        // pancada que balanca a camera e some
struct Ar { string cor; double perto = 0, longe = 1, forca = 0; };   // o longe embranquece
struct Tons { string csombra = "#5A2E5E", esc = "#7A5C9C", luz = "#FFE6B8"; Ar ar{"", 0, 1, 0}; double florada = .26, vinheta = .20; F3 amb{1, 1, 1}, ganho{1, 1, 1}; };
struct Emenda { string de, para; double q; double dx, dy; string objeto; double forca = .030; };
struct Clipe {
  string nome; int q0 = 0, q1 = 0; vector<Chave> cam; double mac = 0; V3 sol{-.5, .4, -.75}; Tons tons; vector<Tranco> treme; function<V3(double)> segue; vector<pair<double, double>> fo; function<double(double)> ab; double realce = 1, viva = 1, chao = .12; bool prof = true;
  function<void(Mundo&)> mundo; function<void(Quadro&, int)> cena;
  struct Corrida { bool tem = false; double q = 0, dx = 0, dy = 0, f = 0; } sai, entra; vector<array<double, 8>> trilha; int t0 = 0;
  /// caminho unico: liga as chaves e passa um filtro em sino no tempo. A velocidade muda macia e nunca zera
  void prepara() {
    if (cam.empty()) erro("a cena " + nome + " esta sem camera"); if (cam.size() == 1) { Chave k = cam[0]; k.q += 30; cam.push_back(k); } int a = q0 - 90, b = q1 + 90, n = b - a + 1; vector<array<double, 8>> X, V(n); for (auto& k : cam) X.push_back({k.pos.x, k.pos.y, k.pos.z, k.alvo.x, k.alvo.y, k.alvo.z, std::log(k.lente), k.giro}); size_t m = cam.size(), s = 0;
    for (int i = 0; i < n; i++) { double q = a + i; while (s + 2 < m && q > cam[s + 1].q) s++; double t = (q - cam[s].q) / (cam[s + 1].q - cam[s].q); for (int j = 0; j < 8; j++) V[i][j] = X[s][j] + (X[s + 1][j] - X[s][j]) * t; }
    vector<double> d; for (size_t i = 1; i < m; i++) d.push_back(cam[i].q - cam[i - 1].q); std::sort(d.begin(), d.end()); double md = d.size() % 2 ? d[d.size() / 2] : (d[d.size() / 2 - 1] + d[d.size() / 2]) / 2, sg = mac ? mac : limita(md * .24, 7., 13.); vector<double> g(81); double t = 0; for (int i = -40; i <= 40; i++) t += g[i + 40] = std::exp(-.5 * (i / sg) * (i / sg)); t0 = a + 40; trilha.assign(n - 80, {}); for (int i = 0; i < n - 80; i++) for (int k = 0; k <= 80; k++) for (int j = 0; j < 8; j++) trilha[i][j] += V[i + k][j] * g[k] / t;
  }
};
inline V3 mao_viva(double q, double s = 0) { double t = q / 30; return {std::sin(t * 1.13 + s) + .5 * std::sin(t * 2.41 + s * 2), std::sin(t * .97 + s * 1.7) + .4 * std::sin(t * 2.9 + s), .7 * std::sin(t * 1.31 + s * .6) + .4 * std::sin(t * 2.2 + s * 3)}; }
/// a camera do clipe no quadro q (aceita quadro quebrado)
inline Cam posec(const Clipe& P, double q) {
  double x = limita(q - P.t0, 0., P.trilha.size() - 1.001); int i = int(x); double v[8]; for (int j = 0; j < 8; j++) v[j] = P.trilha[i][j] + (P.trilha[i + 1][j] - P.trilha[i][j]) * (x - i); V3 C(v[0], v[1], v[2]), A(v[3], v[4], v[5]); double f = std::exp(v[6]), g = v[7], D = tam(A - C);
  C = C + mao_viva(q) * (.0035 * D * P.viva * min(1., f / 1500 + .4)); A = A + mao_viva(q, 2.) * (.0038 * D * P.viva * min(1., 1500 / f)); for (auto& k : P.treme) { double t = q - k.q; if (t >= 0 && t < k.dur * 4) { double e = k.forca * std::exp(-t / k.dur * 1.6); A = A + V3(std::sin(t * 2.1), 0, std::cos(t * 2.6)) * (D * e); g += e * 60 * std::sin(t * 1.9); } }
  if (P.segue) { V3 s = P.segue(q); C = C + s; A = A + s; } V3 z = uni(A - C), X = uni(cruz(z, {0, 0, 1})), Y = cruz(z, X);
  auto corre = [&](const Clipe::Corrida& k, double sg) { if (!k.tem) return; double w = sg * (q - k.q) / 5, d = sg * k.f * 5 * std::log1p(std::exp(min(w, 40.))) * D; V3 e = X * k.dx + V3(0, 0, 1) * k.dy; C = C + e * d; A = A + e * d; }; corre(P.sai, 1); corre(P.entra, -1);
  if (P.chao > -900) C.z = max(C.z, P.chao); double r = rad(g), F = D; if (!P.fo.empty()) { double s = 0; for (int d = -6; d <= 6; d++) { vector<double> a, b; for (auto& k : P.fo) a.push_back(k.first), b.push_back(std::log(k.second)); s += interp(q + d, a, b); } F = std::exp(s / 13); }
  return {C, {X * std::cos(r) + Y * std::sin(r), Y * std::cos(r) - X * std::sin(r), z}, f, F};
}
/// valor por chaves com curva, para caminho de personagem e objeto
struct Passo { double q; V3 p; Bez c = EASE; };
inline V3 entre(const vector<Passo>& K, double q) { if (q <= K[0].q) return K[0].p; for (size_t i = 1; i < K.size(); i++) if (q <= K[i].q) return mistura(K[i - 1].p, K[i].p, bez((q - K[i - 1].q) / (K[i].q - K[i - 1].q), K[i].c)); return K.back().p; }
/// onde o ponto do mundo cai na tela (px de 1080 x 1920) e a que distancia
struct Visto { V2 p; double z, f; };
inline Visto projeta(const Cam& c, const V3& P) { V3 d = P - c.C; double x = ponto(d, c.R.a), y = ponto(d, c.R.b), z = ponto(d, c.R.c), k = max(z, 1e-3); return {{c.f * x / k + 540, c.f * y / k + 960}, z, c.f}; }
