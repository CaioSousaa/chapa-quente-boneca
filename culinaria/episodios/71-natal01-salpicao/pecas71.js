// Ep. 71 (Natal 1/20, salpicão de frango): peças novas. Gorro de Papai Noel por cima do chapéu de chef, mãos abertas
// (palma e dedos, só no gesto da série), pisca-pisca colorido, coberturas instanciadas sobre um monte (frango desfiado,
// cenoura ralada, milho, cheiro-verde, batata palha crocante ou murcha boiando), colher de servir com fios murchos
// pendurados, pote de maionese (com rosto e auréola), ralador plano, cenoura, lata de milho aberta, meia cebola,
// ampulheta, termômetro de desenho, vinheta vermelha do "errado" e as placas da série. Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer, deformar, tubo } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
export const COR = {
  creme: '#f6ebc4', caldo: '#ddcf98', frango: '#f3e2c4', frangoCorpo: '#d6bb8c', cenoura: '#f07a2a', milho: '#ffc61f',
  verde: '#3a9a35', palha: '#eaa520', palhaMole: '#7e5a26', maionese: '#f8f0cf', cremeLeite: '#fffbf2', pimenta: '#2a211c',
};

// ================================================================ figurino
/** Gorro de Papai Noel que vai por cima do toque (filho do grupo do chapéu: segue a inclinação). */
export function gorroNoel() {
  const g = grupo();
  const geo = deformar(new THREE.CylinderGeometry(1, 1, 1, 20, 16, true), (x, y, z) => {
    const u = y + 0.5;
    const r = 0.86 * Math.pow(1 - u, 0.85) + 0.05;
    const cx = 0.7 * u * u, cy = 1.45 * u - 0.78 * u * u * u;
    return [x * r + cx, cy, z * r];
  });
  g.add(malha(geo, mat('#d81f26', { rugosidade: 0.75, dupla: true }), [0, 0.3, 0]));
  g.add(malha(new THREE.CircleGeometry(0.05, 10).rotateX(-Math.PI / 2), mat('#d81f26'), [0.7, 0.3 + 0.67, 0]));
  g.add(malha(tremer(new THREE.TorusGeometry(0.8, 0.12, 8, 28), 0.025, 3), mat('#ffffff', { rugosidade: 0.95 }), [0, 0.3, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.16, 1), 0.035, 5), mat('#ffffff', { rugosidade: 0.95 }), [0.72, 0.3 + 0.62, 0]));
  return g;
}
/** Veste o gorro na Cozinheira (por cima do chapéu de chef, que fica). Devolve o grupo (visible liga/desliga). */
export function vestirGorro(chef) {
  const chapeu = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  const gorro = gorroNoel();
  (chapeu ?? chef.cab.g).add(gorro);
  return gorro;
}

/** Mão aberta (palma para +z, dedos para +y), no tamanho da mão-bola. lado +1: mão do lado +x (polegar para -x). */
export function maoAberta(lado = 1) {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(tremer(new THREE.IcosahedronGeometry(1, 1), 0.05, 7), PELE, [0, 0, 0], undefined, [0.05, 0.054, 0.026]));
  const dedos = [[-0.03, 0.044, -0.16], [-0.01, 0.05, -0.05], [0.011, 0.049, 0.05], [0.03, 0.04, 0.16]];
  for (const [x, L, rz] of dedos) {
    const d = malha(new THREE.CapsuleGeometry(0.011, L, 3, 6), PELE, [0, 0, 0], [0, 0, rz * lado]);
    d.position.set(x * lado + Math.sin(-rz * lado) * L * 0.5, 0.038 + Math.cos(rz) * L * 0.5, 0);
    g.add(d);
  }
  g.add(malha(new THREE.CapsuleGeometry(0.012, 0.03, 3, 6), PELE, [-0.052 * lado, -0.004, 0.006], [0, 0, 0.95 * lado]));
  return g;
}

/** Mão apontando: punho + indicador ao longo de +z (gire o grupo para +z seguir o antebraço). */
export function maoAponta() {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(tremer(new THREE.IcosahedronGeometry(1, 1), 0.05, 9), PELE, [0, 0, 0], undefined, [0.046, 0.042, 0.05]));
  g.add(malha(new THREE.CapsuleGeometry(0.0125, 0.06, 3, 6), PELE, [0.008, 0.012, 0.06], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.CapsuleGeometry(0.012, 0.022, 3, 6), PELE, [-0.03, 0.02, 0.022], [Math.PI / 2 - 0.5, 0.6, 0]));
  return g;
}

// ================================================================ pisca-pisca
const GEO_LAMP = (() => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(0.72, 1.15, 0.72); return g; })();
/** Fio com lâmpadas coloridas. trechos: [[A, B, flecha], ...]; n lâmpadas por trecho. set(t, k, vel). */
export class PiscaPisca {
  constructor(cena, trechos, n = 7, o = {}) {
    this.g = grupo();
    const pts = [];
    for (const [A, B, sag] of trechos) {
      const curva = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; curva.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) - sag * Math.sin(Math.PI * u), lerp(A[2], B[2], u)]); }
      const f = malha(tubo(curva, 0.0035, 28, 4), mat('#1e4a26', { rugosidade: 0.8 }));
      f.castShadow = false;
      this.g.add(f);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; pts.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) - sag * Math.sin(Math.PI * u) - 0.022, lerp(A[2], B[2], u) + 0.006]); }
    }
    this.n = pts.length; this.pts = pts;
    const tam = o.tam ?? 0.016;
    this.tam = tam;
    this.m = new THREE.InstancedMesh(GEO_LAMP, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), this.n);
    this.halo = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }), this.n);
    this.soq = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), mat('#1e4a26'), this.n);
    for (const m of [this.m, this.halo, this.soq]) { m.frustumCulled = false; m.castShadow = false; this.g.add(m); }
    this.halo.renderOrder = 3;
    this.cores = ['#ff2e2e', '#2fe05a', '#ffd23f', '#3f8cff', '#ff5fd2'].map((c) => new THREE.Color(c));
    pts.forEach((p, i) => {
      poe(this.m, i, p[0], p[1], p[2], tam);
      poe(this.soq, i, p[0], p[1] + tam * 1.05, p[2], tam * 0.45, tam * 0.7, tam * 0.45);
      this.m.setColorAt(i, this.cores[i % 5]);
      this.halo.setColorAt(i, this.cores[i % 5]);
    });
    this.m.instanceMatrix.needsUpdate = true; this.soq.instanceMatrix.needsUpdate = true;
    cena.add(this.g);
  }
  /** k: brilho geral (0..1+); vel: velocidade da corrida de luz. */
  set(t, k = 1, vel = 1) {
    for (let i = 0; i < this.n; i++) {
      const fase = (t * 1.1 * vel - i / 5) % 1;
      const aceso = ((fase + 1) % 1) < 0.55 ? 1 : 0.35;
      const b = clamp(0.3 + 0.7 * aceso * k, 0, 1.4);
      C1.copy(this.cores[i % 5]).multiplyScalar(b);
      this.m.setColorAt(i, C1);
      this.halo.setColorAt(i, this.cores[i % 5]);
      const p = this.pts[i];
      poe(this.halo, i, p[0], p[1], p[2], this.tam * 2.6 * aceso * Math.min(1, k));
    }
    this.m.instanceColor.needsUpdate = true; this.halo.instanceColor.needsUpdate = true; this.halo.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ coberturas sobre um monte (instanciadas)
const GEO_GRAO = (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(1, 0.78, 0.85); return g; })();
const GEO_CUBO = new THREE.BoxGeometry(1, 1, 1);
const GEO_PALITO = new THREE.BoxGeometry(1, 1, 1);
const GEO_MOLE = deformar(new THREE.BoxGeometry(1, 1, 1, 10, 1, 1), (x, y, z) => [x, y + 0.9 * (x * x * 4 - 1) * 0.5 + 0.25 * Math.sin(x * 9), z + 0.6 * Math.sin(x * 5)]);
const GEO_FIAPO = deformar(new THREE.BoxGeometry(1, 1, 1, 8, 1, 2), (x, y, z) => [x, y * (1 - 0.5 * Math.abs(x)) + 0.35 * Math.sin(x * 6), z * (1 - 0.6 * x * x * 4) + 0.5 * Math.sin(x * 4)]);
const FORMAS = { grao: GEO_GRAO, cubo: GEO_CUBO, palito: GEO_PALITO, mole: GEO_MOLE, fiapo: GEO_FIAPO };
/**
 * n peças sobre um monte elíptico (centro, rx, rz, altura h). forma: grao | cubo | palito | mole | fiapo.
 * set({ centro, rx, rz, h, tam, comp, nv, queda(i), hq, mix, setor:[a0, w], mexe, afunda, cor, deitado, boia, t, dmax })
 */
export class Cobertura {
  constructor(cena, n, forma, cor, o = {}) {
    this.n = n; this.forma = forma; this.cor = cor;
    this.mt = new THREE.MeshStandardMaterial({ color: cor, roughness: o.rugosidade ?? 0.55, flatShading: !o.liso, emissive: o.emissivo ?? '#000000', emissiveIntensity: o.brilhoE ?? 0 });
    this.m = instanciado(FORMAS[forma], this.mt, n, !!o.sombra);
    cena.add(this.m);
    if (o.cores) { const cc = new THREE.Color(); for (let i = 0; i < n; i++) { cc.set(o.cores[i % o.cores.length]); this.m.setColorAt(i, cc); } this.m.instanceColor.needsUpdate = true; }
    const r = rng(n * 13 + cor.length * 7 + forma.length * 3 + (o.semente ?? 0));
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.283, d: Math.sqrt(r()), s: 0.7 + 0.6 * r(), rx: (r() - 0.5) * 2, ry: r() * 6.283, rz: (r() - 0.5) * 2, h: r(), L: 0.7 + 0.6 * r() }));
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  set(o) {
    const { centro, rx = 0.15, rz = 0.1, h = 0.03, tam = 0.006, comp = 4, nv = this.n, hq = 0.2, mix = 1, mexe = 0, afunda = 0, deitado = 0, dmax = 0.92 } = o;
    if (o.cor) this.mt.color.set(o.cor); else this.mt.color.set(this.cor);
    if (o.brilho !== undefined) this.mt.roughness = lerp(0.85, 0.15, clamp(o.brilho));
    const [s0, sw] = o.setor ?? [0, 6.283];
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const k = o.queda ? clamp(o.queda(i)) : 1;
      if (i >= nv || k <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      const aS = s0 + (p.a / 6.283 - 0.5) * sw;
      const a = lerp(aS, p.a, clamp(mix)) + mexe * (0.5 + 0.6 * p.h);
      const d = o.anel ? lerp(o.anel[0], o.anel[1], p.d) : p.d * dmax;
      const x = centro[0] + Math.cos(a) * d * rx, z = centro[2] + Math.sin(a) * d * rz;
      const sup = o.anel ? 0 : h * Math.sqrt(Math.max(0, 1 - d * d));
      let y = centro[1] + sup + tam * (0.35 + 0.5 * p.h) * (1 - afunda) - tam * 0.5 * afunda + (1 - k * k) * hq;
      if (o.boia) y += 0.0015 * Math.sin(o.boia * 2.2 + p.a * 5);
      const s = tam * p.s;
      let sx = s, sy = s, sz = s;
      if (this.forma === 'palito' || this.forma === 'mole' || this.forma === 'fiapo') { sx = s * comp * p.L; sy = s * (this.forma === 'fiapo' ? 0.5 : 0.55); sz = s * (this.forma === 'fiapo' ? 0.72 : 0.55); }
      const fl = 1 - clamp(deitado);
      poe(this.m, i, x, y, z, sx, sy, sz, qEuler(p.rx * 0.7 * fl + (1 - k) * 3, p.ry + mexe * 0.4, p.rz * 0.5 * fl, 'YXZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ utensílios
/** Colher de servir de inox: concha na origem (abre para +y, comprida em z), cabo subindo para -z. Pega na ponta do cabo. */
export function colherServir() {
  const M = mat('#d3dae2', { metal: 0.6, rugosidade: 0.25, dupla: true });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.034, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M, [0, 0.014, 0], undefined, [1, 0.45, 1.4]));
  const cabo = malha(new THREE.BoxGeometry(0.014, 0.005, 0.2), M);
  cabo.position.set(0, 0.06, -0.135); cabo.rotation.x = -0.5;
  g.add(cabo);
  g.add(malha(new THREE.BoxGeometry(0.02, 0.006, 0.05), mat('#26272b', { rugosidade: 0.5 }), [0, 0.098, -0.215], [-0.5, 0, 0]));
  // conteúdo da concha (some / aparece): caldo + palha murcha
  const cont = grupo();
  cont.add(malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), matDin(COR.caldo, { rugosidade: 0.12, liso: true }), [0, 0.006, 0], undefined, [0.03, 0.012, 0.042]));
  for (let i = 0; i < 5; i++) cont.add(malha(GEO_MOLE, mat(COR.palhaMole, { rugosidade: 0.2 }), [-0.012 + i * 0.006, 0.016, -0.02 + i * 0.01], [0, i * 1.1, 0.1], [0.034, 0.0032, 0.0032]));
  g.add(cont);
  g.userData = { pega: [0, 0.098, -0.215], conteudo: cont, ponta: [0, 0.012, 0.045] };
  return g;
}
/** Fios de batata palha murcha pendurados (tubos moles), presos num ponto; set(pos, t, k). */
export class Pendurados {
  constructor(cena, n = 6) {
    this.g = grupo();
    const M = mat(COR.palhaMole, { rugosidade: 0.18 });
    const r = rng(71);
    this.fios = [];
    for (let i = 0; i < n; i++) {
      const L = 0.04 + 0.05 * r(), dx = (r() - 0.5) * 0.05, dz = (r() - 0.5) * 0.03, cv = (r() - 0.5) * 0.03;
      const pts = [];
      for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([dx * u + cv * Math.sin(Math.PI * u), -L * u, dz * u]); }
      const f = malha(tubo(pts, 0.0028, 12, 5), M);
      f.castShadow = false;
      this.g.add(f); this.fios.push(f);
    }
    cena.add(this.g);
  }
  set(pos, t, k = 1) {
    this.g.visible = k > 0.02;
    if (!this.g.visible) return;
    this.g.position.set(...pos);
    this.g.scale.set(1, k, 1);
    this.fios.forEach((f, i) => { f.rotation.set(0.12 * Math.sin(t * 5 + i), 0, 0.15 * Math.sin(t * 4.3 + i * 2)); });
  }
}
/** Pote de maionese: corpo branco, rótulo azul com MAIONESE, tampa azul (userData.tampa), topo de maionese, rosto opcional. */
export function poteMaionese() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.046, 0.046, 0.1, 24), mat('#fbfaf3', { rugosidade: 0.18 }), [0, 0.05, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.04, 0.046, 0.008, 24), mat('#fbfaf3', { rugosidade: 0.18 }), [0, 0.104, 0]));
  const { tex } = canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23f'; x.fillRect(0, h * 0.78, w, h * 0.1);
    escreve(x, 'MAIONESE', w / 2, h * 0.45, h * 0.42, '#ffffff', null, 900, w * 0.42);
  });
  g.add(malha(new THREE.CylinderGeometry(0.0465, 0.0465, 0.052, 32, 1, true, Math.PI), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }), [0, 0.048, 0]));
  const topo = malha(new THREE.CircleGeometry(0.039, 20).rotateX(-Math.PI / 2), mat(COR.maionese, { rugosidade: 0.25 }), [0, 0.104, 0]);
  g.add(topo);
  const tampa = malha(new THREE.CylinderGeometry(0.044, 0.044, 0.022, 24), mat('#2f6fe0', { rugosidade: 0.4 }), [0, 0.119, 0]);
  g.add(tampa);
  const rosto = grupo([], [0, 0.05, 0.047]);
  for (const s of [-1, 1]) {
    rosto.add(malha(new THREE.SphereGeometry(0.0075, 8, 6), mat('#1a1210', { rugosidade: 0.4 }), [s * 0.015, 0.007, 0.002], undefined, [1, 1.25, 0.5]));
    rosto.add(malha(new THREE.SphereGeometry(0.0024, 6, 4), mat('#ffffff'), [s * 0.015 + 0.002, 0.0105, 0.005]));
    rosto.add(malha(new THREE.SphereGeometry(0.006, 6, 4), mat('#ff8b7a', { rugosidade: 0.9 }), [s * 0.026, -0.006, 0.001], undefined, [1, 0.6, 0.3]));
  }
  rosto.add(malha(new THREE.TorusGeometry(0.009, 0.0022, 4, 10, Math.PI), mat('#8e1f22'), [0, -0.006, 0.003], [0, 0, Math.PI]));
  rosto.visible = false;
  g.add(rosto);
  g.userData = { tampa, topo, rosto, pega: [0.046, 0.05, 0], boca: [0, 0.105, 0] };
  return g;
}
/** Auréola dourada (anel deitado). */
export function aureola(r = 0.04) {
  const g = grupo();
  g.add(malha(new THREE.TorusGeometry(r, r * 0.17, 8, 28), new THREE.MeshBasicMaterial({ color: '#ffd84a', toneMapped: false }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  const brilho = malha(new THREE.TorusGeometry(r, r * 0.42, 8, 28), new THREE.MeshBasicMaterial({ color: '#fff1a0', toneMapped: false, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  brilho.castShadow = false;
  g.add(brilho);
  return g;
}
/** Ralador plano (lâmina no plano xz, comprida em z, cabo em +z). Pega no cabo. */
export function raladorPlano() {
  const { tex } = canvasTex(64, 192, (x, w, h) => {
    x.fillStyle = '#c9d0d8'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4a525c';
    for (let j = 0; j < 22; j++) for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(6 + i * 10.5 + (j % 2) * 5, 6 + j * 8.4, 2.2, 1.6, 0, 0, 7); x.fill(); }
  });
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.075, 0.003, 0.2), [mat('#b9c2cb', { metal: 0.5 }), mat('#b9c2cb', { metal: 0.5 }), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.4, roughness: 0.35 }), mat('#9aa3ad', { metal: 0.5 }), mat('#b9c2cb', { metal: 0.5 }), mat('#b9c2cb', { metal: 0.5 })]));
  g.add(malha(new THREE.BoxGeometry(0.08, 0.006, 0.006), mat('#9aa3ad', { metal: 0.5 }), [0, 0.002, -0.1]));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.014, 0.1), mat('#e8402f', { rugosidade: 0.5 }), [0, 0.004, 0.145]));
  g.userData = { pega: [0, 0.006, 0.16] };
  return g;
}
/** Cenoura (ponta em -y, rama em +y). pega na rama. encurta(k) 0..1 tira da ponta. */
export function cenoura() {
  const g = grupo();
  const corpo = grupo();
  corpo.add(malha(tremer(new THREE.ConeGeometry(0.019, 0.15, 10, 4), 0.0015, 4), mat(COR.cenoura, { rugosidade: 0.55 }), [0, -0.075, 0], [Math.PI, 0, 0]));
  for (let i = 0; i < 4; i++) corpo.add(malha(new THREE.TorusGeometry(0.014 - i * 0.003, 0.0012, 3, 10), mat('#d96a10'), [0, -0.025 - i * 0.03, 0], [Math.PI / 2, 0, 0]));
  g.add(corpo);
  for (let i = 0; i < 4; i++) g.add(malha(new THREE.ConeGeometry(0.006, 0.05, 4), mat('#3f9a35'), [Math.cos(i * 1.6) * 0.004, 0.025, Math.sin(i * 1.6) * 0.004], [Math.cos(i * 1.6) * 0.35, 0, Math.sin(i * 1.6) * 0.35]));
  g.userData = { pega: [0, 0.012, 0], corpo, encurta: (k) => { corpo.scale.y = 1 - 0.55 * clamp(k); } };
  return g;
}
/** Lata de milho aberta (bico em -x, pega em +x), tampa meio aberta presa na borda +x. */
export function lataMilho() {
  const { tex } = canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = '#2e9a3e'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(40 + i * 18 + (j % 2) * 9, 28 + j * 22, 8, 10, 0, 0, 7); x.fill(); }
    escreve(x, 'MILHO', w / 2, h * 0.5, h * 0.45, '#ffffff', null, 900, w * 0.4);
  });
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 24, 1, true, Math.PI), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.25, side: THREE.DoubleSide }), [0, 0.035, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.041, 0.041, 0.004, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.002, 0]));
  g.add(malha(new THREE.TorusGeometry(0.039, 0.003, 4, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.07, 0], [Math.PI / 2, 0, 0]));
  const milho = malha(new THREE.CircleGeometry(0.037, 20).rotateX(-Math.PI / 2), mat(COR.milho, { rugosidade: 0.4 }), [0, 0.06, 0]);
  g.add(milho);
  const tampa = grupo([], [0.037, 0.071, 0]);
  tampa.add(malha(new THREE.CylinderGeometry(0.037, 0.037, 0.002, 20), mat('#c9d0d8', { metal: 0.6, dupla: true }), [-0.037, 0, 0]));
  tampa.rotation.z = 0.5;
  g.add(tampa);
  g.userData = { pega: [0.045, 0.035, 0], bico: [-0.04, 0.07, 0], milho };
  return g;
}
/** Meia cebola (corte para cima, com anéis). */
export function meiaCebola() {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#f6efdf'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#e2d6b8'; x.lineWidth = 4;
    for (let r = 10; r < 64; r += 11) { x.beginPath(); x.arc(64, 64, r, 0, 7); x.stroke(); }
  });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.034, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#d9b27a', { rugosidade: 0.5 }), [0, 0.03, 0], undefined, [1, 0.9, 1]));
  g.add(malha(new THREE.CircleGeometry(0.034, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), [0, 0.0302, 0]));
  g.userData = { pega: [0.03, 0.02, 0] };
  return g;
}

// ================================================================ ampulheta e termômetro (ícones da mesa)
/** Ampulheta (base em y 0, altura ~0.2) com placa de texto na frente. set(k) 0 cheia em cima .. 1 vazia; rotulo(txt). */
export class Ampulheta {
  constructor() {
    const g = (this.g = grupo());
    const MAD = mat('#a0662f', { rugosidade: 0.6 });
    g.add(malha(new THREE.CylinderGeometry(0.06, 0.06, 0.014, 16), MAD, [0, 0.007, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.06, 0.06, 0.014, 16), MAD, [0, 0.199, 0]));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; g.add(malha(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6), MAD, [Math.cos(a) * 0.05, 0.103, Math.sin(a) * 0.05])); }
    const VID = matDin('#dff4ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false });
    const perfil = [[0.006, 0.0], [0.04, 0.03], [0.044, 0.06], [0.04, 0.085], [0.006, 0.092]];
    const meio = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 20);
    const cima = malha(meio, VID, [0, 0.106, 0]); const baixo = malha(meio, VID, [0, 0.106, 0], [Math.PI, 0, 0]);
    cima.renderOrder = 8; baixo.renderOrder = 8; cima.castShadow = baixo.castShadow = false;
    g.add(cima, baixo);
    const AREIA = mat('#f2c96b', { rugosidade: 0.8 });
    this.areiaC = malha(new THREE.ConeGeometry(0.036, 0.06, 18), AREIA, [0, 0.14, 0], [Math.PI, 0, 0]);
    this.areiaB = malha(new THREE.ConeGeometry(0.038, 0.04, 18), AREIA, [0, 0.034, 0]);
    this.fio = malha(new THREE.CylinderGeometry(0.0018, 0.0018, 0.075, 5), AREIA, [0, 0.07, 0]);
    g.add(this.areiaC, this.areiaB, this.fio);
    this.ct = canvasTex(256, 128, () => {});
    this.placa = malha(new THREE.PlaneGeometry(0.09, 0.045), new THREE.MeshBasicMaterial({ map: this.ct.tex, transparent: true, toneMapped: false }), [0, 0.106, 0.062]);
    this.placa.castShadow = false;
    g.add(this.placa);
    this.txt = '';
    this.rotulo('2 H');
    this.set(0);
  }
  rotulo(txt, cor = '#e0261b') {
    if (txt === this.txt) return;
    this.txt = txt;
    this.ct.redesenhar((x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 40); x.fill(); x.lineWidth = 10; x.strokeStyle = cor; x.stroke(); escreve(x, txt, w / 2, h / 2 + 4, h * 0.6, cor, null, 900, w * 0.8); });
  }
  set(k, t = 0) {
    k = clamp(k);
    const c = Math.cbrt(1 - k), b = Math.cbrt(k);
    this.areiaC.visible = c > 0.03; this.areiaC.scale.set(c, c, c); this.areiaC.position.y = 0.106 + 0.004 + 0.06 * c * 0.5 + 0.01;
    this.areiaB.visible = b > 0.03; this.areiaB.scale.set(b, b, b); this.areiaB.position.y = 0.012 + 0.02 * b;
    this.fio.visible = k > 0.01 && k < 0.99;
  }
}
/** Termômetro de desenho (base em y 0): tubo branco, bulbo vermelho e coluna que sobe com set(k). */
export class Termometro {
  constructor() {
    const g = (this.g = grupo());
    g.add(malha(new THREE.CapsuleGeometry(0.016, 0.17, 4, 12), mat('#ffffff', { rugosidade: 0.25 }), [0, 0.12, 0]));
    g.add(malha(new THREE.SphereGeometry(0.03, 14, 10), mat('#ff2e1f', { rugosidade: 0.3, emissivo: '#ff2e1f', brilho: 0.3 }), [0, 0.03, 0]));
    for (let i = 0; i < 5; i++) g.add(malha(new THREE.BoxGeometry(0.012, 0.003, 0.003), mat('#1b1b1b'), [-0.014, 0.08 + i * 0.03, 0.014]));
    this.col = malha(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), mat('#ff2e1f', { rugosidade: 0.3, emissivo: '#ff2e1f', brilho: 0.3 }), [0, 0.05, 0.007]);
    g.add(this.col);
    this.set(0.2);
  }
  set(k) { const h = 0.02 + 0.17 * clamp(k); this.col.scale.y = h; this.col.position.y = 0.045 + h / 2; }
}

// ================================================================ telas: vinheta e placas da série
/** Vinheta vermelha (centro transparente, bordas vermelhas) para o "errado". Plano 9:16 (larg 0.5625). */
export function vinheta() {
  const { tex } = canvasTex(288, 512, (x, w, h) => {
    const gr = x.createRadialGradient(w / 2, h / 2, h * 0.22, w / 2, h / 2, h * 0.62);
    gr.addColorStop(0, 'rgba(230,20,20,0)'); gr.addColorStop(1, 'rgba(230,20,20,0.62)');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5625, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 11; m.castShadow = false;
  m.userData.larg = 0.5625;
  return m;
}
/** Árvore e placa da série copiadas do ep. 72 (padrão da série, pedido do coordenador em 07/12). */
function arvore(x, cx, cy, h) {
  // árvore de Natal: três camadas verdes, tronco, estrela e bolinhas
  x.fillStyle = '#7a4a22'; x.fillRect(cx - h * 0.07, cy + h * 0.34, h * 0.14, h * 0.14);
  const camadas = [[0.36, 0.34, 0.5], [0.06, 0.04, 0.4], [-0.22, -0.24, 0.3]];
  x.fillStyle = '#1e9a46'; x.strokeStyle = '#0d5a26'; x.lineWidth = h * 0.03;
  for (const [yb, , lb] of camadas) {
    x.beginPath(); x.moveTo(cx - h * lb, cy + h * yb); x.lineTo(cx + h * lb, cy + h * yb); x.lineTo(cx, cy + h * (yb - 0.42)); x.closePath(); x.fill(); x.stroke();
  }
  const bolas = [[-0.2, 0.25, '#ff3030'], [0.18, 0.2, '#ffd23f'], [0.0, 0.02, '#3f8cff'], [-0.1, -0.12, '#ffd23f'], [0.1, -0.18, '#ff3030']];
  for (const [bx, by, c] of bolas) { x.fillStyle = c; x.beginPath(); x.arc(cx + h * bx, cy + h * by, h * 0.055, 0, 7); x.fill(); }
  x.fillStyle = '#ffd23f'; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 0.06 : 0.14) * h; x.lineTo(cx + Math.cos(a) * r, cy - h * 0.52 + Math.sin(a) * r); }
  x.closePath(); x.fill();
}
/** Placa grande da série (árvore + "2/20" + "TREND 20 RECEITAS ATÉ O NATAL") e a pequena do canto (árvore + 2/20). */
export function placaSerie(n = 1, compacta = false) {
  const larg = compacta ? 0.36 : 0.9, alt = compacta ? 0.14 : 0.34;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, h * 0.22); x.fill();
    x.fillStyle = '#d7261e'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, h * 0.22); x.fill();
    x.lineWidth = compacta ? 14 : 16; x.strokeStyle = '#ffffff'; x.stroke();
    if (compacta) {
      arvore(x, h * 0.55, h * 0.52, h * 0.62);
      escreve(x, `${n}/20`, w * 0.62, h * 0.47, h * 0.56, '#ffffff', null, 900, w * 0.6);
    } else {
      arvore(x, h * 0.42, h * 0.42, h * 0.5);
      escreve(x, `${n}/20`, w * 0.6, h * 0.36, h * 0.46, '#ffffff', null, 900, w * 0.6);
      x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(w * 0.05, h * 0.66, w * 0.86, h * 0.2, h * 0.08); x.fill();
      escreve(x, 'TREND 20 RECEITAS ATÉ O NATAL', w * 0.48, h * 0.765, h * 0.12, '#1b1b1b', null, 900, w * 0.82);
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

/** Sininho desenhado (para balançar ao lado da placa). */
export function sininho() {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.translate(64, 60);
    x.fillStyle = '#ffcf2e'; x.strokeStyle = '#8a5a00'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(-34, 30); x.quadraticCurveTo(-30, -40, 0, -40); x.quadraticCurveTo(30, -40, 34, 30); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#e0261b'; x.beginPath(); x.roundRect(-38, 26, 76, 12, 6); x.fill();
    x.fillStyle = '#ffcf2e'; x.beginPath(); x.arc(0, 46, 9, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#e0261b'; x.beginPath(); x.arc(0, -46, 8, 0, 7); x.fill();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 14; m.castShadow = false; m.userData.larg = 0.1;
  return m;
}

// ---- copiados do ep. 75 (padrão da série, pedido do coordenador): fogo da boca e placa de texto em linhas
// ================================================================ fogo em línguas de chama em camadas
const GEO_CHAMA = (() => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) ** 0.6 + 0.001, u)); }
  return new THREE.LatheGeometry(pts, 8);
})();
/** n línguas em volta da boca: vermelho por fora, laranja no meio, amarelo no miolo, tremulando em loop. */
export class Fogo {
  constructor(cena, n = 14) {
    this.n = n;
    const m = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false });
    this.camadas = [['#e8321e', 0.8, 1.0], ['#ff8a1c', 0.9, 0.72], ['#ffe14a', 0.95, 0.45]].map(([c, op, e], k) => {
      const im = instanciado(GEO_CHAMA, m(c, op), n);
      im.renderOrder = 5 + k;
      cena.add(im);
      return { im, e };
    });
    this.luz = new THREE.PointLight('#ff8a2a', 0, 0.9, 2);
    cena.add(this.luz);
  }
  /** centro [x,y,z] da base das chamas, raio do anel, nivel 0..1, t, dirCam [dx, dz] (as do lado da câmera ficam baixas). */
  set(centro, raio, nivel, t, dirCam = [0, 1]) {
    const on = nivel > 0.01;
    const dl = Math.hypot(dirCam[0], dirCam[1]) || 1;
    for (const { im, e } of this.camadas) {
      for (let i = 0; i < this.n; i++) {
        if (!on) { im.setMatrixAt(i, ZERO); continue; }
        const a = (i / this.n) * Math.PI * 2 + 0.13;
        const ca = Math.cos(a), sa = Math.sin(a);
        const frente = clamp((ca * dirCam[0] + sa * dirCam[1]) / dl);
        const fl = 1 + 0.22 * Math.sin(t * 19 + i * 2.3) + 0.12 * Math.sin(t * 31 + i * 1.1);
        const h = 0.11 * nivel * fl * e * (1 - 0.55 * frente);
        const w = 0.034 * e * (0.7 + 0.3 * nivel);
        const sway = 0.15 * Math.sin(t * 7 + i);
        poe(im, i, centro[0] + ca * raio, centro[1], centro[2] + sa * raio, w, h, w, qEuler(sway * 0.5 + 0.25 * sa, 0, sway * 0.5 - 0.25 * ca));
      }
      im.instanceMatrix.needsUpdate = true;
    }
    this.luz.intensity = 0;
    this.luz.position.set(centro[0], centro[1] + 0.05, centro[2]);
  }
}

/** Placa de uma ou mais linhas (fundo branco, borda preta). */
export function placaTexto(linhas, o = {}) {
  const larg = o.larg ?? 0.8, lh = o.lh ?? 0.11;
  const alt = 0.05 + lh * linhas.length;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 20, w - 24, h - 26, h * 0.18); x.fill();
    x.fillStyle = o.fundo ?? '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 24, h - 26, h * 0.18); x.fill();
    x.lineWidth = 14; x.strokeStyle = o.borda ?? '#1b1b1b'; x.stroke();
    const lp = (h - 26) / linhas.length;
    linhas.forEach((l, i) => {
      const [txt, cor] = Array.isArray(l) ? l : [l, o.cor ?? '#1b1b1b'];
      escreve(x, txt, (w - 16) / 2, 8 + lp * (i + 0.5) + lp * 0.04, lp * (o.fonte ?? 0.62), cor, null, 900, w * 0.86);
    });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

// ================================================================ salpicão de verdade (pedido do usuário, 07/12: "tá muito feio, parece genérico")
const PERFIL_TIGELA = [[0, 0], [0.075, 0], [0.085, 0.004], [0.12, 0.03], [0.148, 0.065], [0.156, 0.085], [0.15, 0.088], [0.142, 0.07], [0.115, 0.035], [0.08, 0.012], [0, 0.012]];
/** Tigela funda branca, redonda, com filete vermelho na borda (base em y 0, borda em y ~0.088). liq: poça (oculta). */
export class TigelaFunda {
  constructor() {
    const g = (this.g = grupo());
    g.add(malha(new THREE.LatheGeometry(PERFIL_TIGELA.map(([r, y]) => new THREE.Vector2(r, y)), 44), mat('#fbfbf6', { rugosidade: 0.2, dupla: true })));
    g.add(malha(new THREE.TorusGeometry(0.1535, 0.0032, 6, 56), mat('#d7261e', { rugosidade: 0.35 }), [0, 0.0868, 0], [Math.PI / 2, 0, 0]));
    this.mLiq = new THREE.MeshStandardMaterial({ color: '#d2c896', roughness: 0.06, transparent: true, opacity: 0.86 });
    this.liq = malha(new THREE.CircleGeometry(1, 44).rotateX(-Math.PI / 2), this.mLiq);
    this.liq.castShadow = false; this.liq.visible = false;
    g.add(this.liq);
  }
  /** raio interno na altura y (local) */
  raio(y) {
    const dentro = [[0.08, 0.012], [0.115, 0.035], [0.142, 0.07], [0.15, 0.088]];
    for (let i = 0; i < dentro.length - 1; i++) {
      const [r0, y0] = dentro[i], [r1, y1] = dentro[i + 1];
      if (y <= y1) return lerp(r0, r1, clamp((y - y0) / (y1 - y0)));
    }
    return 0.15;
  }
  /** poça de líquido aguado na altura y (null esconde) */
  poca(y) { this.liq.visible = y != null; if (y != null) { const r = this.raio(y) - 0.002; this.liq.position.y = y; this.liq.scale.set(r, 1, r); } }
}
/** Monte de salpicão (meia esfera com caroços suaves), base em y 0, raio 1, altura 1: escale (rx, h, rz). */
export const GEO_MONTE = deformar(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => {
  const a = Math.atan2(z, x);
  const k = 1 + 0.05 * Math.sin(5 * a + 1.3) * Math.sin(Math.PI * y) + 0.04 * Math.sin(9 * a) * y + 0.03 * Math.sin(13 * a + 2) * y * y;
  return [x * k, y * (1 + 0.06 * Math.sin(7 * a) * (1 - y)), z * k];
});
/** Raminho de salsa (base em y 0). */
export function raminhoSalsa() {
  const g = grupo();
  const V = mat('#2c8a2a', { rugosidade: 0.55 }), V2 = mat('#45b23a', { rugosidade: 0.55 });
  g.add(malha(new THREE.CylinderGeometry(0.0016, 0.0022, 0.04, 5), mat('#6fbf4a'), [0, 0.018, 0], [0.35, 0, 0.15]));
  for (let i = 0; i < 7; i++) {
    const a = i * 0.95;
    g.add(malha(tremer(new THREE.IcosahedronGeometry(0.0105, 0), 0.0028, i + 2), i % 2 ? V : V2, [0.006 + Math.cos(a) * 0.012, 0.036 + 0.005 * (i % 3), -0.006 + Math.sin(a) * 0.01], [i, i * 2, 0], [1, 0.55, 1]));
  }
  return g;
}
/** Guardanapo verde dobrado (base em y 0). */
export function guardanapo() {
  const g = grupo();
  const V = mat('#1f8a46', { rugosidade: 0.85 });
  g.add(malha(new THREE.BoxGeometry(0.13, 0.006, 0.09), V, [0, 0.003, 0]));
  g.add(malha(new THREE.BoxGeometry(0.13, 0.006, 0.045), mat('#25a052', { rugosidade: 0.85 }), [0, 0.009, -0.022], [0.05, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(0.014, 0.008, 0.092), mat('#d7261e', { rugosidade: 0.5 }), [0.035, 0.008, 0]));
  return g;
}
/** Bolinha de Natal (base em y 0): esfera brilhante com tampinha dourada. */
export function bolaNatal(cor = '#d7261e') {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.03, 20, 14), mat(cor, { rugosidade: 0.12, metal: 0.3 }), [0, 0.03, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.008, 0.009, 0.01, 10), mat('#e0b84a', { rugosidade: 0.3, metal: 0.6 }), [0.018, 0.055, 0], [0, 0, -0.6]));
  g.add(malha(new THREE.TorusGeometry(0.005, 0.0012, 4, 10), mat('#e0b84a', { metal: 0.6 }), [0.024, 0.062, 0], [0, 0, -0.6]));
  return g;
}
