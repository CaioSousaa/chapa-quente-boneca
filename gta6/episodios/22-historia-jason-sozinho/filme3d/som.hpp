// som.hpp : trilha leve por codigo. Pizzicato e celesta na descoberta, cordas quando o assunto e o futuro.
#pragma once
#include <som.hpp>
namespace audio {
inline void som(Mesa& M) {
  M.pancadas = {{61, 5, .5}, {158, 6, .6}, {342, 3, .3}}; M.cam = -13; auto& X = M.X;
  X.amb(norm(vento(3.6, 1, 180, 520)), 0, 102, -25); X.amb(norm(vento(3.6, 5)), 205, 378, -30); X.amb(norm(vento(4.4, 3, 160, 480)), 369, 494, -23);
  X(pop(500, 1300), 61, -11, .3); X(baque(.4, 60, 1), 71, -15, -.2); for (int i = 0; i < 3; i++) X(pop(380 + 90 * i, 900), 108 + 9 * i, -18, -.3 + .3 * i); X(baque(.7, 45, 4), 158, -8);
  for (int q = 97, i = 0; q < 134; q += 9, i++) X(passo(i, 180), q, -20, i % 2 ? -.15 : .15); for (int q = 210, i = 0; q < 262; q += 9, i++) X(passo(i + 9, 210), q, -21, .5 - i * .05); for (int q = 320, i = 0; q < 342; q += 5, i++) X(passo(i + 20, 260), q, -20, .5 - i * .06);
  X(pop(600, 1500), 342, -11, .2); for (int i = 0; i < 6; i++) X(pop(260 + 60 * i, 700 + 90 * i), 438 + 4 * i, -20, -.5 + .2 * i); X(baque(.35, 70, 6), 454, -18, .2);
  auto& m = M.musica(18, 0); const char* B[] = {"A2", "F2", "C3", "G2"}; const char* A[] = {"A3 C4 E4", "A3 C4 F4", "G3 C4 E4", "G3 B3 D4"}; const char* M_[] = {"E5", "C5", "A4", "C5", "F5", "C5", "A4", "C5", "G5", "E5", "C5", "E5", "D5", "B4", "G4", "B4"};
  for (int i = 0; i < 27; i++) { int c = (i / 4) % 4; if (i % 4 == 0) { m.toca("baixo", baixo, i, B[c], 1.8, .9, -13); m.ac("cordas", arco, i, A[c], 3.9, como(i > 19 ? .8 : .5, i > 19 ? -15 : -20, 0, -8).corte(1500).at(.5).so(.7)); } m.ac("dedo", pizz, i + .5, A[c], .3, como(.6, -18, .2)); if (i < 25) m.toca("cel", celesta, i, M_[i % 16], .9, como(.7, -17, -.2, -8)); }
}
}  // namespace audio
