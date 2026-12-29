"""Motor de luta 2D (Skia). Boneco de corpo inteiro com IK, camera com profundidade, efeitos de golpe.
Mundo: x para a direita, y para baixo, chao em y=0, z e profundidade (0 = plano dos personagens, maior = mais longe).
Um boneco tem perto de 480 unidades de altura; com zoom 1, 1 unidade = 1 px."""
import math
import os
import sys
from contextlib import contextmanager

sys.path.append(os.environ.get("LUTA_LIBS", os.path.expanduser("~/Library/Application Support/luta2d/libs")))
import numpy as np  # noqa: E402
import skia  # noqa: E402

W, H, FPS = 1080, 1920, 30
INK = "1B1026"
FOCO = 1000.0
sin, cos, pi = math.sin, math.cos, math.pi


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


# ---------- texto ----------
_f = {}
GIBI = os.path.expanduser("~/Library/Application Support/noir2d/fontes/Bangers-Regular.ttf")


def fonte(tam):
    if "tf" not in _f:
        _f["tf"] = skia.FontMgr().makeFromFile(GIBI, 0)
    f = skia.Font(_f["tf"], tam)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def largura(s, tam):
    return fonte(tam).measureText(s)


def escreve(c, s, x, y, tam, h="FFFFFF", borda=0, tinta=INK, meio=True, a=1.0):
    f = fonte(tam)
    x0 = x - f.measureText(s) / 2 if meio else x
    if borda:
        c.drawString(s, x0, y, f, risco(tinta, borda, a))
    c.drawString(s, x0, y, f, cheio(h, a))


def titulo(c, linhas, x, y, t, a, tam=190, h="FFD23F", ang=-4, dura=1.4, tinta=INK):
    """Palavra enorme que bate na tela."""
    if not a <= t < a + dura:
        return
    k = pulo(t, a, .16) * (1 + 1.2 * math.exp(-(t - a) * 22))
    fim = 1 - entra(t, a + dura - .12, a + dura)
    maior = max(largura(l, tam) for l in linhas)
    s = min(1, 980 / maior) * max(.01, k) * max(.01, fim)
    with em(c, x, y, s, ang):
        for i, l in enumerate(linhas):
            yy = i * tam * .95
            escreve(c, l, 10, yy + 14, tam, tinta, 34, tinta)
            escreve(c, l, 0, yy, tam, h, 26, tinta)


# ---------- camera ----------
CAM = dict(x=0, y=-300, zoom=1.0, rol=0.0, hor=0.0)


class Tela:
    impacto = False

    def __init__(self, c, cam, t):
        self.c, self.t, self.cam = c, t, {**CAM, **cam}

    def esc(self, z):
        return FOCO / max(40, FOCO / self.cam["zoom"] + z)

    @contextmanager
    def plano(self, z=0):
        c, k, s = self.c, self.cam, self.esc(z)
        c.save()
        c.translate(W / 2, H / 2)
        c.rotate(k["rol"])
        c.translate(0, k["hor"])
        c.scale(s, s)
        c.translate(-k["x"], -k["y"])
        yield c
        c.restore()

    def ponto(self, x, y, z=0):
        k, s = self.cam, self.esc(z)
        return ((x - k["x"]) * s, (y - k["y"]) * s + k["hor"])

    @contextmanager
    def lente(self):
        """Coordenadas de tela ja inclinadas, (0,0) no centro."""
        self.c.save()
        self.c.translate(W / 2, H / 2)
        self.c.rotate(self.cam["rol"])
        yield self.c
        self.c.restore()

    def ceu(self, cores, pos=None):
        with self.lente() as c:
            h = self.cam["hor"]
            c.drawRect(skia.Rect.MakeLTRB(-1600, -2000, 1600, 2000), degrade((0, h - 1100), (0, h + 60), cores, pos))

    def chao(self, longe, perto, linha=None, y=0, passo=260, a=.5, zmax=3600):
        """Piso em perspectiva de verdade, com juntas."""
        with self.lente() as c:
            h = self.ponto(0, y, zmax * 3)[1]
            c.drawRect(skia.Rect.MakeLTRB(-1600, h, 1600, 2400), degrade((0, h), (0, h + 900), [longe, perto]))
            if linha:
                zmin = -FOCO / self.cam["zoom"] + 60
                x0 = round(self.cam["x"] / passo)
                for i in range(-16, 17):
                    x = (x0 + i) * passo
                    c.drawLine(*self.ponto(x, y, zmax), *self.ponto(x, y, zmin), risco(linha, 4, a))
                z = zmin + (-zmin % passo)
                while z < zmax:
                    p = self.ponto(0, y, z)[1]
                    c.drawLine(-1600, p, 1600, p, risco(linha, max(1, 5 * self.esc(z)), a * prende(1.2 - z / zmax)))
                    z += passo * (1 if z < 900 else 2)


def caminho(ks, t):
    """Camera em Hermite: passa por todas as chaves sem parar."""
    K = [(a, {**CAM, **b}) for a, b in ks]
    T = [a for a, _ in K]
    out = {}
    for n in CAM:
        V = [b[n] for _, b in K]
        if len(T) == 1:
            out[n] = V[0]
            continue
        m = [(V[min(i + 1, len(V) - 1)] - V[max(i - 1, 0)]) / (T[min(i + 1, len(V) - 1)] - T[max(i - 1, 0)]) for i in range(len(V))]
        for i in range(1, len(V) - 1):
            if (V[i] - V[i - 1]) * (V[i + 1] - V[i]) <= 0:
                m[i] *= .2
        if t <= T[0]:
            out[n] = V[0] + .4 * m[0] * (t - T[0])
        elif t >= T[-1]:
            out[n] = V[-1] + .3 * m[-1] * min(3, t - T[-1])
        else:
            i = max(j for j in range(len(T)) if T[j] <= t)
            h = T[i + 1] - T[i]
            u = (t - T[i]) / h
            out[n] = (2 * u ** 3 - 3 * u * u + 1) * V[i] + (u ** 3 - 2 * u * u + u) * h * m[i] + (3 * u * u - 2 * u ** 3) * V[i + 1] + (u ** 3 - u * u) * h * m[i + 1]
    out["zoom"] = max(.12, out["zoom"])
    return out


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
                p[n] = v if n == "dir" or p[n] == v else p[n] + (v - p[n]) * e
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


def membro(c, a, j, b, w, h, sombra=None, w2=None):
    """Braco ou perna: traco grosso que dobra redondo."""
    q = skia.Path()
    q.moveTo(*a)
    q.cubicTo(a[0] + (j[0] - a[0]) * .75, a[1] + (j[1] - a[1]) * .75, b[0] + (j[0] - b[0]) * .75, b[1] + (j[1] - b[1]) * .75, *b)
    c.drawPath(q, risco(INK, w + 15))
    c.drawPath(q, risco(h, w))
    if sombra:
        s = skia.Path(q)
        s.offset(w * .22, w * .1)
        c.drawPath(s, risco(sombra, w * .5))


def roda(p, g):
    a = math.radians(g)
    return p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)


def boneco(c, F, p, t=0.0):
    """F: ficha. Chaves: pele, pele2, roupa, roupa2, calca, calca2, sapato, manga (cor ou None = braco nu), alto, largo, cabeca(c, F, p, t),
    atras(c, t, p) antes do corpo, peito(c, t, p), saia (cor), mao_dir(c, t, p) objeto na mao da frente, mao_esq."""
    if F.get("rim"):  # contorno de luz: a silhueta repetida em 12 direcoes, numa camada so (filtro Dilate custava segundos)
        h, F = F["rim"], {**F, "rim": None}
        g = skia.PictureRecorder()
        boneco(g.beginRecording(skia.Rect.MakeLTRB(-6000, -6000, 6000, 6000)), F, p, t)
        q = g.finishRecordingAsPicture()
        e = p["esc"] * max(1, F.get("alto", 1.0))
        c.save()
        c.clipRect(skia.Rect.MakeLTRB(p["x"] - 700 * e, p["y"] - 1000 * e, p["x"] + 700 * e, p["y"] + 500 * e))
        with camada(c, silhueta=h):
            for i in range(12):
                c.save()
                c.translate(6 * cos(i * pi / 6), 6 * sin(i * pi / 6))
                c.drawPicture(q)
                c.restore()
        c.restore()
        c.drawPicture(q)
        return
    alto, largo, R = F.get("alto", 1.0), F.get("largo", 1.0), F.get("raio", 88)
    perna, tr, br = 78 * F.get("perna", 1) * alto, 138 * alto, 72 * F.get("braco", 1) * alto
    lh = perna * 2 - 8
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
        wb, wp = F.get("wbraco", 34), F.get("wperna", 40)
        manga = F.get("manga", F["roupa"])

        def braco(lado, frente):
            o = U(lado * F.get("ombro", 40 * largo), -tr + 26)
            x, y = (p["mrx"], p["mry"]) if frente else (p["mlx"], p["mly"])
            cot, m = ik(o, (o[0] + x, o[1] + y), br, br, 1 if y > -40 or x < 0 else 1)
            if F.get("cotovelo", 1) < 0 or (frente and F.get("cot_dir", 1) < 0):
                cot, m = ik(o, (o[0] + x, o[1] + y), br, br, -1)
            membro(c, o, cot, m, wb, manga or F["pele"], F.get("roupa2") if manga else F.get("pele2"))
            obj = F.get("mao_dir" if frente else "mao_esq")
            ang = math.degrees(math.atan2(m[1] - cot[1], m[0] - cot[0]))
            if obj:
                with em(c, *m, 1, ang + (p["arma"] if frente else 0)):
                    obj(c, t, p)
            r = F.get("mao", 25)
            forma(c, oval(*m, r), F.get("luva") or F["pele"], 8, F.get("luva2") or F.get("pele2"), (-8, -6))

        def pe(lado, frente):
            o = (hip[0] + lado * 24 * largo, hip[1])
            x, y = (p["frx"], p["fry"]) if frente else (p["flx"], p["fly"])
            j, m = ik(o, (x, y - 14), perna, perna, -1)
            membro(c, o, j, m, wp, F["calca"], F.get("calca2"))
            g = math.degrees(math.atan2(m[1] - j[1], m[0] - j[0])) - 90
            with em(c, *m, 1, prende(g, -70, 70) if y < -6 else 0):
                forma(c, curva([(-24, 14, 1), (-28, -8), (-8, -20), (18, -14), (44, 0), (46, 14, 1)]), F["sapato"], 8)

        braco(-1, False)
        pe(-1, False)
        pe(1, True)
        with em(c, *hip, 1, p["lean"]):
            l = largo
            q = curva([(-34 * l, 10), (-46 * l, -tr * .4), (-50 * l, -tr + 22), (-24 * l, -tr + 2), (24 * l, -tr + 2), (50 * l, -tr + 22), (46 * l, -tr * .4), (34 * l, 10), (0, 18)]) if not F.get("barriga") else \
                curva([(-40 * l, 12), (-74 * l, -tr * .34), (-56 * l, -tr + 24), (-24 * l, -tr + 2), (24 * l, -tr + 2), (58 * l, -tr + 24), (84 * l, -tr * .32), (44 * l, 12), (0, 22)])
            if F.get("saia"):
                b = 8 * sin(t * 6)
                forma(c, curva([(-36 * l, -20, 1), (-66 * l + b, 78), (0, 90), (66 * l + b, 78), (36 * l, -20, 1)]), F["saia"], 8, F.get("roupa2"))
            forma(c, q, F["roupa"], 8, F.get("roupa2"), (-22, -4))
            if F.get("peito"):
                c.save()
                c.clipPath(q, skia.ClipOp.kIntersect, True)
                F["peito"](c, t, p)
                c.restore()
                c.drawPath(q, risco(INK, 8))
        with em(c, pesc[0] + p["cabx"], pesc[1] + p["caby"] - R * .78, 1, p["lean"] * .5 + p["cab"]):
            F["cabeca"](c, F, p, t)
        braco(1, True)
        c.restore()


def rosto(c, F, p, t, q=None):
    """Cabeca padrao, virada 3/4 para a direita. q: contorno da cabeca."""
    R = F.get("raio", 88)
    q = q or F.get("contorno") or curva([(0, -R), (R * .72, -R * .7), (R, 0), (R * .8, R * .66), (R * .2, R * .98), (-R * .5, R * .9), (-R * .95, R * .3), (-R * .92, -R * .45), (-R * .5, -R * .86)])
    if not F.get("sem_orelha"):
        forma(c, oval(-R * .8, R * .16, 17, 23), F["pele"], 8, F.get("pele2"), (-6, -4))
    forma(c, q, F["pele"], 8, F.get("pele2"), (-20, -12))
    if p.get("costas"):
        return
    fx = 20 + p["gx"] * 5
    if F.get("rosa"):
        for x in (fx - 50, fx + 50):
            c.drawPath(oval(x, 30, 15, 9), cheio(F["rosa"], .55))
    olhos(c, F, p, fx)
    n = F.get("nariz", 11)
    c.drawPath(curva([(fx + 4, 6), (fx + 8 + n, 20), (fx - 4, 24)], False), risco(INK, 7))
    boca(c, F, p, fx, 46)


def olhos(c, F, p, fx, y=-8):
    ab = 1 - prende(p["blink"])
    rx, ry = F.get("olho", (21, 26))
    ry = ry * p["olho"]
    d = F.get("dist", 33)
    for s in (-1, 1):
        x = fx + s * d
        if ab < .25:
            c.drawPath(curva([(x - rx, y + 4), (x, y + 10), (x + rx, y + 4)], False), risco(INK, 8))
        else:
            o = oval(x, y, rx, ry * ab)
            c.drawPath(o, cheio(F.get("branco", "FFFFFF")))
            c.save()
            c.clipPath(o, skia.ClipOp.kIntersect, True)
            px, py = x + p["gx"] * rx * .5 + 3, y + p["gy"] * ry * .45
            c.drawCircle(px, py, rx * .62, cheio(F.get("iris") or INK))
            if F.get("iris"):
                c.drawCircle(px, py, rx * .34, cheio(INK))
            c.drawCircle(px - rx * .2, py - rx * .25, rx * .2, cheio("FFFFFF"))
            if p["brow"] < -.1:  # palpebra de raiva
                m = s * (1 if True else 1)
                c.drawPath(poli([(x - 60, y - ry - 40), (x + 60, y - ry - 40), (x + 60, y - ry * (.45 if m < 0 else 1) * 1 + 6), (x - 60, y - ry * (1 if m < 0 else .45) + 6)]), cheio(F.get("pele")))
            c.restore()
            c.drawPath(o, risco(INK, 7))
        b, w = p["brow"], F.get("sobr", 12)
        i, e = (y - ry - 14 - b * 12 + max(0, -b) * 10, y - ry - 16 - b * 4 - max(0, -b) * 10)
        pts = [(x - s * rx * 1.05, i), (x, (i + e) / 2 - 5), (x + s * rx * 1.1, e)]
        c.drawPath(curva(pts, False), risco(F.get("pelo", INK), w))


def boca(c, F, p, fx, y):
    o, s, w = p["open"], p["smile"], 24 + p["wide"] * 14
    if o > .08:
        q = curva([(fx - w, y - s * 8, 1), (fx, y - 4 + s * 3), (fx + w, y - s * 8, 1), (fx + w * .6, y + 30 * o), (fx, y + 42 * o), (fx - w * .6, y + 30 * o)])
        c.drawPath(q, cheio("5A1226"))
        c.save()
        c.clipPath(q, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect.MakeLTRB(fx - 60, y - 24, fx + 60, y + 4 + 4 * o), cheio("FFFFFF"))
        c.drawPath(oval(fx, y + 44 * o, w * .6, 16), cheio("E0566A"))
        c.restore()
        c.drawPath(q, risco(INK, 7))
    else:
        q = skia.Path()
        q.moveTo(fx - w * .95, y - s * 8)
        q.cubicTo(fx - w * .5, y + s * 10, fx + w * .5, y + s * 10, fx + w * .95, y - s * 8)
        c.drawPath(q, risco(INK, 8))


# ---------- efeitos ----------
def lua(c, x, y, r, h="FFF0C8", h2="E9D29A", brilho=.35, partida=0.0):
    halo(c, x, y, r * 2.1, h, brilho)
    for s in ((-1, 1) if partida > 0 else (0,)):
        with em(c, x + s * partida * r * .32, y + s * partida * r * .06, 1, s * partida * 9):
            if s:
                z = [(0, -r * 1.2), (r * .12, -r * .6), (-r * .1, -r * .25), (r * .14, r * .1), (-r * .08, r * .5), (r * .05, r * 1.2)]
                c.clipPath(poli(z + [(s * r * 1.3, r * 1.2), (s * r * 1.3, -r * 1.2)]), skia.ClipOp.kIntersect, True)
            c.drawCircle(0, 0, r, cheio(h))
            for i, (a, b, k) in enumerate(((-.4, -.3, .2), (.35, -.45, .13), (.2, .2, .24), (-.35, .4, .15), (.55, .45, .1), (-.05, -.65, .09))):
                c.drawCircle(a * r, b * r, k * r, cheio(h2, .7))
            if s:
                c.drawPath(poli(z, False), risco(h2, 14))


def estrelas(c, n=70, x0=-1500, x1=1500, y0=-1900, y1=-300, h="FFFFFF", t=0):
    for i in range(n):
        x, y = x0 + acaso(i) * (x1 - x0), y0 + acaso(i, 3) * (y1 - y0)
        c.drawCircle(x, y, 1.5 + 3 * acaso(i, 5), cheio(h, .35 + .4 * abs(sin(t * 1.5 + i))))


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


def onda(c, x, y, t, a, r=600, h="FFFFFF", dura=.5, achata=.28, w=26):
    u = (t - a) / dura
    if 0 < u < 1:
        k = r * sai(u, 0, 1)
        c.drawOval(skia.Rect.MakeLTRB(x - k, y - k * achata, x + k, y + k * achata), risco(h, w * (1 - u), .9 * (1 - u)))


def cacos(c, x, y, t, a, n=14, h="8C7BB0", h2="5D4D85", r=34, forca=800, dura=1.3, sem=0, chao=0):
    u = t - a
    if not 0 <= u < dura:
        return
    for i in range(n):
        g, v = -pi * (.08 + .84 * acaso(i, sem)), forca * (.4 + .8 * acaso(i, sem + 1))
        px, py = x + cos(g) * v * u, y + sin(g) * v * u + 1500 * u * u
        if py > chao:
            py = chao
        k = r * (.4 + acaso(i, sem + 2)) * (1 - entra(u, dura * .7, dura))
        with em(c, px, py, 1, u * 500 * (acaso(i, sem + 3) - .5)):
            forma(c, poli([(-k, -k * .6), (k * .3, -k), (k, k * .2), (-k * .2, k)]), h if i % 2 else h2, 7)


def riscos(c, t, cx=W / 2, cy=H / 2, n=46, h="FFFFFF", a=.8, r0=420, w=16):
    """Linhas de velocidade saindo do centro, na tela."""
    s = int(t * 15)
    for i in range(n):
        g = 2 * pi * (i + acaso(i, s)) / n
        r = r0 * (1 + .6 * acaso(i, s + 1))
        d = w * (.4 + acaso(i, s + 2)) / r
        c.drawPath(poli([(cx + cos(g) * r, cy + sin(g) * r), (cx + cos(g + d) * 1900, cy + sin(g + d) * 1900), (cx + cos(g - d) * 1900, cy + sin(g - d) * 1900)]), cheio(h, a))


def vinheta(c, h="0A0414", a=.55):
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeRadial(skia.Point(W / 2, H / 2), 1250, [cor(h, 0), cor(h, 0), cor(h, a)], [0, .55, 1]))
    c.drawRect(skia.Rect.MakeWH(W, H), p)
    c.drawRect(skia.Rect.MakeLTRB(0, 0, W, 460), degrade((0, 0), (0, 460), [(h, a * .7), (h, 0)]))


def casa(c, x, w, h, parede, telha, t=0, janelas="FFD98A", sem=0, porta="4A3560", base=0, acesa=.6):
    """Casinha com telhado, de frente, assentada em y=base."""
    forma(c, caixa(x - w / 2, base - h, x + w / 2, base + 30), parede, 8, mistura(parede, INK, .28), (-w * .22, 0))
    forma(c, poli([(x - w / 2 - 26, base - h + 8), (x - w * .3, base - h - 90), (x + w * .3, base - h - 90), (x + w / 2 + 26, base - h + 8)]), telha, 8, mistura(telha, INK, .3), (-w * .2, 0))
    n = max(1, int(w // 130))
    for j in range(int((h - 150) // 150) + 1):
        for i in range(n):
            xx = x - w / 2 + w * (i + .5) / n
            yy = base - h + 70 + j * 150
            if yy > base - 90:
                continue
            on = acaso(i + j * 7, sem) < acesa
            forma(c, caixa(xx - 28, yy - 36, xx + 28, yy + 36, 6), janelas if on else mistura(parede, INK, .6), 7)
            c.drawLine(xx, yy - 36, xx, yy + 36, risco(INK, 5))
            c.drawLine(xx - 28, yy, xx + 28, yy, risco(INK, 5))
    if porta:
        forma(c, caixa(x - 38, base - 128, x + 38, base + 30, 8), porta, 8)


def rua(T, z, paredes, telhas, x0=-1700, passo=330, n=12, sem=0, hmin=300, hmax=560, mult=None, **k):
    """Fileira de casas num plano de profundidade."""
    with T.plano(z) as c:
        with camada(c, mult=mult):
            for i in range(n):
                casa(c, x0 + i * passo, passo * (.86 + .12 * acaso(i, sem)), hmin + (hmax - hmin) * acaso(i, sem + 1), paredes[i % len(paredes)], telhas[(i * 3 + 1) % len(telhas)], T.t, sem=sem + i, **k)


def balao(c, x, y, s, t, a, dura=2.2, tam=64, lado=1, h="FFFFFF"):
    if not a <= t < a + dura:
        return
    k = pulo(t, a, .2) * (1 - entra(t, a + dura - .12, a + dura))
    w = largura(s, tam) / 2 + 34
    with em(c, x, y, max(.01, k), -2):
        r = caixa(-w, -56, w, 40, 40)
        b = poli([(lado * w * .3, 30), (lado * w * .3 + lado * 50, 30), (lado * w * .3 + lado * 62, 92)])
        q = skia.Op(r, b, skia.PathOp.kUnion_PathOp)
        forma(c, q, h, 9)
        escreve(c, s, 0, 14, tam, INK)


__all__ = [n for n in dir() if not n.startswith("__")]


# ---------- cenario comum ----------
def piso(T, x0, x1, z0, z1, h, y=0, borda=8, linhas=0, hl=None):
    """Retangulo deitado no chao, em perspectiva."""
    with T.lente() as c:
        q = [T.ponto(x0, y, z1), T.ponto(x1, y, z1), T.ponto(x1, y, z0), T.ponto(x0, y, z0)]
        c.drawPath(poli(q), cheio(h))
        for i in range(1, linhas):
            x = x0 + (x1 - x0) * i / linhas
            c.drawLine(*T.ponto(x, y, z1), *T.ponto(x, y, z0), risco(hl or INK, 4, .4))
        if borda:
            c.drawPath(poli(q), risco(INK, borda))


GENTE = (("8A5636", "E0566A"), ("E2AC82", "3E8E8A"), ("5E3A26", "F2B544"), ("C98F68", "6C5BB5"), ("F0C09A", "D9723B"), ("7A4A30", "4C9A5A"))


def multidao(T, z, y=0, n=16, passo=150, s=1.0, pula=0.0, abaixa=0.0, mult=None, sem=0, braco=0.0, x0=None):
    """Fileira de gente ao fundo. abaixa 0-1: todo mundo se encolhe. braco 0-1: maos para cima."""
    if T.impacto:
        return
    x0 = -passo * (n - 1) / 2 if x0 is None else x0
    with T.plano(z) as c:
        with camada(c, mult=mult):
            for i in range(n):
                pele, rp = GENTE[int(acaso(i, sem) * 97) % 6]
                x = x0 + i * passo + 40 * (acaso(i, sem + 2) - .5)
                k = 1 - abaixa * .62 * prende(1.25 - .3 * acaso(i, sem + 7))
                alt = (330 + 90 * acaso(i, sem + 1)) * k
                yy = y - abs(sin(T.t * 7 + i * 1.7)) * 34 * pula
                with em(c, x, yy, s):
                    if braco > .05:
                        for l in (-1, 1):
                            b = [(l * 62, -alt + 110), (l * 100, -alt + 20), (l * (84 + 12 * sin(T.t * 9 + i)), -alt - 130 * braco)]
                            c.drawPath(curva(b, False), risco(INK, 44))
                            c.drawPath(curva(b, False), risco(pele, 30))
                    forma(c, curva([(-84, 40, 1), (-86, -alt + 150), (-40, -alt + 86), (40, -alt + 86), (86, -alt + 150), (84, 40, 1)]), rp, 8, mistura(rp, INK, .35))
                    forma(c, oval(0, -alt + 34, 62, 68), pele, 8, mistura(pele, INK, .3))
                    cab = ("2A1A22", "5A3420", "1B1420", "8A8590", "7A3A1E")[int(acaso(i, sem + 5) * 5)]
                    forma(c, curva([(-66, -alt + 32, 1), (-62, -alt - 24), (0, -alt - 50 - 24 * acaso(i, sem + 8)), (62, -alt - 24), (66, -alt + 32, 1), (30, -alt - 6), (-30, -alt - 6)]), cab, 8)
                    for l in (-1, 1):
                        c.drawCircle(l * 22, -alt + 34, 8, cheio(INK))


__all__ = [n for n in dir() if not n.startswith("__")]
