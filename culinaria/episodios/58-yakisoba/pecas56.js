// Ep. 56 (brigadeiro de colher, linha A): pieces. Thick-bottom saucepan (visible thick base) with brigadeiro
// in it (level, color, gloss, the spatula's "path" that opens and closes, the block that comes off whole, burnt
// bottom), silicone spatula, condensed-milk can, small bowl with cocoa → paste, plate with brigadeiro (runny →
// firms; or "stone" with the spoon standing), chocolate drips, steam bubble that pops, the Vol. 04 cover, and
// the child (same doll as the Cozinheira, smaller, no hat, other colors; eyes and two arms). Everything is a
// pure function of t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, frac, ZERO } from './efeitos.js';
import { Cozinheira } from './modelos.js';
import { vestir } from './gente54.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 2);
export const COR = { brig: '#4a2412', brigClaro: '#6b3a1f', queimado: '#15100c', cacau: '#7a4a2c', pasta: '#3d1d0e', leite: '#f4ead2', manteiga: '#f7dc6f', creme: '#fbf6ea' };

// ================================================================ saucepan with thick bottom
export class Panela56 {
  constructor() {
    const R = (this.R = 0.105), A = (this.A = 0.085), fundo = (this.fundo = 0.016);
    const g = (this.g = grupo());
    const INOX = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const perfil = [[0, 0], [R, 0], [R, A], [R + 0.004, A + 0.003], [R - 0.005, A + 0.003], [R - 0.005, fundo], [0, fundo]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 36), INOX));
    // thick base: a dark band at the bottom (reads as "fundo grosso")
    g.add(malha(new THREE.CylinderGeometry(R + 0.0035, R + 0.0035, fundo, 36), mat('#7c8794', { metal: 0.5, rugosidade: 0.35 }), [0, fundo / 2, 0]));
    this.mFundo = matDin('#9aa3ad', { metal: 0.4, rugosidade: 0.4, liso: true });
    this.chao = malha(new THREE.CircleGeometry(R - 0.006, 32).rotateX(-Math.PI / 2), this.mFundo, [0, fundo + 0.0005, 0]);
    g.add(this.chao);
    // handle (pivot at the rim; rotation.y turns it)
    this.cabo = grupo([], [0, A * 0.8, 0]);
    this.cabo.add(malha(new THREE.BoxGeometry(0.028, 0.02, 0.2), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.008, R + 0.1], [0.12, 0, 0]));
    g.add(this.cabo);
    // brigadeiro: a disc (top) + side; group so it can lift as a block
    this.massa = grupo();
    this.mMassa = new THREE.MeshStandardMaterial({ color: COR.brig, roughness: 0.25, metalness: 0.05 });
    this.massaCorpo = malha(new THREE.CylinderGeometry(R - 0.006, R - 0.008, 1, 36), this.mMassa);
    this.massa.add(this.massaCorpo);
    // the path (strip of pan bottom across the mass)
    this.mCaminho = new THREE.MeshStandardMaterial({ color: '#8f8a86', roughness: 0.5 });
    this.caminho = malha(new THREE.BoxGeometry(1, 1, 1), this.mCaminho);
    this.massa.add(this.caminho);
    // two glossy ridges along the path (the mass edge)
    this.bordas = [-1, 1].map((s) => { const m = malha(new THREE.CapsuleGeometry(1, 1, 3, 8), this.mMassa); this.massa.add(m); return { m, s }; });
    g.add(this.massa);
    this.aplicar({});
  }
  /** e: { nivel 0..1, cor, brilho 0..1 (roughness), caminho 0..1 (path width), bloco 0..1 (lifts whole), queimado 0..1, mexe (rad) } */
  aplicar(e = {}) {
    const nivel = e.nivel ?? 0.55;
    const h = Math.max(0.002, (this.A - this.fundo - 0.01) * nivel);
    this.massa.visible = nivel > 0.01;
    this.massaCorpo.scale.set(1, h, 1);
    this.massaCorpo.position.y = h / 2;
    this.massa.position.set(0, this.fundo + 0.001 + (e.bloco ?? 0) * 0.07, 0);
    this.massa.rotation.set((e.bloco ?? 0) * 0.35, e.mexe ?? 0, 0);
    this.mMassa.color.set(e.cor ?? COR.brig);
    this.mMassa.roughness = lerp(0.75, 0.18, clamp(e.brilho ?? 0.8));
    const w = clamp(e.caminho ?? 0) * 0.03;
    this.caminho.visible = w > 0.0008;
    this.caminho.scale.set(2 * (this.R - 0.008), 0.0016, w);
    this.caminho.position.set(0, h + 0.0004, 0);
    this.bordas.forEach(({ m, s }) => {
      m.visible = w > 0.0008;
      m.scale.set(0.0045, (2 * (this.R - 0.012)) / 3, 0.0045);
      m.rotation.set(0, 0, Math.PI / 2);
      m.position.set(0, h + 0.0015, s * (w / 2 + 0.003));
    });
    this.mFundo.color.set('#9aa3ad').lerp(C1.set(COR.queimado), clamp(e.queimado ?? 0));
  }
  setCabo(a) { this.cabo.rotation.y = a; }
  pegaCabo() { this.cabo.updateMatrixWorld(true); return this.cabo.localToWorld(new THREE.Vector3(0, 0.03, this.R + 0.13)).toArray(); }
  /** top of the mass (local) */
  topo(nivel = 0.55) { return this.fundo + 0.001 + Math.max(0.002, (this.A - this.fundo - 0.01) * nivel); }
}

/** Silicone spatula: blade at the origin (pointing down -y), handle up +y. Grip at (0, 0.26, 0). */
export function espatula() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.05, 0.065, 0.008), mat('#e8402f', { rugosidade: 0.5 }), [0, 0.0325, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.006, 0.007, 0.22, 8), mat('#f2f2f2', { rugosidade: 0.4 }), [0, 0.17, 0]));
  return g;
}

/** Condensed-milk can (open), mouth at y 0.08; label in blue/white with no text. */
export function lata() {
  const { tex } = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(0, h * 0.35, w, h * 0.3); x.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(30 + i * 64, h / 2, 9, 0, Math.PI * 2); x.fill(); } });
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }), [0, 0.04, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.039, 0.039, 0.004, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.002, 0]));
  g.add(malha(new THREE.TorusGeometry(0.037, 0.003, 4, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.08, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.CircleGeometry(0.035, 20).rotateX(-Math.PI / 2), mat(COR.leite, { rugosidade: 0.3 }), [0, 0.072, 0]));
  g.userData.bico = [0, 0.08, 0.036];
  return g;
}

/** Small bowl (mouth at y 0.05) with content: pó (powder, bumpy) → pasta (glossy). */
export class Tigelinha {
  constructor() {
    const g = (this.g = grupo());
    const perfil = [[0, 0], [0.035, 0], [0.06, 0.025], [0.066, 0.05], [0.06, 0.05], [0.054, 0.027], [0.03, 0.006], [0, 0.006]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 26), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
    this.m = new THREE.MeshStandardMaterial({ color: COR.cacau, roughness: 1 });
    this.cont = malha(tremer(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0.12, 4), this.m, [0, 0.008, 0]);
    g.add(this.cont);
  }
  /** po 0..1 (amount of powder), pasta 0..1 (mixed) */
  aplicar(po, pasta) {
    const v = clamp(po);
    this.cont.visible = v > 0.02;
    this.cont.scale.set(0.045 * (0.5 + 0.5 * v), 0.008 + 0.018 * v * (1 - 0.35 * pasta), 0.045 * (0.5 + 0.5 * v));
    this.m.color.set(COR.cacau).lerp(C1.set(COR.pasta), clamp(pasta));
    this.m.roughness = lerp(1, 0.25, clamp(pasta));
  }
}

/** Plate with brigadeiro: mound that is runny (wide, low, glossy) → firm (taller); or "stone" (dull, dark, cracked). */
export class PratoBrig {
  constructor() {
    const g = (this.g = grupo());
    const perfil = [[0, 0], [0.08, 0], [0.1, 0.006], [0.125, 0.022], [0.12, 0.024], [0.09, 0.01], [0, 0.008]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 28), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
    this.m = new THREE.MeshStandardMaterial({ color: COR.brig, roughness: 0.2 });
    this.monte = malha(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.m, [0, 0.008, 0]);
    g.add(this.monte);
    this.rachas = grupo();
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.4; this.rachas.add(malha(new THREE.BoxGeometry(0.03, 0.002, 0.002), mat('#0d0805'), [Math.cos(a) * 0.03, 0.03, Math.sin(a) * 0.03], [0, -a, 0.2])); }
    g.add(this.rachas);
  }
  /** firme 0..1, pedra (bool) */
  aplicar(firme, pedra = false) {
    const k = clamp(firme);
    this.monte.scale.set(lerp(0.085, 0.06, k), lerp(0.012, 0.03, k), lerp(0.085, 0.06, k));
    this.m.color.set(pedra ? '#2a160b' : COR.brig);
    this.m.roughness = pedra ? 0.95 : lerp(0.12, 0.3, k);
    this.rachas.visible = pedra;
  }
  topo(firme) { return 0.008 + lerp(0.012, 0.03, clamp(firme)); }
}

/** Chocolate drips falling from a point (loop while vis > 0). */
export class Pingos {
  constructor(cena, n = 6, cor = COR.brig) {
    this.n = n;
    this.m = instanciado(BOLA, mat(cor, { rugosidade: 0.2 }), n);
    cena.add(this.m);
    // the "string" that hangs before the drop separates
    this.fio = malha(new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, -0.5, 0), mat(cor, { rugosidade: 0.2 }));
    this.fio.castShadow = false;
    cena.add(this.fio);
  }
  set(t, A, vis, queda = 0.22, tam = 0.006) {
    this.fio.visible = vis > 0.01;
    if (this.fio.visible) { this.fio.position.set(...A); const L = 0.015 + 0.012 * frac(t * 0.9); this.fio.scale.set(tam * 0.55 * vis, L, tam * 0.55 * vis); }
    for (let i = 0; i < this.n; i++) {
      if (vis < 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 0.9 + i / this.n);
      poe(this.m, i, A[0], A[1] - 0.02 - queda * f * f, A[2], tam * vis * (0.7 + 0.3 * (1 - f)), tam * vis * 1.3, tam * vis);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Bubble on the hot brigadeiro that grows and pops, throwing drops to the sides (away from -z, the cook). */
export class BolhaDoce {
  constructor(cena, n = 14) {
    this.n = n;
    this.bolha = malha(BOLA, new THREE.MeshStandardMaterial({ color: COR.brigClaro, roughness: 0.1 }));
    this.bolha.castShadow = false;
    this.gotas = instanciado(BOLA, mat(COR.brig, { rugosidade: 0.2 }), n);
    cena.add(this.bolha, this.gotas);
    this.p = Array.from({ length: n }, (_, i) => ({ a: -0.2 + (i / n) * (Math.PI + 0.4), v: 0.18 + 0.12 * Math.abs(ruido(i, 3)), up: 0.25 + 0.15 * Math.abs(ruido(i, 5)) }));
  }
  set(t, t0, A, mesa) {
    const u = t - t0;
    const cresce = clamp((u + 0.9) / 0.9);
    this.bolha.visible = u < 0 && cresce > 0;
    if (this.bolha.visible) { this.bolha.position.set(A[0], A[1] + 0.008 * cresce, A[2]); this.bolha.scale.set(0.02 * cresce, 0.014 * cresce, 0.02 * cresce); }
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (u < 0) { this.gotas.setMatrixAt(i, ZERO); continue; }
      const k = Math.min(u, 0.9);
      const dx = Math.cos(p.a), dz = Math.abs(Math.sin(p.a));
      let x = A[0] + dx * p.v * k, z = A[2] + dz * p.v * k * 0.8, y = A[1] + p.up * k - 1.6 * k * k;
      if (y < mesa) y = mesa + 0.002;
      poe(this.gotas, i, x, y, z, 0.0055, y <= mesa + 0.003 ? 0.002 : 0.0055, 0.0055);
    }
    this.gotas.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ the child (same doll, smaller, no hat)
const TROCA_CRIANCA = { '#fbfaf6': '#ffd23f', '#2f3542': '#3f8cff', '#1d1d22': '#e8402f', '#e8352b': '#3fbf5f', '#2b2b2b': '#ffffff' };
export class Crianca extends Cozinheira {
  constructor() {
    super();
    this.corpo.traverse((o) => {
      if (!o.isMesh || !o.material?.color) return;
      const hex = '#' + o.material.color.getHexString();
      if (hex === '#e8402f') { o.visible = false; return; }
      if (TROCA_CRIANCA[hex]) o.material = mat(TROCA_CRIANCA[hex], { rugosidade: 0.85, dupla: o.material.side === THREE.DoubleSide });
    });
    vestir(this, { bagunca: true });
    this.expressao('feliz');
  }
}

/** Vol. 04 cover with a white border and a soft shadow (always on top; pinned to the screen). */
export function capaApostila(tex) {
  const g = grupo();
  const L = 0.64, A = 0.908;
  const sombra = malha(new THREE.PlaneGeometry(L + 0.06, A + 0.06), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthTest: false, depthWrite: false }), [0.018, -0.022, -0.002]);
  const borda = malha(new THREE.PlaneGeometry(L + 0.04, A + 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, depthWrite: false, transparent: true }), [0, 0, -0.001]);
  const capa = malha(new THREE.PlaneGeometry(L, A), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthTest: false, depthWrite: false, transparent: true }));
  [sombra, borda, capa].forEach((m, i) => { m.renderOrder = 20 + i; m.castShadow = false; g.add(m); });
  g.userData.larg = L + 0.04;
  return g;
}
