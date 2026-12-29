"""Objetos e cenarios dos videos. Cada objeto e desenhado em volta de (0,0) e colocado com em(q, x, y, escala, graus)."""
from contextlib import contextmanager

from gente import *  # noqa: F401,F403
from gente import FICHA, INK

S = flat


def afim(x, y, s=1.0, ang=0.0, sx=1.0):
    c, n = math.cos(math.radians(ang)), math.sin(math.radians(ang))

    def f(v, lift):
        a, b = v[:, 0] * s * sx, v[:, 1] * s
        return torch.stack([x + a * c - b * n, y + a * n + b * c], 1)
    return f


@contextmanager
def em(q, x, y, s=1.0, ang=0.0, z=None, sx=1.0):
    w, zz = q.warp, q.z
    q.warp = afim(x, y, s, ang, sx)
    if z is not None:
        q.z = z
    yield q
    q.warp, q.z = w, zz


def suave(t, a, b):
    u = max(0.0, min(1.0, (t - a) / (b - a)))
    return u * u * (3 - 2 * u)


def pulo(t, a, d=.35):
    """0 -> passa de 1 -> 1: entrada de objeto."""
    u = (t - a) / d
    return 0.0 if u <= 0 else 1.0 if u >= 1 else 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2


def bloco(q, g, cor, esc=None, borda=9, corte=None):
    q.add(g.buffer(borda), S(INK))
    q.add(g, S(cor))
    if esc:
        a, b, c, d = g.bounds
        q.add(g.intersection(box(corte if corte is not None else a + (c - a) * .62, b, c, d)), S(esc))


def escrito(q, txt, tam, cor="14181C", y=0, x=0):
    g, l = texto(txt, 0, 0, tam)
    q.add(move(g, x - l / 2, y + tam * .33), S(cor))
    return l


def letreiro(q, x, y, linhas, t, a, cor="F8F7EE", tinta="14181C", tam=64, ang=0, z=6):
    """Cartao que salta na palavra-chave."""
    k = pulo(t, a)
    if k <= .02:
        return
    L = [texto(l, 0, 0, tam)[1] for l in linhas]
    w, h = max(L) / 2 + 40, len(linhas) * tam * .62 + 26
    with em(q, x, y, k, ang, z):
        g = box(-w, -h, w, h).buffer(-14).buffer(14)
        q.add(move(g, 10, 12), S(INK, .8))
        q.add(g.buffer(7), S(INK))
        q.add(g, S(cor))
        for i, l in enumerate(linhas):
            escrito(q, l, tam, tinta, (i - (len(linhas) - 1) / 2) * tam * 1.16)


def impacto(q, x, y, linhas, t, a, cor="FFD23F", tam=170, ang=-4, z=9):
    """Titulo de gibi do gancho: parado na tela (nao no cenario), bate na palavra-chave."""
    if t < a:
        return
    q.tela = True
    k = 1 + .9 * math.exp(-(t - a) * 16)
    with em(q, x, y, k, ang, z):
        gs = []
        for i, l in enumerate(linhas):
            g, w = texto(l, 0, 0, tam, GIBI)
            gs.append(move(g, -w / 2, (i - (len(linhas) - 1) / 2) * tam * .84 + tam * .35))
        g = unary_union(gs)
        b = g.buffer(17)
        q.add(unary_union([move(b, 3 * n, 4 * n) for n in range(1, 6)]), flat("7A1218"))
        q.add(b, S(INK))
        q.add(g, S(cor))
    q.tela = False


def play(q, x, y, r, t, z=None):
    """Botao de play enorme, pulsando."""
    with em(q, x, y, 1 + .05 * math.sin(t * 9), 0, z):
        q.add(Point(0, 0).buffer(r * 2.2), glow("FF5A3A", 0, 0, r * 2.2, r * 2.2, .5))
        bloco(q, Point(0, 0).buffer(r), "D8342C", "8E1B22", 12, r * .3)
        q.add(shape([(-r * .3, -r * .48, 1), (r * .55, 0, 1), (-r * .3, r * .48, 1)]), S("F8F7EE"))


def placa(q, x, y, linhas, ang=0, s=1.0, z=None, cor="E9E4D2", tinta="14181C", tam=70, cabo=520):
    with em(q, x, y, s, ang, z):
        bloco(q, box(-13, 0, 13, cabo), "6B4A2E", "3A2618")
        w = max(texto(l, 0, 0, tam)[1] for l in linhas) / 2 + 38
        h = len(linhas) * tam * .6 + 30
        g = box(-w, -h, w, h)
        bloco(q, g, cor)
        q.add(Polygon([(w * .55, -h), (w, -h), (w, h), (w * .3, h)]), S("2B4A56", .28))
        q.add(box(w - 9, -h, w, h), S("38B8DE"))
        for i, l in enumerate(linhas):
            escrito(q, l, tam, tinta, (i - (len(linhas) - 1) / 2) * tam * 1.12)


def balao(q, x, y, txt, t, a, cor="F8F7EE", s=1.0, lado=-1, z=7, tam=44):
    k = pulo(t, a) * s
    if k <= .02:
        return
    l = texto(txt, 0, 0, tam)[1]
    with em(q, x, y, k, 0, z):
        g = unary_union([box(-l / 2 - 30, -44, l / 2 + 30, 44).buffer(-14).buffer(14), Polygon([(lado * l * .3, 30), (lado * (l * .3 + 46), 84), (lado * l * .3 - lado * 40, 40)])])
        q.add(move(g, 8, 9), S(INK, .7))
        q.add(g.buffer(6), S(INK))
        q.add(g, S(cor))
        escrito(q, txt, tam)


def celular(q, x, y, s=1.0, ang=0, z=None, tela=None, costas=False):
    with em(q, x, y, s, ang, z):
        q.add(Point(0, 0).buffer(330), glow("4CC4EE", 0, 0, 330, 330, .5))
        g = box(-92, -180, 92, 180).buffer(-20).buffer(20)
        bloco(q, g, "10161C")
        q.add(rim(g, -8, 2), S("38B8DE"))
        if costas:
            q.add(box(-66, -154, -4, -92).buffer(-12).buffer(12), S("1E2A33"))
            for a, b in ((-48, -136), (-22, -110)):
                q.add(Point(a, b).buffer(11), S(INK))
        else:
            q.add(box(-78, -158, 78, 158), S("D7F1FA"))
            if tela:
                tela(q)


def moeda(q, x, y, r=34, z=None):
    with em(q, x, y, r / 34, 0, z):
        q.add(Point(0, 0).buffer(40), S(INK))
        q.add(Point(0, 0).buffer(34), S("E0A93A"))
        q.add(Point(0, 0).buffer(25).difference(Point(0, 0).buffer(21)), S("8A5F18"))
        q.add(Point(0, 0).buffer(34).difference(Point(-9, 3).buffer(34)), S("8A5F18"))
        escrito(q, "£", 36, "6A4410")


def estrela(q, x, y, brilho=1.0, z=None, s=1.0, ang=0):
    """Magia dos aprendizes: uma estrela que flutua sobre a mao."""
    P = lambda R, r: Polygon([((R if i % 2 == 0 else r) * math.sin(i * math.pi / 5), -(R if i % 2 == 0 else r) * math.cos(i * math.pi / 5)) for i in range(10)])
    with em(q, x, y, s, ang, z):
        q.add(Point(0, 0).buffer(330), glow("FFD98A", 0, 0, 330 * brilho, 330 * brilho, .5))
        q.add(P(92, 42).buffer(9), S(INK))
        q.add(P(92, 42), S("F6C453"))
        q.add(P(48, 22), S("FFF6D6"))
        for i in range(5):
            a = i * 1.2566 + brilho * 2
            q.add(Point(150 * math.cos(a), 150 * math.sin(a)).buffer(9 * brilho), S("FFF0B8"))


ONDA = lambda x, t, a: a * math.sin(x * .011 - t * 5.5)
CORES = {"trans": ("h", ("5BB9DF", "E99AB3", "EDEFEA", "E99AB3", "5BB9DF")), "argentina": ("h", ("74ACDF", "EDEFEA", "74ACDF")), "russia": ("h", ("EDEFEA", "2B4EA0", "C2342C")),
         "mexico": ("v", ("1F7A4D", "EDEFEA", "B8292F"))}


def bandeira(q, pais, x, y, w=420, t=0.0, ang=0, z=None, mastro=True, s=1.0):
    """Bandeira tremulando. O pano sai para a direita do mastro."""
    h = w * .64

    def ond(g):
        def f(v):
            v = np.array(v)
            v[:, 1] += np.array([ONDA(a, t, 13) * min(1, max(0, a) / 120) for a in v[:, 0]])
            return v
        out = []
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon" and p.area > 1:
                out.append(Polygon(f(p.segmentize(26).exterior.coords)).buffer(0))
        return unary_union(out)
    with em(q, x, y, s, ang, z):
        if mastro:
            bloco(q, box(-9, -h * .5 - 34, 9, h * 2.6), "6E7C84", "2A363D", 6)
            q.add(Point(0, -h * .5 - 42).buffer(15), S("E0A93A"))
        pano = box(0, -h / 2, w, h / 2)
        q.add(ond(pano).buffer(8), S(INK))
        P = lambda g, c: q.add(ond(g.intersection(pano)), S(c))
        star = lambda cx, cy, r: Polygon([(cx + (r if i % 2 == 0 else r * .4) * math.sin(i * math.pi / 5), cy - (r if i % 2 == 0 else r * .4) * math.cos(i * math.pi / 5)) for i in range(10)])
        if pais in CORES:
            o, cs = CORES[pais]
            for i, c in enumerate(cs):
                n = len(cs)
                P(box(0, -h / 2 + i * h / n, w, -h / 2 + (i + 1) * h / n + 1) if o == "h" else box(i * w / n, -h / 2, (i + 1) * w / n + 1, h / 2), c)
            if pais == "argentina":
                P(Point(w / 2, 0).buffer(h * .1), "E0A93A")
            if pais == "mexico":
                P(affinity.scale(Point(w / 2, 0).buffer(h * .12), 1.1, .9), "7A5A2E")
        elif pais == "cuba":
            for i in range(5):
                P(box(0, -h / 2 + i * h / 5, w, -h / 2 + (i + 1) * h / 5 + 1), "24468E" if i % 2 == 0 else "EDEFEA")
            P(Polygon([(0, -h / 2), (h * .87, 0), (0, h / 2)]), "B8292F")
            P(star(h * .28, 0, h * .15), "F4F6F3")
        elif pais == "eua":
            for i in range(9):
                P(box(0, -h / 2 + i * h / 9, w, -h / 2 + (i + 1) * h / 9 + 1), "B02A34" if i % 2 == 0 else "EDEFEA")
            P(box(0, -h / 2, w * .42, h * .06), "22376B")
            for i in range(12):
                P(star(w * (.06 + .1 * (i % 4)), -h * (.42 - .16 * (i // 4)), h * .045), "F4F6F3")
        elif pais == "brasil":
            P(pano, "1F8A4A")
            P(Polygon([(w * .08, 0), (w / 2, -h * .41), (w * .92, 0), (w / 2, h * .41)]), "E9C23A")
            P(Point(w / 2, 0).buffer(h * .22), "22418A")
            P(Point(w * .42, h * .28).buffer(h * .4).difference(Point(w * .42, h * .28).buffer(h * .35)).intersection(Point(w / 2, 0).buffer(h * .22)), "F4F6F3")
        q.add(ond(box(w * .55, -h / 2, w, h / 2)), S("0A1A26", .3))


def pulpito(q, x, y, s=1.0, cor="3A2A20", z=None, emblema="E0A93A"):
    with em(q, x, y, s, 0, z):
        g = Polygon([(-300, 0), (300, 0), (250, 700), (-250, 700)])
        bloco(q, g, cor, "18100C", 11, 110)
        bloco(q, box(-330, -36, 330, 14), cor, "18100C", 10, 150)
        q.add(Point(0, 210).buffer(104), S(INK))
        q.add(Point(0, 210).buffer(92), S(emblema))
        q.add(Point(0, 210).buffer(74), S("12303A"))
        q.add(rim(g, -13, 0), S("38B8DE"))
        for sx in (-1, 1):
            q.add(ink([(sx * 30, -30), (sx * 60, -150), (sx * 20, -220)], 12, (1, 1)), S(INK))
            q.add(affinity.scale(Point(sx * 18, -232).buffer(24), 1, 1.35), S("1A2228"))


def papel(q, x, y, linhas, ang=0, s=1.0, z=None, t=1, a=0, assina=0.0):
    k = pulo(t, a) * s
    if k <= .02:
        return
    with em(q, x, y, k, ang, z):
        g = box(-250, -320, 250, 320)
        q.add(move(g, 12, 14), S(INK, .7))
        bloco(q, g, "EFE6CF", None, 8)
        q.add(Polygon([(110, -320), (250, -320), (250, 320), (10, 320)]), S("4F7484", .25))
        for i, l in enumerate(linhas):
            escrito(q, l, 50, "14181C", -210 + i * 64)
        y1 = -210 + len(linhas) * 64 + 6
        while y1 < 190:
            q.add(box(-190, y1, 190 - (y1 * 7) % 90, y1 + 9), S("9A927C"))
            y1 += 36
        if assina > 0:
            c = spline([(-150, 262), (-110, 215), (-80, 275), (-30, 222), (10, 268), (60, 232), (150, 246)], False, 12)
            n = max(3, int(len(c) * min(1, assina)))
            q.add(ink([tuple(v) for v in c[:n:3]], 9, (1, .4)), S("22418A"))


# ---------- guerra ----------
def jato(q, x, y, s=1.0, ang=0, z=None, fogo=1.0):
    """F-35 visto de cima, nariz para cima."""
    with em(q, x, y, s, ang, z):
        if fogo:
            q.add(affinity.scale(Point(0, 250).buffer(1), 60, 170 * fogo), glow("6FD0FF", 0, 235, 60, 170 * fogo, .95))
        g = Polygon(sym([(0, -290), (16, -262), (40, -150), (62, -90), (74, -40), (232, 88), (236, 128), (92, 122), (86, 160), (150, 222), (148, 250), (52, 236), (34, 214), (0, 214)])).buffer(3)
        q.add(g.buffer(9), S(INK))
        q.add(g, S("55666F"))
        q.add(g.intersection(box(10, -400, 400, 400)), S("26343C"))
        q.add(rim(g, -9, 4), S("5FD0F2"))
        q.add(shape([(0, -224, 1), (15, -170), (12, -112), (0, -92, 1), (-12, -112), (-15, -170)]), S("0E2A3A"))
        q.add(ink([(-5, -205), (-8, -160), (-5, -118)], 6), S("9FE4FA"))
        for sx in (-1, 1):
            q.add(ink([(sx * 60, -60), (sx * 78, 60), (sx * 74, 190)], 5), S(INK))


def explosao(q, x, y, r, u, z=None, sem=0):
    """u de 0 a 1: clarao, bola de fogo, fumaca subindo."""
    if u <= 0:
        return
    with em(q, x, y, 1, 0, z):
        q.add(Point(0, 0).buffer(r * 4), glow("FF9A3A", 0, 0, r * 4, r * 4, .5 * max(0, 1 - u * .8)))
        ab = min(1, u * 5)
        for cam, (cor, k, sobe) in enumerate((("1B262C", 1.25, 1.7), ("2F3B41", 1.0, 1.5), ("B5411C", .92 * (1 - u * .55), .5), ("F08A2C", .7 * (1 - u * .7), .35), ("FFE59A", .42 * (1 - u), .2))):
            if k <= .03 or (cam < 2 and u < .1):
                continue
            bs = []
            for i in range(9):
                a = i * 2.4 + sem + cam
                d = r * (.25 + .5 * ((i * 37 + sem * 13) % 10) / 10) * ab
                bs.append(Point(d * math.cos(a), d * .8 * math.sin(a) - r * u * sobe * (1 + (i % 3) * .5)).buffer(r * k * ab * (.42 + .1 * (i % 4))))
            g = unary_union(bs)
            if cam in (0, 2):
                q.add(g.buffer(9), S(INK))
            q.add(g, S(cor))
            if cam < 2:
                q.add(rim(g, -13, 6), S("2E6F86"))


def drone(q, x, y, s=1.0, ang=0, z=None, t=0):
    with em(q, x, y, s, ang, z):
        as_ = Polygon([(-330, 30), (0, -120), (330, 30), (330, 58), (60, 40), (-60, 40), (-330, 58)])
        bloco(q, as_, "6A7A80", "2C3A41", 9, 40)
        cor = shape(sym([(0, -190), (34, -150), (42, 0), (30, 130), (0, 160)]))
        bloco(q, cor, "8A9AA0", "3A4A52", 9, 6)
        q.add(Point(0, -140).buffer(17), S("0E2A3A"))
        q.add(affinity.scale(Point(0, 168).buffer(1), 86, 9 + 6 * abs(math.sin(t * 40))), S("B9D6DE", .5))
        q.add(rim(as_, -8, 3), S("5FD0F2"))


def galpao(q, x, y, w=300, h=190, z=None, quebrado=0.0, sem=0):
    with em(q, x, y, 1, 0, z):
        h2 = h * (1 - .55 * quebrado)
        topo = [(-w / 2, -h2)] + [(-w / 2 + w * i / 8, -h2 - (46 if quebrado < .5 else 0) * math.sin(math.pi * i / 8) + quebrado * 34 * math.sin(i * 2.3 + sem)) for i in range(1, 8)] + [(w / 2, -h2)]
        g = Polygon([(-w / 2, 0)] + topo + [(w / 2, 0)]).buffer(0)
        bloco(q, g, "2C414B", "14232B")
        q.add(rim(g, -9, 4), S("38B8DE"))
        q.add(box(-w * .26, -h * .5, w * .1, 0).intersection(g), S("0A151B"))
        for i in range(5):
            q.add(box(-w * .26, -h * .5 + i * 20, w * .1, -h * .5 + i * 20 + 4).intersection(g), S("1F3A46"))


def navio(q, x, y, s=1.0, z=None, cor="7A2B22"):
    with em(q, x, y, s, 0, z):
        g = Polygon([(-520, -70), (560, -70), (480, 70), (-460, 70)])
        bloco(q, g, cor, "3A1210", 10, 150)
        bloco(q, box(-440, -250, -290, -72), "C9D3D3", "5E7480", 9, -350)
        for i in range(3):
            q.add(box(-424 + i * 40, -226, -400 + i * 40, -200), S("F2C35B"))
        for i in range(5):
            bloco(q, box(-240 + i * 145, -112, -140 + i * 145, -72), "8A949A", "3A464E", 7)
        escrito(q, "PETRÓLEO", 58, "EDE6D2", 4, 40)


def mapa(q, t=0, z=None, x=540, y=1000, s=1.0):
    """Florida em cima, Cuba embaixo. Fora de escala, so para situar."""
    with em(q, x, y, s, 0, z):
        q.add(box(-1500, -1500, 1500, 1500), S("0A2738"))
        for i in range(16):
            yy = -900 + i * 120
            q.add(ink([(-900 + (i * 173) % 300, yy), (-740 + (i * 173) % 300, yy - 12), (-600 + (i * 173) % 300, yy)], 5), S("16455C"))
            q.add(ink([(200 + (i * 97) % 420, yy + 50), (330 + (i * 97) % 420, yy + 40), (450 + (i * 97) % 420, yy + 50)], 5), S("16455C"))
        fl = shape([(-420, -1100, 1), (180, -1100, 1), (210, -820), (290, -640), (318, -470), (270, -390), (200, -410), (150, -520), (70, -660), (30, -800), (-120, -850), (-420, -860, 1)])
        bloco(q, fl, "33525A", "1D343C", 10, 190)
        q.add(rim(fl, -12, 4), S("38B8DE"))
        cu = shape([(-560, 40), (-470, -40), (-330, -92), (-170, -98), (0, -40), (150, 30), (320, 96), (500, 130), (610, 210), (560, 262), (400, 250), (300, 256), (250, 190), (90, 130), (-60, 50), (-200, 0), (-340, -10), (-470, 60)])
        bloco(q, cu, "4E7A4A", "28462C", 10, 160)
        q.add(rim(cu, -12, 4), S("38B8DE"))
        escrito(q, "FLÓRIDA", 54, "BFD8DE", -960, -60)
        escrito(q, "CUBA", 62, "E9F2E4", 130, 250)
        r = 14 + 5 * math.sin(t * 7)
        q.add(Point(-250, -78).buffer(60), glow("FF5A3A", -250, -78, 60 + r, 60 + r, .9))
        q.add(Point(-250, -78).buffer(r + 5), S(INK))
        q.add(Point(-250, -78).buffer(r), S("FF5A3A"))


# ---------- cenarios fixos (z fundo = -9). Margem larga porque a camera gira ----------
def base(q, parede, y=1500, chao="0A1418"):
    q.warp, q.z = None, -10
    q.add(box(-1400, -1400, 2500, 3400), S(parede))
    q.add(box(-1400, -1400, 2500, 1200), ramp("02080C", 0, 900, 0, -300, .85))
    if chao:
        q.add(box(-1400, y, 2500, 3400), S(chao))
        q.add(box(-1400, y, 2500, y + 5), S("1F4A5C"))
    q.z = -9


def janelona(q, x, y, w, h, sem=1, pers=.45):
    janela(q, x, y, w, h, sem, pers)


def predios(q, y, sem=2, cor="06131C", x0=-1300, x1=2400, alt=(200, 620), luz=.5, z=None):
    if z is not None:
        q.z = z
    g = np.random.RandomState(sem)
    x = x0
    while x < x1:
        w, h = g.randint(110, 230), g.randint(*alt)
        q.add(box(x, y - h, x + w, y + 20), S(cor))
        q.add(box(x + w - 6, y - h, x + w, y + 20), S("1F5870"))
        for i in range(int(h * w / 5200 * luz * 2)):
            a, b = x + 14 + g.randint(0, max(1, (w - 40) // 30)) * 30, y - h + 20 + g.randint(0, max(1, (h - 60) // 40)) * 40
            q.add(box(a, b, a + 13, b + 20), S("F2C35B" if g.rand() < .8 else "7FD0E8"))
        x += w + g.randint(-6, 24)


def estrelas(q, sem=3, n=70, y=900):
    g = np.random.RandomState(sem)
    for _ in range(n):
        q.add(Point(g.randint(-1200, 2300), g.randint(-900, y)).buffer(g.uniform(2, 5)), S("9FD8EC", .8))


def lua(q, x, y, r=120):
    q.add(Point(x, y).buffer(r * 4), glow("6FC8EC", x, y, r * 4, r * 4, .45))
    q.add(Point(x, y).buffer(r), S("DDF1F6"))
    for a, b, c in ((-.3, -.2, .2), (.25, .3, .28), (.1, -.45, .12)):
        q.add(Point(x + a * r, y + b * r).buffer(c * r), S("A9CEDA"))


def castelo(q, x, y, s=1.0, cor="0A1B26", luz="F2C35B"):
    """Castelo generico de torres pontudas."""
    w = q.warp
    q.warp = afim(x, y, s)
    for a, l, h, p in ((-430, 90, 420, 170), (-300, 130, 300, 110), (-150, 100, 560, 230), (0, 220, 380, 0), (170, 90, 660, 260), (300, 140, 330, 120), (430, 80, 480, 190)):
        q.add(box(a - l / 2, -h, a + l / 2, 60), S(cor))
        q.add(box(a + l / 2 - 7, -h, a + l / 2, 60), S("2E8FB4"))
        if p:
            q.add(Polygon([(a - l * .68, -h), (a, -h - p), (a + l * .68, -h)]), S("0D2431"))
            q.add(Polygon([(a, -h - p), (a + l * .68, -h), (a + l * .56, -h)]), S("2E8FB4"))
        for i in range(int(h / 130)):
            q.add(box(a - 9, -h + 50 + i * 110, a + 9, -h + 88 + i * 110), S(luz))
    q.warp = w


def f_castelo(q):
    base(q, "0C2636", 0, None)
    estrelas(q)
    lua(q, 860, 430, 110)
    castelo(q, 470, 1350, 1.35)
    q.add(shape([(-1400, 1340), (-500, 1230), (200, 1330), (900, 1250), (1700, 1320), (2500, 1240), (2500, 3400, 1), (-1400, 3400, 1)]), S("050E14"))


def f_sala(q):
    base(q, "10302F", 1560)
    janelona(q, -160, 480, 420, 520, 8)
    lustre(q, 880, 430, 100)
    for i, (c, w) in enumerate((("0F3A2A", 420), ("12442F", 340), ("16503A", 250), ("1A5C42", 160))):  # arvore de natal
        q.add(Polygon([(1250 - w, 1500 - i * 190), (1250, 1130 - i * 190), (1250 + w, 1500 - i * 190)]), S(c))
    for i in range(22):
        q.add(Point(1000 + (i * 83) % 480, 760 + (i * 137) % 700).buffer(11), S(("E0503A", "F2C35B", "5FD0F2")[i % 3]))


def f_quarto(q):
    base(q, "0B2433", 1600)
    janelona(q, 720, 500, 440, 560, 5, .3)
    for i in range(4):
        q.add(box(-190, 520 + i * 200, 250, 536 + i * 200), S("16303C"))
        for j in range(9):
            q.add(box(-180 + j * 46, 520 + i * 200 - 90 - (j * 37 + i * 11) % 60, -180 + j * 46 + 36, 520 + i * 200), S(("3A2A3C", "1F4452", "5A3A2A", "2A4A3A")[(i + j) % 4]))


def f_biblioteca(q):
    base(q, "161E26", 1700)
    for i in range(6):
        y = 330 + i * 240
        q.add(box(-1300, y, 2400, y + 22), S("2A1C14"))
        q.add(box(-1300, y, 2400, y + 4), S("6B4A2E"))
        for j in range(62):
            h = 130 + (j * 53 + i * 29) % 70
            q.add(box(-1290 + j * 60, y - h, -1290 + j * 60 + 48, y), S(("4A1E22", "1E3A48", "3A3020", "223A2C", "3A2A44")[(i * 3 + j) % 5]))
            q.add(box(-1290 + j * 60 + 8, y - h + 24, -1290 + j * 60 + 40, y - h + 32), S("B98A45", .7))
    q.add(box(-1400, -400, 2500, 2400), S("050B10", .35))
    lustre(q, 200, 420, 80)


def f_rua(q):
    base(q, "0D2838", 1620, "0C171D")
    estrelas(q, 9, 40)
    predios(q, 1620, 6, alt=(700, 1250), luz=.5)
    q.add(box(60, 560, 1020, 640), S("2A1C10"))  # marquise de cinema
    q.add(box(70, 380, 1010, 566), S("E9E4D2"))
    for i in range(20):
        q.add(Point(80 + i * 49, 600).buffer(13), S("FFE59A"))
    q.warp = afim(540, 474)
    escrito(q, "GRANDE ESTREIA", 104, "8E1B22", 0)
    q.warp = None
    q.add(Point(540, 600).buffer(900), glow("F2A74A", 540, 600, 900, 620, .35))


def f_tribunal(q):
    base(q, "1E2A33", 1640, "11191F")
    for i in range(9):
        x = -900 + i * 330
        q.add(box(x, 250, x + 120, 1640), S("3A4C57"))
        q.add(box(x + 76, 250, x + 120, 1640), S("1C2A33"))
        q.add(box(x + 112, 250, x + 120, 1640), S("38B8DE", .8))
        for k in range(3):
            q.add(box(x + 16 + k * 22, 300, x + 22 + k * 22, 1600), S("263742"))
        q.add(box(x - 24, 210, x + 144, 256), S("4A5F6B"))
    q.add(Polygon([(-1000, 210), (540, -260), (2080, 210)]), S("2A3A45"))
    q.add(box(-1400, 180, 2500, 214), S("55707E"))


def f_palco(q):
    base(q, "14202B", 1600, "0C1319")
    for i in range(3):
        x = 100 + i * 440
        q.add(Polygon([(x - 40, -200), (x + 40, -200), (x + 330, 1700), (x - 330, 1700)]), ramp("4F9FC0", x, 1500, x, -100, .32))
    for i in range(15):
        q.add(ink([(-1300 + i * 260, -300), (-1280 + i * 260, 700), (-1310 + i * 260, 1600)], 60, (1, 1)), S("0D161E"))


def f_havana(q):
    base(q, "0E2D42", 0, None)
    estrelas(q, 5, 50, 700)
    lua(q, 210, 420, 80)
    predios(q, 1250, 12, "0A1D29", alt=(120, 420), luz=.35)
    q.add(box(-20, 960, 260, 1250), S("0C2431"))  # cupula do Capitolio de Havana, em silhueta
    q.add(Point(120, 960).buffer(130), S("0C2431"))
    q.add(box(100, 770, 140, 850), S("0C2431"))
    q.add(box(-1400, 1250, 2500, 3400), S("071A26"))
    for i in range(26):
        x, y = -1200 + (i * 353) % 3500, 1290 + (i * 61) % 700
        q.add(ink([(x, y), (x + 90, y - 7), (x + 190, y)], 7), S("1B556F"))


def f_apagao(q):
    base(q, "07141D", 0, None)
    estrelas(q, 5, 90, 800)
    predios(q, 1500, 12, "03090E", alt=(260, 700), luz=0)
    q.add(box(-1400, 1500, 2500, 3400), S("02070A"))


def f_salao(q):
    """Sala de imprensa com cortina azul."""
    base(q, "12294A", 1650, "0B141F")
    for i in range(22):
        q.add(ink([(-1300 + i * 175, -300), (-1290 + i * 175, 700), (-1305 + i * 175, 1650)], 44, (1, 1)), S("0C1D38"))
    q.add(Point(540, 700).buffer(900), glow("5F9FD8", 540, 700, 900, 800, .35))


def f_salao_cuba(q):
    base(q, "3A1A1C", 1650, "150B0C")
    for i in range(22):
        q.add(ink([(-1300 + i * 175, -300), (-1290 + i * 175, 700), (-1305 + i * 175, 1650)], 44, (1, 1)), S("271012"))
    q.add(Point(540, 700).buffer(900), glow("E0905A", 540, 700, 900, 800, .3))


def f_mar(q):
    base(q, "0D2B3D", 0, None)
    estrelas(q, 4, 50, 800)
    lua(q, 830, 480, 90)
    q.add(box(-1400, 1150, 2500, 3400), S("08202E"))
    for i in range(40):
        x, y = -1300 + (i * 353) % 3700, 1180 + (i * 61) % 900
        q.add(ink([(x, y), (x + 100, y - 8), (x + 210, y)], 8), S("1B5C78"))


def f_miami(q):
    base(q, "1A1638", 1620, "100D1E")
    predios(q, 1620, 21, "120F2A", alt=(400, 1000), luz=.8)
    for i, (x, c, w) in enumerate(((-60, "E9509A", 300), (420, "4CD0E0", 360), (930, "F2A74A", 300))):
        q.add(box(x, 620 + i * 60, x + w, 740 + i * 60), S(INK))
        q.add(box(x, 620 + i * 60, x + w, 740 + i * 60).difference(box(x + 10, 630 + i * 60, x + w - 10, 730 + i * 60)), S(c))
        q.add(Point(x + w / 2, 680 + i * 60).buffer(420), glow(c, x + w / 2, 680 + i * 60, 420, 420, .35))
        q.warp = afim(x + w / 2, 680 + i * 60)
        escrito(q, ("CAFÉ", "PEQUENA HAVANA", "CLUB")[i], (84, 38, 84)[i], c)
        q.warp = None


def f_embaixada(q):
    base(q, "10303A", 1600, "0C171D")
    estrelas(q, 7, 30, 500)
    q.add(box(-300, 420, 1380, 1600), S("24434E"))
    q.add(box(1000, 420, 1380, 1600), S("142A33"))
    for i in range(6):
        for j in range(9):
            q.add(box(-240 + j * 180, 490 + i * 170, -130 + j * 180, 590 + i * 170), S("F2C35B" if (i * 5 + j * 3) % 7 == 0 else "0C2029"))
    for i in range(36):
        x = -1100 + i * 90
        q.add(box(x, 1230, x + 14, 1640), S("050B0F"))
        q.add(Polygon([(x - 8, 1230), (x + 7, 1190), (x + 22, 1230)]), S("050B0F"))
    q.add(box(-1200, 1290, 2300, 1304), S("050B0F"))


def f_congresso(q):
    base(q, "102B40", 1500, "0B1A20")
    estrelas(q, 8, 40, 600)
    q.warp = afim(540, 1500, 1.15)
    bloco(q, box(-620, -300, 620, 0), "8FA6AE", "42606C", 8, 260)
    for i in range(14):
        q.add(box(-590 + i * 88, -250, -560 + i * 88, -10), S("C9D8DA" if i < 10 else "5E7C88"))
    bloco(q, box(-230, -460, 230, -300), "A9BCC2", "4F6E7A", 8, 90)
    cu = shape(sym([(0, -820), (110, -790), (185, -690), (205, -560), (210, -460, 1)]))
    bloco(q, cu, "C9D8DA", "5E7C88", 8, 80)
    for i in range(-3, 4):
        q.add(ink([(i * 18, -800), (i * 50, -660), (i * 58, -470)], 6, (1, 1)), S("5E7C88"))
    bloco(q, box(-26, -900, 26, -815), "C9D8DA", "5E7C88", 7, 6)
    q.add(rim(cu, -10, 4), S("38B8DE"))
    q.warp = None


def f_onu(q):
    base(q, "17324A", 1650, "0B141F")
    q.add(box(-1400, 250, 2500, 1300), S("24506E"))
    for i in range(24):
        q.add(box(-1300 + i * 160, 250, -1296 + i * 160, 1300), S("17324A"))
    for r in (300, 230, 160, 90):  # globo com linhas, generico
        q.add(Point(540, 720).buffer(r).difference(Point(540, 720).buffer(r - 9)), S("9FD0E4"))
    for a in range(6):
        c, s_ = math.cos(a * math.pi / 6), math.sin(a * math.pi / 6)
        q.add(ink([(540 - 300 * c, 720 - 300 * s_), (540 + 300 * c, 720 + 300 * s_)], 8, (1, 1)), S("9FD0E4"))


def f_mapa(q):
    q.warp, q.z = None, -10
    q.add(box(-1600, -1600, 2700, 3600), S("0A2738"))
    mapa(q, 0, -9, 540, 1130, 1.0)


def f_hangar(q):
    base(q, "18262D", 1500, "0D161B")
    for i in range(9):
        x = -900 + i * 340
        q.add(ink([(x, 1500), (x + 10, 700), (x + 170, 260)], 40, (1, 1)), S("0C151A"))
    for i in range(4):
        x = -240 + i * 480
        q.add(Polygon([(x - 60, 240), (x + 60, 240), (x + 280, 1500), (x - 280, 1500)]), ramp("E0B45A", x, 1500, x, 240, .3))
        q.add(box(x - 60, 220, x + 60, 246), S("FFE59A"))


__all__ = [n for n in dir() if not n.startswith("__")]
