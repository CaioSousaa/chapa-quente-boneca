"""
Constrói os episódios 21 e 22 com animação frame-a-frame.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from animar import build_animated_video, LUCIA, JASON, TOMAS

BASE = Path(__file__).resolve().parent

# Character Y position: feet touch the ground
GY = 1380  # ground Y in output coordinates (1080x1920)
GY_CHILD = 1400  # slightly lower for smaller child character
# Scale: 1.8 makes characters large and prominent like ecoemcena
CS = 1.8  # character scale
CS_SOLO = 2.0  # scale for solo scenes
CS_CHILD = 1.1  # child scale

# ===== EPISODE 21: Lucia disse "eu te amo" =====
EP21_SCENES = [
    {
        "t": 0.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 320, "y": GY, "s": CS, "expr": "sad", "tears": True},
            {"p": JASON, "x": 760, "y": GY, "s": CS, "expr": "neutral"},
        ],
        "text": {"text": "eu te amo", "hl": "amo"},
        "bubble": {"text": "Eu te amo.", "char_idx": 0},
        "pill": {"text": "ELA DISSE PRO EX..."},
        "rain": True,
    },
    {
        "t": 8.5,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 350, "y": GY, "s": CS, "expr": "sad"},
            {"p": JASON, "x": 730, "y": GY, "s": CS, "expr": "sad"},
        ],
        "text": {"text": "ele ficou quieto", "hl": "quieto"},
        "rain": True,
    },
    {
        "t": 15.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": LUCIA, "x": 350, "y": GY, "s": CS, "expr": "happy"},
            {"p": JASON, "x": 730, "y": GY, "s": CS, "expr": "happy"},
        ],
        "text": {"text": "vida diferente", "hl": "diferente"},
        "pill": {"text": "DESDE O PRIMEIRO DIA"},
        "rain": False,
    },
    {
        "t": 22.0,
        "bg_file": "city_night.png",
        "chars": [
            {"p": JASON, "x": 540, "y": GY, "s": CS_SOLO, "expr": "sad"},
        ],
        "text": {"text": "arrastar pro fundo", "hl": "fundo"},
        "rain": True,
    },
    {
        "t": 30.0,
        "bg_file": "garage.png",
        "chars": [
            {"p": LUCIA, "x": 320, "y": GY, "s": CS, "expr": "angry"},
            {"p": JASON, "x": 760, "y": GY, "s": CS, "expr": "sad"},
        ],
        "text": {"text": "na oficina", "hl": "oficina"},
        "pill": {"text": "NO DIA SEGUINTE"},
        "rain": False,
    },
    {
        "t": 38.0,
        "bg_file": "garage.png",
        "chars": [
            {"p": LUCIA, "x": 460, "y": GY, "s": CS_SOLO, "expr": "angry"},
        ],
        "text": {"text": "não vou embora", "hl": "embora"},
        "bubble": {"text": "Eu não vou embora!", "char_idx": 0},
        "rain": False,
    },
    {
        "t": 48.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": GY, "s": CS, "expr": "sad", "tears": True},
            {"p": JASON, "x": 700, "y": GY, "s": CS, "expr": "sad", "tears": True},
        ],
        "text": {"text": "concreto e solidão", "hl": "solidão"},
        "rain": True,
    },
    {
        "t": 60.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": GY, "s": CS, "expr": "happy"},
            {"p": JASON, "x": 700, "y": GY, "s": CS, "expr": "happy"},
        ],
        "text": {"text": "salva esse vídeo", "hl": "salva"},
        "pill": {"text": "ELE FEZ A ESCOLHA CERTA?"},
        "rain": False,
    },
]

# ===== EPISODE 22: Jason descobre sobre Tomas =====
EP22_SCENES = [
    {
        "t": 0.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": GY, "s": CS_SOLO, "expr": "surprised"},
        ],
        "text": {"text": "tinha um filho", "hl": "filho"},
        "rain": False,
    },
    {
        "t": 8.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": LUCIA, "x": 350, "y": GY, "s": CS, "expr": "sad"},
            {"p": JASON, "x": 730, "y": GY, "s": CS, "expr": "surprised"},
        ],
        "text": {"text": "o nome Tomas", "hl": "Tomas"},
        "bubble": {"text": "O nome dele é Tomas.", "char_idx": 0},
        "rain": False,
    },
    {
        "t": 16.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": GY, "s": CS_SOLO, "expr": "sad"},
        ],
        "text": {"text": "olhando pro chão", "hl": "chão"},
        "rain": False,
    },
    {
        "t": 23.0,
        "bg_file": "city_night.png",
        "chars": [
            {"p": LUCIA, "x": 350, "y": GY, "s": CS, "expr": "angry"},
            {"p": JASON, "x": 730, "y": GY, "s": CS, "expr": "neutral"},
        ],
        "text": {"text": "fugas e roubos", "hl": "roubos"},
        "pill": {"text": "TUDO QUE PASSARAM"},
        "rain": True,
    },
    {
        "t": 30.0,
        "bg_file": "cafe_rain.png",
        "chars": [
            {"p": LUCIA, "x": 370, "y": GY, "s": CS, "expr": "sad"},
            {"p": TOMAS, "x": 650, "y": GY_CHILD, "s": CS_CHILD, "expr": "happy"},
        ],
        "text": {"text": "ela era mãe", "hl": "mãe"},
        "rain": True,
    },
    {
        "t": 36.0,
        "bg_file": "park_day.png",
        "chars": [
            {"p": JASON, "x": 540, "y": GY, "s": CS_SOLO, "expr": "neutral"},
        ],
        "text": {"text": "faz isso direito", "hl": "direito"},
        "bubble": {"text": "A gente faz isso direito.", "char_idx": 0},
        "rain": False,
    },
    {
        "t": 48.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 300, "y": GY, "s": CS, "expr": "happy"},
            {"p": JASON, "x": 680, "y": GY, "s": CS, "expr": "happy"},
            {"p": TOMAS, "x": 490, "y": GY_CHILD, "s": CS_CHILD, "expr": "happy"},
        ],
        "text": {"text": "vale a pena tentar", "hl": "tentar"},
        "pill": {"text": "A FAMÍLIA QUE ELE NUNCA TEVE"},
        "rain": False,
    },
    {
        "t": 58.0,
        "bg_file": "sunset.png",
        "chars": [
            {"p": LUCIA, "x": 380, "y": GY, "s": CS, "expr": "happy"},
            {"p": JASON, "x": 700, "y": GY, "s": CS, "expr": "happy"},
        ],
        "text": {"text": "salva essa história", "hl": "salva"},
        "pill": {"text": "ELE MERECEU ESSA CHANCE?"},
        "rain": False,
    },
]


if __name__ == "__main__":
    import sys
    eps = sys.argv[1:] if len(sys.argv) > 1 else ["21", "22"]

    if "21" in eps:
        print("=" * 50)
        print("EPISODE 21: Historia Lucia Ex (ANIMATED)")
        print("=" * 50)
        ep_dir = BASE / "episodios" / "21-historia-lucia-ex"
        build_animated_video(str(ep_dir), EP21_SCENES)

    if "22" in eps:
        print()
        print("=" * 50)
        print("EPISODE 22: Historia Jason Sozinho (ANIMATED)")
        print("=" * 50)
        ep_dir = BASE / "episodios" / "22-historia-jason-sozinho"
        build_animated_video(str(ep_dir), EP22_SCENES)
