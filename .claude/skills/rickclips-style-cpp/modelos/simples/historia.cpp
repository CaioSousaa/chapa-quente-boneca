// A sua historia comeca aqui. Edite nesta ordem: roteiro.tsv, plano.hpp (camera), lugares.hpp (cenario), personagens.hpp, som.hpp.
#include "historia.hpp"
#include "plano.hpp"
#include "som.hpp"
Historia historia() {
  // personagem novo: copie um do elenco e troque a roupa, o chapeu ou o cabelo
  // EL()["inventora"] = Personagem(personagem("ruiva")).veste(terno({"#FFD868", "#F2B32E", "#C98A18", "#80520C"})).usa("cartola");
  return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som};
}
