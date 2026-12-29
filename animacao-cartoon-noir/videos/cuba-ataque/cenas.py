"""Ataque dos EUA a Cuba: o que se sabe na noite de 28/12/2026. Cada lado com a propria versao, sem ferido nem morto em cena."""
from filme import *

S = flat


def cenas(V):
    T = V.T
    C = []
    A = lambda nome, ch, **k: Ator(V, nome, ch, **k)

    def porto(q, t, bat=(), quebra=0.0):
        """Galpoes no cais. bat: [(segundo, indice)] das explosoes."""
        q.warp, q.z = None, -3
        q.add(box(-900, 1330, 2000, 2400), S("0B1A22"))
        q.add(box(-900, 1330, 2000, 1338), S("38B8DE"))
        for i in range(4):
            x = 60 + i * 320
            hit = [b for b, k in bat if k == i]
            galpao(q, x, 1330, 270, 190, -3 + i * .12, suave(t, hit[0], hit[0] + .25) if hit else quebra, i)
        for b, i in bat:
            u = (t - b) / 2.6
            if 0 < u < 1.4:
                explosao(q, 60 + i * 320, 1240, 105, min(1, u), -2.2 + i * .1, i)

    # 1 gancho
    tb = T("bombardearam")

    def c1(q, t):
        porto(q, t, [(tb - .05, 1), (tb + .3, 2), (tb + .62, 0), (tb + .9, 3)])
        for i, (x, s) in enumerate(((300, 1.0), (760, .8))):
            u = (t + .15 - i * .12) / 1.5
            jato(q, x + 160 * u, 1500 - 2100 * u, s * 1.2, 5, 9 + i, 1 + .3 * math.sin(t * 50))
        impacto(q, 540, 1390, ["HAVANA", "SOB ATAQUE"], t, tb, tam=215)
    C.append(Cena(0, f_havana, c1, [(0, dict(x=560, y=1120, perto=1, ox=-420, oy=520, rol=-4)), (tb, dict(x=540, y=1150, perto=8, ox=-80, oy=340, rol=1)), (tb + 1.5, dict(x=520, y=1060, perto=2, ox=320, oy=420, rol=2))], treme=((tb, 26), (tb + .32, 20), (tb + .9, 16)), fonte="Animação ilustrativa"))

    # 2 Trump avisa
    t = T("E Trump avisou")
    tm = T("pode ter mais")
    tr = A("trump", [(t, dict(yaw=-.4, brow=-.4, gx=-.4)), (tm, dict(yaw=.1, brow=-.6, wide=-.2))], fala=[(tm - .2, tm + 1.1)], semente=1)

    def c2(q, t):
        bandeira(q, "eua", 60, 640, 420, t, 0, -3)
        bandeira(q, "eua", 800, 620, 420, t + 1, 0, -3)
        tr(q, t, 540, 930, .84, 0, lambda q, F: braco(q, F, (380, 300), (600, 420), (500, 90 + 16 * math.sin(t * 7)), "aponta", -6))
        pulpito(q, 540, 1500, 1, "2A3A55", 2)
        impacto(q, 540, 1530, ["PODE TER MAIS"], t, tm, tam=205, z=8)
    C.append(Cena(t, f_salao, c2, [(t, dict(x=440, y=1100, perto=6, ox=-360, oy=560, rol=-3)), (tm, dict(x=545, y=920, perto=11, ox=60, oy=380, rol=1)), (tm + 1, dict(x=560, y=930, perto=9, ox=280, oy=260, rol=2))], "asa", 1))

    # 3 mapa e cacas
    t = T("Foi na madrugada")
    tq, ta = T("Quatro cacas"), T("acertaram galpoes")

    def c3(q, t):
        for i in range(4):
            u = suave(t, tq - .5, ta + .7)
            x = 640 + (i % 2) * 190 - 260 * u - (i // 2) * 60
            y = 480 + (i // 2) * 170 + (i % 2) * 60 + 380 * u
            jato(q, x, y, .52, 207, 3 + i * .4, 1 + .3 * math.sin(t * 47 + i))
        letreiro(q, 470, 1420, ["SEGUNDA", "28 DE DEZEMBRO"], t, t3 + .3, "E0A93A", tam=62, ang=-4)
        letreiro(q, 560, 1600, ["4 caças F-35"], t, tq, tam=58, ang=3)
        r = 1 + .15 * math.sin(t * 7)
        with em(q, 290, 1052, r, 0, 1):
            q.add(Point(0, 0).buffer(90).difference(Point(0, 0).buffer(80)), S("FF5A3A"))
            q.add(Point(0, 0).buffer(52).difference(Point(0, 0).buffer(44)), S("FF5A3A"))
        letreiro(q, 330, 900, ["HAVANA"], t, ta, "B8292F", "F8F7EE", 54, -3)
    t3 = t
    C.append(Cena(t, f_mapa, c3, [(t, dict(x=600, y=640, perto=5, ox=420, oy=420, rol=4)), (tq + .8, dict(x=580, y=860, perto=4, ox=-60, oy=620, rol=-2)), (ta + .8, dict(x=420, y=1060, perto=12, ox=-320, oy=360, rol=-4))], "asa", -1, "Mapa ilustrativo, fora de escala"))

    # 4 galpoes e 32 bombas
    t = T("no porto da capital")
    t32 = T("Trump fala em trinta")

    def c4(q, t):
        porto(q, t, [(t4 - 1.6, 0), (t4 + .15, 1), (t4 + .6, 2), (t4 + 1.0, 3)])
        n = int(round(32 * suave(t, t32 - .25, t32 + 1.1)))
        letreiro(q, 540, 620, ["%d bombas" % n], t, t32, "E0A93A", tam=112, ang=-3)
        letreiro(q, 560, 760, ["segundo Trump"], t, t32 + .5, tam=54, ang=2)
        q.warp, q.z = None, 13  # guindaste perto da lente
        q.add(Polygon([(-330, 2400), (-250, 300), (-190, 300), (-170, 2400)]), S("04090D"))
        for i in range(9):
            q.add(ink([(-320 + i * 6, 2200 - i * 210), (-180, 2090 - i * 210)], 22, (1, 1)), S("04090D"))
        q.add(Polygon([(-300, 330), (560, 250), (560, 290), (-300, 400)]), S("04090D"))
    t4 = t
    C.append(Cena(t, f_havana, c4, [(t, dict(x=330, y=1180, perto=11, ox=-460, oy=160, rol=-3)), (t32, dict(x=560, y=980, perto=3, ox=60, oy=340, rol=0)), (t32 + 1.8, dict(x=600, y=930, perto=1, ox=380, oy=460, rol=2))], "fumaca", 1, treme=((t + .15, 18), (t + .62, 14), (t + 1, 12)), fonte="Fonte: CBS, NBC e entrevista de Trump à Fox"))

    # 5 o motivo
    t = T("O motivo segundo")
    td = T("drones de ataque")
    tr2 = A("trump", [(t, dict(yaw=.4, gx=.5, brow=-.2)), (td, dict(yaw=.5, gx=.7, gy=-.4, brow=.6))], fala=[(T("ali Cuba"), T("Mas Cuba nega") - .2)], semente=2)

    def c5(q, t):
        drone(q, 720, 660 + 22 * math.sin(t * 2.4), 1.05, 5 * math.sin(t * 1.7), 1, t)
        drone(q, 960, 1130 + 16 * math.sin(t * 2 + 2), .6, -6, -2, t)
        tr2(q, t, 300, 1080, .7, 2, lambda q, F: braco(q, F, (340, 300), (560, 420), (560, 60), "aponta", 14))
    C.append(Cena(t, f_hangar, c5, [(t, dict(x=330, y=1060, perto=10, ox=-360, oy=200, rol=-2)), (td, dict(x=600, y=820, perto=7, ox=120, oy=420, rol=2)), (T("capazes de") + 1, dict(x=560, y=900, perto=2, ox=460, oy=300, rol=0))], "coluna", 1, "Versão do governo dos EUA"))

    # 6 Cuba nega
    t = T("Mas Cuba nega")
    tn = T("nao tem arma ofensiva")
    ca = A("canel", [(t, dict(yaw=.2, brow=-.4)), (T("O presidente Miguel"), dict(yaw=-.2, brow=-.1)), (tn, dict(yaw=.2, brow=-.5))], fala=[(t, t + 1), (tn - .4, T("O governo cubano") - .2)], semente=3)

    def c6(q, t):
        bandeira(q, "cuba", 40, 620, 460, t, 0, -3)
        bandeira(q, "cuba", 800, 640, 420, t + 1.4, 0, -3)
        ca(q, t, 540, 940, .84, 0, lambda q, F: braco(q, F, (-380, 300), (-580, 460), (-470, 120 + 22 * math.sin(t * 5)), "aberta", -10))
        pulpito(q, 540, 1510, 1, "4A2420", 2)
        letreiro(q, 430, 1500, ["Miguel Díaz-Canel"], t, T("Miguel"), tam=62, ang=-2, z=8)
    C.append(Cena(t, f_salao_cuba, c6, [(t, dict(x=640, y=920, perto=9, ox=380, oy=300, rol=3)), (T("Miguel") + .5, dict(x=545, y=1010, perto=5, ox=40, oy=460, rol=0)), (tn + .6, dict(x=520, y=920, perto=11, ox=-300, oy=260, rol=-2)), (T("O governo cubano"), dict(x=500, y=950, perto=7, ox=-460, oy=120, rol=-1))], "asa", -1, "Versão do governo de Cuba"))

    # 7 uma pessoa ferida
    t = T("O governo cubano fala")
    cu = A("cubana", [(t, dict(yaw=.5, gx=.7, brow=.7)), (T("uma pessoa ferida"), dict(yaw=.2, gx=.2, brow=.5, smile=-.3))], semente=4)

    def c7(q, t):
        q.warp, q.z = None, -4
        explosao(q, 860, 1130, 120, .82 + .04 * math.sin(t), -4, 3)
        cu(q, t, 400, 980, .82, 0)
        letreiro(q, 510, 1480, ["1 pessoa ferida,", "segundo Cuba"], t, T("uma pessoa ferida"), tam=60, ang=-2)
        q.warp, q.z = None, 13  # moldura da janela
        q.add(Polygon([(-500, 200), (-60, 200), (-20, 2300), (-500, 2300)]), S("050B0F"))
        q.add(box(-500, 1830, 1700, 2500), S("050B0F"))
        q.add(box(-500, 1830, 1700, 1838), S("2E8FB4"))
    C.append(Cena(t, f_havana, c7, [(t, dict(x=520, y=980, perto=3, ox=460, oy=60, rol=2)), (T("uma pessoa ferida"), dict(x=450, y=960, perto=9, ox=0, oy=160)), (T("E as provas") - .1, dict(x=470, y=1010, perto=7, ox=-280, oy=220, rol=-2))], "coluna", 1, "Número da noite de 28/12"))

    # 8 as provas
    t = T("E as provas")
    tf, tni = T("Trump mostrou fotos"), T("mas a imprensa")
    tr3 = A("trump", [(t, dict(yaw=-.3, brow=.3)), (tf, dict(yaw=.4, gx=.6, smile=.4, brow=.4)), (tni, dict(yaw=-.4, gx=-.6, brow=-.6))], semente=5)

    def microfones(q, t):
        q.warp, q.z = None, 12
        for i, (x, a) in enumerate(((40, 16), (330, 6), (760, -8), (1050, -18))):
            with em(q, x, 1640 + 14 * math.sin(t * 2 + i), 1.25, a, 12 + i * .1):
                bloco(q, box(-22, 40, 22, 700), "10181E", "05090C", 8, 6)
                bloco(q, box(-62, -20, 62, 60), ("8E1B22", "1F4A8A", "2F6B4A", "8A6A2A")[i], INK, 8, 24)
                bloco(q, affinity.scale(Point(0, -84).buffer(70), .82, 1.1), "26323A", "10181E", 8, 14)

    def c8(q, t):
        tr3(q, t, 380, 960, .8, 0, lambda q, F: braco(q, F, (370, 300), (560, 520), (440, 330), "segura", 0))
        k = pulo(t, tf)
        if k > .02:
            with em(q, 815, 1050, k, 6 + 2 * math.sin(t * 2.5), 4):
                bloco(q, box(-210, -250, 210, 250), "EFE6CF", None, 10)
                q.add(box(-180, -220, 180, 150), S("1C3A48"))
                w = q.warp
                drone(q, 800, 1020, .42, 10, 4.6, t)
                q.warp = w
                q.z = 5
                if t > tni:
                    for g in (ink([(-120, -160), (120, 90)], 1, (1, 1)),):
                        q.add(g, S(INK))
                    escrito(q, "?", 330, "E0503A", 0)
        letreiro(q, 740, 1300, ["não confirmado"], t, tni + 1.0, "B8292F", "F8F7EE", 66, -3, 9)
        microfones(q, t)
    C.append(Cena(t, f_salao, c8, [(t, dict(x=520, y=980, perto=0, ox=-460, oy=420, rol=-3)), (tf + .3, dict(x=600, y=980, perto=6, ox=60, oy=260, rol=0)), (tni + 1, dict(x=700, y=1020, perto=9, ox=360, oy=160, rol=2))], "coluna", -1, "Fonte: NBC, ABC"))

    # 9 ele admitiu
    t = T("Perguntaram se Cuba")
    tad = T("Ele admitiu")
    tr4 = A("trump", [(t, dict(yaw=-.5, gx=-.7, brow=.4)), (t + 1.6, dict(yaw=-.3, gx=-.5, brow=.1, wide=-.4)), (tad, dict(yaw=.2, gx=.4, brow=-.2, wide=-.4)), (tad + .8, dict(yaw=.35, gx=.6, brow=.3, smile=-.4))], semente=6)

    def c9(q, t):
        tr4(q, t, 560, 930, 1.0, 0)
        microfones(q, t)
        if t < tad - .25:
            balao(q, 370, 560, "Cuba anunciou ataque?", t, t9 + .3, lado=1, tam=42)
    t9 = t
    C.append(Cena(t, f_salao, c9, [(t, dict(x=430, y=940, perto=3, ox=-420, oy=-200, rol=-2)), (tad - .3, dict(x=560, y=900, perto=10, ox=-40, oy=160)), (tad + 1.3, dict(x=580, y=880, perto=15, ox=220, oy=240, rol=2))], "cortina", 1, "Fonte: entrevista coletiva, via CNBC"))

    # 10 Maduro
    t = T("So que isso")
    tj, tma = T("Em janeiro"), T("Nicolas Maduro")
    ma = A("maduro", [(t, dict(yaw=.2, brow=-.2, gy=.3)), (tma, dict(yaw=-.2, brow=-.5, gx=-.3))], semente=7)

    def c10(q, t):
        k = suave(t, tj - .3, tj + .4)
        if k > 0:
            ma(q, t, 560, 1000, .78, 0)
            for sx in (-1, 1):  # dois soldados em silhueta
                q.warp, q.z = None, 1.5
                x = 560 + sx * 430
                q.add(shape([(x - 230, 2100, 1), (x - 210, 1330), (x - 110, 1230), (x + 110, 1230), (x + 210, 1330), (x + 230, 2100, 1)]), S("070D11"))
                q.add(shape([(x - 130, 1080, 1), (x - 128, 930), (x, 840), (x + 128, 930), (x + 130, 1080, 1), (x + 70, 1250), (x - 70, 1250)]), S("070D11"))
                q.add(ink([(x + 30, 850), (x + 124, 930), (x + 132, 1080)], 8), S("38B8DE"))
        letreiro(q, 540, 1500, ["JANEIRO DE 2026"], t, tj, "E0A93A", tam=74, ang=-3)
    C.append(Cena(t, f_palco, c10, [(t, dict(x=540, y=620, perto=2, ox=520, oy=-160, rol=4)), (tj, dict(x=540, y=780, perto=7, ox=160, oy=200, rol=1)), (tma + .6, dict(x=560, y=980, perto=9, ox=-280, oy=260, rol=-2))], "coluna", -1))

    # 11 petroleo
    t = T("e Cuba perdeu")
    tw = T("Depois Washington")

    def c11(q, t):
        x = 560 + 210 * (t - t11) if t < tw else 560 + 210 * (tw - t11)
        navio(q, x - 150, 1210 + 9 * math.sin(t * 2), .85, 0)
        q.warp, q.z = None, 1
        for i in range(9):
            a = -200 + i * 190 + 24 * math.sin(t * 1.6 + i)
            q.add(ink([(a, 1290 + (i % 3) * 60), (a + 100, 1278 + (i % 3) * 60), (a + 210, 1290 + (i % 3) * 60)], 12), S("2E8FB4"))
        k = pulo(t, tw + .3)
        if k > .02:  # barreira
            with em(q, 540, 1500, k, 0, 5):
                bloco(q, box(-640, -60, 640, 60), "EFE6CF")
                for i in range(-6, 7):
                    q.add(Polygon([(i * 110 - 50, 60), (i * 110 + 10, -60), (i * 110 + 66, -60), (i * 110 + 6, 60)]).intersection(box(-640, -60, 640, 60)), S("C2342C"))
                for sx in (-1, 1):
                    bloco(q, box(sx * 420 - 24, 60, sx * 420 + 24, 500), "3A464E", "18222A", 9, sx * 420 + 6)
            letreiro(q, 540, 860, ["BLOQUEIO DE", "COMBUSTÍVEL"], t, tw + .6, "B8292F", "F8F7EE", 84, -3)
    t11 = t
    C.append(Cena(t, f_mar, c11, [(t, dict(x=420, y=1180, perto=9, ox=-420, oy=80, rol=-3)), (tw - .2, dict(x=560, y=1120, perto=3, ox=60, oy=380, rol=1)), (tw + 1.9, dict(x=540, y=1060, perto=5, ox=380, oy=460, rol=2))], "asa", 1))

    # 12 apagao
    t = T("A ilha teve apagao")
    tap = T("atras de apagao")
    cu2 = A("cubana", [(t, dict(yaw=.1, brow=.5, tela=0)), (tap, dict(yaw=-.2, brow=.2, smile=-.4, gy=.4, tela=0))], semente=8)

    def c12(q, t):
        ac = 1 if t < t12 + .55 or t12 + .75 < t < t12 + .95 or t12 + 1.2 < t < t12 + 1.3 else 0
        if ac:
            q.warp, q.z = None, -7
            for i in range(60):
                x, y = -300 + (i * 197) % 1700, 960 + (i * 83) % 480
                q.add(box(x, y, x + 15, y + 24), S("F2C35B"))
        fl = .85 + .15 * math.sin(t * 13) * math.sin(t * 7)
        q.warp, q.z = None, 3
        cu2(q, t, 540, 960, .82, 0, lambda q, F: braco(q, F, (360, 320), (430, 640), (170, 560), "segura", -22, manga=.5))
        with em(q, 610, 1470, 1.2, 0, 4):
            q.add(Point(0, -160).buffer(620), glow("FF9A3A", 0, -160, 620 * fl, 620 * fl, .36))
            bloco(q, box(-34, -90, 34, 150), "EFE6CF", "A9906A", 8, 6)
            q.add(shape([(0, -230 * fl - 10, 1), (30, -140), (0, -92, 1), (-30, -140)]), S("FFB347"))
            q.add(shape([(0, -180 * fl, 1), (15, -130), (0, -98, 1), (-15, -130)]), S("FFF3C4"))
    t12 = t
    C.append(Cena(t, f_apagao, c12, [(t, dict(x=640, y=1010, perto=0, ox=420, oy=300, rol=2)), (tap, dict(x=560, y=1010, perto=8, ox=0, oy=160)), (tap + 1.2, dict(x=560, y=1050, perto=11, ox=-260, oy=60, rol=-2))], "coluna", 1))

    # 13 rompimento
    t = T("Agora Cuba rompeu")
    tdi = T("mandou os diplomatas")
    ca2 = A("canel", [(t, dict(yaw=.3, brow=-.5)), (tdi, dict(yaw=.5, gx=.7, brow=-.6))], semente=9)
    di = A("senador", [(t, dict(yaw=-.3, brow=.2)), (tdi, dict(yaw=.5, gx=.6, brow=.5, smile=-.4))], semente=10)

    def c13(q, t):
        u = suave(t, t13 + .3, tdi + 1.2)
        bandeira(q, "eua", 640, 560 + 330 * u, 360, t, 0, -4, mastro=False)
        q.warp, q.z = None, -4.2
        q.add(box(626, 440, 644, 1700), S("6E7C84"))
        x = 760 + 200 * suave(t, tdi, tdi + 2.4)
        di(q, t, x, 1040 + 8 * abs(math.sin(t * 6)), .6, 0)
        with em(q, x + 120, 1590 + 8 * abs(math.sin(t * 6)), 1, 4 * math.sin(t * 6), 2):  # mala
            bloco(q, box(-150, -100, 150, 110).buffer(-16).buffer(16), "7A4B2A", "4A2A14", 10, 50)
            q.add(ink([(-50, -104), (-46, -150), (46, -150), (50, -104)], 18, (1, 1)), S(INK))
            q.add(box(-150, -10, 150, 6), S("3A2010"))
        ca2(q, t, 270, 1010, .7, 3, lambda q, F: braco(q, F, (340, 300), (540, 420), (640, 250), "aponta", 74))
    t13 = t
    C.append(Cena(t, f_embaixada, c13, [(t, dict(x=640, y=720, perto=5, ox=320, oy=520, rol=3)), (tdi - .2, dict(x=420, y=960, perto=6, ox=-120, oy=260, rol=0)), (tdi + 2.2, dict(x=640, y=1080, perto=4, ox=-460, oy=160, rol=-2))], "asa", -1, "Fonte: chanceler de Cuba, via NBC e PBS"))

    # 14 Brasil
    t = T("E o mundo se")
    tbr = T("O Brasil condenou")
    lu = A("lula", [(t, dict(yaw=-.4, gx=-.5, brow=-.1)), (tbr, dict(yaw=.1, brow=-.5))], semente=11)

    def c14(q, t):
        bandeira(q, "brasil", 60, 640, 470, t, 0, -3)
        lu(q, t, 610, 960, .84, 0, lambda q, F: braco(q, F, (-370, 300), (-560, 480), (-460, 190 + 18 * math.sin(t * 5)), "aponta", -8))
        letreiro(q, 540, 1470, ["Brasil: condena"], t, tbr, "1F8A4A", "F8F7EE", 76, -3)
    C.append(Cena(t, f_onu, c14, [(t, dict(x=540, y=780, perto=-2, ox=-420, oy=480, rol=-3)), (tbr, dict(x=570, y=930, perto=8, ox=80, oy=260, rol=1)), (tbr + 1.3, dict(x=560, y=960, perto=6, ox=360, oy=160, rol=2))], "coluna", 1, "Fonte: nota do Itamaraty"))

    # 15 Mexico, Russia, ONU
    t = T("Mexico e Russia")
    to = T("O chefe da ONU")
    gu = A("guterres", [(t, dict(yaw=-.3, brow=0)), (to, dict(yaw=.1, brow=.3))], fala=[(to + .5, T("Ja o governo") - .2)], semente=12)

    def c15(q, t):
        bandeira(q, "mexico", 40, 620, 400, t, 0, -2)
        bandeira(q, "russia", 700, 620, 400, t + 1, 0, -2)
        gu(q, t, 540, 960, .82, 0)
        pulpito(q, 540, 1510, 1, "1E4A66", 2, "9FD0E4")
        letreiro(q, 540, 1490, ["“violação do", "direito internacional”"], t, T("violacao do direito"), tam=64, ang=-2, z=8)
    C.append(Cena(t, f_onu, c15, [(t, dict(x=420, y=720, perto=5, ox=-380, oy=420, rol=-2)), (to, dict(x=620, y=860, perto=5, ox=160, oy=420, rol=2)), (T("violacao do direito") + 1, dict(x=545, y=1000, perto=7, ox=-240, oy=300, rol=0))], "coluna", -1, "Fonte: Guterres no Twitter, via PBS"))

    # 16 Argentina
    t = T("Ja o governo da")

    def c16(q, t):
        bandeira(q, "argentina", 130, 820, 860, t, -2, 0)
        letreiro(q, 560, 1330, ["Argentina: apoia"], t, T("apoiou") - .2, "74ACDF", "0B1C2A", 82, -3)
    C.append(Cena(t, f_onu, c16, [(t, dict(x=360, y=860, perto=9, ox=-420, oy=340, rol=-4)), (T("apoiou"), dict(x=560, y=980, perto=4, ox=120, oy=260, rol=1)), (T("apoiou") + .8, dict(x=580, y=1000, perto=5, ox=320, oy=160, rol=2))], "asa", 1, "Fonte: NBC"))

    # 17 Miami
    t = T("Em Miami")
    ex = A("exilado", [(t, dict(yaw=-.2, smile=.9, open=.7, brow=.9, tela=.1)), (t + 1.4, dict(yaw=.3, smile=1, open=.9, brow=1, wide=.3, tela=.1))], semente=13)

    def c17(q, t):
        bandeira(q, "cuba", 80, 660, 420, t * 1.4, -8 + 5 * math.sin(t * 5), -1)
        bandeira(q, "eua", 740, 640, 400, t * 1.4, 7 + 5 * math.sin(t * 5 + 1), -1)
        pu = 26 * abs(math.sin(t * 6))
        ex(q, t, 540, 1010 - pu, .8, 1, lambda q, F: (braco(q, F, (380, 300), (580, 260), (540, -120), "punho", 0, manga=.5), braco(q, F, (-380, 300), (-580, 260), (-540, -120), "punho", 0, manga=.5)))
        q.warp, q.z = None, 13
        for i in range(6):
            x = -160 + i * 270
            y = 1720 - 30 * abs(math.sin(t * 6 + i))
            q.add(Point(x, y).buffer(115), S("06060F"))
            if i in (0, 1, 4, 5):  # bracos so nas pontas, longe do rosto
                q.add(ink([(x + 90, y + 120), (x + 130, y - 60), (x + 120, y - 170)], 52, (.9, .7)), S("06060F"))
            q.add(box(x - 180, y + 100, x + 180, 2500).buffer(30), S("06060F"))
    C.append(Cena(t, f_miami, c17, [(t, dict(x=420, y=1010, perto=2, ox=-460, oy=440, rol=-4)), (t + 1.4, dict(x=560, y=980, perto=8, ox=80, oy=320, rol=1)), (T("Em Havana") - .1, dict(x=600, y=960, perto=5, ox=380, oy=360, rol=3))], "coluna", 1))

    # 18 Havana protesta
    t = T("Em Havana")
    tpr = T("na frente da")
    cu3 = A("cubana", [(t, dict(yaw=.3, brow=-.7, open=.7)), (tpr, dict(yaw=-.2, brow=-.8, open=.8, wide=.2))], semente=14)

    def c18(q, t):
        bandeira(q, "cuba", 720, 700, 430, t, 5, -1)
        placa(q, 215, 700, ["CUBA", "SOBERANA"], -6 + 3 * math.sin(t * 4), .9, -1, tam=72, cabo=800)
        cu3(q, t, 540, 1020, .8, 1, lambda q, F: braco(q, F, (370, 300), (560, 260), (500, -90 + 40 * math.sin(t * 7)), "punho", 0, manga=.5))
        q.warp, q.z = None, 13
        for i in range(6):
            x = -120 + i * 270
            y = 1730 + 14 * math.sin(t * 5 + i)
            q.add(Point(x, y).buffer(115), S("04090D"))
            q.add(box(x - 180, y + 100, x + 180, 2500).buffer(30), S("04090D"))
    C.append(Cena(t, f_embaixada, c18, [(t, dict(x=640, y=980, perto=3, ox=460, oy=400, rol=3)), (tpr, dict(x=540, y=980, perto=8, ox=-40, oy=300, rol=0)), (T("Dentro dos") - .1, dict(x=480, y=940, perto=5, ox=-420, oy=340, rol=-3))], "coluna", -1, "Fonte: PBS"))

    # 19 Congresso
    t = T("Dentro dos Estados")
    tde = T("Democratas e alguns")
    tr5 = A("trump", [(t, dict(yaw=0, brow=-.4, wide=-.3)), (tde, dict(yaw=-.3, gx=-.8, brow=.3, wide=-.4)), (tde + 1.6, dict(yaw=.3, gx=.8, brow=.3, wide=-.4))], semente=15)
    s1 = A("senadora", [(t, dict(yaw=.4, gx=.5)), (tde, dict(yaw=.5, gx=.6, brow=-.5))], fala=[(tde, tde + 1.5)], semente=16)
    s2 = A("senador", [(t, dict(yaw=-.4, gx=-.5)), (tde + 1, dict(yaw=-.5, gx=-.6, brow=-.4))], fala=[(tde + 1.5, T("E cuidado") - .2)], semente=17)

    def c19(q, t):
        tr5(q, t, 540, 900, .6, 0)
        s1(q, t, 200, 1080, .62, 1.5)
        s2(q, t, 890, 1090, .62, 3)
        letreiro(q, 540, 1500, ["e o Congresso?"], t, T("por que o Congresso"), "E0A93A", tam=76, ang=-2, z=8)
    C.append(Cena(t, f_congresso, c19, [(t, dict(x=540, y=700, perto=-2, ox=-380, oy=640, rol=-3)), (tde, dict(x=380, y=980, perto=7, ox=-160, oy=240, rol=-1)), (tde + 2, dict(x=700, y=990, perto=7, ox=220, oy=200, rol=2)), (T("E cuidado") - .1, dict(x=560, y=1000, perto=2, ox=420, oy=300, rol=1))], "coluna", 1))

    # 20 video falso
    t = T("E cuidado com")
    tv, tir = T("Um video que"), T("misseis do Ira")
    cu4 = A("fa", [(t, dict(yaw=.3, gx=.7, brow=.4, tela=1)), (tv, dict(yaw=.4, gx=.8, open=.4, brow=.9, tela=1)), (tir, dict(yaw=.2, gx=.5, brow=-.5, tela=1))], semente=18)

    def c20(q, t):
        cu4(q, t, 280, 1000, .7, 0)

        def tl(q):
            q.add(box(-78, -158, 78, 158), S("0C1B38"))
            for i in range(7):
                a = ((t * .5 + i * .37) % 1)
                x, y = -70 + (i * 41) % 130, -150 + 190 * a
                q.add(ink([(x - 24, y - 46), (x, y)], 7, (.05, 1)), S("FFB347"))
                q.add(Point(x, y).buffer(5), S("FFF3C4"))
            for i in range(6):
                q.add(box(-78 + i * 27, 92 - (i * 31) % 40, -78 + i * 27 + 24, 158), S("050B14"))
            q.add(Polygon([(-15, -20), (22, 0), (-15, 20)]), S("F4F6F3", .75))
        celular(q, 745, 1010, 2.0, 5, 3, tl)
        letreiro(q, 740, 960, ["FALSO"], t, tir - .5, "C2342C", "F8F7EE", 128, -14, 8)
        letreiro(q, 660, 1480, ["é de 2024: Irã x Israel"], t, tir + .6, tam=62, ang=-1, z=8)
    C.append(Cena(t, f_quarto, c20, [(t, dict(x=340, y=980, perto=7, ox=-440, oy=100, rol=-3)), (tv + .6, dict(x=660, y=1000, perto=9, ox=100, oy=240, rol=1)), (tir, dict(x=700, y=1010, perto=11, ox=260, oy=160, rol=3)), (T("O que falta") - .1, dict(x=580, y=1060, perto=4, ox=420, oy=260, rol=1))], "fumaca", -1, "Fonte: nota da comunidade no Twitter"))

    # 21 o que falta saber
    t = T("O que falta")
    ttr = T("E Trump vai atacar")
    tr6 = A("trump", [(t, dict(yaw=.5, gx=.6, brow=-.4)), (ttr, dict(yaw=.1, gx=0, brow=-.6))], semente=19)
    ca3 = A("canel", [(t, dict(yaw=-.5, gx=-.6, brow=-.4)), (ttr, dict(yaw=-.5, gx=-.7, brow=-.3))], semente=20)

    def c21(q, t):
        drone(q, 540, 610 + 18 * math.sin(t * 2.5), .72, 6 * math.sin(t * 2), -1, t)
        tr6(q, t, 250, 1040, .72, 0)
        ca3(q, t, 830, 1050, .72, 1.5)
        k = pulo(t, t21 + .5)
        if k > .02:
            with em(q, 540, 1480, k * (1 + .04 * math.sin(t * 6)), 0, 7):
                q.add(Point(0, 0).buffer(150), S(INK))
                q.add(Point(0, 0).buffer(136), S("E0A93A"))
                escrito(q, "?", 250, "14181C", 0)
    t21 = t
    C.append(Cena(t, f_palco, c21, [(t, dict(x=540, y=700, perto=5, ox=-360, oy=460, rol=-3)), (ttr - .4, dict(x=560, y=980, perto=2, ox=200, oy=260, rol=2)), (ttr + 1.3, dict(x=330, y=1010, perto=9, ox=-240, oy=180, rol=-1))], "coluna", 1))

    # 22 fecho
    t = T("As informacoes sao")
    tco = T("conta aqui")
    cu5 = A("cubana", [(t, dict(yaw=-.1, brow=.2, tela=.8)), (tco, dict(yaw=.1, brow=.6, smile=.3, tela=.8))], fala=[(tco, tco + 1.8)], semente=21)

    def c22(q, t):
        cu5(q, t, 540, 960, .86, 0, lambda q, F: braco(q, F, (380, 330), (520, 600), (380, 330), "segura", 4, manga=.5))
        celular(q, 905, 1330, 1.05, 8, 4, costas=True)
        letreiro(q, 540, 1500, ["atualizado: 28/12, noite"], t, t22 + .3, "E0A93A", tam=58, ang=-2, z=8)
    t22 = t
    C.append(Cena(t, f_havana, c22, [(t, dict(x=640, y=960, perto=2, ox=440, oy=260, rol=3)), (tco, dict(x=550, y=940, perto=8, ox=0, oy=180)), (V.dur, dict(x=540, y=950, perto=5, ox=-300, oy=240, rol=-2))], "asa", -1))
    return C


CLIMA = "tensao"


def sons(V):
    T = V.T
    tb, tp = T("bombardearam"), T("no porto da capital")
    return [(0, "jato", .3), (tb - .05, "estouro", .5), (tb + .3, "estouro", .4), (tb + .9, "estouro", .35), (T("Quatro cacas") - .3, "jato", .2), (T("acertaram galpoes"), "pop", .3),
            (tp + .15, "estouro", .4), (tp + .6, "estouro", .32), (tp + 1, "estouro", .3), (T("Trump fala em trinta"), "pop", .3), (T("Miguel"), "pop", .25), (T("uma pessoa ferida"), "pop", .25),
            (T("Trump mostrou fotos"), "pop", .3), (T("mas a imprensa") + 1, "erro", .16), (T("Em janeiro"), "pop", .3), (T("Depois Washington") + .3, "martelo", .4), (T("A ilha teve apagao") + .55, "apaga", .35),
            (T("A ilha teve apagao") + 1.3, "apaga", .3), (T("O Brasil condenou"), "pop", .28), (T("violacao do direito"), "pop", .28), (T("apoiou") - .2, "pop", .28), (T("Em Miami"), "multidao", .13), (T("Em Havana"), "multidao", .13),
            (T("por que o Congresso"), "pop", .28), (T("misseis do Ira") - .5, "erro", .26), (T("O que falta") + .5, "pop", .28)]
