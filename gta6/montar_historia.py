"""
Pipeline completa para montar vídeos de história no estilo @ecoemcena.
Gera cenas com personagens chibi + fundo ilustrado + texto + efeitos.
Monta vídeo final com narração.
"""
import os, sys, json, subprocess, time, random, math, urllib.parse
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path

BASE = Path(__file__).resolve().parent
FONTES_DIR = BASE / "fontes"

# ===== FONTS =====
def get_font(size, bold=True):
    paths = [
        os.path.expanduser("~/Library/Fonts/Inter-ExtraBold.ttf"),
        os.path.expanduser("~/Library/Fonts/Inter-Black.ttf"),
        os.path.expanduser("~/Library/Fonts/Inter-Bold.ttf"),
        "/usr/share/fonts/truetype/inter-zorin-os/Inter-Bold.ttf",
    ]
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

# ===== CHARACTER DRAWING =====
SKIN = (240, 215, 190)
OL = (35, 30, 25)

def _e(d, cx, cy, rx, ry, fill, ol=OL, w=5):
    d.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], fill=fill, outline=ol, width=w)

def _r(d, x, y, w, h, fill, ol=OL, lw=5, r=6):
    d.rounded_rectangle([x, y, x+w, y+h], radius=r, fill=fill, outline=ol, width=lw)

def draw_char(img, cx, cy, s=1.0, hair_c=(139,69,19), hair_s="bob",
              shirt_c=(220,160,180), pants_c=(55,55,75),
              expr="neutral", tears=False):
    d = ImageDraw.Draw(img)
    hr = int(100*s)

    # Body
    bw, bh = int(65*s), int(80*s)
    bx, by = cx-bw//2, cy+hr-int(15*s)
    _r(d, bx, by, bw, bh, shirt_c, r=int(10*s))
    # Arms
    aw, ah = int(18*s), int(50*s)
    _r(d, bx-aw+int(5*s), by+int(10*s), aw, ah, shirt_c, r=int(8*s))
    _r(d, bx+bw-int(5*s), by+int(10*s), aw, ah, shirt_c, r=int(8*s))
    # Hands
    _e(d, bx-aw+int(5*s)+aw//2, by+int(10*s)+ah, int(10*s), int(10*s), SKIN)
    _e(d, bx+bw-int(5*s)+aw//2, by+int(10*s)+ah, int(10*s), int(10*s), SKIN)
    # Legs
    lw, lh = int(22*s), int(45*s)
    ly = by+bh-3
    _r(d, cx-int(22*s), ly, lw, lh, pants_c, r=int(5*s))
    _r(d, cx+int(2*s), ly, lw, lh, pants_c, r=int(5*s))
    # Shoes
    sy = ly+lh-3
    _r(d, cx-int(24*s), sy, int(26*s), int(14*s), (50,42,38), r=int(6*s))
    _r(d, cx+int(0*s), sy, int(26*s), int(14*s), (50,42,38), r=int(6*s))

    # Head
    _e(d, cx, cy, hr, int(hr*0.95), SKIN)

    # Hair
    if hair_s == "bob":
        d.pieslice([cx-hr-int(8*s), cy-hr-int(20*s), cx+hr+int(8*s), cy+int(10*s)],
                   start=180, end=0, fill=hair_c, outline=OL, width=5)
        sw2 = int(28*s)
        _r(d, cx-hr-int(5*s), cy-int(5*s), sw2, int(70*s), hair_c, r=int(10*s))
        _r(d, cx+hr-sw2+int(5*s), cy-int(5*s), sw2, int(70*s), hair_c, r=int(10*s))
        d.pieslice([cx-int(60*s), cy-int(45*s), cx+int(60*s), cy-int(45*s)+int(50*s)],
                   start=0, end=180, fill=hair_c, outline=None)
    elif hair_s == "spiky":
        d.pieslice([cx-hr-int(8*s), cy-hr-int(25*s), cx+hr+int(8*s), cy],
                   start=180, end=0, fill=hair_c, outline=OL, width=5)
        for sx, sy2 in [(-50,-100),(-25,-115),(0,-120),(25,-115),(50,-100),(-65,-80),(65,-80)]:
            pts = [(cx+int((sx-15)*s), cy+int(sy2*s)+int(30*s)),
                   (cx+int(sx*s), cy+int(sy2*s)-int(5*s)),
                   (cx+int((sx+15)*s), cy+int(sy2*s)+int(30*s))]
            d.polygon(pts, fill=hair_c, outline=OL, width=3)
    elif hair_s == "short":
        d.pieslice([cx-hr-int(5*s), cy-hr-int(15*s), cx+hr+int(5*s), cy+int(5*s)],
                   start=180, end=0, fill=hair_c, outline=OL, width=5)

    # Eyes
    ey = cy+int(10*s)
    es = int(32*s)
    _e(d, cx-es, ey, int(16*s), int(14*s), (255,255,255), OL, 3)
    _e(d, cx+es, ey, int(16*s), int(14*s), (255,255,255), OL, 3)
    _e(d, cx-es, ey+int(2*s), int(11*s), int(11*s), (30,30,30), None, 0)
    _e(d, cx+es, ey+int(2*s), int(11*s), int(11*s), (30,30,30), None, 0)
    _e(d, cx-es+int(4*s), ey-int(2*s), int(4*s), int(4*s), (255,255,255), None, 0)
    _e(d, cx+es+int(4*s), ey-int(2*s), int(4*s), int(4*s), (255,255,255), None, 0)

    # Brows + Mouth
    by2 = ey-int(20*s)
    bl = int(20*s)
    if expr == "sad":
        d.line([(cx-es-bl//2, by2-int(5*s)), (cx-es+bl//2, by2+int(3*s))], fill=OL, width=int(4*s))
        d.line([(cx+es-bl//2, by2+int(3*s)), (cx+es+bl//2, by2-int(5*s))], fill=OL, width=int(4*s))
        my = cy+int(38*s)
        d.arc([cx-int(14*s), my+int(2*s), cx+int(14*s), my+int(18*s)], start=190, end=350, fill=OL, width=int(4*s))
    elif expr == "happy":
        my = cy+int(38*s)
        d.arc([cx-int(18*s), my-int(8*s), cx+int(18*s), my+int(12*s)], start=10, end=170, fill=OL, width=int(4*s))
    elif expr == "surprised":
        d.arc([cx-es-bl//2, by2-int(8*s), cx-es+bl//2, by2+int(5*s)], start=0, end=180, fill=OL, width=int(3*s))
        d.arc([cx+es-bl//2, by2-int(8*s), cx+es+bl//2, by2+int(5*s)], start=0, end=180, fill=OL, width=int(3*s))
        my = cy+int(38*s)
        _e(d, cx, my+int(5*s), int(10*s), int(12*s), (80,40,40), OL, 3)
    elif expr == "angry":
        d.line([(cx-es-bl//2, by2+int(3*s)), (cx-es+bl//2, by2-int(5*s))], fill=OL, width=int(4*s))
        d.line([(cx+es-bl//2, by2-int(5*s)), (cx+es+bl//2, by2+int(3*s))], fill=OL, width=int(4*s))
        my = cy+int(38*s)
        d.line([(cx-int(12*s), my), (cx+int(12*s), my)], fill=OL, width=int(3*s))
    else:
        my = cy+int(38*s)
        d.line([(cx-int(12*s), my), (cx+int(12*s), my)], fill=OL, width=int(3*s))

    # Blush
    if expr in ("sad","happy","surprised"):
        for bx2 in [-es, es]:
            _e(d, cx+bx2, cy+int(25*s), int(14*s), int(7*s), (255,190,180,120), None, 0)

    # Tears
    if tears:
        for tx in [-es, es]:
            for i in range(3):
                _e(d, cx+tx-int(2*s), ey+int(18*s)+i*int(12*s), int(4*s), int(6*s), (130,190,255), None, 0)

    # Freckles
    for fx, fy in [(-15,-2),(-10,3),(-5,-1),(5,-2),(10,3),(15,-1)]:
        d.ellipse([cx+int(fx*s)-2, cy+int(20*s)+int(fy*s)-2, cx+int(fx*s)+2, cy+int(20*s)+int(fy*s)+2],
                  fill=(210,180,155))

LUCIA = dict(hair_c=(160,82,35), hair_s="bob", shirt_c=(230,145,165), pants_c=(55,50,80))
JASON = dict(hair_c=(50,45,35), hair_s="spiky", shirt_c=(75,125,80), pants_c=(60,60,75))
TOMAS = dict(hair_c=(110,75,45), hair_s="short", shirt_c=(110,155,210), pants_c=(65,60,70))


def add_ground_gradient(img, ground_y=1200):
    """Add dark gradient at bottom for text readability."""
    overlay = Image.new("RGBA", img.size, (0,0,0,0))
    d = ImageDraw.Draw(overlay)
    for y in range(ground_y, img.height):
        alpha = min(200, int((y - ground_y) / (img.height - ground_y) * 200))
        d.line([(0,y),(img.width,y)], fill=(15,12,10,alpha))
    return Image.alpha_composite(img, overlay)


def add_rain(img, n=200, seed=42):
    d = ImageDraw.Draw(img)
    rng = random.Random(seed)
    for _ in range(n):
        x, y = rng.randint(0,img.width), rng.randint(0,img.height)
        ln = rng.randint(20,50)
        d.line([(x,y),(x-2,y+ln)], fill=(200,220,255,80), width=1)


def text_bottom(img, text, highlight=None, size=120):
    d = ImageDraw.Draw(img)
    f = get_font(size)
    words = text.upper().split()
    sp = 25
    tw = sum(d.textlength(w, font=f) for w in words) + (len(words)-1)*sp
    x = (img.width - tw) / 2
    y = img.height - 400
    for w in words:
        c = (255,195,50) if highlight and w == highlight.upper() else (255,255,255)
        for dx,dy in [(4,4),(4,0),(0,4),(-2,-2)]:
            d.text((x+dx, y+dy), w, font=f, fill=(0,0,0,220))
        d.text((x,y), w, font=f, fill=c)
        x += d.textlength(w, font=f) + sp


def pill(img, text, y=100, size=52):
    d = ImageDraw.Draw(img)
    f = get_font(size)
    bb = d.textbbox((0,0), text, font=f)
    tw, th = bb[2]-bb[0], bb[3]-bb[1]
    px, py = 35, 18
    rx = (img.width-tw)/2-px
    d.rounded_rectangle([rx, y, rx+tw+2*px, y+th+2*py], radius=28, fill=(25,22,18,230))
    d.text((rx+px, y+py), text, font=f, fill=(255,255,255))


def speech_bubble(img, text, x, y, size=34, max_w=380):
    d = ImageDraw.Draw(img)
    f = get_font(size)
    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=f) > max_w:
            if cur: lines.append(cur)
            cur = w
        else:
            cur = t
    if cur: lines.append(cur)
    lh = size + 10
    total_h = lh * len(lines)
    mw = max(d.textlength(l, font=f) for l in lines) if lines else 100
    px, py = 25, 18
    bx = x - mw/2 - px
    by2 = y
    bw = mw + 2*px
    bh = total_h + 2*py
    d.rounded_rectangle([bx, by2, bx+bw, by2+bh], radius=20, fill=(255,255,255), outline=OL, width=3)
    d.polygon([(x-15, by2+bh-5), (x+15, by2+bh-5), (x, by2+bh+25)], fill=(255,255,255), outline=OL, width=2)
    for i, line in enumerate(lines):
        lw2 = d.textlength(line, font=f)
        d.text((x-lw2/2, by2+py+i*lh), line, font=f, fill=(30,30,30))


def make_scene(bg_path, chars, text_cfg=None, pill_cfg=None, bubble_cfg=None,
               rain=True, rain_seed=42, out=None):
    if bg_path and os.path.exists(bg_path):
        img = Image.open(bg_path).convert("RGBA").resize((1080,1920), Image.LANCZOS)
        dark = Image.new("RGBA", img.size, (0,0,0,50))
        img = Image.alpha_composite(img, dark)
    else:
        img = Image.new("RGBA", (1080,1920), (45,40,55))

    # Characters positioned at bottom third
    for c in chars:
        p = c.get("p", LUCIA)
        draw_char(img, c["x"], c["y"], s=c.get("s",1.4),
                  expr=c.get("expr","neutral"), tears=c.get("tears",False), **p)

    img = add_ground_gradient(img, ground_y=1150)

    if rain:
        add_rain(img, seed=rain_seed)

    if bubble_cfg:
        speech_bubble(img, bubble_cfg["text"], bubble_cfg["x"], bubble_cfg["y"])

    if pill_cfg:
        pill(img, pill_cfg["text"], y=pill_cfg.get("y",100))

    if text_cfg:
        text_bottom(img, text_cfg["text"], text_cfg.get("hl"), size=text_cfg.get("size", 120))

    if out:
        img.save(out)
    return img


# ===== BACKGROUND GENERATION =====
def gen_bg(prompt, output, seed=1000):
    url = f"https://image.pollinations.ai/prompt/{urllib.parse.quote(prompt)}?width=1080&height=1920&nologo=true&model=flux&seed={seed}"
    for attempt in range(3):
        result = subprocess.run(["curl", "-fsSL", "-o", output, url], capture_output=True)
        if os.path.exists(output) and os.path.getsize(output) > 5000:
            return True
        time.sleep(25)
    return False


BG_PROMPTS = {
    "cafe_rain": "anime style illustration of cozy cafe exterior at rainy night, brick wall warm glowing window, bus stop bench, cobblestone wet street, atmospheric, digital painting",
    "park_day": "anime style illustration of peaceful city park with bench and trees, sunny afternoon, warm light, green grass, digital painting, no people",
    "garage": "anime style illustration of auto repair garage interior, tools on walls, car lift, warm light, oil stains, industrial, digital painting, no people",
    "city_night": "anime style illustration of city street at night, neon signs, wet road reflections, moody atmosphere, digital painting, no people",
    "apartment": "anime style illustration of cozy apartment interior at night, warm lamp light, window with rain, sofa, homey feeling, digital painting, no people",
    "sunset": "anime style illustration of city rooftop at sunset, warm golden orange sky, silhouette buildings, beautiful evening, digital painting, no people",
}


# ===== VIDEO ASSEMBLY =====
def make_video(ep_dir, scenes_config):
    """
    scenes_config: list of dicts, each with:
      - bg: background key or path
      - chars: list of character configs
      - text/pill/bubble configs
      - duration: seconds for this scene (from audio timing)
    """
    ep_dir = Path(ep_dir)
    cenas_dir = ep_dir / "cenas"
    cenas_dir.mkdir(exist_ok=True)

    audio_path = ep_dir / "audio.mp3"
    palavras_path = ep_dir / "palavras.json"

    if not audio_path.exists():
        print(f"ERROR: {audio_path} not found")
        return

    # Generate scene images
    for i, scene in enumerate(scenes_config):
        out_path = cenas_dir / f"scene_{i:02d}.png"
        bg_key = scene.get("bg", "cafe_rain")
        bg_path = cenas_dir / f"bg_{bg_key}.png"

        # Use cached bg or generate
        if not bg_path.exists() and bg_key in BG_PROMPTS:
            print(f"  Generating background: {bg_key}")
            gen_bg(BG_PROMPTS[bg_key], str(bg_path), seed=1000+i)

        make_scene(
            bg_path=str(bg_path) if bg_path.exists() else None,
            chars=scene.get("chars", []),
            text_cfg=scene.get("text"),
            pill_cfg=scene.get("pill"),
            bubble_cfg=scene.get("bubble"),
            rain=scene.get("rain", True),
            rain_seed=i*17+42,
            out=str(out_path)
        )
        print(f"  Scene {i}: {out_path.name}")

    # Build video from scenes + audio using ffmpeg
    # Create concat file with durations
    palavras = json.loads(palavras_path.read_text()) if palavras_path.exists() else []

    # Get total audio duration
    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(audio_path)],
        capture_output=True, text=True
    )
    total_dur = float(probe.stdout.strip())

    # Calculate scene durations based on triggers
    n_scenes = len(scenes_config)
    triggers = []
    for sc in scenes_config:
        t = sc.get("trigger_time", None)
        if t is not None:
            triggers.append(t)

    if triggers:
        durations = []
        for i in range(len(triggers)):
            if i == 0:
                durations.append(triggers[0])
            else:
                durations.append(triggers[i] - triggers[i-1])
        durations.append(total_dur - triggers[-1])
    else:
        dur_each = total_dur / n_scenes
        durations = [dur_each] * n_scenes

    # Create ffmpeg concat file
    concat_file = cenas_dir / "concat.txt"
    with open(concat_file, "w") as f:
        for i in range(n_scenes):
            scene_path = cenas_dir / f"scene_{i:02d}.png"
            f.write(f"file '{scene_path}'\n")
            f.write(f"duration {durations[i]:.3f}\n")
        # Last image needs to be repeated
        f.write(f"file '{cenas_dir / f'scene_{n_scenes-1:02d}.png'}'\n")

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
    print(f"  Building video: {output}")
    subprocess.run(cmd, capture_output=True)

    if output.exists():
        size_mb = output.stat().st_size / 1024 / 1024
        print(f"  Done! {output} ({size_mb:.1f}MB)")
    else:
        print("  ERROR: Video build failed")


if __name__ == "__main__":
    # Test
    make_scene(
        bg_path="/tmp/bg_cafe_frontal.png",
        chars=[
            {"p": LUCIA, "x": 340, "y": 820, "s": 1.5, "expr": "sad", "tears": True},
            {"p": JASON, "x": 740, "y": 820, "s": 1.5, "expr": "neutral"},
        ],
        text_cfg={"text": "eu te amo", "hl": "amo"},
        pill_cfg={"text": "ELA DISSE PRO EX..."},
        rain=True,
        out="/tmp/scene_final_test.png"
    )
    print("Test scene saved")
