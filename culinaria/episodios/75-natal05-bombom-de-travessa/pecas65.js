// Ep. 65 (creme de galinha de festa, receita): pieces. Party cone hat for the Cozinheira, balloons and bunting,
// a birthday cake with candles (lit / blown out with smoke), the oval serving dish with the cream (smooth or with
// raw flour lumps), crispy vs soggy potato sticks (batata palha), chicken breasts (raw / cooked, split showing the
// inside), loose bits (lumps, corn, onion, garlic) that fall in and swirl, a mug, a small cream carton and the
// shallow leftover pot. Everything is a pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
export const COR = {
  creme: '#f3e2b4', cremeCru: '#d9c7a0', leite: '#fbf8f0', caroco: '#fffdf6', frango: '#efdcbf', frangoCru: '#f0b4a4',
  milho: '#ffcf33', cebola: '#f5efdf', alho: '#f2ead0', palha: '#f2bf45', palhaMole: '#b38f55', caldo: '#e9c46a',
};

// ================================================================ party
/** Striped party cone with a pom-pom. */
export function chapeuFesta() {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#3f8cff'; x.fillRect(0, 0, w, h);
    const cores = ['#ff4b3a', '#ffd23f', '#3fbf5f', '#ff7ac8'];
    for (let i = 0; i < 8; i++) { x.fillStyle = cores[i % 4]; x.beginPath(); x.moveTo(i * 16 - 30, h); x.lineTo(i * 16 - 18, h); x.lineTo(i * 16 + 34, 0); x.lineTo(i * 16 + 22, 0); x.fill(); }
    for (let i = 0; i < 14; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc((i * 37) % w, (i * 53) % h, 4, 0, 7); x.fill(); }
  });
  const g = grupo();
  g.add(malha(new THREE.ConeGeometry(0.32, 0.95, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }), [0, 0.47, 0]));
  g.add(malha(new THREE.TorusGeometry(0.31, 0.04, 6, 24), mat('#ffd23f', { rugosidade: 0.6 }), [0, 0.01, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.11, 1), 0.03, 4), mat('#ff4b3a', { rugosidade: 0.9 }), [0, 0.97, 0]));
  return g;
}
/** Dress the Cozinheira for the party: the chef hat goes, the cone hat comes (tilted, on the hair). */
export function festa(chef) {
  const cab = chef.cab.g;
  const chapeu = cab.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  if (chapeu) chapeu.visible = false;
  const h = chapeuFesta(); h.position.set(0.12, 0.5, -0.04); h.rotation.set(-0.08, 0, -0.22);
  cab.add(h);
  return h;
}
/** Balloon (string down to y 0). set(t) sways it. */
export function balao(cor, altura = 1.0) {
  const g = grupo();
  const b = grupo([], [0, altura, 0]);
  b.add(malha(new THREE.SphereGeometry(0.13, 18, 12), mat(cor, { rugosidade: 0.25 }), [0, 0, 0], [0, 0, 0], [1, 1.18, 1]));
  b.add(malha(new THREE.ConeGeometry(0.025, 0.04, 8), mat(cor, { rugosidade: 0.3 }), [0, -0.16, 0], [Math.PI, 0, 0]));
  g.add(b);
  g.add(malha(new THREE.CylinderGeometry(0.003, 0.003, altura - 0.17, 4), mat('#ffffff'), [0, (altura - 0.17) / 2, 0]));
  g.userData.balanca = (t, k = 1) => { b.position.x = 0.03 * Math.sin(t * 1.3 + altura * 7) * k; b.rotation.z = 0.08 * Math.sin(t * 1.1 + altura * 5) * k; };
  return g;
}
/** Bunting: a string of colored triangle flags between two points. */
export function bandeirinhas(A, B, n = 11) {
  const g = grupo();
  const cores = ['#ff4b3a', '#ffd23f', '#3f8cff', '#3fbf5f', '#ff7ac8'];
  const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.06, 0, 0), new THREE.Vector3(0.06, 0, 0), new THREE.Vector3(0, -0.13, 0)]);
  tri.computeVertexNormals();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const p = a.clone().lerp(b, u); p.y -= 0.12 * Math.sin(Math.PI * u);
    g.add(malha(tri, mat(cores[i % 5], { rugosidade: 0.8, dupla: true }), p.toArray()));
  }
  const fio = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const u = i / 11; const p = a.clone().lerp(b, u); p.y -= 0.12 * Math.sin(Math.PI * u); return p; }));
  g.add(malha(new THREE.TubeGeometry(fio, 24, 0.004, 4), mat('#ffffff')));
  return g;
}
/** Birthday cake (base at y 0) with candles; acesa(k) 0..1 (flames), fumaca handled outside. */
export function bolo() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.15, 0.15, 0.008, 28), mat('#ffffff', { rugosidade: 0.3 }), [0, 0.004, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.12, 0.12, 0.11, 28), mat('#ff9fc0', { rugosidade: 0.6 }), [0, 0.063, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.123, 0.123, 0.02, 28), mat('#fff4f8', { rugosidade: 0.5 }), [0, 0.118, 0]));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.add(malha(new THREE.SphereGeometry(0.014, 8, 6), mat('#ffffff'), [Math.cos(a) * 0.112, 0.128, Math.sin(a) * 0.112])); }
  const chamas = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.06;
    g.add(malha(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), mat(['#3f8cff', '#ffd23f', '#3fbf5f', '#ff4b3a', '#ff7ac8'][i]), [x, 0.158, z]));
    const ch = malha(new THREE.ConeGeometry(0.009, 0.026, 8), new THREE.MeshBasicMaterial({ color: '#ffb43a', toneMapped: false }), [x, 0.2, z]);
    g.add(ch); chamas.push(ch);
  }
  g.userData.acesa = (k, t = 0) => chamas.forEach((c, i) => { c.visible = k > 0.02; c.scale.set(k, k * (1 + 0.15 * Math.sin(t * 17 + i)), k); });
  g.userData.pavios = chamas.map((c) => c.position.toArray());
  return g;
}

// ================================================================ bits that fall in and swirl
const GEO_CAROCO = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 1), 0.3, 9); g.computeVertexNormals(); return g; })();
const GEO_GRAO = (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(1, 0.8, 0.85); return g; })();
const GEO_CUBO = new THREE.BoxGeometry(1, 1, 1);
/** n instanced bits on a disk of radius R around centro. forma: 'caroco' | 'grao' | 'cubo'. */
export class Bits {
  constructor(cena, n, cor, forma = 'caroco', o = {}) {
    this.n = n;
    this.mt = new THREE.MeshStandardMaterial({ color: cor, roughness: o.rugosidade ?? 0.6 });
    this.m = instanciado(forma === 'grao' ? GEO_GRAO : forma === 'cubo' ? GEO_CUBO : GEO_CAROCO, this.mt, n, false);
    cena.add(this.m);
    const r = rng(n * 7 + cor.length * 3 + forma.length);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), s: 0.6 + 0.8 * r(), rot: [r() * 6, r() * 6, r() * 6], h: r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  /** o: { centro, R, tam, nv, queda(i) 0..1, mexe (rad), afunda 0..1, sz (z squash of the disk), cor, hq } */
  set(o) {
    const { centro, R = 0.08, tam = 0.006, nv = this.n, mexe = 0, afunda = 0, sz = 0.92, hq = 0.2 } = o;
    if (o.cor) this.mt.color.set(o.cor);
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const k = o.queda ? clamp(o.queda(i)) : 1;
      if (i >= nv || k <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = p.a + mexe * (0.6 + 0.5 * p.h);
      const x = centro[0] + Math.cos(a) * p.d * R, z = centro[2] + Math.sin(a) * p.d * R * sz;
      const y = centro[1] + tam * 0.4 * (1 - afunda) - tam * 0.6 * afunda + (1 - k * k) * hq;
      const s = tam * p.s * (o.pulsa ? Math.max(0, Math.sin((o.t ?? 0) * 6 + p.a * 9)) : 1);
      poe(this.m, i, x, y, z, s, s * 0.85, s, qEuler(p.rot[0] + (1 - k) * 4, p.rot[1] + mexe, p.rot[2], 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ serving dish with the cream
/** Oval white dish (mouth y ~0.06, inner radius ~0.13 x 0.09). aplicar({ nivel, cor, brilho }) sets the cream. */
export class Travessa {
  constructor() {
    const g = (this.g = grupo());
    const perfil = [[0, 0], [0.11, 0], [0.135, 0.02], [0.15, 0.06], [0.142, 0.062], [0.128, 0.024], [0.105, 0.008], [0, 0.008]];
    const corpo = malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 40), mat('#ffffff', { rugosidade: 0.25, dupla: true }));
    corpo.scale.set(1.35, 1, 0.95);
    g.add(corpo);
    for (const s of [-1, 1]) g.add(malha(new THREE.TorusGeometry(0.022, 0.008, 6, 12, Math.PI), mat('#ffffff', { rugosidade: 0.25 }), [s * 0.205, 0.05, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]));
    this.mC = matDin(COR.creme, { rugosidade: 0.35, liso: true });
    this.superf = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mC);
    g.add(this.superf);
    this.aplicar({});
  }
  /** nivel 0..1, cor, brilho 0..1. Returns the world-free local y of the surface. */
  aplicar(e = {}) {
    const n = clamp(e.nivel ?? 0.8);
    this.superf.visible = n > 0.01;
    const y = 0.01 + 0.045 * n, r = lerp(0.11, 0.14, n);
    this.superf.position.y = y;
    this.superf.scale.set(r * 1.35, 1, r * 0.95);
    this.mC.color.set(e.cor ?? COR.creme);
    this.mC.roughness = lerp(0.8, 0.15, clamp(e.brilho ?? 0.6));
    this.y = y; this.r = r;
    return y;
  }
}

// ================================================================ batata palha (crispy vs soggy)
const GEO_PALHA = new THREE.BoxGeometry(1, 1, 1);
/** n thin potato sticks. set({ centro, R, sx, sz, mole 0..1, queda(i), nv }): crispy = golden, loose, standing at
 * random angles; soggy = dark, flattened, sunk and clumped into a paste. */
export class BatataPalha {
  constructor(cena, n = 140) {
    this.n = n;
    this.mt = new THREE.MeshStandardMaterial({ color: COR.palha, roughness: 0.45 });
    this.m = instanciado(GEO_PALHA, this.mt, n, false);
    cena.add(this.m);
    this.mPapa = matDin(COR.palhaMole, { rugosidade: 0.25, liso: true });
    this.papa = malha(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mPapa);
    this.papa.visible = false; this.papa.castShadow = false;
    cena.add(this.papa);
    const r = rng(65);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), h: r(), ry: r() * 6.28, rx: (r() - 0.5) * 1.4, rz: (r() - 0.5) * 1.4, L: 0.7 + 0.6 * r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; this.papa.visible = false; }
  set(o) {
    const { centro, R = 0.12, sx = 1.35, sz = 0.92, mole = 0, nv = this.n, hq = 0.25, alt = 0.022 } = o;
    const m = clamp(mole);
    this.mt.color.set(COR.palha).lerp(C1.set(COR.palhaMole), m);
    this.mt.roughness = lerp(0.5, 0.2, m);
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const k = o.queda ? clamp(o.queda(i)) : 1;
      if (i >= nv || k <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      const x = centro[0] + Math.cos(p.a) * p.d * R * sx, z = centro[2] + Math.sin(p.a) * p.d * R * sz;
      const y = centro[1] + lerp(0.004 + alt * (1 - p.d * p.d) * p.h, 0.002 + 0.004 * p.h, m) + (1 - k * k) * hq;
      const comp = 0.034 * p.L * (1 - 0.35 * m), esp = lerp(0.0032, 0.0045, m), ach = lerp(0.0032, 0.0016, m);
      poe(this.m, i, x, y, z, comp, ach, esp, qEuler(p.rx * (1 - m) + (1 - k) * 3, p.ry, p.rz * (1 - m) * 0.6, 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
    this.papa.visible = m > 0.05;
    if (this.papa.visible) { this.papa.position.set(centro[0], centro[1] - 0.002, centro[2]); this.papa.scale.set(R * sx * 0.92 * m, 0.012 * m, R * sz * 0.92 * m); this.mPapa.opacity = 1; }
  }
}

// ================================================================ chicken
/** Chicken breast (base at y 0): a flattened teardrop. cozido 0..1 (pink -> white). partir 0..1 splits it in two
 * halves showing the inside (white when cooked). */
export class Peito {
  constructor(L = 0.12) {
    this.L = L;
    const g = (this.g = grupo());
    this.m = matDin(COR.frangoCru, { rugosidade: 0.55, liso: true });
    this.mDentro = matDin(COR.frango, { rugosidade: 0.7, liso: true, dupla: true });
    const meia = (s) => {
      const geo = new THREE.SphereGeometry(1, 16, 10, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const u = (z + 1) / 2;                 // along the length: thick end at z -1
        pos.setXYZ(i, x * (0.42 - 0.18 * u) * L, Math.max(0, y) * (0.2 - 0.1 * u) * L + y * 0.02 * L, z * 0.5 * L);
      }
      geo.computeVertexNormals();
      const h = grupo([malha(geo, this.m)]);
      // the cut face (inside), a flat half-disc at x = 0
      const face = malha(new THREE.CircleGeometry(1, 16, 0, Math.PI), this.mDentro, [0, 0.0005, 0], [0, Math.PI / 2, 0], [0.5 * L, 0.19 * L, 1]);
      h.add(face);
      g.add(h);
      return { h, s, face };
    };
    this.metades = [meia(1), meia(-1)];
    this.aplicar({});
  }
  aplicar(e = {}) {
    const c = clamp(e.cozido ?? 0), pt = clamp(e.partir ?? 0);
    this.m.color.set(COR.frangoCru).lerp(C1.set('#f4ead8'), c);
    this.mDentro.color.set(c > 0.5 ? COR.frango : '#e88d86');
    this.metades.forEach(({ h, s, face }) => { h.position.x = s * 0.012 * pt; h.rotation.z = -s * 0.5 * pt; face.visible = pt > 0.02; });
  }
}

// ================================================================ small things
/** Mug (handle on +x): pega = handle; bico = rim on -x; userData.liq is the broth disc. */
export function caneca(cor = '#ff6b4a') {
  const M = mat(cor, { rugosidade: 0.4, dupla: true });
  const g = grupo([malha(new THREE.CylinderGeometry(0.04, 0.036, 0.085, 18, 1, true), M, [0, 0.0425, 0])]);
  g.add(malha(new THREE.CircleGeometry(0.036, 18).rotateX(-Math.PI / 2), M, [0, 0.001, 0]));
  g.add(malha(new THREE.TorusGeometry(0.024, 0.008, 6, 12, Math.PI), M, [0.044, 0.045, 0], [0, 0, -Math.PI / 2]));
  const liq = malha(new THREE.CircleGeometry(0.038, 18).rotateX(-Math.PI / 2), mat(COR.caldo, { rugosidade: 0.1 }), [0, 0.06, 0]);
  g.add(liq);
  g.userData = { pega: [0.068, 0.045, 0], bico: [-0.04, 0.085, 0], liq };
  return g;
}
/** Small carton of cream (creme de leite), corner spout on -x. */
export function caixinhaCreme() {
  const { tex } = canvasTex(128, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#3f8cff'; x.fillRect(0, h * 0.62, w, h * 0.38); escreve(x, 'CREME', w / 2, h * 0.3, 30, '#2a5bd7', null, 900, w * 0.9); escreve(x, 'DE LEITE', w / 2, h * 0.8, 22, '#ffffff', null, 900, w * 0.9); });
  const g = grupo([malha(new THREE.BoxGeometry(0.075, 0.05, 0.035), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), [0, 0.025, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.012, 0.008, 0.012), mat('#ffffff'), [-0.03, 0.054, 0]));
  g.userData = { pega: [0.03, 0.025, 0], bico: [-0.032, 0.058, 0] };
  return g;
}
/** Bag of batata palha (open on top, spout on -x side). */
export function pacotePalha() {
  const { tex } = canvasTex(128, 160, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8402f'; x.fillRect(0, h * 0.55, w, h * 0.22); escreve(x, 'BATATA', w / 2, h * 0.3, 28, '#e8402f', null, 900, w * 0.9); escreve(x, 'PALHA', w / 2, h * 0.66, 26, '#ffffff', null, 900, w * 0.9); });
  const g = grupo([malha(new THREE.BoxGeometry(0.09, 0.13, 0.04), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), [0, 0.065, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.088, 0.008, 0.036), mat(COR.palha, { rugosidade: 0.5 }), [0, 0.13, 0]));
  g.userData = { pega: [0.045, 0.06, 0], bico: [-0.04, 0.13, 0] };
  return g;
}
