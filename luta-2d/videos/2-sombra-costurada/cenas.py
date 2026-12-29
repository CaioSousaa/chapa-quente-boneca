"""A sombra costurada. Praca de meio-dia, sombra preta chapada de olho branco, linha vermelha segurando as quatrocentas do Coronel."""
from filme import *

CLIMA = "misterio"
LINHA = "E8383F"
SOMB = "1B1026"


# ---------- elenco ----------
def cab_menina(c, F, p, t):
    forma(c, curva([(-20, -100), (60, -84), (98, -20), (96, 40, 1), (-60, 88, 1), (-112, 84, 1), (-116, -20), (-80, -84)]), F["cabelo"], 8)
    rosto(c, F, p, t)
    forma(c, curva([(-92, 70, 1), (-104, -20), (-70, -88), (0, -108), (66, -86), (96, -18, 1), (70, -34), (44, -58, 1), (10, -34), (-30, -30), (-56, -52, 1), (-62, 20), (-60, 84, 1)]), F["cabelo"], 8, F["cabelo2"])
    with em(c, -46, -66, 1, -24):
        forma(c, caixa(-22, -10, 22, 10, 8), F["laco"], 7)


def peito_menina(c, t, p):
    for s in (-1, 1):
        c.drawLine(s * 26, -150, s * 26, -70, risco(INK, 26))
        c.drawLine(s * 26, -150, s * 26, -70, risco("F28C28", 14))
    forma(c, caixa(-44, -84, 60, 40, 8), "F28C28", 7)
    forma(c, caixa(-16, -62, 26, -32, 6), "D06E14", 6)


NINA = dict(pele="C98F68", pele2="96604A", roupa="FFF4DC", roupa2="D6C3B0", manga=None, calca="F28C28", calca2="C0661A", sapato="3E8E8A", cabelo="33203E", cabelo2="1F1228", laco="FFD23F", cabeca=cab_menina, peito=peito_menina, rosa="E0664A", alto=.8, raio=92, wbraco=28, wperna=36, iris="5A2E1A")


def cab_teo(c, F, p, t):
    rosto(c, F, p, t)
    forma(c, curva([(-94, -8, 1), (-96, -60), (-40, -106), (40, -104), (90, -52), (92, -30, 1)]), F["bone"], 8, F["bone2"])
    forma(c, curva([(40, -46, 1), (90, -44), (142, -22), (136, -10), (40, -22, 1)]), F["bone"], 8)


TEO = dict(pele="C98F68", pele2="96604A", roupa="4C9A5A", roupa2="2F6B40", calca="3E6FB0", calca2="28497A", sapato="F4EFE6", bone="E8383F", bone2="A3203C", cabeca=cab_teo, rosa="E0664A", alto=.86, raio=90, wbraco=30, wperna=36)


def cab_brasa(c, F, p, t):
    rosto(c, F, p, t)
    fx = 20 + p["gx"] * 5
    for s in (-1, 1):
        forma(c, curva([(fx + 2, 26, 1), (fx + s * 40, 22), (fx + s * 88, 2, 1), (fx + s * 60, 44), (fx + s * 20, 46)]), F["bigode"], 7)
    with em(c, 0, -52, 1, -5):
        forma(c, curva([(-72, 0, 1), (-70, -84), (-30, -104), (0, -90), (34, -106), (72, -80), (74, 0, 1)]), F["chapeu"], 8, F["chapeu2"])
        c.drawPath(poli([(-72, -28), (74, -28), (74, 0), (-72, 0)]), cheio(F["fita"]))
        forma(c, curva([(-150, 6, 1), (-80, -8), (0, -2), (84, -8), (156, 6, 1), (80, 20), (-80, 20)]), F["chapeu"], 8, F["chapeu2"])


def peito_brasa(c, t, p):
    c.drawPath(poli([(-26, -160), (30, -160), (4, -50)]), cheio("F2D9A0"))
    c.drawPath(poli([(-8, -150), (12, -150), (16, -84), (2, -64), (-12, -84)]), cheio("E8383F"))
    c.drawLine(4, -50, 4, 40, risco(INK, 6))
    for i in range(2):
        c.drawCircle(18, -30 + i * 30, 6, cheio(INK))


def agulha(c, t, p):
    if p.get("agulha", 1):
        with em(c, 0, 0, 1, 0):
            c.drawLine(-50, 0, 250, 0, risco(INK, 26))
            c.drawLine(-50, 0, 236, 0, risco("DDE6EE", 13))
            c.drawPath(oval(-34, 0, 14, 6), cheio(INK))
            c.drawPath(curva([(-34, 0), (-90, 40 + 14 * sin(t * 4)), (-70, 130), (-130, 190 + 20 * sin(t * 3))], False), risco(LINHA, 8))


BRASA = dict(pele="E0A67E", pele2="B0735A", roupa="FBF3E4", roupa2="CDBFC0", calca="FBF3E4", calca2="CDBFC0", sapato="6B3A22", chapeu="F6E7C4", chapeu2="CDAF86", fita="E8383F", bigode="FFFFFF", cabeca=cab_brasa, peito=peito_brasa, pelo="E9E4EA", sobr=16, alto=1.4, largo=1.1, perna=1.08)


def cab_povo(cab, tipo=0):
    def f(c, F, p, t):
        rosto(c, F, p, t)
        h = F.get("cabelo", cab)
        if tipo == 0:
            forma(c, curva([(-92, 0, 1), (-96, -60), (-40, -104), (40, -102), (90, -44, 1), (30, -60), (-50, -44), (-68, 6, 1)]), h, 8)
        elif tipo == 1:
            forma(c, oval(-50, -96, 40, 38), h, 8)
            forma(c, curva([(-94, 20, 1), (-98, -56), (-40, -106), (40, -104), (92, -34, 1), (30, -54), (-46, -36), (-68, 24, 1)]), h, 8)
        else:
            forma(c, curva([(-92, 4, 1), (-90, -40), (-70, -60, 1), (-66, -10)]), h, 7)
            fx = 20
            forma(c, curva([(fx - 40, 40, 1), (fx, 22), (fx + 40, 40, 1), (fx, 52)]), h, 7)
    return f


def povo(pele, roupa, calca, cab, tipo=0, **k):
    return {**dict(pele=pele, pele2=mistura(pele, INK, .3), roupa=roupa, roupa2=mistura(roupa, INK, .35), calca=calca, calca2=mistura(calca, INK, .3), sapato="3A2030", cabelo=cab, cabeca=cab_povo(cab, tipo)), **k}


ZE = povo("8A5636", "3E8E8A", "4A3560", "2A1A22")
RUI = povo("F0C09A", "D9723B", "28497A", "7A3A1E", 2)
MAE = povo("A8704C", "9A5BB0", "9A5BB0", "33203E", 1, saia="9A5BB0", manga=None)
GARCOM = povo("E2AC82", "26222E", "26222E", "5A3420")


def sombra_de(F):
    k = {n: SOMB for n in ("pele", "pele2", "roupa", "roupa2", "calca", "calca2", "sapato", "cabelo", "cabelo2", "laco", "bone", "bone2", "bigode", "chapeu", "chapeu2", "fita", "pelo") if n in F or n in ("pelo",)}
    k["roupa2"] = None
    r = {**F, **k, "peito": None, "rosa": None, "iris": None, "mao_dir": None, "mao_esq": None, "luva": None}
    if F.get("manga", 1) is None:
        r["manga"] = None
    else:
        r["manga"] = SOMB
    if F.get("saia"):
        r["saia"] = SOMB
    return r


SNINA, SZE, SRUI, STEO, SBRASA = map(sombra_de, (NINA, ZE, RUI, TEO, BRASA))
SNINA.update(laco="FFD23F", rim="FFB347")
for _s in (SZE, SRUI, STEO):
    _s["rim"] = "8E7FC8"


def sombrona(c, x, y, s, t, alvos=(), olho=1.0, boca_=.4, abre=0.0, raiva=1, n=8, tremor=0.0):
    """O bicho de sombras costuradas. alvos: ate n pontos (mundo local) para os punhos; o resto fica balancando. abre 0-1: descostura."""
    with em(c, x + tremor * sin(t * 60), y, s):
        ir = 0 if abre <= 0 else abre
        corpo = curva([(0, -900), (170, -850), (250, -700), (330, -480), (300, -200), (230, 0, 1), (-230, 0, 1), (-300, -200), (-330, -480), (-250, -700), (-170, -850)])
        B = []
        for i in range(n):
            l = 1 if i % 2 else -1
            o = (l * (230 + 20 * (i // 2)), -690 + (i // 2) * 140)
            d = (l * (470 + 70 * sin(i * 2.1) + 40 * sin(t * 2.2 + i)), -960 + (i // 2) * 250 + 60 * sin(t * 2.7 + i * 1.3))
            if i < len(alvos) and alvos[i]:
                d = alvos[i]
            L = max(260, math.hypot(d[0] - o[0], d[1] - o[1]) / 1.85)
            j, m = ik(o, d, L, L, -l)
            q = skia.Path()
            q.moveTo(*o)
            q.cubicTo(o[0] + (j[0] - o[0]) * .75, o[1] + (j[1] - o[1]) * .75, m[0] + (j[0] - m[0]) * .75, m[1] + (j[1] - m[1]) * .75, *m)
            B.append((q, m, o, i))
        cab = [(l * (70 + 86 * k), -880 + 62 * k * k * .9 + 6 * sin(t * 3 + k), 62 - k * 5) for l in (-1, 1) for k in (1, 2)]
        a = 1 - ir * 1.7
        with camada(c, a=max(0, a)):
            for h, e in (("7A66C0", 12), (SOMB, 0)):
                for q, m, o, i in B:
                    c.drawPath(q, risco(h, 74 + e))
                    c.drawCircle(*m, 62 + e / 2, cheio(h))
                for a_, b_, r in cab:
                    c.drawCircle(a_, b_, r + e / 2, cheio(h))
                c.drawPath(corpo, cheio(h) if not e else risco(h, e))
            for a_, b_, r in cab:
                for k in (-1, 1):
                    c.drawCircle(a_ + k * r * .34, b_, r * .2 * (1 if sin(t * 1.3 + a_) > -.95 else .2), cheio("FFFFFF"))
            for k, (yy, w) in enumerate(((-640, 210), (-420, 270), (-190, 240))):  # rostos presos no corpo
                for i in range(3):
                    xx = -w * .6 + i * w * .6 + 30 * (k % 2)
                    for q in (-1, 1):
                        c.drawCircle(xx + q * 17, yy + 14 * sin(t * 2 + i + k), 9, cheio("8E7FC8"))
            pt = lambda a_, b_: c.drawPath(poli([a_, b_], False), risco(LINHA, 9))
            for k in range(3):  # costuras
                yy = -770 + k * 220
                w = (270, 325, 300)[k]
                c.drawPath(curva([(-w, yy), (-w * .4, yy + 34), (w * .3, yy - 10), (w, yy + 24)], False), risco(LINHA, 6))
                for i in range(13):
                    xx = -w + i * w / 6
                    pt((xx - 12, yy - 16 + 20 * sin(i * .55)), (xx + 12, yy + 24 + 20 * sin(i * .55)))
            for q, m, o, i in B:
                for k in (-1, 0, 1):
                    pt((o[0] - 26, o[1] + k * 24 - 12), (o[0] + 26, o[1] + k * 24 + 12))
            for l in (-1, 1):  # cara do meio
                o_ = curva([(l * 26, -742, 1), (l * 70, -790 - 10 * raiva), (l * 118, -812 + 20 * (1 - raiva), 1), (l * 96, -730), (l * 50, -716)])
                c.drawPath(o_, cheio("FFFFFF", olho))
                c.drawCircle(l * 66, -750, 11, cheio(LINHA))
            if boca_ > .05:
                w, h = 116, 26 + 80 * boca_
                q = curva([(-w, -668, 1), (0, -650), (w, -668, 1), (w * .6, -650 + h), (0, -640 + h), (-w * .6, -650 + h)])
                c.drawPath(q, cheio("FFFFFF"))
                for i in range(-3, 4):
                    c.drawLine(i * 30, -690, i * 30, -560, risco(SOMB, 7))
                c.drawPath(curva([(-w, -664 + h * .3), (0, -646 + h * .45), (w, -664 + h * .3)], False), risco(SOMB, 7))
        if ir:
            for i in range(40):  # cada sombra vai para um lado
                g = acaso(i) * 2 * pi
                d = 1500 * ir * (.4 + acaso(i, 2))
                xx, yy = cos(g) * (120 + d), -450 + sin(g) * (260 + d * .8)
                with em(c, xx, yy, 1.9 * (1 - .5 * ir), 360 * ir * (acaso(i, 3) - .5)):
                    c.drawPath(curva([(0, -90), (40, -60), (30, -20), (56, 30), (30, 100, 1), (-30, 100, 1), (-56, 30), (-30, -20), (-40, -60)]), cheio(SOMB))
                    for q in (-1, 1):
                        c.drawCircle(q * 14, -52, 8, cheio("FFFFFF"))


# ---------- lugares ----------
QUENTE = ("4FB3D9", "8FD3E0", "FFE9B0")
CASAS = ("F6D98A", "F2A65A", "E98A7A", "8FCFC0", "F7EBD0", "D98AA8")
TELH = ("C9563A", "A8452E", "D9723B")


def igreja(c, x=0, y=0, s=1.0, sino=0.0, corp="FBF0DA"):
    with em(c, x, y, s):
        som_ = mistura(corp, "6A4A78", .4)
        forma(c, caixa(-330, -620, 330, 20), corp, 10, som_, (-90, 0))
        forma(c, poli([(-370, -610), (0, -860), (370, -610)]), "C9563A", 10, "8E3A2A", (-90, 0))
        forma(c, caixa(-130, -1240, 130, -560), corp, 10, som_, (-60, 0))
        forma(c, poli([(-160, -1230), (0, -1500), (160, -1230)]), "C9563A", 10, "8E3A2A", (-60, 0))
        c.drawLine(0, -1500, 0, -1600, risco(INK, 14))
        c.drawLine(-32, -1560, 32, -1560, risco(INK, 14))
        forma(c, curva([(-70, -960, 1), (-70, -1100), (0, -1170), (70, -1100), (70, -960, 1)]), "4A3560", 9)
        with em(c, 0, -1130, 1, 26 * sino * sin(sino * 40)):
            forma(c, curva([(-14, 0), (14, 0), (34, 60), (52, 110, 1), (-52, 110, 1), (-34, 60)]), "FFD23F", 8, "D9932B")
            c.drawCircle(0, 122, 13, cheio(INK))
        forma(c, curva([(-84, 20, 1), (-84, -200), (0, -300), (84, -200), (84, 20, 1)]), "7A4A30", 10, "4F2D22", (-40, 0))
        c.drawLine(0, -290, 0, 20, risco(INK, 8))
        forma(c, oval(0, -420, 62), "4FB3D9", 9)
        for i in range(4):
            c.drawLine(cos(i * pi / 4) * 62, -420 + sin(i * pi / 4) * 62, -cos(i * pi / 4) * 62, -420 - sin(i * pi / 4) * 62, risco(INK, 6))


def praca(T, esc=0.0, sino=0.0, sol=True, xs=-200, ys=-2300, xi=0):
    """esc: 0 meio-dia, 1 coberta de sombra ou noite."""
    m = lambda h: mistura(h, "3A3F86", .78 * esc)
    T.ceu([m(k) for k in QUENTE], [0, .55, 1])
    if sol:
        with T.plano(4200) as c:
            halo(c, xs, ys, 1500, "FFF3C0", .55 * (1 - esc))
            c.drawCircle(xs, ys, 300, cheio(m("FFF6D0")))
    with T.plano(2400) as c:
        c.drawPath(curva([(-5000, 300, 1), (-3400, -700), (-1700, -420), (0, -900), (1900, -380), (3400, -760), (5000, 300, 1)]), cheio(m("9CC98A")))
    T.chao(m("F2DDB0"), m("D9B47E"), m("B98A5A"), a=.5)
    mu = mistura("FFFFFF", "5A62B0", .8 * esc)
    rua(T, 1000, CASAS, TELH, n=16, x0=-2500, passo=330, sem=5, mult=mu, acesa=.05, janelas="FFE9A8")
    with T.plano(800) as c:
        with camada(c, mult=mu):
            igreja(c, xi, 0, 1.05, sino)


def poca(T, x, z, rx, a=.8, h=SOMB):
    """Sombra deitada no chao."""
    with T.lente() as c:
        p, s = T.ponto(x, 0, z), T.esc(z)
        c.drawOval(skia.Rect.MakeLTRB(p[0] - rx * s, p[1] - rx * .26 * s, p[0] + rx * s, p[1] + rx * .26 * s), cheio(h, a))


def parede(T, h="F7DFA8", h2="E3BE86", z=150, rod="C98A50"):
    T.ceu((h2, h))
    with T.plano(z) as c:
        c.drawRect(skia.Rect.MakeLTRB(-2400, -2400, 2400, 20), degrade((0, -1500), (0, 0), [h2, h]))
        for i in range(16):
            x, y = -1500 + acaso(i) * 3000, -1300 + acaso(i, 2) * 1100
            for k in range(3):
                c.drawRect(skia.Rect.MakeXYWH(x + (k % 2) * 60, y + k * 34, 70, 26), cheio(h2, .6))
        c.drawRect(skia.Rect.MakeLTRB(-2400, -70, 2400, 20), cheio(rod))
        c.drawLine(-2400, -70, 2400, -70, risco(INK, 8))
    T.chao("D9B47E", "B98A5A", "8A5A38", a=.4)


def cenas(V):
    S, X, N = V.T, V.F, []
    A = lambda F, ch, **k: Ator(F, ch, **k)
    p1, p2, p3, p4, p5, p6, p7 = V.pausas
    seq = lambda t0, L, d: [(t0 + i * d, v, d * .55) for i, v in enumerate(L)]

    # 1 dois homens calmos, as sombras se matando na parede
    cafe = lambda c, t, p: (forma(c, caixa(-20, -40, 26, 6, 8), "FFFFFF", 7), c.drawPath(curva([(0, -52), (10, -76), (-4, -100 - 8 * sin(t * 4))], False), risco("FFFFFF", 7, .8)))
    ze = A({**ZE, "mao_dir": cafe}, [(0, dict(x=-210, smile=.7, brow=.2, mrx=80, mry=-6, gx=.4))], semente=1)
    ru = A({**RUI, "mao_dir": cafe}, [(0, dict(x=210, dir=-1, smile=.7, brow=.2, mrx=80, mry=-6, gx=.4))], semente=2)
    G = [dict(lean=26, mrx=150, mry=-20, frx=90, flx=-90, open=.9), dict(lean=-18, mrx=-60, mry=20, mlx=130, mly=-30, open=.4), dict(lean=20, frx=170, fry=-190, flx=-40, mrx=-40, mry=40, open=.8), dict(lean=-26, frx=70, fry=0, flx=-70, mrx=60, mry=-100, open=.5)]
    sz = A(SZE, seq(0, [G[0], G[1], G[2], G[3], G[0], G[2], G[1], G[0], G[3], G[2], G[0], G[1], G[2]], .32), base=dict(x=-170, brow=-1, esc=1.5))
    sr = A(SRUI, seq(.02, [G[3], G[0], G[1], G[2], G[3], G[1], G[0], G[3], G[0], G[1], G[2], G[0], G[3]], .32), base=dict(x=170, dir=-1, brow=-1, esc=1.5))

    def g1(T):
        with T.plano(140) as c:
            sr(c, T.t)
            sz(c, T.t)
            for i in range(12):
                estouro(c, 30 * sin(i * 5), -560 + 90 * sin(i * 3), T.t, .2 + i * .32, 120, "FFFFFF", LINHA, .2, i)
        with T.plano(-40) as c:
            ze(c, T.t, esc=.9)
            ru(c, T.t, esc=.9)
    tbr = S("sombra Discutiu")
    N.append(Cena(0, lambda T: parede(T), g1, [(0, dict(x=0, y=-430, zoom=.92, rol=-5, hor=130)), (1.6, dict(x=-40, y=-330, zoom=1.3, rol=2, hor=190)), (2.1, dict(x=0, y=-480, zoom=1.15, rol=-3, hor=100)), (4, dict(x=0, y=-520, zoom=1.35, rol=4, hor=60))],
                  lambda T: titulo(T.c, ["A SUA", "SOMBRA!"], 540, 1290, T.t, S("sua sombra Discutiu"), 210, dura=1.0), [(.2, 14), (.84, 12), (1.48, 14), (2.12, 16), (3.4, 24)]))

    # 2 fila do pao: duelo de baguete
    pao = lambda c, t, p: with_(c)
    def with_(c):
        with em(c, 60, 0, 1, 0):
            forma(c, curva([(-90, -14), (0, -24), (120, -12), (150, 4), (110, 20), (-60, 22), (-100, 6)]), "E0A050", 8, "B0702E")
            for i in range(4):
                c.drawLine(-50 + i * 46, -16, -34 + i * 46, 10, risco("8A5A28", 6))

    def espada(c, t, p):
        with em(c, 60, 0):
            c.drawPath(curva([(-90, -14), (0, -24), (120, -12), (150, 4), (110, 20), (-60, 22), (-100, 6)]), cheio(SOMB))
    t2 = S("Discutiu")
    f = [A({**F, "mao_dir": pao if i in (1, 2) else None}, [(t2, dict(x=x, dir=d, esc=.86, brow=-.8 if i in (1, 2) else .5, open=.6 if i in (1, 2) else 0, mrx=70, mry=20, gx=.5))], semente=i) for i, (F, x, d) in enumerate(((MAE, -470, 1), (ZE, -190, 1), (RUI, 120, -1), (GARCOM, 430, -1)))]
    E = [dict(mrx=140, mry=-60, lean=22, frx=90, flx=-80), dict(mrx=30, mry=-140, lean=-14, frx=50, flx=-60), dict(mrx=120, mry=40, lean=18, frx=100, flx=-90)]
    e1 = A({**SZE, "mao_dir": espada}, seq(t2 + .1, [E[1], E[0], E[2], E[1], E[0], E[1], E[2], E[0], E[1]], .34), base=dict(x=-230, brow=-1, esc=1.35, open=.7))
    e2 = A({**SRUI, "mao_dir": espada}, seq(t2 + .1, [E[0], E[1], E[0], E[2], E[1], E[0], E[1], E[2], E[0]], .34), base=dict(x=230, dir=-1, brow=-1, esc=1.35, open=.7))

    def f2(T):
        parede(T, "F2B5A0", "E08E7A", rod="A8452E")
        with T.plano(149) as c:
            forma(c, caixa(-560, -1130, 560, -930, 20), "FFF4DC", 10)
            escreve(c, "PADARIA", 0, -975, 160, LINHA)

    def g2(T):
        with T.plano(140) as c:
            e1(c, T.t)
            e2(c, T.t)
            for i in range(9):
                faiscas(c, 0, -560 + 50 * sin(i * 3), T.t, t2 + .2 + i * .34, 14, LINHA, .3, 700, i, 10)
        with T.plano(-60) as c:
            for a in f:
                a(c, T.t)
    N.append(Cena(t2, f2, g2, [(t2, dict(x=-120, y=-250, zoom=1.35, rol=3, hor=200)), (S("As sombras"), dict(x=0, y=-560, zoom=1.05, rol=-3, hor=70)), (S("E quem perde"), dict(x=40, y=-560, zoom=1.35, rol=3, hor=60))], None, [(t2 + 1.2, 12), (t2 + 2.2, 14)], corte="chicote"))

    # 3 quem perde entrega
    t3, ten = S("E quem perde"), S("entrega")
    rz = A(ZE, [(t3, dict(x=230, dir=-1, brow=1, smile=-.8, mrx=70, mry=60, gy=.5))], semente=3)
    rr = A(RUI, [(t3, dict(x=-230, brow=-.4, smile=1, mrx=80, mry=10)), (ten, dict(mrx=150, mry=30, lean=16)), (ten + .5, dict(mrx=20, mry=-130, lean=-8, open=.6), .2)], semente=4)

    def g3(T):
        k = sai(T.t, ten + .1, ten + .6)
        poca(T, 230, 0, 130 * (1 - k))
        with T.plano() as c:
            rz(c, T.t)
            P = rr.pose(T.t)
            rr(c, T.t)
            if k > 0:  # a sombra sai do pe dele como pano
                hx, hy = -230 + 40 + P["mrx"], -270 + P["mry"]
                x1, y1 = 230 + (hx - 190) * k, 0 + (hy + 330) * k
                w = 16 * sin(T.t * 14)
                forma(c, curva([(hx, hy, 1), ((hx + x1) / 2 + w, (hy + y1) / 2 - 40), (x1, y1 - 26), (x1 + 70, y1 + 20 + w), (x1, y1 + 50), ((hx + x1) / 2, (hy + y1) / 2 + 60 + w)]), SOMB, 0)
                for q in (-1, 1):
                    c.drawCircle(x1 + 14 + q * 13, y1 + 4, 8, cheio("FFFFFF"))
    N.append(Cena(t3, lambda T: praca(T, xi=300), g3, [(t3, dict(x=60, y=-260, zoom=1.35, rol=-3, hor=190)), (ten, dict(x=80, y=-200, zoom=1.7, rol=3, hor=190)), (X("entrega a sombra"), dict(x=-120, y=-330, zoom=1.7, rol=-2, hor=120))]))

    # 4 sumindo
    t4 = S("Mas gente sem")
    some = A(ZE, [(t4, dict(x=0, brow=.4, gx=0, gy=.3, mrx=70, mry=20)), (S("vai sumindo"), dict(mrx=90, mry=-60, gx=.6, gy=-.2, brow=1, open=.3, olho=1.2))])

    def g4(T):
        a = 1 - .62 * suave(T.t, S("sombra vai"), X("sumindo"))
        with T.plano() as c, camada(c, a=a):
            some(c, T.t)
    N.append(Cena(t4, lambda T: praca(T, xi=-500), g4, [(t4, dict(x=0, y=-250, zoom=1.3, rol=2, hor=200)), (X("sumindo"), dict(x=30, y=-340, zoom=2.0, rol=-3, hor=110))]))

    # 5 garcom
    t5 = S("Primeiro")
    ga = A({**GARCOM, "mao_dir": lambda c, t, p: (c.save(), c.rotate(90 - 0), forma(c, oval(-10, -14, 0.1), "FFFFFF", 0), c.restore())}, [(t5, dict(x=-520, smile=.3, blink=0, mrx=70, mry=-70)), (t5 + .05, dict(x=520), 1.9)])
    cl = A(ZE, [(t5, dict(x=70, y=30, open=.7, brow=1, mrx=60, mry=-150, dir=-1, gx=.3)), (S("nao te"), dict(dir=1, mrx=90, mry=-120))])

    def g5(T):
        with T.plano(40) as c, camada(c, a=.34):
            cl(c, T.t, mrx=60 + 50 * sin(T.t * 11))
        with T.plano(20) as c:
            forma(c, caixa(-160, -130, 300, -100, 12), "FFF4DC", 9, "D6C3B0")
            forma(c, caixa(50, -100, 90, 20), "7A4A30", 9)
        with T.plano(-60) as c:
            k = corre(T.t, 10, .7)
            P = ga.pose(T.t)
            ga(c, T.t, **{q: k[q] for q in ("frx", "fry", "flx", "fly")})
            x = P["x"] + 118
            forma(c, oval(x, -372, 78, 14), "DDE6EE", 8)
            forma(c, curva([(x - 40, -384, 1), (x - 30, -430), (x + 30, -430), (x + 40, -384, 1)]), "E8383F", 8)
    N.append(Cena(t5, lambda T: parede(T, "BFE4D0", "8FCFC0", rod="3E8E8A"), g5, [(t5, dict(x=-60, y=-300, zoom=1.15, rol=-3, hor=190)), (X("nao te ve mais"), dict(x=90, y=-310, zoom=1.35, rol=2, hor=170))]))

    # 6 a mae atravessa com o olhar
    t6 = S("Depois a")
    m6 = A(MAE, [(t6, dict(x=-190, brow=.6, gx=1, gy=.1, smile=-.3)), (S("mae O"), dict(gx=-.4, brow=.9, cab=-6), .3)])
    c6 = A(ZE, [(t6, dict(x=170, dir=-1, brow=1, smile=-1, mrx=120, mry=0, open=.2))])

    def g6(T):
        with T.plano() as c:
            with camada(c, a=.2 - .14 * suave(T.t, t6, t6 + 1.3)):
                c6(c, T.t)
            m6(c, T.t)
    N.append(Cena(t6, lambda T: parede(T, "F2C9A8", "D9A07A"), g6, [(t6, dict(x=20, y=-340, zoom=1.6, rol=3, hor=120)), (S("O Coronel"), dict(x=-40, y=-360, zoom=1.95, rol=-2, hor=90))]))

    # 7 Coronel
    t7, tnp = S("O Coronel Brasa"), S("nunca")
    br = A(BRASA, [(t7, dict(x=0, brow=-.7, smile=.6, mrx=70, mry=70, gx=.2)), (tnp, dict(cab=-8, smile=1, open=.3, mrx=40, mry=-40))])

    def g7(T):
        with T.plano(250) as c:
            sombrona(c, 0, 60, 1.25 * sai(T.t, t7 + .2, t7 + .9) + .01, T.t, olho=1, boca_=.3)
        with T.plano() as c:
            br(c, T.t)
    N.append(Cena(t7, lambda T: praca(T, .12, xi=700), g7, [(t7, dict(x=0, y=-120, zoom=1.35, rol=-6, hor=360)), (tnp, dict(x=0, y=-380, zoom=1.2, rol=3, hor=230)), (S("Sao quatrocentas"), dict(x=0, y=-560, zoom=1.0, rol=-2, hor=150))], None, [(t7 + .55, 20)], corte="chicote", lado=-1))

    # 8 quatrocentas costuradas
    t8, tco = S("Sao quatrocentas"), S("costuradas")

    def g8(T):
        with T.plano() as c:
            sombrona(c, 0, 0, 1.3, T.t, boca_=.25 + .15 * sin(T.t * 3))
    N.append(Cena(t8, lambda T: parede(T, "FFE3A8", "F2A65A"), g8, [(t8, dict(x=-160, y=-420, zoom=1.35, rol=-8)), (tco, dict(x=190, y=-820, zoom=1.7, rol=6)), (S("A minha A"), dict(x=0, y=-960, zoom=1.5, rol=-2))], lambda T: titulo(T.c, ["400!"], 540, 1420, T.t, S("quatrocentas sombras"), 320, LINHA, dura=.95)))

    # 9 a minha tem medo de cachorro
    t9, tcz = S("A minha A"), S("medo")
    ni = A(NINA, [(t9, dict(x=-60, smile=.2, brow=.2)), (S("A minha tem"), dict(gx=-1, gy=.3, brow=.6, smile=-.3, cab=-6)), (tcz + .5, dict(brow=-.2, smile=-.6, gx=.2), .2)])
    s9 = A(SNINA, [(t9, dict(x=-270, smile=0, brow=.3, open=0, olho=1.1)), (tcz, dict(open=.9, brow=1, olho=1.4, mrx=60, mry=-120, mlx=-60, mly=-110), .1), (tcz + .16, dict(x=-120, hip=40, sq=.8, open=.3), .2)])

    def cachorro(c, x, y, s, t, late):
        with em(c, x, y, s, 0, -1):
            b = 8 * abs(sin(t * 16)) if late else 0
            for q in (-46, -20, 30, 54):
                c.drawLine(q, -40, q, -6, risco(INK, 30))
                c.drawLine(q, -40, q, -8, risco("D98A4A", 16))
            forma(c, curva([(-74, -50), (-60, -104), (30, -110), (76, -76), (62, -34), (-50, -30)]), "D98A4A", 8, "A8602E")
            c.drawPath(curva([(-70, -80), (-104, -110), (-96 + 16 * sin(t * 20), -140)], False), risco(INK, 24))
            c.drawPath(curva([(-70, -80), (-104, -110), (-96 + 16 * sin(t * 20), -140)], False), risco("D98A4A", 12))
            with em(c, 74, -124 - b, 1, -10 if late else 0):
                forma(c, curva([(-44, 0), (-34, -46), (20, -50), (50, -20), (92, -6), (88, 22), (30, 34), (-30, 34)]), "D98A4A", 8, "A8602E")
                forma(c, curva([(-40, -36, 1), (-66, -20), (-60, 30), (-34, 10)]), "7A4A30", 7)
                c.drawCircle(18, -16, 8, cheio(INK))
                c.drawCircle(90, -2, 11, cheio(INK))

    def g9(T):
        poca(T, -60, 0, 110, .7)
        with T.plano(20) as c:
            s9(c, T.t)
        with T.plano() as c:
            ni(c, T.t)
            cachorro(c, chave(T.t, (tcz - .5, 640), (tcz, 250)), 0, 1.1, T.t, T.t > tcz)
            if T.t > tcz:
                balao(c, 230, -260, "AU!", T.t, tcz, 1.4, 80, -1)
    N.append(Cena(t9, lambda T: praca(T, xi=-300), g9, [(t9, dict(x=-60, y=-250, zoom=1.7, rol=3, hor=160)), (S("A minha tem"), dict(x=-150, y=-240, zoom=1.7, rol=-3, hor=160)), (tcz + .1, dict(x=20, y=-210, zoom=1.35, rol=3, hor=200)), (p1[1], dict(x=-90, y=-240, zoom=1.9, rol=-2, hor=150))], None, [(tcz, 12)]))

    # 10 ganhou a do meu irmao
    t10, tga = S("So que na segunda"), S("ganhou a")
    b10 = A({**BRASA, "mao_dir": agulha}, [(t10, dict(x=-250, brow=-.6, smile=.8, mrx=80, mry=20)), (tga, dict(mrx=150, mry=70, lean=16, open=.6), .15), (tga + .4, dict(mrx=30, mry=-150, lean=-8), .25)])
    t10b = A(TEO, [(t10, dict(x=240, dir=-1, brow=.9, open=.2, smile=-.4)), (tga + .2, dict(brow=1, olho=1.3, open=.7, mrx=120, mry=0, lean=14), .12)])
    s10 = A(STEO, [(t10, dict(x=300, dir=-1, y=0, esc=1.05)), (tga + .3, dict(open=.9, olho=1.4, brow=1, mrx=140, mry=-40), .1), (tga + .45, dict(x=-140, y=-330, rot=70, esc=.7), .45)])

    def g10(T):
        with T.plano(200) as c:
            sombrona(c, -250, 60, .95, T.t)
        with T.plano(30) as c:
            s10(c, T.t)
        with T.plano() as c:
            t10b(c, T.t)
            b10(c, T.t)
    N.append(Cena(t10, lambda T: praca(T, .15, xi=600), g10, [(t10, dict(x=0, y=-330, zoom=1.1, rol=-3, hor=200)), (tga, dict(x=60, y=-300, zoom=1.35, rol=3, hor=180)), (S("Na terca"), dict(x=-60, y=-420, zoom=1.6, rol=-4, hor=110))], None, [(tga + .3, 16)], corte="flash"))

    # 11 fotos
    t11, tsu = S("Na terca"), S("sumiu")
    F11 = [A(F, [(t11, dict(x=x, smile=.8, brow=.2, esc=.62, gx=0))], semente=i) for i, (F, x) in enumerate(((MAE, -170), (NINA, 0), (TEO, 160)))]

    def g11(T):
        with T.plano() as c:
            with em(c, 0, -420, 1.25, -3 + 2 * sin(T.t * 1.2)):
                c.drawLine(-120, -330, 0, -430, risco(INK, 8))
                c.drawLine(120, -330, 0, -430, risco(INK, 8))
                forma(c, caixa(-330, -330, 330, 270, 14), "A8602E", 12, "7A3E1E", (-40, 0))
                c.save()
                c.clipPath(caixa(-280, -280, 280, 220), skia.ClipOp.kIntersect, True)
                c.drawRect(skia.Rect.MakeLTRB(-280, -280, 280, 220), degrade((0, -280), (0, 220), ["8FD3E0", "FFE9B0"]))
                with em(c, 0, 200):
                    F11[0](c, T.t)
                    F11[1](c, T.t)
                    k = suave(T.t, tsu - .1, tsu + .5)
                    if k < 1:
                        with camada(c, a=1 - k):
                            F11[2](c, T.t)
                    for i in range(8):
                        u = prende((T.t - tsu - i * .05) / .8)
                        if 0 < u < 1:
                            c.drawCircle(160 + 90 * (acaso(i) - .5), -300 * acaso(i, 2) - 120 * u, 12 * (1 - u), cheio("FFFFFF"))
                c.restore()
                c.drawPath(caixa(-280, -280, 280, 220), risco(INK, 9))
    N.append(Cena(t11, lambda T: parede(T, "C9D9B0", "A0BA8A"), g11, [(t11, dict(x=0, y=-400, zoom=1.05, rol=4, hor=40)), (tsu, dict(x=60, y=-430, zoom=1.4, rol=-3, hor=20)), (X("fotos"), dict(x=150, y=-420, zoom=2.0, rol=2, hor=10))]))

    # 12 prato a menos
    t12, tpr = S("Na quarta"), S("prato")
    m12 = A(MAE, [(t12, dict(x=0, brow=.4, gy=.6, mrx=90, mry=70)), (S("botou"), dict(mrx=40, mry=70, gx=-.4), .2), (S("a menos"), dict(gx=.8, brow=.9, smile=-.5, gy=.4), .25)])

    def g12(T):
        with T.plano(60) as c:
            m12(c, T.t)
        with T.plano() as c:
            forma(c, caixa(-520, -190, 520, -140, 14), "F7EBD0", 10, "D6C3B0")
            for x in (-420, 420):
                forma(c, caixa(x - 26, -140, x + 26, 30), "A8602E", 9)
            for i, x in enumerate((-280, 0, 280)):
                k = pulo(T.t, t12 + .35 + i * .3, .2) if i < 2 else 0
                if k > 0:
                    with em(c, x, -206, max(.01, k)):
                        forma(c, oval(0, 0, 96, 24), "FFFFFF", 9)
                        forma(c, oval(0, -4, 62, 13), "E08E3A", 6)
                if i == 2 and T.t > S("a menos") - .1:
                    q = pulo(T.t, S("a menos") - .1, .25)
                    with em(c, x, -206, max(.01, q)):
                        for j in range(14):
                            g = j * 2 * pi / 14
                            c.drawLine(96 * cos(g), 24 * sin(g), 96 * cos(g + .22), 24 * sin(g + .22), risco(LINHA, 8))
    N.append(Cena(t12, lambda T: parede(T, "F2C9A8", "D9A07A"), g12, [(t12, dict(x=-120, y=-330, zoom=1.25, rol=-3, hor=140)), (tpr, dict(x=0, y=-280, zoom=1.35, rol=2, hor=130)), (S("Na quinta"), dict(x=200, y=-230, zoom=1.8, rol=-2, hor=110))]))

    # 13 desafiei
    t13, tde = S("Na quinta"), S("desafiei")
    n13 = A(NINA, [(t13, dict(x=-480, brow=-1, gx=.6, gy=-.4), .01), (t13 + .05, dict(x=-190), .8), (tde, dict(mrx=150, mry=-90, lean=12, open=.8, frx=60, flx=-60), .12)], fala=[(tde, X("o Coronel", tde))])
    b13 = A(BRASA, [(t13, dict(x=220, dir=-1, brow=.2, gy=.5, gx=.3)), (tde + .3, dict(brow=-.8, smile=.8, open=.4, lean=10), .2)])

    def g13(T):
        k = corre(T.t, 13, .8)
        poca(T, -190, 0, 90, .7)
        poca(T, 220, 0, 220, .7)
        with T.plano() as c:
            b13(c, T.t)
            n13(c, T.t, V.boca, **({q: k[q] for q in ("frx", "fry", "flx", "fly")} if T.t < t13 + .7 else {}))
    N.append(Cena(t13, lambda T: praca(T, xi=0), g13, [(t13, dict(x=-120, y=-280, zoom=1.1, rol=3, hor=220)), (tde, dict(x=-60, y=-340, zoom=1.45, rol=-6, hor=170)), (S("A praca"), dict(x=30, y=-420, zoom=1.5, rol=-2, hor=130))], None, [(tde, 16)], corte="chicote"))

    # 14 a praca riu
    t14, tri = S("A praca"), S("riu")

    def g14(T):
        for i, z in enumerate((520, 260, 40)):
            multidao(T, z, 30, 16, 190, 1.05 + .1 * i, 1.0, 0, None, 20 + i)
        with T.plano(-20) as c:
            for i in range(9):
                u = (T.t * 1.1 + acaso(i)) % 1
                escreve(c, "HA!", -430 + (i * 217) % 860, -420 - 260 * u - 50 * (i % 3), 70 + 50 * acaso(i, 2), "FFD23F", 18, a=1 - u ** 3)
    N.append(Cena(t14, lambda T: praca(T, xi=100), g14, [(t14, dict(x=-160, y=-330, zoom=1.0, rol=-4, hor=170)), (S("Ele escolheu"), dict(x=120, y=-370, zoom=1.3, rol=4, hor=150))]))

    # 15 meio-dia, um pingo
    t15, tmd, tpi = S("Ele escolheu"), S("meiodia"), S("pingo")
    n15 = A(NINA, [(t15, dict(x=0, gy=-.8, brow=.4)), (S("quando sombra"), dict(gy=1, brow=1, open=.2, cab=10, olho=1.15), .2)])

    def g15(T):
        k = 1 - suave(T.t, S("quando sombra"), tpi)
        poca(T, 60 * k, 0, 60 + 240 * k, .85)
        with T.lente() as c:
            q = T.ponto(60 * k + 10, 0, 0)
            for l in (-1, 1):
                c.drawOval(skia.Rect.MakeXYWH(q[0] + l * 20 - 6, q[1] - 5 + 10, 13, 10), cheio("FFFFFF"))
        with T.plano() as c:
            n15(c, T.t)
    N.append(Cena(t15, lambda T: praca(T, xi=0, xs=0, ys=-1900), g15, [(t15, dict(x=0, y=-480, zoom=.95, rol=4, hor=170)), (tmd, dict(x=0, y=-540, zoom=1.0, rol=-3, hor=200)), (S("quando sombra") + .3, dict(x=10, y=-230, zoom=1.5, rol=2, hor=190)), (p2[0], dict(x=20, y=-60, zoom=2.3, rol=-3, hor=130))], lambda T: titulo(T.c, ["MEIO-DIA"], 540, 1420, T.t, tmd, 210, dura=.9)))

    # 16 luta 1
    a1, z1 = p2
    H = [a1 + .75, a1 + 1.05, a1 + 1.35, a1 + 1.65, a1 + 2.3, a1 + 2.6, a1 + 2.9]
    alvo = [-170, -30, 110, -90, 30, -150, 60]

    def murros(t):
        L = [None] * 8
        for i, (h, x) in enumerate(zip(H, alvo)):
            if h - .22 < t < h + .2:
                k = entra(t, h - .22, h)
                q = 1 - suave(t, h + .06, h + .2)
                bx, by = (-520 if i % 2 == 0 else 520), -1200
                L[i % 8] = (bx + ((x - 250) - bx) * min(k, q), by + (-40 - by) * min(k, q)) if True else None
        return L
    s16 = A(SNINA, [(a1 - .1, dict(x=-60, y=60, sq=.3, olho=1.2, brow=.6), .01), (a1 + .1, dict(y=0, sq=1.0), .25), (H[0] - .16, dict(x=-10), .14), (H[1] - .16, dict(x=-200, y=-120), .14), (H[1] + .1, dict(y=0), .1), (H[2] - .16, dict(x=-60, rot=0), .14), (H[3] - .18, dict(x=130, y=-200, rot=360), .2), (H[3] + .14, dict(y=0), .12),
                    (H[4] - .3, dict(brow=-1, open=.6, mrx=90, mry=-60), .1), (H[4] - .14, dict(x=-120, lean=30), .14), (H[5] - .16, dict(x=20, y=-160, rot=720), .18), (H[5] + .1, dict(y=0, lean=0), .1), (H[6] - .14, dict(x=-100, open=.9, brow=1, olho=1.4), .14)])

    def g16(T):
        t = T.t
        with T.plano(60) as c:
            k = sai(t, a1 + .1, a1 + .55)
            sombrona(c, 250, 700 * (1 - k), 1.0, t, murros(t), boca_=.5 + .3 * sin(t * 9))
        with T.plano() as c:
            for d, o in ((.08, .22), (.04, .4)):
                with camada(c, a=o):
                    s16(c, t - d)
            r = corre(t, 20, 1)
            s16(c, t, **({q: r[q] for q in ("frx", "fry", "flx", "fly")} if a1 + .5 < t else {}))
            for i, (h, x) in enumerate(zip(H, alvo)):
                fumaca(c, x, 0, t, h, 7, 46, "FFF1CF", "E0BE8A", .7, i, 30)
                cacos(c, x, 0, t, h, 7, "F2DDB0", "C99A66", 24, 600, .8, i)

    def x16(T):
        with T.plano(-20) as c:
            for i, (h, x) in enumerate(zip(H, alvo)):
                onda(c, x, 0, T.t, h, 330, "FFFFFF", .3)
    N.append(Cena(a1, lambda T: praca(T, .1, xi=-900), g16, [(a1, dict(x=60, y=-420, zoom=.95, rol=-4, hor=210)), (a1 + .6, dict(x=100, y=-480, zoom=.85, rol=4, hor=230)),
        (a1 + .64, dict(x=-60, y=-250, zoom=1.35, rol=-9, hor=200, corta=1)), (a1 + 1.5, dict(x=10, y=-270, zoom=1.25, rol=5, hor=200)),
        (a1 + 1.86, dict(x=230, y=-770, zoom=1.8, rol=-6, hor=20, corta=1)), (a1 + 2.12, dict(x=250, y=-770, zoom=2.1, rol=-2, hor=0)),
        (a1 + 2.14, dict(x=-40, y=-280, zoom=1.2, rol=8, hor=200, corta=1)), (z1, dict(x=-60, y=-250, zoom=1.6, rol=-4, hor=170))], x16, [(h, 24) for h in H]))

    # 17 voou ate a igreja
    t17, tso, tig = z1, S("soco a minha"), S("igreja No")
    s17 = A(SNINA, [(t17, dict(x=-100, brow=1, olho=1.4, open=.5), .01), (tso, dict(x=-160, lean=-30, open=1, mrx=80, mry=-60, mlx=60, mly=-60, frx=60, fry=-40, flx=10, fly=-30), .06)])

    def g17(T):
        t = T.t
        with T.plano(60) as c:
            k = sai(t, tso - .14, tso)
            sombrona(c, 380, 0, 1.0, t, [(-120 - 380 * k, -240 + 60 * k)], boca_=.8)
        u = prende((t - tso - .05) / (tig - tso - .05))
        if u <= 0:
            with T.plano() as c:
                s17(c, t)
        else:
            z_ = 780 * u
            with T.plano(z_) as c:
                y = -1050 * sin(min(1, u) * pi * .5)
                with em(c, -160 + 160 * u, y - 200, 1 - .1 * u, 900 * u if u < 1 else 20):
                    boneco(c, SNINA, {**P0, "y": 190, "mrx": 100, "mry": -60, "mlx": -100, "mly": -60, "frx": 70, "fry": -30, "flx": -70, "fly": -20, "open": 1, "olho": 1.4, "brow": 1}, t)
        with T.plano(760) as c:
            estouro(c, 0, -1130, t, tig, 420, "FFFFFF", "FFD23F", .35)
            faiscas(c, 0, -1130, t, tig, 20, "FFD23F", .7, 1300, 1, 20)
    N.append(Cena(t17, lambda T: praca(T, .1, sino=max(0, 1 - (T.t - tig) / 1.2) if T.t > tig else 0), g17, [(t17, dict(x=60, y=-260, zoom=1.3, rol=4, hor=200)), (tso, dict(x=20, y=-280, zoom=1.45, rol=-6, hor=190)), (tso + .6, dict(x=0, y=-560, zoom=1.05, rol=3, hor=200)), (tig, dict(x=0, y=-1010, zoom=1.35, rol=-3, hor=80)), (S("No segundo"), dict(x=0, y=-1060, zoom=1.6, rol=2, hor=40))], None, [(tso, 34), (tig, 34)], [(tso, LINHA, .1)]))

    # 18 rasgou
    t18, tra = S("No segundo"), S("rasgou")

    def g18(T):
        t = T.t
        k = .2 * sai(t, tra, tra + .25) + .1 * suave(t, tra + .2, tra + 1.2)
        with T.plano() as c:
            for l in (-1, 1):
                with em(c, l * 330 * k, 60 * k * k, 1, l * 24 * k):
                    c.save()
                    c.clipPath(poli([(0, -900), (26, -520), (-24, -400), (22, -280), (-20, -140), (0, 200), (l * 1500, 200), (l * 1500, -900)]), skia.ClipOp.kIntersect, True)
                    boneco(c, SNINA, {**P0, "esc": 1.35, "open": .9, "olho": 1.5, "brow": 1, "mrx": 120, "mry": -70, "mlx": -120, "mly": -70, "x": 4 * sin(t * 50)}, t)
                    c.restore()
                    q = curva([(l * 1200, -700), (l * 620, -560), (l * 200, -420)], False)
                    c.drawPath(q, risco("7A66C0", 130))
                    c.drawPath(q, risco(SOMB, 118))
                    c.drawCircle(l * 190, -420, 92, cheio(SOMB))
                    for i in range(4):
                        c.drawLine(l * 170, -470 + i * 34, l * 110, -470 + i * 34, risco(SOMB, 34))
            if k:
                for i in range(16):
                    u = prende((t - tra) / .9)
                    with em(c, 60 * (acaso(i) - .5) * 9 * u, -600 + acaso(i, 2) * 500 + 300 * u * u, 1, 400 * u):
                        c.drawPath(poli([(-14, -10), (12, -14), (8, 16)]), cheio(SOMB, 1 - u))
    N.append(Cena(t18, lambda T: parede(T, "FFD98A", LINHA, 500), g18, [(t18, dict(x=0, y=-370, zoom=1.35, rol=-4, hor=40)), (tra, dict(x=0, y=-370, zoom=1.7, rol=3, hor=30)), (S("E eu cai"), dict(x=0, y=-370, zoom=1.15, rol=-2, hor=40))], None, [(tra, 44)], [(tra, "FFFFFF", .07)], corte="chicote"))

    # 19 caiu junto
    t19, tca = S("E eu cai"), S("cai junto")
    n19 = A(NINA, [(t19, dict(x=0, brow=1, open=.7, olho=1.3, mrx=40, mry=20, mlx=30, mly=20)), (tca, dict(hip=96, lean=26, mrx=60, mry=100, mlx=10, mly=100, frx=30, flx=-70, open=.2, brow=.8, smile=-1, gy=.7), .2), (p3[0] + .4, dict(gy=-.6, gx=.6, brow=1, olho=1.2), .2)])
    cj = lambda T: multidao(T, 420, 0, 16, 190, 1, 0, .1, None, 21)

    def g19(T):
        cj(T)
        with T.plano() as c:
            for l in (-1, 1):
                c.drawPath(curva([(l * 130, -6), (l * 200, -22), (l * 300, -10), (l * 260, 20), (l * 150, 16)]), cheio(SOMB, .85))
            n19(c, T.t)
            fumaca(c, 0, 0, T.t, tca + .1, 6, 40, "FFF1CF", "E0BE8A", .7, 1, 20)
    N.append(Cena(t19, lambda T: praca(T, .1), g19, [(t19, dict(x=0, y=-280, zoom=1.4, rol=3, hor=180)), (tca + .2, dict(x=20, y=-190, zoom=1.7, rol=-4, hor=180)), (S("Ele ja vinha"), dict(x=30, y=-220, zoom=2.1, rol=2, hor=140))], None, [(tca + .1, 20)]))

    # 20 a agulha
    t20, tag = S("Ele ja vinha"), S("agulha")
    b20 = A({**BRASA, "mao_dir": agulha}, [(t20, dict(x=330, dir=-1, brow=-1, smile=1, open=.3, mrx=70, mry=-20)), (tag, dict(x=190, mrx=100, mry=10, lean=14), .5)])
    n20 = A(NINA, [(t20, dict(x=-210, hip=96, lean=10, mrx=40, mry=100, mlx=-60, mly=90, frx=60, flx=-60, brow=1, olho=1.3, gx=.7, gy=-.6, open=.25)), (S("a minha tambem"), dict(x=-250, open=.5), .3)])

    def g20(T):
        with T.plano(220) as c:
            sombrona(c, 260, 40, 1.15, T.t, boca_=.5)
        with T.plano() as c:
            n20(c, T.t)
            b20(c, T.t)
    N.append(Cena(t20, lambda T: praca(T, .2, xi=-900), g20, [(t20, dict(x=60, y=-400, zoom=1.15, rol=-4, hor=160)), (tag, dict(x=60, y=-350, zoom=1.5, rol=3, hor=130)), (S("So que quatrocentas"), dict(x=-10, y=-310, zoom=1.8, rol=-3, hor=110))]))

    # 21 escurece
    t21, tes = S("So que quatrocentas"), S("escurecem")
    esc = lambda t: suave(t, tes - .3, tes + 1.0)

    def g21(T):
        t = T.t
        with T.plano(150) as c:
            for i in range(26):
                u = pulo(t, tes - .5 + i * .05, .4)
                if u > 0:
                    x = -950 + (i * 311) % 1900
                    c.drawPath(curva([(x - 190, -1900 + 0), (x + 190, -1900), (x + 130, -1900 + 560 * u + 60 * sin(t * 2 + i)), (x, -1900 + 760 * u + 60 * sin(t * 2 + i)), (x - 130, -1900 + 560 * u)]), cheio(SOMB))
                    if i % 2:
                        for q in (-1, 1):
                            c.drawCircle(x + q * 26, -1900 + 640 * u + 60 * sin(t * 2 + i), 15, cheio("FFFFFF"))
            sombrona(c, 0, 40, 1.35, t, boca_=.6)
        n = n20.pose(t20)
        with T.plano(-40) as c:
            boneco(c, NINA, {**n, "x": 0, "costas": 1, "esc": .7}, t)
    N.append(Cena(t21, lambda T: praca(T, esc(T.t), xi=900), g21, [(t21, dict(x=0, y=-560, zoom=1.0, rol=4, hor=150)), (tes, dict(x=0, y=-640, zoom=.85, rol=-3, hor=170)), (S("E no escuro"), dict(x=0, y=-820, zoom=.72, rol=2, hor=230))]))

    # 22 no escuro
    t22, tlu = S("E no escuro"), S("luz mais")
    n22 = A(NINA, [(t22, dict(brow=.9, olho=1.2, gx=-.6)), (S("quem manda"), dict(gx=.6), .15), (tlu, dict(brow=-.6, gx=.1, gy=.5, smile=.5, olho=1.1), .2)])

    def f22(T):
        T.c.clear(cor("161233"))
        with T.plano(500) as c:
            for i in range(24):
                x, y = -700 + (i * 257) % 1400, -900 + (i * 173) % 1100
                b = 0 if sin(T.t * 1.7 + i) > .96 else 1
                for q in (-1, 1):
                    c.drawPath(oval(x + q * 22, y, 12, 16 * b + 1), cheio("FFFFFF", .75))

    def g22(T):
        with T.plano() as c, camada(c, mult="6A70C8"):
            n22(c, T.t)
    N.append(Cena(t22, f22, g22, [(t22, dict(x=10, y=-340, zoom=1.8, rol=-4, hor=40)), (S("Eu tinha um"), dict(x=16, y=-350, zoom=2.7, rol=2, hor=10))]))

    # 23 fosforo
    t23, tfo = S("Eu tinha um"), S("fosforo A")
    ac = tfo + .35

    def f23(T):
        k = sai(T.t, ac, ac + .25)
        T.c.clear(cor(mistura("161233", "C9602E", k)))
        if k:
            riscos(T.c, T.t, 560, 830, h="FFB347", a=.35, r0=420, w=40)

    def g23(T):
        t = T.t
        with T.plano() as c:
            d = 170 * (1 - sai(t, tfo + .02, ac))
            with em(c, 60 - d, -330 + d * .9, 1, 14):
                for i in range(4):
                    c.drawLine(-90, 340 + i * 60, -10, 300 + i * 56, risco(INK, 78))
                    c.drawLine(-90, 340 + i * 60, -10, 300 + i * 56, risco("C98F68", 62))
                c.drawLine(0, 330, 0, -60, risco(INK, 44))
                c.drawLine(0, 330, 0, -60, risco("F2D9A0", 28))
                if t < ac:
                    forma(c, oval(0, -86, 34, 42), LINHA, 9)
                else:
                    u = sai(t, ac, ac + .2)
                    fl = 1 + .1 * sin(t * 27)
                    halo(c, 0, -130, 700 * u, "FFB347", .8)
                    for h, k in (("E8383F", 1.0), ("FF8A2A", .78), ("FFD23F", .55), ("FFF6D8", .3)):
                        c.drawPath(curva([(0, -100 - 300 * k * u * fl, 1), (96 * k * u, -130 * k - 30), (60 * k * u, -44), (-60 * k * u, -44), (-96 * k * u, -130 * k - 30)]), cheio(h))
                    c.drawPath(oval(0, -66, 20, 26), cheio("5A1226"))
                    faiscas(c, 0, -110, t, ac, 30, "FFD23F", .7, 1000)
            if t < ac + .1:
                with em(c, 190, -150, 1, 14):
                    forma(c, caixa(-20, -170, 230, 170, 10), LINHA, 10, "A3203C")
                    c.drawRect(skia.Rect.MakeLTRB(-20, -160, 24, 160), cheio("5A3A2A"))
    N.append(Cena(t23, f23, g23, [(t23, dict(x=80, y=-250, zoom=1.0, rol=5)), (ac, dict(x=50, y=-330, zoom=1.35, rol=-3)), (p4[1], dict(x=40, y=-420, zoom=1.7, rol=3))], None, [(ac, 24)], corte="chicote"))

    # 24 a sombra sobe
    t24, tsu2, tpa, tci = p4[1], S("subiu a igreja"), S("passou do"), S("cobriu")
    n24 = A({**NINA, "mao_dir": lambda c, t, p: fosf(c, t)}, [(t24, dict(x=0, brow=-1, gx=0, mrx=70, mry=-110, frx=50, flx=-50, smile=.4)), (tpa, dict(gy=-.8, mrx=80, mry=-150), .2)])

    def fosf(c, t):
        c.save()
        c.rotate(90)
        with em(c, 0, 0, 1, -math.degrees(0)):
            pass
        c.restore()
        c.drawLine(0, 0, 60, 0, risco(INK, 16))
        c.drawLine(0, 0, 60, 0, risco("F2D9A0", 8))
        halo(c, 74, 0, 420 + 30 * sin(t * 17), "FFB347", .75)
        c.drawPath(oval(84, 0, 30, 18), cheio("FFD23F"))
        c.drawPath(oval(78, 0, 15, 9), cheio("FFFFFF"))
    tam = lambda t: chave(t, (t24, .9), (tsu2, 1.5), (tpa, 3.0), (tci, 4.1), (tci + .8, 5.4))
    sg = A(SNINA, [(t24, dict(brow=-1, olho=1, mrx=80, mry=60, mlx=-80, mly=60, frx=60, flx=-60)), (tci, dict(open=.6, smile=.6, mrx=130, mry=-60, mlx=-130, mly=-60), .5)], semente=5)

    def g24(T):
        t = T.t
        with T.plano(560) as c:
            sg(c, t, x=0, y=60, esc=tam(t))
        with T.plano(-40) as c:
            n24(c, t)
    N.append(Cena(t24, lambda T: praca(T, .72, sol=False), g24, [(t24, dict(x=20, y=-280, zoom=1.35, rol=-3, hor=190)), (tsu2, dict(x=0, y=-560, zoom=1.0, rol=3, hor=230)), (tpa, dict(x=0, y=-900, zoom=.78, rol=-4, hor=300)), (tci, dict(x=0, y=-1080, zoom=.62, rol=2, hor=330)), (p5[0], dict(x=0, y=-1300, zoom=.55, rol=-2, hor=360))], None, [(tci, 20)]))

    # 25 luta 2: a gigante
    a2, z2 = p5
    q1, q2, q3, q4 = a2 + .75, a2 + 1.35, a2 + 2.35, a2 + 3.35
    gi = A(SNINA, [(a2, dict(x=-430, brow=-1, mrx=60, mry=0, mlx=60, mly=0, frx=60, flx=-70), .01), (q1 - .1, dict(mrx=130, mry=-40, lean=10), .1), (q2 - .1, dict(mlx=150, mly=-60, mrx=140, mry=20, lean=-6), .1), (q2 + .35, dict(lean=-20, mrx=120, mry=-60, mlx=120, mly=-80, open=.8), .25),
                   (q3 - .45, dict(lean=-34, mrx=20, mry=-150, mlx=-10, mly=-150, hip=10), .3), (q3 - .06, dict(lean=44, mrx=150, mry=90, mlx=130, mly=100, hip=40, frx=90, flx=-110, open=1), .12), (q3 + .4, dict(lean=0, hip=0, mrx=60, mry=20, mlx=-50, mly=60, open=0, frx=60), .25), (q4 - .3, dict(mrx=-110, mry=-60, lean=-20), .2), (q4 - .05, dict(mrx=110, mry=-150, lean=0, open=.6), .1)])

    def braco_g(t):
        L = [None] * 8
        if t < q1 + .3:
            k = entra(t, q1 - .2, q1)
            L[0] = (-300 - 330 * k, -800 + 40 * k)
        if q1 + .25 < t < q2 + .4:
            k = entra(t, q2 - .2, q2)
            for j, y in ((0, -760), (2, -620), (4, -480), (6, -330)):
                L[j] = (-260 - 360 * k, y)
        return L

    def g25(T):
        t = T.t
        lev = suave(t, q3 - .6, q3 - .3) * (1 - entra(t, q3 - .14, q3))
        giro = -170 * suave(t, q3 - .6, q3 - .3) + (170 + 0) * 0
        cai = suave(t, q3 + .3, q3 + .9)
        with T.plano(60) as c:
            if t < q3 - .6 or t > q3 + .3:
                sombrona(c, 360 + (50 if t > q3 else 0), 40, .82 if t < q3 else (.55 + .27 * cai), t, braco_g(t), boca_=.7, tremor=8 if t > q3 else 0, raiva=1 if t < q3 else 0)
            else:
                x = chave(t, (q3 - .6, 330), (q3 - .3, -330), (q3 - .14, -280), (q3, 420))
                y = chave(t, (q3 - .6, 0), (q3 - .3, -1180), (q3 - .14, -1180), (q3, 60))
                r = chave(t, (q3 - .6, 0), (q3 - .3, 170), (q3 - .14, 180), (q3, 330))
                with em(c, x, y, 1, r):
                    sombrona(c, 0, 380 if t < q3 else 180, .8 if t < q3 else .65, t, boca_=1, raiva=0)
        with T.plano() as c:
            gi(c, t, esc=2.8, y=40)

    def x25(T):
        t = T.t
        with T.plano(-10) as c:
            estouro(c, -140, -600, t, q1, 340, "FFFFFF", "7CC0F0", .26)
            estouro(c, -120, -500, t, q2, 430, "FFFFFF", "FFB347", .3)
            onda(c, 430, 20, t, q3, 1100, "FFE0A0", .55, .3, 40)
            fumaca(c, 430, 20, t, q3, 14, 130, "9A9AD8", "6A6AB0", 1.3, 3, 160)
            cacos(c, 430, 20, t, q3, 18, "8A86C8", "5A5698", 46, 1300, 1.3, 2, 40)
            rastro(c, -260, -640, 980, 230, 230 + 170 * sai(t, q3 - .14, q3 + .02), "FFFFFF", "FFB347", 130, 1 - suave(t, q3, q3 + .2))
    N.append(Cena(a2, lambda T: praca(T, .72, sol=False, xi=0), g25, [(a2, dict(x=-20, y=-600, zoom=.64, rol=-4, hor=200)), (q1, dict(x=-40, y=-640, zoom=.78, rol=4, hor=170)),
        (q1 + .3, dict(x=-90, y=-600, zoom=1.05, rol=-7, hor=110, corta=1)), (q2 + .35, dict(x=-80, y=-680, zoom=.84, rol=3, hor=140)),
        (q3 - .62, dict(x=-20, y=-850, zoom=.54, rol=7, hor=200, corta=1)), (q3, dict(x=20, y=-640, zoom=.64, rol=-6, hor=210)), (q3 + .5, dict(x=40, y=-600, zoom=.66, rol=2, hor=210)),
        (q4 - .5, dict(x=-300, y=-960, zoom=.9, rol=-5, hor=90, corta=1)), (z2, dict(x=-200, y=-920, zoom=.78, rol=4, hor=100))], x25, [(q1, 30), (q2, 38), (q3, 70)], [(q1, "7CC0F0", .07), (q2, "FFB347", .08), (q3, LINHA, .11)]))

    # 26 nao bateu; puxou a linha
    t26, tpu, tli = z2, S("Ela puxou"), S("linha Quatrocentas")
    g26a = A(SNINA, [(t26, dict(x=-430, brow=-1, mrx=110, mry=-150, open=.3, frx=60, flx=-70), .01), (S("nao bateu"), dict(brow=.2, open=0, mrx=100, mry=-60, olho=1.05), .35), (tpu - .2, dict(mrx=140, mry=-10, lean=14), .25), (tpu + .25, dict(mrx=-90, mry=-40, lean=-22, brow=-.6, open=.5, smile=1), .3), (tli + .4, dict(mrx=-110, mry=-120, lean=-26), .4)])

    def g26(T):
        t = T.t
        k = suave(t, tli + .25, p6[1] + .1)
        with T.plano(60) as c:
            sombrona(c, 380, 40, .82, t, boca_=.4 + .5 * suave(t, tpu, tli), raiva=0, abre=k * .85, tremor=14 * suave(t, tpu + .2, tli) * (1 - k), olho=1)
        with T.plano() as c:
            g26a(c, t, esc=2.8, y=40)
            P = g26a.pose(t)
            if t > tpu - .1:  # o fio esticado
                hx, hy = -430 + (40 + P["mrx"]) * 2.24 + 20 * P["lean"] * .1, 40 - 2.8 * (.8 * 270) + P["mry"] * 2.24
                hy -= 0
                q = [(380, -330), (180 + 40 * sin(t * 9), -370), (0, -440 + 30 * sin(t * 13)), (hx, hy)]
                c.drawPath(curva(q, False), risco(LINHA, 12))
                n = int(8 * suave(t, tpu + .2, p6[1]))
                for i in range(n):  # rolo de linha que vai saindo
                    c.drawPath(curva([(hx + 40 * cos(i * 2 + t * 5), hy + 40 * sin(i * 2 + t * 5)), (hx - 90 - 30 * i, hy + 60 + 40 * sin(i * 3 + t * 4)), (hx - 40 * i, hy + 160 + 30 * i)], False), risco(LINHA, 9))
    N.append(Cena(t26, lambda T: praca(T, .72 - .4 * suave(T.t, tli + .3, p6[1]), sol=False), g26, [(t26, dict(x=-200, y=-920, zoom=.78, rol=4, hor=100)), (S("nao bateu") + .5, dict(x=-60, y=-760, zoom=.72, rol=-3, hor=140)),
        (tpu - .1, dict(x=250, y=-440, zoom=1.7, rol=6, hor=60, corta=1)), (tpu + .35, dict(x=190, y=-440, zoom=1.35, rol=-3, hor=80)), (tli, dict(x=-90, y=-640, zoom=.7, rol=3, hor=160)), (p6[1], dict(x=-60, y=-660, zoom=.6, rol=-3, hor=190))], lambda T: titulo(T.c, ["PUXOU!"], 540, 1430, T.t, tpu + .2, 240, LINHA, dura=.8), [(tpu + .2, 18), (tli + .3, 30)]))

    # 27 correndo pra casa
    t27 = S("Quatrocentas sombras sairam")

    def g27(T):
        t = T.t
        L = []
        for i in range(44):
            z = 1900 - ((t - t27) * 1050 + acaso(i) * 2600) % 2600
            L.append((z, i))
        for z, i in sorted(L, reverse=True):
            if z < -640:
                continue
            x = (acaso(i, 2) - .5) * 1700
            F = (SZE, SRUI, STEO, SNINA)[i % 4]
            with T.plano(z) as c:
                k = corre(t + i * .13, 17, 1)
                boneco(c, F, {**P0, **k, "x": x, "dir": 1 if i % 2 else -1, "smile": 1, "open": .6, "mrx": k["mrx"], "mry": -60 if i % 3 == 0 else 60, "olho": 1.1}, t)
    N.append(Cena(t27, lambda T: praca(T, .15, xi=0), g27, [(t27, dict(x=-60, y=-420, zoom=.95, rol=-4, hor=150)), (S("correndo"), dict(x=40, y=-330, zoom=1.1, rol=4, hor=170)), (S("O Teo voltou"), dict(x=0, y=-560, zoom=.8, rol=-2, hor=190))], corte="flash"))

    # 28 Teo na janta
    t28, tre = S("O Teo voltou"), S("reclamando")
    te = A(TEO, [(t28, dict(x=170, dir=-1, y=30, smile=.8, brow=.3, gx=.3)), (tre, dict(brow=-.6, open=.5, mrx=100, mry=-40, smile=-.4, gy=.4), .15)], fala=[(tre, X("fria"))])
    ma = A(MAE, [(t28, dict(x=-10, dir=1, brow=1, open=.6, smile=.8, olho=1.2, mrx=110, mry=20)), (tre, dict(x=40, smile=1, blink=1, cab=10, mrx=130, mry=0), .3)])
    ni8 = A(NINA, [(t28, dict(x=-270, y=30, smile=.9, brow=.4, gx=.7)), (tre, dict(blink=0, smile=1, open=.3), .2)])

    def g28(T):
        with T.plano(110) as c:
            sm = A(STEO, [(t28, dict(x=330, dir=-1, esc=1.2, smile=1, open=.4))])
            sm(c, T.t)
        with T.plano(50) as c:
            ma(c, T.t)
            te(c, T.t, V.boca)
            ni8(c, T.t)
        with T.plano() as c:
            forma(c, caixa(-520, -170, 520, -120, 14), "F7EBD0", 10, "D6C3B0")
            for x in (-420, 420):
                forma(c, caixa(x - 26, -120, x + 26, 60), "A8602E", 9)
            for x in (-280, 0, 230):
                forma(c, oval(x, -186, 88, 22), "FFFFFF", 9)
                forma(c, oval(x, -190, 58, 12), "E08E3A", 6)
    N.append(Cena(t28, lambda T: parede(T, "F2C9A8", "D9A07A"), g28, [(t28, dict(x=0, y=-320, zoom=1.05, rol=3, hor=130)), (tre, dict(x=120, y=-340, zoom=1.7, rol=-3, hor=90)), (S("O Coronel ficou"), dict(x=60, y=-320, zoom=1.25, rol=2, hor=120))]))

    # 29 o Coronel sem nenhuma
    t29, thj = S("O Coronel ficou"), S("Hoje ele")
    b29 = A(BRASA, [(t29, dict(x=0, brow=1, gy=.9, gx=.2, open=.2, cab=10, mrx=90, mry=40)), (t29 + 1.2, dict(gy=0, olho=1.3, open=.5), .2)])

    def g29(T):
        with T.plano() as c, camada(c, a=1 - .45 * suave(T.t, t29 + .8, thj)):
            b29(c, T.t)
    N.append(Cena(t29, lambda T: praca(T, xi=-700), g29, [(t29, dict(x=0, y=-110, zoom=1.5, rol=-3, hor=260)), (thj, dict(x=20, y=-480, zoom=1.5, rol=3, hor=110))]))
    b30 = A(BRASA, [(thj, dict(x=0, brow=-1, open=1, mrx=120, mry=-120, mlx=-120, mly=-120)), (thj + .5, dict(dir=-1), .1), (thj + 1.0, dict(dir=1, mrx=60, mry=-170), .1), (S("e ninguem"), dict(brow=1, open=.3, mrx=60, mry=60, mlx=-50, mly=80, smile=-1), .3)])
    P30 = [(F, x, v) for F, x, v in ((ZE, -900, 330), (MAE, 900, -300), (RUI, -1300, 360), (GARCOM, 1300, -340))]

    def g30(T):
        with T.plano(40) as c, camada(c, a=.42 - .12 * suave(T.t, thj, t31)):
            b30(c, T.t)
            if T.t < S("e ninguem"):
                if sin(T.t * 6) > -.3:
                    escreve(c, "EI!", 190, -640, 90, "FFFFFF", 18)
        with T.plano() as c:
            for i, (F, x, v) in enumerate(P30):
                xx = x + v * (T.t - thj) * 1.4
                k = corre(T.t + i, 9, .6)
                boneco(c, F, {**P0, **k, "lean": 2, "x": xx, "dir": 1 if v > 0 else -1, "smile": .5, "mry": 90, "mly": 90}, T.t)
        for i, (F, x, v) in enumerate(P30):
            pass
    t31 = S("So tem um")
    N.append(Cena(thj, lambda T: praca(T, xi=0), g30, [(thj, dict(x=0, y=-430, zoom=1.25, rol=3, hor=150)), (S("e ninguem"), dict(x=0, y=-380, zoom=1.0, rol=-2, hor=190)), (t31, dict(x=0, y=-500, zoom=.75, rol=2, hor=200))]))

    # 31 o fosforo apagou
    def quarto(T, luz=0.0):
        T.ceu(("2A2F6A", "3E4A94"))
        with T.plano(500) as c:
            c.drawRect(skia.Rect.MakeLTRB(-2400, -2600, 2400, 20), degrade((0, -1600), (0, 0), ["3A4690", "6A7AC8"]))
            for i in range(-12, 13):
                c.drawRect(skia.Rect.MakeLTRB(i * 170, -2600, i * 170 + 70, 20), cheio("4A58A6", .35))
            c.drawRect(skia.Rect.MakeLTRB(-2400, -60, 2400, 20), cheio("2A2F6A"))
        T.chao("3A3F7A", "22264F", SOMB, a=.4)

    t31b = S("faz tres")

    def g31(T):
        with T.plano() as c:
            forma(c, caixa(-420, -150, 420, -110, 10), "8A5A78", 10, "5E3A58")
            with em(c, -60, -190, 1.5, 6):
                forma(c, oval(60, 20, 170, 34), "C9D3F0", 9, "8E9AC8")
                c.drawPath(curva([(-60, 8), (0, 0), (60, -4), (120, -30), (150, -26)], False), risco(INK, 30))
                c.drawPath(curva([(-60, 8), (0, 0), (60, -4)], False), risco("D9C9A0", 16))
                c.drawPath(curva([(60, -4), (120, -30), (150, -26)], False), risco("3A2A3A", 16))
                u = (T.t - t31) * .5
                c.drawPath(curva([(150, -40), (170 + 14 * sin(T.t * 2), -110), (140, -190), (180 + 20 * sin(T.t * 1.5), -280)], False), risco("C9D3F0", 10, .5))
    N.append(Cena(t31, lambda T: quarto(T), g31, [(t31, dict(x=0, y=-280, zoom=1.2, rol=-4, hor=60)), (S("E a minha sombra nao"), dict(x=60, y=-230, zoom=2.0, rol=3, hor=20))]))

    # 32 nao diminuiu
    t32, tdi, t33 = S("E a minha sombra nao"), S("diminuiu"), S("Toda noite")
    n32 = A(NINA, [(t32, dict(x=0, brow=.4, gx=0)), (S("nao diminuiu"), dict(gx=-.9, gy=-.6, brow=1, olho=1.2, cab=-6), .3)])
    s32 = A(SNINA, [(t32, dict(x=0, brow=0, olho=1, mrx=60, mry=90, mlx=-50, mly=95, gx=0, gy=.5))])

    def g32(T):
        with T.plano(480) as c:
            s32(c, T.t, x=-30, y=20, esc=chave(T.t, (t32, 2.6), (tdi + .5, 3.6)))
        with T.plano() as c, camada(c, mult="B0B4F0"):
            n32(c, T.t, esc=.9)
    N.append(Cena(t32, lambda T: quarto(T), g32, [(t32, dict(x=0, y=-250, zoom=1.7, rol=3, hor=170)), (t33, dict(x=0, y=-620, zoom=.85, rol=-2, hor=230))]))

    # 34 na cama
    tol, a7, z7 = S("olhando pra"), *p7
    n33 = A(NINA, [(t33, dict(x=0, brow=1, olho=1.25, gx=-.3, gy=-.5, smile=-.4))])
    s33 = A(SNINA, [(t33, dict(brow=0, gx=0, gy=.4, mrx=60, mry=95, mlx=-50, mly=95)), (tol, dict(cab=14, cabx=30, gy=.8, gx=.3), .9)])

    def cama(c, t):
        forma(c, caixa(-420, -330, -370, 60, 14), "8A5A78", 10)
        forma(c, oval(-230, -190, 130, 56), "E6EAFB", 9, "A9B2DC")
        with em(c, -230, -205, .82, -8):
            P = {**P0, **n33.pose(t), "x": 0}
            cab_menina(c, NINA, P, t)
        forma(c, curva([(-330, -110, 1), (-230, -160), (-60, -170), (200, -150), (420, -110, 1), (420, 60, 1), (-400, 60, 1)]), "F28C28", 10, "C0661A", (-30, -20))
        for l in (-1, 1):
            forma(c, oval(-230 + l * 74, -140, 24, 20), "C98F68", 8)

    def g33(T):
        with T.plano(480) as c:
            s33(c, T.t, x=120, y=20, esc=3.3)
        with T.plano() as c, camada(c, mult="B8BCF4"):
            cama(c, T.t)
    N.append(Cena(t33, lambda T: quarto(T), g33, [(t33, dict(x=-60, y=-330, zoom=1.25, rol=3, hor=170)), (S("parada"), dict(x=0, y=-560, zoom=.9, rol=-2, hor=200)), (tol + .4, dict(x=30, y=-720, zoom=.95, rol=2, hor=130)), (a7, dict(x=70, y=-900, zoom=1.15, rol=0, hor=60)), (z7, dict(x=90, y=-1000, zoom=1.4, rol=-2, hor=20))]))

    # 35 ela gostou de ganhar
    t35, tgn = S("Ela gostou"), S("ganhar")
    s35 = A(SNINA, [(t35, dict(brow=0, open=0, smile=1, gx=.2, gy=0, cab=12)), (tgn - .1, dict(open=.75, smile=1, wide=1.5, brow=-.7, cab=16), .5)])

    def g35(T):
        with T.plano() as c:
            s35(c, T.t, x=0, y=0, esc=1.6)
    N.append(Cena(t35, lambda T: (T.c.clear(cor("5664B4")), riscos(T.c, T.t * .3, h="4A58A6", a=.8, r0=300, w=80)), g35, [(t35, dict(x=20, y=-460, zoom=1.35, rol=4)), (tgn, dict(x=30, y=-480, zoom=1.9, rol=-3)), (V.dur, dict(x=34, y=-490, zoom=2.5, rol=2))], None, [(tgn, 14)]))

    global SONS, LUTAS
    SONS = [(.2 + i * .32, "soco", .32) for i in range(11)] + [(t2 + .2 + i * .34, "metal", .14) for i in range(8)] + [(t2 + 1.2, "soco", .25), (ten + .1, "rasga", .35), (S("vai sumindo"), "brilho", .2), (t7 + .5, "passo_gigante", .6), (S("quatrocentas sombras"), "gongo", .3), (tcz, "boing", .3), (tcz + .1, "soco", .2),
            (tga + .3, "rasga", .4), (tsu, "brilho", .22), (t12 + .35, "pop", .3), (t12 + .65, "pop", .3), (S("a menos"), "coracao", .45), (tde, "gongo", .3), (t14, "multidao", .3), (tri, "multidao", .25), (tmd, "sino", .35), (tpi - .3, "boing", .2), (a1 + .15, "rugido", .45)] + [(h, "soco_grande", .42) for h in H] + [(h - .15, "vento", .3) for h in H] + [
            (tso, "soco_grande", .7), (tig, "sino", .6), (tra, "rasga", .7), (tra + .05, "soco", .5), (tca + .1, "soco", .35), (tag, "metal", .3), (tes - .3, "rugido", .35), (S("quem manda"), "coracao", .5), (S("mais perto"), "coracao", .5), (tfo + .1, "fosforo", .55), (ac, "soco", .35), (tsu2, "passo_gigante", .5), (tpa, "sino", .25), (tci, "soco_grande", .5),
            (q1, "soco_grande", .6), (q2, "soco_grande", .65), (q3 - .6, "vento", .5), (q3 - .12, "vento", .5), (q3, "soco_grande", .85), (q3 + .1, "racha", .5), (q4 - .1, "vento", .4), (tpu + .2, "rasga", .5), (tli + .25, "rasga", .5), (tli + .4, "brilho", .4), (t27, "passos", .5), (t27 + 1.3, "passos", .5), (t28, "porta", .3), (t29 + 1.2, "boing", .2), (t31b, "vento", .15), (tdi, "coracao", .5),
            (a7 - .3, "coracao", .6), (a7 + .4, "coracao", .65), (tgn, "gongo", .3), (tgn + .05, "rugido", .3)]
    LUTAS = [(0, 3.9), (a1, t18 + 1.2), (tfo + .35, p6[1])]
    return N


sons = lambda V: SONS
lutas = lambda V: LUTAS
