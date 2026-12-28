// plano.hpp : a guerra contra os emus. Quadros, camera, foco, sol e ar de cada cena.
#pragma once
#include "historia.hpp"
constexpr double VEL = 7.4;                                       // velocidade do caminhao, m/s
inline double xg(double q) { return VEL * (q - 768) / 30; }       // onde o caminhao esta na perseguicao
inline const V3 SOL_DIA(-.62, .50, -.62), SOL_POR(.25, -.86, -.36);
inline Tons tons_dia() { return {.csombra = "#7A3A5E", .esc = "#8A5A98", .luz = "#FFE2AE", .ar = {"#F4B98C", 30, 420, .42}, .florada = .24, .vinheta = .20}; }
inline Tons tons_por() { Tons t = tons_dia(); t.csombra = "#5A2350"; t.luz = "#FFD08A"; t.ar = {"#FFB27E", 25, 300, .55}; t.amb = {1.f, .93f, .92f}; return t; }
void lugar_A(Mundo&); void lugar_B(Mundo&); void lugar_C(Mundo&); void lugar_D(Mundo&); void lugar_K(Mundo&); void lugar_G(Mundo&); void lugar_I(Mundo&); void lugar_J(Mundo&);
void cena_A(Quadro&, int); void cena_B(Quadro&, int); void cena_C(Quadro&, int); void cena_D(Quadro&, int); void cena_K(Quadro&, int); void cena_G(Quadro&, int); void cena_I(Quadro&, int); void cena_J(Quadro&, int);
/// pancadinhas repetidas: tiro de metralhadora
inline vector<Tranco> rajada(int a, int b, int passo, double forca, double dur) { vector<Tranco> t; for (int q = a; q < b; q += passo) t.push_back({double(q), forca, dur}); return t; }
inline vector<Clipe> cenas_dos_emus() {
  auto tiros = rajada(505, 566, 6, .008, 4); tiros.push_back({610, .02, 5}); const Tons D = tons_dia();
  return {
      // 1 abertura: sai do binoculo no caixote, corre a fila de soldados, sobe por cima deles e acha o emu
      {.nome = "A", .q0 = 0, .q1 = 192, .cam = {{0, {-1.60, -1.75, .60}, {-.95, -.55, .52}, 1080}, {30, {-1.05, -1.55, .72}, {-.05, .35, 1.42}, 1150}, {62, {-3.0, -.55, 1.25}, {.3, 1.0, 1.10}, 1180}, {98, {-2.7, -2.6, 4.7}, {0, 1.5, .75}, 1180}, {138, {1.15, -1.5, 2.15}, {.10, 4.6, 1.05}, 1250}, {192, {.45, 2.3, 1.35}, {.12, 6, 1.22}, 1330}}, .sol = SOL_DIA, .tons = D, .fo = {{0, 1.0}, {24, 1.2}, {40, 2.1}, {98, 6.0}, {130, 3.4}, {152, 7.0}, {192, 3.8}}, .mundo = lugar_A, .cena = cena_A},
      // 2 fazenda: rasante por cima do trigo ate o fazendeiro
      {.nome = "B", .q0 = 183, .q1 = 318, .cam = {{183, {-7.5, -5.2, 8.2}, {-1.5, 7, .2}, 1050}, {228, {-3.6, -3.4, 3.6}, {.2, 5, .8}, 1250}, {260, {-.55, -1.5, 1.0}, {.55, 2.6, 1.05}, 1250}, {288, {1.9, -.7, 1.25}, {.45, 2.6, 1.10}, 1280}, {318, {2.7, -.5, 2.9}, {.40, 2.6, 1.0}, 1330}}, .sol = SOL_DIA, .tons = D, .fo = {{183, 13}, {236, 8}, {262, 4.3}, {318, 4.0}}, .mundo = lugar_B, .cena = cena_B},
      // 3 entrega: major, duas metralhadoras, dez mil balas
      {.nome = "C", .q0 = 309, .q1 = 494, .cam = {{309, {-1.5, -3.3, 1.05}, {-.1, .5, 1.0}, 1330}, {342, {-.9, -1.75, .62}, {0, .5, 1.32}, 1220}, {366, {-2.7, -1.7, 1.15}, {-.1, .2, .70}, 1250}, {402, {1.3, -4.6, 4.7}, {0, 1.4, .65}, 1250}, {442, {3.3, -3.8, 1.8}, {0, 1.1, 1.05}, 1270}, {494, {.45, -2.2, 1.0}, {0, .5, 1.30}, 1200}}, .sol = SOL_DIA, .tons = D, .fo = {{309, 3.6}, {342, 2.5}, {366, 2.8}, {402, 6.5}, {446, 5.6}, {494, 2.8}}, .mundo = lugar_C, .cena = cena_C},
      // 4 ataque: por cima, depois mergulha e da a volta na arma travada
      {.nome = "D", .q0 = 486, .q1 = 650, .cam = {{486, {-2.6, -3.0, 1.7}, {.1, 3.4, .75}, 1250}, {516, {.15, -1.55, 1.95}, {.1, 7, .35}, 1180}, {552, {-3.5, 3.4, 4.3}, {.3, 7.6, .4}, 1150}, {580, {-2.5, 3.3, 1.7}, {-.1, .55, .95}, 1130}, {610, {1.65, 2.35, 1.05}, {-.2, .5, .92}, 1130}, {650, {-1.35, 2.75, 1.40}, {-.15, .35, 1.0}, 1200}}, .sol = SOL_DIA, .tons = D, .treme = tiros, .fo = {{486, 5.5}, {516, 5.0}, {552, 7.5}, {580, 3.0}, {650, 2.6}}, .ab = [](double) { return 9.; }, .mundo = lugar_D, .cena = cena_D},
      // 5 ideia: lampada, caminhao chega, arma cai na cacamba
      {.nome = "K", .q0 = 641, .q1 = 776, .cam = {{641, {.95, -1.95, .95}, {.0, .5, 1.32}, 1180}, {684, {-.55, -2.0, .95}, {0, .5, 1.72}, 1120}, {722, {-4.3, -3.2, 1.15}, {-.5, 1.9, 1.0}, 1220}, {744, {-3.4, -1.7, 3.7}, {-.8, 2.4, 1.1}, 1180}, {776, {.6, -4.7, 2.3}, {-.3, 1.8, 1.05}, 1330}}, .sol = SOL_DIA, .tons = D, .treme = {{738, .035, 6}}, .fo = {{641, 2.7}, {690, 2.7}, {722, 6.0}, {744, 5.4}, {776, 6.8}}, .mundo = lugar_K, .cena = cena_K},
      // 6 perseguicao, camera ao lado, tudo anda para +x
      {.nome = "G", .q0 = 768, .q1 = 956, .cam = {{768, {-2.6, -6.2, 1.3}, {.1, 0, 1.05}, 1230}, {800, {4.3, -4.7, .75}, {.9, -.4, 1.05}, 1150}, {832, {4.9, -4.0, 1.6}, {2.4, -1.0, 1.1}, 1130}, {862, {1.7, -3.5, 2.5}, {-1.0, 0, 1.75}, 1130}, {900, {-4.2, -2.6, 3.0}, {-.3, -.5, 1.4}, 1130}, {956, {.7, -4.7, 1.6}, {-.75, -.4, 1.45}, 1130}}, .sol = SOL_DIA, .tons = D, .treme = rajada(858, 930, 9, .009, 5), .segue = [](double q) { return V3(xg(q), 0, 0); }, .fo = {{768, 6.8}, {832, 4.6}, {862, 4.4}, {900, 4.6}, {956, 4.5}}, .mundo = lugar_G, .cena = cena_G},
      // 7 vai embora ao por do sol
      {.nome = "I", .q0 = 947, .q1 = 1072, .cam = {{947, {1.75, -2.1, .45}, {.3, 2.4, 1.0}, 1150}, {984, {2.7, .9, .95}, {-.1, 3.1, 1.15}, 1080}, {1026, {2.3, .6, 3.5}, {0, 5.0, .6}, 1130}, {1072, {-.4, -2.9, 1.9}, {-.1, 8, 1.1}, 1330}}, .sol = SOL_POR, .tons = tons_por(), .fo = {{947, 4.4}, {984, 3.4}, {1026, 5.0}, {1072, 9.0}}, .mundo = lugar_I, .cena = cena_I},
      // 8 placar
      {.nome = "J", .q0 = 1063, .q1 = 1199, .cam = {{1063, {-3.3, -4.5, .70}, {-.1, 1.7, 1.85}, 1250}, {1106, {-2.3, -3.2, 1.7}, {-.35, 1.2, 1.70}, 1180}, {1134, {.5, -4.9, 2.7}, {.05, 1.6, 1.62}, 1330}, {1154, {2.1, -3.5, 2.3}, {.45, 1.3, 1.66}, 1180}, {1199, {1.0, -5.0, 3.6}, {0, 1.3, 1.35}, 1330}}, .sol = SOL_DIA, .tons = D, .treme = {{1112, .014, 5}, {1152, .02, 6}}, .fo = {{1063, 6.8}, {1106, 4.6}, {1199, 6.2}}, .mundo = lugar_J, .cena = cena_J},
  };
}
/// troca de cena: um objeto 3D cruza rente a lente (de, para, quadro, direcao, objeto)
inline const vector<Emenda> EMENDAS_EMUS{{"A", "B", 188, 1, 0, "tronco"}, {"B", "C", 314, 1, 0, "trigo"}, {"C", "D", 490, -1, 0, "caixotes"}, {"D", "K", 646, -1, 0, "sacos"}, {"K", "G", 772, 1, 0, "tronco2"}, {"G", "I", 952, 1, 0, "tronco"}, {"I", "J", 1068, -1, 0, "caixotes"}};
