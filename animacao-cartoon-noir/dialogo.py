"""dialogo.py PASTA : narracao com varias vozes.

roteiro.txt, uma fala por linha:   FERNANDA: texto   /   VINI: texto   /   PAUSA: 0.6
elenco-vozes.json na pasta:        {"FERNANDA": "fernanda", "VINI": "ele"}   (presets de vozes/config.json)
Quem nao e a FERNANDA fala na imaginacao dela: a voz ganha um eco leve.

Cada fala fica guardada em som/falas/, entao mudar uma linha so gasta credito daquela linha.
Escreve som/voz.wav, som/palavras.json (com "quem") e som/tempo.json, que o filme.py le."""
import base64
import hashlib
import json
import subprocess
import sys
import urllib.request
import wave
from array import array
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
from tts import API, chave_api, palavras_de  # noqa: E402

SR, P = 48000, Path(sys.argv[1])
CONF = json.loads((RAIZ / "vozes" / "config.json").read_text())
QUEM = json.loads((P / "elenco-vozes.json").read_text())
G = P / "som" / "falas"
G.mkdir(parents=True, exist_ok=True)


def fala(preset, txt):
    c = CONF[preset]
    corpo = {"text": txt, "model_id": c["model_id"], "language_code": c["language_code"], "voice_settings": c["voice_settings"]}
    h = hashlib.sha1((c["voice_id"] + json.dumps(corpo, sort_keys=True)).encode()).hexdigest()[:12]
    mp3, js = G / (h + ".mp3"), G / (h + ".json")
    if not (js.exists() and mp3.exists()):
        q = urllib.request.Request(API.format(voice_id=c["voice_id"]), data=json.dumps(corpo).encode(),
                                   headers={"xi-api-key": chave_api(c["chave_env"]), "Content-Type": "application/json"})
        d = json.loads(urllib.request.urlopen(q, timeout=120).read())
        mp3.write_bytes(base64.b64decode(d["audio_base64"]))
        js.write_text(json.dumps(palavras_de(d["alignment"]), ensure_ascii=False))
    return mp3, json.loads(js.read_text())


som, W, falas = array("h", [0] * int(SR * .12)), [], []
for linha in (P / "roteiro.txt").read_text().splitlines():
    if ":" not in linha:
        continue
    quem, txt = (x.strip() for x in linha.split(":", 1))
    if quem == "PAUSA":
        som.extend([0] * int(SR * float(txt)))
        continue
    mp3, pal = fala(QUEM[quem], txt)
    ini, fim = max(0, pal[0]["inicio"] - .05), pal[-1]["fim"] + .12
    vel = CONF[QUEM[quem]].get("aceleracao", 1.08)
    efeito = "" if quem == "FERNANDA" else ",highpass=f=170,aecho=0.8:0.55:70|140:0.28|0.16"
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp3), "-af",
                                   f"aresample={SR},atrim={ini}:{fim},asetpts=PTS-STARTPTS,atempo={vel},loudnorm=I=-18:TP=-2,aresample={SR}{efeito}",
                                   "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
    t0 = len(som) / SR
    som.frombytes(raw)
    W += [{"palavra": w["palavra"], "inicio": round(t0 + (w["inicio"] - ini) / vel, 3), "fim": round(t0 + (w["fim"] - ini) / vel, 3), "quem": quem} for w in pal]
    falas.append({"quem": quem, "inicio": round(t0, 3), "fim": round(t0 + (fim - ini) / vel, 3)})
    som.extend([0] * int(SR * .16))
som.extend([0] * int(SR * .7))
with wave.open(str(P / "som" / "voz.wav"), "wb") as f:
    f.setparams((1, 2, SR, 0, "NONE", ""))
    f.writeframes(som.tobytes())
(P / "som" / "palavras.json").write_text(json.dumps(W, ensure_ascii=False))
(P / "som" / "tempo.json").write_text(json.dumps({"dur": len(som) / SR, "falas": falas}))
print("%.1f s" % (len(som) / SR), falas)
