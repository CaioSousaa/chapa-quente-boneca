"""
Pipeline de animação frame-a-frame no estilo @ecoemcena.
Gera vídeos animados com:
  - Chuva com partículas caindo
  - Personagens com bobbing + piscar
  - Texto word-by-word sincronizado com áudio
  - Balão de fala com efeito de digitação
  - Zoom suave de câmera
  - Transições fade entre cenas
"""
import os, sys, json, subprocess, math, random, io, struct
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from pathlib import Path

BASE = Path(__file__).resolve().parent
FPS = 24
W, H = 1080, 1920
CANVAS = (int(W * 1.15), int(H * 1.15))

SKIN = (245, 218, 195)
OL = (40, 35, 30)
WHITE = (255, 255, 255)

def get_font(size):
    for p in [
        os.path.expanduser("~/Library/Fonts/Inter-ExtraBold.ttf"),
        os.path.expanduser("~/Library/Fonts/Inter-Black.ttf"),
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


# ── Character sprite renderer (hi-res with downscale AA) ───────

SSAA = 3  # draw at 3x and downscale for smooth anti-aliasing

def _e(d, cx, cy, rx, ry, fill, ol=None, w=0):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill, outline=ol, width=w)

def _r(d, x, y, w, h, fill, ol=None, lw=0, r=6):
    d.rounded_rectangle([x, y, x + w, y + h], radius=r, fill=fill, outline=ol, width=lw)


def render_char_sprite(char_cfg, scale=1.5, blink=False):
    s = scale * SSAA
    sw_hr, sh_hr = int(320 * scale * SSAA), int(440 * scale * SSAA)
    sprite = Image.new("RGBA", (sw_hr, sh_hr), (0, 0, 0, 0))
    d = ImageDraw.Draw(sprite)

    cx = sw_hr // 2
    hr = int(82 * s)
    head_cy = hr + int(35 * s)

    hair_c = char_cfg.get("hair_c", (160, 82, 35))
    hair_s = char_cfg.get("hair_s", "bob")
    shirt_c = char_cfg.get("shirt_c", (230, 145, 165))
    inner_c = char_cfg.get("inner_c", tuple(min(255, c + 35) for c in shirt_c[:3]))
    pants_c = char_cfg.get("pants_c", (55, 50, 80))
    skirt_c = char_cfg.get("skirt_c", None)
    expr = char_cfg.get("expr", "neutral")
    tears = char_cfg.get("tears", False)
    freckles = char_cfg.get("freckles", False)
    olw = max(3, int(5 * s))

    body_top = head_cy + hr - int(10 * s)
    body_w = int(90 * s)
    body_h = int(62 * s)
    bx = cx - body_w // 2

    leg_top = body_top + body_h - int(5 * s)
    if skirt_c:
        skirt_h = int(20 * s)
        skirt_w = int(72 * s)
        _r(d, cx - skirt_w // 2, leg_top - int(2 * s), skirt_w, skirt_h,
           skirt_c, OL, olw, int(8 * s))
        leg_top += skirt_h - int(7 * s)

    leg_w = int(16 * s)
    leg_h = int(42 * s)
    leg_gap = int(7 * s)
    _r(d, cx - leg_gap - leg_w, leg_top, leg_w, leg_h, pants_c, OL, olw, int(4 * s))
    _r(d, cx + leg_gap, leg_top, leg_w, leg_h, pants_c, OL, olw, int(4 * s))
    shoe_y = leg_top + leg_h - int(4 * s)
    shoe_w = int(22 * s)
    shoe_h = int(11 * s)
    _r(d, cx - leg_gap - leg_w - int(3 * s), shoe_y, shoe_w, shoe_h, (38, 32, 30), OL, olw, int(5 * s))
    _r(d, cx + leg_gap - int(3 * s), shoe_y, shoe_w, shoe_h, (38, 32, 30), OL, olw, int(5 * s))

    _r(d, bx, body_top, body_w, body_h, shirt_c, OL, olw, int(12 * s))
    stripe_w = int(14 * s)
    _r(d, cx - stripe_w // 2, body_top + int(3 * s), stripe_w, body_h - int(7 * s),
       inner_c, r=int(4 * s))
    d.line([(cx - stripe_w // 2, body_top + int(3 * s)),
            (cx - stripe_w // 2, body_top + body_h - int(4 * s))],
           fill=OL, width=max(1, int(1.5 * s)))
    d.line([(cx + stripe_w // 2, body_top + int(3 * s)),
            (cx + stripe_w // 2, body_top + body_h - int(4 * s))],
           fill=OL, width=max(1, int(1.5 * s)))

    arm_w = int(18 * s)
    arm_h = int(44 * s)
    arm_y = body_top + int(5 * s)
    _r(d, bx - arm_w + int(6 * s), arm_y, arm_w, arm_h, shirt_c, OL, olw, int(9 * s))
    _r(d, bx + body_w - int(6 * s), arm_y, arm_w, arm_h, shirt_c, OL, olw, int(9 * s))
    hand_r = int(6 * s)
    _e(d, bx - arm_w + int(6 * s) + arm_w // 2, arm_y + arm_h - int(2 * s), hand_r, hand_r, SKIN, OL, olw)
    _e(d, bx + body_w - int(6 * s) + arm_w // 2, arm_y + arm_h - int(2 * s), hand_r, hand_r, SKIN, OL, olw)

    _e(d, cx, head_cy, hr, int(hr * 0.95), SKIN, OL, olw)

    if hair_s == "bob":
        hair_bg_w = int((hr * 2 + 20) * s / s)
        hbg_l = cx - hr - int(10 * s)
        hbg_r = cx + hr + int(10 * s)
        hbg_top = head_cy - int(10 * s)
        hbg_bot = head_cy + int(55 * s)
        d.rounded_rectangle([hbg_l, hbg_top, hbg_r, hbg_bot],
                             radius=int(12 * s), fill=hair_c, outline=OL, width=olw)
        _e(d, cx, head_cy, hr, int(hr * 0.95), SKIN, OL, olw)
        d.pieslice([cx - hr - int(12 * s), head_cy - hr - int(20 * s),
                     cx + hr + int(12 * s), head_cy + int(8 * s)],
                    start=180, end=0, fill=hair_c, outline=OL, width=olw)
        bang_y = head_cy - hr + int(5 * s)
        d.pieslice([cx - int(55 * s), bang_y,
                     cx + int(55 * s), bang_y + int(42 * s)],
                    start=0, end=180, fill=hair_c)
        shine_c = tuple(min(255, c + 40) for c in hair_c[:3])
        d.arc([cx - int(32 * s), head_cy - hr - int(10 * s),
               cx + int(8 * s), head_cy - hr + int(20 * s)],
              start=200, end=320, fill=(*shine_c, 90), width=int(3.5 * s))

    elif hair_s == "spiky":
        d.pieslice([cx - hr - int(12 * s), head_cy - hr - int(16 * s),
                     cx + hr + int(12 * s), head_cy + int(5 * s)],
                    start=180, end=0, fill=hair_c, outline=OL, width=olw)
        spikes = [
            (-75, -55, 20, 58), (-50, -78, 18, 68), (-28, -92, 16, 76),
            (-5, -100, 15, 80), (20, -95, 16, 77), (45, -82, 18, 70),
            (68, -62, 20, 60), (88, -42, 18, 48),
            (-90, -35, 16, 42), (100, -28, 14, 36),
            (-38, -85, 14, 65), (55, -75, 14, 62),
        ]
        for sx, sy2, hw, hh in spikes:
            base_y = head_cy + int(sy2 * s) + int(hh * s * 0.5)
            tip_y = head_cy + int(sy2 * s) - int(hh * s * 0.5)
            w2 = int(hw * s)
            pts = [(cx + int(sx * s) - w2, base_y),
                   (cx + int(sx * s), tip_y),
                   (cx + int(sx * s) + w2, base_y)]
            d.polygon(pts, fill=hair_c, outline=OL, width=max(1, int(2.5 * s)))

    elif hair_s == "short":
        d.pieslice([cx - hr - int(8 * s), head_cy - hr - int(14 * s),
                     cx + hr + int(8 * s), head_cy + int(5 * s)],
                    start=180, end=0, fill=hair_c, outline=OL, width=olw)
        d.pieslice([cx - int(48 * s), head_cy - hr + int(3 * s),
                     cx + int(48 * s), head_cy - hr + int(32 * s)],
                    start=0, end=180, fill=hair_c)

    ey = head_cy + int(10 * s)
    es = int(28 * s)

    if blink:
        for ex in [-es, es]:
            d.arc([cx + ex - int(14 * s), ey - int(2 * s),
                   cx + ex + int(14 * s), ey + int(6 * s)],
                  start=0, end=180, fill=OL, width=int(3.5 * s))
    else:
        for ex in [-es, es]:
            eye_rx = int(16 * s)
            eye_ry = int(15 * s)
            _e(d, cx + ex, ey, eye_rx, eye_ry, WHITE, OL, olw)
            iris_r = int(11 * s)
            lx = int(1.5 * s) if ex < 0 else int(-1.5 * s)
            ly = int(1.5 * s) if expr != "sad" else int(3 * s)
            _e(d, cx + ex + lx, ey + ly, iris_r, iris_r, (28, 24, 30))
            hl_r = int(4 * s)
            _e(d, cx + ex + lx + int(3.5 * s), ey + ly - int(3.5 * s), hl_r, hl_r, WHITE)
            _e(d, cx + ex + lx - int(2 * s), ey + ly + int(3 * s),
               int(2 * s), int(2 * s), WHITE)

    brow_y = ey - int(22 * s)
    brow_len = int(16 * s)
    mouth_y = head_cy + int(30 * s)
    mouth_w = int(10 * s)

    if expr == "sad":
        d.line([(cx - es - brow_len // 2, brow_y - int(3 * s)),
                (cx - es + brow_len // 2, brow_y + int(4 * s))], fill=OL, width=int(3 * s))
        d.line([(cx + es - brow_len // 2, brow_y + int(4 * s)),
                (cx + es + brow_len // 2, brow_y - int(3 * s))], fill=OL, width=int(3 * s))
        d.arc([cx - mouth_w, mouth_y, cx + mouth_w, mouth_y + int(10 * s)],
              start=200, end=340, fill=OL, width=int(3 * s))
    elif expr == "happy":
        d.arc([cx - int(14 * s), mouth_y - int(6 * s), cx + int(14 * s), mouth_y + int(8 * s)],
              start=10, end=170, fill=OL, width=int(3 * s))
    elif expr == "surprised":
        d.arc([cx - es - brow_len // 2, brow_y - int(6 * s),
               cx - es + brow_len // 2, brow_y + int(3 * s)], start=0, end=180, fill=OL, width=int(3 * s))
        d.arc([cx + es - brow_len // 2, brow_y - int(6 * s),
               cx + es + brow_len // 2, brow_y + int(3 * s)], start=0, end=180, fill=OL, width=int(3 * s))
        _e(d, cx, mouth_y + int(3 * s), int(6 * s), int(8 * s), (85, 45, 45), OL, olw)
    elif expr == "angry":
        d.line([(cx - es - brow_len // 2, brow_y + int(3 * s)),
                (cx - es + brow_len // 2, brow_y - int(4 * s))], fill=OL, width=int(3 * s))
        d.line([(cx + es - brow_len // 2, brow_y - int(4 * s)),
                (cx + es + brow_len // 2, brow_y + int(3 * s))], fill=OL, width=int(3 * s))
        d.line([(cx - mouth_w, mouth_y), (cx + mouth_w, mouth_y)], fill=OL, width=int(3 * s))
    else:
        d.line([(cx - mouth_w, mouth_y), (cx + mouth_w, mouth_y)], fill=OL, width=int(2.5 * s))

    if expr in ("sad", "happy", "surprised"):
        blush = Image.new("RGBA", sprite.size, (0, 0, 0, 0))
        bd = ImageDraw.Draw(blush)
        for bx2 in [-es, es]:
            _e(bd, cx + bx2, head_cy + int(20 * s), int(11 * s), int(6 * s), (255, 175, 165, 75))
        sprite = Image.alpha_composite(sprite, blush)

    if tears:
        td = ImageDraw.Draw(sprite)
        for tx in [-es, es]:
            for i in range(3):
                _e(td, cx + tx + int(2 * s * i), ey + int(18 * s) + i * int(10 * s),
                   int(3 * s), int(5 * s), (100, 170, 240, 160))

    if freckles:
        fd = ImageDraw.Draw(sprite)
        for fx, fy in [(-12, 0), (-7, 3), (-2, 1), (3, 0), (8, 3), (13, 1)]:
            r2 = int(1.8 * s)
            fd.ellipse([cx + int(fx * s) - r2, head_cy + int(18 * s) + int(fy * s) - r2,
                         cx + int(fx * s) + r2, head_cy + int(18 * s) + int(fy * s) + r2],
                        fill=(195, 165, 140))

    final_w = sw_hr // SSAA
    final_h = sh_hr // SSAA
    sprite = sprite.resize((final_w, final_h), Image.LANCZOS)

    return sprite


LUCIA = dict(hair_c=(155, 75, 32), hair_s="bob", shirt_c=(205, 125, 145),
             inner_c=(235, 215, 205), pants_c=(50, 45, 60),
             skirt_c=(55, 48, 65), freckles=True)
JASON = dict(hair_c=(35, 30, 25), hair_s="spiky", shirt_c=(65, 115, 70),
             inner_c=(230, 225, 215), pants_c=(50, 55, 85))
TOMAS = dict(hair_c=(105, 70, 40), hair_s="short", shirt_c=(95, 140, 195),
             inner_c=(225, 220, 210), pants_c=(55, 50, 60))


# ── Rain particle system ───────────────────────────────────────

class RainSystem:
    def __init__(self, n=180, w=W, h=H, seed=42):
        rng = random.Random(seed)
        self.particles = []
        for _ in range(n):
            self.particles.append({
                "x": rng.randint(0, w),
                "y": rng.randint(-h, h),
                "speed": rng.uniform(12, 28),
                "length": rng.randint(20, 55),
                "alpha": rng.randint(60, 140),
                "wind": rng.uniform(-1.5, -0.5),
            })
        self.w, self.h = w, h

    def draw(self, img, t):
        overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(overlay)
        for p in self.particles:
            y = (p["y"] + p["speed"] * t * FPS) % (self.h * 1.5) - self.h * 0.25
            x = (p["x"] + p["wind"] * t * FPS) % self.w
            ln = p["length"]
            c = (200, 220, 255, p["alpha"])
            d.line([(x, y), (x + p["wind"] * 3, y + ln)], fill=c, width=1)
            if y + ln > self.h - 200:
                splash_a = max(0, p["alpha"] - 60)
                _e(d, int(x), int(y + ln), 3, 2, (200, 220, 255, splash_a))
        return Image.alpha_composite(img, overlay)


# ── Text rendering ─────────────────────────────────────────────

def draw_text_bottom(img, words_to_show, highlight_words=None, size=100):
    if not words_to_show:
        return img
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    hl = set(w.upper() for w in (highlight_words or []))

    display = [w.upper() for w in words_to_show]

    # Auto-shrink font if text is too wide
    for sz in [size, 90, 80, 70, 60]:
        f = get_font(sz)
        sp = 20
        tw = sum(d.textlength(w, font=f) for w in display) + (len(display) - 1) * sp
        if tw < img.width - 80:
            break

    x = (img.width - tw) / 2
    y = img.height - 350

    for w in display:
        c = (255, 195, 50, 255) if w in hl else (255, 255, 255, 255)
        for dx, dy in [(4, 4), (2, 2), (-2, -2)]:
            d.text((x + dx, y + dy), w, font=f, fill=(0, 0, 0, 200))
        d.text((x, y), w, font=f, fill=c)
        x += d.textlength(w, font=f) + sp

    return Image.alpha_composite(img, overlay)


def draw_pill(img, text, y=100, size=48):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    f = get_font(size)
    bb = d.textbbox((0, 0), text, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    px, py = 32, 16
    rx = (img.width - tw) / 2 - px
    _r(d, int(rx), y, int(tw + 2 * px), int(th + 2 * py), (20, 18, 15, 220), r=24)
    d.text((int(rx + px), y + py), text, font=f, fill=WHITE)
    return Image.alpha_composite(img, overlay)


def draw_speech_bubble(img, text, x, y, size=34, max_w=360):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    f = get_font(size)

    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=f) > max_w:
            if cur:
                lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)

    lh = size + 10
    total_h = lh * len(lines)
    mw = max((d.textlength(l, font=f) for l in lines), default=100)
    px, py = 25, 16
    bx = x - mw / 2 - px
    bw = mw + 2 * px
    bh = total_h + 2 * py

    _r(d, int(bx), y, int(bw), int(bh), (255, 255, 255, 240), OL, 3, 18)
    tail = [(x - 12, y + int(bh) - 3), (x + 12, y + int(bh) - 3), (x, y + int(bh) + 22)]
    d.polygon(tail, fill=(255, 255, 255, 240), outline=OL, width=2)

    for i, line in enumerate(lines):
        lw2 = d.textlength(line, font=f)
        d.text((x - lw2 / 2, y + py + i * lh), line, font=f, fill=(30, 30, 30))

    return Image.alpha_composite(img, overlay)


# ── Ground gradient ────────────────────────────────────────────

def stylize_bg(img):
    from PIL import ImageEnhance
    smoothed = img.filter(ImageFilter.GaussianBlur(radius=5))
    smoothed = ImageEnhance.Color(smoothed).enhance(1.4)
    smoothed = ImageEnhance.Contrast(smoothed).enhance(1.15)
    smoothed = ImageEnhance.Brightness(smoothed).enhance(1.05)
    return smoothed


def add_ground_gradient(img, ground_y=1150):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for y in range(ground_y, img.height):
        alpha = min(180, int((y - ground_y) / (img.height - ground_y) * 180))
        d.line([(0, y), (img.width, y)], fill=(12, 10, 8, alpha))
    return Image.alpha_composite(img, overlay)


# ── Scene animator ─────────────────────────────────────────────

class SceneAnimator:
    def __init__(self, scene_cfg, all_words, scene_start, scene_end):
        self.cfg = scene_cfg
        self.start = scene_start
        self.end = scene_end
        self.duration = scene_end - scene_start

        self.scene_words = [
            w for w in all_words
            if w["inicio"] >= scene_start and w["inicio"] < scene_end
        ]

        self.text_cfg = scene_cfg.get("text")
        self.pill_cfg = scene_cfg.get("pill")
        self.bubble_cfg = scene_cfg.get("bubble")
        self.has_rain = scene_cfg.get("rain", True)

        bg_path = scene_cfg.get("bg_path")
        if bg_path and os.path.exists(bg_path):
            raw = Image.open(bg_path).convert("RGBA").resize(CANVAS, Image.LANCZOS)
            self.bg = stylize_bg(raw)
            dark = Image.new("RGBA", CANVAS, (0, 0, 0, 30))
            self.bg = Image.alpha_composite(self.bg, dark)
        else:
            self.bg = Image.new("RGBA", CANVAS, (40, 35, 50))

        self.bg_with_gradient = add_ground_gradient(self.bg, ground_y=int(1150 * CANVAS[1] / H))

        char_defs = scene_cfg.get("chars", [])
        self.char_sprites = []
        self.char_blink_sprites = []
        self.char_positions = []

        for cdef in char_defs:
            preset = cdef.get("p", LUCIA).copy()
            preset["expr"] = cdef.get("expr", "neutral")
            preset["tears"] = cdef.get("tears", False)
            sc = cdef.get("s", 1.5)

            sprite = render_char_sprite(preset, scale=sc, blink=False)
            blink_sprite = render_char_sprite(preset, scale=sc, blink=True)
            self.char_sprites.append(sprite)
            self.char_blink_sprites.append(blink_sprite)

            # Position characters on the canvas - feet anchored at y
            canvas_x = int(cdef["x"] * CANVAS[0] / W)
            canvas_y = int(cdef["y"] * CANVAS[1] / H)
            self.char_positions.append((canvas_x, canvas_y, sprite.size[1]))

        if self.has_rain:
            self.rain = RainSystem(n=160, w=CANVAS[0], h=CANVAS[1],
                                   seed=hash(str(scene_cfg.get("t", 0))) % 10000)
        else:
            self.rain = None

        self.blink_rng = random.Random(42)
        self.blink_times = []
        t = self.blink_rng.uniform(1.5, 3.5)
        while t < self.duration:
            self.blink_times.append(t)
            t += self.blink_rng.uniform(2.5, 5.0)

    def _is_blinking(self, local_t):
        for bt in self.blink_times:
            if bt <= local_t <= bt + 0.15:
                return True
        return False

    def render_frame(self, global_t):
        local_t = global_t - self.start
        progress = local_t / self.duration if self.duration > 0 else 0

        frame = self.bg_with_gradient.copy()

        # ── Camera zoom (subtle: 1.0 → ~1.08 over scene duration) ──
        zoom = 1.0 + 0.06 * progress
        zw = int(W / zoom)
        zh = int(H / zoom)
        cx_off = (CANVAS[0] - zw) // 2
        cy_off = (CANVAS[1] - zh) // 2

        # ── Characters with bobbing ──
        blinking = self._is_blinking(local_t)
        for i, (cx, cy, sprite_h) in enumerate(self.char_positions):
            # Bobbing + subtle sway
            bob = int(math.sin(local_t * 2.2 + i * 1.7) * 5)
            sway = int(math.sin(local_t * 1.3 + i * 2.1) * 2)
            sprite = self.char_blink_sprites[i] if blinking else self.char_sprites[i]
            sw, sh = sprite.size
            paste_x = cx - sw // 2 + sway
            paste_y = cy - sh + bob

            # Drop shadow under feet
            shadow = Image.new("RGBA", frame.size, (0, 0, 0, 0))
            sd = ImageDraw.Draw(shadow)
            shadow_rx = sw // 3
            shadow_ry = max(4, int(shadow_rx * 0.22))
            sd.ellipse([cx - shadow_rx, cy - shadow_ry,
                        cx + shadow_rx, cy + shadow_ry],
                       fill=(0, 0, 0, 65))
            frame = Image.alpha_composite(frame, shadow)

            # Apply scene lighting tint to character
            tinted = sprite.copy()
            if self.has_rain:
                # Cool blue tint for night/rain scenes
                tint = Image.new("RGBA", sprite.size, (60, 80, 120, 25))
            else:
                # Warm golden tint for day scenes
                tint = Image.new("RGBA", sprite.size, (255, 230, 180, 20))
            tinted = Image.alpha_composite(tinted, tint)
            # Preserve original alpha
            tinted.putalpha(sprite.split()[3])

            frame.paste(tinted, (paste_x, paste_y), tinted)

        # ── Rain ──
        if self.rain:
            frame = self.rain.draw(frame, local_t)

        # ── Crop to zoom window, then resize to output ──
        cropped = frame.crop((cx_off, cy_off, cx_off + zw, cy_off + zh))
        output = cropped.resize((W, H), Image.LANCZOS)

        # ── Pill text ──
        if self.pill_cfg:
            fade_in = min(1.0, local_t / 0.5)
            if fade_in > 0.1:
                output = draw_pill(output, self.pill_cfg["text"],
                                   y=self.pill_cfg.get("y", 100))

        # ── Speech bubble (typed word-by-word, positioned above character) ──
        if self.bubble_cfg:
            full_text = self.bubble_cfg["text"]
            bubble_words = full_text.split()
            typing_duration = min(2.0, len(bubble_words) * 0.35)
            typing_start = 0.3
            if local_t >= typing_start:
                chars_progress = min(1.0, (local_t - typing_start) / typing_duration)
                n_words = max(1, int(chars_progress * len(bubble_words)))
                shown = " ".join(bubble_words[:n_words])
                # Position bubble above the speaking character
                char_idx = self.bubble_cfg.get("char_idx", 0)
                if char_idx < len(self.char_positions):
                    cx_char, cy_char, sh = self.char_positions[char_idx]
                    bx_out = int(cx_char * W / CANVAS[0])
                    by_out = int((cy_char - sh - 30) * H / CANVAS[1])
                else:
                    bx_out = self.bubble_cfg.get("x", 340)
                    by_out = self.bubble_cfg.get("y", 400)
                output = draw_speech_bubble(output, shown, bx_out, by_out)

        # ── Bottom text (word-by-word synced to audio, max 3 words) ──
        if self.text_cfg:
            visible = []
            for w in self.scene_words:
                if w["inicio"] <= global_t:
                    visible.append(w["palavra"])

            if visible:
                hl_list = []
                if self.text_cfg.get("hl"):
                    hl_list = [self.text_cfg["hl"]]
                show = visible[-3:]
                output = draw_text_bottom(output, show, hl_list)

        # ── Fade in at scene start ──
        if local_t < 0.4:
            alpha = int(255 * (local_t / 0.4))
            black = Image.new("RGBA", (W, H), (0, 0, 0, 255 - alpha))
            output = Image.alpha_composite(output, black)

        return output.convert("RGB")


# ── Video builder ──────────────────────────────────────────────

def build_animated_video(ep_dir, scenes_config):
    ep_dir = Path(ep_dir)
    audio_path = ep_dir / "audio.mp3"
    palavras_path = ep_dir / "palavras.json"

    if not audio_path.exists():
        print(f"ERROR: {audio_path} not found")
        return

    all_words = json.loads(palavras_path.read_text()) if palavras_path.exists() else []

    probe = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(audio_path)],
        capture_output=True, text=True
    )
    total_dur = float(probe.stdout.strip())
    print(f"Audio: {total_dur:.1f}s, {len(scenes_config)} scenes, {FPS} fps")

    # Calculate scene boundaries
    triggers = [sc.get("t", 0) for sc in scenes_config]
    boundaries = []
    for i in range(len(triggers)):
        start = triggers[i]
        end = triggers[i + 1] if i < len(triggers) - 1 else total_dur
        boundaries.append((start, end))

    # Resolve background paths
    bg_dir = BASE / "fontes" / "bgs"
    for sc in scenes_config:
        bf = sc.get("bg_file")
        if bf:
            sc["bg_path"] = str(bg_dir / bf)

    # Create scene animators
    animators = []
    for i, sc in enumerate(scenes_config):
        start, end = boundaries[i]
        anim = SceneAnimator(sc, all_words, start, end)
        animators.append(anim)
        print(f"  Scene {i}: {start:.1f}s-{end:.1f}s ({end-start:.1f}s)")

    total_frames = int(total_dur * FPS)
    print(f"  Total frames: {total_frames}")

    # Pipe frames to ffmpeg
    output = ep_dir / "final.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "pipe:0",
        "-i", str(audio_path),
        "-c:v", "libx264", "-preset", "fast", "-crf", "22",
        "-c:a", "aac", "-b:a", "128k",
        "-shortest",
        "-pix_fmt", "yuv420p",
        str(output)
    ]
    print(f"  Rendering frames → {output}")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE)

    for frame_num in range(total_frames):
        t = frame_num / FPS

        # Find active scene
        scene_idx = len(animators) - 1
        for i, (start, end) in enumerate(boundaries):
            if t < end:
                scene_idx = i
                break

        frame_img = animators[scene_idx].render_frame(t)
        proc.stdin.write(frame_img.tobytes())

        if frame_num % (FPS * 5) == 0:
            pct = frame_num / total_frames * 100
            print(f"    {pct:.0f}% ({frame_num}/{total_frames} frames, t={t:.1f}s)")

    proc.stdin.close()
    proc.wait()

    if proc.returncode != 0:
        err = proc.stderr.read().decode()
        print(f"  FFMPEG ERROR: {err[-500:]}")

    if output.exists():
        size_mb = output.stat().st_size / 1024 / 1024
        print(f"  Done! {output} ({size_mb:.1f}MB)")
    else:
        print("  ERROR: build failed")


if __name__ == "__main__":
    # Test: render a single frame
    test_words = [
        {"palavra": "eu", "inicio": 0.5, "fim": 0.7},
        {"palavra": "te", "inicio": 0.8, "fim": 0.95},
        {"palavra": "amo", "inicio": 1.0, "fim": 1.4},
    ]
    test_cfg = {
        "t": 0,
        "bg_file": "cafe_rain.png",
        "bg_path": str(BASE / "fontes" / "bgs" / "cafe_rain.png"),
        "chars": [
            {"p": LUCIA, "x": 320, "y": 1380, "s": 1.8, "expr": "sad", "tears": True},
            {"p": JASON, "x": 760, "y": 1380, "s": 1.8, "expr": "neutral"},
        ],
        "text": {"text": "eu te amo", "hl": "amo"},
        "pill": {"text": "ELA DISSE PRO EX..."},
        "bubble": {"text": "Eu te amo", "x": 340, "y": 420},
        "rain": True,
    }
    anim = SceneAnimator(test_cfg, test_words, 0, 5)
    frame = anim.render_frame(1.2)
    frame.save("/tmp/anim_test_frame.png")
    print("Test frame saved to /tmp/anim_test_frame.png")
