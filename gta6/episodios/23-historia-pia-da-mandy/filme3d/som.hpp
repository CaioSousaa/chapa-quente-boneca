// som.hpp : trilha de desenho animado por codigo. Pizzicato malandro, banjo na corrida, suspense no mural, silencio antes do dedo.
#pragma once
#include <som.hpp>
namespace audio {
inline void som(Mesa& M) {
  const int a = 620, b = 888, z = 1218;   // quanto as cenas H, I e J andaram em relacao a versao de 26 s
  M.pancadas = {{92, 4, .4}, {410, 4, .4}, {549, 4, .3}, {683, 4, .4}, {905, 4, .4}, {1083, 6, .5}, {531 + a, 12, .8}, {576 + a, 5, .5}, {1312, 9, .6}, {1462, 7, .5}, {639 + b, 4, .4}, {1586, 6, .5}, {1635, 6, .4}, {1719, 4, .4}, {1782, 4, .4}, {1842, 6, 1.0}}; M.cam = -13; auto& X = M.X;
  auto corre = [&](int q0, int q1, double v) { for (int q = q0, i = 0; q < q1; q += 3, i++) X(passo(i + q0, 165 + 25 * (i % 4)), q, v, i % 2 ? -.4 : .4); };
  X.amb(norm(vento(4.5, 1)), 0, 133, -28); X.amb(norm(vento(3, 3)), 124, 205, -30); X.amb(norm(vento(6, 6)), 1381, 1559, -29); X.amb(norm(vento(11, 7)), 1550, 1889, -29);
  X(boing(.5, 260, 14), 16, -13, -.2); for (int i = 0; i < 4; i++) X(pop(500 + 90 * i, 1200), 20 + 7 * i, -21, -.3);
  corre(64, 132, -17); X(baque(.5, 55, 2), 92, -10); X(viva(1.3, 3, 14), 92, -19);
  for (int q = 126, i = 0; q < 146; q += 7, i++) X(passo(i + 9, 200), q, -20, -.4); X(papel(.3, 4), 150, -17, -.2); X(moeda(.7), 165, -18, -.2); X(boing(.4, 320, 14), 180, -17, -.2);
  X.amb(norm(pf(branco(2.9, 8), 900, 7000)), 196, 280, -27); X(baque(.35, 60, 5), 244, -15, .2);
  for (int i = 0; i < 3; i++) X(pop(380 + 90 * i, 900), 279 + 8 * i, -19, -.3 + .3 * i); X(tinido(1800, .4), 301, -20, .1);
  for (int k = 0; k < 7; k++) X(tinido(1500 + 260 * (k % 3), .25, k), 348 + 8 * k, -17, k % 2 ? .1 : -.1); X(brilho_(), 411, -12, .1); X(baque(.35, 65, 6), 418, -15); X(pop(420, 900), 468, -22);
  // K: pia errada, gala, manual, piscina, mural
  for (int k = 0; k < 5; k++) X(boing(.25, 150 + 20 * (k % 2), 10), 504 + 16 * k, -18, -.2); X(baque(.5, 58, 21), 549, -13); X(pop(500, 1500), 574, -14, -.2);
  for (int q = 636, i = 0; q < 652; q += 5, i++) X(passo(i + 40, 240), q, -19, .5); for (int q = 658, i = 0; q < 680; q += 6, i++) X(madeira(900, .12, i), q, -19, .5 - i * .08); X(brilho_({"C6", "E6", "G6", "C7", "E7", "G7"}, .05, 1.6), 681, -10, .3); X(viva(1.4, 9, 16), 684, -21); for (int f : {684, 692, 703}) X(estalo(1200, 3800, .06), f, -18, f % 2 ? -.5 : .5);
  X(papel(.35, 11), 746, -18); X(boing(.3, 420, 16), 767, -22, -.2); X(papel(.30, 12), 806, -17); X(papel(.30, 13), 822, -17);
  X(fibra(.35, 5), 839, -15, -.1); X(fibra(.35, 6), 870, -14, .1); X.amb(norm(pf(branco(3.6, 18), 700, 6500)), 850, 952, -20); X(baque(.7, 48, 22), 902, -10); X(norm(pf(branco(.9, 19), 300, 3500).cada([](double t) { return std::exp(-t / .25); })), 922, -12); for (int i = 0; i < 4; i++) X(grasnido(.14, 420 + 60 * i, i), 926 + 6 * i, -22, -.4 + .25 * i);
  for (int q : {971, 994, 1022}) { X(baque(.3, 80, q), q, -14); X(papel(.2, q), q, -17); } X(pop(500, 1300), 1056, -18, .2); X(pancada(120, 1.3), 1083, -11);
  // H: o dedo
  X(fibra(.3, 2), 507 + a, -14, -.1); X(baque(.6, 50, 7), 516 + a, -9); X(tinido(900, .5), 516 + a, -15); X(pop(500, 1600), 540 + a, -8); X(zunido(.8, 500, 1900), 541 + a, -15); X(pancada(150, 1.2), 576 + a, -10); X(baque(.7, 44, 9), 576 + a, -8);
  // L: arranca, conta os dedos, porta-malas
  X(zunido(.22, 700, 2600), 1226, -13); X(pop(400, 1500), 1232, -11); X(boing(.4, 330, 15), 1291, -16, .2); X(baque(.4, 70, 23), 1312, -13); for (int i = 0; i < 5; i++) X(pop(420 + 80 * i, 900 + 90 * i), 1340 + 5 * i, -17, .3);
  X(madeira(180, .3, 3), 1388, -14); X(pop(400, 1000), 1425, -13, -.3); X(pop(480, 1150), 1439, -13); X(tinido(2400, 1.1), 1462, -11, .3); X(pancada(110, 1.3), 1463, -11);
  corre(602 + b, 668 + b, -16); X(espanto(1.6, 5, 20), 612 + b, -16);
  // M: casamento, nao, charuto, trofeu
  X(brilho_(), 1574, -14, .2); X(viva(1.0, 13, 16), 1586, -18); X(baque(.45, 60, 24), 1587, -12); X(pancada(170, .9), 1635, -12); for (int q = 1643, i = 0; q < 1662; q += 5, i++) X(passo(i + 60, 220), q, -16, -.5 + i * .1); X(baque(.4, 62, 25), 1661, -13);
  X(ronco(.6, 3), 1690, -19, .2); X(zunido(1.0, 1500, 500), 1719, -14); X(baque(.6, 50, 26), 1755, -9); X(madeira(260, .3, 5), 1756, -13); for (int i = 0; i < 3; i++) X(madeira(520 + 70 * i, .12, i), 1760 + 4 * i, -20);
  X(aplauso(2.6, 4), 1782, -25); X(viva(1.6, 15, 24), 1819, -26); X(sino(84, .9), 1840, -30);
  // J: final
  X(pop(500, 1000), 662 + z, -18); X(baque(.4, 60, 11), 735 + z, -15); X(brilho_(), 727 + z, -13, .2); X(boing(.5, 240, 13), 752 + z, -17, .2);
  auto& m = M.musica(14, 0); const char* B[] = {"C3", "A2", "D3", "G2"}; const char* A[] = {"E4 G4 C5", "E4 A4 C5", "F4 A4 D5", "F4 G4 B4"}; const char* L[] = {"G4", "E4", "G4", "A4", "C5", "A4", "E4", "G4", "F4", "A4", "D5", "A4", "B4", "G4", "D4", "F4"}; const char* Bs[] = {"A2", "A2", "F2", "E2"}; const char* As[] = {"A3 C4 E4", "A3 C4 E4", "A3 C4 F4", "G3 B3 E4"};
  for (int i = 0; i < 142; i++) {
    double q = i * 14; if ((q > 1144 && q < 1194) || (q > 1306 && q < 1334)) continue; int c = (i / 4) % 4; const bool rapido = (q > 60 && q < 126) || (q > 846 && q < 940) || (q > 1486 && q < 1552), gala = q > 676 && q < 742, sombra = (q > 942 && q < 1114) || (q > 1384 && q < 1486), festa = q > 1778 && q < 1878;
    if (sombra) { m.toca("baixo", baixo, i, Bs[c], .8, .9, -12); if (i % 4 == 0) m.ac("cordas", arco, i, As[c], 3.8, como(.5, -18, 0, -8).corte(1300).at(.3).so(.5)); m.ac("dedo", pizz, i + .5, As[c], .3, como(.7, -17, .2)); continue; }
    m.toca("baixo", baixo, i, B[c], .6, .9, -13); m.ac("dedo", pizz, i + .5, A[c], .3, como(.8, -16, .2)); m.toca("perc", bumbo, i, {}, 0, i % 2 ? .5 : .8, -17);
    if (rapido) for (int k = 0; k < 4; k++) m.toca("sopro", banjo, i + k * .25, L[(i * 3 + k * 5) % 16], .25, como(.8, -17, -.2)); else if (gala || festa) { if (i % 2 == 0) m.ac("cordas", arco, i, A[c], 1.9, como(.8, -15, 0, -8).corte(2600).at(.12).so(.4)); m.toca("cel", celesta, i, L[(i * 5) % 16], .9, como(.8, -15, -.2, -8)); } else if (i % 8 != 7) m.toca("cel", pizz, i + (i % 3 == 2 ? .25 : 0), L[i % 16], .4, como(.7, -17, -.25, -10));
  }
}
}  // namespace audio
