// lugares.hpp : um lugar por cena. Tudo em metros; o chao e z = 0. As pecas prontas estao em cpp/ (natureza, verde, joias, industria).
#pragma once
#include "historia.hpp"
const V3 SOL{-.62, .50, -.62};             // para onde a luz vai: um lado so, o filme inteiro

inline void base(Mundo& m, double giro_do_ceu) {
  m.ceu("ceu4_dia", {.amb = "#7C94F4", .forca = .62, .rot = giro_do_ceu, .chao = "#C9724E"});
  m.sol(SOL, 4.6, "#FFE0B4");
  m.chapa(-900, -900, 900, 900, 0, chao4({"#A8703A", "#CE9A54", "#E8BE7C", "#F8DCA4"}, {.nevoa = {"#F0A878", 60, 700, .75}}));      // terra rachada, que clareia longe
  serra(m, "#B0608A", 900, 60, 0, 360, 4);  serra(m, "#8C5A9A", 600, 30, 0, 360, 5);                                                 // montanhas
  auto rocha = estrato("estratos_fogo", {.02, .05}, {"#F2A884", 80, 700, .60});
  mesa(m, {-150, 330, -2}, 60, 46, rocha, 3);  mesa(m, {170, 420, -2}, 80, 60, rocha, 5);  mesa(m, {60, 560, -2}, 70, 52, rocha, 11);
}
inline void pedrinhas(Mundo& m, double x0, double x1, double y0, double y1, int n) {
  Sorte r(3);  vector<V3> P;  vector<double> t;
  for (int i = 0; i < n; i++) P.push_back({r.entre(x0, x1), r.entre(y0, y1), -.005}), t.push_back(r.entre(.015, .07));
  pedras(m, P, t, 3, {.pal = {"#B8623C", "#D98A58", "#8A4432", "#E6AA78", "#9C5A4A"}});
}
inline void lugar_A(Mundo& m) {
  base(m, 60);
  trigo(m, {-15, 15, 3.2, 24}, 26000, 2);                                                             // trigal que balanca
  arvore(m, {-9, 22, 0}, 2.0, 22);  arvore(m, {8, 25, 0}, 2.1, 25);  arvore(m, {1.5, 40, 0}, 2.2, 40);
  casa(m, {-7.5, 26, 0}, 1.15, .25);  cata(m, {6.5, 27, 0}, 9.5, -20, .06);                           // casa e cata-vento
  pedrinhas(m, -6, 6, -5, 4, 1600);
  caixote(m, {-1.15, -.75, 0}, {.62, .46, .40}, .12);  lampiao(m, {-1.12, -.78, .40}, {}, 1.15);       // perto da lente: objeto detalhado, que sai de foco
  frente(m, "trigo", {{2.3, -.9, .9}, {2.6, -.5, 1.0}, {-2.2, -.4, .8}});
}
inline void lugar_B(Mundo& m) {
  base(m, 130);
  trigo(m, {-15, 15, 5.4, 24}, 26000, 5);  cerca(m, {-16, 5.0, 0}, {16, 5.0, 0});
  arvore(m, {-5.6, 14, 0}, 1.7, 14);  arvore(m, {6.8, 17, 0}, 1.8, 17);  arvore(m, {14, 28, 0}, 2.0, 28);
  pedrinhas(m, -6, 6, -5, 5, 1600);
  caixote(m, {-1.5, -.55, 0}, {.5, .4, .3}, -.2);  cantil(m, {-1.5, -.55, .30}, {}, 1.3);  frente(m, "seco", {{1.9, -1.1, .55}, {-2.1, -.9, .45}});
}
