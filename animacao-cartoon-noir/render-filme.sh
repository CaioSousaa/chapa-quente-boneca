#!/bin/sh
# render-filme.sh VIDEO SAIDA : testa o desenho de todos os quadros e depois pinta em 1080x1920, 3 processos. Se parar no meio, rode de novo: continua de onde parou.
B=${BLENDER:-$HOME/Applications/Blender.app/Contents/MacOS/Blender}; R=$(cd "$(dirname "$0")" && pwd); V=$1; O=$2; mkdir -p "$O"
N=$(python3 -c "import json,math,sys;print(math.ceil(json.load(open(sys.argv[1]+'/som/tempo.json'))['dur']*30))" "$V"); ps=""
for k in 0 1 2; do "$B" -b --python-exit-code 1 -P "$R/filme.py" -- "$V" "$O" seco $((N*k/3)) $((N*(k+1)/3)) >"$O/s$k.log" 2>&1 & ps="$ps $!"; done
for p in $ps; do wait $p || { grep -h 'SECO\|Error' "$O"/s*.log; echo "erro no desenho: conserte antes de renderizar"; exit 1; }; done; ps=""
for k in 0 1 2; do "$B" -b --python-exit-code 1 -P "$R/filme.py" -- "$V" "$O" filme $((N*k/3)) $((N*(k+1)/3)) >"$O/r$k.log" 2>&1 & ps="$ps $!"; done
for p in $ps; do wait $p || { grep -h -A14 Traceback "$O"/r*.log | head -40; exit 1; }; done
echo "quadros: $(ls "$O" | grep -c '^f_.*[0-9]\.jpg$') de $N"
