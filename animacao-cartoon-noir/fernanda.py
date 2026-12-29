"""Fernanda: personagem principal do canal. Rosto, cabelo, maos, objetos de maquiagem e o quarto dela.
Cabeca: (0,0) entre os olhos. Corpo: (0,0) na base do pescoco. A camera e o espelho da penteadeira.

blender -b -P fernanda.py -- SAIDA [pose ...]   : quadros do molde"""
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gente import *  # noqa: E402,F401,F403
from gente import BASE, FICHA, INK, QUADRADO, ficha  # noqa: E402
from shapely.geometry import LineString  # noqa: E402

PELE, SOMBRA, TINTA = "F0BC9C", "9A5A6C", "CF8E74"
RIM = "38B8DE"
BATOM, BATOM2, UNHA = "D0182F", "7E0F27", "D0182F"
CAB, CAB2, BRILHO, BRILHO2 = "1A1622", "100D17", "4F7FC0", "CFEBFF"
QUEIXO = 420
ROSTO = [(0, -345), (118, -338), (200, -280), (228, -160), (236, -40), (249, 50), (246, 136), (209, 230), (146, 312), (78, 380), (30, 415), (0, QUEIXO)]
S = flat


def peca(q, g, cor, somb=None, cor2=None, b=8, luz=RIM, corte=None, lift=0.0, dr=-11):
    """Contorno, cor, sombra dura e contraluz de uma vez."""
    q.add(g.buffer(b), S(INK), lift)
    q.add(g, S(cor), lift)
    if somb is not None:
        q.add(somb.intersection(g), S(cor2), lift)
    if luz:
        r = rim(g, dr, 4)
        q.add(r.intersection(corte) if corte is not None else r, S(luz), lift)


# ---------- movimento ----------
def warp_cabelo(cx, cy, s, p):
    """Segue a cabeca, sem a mandibula, e balanca as pontas."""
    base = deforma(cx, cy, s, {**p, "open": 0.0}, 262, QUEIXO)

    def f(v, lift):
        v = v.clone()
        k = torch.clamp((v[:, 1] + 100) / 850, 0, 1) ** 2
        v[:, 0] = v[:, 0] + p.get("vento", 0.0) * 46 * k
        return base(v, lift)
    return f


# ---------- cabelo ----------
PX = -46  # risca do cabelo
FORA_D = [(PX, -474), (110, -480), (262, -416), (346, -280), (338, -120), (404, 30), (340, 190), (424, 350), (346, 510), (430, 660), (352, 800), (404, 880)]
DENT_D = [(PX + 4, -306), (66, -286), (156, -230), (208, -146), (222, -50), (246, 60), (214, 190), (262, 330), (186, 480), (264, 630), (236, 770), (404, 880)]
FORA_E = [(PX, -474), (-176, -462), (-300, -384), (-356, -246), (-342, -90), (-412, 60), (-344, 220), (-430, 380), (-350, 540), (-436, 690), (-356, 826), (-410, 900)]
DENT_E = [(PX - 4, -306), (-124, -276), (-186, -214), (-216, -136), (-224, -46), (-248, 66), (-214, 200), (-264, 340), (-188, 495), (-266, 645), (-238, 790), (-410, 900)]


def cabelo_tras(q):
    d = [(0, -466), (196, -446), (334, -330), (366, -170), (428, -20), (384, 130), (470, 290), (396, 450), (490, 610), (408, 750), (468, 880), (330, 930), (170, 870), (0, 890)]
    e = [(-170, 880), (-336, 944), (-474, 890), (-412, 760), (-496, 620), (-400, 460), (-476, 300), (-388, 140), (-432, -10), (-370, -170), (-338, -330), (-196, -446)]
    g = shape(d + e)
    q.add(g.buffer(9), S(INK), -.06)
    q.add(g, S(CAB2), -.06)
    for sx in (-1, 1):
        for i in range(7):
            a = 300 + i * 22
            c = [(sx * (a - 10), 110), (sx * (a + 60), 280), (sx * (a - 16), 445), (sx * (a + 66), 610), (sx * (a - 10), 750), (sx * (a + 40), 870 - i * 14)]
            q.add(ink(c, 9, (.05, .05)).intersection(g), S("2C3F66" if sx < 0 else "232038"), -.06)
    q.add(rim(g, -15, 4).intersection(box(80, -500, 900, 1300)), S(RIM), -.06)


def cabelo_frente(q):
    for lado, fo, de in ((1, FORA_D, DENT_D), (-1, FORA_E, DENT_E)):
        vira = [(fo[0][0], fo[0][1], 1)] + fo[1:-1] + [(fo[-1][0], fo[-1][1], 1)]
        volta = [(de[0][0], de[0][1], 1)] + de[1:-1]
        g = shape(vira + volta[::-1])
        q.add(g.buffer(9), S(INK), -.01)
        q.add(g, S(CAB if lado < 0 else CAB2), -.01)
        for i in range(9):  # fios
            c = between(fo, de, (i + .7) / 9.6)
            q.add(ink(c[1 + i % 3:39 - i % 4:3], 6 + 3 * (i % 3), (.05, .05), n=5).intersection(g), S(INK if i % 2 else ("2E2740" if lado < 0 else "221D30")), -.01)
        # brilho: faixas claras no topo, na altura do rosto e nas ondas
        for a, z, w, claro in ((6, 12, 17, 1), (15, 20, 14, 1), (22, 26, 11, 0), (27, 32, 15, 1), (34, 38, 10, 0)):
            for i in range(7):
                k = .1 + i * .125
                da = (0, 1, -1, 1, 0, -1, 1)[i]
                c = between(fo, de, k)[a + da:z + da + (i % 2)]
                q.add(ink(c, w - (i % 3) * 3, (.05, .05), n=4).intersection(g), S(BRILHO if lado < 0 else "34527F"), -.01)
                if claro and i in (1, 2, 4):
                    q.add(ink(c[1:-1], (w - (i % 3) * 3) * .5, (.05, .05), n=4).intersection(g), S(BRILHO2 if lado < 0 else "7FB4DE"), -.01)
        if lado > 0:
            q.add(rim(g, -14, 5).intersection(box(150, -800, 900, 1000)), S(RIM), -.01)
        else:
            q.add(rim(g, 9, 4).intersection(box(-900, -800, -190, 1000)), S("E2608F"), -.01)
    # mecha solta na testa
    m = ink([(PX - 2, -300), (-120, -236), (-176, -120), (-196, 10), (-222, 96)], 13, (.5, .03), peak=.2)
    q.add(m.buffer(4), S(INK), .0)
    q.add(m, S("2C2740"), .0)


def brincos(q):
    for sx in (-1, 1):
        c = Point(sx * 246, 214).buffer(46).difference(Point(sx * 246, 211).buffer(35))
        q.add(c.buffer(5), S(INK), -.01)
        q.add(c, S("F2B840" if sx < 0 else "A8701C"), -.01)
        q.add(ink([(sx * 246 - 34, 196), (sx * 246 - 38, 218), (sx * 246 - 26, 240)], 5), S("FFF0B0"), -.01)


# ---------- rosto ----------
def rosto_f(q, p):
    R = shape(sym(ROSTO))
    q.add(unary_union([R.buffer(8), move(R, 0, 5).buffer(6)]), S(INK))
    q.add(R, S(PELE))
    q.add(R, ramp("FFE0BC", 60, 0, -270, -40, .45))
    sh = shape([(170, -420), (420, -420), (420, 520), (20, 520), (64, 404), (138, 318), (196, 214), (206, 100), (186, 10), (198, -90), (186, -240)]).intersection(R)
    q.add(sh, S(SOMBRA))
    testa = shape([(PX, -500), (420, -500), (420, 60), (246, 60), (212, -36), (194, -126), (144, -204), (62, -258), (PX, -274), (-114, -244), (-172, -188), (-204, -112), (-218, -20), (-420, 60), (-420, -500)])
    q.add(testa.intersection(R), S("B0705F", .6))
    for sx in (-1, 1):  # blush bem vermelho na maca
        q.add(R, glow("F0304A", sx * 166, 126, 124, 92, .9 if sx < 0 else .8))
        q.add(R, glow("FF5A5A", sx * 164, 120, 66, 46, .6))
    # brilho na maca, no queixo e na testa
    for c, w in (([(-204, 62), (-170, 47), (-134, 58)], 11), ([(134, 60), (160, 48), (184, 58)], 9)):
        q.add(ink(c, w), S("FFF3E6", .95), .04)
    q.add(affinity.scale(Point(-186, 82).buffer(1), 7, 5), S("FFFFFF", .85), .04)
    q.add(R, ramp("FF86B4", 0, QUEIXO - 150, 0, QUEIXO + 30, .5 * p["tela"]))
    q.add(rim(R, -13, 3).intersection(box(90, -140, 500, QUEIXO - 20)), S(RIM))
    s = p["smile"]
    if s > .35:
        for sx in (-1, 1):
            q.add(ink([(sx * 130, 214), (sx * 145, 234), (sx * 138, 258)], 6, (.1, .05)), S(INK, .8))
    return R


def olhos_f(q, p):
    X, w, h, d = 112, 63, 38 * (1 + .22 * max(0, p["brow"])), -13
    k = max(0.0, min(1.0, 1 - p["blink"]))
    for sx in (-1, 1):
        at = lambda L: [(sx * X + sx * a, b) for a, b in L]  # a > 0 = para fora
        sob = [(-w, 10), (-w * .5, -h * .82 * k + 14 * (1 - k)), (w * .2, -h * k + 16 * (1 - k)), (w, d + 6 * (1 - k))]
        inf = [(w, d + 6 * (1 - k)), (w * .5, h * .56 + 2), (-w * .3, h * .62 + 2), (-w, 10)]
        # sombra de olho: vinho por fora, dourado por dentro
        q.add(shape(at([(-w * .95, 0), (-w * .5, -h * 1.45), (w * .3, -h * 1.75), (w * 1.32, d - 34), (w * 1.05, d + 6), (0, 6)])), S("8E2344" if sx < 0 else "5C1636", .92), .02)
        q.add(shape(at([(-w * .95, 2), (-w * .55, -h * 1.22), (w * .1, -h * 1.3), (w * .2, -h * .7), (-w * .4, -h * .5)])), S("E2A04A" if sx < 0 else "8A5A34", .85), .02)
        alm = Polygon(np.vstack([spline(at(sob)), spline(at(inf))])).buffer(0)
        q.add(alm, S("F6F4F2" if sx < 0 else "D3DCE8"), .02)
        ix, iy, r = sx * X + p["gx"] * w * .36, -2 + p["gy"] * h * .42, 33
        for raio, cor in ((r, INK), (r - 4, "5A2C16"), (r * .5, INK)):
            q.add(Point(ix, iy).buffer(raio).intersection(alm), S(cor), .02)
        q.add(shape([(ix - 20, iy + 8), (ix, iy + 25), (ix + 20, iy + 8), (ix, iy + 17)]).intersection(alm), S("B5662E"), .02)
        q.add(Point(ix - 10, iy - 11).buffer(8.5).intersection(alm), S("FFFFFF"), .02)
        q.add(Point(ix + 11, iy + 9).buffer(4).intersection(alm), S("FFFFFF"), .02)
        # delineado de gatinho e cilios
        q.add(ink(at([(-w - 3, 12)] + sob[1:3] + [(w + 4, d + 3 + 5 * (1 - k)), (w + 40, d - 25)]), 19, (.2, .03), peak=.66), S(INK), .03)
        for a, (x, y) in enumerate(((w * .1, -h), (w * .42, -h * .93), (w * .72, -h * .66), (w * .98, d))):
            y = y * k + 14 * (1 - k)
            sobe = (20 + 5 * a) * (k * 1.0 - (1 - k) * .7)
            q.add(ink(at([(x, y), (x + 10 + 5 * a, y - sobe * .55), (x + 15 + 9 * a, y - sobe)]), 9, (1, .03), peak=.2), S(INK), .03)
        q.add(ink(at(inf), 6, (.5, .1)), S(INK), .03)
        q.add(ink(at([(-w * .75, -h * .95 - 6), (0, -h * 1.42), (w * .95, -h * .95 - 14)]), 5), S(INK, .8), .03)
        # sobrancelha cheia e arqueada
        b = -20 * p["brow"] + (10 * sx * p.get("ironia", 0))
        so = ink(at([(-w - 6, -94 + b), (-6, -110 + b), (w * .72, -114 + b), (w * 1.5, -72 + b)]), 25, (.6, .04), peak=.32)
        q.add(so, S("1B1118"), .03)
        for i in range(5):
            q.add(ink(at([(-w + 8 + i * 20, -91 + b - i * 4), (-w + 24 + i * 21, -106 + b - i * 3)]), 4), S("4B3340", .9), .03)


def nariz_f(q):
    q.add(shape([(12, -20, 1), (25, 34), (36, 92), (46, 124), (32, 142), (4, 143, 1), (18, 104), (10, 40)]), S(SOMBRA, .85), .12)
    q.add(ink([(-16, -8), (-19, 30), (-25, 74)], 5, (.1, .05)), S(INK, .45), .1)
    for sx in (-1, 1):
        q.add(ink([(sx * 40, 104), (sx * 49, 124), (sx * 41, 142), (sx * 27, 140)], 8, (.1, .3)), S(INK), .12)
        q.add(shape([(sx * 9, 143), (sx * 20, 134), (sx * 34, 140), (sx * 20, 147)]), S(INK), .12)
    q.add(ink([(-10, 146), (0, 151), (10, 146)], 6), S(INK), .12)
    q.add(ink([(-7, 20), (-9, 60), (-8, 92)], 8), S("FFF0E0", .85), .13)
    q.add(affinity.scale(Point(-10, 116).buffer(1), 11, 8), S("FFFFFF", .95), .14)


def boca_f(q, p):
    y0, w = 254, 88 * (1 + .3 * p["wide"])
    o, s = max(0.0, p["open"]), p["smile"]
    bi = max(0.0, -p["wide"])  # biquinho
    ca, ab = y0 - 20 * s, 70 * o
    isup = [(-w, ca), (-w * .45, y0 - 2 - 6 * o + 3 * s), (0, y0 + 4 - 6 * o + 5 * s), (w * .45, y0 - 2 - 6 * o + 3 * s), (w, ca)]
    iinf = [(w, ca), (w * .55, y0 + 3 + 9 * s + ab * .8), (0, y0 + 5 + 11 * s + ab), (-w * .55, y0 + 3 + 9 * s + ab * .8), (-w, ca)]
    fsup = [(-w - 12, ca), (-w * .62, y0 - 31 - 7 * o), (-w * .2, y0 - 51 - 7 * o - 6 * bi), (0, y0 - 39 - 7 * o - 4 * bi), (w * .2, y0 - 51 - 7 * o - 6 * bi), (w * .62, y0 - 31 - 7 * o), (w + 12, ca)]
    finf = [(w + 12, ca), (w * .64, y0 + 42 + 9 * s + ab * .84), (0, y0 + 67 + 9 * s + ab + 6 * bi), (-w * .64, y0 + 42 + 9 * s + ab * .84), (-w - 12, ca)]
    cav = Polygon(np.vstack([spline(isup), spline(iinf)])).buffer(0)
    lab = unary_union([Polygon(np.vstack([spline(fsup), spline(finf)])).buffer(0), cav])
    L = .1
    q.add(shape([(-w * .4, y0 + 82 + ab + 9 * s), (0, y0 + 88 + ab + 9 * s), (w * .4, y0 + 82 + ab + 9 * s), (0, y0 + 101 + ab + 9 * s)]), S(SOMBRA, .7), L)
    q.add(lab.buffer(6), S(INK), L)
    q.add(lab, S(BATOM), L)
    q.add(Polygon(np.vstack([spline(fsup), spline(isup)[::-1]])).buffer(0), S("A81128"), L)
    q.add(lab.intersection(shape([(w * .52, y0 - 80), (w * 2, y0 - 80), (w * 2, y0 + 220), (w * .1, y0 + 220), (w * .5, y0 + 40 + ab)])), S(BATOM2), L)
    # brilho do batom
    yb = y0 + 24 + 9 * s + ab
    q.add(ink([(-w * .52, yb - 5 - ab * .1), (-w * .26, yb + 6), (w * .06, yb + 8)], 12, (.2, .1)), S("FF9AA6"), L)
    q.add(ink([(-w * .44, yb - 1 - ab * .1), (-w * .26, yb + 5)], 6), S("FFFFFF"), L)
    q.add(ink([(-w * .36, y0 - 26 - 7 * o), (-w * .2, y0 - 32 - 7 * o)], 6), S("FF8C9A"), L)
    if o > .05 or s > .55:
        q.add(cav.buffer(3), S(INK), L)
        q.add(cav, S("2A060E"), L)
        den = Polygon(np.vstack([spline(isup), (spline(isup) + [0, 11 + 15 * min(1, o * 1.6 + s * .4)])[::-1]])).buffer(0)
        q.add(den.intersection(cav.buffer(-1)).intersection(box(-w * .88, 0, w * .88, 999)), S("FFFFFF"), L)
        if o > .22:
            q.add(affinity.scale(Point(0, y0 + 12 * s + ab + 8).buffer(1), w * .5, 30 * o + 4).intersection(cav.buffer(-3)), S("E0586A"), L)
    else:
        q.add(ink([(-w - 9, ca - 3 - 3 * s)] + isup[1:4] + [(w + 9, ca - 3 - 3 * s)], 8, (.4, .4)), S(INK), L)


# ---------- corpo ----------
def f_top():
    t = [(176, 70, 1), (212, 82, 1), (232, 190), (262, 296), (296, 392), (274, 486), (232, 548, 1)]
    dec = [(0, 292, 1), (62, 232), (128, 154), (176, 70, 1)]
    return Polygon(np.vstack([spline(t), spline([(232, 548, 1), (0, 566), (-232, 548, 1)]), spline(mirror(t))[::-1], spline(mirror(dec))[::-1], spline(dec)])).buffer(0)


def corpo_f(q):
    pe = [(84, -260), (86, -20), (112, 40), (226, 84), (296, 132), (322, 210), (286, 330), (282, 400), (240, 520), (204, 640), (222, 760), (276, 880), (300, 1080, 1)]
    g = Polygon(np.vstack([spline(pe), spline(mirror(pe))[::-1]])).buffer(0)
    q.add(g.buffer(9), S(INK))
    q.add(g, S(PELE))
    q.add(g, ramp("FFE0BC", 40, 0, -320, 0, .4))
    q.add(shape([(60, -300), (420, -300), (420, 1100), (150, 1100), (118, 800), (140, 640), (190, 480), (230, 260), (90, 120)]).intersection(g), S(SOMBRA))
    q.add(shape([(-200, -270), (200, -270), (190, -30), (96, 70), (-10, 72), (-92, 10)]).intersection(g), S("6E3A4E"))
    q.add(rim(g, -11, 4).intersection(box(90, 0, 900, 1100)), S(RIM))
    for sx in (-1, 1):  # clavicula
        q.add(ink([(sx * 34, 128), (sx * 100, 108), (sx * 196, 118)], 7), S(INK, .7))
    q.add(ink([(-3, 640), (0, 656), (3, 668)], 8), S(INK, .85))  # umbigo
    # calca de cintura alta
    ca = [(206, 700), (232, 780), (280, 880), (308, 1080, 1)]
    c = Polygon(np.vstack([spline(ca), spline(mirror(ca))[::-1]])).buffer(0)
    peca(q, c, "3D5C93", box(110, 600, 500, 1200), "22355E", corte=box(100, 0, 900, 2000))
    q.add(ink([(-212, 742), (0, 756), (212, 742)], 6, (1, 1)), S(INK))
    q.add(Point(0, 728).buffer(11), S("F2B840"))
    # cropped preto com decote em V
    top = f_top()
    q.add(top.buffer(8), S(INK))
    q.add(top, S("23222E"))
    q.add(shape([(150, 0), (500, 0), (500, 700), (70, 700), (120, 520), (196, 400), (180, 240)]).intersection(top), S("121019"))
    # volume: luz por cima, dobra embaixo
    q.add(shape([(-236, 330), (-170, 284), (-92, 292), (-60, 340), (-120, 330), (-190, 352)]).intersection(top), S("4B4A62"))
    q.add(shape([(66, 334), (112, 296), (168, 292), (196, 322), (140, 320)]).intersection(top), S("35344A"))
    for sx in (-1, 1):
        q.add(ink([(sx * 268, 418), (sx * 214, 482), (sx * 124, 488), (sx * 48, 446)], 10, (.1, .05)), S(INK))
        q.add(ink([(sx * 226, 210), (sx * 206, 262), (sx * 214, 306)], 7, (.2, .05)), S(INK))
    q.add(ink([(-228, 526), (0, 544), (228, 526)], 5, (1, 1)), S("4B4A62"))
    q.add(rim(top, -11, 4).intersection(box(150, 60, 900, 900)), S(RIM))
    q.add(ink([(-172, 84), (-126, 158), (-62, 234), (0, 294)], 6, (.4, .6)), S("4B4A62"))  # barra do decote
    for i in range(6):  # corrente na alca
        e = affinity.rotate(affinity.scale(Point(0, 0).buffer(1), 8, 12), -24, origin=(0, 0))
        e = move(e, 200 + i * 5.5, 84 + i * 21)
        q.add(e.buffer(3), S(INK))
        q.add(e.difference(affinity.scale(e, .4, .45)), S("F2B840"))
    # dois colares: um curto prateado e um comprido com a medalha F
    for c, w, cor in (([(-96, 44), (-54, 92), (0, 108), (54, 92), (96, 44)], 7, "E8EEF4"), ([(-104, 40), (-58, 134), (0, 190), (58, 134), (104, 40)], 5, "F2B840")):
        q.add(ink(c, w + 6, (1, 1)), S(INK, .85))
        q.add(ink(c, w, (1, 1)), S(cor))
    q.add(Point(0, 212).buffer(29), S(INK))
    q.add(Point(0, 212).buffer(23), S("F2B840"))
    q.add(Point(-6, 206).buffer(12), S("FFE08A", .7))
    le, _ = texto("F", -9, 226, 36, GIBI)
    q.add(le, S("7A4A12"))


# ---------- objetos que ela segura: (0,0) na mao, ponta para cima ----------
def _pos(x, y, ang, k=1.0):
    return lambda g: affinity.translate(affinity.scale(affinity.rotate(g, ang, origin=(0, 0)), k, k, origin=(0, 0)), x, y)


def o_batom(q, T, L):
    for g, c in ((box(-19, -26, 19, 66), "20202A"), (box(-17, -62, 17, -26), "F2B840"), (box(-13, -84, 13, -62), "FFE08A")):
        q.add(T(g).buffer(6), S(INK), L)
        q.add(T(g), S(c), L)
    b = Polygon([(-12, -84), (-12, -118), (9, -138), (12, -128), (12, -84)])
    q.add(T(b).buffer(5), S(INK), L)
    q.add(T(b), S("E8203F"), L)
    q.add(T(box(-8, -112, -3, -88)), S("FF9AA6"), L)
    q.add(T(box(-13, -20, -7, 60)), S("5A5A70"), L)


def o_pincel(q, T, L):
    for g, c in ((Polygon([(-9, 130), (9, 130), (13, -50), (-13, -50)]), "D94F86"), (Polygon([(-15, -50), (15, -50), (20, -88), (-20, -88)]), "F2B840")):
        q.add(T(g).buffer(6), S(INK), L)
        q.add(T(g), S(c), L)
    g = shape([(-20, -88, 1), (-46, -140), (-40, -190), (0, -212), (40, -190), (46, -140), (20, -88, 1)])
    q.add(T(g).buffer(6), S(INK), L)
    q.add(T(g), S("3A2A34"), L)
    q.add(T(g.intersection(box(-90, -230, 90, -160))), S("E8405F"), L)
    for i in range(-3, 4):
        q.add(T(ink([(i * 5, -94), (i * 10, -140), (i * 11, -186)], 4)), S("7A5A66"), L)


def o_escova(q, T, L):
    c = Polygon([(-14, 120), (14, 120), (17, -50), (-17, -50)]).buffer(5)
    a = affinity.scale(Point(0, -142).buffer(1), 62, 100)
    q.add(T(unary_union([c, a])).buffer(7), S(INK), L)
    q.add(T(unary_union([c, a])), S("E2608F"), L)
    q.add(T(affinity.scale(a, .76, .82)), S("3A1A30"), L)
    for i in range(-2, 3):
        for j in range(-4, 5):
            if (i / 2.6) ** 2 + (j / 5) ** 2 < 1:
                q.add(T(Point(i * 17, -142 + j * 17).buffer(4.5)), S("FFD9E6"), L)
    q.add(T(box(-10, -40, -4, 110)), S("FFB3CE"), L)


def o_espelho(q, T, L):
    c = box(-13, -40, 13, 120).buffer(6)
    a = Point(0, -140).buffer(104)
    q.add(T(unary_union([c, a])).buffer(8), S(INK), L)
    q.add(T(unary_union([c, a])), S("F2B840"), L)
    v = Point(0, -140).buffer(86)
    q.add(T(v).buffer(4), S(INK), L)
    q.add(T(v), S("7FC4DE"), L)
    for x, w in ((-40, 26), (4, 10)):
        q.add(T(Polygon([(x, -40), (x + w, -40), (x + w + 70, -240), (x + 70, -240)]).intersection(v)), S("DFF6FF"), L)


OBJ = {"batom": (o_batom, 128), "pincel": (o_pincel, 196), "escova": (o_escova, 142), "espelho": (o_espelho, 140)}


# ---------- maos e bracos ----------
def unhas(q, T, L, pts):
    for x, y, a in pts:
        u = affinity.rotate(shape([(-8, 12), (-8, -4), (0, -19), (8, -4), (8, 12), (0, 15)], 5), a, origin=(0, 0))
        q.add(T(affinity.translate(u, x, y)).buffer(3), S(INK), L)
        q.add(T(affinity.translate(u, x, y)), S(UNHA), L)
        q.add(T(affinity.translate(affinity.scale(u, .3, .5), x - 3, y - 4)), S("FFB0B8"), L)


def mao_f(q, x, y, ang, lado, gesto, obj=None, L=.3):
    """gesto: segura (dedos em volta do objeto), aberta, apoia. lado -1 = braco a esquerda da tela."""
    T0 = _pos(x, y, ang)
    T = lambda g: T0(affinity.scale(g, -lado, 1, origin=(0, 0)))
    if gesto == "segura":
        palma = affinity.scale(Point(-6, 8).buffer(1), 46, 52)
        q.add(T(palma).buffer(8), S(INK), L)
        q.add(T(palma), S(TINTA), L)
        if obj:
            OBJ[obj][0](q, T0, L)
        for i, (yy, xx) in enumerate(((46, 22), (24, 27), (0, 28))):
            d = LineString([(-40, yy + 2), (xx, yy)]).buffer(13)
            q.add(T(d).buffer(6), S(INK), L)
            q.add(T(d), S(PELE), L)
            unhas(q, T, L, [(xx + 3, yy, 90)])
        for c, u in ((LineString([(-38, 0), (-20, -34), (18, -44)]), (20, -45, 75)),):  # indicador por cima
            q.add(T(c.buffer(13)).buffer(6), S(INK), L)
            q.add(T(c.buffer(13)), S(PELE), L)
            unhas(q, T, L, [u])
        return
    if gesto == "apoia":  # mao fechada de leve, para o rosto
        D = [(-30, -58, -8), (-10, -72, -3), (12, -70, 4), (32, -54, 10)]
    else:
        D = [(-34, -104, -24), (-13, -132, -8), (12, -130, 8), (35, -106, 24)]
    ded = [afina([(dx * .74, -10), (dx * .9 + b * .2, (dy - 10) / 2), (dx + b * .5, dy)], [(0, 27), (.5, 25), (1, 18)], 8)[0] for dx, dy, b in D]
    pol = afina([(-20, 26), (-56, 0), (-76, -42)], [(0, 38), (.5, 27), (1, 18)], 8)[0]
    tudo = unary_union([shape([(-22, 58), (-40, 22), (-38, -18), (0, -30), (38, -18), (40, 14), (22, 58)]), pol] + ded)
    q.add(T(tudo).buffer(8), S(INK), L)
    q.add(T(tudo), S(PELE), L)
    q.add(T(tudo.intersection(box(-90, 14, 90, 80))), S(TINTA, .5), L)
    for a, b in zip(ded, ded[1:]):
        q.add(T(a.buffer(3).difference(a).intersection(b.buffer(4)).intersection(box(-60, -80, 60, -18))), S(INK, .8), L)
    q.add(rim(T(tudo), -6, 2), S(RIM), L)
    unhas(q, T, L, [(dx + b * .5, dy - 4, b) for dx, dy, b in D] + [(-79, -48, -14)])


def afina(P, L, n=14):
    """Tubo com largura variavel: P = pontos do eixo, L = [(posicao 0..1, largura)]."""
    A = spline(P, False, n)
    d = np.gradient(A, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    nn = np.stack([-d[:, 1], d[:, 0]], 1)
    t = np.linspace(0, 1, len(A))
    w = PchipLeve(t, L)[:, None] / 2
    g = unary_union([Polygon(np.vstack([A[k:k + 5] + nn[k:k + 5] * w[k:k + 5], (A[k:k + 5] - nn[k:k + 5] * w[k:k + 5])[::-1]])).buffer(.6) for k in range(0, len(A) - 1, 4)]
                    + [Point(A[0]).buffer(w[0][0]), Point(A[-1]).buffer(w[-1][0])]).buffer(3).buffer(-3)
    return g, A, d, nn, w


def PchipLeve(t, L):
    """Largura sem quina entre os pontos (suave em cada trecho)."""
    x, y = np.array([a for a, _ in L], float), np.array([b for _, b in L], float)
    i = np.clip(np.searchsorted(x, t, side="right") - 1, 0, len(x) - 2)
    u = (t - x[i]) / (x[i + 1] - x[i])
    return y[i] + (y[i + 1] - y[i]) * u * u * (3 - 2 * u)


def braco_f(q, lado, mx, my, ang=None, gesto="aberta", obj=None, L=.2):
    """Ombro fixo, mao em (mx,my); o cotovelo sai da posicao da mao, sem saltos."""
    ox, oy = lado * 272, 184
    k = max(0.0, min(1.0, (my + 100) / 800))  # mao no rosto: cotovelo junto ao corpo; mao na mesa: cotovelo aberto
    fora = max(0.0, min(1.0, (lado * mx - 250) / 170)) * (1 - k)  # mao para fora: cotovelo entra, para a dobra abrir
    ex, ey = ox + lado * (74 + 40 * k - 84 * fora), oy + 232 + 44 * k
    O, E, M = np.array([ox, oy], float), np.array([ex, ey], float), np.array([mx, my], float)
    pe = lambda a, b: np.array([-(b - a)[1], (b - a)[0]]) / (np.linalg.norm(b - a) + 1e-6)
    cur = lado * 9
    up, *_ = afina([tuple(O), tuple((O + E) / 2 - pe(O, E) * cur), tuple(E)], [(0, 90), (.25, 88), (.7, 68), (1, 60)])
    an, A, d, nn, w = afina([tuple(E), tuple(E + (M - E) * .3 + pe(E, M) * cur * -1.1), tuple(E + (M - E) * .7), tuple(M)], [(0, 58), (.24, 70), (.55, 56), (.86, 41), (1, 42)])
    junta = Point(E).buffer(30)
    sombra = lambda g, x: rim(g, -x, -2)
    # braco
    q.add(up.buffer(8), S(INK), L)
    q.add(up, S(PELE), L)
    q.add(sombra(up, 15), S(SOMBRA), L)
    # ombro ligado ao corpo: pele sem contorno entre a alca e o braco
    om = shape([(lado * 190, 70), (lado * 250, 100), (lado * 292, 136), (lado * 312, 186), (lado * 300, 238), (lado * 262, 262), (lado * 238, 236), (lado * 214, 130)])
    q.add(om.difference(f_top().buffer(9)), S(PELE), L)
    q.add(ink([(lado * 238, 262), (lado * 246, 240), (lado * 250, 214)], 7, (.8, .05)), S(INK), L)  # axila
    if lado > 0:
        q.add(rim(up, -8, 3).intersection(box(280, 0, 900, 900)), S(RIM), L)
    else:
        q.add(rim(up, 13, 2), S("FFE3C8"), L)
    # antebraco, por cima. Braco aberto: sem linha no cotovelo; bem dobrado: a linha do antebraco cruza o braco
    v1, v2 = (O - E) / np.linalg.norm(O - E), (M - E) / np.linalg.norm(M - E)
    dobra = float(v1 @ v2)
    raio = 24 + 70 * max(0.0, min(1.0, (.75 - dobra) / .5))
    q.add(an.buffer(8).difference(up.buffer(1).intersection(Point(E).buffer(raio))), S(INK), L)
    q.add(an, S(PELE), L)
    q.add(sombra(an, 13), S(SOMBRA), L)
    if lado > 0:
        q.add(rim(an, -7, 3), S(RIM), L)
    else:
        q.add(rim(an, 11, 2), S("FFE3C8"), L)
    q.add(junta.intersection(unary_union([up, an]).buffer(-7)), S(PELE), L)  # cotovelo sem emenda
    if -.8 < dobra < .3:  # dobra de dentro
        b = (v1 + v2) / (np.linalg.norm(v1 + v2) + 1e-6)
        q.add(ink([tuple(E + b * 36), tuple(E + b * 20 + v2 * 3), tuple(E + b * 8 + v2 * 8)], 6, (.8, .05)), S(INK), L)
    q.add(ink([tuple(E - v2 * 14 + v1 * 6 + pe(E, M) * 9), tuple(E - v2 * 19), tuple(E - v2 * 14 + v1 * 6 - pe(E, M) * 9)], 4), S(TINTA), L)
    if ang is None:
        ang = math.degrees(math.atan2(d[-1][0], -d[-1][1]))
    n = len(A)
    a, b = int(n * .74), int(n * .79)  # pulseira fina
    pu = Polygon(np.vstack([(A + nn * (w + 4))[a:b + 1], (A - nn * (w + 4))[a:b + 1][::-1]])).buffer(2)
    q.add(pu.buffer(5), S(INK), L)
    q.add(pu, S("F2B840"), L)
    q.add(rim(pu, 0, 5), S("FFE9A8"), L)
    mao_f(q, mx, my, ang, lado, gesto, obj, L)


def usa(q, hw, cx, cy, s, lado, obj, alvo, ang, **k):
    """Braco com a ponta do objeto encostada num ponto da cabeca, mesmo com ela girando."""
    r = hw(torch.tensor([[float(alvo[0]), float(alvo[1])]]), torch.tensor([.1]))[0]
    x, y = (float(r[0]) - cx) / s, (float(r[1]) - cy) / s - (QUEIXO + 20)
    L, a = OBJ[obj][1], math.radians(ang)
    braco_f(q, lado, x - L * math.sin(a), y + L * math.cos(a), ang, "segura", obj, **k)


def fernanda(q, cx, cy, s, pose, z=0.0, gesto=None, atras=None):
    """gesto(q, hw): bracos e objetos por cima. atras(q, hw): bracos por tras do cabelo da frente."""
    p = {**BASE, "tela": .55, **pose}
    q.z = z
    cw, hw, hc = corpo_warp(cx, cy + (QUEIXO + 20) * s, s, p), deforma(cx, cy, s, p, 262, QUEIXO), warp_cabelo(cx, cy, s, p)
    q.warp = hc
    cabelo_tras(q)
    q.warp = cw
    corpo_f(q)
    if atras:
        atras(q, hw)
    q.warp = hw
    rosto_f(q, p)
    olhos_f(q, p)
    nariz_f(q)
    boca_f(q, p)
    q.warp = hc
    cabelo_frente(q)
    brincos(q)
    q.warp = cw
    if gesto:
        gesto(q, hw)
    q.warp = None


# ---------- o quarto ----------
def f_quarto(q):
    """Fundo fixo, em z=-7: parede ameixa, led rosa, janela da cidade, cama com manta, prateleira e fotos."""
    q.warp, q.z = None, -9.0
    q.add(box(-700, -500, 1780, 2500), S("3A1B45"))
    for i in range(-3, 9):
        q.add(box(i * 210 - 60, -500, i * 210 + 40, 1500), S("421F4E"))
    q.add(box(-700, -500, 1780, 2500), glow("FF4F9A", 540, 240, 1150, 620, .42))
    q.add(box(-700, -500, 1780, 2500), ramp("120616", 0, 760, 0, 1500, .75))
    q.add(box(-700, 126, 1780, 142), S("FF9CCB"))  # fita de led
    q.add(box(-700, 30, 1780, 280), glow("FF7AB8", 540, 134, 1300, 90, .6))
    q.add(box(-700, 76, 1780, 116), S("1E0D26"))
    q.add(box(-700, -500, 1780, 80), S("190A20"))
    q.z = -7.0
    janela(q, -30, 470, 330, 500, 8, .0)
    for sx, x0 in ((-1, -120), (1, 256)):  # cortina
        c = shape([(x0, 420, 1), (x0 + 110, 420, 1), (x0 + 100, 700), (x0 + 118, 1090, 1), (x0 - 14, 1090, 1), (x0 + 10, 700)])
        peca(q, c, "C24A7C", box(x0 + 60, 0, x0 + 400, 2000), "7A2756", luz=None)
        for i in (28, 56, 84):
            q.add(ink([(x0 + i, 430), (x0 + i - 4, 700), (x0 + i + 6, 1084)], 6), S(INK, .8))
    q.add(box(-200, 404, 420, 424).buffer(5), S(INK))
    q.add(box(-200, 404, 420, 424), S("F2B840"))
    # varal de luzinhas com fotos
    fio = spline([(420, 420), (610, 500), (800, 470), (1160, 400)], False, 14)
    q.add(ink([tuple(a) for a in fio[::5]], 5, (1, 1)), S(INK))
    for i in range(2, len(fio) - 2, 5):
        x, y = fio[i]
        q.add(Point(x, y + 12).buffer(48), glow("FFC861", x, y + 12, 48, 48, .7))
        q.add(affinity.scale(Point(x, y + 12).buffer(1), 7, 10), S("FFE9A8"))
    for x, y, a, c1, c2 in ((640, 520, -5, "F29A4A", "7A2756"), (780, 512, 4, "4FA7C9", "1E3A6B"), (920, 490, -3, "E2608F", "F2B840")):
        T = _pos(x, y, a)
        q.add(T(box(-52, 0, 52, 128)).buffer(5), S(INK))
        q.add(T(box(-52, 0, 52, 128)), S("F4EDE6"))
        q.add(T(box(-42, 10, 42, 94)), S(c1))
        q.add(T(shape([(-42, 94, 1), (-30, 60), (0, 44), (28, 62), (42, 94, 1)])), S(c2))
        q.add(T(box(-7, -10, 7, 12)), S("D9A441"))
    # prateleira
    q.add(box(800, 806, 1200, 826).buffer(7), S(INK))
    q.add(box(800, 806, 1200, 826), S("B9773F"))
    vaso = Polygon([(836, 746), (900, 746), (890, 802), (846, 802)])
    for a, l in ((-70, 74), (-35, 96), (0, 108), (32, 98), (66, 78)):
        f = _pos(868, 748, a)(shape([(0, 0, 1), (-17, -l * .5), (0, -l, 1), (17, -l * .5)]))
        q.add(f.buffer(5), S(INK))
        q.add(f, S("3E9C78" if a < 10 else "1F5A4A"))
    peca(q, vaso, "F4EDE6", box(872, 700, 920, 820), "A89AB8", b=6, luz=None)
    for i, (h, c) in enumerate(((84, "D94F86"), (96, "F2B840"), (78, "4FA7C9"), (90, "8E5BC0"))):
        q.add(box(930 + i * 30, 802 - h, 956 + i * 30, 802).buffer(5), S(INK))
        q.add(box(930 + i * 30, 802 - h, 956 + i * 30, 802), S(c))
    # cama
    cab = unary_union([Point(640 + i * 150, 1010).buffer(100) for i in range(5)] + [box(560, 1010, 1360, 1300)])
    peca(q, cab, "D9688F", box(1000, 800, 1500, 1400), "8A3560", luz=None)
    for i in range(4):
        q.add(ink([(715 + i * 150, 960), (715 + i * 150, 1290)], 7), S(INK, .8))
    for x, c, c2, a in ((760, "F4EDE6", "B9A8C8", -8), (930, "F2B840", "A8701C", 7), (1080, "F4EDE6", "B9A8C8", 4)):
        tr = _pos(x, 1150, a)(shape([(-92, -58), (0, -66), (92, -58), (104, 0), (92, 62), (0, 68), (-92, 62), (-104, 0)]))
        peca(q, tr, c, box(x + 26, 1000, x + 200, 1300), c2, luz=None)
    man = Polygon([(520, 1212), (1400, 1212), (1400, 1800), (480, 1800)])
    q.add(man.buffer(9), S(INK))
    q.add(man, S("E8862E"))
    for i in range(12):  # manta trancada
        y = 1236 + i * 46
        q.add(box(400, y, 1500, y + 20).intersection(man), S(("3A3646", "F4C46A")[i % 2]))
        for j in range(24):
            q.add(box(470 + j * 40, y + 6, 490 + j * 40, y + 13).intersection(man), S("F4EDE6" if i % 2 == 0 else "B3541E"))
    q.add(box(-700, 1120, 1780, 2500), ramp("10040F", 0, 1150, 0, 1700, .85))


def cadeira(q, dx=0.0):
    """Encosto em concha, atras dela. dx acompanha quando ela se inclina."""
    q.warp, q.z = (lambda v, lift: v + torch.tensor([float(dx), 0.0])) if dx else None, -1.2
    cx, cy, r = 540, 1330, 372
    P = []
    for i in range(7):
        a = math.pi * (1.02 + .96 * i / 6)
        P.append(Point(cx + r * .82 * math.cos(a), cy + r * .92 * math.sin(a)).buffer(84))
    g = unary_union(P + [affinity.scale(Point(cx, cy).buffer(1), r * .9, r), box(cx - r * .8, cy, cx + r * .8, 1700)])
    peca(q, g, "E77BA3", shape([(640, 700), (1100, 700), (1100, 1800), (700, 1800), (800, 1300)]), "93406E", luz=RIM, corte=box(700, 0, 1200, 1500))
    for i in range(8):
        a = math.pi * (1.1 + .8 * i / 7)
        q.add(ink([(cx + 130 * math.cos(a), cy + 130 * math.sin(a)), (cx + r * .95 * math.cos(a), cy + r * 1.06 * math.sin(a))], 9, (.1, .4)), S(INK, .8))


def celular(q, t, vibrou):
    """Celular na mesa: treme e acende a partir do segundo vibrou."""
    q.warp, q.z = None, 1.5
    d = t - vibrou
    x = 640 + (5 * math.sin(d * 90) if 0 < d < .8 else 0)
    T = _pos(x, 1632, -7)
    ap = Polygon([(-92, -34), (92, -34), (106, 34), (-106, 34)]).buffer(7)
    q.add(T(ap).buffer(7), S(INK))
    q.add(T(ap), S("E2608F"))
    q.add(T(ap.buffer(-9)), S("8FE0FF" if d > 0 else "17223A"))
    if d > 0:
        q.add(Point(x, 1632).buffer(230), glow("8FE0FF", x, 1632, 230, 130, .5))
        q.add(T(box(-70, -16, 34, 12).buffer(6)), S("FFFFFF"))
        q.add(T(box(-60, -9, 8, -3)), S("8E2344"))
        q.add(T(box(-60, 3, 24, 8)), S("B9A8C8"))
        for i in range(3):
            if d < .8:
                for sx in (-1, 1):
                    a = 120 + i * 22 + 10 * math.sin(d * 40)
                    q.add(ink([(x + sx * a, 1604 - i * 4), (x + sx * (a + 9), 1630), (x + sx * a, 1656 + i * 4)], 8), S("FFD23F"))


def penteadeira(q, luz=1.0):
    """Primeiro plano: tampo com a maquiagem e as lampadas do espelho nas duas bordas."""
    q.warp, q.z = None, 1.4
    y0 = 1560
    t = Polygon([(-160, y0), (1240, y0), (1400, 2100), (-320, 2100)])
    q.add(t.buffer(9), S(INK))
    q.add(t, S("F0DCE4"))
    q.add(t, ramp("6E2C58", 260, 0, 1200, 0, .8))
    q.add(t, glow("FFE6B8", 250, 1640, 520, 160, .7))
    q.add(box(-300, y0, 1400, y0 + 9), S("FFFFFF", .8))
    som = lambda x, y, w: q.add(affinity.scale(Point(x + 16, y).buffer(1), w, 15), S("5A2348", .6))
    # pote de pinceis
    som(196, 1700, 80)
    for a, c, k in ((-16, "3A2A34", .72), (3, "D9688F", .85), (19, "3A2A34", .66)):
        o_pincel(q, _pos(176 + a * 1.2, 1560, a, k), 0)
    peca(q, Polygon([(116, 1560), (236, 1560), (226, 1700), (126, 1700)]), "4FA7C9", box(188, 1500, 300, 1800), "235A78", luz=None)
    q.add(box(128, 1578, 142, 1682), S("C8F0FF", .9))
    # perfume
    som(352, 1716, 70)
    peca(q, box(296, 1612, 396, 1712), "F6B4C8", box(356, 1500, 500, 1800), "B0567E", luz=None)
    q.add(box(304, 1650, 388, 1706), S("F2B840", .75))
    peca(q, box(326, 1572, 366, 1608), "F2B840", box(350, 1500, 400, 1700), "A8701C", b=6, luz=None)
    q.add(box(304, 1620, 314, 1700), S("FFFFFF", .8))
    # paleta aberta
    som(560, 1772, 160)
    peca(q, Polygon([(430, 1690), (676, 1690), (700, 1770), (412, 1770)]), "2A2230", None, None, luz=None)
    for i, c in enumerate(("E8203F", "F2B840", "8E2344", "E2A04A", "F6B4C8")):
        q.add(affinity.scale(Point(460 + i * 48, 1730).buffer(1), 19, 21), S(c))
        q.add(ink([(450 + i * 48, 1722), (460 + i * 48, 1716)], 5), S("FFFFFF", .7))
    # batons em pe
    for x, c in ((760, "D0182F"), (816, "E2608F")):
        som(x, 1704, 30)
        T = _pos(x, 1656, 0, .72)
        o_batom(q, T, 0)
        q.add(T(Polygon([(-12, -84), (-12, -118), (9, -138), (12, -128), (12, -84)])), S(c))
    # xicara
    som(930, 1720, 84)
    al = Point(1002, 1658).buffer(34).difference(Point(1002, 1658).buffer(18))
    q.add(al.buffer(6), S(INK))
    q.add(al, S("B9A8C8"))
    peca(q, Polygon([(868, 1612), (996, 1612), (980, 1712), (884, 1712)]), "F4EDE6", box(940, 1500, 1100, 1800), "B9A8C8", luz=None)
    le = affinity.scale(unary_union([Point(-13, 0).buffer(17), Point(13, 0).buffer(17), Polygon([(-29, 6), (29, 6), (0, 40)])]), .9, .9)
    q.add(move(le, 918, 1656), S("D0182F"))
    # lampadas do espelho, perto da lente
    q.z = 4.0
    for sx, x in ((-1, 40), (1, 1040)):
        q.add(box(x - 74 if sx < 0 else x - 34, 330, x + 34 if sx < 0 else x + 74, 1640).buffer(8), S(INK))
        q.add(box(x - 74 if sx < 0 else x - 34, 330, x + 34 if sx < 0 else x + 74, 1640), S("F6D9E2" if sx < 0 else "B06A90"))
        for i in range(6):
            y = 440 + i * 218
            q.add(Point(x, y).buffer(170), glow("FFC861", x, y, 170, 170, .5 * luz))
            q.add(Point(x, y).buffer(39), S(INK))
            q.add(Point(x, y).buffer(32), S("FFE9A8"))
            q.add(Point(x, y).buffer(32), glow("FFFFFF", x - 6, y - 6, 30, 30, 1))


def nuvem(q, faz, x=790, y=560, rx=190, ry=170, k=1.0):
    """Balao da imaginacao: a outra pessoa fala ali dentro. faz(q) desenha; o que passa da borda e cortado. k de 0 a 1 abre o balao."""
    q.warp, q.z = None, 2.4
    P = [Point(x + rx * math.cos(a), y + ry * math.sin(a)).buffer(64 + 10 * math.sin(a * 5)) for a in np.linspace(0, 2 * math.pi, 14)[:-1]]
    abre = lambda g: affinity.scale(g, k, k, origin=(x - rx, y + ry * 1.5))
    g = abre(unary_union(P + [affinity.scale(Point(x, y).buffer(1), rx, ry)]))
    bol = [abre(Point(x - rx * .72, y + ry * 1.52).buffer(23)), abre(Point(x - rx * .98, y + ry * 1.74).buffer(14))]
    q.add(unary_union([g] + bol).buffer(10), S(INK))
    q.add(unary_union([g] + bol), S("FFE3EE"))
    d = g.buffer(-17)
    q.add(d, S("F29ABF"))
    q.add(d, glow("FFF3C8", x, y - 30, rx * 1.3, ry * 1.2, .9))
    if k < .15:
        return
    q2 = Quadro()
    faz(q2)
    for g_, mat, w, lift, _ in q2.ops:
        an = [np.array(c.coords)[:-1] for c in [g_.exterior] + list(g_.interiors)]
        if w is not None:
            an = [w(torch.tensor(c, dtype=torch.float32), torch.full((len(c),), float(lift))).numpy() for c in an]
        c = Polygon(an[0], an[1:]).buffer(0)
        q.warp = None
        if mat[0] == "flat":
            q.add(abre(c).intersection(d), mat)
        elif abs(k - 1) < .02 and d.contains(c):  # degrade usa as coordenadas de origem: so entra inteiro
            q.ops.append((g_, mat, w, lift, q.z))
    q.warp = None


FICHA["vini"] = ficha("C08A62", QUADRADO, "3A2A1A", (108, 2, 48, 23, 4), (60, 146), (256, 86), ("1F1512", "4A372B", 30, 2), "camiseta", 0, cor="2E8C86", cor2="17504F",
                      barba=("3A2A22", "1A1416", "6A5040", "2A1F1B"), tufo=8, cabelo=dict(tipo="curto", cor=("2C1E18", "120C0A", "6A4C38"), dente=13, franja=-232, vol=44))


# ---------- molde ----------
def conversa(q, hw, esq=(-420, 40, -14), dire=None):
    braco_f(q, 1, 318, 640, 200, "apoia") if dire is None else braco_f(q, 1, *dire[:2], dire[2], "aberta")
    braco_f(q, -1, esq[0], esq[1], esq[2], "aberta")


CX, CY, ESC = 540, 830, .66
POSES = {
    "neutra": (dict(yaw=-.12, smile=.55, brow=.15, roll=-.15), lambda q, hw: (braco_f(q, 1, 250, 700, -120, "apoia"), braco_f(q, -1, -250, 700, 120, "apoia"))),
    "conta": (dict(yaw=.22, open=.62, smile=.45, brow=.5, gx=.1, roll=.2), lambda q, hw: (braco_f(q, 1, 250, 700, -120, "apoia"), braco_f(q, -1, -478, 70, -18, "aberta"))),
    "batom": (dict(yaw=-.2, pitch=-.1, open=.2, wide=-.45, blink=.3, gy=.35, brow=.3), lambda q, hw: (braco_f(q, -1, -250, 700, 120, "apoia"), usa(q, hw, CX, CY, ESC, 1, "batom", (34, 278), -52))),
    "blush": (dict(yaw=.25, smile=.5, blink=.2, gx=-.5, roll=-.2, wide=-.1), lambda q, hw: (braco_f(q, 1, 250, 700, -120, "apoia"), usa(q, hw, CX, CY, ESC, -1, "pincel", (-172, 128), 44))),
    "cabelo": (dict(yaw=.3, roll=.55, smile=.75, blink=.12, gx=-.3, vento=.7), lambda q, hw: (braco_f(q, 1, 250, 700, -120, "apoia"), usa(q, hw, CX, CY, ESC, -1, "escova", (-318, 330), 20))),
    "choque": (dict(yaw=-.1, open=.95, wide=-.25, brow=1.0, pitch=-.15), lambda q, hw: (braco_f(q, 1, 455, 20, 15, "aberta"), braco_f(q, -1, -455, 20, -15, "aberta"))),
    "ironia": (dict(yaw=-.35, smile=.65, blink=.42, gx=.6, roll=.35, ironia=1.0, brow=.25), lambda q, hw: (braco_f(q, -1, -250, 700, 120, "apoia"), usa(q, hw, CX, CY, ESC, 1, "espelho", (420, 250), 12))),
}


def quadro(q, nome):
    f_quarto(q)
    cadeira(q)
    if nome == "imagina":
        x, y = 410, 900
        fernanda(q, x, y, ESC, dict(yaw=.5, pitch=-.2, gx=.7, gy=-.7, brow=.6, smile=.2, roll=.2), 0,
                 lambda q, hw: (braco_f(q, 1, 250, 700, -120, "apoia"), usa(q, hw, x, y, ESC, -1, "batom", (-170, 330), 14)))
        penteadeira(q)
        nuvem(q, lambda q: pessoa(q, "vini", 800, 430, .36, dict(yaw=-.3, open=.45, smile=.6, brow=.4, tela=.1)), 800, 440)
        return
    pose, g = POSES[nome]
    fernanda(q, CX, CY, ESC, pose, 0, g)
    penteadeira(q)


# ---------- acoes no tempo ----------
def _acao(nome, t, lado):
    """Devolve (objeto, gesto, ponta na cabeca ou None, mao no corpo ou None, angulo)."""
    s = lado
    if nome == "batom":  # vai e volta no labio
        return "batom", "segura", (s * 14 + 46 * math.sin(t * 4.2), 276 + 7 * math.cos(t * 8.4)), None, -s * 50
    if nome == "batom-pausa":
        return "batom", "segura", None, (s * 330 + 8 * math.sin(t * 2), 40 + 10 * math.sin(t * 3.1)), -s * 12
    if nome == "blush":
        return "pincel", "segura", (s * 174 + 24 * math.cos(t * 9), 128 + 22 * math.sin(t * 9)), None, -s * 44
    if nome == "escova":  # desce pelo cabelo, solta e volta
        u = (t * .8) % 1
        k = suave(u / .7) if u < .7 else 1 - suave((u - .7) / .3)
        return "escova", "segura", (s * (300 + (60 if u >= .7 else 0) * math.sin((u - .7) / .3 * math.pi)), -40 + 470 * k), None, -s * 22
    if nome == "espelho":
        return "espelho", "segura", None, (s * 400, 60 + 8 * math.sin(t * 2)), s * 10
    if nome == "fala":  # mao aberta que marca a conversa
        return None, "aberta", None, (s * (470 + 22 * math.sin(t * 5.3)), 50 + 34 * math.sin(t * 6.1)), s * (15 + 12 * math.sin(t * 5.3 + 1))
    if nome == "choque":
        return None, "aberta", None, (s * 455, 10 + 5 * math.sin(t * 22)), s * (13 + 3 * math.sin(t * 19))
    if nome == "peito":
        return None, "aberta", None, (s * 84, 196), -s * 58
    return None, "apoia", None, (s * 250, 700), -s * 120  # mesa


suave = lambda u: (lambda k: k * k * (3 - 2 * k))(max(0.0, min(1.0, u)))


def maos(q, hw, cx, cy, s, t, esq, dir_):
    """esq e dir_: [(segundo, acao)]. Para trocar de objeto a mao desce atras da mesa e volta com o outro."""
    def onde(nome, lado):
        ob, ge, ponta, mao, ang = _acao(nome, t, lado)
        if ponta is not None:
            r = hw(torch.tensor([[float(ponta[0]), float(ponta[1])]]), torch.tensor([.1]))[0]
            x, y = (float(r[0]) - cx) / s, (float(r[1]) - cy) / s - (QUEIXO + 20)
            L, a = OBJ[ob][1], math.radians(ang)
            mao = (x - L * math.sin(a), y + L * math.cos(a))
        return ob, ge, mao[0], mao[1], ang
    for lado, linha in ((1, dir_), (-1, esq)):
        i = max([k for k, (a, _) in enumerate(linha) if a <= t] or [0])
        ob, ge, x, y, ang = onde(linha[i][1], lado)
        if i:
            ob0, ge0, x0, y0, a0 = onde(linha[i - 1][1], lado)
            d = t - linha[i][0]
            troca = ob0 != ob and ob0 is not None or (ob is not None and ob0 is None)
            if troca and d < .7:
                bx, by, ba = lado * 270, 830, -lado * 40
                if d < .32:
                    k = suave(d / .32)
                    ob, ge, x, y, ang = ob0, ge0, x0 + (bx - x0) * k, y0 + (by - y0) * k, a0 + (ba - a0) * k
                else:
                    k = suave((d - .32) / .38)
                    x, y, ang = bx + (x - bx) * k, by + (y - by) * k, ba + (ang - ba) * k
            elif not troca and d < .34:
                k = suave(d / .34)
                x, y, ang = x0 + (x - x0) * k, y0 + (y - y0) * k, a0 + (ang - a0) * k
        braco_f(q, lado, x, y, ang, ge, ob)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]
    os.makedirs(a[0], exist_ok=True)
    P = Palco(int(os.environ.get("AMOSTRAS", 8)), int(os.environ.get("ESCALA", 50)))
    for n in a[1:] or list(POSES) + ["imagina"]:
        q = Quadro()
        quadro(q, n)
        P.desenha(q, os.path.join(a[0], "fernanda_%s.png" % n), (0, 0, 0))
