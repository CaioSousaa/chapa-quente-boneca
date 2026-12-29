"""Trilha original sintetizada + efeitos, embaixo da voz.
blender -b -P som.py -- PASTA_DO_VIDEO   ->  som/mix.wav (48 kHz, estereo, sem normalizar)
Cada troca de cena ganha um sopro sozinha. Os outros efeitos vem de sons(V) no cenas.py: [(segundo, nome, volume)]; CLIMA escolhe a trilha."""
import os
import sys
import wave
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from filme import *  # noqa: E402,F401,F403
import filme  # noqa: E402

SR = 48000
rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * SR)) / SR


def filtra(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 4)), len(x))


def ruido(d, lo, hi):
    x = filtra(rng.standard_normal(int(d * SR)), lo, hi)
    return x / (np.abs(x).max() + 1e-9)


def e_sopro():
    t = tt(.5)
    return ruido(.5, 300, 2600) * np.exp(-((t - .2) / .085) ** 2) * .8


def e_estouro():
    t = tt(2.4)
    return np.sin(2 * np.pi * (34 * t + 16 * (1 - np.exp(-t * 7)))) * np.exp(-t * 2.6) + .7 * ruido(2.4, 40, 700) * np.exp(-t * 2.2)


def e_jato():
    t = tt(2.2)
    return ruido(2.2, 180, 1500) * np.exp(-((t - 1.0) / .5) ** 2)


def e_pop():
    t = tt(.14)
    return np.sin(2 * np.pi * (420 * t + 900 * t * t)) * np.exp(-t * 32)


def e_vibra():
    t = tt(.75)
    return (np.sign(np.sin(2 * np.pi * 148 * t)) * .5 + np.sin(2 * np.pi * 74 * t)) * (np.sin(2 * np.pi * 5.4 * t) > -.2) * np.minimum(1, (.75 - t) / .05) * .5


def e_moeda():
    t = tt(.5)
    return (np.sin(2 * np.pi * 2350 * t) + .6 * np.sin(2 * np.pi * 3710 * t)) * np.exp(-t * 11) * .5


def e_martelo():
    t = tt(.4)
    return (np.sin(2 * np.pi * 170 * t) * np.exp(-t * 22) + .6 * ruido(.4, 300, 2500) * np.exp(-t * 55))


def e_brilho():
    x = np.zeros(int(1.4 * SR))
    for i, f in enumerate((1174, 1480, 1760, 2217)):
        t = tt(1.4 - i * .09)
        x[-len(t):] += np.sin(2 * np.pi * f * t) * np.exp(-t * 5) * .3
    return x


def e_apaga():
    t = tt(.7)
    return np.sin(2 * np.pi * (210 * t - 120 * t * t)) * np.exp(-t * 4) * .7 + .4 * ruido(.7, 800, 4000) * np.exp(-t * 40)


def e_multidao():
    t = tt(3.4)
    return ruido(3.4, 350, 1500) * np.sin(np.pi * t / 3.4) ** 1.2 * (1 + .35 * np.sin(2 * np.pi * 5.2 * t))


def e_erro():
    t = tt(.45)
    return np.sign(np.sin(2 * np.pi * 118 * t)) * np.exp(-t * 7) * .45


def trilha(dur, clima):
    """Baixo, colchao e um pulso baixinho. Acordes proprios, sem melodia que lembre outra musica."""
    n = int(dur * SR)
    out = np.zeros((n, 2))
    acordes, passo = {"misterio": ([(50, 57, 62, 65), (46, 53, 58, 65), (43, 50, 58, 62), (45, 52, 57, 64)], 4.0), "tensao": ([(40, 47, 52, 55), (40, 48, 52, 57), (38, 45, 50, 57), (40, 47, 52, 54)], 3.6),
                     "leve": ([(48, 55, 64, 71), (45, 52, 60, 67), (50, 57, 65, 72), (43, 53, 59, 65)], 2.4)}[clima]
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    for k in range(int(dur / passo) + 1):
        a = acordes[k % 4]
        t = tt(passo + 1.2)
        env = np.minimum(1, t / .9) * np.minimum(1, (passo + 1.2 - t) / 1.2)
        for j, m in enumerate(a):
            for ch, des in ((0, .9985), (1, 1.0015)):
                f = hz(m) * des
                s = sum(np.sin(2 * np.pi * f * h * t + j) / h ** 2 for h in (1, 2, 3)) * env * (.085 if j else .13)
                i = int(k * passo * SR)
                m_ = min(len(s), n - i)
                if m_ > 0:
                    out[i:i + m_, ch] += s[:m_]
        for b in range(8):  # pulso
            i = int((k * passo + b * passo / 8) * SR)
            tp = tt(.32)
            nota = a[(1, 3, 2, 3, 1, 2, 3, 2)[b]] + 12
            s = np.sin(2 * np.pi * hz(nota) * tp) * np.exp(-tp * 13) * .07 * (1.5 if clima == "leve" else 1) if clima in ("misterio", "leve") else np.sin(2 * np.pi * hz(a[0]) * tp) * np.exp(-tp * 11) * (.2 if b % 4 == 0 else .09)
            m_ = min(len(s), n - i)
            if m_ > 0:
                out[i:i + m_, b % 2] += s[:m_]
                out[i:i + m_, 1 - b % 2] += s[:m_] * .6
    fim = np.minimum(1, (dur - np.arange(n) / SR) / 1.5)
    return out * fim[:, None]


if __name__ == "__main__":
    pasta = sys.argv[sys.argv.index("--") + 1]
    V, C = abre(pasta)
    sp = filme.importlib.util.spec_from_file_location("cenas_som", os.path.join(pasta, "cenas.py"))
    m = filme.importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    n = int(V.dur * SR)
    with wave.open(os.path.join(pasta, "som", "voz.wav")) as f:
        voz = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float) / 32768
    voz = np.pad(voz, (0, max(0, n - len(voz))))[:n]
    voz *= .11 / np.sqrt((voz[np.abs(voz) > .02] ** 2).mean())
    jan = int(.12 * SR)
    env = np.convolve(np.abs(voz), np.ones(jan) / jan, "same")
    baixa = 1 - .55 * np.clip(env / .05, 0, 1)  # a trilha abaixa quando tem voz
    fx = np.zeros((n, 2))
    lista = [(c.ini - .2, "sopro", .16) for c in C[1:]] + list(m.sons(V))
    feito = {}
    for t, nome, v in lista:
        s = feito.setdefault(nome, globals()["e_" + nome]())
        i = max(0, int(t * SR))
        k = min(len(s), n - i)
        if k > 0:
            pan = .5 + .25 * math.sin(t * 5)
            fx[i:i + k, 0] += s[:k] * v * (1.3 - pan * .6)
            fx[i:i + k, 1] += s[:k] * v * (.7 + pan * .6)
    mix = voz[:, None] + trilha(V.dur, m.CLIMA) * .42 * baixa[:, None] + fx
    mix = np.tanh(mix * 1.1) / 1.1
    with wave.open(os.path.join(pasta, "som", "mix.wav"), "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32000).astype(np.int16).tobytes())
    print("MIX ok %.1f s, %d efeitos" % (V.dur, len(lista)))
