// Ep. 47 (de onde vem o leite): peças dos cenários fora da cozinha. Tudo low-poly, função pura de t.
import { THREE, mat, malha, grupo, tremer, tubo, rng } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO, frac, qEuler } from './efeitos.js';

const C1 = new THREE.Color();
/** Plano com textura de canvas (face +z). */
export function cartaz(larg, alt, desenhar, px = 512, o = {}) {
  const ct = canvasTex(px, Math.round((px * alt) / larg), desenhar);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false, transparent: !!o.transparente, side: THREE.DoubleSide }));
  m.castShadow = false;
  m.userData.ct = ct;
  return m;
}
/** Fundo em gradiente (para scene.background). */
export function ceu(topo, baixo) {
  return canvasTex(8, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topo); g.addColorStop(1, baixo);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }).tex;
}

// ================================================================ caixinha de leite
function texCaixa(lado = true) {
  return canvasTex(256, 512, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2f7fe0'; x.fillRect(0, h * 0.55, w, h * 0.45);
    x.fillStyle = '#ffffff';
    x.beginPath(); x.moveTo(0, h * 0.62); x.quadraticCurveTo(w * 0.5, h * 0.5, w, h * 0.62); x.lineTo(w, h * 0.55); x.lineTo(0, h * 0.55); x.fill();
    if (lado) escreve(x, 'LEITE', w / 2, h * 0.32, 64, '#2f7fe0', null, 900, w * 0.9);
    escreve(x, 'INTEGRAL', w / 2, h * 0.78, 36, '#ffffff', null, 800, w * 0.9);
  }).tex;
}
/**
 * Caixinha (base no chão, largura L, altura A). Com `cortada`, falta a parede da frente (+z) e o interior
 * aparece cinza-claro. frente(k): a parede da frente desliza para o lugar (fecha).
 */
export class Caixa {
  constructor(L = 0.5, A = 1.0, o = {}) {
    this.g = grupo();
    this.L = L; this.A = A;
    const M = new THREE.MeshStandardMaterial({ map: texCaixa(), roughness: 0.55 });
    const DENTRO = mat('#e9eef2', { rugosidade: 0.7 });
    const parede = (w, h, pos, rotY) => {
      const p = grupo([], pos, [0, rotY, 0]);
      p.add(malha(new THREE.BoxGeometry(w, h, 0.012), [DENTRO, DENTRO, DENTRO, DENTRO, M, DENTRO], [0, 0, 0]));
      this.g.add(p);
      return p;
    };
    parede(L, A, [0, A / 2, -L / 2], Math.PI);
    parede(L, A, [-L / 2, A / 2, 0], -Math.PI / 2);
    parede(L, A, [L / 2, A / 2, 0], Math.PI / 2);
    this.g.add(malha(new THREE.BoxGeometry(L, 0.012, L), DENTRO, [0, 0.006, 0]));
    // topo em telhado com a aleta
    const tel = new THREE.Shape([new THREE.Vector2(-L / 2, 0), new THREE.Vector2(L / 2, 0), new THREE.Vector2(0, L * 0.38)]);
    const tri = new THREE.ExtrudeGeometry(tel, { depth: 0.012, bevelEnabled: false });
    this.g.add(malha(tri, mat('#ffffff', { rugosidade: 0.5 }), [0, A, -L / 2]));
    this.triFrente = malha(tri, mat('#ffffff', { rugosidade: 0.5 }), [0, A, L / 2 - 0.012]);
    this.g.add(this.triFrente);
    const incl = Math.atan2(L * 0.38, L / 2);
    for (const s of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(Math.hypot(L / 2, L * 0.38), 0.012, L), mat('#f4f4f4', { rugosidade: 0.5 }), [s * L / 4, A + L * 0.19, 0], [0, 0, -s * incl]));
    this.g.add(malha(new THREE.BoxGeometry(0.02, 0.06, L), mat('#ffffff'), [0, A + L * 0.4, 0]));
    // tampa de rosca e bico (para o "abriu?")
    this.tampa = malha(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 14), mat('#2f7fe0', { rugosidade: 0.4 }), [-L * 0.2, A + L * 0.22, L * 0.12], [0, 0, 0.66]);
    this.g.add(this.tampa);
    this.bico = this.tampa.position.clone();
    // parede da frente (para fechar ou para a caixinha inteira)
    this.frente = parede(L, A, [0, A / 2, L / 2], 0);
    this.frente.visible = !o.cortada;
    if (o.cortada) this.triFrente.visible = false;
  }
  /** k 0 aberta (a frente fica longe, à direita), 1 fechada. */
  fecha(k) {
    k = clamp(k);
    const L = this.L, A = this.A;
    this.frente.visible = k > 0.001;
    this.triFrente.visible = k > 0.98;
    this.frente.position.set(lerp(L * 1.6, 0, k), A / 2 + 0.2 * Math.sin(Math.PI * k), L / 2 + lerp(0.25, 0, k));
    this.frente.rotation.y = lerp(-0.9, 0, k);
  }
}

// ================================================================ pasto, cerca, árvore
export function chao(r, cor) { const m = malha(new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2), mat(cor, { rugosidade: 1 })); m.castShadow = false; return m; }
export function morro(r, cor, pos) { return malha(new THREE.SphereGeometry(r, 12, 8), mat(cor, { rugosidade: 1 }), pos, undefined, [1, 0.45, 1]); }
export function arvore(tam = 1, seed = 1) {
  const g = grupo([malha(new THREE.CylinderGeometry(0.07 * tam, 0.1 * tam, 0.8 * tam, 6), mat('#8a5a32'), [0, 0.4 * tam, 0])]);
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.55 * tam, 1), 0.08, seed), mat('#4fa83a', { rugosidade: 0.9 }), [0, 1.1 * tam, 0]));
  return g;
}
export function cerca(comp = 6, n = 7) {
  const M = mat('#a8743f', { rugosidade: 0.9 });
  const g = grupo();
  for (let i = 0; i < n; i++) g.add(malha(new THREE.BoxGeometry(0.08, 0.9, 0.08), M, [-comp / 2 + (comp * i) / (n - 1), 0.45, 0]));
  for (const y of [0.4, 0.75]) g.add(malha(new THREE.BoxGeometry(comp, 0.07, 0.04), M, [0, y, 0.04]));
  return g;
}
/** Tufos de capim instanciados num círculo. */
export function capinzal(n, r, seed = 1) {
  const m = instanciado(new THREE.ConeGeometry(0.03, 0.18, 3), mat('#3f9a2e', { rugosidade: 1 }), n);
  const rr = rng(seed);
  for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r; poe(m, i, Math.cos(a) * d, 0.08, Math.sin(a) * d, 1, 0.6 + rr() * 0.8, 1, qEuler(0, rr() * 3, (rr() - 0.5) * 0.4)); }
  m.instanceMatrix.needsUpdate = true;
  return m;
}
/** Cocho de madeira com silagem (amarelo-esverdeado) e ração (marrom). */
export function cocho() {
  const MAD = mat('#9a6a3a', { rugosidade: 0.9 });
  const g = grupo([malha(new THREE.BoxGeometry(1.1, 0.3, 0.4), MAD, [0, 0.35, 0])]);
  g.add(malha(new THREE.BoxGeometry(1.0, 0.04, 0.32), mat('#c7c25a', { rugosidade: 1 }), [-0.15, 0.5, 0]));
  const r = rng(4);
  const sil = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#d6cf6a', { rugosidade: 1 }), 60);
  for (let i = 0; i < 60; i++) poe(sil, i, -0.6 + r() * 0.8, 0.52 + r() * 0.04, (r() - 0.5) * 0.28, 0.02, 0.01, 0.02, qEuler(r(), r(), r()));
  sil.instanceMatrix.needsUpdate = true;
  const rac = instanciado(new THREE.CylinderGeometry(1, 1, 1.6, 6), mat('#7a4a28', { rugosidade: 0.8 }), 40);
  for (let i = 0; i < 40; i++) poe(rac, i, 0.25 + r() * 0.25, 0.53 + r() * 0.03, (r() - 0.5) * 0.25, 0.012, 0.012, 0.012, qEuler(r() * 3, r(), r()));
  rac.instanceMatrix.needsUpdate = true;
  for (const x of [-0.5, 0.5]) for (const z of [-0.15, 0.15]) g.add(malha(new THREE.BoxGeometry(0.06, 0.25, 0.06), MAD, [x, 0.12, z]));
  g.add(sil, rac);
  return g;
}
/** Bebedouro azul com água. */
export function bebedouro() {
  const g = grupo([malha(new THREE.BoxGeometry(1.2, 0.45, 0.5), mat('#3d8fd8', { rugosidade: 0.5 }), [0, 0.225, 0])]);
  g.add(malha(new THREE.BoxGeometry(1.1, 0.02, 0.42), mat('#9fdcff', { rugosidade: 0.1, opacidade: 0.85 }), [0, 0.43, 0]));
  return g;
}
/** Balde (lata) com conteúdo: cor da água ou do leite. */
export function balde(cor = '#bfe6ff', h = 0.32) {
  const g = grupo([malha(new THREE.CylinderGeometry(0.16, 0.13, h, 14, 1, true), mat('#c9d0d8', { metal: 0.5, rugosidade: 0.3, dupla: true }), [0, h / 2, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 14), mat('#a9b0b8'), [0, 0.005, 0]));
  g.add(malha(new THREE.CircleGeometry(0.15, 16).rotateX(-Math.PI / 2), mat(cor, { rugosidade: 0.3 }), [0, h * 0.85, 0]));
  g.add(malha(new THREE.TorusGeometry(0.16, 0.006, 4, 16, Math.PI), mat('#8a9098', { metal: 0.5 }), [0, h, 0], [0, 0, 0]));
  return g;
}
/** Copo de leite. */
export function copoLeite() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 14, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.4, dupla: true, depthWrite: false }), [0, 0.1, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.066, 0.058, 0.17, 14), mat('#fbfbf7', { rugosidade: 0.4 }), [0, 0.088, 0]));
  return g;
}

// ================================================================ ordenha e tanque
/** Ordenhadeira: coletor com 4 teteiras e mangueiras. teteiras[i] são grupos para posicionar no mundo. */
export class Ordenhadeira {
  constructor(cena) {
    const INOX = mat('#cfd6dd', { metal: 0.6, rugosidade: 0.25 });
    const PRETO = mat('#24262a', { rugosidade: 0.6 });
    this.coletor = grupo([malha(new THREE.SphereGeometry(0.06, 10, 8), mat('#e8eef3', { rugosidade: 0.2, opacidade: 0.7 }), [0, 0, 0], undefined, [1, 0.8, 1])]);
    this.coletor.add(malha(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 6), INOX, [0, -0.06, 0]));
    cena.add(this.coletor);
    this.teteiras = [];
    for (let i = 0; i < 4; i++) {
      const t = grupo([malha(new THREE.CylinderGeometry(0.03, 0.028, 0.12, 10), INOX, [0, -0.04, 0]), malha(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 8), PRETO, [0, 0.025, 0])]);
      cena.add(t);
      this.teteiras.push(t);
    }
    this.mang = [0, 1, 2, 3, 4].map(() => { const m = malha(new THREE.CylinderGeometry(1, 1, 1, 6), mat('#e9eef2', { rugosidade: 0.3, opacidade: 0.75 })); m.castShadow = false; cena.add(m); return m; });
  }
  liga(a, b, i, r = 0.008) {
    const m = this.mang[i];
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.scale.set(r, A.distanceTo(B), r);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  }
  get visible() { return this.coletor.visible; }
  set visible(v) { this.coletor.visible = v; for (const t of this.teteiras) t.visible = v; for (const m of this.mang) m.visible = v; }
}
/** Jarra medidora transparente com marca de 6,5 L; enche(k). */
export class Jarra {
  constructor() {
    this.g = grupo();
    const vidro = malha(new THREE.CylinderGeometry(0.12, 0.11, 0.42, 16, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.35, dupla: true, depthWrite: false }), [0, 0.21, 0]);
    vidro.renderOrder = 6; vidro.castShadow = false;
    this.g.add(vidro);
    this.g.add(malha(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 16), mat('#d9e4ea'), [0, 0.005, 0]));
    this.leite = malha(new THREE.CylinderGeometry(0.105, 0.1, 1, 16), mat('#fbfbf7', { rugosidade: 0.35 }), [0, 0, 0]);
    this.g.add(this.leite);
    this.marca = cartaz(0.16, 0.06, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e0261b'; x.fillRect(0, h * 0.45, w * 0.35, h * 0.12); escreve(x, '6,5 L', w * 0.68, h * 0.5, h * 0.62, '#e0261b', '#ffffff', 900); }, 256, { transparente: true });
    this.YM = 0.35;
    this.marca.position.set(0.06, this.YM, 0.125);
    this.g.add(this.marca);
  }
  enche(k) {
    const h = Math.max(0.002, this.YM * clamp(k));
    this.leite.scale.y = h;
    this.leite.position.y = 0.01 + h / 2;
  }
}
/** Tanque de resfriamento de inox com visor digital (graus). */
export class Tanque {
  constructor() {
    const INOX = mat('#d7dde3', { metal: 0.55, rugosidade: 0.22 });
    this.g = grupo([malha(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 22), INOX, [0, 0.85, 0], [0, 0, Math.PI / 2])]);
    for (const s of [-1, 1]) this.g.add(malha(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), INOX, [s * 0.75, 0.85, 0], [0, 0, -s * Math.PI / 2], [0.25, 1, 1]));
    for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) this.g.add(malha(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), INOX, [x, 0.2, z]));
    this.g.add(malha(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 14), INOX, [0, 1.36, 0]));
    this.visor = cartaz(0.3, 0.16, () => {}, 256);
    this.visor.position.set(0.0, 0.85, 0.505);
    this.g.add(malha(new THREE.BoxGeometry(0.34, 0.2, 0.03), mat('#2b2f36'), [0, 0.85, 0.49]));
    this.g.add(this.visor);
    this.atual = null;
    this.set(35);
  }
  set(graus) {
    const v = Math.round(graus);
    if (v === this.atual) return;
    this.atual = v;
    this.visor.userData.ct.redesenhar((x, w, h) => { x.fillStyle = '#122a1a'; x.fillRect(0, 0, w, h); escreve(x, `${v} °C`, w / 2, h / 2 + 4, h * 0.62, v <= 4 ? '#7fe3ff' : '#9dff9d', null, 900); });
  }
}
/** Tubo transparente horizontal (em x) com pulsos de leite andando. */
export class TuboLeite {
  constructor(cena, comp = 2.4, n = 16) {
    this.g = grupo();
    const v = malha(new THREE.CylinderGeometry(0.06, 0.06, comp, 14, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }), [0, 0, 0], [0, 0, Math.PI / 2]);
    v.renderOrder = 6; v.castShadow = false;
    this.g.add(v);
    this.comp = comp; this.n = n;
    this.p = instanciado(new THREE.CapsuleGeometry(1, 2, 3, 8), mat('#fbfbf7', { rugosidade: 0.3 }), n);
    this.g.add(this.p);
    cena.add(this.g);
  }
  set(t, k) {
    for (let i = 0; i < this.n; i++) {
      if (k <= 0.01) { this.p.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 0.6 + i / this.n);
      poe(this.p, i, -this.comp / 2 + f * this.comp, -0.015, 0, 0.04 * k, 0.05, 0.04 * k, qEuler(0, 0, Math.PI / 2));
    }
    this.p.instanceMatrix.needsUpdate = true;
  }
}
/** Relógio de parede (face +z): hora(h 0..12). */
export class Relogio {
  constructor(r = 0.3) {
    this.g = grupo([malha(new THREE.CylinderGeometry(r, r, 0.05, 28), mat('#e8402f', { rugosidade: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0])]);
    const f = cartaz(r * 1.8, r * 1.8, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.fill();
      for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; escreve(x, String(i), w / 2 + Math.sin(a) * w * 0.39, h / 2 - Math.cos(a) * h * 0.39 + 4, w * 0.11, '#1b1b1b', null, 800); }
    }, 512, { transparente: true });
    f.position.z = 0.027;
    this.g.add(f);
    this.pont = [0.55, 0.8].map((c, i) => { const p = grupo([malha(new THREE.BoxGeometry(0.025, r * c, 0.01), mat('#1b1b1b'), [0, (r * c) / 2, 0])], [0, 0, 0.035 + i * 0.006]); this.g.add(p); return p; });
    this.g.add(malha(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), mat('#1b1b1b'), [0, 0, 0.045], [Math.PI / 2, 0, 0]));
  }
  hora(h) { this.pont[0].rotation.z = -(h / 12) * Math.PI * 2; this.pont[1].rotation.z = -h * Math.PI * 2; }
}

// ================================================================ caminhão-tanque, estrada, porteira
export function caminhao() {
  const g = grupo();
  const VERM = mat('#e8402f', { rugosidade: 0.5 });
  const INOX = mat('#d7dde3', { metal: 0.55, rugosidade: 0.22 });
  const PRETO = mat('#24262a', { rugosidade: 0.7 });
  g.add(malha(new THREE.BoxGeometry(1.0, 0.18, 4.6), PRETO, [0, 0.55, -0.4]));
  g.add(malha(new THREE.BoxGeometry(1.05, 1.0, 1.0), VERM, [0, 1.1, 1.45]));
  g.add(malha(new THREE.BoxGeometry(0.95, 0.4, 0.05), mat('#9fd8f5', { rugosidade: 0.1 }), [0, 1.35, 1.96]));
  g.add(malha(new THREE.CylinderGeometry(0.62, 0.62, 3.2, 20), INOX, [0, 1.25, -0.95], [Math.PI / 2, 0, 0]));
  for (const z of [1.4, -0.3, -2.0]) for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 12), PRETO, [s * 0.5, 0.25, z], [0, 0, Math.PI / 2]));
  g.add(cartazLeite());
  return g;
}
function cartazLeite() {
  const c = cartaz(1.6, 0.4, (x, w, h) => { x.fillStyle = '#2f7fe0'; x.fillRect(0, 0, w, h); escreve(x, 'LEITE', w / 2, h / 2 + 4, h * 0.7, '#ffffff', null, 900); }, 512);
  c.position.set(0.625, 1.25, -0.95);
  c.rotation.y = Math.PI / 2;
  return c;
}
export function porteira() {
  const M = mat('#a8743f', { rugosidade: 0.9 });
  const g = grupo();
  for (const x of [-1.6, 1.6]) g.add(malha(new THREE.BoxGeometry(0.16, 1.5, 0.16), M, [x, 0.75, 0]));
  for (const y of [0.45, 0.8, 1.15]) g.add(malha(new THREE.BoxGeometry(1.5, 0.08, 0.05), M, [-0.8, y, 0], [0, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(1.7, 0.08, 0.05), M, [-0.8, 0.8, 0.01], [0, 0, 0.42]));
  return g;
}

// ================================================================ laticínio e laboratório
export function fachada() {
  const g = grupo([malha(new THREE.BoxGeometry(8, 3.4, 4), mat('#f6f7f8', { rugosidade: 0.6 }), [0, 1.7, -2])]);
  g.add(malha(new THREE.BoxGeometry(8.05, 0.35, 4.05), mat('#2f7fe0'), [0, 3.0, -2]));
  const placa = cartaz(3.2, 0.7, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f7fe0'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); escreve(x, 'LATICÍNIO', w / 2, h / 2 + 4, h * 0.6, '#2f7fe0', null, 900); }, 1024);
  placa.position.set(0, 2.45, 0.02);
  g.add(placa);
  g.add(malha(new THREE.BoxGeometry(1.2, 2.0, 0.05), mat('#9fb6c6', { rugosidade: 0.3 }), [0, 1.0, 0.01]));
  for (const x of [-2.8, 2.8]) g.add(malha(new THREE.BoxGeometry(1.4, 0.9, 0.04), mat('#bfe3f2', { rugosidade: 0.1 }), [x, 1.6, 0.01]));
  return g;
}
/** Sala (chão + parede do fundo + parede da esquerda), centro do chão na origem, aberta para +z. */
export function sala(larg = 5, prof = 4, cor = '#eef3f6', chaoCor = '#cfd8de') {
  const g = grupo([malha(new THREE.BoxGeometry(larg, 0.04, prof), mat(chaoCor, { rugosidade: 0.7 }), [0, -0.02, 0])]);
  g.add(malha(new THREE.BoxGeometry(larg, 3, 0.08), mat(cor, { rugosidade: 0.8 }), [0, 1.5, -prof / 2]));
  g.add(malha(new THREE.BoxGeometry(0.08, 3, prof), mat(cor, { rugosidade: 0.8 }), [-larg / 2, 1.5, 0]));
  return g;
}
export function bancada(larg = 2.2) {
  return grupo([malha(new THREE.BoxGeometry(larg, 0.06, 0.7), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.9, 0]), malha(new THREE.BoxGeometry(larg - 0.05, 0.85, 0.62), mat('#d9e1e7', { rugosidade: 0.6 }), [0, 0.43, 0])]);
}
/** Tubo de ensaio (base na origem) com leite; cor(c). */
export class TuboEnsaio {
  constructor() {
    this.g = grupo();
    const v = malha(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.35, dupla: true, depthWrite: false }), [0, 0.08, 0]);
    v.castShadow = false; v.renderOrder = 6;
    this.g.add(v);
    this.mL = new THREE.MeshStandardMaterial({ color: '#fbfbf7', roughness: 0.4, flatShading: true });
    this.g.add(malha(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 10), this.mL, [0, 0.05, 0]));
    this.g.add(malha(new THREE.SphereGeometry(0.016, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), this.mL, [0, 0.005, 0]));
  }
  cor(c) { this.mL.color.set(c); }
}
export function suporteTubos(n = 8) {
  const g = grupo([malha(new THREE.BoxGeometry(0.06 * n + 0.06, 0.03, 0.08), mat('#2f7fe0'), [0, 0.06, 0])]);
  const tubos = [];
  for (let i = 0; i < n; i++) { const t = new TuboEnsaio(); t.g.position.set(-0.03 * n + 0.03 + i * 0.06, 0.0, 0); g.add(t.g); tubos.push(t); }
  return { g, tubos };
}
export function tiraTeste() {
  return cartaz(0.12, 0.36, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e6e6e6'; x.fillRect(w * 0.1, h * 0.05, w * 0.8, h * 0.3);
    x.fillStyle = '#c0306a'; x.fillRect(w * 0.15, h * 0.12, w * 0.7, h * 0.03); x.fillRect(w * 0.15, h * 0.22, w * 0.7, h * 0.03);
    escreve(x, 'ANTIBIÓTICO', w / 2, h * 0.52, w * 0.13, '#1b1b1b', null, 800, w * 0.92);
    x.fillStyle = '#2fbf4f'; x.fillRect(w * 0.06, h * 0.62, w * 0.88, h * 0.16);
    escreve(x, 'NEGATIVO', w / 2, h * 0.7 + 2, w * 0.15, '#ffffff', null, 900, w * 0.86);
  }, 256);
}
/** Garrafa de vidro com leite; comNata = camada amarelada no topo. */
export function garrafa(comNata) {
  const perfil = [[0, 0], [0.07, 0], [0.075, 0.02], [0.075, 0.2], [0.04, 0.26], [0.03, 0.32], [0.033, 0.33], [0.03, 0.34], [0, 0.34]];
  const g = grupo();
  const v = malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }));
  v.castShadow = false; v.renderOrder = 6;
  g.add(v);
  g.add(malha(new THREE.CylinderGeometry(0.068, 0.068, comNata ? 0.15 : 0.19, 16), mat('#fbfbf7', { rugosidade: 0.4 }), [0, comNata ? 0.085 : 0.105, 0]));
  if (comNata) g.add(malha(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 16), mat('#f3e2a6', { rugosidade: 0.4 }), [0, 0.18, 0]));
  return g;
}
/** Trocador de calor de placas com faixas de leite passando entre as placas. */
export class Trocador {
  constructor(cena) {
    const INOX = mat('#d7dde3', { metal: 0.55, rugosidade: 0.22 });
    this.g = grupo();
    for (let i = 0; i < 9; i++) this.g.add(malha(new THREE.BoxGeometry(0.03, 0.9, 0.55), INOX, [-0.4 + i * 0.1, 0.75, 0]));
    for (const x of [-0.5, 0.5]) this.g.add(malha(new THREE.BoxGeometry(0.06, 1.2, 0.65), mat('#2f7fe0', { rugosidade: 0.5 }), [x, 0.7, 0]));
    this.n = 32;
    this.fx = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#fbfbf7', { rugosidade: 0.3 }), this.n);
    this.g.add(this.fx);
    this.mQ = mat('#ff7a2f', { emissivo: '#ff5a1f', brilho: 0.0 });
    this.calor = malha(new THREE.BoxGeometry(0.85, 0.92, 0.5), new THREE.MeshBasicMaterial({ color: '#ff7a2f', transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), [0, 0.75, 0]);
    this.g.add(this.calor);
    cena.add(this.g);
  }
  set(t, quente) {
    for (let i = 0; i < this.n; i++) {
      const col = i % 8, f = frac(t * 0.7 + Math.floor(i / 8) * 0.25 + col * 0.13);
      poe(this.fx, i, -0.35 + col * 0.1, 0.3 + f * 0.9, 0, 0.05, 0.12, 0.4);
    }
    this.fx.instanceMatrix.needsUpdate = true;
    this.calor.material.opacity = 0.28 * clamp(quente);
  }
}
/** Saquinho de leite (almofada). */
export function saquinho() {
  const g = grupo([malha(new THREE.SphereGeometry(0.16, 14, 10), mat('#fbfbfb', { rugosidade: 0.4 }), [0, 0.06, 0], undefined, [1, 0.38, 0.62])]);
  const r = cartaz(0.18, 0.07, (x, w, h) => { x.fillStyle = '#2f7fe0'; x.fillRect(0, 0, w, h); escreve(x, 'LEITE', w / 2, h / 2 + 3, h * 0.7, '#ffffff', null, 900); }, 256);
  r.rotation.x = -Math.PI / 2; r.position.set(0, 0.122, 0.0);
  g.add(r);
  return g;
}
/** Geladeira aberta (porta para a direita), prateleiras; interior em y 0.2..1.6. */
export function geladeiraAberta() {
  const BR = mat('#f4f6f8', { rugosidade: 0.4 });
  const g = grupo([malha(new THREE.BoxGeometry(0.8, 1.8, 0.05), BR, [0, 0.9, -0.33])]);
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.05, 1.8, 0.7), BR, [s * 0.4, 0.9, 0]));
  g.add(malha(new THREE.BoxGeometry(0.8, 0.05, 0.7), BR, [0, 1.8, 0]), malha(new THREE.BoxGeometry(0.8, 0.05, 0.7), BR, [0, 0.02, 0]));
  for (const y of [0.6, 1.05, 1.45]) g.add(malha(new THREE.BoxGeometry(0.74, 0.015, 0.62), mat('#cfe9f6', { rugosidade: 0.1, opacidade: 0.7 }), [0, y, 0]));
  g.add(malha(new THREE.BoxGeometry(0.7, 1.7, 0.02), mat('#e9f6ff', { rugosidade: 0.5, emissivo: '#bfe6ff', brilho: 0.25 }), [0, 0.9, -0.3]));
  return g;
}
/** Cartão de calendário curto (poucos dias): três dias marcados, sem número. */
export function calendarioCurto() {
  return cartaz(0.3, 0.3, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8402f'; x.fillRect(0, 0, w, h * 0.22);
    escreve(x, 'POUCOS DIAS', w / 2, h * 0.11 + 3, h * 0.11, '#ffffff', null, 900, w * 0.9);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
      x.fillStyle = j === 0 && i < 4 ? '#ffd23f' : '#eceff2';
      x.fillRect(w * 0.06 + i * w * 0.128, h * 0.3 + j * h * 0.22, w * 0.11, h * 0.18);
    }
  }, 512);
}
/** Tubulação incandescente (calor do UHT). brilho(k). */
export class TuboQuente {
  constructor() {
    this.m = new THREE.MeshBasicMaterial({ color: '#d7dde3', toneMapped: false });
    this.g = grupo();
    const curva = [[-1.2, 1.0, 0], [-0.5, 1.0, 0], [-0.3, 1.2, 0], [0.3, 1.2, 0], [0.5, 1.0, 0], [1.2, 1.0, 0]];
    this.g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva.map((p) => new THREE.Vector3(...p))), 40, 0.09, 10), this.m));
    this.g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva.map((p) => new THREE.Vector3(p[0], p[1] - 0.45, 0.1))), 40, 0.09, 10), this.m));
  }
  brilho(k) { this.m.color.copy(C1.set('#d7dde3')).lerp(new THREE.Color('#ff6a1f'), clamp(k)); }
}
/** Esteira com caixinhas andando (para a sala de envase). */
export class Esteira {
  constructor(cena, n = 8) {
    this.g = grupo([malha(new THREE.BoxGeometry(3.2, 0.08, 0.5), mat('#2b2f36', { rugosidade: 0.6 }), [0, 0.8, 0])]);
    for (const x of [-1.4, 1.4]) this.g.add(malha(new THREE.BoxGeometry(0.08, 0.8, 0.4), mat('#9aa2ab'), [x, 0.4, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.8, 1.2, 0.8), mat('#d7dde3', { metal: 0.4, rugosidade: 0.3 }), [-1.2, 1.3, 0]));
    this.n = n;
    this.cx = [];
    for (let i = 0; i < n; i++) { const c = new Caixa(0.14, 0.26); c.frente.visible = true; c.triFrente.visible = true; this.g.add(c.g); this.cx.push(c); }
    cena.add(this.g);
  }
  set(t) {
    for (let i = 0; i < this.n; i++) {
      const f = frac(t * 0.18 + i / this.n);
      this.cx[i].g.position.set(-0.8 + f * 2.3, 0.84, 0);
      this.cx[i].g.visible = f < 0.97;
    }
  }
}
/** Prateleira de despensa. */
export function prateleira() {
  const MAD = mat('#c8904f', { rugosidade: 0.8 });
  const g = grupo();
  for (const y of [0.6, 1.2]) g.add(malha(new THREE.BoxGeometry(1.6, 0.05, 0.4), MAD, [0, y, 0]));
  for (const x of [-0.78, 0.78]) g.add(malha(new THREE.BoxGeometry(0.05, 1.6, 0.4), MAD, [x, 0.8, 0]));
  g.add(malha(new THREE.BoxGeometry(1.6, 1.6, 0.03), mat('#e8d2b0'), [0, 0.8, -0.2]));
  return g;
}
/** Bloco de calendário que vira folhas (meses). folha(k) = quantas folhas já viraram (0..n). */
export class Folhinha {
  constructor(meses = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN']) {
    this.g = grupo([malha(new THREE.BoxGeometry(0.34, 0.4, 0.04), mat('#e8402f'), [0, 0.2, -0.02])]);
    this.f = meses.map((m, i) => {
      const p = grupo([], [0, 0.4, 0.002 + (meses.length - i) * 0.002]);
      const c = cartaz(0.3, 0.34, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); escreve(x, m, w / 2, h * 0.45, h * 0.32, '#1b1b1b', null, 900); }, 256);
      c.position.y = -0.18;
      p.add(c);
      this.g.add(p);
      return p;
    });
  }
  folha(k) { this.f.forEach((p, i) => { const u = clamp(k - i); p.rotation.x = -Math.PI * 0.95 * u; p.visible = u < 0.98; }); }
}
/** Carimbo: cabo e base (base embaixo, na origem). */
export function carimbo() {
  return grupo([
    malha(new THREE.BoxGeometry(0.2, 0.05, 0.12), mat('#8a5a32'), [0, 0.035, 0]),
    malha(new THREE.BoxGeometry(0.2, 0.012, 0.12), mat('#c0201b'), [0, 0.006, 0]),
    malha(new THREE.CylinderGeometry(0.02, 0.025, 0.12, 8), mat('#8a5a32'), [0, 0.12, 0]),
    malha(new THREE.SphereGeometry(0.04, 8, 6), mat('#8a5a32'), [0, 0.2, 0]),
  ]);
}
export function marcaProibido() {
  const c = cartaz(0.28, 0.12, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#d0201b'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16);
    escreve(x, 'PROIBIDO', w / 2, h * 0.36, h * 0.3, '#d0201b', null, 900, w * 0.9);
    escreve(x, 'VENDER', w / 2, h * 0.7, h * 0.3, '#d0201b', null, 900, w * 0.9);
  }, 512, { transparente: true });
  return c;
}
/** Página de lei antiga (trecho do Decreto-Lei 923, de 1969), com o ano em destaque. */
export function paginaLei() {
  return cartaz(0.9, 1.2, (x, w, h) => {
    x.fillStyle = '#f3e7c9'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#b9a47a'; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28);
    escreve(x, 'DECRETO-LEI Nº 923', w / 2, h * 0.12, h * 0.05, '#3a2e1a', null, 900, w * 0.86);
    x.fillStyle = '#ffd23f'; x.fillRect(w * 0.22, h * 0.17, w * 0.56, h * 0.08);
    escreve(x, 'OUTUBRO DE 1969', w / 2, h * 0.21 + 3, h * 0.045, '#1b1b1b', null, 900, w * 0.86);
    const linhas = ['"Fica proibida a venda', 'de leite cru, para', 'consumo direto da', 'população, em todo o', 'território nacional"'];
    linhas.forEach((l, i) => escreve(x, l, w / 2, h * (0.36 + i * 0.075), h * 0.042, '#3a2e1a', null, 700, w * 0.88));
    for (let i = 0; i < 8; i++) { x.fillStyle = '#cdbb92'; x.fillRect(w * 0.12, h * (0.76 + i * 0.025), w * (0.5 + 0.26 * ((i * 37) % 10) / 10), h * 0.008); }
  }, 768);
}
/** Prancheta (para segurar). */
export function prancheta() {
  const g = grupo([malha(new THREE.BoxGeometry(0.22, 0.3, 0.012), mat('#a8743f'))]);
  g.add(malha(new THREE.BoxGeometry(0.19, 0.25, 0.004), mat('#ffffff'), [0, -0.01, 0.008]));
  g.add(malha(new THREE.BoxGeometry(0.08, 0.03, 0.02), mat('#9aa2ab', { metal: 0.5 }), [0, 0.15, 0.01]));
  return g;
}
/** Termômetro de espeto (para segurar), mostra "72 °C". */
export function termometroMao() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.004, 0.003, 0.2, 6), mat('#cfd6dd', { metal: 0.6 }), [0, -0.12, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.1, 0.13, 0.03), mat('#ff5a4a'), [0, 0.03, 0]));
  const v = cartaz(0.08, 0.05, (x, w, h) => { x.fillStyle = '#eef3f5'; x.fillRect(0, 0, w, h); escreve(x, '72 °C', w / 2, h / 2 + 3, h * 0.55, '#1b1b1b', null, 900); }, 256);
  v.position.set(0, 0.04, 0.0165);
  g.add(v);
  return g;
}

// ================================================================ macros
/** Bactérias em bastão (cápsulas) instanciadas, com cor por instância. */
export class Bacterias {
  constructor(cena, n, cores, tam = 0.26) {
    this.n = n;
    this.m = instanciado(new THREE.CapsuleGeometry(0.3, 1, 4, 8), mat('#ffffff', { rugosidade: 0.5 }), n);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) { c.set(cores[i % cores.length]); this.m.setColorAt(i, c); }
    this.tam = tam;
    cena.add(this.m);
  }
  /** centro, raio da nuvem, vel (agitação), vis por instância f(i) 0..1. */
  set(t, centro, raio, vel, vis = () => 1) {
    for (let i = 0; i < this.n; i++) {
      const v = vis(i);
      if (v <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = ruido(i, 1) * Math.PI, b = ruido(i, 2) * Math.PI, d = raio * Math.cbrt(Math.abs(ruido(i, 3)));
      const ph = t * vel;
      const x = centro[0] + Math.cos(a) * Math.cos(b) * d + 0.25 * Math.sin(ph + i) * Math.min(1, vel);
      const y = centro[1] + Math.sin(b) * d * 0.8 + 0.2 * Math.cos(ph * 0.8 + i * 1.3) * Math.min(1, vel);
      const z = centro[2] + Math.sin(a) * Math.cos(b) * d * 0.5;
      const s = this.tam * v;
      poe(this.m, i, x, y, z, s, s, s, qEuler(ph * 0.5 + i, i * 0.7, ph * 0.3 + i * 2));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
/** Sala de macro: esfera por dentro, de uma cor. */
export function salaMacro(cor, r = 7) {
  const m = malha(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide, toneMapped: false }));
  m.castShadow = false; m.receiveShadow = false;
  return m;
}
