// som.hpp : musica e efeitos por codigo. Cada efeito cai no quadro em que a imagem mostra a acao.
#pragma once
#include <som.hpp>   // o motor de som, da pasta cpp/ da skill
namespace audio {
inline void som(Mesa& M) {
  M.pancadas = {{222, 4, .4}};      // quadro, quantos dB a musica recua, por quanto tempo
  M.cam = -12;                      // volume do vento da camera

  auto& X = M.X;                    // X(som, quadro, volume em dB, lado de -1 a 1)
  X.amb(norm(vento(5, 1)), 0, 140, -27); X.amb(norm(vento(5, 4)), 131, 269, -27);
  X(pop(500, 1300), 12, -13, .2);
  X(baque(.4, 60, 1), 90, -15);
  for (int q = 140; q < 206; q += 11) X(pop(300 + q % 5 * 40, 520), q, -20, q % 2 ? -.3 : .3);
  X(grasnido(.45, 112, 3), 222, -10, .1); X(estalo(300, 1000), 224, -20);

  auto& m = M.musica(15, 6);        // 15 quadros por batida = 120 batidas por minuto
  const char* baixos[] = {"C3", "F2", "G2", "C3"}; const char* acordes[] = {"E4 G4 C5", "F4 A4 C5", "F4 G4 B4", "E4 G4 C5"};
  for (int i = 0; i < 16; i++) {    // baixo no tempo, acorde no contratempo
    int c = (i / 4) % 4;
    m.toca("baixo", baixo, i, baixos[c], .6, .9, -12); m.ac("dedo", pizz, i + .5, acordes[c], .3, como(.8, -16, .2));
    m.toca("perc", bumbo, i, {}, 0, i % 2 ? .5 : .8, -15);
  }
  m.mel("sopro", assobio, 0, "G4:.5! G4:.25 G4:.25 C5:1! E5:.5 C5:.5 G5:1! F5:.5 D5:.5 C5:1 A4:.5 C5:.5 F5:1! E5:.5 D5:.5 C5:1!", como(1, -19, .15, -10), 1);
}
}  // namespace audio
