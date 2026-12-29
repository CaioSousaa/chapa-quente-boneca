"""Um soco so, em 3D. Praca com ringue; a lua racha na metade e continua rachada ate o fim."""
from filme import *

CLIMA = "bravo"
FORTE = "só perfeito despertador órbita barão guardado paga mãe desviar soco dedo rio lua dois bate gastado pernilongo vazia bater blefe vivo"
OURO = "FFD23F"
SONS, LUTAS = [], []
sons = lambda V: SONS
lutas = lambda V: LUTAS


# ---------- elenco ----------
def brilho(c, t, p):
    a = p.get("aceso", 1)
    if a > 0:
        halo(c, 10, 0, 88 + 9 * sin(t * 19), OURO, .8 * a)
        for i in range(6):
            g = t * 4 + i * 1.05
            r = 36 + 10 * sin(t * 23 + i * 2)
            c.drawLine(10 + cos(g) * 30, sin(g) * 30, 10 + cos(g) * r, sin(g) * r, risco("FFF3B0", 5, a))


def cachos(cor_, faixa=None):
    B = ((-34, -44, 22), (-48, -18, 21), (-14, -56, 24), (14, -55, 22), (-50, 8, 18), (36, -40, 18))

    def f(c, F, p, t):
        for x, y, r in B:
            c.drawCircle(x, y, r + 2.6, cheio(INK))
        for x, y, r in B:
            peca(c, oval(x, y, r), cor_, 7, 2.4, 0)
        if faixa:
            for k in (0, 1):
                q = curva([(-44, -22), (-70, -20 + 7 * sin(t * 8 + k)), (-98, -26 + k * 20 + 11 * sin(t * 8 + 1 + k))], False)
                c.drawPath(q, risco(INK, 15))
                c.drawPath(q, risco(faixa, 8))
        rosto(c, F, p, t)
        if p.get("costas"):
            peca(c, curva([(0, -53), (34, -42), (49, -8), (44, 20), (20, 34), (-20, 34), (-46, 20), (-50, -8), (-34, -42)]), cor_, 16)
        elif faixa:
            peca(c, curva([(-46, -8, 1), (-46, -26), (-26, -46), (6, -52), (36, -40), (47, -18, 1), (24, -30), (-10, -32)]), cor_, 8, 2, 3.4)
            c.save()
            c.clipPath(curva(CRANIO), skia.ClipOp.kIntersect, True)
            peca(c, curva([(-52, -22, 1), (0, -36), (52, -26, 1), (52, -13, 1), (0, -23), (-52, -8, 1)]), faixa, 4, 2, 3.4)
            c.restore()
        else:
            peca(c, curva([(-44, -8, 1), (-46, -26), (-26, -46), (6, -52), (36, -40), (47, -16, 1), (24, -32), (-10, -31)]), cor_, 8, 2, 3.4)
    return f


def peito_jo(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(-90, -12, 90, 40), cheio("E9A93C"))
    c.drawRect(skia.Rect.MakeLTRB(-90, -14, 90, -8), cheio(INK))
    c.drawPath(curva([(-24, -130), (2, -100), (28, -130)], False), risco("F1ECE4", 7))


JO = dict(pele="9A5B3A", roupa="1FA39A", manga=None, calca="E9A93C", sapato="D8343C", cabeca=cachos("33193A", "D8343C"), rosa="E0604F", luva="F1ECE4", tmao=1.25, cilio=1, peito=peito_jo, largo=.92, alto=.96)
JO7 = {**JO, "alto": .62, "raio": 46, "luva": None, "cabeca": cachos("33193A"), "mao_dir": brilho, "peito": None, "roupa": "E9C24A", "calca": "4F6FB8", "wbraco": 20, "wperna": 25}


def coroa(c, x=0, y=-50, s=1.0, ang=-6):
    with em(c, x, y, s, ang):
        peca(c, poli([(-36, 8), (-42, -30), (-21, -12), (0, -42), (21, -12), (42, -30), (36, 8)]), OURO, 8, 3)
        for i in (-1, 0, 1):
            c.drawCircle(i * 19, -2, 4.6, cheio("D8343C"))


def capa(c, t, p):
    b = 10 * sin(t * 2.6)
    peca(c, curva([(-36, 4, 1), (36, 4, 1), (70, 120), (84 + b, 262, 1), (0, 248), (-100 + b, 262, 1), (-76, 120)]), "9C2440", 24)


def peito_bar(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(2, -200, 16, 60), cheio("F1ECE4"))
    for i in range(3):
        c.drawCircle(9, -92 + i * 32, 5, cheio(OURO))
    c.drawRect(skia.Rect.MakeLTRB(-90, -18, 90, -4), cheio(OURO))


def gola_bar(c, t, p, tr):
    peca(c, curva([(-46, -tr + 20), (-34, -tr - 6), (0, -tr + 4), (36, -tr - 6), (48, -tr + 20), (0, -tr + 28)]), "F4EFE6", 9)


def cab_bar(cabelo, com_coroa=True):
    f = cab_curto(cabelo, 3)

    def g(c, F, p, t):
        f(c, F, p, t)
        if com_coroa and not p.get("sem_coroa"):
            coroa(c, 2, -50, 1, -4)
    return g


def manopla(c, t, p):
    with em(c, -14, 0):
        peca(c, caixa(-18, -23, 12, 23, 6), "D98A1E", 8)


BARAO = dict(pele="E3AC86", roupa="5A3796", calca="33205C", sapato="1D1230", barriga=1, largo=1.12, alto=1.12, cabeca=cab_bar("8D8796"), bigode=bigodao("8D8796", 34), wbraco=30, pelo="8D8796", sobr=8, atras=capa, peito=peito_bar, gola=gola_bar, rosa="D9583F")
LUVA = {**BARAO, "luva_d": OURO, "tmao_d": 1.75, "mao_dir": manopla}
JOVEM = {**BARAO, "cabeca": cab_bar("3A2030", False), "bigode": bigodao("3A2030", 28), "pelo": "3A2030", "atras": None, "gola": None, "peito": None, "barriga": 0, "largo": .96, "roupa": "DCE6F2", "calca": "8FB2D6", "mao_dir": brilho, "wbraco": 26}


def regata(h):
    return lambda c, t, p: c.drawPath(curva([(-24, -140), (2, -92), (28, -140)], False), risco(h, 9))


TOURO = dict(pele="C07A56", roupa="D9502E", manga=None, calca="3B2B52", sapato="1D1230", largo=1.6, alto=1.18, wbraco=44, wperna=42, tmao=1.6, cabeca=cab_curto(None), barba=barbona("3A2020"), mao_dir=brilho, sobr=9, peito=regata("F1ECE4"), pescoco=1.7, raio=50)
VARA = dict(pele="E9BE98", roupa="2FA06A", calca="2A3A5E", sapato="D8343C", largo=.78, alto=1.42, wbraco=20, wperna=25, cabeca=cab_curto("F2B544", 26), bigode=bigodao("F2B544", 32, 1.6), mao_dir=brilho, pelo="F2B544")
BOLA = dict(pele="F0C09A", roupa="3E7FC4", calca="5A3A2A", sapato="1D1230", largo=1.35, barriga=1, alto=.8, cabeca=cab_curto("7A3A1E", 8), mao_dir=brilho, rosa="E0566A", raio=50, manga="curta", wbraco=30)
TIO = dict(pele="A0623E", roupa="F0C93A", manga="curta", calca="3560B0", sapato="1D1230", cabeca=cab_curto("2A1A22"), barba=barbona("2A1A22"), mao_dir=brilho, wbraco=27)


def cab_padeiro(c, F, p, t):
    cab_curto("3A2030")(c, F, p, t)
    with em(c, -4, -42, .62, -8):
        peca(c, curva([(-64, 14, 1), (-84, -40), (-40, -84), (0, -70), (40, -90), (86, -42), (62, 14, 1)]), "FFFFFF", 16)


PADEIRO = dict(pele="D99A70", roupa="A9CDE8", calca="A9CDE8", sapato="F4EFE6", cabeca=cab_padeiro, bigode=bigodao("3A2030", 30), mao_dir=brilho, barriga=1)


def cartao(c, t, p):
    with em(c, 20, 0, 1, 90):
        peca(c, caixa(-15, -56, 15, -8, 3), "E8283C", 5)


JUIZ = dict(pele="E9B48E", roupa="F2D53C", calca="26222E", sapato="1D1230", manga="curta", cabeca=cab_curto("5A3420"), mao_dir=cartao)
MAE = dict(pele="8A4E34", roupa="D9647E", manga="curta", calca="8A4E34", saia="D9647E", sapato="F4EFE6", perna_nua=1, cabeca=cab_coque("4A3048"), rosa="D9583F", alto=.95, cilio=1)

GUARDA = dict(mrx=62, mry=6, mlx=48, mly=18, md="punho", me="punho", frx=48, flx=-42, hip=16, lean=5, brow=-.5)
SOLTO = dict(mrx=20, mry=150, mlx=-26, mly=152, md="solta", me="solta", frx=22, flx=-20, hip=0, lean=0)
GINGA = dict(mrx=24, mry=140, mlx=-20, mly=140, md="punho", me="punho", frx=40, flx=-40, hip=20, lean=2)
SOCO = dict(mrx=170, mry=0, mlx=-30, mly=40, md="punho", me="punho", frx=74, flx=-66, hip=30, lean=16, brow=-.8, open=.6)
ARMA = dict(mrx=2, mry=50, mlx=74, mly=34, md="punho", me="punho", frx=50, flx=-50, hip=24, lean=-12, brow=-.9)


def mosca(c, x, y, s, t, coroa_=False, roxo=False, dir_=1):
    with em(c, x, y, s * 1.0, 5 * sin(t * 5), dir_):
        for k in (-1, 1):
            with em(c, -10, -34, 1, -50 + k * 24 + 26 * sin(t * 90 + k)):
                c.drawPath(oval(0, -86, 26, 84), cheio("DDEBFA", .8))
                c.drawPath(oval(0, -86, 26, 84), risco(INK, 5))
        for i in range(3):
            c.drawPath(curva([(-10 + i * 22, 30), (-30 + i * 34, 84), (-14 + i * 34, 140 + 6 * sin(t * 9 + i))], False), risco(INK, 6))
        peca(c, curva([(-150, 34, 1), (-90, -18), (-10, -26), (40, 0), (20, 40), (-60, 48)]), "7A6A8F", 12, 5, 6)
        for i in range(4):
            c.drawLine(-110 + i * 30, -4 - i * 3, -104 + i * 30, 42, risco(INK, 5))
        peca(c, oval(62, -8, 50, 46), "8E7DA5", 16, 5, 6)
        c.drawLine(96, 14, 190, 66, risco(INK, 10))
        for q, (a, b) in enumerate(((48, -20), (86, -22))):
            if roxo and q == 0:
                c.drawCircle(a, b, 30, cheio("5A2E7A"))
            c.drawCircle(a, b, 21, cheio("FFFFFF"))
            c.drawCircle(a, b, 21, risco(INK, 4))
            c.drawCircle(a + 6, b + 2, 9, cheio(INK))
            c.drawCircle(a + 3, b - 2, 3, cheio("FFFFFF"))
            c.save()
            c.clipPath(oval(a, b, 21), skia.ClipOp.kIntersect, True)
            c.drawPath(poli([(a - 24, b - 26), (a + 24, b - 26), (a + 24, b - 6), (a - 24, b - 10)]), cheio("6E5E86"))
            c.restore()
            c.drawLine(a - 21, b - 10, a + 21, b - 6, risco(INK, 4))
        c.drawPath(curva([(58, 22), (76, 30), (92, 18)], False), risco(INK, 5))
        if coroa_:
            coroa(c, 60, -46, 1.1, -8)


# ---------- lugares e luz ----------
NOITE = dict(sombra=(0, -1, 13))
LUA_BAIXA = dict(sombra=(0, -1, 13), lua=(6, 17, .19))
TARDE = dict(ceu=("2A1B58", "7A3A86", "E0687A", "FFB878"), nuvem="5A2C6E", nuv=.7, estrelas=.15, lua=(150, 20, .1), L=(-.62, .5, .45), sol="E8946A", amb1="A583B4", amb2="6E4E86", nevoa="8A4A7E", nev=(18, 80), tinta="F2D9E0", sombra=(0, -4, 15), halo=.1)
MANHA = dict(ceu=("4E8FC8", "8CC4DC", "F6DCB4", "FFD9A0"), nuvem="FFFFFF", nuv=.55, estrelas=0, lua=(150, 20, .05), L=(-.5, .75, .5), sol="F2C48A", amb1="B9B4D2", amb2="8C80AC", nevoa="D9C4CC", nev=(24, 110), tinta="FFFFFF", sombra=(0, -2, 14), halo=0, brilho=.3)
QUARTO = dict(L=(-.35, .8, .55), sol="8A78B8", amb1="8A7CB4", amb2="5C4C86", nev=(30, 90), sombra=(0, 0, 5), tinta="DAD0F0")
ESPACO = dict(ceu=("07051A", "0B0826", "120C34", "120C34"), nuv=0, estrelas=1.6, lua=(28, 26, .12), amb1="8C8AC0", amb2="4A447E", sol="C8C0E8", nev=(200, 400), L=(-.5, .6, .6), sombra=(0, 0, 10), forcaS=0)

G = {}


def g(nome, fn):
    if nome not in G:
        G[nome] = fn()
    return G[nome]


def PRACA(S, ring=True, buraco=False):
    m, L = g("praca", praca)
    S.malha(m)
    for x, y, z in L:
        S.luz(x, y, z, 9, "FFC06A", .95, halo=1.2)
    if ring:
        S.malha(g("ringue", lambda: (lambda k: (ringue(k), k)[1])(Malha())))
        S.luz(0, 4.6, .5, 7.5, "FFE2B0", .3)


def LUTA_(S, t, modo="olha", k=0.0, frente=True, abriu=0.0, onda=0.0):
    PRACA(S)
    plateia(S, t, modo, k, frente, onda=onda)
    if abriu:
        for i, m in enumerate(g("rio", rio)):
            if i / 13 < abriu:
                S.malha(m, 0, 0, -6.6)


def cenas(V):
    T, som, B = V.T, SONS.append, V.boca
    Y = .9  # altura da lona

    def pe(S, a, x, z, t, y=0.0, luz=None, **k):
        somb = k.pop("sombra", True)
        larg, sobe, desce, deita, esc = k.pop("larg", 1.5), k.pop("sobe", 2.9), k.pop("desce", .5), k.pop("deita", True), k.pop("esc_", 1.0)
        S.papel(x, y, z, lambda c: a(c, t, B, **k), larg=larg, sobe=sobe, desce=desce, sombra=somb, deita=deita, esc=esc)
        if luz:
            S.luz(x + luz[0], y + luz[1], z + .4, 3.2, OURO, luz[2] if len(luz) > 2 else .8)

    def fuma(S, x, y, z, t, a, **k):
        if a <= t < a + 1.6:
            S.papel(x, y, z, lambda c: fumaca(c, 0, 0, t, a, **k), larg=3.5, sobe=3.5, desce=2, sombra=False, fig=False, deita=False)

    C = []
    cena = lambda *a, **k: C.append(Cena(*a, **k))
    A = Ator

    # 1. a regra: fila de gente com o punho aceso; o tio soca a lente
    so = T("só")
    tio = A(TIO, [(0, {**SOLTO, "smile": .6}), (.35, dict(mrx=30, mry=-60, md="punho", brow=.6), .3), (1.5, {**ARMA, "smile": .8, "brow": -.4}, .3), (so - .16, dict(mrx=120, mry=-34, lean=10, open=.9), .12), (so + .5, {**GUARDA, "mry": -40, "smile": .8, "brow": .3}, .3)])
    fila1 = [(PADEIRO, -1.5, -1.3, .1), (MAE, 1.45, -1.5, .3), (JO7, -.75, -2.6, .5), (BOLA, .85, -2.9, .7), (VARA, -1.9, -4.0, .8), (TOURO, 2.0, -4.6, .9)]
    at1 = [(A({**f, "mao_dir": brilho, "saia": f.get("saia")}, [(0, {**SOLTO, "smile": .5, "aceso": 0, "gx": .2}), (.35 + d, dict(mrx=26, mry=-96, md="punho", aceso=1, smile=.9, brow=.6), .25)], dict(dir=1 if x < 0 else -1, cot_dir=1), semente=i), x, z, d) for i, (f, x, z, d) in enumerate(fila1)]

    def m1(S, t):
        PRACA(S, False)
        for a, x, z, d in at1:
            pe(S, a, x, z, t, luz=(.1, 1.9, .7 * suave(t, .35 + d, .6 + d)))
        pe(S, tio, 0, .2, t, luz=(.2, 1.7, .9), larg=2)
    cena(0, m1, [(0, dict(x=.9, y=1.15, z=2.7, ax=-.1, ay=1.5, az=0, lente=50, rol=3)), (1.4, dict(x=-.4, y=1.2, z=3.5, ax=0, ay=1.5, az=-.5, lente=50)), (so, dict(x=.55, y=1.35, z=1.9, ax=.1, ay=1.45, az=0, lente=50, rol=-3)), (so + .6, dict(x=.2, y=1.2, z=3.4, ax=0, ay=1.35, az=0, lente=50))],
         {**TARDE, "lua": (4, 15, .15)}, lambda c, S, t: titulo(c, ["UM SOCO", "SÓ!"], W / 2, 1400, t, so, 230, dura=.68), treme=[(so, 26)], impacto=[(so - .02, OURO, .1)])
    som((so - .15, "vento", .7)), som((so, "soco_grande", .9)), som((.35, "brilho", .3))

    # 2. derruba qualquer coisa: o tio soca uma casa
    p2, dq, us = T("Mas é um soco"), T("Derruba"), T("Usou")
    tio2 = A(TIO, [(0, {**GUARDA, "smile": .4}), (dq - .75, ARMA, .3), (dq, SOCO, .1), (dq + .7, {**SOLTO, "aceso": 0, "brow": .8, "open": .3}, .4)])

    def casa_():
        m = Malha()
        casa(m, 0, 0, 0, 5.0, 3.5, "5FA79C", 1, 4, luz=.8, fundo=5)
        return m

    def m2(S, t):
        PRACA(S, False)
        u = max(0, t - dq - .05)
        S.malha(g("casa", casa_), 3.6 + 9 * u, 9 * u - 3.2 * u * u if u else 0, -2.4 - 10 * u, 0, 1, -40 * u, -70 * u)
        pe(S, tio2, .05, 0, t, luz=(.6, 1.35, .9 if t < dq else 0), larg=2)
        fuma(S, 1.6, .3, -.8, t, dq, n=16, r=130, dura=1.4)
        for i in range(12):
            if 0 < u < 1.6:
                v = (2 + 4 * acaso(i), 3 + 5 * acaso(i, 2), -2 + 3 * acaso(i, 3))
                S.papel(1.6 + v[0] * u, max(.1, 1 + v[1] * u - 5 * u * u), -.6 + v[2] * u, lambda c, i=i: (c.rotate(500 * u + i * 40), peca(c, poli([(-22, -14), (18, -20), (24, 12), (-14, 18)]), ("5FA79C", "B5523C", "D9CFE6")[i % 3], 7)), larg=.3, sobe=.3, desce=.3, sombra=False)
    cena(p2, m2, [(p2, dict(x=-2.2, y=.7, z=4.6, ax=.8, ay=1.6, az=-1, lente=46, rol=-2)), (dq - .1, dict(x=-1.4, y=.8, z=4.2, ax=.8, ay=1.5, az=-1, lente=46)), (dq + .2, dict(x=-1.6, y=.9, z=4.9, ax=1.0, ay=1.9, az=-1, lente=52, rol=4)), (us - .1, dict(x=-1.2, y=1.0, z=5.6, ax=1.2, ay=3.0, az=-2, lente=56)),
                  (us - .05, dict(x=.9, y=1.5, z=2.3, ax=.1, ay=1.45, az=0, lente=40, corta=1)), (us + 1.6, dict(x=.55, y=1.6, z=1.7, ax=.1, ay=1.5, az=0, lente=38))],
         {**TARDE, "lua": (4, 15, .15)}, treme=[(dq, 34)], impacto=[(dq, "E8482E", .1)], corte="chicote")
    som((dq - .12, "vento", .7)), som((dq, "soco_grande", 1.0)), som((dq + .1, "racha", .6)), som((us + .5, "pop", .5))

    # 3. o padeiro e o despertador
    p3, de, nu = T("O padeiro"), T("despertador"), T("Nunca mais")
    pad = A(PADEIRO, [(0, dict(rot=-90, blink=1, open=.4, aceso=0, mrx=30, mry=90, mlx=-10, mly=120)), (p3 + .55, dict(blink=0, brow=-1, aceso=1), .1), (p3 + .75, dict(rot=0, **{**ARMA, "mrx": -8, "mry": -110, "lean": -14}), .28), (de + .28, dict(mrx=120, mry=70, lean=34, open=.9), .1)], dict(frx=50, flx=30, hip=0))
    pad2 = A(PADEIRO, [(0, {**SOLTO, "aceso": 0, "brow": .9, "open": 0, "smile": -.6, "gx": -.6}), (nu + .7, dict(gx=.8), .2), (nu + 1.2, dict(gx=0, mrx=60, mry=60, mlx=-60, mly=60, md="aberta", me="aberta", cab=8), .25)])

    def relogio(c, t, toca):
        with em(c, 0, -34, 1, 9 * sin(t * 60) * toca):
            for s in (-1, 1):
                peca(c, oval(s * 15, -31, 11, 9), "D8343C", 4, 2, 3)
                c.drawLine(s * 14, 24, s * 20, 36, risco(INK, 5))
            peca(c, oval(0, 0, 29, 29), "D8343C", 8)
            c.drawPath(oval(0, 0, 21, 21), cheio("FFF6E0"))
            c.drawLine(0, 0, 0, -14, risco(INK, 3.4)), c.drawLine(0, 0, 9, 5, risco(INK, 3.4))
        if toca:
            for i in range(6):
                a = -150 + i * 24 + 6 * sin(t * 40)
                c.drawLine(cos(math.radians(a)) * 58, -40 + sin(math.radians(a)) * 58, cos(math.radians(a)) * 78, -40 + sin(math.radians(a)) * 78, risco(OURO, 5))

    def qpad():
        m = quarto("8C74B8")
        with m.em(-.5, 0, -1.0, 90):
            cama(m)
        mesinha(m, 1.35, -1.0)
        return m

    def m3(S, t):
        if t < nu:
            S.malha(g("qpad", qpad))
            S.luz(1.4, 1.6, -.4, 3, "FFC06A", .6)
            S.papel(1.35, .64, -.9, lambda c: relogio(c, t, 1), larg=.5, sobe=.6, desce=.1)
            d = t < p3 + .75
            pe(S, pad, 0 if d else .15, -.7 if d else -.55, t, y=.84 if d else 0, larg=2.6, sombra=not d, luz=(.5, 1.6, .7))
        else:
            PRACA(S, False)
            b = g("cama", lambda: (lambda k: (cama(k), k)[1])(Malha()))
            S.malha(b, 0, 0, -1.2, 0, 1, 0, 0)
            pe(S, pad2, .0, .4, t)
            for i in range(4):
                fuma(S, (-1.6, 1.4, -.6, .9)[i], .1, -1.5 + .3 * i, t, nu + .1 + .45 * i, n=6, r=46, sobe=200, dura=1.5, sem=i)
    cena(p3, m3, [(p3, dict(x=2.3, y=1.6, z=3.2, ax=.35, ay=1.0, az=-.9, lente=46, rol=2)), (de - .2, dict(x=1.5, y=1.3, z=2.8, ax=.65, ay=1.05, az=-.8, lente=46)), (nu - .1, dict(x=2.0, y=1.15, z=2.5, ax=.85, ay=1.0, az=-.8, lente=46, rol=-4)),
                  (nu, dict(x=.7, y=1.0, z=3.6, ax=0, ay=1.1, az=0, lente=46, corta=1)), (nu + 1.0, dict(x=-.8, y=2.6, z=5.4, ax=0, ay=1.0, az=-1, lente=46)), (nu + 1.9, dict(x=-1.4, y=5.2, z=7.2, ax=0, ay=.8, az=-1, lente=46))],
         lambda t: {**QUARTO} if t < nu else {**MANHA}, treme=[(de + .34, 30)], impacto=[(de + .33, "FFFFFF", .1)], corte="flash",
         fx=lambda c, S, t: (c.drawRect(skia.Rect.MakeWH(W, H), cheio("FFF6DC", 1 if de + .43 < t < nu else 0)), estouro(c, 620, 1050, t, de + .43, 700, dura=.5)))
    som((p3 + .1, "gongo", .3)), som((p3 + .5, "gongo", .35)), som((de + .33, "soco_grande", 1.0)), som((nu + .8, "pop", .4))

    # 4. o juiz em orbita
    p4, fu, oj = T("Meu tio"), T("futebol"), T("O juiz")
    tio4 = A(TIO, [(0, {**GUARDA, "brow": -1}), (p4 + .5, dict(mrx=80, mry=-60, md="aponta", open=.8), .15), (fu - .32, ARMA, .2), (fu + .1, {**SOCO, "mry": -90, "lean": 4}, .1)])
    jz = A(JUIZ, [(0, {**SOLTO, "dir": -1, "smile": -.2}), (p4 + .45, dict(mrx=30, mry=-140, md="punho", open=.6, brow=-.6), .16), (fu + .1, dict(rot=40, open=1, brow=1, mrx=60, mry=-100, frx=50, fry=-40, flx=-40), .1)])
    jz2 = A(JUIZ, [(0, dict(mrx=40, mry=-130, mlx=-90, mly=-20, frx=50, fry=-50, flx=-30, fly=-20, open=.6, brow=.8, md="punho", me="aberta"))])

    def campo():
        m = Malha()
        for i in range(10):
            m.pol([(-30, 0, 10 - i * 4), (30, 0, 10 - i * 4), (30, 0, 6 - i * 4), (-30, 0, 6 - i * 4)], "4F9A5A" if i % 2 else "5BAA62", GRAMA, 0)
        m.pol([(-6, .01, 1.6), (6, .01, 1.6), (6, .01, 1.72), (-6, .01, 1.72)][::-1], "F4EFE6", LISO, 0)
        for x in (-3.6, 3.6):
            m.cilindro(x, 0, -9, .09, 2.6, "FFFFFF", n=10)
        m.cilindro(0, 0, 0, 0.01, .01, "FFFFFF")
        m.caixa(0, 2.55, -9, 7.3, .16, .16, "FFFFFF")
        for i in range(19):
            m.linha((-3.6 + i * .4, 0, -10.2), (-3.6 + i * .4, 2.6, -9.1), .02)
        for i in range(7):
            m.linha((-3.6, i * .42, -10.2 + i * .16), (3.6, i * .42, -10.2 + i * .16), .02)
        m.caixa(0, 0, -17, 60, 3.2, 2, "8C74B8", TIJOLO)
        return m

    def terra():
        m = Malha()
        m.bola(0, 0, 0, 14, "3A7FC0", n=40, casco=.09)
        for i in range(11):
            a, b, r = 6.28 * acaso(i, 1), .25 + 1.1 * acaso(i, 2), 2.2 + 2.4 * acaso(i, 3)
            m.bola(14 * .93 * sin(b) * sin(a), 14 * .93 * cos(b), 14 * .93 * sin(b) * cos(a), r * .75, "57A860", n=14, casco=0)
        return m

    def m4(S, t):
        if t < oj:
            S.malha(g("campo", campo))
            for i in range(14):
                pessoa(S, i + 30, -6.5 + i, -15.8, t, y=3.2, modo="festa" if t > fu else "olha")
            u = max(0, t - fu - .1)
            pe(S, tio4, -.6, 0, t, larg=2, luz=(.4, 1.3, .8 if u == 0 else 0))
            pe(S, jz, .62 + 2 * u, -.1 - 3 * u, t, y=16 * u, larg=2, sobe=3.4)
            fuma(S, .7, .3, -.1, t, fu + .1, n=10, r=70)
        else:
            u = t - oj
            S.malha(g("terra", terra), 0, -14.6, -9, 10 * u, 1)
            pe(S, jz2, -2.6 + 2.3 * u, -1.5, t, y=.8 + .5 * sin(u * 1.5), rot=60 + 130 * u, larg=2.6, sobe=3.4, desce=2, sombra=False)
    cena(p4, m4, [(p4, dict(x=1.4, y=1.0, z=5.0, ax=0, ay=1.3, az=0, lente=44, rol=-2)), (fu, dict(x=.3, y=.9, z=4.5, ax=0, ay=1.35, az=0, lente=44)), (fu + .3, dict(x=.1, y=.5, z=4.4, ax=.4, ay=2.6, az=0, lente=58, rol=5)), (oj - .02, dict(x=.1, y=.4, z=4.6, ax=.8, ay=6.4, az=-2, lente=60)),
                  (oj, dict(x=0, y=1.5, z=5.2, ax=0, ay=1.0, az=-2, lente=52, corta=1)), (oj + 2.1, dict(x=.8, y=2.0, z=4.2, ax=.4, ay=1.2, az=-2, lente=48, rol=-6))],
         lambda t: MANHA if t < oj else ESPACO, treme=[(fu + .1, 24)], impacto=[(fu + .1, "E8283C", .1)])
    som((p4 + .45, "gongo", .3)), som((fu, "vento", .6)), som((fu + .1, "soco_grande", .8)), som((oj, "brilho", .4))

    # 5. o Barao no trono
    p5, s60, so5, le, pg = T("Por isso"), T("Sessenta"), T("e o soco dele"), T("Ele levanta"), T("e todo mundo paga")
    bar = A(LUVA, [(0, dict(mrx=66, mry=70, md="punho", mlx=-40, mly=96, hip=70, frx=60, flx=-10, smile=.6, brow=-.4, gx=-.2)), (so5 + .2, dict(mrx=34, mry=-20, gx=.6, smile=.8), .3), (le + .2, dict(mrx=40, mry=-140, brow=-.9, open=.3), .25)], dict(aceso=0))

    def trono():
        m = Malha()
        for i in range(4):
            m.caixa(0, i * .28, -1.2 - i * .35, 5.6 - i * .7, .28, 4.4 - i * .7, "8E3350" if i % 2 == 0 else "A8405A", LISO, borda=.02)
        m.caixa(0, 1.12, -2.0, 1.5, .62, 1.1, "D98A1E")
        m.caixa(0, 1.12, -2.5, 1.7, 2.7, .25, OURO)
        m.caixa(0, 1.4, -2.36, 1.3, 2.1, .06, "8E2440")
        for s in (-1, 1):
            m.caixa(s * .78, 1.74, -1.9, .2, .34, 1.0, OURO)
            m.cilindro(s * .85, 1.12, -2.45, .12, 2.9, "D98A1E", n=10)
            m.bola(s * .85, 4.12, -2.45, .2, OURO)
        return m

    def moeda(c, t, i):
        with em(c, 0, 0, 1, 0, max(.15, abs(sin(t * 7 + i)))):
            peca(c, oval(0, 0, 20, 20), OURO, 5, 2.4, 3.4)

    def m5(S, t):
        PRACA(S, False)
        S.malha(g("trono", trono))
        S.luz(0, 3.2, .4, 6, "FFD890", .5)
        paga = t >= pg - .1
        pe(S, bar, 0, -1.7, t, y=1.16, luz=(.3, 2.0, .5 * suave(t, le, le + .3)), larg=2)
        for i in range(12):
            x = (i % 6 - 2.5) * 1.25 + .3 * (i // 6)
            pessoa(S, i + 50, x + (1.0 if x > 0 else -1.0), 2.3 + 1.1 * (i // 6), t, modo="oferece" if paga else "medo", k=.45 if t < le else .8, costas=not paga, olha=0)
        if paga:
            for i in range(26):
                u = (t - pg + acaso(i) * .5) % .8
                x = -3 + 6 * acaso(i, 2)
                S.papel(x * (1 - u), .9 + 5 * u - 4.6 * u * u, 2.6 - 4.6 * u, lambda c, i=i: moeda(c, t, i), larg=.15, sobe=.15, desce=.15, sombra=False)
    cena(p5, m5, [(p5, dict(x=-2.0, y=2.4, z=6.4, ax=0, ay=2.0, az=-1.6, lente=44, rol=3)), (s60 - .05, dict(x=-.8, y=2.3, z=5.0, ax=0, ay=2.2, az=-1.6, lente=44)),
                  (s60, dict(x=.9, y=2.5, z=.9, ax=.05, ay=2.42, az=-1.7, lente=40, corta=1)), (so5, dict(x=.5, y=2.5, z=.5, ax=.05, ay=2.45, az=-1.7, lente=38)), (so5 + .5, dict(x=.5, y=2.45, z=.6, ax=.13, ay=2.4, az=-1.7, lente=36)), (le - .02, dict(x=.3, y=2.45, z=.35, ax=.13, ay=2.42, az=-1.7, lente=34)),
                  (le, dict(x=.6, y=.35, z=3.0, ax=0, ay=2.5, az=-1.6, lente=58, rol=-4, corta=1)), (pg - .1, dict(x=.2, y=.4, z=3.6, ax=0, ay=2.5, az=-1.6, lente=58)),
                  (pg, dict(x=1.6, y=5.6, z=5.4, ax=0, ay=1.1, az=-.2, lente=50, corta=1)), (pg + 1.4, dict(x=-1.4, y=5.0, z=5.8, ax=0, ay=1.2, az=-.2, lente=48, rol=4))], {**LUA_BAIXA, "lua": (-4, 24, .2)}, treme=[(le + .3, 10)])
    som((p5, "sino", .35)), som((so5 + .3, "metal", .35)), som((le + .2, "vento", .5)), [som((pg + .15 * i, "pop", .3)) for i in range(5)]

    # 6. a mao pra minha mae
    p6, lv, mm = T("Só que ontem"), T("ele levantou"), T("mãe")
    mae = A(MAE, [(0, {**SOLTO, "dir": -1, "smile": .2}), (lv, dict(brow=1, open=.4, gy=-.6, mrx=44, mry=-30, mlx=30, mly=-20, md="aberta", me="aberta", lean=-12, olho=1.1), .2), (mm, dict(open=.8, hip=30, lean=-18), .15)])
    bar6 = A(LUVA, [(0, {**SOLTO, "brow": -.8, "md": "punho", "aceso": 0}), (lv, dict(mrx=30, mry=-150, brow=-1, lean=8, frx=50, flx=-36), .28)])

    def laranja(c):
        peca(c, oval(0, -13, 13, 13), "F08A2E", 5, 2, 3.4)

    def m6(S, t):
        PRACA(S, False)
        pe(S, bar6, -.75, 0, t, luz=(.3, 2.4, .7 * suave(t, lv, lv + .3)), larg=1.9)
        pe(S, mae, .85, -.1, t)
        u = max(0, t - lv - .1)
        for i in range(5):
            S.papel(.7 + (acaso(i) - .3) * 1.8 * u, abs(cos(u * 7 + i)) * .5 * max(0, 1 - u) if u else .75, .25 + .5 * acaso(i, 2) * u, laranja, larg=.12, sobe=.2, desce=.1)
    cena(p6, m6, [(p6, dict(x=1.6, y=1.4, z=4.7, ax=.1, ay=1.4, az=0, lente=42, rol=-2)), (lv, dict(x=1.0, y=1.2, z=4.4, ax=.1, ay=1.5, az=0, lente=44)), (mm - .06, dict(x=.7, y=1.0, z=4.1, ax=.1, ay=1.55, az=0, lente=48, rol=4)),
                  (mm - .05, dict(x=-.35, y=1.8, z=1.6, ax=.85, ay=1.42, az=-.1, lente=34, corta=1)), (mm + .8, dict(x=-.1, y=1.75, z=1.35, ax=.85, ay=1.4, az=-.1, lente=32))], NOITE, corte="chicote", treme=[(mm - .05, 8)])
    som((lv, "vento", .6)), som((mm - .05, "coracao", .8))

    # 7. Jo sobe no ringue
    p7, no, vb, vd = T("Então eu"), T("Meu nome"), T("E eu não"), T("Eu vim desviar")
    jo7 = A(JO, [(0, {**GINGA, "brow": -.6, "y": 0}), (p7 + 1.2, dict(mrx=30, mry=20, mlx=20, mly=30), .2), (vb, dict(mrx=70, mry=110, mlx=-70, mly=110, md="aberta", me="aberta", brow=.3, smile=.3), .25), (vd, dict(**{**GINGA, "lean": -16}, smile=.7, brow=-.3), .15), (vd + .4, dict(lean=18), .16), (vd + .75, dict(lean=-14), .16), (vd + 1.1, dict(lean=4, smile=.9), .16)])

    def m7(S, t):
        LUTA_(S, t, "olha", frente=t < no)
        u = prende((t - p7) / .7)
        pe(S, jo7, -2.2 * (1 - sai(u, 0, 1)), .3, t, y=Y + 1.5 * sin(pi * u) * (u < 1), rot=(1 - u) * -20, larg=1.8)
        fuma(S, 0, Y, .4, t, p7 + .7, n=8, r=34)
    cena(p7, m7, [(p7, dict(x=1.2, y=1.7, z=6.2, ax=-.4, ay=1.9, az=0, lente=44, rol=-4)), (no - .03, dict(x=-.6, y=1.5, z=4.2, ax=0, ay=1.95, az=0, lente=46)), (no, dict(x=.45, y=2.35, z=1.75, ax=.03, ay=2.3, az=.3, lente=32, corta=1)), (vb - .02, dict(x=.2, y=2.3, z=1.6, ax=.03, ay=2.3, az=.3, lente=30)),
                  (vb, dict(x=-1.2, y=1.8, z=4.1, ax=0, ay=1.85, az=.2, lente=42, corta=1)), (vd, dict(x=-.4, y=1.8, z=3.6, ax=0, ay=1.95, az=.2, lente=42)), (vd + 1.6, dict(x=.8, y=1.7, z=3.4, ax=0, ay=2.05, az=.2, lente=42))], LUA_BAIXA, corte="flash", treme=[(p7 + .7, 12)])
    som((p7 + .7, "soco", .6)), som((no, "gongo", .4)), som((vd, "vento", .5)), som((vd + .4, "vento", .5)), som((vd + .75, "vento", .4))

    # 8. tres capangas caem no ringue e acendem os punhos
    p8, tr = T("O Barão mandou"), T("três capangas")
    f8 = [(TOURO, -1.6, -.6, tr + .1, 1), (VARA, 1.7, -.9, tr + .45, -1), (BOLA, .15, -1.9, tr + .8, -1)]
    ig = [35.7, 36.1, 36.5]
    a8 = [A(F, [(0, dict(**{**GUARDA, "aceso": 0}, dir=d, open=.5)), (tt_, dict(hip=70, sq=.8), .06), (tt_ + .12, dict(hip=16, sq=1, open=0), .25), (ig[i], dict(mrx=30, mry=-70, aceso=1, open=.8, brow=-1), .16), (ig[i] + .9, dict(mrx=60, mry=0, open=0), .3)], semente=i) for i, (F, x, z, tt_, d) in enumerate(f8)]
    jo8 = A(JO, [(0, {**GINGA, "costas": 1}), (37.2, dict(lean=8, hip=30), .3)])
    olho8 = A(JO, [(0, {**GUARDA, "gx": -.9}), (36.95, dict(gx=.9), .08), (37.25, dict(gx=0, brow=-1), .08)])

    def m8(S, t):
        LUTA_(S, t, "olha", frente=False)
        for i, (F, x, z, q, d) in enumerate(f8):
            u = prende((t - q + .35) / .35)
            if u > 0:
                pe(S, a8[i], x, z, t, y=Y + 6 * (1 - u), larg=2, sobe=3.4, luz=(.2, 1.8, .9 * suave(t, ig[i], ig[i] + .15)))
                fuma(S, x, Y, z + .2, t, q, n=9, r=40)
        if t < 36.9:
            pe(S, jo8, 0, 1.5, t, y=Y)
        else:
            pe(S, olho8, 0, 1.5, t, y=Y)
    cena(p8, m8, [(p8, dict(x=0, y=1.6, z=7.0, ax=0, ay=2.0, az=-.5, lente=46)), (tr + 1.3, dict(x=-1.4, y=1.7, z=6.4, ax=.1, ay=2.0, az=-.5, lente=46, rol=2)), (35.6, dict(x=-1.8, y=1.6, z=6.0, ax=.05, ay=2.1, az=-.6, lente=46)), (36.85, dict(x=1.7, y=1.5, z=5.8, ax=0, ay=2.1, az=-.6, lente=48, rol=-3)),
                  (36.9, dict(x=.15, y=2.3, z=2.6, ax=.09, ay=2.3, az=1.5, lente=24, corta=1)), (37.5, dict(x=.09, y=2.3, z=2.5, ax=.09, ay=2.3, az=1.5, lente=22)),
                  (37.52, dict(x=2.8, y=4.4, z=6.6, ax=0, ay=1.6, az=-.3, lente=44, corta=1)), (38.35, dict(x=2.0, y=3.4, z=6.2, ax=0, ay=1.6, az=-.3, lente=44))], LUA_BAIXA, treme=[(tr + .1, 16), (tr + .45, 12), (tr + .8, 20)])
    [som((q, "soco", .8)) for q in (tr + .1, tr + .45, tr + .8)], [som((q, "brilho", .45)) for q in ig], som((37.0, "coracao", .6))
    LUTAS.append((35.5, 38.3))

    # 9. o primeiro: soco passa a um dedo do nariz e abre um rio
    p9, dd, ab = T("O primeiro"), T("dedo"), T("Abriu um rio")
    h9 = dd + .12
    tou = A(TOURO, [(0, {**GUARDA, "dir": -1}), (p9 + .1, dict(corre(0)), .1), (h9 - .35, ARMA, .2), (h9, {**SOCO, "mrx": 200}, .1), (h9 + .55, dict(aceso=0), .1), (43.0, {**SOLTO, "mrx": 60, "mry": 20, "md": "aberta", "brow": 1, "open": .3, "smile": -.6, "gx": .3, "gy": .3}, .25)])
    jo9 = A(JO, [(0, GUARDA), (h9 - .22, dict(lean=-34, hip=34, frx=60, flx=-44, gx=.8, brow=.2, cabx=-14, mrx=50, mry=80, mlx=-60, mly=60, md="aberta"), .16), (h9 + 1.0, {**GINGA, "gx": -.8, "brow": .6}, .3), (43.2, dict(gx=.8, smile=.7), .2)])

    def onda9(c, u):
        halo(c, 0, 0, 330 * (1 - u * .5), OURO, .9 * (1 - u))
        for i in range(4):
            r = 60 + 170 * u + i * 50
            c.drawPath(oval(-i * 40, 0, r * .4, r), risco("FFF3B0", 13 * (1 - u) + 1, 1 - u))

    def m9(S, t):
        ab_ = prende((t - ab) / 1.5)
        LUTA_(S, t, "espanto" if t > ab else "olha", frente=False, abriu=ab_)
        corre_ = t < h9 - .35
        x = 2.4 - 1.35 * prende((t - p9) / (h9 - .35 - p9)) if corre_ else 1.05
        k = corre(t, 16) if corre_ else {}
        k.pop("mrx", 0), k.pop("mry", 0)
        pe(S, tou, x, .05, t, y=Y, larg=2.1, luz=(-.7, 1.7, .9 if t < h9 + .5 else 0), **k)
        pe(S, jo9, -.42, .0, t, y=Y, larg=1.9)
        u = (t - h9) / .5
        if 0 < u < 1:
            S.papel(-.6 - 3 * u, Y + 1.5, -.4 - 6 * u, lambda c: onda9(c, u), larg=2, sobe=2, desce=2, sombra=False, acende=1)
        if t > ab:
            z = -6.8 - 60 * ab_
            if ab_ < 1:
                fuma(S, 0, .3, z, t, t - .3, n=14, r=190, h="DDF2FF", h2="8CC4E8", dura=1.4, sem=int(t * 15))
            for i in range(9):
                fuma(S, (-2.7, 2.7)[i % 2], .2, -7.5 - 6 * i, t, ab + .15 + i * .11, n=8, r=70, h="E8F6FF", h2="8CC4E8", sobe=300, sem=i, dura=1.3)
        if t > 41.4:  # barquinho
            zb = -38 + 11 * (t - 41.4)
            S.papel(.2, .06 + .06 * sin(t * 6), zb, lambda c: barco(c, t), larg=1.4, sobe=2.2, desce=.4)

    def barco(c, t):
        c.rotate(5 * sin(t * 5))
        boneco(c, povo_ficha(12), {**P0, "y": -20, "esc": .8, "open": .8, "brow": 1, "mrx": 60, "mry": -110, "mlx": -60, "mly": -110, "md": "aberta", "me": "aberta", "hip": 40}, t)
        peca(c, curva([(-150, -78, 1), (150, -78, 1), (104, 8), (-104, 8)]), "A8623A", 26)
        c.drawLine(-132, -52, 132, -52, risco(INK, 4))
    cena(p9, m9, [(p9, dict(x=.4, y=1.5, z=5.8, ax=.6, ay=1.95, az=0, lente=44, rol=-2)), (h9 - .3, dict(x=-.9, y=1.7, z=4.6, ax=.3, ay=2.05, az=0, lente=44)), (h9, dict(x=-1.5, y=1.9, z=4.3, ax=.2, ay=2.05, az=0, lente=42, rol=4)), (ab - .02, dict(x=1.7, y=2.0, z=3.9, ax=.15, ay=2.05, az=0, lente=42, rol=-4)),
                  (ab, dict(x=.0, y=3.4, z=3.6, ax=0, ay=1.4, az=-8, lente=56, corta=1)), (ab + 1.6, dict(x=.6, y=7.5, z=1.0, ax=0, ay=.5, az=-14, lente=58, rol=5)), (42.75, dict(x=-.8, y=3.6, z=-4.0, ax=0, ay=.7, az=-16, lente=52)),
                  (42.8, dict(x=.9, y=2.0, z=4.6, ax=.4, ay=2.05, az=0, lente=42, corta=1)), (44.6, dict(x=.5, y=2.1, z=4.0, ax=.4, ay=2.1, az=0, lente=40, rol=-2))], LUA_BAIXA,
         mapa=[(h9 - .06, h9 - .06), (h9 + .55, h9 + .12), (h9 + .9, h9 + .9)], treme=[(ab, 34), (ab + .3, 18)], impacto=[(ab - .12, "3A8FD0", .1)])
    som((h9 - .3, "vento", .8)), som((h9 + .1, "vento", .5)), som((ab - .1, "soco_grande", 1.0)), som((ab + .1, "agua", .9)), som((ab + 1.2, "agua", .6)), som((43.0, "pop", .4))
    LUTAS.append((p9, 44.4))

    # 10. o segundo: raspa o cabelo e parte a lua
    pa, fc, pl = T("O segundo"), T("cabelo"), T("Partiu a lua")
    ha = fc + .1
    var = A(VARA, [(0, {**GUARDA, "dir": -1}), (pa + .25, dict(hip=70, sq=.85), .15), (pa + .5, {**ARMA, "frx": 60, "fry": -60, "flx": -20, "fly": -30, "hip": 0, "sq": 1}, .12), (ha, {**SOCO, "mry": -70, "mrx": 190, "fry": 0, "fly": 0}, .1), (ha + .6, dict(aceso=0), .1), (48.9, {**SOLTO, "brow": 1, "open": .6, "gy": -.8, "mrx": -10, "mry": -60, "md": "aberta"}, .25)])
    joa = A(JO, [(0, GUARDA), (ha - .2, dict(hip=88, lean=16, frx=70, flx=-60, mrx=60, mry=90, mlx=-40, mly=80, gy=-.8, brow=.2), .15), (ha + 1.1, {**GINGA, "gy": -.9, "open": .4, "brow": .8, "costas": 0}, .3)])
    partida = lambda t: .0 if t < pl + .28 else 1.0 * sai(t, pl + .28, pl + 1.3)

    def ma(S, t):
        LUTA_(S, t, "espanto" if t > pl else "olha", frente=False, abriu=1)
        u = prende((t - pa - .5) / (ha - pa - .5))
        x, y = 2.0 - .95 * u, (2.3 * sin(pi * u)) if 0 < u < 1 else 0
        if pl + .02 < t < 48.88:
            y = -90
        pe(S, var, x, .05, t, y=Y + y, larg=2.1, sobe=3.6, luz=(-.7, 2.1, .9 if t < ha + .5 else 0))
        pe(S, joa, -.42, 0, t, y=Y if y > -9 else -90, larg=1.9)
        if t > ha - .02 and t < pl:
            q = prende((t - ha) * 2.2)
            for i in range(3):
                S.papel(-.4 - .25 * i - .3 * q, Y + 1.75 + .3 * q - .5 * q * q + .08 * i, .3, lambda c, i=i: (c.rotate(60 * i + 200 * q), c.drawPath(curva([(-16, 0), (0, -12), (16, 2)], False), risco("33193A", 7))), larg=.2, sobe=.2, desce=.2, sombra=False)
        u = (t - pl) / .3
        if 0 < u < 1:
            S.papel(.2 * u, 3 + 9 * u, -4 - 22 * u, lambda c: halo(c, 0, 0, 900, OURO, 1), larg=4, sobe=4, desce=4, sombra=False, acende=1)
        if pl + .3 < t:
            for i in range(9):
                q = t - pl - .3 - .12 * i
                if 0 < q < 2:
                    S.papel((acaso(i) - .5) * 16 + 2, 13 - 7 * q - 3 * q * q + 4 * acaso(i, 2), -30 + 4 * acaso(i, 3), lambda c, i=i: (c.rotate(200 * q + 70 * i), peca(c, poli([(-90, -50), (60, -90), (110, 30), (0, 90), (-100, 50)]), "FFF1CF", 26, 0, 8)), larg=1, sobe=1, desce=1, sombra=False)
    cena(pa, ma, [(pa, dict(x=-1.4, y=1.5, z=5.8, ax=.6, ay=2.2, az=0, lente=46, rol=3)), (ha - .25, dict(x=.5, y=1.4, z=5.2, ax=.4, ay=2.4, az=0, lente=48)), (ha, dict(x=1.5, y=1.6, z=5.0, ax=.35, ay=2.3, az=0, lente=44, rol=-4)), (pl - .02, dict(x=-.8, y=1.7, z=4.7, ax=.3, ay=2.4, az=0, lente=42, rol=3)),
                  (pl, dict(x=-.6, y=1.4, z=3.4, ax=1.2, ay=5.0, az=-10, lente=52, corta=1)), (pl + .5, dict(x=-.3, y=1.4, z=2.6, ax=1.4, ay=6.0, az=-12, lente=44)), (48.85, dict(x=0, y=1.4, z=1.6, ax=1.4, ay=6.0, az=-12, lente=40, rol=-3)),
                  (48.9, dict(x=-.9, y=1.9, z=4.9, ax=.35, ay=2.25, az=0, lente=44, corta=1)), (50.9, dict(x=.3, y=1.7, z=4.5, ax=.35, ay=2.3, az=0, lente=44))], lambda t: {**LUA_BAIXA, "lua": (7, 24, .2), "parte": partida(t), "nuv": .4},
         mapa=[(ha - .05, ha - .05), (ha + .5, ha + .12), (ha + .8, ha + .8)], treme=[(pl, 14), (pl + .28, 34)], impacto=[(pl + .26, "FFF1CF", .1)])
    som((pa + .5, "vento", .7)), som((ha - .05, "vento", .9)), som((pl, "sopro", .6)), som((pl + .28, "soco_grande", 1.0)), som((pl + .32, "racha", .9)), som((49.2, "pop", .4))
    LUTAS.append((pa, 50.8))
    LRACHA = {**LUA_BAIXA, "lua": (7, 20, .19), "parte": .8, "nuv": .5}

    # 11. o terceiro fecha o olho e acerta os outros dois
    pb, fe, ac = T("O terceiro"), T("fechou o olho"), T("Acertou")
    hb = ac + .1
    bol = A(BOLA, [(0, {**GUARDA, "dir": -1, "brow": .5}), (fe, dict(blink=1, brow=-.3, open=.2), .1), (fe + .4, dict(mrx=4, mry=50, mlx=70, mly=70, lean=-10, blink=1), .2), (hb - .3, dict(mrx=170, mry=-30, lean=10, open=.9), .1), (hb + .8, {**SOLTO, "blink": 1, "aceso": 0, "open": 0, "smile": .6}, .3), (hb + 1.6, dict(blink=0, brow=1, smile=-.5, open=.5), .1)])
    job = A(JO, [(0, GUARDA), (hb - .35, dict(hip=100, frx=70, flx=-70, lean=24, mrx=40, mry=60, mlx=0, mly=60, md="aberta", me="aberta"), .12), (hb + .9, {**GINGA, "smile": .6, "gx": .4}, .3)])
    voa = [A(F, [(0, {**SOLTO, "aceso": 0, "brow": .6, "dir": 1}), (hb, dict(rot=-50, open=1, brow=1, mrx=120, mry=-60, mlx=100, mly=-80, md="aberta", me="aberta", frx=80, fry=-60, flx=60, fly=-30, wide=1), .1)]) for F in (TOURO, VARA)]

    def mb(S, t):
        LUTA_(S, t, "festa" if t > hb + .2 else "olha", frente=False, abriu=1)
        u = max(0, t - hb)
        pe(S, bol, .55 - .3 * suave(t, hb - .35, hb), .3, t, y=Y, larg=1.9, luz=(-.5, 1.3, .9 if t < hb else 0), rot=0)
        pe(S, job, -.35, .5, t, y=Y)
        for i, a in enumerate(voa):
            pe(S, a, (-1.5, -2.1)[i] - 4.5 * u, (-.3, -.9)[i] - 3 * u, t, y=Y + 7 * u - 5.2 * u * u if u else Y, larg=2.4, sobe=3.6, desce=1.2, sombra=u == 0)
        if u and u < .3:
            S.papel(-1.3, Y + 1.3, .1, lambda c: estouro(c, 0, 0, t, hb, 260), larg=2.6, sobe=2.6, desce=2.6, sombra=False, acende=1, fig=False)
    cena(pb, mb, [(pb, dict(x=1.7, y=1.8, z=4.9, ax=.1, ay=1.85, az=.2, lente=42)), (fe, dict(x=1.4, y=1.8, z=4.2, ax=.3, ay=1.9, az=.2, lente=38)), (fe + .1, dict(x=.7, y=1.95, z=1.9, ax=.5, ay=1.98, az=.3, lente=34, corta=1)), (hb - .42, dict(x=.5, y=1.95, z=1.7, ax=.5, ay=1.98, az=.3, lente=34)),
                  (hb - .4, dict(x=1.4, y=1.4, z=5.6, ax=-.8, ay=2.0, az=0, lente=46, rol=-3, corta=1)), (hb + .5, dict(x=.8, y=1.4, z=6.4, ax=-2.2, ay=2.9, az=-1, lente=54, rol=4)), (54.35, dict(x=.2, y=1.6, z=5.0, ax=-.6, ay=2.3, az=-1, lente=50)),
                  (54.4, dict(x=-.8, y=1.8, z=4.0, ax=.0, ay=1.85, az=.3, lente=40, corta=1)), (55.6, dict(x=-.3, y=1.8, z=3.6, ax=.0, ay=1.85, az=.3, lente=40))], LRACHA, treme=[(hb, 36)], impacto=[(hb, "E8482E", .1)])
    som((hb - .35, "vento", .8)), som((hb, "soco_grande", 1.0)), som((hb + .05, "soco", .7)), som((hb + .3, "multidao", .5)), som((54.5, "pop", .4))
    LUTAS.append((pb, 55.4))

    # 12. sobrou o Barao; levanta a mao e a cidade se abaixa
    pc, el, ci = T("Sobrou"), T("Ele levantou a mão e a cidade"), T("a cidade inteira")
    bc = A(LUVA, [(0, {**SOLTO, "dir": -1, "md": "punho", "aceso": 0, "brow": -.9}), (el + .2, dict(mrx=30, mry=-152, frx=46, flx=-40, brow=-1, open=.4), .3)])
    joc = A(JO, [(0, {**GINGA, "costas": 1})])

    def mc(S, t):
        k = suave(t, ci - .05, ci + .45)
        LUTA_(S, t, "medo", k=k, frente=True, abriu=1, onda=.4)
        x = 1.0
        pe(S, bc, x, -.2 - 1.6 * (1 - suave(t, pc, pc + 1.0)), t, y=Y, larg=2.1, sobe=3.3, luz=(-.2, 2.6, .8 * suave(t, el, el + .4)))
        pe(S, joc, -.7, .8, t, y=Y)
    cena(pc, mc, [(pc, dict(x=-.9, y=1.4, z=3.6, ax=.7, ay=2.2, az=-.8, lente=46, rol=2)), (el, dict(x=-.4, y=1.3, z=3.0, ax=.8, ay=2.35, az=-.3, lente=46)), (ci - .12, dict(x=-.2, y=1.15, z=2.8, ax=.85, ay=2.5, az=-.3, lente=52, rol=-3)),
                  (ci - .1, dict(x=1.3, y=2.7, z=9.6, ax=0, ay=1.7, az=-1.6, lente=52, corta=1)), (ci + 1.9, dict(x=-1.4, y=4.4, z=9.8, ax=0, ay=1.3, az=-1.6, lente=52))], LRACHA, treme=[(ci + .1, 16)])
    som((pc + .2, "passo_gigante", .6)), som((pc + .8, "passo_gigante", .6)), som((el + .2, "vento", .6)), som((ci, "passo_gigante", .9))

    # 13. eu nao: mais perto, testa na mao, bate
    pd, ch, mp, en, bt = T("Eu não", 59), T("Cheguei perto"), T("Mais perto"), T("Encostei a testa"), T("bate")
    xj = lambda t: -1.35 + .35 * suave(t, ch, ch + .6) + .3 * suave(t, mp, mp + .6) + .33 * suave(t, en, en + .4)
    jod = A(JO, [(0, {**GINGA, "brow": -.7, "hip": 0, "frx": 24, "flx": -24}), (en, dict(lean=10, caby=0, gy=-.2, mrx=-10, mry=150, mlx=-30, mly=150, md="solta", me="solta"), .4)])
    bd = A(LUVA, [(0, {**SOLTO, "dir": -1, "md": "punho", "aceso": 0, "brow": -1, "mrx": 60, "mry": -110}), (en - .1, dict(mrx=112, mry=-28), .5), (66.6, dict(brow=.2), .3), (67.4, dict(brow=.9, open=.15, gx=-.4), .3)])

    def md_(S, t):
        LUTA_(S, t, "medo", k=.8, frente=False, abriu=1)
        a = suave(t, ch, ch + .1) * (1 - suave(t, mp + .6, mp + .7))
        k = {n: v for n, v in corre(t, 8, .5).items() if n in ("frx", "fry", "flx", "fly")} if (ch < t < ch + .6 or mp < t < mp + .6) else {}
        pe(S, jod, xj(t), 0, t, y=Y, **k)
        pe(S, bd, .62, -.05, t, y=Y, larg=2, sobe=3.3)
    cena(pd, md_, [(pd, dict(x=-1.5, y=1.7, z=2.6, ax=-1.2, ay=2.2, az=0, lente=38)), (ch, dict(x=-1.0, y=1.6, z=4.0, ax=-.45, ay=2.1, az=0, lente=42)), (mp, dict(x=-.9, y=1.8, z=3.7, ax=-.25, ay=2.2, az=0, lente=40)), (en - .02, dict(x=-.8, y=2.0, z=3.3, ax=-.1, ay=2.3, az=0, lente=38)),
                   (en, dict(x=-.8, y=2.3, z=2.2, ax=-.08, ay=2.34, az=0, lente=36, corta=1)), (bt, dict(x=-.3, y=2.3, z=1.9, ax=-.1, ay=2.34, az=0, lente=32)), (66.15, dict(x=-.15, y=2.3, z=1.75, ax=-.1, ay=2.34, az=0, lente=30)),
                   (66.2, dict(x=-.22, y=2.31, z=1.05, ax=-.2, ay=2.31, az=0, lente=22, corta=1)), (67.2, dict(x=-.2, y=2.31, z=1.0, ax=-.2, ay=2.31, az=0, lente=20)),
                   (67.22, dict(x=.52, y=2.5, z=1.0, ax=.54, ay=2.5, az=0, lente=24, corta=1)), (68.8, dict(x=.56, y=2.5, z=.95, ax=.54, ay=2.5, az=0, lente=21))], LRACHA)
    som((ch, "passo_gigante", .4)), som((mp, "passo_gigante", .5)), som((bt + .1, "coracao", .9)), som((66.3, "coracao", .9)), som((67.2, "coracao", .9)), som((68.0, "coracao", .9))

    # 14. a mao tremeu; ai eu entendi
    pe_, ai = T("A mão dele tremeu"), T("Aí eu entendi")
    joe = A(JO, [(0, {**GINGA, "brow": -.6, "lean": 8}), (ai + .3, dict(brow=.9, olho=1.15, open=.35, lean=0), .14), (ai + .9, dict(smile=.7, open=0, brow=-.2), .25)])
    be = A(LUVA, [(0, {**SOLTO, "dir": -1, "md": "punho", "aceso": 0, "mrx": 112, "mry": -28, "brow": .8, "smile": -.5})])

    def me_(S, t):
        LUTA_(S, t, "medo", k=.6, frente=False, abriu=1)
        tr_ = 5 * sin(t * 62) + 3 * sin(t * 41)
        pe(S, joe, -.68, 0, t, y=Y)
        pe(S, be, .72, -.05, t, y=Y, larg=2, sobe=3.3, mrx=112 + tr_, mry=-28 + tr_ * .8, cabx=tr_ * .25)
    cena(pe_, me_, [(pe_, dict(x=.05, y=2.45, z=1.2, ax=.12, ay=2.4, az=0, lente=30)), (ai - .02, dict(x=.2, y=2.4, z=1.0, ax=.15, ay=2.38, az=0, lente=28, rol=3)), (ai, dict(x=-.3, y=2.35, z=1.5, ax=-.58, ay=2.3, az=0, lente=32, corta=1)), (ai + 1.2, dict(x=-.5, y=2.36, z=1.1, ax=-.58, ay=2.3, az=0, lente=30))], LRACHA)
    som((pe_, "metal", .3)), som((pe_ + .5, "metal", .25)), som((ai + .3, "brilho", .6))

    # 15. quarenta anos atras, o pernilongo
    pf, qa, pn = T("Ele já tinha"), T("Quarenta anos atrás"), T("pernilongo")
    jov = A(JOVEM, [(0, {**GUARDA, "gy": -.5, "brow": -1}), (qa, dict(mrx=2, mry=46, lean=-12), .3), (pn - .1, {**SOCO, "mrx": 160, "mry": -50}, .1), (pn + .45, {**SOLTO, "aceso": 0, "brow": 1, "open": .4, "smile": -.5}, .2)])

    def qbar():
        m = quarto("5E8C8A", "7A5040")
        with m.em(1.7, 0, -1.4):
            cama(m, colcha="8E3350")
        return m

    def mf(S, t):
        depois = t > pn + .06
        if not depois:
            S.malha(g("qbar", qbar))
            S.luz(-1.4, 2.4, 0, 4, "FFC06A", .55)
        else:
            PRACA(S, False)
            b = g("cama", lambda: (lambda k: (cama(k), k)[1])(Malha()))
            S.malha(b, 1.7, 0, -1.4)
            fuma(S, .9, .2, -1.2, t, pn + .06, n=14, r=110, dura=1.3)
        pe(S, jov, -.55, 0, t, luz=(.5, 1.7, .8 if not depois else 0), larg=1.9)
        a = t * 3
        x, y = (.55 + .3 * sin(a * 1.3), 1.7 + .25 * sin(a * 2.1)) if t < pn else (.75 + .1 * sin(a), 1.75 + .1 * sin(a * 2))
        S.papel(x, y, .1, lambda c: mosca(c, 0, 0, .36, t, dir_=-1), larg=.45, sobe=.4, desce=.35, sombra=False)
    cena(pf, mf, [(pf, dict(x=1.2, y=1.3, z=4.0, ax=.0, ay=1.4, az=-.3, lente=44, rol=-2)), (qa, dict(x=.2, y=1.4, z=4.3, ax=-.0, ay=1.45, az=-.2, lente=42)), (pn - .15, dict(x=-.4, y=1.4, z=4.2, ax=.0, ay=1.5, az=-.2, lente=42, rol=3)), (pn + .4, dict(x=-.8, y=1.5, z=3.6, ax=.1, ay=1.4, az=-.2, lente=46)), (75.6, dict(x=-1.0, y=1.6, z=4.0, ax=.1, ay=1.4, az=-.2, lente=46))],
         lambda t: {**QUARTO, "grade": (1.08, 1.0, .82)} if t < pn + .06 else {**NOITE, "grade": (1.08, 1.0, .82)}, corte="flash", treme=[(pn, 34)], impacto=[(pn - .02, "FFC23A", .1)],
         fx=lambda c, S, t: escreve(c, "40 ANOS ATRÁS", W / 2, 330, 110 * pulo(t, pf + .15, .2) + 1, "FFD23F", 18) if pf + .15 < t < qa + .3 else None)
    som((pf + .3, "mosca", .4)), som((qa + .4, "mosca", .4)), som((pn - .1, "vento", .6)), som((pn, "soco_grande", .9)), som((pn + .6, "mosca", .5))

    # 16. mandando com a mao vazia: a manopla cai
    pg_, mv = T("Quarenta anos mandando"), T("com a mão vazia")
    bg = A(LUVA, [(0, {**SOLTO, "dir": -1, "md": "punho", "aceso": 0, "mrx": 60, "mry": -100, "brow": .3, "smile": -.3}), (mv, dict(brow=1, open=.4, gx=.6), .15)])
    bg2 = A({**BARAO, "tmao": .8}, [(0, {**SOLTO, "dir": -1, "mrx": 60, "mry": -100, "md": "aberta", "brow": 1, "open": .5, "smile": -.6, "gx": .5}), (mv + .8, dict(mrx=30, mry=60), .4)])

    def luvao(c):
        mao(c, 0, -24, -90, "punho", OURO, 1.9)
        peca(c, caixa(-22, -14, 22, 6, 5), "D98A1E", 6)

    def mg(S, t):
        LUTA_(S, t, "medo" if t < mv else "espanto", k=.7, frente=False, abriu=1)
        pe(S, bg if t < mv else bg2, .5, 0, t, y=Y, larg=2, sobe=3.4)
        u = t - mv
        if u > 0:
            yy = max(0, 2.15 - 4.2 * u * u) if u < .72 else .22 * abs(sin((u - .72) * 7)) * max(0, 1 - (u - .72) * 1.4)
            S.papel(.05 - .15 * min(u, .8), Y + yy, .35, lambda c: (c.rotate(-150 * min(u, .7)), luvao(c)), larg=.6, sobe=.6, desce=.5)
    cena(pg_, mg, [(pg_, dict(x=-1.2, y=1.4, z=4.2, ax=.4, ay=2.3, az=0, lente=46, rol=-3)), (mv - .02, dict(x=-.3, y=1.5, z=3.3, ax=.35, ay=2.4, az=0, lente=42)), (mv, dict(x=.1, y=2.5, z=2.2, ax=.25, ay=2.5, az=0, lente=36, corta=1)), (mv + .55, dict(x=.0, y=2.1, z=3.0, ax=.25, ay=1.8, az=.2, lente=42)), (79.3, dict(x=-.5, y=1.7, z=3.6, ax=.3, ay=1.85, az=.1, lente=44))], LRACHA, treme=[(mv + .72, 12)])
    som((mv + .1, "vento", .3)), som((mv + .74, "metal", .9)), som((mv + 1.15, "metal", .4))

    # 17. a cidade levantou
    ph, ni = T("A cidade levantou"), T("E ninguém")
    bh = A(BARAO, [(0, {**SOLTO, "dir": 1, "brow": 1, "smile": -.7, "hip": 20, "lean": 14}), (ni, dict(lean=26, sem_coroa=1), .2)])
    joh = A(JO, [(0, {**GINGA, "smile": .5}), (82.2, dict(mrx=40, mry=-140, mlx=-40, mly=-140, md="punho", me="punho", open=.9, smile=1, brow=.6, frx=30, flx=-30), .2)])

    def mh(S, t):
        k = 1 - suave(t, ph + .2, ni)
        modo = "medo" if t < ni - .1 else "festa" if t > 82.0 else "olha"
        LUTA_(S, t, modo, k=k, frente=t < ni or t > 82.1, abriu=1)
        if t < 82.05:
            q = prende((t - ni) / 1.2)
            pe(S, bh, .6 + 2.2 * q, -.2, t, y=Y, **({n: v for n, v in corre(t, 9, .5).items() if n in ("frx", "fry", "flx", "fly")} if q else {}))
            u = t - ni - .05
            if u > 0:
                S.papel(.6 + .4 * u, Y + max(.0, 2.1 + 1.2 * u - 5 * u * u), .3, lambda c: (c.rotate(min(200 * u, 170)), coroa(c, 0, 0, 1, 0)), larg=.4, sobe=.4, desce=.4)
        pe(S, joh, -.6 if t < 82.05 else 0, .3, t, y=Y + (.45 * abs(sin((t - 82.2) * 6)) if t > 82.2 else 0))

    def conf(c, S, t):
        if t > 82.1:
            for i in range(90):
                u = (t - 82.1) * (.5 + .4 * acaso(i, 2)) + acaso(i, 5) * .25
                x, y = acaso(i) * W + 40 * sin(t * 4 + i), -80 + u * 1500 - 200 * acaso(i, 3)
                with em(c, x, y, 1.4, t * 200 + i * 40, 1, max(.2, abs(sin(t * 6 + i)))):
                    c.drawRect(skia.Rect.MakeLTRB(-9, -6, 9, 6), cheio(("FFD23F", "E8383F", "3EC1B8", "F4EFE6", "B86BE0")[i % 5]))
    cena(ph, mh, [(ph, dict(x=-3.2, y=1.2, z=7.6, ax=0, ay=1.9, az=-1.5, lente=48, rol=2)), (ni - .02, dict(x=-1.0, y=3.6, z=8.6, ax=0, ay=1.8, az=-1.5, lente=50)), (ni, dict(x=1.4, y=1.6, z=5.4, ax=.5, ay=2.0, az=0, lente=44, corta=1)), (82.05, dict(x=-.2, y=1.7, z=4.2, ax=-.2, ay=2.0, az=0, lente=44)),
                  (82.1, dict(x=1.4, y=1.0, z=4.4, ax=0, ay=2.2, az=0, lente=50, rol=-4, corta=1)), (83.2, dict(x=-.6, y=2.0, z=5.2, ax=0, ay=2.2, az=0, lente=52)), (84.5, dict(x=-1.8, y=5.4, z=8.4, ax=0, ay=1.8, az=-1, lente=54, rol=3))], LRACHA, conf, treme=[(82.2, 14)])
    som((ph + .1, "sopro", .5)), som((ni + .5, "metal", .5)), som((82.1, "multidao", .9)), som((82.2, "sino", .5))

    # 18. hoje: era blefe
    pi_, eq, tb = T("Hoje me perguntam"), T("É que o meu"), T("também já foi")
    joi = A(JO, [(0, {**SOLTO, "smile": .4, "md": "punho", "me": "punho"}), (pi_ + 1.0, dict(mrx=60, mry=40, md="aberta", brow=.5, cab=5), .25), (eq, dict(mrx=52, mry=-50, md="punho", gx=.4, cab=0), .25), (tb, dict(brow=.7, smile=.9), .2)])
    joi2 = A({**JO, "luva": None, "tmao": 1.0}, [(0, {**SOLTO, "mrx": 52, "mry": -50, "md": "aberta", "smile": .9, "brow": .7}), (tb + .35, dict(blink=.0, cab=-6), .2)])
    mae2 = A(MAE, [(0, {**SOLTO, "dir": -1, "smile": .8, "brow": .4})])

    def mi(S, t):
        PRACA(S, False)
        pe(S, joi if t < tb else joi2, 0, .3, t)
        pe(S, mae2, 1.7, -1.6, t)
        for i in range(4):
            pessoa(S, i + 80, -3.4 + i * 2.2, -5 - i, t, olha=0)
        u = t - tb
        if 0 < u < 1:
            S.papel(.35 + .8 * u, 1.7 + .9 * u - 3.4 * u * u, .5, lambda c: (c.rotate(300 * u), mao(c, 0, 0, 0, "punho", "F1ECE4", 1.3)), larg=.3, sobe=.3, desce=.3, sombra=False)
    cena(pi_, mi, [(pi_, dict(x=-1.3, y=1.5, z=3.4, ax=.1, ay=1.4, az=0, lente=40)), (eq - .02, dict(x=-.3, y=1.5, z=2.9, ax=.1, ay=1.42, az=0, lente=38)), (eq, dict(x=.8, y=1.6, z=2.0, ax=.12, ay=1.5, az=.3, lente=38, corta=1)), (89.2, dict(x=.4, y=1.6, z=1.6, ax=.12, ay=1.5, az=.3, lente=36))], TARDE, corte="flash")
    som((pi_, "brilho", .4)), som((tb, "pop", .6))

    # 19. sete anos, o mesmo pernilongo
    pj, me7 = T("Eu tinha sete"), T("Era o mesmo")
    hj = me7 - .12
    jok = A(JO7, [(0, {**GUARDA, "gy": -.6, "brow": -1}), (pj + .5, dict(mrx=2, mry=36, lean=-12), .25), (hj, {**SOCO, "mrx": 100, "mry": -60}, .1), (hj + .5, {**SOLTO, "aceso": 0, "brow": 1, "open": .5, "gy": -.5}, .2)])

    def qjo():
        m = quarto("A87C9C", "8A5A48")
        with m.em(-1.7, 0, -1.4):
            cama(m, colcha="E9C24A")
        return m

    def mj(S, t):
        S.malha(g("qjo", qjo))
        S.luz(.6, 2.6, .2, 4.5, "FFD08A", .5)
        pe(S, jok, -.4, 0, t, luz=(.3, 1.0, .8 if t < hj else 0))
        d = t - hj
        x, y = (.45 + .22 * sin(t * 4), 1.15 + .2 * sin(t * 6)) if d < 0 else (.45 + .9 * sai(d, 0, .3) - .75 * suave(d, .5, .9), 1.2 + .1 * sin(t * 5))
        esc = .34
        S.papel(x, y, .2, lambda c: mosca(c, 0, 0, esc, t, roxo=d > 0, dir_=-1), larg=.7, sobe=.6, desce=.5, sombra=False)
        if 0 <= d < .3:
            S.papel(.4, 1.25, .3, lambda c: estouro(c, 0, 0, t, hj, 170), larg=2, sobe=2, desce=2, sombra=False, acende=1, fig=False)
    cena(pj, mj, [(pj, dict(x=.8, y=1.1, z=3.3, ax=-.0, ay=.95, az=0, lente=42, rol=2)), (hj, dict(x=.3, y=.9, z=2.8, ax=.0, ay=1.0, az=0, lente=42)), (me7 + .3, dict(x=.4, y=.95, z=2.8, ax=.1, ay=1.05, az=0, lente=42, rol=-3)), (me7 + .35, dict(x=.55, y=1.15, z=1.55, ax=.48, ay=1.2, az=.2, lente=36, corta=1)), (92.8, dict(x=.6, y=1.2, z=1.25, ax=.5, ay=1.2, az=.2, lente=32))],
         {**QUARTO, "grade": (1.08, 1.0, .86)}, treme=[(hj, 24)], impacto=[(hj, "FFC23A", .08)], corte="flash",
         fx=lambda c, S, t: escreve(c, "7 ANOS", W / 2, 330, 120 * pulo(t, pj + .1, .2) + 1, "FFD23F", 18) if pj + .1 < t < me7 - .3 else None)
    som((pj, "mosca", .45)), som((hj - .1, "vento", .5)), som((hj, "soco", 1.0)), som((me7 + .4, "mosca", .6))

    # 20. e continua vivo
    pk, vv = T("E o desgraçado"), T("vivo")

    def mk(S, t):
        PRACA(S, False)
        y = 6.2 + .25 * sin(t * 2.4)
        S.papel(.25 * sin(t * 1.7), y, -6, lambda c: mosca(c, -20, 40, 1.7, t, coroa_=True, roxo=True), larg=2, sobe=1.6, desce=1.6, sombra=False, acende=.6)
    cena(pk, mk, [(pk, dict(x=-1.6, y=2.2, z=5.5, ax=0, ay=5.4, az=-6, lente=52, rol=3)), (vv, dict(x=0, y=4.2, z=.4, ax=0, ay=6.2, az=-6, lente=40)), (V.dur, dict(x=.5, y=5.0, z=-1.4, ax=.1, ay=6.3, az=-6, lente=36, rol=-3))], {**LRACHA, "lua": (0, 9.5, .3), "nuv": .3},
         lambda c, S, t: titulo(c, ["CONTINUA", "VIVO!"], W / 2, 1420, t, vv, 200, dura=2.4), corte="chicote")
    som((pk, "mosca", .7)), som((pk + 1.6, "mosca", .8)), som((vv, "sino", .5))
    return C
