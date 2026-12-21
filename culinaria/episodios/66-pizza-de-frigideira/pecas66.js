// Ep. 66 (pizza de frigideira, receita): pieces. A layered pizza disc (bottom crust, dough, sauce, melted cheese)
// built from extruded sectors, so a slice can be cut out and its side shows the layers (black burnt bottom, pale
// raw dough, cheese that did not melt); loose cheese shreds and ham cubes; the dough ball that gets kneaded smooth;
// the rolling pin; the flour heap in the bowl. Everything is a pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
export const COR = {
  crua: '#f1e2bf', cozida: '#efd08e', fundoCru: '#ecd7a6', dourado: '#d4913c', queimado: '#1f1712',
  molho: '#c7351e', queijo: '#ffe08a', queijoCru: '#fff4d2', presunto: '#f2a0a6', farinha: '#fbf8f0',
};

/** sector (theta0..theta1) of radius r extruded upward by h (base at y 0) */
function setor(r, a0, a1, h) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, r, a0, a1, false);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: Math.max(6, Math.round(((a1 - a0) / (Math.PI * 2)) * 48)) });
  g.rotateX(-Math.PI / 2);   // shape xy -> xz, extrusion along +y
  return g;
}
/** spotted texture for the crust bottom (UVs of the extruded caps are in meters: map the disc of radius r). */
function texManchas(r, base, mancha, n = 26, seed = 3) {
  const rr = rng(seed);
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { x.fillStyle = mancha; x.globalAlpha = 0.35 + 0.4 * rr(); x.beginPath(); x.ellipse(rr() * w, rr() * h, 8 + 18 * rr(), 6 + 14 * rr(), rr() * 3, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / (2 * r), 1 / (2 * r)); tex.offset.set(0.5, 0.5);
  return tex;
}

/**
 * Pizza (base at y 0, radius r): layers fundo (bottom crust), massa (dough), molho (sauce), queijo (melted cheese).
 * Built as the whole disc minus a slice of angle `fatia`, plus the slice itself (fatia.g), so the slice can be lifted.
 * aplicar({ fundo: 'cru'|'dourado'|'queimado', massa 0..1 cooked, molho 0..1 (radius frac), molhoAlto 0..1 (thick,
 *   overflowing), queijo 0..1 melted, fatiaFora bool })
 */
export class Pizza {
  constructor(r = 0.15, fatia = Math.PI / 4) {
    this.r = r; this.ang = fatia;
    const g = (this.g = grupo());
    this.mFundo = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
    this.texDour = texManchas(r, COR.dourado, '#8a4f1a', 30, 3);
    this.texQueim = texManchas(r, '#3a2416', '#0a0605', 34, 5);
    this.texCru = texManchas(r, COR.fundoCru, '#e3c88f', 10, 7);
    this.mMassa = matDin(COR.crua, { rugosidade: 0.85, liso: true });
    this.mMolho = matDin(COR.molho, { rugosidade: 0.35, liso: true });
    this.mQueijo = matDin(COR.queijo, { rugosidade: 0.3, liso: true });
    const HF = 0.003, HM = 0.009, HS = 0.0025, HQ = 0.003;
    this.H = { HF, HM, HS, HQ };
    const camadas = (a0, a1) => {
      const c = grupo();
      const fundo = malha(setor(r, a0, a1, HF), this.mFundo);
      const massa = malha(setor(r * 0.99, a0, a1, HM), this.mMassa, [0, HF, 0]);
      const molho = malha(setor(r, a0, a1, HS), this.mMolho, [0, HF + HM, 0]);
      const queijo = malha(setor(r, a0, a1, HQ), this.mQueijo, [0, HF + HM + HS, 0]);
      c.add(fundo, massa, molho, queijo);
      return { c, fundo, massa, molho, queijo };
    };
    this.corpo = camadas(fatia, Math.PI * 2);
    g.add(this.corpo.c);
    this.fatia = camadas(0, fatia);
    // slice in its own pivot: the slice tip sits at the center; `dobra` bends its outer half down
    this.fatiaG = grupo();
    this.fatiaG.add(this.fatia.c);
    g.add(this.fatiaG);
    this.aplicar({});
  }
  aplicar(e = {}) {
    const f = e.fundo ?? 'cru';
    this.mFundo.map = f === 'dourado' ? this.texDour : f === 'queimado' ? this.texQueim : this.texCru;
    this.mFundo.needsUpdate = true;
    this.mMassa.color.set(COR.crua).lerp(C1.set(COR.cozida), clamp(e.massa ?? 0));
    this.mMassa.roughness = lerp(0.95, 0.7, clamp(e.massa ?? 0));
    const ms = clamp(e.molho ?? 0), alto = clamp(e.molhoAlto ?? 0);
    const q = clamp(e.queijo ?? 0);
    for (const L of [this.corpo, this.fatia]) {
      L.molho.visible = ms > 0.01;
      const sr = Math.max(0.01, 0.88 * ms + 0.2 * alto);
      L.molho.scale.set(sr, 1 + 2.5 * alto, sr);
      L.queijo.visible = q > 0.01;
      L.queijo.scale.set(0.84 * Math.max(0.01, q), 1, 0.84 * Math.max(0.01, q));
      L.queijo.position.y = this.H.HF + this.H.HM + this.H.HS * (1 + 2.5 * alto);
    }
    this.mQueijo.color.set(COR.queijoCru).lerp(C1.set(COR.queijo), q);
    this.mQueijo.roughness = lerp(0.7, 0.2, q);
    this.fatia.c.visible = !e.semFatia;
  }
  /** total height of the top (local) */
  topo(alto = 0) { const { HF, HM, HS, HQ } = this.H; return HF + HM + HS * (1 + 2.5 * alto) + HQ; }
}

/** Cheese shreds (unmelted) and ham cubes on a disc. */
export class Coberturas {
  constructor(cena, n, cor, forma = 'tira') {
    this.n = n;
    this.mt = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55 });
    this.m = instanciado(new THREE.BoxGeometry(1, 1, 1), this.mt, n, false);
    cena.add(this.m);
    this.forma = forma;
    const r = rng(n * 13 + cor.length);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), ry: r() * 6.28, rx: (r() - 0.5) * 0.6, s: 0.7 + 0.6 * r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  /** o: { centro, R, nv, queda(i), derrete 0..1 (shreds flatten and fade), hq } */
  set(o) {
    const { centro, R = 0.12, nv = this.n, derrete = 0, hq = 0.2 } = o;
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const k = o.queda ? clamp(o.queda(i)) : 1;
      if (i >= nv || k <= 0 || derrete > 0.98) { this.m.setMatrixAt(i, ZERO); continue; }
      const x = centro[0] + Math.cos(p.a) * p.d * R, z = centro[2] + Math.sin(p.a) * p.d * R;
      const y = centro[1] + 0.003 + (1 - k * k) * hq - 0.002 * derrete;
      const s = p.s * (1 - derrete);
      if (this.forma === 'tira') poe(this.m, i, x, y, z, 0.022 * s + 0.004 * derrete, 0.003 * s, 0.004 * (1 + derrete), qEuler(p.rx * (1 - k) * 4 + p.rx, p.ry, 0, 'XYZ', Q1));
      else poe(this.m, i, x, y, z, 0.012 * p.s, 0.006 * p.s, 0.012 * p.s, qEuler(p.rx, p.ry, (1 - k) * 3, 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Dough ball that gets kneaded: lisa 0..1 (rough -> smooth), aperta 0..1 (squash), abre 0..1 (rolled disc). */
export class Massa {
  constructor(rDisco = 0.15) {
    this.rD = rDisco;
    const g = (this.g = grupo());
    this.m = matDin(COR.crua, { rugosidade: 0.9, liso: true });
    this.bolaAspera = malha(tremer(new THREE.IcosahedronGeometry(0.06, 2), 0.012, 6), matDin(COR.crua, { rugosidade: 0.95 }));
    this.bolaLisa = malha(new THREE.SphereGeometry(0.06, 24, 16), this.m);
    this.disco = malha(new THREE.CylinderGeometry(1, 1, 1, 40), this.m);
    g.add(this.bolaAspera, this.bolaLisa, this.disco);
    this.aplicar({});
  }
  aplicar(e = {}) {
    const lisa = clamp(e.lisa ?? 0), ap = clamp(e.aperta ?? 0), ab = clamp(e.abre ?? 0);
    const bola = ab < 0.02;
    this.bolaAspera.visible = bola && lisa < 0.5;
    this.bolaLisa.visible = bola && lisa >= 0.5;
    for (const b of [this.bolaAspera, this.bolaLisa]) { b.scale.set(1 + 0.35 * ap, 0.75 - 0.3 * ap, 1 + 0.35 * ap); b.position.y = 0.06 * (0.75 - 0.3 * ap); }
    this.disco.visible = !bola;
    const r = lerp(0.07, this.rD, ab), h = lerp(0.04, 0.008, ab);
    this.disco.scale.set(r, h, r); this.disco.position.y = h / 2;
  }
}

/** Rolling pin along x, centered at the origin. */
export function rolo() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 16), mat('#d9a066', { rugosidade: 0.6 }), [0, 0, 0], [0, 0, Math.PI / 2])]);
  for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(0.011, 0.013, 0.08, 10), mat('#b8743e', { rugosidade: 0.6 }), [s * 0.17, 0, 0], [0, 0, Math.PI / 2]));
  g.userData.pegas = [[-0.18, 0, 0], [0.18, 0, 0]];
  return g;
}
/** Flour heap (dome) in a bowl. */
export function monte(cor = COR.farinha) {
  return malha(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(cor, { rugosidade: 1 }));
}
