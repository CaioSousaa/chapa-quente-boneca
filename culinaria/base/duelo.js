// Ep. 48 (linha C, duelo bolo de banana x churrasco): peças dos dois cantos do estúdio.
// Lado vermelho (esquerda): forno com visor, bancada, liquidificador, forma, bananas, bolo pronto.
// Lado amarelo (direita): quintal com grama, cerca, gato e bola, churrasqueira de alvenaria, chaminé acendedora,
// brasa, bifes, tábua, pegador longo, tigela de vinagrete. Comuns: cartaz de texto, termômetro neutro, luvas,
// balões da "torcida" (gag), balão de pensamento. Tudo é função pura de t.
import { THREE, mat, malha, grupo, tremer, rng } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO, frac, qEuler } from './efeitos.js';

export function cartaz(larg, alt, desenhar, px = 512, o = {}) {
  const ct = canvasTex(px, Math.round((px * alt) / larg), desenhar);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false, transparent: !!o.transparente, side: THREE.DoubleSide, depthTest: o.depthTest ?? true }));
  m.castShadow = false;
  m.userData.ct = ct;
  return m;
}

/** Desenha um mostrador sem números: arco de cores (azul -> laranja) e ponteiro na fração k. */
export function mostrador(x, w, h, k, fundo = '#ffffff') {
  x.fillStyle = fundo; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.85, r = Math.min(w * 0.42, h * 0.75);
  const a0 = Math.PI, a1 = 2 * Math.PI;
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    x.strokeStyle = `hsl(${210 - 190 * u}, 85%, 55%)`; x.lineWidth = r * 0.18;
    x.beginPath(); x.arc(cx, cy, r * 0.82, a0 + (a1 - a0) * u, a0 + (a1 - a0) * (u + 1 / 24) + 0.01); x.stroke();
  }
  const a = a0 + (a1 - a0) * k;
  x.strokeStyle = fundo === '#ffffff' ? '#1b1b1b' : '#ffffff'; x.lineWidth = r * 0.07; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); x.stroke();
  x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(cx, cy, r * 0.09, 0, Math.PI * 2); x.fill();
}
/** Relógio de cozinha (timer redondo, sem números): face +z; gira(k) = voltas do ponteiro. */
export class RelogioCozinha {
  constructor(r = 0.09) {
    this.g = grupo([malha(new THREE.CylinderGeometry(r, r, 0.04, 22), mat('#e8402f', { rugosidade: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0])]);
    const ct = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#1b1b1b'; x.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * h * 0.38); x.lineTo(w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * h * 0.45); x.stroke(); } });
    const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 22), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }));
    f.position.z = 0.021; this.g.add(f);
    this.p = grupo([malha(new THREE.BoxGeometry(0.008, r * 0.75, 0.004), mat('#1b1b1b'), [0, r * 0.37, 0])], [0, 0, 0.025]);
    this.g.add(this.p);
    this.g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mat('#1b1b1b'), [0, r + 0.01, 0]));
  }
  gira(k) { this.p.rotation.z = -k * Math.PI * 2; }
}

// ================================================================ lado vermelho
/** Forno de bancada com porta de vidro (frente +z) e visor de temperatura. luz(k) acende o interior. */
export class Forno {
  constructor() {
    // casca com cavidade aberta na frente (a forma aparece lá dentro), porta de vidro com dobradiça embaixo
    this.g = grupo();
    const BR = mat('#f2f2f0', { rugosidade: 0.4 });
    this.g.add(malha(new THREE.BoxGeometry(0.75, 0.27, 0.6), BR, [0, 0.815, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.75, 0.2, 0.6), BR, [0, 0.1, 0]));
    for (const sx of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(0.085, 0.48, 0.6), BR, [sx * 0.3325, 0.44, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.75, 0.48, 0.05), BR, [0, 0.44, -0.275]));
    // paredes internas da cavidade (vistas por dentro); a cor esquenta com luz(k)
    this.mInt = new THREE.MeshBasicMaterial({ color: '#3a3330', toneMapped: false, side: THREE.BackSide });
    const cav = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.52), this.mInt);
    cav.position.set(0, 0.44, 0.02); cav.castShadow = false;
    this.g.add(cav);
    this.g.add(malha(new THREE.BoxGeometry(0.5, 0.012, 0.42), mat('#9aa2ab', { metal: 0.5 }), [0, 0.3, 0.02])); // grade
    // porta (dobradiça embaixo, na frente)
    this.porta = grupo([], [0, 0.2, 0.3]);
    const vidro = malha(new THREE.BoxGeometry(0.58, 0.46, 0.012), mat('#2a2f36', { rugosidade: 0.05, opacidade: 0.38, depthWrite: false }), [0, 0.24, 0]);
    vidro.renderOrder = 6; vidro.castShadow = false;
    this.porta.add(vidro);
    this.porta.add(malha(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 8), mat('#9aa2ab', { metal: 0.6 }), [0, 0.44, 0.04], [0, 0, Math.PI / 2]));
    this.g.add(this.porta);
    this.visor = cartaz(0.2, 0.08, () => {}, 256);
    this.visor.position.set(-0.08, 0.83, 0.302);
    this.g.add(this.visor);
    // botão que gira (lado direito, ao alcance da mão)
    this.botao = grupo([malha(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 14), mat('#2b2b2e'), [0, 0, 0], [Math.PI / 2, 0, 0]), malha(new THREE.BoxGeometry(0.012, 0.05, 0.01), mat('#e8402f'), [0, 0.012, 0.02])], [0.25, 0.83, 0.315]);
    this.g.add(this.botao);
    this.janela = [0, 0.44, 0.31];
    this.atual = null;
    this.set(25);
  }
  abre(k) { this.porta.rotation.x = 1.35 * clamp(k); }
  gira(k) { this.botao.rotation.z = -2.2 * clamp(k); }
  /** Mostrador analógico (sem texto): o ponteiro vai de frio (azul) a quente (laranja). */
  set(graus) {
    const v = Math.round(graus / 5) * 5;
    if (v === this.atual) return;
    this.atual = v;
    const k = Math.max(0, Math.min(1, (v - 25) / 155));
    this.visor.userData.ct.redesenhar((x, w, h) => { mostrador(x, w, h, k, '#121a14'); });
  }
  luz(k) { this.mInt.color.set('#3a3330').lerp(new THREE.Color('#ff9a3c'), clamp(k)); }
}
/** Bancada da estação (tampo branco, frente na cor do lado). Topo em y = 0.92. */
/** Bancada da estação: tampo branco, frente na cor do lado; `alt` = altura do tampo (duelo: cintura, 0,55). */
export function bancada(cor, larg = 1.4, alt = 0.92) {
  return grupo([
    malha(new THREE.BoxGeometry(larg, 0.06, 0.62), mat('#fbfaf6', { rugosidade: 0.4 }), [0, alt - 0.03, 0]),
    malha(new THREE.BoxGeometry(larg - 0.04, alt - 0.06, 0.56), mat(cor, { rugosidade: 0.6 }), [0, (alt - 0.06) / 2, 0]),
  ]);
}
/** Liquidificador: base, copo transparente, tampa; nivel(k) da massa; tampa(k) fechada. Boca do copo em (0, 0.46, 0). */
export class Liquidificador {
  constructor() {
    this.g = grupo([malha(new THREE.BoxGeometry(0.18, 0.12, 0.18), mat('#2b2f36', { rugosidade: 0.5 }), [0, 0.06, 0])]);
    this.g.add(malha(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10), mat('#e8402f'), [0, 0.07, 0.095], [Math.PI / 2, 0, 0]));
    const copo = malha(new THREE.CylinderGeometry(0.085, 0.065, 0.3, 14, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }), [0, 0.27, 0]);
    copo.renderOrder = 6; copo.castShadow = false;
    this.g.add(copo);
    this.massa = malha(new THREE.CylinderGeometry(0.075, 0.064, 1, 14), mat('#f1d79a', { rugosidade: 0.5 }), [0, 0.13, 0]);
    this.g.add(this.massa);
    this.tam = malha(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 14), mat('#2b2f36'), [0, 0.43, 0]);
    this.g.add(this.tam);
    // fio fora da tomada: cabo e plugue soltos na bancada
    this.g.add(malha(new THREE.BoxGeometry(0.22, 0.012, 0.012), mat('#1d1e22'), [0.2, 0.006, 0.05], [0, 0.4, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.03, 0.02, 0.03), mat('#f4f4f4'), [0.31, 0.012, 0.0]));
    this.boca = [0, 0.46, 0];
    this.nivel(0); this.tampa(1);
  }
  nivel(k) { const h = Math.max(0.002, 0.24 * clamp(k)); this.massa.scale.y = h; this.massa.position.y = 0.125 + h / 2; this.massa.visible = k > 0.01; }
  tampa(k) { this.tam.position.set(0.12 * (1 - k), 0.43 + 0.1 * (1 - k), 0); this.tam.rotation.z = -0.8 * (1 - k); }
}
/** Forma redonda com fatias de banana no fundo e a massa. fatias(k), massa(k), assado(k). */
export class Forma {
  constructor() {
    this.g = grupo([malha(new THREE.CylinderGeometry(0.17, 0.16, 0.08, 22, 1, true), mat('#c9d0d8', { metal: 0.5, rugosidade: 0.3, dupla: true }), [0, 0.04, 0])]);
    this.g.add(malha(new THREE.CylinderGeometry(0.16, 0.16, 0.005, 22), mat('#b9c2cb', { metal: 0.5 }), [0, 0.003, 0]));
    this.nF = 9;
    this.fat = instanciado(new THREE.CylinderGeometry(1, 1, 1, 10), mat('#f6e08f', { rugosidade: 0.6 }), this.nF);
    this.g.add(this.fat);
    this.mMassa = new THREE.MeshStandardMaterial({ color: '#f1d79a', roughness: 0.6, flatShading: true });
    this.massa = malha(new THREE.CylinderGeometry(0.155, 0.155, 1, 22), this.mMassa, [0, 0, 0]);
    this.g.add(this.massa);
  }
  fatias(k) {
    for (let i = 0; i < this.nF; i++) {
      const v = clamp(k * this.nF - i);
      if (v <= 0.01) { this.fat.setMatrixAt(i, ZERO); continue; }
      const a = (i / 8) * Math.PI * 2, r = i === 8 ? 0 : 0.1;
      poe(this.fat, i, Math.cos(a) * r, 0.01 + 0.04 * (1 - v), Math.sin(a) * r, 0.035 * v, 0.008, 0.035 * v);
    }
    this.fat.instanceMatrix.needsUpdate = true;
  }
  massaK(k, cresce = 0, assado = 0) {
    const h = Math.max(0.001, 0.045 * clamp(k) + 0.06 * clamp(cresce));
    this.massa.scale.y = h; this.massa.position.y = 0.012 + h / 2; this.massa.visible = k > 0.01;
    this.mMassa.color.set('#f1d79a').lerp(new THREE.Color('#c98a45'), clamp(assado));
  }
}
export function banana() {
  const g = grupo([malha(new THREE.CapsuleGeometry(0.022, 0.13, 4, 8), mat('#f2cf3a', { rugosidade: 0.5 }), [0, 0.022, 0], [0, 0, Math.PI / 2 - 0.25])]);
  g.add(malha(new THREE.CylinderGeometry(0.006, 0.008, 0.02, 5), mat('#5a4020'), [0.085, 0.045, 0], [0, 0, -0.9]));
  return g;
}
/** Bolo de banana desenformado num prato (da capa). */
export function boloBanana() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.27, 0.25, 0.025, 20), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.012, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.2, 0.21, 0.16, 18), mat('#c98a45', { rugosidade: 0.8 }), [0, 0.105, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.2, 0.2, 0.018, 18), mat('#8a4a1c', { rugosidade: 0.5 }), [0, 0.19, 0]));
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2, r = k === 8 ? 0 : 0.12;
    g.add(malha(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 10), mat('#f1d98a', { rugosidade: 0.6 }), [k === 8 ? 0 : Math.cos(a) * r, 0.205, k === 8 ? 0 : Math.sin(a) * r]));
  }
  return g;
}

// ================================================================ lado amarelo
function texTijolo() {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#d8c2a8'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
      x.fillStyle = (i + j) % 3 ? '#c0583a' : '#b24a30';
      x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26);
    }
  }).tex;
}
/** Churrasqueira de alvenaria (frente +z): grelha em y 0.95, brasa logo abaixo. brasa(k, cinza, t). */
export class Churrasqueira {
  constructor(cena) {
    this.g = grupo();
    const TJ = new THREE.MeshStandardMaterial({ map: texTijolo(), roughness: 0.9, flatShading: true });
    for (const s of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(0.12, 0.9, 0.6), TJ, [s * 0.33, 0.45, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.78, 0.12, 0.6), TJ, [0, 0.06, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.78, 0.9, 0.1), TJ, [0, 0.45, -0.25]));
    this.g.add(malha(new THREE.BoxGeometry(0.56, 0.04, 0.5), mat('#3a3d44', { metal: 0.3 }), [0, 0.8, 0]));
    // chaminé de alvenaria atrás
    this.g.add(malha(new THREE.BoxGeometry(0.4, 0.9, 0.2), TJ, [0, 1.35, -0.22]));
    this.grelha = grupo([], [0, 0.95, 0]);
    for (let i = 0; i < 9; i++) this.grelha.add(malha(new THREE.BoxGeometry(0.008, 0.008, 0.48), mat('#9aa0a8', { metal: 0.6 }), [-0.24 + i * 0.06, 0, 0]));
    this.grelha.add(malha(new THREE.BoxGeometry(0.52, 0.01, 0.012), mat('#9aa0a8', { metal: 0.6 }), [0, 0, 0.24]));
    this.grelha.add(malha(new THREE.BoxGeometry(0.52, 0.01, 0.012), mat('#9aa0a8', { metal: 0.6 }), [0, 0, -0.24]));
    this.g.add(this.grelha);
    this.n = 40;
    this.mB = new THREE.MeshBasicMaterial({ color: '#ff6a1a', toneMapped: false });
    this.bra = instanciado(new THREE.IcosahedronGeometry(1, 0), this.mB, this.n);
    this.g.add(this.bra);
    const c = new THREE.Color();
    for (let i = 0; i < this.n; i++) { c.set(i % 3 ? '#ff6a1a' : '#ffb02e'); this.bra.setColorAt(i, c); }
  }
  /** k: brasa espalhada (0..1); cinza: 0..1 (cinza clara por cima); t para tremular. */
  brasa(k, cinza, t) {
    for (let i = 0; i < this.n; i++) {
      if (k <= 0.01) { this.bra.setMatrixAt(i, ZERO); continue; }
      const x = (ruido(i, 1)) * 0.24, z = ruido(i, 2) * 0.2;
      poe(this.bra, i, x, 0.83 + 0.015 * Math.abs(ruido(i, 3)), z, 0.03 * k, 0.022 * k, 0.03 * k, qEuler(i, i * 2, 0));
    }
    this.bra.instanceMatrix.needsUpdate = true;
    const c = new THREE.Color(), quente = new THREE.Color(), fria = new THREE.Color('#d9d4cc');
    for (let i = 0; i < this.n; i++) {
      quente.set(i % 3 ? '#ff6a1a' : '#ffb02e').multiplyScalar(0.85 + 0.15 * Math.sin(t * 7 + i));
      c.copy(quente).lerp(fria, clamp(cinza) * (i % 2 ? 0.75 : 0.45));
      this.bra.setColorAt(i, c);
    }
    this.bra.instanceColor.needsUpdate = true;
  }
}
/** Chaminé acendedora com carvão e chama. chama(k, t). */
export class ChamineAcendedora {
  constructor(cena) {
    this.g = grupo([malha(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 14, 1, true), mat('#9aa2ab', { metal: 0.5, rugosidade: 0.4, dupla: true }), [0, 0.15, 0])]);
    this.g.add(malha(new THREE.BoxGeometry(0.03, 0.18, 0.03), mat('#1d1e22'), [0.14, 0.18, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.06, 0.02, 0.03), mat('#9aa2ab'), [0.115, 0.26, 0]));
    const r = rng(3);
    for (let i = 0; i < 10; i++) this.g.add(malha(new THREE.IcosahedronGeometry(0.03, 0), mat('#2a2a2a', { rugosidade: 0.9 }), [(r() - 0.5) * 0.12, 0.26 + r() * 0.04, (r() - 0.5) * 0.12], [r(), r(), r()]));
    this.mF = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false, transparent: true, opacity: 0.9 });
    this.f = [0, 1, 2, 3, 4].map((i) => { const m = malha(new THREE.ConeGeometry(0.035, 0.14, 5), this.mF, [Math.cos(i * 1.3) * 0.05, 0.36, Math.sin(i * 1.3) * 0.05]); m.castShadow = false; this.g.add(m); return m; });
    this.pega = [0.15, 0.27, 0];
  }
  chama(k, t) { this.f.forEach((m, i) => { const s = k * (0.8 + 0.3 * Math.sin(t * 12 + i * 2)); m.visible = s > 0.02; m.scale.set(1, Math.max(0.01, s), 1); m.position.y = 0.32 + 0.07 * s; }); }
}
/** Cubinhos de acendedor sólido (brancos). */
export function acendedor() {
  return grupo([0, 1, 2].map((i) => malha(new THREE.BoxGeometry(0.035, 0.025, 0.035), mat('#f4f1e8', { rugosidade: 0.8 }), [i * 0.045, 0.012, 0])));
}
export function tabua() {
  return grupo([malha(new THREE.BoxGeometry(0.42, 0.025, 0.28), mat('#c8904f', { rugosidade: 0.75 }), [0, 0.0125, 0])]);
}
/** Bife de contrafilé (base na origem). cor(k): 0 cru, 1 grelhado. */
export class BifeContra {
  constructor() {
    this.mC = new THREE.MeshStandardMaterial({ color: '#c8323a', roughness: 0.6, flatShading: true });
    this.g = grupo([malha(tremer(new THREE.BoxGeometry(0.15, 0.03, 0.1, 3, 1, 3), 0.004, 3, [1, 0, 1]), this.mC, [0, 0.015, 0])]);
    this.gord = malha(new THREE.BoxGeometry(0.15, 0.03, 0.018), mat('#fbf1e2', { rugosidade: 0.5 }), [0, 0.015, -0.055]);
    this.g.add(this.gord);
    this.marcas = [0, 1, 2].map((k) => { const m = malha(new THREE.BoxGeometry(0.012, 0.002, 0.1), mat('#3a1a10'), [-0.04 + k * 0.04, 0.031, 0]); this.g.add(m); return m; });
  }
  cor(k) { this.mC.color.set('#c8323a').lerp(new THREE.Color('#8c3a22'), clamp(k)); this.marcas.forEach((m) => (m.visible = k > 0.5)); }
}
/** Pegador longo (pontas na origem, cabo em +x). abre(k). */
export class Pegador {
  constructor() {
    const INOX = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.25 });
    this.g = grupo();
    this.b = [-1, 1].map((s) => { const p = grupo([malha(new THREE.BoxGeometry(0.42, 0.008, 0.016), INOX, [0.21, 0, 0])], [0, 0, s * 0.012]); this.g.add(p); return p; });
    this.g.add(malha(new THREE.BoxGeometry(0.12, 0.022, 0.04), mat('#1d1e22'), [0.4, 0, 0]));
    this.pega = [0.42, 0, 0];
  }
  abre(k) { this.b[0].rotation.y = 0.12 * k; this.b[1].rotation.y = -0.12 * k; }
}
/** Tigela com vinagrete: tomate e cebola em cubinhos. itens(k 0..4: tomate, cebola, vinagre, azeite). */
export class Vinagrete {
  constructor() {
    const perfil = [[0, 0], [0.06, 0], [0.1, 0.04], [0.11, 0.07], [0.104, 0.07], [0.094, 0.042], [0.056, 0.006], [0, 0.006]];
    this.g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
    this.tom = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#e8402f', { rugosidade: 0.5 }), 18);
    this.ceb = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#f4e2f0', { rugosidade: 0.5 }), 14);
    this.liq = malha(new THREE.CircleGeometry(0.09, 16).rotateX(-Math.PI / 2), mat('#e9c24a', { rugosidade: 0.1, opacidade: 0.5, depthWrite: false }), [0, 0.04, 0]);
    this.g.add(this.tom, this.ceb, this.liq);
  }
  itens(tom, ceb, liq) {
    const r = (i, s) => ruido(i, s);
    for (let i = 0; i < 18; i++) { const v = clamp(tom * 18 - i); if (v <= 0.01) { this.tom.setMatrixAt(i, ZERO); continue; } poe(this.tom, i, r(i, 1) * 0.07, 0.03 + Math.abs(r(i, 2)) * 0.02 + 0.08 * (1 - v), r(i, 3) * 0.07, 0.018, 0.018, 0.018, qEuler(i, i * 2, 0)); }
    for (let i = 0; i < 14; i++) { const v = clamp(ceb * 14 - i); if (v <= 0.01) { this.ceb.setMatrixAt(i, ZERO); continue; } poe(this.ceb, i, r(i, 4) * 0.07, 0.035 + Math.abs(r(i, 5)) * 0.02 + 0.08 * (1 - v), r(i, 6) * 0.07, 0.014, 0.014, 0.014, qEuler(i * 2, i, 0)); }
    this.tom.instanceMatrix.needsUpdate = true; this.ceb.instanceMatrix.needsUpdate = true;
    this.liq.visible = liq > 0.05; this.liq.scale.setScalar(Math.max(0.01, liq));
  }
}
export function garrafinha(cor, rotulo) {
  const g = grupo([malha(new THREE.CylinderGeometry(0.03, 0.032, 0.16, 12), mat(cor, { rugosidade: 0.2, opacidade: 0.8 }), [0, 0.08, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.012, 0.016, 0.05, 8), mat(cor, { rugosidade: 0.2 }), [0, 0.185, 0]));
  const c = cartaz(0.06, 0.035, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = rotulo === 'VINAGRE' ? '#8a2b4a' : '#5a7a1f'; x.fillRect(w * 0.15, h * 0.35, w * 0.7, h * 0.3); }, 256);
  c.position.set(0, 0.08, 0.033);
  g.add(c);
  return g;
}
/** Prato com o churrasco fatiado e um pouco de vinagrete. */
export function pratoChurrasco() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.27, 0.25, 0.025, 20), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.012, 0])]);
  for (let i = 0; i < 6; i++) {
    const f = grupo([malha(new THREE.BoxGeometry(0.035, 0.03, 0.11), mat('#8c3a22', { rugosidade: 0.7 }), [0, 0.015, 0]), malha(new THREE.BoxGeometry(0.03, 0.031, 0.08), mat('#c86a5a'), [0.004, 0.015, 0])], [-0.12 + i * 0.04, 0.025, -0.02], [0, 0, 0.25]);
    g.add(f);
  }
  for (let i = 0; i < 10; i++) g.add(malha(new THREE.BoxGeometry(0.018, 0.018, 0.018), mat(i % 2 ? '#e8402f' : '#f4e2f0'), [0.05 + ruido(i, 1) * 0.06, 0.035, 0.12 + ruido(i, 2) * 0.03]));
  return g;
}
export function gato() {
  const M = mat('#f2a24a', { rugosidade: 0.8 });
  const g = grupo([malha(new THREE.SphereGeometry(0.1, 10, 8), M, [0, 0.1, 0], undefined, [1.3, 0.9, 0.9])]);
  g.add(malha(new THREE.SphereGeometry(0.075, 10, 8), M, [0.13, 0.2, 0]));
  for (const s of [-1, 1]) g.add(malha(new THREE.ConeGeometry(0.025, 0.05, 4), M, [0.13, 0.28, s * 0.04]));
  for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.01, 5, 4), mat('#1b1b1b'), [0.2, 0.21, s * 0.028]));
  g.add(malha(new THREE.CylinderGeometry(0.012, 0.01, 0.16, 5), M, [-0.15, 0.17, 0], [0, 0, 0.6]));
  return g;
}
export function bola() {
  return grupo([malha(new THREE.IcosahedronGeometry(0.08, 1), mat('#2f8fe0', { rugosidade: 0.4 }), [0, 0.08, 0]), malha(new THREE.TorusGeometry(0.081, 0.012, 4, 16), mat('#ffffff'), [0, 0.08, 0], [Math.PI / 2, 0, 0])]);
}
export function cercaPequena(comp = 1.6) {
  const M = mat('#ffffff', { rugosidade: 0.7 });
  const g = grupo();
  for (let i = 0; i <= 8; i++) g.add(malha(new THREE.BoxGeometry(0.04, 0.45, 0.03), M, [-comp / 2 + (comp * i) / 8, 0.225, 0]));
  for (const y of [0.15, 0.35]) g.add(malha(new THREE.BoxGeometry(comp, 0.04, 0.02), M, [0, y, 0.02]));
  return g;
}
export function planta(tam = 1, seed = 1) {
  const g = grupo([malha(new THREE.CylinderGeometry(0.12 * tam, 0.1 * tam, 0.2 * tam, 8), mat('#c0583a'), [0, 0.1 * tam, 0])]);
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.22 * tam, 1), 0.06, seed), mat('#4fa83a', { rugosidade: 0.9 }), [0, 0.38 * tam, 0]));
  return g;
}

// ================================================================ comuns
/** Termômetro de espeto: ponta na origem; visor neutro com o número. */
export class Termometro {
  constructor() {
    this.g = grupo([malha(new THREE.CylinderGeometry(0.003, 0.002, 0.14, 6), mat('#cfd6dd', { metal: 0.6 }), [0, 0.07, 0])]);
    this.g.add(malha(new THREE.BoxGeometry(0.075, 0.1, 0.026), mat('#ff5a4a', { rugosidade: 0.4 }), [0, 0.19, 0]));
    this.ct = canvasTex(160, 120, () => {});
    this.g.add(malha(new THREE.PlaneGeometry(0.064, 0.048), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.195, 0.0135]));
    this.atual = null; this.set(25);
  }
  /** Ponteiro sem número: 63 °C fica no fim verde do arco. */
  set(g) { const v = Math.round(g); if (v === this.atual) return; this.atual = v; const k = Math.max(0, Math.min(1, (v - 20) / 50)); this.ct.redesenhar((x, w, h) => mostrador(x, w, h, k, '#ffffff')); }
}
/** Luva térmica (para pôr no lugar da mão). */
export function luva(cor = '#5a5f68') {
  return grupo([malha(new THREE.SphereGeometry(0.07, 8, 6), mat(cor, { rugosidade: 0.9 }), [0, 0, 0], undefined, [1, 1.15, 0.85]), malha(new THREE.SphereGeometry(0.03, 6, 4), mat(cor, { rugosidade: 0.9 }), [0.05, 0.03, 0])]);
}
/** Torcida de balõezinhos (gag): sobem de `origem`, se espalham e pulsam como aplauso. */
export class Torcida {
  constructor(cena, n = 34) {
    this.n = n;
    this.m = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#ffffff', { rugosidade: 0.35 }), n);
    const cores = ['#ffd23f', '#ff7ac8', '#2f8fe0', '#3fbf5f', '#ff9f1c', '#b388ff', '#ffffff'];
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) { c.set(cores[i % cores.length]); this.m.setColorAt(i, c); }
    cena.add(this.m);
  }
  set(origem, u, larg = 0.6) {
    for (let i = 0; i < this.n; i++) {
      const ti = Math.abs(ruido(i, 1)) * 0.8;
      const k = clamp((u - ti) / 0.7);
      if (u < 0 || k <= 0.001) { this.m.setMatrixAt(i, ZERO); continue; }
      const col = (i % 7) - 3, fila = Math.floor(i / 7);
      const alvo = [origem[0] + col * larg * 0.16, origem[1] + 0.12 + fila * 0.1, origem[2] + 0.1 + fila * 0.03];
      const p = [lerp(origem[0], alvo[0], k), lerp(origem[1], alvo[1], k), lerp(origem[2], alvo[2], k)];
      const ap = 1 + 0.18 * Math.max(0, Math.sin(u * 14 + i)) * k;
      poe(this.m, i, p[0], p[1] + 0.012 * Math.sin(u * 9 + i), p[2], 0.045 * k * ap);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
/** Balão de pensamento (bolhas brancas) com um objeto dentro. */
export function pensamento(dentro) {
  const g = grupo();
  const B = mat('#ffffff', { rugosidade: 0.6 });
  g.add(malha(new THREE.SphereGeometry(0.26, 14, 10), B, [0, 0, 0], undefined, [1.25, 0.9, 0.5]));
  g.add(malha(new THREE.SphereGeometry(0.05, 8, 6), B, [-0.18, -0.3, 0]));
  g.add(malha(new THREE.SphereGeometry(0.03, 8, 6), B, [-0.25, -0.4, 0]));
  dentro.position.set(0, -0.06, 0.16);
  g.add(dentro);
  return g;
}
/** Avental branco de cintura (não cobre a estampa da camiseta). */
export function avental() {
  return grupo([
    malha(new THREE.CylinderGeometry(0.235, 0.26, 0.26, 14, 1, true, -0.95, 1.9), mat('#fbfaf6', { rugosidade: 0.8, dupla: true }), [0, 0.39, 0]),
    malha(new THREE.TorusGeometry(0.228, 0.012, 4, 20), mat('#fbfaf6'), [0, 0.52, 0], [Math.PI / 2, 0, 0]),
  ]);
}
/** Apito de cozinha (para a jurada segurar). */
export function apito() {
  return grupo([malha(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 10), mat('#ffd23f', { metal: 0.3 }), [0, 0, 0], [0, 0, Math.PI / 2]), malha(new THREE.SphereGeometry(0.024, 10, 8), mat('#ffd23f', { metal: 0.3 }), [0.03, -0.005, 0]), malha(new THREE.TorusGeometry(0.012, 0.003, 4, 10), mat('#c9d0d8'), [-0.035, 0, 0])]);
}
export function prancheta() {
  const g = grupo([malha(new THREE.BoxGeometry(0.22, 0.3, 0.012), mat('#a8743f'))]);
  g.add(malha(new THREE.BoxGeometry(0.19, 0.25, 0.004), mat('#ffffff'), [0, -0.01, 0.008]));
  g.add(malha(new THREE.BoxGeometry(0.08, 0.03, 0.02), mat('#9aa2ab', { metal: 0.5 }), [0, 0.15, 0.01]));
  return g;
}
