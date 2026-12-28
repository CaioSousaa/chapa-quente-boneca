// EP23: a pia da Mandy. Motor: RickClips Style C++, de github.com/paullabs
#include "historia.hpp"
#include "plano.hpp"
#include "som.hpp"
Historia historia() { elenco_pia(); return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som}; }
