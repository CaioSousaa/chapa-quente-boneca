"""Teste do molde da Fernanda: um plano so, dialogo com o ex na imaginacao."""
import json
from pathlib import Path

from filme import *
from fernanda import *
from fernanda import suave

CLIMA = "leve"
F = json.loads((Path(__file__).parent / "som" / "tempo.json").read_text())["falas"]


def cenas(V):
    V.claro, V.leg_y = True, lambda w: 250 if w["quem"] == "FERNANDA" else 1440  # a fala imaginada fica embaixo do balao
    T = V.T
    fe = [(f["inicio"], f["fim"]) for f in F if f["quem"] == "FERNANDA"]
    vi = [(f["inicio"], f["fim"]) for f in F if f["quem"] == "VINI"]
    vib, ele, sabe, oi, eu, voce = T("celular"), T("era ele"), T("e sabe"), T("oi sumida"), T("sumida eu"), T("quem sumiu")
    A = Ator(V, "fernanda", [
        (0, dict(yaw=-.2, gy=.2, brow=.3, wide=-.3, tela=.5)), (T("senta"), dict(yaw=.25, smile=.6, brow=.5, roll=.25)),
        (T("eu tava"), dict(yaw=-.25, gy=.3, blink=.25, wide=-.4, roll=-.1)), (T("plena"), dict(yaw=.15, smile=.85, blink=.5, roll=.45, brow=.3)),
        (vib, dict(yaw=.1, pitch=.35, gy=.8, gx=.3, brow=.6)), (ele, dict(brow=1, smile=.2, pitch=-.15, roll=-.15)),
        (sabe, dict(yaw=.3, smile=.6, brow=.4, roll=.2, blink=.1)), (oi - .1, dict(yaw=.5, pitch=-.2, gx=.7, gy=-.7, brow=.3, roll=.15)),
        (eu, dict(yaw=0, brow=1, pitch=-.2, wide=-.1)), (voce, dict(yaw=-.25, brow=-.35, smile=.15, roll=-.25)), (V.dur - .7, dict(yaw=-.35, smile=.65, blink=.42, gx=.5, roll=.35, brow=.2)),
    ], fe, dict(tela=.5))
    B = Ator(V, "vini", [(oi - .3, dict(yaw=-.3, smile=.8, brow=.5, blink=.2, tela=.1, roll=.3))], vi, semente=2)
    direita = [(0, "batom"), (T("senta"), "batom-pausa"), (T("passando"), "batom"), (T("plena"), "batom-pausa"), (eu - .6, "choque"), (voce + .1, "mesa")]
    esquerda = [(0, "mesa"), (T("que la"), "fala"), (T("eu tava"), "mesa"), (ele, "peito"), (sabe, "fala"), (oi - .2, "mesa"), (eu - .1, "choque"), (voce, "fala"), (V.dur - .8, "mesa")]

    def cena(q, t):
        dx = -112 * suave((t - oi + .45) / .45) * (1 - suave((t - eu + .25) / .3))
        x, y = CX + dx, CY - .35 * dx
        p = A.pose(t)
        p["vento"] = .5 * math.sin(t * 1.9) - 1.2 * p["roll"] + .35 * math.sin(t * 3.3 + 1)
        cadeira(q, dx * .8)
        fernanda(q, x, y, ESC, p, 0, lambda q, hw: maos(q, hw, x, y, ESC, t, esquerda, direita))
        penteadeira(q, 1 + .05 * math.sin(t * 7))
        celular(q, t, vib + .35)
        k = suave((t - oi + .3) / .22) * (1 - suave((t - eu + .22) / .16))
        if k > .05:
            pop = k
            nuvem(q, lambda q: pessoa(q, "vini", 790, 430, .36, B.pose(t)), 790, 440, k=pop)

    return [Cena(0, f_quarto, cena, [
        (0, dict(x=545, y=930, perto=13, ox=-160, rol=-1.5)), (1.7, dict(y=975, perto=1.5, ox=120, rol=.5)), (T("batom"), dict(x=560, y=930, perto=11, ox=-140)),
        (vib, dict(y=990, perto=3, ox=60)), (ele + .1, dict(y=900, perto=11, ox=-60, rol=1.5)), (sabe + .5, dict(y=940, perto=4, ox=110)), (oi, dict(y=900, perto=3.5, ox=60)),
        (eu - .25, dict(y=900, perto=2.6, ox=20)), (eu + .15, dict(y=880, perto=14, rol=2)), (voce, dict(y=930, perto=6, ox=-120)), (V.dur, dict(y=920, perto=10, ox=90, rol=-1))],
        treme=((vib + .35, 7), (eu + .05, 22)))]


def sons(V):
    vib, ele, oi, eu = V.T("celular"), V.T("era ele"), V.T("oi sumida"), V.T("sumida eu")
    return [(vib + .35, "vibra", .22), (ele + .05, "pop", .16), (oi - .3, "brilho", .2), (eu - .22, "pop", .2), (eu + .02, "estouro", .28), (V.dur - .75, "brilho", .14)]
