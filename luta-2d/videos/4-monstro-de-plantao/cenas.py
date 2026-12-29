"""Monstro de plantao. Quarto azul com abajur quente. Tufo e feito de poeira de cama, com uma meia perdida na cabeca
e um botao no lugar de um olho. O Dono do Armario e um casaco comido de traca, com cabide no lugar do pescoco e ziper no lugar da boca."""
from filme import *

CLIMA = "noite"
OURO = "FFD87A"
FRIO = "8FE0FF"


# ---------- Tufo ----------
def felpa(c, x, y, rx, ry, h, h2, t, n=26, borda=9, amp=.085):
    pts = []
    for i in range(n):
        g = 2 * pi * i / n - pi / 2
        r = 1 + (amp if i % 2 else -amp * .45) + .012 * sin(t * 7 + i * 1.9)
        pts.append((x + rx * cos(g) * r, y + ry * sin(g) * r, 1) if i % 2 else (x + rx * cos(g) * r, y + ry * sin(g) * r))
    forma(c, curva(pts), h, borda, h2, (-24, -14))


def cab_tufo(c, F, p, t):
    h, h2 = F["pele"], F["pele2"]
    b = 10 * sin(t * 4)
    felpa(c, 0, 46, 142, 128, h, h2, t)
    for i, (x, y) in enumerate(((-86, 70), (-60, 120), (70, 128), (-104, 10), (16, 146))):
        c.drawPath(curva([(x - 14, y), (x - 4, y + 13, 1), (x + 4, y), (x + 13, y + 12, 1)], False), risco(h2, 7))
    # meia perdida na cabeca
    q = curva([(-84, -46, 1), (-74, -108), (-30, -160), (-88 + b, -206), (-166 + b * 1.6, -176), (-196 + b * 2, -122), (-158 + b * 2, -104), (-128 + b, -136), (-104, -120), (-112, -90), (-40, -86), (76, -58, 1)])
    q = curva([(-92, -40, 1), (-84, -110), (-50, -170), (-118 + b, -196), (-190 + b * 1.6, -160), (-212 + b * 2, -104), (-170 + b * 2, -88), (-134 + b, -128), (-60, -150), (30, -128), (84, -50, 1), (0, -78)])
    forma(c, q, "F4F0E6", 9, "C9BFD6", (-14, -6))
    c.save()
    c.clipPath(q, skia.ClipOp.kIntersect, True)
    for k in range(3):
        c.drawPath(curva([(-120, -96 - k * 34), (0, -118 - k * 34), (110, -88 - k * 34)], False), risco("E8505B", 14))
    c.drawCircle(-196 + b * 2, -100, 34, cheio("E8505B"))
    c.restore()
    c.drawPath(q, risco(INK, 9))
    fx = 26 + p["gx"] * 6
    if p.get("costas"):
        return
    # olho de verdade e olho de botao
    ab = 1 - prende(p["blink"])
    x, y, r = fx - 44, 14, 36
    ry = r * 1.12 * p["olho"]
    if ab < .25:
        c.drawPath(curva([(x - r, y + 4), (x, y + 13), (x + r, y + 4)], False), risco(INK, 9))
    else:
        o = oval(x, y, r, ry * ab)
        c.drawPath(o, cheio("FFFFFF"))
        c.save()
        c.clipPath(o, skia.ClipOp.kIntersect, True)
        px, py = x + p["gx"] * r * .45 + 3, y + p["gy"] * ry * .42
        c.drawCircle(px, py, r * .62, cheio("E58A2B"))
        c.drawCircle(px, py, r * .36, cheio(INK))
        c.drawCircle(px - 8, py - 10, r * .2, cheio("FFFFFF"))
        if p["brow"] < -.1:
            c.drawPath(poli([(x - 60, y - 70), (x + 60, y - 70), (x + 60, y - 2), (x - 60, y - 30)]), cheio(h))
        c.restore()
        c.drawPath(o, risco(INK, 8))
    X = fx + 44
    c.drawCircle(X, y, 34, cheio("4FA7C9"))
    c.drawCircle(X, y, 34, risco(INK, 8))
    c.drawCircle(X, y, 23, risco("2F7391", 5))
    for a, b_ in ((-8, -8), (8, -8), (-8, 8), (8, 8)):
        c.drawCircle(X + a, y + b_, 5, cheio(INK))
    c.drawLine(X - 8, y - 8, X + 8, y + 8, risco("FFFFFF", 4))
    c.drawLine(X + 8, y - 8, X - 8, y + 8, risco("FFFFFF", 4))
    for s, xx in ((-1, x), (1, X)):
        k = p["brow"]
        c.drawLine(xx - 28, y - 50 - k * (4 if s < 0 else 16) + (max(0, -k) * (-6 if s < 0 else 14) if s < 0 else max(0, -k) * 14), xx + 28, y - 50 - k * (16 if s < 0 else 4) + (max(0, -k) * 14 if s < 0 else -max(0, -k) * 6), risco(F["pelo"], 15))
    with em(c, fx, 78, 1.35):
        boca(c, F, p, 0, 0)
    if p.get("curativo"):
        for g in (-38, 38):
            with em(c, 78, 104, .8, g):
                forma(c, caixa(-38, -11, 38, 11, 9), "F6CFA0", 6)


TUFO = dict(pele="B7A2EA", pele2="7E68BE", roupa="B7A2EA", roupa2="7E68BE", calca="8E78CE", calca2="6652A4", sapato="7E68BE", pelo="5A4694", cabeca=cab_tufo, alto=.55, largo=2.1, braco=2.3, perna=1.15, wbraco=30, wperna=36, mao=31, ombro=112, cot_dir=-1)


def lapis(c, t, p):
    c.drawLine(-30, 0, 250, 0, risco(INK, 46, 1, "b"))
    c.drawLine(-22, 0, 200, 0, risco("FFC23A", 30, 1, "b"))
    forma(c, poli([(200, -19), (258, 0), (200, 19)]), "F2D2A8", 7)
    c.drawCircle(-28, 0, 15, cheio("FF8AA0"))


TUFO_L = {**TUFO, "mao_dir": lapis}


# ---------- gente ----------
def cab_lia(cabelo, fase=0):
    h2 = mistura(cabelo, INK, .35)

    def f(c, F, p, t):
        b = 6 * sin(t * 5)
        if fase == 0:  # duas marias-chiquinhas
            for l in (-1, 1):
                forma(c, curva([(l * 70, -44), (l * 128, -84 + b), (l * 160, -20 + b), (l * 124, 34 + b), (l * 84, 4)]), cabelo, 8, h2)
                c.drawCircle(l * 80, -36, 13, cheio("FFD23F"))
                c.drawCircle(l * 80, -36, 13, risco(INK, 6))
        elif fase == 1:  # cabelo solto
            forma(c, curva([(-60, -80), (-118, -10), (-122, 100 + b), (-60, 116), (40, 110), (104, 92 + b), (104, -10), (60, -80)]), cabelo, 8, h2)
        else:  # coque
            forma(c, oval(-52, -98, 46, 42), cabelo, 8, h2)
        rosto(c, F, p, t)
        fx = 20 + p["gx"] * 5
        for i, (a, b_) in enumerate(((-54, 26), (-42, 34), (44, 34), (56, 26))):
            c.drawCircle(fx + a, b_, 4, cheio("B8653E"))
        forma(c, curva([(-94, 26, 1), (-100, -50), (-46, -108), (42, -106), (96, -36), (92, 8, 1), (70, -34), (36, -40, 1), (24, -58), (-14, -36, 1), (-24, -54), (-62, -20)]), cabelo, 8, h2)
    return f


def luas(c, t, p):
    for i in range(4):
        for j in range(4):
            c.drawCircle(-54 + i * 36 + (j % 2) * 14, -124 + j * 36, 6, cheio("FFFFFF", .85))


CAB = "C2562E"
LIA = dict(pele="F0B98E", pele2="C5805E", roupa="FFC94D", roupa2="CF9128", calca="FFC94D", calca2="CF9128", sapato="F0B98E", pelo="8A3A1E", rosa="E8705A", iris="3E8E5A", peito=luas, cabeca=cab_lia(CAB, 0), wbraco=28, wperna=34, alto=.72)
LIA12 = {**LIA, "cabeca": cab_lia(CAB, 1), "roupa": "6FC7B2", "roupa2": "3F8F84", "calca": "6FC7B2", "calca2": "3F8F84", "alto": .88}
LIAG = {**LIA, "cabeca": cab_lia(CAB, 2), "roupa": "E8606A", "roupa2": "A83A4C", "calca": "3E5FA0", "calca2": "28407A", "sapato": "F4F0E6", "alto": 1.0, "peito": lambda c, t, p: (c.drawRect(skia.Rect.MakeLTRB(-34, -100, 44, 30), cheio("FFF4DC")), c.drawRect(skia.Rect.MakeLTRB(-34, -100, 44, 30), risco(INK, 6)))}
FILHA = {**LIA, "pele": "B9785A", "pele2": "8A5040", "roupa": "FF9EC0", "roupa2": "C9628C", "calca": "FF9EC0", "calca2": "C9628C", "sapato": "B9785A", "cabeca": cab_lia("6A2E22", 0), "pelo": "4A1E18", "iris": "4A2C1A"}


def cab_menino(c, F, p, t):
    rosto(c, F, p, t)
    forma(c, curva([(-94, 6, 1), (-98, -60), (-40, -112), (46, -108), (98, -40, 1), (60, -50), (30, -76, 1), (0, -50), (-34, -72, 1), (-66, -14)]), F["pelo"], 8)


MENINO = dict(pele="8A5636", pele2="5E3622", roupa="7CC4F0", roupa2="4888B8", calca="7CC4F0", calca2="4888B8", sapato="8A5636", pelo="22141E", rosa="C9604A", cabeca=cab_menino, wbraco=28, wperna=34, alto=.72, peito=luas)


# ---------- o Dono do Armario ----------
def braco_dono(c, a, b, t, w=74, barriga=90, aperta=0.0, no=0):
    """Manga vazia comprida, com mao de graveto."""
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + barriga + 14 * sin(t * 6)
    q = skia.Path()
    q.moveTo(*a)
    q.quadTo(mx, my, *b)
    g = math.degrees(math.atan2(b[1] - my, b[0] - mx))
    with em(c, *b, 1, g):
        for i, k in enumerate((-46, -18, 12, 42)):
            f = 1 - .5 * aperta
            d = [(-10, k * .35), (52, k * .9), (52 + 74 * f, k * (1.35 - 1.2 * aperta) + 8 * sin(t * 8 + i))]
            c.drawPath(curva(d, False), risco(INK, 26))
            c.drawPath(curva(d, False), risco("D8CFA8", 12))
    c.drawPath(q, risco("9A86D8", w + 24, 1, "b"))
    c.drawPath(q, risco(INK, w + 16, 1, "b"))
    c.drawPath(q, risco("4B2A5E", w, 1, "b"))
    s = skia.Path(q)
    s.offset(0, w * .24)
    c.drawPath(s, risco("321A44", w * .42, 1, "b"))
    with em(c, *b, 1, g):
        forma(c, caixa(-34, -w * .66, 6, w * .66, 12), "B98A5A", 9, "7A5434")
    if no:
        with em(c, mx, my - barriga * .5):
            forma(c, oval(0, 0, 66, 56), "4B2A5E", 10, "321A44")
            c.drawPath(curva([(-44, -14), (0, 18), (44, -18)], False), risco(INK, 9))


def dono(c, x, y, s, t, maos=None, boca_=.2, olhar=(0, 0), lean=0.0, sq=1.0, tonto=0):
    maos = maos or ((-420, -330), (420, -330))
    with em(c, x, y, s, lean, 1 / math.sqrt(sq), sq):
        braco_dono(c, (220, -700), maos[1], t)
        # cabide
        q = skia.Path()
        q.moveTo(0, -900)
        q.lineTo(0, -985)
        q.cubicTo(0, -1030, 74, -1020, 66, -1072)
        q.cubicTo(58, -1122, -20, -1118, -24, -1066)
        c.drawPath(q, risco("9A86D8", 34))
        c.drawPath(q, risco(INK, 27))
        c.drawPath(q, risco("D8DCE8", 13))
        n = 15
        barra = [(330 - 660 * i / n, (-6 if i % 2 else -74) + 8 * sin(t * 5 + i), 1) for i in range(n + 1)]
        q = curva([(-60, -900), (-250, -780), (-280, -420), (-338, -60)][:3] + barra[::-1] + [(280, -420), (250, -780), (60, -900)])
        c.drawPath(q, risco("9A86D8", 26))
        forma(c, q, "4B2A5E", 16, "321A44", (-60, 0))
        c.drawLine(0, -700, 0, -70, risco(INK, 9))
        for k in range(4):
            c.drawCircle(34, -600 + k * 140, 20, cheio("D9B23F"))
            c.drawCircle(34, -600 + k * 140, 20, risco(INK, 8))
        for i, (a, b, r) in enumerate(((-150, -520, 34), (-190, -250, 26), (170, -330, 38), (130, -600, 20), (-90, -160, 22), (210, -150, 24))):  # buraco de traca
            felpa(c, a, b, r, r * .8, "150A20", None, 0, 12, 6)
        # gola de pele e o escuro dentro
        felpa(c, 0, -820, 236, 172, "B98A5A", "7A5434", t, 30, 14, .07)
        c.drawPath(oval(0, -830, 156, 128), cheio("0E0718"))
        c.drawPath(oval(0, -830, 156, 128), risco(INK, 12))
        for l in (-1, 1):
            a, b = l * 62 + olhar[0] * 16, -862 + olhar[1] * 12
            halo(c, a, b, 84, "D8FF7A", .5)
            if tonto:
                for g in (45, -45):
                    with em(c, a, b, 1, g):
                        c.drawLine(-28, 0, 28, 0, risco("E6FF9A", 13))
            else:
                forma(c, curva([(a - 42, b - l * 16, 1), (a, b - 24), (a + 42, b + l * 16, 1), (a, b + 26)]), "E6FF9A", 0)
                c.drawPath(oval(a + olhar[0] * 14, b + olhar[1] * 6, 7, 17), cheio("0E0718"))
        o = 8 + 62 * boca_  # ziper
        q = curva([(-104, -790, 1), (0, -782 - 8 * boca_), (104, -790, 1), (0, -782 + o)])
        c.drawPath(q, cheio("6A1230"))
        for i in range(-6, 7):
            u = 1 - (i / 6.6) ** 2
            for z, yy in ((-1, -786 - 6 * boca_ * u), (1, -786 + (o - 4) * u * .98)):
                c.drawRect(skia.Rect.MakeXYWH(i * 15 - 5, yy - 7, 10, 14), cheio("E8C75A"))
        c.drawRect(skia.Rect.MakeXYWH(98, -800, 20, 34), cheio("E8C75A"))
        for i in range(5):  # tracas
            g = t * (1.3 + i * .2) + i * 1.3
            a, b, k = 330 * cos(g), -760 + 190 * sin(g * 1.4), abs(sin(t * 22 + i))
            for l in (-1, 1):
                c.drawPath(oval(a + l * 11, b - 6, 12, 5 + 11 * k), cheio("D8CFA8", .9))
        braco_dono(c, (-220, -700), maos[0], t)


# ---------- quarto ----------
def armario(c, ab, t, olho=0.0, meia=0):
    forma(c, caixa(-250, -1010, 250, 24, 10), "7A4A3A", 13, "4F2C2C", (-70, 0))
    forma(c, caixa(-280, -1070, 280, -1000, 12), "8E5A44", 13, "5E3632", (-60, 0))
    c.drawRect(skia.Rect.MakeLTRB(-214, -970, 214, -16), cheio("0B0616"))
    if olho > 0:
        for l in (-1, 1):
            halo(c, l * 46, -640, 60, "D8FF7A", .5 * olho)
            c.drawPath(curva([(l * 46 - 28, -640 - l * 10, 1), (l * 46, -656), (l * 46 + 28, -640 + l * 10, 1), (l * 46, -624)]), cheio("E6FF9A", olho))
    for l in (-1, 1):
        k = ab if l < 0 else ab * .92
        w, d = 214 * math.cos(k * 1.9) if k < .82 else -214 * .35 * (k - .6), 70 * k
        a, b = l * 214, l * 214 - l * w
        q = poli([(a, -970), (b, -970 - d), (b, -16 + d), (a, -16)])
        forma(c, q, "A06A4C", 11, "6E4236", (-l * 20, 0))
        if abs(w) > 90:
            m = lambda u, v: (a + (b - a) * u, -970 - d * u + (954 + 2 * d * u) * v)
            for v0, v1 in ((.07, .44), (.54, .93)):
                c.drawPath(poli([m(.18, v0), m(.82, v0), m(.82, v1), m(.18, v1)]), risco("6E4236", 9))
            c.drawCircle(*m(.9, .49), 15, cheio("FFD23F"))
            c.drawCircle(*m(.9, .49), 15, risco(INK, 7))
    if meia:
        c.drawPath(curva([(-22, -500), (0, -470), (22, -500)], False), risco(INK, 38))
        c.drawPath(curva([(-22, -500), (0, -470), (22, -500)], False), risco("F4F0E6", 24))
        c.drawPath(curva([(0, -480), (-26, -420), (-14, -376)], False), risco(INK, 38))
        c.drawPath(curva([(0, -480), (-26, -420), (-14, -376)], False), risco("E8505B", 24))


def quarto(T, ab=0.0, olho=0.0, dia=0.0, meia=0, tema=0, luz=1.0, vazio=0):
    n = (("26306A", "323E80", "1A2150"), ("5A3A74", "6A4A88", "3A2450"))[tema]
    d = (("9CCBEA", "B4DAF2", "6EA4C9"), ("F6B8C8", "FFD0DC", "C98A9E"))[tema]
    a, b, z = (mistura(x, y, dia) for x, y in zip(n, d))
    T.ceu((a, a))
    T.chao(mistura("3A3468", "C99A6A", dia), mistura("191638", "8E6242", dia), INK, a=.35)
    with T.plano(420) as c:
        c.drawRect(skia.Rect.MakeLTRB(-2600, -2600, 2600, 20), cheio(a))
        for i in range(-13, 14):
            c.drawRect(skia.Rect.MakeXYWH(i * 200, -2600, 96, 2600), cheio(b, .5))
            for j in range(7):
                x, y = i * 200 + 48, -2300 + j * 330 + (i % 2) * 160
                c.drawPath(poli([((22 if q % 2 == 0 else 9) * sin(q * pi / 5) + x, -(22 if q % 2 == 0 else 9) * cos(q * pi / 5) + y) for q in range(10)]), cheio("FFE9A8", .16 + .3 * dia))
        c.drawRect(skia.Rect.MakeLTRB(-2600, -70, 2600, 20), cheio(z))
        c.drawLine(-2600, -70, 2600, -70, risco(INK, 8))
        # janela
        c.save()
        q = caixa(-560, -1090, -180, -640, 16)
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        c.drawPath(q, degrade((0, -1090), (0, -640), [mistura("0E1440", "7CCBF5", dia), mistura("34509A", "DFF5FF", dia)]))
        if dia < .5:
            estrelas(c, 26, -560, -180, -1080, -700, t=T.t)
            lua(c, -290, -960, 62)
        else:
            halo(c, -300, -960, 190, "FFF2B0", .9)
            c.drawCircle(-300, -960, 56, cheio("FFE27A"))
        c.restore()
        c.drawPath(q, risco(INK, 34))
        c.drawPath(q, risco("F4E3C8", 20))
        c.drawLine(-370, -1090, -370, -640, risco(INK, 22))
        c.drawLine(-370, -1090, -370, -640, risco("F4E3C8", 10))
        forma(c, caixa(-600, -640, -140, -600, 8), "F4E3C8", 10)
        for l in (-1, 1):
            x = -370 + l * 236
            forma(c, curva([(x - 60, -1130, 1), (x + 60, -1130, 1), (x + 46, -860), (x + 70, -560, 1), (x - 70, -560, 1), (x - 46, -860)]), ("E8705A", "7CC4B0")[tema], 10, ("A8443E", "4A8A80")[tema])
        if not vazio:
            for i, (x, y, h) in enumerate(((60, -900, "FFC94D"), (190, -820, "7CC4B0"))):
                with em(c, x, y, 1, (-5, 6)[i]):
                    forma(c, caixa(-54, -66, 54, 66), "F4F0E6", 8)
                    c.drawCircle(0, 0, 30, cheio(h))
                    c.drawLine(-14, 40, 14, 40, risco(INK, 6))
    with T.plano(400) as c:
        with em(c, 640, 0):
            armario(c, ab, T.t, olho, meia)
    piso(T, -520, 420, -120, 300, mistura("6A3A6E", "E08A8A", dia))


def cama(T, menina=None, z=140, x=-160, coberta="E8606A", dorme=0, vazio=0, luz=1.0, debaixo=None, puxa=0.0, dia=0.0):
    """Cama de lado: cabeceira na esquerda, 200 de vao embaixo. menina(c) senta ou deita antes da coberta."""
    with T.plano(z) as c:
        with em(c, x, 0):
            c.drawRect(skia.Rect.MakeLTRB(-330, -240, 330, 10), cheio("0E0B24"))
            if debaixo:
                debaixo(c)
            forma(c, caixa(-390, -560, -330, 20, 18), "B9764A", 10, "7E4A34")
            forma(c, caixa(-330, -330, 334, -236, 22), "F4F0E6", 10, "BDB6D0")
            if not vazio:
                forma(c, curva([(-322, -330), (-316, -396), (-240, -410), (-150, -390), (-140, -334), (-230, -318)]), "FFFFFF", 9, "C9C4DC")
            if menina:
                c.save()
                c.clipRect(skia.Rect.MakeLTRB(-2000, -3000, 2000, -230))
                menina(c)
                c.restore()
            if not vazio:
                k = 60 * puxa
                m = 54 if dorme else 12
                forma(c, curva([(-150 + k, -330 - m, 1), (-60 + k, -352 - m), (120, -350 - m * .6), (344, -334, 1), (350, -196, 1), (200, -214), (60, -194), (-60, -214), (-150 + k, -196, 1)]), coberta, 10, mistura(coberta, INK, .35), (-10, -26))
                for i in range(7):
                    xx = -96 + i * 64
                    c.drawCircle(max(-120 + k, xx), -286 + 34 * (i % 2), 11, cheio("FFFFFF", .75))
            forma(c, caixa(-340, -236, 340, -196, 8), "B9764A", 9, "7E4A34")
            forma(c, caixa(326, -420, 382, 20, 18), "B9764A", 10, "7E4A34")
        # criado-mudo e abajur
        with em(c, x - 510, 0):
            forma(c, caixa(-84, -270, 84, 16, 8), "8E5A44", 10, "5E3632")
            forma(c, caixa(-62, -230, 62, -140, 6), "A06A4C", 8)
            c.drawCircle(0, -186, 10, cheio("FFD23F"))
            c.drawLine(0, -270, 0, -350, risco(INK, 26))
            c.drawLine(0, -270, 0, -350, risco("F4E3C8", 12))
            forma(c, poli([(-46, -460), (46, -460), (84, -340), (-84, -340)]), "FFE08A" if luz else "8A7A9A", 10, "E8A84A" if luz else None)
            if luz:
                halo(c, 0, -390, 520, "FFB04A", .42 * luz * (1 - .8 * dia))


def dormindo(F, x=-230, y=-420, olho=0.0, s=.92, **k):
    def f(c):
        p = {**P0, "blink": 1 - olho, "smile": .2, **k}
        with em(c, x, y + 3 * sin(k.get("t", 0)), s, -62):
            F["cabeca"](c, F, p, 0)
    return f


def sentada(A_, x=-120, y=-150):
    """Ator sentado na cama: a coberta tampa as pernas."""
    return lambda T, voz=None: (lambda c: A_(c, T.t, voz, x=x, y=y))


def biscoito(c, x, y, s=1.0, mord=0, ang=0):
    with em(c, x, y, s, ang):
        q = oval(0, 0, 48)
        if mord:
            q = skia.Op(q, oval(44, -30, 30), skia.PathOp.kDifference_PathOp)
        forma(c, q, "D9964A", 9, "A8662E", (-10, -8))
        for a, b in ((-18, -14), (10, -22), (16, 14), (-14, 20), (-2, 2)):
            c.drawCircle(a, b, 7, cheio("5A2E1E"))


def prato(c, x, y, s=1.0, cheio_=1, mord=0):
    with em(c, x, y, s):
        forma(c, oval(0, 0, 96, 24), "EAF2FF", 8, "A9B8DC", (0, -8))
        c.drawPath(oval(0, -4, 60, 13), risco("A9B8DC", 5))
        if cheio_:
            biscoito(c, 0, -40, .95, mord)


def cenas(V):
    S, X, N = V.T, V.F, []
    A = lambda F, ch, **k: Ator(F, ch, **k)
    p1, p2, p3, p4, p5, p6 = V.pausas

    # 1 gancho: mergulha para baixo da cama
    tnq, tpl = S("nao quer te"), S("Ele esta de")
    me = A(MENINO, [(0, dict(brow=1, olho=1.35, gy=.7, gx=.2, smile=-.6, open=.15, mrx=50, mry=10, mlx=10, mly=20))])
    tu1 = A(TUFO, [(0, dict(x=-10, esc=.62, brow=-.6, gx=0, hip=14, mrx=80, mry=140, mlx=-60, mly=140)), (tnq, dict(brow=.3, smile=.3), .2)])

    def em1(c):
        k = suave(T_[0].t, tnq - .2, tnq + .3)
        if k > .5:
            tu1(c, T_[0].t)
        if k <= .5:
            for x, h, r in ((-20, "FFFFFF", 21), (36, "4FA7C9", 20)):
                c.drawCircle(-10 + x, -148, r, cheio(h))
                c.drawCircle(-10 + x + 3, -148, r * .45, cheio(INK))
        else:
            halo(c, -10, -120, 300, "FFB04A", .3 * k)
    T_ = [None]

    def g1(T):
        T_[0] = T
        cama(T, lambda c: me(c, T.t, x=-110, y=-150), debaixo=em1, coberta="4FA7C9", dorme=0)
    N.append(Cena(0, quarto, g1, [(0, dict(x=-190, y=-430, zoom=1.35, rol=-4, hor=60)), (.8, dict(x=-190, y=-400, zoom=1.45, rol=2, hor=80)), (tnq, dict(x=-170, y=-140, zoom=2.5, rol=-3, hor=90)), (tpl, dict(x=-170, y=-130, zoom=3.0, rol=3, hor=70))], None, [(tnq - .2, 10)]))

    # 2 de plantao
    teu, ttu, tpe = S("Eu sei porque"), S("Tufo"), S("O perigo de")
    apito = {**TUFO, "mao_esq": lambda c, t, p: (forma(c, caixa(-10, -60, 90, 70, 8), "B9764A", 8), forma(c, caixa(2, -46, 78, 58, 4), "FFFFFF", 6), [c.drawLine(14, -26 + i * 24, 64, -26 + i * 24, risco(INK, 5)) for i in range(4)])}
    tu2 = A(apito, [(tpl, dict(x=-10, brow=-.4, smile=.6, mrx=60, mry=-150, mlx=-70, mly=40)), (tpl + .5, dict(mrx=80, mry=-130), .15), (teu, dict(mrx=30, mry=30, brow=.2, smile=.5, open=.2), .2), (ttu, dict(mrx=120, mry=-60, smile=1, brow=.5, open=0), .2)], fala=[(teu, X("sou eu")), (ttu, X("de servico"))])

    def g2(T):
        cama(T, lambda c: me(c, T.t, x=-110, y=-150), coberta="4FA7C9")
        with T.plano(-20) as c:
            tu2(c, T.t, V.boca)
    N.append(Cena(tpl, quarto, g2, [(tpl, dict(x=0, y=-160, zoom=1.95, rol=4, hor=170)), (teu, dict(x=-10, y=-170, zoom=1.7, rol=-2, hor=150)), (ttu, dict(x=0, y=-190, zoom=2.3, rol=2, hor=120)), (tpe, dict(x=10, y=-190, zoom=2.0, rol=-2, hor=130))],
                  lambda T: (titulo(T.c, ["DE PLANTÃO!"], 540, 1500, T.t, tpl + .35, 190, OURO, dura=1.0), titulo(T.c, ["TUFO", "300 ANOS DE SERVIÇO"], 540, 1440, T.t, ttu, 200, "FFFFFF", dura=2.0)), [(tpl, 16)], corte="flash"))

    # 3 o armario
    tto = S("Toda noite")

    def f3(T):
        quarto(T, .28 * suave(T.t, S("mora no"), S("mora no") + .8), suave(T.t, S("mora no"), S("mora no") + .5))
    N.append(Cena(tpe, f3, lambda T: cama(T, dormindo(MENINO), coberta="4FA7C9", dorme=1), [(tpe, dict(x=100, y=-420, zoom=1.0, rol=-5, hor=150)), (S("mora no"), dict(x=620, y=-560, zoom=2.0, rol=3, hor=60)), (tto, dict(x=640, y=-620, zoom=3.4, rol=-3, hor=10))], corte="chicote"))

    # 4 tres e quinze
    tpr, ttr = S("a porta range"), S("E eu trabalho")

    def g4(T):
        with T.plano() as c:
            forma(c, caixa(-900, 0, 900, 700), "8E5A44", 12, "5E3632")
            k = 1 + .04 * sin(T.t * 50) * (T.t > S("tres e"))
            with em(c, 0, -10, 1.25 * k, 5 * sin(T.t * 50) * (T.t > S("tres e"))):
                for l in (-1, 1):
                    forma(c, oval(l * 96, -330, 60, 48), "FFD23F", 10, "C98F28")
                    c.drawLine(l * 80, -30, l * 110, 0, risco(INK, 26))
                forma(c, oval(0, -170, 172), "E8505B", 13, "A8303E", (-20, -12))
                forma(c, oval(0, -170, 132), "FFF8E6", 10)
                for i in range(12):
                    with em(c, 0, -170, 1, i * 30):
                        c.drawLine(0, -112, 0, -94 if i % 3 else -84, risco(INK, 9))
                g = 360 * suave(T.t, tto, S("tres e"))
                for ang, l, w in ((97, 62, 17), (90 - 360 + g, 92, 11)):
                    with em(c, 0, -170, 1, ang):
                        c.drawLine(0, 0, 0, -l, risco(INK, w))
                c.drawCircle(0, -170, 13, cheio("E8505B"))
    N.append(Cena(tto, lambda T: quarto(T, 0, 0), g4, [(tto, dict(x=0, y=-230, zoom=1.35, rol=-6, hor=60)), (tpr, dict(x=0, y=-230, zoom=1.9, rol=4, hor=40))], None, [(S("tres e"), 14)]))
    ab4 = lambda t: .55 * suave(t, tpr + .1, tpr + 1.0)
    tu4 = A(TUFO, [(ttr, dict(x=-60, brow=-.9, mrx=20, mry=100, mlx=40, mly=100, gx=.8)), (ttr + .35, dict(mrx=-46, mry=96, mlx=112, mly=96, lean=6, smile=.6), .1)])

    def g4b(T):
        cama(T, dormindo(MENINO), coberta="4FA7C9", dorme=1)
        with T.plano(200) as c:
            for i in range(2):
                k = suave(T.t, tpr + .35 + i * .2, tpr + 1.3)
                if k > 0:
                    braco_dono(c, (600 + i * 40, -420 - i * 150), (600 - 330 * k + i * 60, -300 - i * 200), T.t, 60)
    N.append(Cena(tpr, lambda T: quarto(T, ab4(T.t), 1), g4b, [(tpr, dict(x=470, y=-470, zoom=1.35, rol=5, hor=120)), (ttr, dict(x=330, y=-430, zoom=1.5, rol=-3, hor=110))], corte="chicote"))
    N.append(Cena(ttr, lambda T: quarto(T, .55, 1), lambda T: gente_tufo(T, tu4), [(ttr, dict(x=-30, y=-190, zoom=2.1, rol=-4, hor=120)), (p1[0], dict(x=-30, y=-200, zoom=2.9, rol=3, hor=60))]))

    # 5 luta A
    a1, z1 = p1
    h1, h2, h3 = a1 + .75, a1 + 1.75, a1 + 2.95
    tu5 = A(TUFO, [(a1, dict(x=-170, y=0, brow=-1, mrx=-70, mry=0, lean=10), .01), (h1 - .36, dict(x=-60, y=-190, fry=-40, fly=-30, mrx=-90, mry=-30, lean=-16), .24), (h1 - .06, dict(mrx=170, mry=-40, lean=22, open=.8), .08), (h1 + .3, dict(y=0, x=60, fry=0, fly=0, mrx=80, mry=-40, mlx=90, mly=-60, lean=0, open=0), .2),
                   (h1 + .5, dict(x=150, y=-260, rot=360, mrx=120, mry=-30, mlx=-120, mly=-30, open=.6), .42), (h2, dict(y=0, x=130, mrx=120, mry=-70, mlx=-110, mly=-70, lean=-6, smile=1), .14), (h3 - .62, dict(x=40, hip=16, lean=-16, mrx=-60, mry=40, mlx=-90, mly=30, smile=0), .2), (h3 - .3, dict(x=250, y=-300, rot=360, hip=0, frx=130, fry=-120, flx=-40, fly=-60, lean=-26, open=1), .28), (h3 + .35, dict(x=250, y=0, rot=360, frx=34, fry=0, flx=-34, fly=0, lean=0, open=0, mrx=-40, mry=100, mlx=110, mly=100, brow=.1, smile=.7), .25)])
    ab5 = lambda t: .75 if t < h3 else .75 * (1 - sai(t, h3, h3 + .08))

    def g5(T):
        t = T.t
        cama(T, dormindo(MENINO), coberta="4FA7C9", dorme=1)
        with T.plano(60) as c:
            if t < h3:
                rec = suave(t, h1, h1 + .25)
                m1 = (chave(t, (a1, 420), (h1, 90), (h1 + .3, 560), (h2 - .3, 210), (h2, 300)), chave(t, (a1, -420), (h1, -330), (h1 + .3, -640), (h2 - .3, -330), (h2, -470)))
                m2 = (chave(t, (h1, 520), (h2 - .3, 160), (h2, 330)), chave(t, (h1, -560), (h2 - .3, -140), (h2, -120)))
                pu = suave(t, h2 + .3, h3) * 120
                braco_dono(c, (610, -520), m1 if t < h2 else (330 + pu, -230), t, 66, 120 * (1 - .4 * rec) if t < h2 else 0)
                if t > h1:
                    braco_dono(c, (610, -330), m2 if t < h2 else (330 + pu, -580), t, 66, -80 if t < h2 else 0, no=t >= h2)
        with T.plano() as c:
            for d, o in ((.07, .2), (.035, .4)):
                if min(abs(t - h) for h in (h1, h3)) < .3 or h1 + .5 < t < h2:
                    with camada(c, a=o):
                        tu5(c, t - d)
            tu5(c, t)

    def x5(T):
        t = T.t
        with T.plano(-20) as c:
            estouro(c, 110, -330, t, h1, 300, "FFFFFF", FRIO, .28, 1)
            faiscas(c, 110, -330, t, h1, 22, FRIO, .6, 800, 1)
            fumaca(c, 110, -330, t, h1 + .04, 8, 60, "CDBFF2", "8E78CE", .9, 1)
            onda(c, 200, -260, t, h2, 420, OURO, .4, .5)
            faiscas(c, 230, -300, t, h2, 22, OURO, .6, 700, 2)
            estouro(c, 420, -430, t, h3, 460, "FFFFFF", OURO, .32, 3)
            fumaca(c, 430, -60, t, h3 + .03, 14, 90, "CDBFF2", "8E78CE", 1.1, 3)
        titulo(T.c, ["PUF!"], 600, 640, t, h1, 190, "FFFFFF", 6, dura=.45)
        titulo(T.c, ["NÓ!"], 540, 660, t, h2, 220, OURO, -6, dura=.6)
        titulo(T.c, ["BLAM!"], 500, 700, t, h3, 250, "FFFFFF", -5, dura=.6)
    N.append(Cena(a1, lambda T: quarto(T, ab5(T.t), 1 if T.t < h3 else 0), g5, [(a1, dict(x=40, y=-300, zoom=1.15, rol=5, hor=140)), (h1, dict(x=70, y=-300, zoom=1.5, rol=-5, hor=110)), (h1 + .3, dict(x=120, y=-300, zoom=1.25, rol=-2, hor=120)),
        (h1 + .45, dict(x=230, y=-330, zoom=1.0, rol=8, hor=130, corta=1)), (h2, dict(x=220, y=-280, zoom=1.45, rol=-4, hor=130)), (h2 + .5, dict(x=220, y=-270, zoom=1.6, rol=-1, hor=130)),
        (h3 - .6, dict(x=200, y=-330, zoom=.95, rol=-8, hor=150, corta=1)), (h3, dict(x=360, y=-370, zoom=1.35, rol=4, hor=120)), (z1, dict(x=280, y=-240, zoom=1.5, rol=0, hor=140))], x5, [(h1, 36), (h2, 22), (h3, 62)], [(h1, FRIO, .07), (h3, OURO, .1)], corte="flash"))

    # 6 nunca perdi / de manha
    tnu, tma, tme, tdn = z1, S("E de manha"), S("Mae tem um"), S("De nada")
    tu6 = A(TUFO, [(tnu, dict(x=250, brow=.2, smile=1, mrx=130, mry=-60, mlx=-60, mly=60, gx=-.4, lean=8)), (tnu + .6, dict(mrx=-40, mry=100, mlx=110, mly=100), .2)])
    N.append(Cena(tnu, lambda T: quarto(T, 0), lambda T: gente_tufo(T, tu6, MENINO), [(tnu, dict(x=170, y=-260, zoom=1.35, rol=-3, hor=140)), (tma, dict(x=230, y=-230, zoom=1.7, rol=2, hor=130))]))
    m6 = A(MENINO, [(tma, dict(x=-60, y=-322, dir=1, brow=.8, mrx=40, mry=60)), (tme, dict(brow=1, olho=1.4, gx=.4, gy=.8, smile=-1, mrx=70, mry=70, mlx=-70, mly=-120, lean=8), .12)], fala=[(tme, X("da cama De") if False else tdn - .1)])
    tu6b = A(TUFO, [(tma, dict(x=0, esc=.62, brow=.1, blink=.3, smile=-.2, hip=14, mrx=70, mry=140, mlx=-60, mly=140, curativo=1))])

    def g6(T):
        cama(T, lambda c: m6(c, T.t, V.boca, y=-322 - 22 * abs(sin(T.t * 9)) * (T.t > tme)), coberta="4FA7C9", debaixo=lambda c: tu6b(c, T.t), dia=1)
    N.append(Cena(tma, lambda T: quarto(T, 0, dia=1), g6, [(tma, dict(x=-190, y=-420, zoom=1.0, rol=3, hor=140)), (tme, dict(x=-200, y=-470, zoom=1.35, rol=-3, hor=110)), (tdn, dict(x=-190, y=-420, zoom=1.35, rol=3, hor=120))], None, [(tme, 14)], corte="flash"))
    tu6c = A(TUFO, [(tdn - .05, dict(x=0, esc=.62, brow=0, blink=.35, smile=-.3, hip=14, mrx=70, mry=140, mlx=-60, mly=140, curativo=1, gx=0)), (X("De nada") + .15, dict(gx=.9, blink=.2), .12)], fala=[(tdn, X("De nada"))])
    N.append(Cena(tdn - .05, lambda T: quarto(T, 0, dia=1), lambda T: cama(T, None, debaixo=lambda c: tu6c(c, T.t, V.boca), coberta="4FA7C9", dia=1), [(tdn, dict(x=-160, y=-130, zoom=3.0, rol=-2, hor=60)), (p2[1], dict(x=-160, y=-135, zoom=3.7, rol=1, hor=40))]))

    # 7 Lia
    tli, tng, tdb, tmv = S("Ate que veio"), S("Ela nao gritava"), S("Ela deixava"), S("Mas monstro vive")
    l7 = A(LIA, [(tli, dict(x=190, dir=-1, brow=.5, smile=1, gx=.3, gy=.5, mrx=40, mry=90)), (S("Seis anos"), dict(mrx=60, mry=-120), .2), (tng, dict(mrx=40, mry=60, hip=54, lean=16, frx=44, flx=-54), .3)])

    def g7(T):
        cama(T, None, debaixo=lambda c: [c.drawCircle(150 + x, -110, r, cheio(h)) or c.drawCircle(150 + x + 7, -106, r * .45, cheio(INK)) for x, h, r in ((-28, "FFFFFF", 22), (28, "4FA7C9", 20))], coberta="E8606A")
        with T.plano() as c:
            l7(c, T.t)
    N.append(Cena(tli, quarto, g7, [(tli, dict(x=130, y=-260, zoom=1.35, rol=-3, hor=150)), (S("Seis anos"), dict(x=150, y=-240, zoom=1.75, rol=2, hor=130)), (tdb, dict(x=100, y=-190, zoom=1.9, rol=-3, hor=140))],
                  lambda T: titulo(T.c, ["LIA, 6 ANOS"], 540, 1500, T.t, S("Seis anos"), 170, "FFC94D", dura=1.0), corte="chicote"))
    tu7 = A(TUFO, [(tdb, dict(x=60, esc=.62, dir=-1, brow=.2, hip=14, gx=.4, gy=.3, mrx=70, mry=140, mly=140)), (S("biscoito Mas"), dict(brow=1, olho=1.3, smile=.6, gy=.8, open=.2), .15)])

    def g7b(T):
        cama(T, None, coberta="E8606A", debaixo=lambda c: (halo(c, 0, -90, 330, "FFB04A", .3), tu7(c, T.t)))
        with T.plano(60) as c:
            k = sai(T.t, tdb, tdb + .7)
            x = -760 + 480 * k
            prato(c, x, -14, 1.0)
            membro(c, (x - 330, -60), (x - 200, -40), (x - 92, -22), 28, "FFC94D", "CF9128")
            forma(c, oval(x - 88, -20, 24), LIA["pele"], 8)
    N.append(Cena(tdb, quarto, g7b, [(tdb, dict(x=-230, y=-120, zoom=2.0, rol=3, hor=90)), (tmv, dict(x=-190, y=-120, zoom=2.7, rol=-3, hor=60))]))

    # 8 vive do que a crianca acredita / crianca cresce
    tcr, tdz = S("E crianca cresce"), S("Com dez")
    tu8 = A(TUFO, [(tmv, dict(x=0, esc=.7, brow=.4, smile=1, mrx=70, mry=-60, gx=.2)), (tmv + .5, dict(esc=1.15, mrx=90, mry=-150, mlx=-90, mly=-150, blink=1), .6)])

    def g8(T):
        cama(T, dormindo(LIA), dorme=1)
        with T.plano() as c:
            k = suave(T.t, tmv + .3, tmv + 1.0)
            halo(c, 0, -190, 620, OURO, .55 * k)
            tu8(c, T.t)
            biscoito(c, 128 + 108 * k, -150 - 195 * k, .8, 1, 20)
            for i in range(16):
                u = (T.t * .7 + acaso(i)) % 1
                x = (acaso(i, 2) - .5) * 560
                halo(c, x, -520 * u, 26, OURO, .8 * k * (1 - u))
    N.append(Cena(tmv, quarto, g8, [(tmv, dict(x=0, y=-190, zoom=1.7, rol=-3, hor=140)), (tcr, dict(x=0, y=-230, zoom=1.45, rol=3, hor=140))], corte="flash"))

    def g8b(T):
        with T.plano(300) as c:
            forma(c, caixa(-330, -1000, -250, 10), "F4E3C8", 10)
            for i in range(9):
                c.drawLine(-326, -110 * i - 60, -290 if i % 2 else -270, -110 * i - 60, risco(INK, 7))
        with T.plano() as c:
            for i, (F, es, x) in enumerate(((LIA, .82, -190), (LIA, 1.0, 0), (LIA12, 1.06, 200))):
                k = pulo(T.t, tcr + .05 + i * .3, .25)
                if k > 0:
                    boneco(c, F, {**P0, "x": x, "esc": es * max(.05, k), "smile": (1, .5, -.1)[i], "brow": (.6, .2, -.2)[i], "gx": .2, "gy": (0, 0, .3)[i], "blink": .3 if i == 2 else 0}, T.t)
    N.append(Cena(tcr, quarto, g8b, [(tcr, dict(x=-40, y=-240, zoom=1.35, rol=3, hor=150)), (tdz, dict(x=20, y=-260, zoom=1.45, rol=-3, hor=150))], corte="chicote"))

    # 9 dez, onze, doze
    ton, tdo, tfo = S("Com onze"), S("Com doze"), S("E foi nessa")

    def baixo(ator, extra=None):
        return lambda T: cama(T, None, debaixo=lambda c: (halo(c, 0, -90, 330, "8FB0FF", .22), ator(c, T.t), extra and extra(c, T)))
    tu9 = A(TUFO, [(tdz, dict(x=70, esc=.5, dir=-1, hip=14, brow=.8, smile=-.3, gx=.4, gy=.6, mrx=60, mry=140, mly=140)), (tdz + 1.3, dict(gy=-.2, smile=-1, esc=.44), .5)])
    N.append(Cena(tdz, quarto, baixo(tu9, lambda c, T: (prato(c, -110, -14, .9, 0), [c.drawCircle(-110 + (acaso(i) - .5) * 90, -20 - acaso(i, 2) * 6, 3, cheio("A8662E")) for i in range(6)])), [(tdz, dict(x=-200, y=-110, zoom=2.5, rol=-3, hor=70)), (ton, dict(x=-190, y=-110, zoom=2.9, rol=2, hor=60))], lambda T: titulo(T.c, ["10 ANOS"], 540, 1500, T.t, tdz, 190, "FFFFFF", dura=.9)))
    em_ = S("enfiou")
    tu9b = A(TUFO, [(ton, dict(x=-20, esc=.4, hip=14, brow=.6, dir=-1, gx=.4)), (em_ + .12, dict(x=190, brow=1, olho=1.35, lean=-18, open=.5, mrx=70, mry=-40, mlx=-60, mly=-50), .22)])

    def cx(c, T):
        x = -560 + 460 * sai(T.t, em_ - .15, em_ + .3)
        forma(c, caixa(x - 150, -172, x + 150, 6, 6), "C9935A", 10, "8E6238")
        c.drawRect(skia.Rect.MakeLTRB(x - 20, -172, x + 20, 6), cheio("E8C48A"))
        escreve(c, "COISAS", x, -54, 58, INK)
    N.append(Cena(ton, quarto, baixo(tu9b, cx), [(ton, dict(x=-160, y=-110, zoom=2.3, rol=3, hor=70)), (em_ + .3, dict(x=-100, y=-110, zoom=2.5, rol=-3, hor=60)), (tdo, dict(x=-60, y=-110, zoom=2.7, rol=1, hor=60))], lambda T: titulo(T.c, ["11 ANOS"], 540, 1500, T.t, ton, 190, "FFFFFF", dura=.9), [(em_ + .15, 24)], corte="chicote"))
    tu9c = A(TUFO, [(tdo, dict(x=60, esc=.24, brow=.8, smile=-.6, gx=.3, gy=-.4)), (S("chinelo"), dict(gx=-.8, gy=0), .15)])

    def g9(T):
        cama(T, dormindo(LIA12, y=-424), dorme=1)
        with T.plano(-100) as c:
            with em(c, -56, 0, 1, 0):
                forma(c, curva([(-84, -4, 1), (-90, -24), (0, -28), (92, -24), (90, -4, 1)]), "4FA7C9", 7, "2F7391", (0, -8))
                c.drawPath(curva([(-10, -26), (26, -66), (62, -26)], False), risco(INK, 19))
                c.drawPath(curva([(-10, -26), (26, -66), (62, -26)], False), risco("FFD23F", 9))
            tu9c(c, T.t, x=78)
    N.append(Cena(tdo, quarto, g9, [(tdo, dict(x=-60, y=-300, zoom=1.2, rol=-3, hor=140)), (S("tamanho de um"), dict(x=0, y=-60, zoom=2.3, rol=2, hor=110)), (tfo, dict(x=8, y=-56, zoom=2.6, rol=-2, hor=100))], lambda T: titulo(T.c, ["12 ANOS"], 540, 640, T.t, tdo, 190, "FFFFFF", dura=.9)))

    # 10 o armario abre inteiro
    tab, tsa = S("abriu inteiro"), p3[0]
    ted = S("Era o Dono")
    ab10 = lambda t: .2 * suave(t, tfo, tfo + 1) + .8 * sai(t, tab, tab + .22)

    def f10(T):
        quarto(T, ab10(T.t), suave(T.t, tfo, tfo + .5) * (T.t < tab + .1), luz=0)

    def g10(T):
        k = suave(T.t, tsa - .1, ted)
        cama(T, dormindo(LIA12, y=-424), dorme=1, luz=0)
        with T.plano(330 - 200 * k) as c:
            if T.t > tab + .1:
                dono(c, 640 - 170 * k, 0, .55 + .35 * k, T.t, ((-300 - 80 * k, -560 + 160 * sin(k * 3)), (300, -420)), .1 + .4 * k, (-.6, .4))
    N.append(Cena(tfo, f10, g10, [(tfo, dict(x=480, y=-420, zoom=1.3, rol=-3, hor=130)), (tab, dict(x=560, y=-460, zoom=1.7, rol=3, hor=120)), (tab + .25, dict(x=500, y=-480, zoom=1.1, rol=-4, hor=160)), (ted, dict(x=400, y=-520, zoom=1.15, rol=3, hor=170))],
                  lambda T: fumaca_(T, 520, 0, tab, 12), [(tab, 46), (tsa + .5, 20), (tsa + 1.0, 24)]))
    teu2 = S("Eu fui assim")

    def g11(T):
        with T.plano(60) as c:
            dono(c, 120, 40, 1.0, T.t, ((-330, -420 + 40 * sin(T.t * 2)), (360, -500 + 40 * sin(T.t * 2 + 1))), .35 + .3 * abs(sin(T.t * 2.4)), (-.4, .7), 2 * sin(T.t))
        with T.plano(-60) as c:
            boneco(c, TUFO, {**P0, "x": -190, "esc": .26, "brow": 1, "olho": 1.2, "gx": .6, "gy": -.8, "smile": -.5}, T.t)
    N.append(Cena(ted, lambda T: quarto(T, 1, 0, luz=0), g11, [(ted, dict(x=100, y=-800, zoom=1.7, rol=4, hor=80)), (S("Ele esperou"), dict(x=60, y=-520, zoom=.95, rol=-3, hor=130)), (teu2, dict(x=-10, y=-460, zoom=1.05, rol=2, hor=170))],
                  lambda T: titulo(T.c, ["O DONO", "DO ARMÁRIO"], 540, 1330, T.t, S("Dono do"), 190, "D8FF7A", dura=1.4), [(ted, 20)], corte="flash"))

    # 11 fui assim mesmo
    a2, z2 = p4
    tu12 = A(TUFO_L, [(teu2, dict(x=-60, esc=.3, brow=.6, mrx=60, mry=40, arma=-90, gx=.5, gy=-.6)), (S("assim mesmo"), dict(brow=-1, mrx=80, mry=-10, arma=-40, lean=8, gy=-.3), .15)])
    N.append(Cena(teu2, lambda T: quarto(T, 1, 0, luz=0), lambda T: _so(T, tu12), [(teu2, dict(x=-50, y=-50, zoom=3.6, rol=-4, hor=80)), (a2, dict(x=-50, y=-54, zoom=5.0, rol=3, hor=60))]))

    # 12 luta B: apanhando
    b1, b2, b3, b4 = a2 + .7, a2 + 1.55, a2 + 2.5, a2 + 3.45
    tu13 = A(TUFO_L, [(a2, dict(x=-330, esc=.34, brow=-1, mrx=80, mry=-10, arma=-20, lean=12, open=.5), .01), (a2 + .02, dict(x=-60), .4), (b1 - .26, dict(x=130, y=-420, rot=-14, mrx=110, mry=-20, fry=-20, fly=-20), .24), (b1 + .28, dict(brow=.9, olho=1.3, open=.1), .1), (b2, dict(x=-520, y=-150, rot=-760, open=1, mrx=80, mry=-90, mlx=-80, mly=-90), .3), (b2 + .4, dict(y=0, x=-470, rot=-720, brow=-1, olho=1, open=0, mrx=60, mry=40, mlx=-34, mly=60, lean=14), .2),
                      (b3 - .4, dict(x=-200, y=0), .25), (b3 + .02, dict(sq=.35, brow=1, olho=1.3), .05), (b3 + .5, dict(sq=1), .2), (b4 + .02, dict(x=-640, y=-760, rot=-1700, open=1), .4)])
    mao2 = lambda t: ((chave(t, (a2, -330), (b1, -190), (b1 + .35, -80), (b2 - .22, 60), (b2, -330), (b2 + .4, -300), (b3 - .25, -420), (b3, -400), (b4 - .3, -380), (b4 - .06, -230), (b4 + .1, -560), (z2, -500)),
                       chave(t, (a2, -480), (b1, -560), (b1 + .35, -760), (b2 - .22, -760), (b2, -330), (b2 + .4, -420), (b3 - .25, -860), (b3, -60), (b4 - .5, -60), (b4 - .06, -60), (b4 + .1, -640), (z2, -560))), (330, -400))

    def g13(T):
        t = T.t
        cama(T, dormindo(LIA12, y=-424), dorme=1, luz=0, z=260)
        with T.plano(110) as c:
            dono(c, 300, 30, .95, t, mao2(t), .2 + .5 * abs(sin(t * 5)) * (t > b1 + .3), (-.8, .6), -6 * (b2 - .1 < t < b2 + .3))
        with T.plano() as c:
            for d, o in ((.07, .2), (.035, .4)):
                with camada(c, a=o):
                    tu13(c, t - d)
            r = corre(t, 20)
            tu13(c, t, **({n: r[n] for n in ("frx", "fry", "flx", "fly")} if t < b1 - .3 or b3 - .5 < t < b3 - .1 else {}))

    def x13(T):
        t = T.t
        with T.plano(-20) as c:
            estouro(c, 190, -460, t, b1, 70, "FFFFFF", FRIO, .2, 1)
            estouro(c, -60, -400, t, b2 - .02, 330, "FFFFFF", "D8FF7A", .28, 2)
            fumaca(c, -480, -40, t, b2 + .3, 9, 60, "CDBFF2", "8E78CE", .9, 2)
            estouro(c, -190, -40, t, b3, 380, "FFFFFF", "D8FF7A", .28, 3)
            cacos(c, -190, 0, t, b3, 16, "6A5AA0", "443878", 34, 900, 1.0, 3)
            onda(c, -190, 0, t, b3, 700, "D8FF7A", .5)
            estouro(c, -210, -130, t, b4, 420, "FFFFFF", "D8FF7A", .3, 4)
        titulo(T.c, ["plim."], 640, 760, t, b1 + .05, 110, "FFFFFF", 4, dura=.6)
        titulo(T.c, ["TAP!"], 420, 700, t, b2, 210, "D8FF7A", -8, dura=.5)
        titulo(T.c, ["SPLAT!"], 540, 700, t, b3, 210, "D8FF7A", 5, dura=.55)
    N.append(Cena(a2, lambda T: quarto(T, 1, 0, luz=0), g13, [(a2, dict(x=0, y=-430, zoom=.95, rol=4, hor=170)), (b1 - .05, dict(x=140, y=-520, zoom=1.5, rol=-5, hor=90)), (b1 + .3, dict(x=160, y=-560, zoom=1.9, rol=2, hor=60)),
        (b1 + .42, dict(x=60, y=-470, zoom=.92, rol=-7, hor=140, corta=1)), (b2, dict(x=-60, y=-380, zoom=1.15, rol=5, hor=130)), (b2 + .4, dict(x=-170, y=-330, zoom=1.05, rol=0, hor=130)),
        (b3 - .35, dict(x=-60, y=-430, zoom=.95, rol=8, hor=160, corta=1)), (b3, dict(x=-120, y=-260, zoom=1.35, rol=-3, hor=160)), (b3 + .45, dict(x=-150, y=-170, zoom=1.8, rol=0, hor=150)),
        (b4 - .1, dict(x=-140, y=-420, zoom=.95, rol=-6, hor=150, corta=1)), (z2, dict(x=-260, y=-560, zoom=1.0, rol=5, hor=120))], x13, [(b1, 6), (b2, 40), (b3, 54), (b4, 56)], [(b2, "D8FF7A", .07), (b3, "FFFFFF", .07), (b4, "D8FF7A", .09)]))

    # 13 da cama ate a janela; a mao no cobertor
    tcb, tol = S("Ele ja estava"), S("Ai a Lia")
    tu14 = A(TUFO, [(z2, dict(x=-330, y=-520, esc=.42, sq=1.2, rot=-10, curativo=0, brow=1, blink=.2, smile=-1, mrx=70, mry=-90, mlx=-70, mly=-80)), (S("ate a janela"), dict(y=-470, rot=6, blink=.6, curativo=1), .8)])

    def g14(T):
        k = 60 * suave(T.t, z2, tcb)
        with T.plano(400) as c:
            for i in range(7):  # vidro trincado
                g = i * .9 + .3
                c.drawPath(curva([(-370, -850), (-370 + 60 * cos(g), -850 + 60 * sin(g), 1), (-370 + 150 * cos(g + .15), -850 + 150 * sin(g + .15))], False), risco("DFF5FF", 7))
            tu14(c, T.t, x=-370, y=-700 + k, esc=.5)
    N.append(Cena(z2, lambda T: quarto(T, 1, 0, luz=0), g14, [(z2, dict(x=-350, y=-800, zoom=5.0, rol=4, hor=60)), (tcb, dict(x=-365, y=-780, zoom=9.0, rol=-3, hor=60))], None, [(z2, 26)], corte="flash"))

    def g15(T):
        k = suave(T.t, tcb, tol)
        cama(T, dormindo(LIA12, y=-424), dorme=1, luz=0, puxa=k)
        with T.plano(100) as c:
            dono(c, 420, 60, 1.05, T.t, ((-500 + 70 * k, -500), (300, -420)), .3 + .2 * sin(T.t * 3), (-.9, .5), -10)
    N.append(Cena(tcb, lambda T: quarto(T, 1, 0, luz=0), g15, [(tcb, dict(x=120, y=-560, zoom=.95, rol=-3, hor=160)), (S("mao no"), dict(x=-120, y=-430, zoom=1.7, rol=3, hor=110)), (tol, dict(x=-200, y=-430, zoom=2.3, rol=-2, hor=80))], corte="chicote"))

    # 14 a Lia abre o olho
    tpe2, tpm, tfa = S("Olhou pra ele"), S("Olhou pra mim"), S("E so falou")

    def rostao(ini, abre_, gx, gy, sm=0.0, br=.3, fala=None):
        a_ = A(LIA12, [(ini, dict(x=0, gx=gx, gy=gy, smile=sm, brow=br, mrx=40, mry=120, mly=120))], fala=[fala] if fala else ())

        def f(T):
            with T.plano() as c:
                b = 1 - suave(T.t, tol + .35, tol + .75) if abre_ else 0
                a_(c, T.t, V.boca, blink=b)
        return f
    N.append(Cena(tol, lambda T: quarto(T, 1, 0, luz=0), rostao(tol, 1, 0, 0), [(tol, dict(x=20, y=-370, zoom=3.6, rol=-6, hor=80)), (tpe2, dict(x=20, y=-370, zoom=4.4, rol=2, hor=70))]))
    N.append(Cena(tpe2, lambda T: quarto(T, 1, 0, luz=0), rostao(tpe2, 0, 1, -.8, -.3), [(tpe2, dict(x=30, y=-370, zoom=3.0, rol=3, hor=80)), (tpm, dict(x=60, y=-370, zoom=3.3, rol=-2, hor=80))]))
    tu16 = A(TUFO, [(tpm, dict(x=0, esc=.3, brow=1, smile=-.5, olho=1.2, gx=-.5, gy=-.4, curativo=1, mrx=50, mry=140, mlx=-40, mly=140))])

    def g16(T):
        with T.plano() as c:
            halo(c, 0, -60, 240, OURO, .5 * suave(T.t, tpm + .3, tfa))
            tu16(c, T.t)
    N.append(Cena(tpm, lambda T: quarto(T, 1, 0, luz=0), g16, [(tpm, dict(x=0, y=-60, zoom=3.4, rol=-3, hor=70)), (tfa, dict(x=0, y=-60, zoom=4.4, rol=2, hor=60))]))
    tsb = S("Eu sabia que")
    sorr = A(LIA12, [(tfa, dict(x=0, gx=-.6, gy=.4, smile=.2, brow=.6, mrx=40, mry=120, mly=120)), (tsb, dict(smile=1, brow=.9), .25)], fala=[(tsb, X("era voce"))])

    def g17(T):
        with T.plano() as c:
            halo(c, 0, -330, 760, OURO, .6 * suave(T.t, tsb, tsb + 1.0))
            sorr(c, T.t, V.boca)
    a3, z3 = p5
    N.append(Cena(tfa, lambda T: quarto(T, 1, 0, luz=0), g17, [(tfa, dict(x=10, y=-360, zoom=2.4, rol=2, hor=100)), (a3, dict(x=10, y=-365, zoom=3.5, rol=-2, hor=80))]))

    # 15 luta C: o gigante de poeira
    e0, e1, e2, e3, e4, e5 = a3 + .15, a3 + 1.45, a3 + 2.25, a3 + 2.95, a3 + 4.0, a3 + 4.85
    tu18 = A(TUFO, [(a3, dict(x=-200, y=0, esc=.3, brow=.2, mrx=50, mry=140, mlx=-40, mly=140), .01), (e0, dict(esc=2.3, brow=-1, mrx=90, mry=-120, mlx=-90, mly=-120, open=1), .75), (e1 - .4, dict(mrx=-90, mry=60, lean=-14, hip=16, open=0), .18), (e1 - .06, dict(x=-60, mrx=110, mry=-170, lean=20, hip=0, open=.9), .09), (e2 - .3, dict(mlx=-110, mly=0, mrx=20, mry=30, lean=-10), .14), (e2 - .06, dict(x=20, mlx=190, mly=-60, lean=24), .08),
                    (e3, dict(x=-40, mrx=150, mry=-50, mlx=150, mly=-20, lean=-10, smile=.6, open=.3), .16), (e4 - .05, dict(mrx=170, mry=-70, mlx=150, mly=-70, lean=26, open=1), .1), (e5 - .35, dict(x=120, mrx=-60, mry=-120, mlx=-110, mly=-120, lean=-14), .25), (e5 - .06, dict(x=230, mrx=150, mry=-60, mlx=140, mly=-20, lean=22), .09), (e5 + .4, dict(x=200, lean=6, smile=1, open=0, brow=.1), .3)])

    def pos_d(t):
        """x, y, giro, escala do Dono."""
        if t < e1:
            return 350, 30, -4, .95
        if t < e2:
            u = suave(t, e1, e1 + .35)
            return 350 + 60 * u, 30 - 150 * sin(prende((t - e1) / .6) * pi), 22 * u, .95
        if t < e3:
            u = sai(t, e2, e2 + .3)
            return 410 + 60 * u, 30, 22 + 16 * u, .95
        if t < e4:  # martelo: gancho na mao do Tufo, corpo para fora
            g, dx, dy = giro(t)
            z = .5 * (1 + .22 * dy / .45)
            R = 320 + 1118 * z
            return 190 + R * dx, -330 + R * dy, math.degrees(math.atan2(dy, dx)) - 90, z
        u = sai(t, e4, e4 + .42)
        return 1000 - 330 * u, -330 + 330 * u, -90 - 270 * u, .5 - .1 * u

    def giro(t):
        g = -800 + 800 * prende((t - e3) / (e4 - e3)) ** 1.5
        return g, cos(math.radians(g)), .45 * sin(math.radians(g))

    def g18(T):
        t = T.t
        cama(T, lambda c: sorr_c(c, t), dorme=0, luz=1, z=300, x=-240)
        x, y, g, s = pos_d(t)
        roda_ = e3 < t < e4
        if t < e4 + .42 and not (roda_ and giro(t)[2] > 0):
            with T.plano(80 if t < e4 else 80 + 280 * suave(t, e4, e4 + .4)) as c:
                m = ((-300, -420 + 120 * sin(t * 9)), (330, -480 + 120 * sin(t * 9 + 2))) if t > e1 else ((-260, -640), (330, -560))
                dono(c, x, y, s, t, m, .7 if t > e0 + .5 else .2, (-.8, -.3), g, tonto=t > e2)
        with T.plano() as c:
            halo(c, chave(t, (a3, -200), (e5, 200)), -330, 900, OURO, .42 * suave(t, e0, e0 + .6))
            for d, o in ((.07, .18), (.035, .35)):
                if t > e1 - .5:
                    with camada(c, a=o):
                        tu18(c, t - d)
            tu18(c, t, **(dict(mrx=138 * giro(t)[1], mry=138 * giro(t)[2], lean=-8 * giro(t)[1]) if roda_ else {}))
            if roda_ and giro(t)[2] > 0:
                dono(c, x, y, s, t, ((-300, -420), (330, -480)), .7, (-.8, -.3), g, tonto=1)
            for i in range(24):
                u = (t * .9 + acaso(i)) % 1
                halo(c, -100 + (acaso(i, 2) - .5) * 1300, -1100 * u, 24, OURO, .8 * (1 - u) * suave(t, e0, e0 + .5))
    sl = A(LIA12, [(a3, dict(smile=1, brow=.8, mrx=70, mry=-130, mlx=-70, mly=-130, gx=.8, gy=-.3, open=.6))])
    sorr_c = lambda c, t: sl(c, t, x=-150, y=-150 - 16 * abs(sin(t * 8)))

    def x18(T):
        t = T.t
        with T.plano(-30) as c:
            onda(c, -200, 0, t, e0, 1100, OURO, .6)
            onda(c, -200, 0, t, e0 + .2, 900, "FFFFFF", .6)
            fumaca(c, -200, 0, t, e0, 14, 110, "CDBFF2", "8E78CE", 1.0, 1, 60, 1.5)
            for q, a, b, r, sem in ((e1, 250, -640, 520, 1), (e2, 330, -480, 560, 2), (e4 + .4, 560, -420, 480, 4), (e5, 480, -480, 680, 5)):
                estouro(c, a, b, t, q, r, "FFFFFF", OURO, .3, sem)
                faiscas(c, a, b, t, q, 30, OURO, .7, 1200, sem, 12)
                fumaca(c, a, b, t, q + .05, 11, 90, "CDBFF2", "8E78CE", 1.0, sem)
            rastro(c, 60, -520, 430, 110, 110 - 170 * sai(t, e1 - .1, e1 + .02), "FFFFFF", OURO, 130, 1 - suave(t, e1, e1 + .2))
            if e3 < t < e4:
                g = giro(t)[0]
                with em(c, 190, -330, 1, 0, 1, .45):
                    rastro(c, 0, 0, 900, g - 110, g - 8, "FFFFFF", OURO, 150, .8)
        for q, s, h in ((e0 + .15, "FOOOM!", OURO), (e1, "POF!", "FFFFFF"), (e2, "PAF!", "FFFFFF"), (e5, "BLAM!", OURO)):
            titulo(T.c, [s], 520, 620, t, q, 240, h, -6, dura=.55)
    ab18 = lambda t: 1 if t < e5 else 1 - sai(t, e5, e5 + .07)
    N.append(Cena(a3, lambda T: quarto(T, ab18(T.t), 0), g18, [(a3, dict(x=-190, y=-140, zoom=2.2, rol=-4, hor=120)), (e0 + .75, dict(x=50, y=-470, zoom=.78, rol=3, hor=200)), (e1, dict(x=130, y=-520, zoom=.92, rol=-6, hor=150)), (e1 + .3, dict(x=170, y=-540, zoom=.82, rol=-2, hor=160)),
        (e1 + .42, dict(x=160, y=-470, zoom=.85, rol=8, hor=170, corta=1)), (e2, dict(x=190, y=-470, zoom=1.12, rol=-4, hor=150)), (e2 + .3, dict(x=200, y=-480, zoom=.95, rol=0, hor=160)),
        (e3, dict(x=150, y=-400, zoom=.56, rol=-8, hor=150, corta=1)), (e4, dict(x=190, y=-400, zoom=.64, rol=7, hor=150)), (e4 + .3, dict(x=330, y=-430, zoom=.76, rol=2, hor=160)),
        (e4 + .42, dict(x=260, y=-470, zoom=.85, rol=-6, hor=170, corta=1)), (e5, dict(x=370, y=-470, zoom=1.15, rol=3, hor=150)), (z3, dict(x=280, y=-430, zoom=.95, rol=0, hor=170))], x18, [(e0, 24), (e1, 56), (e2, 60), (e4, 40), (e5, 80)], [(e1, OURO, .08), (e2, "FFFFFF", .08), (e5, OURO, .11)], corte="flash"))

    # 16 o armario nunca mais abriu
    tcs, tfi, tat = S("A Lia cresceu"), S("E eu fiquei"), S("Ate ontem")
    ab_ = A(LIA12, [(z3, dict(x=210, dir=1, blink=1, smile=1, brow=.7, mrx=110, mry=-10, mlx=90, mly=10, lean=8))])
    tu19 = A(TUFO, [(z3, dict(x=390, dir=-1, esc=1.5, smile=1, blink=1, brow=.5, mrx=130, mry=-10, mlx=100, mly=30))])

    def g19(T):
        with T.plano() as c:
            halo(c, 340, -230, 620, OURO, .4)
            tu19(c, T.t, blink=1)
            ab_(c, T.t, blink=1)
    N.append(Cena(z3, lambda T: quarto(T, 0, 0, meia=1), g19, [(z3, dict(x=430, y=-420, zoom=1.5, rol=-2, hor=100)), (S("mais abriu"), dict(x=290, y=-300, zoom=1.2, rol=2, hor=150)), (tcs, dict(x=290, y=-290, zoom=1.3, rol=-1, hor=150))]))

    # 17 cresceu, casou, mudou
    MAR = dict(pele="8A5636", pele2="5E3622", roupa="2E3A5A", roupa2="1C2440", calca="2E3A5A", calca2="1C2440", sapato="1B1026", pelo="22141E", cabeca=cab_menino, rosa="C9604A")
    NOIVA = {**LIAG, "roupa": "FFFFFF", "roupa2": "C9CBE6", "calca": "FFFFFF", "saia": "FFFFFF", "peito": None}

    def f20(T):
        T.ceu(("4A3A6A", "6A5488"))
        with T.plano(300) as c:
            for i in range(-12, 13):
                c.drawRect(skia.Rect.MakeXYWH(i * 200, -2000, 96, 3000), cheio("FFFFFF", .05))
        with T.plano() as c:
            for i, (q, x, y, g) in enumerate(((tcs, -270, -300, -5), (S("casou"), 30, 60, 4), (S("mudou"), 300, -330, 6))):
                k = pulo(T.t, q - .05, .22)
                if k <= 0:
                    continue
                with em(c, x, y, max(.05, k), g):
                    forma(c, caixa(-170, -210, 170, 220, 8), "F4F0E6", 11, "C9BFD6")
                    r = skia.Rect.MakeLTRB(-144, -184, 144, 130)
                    c.drawRect(r, cheio(("7CC4F0", "F6B8C8", "A8D8A0")[i]))
                    c.save()
                    c.clipRect(r, skia.ClipOp.kIntersect, True)
                    if i == 0:
                        boneco(c, {**LIAG, "roupa": "3E5FA0", "roupa2": "28407A", "peito": None}, {**P0, "y": 330, "smile": 1, "brow": .5, "mrx": 60, "mry": -150}, T.t)
                        forma(c, poli([(-20, -186), (90, -156), (20, -120), (-96, -146)]), "2A2A3E", 8)
                    elif i == 1:
                        boneco(c, MAR, {**P0, "x": 76, "y": 300, "dir": -1, "smile": 1, "esc": .86}, T.t)
                        boneco(c, NOIVA, {**P0, "x": -66, "y": 310, "smile": 1, "blink": 1, "esc": .86}, T.t)
                    else:
                        forma(c, caixa(-120, -90, 60, 90, 6), "E8606A", 10, "A83A4C")
                        forma(c, curva([(60, -30, 1), (110, -30), (134, 30), (134, 90, 1), (60, 90, 1)]), "E8606A", 10)
                        for xx in (-70, 90):
                            c.drawCircle(xx, 94, 28, cheio(INK))
                            c.drawCircle(xx, 94, 11, cheio("F4F0E6"))
                    c.restore()
                    c.drawRect(r, risco(INK, 8))
    N.append(Cena(tcs, f20, lambda T: None, [(tcs, dict(x=-200, y=-270, zoom=1.35, rol=-3, hor=40)), (S("casou"), dict(x=0, y=-60, zoom=1.15, rol=3, hor=40)), (tfi, dict(x=10, y=-130, zoom=.95, rol=-1, hor=60))], corte="flash"))

    # 18 cama vazia
    tu21 = A(TUFO, [(tfi, dict(x=40, esc=.4, hip=14, brow=.7, smile=-.3, gx=.5, gy=0, mrx=60, mry=140, mly=140)), (S("cama vazia"), dict(gy=.7, blink=.3, smile=-.8, esc=.34), .6)])

    def g21(T):
        cama(T, None, vazio=1, luz=0, debaixo=lambda c: (halo(c, 40, -70, 220, "8FB0FF", .25), tu21(c, T.t)))
        with T.plano(100) as c:
            for i in range(12):
                u = (T.t * .06 + acaso(i)) % 1
                c.drawCircle(-600 + 1100 * acaso(i, 3) + 30 * sin(T.t + i), -900 * u, 5, cheio("DDE4FF", .5))
    N.append(Cena(tfi, lambda T: quarto(T, 0, 0, meia=1, luz=0, vazio=1), g21, [(tfi, dict(x=-120, y=-360, zoom=.95, rol=2, hor=150)), (S("cama vazia"), dict(x=-130, y=-150, zoom=1.8, rol=-1, hor=100)), (tat, dict(x=-125, y=-110, zoom=2.7, rol=1, hor=70))]))

    # 19 ate ontem
    tvz, tm2, tre = S("Ouvi uma"), S("Mae tem um", tat), S("E a Lia respondeu")
    tu22 = A(TUFO, [(tat, dict(x=40, esc=.34, hip=14, brow=.5, blink=.6, gx=0, smile=-.3)), (tvz, dict(blink=0, olho=1.4, brow=1, gy=-.8, open=.2), .12), (tm2 + 9, dict())])
    N.append(Cena(tat, lambda T: quarto(T, 0, meia=1, tema=1), lambda T: cama(T, None, coberta="7CC4B0", debaixo=lambda c: (halo(c, 40, -70, 260, "FFB04A", .35 * suave(T.t, tvz, tvz + .4)), tu22(c, T.t))), [(tat, dict(x=-125, y=-100, zoom=3.0, rol=-2, hor=70)), (tm2, dict(x=-125, y=-90, zoom=3.7, rol=2, hor=60))]))
    f22 = A(FILHA, [(tm2, dict(brow=1, olho=1.4, gx=.4, gy=.8, smile=-1, mrx=70, mry=60, mlx=-70, mly=-120, lean=8))], fala=[(tm2, tre - .1)])
    N.append(Cena(tm2, lambda T: quarto(T, 0, meia=1, tema=1), lambda T: cama(T, lambda c: f22(c, T.t, V.boca, x=-60, y=-322 - 22 * abs(sin(T.t * 9))), coberta="7CC4B0", debaixo=lambda c: tu22(c, T.t, blink=0)), [(tm2, dict(x=-200, y=-430, zoom=1.2, rol=3, hor=130)), (tre, dict(x=-200, y=-420, zoom=1.45, rol=-3, hor=120))], None, [(tm2, 14)], corte="flash"))

    # 20 a Lia na cozinha
    tsf, tdx = S("Eu sei filha"), S("Deixa um")
    pote = {**LIAG, "mao_dir": lambda c, t, p: None}
    l23 = A(LIAG, [(tre, dict(x=-60, smile=.3, brow=.3, gx=.5, mrx=80, mry=20)), (tsf, dict(smile=1, brow=.8, gx=-.4, gy=-.4), .25), (tdx, dict(mrx=100, mry=-70, gx=.5, gy=0), .2)], fala=[(tsf, V.dur)])

    def f23(T):
        T.ceu(("F2C98A", "F2C98A"))
        with T.plano(400) as c:
            c.drawRect(skia.Rect.MakeLTRB(-2000, -2200, 2000, 20), cheio("F7D9A0"))
            for i in range(-12, 13):
                for j in range(6):
                    c.drawRect(skia.Rect.MakeXYWH(i * 150, -760 + j * 130, 142, 122), cheio("FFEFC9" if (i + j) % 2 else "FBE3B4"))
            forma(c, caixa(-700, -1240, 520, -900, 10), "6FB0A0", 11, "4A8276")
            for i in range(4):
                forma(c, caixa(-670 + i * 298, -1210, -396 + i * 298, -930, 8), "86C7B6", 9)
            forma(c, caixa(-900, -400, 900, 20), "6FB0A0", 11, "4A8276")
            forma(c, caixa(-940, -440, 940, -390, 6), "F4F0E6", 11)
            forma(c, caixa(430, -1000, 760, 20, 20), "E8705A", 11, "A8443E")
        T.chao("C98F68", "8E5A44", INK, a=.3)

    def g23(T):
        with T.plano() as c:
            l23(c, T.t, V.boca)
            forma(c, caixa(-420, -190, 560, 30, 10), "B9764A", 11, "7E4A34")
            with em(c, 210, -196):
                forma(c, caixa(-74, -150, 74, 4, 26), "CFE9FF", 10, "9CC4E6")
                for i, (a, b) in enumerate(((-30, -36), (30, -40), (0, -84), (-34, -96), (36, -100))):
                    biscoito(c, a, b, .66, 0, i * 40)
                forma(c, caixa(-84, -184, 84, -146, 10), "E8505B", 10)
            if T.t > tdx:
                p = l23.pose(T.t)
                biscoito(c, -60 + 40 + 104, -230 - 78, .9)
    N.append(Cena(tre, f23, g23, [(tre, dict(x=20, y=-300, zoom=1.35, rol=-3, hor=140)), (tsf, dict(x=0, y=-340, zoom=1.8, rol=2, hor=110)), (tdx + .5, dict(x=10, y=-330, zoom=1.9, rol=-1, hor=110))], corte="chicote"))

    # 21 o biscoito chega
    tfm = S("biscoito pra")
    tu24 = A(TUFO, [(tfm, dict(x=70, esc=.4, dir=-1, hip=14, brow=1, olho=1.35, gx=.5, gy=.5, open=.2, mrx=60, mry=140, mly=140)), (tfm + .7, dict(esc=.62, blink=1, smile=1, open=0, brow=.6, mrx=30, mry=60, mlx=20, mly=120), .3)])

    def g24(T):
        k = sai(T.t, tfm - .1, tfm + .6)
        ab = suave(T.t, tfm + .65, tfm + .9)
        cama(T, None, coberta="7CC4B0", debaixo=lambda c: (halo(c, 0, -100, 380, "FFB04A", .3 + .3 * ab), halo(c, 70, -100, 300, OURO, .6 * ab), biscoito(c, chave(T.t, (tfm - .1, -330), (tfm + .6, -70), (tfm + .9, -34)), -44 - 14 * ab, .85, 0, 500 * k), tu24(c, T.t)))
        with T.plano(130) as c:
            for i in range(12):
                u = (T.t * .8 + acaso(i)) % 1
                halo(c, -100 + (acaso(i, 2) - .5) * 420, -200 * u, 18, OURO, .9 * ab * (1 - u))
    N.append(Cena(tfm, lambda T: quarto(T, 0, meia=1, tema=1), g24, [(tfm, dict(x=-170, y=-105, zoom=2.6, rol=2, hor=70)), (V.dur, dict(x=-110, y=-110, zoom=3.5, rol=-1, hor=60))]))

    global SONS, LUTAS
    SONS = [(tnq - .3, "vento", .3), (tpl, "pop", .35), (tpl + .35, "gongo", .2), (ttu, "soco", .35), (S("mora no"), "rangido", .4), (S("tres e"), "sino", .35), (S("tres e") + .35, "sino", .3), (tpr, "rangido", .5), (tpr + .5, "sopro", .35), (ttr + .3, "racha", .3),
            (h1 - .15, "vento", .4), (h1, "soco", .6), (h1, "soco_grande", .35), (h2 - .5, "vento", .4), (h2, "rasga", .3), (h2, "boing", .3), (h3 - .2, "vento", .45), (h3, "porta", .6), (h3, "soco_grande", .7), (tme, "multidao", .12), (S("Seis anos"), "brilho", .2), (tdb, "passos", .15), (tmv + .4, "brilho", .3), (tcr + .05, "pop", .25), (tcr + .35, "pop", .25), (tcr + .65, "pop", .25),
            (em_ + .12, "soco", .4), (S("chinelo"), "boing", .2), (tab, "porta", .6), (tab, "soco_grande", .5), (tsa + .5, "passo_gigante", .55), (tsa + 1.0, "passo_gigante", .65), (S("Dono do"), "rugido", .4), (S("assim mesmo"), "pop", .2),
            (b1, "metal", .2), (b2 - .1, "vento", .4), (b2, "soco", .6), (b3 - .15, "vento", .45), (b3, "soco_grande", .75), (b3 + .02, "racha", .35), (b4 - .1, "vento", .4), (b4, "soco_grande", .65), (z2 - .05, "metal", .3), (z2, "racha", .5), (S("mao no"), "coracao", .5), (tol + .3, "coracao", .5), (tpm + .3, "brilho", .25), (tsb + .4, "brilho", .35),
            (e0, "sopro", .5), (e0 + .15, "passo_gigante", .8), (e0 + .1, "rugido", .35), (e1 - .1, "vento", .5), (e1, "soco_grande", .8), (e2 - .1, "vento", .5), (e2, "soco_grande", .85), (e3, "vento", .4), (e3 + .35, "vento", .45), (e3 + .65, "vento", .5), (e4, "vento", .5), (e4 + .4, "soco", .6), (e5 - .1, "vento", .5), (e5, "porta", .7), (e5, "soco_grande", .95), (e5 + .05, "gongo", .3),
            (tcs, "pop", .25), (S("casou"), "pop", .25), (S("mudou"), "pop", .25), (tvz, "brilho", .2), (tm2, "multidao", .1), (tfm, "passos", .15), (tfm + .75, "brilho", .4)]
    LUTAS = [(a1, z1), (a2, z2), (a3, z3)]
    return N


def fumaca_(T, x, y, a, n):
    with T.plano(200) as c:
        fumaca(c, x, y, T.t, a, n, 100, "8E84B8", "4A4280", 1.1, 3)


def _so(T, ator):
    with T.plano() as c:
        ator(c, T.t)


def gente_tufo(T, ator, F=None):
    cama(T, dormindo(F or MENINO), coberta="4FA7C9", dorme=1)
    _so(T, ator)


sons = lambda V: SONS
lutas = lambda V: LUTAS
