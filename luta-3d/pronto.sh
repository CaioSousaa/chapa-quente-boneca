#!/bin/sh
# pronto.sh VIDEO SAIDA.mp4 : som, render e conferencia (volume, tela preta, imagem parada, fala)
P=$HOME/Applications/Blender.app/Contents/Resources/5.2/python/bin/python3.13; export PYTHONPATH="$HOME/Library/Application Support/luta2d/libs"
"$P" -B som.py "$1" && "$P" -B filme.py "$1" render "$2" || exit 1
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,nb_frames -of compact "$2"
ffmpeg -hide_banner -i "$2" -af ebur128=peak=true -vf blackdetect=d=0.1,freezedetect=d=0.6 -f null - 2>&1 | grep -E "^ +I:|^ +Peak:|black_start|freeze_start" &
PYTHONPATH= "$P" -B ouve.py "$2" 2>/dev/null
wait
