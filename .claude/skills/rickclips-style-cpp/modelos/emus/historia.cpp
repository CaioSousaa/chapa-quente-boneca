// A guerra dos emus (Australia, 1932). 40 s, 8 cenas.
//   plano.hpp        camera, foco, sol e troca de cena
//   lugares.hpp      o cenario de cada cena
//   personagens.hpp  quem aparece, o que faz e os efeitos
//   som.hpp          musica e efeitos
#include "historia.hpp"
#include "plano.hpp"
#include "lugares.hpp"
#include "personagens.hpp"
#include "som.hpp"
Historia historia() { Historia h; h.nq = 1200; h.clipes = cenas_dos_emus(); h.emendas = EMENDAS_EMUS; h.som = audio::som; return h; }
