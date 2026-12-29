"""Papel e tinta (Skia): formas com sombra dura e filete de luz, boneco de corpo inteiro, roupas, rostos, efeitos.
Unidades: 480 = uma pessoa de 1,75 m. y para baixo, pe em y=0. O boneco nasce virado para a direita."""
from mundo import *  # noqa: F401,F403

INK = "140B1E"


# ---------- cor e tinta ----------
def cor(h, a=1.0):
    if isinstance(h, int):
        return h
    return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(max(0, min(1, a)) * 255))


def mistura(a, b, k):
    A, B = [int(a[i:i + 2], 16) for i in (0, 2, 4)], [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return "%02X%02X%02X" % tuple(int(round(x + (y - x) * max(0, min(1, k)))) for x, y in zip(A, B))


def cheio(h, a=1.0):
    return skia.Paint(AntiAlias=True, Color=cor(h, a))


def risco(h, w, a=1.0, ponta="r"):
    return skia.Paint(AntiAlias=True, Color=cor(h, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=skia.Paint.kRound_Join,
                      StrokeCap=skia.Paint.kRound_Cap if ponta == "r" else skia.Paint.kButt_Cap)


def degrade(p0, p1, cores, pos=None, a=1.0):
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeLinear([skia.Point(*p0), skia.Point(*p1)], [cor(*k) if isinstance(k, tuple) else cor(k, a) for k in cores], pos))
    return p


def halo(c, x, y, r, h, a=.6, soma=True, meio=0.0):
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeRadial(skia.Point(x, y), max(1, r), [cor(h, a), cor(h, a * .45), cor(h, 0)], [meio, meio + (1 - meio) * .4, 1]))
    if soma:
        p.setBlendMode(skia.BlendMode.kPlus)
    c.drawCircle(x, y, max(1, r), p)


# ---------- formas ----------
def poli(pts, fecha=True):
    q = skia.Path()
    q.moveTo(*pts[0])
    for p in pts[1:]:
        q.lineTo(*p)
    if fecha:
        q.close()
    return q


def curva(pts, fecha=True):
    """Catmull-Rom. Ponto com 3o valor = quina viva."""
    P, n = pts, len(pts)
    q = skia.Path()
    q.moveTo(P[0][0], P[0][1])
    for i in range(n if fecha else n - 1):
        a, b = P[i], P[(i + 1) % n]
        z = P[i - 1] if (fecha or i > 0) else a
        d = P[(i + 2) % n] if (fecha or i + 2 < n) else b
        k = 1 / 6
        ca = (a[0], a[1]) if len(a) > 2 else (a[0] + (b[0] - z[0]) * k, a[1] + (b[1] - z[1]) * k)
        cb = (b[0], b[1]) if len(b) > 2 else (b[0] - (d[0] - a[0]) * k, b[1] - (d[1] - a[1]) * k)
        q.cubicTo(*ca, *cb, b[0], b[1])
    if fecha:
        q.close()
    return q


def oval(x, y, rx, ry=None):
    q = skia.Path()
    q.addOval(skia.Rect.MakeLTRB(x - rx, y - (ry or rx), x + rx, y + (ry or rx)))
    return q


def caixa(a, b, c, d, r=0):
    q = skia.Path()
    q.addRoundRect(skia.Rect.MakeLTRB(min(a, c), min(b, d), max(a, c), max(b, d)), r, r)
    return q


def forma(c, q, h, borda=8, sombra=None, desl=(-16, -10), tinta=INK, luz=None):
    """Preenche, sombreia de um lado com borda dura e contorna."""
    c.drawPath(q, cheio(h))
    if sombra or luz:
        c.save()
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        if sombra:
            s = skia.Path(q)
            s.offset(*desl)
            c.save()
            c.clipPath(s, skia.ClipOp.kDifference, True)
            c.drawPath(q, cheio(sombra))
            c.restore()
        if luz:
            s = skia.Path(q)
            s.offset(-desl[0] * .55, -desl[1] * .55)
            c.save()
            c.clipPath(s, skia.ClipOp.kDifference, True)
            c.drawPath(q, cheio(luz))
            c.restore()
        c.restore()
    if borda:
        c.drawPath(q, risco(tinta, borda))


@contextmanager
def em(c, x=0, y=0, s=1.0, ang=0.0, sx=1.0, sy=1.0):
    c.save()
    c.translate(x, y)
    c.rotate(ang)
    c.scale(s * sx, s * sy)
    yield c
    c.restore()


@contextmanager
def camada(c, silhueta=None, a=1.0, mult=None, modo=None):
    """Desenha num papel separado. silhueta: tudo vira uma cor so. mult: cor da luz da cena."""
    p = skia.Paint(AntiAlias=True)
    p.setAlphaf(max(0, min(1, a)))
    if silhueta:
        p.setColorFilter(skia.ColorFilters.Blend(cor(silhueta), skia.BlendMode.kSrcIn))
    elif mult:
        p.setColorFilter(skia.ColorFilters.Blend(cor(mult), skia.BlendMode.kModulate))
    if modo:
        p.setBlendMode(modo)
    c.saveLayer(None, p)
    yield c
    c.restore()


# ---------- tempo ----------
def prende(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def suave(t, a, b):
    u = prende((t - a) / max(1e-6, b - a))
    return u * u * (3 - 2 * u)


def sai(t, a, b):
    """Comeca rapido e freia."""
    u = prende((t - a) / max(1e-6, b - a))
    return 1 - (1 - u) ** 3


def entra(t, a, b):
    u = prende((t - a) / max(1e-6, b - a))
    return u ** 3


def pulo(t, a, d=.3):
    u = (t - a) / d
    return 0.0 if u <= 0 else 1.0 if u >= 1 else 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2


def chave(t, *ks):
    """Valor entre chaves (segundo, valor), suave."""
    if t <= ks[0][0]:
        return ks[0][1]
    for (a, x), (b, y) in zip(ks, ks[1:]):
        if t < b:
            return x + (y - x) * suave(t, a, b)
    return ks[-1][1]


def acaso(i, s=0):
    return (sin(i * 127.1 + s * 311.7) * 43758.5453) % 1


# ---------- boneco ----------
P0 = dict(x=0, y=0, dir=1, esc=1.0, rot=0, lean=0, hip=0, sq=1.0, mrx=46, mry=96, mlx=-34, mly=100, frx=34, fry=0, flx=-34, fly=0, cab=0, cabx=0, caby=0,
          open=0, smile=0, brow=0, blink=0, gx=0, gy=0, arma=0, olho=1.0, wide=0)


class Ator:
    """Alvos de pose no tempo; cada troca dura d segundos e passa um pouco do ponto."""

    def __init__(self, ficha, chaves, base=None, fala=(), semente=0):
        self.F, self.b, self.fala, self.sem = ficha, {**P0, **(base or {})}, fala, semente
        self.k, cur = [], dict(self.b)
        for item in chaves:
            t, d, dur = (item + (.22,))[:3]
            cur = {**cur, **d}
            self.k.append((t, dict(cur), dur))

    def pose(self, t, voz=None):
        p = dict(self.k[0][1])
        for t0, alvo, d in self.k[1:]:
            if t < t0:
                break
            u = prende((t - t0) / max(1e-6, d))
            e = 1 + 1.6 * (u - 1) ** 3 + .6 * (u - 1) ** 2 if u < 1 else 1
            for n, v in alvo.items():
                p[n] = v if n == "dir" or not isinstance(v, (int, float)) or not isinstance(p[n], (int, float)) or p[n] == v else p[n] + (v - p[n]) * e
        r = sin(t * 2.6 + self.sem)
        p["hip"] += 2.5 * r
        p["mry"] += 2 * r
        p["mly"] += 2 * r
        per = 2.4 + .8 * sin(self.sem * 1.7 + 1)
        d = abs(((t + self.sem * .61) % per) - .1)
        if d < .1:
            p["blink"] = max(p["blink"], 1 - d / .1)
        if voz and any(a <= t < b for a, b in self.fala):
            p["open"] = max(p["open"], .1 + .8 * voz(t))
        return p

    def __call__(self, c, t, voz=None, **k):
        p = self.pose(t, voz)
        p.update(k)
        boneco(c, self.F, p, t)


def corre(t, vel=11, amp=1.0):
    """Passos de corrida: canais de pe e de mao."""
    a = t * vel
    return dict(frx=62 * amp * cos(a), fry=-46 * amp * max(0, sin(a)), flx=-62 * amp * cos(a), fly=-46 * amp * max(0, -sin(a)), hip=-10 * amp * abs(sin(a)),
                mrx=-54 * amp * cos(a) + 20, mry=60, mlx=54 * amp * cos(a) + 20, mly=60, lean=10 * amp)


def ik(a, b, l1, l2, lado):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) + 1e-6
    m = l1 + l2 - .5
    if d > m:
        b = (a[0] + dx * m / d, a[1] + dy * m / d)
        dx, dy, d = b[0] - a[0], b[1] - a[1], m
    k = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    h = math.sqrt(max(0, l1 * l1 - k * k)) * lado
    return (a[0] + dx * k / d - dy * h / d, a[1] + dy * k / d + dx * h / d), b


def fumaca(c, x, y, t, a, n=9, r=70, h="C9BEDD", h2="9C8DBB", dura=1.1, sem=0, sobe=120, esp=1.0):
    u = (t - a) / dura
    if not 0 < u < 1:
        return
    B = []
    for i in range(n):
        g = acaso(i, sem) * 2 * pi
        d = r * (1.1 + 2.2 * acaso(i, sem + 1)) * (1 - (1 - u) ** 3) * esp
        B.append((x + cos(g) * d, y - abs(sin(g)) * d * .7 - sobe * u * acaso(i, sem + 2), r * (.5 + .7 * acaso(i, sem + 4)) * (1 - u ** 2.2) * min(1, u * 9)))
    for a_, b_, k in B:
        c.drawCircle(a_, b_, k + 5, cheio(INK))
    for a_, b_, k in B:
        c.drawCircle(a_, b_, k, cheio(h2))
    for a_, b_, k in B:
        c.drawCircle(a_ - k * .16, b_ - k * .2, k * .74, cheio(h))


def estouro(c, x, y, t, a, r=190, h="FFF6D8", h2="FFC23A", dura=.26, sem=0, n=11):
    """Estrela de impacto."""
    u = (t - a) / dura
    if not 0 <= u < 1:
        return
    k = r * (.55 + .75 * sai(u, 0, .5)) * (1 - entra(u, .4, 1))
    halo(c, x, y, k * 2.4, h2, .6)
    for e, hh in ((1.0, INK), (.93, h2), (.62, h)):
        q = []
        for i in range(n * 2):
            g = i * pi / n + sem + u * .3
            d = k * e * ((.8 + .5 * acaso(i, sem)) if i % 2 == 0 else .34)
            q.append((x + cos(g) * d, y + sin(g) * d))
        c.drawPath(poli(q), cheio(hh))


def faiscas(c, x, y, t, a, n=22, h="FFD85A", dura=.6, forca=620, sem=0, w=9):
    u = t - a
    if not 0 <= u < dura:
        return
    for i in range(n):
        g, v = acaso(i, sem) * 2 * pi, forca * (.35 + .9 * acaso(i, sem + 2))
        f = lambda s: (x + cos(g) * v * s * (1 - .5 * s), y + sin(g) * v * s * (1 - .5 * s) + 700 * s * s)
        k = 1 - u / dura
        c.drawLine(*f(u), *f(max(0, u - .07)), risco(h, w * k + 1))


def rastro(c, x, y, r, g0, g1, h="FFFFFF", h2="FFC23A", w=70, a=1.0):
    """Lua crescente do golpe, de g0 a g1 graus."""
    if abs(g1 - g0) < 2 or a <= 0:
        return
    n = 18
    A = [math.radians(g0 + (g1 - g0) * i / n) for i in range(n + 1)]
    fora = [(x + cos(k) * r, y + sin(k) * r) for k in A]
    for ww, hh in ((w, h2), (w * .5, h)):
        dentro = [(x + cos(k) * (r - ww * sin(i / n * pi * .5) ** 1.5), y + sin(k) * (r - ww * sin(i / n * pi * .5) ** 1.5)) for i, k in enumerate(A)]
        c.drawPath(poli(fora + dentro[::-1]), cheio(hh, a))


# ---------- formas do estilo ----------
_l = [-1]  # de que lado vem a luz, ja no espelho do boneco
LUZ = "FFF3D2"
_sil = [None, None]  # sombra viva: cor da sombra e dos olhos


def escuro(h, k=.52):
    return mistura("%02X%02X%02X" % tuple(int(int(h[i:i + 2], 16) * k) for i in (0, 2, 4)), "2A1650", .22)


def peca(c, q, h, som=10, luz=2.8, borda=4.0, s=None, tinta=INK, dy=-.35):
    """A forma basica: cor, sombra dura do lado de la, filete de luz do lado de ca, contorno fino."""
    l, fora = _l[0], isinstance(q, list)
    q = q[0] if fora else q
    if _sil[0]:
        c.drawPath(q, cheio(_sil[0]))
        c.drawPath(q, risco(_sil[0], borda + 2))
        return
    if fora and borda:
        c.drawPath(q, risco(tinta, borda * 1.7))
        borda = 0
    c.drawPath(q, cheio(h))
    if som or luz:
        c.save()
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        if som:
            k = skia.Path(q)
            k.offset(l * som, som * dy)
            c.save()
            c.clipPath(k, skia.ClipOp.kDifference, True)
            c.drawPath(q, cheio(s or escuro(h)))
            c.restore()
        if luz:
            k = skia.Path(q)
            k.offset(-l * (luz + borda * .5), (luz + borda * .5) * .75)
            c.save()
            c.clipPath(k, skia.ClipOp.kDifference, True)
            c.drawPath(q, cheio(LUZ))
            c.restore()
        c.restore()
    if borda:
        c.drawPath(q, risco(tinta, borda))


def tubo(P, w0, w1=None):
    """Membro que afina: um gomo por trecho e um disco por junta, tudo no mesmo sentido. Vai numa lista para a peca contornar por fora."""
    w1 = w0 if w1 is None else w1
    n, q = len(P), skia.Path()
    q.setFillType(skia.PathFillType.kWinding)
    larg = [(w0 + (w1 - w0) * i / (n - 1)) / 2 for i in range(n)]
    for i, (x, y) in enumerate(P):
        q.addCircle(x, y, larg[i])
        if i + 1 < n:
            X, Y = P[i + 1]
            d = math.hypot(X - x, Y - y) + 1e-6
            a, b = -(Y - y) / d, (X - x) / d
            q.addPath(poli([(x - a * larg[i], y - b * larg[i]), (X - a * larg[i + 1], Y - b * larg[i + 1]), (X + a * larg[i + 1], Y + b * larg[i + 1]), (x + a * larg[i], y + b * larg[i])]))
    return [q]


def osso(a, j, b, n=14, k=.82):
    c1, c2 = (a[0] + (j[0] - a[0]) * k, a[1] + (j[1] - a[1]) * k), (b[0] + (j[0] - b[0]) * k, b[1] + (j[1] - b[1]) * k)
    out = []
    for i in range(n + 1):
        u = i / n
        v = 1 - u
        out.append(tuple(v ** 3 * a[z] + 3 * v * v * u * c1[z] + 3 * v * u * u * c2[z] + u ** 3 * b[z] for z in (0, 1)))
    return out


def mao(c, x, y, ang, tipo, h, s=1.0):
    """ang: direcao do antebraco em graus. tipo: solta, punho, aberta, aponta."""
    h = _sil[0] or h
    with em(c, x, y, s, ang):
        if tipo == "punho":
            peca(c, curva([(-13, -13), (8, -16), (20, -9), (21, 8), (9, 15), (-12, 12)]), h, 6, 2.4, 4)
            for i in range(3):
                c.drawLine(12, -7 + i * 7, 20, -6 + i * 6.4, risco(INK, 2.6))
            c.drawPath(curva([(-3, 8), (8, 4), (12, 10)], False), risco(INK, 2.8))
            return
        D = {"solta": ((-8, 24, 17), (-3, 28, 10), (3, 28, 3), (8, 24, -6)), "aberta": ((-12, 24, -34), (-5, 31, -12), (4, 31, 8), (11, 25, 27)), "aponta": ((-9, 36, 0),)}[tipo]
        dd = [((-2, y0 * .8), (l, y0 + math.tan(math.radians(g)) * l * .5)) for y0, l, g in D]
        dd.append(((-4, 6 if tipo != "aberta" else 10), (9, 20) if tipo != "aberta" else (10, 27)) if tipo != "aponta" else ((0, -10), (12, -15)))
        for a, b in dd:
            c.drawLine(*a, *b, risco(INK, 12.5))
        c.drawPath(oval(0, 0, 15, 14), risco(INK, 5))
        for a, b in dd:
            c.drawLine(*a, *b, risco(h, 8))
        if tipo == "aponta":
            peca(c, curva([(-13, -13), (8, -14), (17, -6), (17, 9), (7, 14), (-12, 12)]), h, 6, 0, 4)
            return
        c.drawPath(oval(0, 0, 15, 14), cheio(h))
        c.drawPath(oval(_l[0] * -3, 5, 11, 8), cheio(escuro(h, .72), .5))


def roda(p, g):
    a = math.radians(g)
    return p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)


P0.update(mrx=20, mry=150, mlx=-26, mly=152, frx=22, flx=-20, yaw=.6, md=None, me=None, aceso=1, costas=0, sem_coroa=0, sono=0)


def boneco(c, F, p, t=0.0, lado=-1):
    """Ficha: pele, cabelo, roupa, manga (cor; None = braco nu; 'curta'), calca, sapato, cabeca(c, F, p, t), peito(c, t, p, q), atras(c, t, p), saia,
    casaco (aberto na frente), mao_dir(c, t, p), mao_esq(c, t, p), alto, largo, barriga, braco, perna, raio."""
    alto, l = F.get("alto", 1.0), F.get("largo", 1.0)
    perna, tr, br = 109 * F.get("perna", 1) * alto, 128 * alto * F.get("tronco", 1), 82 * F.get("braco", 1) * alto
    lh = perna * 2 - 2
    antes = _l[0]
    _l[0] = lado * p["dir"]
    wb, wp = F.get("wbraco", 25), F.get("wperna", 33)
    with em(c, p["x"], p["y"], p["esc"], 0, p["dir"] / math.sqrt(p["sq"]), p["sq"]):
        hip = (0, -lh + p["hip"])
        c.save()
        if p["rot"]:
            c.translate(0, hip[1])
            c.rotate(p["rot"])
            c.translate(0, -hip[1])
        U = lambda x, y: (hip[0] + roda((x, y), p["lean"])[0], hip[1] + roda((x, y), p["lean"])[1])
        pesc = U(0, -tr)
        if F.get("atras"):
            with em(c, *pesc, 1, p["lean"]):
                F["atras"](c, t, p)
        manga = F.get("manga", F["roupa"])

        def braco(sd, frente):
            o = U(sd * F.get("ombro", 37 * l), -tr + 17)
            x, y = (p["mrx"], p["mry"]) if frente else (p["mlx"], p["mly"])
            vira = -1 if (F.get("cotovelo", 1) < 0 or (frente and F.get("cot_dir", 1) < 0)) else 1
            cot, m = ik(o, (o[0] + x, o[1] + y), br, br, vira)
            P = osso(o, cot, m)
            ang = math.degrees(math.atan2(m[1] - cot[1], m[0] - cot[0]))
            tipo = (p["md"] if frente else p["me"]) or F.get("mao", "solta" if y > 60 else "punho")
            obj = F.get("mao_dir" if frente else "mao_esq")
            pele, hm = F["pele"], (F.get("luva_d") if frente else None) or F.get("luva") or F["pele"]
            if not (obj and F.get("obj_frente")) and obj:
                with em(c, *m, 1, ang + (p["arma"] if frente else 0)):
                    obj(c, t, p)
            em_mao = (m[0] + cos(math.radians(ang)) * 11, m[1] + sin(math.radians(ang)) * 11)
            mao(c, *em_mao, ang, tipo, hm, F.get("tmao_d", F.get("tmao", 1.0)) if frente else F.get("tmao", 1.0))
            if manga in (None, "curta"):
                peca(c, tubo(P, wb * .92, wb * .74), pele, 7)
            if manga == "curta":
                peca(c, tubo(P[:7], wb * 1.22, wb * 1.25), F["roupa"], 8)
            elif manga:
                peca(c, tubo(P, wb * 1.12, wb), manga, 8)
                if F.get("punho"):
                    peca(c, tubo(P[-2:], wb * 1.12, wb * 1.12), F["punho"], 6, 0, 4)
            if F.get("bracadeira") and frente:
                F["bracadeira"](c, P)

        def pe(sd, frente):
            o = (hip[0] + sd * 15 * l, hip[1])
            x, y = (p["frx"], p["fry"]) if frente else (p["flx"], p["fly"])
            j, m = ik(o, (x, y - 15), perna, perna, -1)
            g = math.degrees(math.atan2(m[1] - j[1], m[0] - j[0])) - 90
            with em(c, *m, F.get("tpe", 1.0), prende(g, -70, 70) if y < -6 else 0):
                peca(c, curva([(-22, 15, 1), (-25, 4), (-14, -9), (14, -9), (40, 0), (52, 15, 1)]), F["sapato"], 7, 3, 4.6, dy=-.7)
            cal = F["calca"]
            nu = F.get("perna_nua")
            peca(c, tubo(osso(o, j, m), wp * (1.02 if not nu else .74), wp * (.86 if not nu else .56)), F["pele"] if nu else cal, 9)
            if nu:
                peca(c, tubo(osso(o, j, m)[:7], wp * 1.2, wp * 1.25), cal, 9)

        braco(-1, False)
        pe(-1, False)
        pe(1, True)
        with em(c, *hip, 1, p["lean"]):
            if F.get("saia"):
                b = 7 * sin(t * 5)
                y1 = F.get("bainha", 92)
                peca(c, curva([(-33 * l, -26, 1), (-46 * l + b * .4, y1 * .5), (-58 * l + b, y1, 1), (0, y1 + 12), (58 * l + b, y1, 1), (46 * l + b * .4, y1 * .5), (33 * l, -26, 1)]), F["saia"], 17)
            if F.get("barriga"):
                q = curva([(-34 * l, 14), (-52 * l, -tr * .3), (-46 * l, -tr + 18), (-20 * l, -tr), (20 * l, -tr), (47 * l, -tr + 18), (66 * l, -tr * .32), (40 * l, 16), (0, 24)])
            else:
                q = curva([(-33 * l, 12), (-39 * l, -tr * .4), (-44 * l, -tr + 18), (-20 * l, -tr), (20 * l, -tr), (45 * l, -tr + 18), (41 * l, -tr * .4), (34 * l, 12), (0, 18)])
            peca(c, tubo([(0, -tr - 14), (0, -tr + 10)], 30 * F.get("pescoco", 1)), F["pele"], 9, 0)
            peca(c, q, F["roupa"], 17)
            if F.get("peito"):
                c.save()
                c.clipPath(q, skia.ClipOp.kIntersect, True)
                F["peito"](c, t, p)
                c.restore()
                c.drawPath(q, risco(INK, 4.6))
            if F.get("gola"):
                F["gola"](c, t, p, tr)
        with em(c, pesc[0] + p["cabx"], pesc[1] + p["caby"] - F.get("raio", 47) * 1.12, F.get("raio", 47) / 47, p["lean"] * .4 + p["cab"]):
            F["cabeca"](c, F, p, t)
        braco(1, True)
        c.restore()
    _l[0] = antes


# ---------- cabeca (raio 47; 3/4 virada para a direita; yaw 0 = de frente, 1 = quase perfil) ----------
CRANIO = [(0, -48), (30, -39), (46, -10), (44, 18), (30, 42), (4, 51), (-24, 45), (-43, 20), (-46, -10), (-31, -38)]


def rosto(c, F, p, t):
    q = curva(F.get("cranio") or CRANIO)
    if _sil[0]:
        c.drawPath(q, cheio(_sil[0]))
        if _sil[1] and not p.get("costas"):
            olho_sombra(c, p)
        return
    yaw = p["yaw"]
    ox = -44 + 16 * yaw
    if not F.get("sem_orelha") and not p.get("costas"):
        if yaw < .35:
            peca(c, oval(45, 6, 9, 13), F["pele"], 4, 0, 4)
        peca(c, F["pele"] and oval(-45, 6, 9, 13), F["pele"], 4, 2, 4)
    peca(c, q, F["pele"], 17)
    if p.get("costas"):
        return
    if yaw >= .35 and not F.get("sem_orelha"):
        peca(c, oval(ox - 3, 8, 9, 13), F["pele"], 4, 0, 4)
        c.drawPath(curva([(ox - 5, 2), (ox + 1, 6), (ox - 3, 14)], False), risco(INK, 2.4))
    fx = 24 * yaw + p["gx"] * 3
    c.save()
    c.clipPath(q, skia.ClipOp.kIntersect, True)
    if F.get("rosa"):
        for s in (-1, 1):
            c.drawPath(oval(fx + s * 25, 20, 9, 5.5), cheio(F["rosa"], .5))
    if F.get("barba"):
        F["barba"](c, F, p, t, fx)
    boca(c, F, p, fx + 1, 29)
    olhos(c, F, p, fx)
    c.restore()
    k = .35 + yaw * .65
    n = F.get("nariz", 1.0)
    N = curva([(fx - 3, -4, 1), (fx + 15 * n * k + 3, 10), (fx + 12 * n * k + 2, 17), (fx - 5, 16, 1)]) if not F.get("narigao") else curva([(fx - 2, -4), (fx + 24 * k, 4), (fx + 26 * k, 17), (fx - 2, 18)])
    peca(c, N, F["pele"], 4, 0, 0)
    c.drawPath(curva([(fx - 1, -4, 1), (fx + 15 * n * k + 3, 10), (fx + 12 * n * k + 2, 17), (fx - 5, 16, 1)], False), risco(INK, 3.6))
    if F.get("bigode"):
        F["bigode"](c, F, p, t, fx)


def olho_sombra(c, p):
    """So olhos (e boca, se aberta) acesos dentro da sombra."""
    h, fx, ab = _sil[1], 20 * p["yaw"], max(.08, 1 - prende(p["blink"]))
    for s in (-1, 1):
        b = p["brow"]
        q = oval(fx + s * 16, -6, 11, 13 * ab * p["olho"])
        c.save()
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        c.drawPath(q, cheio(h))
        if b < -.1:  # corte bravo
            a, e = (-4, 14) if s > 0 else (14, -4)
            c.drawPath(poli([(fx + s * 16 - 14, -34), (fx + s * 16 + 14, -34), (fx + s * 16 + 14, -22 + a * -b), (fx + s * 16 - 14, -22 + e * -b)]), cheio(_sil[0]))
        c.restore()
    o, m = p["open"], p["smile"]
    if o > .1 or abs(m) > .3:
        w = 18 + 8 * max(0, m)
        if m < .3:
            c.drawPath(oval(fx, 27, 10, 3 + 11 * o), cheio(h))
            return
        c.drawPath(curva([(fx - w, 22 - m * 7, 1), (fx, 24 + m * 5), (fx + w, 22 - m * 7, 1), (fx, 28 + m * 9 + 18 * o)]), cheio(h))


def sombra_viva(c, F, p, t, a=.86, h="1C0F38", olho="FFE9A8", extra=None):
    """O boneco inteiro como sombra, com olhos acesos."""
    antes = list(_sil)
    _sil[:] = [h, olho]
    q = skia.Paint()
    q.setAlphaf(a)
    c.saveLayer(None, q)
    boneco(c, {**F, "peito": None, "gola": None, "rosa": None}, {**P0, **p}, t)
    if extra:
        extra(c)
    c.restore()
    _sil[:] = antes


def olhos(c, F, p, fx, y=-6):
    ab = 1 - prende(p["blink"])
    rx, ry = F.get("olho", (13, 16))
    ry *= p["olho"]
    yaw = p["yaw"]
    for s in (-1, 1):
        x = fx + s * F.get("dist", 14.5)
        r = rx * (1 - .16 * yaw if s > 0 else 1)
        o = oval(x, y, r, max(1, ry * ab))
        if ab < .2:
            c.drawPath(curva([(x - r, y + 1), (x, y + 6), (x + r, y + 1)], False), risco(INK, 4))
        else:
            c.drawPath(o, cheio(F.get("branco", "FFFFFF")))
            c.save()
            c.clipPath(o, skia.ClipOp.kIntersect, True)
            px, py, z = x + p["gx"] * r * .5 + 1.5 * yaw, y + p["gy"] * ry * .5, r * .5 * F.get("pupila", 1) * (1 if p["wide"] < .5 else .72)
            c.drawCircle(px, py, z, cheio(F.get("iris", "4A2A18")))
            c.drawCircle(px, py, z * .62, cheio("0E0612"))
            c.drawCircle(px - z * .35, py - z * .45, z * .36, cheio("FFFFFF"))
            f = max(0, -p["brow"]) * .5 + F.get("palpebra", 0) + max(0, p.get("sono", 0)) * .5
            if f > .05:
                d = 9 * max(0, -p["brow"])
                a, b = (y - ry + 2 * ry * f - (d if s < 0 else -d) * .5, y - ry + 2 * ry * f + (d if s < 0 else -d) * .5)
                pp = poli([(x - 40, y - 60), (x + 40, y - 60), (x + 40, b), (x - 40, a)])
                c.drawPath(pp, cheio(escuro(F["pele"], .8)))
                c.drawLine(x - 40, a, x + 40, b, risco(INK, 3.4))
            c.restore()
            c.drawPath(o, risco(INK, 2.8))
            if F.get("cilio"):
                for k in (0, 1):
                    c.drawLine(x + s * r * (.75 + .1 * k), y - ry * (.65 - .35 * k), x + s * (r + 6), y - ry * (1.0 - .45 * k), risco(INK, 3.2))
        b = p["brow"]
        i, e = y - ry - 8 - b * 7 + max(0, -b) * 4, y - ry - 9 - b * 3 - max(0, -b) * 9
        c.drawPath(curva([(x - s * r * .95, i), (x, (i + e) / 2 - 3), (x + s * r * 1.05, e)], False), risco(F.get("pelo", INK), F.get("sobr", 6)))


def boca(c, F, p, fx, y):
    o, s, w = p["open"], p["smile"], 14 + p["wide"] * 6
    if _sil[0]:
        return
    if o > .08:
        q = curva([(fx - w, y - s * 5, 1), (fx, y - 3 + s * 2), (fx + w, y - s * 5, 1), (fx + w * .65, y + 15 * o), (fx, y + 21 * o), (fx - w * .65, y + 15 * o)])
        c.drawPath(q, cheio("4A0E20"))
        c.save()
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect.MakeLTRB(fx - 40, y - 16, fx + 40, y + 1 + 2 * o), cheio("FFFFFF"))
        c.drawPath(oval(fx, y + 23 * o, w * .6, 9), cheio("D4505F"))
        c.restore()
        c.drawPath(q, risco(INK, 3.6))
    else:
        q = skia.Path()
        q.moveTo(fx - w * .95, y - s * 6)
        q.cubicTo(fx - w * .5, y + s * 6, fx + w * .5, y + s * 6, fx + w * .95, y - s * 6)
        c.drawPath(q, risco(INK, 4))


def bigodao(h, w=30, cai=1.0):
    def f(c, F, p, t, fx):
        y = 21 - 2 * p["open"]
        peca(c, curva([(fx + 2, y - 4), (fx + w * .55, y - 1), (fx + w, y + 8 * cai, 1), (fx + w * .5, y + 9), (fx + 2, y + 5), (fx - w * .5, y + 9), (fx - w * .92, y + 8 * cai, 1), (fx - w * .5, y - 1)]), h, 0, 0, 3.2)
    return f


def barbona(h):
    def f(c, F, p, t, fx):
        c.drawPath(curva([(-52, 4, 1), (-32, 14), (fx - 22, 16), (fx, 13), (fx + 22, 16), (52, 0, 1), (50, 60, 1), (-50, 60, 1)]), cheio(h))
        c.drawPath(curva([(-52, 4, 1), (-32, 14), (fx - 22, 16), (fx, 13), (fx + 22, 16), (52, 0, 1)], False), risco(INK, 3))
    return f


def cab_curto(cabelo, topo=0, extra=None):
    """Cabelo rente ou topete."""
    def f(c, F, p, t):
        rosto(c, F, p, t)
        if p.get("costas"):
            peca(c, curva([(0, -53), (34, -42), (49, -8), (44, 20), (20, 30), (-20, 30), (-46, 20), (-50, -8), (-34, -42)]), cabelo, 16)
        elif cabelo:
            y = p["yaw"]
            peca(c, curva([(-46 + 12 * y, 6, 1), (-51, -8), (-36, -44 - topo * .4), (0, -55 - topo), (34, -44 - topo * .6), (48, -14, 1), (34, -26), (8, -29), (-18, -25), (-32 + 10 * y, -8, 1)]), cabelo, 13)
        if extra:
            extra(c, F, p, t)
    return f


def cab_coque(cabelo, faixa=None):
    def f(c, F, p, t):
        peca(c, oval(-22, -58, 21, 19), cabelo, 8)
        rosto(c, F, p, t)
        if p.get("costas"):
            peca(c, curva([(0, -53), (34, -42), (49, -8), (44, 24), (0, 40), (-46, 24), (-50, -8), (-34, -42)]), cabelo, 16)
            return
        peca(c, curva([(-38, 10, 1), (-51, -4), (-38, -42), (0, -55), (34, -44), (49, -10, 1), (22, -30), (-8, -26), (-28, -6)]), cabelo, 13)
    return f


# ---------- texto e tela ----------
_ft = {}
_FD = os.path.expanduser("~/Library/Application Support/")


def fonte(tam, qual="titulo"):
    if qual not in _ft:
        if qual == "titulo":
            _ft[qual] = skia.FontMgr().makeFromFile(_FD + "noir2d/fontes/Bangers-Regular.ttf", 0)
        else:
            b = skia.FontMgr().makeFromFile(_FD + "luta2d/fontes/Montserrat.ttf", 0)
            v = skia.FontArguments.VariationPosition.Coordinates([skia.FontArguments.VariationPosition.Coordinate(int.from_bytes(b"wght", "big"), 800.0)])
            a = skia.FontArguments()
            a.setVariationDesignPosition(skia.FontArguments.VariationPosition(v))
            _ft[qual] = b.makeClone(a)
    f = skia.Font(_ft[qual], tam)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def escreve(c, s, x, y, tam, h="FFFFFF", borda=0, tinta=INK, a=1.0, qual="titulo"):
    f = fonte(tam, qual)
    x -= f.measureText(s) / 2
    if borda:
        c.drawString(s, x, y, f, risco(tinta, borda, a))
    c.drawString(s, x, y, f, cheio(h, a))


def titulo(c, linhas, x, y, t, a, tam=190, h="FFD23F", ang=-4, dura=1.4):
    if not a <= t < a + dura:
        return
    k = pulo(t, a, .16) * (1 + 1.2 * math.exp(-(t - a) * 22))
    fim = 1 - entra(t, a + dura - .12, a + dura)
    s = min(1, 980 / max(fonte(tam).measureText(l) for l in linhas)) * max(.01, k) * max(.01, fim)
    with em(c, x, y, s, ang):
        for i, l in enumerate(linhas):
            escreve(c, l, 10, i * tam * .95 + 14, tam, INK, 34)
            escreve(c, l, 0, i * tam * .95, tam, h, 26)


def riscos(c, t, x=W / 2, y=H / 2, h="FFFFFF", n=60, r0=520, a=.8):
    """Linhas de velocidade fechando no golpe."""
    for i in range(n):
        g = (i + acaso(i, int(t * 24))) * 2 * pi / n
        r = r0 * (.8 + .7 * acaso(i, int(t * 24) + 3))
        w = .006 + .016 * acaso(i, 7)
        c.drawPath(poli([(x + cos(g) * r, y + sin(g) * r), (x + cos(g - w) * 1500, y + sin(g - w) * 1500), (x + cos(g + w) * 1500, y + sin(g + w) * 1500)]), cheio(h, a))


def vinheta(c, a=.42, h="0A0418"):
    p = skia.Paint()
    p.setShader(skia.GradientShader.MakeRadial(skia.Point(W / 2, H / 2), 1250, [cor(h, 0), cor(h, 0), cor(h, a)], [0, .55, 1]))
    c.drawRect(skia.Rect.MakeWH(W, H), p)
