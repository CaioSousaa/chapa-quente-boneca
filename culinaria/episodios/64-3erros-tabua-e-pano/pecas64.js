// Ep. 64 (linha D, "3 erros na tábua e no pano"): peças. Cópias diretas do ep. 60: capaApostila, pilula, cardNumero, ilha.
// Novas: Tabua (madeira riscada ou plástico de cor), frango cru, esponja, pano, prato, casinhas (10 ou 53, n acesas),
// sulco em corte (macro).
import { THREE, mat, malha, grupo, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO } from './efeitos.js';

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

export function ilha({ L = 1.8, P = 0.72, A = 0.92 } = {}) {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(L, A - 0.06, P - 0.04), mat('#33b5a5', { rugosidade: 0.6 }), [0, (A - 0.06) / 2, 0]));
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.BoxGeometry(L / 3 - 0.03, A - 0.2, 0.02), mat('#3fc7b6', { rugosidade: 0.55 }), [-L / 3 + (L / 3) * i, (A - 0.06) / 2, P / 2 - 0.01]));
  g.add(malha(new THREE.BoxGeometry(L + 0.04, 0.06, P + 0.04), mat('#f7f2ea', { rugosidade: 0.45 }), [0, A - 0.03, 0]));
  return g;
}


// ================================================================ tábuas
/** Tábua: cor da madeira ou do plástico; riscada = sulcos escuros fundos. Topo em y = 0.02. pega = borda da direita. */
export function tabua({ cor = '#c98a4b', L = 0.34, P = 0.24, riscada = false } = {}) {
  const g = grupo([malha(new THREE.BoxGeometry(L, 0.02, P), mat(cor, { rugosidade: 0.7 }), [0, 0.01, 0])]);
  if (riscada) {
    const ESC = mat('#3b2412', { rugosidade: 1 });
    for (let i = 0; i < 14; i++) {
      const a = ruido(i, 1) * 0.6, len = L * (0.35 + 0.45 * Math.abs(ruido(i, 2)));
      g.add(malha(new THREE.BoxGeometry(len, 0.002, 0.004 + 0.003 * Math.abs(ruido(i, 4))), ESC, [ruido(i, 3) * L * 0.25, 0.0205, ruido(i, 5) * P * 0.4], [0, a, 0]));
    }
    for (let i = 0; i < 6; i++) g.add(malha(new THREE.CircleGeometry(0.012 + 0.01 * Math.abs(ruido(i, 7)), 8).rotateX(-Math.PI / 2), mat('#5a3a1e', { rugosidade: 1 }), [ruido(i, 8) * L * 0.4, 0.0207, ruido(i, 9) * P * 0.4]));
  }
  g.userData = { pega: [L / 2, 0.01, 0], topo: 0.02, L, P };
  return g;
}

// ================================================================ comida
export function frango() {
  const geo = deformar(new THREE.IcosahedronGeometry(0.05, 1), (x, y, z, i) => [x * 1.5 * (1 + 0.1 * ruido(i, 1)), y * 0.45, z * (1 + 0.12 * ruido(i, 2))]);
  const g = grupo([malha(geo, mat('#f2b6a8', { rugosidade: 0.45 }), [0, 0.022, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.03, 0.004, 0.012), mat('#ffe2d8'), [0.02, 0.043, 0.01], [0, 0.4, 0]));
  return g;
}
export function prato() { return grupo([malha(new THREE.CylinderGeometry(0.1, 0.085, 0.014, 22), mat('#ffffff', { rugosidade: 0.3 }), [0, 0.007, 0])]); }
export function saladeira() {
  const perfil = [[0, 0], [0.06, 0], [0.11, 0.05], [0.12, 0.08], [0.112, 0.08], [0.1, 0.05], [0.055, 0.008], [0, 0.008]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#7cc46b', { rugosidade: 0.4, dupla: true }))]);
  for (let i = 0; i < 8; i++) g.add(malha(new THREE.IcosahedronGeometry(0.03, 0), mat(i % 2 ? '#5fae3e' : '#8fd36b', { rugosidade: 0.6 }), [ruido(i, 1) * 0.05, 0.05, ruido(i, 2) * 0.05], undefined, [1, 0.4, 1]));
  return g;
}

// ================================================================ esponja e pano
export function esponja(cor = '#ffd23f') {
  const g = grupo([malha(new THREE.BoxGeometry(0.09, 0.03, 0.06), mat(cor, { rugosidade: 1 }), [0, 0.015, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.09, 0.012, 0.06), mat('#2f8f4e', { rugosidade: 1 }), [0, 0.036, 0]));
  g.userData = { pega: [0, 0.03, 0] };
  return g;
}
export function pano() {
  const geo = deformar(new THREE.BoxGeometry(0.13, 0.012, 0.1, 6, 1, 5), (x, y, z) => [x, y + 0.008 * Math.sin(x * 60) * Math.cos(z * 50), z]);
  const g = grupo([malha(geo, mat('#b9b39c', { rugosidade: 1 }), [0, 0.008, 0])]);
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.CircleGeometry(0.012 + 0.006 * Math.abs(ruido(i, 1)), 8).rotateX(-Math.PI / 2), mat('#7d6f4a'), [ruido(i, 2) * 0.05, 0.016, ruido(i, 3) * 0.04]));
  g.userData = { pega: [0, 0.015, 0] };
  return g;
}

// ================================================================ casinhas (presas à tela): total e acesas
export function casinhas(total = 10) {
  const larg = 0.66, alt = total > 10 ? 0.42 : 0.17;
  const ct = canvasTex(1024, Math.round(1024 * alt / larg), () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false; m.userData.larg = larg;
  let ch = -1;
  m.userData.set = (n) => {
    const k = Math.round(n * 10) / 10; if (k === ch) return; ch = k;
    ct.redesenhar((x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0.93)'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 30); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke();
      const cols = total > 10 ? 11 : 10, rows = Math.ceil(total / cols);
      const cw = (w - 40) / cols, rh = (h - 30) / rows;
      for (let i = 0; i < total; i++) {
        const cx = 20 + cw * (i % cols + 0.5), cy = 15 + rh * (Math.floor(i / cols) + 0.55), s = Math.min(cw, rh) * 0.36;
        const on = i < Math.floor(k), part = i === Math.floor(k) ? k - Math.floor(k) : 0;
        x.fillStyle = on ? '#e0261b' : part > 0 ? `rgba(224,38,27,${part})` : '#c9ced4';
        x.beginPath(); x.moveTo(cx - s, cy); x.lineTo(cx, cy - s); x.lineTo(cx + s, cy); x.closePath(); x.fill();
        x.fillRect(cx - s * 0.75, cy, s * 1.5, s * 0.95);
      }
    });
  };
  m.userData.set(0);
  return m;
}

// ================================================================ macro: corte do sulco (V) com caldo e bactérias
export function sulcoCorte() {
  const g = grupo();
  const MAD = mat('#c98a4b', { rugosidade: 0.8 });
  const s = new THREE.Shape();
  s.moveTo(-2.2, -0.9); s.lineTo(2.2, -0.9); s.lineTo(2.2, 0.6); s.lineTo(0.35, 0.6); s.lineTo(0, -0.35); s.lineTo(-0.35, 0.6); s.lineTo(-2.2, 0.6); s.closePath();
  g.add(malha(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }), MAD, [0, 0, -0.8]));
  const c = new THREE.Shape(); c.moveTo(-0.2, 0.18); c.lineTo(0.2, 0.18); c.lineTo(0, -0.32); c.closePath();
  const caldo = malha(new THREE.ExtrudeGeometry(c, { depth: 0.8, bevelEnabled: false }), mat('#a3542a', { rugosidade: 0.15, opacidade: 0.85 }), [0, 0, -0.8]);
  g.add(caldo);
  g.userData = { caldo };
  return g;
}
