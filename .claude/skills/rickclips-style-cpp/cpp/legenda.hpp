// legenda.hpp : legenda palavra por palavra. Branca, contorno preto, centro da tela, linha de base em y = 1376.
#pragma once
#include "tela.hpp"
struct Legenda { int a = 0, b = 0; string t; };                                 // aparece do quadro a ao quadro b (sem o b)
typedef vector<Legenda> Legendas;
/// legendas.tsv: inicio, fim e texto, separados por tab. Vazio se o arquivo nao existir
inline Legendas le_legendas(const fs::path& arquivo_tsv) { Legendas R; std::stringstream f(le_arquivo(arquivo_tsv)); string l; while (std::getline(f, l)) { while (!l.empty() && l.back() == '\r') l.pop_back(); auto c = corta(l, '\t'); if (c.size() >= 3 && !c[2].empty()) R.push_back({atoi(c[0].c_str()), atoi(c[1].c_str()), c[2]}); } return R; }
/// desenha a legenda do quadro q direto na imagem. e = tamanho do video (1 = 1080 x 1920). A troca tem um rebote curto.
/// Nada fica guardado entre chamadas: pode rodar em varios nucleos ao mesmo tempo
inline void poe_legenda(Img& quadro_rgb, const Legendas& L, int q, double e) {
  const Legenda* l = nullptr; for (auto& k : L) if (q >= k.a && q < k.b) { l = &k; break; } if (!l) return; constexpr double TAM = 77, CONDENSA = .92, BASE = 1376; const Fonte& f = fonte_legenda();
  double w = f.largura(l->t, TAM), t = q - l->a, k = (t < 9 ? 1 - .16 * std::exp(-t * .55) * std::cos(t * 1.05) : 1) * min(1., 1000 / (w * CONDENSA)), sx = CONDENSA * e * k, sy = e * k, y = (BASE - 20 * (1 - k)) * e;
  int W = int(std::ceil((w + 60) * sx)) + 2, H = int(std::ceil(134 * sy)) + 2, X = int(std::floor(540 * e - W / 2.)), Y = int(std::floor(y - 90 * sy)); Canvas C(W, H); C.translate(540 * e - X, y - Y); C.scale(sx, sy); Path p = f.texto(l->t, -w / 2, 0, TAM); Paint s = S(12, "#000000"); C.save(); C.translate(1, 3); s.borrao = 2.2; C.drawPath(p, s); C.restore(); s.borrao = 0; C.drawPath(p, s); C.drawPath(p, F("#FFFFFF"));
  int c = min(3, quadro_rgb.c); for (int v = max(0, -Y); v < H && v + Y < quadro_rgb.h; v++) for (int u = max(0, -X); u < W && u + X < quadro_rgb.w; u++) { const float* a = &C.px[(size_t(v) * W + u) * 4]; if (a[3] <= 0) continue; float* d = quadro_rgb.em(u + X, v + Y); for (int j = 0; j < c; j++) d[j] = d[j] * (1 - a[3]) + a[j]; }
}
