#!/bin/sh
# prova-filme.sh VIDEO SAIDA quadro quadro ... : quadros soltos em 3 processos, numa folha so (SAIDA/folha.jpg)
B=${BLENDER:-$HOME/Applications/Blender.app/Contents/MacOS/Blender}; R=$(cd "$(dirname "$0")" && pwd); V=$1; O=$2; shift 2; mkdir -p "$O"; rm -f "$O"/p_*.png
a=""; b=""; c=""; i=0
for f in "$@"; do case $((i*3/$#)) in 0) a="$a $f";; 1) b="$b $f";; *) c="$c $f";; esac; i=$((i+1)); done
ps=""; k=0
for g in "$a" "$b" "$c"; do k=$((k+1)); [ -n "$g" ] && { "$B" -b --python-exit-code 1 -P "$R/filme.py" -- "$V" "$O" quadros $g >"$O/$k.log" 2>&1 & ps="$ps $!"; }; done
for p in $ps; do wait $p || { grep -h -A14 Traceback "$O"/*.log | head -40; exit 1; }; done
ffmpeg -v error -y -pattern_type glob -i "$O/p_*.png" -vf "scale=300:-2,tile=8x3:padding=4" -q:v 3 "$O/folha%d.jpg"
