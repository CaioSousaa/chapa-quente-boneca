#!/usr/bin/env python3
"""Assemble a GTA 6 list video (vertical 1080x1920, full screen, Vice City look) from a guide video,
the narration and itens.json.

Usage:
    python3 gta6/montar.py gta6/episodios/01-visuais-jason

Reads, in the episode folder:
    itens.json      items: trigger word in the script, source chapter, category, name, place
    palavras.json   word timings from ferramentas/tts.py
    audio.mp3       narration
Writes:
    final.mp4 and a work folder trabalho/ (segments, overlays, captions).

Opening: an animated board with a photo of every look (tiles pop in, the last one is a mystery "?").
Each item then shows the source chapter's map (start of chapter) and the salon showcase (last seconds
of the chapter). The 16:9 source fills the whole vertical frame with the smallest zoom that does it;
the crop follows the head (center keyframes in itens.json "rosto"). Overlays stay minimal: a thin top
strip that hides the guide's title, neon corners, a pink flash at each cut, the N/total marker and small
transcript captions at the bottom. The final video must be at least 61 s (monetization rule).
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent
import platform as _platform
_FONTS_LINUX = "/usr/share/fonts/truetype/inter-zorin-os"
_FONTS_MAC = str(Path.home() / "Library/Fonts")
_FDIR = _FONTS_MAC if _platform.system() == "Darwin" else _FONTS_LINUX
F_BLACK = f"{_FDIR}/Inter-Black.ttf"
F_BLACK_IT = f"{_FDIR}/Inter-BlackItalic.ttf"
F_XBOLD = f"{_FDIR}/Inter-ExtraBold.ttf"
W, H = 1080, 1920
DURACAO_MINIMA = 61.0
# Clean look (user, 22/12/2026, after two reference reels): raw gameplay, no neon corners, purple bands,
# N/total marker, pink flash or neon title. Only a thin black strip hides source titles at the top.
LIMPO = True

ROSA = (255, 46, 136)
CIANO = (46, 242, 255)
LARANJA = (255, 138, 61)
ROXO = (64, 0, 110)
ROXO_ESCURO = (22, 0, 42)
BRANCO = (255, 255, 255)



def sh(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg falhou:\n" + r.stderr[-1500:])


# ---------------------------------------------------------------- drawing helpers
def medir(texto, f):
    l, t, r, b = ImageDraw.Draw(Image.new("L", (1, 1))).textbbox((0, 0), texto, font=f)
    return l, t, r - l, b - t


def gradiente(w, h, c1, c2, vertical=True):
    g = Image.new("RGBA", (w, h))
    px = g.load()
    n = h if vertical else w
    for i in range(n):
        a = i / max(n - 1, 1)
        cor = tuple(int(c1[k] + (c2[k] - c1[k]) * a) for k in range(3)) + (255,)
        if vertical:
            for x in range(w):
                px[x, i] = cor
        else:
            for y in range(h):
                px[i, y] = cor
    return g


def texto_neon(base, centro_x, y, texto, f, preenchimento, brilho, raio=14, forca=2):
    """Text with a blurred glow behind it. preenchimento is a color or a (c1, c2) vertical gradient."""
    l, t, w, h = medir(texto, f)
    x = centro_x - w // 2
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).text((x - l, y - t), texto, font=f, fill=255)
    glow = Image.new("RGBA", (W, H), brilho + (0,))
    glow.putalpha(mask.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(raio)))
    for _ in range(forca):
        base.alpha_composite(glow)
    sombra = Image.new("RGBA", (W, H), (20, 0, 30, 0))
    sombra.putalpha(mask.filter(ImageFilter.MaxFilter(9)))
    base.alpha_composite(sombra)
    if isinstance(preenchimento[0], tuple):
        cor = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cor.paste(gradiente(w + 4, h + 4, preenchimento[0], preenchimento[1]), (x - 2, y - 2))
    else:
        cor = Image.new("RGBA", (W, H), preenchimento + (255,))
    cor.putalpha(mask)
    base.alpha_composite(cor)
    return x, y, w, h


def pilula(base, centro_x, y, texto, f, cor_txt, fundo, borda=None, pad=(30, 16), raio=None, gradiente_fundo=None):
    l, t, w, h = medir(texto, f)
    bw, bh = w + 2 * pad[0], h + 2 * pad[1]
    x0 = centro_x - bw // 2
    raio = raio if raio is not None else bh // 2
    camada = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    if borda:
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).rounded_rectangle((x0 - 4, y - 4, x0 + bw + 4, y + bh + 4), raio + 4, outline=borda + (255,), width=8)
        base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(10)))
    if gradiente_fundo:
        g = gradiente(bw, bh, gradiente_fundo[0], gradiente_fundo[1], vertical=False)
        m = Image.new("L", (bw, bh), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, bw - 1, bh - 1), raio, fill=255)
        camada.paste(g, (x0, y), m)
    else:
        d.rounded_rectangle((x0, y, x0 + bw, y + bh), raio, fill=fundo)
    if borda:
        d.rounded_rectangle((x0, y, x0 + bw, y + bh), raio, outline=borda + (255,), width=4)
    d.text((x0 + pad[0] - l, y + pad[1] - t), texto, font=f, fill=cor_txt)
    base.alpha_composite(camada)
    return x0, y, bw, bh


def degrade_vertical(base, y0, y1, cor, a0, a1):
    camada = Image.new("RGBA", (W, y1 - y0), cor + (0,))
    a = Image.new("L", (1, y1 - y0))
    for i in range(y1 - y0):
        a.putpixel((0, i), int(a0 + (a1 - a0) * i / max(y1 - y0 - 1, 1)))
    camada.putalpha(a.resize((W, y1 - y0)))
    base.alpha_composite(camada, (0, y0))


def cantos_neon(base):
    camada = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    m, L, e = 34, 120, 8
    for (x, y, sx, sy, cor) in [(m, m, 1, 1, ROSA), (W - m, m, -1, 1, CIANO), (m, H - m, 1, -1, CIANO), (W - m, H - m, -1, -1, ROSA)]:
        d.line([(x, y + sy * L), (x, y), (x + sx * L, y)], fill=cor + (255,), width=e, joint="curve")
    base.alpha_composite(camada.filter(ImageFilter.GaussianBlur(9)))
    base.alpha_composite(camada.filter(ImageFilter.GaussianBlur(3)))
    base.alpha_composite(camada)


def pino(base, x, y, cor=ROSA):
    d = ImageDraw.Draw(base)
    d.ellipse((x, y, x + 34, y + 34), fill=cor + (255,))
    d.ellipse((x + 11, y + 11, x + 23, y + 23), fill=BRANCO + (255,))
    d.polygon([(x + 4, y + 26), (x + 30, y + 26), (x + 17, y + 48)], fill=cor + (255,))


def overlay(caminho, n=None, total=None):
    """Item overlay: thin top strip that hides the guide's title, neon corners and the small N/total marker."""
    if LIMPO:
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        degrade_vertical(img, 0, 84, (0, 0, 0), 255, 255)  # covers guide titles and the game's map tab bar
        degrade_vertical(img, 84, 150, (0, 0, 0), 255, 0)
        img.save(caminho)
        return
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    degrade_vertical(img, 0, 48, ROXO_ESCURO, 255, 245)  # the guide's title sits in the top ~40 px after the crop
    degrade_vertical(img, 48, 120, ROXO_ESCURO, 245, 0)
    degrade_vertical(img, 1560, H, ROXO, 0, 170)
    cantos_neon(img)
    if n:
        f = ImageFont.truetype(F_BLACK_IT, 46)
        _, _, w, _ = medir(f"{n}/{total}", f)
        texto_neon(img, 84 + w // 2, 64, f"{n}/{total}", f, CIANO, CIANO, raio=10)
    img.save(caminho)


# ---------------------------------------------------------------- opening board
def fundo_synthwave():
    img = gradiente(W, H, (18, 0, 38), (90, 0, 110)).convert("RGBA")
    linhas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(linhas)
    horizonte = 1460
    for i in range(1, 14):  # floor lines getting closer to the horizon
        y = horizonte + int((H - horizonte) * (i / 13) ** 2)
        d.line([(0, y), (W, y)], fill=ROSA + (150,), width=3)
    for i in range(-12, 13):
        d.line([(W // 2 + i * 26, horizonte), (W // 2 + i * 260, H)], fill=ROSA + (120,), width=3)
    img.alpha_composite(linhas.filter(ImageFilter.GaussianBlur(4)))
    img.alpha_composite(linhas)
    return img


def recorte_rosto(fonte_mp4, t, cx, saida):
    """Square still of the head from the source at time t (cx: head center as a fraction of the width)."""
    lado = 640
    x = max(0, min(1920 - lado, int(cx * 1920 - lado / 2)))
    sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(fonte_mp4), "-frames:v", "1",
        "-vf", f"crop={lado}:{lado}:{x}:70,scale=460:460:flags=lanczos,eq=saturation=1.15", str(saida)])


def recorte_quadrado(fonte_mp4, t, cx, topo, saida):
    """Square still from any source: side = 59% of the height (below the cropped top band), centered on cx."""
    sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(fonte_mp4), "-frames:v", "1",
        "-vf", f"crop=ih*0.59:ih*0.59:max(0\\,min(iw-ih*0.59\\,iw*{cx}-ih*0.295)):{topo}*ih/1080,"
               f"scale=460:460:flags=lanczos,eq=saturation=1.15", str(saida)])


def grade_posicoes(n_fotos):
    """Tile size and positions for n photos plus the final '?' tile; incomplete last row centered."""
    n = n_fotos + 1
    cols, lado = (3, 290) if n <= 9 else (4, 228) if n <= 16 else (5, 180)
    gap, y0 = 22, 470
    pos = []
    for i in range(n):
        lin, col = divmod(i, cols)
        na_linha = min(cols, n - lin * cols)
        x0 = (W - (na_linha * lado + (na_linha - 1) * gap)) // 2
        pos.append((x0 + col * (lado + gap), y0 + lin * (lado + gap)))
    return lado, pos


def quadro_abertura(cfg, fotos_png, duracao, trab, saida):
    """Animated board with every item: tiles pop in one by one, the last one is a mystery '?'."""
    itens = cfg["itens"]
    fotos = [Image.open(p).convert("RGBA") for p in fotos_png]
    lado, posicoes = grade_posicoes(len(fotos))
    f_num = ImageFont.truetype(F_BLACK_IT, 34)
    f_q = ImageFont.truetype(F_BLACK_IT, 150)

    def ladrilho(i):
        t = Image.new("RGBA", (lado + 40, lado + 40), (0, 0, 0, 0))
        cor = ROSA if i % 2 == 0 else CIANO
        glow = Image.new("RGBA", t.size, (0, 0, 0, 0))
        ImageDraw.Draw(glow).rounded_rectangle((14, 14, lado + 26, lado + 26), 26, outline=cor + (255,), width=10)
        t.alpha_composite(glow.filter(ImageFilter.GaussianBlur(9)))
        m = Image.new("L", (lado, lado), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, lado - 1, lado - 1), 22, fill=255)
        if i < len(fotos):
            t.paste(fotos[i].resize((lado, lado), Image.LANCZOS), (20, 20), m)
            num = str(i + 1)
        else:
            caixa = gradiente(lado, lado, (60, 0, 90), (255, 46, 136))
            t.paste(caixa, (20, 20), m)
            d = ImageDraw.Draw(t)
            l, tt, w, h = medir("?", f_q)
            d.text((20 + lado // 2 - w // 2 - l, 20 + lado // 2 - h // 2 - tt), "?", font=f_q, fill=BRANCO)
            num = str(len(itens))
        d = ImageDraw.Draw(t)
        d.rounded_rectangle((20, 20, lado + 20, lado + 20), 22, outline=cor + (255,), width=5)
        l, tt, w, h = medir(num, f_num)
        d.rounded_rectangle((26, 26, 26 + w + 22, 26 + h + 14), 10, fill=(20, 0, 40, 230))
        d.text((37 - l, 33 - tt), num, font=f_num, fill=cor)
        return t

    ladrilhos = [ladrilho(i) for i in range(len(posicoes))]
    base = fundo_synthwave()
    texto_neon(base, W // 2, 150, cfg["titulo"][0], ImageFont.truetype(F_BLACK_IT, 86), (ROSA, LARANJA), ROSA, raio=18)
    texto_neon(base, W // 2, 262, cfg["titulo"][1], ImageFont.truetype(F_BLACK_IT, 78), BRANCO, CIANO, raio=16)
    cantos_neon(base)
    pasta = trab / "quadro"
    pasta.mkdir(exist_ok=True)
    n_frames = int(round(duracao * 30))
    entrada = min(2.6, duracao * 0.45)  # all tiles in by this time
    for f in range(n_frames):
        t = f / 30
        fr = base.copy()
        for i, (lad, (x, y)) in enumerate(zip(ladrilhos, posicoes)):
            t0 = i * entrada / len(ladrilhos)
            k = (t - t0) / 0.35
            if k <= 0:
                continue
            k = min(k, 1.0)
            esc = 1 - (1 - k) ** 3 * 1.0 + (0.08 * (1 - k) if k < 1 else 0)  # ease-out with a little overshoot
            esc = max(0.05, min(1.08, esc))
            tam = max(1, int((lado + 40) * esc))
            img = lad.resize((tam, tam), Image.BILINEAR)
            if k < 1:
                img.putalpha(img.getchannel("A").point(lambda a, kk=k: int(a * min(1, kk * 1.6))))
            fr.alpha_composite(img, (x - 20 + (lado + 40 - tam) // 2, y - 20 + (lado + 40 - tam) // 2))
        fr.convert("RGB").save(pasta / f"f_{f:04d}.png")
    sh(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", str(pasta / "f_%04d.png"), "-t", f"{duracao:.3f}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(saida)])


# ---------------------------------------------------------------- video
ALT = 1990  # almost the smallest zoom that fills the frame; 70 px are cut at the top
LARG = round(ALT * 1920 / 1080)


def expr_x(ini, quadros):
    """Crop x as a piecewise-linear function of the clip time t. quadros: [(source_time, center_fraction), ...]."""
    pts = [(max(0.0, ts - ini), max(0, min(LARG - W, int(c * LARG - W / 2)))) for ts, c in quadros]
    pts.sort()
    e = str(pts[-1][1])
    for (t1, x1), (t0, x0) in zip(reversed(pts[1:]), reversed(pts[:-1])):
        if t1 - t0 < 1e-3:
            continue
        e = f"if(lt(t,{t1:.3f}),{x0}+({x1 - x0})*(t-{t0:.3f})/{t1 - t0:.3f},{e})"
    return f"if(lt(t,{pts[0][0]:.3f}),{pts[0][1]},{e})"


def segmento(fonte_mp4, trechos, png, saida):
    """trechos: [(inicio_na_fonte, duracao, quadros_x), ...] played back to back. Outputs a silent 30 fps clip."""
    entradas, filtros, rotulos = [], [], []
    for i, (ini, dur, quadros) in enumerate(trechos):
        entradas += ["-ss", f"{ini:.3f}", "-t", f"{dur:.3f}", "-i", str(fonte_mp4)]
        filtros.append(
            f"[{i}:v]fps=30,scale={LARG}:{ALT}:flags=lanczos,setsar=1,trim=duration={dur:.3f},setpts=PTS-STARTPTS,"
            f"crop={W}:{H}:x='{expr_x(ini, quadros)}':y=70[v{i}]")
        rotulos.append(f"[v{i}]")
    k = len(trechos)
    entradas += ["-loop", "1", "-i", str(png)]
    filtros.append(f"{''.join(rotulos)}concat=n={k}:v=1:a=0,unsharp=5:5:0.6,eq=saturation=1.15:contrast=1.04,"
                   f"colorbalance=rs=0.05:bs=0.07:rh=0.04:bh=-0.03" + ("[base]" if LIMPO else ",fade=t=in:st=0:d=0.16:color=0xFF2E88[base]"))
    filtros.append(f"[base][{k}:v]overlay=0:0:shortest=1,format=yuv420p[out]")
    total = sum(d for _, d, _ in trechos)
    sh(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(filtros),
        "-map", "[out]", "-t", f"{total:.3f}", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", str(saida)])


def ass_legendas(palavras, saida):
    """Small transcript captions at the bottom: one short phrase at a time, no word highlight."""
    cab = """[Script Info]
ScriptType: v4.00+
WrapStyle: 0
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,Inter ExtraBold,46,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,3.5,1.5,2,120,120,270,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

    def ts(t):
        h, r = divmod(max(t, 0), 3600)
        m, s = divmod(r, 60)
        return f"{int(h)}:{int(m):02d}:{s:05.2f}"

    frases, atual = [], []
    for p in palavras:
        atual.append(p)
        if len(atual) >= 7 or (p["palavra"][-1:] in ".,:?!" and len(atual) >= 2):
            frases.append(atual)
            atual = []
    if atual:
        frases.append(atual)
    linhas = []
    for i, f in enumerate(frases):
        fim = frases[i + 1][0]["inicio"] if i + 1 < len(frases) else f[-1]["fim"] + 0.6
        texto = " ".join(p["palavra"] for p in f).rstrip(",")
        linhas.append(f"Dialogue: 0,{ts(f[0]['inicio'])},{ts(fim)},L,,0,0,0,,{texto}")
    Path(saida).write_text(cab + "\n".join(linhas) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- generic lists (itens with "clipes")
def dimensoes(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                        "-of", "csv=p=0", str(mp4)], capture_output=True, text=True, check=True)
    w, h = r.stdout.strip().split(",")[:2]
    return int(w), int(h)


def segmento_generico(trechos, png, saida):
    """trechos: [(fonte_mp4, inicio, duracao, cx, topo_1080, base_1080), ...]. Each source is scaled just enough
    to fill the 9:16 frame between its cropped top and bottom bands (burned-in titles or subtitles),
    centered on cx (fraction of the source width)."""
    entradas, filtros, rotulos = [], [], []
    for i, (fonte, ini, dur, cx, topo, base) in enumerate(trechos):
        w, h = dimensoes(fonte)
        t_src = topo * h / 1080
        esc = max(W / w, H / (h - t_src - base * h / 1080))
        larg, alt = round(w * esc / 2) * 2, round(h * esc / 2) * 2
        x = max(0, min(larg - W, int(cx * larg - W / 2)))
        y = min(alt - H, round(t_src * esc))
        entradas += ["-ss", f"{ini:.3f}", "-t", f"{dur:.3f}", "-i", str(fonte)]
        filtros.append(f"[{i}:v]fps=30,scale={larg}:{alt}:flags=lanczos,setsar=1,trim=duration={dur:.3f},"
                       f"setpts=PTS-STARTPTS,crop={W}:{H}:{x}:{y}[v{i}]")
        rotulos.append(f"[v{i}]")
    k = len(trechos)
    entradas += ["-loop", "1", "-i", str(png)]
    filtros.append(f"{''.join(rotulos)}concat=n={k}:v=1:a=0,unsharp=5:5:0.6,eq=saturation=1.15:contrast=1.04,"
                   f"colorbalance=rs=0.05:bs=0.07:rh=0.04:bh=-0.03" + ("[base]" if LIMPO else ",fade=t=in:st=0:d=0.16:color=0xFF2E88[base]"))
    filtros.append(f"[base][{k}:v]overlay=0:0:shortest=1,format=yuv420p[out]")
    total = sum(t[2] for t in trechos)
    sh(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(filtros),
        "-map", "[out]", "-t", f"{total:.3f}", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", str(saida)])


def overlay_titulo(caminho, titulo):
    """Opening overlay for step-by-step episodes: the neon title over the footage, darker behind it."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    degrade_vertical(img, 0, 48, ROXO_ESCURO, 255, 245)
    degrade_vertical(img, 48, 520, ROXO_ESCURO, 245, 0)
    degrade_vertical(img, 1560, H, ROXO, 0, 170)
    cantos_neon(img)
    texto_neon(img, W // 2, 190, titulo[0], ImageFont.truetype(F_BLACK_IT, 86), (ROSA, LARANJA), ROSA, raio=18)
    texto_neon(img, W // 2, 300, titulo[1], ImageFont.truetype(F_BLACK_IT, 78), BRANCO, CIANO, raio=16)
    img.save(caminho)


def main_generico(pasta, cfg, palavras, duracao, trab):
    fonte_pad = RAIZ / cfg["fonte"]
    topo_pad = cfg.get("corte_topo", 0)
    marcador = cfg.get("marcador", True)

    def fonte_de(c):
        return RAIZ / c["fonte"] if c.get("fonte") else fonte_pad

    def topo_de(c):
        return c.get("corte_topo", topo_pad if not c.get("fonte") else 0)

    def base_de(c):
        return c.get("corte_base", cfg.get("corte_base", 0) if not c.get("fonte") else 0)

    idx, k = [], 0
    for it in cfg["itens"] + [cfg["fecho"]]:
        alvo = it["gatilho"].strip(".,:!?").lower()
        while palavras[k]["palavra"].strip(".,:!?\"'").lower() != alvo:
            k += 1
            if k >= len(palavras):
                sys.exit(f"gatilho não encontrado no texto: {it['gatilho']}")
        idx.append(k)
        k += 1
    inicios = [palavras[i]["inicio"] for i in idx]

    def trechos(clipes, dur):
        n = max(1, min(len(clipes), int(dur // 1.8)))
        partes = []
        for c in clipes[:n]:
            partes.append((fonte_de(c), c["t"], dur / n, c.get("x", 0.5), topo_de(c), base_de(c)))
        return partes

    total = len(cfg["itens"])
    segs = []
    abertura = trab / "seg_abertura.mp4"
    if LIMPO:  # open straight on gameplay: the opening clips, or a quick look at the first items
        png_t = trab / "ov_titulo.png"
        overlay(png_t)
        clipes_ab = cfg.get("abertura") or [it.get("foto") or it["clipes"][0] for it in cfg["itens"][:3]]
        segmento_generico(trechos(clipes_ab, inicios[0]), png_t, abertura)
    elif marcador:
        fotos = []
        for n, it in enumerate(cfg["itens"][:-1], 1):
            f = it.get("foto") or it["clipes"][0]
            p = trab / f"foto_{n:02d}.png"
            recorte_quadrado(fonte_de(f), f["t"], f.get("x", 0.5), topo_de(f), p)
            fotos.append(p)
        quadro_abertura(cfg, fotos, inicios[0], trab, abertura)
    else:
        png_t = trab / "ov_titulo.png"
        overlay_titulo(png_t, cfg["titulo"])
        clipes_ab = cfg.get("abertura") or cfg["fecho"]["clipes"]
        segmento_generico(trechos(clipes_ab, inicios[0]), png_t, abertura)

    for n, it in enumerate(cfg["itens"], 1):
        dur = inicios[n] - inicios[n - 1]
        png = trab / f"ov_{n:02d}.png"
        overlay(png, n=n if marcador else None, total=total)
        if it.get("mapa"):  # the in-game map with the location opens the item (user rule, 22/12/2026)
            mapas = it["mapa"] if isinstance(it["mapa"], list) else [it["mapa"]]
            m = min(3.4 * len(mapas), max(2.0, dur * 0.4 * len(mapas)), dur * 0.6)  # longer map: "não mostra onde é" (22/12)
            mp = [(fonte_de(c), c["t"], m / len(mapas), c.get("x", 0.5), max(topo_de(c), 80), base_de(c)) for c in mapas]
            segs.append((mp + trechos(it["clipes"], dur - m), png))
        else:
            segs.append((trechos(it["clipes"], dur), png))
    png_f = trab / "ov_fecho.png"
    overlay(png_f, n=total if marcador else None, total=total)
    segs.append((trechos(cfg["fecho"]["clipes"], duracao - inicios[-1]), png_f))

    lista = [f"file '{abertura}'"]
    for i, (tr, png) in enumerate(segs):
        out = trab / f"seg_{i:02d}.mp4"
        segmento_generico(tr, png, out)
        lista.append(f"file '{out}'")
        print(f"segmento {i + 1}/{len(segs)}", flush=True)
    return lista


def main_capitulos(pasta, cfg, palavras, duracao, trab):
    """Episode 01 style: one chaptered guide, map at chapter start and salon showcase at its end."""
    info = json.loads(next((RAIZ / cfg["fonte"]).parent.glob(Path(cfg["fonte"]).stem + ".info.json")).read_text())
    caps = info["chapters"]
    fonte_mp4 = RAIZ / cfg["fonte"]

    idx, k = [], 0
    for it in cfg["itens"] + [cfg["fecho"]]:
        while palavras[k]["palavra"].strip(".,:") != it["gatilho"]:
            k += 1
        idx.append(k)
        k += 1
    inicios = [palavras[i]["inicio"] for i in idx]

    def fim_cap(cap):
        """End of the usable salon footage of a chapter (the last chapter fades out with the video)."""
        return min(caps[cap - 1]["end_time"], info["duration"] - 1.5)

    def salao(cap, dur):
        e = fim_cap(cap)
        r = cfg["rosto"][str(cap)]
        quadros = [(e - 3.4, r[0]), (e - 2.2, r[1]), (e - 1.0, r[2])]
        fim = e - 0.4
        ini = max(fim - dur, fim - 3.6)
        partes = [(ini, min(dur, fim - ini), quadros)]
        if dur - (fim - ini) > 0.05:
            partes.append((fim - 1.2, dur - (fim - ini), quadros))
        return partes

    def mapa(cap, dur):
        ini = caps[cap - 1]["start_time"] + 6.0
        return [(ini, dur, [(ini, 0.5)])]

    segs = []
    abertura = trab / "seg_abertura.mp4"
    fotos = []
    for n, it in enumerate(cfg["itens"][:-1], 1):
        cap = it["cap"]
        p = trab / f"foto_{n:02d}.png"
        k = cfg.get("foto", {}).get(str(cap), 0)  # which head keyframe to use for the board photo (0: end-3.4 s)
        recorte_rosto(fonte_mp4, fim_cap(cap) - (3.4, 2.2, 1.0)[k], cfg["rosto"][str(cap)][k], p)
        fotos.append(p)
    quadro_abertura(cfg, fotos, inicios[0], trab, abertura)

    total = len(cfg["itens"])
    for n, it in enumerate(cfg["itens"], 1):
        ini, fim = inicios[n - 1], inicios[n]
        dur = fim - ini
        png = trab / f"ov_{n:02d}.png"
        overlay(png, n=n, total=total)
        if it["gatilho"] == "Mas":
            rev = next(p["inicio"] for p in palavras if p["inicio"] > ini and p["palavra"] == "Raspado")
            segs.append((mapa(it["cap"], rev - ini), png))
            segs.append((salao(it["cap"], fim - rev), png))
            continue
        m = min(1.6, dur * 0.3)
        segs.append((mapa(it["cap"], m) + salao(it["cap"], dur - m), png))

    png_f = trab / "ov_fecho.png"
    overlay(png_f, n=total, total=total)
    segs.append((salao(cfg["fecho"]["cap"], duracao - inicios[-1]), png_f))

    lista = [f"file '{abertura}'"]
    for i, (tr, png) in enumerate(segs):
        out = trab / f"seg_{i:02d}.mp4"
        segmento(fonte_mp4, tr, png, out)
        lista.append(f"file '{out}'")
        print(f"segmento {i + 1}/{len(segs)}", flush=True)
    return lista


def main():
    pasta = Path(sys.argv[1]).resolve()
    cfg = json.loads((pasta / "itens.json").read_text())
    palavras = json.loads((pasta / "palavras.json").read_text())
    vel = cfg.get("velocidade")
    if vel is None:  # slow the narration a little (never below 0.92) when it would end under the minimum
        vel = max(0.92, min(1.0, (palavras[-1]["fim"] + 0.6) / (DURACAO_MINIMA + 0.8)))
        if vel < 1.0:
            print(f"narração curta: velocidade {vel:.3f}")
    for p in palavras:
        p["inicio"] /= vel
        p["fim"] /= vel
    duracao = palavras[-1]["fim"] + 0.6
    if duracao < DURACAO_MINIMA:
        sys.exit(f"O vídeo daria {duracao:.1f} s, abaixo do mínimo de {DURACAO_MINIMA:.0f} s. Alongue o roteiro ou baixe a velocidade.")
    trab = pasta / "trabalho"
    trab.mkdir(exist_ok=True)
    if "clipes" in cfg["itens"][0]:
        lista = main_generico(pasta, cfg, palavras, duracao, trab)
    else:
        lista = main_capitulos(pasta, cfg, palavras, duracao, trab)
    (trab / "lista.txt").write_text("\n".join(lista) + "\n")
    sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(trab / "lista.txt"), "-c", "copy", str(trab / "video.mp4")])

    ass = trab / "legendas.ass"
    ass_legendas(palavras, ass)
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(trab / "video.mp4"), "-i", str(pasta / "audio.mp3"),
        "-filter_complex", f"[0:v]ass={ass}[v];[1:a]atempo={vel},loudnorm=I=-14:TP=-1.5:LRA=11,apad[a]",
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "5M", "-bufsize", "10M", "-c:a", "aac", "-b:a", "192k",
        "-t", f"{duracao:.3f}", "-movflags", "+faststart", str(pasta / "final.mp4")])
    print("pronto:", pasta / "final.mp4")


if __name__ == "__main__":
    main()
