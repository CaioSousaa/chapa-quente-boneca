"""Um soco so. Cidade de morro no fim de tarde; a lua racha na metade e continua rachada ate o fim."""
from filme import *

CLIMA = "bravo"
OURO = "FFD23F"


# ---------- elenco ----------
def brilho_punho(c, t, p):
    if p.get("aceso", 1) > 0:
        a = p.get("aceso", 1)
        halo(c, 0, 0, 120 + 14 * sin(t * 19), OURO, .75 * a)
        for i in range(5):
            g = t * 4 + i * 1.26
            c.drawLine(cos(g) * 44, sin(g) * 44, cos(g) * (62 + 14 * sin(t * 23 + i)), sin(g) * (62 + 14 * sin(t * 23 + i)), risco("FFF3B0", 7, a))


def cab_jo(c, F, p, t):
    b = 5 * sin(t * 5)
    for x, y, r in ((-70, -96, 46), (-96, -40, 44), (-30, -122, 48), (24, -112, 44), (-104 + b, 14, 36), (62, -84, 34)):
        c.drawCircle(x, y, r + 5, cheio(INK))
    for x, y, r in ((-70, -96, 46), (-96, -40, 44), (-30, -122, 48), (24, -112, 44), (-104 + b, 14, 36), (62, -84, 34)):
        c.drawCircle(x, y, r, cheio("3A1D3A"))
        c.drawPath(curva([(x - r * .5, y - r * .1), (x - r * .2, y - r * .55), (x + r * .3, y - r * .5)], False), risco("7A4470", 7))
    rosto(c, F, p, t)
    c.save()
    c.clipPath(curva([(0, -88), (63, -62), (88, 0), (70, 58), (18, 86), (-44, 79), (-84, 26), (-81, -40), (-44, -76)]), skia.ClipOp.kIntersect, True)
    c.drawPath(poli([(-120, -74), (120, -62), (120, -40), (-120, -46)]), cheio("E8383F"))
    c.drawPath(poli([(-120, -74), (120, -62), (120, -40), (-120, -46)]), risco(INK, 6))
    c.restore()
    for k in (0, 1):  # ponta da faixa ao vento
        c.drawPath(curva([(-84, -58), (-130, -50 + 12 * sin(t * 8 + k)), (-176, -60 + k * 30 + 20 * sin(t * 8 + 1 + k))], False), risco(INK, 26))
        c.drawPath(curva([(-84, -58), (-130, -50 + 12 * sin(t * 8 + k)), (-176, -60 + k * 30 + 20 * sin(t * 8 + 1 + k))], False), risco("E8383F", 13))


def peito_jo(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(-90, -34, 90, 30), cheio("F2B544"))
    c.drawRect(skia.Rect.MakeLTRB(-90, -40, 90, -28), cheio(INK))


JO = dict(pele="9A5B3A", pele2="6E3A2C", roupa="1FA3A0", roupa2="13696F", manga=None, calca="F2B544", calca2="B97A22", sapato="E8383F", cabeca=cab_jo, rosa="D9583F", luva="F4EFE6", luva2="BDB2C4", peito=peito_jo, wbraco=30, iris="5A2E1A")


def cab_calva(cabelo=None, bigode=None, barba=None, extra=None):
    def f(c, F, p, t):
        rosto(c, F, p, t)
        fx = 20 + p["gx"] * 5
        if barba:
            forma(c, curva([(-70, 30, 1), (-20, 40), (fx - 30, 34), (fx + 34, 34), (84, 16, 1), (74, 74), (20, 108), (-44, 92)]), barba, 8)
            boca(c, F, p, fx, 52)
        if cabelo:
            forma(c, curva([(-90, 0, 1), (-94, -56), (-40, -100), (30, -100), (84, -52, 1), (20, -62), (-50, -46), (-70, 0, 1)]), cabelo, 8)
        if bigode:
            for s in (-1, 1):
                forma(c, curva([(fx + 4, 26, 1), (fx + s * 34, 24), (fx + s * 66, 34 - 10 * p["open"]), (fx + s * 84, 12, 1), (fx + s * 60, 50), (fx + s * 20, 48)]), bigode, 7)
        if extra:
            extra(c, F, p, t)
    return f


def coroa(c, x=0, y=-84, s=1.0, ang=-6):
    with em(c, x, y, s, ang):
        forma(c, poli([(-62, 10), (-74, -58), (-38, -26), (0, -78), (38, -26), (74, -58), (62, 10)]), OURO, 8, "E08E1E")
        for i in (-1, 0, 1):
            c.drawCircle(i * 34, -8, 8, cheio("E8383F"))


def capa_barao(c, t, p):
    b = 16 * sin(t * 3)
    forma(c, curva([(-50, -6, 1), (50, -6, 1), (120, 130), (150 + b, 330, 1), (0, 300), (-190 + b, 330, 1), (-130, 130)]), "A3203C", 8, "6B1230", (-40, 0))


def peito_barao(c, t, p):
    c.drawRect(skia.Rect.MakeLTRB(-12, -200, 12, 40), cheio("F4EFE6"))
    for i in range(3):
        c.drawCircle(0, -100 + i * 40, 8, cheio(OURO))
    c.drawRect(skia.Rect.MakeLTRB(-120, -20, 120, 2), cheio(OURO))


def luvona(c, t, p):
    """A manopla de ouro onde o Barao diz que guarda o soco."""
    with em(c, -6, 0):
        forma(c, caixa(-46, -40, 4, 40, 12), "E08E1E", 8)
        forma(c, curva([(-6, -44), (40, -44), (60, -10), (54, 36), (10, 46), (-10, 40)]), OURO, 8, "E08E1E")
        for i in range(3):
            c.drawLine(28, -20 + i * 22, 58, -18 + i * 20, risco(INK, 6))
        c.drawCircle(-22, 0, 12, cheio("E8383F"))
        c.drawCircle(-22, 0, 12, risco(INK, 5))


BARAO = dict(pele="E9B48E", pele2="B9775F", roupa="4B2F7A", roupa2="2E1B52", calca="2E1B52", sapato="1B1026", barriga=1, largo=1.15, alto=1.06, cabeca=cab_calva("8A8590", "8A8590", extra=lambda c, F, p, t: coroa(c) if not p.get("sem_coroa") else None),
             atras=capa_barao, peito=peito_barao, mao_dir=luvona, pelo="8A8590", rosa="D9583F", mao=22, wbraco=42, sobr=15)
BARAO_JOVEM = {**BARAO, "cabeca": cab_calva("3A2030", "3A2030"), "pelo": "3A2030", "atras": None, "mao_dir": brilho_punho, "roupa": "6C8F4E", "roupa2": "46612F", "peito": None, "barriga": 0, "largo": 1.0, "mao": 25, "wbraco": 34}
regata = lambda h: (lambda c, t, p: c.drawPath(curva([(-40, -150), (0, -96), (40, -150)], False), risco(h, 12)))
TOURO = dict(pele="C9805A", pele2="8E4C3A", roupa="D9502E", roupa2="962E22", manga=None, calca="3B2B52", sapato="1B1026", largo=1.75, alto=1.22, wbraco=56, wperna=52, mao=40, cabeca=cab_calva(None, None, "4A2A20"), mao_dir=brilho_punho, sobr=17, peito=regata("F4EFE6"))
VARA = dict(pele="8F6BB0", pele2="5E4285", roupa="2FA06A", roupa2="1B6A4A", calca="22304F", sapato="E8383F", largo=.8, alto=1.42, wbraco=26, wperna=30, cabeca=cab_calva("F2B544", "F2B544"), mao_dir=brilho_punho, pelo="F2B544", perna=1.1, braco=1.15)
BOLA = dict(pele="F0C09A", pele2="C98A6A", roupa="3E7FC4", roupa2="27548A", calca="5A3A2A", sapato="1B1026", largo=1.2, barriga=1, alto=.74, cabeca=cab_calva("7A3A1E"), mao_dir=brilho_punho, rosa="E0566A", raio=80)


def cab_padeiro(c, F, p, t):
    cab_calva(None, "3A2030")(c, F, p, t)
    with em(c, -10, -78, 1, -8):
        forma(c, curva([(-64, 14, 1), (-84, -40), (-40, -84), (0, -70), (40, -90), (86, -42), (62, 14, 1)]), "FFFFFF", 8, "CFC6DC")


PADEIRO = dict(pele="D99A70", pele2="A5664C", roupa="8FC1E0", roupa2="5C8FB8", calca="8FC1E0", calca2="5C8FB8", sapato="F4EFE6", cabeca=cab_padeiro, mao_dir=brilho_punho, barriga=1)
TIO = dict(pele="A0623E", pele2="74402E", roupa="F6D22E", roupa2="C79A18", manga=None, calca="2D5BB5", sapato="1B1026", cabeca=cab_calva("2A1A22", None, "2A1A22"), mao_dir=brilho_punho)


def cartao(c, t, p):
    with em(c, 26, 0, 1, 90):
        forma(c, caixa(-24, -86, 24, -14, 4), "E8383F", 7)


JUIZ = dict(pele="E9B48E", pele2="B9775F", roupa="26222E", roupa2="14101C", calca="26222E", sapato="1B1026", cabeca=cab_calva("5A3420"), mao_dir=cartao)


def cab_mae(c, F, p, t):
    forma(c, oval(-34, -92, 44, 40), "4A3048", 8)
    rosto(c, F, p, t)
    forma(c, curva([(-90, 10, 1), (-94, -56), (-40, -100), (30, -100), (88, -40, 1), (30, -58), (-40, -40), (-66, 14, 1)]), "4A3048", 8)
    c.drawPath(curva([(-60, -60), (-20, -80), (30, -80)], False), risco("9A8AA0", 8))


def sacola(c, t, p):
    with em(c, 0, 0, 1, -90):
        pass
    c.save()
    c.rotate(-90 + 4 * sin(t * 3))
    c.drawPath(curva([(-22, 60), (0, 0), (22, 60)], False), risco(INK, 9))
    forma(c, poli([(-46, 58), (46, 58), (54, 158), (-54, 158)]), "C9925A", 8, "93623A")
    for i, h in enumerate(("4C9A5A", "E8383F", "F2B544")):
        forma(c, oval(-28 + i * 28, 52, 20, 24), h, 7)
    c.restore()


MAE = dict(pele="8A4E34", pele2="5F3228", roupa="E0708A", roupa2="A8455F", manga=None, calca="8A4E34", saia="E0708A", sapato="F4EFE6", cabeca=cab_mae, mao_esq=sacola, rosa="D9583F", alto=.94)
JO7 = {**JO, "alto": .72, "raio": 84, "mao_dir": brilho_punho, "luva": None, "luva2": None}


def mosquito(c, x, y, s, t, coroa_=False, olho_roxo=False, ang=0):
    with em(c, x, y, s, ang + 6 * sin(t * 5)):
        for k in (-1, 1):  # asas
            with em(c, -10, -34, 1, -50 + k * 24 + 26 * sin(t * 90 + k)):
                forma(c, oval(0, -86, 26, 84), "DDEBFA", 6)
        for i in range(3):
            c.drawPath(curva([(-10 + i * 22, 30), (-30 + i * 34, 84), (-14 + i * 34, 140 + 6 * sin(t * 9 + i))], False), risco(INK, 8))
        forma(c, curva([(-150, 34, 1), (-90, -18), (-10, -26), (40, 0), (20, 40), (-60, 48)]), "7A6A8F", 8, "4E4164")
        for i in range(4):
            c.drawLine(-110 + i * 30, -4 - i * 3, -104 + i * 30, 42, risco(INK, 7))
        forma(c, oval(62, -8, 50, 46), "8E7DA5", 8, "5E5075")
        c.drawLine(96, 14, 190, 66, risco(INK, 12))
        c.drawLine(96, 14, 186, 64, risco("B7A9C9", 4))
        for q, (a, b) in enumerate(((48, -20), (86, -22))):
            if olho_roxo and q == 0:
                c.drawCircle(a, b, 30, cheio("5A2E7A"))
            c.drawCircle(a, b, 21, cheio("FFFFFF"))
            c.drawCircle(a, b, 21, risco(INK, 6))
            c.drawCircle(a + 6, b + 2, 9, cheio(INK))
            c.drawPath(poli([(a - 26, b - 26), (a + 26, b - 26), (a + 26, b - 6 + (6 if q else -2)), (a - 26, b - 8)]), cheio("8E7DA5"))
            c.drawLine(a - 22, b - 8, a + 22, b - 4, risco(INK, 6))
        c.drawPath(curva([(58, 22), (76, 30), (92, 18)], False), risco(INK, 6))
        if coroa_:
            coroa(c, 60, -46, .66, -8)


# ---------- lugares ----------
CEU = ("1E1548", "5B2C7E", "D0567A", "FFB066")
PAR = ("F2A65A", "4FA5A0", "E0708A", "F6D98A", "7E6BC0", "5FA0D0")
TEL = ("A8452E", "7A2E3A", "C9623A")


def cidade(T, lua_=0.0, rio=0.0, noite=0.0, xl=250, yl=-1500):
    T.ceu([mistura(k, "0E0A2C", noite * .8) for k in CEU], [0, .4, .8, 1])
    if noite > .3:
        with T.plano(5200) as c:
            estrelas(c, 90, -5000, 5000, -5600, -900, t=T.t)
    with T.plano(4200) as c:
        lua(c, xl, yl, 620, partida=lua_, brilho=.3)
    for i, z in enumerate((3000, 2000)):  # morros com casinhas
        with T.plano(z) as c:
            h = mistura(("4A2A72", "3A2162")[i], "0E0A2C", noite * .5)
            c.drawPath(curva([(-6000, 400, 1), (-4200, -500 - i * 90), (-2400, -1150 + i * 300), (-800, -620), (900, -1250 + i * 420), (2700, -560), (4600, -900), (6000, 400, 1)]), cheio(h))
            for k in range(110):
                x, y = -4200 + acaso(k, i) * 8400, -560 + 620 * acaso(k, i + 4)
                c.drawRect(skia.Rect.MakeXYWH(x, y, 62, 50), cheio(mistura(h, PAR[k % 6], .34)))
                if k % 2:
                    c.drawRect(skia.Rect.MakeXYWH(x + 18, y + 12, 18, 20), cheio("FFD98A"))
    T.chao(mistura("7A3F78", "1B1240", noite), mistura("35204F", "120C2A", noite), "1B1026", a=.3)
    m = mistura("FFE2D8", "7C74C8", noite)
    rua(T, 900, PAR, TEL, n=15, x0=-2300, passo=330, sem=3, mult=m)
    if rio > 0:
        with T.lente() as c:
            w = 330 * rio
            q = [T.ponto(-w * .8, 0, 3000), T.ponto(w * .8, 0, 3000), T.ponto(w, 0, -300), T.ponto(-w, 0, -300)]
            c.drawPath(poli(q), cheio("2E9BD0"))
            c.drawPath(poli(q), risco(INK, 9))
            for i in range(26):
                z = (2900 - ((T.t * 900 + i * 123) % 3100))
                x = (acaso(i) - .5) * 1.5 * w
                c.drawLine(*T.ponto(x, 0, z), *T.ponto(x, 0, z - 90), risco("DFF4FF", 7 * max(.3, T.esc(z))))


def ringue(T, frente=False, povo=0.0, abaixa=0.0, braco=0.0):
    if T.impacto:
        return
    if not frente:
        multidao(T, 620, -40, 20, 150, 1, povo, abaixa, "E8C8E0", 2, braco)
        with T.plano(430) as c:
            c.drawRect(skia.Rect.MakeLTRB(-1000, 0, 1000, 170), cheio("3B1F5E"))
        piso(T, -900, 900, -330, 430, "EADFC8")
        piso(T, -780, 780, -240, 360, "DCCBB0", borda=0)
        with T.lente() as c:
            p = T.ponto(0, 0, 60)
            c.save()
            c.translate(*p)
            c.scale(1, .3 * T.cam["zoom"] ** .2)
            c.drawCircle(0, 0, 230 * T.esc(60), risco("C9605A", 22 * T.esc(60)))
            c.restore()
        with T.plano(430) as c:
            for j, h in enumerate(("E8383F", "F4EFE6", "3E7FC4")):
                y = -110 - j * 90
                c.drawLine(-900, y, 900, y, risco(INK, 26))
                c.drawLine(-900, y, 900, y, risco(h, 13))
            for x in (-900, 900):
                forma(c, caixa(x - 26, -360, x + 26, 20, 8), "F2B544", 9, "B97A22")
    else:
        with T.plano(-330) as c:
            for j, h in enumerate(("E8383F", "F4EFE6", "3E7FC4")):
                y = -10 - j * 0
            c.drawRect(skia.Rect.MakeLTRB(-1400, 0, 1400, 900), cheio("3B1F5E"))
            c.drawRect(skia.Rect.MakeLTRB(-1400, 0, 1400, 26), cheio("F2B544"))
            c.drawLine(-1400, 28, 1400, 28, risco(INK, 9))


def cenas(V):
    S, X, N = V.T, V.F, []
    b = V.boca
    A = lambda F, ch, **k: Ator(F, ch, **k)
    p1, p2, p3, p4, p5, p6, p7, p8 = V.pausas

    # 1 gancho: um soco contra o morro
    ts = 1.0
    z = A(TIO, [(0, dict(x=-190, lean=-16, mrx=-110, mry=20, mlx=70, mly=20, frx=70, flx=-80, brow=-1, open=.3, gx=.6), .1), (ts - .06, dict(x=-60, lean=26, mrx=150, mry=-10, mlx=-90, mly=50, frx=110, flx=-120, open=1), .09), (ts + .9, dict(lean=6, mrx=120, open=.2, brow=.6), .3)])

    def f1(T):
        k = sai(T.t, ts, ts + .5)
        T.ceu(CEU, [0, .4, .8, 1])
        with T.plano(4200) as c:
            lua(c, -900, -1700, 520)
        with T.plano(1300) as c:
            for s in ((-1, 1) if k > 0 else (0,)):
                with em(c, s * 900 * k, 260 * k, 1, s * 26 * k):
                    q = curva([(-1700, 300, 1), (-900, -760), (-180, -1500), (260, -1560), (900, -820), (1800, 300, 1)])
                    if s:
                        c.clipPath(poli([(0, -2200), (-60, -1200), (70, -900), (-70, -500), (40, 400), (s * 3000, 400), (s * 3000, -2200)]), skia.ClipOp.kIntersect, True)
                    forma(c, q, "6B3F92", 12, "472A6E", (-120, -40))
                    for i in range(120):
                        x = -1150 + acaso(i) * 2350
                        y = -40 - 1180 * acaso(i, 2) * max(0, 1 - abs(x - 50) / 1250) ** .8
                        forma(c, caixa(x, y, x + 96, y + 78), PAR[i % 6], 6)
                        if i % 2:
                            c.drawRect(skia.Rect.MakeXYWH(x + 30, y + 22, 30, 30), cheio("FFD98A"))
        T.chao("7A3F78", "35204F", INK, a=.3)

    def g1(T):
        with T.plano() as c:
            z(c, T.t, aceso=1 if T.t < ts + .1 else 0)

    def x1(T):
        with T.plano(-20) as c:
            rastro(c, 0, -230, 330, 190, 190 + 190 * sai(T.t, ts - .1, ts + .02), "FFFFFF", OURO, 90, 1 - suave(T.t, ts + .04, ts + .22))
            estouro(c, 170, -270, T.t, ts, 330)
        with T.plano(900) as c:
            onda(c, 0, -400, T.t, ts, 2600, "FFF6D8", .7, .9, 70)
            for i in range(4):
                fumaca(c, -700 + i * 450, -100, T.t, ts + .05 + i * .05, 9, 230, dura=2.4, sem=i, h="E9B7B0", h2="B2708C")
            cacos(c, 0, -500, T.t, ts, 26, "8F5AA8", "5B3580", 90, 2300, 1.9, chao=100)
        titulo(T.c, ["UM SOCO", "SÓ!"], 540, 1270, T.t, S("soco so") - .02, 230, dura=1.0)
    N.append(Cena(0, f1, g1, [(0, dict(x=-120, y=-290, zoom=1.5, rol=-7, hor=250)), (ts, dict(x=20, y=-300, zoom=1.28, rol=2, hor=230)), (ts + .5, dict(x=40, y=-330, zoom=.86, rol=4, hor=260)), (3.3, dict(x=60, y=-320, zoom=.95, rol=-2, hor=240))], x1, [(ts, 60), (ts + .3, 34)], [(ts - .02, OURO, .1)]))

    # 2 olha a mao
    t2, tu, tac = S("Mas e um"), S("Usou"), S("acabou")
    z2 = A(TIO, [(t2, dict(x=0, mrx=60, mry=-46, cab=6, gx=.7, gy=.3, brow=.8, open=.2, smile=.4)), (S("Derruba"), dict(open=.8, smile=1, mry=-90, brow=1)), (tu, dict(open=0, smile=-.2, mry=-40, brow=.4, gy=.4)), (tac + .3, dict(smile=-1, brow=1, cab=14, open=.15))])

    def f2(T):
        f1(T)

    def g2(T):
        with T.plano() as c:
            z2(c, T.t, aceso=1 - suave(T.t, tu, tac + .1) if T.t > tu else 1)
            P = z2.pose(T.t)
            fumaca(c, 110, -330, T.t, tac + .1, 6, 26, dura=1.2)
    N.append(Cena(t2, f2, g2, [(t2, dict(x=10, y=-310, zoom=1.7, rol=4, hor=130)), (S("Derruba"), dict(x=30, y=-330, zoom=1.35, rol=-3, hor=160)), (tu, dict(x=60, y=-330, zoom=2.0, rol=2, hor=60)), (tac + .6, dict(x=70, y=-340, zoom=2.7, rol=-3, hor=30))]))

    # 3 padeiro
    t3, td = S("O padeiro"), S("despertador") + .12
    pa = A(PADEIRO, [(t3, dict(x=-120, y=20, lean=0, brow=-.2, blink=1, mrx=40, mry=70, frx=70, fry=60, flx=30, fly=60)), (td - .75, dict(blink=0, brow=-1, lean=-20, mrx=-90, mry=-60, open=.6)), (td - .05, dict(lean=34, mrx=140, mry=20, open=1), .08)])

    def quarto(T):
        T.ceu(("4A3A7A", "7A5AA0"))
        with T.plano(500) as c:
            c.drawRect(skia.Rect.MakeLTRB(-1600, -1500, 1600, 40), cheio("5B4A96"))
            for i in range(-8, 9):
                c.drawRect(skia.Rect.MakeLTRB(i * 200, -1500, i * 200 + 90, 40), cheio("52428A"))
            forma(c, caixa(-420, -1000, 60, -430), "FFB066", 14)
            c.drawCircle(-170, -640, 90, cheio("FFF0C8"))
            c.drawLine(-180, -1000, -180, -430, risco(INK, 12))
        T.chao("4A3560", "2E2044", INK, a=.4)

    def g3(T):
        with T.plano(60) as c:
            forma(c, caixa(-420, -150, 120, 30, 20), "E8383F", 9, "A3203C")
            forma(c, caixa(-440, -330, -390, 60, 14), "7A4A30", 9)
        with T.plano() as c:
            pa(c, T.t, aceso=1)
            forma(c, caixa(-330, -120, 110, 40, 26), "F4EFE6", 9, "C9BEDD")
            forma(c, caixa(190, -160, 340, 30, 6), "7A4A30", 9, "4F2D22")
            with em(c, 265, -215, 1 + .05 * sin(T.t * 50), 9 * sin(T.t * 60)):
                for s in (-1, 1):
                    forma(c, oval(s * 34, -48, 22, 18), OURO, 7)
                forma(c, oval(0, 0, 54), "4FA5A0", 9, "2F6F74")
                forma(c, oval(0, 0, 38), "FFFFFF", 6)
                c.drawLine(0, 0, 0, -26, risco(INK, 7))
                c.drawLine(0, 0, 18, 8, risco(INK, 7))
        if T.t < td:
            with T.plano() as c:
                escreve(c, "TRIIIM!", 270, -330 + 8 * sin(T.t * 50), 90, OURO, 22)

    def x3(T):
        with T.plano(-20) as c:
            estouro(c, 250, -220, T.t, td, 360)
    N.append(Cena(t3, quarto, g3, [(t3, dict(x=100, y=-250, zoom=1.15, rol=3, hor=150)), (td, dict(x=60, y=-250, zoom=1.45, rol=-6, hor=130))], x3, [(td, 60)], [(td, "E8383F", .16)]))

    # 4 sobrou a cama
    t4 = td + .2
    pb = A(PADEIRO, [(t4, dict(x=-60, y=20, frx=60, fry=60, flx=20, fly=60, open=.15, brow=1, olho=1.25, mrx=90, mry=20, gx=0)), (S("acharam"), dict(gx=-1, cab=-8)), (S("a casa"), dict(gx=1, cab=8))])

    def f4(T):
        T.ceu(("5FA0D0", "A8D4E8", "FFE9B8"))
        with T.plano(3000) as c:
            c.drawPath(curva([(-6000, 300, 1), (-3000, -300), (0, -80), (3000, -380), (6000, 300, 1)]), cheio("D9A066"))
        T.chao("E8B878", "C98A50", None)
        with T.lente() as c:
            for r, h in ((1500, "A86A3C"), (1250, "7E4A2E")):
                q = [T.ponto(cos(i * pi / 24) * r * .8, 0, 260 + sin(i * pi / 24) * r * .62) for i in range(48)]
                c.drawPath(poli(q), cheio(h))
                c.drawPath(poli(q), risco(INK, 8))

    def g4(T):
        with T.plano(240) as c:
            with em(c, 420, 0, 1, 5):
                forma(c, caixa(-90, -380, 90, 0, 6), "4FA5A0", 10, "2F6F74")
                c.drawCircle(56, -180, 13, cheio(OURO))
        with T.plano() as c:
            forma(c, caixa(-300, -150, 200, 10, 20), "E8383F", 9, "A3203C")
            pb(c, T.t, aceso=0)
            forma(c, caixa(-250, -120, 190, 50, 26), "F4EFE6", 9, "C9BEDD")
        with T.plano(-60) as c:
            for i in range(4):
                fumaca(c, -500 + i * 330, 0, T.t, t4 - .2 + i * .1, 7, 90, dura=2.4, sem=i + 3, h="F2DDB8", h2="C9A878")
    N.append(Cena(t4, f4, g4, [(t4, dict(x=-20, y=-260, zoom=1.9, rol=-3, hor=60)), (S("Nunca mais") + .6, dict(x=40, y=-420, zoom=.72, rol=2, hor=20)), (S("Meu tio"), dict(x=60, y=-520, zoom=.5, rol=4, hor=-60))]))

    # 5 tio e juiz
    t5, tj = S("Meu tio"), S("juiz de") + .1
    ti = A(TIO, [(t5, dict(x=-190, brow=-1, open=.8, mrx=-60, mry=0, lean=-8, gx=.6)), (tj - .3, dict(lean=-24, mrx=-110, mry=30)), (tj - .05, dict(x=-60, lean=24, mrx=120, mry=-130, mlx=-70, frx=80, flx=-110, open=1), .08)])
    ju = A(JUIZ, [(t5, dict(x=130, dir=-1, mrx=30, mry=-130, brow=-.6, open=.5)), (tj, dict(y=-2600, x=700, rot=-900, open=1, olho=1.4, brow=1), .5)])

    def f5(T):
        T.ceu(("5FA0D0", "BFE4F0"))
        with T.plano(1500) as c:
            c.drawRect(skia.Rect.MakeLTRB(-4000, -900, 4000, 40), cheio("6C5BB5"))
        for k in range(3):
            multidao(T, 1400 - k * 130, -560 + k * 200, 26, 150, 1, .8, 0, "D8D0F0", k)
        T.chao("7CC068", "4C9A5A", None)
        for i in range(-4, 5):
            piso(T, i * 420, i * 420 + 210, -400, 900, "6DB45C", borda=0)
        piso(T, -3000, 3000, 380, 410, "FFFFFF", borda=0)

    def g5(T):
        with T.plano() as c:
            ju(c, T.t)
            ti(c, T.t, aceso=1 if T.t < tj + .1 else 0)

    def x5(T):
        with T.plano(-20) as c:
            estouro(c, 100, -420, T.t, tj, 330)
            u = prende((T.t - tj) / .5)
            if 0 < u < 1:
                c.drawLine(140, -420, 140 + 560 * u, -420 - 2300 * u, risco("FFFFFF", 60 * (1 - u), .8))
        titulo(T.c, ["PÁ!"], 560, 1280, T.t, tj, 280, dura=.6)
    N.append(Cena(t5, f5, g5, [(t5, dict(x=-30, y=-280, zoom=1.35, rol=-3, hor=200)), (tj, dict(x=20, y=-300, zoom=1.55, rol=4, hor=180)), (tj + .7, dict(x=40, y=-620, zoom=.95, rol=-6, hor=330))], x5, [(tj, 55)], [(tj, "2FA06A", .1)], "chicote", 1))

    # 6 em orbita
    t6 = S("O juiz ainda")

    def f6(T):
        T.c.clear(cor("0E0A2C"))
        with T.plano(2000) as c:
            estrelas(c, 160, -2600, 2600, -3400, 2600, t=T.t)
        with T.plano(600) as c:
            halo(c, 0, 900, 1500, "5FC0FF", .5)
            c.drawCircle(0, 900, 950, cheio("2E7FC4"))
            c.save()
            c.clipPath(oval(0, 900, 950), skia.ClipOp.kIntersect, True)
            for i in range(6):
                x = -900 + (i * 420 + T.t * 90) % 2300
                c.drawPath(curva([(x - 200, 300 + i * 90), (x, 180 + i * 80), (x + 210, 330 + i * 90), (x + 120, 560 + i * 90), (x - 90, 520 + i * 90)]), cheio("4CA868"))
            c.restore()
            c.drawCircle(0, 900, 950, risco(INK, 12))

    def g6(T):
        g = (T.t - t6) * .7 - 2.2
        with T.plano() as c:
            with em(c, 520 * cos(g) + 60, -420 + 210 * sin(g) + 40 * sin(T.t * 2), 1.1, T.t * 70):
                boneco(c, JUIZ, {**P0, "y": 230, "mrx": 40, "mry": -110, "mlx": -90, "mly": 10, "frx": 60, "fry": -50, "flx": -60, "fly": -20, "open": .7, "brow": 1, "olho": 1.3}, T.t)
        with T.plano() as c:
            for i in range(3):
                escreve(c, "PRIII", 520 * cos(g) + 60 + 130, -640 + 210 * sin(g) - i * 0, 60, "FFFFFF", 16)
    N.append(Cena(t6, f6, g6, [(t6, dict(x=-60, y=-380, zoom=1.25, rol=-14)), (t6 + 2, dict(x=60, y=-300, zoom=.85, rol=8))]))

    # 7 o Barao
    t7, tg = S("Por isso quem"), S("ainda esta guardado")
    ba = A(BARAO, [(t7, dict(x=0, y=-120, frx=90, fry=70, flx=20, fly=70, mrx=110, mry=40, mlx=-60, mly=60, brow=-.5, smile=.5, cab=-4, gx=-.2)), (S("Sessenta"), dict(gx=.6, smile=.8)), (tg, dict(mrx=120, mry=-60, gx=.8, gy=-.2, smile=1, open=.2))])

    def f7(T):
        cidade(T, noite=.25, xl=-300, yl=-1700)
        with T.plano(200) as c:
            for s in (-1, 1):
                forma(c, caixa(s * 560 - 70, -1300, s * 560 + 70, 40), "8E3B5E", 10, "5B2446", (-40, 0))
                with em(c, s * 380, -1150, 1, 0):
                    q = curva([(-90, 0, 1), (90, 0, 1), (100 + 14 * sin(T.t * 3), 420), (0, 520), (-100 + 14 * sin(T.t * 3), 420)])
                    forma(c, q, "E8383F", 9, "A3203C", (-40, 0))
                    with em(c, 0, 220, 1.1):
                        coroa(c, 0, 30, 1, 0)
        piso(T, -420, 420, -300, 260, "A3203C")

    def g7(T):
        with T.plano(70) as c:
            forma(c, curva([(-190, 10, 1), (-200, -560), (-130, -760), (0, -690), (130, -760), (200, -560), (190, 10, 1)]), OURO, 10, "C97A1E", (-50, 0))
            forma(c, caixa(-140, -600, 140, 0, 40), "A3203C", 9, "6B1230")
        with T.plano() as c:
            forma(c, caixa(-190, -120, 190, 10, 18), OURO, 10, "C97A1E")
            ba(c, T.t)
            if T.t > tg - .2:
                P = suave(T.t, tg - .2, tg + .2)
                halo(c, 170, -420, 260 + 20 * sin(T.t * 12), OURO, .6 * P)
    N.append(Cena(t7, f7, g7, [(t7, dict(x=0, y=-60, zoom=1.0, rol=-5, hor=360)), (S("Barao Sessenta"), dict(x=0, y=-430, zoom=1.25, rol=2, hor=60)), (tg, dict(x=110, y=-440, zoom=2.0, rol=-3, hor=20)), (tg + .9, dict(x=140, y=-440, zoom=2.5, rol=-6, hor=0))], corte="chicote", lado=-1))

    # 8 levanta a mao, todos pagam
    t8, tm, tp = S("Ele levanta a"), S("mao e todo"), S("paga")
    bb = A(BARAO, [(t8, dict(x=0, y=-190, mrx=60, mry=60, brow=-1, smile=.3)), (tm - .05, dict(mrx=40, mry=-150, open=.7, smile=.6), .12)])

    def f8(T):
        cidade(T, noite=.25, xl=100, yl=-1900)
        with T.plano(120) as c:
            forma(c, caixa(-330, -190, 330, 20), "8E3B5E", 10, "5B2446", (-60, 0))
            c.drawRect(skia.Rect.MakeLTRB(-330, -190, 330, -160), cheio(OURO))

    def g8(T):
        with T.plano(60) as c:
            bb(c, T.t)
            halo(c, 90, -640, 340, OURO, .5 * suave(T.t, tm, tm + .15))
        k = pulo(T.t, tm + .2, .3)
        with T.plano(-250) as c:
            for i in range(7):
                x = -480 + i * 160
                y = 120 - 270 * k * (1 + .12 * sin(T.t * 8 + i * 2)) + 40 * (i % 2)
                pele, rp = GENTE[i % 6]
                c.drawLine(x, 400, x, y, risco(INK, 74))
                c.drawLine(x, 400, x, y, risco(rp, 58))
                forma(c, oval(x, y, 38), pele, 8)
                with em(c, x, y - 40, 1, -14 + 9 * i % 30):
                    forma(c, caixa(-58, -38, 58, 30, 6), "7CC068", 8, "4C9A5A")
                    c.drawCircle(0, -4, 17, risco("2F6F44", 7))
    N.append(Cena(t8, f8, g8, [(t8, dict(x=0, y=-420, zoom=1.5, rol=3, hor=60)), (tm, dict(x=20, y=-460, zoom=1.2, rol=-3, hor=80)), (tp + .5, dict(x=0, y=-360, zoom=.95, rol=2, hor=60))], None, [(tm, 26)]))

    # 9 a mae
    t9, tmae = S("So que ontem"), S("minha mae")
    ma = A(MAE, [(t9, dict(x=40, dir=-1, brow=.6, gx=.4, smile=.2)), (S("levantou a mao pra"), dict(brow=1, open=.4, olho=1.25, lean=-12, mrx=40, mry=-60, gy=-.6, smile=-.5))])

    def g9(T):
        with T.plano() as c:
            ma(c, T.t)
        k = suave(T.t, t9 + .5, t9 + 1.1)
        with T.plano(-120) as c:  # a sombra e a manopla por cima dela
            c.drawRect(skia.Rect.MakeLTRB(-1200, -1600, 1200, 600), cheio("1B1026", .35 * k))
            with em(c, -190, -900 + 330 * k, 2.6, 62 + 6 * sin(T.t * 30)):
                c.drawLine(-260, 0, -30, 0, risco(INK, 74))
                c.drawLine(-260, 0, -30, 0, risco("4B2F7A", 58))
                luvona(c, T.t, {})
    N.append(Cena(t9, lambda T: cidade(T, noite=.35, xl=700), g9, [(t9, dict(x=60, y=-260, zoom=1.2, rol=-2, hor=200)), (tmae, dict(x=20, y=-330, zoom=1.75, rol=5, hor=130))], None, [(tmae, 14)], corte="chicote", lado=1))

    # 10 olhos da Jo
    t10 = S("Entao eu")
    jo0 = A(JO, [(t10, dict(brow=-.3, gx=.3)), (t10 + .2, dict(brow=-1, gx=.5, lean=6), .12)])

    def f10(T):
        T.c.clear(cor("E8383F"))
        riscos(T.c, T.t, h="FF8A5C", a=.8, r0=500, w=30)

    def g10(T):
        with T.plano() as c:
            jo0(c, T.t)
    N.append(Cena(t10, f10, g10, [(t10, dict(x=14, y=-385, zoom=3.6, rol=-6)), (t10 + .7, dict(x=20, y=-388, zoom=4.4, rol=2))]))

    # 11 entra no ringue
    t11, tjo = S("eu subi"), S("Jo")
    tl = t11 + .55
    jo1 = A(JO, [(t11 - .1, dict(x=-560, y=-420, lean=10, frx=60, fry=-60, flx=-50, fly=-30, mrx=-60, mry=-60, mlx=60, mly=-40, brow=-1), .01), (t11, dict(x=0, y=0, rot=360), .55), (tl, dict(hip=60, lean=30, mrx=60, mry=90, frx=80, fry=0, flx=-90, fly=0), .08), (tl + .3, dict(hip=0, lean=0, mrx=70, mry=-10, mlx=50, mly=0, frx=60, flx=-50), .25)])

    def g11(T):
        ringue(T, povo=.6)
        with T.plano() as c:
            jo1(c, T.t)
            fumaca(c, -40, 0, T.t, tl, 7, 40, dura=.8, sobe=20)
        ringue(T, True)

    def x11(T):
        titulo(T.c, ["JÔ"], 540, 1390, T.t, tjo, 330, "FFFFFF", dura=1.2)
    NO = .55
    cid = lambda T: cidade(T, noite=NO)
    N.append(Cena(t11, cid, g11, [(t11, dict(x=-120, y=-420, zoom=.75, rol=-7, hor=240)), (tl, dict(x=0, y=-280, zoom=1.0, rol=3, hor=240)), (tjo, dict(x=20, y=-320, zoom=1.75, rol=-3, hor=130)), (S("E eu nao"), dict(x=30, y=-330, zoom=1.6, rol=0, hor=150))], x11, [(tl, 22)]))

    # 12 vim desviar
    t12, tdv = S("E eu nao"), S("Eu vim desviar")
    jo2 = A(JO, [(t12, dict(mrx=70, mry=-10, mlx=60, mly=4, brow=-.6, smile=.4, frx=50, flx=-50, gx=.3)), (tdv, dict(cabx=-60, caby=20, lean=-24, hip=26), .12), (tdv + .35, dict(cabx=60, caby=24, lean=24), .14), (tdv + .7, dict(cabx=0, caby=0, lean=4, hip=0, smile=1, brow=-.5), .16)], fala=[(t12, X("vim desviar"))])

    def g12(T):
        ringue(T, povo=.4)
        with T.plano() as c:
            for d, a in ((.1, .22), (.05, .4)):  # fantasma da esquiva
                if tdv < T.t < tdv + .9:
                    with camada(c, a=a):
                        jo2(c, T.t - d)
            jo2(c, T.t, b)
    N.append(Cena(t12, cid, g12, [(t12, dict(x=30, y=-360, zoom=2.3, rol=5, hor=60)), (tdv, dict(x=10, y=-340, zoom=1.9, rol=-4, hor=90)), (S("O Barao mandou"), dict(x=0, y=-310, zoom=1.35, rol=2, hor=170))]))

    # 13 tres capangas
    t13, tc = S("O Barao mandou"), S("cada um com")
    G = [A(TOURO, [(t13, dict(x=-330, y=0, brow=-1, mrx=80, mry=30, frx=60, flx=-60)), (tc, dict(mrx=60, mry=-150, open=.6), .15)], semente=1), A(VARA, [(t13, dict(x=10, brow=-1, mrx=60, mry=30)), (tc + .15, dict(mrx=30, mry=-170, open=.4, smile=1), .15)], semente=2),
         A(BOLA, [(t13, dict(x=310, brow=.8, mrx=60, mry=30)), (tc + .3, dict(mrx=50, mry=-110, open=.4, brow=1), .15)], semente=3)]

    def g13(T):
        ringue(T, povo=.5)
        k = suave(T.t, tc - .15, tc + .2)
        with T.plano(80) as c:
            for i, g in enumerate(G):
                u = pulo(T.t, t13 + .1 + i * .14, .28)
                with em(c, 0, 900 * (1 - u)):
                    g(c, T.t, aceso=suave(T.t, tc + i * .15, tc + i * .15 + .1))
        if k < 1:
            with T.plano(80) as c, camada(c, silhueta="2A1548", a=1 - k):
                for i, g in enumerate(G):
                    with em(c, 0, 900 * (1 - pulo(T.t, t13 + .1 + i * .14, .28))):
                        g(c, T.t, aceso=0)
    N.append(Cena(t13, cid, g13, [(t13, dict(x=0, y=-90, zoom=1.15, rol=-4, hor=360)), (tc, dict(x=0, y=-330, zoom=1.2, rol=2, hor=160)), (p1[0], dict(x=0, y=-370, zoom=1.42, rol=-2, hor=120))], None, [(tc, 18), (tc + .3, 14)], corte="flash"))

    # 14 luta 1: o Touro
    a_1, z_1 = p1
    s1 = a_1 + 1.75
    to = A(TOURO, [(a_1 - .3, dict(x=640, dir=-1, brow=-1, open=.8), .01), (a_1, dict(x=250), .8), (a_1 + .85, dict(lean=-22, mrx=-130, mry=-30, mlx=80, mly=10, frx=80, flx=-70, open=.3), .22), (s1 - .09, dict(x=40, lean=34, mrx=190, mry=30, frx=130, flx=-130, open=1), .1), (s1 + .5, dict(brow=1, lean=20, open=.3, olho=1.2), .2)])
    j1 = A(JO, [(a_1 - .2, dict(x=-240, brow=-.7, mrx=70, mry=-10, mlx=50, mly=0, frx=50, flx=-50, smile=.4), .01), (a_1 + 1.2, dict(gx=.7, brow=-1), .1), (s1 - .16, dict(lean=-64, hip=52, mrx=-60, mry=70, mlx=-70, mly=60, frx=90, flx=-60, cab=-14, olho=1.25, open=.2), .14), (s1 + .6, dict(lean=6, hip=0, mrx=70, mry=-10, mlx=50, mly=0, cab=0, smile=1, olho=1), .22)])

    def g14(T):
        t = a_1 + 1.55 + (T.t - a_1 - 1.55) * .5 if a_1 + 1.55 < T.t < a_1 + 2.0 else (T.t if T.t <= a_1 + 1.55 else T.t - .225)
        ringue(T, povo=1)
        with T.plano() as c:
            k = corre(T.t, 15, 1 - suave(t, a_1 + .6, a_1 + .85))
            if t < a_1 + .85:
                to(c, t, **{q: k[q] for q in ("frx", "fry", "flx", "fly", "hip")})
            else:
                to(c, t, aceso=1 if t < s1 + .2 else 0)
            j1(c, t)

    def x14(T):
        tt_ = s1 + .12
        with T.plano(-20) as c:
            u = T.t - tt_
            if 0 <= u < .35:
                c.drawLine(-160, -300, -160 - 2600 * sai(u, 0, .2), -300, risco(OURO, 190 * (1 - u / .35), .8))
                c.drawLine(-160, -300, -160 - 2600 * sai(u, 0, .2), -300, risco("FFFFFF", 90 * (1 - u / .35)))
            faiscas(c, -200, -300, T.t, tt_, 26, OURO, .6, 900)
        if a_1 + 1.5 < T.t < tt_ + .1:
            riscos(T.c, T.t, h="FFFFFF", a=.5, r0=620)
    N.append(Cena(a_1 - .05, cid, g14, [(a_1, dict(x=180, y=-300, zoom=1.05, rol=4, hor=200)), (a_1 + .9, dict(x=40, y=-290, zoom=1.0, rol=-3, hor=210)),
        (a_1 + .95, dict(x=250, y=-400, zoom=1.9, rol=-8, hor=60, corta=1)), (a_1 + 1.42, dict(x=290, y=-430, zoom=2.4, rol=-3, hor=30)),
        (a_1 + 1.43, dict(x=-190, y=-380, zoom=2.3, rol=6, hor=60, corta=1)), (s1 - .1, dict(x=-190, y=-340, zoom=2.0, rol=2, hor=80)),
        (s1 - .06, dict(x=-110, y=-290, zoom=1.55, rol=-9, hor=140, corta=1)), (s1 + .5, dict(x=-130, y=-310, zoom=1.75, rol=-3, hor=110)), (z_1, dict(x=-100, y=-300, zoom=1.2, rol=3, hor=200))], x14, [(s1 + .12, 46), (a_1 + .3, 10), (a_1 + .55, 12)], [(s1 + .12, OURO, .1)]))

    # 15 abriu um rio
    t15, tr = z_1, S("Abriu um rio")

    def f15(T):
        cidade(T, noite=NO, rio=sai(T.t, tr, tr + .5))
        if T.t > tr:
            with T.plano(300) as c:
                for i in range(6):
                    s = -1 if i % 2 else 1
                    fumaca(c, s * (330 + 60 * i), 0, T.t, tr + i * .05, 8, 120, dura=1.6, sem=i, h="E8F6FF", h2="8FC7E4", sobe=300)

    def g15(T):
        if T.t > tr + .5:
            with T.plano(300) as c:
                with em(c, 60 * sin(T.t * 2), 30 + 14 * sin(T.t * 3), .8, 5 * sin(T.t * 2)):
                    forma(c, curva([(-190, -60, 1), (190, -60, 1), (120, 30), (-120, 30)]), "C9623A", 9, "8A3E2A")
                    boneco(c, PADEIRO, {**P0, "y": 0, "esc": .8, "mrx": 80, "mry": -90, "mlx": -80, "mly": -90, "open": .8, "brow": 1}, T.t)
                    forma(c, curva([(-190, -60, 1), (190, -60, 1), (120, 30), (-120, 30)]), "C9623A", 9, "8A3E2A")
    to2 = A(TOURO, [(t15, dict(x=60, dir=-1, brow=1, open=.2, mrx=70, mry=-60, gx=.5, olho=1.2))])
    j15 = A(JO, [(t15, dict(x=-190, smile=.9, brow=.2, mrx=20, mry=-150, gx=.6, mlx=-40, mly=60))])

    def g15a(T):
        ringue(T, povo=.2)
        with T.plano() as c:
            to2(c, T.t, aceso=0)
            j15(c, T.t)
            k = pulo(T.t, S("dedo") - .05, .2)
            if k > 0:  # um dedo de distancia
                escreve(c, "1 DEDO", -60, -560, 120 * k, OURO, 26)
    N.append(Cena(t15, cid, g15a, [(t15, dict(x=-60, y=-340, zoom=1.5, rol=-4, hor=120)), (tr, dict(x=-90, y=-400, zoom=2.0, rol=2, hor=60))]))
    N.append(Cena(tr, f15, g15, [(tr, dict(x=0, y=-500, zoom=.95, rol=6, hor=60)), (tr + .7, dict(x=0, y=-1000, zoom=.8, rol=-2, hor=-200)), (p2[0], dict(x=0, y=-760, zoom=.95, rol=-3, hor=-60))], None, [(tr, 44)], corte="flash"))

    # 16 luta 2: o Vara
    a_2, z_2 = p2
    s2 = a_2 + 2.35
    va = A(VARA, [(a_2 - .1, dict(x=360, y=-900, dir=-1, rot=-200, brow=-1, smile=1, frx=40, fry=-90, flx=-30, fly=-60), .01), (a_2, dict(x=210, y=0, rot=0, fry=0, fly=0), .4), (a_2 + .42, dict(hip=50, lean=24), .07), (a_2 + .62, dict(hip=0, lean=-6, frx=190, fry=-230, x=130, mlx=-60), .12), (a_2 + .95, dict(frx=60, fry=0, rot=-360, x=150), .28), (a_2 + 1.3, dict(flx=200, fly=-190, lean=-24), .1),
                  (a_2 + 1.65, dict(flx=-60, fly=0, lean=-10, hip=70, mrx=-40, mry=120, rot=-360), .2), (s2 - .07, dict(hip=-20, lean=10, mrx=70, mry=-190, open=1, y=-60, x=90), .09), (s2 + .5, dict(y=0, brow=1, olho=1.2, smile=0), .3)])
    j2 = A(JO, [(a_2 - .1, dict(x=-170, brow=-.8, mrx=70, mry=-10, mlx=50, mly=0, frx=50, flx=-50), .01), (a_2 + .3, dict(x=-120, gy=-.5), .2), (a_2 + .56, dict(hip=88, lean=40, mrx=70, mry=80, mlx=-50, mly=80, frx=80, flx=-80), .1), (a_2 + .95, dict(hip=0, lean=0, x=-140), .16), (a_2 + 1.24, dict(y=-240, rot=-360, frx=40, fry=-60, flx=-30, fly=-70), .24), (a_2 + 1.55, dict(y=0, fry=0, fly=0, frx=60, flx=-60, hip=20), .14),
                (s2 - .16, dict(lean=-30, cab=-24, cabx=-30, hip=20, olho=1.3, mrx=-60, mry=40, mlx=-80, mly=30, open=.3), .1), (s2 + .5, dict(lean=0, cab=0, cabx=0, hip=0, olho=1, open=0, smile=.8, mrx=60, mry=0), .2)])

    def g16(T):
        ringue(T, povo=1)
        with T.plano() as c:
            va(c, T.t, aceso=1 if T.t < s2 + .15 else 0)
            j2(c, T.t)
            fumaca(c, 210, 0, T.t, a_2 + .4, 7, 44, dura=.7, sobe=10)

    def x16(T):
        t = T.t
        with T.plano(-20) as c:
            rastro(c, 150, -200, 330, 340, 340 - 210 * sai(t, a_2 + .6, a_2 + .78), "FFFFFF", "7CE0B0", 80, 1 - suave(t, a_2 + .78, a_2 + .98))
            rastro(c, 160, -170, 330, 330, 330 - 230 * sai(t, a_2 + 1.28, a_2 + 1.46), "FFFFFF", "7CE0B0", 80, 1 - suave(t, a_2 + 1.46, a_2 + 1.66))
            rastro(c, 60, -330, 300, 60, 60 - 160 * sai(t, s2 - .06, s2 + .03), "FFFFFF", OURO, 100, 1 - suave(t, s2 + .05, s2 + .2))
            u = t - s2
            if 0 <= u < .5:
                c.drawLine(10, -560, 80, -560 - 3400 * sai(u, 0, .25), risco(OURO, 200 * (1 - u / .5), .8))
                c.drawLine(10, -560, 80, -560 - 3400 * sai(u, 0, .25), risco("FFFFFF", 96 * (1 - u / .5)))
            faiscas(c, 10, -540, t, s2, 24, OURO, .6, 900)
    N.append(Cena(a_2, cid, g16, [(a_2, dict(x=60, y=-470, zoom=.95, rol=5, hor=120)), (a_2 + .5, dict(x=30, y=-280, zoom=1.2, rol=-3, hor=200)),
        (a_2 + .56, dict(x=20, y=-230, zoom=1.5, rol=9, hor=190, corta=1)), (a_2 + 1.18, dict(x=0, y=-290, zoom=1.25, rol=3, hor=190)),
        (a_2 + 1.2, dict(x=0, y=-380, zoom=1.15, rol=-9, hor=170, corta=1)), (a_2 + 1.62, dict(x=-10, y=-340, zoom=1.3, rol=-4, hor=170)),
        (a_2 + 1.65, dict(x=140, y=-270, zoom=2.1, rol=7, hor=110, corta=1)), (s2 - .12, dict(x=130, y=-250, zoom=2.5, rol=2, hor=90)),
        (s2 - .1, dict(x=0, y=-380, zoom=1.4, rol=-7, hor=130, corta=1)), (s2 + .25, dict(x=0, y=-430, zoom=1.35, rol=5, hor=130)), (z_2, dict(x=0, y=-700, zoom=.85, rol=-3, hor=200))], x16, [(a_2 + .4, 22), (s2, 50)], [(s2, "3E7FC4", .1)]))

    # 17 fio de cabelo / parte a lua
    t17, tl2 = z_2, S("Partiu a") + .12
    j17 = A(JO, [(t17, dict(gx=.6, gy=.3, brow=.5, open=.1, olho=1.1)), (t17 + .9, dict(gx=.7, gy=.8), .3)])

    def g17(T):
        with T.plano() as c:
            j17(c, T.t)
            u = T.t - t17
            with em(c, 96 + 26 * sin(u * 5), -500 + 90 * u, 1, 30 * sin(u * 4)):
                c.drawPath(curva([(-26, -10), (-8, 14), (12, -12), (30, 10)], False), risco(INK, 14))
                c.drawPath(curva([(-26, -10), (-8, 14), (12, -12), (30, 10)], False), risco("7A4470", 7))
    N.append(Cena(t17, cid, g17, [(t17, dict(x=50, y=-400, zoom=2.6, rol=-4, hor=20)), (tl2, dict(x=56, y=-400, zoom=3.1, rol=3, hor=0))]))

    def f18(T):
        k = pulo(T.t, tl2 + .28, .5)
        cidade(T, k, noite=NO)
        with T.plano(4000) as c:
            u = T.t - tl2
            if 0 < u < .5:
                c.drawLine(250, -200, 250, -200 - 1400 * sai(u, 0, .28), risco("FFFFFF", 130 * (1 - u / .5)))
            cacos(c, 250, -1500, T.t, tl2 + .28, 20, "FFF0C8", "E9D29A", 100, 2600, 1.8, chao=2000)
            estouro(c, 250, -1500, T.t, tl2 + .26, 1000, dura=.34)

    def g18(T):
        multidao(T, 300, 40, 14, 170, 1, 0, 0, "9A80C0", 9)
    N.append(Cena(tl2, f18, g18, [(tl2, dict(x=60, y=-560, zoom=1.25, rol=-5, hor=560)), (tl2 + .4, dict(x=60, y=-560, zoom=1.45, rol=3, hor=640)), (p3[0], dict(x=60, y=-520, zoom=1.15, rol=-1, hor=540))], None, [(tl2 + .28, 56)]))

    # 19 luta 3: os tres cercam
    a_3, z_3 = p3
    NL = dict(noite=NO, lua_=1)
    cid2 = lambda T: cidade(T, **NL)
    to3 = A(TOURO, [(a_3, dict(x=-420, brow=-1, open=.6, lean=10), .01), (a_3 + .3, dict(x=-250, mlx=150, mly=-20, lean=24), .2), (a_3 + .75, dict(x=-300, mlx=-40, mly=60, lean=0), .2), (a_3 + 1.5, dict(x=-200, frx=200, fry=-160, lean=-20), .14), (a_3 + 1.9, dict(frx=60, fry=0, lean=6, x=-260), .2), (a_3 + 2.5, dict(x=-190, mrx=90, mry=-20, lean=12), .3)], semente=1)
    va3 = A(VARA, [(a_3, dict(x=430, dir=-1, brow=-1, smile=.6), .01), (a_3 + .75, dict(x=240, frx=190, fry=-250, lean=-16), .12), (a_3 + 1.15, dict(frx=60, fry=0, lean=0, x=300), .2), (a_3 + 1.9, dict(x=220, mlx=190, mly=-10, lean=22), .12), (a_3 + 2.3, dict(mlx=-30, mly=80, lean=4), .2), (a_3 + 2.5, dict(x=200, mrx=90, mry=-20, lean=10), .3)], semente=2)
    j3 = A(JO, [(a_3, dict(x=0, brow=-.8, mrx=70, mry=-10, mlx=50, mly=0, frx=50, flx=-50), .01), (a_3 + .24, dict(lean=34, hip=50, x=30), .1), (a_3 + .6, dict(dir=1, lean=0, hip=0, x=0), .1), (a_3 + .7, dict(lean=-56, hip=60, frx=80, flx=-70, mlx=-60, mrx=-40), .1), (a_3 + 1.1, dict(lean=0, hip=0, mrx=70, mry=-10, mlx=50), .14), (a_3 + 1.42, dict(y=-330, rot=360, frx=30, fry=-80, flx=-40, fly=-60), .26), (a_3 + 1.72, dict(y=0, fry=0, fly=0), .12), (a_3 + 1.86, dict(hip=90, lean=30, frx=90, flx=-90), .1), (a_3 + 2.3, dict(hip=0, lean=0, frx=40, flx=-40, smile=1, brow=-.4), .2)])

    def g19(T):
        ringue(T, povo=1)
        with T.plano(20) as c:
            to3(c, T.t, aceso=0)
            va3(c, T.t, aceso=0)
        with T.plano() as c:
            for d, o in ((.09, .2), (.045, .38)):
                with camada(c, a=o):
                    j3(c, T.t - d)
            j3(c, T.t)
            fumaca(c, 0, 0, T.t, a_3 + 1.76, 6, 40, dura=.6, sobe=10)

    def x19(T):
        with T.plano(-20) as c:
            for q, x, s, h in ((a_3 + .3, -150, 1, "FF9A6A"), (a_3 + .75, 160, -1, "7CE0B0"), (a_3 + 1.5, -120, 1, "FF9A6A"), (a_3 + 1.9, 150, -1, "7CE0B0")):
                rastro(c, x - s * 120, -250, 320, 90 - s * 90 - 80, 90 - s * 90 - 80 + 150 * sai(T.t, q, q + .13), "FFFFFF", h, 70, 1 - suave(T.t, q + .13, q + .3))
    N.append(Cena(a_3, cid2, g19, [(a_3, dict(x=0, y=-290, zoom=1.0, rol=-3, hor=220)), (a_3 + .55, dict(x=10, y=-280, zoom=1.35, rol=3, hor=190)),
        (a_3 + .6, dict(x=60, y=-310, zoom=1.7, rol=-8, hor=150, corta=1)), (a_3 + 1.28, dict(x=20, y=-300, zoom=1.35, rol=-2, hor=180)),
        (a_3 + 1.3, dict(x=-20, y=-420, zoom=1.05, rol=10, hor=190, corta=1)), (a_3 + 1.8, dict(x=0, y=-330, zoom=1.2, rol=4, hor=190)),
        (a_3 + 1.82, dict(x=40, y=-240, zoom=1.75, rol=-6, hor=170, corta=1)), (a_3 + 2.35, dict(x=20, y=-280, zoom=1.4, rol=0, hor=180)), (z_3, dict(x=0, y=-370, zoom=2.0, rol=2, hor=90))], x19, [(a_3 + 1.76, 18)]))

    # 20 o terceiro fecha o olho
    t20, tf, tx = z_3, S("fechou"), S("Acertou")
    bo = A(BOLA, [(t20, dict(brow=1, gx=.4, open=.2, mrx=92, mry=60, olho=1.2)), (tf, dict(blink=1, open=.6, smile=-.6, lean=-16, mrx=-70, mry=66, brow=1), .2)])

    def g20(T):
        ringue(T)
        with T.plano() as c:
            bo(c, T.t)
            for i in range(3):
                u = (T.t * 1.6 + i / 3) % 1
                c.drawPath(curva([(90 + 30 * u + i * 9, -330 + 90 * u - 9), (84 + 30 * u + i * 9, -330 + 90 * u + 10), (97 + 30 * u + i * 9, -330 + 90 * u + 10)]), cheio("9FE0FF"))
    N.append(Cena(t20, cid2, g20, [(t20, dict(x=10, y=-250, zoom=2.2, rol=4, hor=90)), (tx, dict(x=10, y=-262, zoom=2.9, rol=-3, hor=40))]))
    tq = tx + .2
    bo2 = A(BOLA, [(tx, dict(x=-330, blink=1, lean=-20, mrx=-80, mry=60, open=.5), .01), (tq - .08, dict(x=-90, lean=30, mrx=150, mry=-20, frx=100, flx=-100, open=1), .09), (p4[0], dict(blink=0, brow=1, lean=0, olho=1.2, open=.3, frx=30, flx=-30, mrx=70, mry=-30, gx=.5), .2), (p4[0] + .5, dict(smile=.6, gx=0), .2)])
    ju2 = A(JO, [(tx - .1, dict(x=60, brow=-.6, mrx=60, mry=0), .01), (tq - .16, dict(x=-30, y=-420, rot=-360, frx=40, fry=-70, flx=-40, fly=-50), .3), (tq + .42, dict(y=0, x=-300, fry=0, fly=0), .24), (tq + .8, dict(smile=1, mrx=30, mry=-90, gx=.5), .2)])
    vo = [A(F, [(tx - .1, dict(x=x, dir=-1, brow=-1), .01), (tq - .02, dict(brow=1, olho=1.4, open=.6), .04), (tq + .08, dict(x=x + 1900, y=-1500 - i * 400, rot=900, open=1, mrx=-90, mlx=-90, mry=-60, mly=-40), .7)], semente=i) for i, (F, x) in enumerate(((TOURO, 190), (VARA, 330)))]

    def g21(T):
        ringue(T, povo=.8)
        with T.plano() as c:
            for v in vo[::-1]:
                v(c, T.t, aceso=0)
            ju2(c, T.t)
            bo2(c, T.t, aceso=1 if T.t < tq + .1 else 0)

    def x21(T):
        with T.plano(-20) as c:
            estouro(c, 150, -220, T.t, tq, 420, dura=.32)
            faiscas(c, 150, -220, T.t, tq, 34, OURO, .7, 1200)
        with T.plano(3000) as c:
            for i in range(2):
                estouro(c, 2300 - i * 300, -2300 - i * 500, T.t, tq + .75 + i * .12, 260, dura=.4)
        titulo(T.c, ["2 X 1"], 540, 1330, T.t, tq + .1, 290, dura=1.0)
    N.append(Cena(tx, cid2, g21, [(tx, dict(x=0, y=-290, zoom=1.1, rol=-4, hor=200)), (tq, dict(x=60, y=-290, zoom=1.35, rol=6, hor=180)), (tq + .7, dict(x=130, y=-620, zoom=.7, rol=-3, hor=200)), (p4[1], dict(x=-90, y=-280, zoom=1.35, rol=2, hor=190))], x21, [(tq, 60)], [(tq, "E8383F", .13)]))

    # 22 sobrou o Barao
    t22, tb = S("Sobrou o"), S("mao e a cidade")
    b22 = A(BARAO, [(t22, dict(x=0, dir=-1, brow=-1, smile=-.4, mrx=70, mry=50)), (tb - .05, dict(mrx=50, mry=-150, open=.9, lean=-6), .14)])

    def g22(T):
        ringue(T, abaixa=sai(T.t, S("cidade inteira"), S("abaixou")), povo=.1)
        with T.plano() as c:
            b22(c, T.t)
            k = suave(T.t, tb, tb + .2)
            halo(c, -60, -470, 620 * k + 30 * sin(T.t * 14), OURO, .5 * k)
        ringue(T, True)
    N.append(Cena(t22, cid2, g22, [(t22, dict(x=30, y=-150, zoom=1.5, rol=5, hor=330)), (S("Ele levantou a mao e"), dict(x=0, y=-330, zoom=1.5, rol=-2, hor=130)), (S("cidade inteira"), dict(x=0, y=-420, zoom=1.0, rol=3, hor=130)), (X("abaixou"), dict(x=0, y=-430, zoom=.72, rol=-1, hor=120))], None, [(tb, 26)]))

    # 23 eu nao; cheguei perto
    t23, tch, tm2, te, tba = S("Eu nao Cheguei"), S("Cheguei perto"), S("Mais perto"), S("Encostei"), S("bate A")
    j23 = A(JO, [(t23, dict(x=-520, brow=-.8, mrx=30, mry=100, gx=.7), .01), (tch - .1, dict(x=-330), .9), (tm2 - .1, dict(x=-190), .8), (te, dict(x=-116, lean=8, gy=-.3), .5), (tba, dict(open=.5, brow=-1), .1)], fala=[(tba, tba + .5)])
    b23 = A(BARAO, [(t23, dict(x=190, dir=-1, brow=-1, mrx=80, mry=-110, open=.4)), (tm2, dict(brow=0, open=.1, gx=.4), .3), (te, dict(brow=.7, mrx=104, mry=-68, smile=-.6, olho=1.15), .4), (tba, dict(brow=1, olho=1.35), .1)])

    def g23(T):
        ringue(T, abaixa=1)
        k = corre(T.t, 7, .5)
        anda = {q: k[q] for q in ("frx", "fry", "flx", "fly")} if T.t < te + .3 else {}
        with T.plano() as c:
            b23(c, T.t)
            j23(c, T.t, b, **anda)

    def x23(T):
        with T.plano() as c:
            balao(c, 26, -585, "BATE.", T.t, tba - .02, .8, 74, -1)
    N.append(Cena(t23, cid2, g23, [(t23, dict(x=-330, y=-290, zoom=1.7, rol=-4, hor=150)), (tch, dict(x=-120, y=-300, zoom=1.05, rol=2, hor=200)), (te, dict(x=-10, y=-370, zoom=1.7, rol=-3, hor=90)), (p5[0], dict(x=-14, y=-410, zoom=2.0, rol=1, hor=60))], x23))

    # 24 silencio
    a_4, z_4 = p5
    ja = A(JO, [(a_4, dict(brow=-1, gx=.5, smile=0)), (a_4 + 1.9, dict(smile=.7), .3)])
    bh = A(BARAO, [(a_4, dict(dir=-1, brow=1, olho=1.35, gx=.5, smile=-.7, open=.1)), (a_4 + 1.8, dict(gy=.6, gx=.2, open=.3), .2)])

    def suor(c, t, x, y):
        for i in range(4):
            u = (t * .8 + i / 4) % 1
            xx = x + (i % 2) * 40
            c.drawPath(curva([(xx, y - 16 + 170 * u, 1), (xx + 13, y + 8 + 170 * u), (xx, y + 20 + 170 * u), (xx - 13, y + 8 + 170 * u)]), cheio("9FE0FF", 1 - u * .4))
            c.drawPath(curva([(xx, y - 16 + 170 * u, 1), (xx + 13, y + 8 + 170 * u), (xx, y + 20 + 170 * u), (xx - 13, y + 8 + 170 * u)]), risco(INK, 5, 1 - u * .4))

    def g24(T):  # olho no olho, tela dividida
        T.c.clear(cor("2A1548"))
        d = 1.0 + .22 * (T.t - a_4) / (z_4 - a_4)
        p = .03 * max(0, sin((T.t - a_4) * 2 * pi / .75)) ** 6
        for lado in (0, 1):
            T.c.save()
            T.c.clipPath(poli([(0, 0), (1080, 0), (1080, 780), (0, 1130)] if not lado else [(0, 1130), (1080, 780), (1080, 1920), (0, 1920)]), skia.ClipOp.kIntersect, True)
            T.c.clear(cor("1FA3A0" if not lado else "7A2E5E"))
            with em(T.c, 540 - 60 * (1 - lado) + 40 * lado, (560 if not lado else 1330), (3.9 + 6 * p) * d, -3 if not lado else 3):
                with em(T.c, 0, 395 if not lado else 425):
                    (bh if lado else ja)(T.c, T.t)
                    if lado:
                        suor(T.c, T.t, -86, -470)
            T.c.restore()
        T.c.drawLine(-20, 1136, 1100, 774, risco(INK, 30))
        T.c.drawLine(-20, 1136, 1100, 774, risco(OURO, 12))
    N.append(Cena(a_4, lambda T: None, g24, [(a_4, dict()), (z_4, dict())], None, [(a_4 + .02, 10)]))

    # 25 a mao treme
    t25 = z_4

    def g25(T):
        k = 1 + (T.t - t25) * .7
        with T.plano() as c:
            with em(c, 12 * sin(T.t * 61) * k, -330 + 9 * cos(T.t * 53) * k, 3.3, -86 + 4 * sin(T.t * 47)):
                c.drawLine(-330, 0, -30, 0, risco(INK, 76))
                c.drawLine(-330, 0, -30, 0, risco("4B2F7A", 60))
                luvona(c, T.t, {})
    N.append(Cena(t25, lambda T: (T.ceu(("3B1F5E", "8E3B5E")), riscos(T.c, T.t, h="5B2C7E", a=.6, r0=520, w=30)), g25, [(t25, dict(x=0, y=-280, zoom=1.0, rol=-5)), (t25 + 2.4, dict(x=0, y=-320, zoom=1.35, rol=5))], lambda T: titulo(T.c, ["TREMEU?"], 540, 1420, T.t, S("tremeu"), 210, "FFFFFF", dura=1.0)))

    # 26 flashback do pernilongo
    t26, tqa, tpe = S("Ele ja tinha"), S("Quarenta anos atras"), S("pernilongo Quarenta")
    by = A(BARAO_JOVEM, [(t26, dict(x=-160, brow=-1, gx=.5, gy=-.5, mrx=50, mry=10)), (tqa, dict(lean=-20, mrx=-110, mry=-30), .3), (tqa + .75, dict(x=-40, lean=26, mrx=130, mry=-110, frx=90, flx=-100, open=1), .09), (tpe, dict(brow=1, olho=1.3, open=.2, lean=0, mrx=70, mry=-60), .2)])
    mq = lambda t: (chave(t, (t26, 330), (tqa + .7, 190), (tqa + .85, 60), (tpe + 1, 210)) + 20 * sin(t * 6), chave(t, (t26, -560), (tqa + .7, -470), (tqa + .85, -640), (tpe + 1, -520)) + 20 * sin(t * 7.3))

    def f26(T):
        T.ceu(("C9A06A", "F2D9A0"))
        with T.plano(300) as c:
            c.drawRect(skia.Rect.MakeLTRB(-1600, -1600, 1600, 30), cheio("E3BE86"))
            forma(c, caixa(-560, -900, -240, -420), "FFF0C8", 10)
            k = suave(T.t, tqa + .78, tqa + .9)
            if k:
                c.drawPath(curva([(200, -760, 1), (420, -700), (560, -470, 1), (440, -260), (220, -200, 1), (120, -430)]), cheio("7E4A2E"))
                c.drawPath(curva([(200, -760, 1), (420, -700), (560, -470, 1), (440, -260), (220, -200, 1), (120, -430)]), risco(INK, 9))
        T.chao("C9925A", "8A5A38", INK, a=.3)

    def g26(T):
        with T.plano() as c:
            by(c, T.t, aceso=1 if T.t < tqa + .9 else 0)
            mosquito(c, *mq(T.t), .62, T.t, ang=0)
        with T.plano(-20) as c:
            estouro(c, 150, -400, T.t, tqa + .78, 280)

    def x26(T):
        T.c.drawRect(skia.Rect.MakeWH(W, H), cheio("8A5A28", .16))
        titulo(T.c, ["NUM", "PERNILONGO!"], 540, 1310, T.t, tpe, 200, dura=1.1)
    N.append(Cena(t26, f26, g26, [(t26, dict(x=0, y=-330, zoom=1.2, rol=3, hor=160)), (tqa + .78, dict(x=60, y=-380, zoom=1.4, rol=-5, hor=120)), (S("Quarenta anos mandando"), dict(x=120, y=-440, zoom=1.7, rol=3, hor=60))], x26, [(tqa + .78, 40)], [(tqa + .78, "F2B544", .09)], "flash"))

    # 27 mao vazia
    t27, tv = S("Quarenta anos mandando"), S("com a mao vazia")
    b27 = A(BARAO, [(t27, dict(dir=-1, brow=1, olho=1.2, gx=.4, open=.2, mrx=80, mry=-60, smile=-.6))])
    nua = {**BARAO, "mao_dir": None}

    def g27(T):
        ringue(T, abaixa=.8)
        u = T.t - tv
        with T.plano() as c:
            p = b27.pose(T.t)
            boneco(c, BARAO if u < 0 else nua, p, T.t)
            if u >= 0:
                with em(c, -110 - 260 * u, -300 - 300 * u + 900 * u * u, 1, 180 + 300 * u):
                    luvona(c, T.t, {})
                fumaca(c, -90, -290, T.t, tv, 5, 24, dura=.9)
    N.append(Cena(t27, cid2, g27, [(t27, dict(x=-20, y=-380, zoom=1.7, rol=-3, hor=80)), (tv, dict(x=-60, y=-360, zoom=2.0, rol=4, hor=70)), (p6[1], dict(x=-60, y=-350, zoom=2.5, rol=-2, hor=30))], None, [(tv, 16)]))

    # 28 a cidade levanta
    t28, tn, a_5, z_5 = S("A cidade levantou"), S("E ninguem precisou"), *p7
    b28 = A(BARAO, [(t28, dict(x=0, dir=1, brow=1, olho=1.3, open=.3, smile=-.8)), (t28 + .7, dict(dir=-1, gx=.5)), (tn, dict(dir=1, lean=-10, mrx=40, mry=-40, mlx=30, mly=-30)), (a_5 - .1, dict(open=1, lean=14, mrx=80, mry=-130, mlx=-80, mly=-130), .1), (a_5, dict(x=1500), 1.3)])

    def g28(T):
        k = 1 - sai(T.t, t28 + .1, t28 + 1.0)
        fe = suave(T.t, p7[0] + .4, p7[0] + .8)
        for i, zz in enumerate((620, 460)):
            multidao(T, zz, 0, 20, 160, 1.05, fe, k, "E8C8E0", 2 + i * 5, fe)
        for s in (-1, 1):  # fecham dos lados
            x = s * (900 - 330 * suave(T.t, t28 + .5, tn + .6))
            multidao(T, 160, 0, 3, 150, 1.05, 0, k, None, 12 + s, 0, x if s > 0 else x - 300)
        with T.plano() as c:
            q = {}
            if T.t > a_5:
                r = corre(T.t, 17)
                q = {n: r[n] for n in ("frx", "fry", "flx", "fly", "hip")}
            boneco(c, nua, {**b28.pose(T.t), **q, "sem_coroa": T.t > a_5}, T.t)
            if T.t > a_5:
                u = T.t - a_5
                g = min(u, .74)
                with em(c, 40 - 90 * u, min(-40, -520 - 420 * g + 1700 * g * g), 1, -300 * min(u, 1.2)):
                    coroa(c, 0, 30, 1, 0)
                fumaca(c, 100, 0, T.t, a_5 + .05, 7, 50, dura=.8, sobe=20)
    N.append(Cena(t28, lambda T: cidade(T, **NL), g28, [(t28, dict(x=0, y=-280, zoom=1.5, rol=3, hor=170)), (tn, dict(x=0, y=-350, zoom=.9, rol=-3, hor=130)), (a_5, dict(x=0, y=-320, zoom=1.35, rol=2, hor=150)), (a_5 + .6, dict(x=60, y=-260, zoom=1.15, rol=-4, hor=210)), (z_5, dict(x=-60, y=-130, zoom=2.0, rol=2, hor=200))]))

    # 29 no telhado com a mae
    t29, tq2 = S("Hoje me perguntam"), S("E que o meu")
    j29 = A(JO, [(t29, dict(x=80, y=64, mrx=60, mry=86, brow=.2, smile=.6, gx=-.4)), (S("blefe"), dict(gx=.3, smile=1)), (tq2, dict(mrx=80, mry=-20, gx=.6, gy=.5, brow=.5, smile=.2, cab=6), .3)], fala=[(t29, X("era blefe"))])
    m29 = A(MAE, [(t29, dict(x=-120, y=64, brow=.3, smile=.6, gx=.6, mrx=60, mry=70)), (tq2, dict(brow=1, olho=1.2, open=.2), .2)])

    def f29(T):
        cidade(T, 1, 1, 1, xl=300, yl=-1300)

    def g29(T):
        with T.plano() as c:
            boneco(c, {**MAE, "mao_esq": None}, m29.pose(T.t), T.t)
            j29(c, T.t, b)
        with T.plano(-30) as c:
            forma(c, poli([(-760, -90), (760, -90), (980, 420), (-980, 420)]), "C9623A", 10)
            for j in range(6):
                for i in range(-9, 10):
                    c.drawPath(curva([(i * 90 + (j % 2) * 45 - 45, -78 + j * 70), (i * 90 + (j % 2) * 45, -44 + j * 70), (i * 90 + (j % 2) * 45 + 45, -78 + j * 70)], False), risco("7A2E3A", 9))
    N.append(Cena(t29, f29, g29, [(t29, dict(x=0, y=-460, zoom=.9, rol=-2, hor=120)), (S("blefe"), dict(x=0, y=-370, zoom=1.4, rol=2, hor=90)), (tq2 + .4, dict(x=90, y=-360, zoom=1.9, rol=-2, hor=60)), (S("Eu tinha sete"), dict(x=140, y=-340, zoom=2.5, rol=2, hor=30))], corte="flash"))

    # 30 Jo com sete anos
    t30, ts7 = S("Eu tinha sete"), S("sete anos") + .1
    k7 = A(JO7, [(t30, dict(x=-150, brow=-1, lean=-18, mrx=-80, mry=0, gy=-.5, gx=.5)), (ts7, dict(x=-30, lean=26, mrx=100, mry=-110, frx=80, flx=-80, open=1, y=-40), .09), (ts7 + .5, dict(y=0, brow=1, open=.2, lean=0), .15)])
    m7 = lambda t: (chave(t, (t30, 170), (ts7 - .05, 130), (ts7 + .1, 10), (ts7 + 1, 160)), chave(t, (t30, -430), (ts7 - .05, -390), (ts7 + .1, -560), (ts7 + 1, -480)) + 14 * sin(t * 7))

    def g30(T):
        with T.plano() as c:
            k7(c, T.t, aceso=1 if T.t < ts7 + .12 else 0)
            mosquito(c, *m7(T.t), .55, T.t)
        with T.plano(-20) as c:
            estouro(c, 110, -330, T.t, ts7 + .02, 300)
    N.append(Cena(t30, f26, g30, [(t30, dict(x=0, y=-270, zoom=1.4, rol=-3, hor=170)), (ts7, dict(x=30, y=-300, zoom=1.65, rol=5, hor=140)), (S("Era o mesmo"), dict(x=40, y=-340, zoom=1.4, rol=-2, hor=110))], lambda T: T.c.drawRect(skia.Rect.MakeWH(W, H), cheio("8A5A28", .16)), [(ts7 + .02, 40)], [(ts7 + .02, "1FA3A0", .09)]))

    # 31 o mesmo pernilongo
    t31, tpp, tfi = S("Era o mesmo"), S("pernilongo E"), S("E o desgracado")

    def f31(T):
        T.c.clear(cor("5B2C7E"))
        riscos(T.c, T.t * .5, h="7E4AA8", a=.9, r0=300, w=60)

    def g31(T):
        with T.plano() as c:
            mosquito(c, -40, -320 + 16 * sin(T.t * 6), 2.4, T.t, False, True, -4)
    N.append(Cena(t31, f31, g31, [(t31, dict(x=60, y=-330, zoom=.75, rol=8)), (tpp, dict(x=60, y=-335, zoom=1.25, rol=-4)), (tfi, dict(x=90, y=-340, zoom=1.6, rol=2))], lambda T: titulo(T.c, ["O MESMO!"], 540, 1420, T.t, tpp, 220, dura=1.5), [(tpp, 20)]))

    # 32 continua vivo, de coroa
    def f32(T):
        cidade(T, 1, 1, .9, xl=-100, yl=-1250)

    tvi = S("vivo")
    PX = lambda t: (chave(t, (tfi, -330), (tfi + .55, 260), (tvi - .05, -200), (tvi + .4, 90)) + 14 * sin(t * 5), -520 + 80 * sin((t - tfi) * 3.7))

    def g32(T):
        u = T.t - tfi
        with T.plano() as c:
            x, y = PX(T.t)
            s = .9 + .5 * suave(T.t, S("vivo") - .1, S("vivo") + .3)
            for i in range(1, 14):
                q = u - i * .035
                c.drawCircle(PX(tfi + q)[0] - 90, PX(tfi + q)[1], 7 * (1 - i / 14), cheio("FFFFFF", .7 * (1 - i / 14)))
            mosquito(c, x, y, s, T.t, True, True)
    N.append(Cena(tfi, f32, g32, [(tfi, dict(x=0, y=-430, zoom=.8, rol=-4, hor=60)), (S("vivo"), dict(x=120, y=-500, zoom=1.25, rol=3, hor=20)), (V.dur, dict(x=160, y=-520, zoom=1.45, rol=-2, hor=0))], lambda T: titulo(T.c, ["VIVO!"], 540, 1400, T.t, S("vivo"), 300, dura=1.7), corte="chicote"))

    global SONS, LUTAS
    a1, a2, a3 = p1[0], p2[0], p3[0]
    SONS = [(ts - .16, "vento", .4), (ts, "soco_grande", .75), (ts + .2, "racha", .35), (tac, "pop", .3), (t3 + .1, "gongo", .12), (t3 + .5, "gongo", .12), (td, "soco_grande", .6), (tj, "soco", .7), (tj + .1, "boing", .3), (t6, "brilho", .2), (tg, "brilho", .3), (tm, "soco", .3), (tp - .2, "moeda" if False else "pop", .3),
            (tmae, "coracao", .5), (t10 + .15, "vento", .4), (t11, "vento", .35), (tl, "soco", .4), (tjo, "gongo", .35), (tdv, "vento", .3), (tdv + .35, "vento", .3), (tc, "soco", .35), (tc + .15, "soco", .3), (tc + .3, "boing", .25), (a1 - .1, "passos", .5), (s1 - .05, "vento", .5), (s1 + .12, "soco_grande", .7), (tr, "racha", .5), (tr + .1, "agua", .5),
            (a2 + .4, "soco", .4), (a2 + .6, "vento", .4), (a2 + 1.28, "vento", .4), (s2 - .05, "vento", .5), (s2, "soco_grande", .7), (tl2 + .27, "racha", .7), (a3 + .3, "vento", .4), (a3 + .75, "vento", .4), (a3 + 1.5, "vento", .4), (a3 + 1.76, "soco", .3), (a3 + 1.9, "vento", .4), (tq, "soco_grande", .8), (tq + .1, "boing", .3), (tq + .75, "brilho", .2),
            (tb, "gongo", .3), (S("abaixou"), "multidao", .12), (p5[0] - .3, "coracao", .6), (p5[0] + .45, "coracao", .6), (p5[0] + 1.2, "coracao", .65), (p5[0] + 1.95, "coracao", .7), (S("tremeu"), "pop", .3), (tqa - .2, "mosca", .16), (tqa + .78, "soco", .6), (tv, "metal", .4), (t28 + .2, "multidao", .25), (p7[0], "boing", .35), (p7[0] + .1, "passos", .5), (p7[0] + .7, "metal", .3),
            (ts7, "soco", .5), (t31 + .1, "mosca", .3), (tpp, "gongo", .25), (tfi + .1, "mosca", .3), (S("vivo"), "soco", .35), (S("vivo") + .4, "mosca", .35)]
    LUTAS = [(0, 3.2), (t11, p4[0]), (t28 + .3, p7[1])]
    return N


sons = lambda V: SONS
lutas = lambda V: LUTAS
