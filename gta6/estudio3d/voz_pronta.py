#!/usr/bin/env python3
"""Liga o audio do ElevenLabs (audio.mp3 + palavras.json) ao motor 3D.
uso: voz_pronta.py EPISODIO PROJETO [segundos]   -> PROJETO/som/{voz.wav,legendas.tsv,tempo.json} e o NQ para o plano.hpp"""
import json, math, os, shutil, subprocess, sys, wave, array
ep, proj = sys.argv[1], sys.argv[2]; lim = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
FPS = 30; som = os.path.join(proj, 'som'); os.makedirs(som, exist_ok=True)
ff = shutil.which('ffmpeg') or os.path.expanduser('~/bin/ffmpeg')
W = [w for w in json.load(open(os.path.join(ep, 'palavras.json'))) if w['inicio'] < lim]
dur = min(lim, W[-1]['fim'] + .8); nq = math.ceil(dur * FPS)
voz = os.path.join(som, 'voz.wav')
subprocess.run([ff, '-v', 'error', '-y', '-i', os.path.join(ep, 'audio.mp3'), '-t', str(dur), '-af', f'afade=t=out:st={dur-.12}:d=0.12', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', voz], check=True)
# legenda: artigo e preposicao grudam na palavra seguinte, no maximo 3 palavras e 16 letras
COLA = set('o a os as um uma de do da dos das em no na nos nas e que pra pro por se com ao'.split())
q = lambda s: round(s * FPS); L = []; g = []
for i, w in enumerate(W):
    g.append(w); t = ' '.join(x['palavra'] for x in g); fim = w['palavra'][-1] in '.,:;?!'
    prox = W[i + 1] if i + 1 < len(W) else None
    solta = w['palavra'].lower().strip('.,:;?!') in COLA and not fim and len(g) < 3 and prox and len(t) + 1 + len(prox['palavra']) <= 16
    if not solta: L.append([q(g[0]['inicio']), q(w['fim']), t.rstrip('.,:;')]); g = []
for a, b in zip(L, L[1:]): a[1] = b[0] if b[0] - a[1] < 14 else a[1] + 6
L[-1][1] = nq
open(os.path.join(som, 'legendas.tsv'), 'w').write(''.join(f'{a}\t{b}\t{t}\n' for a, b, t in L))
# boca: volume da voz por quadro, 0..1
with wave.open(voz) as f: x = array.array('h', f.readframes(f.getnframes()))
B = [math.sqrt(sum(v * v for v in x[i:i + 1600]) / max(1, len(x[i:i + 1600]))) for i in range(0, len(x), 1600)]
alto = sorted(b for b in B if b > 300); ref = alto[int(len(alto) * .9)] if alto else 1
falas, pal, fr = [], [], []
for w in W:
    fr.append(w)
    if w['palavra'][-1] in '.?!' or w is W[-1]:
        falas.append([fr[0]['inicio'], fr[-1]['fim'], 'n', ' '.join(k['palavra'] for k in fr)]); pal.append([[k['palavra'], k['inicio']] for k in fr]); fr = []
json.dump({'falas': falas, 'palavras': pal, 'boca': [round(min(1, b / ref), 3) for b in B][:nq]}, open(os.path.join(som, 'tempo.json'), 'w'), ensure_ascii=False)
print('NQ =', nq); print('  '.join(f"{q(w['inicio'])}:{w['palavra']}" for w in W))
