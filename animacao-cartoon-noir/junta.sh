#!/bin/sh
# junta.sh VIDEO QUADROS SAIDA.mp4 : quadros + som/mix.wav, voz em -14 LUFS, pronto para o TikTok
N=$(ls "$2" | grep -c '^f_[0-9]*\.jpg$'); L="loudnorm=I=-14:TP=-1.5:LRA=11"
J=$(ffmpeg -hide_banner -i "$1/som/mix.wav" -af "$L:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { printf %s "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -framerate 30 -i "$2/f_%05d.jpg" -i "$1/som/mix.wav" -af "$L:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -frames:v "$N" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest "$3"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,nb_frames -of compact "$3"
