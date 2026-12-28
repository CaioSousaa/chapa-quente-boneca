// plano.hpp : quando cada coisa acontece, a camera e as trocas de cena. Tudo em quadros (30 por segundo).
#pragma once
#include "camera.hpp"
#include "efeitos.hpp"
#include "mundo.hpp"
constexpr int NQ_OTIS = 1200, CORTE = 645, CAI = 668; constexpr double ALTO = 5.4;   // a corda parte; o elevador cai um palmo; altura do elevador la em cima
// ---- o que se mexe (o cenario e os personagens usam a mesma conta, por isso o pe nao descola do piso)
/// altura do piso do elevador na historia principal
inline double zp(double q) {
  if (q < 150) return ALTO + .02 * std::sin(q * .21); if (q < CAI) { double k = suav((q - 512) / 84); return .47 + (ALTO - .47) * k + .018 * std::sin(q * .35) * k; }
  double t = q - CAI, d = .34; return ALTO - (t < 4 ? d * (t / 4) * (t / 4) : d - .05 * std::exp(-(t - 4) * .28) * std::sin((t - 4) * 1.1));
}
/// mola abrindo: 0 presa, 1 aberta
inline double abre(double q) { double t = q - (CAI + 2); return q < 150 || t < 0 ? 0 : 1 - std::exp(-t * .5) * std::cos(t); }
/// a mesma mola, devagar, na cena que explica
inline double abreM(double q) { double t = q - 787; return q < 766 ? 0 : t < 0 ? .10 * suav((q - 766) / 6) : 1 - .9 * std::exp(-t * .17) * std::cos(t * .42); }
/// cabine da loja de 1857
inline double zloja(double q) { return .25 + 9.9 * suav((q - 884) / 98); }
/// carga do armazem, que despenca em 266
inline double zB(double q) { return q < 266 ? 3.2 + .012 * std::sin(q * .5) * (q - 126) / 140 : max(.16, 3.2 - .00765 * (q - 266) * (q - 266)); }
// ---- cenas (personagens.hpp e lugares.hpp)
#define CENA(n) void lugar_##n(Mundo&); void cena_##n(Quadro&, int);
CENA(A) CENA(B) CENA(C) CENA(D) CENA(K) CENA(M) CENA(N1) CENA(J1) CENA(Z1)
#undef CENA
inline vector<Clipe> cenas_otis() {
  const V3 sol{.42, .62, -.70}; const Ar ar{"#A8CDEE", 12, 55, .35}; const Tons feira{.csombra = "#4E2E5A", .esc = "#7A6296", .luz = "#FFF0C8", .ar = ar, .florada = .26, .vinheta = .24};
  // chave de camera: quadro, onde esta, para onde olha, lente (1000 abre, 1500 fecha)
  return {
    {.nome = "A", .q0 = 0, .q1 = 134, .cam = {{0, {-1.7, -3.1, 5.75}, {0, -.1, 6.70}, 1380}, {28, {1.6, -3.0, 7.3}, {.1, 0, 7.2}, 1330}, {52, {-1.6, -3.5, 10.7}, {.72, 0, 9.6}, 1330}, {76, {-1.9, -3.2, 10.0}, {.15, 0, 7.0}, 1120}, {106, {-7.2, -7.4, 9.8}, {0, 0, 6.6}, 1180}, {134, {-8.6, -10.2, 2.3}, {0, 0, 6.1}, 1240}}, .mac = 6, .sol = sol, .tons = feira, .mundo = lugar_A, .cena = cena_A},
    {.nome = "B", .q0 = 126, .q1 = 320, .cam = {{126, {5.4, -7.4, 8.2}, {0, 0, 3.9}, 1240}, {186, {-3.4, -7.6, 5.0}, {0, 0, 4.4}, 1330}, {222, {-1.9, -3.4, 6.9}, {0, 0, 6.0}, 1400}, {252, {-.9, -2.7, 8.3}, {0, 0, 5.4}, 1200}, {270, {-.7, -2.2, 9.2}, {0, 0, 2.6}, 1100}, {289, {2.6, -5.6, 2.2}, {0, 0, 1.8}, 1200}, {320, {3.7, -5.6, .6}, {0, 0, 2.1}, 1250}}, .sol = {.45, .60, -.66}, .tons = {.csombra = "#3E2448", .esc = "#5E4A7E", .luz = "#FFE0A8", .ar = {"#D8C0B0", 20, 60, .2}, .vinheta = .32}, .treme = {{266, .03, 5}, {287, .07, 8}}, .mundo = lugar_B, .cena = cena_B},
    {.nome = "C", .q0 = 311, .q1 = 430, .cam = {{311, {-2.9, -1.7, 2.5}, {-.85, 1.1, 1.35}, 1330}, {345, {-1.0, -2.7, 1.75}, {-.72, 1.1, 1.35}, 1360}, {374, {1.7, -3.5, 1.25}, {.15, 1.0, 1.35}, 1330}, {400, {.5, -2.4, .75}, {1.45, 1.0, 1.42}, 1330}, {430, {-.4, -2.8, 1.0}, {-1.05, 1.05, 1.40}, 1330}}, .sol = {.55, .45, -.70}, .tons = {.csombra = "#3E2448", .esc = "#5E4A7E", .luz = "#FFE0A8", .ar = ar, .vinheta = .30}, .mundo = lugar_C, .cena = cena_C},
    {.nome = "D", .q0 = 421, .q1 = 552, .cam = {{421, {-3.3, -4.1, 1.3}, {-.9, -.4, 1.5}, 1380}, {452, {-3.0, -5.1, 3.6}, {-.5, -.2, 1.75}, 1330}, {484, {3.2, -5.8, 5.4}, {.1, 0, 1.7}, 1330}, {512, {3.1, -3.9, 1.7}, {0, -.1, 1.85}, 1380}, {552, {.5, -4.7, .85}, {0, -.1, 2.0}, 1330}}, .sol = sol, .tons = feira, .segue = [](double q) { return V3(0, 0, q > 505 ? (zp(q) - .47) * .93 : 0); }, .mundo = lugar_D, .cena = cena_D},
    {.nome = "K", .q0 = 543, .q1 = 738, .cam = {{543, {3.3, -3.9, 5.1}, {0, -.1, 6.35}, 1330}, {576, {-2.9, -3.7, 8.3}, {.35, 0, 7.5}, 1250}, {594, {-.75, -1.45, 8.75}, {.70, 0, 10.0}, 1020}, {612, {1.15, -2.5, 8.0}, {0, -.15, 6.80}, 1420}, {625, {.75, -2.7, 8.2}, {.02, -.15, 6.88}, 1420}, {640, {-1.7, -3.3, 10.6}, {.62, 0, 9.5}, 1330}, {653, {-1.4, -3.3, 10.4}, {.62, 0, 9.4}, 1350}, {668, {-3.1, -3.9, 7.6}, {0, 0, 6.9}, 1330}, {698, {-3.1, -3.5, 4.7}, {0, 0, 6.55}, 1330}, {716, {.30, -1.75, 8.55}, {1.28, 0, 8.05}, 1400}, {738, {1.9, -1.75, 8.75}, {1.30, 0, 8.05}, 1430}}, .mac = 6, .sol = sol, .tons = feira, .treme = {{645, .03, 4}, {672, .05, 7}, {713, .02, 4}}, .mundo = lugar_K, .cena = cena_K},
    {.nome = "M", .q0 = 728, .q1 = 876, .cam = {{728, {-2.5, -3.1, 9.9}, {0, 0, 8.35}, 1400}, {762, {-.9, -2.5, 9.2}, {0, 0, 8.25}, 1420}, {792, {1.2, -2.1, 9.4}, {.1, 0, 8.2}, 1420}, {814, {.3, -2.0, 8.3}, {.65, 0, 8.2}, 1430}, {836, {.55, -1.35, 8.75}, {1.30, 0, 8.15}, 1430}, {876, {2.35, -1.7, 7.8}, {1.34, 0, 8.2}, 1430}}, .sol = sol, .tons = feira, .treme = {{790, .02, 5}, {812, .03, 5}}, .mundo = lugar_M, .cena = cena_M},
    {.nome = "N1", .q0 = 867, .q1 = 996, .cam = {{867, {5.4, -8.2, 3.4}, {0, 0, 1.7}, 1500}, {905, {2.2, -6.6, 1.5}, {0, 0, 1.6}, 1560}, {950, {-3.2, -6.6, 2.9}, {0, 0, 1.5}, 1620}, {996, {-5.6, -6.9, 4.9}, {0, .2, 1.5}, 1480}}, .sol = {.35, .62, -.70}, .tons = {.csombra = "#46244E", .esc = "#7A5A8A", .luz = "#FFE6B8", .vinheta = .26}, .segue = [](double q) { return V3(0, 0, (zloja(q) - .25) * .97); }, .mundo = lugar_N1, .cena = cena_N1},
    {.nome = "J1", .q0 = 987, .q1 = 1072, .cam = {{987, {-6, -46, 2}, {0, 20, 14}, 1000}, {1012, {7, -44, 12}, {0, 24, 18}, 1000}, {1042, {38, -34, 58}, {0, 30, 26}, 1000}, {1072, {46, 4, 96}, {2, 32, 26}, 980}}, .sol = {.55, .50, -.67}, .tons = {.csombra = "#5A3A72", .esc = "#7A78B0", .luz = "#FFF0C8", .ar = {"#F0DDD8", 70, 420, .75}, .vinheta = .18}, .mundo = lugar_J1, .cena = cena_J1},
    {.nome = "Z1", .q0 = 1063, .q1 = 1199, .cam = {{1063, {-6.8, -8.2, 5.4}, {0, 0, 1.2}, 1250}, {1090, {-3.6, -4.6, 2.2}, {-.1, .1, 1.25}, 1350}, {1118, {-1.3, -4.2, 1.35}, {.05, .1, 1.25}, 1420}, {1146, {1.7, -3.7, 1.1}, {.1, .1, 1.3}, 1430}, {1166, {2.0, -3.9, 1.6}, {.1, .1, 1.3}, 1400}, {1199, {1.5, -7.6, 4.9}, {0, 0, 1.3}, 1330}}, .sol = {.50, -.55, -.67}, .tons = {.csombra = "#3A3A6A", .esc = "#7A78B0", .luz = "#FFF4DC", .ar = {"#DCE6F6", 60, 400, .75}, .vinheta = .20}, .mundo = lugar_Z1, .cena = cena_Z1},
  };
}
/// troca de cena: um objeto cruza a lente na direcao em que a camera ja ia
inline vector<Emenda> trocas_otis() { return {{"A", "B", 130, 0, -1, "viga"}, {"B", "C", 316, 1, 0, "caixotes"}, {"C", "D", 426, 1, 0, "cortina"}, {"D", "K", 548, 0, 1, "viga"}, {"K", "M", 733, 1, 0, "trelica"}, {"M", "N1", 872, -1, 0, "coluna"}, {"N1", "J1", 992, 0, 1, "tijolo"}, {"J1", "Z1", 1068, 1, 0, "poste"}}; }
