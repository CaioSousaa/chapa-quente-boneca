"""Motor "noir 2D" no Blender: desenho vetorial (shapely) -> malha -> EEVEE.

Estilo: contorno preto grosso, sombra chapada com borda dura, contraluz ciano,
luz de tela vindo de baixo em degrade. A deformacao (giro falso, mandibula,
molas) e calculada em lote no PyTorch. Coordenadas em pixels 1080x1920, y para baixo.
"""
import math
import os
import sys

LIBS = os.environ.get("NOIR_LIBS", os.path.expanduser("~/Library/Application Support/noir2d/libs"))
sys.path.append(LIBS)

import bpy  # noqa: E402
import mapbox_earcut as earcut  # noqa: E402
import numpy as np  # noqa: E402
import torch  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from shapely import affinity  # noqa: E402
from shapely.geometry import Point, Polygon, box  # noqa: E402
from shapely.ops import unary_union  # noqa: E402

torch.set_num_threads(2)
W, H, DIST = 1080, 1920, 40.0
INK = "05080B"


# ---------- geometria ----------
def spline(pts, closed=False, n=10):
    """Catmull-Rom. Ponto com 3o valor = quina viva."""
    P = [np.array(p[:2], float) for p in pts]
    corner = [len(p) > 2 for p in pts]
    N = len(P)
    out = []
    for i in range(N if closed else N - 1):
        a, b = P[i], P[(i + 1) % N]
        prev = P[i - 1] if (closed or i > 0) else a
        nxt = P[(i + 2) % N] if (closed or i + 2 < N) else b
        ta = (b - a) * 0.5 if corner[i] else (b - prev) * 0.5
        tb = (b - a) * 0.5 if corner[(i + 1) % N] else (nxt - a) * 0.5
        L = np.linalg.norm(b - a) + 1e-6
        for t in (ta, tb):
            k = np.linalg.norm(t)
            if k > L:
                t *= L / k
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append((2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * ta
                       + (-2 * t3 + 3 * t2) * b + (t3 - t2) * tb)
    if not closed:
        out.append(P[-1])
    return np.array(out)


def shape(pts, n=10):
    return Polygon(spline(pts, True, n)).buffer(0)


def mirror(pts):
    return [(-p[0],) + tuple(p[1:]) for p in pts]


def sym(right):
    """Contorno simetrico a partir do lado direito (de cima para baixo)."""
    return list(right) + [q for q in mirror(right)[::-1] if abs(q[0]) > 1e-6]


def ink(pts, w=8, taper=(0.1, 0.1), n=10, peak=0.5):
    """Traco de pincel: engrossa no meio e afina nas pontas."""
    if len(pts) < 2:  # linha que ainda esta nascendo: sem dois pontos nao ha traco
        return Polygon()
    c = spline(pts, False, n)
    d = np.gradient(c, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    nor = np.stack([-d[:, 1], d[:, 0]], 1)
    t = np.linspace(0, 1, len(c))
    prof = np.where(t < peak, taper[0] + (1 - taper[0]) * np.sin(t / peak * math.pi / 2),
                    taper[1] + (1 - taper[1]) * np.sin((1 - t) / (1 - peak) * math.pi / 2))
    h = (prof * w / 2)[:, None]
    return Polygon(np.vstack([c + nor * h, (c - nor * h)[::-1]])).buffer(0)


def between(a, b, k, n=12):
    """Curva interpolada entre duas guias (mechas de cabelo)."""
    A, B = spline(a, False, n), spline(b, False, n)
    i = np.linspace(0, 1, 40)
    f = lambda C: np.stack([np.interp(i, np.linspace(0, 1, len(C)), C[:, j]) for j in (0, 1)], 1)
    return [tuple(p) for p in f(A) * (1 - k) + f(B) * k]


def move(g, dx, dy):
    return affinity.translate(g, dx, dy)


def rim(g, dx=-13, dy=3):
    """Filete de contraluz: o que sobra quando a forma anda para o lado."""
    return g.difference(move(g, dx, dy))


# ---------- molas em PyTorch ----------
def molas(alvos, fps=30, freq=3.2, amort=0.55):
    """alvos: (quadros, canais). Segue o alvo com atraso e leve passada do ponto."""
    alvos = torch.as_tensor(alvos, dtype=torch.float32)
    x, v = alvos[0].clone(), torch.zeros_like(alvos[0])
    w, sub, out = 2 * math.pi * freq, 8, []
    dt = 1 / fps / sub
    for a in alvos:
        for _ in range(sub):
            v = v + (w * w * (a - x) - 2 * amort * w * v) * dt
            x = x + v * dt
        out.append(x.clone())
    return torch.stack(out)


# ---------- materiais ----------
def lin(hexa):
    c = [int(hexa[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


_mats = {}


def flat(hexa, a=1.0):
    return ("flat", hexa, a)


def glow(hexa, cx, cy, rx, ry, a=1.0):
    return ("rad", hexa, cx, cy, rx, ry, a)


def ramp(hexa, x0, y0, x1, y1, a=1.0):
    """alpha 0 em (x0,y0) -> a em (x1,y1)"""
    return ("lin", hexa, x0, y0, x1, y1, a)


def material(spec):
    if spec in _mats:
        return _mats[spec]
    m = bpy.data.materials.new("m%d" % len(_mats))
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    out, em = N("ShaderNodeOutputMaterial"), N("ShaderNodeEmission")
    em.inputs[0].default_value = (*lin(spec[1]), 1)
    if spec[0] == "flat" and spec[2] >= 1:
        L(em.outputs[0], out.inputs[0])
    else:
        m.surface_render_method = "BLENDED"
        mix, tr = N("ShaderNodeMixShader"), N("ShaderNodeBsdfTransparent")
        L(tr.outputs[0], mix.inputs[1])
        L(em.outputs[0], mix.inputs[2])
        L(mix.outputs[0], out.inputs[0])
        if spec[0] == "flat":
            mix.inputs[0].default_value = spec[2]
        else:
            uv, mr = N("ShaderNodeUVMap"), N("ShaderNodeMapRange")
            uv.uv_map = "uv"
            mr.interpolation_type = "SMOOTHSTEP"
            sub = N("ShaderNodeVectorMath")
            sub.operation = "SUBTRACT"
            L(uv.outputs[0], sub.inputs[0])
            if spec[0] == "rad":
                _, _, cx, cy, rx, ry, a = spec
                sub.inputs[1].default_value = (cx, cy, 0)
                mul, ln = N("ShaderNodeVectorMath"), N("ShaderNodeVectorMath")
                mul.operation, ln.operation = "MULTIPLY", "LENGTH"
                mul.inputs[1].default_value = (1 / rx, 1 / ry, 0)
                L(sub.outputs[0], mul.inputs[0])
                L(mul.outputs[0], ln.inputs[0])
                L(ln.outputs["Value"], mr.inputs[0])
                mr.inputs[1].default_value, mr.inputs[2].default_value = 0, 1
                mr.inputs[3].default_value, mr.inputs[4].default_value = a, 0
            else:
                _, _, x0, y0, x1, y1, a = spec
                sub.inputs[1].default_value = (x0, y0, 0)
                dx, dy = x1 - x0, y1 - y0
                q = dx * dx + dy * dy
                dot = N("ShaderNodeVectorMath")
                dot.operation = "DOT_PRODUCT"
                dot.inputs[1].default_value = (dx / q, dy / q, 0)
                L(sub.outputs[0], dot.inputs[0])
                L(dot.outputs["Value"], mr.inputs[0])
                mr.inputs[1].default_value, mr.inputs[2].default_value = 0, 1
                mr.inputs[3].default_value, mr.inputs[4].default_value = 0, a
            L(mr.outputs[0], mix.inputs[0])
    _mats[spec] = m
    return m


# ---------- quadro ----------
class Quadro:
    """Lista de formas de um quadro, na ordem de pintura."""

    def __init__(self):
        self.ops = []
        self.warp = None
        self.z = 0.0
        self.tela = False  # True: preso na lente (legenda, objeto que cruza a troca de cena)

    def add(self, g, mat, lift=0.0):
        if g is None or g.is_empty:
            return
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon" and p.area > 1.5:
                self.ops.append((p, mat, self.warp, lift, "tela" if self.tela else self.z))

    def malhas(self):
        prep = []
        for p, mat, warp, lift, z in self.ops:
            rings = [np.array(p.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in p.interiors]
            v = np.vstack(rings)
            ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
            tri = earcut.triangulate_float64(v, ends).reshape(-1, 3)
            prep.append([v, tri, mat, warp, lift, z, v])
        grupos = {}
        for i, q in enumerate(prep):
            if q[3] is not None:
                grupos.setdefault(id(q[3]), []).append(i)
        for idx in grupos.values():  # um lote por personagem
            pts = torch.tensor(np.vstack([prep[i][0] for i in idx]), dtype=torch.float32)
            lf = torch.cat([torch.full((len(prep[i][0]),), float(prep[i][4])) for i in idx])
            res = prep[idx[0]][3](pts, lf).numpy()
            k = 0
            for i in idx:
                n = len(prep[i][0])
                prep[i][6] = res[k:k + n]
                k += n
        return prep


class Palco:
    def __init__(self, amostras=16, escala=100):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        s = self.s = bpy.context.scene
        s.render.engine = "BLENDER_EEVEE"
        s.eevee.taa_render_samples = amostras
        s.render.resolution_x, s.render.resolution_y = W, H
        s.render.resolution_percentage = escala
        s.view_settings.view_transform = "Standard"
        s.render.image_settings.file_format = "PNG"
        s.render.image_settings.color_mode = "RGB"
        s.render.filter_size = 1.1
        s.world = bpy.data.worlds.new("w")
        cam = bpy.data.cameras.new("c")
        cam.sensor_fit = "VERTICAL"
        cam.angle = 2 * math.atan(H / 200 / DIST)
        cam.clip_end = 200
        self.cam = bpy.data.objects.new("c", cam)
        s.collection.objects.link(self.cam)
        s.camera = self.cam
        self.objs, self.fixos = [], {}

    def _poe(self, prep, lista):
        """Vira objeto do Blender. O que e "tela" fica preso na camera."""
        for i, (v, tri, mat, _, _, z0, r) in enumerate(prep):
            if z0 == "tela":
                d = 12 - i * 0.002
                k = d / DIST / 100
            else:
                z = z0 + i * 0.004
                k = (DIST - z) / DIST / 100
            me = bpy.data.meshes.new("f")
            co = np.zeros((len(r), 3))
            co[:, 0], co[:, 1] = (r[:, 0] - W / 2) * k, (H / 2 - r[:, 1]) * k
            me.from_pydata(co.tolist(), [], tri.tolist())
            if mat[0] in ("rad", "lin"):
                uv = me.uv_layers.new(name="uv")
                li = np.zeros(len(me.loops), np.int32)
                me.loops.foreach_get("vertex_index", li)
                uv.data.foreach_set("uv", v[li].astype(np.float32).ravel())
            me.materials.append(material(mat))
            o = bpy.data.objects.new("f", me)
            if z0 == "tela":
                o.matrix_world = self.cam.matrix_world @ Matrix.Translation((0, 0, -d))
            else:
                o.location.z = z
            self.s.collection.objects.link(o)
            lista.append(o)

    def mira(self, x=W / 2, y=H / 2, perto=0.0, ox=0.0, oy=0.0, rol=0.0):
        """Camera de verdade: olha para (x,y) em px, chega "perto" (unidades), gira em volta por (ox,oy) px, inclina rol graus."""
        alvo = Vector(((x - W / 2) / 100, (H / 2 - y) / 100, 0))
        pos = alvo + Vector((ox / 100, -oy / 100, 0))
        pos.z = math.sqrt(max(16.0, (DIST - perto) ** 2 - (ox * ox + oy * oy) / 1e4))
        tras = (pos - alvo).normalized()
        dire = Vector((0, 1, 0)).cross(tras).normalized()  # "para cima" e sempre o Y do mundo
        cima = tras.cross(dire)
        giro = Matrix((dire, cima, tras)).transposed().to_4x4()
        self.cam.matrix_world = Matrix.Translation(pos) @ giro @ Matrix.Rotation(math.radians(rol), 4, "Z")

    def fixo(self, chave, faz):
        """Cenario que nao muda: desenha uma vez e so liga e desliga."""
        if chave not in self.fixos:
            q = Quadro()
            faz(q)
            self.fixos[chave] = []
            self._poe(q.malhas(), self.fixos[chave])
        for c, l in self.fixos.items():
            for o in l:
                o.hide_render = c != chave

    def desenha(self, q, destino, cam=None):
        for o in self.objs:
            me = o.data
            bpy.data.objects.remove(o)
            bpy.data.meshes.remove(me)
        self.objs = []
        if cam is not None:  # animacao simples: x,y em px e aproximacao
            self.cam.location = (cam[0] / 100, -cam[1] / 100, DIST - cam[2])
        self._poe(q.malhas(), self.objs)
        self.s.render.filepath = destino
        bpy.ops.render.render(write_still=True)


_fonte = {}


GIBI = os.path.expanduser("~/Library/Application Support/noir2d/fontes/Bangers-Regular.ttf")  # licenca OFL, do Google Fonts


def texto(txt, x, y, tam, arq="/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf"):
    """Texto -> lista de poligonos, em px. Devolve (formas, largura)."""
    if arq not in _fonte:
        _fonte[arq] = bpy.data.fonts.load(arq)
    key = (txt, tam, arq)
    if key not in _fonte:
        cu = bpy.data.curves.new("t", "FONT")
        cu.body, cu.font, cu.size, cu.fill_mode = txt, _fonte[arq], tam, "FRONT"
        ob = bpy.data.objects.new("t", cu)
        bpy.context.scene.collection.objects.link(ob)
        dg = bpy.context.evaluated_depsgraph_get()
        me = ob.evaluated_get(dg).to_mesh()
        ps = [Polygon([(me.vertices[i].co.x, -me.vertices[i].co.y) for i in f.vertices]) for f in me.polygons]
        g = unary_union([p.buffer(0.02) for p in ps if p.area > 0])
        bpy.data.objects.remove(ob)
        _fonte[key] = g
    g = _fonte[key]
    return move(g, x, y), g.bounds[2]


def presa_na_tela(cam, z):
    """Desfaz o movimento da camera: a legenda fica parada, so o desenho anda."""
    def f(v, lift):
        k, g = (DIST - cam[2] - z) / DIST, DIST / (DIST - z)
        meio = torch.tensor([W / 2, H / 2])
        return meio + (torch.tensor([float(cam[0]), float(cam[1])]) + (v - meio) * k) * g
    return f


def legenda(q, palavras, ditas, y=290, cam=(0, 0, 0), tela=False, idade=1.0, vez=0):
    """Letra de gibi solta, sem caixa. A palavra da vez salta em dourado; as ditas ficam brancas; as proximas, apagadas.
    idade: segundos desde que a palavra da vez comecou. vez: numero do bloco, so para variar a inclinacao."""
    tam, esp = 124, 30
    q.warp = None if tela else presa_na_tela(cam, q.z + len(q.ops) * 0.004)
    P = [texto(p.upper(), 0, 0, tam, GIBI) for p in palavras]
    tot = sum(l for _, l in P) + esp * (len(P) - 1)
    k = min(1, 900 / tot)
    x, letras = -tot / 2, []
    for i, (g, l) in enumerate(P):
        g = move(g, x, 43)
        if i == ditas - 1:
            pop = 1.07 + .3 * math.exp(-idade * 13)
            g = affinity.rotate(affinity.scale(g, pop, pop, origin=(x + l / 2, 10)), -3 * math.exp(-idade * 9), origin=(x + l / 2, 10))
        letras.append(g)
        x += l + esp
    pos = lambda g: affinity.translate(affinity.rotate(affinity.scale(g, k, k, origin=(0, 0)), (-2.2, 1.6, -1.2, 2.2)[vez % 4], origin=(0, 0)), W / 2, y)
    letras = [pos(g) for g in letras]
    borda = unary_union(letras).buffer(11)
    q.add(unary_union([move(borda, 1.5 * n, 2.2 * n) for n in range(1, 6)]), flat("0E3A4C"))
    q.add(borda, flat(INK))
    baixo = pos(box(-900, 6, 900, 200))
    for i, g in enumerate(letras):
        claro, escuro = ("FFD23F", "F59A23") if i == ditas - 1 else (("FFFFFF", "D5E6EC") if i < ditas else ("71828A", "5E6E76"))
        q.add(g, flat(claro))
        q.add(g.intersection(baixo), flat(escuro))


__all__ = [n for n in dir() if not n.startswith("__")]
