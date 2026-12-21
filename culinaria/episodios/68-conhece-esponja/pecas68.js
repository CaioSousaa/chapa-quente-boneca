// Ep. 68 (esponja de um mês): peças. Ajudantes copiados dos Eps. 59, 61 e 63.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO, qEuler } from './efeitos.js';
import { Cozinheira } from './modelos.js';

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


// ================================================================ Ep. 63
const C3 = new THREE.Color();
/** Bife/peça de carne congelada (base em y = 0). gelo(k) 1 = congelada (branca, com cristais); 0 = crua. casca(k) acinzenta/umedece. */
export class Carne {
  constructor(L = 0.16, A = 0.035, P = 0.11) {
    this.L = L; this.A = A; this.P = P;
    this.g = grupo();
    this.mt = mat('#c4353a', { rugosidade: 0.55 }).clone();
    this.m = malha(tremer(new THREE.BoxGeometry(L, A, P, 3, 1, 3), 0.004, 9, [1, 0.5, 1]), this.mt, [0, A / 2, 0]);
    this.g.add(this.m);
    this.mtG = mat('#eef7ff', { rugosidade: 0.2, opacidade: 0.75 }).clone();
    this.geloM = malha(new THREE.BoxGeometry(L * 1.04, A * 1.12, P * 1.04), this.mtG, [0, A / 2, 0]);
    this.geloM.castShadow = false;
    this.g.add(this.geloM);
    this.cristais = instanciado(new THREE.OctahedronGeometry(1, 0), mat('#ffffff', { rugosidade: 0.1, emissivo: '#ffffff', brilho: 0.2 }), 14);
    for (let i = 0; i < 14; i++) poe(this.cristais, i, ruido(i, 1) * L * 0.45, A * 1.08, ruido(i, 2) * P * 0.42, 0.006 + 0.003 * Math.abs(ruido(i, 3)), 0.004, 0.006, qEuler(0, ruido(i, 4) * 3, 0));
    this.cristais.instanceMatrix.needsUpdate = true;
    this.g.add(this.cristais);
    this.estado(1, 0);
  }
  estado(gelo, casca = 0) {
    this.mtG.opacity = 0.75 * gelo; this.geloM.visible = gelo > 0.02; this.cristais.visible = gelo > 0.3;
    this.mt.color.set('#c4353a').lerp(C3.set('#9a6c6c'), casca);
  }
}
/** Bandeja de isopor (base em y = 0). */
export function bandeja(L = 0.24, P = 0.17) {
  const M = mat('#f6f6f2', { rugosidade: 0.9 });
  const g = grupo([malha(new THREE.BoxGeometry(L, 0.008, P), M, [0, 0.004, 0])]);
  for (const s of [-1, 1]) { g.add(malha(new THREE.BoxGeometry(L, 0.02, 0.008), M, [0, 0.012, s * P / 2])); g.add(malha(new THREE.BoxGeometry(0.008, 0.02, P), M, [s * L / 2, 0.012, 0])); }
  return g;
}
/** Prato fundo (base em y = 0). */
export function pratoFundo(r = 0.12) {
  const perfil = [[0, 0], [r * 0.55, 0], [r * 0.62, 0.008], [r, 0.04], [r * 0.97, 0.042], [r * 0.58, 0.012], [0, 0.012]];
  return grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 24), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
}
/** Micro-ondas (base em y = 0, frente +z). botao (ponto local), tela(texto). */
export function microondas() {
  const g = grupo();
  const C = mat('#e9edf0', { rugosidade: 0.4 });
  const IN = mat('#f4f6f8', { rugosidade: 0.5 });
  // caixa oca: topo, base, fundo, laterais; a cavidade fica aberta na frente (atrás do vidro)
  g.add(malha(new THREE.BoxGeometry(0.5, 0.02, 0.36), C, [0, 0.29, 0]));
  g.add(malha(new THREE.BoxGeometry(0.5, 0.02, 0.36), C, [0, 0.01, 0]));
  g.add(malha(new THREE.BoxGeometry(0.5, 0.3, 0.02), C, [0, 0.15, -0.17]));
  g.add(malha(new THREE.BoxGeometry(0.02, 0.3, 0.36), C, [-0.24, 0.15, 0]));
  g.add(malha(new THREE.BoxGeometry(0.13, 0.3, 0.36), C, [0.185, 0.15, 0]));
  g.add(malha(new THREE.BoxGeometry(0.33, 0.005, 0.32), IN, [-0.06, 0.022, 0]));
  const vidro = malha(new THREE.BoxGeometry(0.36, 0.26, 0.01), mat('#2b3640', { rugosidade: 0.1, opacidade: 0.55 }), [-0.06, 0.15, 0.181]);
  vidro.castShadow = false; g.add(vidro);
  g.add(malha(new THREE.BoxGeometry(0.11, 0.26, 0.01), mat('#cfd6dc', { rugosidade: 0.4 }), [0.18, 0.15, 0.181]));
  const tela = painel(0.09, 0.035, () => {}, 256);
  tela.position.set(0.18, 0.24, 0.187); g.add(tela);
  const botao = malha(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12), mat('#2fbf4f', { emissivo: '#2fbf4f', brilho: 0.3 }), [0.18, 0.12, 0.19], [Math.PI / 2, 0, 0]);
  g.add(botao);
  let at = null;
  const set = (txt) => { if (txt === at) return; at = txt; tela.userData.ct.redesenhar((x, w, h) => { x.fillStyle = '#10221a'; x.fillRect(0, 0, w, h); escreve(x, txt, w / 2, h / 2 + 3, h * 0.5, '#7dff9c', null, 800, w * 0.92); }); };
  set('0:00');
  return { g, set, vidro, botao: [0.18, 0.12, 0.2], prato: [-0.06, 0.025, 0.02] };
}
/** Balança de cozinha com visor. */
export function balancaCozinha(txt = '500 g') {
  const g = grupo([malha(new THREE.BoxGeometry(0.22, 0.04, 0.2), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.02, 0]), malha(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 20), mat('#cfd6dc', { metal: 0.4, rugosidade: 0.3 }), [0, 0.045, -0.01])]);
  const v = painel(0.08, 0.03, (x, w, h) => { x.fillStyle = '#10221a'; x.fillRect(0, 0, w, h); escreve(x, txt, w / 2, h / 2 + 3, h * 0.6, '#7dff9c', null, 800); }, 256);
  v.position.set(0, 0.022, 0.101); g.add(v);
  return g;
}
/** Bacia de água quente (base em y = 0). */
export function bacia(r = 0.16) {
  const perfil = [[0, 0], [r * 0.8, 0], [r, 0.1], [r * 0.97, 0.102], [r * 0.78, 0.006], [0, 0.006]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 24), mat('#4aa3e0', { rugosidade: 0.4, dupla: true }))]);
  const agua = malha(new THREE.CircleGeometry(r * 0.93, 24).rotateX(-Math.PI / 2), mat('#bfe6ff', { rugosidade: 0.05, opacidade: 0.8 }), [0, 0.085, 0]);
  agua.castShadow = false; g.add(agua);
  return g;
}
/** Corte da carne no macro: frente com o mapa de cor (miolo azul de gelo, casca que esquenta). set(kCasca, kMiolo). */
export function corteCarne(L = 3.2, A = 1.3, P = 1.8) {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(L, A, P), mat('#b8323a', { rugosidade: 0.6 }), [0, A / 2, -P / 2]));
  const frente = painel(L, A, () => {}, 1024);
  frente.position.set(0, A / 2, 0.003); g.add(frente);
  let chave = '';
  g.userData.set = (kc, km = 0) => {
    const k = `${Math.round(kc * 20)},${Math.round(km * 20)}`;
    if (k === chave) return; chave = k;
    frente.userData.ct.redesenhar((x, w, h) => {
      const casca = `rgb(${Math.round(110 + 145 * kc)},${Math.round(150 - 90 * kc)},${Math.round(230 - 180 * kc)})`;
      x.fillStyle = casca; x.fillRect(0, 0, w, h);
      const m = 0.16 + 0.04 * km;
      const g2 = x.createRadialGradient(w / 2, h / 2, h * 0.05, w / 2, h / 2, h * 0.42);
      g2.addColorStop(0, '#e8f6ff'); g2.addColorStop(0.7, '#9fd0ff'); g2.addColorStop(1, casca);
      x.fillStyle = g2; x.beginPath(); x.roundRect(w * m, h * 0.2, w * (1 - 2 * m), h * 0.6, h * 0.25); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.6)'; x.lineWidth = 4;
      for (let i = 0; i < 8; i++) { const cx = w * (0.3 + 0.06 * i), cy = h * (0.4 + 0.08 * Math.sin(i)); x.beginPath(); x.moveTo(cx - 12, cy); x.lineTo(cx + 12, cy); x.moveTo(cx, cy - 12); x.lineTo(cx, cy + 12); x.stroke(); }
    });
  };
  g.userData.set(0, 0);
  return g;
}
/** Poça de suco (disco) que cresce. set(k). */
export function poca() {
  const m = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), mat('#d96a72', { rugosidade: 0.1, opacidade: 0.8 }));
  m.castShadow = false;
  m.userData.set = (k, r = 0.12) => { m.visible = k > 0.01; m.scale.set(r * k, 1, r * 0.75 * k); };
  return m;
}

/** Gotinha d'água. */
export function gotinha(tam = 0.1) {
  const geo = new THREE.SphereGeometry(1, 14, 10); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * 0.55; p.setX(i, p.getX(i) * k * (1 - y * 0.4)); p.setZ(i, p.getZ(i) * k * (1 - y * 0.4)); p.setY(i, y * 1.5); } }
  geo.computeVertexNormals();
  const m = malha(geo, mat('#7cc8ff', { rugosidade: 0.1, opacidade: 0.85 })); m.scale.setScalar(tam);
  return m;
}

// ================================================================ Ep. 68
/**
 * Pessoa genérica (a partir da Cozinheira): sem chapéu nem rabo de cavalo, com olhos, sobrancelha e boca.
 * o.camisa, o.calca, o.pele, o.cabelo; o.bone (cor) põe um boné; o.avental (cor).
 */
export class Gente extends Cozinheira {
  constructor(o = {}) {
    super();
    const troca = { '#fbfaf6': o.camisa ?? '#4f8fd6', '#2f3542': o.calca ?? '#3b4a6b', '#d9a27a': o.pele ?? '#c98d64', '#4a2716': o.cabelo ?? '#2b1a10', '#e8402f': o.avental ?? (o.camisa ?? '#4f8fd6'), '#e8352b': o.gola ?? (o.camisa ?? '#4f8fd6') };
    this.corpo.traverse((m) => {
      if (!m.isMesh || !m.material?.color) return;
      const hex = '#' + m.material.color.getHexString();
      if (troca[hex]) m.material = mat(troca[hex], { rugosidade: 0.85, dupla: m.material.side === THREE.DoubleSide });
    });
    for (const c of this.cab.g.children) {
      const p = c.position;
      if (Math.abs(p.x - 0.48) < 1e-3 && Math.abs(p.z + 0.42) < 1e-3) c.visible = false;   // rabo de cavalo
      if (Math.abs(p.x - 0.38) < 1e-3 && Math.abs(p.z + 0.38) < 1e-3) c.visible = false;   // elástico
      if (c.isGroup && Math.abs(p.y - 0.42) < 1e-3) c.visible = false;                      // chapéu de chef
    }
    if (o.bone) {
      const b = grupo([], [0, 0.28, -0.02], [-0.18, 0, 0]);
      b.add(malha(new THREE.SphereGeometry(0.66, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(o.bone, { rugosidade: 0.8, dupla: true })));
      b.add(malha(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20, 1, false, -Math.PI / 2, Math.PI), mat(o.bone, { rugosidade: 0.7 }), [0, 0.16, 0.52], [0.15, Math.PI / 2, 0], [1, 1, 0.75]));
      this.cab.g.add(b);
    }
    this.expressao('feliz');
  }
}

const C4 = new THREE.Color();
/** Esponja de louça (base em y = 0): espuma + fibra verde por cima. suja(k) 0 nova a 1 imunda; aperta(k) achata. */
export class Esponja {
  constructor(o = {}) {
    this.L = 0.1; this.A = 0.04; this.P = 0.065;
    this.g = grupo();
    this.mE = mat('#f7d64a', { rugosidade: 0.95 }).clone();
    this.mF = mat('#2f9a4a', { rugosidade: 0.95 }).clone();
    this.espuma = malha(tremer(new THREE.BoxGeometry(this.L, 0.03, this.P, 4, 2, 3), o.velha ? 0.006 : 0.0015, o.seed ?? 3), this.mE, [0, 0.015, 0]);
    this.fibra = malha(tremer(new THREE.BoxGeometry(this.L, 0.01, this.P, 4, 1, 3), o.velha ? 0.004 : 0.001, (o.seed ?? 3) + 1), this.mF, [0, 0.035, 0]);
    this.g.add(this.espuma, this.fibra);
    this.manchas = instanciado(new THREE.SphereGeometry(1, 6, 4), mat('#120d08', { rugosidade: 1 }), 26);
    for (let i = 0; i < 26; i++) { if (i < 14) poe(this.manchas, i, ruido(i, 1) * this.L * 0.45, 0.018 + ruido(i, 2) * 0.012, (i % 2 ? 1 : -1) * this.P * 0.5, 0.007 + 0.005 * Math.abs(ruido(i, 3)), 0.007, 0.002); else poe(this.manchas, i, ruido(i, 1) * this.L * 0.42, 0.041, ruido(i, 2) * this.P * 0.42, 0.008 + 0.006 * Math.abs(ruido(i, 3)), 0.0015, 0.007 + 0.005 * Math.abs(ruido(i, 4))); }
    this.manchas.instanceMatrix.needsUpdate = true;
    this.fiapos = instanciado(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 4), mat('#2a2a1e', { rugosidade: 1 }), 22);
    for (let i = 0; i < 22; i++) poe(this.fiapos, i, ruido(i, 4) * this.L * 0.5, 0.042, ruido(i, 5) * this.P * 0.5, 1, 0.02, 1, qEuler(1.2 * ruido(i, 6), 0, 1.2 * ruido(i, 7)));
    this.fiapos.instanceMatrix.needsUpdate = true;
    this.g.add(this.manchas, this.fiapos);
    this.suja(o.velha ? 1 : 0);
  }
  suja(k) {
    this.mE.color.set('#f7d64a').lerp(C4.set('#3b3226'), k);
    this.mF.color.set('#2f9a4a').lerp(C4.set('#1e2419'), k);
    this.manchas.visible = this.fiapos.visible = k > 0.5;
  }
  aperta(k) { this.g.scale.set(1 + 0.08 * k, 1 - 0.45 * k, 1 + 0.06 * k); }
}
/** Prato raso (base em y = 0). */
export function pratoRaso(r = 0.1) {
  const perfil = [[0, 0], [r * 0.6, 0], [r * 0.68, 0.006], [r, 0.016], [r * 0.97, 0.018], [r * 0.64, 0.009], [0, 0.009]];
  return grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 22), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
}
/** Calendário de parede: n semanas riscadas de 4. */
export function calendarioMes() {
  return painel(0.34, 0.3, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8402f'; x.fillRect(0, 0, w, h * 0.2);
    escreve(x, 'UM MÊS', w / 2, h * 0.1 + 3, h * 0.13, '#ffffff', null, 900);
    for (let s = 0; s < 4; s++) for (let d = 0; d < 7; d++) {
      const X = w * 0.05 + d * w * 0.13, Y = h * 0.26 + s * h * 0.18;
      x.fillStyle = '#eceff2'; x.fillRect(X, Y, w * 0.11, h * 0.14);
      x.strokeStyle = '#e0261b'; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 3, Y + 3); x.lineTo(X + w * 0.11 - 3, Y + h * 0.14 - 3); x.moveTo(X + w * 0.11 - 3, Y + 3); x.lineTo(X + 3, Y + h * 0.14 - 3); x.stroke();
    }
  }, 512);
}
/** Documento "CPF" de brincadeira da esponja. */
export function docCPF() {
  return painel(0.09, 0.06, (x, w, h) => {
    x.fillStyle = '#d9f0d9'; x.fillRect(0, 0, w, h);
    x.lineWidth = 6; x.strokeStyle = '#2f6b4f'; x.strokeRect(3, 3, w - 6, h - 6);
    escreve(x, 'CPF', w * 0.7, h * 0.3, h * 0.28, '#2f6b4f', null, 900);
    x.fillStyle = '#f7d64a'; x.fillRect(w * 0.08, h * 0.2, w * 0.28, h * 0.5); x.fillStyle = '#2f9a4a'; x.fillRect(w * 0.08, h * 0.2, w * 0.28, h * 0.12);
    x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(w * 0.17, h * 0.45, 4, 0, 7); x.arc(w * 0.27, h * 0.45, 4, 0, 7); x.fill();
    escreve(x, '000.000.001-00', w * 0.68, h * 0.66, h * 0.15, '#1b1b1b', null, 800);
  }, 256);
}
/** Parede porosa da esponja vista por dentro (macro): placa amarela com buracos escuros. */
export function paredePorosa(L = 6, A = 4) {
  const g = grupo([malha(new THREE.BoxGeometry(L, A, 0.4), mat('#e6c443', { rugosidade: 0.95 }), [0, 0, -0.2])]);
  const buracos = instanciado(new THREE.SphereGeometry(1, 14, 10), mat('#6e5a22', { rugosidade: 1 }), 26);
  for (let i = 0; i < 26; i++) poe(buracos, i, ruido(i, 1) * L * 0.45, ruido(i, 2) * A * 0.42, 0.0, 0.28 + 0.18 * Math.abs(ruido(i, 3)), 0.24 + 0.15 * Math.abs(ruido(i, 4)), 0.08);
  buracos.instanceMatrix.needsUpdate = true;
  g.add(buracos);
  g.userData.buracos = Array.from({ length: 26 }, (_, i) => [ruido(i, 1) * L * 0.45, ruido(i, 2) * A * 0.42, 0.12]);
  return g;
}
/** Copo com líquido (água sanitária). */
export function copo(cor = '#e9f2b0') {
  const g = grupo([malha(new THREE.CylinderGeometry(0.045, 0.038, 0.11, 18, 1, true), mat('#dff3ff', { rugosidade: 0.1, opacidade: 0.4, dupla: true }), [0, 0.055, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.042, 0.037, 0.08, 18), mat(cor, { rugosidade: 0.2, opacidade: 0.7 }), [0, 0.042, 0]));
  return g;
}
/** Meio limão. */
export function meioLimao() {
  const g = grupo([malha(new THREE.SphereGeometry(0.04, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#9bd14a', { rugosidade: 0.6, dupla: true }), [0, 0, 0], [Math.PI, 0, 0])]);
  g.add(malha(new THREE.CircleGeometry(0.038, 16).rotateX(-Math.PI / 2), mat('#e9f5a0', { rugosidade: 0.5 }), [0, 0.001, 0]));
  g.position.y = 0.04; return grupo([g]);
}
/** Suporte de esponja (arejado), base em y = 0. */
export function suporte() {
  const M = mat('#c9d0d8', { metal: 0.5, rugosidade: 0.35 });
  const g = grupo();
  for (const z of [-0.035, 0.035]) g.add(malha(new THREE.BoxGeometry(0.13, 0.006, 0.006), M, [0, 0.02, z]));
  for (const x of [-0.06, 0.06]) g.add(malha(new THREE.BoxGeometry(0.006, 0.02, 0.08), M, [x, 0.01, 0]));
  return g;
}
