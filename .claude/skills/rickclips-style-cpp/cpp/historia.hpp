// historia.hpp : a porta de entrada. O historia.cpp da sua historia inclui este arquivo e define:
//   Historia historia() { Historia h; h.nq = 270; h.clipes = {...}; h.emendas = {...}; h.som = som; return h; }
// O resto (provas, rascunho, filme, som e voz) ja vem pronto. Quem compila e chama e o historia.sh (ou historia.bat).
#pragma once
#include "compoe.hpp"
#include "som.hpp"
#include "voz.hpp"
#include "tempo.hpp"
#include "ator.hpp"
#include "bicho.hpp"
#include "objetos.hpp"
#include "industria.hpp"
#include "interior.hpp"
#include "paris.hpp"
#include "joias.hpp"
#include "natureza.hpp"
#include "verde.hpp"
Historia historia();
namespace comando {
inline double agora() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
struct Pedido { string acao; fs::path pasta, saida; vector<string> itens, so; bool limpo = false; int raios = 0; };
inline Clipe& cena(Historia& h, const string& n) { for (auto& c : h.clipes) if (c.nome == n) return c; string t; for (auto& c : h.clipes) t += " " + c.nome; erro("a cena " + n + " nao existe. Tem:" + t); }
inline Mundo monta(const Clipe& P) { Mundo w; w.q0 = P.q0; w.q1 = P.q1; if (P.mundo) P.mundo(w); return w; }
/// faz os quadros que faltam de uma cena
inline void quadros(Clipe& P, const vector<int>& qs, const fs::path& sai, double e, Grau g, bool cru = false) {
  fs::create_directories(sai); vector<int> f; for (int q : qs) if (!fs::exists(sai / fmt("q%04d.jpg", q))) f.push_back(q); if (f.empty()) { printf("   cena %s: ja estava pronta\n", P.nome.c_str()); fflush(stdout); return; } double t = agora(); Mundo w = monta(P); std::atomic<int> k{0}; std::mutex mx; double ult = t;
  em_quadros(f, [&](int q) { grava_imagem(sai / fmt("q%04d.jpg", q), quadro_pronto(P, w, q, e, g, cru)); int n = ++k; std::lock_guard<std::mutex> l(mx); double a = agora(); if (a - ult > 20) { ult = a; printf("   cena %s: %d de %d quadros, faltam uns %.0f s\n", P.nome.c_str(), n, int(f.size()), (a - t) / n * (f.size() - n)); fflush(stdout); } });
  printf("   cena %s (%d quadros): %.0f s\n", P.nome.c_str(), int(f.size()), agora() - t); fflush(stdout);
}
inline int prova(Historia& h, const Pedido& p, bool cru) {
  fs::path sai = p.pasta / "_obra/prova"; fs::remove_all(sai); vector<string> it = p.itens; if (it.empty()) for (auto& c : h.clipes) it.push_back(fmt("%s:%d", c.nome.c_str(), (c.q0 + c.q1) / 2)); vector<pair<string, int>> L; std::set<int> troca; Legendas leg; if (fs::exists(p.pasta / "som/legendas.tsv")) leg = le_legendas(p.pasta / "som/legendas.tsv");
  for (auto& s : it) { auto a = corta(s, ':'); if (a.size() < 2) erro("escreva assim: A:20,60"); vector<int> qs; for (auto& x : corta(a[1], ',')) qs.push_back(atoi(x.c_str())); Clipe& P = cena(h, a[0]); for (int q : qs) { if (q < P.q0 || q > P.q1) erro(fmt("a cena %s vai do quadro %d ao %d", a[0].c_str(), P.q0, P.q1)); L.push_back({a[0], q}); } quadros(P, qs, sai / a[0], .5, {3, 5}, cru); if (!cru) for (auto& e : h.emendas) if (e.de == a[0] || e.para == a[0]) for (int q : qs) if (std::abs(q - int(e.q)) <= 8) { Clipe& O = cena(h, e.de == a[0] ? e.para : e.de); quadros(O, {limita(q, O.q0, O.q1)}, sai / O.nome, .5, {3, 5}); troca.insert(q); } }
  Montagem mt(h, p.pasta, sai, .5, true); int n = min(6, int(L.size())), m = (int(L.size()) + n - 1) / n; Canvas cv(360 * n, 640 * m); auto& f = fonte_de({}); for (size_t i = 0; i < L.size(); i++) { Img a = troca.count(L[i].second) ? mt.quadro(L[i].second) : mt.le(L[i].first, L[i].second); if (!p.limpo && !cru) poe_legenda(a, leg, L[i].second, .5); a = redimensiona(a, 360, 640); int x0 = int(i % n) * 360, y0 = int(i / n) * 640; for (int y = 0; y < 640; y++) for (int x = 0; x < 360; x++) { float* o = &cv.px[(size_t(y + y0) * cv.w + x + x0) * 4]; for (int k = 0; k < 3; k++) o[k] = a.em(x, y)[k]; o[3] = 1; } Path t = f.texto(L[i].first + " " + std::to_string(L[i].second), x0 + 10, y0 + 30, 24); cv.drawPath(t, S(6, "#000000")); cv.drawPath(t, F("#FFFFFF")); }
  Img o(cv.w, cv.h, 3); for (size_t j = 0; j < o.p.size() / 3; j++) for (int k = 0; k < 3; k++) o.p[j * 3 + k] = cv.px[j * 4 + k]; fs::path q = p.saida.empty() ? p.pasta / "prova.jpg" : p.saida; grava_imagem(q, o); printf("folha: %s\n", q.string().c_str()); return 0;
}
inline int filme(Historia& h, const Pedido& p, double e, Grau g, const string& nome, fs::file_time_type feito) {
  fs::path sai = p.pasta / "_obra" / nome; for (auto& s : p.so) { cena(h, s); fs::remove_all(sai / s); } double t = agora();
  for (auto& P : h.clipes) { vector<int> qs; for (int q = P.q0; q <= P.q1; q++) { qs.push_back(q); fs::path a = sai / P.nome / fmt("q%04d.jpg", q); if (p.so.empty() && fs::exists(a) && fs::last_write_time(a) < feito) fs::remove(a); } quadros(P, qs, sai / P.nome, e, g); }
  fs::path o = p.saida.empty() ? p.pasta / (fs::absolute(p.pasta).lexically_normal().filename().string() + (nome == "rascunho" ? "-rascunho" : "") + ".mp4") : p.saida; bool som = !p.limpo && fs::exists(p.pasta / "som/mix.wav"); if (!som && !p.limpo) printf("   sem som/mix.wav: o filme sai mudo. Rode antes o comando som\n"); Montagem(h, p.pasta, sai, e, p.limpo).filme(o, som); printf("pronto: %s (%.0f s)\n", o.string().c_str(), agora() - t); return 0;
}
/// mede quanto a imagem anda por quadro. Camera parada quebra o estilo
inline int medir(Historia& h) {
  bool ok = true; for (auto& P : h.clipes) { vector<double> V; vector<int> qb; for (int q = P.q0; q < P.q1; q++) { Cam a = posec(P, q), b = posec(P, q + 1); V3 s = P.segue ? P.segue(q + 1) - P.segue(q) : V3(); vector<double> d; for (double z : {a.F, a.F * 2.5}) for (double x : {-300., 0., 300.}) for (double y : {-500., 0., 500.}) { V3 W = a.C + a.R * V3(x / a.f * z, y / a.f * z, z), r = W - (b.C - s); double zz = max(ponto(r, b.R.c), .05); d.push_back(std::hypot(ponto(r, b.R.a) / zz * b.f - x, ponto(r, b.R.b) / zz * b.f - y)); } std::sort(d.begin(), d.end()); V.push_back((d[8] + d[9]) / 2); bool livre = true; for (auto& t : P.treme) if (q >= t.q - 1 && q < t.q + t.dur * 4) livre = false; for (auto& e : h.emendas) if (std::fabs(q - e.q) <= 10) livre = false; qb.push_back(livre); }
    double mn = 1e9, mx = 0; int qm = 0; vector<double> o = V; for (size_t i = 0; i < V.size(); i++) if (qb[i]) { if (V[i] < mn) { mn = V[i]; qm = P.q0 + int(i); } mx = max(mx, V[i]); } std::sort(o.begin(), o.end()); printf("  %-3s minimo %5.2f (quadro %d)   mediana %5.1f   maximo %6.1f%s\n", P.nome.c_str(), mn, qm, o[o.size() / 2], mx, mn < .3 ? "   <- camera quase parada aqui" : ""); ok &= mn >= .3; } printf(ok ? "ok: a camera nunca para. (Numeros em px de 1080 x 1920 por quadro.)\n" : "a camera quase para onde esta marcado: aproxime as chaves ou mude a posicao delas no plano.hpp\n"); return ok ? 0 : 1;
}
}   // namespace comando
int main(int n, char** v) {
  using namespace comando; if (n < 3) erro("uso: filme COMANDO PASTA ..."); const char* s = getenv("SKILL"); PASTA_SKILL() = s ? fs::path(s) : fs::path(__FILE__).parent_path().parent_path(); Pedido p; p.acao = v[1]; p.pasta = fs::absolute(v[2]); for (int i = 3; i < n; i++) { string a = v[i]; auto val = [&] { if (++i >= n) erro("falta o valor de " + a); return string(v[i]); }; if (a == "--so") p.so = corta(val(), ','); else if (a == "--saida") p.saida = fs::absolute(val()); else if (a == "--limpo") p.limpo = true; else if (a == "--raios") p.raios = atoi(val().c_str()); else if (a.rfind("--", 0) == 0) erro("nao conheco a opcao " + a); else p.itens.push_back(a); }
  if (p.acao == "voz") { if (p.itens.empty()) erro("falta o arquivo da gravacao"); voz(p.pasta, fs::absolute(p.itens[0])); return 0; }
  BOCA() = le_tempo(p.pasta).boca; Historia h = historia(); if (h.clipes.empty()) erro("a historia esta sem cenas"); for (auto& e : h.emendas) { cena(h, e.de).sai = {true, e.q, e.dx, e.dy, e.forca}; cena(h, e.para).entra = {true, e.q, e.dx, e.dy, e.forca}; } for (auto& c : h.clipes) c.prepara(); auto feito = fs::last_write_time(v[0]);
  if (p.acao == "prova") return prova(h, p, false); if (p.acao == "cenario") return prova(h, p, true); if (p.acao == "medir") return medir(h); if (p.acao == "som") { if (!h.som) erro("a historia nao tem som (campo .som)"); audio::mistura(p.pasta, h.nq, audio::velocidade(h.clipes, h.emendas, h.nq), h.som); return 0; }
  if (p.acao == "rascunho") return filme(h, p, .5, {2, 4}, "rascunho", feito); if (p.acao == "final") return filme(h, p, 1, p.raios ? Grau{p.raios, p.raios * 2} : Grau{4, 8}, "final", feito); erro("nao conheco o comando " + p.acao);
}
