"""
Desenha personagens chibi no estilo @ecoemcena e monta cenas completas.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, os, random

SKIN = (240, 215, 190)
OUTLINE = (35, 30, 25)
OW = 5

def _ellipse(draw, cx, cy, rx, ry, fill, outline=OUTLINE, width=OW):
    draw.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], fill=fill, outline=outline, width=width)

def _rect(draw, x, y, w, h, fill, outline=OUTLINE, width=OW, radius=6):
    draw.rounded_rectangle([x, y, x+w, y+h], radius=radius, fill=fill, outline=outline, width=width)

def draw_character(img, cx, cy, scale=1.0, hair_color=(139,69,19), hair_style="bob",
                   shirt_color=(220,160,180), pants_color=(55,55,75),
                   expression="neutral", has_tears=False, flip=False):
    draw = ImageDraw.Draw(img)
    s = scale
    hr = int(100 * s)  # head radius - BIG

    # --- BODY ---
    bw, bh = int(65*s), int(80*s)
    bx = cx - bw//2
    by = cy + hr - int(15*s)
    _rect(draw, bx, by, bw, bh, shirt_color, radius=int(10*s))

    # Arms
    arm_w, arm_h = int(18*s), int(55*s)
    _rect(draw, bx - arm_w + int(5*s), by + int(8*s), arm_w, arm_h, shirt_color, radius=int(8*s))
    _rect(draw, bx + bw - int(5*s), by + int(8*s), arm_w, arm_h, shirt_color, radius=int(8*s))
    # Hands
    hand_r = int(10*s)
    _ellipse(draw, bx - arm_w + int(5*s) + arm_w//2, by + int(8*s) + arm_h, hand_r, hand_r, SKIN)
    _ellipse(draw, bx + bw - int(5*s) + arm_w//2, by + int(8*s) + arm_h, hand_r, hand_r, SKIN)

    # --- LEGS ---
    lw, lh = int(22*s), int(50*s)
    ly = by + bh - 3
    _rect(draw, cx - int(22*s), ly, lw, lh, pants_color, radius=int(5*s))
    _rect(draw, cx + int(2*s), ly, lw, lh, pants_color, radius=int(5*s))

    # Shoes
    sw, sh = int(26*s), int(16*s)
    sy = ly + lh - 3
    _rect(draw, cx - int(24*s), sy, sw, sh, (50,42,38), radius=int(6*s))
    _rect(draw, cx + int(0*s), sy, sw, sh, (50,42,38), radius=int(6*s))

    # --- HEAD ---
    _ellipse(draw, cx, cy, hr, int(hr*0.95), SKIN)

    # --- HAIR ---
    if hair_style == "bob":
        # Top cap
        draw.pieslice([cx-hr-int(8*s), cy-hr-int(20*s),
                       cx+hr+int(8*s), cy+int(10*s)],
                      start=180, end=0, fill=hair_color, outline=OUTLINE, width=OW)
        # Side panels
        side_w = int(28*s)
        side_h = int(70*s)
        _rect(draw, cx-hr-int(5*s), cy-int(5*s), side_w, side_h, hair_color, radius=int(10*s))
        _rect(draw, cx+hr-side_w+int(5*s), cy-int(5*s), side_w, side_h, hair_color, radius=int(10*s))
        # Bangs
        bang_y = cy - int(45*s)
        draw.pieslice([cx-int(60*s), bang_y, cx+int(60*s), bang_y+int(50*s)],
                      start=0, end=180, fill=hair_color, outline=None)

    elif hair_style == "spiky":
        draw.pieslice([cx-hr-int(8*s), cy-hr-int(25*s),
                       cx+hr+int(8*s), cy+int(0*s)],
                      start=180, end=0, fill=hair_color, outline=OUTLINE, width=OW)
        # Spikes
        spike_positions = [(-50, -100), (-25, -115), (0, -120), (25, -115), (50, -100),
                           (-65, -80), (65, -80)]
        for sx_off, sy_off in spike_positions:
            sx = cx + int(sx_off*s)
            sy = cy + int(sy_off*s)
            spike_h = int(30*s)
            spike_w = int(15*s)
            points = [(sx-spike_w, sy+spike_h), (sx, sy-int(5*s)), (sx+spike_w, sy+spike_h)]
            draw.polygon(points, fill=hair_color, outline=OUTLINE, width=3)

    elif hair_style == "short":
        draw.pieslice([cx-hr-int(5*s), cy-hr-int(15*s),
                       cx+hr+int(5*s), cy+int(5*s)],
                      start=180, end=0, fill=hair_color, outline=OUTLINE, width=OW)

    # --- FACE ---
    eye_y = cy + int(10*s)
    eye_sep = int(32*s)
    er = int(11*s)

    # Whites
    _ellipse(draw, cx-eye_sep, eye_y, int(16*s), int(14*s), (255,255,255), outline=OUTLINE, width=3)
    _ellipse(draw, cx+eye_sep, eye_y, int(16*s), int(14*s), (255,255,255), outline=OUTLINE, width=3)

    # Pupils
    _ellipse(draw, cx-eye_sep, eye_y+int(2*s), er, er, (30,30,30), outline=None, width=0)
    _ellipse(draw, cx+eye_sep, eye_y+int(2*s), er, er, (30,30,30), outline=None, width=0)

    # Shine
    shine_r = int(4*s)
    _ellipse(draw, cx-eye_sep+int(4*s), eye_y-int(2*s), shine_r, shine_r, (255,255,255), outline=None, width=0)
    _ellipse(draw, cx+eye_sep+int(4*s), eye_y-int(2*s), shine_r, shine_r, (255,255,255), outline=None, width=0)

    # Eyebrows
    brow_y = eye_y - int(20*s)
    brow_len = int(20*s)
    if expression == "sad":
        draw.line([(cx-eye_sep-brow_len//2, brow_y-int(5*s)), (cx-eye_sep+brow_len//2, brow_y+int(3*s))],
                  fill=OUTLINE, width=int(4*s))
        draw.line([(cx+eye_sep-brow_len//2, brow_y+int(3*s)), (cx+eye_sep+brow_len//2, brow_y-int(5*s))],
                  fill=OUTLINE, width=int(4*s))
    elif expression == "angry":
        draw.line([(cx-eye_sep-brow_len//2, brow_y+int(3*s)), (cx-eye_sep+brow_len//2, brow_y-int(5*s))],
                  fill=OUTLINE, width=int(4*s))
        draw.line([(cx+eye_sep-brow_len//2, brow_y-int(5*s)), (cx+eye_sep+brow_len//2, brow_y+int(3*s))],
                  fill=OUTLINE, width=int(4*s))
    elif expression == "surprised":
        draw.arc([cx-eye_sep-brow_len//2, brow_y-int(8*s), cx-eye_sep+brow_len//2, brow_y+int(5*s)],
                 start=0, end=180, fill=OUTLINE, width=int(3*s))
        draw.arc([cx+eye_sep-brow_len//2, brow_y-int(8*s), cx+eye_sep+brow_len//2, brow_y+int(5*s)],
                 start=0, end=180, fill=OUTLINE, width=int(3*s))

    # Mouth
    mouth_y = cy + int(38*s)
    if expression == "happy":
        draw.arc([cx-int(18*s), mouth_y-int(8*s), cx+int(18*s), mouth_y+int(12*s)],
                 start=10, end=170, fill=OUTLINE, width=int(4*s))
    elif expression in ("sad",):
        draw.arc([cx-int(14*s), mouth_y+int(2*s), cx+int(14*s), mouth_y+int(18*s)],
                 start=190, end=350, fill=OUTLINE, width=int(4*s))
    elif expression == "surprised":
        _ellipse(draw, cx, mouth_y+int(5*s), int(10*s), int(12*s), (80,40,40), outline=OUTLINE, width=3)
    else:
        draw.line([(cx-int(12*s), mouth_y), (cx+int(12*s), mouth_y)],
                  fill=OUTLINE, width=int(3*s))

    # Blush
    if expression in ("sad", "happy", "surprised"):
        blush_y = cy + int(25*s)
        blush_color = (255, 190, 180, 120)
        for bx_off in [-eye_sep, eye_sep]:
            _ellipse(draw, cx+bx_off, blush_y, int(14*s), int(7*s), blush_color, outline=None, width=0)

    # Tears
    if has_tears:
        for tx_off in [-eye_sep, eye_sep]:
            tear_x = cx + tx_off - int(2*s)
            tear_y = eye_y + int(18*s)
            for i in range(3):
                ty = tear_y + i * int(12*s)
                _ellipse(draw, tear_x, ty, int(4*s), int(6*s), (130,190,255), outline=None, width=0)

    # Freckles
    freckle_y = cy + int(20*s)
    freckle_color = (210, 180, 155)
    for fx, fy in [(-15,-2), (-10,3), (-5,-1), (5,-2), (10,3), (15,-1)]:
        draw.ellipse([cx+int(fx*s)-2, freckle_y+int(fy*s)-2,
                      cx+int(fx*s)+2, freckle_y+int(fy*s)+2],
                     fill=freckle_color)


# Character presets
LUCIA = dict(hair_color=(160, 82, 35), hair_style="bob", shirt_color=(230, 145, 165), pants_color=(55, 50, 80))
JASON = dict(hair_color=(50, 45, 35), hair_style="spiky", shirt_color=(75, 125, 80), pants_color=(60, 60, 75))
TOMAS_CHILD = dict(hair_color=(110, 75, 45), hair_style="short", shirt_color=(110, 155, 210), pants_color=(65, 60, 70))


def add_rain(img, intensity=200, seed=42):
    draw = ImageDraw.Draw(img)
    rng = random.Random(seed)
    for _ in range(intensity):
        x = rng.randint(0, img.width)
        y = rng.randint(0, img.height)
        length = rng.randint(20, 50)
        draw.line([(x, y), (x-2, y+length)], fill=(200,220,255,100), width=1)


def add_text_bottom(img, text, highlight_word=None, font_size=72, y_offset=0):
    draw = ImageDraw.Draw(img)
    font_path = os.path.expanduser("~/Library/Fonts/Inter-Bold.ttf")
    if not os.path.exists(font_path):
        font_path = "/usr/share/fonts/truetype/inter-zorin-os/Inter-Bold.ttf"
    try:
        font = ImageFont.truetype(font_path, font_size)
    except:
        font = ImageFont.load_default()

    words = text.upper().split()
    space = 18
    total_w = sum(draw.textlength(w, font=font) for w in words) + (len(words)-1) * space
    x = (img.width - total_w) / 2
    y = img.height - 380 + y_offset

    for word in words:
        is_highlight = highlight_word and word == highlight_word.upper()
        color = (255, 195, 50) if is_highlight else (255, 255, 255)
        # Shadow
        for dx, dy in [(3,3),(3,-1),(-1,3),(-1,-1)]:
            draw.text((x+dx, y+dy), word, font=font, fill=(0,0,0,200))
        draw.text((x, y), word, font=font, fill=color)
        x += draw.textlength(word, font=font) + space


def add_pill(img, text, y=100, font_size=38):
    draw = ImageDraw.Draw(img)
    font_path = os.path.expanduser("~/Library/Fonts/Inter-Bold.ttf")
    if not os.path.exists(font_path):
        font_path = "/usr/share/fonts/truetype/inter-zorin-os/Inter-Bold.ttf"
    try:
        font = ImageFont.truetype(font_path, font_size)
    except:
        font = ImageFont.load_default()

    bbox = draw.textbbox((0,0), text, font=font)
    tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
    px, py = 35, 18
    rx = (img.width - tw) / 2 - px
    draw.rounded_rectangle([rx, y, rx+tw+2*px, y+th+2*py], radius=28, fill=(25,22,18,230))
    draw.text((rx+px, y+py), text, font=font, fill=(255,255,255))


def add_speech_bubble(img, text, x, y, font_size=32, max_width=350):
    draw = ImageDraw.Draw(img)
    font_path = os.path.expanduser("~/Library/Fonts/Inter-Bold.ttf")
    try:
        font = ImageFont.truetype(font_path, font_size)
    except:
        font = ImageFont.load_default()

    # Word wrap
    words = text.split()
    lines = []
    current = ""
    for w in words:
        test = f"{current} {w}".strip()
        if draw.textlength(test, font=font) > max_width:
            if current:
                lines.append(current)
            current = w
        else:
            current = test
    if current:
        lines.append(current)

    line_h = font_size + 8
    total_h = line_h * len(lines)
    max_w = max(draw.textlength(l, font=font) for l in lines)
    px, py = 25, 18

    # Bubble
    bx = x - max_w/2 - px
    by = y
    bw = max_w + 2*px
    bh = total_h + 2*py
    draw.rounded_rectangle([bx, by, bx+bw, by+bh], radius=20, fill=(255,255,255), outline=OUTLINE, width=3)

    # Tail
    tail_x = x
    tail_y = by + bh
    draw.polygon([(tail_x-15, tail_y-5), (tail_x+15, tail_y-5), (tail_x, tail_y+25)],
                 fill=(255,255,255), outline=OUTLINE, width=2)

    # Text
    for i, line in enumerate(lines):
        lw = draw.textlength(line, font=font)
        draw.text((x - lw/2, by + py + i*line_h), line, font=font, fill=(30,30,30))


def compose_scene(bg_path, characters, texts=None, pill=None, bubble=None,
                  rain=True, rain_seed=42, output_path=None):
    """
    characters: list of dicts with keys: preset (LUCIA/JASON/etc), cx, cy, scale, expression, has_tears
    texts: dict with text, highlight_word
    pill: dict with text
    bubble: dict with text, x, y
    """
    if bg_path and os.path.exists(bg_path):
        img = Image.open(bg_path).convert("RGBA")
        img = img.resize((1080, 1920), Image.LANCZOS)
        # Darken slightly for mood
        dark = Image.new("RGBA", img.size, (0,0,0,60))
        img = Image.alpha_composite(img, dark)
    else:
        img = Image.new("RGBA", (1080, 1920), (45, 40, 55))
        draw = ImageDraw.Draw(img)
        for y_line in range(1920):
            r = int(45 + y_line/1920 * 25)
            g = int(40 + y_line/1920 * 20)
            b = int(55 + y_line/1920 * 15)
            draw.line([(0, y_line), (1080, y_line)], fill=(r, g, b))

    for ch in characters:
        preset = ch.get("preset", LUCIA)
        draw_character(img, ch["cx"], ch["cy"],
                       scale=ch.get("scale", 1.3),
                       expression=ch.get("expression", "neutral"),
                       has_tears=ch.get("has_tears", False),
                       **{k:v for k,v in preset.items()})

    if rain:
        add_rain(img, intensity=200, seed=rain_seed)

    if bubble:
        add_speech_bubble(img, bubble["text"], bubble["x"], bubble["y"])

    if pill:
        add_pill(img, pill["text"], y=pill.get("y", 100))

    if texts:
        add_text_bottom(img, texts["text"], texts.get("highlight"))

    if output_path:
        img.save(output_path)
    return img


if __name__ == "__main__":
    # Test scene: Lucia sad, Jason neutral, rainy night
    img = compose_scene(
        bg_path="/tmp/bg_cafe_2d.png",
        characters=[
            {"preset": LUCIA, "cx": 350, "cy": 900, "scale": 1.4, "expression": "sad", "has_tears": True},
            {"preset": JASON, "cx": 730, "cy": 900, "scale": 1.4, "expression": "neutral"},
        ],
        texts={"text": "eu te amo", "highlight": "amo"},
        pill={"text": "ELA DISSE PRO EX..."},
        output_path="/tmp/chibi_scene_test.png"
    )
    print(f"Scene saved: {img.size}")
