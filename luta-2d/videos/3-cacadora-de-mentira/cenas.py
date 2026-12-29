"""A cacadora de mentira. Noite verde-azulada, cidade de predinhos, frigideira que acende em rosa quando a verdade bate."""
from filme import *

CLIMA = "terno"
ROSA = "FF5C9A"
AGUA = "7CF0D8"


# ---------- elenco ----------
def cab_zu(c, F, p, t):
    forma(c, oval(-58, -88, 46, 42), F["cab"], 8, F["cab2"])
    rosto(c, F, p, t)
    fx = 20 + p["gx"] * 5
    for l in (-1, 1):  # rugas
        c.drawPath(curva([(fx + l * 62, 22), (fx + l * 68, 34), (fx + l * 60, 44)], False), risco("8A4E3A", 5))
    forma(c, curva([(-94, 16, 1), (-100, -50), (-50, -108), (34, -110), (94, -38, 1), (50, -66), (10, -60), (-40, -54), (-66, -20), (-70, 22, 1)]), F["cab"], 8, F["cab2"])
    for i in range(3):
        c.drawPath(curva([(-60 + i * 40, -62), (-46 + i * 38, -92), (-16 + i * 34, -100)], False), risco(F["cab2"], 6))
    for l in (-1, 1):  # oculos
        c.drawCircle(fx + l * 33, -6, 35, cheio("CFFFF4", .16))
        c.drawCircle(fx + l * 33, -6, 35, risco(INK, 15))
        c.drawCircle(fx + l * 33, -6, 35, risco("E8383F", 7))
    c.drawLine(fx - 4, -10, fx + 4, -10, risco(INK, 10))
    for l in (-1,):
        c.drawCircle(-74, 46, 9, cheio("FFD23F"))
        c.drawCircle(-74, 46, 9, risco(INK, 5))


def peito_zu(c, t, p):
    forma(c, curva([(-34, -96, 1), (44, -96, 1), (62, 40, 1), (-50, 40, 1)]), "FFF4DC", 7, "D6C3B0")
    for i in range(3):
        for j in range(3):
            c.drawCircle(-22 + i * 28, -70 + j * 34, 5, cheio(ROSA))


def frigideira(c, t, p):
    a = p.get("aceso", 0)
    if a > 0:
        halo(c, 150, 0, 260 + 20 * sin(t * 20), ROSA, .75 * a)
    c.drawLine(0, 0, 90, 0, risco(INK, 30))
    c.drawLine(0, 0, 90, 0, risco("7A4A30", 16))
    q = oval(156, 0, 74, 74)
    forma(c, q, mistura("4A4A5E", ROSA, .85 * a), 9, mistura("2E2E40", "C22A6A", .85 * a), (-18, -8))
    c.drawCircle(156, 0, 52, cheio(mistura("5E5E76", "FFB0D0", .9 * a)))
    c.drawCircle(156, 0, 52, risco(mistura("33334A", "FFFFFF", .6 * a), 6))


ZU = dict(pele="B9785A", pele2="8A5040", roupa="6C5BB5", roupa2="46398A", calca="B9785A", calca2="8A5040", saia="6C5BB5", sapato="E8383F", cab="E9E6F2", cab2="B4AECB", cabeca=cab_zu, peito=peito_zu, mao_dir=frigideira, rosa="E0664A", pelo="B4AECB", alto=.9, largo=1.05, iris="4A2C1A")


def cab_davi(c, F, p, t):
    rosto(c, F, p, t)
    for x, y, r in ((-70, -56, 34), (-46, -92, 36), (0, -104, 38), (46, -92, 34), (78, -56, 24)):
        c.drawCircle(x, y, r + 5, cheio(INK))
    for x, y, r in ((-70, -56, 34), (-46, -92, 36), (0, -104, 38), (46, -92, 34), (78, -56, 24)):
        c.drawCircle(x, y, r, cheio(F["cab"]))
        c.drawPath(curva([(x - r * .5, y), (x - r * .2, y - r * .5), (x + r * .4, y - r * .4)], False), risco(F["cab2"], 6))


def peito_davi(c, t, p):
    for i in range(4):
        c.drawRect(skia.Rect.MakeLTRB(-120, -130 + i * 44, 120, -110 + i * 44), cheio("3E8E8A"))


DAVI = dict(pele="A86A4A", pele2="7A4636", roupa="BFF0E0", roupa2="86C4B8", calca="BFF0E0", calca2="86C4B8", sapato="E98A7A", cab="3A2430", cab2="6A4656", cabeca=cab_davi, peito=peito_davi, rosa="E0664A", alto=.72, raio=88, iris="4A2C1A", wbraco=28, wperna=34)


def cab_simples(cab, bigode=None, gravata=None):
    def f(c, F, p, t):
        rosto(c, F, p, t)
        fx = 20 + p["gx"] * 5
        forma(c, curva([(-92, 0, 1), (-96, -60), (-40, -104), (40, -102), (90, -44, 1), (30, -62), (-50, -46), (-68, 6, 1)]), cab, 8)
        if bigode:
            forma(c, curva([(fx - 46, 44, 1), (fx, 22), (fx + 46, 44, 1), (fx, 52)]), bigode, 7)
    return f


def gente_(pele, roupa, calca, cab, **k):
    return {**dict(pele=pele, pele2=mistura(pele, INK, .3), roupa=roupa, roupa2=mistura(roupa, INK, .35), calca=calca, calca2=mistura(calca, INK, .3), sapato="2A1A2A", cabeca=cab_simples(cab, k.pop("bigode", None)), pelo=cab), **k}


ATRASADO = gente_("E2AC82", "F2B544", "3E5FA0", "5A3420", mao_dir=lambda c, t, p: forma(c, caixa(-4, -16, 34, 50, 6), "2A2A3E", 7))
PRESENTEADA = gente_("8A5636", "4C9A5A", "5A3A6A", "2A1A22")
POLITICO = gente_("F0C09A", "2E4A7A", "2E4A7A", "8A8590", mao_dir=lambda c, t, p: (c.drawLine(0, -10, 40, 0, risco(INK, 22)), forma(c, oval(48, 0, 18), "5E5E76", 7)), peito=lambda c, t, p: c.drawPath(poli([(-8, -140), (14, -140), (18, -40), (2, -20), (-12, -40)]), cheio("E8383F")))
BAR = gente_("C98F68", "D9502E", "3B2B52", "3A2030", bigode="3A2030")
MOCO = gente_("5E3A26", "E98A7A", "28497A", "1B1026")


# ---------- os bichos ----------
def bichinho(c, x, y, s, t, h="8FE3C4", olhos=1, pernas=4, dente=1, ang=0, sq=1.0, bravo=0.0, chifre=0):
    """Mentira pequena ou media: bolha peluda de pernas finas."""
    h2 = mistura(h, INK, .35)
    with em(c, x, y, s, ang, 1 / math.sqrt(sq), sq):
        for i in range(pernas):
            xx = -60 + 120 * i / max(1, pernas - 1)
            b = 16 * sin(t * 18 + i * 2)
            q = curva([(xx * .7, -60), (xx * 1.3 + b * .4, -34), (xx * 1.1 + b, 0)], False)
            c.drawPath(q, risco(INK, 24))
            c.drawPath(q, risco(h2, 11))
        n = 18
        pts = []
        for i in range(n):
            g = 2 * pi * i / n
            r = 1 + (.11 if i % 2 else -.03) + .02 * sin(t * 9 + i)
            pts.append((92 * cos(g) * r, -112 + 84 * sin(g) * r, 1) if i % 2 else (92 * cos(g) * r, -112 + 84 * sin(g) * r))
        if chifre:
            for l in (-1, 1):
                forma(c, curva([(l * 40, -170, 1), (l * 72, -226), (l * 60, -262, 1), (l * 92, -210), (l * 78, -150, 1)]), "FFF4DC", 8)
        forma(c, curva(pts), h, 9, h2, (-24, -14))
        for i in range(olhos):
            xx = (i - (olhos - 1) / 2) * 52 + 10
            r = 25 if olhos > 1 else 36
            c.drawCircle(xx, -132, r, cheio("FFFFFF"))
            c.drawCircle(xx, -132, r, risco(INK, 7))
            c.drawCircle(xx + 5, -130, r * .42, cheio(INK))
            if bravo:
                c.drawPath(poli([(xx - r - 6, -132 - r - 8), (xx + r + 6, -132 - r - 8), (xx + r + 4, -132 - r * .2), (xx - r - 4, -132 - r * .7)]), cheio(h))
                c.drawLine(xx - r, -132 - r * .7, xx + r, -132 - r * .25, risco(INK, 7))
        q = curva([(-44, -88, 1), (6, -80), (58, -90, 1), (40, -52), (6, -44), (-28, -52)])
        c.drawPath(q, cheio("5A1226"))
        if dente:
            for k in range(4):
                c.drawPath(poli([(-34 + k * 24, -86), (-14 + k * 24, -85), (-24 + k * 24, -62)]), cheio("FFFFFF"))
        c.drawPath(q, risco(INK, 7))


def gato3(c, x, y, s, t):
    with em(c, x, y, s):
        q = curva([(-90, -60), (-150, -110), (-130 + 20 * sin(t * 4), -190)], False)
        c.drawPath(q, risco(INK, 40))
        c.drawPath(q, risco("E98AC0", 26))
        for xx in (-60, -20, 40, 74):
            c.drawLine(xx, -50, xx, -6, risco(INK, 38))
            c.drawLine(xx, -50, xx, -8, risco("E98AC0", 24))
        forma(c, curva([(-100, -70), (-60, -140), (50, -140), (100, -80), (70, -30), (-70, -30)]), "E98AC0", 9, "A8558A")
        with em(c, 90, -170 + 4 * sin(t * 5)):
            forma(c, curva([(-74, -20, 1), (-70, -100, 1), (-26, -64), (26, -64), (70, -100, 1), (74, -20, 1), (50, 46), (0, 58), (-50, 46)]), "E98AC0", 9, "A8558A")
            for a, b in ((-34, -8), (34, -8), (0, -40)):
                k = 1 if sin(t * 2 + a) > -.92 else .1
                c.drawPath(oval(a, b, 20, 22 * k), cheio("FFF6A8"))
                c.drawPath(oval(a, b, 20, 22 * k), risco(INK, 6))
                c.drawPath(oval(a, b, 5, 16 * k), cheio(INK))
            c.drawPath(curva([(-16, 26), (-6, 34), (0, 26), (6, 34), (16, 26)], False), risco(INK, 6))


def gigante(c, x, y, s, t, boca_=.2, triste=0.0, some=0.0, olhar=(0, 0), bracos=((-620, -260), (620, -260)), ferido=0.0):
    """A mentira de oito anos: montanha felpuda com malinhas de viagem penduradas."""
    h, h2 = mistura("EF7B5E", "F3B7A6", triste * .7), mistura("A83E4C", "B87484", triste * .7)
    with em(c, x, y, s):
        with camada(c, a=1 - some):
            for l, (bx, by) in zip((-1, 1), bracos):
                q = curva([(l * 330, -760), (l * 560, -620), (bx, by)], False)
                c.drawPath(q, risco(INK, 176))
                c.drawPath(q, risco(h2, 156))
                forma(c, oval(bx, by, 118, 104), h, 14, h2, (-30, -20))
                for k in range(3):
                    forma(c, curva([(bx - 70 + k * 58, by + 70, 1), (bx - 50 + k * 58, by + 140, 1), (bx - 24 + k * 58, by + 74, 1)]), "FFF4DC", 10)
            for l in (-1, 1):
                forma(c, curva([(l * 260, -1190, 1), (l * 470, -1260), (l * 640, -1080 + 18 * sin(t * 3)), (l * 600, -880 + 26 * sin(t * 3)), (l * 500, -960), (l * 380, -1000, 1)]), h2, 14)
            n = 34
            pts = []
            for i in range(n):
                g = 2 * pi * i / n - pi / 2
                r = 1 + (.07 if i % 2 else -.02) + .008 * sin(t * 4 + i)
                w = 470 + 90 * max(0, sin(g))
                pts.append((w * cos(g) * r, -640 + 640 * sin(g) * r, 1) if i % 2 else (w * cos(g) * r, -640 + 640 * sin(g) * r))
            q = curva(pts)
            forma(c, q, h, 16, h2, (-90, -50))
            with em(c, 40, -1235, 1, 7 + 2 * sin(t * 2)):  # chapeu de viajante
                forma(c, curva([(-190, 0, 1), (-170, -190), (-60, -215), (0, -180), (60, -215), (170, -190), (190, 0, 1)]), "8A5A3A", 14, "5A3628", (-40, 0))
                forma(c, poli([(-188, -62), (188, -62), (192, 0), (-192, 0)]), "FFD23F", 11)
                forma(c, oval(0, 12, 330, 48), "8A5A3A", 14, "5A3628", (0, -12))
            c.drawPath(curva([(-250, -330), (0, -420), (250, -330), (230, -90), (0, -30), (-230, -90)]), cheio(mistura(h, "FFFFFF", .3)))
            for i in range(9):  # tufos
                xx, yy = -340 + (i * 157) % 680, -1000 + (i * 211) % 760
                c.drawPath(curva([(xx - 34, yy), (xx - 10, yy + 34, 1), (xx + 6, yy), (xx + 26, yy + 32, 1), (xx + 44, yy - 4)], False), risco(h2, 13))
            for i, (a, b, h3) in enumerate(((-330, -420, "E8383F"), (300, -520, "F2B544"), (-200, -170, "6C5BB5"), (250, -210, "E98A7A"))):  # malas
                with em(c, a, b, 1.25, 10 * sin(t * 1.6 + i)):
                    c.drawPath(curva([(-22, -40), (-18, -70), (18, -70), (22, -40)], False), risco(INK, 13))
                    forma(c, caixa(-62, -42, 62, 46, 12), h3, 10, mistura(h3, INK, .35))
                    c.drawLine(-28, -40, -28, 44, risco(INK, 7))
                    c.drawLine(28, -40, 28, 44, risco(INK, 7))
            for l in (-1, 1):
                a, b = l * 160, -930
                o = oval(a, b, 112, 122 * (1 - .25 * triste))
                c.drawPath(o, cheio("FFFFFF"))
                c.save()
                c.clipPath(o, skia.ClipOp.kIntersect, True)
                c.drawCircle(a + olhar[0] * 50, b + olhar[1] * 50, 56, cheio(ROSA if triste < .4 else "3A5F9A"))
                c.drawCircle(a + olhar[0] * 50, b + olhar[1] * 50, 30, cheio(INK))
                c.drawCircle(a + olhar[0] * 50 - 18, b + olhar[1] * 50 - 20, 15, cheio("FFFFFF"))
                if triste < .5:
                    c.drawPath(poli([(a - 140, b - 150), (a + 140, b - 150), (a + 140, b - (30 if l > 0 else 100)), (a - 140, b - (100 if l > 0 else 30))]), cheio(h))
                c.restore()
                c.drawPath(o, risco(INK, 15))
                ti = -1 if triste > .5 else 1
                c.drawLine(a - l * 100, b - 120 + 44 * ti, a + l * 100, b - 120 - 30 * ti, risco(INK, 34))
                if triste > .5:
                    for k in range(2):
                        u = (t * .6 + k * .5 + (l > 0) * .2) % 1
                        c.drawPath(curva([(a, b + 90 + 420 * u, 1), (a + 26, b + 140 + 420 * u), (a, b + 162 + 420 * u), (a - 26, b + 140 + 420 * u)]), cheio("BFF0FF", 1 - u))
            o = boca_
            if o > .05:
                w, hh = 240 + 60 * o, 60 + 360 * o
                q = curva([(-w, -700, 1), (0, -680), (w, -700, 1), (w * .75, -700 + hh * .7), (0, -690 + hh), (-w * .75, -700 + hh * .7)])
                c.drawPath(q, cheio("3A0E2A"))
                c.save()
                c.clipPath(q, skia.ClipOp.kIntersect, True)
                c.drawPath(oval(0, -690 + hh, w * .6, hh * .35), cheio("E0566A"))
                for k in range(-4, 5):
                    forma(c, poli([(k * 62 - 30, -715), (k * 62 + 30, -715), (k * 62, -715 + 60 + 40 * o)]), "FFF4DC", 9)
                c.restore()
                c.drawPath(q, risco(INK, 15))
            else:
                z = 40 if triste > .5 else -20
                c.drawPath(curva([(-110, -640 + z), (0, -640), (110, -640 + z)], False), risco(INK, 18))


# ---------- lugares ----------
PRED = ("3E7F8A", "5A6FA8", "7A5A9A", "2F6F74", "8A5F8E", "46729A")


def predio(c, x, w, h, cor_, t, sem=0, base=30, luz="FFE08A"):
    forma(c, caixa(x - w / 2, base - h, x + w / 2, base), cor_, 9, mistura(cor_, INK, .35), (-w * .24, 0))
    forma(c, caixa(x - w / 2 - 14, base - h - 24, x + w / 2 + 14, base - h + 8, 6), mistura(cor_, "FFFFFF", .2), 8)
    if sem % 3 == 0:
        c.drawLine(x, base - h - 24, x, base - h - 130, risco(INK, 9))
        c.drawCircle(x, base - h - 134, 10, cheio("E8383F"))
    elif sem % 3 == 1:
        forma(c, caixa(x - 50, base - h - 100, x + 30, base - h - 20, 8), "C9803A", 8, "8A5426")
    n, m = max(2, int(w // 90)), int((h - 140) // 110)
    for i in range(n):
        for j in range(m):
            xx, yy = x - w / 2 + w * (i + .5) / n, base - h + 80 + j * 110
            on = acaso(i * 3 + j * 11, sem) < .5
            forma(c, caixa(xx - 22, yy - 28, xx + 22, yy + 28, 5), luz if on else mistura(cor_, INK, .55), 6)


def cidade(T, xl=420, yl=-1500, mostra=True, h=1.0):
    T.ceu(("0B1E33", "12465A", "3E8E8A", "B7E0B0"), [0, .5, .85, 1])
    with T.plano(4600) as c:
        estrelas(c, 80, -4600, 4600, -5200, -900, "E6FFF4", T.t)
        lua(c, xl * 3, yl * 1.5, 420, "F4FFE0", "BFE0B8", .3)
    for i, z in enumerate((2600, 1700)):
        with T.plano(z) as c:
            for k in range(15):
                hh = 700 + 700 * acaso(k, i)
                c.drawRect(skia.Rect.MakeLTRB(-3900 + k * 520, -hh, -3900 + k * 520 + 440, 60), cheio(("1C5566", "17455A")[i]))
                for q in range(9):
                    if acaso(q, k + i) > .45:
                        c.drawRect(skia.Rect.MakeXYWH(-3860 + k * 520 + (q % 3) * 130, -hh + 80 + (q // 3) * 170, 50, 60), cheio("E8E08A", .55))
    T.chao("2A5F6A", "173A4A", "0B1E33", a=.4)
    if mostra:
        with T.plano(900) as c:
            for k in range(13):
                predio(c, -2300 + k * 380, 320, (560 + 420 * acaso(k, 4)) * h, PRED[k % 6], T.t, k)


def casinha(c, x, y, s, t, porta=0.0, luz=1):
    """A casa da Zuleide. porta: 0 fechada, 1 aberta."""
    with em(c, x, y, s):
        forma(c, caixa(-330, -420, 330, 20), "F4E3B8", 11, "C2A67E", (-80, 0))
        forma(c, poli([(-400, -400), (-230, -640), (230, -640), (400, -400)]), "3F7FA8", 11, "28506E", (-80, 0))
        forma(c, caixa(-80, -270, 80, 20, 8), "FFE08A" if porta > .1 else "4FA59A", 10)
        if 0 < porta:
            w = 160 * (1 - porta * .8)
            forma(c, poli([(-80, -270), (-80 - (160 - w) * .5, -300), (-80 - (160 - w) * .5, 40), (-80, 20)]), "4FA59A", 9)
        else:
            c.drawCircle(50, -120, 11, cheio("FFD23F"))
        for l in (-1, 1):
            forma(c, caixa(l * 210 - 62, -290, l * 210 + 62, -150, 6), "FFE08A" if luz else "2A3F5A", 9)
            c.drawLine(l * 210, -290, l * 210, -150, risco(INK, 7))
            forma(c, caixa(l * 210 - 74, -146, l * 210 + 74, -118, 4), "C9803A", 8)
            for q in range(4):
                c.drawCircle(l * 210 - 48 + q * 32, -156, 14, cheio((ROSA, "FFD23F")[q % 2]))


def sala(T, luz=1.0, porta_=False):
    a, b = mistura("1E3A4A", "F2C98A", luz), mistura("2A4A5A", "E0A070", luz)
    T.ceu((b, a))
    with T.plano(400) as c:
        c.drawRect(skia.Rect.MakeLTRB(-2000, -2200, 2000, 20), cheio(a))
        for i in range(-10, 11):
            for j in range(12):
                c.drawCircle(i * 190 + (j % 2) * 95, -2000 + j * 170, 14, cheio(b))
        c.drawRect(skia.Rect.MakeLTRB(-2000, -100, 2000, 20), cheio(mistura("16303E", "A8603E", luz)))
        forma(c, caixa(300, -900, 620, -560, 8), "7A4A30", 11)
        c.drawRect(skia.Rect.MakeLTRB(326, -874, 594, -586), cheio("8FD3E0"))
        c.save()
        c.clipRect(skia.Rect.MakeLTRB(326, -874, 594, -586))
        with em(c, 455, -440, .78):
            boneco(c, PAI, {**P0, "smile": 1}, 0)
        c.restore()
    T.chao(mistura("1E3A4A", "C9803A", luz), mistura("10242E", "8A4E2A", luz), INK, a=.35)


PAI = gente_("A86A4A", "E8383F", "28497A", "3A2430", bigode="3A2430")


def cenas(V):
    S, X, N = V.T, V.F, []
    A = lambda F, ch, **k: Ator(F, ch, **k)
    p1, p2, p3, p4, p5, p6, p7, p8, p9 = V.pausas

    # 1 a boca abre, a mentira pula
    tv = S("vira bicho")
    fala = A(ATRASADO, [(0, dict(x=-170, brow=.2, smile=.6, mrx=50, mry=-60, gx=.5)), (tv - .1, dict(brow=1, olho=1.35, open=.9, lean=-12, mrx=80, mry=0), .12)], fala=[(0, tv)])

    def g1(T):
        with T.plano() as c:
            fala(c, T.t, V.boca)
            u = sai(T.t, tv - .12, tv + .5)
            if u > 0:
                x, y = -110 + 330 * u, -330 - 260 * sin(u * pi) + 330 * u
                bichinho(c, x, y, .2 + 1.35 * u, T.t, bravo=1, olhos=1, chifre=1, ang=360 * (u - 1))
                fumaca(c, -90, -330, T.t, tv - .1, 7, 44, "BFF7E6", "6FC9B4", .8)
    N.append(Cena(0, cidade, g1, [(0, dict(x=-130, y=-350, zoom=1.9, rol=-5, hor=100)), (tv - .1, dict(x=-130, y=-360, zoom=2.2, rol=2, hor=80)), (tv + .5, dict(x=40, y=-280, zoom=1.35, rol=4, hor=180)), (S("E ele nasce"), dict(x=60, y=-270, zoom=1.5, rol=-2, hor=170))],
                  lambda T: titulo(T.c, ["VIRA BICHO!"], 540, 1400, T.t, tv, 230, AGUA, dura=.9), [(tv, 34)], [(tv - .03, AGUA, .08)]))

    # 2 do tamanho dela
    t2, tdl = S("E ele nasce"), S("tamanho dela")

    def g2(T):
        for i, (x, z, s, h) in enumerate(((-300, 0, .5, "FFD98A"), (-60, 60, 1.0, "E98AC0"), (300, 200, 2.0, "8FE3C4"), (0, 700, 5.2, "9A8AE0"))[::-1]):
            k = pulo(T.t, t2 + .1 + (3 - i) * .33, .3)
            if k > 0:
                with T.plano(z) as c:
                    bichinho(c, x, 0, s * k, T.t + i, h, olhos=(1, 2, 3, 1)[i], bravo=1, chifre=i % 2 == 0)
    N.append(Cena(t2, cidade, g2, [(t2, dict(x=-200, y=-170, zoom=1.7, rol=3, hor=150)), (t2 + .7, dict(x=0, y=-280, zoom=1.15, rol=-3, hor=190)), (S("To chegando"), dict(x=0, y=-560, zoom=.75, rol=2, hor=240))], None, [(t2 + 1.09, 26)]))

    # 3 to chegando -> barata
    t3, tb = S("To chegando"), S("barata")
    b3 = A(ATRASADO, [(t3, dict(x=-30, y=60, blink=1, brow=.2, mrx=60, mry=-90, open=.2)), (tb, dict(blink=0, brow=1, olho=1.3, gx=.8, gy=.6, open=.6), .12)], fala=[(t3, X("chegando"))])

    def g3(T):
        with T.plano() as c:
            b3(c, T.t, V.boca, blink=1 if T.t < tb - .1 else 0)
            forma(c, caixa(-420, -110, 330, 80, 40), "6C5BB5", 10, "46398A")
            forma(c, caixa(-440, -240, -380, 90, 14), "7A4A30", 10)
            u = suave(T.t, tb - .05, tb + 1.0)
            if u > 0:
                x = 40 + 330 * u
                with em(c, x, -120 + 6 * sin(T.t * 40), 1.0, 4 * sin(T.t * 40)):
                    for i in range(3):
                        for l in (-1, 1):
                            c.drawLine(-20 + i * 24, -20, -40 + i * 34, 4 + 5 * sin(T.t * 50 + i), risco(INK, 8))
                    forma(c, oval(0, -30, 62, 30), "B0602E", 8, "7A3E1E")
                    c.drawLine(-50, -30, 30, -30, risco(INK, 5))
                    c.drawCircle(46, -40, 13, cheio("FFFFFF"))
                    c.drawCircle(49, -40, 6, cheio(INK))
                    for l in (0, 1):
                        c.drawPath(curva([(56, -46), (90, -80 - l * 20), (124, -70 - l * 34 + 6 * sin(T.t * 30))], False), risco(INK, 6))
    N.append(Cena(t3, lambda T: sala(T, .25), g3, [(t3, dict(x=-10, y=-280, zoom=1.7, rol=-3, hor=140)), (tb, dict(x=90, y=-190, zoom=1.8, rol=3, hor=140)), (S("Adorei"), dict(x=230, y=-160, zoom=2.3, rol=-3, hor=120))],
                  lambda T: balao(T.c, 640, 640, "TÔ CHEGANDO!", T.t, t3 + .05, 1.0, 70, -1), corte="chicote"))

    # 4 presente -> gato de tres olhos
    t4, tg = S("Adorei"), S("vira um gato")
    pr = A(PRESENTEADA, [(t4, dict(x=-200, smile=1, brow=.7, open=.3, mrx=90, mry=30)), (tg, dict(smile=-.6, brow=1, gx=.8, gy=.5, olho=1.2), .15)], fala=[(t4, X("presente"))])

    def g4(T):
        with T.plano() as c:
            pr(c, T.t, V.boca)
            k = pulo(T.t, tg, .3)
            with em(c, 150, 0, 1.15):
                if k > 0:
                    gato3(c, 0, -110 * k, .95 * k + .01, T.t)
                forma(c, caixa(-120, -150, 120, 10, 6), ROSA, 10, "A82A66")
                c.drawRect(skia.Rect.MakeLTRB(-18, -150, 18, 10), cheio("FFF4DC"))
                with em(c, 235 * k, -160 + 90 * k, 1, 78 * k):
                    forma(c, caixa(-136, -36, 136, 6, 6), "FF8AB8", 10, "A82A66")
    N.append(Cena(t4, lambda T: sala(T, 1), g4, [(t4, dict(x=-90, y=-310, zoom=1.6, rol=3, hor=130)), (tg, dict(x=70, y=-250, zoom=1.35, rol=-3, hor=170)), (S("Promessa"), dict(x=200, y=-330, zoom=2.1, rol=3, hor=90))], None, [(tg, 14)]))

    # 5 promessa de campanha
    t5, tgu = S("Promessa"), S("guindaste")
    po = A(POLITICO, [(t5, dict(x=-250, y=-150, smile=1, open=.6, mrx=70, mry=-70, mlx=-90, mly=-120, brow=.4)), (tgu - .3, dict(dir=1, brow=1, gx=.8, gy=-1, open=.8, olho=1.3, smile=-.5))], fala=[(t5, X("campanha"))])

    def g5(T):
        k = suave(T.t, S("precisa") - .2, tgu + .3)
        with T.plano(520) as c:
            for l in (-1, 1):
                c.drawLine(900, -2300 + 300, 300 + l * 200, -1500 - 420 * k + 60, risco(INK, 14))
            forma(c, caixa(860, -2500, 960, 40), "F2B544", 11, "B97A22")
            for i in range(12):
                c.drawLine(865, -2400 + i * 200, 955, -2300 + i * 200, risco(INK, 10))
            forma(c, caixa(-300, -2560, 1300, -2470), "F2B544", 11, "B97A22")
            c.drawLine(300, -2470, 300, -1740 - 420 * k, risco(INK, 16))
            bichinho(c, 300, -420 * k + 60 * sin(T.t * 1.5) * k, 7.2, T.t, "F6A05A", olhos=3, bravo=1, chifre=1, ang=3 * sin(T.t * 2))
        with T.plano() as c:
            forma(c, caixa(-420, -150, -80, 30), "7A4A30", 10, "4F2D22")
            c.drawRect(skia.Rect.MakeLTRB(-410, -120, -90, -70), cheio("FFF4DC"))
            escreve(c, "VOTE", -250, -76, 46, INK)
            po(c, T.t, V.boca)
    N.append(Cena(t5, lambda T: cidade(T, -300), g5, [(t5, dict(x=-220, y=-420, zoom=1.7, rol=-3, hor=110)), (S("precisa"), dict(x=60, y=-700, zoom=.95, rol=3, hor=170)), (S("Eu sou a"), dict(x=120, y=-1000, zoom=.72, rol=-2, hor=190))], None, [(S("precisa"), 16)], corte="chicote", lado=-1))

    # 6 Zuleide
    t6, tz, tca, tfr = S("Eu sou a"), S("Zuleide"), S("Eu caco"), S("frigideira Esse")
    z6 = A(ZU, [(t6, dict(x=0, brow=-.5, mrx=20, mry=100, arma=0, smile=.2)), (tca, dict(brow=-.9, mrx=120, mry=30, arma=-10, smile=.5), .2), (tfr, dict(mrx=60, mry=-150, arma=-20, lean=-6, open=.3, smile=1), .14)], fala=[(tz, tz + .6)])

    def g6(T):
        with T.plano() as c:
            z6(c, T.t, V.boca, aceso=suave(T.t, tfr, tfr + .15))
            fumaca(c, -180, 0, T.t, t6 - .1, 8, 60, "8FC7C0", "4A8A8E", 2.2, 3, 40)
    N.append(Cena(t6, cidade, g6, [(t6, dict(x=0, y=-60, zoom=2.2, rol=-6, hor=240)), (S("setenta e dois"), dict(x=0, y=-370, zoom=2.2, rol=2, hor=60)), (tca, dict(x=10, y=-300, zoom=1.35, rol=-3, hor=170)), (p1[0], dict(x=30, y=-360, zoom=1.6, rol=3, hor=130))],
                  lambda T: titulo(T.c, ["ZULEIDE", "72 ANOS"], 540, 1330, T.t, tz, 190, "FFFFFF", dura=1.5), [(tfr, 18)], corte="chicote"))

    # 7 luta A: so vou tomar uma
    def pancada(T, c, x, y, q, h="8FE3C4", sem=0):
        estouro(c, x, y, T.t, q, 330, "FFFFFF", ROSA, .28, sem)
        faiscas(c, x, y, T.t, q, 24, ROSA, .6, 900, sem)
        fumaca(c, x, y, T.t, q + .05, 10, 74, mistura(h, "FFFFFF", .5), h, 1.0, sem)
    a1, z1 = p1
    h1, h2, h3 = a1 + .85, a1 + 1.5, a1 + 2.35
    za = A(ZU, [(a1, dict(x=-330, brow=-1, mrx=40, mry=60, arma=-60, lean=8), .01), (a1 + .05, dict(x=-120), .5), (h1 - .28, dict(mrx=-90, mry=-60, arma=-110, lean=-20), .16), (h1 - .06, dict(mrx=140, mry=-20, arma=10, lean=26, frx=90, flx=-80, open=.8), .08), (h1 + .3, dict(x=-40, y=-260, rot=-360, frx=40, fry=-60, flx=-40, fly=-50, mrx=30, mry=-150, lean=0), .28),
                (h2 - .06, dict(y=0, fry=0, fly=0, mrx=130, mry=70, arma=40, lean=40, hip=40, frx=90, flx=-80), .1), (h2 + .35, dict(hip=0, lean=-16, mrx=-60, mry=-120, arma=-60, frx=50, flx=-50, open=0), .2), (h3 - .06, dict(x=60, mrx=150, mry=-60, arma=-6, lean=24, open=1, frx=100, flx=-90), .09)])
    mb = lambda t: (chave(t, (a1, 640), (h1, 90)), chave(t, (a1, 0), (a1 + .45, -240), (h1, -120)))
    mb2 = lambda t: (chave(t, (h1 + .15, 420), (h2, 100)), chave(t, (h1 + .15, 0), (h1 + .4, -60), (h2, 0)))
    mb3 = lambda t: (chave(t, (h2 + .1, 700), (h3, 260)), chave(t, (h2 + .1, -300), (h3, -230)))

    def g7(T):
        t = T.t
        with T.plano(20) as c:
            if t < h1:
                bichinho(c, *mb(t), 1.2, t, "FFD98A", olhos=2, bravo=1, chifre=1)
            if h1 + .15 < t < h2 + .12:
                bichinho(c, *mb2(t), 1.2, t, "E98AC0", olhos=1, bravo=1, sq=1 if t < h2 else .3)
            if h2 + .1 < t < h3:
                bichinho(c, *mb3(t), 1.9, t, "F6A05A", olhos=3, bravo=1, chifre=1)
            if t >= h3:
                u = t - h3
                bichinho(c, 260 + 1500 * u, -230 - 1100 * u, 1.9 * (1 - u * .8), t, "F6A05A", olhos=3, ang=900 * u)
        with T.plano() as c:
            r = corre(t, 14)
            za(c, t, aceso=.5 + .5 * max(1 - abs(t - h) / .3 for h in (h1, h2, h3)) if min(abs(t - h) for h in (h1, h2, h3)) < .3 else .5, **({n: r[n] for n in ("frx", "fry", "flx", "fly")} if t < a1 + .5 else {}))

    def x7(T):
        with T.plano(-20) as c:
            t = T.t
            rastro(c, -60, -230, 300, 200, 200 + 160 * sai(t, h1 - .1, h1 + .02), "FFFFFF", ROSA, 90, 1 - suave(t, h1, h1 + .18))
            rastro(c, -20, -160, 330, 250, 250 + 150 * sai(t, h2 - .1, h2 + .02), "FFFFFF", ROSA, 100, 1 - suave(t, h2, h2 + .18))
            rastro(c, 80, -250, 340, 150, 150 + 200 * sai(t, h3 - .1, h3 + .02), "FFFFFF", ROSA, 110, 1 - suave(t, h3, h3 + .2))
            pancada(T, c, 90, -240, h1, "FFD98A", 1)
            pancada(T, c, 100, -40, h2, "E98AC0", 2)
            onda(c, 100, 0, t, h2, 500, AGUA, .4)
            pancada(T, c, 260, -330, h3, "F6A05A", 3)
        for q, s in ((h1, "PÁ!"), (h2, "PEI!"), (h3, "PLÉM!")):
            titulo(T.c, [s], 620, 660, T.t, q, 170, "FFFFFF", 6, dura=.45)
    N.append(Cena(a1, lambda T: cidade(T, -200), g7, [(a1, dict(x=60, y=-290, zoom=1.05, rol=4, hor=200)), (h1, dict(x=20, y=-290, zoom=1.4, rol=-5, hor=170)),
        (h1 + .16, dict(x=60, y=-380, zoom=1.05, rol=8, hor=190, corta=1)), (h2, dict(x=60, y=-220, zoom=1.35, rol=-3, hor=190)),
        (h2 + .16, dict(x=230, y=-330, zoom=1.35, rol=-8, hor=150, corta=1)), (h3, dict(x=160, y=-300, zoom=1.5, rol=5, hor=150)), (z1, dict(x=200, y=-420, zoom=1.0, rol=2, hor=190))], x7, [(h1, 34), (h2, 40), (h3, 46)], [(h1, ROSA, .07), (h2, AGUA, .07), (h3, "FFD23F", .1)]))

    # 8 esse era o so vou tomar uma
    def trofeu(ini, frase, h, olhos, pers, falta):
        zz = A(ZU, [(ini, dict(x=-170, smile=1, brow=-.3, mrx=20, mry=100, arma=0, gx=.7, gy=.7, mlx=-10, mly=40))])

        def g(T):
            with T.plano(120) as c:
                boneco(c, pers, {**P0, "x": 330, "dir": -1, "brow": 1, "smile": -1, "open": .1, "olho": 1.2, "mrx": 60, "mry": 30}, T.t)
            with T.plano() as c:
                bichinho(c, 110, 6, 1.35, T.t * .2, h, olhos=olhos, sq=.42, ang=0)
                for i in range(3):
                    g_ = T.t * 5 + i * 2.1
                    with em(c, 110 + 110 * cos(g_), -150 + 24 * sin(g_), .5):
                        coroa_e(c)
                zz(c, T.t, V.boca)
        return g

    def coroa_e(c):
        c.drawPath(poli([((44 if i % 2 == 0 else 18) * sin(i * pi / 5), -(44 if i % 2 == 0 else 18) * cos(i * pi / 5)) for i in range(10)]), cheio("FFD23F"))
        c.drawPath(poli([((44 if i % 2 == 0 else 18) * sin(i * pi / 5), -(44 if i % 2 == 0 else 18) * cos(i * pi / 5)) for i in range(10)]), risco(INK, 9))

    def bar(T):
        cidade(T, 500)
        with T.plano(330) as c:
            forma(c, caixa(-520, -760, 760, 20), "8A3E4A", 11, "5A2434", (-120, 0))
            forma(c, caixa(-420, -700, 660, -560, 12), "FFD23F", 10)
            escreve(c, "BAR DO ZÉ", 120, -590, 130, "B8292F")
            forma(c, caixa(-380, -480, 160, 20), "FFE08A", 10)
            forma(c, caixa(260, -480, 640, -160), "FFE08A", 10)
    N.append(Cena(z1, bar, trofeu(z1, "", "F6A05A", 3, BAR, 0), [(z1, dict(x=40, y=-280, zoom=1.25, rol=-3, hor=170)), (S("tomar"), dict(x=50, y=-270, zoom=1.35, rol=2, hor=165)), (p2[0], dict(x=60, y=-250, zoom=1.4, rol=-2, hor=165))], corte="flash"))

    # 9 luta B: em cima do telhado
    a2, z2 = p2
    k1, k2 = a2 + .75, a2 + 1.45
    zb = A(ZU, [(a2, dict(x=-400, y=-330, brow=-1, mrx=-60, mry=-100, arma=-60, frx=70, fry=-60, flx=-50, fly=-30), .01), (a2 + .04, dict(x=-60, y=-60), .4), (a2 + .42, dict(y=0, fry=0, fly=0, hip=40), .1), (k1 - .07, dict(hip=0, mrx=140, mry=-30, arma=0, lean=26, open=.8), .09), (k1 + .3, dict(rot=360, y=-300, x=60, mrx=60, mry=-140, lean=0, fry=-60, fly=-50), .28), (k2 - .07, dict(y=-40, mrx=120, mry=80, arma=50, lean=36, fry=0, fly=0), .1)])

    def telhado(T):
        cidade(T, 0, -1300, False)
        with T.plano(1300) as c:
            for k in range(11):
                predio(c, -2300 + k * 460, 380, 300 + 300 * acaso(k, 9), PRED[(k + 2) % 6], T.t, k + 5, 700)
        piso(T, -900, 900, -300, 420, "5A6FA8", linhas=8)
        with T.plano(400) as c:
            forma(c, caixa(-700, -260, -520, 10, 8), "C9803A", 10, "8A5426")

    def g9(T):
        t = T.t
        with T.plano(20) as c:
            x = chave(t, (a2, 520), (k1, 130))
            if t < k1:
                bichinho(c, x, -40 * abs(sin(t * 14)), 1.5, t, "9A8AE0", olhos=2, pernas=6, bravo=1, chifre=1)
            else:
                u = t - k1
                y2 = -700 * u + 1000 * u * u if t < k2 else -20
                bichinho(c, 130 + 60 * u, min(0, y2), 1.5, t, "9A8AE0", olhos=2, pernas=6, ang=400 * u if t < k2 else 0, sq=1 if t < k2 else .3)
        with T.plano() as c:
            zb(c, t, aceso=.7)

    def x9(T):
        with T.plano(-20) as c:
            t = T.t
            rastro(c, -20, -240, 320, 330, 330 - 190 * sai(t, k1 - .1, k1 + .02), "FFFFFF", ROSA, 100, 1 - suave(t, k1, k1 + .18))
            rastro(c, 90, -160, 340, 230, 230 + 170 * sai(t, k2 - .1, k2 + .02), "FFFFFF", ROSA, 110, 1 - suave(t, k2, k2 + .18))
            pancada(T, c, 140, -260, k1, "9A8AE0", 4)
            pancada(T, c, 170, -40, k2, "9A8AE0", 5)
            onda(c, 170, 0, t, k2, 700, AGUA, .5)
    N.append(Cena(a2, telhado, g9, [(a2, dict(x=0, y=-420, zoom=.95, rol=-7, hor=170)), (k1, dict(x=60, y=-300, zoom=1.45, rol=5, hor=150)), (k1 + .1, dict(x=110, y=-460, zoom=1.1, rol=9, hor=170, corta=1)), (k2, dict(x=130, y=-240, zoom=1.4, rol=-4, hor=180)), (z2, dict(x=130, y=-240, zoom=1.3, rol=0, hor=180))], x9, [(k1, 34), (k2, 46)], [(k1, "FFD23F", .07), (k2, ROSA, .1)], corte="chicote"))

    # 10 te ligo amanha
    cel = {**MOCO, "mao_dir": lambda c, t, p: forma(c, caixa(-4, -16, 34, 50, 6), "2A2A3E", 7)}
    N.append(Cena(z2, telhado, trofeu(z2, "", "9A8AE0", 2, cel, 0), [(z2, dict(x=60, y=-260, zoom=1.25, rol=3, hor=170)), (p3[1], dict(x=80, y=-230, zoom=1.45, rol=-3, hor=160))], corte="flash"))

    # 11 quarenta anos de servico; ate terca
    t11, tat = p3[0], S("Ate terca")
    z11 = A(ZU, [(t11, dict(x=-60, smile=.8, brow=-.2, mrx=50, mry=-150, arma=-20)), (S("escapou"), dict(mrx=30, mry=90, arma=0, smile=1), .25), (tat, dict(brow=1, olho=1.3, smile=-.5, gx=.8, gy=-.5, open=.2), .15)])

    def g11(T):
        with T.plano() as c:
            for i in range(7):
                bichinho(c, -460 + i * 160, 40 - 34 * (i % 2), .8, T.t * .2, ("FFD98A", "E98AC0", "8FE3C4", "F6A05A", "9A8AE0")[i % 5], olhos=1 + i % 3, sq=.45)
            z11(c, T.t, y=-60)
    N.append(Cena(t11, lambda T: cidade(T, -400), g11, [(t11, dict(x=0, y=-280, zoom=1.0, rol=-3, hor=190)), (S("nenhum"), dict(x=-30, y=-360, zoom=1.35, rol=2, hor=140)), (S("O chao"), dict(x=-30, y=-450, zoom=2.3, rol=-3, hor=20))]))

    # 12 o bicho maior que a cidade
    t12, tap, tci = S("O chao"), S("apareceu"), S("cidade Eu fui")
    PS = [t12 + .1, t12 + .6]

    def f12(T):
        cidade(T, -900, -1500, False)
        k = sai(T.t, tap - .2, tap + .9)
        with T.plano(1500) as c:
            c.clipRect(skia.Rect.MakeLTRB(-6000, -6000, 6000, 40))
            gigante(c, 0, 1300 * (1 - k) + 100, 1.75, T.t, .15 + .35 * suave(T.t, tci, tci + .4), olhar=(0, .7))
        with T.plano(900) as c:
            for i in range(13):
                predio(c, -2300 + i * 380, 320, 430 + 260 * acaso(i, 4), PRED[i % 6], T.t, i)

    def g12(T):
        with T.plano(-60) as c:
            boneco(c, ZU, {**P0, "x": 0, "y": 10, "costas": 1, "mrx": 40, "mry": 90, "esc": .62, "lean": -6 * suave(T.t, tap, tap + .5)}, T.t)
    N.append(Cena(t12, f12, g12, [(t12, dict(x=0, y=-200, zoom=1.4, rol=-2, hor=230)), (tap, dict(x=0, y=-420, zoom=.95, rol=2, hor=260)), (tci, dict(x=0, y=-610, zoom=.72, rol=-2, hor=270)), (p4[0], dict(x=0, y=-560, zoom=.82, rol=2, hor=250))], None, [(PS[0], 20), (PS[1], 26), (tap, 34), (tap + .5, 24)]))

    # 13 luta C: fui com tudo
    a3, z3 = p4
    m1, m2, m3, m4 = a3 + .85, a3 + 1.75, a3 + 2.65, a3 + 3.5
    zc = A(ZU, [(a3, dict(x=-520, brow=-1, mrx=-70, mry=-40, arma=-90, lean=16, open=.8), .01), (a3 + .02, dict(x=-190), .5), (m1 - .3, dict(y=-330, x=-130, rot=-360, frx=40, fry=-60, flx=-40, fly=-50), .26), (m1 + .12, dict(y=0, fry=0, fly=0, x=-260), .16), (m2 - .5, dict(x=-120, y=-420, rot=0, frx=60, fry=-50, flx=-40, fly=-70, mrx=-60, mry=-120, arma=-60, lean=-10), .3), (m2 - .06, dict(mrx=150, mry=-30, arma=0, lean=26, x=-40), .1),
                (m2 + .4, dict(y=0, x=-260, fry=0, fly=0, mrx=-60, mry=-60, arma=-80, lean=-10), .22), (m3 - .3, dict(x=-60, y=-760, frx=40, fry=-80, flx=-40, fly=-60, mrx=20, mry=-150, arma=-30), .26), (m3 - .05, dict(mrx=140, mry=60, arma=40, lean=40, x=20), .1), (m3 + .5, dict(y=-600, x=-200, rot=-200, lean=0), .3), (m4 - .1, dict(x=-330, brow=1, olho=1.35), .2), (m4 + .06, dict(x=-1000, y=0, rot=-740, open=1, brow=1), .5), (m4 + .56, dict(x=-1080, hip=92, lean=30, rot=-720, frx=50, flx=-70, open=.5, mrx=100, mry=60, arma=30), .16)])

    def g13(T):
        t = T.t
        soc = entra(t, m1 - .32, m1) * (1 - suave(t, m1 + .15, m1 + .5))
        so2 = entra(t, m4 - .3, m4) * (1 - suave(t, m4 + .3, m4 + .9))
        tr = 10 * (m2 < t < m2 + .25) + 12 * (m3 < t < m3 + .25)
        with T.plano(260) as c:
            gigante(c, 420 + tr * sin(t * 70), 60, .95, t, .3 + .5 * max(so2, soc), olhar=(-.8, chave(t, (a3, .6), (m2, .1), (m3, -.3), (m4, .4))),
                    bracos=((-620 + -250 * so2 + 60 * soc, -300 - 420 * (suave(t, m1 - .7, m1 - .35) - soc if t < m1 else 0) + 260 * soc - 120 * so2), (560, -300)))
        with T.plano() as c:
            for d, o in ((.07, .22), (.035, .4)):
                with camada(c, a=o):
                    zc(c, t - d, esc=.86)
            r = corre(t, 16)
            ap = 1 - suave(t, m3 + .1, m4) * .95
            zc(c, t, esc=.86, aceso=ap, **({n: r[n] for n in ("frx", "fry", "flx", "fly")} if t < a3 + .5 else {}))

    def x13(T):
        t = T.t
        with T.plano(-20) as c:
            fumaca(c, -120, 20, t, m1, 13, 110, "8FC7C0", "4A8A8E", 1.1, 1, 80)
            cacos(c, -120, 20, t, m1, 18, "5A8A9A", "2F5F70", 44, 1200, 1.3, 1, 30)
            onda(c, -120, 20, t, m1, 900, AGUA, .5)
            rastro(c, -40, -600, 360, 200, 200 + 180 * sai(t, m2 - .1, m2 + .02), "FFFFFF", ROSA, 110, 1 - suave(t, m2, m2 + .2))
            pancada(T, c, 150, -600, m2, "EF7B5E", 6)
            rastro(c, 60, -900, 420, 240, 240 + 170 * sai(t, m3 - .1, m3 + .02), "FFFFFF", ROSA, 130, 1 - suave(t, m3, m3 + .2))
            pancada(T, c, 230, -880, m3, "EF7B5E", 7)
            fumaca(c, -1030, 0, t, m4 + .52, 12, 90, "8FC7C0", "4A8A8E", 1.0, 4, 80)
            cacos(c, -1030, 10, t, m4 + .52, 16, "5A8A9A", "2F5F70", 40, 1000, 1.0, 4, 30)
            estouro(c, -330, -500, t, m4, 480, "FFFFFF", AGUA, .32, 2)
    N.append(Cena(a3, lambda T: cidade(T, -900, -1400), g13, [(a3, dict(x=-60, y=-420, zoom=.8, rol=-4, hor=210)), (m1, dict(x=-60, y=-330, zoom=.95, rol=5, hor=220)), (m1 + .3, dict(x=-60, y=-360, zoom=.9, rol=-2, hor=210)),
        (m2 - .5, dict(x=20, y=-620, zoom=1.15, rol=-9, hor=90, corta=1)), (m2 + .3, dict(x=60, y=-640, zoom=1.4, rol=4, hor=70)),
        (m2 + .42, dict(x=60, y=-640, zoom=.8, rol=9, hor=150, corta=1)), (m3, dict(x=120, y=-840, zoom=1.15, rol=-5, hor=60)), (m3 + .4, dict(x=60, y=-720, zoom=.85, rol=-2, hor=110)),
        (m4 - .3, dict(x=-60, y=-520, zoom=.85, rol=6, hor=180, corta=1)), (m4, dict(x=-60, y=-480, zoom=1.05, rol=-7, hor=170)), (m4 + .22, dict(x=-120, y=-460, zoom=1.0, rol=-7, hor=170)), (m4 + .24, dict(x=-960, y=-300, zoom=1.15, rol=6, hor=190, corta=1)), (z3, dict(x=-1050, y=-240, zoom=1.6, rol=-2, hor=170))], x13, [(m1, 50), (m2, 30), (m3, 36), (m4, 70), (m4 + .52, 40)], [(m2, ROSA, .07), (m3, "FFD23F", .08), (m4, AGUA, .11)]))

    # 14 a frigideira apagou
    t14, tso, tnc = S("A frigideira apagou"), S("Bicho desse"), S("E ninguem")
    z14 = A(ZU, [(t14, dict(x=-60, hip=92, lean=20, frx=40, flx=-70, mrx=110, mry=60, arma=-30, brow=1, gy=.4, gx=.4, open=.2)), (tso, dict(lean=6, gy=-.7, brow=.6, open=0), .3)])

    def g14(T):
        with T.plano(1100) as c:
            gigante(c, 500 + 90 * (T.t - tso), 60 + 14 * abs(sin(T.t * 3)), 1.35, T.t, .1, olhar=(.6, .5))
        with T.plano() as c:
            for i in range(8):
                w = 26 + 34 * acaso(i)
                forma(c, poli([(-430 + i * 125, 40), (-424 + i * 125, 40 - w * .8), (-400 + i * 125 + w * .4, 34 - w * 1.2), (-390 + i * 125 + w, 40 - w * .6), (-384 + i * 125 + w, 44)]), "3E6F80", 8, "28505E")
            ap = .5 * max(0, sin(T.t * 23)) * (1 - suave(T.t, t14 + .3, S("apagou") + .2))
            z14(c, T.t, aceso=ap)
            fumaca(c, 170, -190, T.t, S("apagou"), 6, 30, "C9D3D8", "8A9AA4", 1.3)
    N.append(Cena(t14, lambda T: cidade(T, -700, -1300), g14, [(t14, dict(x=90, y=-190, zoom=2.2, rol=-4, hor=120)), (S("apagou") + .2, dict(x=70, y=-200, zoom=1.9, rol=3, hor=130)), (tso + .5, dict(x=40, y=-420, zoom=1.0, rol=-2, hor=210)), (tnc, dict(x=80, y=-560, zoom=.9, rol=2, hor=230))]))
    n1 = [A(F, [(tnc, dict(x=x, dir=d, brow=.8, gx=g, smile=-.4)), (tnc + .5, dict(gx=-g), .15), (tnc + 1.0, dict(gx=g, gy=-.6), .15)], semente=i) for i, (F, x, d, g) in enumerate(((ATRASADO, -330, 1, .8), (PRESENTEADA, -110, -1, -.8), (BAR, 110, 1, .8), (MOCO, 330, -1, .8)))]
    N.append(Cena(tnc, lambda T: cidade(T, 0), lambda T: desenha_fila(T, n1), [(tnc, dict(x=-120, y=-350, zoom=1.6, rol=-3, hor=130)), (X("confessava"), dict(x=140, y=-350, zoom=1.6, rol=3, hor=130))], corte="chicote"))

    # 15 passou pelo prefeito, pelo banco
    t15, tba = S("Ele passou"), S("Passou pelo banco")

    def lugar(nome, h, h2, pessoa):
        def f(T):
            cidade(T, 700, -1500, False)
            u = T.t - (t15 if nome == "PREFEITURA" else tba)
            with T.plano(1500) as c:
                gigante(c, -900 + 1000 * u, 80 - 60 * abs(sin(T.t * 4)), 1.7, T.t, .1, olhar=(.9, .4), bracos=((-640, -300 + 90 * sin(T.t * 4)), (640, -300 - 90 * sin(T.t * 4))))
            with T.plano(420) as c:
                forma(c, caixa(-520, -620, 520, 20), h, 12, h2, (-140, 0))
                forma(c, poli([(-580, -610), (0, -860), (580, -610)]), h, 12, h2, (-140, 0))
                for i in range(5):
                    forma(c, caixa(-440 + i * 200, -520, -380 + i * 200, 20), "FFF4DC", 9, "C9BFB0")
                forma(c, caixa(-400, -610, 400, -510, 8), "FFF4DC", 9)
                escreve(c, nome, 0, -528, 96, INK)
        return f

    def g15(T):
        with T.plano() as c:
            boneco(c, POLITICO, {**P0, "x": 60, "mao": 0, "brow": 1, "olho": 1.4, "gx": -.4, "gy": -.9, "open": .5, "mrx": 40, "mry": -90, "mlx": -40, "mly": -90, "hip": 30, "lean": 4 * sin(T.t * 40)}, T.t)

    def g15b(T):
        with T.plano() as c:
            boneco(c, {**BAR, "roupa": "FFFFFF", "roupa2": "C9C9D6"}, {**P0, "x": -60, "brow": 1, "olho": 1.4, "gx": .2, "gy": -.9, "open": .6, "mrx": 90, "mry": 60, "mlx": -10, "mly": 40, "hip": 30, "lean": 4 * sin(T.t * 40)}, T.t)
            for i in range(5):
                with em(c, -60 + 60 * cos(i * 2 + T.t * 3), -40 - 90 * (i % 3), 1, 40 * sin(T.t * 4 + i)):
                    forma(c, caixa(-34, -18, 34, 18, 4), "7CC068", 7)
    N.append(Cena(t15, lugar("PREFEITURA", "F2C98A", "B08A5A", None), g15, [(t15, dict(x=-60, y=-480, zoom=.95, rol=4, hor=200)), (tba, dict(x=60, y=-520, zoom=1.05, rol=-3, hor=180))], None, [(t15 + .4, 20)], corte="flash"))
    N.append(Cena(tba, lugar("BANCO", "9AB8C9", "5F8298", None), g15b, [(tba, dict(x=60, y=-480, zoom=1.0, rol=-4, hor=200)), (S("E parou"), dict(x=-60, y=-520, zoom=1.1, rol=3, hor=180))], None, [(tba + .4, 20)], corte="chicote"))

    # 16 parou na frente da minha casa
    t16, tmc = S("E parou"), S("minha casa Ai")

    def f16(T):
        cidade(T, -900, -1500, False)
        k = sai(T.t, t16, t16 + .7)
        with T.plano(1100) as c:
            gigante(c, -700 + 700 * k, 80, 1.5, T.t, 0 if T.t < p5[1] else .3 + .4 * V.boca(T.t), olhar=(0, .9))
        with T.plano(420) as c:
            casinha(c, 0, 0, 1.0, T.t)
    z16 = A(ZU, [(t16, dict(x=-330, dir=1, costas=1, mrx=30, mry=95, lean=10)), (tmc, dict(lean=-4), .3)])

    def g16(T):
        with T.plano(-40) as c:
            z16(c, T.t, x=-190, esc=.72)
    N.append(Cena(t16, f16, g16, [(t16, dict(x=-60, y=-520, zoom=.85, rol=-3, hor=240)), (tmc, dict(x=0, y=-480, zoom=.95, rol=2, hor=220)), (S("Ai ele falou"), dict(x=0, y=-640, zoom=1.05, rol=0, hor=190))], None, [(t16 + .7, 30)]))

    # 17 a voz era a minha
    t17, tmi, tsp = S("Ai ele falou"), S("era a minha"), S("Seu pai foi")
    z17 = A(ZU, [(t17, dict(brow=.2, gy=-.5, gx=.3)), (tmi, dict(brow=1, olho=1.35, open=.25, smile=-.5), .15)])

    def f17(T):
        cidade(T, -700, -1300, False)
        with T.plano(900) as c:
            gigante(c, 0, 420, 1.5, T.t, .15, olhar=(0, .8))

    def g17(T):
        with T.plano() as c:
            z17(c, T.t)
    N.append(Cena(t17, f17, g17, [(t17, dict(x=10, y=-350, zoom=1.6, rol=3, hor=130)), (tmi + .4, dict(x=14, y=-355, zoom=2.7, rol=-3, hor=40))]))

    # 18 seu pai foi viajar (na boca do bicho)
    def f18(T):
        cidade(T, 900, -1700, False)
        with T.plano(700) as c:
            gigante(c, 0, 60, 1.35, T.t, .08 + .75 * V.boca(T.t), olhar=(0, .6))
    N.append(Cena(tsp, f18, lambda T: None, [(tsp, dict(x=0, y=-900, zoom=1.05, rol=-3, hor=60)), (S("Oito anos"), dict(x=0, y=-960, zoom=1.35, rol=3, hor=30))], None, [(tsp, 12)]))

    # 19 oito anos contando isso; ela crescia
    t19, tcr = S("Oito anos"), S("E todo dia")
    d19 = A(DAVI, [(t19, dict(x=120, y=60, dir=-1, brow=.3, smile=.3, gx=.5, gy=-.3))])
    z19 = A({**ZU, "mao_dir": None}, [(t19, dict(x=-190, y=30, brow=.6, smile=.4, gx=.6, gy=.3, mrx=130, mry=30, lean=8))], fala=[(t19, tcr)])

    def g19(T):
        cresce = chave(T.t, (t19, .35), (tcr, .8), (S("mais um pouco"), 1.6), (S("O bicho abriu"), 2.5))
        with T.plano(260) as c:
            bichinho(c, 330, 0, cresce, T.t, "EF7B5E", olhos=2, bravo=0, chifre=0, dente=1)
        with T.plano() as c:
            z19(c, T.t, V.boca)
            d19(c, T.t)
            forma(c, caixa(-30, -130, 420, 80, 40), "3E8E8A", 10, "28606A")
            forma(c, caixa(400, -260, 450, 90, 14), "7A4A30", 10)
    N.append(Cena(t19, lambda T: sala(T, .35), g19, [(t19, dict(x=-20, y=-300, zoom=1.45, rol=-3, hor=140)), (tcr, dict(x=60, y=-320, zoom=1.25, rol=2, hor=150)), (S("O bicho abriu"), dict(x=150, y=-420, zoom=1.05, rol=-2, hor=150))], corte="flash"))

    # 20 boca em cima da casa, Davi abre a porta
    t20, tda, tpo = S("O bicho abriu"), S("E o Davi abriu"), S("porta Eu")

    def f20(T):
        cidade(T, -900, -1700, False)
        with T.plano(900) as c:
            k = suave(T.t, t20, S("boca"))
            gigante(c, 0, 60, 1.5, T.t, .1 + .9 * k, olhar=(0, 1), bracos=((-560, -160), (560, -160)))
        with T.plano(420) as c:
            casinha(c, 0, 0, 1.0, T.t, suave(T.t, S("abriu a porta"), S("abriu a porta") + .3))
    d20 = A(DAVI, [(tda, dict(x=0, brow=1, olho=1.35, gy=-1, open=.4, mrx=40, mry=-40, mlx=-30, mly=80))])

    def g20(T):
        if T.t > S("abriu a porta") + .1:
            with T.plano(400) as c:
                d20(c, T.t)
    N.append(Cena(t20, f20, g20, [(t20, dict(x=0, y=-760, zoom=.85, rol=3, hor=170)), (tda, dict(x=0, y=-560, zoom=1.05, rol=-3, hor=190)), (tpo, dict(x=0, y=-260, zoom=1.9, rol=2, hor=150)), (p6[1], dict(x=0, y=-250, zoom=2.4, rol=-2, hor=110))], None, [(S("boca"), 20)]))

    # 21 entrei na frente, larguei a frigideira
    t21, tla = p6[1], S("larguei")
    z21 = A(ZU, [(t21, dict(x=-700, lean=12, brow=.6, mrx=30, mry=60, arma=-40), .01), (t21 + .02, dict(x=-40), .6), (tla, dict(mrx=80, mry=60, lean=0, gx=-.3), .2), (tla + .3, dict(mrx=60, mry=90, dir=-1, brow=.9, gx=.3, gy=.4), .25)])
    d21 = A(DAVI, [(t21, dict(x=-230, brow=1, olho=1.2, gx=.7, gy=-.2, open=.2))])

    def rua_(T):
        cidade(T, -900, -1500, False)
        with T.plano(1100) as c:
            gigante(c, 300, 80, 1.6, T.t, .7 * (1 - suave(T.t, tmo, tmo + .8)), olhar=(-.2, .9), triste=suave(T.t, tmo + .1, tmo + .9))
        with T.plano(330) as c:
            casinha(c, -380, 0, 1.0, T.t, 1)
    tmo = S("morreu")

    def g21(T):
        nua = {**ZU, "mao_dir": None}
        r = corre(T.t, 14)
        with T.plano(20) as c:
            d21(c, T.t)
        with T.plano() as c:
            p = z21.pose(T.t)
            if T.t < t21 + .5:
                p.update({n: r[n] for n in ("frx", "fry", "flx", "fly")})
            boneco(c, ZU if T.t < tla + .15 else nua, {**p, "aceso": 0}, T.t)
            if T.t >= tla + .15:
                u = min(T.t - tla - .15, .42)
                with em(c, 60, -180 + 1000 * u * u, 1, 90 + 200 * u):
                    frigideira(c, T.t, {"aceso": 0})
    N.append(Cena(t21, rua_, g21, [(t21, dict(x=-160, y=-320, zoom=1.0, rol=-4, hor=200)), (tla, dict(x=0, y=-230, zoom=1.5, rol=3, hor=170)), (tla + .55, dict(x=40, y=-130, zoom=1.8, rol=-2, hor=190)), (S("Seu pai nao"), dict(x=-130, y=-300, zoom=1.6, rol=2, hor=140))], None, [(tla + .57, 12)]))

    # 22 a verdade
    t22 = S("Seu pai nao")
    nua = {**ZU, "mao_dir": None}
    z22 = A(nua, [(t22, dict(x=60, dir=-1, hip=80, lean=10, frx=40, flx=-60, brow=.9, gx=.4, gy=0, mrx=130, mry=-10)), (tmo - .1, dict(gy=.8, blink=0, brow=1, smile=-.8), .2)], fala=[(t22, X("morreu"))])
    d22 = A(DAVI, [(t22, dict(x=-170, brow=.7, gx=.5, gy=0)), (tmo, dict(gy=.5, brow=.9), .4)])

    def g22(T):
        with T.plano() as c:
            d22(c, T.t)
            z22(c, T.t, V.boca)
    N.append(Cena(t22, rua_, g22, [(t22, dict(x=-60, y=-300, zoom=1.6, rol=-2, hor=140)), (tmo, dict(x=30, y=-280, zoom=2.4, rol=1, hor=80)), (p7[0] + .4, dict(x=-20, y=-300, zoom=2.1, rol=0, hor=90)), (p7[1], dict(x=-20, y=-560, zoom=1.0, rol=-2, hor=190))]))

    # 23 o bicho parou
    t23, tes = S("O bicho parou"), S("Eu sei vo")
    N.append(Cena(t23, lambda T: (cidade(T, 900, -1700, False), None)[1], lambda T: gig(T, 0, 60, 1.35, 1), [(t23, dict(x=0, y=-880, zoom=1.0, rol=-2, hor=50)), (S("E o Davi disse"), dict(x=0, y=-900, zoom=1.2, rol=2, hor=40))]))
    t24, tpq, tps = S("E o Davi disse"), S("E por que"), S("Porque a senhora")
    d24 = A(DAVI, [(t24, dict(x=-120, brow=.5, gx=.6, gy=-.2, smile=.1)), (tes, dict(brow=.7, smile=.5), .3), (S("Faz tres"), dict(gy=.4, smile=.2), .3)], fala=[(tes, X("eu sei E") if False else tpq - .2)])
    z24 = A(nua, [(t24, dict(x=130, dir=-1, hip=80, lean=8, frx=40, flx=-60, brow=.9, gx=.4, mrx=100, mry=30)), (tes + .5, dict(brow=1, olho=1.3, open=.25), .2)])

    def g24(T):
        with T.plano() as c:
            z24(c, T.t)
            d24(c, T.t, V.boca)
    N.append(Cena(t24, rua_, g24, [(t24, dict(x=-90, y=-290, zoom=1.8, rol=2, hor=120)), (S("Faz tres"), dict(x=-110, y=-290, zoom=2.4, rol=-2, hor=80)), (tpq, dict(x=-60, y=-290, zoom=2.0, rol=1, hor=100))]))
    z25 = A(nua, [(tpq, dict(x=60, dir=-1, hip=80, lean=8, frx=40, flx=-60, brow=.9, gx=.4, olho=1.15, mrx=110, mry=0))], fala=[(tpq, X("falou"))])
    d25 = A(DAVI, [(tpq, dict(x=-170, brow=.5, gx=.4, gy=.3)), (tps, dict(gx=.6, gy=-.1, smile=.7, brow=.8), .2), (S("contava"), dict(blink=1, smile=1), .3)], fala=[(tps, X("contava"))])

    def g25(T):
        with T.plano() as c:
            d25(c, T.t, V.boca)
            z25(c, T.t, V.boca)
    N.append(Cena(tpq, rua_, g25, [(tpq, dict(x=70, y=-280, zoom=2.4, rol=-2, hor=80)), (tps - .05, dict(x=40, y=-280, zoom=2.2, rol=0, hor=90)), (tps, dict(x=-130, y=-280, zoom=2.2, rol=2, hor=90, corta=1)), (p8[1], dict(x=-150, y=-280, zoom=2.7, rol=-2, hor=60))]))

    # 26 o bichinho do Davi
    t26, tpe, ter = S("Ai saiu"), S("Pequenininho"), S("Era a mentira do")
    d26 = A(DAVI, [(t26, dict(x=-60, brow=.6, gx=-.5, gy=.7, smile=.1)), (ter, dict(brow=.9, gx=-.6, gy=.8, smile=.4), .3)])
    z26 = A(nua, [(t26, dict(x=230, dir=-1, hip=80, lean=10, frx=40, flx=-60, brow=1, gx=.6, gy=.4, olho=1.2, mrx=90, mry=40))])

    def g26(T):
        k = suave(T.t, t26 + .2, tpe)
        with T.plano(10) as c:
            bichinho(c, -90 - 170 * k, 4 - 14 * abs(sin(T.t * 9)) * (1 - suave(T.t, tpe, tpe + .3)), .62, T.t if T.t < tpe else T.t * .4, "FFB0D0", olhos=2, pernas=2, dente=0)
        with T.plano() as c:
            z26(c, T.t)
            d26(c, T.t)
    N.append(Cena(t26, rua_, g26, [(t26, dict(x=20, y=-280, zoom=1.35, rol=2, hor=170)), (tpe, dict(x=-190, y=-120, zoom=2.4, rol=-3, hor=140)), (ter, dict(x=-220, y=-90, zoom=3.0, rol=2, hor=100)), (p9[1], dict(x=-80, y=-240, zoom=1.7, rol=-1, hor=150))]))

    # 27 sumiram dois bichos: abraco
    t27, tma, tbo = S("Naquela noite"), S("O maior da"), S("E o mais bonito")
    d27 = A(DAVI, [(t27, dict(x=-90, blink=1, smile=.5, mrx=100, mry=-10, mlx=60, mly=0, lean=10, brow=.6))])
    z27 = A(nua, [(t27, dict(x=60, dir=-1, hip=86, lean=14, frx=40, flx=-60, blink=1, smile=.6, brow=.8, mrx=110, mry=0, mlx=70, mly=20))])

    def f27(T):
        cidade(T, -900, -1500, False)
        k = suave(T.t, t27 + .3, tbo + .4)
        with T.plano(1100) as c:
            if k < 1:
                gigante(c, 300, 80, 1.6, T.t, 0, olhar=(-.2, .9), triste=1, some=k)
            for i in range(60):  # vira vagalume
                u = (T.t - t27 - .3 - 1.6 * acaso(i, 3))
                if u > 0:
                    x, y = 300 + (acaso(i) - .5) * 1500, 0 - acaso(i, 2) * 2100
                    b = .6 + .4 * sin(T.t * 4 + i)
                    halo(c, x + 80 * sin(u + i), y - 170 * u, 60, "D8FFB0", .8 * b * min(1, u * 2))
                    c.drawCircle(x + 80 * sin(u + i), y - 170 * u, 13, cheio("F4FFD0", b))
        with T.plano(330) as c:
            casinha(c, -380, 0, 1.0, T.t, 1)

    def g27(T):
        with T.plano() as c:
            z27(c, T.t, blink=1)
            d27(c, T.t, blink=1)
            k = suave(T.t, tbo, V.dur - .7)
            if k < 1:
                with camada(c, a=1 - k):
                    bichinho(c, -300, -60 * k, .62, T.t * .4, "FFB0D0", olhos=2, pernas=2, dente=0)
            for i in range(14):
                u = T.t - tbo - acaso(i, 5) * .8
                if u > 0:
                    x, y = -300 + (acaso(i) - .5) * 240, -20 - acaso(i, 2) * 190 - 110 * u
                    halo(c, x + 20 * sin(u * 3 + i), y, 26, "FF9CC8", .3)
                    c.drawCircle(x + 20 * sin(u * 3 + i), y, 6, cheio("FFE6F2"))
    N.append(Cena(t27, f27, g27, [(t27, dict(x=-20, y=-260, zoom=1.9, rol=-2, hor=130)), (tma, dict(x=0, y=-620, zoom=.95, rol=2, hor=190)), (tbo, dict(x=-90, y=-330, zoom=1.2, rol=-1, hor=190)), (V.dur, dict(x=-130, y=-260, zoom=1.7, rol=1, hor=150))]))

    global SONS, LUTAS
    SONS = [(tv - .1, "boing", .35), (tv, "soco", .45), (t2 + .1, "pop", .3), (t2 + .43, "pop", .3), (t2 + .76, "pop", .35), (t2 + 1.09, "passo_gigante", .6), (tb, "passos", .3), (tg, "pop", .35), (S("precisa"), "rangido", .25), (tgu, "passo_gigante", .4), (tz, "gongo", .3), (tfr, "metal", .4), (tfr + .05, "brilho", .25),
            (a1 + .1, "passos", .3), (h1 - .12, "vento", .4), (h1, "metal", .55), (h1, "soco_grande", .4), (h2 - .12, "vento", .4), (h2, "metal", .6), (h2, "soco_grande", .45), (h3 - .12, "vento", .4), (h3, "gongo", .5), (h3, "soco_grande", .5), (h3 + .1, "boing", .25), (a2 + .4, "soco", .3), (k1 - .1, "vento", .4), (k1, "metal", .6), (k1, "soco", .5), (k2 - .1, "vento", .4), (k2, "metal", .6), (k2, "soco_grande", .55),
            (PS[0], "passo_gigante", .7), (PS[1], "passo_gigante", .8), (tap, "rugido", .5), (m1 - .15, "vento", .5), (m1, "soco_grande", .75), (m1 + .05, "racha", .4), (m2 - .1, "vento", .4), (m2, "metal", .6), (m2, "soco", .5), (m3 - .1, "vento", .4), (m3, "gongo", .55), (m3, "soco_grande", .5), (m4 - .15, "vento", .5), (m4, "soco_grande", .9), (S("apagou"), "fosforo", .2),
            (t15 + .4, "passo_gigante", .6), (tba + .4, "passo_gigante", .6), (t16 + .7, "passo_gigante", .75), (tmi, "coracao", .6), (tsp - .1, "rugido", .15), (tcr + .6, "boing", .2), (S("boca"), "rugido", .45), (S("abriu a porta"), "rangido", .25), (tla + .57, "metal", .5), (tmo + .5, "coracao", .5), (p7[0] + .8, "coracao", .5), (t26 + .3, "pop", .25), (tpe, "pop", .25), (t27 + .4, "brilho", .35), (tbo, "brilho", .35), (tbo + 1, "brilho", .25)]
    LUTAS = [(a1, z1), (a2, z2), (tap, z3)]
    return N


def desenha_fila(T, L):
    with T.plano() as c:
        for n in L:
            n(c, T.t)


def gig(T, x, y, s, triste):
    with T.plano(700) as c:
        gigante(c, x, y, s, T.t, 0, triste=triste, olhar=(0, .5))


sons = lambda V: SONS
lutas = lambda V: LUTAS
