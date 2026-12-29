"""blender -b -P teste_elenco.py -- SAIDA nome nome ... : folha com 3 pessoas por quadro"""
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gente import *
a = sys.argv[sys.argv.index("--") + 1:]
P = Palco(8, 50)
P.s.render.resolution_x, P.s.render.resolution_y = 1920, 1080
P.cam.data.sensor_fit = "VERTICAL"
P.cam.data.angle = 2 * math.atan(1080 / 200 / DIST)
for k in range(1, len(a), 3):
    q = Quadro()
    q.add(box(-900, 0, 2000, 1920), flat("0C2530"))
    for i, n in enumerate(a[k:k + 3]):
        pessoa(q, n, -80 + i * 620, 880, .62, [dict(yaw=.2, smile=.6), dict(yaw=-.3, open=.6, brow=.4), dict(brow=-.3, yaw=.1)][i], i * 1.5,
               lambda q, F, i=i: braco(q, F, (-430, 230), (-560, 520), (-380, 330), ["aberta", "punho", "aponta"][i], manga=.5 if F["roupa"] == "camiseta" else 1))
    P.desenha(q, os.path.join(a[0], "elenco_%d.png" % (k // 3)))
