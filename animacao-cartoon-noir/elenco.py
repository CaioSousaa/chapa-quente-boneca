"""Elenco: caricaturas em cartoon. Cabeca em coordenadas locais (0,0 = entre os olhos)."""
from motor import *  # noqa: F401,F403
from motor import INK

BASE = dict(yaw=0.0, pitch=0.0, roll=0.0, bob=0.0, open=0.0, wide=0.0, smile=0.0,
            brow=0.0, blink=0.0, gx=0.0, gy=0.0, tela=1.0)
CANAIS = list(BASE)

FICHA = {
    "trump": dict(
        pele="C27A42", sombra="16333D", tinta_pele="8A4E2C", rosa="D2512F",
        rosto=[(0, -330), (150, -325), (262, -270), (312, -150), (320, 0), (336, 120), (346, 235),
               (312, 345), (215, 418), (90, 440), (0, 432)],
        olho=dict(x=112, y=2, w=50, h=15, iris="6FA3BE", queda=9), nariz=(72, 150), boca=(252, 78),
        orelha=(322, 40, .95), terno="1C2C4A", terno2="101A2E", camisa="E9ECEA", gravata="B3201F"),
    "lula": dict(
        pele="AD6F46", sombra="15303A", tinta_pele="7A4429", rosa="C4482F",
        rosto=[(0, -372), (145, -360), (245, -295), (290, -165), (300, 0), (298, 130), (272, 250),
               (212, 350), (112, 408), (0, 422)],
        olho=dict(x=116, y=4, w=54, h=27, iris="4A2C1A", queda=10), nariz=(88, 150), boca=(258, 96),
        orelha=(300, 45, 1.05), terno="2A3038", terno2="171B21", camisa="E9ECEA", gravata="8E1B22"),
    "bolsonaro": dict(
        pele="C48A60", sombra="17343F", tinta_pele="8C5637", rosa="CC5236",
        rosto=[(0, -350), (130, -342), (226, -280), (262, -150), (264, -10), (266, 90), (236, 215),
               (214, 340), (150, 462), (70, 498), (0, 500)],
        olho=dict(x=104, y=6, w=50, h=17, iris="7FA6B0", queda=12), nariz=(68, 176), boca=(294, 104),
        orelha=(264, 46, 1.2), blush=0.3, terno="22344F", terno2="141F33", camisa="A9C4D8", gravata="1F7A3D"),
}


def deforma(cx, cy, s, p, boca_y, queixo=450.0):
    """Giro falso (paralaxe por profundidade) + mandibula + rotacao no pescoco, em torch."""
    def f(v, lift):
        x, y = v[:, 0], v[:, 1]
        dep = torch.sqrt(torch.clamp(1 - (x / 430) ** 2 - ((y - 40) / 600) ** 2, min=0.0)) + lift
        t = torch.clamp((y - boca_y) / (queixo - boca_y), 0, 1)
        y = y + p["open"] * 46 * t * t * (3 - 2 * t)
        x = x + p["yaw"] * 78 * dep
        y = y + p["pitch"] * 58 * dep + p["bob"]
        a = torch.tensor(p["roll"] * 0.13)
        X, Y = x, y - 480
        x = X * torch.cos(a) - Y * torch.sin(a)
        y = X * torch.sin(a) + Y * torch.cos(a) + 480
        return torch.stack([cx + s * x, cy + s * y], 1)
    return f


def corpo_warp(cx, cy, s, p):
    def f(v, lift):
        x, y = v[:, 0], v[:, 1]
        k = torch.clamp(1 - y / 700, 0, 1)
        return torch.stack([cx + s * (x + p["yaw"] * 16 * k), cy + s * (y + p["bob"] * 0.35 * k)], 1)
    return f


# ---------- pecas ----------
def corpo(q, F, nome):
    S = flat
    terno = shape(sym([(0, 20), (150, 10, 1), (330, 88), (545, 175), (650, 330), (700, 900, 1)]))
    q.add(terno.buffer(11), S(INK))
    q.add(terno, S(F["terno"]))
    q.add(shape([(230, 40), (700, 160), (760, 1000), (250, 1000), (330, 520), (300, 250)]).intersection(terno), S(F["terno2"]))
    q.add(rim(terno, -15, 9).intersection(box(150, -50, 900, 1000)), S("2E9BCB"))
    q.add(terno, ramp("C87A34", -200, 0, -760, 60, 0.13))
    for sx in (-1, 1):  # vincos da manga
        q.add(ink([(sx * 430, 330), (sx * 448, 520), (sx * 425, 900)], 15, (0.05, 1)), S(INK))
        q.add(ink([(sx * 560, 300), (sx * 500, 400), (sx * 470, 520)], 13), S(INK))
    # pescoco
    pesc = Polygon(sym([(0, -260), (178, -260), (186, 20), (120, 150), (0, 230)]))
    q.add(pesc.buffer(8), S(INK))
    q.add(pesc, S(F["pele"]))
    q.add(Polygon([(40, -260), (200, -260), (200, 60), (90, 170), (60, 60)]).intersection(pesc), S(F["sombra"]))
    # camisa e gravata
    cam = Polygon([(-186, -20), (0, 175), (186, -20), (150, 380), (40, 760), (-40, 760), (-150, 380)])
    q.add(cam, S(F["camisa"]))
    q.add(Polygon([(0, 175), (186, -20), (150, 380), (40, 760), (30, 760)]), S("5E7F8E"))
    lam = shape([(-34, 208, 1), (34, 208, 1), (62, 420), (92, 760, 1), (-92, 760, 1), (-62, 420)])
    q.add(lam.buffer(7), S(INK))
    q.add(lam, S(F["gravata"]))
    if nome == "bolsonaro":
        for i in range(8):
            y = 250 + i * 78
            q.add(Polygon([(-120, y + 60), (120, y - 30), (120, y - 8), (-120, y + 82)]).intersection(lam), S("E3B92B"))
    if nome == "lula":
        for i in range(8):
            y = 250 + i * 70
            q.add(Polygon([(-120, y - 30), (120, y + 60), (120, y + 74), (-120, y - 16)]).intersection(lam), S("D9D2C4"))
    q.add(Polygon([(22, 200), (120, 200), (120, 800), (40, 800)]).intersection(lam), S(INK, 0.38))
    no = shape([(-52, 128, 1), (52, 128, 1), (36, 214, 1), (-36, 214, 1)])
    q.add(no.buffer(7), S(INK))
    q.add(no, S(F["gravata"]))
    q.add(Polygon([(14, 120), (60, 120), (40, 220), (8, 220)]).intersection(no), S(INK, 0.38))
    for sx in (-1, 1):  # colarinho
        col = Polygon([(sx * 192, -62), (sx * 40, 128), (sx * 112, 236), (sx * 236, 62)])
        q.add(col.buffer(7, join_style=2), S(INK))
        q.add(col, S(F["camisa"] if sx < 0 else "6C8E9D"))
        lap = Polygon([(sx * 196, 10), (sx * 262, 62), (sx * 322, 320), (sx * 238, 338), (sx * 286, 400),
                       (sx * 44, 800), (sx * 26, 760), (sx * 118, 420)])
        q.add(lap.buffer(8, join_style=2), S(INK))
        q.add(lap, S(F["terno"] if sx < 0 else F["terno2"]))
        if sx < 0:
            q.add(lap, ramp("C87A34", -60, 0, -330, 40, 0.05))
        else:
            q.add(rim(lap, -9, 5).intersection(box(200, 0, 400, 330)), S("2E9BCB"))
    # sombra projetada do queixo
    q.add(shape([(-230, -260), (230, -260), (215, 0), (120, 96), (0, 88), (-90, 40), (-190, -60)])
          .intersection(unary_union([pesc, cam])), S(INK))


def orelhas(q, F):
    x, y, k = F["orelha"]
    for sx in (-1, 1):
        o = shape([(sx * (x - 30), y - 85), (sx * (x + 22 * k), y - 112 * k), (sx * (x + 58 * k), y - 70), (sx * (x + 52 * k), y + 10),
                   (sx * (x + 32 * k), y + 78 * k), (sx * (x + 2), y + 100 * k), (sx * (x - 30), y + 60)])
        q.add(o.buffer(8), flat(INK))
        q.add(o, flat(F["pele"] if sx < 0 else F["sombra"]))
        q.add(shape([(sx * (x + 4), y - 66), (sx * (x + 36), y - 58), (sx * (x + 30), y - 4), (sx * (x + 8), y + 44), (sx * (x + 14), y - 14)]),
              flat(F["tinta_pele"] if sx < 0 else INK))
        q.add(ink([(sx * (x + 2), y - 70), (sx * (x + 42), y - 72), (sx * (x + 38), y), (sx * (x + 14), y + 52)], 9), flat(INK))
        if sx > 0:
            q.add(rim(o, -10, 3), flat("35B4DC"))


def rosto(q, F, p):
    R = shape(sym(F["rosto"]))
    qx = max(a[1] for a in F["rosto"])
    q.add(unary_union([R.buffer(9), move(R, 0, 7).buffer(7)]), flat(INK))
    q.add(R, flat(F["pele"]))
    q.add(R, ramp("FFB56A", 40, 0, -330, -40, 0.22))
    for sx in (-1, 1):
        q.add(R, glow(F["rosa"], sx * 190, 120, 125, 95, F.get("blush", 0.5)))
    sh = shape([(150, -420), (420, -420), (420, 520), (-10, 560), (120, 420), (205, 300), (232, 170), (210, 95),
                (196, 20), (214, -60), (196, -200)]).intersection(R)
    q.add(sh, flat(F["sombra"]))
    q.add(R, ramp("4CC4EE", 0, qx - 225, 0, qx + 30, 0.9 * p["tela"]))
    q.add(rim(R, -15, 3).intersection(box(90, -140, 500, qx - 25)), flat("38B8DE"))
    return R


def olhos(q, F, p, nome):
    o = F["olho"]
    for sx in (-1, 1):
        cx, cy, w, h = sx * o["x"], o["y"], o["w"], o["h"]
        k = max(0.0, min(1.0, 1 - p["blink"]))
        d = o["queda"]
        dentro, fora = (-sx * w, 2), (sx * w, d)
        sob = [dentro, (-sx * w * 0.45, -h * k + 4 * (1 - k)), (sx * w * 0.3, -h * 1.02 * k + 6 * (1 - k)), fora]
        inf = [fora, (sx * w * 0.45, h * 0.62 + 5), (-sx * w * 0.4, h * 0.6 + 2), dentro]
        at = lambda L: [(cx + a, cy + b) for a, b in L]
        # palpebra e olheira
        q.add(shape(at([(-sx * w * 1.15, 0), (-sx * w * .5, -h * 1.75), (sx * w * .5, -h * 1.8), (sx * w * 1.25, d),
                        (sx * w * .6, h * 1.5), (-sx * w * .6, h * 1.45)])),
              flat("E8B48A" if nome == "trump" and sx < 0 else F["tinta_pele"], 0.5 if sx < 0 else 0.35))
        alm = Polygon(np.vstack([spline(at(sob)), spline(at(inf))])).buffer(0)
        q.add(alm, flat("E6EEEE" if sx < 0 else "A9C9D3"))
        ix, iy, r = cx + p["gx"] * w * 0.42, cy + 1 + p["gy"] * h * 0.5, h * 0.92
        q.add(Point(ix, iy).buffer(r).intersection(alm), flat(INK))
        q.add(Point(ix, iy).buffer(r - 4).intersection(alm), flat(F["olho"]["iris"]))
        q.add(Point(ix, iy).buffer(r * 0.5).intersection(alm), flat(INK))
        q.add(Point(ix - 6, iy - 7).buffer(4.5).intersection(alm), flat("FFFFFF"))
        q.add(ink(at([(-sx * (w + 4), 5)] + sob[1:3] + [(sx * (w + 13), d + 5)]), 14, (0.25, 0.2)), flat(INK))
        q.add(ink(at(inf), 6, (0.3, 0.1)), flat(INK))
        q.add(ink(at([(-sx * w * .8, -h * 1.35), (0, -h * 1.95), (sx * w * 1.1, -h * 0.95)]), 6), flat(INK))
        if F.get('cilio'):
            for a in (0, 1, 2):
                q.add(ink(at([(sx * (w + 2 - a * 11), d - a * 7), (sx * (w + 22 - a * 9), d - 17 - a * 8)]), 7, (1, .05)), flat(INK))
        if not F.get('idade', 1):
            continue
        q.add(ink(at([(-sx * w * .75, h * 1.35), (0, h * 1.95), (sx * w * 1.0, h * 1.35)]), 7), flat(INK))
        if nome != "bolsonaro":
            q.add(ink(at([(-sx * w * .4, h * 2.2), (sx * w * .3, h * 2.6), (sx * w * .95, h * 2.05)]), 5), flat(INK, 0.8))
        # pes de galinha
        for a in (-12, 4, 20):
            q.add(ink(at([(sx * (w + 24), d + a * 0.5), (sx * (w + 58), d + a * 1.5)]), 5, (1, 0.05)), flat(INK, 0.85))


def nariz(q, F, nome):
    w, b = F["nariz"]
    q.add(shape([(12, -34, 1), (30, 20), (w * .72, b - 60), (w + 2, b - 18), (w * .7, b + 14), (6, b + 14, 1), (24, b - 45), (10, 40)]),
          flat(F["sombra"]), 0.12)
    q.add(ink([(-20, -28), (-26, 25), (-34, b - 72)], 6, (0.1, 0.05)), flat(INK, 0.7), 0.1)
    for sx in (-1, 1):
        q.add(ink([(sx * w * .72, b - 52), (sx * (w + 5), b - 22), (sx * w * .86, b + 10), (sx * w * .55, b + 6)], 10, (0.1, 0.3)), flat(INK), 0.12)
        q.add(shape([(sx * 12, b + 8), (sx * w * .34, b - 7), (sx * w * .68, b + 3), (sx * w * .4, b + 14)]), flat(INK), 0.12)
    q.add(ink([(-16, b + 10), (0, b + 20), (16, b + 10)], 9), flat(INK), 0.12)
    if nome != "bolsonaro":  # ponta redonda
        q.add(ink([(-w * .42, b - 26), (-w * .3, b - 46), (-w * .05, b - 52)], 5), flat(INK, 0.6), 0.14)
        q.add(shape([(-26, b - 40), (-10, b - 46), (-6, b - 34), (-20, b - 28)]), flat("FFD9B0", 0.7), 0.14)


def boca(q, F, p, nome):
    y0, w0 = F["boca"]
    w = w0 * (1 + 0.34 * p["wide"])
    o, s = max(0.0, p["open"]), p["smile"]
    canto = y0 - 20 * s
    ab = 74 * o
    bico = 1.0 if nome == "trump" else 0.0
    sup = [(-w, canto), (-w * .5, y0 - 5 - 5 * o - 4 * bico), (0, y0 - 5 - 5 * o + 6 * s), (w * .5, y0 - 5 - 5 * o - 4 * bico), (w, canto)]
    inf = [(w, canto), (w * .55, y0 + 4 + 12 * s + ab * .78), (0, y0 + 6 + 14 * s + ab), (-w * .55, y0 + 4 + 12 * s + ab * .78), (-w, canto)]
    cav = Polygon(np.vstack([spline(sup), spline(inf)])).buffer(0)
    if nome == "trump":  # labios projetados
        q.add(cav.buffer(17).intersection(box(-w * .86, 0, w * .86, 999)), flat("A85740"))
        q.add(cav.buffer(17).intersection(box(w * .3, 0, w * .86, 999)), flat("4A3F48", 0.8))
    elif o > 0.05 or nome == "bolsonaro" or F.get("labio"):
        q.add(cav.buffer(9).intersection(box(-w * .8, y0 - (12 if F.get("labio") else 0), w * .8, 999)), flat(F.get("labio", "9A5440"), 0.95 if F.get("labio") else 0.8))
    q.add(cav.buffer(5), flat(INK))
    if o > 0.06 or s > 0.45:
        q.add(cav, flat("12090B"))
        dentes = Polygon(np.vstack([spline(sup), (spline(sup) + [0, 13 + 13 * min(1, o * 1.6 + s * .5)])[::-1]])).buffer(0)
        dentes = dentes.intersection(cav.buffer(-2)).intersection(box(-w * .84, 0, w * .84, 999))
        q.add(dentes, flat("DCEEF2"))
        for i in (-3, -2, -1, 0, 1, 2, 3):
            q.add(ink([(i * w * .22, y0 - 10), (i * w * .22, y0 + 40)], 2.5, (1, 1)).intersection(dentes), flat("4D7C8C", 0.8))
        if o > 0.2:
            q.add(affinity.scale(Point(0, y0 + 14 * s + ab + 8).buffer(1), w * .5, 28 * o + 5).intersection(cav.buffer(-3)), flat("B93A36"))
    q.add(ink([(-w - 13, canto - 5 - 5 * s), (-w * .5, sup[1][1] - 2), (0, sup[2][1] - 1), (w * .5, sup[3][1] - 2), (w + 13, canto - 5 - 5 * s)],
              11, (0.45, 0.45)), flat(INK))
    # covinha do queixo
    yq = y0 + 62 + 14 * s + ab * .72
    if nome != "lula":
        q.add(shape([(-52, yq), (0, yq + 9), (52, yq), (0, yq + 24)]), flat(F["sombra"], 0.95))
        q.add(ink([(-56, yq - 2), (0, yq + 9), (56, yq - 2)], 6), flat(INK))
    return cav


def bochechas(q, F, p, nome, R):
    y0, w0 = F["boca"]
    if not F.get('idade', 1):
        return
    d = 10 * p["smile"] + 16 * p["wide"]
    fim = (w0 + 40 + d, y0 + 18) if nome != "lula" else (w0 + 36 + d, y0 - 44)
    for sx in (-1, 1):
        q.add(ink([(sx * (F["nariz"][0] + 16), F["nariz"][1] - 22), (sx * (w0 + 26 + d), y0 - 66), (sx * fim[0], fim[1])],
                  10, (0.1, 0.05)), flat(INK, 0.95))
    if nome == "trump":  # papada
        q.add(ink([(-278, 292), (-232, 366), (-128, 404)], 9), flat(INK, 0.9))
        q.add(ink([(278, 292), (232, 366), (128, 404)], 9), flat(INK, 0.9))
        for sx in (-1, 1):
            q.add(ink([(sx * 150, 232), (sx * 172, 290), (sx * 150, 346)], 8), flat(INK, 0.85))
    if nome == "bolsonaro":  # rosto magro: covas nas faces, sulcos e queixo marcado
        for sx in (-1, 1):
            q.add(shape([(sx * 236, 110, 1), (sx * 196, 190), (sx * 184, 300), (sx * 206, 350, 1), (sx * 232, 240)]).intersection(R),
                  flat(F["tinta_pele"] if sx < 0 else "0C222B", 0.55))
            q.add(ink([(sx * 226, 128), (sx * 192, 210), (sx * 186, 300)], 9), flat(INK, 0.9))
            q.add(ink([(sx * (w0 + 52 + d), y0 - 6), (sx * (w0 + 44 + d), y0 + 40), (sx * (w0 + 18 + d), y0 + 78)], 8), flat(INK, 0.85))
        q.add(ink([(-88, 446), (-58, 420), (0, 412), (58, 420), (88, 446)], 7), flat(INK, 0.8))
        for sx in (-1, 1):
            q.add(ink([(sx * 16, -46), (sx * 21, -18), (sx * 15, 6)], 7), flat(INK, 0.85))
    for i, (yy, ww) in enumerate(((-150, 130), (-112, 150)) if nome != "lula" else ((-205, 135), (-160, 158), (-116, 130))):
        q.add(ink([(-ww, yy + 6), (-ww * .3, yy - 5 - 6 * p["brow"]), (ww * .35, yy + 2 - 6 * p["brow"]), (ww, yy + 3)], 5), flat(INK, 0.6))


def sobrancelhas(q, F, p, nome):
    b = -16 * p["brow"]
    cor, luz, esp, incl = {"trump": ("B98A45", "E8C070", 21, 17), "lula": ("6E7476", "C9CFCE", 30, -4),
                           "bolsonaro": ("241A15", "5A4436", 27, 9)}.get(nome) or F["sobr"]
    x = F["olho"]["x"]
    for sx in (-1, 1):
        c = [(sx * (x - 74), -50 + b + incl), (sx * (x - 10), -68 + b), (sx * (x + 50), -64 + b), (sx * (x + 88), -38 + b)]
        g = ink(c, esp, (0.75, 0.1), peak=0.35)
        m = {"trump": 5, "lula": 8}.get(nome, 0)
        tufos = [ink([(sx * (x - 62 + i * 110 / m), -56 + b + incl * (1 - i / m) + i), (sx * (x - 40 + i * 112 / m), -78 + b + i * 3.4)], 13, (1, .05))
                 for i in range(m)]
        g = unary_union([g] + tufos)
        q.add(g.buffer(5), flat(INK))
        q.add(g, flat(cor if sx < 0 else (cor if nome not in ("trump", "lula") else "4B5A5C")))
        q.add(move(g, -sx * 0 - 2, -6).intersection(g).intersection(box(-400, -400, 0, 400)), flat(luz, 0.55))


def cabelo(q, F, p, nome):
    S = flat
    if nome == "trump":
        fora = [(-326, 20, 1), (-362, -100), (-392, -225), (-372, -365), (-262, -462), (-80, -512), (130, -520), (310, -462), (398, -330),
                (388, -160), (332, 20, 1)]
        dentro = [(306, -60), (304, -150), (284, -205, 1), (170, -158), (30, -136), (-120, -152), (-236, -222, 1), (-288, -170), (-308, -70)]
        g = shape(fora + dentro)
        base, esc, cl = "D79A3C", "7A4A1C", "F6CF76"
        ga, gb = [(-286, -206), (-120, -172), (70, -152), (290, -216)], [(-374, -230), (-290, -420), (20, -505), (385, -330)]
        n, dente = 17, 0
    elif nome == "lula":
        fora = [(-296, 40, 1), (-326, -70), (-338, -200), (-306, -330), (-215, -428), (-60, -470), (110, -466), (240, -412), (318, -300),
                (336, -170), (322, -60), (300, 40, 1)]
        dentro = [(286, -70), (272, -190), (236, -280, 1), (165, -318), (70, -306), (0, -338, 1), (-80, -306), (-170, -316), (-238, -276, 1),
                  (-270, -190), (-284, -70)]
        g = shape(fora + dentro)
        base, esc, cl = "A9B0B0", "4C5C61", "E9EDEA"
        ga, gb = [(-228, -290), (-90, -318), (80, -318), (228, -290)], [(-326, -200), (-215, -425), (90, -466), (332, -190)]
        n, dente = 12, 9
    else:
        fora = [(-264, 30, 1), (-290, -90), (-306, -220), (-290, -345), (-205, -436), (-40, -478), (140, -462), (250, -392), (298, -262),
                (290, -100), (266, 30, 1)]
        dentro = [(250, -80), (246, -200), (208, -312, 1), (140, -250), (30, -196), (-90, -162), (-196, -160, 1), (-238, -120), (-250, -50)]
        g = shape(fora + dentro)
        base, esc, cl = "3A2A20", "120D0B", "7C5A3E"
        ga, gb = [(-206, -168), (-50, -188), (90, -238), (206, -318)], [(-298, -200), (-215, -410), (20, -476), (232, -372)]
        n, dente = 14, 8
    # pontas serrilhadas no topo
    esp = []
    b = spline(fora, False, 10)
    for i in range(12, len(b) - 12, 7):
        t = b[i + 5] - b[i]
        nn = np.array([t[1], -t[0]]) / (np.linalg.norm(t) + 1e-6)
        esp.append(Polygon([b[i] - nn * 8, b[i + 6 if i + 6 < len(b) else -1] - nn * 8, b[i] + t * 1.3 + nn * dente * (1.2 + .5 * math.sin(i))]))
    g = unary_union([g] + (esp if dente else [])).buffer(0)
    q.add(g.buffer(9), S(INK), -0.02)
    q.add(g, S(base))
    # sombra chapada do lado direito e por baixo da franja
    q.add(shape([(90, -600), (460, -600), (460, 60), (240, 60), (250, -200), (150, -300)]).intersection(g), S(esc))
    q.add(move(g, 0, -34).symmetric_difference(g).intersection(g).intersection(box(-260, -330, 260, -150)), S(esc, 0.9))
    for i in range(n):  # mechas
        k = (i + 0.6) / n
        c = between(ga, gb, k)
        a, z = 2 + (i * 7) % 9, 38 - (i * 5) % 8
        q.add(ink(c[a:z:3], 7 + (i % 3) * 3, (0.05, 0.05), n=4, peak=0.35 + 0.1 * (i % 4)).intersection(g), S(esc if i % 3 else INK))
        if i % 2 == 0:
            c = between(ga, gb, k + 0.4 / n)
            q.add(ink(c[a + 1:24:3], 11, (0.05, 0.05), n=4).intersection(g), S(cl))
            q.add(ink(c[25:39:3], 6, (0.05, 0.05), n=4).intersection(g), S("2E7F9C" if nome != "trump" else "A8763A", .8))
    if nome == "bolsonaro":  # temporas grisalhas
        for sx in (-1, 1):
            for i in range(11):
                x, y = sx * (252 + 3.6 * i), -205 + i * 5
                q.add(ink([(x, y), (x + sx * 2, y + 70), (x - sx * (4 + i * .8), y + 150 + (i * 37) % 50)], 7, (0.05, 0.05)).intersection(g),
                      S("9AA09C" if sx < 0 else "4F6C76", .9))
    q.add(g, ramp("FF9C3A", -120, 0, -400, 0, 0.12))
    q.add(rim(g, -16, 9).intersection(box(40, -700, 500, 20)), S("36B2DC"))


def barba(q, F, p, R, cav):
    y0 = F["boca"][0]
    mas = R.buffer(15)
    dentro = shape([(-305, -30, 1), (-268, 70), (-232, 165), (-168, 214), (-120, 196), (-70, 186), (0, 192), (70, 186), (120, 196), (168, 214),
                    (232, 165), (268, 70), (305, -30, 1), (0, -400)])
    g = mas.difference(dentro).intersection(box(-400, -20, 400, 600))
    tuf = []
    b = np.array(R.exterior.coords)
    b = b[b[:, 1] > 150]
    b = b[np.argsort(np.arctan2(b[:, 0], b[:, 1]))]
    for i in range(0, len(b) - 3, 3):
        d = b[i] / np.linalg.norm(b[i])
        tuf.append(Polygon([b[i], b[i + 3], (b[i] + b[i + 3]) / 2 + d * (F.get("tufo", 27) + 6 * math.sin(i * 2.1))]))
    g = unary_union([g] + tuf).buffer(0)
    q.add(g.buffer(8), flat(INK), -0.02)
    cb = F.get("barba", ("B4BABA", "33494F", "F1F4F0", "55656A"))
    q.add(g, flat(cb[0]))
    q.add(g.intersection(shape([(150, -60), (460, -60), (460, 620), (-10, 620), (110, 440), (196, 320), (222, 190)])), flat(cb[1]))
    # fios
    for i in range(46):
        a = -1.32 + 2.64 * i / 45
        r0 = 285 + 42 * math.sin(i * 2.7)
        x, y = r0 * math.sin(a) * 0.93, 45 + r0 * math.cos(a)
        f = ink([(x, y), (x * 1.07 + 4 * math.sin(i), y + 26), (x * 1.09, y + 52)], 6, (0.1, 0.05)).intersection(g)
        q.add(f, flat((cb[2], cb[3], INK)[i % 3], 0.95))
    q.add(g, ramp("4CC4EE", 0, 270, 0, 450, 0.85 * p["tela"]))
    q.add(rim(mas.union(g), -14, 4).intersection(g).intersection(box(120, 0, 500, 400)), flat("38B8DE"))
    return g


def bigode(q, F, p):
    y0, w0 = F["boca"]
    w = w0 * (1 + 0.3 * p["wide"])
    s = p["smile"]
    for sx in (-1, 1):
        g = shape([(sx * 3, y0 - 66, 1), (sx * 52, y0 - 74), (sx * (w + 14), y0 - 46 - 8 * s), (sx * (w + 46), y0 + 22 - 14 * s, 1),
                   (sx * (w - 6), y0 - 2 - 8 * s), (sx * 48, y0 - 10), (sx * 5, y0 - 16, 1)])
        q.add(g.buffer(6), flat(INK), 0.03)
        q.add(g, flat(F.get("bigode", ("D3D8D6", "5C7278"))[0 if sx < 0 else 1]), 0.03)
        for i in range(6):
            x = sx * (16 + i * (w / 6.2))
            q.add(ink([(x, y0 - 66 + i * 3), (x + sx * 10, y0 - 42 + i * 3), (x + sx * 22, y0 - 16 + i * 2)], 6, (0.1, 0.05)).intersection(g),
                  flat(INK if i % 2 else "7E8C8E"), 0.03)


def personagem(q, nome, cx, cy, s, pose, z=0.0):
    F, p = FICHA[nome], {**BASE, **pose}
    q.z = z
    qx = max(a[1] for a in F["rosto"])
    q.warp = corpo_warp(cx, cy + (qx + 20) * s, s, p)
    corpo(q, F, nome)
    q.warp = deforma(cx, cy, s, p, F["boca"][0], qx)
    orelhas(q, F)
    R = rosto(q, F, p)
    if nome == "lula":
        barba(q, F, p, R, None)
    bochechas(q, F, p, nome, R)
    olhos(q, F, p, nome)
    nariz(q, F, nome)
    boca(q, F, p, nome)
    if nome == "lula":
        bigode(q, F, p)
    cabelo(q, F, p, nome)
    sobrancelhas(q, F, p, nome)
    q.warp = None


# ---------- cenarios ----------
def janela(q, x, y, w, h, semente=1, persiana=0.45):
    rng = np.random.RandomState(semente)
    q.add(box(x - 26, y - 26, x + w + 26, y + h + 30), flat(INK))
    q.add(box(x, y, x + w, y + h), flat("0B2A55"))
    q.add(box(x, y, x + w, y + h), ramp("2C6FA8", 0, y, 0, y + h, 0.7))
    px = x
    while px < x + w:  # predios
        lw = rng.randint(50, 110)
        t = y + h * rng.uniform(0.45, 0.75)
        q.add(box(px, t, min(px + lw, x + w), y + h), flat("06172E"))
        for _ in range(5):
            a, b = px + rng.uniform(8, lw - 18), rng.uniform(t + 12, y + h - 20)
            if a + 9 < x + w:
                q.add(box(a, b, a + 9, b + 14), flat("F2C35B"))
        px += lw
    for i in range(int(h * persiana / 24)):
        q.add(box(x, y + i * 24, x + w, y + i * 24 + 17), flat("123039"))
        q.add(box(x, y + i * 24, x + w, y + i * 24 + 3), flat("2A6B80"))
    q.add(box(x + w / 2 - 8, y, x + w / 2 + 8, y + h), flat(INK))
    q.add(box(x - 34, y + h + 14, x + w + 34, y + h + 40), flat("0E2A33"))
    q.add(box(x - 34, y + h + 14, x + w + 34, y + h + 18), flat("2A7E9C"))


def lustre(q, x, y, r, a=1.0):
    q.add(box(x - 3, -200, x + 3, y), flat(INK))
    q.add(Point(x, y).buffer(r * 4.2), glow("D98A32", x, y, r * 4.2, r * 4.2, 0.42 * a))
    g = affinity.scale(Point(x, y).buffer(r), 1.08, 0.9)
    q.add(g.buffer(6), flat(INK))
    q.add(g, flat("E9A94A"))
    q.add(g, glow("FFF0B8", x, y + 8, r * 1.1, r, 0.95 * a))
    for i in range(-3, 4):
        yy = y + i * r * .25
        w = 1.08 * r * math.sqrt(max(0, 1 - (i * .25 / .9) ** 2))
        q.add(ink([(x - w, yy), (x, yy + 6), (x + w, yy)], 3, (1, 1)), flat("9A5F22", 0.8))


def fundo(q, tipo, lamp=1.0):
    q.warp, q.z = None, -7.0
    parede = {"trump": "0A2230", "lula": "0C2A29", "bolsonaro": "0B2433", "sala": "0C2A2B"}[tipo]
    q.add(box(-500, -500, 1580, 2420), flat(parede))
    q.add(box(-500, -500, 1580, 2420), ramp("02080C", 0, 700, 0, -100, 0.9))
    if tipo == "trump":
        janela(q, 690, 480, 420, 560, 3)
        for i in range(7):  # luz da persiana na parede
            q.add(Polygon([(-80, 640 + i * 46), (230, 560 + i * 46), (230, 582 + i * 46), (-80, 662 + i * 46)]), flat("15506E", 0.75))
    elif tipo == "lula":
        janela(q, -40, 520, 380, 540, 8)
        lustre(q, 890, 480, 105, lamp)
    elif tipo == "bolsonaro":
        janela(q, 730, 560, 420, 520, 5, 0.25)
        q.add(Polygon([(60, 560), (270, 560), (270, 830), (60, 830)]).buffer(8), flat(INK))
        q.add(box(60, 560, 270, 830), flat("12394A"))
        q.add(Polygon([(75, 815), (150, 660), (190, 740), (215, 700), (258, 815)]), flat("081A24"))
        lustre(q, 170, 400, 85, lamp)
    else:
        janela(q, 290, 560, 500, 420, 11)
        lustre(q, 540, 452, 82, lamp)
    q.add(box(-500, 900, 1580, 2420), ramp("02070A", 0, 1000, 0, 1900, 0.95))


def vinheta(q):
    q.warp, q.z = None, 2.0
    q.add(box(-100, 1380, 1180, 2020), ramp("010406", 0, 1400, 0, 1960, 0.88))
    q.add(box(-100, -100, 1180, 420), ramp("01060A", 0, 420, 0, 0, 0.6))
