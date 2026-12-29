"""Motor de filme do cartoon noir: tempo pela voz, camera que nunca para, troca de cena por objeto que cruza a lente.

blender -b -P filme.py -- PASTA_DO_VIDEO SAIDA quadros 40 300 900      (prova: quadros soltos, 540x960)
blender -b -P filme.py -- PASTA_DO_VIDEO SAIDA filme INICIO FIM        (sequencia em 1080x1920)

A pasta do video tem palavras.json, som/voz.wav e cenas.py com uma funcao cenas(V) que devolve a lista de Cena."""
import importlib.util
import json
import os
import re
import sys
import unicodedata
import wave

sys.dont_write_bytecode = True
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from objetos import *  # noqa: E402,F401,F403
from gente import BASE, CANAIS  # noqa: E402

FPS = 30
limpa = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())


class Voz:
    def __init__(self, pasta):
        self.W = json.load(open(os.path.join(pasta, "som", "palavras.json")))
        self.dur = json.load(open(os.path.join(pasta, "som", "tempo.json")))["dur"]
        self.N = int(math.ceil(self.dur * FPS))
        self.L = [limpa(w["palavra"]) for w in self.W]
        with wave.open(os.path.join(pasta, "som", "voz.wav")) as f:
            x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float)
            hop = f.getframerate() // FPS
        e = np.array([math.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)])
        self.env = np.clip(e / (np.percentile(e[e > 200], 90) + 1), 0, 1)
        self.blocos = []  # legenda: ate 21 letras, quebra na pontuacao
        g = []
        for i, w in enumerate(self.W):
            g.append(i)
            t = " ".join(self.W[j]["palavra"] for j in g)
            prox = self.W[i + 1]["palavra"] if i + 1 < len(self.W) else ""
            if w["palavra"][-1] in ".?!:" or (w["palavra"][-1] == "," and len(t) > 11) or len(t) + 1 + len(prox) > 21:
                self.blocos.append(g)
                g = []
        if g:
            self.blocos.append(g)

    def T(self, frase, apos=0.0):
        """Segundo em que a frase comeca a ser dita."""
        f = [limpa(p) for p in frase.split()]
        for i in range(len(self.L)):
            if self.W[i]["inicio"] >= apos - 1e-6 and self.L[i:i + len(f)] == f:
                return self.W[i]["inicio"]
        raise SystemExit("frase nao encontrada na voz: " + frase)

    def boca(self, t):
        i = int(t * FPS)
        return float(self.env[i]) if 0 <= i < len(self.env) else 0.0


class Cena:
    """cam: [(segundo, dict(x,y,perto,ox,oy,rol))]. desenha(q, t). troca: objeto que cruza a lente ao ENTRAR nesta cena; lado: +1 anda para a direita."""

    def __init__(self, ini, fundo, desenha, cam, troca="coluna", lado=1, fonte=None, treme=()):
        self.ini, self.fundo, self.desenha, self.cam = ini, fundo, desenha, cam
        self.troca, self.lado, self.fonte, self.treme = troca, lado, fonte, treme


CH = dict(x=540, y=960, perto=0, ox=0, oy=0, rol=0)


def camera(c, prox, t):
    """Caminho unico entre as chaves (sem parar), mais a corrida de troca e um respiro de mao."""
    K = [(a, {**CH, **b}) for a, b in c.cam]
    T = np.array([a for a, _ in K])
    out = {}
    for n in CH:
        V = np.array([b[n] for _, b in K], float)
        if len(T) == 1:
            out[n] = V[0]
            continue
        m = np.gradient(V, T)
        for i in range(1, len(V) - 1):
            if (V[i] - V[i - 1]) * (V[i + 1] - V[i]) <= 0:
                m[i] *= .25
        if t <= T[0]:
            out[n] = V[0] + .5 * m[0] * (t - T[0])
        elif t >= T[-1]:
            out[n] = V[-1] + .35 * m[-1] * (t - T[-1])
        else:
            i = int(np.searchsorted(T, t) - 1)
            h = T[i + 1] - T[i]
            u = (t - T[i]) / h
            out[n] = ((2 * u ** 3 - 3 * u * u + 1) * V[i] + (u ** 3 - 2 * u * u + u) * h * m[i] + (-2 * u ** 3 + 3 * u * u) * V[i + 1] + (u ** 3 - u * u) * h * m[i + 1])
    d = t - c.ini  # chega correndo, sai correndo
    if d < .32 and c.ini > 0:  # o primeiro quadro ja nasce enquadrado: e a capa e o gancho
        out["x"] -= c.lado * 520 * (1 - d / .32) ** 2.4
    if prox is not None:
        f = prox.ini - t
        if f < .22:
            out["x"] += prox.lado * 420 * (1 - f / .22) ** 2.2
    out["x"] += 9 * math.sin(t * 1.3) + 5 * math.sin(t * 2.9)
    out["y"] += 7 * math.sin(t * 1.7 + 1)
    out["rol"] += .25 * math.sin(t * .9)
    for tr, forca in c.treme:
        e = t - tr
        if 0 <= e < .7:
            a = forca * (1 - e / .7) ** 2
            out["x"] += a * math.sin(e * 74)
            out["y"] += a * math.cos(e * 91)
            out["rol"] += a * .02 * math.sin(e * 60)
    return out


def passa(q, tipo, u, lado):
    """Objeto escuro que cruza a lente. u de -1 a 1; em 0 cobre a tela toda."""
    q.tela, q.warp = True, None
    larg = 1500
    cx = W / 2 + lado * u * (W / 2 + larg / 2 + 60) * -1
    if tipo == "fumaca":
        g = unary_union([Point(cx + (i * 211) % 1300 - 650, -60 + i * 120).buffer(330 + (i * 71) % 130) for i in range(18)] + [box(cx - 620, -100, cx + 620, 2020)])
        q.add(g.buffer(14), flat(INK))
        q.add(g, flat("16262D"))
        q.add(rim(g, -26, 6), flat("2E9BCB"))
    elif tipo == "cortina":
        q.add(box(cx - larg / 2, -80, cx + larg / 2, 2000), flat("5A1218"))
        for i in range(11):
            x = cx - larg / 2 + i * larg / 10
            q.add(ink([(x, -90), (x + 18, 900), (x - 8, 2010)], 66, (1, 1)), flat("2A070B"))
        q.add(box(cx + larg / 2 - 16, -80, cx + larg / 2, 2000), flat("38B8DE"))
    elif tipo == "faixa":
        g = Polygon([(cx - larg / 2 - 90, -80), (cx + larg / 2 - 90, -80), (cx + larg / 2 + 90, 2000), (cx - larg / 2 + 90, 2000)])
        q.add(g.buffer(14), flat(INK))
        for i, c in enumerate(("5BB9DF", "E99AB3", "EDEFEA", "E99AB3", "5BB9DF")):
            q.add(g.intersection(box(-5000, -80 + i * 416, 5000, -80 + (i + 1) * 416)), flat(c))
        q.add(g, flat(INK, .35))
    elif tipo == "asa":
        g = Polygon([(cx - larg / 2 - 420, 2000), (cx - larg / 2 + 330, -80), (cx + larg / 2 + 420, -80), (cx + larg / 2 - 330, 2000)])
        q.add(g, flat("131C23"))
        q.add(rim(g, -20, 0), flat("38B8DE"))
        for i in range(4):
            q.add(g.intersection(box(-5000, 300 + i * 420, 5000, 306 + i * 420)), flat("2B3B45"))
    else:
        q.add(box(cx - larg / 2, -80, cx + larg / 2, 2000), flat("0B161C"))
        for i in range(7):
            x = cx - larg / 2 + 90 + i * 210
            q.add(box(x, -80, x + 60, 2000), flat("060C10"))
            q.add(box(x + 60, -80, x + 66, 2000), flat("1F4A5C"))
        q.add(box(cx + larg / 2 - 16, -80, cx + larg / 2, 2000), flat("38B8DE"))
    q.tela = False


def chip(q, txt, y=196, cor="F8F7EE", fundo="0A1A22"):
    """Plaquinha pequena de fonte, logo acima da legenda (longe dos cartoes e dos botoes do TikTok)."""
    g, l = texto(txt, 0, 0, 32)
    x = (W - l) / 2
    q.tela, q.warp = True, None
    q.add(box(x - 20, y - 34, x + l + 20, y + 22).buffer(-8).buffer(8), flat(fundo, .82))
    q.add(move(g, x, y + 4), flat(cor))
    q.tela = False


_atores = {}


class Ator:
    """Pessoa com alvos de expressao no tempo. chaves: [(segundo, dict)]. fala: [(t0, t1)] mexe a boca com a voz."""

    def __init__(self, V, nome, chaves, fala=(), base=None, tempo=None, semente=0):
        self.V, self.nome, self.fala, self.sem = V, nome, fala, semente
        self.t0 = (chaves[0][0] if tempo is None else tempo) - .5
        self.ch = [(a, {**BASE, "tela": .35, **(base or {}), **b}) for a, b in chaves]
        self.x = None

    def _calc(self):
        n = int((max(self.ch[-1][0], self.t0) - self.t0 + 12) * FPS)
        al = np.zeros((n, len(CANAIS)))
        for f in range(n):
            t = self.t0 + (f - f % 2) / FPS
            p = dict(self.ch[0][1])
            for a, b in self.ch:
                if t >= a - .12:
                    p = dict(b)
            if any(a <= t < b for a, b in self.fala):
                e = self.V.boca(t)
                p["open"] = .12 + .85 * e
                p["wide"] = p["wide"] * .5 + .3 * math.sin(t * 13 + self.sem)
                p["pitch"] += .16 * math.sin(t * 5.1 + self.sem)
                p["yaw"] += .12 * math.sin(t * 2.3)
                p["brow"] += .25 * math.sin(t * 3.1)
            p["bob"] = 6 * math.sin(t * 2.4 + self.sem)
            p["roll"] += .06 * math.sin(t * 1.5 + self.sem)
            al[f] = [p[c] for c in CANAIS]
        x, r = molas(al, FPS, 3.4, .6).numpy(), molas(al, FPS, 9, .8).numpy()
        for c in ("open", "wide", "gx", "gy"):
            x[:, CANAIS.index(c)] = r[:, CANAIS.index(c)]
        self.x = x

    def pose(self, t):
        if self.x is None:
            self._calc()
        f = max(0, min(len(self.x) - 3, int(round((t - self.t0) * FPS))))
        g = f - f % 2
        v = self.x[g] if f % 2 == 0 else (self.x[g] + self.x[g + 2]) / 2
        p = dict(zip(CANAIS, map(float, v)))
        per = 2.3 + .7 * math.sin(self.sem * 1.7 + 1)
        d = abs(((t + self.sem * .61) % per) - .1)
        if d < .12:
            p["blink"] = max(p["blink"], 1 - d / .12)
        return p

    def __call__(self, q, t, x, y, s, z=0.0, frente=None):
        pessoa(q, self.nome, x, y, s, self.pose(t), z, frente)


def abre(pasta):
    V = Voz(pasta)
    sp = importlib.util.spec_from_file_location("cenas", os.path.join(pasta, "cenas.py"))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    C = m.cenas(V)
    assert all(a.ini < b.ini for a, b in zip(C, C[1:])), "cenas fora de ordem"
    return V, C


def pinta(P, V, C, f, destino):
    t = f / FPS
    i = max([k for k, c in enumerate(C) if c.ini <= t] or [0])
    c, prox = C[i], C[i + 1] if i + 1 < len(C) else None
    q = Quadro()
    P.fixo(c.fundo.__name__, c.fundo)
    P.mira(**camera(c, prox, t))
    c.desenha(q, t)
    q.warp, q.tela = None, True
    if not getattr(V, "claro", False):  # quarto da Fernanda: sem escurecer as bordas
        q.add(box(-20, 1330, 1100, 1940), ramp("010406", 0, 1360, 0, 1940, .78))
        q.add(box(-20, -20, 1100, 460), ramp("01060A", 0, 460, 0, 0, .7))
    q.tela = False
    if c.fonte:
        chip(q, c.fonte)
    for k in (i, i + 1):  # troca de cena
        if 0 < k < len(C) and abs(t - C[k].ini) < .2:
            passa(q, C[k].troca, (t - C[k].ini) / .2, C[k].lado)
    q.tela = True
    for vez, g in enumerate(V.blocos):
        a = V.W[g[0]]["inicio"] - .05
        n = g[-1] + 1
        b = V.W[n]["inicio"] - .05 if n < len(V.W) else V.dur
        if a <= t < min(b, V.W[g[-1]]["fim"] + .9):
            n = max(1, sum(V.W[j]["inicio"] - .05 <= t for j in g))
            legenda(q, [V.W[j]["palavra"] for j in g], n, y=V.leg_y(V.W[g[0]]) if hasattr(V, "leg_y") else 290, tela=True, idade=t - V.W[g[n - 1]]["inicio"] + .05, vez=vez)
    q.tela = False
    P.desenha(q, destino)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]
    V, C = abre(a[0])
    os.makedirs(a[1], exist_ok=True)
    if a[2] == "lista":
        print("DUR %.1f N %d" % (V.dur, V.N), " ".join("%d:%d" % (i, round(c.ini * FPS)) for i, c in enumerate(C)))
    elif a[2] == "seco":  # monta o desenho de cada quadro sem pintar: acha erro em segundos, antes do render
        ruins = []
        for f in range(int(a[3]), min(int(a[4]), V.N)):
            try:
                C[max(k for k, c in enumerate(C) if c.ini <= f / FPS)].desenha(Quadro(), f / FPS)
            except Exception as e:
                ruins.append((f, repr(e)[:90]))
        print("SECO", a[3], a[4], "erros", len(ruins), ruins[:5])
        sys.exit(1 if ruins else 0)
    elif a[2] == "quadros":
        P = Palco(6, 50)
        for f in map(int, a[3:]):
            pinta(P, V, C, f, os.path.join(a[1], "p_%05d.png" % f))
    else:
        P = Palco(6)
        P.s.render.image_settings.file_format = "JPEG"
        P.s.render.image_settings.quality = 95
        for f in range(int(a[3]), min(int(a[4]), V.N)):
            d = os.path.join(a[1], "f_%05d.jpg" % f)
            if not os.path.exists(d):  # continua de onde parou
                pinta(P, V, C, f, d + ".tmp.jpg")
                os.replace(d + ".tmp.jpg", d)
