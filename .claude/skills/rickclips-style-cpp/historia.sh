#!/bin/sh
# historia.sh : um comando para tudo (Mac e Linux). No Windows, use historia.bat.
#   verificar                              confere o compilador de C++ e o FFmpeg
#   nova PASTA [--de simples|otis|emus]    cria uma historia a partir de um modelo pronto
#   voz PASTA GRAVACAO.m4a                 trata a sua voz e acha o tempo de cada palavra (legenda e boca)
#   som PASTA                              musica e efeitos por codigo, com a voz por cima
#   medir PASTA                            confere se a camera nunca para
#   prova PASTA CENA:quadro,quadro ...     alguns quadros, rapido, numa folha (prova.jpg)
#   rascunho PASTA                         o filme inteiro com metade do tamanho
#   final PASTA [--so CENA,CENA]           1080 x 1920. --so refaz apenas essas cenas
# Opcoes: --saida ARQUIVO.mp4   --limpo (sem legenda e sem som)   --raios 6 (mais limpo e mais lento)
# Para deixar o computador livre: NUCLEOS=6 historia.sh final PASTA
# O render continua de onde parou: se cair, e so rodar de novo.
set -e
A=$(cd "$(dirname "$0")" && pwd); CXX=${CXX:-c++}; OP="-std=c++20 -O3 -ffp-contract=fast -fno-math-errno -pthread"
morre() { echo "ERRO: $1" >&2; exit 1; }
compilador() { command -v "$CXX" >/dev/null 2>&1 && echo 'int main(){struct{int a;}b{.a=0};return b.a;}' | "$CXX" -std=c++20 -x c++ - -o /dev/null 2>/dev/null; }
case "${1:-}" in
  ""|-h|--help|ajuda) sed -n '2,13p' "$0" | cut -c3-; exit 0;;
  verificar)
    r=0; if compilador; then echo "ok     compilador de C++"; else echo "FALTA  compilador de C++  ->  Mac: xcode-select --install | Linux: apt install g++"; r=1; fi
    if command -v "${FFMPEG:-ffmpeg}" >/dev/null 2>&1; then echo "ok     FFmpeg"; else echo "FALTA  FFmpeg  ->  Mac: brew install ffmpeg | Linux: apt install ffmpeg"; r=1; fi
    if command -v whisper-cli >/dev/null 2>&1; then echo "ok     whisper.cpp (confere se a fala bate com o roteiro)"; else echo "aviso  whisper.cpp nao esta instalado. E opcional: so confere se a fala bate com o roteiro"; fi
    echo "disco  $(df -h "$A" | awk 'NR==2{print $4}') livres (um filme de 40 s usa perto de 1,5 GB enquanto renderiza)"; exit $r;;
  nova)
    P=${2:-}; [ -n "$P" ] || morre "diga o nome da pasta"; M=simples; [ "${3:-}" = "--de" ] && M=$4; [ -d "$A/modelos/$M" ] || morre "nao existe o modelo $M. Tem: simples, otis, emus"; [ ! -e "$P" ] || morre "$P ja existe. Escolha outro nome"
    mkdir -p "$(dirname "$P")"; cp -R "$A/modelos/$M" "$P"; rm -rf "$P/_obra"; echo "criada: $P"; echo "edite nesta ordem: roteiro.tsv, plano.hpp (camera), lugares.hpp (cenario), personagens.hpp, som.hpp"; exit 0;;
esac
P=${2:-}; [ -n "$P" ] || morre "falta a pasta da historia"; [ -f "$P/historia.cpp" ] || morre "nao achei $P/historia.cpp. Crie com: historia.sh nova $P"
command -v "${FFMPEG:-ffmpeg}" >/dev/null 2>&1 || morre "falta o FFmpeg. Rode: historia.sh verificar"
mkdir -p "$P/_obra"; B="$P/_obra/filme"
if [ ! -x "$B" ] || [ -n "$(find "$P" "$A/cpp" -maxdepth 1 \( -name '*.hpp' -o -name '*.cpp' \) -newer "$B" | head -1)" ]; then
  compilador || morre "falta o compilador de C++. Rode: historia.sh verificar"; echo "   compilando..."
  N=-march=native; echo 'int main(){}' | "$CXX" $N -x c++ - -o /dev/null 2>/dev/null || N=
  "$CXX" --version 2>/dev/null | grep -q clang && OP="$OP -Werror=reorder-init-list"
  if ! "$CXX" $OP $N -I "$A/cpp" "$P/historia.cpp" -o "$B.novo" 2>"$P/_obra/erro.txt"; then grep -E 'error|erro' "$P/_obra/erro.txt" | head -6 >&2; morre "a historia nao compilou. Acima: arquivo, linha e motivo. O texto inteiro esta em $P/_obra/erro.txt"; fi
  mv "$B.novo" "$B"
fi
SKILL="$A" exec "$B" "$@"
