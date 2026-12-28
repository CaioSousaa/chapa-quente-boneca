// fones.hpp : acha o tempo de cada palavra de um roteiro dentro da gravacao, sem reconhecer a fala.
// O texto vira uma fila de sons do portugues; cada som tem um timbre medio (fones-tabela.hpp); o caminho que melhor encaixa a fila no audio da o tempo.
// Duas voltas ajustam o timbre medio para a voz de quem gravou.
#pragma once
#include "som.hpp"
#include "fones-tabela.hpp"
namespace audio {
// ------------------------------------------------------------------ texto
/// so letras e numeros, sem acento e em minuscula
inline string limpo(const string& w) { static const pair<const char*, char> T[] = {{"áàâãäÁÀÂÃÄ", 'a'}, {"éèêëÉÈÊË", 'e'}, {"íìîïÍÌÎÏ", 'i'}, {"óòôõöÓÒÔÕÖ", 'o'}, {"úùûüÚÙÛÜ", 'u'}, {"çÇ", 'c'}, {"ñÑ", 'n'}}; static const map<uint32_t, char> M = [] { map<uint32_t, char> m; for (auto& t : T) for (auto c : Fonte::letras(t.first)) m[c] = t.second; return m; }(); string r; for (auto c : Fonte::letras(w)) { if (c < 128 && isalnum(int(c))) r += char(tolower(int(c))); else { auto i = M.find(c); if (i != M.end()) r += i->second; } } return r; }
inline vector<string> palavras(const string& s) { std::stringstream f(s); vector<string> r; string x; while (f >> x) r.push_back(x); return r; }
inline string por_extenso(long v) {
  static const char* U[] = {"zero", "um", "dois", "tres", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"}; static const char* D[] = {"", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"}; static const char* C[] = {"", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"};
  if (v < 20) return U[max(0L, v)]; if (v < 100) return string(D[v / 10]) + (v % 10 ? string(" e ") + U[v % 10] : ""); if (v == 100) return "cem"; if (v < 1000) return string(C[v / 100]) + (v % 100 ? " e " + por_extenso(v % 100) : ""); if (v < 1000000) { string r = v / 1000 == 1 ? "mil" : por_extenso(v / 1000) + " mil"; long k = v % 1000; return r + (k ? (k < 100 || k % 100 == 0 ? " e " : " ") + por_extenso(k) : ""); } return por_extenso(v / 1000000) + (v / 1000000 == 1 ? " milhao" : " milhoes") + (v % 1000000 ? " " + por_extenso(v % 1000000) : "");
}
/// a palavra como se fala: "10" vira "dez", "10%" vira "dez por cento"
inline string falada(const string& w) { string o = limpo(w); if (o.empty() || o.size() > 9 || o.find_first_not_of("0123456789") != string::npos) return o; return por_extenso(atol(o.c_str())) + (w.find('%') != string::npos ? " por cento" : ""); }
// ------------------------------------------------------------------ do texto para os sons
constexpr int NF = 25;   // . silencio; vogais; consoantes. A = vogal nasal, R = erre forte, x = ch, j = ge
inline const char* FONES = ".aeiouAmnlrRszxjfvptkbdg";
inline int fone(char c) { const char* p = strchr(FONES, c); return p ? int(p - FONES) : 0; }
/// regras curtas de leitura do portugues
inline string sons_de(const string& palavra) {
  string r; for (auto& w : palavras(falada(palavra))) {
    size_t N = w.size(); auto em = [&](size_t i) { return i < N ? w[i] : ' '; }; auto vog = [](char c) { return c && strchr("aeiouy", c); };
    for (size_t i = 0; i < N; i++) {
      char c = w[i], p = em(i + 1), a = i ? w[i - 1] : ' '; bool ei = p == 'e' || p == 'i'; if (isdigit(uint8_t(c))) { r += sons_de(por_extenso(c - '0')); continue; }
      switch (c) {
        case 'a': case 'e': case 'i': case 'o': case 'u': case 'y': if (c == 'y') c = 'i'; if ((p == 'm' || p == 'n') && !vog(em(i + 2)) && em(i + 2) != 'h') { r += 'A'; r += c == 'a' || c == 'e' ? "" : ""; if (i + 2 < N || p == 'm') i++; break; } if (c == 'u' && (a == 'q' || a == 'g') && ei) break; if (i + 1 == N && c == 'e' && N > 2) c = 'i'; if (i + 1 == N && c == 'o' && N > 1) c = 'u'; if (c == 'a' && p == 'o' && i + 2 == N) { r += "Au"; i++; break; } if (c == 'o' && p == 'e' && em(i + 2) == 's') { r += "Ai"; i++; break; } r += c; break;
        case 'c': if (p == 'h') { r += 'x'; i++; } else r += ei ? 's' : 'k'; break; case 'q': r += 'k'; break; case 'g': r += ei ? 'j' : 'g'; break; case 'h': break;
        case 'l': if (p == 'h') { r += 'l'; i++; } else r += vog(p) ? 'l' : 'u'; break; case 'n': if (p == 'h') { r += 'n'; i++; } else r += 'n'; break;
        case 'r': if (p == 'r') { r += 'R'; i++; } else r += i == 0 ? 'R' : 'r'; break; case 's': if (p == 's') { r += 's'; i++; } else if (p == 'c' && (em(i + 2) == 'e' || em(i + 2) == 'i')) { r += 's'; i++; } else r += vog(a) && vog(p) ? 'z' : 's'; break;
        case 't': r += p == 'i' || (p == 'e' && i + 2 == N) ? "tx" : "t"; if (p == 't' || p == 'h') i++; break; case 'd': r += p == 'i' || (p == 'e' && i + 2 == N) ? "dj" : "d"; break; case 'x': r += i == 0 ? 'x' : 's'; break; case 'w': r += 'u'; break; case 'z': r += i + 1 == N ? 's' : 'z'; break; case 'p': if (p == 'h') { r += 'f'; i++; } else r += 'p'; break;
        default: if (strchr("mjfvkb", c)) r += c;
      }
    }
  }
  return r.empty() ? "a" : r;
}
// ------------------------------------------------------------------ do audio para o timbre
constexpr int ND = 20;                                                                                  // medidas por instante: 10 de timbre + 10 de como ele muda
typedef array<float, ND> Traco;
struct Ouvidos { vector<Traco> t; vector<double> e; vector<char> voz; };                                // a cada 10 ms: timbre, volume em dB, ha voz?
inline Ouvidos escuta(const Som& x) {
  const int H = SR / 100, L = 1200, N = 2048, M = 22, K = ND / 2; int T = int(x.size()) / H; Ouvidos O; O.t.resize(size_t(T)); O.e.resize(size_t(T)); O.voz.assign(size_t(T), 0); if (T < 20) return O; vector<array<double, K>> C(T); auto mel = [](double f) { return 2595 * std::log10(1 + f / 700); }; vector<double> c(M + 2); for (int i = 0; i < M + 2; i++) c[i] = 700 * (std::pow(10., (mel(90) + (mel(7800) - mel(90)) * i / (M + 1)) / 2595) - 1) * N / SR;
  paralelo(T, [&](int t) { vector<Cx> A(N); double ant = 0; for (int i = 0; i < L; i++) { long p = long(t) * H + H / 2 - L / 2 + i; double v = p >= 0 && p < long(x.size()) ? x[size_t(p)] : 0; A[i] = (v - .9 * ant) * (.54 - .46 * std::cos(2 * PI * i / (L - 1))); ant = v; } fft(A); double B[M], tot = 0; for (int m = 0; m < M; m++) { double s = 0; for (int k = int(c[m]); k <= int(c[m + 2]) + 1; k++) { double w = k < c[m + 1] ? (k - c[m]) / (c[m + 1] - c[m]) : (c[m + 2] - k) / (c[m + 2] - c[m + 1]); if (w > 0) s += w * std::norm(A[k]); } tot += s; B[m] = std::log(s + 1e-7); } O.e[t] = 10 * std::log10(tot + 1e-7); for (int j = 0; j < K; j++) { double s = 0; for (int m = 0; m < M; m++) s += B[m] * std::cos(PI * j * (m + .5) / M); C[t][j] = s / M; } }, 32);
  auto s = O.e; std::sort(s.begin(), s.end()); double alto = s[size_t(T * .95)], ch = s[size_t(T * .04)], lim = max(alto - 34, min(ch + 9, alto - 16)); for (int t = 0; t < T; t++) O.voz[t] = O.e[t] > lim; for (int t = 1; t + 1 < T; t++) if (O.voz[t] && !O.voz[t - 1] && !O.voz[t + 1]) O.voz[t] = 0;
  double me[K] = {}, va[K] = {}, q = 0; for (int t = 0; t < T; t++) if (O.voz[t]) { q++; for (int j = 0; j < K; j++) me[j] += C[t][j]; } for (int j = 0; j < K; j++) me[j] /= max(1., q); for (int t = 0; t < T; t++) if (O.voz[t]) for (int j = 0; j < K; j++) va[j] += (C[t][j] - me[j]) * (C[t][j] - me[j]); for (int t = 0; t < T; t++) for (int j = 0; j < K; j++) C[t][j] = max(-4.5, (C[t][j] - me[j]) / std::sqrt(va[j] / max(1., q) + 1e-6));
  for (int t = 0; t < T; t++) for (int j = 0; j < K; j++) { O.t[t][j] = float(C[t][j]); double d = 0; for (int k = 1; k <= 3; k++) d += k * (C[min(T - 1, t + k)][j] - C[max(0, t - k)][j]); O.t[t][K + j] = float(d / 14); } return O;
}
struct Timbre { float m[NF][ND], v[NF][ND]; };
inline Timbre timbre_medio() { Timbre T; for (int f = 0; f < NF; f++) for (int j = 0; j < ND; j++) T.m[f][j] = TABELA_FONES[f][j] / 100.f, T.v[f][j] = TABELA_FONES[f][ND + j] / 100.f; return T; }
/// o caminho: em que instante cada som comeca. pal[i] = palavra do som i; pausa[k] = custo de fazer pausa depois da palavra k
struct Fila { vector<int> f, pal; vector<double> pausa; vector<double> perto; int np = 0; };
inline vector<int> encaixa(const Ouvidos& O, const Timbre& Q, const Fila& F) {
  int T = int(O.t.size()), N = int(F.f.size()); vector<array<float, NF>> L(T); float cst[NF]; for (int f = 0; f < NF; f++) { cst[f] = 0; for (int j = 0; j < ND; j++) cst[f] -= .5f * std::log(Q.v[f][j]); } paralelo(T, [&](int t) { for (int f = 0; f < NF; f++) { float s = cst[f]; for (int j = 0; j < ND; j++) { float d = O.t[t][j] - Q.m[f][j]; s -= .5f * d * d / Q.v[f][j]; } L[t][f] = max(s, -60.f) * .35f; } }, 64);
  // estados: por som, 3 passos (dura pelo menos 30 ms); entre palavras, um silencio que pode faltar
  struct Es { int f, som, passo; }; vector<Es> E; vector<int> vem1, vem2; vector<double> custo; auto poe = [&](int f, int som, int p, int a, int b, double c) { E.push_back({f, som, p}); vem1.push_back(a); vem2.push_back(b); custo.push_back(c); }; poe(0, -1, 0, -1, -1, 0); int ult = 0, sil = 0;
  for (int i = 0; i < N; i++) { for (int p = 0; p < 3; p++) { int n_ = int(E.size()); poe(F.f[i], i, p, p ? n_ - 1 : ult, p ? -1 : sil, 0); } ult = int(E.size()) - 1; sil = -1; if (i + 1 == N || F.pal[i + 1] != F.pal[i]) { poe(0, -1, 0, ult, -1, F.pausa[F.pal[i]]); sil = int(E.size()) - 1; } }
  int S = int(E.size()); const float NADA = -1e18f; vector<float> A(S, NADA), B(S); vector<int8_t> de(size_t(T) * S, 0); A[0] = L[0][0]; if (S > 1) A[1] = L[0][E[1].f]; for (int t = 1; t < T; t++) { int8_t* d = &de[size_t(t) * S]; for (int s = 0; s < S; s++) { float m = A[s], c = float(custo[s]); int8_t w = 0; if (vem1[s] >= 0 && A[vem1[s]] - c > m) m = A[vem1[s]] - c, w = 1; if (vem2[s] >= 0 && A[vem2[s]] > m) m = A[vem2[s]], w = 2; if (w && E[s].som >= 0 && !E[s].passo) { int k = F.pal[E[s].som]; if (k < int(F.perto.size()) && F.perto[k] >= 0 && (E[s].som == 0 || F.pal[E[s].som - 1] != k)) { double z = (t / 100. - F.perto[k]) / .12; m -= float(min(25., 1.2 * z * z)); } } d[s] = w; B[s] = m > NADA / 2 ? m + L[t][E[s].f] : NADA; } std::swap(A, B); }
  vector<int> ini(N, 0); int s = A[S - 1] >= A[S - 2] ? S - 1 : S - 2; for (int t = T - 1; t > 0; t--) { int8_t w = de[size_t(t) * S + s]; if (w) { if (E[s].som >= 0 && !E[s].passo) ini[E[s].som] = t; s = w == 1 ? vem1[s] : vem2[s]; } } return ini;
}
/// junta o timbre dos trechos achados e puxa a media para ele. peso alto = confia mais no timbre medio
inline void aprende(Timbre& Q, const Timbre& base, const Ouvidos& O, const Fila& F, const vector<int>& ini, double peso) {
  vector<array<double, ND>> m(NF), v(NF); vector<double> n_(NF, 0.); for (auto& a : m) a.fill(0); for (auto& a : v) a.fill(0); int T = int(O.t.size()), N = int(F.f.size()); vector<int> dono(T, 0); for (int i = 0; i < N; i++) for (int t = ini[i], b = i + 1 < N ? ini[i + 1] : T; t < b; t++) dono[t] = O.voz[t] || t < ini[i] + 3 ? F.f[i] : 0; for (int t = 0; t < T; t++) { int f = dono[t]; n_[f]++; for (int j = 0; j < ND; j++) m[f][j] += O.t[t][j]; }
  for (int f = 0; f < NF; f++) for (int j = 0; j < ND; j++) Q.m[f][j] = float((base.m[f][j] * peso + m[f][j]) / (peso + n_[f])); for (int t = 0; t < T; t++) for (int j = 0; j < ND; j++) { double d = O.t[t][j] - Q.m[dono[t]][j]; v[dono[t]][j] += d * d; } for (int f = 0; f < NF; f++) for (int j = 0; j < ND; j++) Q.v[f][j] = float(max(.02, (base.v[f][j] * peso + v[f][j]) / (peso + n_[f])));
}
inline Fila fila_de(const vector<vector<string>>& F, const vector<double>& perto = {}) { Fila Q; Q.perto = perto; for (auto& f : F) for (size_t i = 0; i < f.size(); i++) { for (char c : sons_de(f[i])) Q.f.push_back(fone(c)), Q.pal.push_back(Q.np); char u = f[i].empty() ? ' ' : f[i].back(); Q.pausa.push_back(i + 1 == f.size() || strchr(".!?:", u) ? -2 : strchr(",;", u) ? 0 : 7); Q.np++; } return Q; }
/// frases do roteiro -> tempo de cada palavra. perto = palpite de quem ouviu a fala, em segundos (-1 = nao ouviu)
inline vector<vector<Palavra>> casa(const Som& x, const vector<vector<string>>& F, const vector<double>& perto = {}) {
  Ouvidos O = escuta(x); Fila Q = fila_de(F, perto); if (int(O.t.size()) < int(Q.f.size()) * 3 + 5) erro("a gravacao e curta demais para esse roteiro"); Timbre base = timbre_medio(), T = base; vector<int> ini = encaixa(O, T, Q); for (int k = 0; k < 2; k++) { aprende(T, base, O, Q, ini, 60); ini = encaixa(O, T, Q); }
  vector<double> t(Q.np, -1); for (size_t i = 0; i < Q.f.size(); i++) if (t[Q.pal[i]] < 0) t[Q.pal[i]] = ini[i] / 100.; vector<vector<Palavra>> R; size_t i = 0; for (auto& f : F) { R.push_back({}); for (auto& w : f) R.back().push_back({w, max(0., t[i++] - ADIANTA_FALA)}); } return R;
}
}  // namespace audio
