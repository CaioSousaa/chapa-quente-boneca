// som.hpp : guerra dos emus. Marcha de fanfarra pequena, 120 batidas por minuto (15 quadros por batida)
#pragma once
#include <som.hpp>   // o motor de som, da pasta cpp/ da skill
namespace audio {
/// patas correndo entre dois quadros
inline void bando(Efeitos& X, double q0, double q1, double g, double pas = 3.3, int sem = 0) { Sorte r(uint64_t(sem) + 900); for (double q = q0; q < q1; q += pas * r.entre(.7, 1.3)) { Som p = passo(int(q * 7) % 50, r.entre(110, 170)); double v = g + r.entre(-4, 1); X(p, q, v, r.entre(-.6, .6), -20); } }
inline void efeitos_emus(Efeitos& X) {
  X.amb(norm(vento(6.5, 1)), 0, 192, -27); X.amb(norm(vento(4.6, 2)), 183, 318, -25); X.amb(cigarra(4.6, 3), 183, 318, -37); X.amb(norm(vento(5., 4)), 486, 640, -28); X.amb(cigarra(6., 5), 309, 486, -39); X.amb(norm(vento(4.3, 6, 180, 520)), 947, 1072, -21); X.amb(cigarra(4.6, 8), 1063, 1199, -38);
  for (int q : {96, 108, 120}) X(baque(.4, 60, q), q, -14, -.3 + (q - 96) / 40.);
  X(grasnido(.4, 115, 1), 148, -8, .2); X(pop(420, 980), 150, -12, .2); X(grasnido(.35, 130, 2), 168, -11, -.3); bando(X, 190, 262, -17, 2.6, 1); X(capim(1.9, 3), 205, -15, .2); X(grasnido(.4, 112, 5), 240, -13, -.4);
  for (int i = 0; i < 7; i++) X(madeira(620 + 40 * (i % 3), .10, i), 268 + i * 4.5, -16, .1);
  X(pop(500, 1300), 258, -13, .35); X(estalo(300, 1000), 326, -18);
  for (auto& k : {pair<int, double>{369, -.45}, {380, .45}}) { X(baque(.5, 50, k.first), k.first, -7, k.second); X(tinido(1700, .5, k.first), k.first, -19, k.second); }
  for (int i = 0; i < 12; i++) X(madeira(240 + 25 * (i % 4), .3, i), 404 + i * 2, -12 + (i % 3), -.6 + .11 * i);
  X(baque(.7, 45, 9), 426, -6); X(brilho_({"G5", "C6", "E6"}), 466, -17, .2); X(aplauso(1.1, 4, 30), 470, -24);
  // tiros
  for (int i = 0, k = 505; k < 566; k += 6, i++) { X(tiro(i), k, -7, -.05); X(tinido(3300 + 200 * (i % 4), .35, i), k + 7, -25, .4); X(baque(.4, 60, i), k + 5, -18, i % 2 ? -.3 : .3); }
  bando(X, 515, 590, -15, 2.2, 4); X(grasnido(.35, 125, 9), 553, -12, .4); X(grasnido(.3, 140, 10), 566, -13, -.4);
  X(estalo(700, 300, .08), 606, -10); X(tinido(1500, .3, 3), 611, -9); X(clique(.12, 700, 6000, .012, 3), 611, -6); X(tinido(1150, .3, 4), 618, -10); X(vapor(1.0, 5, .05, .35), 613, -17); X(assobio_cai(.7, 900, 300), 628, -22);
  // caminhao
  X(brilho_({"E6", "G6", "B6", "E7"}), 680, -14, .1); X(motor(2.0, 18, 1, {12, 22, 26, 20, 14}), 686, -15, -.2); X(freada(.45, 2), 722, -22, -.1); X(baque(.5, 48, 4), 737, -10); X(madeira(300, .3, 2), 742, -12);
  X(motor(6.4, 30, 2, {22, 30, 38, 34, 40, 36, 42, 34}), 764, -15, .05, -24); X(rolar(6.2, 3, 60, 260), 768, -19); bando(X, 770, 952, -14, 2.4, 7);
  for (int q : {803, 862, 893, 924}) { X(roda(q), q, -14, .1); X(madeira(210, .25, q), q + 2, -17); }
  X(pop(500, 1300), 816, -14, .2); X(passa(.8, .4, 300, 1500, .7, 3), 838, -13);
  for (int i = 0, k = 858; k < 936; k += 9, i++) { X(tiro(i + 20), k, -12, .25); X(zunido(.3, 1800, 3800, i), k + 3, -20, .6); }
  // retirada e placar
  for (int i = 0, q = 958; q < 1058; q += 14, i++) X(passo(i, 130), q, -19, i % 2 ? -.2 : .2);
  X(grasnido(.45, 104, 11), 1012, -14, -.4); X(grasnido(.4, 110, 12), 1046, -15, .4);
  X(madeira(260, .3, 6), 1066, -14); X(baque(.5, 55, 7), 1111, -9, -.25); X(viva(1.6, 3), 1113, -17); X(aplauso(1.9, 2), 1114, -20); X(grasnido(.35, 128, 13), 1118, -9, -.25); X(baque(.6, 46, 8), 1151, -9, .25); X(assobio_cai(.6, 760, 300), 1154, -20, .2); X(grasnido(.35, 135, 14), 1157, -10, -.25);
}
inline void som(Mesa& M) {
  M.pancadas = {{156, 5, .4}, {406, 4, .4}, {617, 8, .6}, {1112, 3, .3}}; M.cam = -10; efeitos_emus(M.X);
  auto& m = M.musica(15, 6); typedef pair<const char*, const char*> Ac; const Ac C_{"C3", "E4 G4 C5"}, F_{"F2", "F4 A4 C5"}, G_{"G2", "F4 G4 B4"}, Am{"A2", "E4 A4 C5"};
  auto marcha = [&](double b0, int nb, vector<Ac> CH, double g = 0) {
    for (int i = 0; i < nb; i++) {
      auto& c = CH[size_t(i / 4) % CH.size()]; int r = mid(c.first), k = (r > 47 ? r - 12 : r) + (i % 2 ? 7 : 0); double b = b0 + i; m.toca("sopro", fagote, b, k, .5, como(1, -10 + g, 0, -18)); m.toca("baixo", baixo, b, k, .6, como(.9, -13 + g, 0, -26)); m.ac("dedo", pizz, b + .5, c.second, .3, como(.8, -17 + g, .2)); m.toca("perc", bumbo, b, {}, 0, como(i % 2 ? .55 : .9, -14 + g, 0, -24));
      static const vector<pair<double, double>> a{{0, .8}, {.5, .5}, {.75, .42}}, f{{0, .8}, {.25, .5}, {.5, .6}, {.75, .7}}; for (auto& x : i % 4 != 3 ? a : f) m.toca("perc", caixa_, b + x.first, {}, 0, como(x.second, -18 + g, .12, -18).sem(int(i * 4 + x.first * 4) % 5));
    }
  };
  marcha(0, 9, {C_, G_, C_}); const char* L = "G4:.5! G4:.25 G4:.25 C5:1! E5:.5 C5:.5 G5:1! F5:.5 D5:.5 B4:.5 D5:.5 G4:1 G4:.5 B4:.5 C5:1!"; m.mel("sopro", assobio, 0, L, como(1, -20, .15, -10).de(-1), 1); m.mel("sopro", metal_, 0, L, como(1, -18, -.25, -12));
  { const pair<const char*, double> D[] = {{"E4", .5}, {"D#4", .5}, {"D4", .5}, {"C#4", 1.2}}; for (int i = 0; i < 4; i++) m.toca("sopro", metal_, m.b(158) + i * .5, D[i].first, D[i].second, como(.9, -14, .2, -10)); }
  // invasao do trigo
  double b = m.bi(189); { const char* N[] = {"A2", "A2", "C3", "A2", "D3", "A2", "D#3", "E3"}; for (int i = 0; i < 16; i++) { m.toca("cordas", arco, b + i * .5, N[i % 8], .3, como(.7 + .02 * i, -12, -.2).corte(1500).at(.012).so(.05)); if (i % 4 == 0) m.toca("perc", timpano, b + i * .5, "A1", 1.2, .8, -12); } }
  m.mel("sopro", fagote, b, "A3:1 C4:.5 D#4:.5 E4:1.5 D#4:.5 D4:.5 C4:.5 B3:1 G#3:1 B3:.5 E3:.5", como(1, -12));
  // o major chega
  b = m.bi(312); marcha(b, 11, {C_, F_, G_}); m.mel("sopro", metal_, b, "C5:.75! C5:.25 E5:.5 G5:1! E5:.5 C5:1 A4:.5 C5:.5 F5:1! E5:.5 D5:.5 C5:1 B4:.5! B4:.25 B4:.25 D5:.5 G5:1.5!", como(1, -14, .2, -11)); m.prato(404, 1.8, .04, -18);
  b = m.bi(446); m.ac("sopro", metal_, b, "C4 E4 G4 C5", .4, como(1, -15)); m.mel("cel", celesta, b + .5, "G5:.5 E5:.5 G5:.5 C6:1", como(1, -15, .2));
  // batalha
  b = m.bi(488); { const char* N[] = {"A2", "C3", "A2", "D#3", "A2", "E3", "D#3", "C3"}; for (int i = 0; i < 17; i++) { m.toca("cordas", arco, b + i * .5, N[i % 8], .27, como(.8 + .02 * i, -11, -.2).corte(2200).at(.01).so(.05)); m.toca("perc", caixa_, b + i * .5, {}, 0, como(.5 + .02 * i, -17).sem(i % 5)); if (i % 4 == 0) m.toca("perc", timpano, b + i * .5, "A1", 1., 1., -11); } }
  m.mel("sopro", metal_, b, "A3+E4:1! -:.5 A3+D#4:.5! -:1 C4+E4:.5 D4+F4:.5 D#4+F#4:1! -:.5 E4+G#4:1.5!", como(1, -14, 0, -11)); m.mudo.push_back({612, 640}); m.mel("sopro", fagote, m.b(626), "E3:.4 D#3:.4 D3:.8", como(1, -11));
  // a ideia do caminhao
  b = m.bi(648); m.mel("dedo", pizz, b, "C4:.5 E4:.5 G4:.5 E4:.5 C#4:.5 E4:.5 A4:.5 E4:.5 D4:.5 F4:.5 A4:.5 F4:.5 G4:.5 B4:.5 D5:.5 F5:.5", como(1, -9, .15)); { const char* N[] = {"C3", "C3", "A2", "A2", "D3", "D3", "G2", "G2"}; for (int i = 0; i < 8; i++) { m.toca("perc", ganza, b + i + .5, {}, 0, como(1, -21).sem(i % 4)); m.toca("baixo", baixo, b + i, N[i], .6, .9, -11); } } m.rufo(708, 762, -17);
  // galope
  b = m.bi(768); { const Ac W[] = {C_, C_, F_, G_, C_, C_, Am, Am, F_, F_, G_, G_}; for (int i = 0; i < 12; i++) { int r = mid(W[i].first); m.toca("baixo", baixo, b + i, r < 48 ? r : r - 12, .5, 1.1, -9); m.ac("dedo", banjo, b + i + .5, W[i].second, .3, como(.9, -14, -.25)); const double F[] = {1, .4, .7, .6}; for (int k = 0; k < 4; k++) m.toca("perc", vassoura, b + i + k * .25, {}, 0, como(F[k], -14, .2).sem(k)); m.toca("perc", caixa_, b + i + .5, {}, 0, como(.9, -16).sem(i % 5)); m.toca("perc", bumbo, b + i, {}, 0, .9, -12); } }
  m.mel("sopro", assobio, b, "G5:.25! G5:.25 G5:.5 C6:.5! B5:.25 A5:.25 G5:.5 E5:.5 A5:.25 A5:.25 A5:.5 B5:.5! A5:.25 B5:.25 C6:.5! G5:.25 E5:.25 G5:.5 E5:.5 A5:.5 C6:.5 A5:.5 E5:.5 F5:.25 A5:.25 C6:.5 A5:.5 F5:.5 G5:.25 A5:.25 B5:.25 C6:.25 D6:1!", como(1, -18, .15, -12));
  { string z; auto rep = [&](const char* t, int k) { while (k--) z += t; }; rep("C5:.25 E5:.25 G5:.25 E5:.25 ", 4); rep("A4:.25 C5:.25 E5:.25 C5:.25 ", 4); rep("F4:.25 A4:.25 C5:.25 A4:.25 ", 2); rep("G4:.25 B4:.25 D5:.25 F5:.25 ", 2); m.mel("dedo", banjo, b, z, como(1, -15, -.35)); }
  // retirada
  b = m.b(951); m.mel("sopro", metal_, b, "G4:.75 G4:.25 C5:2! G4:.75 C5:.25 E5:2 C5:.5 E5:.5 G5:1", como(1, -15, 0, -6)); m.ac("cordas", arco, b, "C3 G3 E4", 4, como(.8, -15, 0, -7).corte(1500).at(.5).so(.7)); m.ac("cordas", arco, b + 4, "A2 E3 C4", 4, como(.8, -15, 0, -7).corte(1500).at(.4).so(.8));
  // placar
  b = m.b(1067); m.rufo(1067, 1110, -17); m.mel("dedo", pizz, b, "G3:.5 G3:.5 A3:.5 B3:.5 C4:.5", como(1, -10));
  b = m.b(1111); m.ac("sopro", metal_, b, "C4 E4 G4 C5 E5", .5, como(1.2, -14)); m.prato(1111, 1.6, .01, -15); marcha(b, 5, {C_, G_}, 1); m.mel("sopro", metal_, b + .5, "G4:.25 G4:.25 C5:.5! E5:.5 G5:.67! -:.01", como(1, -13, .2)); m.mel("sopro", assobio, b + 3, "G5:.5 A5:.25 B5:.25 C6:.5 G5:.5", como(1, -18));
  b = m.b(1171); m.ac("sopro", metal_, b, "C3 G3 C4 E4 G4 C5", .3, como(1, -13)); m.ac("sopro", metal_, b + .75, "C3 G3 C4 E4 G4 C5", 1.1, como(1.2, -12, 0, -9)); m.toca("perc", timpano, b + .75, "C3", 1.5, 1.2, -7); m.toca("perc", bumbo, b + .75, {}, 0, 1.2, -7); m.prato(1182, .6, .01, -15);
}
}  // namespace audio
