#!/bin/sh
# anima.sh SAIDA : 4 s de cada personagem, um processo por personagem, e monta os mp4
B=${BLENDER:-$HOME/Applications/Blender.app/Contents/MacOS/Blender}; R=$(cd "$(dirname "$0")" && pwd); O=$1; mkdir -p "$O/seq"
ps=""
for n in trump lula bolsonaro; do
  "$B" -b --python-exit-code 1 -P "$R/render.py" -- "$O/seq" anima $n 0 120 >"$O/seq/$n.log" 2>&1 & ps="$ps $!"
done
for p in $ps; do wait $p || { grep -h -A9 Traceback "$O"/seq/*.log; exit 1; }; done
for n in trump lula bolsonaro; do
  ffmpeg -v error -y -framerate 30 -i "$O/seq/${n}_%04d.png" -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart "$O/$n.mp4" || exit 1
done
echo pronto
