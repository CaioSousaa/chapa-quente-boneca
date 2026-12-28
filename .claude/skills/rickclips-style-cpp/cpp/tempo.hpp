// tempo.hpp : o tempo da voz (PASTA/som/tempo.json). Frases, palavras e a abertura da boca em cada quadro.
#pragma once
#include "base.hpp"
/// leitor de JSON pequeno: so o que a skill precisa
struct Json {
  char tipo = 'n'; double num = 0; string txt; vector<Json> lista; vector<pair<string, Json>> campos;          // n nada, b sim/nao, # numero, s texto, [ lista, { campos
  const Json& operator[](const string& k) const { static const Json nada; for (auto& c : campos) if (c.first == k) return c.second; return nada; }
  const Json& operator[](size_t i) const { static const Json nada; return i < lista.size() ? lista[i] : nada; } size_t size() const { return lista.size(); }
  static Json le(const string& s) { size_t i = 0; return valor(s, i); }
 private:
  static void pula(const string& s, size_t& i) { while (i < s.size() && (uint8_t(s[i]) <= 32 || s[i] == ',' || s[i] == ':')) i++; }
  static string texto(const string& s, size_t& i) {
    string r; for (i++; i < s.size() && s[i] != '"'; i++) { if (s[i] != '\\') { r += s[i]; continue; } char c = s[++i]; if (c != 'u') { r += c == 'n' ? '\n' : c == 't' ? '\t' : c == 'r' ? '\r' : c == 'b' || c == 'f' ? ' ' : c; continue; } auto h = [&](size_t p) { return p + 4 <= s.size() ? uint32_t(strtoul(s.substr(p, 4).c_str(), nullptr, 16)) : 0u; }; uint32_t u = h(i + 1); i += 4; if (u >= 0xD800 && u < 0xDC00 && i + 6 < s.size() && s[i + 1] == '\\') { u = 0x10000 + ((u - 0xD800) << 10) + (h(i + 3) - 0xDC00); i += 6; } if (u < 128) r += char(u); else if (u < 2048) { r += char(192 | (u >> 6)); r += char(128 | (u & 63)); } else if (u < 65536) { r += char(224 | (u >> 12)); r += char(128 | ((u >> 6) & 63)); r += char(128 | (u & 63)); } else { r += char(240 | (u >> 18)); r += char(128 | ((u >> 12) & 63)); r += char(128 | ((u >> 6) & 63)); r += char(128 | (u & 63)); } } i++; return r;
  }
  static Json valor(const string& s, size_t& i) {
    Json j; pula(s, i); if (i >= s.size()) return j; char c = s[i];
    if (c == '"') { j.tipo = 's'; j.txt = texto(s, i); }
    else if (c == '[' || c == '{') { j.tipo = c; i++; for (;;) { pula(s, i); if (i >= s.size() || s[i] == ']' || s[i] == '}') { i++; break; } if (c == '[') { size_t a = i; j.lista.push_back(valor(s, i)); if (i == a) i++; } else { if (s[i] != '"') { i++; continue; } string k = texto(s, i); j.campos.push_back({k, valor(s, i)}); } } }
    else if (c == 't' || c == 'f') { j.tipo = 'b'; j.num = c == 't'; while (i < s.size() && isalpha(uint8_t(s[i]))) i++; }
    else if (c == '-' || c == '+' || isdigit(uint8_t(c))) { char* f; j.tipo = '#'; j.num = strtod(s.c_str() + i, &f); i = size_t(f - s.c_str()); }
    else while (i < s.size() && isalpha(uint8_t(s[i]))) i++;
    return j;
  }
};
inline string json_texto(const string& s) { string r = "\""; for (char c : s) { if (c == '"' || c == '\\') r += '\\'; if (uint8_t(c) < 32) r += ' '; else r += c; } return r + "\""; }
struct Palavra { string t; double s = 0; };                    // palavra e o segundo em que comeca
struct Fala { double a = 0, b = 0; string quem, texto; };      // frase, em segundos
struct Tempo { vector<Fala> falas; vector<vector<Palavra>> palavras; vector<double> boca; };
/// le PASTA/som/tempo.json. Sem arquivo, devolve tudo vazio (boca fechada)
inline Tempo le_tempo(const fs::path& pasta) {
  Tempo T; string s = le_arquivo(pasta / "som" / "tempo.json"); if (s.empty()) return T; Json J = Json::le(s);
  for (auto& f : J["falas"].lista) T.falas.push_back({f[0].num, f[1].num, f[2].txt, f[3].txt}); for (auto& p : J["palavras"].lista) { vector<Palavra> v; for (auto& w : p.lista) v.push_back({w[0].txt, w[1].num}); T.palavras.push_back(v); } for (auto& b : J["boca"].lista) T.boca.push_back(b.num); return T;
}
inline void grava_tempo(const fs::path& pasta, const Tempo& T) {
  string s = "{\"falas\": ["; for (size_t i = 0; i < T.falas.size(); i++) s += (i ? ", " : "") + fmt("[%.3f, %.3f, ", T.falas[i].a, T.falas[i].b) + json_texto(T.falas[i].quem) + ", " + json_texto(T.falas[i].texto) + "]"; s += "],\n\"palavras\": ["; for (size_t i = 0; i < T.palavras.size(); i++) { s += i ? ", [" : "["; for (size_t k = 0; k < T.palavras[i].size(); k++) s += (k ? ", [" : "[") + json_texto(T.palavras[i][k].t) + fmt(", %.3f]", T.palavras[i][k].s); s += "]"; }
  s += "],\n\"boca\": ["; for (size_t i = 0; i < T.boca.size(); i++) s += (i ? ", " : "") + fmt("%.3g", T.boca[i]); if (!grava_arquivo(pasta / "som" / "tempo.json", s + "]}\n")) erro("nao consegui gravar o tempo.json em " + pasta.string());
}
/// abertura da boca (0..1) no quadro q
inline double boca_em(const vector<double>& B, double q) { return B.empty() ? 0 : B[size_t(limita(q, 0., double(B.size() - 1)))]; }
