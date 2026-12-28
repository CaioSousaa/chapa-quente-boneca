// som.hpp : trilha de desenho animado por codigo. Pizzicato malandro, banjo na corrida, silencio antes do dedo.
#pragma once
#include <som.hpp>
namespace audio {
inline void som(Mesa& M) {
  M.pancadas = {{92, 4, .4}, {410, 4, .4}, {531, 12, .8}, {576, 5, .5}, {639, 4, .4}}; M.cam = -13; auto& X = M.X;
  X.amb(norm(vento(4.5, 1)), 0, 133, -28); X.amb(norm(vento(3, 3)), 124, 205, -30);
  X(boing(.5, 260, 14), 16, -13, -.2); for (int i = 0; i < 4; i++) X(pop(500 + 90 * i, 1200), 20 + 7 * i, -21, -.3);
  for (int q = 64, i = 0; q < 132; q += 3, i++) X(passo(i, 170 + 25 * (i % 4)), q, -17, -.6 + .02 * i); X(baque(.5, 55, 2), 92, -10); X(viva(1.3, 3, 14), 92, -19);
  for (int q = 126, i = 0; q < 146; q += 7, i++) X(passo(i + 9, 200), q, -20, -.4); X(papel(.3, 4), 150, -17, -.2); X(moeda(.7), 165, -18, -.2); X(boing(.4, 320, 14), 180, -17, -.2);
  X.amb(norm(pf(branco(2.9, 8), 900, 7000)), 196, 280, -27); X(baque(.35, 60, 5), 244, -15, .2);
  for (int i = 0; i < 3; i++) X(pop(380 + 90 * i, 900), 279 + 8 * i, -19, -.3 + .3 * i); X(tinido(1800, .4), 301, -20, .1);
  for (int k = 0; k < 7; k++) X(tinido(1500 + 260 * (k % 3), .25, k), 348 + 8 * k, -17, k % 2 ? .1 : -.1); X(brilho_(), 411, -12, .1); X(baque(.35, 65, 6), 418, -15);
  X(pop(420, 900), 468, -22); X(fibra(.3, 2), 507, -14, -.1); X(baque(.6, 50, 7), 516, -9); X(tinido(900, .5), 516, -15);
  X(pop(500, 1600), 540, -8); X(zunido(.8, 500, 1900), 541, -15); X(pancada(150, 1.2), 576, -10); X(baque(.7, 44, 9), 576, -8);
  for (int q = 602, i = 0; q < 668; q += 3, i++) X(passo(i + 30, 160 + 25 * (i % 4)), q, -16, i % 2 ? -.4 : .4); X(espanto(1.6, 5, 20), 612, -16);
  X(pop(500, 1000), 662, -18); X(baque(.4, 60, 11), 735, -15); X(brilho_(), 727, -13, .2); X(boing(.5, 240, 13), 752, -17, .2);
  auto& m = M.musica(14, 0); const char* B[] = {"C3", "A2", "D3", "G2"}; const char* A[] = {"E4 G4 C5", "E4 A4 C5", "F4 A4 D5", "F4 G4 B4"}; const char* L[] = {"G4", "E4", "G4", "A4", "C5", "A4", "E4", "G4", "F4", "A4", "D5", "A4", "B4", "G4", "D4", "F4"};
  for (int i = 0; i < 55; i++) { double q = i * 14; if (q > 524 && q < 574) continue; int c = (i / 4) % 4; bool corre = (q > 60 && q < 126) || (q > 598 && q < 664); m.toca("baixo", baixo, i, B[c], .6, .9, -13); m.ac("dedo", pizz, i + .5, A[c], .3, como(.8, -16, .2)); m.toca("perc", bumbo, i, {}, 0, i % 2 ? .5 : .8, -17); if (corre) for (int k = 0; k < 4; k++) m.toca("sopro", banjo, i + k * .25, L[(i * 3 + k * 5) % 16], .25, como(.8, -17, -.2)); else if (i % 8 != 7) m.toca("cel", pizz, i + (i % 3 == 2 ? .25 : 0), L[i % 16], .4, como(.7, -17, -.25, -10)); }
}
}  // namespace audio
