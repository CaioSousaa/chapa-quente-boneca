// Ep. 58 (yakisoba, linha A): pieces. The old man (generic Brazilian: cap, apron, gray mustache and hair, eyes,
// two arms; no caricature), street stall set (counter, striped awning, colorful façades, string lights), noodles
// (raw → firm → glossy with sauce; or soggy), vegetables (carrot sticks, broccoli, onion, cabbage), shoyu bottle,
// sauce bowl and the small pot. Everything is a pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';
import { Cozinheira } from './modelos.js';
import { bigode } from './pecas57.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 2);
export const COR = {
  massaCrua: '#f3d27a', massaMolho: '#a8682e', massaEmpapada: '#d6c49c', cenoura: '#f08a24', brocolis: '#3d9b45', brocolisMole: '#5d6436',
  cebola: '#f3eee6', repolho: '#d8ecb0', shoyu: '#3a1a0a', molho: '#6a3a18', agua: '#9c8a76',
};

// ================================================================ the old man
const TROCA_VELHO = { '#fbfaf6': '#7fb3e0', '#2f3542': '#4a4a52', '#1d1d22': '#3a2a20', '#4a2716': '#9c9c9c', '#d9a27a': '#c98d64', '#e8402f': '#2f6b4f' };
export class Velho extends Cozinheira {
  constructor() {
    super();
    // hair, skin, shirt, apron (green), pants, shoes (one pass over body and head)
    this.corpo.traverse((o) => {
      if (!o.isMesh || !o.material?.color) return;
      const hex = '#' + o.material.color.getHexString();
      if (TROCA_VELHO[hex]) o.material = mat(TROCA_VELHO[hex], { rugosidade: 0.85, dupla: o.material.side === THREE.DoubleSide });
    });
    for (const c of this.cab.g.children) {
      const p = c.position;
      if (Math.abs(p.x - 0.48) < 1e-3 && Math.abs(p.z + 0.42) < 1e-3) c.visible = false;   // ponytail
      if (Math.abs(p.x - 0.38) < 1e-3 && Math.abs(p.z + 0.38) < 1e-3) c.visible = false;   // scrunchie
      if (c.isGroup && Math.abs(p.y - 0.42) < 1e-3) c.visible = false;                      // chef hat
    }
    // cap (dome + visor), red with a white front panel
    const bone = grupo([], [0, 0.28, -0.02], [-0.18, 0, 0]);
    bone.add(malha(new THREE.SphereGeometry(0.66, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mat('#e8402f', { rugosidade: 0.8, dupla: true })));
    bone.add(malha(new THREE.SphereGeometry(0.665, 12, 6, -0.6, 1.2, 0.25, 0.9), mat('#ffffff', { rugosidade: 0.8, dupla: true })));
    bone.add(malha(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20, 1, false, -Math.PI / 2, Math.PI), mat('#c9302a', { rugosidade: 0.7 }), [0, 0.16, 0.52], [0.15, Math.PI / 2, 0], [1, 1, 0.75]));
    bone.add(malha(BOLA, mat('#c9302a'), [0, 0.66, 0], undefined, 0.06));
    this.cab.g.add(bone);
    const b = bigode(); b.position.set(0.03, -0.172, 0.588); b.rotation.set(0.28, 0, 0); b.scale.setScalar(1.1);
    b.traverse((o) => { if (o.isMesh) o.material = mat('#d8d8d8', { rugosidade: 0.8 }); });
    this.cab.g.add(b);
    this.expressao('feliz');
  }
  /** thumbs up (local target for the right hand) */
  static joinha(t) { return { local: [0.3, 1.12 + 0.02 * Math.sin(t * 6), 0.3] }; }
}

// ================================================================ street stall set
export function barraquinha(placa = 'YAKISOBA') {
  const g = grupo();
  // ground (asphalt + sidewalk) and sky-colored backdrop is the scene background
  g.add(malha(new THREE.PlaneGeometry(14, 10), mat('#8a8f96', { rugosidade: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(14, 0.12, 2.2), mat('#c9c2b4', { rugosidade: 1 }), [0, 0.06, -1.2]));
  // colorful façades with windows and doors
  const cores = ['#ffcf5a', '#ff8a6b', '#7fc4e6', '#9fd38a', '#f7a8c8', '#ffcf5a'];
  for (let i = 0; i < 6; i++) {
    const x = -5 + i * 2.0, h = 3.6 + (i % 3) * 0.6;
    g.add(malha(new THREE.BoxGeometry(2.0, h, 0.3), mat(cores[i], { rugosidade: 0.9 }), [x, h / 2, -2.6]));
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) g.add(malha(new THREE.BoxGeometry(0.45, 0.6, 0.05), mat('#8fd3ff', { emissivo: '#fff3b8', brilho: 0.15 }), [x - 0.45 + k * 0.9, 1.9 + j * 1.1, -2.43]));
    g.add(malha(new THREE.BoxGeometry(0.6, 1.2, 0.05), mat('#8a5a32'), [x + (i % 2 ? 0.55 : -0.55), 0.72, -2.43]));
  }
  // stall: counter, front panel, poles, striped awning
  const B = grupo([], [0, 0, 0]);
  B.add(malha(new THREE.BoxGeometry(1.5, 0.92, 0.6), mat('#c8553d', { rugosidade: 0.7 }), [0, 0.46, 0]));
  B.add(malha(new THREE.BoxGeometry(1.56, 0.05, 0.66), mat('#f7f2ea', { rugosidade: 0.45 }), [0, 0.945, 0]));
  const { tex: tf } = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); escreve(x, placa, w / 2, h / 2 + 2, 40, '#c8302a', '#ffffff', 900, w * 0.9); });
  B.add(malha(new THREE.PlaneGeometry(1.1, 0.27), new THREE.MeshStandardMaterial({ map: tf, roughness: 0.6 }), [0, 0.6, 0.302]));
  // postes só atrás do balcão (os da frente passavam na frente do rosto de quem fica na ponta do balcão)
  for (const s of [-1, 1]) for (const z of [-0.28, -0.2]) B.add(malha(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), mat('#d8d8d8', { metal: 0.4 }), [s * 0.74, 1.62, z]));
  const { tex: tl } = canvasTex(256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8402f'; x.fillRect(i * 32, 0, 32, h); } });
  const toldo = malha(new THREE.BoxGeometry(1.7, 0.03, 0.9), new THREE.MeshStandardMaterial({ map: tl, roughness: 0.8 }), [0, 2.33, 0.05], [0.18, 0, 0]);
  B.add(toldo);
  const { tex: tb } = canvasTex(256, 32, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8402f'; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, h); x.fill(); } });
  B.add(malha(new THREE.PlaneGeometry(1.7, 0.1), new THREE.MeshStandardMaterial({ map: tb, transparent: true, roughness: 0.8, side: THREE.DoubleSide }), [0, 2.19, 0.5]));
  // string lights
  for (let i = 0; i < 7; i++) B.add(malha(BOLA, mat(['#ffd23f', '#ff6b4a', '#7fc4e6'][i % 3], { emissivo: '#fff3b8', brilho: 0.6 }), [-0.8 + i * 0.2, 2.12 - 0.05 * Math.sin((i / 8) * Math.PI), 0.52], undefined, 0.025));   // (o varal para antes da ponta onde fica a Cozinheira)
  // wok on a little burner (on the counter, back side)
  B.add(malha(new THREE.CylinderGeometry(0.12, 0.13, 0.05, 16), mat('#2b2e33'), [-0.5, 0.995, -0.12]));
  const wok = malha(new THREE.SphereGeometry(0.2, 20, 8, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), mat('#2b2e33', { rugosidade: 0.4, metal: 0.3, dupla: true }), [-0.5, 1.2, -0.12]);
  B.add(wok);
  g.add(B);
  g.userData = { balcao: 0.97, wok: [-0.5, 1.06, -0.12] };
  return g;
}

// ================================================================ noodles (soft wavy strands)
const M_PATH = 44;
const T1 = new THREE.Vector3(), N1 = new THREE.Vector3(), B1 = new THREE.Vector3(), RF1 = new THREE.Vector3();
const GEO_BOLO = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 3), 0.16, 11); g.computeVertexNormals(); return g; })();
/**
 * Noodles: n soft strands, each a thin tube along a wavy curve (one mesh, vertices rewritten each frame).
 * Strands curl inside a nest ('monte': plate, pan, colander) or drape from a fork/tongs tip ('pendurado').
 * Good state: long, loose and glossy. Bad state: quebra (broken into short bits) and bolo (packed into a soggy
 * lump with a pale paste blob under them).
 */
export class Macarrao {
  constructor(cena, n = 90, seg = 20) {
    this.n = n; this.seg = seg; this.RS = 5;
    const nv = n * seg * this.RS;
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    const idx = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < seg - 1; j++) for (let k = 0; k < this.RS; k++) {
      const a = (i * seg + j) * this.RS + k, b = (i * seg + j) * this.RS + ((k + 1) % this.RS), c = a + this.RS, d = b + this.RS;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(idx);
    this.mt = new THREE.MeshStandardMaterial({ color: COR.massaCrua, roughness: 0.6, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, this.mt);
    this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.receiveShadow = true;
    cena.add(this.mesh);
    this.mBolo = new THREE.MeshStandardMaterial({ color: COR.massaEmpapada, roughness: 0.9 });
    this.bolo = new THREE.Mesh(GEO_BOLO, this.mBolo); this.bolo.visible = false; this.bolo.castShadow = false;
    cena.add(this.bolo);
    const r = rng(58);
    this.p = Array.from({ length: n }, () => {
      // a wavy path inside the unit disk (x, z)
      const path = [];
      const a0 = r() * 6.28, r0 = 0.15 + 0.75 * Math.sqrt(r());
      let x = r0 * Math.cos(a0), z = r0 * Math.sin(a0), th = r() * 6.28;
      const Lr = 1.5 + 1.6 * r(), step = Lr / (M_PATH - 1);
      const c0 = (r() - 0.5) * 2.5, c1 = 3 + 5 * r(), f = 3 + 6 * r(), ph = r() * 6.28;
      for (let j = 0; j < M_PATH; j++) {
        path.push([x, z]);
        th += step * (c0 + c1 * Math.sin(f * j * step + ph));
        const rr = Math.hypot(x, z);
        if (rr > 0.8) { const tc = Math.atan2(-z, -x); const d = Math.atan2(Math.sin(tc - th), Math.cos(tc - th)); th += d * clamp((rr - 0.8) / 0.2) * 0.5; }
        x += step * Math.cos(th); z += step * Math.sin(th);
        const r2 = Math.hypot(x, z); if (r2 > 1) { x /= r2; z /= r2; }
      }
      return { path, h: r(), ph: r() * 6.28, ph2: r() * 6.28, u0: r(), la: r(), lb: r(), off: r(), fw: 90 + 70 * r() };
    });
    this.pts = Array.from({ length: seg }, () => new THREE.Vector3());
  }
  esconder() { this.pos.fill(0); this.mesh.geometry.attributes.position.needsUpdate = true; this.bolo.visible = false; }
  /** writes the tube of strand i around this.pts */
  _tubo(i, raio) {
    const { seg, RS, pts } = this;
    for (let j = 0; j < seg; j++) {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(seg - 1, j + 1)];
      T1.subVectors(b, a); if (T1.lengthSq() < 1e-12) T1.set(1, 0, 0); T1.normalize();
      RF1.set(0, 1, 0); if (Math.abs(T1.y) > 0.9) RF1.set(1, 0, 0);
      N1.crossVectors(T1, RF1).normalize(); B1.crossVectors(T1, N1);
      const rj = raio * (j === 0 || j === seg - 1 ? 0.7 : 1);
      for (let k = 0; k < RS; k++) {
        const an = (k / RS) * Math.PI * 2, c = Math.cos(an), sn = Math.sin(an);
        const nx = N1.x * c + B1.x * sn, ny = N1.y * c + B1.y * sn, nz = N1.z * c + B1.z * sn;
        const o = ((i * seg + j) * RS + k) * 3;
        this.pos[o] = pts[j].x + nx * rj; this.pos[o + 1] = pts[j].y + ny * rj; this.pos[o + 2] = pts[j].z + nz * rj;
        this.nor[o] = nx; this.nor[o + 1] = ny; this.nor[o + 2] = nz;
      }
    }
  }
  _apaga(i) { const o = i * this.seg * this.RS * 3; this.pos.fill(0, o, o + this.seg * this.RS * 3); }
  /**
   * o: { centro, R, modo 'monte'|'pendurado', cor, brilho 0..1, alt (nest height), nv, queda(i) 0..1, mexe (rad),
   *      quebra 0..1 (broken short bits), bolo 0..1 (packed soggy lump + paste blob), fundo (bowl rise at the rim),
   *      ponta [x,y,z] and comp (hanging length) for 'pendurado', desloca(i) -> [dx,dy,dz], raio }
   */
  set(t, o) {
    const { centro, R = 0.08, modo = 'monte', alt = 0.035, nv = this.n, comp = 0.08, mexe = 0, fundo = 0 } = o;
    const quebra = clamp(o.quebra ?? 0), bolo = clamp(o.bolo ?? 0);
    const raio = o.raio ?? lerp(0.0019, 0.0027, bolo);
    this.mt.color.set(o.cor ?? COR.massaCrua);
    this.mt.roughness = lerp(0.8, 0.12, clamp(o.brilho ?? 0.2));
    this.mBolo.color.set(o.cor ?? COR.massaEmpapada).lerp(C1.set('#e8dcc0'), 0.25);
    const { seg, pts } = this;
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (i >= nv) { this._apaga(i); continue; }
      const k = o.queda ? clamp(o.queda(i)) : 1;
      if (k <= 0) { this._apaga(i); continue; }
      const dl = o.desloca ? o.desloca(i) : null;
      if (modo === 'pendurado') {
        const P = o.ponta;
        const fq = 1 - 0.55 * quebra;
        const la = comp * (0.4 + 0.6 * p.la) * fq, lb = comp * (0.4 + 0.6 * p.lb) * fq;
        const ox = (p.off - 0.5) * 0.03, oz = (p.h - 0.5) * 0.014;
        const amp = 0.0055 * (1 + 0.6 * bolo);
        for (let j = 0; j < seg; j++) {
          const v = -1 + (2 * j) / (seg - 1), lado = v < 0 ? -1 : 1, d = Math.abs(v) * (lado < 0 ? la : lb);
          const e = Math.min(1, d / 0.012);
          const sw = 0.1 * Math.sin(t * 3.1 + i * 0.7) * d;
          pts[j].set(
            P[0] + ox + lado * 0.0035 + amp * Math.sin(d * p.fw + p.ph + lado) * e + sw,
            P[1] - d * 0.97 + 0.002 * (1 - Math.abs(v)),
            P[2] + oz + amp * 0.8 * Math.cos(d * p.fw * 0.8 + p.ph2) * e);
          if (dl) pts[j].add(T1.set(...dl));
        }
        this._tubo(i, raio);
        continue;
      }
      const frac = 1 - quebra * (0.55 + 0.3 * p.h);
      const u0 = p.u0 * (1 - frac);
      const Re = R * (1 - 0.42 * bolo), Ae = alt * (1 + 0.5 * bolo);
      const giro = mexe * (0.5 + p.h), cg = Math.cos(giro), sg = Math.sin(giro);
      for (let j = 0; j < seg; j++) {
        const u = (u0 + (frac * j) / (seg - 1)) * (M_PATH - 1);
        const j0 = Math.min(M_PATH - 2, Math.floor(u)), w = u - j0;
        const A = p.path[j0], Bp = p.path[j0 + 1];
        const x0 = A[0] + (Bp[0] - A[0]) * w, z0 = A[1] + (Bp[1] - A[1]) * w;
        const x = x0 * cg - z0 * sg, z = x0 * sg + z0 * cg;
        const rr = Math.min(1, Math.hypot(x, z));
        let y = Ae * Math.pow(1 - rr * rr, 0.8) * (0.3 + 0.7 * p.h) + 0.0045 * Math.sin(u * 0.55 + p.ph2) * (1 - 0.7 * bolo) + raio + fundo * rr * rr;
        y += (1 - k * k) * (o.hq ?? 0.25);
        pts[j].set(centro[0] + x * Re, centro[1] + Math.max(raio, y), centro[2] + z * Re * 0.92);
        if (dl) pts[j].add(T1.set(...dl));
      }
      this._tubo(i, raio);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.normal.needsUpdate = true;
    // paste blob under a packed lump
    this.bolo.visible = bolo > 0.02 && modo === 'monte';
    if (this.bolo.visible) {
      const Re = R * (1 - 0.42 * bolo), Ae = alt * (1 + 0.5 * bolo);
      const dl = o.blocoDesloca ?? [0, 0, 0];
      this.bolo.position.set(centro[0] + dl[0], centro[1] + Ae * 0.32 + dl[1], centro[2] + dl[2]);
      this.bolo.scale.set(Re * 0.82 * bolo, Ae * 0.62 * bolo, Re * 0.76 * bolo);
    }
  }
}

/** Shiny spots of bad oil floating on a soupy surface (small yellow discs that drift). set(t, centro, R, k) */
export class Manchas {
  constructor(cena, n = 10) {
    this.n = n;
    this.m = instanciado(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8c25a', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.6, depthWrite: false, emissive: '#3a2a00' }), n);
    this.m.renderOrder = 8;
    cena.add(this.m);
    const r = rng(5);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()) * 0.85, s: 0.25 + 0.75 * r(), v: (r() - 0.5) * 0.4 }));
  }
  set(t, centro, R, k = 1) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (k < 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = p.a + t * p.v;
      poe(this.m, i, centro[0] + Math.cos(a) * p.d * R, centro[1], centro[2] + Math.sin(a) * p.d * R, R * 0.14 * p.s * k, 1, R * 0.1 * p.s * k);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ vegetables (instanced, fall in, can be stirred)
const GEO_PALITO = new THREE.BoxGeometry(1, 1, 1);
const GEO_FLOR = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 1), 0.25, 5); g.computeVertexNormals(); return g; })();
export class Legumes {
  constructor(cena, tipo, n = 18) {
    this.n = n; this.tipo = tipo;
    const base = { cenoura: COR.cenoura, brocolis: COR.brocolis, cebola: COR.cebola, repolho: COR.repolho }[tipo];
    this.cor = base;
    this.mt = new THREE.MeshStandardMaterial({ color: base, roughness: 0.55, side: THREE.DoubleSide });
    this.m = instanciado(tipo === 'brocolis' ? GEO_FLOR : GEO_PALITO, this.mt, n, true);
    this.m.castShadow = false;
    cena.add(this.m);
    const r = rng(tipo.length * 13 + 5);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), rot: [r() * 6, r() * 6, r() * 6], s: 0.8 + 0.4 * r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  /** centro, R, queda(i) 0..1, mole 0..1 (soggy color), mexe (rad), nv */
  set(t, centro, R, queda = null, mole = 0, mexe = 0, nv = this.n) {
    const C = { cenoura: '#8a5530', brocolis: COR.brocolisMole, cebola: '#9a8c72', repolho: '#86885a' }[this.tipo];
    this.mt.color.set(this.cor).lerp(C1.set(C), clamp(mole));
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (i >= nv) { this.m.setMatrixAt(i, ZERO); continue; }
      const k = queda ? clamp(queda(i)) : 1;
      if (k <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = p.a + mexe;
      const x = centro[0] + Math.cos(a) * p.d * R, z = centro[2] + Math.sin(a) * p.d * R * 0.9;
      const y = centro[1] + 0.008 + (1 - k * k) * (this.hq ?? 0.25) + (this.tipo === 'brocolis' ? 0.006 : 0);
      const q = qEuler(p.rot[0] * (1 - k) + (this.tipo === 'repolho' ? 0 : Math.PI / 2), p.rot[1] + mexe, p.rot[2] * 0.3, 'XYZ', Q1);
      const s = p.s * (1 - 0.22 * clamp(mole));
      if (this.tipo === 'cenoura') poe(this.m, i, x, y, z, 0.005 * s, 0.035 * s, 0.005 * s, q);
      else if (this.tipo === 'brocolis') poe(this.m, i, x, y, z, 0.012 * s, 0.01 * s * (1 - 0.3 * mole), 0.012 * s, q);
      else if (this.tipo === 'cebola') poe(this.m, i, x, y, z, 0.022 * s, 0.003, 0.006 * s, q);
      else poe(this.m, i, x, y, z, 0.03 * s, 0.002, 0.008 * s, q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ shoyu bottle, sauce bowl, starch, small pot water
export function garrafaShoyu() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.028, 0.032, 0.14, 12), mat('#2a120a', { rugosidade: 0.15 }), [0, 0.07, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.01, 0.026, 0.04, 12), mat('#2a120a', { rugosidade: 0.15 }), [0, 0.16, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.012, 0.012, 0.015, 10), mat('#e8402f'), [0, 0.185, 0]));
  const { tex } = canvasTex(128, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); escreve(x, 'SHOYU', w / 2, h * 0.52, 34, '#c8302a', null, 900, w * 0.9); });
  g.add(malha(new THREE.PlaneGeometry(0.05, 0.04), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), [0, 0.07, 0.0305]));
  g.userData.bico = [0, 0.19, 0];
  return g;
}
/** Bowl (mouth y 0.06) with liquid: level 0..1, color, plus a white powder heap (amido) that dissolves. */
export class PoteMolho {
  constructor() {
    const g = (this.g = grupo());
    const perfil = [[0, 0], [0.045, 0], [0.072, 0.03], [0.078, 0.06], [0.072, 0.06], [0.066, 0.032], [0.04, 0.006], [0, 0.006]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 26), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
    this.mL = matDin(COR.shoyu, { rugosidade: 0.1, liso: true });
    this.liq = malha(new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2), this.mL);
    g.add(this.liq);
    this.amido = malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }));
    g.add(this.amido);
  }
  aplicar(nivel, cor, amido = 0) {
    const n = clamp(nivel);
    this.liq.visible = n > 0.01;
    const y = 0.007 + 0.045 * n, r = lerp(0.042, 0.07, n);
    this.liq.position.y = y; this.liq.scale.set(r, 1, r);
    this.mL.color.set(cor);
    const a = clamp(amido);
    this.amido.visible = a > 0.01;
    this.amido.position.set(0.01, y, 0.005); this.amido.scale.set(0.018 * a, 0.01 * a, 0.018 * a);
  }
}

/** Measuring cup with water (handle on +x): pega = handle, bico = rim on -x; userData.agua is the water disc. */
export function xicara() {
  const M = mat('#ffffff', { rugosidade: 0.3, dupla: true });
  const g = grupo([malha(new THREE.CylinderGeometry(0.042, 0.035, 0.075, 18, 1, true), M, [0, 0.0375, 0])]);
  g.add(malha(new THREE.CircleGeometry(0.035, 18).rotateX(-Math.PI / 2), M, [0, 0.001, 0]));
  g.add(malha(new THREE.TorusGeometry(0.022, 0.007, 6, 12, Math.PI), M, [0.046, 0.04, 0], [0, 0, -Math.PI / 2]));
  const agua = malha(new THREE.CircleGeometry(0.039, 18).rotateX(-Math.PI / 2), mat('#9fd8f5', { rugosidade: 0.05 }), [0, 0.058, 0]);
  g.add(agua);
  g.userData = { pega: [0.066, 0.04, 0], bico: [-0.042, 0.075, 0], agua };
  return g;
}
