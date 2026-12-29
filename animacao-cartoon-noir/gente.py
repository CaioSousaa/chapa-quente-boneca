"""Mais gente: elenco dos videos de noticia, roupas, bracos e objetos.
Mesmas coordenadas do elenco.py: cabeca com (0,0) entre os olhos; corpo com (0,0) na base do pescoco."""
from elenco import *  # noqa: F401,F403
from elenco import BASE, FICHA, INK

OVAL = [(0, -350), (130, -342), (222, -280), (258, -150), (262, 0), (250, 130), (212, 260), (150, 358), (72, 408), (0, 418)]
FINO = [(0, -340), (122, -332), (212, -272), (246, -150), (250, 0), (238, 120), (200, 240), (140, 338), (66, 392), (0, 402)]
QUADRADO = [(0, -350), (140, -342), (246, -280), (284, -150), (288, 0), (290, 120), (276, 240), (226, 350), (130, 420), (0, 432)]


def ficha(pele, rosto=OVAL, iris="4A2C1A", olho=(108, 0, 50, 27, 5), nariz=(56, 140), boca=(250, 80), sobr=("241A15", "5A4436", 22, 4),
          roupa="terno", idade=0, **k):
    x, y, w, h, d = olho
    sombra = k.pop("sombra", "17343F")
    f = dict(pele=pele, sombra=sombra, tinta_pele=k.pop("tinta_pele", "8C5637"), rosa=k.pop("rosa", "CC5236"), blush=k.pop("blush", .35), rosto=rosto,
             olho=dict(x=x, y=y, w=w, h=h, iris=iris, queda=d), nariz=nariz, boca=boca, orelha=(max(a[0] for a in rosto) + 2, 40, .95),
             terno="22344F", terno2="141F33", camisa="E9ECEA", gravata="B3201F", sobr=sobr, roupa=roupa, idade=idade)
    f.update(k)
    return f


FICHA["trump"].update(roupa="terno")
FICHA["lula"].update(roupa="terno")
FICHA.update({
    "rowling": ficha("D9A47C", OVAL, "5F8791", (106, 2, 49, 21, 7), (48, 142), (252, 84), ("7A4A28", "B37844", 17, 0), "blusa", 1, labio="B2453F", cilio=1,
                     cabelo=dict(tipo="longo", cor=("B4622E", "5E2C14", "E79A55"), fim=520, vol=88, onda=16, parte=70), cor="1F5C56", cor2="0F3430"),
    # aprendizes de magia originais: nao parecem com personagem de nenhum livro ou filme
    "nilo": ficha("7E4E33", OVAL, "D08A2A", (106, 2, 51, 28, 2), (64, 142), (248, 86), ("9FC4D2", "E4F4FA", 22, 3), "aprendiz", sombra="12282F", tinta_pele="4A2A1A", rosa="A0432C",
                  cabelo=dict(tipo="afro", cor=("8FB9CB", "3F6A80", "E6F6FB"))),
    "bia": ficha("C98F68", FINO, "4A2C1A", (102, 2, 50, 28, 3), (46, 134), (242, 78), ("1F4A3A", "4F8A70", 19, 3), "aprendiz", labio="A8504A", cilio=1,
                 cabelo=dict(tipo="longo", cor=("3E9C78", "174A3A", "8FE0BE"), fim=190, vol=62, onda=12, parte=-70)),
    "tito": ficha("B9805A", QUADRADO, "3A2A1A", (108, 2, 48, 26, 3), (62, 146), (254, 86), ("3A2A5A", "6F58A0", 24, 4), "aprendiz",
                  cabelo=dict(tipo="curto", cor=("7A5BB5", "36245E", "BBA2EA"), dente=12, franja=-215, vol=34)),
    "radcliffe": ficha("D09A72", QUADRADO, "4F86B0", (108, 2, 50, 25, 3), (58, 146), (256, 84), ("1F1512", "4A372B", 34, 8), "camiseta", 0, cor="3A3F46", cor2="1D2126",
                       barba=("5A4030", "1E1A1C", "8A6A50", "35251B"), tufo=9, cabelo=dict(tipo="curto", cor=("3B281C", "150E0A", "7A5638"), dente=10, franja=-215, vol=12)),
    "watson": ficha("DDA880", FINO, "7A5230", (102, 2, 50, 27, 2), (42, 132), (240, 80), ("4E301D", "805434", 21, 3), "blusa", labio="B8574C", cilio=1,
                    cabelo=dict(tipo="longo", cor=("6A4128", "2F1A0F", "A8744A"), fim=300, vol=40, onda=5, parte=0), cor="7A2434", cor2="43121C"),
    "grint": ficha("DCA27B", QUADRADO, "4F86A5", (106, 3, 47, 24, 6), (56, 146), (258, 82), ("9A4A1E", "D27B3C", 22, 2), "camiseta", cor="355E4A", cor2="1A3528", sardas=1,
                   barba=("B4541F", "4F2413", "E08A4A", "7A3414"), tufo=9, cabelo=dict(tipo="curto", cor=("BE5A22", "652A10", "EE9450"), dente=14, franja=-205, vol=18)),
    "lithgow": ficha("D8A27C", QUADRADO, "5B8AA0", (110, 4, 48, 21, 10), (66, 160), (266, 92), ("B9BDBB", "E9EDEA", 24, 0), "manto2", 1, cor="4B2F6B", cor2="2A1A40",
                     cabelo=dict(tipo="calvo", cor=("C9CECC", "56666B", "F4F6F3"))),
    "essiedu": ficha("7A4A2E", OVAL, "2E1A10", (106, 2, 50, 26, 3), (72, 146), (252, 90), ("120C0A", "33241C", 25, 5), "manto2", 0, cor="23262C", cor2="0E1014", sombra="10252E",
                     tinta_pele="4A2A1A", rosa="A0432C", barba=("1C1413", "0B0C0F", "4A3A33", "2A1F1B"), tufo=8,
                     cabelo=dict(tipo="raspado", cor=("171110", "070606", "3D312D"))),
    "juiza": ficha("CF9A78", OVAL, "5F7F8A", (106, 3, 47, 21, 7), (50, 146), (254, 78), ("7B8284", "B9C0C0", 17, 0), "manto2", 1, cor="1B1D24", cor2="0B0C11", labio="A4524A",
                   oculos="redondo", cabelo=dict(tipo="longo", cor=("A9AFAF", "4C5C61", "E9EDEA"), fim=250, vol=46, onda=4, parte=60)),
    "ativista": ficha("C98F68", FINO, "5A3520", (102, 2, 50, 28, 3), (46, 134), (242, 80), ("3A2233", "6A4460", 20, 6), "camiseta", labio="B0564A", cilio=1, cor="5B7FB0", cor2="2C4468",
                      cabelo=dict(tipo="longo", cor=("D0628E", "6E2546", "F6A6C4"), fim=230, vol=52, onda=10, parte=-60)),
    "ativista2": ficha("8A5636", QUADRADO, "2E1A10", (106, 2, 49, 25, 3), (66, 146), (252, 86), ("120C0A", "33241C", 24, 7), "camiseta", cor="8A6FB0", cor2="453463", sombra="12282F",
                       cabelo=dict(tipo="afro", cor=("1E1614", "090707", "54443D"))),
    "fa": ficha("D8A27A", FINO, "4A6A3A", (102, 2, 50, 28, 3), (44, 134), (242, 80), ("5A3A1E", "8A6034", 19, 2), "camiseta", labio="B0564A", cilio=1, cor="7A3E6A", cor2="43203A",
                cabelo=dict(tipo="longo", cor=("C99A4A", "6A4A1C", "F2D089"), fim=420, vol=54, onda=12, parte=40)),
    "canel": ficha("CF9970", [(0, -340), (150, -332), (262, -272), (300, -140), (304, 10), (308, 130), (296, 250), (242, 352), (140, 414), (0, 424)], "4A2C1A",
                   (112, 4, 47, 18, 8), (68, 152), (258, 84), ("4A4744", "8A8580", 25, 7), "guayabera", 1, cor="DDE4E4", cor2="6C8E9D",
                   cabelo=dict(tipo="curto", cor=("B9BFBE", "4C5C61", "F0F3F0"), dente=5, franja=-262, vol=30)),
    "cubana": ficha("9A6240", FINO, "2E1A10", (104, 2, 50, 26, 3), (60, 140), (246, 84), ("120C0A", "33241C", 20, 5), "camiseta", labio="9A3F3A", cilio=1, cor="D9A441", cor2="7A551A", sombra="142B33",
                    cabelo=dict(tipo="afro", cor=("241813", "0B0807", "5E4638"))),
    "exilado": ficha("C98E66", QUADRADO, "4A2C1A", (108, 4, 47, 20, 7), (68, 150), (256, 88), ("5A5350", "98908A", 24, 2), "camiseta", 1, cor="B33A3A", cor2="5A181C",
                     bigode=("8A8783", "4A5558"), cabelo=dict(tipo="bone", cor=("27457A", "13233F", "4F79BE"))),
    "senadora": ficha("D9A680", OVAL, "4F6F8A", (106, 3, 47, 22, 5), (50, 144), (252, 80), ("6A4A2A", "A07A4C", 18, 0), "terno", 1, labio="A4483F", cilio=1, terno="27456B", terno2="14263F",
                      gravata="27456B", cabelo=dict(tipo="longo", cor=("C8A468", "6A5228", "F0DCA6"), fim=170, vol=44, onda=4, parte=50)),
    "maduro": ficha("B9805A", QUADRADO, "2E1A10", (110, 4, 47, 19, 8), (72, 154), (264, 88), ("120C0A", "33241C", 30, 6), "camiseta", 1, cor="5C6A78", cor2="2A333E",
                    bigode=("1C1512", "0B0908"), cabelo=dict(tipo="curto", cor=("1D1614", "0A0807", "4A3C36"), dente=3, franja=-255, vol=20)),
    "guterres": ficha("CF9C78", OVAL, "4A2C1A", (106, 4, 46, 19, 9), (66, 152), (258, 80), ("8A8F90", "C9CFCE", 22, 0), "terno", 1, terno="26303E", terno2="131A24", gravata="2E6FA8",
                      cabelo=dict(tipo="curto", cor=("9DA5A6", "47565B", "DDE3E0"), dente=3, franja=-275, vol=4)),
    "senador": ficha("CF9A74", QUADRADO, "5F7F8A", (108, 4, 46, 19, 7), (66, 154), (262, 86), ("8A8F90", "C9CFCE", 24, 2), "terno", 1, terno="3A3F47", terno2="1E2228", gravata="A8322C",
                     cabelo=dict(tipo="curto", cor=("A5ABAB", "47565B", "E4E9E6"), dente=4, franja=-250, vol=10)),
})


# ---------- cabelo por parametros ----------
def cab_tras(q, F):
    c = F.get("cabelo")
    if not c or c["tipo"] not in ("longo", "afro"):
        return
    base, esc, cl = c["cor"]
    if c["tipo"] == "afro":
        g = unary_union([Point(330 * math.cos(a) * 1.05, -130 + 330 * math.sin(a)).buffer(92 + 14 * math.sin(a * 7)) for a in np.linspace(-math.pi * 1.12, .12 * math.pi, 15)]
                        + [Point(0, -160).buffer(345)])
    else:
        R, f, v = max(a[0] for a in F["rosto"]), c["fim"], c["vol"]
        o = c["onda"]
        lado = [(0, -430), (R * .72, -400), (R + v * .8, -240), (R + v, -40), (R + v + o, 120), (R + v - o, 260), (R + v + o * 1.4, f * .72 + 60), (R + v * .7, f), (R * .45, f + 24), (0, f - 30)]
        g = shape(sym(lado))
    q.add(g.buffer(9), flat(INK), -.05)
    q.add(g, flat(base if c["tipo"] == "afro" else esc), -.05)
    if c["tipo"] == "longo":
        q.add(g.intersection(box(-900, -500, 0, 1200)), flat(base, .55), -.05)
        for i in range(9):
            x = -(max(a[0] for a in F["rosto"]) + c["vol"]) * (1 - i * .035) + 12
            q.add(ink([(x, -60), (x + c["onda"], 120), (x - c["onda"], 280), (x + 14, c["fim"] - 14 - i * 8)], 8, (.05, .05)).intersection(g), flat(cl if i % 2 else INK), -.05)
    q.add(rim(g, -15, 4).intersection(box(80, -500, 900, 1200)), flat("38B8DE"), -.05)


def cab_frente(q, F):
    c = F.get("cabelo")
    if not c:
        return
    base, esc, cl = c["cor"]
    R = max(a[0] for a in F["rosto"])
    S, t = flat, c["tipo"]
    dente, n = c.get("dente", 0), 13
    if t == "curto":
        v, fr = c["vol"], c["franja"]
        fora = [(-R - 2, 24, 1), (-R - 26 - v * .4, -100), (-R - 30 - v * .7, -240), (-R - v * .6, -360), (-R * .68, -428 - v), (0, -462 - v), (R * .66, -430 - v), (R + v * .6, -350),
                (R + 32 + v * .7, -230), (R + 24 + v * .4, -100), (R + 2, 24, 1)]
        dentro = [(R - 14, -80), (R - 22, -200), (R * .72, fr - 50, 1), (R * .4, fr - 26), (0, fr), (-R * .4, fr + 6), (-R * .72, fr - 8, 1), (-R + 22, -150), (-R + 12, -60)]
        g = shape(fora + dentro)
        ga, gb = [(-R * .74, fr - 14), (-R * .2, fr - 10), (R * .35, fr - 40), (R * .74, fr - 62)], [(-R - 24, -220), (-R * .7, -400), (R * .2, -455), (R + 14, -270)]
    elif t == "longo":
        v, px, f, o = c["vol"], c["parte"], min(c["fim"], 330), c["onda"]
        g = unary_union([shape([(px, -436, 1), (-R * .7, -412), (-R - v * .8, -250), (-R - v, -40), (-R - v - o, 120), (-R - v * .8, f - 30), (-R - 6, f, 1), (-R + 16 + o * .4, 120), (-R + 10, -60), (-R * .72, -190), (px - 20, -330, 1)]),
                         shape([(px, -436, 1), (R * .7, -412), (R + v * .8, -250), (R + v, -40), (R + v + o, 120), (R + v * .8, f - 30), (R + 6, f, 1), (R - 16 - o * .4, 120), (R - 10, -60), (R * .72, -190), (px + 20, -330, 1)]),
                         shape([(-R * .7, -412), (px, -442), (R * .7, -412), (px + 60, -318), (px, -300), (px - 60, -318)])])
        ga, gb = None, None
    elif t == "afro":
        g = shape([(-R + 6, -40, 1), (-R - 40, -210), (-R * .7, -400), (0, -440), (R * .7, -400), (R + 40, -210), (R - 6, -40, 1), (R - 26, -190), (R * .55, -268), (0, -284), (-R * .55, -268), (-R + 26, -190)])
        ga, gb = None, None
    elif t == "raspado":
        g = shape([(-R - 2, 30, 1), (-R - 12, -120), (-R * .92, -290), (-R * .5, -372), (0, -388), (R * .5, -372), (R * .92, -290), (R + 12, -120), (R + 2, 30, 1), (R - 12, -90), (R - 24, -200),
                   (R * .62, -262), (0, -276), (-R * .62, -262), (-R + 24, -200), (-R + 12, -90)])
        ga, gb = None, None
    elif t == "calvo":
        L = [(R - 14, 60, 1), (R + 34, 10), (R + 58, -90), (R + 40, -200), (R - 2, -262, 1), (R - 10, -150), (R - 18, -40)]
        g = unary_union([shape(L), shape(mirror(L)), shape([(-R * .7, -322, 1), (-R * .3, -392), (R * .3, -396), (R * .72, -318, 1), (R * .3, -362), (-R * .3, -358)])])
        ga, gb = None, None
        q.add(shape([(-150, -300), (-60, -330), (10, -318), (-70, -284)]), S("FFE0C0", .4))
    else:  # bone
        g = shape([(-R - 12, -120, 1), (-R - 6, -300), (-R * .6, -430), (0, -462), (R * .6, -430), (R + 6, -300), (R + 12, -120, 1), (0, -168)])
        ga, gb = None, None
    if dente:
        b, esp = spline(fora, False, 10), []
        for i in range(8, len(b) - 12, 7):
            d = b[i + 5] - b[i]
            nn = np.array([d[1], -d[0]]) / (np.linalg.norm(d) + 1e-6)
            esp.append(Polygon([b[i] - nn * 8, b[i + 6] - nn * 8, b[i] + d * 1.3 + nn * dente * (1.2 + .5 * math.sin(i))]))
        g = unary_union([g] + esp).buffer(0)
    q.add(g.buffer(9), S(INK), -.02)
    q.add(g, S(base))
    q.add(g.intersection(shape([(90, -600), (560, -600), (560, 700), (150, 700), (190, 60), (240, -160), (150, -300)])), S(esc))
    if ga:
        q.add(move(g, 0, -30).symmetric_difference(g).intersection(g).intersection(box(-R + 20, fr - 60, R - 20, fr + 40)), S(esc, .9))
        for i in range(n):
            k = (i + .6) / n
            cc = between(ga, gb, k)
            q.add(ink(cc[2 + (i * 7) % 9:38 - (i * 5) % 8:3], 7 + (i % 3) * 3, (.05, .05), n=4).intersection(g), S(esc if i % 3 else INK))
            if i % 2 == 0:
                q.add(ink(between(ga, gb, k + .4 / n)[3:24:3], 10, (.05, .05), n=4).intersection(g), S(cl))
    elif t == "longo":
        for i in range(8):
            k = i / 8
            for sx in (-1, 1):
                xs = lambda a: px * (1 - a) + sx * a * (R + v * .9 - k * (v + 26))
                q.add(ink([(px + sx * 6, -428 + k * 80), (xs(.6), -390 + k * 110), (xs(.96), -220 + k * 60), (xs(1), 0), (xs(1) + sx * o * .6, 150), (xs(.98), f - 40)], 8, (.05, .05)).intersection(g),
                      S((cl if i % 2 else INK) if sx < 0 else (esc if i % 2 else INK), .95))
    elif t == "afro":
        for i in range(26):
            a = math.pi * (1 + i / 25)
            x, y = (R + 14 * math.sin(i * 3)) * math.cos(a), -170 + 200 * math.sin(a)
            q.add(ink([(x - 14, y), (x, y - 14), (x + 14, y)], 6, (.1, .1)), S(cl if x < 60 else esc))
    elif t == "bone":
        aba = shape([(-R - 34, -128, 1), (-120, -196), (120, -196), (R + 34, -128, 1), (130, -104), (-130, -104)])
        q.add(ink([(0, -460), (-14, -330), (0, -190)], 6), S(INK))
        q.add(aba.buffer(8), S(INK))
        q.add(aba, S(esc))
        q.add(Point(0, -462).buffer(14), S(INK))
    q.add(rim(g, -15, 7).intersection(box(40, -800, 700, 700)), S("36B2DC"))


def acessorios(q, F, p):
    if F.get("sardas"):
        for i in range(18):
            x, y = (-1 if i % 2 else 1) * (70 + (i * 37) % 120), 92 + (i * 23) % 62
            q.add(Point(x, y).buffer(5), flat("A8552C", .75))
    if F.get("oculos"):
        o = F["olho"]
        for sx in (-1, 1):
            c = Point(sx * o["x"], o["y"] + 4)
            q.add(c.buffer(76), flat("BFE8F6", .16), .05)
            q.add(c.buffer(81).difference(c.buffer(69)), flat(INK), .05)
            q.add(ink([(sx * o["x"] - 46, o["y"] - 26), (sx * o["x"] - 22, o["y"] - 48)], 9), flat("FFFFFF", .8), .05)
            q.add(ink([(sx * (o["x"] + 74), o["y"] - 4), (sx * (F["orelha"][0] + 6), o["y"] - 12)], 11, (1, 1)), flat(INK), .02)
        q.add(ink([(-34, o["y"] - 2), (0, o["y"] - 16), (34, o["y"] - 2)], 12, (1, 1)), flat(INK), .06)


# ---------- roupas ----------
def pescoco(q, F, largo=1.0):
    pe = Polygon(sym([(0, -260), (150 * largo, -260), (156 * largo, 20), (196, 60), (120, 150), (0, 200)]))
    q.add(pe.buffer(8), flat(INK))
    q.add(pe, flat(F["pele"]))
    q.add(Polygon([(40, -260), (220, -260), (220, 100), (60, 190), (40, 60)]).intersection(pe), flat(F["sombra"]))
    q.add(shape([(-200, -260), (200, -260), (196, 0), (110, 92), (0, 84), (-80, 36), (-165, -60)]).intersection(pe), flat(INK))


def tronco(q, c1, c2, ombro=1.0):
    g = shape(sym([(0, 40), (120, 24), (290 * ombro, 88), (470 * ombro, 170), (560 * ombro, 330), (600 * ombro, 1000, 1)]))
    q.add(g.buffer(11), flat(INK))
    q.add(g, flat(c1))
    q.add(shape([(200, 20), (800, 160), (800, 1100), (180, 1100), (270, 520), (240, 250)]).intersection(g), flat(c2))
    q.add(rim(g, -15, 9).intersection(box(120, -50, 900, 1100)), flat("2E9BCB"))
    for sx in (-1, 1):
        q.add(ink([(sx * 380 * ombro, 330), (sx * 398 * ombro, 540), (sx * 376 * ombro, 940)], 14, (.05, 1)), flat(INK))
    return g


def roupa(q, F, nome):
    r, S = F["roupa"], flat
    if r == "terno":
        corpo(q, F, nome)
        return
    if r in ("camiseta", "blusa"):
        g = tronco(q, F["cor"], F["cor2"], .92)
        pescoco(q, F)
        gola = [(-196, 44), (-120, 150), (0, 196 if r == "camiseta" else 250), (120, 150), (196, 44)]
        q.add(ink(gola, 26, (.8, .8)), S(INK))
        q.add(ink(gola, 12, (.8, .8)), S(F["cor"]))
        if r == "blusa":
            for sx in (-1, 1):
                la = Polygon([(sx * 200, 20), (sx * 262, 96), (sx * 150, 300), (sx * 6, 250)])
                q.add(la.buffer(7, join_style=2), S(INK))
                q.add(la, S(F["cor"] if sx < 0 else F["cor2"]))
        for i in range(4):
            q.add(ink([(-200 + i * 120, 420 + i * 30), (-150 + i * 110, 560), (-170 + i * 118, 760)], 9), S(INK, .8))
    elif r == "guayabera":
        g = tronco(q, F["cor"], F["cor2"])
        pescoco(q, F)
        for sx in (-1, 1):
            for x in (120, 150, 180):
                q.add(ink([(sx * x, 210), (sx * (x + 8), 560), (sx * x, 1000)], 5, (1, 1)), S("7C9298", .8))
            la = Polygon([(sx * 186, -10), (sx * 252, 66), (sx * 130, 250), (0, 170)])
            q.add(la.buffer(7, join_style=2), S(INK))
            q.add(la, S(F["cor"] if sx < 0 else F["cor2"]))
        q.add(ink([(0, 176), (4, 1000)], 7, (1, 1)), S(INK))
        for y in (280, 420, 560):
            q.add(Point(16, y).buffer(9), S("8FA5AA"))
    elif r == "aprendiz":  # capa azul-petroleo com forro mostarda e broche de estrela
        tronco(q, "1E6670", "0E3840", .92)
        pescoco(q, F)
        for sx in (-1, 1):
            la = shape([(sx * 196, -30, 1), (sx * 300, 90), (sx * 250, 420), (sx * 150, 1000, 1), (sx * 40, 1000, 1), (sx * 60, 420), (0, 216, 1), (sx * 120, 130)])
            q.add(la.buffer(8), S(INK))
            q.add(la, S("D9A441" if sx < 0 else "8A5F18"))
        e = Polygon([((62 if i % 2 == 0 else 27) * math.sin(i * math.pi / 5), 236 - (62 if i % 2 == 0 else 27) * math.cos(i * math.pi / 5)) for i in range(10)])
        q.add(e.buffer(9), S(INK))
        q.add(e, S("EFE6CF"))
    else:  # manto2: capa lisa de gola alta
        tronco(q, F["cor"], F["cor2"])
        pescoco(q, F)
        for sx in (-1, 1):
            la = shape([(sx * 200, -40, 1), (sx * 290, 70), (sx * 210, 380), (sx * 30, 760, 1), (sx * 60, 380), (sx * 110, 160)])
            q.add(la.buffer(8), S(INK))
            q.add(la, S(F["cor"] if sx < 0 else F["cor2"]))
            q.add(ink([(sx * 236, 80), (sx * 170, 380), (sx * 50, 700)], 6), S("7C8794", .6))


def mao(q, F, x, y, ang, gesto="aberta", k=1.0):
    """Mao cartoon. ang em graus: para onde os dedos apontam (0 = cima)."""
    from shapely.geometry import LineString
    palma = affinity.scale(Point(0, 0).buffer(1), 46, 50)
    D = {"aberta": [(-34, -112, -22), (-12, -130, -7), (13, -128, 8), (36, -108, 24)], "punho": [(-28, -46, 0), (-9, -52, 0), (11, -52, 0), (30, -44, 0)],
         "aponta": [(-26, -134, -4), (-6, -52, 0), (13, -52, 0), (31, -44, 0)], "segura": [(-30, -58, 0), (-10, -66, 0), (11, -66, 0), (31, -56, 0)]}[gesto]
    ded = [LineString([(dx * .8, -18), (dx + b * .2, dy)]).buffer(15 if gesto != "segura" else 17) for dx, dy, b in D]
    pol = LineString([(-30, 12), (-70, -26)] if gesto == "aberta" else [(-34, 10), (-6, -22)]).buffer(16)
    T = lambda g: affinity.translate(affinity.scale(affinity.rotate(g, ang, origin=(0, 0)), k, k, origin=(0, 0)), x, y)
    tudo = T(unary_union([palma, pol] + ded))
    q.add(tudo.buffer(8), flat(INK), .3)
    q.add(tudo, flat(F["pele"]), .3)
    for d in ded[:-1]:
        q.add(T(d.buffer(3).difference(d).intersection(unary_union(ded + [palma])).intersection(box(-60, -140, 60, -22))), flat(INK, .85), .3)
    if gesto != "aberta":
        q.add(T(pol.buffer(5)), flat(INK), .3)
        q.add(T(pol), flat(F["pele"]), .3)
    q.add(rim(tudo, -9, 3), flat("38B8DE"), .3)


def braco(q, F, ombro, cot, pulso, gesto="aberta", ang=None, larg=136, manga=1.0):
    """Ombro -> cotovelo -> pulso, em coordenadas do corpo. manga=.5 deixa o antebraco nu."""
    cor = {"terno": F["terno"], "aprendiz": "1E6670"}.get(F["roupa"], F.get("cor", "20232B"))
    A = spline([ombro, cot, pulso], False, 14)
    d = np.gradient(A, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    nn = np.stack([-d[:, 1], d[:, 0]], 1)
    w = np.linspace(larg, larg * .56, len(A))[:, None] / 2
    f = lambda a, b, e=0: Polygon(np.vstack([(A + nn * (w + e))[a:b], (A - nn * (w + e))[a:b][::-1]])).buffer(0)
    n = len(A)
    if ang is None:
        ang = math.degrees(math.atan2(d[-1][0], -d[-1][1]))
    if manga < 1:
        q.add(f(0, n).buffer(8), flat(INK), .2)
        q.add(f(0, n), flat(F["pele"]), .2)
    mao(q, F, *(A[-1] + d[-1] * 46), ang, gesto, larg / 86)
    m = max(4, int(n * manga))
    g = f(0, m, 5 if manga < 1 else 0)
    q.add(g.buffer(9), flat(INK), .2)
    q.add(g, flat(cor), .2)
    q.add(rim(g, -11, 4), flat("2E9BCB"), .2)
    q.add(ink([tuple(A[int(n * .3)] + nn[int(n * .3)] * 20), tuple(A[int(n * .45)]), tuple(A[int(n * .5)] - nn[int(n * .5)] * 26)], 8), flat(INK, .8), .2)
    return A[-1] + d[-1] * 46


def pessoa(q, nome, cx, cy, s, pose, z=0.0, frente=None):
    """Personagem inteiro (busto). frente(q, F) desenha bracos e objetos nas coordenadas do corpo."""
    F, p = FICHA[nome], {**BASE, **pose}
    q.z = z
    qx = max(a[1] for a in F["rosto"])
    cw = corpo_warp(cx, cy + (qx + 20) * s, s, p)
    hw = deforma(cx, cy, s, p, F["boca"][0], qx)
    q.warp = hw
    cab_tras(q, F)
    q.warp = cw
    roupa(q, F, nome)
    q.warp = hw
    orelhas(q, F)
    R = rosto(q, F, p)
    if nome == "lula" or F.get("barba"):
        barba(q, F, p, R, None)
    bochechas(q, F, p, nome, R)
    olhos(q, F, p, nome)
    nariz(q, F, nome if nome == "trump" or F.get("idade") else "bolsonaro")
    boca(q, F, p, nome)
    if nome == "lula" or F.get("bigode"):
        bigode(q, F, p)
    if nome in ("trump", "lula", "bolsonaro"):
        cabelo(q, F, p, nome)
    else:
        cab_frente(q, F)
    sobrancelhas(q, F, p, nome)
    acessorios(q, F, p)
    q.warp = cw
    if frente:
        frente(q, F)
    q.warp = None


__all__ = [n for n in dir() if not n.startswith("__")]
