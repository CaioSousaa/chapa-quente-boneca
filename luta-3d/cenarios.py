"""Pecas de cenario 3D: casa, rua, poste, igreja, ringue, cozinha. Cada funcao poe a peca numa Malha."""
from desenho import *  # noqa: F401,F403

PAREDES = ("E0A25A", "5FA79C", "C96A86", "E6CB8A", "7F78C4", "6FA0C4", "D07A56", "9CB77A")
MADEIRA, PEDRAS, CAL = "6B4630", "8D7C9C", "D9CFE6"


def janela(m, x, y, z, w=.95, h=1.35, acesa=False, folha="3F6B62", aberta=False):
    """Encostada numa parede virada para +z."""
    m.caixa(x, y - .1, z + .05, w + .3, .1, .22, CAL)
    m.caixa(x, y + h, z + .04, w + .3, .13, .16, CAL)
    for s in (-1, 1):
        m.caixa(x + s * (w / 2 + .06), y, z + .03, .12, h, .1, CAL)
    m.pol([(x - w / 2, y, z + .02), (x + w / 2, y, z + .02), (x + w / 2, y + h, z + .02), (x - w / 2, y + h, z + .02)], "FFCF73" if acesa else "2A2140", ACESO if acesa else LISO, .015)
    if acesa:
        m.linha((x, y, z + .03), (x, y + h, z + .03), .04)
        m.linha((x - w / 2, y + h * .55, z + .03), (x + w / 2, y + h * .55, z + .03), .04)
    if not acesa or aberta:
        for s in (-1, 1):
            with m.em(x + s * w / 2, y, z + .05, s * (68 if aberta else 0)):
                m.caixa(s * (w / 4 if not aberta else w / 4), 0, .02, w / 2, h, .05, folha, VENEZIANA)


def porta(m, x, z, w=1.05, h=2.2, cor="7A3B34", y=0):
    for s in (-1, 1):
        m.caixa(x + s * (w / 2 + .08), y, z + .04, .16, h, .14, CAL)
    m.caixa(x, y + h, z + .05, w + .4, .18, .2, CAL)
    m.pol([(x - w / 2, y, z + .02), (x + w / 2, y, z + .02), (x + w / 2, y + h, z + .02), (x - w / 2, y + h, z + .02)], cor, TABUA, .02)
    m.caixa(x, y, z + .2, w + .3, .12, .4, PEDRAS)


def casa(m, x, z, ry, larg=5.0, alt=3.6, cor="E0A25A", andar=1, sem=0, fundo=6.0, telha="B5523C", luz=.5):
    """Frente virada para +z antes de girar."""
    H_ = alt * andar
    with m.em(x, 0, z, ry):
        m.caixa(0, 0, -fundo / 2, larg, H_, fundo, cor)
        m.caixa(0, 0, .03, larg + .04, .75, .1, mistura(cor, "3A1E4A", .55))
        m.caixa(0, H_ - .02, .08, larg + .16, .16, .3, CAL)
        for s in (-1, 1):
            m.caixa(s * (larg / 2 - .09), 0, .05, .2, H_, .12, CAL)
        b = .45  # telhado de duas aguas, cumeeira de lado a lado
        yt, yc = H_ + .12, H_ + 1.35
        P = lambda a, y, zz: (a, y, zz)
        L = larg / 2 + .18
        m.pol([P(-L, yt, b), P(L, yt, b), P(L, yc, -fundo / 2), P(-L, yc, -fundo / 2)], telha, TELHA, .03)
        m.pol([P(L, yt, -fundo - b), P(-L, yt, -fundo - b), P(-L, yc, -fundo / 2), P(L, yc, -fundo / 2)], telha, TELHA, .03)
        m.pol([P(-L, yt - .12, b), P(L, yt - .12, b), P(L, yt, b), P(-L, yt, b)], mistura(telha, "2A1030", .3), LISO, .02)
        for s in (-1, 1):
            q = [P(s * larg / 2, yt - .12, 0), P(s * larg / 2, yt - .12, -fundo), P(s * larg / 2, yc, -fundo / 2)]
            m.pol(q if s > 0 else q[::-1], cor, LISO, .02)
        n = max(2, int(larg / 1.7))
        pp = int(acaso(sem) * n)
        for a in range(andar):
            for i in range(n):
                xx = -larg / 2 + (i + .5) * larg / n
                if a == 0 and i == pp:
                    porta(m, xx, 0, cor=("7A3B34", "3B5E6B", "5E4630")[sem % 3])
                else:
                    janela(m, xx, a * alt + 1.1, 0, acesa=acaso(sem + i, a + 1) < luz, folha=("3F6B62", "7A3B34", "4A4F86")[(sem + 1) % 3])


def poste(m, x, z, s=1, h=5.2):
    m.cilindro(x, 0, z, .11, h, "4A3A5E", .08, 10)
    m.caixa(x + s * .5, h - .35, z, 1.0, .07, .07, "4A3A5E")
    m.cilindro(x + s * .95, h - .75, z, .2, .32, "FFDB8A", .13, 10, ACESO)
    m.cilindro(x + s * .95, h - .43, z, .26, .12, "3A2C4C", .05, 10)
    return x + s * .95, h - .6, z


def rua(m, larg=6.0, z0=8, z1=-44, sem=1, andar=(1, 2, 1, 1, 2), luz=.55, passo=5.4):
    """Rua de pedra com casas dos dois lados, correndo no eixo z."""
    m.pol([(-larg / 2, 0, z0), (larg / 2, 0, z0), (larg / 2, 0, z1), (-larg / 2, 0, z1)], "8A6F92", PEDRA, 0)
    n = 0
    for s in (-1, 1):
        x = s * (larg / 2 + .8)
        m.caixa(x, 0, (z0 + z1) / 2, 1.6, .18, z0 - z1, "A793B4", LAJE, mt=LAJE)
        z = z0 - 2.5
        while z > z1:
            w = passo * (.85 + .35 * acaso(n, sem))
            casa(m, s * (larg / 2 + 1.6), z - w / 2, -90 * s, w, 3.5, PAREDES[(n * 3 + sem) % 8], andar[(n + sem) % len(andar)], n + sem * 7, luz=luz, telha=("B5523C", "8E3F48", "C46A42")[n % 3])
            z -= w + .1
            n += 1


def igreja(m, x, z, ry=0, esc=1.0, cor="CFC3E0"):
    with m.em(x, 0, z, ry, esc):
        m.caixa(0, 0, -6, 9, 7, 12, cor)
        m.prisma([(-4.9, 7), (4.9, 7), (0, 10.5)], -12.2, .2, cor)
        m.caixa(-3.2, 0, .3, 2.8, 10.5, 2.8, cor)
        m.cilindro(-3.2, 10.5, .3, 2.0, 3.2, "6A5BA8", .02, 4)
        m.caixa(-3.2, 13.6, .3, .1, 1.3, .1, "3A2C4C")
        m.caixa(-3.2, 14.3, .3, .7, .1, .1, "3A2C4C")
        m.pol([(-3.8, 7.4, 1.72), (-2.6, 7.4, 1.72), (-2.6, 9.4, 1.72), (-3.8, 9.4, 1.72)], "FFCF73", ACESO)
        porta(m, 1, .02, 2.0, 3.4)
        m.cilindro(1, 6.2, .1, .8, .02, "FFCF73", n=20, mat=ACESO)


def morro(m, z=-60, sem=0, casas=70, larg=90, alt=16, cor="3A2A66"):
    """Morro cheio de casinha acesa, para o fundo."""
    X = [(-larg / 2 + larg * i / 12) for i in range(13)]
    Y = [alt * (.35 + .65 * acaso(i, sem)) * sin(pi * (i + .6) / 13.2) for i in range(13)]
    for i in range(12):
        m.pol([(X[i], -1, z), (X[i + 1], -1, z), (X[i + 1], Y[i + 1], z - 8), (X[i], Y[i], z - 8)], cor, GRAMA, 0)
    for k in range(casas):
        u = acaso(k, sem + 1) * 11.8
        i = int(u)
        v = .08 + .8 * acaso(k, sem + 2)
        x, y = X[i] + (u - i) * (X[1] - X[0]), (Y[i] + (Y[i + 1] - Y[i]) * (u - i)) * v
        w, h = 1.6 + 1.2 * acaso(k, 3), 1.5 + acaso(k, 4)
        zz = z - 8 * v + 1.2
        m.caixa(x, y - .5, zz, w, h + .5, 1.6, mistura(PAREDES[k % 8], cor, .35), borda=.05)
        m.prisma([(x - w / 2 - .15, y + h), (x + w / 2 + .15, y + h), (x, y + h + .7)], zz - .9, zz + .95, "8E3F48", LISO, .05)
        if k % 3:
            m.pol([(x - .3, y + .5, zz + .83), (x + .3, y + .5, zz + .83), (x + .3, y + 1.1, zz + .83), (x - .3, y + 1.1, zz + .83)], "FFD98A", ACESO, 0)


def ringue(m, x=0, z=0, r=3.2, y=.9):
    """Ringue de verdade: lona, saia, 4 postes e 3 cordas. A corda da frente fica de fora."""
    m.caixa(x, 0, z, r * 2 + .8, y, r * 2 + .8, "5A2F86", LISO, "B9A9C4", .03, LONA)
    m.caixa(x, y - .02, z + r + .41, r * 2 + .84, .14, .06, "F2B544")
    c = 28
    for i in range(c):
        a, b = 2 * pi * i / c, 2 * pi * (i + 1) / c
        P = lambda g, q: (x + sin(g) * q, y + .012, z + cos(g) * q)
        m.pol([P(a, 1.15), P(b, 1.15), P(b, 1.32), P(a, 1.32)][::1], "A83E58", LISO, 0)
    for sx in (-1, 1):
        for sz in (-1, 1):
            if sz < 0 or True:
                m.cilindro(x + sx * r, y, z + sz * r, .1, 1.45 if sz < 0 else .0, "F2B544", n=10) if sz < 0 else None
    for k, h in enumerate(("E8383F", "F4EFE6", "3E7FC4")):
        yy = y + .5 + k * .42
        m.caixa(x, yy, z - r, r * 2, .055, .055, h, borda=.012)
        for sx in (-1, 1):
            m.caixa(x + sx * r, yy, z, .055, .055, r * 2, h, borda=.012)


# ---------- praca com ringue, fechada dos quatro lados ----------
def praca(sem=2, luz=.5):
    m = Malha()
    m.pol([(-40, 0, 40), (40, 0, 40), (40, 0, -80), (-40, 0, -80)], "7B6B86", PEDRA, 0)
    k = 0
    for s in (-1, 1):
        z = -13.6
        while z > -66:  # rua que sai do fundo
            w = 5.4 + 1.6 * acaso(k, sem)
            casa(m, s * 4.6, z - w / 2, -90 * s, w, 3.4, PAREDES[(k * 3 + sem) % 8], 1 + (k % 3 == 1), k + 3, luz=luz, telha=("B5523C", "8E3F48", "C46A42")[k % 3])
            z -= w + .1
            k += 1
        for i in range(3):  # frente para a praca
            casa(m, s * (8.0 + i * 6.1), -13, 0, 5.9, 3.5, PAREDES[(k * 3 + sem + i) % 8], (2, 1, 2)[i], k + i + 20, luz=luz)
        for i in range(5):  # laterais
            casa(m, s * 15, 9 - i * 5.6, -90 * s, 5.5, 3.4, PAREDES[(i * 3 + k) % 8], (1, 2, 1, 2, 1)[i], i + k + 40, luz=luz)
        k += 5
    for i in range(6):  # atras da camera
        casa(m, -15 + i * 6, 15, 180, 5.8, 3.5, PAREDES[(i * 5 + 1) % 8], (2, 1, 2, 1, 1, 2)[i], i + 60, luz=luz)
    igreja(m, 1, -72, 0, 1.5)
    morro(m, -100, 1, 120, 170, 30)
    postes = [poste(m, -4.6, -11, 1), poste(m, 4.6, -11, -1), poste(m, -10, 2, 1), poste(m, 10, 2, -1)]
    return m, postes


def rio(n=13, larg=4.6):
    """Pedacos de rio de 5 m, para abrir um atras do outro."""
    out = []
    for i in range(n):
        m = Malha()
        m.sem_sombra = True
        a, b = -5.0 * i, -5.0 * (i + 1)
        e = [larg / 2 + .5 * acaso(i, s) for s in (1, 2)] + [larg / 2 + .5 * acaso(i + 1, s) for s in (1, 2)]
        m.pol([(-e[0], .03, a), (e[1], .03, a), (e[3], .03, b), (-e[2], .03, b)], "2C86B8", AGUA, 0)
        for s, q, w in ((-1, e[0], e[2]), (1, e[1], e[3])):
            m.pol([(s * q, .03, a), (s * (q + .35), .12, a), (s * (w + .35), .12, b), (s * w, .03, b)][::s], "4B3A55", LISO, .03)
        for j in range(3):
            x = (acaso(i, j + 5) * 2 - 1) * 2.6
            m.caixa(math.copysign(larg / 2 + .5, x), 0, a - 1 - j * 1.4, .5 + .3 * acaso(j, i), .3, .5, "7B6B86")
        out.append(m)
    return out


def quarto(parede="7E6BB0", chao="8A5A48", janela_=True):
    """Quarto com cama e criado-mudo, aberto para a camera."""
    m = Malha()
    m.pol([(-3, 0, 3), (3, 0, 3), (3, 0, -2.6), (-3, 0, -2.6)], chao, PISO, .02)
    m.pol([(-3, 0, -2.6), (3, 0, -2.6), (3, 5.4, -2.6), (-3, 5.4, -2.6)], parede, LISO, .02)
    m.pol([(-3, 0, 3), (-3, 0, -2.6), (-3, 5.4, -2.6), (-3, 5.4, 3)], parede, LISO, .02)
    m.pol([(3, 0, -2.6), (3, 0, 3), (3, 5.4, 3), (3, 5.4, -2.6)], parede, LISO, .02)
    m.caixa(0, 0, -2.56, 6, .16, .06, mistura(parede, "FFFFFF", .25))
    if janela_:
        with m.em(-1.5, 0, -2.6):
            janela(m, 0, 1.25, 0, 1.0, 1.4, acesa=False, aberta=True)
            m.pol([(-.5, 1.25, .03), (.5, 1.25, .03), (.5, 2.65, .03), (-.5, 2.65, .03)], "2B2560", ACESO, .02)
            m.cilindro(.18, 2.2, .04, .0, .0, "FFF1CF")
    # quadro e tapete
    m.caixa(1.6, 1.9, -2.55, .8, .6, .06, "C98F4A")
    m.pol([(1.28, 1.98, -2.51), (1.92, 1.98, -2.51), (1.92, 2.42, -2.51), (1.28, 2.42, -2.51)], "8FC1D0", LISO, .015)
    m.pol([(-1.4, .012, 1.8), (1.6, .012, 1.8), (1.6, .012, .3), (-1.4, .012, .3)], "A8405A", TAPETE, .02)
    return m


def cama(m, x=0, z=0, colcha="4F8FB8"):
    m.caixa(x, .12, z, 1.5, .3, 2.2, "7A4A34", TABUA)
    m.caixa(x, .42, z + .02, 1.42, .2, 2.1, "EFE6F2")
    m.caixa(x, .44, z + .42, 1.5, .22, 1.35, colcha)
    m.caixa(x, .62, z - .8, 1.0, .16, .42, "FFFFFF")
    m.caixa(x, .1, z - 1.13, 1.6, 1.15, .1, "7A4A34", TABUA)
    m.caixa(x, .1, z + 1.13, 1.6, .55, .1, "7A4A34", TABUA)


def mesinha(m, x, z):
    m.caixa(x, 0, z, .55, .62, .5, "8A5638", TABUA, "A56A46")
    m.caixa(x, .36, z + .26, .44, .18, .03, "6B4028")


# ---------- gente de rua ----------
PELES = ("9A5B3A", "D99A70", "7A4630", "E9B48E", "B87650", "5E3424", "F0C09A")
PANOS = ("C94F4F", "3E8E88", "D9A441", "6B5FB0", "4F8FB8", "B85C86", "7FA35A", "E07A3E")
FIOS = ("2A1A22", "5A3420", "8D8796", "3A2030", "B5652E", "1E1420")


def povo_ficha(i):
    a = lambda s: acaso(i, s)
    fio = FIOS[int(a(3) * 6)]
    f = dict(pele=PELES[int(a(1) * 7)], roupa=PANOS[int(a(2) * 8)], calca=("3B3560", "4A3A34", "2E4A5E")[i % 3], sapato="1D1230", pelo=fio, largo=.9 + .3 * a(5), alto=.86 + .24 * a(6), manga="curta" if i % 2 else PANOS[int(a(2) * 8)])
    if i % 3 == 0:
        f.update(cabeca=cab_coque(fio), saia=PANOS[int(a(8) * 8)], cilio=1, rosa="E0604F")
    elif i % 5 == 1:
        f.update(cabeca=cab_curto(None), barriga=1, bigode=bigodao(fio))
    else:
        f.update(cabeca=cab_curto(fio, 6 * a(9)))
        if i % 4 == 2:
            f["barba"] = barbona(fio)
    return f


_povo = {}


def pessoa(S, i, x, z, t, y=0.0, modo="olha", olha=0.0, k=0.0, costas=False, esc=1.0, voz=0.0):
    """modo: olha, festa, medo (k = quanto se abaixa), braco (oferece). olha: x do mundo para onde vira."""
    if i not in _povo:
        _povo[i] = povo_ficha(i)
    a, b = acaso(i, 11) * 6, sin(t * (5 + 2 * acaso(i, 12)) + i * 1.7)
    p = {**P0, "dir": 1 if olha > x else -1, "gy": 0, "yaw": .5 + .3 * acaso(i, 13), "hip": 2 * b}
    if ((t + a) % 3.1) < .12:
        p["blink"] = 1
    if modo == "festa":
        p.update(mrx=34 + 8 * b, mry=-128, mlx=-30 + 8 * b, mly=-124, md="aberta", me="aberta", open=.7 + .2 * b, smile=.8, y=-26 * max(0, b))
    elif modo == "medo":
        p.update(hip=95 * k, lean=30 * k, frx=34, flx=-34, mrx=20, mry=-20 * k + 120 * (1 - k), mlx=6, mly=-20 * k + 120 * (1 - k), md="aberta", me="aberta", brow=.9, open=.35 * k, wide=1, gy=-.4 * k)
    elif modo == "espanto":
        p.update(open=.7, brow=1, olho=1.15, wide=1, gy=-.8, cab=-12, mrx=26, mry=30, md="aberta")
    elif modo == "oferece":
        p.update(mrx=110, mry=-10 + 5 * b, md="aberta", brow=.7, smile=-.6, lean=14)
    if costas:
        p["costas"] = 1
    if voz:
        p["open"] = max(p["open"], voz)
    S.papel(x, y, z, lambda c: boneco(c, _povo[i], p, t), larg=.9 * esc, sobe=2.75, desce=.3, sombra=False, fig=False, esc=esc)


def plateia(S, t, modo="olha", k=0.0, frente=True, lados=True, n=9, r=5.0, onda=0.0):
    """Gente em volta do ringue (0,0)."""
    j = 0
    for fila in range(2):
        for i in range(n):
            x = (i - (n - 1) / 2) * 1.15 + .5 * (fila % 2)
            pessoa(S, j, x, -r - fila * 1.0, t, modo=modo, k=prende(k * (1 + onda) - onda * abs(x) / 5), olha=0.01, y=.25 * fila)
            j += 1
    if lados:
        for s in (-1, 1):
            for i in range(4):
                pessoa(S, j, s * (r + .5 * (i % 2)), -3.6 + i * 1.9, t, modo=modo, k=k, olha=0)
                j += 1
    if frente:
        for i in range(5):
            pessoa(S, j + 7, (i - 2) * 1.35 + .3, r + .5, t, modo=modo, k=k, olha=0.01, costas=True)
            j += 1


# ---------- largo da igreja: fachada larga no fundo, boa para sombra grande ----------
IGZ = -8.0  # plano da fachada


def largo(luz=.35):
    m = Malha()
    m.pol([(-40, 0, 40), (40, 0, 40), (40, 0, -40), (-40, 0, -40)], "86738E", PEDRA, 0)
    with m.em(0, 0, IGZ):
        m.caixa(0, 0, -6, 11, 8, 12, "C39A78")
        m.prisma([(-5.9, 8), (5.9, 8), (0, 12)], -12.2, .15, "C39A78")
        m.caixa(0, 0, .1, 11.1, .8, .25, "8E7FA6")
        for s in (-1, 1):
            m.caixa(s * 5.3, 0, .1, .5, 8, .25, "D9C6C8")
        m.caixa(0, 12, -1.5, 2.4, 3.2, 2.4, "C39A78")
        m.pol([(-.7, 12.5, -.28), (.7, 12.5, -.28), (.7, 14.5, -.28), (-.7, 14.5, -.28)], "2A2140", LISO, .03)
        m.cilindro(0, 13.2, -.6, .5, .8, "D9A23C", .16, 12)
        m.cilindro(0, 15.2, -1.5, 1.8, 2.6, "6A5BA8", .02, 4)
        m.caixa(0, 17.7, -1.5, .12, 1.4, .12, "3A2C4C")
        m.caixa(0, 18.4, -1.5, .8, .12, .12, "3A2C4C")
        porta(m, 0, .02, 1.9, 3.2)
        m.cilindro(0, 6.0, .02, .02, .02, "FFCF73")
        for s in (-1, 1):
            janela(m, s * 3.2, 4.6, 0, 1.0, 1.7, acesa=False)
        for i in range(3):
            m.caixa(0, 0, .8 + i * .35, 4.4 - i * .0, .36 - i * .12, 1.0 + i * .7, "A793B4")
    k = 0
    for s in (-1, 1):
        for i in range(3):
            casa(m, s * (8.9 + i * 6.1), IGZ - .5, 0, 5.9, 3.5, PAREDES[(k * 3 + 1) % 8], (2, 1, 2)[i], k + 5, luz=luz)
            k += 1
        for i in range(5):
            casa(m, s * 12.5, 12 - i * 5.0, -90 * s, 4.9, 3.4, PAREDES[(i * 3 + k) % 8], (1, 2, 1, 1, 2)[i], i + k + 40, luz=luz)
        k += 5
    for i in range(6):
        casa(m, -15 + i * 6, 17, 180, 5.8, 3.5, PAREDES[(i * 5 + 1) % 8], (2, 1, 2, 1, 1, 2)[i], i + 60, luz=luz)
    morro(m, -60, 2, 90, 140, 24)
    postes = [poste(m, -6.6, IGZ + 1.2, 1), poste(m, 6.6, IGZ + 1.2, -1)]
    return m, postes


def sala(parede="8C7FC0", chao="8A5A48"):
    """Sala de jantar com mesa e retrato na parede."""
    m = Malha()
    m.pol([(-4, 0, 4), (4, 0, 4), (4, 0, -2.6), (-4, 0, -2.6)], chao, PISO, .02)
    m.pol([(-4, 0, -2.6), (4, 0, -2.6), (4, 5.6, -2.6), (-4, 5.6, -2.6)], parede, LISO, .02)
    m.pol([(-4, 0, 4), (-4, 0, -2.6), (-4, 5.6, -2.6), (-4, 5.6, 4)], parede, LISO, .02)
    m.pol([(4, 0, -2.6), (4, 0, 4), (4, 5.6, 4), (4, 5.6, -2.6)], parede, LISO, .02)
    m.caixa(0, 0, -2.55, 8, .9, .06, mistura(parede, "3A1E4A", .45), TABUA)
    m.caixa(2.6, 0, -2.2, 1.3, 1.9, .6, "7A4A34", TABUA)
    with m.em(-2.4, 0, -2.6):
        janela(m, 0, 1.3, 0, 1.1, 1.4, acesa=False, aberta=True)
    return m


def mesa(m, x, z, w=2.2, d=1.1, toalha="D8D0E6"):
    m.caixa(x, .72, z, w, .07, d, toalha)
    m.caixa(x, .5, z, w + .02, .24, d + .02, toalha)
    for a in (-1, 1):
        for b in (-1, 1):
            m.caixa(x + a * (w / 2 - .12), 0, z + b * (d / 2 - .12), .09, .7, .09, "6B4028")
