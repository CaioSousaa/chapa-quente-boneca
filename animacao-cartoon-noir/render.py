"""blender -b -P animacao-cartoon-noir/render.py -- SAIDA quadros [nome ...]
blender -b -P animacao-cartoon-noir/render.py -- SAIDA anima NOME INICIO FIM"""
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from elenco import *  # noqa: E402,F401,F403
from elenco import BASE, CANAIS  # noqa: E402

FPS, N = 30, 120
TITULO = {"trump": ["Donald", "Trump"], "lula": ["Lula"], "bolsonaro": ["Jair", "Bolsonaro"]}
ESC = {"trump": (540, 930, .98), "lula": (540, 910, 1.02), "bolsonaro": (540, 890, 1.0)}

QUADROS = {
    "trump": [dict(yaw=-.25, roll=-.15, brow=-.5, wide=-.35, gx=-.1),
              dict(yaw=.45, pitch=-.15, open=.75, wide=-.25, brow=.7, gx=.3, roll=.3),
              dict(yaw=-.4, smile=.9, wide=.45, blink=.45, brow=.1, roll=-.4)],
    "lula": [dict(yaw=.2, smile=.9, wide=.3, open=.12, brow=.4, blink=.15),
             dict(yaw=-.45, open=.85, smile=.5, wide=.15, brow=.8, gx=-.3, roll=-.3),
             dict(yaw=.4, pitch=.15, brow=-.4, gx=.4, blink=.2, roll=.25)],
    "bolsonaro": [dict(yaw=.2, brow=-.2, gx=.1, smile=.1),
                  dict(yaw=-.45, open=.8, wide=.05, brow=.7, gx=-.3, roll=.25),
                  dict(yaw=.35, smile=.95, wide=.4, open=.2, blink=.4, brow=.4, roll=-.3)],
}


def cena(q, nome, pose, k=1.0, ditas=9, cam=(0, 0, 0)):
    fundo(q, nome, k)
    x, y, s = ESC[nome]
    personagem(q, nome, x, y, s, pose)
    vinheta(q)
    q.z = 2.6
    legenda(q, TITULO[nome], ditas, cam=cam)


def mesa(q):
    """Os tres na mesma mesa, enquadramento do plano da pizza."""
    fundo(q, "sala")
    personagem(q, "lula", 540, 830, .46, dict(smile=.9, open=.45, wide=.2, brow=.5, tela=.25), 0)
    personagem(q, "trump", 235, 960, .52, dict(yaw=.8, brow=-.4, wide=-.3, gx=.8, tela=.25, roll=.15), .8)
    personagem(q, "bolsonaro", 850, 960, .52, dict(yaw=-.8, brow=.6, open=.25, gx=-.8, tela=.25, roll=-.15), 1.6)
    q.warp, q.z = None, 2.4
    t = Polygon([(60, 1390), (1020, 1390), (1240, 1760), (-160, 1760)])
    q.add(t.buffer(12), flat(INK))
    q.add(t, flat("3A2116"))
    q.add(t, glow("C77A34", 540, 1480, 620, 260, .75))
    for i in range(6):
        q.add(ink([(-60 + i * 30, 1440 + i * 55), (540, 1446 + i * 55), (1140 - i * 20, 1438 + i * 55)], 4), flat(INK, .6))
    q.add(box(-200, 1760, 1300, 1840), flat("180D09"))
    q.add(box(-200, 1760, 1300, 1766), flat("6B3E22"))
    cx = Polygon([(330, 1455), (750, 1455), (830, 1660), (250, 1660)])
    q.add(cx.buffer(10), flat(INK))
    q.add(cx, flat("9A6B3E"))
    q.add(Polygon([(250, 1660), (830, 1660), (830, 1694), (250, 1694)]), flat("5E3D22"))
    pz = affinity.scale(Point(540, 1556).buffer(1, 48), 228, 84)
    fal = Polygon([(540, 1556), (800, 1580), (740, 1720), (610, 1700)])
    q.add(pz.difference(fal).buffer(5), flat(INK))
    q.add(pz.difference(fal), flat("B8692B"))
    mi = affinity.scale(pz, .88, .86).difference(fal.buffer(3))
    q.add(mi, flat("F0B544"))
    for a, b in ((400, 1540), (470, 1512), (560, 1508), (640, 1530), (450, 1590), (540, 1604), (690, 1556), (385, 1572), (520, 1548)):
        c = affinity.scale(Point(a, b).buffer(1), 27, 12).intersection(mi)
        q.add(c.buffer(3), flat("5A1510"))
        q.add(c, flat("C23A24"))
    for i in range(4):
        an = math.pi * i / 4 + .3
        dx, dy = math.cos(an) * 226, math.sin(an) * 82
        q.add(ink([(540 - dx, 1556 - dy), (540 + dx, 1556 + dy)], 4, (1, 1)).difference(fal), flat(INK, .8))
    vinheta(q)
    q.z = 2.8
    legenda(q, ["Mesa", "pra", "três"], 9)


def roteiro(nome):
    """Alvos por quadro (15 poses/s, mantidas por 2 quadros) -> molas no torch."""
    rng = np.random.RandomState({"trump": 4, "lula": 7, "bolsonaro": 12}[nome])
    A, B, C = ({**BASE, **q} for q in QUADROS[nome])
    al = np.zeros((N, len(CANAIS)))
    for f in range(N):
        g = f - f % 2
        t = g / FPS
        p = dict(A if t < .8 else B if t < 2.7 else C)
        if .8 <= t < 2.7:  # fala: silabas de ~0,17 s, com a cabeca marcando
            sil = int((t - .8) / .1667)
            r = np.random.RandomState(sil * 31 + rng.randint(1, 2) + len(nome))
            fase = ((t - .8) % .1667) / .1667
            p["open"] = (.35 + .6 * r.rand()) * (1 if fase < .6 else .25)
            p["wide"] = B["wide"] + r.uniform(-.35, .3)
            p["yaw"] = B["yaw"] * (1 if t < 1.8 else -.6)
            p["roll"] = B["roll"] * (1 if t < 1.8 else -1)
            p["pitch"] = .25 * (1 if sil % 3 == 0 else -.2)
            p["gx"] = B["gx"] * (1 if t < 1.7 else -1)
        p["bob"] = 5 * math.sin(t * 2.6)
        al[f] = [p[c] for c in CANAIS]
    x = molas(al, FPS, 3.4, .6).numpy()
    rapido = molas(al, FPS, 9, .8).numpy()
    for c in ("open", "wide"):
        x[:, CANAIS.index(c)] = rapido[:, CANAIS.index(c)]
    poses = []
    for f in range(N):
        g = f - f % 2
        v = x[g] if f % 2 == 0 or g + 2 >= N else (x[g] + x[g + 2]) / 2  # pose a cada 2, intermediario linear
        p = dict(zip(CANAIS, (float(k) for k in v)))
        for b0 in (16, 62, 96):  # piscadas
            d = abs(f - b0)
            if d < 4:
                p["blink"] = max(p["blink"], 1 - d / 4)
        poses.append(p)
    return poses


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]
    sai, modo = a[0], a[1]
    os.makedirs(sai, exist_ok=True)
    if modo == "quadros":
        P = Palco(24)
        for nome in a[2:] or ["trump", "lula", "bolsonaro", "mesa"]:
            for i in range(1 if nome == "mesa" else 3):
                q = Quadro()
                mesa(q) if nome == "mesa" else cena(q, nome, QUADROS[nome][i])
                P.desenha(q, os.path.join(sai, "%s_%d.png" % (nome, i + 1)), (0, 0, 0))
    else:
        nome, ini, fim = a[2], int(a[3]), int(a[4])
        P, poses = Palco(8), roteiro(nome)
        for f in range(ini, min(fim, N)):
            q = Quadro()
            t = f / FPS
            cam = (10 * math.sin(t * .9), 5 * math.cos(t * .7), 2.6 * t / 4)
            cena(q, nome, poses[f], 1 + .04 * math.sin(t * 9) * math.sin(t * 5), 1 + int(t > .35), cam)
            P.desenha(q, os.path.join(sai, "%s_%04d.png" % (nome, f)), cam)
