"""Sombra costurada, em 3D. Largo da igreja: as sombras vivem na fachada e no chao, em perspectiva."""
from filme import *

CLIMA = "misterio"
FORTE = "briga sombra perde sumindo mãe perdeu quatrocentas cachorro irmão sumiu desafiei meio-dia igreja junto agulha perto fósforo cidade linha correndo fria ouve problema diminuiu mim ganhar"
SONS, LUTAS = [], []
sons = lambda V: SONS
lutas = lambda V: LUTAS
SOM, OLHO = "1C0F38", "FFE9A8"


# ---------- elenco ----------
def cab_franja(cabelo, laco=None):
    def f(c, F, p, t):
        peca(c, curva([(0, -54), (36, -44), (53, -10), (56, 34, 1), (30, 42), (-30, 44), (-56, 36, 1), (-54, -10), (-36, -44)]), cabelo, 14)
        rosto(c, F, p, t)
        if p.get("costas"):
            peca(c, curva([(0, -54), (36, -44), (53, -10), (56, 34, 1), (0, 46), (-56, 36, 1), (-54, -10), (-36, -44)]), cabelo, 16)
        elif not _s():
            peca(c, curva([(-50, 30, 1), (-54, -8), (-38, -43), (0, -55), (36, -44), (52, -8), (52, 6, 1), (40, -16, 1), (4, -20), (-26, -16, 1), (-34, 30, 1)]), cabelo, 11)
        if laco:
            for s in (-1, 1):
                peca(c, curva([(-30, -48), (-30 + s * 24, -66, 1), (-30 + s * 26, -38, 1)]), laco, 5, 2, 3.4)
            peca(c, oval(-30, -50, 7, 7), laco, 3, 0, 3)
    return f


import desenho  # noqa: E402
_s = lambda: desenho._sil[0]


def jardineira(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(-90, -40, 90, 40), cheio("E2A93A"))
    c.drawRect(skia.Rect.MakeLTRB(-20, -66, 28, -30), cheio("E2A93A"))
    for x in (-17, 25):
        c.drawLine(x, -60, x * 1.1, -130, risco("E2A93A", 9))
        c.drawCircle(x, -56, 4, cheio("FFF3D2"))
    c.drawPath(poli([(-90, -40), (-20, -40), (-20, -66), (28, -66), (28, -40), (90, -40)], False), risco(INK, 3.4))


NINA = dict(pele="C98A62", roupa="E9E0F0", calca="E2A93A", sapato="B8344A", cabeca=cab_franja("241628", "D8344A"), rosa="E0604F", alto=.74, raio=46, wbraco=20, wperna=27, largo=.86, peito=jardineira, cilio=1, tpe=.85)
TEO = dict(pele="C98A62", roupa="4FA06A", calca="3A5E9A", sapato="7A4A34", manga="curta", cabeca=cab_curto("241628", 14), rosa="E0604F", alto=.62, raio=44, wbraco=18, wperna=24, largo=.8, tpe=.8)
MAE = dict(pele="B8764E", roupa="8E6FC0", calca="8E6FC0", saia="8E6FC0", sapato="3A2540", manga="curta", perna_nua=1, cabeca=cab_coque("241628"), cilio=1, rosa="D9583F")


def bicorne(c, F, p, t):
    peca(c, curva([(-74, -26, 1), (-50, -58), (0, -92), (50, -60), (76, -24, 1), (36, -38), (0, -42), (-40, -38)]), "2A1C4A", 14)
    if not _s():
        c.drawPath(curva([(-70, -28), (-46, -52), (0, -84), (46, -54), (70, -27)], False), risco("E9B93C", 4))
        c.drawCircle(4, -62, 9, cheio("D8344A")), c.drawCircle(4, -62, 9, risco(INK, 3))
    peca(c, curva([(-8, -78), (-26 + 4 * sin(t * 4), -124), (-54 + 6 * sin(t * 4), -118), (-30, -96)]), "F4EFE6", 7, 2, 3.4)


def bigode_cel(c, F, p, t, fx):
    y = 21 - 2 * p["open"]
    for s in (-1, 1):
        peca(c, curva([(fx, y - 4, 1), (fx + s * 24, y - 6), (fx + s * 44, y - 4), (fx + s * 56, y - 24, 1), (fx + s * 54, y + 6), (fx + s * 28, y + 13), (fx, y + 6, 1)]), "D9602A", 5, 0, 3.4)


def suica(c, F, p, t, fx):
    c.drawPath(curva([(-50, -16, 1), (-26, -10), (-18, 30), (-30, 52, 1), (-60, 40, 1)]), cheio("D9602A"))


def farda(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(-6, -200, 22, 60), cheio("8E1F34"))
    for i in range(4):
        for x in (-12, 28):
            c.drawCircle(x, -106 + i * 26, 5, cheio("E9B93C"))
        c.drawLine(-10, -106 + i * 26, 26, -106 + i * 26, risco("E9B93C", 4))
    c.drawPath(poli([(-90, -150), (90, -24), (90, -8), (-90, -134)]), cheio("F4EFE6"))
    c.drawRect(skia.Rect.MakeLTRB(-90, -14, 90, 2), cheio("2A1C4A"))


def dragona(c, t, p, tr):
    for x in (-44, 46):
        for i in range(4):
            c.drawLine(x - 12 + i * 8, -tr + 24, x - 12 + i * 8, -tr + 38, risco("E9B93C", 5))
        peca(c, oval(x, -tr + 18, 19, 9), "E9B93C", 5, 2, 3.4)
    peca(c, curva([(-24, -tr + 12), (-22, -tr - 10), (24, -tr - 10), (26, -tr + 12)]), "8E1F34", 6, 0, 3.6)


CEL = dict(pele="E3A27C", roupa="C22F45", calca="F0E8DA", sapato="1D1230", largo=1.22, alto=1.16, wbraco=32, wperna=36, cabeca=cab_curto("D9602A", 0, bicorne), bigode=bigode_cel, barba=suica, pelo="D9602A", sobr=9, peito=farda, gola=dragona, raio=48, rosa="D9583F")
PADA = dict(pele="D99A70", roupa="F0E8F4", calca="8FB2D6", sapato="F4EFE6", barriga=1, cabeca=cab_curto("3A2030", 0, lambda c, F, p, t: peca(c, curva([(-40, -34, 1), (-52, -66), (-20, -88), (4, -80), (30, -90), (54, -64), (42, -32, 1)]), "FFFFFF", 10)), bigode=bigodao("3A2030"))
HOMEM = dict(pele="E9B48E", roupa="4F8FB8", calca="4A3A34", sapato="1D1230", cabeca=cab_curto("5A3420", 8), bigode=bigodao("5A3420", 24))
MOCA = dict(pele="7A4630", roupa="D9A441", saia="D9A441", calca="7A4630", perna_nua=1, manga="curta", sapato="B8344A", cabeca=cab_coque("1E1420"), cilio=1)
GARCOM = dict(pele="9A5B3A", roupa="F4EFE6", calca="26222E", sapato="1D1230", cabeca=cab_curto("1E1420"), bigode=bigodao("1E1420", 20), peito=lambda c, t, p: (c.drawPath(poli([(-60, -150), (-4, -20), (-60, 60)]), cheio("26222E")), c.drawPath(poli([(70, -150), (14, -20), (70, 60)]), cheio("26222E"))),
              mao_dir=lambda c, t, p: (c.rotate(-p.get("bandeja", 0)), c.drawLine(-46, -8, 60, -8, risco(INK, 12)), c.drawLine(-46, -8, 60, -8, risco("C9C2DC", 6))))

SOLTO = dict(mrx=20, mry=150, mlx=-26, mly=152, md="solta", me="solta", frx=22, flx=-20, hip=0, lean=0)
GUARDA = dict(mrx=62, mry=6, mlx=48, mly=18, md="punho", me="punho", frx=48, flx=-42, hip=16, lean=5, brow=-.6)
SOCO = dict(mrx=170, mry=0, mlx=-30, mly=40, md="punho", me="punho", frx=74, flx=-66, hip=30, lean=16, brow=-.9, open=.6)
ARMA = dict(mrx=2, mry=50, mlx=74, mly=34, md="punho", me="punho", frx=50, flx=-50, hip=24, lean=-12, brow=-.9)
MEDO = dict(mrx=26, mry=-6, mlx=10, mly=0, md="aberta", me="aberta", brow=1, hip=26, frx=14, flx=-14, lean=-8, open=.3)


def costuras(k=1.0, n=16):
    """Cabecinhas e pontos costurados na sombra do Coronel."""
    def f(c):
        P = [((acaso(i, 1) - .5) * 190, -70 - 330 * acaso(i, 2)) for i in range(n)]
        for i, (x, y) in enumerate(P):
            if i >= n * k:
                break
            x = math.copysign(62 + 34 * acaso(i, 4), x)
            c.drawPath(oval(x, y, 24 + 8 * acaso(i, 5), 26), cheio(SOM))
        for i, (x, y) in enumerate(P):
            if i >= n * k:
                break
            x = math.copysign(62 + 34 * acaso(i, 4), x)
            for s in (-1, 1):
                c.drawPath(oval(x + s * 7, y - 3, 4.4, 5.6), cheio(OLHO, .85))
            for j in range(4):
                a = -1.2 + j * .8
                X, Y_ = x - math.copysign(24, x) * cos(a), y + 26 * sin(a)
                c.drawLine(X - 6, Y_ - 5, X + 6, Y_ + 5, risco("E4567A", 3.4))
    return f


# ---------- luz ----------
TARDE = dict(ceu=("35205E", "8A4486", "E8786E", "FFC07A"), nuvem="6A3474", nuv=.6, estrelas=.1, lua=(150, 20, .1), L=(-.55, .55, .6), sol="C4825C", amb1="9C82B0", amb2="70528A", nevoa="93507E", nev=(22, 90), tinta="F6DDE0", sombra=(0, -2, 15), halo=.1)
MEIO = dict(ceu=("3F86C8", "7EC0E0", "CDE8EC", "FFE9C0"), nuvem="FFFFFF", nuv=.6, estrelas=0, lua=(0, 80, .06), lua1="FFF6C8", lua2="FFF6C8", halo=1.6, L=(-.05, 1, .12), sol="A89670", amb1="A6A0C0", amb2="8078A2", nevoa="C9D4E0", nev=(26, 110), tinta="FFFFFF", sombra=(0, -2, 15), brilho=.28)
NOITE = dict(sombra=(0, -2, 15), lua=(-16, 26, .13))
BREU = dict(ceu=("05030E", "07040F", "0A0616", "0A0616"), nuv=0, estrelas=0, lua=(150, 20, .1), halo=0, sol="000000", amb1="0D0920", amb2="080514", nevoa="05030E", nev=(6, 40), tinta="1A1236", sombra=(0, 0, 10))
SALA = dict(L=(-.35, .8, .55), sol="B07A6E", amb1="A08CB8", amb2="6C558E", nev=(30, 90), sombra=(0, 0, 5), tinta="EBDCF0")
SALAN = dict(L=(-.35, .8, .55), sol="5A5296", amb1="6A5EA0", amb2="463A74", nev=(30, 90), sombra=(0, 0, 5), tinta="B8AEE0")
mix = lambda a, b, k: {n: (tuple(mistura(x, y, k) for x, y in zip(a[n], b[n])) if n == "ceu" else mistura(a[n], b[n], k) if isinstance(a.get(n), str) and isinstance(b.get(n), str) else b[n] if k > .5 else a.get(n, b[n])) for n in b if n in a or k > .5}

G = {}


def g(nome, fn):
    if nome not in G:
        G[nome] = fn()
    return G[nome]


def LARGO(S, acesos=True):
    m, L = g("largo", largo)
    S.malha(m)
    if acesos:
        for x, y, z in L:
            S.luz(x, y, z, 8, "FFC06A", .8, halo=1.1)


def muro():
    """Parede clara e comprida, na calcada, para a briga de sombras."""
    m = Malha()
    m.pol([(-30, 0, 20), (30, 0, 20), (30, 0, -1.6), (-30, 0, -1.6)], "86738E", PEDRA, 0)
    m.caixa(0, 0, -1.5, 40, .16, 1.6, "A793B4", LAJE, mt=LAJE)
    m.caixa(0, 0, -2.6, 40, 6.4, .8, "D2A684")
    m.caixa(0, 0, -2.18, 40, .8, .08, "B5785E")
    m.caixa(0, 6.4, -2.4, 40.4, .25, 1.4, "D9CFE6")
    for x in (-7.5, 7.5):
        with m.em(x, 0, -2.2):
            porta(m, 0, 0)
    return m


def cenas(V):
    T, som, B, A = V.T, SONS.append, V.boca, Ator

    def pe(S, a, xm, z, t, y=0.0, alfa=1.0, **k):
        k0 = {n: k.pop(n, d) for n, d in dict(larg=1.5, sobe=2.9, desce=.5, sombra=True).items()}

        def d(c):
            if alfa < 1:
                with camada(c, a=alfa):
                    a(c, t, B, **k)
            else:
                a(c, t, B, **k)
        S.papel(xm, y, z, d, larg=k0["larg"], sobe=k0["sobe"], desce=k0["desce"], sombra=k0["sombra"] and alfa > .5)

    def parede(S, a, xm, t, esc=1.0, z=-2.12, y=0.0, alfa=.86, extra=None, perto=.3, **k):
        """Sombra viva numa parede virada para a camera."""
        p = a.pose(t)
        p.update(k)
        S.plano(xm, y, z, (esc, 0, 0), (0, -esc, 0), lambda c: sombra_viva(c, a.F, p, t, alfa, extra=extra), perto=perto, fig=True)

    def chao(S, a, xm, z, t, comp=1.0, dx=0.0, alfa=.8, extra=None, esc=1.0, **k):
        """Sombra viva deitada no chao, cabeca para o fundo."""
        p = a.pose(t)
        p.update(k)
        S.plano(xm, .03, z, (esc, 0, 0), (-dx, 0, comp), lambda c: sombra_viva(c, a.F, p, t, alfa, extra=extra), perto=.05)

    def fuma(S, x, y, z, t, a, **k):
        if a <= t < a + 1.6:
            S.papel(x, y, z, lambda c: fumaca(c, 0, 0, t, a, **k), larg=3.5, sobe=3.5, desce=2, sombra=False, fig=False, deita=False)

    C = []
    cena = lambda *a, **k: C.append(Cena(*a, **k))
    MURO = lambda S: S.malha(g("muro", muro))

    # 1. dois educados; na parede, as sombras se socam
    qb = T("Quem briga")
    e1 = A(HOMEM, [(0, {**SOLTO, "sono": .6}), (qb, dict(gx=-.9, yaw=.2, sono=0, brow=.7), .3)], semente=1)
    e2 = A(MOCA, [(0, {**SOLTO, "dir": -1, "sono": .6}), (qb + .1, dict(gx=-.9, yaw=.2, sono=0, brow=.7), .3)], semente=3)
    h1, h2, h3 = .75, 1.7, qb + .75
    s1 = A(HOMEM, [(0, {**GUARDA}), (h1 - .3, ARMA, .16), (h1, SOCO, .08), (h1 + .3, GUARDA, .25), (h2, dict(lean=-26, open=.8, cabx=-14), .1), (h2 + .4, GUARDA, .25), (h3 - .3, ARMA, .18), (h3, {**SOCO, "mry": -40}, .08), (h3 + .5, GUARDA, .3)])
    s2 = A(MOCA, [(0, {**GUARDA, "dir": -1}), (h1, dict(lean=-26, open=.8, cabx=-14), .1), (h1 + .35, GUARDA, .25), (h2 - .3, ARMA, .16), (h2, SOCO, .08), (h2 + .35, GUARDA, .25), (h3, dict(lean=-40, rot=-20, open=1, cabx=-20), .1), (h3 + .6, GUARDA, .3)])

    def m1(S, t):
        MURO(S)
        parede(S, s1, -1.15, t, 2.1), parede(S, s2, 1.15, t, 2.1)
        pe(S, e1, -.72, .1, t), pe(S, e2, .72, .1, t)
    cena(0, m1, [(0, dict(x=.7, y=1.3, z=5.0, ax=0, ay=1.9, az=-1, lente=48, rol=-2)), (1.7, dict(x=-.3, y=1.3, z=4.6, ax=0, ay=1.9, az=-1, lente=48)), (qb, dict(x=-.6, y=1.5, z=4.4, ax=0, ay=2.2, az=-2, lente=48)), (h3 + .1, dict(x=.3, y=1.6, z=3.8, ax=0, ay=2.3, az=-2, lente=46, rol=3)), (4.1, dict(x=.6, y=1.6, z=4.2, ax=0, ay=2.2, az=-2, lente=52))],
         TARDE, lambda c, S, t: titulo(c, ["NINGUÉM", "BRIGA?"], W / 2, 330, t, 1.35, 190, dura=.75), treme=[(h1, 14), (h2, 14), (h3, 30)], impacto=[(h3, "FFC23A", .1)])
    [som((h, "soco", .8)) for h in (h1, h2)], som((h3, "soco_grande", .8)), som((h3 - .15, "vento", .5))

    # 2. fila do pao; quem perde entrega a sombra
    p2, rs, en = T("Discutiu"), T("As sombras resolvem"), T("E quem perde")
    f1 = A(HOMEM, [(0, {**SOLTO, "open": 0}), (p2 + .1, dict(mrx=70, mry=0, md="aponta", open=.7, brow=-1), .15), (rs, {**SOLTO, "open": 0, "brow": 0, "sono": .4}, .2), (en, dict(lean=16, brow=1, smile=-.8, mrx=80, mry=60, mlx=70, mly=70, md="aberta", me="aberta"), .3)])
    f2 = A(MOCA, [(0, {**SOLTO, "dir": -1}), (p2 + .3, dict(mrx=60, mry=-20, md="aberta", open=.7, brow=-1), .15), (rs, {**SOLTO, "open": 0, "brow": 0, "sono": .4}, .2), (en + .6, dict(mrx=90, mry=50, mlx=80, mly=60, md="aberta", me="aberta", smile=.9, brow=.4), .25)])
    pdr = A(PADA, [(0, {**SOLTO, "mrx": 60, "mry": 60, "mlx": -60, "mly": 60, "brow": .8}), (rs, dict(gx=.3, gy=-.6, open=.5), .2)])
    g1 = A(HOMEM, [(0, GUARDA), (rs + .35, ARMA, .16), (rs + .6, SOCO, .08), (rs + .95, dict(rot=-80, lean=-20, y=40, open=1, mrx=80, mry=-60), .2)])
    g2 = A(MOCA, [(0, {**GUARDA, "dir": -1}), (rs + .6, dict(lean=-30, cabx=-10), .1), (rs + .85, {**SOCO, "mry": -60}, .1), (rs + 1.3, dict(mrx=30, mry=-140, lean=0, hip=0), .2)])

    def balcao():
        m = muro()
        m.caixa(1.9, .16, -1.75, 1.9, 1.05, .6, "8A5638", TABUA, "C98F4A")
        m.caixa(1.9, 2.5, -1.8, 2.3, .12, 1.2, "B8344A")
        for i in range(5):
            m.bola(1.2 + i * .34, 1.3, -1.65, .13, "E2A050", .7, 10)
        m.pol([(.95, 2.85, -2.15), (2.85, 2.85, -2.15), (2.85, 3.45, -2.15), (.95, 3.45, -2.15)], "3A2540", LISO, .03)
        return m

    def rolo(c, t):
        """A sombra enrolada como tapete."""
        c.drawPath(caixa(-70, -20, 70, 20, 18), cheio("4A2F7A")), c.drawPath(caixa(-70, -20, 70, 20, 18), risco(INK, 5))
        c.drawPath(oval(70, 0, 9, 19), cheio("3A2560")), c.drawPath(oval(70, 0, 9, 19), risco(INK, 4))
        for s in (-1, 1):
            c.drawPath(oval(-10 + s * 12, -4, 7, 9 * (1 if t % 2 > .12 else .15)), cheio(OLHO))

    def m2(S, t):
        S.malha(g("balcao", balcao))
        S.papel(1.9, 3.0, -2.1, lambda c: escreve(c, "PADARIA", 0, 14, 74, "FFD98A"), larg=1.1, sobe=.4, desce=.2, sombra=False)
        pe(S, pdr, 1.95, -2.0, t, y=.16)
        if t < en:
            parede(S, g1, -1.5, t, 1.7), parede(S, g2, .2, t, 1.7)
        else:
            parede(S, A(MOCA, [(0, {**GUARDA, "dir": -1, "mrx": 30, "mry": -140, "smile": 1})]), .45, t, 1.7)
        pe(S, f1, -.85, .0, t), pe(S, f2, .55, .0, t)
        u = suave(t, en + .75, en + 1.35)
        if t > en:
            S.papel(-.42 + .55 * u, 1.05 + .1 * sin(pi * u), .3, lambda c: rolo(c, t), larg=.5, sobe=.4, desce=.4)
    cena(p2, m2, [(p2, dict(x=-1.2, y=1.4, z=4.4, ax=.3, ay=1.4, az=-.6, lente=46)), (rs, dict(x=-.4, y=1.5, z=4.2, ax=.1, ay=1.8, az=-1, lente=46)), (rs + .9, dict(x=.2, y=1.6, z=3.6, ax=-.3, ay=2.1, az=-1.6, lente=48, rol=3)), (en - .02, dict(x=.2, y=1.7, z=3.6, ax=-.3, ay=2.1, az=-1.6, lente=48)),
                  (en, dict(x=.7, y=1.3, z=4.0, ax=-.1, ay=1.35, az=0, lente=46, corta=1)), (9.4, dict(x=.1, y=1.25, z=3.4, ax=-.1, ay=1.25, az=0, lente=44))], TARDE, corte="chicote", treme=[(rs + .6, 12), (rs + .85, 18)])
    som((p2 + .1, "pop", .4)), som((rs + .6, "soco", .7)), som((rs + .85, "soco", .9)), som((en + .8, "vento", .4))

    # 3. sem sombra a pessoa some
    p3, pr, dm = T("Mas gente"), T("Primeiro"), T("Depois")
    hm = A(HOMEM, [(0, dict(mrx=60, mry=80, mlx=40, mly=90, hip=88, frx=70, flx=40, sono=.3, smile=-.4)), (pr, dict(mrx=40, mry=-130, md="aberta", open=.7, brow=.8, sono=0), .2), (pr + 1.1, dict(mrx=60, mry=60, open=.2, smile=-.6), .3)])
    gar = A(GARCOM, [(0, {**SOLTO, "mrx": 90, "mry": -10, "bandeja": 0, "sono": .5, "gy": -.3})])
    hm2 = A(HOMEM, [(0, {**SOLTO, "dir": -1, "mrx": 60, "mry": 60, "md": "aberta", "brow": 1, "open": .5}), (dm + .6, dict(mrx=70, mry=-10), .2)])
    mvelha = A({**MAE, "cabeca": cab_coque("8D8796"), "roupa": "C96A86", "saia": "C96A86"}, [(0, {**SOLTO, "smile": .2, "gx": 0, "yaw": .1, "mrx": 40, "mry": 70, "mlx": 0, "mly": 80})])

    def bar():
        m = muro()
        m.cilindro(-.1, .16, -.9, .45, .04, "D9CFE6", n=24)
        m.cilindro(-.1, 0, -.4, .05, .8, "4A3A5E", n=8)
        m.cilindro(-.1, .8, -.4, .62, .06, "C94F4F", n=26)
        m.cilindro(.35, .0, -.75, .3, .5, "8A5638", n=14)
        return m

    def mc(S, t):
        al = 1 - .82 * suave(t, p3 + .8, dm)
        if t < dm:
            S.malha(g("bar", bar))
            pe(S, hm, -.95, -.7, t, y=.05, alfa=al)
            x = 2.6 - 2.2 * (t - pr)
            k = {n: v for n, v in corre(t, 7, .5).items() if n in ("frx", "fry", "flx", "fly")}
            if t > pr - .3:
                pe(S, gar, x, .35, t, dir=-1, **k)
        else:
            S.malha(g("sala", sala))
            pe(S, mvelha, -.6, -.6, t)
            pe(S, hm2, .7, .2, t, alfa=.17)
    cena(p3, mc, [(p3, dict(x=.9, y=1.3, z=3.6, ax=-.4, ay=1.1, az=-.4, lente=42)), (pr, dict(x=.2, y=1.3, z=3.9, ax=-.2, ay=1.2, az=-.4, lente=44)), (dm - .02, dict(x=-.8, y=1.3, z=4.0, ax=-.2, ay=1.2, az=-.4, lente=46)),
                  (dm, dict(x=.9, y=1.4, z=4.0, ax=0, ay=1.25, az=-.2, lente=44, corta=1)), (15.2, dict(x=.2, y=1.4, z=3.2, ax=0, ay=1.3, az=-.2, lente=42))], lambda t: TARDE if t < dm else SALA)
    som((p3 + 1.0, "brilho", .35)), som((dm + .3, "coracao", .6))

    # 4. o Coronel e as quatrocentas
    p4, nu, qt = T("O Coronel Brasa"), T("nunca perdeu"), T("São quatrocentas")
    cel4 = A(CEL, [(0, {**SOLTO, "mrx": 34, "mry": 60, "md": "punho", "mlx": -56, "mly": 74, "me": "punho", "smile": .5, "brow": -.7}), (nu, dict(cab=-6, open=.0, smile=.9), .3)])
    scel = A(CEL, [(0, {**SOLTO, "mrx": 70, "mry": -60, "mlx": -80, "mly": -40, "md": "aberta", "me": "aberta", "brow": -1, "smile": .8})])

    def m4(S, t):
        LARGO(S)
        k = suave(t, qt - .2, qt + 1.3)
        parede(S, scel, .2, t, 2.4 + 2.3 * k, z=IGZ + .45, extra=costuras(.25 + .75 * k), perto=2.4, mrx=70 + 14 * sin(t * 3), mlx=-80 - 12 * sin(t * 2.6))
        pe(S, cel4, 0, 0, t, larg=2)
        if t < qt:
            for i in range(6):
                pessoa(S, i + 20, (-1) ** i * (1.9 + .5 * (i // 2)), -2 - .8 * (i // 2), t, modo="medo", k=.5, olha=0)
    cena(p4, m4, [(p4, dict(x=-1.0, y=.5, z=3.4, ax=0, ay=1.6, az=0, lente=48, rol=3)), (nu + .2, dict(x=.5, y=.7, z=3.0, ax=0, ay=1.7, az=0, lente=46)), (qt, dict(x=.8, y=.9, z=4.2, ax=0, ay=2.6, az=-2, lente=52, rol=-3)), (qt + 1.6, dict(x=.2, y=1.0, z=6.6, ax=0, ay=4.6, az=-6, lente=62)), (19.8, dict(x=-.4, y=1.2, z=7.2, ax=0, ay=4.6, az=-6, lente=62))], TARDE, treme=[(p4 + .1, 14)])
    som((p4, "passo_gigante", .8)), som((qt, "rugido", .4)), som((qt + .7, "rasga", .35))

    # 5. a minha tem medo de cachorro
    p5, am, mdc = T("A minha?"), T("A minha tem"), T("medo")
    ni5 = A(NINA, [(0, {**SOLTO, "smile": .1, "gy": 0}), (p5 + .2, dict(mrx=30, mry=60, md="aponta", brow=.6), .2), (am + .2, dict(gx=-.8, brow=.3, smile=-.4, mrx=20, mry=110), .2), (21.9, dict(gy=-.2, gx=0, sono=.6, smile=-.6), .2)])
    sn5 = A(NINA, [(0, {**SOLTO}), (mdc, {**MEDO}, .12)])

    def cachorro(c, t):
        y = -14 * abs(sin(t * 11))
        c.translate(0, y)
        for x in (-34, -18, 16, 32):
            c.drawLine(x, -26, x + 2 * sin(t * 20 + x), 0, risco(INK, 13)), c.drawLine(x, -26, x + 2 * sin(t * 20 + x), 0, risco("D9A05A", 7))
        peca(c, curva([(42, -52), (58, -72 + 6 * sin(t * 26)), (50, -46)]), "D9A05A", 3, 0, 3.4)
        peca(c, curva([(-44, -46), (0, -58), (44, -50), (42, -24), (-40, -22)]), "D9A05A", 8, 2.4, 3.6)
        peca(c, curva([(-74, -66), (-56, -88), (-32, -82), (-26, -56), (-48, -42), (-80, -50)]), "D9A05A", 7, 2.4, 3.6)
        peca(c, curva([(-46, -86), (-28, -92), (-22, -62), (-34, -60)]), "8A5638", 4, 0, 3.4)
        c.drawCircle(-56, -70, 5, cheio(INK)), c.drawCircle(-80, -60, 6, cheio(INK))
        if sin(t * 11) > 0:
            c.drawPath(curva([(-72, -50), (-58, -52), (-60, -40)]), cheio("8E1F34"))

    def m5(S, t):
        MURO(S)
        u = suave(t, mdc, mdc + .35)
        S.plano(-.35 - .55 * u, 0, -2.12, (1.25, 0, 0), (0, -1.25, 0), lambda c: sombra_viva(c, NINA, {**sn5.pose(t), "x": 3 * sin(t * 50) * u}, t))
        pe(S, ni5, -.35, .2, t)
        if t > am:
            S.papel(1.6 - 1.0 * sai(t, am, am + .5), 0, .3, lambda c: cachorro(c, t), larg=.6, sobe=.7, desce=.2)
    cena(p5, m5, [(p5, dict(x=.2, y=1.0, z=2.6, ax=-.3, ay=1.05, az=0, lente=40)), (am, dict(x=.3, y=.9, z=3.3, ax=-.1, ay=1.0, az=-.3, lente=42)), (22.0, dict(x=.6, y=.8, z=3.1, ax=-.15, ay=.95, az=-.3, lente=42, rol=-2)), (22.8, dict(x=.5, y=.85, z=2.8, ax=-.2, ay=.98, az=-.3, lente=42))], TARDE, corte="flash")
    som((am + .3, "pop", .5)), som((mdc, "boing", .5)), som((21.7, "pop", .4))

    # 6. segunda, terca, quarta
    p6, ter, qua, pt = T("Só que na segunda"), T("Na terça"), T("Na quarta"), T("botou")
    cel6 = A(CEL, [(0, {**SOLTO, "dir": -1, "smile": .7, "brow": -.8, "mrx": 50, "mry": 40, "md": "punho"})])
    te6 = A(TEO, [(0, {**SOLTO, "brow": .6}), (p6 + 1.0, {**MEDO}, .15)])
    scl6 = A(CEL, [(0, {**GUARDA, "dir": -1}), (p6 + .6, dict(mrx=20, mry=-120, md="aberta", smile=.9), .2), (p6 + 1.05, dict(mrx=165, mry=60, lean=22, md="punho"), .1), (p6 + 1.6, dict(mrx=60, mry=-120, lean=0), .3)])
    ste6 = A(TEO, [(0, SOLTO), (p6 + 1.05, {**MEDO, "open": 1}, .1)])
    mae6 = A(MAE, [(0, {**SOLTO, "mrx": 60, "mry": 60, "mlx": 40, "mly": 70, "smile": -.5, "brow": .6, "gy": .5}), (pt + .2, dict(mrx=80, mry=-10, md="aberta"), .3), (pt + 1.2, dict(mrx=20, mry=40), .3)])
    ni6 = A(NINA, [(0, {**SOLTO, "dir": -1, "gx": .3, "smile": -.6, "brow": .5, "hip": 40})])

    def foto(c, t):
        peca(c, caixa(-190, -250, 190, 20, 6), "B5783E", 12, 5, 7)
        c.drawPath(caixa(-164, -226, 164, -4, 2), degrade((0, -226), (0, -4), ["F6D9A8", "E09A86"]))
        c.save()
        c.clipPath(caixa(-164, -226, 164, -4, 2), skia.ClipOp.kIntersect, True)
        for F, x, a in ((MAE, -84, 1), (NINA, 6, 1), (TEO, 92, 1 - suave(t, ter + .5, ter + 1.7))):
            if a > .02:
                with camada(c, a=a):
                    boneco(c, F, {**P0, **SOLTO, "x": x, "y": 82 + (30 if F is MAE else 0), "esc": .62, "smile": .9}, 0)
        c.restore()
        c.drawPath(caixa(-164, -226, 164, -4, 2), risco(INK, 4))

    def prato(c):
        c.drawPath(oval(0, -4, 44, 13), cheio("FFFFFF")), c.drawPath(oval(0, -4, 44, 13), risco(INK, 4)), c.drawPath(oval(0, -5, 28, 7), risco("B8AFCB", 3))

    def smesa():
        m = sala()
        mesa(m, .1, .1)
        return m

    def m6(S, t):
        if t < ter:
            MURO(S)
            parede(S, scl6, 1.1, t, 1.9, extra=costuras(.6))
            u = suave(t, p6 + 1.1, p6 + 1.6)
            if t < p6 + 2.2:
                S.plano(-.9 + .9 * u, 1.9 * u, -2.1, (1.3, 0, 0), (0, -1.3, 0), lambda c: sombra_viva(c, TEO, {**ste6.pose(t), "rot": -30 * u + 12 * sin(t * 24) * u}, t))
            pe(S, te6, -.85, .1, t), pe(S, cel6, .85, .1, t, larg=2)
        elif t < qua:
            S.malha(g("sala", sala))
            S.papel(.1, 1.2, -2.5, lambda c: foto(c, t), larg=.8, sobe=1.05, desce=.2, sombra=False)
        else:
            S.malha(g("smesa", smesa))
            S.luz(.1, 2.6, .4, 4, "FFD08A", .5)
            pe(S, mae6, -.95, -.75, t)
            pe(S, ni6, 1.15, -.75, t)
            u = suave(t, pt + .35, pt + 1.3)
            for i, x in enumerate((-.55, .2, .8)):
                if i == 1:
                    S.papel(x - .75 * u, .82 + .75 * sin(u * pi * .5), .1 - .3 * u, prato, larg=.25, sobe=.15, desce=.1, sombra=False)
                else:
                    S.papel(x, .82, .2, prato, larg=.25, sobe=.15, desce=.1, sombra=False)
    cena(p6, m6, [(p6, dict(x=-.8, y=1.3, z=4.8, ax=0, ay=1.7, az=-.8, lente=46, rol=2)), (p6 + 1.1, dict(x=.3, y=1.3, z=4.2, ax=0, ay=1.8, az=-1, lente=48, rol=-2)), (ter - .02, dict(x=.8, y=1.4, z=4.4, ax=.1, ay=2.0, az=-1.4, lente=48)),
                  (ter, dict(x=.7, y=1.7, z=1.5, ax=.12, ay=1.66, az=-2.5, lente=36, corta=1)), (qua - .02, dict(x=.3, y=1.68, z=.6, ax=.2, ay=1.62, az=-2.5, lente=34)),
                  (qua, dict(x=1.2, y=1.7, z=5.4, ax=.1, ay=1.1, az=-.2, lente=42, corta=1)), (30.8, dict(x=.3, y=1.55, z=4.7, ax=.1, ay=1.05, az=-.2, lente=42))],
         lambda t: TARDE if t < ter else SALA if t < qua else SALAN, treme=[(p6 + 1.05, 22)], impacto=[(p6 + 1.04, "E8482E", .08)])
    som((p6 + 1.05, "soco_grande", .7)), som((p6 + 1.2, "rasga", .5)), som((ter + .6, "brilho", .35)), som((pt + .4, "gongo", .2)), som((qua + 1.6, "coracao", .5))

    # 7. o desafio, a praca ri, meio-dia
    p7, pc, esc_, md_, pg = T("Na quinta"), T("A praça inteira"), T("Ele escolheu"), T("meio-dia"), T("pingo")
    ni7 = A(NINA, [(0, {**SOLTO, "brow": -.8}), (p7 + .65, dict(mrx=150, mry=-20, md="aponta", lean=8, open=.8, frx=40, flx=-36), .12), (pc, dict(open=0), .1), (md_, {**SOLTO, "gy": .8, "brow": .7}, .3)])
    cel7 = A(CEL, [(0, {**SOLTO, "dir": -1, "smile": .3, "brow": -.4}), (pc, dict(open=.9, smile=.9, brow=.3, cab=-14, lean=-12, mlx=-40, mly=60, me="aberta"), .15), (esc_, dict(open=.4, mrx=40, mry=-150, md="aponta", cab=-6, lean=0), .2), (md_ + 1.0, {**GUARDA, "smile": .8, "open": 0}, .3)])
    riso = [36.9 + .9]

    def m7(S, t):
        LARGO(S, False)
        ri = pc <= t < esc_ + .2
        for i in range(14):
            pessoa(S, i + 10, (i - 6.5) * .95, -3.6 - (i % 2) * .8, t, modo="olha", olha=0, voz=(.5 + .5 * sin(t * 17 + i)) if ri else 0)
        kk = 1 - suave(t, md_, md_ + 1.2)
        # sombras no chao: a dela vira pingo, a dele continua enorme
        chao(S, ni7, -1.0, .35, t, comp=.10 + 1.0 * kk, dx=.0, esc=.5 + .5 * kk)
        chao(S, cel7, 1.05, .3, t, comp=1.3 + .5 * (1 - kk), extra=costuras(1), esc=1.25)
        pe(S, ni7, -1.0, .4, t), pe(S, cel7, 1.05, .35, t, larg=2)
    cl7 = lambda t: mix(TARDE, MEIO, suave(t, esc_, md_ + .3)) if t < md_ + .3 else MEIO
    cena(p7, m7, [(p7, dict(x=-1.8, y=1.2, z=4.8, ax=.15, ay=1.25, az=0, lente=46, rol=2)), (pc - .02, dict(x=-1.0, y=1.2, z=5.0, ax=.1, ay=1.3, az=0, lente=48)), (pc, dict(x=.7, y=1.0, z=3.0, ax=.9, ay=1.7, az=0, lente=44, rol=-5, corta=1)), (esc_, dict(x=.2, y=1.0, z=4.0, ax=.8, ay=1.8, az=0, lente=48)), (md_ - .02, dict(x=.0, y=.8, z=4.6, ax=.4, ay=2.6, az=0, lente=54)),
                  (md_, dict(x=-.2, y=4.6, z=5.4, ax=.0, ay=.3, az=-.4, lente=48, corta=1)), (38.75, dict(x=-.8, y=3.4, z=3.6, ax=-.5, ay=.35, az=-.2, lente=44)),
                  (38.8, dict(x=-1.3, y=.9, z=5.6, ax=.1, ay=1.2, az=0, lente=48, rol=3, corta=1)), (40.3, dict(x=-.1, y=.95, z=5.6, ax=.05, ay=1.2, az=0, lente=48)),
                  (40.32, dict(x=-.9, y=1.15, z=1.9, ax=-.95, ay=1.18, az=.4, lente=30, corta=1)), (41.3, dict(x=-.95, y=1.17, z=1.7, ax=-.95, ay=1.18, az=.4, lente=28)), (41.32, dict(x=.95, y=1.8, z=2.1, ax=1.0, ay=1.8, az=.35, lente=32, corta=1)), (42.3, dict(x=1.0, y=1.8, z=1.8, ax=1.0, ay=1.8, az=.35, lente=30))], cl7)
    som((p7 + .65, "vento", .5)), som((pc, "multidao", .6)), som((md_, "sino", .8)), som((md_ + 1.3, "pop", .5)), som((38.8, "gongo", .5)), som((40.4, "coracao", .8)), som((41.3, "coracao", .8))
    LUTAS.append((38.7, 42.3))

    # 8. primeiro soco: voa ate a igreja; segundo: rasga
    p8, vo, sg, rg, ca = T("No primeiro soco"), T("voou"), T("No segundo"), T("rasgou"), T("E eu caí")
    h8 = T("soco", p8) + .25
    sc8 = A(CEL, [(0, {**GUARDA, "dir": -1}), (p8, ARMA, .2), (h8, {**SOCO, "mrx": 200}, .08), (h8 + .5, GUARDA, .3), (sg, dict(mrx=30, mry=-150, mlx=30, mly=-140, md="aberta", me="aberta", smile=1), .25), (rg, dict(mrx=150, mry=-10, mlx=-60, mly=-10, md="punho", me="punho", open=.9), .1)])
    sn8 = A(NINA, [(0, {**GUARDA}), (h8, dict(rot=-70, open=1, brow=1, mrx=90, mry=-70, mlx=70, mly=-80, md="aberta", me="aberta", frx=70, fry=-40), .1), (vo + .55, dict(rot=0, mrx=130, mry=-90, mlx=-130, mly=-90, frx=80, flx=-80, fry=0, hip=0, open=.6), .1)])
    ni8 = A(NINA, [(0, {**GUARDA, "brow": -.5}), (h8, dict(cabx=-14, lean=-22, brow=1, open=.8), .1), (sg, {**GUARDA, "brow": .8, "open": .2}, .3), (rg, dict(brow=1, open=.9, olho=1.1, lean=-10), .1), (ca + .1, dict(rot=-86, lean=0, blink=.9, open=.2, y=98, mrx=60, mry=40, mlx=-60, mly=40, md="aberta", me="aberta"), .28)])
    cel8 = A(CEL, [(0, {**SOLTO, "dir": -1, "smile": .9, "brow": -.6, "mlx": -50, "mly": 70, "me": "punho"})])

    def m8(S, t):
        LARGO(S, False)
        for i in range(10):
            pessoa(S, i + 10, (1 if i % 2 else -1) * (3.0 + .8 * (i // 2)), -2.6 - (i % 3) * .6, t, modo="espanto", olha=0)
        z = IGZ + .42
        parede(S, sc8, 2.6, t, 2.7, z=z, extra=costuras(1), perto=2.4)
        if t < vo + .55:
            u = prende((t - h8) / (vo + .55 - h8))
            y = 0 + 5.2 * u ** .8
            S.plano(-1.2 - .9 * sin(pi * u) - .2 * u, y, z, (1.5, 0, 0), (0, -1.5, 0), lambda c: sombra_viva(c, NINA, {**sn8.pose(t), "rot": -400 * u if 0 < u < 1 else 0}, t), perto=2.4, fig=True)
        else:
            q = suave(t, rg, rg + .12) + .8 * sai(t, rg + .12, rg + .9)
            esc = 5.4 - 5.4 * suave(t, sg - .1, sg + .3)
            zig = [(-300, -200), (-60, -226), (-30, -196), (0, -230), (30, -192), (60, -224), (300, -200)]
            for s in (-1, 1):
                def meia(c, s=s):
                    c.clipPath(poli(zig + [(300, -700 if s < 0 else 300), (-300, -700 if s < 0 else 300)]), skia.ClipOp.kIntersect, True)
                    sombra_viva(c, NINA, sn8.pose(t), t)
                S.plano(-1.4 + s * .5 * q, max(0, esc) - s * .35 * q + (0 if s > 0 else -.6 * q * q), z, (1.6, .25 * s * q, 0), (.25 * s * q, -1.6, 0), meia, perto=2.4, fig=True)
        pe(S, ni8, -1.0, .4, t), pe(S, cel8, 1.05, .35, t, larg=2)
        fuma(S, -1.2, .1, .5, t, ca + .3, n=8, r=40)
    cena(p8, m8, [(p8, dict(x=.3, y=1.5, z=6.4, ax=0, ay=2.6, az=-2, lente=52, rol=-2)), (h8, dict(x=0, y=1.5, z=5.8, ax=0, ay=2.8, az=-3, lente=52)), (vo + .5, dict(x=-.4, y=1.8, z=3.4, ax=-.6, ay=4.6, az=-6, lente=56, rol=5)), (sg - .02, dict(x=-.4, y=1.9, z=3.0, ax=-.8, ay=5.0, az=-6, lente=54)),
                  (sg, dict(x=.5, y=1.5, z=6.4, ax=.2, ay=2.6, az=-5, lente=50, corta=1)), (rg + .1, dict(x=.1, y=1.7, z=5.5, ax=.2, ay=2.6, az=-6, lente=50, rol=-4)), (ca - .02, dict(x=0, y=1.7, z=5.2, ax=.2, ay=2.8, az=-6, lente=54)),
                  (ca, dict(x=-1.3, y=.8, z=4.4, ax=-.7, ay=.8, az=0, lente=48, rol=4, corta=1)), (49.5, dict(x=-1.1, y=.8, z=3.6, ax=-.75, ay=.6, az=0, lente=46))], MEIO, treme=[(h8, 26), (vo + .55, 22), (rg, 34), (ca + .32, 14)], impacto=[(h8, "E8482E", .1), (rg, "FFC23A", .1)])
    som((h8 - .12, "vento", .6)), som((h8, "soco_grande", 1.0)), som((vo + .55, "sino", .7)), som((rg, "rasga", 1.0)), som((rg + .05, "soco_grande", .6)), som((ca + .32, "soco", .7)), som((48.8, "coracao", .8))
    LUTAS.append((p8, 48.2))

    # 9. a agulha
    p9, cs = T("Ele já vinha"), T("pra costurar")

    def agulha(c, t, p):
        with em(c, 16, 0, 1, 0):
            c.drawPath(poli([(-50, -5), (150, -3), (190, 0), (150, 3), (-50, 5)]), cheio("E6E2F2")), c.drawPath(poli([(-50, -5), (150, -3), (190, 0), (150, 3), (-50, 5)]), risco(INK, 4))
            c.drawPath(oval(-36, 0, 9, 3), cheio(INK))
            c.drawPath(curva([(-40, 0), (-90, 40), (-60, 110), (-110, 170 + 10 * sin(t * 3))], False), risco("E4567A", 5))
            if (t * 1.2) % 1 < .3:
                halo(c, 170, 0, 60, "FFFFFF", .9)
    cel9 = A({**CEL, "mao_dir": agulha}, [(0, {**SOLTO, "dir": -1, "smile": .9, "brow": -.9, "mrx": 60, "mry": -90, "md": "punho"}), (cs, dict(mrx=110, mry=-10, lean=22), .5)])
    ni9 = A(NINA, [(0, dict(rot=-86, y=98, mrx=60, mry=40, mlx=-60, mly=40, md="aberta", me="aberta", brow=1, open=.2, gx=.6)), (cs, dict(rot=-58, y=88, open=.6, mrx=40, mry=100, mlx=-70, mly=110), .3)])

    def m9(S, t):
        LARGO(S, False)
        u = prende((t - p9) / 1.6)
        k = {n: v for n, v in corre(t, 6, .5).items() if n in ("frx", "fry", "flx", "fly")} if u < 1 else {}
        x = 1.6 - .75 * u
        chao(S, cel9, x, .3, t, comp=1.9, extra=costuras(1), esc=1.3, **k)
        pe(S, cel9, x, .35, t, larg=2.2, sobe=3.4, **k)
        pe(S, ni9, -.8, .5, t, larg=1.8)
    cena(p9, m9, [(p9, dict(x=-1.4, y=.5, z=4.6, ax=.35, ay=1.5, az=0, lente=52, rol=-4)), (cs, dict(x=-1.0, y=.6, z=4.6, ax=.1, ay=1.3, az=0, lente=52)), (52.3, dict(x=-.5, y=.8, z=4.1, ax=.0, ay=1.2, az=0, lente=50, rol=3))], MEIO)
    som((p9 + .2, "passo_gigante", .7)), som((p9 + .9, "passo_gigante", .7)), som((cs + .1, "metal", .5))

    # 10. escurece; no escuro manda a luz mais perto
    pa, ed, ne, qm = T("Só que quatrocentas"), T("escurecem"), T("E no escuro"), T("quem manda")
    cela = A(CEL, [(0, {**SOLTO, "dir": -1, "smile": .6, "brow": -.6, "mrx": 80, "mry": 0}), (ed, dict(brow=1, open=.4, gy=-.9, smile=-.3, mrx=30, mry=20), .3), (ne, dict(gx=.8, gy=0), .1), (ne + .5, dict(gx=-.8), .1)])
    nia = A(NINA, [(0, {**SOLTO, "mrx": 40, "mry": 90, "mlx": -40, "mly": 110, "brow": .8, "gy": -.8, "hip": 50}), (qm, dict(gy=0, brow=-.6, smile=.6), .25)])
    esc10 = lambda t: suave(t, ed - .2, ne + .1)

    def ma(S, t):
        LARGO(S, False)
        k = esc10(t)
        if t < ne + .2:
            parede(S, scel, .5, t, 3 + 6 * k, z=IGZ + .42, extra=costuras(1), perto=2.4, alfa=.9)
            for i in range(10):
                pessoa(S, i + 10, (1 if i % 2 else -1) * (2.4 + .8 * (i // 2)), -2.6 - (i % 3) * .6, t, modo="espanto", olha=0)
        if t < ne:
            pe(S, cela, .95, .35, t, larg=2), pe(S, nia, -.8, .5, t)

    def olhos10(c, S, t):
        if t < ne + .1:
            return
        for (x, y, s, gx, br, h) in ((760, 700, 1.5, .7 * sin(t * 4), 1, "FFFFFF"), (300, 1330, 1.15, .5 if t < qm else 0, .9 if t < qm else -.7, "FFFFFF")):
            with em(c, x, y, s):
                for q in (-1, 1):
                    ab = 1 if (t + x) % 1.9 > .12 else .1
                    c.drawPath(oval(q * 46, 0, 36, 44 * ab), cheio(h))
                    if ab == 1:
                        c.drawCircle(q * 46 + 14 * gx, 2, 15, cheio(INK))
                        if br < 0:
                            c.drawPath(poli([(q * 46 - 50, -70), (q * 46 + 50, -70), (q * 46 + 50, -20 - 14 * q), (q * 46 - 50, -20 + 14 * q)]), cheio("0A0616"))
    cena(pa, ma, [(pa, dict(x=1.6, y=1.6, z=5.2, ax=0, ay=2.0, az=-1, lente=50)), (ed, dict(x=.6, y=1.2, z=5.0, ax=0, ay=2.8, az=-2, lente=54, rol=2)), (ne, dict(x=-.6, y=1.0, z=4.6, ax=0, ay=2.8, az=-2, lente=56)), (58.4, dict(x=-.8, y=1.0, z=4.4, ax=0, ay=2.8, az=-2, lente=56))], lambda t: mix(MEIO, BREU, esc10(t)) if esc10(t) < 1 else BREU, olhos10)
    som((ed, "rugido", .5)), som((ne, "passo_gigante", .8)), som((qm, "coracao", .7))

    # 11. o fosforo
    pf, fo = T("Eu tinha um"), T("fósforo")
    ac = fo + .55

    def palito(c, t, p):
        a = p.get("fogo", 0)
        c.drawLine(8, -4, 62, -26, risco(INK, 11)), c.drawLine(8, -4, 62, -26, risco("E2B98C", 6))
        c.drawCircle(63, -27, 7, cheio("B8344A" if a < .1 else "3A2030"))
        if a > .05:
            with em(c, 64, -30, a, -20):
                f = 6 * sin(t * 23)
                c.rotate(-p.get("giro", 0))
                c.drawPath(curva([(0, -84 + f, 1), (22, -34), (17, 4), (0, 13), (-17, 4), (-20, -30)]), cheio("F0701E"))
                c.drawPath(curva([(2, -54 + f, 1), (12, -20), (9, 4), (0, 9), (-9, 4), (-10, -18)]), cheio("FFE27A"))
    nif = A({**NINA, "mao_dir": palito}, [(0, {**SOLTO, "mrx": 62, "mry": -6, "mlx": -30, "mly": 110, "md": "punho", "brow": -.5, "smile": .3, "fogo": 0}), (ac, dict(fogo=1.0, smile=.8, brow=-.7), .15)], dict(fogo=0, giro=-90))
    fog = lambda t: 0 if t < ac else (1.25 - .25 * suave(t, ac, ac + .3)) * (1 + .06 * sin(t * 31) + .04 * sin(t * 47))

    def mf(S, t):
        LARGO(S, False)
        a = fog(t)
        S.luz(-.02, 1.2, .75, 6, "FFA552", .75 * a, halo=.42 if a else 0)
        k = suave(t, ac + .3, 60.9)
        if a:
            parede(S, A(NINA, [(0, {**SOLTO, "mrx": 40, "mry": -20, "brow": -.7})]), -.6, t, 1 + 2.2 * k, z=IGZ + .42, perto=2.4, alfa=.9 * k)
        pe(S, nif, -.45, .6, t)
    cena(pf, mf, [(pf, dict(x=.3, y=1.1, z=2.8, ax=-.2, ay=1.12, az=.6, lente=34)), (ac, dict(x=.1, y=1.1, z=2.5, ax=-.14, ay=1.12, az=.6, lente=34)), (60.9, dict(x=.5, y=1.0, z=3.4, ax=-.3, ay=1.4, az=0, lente=44))], lambda t: {**BREU, "amb1": mistura("0D0920", "3A2A55", min(1, fog(t))), "amb2": mistura("080514", "241640", min(1, fog(t))), "tinta": mistura("1A1236", "A58AB8", min(1, fog(t)))},
         lambda c, S, t: faiscas(c, 600, 860, t, ac, 26, forca=700) if ac <= t < ac + .6 else None)
    som((fo + .3, "fosforo", 1.0)), som((ac + .4, "brilho", .4))

    # 12. a sombra sobe a igreja, cobre a cidade
    pg_, ps, cb = T("A minha sombra subiu"), T("passou do sino"), T("e cobriu")
    FOGO = {**BREU, "ceu": ("0B0720", "1C1038", "4A2438", "8A4A3A"), "estrelas": .5, "amb1": "4A3868", "amb2": "2E2048", "tinta": "B89AC0", "nevoa": "2A1838", "nev": (16, 80), "sol": "2A1A3A", "L": (.3, .7, .6)}
    gig = A(NINA, [(0, {**SOLTO, "brow": -.8, "mrx": 60, "mry": -60, "mlx": -60, "mly": -40, "md": "aberta", "me": "aberta"}), (cb, dict(mrx=120, mry=-110, mlx=-120, mly=-110, smile=1, open=.5), .5), (66.2, dict(mrx=110, mry=40, mlx=-90, mly=-90, lean=14, open=0), .5), (67.6, dict(mrx=120, mry=90, lean=24, brow=-1), .5)])
    celg = A(CEL, [(0, {**SOLTO, "dir": -1, "brow": 1, "open": .4, "gy": -1, "smile": -.4}), (cb, {**MEDO, "gy": -1, "open": .9, "olho": 1.15}, .2)])
    scg = A(CEL, [(0, {**GUARDA, "dir": -1}), (cb + .3, {**MEDO, "hip": 60}, .4)])
    nig = A({**NINA, "mao_dir": palito}, [(0, {**SOLTO, "mrx": 62, "mry": -6, "md": "punho", "brow": -.7, "smile": .8, "fogo": 1})], dict(giro=-90))

    def mg(S, t):
        LARGO(S, False)
        a = 1 + .06 * sin(t * 31)
        S.luz(-.47, 1.2, .95, 13, "FFA552", .95 * a, halo=.45)
        e = 2.4 + 3.6 * suave(t, pg_, ps + .2) + 6.4 * suave(t, ps + .2, cb + 1.2)
        parede(S, gig, -.5, t, e, z=IGZ + .42, perto=2.6, alfa=.93)
        if t > cb + .2:
            parede(S, scg, 3.0, t, 1.7, z=IGZ + .5, extra=costuras(1), perto=2.8, x=4 * sin(t * 44))
        pe(S, nig, -.9, .8, t)
        if t > cb:
            pe(S, celg, 1.2, .2, t, larg=2, x=3 * sin(t * 40))
            for i in range(8):
                pessoa(S, i + 10, (1 if i % 2 else -1) * (2.7 + .8 * (i // 2)), -2.0 - (i % 3) * .6, t, modo="espanto", olha=0)
    cena(pg_, mg, [(pg_, dict(x=0, y=1.3, z=6.0, ax=-.4, ay=2.8, az=-6, lente=52)), (ps, dict(x=.2, y=1.6, z=5.0, ax=0, ay=7.6, az=-8, lente=58, rol=3)), (cb + .1, dict(x=0, y=1.6, z=7.0, ax=0, ay=9.0, az=-8, lente=66)), (65.3, dict(x=-.6, y=1.6, z=11.5, ax=0, ay=8.2, az=-8, lente=68, rol=-2)),
                   (65.35, dict(x=1.8, y=.7, z=3.8, ax=1.0, ay=1.9, az=0, lente=50, rol=-5, corta=1)), (66.6, dict(x=.6, y=.7, z=2.8, ax=1.0, ay=1.9, az=0, lente=48)),
                   (66.65, dict(x=1.6, y=1.0, z=9.5, ax=.4, ay=6.2, az=-8, lente=62, corta=1)), (69.2, dict(x=.4, y=1.1, z=8.0, ax=.6, ay=6.0, az=-8, lente=60, rol=3))], FOGO, treme=[(cb + .3, 22), (67.7, 14)])
    som((pg_, "sopro", .7)), som((ps, "sino", .8)), som((cb, "rugido", .9)), som((cb + .4, "passo_gigante", 1.0)), som((65.5, "coracao", .8)), som((66.7, "rugido", .5)), som((67.8, "passo_gigante", .8))
    LUTAS.append((pg_, 69.2))

    # 13. ela puxou a linha
    ph, px = T("Mas ela não"), T("Ela puxou")
    gih = A(NINA, [(0, {**SOLTO, "mrx": 120, "mry": 90, "lean": 24, "brow": -.4, "md": "punho"}), (px + .2, dict(mrx=60, mry=-120, lean=-6, smile=1, brow=.2), .35)])
    sch = A(CEL, [(0, {**MEDO, "dir": -1, "hip": 50}), (px + .2, dict(rot=14, open=1, mrx=90, mry=-40, mlx=70, mly=-60), .2)])

    def mh(S, t):
        LARGO(S, False)
        S.luz(-.47, 1.2, .95, 13, "FFA552", .95 * (1 + .06 * sin(t * 31)), halo=.45)
        d = suave(t, px + .3, 73.4)
        z = IGZ + .42
        parede(S, gih, -2.6, t, 4.4, z=z, perto=2.6, alfa=.93)
        parede(S, sch, 2.4, t, 2.7 - 1.0 * d, z=z + .05, extra=costuras(1 - d), perto=2.8, x=5 * sin(t * 44))
        if t > px:
            p = gih.pose(t)
            k = 4.4 / UM
            mx, my = -2.6 + (28 + p["mrx"]) * k, (240 - p["mry"]) * k

            def linha_(c):
                n = 40
                P = []
                for i in range(n + 1):
                    u = i / n
                    x = mx + (2.4 - mx) * u
                    y = my + (2.6 - my) * u - 1.2 * sin(pi * u) * (1 - .8 * suave(t, px, px + .4))
                    x += .5 * sin(u * 22 + t * 9) * (d > .02) * sin(pi * u) * .5
                    P.append((x * UM, -y * UM))
                c.drawPath(curva(P, False), risco("E4567A", 26))
            S.plano(0, 0, z + .08, (1, 0, 0), (0, -1, 0), linha_, perto=3)
            for i in range(14):  # sombras que se soltam
                q = t - px - .5 - i * .17
                if q > 0:
                    g_ = acaso(i, 3) * 6.28
                    X, Y_ = 2.4 + cos(g_) * 3.4 * q, 2.4 + abs(sin(g_)) * 3 * q
                    S.plano(X, Y_, z + .06, (.62, 0, 0), (0, -.62, 0), lambda c, i=i, q=q: sombra_viva(c, povo_ficha(i), {**P0, "rot": 200 * q, "open": .8, "smile": 1, "mrx": 80, "mry": -90, "mlx": -80, "mly": -90}, t), perto=2.9, area=(-420, -700, 420, 300))
        pe(S, nig, -.9, .8, t), pe(S, celg, 1.25, .2, t, larg=2, x=3 * sin(t * 40))
    cena(ph, mh, [(ph, dict(x=.4, y=1.2, z=6.0, ax=.2, ay=4.2, az=-8, lente=58, rol=2)), (px, dict(x=.2, y=1.4, z=5.6, ax=.2, ay=4.0, az=-8, lente=56)), (px + .5, dict(x=0, y=1.6, z=5.6, ax=.2, ay=4.2, az=-8, lente=56, rol=-4)), (73.6, dict(x=-.3, y=1.7, z=6.0, ax=.3, ay=4.0, az=-8, lente=56))], FOGO, treme=[(px + .3, 16)])
    som((px, "sopro", .4)), som((px + .25, "rasga", .8)), som((px + 1.0, "rasga", .6)), som((px + 1.7, "rasga", .5)), som((px + .6, "brilho", .5))

    # 14. saem correndo pra casa
    pj = T("Quatrocentas sombras saíram")

    def mj(S, t):
        MURO(S)
        for fila, (n, esc, vel, y) in enumerate(((15, 1.35, 4.2, 1.6), (17, 1.0, 5.2, 0))):
            def bando(c, fila=fila, n=n, vel=vel):
                for i in range(n):
                    x = ((i * 1.05 + .4 * acaso(i, fila)) - 14 + vel * (t - pj)) * UM
                    sombra_viva(c, povo_ficha(i + 9 * fila), {**P0, **corre(t + i * .13, 15), "x": x, "smile": 1, "open": .5, "yaw": .9}, t, .9)
            S.plano(0, y, -2.12, (esc, 0, 0), (0, -esc, 0), bando)
        S.plano(0, .03, .6, (1.2, 0, 0), (0, 0, .9), lambda c: [sombra_viva(c, povo_ficha(i + 30), {**P0, **corre(t + i * .17, 15), "x": (i * 1.2 - 15 + 5 * (t - pj)) * UM, "smile": 1, "yaw": .9}, t, .9) for i in range(13)] and None)
        k = A(NINA, [(0, {**SOLTO, "smile": .9, "brow": .6, "gx": .5}), (pj + .4, dict(mrx=30, mry=-120, md="aberta", open=.7), .2)])
        pe(S, k, .1, .1, t)
    cena(pj, mj, [(pj, dict(x=-1.4, y=1.1, z=4.6, ax=0, ay=1.6, az=-1, lente=50, rol=2)), (76.6, dict(x=1.2, y=1.2, z=4.2, ax=.1, ay=1.6, az=-1, lente=48, rol=-2))], {**NOITE, "sol": "8A7CB0"}, corte="chicote")
    som((pj, "passos", .9)), som((pj + 1.2, "passos", .7)), som((pj + .3, "multidao", .4))

    # 15. o Teo voltou reclamando
    pk, rc = T("O Téo voltou"), T("reclamando")
    tek = A(TEO, [(0, {**SOLTO, "smile": .2}), (rc, dict(mrx=54, mry=40, md="aponta", open=.6, brow=-.8, smile=-.5), .15), (79.6, dict(open=0), .1)])
    maek = A(MAE, [(0, {**SOLTO, "brow": .9, "open": .4, "mrx": 50, "mry": 40, "md": "aberta"}), (rc + .4, dict(mrx=90, mry=30, mlx=70, mly=40, me="aberta", smile=1, open=.5, lean=10), .3)])
    nik = A(NINA, [(0, {**SOLTO, "dir": -1, "smile": 1, "brow": .8, "open": .4})])

    def mk(S, t):
        S.malha(g("smesa", smesa))
        S.luz(.1, 2.6, .4, 4.6, "FFD08A", .7, halo=.35)
        al = suave(t, pk + .2, pk + 1.1)
        pe(S, maek, -1.0, -.75, t), pe(S, nik, 1.2, -.7, t)
        if al > .03:
            pe(S, tek, .15, -.72, t, y=.32, alfa=min(1, al + .001))
            if al > .9:
                S.plano(.15, 0, -2.5, (1.1, 0, 0), (0, -1.1, 0), lambda c: sombra_viva(c, TEO, {**SOLTO, "smile": 1, "mrx": 30, "mry": -120}, t, .7))
        for x in (-.55, .2, .8):
            S.papel(x, .82, .2, prato, larg=.25, sobe=.15, desce=.1, sombra=False)
    cena(pk, mk, [(pk, dict(x=.9, y=1.6, z=5.9, ax=.1, ay=1.2, az=-.4, lente=42)), (rc, dict(x=.3, y=1.5, z=5.0, ax=.1, ay=1.15, az=-.5, lente=40)), (80.2, dict(x=0, y=1.45, z=4.6, ax=.1, ay=1.12, az=-.5, lente=40))], SALA, corte="flash")
    som((pk + .3, "brilho", .7)), som((rc, "pop", .4))

    # 16. o Coronel sem nenhuma
    pl, hj, nn = T("O Coronel ficou"), T("Hoje ele"), T("e ninguém ouve")
    cell = A(CEL, [(0, {**SOLTO, "brow": 1, "gy": .9, "smile": -.6, "mrx": 50, "mry": 80, "mlx": -50, "mly": 80, "md": "aberta", "me": "aberta"}), (hj + .2, dict(gy=0, open=1, brow=-1, mrx=80, mry=-110, mlx=-70, mly=-110, cab=-8), .2)])

    def ml(S, t):
        LARGO(S, False)
        g_ = 6 * sin(t * 13) if t > hj + .3 else 0
        pe(S, cell, 0, .2, t, alfa=.34, larg=2, mry=(-110 + 3 * g_) if t > hj + .4 else 80)
        for i in range(8):
            s = 1 if i % 2 else -1
            x = -s * 5 + s * ((1.1 * (t - pl) + i * 1.6) % 10)
            z = 1.0 if i in (0, 5) else -1.6 - .5 * (i % 3)
            pessoa(S, i + 40, x, z, t, olha=x + s)
    cena(pl, ml, [(pl, dict(x=.9, y=2.2, z=3.6, ax=0, ay=1.0, az=0, lente=46, rol=-2)), (hj, dict(x=.2, y=1.3, z=4.2, ax=0, ay=1.35, az=0, lente=46)), (nn, dict(x=-.4, y=1.5, z=5.4, ax=0, ay=1.5, az=0, lente=48)), (85.5, dict(x=-.8, y=3.6, z=8.6, ax=0, ay=1.6, az=-1, lente=50))], MEIO)
    som((pl + .5, "pop", .4)), som((hj + .3, "vento", .3))

    # 17. o fosforo apagou faz tres dias; a sombra nao diminuiu
    pm, fa, es = T("Só tem um problema"), T("O fósforo apagou"), T("E a minha sombra não")
    nim = A(NINA, [(0, {**SOLTO, "smile": .7}), (pm + .5, dict(smile=-.3, brow=.7, gx=-.4), .2), (es, dict(gx=-.9, gy=-.7, brow=1, open=.3, yaw=.2), .25)])

    def qnina():
        m = quarto("7C6C9E", "6A4A58")
        with m.em(1.6, 0, -1.3):
            cama(m, colcha="E2A93A")
        mesinha(m, .45, -2.1)
        return m

    def mm(S, t):
        S.malha(g("qnina", qnina))
        S.luz(.45, 1.1, -1.5, 3.4, "FFC06A", .55, halo=.3)
        if t > es - .1:
            k = suave(t, es, es + 1.0)
            parede(S, A(NINA, [(0, {**SOLTO, "mrx": 30, "blink": 0})]), -.9, t, 2.6, z=-2.5, alfa=.92 * k)
        if fa <= t < es:
            S.papel(-.1, .95, .9, lambda c: (c.drawLine(-60, 0, 30, -20, risco(INK, 16)), c.drawLine(-60, 0, 30, -20, risco("E2B98C", 9)), c.drawPath(curva([(28, -28), (62, -40), (66, -20), (34, -12)]), cheio("2A2030")),
                                             [c.drawCircle(60 + 14 * sin(t * 2 + i), -50 - i * 26 - (t * 40) % 26, 5 + 2 * i, risco("B8AFCB", 4, .6 - i * .13)) for i in range(4)] and None), larg=.5, sobe=.8, desce=.3, sombra=False)
        else:
            pe(S, nim, -.1, -.6 if t > es else .3, t)

    def dias(c, S, t):
        for i in range(3):
            a = T("três", fa) + i * .22 - .1
            if a < t < es:
                with em(c, 300 + i * 240, 420, pulo(t, a, .2) + .01, -6 + i * 6):
                    c.drawPath(caixa(-90, -100, 90, 100, 14), cheio("F4EFE6")), c.drawPath(caixa(-90, -100, 90, 100, 14), risco(INK, 8))
                    c.drawRect(skia.Rect.MakeLTRB(-86, -96, 86, -52), cheio("D8344A"))
                    escreve(c, str(i + 1), 0, 72, 130, "2A1C4A")
    cena(pm, mm, [(pm, dict(x=.5, y=1.2, z=2.7, ax=0, ay=1.1, az=.2, lente=40)), (fa - .02, dict(x=.2, y=1.15, z=2.4, ax=0, ay=1.1, az=.2, lente=40)), (fa, dict(x=.2, y=1.15, z=2.5, ax=-.1, ay=1.15, az=.9, lente=34, corta=1)), (es - .02, dict(x=-.2, y=1.1, z=2.2, ax=-.1, ay=1.15, az=.9, lente=34)),
                  (es, dict(x=.9, y=1.2, z=3.6, ax=-.3, ay=1.5, az=-1.5, lente=48, corta=1)), (91.1, dict(x=.4, y=1.2, z=3.2, ax=-.4, ay=1.9, az=-2, lente=50))], SALAN, dias)
    som((pm, "pop", .3)), [som((T("três", fa) + i * .22 - .1, "pop", .4)) for i in range(3)], som((es + .1, "rangido", .5))

    # 18. toda noite ela fica olhando; ela gostou de ganhar
    pn, ol, gt = T("Toda noite"), T("olhando pra mim"), T("Ela gostou")
    nin = A(NINA, [(0, dict(rot=-90, mrx=20, mry=110, mlx=-20, mly=110, blink=1, frx=20, flx=0)), (ol, dict(blink=0, brow=1, gx=.0, gy=-.9, olho=1.1), .1)])
    snn = A(NINA, [(0, {**SOLTO, "blink": 1}), (ol - .1, dict(blink=0, brow=0, gx=.5), .15), (94.5, dict(cab=14), .7), (gt + .2, dict(smile=1.0, brow=-.9, open=.25), .5)])

    def mn(S, t):
        S.malha(g("qnina2", lambda: quarto("6C5E90", "5A4058")))
        S.malha(g("camao", lambda: (lambda k: (cama(k, colcha="E2A93A"), k)[1])(Malha())), .75, 0, -.5, 90)
        S.luz(-1.5, 2.4, -1.4, 4, "8FA0FF", .5)
        k = suave(t, 94.2, 97.4)
        parede(S, snn, -.35, t, 2.0 + .9 * k, z=-2.5, alfa=.95, mrx=20 + 60 * k, mry=150 - 60 * k, md="aberta")
        pe(S, nin, .72, -.45, t, y=.22, larg=2.4, sombra=False)
    cena(pn, mn, [(pn, dict(x=1.8, y=1.5, z=3.6, ax=.1, ay=1.4, az=-1.2, lente=46)), (ol, dict(x=.8, y=1.4, z=3.0, ax=-.1, ay=1.8, az=-2, lente=46)), (gt - .3, dict(x=.2, y=1.6, z=2.4, ax=-.25, ay=2.2, az=-2.5, lente=46)), (gt + .7, dict(x=0, y=2.1, z=1.4, ax=-.3, ay=2.5, az=-2.5, lente=42)), (V.dur, dict(x=-.1, y=2.3, z=.3, ax=-.3, ay=2.62, az=-2.5, lente=38, rol=-3))], {**SALAN, "sol": "3E3874", "amb1": "50468A", "amb2": "342A5E", "tinta": "9A90CC"})
    som((pn + .3, "coracao", .5)), som((ol, "rangido", .6)), som((94.5, "coracao", .8)), som((gt + .2, "rugido", .6)), som((gt + 1.0, "coracao", .9))
    return C
