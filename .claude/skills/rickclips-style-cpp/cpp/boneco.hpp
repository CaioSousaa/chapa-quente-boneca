// boneco.hpp : o elenco em vetor. Rosto, cabelo, chapeu, roupa, braco, perna, mao e sapato.
// Unidade = tamanho da cabeca; origem = centro da cabeca; y para baixo.
//
// Personagem novo (dentro de historia(), no historia.cpp, sem mexer aqui):
//   EL()["inventora"] = Personagem(personagem("ruiva")).veste(terno({"#FFD868", "#F2B32E", "#C98A18", "#80520C"})).usa("coco");
//   cores da roupa: brilho, cor principal, sombra, contorno interno
// Roupas: terno simples vestido casaca casaca_v farda unif macacao avental listra xadrez xale
// Chapeus: coco coco2 cocom aba cartola quepe quepev palheta palheta2 plana plana2 capazul touca coque slouch panama
#pragma once
#include "tela.hpp"
// ------------------------------------------------------------------ expressao
struct Rosto { string o = "lido", od, b = "reta"; array<double, 4> s{0, 0, 0, 0}; V2 g; double inc = 0, k = 1, pu = .031, sep = 0, bx = 0, by = 0, bk = 1, fala = 0; };
/// expressao pronta pelo nome, ou montada: Cara("bravo").b("dentes").g(.4, -.8)
struct Cara {
  Rosto r; Cara() {} Cara(const char* nome) : r(pronta(nome)) {} Cara(const string& nome) : r(pronta(nome)) {}
  Cara& o(const string& a, const string& direito = "") { r.o = a; r.od = direito; return *this; }                            // olho: ponto lido anel meio dorme feliz fecho cerrado xis
  Cara& b(const string& a) { r.b = a; return *this; }                                                                       // boca: reta linha triste sorriso canto dentes dentese aberta bico o falo grade grito onda
  Cara& s(double dy, double inc) { r.s = {dy, inc, dy, inc}; return *this; } Cara& s(double dy, double inc, double dy2, double inc2) { r.s = {dy, inc, dy2, inc2}; return *this; }   // sobrancelha: altura e inclinacao (positivo = bravo)
  Cara& g(double x, double y) { r.g = {x, y}; return *this; } Cara& pu(double p) { r.pu = p; return *this; } Cara& inc(double i) { r.inc = i; return *this; } Cara& bk(double k) { r.bk = k; return *this; }   // olhar; tamanho da pupila; palpebra; tamanho da boca
  static const map<string, Rosto>& prontas() {
    static const map<string, Rosto> M = [] {
      map<string, Rosto> m; auto p = [&](const char* n, const char* o, const char* b, array<double, 4> s, double pu = .031, double bk = 1, double inc = 0) { Rosto r; r.o = o; r.b = b; r.s = s; r.pu = pu; r.bk = bk; r.inc = inc; m[n] = r; };
      p("neutro", "ponto", "reta", {0, 0, 0, 0}); p("calmo", "lido", "canto", {0, 2, 0, 2}); p("feliz", "feliz", "dentes", {-.035, -6, -.035, -6}); p("sorri", "ponto", "sorriso", {-.02, -4, -.02, -4}); p("orgulho", "dorme", "sorriso", {-.03, -4, -.03, -4}, .031, 1.2);
      p("esperto", "lido", "dentese", {.0, 10, -.055, -4}); p("bravo", "lido", "triste", {.030, 22, .030, 22}, .031, 1, 14); p("furia", "anel", "grade", {.045, 26, .045, 26}, .026); p("grita", "anel", "grito", {.035, 22, .035, 22}, .024, 1.25);
      p("susto", "anel", "o", {-.055, -8, -.055, -8}, .022, 1.15); p("medo", "anel", "onda", {-.030, -20, -.030, -20}, .020); p("triste", "meio", "triste", {-.01, -22, -.01, -22}); p("cansado", "meio", "onda", {.0, -14, .0, -14});
      p("duvida", "lido", "reta", {.022, 10, -.060, -4}); p("foco", "lido", "linha", {.026, 14, .026, 14}); p("uau", "anel", "dentes", {-.060, -6, -.060, -6}, .040); p("bico", "anel", "bico", {-.045, -10, -.045, -10}, .026); p("confuso", "anel", "linha", {.02, 8, -.05, -10}, .026); p("fala", "ponto", "falo", {-.02, -2, -.02, -2}); p("ordem", "lido", "falo", {.024, 18, .024, 18}, .031, 1, 8); return m;
    }();
    return M;
  }
  static const Rosto& pronta(const string& n) { auto i = prontas().find(n); if (i == prontas().end()) erro("nao existe a expressao \"" + n + "\""); return i->second; }
};
// ------------------------------------------------------------------ personagem
/// roupa: desenha no sistema do corpo (origem no pescoco). a, b = meia largura em cima e embaixo; h = altura; t = quanto o corpo virou
typedef function<void(Canvas& c, double a, double b, double h, double t, bool costas)> Roupa;
struct Personagem {
  string cab, cab2, chapeu; double cabr = 0, caby = 1; Roupa roupa; double wa = .25, wb = .33, h = .92, perna = .11; bool sino = false; string barba; vector<string> barbat; string bigCor, bigTipo; double bigTam = 1, topo = 0; string manga, calca;
  Personagem veste(Roupa r) const { auto p = *this; p.roupa = std::move(r); return p; }
  Personagem usa(const string& nome) const { auto p = *this; p.chapeu = nome; return p; }                                                 // "" = sem chapeu
  Personagem cabelo(const string& cor, const string& escura) const { auto p = *this; p.cab = cor; p.cab2 = escura; return p; }
  Personagem corpo(double emcima, double embaixo, double altura, double pernas = .11) const { auto p = *this; p.wa = emcima; p.wb = embaixo; p.h = altura; p.perna = pernas; return p; }
  Personagem comBarba(const string& cor, vector<string> tres = {}) const { auto p = *this; p.barba = cor; p.barbat = std::move(tres); return p; }
  Personagem comBigode(const string& cor, double tam = 1, const string& tipo = "guidao") const { auto p = *this; p.bigCor = cor; p.bigTam = tam; p.bigTipo = tipo; return p; }   // guidao escova morsa
};
struct Perna { double lado = 1; V2 a, j, b; double pe = 1, pr = 0, w = .058; };           // quadril, joelho, chao; pe = para onde aponta (-1..1); pr = calcanhar (+) ou bico (-) levantado
struct Braco { double lado = 1; V2 a, j, b; double ab = .4, w = .060, mao = .060; int z = 1; };   // ombro, cotovelo, mao; ab = mao aberta 0..1; z = -1 atras do corpo, 1 na frente, 2 na frente do rosto
struct Pose {
  double q = 0, ang = 0, vira = 0, sobe = 0, giro = 0, hp = 0, h = 0; Rosto cara; V2 corpo{0, .45}; double corpoAng = 0; int costas = 0; bool nuca = false, corpoCostas = false, semchapeu = false, semrosto = false; double rebO = 1, rebB = 1, rebC = 1; vector<Perna> pernas; vector<Braco> bracos; function<void(Canvas&)> tras, meio, frente;
};
/// lado da luz no sistema do boneco (o ator atualiza a cada desenho)
inline V2& LUZ() { static thread_local V2 l{-.6, -.62}; return l; }
// ------------------------------------------------------------------ pecas de desenho
inline Linha com_volta(Linha a, const Linha& b) { a.insert(a.end(), b.rbegin(), b.rend()); return a; }
inline Path casco(Linha P) {
  for (auto& p : P) p = {std::round(p.x * 1e5) / 1e5, std::round(p.y * 1e5) / 1e5}; std::sort(P.begin(), P.end(), [](V2 a, V2 b) { return a.x < b.x || (a.x == b.x && a.y < b.y); });
  auto meia = [](const Linha& Q) { Linha h; for (auto& p : Q) { while (h.size() > 1) { V2 a = h[h.size() - 2], b = h.back(); if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0) h.pop_back(); else break; } h.push_back(p); } h.pop_back(); return h; };
  Linha a = meia(P), R(P.rbegin(), P.rend()), b = meia(R); a.insert(a.end(), b.begin(), b.end()); return pol(a);
}
/// direcao da linha em cada ponto
inline Linha rumo(const Linha& Q) { int n = int(Q.size()); Linha d(n); for (int i = 0; i < n; i++) { V2 v = Q[min(i + 1, n - 1)] - Q[max(i - 1, 0)]; d[i] = v * (1 / (tam(v) + 1e-9)); } return d; }
/// traco de largura variavel (pincel): passa macio pelos pontos P com as larguras W
inline void traco(Canvas& c, const Linha& P, const vector<double>& W, const string& cor = "#2E2028", double a = 1, int n = 26) {
  int m = int(P.size()); Linha Q(n); vector<double> w(n); for (int k = 0; k < n; k++) { double u = double(m - 1) * k / (n - 1); int i = limita(int(u), 0, m - 2); double f = u - i; V2 A = P[max(i - 1, 0)], B = P[i], C = P[i + 1], D = P[min(i + 2, m - 1)]; Q[k] = (B * 2 + (C - A) * f + (A * 2 - B * 5 + C * 4 - D) * (f * f) + (B * 3 - A - C * 3 + D) * (f * f * f)) * .5; w[k] = (W[i] + (W[i + 1] - W[i]) * f) / 2; }
  Linha d = rumo(Q), L, R; for (int k = 0; k < n; k++) { V2 N{-d[k].y * w[k], d[k].x * w[k]}; L.push_back(Q[k] + N); R.push_back(Q[k] - N); } Paint t = F(cor, a); c.drawPath(pol(com_volta(L, R)), t); c.drawPath(el(Q[0].x, Q[0].y, w[0], w[0]), t); c.drawPath(el(Q[n - 1].x, Q[n - 1].y, w[n - 1], w[n - 1]), t);
}
/// borda recortada a mao: subdivide o contorno e desloca de leve, sempre igual
inline Linha torto(const Linha& P, double amp = .008, double passo = .034, double sem = 1, bool fecha = true) {
  Linha O; int k = 0, m = int(P.size()); for (int i = 0; i < (fecha ? m : m - 1); i++) { V2 a = P[i], b = P[(i + 1) % m]; double L = tam(b - a); int z = max(1, int(L / passo)); V2 nn{-(b.y - a.y) / (L + 1e-9), (b.x - a.x) / (L + 1e-9)}; for (int j = 0; j < z; j++, k++) O.push_back(a + (b - a) * (double(j) / z) + nn * (j ? amp * (std::sin(k * 2.31 + sem) + .8 * std::sin(k * 3.97 + sem * 2.3)) : 0)); }
  if (!fecha) O.push_back(P.back()); return O;
}
/// pinta e contorna
inline void cheio(Canvas& c, const Path& p, const Paint& f, double w, const string& cor = TR) { c.drawPath(p, f); c.drawPath(p, S(w, cor)); }
inline Paint SOMB(double a = .46, double r = .020) { Paint p = F("#2A0F2E", a); p.borrao = r; return p; }
// ------------------------------------------------------------------ rosto
/// s = -1 olho esquerdo, +1 direito; inc = inclinacao da palpebra (graus, positivo = bravo)
inline void olho(Canvas& c, const string& t, double x, double y, double s, V2 g = {}, double inc = 0, double k = 1, double pu = .031) {
  const string T = "#2E2028"; c.save(); c.translate(x, y); c.scale(k); auto palpebra = [&] { traco(c, {{s * .092, -.001}, {s * .050, -.009}, {0, -.009}, {-s * .050, -.009}, {-s * .088, -.004}}, {.016, .027, .030, .030, .022}, T); };
  if (t == "sono") { c.rotate(-s * inc); c.drawPath(el(g.x * .03, .036, .050, .030), F(T)); palpebra(); }                                        // palpebra a meio caminho (1 quadro antes e depois da piscada)
  else if (t == "lido") { c.rotate(-s * inc); c.save(); c.clipRect(-.2, -.010, .2, .3); c.drawPath(el(g.x * .03, .026, .049, .068), F(T)); c.restore(); palpebra(); }
  else if (t == "anel") { cheio(c, el(0, 0, .102, .102), F("#FFFFFF"), .025, T); c.drawPath(el(g.x * .045, g.y * .045, pu, pu), F(T)); }
  else if (t == "meio") { Path e = el(0, .004, .100, .046); c.drawPath(e, F("#FFFFFF")); c.save(); c.clipPath(e); c.drawPath(el(g.x * .045, .004 + g.y * .02, pu, pu), F(T)); c.restore(); c.drawPath(e, S(.024, T)); }
  else if (t == "dorme") { Path p; p.moveTo(-.076, -.010).quadTo(0, .026, .076, -.010); c.drawPath(p, S(.031, T)); }
  else if (t == "ponto") c.drawPath(el(g.x * .02, g.y * .02, .047, .063), F(T));
  else if (t == "pontinho") c.drawPath(el(0, .006, .046, .028), F(T));
  else if (t == "feliz") { Path p; p.moveTo(-.076, .022).cubicTo(-.045, -.045, .045, -.045, .076, .022); c.drawPath(p, S(.031, T)); }
  else if (t == "fecho") c.drawLine(-.080, .004, .080, .004, S(.031, T));
  else if (t == "cerrado") c.drawLine(-.072, .020 * s, .072, -.020 * s, S(.031, T));
  else if (t == "xis") traco(c, {{s * .086, .006}, {s * .020, -.010}, {-s * .072, .020}}, {.022, .030, .026}, T);
  else erro("nao existe o olho \"" + t + "\"");
  c.restore();
}
/// cunha recortada. Neutra: base reta e topo arqueado; brava: grossa por fora, ponta fina no meio da testa
inline void sobr(Canvas& c, double x, double y, double s, double inc = 0) {
  c.save(); c.translate(x, y); c.rotate(-s * inc); const double U[7] = {0, .06, .22, .45, .70, .90, 1}, p0[7] = {.42, .62, .90, 1, .92, .70, .52}, p1[7] = {.62, .86, 1, .98, .74, .44, .20}; double b = limita((inc - 9) / 12, 0., 1.), L = .082 + .008 * b, W = .036 + .010 * b; Linha T, B;
  for (int i = 0; i < 7; i++) { double X = s * (1 - 2 * U[i]) * L, base = .012 - (.012 * (1 - b) + .006 * b) * std::sin(PI * U[i]); T.push_back({X, base - W * (p0[i] * (1 - b) + p1[i] * b)}); B.push_back({X, base}); } cheio(c, pol(com_volta(T, B)), F("#2E2028"), .006, "#2E2028"); c.restore();
}
inline void boca(Canvas& c, const string& t, double x, double y, double k = 1, double fala = 0) {
  const string T = "#2E2028"; c.save(); c.translate(x, y); c.scale(k); Path p; auto dentada = [&](double w, double m, double d0, double d1, double esp, std::initializer_list<double> R, const Path& q) { c.save(); c.clipPath(p); c.clipPath(q); c.drawPath(q, F("#FFFFFF")); for (double a : R) c.drawLine(a, d0, a * m, d1, S(esp, T)); c.restore(); (void)w; };
  if (t == "reta") { p.moveTo(-.058, .008).quadTo(0, -.030, .058, .008).quadTo(0, .026, -.058, .008); cheio(c, p, F(T), .012, T); }
  else if (t == "linha") c.drawLine(-.065, 0, .065, 0, S(.030, T));
  else if (t == "triste") { p.moveTo(-.071, .022).cubicTo(-.046, -.036, .046, -.036, .071, .022).cubicTo(.040, .006, -.040, .006, -.071, .022); cheio(c, p, F(T), .011, T); }
  else if (t == "sorriso") { p.moveTo(-.082, -.030).cubicTo(-.052, .026, -.022, .038, .002, .038).cubicTo(.032, .038, .060, .016, .082, -.014).cubicTo(.046, .008, -.030, .010, -.082, -.030); cheio(c, p, F(T), .010, T); }
  else if (t == "canto" || t == "cantoe") { double e = t == "canto" ? 1 : -1; p.moveTo(-.064 * e, -.038).cubicTo(-.050 * e, .008, -.012 * e, .038, .022 * e, .036).cubicTo(.042 * e, .034, .057 * e, .024, .063 * e, .010).cubicTo(.040 * e, .013, .010 * e, .010, -.012 * e, -.005).cubicTo(-.034 * e, -.018, -.050 * e, -.028, -.064 * e, -.038); cheio(c, p, F(T), .010, T); }
  else if (t == "folha") { p.moveTo(-.052, -.056).cubicTo(-.030, -.030, .012, -.020, .046, .006).cubicTo(.048, .034, .026, .052, .004, .054).cubicTo(-.026, .050, -.050, .004, -.052, -.056); cheio(c, p, F("#38202A"), .012, T); c.drawLine(-.002, .036, .014, .036, S(.008, "#A8505A", .8)); }
  else if (t == "onda") traco(c, {{-.137, -.002}, {-.104, .018}, {-.056, -.002}, {-.010, -.028}, {.036, -.010}, {.080, .018}, {.108, .021}, {.138, -.004}}, {.012, .027, .036, .041, .038, .033, .026, .010}, T, 1, 44);
  else if (t == "dentes") { c.scale(1, .92); double w = .176; p.moveTo(-w, -.042).cubicTo(-w * .5, .004, w * .5, .004, w, -.042).cubicTo(w * .70, .116, -w * .70, .116, -w, -.042); c.drawPath(p, F(T)); Path q; q.moveTo(-w * .76, -.012).cubicTo(-w * .4, .012, w * .4, .012, w * .76, -.012).lineTo(w * .60, .028).cubicTo(w * .3, .052, -w * .3, .052, -w * .60, .028).close(); dentada(w, .92, -.04, .10, .012, {-.066, 0, .066}, q); c.drawPath(p, S(.021, T)); }
  else if (t == "dentese") { double w = .146; c.rotate(-7); c.scale(1, .92); p.moveTo(-w, -.034).cubicTo(-w * .4, .006, w * .5, .004, w, -.038).cubicTo(w * .74, .092, -w * .62, .092, -w, -.034); c.drawPath(p, F(T)); Path q; q.moveTo(-w * .72, -.010).cubicTo(-w * .3, .010, w * .4, .010, w * .76, -.014).lineTo(w * .60, .022).cubicTo(w * .3, .040, -w * .3, .040, -w * .58, .022).close(); dentada(w, .94, -.03, .08, .011, {-.050, .004, .058}, q); c.drawPath(p, S(.020, T)); }
  else if (t == "aberta") { double w = .105, h = .105; p.moveTo(-w, -.030).cubicTo(-w * .4, .004, w * .4, .004, w, -.030).cubicTo(w * .9, h, -w * .9, h, -w, -.030); c.drawPath(p, F("#4A1A24")); c.save(); c.clipPath(p); c.drawPath(el(0, .078, .062, .040), F("#C8485A")); c.restore(); c.drawPath(p, S(.024, T)); }
  else if (t == "bico") cheio(c, el(0, 0, .040, .052), F("#4A1A24"), .022, T);
  else if (t == "o") { p.moveTo(-.104, -.012).cubicTo(-.074, -.096, .070, -.096, .104, -.012).cubicTo(.092, .052, .050, .082, .004, .082).cubicTo(-.046, .082, -.094, .046, -.104, -.012); cheio(c, p, F("#43202A"), .020, T); c.drawLine(-.006, .060, .020, .059, S(.007, "#C79AA2", .8)); }
  else if (t == "falo") {   // boca que acompanha a voz: fala = abertura 0..1
    if (fala < .10) c.drawLine(-.066, .004, .066, .004, S(.028, T));
    else { double w = .104 + .050 * min(1., fala * 1.4), h = .018 + .074 * fala; p.moveTo(-w, 0).cubicTo(-w * .66, -h * 1.33, w * .66, -h * 1.33, w, 0).cubicTo(w * .70, h * 1.33, -w * .70, h * 1.33, -w, 0); c.drawPath(p, F("#46202E")); if (fala > .42) { c.drawLine(-w * .24, -h * .74, w * .24, -h * .76, S(.008, "#F6EFEF")); c.drawLine(-w * .20, h * .72, w * .18, h * .70, S(.006, "#D9A9B4", .8)); } c.drawPath(p, S(.019, T)); }
  }
  else if (t == "grade") { p = ret(-.095, -.066, .095, .066, .048); c.drawPath(p, F("#FFFFFF")); c.save(); c.clipPath(p); for (double a : {-.048, 0., .048}) c.drawLine(a, -.08, a, .08, S(.014, T)); c.drawLine(-.1, 0, .1, 0, S(.014, T)); c.restore(); c.drawPath(p, S(.030, T)); }
  else if (t == "grito") { double a = .60 + .40 * fala, w = .105, h = .030 + .062 * a; p.moveTo(-w, 0).cubicTo(-w * .95, -h * 1.15, w * .95, -h * 1.15, w, 0).cubicTo(w * .95, h * 1.2, -w * .95, h * 1.2, -w, 0); c.drawPath(p, F("#4A1A24")); c.save(); c.clipPath(p); c.drawRect(-w * .8, -h * 1.2, w * .8, -h * .42, F("#F6EFEF")); c.drawPath(el(0, h * .95, .070, .034), F("#C8485A")); c.restore(); c.drawPath(p, S(.024, T)); }
  else erro("nao existe a boca \"" + t + "\"");
  c.restore();
}
/// olhos, sobrancelhas e boca
inline void rosto(Canvas& c, const Personagem& ch, const Pose& p) {
  const Rosto& f = p.cara; string od = f.od.empty() ? f.o : f.od; double m = p.vira, n = p.sobe; bool an = f.o == "anel" || f.o == "meio"; double sep = (f.sep ? f.sep : an ? .262 : .285) * (1 - .55 * std::fabs(m)), y = .035 + n, bx = m * 1.12 + f.bx, by = .205 + n * .8 + f.by + (ch.bigCor.empty() ? 0 : .045), base = an ? -.152 : -.112;
  for (int i = 0; i < 2; i++) { double s = i ? 1 : -1, br = limita((f.s[2 * i + 1] - 9) / 12, 0., 1.); sobr(c, m + s * (sep / 2 * 1.04 * (1 - br) + .092 * br), y + base + f.s[2 * i] + br * (an ? 0 : .012), s, f.s[2 * i + 1]); }
  for (int i = 0; i < 2; i++) { double s = i ? 1 : -1; const string& t = i ? od : f.o; olho(c, t, m + s * sep / 2, y, s, f.g, f.inc, f.k * p.rebO * (t == "anel" || t == "meio" ? limita(1 - 1.3 * s * m, .80, 1.05) : 1), f.pu); }
  boca(c, f.b, bx, by, f.bk * p.rebB, f.fala);
}
// ------------------------------------------------------------------ cabelo
/// contorno da cabeca: raio por angulo na TELA (nao gira junto com a cabeca)
inline Path contorno(const Pose& p) {
  static const double R[36] = {.493, .497, .493, .489, .488, .484, .477, .469, .466, .472, .484, .493, .495, .492, .484, .477, .478, .481, .483, .476, .473, .474, .476, .478, .48, .481, .482, .483, .485, .488, .491, .494, .496, .497, .497, .496}; double r[72]; for (int i = 0; i < 72; i++) { double t = resto(i * 5 + p.ang, 360) / 10; int k = int(t); double f = t - k; r[i] = (R[k % 36] * (1 - f) + R[(k + 1) % 36] * f) / .4905 * .487; }
  Linha P(72); for (int i = 0; i < 72; i++) { double k = (r[(i + 71) % 72] + 2 * r[i] + r[(i + 1) % 72]) / 4, a = rad(i * 5); P[i] = {k * std::cos(a), k * std::sin(a)}; } return cur(P, true, 1);
}
inline void cabelo(Canvas& c, const Personagem& ch, const Pose& p, const Path& circ) {
  if (ch.cab.empty()) return; const string &cor = ch.cab, esc = ch.cab2.empty() ? TR : ch.cab2; double m = p.vira; c.save(); c.clipPath(circ);
  if (p.costas) {   // nuca: o cabelo cobre de cima ate uma linha torta
    double s = p.costas; Linha P = p.nuca ? Linha{{-.6 * s, -.7}, {-.6 * s, .22}, {-.32 * s, .27}, {-.04 * s, .24}, {.20 * s, .17}, {.36 * s, .03}, {.39 * s, -.36}, {.42 * s, -.7}} : Linha{{-.6 * s, -.7}, {-.6 * s, .13}, {-.30 * s, .15}, {-.04 * s, .05}, {.18 * s, .03}, {.33 * s, -.03}, {.36 * s, -.36}, {.40 * s, -.7}};
    cheio(c, pol(torto(P, .007, .034, 2)), F(gl({-.4, -.4}, {.4, .2}, {cor, cor, esc}, {0, .6, 1})), .026); for (double x : {-.32, -.18}) c.drawLine(x * s, -.06, (x + .03) * s, .02, S(.012, esc, .7)); c.restore(); return;
  }
  for (double s : {-1., 1.}) {
    double k = -s * m - ch.cabr, wt = interp(k, {-.07, 0, .055, .145, .25}, {.03, .19, .31, .41, .62}), wb = interp(k, {-.03, 0, .055, .145, .25}, {-.05, .06, .23, .31, .55}), y0 = interp(k, {-.06, 0, .055, .145, .25}, {-.10, -.01, .09, .14, .16}) * ch.caby, xt = .5 - wt, xb = .5 - wb, tp = -.6; Linha L = {{xt, tp}, {xt, -.17}, {xt + (xb - xt) * .45, -.06 + y0 * .25}, {xb - .010, y0 * .70}, {xb, y0}, {xb + .075, y0 + .018}, {.62, y0 - .01}, {.62, tp - .02}}; for (auto& q : L) q.x *= s;
    cheio(c, pol(torto(L, .008, .030, 1 + s)), F(gl({0, -.32}, {0, max(y0, .02) + .02}, {esc, cor})), .021); if (wb > .05) for (int i = 0; i < 2; i++) c.drawLine(s * (xb + .07 + i * .05), y0 - .10 - i * .05, s * (xb + .095 + i * .05), y0 - .035 - i * .05, S(.013, esc, .65)); c.drawLine(s * .445, -.16, s * .455, -.02, S(.018, "#FFFFFF", .28));
  }
  c.restore();
}
// ------------------------------------------------------------------ chapeus (solidos de volta vistos com inclinacao)
inline Linha anel(double r, double y, double tau, int n = 48, double a0 = -180, double a1 = 180, double curl = 0) { Linha P(n); for (int i = 0; i < n; i++) { double f = rad(a0 + (a1 - a0) * i / (n - 1)), x = r * std::sin(f), z = r * std::cos(f), yy = y - curl * std::sin(f) * std::sin(f); P[i] = {x, yy * std::cos(tau) + z * std::sin(tau)}; } return P; }
inline Path solido(const Linha& niveis, double tau) { Linha P; for (auto& v : niveis) { auto a = anel(v.x, v.y, tau); P.insert(P.end(), a.begin(), a.end()); } return casco(P); }
inline Path faixa_anel(double r0, double y0, double r1, double y1, double tau, double a = 92) { return pol(com_volta(anel(r0, y0, tau, 30, -a, a), anel(r1, y1, tau, 30, -a, a))); }
typedef array<string, 3> Tres;
struct Redondo { Tres cor{"#403A46", "#5C5460", "#2A242E"}; string faixa = "#17161B"; double ab = .546, cp = .408, h = .302, curl = .026; bool reto = false; };
/// chapeu-coco (ou de aba): copa larga de topo achatado, fita escura e aba fina em forma de barco
inline void redondo(Canvas& c, const Pose& p, const Redondo& o) {
  double tau = rad(12 + p.hp), st = std::fabs(std::sin(tau)), ct = std::cos(tau), eh = ESP * .60, e1 = o.reto ? .34 : .60, e2 = o.reto ? .62 : .86, cp = o.cp, h = o.h; const Tres& k = o.cor; Linha niv; for (int i = 0; i < 16; i++) { double t = rad(90. * i / 15), s = std::pow(std::sin(t), e2); niv.push_back({max(cp * std::pow(max(std::cos(t), 0.), e1) * (1 + (o.reto ? 0 : .035) * std::sin(PI * min(s * 1.6, 1.))), .002), -h * s}); }
  vector<double> X(60), yf(60), yb(60), L(60); for (int i = 0; i < 60; i++) { double u = -1 + 2. * i / 59, bo = o.curl * std::pow(std::fabs(u), 3); X[i] = o.ab * u; L[i] = std::sqrt(limita(1 - std::pow(std::fabs(u), 2.6), 0., 1.)); yf[i] = (o.ab * st * .98 + .013) * L[i] - bo + .002; yb[i] = -(o.ab * st * .42 + .013) * L[i] - bo - .002; }
  { Linha a, b; for (int i = 0; i < 60; i++) a.push_back({X[i], yf[i]}), b.push_back({X[i], yb[i]}); cheio(c, pol(com_volta(a, b)), F(gl({-.52, 0}, {.52, 0}, {k[0], k[1], k[0], k[2], k[0]}, {0, .16, .42, .80, 1})), eh * 1.15); auto fio = [&](int i0, int i1, double kx, double kl, double dy, double w, const string& cor, double al) { Linha q; for (int i = i0; i < i1; i++) q.push_back({X[i] * kx, yf[i] - kl * L[i] - dy}); c.drawPath(pol(q, false), S(w, cor, al)); }; fio(4, 56, .975, .022, 0, .010, "#0C0B10", .70); fio(3, 22, .962, .034, .003, .009, "#FFFFFF", .34); fio(42, 57, .962, .034, .003, .009, "#FFFFFF", .34); }
  Path q = solido(niv, tau); c.drawPath(q, F(gl({-cp, 0}, {cp, 0}, {k[1], k[1], k[0], k[0], k[2]}, {0, .20, .42, .66, 1}))); c.save(); c.clipPath(q); c.drawPath(q, F(gl({0, -h * ct}, {0, .09}, {{k[2], 0}, {k[2], .05}, {k[2], .45}}, {0, .55, 1}))); c.drawPath(faixa_anel(cp * 1.03, .02, cp * 1.03, -.048, tau), F(o.faixa)); c.drawPath(cur({{-cp * .90, -h * .34}, {-cp * .80, -h * .64}, {-cp * .55, -h * .87}, {-cp * .18, -h * .975}}), S(.017, o.reto ? "#FFFFFF" : "#C9C8D2", .62)); c.restore(); c.drawPath(q, S(eh * 1.1));
}
inline void cartola(Canvas& c, const Pose& p, double h = .50) {
  double tau = rad(10 + p.hp); const string ou = "#D6B042"; cheio(c, pol(anel(.555, 0, tau, 60, -180, 180, .085)), F(gl({-.5, 0}, {.5, 0}, {"#18161C", "#5A5764", "#2B2831", "#18161C"}, {0, .35, .65, 1})), ESP); c.drawPath(pol(anel(.535, -.006, tau, 50, -88, 88, .082), false), S(.020, ou));
  Path q = solido({{.375, 0}, {.372, -h * .4}, {.405, -h}}, tau); c.drawPath(q, F(gl({-.4, 0}, {.4, 0}, {"#5A5462", "#7E7882", "#3A343F", "#2C2831", "#1D1A21"}, {0, .22, .40, .62, 1}))); c.save(); c.clipPath(q); c.drawPath(faixa_anel(.380, .0, .378, -.075, tau), F(gl({-.38, 0}, {.38, 0}, {"#A87E1E", "#F2D878", "#D2A93A", "#9A7016"}, {0, .3, .6, 1}))); c.drawPath(pol(anel(.380, -.078, tau, 30, -90, 90), false), S(.014)); c.drawPath(pol(anel(.375, -h + .035, tau, 30, -80, 72), false), S(.013, "#FFFFFF", .55)); c.restore(); c.drawPath(q, S(ESP));
  if (tau > .05) cheio(c, pol(anel(.405, -h, tau)), F("#3C3944"), ESP * .75);
}
/// aba de quepe e de boina: meia-lua que aponta para onde a cabeca vira
inline Linha pala(double r, double av, double pw, double fk, double y, double tau, double yaw, int n) { Linha P; for (int i = 0; i < n; i++) { double f = -80 + 160. * i / (n - 1), ro = r + av * std::pow(max(std::cos(rad(f * fk)), 0.), pw), fo = rad(f + yaw); P.push_back({ro * std::sin(fo), y * std::cos(tau) + ro * std::cos(fo) * std::sin(tau)}); } return P; }
inline void quepe(Canvas& c, const Pose& p, const Tres& cor = {"#3E66B2", "#2C4E92", "#213C74"}) {
  double tau = rad(20 + p.hp), yaw = p.vira * 260; const string ou = "#E2BB4A"; Linha ex = pala(.42, .17, .8, .98, .128, tau, yaw, 40), in = anel(.41, .03, tau, 40, -80 + yaw, 80 + yaw), me; for (int i = 0; i < 40; i++) me.push_back(ex[i] * .45 + in[i] * .55); Path q = pol(com_volta(ex, in)); c.drawPath(q, F(gl({-.4, 0}, {.4, .1}, {"#4A4652", "#1E1B22", "#0E0C10"}, {0, .4, 1}))); c.save(); c.clipPath(q); c.drawPath(pol(me, false), S(.020, "#6A6674", .55)); c.restore(); c.drawPath(q, S(ESP * .9));
  q = solido({{.415, .03}, {.428, -.05}, {.476, -.180}}, tau); c.drawPath(q, F(gl({-.45, 0}, {.45, 0}, {cor[0], cor[1], cor[2]}, {0, .45, 1}))); c.save(); c.clipPath(q); for (double y : {.022, -.022}) { Path a = pol(anel(.42, y, tau, 34, -92, 92), false); c.drawPath(a, S(.032)); c.drawPath(a, S(.018, ou)); } c.restore(); c.drawPath(q, S(ESP)); cheio(c, pol(anel(.476, -.180, tau)), F(gl({-.4, -.2}, {.4, 0}, {"#4E7CCB", "#3560AA"})), ESP * .85);
  double a = rad(yaw); c.save(); c.translate(.42 * std::sin(a), .42 * std::cos(a) * std::sin(tau)); for (double s : {-1., 1.}) cheio(c, pol({{s * .03, -.018}, {s * .125, -.050}, {s * .105, -.018}, {s * .085, .004}, {s * .03, .022}}), F(ou), .010); cheio(c, el(0, 0, .040, .040), F(ou), .012); c.restore();
}
inline void plana(Canvas& c, const Pose& p, const Tres& cor = {"#4A4C46", "#767A70", "#2E302C"}) { double tau = rad(16 + p.hp), yaw = p.vira * 260; Path q = solido({{.42, .03}, {.43, -.05}, {.485, -.16}, {.40, -.215}}, tau); cheio(c, pol(com_volta(pala(.42, .15, .8, 1, .075, tau, yaw, 30), anel(.42, .03, tau, 30, -80 + yaw, 80 + yaw))), F(cor[2]), ESP * .9); cheio(c, q, F(gl({-.45, -.1}, {.45, 0}, {cor[1], cor[0], cor[2]}, {0, .4, 1})), ESP); c.drawPath(pol(anel(.44, -.05, tau, 30, -88, 88), false), S(.014, cor[2])); }
inline void touca(Canvas& c) { Path q = cur({{-.52, .18}, {-.60, -.12}, {-.44, -.50}, {0, -.66}, {.44, -.50}, {.60, -.12}, {.52, .18}, {.36, .40}, {.40, .05}, {.30, -.28}, {0, -.36}, {-.30, -.28}, {-.40, .05}, {-.36, .40}}, true, 1); c.drawPath(q, F("#EADFF0")); c.save(); c.clipPath(q); for (double a : faixa(-1.9, 1.9, 14)) c.drawLine(0, -.1, std::sin(a) * .8, -.1 - std::cos(a) * .8, S(.012, "#B79CC4")); c.restore(); c.drawPath(q, S(ESP * .8)); }
inline void coque(Canvas& c) { cheio(c, el(.05, -.52, .15, .13), F("#C9C4CC"), ESP * .8); c.drawPath(cur({{-.05, -.55}, {.05, -.50}, {.14, -.56}}), S(.014)); }
/// chapeus por nome: altura em que assenta na cabeca e desenho. Um novo: HAT()["bone"] = {-.31, [](Canvas& c, const Pose& p) { ... }};
struct Chapeu { double y; function<void(Canvas&, const Pose&)> f; };
inline map<string, Chapeu>& HAT() {
  static map<string, Chapeu> H = [] { map<string, Chapeu> h; auto r = [&](const char* n, double y, Redondo o) { h[n] = {y, [o](Canvas& c, const Pose& p) { redondo(c, p, o); }}; };
    r("coco", -.325, {}); r("coco2", -.325, {{"#9A9692", "#B8B3AF", "#716E69"}, "#4A4548", .590, .434, .305}); r("cocom", -.325, {{"#5A4234", "#8A6A54", "#3A2A20"}, "#2E2018"}); r("aba", -.330, {{"#6E5038", "#9A7454", "#483222"}, "#3A2618", .62, .40, .28, .10}); r("slouch", -.315, {{"#C9A468", "#EACB92", "#8E6E3C"}, "#7A2A24", .60, .385, .300, .075}); r("panama", -.325, {{"#EFE4C8", "#FFF9E8", "#C4B48E"}, "#1E1B22", .585, .375, .235, .060}); r("palheta", -.36, {{"#D9B45C", "#F2D88E", "#B08A38"}, "#4A2F22", .56, .36, .20, .02, true}); r("palheta2", -.38, {{"#33508E", "#5C7CC0", "#223764"}, "#E8D8B0", .56, .36, .20, .02, true});
    h["cartola"] = {-.300, [](Canvas& c, const Pose& p) { cartola(c, p); }}; h["quepe"] = {-.310, [](Canvas& c, const Pose& p) { quepe(c, p); }}; h["quepev"] = {-.310, [](Canvas& c, const Pose& p) { quepe(c, p, {"#F0655A", "#C8302E", "#8A1E22"}); }}; h["plana"] = {-.300, [](Canvas& c, const Pose& p) { plana(c, p); }}; h["plana2"] = {-.300, [](Canvas& c, const Pose& p) { plana(c, p, {"#5E4A3A", "#8A705A", "#3E3026"}); }}; h["capazul"] = {-.300, [](Canvas& c, const Pose& p) { plana(c, p, {"#3E5C86", "#6484B0", "#263C5E"}); }}; h["touca"] = {0, [](Canvas& c, const Pose&) { touca(c); }}; h["coque"] = {0, [](Canvas& c, const Pose&) { coque(c); }}; return h; }();
  return H;
}
inline const Chapeu& chapeu_de(const string& n) { auto i = HAT().find(n); if (i == HAT().end()) erro("nao existe o chapeu \"" + n + "\""); return i->second; }
inline void chapeu(Canvas& c, const Personagem& ch, Pose p) { if (ch.chapeu.empty() || p.semchapeu) return; const Chapeu& h = chapeu_de(ch.chapeu); c.save(); if (h.y) { p.vira = limita(p.vira, -.18, .18); c.translate(p.vira * .55, h.y); } h.f(c, p); c.restore(); }
// ------------------------------------------------------------------ corpo e roupas (origem no pescoco)
inline Path forma(double a, double b, double h, bool sino = false) { Path p; double u = .15; p.moveTo(-a * .60, -u).cubicTo(-a * .82, -u, -a * .96, -.05 * h, -a * 1.04, .14 * h).cubicTo(-a * 1.10, .36 * h, -b, .50 * h, -b, .78 * h); if (sino) p.cubicTo(-b * 1.02, .95 * h, -b * 1.02, h, -b * .98, h).quadTo(0, h * 1.05, b * .98, h).cubicTo(b * 1.02, h, b * 1.02, .95 * h, b, .78 * h); else p.cubicTo(-b, .96 * h, -b * .72, h, 0, h).cubicTo(b * .72, h, b, .96 * h, b, .78 * h); return p.cubicTo(b, .50 * h, a * 1.10, .36 * h, a * 1.04, .14 * h).cubicTo(a * .96, -.05 * h, a * .82, -u, a * .60, -u).close(); }
inline void botao(Canvas& c, double x, double y, double r = .022, const string& cor = "#F4F2F0") { cheio(c, el(x, y, r, r), F(cor), .012); if (cor == "#F4F2F0") { c.drawPath(el(x - .006, y, .0035, .0035), F(TR)); c.drawPath(el(x + .006, y, .0035, .0035), F(TR)); } else c.drawPath(el(x - r * .3, y - r * .35, r * .25, r * .25), F("#FFFFFF", .8)); }
inline void corrente(Canvas& c, V2 a, V2 b, double q = .10, int n = 9) { for (int i = 0; i < n; i++) { double t = double(i) / (n - 1), x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t + q * 4 * t * (1 - t); c.drawPath(el(x, y, .024, .020), S(.026)); c.drawPath(el(x, y, .024, .020), S(.013, "#E9BE4A")); } }
inline void barra_baixo(Canvas& c, double b, double h, double y, const string& cor) { Path q; q.moveTo(-b * 1.2, y * h).quadTo(0, (y + .055) * h, b * 1.2, y * h).lineTo(b * 1.2, h * 1.2).lineTo(-b * 1.2, h * 1.2).close(); c.drawPath(q, F(cor)); Path r; r.moveTo(-b * 1.2, y * h).quadTo(0, (y + .055) * h, b * 1.2, y * h); c.drawPath(r, S(.022)); }
typedef vector<string> Tecido;   // brilho, cor principal, sombra, contorno interno
inline Cores em_cores(const Tecido& t) { Cores c; for (auto& s : t) c.push_back(s); return c; }
/// tecido liso com volume, cobrindo o corpo todo (a forma recorta depois)
inline void tecido(Canvas& c, double b, double h, const Tecido& cor, double meio = .25, double y1 = 1.2) { c.drawPath(ret(-b * 1.2, -.35, b * 1.2, h * y1), F(gl({-b, 0}, {b, 0}, em_cores(cor), cor.size() == 4 ? vector<double>{0, meio, meio < .25 ? .60 : .62, 1} : vector<double>{}))); }
inline Roupa terno(Tecido cor = {"#8C6E5E", "#6E5246", "#5E453B", "#46322A"}) {
  return [cor](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, cor); if (costas) { c.drawPath(cur({{-b * .80, .10 * h}, {-b * .93, .45 * h}, {-b * .92, .80 * h}}), S(.022, "#E8D0B8", .55)); return; } double x = t * .6; cheio(c, pol({{x - .085, -.04}, {x + .085, -.04}, {x, .40 * h}}), F("#EFE8E6"), .018); cheio(c, pol({{x - .022, .02}, {x + .022, .02}, {x + .030, .28 * h}, {x, .38 * h}, {x - .030, .28 * h}}), F("#2E2630"), .010); for (double s : {-1., 1.}) cheio(c, pol({{x + s * .085, -.04}, {x + s * .160, .05}, {x + s * .120, .42 * h}, {x + s * .060, .58 * h}, {x, .40 * h}}), F(cor[0]), .020); botao(c, x, .66 * h, .022, "#3A2C2C"); for (double s : {-1., 1.}) c.drawLine(x + s * .13, .74 * h, x + s * .26, .73 * h, S(.014, cor[3])); };
}
/// camisa. cinto e barra: cor ("" = sem)
inline Roupa simples(Tecido cor = {"#8AB84E", "#5E9A3A", "#4E8430", "#386222"}, string cinto = "", string barra = "", bool bolso = true, string botoes = "#E8D8B0") {
  return [=](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, cor); double x = t * .6; if (!barra.empty()) barra_baixo(c, b, h, .84, barra); if (!cinto.empty()) { cheio(c, pol({{-b * 1.2, .76 * h}, {b * 1.2, .77 * h}, {b * 1.2, .85 * h}, {-b * 1.2, .84 * h}}), F(cinto), .012); cheio(c, ret(x - .04, .755 * h, x + .04, .855 * h, .006), F("#E0B040"), .014); } if (costas) return; c.drawLine(x, .0, x, .76 * h, S(.014, cor[3])); if (!botoes.empty()) for (double y : {.18, .36, .54}) botao(c, x, y * h, .016, botoes); if (bolso) { c.drawPath(ret(x + .08, .26 * h, x + .21, .42 * h, .006), S(.014, cor[3])); c.drawLine(x + .08, .31 * h, x + .21, .31 * h, S(.012, cor[3])); } };
}
/// uniforme com faixa atravessada
inline Roupa unif(Tecido cor, string faixa_, string cinto) { Roupa base = simples(cor, cinto, "", true, "#FFDF7A"); return [=](Canvas& c, double a, double b, double h, double t, bool costas) { base(c, a, b, h, t, costas); if (costas) return; double x = t * .6; cheio(c, pol({{-a * .9, -.02}, {-a * .55, -.06}, {b * .95, .72 * h}, {b * .70, .76 * h}}), F(faixa_), .014); cheio(c, pol({{x - .07, -.05}, {x + .07, -.05}, {x, .10}}), F(cor[0]), .014); }; }
inline Roupa vestido(Tecido cor = {"#A878C0", "#8250A0", "#6E4088", "#4C2A60"}, string blusa = "") { return [=](Canvas& c, double, double b, double h, double t, bool) { tecido(c, b, h, cor, .25, 1.3); for (double x : {-.28, -.12, .05, .20, .32}) c.drawPath(cur({{x * .55, .40 * h}, {x * .8, .7 * h}, {x, 1.05 * h}}), S(.014, cor[3], .8)); if (!blusa.empty()) { c.drawPath(ret(-b * 1.2, -.35, b * 1.2, .40 * h), F(blusa)); c.drawLine(-b * 1.2, .40 * h, b * 1.2, .40 * h, S(.024)); for (double y : {.12, .22, .32}) botao(c, t * .6, y * h, .012, "#C8B8A8"); } }; }
inline Roupa xale() { Roupa v = vestido({"#5A5466", "#38323E", "#2C2632", "#1C171F"}); return [v](Canvas& c, double a, double b, double h, double t, bool k) { v(c, a, b, h, t, k); cheio(c, pol({{-b * 1.3, -.1}, {b * 1.3, -.1}, {b * 1.2, .34 * h}, {0, .52 * h}, {-b * 1.2, .34 * h}}), F(gl({-b, 0}, {b, 0}, {"#4EA06C", "#2F7A4E", "#1E5234"})), .022); for (double x : passos(-.3, .32, .075)) { double e = std::fabs(x) < .12 ? 1 : 0; c.drawLine(x, .36 * h + (e ? .10 * h : .02), x, .43 * h + (e ? .12 * h : .02), S(.012, "#1E5234")); } }; }
inline Roupa xadrez() { return [](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, {"#B84850", "#93303A", "#7A242E", "#561820"}); for (double x : passos(-.42, .45, .14)) c.drawLine(x + t * .4, -.1, x * 1.08 + t * .4, h, S(.036, "#3A1620", .62)); for (double y : passos(.06, h, .13)) c.drawLine(-b * 1.2, y, b * 1.2, y + .01, S(.030, "#3A1620", .55)); for (double x : passos(-.35, .45, .14)) c.drawLine(x + t * .4, -.1, x * 1.08 + t * .4, h, S(.007, "#F0C8B0", .6)); for (double y : passos(.125, h, .13)) c.drawLine(-b * 1.2, y, b * 1.2, y + .01, S(.007, "#F0C8B0", .5)); barra_baixo(c, b, h, .85, "#3E343C"); if (!costas) c.drawLine(t * .6, .1, t * .6, .85 * h, S(.014)); }; }
/// casaca escura de dois botoes, com corrente de relogio
inline Roupa casaca() {
  return [](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, {"#524E5C", "#312D38", "#28242D", "#1A171E"}, .22); c.drawPath(cur({{-b * .86, .20 * h}, {-b * .93, .5 * h}, {-b * .90, .78 * h}}), S(.014, "#FFFFFF", .35)); if (costas) { c.drawPath(cur({{-t * .5, .02}, {-t * .5 - .02, .5 * h}, {-t * .5, h}}), S(.014, "#17141A")); return; } double x = t * .6; Path q = pol({{x - .080, -.04}, {x + .080, -.04}, {x, .36 * h}}); c.drawPath(q, F("#F7F3F4")); c.drawPath(pol({{x - .050, .045}, {x + .050, .045}, {x, .36 * h}}), F("#7A3A2E")); c.drawPath(q, S(.018)); for (double y : {.10, .18, .26}) botao(c, x, y * h, .013, "#EBC552"); for (double s : {-1., 1.}) cheio(c, pol({{x + s * .080, -.04}, {x + s * .175, .05}, {x + s * .150, .15 * h}, {x + s * .185, .18 * h}, {x + s * .012, .50 * h}, {x, .36 * h}}), F("#3B3642"), .018); for (double y : {.60, .77}) for (double s : {-1., 1.}) botao(c, x + s * .115, y * h, .027, "#EBC552"); corrente(c, {x + .03, .545 * h}, {x + .255, .555 * h}, .045, 11); };
}
/// casaca de cor viva com colete
inline Roupa casaca_v(Tecido cor = {"#F0565A", "#D8262F", "#C41E28", "#8A121E"}, string colete = "#F2B632") {
  return [=](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, cor); const string& e = cor[3]; if (costas) { c.drawPath(cur({{-t * .5, .02}, {-t * .5 - .02, .5 * h}, {-t * .5, h}}), S(.016, e)); for (double s : {-1., 1.}) { c.drawPath(cur({{s * .22 - t * .4, .03}, {s * .18 - t * .4, .45 * h}, {s * .13 - t * .4, .80 * h}}), S(.012, e)); botao(c, s * .07 - t * .5, .78 * h, .024, "#EBC552"); } return; } double x = t * .6; Path q = pol({{x - .105, -.04}, {x + .105, -.04}, {x + .092, .38 * h}, {x, .53 * h}, {x - .092, .38 * h}}); c.drawPath(q, F("#FFFFFF")); c.drawPath(pol({{x - .097, .16 * h}, {x + .097, .16 * h}, {x + .092, .38 * h}, {x, .53 * h}, {x - .092, .38 * h}}), F(colete)); c.drawPath(q, S(.018)); for (double y : {.25, .34, .43}) botao(c, x, y * h, .013, "#7A4A1E");
    for (double s : {-1., 1.}) cheio(c, pol({{x + s * .095, -.04}, {x + s * .205, .05}, {x + s * .175, .16 * h}, {x + s * .215, .19 * h}, {x + s * .012, .56 * h}, {x + s * .090, .38 * h}}), F(cor[2]), .018); for (double y : {.66, .82}) for (double s : {-1., 1.}) botao(c, x + s * .120, y * h, .027, "#EBC552"); corrente(c, {x + .03, .58 * h}, {x + .245, .60 * h}, .045, 11); };
}
/// farda de guarda. linha = costura, bolso = bolsinho
inline Roupa farda(Tecido cor = {"#4A76C2", "#305A9E", "#2A4E8C", "#1E3868"}, string linha = "#1C3260", string bolso = "#5C86C6") {
  return [=](Canvas& c, double, double b, double h, double t, bool costas) { tecido(c, b, h, cor, .22); double x = t * .6; cheio(c, pol({{-b * 1.2, .58 * h}, {b * 1.2, .60 * h}, {b * 1.2, .70 * h}, {-b * 1.2, .68 * h}}), F("#26222A"), .012); if (costas) { c.drawPath(cur({{-x, .0}, {-x - .02, .5 * h}, {-x, h}}), S(.016, linha)); c.drawPath(cur({{.22 - x, .0}, {.26 - x, .35 * h}, {.24 - x, .58 * h}}), S(.014, linha)); return; } c.drawLine(x, 0, x, h, S(.014, linha)); for (double y : {.10, .25, .41, .53}) botao(c, x + .004, y * h, .025, "#EBC552"); cheio(c, ret(x - .052, .595 * h, x + .052, .700 * h, .008), F("#E2BB4A"), .016); c.drawPath(ret(x - .022, .622 * h, x + .022, .672 * h, .004), F("#7A5A1E")); cheio(c, ret(.17 + t * .3, .30 * h, .27 + t * .3, .48 * h, .006), F(bolso), .014, linha); for (double s : {-1., 1.}) botao(c, s * .20 + t * .3, .055, .016, "#EBC552"); };
}
inline Roupa macacao() { return [](Canvas& c, double, double b, double h, double t, bool k) { tecido(c, b, h, {"#F2ECE0", "#D8CFC0", "#A89C8C"}); cheio(c, pol({{-b * 1.2, .40 * h}, {b * 1.2, .40 * h}, {b * 1.2, h * 1.2}, {-b * 1.2, h * 1.2}}), F(gl({-b, 0}, {b, 0}, {"#6088C2", "#3E68A4", "#27467A"})), .020); double x = t * .6; if (!k) cheio(c, ret(x - .15, .14 * h, x + .15, .46 * h, .02), F("#4470AE"), .018); for (double s : {-1., 1.}) { c.drawLine(x + s * .13, .16 * h, x + s * .17, -.1, S(.062)); c.drawLine(x + s * .13, .16 * h, x + s * .17, -.1, S(.038, "#4470AE")); if (!k) botao(c, x + s * .12, .18 * h, .020, "#EBC552"); } }; }
inline Roupa avental() { return [](Canvas& c, double, double b, double h, double t, bool) { c.drawPath(ret(-b * 1.2, -.35, b * 1.2, h * 1.3), F(gl({-b, 0}, {b, 0}, {"#FFFFFF", "#F3EFE9", "#DAD3DA", "#ADA4B8"}, {0, .30, .66, 1}))); double x = t * .6; c.drawLine(x, .02, x, h, S(.014, "#A79CAE")); for (double y : {.16, .34, .52, .70}) botao(c, x + .02, y * h, .017, "#D8D0DC"); for (double s : {-1., 1.}) c.drawPath(ret(x + s * .17 - .06, .62 * h, x + s * .17 + .06, .80 * h, .01), S(.013, "#A79CAE")); for (double u : {-.7, -.3, .35, .72}) c.drawPath(cur({{u * b, .55 * h}, {u * b * 1.06, .78 * h}, {u * b * 1.1, h}}), S(.011, "#C4BAC8", .8)); }; }
inline Roupa listra() { Roupa v = terno({"#5A5A78", "#3E3E5A", "#30304A", "#1E1E32"}); return [v](Canvas& c, double a, double b, double h, double t, bool k) { v(c, a, b, h, t, k); for (double u : passos(-.42, .45, .07)) if (k || std::fabs(u - t * .6) > .15) c.drawLine(u, .0, u * 1.05, h, S(.006, "#A9A9C8", .5)); }; }
// ------------------------------------------------------------------ bracos, pernas, maos e sapatos
inline string hexa(const F3& v) { auto k = [](float x) { return int(limita(x * 255, 0.f, 255.f)); }; return fmt("#%02X%02X%02X", k(v.x), k(v.y), k(v.z)); }
/// (sombra, base, luz) de um tecido, com a sombra puxada para o vinho e a luz para o quente
inline Tres tons_de(const string& cor) { F3 v = rgb(cor); return {hexa(v * .52f + F3(.05, .01, .04)), cor, hexa(v + (F3(1, 1, 1) - v) * F3(.34, .3162, .2652))}; }
/// eixo macio do membro: arco que passa perto do cotovelo ou do joelho, sem quina
inline Linha eixo_do(V2 A, V2 B, V2 M, double arco, int n = 22) { double L = tam(B - A) + 1e-6; V2 me = (A + B) * .5, C = M + (M - me) * arco; double m = limita(tam(M - me) / L * 2.2, 0., 1.); Linha Q(n); for (int i = 0; i < n; i++) { double t = double(i) / (n - 1); V2 a = A * ((1 - t) * (1 - t)) + C * (2 * t * (1 - t)) + B * (t * t), r = A + (M - A) * limita(t * 2, 0., 1.) + (B - M) * limita(t * 2 - 1, 0., 1.); Q[i] = a * (1 - .18 * m) + r * (.18 * m); } return Q; }
/// manga ou perna: contorno escuro da casa, tecido com volume e fio de brilho. Devolve a direcao da ponta
inline V2 tubo3(Canvas& c, const Linha& Q, const vector<double>& W, const string& cor, double borda = .017) {
  int n = int(Q.size()), m = int(W.size()); Linha d = rumo(Q), N(n); vector<double> w(n), s(n); V2 l = LUZ(); l = l * (1 / (tam(l) + 1e-9)); double me = 0; for (int i = 0; i < n; i++) { double u = double(i) / (n - 1) * (m - 1); int k = min(int(u), m - 2); w[i] = (W[k] + (W[k + 1] - W[k]) * (u - k)) / 2; me += w[i] / n; N[i] = {-d[i].y, d[i].x}; s[i] = N[i].x * l.x + N[i].y * l.y; }
  auto faixa_ = [&](function<double(int)> a, function<double(int)> b) { Linha X, Y; for (int i = 0; i < n; i++) X.push_back(Q[i] + N[i] * (w[i] * a(i))), Y.push_back(Q[i] + N[i] * (w[i] * b(i))); return pol(com_volta(X, Y)); };
  auto cano = [&](double mais) { Linha X, Y; for (int i = 0; i < n; i++) X.push_back(Q[i] - N[i] * (w[i] + mais)), Y.push_back(Q[i] + N[i] * (w[i] + mais)); return pol(com_volta(X, Y)); };   // vira para o mesmo lado das pontas redondas
  Path o = cano(borda); o.addPath(el(Q[0].x, Q[0].y, w[0] + borda, w[0] + borda)); c.drawPath(o, F(TR)); Path b = cano(0); b.addPath(el(Q[0].x, Q[0].y, w[0], w[0])).addPath(el(Q[n - 1].x, Q[n - 1].y, w[n - 1], w[n - 1])); Tres t = tons_de(cor); c.save(); c.drawPath(b, F(t[0])); c.clipPath(b);
  Paint pa = F(t[1], .85 * 1.15); pa.borrao = me * .30; c.drawPath(faixa_([&](int i) { return .95 * s[i]; }, [&](int i) { return .10 * s[i]; }), pa); Paint pb = F(t[2], .60 * 1.15); pb.borrao = me * .14; auto fo = [&](int i) { return std::sqrt(max(0., std::sin(PI * limita(double(i) / (n - 1) * 1.02, 0., 1.)))); }; c.drawPath(faixa_([&](int i) { return .60 * s[i] + .13 * fo(i); }, [&](int i) { return .60 * s[i] - .13 * fo(i); }), pb); c.restore(); return d[n - 1];
}
/// mao: palma, tres dedos em leque e polegar. ab = 0 fechada, 1 aberta
inline void mao2(Canvas& c, V2 P, double ang, double s, double ab = .4, double lado = 1) {
  c.save(); c.translate(P.x, P.y); c.rotate(ang); c.scale(s, s * lado); const double De[3][2] = {{-.46, .92 + .20 * ab}, {0, 1.08 + .22 * ab}, {.46, .90 + .16 * ab}}; double lq = 5 + 25 * ab;
  auto passa = [&](double ex, const string& cr) { if (ab < .12) { c.drawPath(ret(-.52 - ex, -.80 - ex, .92 + ex, .84 + ex, .66), F(cr)); c.drawLine(-.02, -.66, .56, -.58, S(.46 + ex * 2, cr)); return; } c.drawPath(ret(-.60 - ex, -.74 - ex, .62 + ex, .76 + ex, .60), F(cr)); for (auto& e : De) { double a = rad(e[0] / .46 * lq); c.drawLine(.28, e[0] * .9, .28 + e[1] * std::cos(a), e[0] * .9 + e[1] * std::sin(a), S(.46 + ex * 2, cr)); } double a = rad(-50 - 34 * ab); c.drawLine(-.14, -.44, -.14 + .98 * std::cos(a), -.44 + .98 * std::sin(a), S(.44 + ex * 2, cr)); };
  passa(.21, TR); passa(0, "#FBF4F2"); Paint g = S(.10, "#7A5A68", .75); if (ab < .12) { for (double y : {-.20, .30}) c.drawLine(.50, y, .86, y * 1.02, g); } else for (double y : {-.23, .23}) c.drawLine(.46, y, .74, y * 1.25, g); Paint q = F("#D9C4D0", .75); q.borrao = .10; c.drawPath(el(-.10, .46, .46, .20), q); c.restore();
}
/// botina: cano, bico redondo, sola e brilho. P = ponto do chao; ang levanta o calcanhar (+) ou o bico (-)
inline void sapato(Canvas& c, V2 P, double pe, double ang = 0, double k = 1, const string& cor = "#5A3A34") {
  c.save(); c.translate(P.x, P.y); c.scale(k * (pe >= 0 ? 1 : -1) * max(.55, std::fabs(pe)), k); if (ang) { double x0 = ang > 0 ? .105 : -.045; c.translate(x0, 0); c.rotate(ang); c.translate(-x0, 0); }
  Path p; p.moveTo(-.050, -.112).lineTo(.034, -.114).cubicTo(.040, -.086, .062, -.082, .092, -.076).cubicTo(.140, -.066, .160, -.040, .156, -.010).lineTo(-.056, -.010).cubicTo(-.066, -.040, -.052, -.070, -.050, -.112).close(); c.drawPath(p, S(.030)); c.drawPath(p, F(gl({0, -.11}, {.03, 0}, {"#8A5E4E", cor, "#3C2428"}, {0, .5, 1}))); c.drawPath(ret(-.064, -.016, .164, .012, .012), F("#2A1A20")); c.drawPath(ret(-.056, -.012, .156, -.004, .004), F("#9A7A66", .7)); c.drawPath(el(.104, -.054, .030, .011), F("#FFE9D2", .62)); for (int i = 0; i < 2; i++) c.drawLine(.030 + i * .016, -.098 + i * .010, .052 + i * .016, -.086 + i * .007, S(.009, "#E8D2B8", .85)); c.restore();
}
/// braco rolico, mais grosso no ombro, com punho e mao de dedos
inline void membro(Canvas& c, const Braco& g, const string& manga) {
  Linha Q = eixo_do(g.a, g.b, g.j, .42); double w = g.w; V2 u = tubo3(c, Q, {1.42 * w, 1.34 * w, 1.20 * w, 1.10 * w, 1.16 * w}, manga), e = Q.back(), n{-u.y * w * .72, u.x * w * .72}; if (g.mao <= 0) return;
  c.drawLine(e.x - n.x, e.y - n.y, e.x + n.x, e.y + n.y, S(w * .98)); c.drawLine(e.x - n.x * .92, e.y - n.y * .92, e.x + n.x * .92, e.y + n.y * .92, S(w * .50, tons_de(manga)[2])); double a = graus(std::atan2(u.y, u.x)); mao2(c, e + u * (g.mao * .95), a, g.mao * .98, g.ab, std::cos(rad(a)) >= 0 ? 1 : -1);
}
inline void perna(Canvas& c, const Perna& g, const string& calca) {
  double sg = g.pe >= 0 ? 1 : -1, w = g.w; V2 B = g.b, T = B + V2{0, -.085}; if (g.pr) { double r = rad(g.pr * sg), x0 = (g.pr > 0 ? .105 : -.045) * sg; V2 v{-x0, -.085}; T = B + V2{x0 + v.x * std::cos(r) - v.y * std::sin(r), v.x * std::sin(r) + v.y * std::cos(r)}; }
  tubo3(c, eixo_do(g.a, T, g.j + (T - B) * .5, .30), {1.62 * w, 1.50 * w, 1.34 * w, 1.22 * w, 1.18 * w}, calca); sapato(c, B, g.pe, g.pr, w / .058 * 1.16);
}
inline void gota(Canvas& c, double x, double y, double k = 1, double a = 1) { c.save(); c.translate(x, y); c.scale(k); Path p; p.moveTo(0, -.075).cubicTo(.020, -.030, .045, -.005, .045, .028).cubicTo(.045, .062, .022, .075, 0, .075).cubicTo(-.022, .075, -.045, .062, -.045, .028).cubicTo(-.045, -.005, -.020, -.030, 0, -.075).close(); c.drawPath(p, F("#CBE8F6", .92 * a)); c.drawPath(p, S(.016, "#6E8CA8", a)); c.drawPath(el(-.012, .022, .010, .018), F("#FFFFFF", .9 * a)); c.restore(); }
inline void bengala(Canvas& c, V2 A, V2 B, double w = .036) { V2 u = (B - A) * (1 / (tam(B - A) + 1e-6)), m = B - u * .11, m2 = B - u * .10; c.drawLine(A.x, A.y, B.x, B.y, S(w + .020)); c.drawLine(A.x, A.y, B.x, B.y, S(w, "#8A5C2C")); c.drawLine(A.x - .004, A.y, B.x - .004, B.y, S(w * .30, "#C89456", .8)); c.drawLine(m.x, m.y, B.x, B.y, S(w + .020)); c.drawLine(m2.x, m2.y, B.x, B.y, S(w, "#E2BB4A")); cheio(c, el(A.x, A.y, .050, .050), F("#E8C04E"), .020); c.drawPath(el(A.x - .014, A.y - .016, .012, .012), F("#FFFFFF", .85)); }
/// cor da manga e da calca tiradas da propria roupa do personagem (conta feita uma vez por personagem)
inline const pair<string, string>& pano(const Personagem& ch) {
  static map<const Personagem*, pair<string, string>> G; static std::mutex mx; std::lock_guard<std::mutex> k(mx); auto i = G.find(&ch); if (i != G.end()) return i->second; Canvas c(120, 160); c.translate(60, 25); c.scale(120); c.clipPath(forma(ch.wa, ch.wb, ch.h, ch.sino)); if (ch.roupa) ch.roupa(c, ch.wa, ch.wb, ch.h, 0, false);
  auto meio = [&](int x0, int x1, int y0, int y1, bool& tem) { vector<float> v[3]; for (int y = max(0, y0); y < min(160, y1); y++) for (int x = max(0, x0); x < min(120, x1); x++) { float* p = &c.px[(size_t(y) * 120 + x) * 4]; if (p[3] > .9f) for (int j = 0; j < 3; j++) v[j].push_back(p[j] / p[3]); } F3 r; tem = !v[0].empty(); if (tem) for (int j = 0; j < 3; j++) { std::sort(v[j].begin(), v[j].end()); size_t n = v[j].size(); r[j] = n % 2 ? v[j][n / 2] : (v[j][n / 2 - 1] + v[j][n / 2]) / 2; } return r; };
  bool t; double h = ch.h * 120; F3 v = meio(int(60 - ch.wa * 108), int(60 - ch.wa * 62), int(25 + .10 * h), int(25 + .50 * h), t); if (!t) v = {.35, .3, .35}; float l = claro(v); float so = l < .3f ? .035f : 0.f; v = v * (l < .55f ? 1.22f : 1.04f) + F3(so, so, so); F3 u = meio(45, 75, int(25 + .70 * h), int(25 + .90 * h), t); if (!t) u = v; u = claro(u) > .22f ? u * .80f : u * 1.25f + F3(.05, .05, .05); return G[&ch] = {ch.manga.empty() ? hexa(v) : ch.manga, ch.calca.empty() ? hexa(u) : ch.calca};
}
// ------------------------------------------------------------------ montagem
inline void bigode(Canvas& c, const Personagem& ch, const Pose& p) {
  c.save(); c.translate(p.vira * 1.12, .150 + p.sobe * .8); c.scale(ch.bigTam, ch.bigTam * std::sqrt(max(p.rebB, 0.))); vector<double> W; Linha L; if (ch.bigTipo == "escova") { L = {{0, -.005}, {.05, .004}, {.105, .026}}; W = {.052, .058, .030}; } else if (ch.bigTipo == "morsa") { L = {{0, -.02}, {.08, .005}, {.15, .055}, {.17, .100}}; W = {.060, .085, .060, .018}; } else { L = {{0, -.01}, {.07, .012}, {.15, .018}, {.215, -.045}}; W = {.050, .062, .040, .010}; }
  vector<double> G = W; for (auto& w : G) w += .026; for (int v = 0; v < 2; v++) for (double s : {-1., 1.}) { Linha l = L; for (auto& q : l) q.x *= s; traco(c, l, v ? W : G, v ? ch.bigCor : TR); } c.restore();
}
inline void cabeca(Canvas& c, const Personagem& ch, const Pose& p) {
  c.save(); c.rotate(p.ang); if (p.rebC != 1) { c.translate(0, .46); c.scale(2 - p.rebC, p.rebC); c.translate(0, -.46); } Path circ = contorno(p); bool cq = ch.chapeu == "coque"; if (cq) chapeu(c, ch, p);
  c.drawPath(circ, F(gr({-.10, -.12}, .66, {"#FFFDFB", "#FBF7F5", "#E9DEEC"}, {0, .58, 1}))); cabelo(c, ch, p, circ); if (!p.costas && !p.semrosto) { rosto(c, ch, p); if (!ch.bigCor.empty()) bigode(c, ch, p); }
  if (ch.topo) { c.save(); c.clipPath(circ); double tp = ch.topo; Linha q = torto({{-.6, tp + .13}, {-.40, tp + .05}, {-.20, tp - .02}, {0, tp - .045}, {.20, tp - .03}, {.40, tp + .05}, {.6, tp + .14}}, .009, .036, .7, false); q.push_back({.6, -.8}); q.push_back({-.6, -.8}); cheio(c, pol(q), F(ch.cab), .024); c.restore(); }
  c.drawPath(circ, S(ESP)); if (!cq) chapeu(c, ch, p);
  if (!ch.barba.empty() && !p.costas) { double m = p.vira; Tecido b = ch.barbat.size() == 3 ? ch.barbat : Tecido{"#F2F0F2", "#D6D2D6", "#ACA6AE"}; string risco = ch.barbat.size() == 3 ? ch.barbat[2] : "#A29CA6"; cheio(c, cur({{-.44 + m * .2, .10}, {-.30 + m, .13}, {-.10 + m * 1.2, .115}, {m * 1.2, .135}, {.10 + m * 1.2, .115}, {.30 + m, .13}, {.44 + m * .2, .10}, {.40, .42}, {.23, .60}, {m * .6, .69}, {-.23, .60}, {-.40, .42}}, true, 1), F(gl({-.4, 0}, {.4, .5}, em_cores(b))), ESP * .8); for (double x : {-.24, -.12, .0, .12, .24}) c.drawPath(cur({{x, .26 + std::fabs(x) * .2}, {x + .02, .40}, {x - .01, .54 - std::fabs(x) * .3}}), S(.014, risco)); boca(c, p.cara.b, m * 1.1, .225, .9, p.cara.fala); }
  c.restore();
}
/// desenha o personagem inteiro com a cabeca em (x, y); D = tamanho da cabeca
inline void boneco(Canvas& c, const Personagem& ch, const Pose& p, double x = 0, double y = 0, double D = 1) {
  c.save(); c.translate(x, y); c.scale(D); const auto& pn = pano(ch); double h = p.h > 0 ? p.h : ch.h; if (p.tras) p.tras(c); for (auto& g : p.pernas) perna(c, g, pn.second); for (auto& g : p.bracos) if (g.z < 0) membro(c, g, pn.first);
  c.save(); c.translate(p.corpo.x, p.corpo.y); c.rotate(p.corpoAng); Path f = forma(ch.wa, ch.wb, h, ch.sino); c.save(); c.clipPath(f); if (ch.roupa) ch.roupa(c, ch.wa, ch.wb, h, p.giro, p.corpoCostas || p.costas); c.restore(); c.drawPath(f, S(ESP)); c.drawPath(cur({{-ch.wa * .90, .17 * h}, {-ch.wb * .86, .48 * h}, {-ch.wb * .90, .74 * h}}), S(.018, "#FFFFFF", .30)); c.restore();
  if (p.meio) p.meio(c); for (auto& g : p.bracos) if (g.z == 1) membro(c, g, pn.first); cabeca(c, ch, p); for (auto& g : p.bracos) if (g.z == 2) membro(c, g, pn.first); if (p.frente) p.frente(c); c.restore();
}
// ------------------------------------------------------------------ elenco
inline map<string, Personagem>& EL() {
  static map<string, Personagem> M = [] {
    map<string, Personagem> e; auto p = [&](const char* n, const char* cab, const char* cab2, const char* chp, Roupa r, double wa, double wb, double h, double pr, bool sino = false, double cabr = 0) -> Personagem& { Personagem& x = e[n]; x.cab = cab; x.cab2 = cab2; x.chapeu = chp; x.roupa = std::move(r); x.wa = wa; x.wb = wb; x.h = h; x.perna = pr; x.sino = sino; x.cabr = cabr; return x; };
    p("magn", "#CFCACF", "#A09AA4", "cartola", casaca(), .285, .375, 1.0, .12, false, .022); p("func", "#D4D0D4", "#A8A2AC", "quepe", farda(), .300, .390, .90, .11, false, -.045); p("leitor", "#7A512E", "#54361E", "coco2", terno(), .262, .335, 1.0, .11); p("velho1", "#A8A2AA", "#7E7882", "aba", simples({"#9A745A", "#74523E", "#5E4232", "#442E22"}), .245, .33, .93, .11); p("velho2", "#A8683A", "#7E4A26", "plana", simples({"#8AB84E", "#5E9A3A", "#4E8430", "#386222"}, "#4A3A34"), .255, .345, .92, .11);
    p("barba", "#CFCACF", "#A09AA4", "cocom", xadrez(), .255, .345, .93, .11).barba = "#D9D6D8"; p("op", "#8A5C3A", "#5E3C24", "cocom", xadrez(), .255, .345, .93, .11); p("pal", "#A8683A", "#7E4A26", "palheta", simples({"#7C9CC0", "#54749C", "#446088", "#2E4464"}, "", "#8A6A48"), .24, .31, .86, .10); p("verm", "#8A5C3A", "#5E3C24", "coco2", simples({"#D85048", "#B0302E", "#942426", "#6A1818"}), .24, .31, .86, .10); p("roxa", "#8A5C3A", "#5E3C24", "touca", vestido(), .22, .40, 1.28, .10, true); p("xale", "#C9C4CC", "#9A949E", "coque", xale(), .23, .40, 1.36, .10, true); p("ruiva", "#D8702E", "#A04A1A", "palheta2", vestido({"#5C86CC", "#2E5AA6", "#264C8C", "#183362"}, "#F4F0F2"), .22, .38, 1.30, .10, true); p("marrom", "#C89250", "#8E6230", "plana2", simples({"#9A8066", "#745E48", "#5E4C3A", "#443628"}), .235, .30, .84, .10);
    e["espec1"] = e["marrom"].usa("coco").veste(terno()); e["espec2"] = e["roxa"].usa("cartola"); e["marrom2"] = e["marrom"].usa("palheta").cabelo("#8A5C3A", "#5E3C24").veste(terno({"#7A5E48", "#58422F", "#483424", "#332418"})); e["leitor2"] = e["velho1"].usa("palheta").cabelo("#D8D4D8", "#A8A2AC").veste(terno({"#A88A5A", "#86693C", "#6E552E", "#4E3C20"}));
    Roupa azul = unif({"#6C9CF0", "#3468D8", "#2650AE", "#16306E"}, "#F6F0E4", "#8A3A24"), verde = unif({"#6CC878", "#3A9E54", "#2C7E42", "#1A5229"}, "#8A4A2A", "#5A3420");
    p("major", "#8A5A34", "#5E3A1E", "slouch", azul, .300, .395, .98, .13); e["major"] = e["major"].comBigode("#7A4A26", 1.15, "guidao"); p("sold", "#A8683A", "#7E4A26", "slouch", verde, .235, .300, .86, .10); p("sold2", "#4E3A30", "#33241E", "slouch", verde, .250, .320, .92, .11); p("fazend", "#C9B08A", "#94784E", "aba", macacao(), .265, .350, .92, .11); p("dumont", "#3A2A24", "#221814", "panama", terno({"#F2606A", "#D8303E", "#B02232", "#6A1220"}), .225, .285, .90, .10); e["dumont"] = e["dumont"].comBigode("#33241E", .92, "escova"); p("juiz", "#CFCACF", "#A09AA4", "cartola", casaca(), .300, .420, .98, .13); e["juiz"] = e["juiz"].comBigode("#D9D6D8", 1.2, "morsa"); p("juiz2", "#6C6872", "#444048", "coco", terno(), .24, .30, 1.02, .10); e["juiz2"] = e["juiz2"].comBigode("#5E5862", .95, "guidao");
    p("mec", "#94683C", "#5C3E22", "capazul", macacao(), .25, .32, .90, .11); p("vinc", "#2E2428", "#1C1418", "", avental(), .255, .345, 1.02, .11).topo = -.262; e["vinc"] = e["vinc"].comBigode("#2A2024", 1.12, "guidao"); e["vinct"] = e["vinc"].veste(terno({"#FFD868", "#F2B32E", "#C98A18", "#80520C"})).corpo(.255, .335, .98); p("guarda", "#6C6872", "#444048", "quepev", farda({"#F0655A", "#D83A36", "#B82A2C", "#741820"}, "#6E161C", "#F08A78"), .290, .385, .94, .12); e["guarda"] = e["guarda"].comBigode("#6A646E", 1.15, "morsa"); p("encan", "#94683C", "#5C3E22", "capazul", macacao(), .27, .36, .90, .12);
    p("otis", "#5A3E2C", "#38261A", "cartola", casaca_v(), .270, .350, 1.0, .12); e["otis"] = e["otis"].comBarba("#7A5638", {"#A47A52", "#7A5638", "#4E3420"}); p("ajud", "#8A5C3A", "#5E3C24", "cocom", simples({"#4CC8A8", "#1FA383", "#178468", "#0E5442"}, "#3A2A24"), .27, .35, .92, .12); e["ajud"] = e["ajud"].comBigode("#6A4426", 1.1, "escova"); p("moderna", "#5A3424", "#3A2018", "coque", vestido({"#F2A04A", "#DD7A2E", "#BE5E22", "#84380F"}), .22, .34, 1.05, .10, true);
    e["riso1"] = e["juiz2"].veste(terno({"#A06AD8", "#7A44B8", "#5E3296", "#3C1E66"})); e["riso2"] = e["magn"].veste(casaca_v({"#4AA8E8", "#2280C8", "#1A64A2", "#0E3E6A"}, "#F4F0E6")); e["trab1"] = e["marrom"].veste(simples({"#5CB4F0", "#2E8FD8", "#2070B0", "#124672"})); e["trab2"] = e["op"].veste(simples({"#FFDC6A", "#F4BE2C", "#D09A18", "#8A620A"}, "#4A3A24")); e["riso3"] = e["leitor2"].veste(terno({"#6CC86A", "#3E9E48", "#2F7E3A", "#1C5426"})); return e;
  }();
  return M;
}
inline const Personagem& personagem(const string& n) { auto i = EL().find(n); if (i == EL().end()) erro("nao existe o personagem \"" + n + "\" no elenco"); return i->second; }
