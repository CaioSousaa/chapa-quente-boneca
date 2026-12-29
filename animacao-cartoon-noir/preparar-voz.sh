#!/bin/sh
# preparar-voz.sh PASTA_DO_VIDEO [aceleracao] : audio.mp3 + palavras.json -> som/voz.wav, som/palavras.json, som/tempo.json
E=$1; A=${2:-1.12}; mkdir -p "$E/som"
ffmpeg -v error -y -i "$E/audio.mp3" -af "atempo=$A,apad=pad_dur=1.6" -ac 1 -ar 48000 -c:a pcm_s16le "$E/som/voz.wav" || exit 1
python3 - "$E" "$A" <<'P'
import json,sys,wave
e,a=sys.argv[1],float(sys.argv[2]); W=json.load(open(e+'/palavras.json'))
for w in W: w['inicio']=round(w['inicio']/a,3); w['fim']=round(w['fim']/a,3)
json.dump(W,open(e+'/som/palavras.json','w'),ensure_ascii=False)
json.dump({'dur':round(W[-1]['fim']+1.2,2)},open(e+'/som/tempo.json','w')); print(e,'duracao',round(W[-1]['fim']+1.2,1))
P
