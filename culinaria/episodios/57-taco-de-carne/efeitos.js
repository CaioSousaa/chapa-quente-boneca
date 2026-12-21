// Efeitos do Ep. 03 (arroz de ontem), copiados do Ep. 02: puf de nuvem, jatos, chuva de objetos,
// faíscas, confete, nuvens de partículas (vapor), placas de medida e utilitários de instâncias.
// Tudo é função pura de t.
import { THREE, mat } from 'lowpoly';
import { clamp, saida, ruido } from 'anim';

export const frac = (x) => x - Math.floor(x);
export const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3();
export const QI = new THREE.Quaternion();
const E = new THREE.Euler(), Q = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

/** Material próprio (não vai para o cache), para cor/brilho que mudam por quadro. */
export function matDin(cor, o = {}) {
  return new THREE.MeshStandardMaterial({
    color: cor,
    flatShading: o.liso ? false : true,
    roughness: o.rugosidade ?? 0.8,
    metalness: o.metal ?? 0,
    emissive: o.emissivo ?? 0x000000,
    emissiveIntensity: o.brilho ?? 1,
    transparent: o.opacidade !== undefined,
    opacity: o.opacidade ?? 1,
    side: o.dupla ? THREE.DoubleSide : THREE.FrontSide,
    depthWrite: o.depthWrite ?? true,
  });
}

export function instanciado(geo, material, n, sombra = false) {
  const m = new THREE.InstancedMesh(geo, material, n);
  m.frustumCulled = false;
  m.castShadow = sombra;
  m.receiveShadow = sombra;
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < n; i++) m.setMatrixAt(i, ZERO);
  return m;
}

/** Põe a instância i em (x,y,z) com escala (sx,sy,sz) e rotação q. Escala ~0 esconde. */
export function poe(m, i, x, y, z, sx, sy = sx, sz = sx, q = QI) {
  if (!(sx > 1e-5) || !(sy > 1e-5)) { m.setMatrixAt(i, ZERO); return; }
  P.set(x, y, z);
  S.set(sx, sy, sz);
  M.compose(P, q, S);
  m.setMatrixAt(i, M);
}

/** Quaternion a partir de ângulos de Euler (reaproveita o objeto). */
export function qEuler(x, y, z, ordem = 'XYZ', alvo = Q) {
  E.set(x, y, z, ordem);
  return alvo.setFromEuler(E);
}

/** Coloca um objeto com a origem em A e o eixo +y apontando para B. */
export function alinhar(obj, A, B) {
  const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B);
  obj.position.copy(a);
  const d = b.sub(a);
  if (d.lengthSq() < 1e-9) return;
  obj.quaternion.setFromUnitVectors(UP, d.normalize());
}

// ---------------------------------------------------------------- texto em canvas
export function canvasTex(w, h, desenhar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  desenhar?.(x, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return {
    tex, c, x,
    redesenhar(f) { x.clearRect(0, 0, w, h); f(x, w, h); tex.needsUpdate = true; },
  };
}

export function escreve(x, texto, cx, cy, tam, cor, contorno = null, peso = 800, maxLarg = Infinity) {
  x.font = `${peso} ${tam}px Montserrat`;
  const w = x.measureText(texto).width;
  if (w > maxLarg) { tam *= maxLarg / w; x.font = `${peso} ${tam}px Montserrat`; }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (contorno) {
    x.lineJoin = 'round';
    x.lineWidth = tam * 0.2;
    x.strokeStyle = contorno;
    x.strokeText(texto, cx, cy);
  }
  x.fillStyle = cor;
  x.fillText(texto, cx, cy);
}

function retArred(x, X, Y, W, H, r) {
  x.beginPath();
  x.roundRect(X, Y, W, H, r);
}

/**
 * Placa plana com texto (desenhada num canvas). Sempre de frente para +z.
 * set(texto) redesenha só quando o texto muda.
 */
export function placa(texto, o = {}) {
  const larg = o.larg ?? 0.3, alt = o.alt ?? 0.14;
  const W = 512, H = Math.round(512 * alt / larg);
  const desenha = (x, w, h, tx) => {
    if (o.fundo !== null) {
      x.fillStyle = o.fundo ?? '#ffffff';
      retArred(x, 6, 6, w - 12, h - 12, h * (o.raio ?? 0.25));
      x.fill();
      if (o.borda !== null) {
        x.lineWidth = 10;
        x.strokeStyle = o.borda ?? '#1b1b1b';
        x.stroke();
      }
    }
    escreve(x, tx, w / 2, h / 2 + h * 0.04, h * (o.fonte ?? 0.62), o.cor ?? '#1b1b1b', o.contorno ?? null);
  };
  const ct = canvasTex(W, H, (x, w, h) => desenha(x, w, h, texto));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt),
    new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, depthWrite: o.depthWrite ?? true, side: THREE.DoubleSide }));
  let atual = texto;
  m.userData.set = (tx) => { if (tx !== atual) { atual = tx; ct.redesenhar((x, w, h) => desenha(x, w, h, tx)); } };
  return m;
}

/**
 * Placa grande de medida: fundo branco com borda, texto principal enorme e uma linha de legenda
 * embaixo (ex.: "1 : 3" / "FEIJÃO · ÁGUA"). Sempre de frente para +z.
 */
export function placaMedida(texto, sub, o = {}) {
  const larg = o.larg ?? 0.4, alt = o.alt ?? 0.24;
  const W = 640, H = Math.round(640 * alt / larg);
  const ct = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = o.fundo ?? '#ffffff';
    retArred(x, 8, 8, w - 16, h - 16, h * 0.16);
    x.fill();
    x.lineWidth = 12;
    x.strokeStyle = o.borda ?? '#1b1b1b';
    x.stroke();
    if (sub) {
      escreve(x, texto, w / 2, h * 0.4, h * (o.fonte ?? 0.5), o.cor ?? '#1b1b1b', null, 800, w * 0.86);
      x.fillStyle = o.fundoSub ?? '#ffd23f';
      retArred(x, w * 0.08, h * 0.7, w * 0.84, h * 0.2, h * 0.08);
      x.fill();
      escreve(x, sub, w / 2, h * 0.805, h * (o.fonteSub ?? 0.15), o.corSub ?? '#1b1b1b', null, 800, w * 0.78);
    } else {
      escreve(x, texto, w / 2, h / 2 + h * 0.04, h * (o.fonte ?? 0.62), o.cor ?? '#1b1b1b', null, 800, w * 0.86);
    }
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(larg, alt),
    new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
}

/** Balão de comentário (retângulo arredondado + rabinho), com texto. */
export function balao(texto, o = {}) {
  const larg = o.larg ?? 0.34, alt = o.alt ?? 0.17;
  const W = 512, H = Math.round(512 * alt / larg);
  const ct = canvasTex(W, H, (x, w, h) => {
    const corpoH = h * 0.74;
    x.fillStyle = '#ffffff';
    x.strokeStyle = '#1b1b1b';
    x.lineWidth = 9;
    retArred(x, 8, 8, w - 16, corpoH - 8, corpoH * 0.32);
    x.fill(); x.stroke();
    x.beginPath();
    const bx = o.rabo === 'dir' ? w * 0.68 : w * 0.26;
    x.moveTo(bx - 26, corpoH - 6);
    x.lineTo(bx + (o.rabo === 'dir' ? 40 : -40), h - 6);
    x.lineTo(bx + 26, corpoH - 6);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillRect(bx - 22, corpoH - 16, 44, 14);
    escreve(x, texto, w / 2, corpoH / 2 + 4, corpoH * 0.42, o.cor ?? '#1b1b1b');
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(larg, alt),
    new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
}

// ---------------------------------------------------------------- puf (nuvem que esconde trocas)
const BOLA = new THREE.IcosahedronGeometry(1, 1);
export class Pufes {
  /** eventos: [{ t, pos: [x,y,z], tam }] */
  constructor(cena, eventos) {
    this.ev = eventos;
    this.n = 13;
    this.m = instanciado(BOLA, mat('#ffffff', { rugosidade: 1 }), eventos.length * this.n);
    cena.add(this.m);
  }
  atualizar(t) {
    let k = 0;
    const dur = 0.62;
    for (const e of this.ev) {
      const u = (t - e.t) / dur;
      for (let i = 0; i < this.n; i++, k++) {
        if (u <= 0 || u >= 1) { this.m.setMatrixAt(k, ZERO); continue; }
        const a = i * 2.39996 + e.t;
        const r = i === 0 ? 0 : 0.5 + 0.35 * Math.abs(ruido(i, 3));
        const abre = saida(clamp(u * 1.4));
        const T = e.tam;
        const x = e.pos[0] + Math.cos(a) * r * T * (0.45 + abre * 0.55);
        const y = e.pos[1] + (Math.sin(a * 1.7) * 0.45 * r + 0.08) * T * (0.5 + abre * 0.5) + u * 0.08 * T;
        const z = e.pos[2] + (0.15 + 0.25 * Math.abs(ruido(i, 9))) * T;
        const s = T * (0.36 + 0.14 * ruido(i, 7)) * Math.sin(Math.PI * Math.min(1, u * 1.1));
        poe(this.m, k, x, y, z, s);
      }
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- jato (fio de líquido)
const CIL = new THREE.CylinderGeometry(1, 1, 1, 8, 4, true).translate(0, 0.5, 0);
export class Jato {
  constructor(cena, cor, o = {}) {
    this.m = new THREE.Mesh(CIL, matDin(cor, { rugosidade: 0.2, emissivo: o.emissivo ?? 0x000000, brilho: 0.25 }));
    this.m.castShadow = false;
    this.m.visible = false;
    cena.add(this.m);
    // gotas na ponta
    this.gotas = instanciado(BOLA, this.m.material, 6);
    cena.add(this.gotas);
  }
  /** A = bico, B = onde cai, r = raio, vis 0..1 (afina quando liga/desliga) */
  set(A, B, r, vis, t) {
    const ok = vis > 0.01;
    this.m.visible = ok;
    if (!ok) { for (let i = 0; i < 6; i++) this.gotas.setMatrixAt(i, ZERO); this.gotas.instanceMatrix.needsUpdate = true; return; }
    alinhar(this.m, B, A); // cresce de B (embaixo) até A
    const len = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
    const w = r * vis * (1 + 0.12 * Math.sin(t * 40));
    this.m.scale.set(w, len, w);
    for (let i = 0; i < 6; i++) {
      const f = frac(t * 2.2 + i / 6);
      const ang = i * 2.1;
      poe(this.gotas, i, B[0] + Math.cos(ang) * f * 0.05, B[1] + Math.sin(Math.PI * f) * 0.04, B[2] + Math.sin(ang) * f * 0.03 + 0.01,
        r * 1.2 * vis * (1 - f));
    }
    this.gotas.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- chuva de grãos (despejar arroz)
const GRAO = new THREE.CapsuleGeometry(0.5, 1.6, 2, 6);
export class ChuvaGraos {
  constructor(cena, n = 40, cor = '#fbf7ee') {
    this.n = n;
    this.m = instanciado(GRAO, mat(cor, { rugosidade: 0.7 }), n);
    cena.add(this.m);
  }
  set(A, B, vis, t, tam = 1) {
    for (let i = 0; i < this.n; i++) {
      if (vis <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 1.8 + i / this.n);
      const jx = ruido(i, 4) * 0.025, jz = ruido(i, 5) * 0.025;
      const x = A[0] + (B[0] - A[0]) * f + jx * (0.3 + f);
      const y = A[1] + (B[1] - A[1]) * f * f;
      const z = A[2] + (B[2] - A[2]) * f + jz * (0.3 + f);
      const q = qEuler(i + t * 6, i * 1.3, t * 4 + i);
      poe(this.m, i, x, y, z, 0.013 * tam * vis, 0.017 * tam * vis, 0.013 * tam * vis, q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- faíscas (estrelinhas de brilho)
function geoEstrela() {
  const s = new THREE.Shape();
  const pontas = 4;
  for (let i = 0; i < pontas * 2; i++) {
    const a = (i / (pontas * 2)) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 === 0 ? 1 : 0.28;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s);
}
export class Faiscas {
  constructor(cena, n = 30, cor = '#fff6c2') {
    this.n = n;
    const m = new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, side: THREE.DoubleSide });
    this.m = instanciado(geoEstrela(), m, n);
    cena.add(this.m);
  }
  /** pontos(i) -> [x,y,z]; qCam = quaternion da câmera (para ficar de frente) */
  set(pontos, vis, t, qCam, tam = 0.03) {
    for (let i = 0; i < this.n; i++) {
      if (vis <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const p = pontos(i);
      const pulso = Math.max(0, Math.sin(Math.PI * frac(t * 1.3 + i * 0.37)));
      const s = tam * vis * pulso * (0.6 + 0.4 * Math.abs(ruido(i, 2)));
      poe(this.m, i, p[0], p[1], p[2], s, s, s, qCam);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- confete
export class Confete {
  constructor(cena, n = 140) {
    this.n = n;
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide });
    this.m = instanciado(new THREE.PlaneGeometry(1, 0.6), m, n);
    const cores = ['#ff4b3a', '#ffd23f', '#3fbf5f', '#2f8fff', '#ff7ac8', '#ffffff', '#ff9f1c'];
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) { c.set(cores[i % cores.length]); this.m.setColorAt(i, c); }
    cena.add(this.m);
  }
  /** centro [x,y,z] do jorro, t0 = início */
  set(centro, t0, t) {
    const u = t - t0;
    for (let i = 0; i < this.n; i++) {
      const atraso = Math.abs(ruido(i, 1)) * 0.5;
      const v = u - atraso;
      if (v <= 0) { this.m.setMatrixAt(i, ZERO); continue; }
      // sobe em leque e cai devagar, balançando
      const a = ruido(i, 2) * Math.PI;
      const vel = 1.4 + Math.abs(ruido(i, 3)) * 1.2;
      const h = Math.min(v, 0.45);
      const x = centro[0] + Math.sin(a) * (0.5 + vel * 0.35) * Math.min(1, v * 2) + Math.sin(v * 3 + i) * 0.06;
      const z = centro[2] + Math.cos(a) * 0.35 * Math.min(1, v * 2) + 0.15;
      const y = centro[1] + vel * h - 0.5 * 9.8 * 0.12 * h * h + 0.55 * Math.max(0, 0.45 - v) - Math.max(0, v - 0.45) * (0.45 + 0.1 * ruido(i, 6));
      const q = qEuler(v * 7 + i, v * 5 + i * 0.7, v * 3);
      poe(this.m, i, x, y, z, 0.03, 0.03, 0.03, q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- chuva de objetos (feijão, cebola, alho, sal)
/**
 * Objetos que caem de A até B em loop enquanto vis > 0 (despejar). `geo` e `material` quaisquer;
 * `tam` é a escala de cada peça. `sx/sy/sz` deformam a peça (feijão é mais comprido que alto).
 */
export class ChuvaObj {
  constructor(cena, geo, material, n = 30, o = {}) {
    this.n = n;
    this.o = { vel: 1.8, jit: 0.025, sx: 1, sy: 1, sz: 1, ...o };
    this.m = instanciado(geo, material, n);
    this.m.castShadow = false;
    if (o.cores) {
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) { c.set(o.cores[i % o.cores.length]); this.m.setColorAt(i, c); }
    }
    cena.add(this.m);
  }
  set(A, B, vis, t, tam = 0.02) {
    const { vel, jit, sx, sy, sz } = this.o;
    for (let i = 0; i < this.n; i++) {
      if (vis <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * vel + i / this.n + ruido(i, 9) * 0.02);
      const jx = ruido(i, 4) * jit, jz = ruido(i, 5) * jit;
      const x = A[0] + (B[0] - A[0]) * f + jx * (0.3 + f);
      const y = A[1] + (B[1] - A[1]) * f * f;
      const z = A[2] + (B[2] - A[2]) * f + jz * (0.3 + f);
      const q = qEuler(i + t * 6, i * 1.3, t * 4 + i);
      const s = tam * vis * (0.85 + 0.3 * Math.abs(ruido(i, 6)));
      poe(this.m, i, x, y, z, s * sx, s * sy, s * sz, q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- nuvem de partículas genérica (vapor, fumaça)
export class Nuvem {
  constructor(cena, n, cor, o = {}) {
    this.n = n;
    this.m = instanciado(BOLA, matDin(cor, { rugosidade: 1, opacidade: o.opacidade ?? 0.8, depthWrite: false }), n);
    this.m.renderOrder = o.ordem ?? 2;
    cena.add(this.m);
  }
  /** origem [x,y,z]; o = { alt, abertura, vel, tam, deriva:[dx,dz] } */
  set(origem, intensidade, t, o = {}) {
    const alt = o.alt ?? 0.5, ab = o.abertura ?? 0.08, vel = o.vel ?? 0.5, tam = o.tam ?? 0.05;
    const [dx, dz] = o.deriva ?? [0, 0];
    for (let i = 0; i < this.n; i++) {
      if (intensidade <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * vel + i / this.n + ruido(i, 8) * 0.05);
      const x = origem[0] + ruido(i, 1) * ab + Math.sin(t * 1.7 + i) * 0.02 + dx * f;
      const z = origem[2] + ruido(i, 2) * ab * 0.6 + dz * f;
      const y = origem[1] + f * alt;
      const s = tam * (0.5 + f * 1.2) * intensidade * Math.min(1, f / 0.12) * (1 - f) ** 0.6;
      poe(this.m, i, x, y, z, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
