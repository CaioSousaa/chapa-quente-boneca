"""preparar.py PASTA [aceleracao] [tom] : audio.mp3 + palavras.json + pausas do roteiro-com-pausas.txt -> som/voz.wav, som/tempo.json
[2.6] no roteiro = 2,6 s sem voz naquele ponto (a luta). tom < 1 deixa a voz mais grave."""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

P, A = Path(sys.argv[1]), float(sys.argv[2]) if len(sys.argv) > 2 else 1.12
tom, SR = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0, 48000
W = json.loads((P / "palavras.json").read_text())
(P / "som").mkdir(exist_ok=True)
af = "aresample=48000," + ("asetrate=%d,aresample=48000," % (SR * tom) if tom != 1 else "") + "atempo=%.4f" % (A / tom)
x = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(P / "audio.mp3"), "-af", af, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]), np.int16)
i, pausas = 0, {}
for tok in (P / "roteiro-com-pausas.txt").read_text().split():
    m = re.fullmatch(r"\[([\d.]+)\]", tok)
    if m:
        pausas[i - 1] = float(m[1])
    else:
        i += 1
assert i == len(W), (i, len(W))
out, ini, soma, P2 = [], 0, 0.0, []
for k, w in enumerate(W):
    w["inicio"], w["fim"] = round(w["inicio"] / A + soma, 3), round(w["fim"] / A + soma, 3)
    if k in pausas:
        seg = w["fim"] - soma
        prox = W[k + 1]["inicio"] / A if k + 1 < len(W) else seg + .3
        c = int((seg + min(.18, (prox - seg) * .6)) * SR)
        out += [x[ini:c], np.zeros(int(pausas[k] * SR), np.int16)]
        ini = c
        P2.append((w["fim"], round(w["fim"] + pausas[k] + prox - seg, 3)))
        soma += pausas[k]
out += [x[ini:], np.zeros(int(1.6 * SR), np.int16)]
dur = round(W[-1]["fim"] + 1.5, 2)
with wave.open(str(P / "som/voz.wav"), "wb") as f:
    f.setnchannels(1), f.setsampwidth(2), f.setframerate(SR)
    f.writeframes(np.concatenate(out).astype(np.int16).tobytes())
(P / "som/tempo.json").write_text(json.dumps(dict(dur=dur, palavras=W, pausas=P2), ensure_ascii=False))
print(P.name, "duracao", dur, "pausas", P2)
