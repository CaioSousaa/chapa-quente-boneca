// Ep. 62 (linha D, "3 erros na geladeira"): peças. Cópias diretas do ep. 60: capaApostila, pilula, cardNumero.
// Novas: Geladeira (aberta, porta com prateleiras e borracha, ar que esquenta), Potes, BandejaCarne, PoteCarne,
// Pudim, Botao (sem números), Folha, Pessoinhas (10, n acesas), Presunto, setas de ar frio.
import { THREE, mat, malha, grupo, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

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

export function pilula(texto, o = {}) {
  const fundo = o.fundo ?? '#ffd23f', cor = o.cor ?? '#1b1b1b';
  const larg = o.larg ?? 0.62, alt = o.alt ?? 0.15;
  const W = 768, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 20, w - 24, h - 26, (h - 26) / 2); x.fill();
    x.fillStyle = fundo; x.beginPath(); x.roundRect(8, 8, w - 24, h - 26, (h - 26) / 2); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, texto, w / 2 - 8, (h - 18) / 2 + h * 0.03, h * 0.5, cor, null, 900, w * 0.8);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

export function cardNumero(n, fundo) {
  const larg = 0.24, alt = 0.24;
  const { tex } = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.roundRect(30, 38, w - 44, h - 50, 70); x.fill();
    x.fillStyle = fundo; x.beginPath(); x.roundRect(16, 16, w - 44, h - 50, 70); x.fill();
    x.lineWidth = 20; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, String(n), (w - 28) / 2, (h - 34) / 2 + h * 0.04, h * 0.62, '#ffffff', '#1b1b1b', 900);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 14; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

// ================================================================ geladeira aberta
/**
 * Origem no chão, no centro da frente. Corpo de L x A x P, aberto na frente (+z). Prateleiras de vidro em PRAT
 * (y). Porta com pivô na lateral direita (+x), abre para fora: abre(k) 0 = fechada, 1 = ~105°. Na face de dentro
 * da porta: 3 prateleiras (bins) e a borracha (gaxeta) cinza na borda. calor(k): o ar de dentro passa de azul
 * para laranja. Pontos úteis: prat(i) = y do topo da prateleira i (0 = de baixo), bin(i) = ponto do bin i (mundo
 * local da porta).
 */
export class Geladeira {
  constructor({ L = 0.78, A = 1.78, P = 0.66 } = {}) {
    this.L = L; this.A = A; this.P = P;
    this.g = grupo();
    const BR = mat('#f4f6f8', { rugosidade: 0.35 });
    const DENTRO = mat('#e9f3f8', { rugosidade: 0.5 });
    const e = 0.04;
    this.g.add(malha(new THREE.BoxGeometry(L, A, e), BR, [0, A / 2, -P / 2 + e / 2]));
    for (const s of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(e, A, P), BR, [s * (L / 2 - e / 2), A / 2, 0]));
    this.g.add(malha(new THREE.BoxGeometry(L, e, P), BR, [0, A - e / 2, 0]));
    this.g.add(malha(new THREE.BoxGeometry(L, 0.08, P), mat('#d9dee3'), [0, 0.04, 0]));
    // forro de dentro (fundo) e a luz do ar
    this.g.add(malha(new THREE.BoxGeometry(L - 2 * e, A - 0.2, 0.01), DENTRO, [0, A / 2 + 0.02, -P / 2 + e + 0.006]));
    this.mAr = new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false });
    const ar = new THREE.Mesh(new THREE.BoxGeometry(L - 2 * e - 0.01, A - 0.22, P - e - 0.02), this.mAr);
    ar.position.set(0, A / 2 + 0.02, 0.01); ar.renderOrder = 9; ar.castShadow = false;
    this.g.add(ar);
    // prateleiras
    this.PRAT = [0.42, 0.82, 1.2];
    const VID = mat('#cfe9f6', { rugosidade: 0.1, opacidade: 0.75 });
    for (const y of this.PRAT) this.g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.014, P - e - 0.04), VID, [0, y - 0.007, -0.01]));
    // gaveta de legumes embaixo
    this.g.add(malha(new THREE.BoxGeometry(L - 2 * e - 0.02, 0.24, P - 0.12), mat('#dff1ea', { rugosidade: 0.3, opacidade: 0.85 }), [0, 0.22, -0.03]));
    // porta: pivô na lateral direita da frente
    this.porta = grupo([], [L / 2, 0, P / 2]);
    const pg = grupo([], [-L / 2, 0, 0]);
    pg.add(malha(new THREE.BoxGeometry(L, A, 0.05), BR, [0, A / 2, 0.025]));
    pg.add(malha(new THREE.BoxGeometry(0.03, 0.5, 0.03), mat('#9aa2ab', { metal: 0.5 }), [-L / 2 + 0.06, A * 0.62, 0.07]));
    // face de dentro: forro e borracha
    pg.add(malha(new THREE.BoxGeometry(L - 0.08, A - 0.1, 0.012), DENTRO, [0, A / 2, -0.006]));
    const BOR = mat('#7a828a', { rugosidade: 0.9 });
    this.bor = [];
    for (const [w, h, x, y] of [[L - 0.02, 0.025, 0, A - 0.025], [L - 0.02, 0.025, 0, 0.025], [0.025, A - 0.05, -L / 2 + 0.0125, A / 2], [0.025, A - 0.05, L / 2 - 0.0125, A / 2]]) {
      const b = malha(new THREE.BoxGeometry(w, h, 0.03), BOR, [x, y, -0.012]); pg.add(b); this.bor.push(b);
    }
    // bins na porta (prateleiras rasas de dentro)
    this.BIN = [0.5, 0.95, 1.38];
    for (const y of this.BIN) {
      pg.add(malha(new THREE.BoxGeometry(L - 0.12, 0.012, 0.11), mat('#eef6fa'), [0, y, -0.065]));
      pg.add(malha(new THREE.BoxGeometry(L - 0.12, 0.06, 0.008), mat('#cfe9f6', { opacidade: 0.7 }), [0, y + 0.03, -0.12]));
    }
    this.pg = pg;
    this.porta.add(pg);
    this.g.add(this.porta);
    this.abre(1); this.calor(0);
  }
  abre(k) { this.porta.rotation.y = 1.83 * clamp(k); }
  calor(k) { this.mAr.color.set(new THREE.Color('#bfe6ff').lerp(new THREE.Color('#ff8a3d'), clamp(k))); this.mAr.opacity = lerp(0.14, 0.32, clamp(k)); }
  /** ponto (local da porta) de um bin i, deslocado em x */
  binLocal(i, x = 0) { return [x, this.BIN[i] + 0.008, -0.065]; }
}

// ================================================================ potes com tampa (instanciados)
export class Potes {
  constructor(cena, n = 9) {
    this.n = n;
    this.corpo = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#f2f6f8', { rugosidade: 0.25, opacidade: 0.92 }), n);
    this.tampa = instanciado(new THREE.BoxGeometry(1.06, 0.18, 1.06), mat('#ffffff', { rugosidade: 0.4 }), n);
    this.miolo = instanciado(new THREE.BoxGeometry(0.86, 0.7, 0.86), mat('#ffffff', { rugosidade: 0.8 }), n);
    const c = new THREE.Color();
    const T = ['#3fb5ff', '#ff6b8a', '#7cc46b', '#ffd23f', '#ff8a3d', '#b388ff'];
    const M = ['#d9a441', '#e2553a', '#7fb35b', '#f3e2b0', '#9a5a26', '#e9c46a'];
    for (let i = 0; i < n; i++) { c.set(T[i % T.length]); this.tampa.setColorAt(i, c); c.set(M[(i * 2) % M.length]); this.miolo.setColorAt(i, c); }
    cena.add(this.corpo, this.tampa, this.miolo);
  }
  /** lista de [x,y,z,larg,alt,prof] (y = base) */
  set(lista) {
    for (let i = 0; i < this.n; i++) {
      const p = lista[i];
      if (!p) { for (const m of [this.corpo, this.tampa, this.miolo]) m.setMatrixAt(i, ZERO); continue; }
      const [x, y, z, l, a, d] = p;
      poe(this.corpo, i, x, y + a / 2, z, l, a, d);
      poe(this.miolo, i, x, y + a * 0.38, z, l, a * 0.7, d);
      poe(this.tampa, i, x, y + a + a * 0.05, z, l, a * 0.55 / 0.18 * 0.18, d);
    }
    for (const m of [this.corpo, this.tampa, this.miolo]) m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ carne: bandeja do mercado e pote fechado
export function bandejaCarne() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.2, 0.025, 0.14), mat('#f7f7f2', { rugosidade: 0.9 }), [0, 0.0125, 0]));
  const carne = malha(deformar(new THREE.BoxGeometry(0.16, 0.04, 0.1, 4, 1, 3), (x, y, z) => [x, y * (1 - 2 * (x * x + z * z)), z]), mat('#c0392b', { rugosidade: 0.6 }), [0, 0.045, 0]);
  g.add(carne);
  g.add(malha(new THREE.BoxGeometry(0.205, 0.075, 0.145), mat('#e8f4ff', { rugosidade: 0.05, opacidade: 0.28, depthWrite: false }), [0, 0.04, 0]));
  // poça de caldo no plástico
  g.add(malha(new THREE.BoxGeometry(0.07, 0.003, 0.05), mat('#8e1c12', { rugosidade: 0.1 }), [0.05, 0.027, 0.03]));
  g.userData = { pega: [0.1, 0.03, 0], ponta: [0.1, 0.0, 0.06] };
  return g;
}
export function poteCarne() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.21, 0.08, 0.15), mat('#eef6fa', { rugosidade: 0.2, opacidade: 0.6, depthWrite: false }), [0, 0.04, 0]));
  g.add(malha(new THREE.BoxGeometry(0.16, 0.04, 0.1), mat('#c0392b', { rugosidade: 0.6 }), [0, 0.025, 0]));
  g.add(malha(new THREE.BoxGeometry(0.22, 0.018, 0.16), mat('#e8402f', { rugosidade: 0.4 }), [0, 0.089, 0]));
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.03, 0.012, 0.02), mat('#e8402f'), [0, 0.085, s * 0.085]));
  g.userData = { pega: [0.105, 0.05, 0] };
  return g;
}
/** Pudim (comida pronta) num pratinho. */
export function pudim() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.09, 0.08, 0.012, 20), mat('#ffffff', { rugosidade: 0.3 }), [0, 0.006, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.05, 0.065, 0.06, 18), mat('#f2c35b', { rugosidade: 0.4 }), [0, 0.042, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.052, 0.05, 0.012, 18), mat('#8a4a12', { rugosidade: 0.2 }), [0, 0.078, 0]));
  const mancha = malha(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 12), mat('#8e1c12', { rugosidade: 0.1 }), [0.015, 0.086, 0.01]);
  g.add(mancha);
  g.userData = { mancha };
  return g;
}
/** Caixa de leite e frios (queijo e presunto em pacote). */
export function leite() {
  const g = grupo([malha(new THREE.BoxGeometry(0.07, 0.17, 0.07), mat('#ffffff', { rugosidade: 0.5 }), [0, 0.085, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.072, 0.05, 0.072), mat('#2f7fe0'), [0, 0.11, 0]));
  g.add(malha(new THREE.ConeGeometry(0.05, 0.04, 4), mat('#ffffff'), [0, 0.19, 0], [0, Math.PI / 4, 0]));
  g.userData = { pega: [0.035, 0.09, 0] };
  return g;
}
export function frios() {
  const g = grupo([malha(new THREE.BoxGeometry(0.13, 0.03, 0.09), mat('#ffd23f', { rugosidade: 0.5 }), [0, 0.015, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.13, 0.025, 0.09), mat('#ff9aa8', { rugosidade: 0.5 }), [0, 0.043, 0]));
  g.add(malha(new THREE.BoxGeometry(0.135, 0.06, 0.095), mat('#e8f4ff', { opacidade: 0.3, depthWrite: false }), [0, 0.03, 0]));
  g.userData = { pega: [0.065, 0.03, 0] };
  return g;
}

// ================================================================ botão sem números (intensidade de frio)
export function botao() {
  const g = grupo();
  const { tex } = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2); x.fill();
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (0.8 + 1.4 * (i / 20));
      x.strokeStyle = `hsl(205, 90%, ${85 - i * 2.6}%)`; x.lineWidth = 34;
      x.beginPath(); x.arc(w / 2, h / 2, w * 0.4, a, a + 0.08); x.stroke();
    }
    escreve(x, '❄', w * 0.82, h * 0.18, h * 0.12, '#1f5fbf', null, 900);
    escreve(x, 'MAIS FRIO', w * 0.62, h * 0.8, h * 0.06, '#1f5fbf', null, 900);
  });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  g.add(face);
  const giro = grupo([], [0, 0, 0.004]);
  giro.add(malha(new THREE.CylinderGeometry(0.028, 0.03, 0.02, 20), mat('#2b2b2b', { rugosidade: 0.5 }), [0, 0, 0.01], [Math.PI / 2, 0, 0]));
  giro.add(malha(new THREE.BoxGeometry(0.006, 0.03, 0.004), mat('#ffd23f', { emissivo: '#ffd23f', brilho: 0.4 }), [0, 0.016, 0.022]));
  g.add(giro);
  g.userData = { giro, pega: [0, 0, 0.03] };
  /** k 0 = meio (uso normal), 1 = mais frio */
  g.userData.ajusta = (k) => { giro.rotation.z = -Math.PI * 0.0 - 0.9 * clamp(k); };
  return g;
}

// ================================================================ folha de papel
export function folha() {
  const m = malha(new THREE.BoxGeometry(0.21, 0.297, 0.0015), mat('#fff3a0', { rugosidade: 0.9 }), [0, 0, 0]);
  return grupo([m]);
}

// ================================================================ dez pessoinhas (n acesas), presa à tela
export function pessoinhas() {
  const larg = 0.62, alt = 0.17;
  const ct = canvasTex(1024, Math.round(1024 * alt / larg), () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false; m.userData.larg = larg;
  let ch = -1;
  m.userData.set = (n) => {
    const k = Math.round(n * 10) / 10; if (k === ch) return; ch = k;
    ct.redesenhar((x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0.92)'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 30); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke();
      for (let i = 0; i < 10; i++) {
        const cx = w * (0.07 + i * 0.096), on = i < Math.floor(k), part = i === Math.floor(k) ? k - Math.floor(k) : 0;
        x.fillStyle = on ? '#e0261b' : part > 0 ? `rgba(224,38,27,${part})` : '#c9ced4';
        x.beginPath(); x.arc(cx, h * 0.33, h * 0.12, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.roundRect(cx - h * 0.14, h * 0.5, h * 0.28, h * 0.34, h * 0.1); x.fill();
      }
    });
  };
  m.userData.set(0);
  return m;
}

// ================================================================ fatia de presunto (macro da listéria)
export function presunto(R = 1.4) {
  const g = grupo([malha(new THREE.CylinderGeometry(R, R, 0.14, 40), mat('#f4a1a8', { rugosidade: 0.7 }), [0, 0, 0])]);
  g.add(malha(new THREE.TorusGeometry(R, 0.07, 6, 40), mat('#f7d7d0', { rugosidade: 0.7 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = R * 0.75 * Math.sqrt((i * 0.618) % 1); g.add(malha(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 8), mat('#fbe3e0'), [Math.cos(a) * r, 0.005, Math.sin(a) * r])); }
  return g;
}

// ================================================================ setas de ar frio (instanciadas)
export class SetasAr {
  constructor(cena, n = 14) {
    this.n = n;
    this.m = instanciado(new THREE.ConeGeometry(0.018, 0.05, 6).rotateZ(-Math.PI / 2), mat('#3fa9ff', { emissivo: '#3fa9ff', brilho: 0.6 }), n);
    this.m.renderOrder = 10; cena.add(this.m);
    this.q = new THREE.Quaternion(); this.X = new THREE.Vector3(1, 0, 0); this.d = new THREE.Vector3();
  }
  /** trilhas: lista de [A,B] (pontos); bloqueio(i) = fração onde a seta para (1 = passa) */
  set(t, trilhas, vis, bloqueio = () => 1) {
    for (let i = 0; i < this.n; i++) {
      const tr = trilhas[i % trilhas.length];
      if (!vis || !tr) { this.m.setMatrixAt(i, ZERO); continue; }
      const [A, B] = tr;
      let f = (t * 0.8 + i * 0.37) % 1;
      const lim = bloqueio(i % trilhas.length);
      if (f > lim) f = lim;
      const x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f), z = lerp(A[2], B[2], f);
      this.q.setFromUnitVectors(this.X, this.d.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize());
      poe(this.m, i, x, y, z, 1, 1, 1, this.q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
