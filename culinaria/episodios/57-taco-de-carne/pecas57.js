// Ep. 57 (taco de carne, linha A): pieces. Costume (black sombrero with the brim raised at the tips, braided
// gold band on the crown and a gold cord in loops on the brim edge, from referencia-figurino.png, top version;
// fake mustache), tortilla that folds and cracks at the fold, heated with spots, meat block with visible
// fiber lines that is cut across into strips, loose strips (raw → grey and watery → browned; whole or split
// with the inside), tongs, tortilla packs (corn and wheat), folded cloth, second board (vegetables), chopped
// onion, cilantro and tomato, lime with drops, and the dance. Everything is a pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 2);
const CUBO = new THREE.BoxGeometry(1, 1, 1);
export const COR = {
  tort: '#ecd08a', tortQuente: '#e6bf6c', mancha: '#9a5a22', crua: '#b8323a', cinza: '#8d7f78', dourada: '#7a4424', dentro: '#a8705a',
  dentroCru: '#d0303f', cebola: '#f3eee6', coentro: '#3fa34d', tomate: '#e3352b', limao: '#7cc95b', agua: '#9c8a76',
};

// ================================================================ costume
function texTranca(cor1, cor2) {
  const { tex } = canvasTex(256, 32, (x, w, h) => {
    x.fillStyle = cor2; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      x.fillStyle = cor1;
      x.beginPath(); x.moveTo(i * 16, 2); x.lineTo(i * 16 + 8, h / 2); x.lineTo(i * 16, h - 2); x.lineTo(i * 16 + 5, h - 2); x.lineTo(i * 16 + 13, h / 2); x.lineTo(i * 16 + 5, 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(i * 16 + 3, 4, 2, h - 8);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
/** Sombrero in head units (head radius 0.62): crown on the top of the head, brim radius 1.3, tips raised. */
export function sombrero() {
  const g = grupo();
  const PRETO = new THREE.MeshStandardMaterial({ color: '#17141a', roughness: 0.92, side: THREE.DoubleSide });
  const OURO = mat('#e8b923', { metal: 0.55, rugosidade: 0.3 });
  // crown: rounded dome
  const copa = [[0, 1.05], [0.25, 1.03], [0.45, 0.95], [0.58, 0.75], [0.64, 0.45], [0.66, 0.12], [0.67, 0.0]];
  g.add(malha(new THREE.LatheGeometry(copa.map(([r, y]) => new THREE.Vector2(r, y)), 40), PRETO));
  // brim: goes out almost flat and curls up at the edge (rolled)
  const aba = [[0.66, 0.0], [0.9, -0.03], [1.1, -0.03], [1.22, 0.02], [1.3, 0.12], [1.31, 0.2], [1.27, 0.22]];
  const geoAba = new THREE.LatheGeometry(aba.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  // "tips raised": the brim lifts more on the left and right sides (cos 2θ)
  const p = geoAba.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    const k = Math.max(0, (r - 0.8) / 0.5);
    p.setY(i, p.getY(i) + 0.14 * k * k * (0.5 + 0.5 * Math.cos(2 * a)));
  }
  geoAba.computeVertexNormals();
  g.add(malha(geoAba, PRETO));
  // braided gold band on the crown
  const tb = texTranca('#f2c230', '#b8860b'); tb.repeat.set(6, 1);
  g.add(malha(new THREE.CylinderGeometry(0.665, 0.67, 0.16, 40, 1, true), new THREE.MeshStandardMaterial({ map: tb, metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide }), [0, 0.1, 0]));
  // gold cord on the brim edge (follows the raised tips) + loops
  const pts = [];
  for (let j = 0; j <= 64; j++) { const a = (j / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 1.29, 0.2 + 0.14 * (0.5 + 0.5 * Math.cos(2 * a)), Math.sin(a) * 1.29)); }
  g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, 0.03, 6, true), OURO));
  const pts2 = pts.map((v) => new THREE.Vector3(v.x * 0.9, v.y - 0.12 * (v.y > 0.3 ? 1 : 0.6), v.z * 0.9));
  g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2, true), 128, 0.018, 5, true), OURO));
  const nL = 28;
  const lacos = instanciado(new THREE.TorusGeometry(1, 0.22, 4, 10, Math.PI), OURO, nL, true);
  for (let j = 0; j < nL; j++) {
    const a = (j / nL) * Math.PI * 2, r = 1.18;
    const y = 0.1 + 0.14 * (0.5 + 0.5 * Math.cos(2 * a)) * ((r - 0.8) / 0.5) ** 2;
    poe(lacos, j, Math.cos(a) * r, y, Math.sin(a) * r, 0.07, 0.07, 0.07, qEuler(-Math.PI / 2, -a + Math.PI / 2, 0, 'YXZ', Q1));
  }
  lacos.instanceMatrix.needsUpdate = true;
  g.add(lacos);
  return g;
}
/** Fake mustache (head units), centered at the origin: two lobes and short curled tips, about 0.38 wide and
 * 0.07 tall. Placed between the eyes (bottom at y −0.095) and the mouth (top at y −0.23): see fantasia(). */
export function bigode(cor = '#2a1810') {
  const g = grupo();
  const M = mat(cor, { rugosidade: 0.8 });
  for (const s of [-1, 1]) {
    g.add(malha(BOLA, M, [s * 0.085, 0, 0], [0, s * 0.25, -s * 0.12], [0.1, 0.036, 0.04]));
    // short tip that curls up and out (top of the tip stays under y +0.04 here)
    g.add(malha(new THREE.TorusGeometry(0.024, 0.012, 5, 10, Math.PI * 1.1), M, [s * 0.175, 0.006, -0.012], [0, s * 0.45, s > 0 ? -0.2 : Math.PI + 0.2]));
  }
  return g;
}
/** Dress the Cozinheira: sombrero (the chef hat goes away) and mustache. */
export function fantasia(chef) {
  const cab = chef.cab.g;
  const chapeu = cab.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  if (chapeu) chapeu.visible = false;
  const s = sombrero(); s.position.set(0, 0.36, -0.03); s.rotation.set(-0.12, 0, 0); s.scale.set(0.88, 1.0, 0.88);
  cab.add(s);
  const b = bigode(); b.position.set(0.03, -0.172, 0.588); b.rotation.set(0.28, 0, 0);
  cab.add(b);
  return { sombrero: s, bigode: b };
}

// ================================================================ tortilla
function texTortilha(manchas) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    const r = rng(57);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(200,160,90,${0.12 * r()})`; x.beginPath(); x.arc(r() * w, r() * h, 1 + 3 * r(), 0, Math.PI * 2); x.fill(); }
    if (manchas) for (let i = 0; i < 46; i++) { const a = r(); x.fillStyle = `rgba(140,80,30,${0.35 + 0.4 * a})`; x.beginPath(); x.ellipse(r() * w, r() * h, 4 + 9 * r(), 3 + 6 * r(), r() * 3, 0, Math.PI * 2); x.fill(); }
  }).tex;
}
/**
 * Tortilla of radius R: two halves (fold along x). aplicar({ dobra 0..1 (top half over), alt (filling height),
 * quente 0..1 (spots), racha 0..1 (crack along the fold opening), cor })
 */
export class Tortilha {
  constructor(R = 0.09) {
    this.R = R;
    const g = (this.g = grupo());
    this.tFria = texTortilha(false); this.tQuente = texTortilha(true);
    this.m = new THREE.MeshStandardMaterial({ color: COR.tort, map: this.tFria, roughness: 0.85, side: THREE.DoubleSide });
    const meia = (a0) => new THREE.CylinderGeometry(R, R, 0.003, 40, 1, false, a0, Math.PI);
    this.baixo = malha(meia(-Math.PI / 2), this.m, [0, 0.0015, 0]);
    this.cima = grupo([malha(meia(Math.PI / 2), this.m, [0, 0.0015, 0])]);
    g.add(this.baixo, this.cima);
    // crack: dark jagged line along the fold + a little gap
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(lerp(-R * 0.75, R * 0.75, i / 12), 0, (i % 2 ? 1 : -1) * 0.004));
    this.racha = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0035, 5), mat('#3a220e', { rugosidade: 1 }));
    this.racha.castShadow = false;
    g.add(this.racha);
    this.aplicar({});
  }
  aplicar(e = {}) {
    const k = clamp(e.dobra ?? 0), alt = e.alt ?? 0.012;
    this.cima.rotation.set(Math.PI * k, 0, 0);
    this.cima.position.y = alt * Math.sin(Math.PI * 0.5 * k) + 0.002 * k;
    const q = clamp(e.quente ?? 0);
    this.m.map = q > 0.5 ? this.tQuente : this.tFria;
    this.m.color.set(e.cor ?? COR.tort).lerp(C1.set(COR.tortQuente), q);
    const r = clamp(e.racha ?? 0);
    this.racha.visible = r > 0.02;
    this.racha.scale.set(Math.max(0.01, r), 1, 1);
    // the crack sits on the fold (the top of the arc when folded)
    this.racha.position.set(0, k > 0.5 ? alt * 0.6 + 0.004 : 0.003, 0);
    this.baixo.rotation.set(-0.12 * r, 0, 0);
    this.cima.rotation.x += 0.18 * r;
  }
}

// ================================================================ meat
function texFibra(cor) {
  const { tex } = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = cor; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { x.fillStyle = `rgba(255,220,220,${0.25 + 0.2 * (i % 3) / 2})`; x.fillRect(0, i * (h / 22) + 1, w, 1.6); }
    for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(255,240,235,0.45)'; x.fillRect(0, (i * 37) % h, w, 3); }
  });
  return tex;
}
/** Neutral fiber texture (white with soft streaks along u): the material color gives the hue (raw, grey, browned). */
let TEX_FIBRA = null;
function texFibraNeutra() {
  if (TEX_FIBRA) return TEX_FIBRA;
  const r = rng(77);
  const { tex } = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(70,20,20,${0.10 + 0.14 * r()})`; x.fillRect(0, r() * h, w, 1 + 1.5 * r()); }
    for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(255,235,230,${0.15 + 0.15 * r()})`; x.fillRect(0, r() * h, w, 1 + 1.5 * r()); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  TEX_FIBRA = tex;
  return tex;
}
/**
 * A meat strip shape in meters: length L along x, thickness H along y, width W along z. Irregular wavy edges,
 * tapered ends, uneven thickness, a curl (bend up and sideways) and a twist; the outer band on the +z side is
 * the fat (geometry group 1). seed changes the shape; o.curva scales bend and twist.
 */
export function geoTira(L = 0.046, W = 0.012, H = 0.0055, seed = 1, o = {}) {
  const r = rng(seed * 31 + 7);
  const k = o.curva ?? 1;
  const g = new THREE.BoxGeometry(1, 1, 1, 16, 1, 6);
  const pos = g.attributes.position;
  const z0 = new Float32Array(pos.count);
  const bendY = (r() - 0.3) * 0.012 * k, bendZ = (r() - 0.5) * 0.016 * k, twist = (r() - 0.5) * 1.1 * k;
  const ph = r() * 6.28, ph2 = r() * 6.28, ph3 = r() * 6.28;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    z0[i] = z;
    const taper = 1 - 0.5 * Math.pow(Math.abs(2 * u), 3);
    const onda = z > 0 ? 0.16 * Math.sin(u * 11 + ph) + 0.07 * Math.sin(u * 27 + ph3) : 0.13 * Math.sin(u * 13 + ph2) + 0.06 * Math.sin(u * 23 + ph);
    let zz = z * W * taper * (1 + onda * Math.sign(z) * 2);
    const lente = 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - 4 * z * z));   // lens-shaped cross-section (no brick edges)
    let yy = y * H * lente * (0.7 + 0.45 * (0.5 + 0.5 * Math.sin(u * 7 + ph))) * (0.75 + 0.25 * taper);
    yy += bendY * (1 - 4 * u * u) + 0.002 * k * Math.sin(u * 9 + ph2);
    zz += bendZ * Math.sin(Math.PI * u);
    const a = twist * u, c = Math.cos(a), sn = Math.sin(a);
    pos.setXYZ(i, u * L, yy * c - zz * sn, yy * sn + zz * c);
  }
  // fat band: triangles whose original z is in the outer +z row
  const idx = g.index.array, carne = [], gord = [];
  for (let t = 0; t < idx.length; t += 3) {
    const zc = (z0[idx[t]] + z0[idx[t + 1]] + z0[idx[t + 2]]) / 3;
    (zc > 0.34 ? gord : carne).push(idx[t], idx[t + 1], idx[t + 2]);
  }
  g.setIndex([...carne, ...gord]);
  g.clearGroups(); g.addGroup(0, carne.length, 0); g.addGroup(carne.length, gord.length, 1);
  g.computeVertexNormals();
  return g;
}
/** Materials for a strip: [meat with fiber texture, fat]; tom(cor) sets both from the meat color. */
export function matsTira() {
  const mC = new THREE.MeshStandardMaterial({ color: COR.crua, roughness: 0.55, map: texFibraNeutra() });
  const mG = new THREE.MeshStandardMaterial({ color: '#f3e3d6', roughness: 0.45 });
  const ms = [mC, mG];
  ms.tom = (cor, brilho = 0.45) => {
    mC.color.set(cor); mC.roughness = lerp(0.75, 0.25, clamp(brilho));
    mG.color.set(cor).lerp(C2.set('#f6e2d2'), 0.42); mG.roughness = mC.roughness * 0.8;
  };
  return ms;
}
/** Meat block with fiber lines along x, cut into N slices across the fiber; each cut slice flops over and curls. */
export class PecaCarne {
  constructor(L = 0.17, A = 0.024, P = 0.08, N = 9) {
    this.L = L; this.N = N; this.A = A;
    const g = (this.g = grupo());
    this.ms = matsTira(); this.ms.tom(COR.crua, 0.5);
    this.fatias = [];
    for (let i = 0; i < N; i++) {
      // a slice: length P (along local x, turned to z), width A (height when standing), thickness L/N
      const geo = geoTira(P, A, (L / N) * 0.92, 300 + i, { curva: 0.45 });
      const m = new THREE.Mesh(geo, this.ms); m.castShadow = true; m.receiveShadow = true;
      const piv = grupo([m]);
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)));   // length along z, width up, thickness along x
      g.add(piv); this.fatias.push(piv);
    }
    this.aplicar(0);
  }
  /** cortes 0..1: how many slices have separated (from +x to -x); the cut ones flop onto the board, curled */
  aplicar(cortes) {
    const nc = Math.floor(clamp(cortes) * (this.N - 1) + 1e-6);
    const dx = this.L / this.N;
    this.fatias.forEach((piv, i) => {
      const ordem = this.N - 1 - i;            // 0 = first slice cut (+x end)
      const cortada = ordem < nc;
      const x0 = -this.L / 2 + dx * (i + 0.5);
      if (!cortada) { piv.position.set(x0, this.A / 2, 0); piv.rotation.set(0, 0, 0); return; }
      // cut: leans over like a domino toward +x (fanned slices), a little apart from the block
      const fi = 0.95 + 0.1 * (ordem % 2);
      piv.position.set(x0 + 0.006 + 0.003 * ordem + (this.A / 2) * Math.sin(fi), (this.A / 2) * Math.cos(fi) + 0.003, (ordem % 3 - 1) * 0.004);
      piv.rotation.set(0, (ordem % 2 ? 1 : -1) * 0.08, -fi);
    });
  }
  /** x position (local) of the next cut */
  xCorte(cortes) { const nc = Math.floor(clamp(cortes) * (this.N - 1)); return this.L / 2 - (this.L / this.N) * (nc + 1); }
}
/** Single long strip cut along the fiber (the wrong cut that stretches). */
export function tiraErrada() {
  const ms = matsTira(); ms.tom(COR.crua, 0.5);
  const m = new THREE.Mesh(geoTira(0.16, 0.018, 0.008, 41, { curva: 0.8 }), ms);
  m.castShadow = true;
  return m;
}
const N_VAR = 5;
/** Loose strips (instanced, 5 shapes): mode 'monte' (pile), 'poucas' (spread), 'taco' (on the tortilla); color by state. */
export class Tiras {
  constructor(cena, n = 28) {
    this.n = n;
    this.ms = matsTira();
    this.vs = Array.from({ length: N_VAR }, (_, v) => {
      const m = instanciado(geoTira(0.046, 0.014, 0.007, 11 + v * 5), this.ms, Math.ceil(n / N_VAR), true);
      m.castShadow = false;
      cena.add(m);
      return m;
    });
    const r = rng(9);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), rot: r() * 3.14, h: r(), s: 0.85 + 0.3 * r(), fl: r() < 0.5 ? 0 : Math.PI }));
  }
  /** centro (world), modo, cor (hex), n visible, queda(i) 0..1, R spread radius */
  set(centro, modo, cor, nv, queda = null, R = 0.08, hq = 0.22, esc = 1) {
    const cozida = new THREE.Color(cor).getHSL({}).l < 0.3;
    this.ms.tom(cor, cozida ? 0.55 : 0.45);
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i], m = this.vs[i % N_VAR], j = Math.floor(i / N_VAR);
      if (i >= nv) { m.setMatrixAt(j, ZERO); continue; }
      let x, y, z, rx = 0, ry = p.rot;
      if (modo === 'monte') { x = Math.cos(p.a) * p.d * R * 0.55; z = Math.sin(p.a) * p.d * R * 0.55; y = 0.004 + 0.026 * (1 - p.d) * p.h + (i % 4) * 0.004; rx = (p.h - 0.5) * 0.5; }
      else if (modo === 'taco') { x = (p.d - 0.5) * R * 1.2; z = (p.h - 0.5) * 0.02; y = 0.006 + (i % 3) * 0.004; ry = 0.1 * (p.h - 0.5); }
      else { const k = i / Math.max(1, nv - 1); x = lerp(-R * 0.55, R * 0.55, k) + (p.h - 0.5) * 0.01; z = (p.d - 0.5) * R * 0.8; y = 0.004; ry = 0.25 + 0.5 * (p.h - 0.5); }
      const k = queda ? clamp(queda(i)) : 1;
      if (k <= 0) { m.setMatrixAt(j, ZERO); continue; }
      y += (1 - k * k) * hq;
      const s = p.s * (cozida ? 0.9 : 1) * esc;
      poe(m, j, centro[0] + x, centro[1] + y, centro[2] + z, s, s, s, qEuler(rx + (1 - k) * 3 + p.fl, ry, 0, 'XYZ', Q1));
    }
    for (const m of this.vs) m.instanceMatrix.needsUpdate = true;
  }
}
/** Strip split in two (tongs): two halves with the inside showing (cooked or raw). */
export class TiraPartida {
  constructor() {
    const g = (this.g = grupo());
    this.mFora = mat(COR.dourada, { rugosidade: 0.5 });
    this.mDentro = matDin(COR.dentro, { rugosidade: 0.6, liso: true });
    this.msF = matsTira(); this.msF.tom(COR.dourada, 0.55);
    this.mFora = this.msF[0];
    this.metades = [-1, 1].map((s) => {
      const fora = new THREE.Mesh(geoTira(0.032, 0.016, 0.009, s > 0 ? 61 : 67, { curva: 0.5 }), this.msF);
      fora.position.set(s * 0.016, 0, 0); fora.castShadow = true;
      const h = grupo([fora, malha(new THREE.BoxGeometry(0.0015, 0.0072, 0.013), this.mDentro, [0, 0, 0])]);
      g.add(h); return { h, s };
    });
  }
  aplicar(abre, cru = false) {
    this.mDentro.color.set(cru ? COR.dentroCru : COR.dentro);
    this.mDentro.emissive.set(cru ? '#5a0010' : '#000000');
    this.metades.forEach(({ h, s }) => { h.position.set(s * 0.02 * clamp(abre), 0, 0); h.rotation.set(0, s * 1.15 * clamp(abre), 0); });
  }
}

// ================================================================ utensils and other pieces
/** Tongs: tip at the origin, pointing -y; handle up. open 0..1. */
export function pinca() {
  const g = grupo();
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
  g.userData.bracos = [-1, 1].map((s) => { const b = grupo([malha(new THREE.BoxGeometry(0.008, 0.2, 0.004), M, [0, 0.1, 0]), malha(new THREE.BoxGeometry(0.014, 0.02, 0.006), mat('#1d1e22'), [0, 0.008, 0])], [s * 0.004, 0, 0]); g.add(b); return { b, s }; });
  g.add(malha(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), mat('#1d1e22'), [0, 0.2, 0], [0, 0, Math.PI / 2]));
  g.userData.abre = (k) => g.userData.bracos.forEach(({ b, s }) => { b.rotation.z = -s * 0.18 * clamp(k); });
  return g;
}
/** Tortilla pack (flat bag) with a label. */
export function pacote(tipo) {
  const milho = tipo === 'milho';
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = milho ? '#ffd23f' : '#f7f4ec'; x.fillRect(0, 0, w, h);
    x.fillStyle = milho ? '#e8402f' : '#3f8cff'; x.fillRect(0, h * 0.62, w, h * 0.24);
    escreve(x, milho ? 'MILHO' : 'TRIGO', w / 2, h * 0.74, 46, '#ffffff', '#1b1b1b', 900, w * 0.85);
    x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.arc(w / 2, h * 0.32, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = milho ? '#ecd08a' : '#f3ead2'; x.beginPath(); x.arc(w / 2, h * 0.32, 54, 0, Math.PI * 2); x.fill();
  });
  const g = grupo([malha(new THREE.BoxGeometry(0.14, 0.15, 0.025), [mat(milho ? '#ffd23f' : '#f7f4ec'), mat(milho ? '#ffd23f' : '#f7f4ec'), mat(milho ? '#ffd23f' : '#f7f4ec'), mat(milho ? '#ffd23f' : '#f7f4ec'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), mat(milho ? '#ffd23f' : '#f7f4ec')])]);
  return g;
}
/** Folded cloth (two layers) that opens: abre 0..1 lifts the top layer. */
export function panoDobrado() {
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(232,64,47,0.6)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } });
  const M = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide });
  const g = grupo([malha(new THREE.BoxGeometry(0.24, 0.006, 0.22), M, [0, 0.003, 0])]);
  const topo = grupo([malha(new THREE.BoxGeometry(0.24, 0.006, 0.22), M, [0, 0.003, 0.11])], [0, 0.03, -0.11]);
  g.add(topo);
  g.userData.abre = (k) => { topo.rotation.x = -1.9 * clamp(k); };
  return g;
}
/** Chopped vegetables falling (instanced cubes/leaves) */
export function picados(cena, cor, n, folha = false) {
  const geo = folha ? new THREE.CircleGeometry(1, 5) : new THREE.BoxGeometry(1, 1, 1);
  const m = instanciado(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, side: THREE.DoubleSide }), n);
  m.castShadow = false;
  cena.add(m);
  const r = rng(folha ? 21 : cor.length * 7);
  const p = Array.from({ length: n }, () => ({ x: r() * 2 - 1, z: r() * 2 - 1, rot: [r() * 3, r() * 3, r() * 3] }));
  return {
    m,
    /** centro: where they land; area [lx, lz]; t0..t1 fall window; tam */
    set(t, centro, area, t0, t1, tam, vis = true) {
      for (let i = 0; i < n; i++) {
        const te = t0 + (t1 - t0) * (i / n);
        if (!vis || t < te) { m.setMatrixAt(i, ZERO); continue; }
        const u = clamp((t - te) / 0.35);
        const y = centro[1] + 0.012 + (1 - u * u) * 0.2;
        poe(m, i, centro[0] + p[i].x * area[0], y, centro[2] + p[i].z * area[1], tam, folha ? tam * 0.7 : tam, tam, qEuler(p[i].rot[0] + (1 - u) * 4, p[i].rot[1], p[i].rot[2], 'XYZ', Q1));
      }
      m.instanceMatrix.needsUpdate = true;
    },
  };
}
/** Half lime (cut face up), squeezable. */
export function limao() {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.limao, { rugosidade: 0.5, dupla: true }), [0, 0, 0], [Math.PI, 0, 0]));
  const { tex } = canvasTex(64, 64, (x) => { x.fillStyle = '#d8f0a8'; x.beginPath(); x.arc(32, 32, 31, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#b5d870'; x.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.beginPath(); x.moveTo(32, 32); x.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); x.stroke(); } });
  g.add(malha(new THREE.CircleGeometry(0.029, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), [0, 0.001, 0]));
  return g;
}

/** Dance ("rebolando"): body sway and arm targets (local) for time u. Pure function. */
export function danca(chef, u, k = 1) {
  const w = 2 * Math.PI * 1.9;
  chef.corpo.position.x = 0.06 * k * Math.sin(w * u);
  chef.corpo.rotation.set(0, 0.28 * k * Math.sin(w * u * 0.5), 0.13 * k * Math.sin(w * u));
  chef.pernas[0].rotation.x = 0.25 * k * Math.sin(w * u); chef.pernas[1].rotation.x = -0.25 * k * Math.sin(w * u);
  const up = 0.5 + 0.5 * Math.sin(w * u * 0.5);
  return {
    a: { local: [-0.36 - 0.05 * Math.sin(w * u), 1.05 + 0.32 * up * k, 0.16] },
    b: { local: [0.36 - 0.05 * Math.sin(w * u), 1.05 + 0.32 * (1 - up) * k, 0.16] },
  };
}

/** Opening dance seen from the back / 3-4: the hips sway side to side with the feet planted (the torso
 * stays over the feet), a small hip twist, arms up in a V outside the sombrero brim, hands alternating. */
export function rebola(chef, u, k = 1) {
  const w = 2 * Math.PI * 1.9;
  const sw = Math.sin(w * u);
  const a = 0.2 * k * sw;
  chef.corpo.position.x = a;
  chef.corpo.rotation.set(0, 0.24 * k * Math.sin(w * u * 0.5), a / 1.1);
  chef.pernas[0].rotation.z = -a / 0.44; chef.pernas[1].rotation.z = -a / 0.44;
  const up = 0.5 + 0.5 * Math.sin(w * u * 0.5);
  return {
    a: { local: [-0.55 - 0.03 * sw, 1.25 + 0.18 * up * k, 0.06] },
    b: { local: [0.55 - 0.03 * sw, 1.25 + 0.18 * (1 - up) * k, 0.06] },
  };
}

// ================================================================ speaker, stool and musical notes (opening)
/** Small speaker (base at y 0): body, woofer that pulses, tweeter and a blinking LED. pulsa(t, k) */
export function caixaSom() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.17, 0.24, 0.12), mat('#2f3d6b', { rugosidade: 0.5 }), [0, 0.12, 0]));
  g.add(malha(new THREE.TorusGeometry(0.052, 0.01, 6, 20), mat('#1b1b1b'), [0, 0.09, 0.061]));
  const cone = malha(new THREE.ConeGeometry(0.048, 0.03, 20, 1, true), mat('#8a8f96', { rugosidade: 0.6, dupla: true }), [0, 0.09, 0.055], [-Math.PI / 2, 0, 0]);
  g.add(cone);
  g.add(malha(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 14), mat('#c9d0d8', { metal: 0.5 }), [0, 0.185, 0.061], [Math.PI / 2, 0, 0]));
  const led = malha(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: '#3fe07a', toneMapped: false }), [0.06, 0.215, 0.061]);
  g.add(led);
  g.userData.pulsa = (t, k = 1) => {
    const b = Math.max(0, Math.sin(t * Math.PI * 2 * 1.9)) ** 3;
    cone.scale.set(1, 1 + 0.6 * b * k, 1); cone.position.z = 0.055 + 0.006 * b * k;
    led.material.color.set(b > 0.3 && k > 0.01 ? '#7cff9a' : '#1f6b35');
  };
  g.userData.boca = [0, 0.09, 0.07];
  return g;
}
export function banqueta() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), mat('#e8402f', { rugosidade: 0.5 }), [0, 0.46, 0])]);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(malha(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 6), mat('#c9d0d8', { metal: 0.5 }), [Math.cos(a) * 0.11, 0.23, Math.sin(a) * 0.11], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12])); }
  return g;
}
/** Musical notes (quarter and eighth), colored, born every `passo` s at the speaker, rising and swaying. */
export class Notas {
  constructor(cena, n = 8) {
    const cores = ['#ff4b3a', '#ffd23f', '#3f8cff', '#3fbf5f', '#ff7ac8', '#ff9f1c'];
    this.n = n;
    this.notas = Array.from({ length: n }, (_, i) => {
      const M = new THREE.MeshBasicMaterial({ color: cores[i % cores.length], toneMapped: false, transparent: true, depthWrite: false });
      const g = grupo();
      g.add(malha(new THREE.SphereGeometry(1, 14, 10), M, [0, 0, 0], [0, 0, 0.45], [0.032, 0.024, 0.012]));
      g.add(malha(new THREE.BoxGeometry(0.008, 0.11, 0.006), M, [0.026, 0.055, 0]));
      if (i % 2) g.add(malha(new THREE.BoxGeometry(0.04, 0.012, 0.006), M, [0.044, 0.1, 0], [0, 0, -0.6]));
      g.traverse((o) => { o.castShadow = false; o.renderOrder = 11; });
      cena.add(g);
      return { g, M };
    });
  }
  /** origem [x,y,z], t0..t1 window of births, passo s, vida s, q (camera quaternion) */
  set(t, origem, t0, t1, q, passo = 0.3, vida = 1.15) {
    this.notas.forEach(({ g }) => (g.visible = false));
    if (t < t0) return;
    const kMax = Math.floor((Math.min(t, t1) - t0) / passo);
    for (let k = Math.max(0, kMax - this.n + 1); k <= kMax; k++) {
      const nasc = t0 + k * passo, age = t - nasc;
      if (age < 0 || age > vida) continue;
      const { g, M } = this.notas[k % this.n];
      const u = age / vida;
      g.visible = true;
      const lado = k % 2 ? 1 : -1;
      g.position.set(origem[0] + lado * 0.09 * u + 0.06 * Math.sin(age * 6 + k), origem[1] + 0.04 + 0.62 * u, origem[2] + 0.04 * Math.cos(k));
      g.quaternion.copy(q);
      g.rotateZ(0.35 * Math.sin(age * 7 + k));
      const s = Math.min(1, age / 0.15) * (1 - Math.max(0, (u - 0.75) / 0.25)) * 2.1;
      g.scale.setScalar(Math.max(0.001, s));
      M.opacity = 1;
    }
  }
}
