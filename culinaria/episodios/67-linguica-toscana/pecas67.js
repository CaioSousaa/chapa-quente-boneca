// Ep. 67 (linguiça toscana na frigideira, receita): pieces. The young man (generic: short dark hair, plain T-shirt,
// jeans, eyes/brows/mouth, no caricature), the sausage link (raw / browned / burnt and cracked along its length, cut in
// two halves showing the inside pink or cooked), diagonal slices, a big comic flame, the cutaway link heated by
// steam, the balloon with hoop/length arrows that splits along its length, a salt shaker and a cartoon baby with
// rosy cheeks. Everything is a pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, ZERO } from './efeitos.js';
import { Cozinheira } from './modelos.js';

const C1 = new THREE.Color();
const Q1 = new THREE.Quaternion();
export const COR = {
  crua: '#d98a84', dourada: '#a4552a', queimada: '#241510', dentroCru: '#f2a7a8', dentroCozido: '#c9a184', gordura: '#f7e2b8',
};

// ================================================================ the young man
const TROCA = { '#fbfaf6': '#3f8cff', '#e8402f': '#3f8cff', '#e8352b': '#3577e0', '#2f3542': '#3b5b8c', '#1d1d22': '#f2f2f2', '#4a2716': '#2a1a10' };
export class Rapaz extends Cozinheira {
  constructor() {
    super();
    this.corpo.traverse((o) => {
      if (!o.isMesh || !o.material?.color) return;
      const hex = '#' + o.material.color.getHexString();
      if (hex === '#2b2b2b' && o.geometry?.type === 'CylinderGeometry') { o.visible = false; return; }   // botões do dólmã
      if (TROCA[hex]) o.material = mat(TROCA[hex], { rugosidade: 0.85, dupla: o.material.side === THREE.DoubleSide });
    });
    for (const c of this.cab.g.children) {
      const p = c.position;
      if (Math.abs(p.x - 0.48) < 1e-3 && Math.abs(p.z + 0.42) < 1e-3) c.visible = false;   // rabo de cavalo
      if (Math.abs(p.x - 0.38) < 1e-3 && Math.abs(p.z + 0.38) < 1e-3) c.visible = false;   // xuxinha
      if (c.isGroup && Math.abs(p.y - 0.42) < 1e-3) c.visible = false;                      // chapéu
    }
    // cílios fora (ficam olho, sobrancelha e boca)
    for (const o of [this.cab.olhoE, this.cab.olhoD]) o.children.slice(2).forEach((c) => (c.visible = false));
    // a gola de lenço do dólmã (o cone vermelho) sai
    this.corpo.children.forEach((c) => { if (c.geometry?.type === 'ConeGeometry') c.visible = false; });
    // topete curto por cima
    const top = malha(tremer(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), 0.04, 6), mat('#2a1a10', { rugosidade: 0.9 }), [0, 0.18, 0.02], [-0.25, 0, 0], [1.25, 0.8, 1.2]);
    this.cab.g.add(top);
    this.expressao('feliz');
  }
  static joinha(t) { return { local: [0.3, 1.12 + 0.02 * Math.sin(t * 6), 0.3] }; }
  /** arms crossed (local targets) */
  static cruzado() { return { a: { local: [0.16, 0.95, 0.27] }, b: { local: [-0.16, 1.0, 0.3] } }; }
}

// ================================================================ the sausage link
function texTripa(base) {
  const r = rng(11);
  const { tex } = canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,240,230,${0.08 + 0.12 * r()})`; x.beginPath(); x.ellipse(r() * w, r() * h, 2 + 4 * r(), 1 + 2 * r(), 0, 0, 7); x.fill(); }
    for (let i = 0; i < 25; i++) { x.fillStyle = `rgba(60,20,10,${0.08 + 0.12 * r()})`; x.fillRect(r() * w, r() * h, 1 + 2 * r(), 1); }
  });
  return tex;
}
/** Link along x (length L, radius r), base at y 0. Two halves that can split at x = 0 showing the inside.
 * aplicar({ cor 0..2 (0 raw, 1 browned, 2 burnt), racha 0..1 (crack along the top), partir 0..1, dentro 0..1 (0 pink raw .. 1 cooked) }) */
export class Gomo {
  constructor(L = 0.11, r = 0.018) {
    this.L = L; this.r = r;
    const g = (this.g = grupo());
    this.mT = new THREE.MeshStandardMaterial({ color: '#ffffff', map: texTripa('#ffffff'), roughness: 0.45 });
    this.mD = matDin(COR.dentroCru, { rugosidade: 0.7, liso: true, dupla: true });
    this.metades = [-1, 1].map((s) => {
      const h = grupo([], [0, r, 0]);
      const cil = malha(new THREE.CylinderGeometry(r, r, L / 2 - r, 16, 1, true), this.mT, [s * (L / 2 - r) / 2, 0, 0], [0, 0, Math.PI / 2]);
      const cap = malha(new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.mT, [s * (L / 2 - r), 0, 0], [0, 0, -s * Math.PI / 2]);
      const face = malha(new THREE.CircleGeometry(r * 0.97, 16), this.mD, [0, 0, 0], [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
      h.add(cil, cap, face);
      g.add(h);
      return { h, s, face };
    });
    this.racha = malha(new THREE.BoxGeometry(1, 1, 1), matDin('#e8a090', { rugosidade: 0.6, liso: true }));
    this.rachaEsc = malha(new THREE.BoxGeometry(1, 1, 1), mat('#120806', { rugosidade: 1 }));
    g.add(this.racha, this.rachaEsc);
    this.aplicar({});
  }
  aplicar(e = {}) {
    const c = clamp((e.cor ?? 0) / 2) * 2;
    if (c <= 1) this.mT.color.set(COR.crua).lerp(C1.set(COR.dourada), c);
    else this.mT.color.set(COR.dourada).lerp(C1.set(COR.queimada), c - 1);
    this.mT.roughness = c > 1.5 ? 0.9 : 0.4;
    const dentro = clamp(e.dentro ?? 0);
    this.mD.color.set(COR.dentroCru).lerp(C1.set(COR.dentroCozido), dentro);
    const pt = clamp(e.partir ?? 0);
    this.metades.forEach(({ h, s, face }) => { h.position.x = s * 0.03 * pt; h.position.z = 0.012 * pt; h.rotation.y = s * 1.15 * pt; face.visible = pt > 0.02; });
    const rc = clamp(e.racha ?? 0);
    this.racha.visible = rc > 0.02 && pt < 0.02; this.rachaEsc.visible = this.racha.visible;
    const Lr = this.L * 0.7 * rc;
    this.racha.scale.set(Lr, 0.004, 0.009 * rc); this.racha.position.set(0, this.r * 2 - 0.0005, 0);
    this.rachaEsc.scale.set(Lr * 1.04, 0.003, 0.014 * rc); this.rachaEsc.position.set(0, this.r * 2 - 0.0012, 0);
    this.mD.color.multiplyScalar(1);
    this.racha.material.color.set(dentro > 0.5 ? COR.dentroCozido : '#e8a090');
  }
}

/** Diagonal slices (ellipses): n instanced; set({ centro, R, nv, dour 0..1, rosado (index list that stay pink), queda(i), virada }) */
export class Rodelas {
  constructor(cena, n = 14) {
    this.n = n;
    const geo = new THREE.CylinderGeometry(1, 1, 1, 18);
    this.mLado = new THREE.MeshStandardMaterial({ color: COR.dourada, roughness: 0.5 });
    this.mFace = new THREE.MeshStandardMaterial({ color: COR.dentroCru, roughness: 0.6 });
    // cylinder groups: 0 side, 1 top, 2 bottom
    this.m = new THREE.InstancedMesh(geo, [this.mLado, this.mFace, this.mFace], n);
    this.m.frustumCulled = false; this.m.castShadow = false;
    for (let i = 0; i < n; i++) this.m.setMatrixAt(i, ZERO);
    cena.add(this.m);
    const r = rng(7);
    this.p = Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2 + r() * 0.4, d: 0.45 + 0.45 * r(), ry: r() * 6.28 }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  set(o) {
    const { centro, R = 0.09, nv = this.n, dour = 0, r = 0.018, queda = null, pos = null, hq = 0.15 } = o;
    this.mFace.color.set(COR.dentroCru).lerp(C1.set('#9c5228'), clamp(dour));
    this.mLado.color.set(COR.crua).lerp(C1.set(COR.dourada), clamp(o.tripa ?? 1));
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const k = queda ? clamp(queda(i)) : 1;
      if (i >= nv || k <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      const q = pos ? pos(i) : [centro[0] + Math.cos(p.a) * p.d * R, centro[1], centro[2] + Math.sin(p.a) * p.d * R];
      if (o.pe) { poe(this.m, i, q[0], q[1] + r, q[2], r, o.esp ?? 0.018, r, qEuler(0, 0, Math.PI / 2, 'XYZ', Q1)); continue; }   // standing (uncut part of the link)
      poe(this.m, i, q[0], q[1] + 0.004 + (1 - k * k) * hq, q[2], r * 1.45, 0.008, r, qEuler((1 - k) * 3, p.ry, 0, 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ the comic flame
/** Big cartoon flame (base at y 0): tongues of orange/yellow/red that flicker. set(t, k 0..1). */
export class Labareda {
  constructor(cena) {
    this.g = grupo();
    const cores = ['#ff3b1f', '#ff7a1a', '#ffb21f', '#ffe066'];
    this.l = [];
    for (let i = 0; i < 9; i++) {
      const c = i % 4;
      const m = malha(new THREE.ConeGeometry(1, 1, 10), new THREE.MeshBasicMaterial({ color: cores[c], toneMapped: false, transparent: true, opacity: 0.92 }));
      m.renderOrder = 7; m.castShadow = false;
      this.g.add(m);
      this.l.push({ m, a: (i / 9) * Math.PI * 2, d: i % 2 ? 0.08 : 0.03, h: 0.5 + 0.12 * (3 - c), s: 0.1 - 0.012 * c });
    }
    cena.add(this.g);
  }
  set(t, k) {
    this.g.visible = k > 0.01;
    this.l.forEach(({ m, a, d, h, s }, i) => {
      const fl = 1 + 0.2 * Math.sin(t * 19 + i * 1.7) + 0.1 * Math.sin(t * 31 + i);
      const H = h * k * fl;
      m.scale.set(s * k, H, s * k);
      m.position.set(Math.cos(a + t * 0.8) * d * k, H / 2, Math.sin(a + t * 0.8) * d * k);
    });
  }
}

// ================================================================ the balloon (why it splits along its length)
/** Pink balloon link with thick hoop arrows (around) and thin length arrows; racha 0..1 splits it along x. */
export class Balao {
  constructor() {
    const g = (this.g = grupo());
    this.mB = matDin('#ff8fa3', { rugosidade: 0.25, liso: true });
    this.metades = [-1, 1].map((s) => {
      const h = grupo();
      h.add(malha(new THREE.CapsuleGeometry(0.06, 0.22, 8, 20, 0, Math.PI), this.mB, [0, 0, 0], [0, s > 0 ? 0 : Math.PI, Math.PI / 2]));
      g.add(h); return { h, s };
    });
    const SETA_G = mat('#ffd23f', { rugosidade: 0.4 }), SETA_F = mat('#3f8cff', { rugosidade: 0.4 });
    this.voltas = [-0.08, 0, 0.08].map((x) => {
      const v = grupo([], [x, 0, 0]);
      v.add(malha(new THREE.TorusGeometry(0.085, 0.012, 8, 24, Math.PI * 1.6), SETA_G, [0, 0, 0], [0, Math.PI / 2, 0]));
      v.add(malha(new THREE.ConeGeometry(0.025, 0.05, 10), SETA_G, [0, 0.085 * Math.sin(Math.PI * 1.6), 0.085 * Math.cos(Math.PI * 1.6)], [Math.PI * 1.6 + Math.PI, 0, 0]));
      g.add(v); return v;
    });
    this.compr = [-1, 1].map((s) => {
      const v = grupo([], [0, 0.1, 0]);
      v.add(malha(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), SETA_F, [s * 0.1, 0, 0], [0, 0, Math.PI / 2]));
      v.add(malha(new THREE.ConeGeometry(0.014, 0.03, 8), SETA_F, [s * 0.19, 0, 0], [0, 0, -s * Math.PI / 2]));
      g.add(v); return v;
    });
  }
  aplicar(t, setas, racha) {
    const k = clamp(setas), r = clamp(racha);
    this.voltas.forEach((v, i) => { v.visible = k > 0.02; v.scale.setScalar(Math.max(0.01, k) * (1 + 0.05 * Math.sin(t * 8 + i))); });
    this.compr.forEach((v) => { v.visible = k > 0.02; v.scale.setScalar(Math.max(0.01, k * 0.8)); });
    this.metades.forEach(({ h, s }) => { h.position.z = s * 0.03 * r; h.rotation.x = s * 0.35 * r; });
  }
}

// ================================================================ small things
export function saleiro() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.022, 0.025, 0.075, 14), mat('#ffffff', { rugosidade: 0.3 }), [0, 0.0375, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.023, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 }), [0, 0.075, 0]));
  g.userData.pega = [0.022, 0.035, 0];
  return g;
}
/** Cartoon baby head (rosy cheeks, smile, a curl) — a drawing, not a person. */
export function bebe() {
  const g = grupo();
  const PELE = mat('#f1c4a3', { rugosidade: 0.8 });
  g.add(malha(new THREE.SphereGeometry(0.1, 20, 14), PELE));
  for (const s of [-1, 1]) {
    g.add(malha(new THREE.SphereGeometry(0.03, 10, 8), mat('#ff7f95', { rugosidade: 0.9 }), [s * 0.055, -0.02, 0.08], [0, 0, 0], [1, 0.75, 0.4]));
    g.add(malha(new THREE.TorusGeometry(0.013, 0.004, 4, 10, Math.PI), mat('#2b1a10'), [s * 0.035, 0.02, 0.095], [0, 0, 0]));
    g.add(malha(new THREE.SphereGeometry(0.018, 8, 6), PELE, [s * 0.1, 0, 0]));
  }
  g.add(malha(new THREE.TorusGeometry(0.022, 0.005, 4, 12, Math.PI), mat('#c0392b'), [0, -0.035, 0.093], [0, 0, Math.PI]));
  g.add(malha(new THREE.TorusGeometry(0.018, 0.005, 5, 12, Math.PI * 1.5), mat('#8a5a32'), [0.0, 0.1, 0.02], [Math.PI / 2, 0, 0]));
  return g;
}

/** Link with a see-through casing and a core that cooks evenly (pink -> cooked); base at y 0, along x. */
export class GomoCorte {
  constructor(L = 0.11, r = 0.018) {
    const g = (this.g = grupo());
    this.mCasca = matDin('#e8b8a8', { rugosidade: 0.2, opacidade: 0.32, depthWrite: false, liso: true });
    const casca = malha(new THREE.CapsuleGeometry(r, L - 2 * r, 8, 20), this.mCasca, [0, r, 0], [0, 0, Math.PI / 2]);
    casca.renderOrder = 8; casca.castShadow = false;
    this.mMiolo = matDin(COR.dentroCru, { rugosidade: 0.6, liso: true });
    this.miolo = malha(new THREE.CapsuleGeometry(r * 0.8, L - 2 * r, 8, 20), this.mMiolo, [0, r, 0], [0, 0, Math.PI / 2]);
    g.add(this.miolo, casca);
  }
  aplicar(cozido) { this.mMiolo.color.set(COR.dentroCru).lerp(C1.set(COR.dentroCozido), clamp(cozido)); }
}
/** Yellow arrow pointing down (tip at the origin). */
export function seta(cor = '#ffd23f') {
  return grupo([malha(new THREE.ConeGeometry(0.02, 0.04, 10), mat(cor), [0, 0.02, 0], [Math.PI, 0, 0]), malha(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 8), mat(cor), [0, 0.07, 0])]);
}

// ================================================================ stylized real fire (replaces the flat Labareda)
const PERFIL_CHAMA = [[0, 0], [0.42, 0.06], [0.55, 0.2], [0.5, 0.42], [0.34, 0.66], [0.16, 0.86], [0.0, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
const GEO_CHAMA = new THREE.LatheGeometry(PERFIL_CHAMA, 14);
/**
 * Fire around a pan: rings of flame tongues in three layers (red outside, orange, yellow core) that flicker and
 * sway in a loop, a few tall comic tongues behind, rising sparks and an orange point light. set(t, centro, raio, k)
 * k 0..1 = intensity (0 hides everything).
 */
export class Fogo {
  constructor(cena, n = 14) {
    this.g = grupo();
    const camadas = [['#ff2a10', 0.62, 1.0], ['#ff7a12', 0.78, 0.72], ['#ffd23a', 0.92, 0.45]];
    this.mats = camadas.map(([cor, op]) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }));
    const r = rng(33);
    this.l = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.2, alto = i % 4 === 1;   // a few tall tongues
      const tongue = grupo();
      camadas.forEach(([, , esc], c) => { const m = malha(GEO_CHAMA, this.mats[c]); m.scale.setScalar(esc); m.position.z = 0.002 * c; m.renderOrder = 7 + c; m.castShadow = false; tongue.add(m); });
      this.g.add(tongue);
      this.l.push({ tongue, a, h: alto ? 0.34 + 0.12 * r() : 0.15 + 0.1 * r(), w: alto ? 0.065 : 0.045 + 0.02 * r(), f: 7 + 6 * r(), ph: r() * 6.28, atras: alto });
    }
    // sparks
    this.nF = 26;
    this.fa = instanciado(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffdc6a', toneMapped: false }), this.nF);
    this.fa.renderOrder = 10;
    this.g.add(this.fa);
    this.pf = Array.from({ length: this.nF }, () => ({ a: r() * 6.28, v: 0.25 + 0.3 * r(), fase: r(), dx: (r() - 0.5) * 0.25 }));
    // glow light
    this.luz = new THREE.PointLight('#ff8a3a', 0, 2.6, 2);
    this.g.add(this.luz);
    cena.add(this.g);
  }
  set(t, centro, raio, k) {
    this.g.visible = k > 0.01;
    if (!this.g.visible) { this.luz.intensity = 0; return; }
    this.g.position.set(...centro);
    this.l.forEach(({ tongue, a, h, w, f, ph, atras }, i) => {
      const fl = 1 + 0.22 * Math.sin(t * f + ph) + 0.12 * Math.sin(t * f * 2.3 + ph * 1.7) + 0.08 * Math.sin(t * 23 + i);
      const frente = Math.max(0, Math.sin(a));   // tongues on the camera side stay low (the pan stays visible)
      const H = h * k * fl * (1 - 0.6 * frente), Wd = w * (0.7 + 0.3 * k) * (1 + 0.1 * Math.sin(t * f * 1.4 + ph));
      const rr = raio * (atras ? 0.75 : 1.02);
      tongue.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr - (atras ? 0.03 : 0));
      tongue.scale.set(Wd, H, Wd);
      tongue.rotation.set(0.18 * Math.sin(t * 3.1 + ph), 0, 0.22 * Math.sin(t * 2.7 + ph) - Math.cos(a) * 0.25);
    });
    for (let i = 0; i < this.nF; i++) {
      const p = this.pf[i];
      const u = (t * p.v + p.fase) % 1;
      if (k < 0.3) { this.fa.setMatrixAt(i, ZERO); continue; }
      const rr = raio * (0.6 + 0.5 * u);
      poe(this.fa, i, Math.cos(p.a) * rr + p.dx * u, 0.05 + 0.55 * u * k, Math.sin(p.a) * rr * 0.6, 0.0045 * (1 - u) * k);
    }
    this.fa.instanceMatrix.needsUpdate = true;
    this.luz.position.set(0, 0.25, 0.1);
    this.luz.intensity = 2.6 * k * (0.85 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29));
  }
}
