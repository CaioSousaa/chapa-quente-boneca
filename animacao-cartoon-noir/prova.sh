#!/bin/sh
# prova.sh SAIDA : renderiza todos os quadros em 2 processos
B=${BLENDER:-$HOME/Applications/Blender.app/Contents/MacOS/Blender}; R=$(cd "$(dirname "$0")" && pwd); O=$1; mkdir -p "$O"
"$B" -b --python-exit-code 1 -P "$R/render.py" -- "$O" quadros trump lula >"$O/a.log" 2>&1 & p1=$!
"$B" -b --python-exit-code 1 -P "$R/render.py" -- "$O" quadros bolsonaro mesa >"$O/b.log" 2>&1 & p2=$!
wait $p1 && wait $p2 || { grep -h -A9 'Traceback' "$O"/*.log; exit 1; }
