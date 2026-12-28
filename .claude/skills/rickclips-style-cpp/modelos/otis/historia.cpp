// Otis corta a corda (Nova York, 1854). Historia inteira de 40 s, pronta para estudar e copiar.
//   plano.hpp        camera, trocas de cena e o que se mexe
//   lugares.hpp      os cenarios
//   personagens.hpp  quem aparece, gestos, expressoes e efeitos
//   som.hpp          musica e efeitos
// Fontes: https://en.wikipedia.org/wiki/Elisha_Otis e https://www.guinnessworldrecords.com/world-records/72451-first-safety-elevator-lift
#include "historia.hpp"
#include "plano.hpp"
#include "personagens.hpp"
#include "lugares.hpp"
#include "som.hpp"
Historia historia() { return {.nq = NQ_OTIS, .clipes = cenas_otis(), .emendas = trocas_otis(), .som = audio::som}; }
