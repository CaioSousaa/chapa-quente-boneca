"""Cacadora de mentira, em 3D. Noite roxa de lua grande, bicho que nasce de mentira, frigideira que acende em rosa."""
import desenho
from filme import *

CLIMA = "terno"
FORTE = "bicho barata olhos guindaste frigideira tomar amanhã escapou terça tremeu cidade tudo apagou verdade confessava casa minha viajar volta oito crescia boca porta frente falei morreu parou sei falou feliz bichinho pequenininho mentira bichos maior bonito"
SONS, LUTAS = [], []
sons = lambda V: SONS
lutas = lambda V: LUTAS
ROSA = "FF5C9A"


def fo(c, q, h, b=9, h2=None, desl=(-24, -8)):
    peca(c, q, h, max(7, abs(desl[0]) * .9), b * .42, b * .55, h2)


# ---------- elenco ----------
def cab_zu(c, F, p, t):
    peca(c, oval(-26, -58, 23, 21), "E9E6F2", 9)
    rosto(c, F, p, t)
    if p.get("costas"):
        peca(c, curva([(0, -53), (34, -42), (49, -8), (44, 24), (0, 40), (-46, 24), (-50, -8), (-34, -42)]), "E9E6F2", 16)
        return
    fx = 24 * p["yaw"] + p["gx"] * 3
    peca(c, curva([(-38, 12, 1), (-52, -4), (-40, -42), (0, -56), (34, -45), (49, -12, 1), (22, -31), (-8, -27), (-28, -4)]), "E9E6F2", 13)
    for i in range(2):
        c.drawPath(curva([(-34 + i * 20, -30), (-24 + i * 22, -44), (-2 + i * 20, -49)], False), risco("B4AECB", 3))
    for s in (-1, 1):
        c.drawPath(curva([(fx + s * 31, 14), (fx + s * 34, 20), (fx + s * 30, 25)], False), risco(escuro(F["pele"], .7), 2.6))
        c.drawCircle(fx + s * 15, -6, 18, risco(INK, 7)), c.drawCircle(fx + s * 15, -6, 18, risco("E8383F", 3.6))
    if p.get("choro", 0) > .02:
        for s in (-1, 1):
            c.drawPath(curva([(fx + s * 17 - 2, 8), (fx + s * 17 + 2, 8), (fx + s * 18 + 3, 8 + 27 * p["choro"]), (fx + s * 18 - 2, 8 + 27 * p["choro"])]), cheio("8FD0F4", .9))


def avental(c, t, p):
    c.drawPath(curva([(-14, -96, 1), (30, -96, 1), (44, 60, 1), (-30, 60, 1)]), cheio("FFF4DC"))
    for i in range(3):
        for j in range(4):
            c.drawCircle(-8 + i * 16, -84 + j * 26, 3.4, cheio(ROSA))


def panela(c, t, p):
    a = p.get("aceso", 0)
    if a > .02:
        halo(c, 84, 0, 130 + 10 * sin(t * 20), ROSA, .75 * a)
    c.drawLine(-6, 0, 50, 0, risco(INK, 15)), c.drawLine(-6, 0, 50, 0, risco("7A4A30", 9))
    peca(c, oval(86, 0, 38, 38), mistura("4A4A5E", ROSA, .85 * a), 9, 2.6, 4, mistura("2E2E40", "C22A6A", .85 * a))
    c.drawCircle(86, 0, 27, cheio(mistura("5E5E76", "FFB0D0", .9 * a))), c.drawCircle(86, 0, 27, risco(mistura("33334A", "FFFFFF", .6 * a), 3.4))


ZUS = dict(pele="B9785A", roupa="6C5BB5", calca="B9785A", saia="6C5BB5", perna_nua=1, manga="curta", sapato="E8383F", cabeca=cab_zu, peito=avental, rosa="E0664A", pelo="B4AECB", alto=.93, largo=1.04)
ZU = {**ZUS, "mao_dir": panela}


def cachos(c, F, p, t):
    B = ((-36, -26, 18), (-26, -46, 19), (0, -53, 20), (26, -46, 18), (42, -28, 13))
    if p.get("costas"):
        B += ((-20, -14, 26), (20, -14, 26), (0, 8, 26))
    for x, y, r in B:
        c.drawCircle(x, y, r + 3, cheio(INK))
    for x, y, r in B:
        c.drawCircle(x, y, r, cheio("4A2E38"))
        c.drawPath(curva([(x - r * .5, y), (x - r * .2, y - r * .5), (x + r * .4, y - r * .4)], False), risco("7E566A", 3))


def cab_davi(c, F, p, t):
    rosto(c, F, p, t)
    cachos(c, F, p, t)


def listras(c, t, p):
    for i in range(5):
        c.drawRect(skia.Rect.MakeLTRB(-90, -130 + i * 26, 90, -118 + i * 26), cheio("3E9E94"))


DAVI = dict(pele="A86A4A", roupa="BFF0E0", calca="BFF0E0", sapato="E98A7A", cabeca=cab_davi, peito=listras, rosa="E0664A", alto=.64, raio=45, wbraco=19, wperna=25, largo=.82, tpe=.82, sobr=5)


def fone(c, t, p):
    peca(c, caixa(-2, -10, 20, 30, 4), "26263A", 4, 0, 3.6)
    c.drawRect(skia.Rect.MakeLTRB(2, -5, 16, 24), cheio("9FE8FF"))


def caneca(c, t, p):
    c.drawPath(oval(40, 4, 12, 13), risco(INK, 10)), c.drawPath(oval(40, 4, 12, 13), risco("E9E6F2", 5))
    peca(c, caixa(0, -20, 34, 26, 5), "F2B544", 7, 2, 4)
    peca(c, curva([(-4, -18), (4, -32), (17, -28), (30, -33), (38, -18), (17, -12)]), "FFF8E6", 4, 0, 3.6)


def mic(c, t, p):
    c.drawLine(-6, 0, 24, 0, risco(INK, 13)), c.drawLine(-6, 0, 24, 0, risco("3A3A50", 7))
    peca(c, oval(32, 0, 12, 12), "8D8AA6", 4, 2, 4)


def sueter(c, t, p):
    c.rotate(-p.get("giro", 0))
    peca(c, curva([(-34, -10, 1), (-62, 22, 1), (-46, 40, 1), (-32, 26, 1), (-32, 84, 1), (32, 84, 1), (32, 26, 1), (46, 40, 1), (62, 22, 1), (34, -10, 1), (0, -2)]), "8FBF4A", 9, 2.6, 4)
    peca(c, oval(0, 40, 18, 15), "E8383F", 5, 0, 3.4)
    c.drawCircle(-6, 36, 3.4, cheio(INK)), c.drawCircle(7, 36, 3.4, cheio(INK))


gravata = lambda h: lambda c, t, p: (c.drawPath(poli([(-6, -150), (28, -150), (12, -90)]), cheio("FFFFFF")), c.drawPath(poli([(6, -118), (18, -118), (22, -56), (12, -42), (3, -56)]), cheio(h)))
ATRAS = dict(pele="E2AC82", roupa="F2B544", calca="3E5FA0", sapato="2A1A2A", manga="curta", cabeca=cab_curto("5A3420", 12), mao_dir=fone, pelo="5A3420")
PRES = dict(pele="8A5636", roupa="4C9A8A", calca="4C9A8A", saia="4C9A8A", sapato="2A1A2A", manga="curta", cabeca=cab_coque("2A1A22"), cilio=1, perna_nua=1, mao_dir=sueter)
TIA = dict(pele="E9B48E", roupa="C96A86", calca="C96A86", saia="C96A86", sapato="3A2540", cabeca=cab_coque("B5652E"), cilio=1, perna_nua=1, rosa="E0604F", largo=1.15)
POLIT = dict(pele="F0C09A", roupa="2E4A7A", calca="2E4A7A", sapato="1D1230", cabeca=cab_curto("8D8796", 6), mao_dir=mic, peito=gravata("E8383F"), pelo="8D8796", barriga=1)
BANQ = dict(pele="D99A70", roupa="3A3A50", calca="3A3A50", sapato="1D1230", cabeca=cab_curto(None), bigode=bigodao("3A2030"), peito=gravata("D9A23C"), barriga=1)
BAR = dict(pele="C98F68", roupa="D9502E", calca="3B2B52", sapato="1D1230", cabeca=cab_curto("3A2030"), bigode=bigodao("3A2030"), mao_dir=caneca, manga="curta")
MOCO = dict(pele="6E4630", roupa="E98A7A", calca="28497A", sapato="1D1230", cabeca=cab_curto("1B1026", 10), mao_dir=fone, manga="curta")
MULHER = dict(pele="7A4630", roupa="D9A441", saia="D9A441", calca="7A4630", perna_nua=1, manga="curta", sapato="B8344A", cabeca=cab_coque("1E1420"), cilio=1)

SOLTO = dict(mrx=20, mry=150, mlx=-26, mly=152, md="solta", me="solta", frx=22, flx=-20, fry=0, fly=0, hip=0, lean=0)
PAN = dict(mrx=44, mry=70, mlx=-40, mly=84, md="punho", me="punho", frx=34, flx=-32, fry=0, fly=0, hip=4, lean=0)
ARMA = dict(mrx=-40, mry=-128, mlx=70, mly=20, md="punho", me="aberta", frx=52, flx=-52, hip=22, lean=-14, brow=-1, open=.2)
GOLPE = dict(mrx=150, mry=10, mlx=-60, mly=50, md="punho", me="punho", frx=74, flx=-66, hip=30, lean=22, brow=-1, open=.8)
MEDO = dict(mrx=26, mry=-6, mlx=10, mly=0, md="aberta", me="aberta", brow=1, hip=26, frx=14, flx=-14, lean=-8, open=.4)


# ---------- os bichos (o desenho nasceu na versao 2D) ----------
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
                fo(c, curva([(l * 40, -170, 1), (l * 72, -226), (l * 60, -262, 1), (l * 92, -210), (l * 78, -150, 1)]), "FFF4DC", 8)
        fo(c, curva(pts), h, 9, h2, (-24, -14))
        for i in range(olhos):
            xx = (i - (olhos - 1) / 2) * 52 + 10
            r = 25 if olhos > 1 else 36
            c.drawCircle(xx, -132, r, cheio("FFFFFF"))
            c.drawCircle(xx, -132, r, risco(INK, 4.3))
            c.drawCircle(xx + 5, -130, r * .42, cheio(INK))
            if bravo:
                c.drawPath(poli([(xx - r - 6, -132 - r - 8), (xx + r + 6, -132 - r - 8), (xx + r + 4, -132 - r * .2), (xx - r - 4, -132 - r * .7)]), cheio(h))
                c.drawLine(xx - r, -132 - r * .7, xx + r, -132 - r * .25, risco(INK, 4.3))
        q = curva([(-44, -88, 1), (6, -80), (58, -90, 1), (40, -52), (6, -44), (-28, -52)])
        c.drawPath(q, cheio("5A1226"))
        if dente:
            for k in range(4):
                c.drawPath(poli([(-34 + k * 24, -86), (-14 + k * 24, -85), (-24 + k * 24, -62)]), cheio("FFFFFF"))
        c.drawPath(q, risco(INK, 4.3))


def gato3(c, x, y, s, t):
    with em(c, x, y, s):
        q = curva([(-90, -60), (-150, -110), (-130 + 20 * sin(t * 4), -190)], False)
        c.drawPath(q, risco(INK, 40))
        c.drawPath(q, risco("E98AC0", 26))
        for xx in (-60, -20, 40, 74):
            c.drawLine(xx, -50, xx, -6, risco(INK, 38))
            c.drawLine(xx, -50, xx, -8, risco("E98AC0", 24))
        fo(c, curva([(-100, -70), (-60, -140), (50, -140), (100, -80), (70, -30), (-70, -30)]), "E98AC0", 9, "A8558A")
        with em(c, 90, -170 + 4 * sin(t * 5)):
            fo(c, curva([(-74, -20, 1), (-70, -100, 1), (-26, -64), (26, -64), (70, -100, 1), (74, -20, 1), (50, 46), (0, 58), (-50, 46)]), "E98AC0", 9, "A8558A")
            for a, b in ((-34, -8), (34, -8), (0, -40)):
                k = 1 if sin(t * 2 + a) > -.92 else .1
                c.drawPath(oval(a, b, 20, 22 * k), cheio("FFF6A8"))
                c.drawPath(oval(a, b, 20, 22 * k), risco(INK, 3.7))
                c.drawPath(oval(a, b, 5, 16 * k), cheio(INK))
            c.drawPath(curva([(-16, 26), (-6, 34), (0, 26), (6, 34), (16, 26)], False), risco(INK, 3.7))


def gigante(c, x, y, s, t, boca_=.2, triste=0.0, some=0.0, olhar=(0, 0), bracos=((-620, -260), (620, -260)), ferido=0.0):
    """A mentira de oito anos: montanha felpuda com malinhas de viagem penduradas."""
    h, h2 = mistura("EF7B5E", "F3B7A6", triste * .7), mistura("A83E4C", "B87484", triste * .7)
    with em(c, x, y, s):
        with camada(c, a=1 - some):
            for l, (bx, by) in zip((-1, 1), bracos):
                q = curva([(l * 330, -760), (l * 560, -620), (bx, by)], False)
                c.drawPath(q, risco(INK, 166))
                c.drawPath(q, risco(h2, 156))
                fo(c, oval(bx, by, 118, 104), h, 14, h2, (-30, -20))
                for k in range(3):
                    fo(c, curva([(bx - 70 + k * 58, by + 70, 1), (bx - 50 + k * 58, by + 140, 1), (bx - 24 + k * 58, by + 74, 1)]), "FFF4DC", 10)
            for l in (-1, 1):
                fo(c, curva([(l * 260, -1190, 1), (l * 470, -1260), (l * 640, -1080 + 18 * sin(t * 3)), (l * 600, -880 + 26 * sin(t * 3)), (l * 500, -960), (l * 380, -1000, 1)]), h2, 14)
            n = 34
            pts = []
            for i in range(n):
                g = 2 * pi * i / n - pi / 2
                r = 1 + (.07 if i % 2 else -.02) + .008 * sin(t * 4 + i)
                w = 470 + 90 * max(0, sin(g))
                pts.append((w * cos(g) * r, -640 + 640 * sin(g) * r, 1) if i % 2 else (w * cos(g) * r, -640 + 640 * sin(g) * r))
            q = curva(pts)
            fo(c, q, h, 16, h2, (-90, -50))
            with em(c, 40, -1235, 1, 7 + 2 * sin(t * 2)):  # chapeu de viajante
                fo(c, curva([(-190, 0, 1), (-170, -190), (-60, -215), (0, -180), (60, -215), (170, -190), (190, 0, 1)]), "8A5A3A", 14, "5A3628", (-40, 0))
                fo(c, poli([(-188, -62), (188, -62), (192, 0), (-192, 0)]), "FFD23F", 11)
                fo(c, oval(0, 12, 330, 48), "8A5A3A", 14, "5A3628", (0, -12))
            c.drawPath(curva([(-250, -330), (0, -420), (250, -330), (230, -90), (0, -30), (-230, -90)]), cheio(mistura(h, "FFFFFF", .3)))
            for i in range(9):  # tufos
                xx, yy = -340 + (i * 157) % 680, -1000 + (i * 211) % 760
                c.drawPath(curva([(xx - 34, yy), (xx - 10, yy + 34, 1), (xx + 6, yy), (xx + 26, yy + 32, 1), (xx + 44, yy - 4)], False), risco(h2, 13))
            for i, (a, b, h3) in enumerate(((-330, -420, "E8383F"), (300, -520, "F2B544"), (-200, -170, "6C5BB5"), (250, -210, "E98A7A"))):  # malas
                with em(c, a, b, 1.25, 10 * sin(t * 1.6 + i)):
                    c.drawPath(curva([(-22, -40), (-18, -70), (18, -70), (22, -40)], False), risco(INK, 8.1))
                    fo(c, caixa(-62, -42, 62, 46, 12), h3, 10, mistura(h3, INK, .35))
                    c.drawLine(-28, -40, -28, 44, risco(INK, 4.3))
                    c.drawLine(28, -40, 28, 44, risco(INK, 4.3))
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
                c.drawPath(o, risco(INK, 9.3))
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
                    fo(c, poli([(k * 62 - 30, -715), (k * 62 + 30, -715), (k * 62, -715 + 60 + 40 * o)]), "FFF4DC", 9)
                c.restore()
                c.drawPath(q, risco(INK, 9.3))
            else:
                z = 40 if triste > .5 else -20
                c.drawPath(curva([(-110, -640 + z), (0, -640), (110, -640 + z)], False), risco(INK, 11.2))


# ---------- luz e lugares ----------
NOITE = dict(lua=(10, 27, .17), sombra=(0, -2, 15), nuv=.7)
SOBE = {**NOITE, "sombra": (0, -8, 24)}
CASA = dict(lua=(-17, 40, .13), sombra=(0, -1, 12), nuv=.7, ceu=("120C2C", "2E1C60", "5A2E7C", "8A4486"))
MANSO = {**CASA, "amb1": "9280B8", "amb2": "604C88", "sol": "8A78A8", "ceu": ("1C1444", "4A2C7A", "9A5490", "E08A86")}
SALA = dict(L=(-.35, .8, .55), sol="B07A6E", amb1="A08CB8", amb2="6C558E", nev=(30, 90), sombra=(0, 0, 5), tinta="EBDCF0")
SALAN = dict(L=(-.35, .8, .55), sol="5A5296", amb1="7668AA", amb2="4C407C", nev=(30, 90), sombra=(0, 0, 5), tinta="C4BAE8")
G = {}


def g(nome, fn):
    if nome not in G:
        G[nome] = fn()
    return G[nome]


def PRACA(S):
    m, L = g("praca", praca)
    S.malha(m)
    for x, y, z in L:
        S.luz(x, y, z, 9, "FFB65E", .9, halo=1.2)


def comicio():
    m = Malha()
    m.caixa(-.6, 0, -.4, 2.8, .8, 1.8, "8A5638", TABUA)
    m.caixa(-.6, .5, .52, 2.84, .3, .05, "E8383F")
    for y in range(11):  # guindaste
        for s in (-1, 1):
            m.caixa(2.5 + s * .4, y, -5, .12, 1.0, .12, "F2B544")
        m.caixa(2.5, y + .9, -5, .8, .1, .1, "F2B544")
        m.linha((2.1, y, -4.93), (2.9, y + .9, -4.93), .05)
    m.caixa(.2, 11, -5, 7.6, .22, .3, "F2B544"), m.caixa(.2, 11.9, -5, 6.4, .12, .2, "F2B544")
    for i in range(11):
        m.linha((-3.2 + i * .6, 11.2, -4.84), (-2.9 + i * .6, 11.9, -4.84), .05), m.linha((-2.9 + i * .6, 11.9, -4.84), (-2.6 + i * .6, 11.2, -4.84), .05)
    m.caixa(3.6, 10.2, -5, 1.0, 1.0, .9, "7B6B86")
    return m


def vila(aberta=False):
    """A casa da Zuleide, de frente, com vizinhas dos lados e ceu atras."""
    m = Malha()
    m.pol([(-40, 0, 40), (40, 0, 40), (40, 0, -40), (-40, 0, -40)], "7B6B86", PEDRA, 0)
    m.caixa(0, 0, -.55, 30, .1, 1.3, "A793B4", LAJE, mt=LAJE)
    m.caixa(0, 0, -3.6, 5.2, 3.1, 5, "E6CB8A")
    m.caixa(0, 0, -1.08, 5.24, .7, .1, "A8705A")
    yt, yc, L, b = 3.2, 4.7, 2.85, -.65
    m.pol([(-L, yt, b), (L, yt, b), (L - .5, yc, -3.6), (-L + .5, yc, -3.6)], "3F6FA8", TELHA, .03)
    m.pol([(-L, yt - .14, b), (L, yt - .14, b), (L, yt, b), (-L, yt, b)], "28405E", LISO, .02)
    for s in (-1, 1):
        q = [(s * L, yt, b), (s * L, yt, -6.5), (s * (L - .5), yc, -3.6)]
        m.pol(q if s > 0 else q[::-1], "3F6FA8", TELHA, .03)
        janela(m, s * 1.65, 1.1, -1.1, .95, 1.2, acesa=True)
        m.caixa(s * 1.65, .82, -.95, 1.2, .22, .3, "8A5638", TABUA)
        for i in range(4):
            m.bola(s * 1.65 - .42 + i * .28, 1.12, -.92, .12, ("E8486A", "FFD25E", "E98AC0", "F4EFE6")[i], 1, 8)
        for i in range(3):
            casa(m, s * (6.1 + i * 6.1), -1.6, 0, 5.8, 3.3, ("C96A86", "5FA79C", "7F78C4", "D07A56")[(i + (s > 0)) % 4], 1, i + 3 * (s > 0), luz=.35)
    for s in (-1, 1):
        m.caixa(s * .62, .1, -1.05, .16, 2.2, .16, "D9CFE6")
    m.caixa(0, 2.3, -1.05, 1.5, .18, .22, "D9CFE6"), m.caixa(0, 0, -.8, 1.6, .18, .6, "8D7C9C")
    if aberta:
        m.pol([(-.54, .18, -1.07), (.54, .18, -1.07), (.54, 2.3, -1.07), (-.54, 2.3, -1.07)], "FFCF73", ACESO, .02)
        with m.em(-.54, .18, -1.0, -105):
            m.caixa(.5, 0, 0, 1.0, 2.1, .06, "3F8E86", TABUA)
    else:
        m.pol([(-.54, .18, -1.05), (.54, .18, -1.05), (.54, 2.3, -1.05), (-.54, 2.3, -1.05)], "3F8E86", TABUA, .02)
        m.bola(.4, 1.2, -1.0, .05, "FFD25E", 1, 8)
    morro(m, -60, 2, 90, 140, 20)
    return m, [poste(m, -4.3, 1.4, 1), poste(m, 4.3, 1.4, -1)]


def banco():
    m = Malha()
    m.pol([(-40, 0, 40), (40, 0, 40), (40, 0, -40), (-40, 0, -40)], "7B6B86", PEDRA, 0)
    m.caixa(0, 0, -4.2, 8, 4.6, 5, "B9AED0")
    for i in range(3):
        m.caixa(0, 0, -1.3 + .3 * i, 7 - .3 * i, .42 - .14 * i, .6 + .0 * i, "A793B4", LAJE, mt=LAJE)
    for i in range(4):
        m.cilindro(-2.7 + i * 1.8, .3, -1.4, .26, 3.6, "E6DCEE", .22, 14)
    m.caixa(0, 3.9, -1.5, 7.4, .9, 1.0, "D9CFE6")
    m.prisma([(-3.9, 4.8), (3.9, 4.8), (0, 6.2)], -2.2, -1.0, "D9CFE6")
    m.cilindro(0, 5.2, -.98, .02, .02, "FFD25E")
    porta(m, 0, -1.68, 1.4, 2.6, "5E4630")
    for s in (-1, 1):
        for i in range(3):
            casa(m, s * (7.2 + i * 6.1), -2.2, 0, 5.8, 3.4, PAREDES[(i * 3 + (s > 0)) % 8], 1, i + 9, luz=.5)
    morro(m, -60, 3, 90, 140, 20)
    return m


def cenas(V):
    T, som, B, A = V.T, SONS.append, V.boca, Ator

    def pe(S, a, xm, z, t, y=0.0, alfa=1.0, **k):
        k0 = {n: k.pop(n, d) for n, d in dict(larg=1.6, sobe=2.9, desce=.6, sombra=True).items()}

        def d(c):
            if alfa < 1:
                with camada(c, a=alfa):
                    a(c, t, B, **k)
            else:
                a(c, t, B, **k)
        S.papel(xm, y, z, d, larg=k0["larg"], sobe=k0["sobe"], desce=k0["desce"], sombra=k0["sombra"] and alfa > .5)

    def bic(S, x, y, z, s, t, alfa=1.0, extra=None, **k):
        def d(c):
            desenho._l[0] = -1
            with camada(c, a=alfa):
                bichinho(c, 0, 0, s, t, **k)
                if extra:
                    with em(c, 0, 0, s):
                        extra(c)
        if s > .02:
            S.papel(x, y, z, d, larg=.75 * s + .2, sobe=1.2 * s + .2, desce=.5 * s + .1)

    def gig(S, x, z, s, t, y=0.0, **k):
        def d(c):
            desenho._l[0] = -1
            gigante(c, 0, 0, s, t, **k)
        S.papel(x, y, z, d, larg=3.3 * s, sobe=5.9 * s, desce=.6 * s, sombra=False, deita=False, perto=1.0, fig=False)

    def fx(S, x, y, z, fn, r=3.0):
        S.papel(x, y, z, fn, larg=r, sobe=r, desce=r, sombra=False, fig=False, deita=False)

    def fuma(S, x, y, z, t, a, **k):
        if a <= t < a + 1.5:
            fx(S, x, y, z, lambda c: fumaca(c, 0, 0, t, a, **k))

    def pou(S, x, y, z, t, a, h="FFD0E4", h2=ROSA, r=190):
        """O bicho estoura em luz rosa."""
        if a <= t < a + 1.3:
            fx(S, x, y, z, lambda c: (fumaca(c, 0, 0, t, a, n=10, r=62, h="E9C8E8", h2="A87CC0"), estouro(c, 0, 0, t, a, r, h, h2), faiscas(c, 0, 0, t, a, 26, "FFD6E8", .7, 760)))

    def luzinhas(S, x, y, z, t, a, n, larg, alt, dura=3.0, h="FFD6A8"):
        """Pontos de luz que sobem quando um bicho se desfaz."""
        if t < a:
            return

        def d(c):
            for i in range(n):
                q = (t - a - 1.6 * acaso(i, 1)) / dura
                if 0 < q < 1:
                    X, Y_ = ((acaso(i, 2) - .5) * larg + .3 * sin(t * 2 + i)) * UM, -(acaso(i, 3) * alt + 3.2 * q) * UM
                    R = (9 + 14 * acaso(i, 4)) * (1 - q) * (alt / 6 + .4)
                    halo(c, X, Y_, R * 4, h, .6), c.drawCircle(X, Y_, R, cheio("FFF6E0", 1 - q * .6))
        S.papel(x, y, z, d, larg=larg, sobe=alt + 4, desce=.3, sombra=False, fig=False, deita=False)

    C = []
    cena = lambda *a, **k: C.append(Cena(*a, **k))
    crescer = lambda t, *ks: chave(t, *ks)

    # 1. uma mentira na rua: o bicho nasce atras do homem e passa dele
    vb, tm = T("vira bicho"), T("tamanho")
    h1 = T("bicho")
    m1 = A(ATRAS, [(0, {**SOLTO, "mrx": 74, "mry": 40, "smile": .9, "brow": .6}), (.9, dict(mrx=60, mry=0, md="aberta"), .2), (h1 + .1, dict(open=0, smile=-.2, gx=-1, yaw=.2, brow=.9, mrx=20, mry=120), .15), (tm, dict(cab=-16, gy=-1, open=.7, hip=30, lean=10), .3)], fala=[(0, h1)], semente=1)
    w1 = A(MULHER, [(0, {**SOLTO, "dir": -1, "sono": .5, "smile": -.3}), (h1 + .05, {**MEDO, "sono": 0, "gy": -.3}, .12), (tm, dict(gy=-1, open=.9, lean=-18), .3)], semente=2)

    def c1(S, t):
        PRACA(S)
        s = 1.5 * pulo(t, h1, .3) + 1.4 * suave(t, tm - .3, tm) + 2.6 * suave(t, tm + .35, tm + .8) if t >= h1 else 0
        if s:
            bic(S, -1.0 - .1 * s, 0, -1.0 - .2 * s, s, t, h="E9604F", olhos=2, bravo=1, chifre=1, sq=1 + .05 * sin(t * 9))
        fuma(S, -.8, .6, -.9, t, h1, n=9, r=60)
        pe(S, m1, -.45, .1, t), pe(S, w1, .75, .05, t)
    cena(0, c1, [(0, dict(x=.35, y=1.55, z=2.3, ax=-.3, ay=1.5, az=0, lente=36, rol=-3)), (h1 - .1, dict(x=.1, y=1.45, z=2.9, ax=-.2, ay=1.45, az=0, lente=38)), (tm - .1, dict(x=.5, y=1.0, z=4.2, ax=-.05, ay=1.5, az=-.4, lente=46, rol=2)), (5.0, dict(x=.9, y=.55, z=5.6, ax=-.2, ay=2.1, az=-1, lente=52, rol=-3))],
         NOITE, lambda c, S, t: titulo(c, ["MENTIRA", "VIRA BICHO"], W / 2, 330, t, h1 + .1, 180, dura=1.6), treme=[(h1, 22), (tm, 18), (tm + .5, 26)], impacto=[(h1, "FF5C9A", .1)])
    som((h1, "soco_grande", .7)), som((h1 - .15, "vento", .4)), som((tm, "pop", .5)), som((tm + .45, "rugido", .7))

    # 2. barata, gato de tres olhos, promessa no guindaste
    p2, brt, pr, gt, pm, gd = T("“Tô chegando”"), T("barata"), T("“Adorei"), T("gato"), T("Promessa"), T("guindaste")
    dorm = A({**ATRAS, "roupa": "8FB2D6", "calca": "8FB2D6", "sapato": "E2AC82"}, [(0, dict(rot=-90, mrx=100, mry=34, md="punho", mlx=-10, mly=120, frx=16, flx=-6, smile=.6, brow=.5, sono=.7)), (brt, dict(open=.9, brow=1, sono=0, mrx=40, mry=70, wide=1), .15)], fala=[(p2, brt - .4)])
    pres = A(PRES, [(0, {**SOLTO, "mrx": 62, "mry": 20, "mlx": 44, "mly": 24, "md": "punho", "me": "punho", "smile": 1, "brow": .8}), (gt, dict(smile=-.5, gy=.8, gx=.4), .2)], dict(giro=0), fala=[(pr, pr + 1.2)])
    tia = A(TIA, [(0, {**SOLTO, "dir": -1, "smile": 1, "mrx": 40, "mry": 40, "mlx": 30, "mly": 44, "brow": .6}), (gt + .1, dict(gy=.8, open=.8, smile=0, brow=1), .2)])
    pol = A(POLIT, [(0, {**SOLTO, "mrx": 34, "mry": -6, "md": "punho", "mlx": -70, "mly": -100, "me": "aberta", "smile": .9, "brow": .5}), (pm + .7, dict(mlx=-90, mly=-40), .3), (pm + 1.1, dict(mlx=-60, mly=-120), .3)], fala=[(pm, 13.2)])

    def c2(S, t):
        if t < pr:
            S.malha(g("quarto", lambda: quarto("7C6CB0", "7A5048")))
            S.malha(g("camao", lambda: (lambda k: (cama(k, colcha="4F8FB8"), k)[1])(Malha())), .75, 0, -.5, 90)
            S.luz(-1.5, 2.4, -1.4, 4, "8FA0FF", .5)
            pe(S, dorm, .8, -.4, t, y=.02, larg=2.4, sombra=False)
            u = t - brt
            if u > 0:
                x, y = (.1 + .7 * u, .75 + .5 * sin(min(1, u / .3) * pi) * (u < .3)) if u < .8 else (.66 + 1.2 * (u - .8), max(0, .75 - 6 * (u - .8) ** 2))
                bic(S, x, y, .1 + .5 * u, .42 * pulo(t, brt, .15), t, h="9A5B3A", olhos=2, pernas=6, dente=0, extra=lambda c: [c.drawPath(curva([(s * 16, -190), (s * 34, -240 + 8 * sin(t * 30)), (s * 74, -262)], False), risco(INK, 8)) for s in (-1, 1)])
        elif t < pm:
            S.malha(g("sala", sala))
            pe(S, pres, -.75, -.2, t), pe(S, tia, .85, -.3, t)
            k = pulo(t, gt, .25) if t > gt else 0
            if k > .02:
                S.papel(.05, 0, .55, lambda c: gato3(c, 0, 0, .95 * k, t), larg=.9, sobe=1.3, desce=.2)
        else:
            PRACA(S), S.malha(g("comicio", comicio))
            pe(S, pol, -.6, -.3, t, y=.8)
            z_ = .5 * sin(t * 1.7)

            def pend(c):
                desenho._l[0] = -1
                c.rotate(7 * sin(t * 1.7))
                c.drawLine(0, 0, 0, 1500, risco(INK, 14))
                for s in (-1, 1):
                    c.drawLine(0, 1100, s * 330, 1480, risco(INK, 12))
                with em(c, 0, 2560, 5.6):
                    bichinho(c, 0, 0, 1, t, h="6FA8E0", olhos=3, bravo=0, chifre=1)
                c.drawPath(curva([(-330, 1480), (-530, 1880), (-330, 2300), (0, 2440), (330, 2300), (530, 1880), (330, 1480)], False), risco(INK, 30)), c.drawPath(curva([(-330, 1480), (-530, 1880), (-330, 2300), (0, 2440), (330, 2300), (530, 1880), (330, 1480)], False), risco("F4EFE6", 18))
                peca(c, caixa(-46, 1040, 46, 1130, 10), "E8383F", 12, 5, 9)
            S.papel(-1.3, 11, -5, pend, larg=3.6, sobe=.3, desce=10.4, sombra=False, deita=False)
            for i in range(6):
                pessoa(S, i + 3, (1 if i % 2 else -1) * (1.25 + .5 * (i // 2)), 1.5 - .5 * (i // 2), t, modo="festa" if t < gd - .2 else "olha", costas=True, olha=0)
    cena(p2, c2, [(p2, dict(x=1.5, y=1.7, z=3.5, ax=.35, ay=.95, az=-.4, lente=42)), (brt, dict(x=.7, y=1.3, z=2.9, ax=.25, ay=.85, az=-.2, lente=40)), (pr - .02, dict(x=.9, y=.8, z=2.9, ax=.6, ay=.6, az=0, lente=42, rol=3)),
                  (pr, dict(x=-.9, y=1.5, z=4.1, ax=.05, ay=1.2, az=-.2, lente=42, corta=1)), (gt, dict(x=0, y=1.1, z=3.7, ax=.05, ay=1.0, az=0, lente=42)), (pm - .02, dict(x=.2, y=.7, z=2.5, ax=.1, ay=.62, az=.4, lente=38)),
                  (pm, dict(x=.5, y=1.7, z=4.6, ax=-.5, ay=2.0, az=-.4, lente=46, corta=1)), (gd - .3, dict(x=.8, y=1.2, z=5.0, ax=-.4, ay=3.0, az=-2, lente=52)), (gd + .5, dict(x=.8, y=1.0, z=6.4, ax=-.5, ay=5.4, az=-5, lente=62, rol=-3)), (13.4, dict(x=.6, y=1.0, z=6.8, ax=-.5, ay=5.6, az=-5, lente=62))],
         lambda t: SALAN if t < pr else SALA if t < pm else NOITE, corte="flash", treme=[(gd + .1, 12)])
    som((brt, "pop", .7)), som((brt + .3, "passos", .5)), som((gt, "pop", .7)), som((gt + .3, "brilho", .4)), som((pm, "multidao", .6)), som((gd, "metal", .6)), som((gd + .3, "rangido", .7))

    # 3. a Zuleide; o "so vou tomar uma" leva a primeira
    p3, fr, es1 = T("Eu sou a"), T("frigideira"), T("Esse era o")
    ha, r1 = 19.0, 19.35  # golpe: tempo da acao, tempo do video
    zu3 = A(ZU, [(0, {**PAN, "mrx": 30, "mry": 110, "brow": -.5, "smile": .3, "aceso": 0}), (fr - .15, dict(mrx=60, mry=-90, brow=-.8, smile=.7, aceso=1), .25), (18.0, {**PAN, "mrx": 40, "mry": -40, "aceso": .4, "brow": -1, "smile": -.2, "hip": 18}, .25), (18.55, {**ARMA, "aceso": .7}, .25), (ha - .03, {**GOLPE, "aceso": 1}, .09), (ha + .7, {**PAN, "brow": -.4, "smile": .6, "open": 0, "aceso": .4}, .4)], dict(aceso=0))
    mp3 = [(18.6, 18.6), (19.05, 18.9), (19.35, 19.0), (19.9, 19.18), (20.8, 20.5)]

    def cerveja(c):
        with em(c, 104, -110, 1.5, -14):
            caneca(c, 0, {})

    def c3(S, t):
        PRACA(S)
        pe(S, zu3, -.35, 0, t, larg=2)
        if t > 17.6:
            u = prende((t - 17.7) / (18.5 - 17.7))
            v = prende((t - 18.5) / (ha - 18.5))
            if t < ha:
                bic(S, 4.6 - 2.6 * u - 1.2 * v, 1.0 * sin(pi * .55 * v) + .12 * abs(sin(t * 14)) * (v == 0), .05, 1.7, t, h="F2B544", olhos=2, bravo=1, extra=cerveja, ang=-12 * v)
            else:
                q = (t - ha) * 3.4
                if t < ha + .3:
                    bic(S, .85 + q, .9 + q * .8, .05, 1.7 * (1 - .4 * q), t, h="F2B544", olhos=2, ang=70 * q, sq=.7, extra=cerveja)
                pou(S, 1.6, 1.8, .1, t, ha + .28)
    cena(p3, c3, [(p3, dict(x=-1.6, y=.55, z=3.4, ax=-.25, ay=1.35, az=0, lente=44, rol=4)), (15.2, dict(x=.5, y=.8, z=3.0, ax=-.25, ay=1.3, az=0, lente=42)), (fr + .2, dict(x=1.1, y=1.1, z=2.5, ax=-.1, ay=1.5, az=0, lente=42, rol=-3)), (17.75, dict(x=.9, y=1.2, z=2.8, ax=-.1, ay=1.5, az=0, lente=42)),
                  (17.77, dict(x=-1.4, y=.8, z=5.4, ax=.6, ay=1.1, az=0, lente=48, corta=1)), (r1 - .1, dict(x=.5, y=.7, z=4.4, ax=.35, ay=1.3, az=0, lente=46, rol=-4)), (20.0, dict(x=1.9, y=1.0, z=4.9, ax=.75, ay=1.5, az=0, lente=46, rol=3)), (20.8, dict(x=1.9, y=1.1, z=4.9, ax=.5, ay=1.4, az=0, lente=46))], NOITE,
         treme=[(r1, 34)], impacto=[(r1, "FF5C9A", .11)], corte="chicote", mapa=mp3)
    som((p3, "vento", .4)), som((fr, "metal", .7)), som((fr + .05, "brilho", .5)), som((17.8, "rugido", .7)), som((r1 - .3, "vento", .6)), som((r1, "soco_grande", 1.0)), som((r1 + .02, "metal", 1.0)), som((r1 + .7, "pop", .8))

    # 4. o dono da mentira passa vergonha; vem o "te ligo amanha", voando
    r2, hb, es2 = 23.75, 23.4, T("Esse era", 23)
    zu4 = A(ZU, [(0, {**PAN, "mrx": 34, "mry": -96, "smile": .8, "brow": .3, "aceso": .3}), (22.8, dict(gy=-1, brow=-.8, smile=-.2, cab=-14), .15), (23.0, {**ARMA, "aceso": .8, "hip": 50}, .2), (hb - .04, {**GOLPE, "mrx": 90, "mry": -130, "lean": 6, "aceso": 1, "hip": -10, "fry": -40, "fly": -20}, .1), (hb + .6, {**PAN, "smile": .7, "brow": -.3, "cab": 0, "gy": 0, "open": 0, "aceso": .3}, .3)], dict(aceso=.3))
    bar = A(BAR, [(0, {**SOLTO, "dir": -1, "mrx": 40, "mry": 40, "md": "punho", "smile": -.7, "brow": .9, "gy": .5, "sono": .5, "lean": -4})])
    moco = A(MOCO, [(0, {**SOLTO, "dir": -1, "mrx": 44, "mry": 50, "md": "punho", "smile": -.7, "brow": 1, "gx": -.6})])
    mp4 = [(23.2, 23.2), (23.75, 23.4), (24.2, 23.6), (24.7, 24.5)]

    def asas(c):
        for s in (-1, 1):
            a = 40 * sin(12 * C4[0])
            peca(c, curva([(s * 80, -120, 1), (s * 150, -210 - a), (s * 240, -180 - 2 * a, 1), (s * 200, -130 - a), (s * 170, -100, 1), (s * 130, -96), (s * 90, -80, 1)]), "8E6FE0", 9, 3, 5)
    C4 = [0]

    def c4(S, t):
        PRACA(S)
        C4[0] = t
        y = 1.3 * sin(pi * prende((t - 23.1) / .8)) if t < 24 else 0
        pe(S, zu4, -.6, .1, t, y=y, larg=2)
        if t < 22.8:
            fuma(S, .2, 1.4, -.4, t, es1 - .3, n=9, r=60)
            pe(S, bar, .8, -.2, t)
        elif t < es2:
            v = prende((t - 22.75) / (hb - 22.75))
            if t < hb:
                bic(S, 2.8 - 3.0 * v ** 1.3, 5.6 - 2.7 * v ** 1.3, .1, 1.35, t, h="6FA8E0", olhos=1, bravo=1, pernas=2, extra=asas, ang=-20)
            else:
                pou(S, -.1, 3.3, .2, t, hb + .04, "DDF0FF", "6FA8E0")
        else:
            pe(S, moco, .75, -.2, t)
    cena(es1, c4, [(es1, dict(x=1.2, y=1.3, z=3.9, ax=.05, ay=1.3, az=0, lente=44)), (22.74, dict(x=.2, y=1.4, z=3.5, ax=.1, ay=1.35, az=0, lente=44)), (22.76, dict(x=-1.2, y=.4, z=4.6, ax=0, ay=2.3, az=0, lente=54, rol=-6, corta=1)), (r2, dict(x=.2, y=1.0, z=4.2, ax=-.2, ay=2.5, az=0, lente=52, rol=2)), (es2 - .02, dict(x=.9, y=1.2, z=4.6, ax=-.2, ay=1.9, az=0, lente=50)),
                   (es2, dict(x=-.9, y=1.3, z=3.9, ax=.1, ay=1.3, az=0, lente=44, corta=1)), (26.5, dict(x=.1, y=1.45, z=3.4, ax=.1, ay=1.35, az=0, lente=44))], NOITE, treme=[(r2, 30)], impacto=[(r2, "FFC23A", .1)], mapa=mp4)
    som((22.8, "rugido", .5)), som((23.3, "vento", .6)), som((r2, "soco_grande", .9)), som((r2 + .02, "metal", 1.0)), som((r2 + .3, "pop", .6))

    # 5. tres de uma vez, quarenta anos de servico, ate terca
    hs = (26.95, 27.4, 27.85)
    zu5 = A(ZU, [(0, {**PAN, "aceso": .8, "brow": -1})] + sum([[(h - .2, {**ARMA, "aceso": 1}, .12), (h - .04, {**GOLPE, "aceso": 1}, .07)] for h in hs], []) + [(28.25, {**PAN, "mrx": 10, "mry": -60, "aceso": .3, "brow": -.3, "smile": .7, "open": 0}, .2)], dict(aceso=.8))
    q5, at = T("Quarenta anos"), T("Até terça")
    zu5b = A(ZU, [(0, {**PAN, "mrx": 14, "mry": -70, "smile": .8, "brow": .2, "aceso": 0, "yaw": .25}), (at, dict(smile=-.3, brow=.6, gx=-.7), .2), (31.75, dict(gx=.7, open=.3), .2)], dict(aceso=0))

    def c5(S, t):
        PRACA(S)
        if t < q5:
            x = chave(t, (26.5, -3.6), (hs[0], -1.9), (hs[0] + .1, -1.8), (hs[1], 0), (hs[1] + .1, .1), (hs[2], 1.9), (28.3, 2.2))
            cr = {n: v for n, v in corre(t, 22).items() if n in ("frx", "fry", "flx", "fly")} if min(abs(t - h) for h in hs) > .12 and t < hs[2] else {}
            pe(S, zu5, x, 0, t, larg=2, **cr)
            for i, h in enumerate(hs):
                X = -.9 + 1.9 * i
                if t < h:
                    bic(S, X, .1 * abs(sin(t * 12 + i)), 0, 1.2 + .25 * i, t, h=("8FE3C4", "E98AC0", "E9604F")[i], olhos=i + 1, bravo=1, chifre=i == 2)
                pou(S, X + .2, .8, .1, t, h)
        else:
            u = suave(t, q5, at + .1)
            k = corre(t, 7.5, .5) if t < at else {}
            k = {n: v for n, v in k.items() if n in ("frx", "fry", "flx", "fly", "hip")}
            pe(S, zu5b, .4 - .4 * u, -4.5 + 4.6 * u, t, larg=2, **k)
            for i in range(8):
                pessoa(S, i + 30, (1 if i % 2 else -1) * (1.7 + .5 * (i % 3)), -5.6 + 1.0 * (i // 2), t, modo="festa" if t < at else "olha", olha=0)
    cena(26.5, c5, [(26.5, dict(x=-1.6, y=.9, z=4.6, ax=-1.5, ay=1.0, az=0, lente=48, rol=-3)), (hs[1], dict(x=.4, y=.8, z=4.4, ax=.4, ay=1.0, az=0, lente=48, rol=3)), (hs[2] + .1, dict(x=2.6, y=.9, z=4.0, ax=2.2, ay=1.1, az=0, lente=48, rol=-2)), (q5 - .02, dict(x=2.8, y=1.0, z=3.9, ax=2.2, ay=1.1, az=0, lente=48)),
                    (q5, dict(x=-.8, y=.6, z=1.4, ax=.1, ay=1.4, az=-4, lente=46, corta=1)), (at, dict(x=.6, y=1.0, z=3.4, ax=.05, ay=1.25, az=0, lente=44)), (32.5, dict(x=.3, y=1.4, z=2.3, ax=0, ay=1.45, az=0, lente=38))], NOITE, treme=[(h, 24) for h in hs], impacto=[(hs[0], "FF5C9A", .07), (hs[1], "FFC23A", .07), (hs[2], "FF5C9A", .07)], corte="chicote")
    [(som((h, "soco", .9)), som((h + .01, "metal", .8)), som((h + .1, "pop", .5))) for h in hs], som((q5, "multidao", .6)), som((at, "gongo", .5))
    LUTAS.append((17.8, 28.2))

    # 6. o chao treme, o gigante aparece
    p6, ap, ft = T("O chão tremeu"), T("e apareceu"), T("Eu fui com")
    zu6 = A(ZU, [(0, {**PAN, "mrx": 30, "mry": 100, "brow": .8, "aceso": 0}), (ap + .2, dict(cab=-14), .3)], dict(aceso=0))
    zu6b = A(ZU, [(0, {**PAN, "brow": -1, "gy": -.8, "aceso": 0}), (ft + .15, dict(mrx=20, mry=-120, aceso=1, open=.9, hip=24, lean=8), .2)], dict(aceso=0))

    def c6(S, t):
        PRACA(S)
        if t < ap:
            pe(S, zu6, 0, 0, t, larg=2)

            def pedrinhas(c):
                for i in range(16):
                    u = ((t - p6) * 2.4 + acaso(i, 1)) % 1
                    x, y = (acaso(i, 2) - .5) * 700, -(60 + 90 * acaso(i, 3)) * 4 * u * (1 - u)
                    peca(c, poli([(x - 11, y), (x - 4, y - 13), (x + 9, y - 10), (x + 13, y + 2), (x + 2, y + 8)]), "A793B4", 4, 0, 3.4)
            fx(S, 0, .02, .5, pedrinhas, 1.8)
        else:
            y = -15 * (1 - suave(t, ap, ap + 1.1))
            gig(S, 0, -24, 3.5, t, y=y, boca_=.15 + .6 * suave(t, ap + 1.1, ap + 1.4) * (1 - suave(t, ft - .5, ft)), olhar=(0, .8))
            if t < ft:
                pe(S, zu6, -.3, 1.6, t, larg=2, costas=1)
                for i in range(8):
                    pessoa(S, i + 30, (1 if i % 2 else -1) * (1.6 + .55 * (i // 2)), -1.5 - (i % 3), t, modo="medo", k=.7, olha=0, costas=i % 3 == 0)
            else:
                pe(S, zu6b, 0, .4, t, larg=2)
    cena(p6, c6, [(p6, dict(x=.9, y=.25, z=2.6, ax=0, ay=.4, az=0, lente=36, rol=4)), (ap - .02, dict(x=.4, y=.35, z=2.4, ax=0, ay=.7, az=0, lente=36)), (ap, dict(x=.9, y=1.5, z=5.6, ax=0, ay=2.6, az=-4, lente=52, corta=1)), (ap + 1.2, dict(x=.6, y=.7, z=6.2, ax=0, ay=8.0, az=-24, lente=64, rol=-3)), (ft - .02, dict(x=.0, y=.7, z=6.8, ax=0, ay=8.2, az=-24, lente=66)),
                   (ft, dict(x=1.0, y=.35, z=2.9, ax=0, ay=1.7, az=-.5, lente=54, rol=-7, corta=1)), (36.9, dict(x=.3, y=.4, z=2.4, ax=0, ay=1.75, az=-.5, lente=54, rol=-3))], SOBE, treme=[(p6, 26), (p6 + .45, 26), (ap + .3, 30), (ap + 1.1, 36)])
    som((p6, "passo_gigante", 1.0)), som((p6 + .5, "passo_gigante", 1.0)), som((ap + .2, "rugido", .8)), som((ap + 1.1, "rugido", 1.0)), som((ft + .2, "metal", .6)), som((ft + .25, "brilho", .5))

    # 7. a luta com o gigante
    r7, k7, tp, qd = 38.75, 38.3, 39.9, 40.45
    zr = A(ZU, [(0, {**PAN, "mrx": -20, "mry": -100, "aceso": 1, "brow": -1, "open": .7})], dict(aceso=1))
    zj = A(ZU, [(0, {**ARMA, "aceso": 1, "fry": -50, "fly": -20, "open": .9}), (k7 - .04, {**GOLPE, "aceso": 1, "fry": -30, "fly": -50}, .1), (k7 + .5, dict(lean=-20, brow=1, open=.6, mrx=40, mry=-60), .3)], dict(aceso=1))
    zq = A(ZU, [(0, dict(rot=-70, mrx=70, mry=-60, mlx=70, mly=-90, frx=50, flx=-40, fry=-40, brow=1, open=1, aceso=1)), (qd + .1, dict(rot=-86, y=112, mrx=60, mry=90, mlx=-50, mly=90, blink=1, open=.3, fry=0, aceso=.8), .15), (41.1, dict(blink=0, sono=.4), .2)], dict(aceso=1))
    mp7 = [(38.1, 38.1), (r7, k7), (39.15, 38.5), (39.6, 39.4), (tp, tp)]

    def c7(S, t):
        PRACA(S)
        if t < 37.6:
            gig(S, 0, -24, 3.5, t, boca_=.2, olhar=(0, .8))
            u = (t - 36.9) / .7
            k = {n: v for n, v in corre(t, 24).items() if n in ("frx", "fry", "flx", "fly", "hip", "lean")}
            pe(S, zr, -.2, 2.4 - 6.4 * u, t, larg=2, costas=1, **k)
        elif t < qd - .1:
            bt = suave(t, k7, k7 + .1)
            v = suave(t, tp - .35, tp)
            gig(S, .25 * bt * sin(t * 60) * (t < k7 + .25), -24, 3.5, t, boca_=.1 + .5 * suave(t, 39.0, 39.4), olhar=(.5 - .4 * v, -.1), bracos=((-620, -260), (620 - 900 * v, -260 - 900 * v)))
            u = prende((t - 37.6) / (k7 - 37.6))
            if t < k7:
                x, y = 2.6 - 1.7 * u, 5.6 + 5.0 * sin(pi * .5 * u)
            else:
                q = t - k7
                x, y = .9 + .5 * min(q, .8), 10.6 + 1.0 * q - 1.6 * q * q
            if t > tp:
                x, y = x - 30 * (t - tp), y - 14 * (t - tp)
            pe(S, zj, x, -20.6, t, y=y, larg=2, dir=-1, sombra=False, rot=-500 * max(0, t - tp))
            if k7 <= t < k7 + .8:
                fx(S, .3, 11.8, -20.4, lambda c: (estouro(c, 0, 0, t, k7, 330, "FFD0E4", ROSA), faiscas(c, 0, 0, t, k7, 40, "FFD6E8", .8, 1300)), 6)
        else:
            gig(S, 0, -24, 3.5, t, boca_=.2, olhar=(0, .9))
            u = prende((t - qd + .1) / .2)
            v = sai(t, qd + .1, qd + .7)
            pe(S, zq, 1.7 - 1.0 * u - .9 * v, .3, t, y=2.2 * (1 - u), larg=2.2)
            fuma(S, .5, .15, .6, t, qd + .1, n=11, r=70), fuma(S, -.2, .1, .5, t, qd + .4, n=8, r=50)
    cena(36.9, c7, [(36.9, dict(x=.5, y=1.0, z=5.6, ax=0, ay=4.0, az=-24, lente=60, rol=3)), (37.58, dict(x=.1, y=1.3, z=1.6, ax=0, ay=6.2, az=-24, lente=60)), (37.6, dict(x=4.2, y=8.6, z=-12, ax=.7, ay=9.6, az=-23, lente=54, rol=-6, corta=1)), (r7, dict(x=2.2, y=10.6, z=-13.2, ax=.4, ay=10.9, az=-23, lente=50, rol=3)), (39.5, dict(x=.8, y=11.6, z=-12.4, ax=.3, ay=10.8, az=-23, lente=54)), (qd - .12, dict(x=.2, y=11.4, z=-11.6, ax=.0, ay=10.4, az=-23, lente=56, rol=-4)),
                      (qd - .1, dict(x=-1.0, y=.6, z=4.2, ax=.1, ay=.75, az=0, lente=46, rol=5, corta=1)), (41.6, dict(x=-.8, y=.7, z=3.6, ax=-.2, ay=.6, az=0, lente=46))], SOBE, treme=[(r7, 40), (tp, 44), (qd + .1, 30)], impacto=[(r7, "FF5C9A", .12), (tp, "FFC23A", .09)], corte="chicote", mapa=mp7)
    som((36.95, "passos", .7)), som((37.6, "vento", .8)), som((r7, "soco_grande", 1.0)), som((r7 + .02, "metal", 1.0)), som((39.2, "rugido", .8)), som((tp - .2, "vento", .8)), som((tp, "soco_grande", 1.0)), som((qd + .1, "passo_gigante", .8))
    LUTAS.append((36.9, 41.2))

    # 8. a frigideira apaga; ninguem confessa
    p8, apg, bi, ng = T("A frigideira apagou"), T("apagou"), T("Bicho desse"), T("E ninguém")
    zu8 = A(ZU, [(0, {**PAN, "mrx": 74, "mry": 10, "mlx": 30, "mly": 80, "me": "aberta", "hip": 92, "frx": 60, "flx": -50, "gy": .1, "brow": .6, "aceso": 1}), (apg - .5, dict(aceso=.5), .1), (apg - .35, dict(aceso=.9), .1), (apg, dict(aceso=0, brow=1, open=.4), .5), (bi, dict(gy=-1, cab=-10, mrx=40, mry=70, open=0), .3)], dict(aceso=1))
    dedo = [A({**povo_ficha(i), "cabeca": povo_ficha(i)["cabeca"]}, [(0, {**SOLTO, "dir": d, "brow": .8, "mrx": 100, "mry": 10, "md": "aponta", "open": .3, "smile": -.5}), (ng + .8 + .12 * i, dict(dir=-d), .1)], semente=i) for i, d in ((1, 1), (3, -1), (5, 1), (6, -1), (9, -1))]

    def c8(S, t):
        PRACA(S)
        if t < ng:
            gig(S, 1.5 * suave(t, bi, ng), -24, 3.5, t, boca_=.12, olhar=(.2, .7))
            pe(S, zu8, -.2, .3, t, larg=2)
            if t > bi:
                for i in range(8):
                    pessoa(S, i + 30, (1 if i % 2 else -1) * (1.8 + .55 * (i // 2)), -2.4 - (i % 3), t, modo="medo", k=.6, olha=0)
        else:
            for i, (a, x, z) in enumerate(zip(dedo, (-1.15, 1.15, -.42, .45, 0), (0, 0, -.7, -.75, -1.7))):
                pe(S, a, x, z, t)
    cena(p8, c8, [(p8, dict(x=.9, y=1.15, z=2.7, ax=.12, ay=.95, az=.2, lente=38)), (bi - .02, dict(x=.5, y=1.05, z=2.1, ax=.2, ay=.95, az=.2, lente=36)), (bi, dict(x=-1.0, y=.5, z=4.4, ax=.2, ay=4.6, az=-14, lente=58, rol=3, corta=1)), (ng - .02, dict(x=.6, y=.6, z=5.4, ax=.4, ay=5.4, az=-18, lente=62, rol=-2)),
                   (ng, dict(x=-.8, y=1.4, z=4.9, ax=0, ay=1.35, az=-.4, lente=46, corta=1)), (48.4, dict(x=.7, y=1.5, z=4.3, ax=0, ay=1.35, az=-.4, lente=46))], SOBE)
    som((apg, "sopro", .7)), som((bi, "passo_gigante", .7)), som((45.0, "passo_gigante", .7)), som((ng, "multidao", .4)), som((ng + .9, "pop", .4))

    # 9. passa pelo prefeito, pelo banco, para na casa
    p9, pb, pq = T("Ele passou"), T("Passou pelo banco"), T("E parou")
    pre9 = A({**POLIT, "mao_dir": None}, [(0, {**MEDO, "gy": -1, "gx": -.6, "hip": 70}), (p9 + 1.0, dict(gx=.6), .4), (49.6, dict(blink=1, open=0, smile=.5, brow=.6, mrx=16, mry=20, me="punho"), .2)])
    bq9 = A(BANQ, [(0, {**MEDO, "gy": -1, "dir": -1, "hip": 60}), (50.7, dict(gx=.6, open=.8), .3)])
    zu9 = A(ZU, [(0, {**PAN, "mrx": 30, "mry": 100, "dir": 1, "brow": .8, "aceso": 0, "gy": -.7})], dict(aceso=0))

    def VILA(S, aberta=False):
        m, L = g("vila%d" % aberta, lambda: vila(aberta))
        S.malha(m)
        for x, y, z in L:
            S.luz(x, y, z, 7, "FFB65E", .8, halo=1.0)
        S.luz(0, 1.6, .2, 3.2, "FFC878", .9 if aberta else .3)

    def garras(S, t, k=1.0):
        """Maos do gigante na beira do telhado."""
        for s in (-1, 1):
            def d(c, s=s):
                desenho._l[0] = -1
                for i in range(4):
                    x = (i - 1.5) * 74
                    peca(c, curva([(x - 40, -120), (x, -150), (x + 40, -120), (x + 34, 30), (x, 60), (x - 34, 30)]), "EF7B5E", 18, 5, 6)
                    peca(c, curva([(x - 20, 34, 1), (x, 26), (x + 20, 34, 1), (x + 3, 92, 1)]), "FFF4DC", 6, 0, 5)
            S.papel(s * 1.9, 3.35 + 1.6 * (1 - k), -.5, d, larg=.75, sobe=.8, desce=.6, sombra=False, deita=False)

    def c9(S, t):
        if t < pb:
            PRACA(S)
            u = (t - p9) / (pb - p9)
            gig(S, -7 + 12 * u, -14.5, 2.5, t, y=-.4 * abs(sin(t * 6)), boca_=.1, olhar=(.8, .3))
            pe(S, pre9, .2, .3, t, x=3 * sin(t * 44))
        elif t < pq:
            S.malha(g("banco", banco))
            S.papel(0, 4.22, -.98, lambda c: escreve(c, "BANCO", 0, 26, 150, "FFD25E", 14), larg=2, sobe=.6, desce=.4, sombra=False)
            u = (t - pb) / (pq - pb)
            gig(S, -7 + 12 * u, -10.5, 3.7, t, y=.6 - .4 * abs(sin(t * 6)), boca_=.1, olhar=(.8, .3))
            pe(S, bq9, .5, .6, t, x=3 * sin(t * 44))
        else:
            VILA(S)
            u = sai(t, pq - .1, pq + 1.0)
            gig(S, -8 + 8 * u, -11, 2.6, t, y=1.0 * u - .4 * abs(sin(t * 6)) * (1 - u), boca_=.1, olhar=(-.1, .9))
            if t > pq + 1.2:
                garras(S, t, suave(t, pq + 1.2, pq + 1.45))
            pe(S, zu9, -1.35, 2.3, t, larg=2, costas=1 if t < 53.1 else 0, yaw=.3)
    cena(p9, c9, [(p9, dict(x=.9, y=.7, z=4.0, ax=.0, ay=2.6, az=-6, lente=54, rol=-3)), (pb - .02, dict(x=-.4, y=.7, z=4.0, ax=.3, ay=2.8, az=-6, lente=54, rol=2)), (pb, dict(x=-1.0, y=1.0, z=8.4, ax=0, ay=5.0, az=-4, lente=54, rol=3, corta=1)), (pq - .02, dict(x=.8, y=1.0, z=8.0, ax=.2, ay=5.2, az=-4, lente=54)),
                   (pq, dict(x=1.6, y=1.2, z=8.6, ax=-.2, ay=4.2, az=-4, lente=54, rol=-2, corta=1)), (52.5, dict(x=.2, y=.9, z=8.2, ax=0, ay=4.6, az=-5, lente=56)), (54.0, dict(x=-.6, y=.9, z=7.4, ax=0, ay=5.0, az=-6, lente=56))], lambda t: SOBE if t < pb else CASA, treme=[(p9 + .2, 22), (p9 + .9, 22), (pb + .2, 22), (pb + .8, 20), (pq + .3, 24), (pq + 1.45, 30)], corte="chicote")
    [som((x, "passo_gigante", .9)) for x in (p9 + .2, p9 + .9, pb + .2, pb + .8, pq + .3, pq + 1.0)], som((pq + 1.45, "racha", .7)), som((53.2, "coracao", .8))

    # 10. a voz do bicho e a dela
    p10, vz, sp, ja = T("Aí ele falou"), T("E a voz"), T("“Seu pai"), T("Já já")
    zu10 = A(ZU, [(0, {**PAN, "mrx": 24, "mry": 110, "brow": .6, "gy": -.8, "aceso": 0, "yaw": .3}), (vz + .7, dict(brow=1, open=.45, gy=-.2, gx=0, olho=1.12, wide=1), .3)], dict(aceso=0))

    def c10(S, t):
        VILA(S)
        fala = p10 <= t < 59.5
        gig(S, 0, -11, 2.6, t, y=1.0, boca_=.08 + (.6 * B(t) if fala else 0), olhar=(-.1, .7), triste=0)
        garras(S, t)
        pe(S, zu10, -1.1, 2.3, t, larg=2)
    cena(p10, c10, [(p10, dict(x=1.6, y=3.2, z=3.6, ax=0, ay=7.6, az=-11, lente=48, rol=3)), (vz - .02, dict(x=.8, y=4.2, z=2.0, ax=0, ay=8.3, az=-11, lente=46)), (vz, dict(x=-.4, y=1.45, z=4.5, ax=-1.0, ay=1.3, az=2.3, lente=38, corta=1)), (sp - .02, dict(x=-.8, y=1.5, z=3.9, ax=-1.05, ay=1.38, az=2.3, lente=36)),
                     (sp, dict(x=-1.4, y=4.6, z=2.6, ax=0, ay=8.2, az=-11, lente=46, rol=-3, corta=1)), (ja, dict(x=0, y=5.4, z=1.4, ax=0, ay=8.6, az=-11, lente=44)), (59.9, dict(x=.8, y=5.6, z=.4, ax=0, ay=8.8, az=-11, lente=42, rol=2))], CASA, treme=[(p10, 12), (sp, 14)])
    som((p10 + .1, "rugido", .5)), som((vz + .7, "gongo", .5)), som((sp - .1, "coracao", .8)), som((59.4, "coracao", .7))

    # 11. a mentira crescendo no quarto do menino
    p11, td = T("Oito anos eu"), T("E todo dia")
    ps = (td + .1, T("crescia"), T("pouco"))
    zu11 = A(ZUS, [(0, {**SOLTO, "hip": 62, "mrx": 80, "mry": 50, "md": "aberta", "smile": .9, "brow": .6, "lean": 10, "frx": 52, "flx": 20}), (td, dict(mrx=100, mry=30), .3), (64.0, dict(smile=.3), .3)], fala=[(p11, 61.9)])
    dv11 = A(DAVI, [(0, {**SOLTO, "dir": -1, "smile": .9, "brow": .6, "mrx": 40, "mry": 60, "mlx": 20, "mly": 66}), (ps[2], dict(smile=-.2, gx=.6, brow=.5), .3)])

    def c11(S, t):
        S.malha(g("quarto", lambda: quarto("7C6CB0", "7A5048")))
        S.malha(g("camao", lambda: (lambda k: (cama(k, colcha="4F8FB8"), k)[1])(Malha())), .95, 0, -.5, 90)
        S.luz(.2, 2.0, .4, 4.6, "FFC06A", .7)
        s = .05 + .07 * suave(t, p11 + .2, p11 + .5) + sum(d * pulo(t, a, .35) for a, d in zip(ps, (.10, .13, .16)) if t > a)

        def d(c):
            desenho._l[0] = -1
            gigante(c, 0, 0, s, t, boca_=.15, olhar=(.4, .2))
        S.papel(-1.35 + .3 * s, 0, -1.6, d, larg=3.3 * s + .1, sobe=5.9 * s, desce=.3, sombra=True)
        pe(S, zu11, -.35, .1, t)
        e = .8 + .28 * sum(pulo(t, a, .3) for a in ps if t > a) / 3
        pe(S, dv11, .8, -.45, t, y=.2, esc=e, sombra=False)
    cena(p11, c11, [(p11, dict(x=1.0, y=1.4, z=4.2, ax=.05, ay=1.0, az=-.3, lente=42)), (td, dict(x=.3, y=1.3, z=4.7, ax=-.15, ay=1.1, az=-.5, lente=44)), (64.9, dict(x=-.5, y=1.0, z=5.0, ax=-.25, ay=1.4, az=-1, lente=48, rol=-3))], SALAN, corte="flash", treme=[(ps[2], 14)])
    [som((a, "pop", .5 + .15 * i)) for i, a in enumerate(ps)], som((ps[2] + .2, "rugido", .4))

    def dentes(c, t, k):
        """De dentro da boca do bicho: ceu da boca em cima, lingua embaixo. k: quanto fechou."""
        a, b = 250 + 330 * k + 14 * sin(t * 6), H - 260 - 300 * k
        c.drawPath(curva([(-60, -60, 1), (W + 60, -60, 1), (W + 60, a + 120, 1), (W / 2, a - 40), (-60, a + 120, 1)]), cheio("3A0E2A"))
        c.drawPath(curva([(-60, H + 60, 1), (W + 60, H + 60, 1), (W + 60, b - 120, 1), (W / 2, b + 40), (-60, b - 120, 1)]), cheio("5A1430"))
        desenho._l[0] = -1
        peca(c, oval(W / 2, H + 90, 330, 330 + 120 * k), "E0566A", 40, 8, 10)
        for i in range(7):
            x = W * (i + .5) / 7
            d = 40 * abs(i - 3) ** 1.3 * .5
            peca(c, curva([(x - 84, a - 60 + d, 1), (x + 84, a - 60 + d, 1), (x + 18, a + 190 + d), (x, a + 230 + d, 1), (x - 18, a + 190 + d)]), "FFF4DC", 30, 8, 10)
            if i % 2 == 0:
                peca(c, curva([(x - 66, b + 60 - d, 1), (x + 66, b + 60 - d, 1), (x + 14, b - 110 - d), (x, b - 140 - d, 1), (x - 14, b - 110 - d)]), "FFF4DC", 24, 8, 10)

    # 12. a boca em cima da casa; o Davi abre a porta
    p12, pt, ab = T("O bicho abriu"), T("E o Davi"), T("abriu a porta")
    dv12 = A(DAVI, [(0, {**SOLTO, "mrx": 30, "mry": 90, "sono": .5, "yaw": .2}), (ab + .7, dict(sono=0, gy=-1, brow=1, open=.6, cab=-10, md="aberta", me="aberta", mrx=30, mry=60, mlx=-30, mly=60), .3)])
    zc = A(ZU, [(0, {**PAN, "brow": 1, "open": .9, "aceso": 0, "mlx": 60, "mly": 0, "me": "aberta"})], dict(aceso=0))
    vai = lambda t: suave(t, p12, p12 + 1.6)

    def bocarra(S, t, extra=0.0):
        k = vai(t)
        gig(S, 0, -11 + 1.5 * k, 2.6 + .3 * k, t, y=1.0 + .6 * k - extra, boca_=1.15 * k + .06 * sin(t * 5), olhar=(0, 1))
        garras(S, t)

    def c12(S, t):
        VILA(S, t >= ab + .15)
        bocarra(S, t, .8 * suave(t, 68.9, 70.6))
        if t >= ab + .15:
            pe(S, dv12, 0, -.55, t, y=.18)
        if t > 69.75:
            u = (t - 69.75) / .95
            k = {n: v for n, v in corre(t, 22).items() if n in ("frx", "fry", "flx", "fly", "hip", "lean")}
            pe(S, zc, -4.6 + 4.0 * u, .8, t, larg=2, **k)
    cena(p12, c12, [(p12, dict(x=-1.6, y=3.4, z=9.0, ax=0, ay=5.4, az=-6, lente=54, rol=2)), (pt - .02, dict(x=.8, y=5.4, z=7.4, ax=0, ay=6.0, az=-6, lente=54, rol=-3)), (pt, dict(x=.7, y=1.3, z=2.6, ax=0, ay=1.1, az=-.8, lente=42, corta=1)), (68.9, dict(x=.2, y=1.0, z=2.0, ax=0, ay=1.0, az=-.6, lente=40)),
                     (68.95, dict(x=.4, y=5.2, z=5.0, ax=0, ay=1.1, az=-.4, lente=40, rol=-4, corta=1)), (69.7, dict(x=.1, y=4.6, z=4.2, ax=0, ay=1.1, az=-.4, lente=38)), (69.72, dict(x=.6, y=1.0, z=5.6, ax=-1.6, ay=1.2, az=.4, lente=48, rol=4, corta=1)), (70.7, dict(x=.8, y=1.0, z=5.2, ax=-.4, ay=1.3, az=.2, lente=48))], CASA, lambda c, S, t: dentes(c, t, .5 * suave(t, 68.95, 69.7)) if 68.95 <= t < 69.72 else None, treme=[(p12 + .5, 24), (p12 + 1.3, 26), (69.0, 20)])
    som((p12 + .3, "rugido", 1.0)), som((ab + .1, "porta", .8)), som((69.0, "rugido", .8)), som((69.75, "passos", .8)), som((69.3, "coracao", .9))

    # 13. ela entra na frente, larga a frigideira e fala
    p13, lg, fl, sn, mo = T("Eu entrei"), T("larguei"), T("e falei"), T("Seu pai não"), T("Seu pai morreu")
    zu13 = A(ZU, [(0, {**PAN, "mrx": 96, "mry": -20, "mlx": -96, "mly": -20, "me": "aberta", "brow": -.7, "gy": -1, "cab": -10, "aceso": 0, "yaw": .2}), (lg - .1, dict(mrx=80, mry=70, gy=0, cab=0, brow=.5), .4)], dict(aceso=0))
    zu13b = A(ZUS, [(0, {**SOLTO, "mrx": 80, "mry": 70, "md": "aberta", "brow": .6, "yaw": .3}), (fl, dict(yaw=.75, hip=66, frx=44, flx=-44, lean=8, mrx=74, mry=30), .4), (sn + .9, dict(brow=1, gy=.2, choro=.15), .3), (mo - .2, dict(gy=.7, blink=.5, choro=.5), .3), (mo + .35, dict(gy=.0, blink=0, choro=1), .5)], dict(choro=0), fala=[(sn, 76.75)])
    dv13 = A(DAVI, [(0, {**SOLTO, "dir": -1, "brow": .8, "gy": -.5}), (sn, dict(gy=-.1, brow=.5), .3), (mo + .9, dict(brow=.8, gy=.5, smile=-.3), .4), (77.6, dict(gy=0, smile=.1), .4)], semente=2)

    def paneladown(S, t, x=.55, z=1.1):
        """A frigideira cai, quica e fica no chao."""
        u = t - lg - .15
        if u < 0:
            return
        y = max(0, 1.0 - 9 * u * u) if u < .34 else .22 * abs(sin(pi * (u - .34) / .3)) if u < .64 else 0
        S.papel(x, y + .06, z, lambda c: (c.scale(1, .5 if u > .6 else 1), c.rotate(300 * min(u, .6)), panela(c, t, {"aceso": 0})), larg=.6, sobe=.6, desce=.5)

    def c13(S, t):
        VILA(S, True)
        k = suave(t, mo, mo + 1.4)
        gig(S, 0, -9.5 - .5 * k, 2.9 - .2 * k, t, y=-2.4 + 1.2 * k, boca_=1.15 - .95 * k, olhar=(0, 1), triste=.9 * k)
        garras(S, t)
        paneladown(S, t)
        if t < lg:
            pe(S, zu13, -.1, .7, t, larg=2), pe(S, dv13, .35, -.5, t, y=.18)
        else:
            u = suave(t, lg, sn)
            pe(S, zu13b, -.1 - .42 * u, .7 - .3 * u, t, larg=2), pe(S, dv13, .35 + .1 * u, -.5 + .85 * u, t, y=.18 * (1 - u))
    cena(p13, c13, [(p13, dict(x=-.5, y=4.2, z=5.0, ax=0, ay=1.15, az=.3, lente=40, rol=4)), (lg - .02, dict(x=.3, y=3.4, z=4.3, ax=0, ay=1.15, az=.3, lente=38, rol=-2)), (lg, dict(x=1.2, y=.5, z=3.4, ax=.25, ay=.65, az=.7, lente=42, corta=1)), (fl + .1, dict(x=.9, y=.8, z=3.6, ax=.05, ay=.9, az=.4, lente=44)), (sn - .02, dict(x=.7, y=.9, z=3.7, ax=0, ay=.95, az=.4, lente=44)),
                     (sn, dict(x=1.0, y=1.1, z=3.9, ax=0, ay=1.1, az=.4, lente=40, corta=1)), (mo - .1, dict(x=.7, y=1.1, z=2.9, ax=-.25, ay=1.12, az=.4, lente=36)), (76.95, dict(x=.45, y=1.12, z=2.3, ax=-.38, ay=1.12, az=.4, lente=32)), (76.97, dict(x=-.35, y=.95, z=2.3, ax=.42, ay=.95, az=.35, lente=32, corta=1)), (78.5, dict(x=-.15, y=.95, z=2.0, ax=.42, ay=.95, az=.35, lente=30))], CASA, lambda c, S, t: dentes(c, t, .25 + .1 * sin(t * 8)) if t < lg else None, treme=[(p13 + .1, 18), (lg + .49, 10)])
    som((p13 + .1, "vento", .6)), som((lg + .49, "metal", 1.0)), som((lg + .8, "metal", .5)), som((mo + .5, "coracao", .8)), som((77.4, "coracao", .6))

    # 14. o bicho para; "eu sei, vo"
    p14, dd, eq, pq_ = T("O bicho parou"), T("E o Davi disse"), T("E por que"), T("“Porque")
    ab_ = 87.35
    zu14 = A(ZUS, [(0, {**SOLTO, "hip": 66, "frx": 44, "flx": -44, "lean": 8, "mrx": 70, "mry": 40, "md": "aberta", "brow": 1, "choro": 1, "yaw": .75}), (T("três", 80), dict(open=.35, olho=1.1), .3), (eq, dict(open=0, olho=1), .2), (pq_ + 1.2, dict(smile=.4, blink=.3), .4), (ab_, dict(mrx=92, mry=6, mlx=84, mly=30, blink=1, smile=.8, lean=16), .35), (89.2, dict(blink=0, gy=.8, gx=.7, smile=.4), .3)], dict(choro=1), fala=[(eq, 85.0)])
    dv14 = A(DAVI, [(0, {**SOLTO, "dir": -1, "brow": .5, "gy": -.2}), (T("sei,"), dict(mrx=46, mry=60, md="aberta"), .3), (eq, dict(gy=.6, mrx=20, mry=100), .3), (pq_, dict(gy=-.2, smile=.6, brow=.7), .3), (ab_, dict(mrx=70, mry=-10, mlx=64, mly=0, blink=1, smile=1, lean=12), .35), (89.2, dict(blink=0, gy=.6, gx=-.8, smile=.3, brow=.9), .3)], semente=2, fala=[(T("“Eu sei,"), 83.3), (pq_, 87.3)])

    def par(S, t, vira=False):
        u = suave(t, ab_, ab_ + .35)
        pe(S, zu14, -.52 + .16 * u, .4, t, larg=2), pe(S, dv14, .45 - .17 * u, .35, t)

    def c14(S, t):
        VILA(S, True)
        gig(S, 0, -10, 2.7, t, y=-1.2, boca_=0, olhar=(0, 1), triste=1)
        garras(S, t)
        S.papel(.95, .06, 1.1, lambda c: (c.scale(1, .5), c.rotate(180), panela(c, t, {"aceso": 0})), larg=.6, sobe=.4, desce=.4)
        par(S, t)
    cena(p14, c14, [(p14, dict(x=1.2, y=1.0, z=6.6, ax=0, ay=4.4, az=-5, lente=54, rol=-2)), (dd - .02, dict(x=.6, y=1.0, z=6.0, ax=0, ay=4.5, az=-5, lente=54)), (dd, dict(x=-.8, y=1.15, z=3.9, ax=0, ay=1.0, az=.35, lente=42, corta=1)), (81.4, dict(x=0, y=1.0, z=2.8, ax=.4, ay=.92, az=.35, lente=36)), (eq - .02, dict(x=.2, y=.98, z=2.3, ax=.5, ay=.9, az=.35, lente=32)),
                     (eq, dict(x=.3, y=1.1, z=2.8, ax=-.38, ay=.98, az=.4, lente=34, corta=1)), (pq_ - .02, dict(x=.1, y=1.1, z=2.6, ax=-.4, ay=.98, az=.4, lente=33)), (pq_, dict(x=.1, y=1.0, z=2.5, ax=.5, ay=.9, az=.35, lente=34, corta=1)), (86.6, dict(x=.1, y=1.0, z=3.4, ax=.1, ay=1.0, az=.35, lente=38)), (88.5, dict(x=.5, y=1.1, z=3.9, ax=0, ay=1.05, az=.35, lente=42))], CASA)
    som((p14, "sopro", .5)), som((T("“Eu sei,"), "coracao", .6)), som((ab_ + .1, "brilho", .5))

    # 15. a mentira do Davi, pequenininha
    p15, pp, er = T("Aí saiu"), T("Pequenininho"), T("Era a mentira")

    def miudo(S, x, z, t, s=.4, alfa=1.0, y=0.0):
        S.luz(x, y + .3, z + .3, 1.6, "8FE3C4", .5 * alfa, halo=.3 * alfa)
        bic(S, x, y + .05 * abs(sin(t * 7)), z, s, t, alfa=alfa, h="8FE3C4", olhos=1, dente=0, pernas=2, sq=1 + .06 * sin(t * 7))

    def c15(S, t):
        VILA(S, True)
        gig(S, 0, -10, 2.7, t, y=-1.2, boca_=0, olhar=(.1, 1), triste=1)
        garras(S, t)
        par(S, t)
        u = sai(t, p15 + .3, p15 + 1.3)
        if t > p15 + .3:
            miudo(S, .4 + .55 * u, .15 + .55 * u, t)
    cena(p15, c15, [(p15, dict(x=.3, y=.9, z=4.0, ax=.15, ay=.9, az=.35, lente=42)), (90.3, dict(x=.8, y=.6, z=3.7, ax=.45, ay=.7, az=.5, lente=42)), (pp, dict(x=1.2, y=.35, z=2.3, ax=.85, ay=.35, az=.7, lente=36, corta=1)), (er - .02, dict(x=1.0, y=.33, z=1.95, ax=.92, ay=.33, az=.7, lente=32)),
                     (er, dict(x=.1, y=.7, z=4.2, ax=.35, ay=.8, az=.4, lente=42, corta=1)), (94.0, dict(x=.4, y=.8, z=4.3, ax=.35, ay=.85, az=.4, lente=42))], CASA)
    som((p15 + .35, "pop", .6)), som((pp, "boing", .4)), som((er, "brilho", .5))

    # 16. somem os dois: o maior e o mais bonito
    p16, om, eb = T("Naquela noite"), T("O maior"), T("E o mais")
    fim = V.dur
    zu16 = A(ZUS, [(0, {**SOLTO, "hip": 40, "frx": 34, "flx": -34, "lean": 6, "mrx": 80, "mry": 50, "mlx": 60, "mly": 70, "smile": .6, "brow": .7, "gy": -.9, "cab": -10}), (eb - .1, dict(gy=.6, cab=6, gx=.6), .3), (98.7, dict(gy=-.7, cab=-8, smile=1), .4)])
    dv16 = A(DAVI, [(0, {**SOLTO, "dir": -1, "smile": .6, "brow": .7, "gy": -1, "cab": -12, "mrx": 50, "mry": 40}), (eb - .1, dict(dir=1, gy=.4, cab=6, smile=.7), .15), (eb + .5, dict(mrx=50, mry=-70, md="aberta"), .25), (98.9, dict(gy=-.8, cab=-10, smile=1), .4)], semente=2)

    def c16(S, t):
        VILA(S, True)
        k = suave(t, p16 + .9, om + 1.0)
        if k < .99:
            gig(S, 0, -10, 2.7, t, y=-1.2 + 1.2 * k, boca_=0, olhar=(0, .9 - .9 * k), triste=1, some=k)
        if k < .3:
            garras(S, t)
        luzinhas(S, 0, 0, -9.5, t, p16 + .7, 90, 9, 12, 2.6)
        pe(S, zu16, -.36, .4, t, larg=2), pe(S, dv16, .28, .35, t)
        a = 1 - suave(t, eb + .75, eb + 1.6)
        if a > .02:
            miudo(S, .95, .7, t, .4, a, y=.35 * (1 - a))
        luzinhas(S, .95, .1, .7, t, eb + .5, 26, .5, .5, 1.6, "8FE3C4")
    cena(p16, c16, [(p16, dict(x=-1.0, y=1.0, z=7.0, ax=0, ay=4.2, az=-5, lente=56, rol=2)), (om, dict(x=.4, y=.8, z=7.4, ax=0, ay=5.0, az=-6, lente=58)), (eb - .02, dict(x=.9, y=.8, z=7.6, ax=0, ay=5.0, az=-6, lente=58)), (eb, dict(x=.9, y=.55, z=3.7, ax=.45, ay=.7, az=.6, lente=42, corta=1)), (98.9, dict(x=.7, y=.7, z=4.0, ax=.35, ay=.8, az=.5, lente=42)), (fim, dict(x=0, y=1.2, z=7.4, ax=0, ay=2.6, az=-2, lente=50))], lambda t: MANSO if t > om else CASA)
    som((p16 + 1.0, "sopro", .7)), som((p16 + 1.4, "brilho", .8)), som((eb + .8, "brilho", .8)), som((fim - 1.2, "brilho", .4))
    return C
