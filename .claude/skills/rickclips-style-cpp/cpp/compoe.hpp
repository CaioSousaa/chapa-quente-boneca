// compoe.hpp : junta tudo num quadro. Foto do cenario, ar, personagens, foco da lente, brilho, borda escura, troca de cena, legenda e filme.
#pragma once
#include "efeitos.hpp"
#include "foto.hpp"
#include "legenda.hpp"
#include <chrono>
namespace audio { struct Mesa; }
struct Historia { int nq = 0; vector<Clipe> clipes; vector<Emenda> emendas; function<void(audio::Mesa&)> som; };
namespace compoe {
/// realce de detalhe, como pintura
inline void textura_(Img& a, double e, double f) {
  int n = a.w * a.h; Img y(a.w, a.h, 1), c(a.w, a.h, 1); for (int i = 0; i < n; i++) { float* p = &a.p[i * 3]; float l = claro({p[0], p[1], p[2]}); y.p[i] = l; c.p[i] = limita((p[2] - p[0] + .02f) * 5, 0.f, 1.f) * limita((l - .35f) * 4, 0.f, 1.f); } Img b = borra(y, 2.2 * e + .3), g = borra(y, 16 * e); c = borra(c, 6 * e + .3); paralelo(a.h, [&](int j) { for (int i = j * a.w; i < (j + 1) * a.w; i++) { float d = std::tanh((.42f * (y.p[i] - b.p[i]) + .20f * (y.p[i] - g.p[i])) * 4) / 4 * (1 - .85f * c.p[i]) * float(f); for (int k = 0; k < 3; k++) a.p[i * 3 + k] = limita(a.p[i * 3 + k] + d, 0.f, 1.f); } }, 32);
}
/// o que e muito claro ilumina em volta
inline void florada(Img& a, double e, double lim, double gan) {
  if (gan <= 0) return; Img m(a.w, a.h, 3); for (size_t i = 0; i < a.p.size(); i += 3) { float l = max(a.p[i], max(a.p[i + 1], a.p[i + 2])), k = limita((l - float(lim)) / float(1 - lim), 0.f, 1.f); for (int j = 0; j < 3; j++) m.p[i + j] = k * a.p[i + j]; } Img p = redimensiona(m, max(1, a.w / 4), max(1, a.h / 4)), u = borra(p, max(9 * e / 4, .5)), v = borra(p, max(34 * e / 4, .5)); for (size_t i = 0; i < u.p.size(); i++) u.p[i] = u.p[i] * .55f + v.p[i] * .45f; u = redimensiona(u, a.w, a.h); for (size_t i = 0; i < a.p.size(); i++) a.p[i] = 1 - (1 - a.p[i]) * (1 - limita(u.p[i] * float(gan), 0.f, 1.f));
}
/// desfoque em disco, como o de uma lente
inline Img disco(const Img& a0, double r, int red) {
  const Img* A = &a0; Img t; if (red > 1) { t = redimensiona(a0, max(1, a0.w / red), max(1, a0.h / red)); A = &t; r /= red; } const Img& a = *A; int W = a.w, H = a.h, c = a.c, R = int(std::ceil(r)); vector<float> m(2 * R + 1); double ar = 0; for (int j = -R; j <= R; j++) { double q = (r + .25) * (r + .25) - j * j; m[j + R] = q > 0 ? float(std::sqrt(q)) : 0; ar += 2 * m[j + R]; } Img s(W + 2 * R + 3, H, c), o(W, H, c); int L = W + 2 * R + 2;
  paralelo(H, [&](int y) { float* p = s.em(0, y); for (int k = 0; k < c; k++) p[k] = 0; for (int x = 0; x < L; x++) { const float* q = a.em(limita(x - R - 1, 0, W - 1), y); for (int k = 0; k < c; k++) p[(x + 1) * c + k] = p[x * c + k] + q[k]; } }, 8);
  float ia = float(1 / ar); paralelo(H, [&](int y) { float* d = o.em(0, y); for (int j = -R; j <= R; j++) { float w = m[j + R]; if (w <= 0) continue; const float* p = s.em(0, limita(y + j, 0, H - 1)); float hi = R + 1.5f + w, lo = R + 1.5f - w; int ih = int(hi), il = int(lo); float fh = hi - ih, fl = lo - il; const float *h = p + ih * c, *l = p + il * c; int n = W * c; for (int i = 0; i < n; i++) d[i] += (h[i] * (1 - fh) + h[i + c] * fh - l[i] * (1 - fl) - l[i + c] * fl) * ia; } }, 8);
  return red > 1 ? redimensiona(o, a0.w, a0.h) : o;
}
/// foco: ab = raio (px de 1080) do que esta no infinito. O que esta na frente do foco vaza por cima
inline void desfoca(Img& a, const Img& z, double F, double ab, double e) {
  int n = a.w * a.h; float A = float(ab * e), fg = A * .10f, lim = float(34 * e), E = float(e); vector<float> fu(n), fr(n); float mu = 0, mf = 0; for (int i = 0; i < n; i++) { float c = A * limita((z.p[i] - float(F)) / max(z.p[i], .03f), -1.5f, 1.f), b = max(std::fabs(c) - fg, 0.f); (c > 0 ? fu[i] : fr[i]) = min(b, lim); mu = max(mu, fu[i]); mf = max(mf, fr[i]); } if (mu <= .5f * E && mf <= 1.2f * E) return;
  Img l(a.w, a.h, 3); paralelo(a.h, [&](int y) { for (int i = y * a.w; i < (y + 1) * a.w; i++) { float* p = &a.p[i * 3]; F3 c(std::pow(max(p[0], 0.f), 2.2f), std::pow(max(p[1], 0.f), 2.2f), std::pow(max(p[2], 0.f), 2.2f)); float k = limita((claro(c) - .62f) / .38f, 0.f, 1.f); k = 1 + 2.2f * k * k; l.p[i * 3] = c.x * k; l.p[i * 3 + 1] = c.y * k; l.p[i * 3 + 2] = c.z * k; } }, 16); Img o = l, q(a.w, a.h, 4); const double R[6] = {1.6 * e, 3.2 * e, 6 * e, 10.5 * e, 17 * e, 27 * e};
  auto monta = [&](auto peso) { paralelo(a.h, [&](int y) { for (int i = y * a.w; i < (y + 1) * a.w; i++) { float w = peso(i); for (int k = 0; k < 3; k++) q.p[i * 4 + k] = l.p[i * 3 + k] * w; q.p[i * 4 + 3] = w; } }, 16); };
  for (int k = 0; k < 6; k++) { float r = float(R[k]), an = k ? float(R[k - 1]) : 0; if (mu <= an * 1.02f) break; monta([&](int i) { return limita((fu[i] - an * .45f) / (r * .35f + 1e-3f), 0.f, 1.f) + 1e-4f; }); Img g = disco(q, r, r < 5 ? 1 : r < 14 ? 2 : 4); paralelo(a.h, [&](int y) { for (int i = y * a.w; i < (y + 1) * a.w; i++) { float t = limita((fu[i] - an) / (r - an), 0.f, 1.f); if (t <= 0) continue; float iw = t / max(g.p[i * 4 + 3], 1e-6f); for (int j = 0; j < 3; j++) o.p[i * 3 + j] = o.p[i * 3 + j] * (1 - t) + g.p[i * 4 + j] * iw; } }, 16); }
  if (mf > 1.2f * E) for (auto& p : {pair<double, double>{1.2, 5}, {6, 12}, {13, 24}}) { float lo = float(p.first) * E, r = float(p.second); float mw = 0; auto pe = [&](int i) { return limita((fr[i] - lo) / (2.5f * E), 0.f, 1.f) * (r < 20 ? limita((r * 1.9f * E - fr[i]) / (3 * E), 0.f, 1.f) : 1.f); }; for (int i = 0; i < n; i += 7) mw = max(mw, pe(i)); if (mw < .02f) continue; monta(pe); Img g = disco(q, r * e, r * e < 5 ? 1 : r < 14 ? 2 : 4); paralelo(a.h, [&](int y) { for (int i = y * a.w; i < (y + 1) * a.w; i++) { float al = limita(g.p[i * 4 + 3] * 1.15f, 0.f, 1.f); if (al <= 0) continue; float iw = al / max(g.p[i * 4 + 3], 1e-3f); for (int j = 0; j < 3; j++) o.p[i * 3 + j] = o.p[i * 3 + j] * (1 - al) + g.p[i * 4 + j] * iw; } }, 16); }
  paralelo(a.h, [&](int y) { for (int i = y * a.w * 3; i < (y + 1) * a.w * 3; i++) { float s = std::pow(max(o.p[i], 0.f), 1 / 2.2f); a.p[i] = s > .92f ? .92f + .08f * (1 - std::exp(-(s - .92f) / .08f)) : s; } }, 16);
}
}   // namespace compoe
/// o quadro pronto da cena (sem troca de cena e sem legenda)
inline Img quadro_pronto(const Clipe& P, const Mundo& w, int q, double e, Grau g, bool cru = false) {
  using namespace compoe; Placa L = fotografa(w, P, q, e, g); if (cru) return L.a; textura_(L.a, e, P.realce); const Ar& ar = P.tons.ar; if (ar.forca > 0) { F3 c = rgb(ar.cor); for (size_t i = 0; i < L.z.p.size(); i++) { float z = L.z.p[i]; if (z >= 9000) continue; float m = std::pow(limita((z - float(ar.perto)) / float(ar.longe - ar.perto), 0.f, 1.f), .8f) * float(ar.forca); for (int k = 0; k < 3; k++) L.a.p[i * 3 + k] = L.a.p[i * 3 + k] * (1 - m) + c[k] * m; } }
  florada(L.a, e, .82, P.tons.florada); Quadro Q; Q.comeca(P, q, std::move(L.a), std::move(L.z)); Cam c = posec(P, q); if (P.cena) P.cena(Q, q);
  double ab = P.ab ? P.ab(q) : 10; for (auto& x : Q.a.p) x = limita(x, 0.f, 1.f); desfoca(Q.a, Q.zf, c.F, ab * limita(std::pow(6 / c.F, .7), .45, 1.5), e); F3 gn = P.tons.ganho; float vi = float(P.tons.vinheta); paralelo(Q.H, [&](int y) { for (int x = 0; x < Q.W; x++) { static const float NADA[4] = {}; float* p = Q.a.em(x, y); const float* t = Q.top.vazia() ? NADA : Q.top.em(x, y); float X = (float(x / e) - 540) / 760, Y = (float(y / e) - 960) / 1250, v = 1 - vi * limita(X * X + Y * Y - .35f, 0.f, 1.f); for (int k = 0; k < 3; k++) p[k] = limita((p[k] * (1 - t[3]) + t[k]) * v * gn[k], 0.f, 1.f); } }, 32); return std::move(Q.a);
}
/// varios quadros ao mesmo tempo, cada um com alguns nucleos
inline void em_quadros(const vector<int>& qs, function<void(int)> fn) { int n = int(qs.size()), T = nucleos(), par = min(n, max(1, T / 3)), cada = max(1, T / max(1, par)); std::atomic<int> k{0}; vector<std::thread> V; for (int i = 0; i < par; i++) V.emplace_back([&] { fios() = cada; for (int j; (j = k++) < n;) fn(qs[j]); }); for (auto& t : V) t.join(); }
// ------------------------------------------------------------------ montagem
struct Montagem {
  const Historia& h; fs::path pasta, k; int W, H; double e; bool limpo; Legendas leg; map<string, const Clipe*> cl; std::mutex mx; map<string, shared_ptr<Img>> obj;
  Montagem(const Historia& h_, fs::path p, fs::path k_, double e_, bool l) : h(h_), pasta(std::move(p)), k(std::move(k_)), W(int(std::lround(1080 * e_))), H(int(std::lround(1920 * e_))), e(e_), limpo(l) { for (auto& c : h.clipes) cl[c.nome] = &c; if (!limpo) leg = le_legendas(pasta / "som/legendas.tsv"); }
  Img le(const string& c, int q) const { const Clipe& P = *cl.at(c); Img i = le_imagem(k / c / fmt("q%04d.jpg", limita(q, P.q0, P.q1))); Img r(i.w, i.h, 3); for (size_t j = 0, n = size_t(i.w) * i.h; j < n; j++) for (int a = 0; a < 3; a++) r.p[j * 3 + a] = i.p[j * 4 + a]; return redimensiona(r, W, H); }
  /// objeto que cruza a lente na troca de cena, ja desfocado
  shared_ptr<Img> objeto(const Emenda& m, int t) { string n = m.objeto + (m.dx ? "_h/p" : "_v/p") + fmt("%02d", t + 8), ch = n + (m.dx < 0 || m.dy < 0 ? "-" : "+"); { std::lock_guard<std::mutex> g(mx); auto i = obj.find(ch); if (i != obj.end()) return i->second; } Img a = le_imagem(PASTA_SKILL() / "passa" / (n + ".webp")); for (size_t i = 0; i < a.p.size(); i += 4) for (int j = 0; j < 3; j++) a.p[i + j] *= a.p[i + 3]; a = compoe::disco(a, 5.5, 1); if (m.dx < 0) for (int y = 0; y < a.h; y++) for (int x = 0; x < a.w / 2; x++) for (int j = 0; j < 4; j++) std::swap(a.em(x, y)[j], a.em(a.w - 1 - x, y)[j]); if (m.dy < 0) for (int y = 0; y < a.h / 2; y++) for (int x = 0; x < a.w * 4; x++) std::swap(a.em(0, y)[x], a.em(0, a.h - 1 - y)[x]); auto r = std::make_shared<Img>(redimensiona(a, W, H)); std::lock_guard<std::mutex> g(mx); return obj[ch] = r; }
  Img passa(int q, const Emenda& m) {
    int t = q - int(m.q); auto o = objeto(m, t); bool h_ = m.dx != 0; int n = h_ ? W : H, L = h_ ? H : W; double c = n / 2. + (h_ ? -118. : 208.) * t * (h_ ? m.dx : m.dy) * e; vector<double> b(L); auto al = [&](int i, int j) { return h_ ? o->em(j, i)[3] : o->em(i, j)[3]; };
    for (int i = 0; i < L; i++) { int p0 = -1, p1 = -1; for (int j = 0; j < n; j++) if (al(i, j) > .55f) { if (p0 < 0) p0 = j; p1 = j; } double a = p0 < 0 ? c : p0, d = p0 < 0 ? c : p1, x = (a + d) / 2; if (a <= 1) x = min(x, c); if (d >= n - 2) x = max(x, c); b[i] = x; } Img bi(1, L, 1); for (int i = 0; i < L; i++) bi.p[i] = float(b[i]); bi = borra(bi, 5); bool lado = h_ ? m.dx > 0 : m.dy < 0; bool A = false, B = false; for (int i = 0; i < L; i++) { if (bi.p[i] > 0) (lado ? A : B) = true; if (bi.p[i] < n - 1) (lado ? B : A) = true; } Img de, pa; if (A) de = le(m.de, q); if (B) pa = le(m.para, q); if (de.vazia()) de = pa; if (pa.vazia()) pa = de;
    Img r(W, H, 3); paralelo(H, [&](int y) { for (int x = 0; x < W; x++) { float d = (h_ ? float(x) - bi.p[y] : float(y) - bi.p[x]); bool novo = lado ? d > 0 : d < 0; const float *s = (novo ? pa : de).em(x, y), *p = o->em(x, y); float* z = r.em(x, y); for (int k_ = 0; k_ < 3; k_++) z[k_] = s[k_] * (1 - p[3]) + p[k_]; } }, 32); return r;
  }
  Img quadro(int q) {
    Img a; string c = h.clipes[0].nome; for (auto& m : h.emendas) { if (std::abs(q - int(m.q)) <= 8) a = passa(q, m); if (q >= m.q) c = m.para; } if (h.emendas.empty()) for (auto& k_ : h.clipes) if (q >= k_.q0) c = k_.nome; if (a.vazia()) a = le(c, q);
    // grao fino, para a imagem nao ficar plastica
    Sorte s(uint64_t(q) + 1); Img g(W / 2 + 1, H / 2 + 1, 1); auto nr = [&] { uint64_t b = s.bits(); return (float(b & 0xffff) + float((b >> 16) & 0xffff) + float((b >> 32) & 0xffff) + float(b >> 48)) / 65536.f * 1.7320508f - 3.4641016f; }; for (auto& x : g.p) x = nr(); g = redimensiona(g, W, H); for (size_t i = 0; i < g.p.size(); i++) { float n = (g.p[i] * .7f + nr() * .5f) * 1.5f / 255; for (int j = 0; j < 3; j++) a.p[i * 3 + j] += n; } if (!limpo) poe_legenda(a, leg, q, e); return a;
  }
  void filme(const fs::path& sai, bool som) {
    fs::path mix = pasta / "som/mix.wav", t = sai; t.replace_extension(".meio.mp4"); som = som && fs::exists(mix); string c = ffmpeg() + fmt(" -y -loglevel error -f rawvideo -pix_fmt rgb24 -s %dx%d -r 30 -i - ", W, H) + (som ? "-i " + aspas(mix) + " " : "") + "-c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart " + (som ? "-c:a aac -b:a 256k -shortest " : "") + aspas(t); FILE* f = popen(c.c_str(), GRAVA_BIN); if (!f) erro("nao consegui chamar o FFmpeg"); int B = nucleos() * 2;
    for (int q = 0; q < h.nq; q += B) { int n = min(B, h.nq - q); vector<string> s(n); paralelo(n, [&](int i) { s[i] = em_bytes(quadro(q + i)); }); for (auto& x : s) if (fwrite(x.data(), 1, x.size(), f) != x.size()) erro("o FFmpeg parou no meio da montagem"); } if (pclose(f)) erro("a montagem falhou"); fs::rename(t, sai);
  }
};
