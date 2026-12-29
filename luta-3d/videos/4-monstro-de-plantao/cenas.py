"""Monstro de plantao, em 3D. Quarto roxo de madrugada, abajur quente. Tufo e feito de poeira de cama; o Dono do Armario e um casaco vazio."""
import desenho
from filme import *

CLIMA = "noite"
FORTE = "monstro pegar plantão tufo serviço armário quinze range trabalho criança cama nada lia biscoito acredita cresce caixa chinelo noite inteiro dono trezentos mesmo janela cobertor olho ele mim você abriu mudou vazia ontem filha"
SONS, LUTAS = [], []
sons = lambda V: SONS
lutas = lambda V: LUTAS
OURO, FRIO = "FFD87A", "8FE0FF"


def fo(c, q, h, b=9, h2=None, desl=(-24, -8)):
    peca(c, q, h, max(7, abs(desl[0]) * .9), b * .45, b * .75, h2)


# ---------- Tufo e Dono (o desenho nasceu na versao 2D) ----------
def felpa(c, x, y, rx, ry, h, h2, t, n=26, borda=9, amp=.085):
    pts = []
    for i in range(n):
        g = 2 * pi * i / n - pi / 2
        r = 1 + (amp if i % 2 else -amp * .45) + .012 * sin(t * 7 + i * 1.9)
        pts.append((x + rx * cos(g) * r, y + ry * sin(g) * r, 1) if i % 2 else (x + rx * cos(g) * r, y + ry * sin(g) * r))
    fo(c, curva(pts), h, borda, h2, (-24, -14))


def corpo_tufo(c, F, p, t):
    h, h2 = F["pele"], "7E68BE"
    b = 10 * sin(t * 4)
    felpa(c, 0, 46, 142, 128, h, h2, t)
    for i, (x, y) in enumerate(((-86, 70), (-60, 120), (70, 128), (-104, 10), (16, 146))):
        c.drawPath(curva([(x - 14, y), (x - 4, y + 13, 1), (x + 4, y), (x + 13, y + 12, 1)], False), risco(h2, 7))
    # meia perdida na cabeca
    q = curva([(-84, -46, 1), (-74, -108), (-30, -160), (-88 + b, -206), (-166 + b * 1.6, -176), (-196 + b * 2, -122), (-158 + b * 2, -104), (-128 + b, -136), (-104, -120), (-112, -90), (-40, -86), (76, -58, 1)])
    q = curva([(-92, -40, 1), (-84, -110), (-50, -170), (-118 + b, -196), (-190 + b * 1.6, -160), (-212 + b * 2, -104), (-170 + b * 2, -88), (-134 + b, -128), (-60, -150), (30, -128), (84, -50, 1), (0, -78)])
    fo(c, q, "F4F0E6", 9, "C9BFD6", (-14, -6))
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
    with em(c, fx, 78, 2.6):
        boca(c, F, p, 0, 0)
    if p.get("curativo"):
        for g in (-38, 38):
            with em(c, 78, 104, .8, g):
                fo(c, caixa(-38, -11, 38, 11, 9), "F6CFA0", 6)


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
        fo(c, caixa(-34, -w * .66, 6, w * .66, 12), "B98A5A", 9, "7A5434")
    if no:
        with em(c, mx, my - barriga * .5):
            fo(c, oval(0, 0, 66, 56), "4B2A5E", 10, "321A44")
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
        fo(c, q, "4B2A5E", 16, "321A44", (-60, 0))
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
                fo(c, curva([(a - 42, b - l * 16, 1), (a, b - 24), (a + 42, b + l * 16, 1), (a, b + 26)]), "E6FF9A", 0)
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


def cab_tufo(c, F, p, t):
    with em(c, 0, 0, .5):
        corpo_tufo(c, F, p, t)


def lapis(c, t, p):
    c.drawLine(-16, 0, 104, 0, risco(INK, 23, 1, "b")), c.drawLine(-12, 0, 100, 0, risco("FFC23A", 15, 1, "b"))
    peca(c, poli([(100, -10), (130, 0), (100, 10)]), "F2D2A8", 3, 0, 3.6)
    peca(c, oval(-16, 0, 8, 9), "FF8AA0", 3, 0, 3.6)


def prancheta(c, t, p):
    c.rotate(-p.get("giro", 0))
    peca(c, caixa(-8, -34, 48, 38, 4), "B9764A", 6, 2, 4)
    c.drawPath(caixa(-1, -26, 41, 32, 2), cheio("FFFFFF")), c.drawPath(caixa(-1, -26, 41, 32, 2), risco(INK, 2.6))
    for i in range(4):
        c.drawLine(6, -14 + i * 12, 34, -14 + i * 12, risco("7E68BE", 3))


TUFO = dict(pele="B7A2EA", roupa="B7A2EA", calca="8E78CE", sapato="7E68BE", pelo="5A4694", cabeca=cab_tufo, alto=.5, largo=1.3, braco=2.2, perna=.8, wbraco=17, wperna=21, ombro=54, cot_dir=-1, tmao=.95, tpe=.8, pescoco=.5)
TUFO_L = {**TUFO, "mao_dir": lapis, "obj_frente": 0}
TUFO_P = {**TUFO, "mao_esq": prancheta}


# ---------- gente ----------
def cab_lia(cabelo, fase=0):
    def f(c, F, p, t):
        b = 3 * sin(t * 5)
        if fase == 0:
            for s in (-1, 1):
                peca(c, curva([(s * 36, -24), (s * 66, -44 + b), (s * 84, -10 + b), (s * 66, 20 + b), (s * 44, 2)]), cabelo, 8)
                peca(c, oval(s * 42, -20, 7, 7), "FFD23F", 3, 0, 3.4)
        elif fase == 1:
            peca(c, curva([(-30, -42), (-60, -6), (-62, 52 + b), (-30, 60), (22, 56), (52, 48 + b), (52, -6), (30, -42)]), cabelo, 12)
        else:
            peca(c, oval(-26, -54, 23, 21), cabelo, 8)
        rosto(c, F, p, t)
        if p.get("costas"):
            peca(c, curva([(0, -54), (36, -44), (53, -10), (50, 34), (0, 44), (-50, 34), (-54, -10), (-36, -44)]), cabelo, 16)
            return
        fx = 24 * p["yaw"] + p["gx"] * 3
        for a, d in ((-27, 13), (-20, 18), (21, 18), (28, 13)):
            c.drawCircle(fx + a, d, 2.1, cheio(escuro(F["pele"], .72)))
        peca(c, curva([(-44, 14, 1), (-52, -10), (-38, -44), (0, -56), (34, -45), (50, -14), (47, 2, 1), (34, -18), (18, -21, 1), (12, -30), (-6, -19, 1), (-12, -28), (-32, -8)]), cabelo, 12)
    return f


def luas(c, t, p):
    for i in range(5):
        for j in range(6):
            c.drawCircle(-42 + i * 20 + (j % 2) * 9, -120 + j * 24, 3.4, cheio("FFFFFF", .85))


def cab_menino(c, F, p, t):
    rosto(c, F, p, t)
    peca(c, curva([(-46, 6, 1), (-50, -30), (-20, -58), (24, -56), (50, -20, 1), (32, -26), (16, -38, 1), (0, -25), (-16, -36, 1), (-34, -6)]), "22141E", 11)


CAB = "C2562E"
LIA = dict(pele="F0B98E", roupa="FFC94D", calca="FFC94D", sapato="F0B98E", pelo="8A3A1E", rosa="E8705A", iris="3E8E5A", peito=luas, cabeca=cab_lia(CAB, 0), wbraco=19, wperna=25, alto=.66, raio=45, largo=.82, tpe=.8, cilio=1, sobr=5)
LIA10 = {**LIA, "cabeca": cab_lia(CAB, 1), "roupa": "8FC7E8", "calca": "8FC7E8", "alto": .76}
LIA12 = {**LIA, "cabeca": cab_lia(CAB, 1), "roupa": "6FC7B2", "calca": "6FC7B2", "alto": .82}
LIAG = dict(pele="F0B98E", roupa="E8606A", calca="3E5FA0", sapato="F4F0E6", pelo="8A3A1E", rosa="E8705A", iris="3E8E5A", cabeca=cab_lia(CAB, 2), cilio=1, manga="curta", largo=.92, peito=lambda c, t, p: (c.drawRect(skia.Rect.MakeLTRB(-18, -92, 34, 40), cheio("FFF4DC")), c.drawRect(skia.Rect.MakeLTRB(-18, -92, 34, 40), risco(INK, 3))))
FILHA = {**LIA, "pele": "B9785A", "roupa": "FF9EC0", "calca": "FF9EC0", "sapato": "B9785A", "cabeca": cab_lia("6A2E22", 0), "pelo": "4A1E18", "iris": "4A2C1A"}
MENINO = dict(pele="8A5636", roupa="7CC4F0", calca="7CC4F0", sapato="8A5636", pelo="22141E", rosa="C9604A", cabeca=cab_menino, wbraco=19, wperna=25, alto=.66, raio=45, largo=.82, tpe=.8, peito=luas)
NOIVO = dict(pele="7A4630", roupa="2E3A5E", calca="2E3A5E", sapato="1D1230", cabeca=cab_curto("1E1420", 8))

SOLTO = dict(mrx=20, mry=150, mlx=-26, mly=152, md="solta", me="solta", frx=22, flx=-20, fry=0, fly=0, hip=0, lean=0)
TS = dict(mrx=34, mry=86, mlx=-34, mly=86, md="solta", me="solta", frx=26, flx=-26, fry=0, fly=0, hip=0, lean=0)
TARMA = dict(mrx=-30, mry=-110, mlx=50, mly=10, md="punho", me="punho", frx=36, flx=-36, hip=14, lean=-12, brow=-1, open=.2)
TGOLPE = dict(mrx=130, mry=0, mlx=-50, mly=30, md="punho", me="punho", frx=46, flx=-44, hip=16, lean=20, brow=-1, open=.8)


# ---------- luz e quarto ----------
MADR = dict(L=(-.45, .8, .55), sol="5A54A0", amb1="6E62AC", amb2="443A78", nev=(30, 90), sombra=(0, -1, 5), tinta="B6ACE8", nevoa="1E1644")
MEDO_ = dict(L=(.5, .7, .55), sol="4A6E58", amb1="54509A", amb2="342C64", nev=(30, 90), sombra=(0, -1, 5), tinta="A8A6DC", nevoa="161038")
DIA = dict(L=(-.45, .8, .55), sol="D2A070", amb1="B09CBC", amb2="86709A", nev=(30, 90), sombra=(0, -1, 5), tinta="F6E4E0", nevoa="B098B8")
G = {}


def g(nome, fn):
    if nome not in G:
        G[nome] = fn()
    return G[nome]


ZF = -2.6
AX = 1.45  # armario


def comodo(tema=0, dia=0, vazio=0):
    p, p2, ch = (("5F62B8", "4C4E9C", "7A5048"), ("C486B8", "A86A9E", "8A5A48"))[tema]
    m = Malha()
    m.pol([(-3.4, 0, 9), (3.4, 0, 9), (3.4, 0, ZF), (-3.4, 0, ZF)], ch, PISO, .02)
    m.pol([(-3.4, 0, ZF), (3.4, 0, ZF), (3.4, 5.6, ZF), (-3.4, 5.6, ZF)], p, LISO, .02)
    m.pol([(-3.4, 0, 9), (-3.4, 0, ZF), (-3.4, 5.6, ZF), (-3.4, 5.6, 9)], p, LISO, .02)
    m.pol([(3.4, 0, ZF), (3.4, 0, 9), (3.4, 5.6, 9), (3.4, 5.6, ZF)], p, LISO, .02)
    for i in range(9):
        m.pol([(-3.2 + i * .75, .2, ZF + .01), (-2.95 + i * .75, .2, ZF + .01), (-2.95 + i * .75, 5.6, ZF + .01), (-3.2 + i * .75, 5.6, ZF + .01)], p2, LISO, 0)
    m.caixa(0, 0, ZF + .04, 6.8, .2, .07, mistura(p, "FFFFFF", .3))
    with m.em(-.55, 0, ZF + .02):
        janela(m, 0, 1.75, 0, 1.1, 1.3, acesa=False, aberta=True, folha="7A4A8E")
        m.pol([(-.55, 1.75, .05), (.55, 1.75, .05), (.55, 3.05, .05), (-.55, 3.05, .05)], "9AD8F6" if dia else "2A2C74", ACESO, .02)
        m.cilindro(0, 1.75, .06, .025, 1.3, "D9CFE6", n=6), m.caixa(0, 2.4, .06, 1.1, .05, .03, "D9CFE6")
    if not vazio:
        for i, (x, h) in enumerate(((-2.3, "FFC94D"), (-1.7, "7CC4B0"))):
            m.caixa(x, 1.95 + .3 * i, ZF + .05, .42, .52, .03, "F4F0E6")
            m.pol([(x - .13, 2.08 + .3 * i, ZF + .08), (x + .13, 2.08 + .3 * i, ZF + .08), (x + .13, 2.34 + .3 * i, ZF + .08), (x - .13, 2.34 + .3 * i, ZF + .08)], h, LISO, .02)
        m.pol([(-1.6, .012, 1.4), (1.5, .012, 1.4), (1.5, .012, -.3), (-1.6, .012, -.3)], ("8E4A9A", "E8708A")[tema], TAPETE, .02)
    return m


def cama_alta(colcha="E8606A", vazia=0):
    """Cama de lado, cabeceira na esquerda, com meio metro de vao embaixo. Vai de x=-1.75 a .35."""
    m = Malha()
    x0, x1, z0, z1 = -1.75, .35, -2.05, -.95
    xm, w, zm = (x0 + x1) / 2, x1 - x0, (z0 + z1) / 2
    m.pol([(x0, 0, z0 + .02), (x1, 0, z0 + .02), (x1, .5, z0 + .02), (x0, .5, z0 + .02)], "191338", LISO, 0)
    m.caixa(xm, .5, zm, w, .13, z1 - z0, "8A5638", TABUA)
    m.caixa(xm, .63, zm, w - .06, .2, z1 - z0 - .04, "EFE6F2")
    for z in (z0 + .06, z1 - .06):
        m.caixa(x0 + .04, 0, z, .1, 1.35, .1, "7A4A34"), m.caixa(x1 - .04, 0, z, .1, 1.02, .1, "7A4A34")
        for x, h in ((x0 + .04, 1.35), (x1 - .04, 1.02)):
            m.bola(x, h + .05, z, .08, "FFD23F", 1, 8)
    m.caixa(x0 + .02, .6, zm, .07, .66, z1 - z0, "8A5638", TABUA), m.caixa(x1 - .02, .55, zm, .07, .38, z1 - z0, "8A5638", TABUA)
    if not vazia:
        m.caixa(x0 + .36, .83, zm, .46, .14, .7, "FFFFFF")
        m.caixa(xm + .32, .66, zm, w - .72, .22, z1 - z0 + .05, colcha)
        m.caixa(xm - .36, .67, zm, .12, .225, z1 - z0 + .06, "FFF4DC")
    m.caixa(-2.25, 0, -2.2, .56, .66, .5, "8A5638", TABUA, "A56A46"), m.caixa(-2.25, .38, -1.94, .42, .18, .03, "6B4028")
    m.cilindro(-2.25, .66, -2.25, .1, .05, "F4E3C8", n=12), m.cilindro(-2.25, .7, -2.25, .03, .22, "F4E3C8", n=8)
    m.cilindro(-2.25, .9, -2.25, .2, .26, "FFDB8A" if not vazia else "8A7A9A", .12, 14, ACESO if not vazia else LISO)
    return m


def armario(ab=0.0, teia=0):
    m = Malha()
    with m.em(AX, 0, 0):
        m.pol([(-.7, .1, -2.5), (.7, .1, -2.5), (.7, 2.6, -2.5), (-.7, 2.6, -2.5)], "0B0616", LISO, 0)
        for s in (-1, 1):
            m.caixa(s * .72, 0, -2.25, .08, 2.6, .6, "8A4E3E", TABUA)
        m.caixa(0, 0, -2.25, 1.5, .12, .62, "7A4236", TABUA), m.caixa(0, 2.55, -2.25, 1.64, .16, .7, "9A5A46")
        m.cilindro(0, 2.7, -2.0, .16, .02, "FFD23F", n=12)
        m.pol([(-.68, .12, -2.0), (.68, .12, -2.0), (.68, .12, -2.5), (-.68, .12, -2.5)], "0B0616", LISO, 0)
        for s in (-1, 1):
            with m.em(s * .69, 0, -1.94, s * 112 * ab):
                m.caixa(-s * .345, .13, 0, .68, 2.42, .05, "A8634C", TABUA)
                for y0, h in ((.32, .85), (1.4, .95)):
                    m.caixa(-s * .345, y0, .03, .46, h, .02, "8E4E3E")
                m.bola(-s * .6, 1.28, .07, .04, "FFD23F", 1, 8)
        if teia:
            for a, b in (((-.7, 2.5), (.0, 1.9)), ((-.7, 2.0), (-.2, 2.5)), ((-.7, 2.25), (-.1, 2.2)), ((-.45, 2.5), (-.35, 1.95))):
                m.linha((a[0], a[1], -1.88), (b[0], b[1], -1.88), .025)
    return m


def relogio(c, t, toca):
    k = 7 * sin(t * 55) * toca
    c.rotate(k)
    for s in (-1, 1):
        c.drawLine(s * 24, -8, s * 32, 2, risco(INK, 9))
        peca(c, oval(s * 26, -98, 17, 14), "FFD23F", 5, 2, 4)
    peca(c, oval(0, -50, 50, 50), "E8505B", 9, 3, 4.4)
    peca(c, oval(0, -50, 38, 38), "FFF8E6", 0, 0, 3.6)
    for i in range(12):
        a = i * pi / 6
        c.drawLine(31 * sin(a), -50 - 31 * cos(a), 35 * sin(a), -50 - 35 * cos(a), risco(INK, 3))
    c.drawLine(0, -50, 19, -47, risco(INK, 6)), c.drawLine(0, -50, 29, -50, risco(INK, 4)), c.drawCircle(0, -50, 4, cheio("E8505B"))


def biscoito(c, x=0, y=0, s=1.0, mord=0):
    with em(c, x, y, s):
        q = oval(0, 0, 24, 24)
        if mord:
            q = skia.Op(q, oval(20, -14, 14, 14), skia.PathOp.kDifference_PathOp)
        peca(c, q, "D9964A", 6, 2, 4)
        for a, b in ((-9, -7), (5, -11), (8, 7), (-7, 10)):
            c.drawCircle(a, b, 3.6, cheio("5A2E1E"))


def prato(c, tem=1, mord=0):
    c.drawPath(oval(0, -5, 48, 13), cheio("EAF2FF")), c.drawPath(oval(0, -5, 48, 13), risco(INK, 4)), c.drawPath(oval(0, -6, 30, 7), risco("A9B8DC", 3))
    if tem:
        biscoito(c, 0, -24, .9, mord)


desenho.P0.update(curativo=0, giro=0)


def cenas(V):
    T, som, B, A = V.T, SONS.append, V.boca, Ator

    def pe(S, a, xm, z, t, y=0.0, alfa=1.0, **k):
        k0 = {n: k.pop(n, d) for n, d in dict(larg=1.5, sobe=2.4, desce=.6, sombra=True, perto=.3).items()}

        def d(c):
            if alfa < 1:
                with camada(c, a=alfa):
                    a(c, t, B, **k)
            else:
                a(c, t, B, **k)
        S.papel(xm, y, z, d, larg=k0["larg"], sobe=k0["sobe"], desce=k0["desce"], sombra=k0["sombra"] and alfa > .5, perto=k0["perto"])

    def fx(S, x, y, z, fn, r=2.0):
        S.papel(x, y, z, fn, larg=r, sobe=r, desce=r, sombra=False, fig=False, deita=False)

    def fuma(S, x, y, z, t, a, **k):
        if a <= t < a + 1.5:
            fx(S, x, y, z, lambda c: fumaca(c, 0, 0, t, a, **k))

    def bate(S, x, y, z, t, a, r=130, h="FFF6D8", h2="FFC23A"):
        if a <= t < a + .8:
            fx(S, x, y, z, lambda c: (estouro(c, 0, 0, t, a, r, h, h2), faiscas(c, 0, 0, t, a, 24, "FFE9A8", .6, 700)), 3)

    def QUARTO(S, t, ab=0.0, tema=0, dia=0, vazio=0, colcha="E8606A", luz=1.0, teia=0):
        S.malha(g("com%d%d%d" % (tema, dia, vazio), lambda: comodo(tema, dia, vazio)))
        S.malha(g("cama%s%d" % (colcha, vazio), lambda: cama_alta(colcha, vazio)))
        q = round(prende(ab) * 24)
        S.malha(g("arm%d%d" % (q, teia), lambda: armario(q / 24, teia)))
        if luz and not vazio:
            S.luz(-2.2, 1.15, -1.7, 3.6, "FFB45E", .85 * luz, halo=.6 * luz)

    def olhos_arm(S, a=1.0, y=1.75, x=AX):
        """Olhos do Dono no escuro do armario."""
        if a > .02:
            for s in (-1, 1):
                S.halo(x + s * .13, y, -2.2, .34, "D8FF7A", .8 * a)
            S.papel(x, y, -2.25, lambda c: [c.drawPath(curva([(s * 36 - 22, -s * 8, 1), (s * 36, -13), (s * 36 + 22, s * 8, 1), (s * 36, 13)]), cheio("E6FF9A", a)) for s in (-1, 1)] and None, larg=.4, sobe=.2, desce=.2, sombra=False, fig=False, deita=False)

    def coberta(S, t, cor_="E8606A", x=-.62, w=.95, alto=.3, puxa=0.0, z=-1.02):
        """Montinho da coberta por cima de quem deita."""
        k = 210 * puxa
        S.papel(x, .84, z, lambda c: (peca(c, curva([(-w * 200 + k, 8, 1), (-w * 190 + k, -alto * 274), (-w * 60 + k * .6, -alto * 274 - 14 + 3 * sin(t * 2)), (w * 130, -alto * 190), (w * 262, 2, 1), (w * 262, 26, 1), (0, 34), (-w * 200 + k, 28, 1)]), cor_, 12, 3, 4),
                                      [c.drawCircle(-w * 150 + k + i * (w * 390 - k) / 8, -22 + 26 * (i % 2) - 10, 6, cheio("FFFFFF", .75)) for i in range(8)]) and None, larg=1.4, sobe=.6, desce=.2, sombra=False)

    def deitado(S, a, t, x=-.86, y=.42, **k):
        pe(S, a, x, -1.35, t, y=y, larg=2, sombra=False, **k)
    DEIT = dict(rot=-90, mrx=20, mry=110, mlx=-10, mly=110, frx=16, flx=-6, blink=1, yaw=.35)
    SENT = dict(frx=50, fry=-70, flx=20, fly=-70, hip=0)

    def don(S, x, z, s, t, y=0.0, **k):
        def d(c):
            desenho._l[0] = -1
            dono(c, 0, 0, s, t, **k)
        S.papel(x, y, z, d, larg=3.4 * s + .2, sobe=5.0 * s, desce=.6 * s, sombra=False, deita=False)

    def manga(S, t, alvo, z=-1.2, aperta=0.0, no=0, y0=1.55):
        """Manga comprida que sai do armario ate alvo (x, y) do mundo."""
        def d(c):
            desenho._l[0] = -1
            with em(c, 0, 0, .5):
                braco_dono(c, (0, -y0 * UM * 2), ((alvo[0] - AX) * UM * 2, -alvo[1] * UM * 2), t, aperta=aperta, no=no)
        S.papel(AX, 0, z, d, larg=4, sobe=3.4, desce=.4, sombra=False, deita=False)

    C = []
    cena = lambda *a, **k: C.append(Cena(*a, **k))

    # 1. do menino para baixo da cama
    nq, pl = T("não quer"), T("Ele está")
    me1 = A(MENINO, [(0, {**SENT, "mrx": 40, "mry": 10, "mlx": 6, "mly": 14, "md": "punho", "me": "punho", "brow": 1, "gy": .6, "gx": .3, "olho": 1.12, "wide": 1, "smile": -.7, "open": .15, "yaw": .3})])
    tu1 = A(TUFO_P, [(0, {**TS, "esc": .5, "hip": 16, "brow": -.4, "mlx": -10, "mly": 40, "yaw": .4}), (nq + .1, dict(brow=.5, smile=1, mrx=60, mry=-70, md="aberta"), .25)], dict(giro=0), semente=2)

    def c1(S, t):
        QUARTO(S, t, colcha="4F8FD0")
        if t < pl:
            pe(S, me1, -.95, -1.45, t, y=.46, sombra=False)
            coberta(S, t, "4F8FD0", x=-.7, w=.9, alto=.16)
        a = suave(t, nq - .15, nq + .2)
        if a > .02:
            S.luz(-.7, .4, -.75, 1.5, "FFB45E", .9 * a)
            pe(S, tu1, -.72, -1.3, t, alfa=a, larg=1, sobe=.55, sombra=False, y=.02)
        if a < .98:
            S.papel(-.72, .27, -1.28, lambda c: [c.drawPath(oval(x, 0, 11, 12 * (1 if t % .9 > .1 else .1)), cheio(h, 1 - a)) for x, h in ((-13, "FFFFFF"), (15, "8FD8F0"))] and None, larg=.3, sobe=.2, desce=.2, sombra=False)
    cena(0, c1, [(0, dict(x=-.2, y=1.6, z=2.5, ax=-.85, ay=1.15, az=-1.4, lente=40, rol=-4)), (1.0, dict(x=-.5, y=1.2, z=2.0, ax=-.8, ay=.95, az=-1.4, lente=40)), (nq + .1, dict(x=-.8, y=.35, z=.7, ax=-.72, ay=.34, az=-1.3, lente=38, rol=2)), (2.8, dict(x=-.65, y=.3, z=.2, ax=-.72, ay=.3, az=-1.3, lente=36))], MADR, treme=[(nq - .1, 14)])
    som((.1, "vento", .4)), som((nq - .3, "vento", .5)), som((nq, "boing", .5))

    # 2. de plantao; Tufo se apresenta
    eu, tu, pg = T("Eu sei porque"), T("Tufo,"), T("O perigo")
    tu2 = A(TUFO_P, [(0, {**TS, "mlx": -4, "mly": 30, "mrx": 60, "mry": -96, "md": "aberta", "brow": -.5, "smile": .7}), (pl + .5, dict(mrx=44, mry=-104), .15), (eu, dict(mrx=20, mry=10, md="aponta", brow=.3), .25), (tu, dict(mrx=90, mry=-60, md="aberta", smile=1, brow=.6), .2), (7.2, dict(mrx=34, mry=80, mlx=-20, mly=50, md="solta"), .3)], dict(giro=0), fala=[(eu, 5.4), (tu, 8.2)], semente=2)

    def c2(S, t):
        QUARTO(S, t, colcha="4F8FD0")
        pe(S, tu2, -.45, .1, t)
    cena(pl, c2, [(pl, dict(x=.4, y=.45, z=2.9, ax=-.45, ay=.62, az=0, lente=36, rol=4)), (eu, dict(x=-.2, y=.6, z=2.5, ax=-.45, ay=.62, az=0, lente=36)), (tu, dict(x=-1.0, y=.6, z=2.3, ax=-.42, ay=.62, az=0, lente=36, rol=-3)), (pg, dict(x=-1.3, y=.9, z=3.0, ax=-.3, ay=.7, az=-.2, lente=40))], MADR,
         lambda c, S, t: (titulo(c, ["DE PLANTÃO!"], W / 2, 420, t, pl + .4, 190, OURO, dura=.9), titulo(c, ["TUFO"], W / 2, 330, t, tu, 230, OURO, dura=2.2), escreve(c, "300 anos de serviço", W / 2, 470, 78, "FFFFFF", 16) if tu + .5 < t < tu + 2.6 else None), corte="flash", treme=[(pl, 12)])
    som((pl, "pop", .6)), som((tu, "brilho", .5))

    # 3. o armario
    mo, tn = T("mora no"), T("Toda noite")

    def c3(S, t):
        QUARTO(S, t, ab=.16 * suave(t, mo, mo + .9), colcha="4F8FD0")
        olhos_arm(S, suave(t, mo + .3, mo + .8))
        dorme(S, t)
    dm = A(MENINO, [(0, DEIT)])

    def dorme(S, t, F=None, cor_="4F8FD0", **k):
        deitado(S, F or dm, t, **k)
        coberta(S, t, cor_)
    cena(pg, c3, [(pg, dict(x=-.4, y=1.3, z=3.4, ax=.6, ay=1.25, az=-2, lente=44, rol=-4)), (mo, dict(x=.6, y=1.3, z=2.2, ax=AX, ay=1.35, az=-2, lente=44)), (tn, dict(x=1.1, y=1.5, z=.8, ax=AX, ay=1.65, az=-2, lente=40, rol=3))], MADR, corte="chicote")
    som((mo + .1, "rangido", .8)), som((mo + .5, "coracao", .8))

    # 4. tres e quinze; ele trabalha
    tq, ra, et, fim4, np_ = T("três e"), T("a porta"), T("E eu trabalho"), 18.75, T("Nunca perdi")
    ga, gb, gc = 15.85, 16.95, 18.05  # lapisada, no na manga, chute na porta
    tu4 = A(TUFO_L, [(0, {**TS, "brow": -.7, "md": "punho", "y": 0}), (et + .1, dict(brow=-1, smile=.5, mrx=20, mry=-70, hip=10), .2), (15.3, TARMA, .2), (ga - .04, TGOLPE, .08), (16.2, dict(mrx=70, mry=-30, mlx=60, mly=-20, open=.4, lean=0, hip=0), .2), (gb - .3, dict(mrx=80, mry=-50, mlx=-60, mly=-60), .15), (gb, dict(mrx=100, mry=30, mlx=-90, mly=30, open=.8, hip=16), .1), (17.5, {**TARMA, "lean": -20}, .2), (gc - .04, dict(frx=90, fry=-60, flx=-20, lean=-26, mrx=-40, mry=20, mlx=-60, mly=20, open=.8), .08), (gc + .5, {**TS, "brow": -.3, "smile": .6, "open": 0}, .3)], semente=2)
    mp4 = [(15.5, 15.5), (15.95, 15.85), (16.2, 15.95), (16.5, 16.5)]

    def c4(S, t):
        if t < ra - .1:
            QUARTO(S, t, colcha="4F8FD0")
            S.papel(-2.12, .67, -2.0, lambda c: relogio(c, t, t > tq), larg=.4, sobe=.5, desce=.1, sombra=True)
            return
        ab = .08 + .3 * suave(t, ra, ra + 1.0) + .5 * suave(t, et + .6, et + .9)
        ab *= 1 - suave(t, gc, gc + .12)
        QUARTO(S, t, ab=ab, colcha="4F8FD0")
        dorme(S, t)
        olhos_arm(S, 1 if t < gc else 0)
        if t < et:
            manga(S, t, (AX - .3 - .35 * suave(t, ra + .4, et), 1.0 + .1 * sin(t * 5)), z=-1.75)
            return
        x = chave(t, (et, -.9), (et + .4, -.15), (15.5, .0), (ga, .25), (17.4, .2), (gc, .72), (gc + .5, .55))
        y = .5 * sin(pi * prende((t - 15.45) / .7)) + .35 * sin(pi * prende((t - 17.65) / .6))
        pe(S, tu4, x, -.35, t, y=y, larg=1.7)
        if t < ga:  # primeira manga vem na direcao da cama
            u = suave(t, 14.9, ga)
            manga(S, t, (AX - .4 - .5 * u, 1.0 + .35 * u), z=-.6)
        elif t < 16.3:
            q = (t - ga) * 3
            manga(S, t, (.75 + .5 * q, 1.35 + 1.0 * q), z=-.6)
        if 16.2 < t < gc + .05:
            u = suave(t, 16.2, 16.6)
            v = suave(t, gb + .1, gc)
            manga(S, t, (AX - 1.0 * u + .7 * v, 1.0 - .1 * u), z=-.6, no=t > gb, aperta=1)
        bate(S, .85, 1.25, -.3, t, ga), bate(S, .75, 1.1, -.3, t, gb, 90, "E9DDFF", "B7A2EA"), bate(S, AX, 1.2, -1.6, t, gc, 170)
        fuma(S, AX, .2, -1.5, t, gc, n=10, r=50)
    cena(tn, c4, [(tn, dict(x=-1.2, y=1.3, z=1.2, ax=-2.05, ay=.85, az=-2, lente=40, rol=4)), (tq, dict(x=-1.8, y=1.0, z=-.6, ax=-2.12, ay=.86, az=-2, lente=34)), (ra - .12, dict(x=-1.95, y=.95, z=-.9, ax=-2.12, ay=.86, az=-2, lente=32)),
                  (ra - .1, dict(x=-.5, y=1.0, z=2.6, ax=.95, ay=1.2, az=-2, lente=44, rol=-4, corta=1)), (et - .02, dict(x=.3, y=1.1, z=1.8, ax=1.15, ay=1.25, az=-2, lente=44)),
                  (et, dict(x=-1.0, y=.5, z=2.8, ax=-.25, ay=.7, az=-.4, lente=44, corta=1)), (15.4, dict(x=-.6, y=.6, z=3.6, ax=.35, ay=.95, az=-.5, lente=46)), (ga + .1, dict(x=1.0, y=.7, z=3.0, ax=.5, ay=1.05, az=-.5, lente=46, rol=4)), (gb, dict(x=.2, y=.9, z=2.9, ax=.55, ay=.9, az=-.5, lente=44, rol=-3)), (gc, dict(x=-.6, y=.7, z=3.4, ax=.85, ay=1.05, az=-1, lente=48, rol=3)), (18.7, dict(x=-.2, y=.8, z=3.2, ax=.9, ay=1.0, az=-1, lente=46))], MADR,
         treme=[(ga + .1, 28), (gb, 16), (gc, 36)], impacto=[(ga + .1, "8FE0FF", .1), (gc, "FFC23A", .09)], mapa=mp4)
    som((tn + .2, "coracao", .5)), som((tq, "metal", .5)), som((tq + .2, "metal", .4)), som((ra, "rangido", 1.0)), som((et, "gongo", .5)), som((15.3, "vento", .6)), som((ga + .1, "soco_grande", .9)), som((16.3, "vento", .5)), som((gb, "boing", .7)), som((gc, "porta", 1.0)), som((gc, "soco_grande", .8))
    LUTAS.append((14.9, 18.7))

    # 5. nunca perdeu uma crianca; de manha, "tem um monstro"
    dv, mt, dn = T("E de manhã"), T("“Mãe,"), T("De nada")
    tu5 = A(TUFO_L, [(0, {**TS, "smile": .7, "brow": -.2, "mrx": 40, "mry": 60, "lean": -6, "gx": -.4}), (np_ + .8, dict(mrx=24, mry=-20, md="punho"), .2)], semente=2)
    tu5b = A(TUFO, [(0, {**TS, "esc": .5, "hip": 34, "sono": 1, "brow": .3, "smile": -.3, "curativo": 1, "mrx": 30, "mry": 50, "yaw": .3}), (mt + .3, dict(gy=-.9), .2), (dn, dict(gy=0, brow=-.4, smile=-.2), .15), (dn + .5, dict(gx=.0, brow=.5, open=0), .2)], fala=[(dn, 25.3)], semente=5)
    me5 = A(MENINO, [(0, {**SOLTO, "dir": 1, "brow": 1, "gy": -.3, "mrx": 40, "mry": 60}), (mt, dict(mrx=-50, mry=40, md="aponta", open=.8, olho=1.1), .2)], fala=[(mt, 24.5)], semente=3)

    def c5(S, t):
        if t < dv:
            QUARTO(S, t, colcha="4F8FD0")
            dorme(S, t)
            pe(S, tu5, .85, -.9, t)
            return
        QUARTO(S, t, dia=1, colcha="4F8FD0", luz=0)
        S.luz(-.55, 2.4, -1.6, 5, "FFE0A0", .6)
        S.luz(-.7, .35, -.7, 1.4, "D9C8FF", .5)
        pe(S, tu5b, -.75, -1.3, t, y=.02, larg=1, sobe=.55, sombra=False)
        if t < dn:
            pe(S, me5, .2, -.1, t)
    cena(np_, c5, [(np_, dict(x=1.6, y=.7, z=2.4, ax=.7, ay=.75, az=-1, lente=42, rol=-3)), (dv - .02, dict(x=.6, y=.8, z=2.2, ax=.7, ay=.75, az=-1, lente=42)), (dv, dict(x=.9, y=1.0, z=3.6, ax=-.2, ay=.85, az=-.8, lente=44, corta=1)), (dn - .02, dict(x=-.2, y=.7, z=3.1, ax=-.25, ay=.75, az=-.8, lente=44)), (dn, dict(x=-.6, y=.34, z=.75, ax=-.74, ay=.32, az=-1.3, lente=36, corta=1)), (26.0, dict(x=-.75, y=.32, z=.35, ax=-.74, ay=.3, az=-1.3, lente=34))], lambda t: MADR if t < dv else DIA)
    som((np_, "sopro", .4)), som((dv, "sino", .3)), som((dn, "pop", .5))

    # 6. a Lia e o biscoito
    li, gr, bi_ = T("Até que veio"), T("Ela não"), T("Ela deixava")
    lia1 = A(LIA, [(0, {**SENT, "gx": .3, "gy": .8, "brow": .6, "smile": .6, "lean": 16, "mrx": 50, "mry": 60, "mlx": 10, "mly": 66, "yaw": .5}), (gr, dict(smile=1, mrx=70, mry=-40, md="aberta"), .25), (gr + .5, dict(mrx=60, mry=-70), .2)])
    lia2 = A(LIA, [(0, {**SOLTO, "dir": -1, "hip": 70, "frx": 40, "flx": -36, "lean": 26, "mrx": 76, "mry": 60, "mlx": 60, "mly": 70, "md": "aberta", "smile": 1, "gy": .5, "yaw": .7})])
    tu6 = A(TUFO, [(0, {**TS, "esc": .5, "hip": 16, "gx": .6, "brow": .7, "open": .25, "mrx": 40, "mry": 60}), (bi_ + .7, dict(mrx=110, mry=40, md="aberta", smile=1), .3)], semente=2)

    def c6(S, t):
        QUARTO(S, t)
        S.luz(-.7, .4, -.7, 1.6, "FFB45E", .8)
        if t < bi_:
            pe(S, lia1, -.75, -1.4, t, y=.46, sombra=False)
            coberta(S, t, x=-.55, w=.85, alto=.15)
            if t > gr:
                pe(S, tu6, -.72, -1.3, t, y=.02, larg=1, sobe=.55, sombra=False, gx=0, gy=-.8)
        else:
            u = suave(t, bi_ + .1, bi_ + .6)
            pe(S, tu6, -.85, -1.2, t, y=.02, larg=1.1, sobe=.55, sombra=False)
            S.papel(.12 - .32 * u, 0, -.6, lambda c: prato(c), larg=.25, sobe=.25, desce=.1)
            pe(S, lia2, .62, -.5, t)
    cena(li, c6, [(li, dict(x=.4, y=1.5, z=1.9, ax=-.65, ay=1.15, az=-1.4, lente=42, rol=3)), (gr, dict(x=-.2, y=1.1, z=2.2, ax=-.65, ay=.95, az=-1.4, lente=44)), (bi_ - .02, dict(x=-.5, y=.8, z=2.4, ax=-.68, ay=.8, az=-1.3, lente=44)), (bi_, dict(x=.1, y=.5, z=2.7, ax=-.02, ay=.5, az=-.8, lente=42, rol=-3, corta=1)), (31.1, dict(x=-.3, y=.4, z=2.3, ax=-.08, ay=.42, az=-.8, lente=42))], MADR, corte="flash")
    som((li, "brilho", .5)), som((bi_ + .3, "pop", .5))

    # 7. monstro vive do que a crianca acredita; crianca cresce
    mv, cr, dz, on, do_ = T("Mas monstro"), T("E criança"), T("Com dez"), T("Com onze"), T("Com doze")
    tu7 = A(TUFO, [(0, {**TS, "mrx": 44, "mry": -20, "md": "punho", "smile": 1, "brow": .6, "open": .3}), (32.6, dict(brow=.4, smile=.6, open=0), .3), (cr, dict(gy=-.9, gx=.6, brow=.9, smile=-.4, mrx=34, mry=86, md="solta"), .3)], semente=2)
    lia7 = A(LIA, [(0, {**SOLTO, "dir": -1, "smile": .7})])
    lia7b = A(LIA10, [(0, {**SOLTO, "dir": -1, "smile": .1, "sono": .4})])
    tz = A(TUFO, [(0, {**TS, "gx": .6, "gy": .6, "brow": .9, "smile": -.8, "mrx": 30, "mry": 70})], semente=2)
    lia11 = A(LIA10, [(0, {**SOLTO, "dir": -1, "hip": 60, "frx": 60, "flx": -40, "lean": 26, "mrx": 100, "mry": 40, "mlx": 90, "mly": 50, "md": "aberta", "me": "aberta", "sono": .4, "yaw": .8})])

    def chinelo(c):
        peca(c, curva([(-52, 0, 1), (-56, -12), (0, -14), (56, -14), (62, 0, 1)]), "4FA7C9", 5, 2, 4)
        peca(c, curva([(-4, -13, 1), (14, -46), (44, -34), (52, -13, 1)]), "E8606A", 7, 2, 4)

    def c7(S, t):
        if t < dz:
            QUARTO(S, t, ab=.0)
            k = .5 + .5 * sin(t * 3)
            S.luz(-.75, .7, .3, 2.4, "C9A8FF", .28 + .12 * k, halo=.7)
            pe(S, tu7, -.75, .0, t, esc=1.15 - .45 * suave(t, cr, dz))
            if t < cr:
                S.papel(-.32, .62 + .05 * sin(t * 3), .2, lambda c: biscoito(c, 0, 0, 1, 1), larg=.2, sobe=.2, desce=.2, sombra=False)
                pe(S, lia7, .35, -.2, t)
            else:
                e = 1 + .10 * pulo(t, cr + .15, .25) + .12 * pulo(t, cr + .6, .25)
                pe(S, lia7 if t < cr + .6 else lia7b, .35, -.2, t, esc=e if t < cr + .6 else e * .87)
                for i, a in enumerate((cr + .15, cr + .6)):
                    if t > a:
                        S.papel(.78, 1.12 + .2 * i, -.25, lambda c: c.drawLine(-30, 0, 30, 0, risco("FFD87A", 9)), larg=.2, sobe=.1, desce=.1, sombra=False)
        elif t < on:
            QUARTO(S, t)
            pe(S, tz, -.75, -1.2, t, y=.02, larg=1, sobe=.55, sombra=False, esc=.42)
            S.luz(-.6, .3, -.6, 1.3, "8FA0FF", .7)
            S.papel(-.32, .0, -.95, lambda c: prato(c, 0), larg=.25, sobe=.2, desce=.1)
        elif t < do_:
            QUARTO(S, t)
            S.luz(-.4, .4, -.5, 1.6, "8FA0FF", .7)
            u = suave(t, on + .6, on + 1.2)
            S.malha(g("caixote", lambda: (lambda m: (m.caixa(0, 0, 0, .74, .44, .6, "C98F4A"), m.caixa(0, .2, .31, .74, .06, .01, "F2D2A8"), m)[-1])(Malha())), .75 - 1.35 * u, .01, -1.3)
            pe(S, lia11, 1.0 - 1.05 * u, -.75, t)
            pe(S, tz, -.75 - 1.15 * suave(t, on + .85, on + 1.25), -1.1 + .5 * suave(t, on + .85, on + 1.25), t, y=.02 + .3 * sin(pi * prende((t - on - .85) / .45)), larg=1, sobe=.7, esc=.38, rot=-360 * suave(t, on + .85, on + 1.25), brow=1, open=.6)
        else:
            QUARTO(S, t)
            S.luz(-.6, .5, .4, 1.6, "FFB45E", .5)
            S.papel(-.35, 0, .3, chinelo, larg=.4, sobe=.4, desce=.1)
            pe(S, tz, -.75, .32, t, esc=.38 - .17 * suave(t, do_ + .3, do_ + 1.2), larg=.6, sobe=.7, gy=0)
    cena(mv, c7, [(mv, dict(x=-1.1, y=.8, z=3.0, ax=-.25, ay=.72, az=0, lente=42, rol=-2)), (cr, dict(x=.0, y=.8, z=3.3, ax=-.15, ay=.75, az=0, lente=42)), (dz - .02, dict(x=.5, y=.7, z=3.5, ax=-.15, ay=.8, az=0, lente=42)),
                  (dz, dict(x=.2, y=.35, z=.9, ax=-.55, ay=.26, az=-1.2, lente=38, corta=1)), (on - .02, dict(x=-.2, y=.3, z=.5, ax=-.55, ay=.24, az=-1.2, lente=38)), (on, dict(x=-.9, y=.7, z=2.8, ax=-.35, ay=.6, az=-1, lente=44, rol=3, corta=1)), (do_ - .02, dict(x=-1.2, y=.5, z=2.4, ax=-.8, ay=.45, az=-.9, lente=44)),
                  (do_, dict(x=.1, y=.35, z=2.5, ax=-.48, ay=.22, az=.3, lente=36, corta=1)), (42.6, dict(x=-.3, y=.2, z=1.95, ax=-.56, ay=.16, az=.3, lente=32))], MADR)
    som((mv + .2, "brilho", .5)), som((cr + .15, "pop", .5)), som((cr + .6, "pop", .6)), som((dz, "sopro", .4)), som((on + .6, "rasga", .4)), som((on + .9, "boing", .5)), som((do_ + .4, "pop", .4))

    # 8. o armario abre inteiro: o Dono
    fn, ai, dd, es, ef = T("E foi nessa"), T("o armário abriu"), T("Era o Dono"), T("Ele esperou"), T("Eu fui")
    li8 = A(LIA12, [(0, DEIT)])
    tp = A(TUFO_L, [(0, {**TS, "esc": .22, "brow": .9, "gy": -.8, "gx": .6, "md": "punho", "smile": -.4}), (ef, dict(brow=-1, mrx=20, mry=-80, smile=-.2, gy=-.4), .2)], semente=2)

    def c8(S, t):
        ab = .12 + .88 * suave(t, ai, ai + 1.1)
        QUARTO(S, t, ab=ab, luz=1 - .8 * suave(t, ai, ai + 1))
        dorme(S, t, li8, "E8606A", y=.34)
        S.luz(AX, 1.4, -1.6, 3.6, "A8E05A", .8 * suave(t, ai, ai + 1))
        u = suave(t, 45.5, 46.7)
        if t < 45.5:
            olhos_arm(S, 1, y=1.75 + .2 * suave(t, ai, 45.4))
        else:
            v = suave(t, es, ef)
            don(S, AX - .15 * u - .2 * v, -2.2 + 1.2 * u, .48 + .08 * u, t, y=0, boca_=.25 + .3 * (.5 + .5 * sin(t * 5)), olhar=(-.6, .5), maos=((-420 - 80 * v, -420 - 260 * v), (420, -330 - 200 * v)))
        pe(S, tp, -.45, .55, t, larg=.6, sobe=.6)
        fuma(S, AX, .1, -1.4, t, ai + .9, n=10, r=46)
    cena(fn, c8, [(fn, dict(x=-.8, y=.9, z=3.4, ax=.6, ay=1.1, az=-1.8, lente=46, rol=3)), (ai, dict(x=.4, y=1.0, z=2.4, ax=1.2, ay=1.3, az=-2, lente=46)), (45.5, dict(x=.8, y=.7, z=2.6, ax=1.35, ay=1.35, az=-2, lente=48, rol=-3)), (dd - .02, dict(x=.6, y=.5, z=2.8, ax=1.2, ay=1.4, az=-1.5, lente=50)),
                  (dd, dict(x=.2, y=.5, z=1.6, ax=1.2, ay=1.5, az=-1, lente=48, rol=-6, corta=1)), (es, dict(x=.8, y=.9, z=1.4, ax=1.2, ay=1.5, az=-1, lente=46)), (ef - .02, dict(x=1.2, y=1.3, z=1.0, ax=1.05, ay=1.52, az=-1, lente=46, rol=3)),
                  (ef, dict(x=-1.0, y=.14, z=1.7, ax=.15, ay=.75, az=-.6, lente=50, rol=-4, corta=1)), (52.3, dict(x=-.8, y=.14, z=1.35, ax=.1, ay=.7, az=-.6, lente=50))], MEDO_, treme=[(ai + .9, 24), (dd, 20)])
    som((ai, "rangido", 1.0)), som((ai + .9, "porta", .9)), som((45.7, "passo_gigante", .8)), som((46.4, "passo_gigante", .9)), som((dd, "rugido", .8)), som((es + .5, "mosca", .4)), som((ef, "gongo", .5))

    # 9. apanhou da cama ate a janela
    ap, ja, ma = T("Apanhei"), T("janela"), T("Ele já")
    p1, p2, p3, p4 = 53.35, 54.6, 55.6, 57.2  # pancadas
    tf = A(TUFO_L, [(0, {**TS, "esc": .22, "brow": -1, "md": "punho", "mrx": 20, "mry": -90, "open": .6}), (p1 - .3, TARMA, .15), (p1 - .04, TGOLPE, .08), (p1 + .4, dict(TS, brow=1, gy=-1, open=.4, md="punho"), .2), (p2, dict(brow=1, open=1, mrx=70, mry=-60, mlx=-70, mly=-60, frx=50, fry=-40, flx=-50, fly=-40), .08), (ma - .4, {**TS, "brow": .8, "open": .2, "curativo": 1, "sono": .5}, .2)], semente=2)

    def c9(S, t):
        QUARTO(S, t, ab=1, luz=.25)
        S.luz(AX, 1.4, -1.6, 3.6, "A8E05A", .8)
        puxa = .55 * suave(t, ma + .5, 60.6)
        deitado(S, li8, t, y=.34), coberta(S, t, puxa=puxa)
        olha = dict(olhar=(-.5, 1), boca_=.2 + .15 * sin(t * 6))
        if t < p2 - .02:
            v = suave(t, p2 - .3, p2 - .02)
            don(S, 1.05, -.8, .56, t, maos=((-420 - 180 * v + 500 * suave(t, p2 - .7, p2 - .35) * (1 - v), -330 - 500 * suave(t, p2 - .7, p2 - .35) * (1 - v) + 180 * v), (420, -330)), **olha)
            u = suave(t, 52.4, p1)
            k = {n: v_ for n, v_ in corre(t, 26, .6).items() if n in ("frx", "fry", "flx", "fly")} if t < p1 - .25 else {}
            pe(S, tf, -1.0 + 1.5 * u, -.2, t, larg=.7, sobe=.7, **k)
            bate(S, .72, .22, -.1, t, p1, 60)
        elif t < ma:
            don(S, .75, -.75, .56, t, maos=((-420, -500 - 200 * sin(t * 9)), (420, -500 + 200 * sin(t * 9))), olhar=(-.8, .3), boca_=.7)
            K = [(p2, .5, .2), (p3, -1.55, 1.25), (p3 + .5, -.9, 1.0), (p4 - .35, -.9, 1.1), (p4, -.5, 2.4), (p4 + .35, -.5, 2.3), (ma - .35, -.45, .02)]
            x, y = chave(t, *[(a, b) for a, b, _ in K]), chave(t, *[(a, d) for a, _, d in K])
            gira = 720 * suave(t, p2, p3) + 500 * suave(t, p4 - .35, p4)
            pe(S, tf, x, -.7 if t < ma - .5 else -.3, t, y=y, larg=.8, sobe=.8, desce=.6, rot=gira if t < ma - .5 else 0, sombra=False)
            bate(S, -1.6, 1.3, -.65, t, p3, 100), bate(S, -.5, 2.5, -.65, t, p4, 120, "DDF4FF", "8FE0FF")
        else:
            u = suave(t, ma - .1, ma + .4)
            don(S, .55 - .1 * u, -1.0, .56, t, maos=((-560 - 60 * u + 120 * puxa, -560 + 20 * u), (420, -330)), olhar=(-.8, .8), boca_=.3)
            pe(S, tf, -.45, .5, t, larg=.6, sobe=.6)
    cena(52.32, c9, [(52.32, dict(x=-1.5, y=.25, z=1.9, ax=.2, ay=.65, az=-.6, lente=48, rol=3)), (p1, dict(x=-.4, y=.25, z=1.9, ax=.65, ay=.7, az=-.6, lente=48, rol=-4)), (p2 - .04, dict(x=.0, y=.5, z=2.6, ax=.7, ay=1.0, az=-.6, lente=50)), (p2, dict(x=.6, y=1.2, z=3.4, ax=-.3, ay=1.1, az=-.8, lente=48, rol=5, corta=1)), (p3, dict(x=-.5, y=1.2, z=3.0, ax=-.8, ay=1.2, az=-.8, lente=48)), (p4, dict(x=-.8, y=1.2, z=3.2, ax=-.35, ay=1.7, az=-1, lente=48, rol=-4)), (ma - .02, dict(x=-.4, y=1.0, z=3.4, ax=-.2, ay=1.1, az=-1, lente=48)),
                      (ma, dict(x=-1.3, y=1.7, z=3.2, ax=-.35, ay=1.15, az=-1.2, lente=46, rol=4, corta=1)), (60.8, dict(x=-1.3, y=1.5, z=2.2, ax=-.7, ay=1.08, az=-1.2, lente=44))], MEDO_, treme=[(p1, 14), (p2, 34), (p3, 28), (p4, 30)], impacto=[(p2, "C8FF5A", .1), (p3, "FFC23A", .08), (p4, "8FE0FF", .08)])
    som((52.5, "passos", .6)), som((p1, "pop", .7)), som((p1 + .5, "boing", .3)), som((p2 - .2, "vento", .7)), som((p2, "soco_grande", 1.0)), som((p3, "soco", 1.0)), som((p4, "racha", .8)), som((p4, "soco", .9)), som((ma, "coracao", .9)), som((ma + .9, "coracao", .9)), som((ma + .5, "rasga", .3))
    LUTAS.append((52.3, 58.5))

    # 10. a Lia abre o olho
    aL, o1, o2, sf, sa = T("Aí a Lia"), T("Olhou pra ele"), T("Olhou pra mim"), T("E só falou"), T("“Eu sabia")
    ol = T("abriu o olho")
    lia10 = A(LIA12, [(0, {**DEIT}), (ol, dict(blink=0, olho=1.05, gx=.2, gy=-.3), .12)])
    lia10b = A(LIA12, [(0, {**SENT, "yaw": .8, "gx": .6, "gy": -.5, "brow": -.3, "smile": -.2, "mrx": 40, "mry": 70, "mlx": 10, "mly": 70}), (o2, dict(gx=.5, gy=.8, brow=.7, smile=.4, yaw=.5, lean=10), .25), (sa, dict(smile=1, brow=.8, mrx=80, mry=30, md="aberta"), .3)], fala=[(sa, 67.0)], semente=3)
    tm = A(TUFO_L, [(0, {**TS, "esc": .22, "brow": .8, "gy": -.8, "gx": -.5, "dir": 1, "curativo": 1, "open": .15}), (sa + .9, dict(brow=1, olho=1.2, smile=.8), .3)], semente=2)

    def c10(S, t):
        QUARTO(S, t, ab=1, luz=.25 + .5 * suave(t, sf, sa))
        S.luz(AX, 1.4, -1.6, 3.6, "A8E05A", .7)
        if t < o1:
            deitado(S, lia10, t, y=.34), coberta(S, t, puxa=.55)
        else:
            pe(S, lia10b, -.9, -1.4, t, y=.28, sombra=False), coberta(S, t, x=-.5, alto=.2, puxa=.3)
        don(S, .5, -.95, .56, t, maos=((-560, -540) if t < sf else (-330, -640), (420, -330)), olhar=(-.8, .5), boca_=.2)
        pe(S, tm, -.45, .5, t, larg=.6, sobe=.6)
        if t > sa + .6:
            S.halo(-.45, .15, .45, .3 + .3 * suave(t, sa + .6, 67), "FFD87A", .8)
    cena(aL, c10, [(aL, dict(x=-1.3, y=1.35, z=.3, ax=-1.32, ay=.86, az=-1.35, lente=36, rol=-6)), (o1 - .02, dict(x=-1.32, y=1.2, z=-.1, ax=-1.36, ay=.88, az=-1.35, lente=32)), (o1, dict(x=-1.5, y=.95, z=1.0, ax=.35, ay=1.75, az=-1, lente=46, rol=5, corta=1)), (o2 - .02, dict(x=-1.3, y=1.0, z=.9, ax=.35, ay=1.8, az=-1, lente=44)),
                   (o2, dict(x=-.8, y=.9, z=2.5, ax=-.45, ay=.14, az=.5, lente=30, corta=1)), (sf - .02, dict(x=-.6, y=.5, z=1.9, ax=-.45, ay=.14, az=.5, lente=28)), (sf, dict(x=-.1, y=1.1, z=1.2, ax=-.8, ay=1.08, az=-1.4, lente=38, corta=1)), (67.0, dict(x=-.5, y=1.12, z=.5, ax=-.8, ay=1.12, az=-1.4, lente=36))], MEDO_)
    som((ol, "pop", .5)), som((o1, "rugido", .3)), som((o2, "brilho", .4)), som((sa, "brilho", .7))

    # 11. ele cresce de novo e acaba com o Dono
    q1, q2, q3 = 68.9, 70.15, 71.05  # segura o soco, devolve, porta fecha
    tg = A(TUFO_L, [(0, {**TS, "brow": -.4, "smile": .6, "curativo": 0, "dir": 1}), (67.6, dict(brow=-1, mrx=60, mry=-50, mlx=-60, mly=-50, md="punho", me="punho", open=.7), .4), (q1 - .1, dict(mrx=110, mry=-40, md="aberta", open=.2, smile=.8, lean=6), .1), (69.5, {**TARMA, "mrx": -60, "mry": -40, "lean": -20}, .3), (q2 - .04, {**TGOLPE, "mrx": 170, "mry": -60, "lean": 14}, .08), (q3 + .2, {**TS, "smile": 1, "brow": .4, "open": 0, "md": "solta"}, .3), (71.7, dict(dir=-1, mrx=90, mry=-60, md="aberta"), .2)], semente=2)
    tg.F = {**TUFO}
    lia11b = A(LIA12, [(0, {**SENT, "yaw": .7, "gx": .5, "gy": -.4, "smile": 1, "brow": .8, "mrx": 60, "mry": -60, "mlx": 30, "mly": -40, "md": "punho", "me": "punho", "open": .6}), (71.7, dict(mrx=110, mry=-40, md="aberta"), .2)], semente=3)
    mp11 = [(69.7, 69.7), (q2 + .1, q2), (70.5, q2 + .12), (70.9, 70.9)]
    q2r = q2 + .1

    def c11(S, t):
        fecha = suave(t, q3 - .12, q3)
        QUARTO(S, t, ab=1 - fecha, luz=.7)
        S.luz(AX, 1.4, -1.6, 3.6, "A8E05A", .7 * (1 - fecha))
        e = .22 + .5 * suave(t, 67.1, 67.5) + .55 * suave(t, 67.55, 67.95) + .75 * suave(t, 68.0, 68.5) - 1.0 * suave(t, 71.2, 71.7)
        gl = suave(t, 67.1, 67.5) * (1 - .7 * suave(t, 71.2, 72))
        S.luz(-.45, 1.0, .9, 4, "B79AFF", .3 * gl), S.halo(-.45, .5 * e + .1, -.5, 1.2 * e, "D9C0FF", .55 * gl)
        pe(S, lia11b, -1.15, -1.4, t, y=.28, sombra=False), coberta(S, t, x=-.5, alto=.2, puxa=.3)
        if t < q2:
            v = suave(t, q1 - .25, q1)
            don(S, 1.15 + .15 * suave(t, 67.6, 68.4), -.75, .56, t, maos=((-420 - 20 * v, -330 - 330 * v), (420, -330)), olhar=(-.6, .9 - 1.6 * suave(t, 67.6, 68.5)), boca_=.2 + .7 * suave(t, 68.2, 68.6), x=0)
        elif t < q3:
            q = suave(t, q2 + .02, q3 - .1)
            don(S, 1.2 + .25 * q, -.75 - 1.4 * q, .56 - .2 * q, t, y=.5 * sin(pi * q), lean=50 * q, tonto=1, boca_=1, maos=((-460, -900), (420, -900)))
        pe(S, tg, -.35 + .25 * suave(t, 69.9, q2) - .3 * suave(t, 71.2, 71.7), -.2, t, esc=e, larg=2.6, sobe=3.2)
        bate(S, .5, 1.55, .0, t, q1, 110, "E9DDFF", "B7A2EA"), bate(S, .95, 1.2, .1, t, q2, 230), bate(S, AX, 1.3, -1.6, t, q3, 170)
        fuma(S, AX, .2, -1.4, t, q3, n=11, r=55), fuma(S, -.4, .1, .2, t, 67.55, n=8, r=44)
        if t > 71.8:
            bate(S, -.75, 1.2, -.1, t, 71.9, 60, "FFF6D8", "FFD87A")

    _don = don

    def don(S, x_, z, s, t, y=0.0, x=None, **k):
        _don(S, x_, z, s, t, y=y, **k)
    cena(67.0, c11, [(67.0, dict(x=-1.0, y=.3, z=3.0, ax=-.1, ay=.65, az=0, lente=42, rol=-3)), (68.4, dict(x=-.9, y=.35, z=4.2, ax=.3, ay=1.15, az=-.3, lente=50, rol=4)), (q1, dict(x=.2, y=.7, z=4.0, ax=.4, ay=1.2, az=-.3, lente=48)), (69.7, dict(x=-.8, y=.6, z=4.2, ax=.45, ay=1.2, az=-.3, lente=48, rol=-3)), (q2r, dict(x=1.1, y=.8, z=4.0, ax=.55, ay=1.35, az=-.3, lente=48, rol=4)), (q3, dict(x=.6, y=1.0, z=3.8, ax=.8, ay=1.2, az=-1, lente=48)), (72.6, dict(x=.0, y=1.0, z=3.7, ax=-.45, ay=.95, az=-.5, lente=46))],
         lambda t: MEDO_ if t < 67.5 else MADR, treme=[(67.55, 14), (68.0, 20), (q1, 20), (q2r, 44), (q3, 36)], impacto=[(q2r, "B7A2EA", .12), (q3, "FFC23A", .07)], mapa=mp11)
    som((67.1, "brilho", .8)), som((67.55, "passo_gigante", .6)), som((68.0, "passo_gigante", .9)), som((q1, "soco", .9)), som((69.7, "vento", .7)), som((q2r, "soco_grande", 1.0)), som((q3, "porta", 1.0)), som((q3 + .02, "soco_grande", .7)), som((71.9, "pop", .8))
    LUTAS.append((67.0, 71.6))

    # 12. nunca mais abriu; a Lia cresce, casa, muda
    na, lc, cs, mu, fq = T("O armário nunca"), T("A Lia cresceu"), T("casou"), T("mudou"), T("E eu fiquei")
    tu12 = A(TUFO, [(0, {**TS, "hip": 30, "sono": .5, "smile": .7, "mrx": 20, "mry": 50, "mlx": -20, "mly": 50, "gx": -.3})], semente=2)
    tu12b = A(TUFO, [(0, {**TS, "esc": .5, "hip": 34, "sono": .3, "smile": -.5, "brow": .9, "mrx": 30, "mry": 50, "yaw": .3, "gy": .3}), (78.6, dict(gx=.5, gy=-.5), .5)], semente=2)

    def foto(c, i, t):
        a = (lc, cs, mu)[i]
        with em(c, 0, 0, max(.01, pulo(t, a - .05, .25)), (-5, 4, -3)[i]):
            peca(c, caixa(-120, -170, 120, 130, 5), "F4F0E6", 8, 3, 5)
            q = caixa(-102, -152, 102, 84, 2)
            c.drawPath(q, degrade((0, -152), (0, 84), (["9AD8F6", "D9F2E0"], ["F6C8A8", "F09A9A"], ["B8C8F6", "E8D0F0"])[i]))
            c.save()
            c.clipPath(q, skia.ClipOp.kIntersect, True)
            P = {**P0, **SOLTO, "smile": 1, "yaw": .3, "esc": .62}
            if i == 0:
                boneco(c, {**LIAG, "peito": None, "roupa": "3E5FA0"}, {**P, "x": 0, "y": 140, "mrx": 30, "mry": -120, "md": "punho", "open": .5}, 0)
            elif i == 1:
                boneco(c, NOIVO, {**P, "x": 44, "y": 150, "dir": -1}, 0)
                boneco(c, {**LIAG, "peito": None, "roupa": "FFFFFF", "saia": "FFFFFF", "calca": "FFFFFF", "sapato": "FFFFFF"}, {**P, "x": -38, "y": 146, "mrx": 50, "mry": 40}, 0)
            else:
                peca(c, caixa(-86, -50, 34, 40, 5), "F4C34A", 9, 3, 4), peca(c, curva([(34, -20, 1), (70, -20), (90, 12), (90, 40, 1), (34, 40, 1)]), "E8606A", 7, 3, 4)
                for x in (-50, 60):
                    peca(c, oval(x, 44, 18, 18), "2A2140", 4, 0, 3)
                boneco(c, {**LIAG, "peito": None}, {**P, "x": 58, "y": 60, "esc": .4, "mrx": 60, "mry": -90, "md": "aberta"}, 0)
            c.restore()
            c.drawPath(q, risco(INK, 4))

    def c12(S, t):
        if t < lc:
            QUARTO(S, t, teia=1, luz=.9)
            pe(S, tu12, 1.2, -1.2, t)
            return
        if t < fq:
            QUARTO(S, t, dia=1, luz=0)
            for i in range(3):
                if t > (lc, cs, mu)[i] - .05:
                    S.papel(.85 * (i - 1) - .5, 2.0 + (.0, .75, .05)[i], ZF + .12, lambda c, i=i: foto(c, i, t), larg=.6, sobe=.8, desce=.7, sombra=False, fig=False)
            return
        QUARTO(S, t, vazio=1, teia=1)
        S.luz(-.7, .4, -.6, 1.6, "8FA0FF", .8)
        pe(S, tu12b, -.72, -1.3, t, y=.02, larg=1, sobe=.55, sombra=False)
        fx(S, -.5, 1.0, .2, lambda c: [c.drawCircle((acaso(i, 1) - .5) * 700 + 20 * sin(t + i), (acaso(i, 2) - .5) * 800 + (t * 9 + i * 7) % 60, 2.5 + 2 * acaso(i, 3), cheio("D8D0FF", .4)) for i in range(26)] and None)
    cena(na, c12, [(na, dict(x=.2, y=.9, z=2.4, ax=1.3, ay=1.15, az=-1.8, lente=46, rol=2)), (lc - .02, dict(x=.8, y=1.0, z=2.0, ax=1.35, ay=1.1, az=-1.8, lente=46)), (lc, dict(x=-.9, y=2.1, z=2.2, ax=-.7, ay=2.25, az=ZF, lente=38, corta=1)), (cs, dict(x=-.3, y=2.2, z=3.0, ax=-.4, ay=2.3, az=ZF, lente=44)), (mu + .1, dict(x=.2, y=2.3, z=3.4, ax=-.15, ay=2.3, az=ZF, lente=42)), (fq - .02, dict(x=.1, y=2.3, z=3.6, ax=-.15, ay=2.3, az=ZF, lente=44)),
                   (fq, dict(x=-.4, y=.4, z=.9, ax=-.7, ay=.34, az=-1.3, lente=40, corta=1)), (80.9, dict(x=.6, y=1.4, z=4.4, ax=-.2, ay=1.0, az=-1.5, lente=48))], lambda t: DIA if lc <= t < fq else MADR)
    som((lc, "pop", .5)), som((cs, "sino", .4)), som((mu, "pop", .5)), som((fq, "sopro", .5))

    # 13. ate ontem: a filha da Lia
    on_, ou, m2 = T("Até ontem"), T("Ouvi"), T("“Mãe,", 80)
    tu13 = A(TUFO, [(0, {**TS, "esc": .5, "hip": 34, "blink": 1, "brow": .6, "yaw": .3, "mrx": 30, "mry": 50}), (ou, dict(blink=0, olho=1.2, brow=1, gy=-.8, hip=12), .12), (83.2, dict(smile=.4, open=.3), .3)], semente=7)
    fi = A(FILHA, [(0, {**SENT, "yaw": .4, "brow": 1, "gx": -.4, "gy": -.2, "mrx": 50, "mry": 50}), (m2, dict(mrx=30, mry=80, md="aponta", open=.8, dir=-1), .2)], fala=[(m2, 86.5)], semente=3)

    def c13(S, t):
        QUARTO(S, t, tema=1, colcha="8E7FE0")
        S.luz(-.7, .4, -.7, 1.6, "FFB45E", .3 + .6 * suave(t, ou, ou + .3))
        pe(S, tu13, -.72, -1.3, t, y=.02, larg=1, sobe=.55, sombra=False)
        pe(S, fi, -.8, -1.45, t, y=.46, sombra=False), coberta(S, t, "8E7FE0", x=-.6, w=.85, alto=.15)
    cena(on_, c13, [(on_, dict(x=-.5, y=.33, z=.7, ax=-.72, ay=.3, az=-1.3, lente=36)), (m2 - .02, dict(x=-.7, y=.32, z=.2, ax=-.72, ay=.3, az=-1.3, lente=36)), (m2, dict(x=.3, y=1.0, z=2.7, ax=-.65, ay=.82, az=-1.4, lente=44, rol=-3, corta=1)), (86.6, dict(x=-.3, y=.9, z=2.4, ax=-.68, ay=.82, az=-1.4, lente=44))], MADR)
    som((ou, "pop", .7)), som((ou + .1, "coracao", .7)), som((m2, "gongo", .3))

    # 14. a resposta, la da cozinha
    rs, es_, dx = T("E a Lia respondeu"), T("“Eu sei,"), T("Deixa um")
    lg_ = A(LIAG, [(0, {**SOLTO, "mrx": 50, "mry": 50, "mlx": 30, "mly": 56, "md": "punho", "me": "punho", "smile": .4, "gy": .5, "yaw": .5}), (rs + .5, dict(gy=0, gx=-.4, smile=1, brow=.6, cab=-6, yaw=.2), .3), (dx, dict(brow=.9, mrx=70, mry=20, md="aberta"), .3)], fala=[(es_, 91.9)], semente=4)

    def cozinha():
        m = sala("B08478", "8A5A48")
        m.caixa(-.2, 0, -2.1, 4.2, .95, .9, "8E6FB0"), m.caixa(-.2, .95, -2.1, 4.3, .08, 1.0, "F4E3C8")
        for i in range(5):
            m.caixa(-1.8 + i * .82, .15, -1.63, .7, .68, .03, "A98AC8"), m.bola(-1.55 + i * .82, .55, -1.6, .03, "FFD23F", 1, 6)
        m.caixa(1.0, 2.2, -2.4, 1.8, .9, .5, "8E6FB0")
        m.cilindro(-.9, 1.03, -2.0, .16, .2, "E8606A", n=14), m.cilindro(-.45, 1.03, -2.1, .12, .3, "F4E3C8", .1, 14), m.cilindro(.9, 1.03, -2.1, .2, .05, "EAF2FF", .24, 16)
        return m

    def c14(S, t):
        S.malha(g("coz", cozinha))
        S.luz(.2, 2.6, .2, 5, "FFD08A", .28)
        pe(S, lg_, -.1, -.6, t)
        S.papel(.14, .98, -.5, lambda c: prato(c, 0), larg=.25, sobe=.15, desce=.1, sombra=False) if t < dx else S.papel(.2, 1.12, -.5, lambda c: biscoito(c), larg=.15, sobe=.15, desce=.15, sombra=False)
    cena(rs, c14, [(rs, dict(x=1.2, y=1.5, z=3.2, ax=0, ay=1.25, az=-.6, lente=42, rol=2)), (es_, dict(x=.4, y=1.45, z=2.2, ax=-.05, ay=1.35, az=-.6, lente=38)), (91.3, dict(x=0, y=1.45, z=1.5, ax=-.05, ay=1.36, az=-.6, lente=36))], DIA)
    som((rs, "brilho", .4))

    # 15. o biscoito chega embaixo da cama
    fz = T("biscoito", 89)
    tu15 = A(TUFO, [(0, {**TS, "esc": .5, "hip": 16, "gx": .6, "gy": .5, "brow": 1, "olho": 1.15, "smile": .5, "mrx": 50, "mry": 50, "md": "aberta", "yaw": .5}), (fz + .75, dict(smile=1, open=.3, mrx=80, mry=30, gy=0, gx=.2), .3), (V.dur - .6, dict(blink=1, open=0), .2)], semente=9)

    def c15(S, t):
        QUARTO(S, t, tema=1, colcha="8E7FE0")
        S.luz(-.6, .4, -.7, 1.8, "FFB45E", 1.0, halo=0)
        pe(S, tu15, -.85, -1.25, t, y=.02, larg=1.1, sobe=.55, sombra=False)
        u = sai(t, fz + .1, fz + .7)
        S.papel(.15 - .5 * u, 0, -.95, lambda c: prato(c), larg=.25, sobe=.25, desce=.1)
        if t > fz + .7:
            for i in range(3):
                q = (t - fz - .8 - .25 * i) / 1.2
                if 0 < q < 1:
                    S.papel(-.75 + .16 * i, .48 + .35 * q, -.85, lambda c, q=q: (c.scale(.55, .55), c.drawPath(curva([(0, 22, 1), (-26, -6), (-14, -24), (0, -10, 1), (14, -24), (26, -6)]), cheio("FF7A9A", 1 - q)))[0], larg=.2, sobe=.2, desce=.2, sombra=False)
    cena(fz, c15, [(fz, dict(x=.2, y=.4, z=1.2, ax=-.45, ay=.3, az=-1.1, lente=42, rol=-3)), (V.dur, dict(x=-.2, y=.34, z=.75, ax=-.58, ay=.29, az=-1.1, lente=38))], MADR, corte="flash")
    som((fz + .2, "pop", .5)), som((fz + .8, "brilho", .7))
    return C
