"""
Monta os episódios 21 e 22 no estilo @ecoemcena.
Gera cenas com personagens chibi + fundos + texto + efeitos.
"""
import os, json, subprocess
from pathlib import Path

# Import from montar_historia
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from montar_historia import (make_scene, LUCIA, JASON, TOMAS, get_font)

BASE = Path(__file__).resolve().parent
BG = BASE / "fontes" / "bgs"

def build_episode(ep_num, ep_name, scenes_config):
    ep_dir = BASE / "episodios" / ep_name
    cenas_dir = ep_dir / "cenas"
    cenas_dir.mkdir(parents=True, exist_ok=True)

    audio_path = ep_dir / "audio.mp3"
    if not audio_path.exists():
        print(f"ERROR: {audio_path} not found")
        return

    # Get audio duration
    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(audio_path)],
        capture_output=True, text=True
    )
    total_dur = float(probe.stdout.strip())
    print(f"EP{ep_num}: audio={total_dur:.1f}s, {len(scenes_config)} scenes")

    # Generate scene images
    for i, sc in enumerate(scenes_config):
        out = cenas_dir / f"scene_{i:02d}.png"
        bg_file = BG / sc.get("bg_file", "cafe_rain.png")

        make_scene(
            bg_path=str(bg_file) if bg_file.exists() else None,
            chars=sc.get("chars", []),
            text_cfg=sc.get("text"),
            pill_cfg=sc.get("pill"),
            bubble_cfg=sc.get("bubble"),
            rain=sc.get("rain", True),
            rain_seed=i*17+ep_num*100,
            out=str(out)
        )
        print(f"  Scene {i}: {out.name}")

    # Calculate durations from trigger times
    triggers = [sc.get("t", 0) for sc in scenes_config]
    durations = []
    for i in range(len(triggers)):
        if i < len(triggers) - 1:
            durations.append(triggers[i+1] - triggers[i])
        else:
            durations.append(total_dur - triggers[i])

    # Create ffmpeg concat file
    concat_file = cenas_dir / "concat.txt"
    with open(concat_file, "w") as f:
        for i in range(len(scenes_config)):
            scene_path = cenas_dir / f"scene_{i:02d}.png"
            f.write(f"file '{scene_path}'\n")
            f.write(f"duration {durations[i]:.3f}\n")
        f.write(f"file '{cenas_dir / f'scene_{len(scenes_config)-1:02d}.png'}'\n")

    # Build video
    output = ep_dir / "final.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_file),
        "-i", str(audio_path),
        "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:-1:-1,fps=30",
        "-c:v", "libx264", "-preset", "medium", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k",
        "-shortest",
        "-pix_fmt", "yuv420p",
        str(output)
    ]
    print(f"  Building video...")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  FFMPEG ERROR: {r.stderr[-500:]}")

    if output.exists():
        size_mb = output.stat().st_size / 1024 / 1024
        dur_check = subprocess.run(
            ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(output)],
            capture_output=True, text=True
        )
        print(f"  Done! {output} ({size_mb:.1f}MB, {dur_check.stdout.strip()}s)")
    else:
        print("  ERROR: Video build failed")


# ===== EPISODE 21: Lucia + Jason love story =====
EP21_SCENES = [
    {
        "t": 0.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 340, "y": 820, "s": 1.5, "expr": "sad", "tears": True},
            {"p": JASON, "x": 740, "y": 820, "s": 1.5, "expr": "neutral"},
        ],
        "text": {"text": "eu te amo", "hl": "amo"},
        "bubble": {"text": "Eu te amo", "x": 340, "y": 500},
        "rain": True,
    },
    {
        "t": 8.5,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 340, "y": 820, "s": 1.5, "expr": "sad"},
            {"p": JASON, "x": 740, "y": 820, "s": 1.5, "expr": "sad"},
        ],
        "text": {"text": "ele ficou quieto", "hl": "quieto"},
        "rain": True,
    },
    {
        "t": 15.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": 820, "s": 1.5, "expr": "happy"},
            {"p": JASON, "x": 700, "y": 820, "s": 1.5, "expr": "happy"},
        ],
        "text": {"text": "vida diferente", "hl": "diferente"},
        "pill": {"text": "DESDE O PRIMEIRO DIA"},
        "rain": False,
    },
    {
        "t": 22.0,
        "bg_file": "city_night.png",
        "chars": [
            {"p": JASON, "x": 540, "y": 820, "s": 1.6, "expr": "sad"},
        ],
        "text": {"text": "arrastar pro fundo", "hl": "fundo"},
        "rain": True,
    },
    {
        "t": 30.0,
        "bg_file": "garage.png",
        "chars": [
            {"p": LUCIA, "x": 340, "y": 820, "s": 1.5, "expr": "angry"},
            {"p": JASON, "x": 740, "y": 820, "s": 1.5, "expr": "sad"},
        ],
        "text": {"text": "na oficina", "hl": "oficina"},
        "pill": {"text": "NO DIA SEGUINTE"},
        "rain": False,
    },
    {
        "t": 38.0,
        "bg_file": "garage.png",
        "chars": [
            {"p": LUCIA, "x": 400, "y": 820, "s": 1.5, "expr": "angry"},
        ],
        "text": {"text": "não vou embora", "hl": "embora"},
        "bubble": {"text": "Eu não vou embora!", "x": 400, "y": 480},
        "rain": False,
    },
    {
        "t": 48.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 420, "y": 820, "s": 1.5, "expr": "sad", "tears": True},
            {"p": JASON, "x": 660, "y": 820, "s": 1.5, "expr": "sad", "tears": True},
        ],
        "text": {"text": "concreto e solidão", "hl": "solidão"},
        "rain": True,
    },
    {
        "t": 60.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 420, "y": 820, "s": 1.5, "expr": "happy"},
            {"p": JASON, "x": 660, "y": 820, "s": 1.5, "expr": "happy"},
        ],
        "text": {"text": "salva esse vídeo", "hl": "salva"},
        "pill": {"text": "ELE FEZ A ESCOLHA CERTA?"},
        "rain": False,
    },
]

# ===== EPISODE 22: Jason discovers Tomas =====
EP22_SCENES = [
    {
        "t": 0.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": 820, "s": 1.6, "expr": "surprised"},
        ],
        "text": {"text": "tinha um filho", "hl": "filho"},
        "rain": False,
    },
    {
        "t": 8.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": 820, "s": 1.5, "expr": "sad"},
            {"p": JASON, "x": 700, "y": 820, "s": 1.5, "expr": "surprised"},
        ],
        "text": {"text": "o nome Tomas", "hl": "Tomas"},
        "bubble": {"text": "O nome dele é Tomas", "x": 380, "y": 480},
        "rain": False,
    },
    {
        "t": 16.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": 820, "s": 1.6, "expr": "sad"},
        ],
        "text": {"text": "olhando pro chão", "hl": "chão"},
        "rain": False,
    },
    {
        "t": 23.0,
        "bg_file": "city_night.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": 820, "s": 1.4, "expr": "angry"},
            {"p": JASON, "x": 700, "y": 820, "s": 1.4, "expr": "neutral"},
        ],
        "text": {"text": "fugas e roubos", "hl": "roubos"},
        "pill": {"text": "TUDO QUE PASSARAM"},
        "rain": True,
    },
    {
        "t": 30.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 400, "y": 820, "s": 1.5, "expr": "sad"},
            {"p": TOMAS, "x": 580, "y": 960, "s": 0.9, "expr": "happy"},
        ],
        "text": {"text": "ela era mãe", "hl": "mãe"},
        "rain": True,
    },
    {
        "t": 36.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": 800, "s": 1.6, "expr": "neutral"},
        ],
        "text": {"text": "faz isso direito", "hl": "direito"},
        "bubble": {"text": "A gente faz isso direito", "x": 540, "y": 460},
        "rain": False,
    },
    {
        "t": 48.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 350, "y": 820, "s": 1.4, "expr": "happy"},
            {"p": JASON, "x": 600, "y": 820, "s": 1.4, "expr": "happy"},
            {"p": TOMAS, "x": 475, "y": 960, "s": 0.9, "expr": "happy"},
        ],
        "text": {"text": "vale a pena tentar", "hl": "tentar"},
        "pill": {"text": "A FAMÍLIA QUE ELE NUNCA TEVE"},
        "rain": False,
    },
    {
        "t": 58.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 420, "y": 820, "s": 1.5, "expr": "happy"},
            {"p": JASON, "x": 660, "y": 820, "s": 1.5, "expr": "happy"},
        ],
        "text": {"text": "salva essa história", "hl": "salva"},
        "pill": {"text": "ELE MERECEU ESSA CHANCE?"},
        "rain": False,
    },
]


if __name__ == "__main__":
    print("=" * 50)
    print("Building Episode 21: Historia Lucia Ex")
    print("=" * 50)
    build_episode(21, "21-historia-lucia-ex", EP21_SCENES)

    print()
    print("=" * 50)
    print("Building Episode 22: Historia Jason Sozinho")
    print("=" * 50)
    build_episode(22, "22-historia-jason-sozinho", EP22_SCENES)
