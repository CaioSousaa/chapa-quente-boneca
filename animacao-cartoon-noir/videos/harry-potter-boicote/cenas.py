"""Harry Potter e o boicote: 22 cenas. Os dois lados falam com o mesmo espaco."""
from filme import *

S = flat


def cenas(V):
    T = V.T
    C = []
    A = lambda nome, ch, **k: Ator(V, nome, ch, **k)

    # 1 gancho: Nilo (aprendiz original) entre as duas placas
    t0, tp, tm_ = 0.0, T("virou briga politica"), T("E a serie nem")
    nilo = A("nilo", [(0, dict(brow=.6, open=.2, gx=-.6)), (.7, dict(yaw=-.5, gx=-.9, brow=.7)), (tp, dict(yaw=.5, gx=.9, brow=.9, open=.35)), (tm_, dict(yaw=0, brow=-.5, gx=0, gy=-.1, smile=-.2))], semente=1)

    def c1(q, t):
        for x, y, tx_, a, cor, d in ((185, 700, ["BOICOTE"], -9, "E99AB3", 0), (905, 660, ["EU", "ASSISTO"], 8, "E0A93A", .18)):  # brotam na palavra
            k = pulo(t, tp + d)
            if k > .02:
                placa(q, x, y + 900 * (1 - k), tx_, a + 3 * math.sin(t * 4 + x), .95, -2, cor, tam=84, cabo=1000)
        nilo(q, t, 540, 1010, .68, 0, lambda q, F: braco(q, F, (330, 260), (470, 520), (330, 250), "aponta", 4))
        play(q, 800, 1090 + 90 * suave(t, tp - .3, tp), 118, t, 3)
        impacto(q, 540, 1390, ["VIROU BRIGA?"], t, tp + .1, tam=215)
    C.append(Cena(t0, f_castelo, c1, [(0, dict(x=640, y=1000, perto=15, ox=260, oy=360, rol=-3)), (tp, dict(x=540, y=1000, perto=4, ox=-200, oy=260, rol=1)), (tm_, dict(x=545, y=1000, perto=2, ox=160, oy=160, rol=-1)), (tm_ + 1.4, dict(x=545, y=960, perto=9, ox=380, oy=60, rol=1))], treme=((tp + .1, 14),)))

    # 2 Natal: fas vendo a serie
    t = T("No Natal")
    fa = A("fa", [(t, dict(smile=.7, brow=.6, yaw=.35, tela=1, gx=.5)), (T("a serie nova"), dict(smile=.9, open=.5, brow=.9, yaw=.45, tela=1, gx=.6))], semente=2)
    tito = A("tito", [(t, dict(smile=.4, yaw=-.3, tela=1, gx=-.4)), (T("bateu recorde"), dict(open=.8, brow=1, yaw=-.35, tela=1, gx=-.5))], semente=5)

    def c2(q, t):
        fa(q, t, 330, 990, .66, 0)
        tito(q, t, 800, 1010, .66, 1.2, lambda q, F: braco(q, F, (-330, 260), (-420, 560), (-190, 420), "segura", 10))
        with em(q, 565, 1420, 1, 0, 4):  # balde de pipoca
            for i in range(17):
                q.add(Point(-120 + (i * 53) % 240, -104 - (i * 29) % 46).buffer(30), S(INK))
                q.add(Point(-120 + (i * 53) % 240, -104 - (i * 29) % 46).buffer(24), S(("F4E6B8", "E9C76A")[i % 2]))
            g = Polygon([(-150, -90), (150, -90), (112, 190), (-112, 190)])
            bloco(q, g, "C2342C")
            for i in range(-2, 3, 2):
                q.add(Polygon([(i * 56 - 26, -90), (i * 56 + 26, -90), (i * 42 + 20, 190), (i * 42 - 20, 190)]).intersection(g), S("EFE6CF"))
        q.warp, q.z = None, 13  # a TV, perto da lente
        q.add(Polygon([(-420, 1660), (900, 1760), (900, 2300), (-420, 2300)]).buffer(10), S("05090C"))
        q.add(Polygon([(-420, 1660), (900, 1760), (900, 1772), (-420, 1672)]), S("6FD0FF"))
    C.append(Cena(t, f_sala, c2, [(t, dict(x=420, y=1010, perto=4, ox=-520, oy=-160, rol=2)), (T("a serie nova"), dict(x=520, y=990, perto=8, ox=-120, oy=160)), (T("bateu recorde"), dict(x=640, y=980, perto=10, ox=330, oy=240, rol=-2))], "cortina", 1))

    # 3 recorde: o numero sobe
    t = tr = T("bateu recorde") + .55
    tn, te = T("quase quarenta"), T("segundo a propria")
    bia = A("bia", [(t, dict(yaw=-.4, gx=-.6, brow=.5, open=.4)), (te, dict(yaw=.1, brow=.2, smile=.3))], semente=3)

    def c3(q, t):
        q.z = -4
        for i, (h, c) in enumerate(((330, "3B6B7E"), (420, "3B6B7E"), (540, "3B6B7E"), (1010, "E0A93A"))):
            k = suave(t, tr + i * .12, tn + .5 + i * .15)
            x = 60 + i * 175
            bloco(q, box(x, 1500 - h * k, x + 128, 1500), c, "1C3A48" if i < 3 else "8A5F18", 9, x + 86)
        n = 46.8 * suave(t, tn - .3, tn + 1.3)
        letreiro(q, 400, 560, [("%.1f" % n).replace(".", ",") + " MILHÕES"], t, tn - .3, "E0A93A", tam=104, ang=-3)
        letreiro(q, 330, 690, ["em 3 dias"], t, T("em tres dias"), tam=54, ang=-2)
        bia(q, t, 850, 1130, .6, 2, lambda q, F: braco(q, F, (-330, 260), (-470, 420), (-330, 150), "aponta", -28))
    C.append(Cena(t, f_palco, c3, [(t, dict(x=380, y=1300, perto=9, ox=300, oy=380, rol=2)), (tn + .8, dict(x=470, y=880, perto=4, ox=-160, oy=330, rol=-1)), (te + .8, dict(x=560, y=930, perto=2, ox=-420, oy=60, rol=0))], "coluna", -1, "Fonte: HBO/Skydance (dado da empresa)"))

    # 4 no Twitter
    t = T("Mas no Twitter")
    ta = T("Discutia pessoas trans")
    at = A("ativista", [(t, dict(yaw=.1, gy=.7, tela=1, brow=-.2)), (T("ninguem discutia"), dict(yaw=.2, gy=.5, tela=1, brow=.5, open=.2)), (ta, dict(gy=0, tela=1, brow=.8, yaw=-.1))], semente=4)

    def c4(q, t):
        at(q, t, 540, 930, .84, 0, lambda q, F: (braco(q, F, (360, 330), (420, 640), (190, 560), "segura", -30), braco(q, F, (-360, 330), (-420, 640), (-190, 560), "segura", 30)))
        celular(q, 540, 1530, 1.05, 0, 5, costas=True)
        balao(q, 250, 560, "vai assistir?", t, t0_ + .5, lado=1)
        balao(q, 810, 500, "eu não!", t, t0_ + 1.1, "F6C9D6")
        balao(q, 260, 760, "é só uma série", t, ta - .5, "F3DFA8", lado=1)
        balao(q, 805, 700, "não é só uma série", t, ta + .1, "F6C9D6")
    t0_ = t
    C.append(Cena(t, f_quarto, c4, [(t, dict(y=1400, perto=14, oy=520, rol=3)), (t + 1.3, dict(x=560, y=1050, perto=6, ox=240, oy=200)), (ta + .6, dict(x=530, y=930, perto=3, ox=-260, oy=-60, rol=-2))], "fumaca", 1, "Balões: resumo do debate, não são posts reais"))

    # 5 a autora
    t = T("A briga e com")
    tj = T("J.K. Rowling")
    row = A("rowling", [(t, dict(yaw=-.5, gx=-.4, gy=.6, brow=-.1, tela=.9)), (tj, dict(yaw=.15, gx=0, smile=.35, brow=.35, tela=.9))], semente=6)

    def c5(q, t):
        row(q, t, 560, 900, .86, 0)
        with em(q, 520, 1590, 1, 0, 3):  # maquina de escrever e livros
            bloco(q, box(-620, 60, 700, 500), "3A2418", "20130C", 10, 380)
            bloco(q, Polygon([(-250, 60), (250, 60), (200, -110), (-200, -110)]), "26323A", "121A1F")
            bloco(q, box(-150, -300, 150, -100), "EFE6CF", "9FB2B4", 8, 60)
            for i in range(6):
                q.add(box(-120, -270 + i * 26, 100 - (i * 31) % 70, -262 + i * 26), S("6A6250"))
            for j in range(3):
                for i in range(8):
                    q.add(Point(-175 + i * 50, -76 + j * 40).buffer(14), S("8FA6AE"))
            for i, c in enumerate(("7A2430", "1F4A5C", "8A6A2A")):
                bloco(q, box(330, 10 - i * 56, 620 - i * 24, 60 - i * 56), c, INK, 7, 560 - i * 24)
        q.warp, q.z = None, 14
        q.add(Polygon([(-300, 1300), (30, 1350), (-20, 2300), (-300, 2300)]), S("04080B"))
    C.append(Cena(t, f_biblioteca, c5, [(t, dict(x=430, y=1300, perto=13, ox=-420, oy=-260, rol=-3)), (tj, dict(x=560, y=900, perto=11, ox=60, oy=200, rol=0)), (tj + 1, dict(x=570, y=890, perto=13, ox=200, oy=220, rol=1))], "coluna", 1))

    # 6 o que ela diz
    t = T("Desde 2020")
    ts, tesp, tri = T("sexo biologico e real"), T("abrir espacos"), T("poe mulheres em risco")
    row2 = A("rowling", [(t, dict(yaw=.4, brow=.1)), (ts, dict(yaw=.3, brow=.5)), (tri, dict(yaw=-.2, brow=-.5))], fala=[(t + .5, T("Ela afirma"))], semente=7)

    def c6(q, t):
        row2(q, t, 660, 960, .8, 0, lambda q, F: braco(q, F, (-360, 300), (-540, 520), (-430, 200 + 26 * math.sin(t * 4)), "aberta", -14))
        letreiro(q, 250, 650, ["2020"], t, t6 + .35, "E0A93A", tam=104, ang=-5)
        letreiro(q, 300, 1250, ["sexo biológico", "é real"], t, ts, tam=60, ang=-3)
        letreiro(q, 380, 1510, ["espaço feminino:", "só pelo sexo biológico"], t, tesp + .4, tam=48, ang=2)
    t6 = t
    C.append(Cena(t, f_biblioteca, c6, [(t, dict(x=480, y=900, perto=3, ox=460, oy=-240, rol=2)), (ts, dict(x=560, y=960, perto=7, ox=120, oy=160)), (tesp + .5, dict(x=520, y=1010, perto=5, ox=-260, oy=330, rol=-2)), (tri + 1, dict(x=600, y=960, perto=9, ox=-430, oy=260, rol=-1))], "coluna", -1, "Resumo da posição dela, não é citação"))

    # 7 respeita
    t = T("Ela afirma")
    row3 = A("rowling", [(t, dict(yaw=-.3, smile=.3, brow=.4)), (T("respeita pessoas"), dict(yaw=.1, smile=.5, brow=.6))], fala=[(t + .3, t + 3)], semente=8)

    def c7(q, t):
        row3(q, t, 540, 930, 1.0, 0, lambda q, F: braco(q, F, (380, 420), (420, 700), (90, 470), "aberta", -62))
    C.append(Cena(t, f_biblioteca, c7, [(t, dict(x=500, y=900, perto=5, ox=-480, oy=80, rol=-2)), (t + 1.2, dict(x=545, y=900, perto=10, ox=-60, oy=-120)), (t + 2.5, dict(x=560, y=900, perto=12, ox=240, oy=-160, rol=1))], "cortina", 1))

    # 8 organizacoes LGBT
    t = T("Organizacoes LGBT")
    tt = T("transfobico")
    a1 = A("ativista", [(t, dict(yaw=.3, brow=-.6)), (tt, dict(yaw=.1, brow=-.8))], fala=[(t + .8, t + 6)], semente=9)
    a2 = A("ativista2", [(t, dict(yaw=-.2, brow=-.3)), (tt, dict(yaw=-.4, brow=-.6, open=.3, gx=-.4))], semente=10)

    def c8(q, t):
        bandeira(q, "trans", 120, 640, 560, t, -6, -2)
        a2(q, t, 810, 1010, .66, 0, lambda q, F: braco(q, F, (330, 260), (450, 330), (330, -40), "punho", 0, manga=.5))
        a1(q, t, 370, 1030, .74, 1.4)
        placa(q, 900, 560, ["DIREITOS", "TRANS"], 9 + 3 * math.sin(t * 3), .8, -1.5, "E9E4D2", tam=70, cabo=700)
        q.warp, q.z = None, 13  # multidao perto da lente
        for i in range(6):
            x = -160 + i * 270
            q.add(Point(x, 1660 + 40 * (i % 2) + 9 * math.sin(t * 6 + i)).buffer(120), S("04090D"))
            q.add(box(x - 190, 1770, x + 190, 2400).buffer(30), S("04090D"))
            q.add(ink([(x + 40, 1560 + 40 * (i % 2)), (x + 110, 1600 + 40 * (i % 2)), (x + 122, 1680)], 7), S("2E9BCB"))
    C.append(Cena(t, f_rua, c8, [(t, dict(x=760, y=900, perto=2, ox=460, oy=420, rol=3)), (t + 1.6, dict(x=520, y=930, perto=5, ox=60, oy=300, rol=0)), (tt, dict(x=400, y=980, perto=10, ox=-260, oy=200, rol=-2)), (tt + 1.8, dict(x=420, y=990, perto=8, ox=-430, oy=80, rol=-1))], "faixa", -1))

    # 9 Radcliffe
    t = T("Os atores dos filmes")
    td, tq = T("Daniel Radcliffe"), T("mulheres trans sao")
    rad = A("radcliffe", [(t, dict(yaw=.5, gx=.5)), (td, dict(yaw=-.1, brow=.3, smile=.2)), (tq, dict(yaw=.1, brow=.4))], fala=[(tq, tq + 1.9)], semente=11)

    def c9(q, t):
        rad(q, t, 560, 900, .92, 0)
        letreiro(q, 540, 1400, ["“Mulheres trans", "são mulheres.”"], t, tq - .1, tam=78, ang=-2)
        letreiro(q, 800, 520, ["2020"], t, td + .3, "E0A93A", tam=74, ang=5)
    C.append(Cena(t, f_palco, c9, [(t, dict(x=700, y=940, perto=1, ox=520, oy=-200, rol=3)), (td + .5, dict(x=560, y=900, perto=9, ox=80, oy=160)), (tq + 1.4, dict(x=545, y=1010, perto=5, ox=-330, oy=220, rol=-2))], "cortina", -1, "Fonte: nota pelo Trevor Project, junho de 2020"))

    # 10 Watson e Grint
    t = T("Emma Watson")
    tg = T("Rupert Grint")
    wa = A("watson", [(t, dict(yaw=.1, smile=.3, brow=.3)), (tg, dict(yaw=.5, gx=.6, smile=.4))], semente=12)
    gr = A("grint", [(t, dict(yaw=-.4, gx=-.5)), (tg, dict(yaw=0, smile=.4, brow=.6)), (tg + 1, dict(yaw=-.1, brow=.3, smile=.2))], semente=13)

    def c10(q, t):
        wa(q, t, 325, 950, .72, 0)
        gr(q, t, 780, 980, .72, 1.3)
    C.append(Cena(t, f_palco, c10, [(t, dict(x=330, y=930, perto=10, ox=-380, oy=220, rol=-2)), (tg, dict(x=640, y=950, perto=8, ox=160, oy=60, rol=1)), (tg + 2, dict(x=560, y=960, perto=2, ox=420, oy=-120, rol=0))], "coluna", 1))

    # 11 tribunal e a doacao
    t = T("Ai a briga")
    tdo, tsc = T("Rowling doou"), T("Suprema Corte")
    row4 = A("rowling", [(t, dict(yaw=.4, gx=.5)), (tdo, dict(yaw=.5, smile=.3, gx=.7, gy=.3))], semente=14)

    def c11(q, t):
        row4(q, t, 290, 1040, .68, 0, lambda q, F: braco(q, F, (340, 300), (520, 520), (640, 300), "aberta", 58))
        with em(q, 800, 1130, 1, 0, 1):  # balanca
            inc = .16 * suave(t, tdo + .4, tdo + 1.8) + .02 * math.sin(t * 3)
            bloco(q, box(-14, -420, 14, 360), "C9A04A", "6A4A1C", 8, 2)
            bloco(q, Polygon([(-150, 360), (150, 360), (110, 310), (-110, 310)]), "C9A04A", "6A4A1C", 8, 30)
            c_, s_ = math.cos(inc), math.sin(inc)
            q.add(ink([(-230 * c_, -400 + 230 * s_), (0, -412), (230 * c_, -400 - 230 * s_)], 26, (.6, .6)), S(INK))
            q.add(ink([(-226 * c_, -400 + 226 * s_), (0, -412), (226 * c_, -400 - 226 * s_)], 13, (.6, .6)), S("E9C76A"))
            for sx in (-1, 1):
                x, y = sx * 228 * c_, -400 - sx * 228 * s_
                for d in (-90, 90):
                    q.add(ink([(x, y), (x + d, y + 230)], 5, (1, 1)), S("E9C76A"))
                bloco(q, shape([(x - 112, y + 230, 1), (x + 112, y + 230, 1), (x + 60, y + 290), (x - 60, y + 290)]), "C9A04A", "6A4A1C", 8, x + 30)
        for i in range(8):  # moedas voando ate o prato
            u = (t - tdo - .3 - i * .22) / .7
            if 0 < u:
                u = min(1, u)
                moeda(q, 560 + (572 + (i % 3) * 32 - 560 + 0) * 1 * u + 0 * u, 1010 - 340 * math.sin(math.pi * u) * .8 + (30 - i * 10 + 60) * u, 32, 3)
    C.append(Cena(t, f_tribunal, c11, [(t, dict(x=560, y=760, perto=-3, ox=-520, oy=600, rol=-3)), (tdo + .6, dict(x=430, y=1010, perto=7, ox=-160, oy=200)), (tsc, dict(x=690, y=960, perto=5, ox=240, oy=380, rol=2)), (tsc + 1.7, dict(x=640, y=900, perto=2, ox=460, oy=520, rol=1))], "coluna", -1))

    # 12 a decisao
    t = T("Em 2025")
    tl, tm = T("na lei de igualdade"), T("mulher significa sexo")
    ju = A("juiza", [(t, dict(yaw=.2, gy=.4, brow=-.1)), (tl, dict(yaw=-.1, brow=.2))], fala=[(tl, tm + 2.3)], semente=15)

    def banca(q, t):
        with em(q, 540, 1480, 1, 0, 3):
            bloco(q, box(-760, 0, 760, 900), "4A2E1C", "28170D", 12, 330)
            bloco(q, box(-800, -44, 800, 8), "6B4428", "3A2214", 10, 360)
            for i in range(5):
                q.add(box(-640 + i * 270, 80, -430 + i * 270, 400), S("3A2214"))

    def c12(q, t):
        ju(q, t, 540, 940, .84, 0)
        banca(q, t)
        letreiro(q, 250, 560, ["ABRIL", "2025"], t, t12 + .3, "E0A93A", tam=62, ang=-5)
        letreiro(q, 540, 1450, ["na lei de igualdade:", "mulher = sexo biológico"], t, tl + .2, tam=66, ang=1.5, z=8)
    t12 = t
    C.append(Cena(t, f_tribunal, c12, [(t, dict(x=420, y=1200, perto=6, ox=-300, oy=640, rol=-3)), (tl, dict(x=540, y=960, perto=9, ox=0, oy=420, rol=0)), (tm + 1.4, dict(x=560, y=1060, perto=4, ox=360, oy=300, rol=2))], "coluna", 1, "Fonte: Suprema Corte do Reino Unido"))

    # 13 mas seguem protegidas
    t = T("Mas avisou")
    tpr = T("protegidas contra")
    ju2 = A("juiza", [(t, dict(yaw=-.4, brow=.5, gx=-.4)), (tpr, dict(yaw=.2, brow=.3, smile=.2))], fala=[(t + .3, tpr + 1.8)], semente=16)

    def c13(q, t):
        bandeira(q, "trans", 70, 760, 520, t, 0, -2)
        ju2(q, t, 720, 960, .8, 0, lambda q, F: braco(q, F, (-350, 300), (-500, 470), (-470, 160), "aberta", -8))
        banca(q, t)
        k = pulo(t, tpr)
        if k > .02:
            with em(q, 320, 1330, k, -4, 6):
                e = shape([(0, -190, 1), (90, -150), (170, -146, 1), (160, 30), (0, 190, 1), (-160, 30), (-170, -146, 1), (-90, -150)])
                q.add(Point(0, 0).buffer(360), glow("6FD0FF", 0, 0, 360, 360, .5))
                bloco(q, e, "2E7FA8", "17465F", 12, 10)
                q.add(ink([(-76, 4), (-22, 66), (84, -72)], 38, (.8, .8)), S("F4F6F3"))
    C.append(Cena(t, f_tribunal, c13, [(t, dict(x=760, y=930, perto=11, ox=360, oy=-120, rol=2)), (tpr - .2, dict(x=560, y=960, perto=5, ox=-60, oy=160, rol=0)), (tpr + 1.6, dict(x=430, y=1080, perto=6, ox=-380, oy=260, rol=-2))], "faixa", -1, "Fonte: Suprema Corte do Reino Unido"))

    # 14 dinheiro
    t = T("Por isso o boicote")
    tp_ = T("produtora executiva")
    row5 = A("rowling", [(t, dict(yaw=.3, gx=.5, gy=.4, smile=.2)), (tp_, dict(yaw=0, smile=.6, brow=.4))], semente=17)

    def c14(q, t):
        with em(q, 770, 960, 1, 0, -1):  # TV com a serie
            q.add(Point(0, 0).buffer(620), glow("4CC4EE", 0, 0, 620, 620, .45))
            bloco(q, box(-330, -230, 330, 230).buffer(-20).buffer(20), "10161C")
            q.add(box(-300, -200, 300, 200), S("14405C"))
            tela_w = q.warp
            castelo(q, 770, 1140, .42, "071722")
            q.warp = tela_w
            bloco(q, Polygon([(-60, 232), (60, 232), (110, 300), (-110, 300)]), "10161C")
        row5(q, t, 330, 1060, .7, 1)
        for i in range(12):
            u = ((t - t14) * .55 + i / 12) % 1
            x = 700 - 330 * u
            moeda(q, x + 20 * math.sin(i), 1060 - 260 * math.sin(math.pi * u) + 480 * u * u, 30, 5)
        letreiro(q, 440, 1500, ["produtora executiva"], t, tp_, "E0A93A", tam=72, ang=-2)
    t14 = t
    C.append(Cena(t, f_quarto, c14, [(t, dict(x=760, y=960, perto=9, ox=420, oy=240, rol=2)), (t + 1.9, dict(x=560, y=1010, perto=4, ox=60, oy=60)), (tp_ + 1, dict(x=410, y=1060, perto=8, ox=-340, oy=240, rol=-2))], "coluna", 1))

    # 15 quem boicota
    t = T("Quem boicota diz")
    tf = T("eu financio")
    a3 = A("ativista", [(t, dict(yaw=.1, brow=-.2)), (T("se eu assisto"), dict(yaw=-.2, brow=.3)), (tf, dict(yaw=.1, brow=-.7))], fala=[(T("se eu assisto"), T("Quem assiste responde") - .1)], semente=18)

    def c15(q, t):
        a3(q, t, 540, 930, .9, 0, lambda q, F: braco(q, F, (380, 330), (540, 560), (420, 230), "segura", 8, manga=.5))
        with em(q, 905, 1370, 1.1, 12, 4):  # controle remoto
            bloco(q, box(-34, -170, 34, 90).buffer(-10).buffer(10), "1A2228", "0B0F12", 8, 8)
            q.add(Point(0, -132).buffer(16), S("E0503A"))
            for i in range(8):
                q.add(Point(-13 + 26 * (i % 2), -84 + (i // 2) * 36).buffer(8), S("8FA6AE"))
        k = pulo(t, tf + .3)
        if k > .02:
            with em(q, 210, 640, k, -8, 5):
                q.add(Point(0, 0).buffer(132), S(INK))
                q.add(Point(0, 0).buffer(120), S("C2342C"))
                q.add(ink([(-58, -58), (58, 58)], 34, (.9, .9)), S("F4F6F3"))
                q.add(ink([(58, -58), (-58, 58)], 34, (.9, .9)), S("F4F6F3"))
    C.append(Cena(t, f_rua, c15, [(t, dict(x=620, y=940, perto=2, ox=500, oy=300, rol=3)), (T("se eu assisto") + .5, dict(x=560, y=930, perto=9, ox=90, oy=220)), (tf + 1.3, dict(x=500, y=930, perto=7, ox=-340, oy=60, rol=-2))], "faixa", -1))

    # 16 quem assiste
    t = T("Quem assiste responde")
    tsp = T("da pra separar a obra")
    f2 = A("fa", [(t, dict(yaw=-.2, brow=.2, smile=.2)), (tsp, dict(yaw=.2, brow=.5, smile=.3))], fala=[(tsp, T("E provoca") - .1)], semente=19)

    def c16(q, t):
        f2(q, t, 540, 930, .9, 0, lambda q, F: (braco(q, F, (380, 380), (460, 660), (200, 560), "segura", -20), braco(q, F, (-380, 380), (-460, 660), (-200, 560), "segura", 20)))
        with em(q, 540, 1500, 1.05, -3, 4):  # livro contra o peito
            bloco(q, box(-190, -230, 190, 230), "1E5A66", "0E2F38", 11, 90)
            q.add(box(-160, -200, 160, 200).difference(box(-152, -192, 152, 192)), S("E0A93A"))
            w = q.warp
            castelo(q, 540, 1590, .3, "0A2228", "E0A93A")
            q.warp = w
    C.append(Cena(t, f_rua, c16, [(t, dict(x=460, y=940, perto=2, ox=-500, oy=300, rol=-3)), (tsp + .5, dict(x=530, y=930, perto=9, ox=-90, oy=220)), (tsp + 2, dict(x=560, y=1000, perto=7, ox=340, oy=60, rol=2))], "coluna", 1))

    # 17 a provocacao
    t = T("E provoca")
    tx = T("pelo Twitter")
    f3 = A("fa", [(t, dict(yaw=.3, smile=.5, brow=.7, gx=.4)), (tx, dict(yaw=.35, smile=.8, brow=.9, wide=.3))], fala=[(t + .7, tx + 2.4)], semente=20)

    def c17(q, t):
        f3(q, t, 330, 990, .74, 0, lambda q, F: braco(q, F, (350, 300), (540, 560), (560, 330), "segura", 8))

        def tl(q):
            escrito(q, "Twitter", 40, "0B1216", -84)
            q.add(box(-58, 6, 58, 20), S("7F98A2"))
            q.add(box(-58, 38, 30, 52), S("7F98A2"))
            escrito(q, "BOICOTE!", 34, "B8292F", 104)
        celular(q, 800, 1040, 1.75, 7 + 2 * math.sin(t * 3), 4, tl)
    C.append(Cena(t, f_rua, c17, [(t, dict(x=350, y=960, perto=9, ox=-360, oy=-100, rol=-2)), (tx, dict(x=640, y=1010, perto=6, ox=120, oy=200, rol=1)), (tx + 1.8, dict(x=730, y=1030, perto=11, ox=380, oy=140, rol=3))], "fumaca", 1))

    # 18 Lithgow
    t = T("No meio ficou")
    tl2, tac = T("John Lithgow"), T("mas aceitou o papel")
    li = A("lithgow", [(t, dict(yaw=-.3, gx=-.3)), (tl2, dict(yaw=.1, smile=.4, brow=.4)), (T("discorda dela"), dict(yaw=-.4, brow=-.4, gx=-.5)), (tac, dict(yaw=.2, smile=.6, brow=.6))], semente=21)

    def c18(q, t):
        li(q, t, 540, 1000, .84, 0)
        p = li.pose(t)
        x = 540 + p["yaw"] * 14
        with em(q, x, 1000 - 300 + p["bob"], 1, p["roll"] * 7, 3):  # chapeu de mago
            g = shape([(-262, 0, 1), (-150, -170), (-70, -330), (50, -470, 1), (76, -330), (140, -160), (262, 0, 1), (0, 40)])
            bloco(q, g, "4B2F6B", "2A1A40", 10, 70)
            q.add(shape([(-262, -4, 1), (0, 34), (262, -4, 1), (240, -52, 1), (0, -18), (-236, -52, 1)]), S("E0A93A"))
            for a, b in ((-60, -130), (30, -230), (10, -360), (-120, -80)):
                q.add(Polygon([(a + (20 if i % 2 == 0 else 8) * math.sin(i * math.pi / 5), b - (20 if i % 2 == 0 else 8) * math.cos(i * math.pi / 5)) for i in range(10)]), S("F6CF76"))
            q.add(rim(g, -13, 5), S("38B8DE"))
        papel(q, 860, 1420, ["CONTRATO"], 7, .72, 6, t, tac)
    C.append(Cena(t, f_castelo, c18, [(t, dict(x=700, y=760, perto=0, ox=480, oy=-300, rol=3)), (tl2 + .4, dict(x=545, y=880, perto=6, ox=60, oy=260)), (T("discorda dela"), dict(x=520, y=930, perto=9, ox=-300, oy=300, rol=-2)), (tac + 1.1, dict(x=620, y=1010, perto=4, ox=-440, oy=80, rol=0))], "coluna", -1))

    # 19 Essiedu
    t = T("Paapa Essiedu")
    tas = T("assinou uma carta")
    es = A("essiedu", [(t, dict(yaw=.2, brow=.2)), (tas, dict(yaw=.2, gy=.8, gx=.3)), (T("em defesa"), dict(yaw=-.1, brow=.4, smile=.2))], semente=22)

    def c19(q, t):
        es(q, t, 470, 900, .86, 0)
        papel(q, 660, 1460, ["CARTA ABERTA", "direitos trans"], -5, .95, 4, t, t19 + .7, suave(t, tas, tas + 1.3))
    t19 = t
    C.append(Cena(t, f_castelo, c19, [(t, dict(x=440, y=900, perto=10, ox=-440, oy=200, rol=-3)), (tas, dict(x=560, y=1100, perto=6, ox=60, oy=-160)), (tas + 2.4, dict(x=600, y=1200, perto=8, ox=360, oy=-280, rol=2))], "cortina", 1, "Fonte: carta aberta de artistas, 2025"))

    # 20 Rowling debocha
    t = T("E a Rowling")
    tde, tb = T("Debochou"), T("tambem boicota")
    row6 = A("rowling", [(t, dict(yaw=-.5, gx=-.5)), (tde, dict(yaw=.2, smile=.9, brow=.6, wide=.3)), (tb, dict(yaw=-.1, smile=.8, brow=.8))], fala=[(tb - .5, tb + 3.2)], semente=23)

    def c20(q, t):
        row6(q, t, 510, 930, .88, 0, lambda q, F: braco(q, F, (380, 330), (560, 540), (440, 220), "segura", 8))
        with em(q, 875, 1230, 1.15, 6 + 3 * math.sin(t * 2.2), 4):  # taca
            g = shape([(-46, -190, 1), (46, -190, 1), (40, -60), (8, 0, 1), (-8, 0, 1), (-40, -60)])
            q.add(g.buffer(7), S(INK))
            q.add(g, S("CDE9F0"))
            q.add(g.intersection(box(-60, -130, 60, 10)), S("E9B94A"))
            for i in range(7):
                q.add(Point(-22 + (i * 17) % 44, -20 - ((t * 90 + i * 31) % 100)).buffer(5).intersection(g), S("FFF6D6"))
            bloco(q, box(-5, 0, 5, 120), "CDE9F0", None, 6)
    C.append(Cena(t, f_biblioteca, c20, [(t, dict(x=420, y=930, perto=2, ox=-460, oy=-260, rol=-3)), (tde + .3, dict(x=530, y=910, perto=11, ox=80, oy=200, rol=1)), (tb + .6, dict(x=600, y=940, perto=7, ox=330, oy=160, rol=2)), (tb + 3, dict(x=560, y=930, perto=10, ox=120, oy=-160, rol=0))], "coluna", -1, "Fonte: post dela no Twitter, 11/12/2026"))

    # 21 o que ninguem sabe
    t = T("O que ninguem sabe")
    tv = T("vira doacao")
    tbo = T("vai pro bolso")

    def c21(q, t):
        with em(q, 540, 1180, 1, 0, 0):
            g = shape([(-300, -120, 1), (300, -120, 1), (330, 230), (200, 330), (-200, 330), (-330, 230)])
            bloco(q, g, "3A2A44", "20152A", 12, 120)
            q.add(rim(g, -15, 5), S("38B8DE"))
            bloco(q, box(-320, -170, 320, -108), "4E3A5C", "2A1C36", 10, 140)
            escrito(q, "?", 330, "E0A93A", 110)
        for i in range(16):
            u = ((t - t21) * .7 + i / 16) % 1
            moeda(q, 540 + 200 * math.sin(i * 2.4) * (1 - u * .4), 320 + 720 * u * u, 36, -1)
        for i in range(8):
            u = (t - tv + .3 - i * .12) * .9
            if u > 0:
                u = min(u, 1.3)
                moeda(q, 860 + 260 * u, 1330 - 340 * math.sin(math.pi * min(1, u)) + 120 * u, 32, 4)
        letreiro(q, 300, 640, ["bolso dela?"], t, tbo, tam=62, ang=-5)
        letreiro(q, 790, 780, ["doação?"], t, tv, "E99AB3", tam=62, ang=5)
    t21 = t
    C.append(Cena(t, f_palco, c21, [(t, dict(x=540, y=700, perto=8, ox=-240, oy=-420, rol=-3)), (tbo, dict(x=520, y=1020, perto=6, ox=120, oy=60, rol=1)), (tv + .8, dict(x=600, y=1000, perto=1, ox=420, oy=300, rol=2))], "fumaca", 1))

    # 22 fecho: Nilo entre a obra e a autora
    t = T("E ai da pra")
    tq2, tc = T("de quem criou"), T("Me conta")
    h2 = A("nilo", [(t, dict(yaw=-.2, brow=.4)), (T("a magia de quem"), dict(yaw=-.5, gx=-.6, brow=.6)), (tq2, dict(yaw=.5, gx=.7, brow=.6)), (tc, dict(yaw=0, smile=.7, brow=.7))], fala=[(tc, tc + 1.6)], semente=24)
    r2 = A("rowling", [(t, dict(yaw=-.3, gx=-.4, brow=.2)), (tq2, dict(yaw=-.2, smile=.3, brow=.4))], semente=25)
    he2 = A("bia", [(t, dict(yaw=.3, gx=.4, brow=.3)), (tc, dict(yaw=.1, smile=.6))], semente=26)

    def c22(q, t):
        he2(q, t, 190, 900, .5, -3)
        r2(q, t, 895, 890, .5, -3)
        h2(q, t, 540, 1040, .8, 0, lambda q, F: braco(q, F, (340, 300), (500, 520), (330, 270), "aberta", 0))
        b = .7 + .5 * suave(t, tq2, tq2 + .8) + .12 * math.sin(t * 9)
        estrela(q, 900, 1210 + 12 * math.sin(t * 3), b, 3, .9, 8 * math.sin(t * 2))
        letreiro(q, 540, 1500, ["assiste ou boicota?"], t, tc, "E0A93A", tam=70, ang=-2, z=8)
    C.append(Cena(t, f_castelo, c22, [(t, dict(x=480, y=960, perto=8, ox=-420, oy=320, rol=-3)), (tq2, dict(x=620, y=950, perto=5, ox=300, oy=240, rol=2)), (tc + .4, dict(x=545, y=960, perto=2, ox=40, oy=120, rol=0)), (V.dur, dict(x=540, y=960, perto=6, ox=-120, oy=60, rol=0))], "coluna", -1))
    return C


CLIMA = "misterio"


def sons(V):
    T = V.T
    return ([(0.05, "pop", .4), (T("virou briga politica") + .1, "estouro", .35), (T("E a serie nem"), "sopro", .15), (T("bateu recorde"), "pop", .3), (T("ninguem discutia"), "pop", .25), (T("Discutia pessoas trans"), "pop", .3), (T("Desde 2020") + .35, "pop", .3), (T("sexo biologico e real"), "pop", .25),
             (T("abrir espacos") + .4, "pop", .25), (T("Organizacoes LGBT") + .2, "multidao", .09), (T("mulheres trans sao") - .1, "pop", .3), (T("Em 2025") + .1, "martelo", .5), (T("Em 2025") + .4, "martelo", .4),
             (T("protegidas contra"), "brilho", .2), (T("eu financio") + .3, "erro", .22), (T("pelo Twitter"), "pop", .25), (T("Debochou"), "brilho", .14), (T("Me conta"), "brilho", .22)]
            + [(T("Rowling doou") + .9 + i * .22, "moeda", .09) for i in range(8)] + [(T("Por isso o boicote") + .3 + i * .3, "moeda", .05) for i in range(8)] + [(T("O que ninguem sabe") + .2 + i * .35, "moeda", .05) for i in range(9)])
