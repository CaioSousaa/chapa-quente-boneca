"""Filme de luta: tempo pela voz, camera que nao para, corte no golpe.
filme.py PASTA folha SAIDA.jpg 0 1.5 3 ...    quadros soltos numa folha
filme.py PASTA trecho SAIDA.jpg INI FIM [N]   N quadros seguidos, para ver o movimento
filme.py PASTA render SAIDA.mp4               tudo em 1080x1920, 3 processos, com som/mix.wav"""
import importlib.util
import json
import re
import subprocess
import unicodedata
import wave
from concurrent.futures import ThreadPoolExecutor

sys_path = __import__("sys").path
sys_path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
from motor import *  # noqa: E402,F401,F403
from motor import _f  # noqa: E402,F401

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
        self.blocos, g = [], []
        fim_pausa = {round(a, 2) for a, _ in self.pausas}
        for i, w in enumerate(self.W):
            g.append(i)
            t = " ".join(self.W[j]["palavra"] for j in g)
            prox = self.W[i + 1]["palavra"] if i + 1 < len(self.W) else ""
            if re.search(r"[.?!:]”?$", w["palavra"]) or (w["palavra"][-1] == "," and len(t) > 9) or len(t) + 1 + len(prox) > 19 or round(w["fim"], 2) in fim_pausa:
                self.blocos.append(g)
                g = []
        if g:
            self.blocos.append(g)

    def T(self, frase, apos=0.0):
        f = [limpa(p) for p in frase.split()]
        for i in range(len(self.L)):
            if self.W[i]["inicio"] >= apos - 1e-6 and self.L[i:i + len(f)] == f:
                return self.W[i]["inicio"]
        raise SystemExit("frase nao encontrada: " + frase)

    def F(self, frase, apos=0.0):
        """Fim da frase."""
        f = [limpa(p) for p in frase.split()]
        t = self.T(frase, apos)
        i = next(k for k, w in enumerate(self.W) if w["inicio"] == t)
        return self.W[i + len(f) - 1]["fim"]

    def boca(self, t):
        i = int(t * FPS)
        return float(self.env[i]) if 0 <= i < len(self.env) else 0.0


class Cena:
    """fundo(T) e gente(T) sao separados para o quadro de impacto (gente vira silhueta). treme: [(t, forca)].
    impacto: [(t, cor)] ou (t, cor, dura). corte: seco, flash ou chicote."""

    def __init__(self, ini, fundo, gente, cam, fx=None, treme=(), impacto=(), corte="seco", lado=1, zoom0=0):
        self.ini, self.fundo, self.gente, self.cam, self.fx, self.treme, self.impacto = ini, fundo, gente, cam, fx, treme, impacto
        self.corte, self.lado = corte, lado


def legenda(c, V, t):
    for vez, g in enumerate(V.blocos):
        a, n = V.W[g[0]]["inicio"] - .05, g[-1] + 1
        b = V.W[n]["inicio"] - .05 if n < len(V.W) else V.dur
        if not a <= t < min(b, V.W[g[-1]]["fim"] + .4):
            continue
        ditas = max(1, sum(V.W[j]["inicio"] - .05 <= t for j in g))
        P = [V.W[j]["palavra"].upper() for j in g]
        tam, esp = 118, 28
        L = [largura(p, tam) for p in P]
        tot = sum(L) + esp * (len(P) - 1)
        with em(c, W / 2, 300, min(1, 930 / tot), (-2.2, 1.6, -1.2, 2.2)[vez % 4]):
            for fase in (0, 1):
                x = -tot / 2
                for i, (p, l) in enumerate(zip(P, L)):
                    k = 1
                    if i == ditas - 1:
                        k = 1.06 + .28 * math.exp(-(t - V.W[g[i]]["inicio"] + .05) * 13)
                    with em(c, x + l / 2, 0, k):
                        if fase == 0:
                            escreve(c, p, 6, 48, tam, INK, 26)
                        elif i == ditas - 1:
                            escreve(c, p, 0, 38, tam, "FFD23F")
                        else:
                            escreve(c, p, 0, 38, tam, "FFFFFF" if i < ditas else "8E84A3")
                    x += l + esp


def abre(pasta):
    V = Voz(pasta)
    sp = importlib.util.spec_from_file_location("cenas", os.path.join(pasta, "cenas.py"))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    C = m.cenas(V)
    assert all(a.ini < b.ini for a, b in zip(C, C[1:])), [round(c.ini, 2) for c in C]
    return V, C, m


def pinta(c, V, C, t):
    i = max([k for k, s in enumerate(C) if s.ini <= t] or [0])
    s, prox = C[i], C[i + 1] if i + 1 < len(C) else None
    cam = s.cam  # chave com corta=1 comeca um plano novo, sem passar pelo caminho
    ini = max([q for q, z in enumerate(cam) if q == 0 or (z[1].get("corta") and z[0] <= t)])
    fim = next((q for q in range(ini + 1, len(cam)) if cam[q][1].get("corta")), len(cam))
    k = caminho([(a, {n: v for n, v in z.items() if n != "corta"}) for a, z in cam[ini:fim]], t)
    k["zoom"] *= 1.16
    k["hor"] -= 55
    d = t - s.ini
    if s.corte == "chicote" and d < .22 and i:
        k["x"] -= s.lado * 900 * (1 - d / .22) ** 2.2 / k["zoom"]
    if prox and prox.corte == "chicote" and prox.ini - t < .16:
        k["x"] += prox.lado * 900 * (1 - (prox.ini - t) / .16) ** 2 / k["zoom"]
    k["x"] += (7 * sin(t * 1.3) + 4 * sin(t * 2.9)) / k["zoom"]
    k["y"] += 6 * sin(t * 1.7 + 1) / k["zoom"]
    k["rol"] += .35 * sin(t * .9)
    for tr, f in s.treme:
        e = t - tr
        if 0 <= e < .6:
            a = f * (1 - e / .6) ** 2
            k["x"] += a * sin(e * 74) / k["zoom"]
            k["y"] += a * cos(e * 91) / k["zoom"]
            k["rol"] += a * .05 * sin(e * 60)
    T = Tela(c, k, t)
    c.clear(cor(INK))
    imp = next((z for z in s.impacto if z[0] <= t < z[0] + (z[2] if len(z) > 2 else .1)), None)
    T.impacto = bool(imp)
    if imp:  # so os lutadores: plateia e ringue somem
        c.clear(cor(imp[1]))
        riscos(c, t, h="FFFFFF", a=.9, r0=560)
        with camada(c, silhueta=INK):
            s.gente(T)
    else:
        s.fundo(T)
        s.gente(T)
    if s.fx:
        s.fx(T)
    if s.corte == "flash" and d < .13:
        c.drawRect(skia.Rect.MakeWH(W, H), cheio("FFFFFF", 1 - d / .13))
    vinheta(c)
    legenda(c, V, t)


def quadro(V, C, t, esc=1.0):
    s = skia.Surface(int(W * esc), int(H * esc))
    c = s.getCanvas()
    c.scale(esc, esc)
    pinta(c, V, C, t)
    return s


if __name__ == "__main__":
    pasta, modo, saida = sys.argv[1:4]
    V, C, _ = abre(pasta)
    if modo in ("folha", "trecho"):
        if modo == "folha":
            ts = [float(x) for x in sys.argv[4:]] or [c.ini + .6 for c in C]
        else:
            a, b, n = float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6]) if len(sys.argv) > 6 else 24
            ts = [a + (b - a) * i / n for i in range(n)]
        col, e = min(8, len(ts)), .25
        lin = -(-len(ts) // col)
        S = skia.Surface(col * 274, lin * 484)
        for i, t in enumerate(ts):
            S.getCanvas().drawImage(quadro(V, C, t, e).makeImageSnapshot(), (i % col) * 274, (i // col) * 484)
            S.getCanvas().drawString("%.2f" % t, (i % col) * 274 + 6, (i // col) * 484 + 470, fonte(24), skia.Paint(Color=0xFFFFFFFF))
        S.makeImageSnapshot().save(saida, skia.kJPEG)
        print(len(ts), "quadros;", " ".join("%d:%.1f" % (i, c.ini) for i, c in enumerate(C)), "fim %.1f" % V.dur)
    elif modo == "parte":
        a, b = int(sys.argv[4]), int(sys.argv[5])
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast",
                               "-crf", "16", "-threads", "2", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", saida], stdin=subprocess.PIPE)
        s = skia.Surface(W, H)
        for f in range(a, b):
            s.getCanvas().resetMatrix()
            pinta(s.getCanvas(), V, C, f / FPS)
            ff.stdin.write(s.toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
        ff.stdin.close()
        sys.exit(ff.wait())
    else:
        n, juntos = 12, 3  # pedacos curtos, 3 por vez: um trecho pesado nao segura o resto
        base = os.path.join(pasta, "som", "parte")

        def pedaco(k):
            return subprocess.run([sys.executable, __file__, pasta, "parte", "%s%d.mp4" % (base, k), str(V.N * k // n), str(V.N * (k + 1) // n)]).returncode

        with ThreadPoolExecutor(juntos) as ex:
            if any(ex.map(pedaco, range(n))):
                sys.exit("erro no render")
        open(base + "s.txt", "w").write("".join("file 'parte%d.mp4'\n" % k for k in range(n)))
        L = "loudnorm=I=-14:TP=-1.5:LRA=11"
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pasta + "/som/mix.wav", "-af", L + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
        L += ":measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true,aresample=48000" % tuple(j[x] for x in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", base + "s.txt", "-i", pasta + "/som/mix.wav", "-af", L, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", saida], check=True)
        print("ok", saida)
