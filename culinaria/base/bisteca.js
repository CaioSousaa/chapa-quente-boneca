// Ep. 46 (bisteca de porco na frigideira): modelos novos.
// Bisteca = o Bife do Ep. 23 (camadas, marmoreio e capa de gordura) com cores de porco e um osso; régua em cm,
// potinhos de sal e pimenta, pote de vidro com tampa, geladeira (ícone 3D que abre), papel-toalha que fica
// úmido, termômetro de espeto neutro (mostra o número, sem sinal de ok), ampulheta, moedas, bolhas de sabão,
// partículas que caem (tempero, gotas) e respingos, tábua, espátula, tigela de salada e face do corte rosada.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, canvasTex, escreve, qEuler, frac, ZERO } from './efeitos.js';
import { Bife } from './bife.js';

// ================================================================ cores do porco
export const CPO = {
  cru: '#f2a39e', cruLado: '#e58b88', gord: '#fbf1e2',
  dour: '#93501f', dourLado: '#d9a888', gordDour: '#e0aa6a',
  ouro: '#b8692c',
  seco: '#8c705f', secoLado: '#86685a', gordSeco: '#b49c87',
  cinza: '#a99891', cinzaLado: '#b8a69f',
};
const C1 = new THREE.Color(), C2 = new THREE.Color();
/** Cor misturada (Color nova). */
export const mixCor = (a, b, k) => new THREE.Color(a).lerp(C2.set(b), clamp(k));

/** Bisteca: Bife do Ep. 23 com osso em L na borda de trás. E = espessura (0,02 = 2 cm). */
export class Bisteca extends Bife {
  constructor(o = {}) {
    super({ L: 0.15, W: 0.1, E: 0.022, ...o });
    const { L, W, E } = this;
    if (!o.metade || o.metade === 'dir') {
      const OSSO = mat('#efe3c8', { rugosidade: 0.55 });
      const lado = o.metade === 'dir' ? 1 : -1;
      this.corpo.add(malha(new THREE.BoxGeometry(0.012, E * 1.04, W * 0.62), OSSO, [lado * L * 0.36, E * 0.52, -W * 0.08]));
      this.corpo.add(malha(new THREE.BoxGeometry(L * 0.22, E * 1.04, 0.01), OSSO, [lado * L * 0.27, E * 0.52, -W * 0.36]));
    }
  }
  /** Estado de cozimento: cru (0) -> dourado (1) em cada face; seco = sola. */
  cozinha({ baixo = 0, cima = 0, miolo = 0, brilho = 0, sola = 0, cinza = 0, virado = 0, encolhe = 0 } = {}) {
    const face = (k) => (sola > 0 ? mixCor(mixCor(CPO.cru, CPO.dour, k), CPO.seco, sola) : mixCor(mixCor(CPO.cru, CPO.dour, k), CPO.cinza, cinza));
    const lado = mixCor(mixCor(CPO.cruLado, CPO.dourLado, miolo), sola > 0 ? CPO.secoLado : CPO.cinzaLado, Math.max(sola, cinza));
    const gord = mixCor(mixCor(CPO.gord, CPO.gordDour, Math.max(cima, baixo) * 0.8), CPO.gordSeco, sola);
    this.set({ cima: face(cima), baixo: face(baixo), meio: lado, marmCima: gord, marmBaixo: gord, brilho, virado, encolhe });
  }
}

/** Textura do corte da bisteca pronta: crosta marrom fina, miolo bege-rosado (rosado de leve). */
export function texCorteLeve() {
  return canvasTex(128, 64, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6a3014'); g.addColorStop(0.1, '#8a4a20'); g.addColorStop(0.18, '#e6c3ae');
    g.addColorStop(0.5, '#ecb2a6'); g.addColorStop(0.82, '#e6c3ae'); g.addColorStop(0.9, '#8a4a20'); g.addColorStop(1, '#6a3014');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }).tex;
}

/** Tábua de madeira. Topo em y = 0.018. */
export function tabua(larg = 0.36, prof = 0.24) {
  const g = grupo([malha(new THREE.BoxGeometry(larg, 0.018, prof), mat('#c8904f', { rugosidade: 0.75 }), [0, 0.009, 0])]);
  g.add(malha(new THREE.BoxGeometry(larg * 0.92, 0.002, 0.012), mat('#b47d40'), [0, 0.0185, -prof * 0.25]));
  g.add(malha(new THREE.BoxGeometry(larg * 0.92, 0.002, 0.01), mat('#b47d40'), [0, 0.0185, prof * 0.2]));
  return g;
}

/** Régua em pé (cm marcados), base na origem, sobe em +y, face para +z. */
export function regua(cm = 5) {
  const alt = cm / 100 + 0.01;
  const ct = canvasTex(64, Math.round(64 * alt / 0.03), (x, w, h) => {
    x.fillStyle = '#ffe36b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#1b1b1b'; x.fillStyle = '#1b1b1b';
    const px = h / alt;
    for (let mm = 0; mm <= cm * 10; mm++) {
      const y = h - (mm / 1000) * px - 2;
      const L = mm % 10 === 0 ? w * 0.5 : mm % 5 === 0 ? w * 0.33 : w * 0.2;
      x.lineWidth = mm % 10 === 0 ? 3 : 1.5;
      x.beginPath(); x.moveTo(0, y); x.lineTo(L, y); x.stroke();
      if (mm % 10 === 0 && mm > 0) escreve(x, String(mm / 10), w * 0.75, y, 22, '#1b1b1b', null, 800);
    }
  });
  const g = grupo([malha(new THREE.BoxGeometry(0.03, alt, 0.004), mat('#ffd23f', { rugosidade: 0.5 }), [0, alt / 2, 0])]);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.03, alt), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }));
  face.position.set(0, alt / 2, 0.0025);
  g.add(face);
  return g;
}

/** Potinho de vidro com tempero (topo em ~0.035). */
export function potinho(cor = '#ffffff') {
  const g = grupo([malha(new THREE.CylinderGeometry(0.03, 0.026, 0.035, 12, 1, true), mat('#dff3ff', { rugosidade: 0.1, opacidade: 0.45, dupla: true, depthWrite: false }), [0, 0.0175, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.026, 0.024, 0.022, 12), mat(cor, { rugosidade: 0.9 }), [0, 0.012, 0]));
  return g;
}

/** Pote de vidro retangular com tampa azul (tampa em this.tampa, sobe em y). */
export class Pote {
  constructor(l = 0.2, p = 0.14, h = 0.06) {
    this.g = grupo();
    const vidro = malha(new THREE.BoxGeometry(l, h, p), mat('#d9f0ff', { rugosidade: 0.05, opacidade: 0.32, dupla: true, depthWrite: false }), [0, h / 2, 0]);
    vidro.castShadow = false;
    vidro.renderOrder = 6;
    this.g.add(vidro);
    this.tampa = grupo([malha(new THREE.BoxGeometry(l + 0.01, 0.012, p + 0.01), mat('#2f8fe0', { rugosidade: 0.4 }))]);
    this.tampa.add(malha(new THREE.BoxGeometry(0.04, 0.008, 0.02), mat('#1f6fc0'), [0, 0.009, 0]));
    this.h = h;
    this.tampa.position.y = h + 0.006;
    this.g.add(this.tampa);
  }
  /** fecha: 0 aberta (tampa no alto e de lado), 1 fechada. */
  fecha(k) {
    k = clamp(k);
    this.tampa.position.set(0, this.h + 0.006 + 0.07 * (1 - k), lerp(-0.08, 0, k));
    this.tampa.rotation.x = -0.5 * (1 - k);
  }
}

/** Geladeira (ícone 3D): porta de cima abre (dobradiça à direita). abre(k). */
export class Geladeira {
  constructor() {
    const BR = mat('#f6f8fa', { rugosidade: 0.35 });
    this.g = grupo();
    this.g.add(malha(new THREE.BoxGeometry(0.3, 0.56, 0.24), BR, [0, 0.28, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.26, 0.3, 0.01), mat('#dfe9f2', { rugosidade: 0.5 }), [0, 0.38, 0.115]));
    this.g.add(malha(new THREE.BoxGeometry(0.27, 0.006, 0.02), mat('#a9c6dd'), [0, 0.32, 0.12]));
    this.g.add(malha(new THREE.BoxGeometry(0.29, 0.01, 0.02), mat('#cfd6dd'), [0, 0.22, 0.125]));
    this.g.add(malha(new THREE.BoxGeometry(0.29, 0.19, 0.02), BR, [0, 0.11, 0.13]));
    this.g.add(malha(new THREE.BoxGeometry(0.012, 0.08, 0.02), mat('#9aa2ab', { metal: 0.4 }), [-0.12, 0.15, 0.15]));
    this.dob = grupo([], [0.145, 0.38, 0.13]);
    this.dob.add(grupo([
      malha(new THREE.BoxGeometry(0.29, 0.31, 0.02), BR, [-0.145, 0, 0]),
      malha(new THREE.BoxGeometry(0.012, 0.1, 0.02), mat('#9aa2ab', { metal: 0.4 }), [-0.265, -0.06, 0.02]),
    ]));
    this.g.add(this.dob);
    this.g.add(malha(new THREE.BoxGeometry(0.06, 0.02, 0.03), mat('#3fc7b6'), [0, 0.5, 0.14]));
  }
  abre(k) { this.dob.rotation.y = 1.9 * clamp(k); }
}

/** Folha de papel-toalha (deitada, face para +y) que fica úmida: umido(k). */
export class PapelToalha {
  constructor(l = 0.17, p = 0.12) {
    const ct = canvasTex(256, 192, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(180,190,200,0.6)'; x.lineWidth = 2;
      for (let i = 0; i < w; i += 16) for (let j = 0; j < h; j += 16) { x.beginPath(); x.arc(i + 8, j + 8, 3, 0, Math.PI * 2); x.stroke(); }
      x.strokeStyle = 'rgba(160,170,180,0.8)'; x.setLineDash([6, 6]); x.lineWidth = 3;
      x.beginPath(); x.moveTo(6, 0); x.lineTo(6, h); x.moveTo(w - 6, 0); x.lineTo(w - 6, h); x.stroke();
    });
    this.g = grupo();
    const f = new THREE.Mesh(new THREE.PlaneGeometry(l, p, 6, 4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.95, side: THREE.DoubleSide }));
    f.castShadow = true;
    this.g.add(f);
    // manchas úmidas (por baixo e por cima)
    this.mU = matDin('#e8b9b1', { rugosidade: 0.4, opacidade: 0.0, depthWrite: false });
    this.mU.side = THREE.DoubleSide;
    this.n = 9;
    this.manchas = [];
    const r = rng(5);
    for (let i = 0; i < this.n; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.012 + 0.014 * r(), 12).rotateX(-Math.PI / 2), this.mU);
      m.position.set((r() - 0.5) * l * 0.7, 0.0008, (r() - 0.5) * p * 0.6);
      m.renderOrder = 7;
      this.g.add(m);
      this.manchas.push(m);
    }
  }
  umido(k) { this.mU.opacity = 0.75 * clamp(k); }
}

/** Termômetro de espeto (ponta na origem, sobe em +y). set(graus): mostra o número, fundo neutro, sem sinal de ok. */
export class Termometro {
  constructor() {
    const INOX = mat('#cfd6dd', { rugosidade: 0.25, metal: 0.6 });
    this.g = grupo();
    this.g.add(malha(new THREE.CylinderGeometry(0.0028, 0.002, 0.14, 6), INOX, [0, 0.07, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.075, 0.1, 0.026), mat('#ff5a4a', { rugosidade: 0.4 }), [0, 0.19, 0]));
    this.ct = canvasTex(160, 96, () => {});
    this.g.add(malha(new THREE.PlaneGeometry(0.064, 0.0384), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.198, 0.0135]));
    this.atual = null;
    this.set(25);
  }
  set(graus) {
    const v = Math.round(graus);
    if (v === this.atual) return;
    this.atual = v;
    this.ct.redesenhar((x, w, h) => {
      x.fillStyle = '#eef3f5'; x.fillRect(0, 0, w, h);
      escreve(x, `${v} °C`, w / 2, h / 2 + 4, 56, '#1b1b1b', null, 900, w * 0.94);
    });
  }
}

/** Ampulheta (base na origem). gira(t): areia escoa de cima para baixo (k 0..1). */
export class Ampulheta {
  constructor() {
    const MAD = mat('#b0702f', { rugosidade: 0.7 });
    this.g = grupo();
    for (const y of [0, 0.15]) this.g.add(malha(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), MAD, [0, y + 0.006, 0]));
    for (const a of [0, 2.1, 4.2]) this.g.add(malha(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), MAD, [Math.cos(a) * 0.038, 0.081, Math.sin(a) * 0.038]));
    const vidro = mat('#e8f6ff', { rugosidade: 0.05, opacidade: 0.35, dupla: true, depthWrite: false });
    const bulbo = new THREE.LatheGeometry([[0.004, 0], [0.03, 0.012], [0.032, 0.035], [0.012, 0.062], [0.004, 0.068]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
    const b1 = malha(bulbo, vidro, [0, 0.012, 0]); const b2 = malha(bulbo, vidro, [0, 0.144, 0], [Math.PI, 0, 0]);
    b1.renderOrder = b2.renderOrder = 6; b1.castShadow = b2.castShadow = false;
    this.g.add(b1, b2);
    const AREIA = mat('#f0c66a', { rugosidade: 0.9 });
    this.cima = malha(new THREE.ConeGeometry(0.026, 0.04, 12), AREIA, [0, 0.105, 0], [Math.PI, 0, 0]);
    this.baixo = malha(new THREE.ConeGeometry(0.028, 0.035, 12), AREIA, [0, 0.03, 0]);
    this.fio = malha(new THREE.CylinderGeometry(0.0012, 0.0012, 0.06, 4), AREIA, [0, 0.06, 0]);
    this.g.add(this.cima, this.baixo, this.fio);
  }
  escoa(k) {
    k = clamp(k);
    this.cima.scale.setScalar(Math.max(0.001, 1 - k * 0.8));
    this.baixo.scale.setScalar(Math.max(0.001, 0.25 + 0.75 * k));
    this.fio.visible = k > 0.01 && k < 0.99;
  }
}

/** Partículas que caem de um ponto a um alvo, cada uma no seu instante (tempero, gotas, moedas). */
export class Queda {
  constructor(cena, geo, material, n, o = {}) {
    this.n = n;
    this.m = instanciado(geo, material, n, o.sombra ?? false);
    if (o.cores) { const c = new THREE.Color(); for (let i = 0; i < n; i++) { c.set(o.cores[i % o.cores.length]); this.m.setColorAt(i, c); } }
    this.jit = o.jit ?? 0.04;
    this.ficam = o.ficam ?? true;
    this.tam = o.tam ?? 0.004;
    this.esc = o.esc ?? [1, 1, 1];
    cena.add(this.m);
  }
  /** de A (topo) até B (chão), entre t0 e t1; dur = tempo de queda. */
  set(t, t0, t1, A, B, dur = 0.35, vis = 1) {
    for (let i = 0; i < this.n; i++) {
      const ti = t0 + (t1 - t0) * (i / this.n) + ruido(i, 3) * 0.03;
      const u = (t - ti) / dur;
      if (u < 0 || vis <= 0.01 || (!this.ficam && u > 1)) { this.m.setMatrixAt(i, ZERO); continue; }
      const k = clamp(u);
      const jx = ruido(i, 1) * this.jit, jz = ruido(i, 2) * this.jit * 0.8;
      const x = lerp(A[0] + jx * 0.15, B[0] + jx, k), z = lerp(A[2] + jz * 0.15, B[2] + jz, k);
      const y = lerp(A[1], B[1], k * k) + (k >= 1 ? 0.0006 * (i % 3) : 0);
      const s = this.tam * vis;
      poe(this.m, i, x, y, z, s * this.esc[0], s * this.esc[1], s * this.esc[2], qEuler(i * 1.3 + k * 4, i * 0.7, i * 2.1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Respingos: gotas que pulam da frigideira em arco (óleo espirrando). */
export class Respingos {
  constructor(cena, n = 22, cor = '#ffd36b') {
    this.n = n;
    this.m = instanciado(new THREE.IcosahedronGeometry(1, 0), mat(cor, { emissivo: '#7a5200', brilho: 0.4, rugosidade: 0.2 }), n);
    cena.add(this.m);
  }
  set(centro, raio, k, t) {
    for (let i = 0; i < this.n; i++) {
      if (k <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 1.6 + i / this.n + ruido(i, 4) * 0.2);
      const a = i * 2.39996;
      const r0 = raio * 0.6 * Math.abs(ruido(i, 1)), vr = 0.12 + 0.1 * Math.abs(ruido(i, 2));
      const x = centro[0] + Math.cos(a) * (r0 + vr * f);
      const z = centro[2] + Math.sin(a) * (r0 + vr * f);
      const y = centro[1] + (0.9 + 0.5 * Math.abs(ruido(i, 3))) * 0.22 * (4 * f * (1 - f));
      const s = 0.0045 * k * (1 - f * 0.6);
      poe(this.m, i, x, y, z, s, s * 1.6, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Bolhas de sabão em volta das mãos. */
export class Espuma {
  constructor(cena, n = 26) {
    this.n = n;
    this.m = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#ffffff', { rugosidade: 0.2, opacidade: 0.85, depthWrite: false }), n);
    this.m.renderOrder = 5;
    cena.add(this.m);
  }
  set(centro, k, t) {
    for (let i = 0; i < this.n; i++) {
      if (k <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 0.5 + i / this.n);
      const a = i * 2.39996 + t * 0.6;
      const r = 0.05 + 0.03 * Math.abs(ruido(i, 1));
      const s = (0.006 + 0.008 * Math.abs(ruido(i, 2))) * k * Math.min(1, f * 5) * (1 - f * 0.5);
      poe(this.m, i, centro[0] + Math.cos(a) * r, centro[1] + ruido(i, 3) * 0.04 + f * 0.05, centro[2] + Math.sin(a) * r * 0.7, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Espátula: lâmina na origem (plano xz), cabo subindo para -x. */
export function espatula() {
  const INX = mat('#c9d0d8', { rugosidade: 0.25, metal: 0.6 });
  const g = grupo([malha(new THREE.BoxGeometry(0.1, 0.003, 0.09), INX, [0, 0.0015, 0])]);
  for (let k = 0; k < 4; k++) g.add(malha(new THREE.BoxGeometry(0.065, 0.0035, 0.004), mat('#7d858f'), [-0.006, 0.002, -0.03 + k * 0.02]));
  g.add(grupo([
    malha(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 6), INX, [0, 0.055, 0]),
    malha(new THREE.CylinderGeometry(0.011, 0.012, 0.15, 7), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.18, 0]),
  ], [-0.05, 0.002, 0], [0, 0, 0.9]));
  return g;
}
/** Ponta do cabo da espátula, no local dela. */
export const PEGA_ESP = [-0.05 - Math.sin(0.9) * 0.2, 0.2 * Math.cos(0.9), 0];

/** Tigela com salada (alface e tomate), o "resto" que fica longe da carne crua. */
export function tigelaSalada() {
  const perfil = [[0, 0], [0.05, 0], [0.085, 0.03], [0.095, 0.06], [0.089, 0.06], [0.08, 0.032], [0.047, 0.006], [0, 0.006]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 20), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
  const r = rng(9);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = r() * 0.05;
    g.add(malha(tremer(new THREE.IcosahedronGeometry(0.02, 0), 0.2, i), mat(i % 3 ? '#5fbf3f' : '#8fd65a', { rugosidade: 0.7 }), [Math.cos(a) * d, 0.05 + r() * 0.015, Math.sin(a) * d], [r(), r(), r()], [1, 0.55, 1]));
  }
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.SphereGeometry(0.016, 10, 8), mat('#e8402f', { rugosidade: 0.4 }), [Math.cos(i * 2.1) * 0.035, 0.065, Math.sin(i * 2.1) * 0.035]));
  return g;
}

/** Moeda (cilindro dourado) para instanciar. */
export const GEO_MOEDA = new THREE.CylinderGeometry(1, 1, 0.18, 16);
export const MAT_MOEDA = mat('#f2c23a', { rugosidade: 0.3, metal: 0.5, emissivo: '#5a4000', brilho: 0.3 });
