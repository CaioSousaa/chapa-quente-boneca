// Ep. 61 (Você conhece alguém que acredita na regra dos cinco segundos?): peças. Ajudantes copiados do Ep. 59.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO, qEuler } from './efeitos.js';

const C = new THREE.Color();

/** Plano com textura de canvas (face +z), sem sombra. o.topo: desenha por cima de tudo (preso à tela). */
export function painel(larg, alt, desenhar, px = 512, o = {}) {
  const ct = canvasTex(px, Math.round((px * alt) / larg), desenhar);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({
    map: ct.tex, toneMapped: false, transparent: true, side: THREE.DoubleSide,
    depthTest: !o.topo, depthWrite: !o.topo,
  }));
  if (o.topo) m.renderOrder = o.ordem ?? 14;
  m.castShadow = false;
  m.userData.ct = ct; m.userData.larg = larg; m.userData.alt = alt;
  return m;
}

/** Texto fixo no topo: "VOCÊ FAZ ISSO?" em vermelho e o hábito em branco, numa faixa escura. */
export function topoFixo(habito = 'CHEIRAR A COMIDA PRA VER SE ESTRAGOU') {
  return painel(0.9, 0.2, (x, w, h) => {
    x.fillStyle = 'rgba(12,12,16,0.72)';
    x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.16); x.fill();
    escreve(x, 'VOCÊ FAZ ISSO?', w / 2, h * 0.34, h * 0.3, '#ff3b2f', '#000000', 900, w * 0.9);
    escreve(x, habito, w / 2, h * 0.72, h * 0.19, '#ffffff', '#000000', 900, w * 0.92);
  }, 1024, { topo: true, ordem: 15 });
}

/** Etiqueta curta (fonte, prazo). */
export function pilula(texto, o = {}) {
  const larg = o.larg ?? 0.4, alt = o.alt ?? 0.09;
  return painel(larg, alt, (x, w, h) => {
    x.fillStyle = o.fundo ?? '#ffd23f';
    x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, h * 0.3); x.fill();
    x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, texto, w / 2, h / 2 + 2, h * 0.5, o.cor ?? '#1b1b1b', null, 900, w * 0.88);
  }, 768, { topo: true });
}

/** Bloco do aprendizado: todas as linhas de uma vez. */
export function blocoAprendi(linhas) {
  const larg = 0.86, alt = 0.1 + 0.11 * linhas.length;
  return painel(larg, alt, (x, w, h) => {
    x.fillStyle = '#ffffff';
    x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 40); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#1b1b1b'; x.stroke();
    const lh = (h - 60) / linhas.length;
    linhas.forEach(([txt, cor], i) => escreve(x, txt, w / 2, 30 + lh * (i + 0.5) + 4, lh * 0.5, cor, null, 900, w * 0.86));
  }, 1024, { topo: true });
}

/** Etiqueta de data (colada na tampa). */
export function etiqueta(texto, fundo = '#ffffff', cor = '#1b1b1b') {
  return painel(0.1, 0.045, (x, w, h) => {
    x.fillStyle = fundo; x.fillRect(0, 0, w, h);
    x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.strokeRect(3, 3, w - 6, h - 6);
    escreve(x, texto, w / 2, h / 2 + 2, h * 0.55, cor, null, 900, w * 0.9);
  }, 256);
}

/** Bactérias de deterioração: verdes, enrugadas. */
export class Verdes {
  constructor(cena, n) {
    this.n = n;
    this.m = instanciado(tremer(new THREE.IcosahedronGeometry(1, 1), 0.18, 7), mat('#ffffff', { rugosidade: 0.85 }), n);
    for (let i = 0; i < n; i++) this.m.setColorAt(i, C.set(i % 3 ? '#7ed957' : '#5fbf3a'));
    cena.add(this.m);
  }
  set(t, centro, raio, tam, vis = 1) {
    for (let i = 0; i < this.n; i++) {
      if (vis <= 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = ruido(i, 1) * Math.PI, d = raio * Math.sqrt(Math.abs(ruido(i, 3)));
      const x = centro[0] + Math.cos(a) * d + 0.04 * Math.sin(t * 1.3 + i);
      const y = centro[1] + ruido(i, 2) * raio * 0.35 + 0.04 * Math.cos(t * 1.1 + i * 1.7);
      const z = centro[2] + Math.sin(a) * d * 0.6;
      const s = tam * vis * (0.8 + 0.3 * Math.abs(ruido(i, 4)));
      poe(this.m, i, x, y, z, s, s * 0.85, s, qEuler(t * 0.4 + i, i * 0.7, i * 2));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Bactérias que causam doença: vermelhas, lisas (bastão). pos(i) devolve [x,y,z,escala] ou null. */
export class Vermelhas {
  constructor(cena, n) {
    this.n = n;
    this.m = instanciado(new THREE.CapsuleGeometry(0.35, 1, 6, 12), mat('#ffffff', { rugosidade: 0.35 }), n);
    for (let i = 0; i < n; i++) this.m.setColorAt(i, C.set(i % 2 ? '#ff4d5e' : '#e8344a'));
    cena.add(this.m);
  }
  set(t, pos) {
    for (let i = 0; i < this.n; i++) {
      const p = pos(i);
      if (!p || p[3] <= 0.001) { this.m.setMatrixAt(i, ZERO); continue; }
      poe(this.m, i, p[0], p[1], p[2], p[3], p[3], p[3], qEuler(0.4 * Math.sin(t + i), i * 0.9, Math.PI / 2 + 0.5 * Math.sin(t * 0.7 + i * 2)));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  /** Nuvem parada com leve agitação. */
  nuvem(t, centro, raio, tam, vis = 1) {
    this.set(t, (i) => {
      if (vis <= 0.01) return null;
      const a = ruido(i, 5) * Math.PI, d = raio * Math.sqrt(Math.abs(ruido(i, 6)));
      return [centro[0] + Math.cos(a) * d + 0.03 * Math.sin(t * 1.5 + i), centro[1] + ruido(i, 7) * raio * 0.35 + 0.03 * Math.cos(t * 1.2 + i), centro[2] + Math.sin(a) * d * 0.6, tam * vis];
    });
  }
}

/** Capa da apostila (preso à tela). */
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

// ================================================================ Ep. 61
/** Fatia de melancia (triângulo com casca verde, polpa vermelha, sementes). Base em y = 0, deitada. molhada(k). */
export function fatiaMelancia(esc = 1) {
  const g = grupo();
  const forma = new THREE.Shape();
  forma.moveTo(-0.11, 0); forma.absarc(0, 0, 0.11, Math.PI, 0, true); forma.lineTo(0, -0.0); forma.lineTo(-0.11, 0);
  const tri = new THREE.Shape(); tri.moveTo(-0.11, 0); tri.lineTo(0.11, 0); tri.lineTo(0, 0.13); tri.lineTo(-0.11, 0);
  const ext = (s, prof, cor, z) => { const m = malha(new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false }), mat(cor, { rugosidade: 0.35 })); m.position.z = z; return m; };
  const polpa = ext(tri, 0.035, '#ff4f5e', 0);
  g.add(polpa);
  g.add(malha(new THREE.BoxGeometry(0.226, 0.016, 0.037), mat('#2f9a3f', { rugosidade: 0.5 }), [0, -0.008, 0.0175]));
  g.add(malha(new THREE.BoxGeometry(0.222, 0.008, 0.036), mat('#d9f2b0', { rugosidade: 0.6 }), [0, 0.003, 0.0175]));
  for (let i = 0; i < 6; i++) g.add(malha(new THREE.SphereGeometry(0.006, 5, 4), mat('#1b1b1b'), [-0.05 + (i % 3) * 0.05, 0.04 + Math.floor(i / 3) * 0.035, 0.037], undefined, [0.7, 1.2, 0.4]));
  // deitada no chão: o triângulo fica de pé com a casca embaixo
  g.scale.setScalar(esc);
  return g;
}
/** Bala de goma (ursinho simplificado). */
export function balaGoma(cor = '#ffb020') {
  const m = mat(cor, { rugosidade: 0.2, opacidade: 0.92 });
  return grupo([
    malha(new THREE.SphereGeometry(0.03, 10, 8), m, [0, 0.03, 0], undefined, [1, 1.15, 0.8]),
    malha(new THREE.SphereGeometry(0.02, 10, 8), m, [0, 0.072, 0]),
    malha(new THREE.SphereGeometry(0.009, 6, 5), m, [-0.014, 0.088, 0]), malha(new THREE.SphereGeometry(0.009, 6, 5), m, [0.014, 0.088, 0]),
  ]);
}
/** Fatia de pão (com manteiga opcional). */
export function fatiaPao(manteiga = false) {
  const g = grupo([malha(new THREE.BoxGeometry(0.12, 0.018, 0.11), mat('#f3dca6', { rugosidade: 0.9 }), [0, 0.009, 0]), malha(new THREE.BoxGeometry(0.126, 0.02, 0.116), mat('#b97a3a', { rugosidade: 0.9 }), [0, 0.0085, 0])]);
  g.children[1].scale.set(1, 0.9, 1);
  if (manteiga) g.add(malha(new THREE.BoxGeometry(0.1, 0.004, 0.09), mat('#ffe57a', { rugosidade: 0.4 }), [0, 0.02, 0]));
  return g;
}
/** Textura de chão por tipo. */
export function texChao(tipo, px = 256) {
  return canvasTex(px, px, (x, w, h) => {
    if (tipo === 'piso') { x.fillStyle = '#f2f2ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9c9c2'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }
    else if (tipo === 'inox') { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d7dde2'); g.addColorStop(0.5, '#f4f7f9'); g.addColorStop(1, '#c3cbd2'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(0, i * h / 30); x.lineTo(w, i * h / 30 + 4); x.stroke(); } }
    else if (tipo === 'madeira') { x.fillStyle = '#c08a52'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9c6a38'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, i * h / 8); x.bezierCurveTo(w * 0.3, i * h / 8 + 10, w * 0.6, i * h / 8 - 10, w, i * h / 8 + 4); x.stroke(); } }
    else { x.fillStyle = '#7a8fc2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? '#6a7fb4' : '#8a9fd2'; x.fillRect(((i * 73) % 251) / 251 * w, ((i * 151) % 241) / 241 * h, 3, 3); } }
  }).tex;
}
/** Quadrado de chão (amostra) com textura, base em y = 0. */
export function amostra(tipo, lado = 0.4) {
  const t = texChao(tipo);
  const m = malha(new THREE.BoxGeometry(lado, 0.02, lado), [mat('#9aa2ab'), mat('#9aa2ab'), new THREE.MeshStandardMaterial({ map: t, roughness: tipo === 'inox' ? 0.25 : 0.8, metalness: tipo === 'inox' ? 0.4 : 0 }), mat('#9aa2ab'), mat('#9aa2ab'), mat('#9aa2ab')], [0, 0.01, 0]);
  return m;
}
/** Chão grande com textura repetida (piso). */
export function chaoPiso(larg, prof, tipo = 'piso', rep = 6) {
  const t = texChao(tipo, 256); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep * prof / larg);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, prof).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
  m.receiveShadow = true; m.position.y = 0.001;
  return m;
}
/** Barra vertical de "quanto passou" (0..1). set(k). Base em y = 0. */
export class Barra {
  constructor(cor) {
    this.g = grupo();
    this.m = malha(new THREE.BoxGeometry(0.12, 1, 0.12).translate(0, 0.5, 0), mat(cor, { rugosidade: 0.5 }));
    this.g.add(this.m);
    this.set(0.01);
  }
  set(k) { this.m.scale.y = Math.max(0.005, k); }
}
/** Balança de dois pratos. inclina(a) em radianos (+ desce o prato da direita). */
export class Balanca {
  constructor() {
    this.g = grupo();
    const M = mat('#8e9aa6', { metal: 0.5, rugosidade: 0.35 });
    this.g.add(malha(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 16), M, [0, 0.025, 0]));
    this.g.add(malha(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), M, [0, 0.38, 0]));
    this.braco = grupo([], [0, 0.73, 0]);
    this.braco.add(malha(new THREE.BoxGeometry(0.9, 0.025, 0.03), M));
    this.g.add(this.braco);
    this.pratos = [-1, 1].map((s) => { const p = grupo([malha(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 16), mat('#d9e1e7', { metal: 0.3, rugosidade: 0.3 }))]); this.g.add(p); p.userData.s = s; return p; });
    this.cordas = [-1, 1].map(() => { const c = malha(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), M); this.g.add(c); return c; });
    this.inclina(0);
  }
  inclina(a) {
    this.braco.rotation.z = -a;
    this.pratos.forEach((p, i) => {
      const s = p.userData.s, x = s * 0.42 * Math.cos(a), y = 0.73 - s * 0.42 * Math.sin(a);
      p.position.set(x, y - 0.28, 0);
      const c = this.cordas[i]; c.position.set(x, y - 0.14, 0); c.scale.y = 0.28;
    });
  }
}
/** Gotinha d'água. */
export function gotinha(tam = 0.1) {
  const geo = new THREE.SphereGeometry(1, 14, 10); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * 0.55; p.setX(i, p.getX(i) * k * (1 - y * 0.4)); p.setZ(i, p.getZ(i) * k * (1 - y * 0.4)); p.setY(i, y * 1.5); } }
  geo.computeVertexNormals();
  const m = malha(geo, mat('#7cc8ff', { rugosidade: 0.1, opacidade: 0.85 })); m.scale.setScalar(tam);
  return m;
}
