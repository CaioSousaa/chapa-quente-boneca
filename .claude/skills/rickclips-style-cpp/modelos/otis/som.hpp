// som.hpp : Otis. Ragtime de feira que vira suspense, 112,5 batidas por minuto (16 quadros por batida)
#pragma once
#include <som.hpp>   // o motor de som, da pasta cpp/ da skill
namespace audio {
inline Som range_(double d, double sem = 0) { return gemido(d, 150, 1.2, sem, .5); }              // madeira que range
inline void efeitos_otis(Efeitos& X) {
  // ambiente: feira, armazem, loja, vento no alto
  X.amb(gente_(4.6, 24, 1), 0, 134, -29); X.amb(norm(vento(6.5, 2)), 126, 320, -33); X.amb(gente_(4.4, 24, 3), 421, 552, -28); X.amb(gente_(3.3, 24, 4), 543, 645, -30); X.amb(gente_(4.3, 20, 5), 867, 996, -29); X.amb(norm(vento(3, 6)), 987, 1072, -24);
  // abertura
  X(clique(.08, 1800, 7000, .006, 1), 20, -20); X(zunido(.3, 900, 2200), 52, -15, .3); X(range_(.7, 1), 60, -20, .2); X(espanto(.9, 2), 97, -15); X(pop(500, 1300), 99, -15);
  // 1854: a corda que arrebenta
  X(range_(1.2, 3), 150, -19); X(range_(1.0, 4), 205, -17); for (int i = 0; i < 5; i++) X(passo(i, 200), 158 + i * 8, -21, -.4); X(fibra(.35, 1), 234, -8); X(fibra(.4, 2), 248, -6); for (int i = 0; i < 4; i++) X(tinido(1300 + 90 * i, .12, i), 240 + i * 7, -24);
  X(corta_(3), 266, -6); X(assobio_cai(.68, 1500, 300), 267, -13); X(espanto(.8, 6), 267, -17); X(explode(1.5, 2), 286, -4); X(baque(.9, 40, 3), 286, -2); X(crepita(.9, 70, 4, .25, 400, 5000), 288, -12); for (int i = 0; i < 8; i++) X(madeira(230 + 50 * (i % 4), .3, i), 289 + i * 3, -13, -.6 + .17 * i);
  // oficina: a planta e os risos
  for (int i = 0; i < 8; i++) X(clique(.16, 2500, 9000, .03, i), 318 + i * 5, -23, -.2); X(brilho_({"G5", "B5", "E6"}), 358, -14); for (int i = 0; i < 7; i++) X(passo(i, 200), 342 + i * 5, -19, .7 - .08 * i); for (int i = 0; i < 3; i++) X(risada(1.25, i, 150 + 45 * i, .165), 380 + i * 4, -12 - i, .2 + .2 * i); X(assobio_cai(.7, 600, 250), 388, -24, -.3);
  // palco: martelo, passos, subida
  { int i = 0; for (int k : {432, 444, 456, 468}) { X(madeira(420 + 30 * (i % 2), .35, i), k, -7, -.3); X(tinido(1900, .2, i), k, -16, -.3); i++; } }
  X(baque(.4, 60, 1), 464, -13, .3); X(aplauso(1.3, 3, 70), 482, -22); for (int i = 0; i < 5; i++) X(passo(i, 170), 480 + i * 6, -17, -.4 + .09 * i);
  X(range_(1.6, 5), 512, -15); for (int i = 0; i < 16; i++) X(tinido(1150, .10, i), 512 + i * 5, -20, .2); X(espanto(.8, 8), 528, -18);
  // "corta!"
  X(range_(.8, 6), 590, -19); X(zunido(.2, 900, 2200), 609, -15); X(espanto(.7, 9), 622, -19); X(passa(.45, .32, 400, 2600, .6, 3), 633, -9, .2); X(corta_(5), 645, -1, .05); X(baque(.6, 55, 5), 645, -5);
  X(assobio_cai(.18, 1600, 700), 667, -10); X(tinido(900, .7, 3), 672, -4); X(bigorna(1.2, 430, 4), 672, -9); X(baque(.8, 42, 6), 672, -3); X(espanto(1.2, 11, 34), 672, -9); X(range_(.6, 8), 676, -17); X(pop(500, 1300), 686, -14); for (int i = 0; i < 4; i++) X(clique(.05, 2500, 8000, .004, i), 688 + i * 3, -24);
  X(tinido(1500, .6, 8), 713, -5, .2); X(bigorna(1., 560, 2), 713, -10, .2); X(passa(.35, .2, 400, 2200, .6, 7), 705, -14);
  // a mola e os ganchos
  X(range_(1.0, 9), 735, -20); X(corta_(8), 766, -7); X(boing(.7, 120, 16), 788, -9); X(gemido(.35, 260, 1.5, 11), 787, -16); for (int l : {-1, 1}) X(tinido(1500, .5, 12 + l), 792, -13, l * .5); for (int l : {-1, 1}) X(tinido(1250, .7, 14 + l), 814, -6, l * .5); X(baque(.6, 50, 9), 814, -7); X(brilho_({"E6", "B6", "E7"}), 849, -18, .3);
  // loja de 1857
  X(sino(79, 1.4), 884, -13); X(range_(3.2, 12), 884, -20); X(motor(3.3, 9, 3), 884, -27); for (int q : {917, 950, 982}) X(sino(84, 1.), q, -19, .2); X(viva(1.6, 7), 926, -21); X(viva(1.2, 8), 966, -20);
  // cidade que cresce
  { Sorte r(3); for (int i = 0; i < 15; i++) { double f = 48 + r.entre(0, 20), g = -13 + r.entre(-4, 1); X(baque(.45, f, i), 990 + i * 2.6, g, r.entre(-.7, .7)); } } X(rolar(1.4, 4, 40, 180), 990, -14); X(espanto(1.0, 14), 994, -20); X(passa(1.7, 1.0, 280, 1600, .7, 9), 1018, -13); X(brilho_({"G5", "C6", "E6", "G6"}), 1044, -16);
  // elevador de hoje
  X(sino(88, 1.2), 1066, -17, .3); X(norm(helice(4.0, 5, 7)), 1066, -33); X(pop(260, 1100), 1094, -7, .25); X(vapor(.6, 9), 1094, -14, .25); X(pop(600, 1500), 1097, -15, -.3); X(clique(.08, 1800, 7000, .006, 2), 1114, -17, .3); X(clique(.09, 900, 6500, .010, 5), 1155, -3); X(aplauso(.12, 1, 40), 1155, -20); X(brilho_({"C6", "E6", "G6", "C7"}), 1156, -14); X(tinido(3800, .4, 9), 1186, -16, .3);
}
inline void som(Mesa& M) {
  M.pancadas = {{287, 6, .6}, {645, 4, .4}, {672, 6, .5}, {713, 3, .3}, {814, 3, .3}}; M.cam = -10; efeitos_otis(M.X);
  auto& m = M.musica(16, 5); typedef pair<const char*, const char*> Ac; const Ac C1{"C2", "E4 G4 C5"}, C2{"G2", "E4 G4 C5"}, G1{"G2", "F4 G4 B4"}, G2_{"D2", "F4 G4 B4"}, A7{"A2", "E4 G4 C#5"}, D7{"D2", "F#4 A4 C5"}, F1{"F2", "F4 A4 C5"}, Cg{"G2", "E4 G4 C5"};
  auto rag = [&](double b0, vector<Ac> CH, double g = 0, bool ap = true) { for (size_t i = 0; i < CH.size(); i++) { double b = b0 + i; m.toca("dedo", piano, b, CH[i].first, .5, como(1, -9 + g, -.2, -17)); m.toca("baixo", baixo, b, CH[i].first, .7, .8, -13 + g); m.ac("dedo", piano, b + .5, CH[i].second, .3, como(.8, -16 + g, -.1)); if (ap) { m.toca("perc", vassoura, b + .5, {}, 0, como(.7, -18 + g, .2).sem(int(i % 4))); m.toca("perc", bumbo, b, {}, 0, .5, -17 + g); } } };
  rag(0, {C1, C2, A7, A7, D7, G1, C1, C2}); m.mel("dedo", piano, 0, "E5:.25 G5:.5! E5:.25 C6:.5 G5:.5 A5:.25 G5:.5! E5:.25 C#5:.5 E5:.5 F#5:.25 A5:.5! C6:.25 B5:.25 A5:.25 G5:.5 E5:1! C5:.5 G4:.5", como(1, -12, .15)); m.prato(97, 1.6, .6, -20);
  // 1854: descida em meios tons
  double b = m.bi(138); { const char* L[] = {"A2", "E3", "G#2", "E3", "G2", "E3", "F#2", "D#3"}; const char* A[] = {"C4 E4", "B3 E4", "A#3 E4", "A3 D#4"}; for (int i = 0; i < 8; i++) { m.toca("sopro", fagote, b + i * .94, L[i], .45, como(.9, -9, -.1)); m.ac("dedo", pizz, b + i * .94 + .5, A[i / 2], .3, como(.8, -13, .2)); } }
  m.mel("sopro", assobio, b, "E5:1.5 C5:.5 B4:1.5 G#4:.5 A#4:1.5 E5:.5", como(1, -22, 0, -8)); m.ac("cordas", arco, m.b(222), "A3 D#4 F#4", 2.75, como(.9, -15).trem(12).at(1.4).so(.03).corte(3200)); for (int i = 0; i < 8; i++) m.toca("perc", timpano, m.b(224) + i * .33, "A1", .6, .4 + .07 * i, -11); m.mudo.push_back({266, 286});
  b = m.b(287); m.toca("perc", timpano, b, "E2", 1.8, 1.2, -6); m.ac("sopro", metal_, b, "E2 B2 F3 A#3", .9, como(1.1, -11));
  // oficina
  b = m.bi(321); m.mel("cel", celesta, b, "E5:.5 G5:.5 B5:.5 C6:.5 B5:.5 E6:1", como(1, -15, .2)); rag(b, {C1, C2, F1, G1}, -3, false); m.mel("dedo", pizz, b, "C4:.5 E4:.5 G4:.5 E4:.5 A4:.5 C5:.5 B4:.5 G4:.5", como(1, -10));
  { const pair<const char*, double> L[] = {{"E4", .7}, {"D#4", .7}, {"D4", .7}, {"C#4", 1.6}}; for (int i = 0; i < 4; i++) m.toca("sopro", metal_, m.b(384) + i * .72, L[i].first, L[i].second, como(.9, -14, .2, -10)); }
  // palco na feira
  b = m.bi(430); rag(b, {C1, C2, F1, Cg, C1, A7, D7}, 1); m.mel("dedo", piano, b, "C5:.25 E5:.25 G5:.5! A5:.25 G5:.5 E5:.25 F5:.25 A5:.25 C6:.5! A5:.25 G5:.75 E5:.25 G5:.5! C6:.25 E6:.5 C#6:.5 A5:.25 F#5:.25 A5:.25 C6:.25", como(1, -11, .15)); for (int i = 0; i < 7; i++) m.toca("perc", caixa_, b + i + .5, {}, 0, como(.7, -18).sem(i % 5)); m.mel("sopro", metal_, b + 4, "G4:.5! C5:.5 C#5:.5 E5:.5 D5:1", como(1, -16, .25));
  // suspense ate o corte
  b = m.b(543); { const char* L[] = {"A2", "A2", "A#2", "A2", "B2", "A2", "C3", "B2"}; for (int i = 0; i < 8; i++) m.toca("cordas", arco, b + i * .5, L[i], .3, como(.6 + .04 * i, -10).corte(1500 + 90 * i).at(.012).so(.05)); }
  m.ac("cordas", arco, b, "E4 A4", 2.1, como(.7, -20).trem(10).at(.6).so(.2)); m.ac("cordas", arco, m.b(577), "F4 B4 E5", 2.0, como(.8, -18).trem(12).at(.5).so(.06).corte(3400)); for (int i = 0; i < 4; i++) m.toca("perc", timpano, b + i, "A1", 1., .5 + .12 * i, -11); m.mudo.push_back({609, 634}); m.rufo(630, 644, -13, 1.6); m.mudo.push_back({645, 668});
  b = m.b(672); m.ac("sopro", metal_, b, "A1 A2 D#3 G3 C4", .8, como(1.2, -9)); m.toca("perc", timpano, b, "A1", 1.6, 1.2, -6); m.mudo.push_back({680, 686}); m.mel("dedo", pizz, m.b(687), "E4:.4 G4:.4 C5:.5!", como(1, -8)); m.ac("sopro", metal_, m.b(713), "C3 G3 C4 E4 G4", .9, como(1.2, -10, 0, -8)); m.prato(713, 1.2, .01, -15);
  // como funciona: mecanismo, relogio
  b = m.bi(738); { const char* L[] = {"C4", "G4", "E4", "G4", "D4", "A4", "F4", "A4", "E4", "B4", "G4", "B4", "F4", "C5", "A4", "D5"}; const char* G[] = {"C3", "G2", "D3", "A2", "E3", "B2", "F3", "G2"}; for (int i = 0; i < 16; i++) { m.toca("dedo", pizz, b + i * .5, L[i], .35, como(.85, -9, .15)); if (i % 2) continue; m.toca("perc", bloco, b + i * .5, {}, 0, como(.8, -18, .35).hz(i % 4 ? 1400 : 1100)); m.toca("sopro", fagote, b + i * .5, G[i / 2], .4, como(.8, -11, -.15)); } }
  m.ac("cordas", arco, m.b(787), "E3 B3 G4", 1.7, como(.8, -16).at(.02).so(.3)); m.ac("cordas", arco, m.b(814), "F3 C4 A4", 3.2, como(.9, -15).at(.04).so(.5)); m.mel("cel", celesta, m.b(848), "G5:.33 B5:.33 D6:.33", como(1, -16));
  // loja
  b = m.bi(872); rag(b, {C1, C2, F1, F1, G1, G2_, C1, A7}, 1); m.mel("dedo", piano, b, "G5:.25 E5:.25 G5:.5! C6:.5 G5:.5 A5:.25 F5:.25 A5:.5! C6:.5 A5:.5 B5:.25 G5:.25 B5:.5! D6:.5 B5:.5 C6:.5! E6:.5 C#6:.5 A5:.5", como(1, -11, .15)); m.mel("sopro", assobio, b + 2, "C6:1 A5:1 B5:1 G5:1 E6:1.5 C#6:.5", como(1, -21, 0, -9).de(-1)); for (int i = 0; i < 8; i++) m.toca("perc", caixa_, b + i + .5, {}, 0, como(.7, -18).sem(i % 5));
  // cidade
  b = m.b(995); { const pair<const char*, double> L[] = {{"D3 A3 F#4 A4 D5", 1.5}, {"G2 D3 B3 F4 G4", 1.5}, {"C3 G3 E4 G4 C5", 2.}}; for (int i = 0; i < 3; i++) { m.ac("sopro", metal_, b + i * 1.5, L[i].first, L[i].second, como(1, -14, 0, -7)); m.ac("cordas", arco, b + i * 1.5, L[i].first, L[i].second + .2, como(1, -15, 0, -7).corte(2900).at(.06).so(.3)); m.toca("perc", timpano, b + i * 1.5, string(L[i].first, 2), 1.3, 1., -9); } }
  m.mel("sopro", metal_, b, "A4:.5 D5:.5 F#5:.5! G5:.75! F5:.75 E5:1.8!", como(1, -13, .2)); m.prato(992, 2.2, 1.6, -17); m.prato(1043, 1.4, .01, -18);
  // hoje, e o fecho
  b = m.bi(1068); m.mel("cel", celesta, b, "E5:.5 G5:.5 C6:.5", como(1, -17, .2)); m.ac("cordas", arco, b, "C3 G3 E4", 1.6, como(.6, -19).at(.2).so(.2)); b = m.b(1096); rag(b, {C1, C2, F1, G1}, 0); m.mel("dedo", piano, b, "E5:.25 G5:.5! E5:.25 C6:.5 G5:.5 A5:.25 C6:.5! A5:.25 B5:.5 D6:.25 B5:.25", como(1, -12, .15)); b += 4;
  m.ac("dedo", piano, b, "C2 C3 E4 G4 C5 E5", .4, como(1.2, -12)); m.toca("perc", bumbo, b, {}, 0, 1., -10); m.mel("dedo", piano, b + .5, "G4:.25 A4:.25 B4:.25 C5:.25", como(1, -13), 1); m.ac("dedo", piano, b + 1.6, "C2 G2 C3 E4 G4 C5", 1., como(1.2, -11)); m.ac("sopro", metal_, b + 1.6, "C3 G3 C4 E4", 1., como(1, -13)); m.toca("perc", timpano, b + 1.6, "C3", 1.2, 1.1, -7); m.prato(int(5 + 16 * (b + 1.6)), .5, .01, -17);
}
}  // namespace audio
