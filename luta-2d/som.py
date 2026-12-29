"""som.py PASTA : trilha original sintetizada, tambor nas lutas e efeitos -> som/mix.wav
cenas.py traz CLIMA e sons(V) = [(segundo, nome, volume)] e lutas(V) = [(ini, fim)] onde entra a percussao."""
from filme import *

SR = 48000
rng = np.random.default_rng(11)
tt = lambda d: np.arange(int(d * SR)) / SR


def filtra(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 4)), len(x))


def ru(d, lo, hi):
    x = filtra(rng.standard_normal(int(d * SR)), lo, hi)
    return x / (np.abs(x).max() + 1e-9)


def e_vento(d=.32):
    t = tt(d)
    return ru(d, 500, 4200) * np.exp(-((t - d * .45) / (d * .17)) ** 2)


def e_sopro():
    return e_vento(.5) * .8


def e_soco():
    t = tt(.5)
    return np.sin(2 * np.pi * (52 * t + 9 * (1 - np.exp(-t * 26)))) * np.exp(-t * 10) + .8 * ru(.5, 200, 3400) * np.exp(-t * 34)


def e_soco_grande():
    t = tt(2.2)
    return np.sin(2 * np.pi * (36 * t + 14 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.8) + .9 * ru(2.2, 60, 1600) * np.exp(-t * 4) + .5 * ru(2.2, 1500, 6000) * np.exp(-t * 22)


def e_metal():
    t = tt(1.1)
    return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (5 + i)) for i, f in enumerate((820, 1370, 2210, 3140, 4480))) * .28 + ru(1.1, 2000, 8000) * np.exp(-t * 60) * .5


def e_racha():
    x = np.zeros(int(1.2 * SR))
    for i in range(9):
        a = int((.02 + .09 * i * (1 + .4 * rng.random())) * SR)
        n = min(len(x) - a, int(.12 * SR))
        x[a:a + n] += ru(.12, 700, 5000)[:n] * np.exp(-tt(.12)[:n] * 50) * (1 - i * .07)
    return x + e_soco_grande()[:len(x)] * .5


def e_agua():
    t = tt(1.8)
    return ru(1.8, 250, 2600) * np.minimum(1, t / .12) * np.exp(-t * 2.2)


def e_pop():
    t = tt(.14)
    return np.sin(2 * np.pi * (420 * t + 900 * t * t)) * np.exp(-t * 32)


def e_mosca():
    t = tt(1.7)
    f = 610 + 45 * np.sin(2 * np.pi * 1.4 * t) + 14 * np.sin(2 * np.pi * 9 * t)
    p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .5 * np.sin(2 * p) + .3 * np.sin(3 * p)) * np.sin(np.pi * t / 1.7) ** .6 * .5


def e_sino():
    t = tt(2.6)
    return sum(a * np.sin(2 * np.pi * 220 * f * t) * np.exp(-t * d) for f, a, d in ((1, .6, 1.2), (2.0, .5, 1.6), (2.76, .35, 2.4), (5.4, .2, 4)))


def e_gongo():
    t = tt(1.4)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in ((880, .6, 4), (1320, .4, 5), (2650, .3, 7))) + ru(1.4, 2000, 7000) * np.exp(-t * 70) * .4


def e_coracao():
    t = tt(.6)
    g = lambda a: np.where(t > a, np.sin(2 * np.pi * 48 * (t - a)) * np.exp(-np.maximum(0, t - a) * 16), 0)
    return g(0) + .7 * g(.2)


def e_brilho():
    x = np.zeros(int(1.6 * SR))
    for i, f in enumerate((784, 988, 1175, 1568, 1976)):
        t = tt(1.6 - i * .07)
        x[-len(t):] += np.sin(2 * np.pi * f * t) * np.exp(-t * 4) * .25
    return x


def e_fosforo():
    t = tt(1.1)
    return ru(1.1, 1500, 9000) * (np.exp(-((t - .1) / .05) ** 2) + .5 * np.exp(-((t - .4) / .16) ** 2) + .12)


def e_rasga():
    t = tt(.7)
    return ru(.7, 900, 6000) * (np.sin(2 * np.pi * 34 * t) > -.2) * np.sin(np.pi * t / .7)


def e_rangido():
    t = tt(1.3)
    f = 190 + 150 * t + 26 * np.sin(2 * np.pi * 5 * t)
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 23 * t) > .3) * np.sin(np.pi * t / 1.3) * .35


def e_rugido():
    t = tt(1.7)
    p = 2 * np.pi * np.cumsum(66 + 26 * np.sin(np.pi * t / 1.7)) / SR
    return (sum(np.sin(p * h) / h for h in range(1, 9)) * (1 + .5 * np.sin(2 * np.pi * 31 * t)) * .5 + ru(1.7, 120, 900) * .7) * np.sin(np.pi * t / 1.7) ** .7


def e_passos():
    x = np.zeros(int(1.4 * SR))
    for i in range(7):
        a = int(i * .19 * SR)
        n = int(.09 * SR)
        x[a:a + n] += ru(.09, 120, 1500) * np.exp(-tt(.09) * 45)
    return x


def e_passo_gigante():
    t = tt(1.2)
    return np.sin(2 * np.pi * 34 * t) * np.exp(-t * 5) + .4 * ru(1.2, 40, 400) * np.exp(-t * 6)


def e_boing():
    t = tt(.5)
    return np.sin(2 * np.pi * np.cumsum(170 + 260 * t + 60 * np.sin(2 * np.pi * 14 * t)) / SR) * np.exp(-t * 6) * .7


def e_multidao():
    t = tt(3.2)
    return ru(3.2, 350, 1700) * np.sin(np.pi * t / 3.2) ** .8 * (1 + .4 * np.sin(2 * np.pi * 5.2 * t))


def e_porta():
    t = tt(.35)
    return np.sin(2 * np.pi * 110 * t) * np.exp(-t * 22) + .6 * ru(.35, 200, 1800) * np.exp(-t * 40)


hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CLIMAS = {"bravo": ([(45, 52, 57, 60), (41, 48, 57, 60), (43, 50, 55, 59), (40, 47, 56, 59)], .5), "misterio": ([(38, 45, 53, 57), (34, 46, 53, 58), (36, 43, 51, 58), (33, 45, 52, 55)], .56),
          "terno": ([(41, 48, 57, 60), (45, 52, 55, 60), (46, 53, 58, 62), (43, 50, 58, 62)], .6), "noite": ([(43, 50, 58, 62), (39, 51, 55, 58), (41, 48, 53, 60), (38, 50, 54, 57)], .58)}


def poe(out, i, s, g=(1, 1)):
    k = min(len(s), len(out) - i)
    if i >= 0 and k > 0:
        out[i:i + k, 0] += s[:k] * g[0]
        out[i:i + k, 1] += s[:k] * g[1]


def trilha(V, clima, lutas):
    n = int(V.dur * SR)
    out, bat = np.zeros((n, 2)), np.zeros((n, 2))
    ac, b = CLIMAS[clima]
    passo = b * 8
    for k in range(int(V.dur / passo) + 1):
        a = ac[k % 4]
        t = tt(passo + .8)
        env = np.minimum(1, t / .5) * np.minimum(1, (passo + .8 - t) / .8)
        for j, m in enumerate(a):
            for ch, des in ((0, .998), (1, 1.002)):
                s = sum(np.sin(2 * np.pi * hz(m) * des * h * t + j) / h ** 2 for h in (1, 2, 3, 4)) * env * (.07 if j else .12)
                poe(out, int(k * passo * SR), s, (1 - ch, ch))
        for q in range(16):
            tp = tt(.4)
            m = a[(1, 2, 3, 2, 1, 3, 2, 3)[q % 8]] + 12
            s = (np.sin(2 * np.pi * hz(m) * tp) + .4 * np.sin(4 * np.pi * hz(m) * tp)) * np.exp(-tp * 11) * .075
            poe(out, int((k * passo + q * b / 2) * SR), s, (.6 + .4 * (q % 2), 1 - .4 * (q % 2)))
    t = tt(.42)
    bumbo = np.sin(2 * np.pi * (50 * t + 7 * (1 - np.exp(-t * 32)))) * np.exp(-t * 10)
    caixa_ = ru(.42, 700, 5000) * np.exp(-t * 24) * .6
    taiko = np.sin(2 * np.pi * (84 * t + 4 * (1 - np.exp(-t * 20)))) * np.exp(-t * 9)
    for a, z in lutas:
        q = math.ceil(a / (b / 2))
        while q * b / 2 < z:
            i, r = int(q * b / 2 * SR), q % 16
            if r in (0, 3, 6, 8, 11, 14):
                poe(bat, i, bumbo * .34)
            if r in (4, 12):
                poe(bat, i, caixa_ * .26)
            if r in (2, 5, 7, 10, 13, 15):
                poe(bat, i, taiko * .16, (.7, 1.2) if r % 2 else (1.2, .7))
            m = ac[int(q * b / 2 / passo) % 4][0]
            tb = tt(b / 2)
            poe(bat, i, sum(np.sin(2 * np.pi * hz(m) * h * tb) / h for h in (1, 2, 3, 4)) * np.exp(-tb * 7) * .13)
            q += 1
    fim = np.minimum(1, (V.dur - np.arange(n) / SR) / 1.4)[:, None]
    return out * fim, bat * fim


if __name__ == "__main__":
    pasta = sys.argv[1]
    V, C, m = abre(pasta)
    n = int(V.dur * SR)
    with wave.open(os.path.join(pasta, "som", "voz.wav")) as f:
        voz = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float) / 32768
    voz = np.pad(voz, (0, max(0, n - len(voz))))[:n]
    voz *= .115 / np.sqrt((voz[np.abs(voz) > .02] ** 2).mean())
    jan = int(.12 * SR)
    env = np.convolve(np.abs(voz), np.ones(jan) / jan, "same")
    baixa = 1 - .5 * np.clip(env / .05, 0, 1)
    mus, bat = trilha(V, m.CLIMA, m.lutas(V))
    fx, feito = np.zeros((n, 2)), {}
    lista = [(c.ini - .1, "sopro", .13) for c in C[1:] if c.corte == "chicote"] + list(m.sons(V))
    for t, nome, v in lista:
        s = feito.setdefault(nome, globals()["e_" + nome]())
        p = .25 * sin(t * 5)
        poe(fx, max(0, int(t * SR)), s * v, (1 - p, 1 + p))
    mix = voz[:, None] * 1.05 + mus * .5 * baixa[:, None] + bat * (.35 + .55 * baixa[:, None]) + fx * (.55 + .45 * baixa[:, None])
    mix = np.tanh(mix * 1.15) / 1.15
    with wave.open(os.path.join(pasta, "som", "mix.wav"), "wb") as f:
        f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32000).astype(np.int16).tobytes())
    print("MIX %.1f s, %d efeitos" % (V.dur, len(lista)))
