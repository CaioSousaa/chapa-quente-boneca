// raio.hpp : acha onde cada raio de luz bate. Arvore de caixas com 4 filhos, usada duas vezes: dentro de cada malha e entre os objetos.
#pragma once
#include "base.hpp"
typedef float f4 __attribute__((vector_size(16)));
inline f4 f4x(float v) { return f4{v, v, v, v}; }
typedef int32_t i4 __attribute__((vector_size(16))); typedef int64_t l2 __attribute__((vector_size(16)));
inline bool algum(i4 m) { l2 a = (l2)m; return (a[0] | a[1]) != 0; }
inline f4 mn(f4 a, f4 b) { return a < b ? a : b; } inline f4 mx(f4 a, f4 b) { return a > b ? a : b; }
struct Raio { F3 o, d; float t = 1e30f; };                       // t = ate onde vale
struct Batida { float t = 1e30f, u = 0, v = 0; int tri = -1, obj = -1; };
struct Caixa3 { F3 a{1e30f, 1e30f, 1e30f}, b{-1e30f, -1e30f, -1e30f}; void junta(const F3& p) { a = {min(a.x, p.x), min(a.y, p.y), min(a.z, p.z)}; b = {max(b.x, p.x), max(b.y, p.y), max(b.z, p.z)}; } void junta(const Caixa3& c) { junta(c.a); junta(c.b); } float area() const { F3 d = b - a; return d.x < 0 ? 0 : d.x * d.y + d.y * d.z + d.z * d.x; } };
struct No4 { f4 x0, y0, z0, x1, y1, z1; int f[4]; int n[4]; };       // n > 0: folha com n itens a partir de f; n == 0: no f; n < 0: vazio
/// monta a arvore; ordem = itens na ordem das folhas
inline void monta_arvore(const vector<Caixa3>& C, vector<No4>& N, vector<int>& ordem, int folha = 4) {
  int n = int(C.size()); ordem.resize(n); for (int i = 0; i < n; i++) ordem[i] = i; N.clear(); if (!n) return; vector<F3> M(n); for (int i = 0; i < n; i++) M[i] = (C[i].a + C[i].b) * .5f; struct Ped { int a, b; Caixa3 c; };
  auto divide = [&](const Ped& p, Ped& l, Ped& r) -> bool {
    int k = p.b - p.a; if (k <= folha) return false; Caixa3 m; for (int i = p.a; i < p.b; i++) m.junta(M[ordem[i]]); F3 d = m.b - m.a; constexpr int B = 12; float melhor = 1e30f; int be = -1, bc = 0;
    for (int e = 0; e < 3; e++) { if (d[e] < 1e-9f) continue; Caixa3 b[B]; int c[B] = {}; float s = B * .9999f / d[e]; for (int i = p.a; i < p.b; i++) { int j = int((M[ordem[i]][e] - m.a[e]) * s); b[j].junta(C[ordem[i]]); c[j]++; } Caixa3 r_[B]; int cr[B]; Caixa3 q; int z = 0; for (int j = B - 1; j > 0; j--) { q.junta(b[j]); z += c[j]; r_[j] = q; cr[j] = z; } q = {}; z = 0; for (int j = 0; j < B - 1; j++) { q.junta(b[j]); z += c[j]; if (!z || !cr[j + 1]) continue; float v = q.area() * z + r_[j + 1].area() * cr[j + 1]; if (v < melhor) { melhor = v; be = e; bc = j; } } }
    int mid; if (be < 0) mid = (p.a + p.b) / 2; else { float s = B * .9999f / d[be]; mid = int(std::partition(ordem.begin() + p.a, ordem.begin() + p.b, [&](int i) { return int((M[i][be] - m.a[be]) * s) <= bc; }) - ordem.begin()); if (mid == p.a || mid == p.b) mid = (p.a + p.b) / 2; }
    l = {p.a, mid, {}}; r = {mid, p.b, {}}; for (int i = l.a; i < l.b; i++) l.c.junta(C[ordem[i]]); for (int i = r.a; i < r.b; i++) r.c.junta(C[ordem[i]]); return true;
  };
  Ped raiz{0, n, {}}; for (auto& c : C) raiz.c.junta(c); struct Tar { Ped p; int no; }; vector<Tar> T; N.push_back({}); T.push_back({raiz, 0});
  while (!T.empty()) {
    Tar t = T.back(); T.pop_back(); vector<Ped> F{t.p}; vector<bool> fim{false}; while (F.size() < 4) { int k = -1; float a = -1; for (size_t i = 0; i < F.size(); i++) if (!fim[i] && F[i].c.area() > a) { a = F[i].c.area(); k = int(i); } if (k < 0) break; Ped l, r; if (divide(F[k], l, r)) { F[k] = l; F.push_back(r); fim.push_back(false); } else fim[k] = true; }
    No4 o; float v[6][4]; for (int i = 0; i < 4; i++) { if (i < int(F.size())) { const Caixa3& c = F[i].c; float g[6] = {c.a.x, c.a.y, c.a.z, c.b.x, c.b.y, c.b.z}; for (int j = 0; j < 6; j++) v[j][i] = g[j]; int k = F[i].b - F[i].a; if (k <= folha) { o.f[i] = F[i].a; o.n[i] = k; } else { o.f[i] = int(N.size()); o.n[i] = 0; N.push_back({}); T.push_back({F[i], o.f[i]}); } } else { for (int j = 0; j < 6; j++) v[j][i] = j < 3 ? 1e30f : -1e30f; o.f[i] = 0; o.n[i] = -1; } }
    memcpy(&o.x0, v, sizeof v); N[t.no] = o;
  }
}
/// percorre a arvore do mais perto para o mais longe; folha(ini, n) devolve true para parar
template <class G> inline bool percorre(const vector<No4>& N, const F3& o, const F3& d, float& tmax, G folha) {
  if (N.empty()) return false; auto iv = [](float x) { return 1.f / (std::fabs(x) < 1e-20f ? std::copysign(1e-20f, x) : x); }; f4 ix = f4x(iv(d.x)), iy = f4x(iv(d.y)), iz = f4x(iv(d.z)), ox = f4x(o.x), oy = f4x(o.y), oz = f4x(o.z); struct P { int f, n; float t; } pi[96]; int s = 0; pi[s++] = {0, 0, 0};
  while (s) {
    P p = pi[--s]; if (p.t > tmax) continue; if (p.n > 0) { if (folha(p.f, p.n)) return true; continue; } const No4& q = N[p.f]; f4 a = (q.x0 - ox) * ix, b = (q.x1 - ox) * ix, c = (q.y0 - oy) * iy, e = (q.y1 - oy) * iy, g = (q.z0 - oz) * iz, h = (q.z1 - oz) * iz; f4 t0 = mx(mx(mn(a, b), mn(c, e)), mx(mn(g, h), f4x(0))), t1 = mn(mn(mx(a, b), mx(c, e)), mn(mx(g, h), f4x(tmax))) * f4x(1.0000004f);
    i4 bom = t0 <= t1; if (!algum(bom)) continue; int32_t b4[4]; float ts[4]; memcpy(b4, &bom, 16); memcpy(ts, &t0, 16); int ini = s; for (int i = 0; i < 4; i++) if (b4[i] && q.n[i] >= 0) { P x{q.f[i], q.n[i], ts[i]}; int j = s++; while (j > ini && pi[j - 1].t < x.t) { pi[j] = pi[j - 1]; j--; } pi[j] = x; }
  }
  return false;
}
struct Tri4 { f4 ax, ay, az, bx, by, bz, cx, cy, cz; int id[4]; };     // ponta e dois lados
/// malha pronta para receber raio. Cada canto de triangulo tem a sua normal e o seu lugar na textura
struct Malha {
  vector<F3> v; vector<array<int, 3>> t; vector<F3> n; vector<V2> uv; vector<int> mi; vector<F3> cor; F3 meia{}; float bis = 0; bool furada = false;   // n e uv: 3 por triangulo; mi: tinta de cada triangulo; meia: caixa (metade de cada lado); furada: tem textura com transparencia
  vector<No4> arv; vector<Tri4> f; vector<int> ini; Caixa3 cx;
  void pronta() {
    vector<Caixa3> C(t.size()); cx = {}; for (size_t i = 0; i < t.size(); i++) { for (int k : t[i]) C[i].junta(v[k]); cx.junta(C[i]); } vector<int> o; monta_arvore(C, arv, o); f.clear();
    for (auto& q : arv) for (int k = 0; k < 4; k++) if (q.n[k] > 0) { Tri4 T; float g[9][4] = {}; for (int j = 0; j < 4; j++) { T.id[j] = j < q.n[k] ? o[q.f[k] + j] : -1; if (T.id[j] < 0) continue; auto& r = t[T.id[j]]; F3 a = v[r[0]], b = v[r[1]] - a, c = v[r[2]] - a; float s[9] = {a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z}; for (int m = 0; m < 9; m++) g[m][j] = s[m]; } memcpy(&T.ax, g, sizeof g); q.f[k] = int(f.size()); q.n[k] = 1; f.push_back(T); }
  }
  /// aceita(tri, u, v) diz se a batida vale (folha furada deixa passar)
  template <class A> bool bate(const F3& o, const F3& d, Batida& b, bool qualquer, A aceita) const {
    f4 dx = f4x(d.x), dy = f4x(d.y), dz = f4x(d.z), ox = f4x(o.x), oy = f4x(o.y), oz = f4x(o.z); bool achou = false;
    percorre(arv, o, d, b.t, [&](int i0, int) {
      const Tri4& T = f[i0]; f4 px = dy * T.cz - dz * T.cy, py = dz * T.cx - dx * T.cz, pz = dx * T.cy - dy * T.cx, de = T.bx * px + T.by * py + T.bz * pz; f4 sx = ox - T.ax, sy = oy - T.ay, sz = oz - T.az, u = sx * px + sy * py + sz * pz; f4 qx = sy * T.bz - sz * T.by, qy = sz * T.bx - sx * T.bz, qz = sx * T.by - sy * T.bx, v_ = dx * qx + dy * qy + dz * qz, t_ = T.cx * qx + T.cy * qy + T.cz * qz;
      f4 iD = f4x(1) / de; u = u * iD; v_ = v_ * iD; t_ = t_ * iD; i4 bom = (u >= f4x(0)) & (v_ >= f4x(0)) & (u + v_ <= f4x(1)) & (t_ > f4x(1e-5f)) & (t_ < f4x(b.t)); if (!algum(bom)) return false; int32_t m[4]; float U[4], V[4], t2[4]; memcpy(m, &bom, 16); memcpy(U, &u, 16); memcpy(V, &v_, 16); memcpy(t2, &t_, 16);
      for (int k = 0; k < 4; k++) { if (!m[k] || T.id[k] < 0 || t2[k] >= b.t || !aceita(T.id[k], U[k], V[k])) continue; b.t = t2[k]; b.u = U[k]; b.v = V[k]; b.tri = T.id[k]; achou = true; if (qualquer) return true; }
      return false; });
    return achou;
  }
};
struct L3 { F3 a, b, c, t; };                                      // lugar em numeros curtos
inline F3 vai(const L3& l, const F3& p) { return l.a * p.x + l.b * p.y + l.c * p.z; }
inline L3 curto(const Lugar& l) { return {F3(l.m.a), F3(l.m.b), F3(l.m.c), F3(l.t)}; }
/// um objeto no quadro: a malha, onde esta e de quem veio
struct Copia { const Malha* m; L3 l, i; int no; bool camera = true, sombra = true, rebate = true; float sorte = 0; };
struct CenaRaio {
  vector<Copia> c; vector<No4> arv; vector<int> ordem;
  void pronta() { vector<Caixa3> C(c.size()); for (size_t i = 0; i < c.size(); i++) { const Caixa3& k = c[i].m->cx; for (int j = 0; j < 8; j++) C[i].junta(vai(c[i].l, {j & 1 ? k.b.x : k.a.x, j & 2 ? k.b.y : k.a.y, j & 4 ? k.b.z : k.a.z}) + c[i].l.t); } monta_arvore(C, arv, ordem, 2); }
  /// tipo: 0 camera, 1 sombra (para no primeiro), 2 rebate
  template <class A> bool bate(const Raio& r, Batida& b, int tipo, A aceita) const {
    b.t = r.t; bool achou = false; percorre(arv, r.o, r.d, b.t, [&](int i0, int n) {
      for (int k = i0; k < i0 + n; k++) { int id = ordem[k]; const Copia& q = c[id]; if (tipo == 0 ? !q.camera : tipo == 1 ? !q.sombra : !q.rebate) continue; F3 o = vai(q.i, r.o - q.l.t), d = vai(q.i, r.d); if (q.m->bate(o, d, b, tipo == 1, [&](int tri, float u, float v) { return aceita(q, tri, u, v); })) { b.obj = id; achou = true; if (tipo == 1) return true; } } return false; });
    return achou;
  }
};
