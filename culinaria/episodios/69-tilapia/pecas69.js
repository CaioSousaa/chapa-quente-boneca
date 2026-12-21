// Ep. 69 (filé de tilápia, receita): pieces. The tilapia fillet (raw / floured / golden crust on either side / cooked
// and flaking), the crumbled "farofa" of fillet bits, a paper towel sheet and roll, the flour plate, and the cartoon of
// little protein arms that hug the metal (with hearts) and later let go and hold each other's hands. Pure functions of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, ZERO } from './efeitos.js';

const C1 = new THREE.Color();
const Q1 = new THREE.Quaternion();
export const COR = { cru: '#f1dcd2', cozido: '#fbf6ee', dourado: '#d99a45', farinha: '#fbf8f0', colorau: '#d9461f', agua: '#b8c6c9' };

function forma(L, W) {
  // teardrop fillet: thick round head on +x, tapering tail on -x
  const s = new THREE.Shape();
  s.moveTo(L * 0.5, 0);
  s.bezierCurveTo(L * 0.5, W * 0.62, L * 0.05, W * 0.62, -L * 0.2, W * 0.38);
  s.bezierCurveTo(-L * 0.38, W * 0.26, -L * 0.48, W * 0.1, -L * 0.5, 0);
  s.bezierCurveTo(-L * 0.48, -W * 0.1, -L * 0.38, -W * 0.26, -L * 0.2, -W * 0.38);
  s.bezierCurveTo(L * 0.05, -W * 0.62, L * 0.5, -W * 0.62, L * 0.5, 0);
  return s;
}
function texCrosta(seed) {
  const r = rng(seed);
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(150,80,20,${0.12 + 0.25 * r()})`; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + 16 * r(), 4 + 10 * r(), r() * 3, 0, 7); x.fill(); }
  });
  return tex;
}
/**
 * Fillet (base at y 0), length L along x. Thickness rises toward the head. Two crust skins (lado A = bottom, lado B = top)
 * with their own color/amount; flakes (lines) for the cooked inside. aplicar({ cozido 0..1, farinha 0..1, colorau 0..1,
 * crostaA 0..1, crostaB 0..1, transparente 0..1 (raw glassy middle), lascas 0..1 })
 */
export class File {
  constructor(L = 0.13, W = 0.07) {
    this.L = L;
    const g = (this.g = grupo());
    const sh = forma(L, W);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 20 });
    geo.rotateX(-Math.PI / 2);
    // thinner tail: scale y by x
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setY(i, y * (0.45 + 0.55 * clamp((x / L) + 0.5))); }
    geo.computeVertexNormals();
    this.mCarne = matDin(COR.cru, { rugosidade: 0.35, liso: true });
    this.carne = malha(geo, this.mCarne, [0, 0.004, 0]);
    g.add(this.carne);
    // skins that follow the meat surfaces (thicker head, thinner tail)
    const f = (x) => 0.45 + 0.55 * clamp(x / L + 0.5);
    const pele = (cima) => {
      const gg = new THREE.ShapeGeometry(sh, 20); gg.rotateX(-Math.PI / 2);
      const ps = gg.attributes.position;
      for (let i = 0; i < ps.count; i++) { const x = ps.getX(i); ps.setY(i, cima ? 0.004 + 0.016 * f(x) + 0.0007 : 0.004 - 0.004 * f(x) - 0.0007); }
      gg.computeVertexNormals();
      return gg;
    };
    const mk = (seed) => new THREE.MeshStandardMaterial({ color: COR.dourado, map: texCrosta(seed), roughness: 0.6, transparent: true, opacity: 0, depthWrite: false });
    this.mA = mk(3); this.mB = mk(9); this.mA.side = THREE.DoubleSide; this.mB.side = THREE.DoubleSide;
    const tex = (m) => { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1 / L, 1 / L); m.map.offset.set(0.5, 0.5); };
    tex(this.mA); tex(this.mB);
    const gA = pele(false); gA.index && gA.setIndex(Array.from(gA.index.array).reverse()); gA.computeVertexNormals();
    this.peleA = malha(gA, this.mA, [0, 0, 0]);          // face down (winding reversed)
    this.peleB = malha(pele(true), this.mB, [0, 0, 0]);  // face up
    this.peleA.renderOrder = 2; this.peleB.renderOrder = 2;
    g.add(this.peleA, this.peleB);
    // flakes (thin lines across)
    this.lascas = grupo();
    for (let i = 0; i < 6; i++) { const x = -L * 0.3 + i * L * 0.12; this.lascas.add(malha(new THREE.BoxGeometry(0.0015, 0.002, W * 0.7), mat('#e9e1d4'), [x, 0.004 + 0.016 * f(x) + 0.0012, 0], [0, 0.25, 0])); }
    g.add(this.lascas);
    // colorau specks
    this.pinta = instanciado(new THREE.SphereGeometry(1, 5, 4), mat(COR.colorau, { rugosidade: 0.7 }), 30);
    g.add(this.pinta);
    const r = rng(4);
    this.pp = Array.from({ length: 30 }, () => [(r() - 0.5) * L * 0.8, (r() - 0.5) * W * 0.6]);
    this.aplicar({});
  }
  aplicar(e = {}) {
    const coz = clamp(e.cozido ?? 0), far = clamp(e.farinha ?? 0), tr = clamp(e.transparente ?? 0);
    this.mCarne.color.set(COR.cru).lerp(C1.set(COR.cozido), coz).lerp(C1.set(COR.farinha), far * 0.8);
    this.mCarne.roughness = lerp(0.3, 0.8, Math.max(coz, far));
    if (tr > 0) this.mCarne.color.lerp(C1.set('#e6c9c4'), tr);
    for (const [m, k] of [[this.mA, e.crostaA ?? 0], [this.mB, e.crostaB ?? 0]]) { m.opacity = clamp(k); m.visible = k > 0.02; }
    this.lascas.visible = (e.lascas ?? 0) > 0.02;
    this.lascas.children.forEach((c, i) => { c.position.x = -this.L * 0.3 + i * this.L * 0.12 + (i - 2.5) * 0.004 * clamp(e.lascas ?? 0); });
    const ct = clamp(e.colorau ?? 0);
    for (let i = 0; i < 30; i++) { if (i >= 30 * ct) { this.pinta.setMatrixAt(i, ZERO); continue; } poe(this.pinta, i, this.pp[i][0], 0.004 + 0.016 * (0.45 + 0.55 * clamp(this.pp[i][0] / this.L + 0.5)) + 0.001, this.pp[i][1], 0.0016); }
    this.pinta.instanceMatrix.needsUpdate = true;
  }
}

/** Crumbled fillet ("farofa"): instanced irregular bits on a disc + a few broken chunks. */
const GEO_FARELO = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 1), 0.35, 7); g.computeVertexNormals(); return g; })();
export class Farelo {
  constructor(cena, n = 60) {
    this.n = n;
    this.mt = new THREE.MeshStandardMaterial({ color: '#efe3cf', roughness: 0.75 });
    this.m = instanciado(GEO_FARELO, this.mt, n, false);
    cena.add(this.m);
    const r = rng(19);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), s: 0.5 + 1.3 * r(), rot: [r() * 6, r() * 6, r() * 6], h: r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  set(o) {
    const { centro, R = 0.07, nv = this.n, tam = 0.006, dy = () => 0, cor } = o;
    if (cor) this.mt.color.set(cor);
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (i >= nv) { this.m.setMatrixAt(i, ZERO); continue; }
      const dx = Math.cos(p.a) * p.d * R, dz = Math.sin(p.a) * p.d * R * 0.9;
      const pl = o.plano ?? [0, 0];   // tilt of the plate (rx, rz): the bits follow its plane
      const extra = dy(i) - dz * Math.sin(pl[0]) + dx * Math.sin(pl[1]);
      poe(this.m, i, centro[0] + dx, centro[1] + tam * 0.5 + p.h * 0.006 + extra, centro[2] + dz * Math.cos(pl[0]), tam * p.s, tam * p.s * 0.7, tam * p.s, qEuler(...p.rot, 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Paper towel sheet (square, slightly quilted) lying flat; and a roll. */
export function folhaPapel() {
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(160,170,190,0.35)'; x.lineWidth = 2; for (let i = 8; i < w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });
  const m = malha(new THREE.BoxGeometry(0.22, 0.002, 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  return grupo([m]);
}
export function rolo() {
  const { tex } = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#eef6ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#7fb3e0'; for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 5, h); });
  const g = grupo([malha(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, Math.PI / 2])]);
  for (const s of [-1, 1]) g.add(malha(new THREE.RingGeometry(0.016, 0.045, 20), mat('#f7fbff', { rugosidade: 0.95, dupla: true }), [s * 0.1, 0, 0], [0, s * Math.PI / 2, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.016, 0.016, 0.202, 12), mat('#c9a06a'), [0, 0, 0], [0, 0, Math.PI / 2]));
  g.userData.pega = [0.0, -0.045, 0.0];
  return g;
}

/** Cartoon: n little protein blobs with two arms each on the metal; abraco 0..1 (arms down hugging the metal,
 * hearts rise), solta 0..1 (arms swing up and link hands with neighbours), desliza (x offset of the row). */
export class Proteinas {
  constructor(cena, n = 5) {
    this.g = grupo();
    this.n = n;
    const CORPO = mat('#f7e7d7', { rugosidade: 0.6 }), BRACO = mat('#f0d2bd', { rugosidade: 0.6 }), OLHO = mat('#1b1b1b');
    this.bl = Array.from({ length: n }, (_, i) => {
      const b = grupo([], [(i - (n - 1) / 2) * 0.05, 0.016, 0]);
      b.add(malha(new THREE.SphereGeometry(0.016, 12, 10), CORPO, [0, 0, 0], [0, 0, 0], [1, 0.9, 0.9]));
      for (const s of [-1, 1]) b.add(malha(new THREE.SphereGeometry(0.0025, 6, 4), OLHO, [s * 0.006, 0.004, 0.014]));
      const bracos = [-1, 1].map((s) => { const p = grupo([], [s * 0.014, 0, 0]); p.add(malha(new THREE.CapsuleGeometry(0.0035, 0.016, 3, 6), BRACO, [s * 0.011, 0, 0], [0, 0, Math.PI / 2])); b.add(p); return { p, s }; });
      this.g.add(b);
      return { b, bracos };
    });
    const MC = new THREE.MeshBasicMaterial({ color: '#ff5c8a', toneMapped: false });
    const coracao = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.01); s.bezierCurveTo(-0.014, 0.0, -0.01, 0.012, 0, 0.005); s.bezierCurveTo(0.01, 0.012, 0.014, 0.0, 0, -0.01); return new THREE.ShapeGeometry(s, 8); })();
    this.cor = Array.from({ length: 6 }, () => { const m = malha(coracao, MC); m.renderOrder = 9; this.g.add(m); return m; });
    cena.add(this.g);
  }
  set(t, abraco, solta, desliza, q) {
    const ab = clamp(abraco) * (1 - clamp(solta)), so = clamp(solta);
    this.g.children.length;
    this.bl.forEach(({ b, bracos }, i) => {
      b.position.x = (i - (this.n - 1) / 2) * 0.05 + desliza;
      b.position.y = 0.016 + 0.002 * Math.sin(t * 6 + i);
      bracos.forEach(({ p, s }) => { p.rotation.z = s * (-1.1 * ab) + s * 0.0 * so; p.scale.setScalar(1 + 0.25 * so); });
    });
    this.cor.forEach((m, i) => {
      const f = (t * 0.6 + i / 6) % 1;
      m.visible = ab > 0.3;
      const bi = this.bl[i % this.n].b;
      m.position.set(bi.position.x + 0.01 * Math.sin(t * 3 + i), 0.04 + 0.06 * f, 0.01);
      if (q) m.quaternion.copy(q);
      m.scale.setScalar(Math.max(0.01, (1 - f) * 1.4));
    });
  }
}
