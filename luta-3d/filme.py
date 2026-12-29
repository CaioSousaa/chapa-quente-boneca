"""Filme: tempo pela voz, camera 3D que nao para, corte no golpe, camera lenta, legenda.
filme.py PASTA folha SAIDA.jpg [t t t]         uma por plano, ou os segundos pedidos
filme.py PASTA trecho SAIDA.jpg INI FIM [N]    N quadros seguidos, para ver o movimento
filme.py PASTA render SAIDA.mp4                tudo em 1080x1920, com som/mix.wav"""
import importlib.util
import json
import re
import subprocess
import unicodedata
import wave
from concurrent.futures import ThreadPoolExecutor

sys_path = __import__("sys").path
sys_path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
from cenarios import *  # noqa: E402,F401,F403

sys.dont_write_bytecode = True
limpa = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())


class Voz:
    def __init__(self, pasta):
        d = json.load(open(os.path.join(pasta, "som", "tempo.json")))
        self.W, self.dur, self.pausas = d["palavras"], d["dur"], d["pausas"]
        self.N = int(self.dur * FPS)
        self.L = [limpa(w["palavra"]) for w in self.W]
        with wave.open(os.path.join(pasta, "som", "voz.wav")) as f:
            x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float)
            hop = f.getframerate() // FPS
        e = np.array([math.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)])
        self.env = np.clip(e / (np.percentile(e[e > 200], 90) + 1), 0, 1)
        self.blocos, g = [], []  # legenda: 1 a 3 palavras
        for i, w in enumerate(self.W):
            g.append(i)
            t = " ".join(self.W[j]["palavra"] for j in g)
            prox = self.W[i + 1] if i + 1 < len(self.W) else None
            if not prox or w["palavra"][-1] in ".?!:,”" or len(t) + 1 + len(prox["palavra"]) > 13 or prox["inicio"] - w["fim"] > .35:
                self.blocos.append(g)
                g = []

    def T(self, frase, apos=0.0):
        f = [limpa(p) for p in frase.split()]
        for i in range(len(self.L)):
            if self.W[i]["inicio"] >= apos - 1e-6 and self.L[i:i + len(f)] == f:
                return self.W[i]["inicio"]
        raise SystemExit("frase nao encontrada: " + frase)

    def boca(self, t):
        i = int(t * FPS)
        return float(self.env[i]) if 0 <= i < len(self.env) else 0.0


class Cena:
    """monta(S, t) poe malha, luz e papel. cam: [(t, dict)], corta=1 abre plano novo. fx(c, S, t) desenha na tela.
    impacto: [(t, cor[, dura])]. treme: [(t, forca)]. mapa: [(t real, t da acao)] para camera lenta. corte: seco, flash, chicote."""

    def __init__(self, ini, monta, cam, clima=None, fx=None, treme=(), impacto=(), corte="seco", lado=1, mapa=None):
        self.ini, self.monta, self.cam, self.clima, self.fx, self.treme, self.impacto = ini, monta, cam, clima or {}, fx, treme, impacto
        self.corte, self.lado, self.mapa = corte, lado, mapa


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
    return out


def reta(t, ks):
    """Interpolacao reta entre chaves (segundo, valor); segue no ritmo normal fora delas."""
    if t <= ks[0][0]:
        return ks[0][1] + (t - ks[0][0])
    for (a, x), (b, y) in zip(ks, ks[1:]):
        if t < b:
            return x + (y - x) * (t - a) / (b - a)
    return ks[-1][1] + (t - ks[-1][0])


def legenda(c, V, t, forte):
    """1 a 3 palavras no meio da tela, sem caixa. A palavra forte sai laranja com borda branca."""
    for g in V.blocos:
        a, n = V.W[g[0]]["inicio"] - .04, g[-1] + 1
        b = V.W[n]["inicio"] - .04 if n < len(V.W) else V.dur
        if not a <= t < min(b, V.W[g[-1]]["fim"] + .45):
            continue
        s = " ".join(V.W[j]["palavra"] for j in g)
        tam = 82
        k = min(1, 960 / fonte(tam, "leg").measureText(s)) * (1 + .22 * math.exp(-(t - a) * 16) - .10 * math.exp(-(t - a) * 60))
        quente = any(limpa(V.W[j]["palavra"]) in forte for j in g)
        with em(c, W / 2, 1090, k):
            if quente:
                escreve(c, s, 0, 6, tam, INK, 34, INK, .55, "leg")
                escreve(c, s, 0, 0, tam, "F0561D", 20, "FFFFFF", 1, "leg")
            else:
                escreve(c, s, 0, 0, tam, "FFFFFF", 22, "1A1024", 1, "leg")


def abre(pasta):
    V = Voz(pasta)
    sp = importlib.util.spec_from_file_location("cenas", os.path.join(pasta, "cenas.py"))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    C = m.cenas(V)
    assert all(a.ini < b.ini for a, b in zip(C, C[1:])), [round(c.ini, 2) for c in C]
    V.forte = {limpa(x) for x in getattr(m, "FORTE", "").split()}
    return V, C, m


def pinta(S, V, C, t):
    i = max([k for k, s in enumerate(C) if s.ini <= t] or [0])
    s, prox = C[i], C[i + 1] if i + 1 < len(C) else None
    cam = s.cam(t) if callable(s.cam) else s.cam
    ini = max([q for q, z in enumerate(cam) if q == 0 or (z[1].get("corta") and z[0] <= t)])
    fim = next((q for q in range(ini + 1, len(cam)) if cam[q][1].get("corta")), len(cam))
    k = caminho([(a, {n: v for n, v in z.items() if n != "corta"}) for a, z in cam[ini:fim]], t)
    d = t - s.ini
    dist = math.dist((k["x"], k["y"], k["z"]), (k["ax"], k["ay"], k["az"]))
    if dist > 2.4:
        k["lente"] *= 1.13
    gira = 0.0
    if s.corte == "chicote" and d < .2 and i:
        gira -= s.lado * 1.1 * (1 - d / .2) ** 2.2
    if prox and prox.corte == "chicote" and prox.ini - t < .14:
        gira += prox.lado * 1.1 * (1 - (prox.ini - t) / .14) ** 2
    vx, vz = k["ax"] - k["x"], k["az"] - k["z"]
    k["ax"], k["az"] = k["x"] + vx * cos(gira) - vz * sin(gira), k["z"] + vz * cos(gira) + vx * sin(gira)
    m = .006 * dist  # mao na camera
    k["ax"] += m * (sin(t * 1.3) + .6 * sin(t * 2.9))
    k["ay"] += m * sin(t * 1.7 + 1)
    k["rol"] += .3 * sin(t * .9)
    for tr, f in s.treme:
        e = t - tr
        if 0 <= e < .6:
            a = f * (1 - e / .6) ** 2 * dist * math.tan(math.radians(k["lente"] / 2)) / 900
            k["ax"] += a * sin(e * 74)
            k["ay"] += a * cos(e * 91)
            k["rol"] += f * .05 * (1 - e / .6) ** 2 * sin(e * 60)
    clima = s.clima(t) if callable(s.clima) else s.clima
    S.comeca(k, clima, t)
    imp = next((z for z in s.impacto if z[0] <= t < z[0] + (z[2] if len(z) > 2 else .1)), None)
    if imp:
        S.impacto = imp[1]
    s.monta(S, reta(t, s.mapa) if s.mapa else t)
    c = S.pinta()
    if imp:
        riscos(c, t, r0=640)
    if s.fx:
        s.fx(c, S, t)
    if s.corte == "flash" and d < .13:
        c.drawRect(skia.Rect.MakeWH(W, H), cheio("FFF6DC", 1 - d / .13))
    if not imp:
        vinheta(c)
    legenda(c, V, t, V.forte)


if __name__ == "__main__":
    pasta, modo, saida = sys.argv[1:4]
    V, C, _ = abre(pasta)
    if modo in ("folha", "trecho"):
        if modo == "folha":
            ts = [float(x) for x in sys.argv[4:]]
            if not ts:
                for c, b in zip(C, [x.ini for x in C[1:]] + [V.dur]):
                    k = [c.ini] + [z[0] for z in (c.cam(c.ini) if callable(c.cam) else c.cam) if z[1].get("corta")] + [b]
                    ts += [x + min(.55 * (y - x), 1.2) for x, y in zip(k, k[1:])]
        else:
            a, b, n = float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6]) if len(sys.argv) > 6 else 24
            ts = [a + (b - a) * i / n for i in range(n)]
        col = min(9, len(ts))
        lin = -(-len(ts) // col)
        P = Palco3D(.5)
        F = skia.Surface(col * 274, lin * 484)
        for i, t in enumerate(ts):
            pinta(P, V, C, t)
            x, y = (i % col) * 274, (i // col) * 484
            F.getCanvas().drawImageRect(P.sup.makeImageSnapshot(), skia.Rect.MakeXYWH(x, y, 270, 480), skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear))
            F.getCanvas().drawString("%.2f" % t, x + 6, y + 470, fonte(26), cheio("FFFFFF"))
        F.makeImageSnapshot().save(saida, skia.kJPEG)
        print(len(ts), "quadros; fim %.1f" % V.dur)
    elif modo == "parte":
        a, b = int(sys.argv[4]), int(sys.argv[5])
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast",
                               "-crf", "19", "-threads", "2", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", saida], stdin=subprocess.PIPE)
        P = Palco3D()
        for f in range(a, b):
            pinta(P, V, C, f / FPS)
            ff.stdin.write(P.fim.data)
        ff.stdin.close()
        sys.exit(ff.wait())
    else:
        n, juntos = 12, 3
        base = os.path.join(pasta, "som", "parte")

        def pedaco(k):
            return subprocess.run([sys.executable, "-B", __file__, pasta, "parte", "%s%d.mp4" % (base, k), str(V.N * k // n), str(V.N * (k + 1) // n)]).returncode

        with ThreadPoolExecutor(juntos) as ex:
            if any(ex.map(pedaco, range(n))):
                sys.exit("erro no render")
        open(base + "s.txt", "w").write("".join("file 'parte%d.mp4'\n" % k for k in range(n)))
        L = "loudnorm=I=-14:TP=-1.5:LRA=11"
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pasta + "/som/mix.wav", "-af", L + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
        L += ":measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true,aresample=48000" % tuple(j[x] for x in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", base + "s.txt", "-i", pasta + "/som/mix.wav", "-af", L, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", saida], check=True)
        for k in range(n):
            os.remove("%s%d.mp4" % (base, k))
        print("ok", saida)
