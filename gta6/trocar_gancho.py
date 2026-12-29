#!/usr/bin/env python3
"""Replace only the first sentence (the hook) of an already narrated episode, to save ElevenLabs credits.

Usage: python3 gta6/trocar_gancho.py gta6/episodios/<ep> [sentences_to_replace=1] [voice_preset=gta6]
Needs gancho.txt (as shown in captions) and gancho-voz.txt (phonetic, same word count) in the episode.
Narrates only the hook with ferramentas/tts.py, then splices it before the second sentence of the old
audio and shifts palavras.json. Keeps backups as *.antes-gancho.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NICHO = sys.argv[3] if len(sys.argv) > 3 else "gta6"  # voice preset in vozes/config.json
ep = (RAIZ / sys.argv[1]).resolve() if not Path(sys.argv[1]).is_absolute() else Path(sys.argv[1])
g_txt = (ep / "gancho.txt").read_text().strip()
g_voz = (ep / "gancho-voz.txt").read_text().strip()
assert len(g_txt.split()) == len(g_voz.split()), "gancho.txt e gancho-voz.txt com número de palavras diferente"

tmp = ep / "trabalho-gancho"
tmp.mkdir(exist_ok=True)
(tmp / "roteiro.txt").write_text(g_txt + "\n")
(tmp / "voz.txt").write_text(g_voz + "\n")
subprocess.run([sys.executable, str(RAIZ / "ferramentas/tts.py"), NICHO, str(tmp.relative_to(RAIZ))], cwd=RAIZ, check=True)

base = ep / "palavras.json.antes-gancho"  # on a second swap, cut the original narration, not the spliced one
pal = json.loads((base if base.exists() else ep / "palavras.json").read_text())
FRASES = int(sys.argv[2]) if len(sys.argv) > 2 else 1  # how many opening sentences the new hook replaces
fins = [k for k, p in enumerate(pal) if p["palavra"].rstrip().endswith((".", "?", "!"))]
i = fins[FRASES - 1]
corte = pal[i + 1]["inicio"] - 0.05
hook = json.loads((tmp / "palavras.json").read_text())
gap = 0.12
fim_hook = hook[-1]["fim"] + gap
desloc = fim_hook - corte

for f in ("audio.mp3", "palavras.json", "roteiro.txt", "voz.txt"):
    b = ep / (f + ".antes-gancho")
    if not b.exists():
        shutil.copy(ep / f, b)

orig = ep / "audio.mp3.antes-gancho"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "audio.mp3"), "-ss", f"{corte:.3f}", "-i", str(orig),
                "-filter_complex", f"[0:a]atrim=0:{fim_hook:.3f},apad=whole_dur={fim_hook:.3f}[a0];[a0][1:a]concat=n=2:v=0:a=1[a]",
                "-map", "[a]", "-c:a", "libmp3lame", "-q:a", "2", str(ep / "audio.mp3")], check=True)
novo = hook + [dict(p, inicio=p["inicio"] + desloc, fim=p["fim"] + desloc) for p in pal[i + 1:]]
(ep / "palavras.json").write_text(json.dumps(novo, ensure_ascii=False))

def troca(arq, nova):
    t = (ep / (arq + ".antes-gancho")).read_text().strip()
    k = -1
    for _ in range(FRASES):
        k = min(j for j in (t.find(c, k + 1) for c in ".?!") if j >= 0)
    (ep / arq).write_text(nova + t[k + 1:] + "\n")

troca("roteiro.txt", g_txt)
troca("voz.txt", g_voz)
print(f"gancho trocado: {len(hook)} palavras novas, duração muda {desloc:+.2f} s, total {novo[-1]['fim']:.1f} s")
