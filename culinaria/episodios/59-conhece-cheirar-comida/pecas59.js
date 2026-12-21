// Ep. 59 (Você conhece alguém que cheira a comida pra ver se estragou?): peças próprias. Tudo função pura de t.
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
export function topoFixo() {
  return painel(0.9, 0.2, (x, w, h) => {
    x.fillStyle = 'rgba(12,12,16,0.72)';
    x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.16); x.fill();
    escreve(x, 'VOCÊ FAZ ISSO?', w / 2, h * 0.34, h * 0.3, '#ff3b2f', '#000000', 900, w * 0.9);
    escreve(x, 'CHEIRAR A COMIDA PRA VER SE ESTRAGOU', w / 2, h * 0.72, h * 0.19, '#ffffff', '#000000', 900, w * 0.92);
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

/** Painel do nariz: verde -> nariz ✓ (cheiro); vermelho -> nariz ? (sem cheiro). set(kVerde, kVermelho). */
export function painelNariz() {
  const p = painel(0.7, 0.36, () => {}, 1024, { topo: true });
  let chave = '';
  const nariz = (x, cx, cy, r, aceso) => {
    x.fillStyle = aceso ? '#ffd9b8' : '#d9d9d9';
    x.beginPath(); x.moveTo(cx - r * 0.3, cy - r); x.quadraticCurveTo(cx + r * 0.9, cy + r * 0.3, cx + r * 0.2, cy + r * 0.8);
    x.lineTo(cx - r * 0.5, cy + r * 0.8); x.quadraticCurveTo(cx - r * 0.2, cy, cx - r * 0.3, cy - r); x.fill();
    x.lineWidth = r * 0.12; x.strokeStyle = '#1b1b1b'; x.stroke();
  };
  p.userData.set = (a, b) => {
    const k = `${Math.round(a * 10)},${Math.round(b * 10)}`;
    if (k === chave) return; chave = k;
    p.userData.ct.redesenhar((x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0.94)';
      x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 36); x.fill();
      x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke();
      const row = (cy, cor, k, ok) => {
        x.globalAlpha = 0.35 + 0.65 * k;
        x.fillStyle = cor; x.beginPath(); x.ellipse(w * 0.15, cy, h * 0.13, h * 0.08, 0.3, 0, Math.PI * 2); x.fill();
        x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.beginPath(); x.moveTo(w * 0.27, cy); x.lineTo(w * 0.47, cy); x.lineTo(w * 0.44, cy - 14); x.moveTo(w * 0.47, cy); x.lineTo(w * 0.44, cy + 14); x.stroke();
        nariz(x, w * 0.58, cy, h * 0.14, ok && k > 0.5);
        if (ok) {
          x.strokeStyle = '#2fbf4f'; x.lineWidth = 22; x.beginPath(); x.moveTo(w * 0.73, cy); x.lineTo(w * 0.78, cy + h * 0.07); x.lineTo(w * 0.88, cy - h * 0.09); x.stroke();
        } else escreve(x, '?', w * 0.81, cy + 6, h * 0.3, '#e0261b', null, 900);
        x.globalAlpha = 1;
      };
      row(h * 0.3, '#7ed957', a, true);
      row(h * 0.7, '#ff4d5e', b, false);
    });
  };
  p.userData.set(0, 0);
  return p;
}

/** Termômetro de parede com a zona de perigo (4 a 60 °C). acende(k). */
export function termometroZona() {
  const p = painel(0.36, 0.9, () => {}, 512);
  let chave = '';
  p.userData.acende = (k) => {
    const c = String(Math.round(k * 10));
    if (c === chave) return; chave = c;
    p.userData.ct.redesenhar((x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 30); x.fill();
      x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke();
      const bx = w * 0.3, bw = w * 0.16, top = h * 0.1, bot = h * 0.82;
      x.fillStyle = '#e9edf0'; x.fillRect(bx, top, bw, bot - top);
      const y60 = top + (bot - top) * 0.2, y4 = top + (bot - top) * 0.85;
      x.fillStyle = k > 0.05 ? `rgba(255,59,47,${0.25 + 0.75 * k})` : '#e9edf0';
      x.fillRect(bx, y60, bw, y4 - y60);
      x.fillStyle = '#ff3b2f'; x.beginPath(); x.arc(bx + bw / 2, bot + w * 0.08, w * 0.13, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#1b1b1b'; x.lineWidth = 5; x.strokeRect(bx, top, bw, bot - top);
      escreve(x, '60 °C', w * 0.72, y60, w * 0.12, '#1b1b1b', null, 900);
      escreve(x, '4 °C', w * 0.72, y4, w * 0.12, '#1b1b1b', null, 900);
      x.save(); x.translate(w * 0.17, (y60 + y4) / 2); x.rotate(-Math.PI / 2);
      escreve(x, 'ZONA DE PERIGO', 0, 0, w * 0.085, k > 0.05 ? '#e0261b' : '#9aa2ab', null, 900);
      x.restore();
    });
  };
  p.userData.acende(0);
  return p;
}

/** Calendário da sobra: 3 dias verdes e o 4º tracejado. */
export function calendarioSobra() {
  return painel(0.34, 0.26, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2f7fe0'; x.fillRect(0, 0, w, h * 0.26);
    escreve(x, 'SOBRA', w / 2, h * 0.13 + 3, h * 0.15, '#ffffff', null, 900);
    for (let i = 0; i < 4; i++) {
      const X = w * 0.06 + i * w * 0.23, Y = h * 0.36, L = w * 0.19, A = h * 0.5;
      if (i < 3) { x.fillStyle = '#7ed957'; x.fillRect(X, Y, L, A); }
      else { x.setLineDash([12, 8]); x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.strokeRect(X + 3, Y + 3, L - 6, A - 6); x.setLineDash([]); }
      escreve(x, String(i + 1), X + L / 2, Y + A / 2 + 3, A * 0.5, '#1b1b1b', null, 900);
    }
  }, 512);
}

/** Etiqueta de data (colada na tampa). */
export function etiqueta(texto, fundo = '#ffffff', cor = '#1b1b1b') {
  return painel(0.1, 0.045, (x, w, h) => {
    x.fillStyle = fundo; x.fillRect(0, 0, w, h);
    x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.strokeRect(3, 3, w - 6, h - 6);
    escreve(x, texto, w / 2, h / 2 + 2, h * 0.55, cor, null, 900, w * 0.9);
  }, 256);
}

/**
 * Pote de sobra (plástico com tampa presa atrás). Base em y = 0, frente +z. abre(k): a tampa gira para trás.
 * estado(k): 0 bom (arroz branco e feijão marrom) a 1 estragado (cinza-esverdeado, opaco, bolhinhas).
 */
export class Pote {
  constructor(o = {}) {
    const L = (this.L = 0.2), A = (this.A = 0.075), P = (this.P = 0.14);
    this.g = grupo();
    const plast = mat(o.cor ?? '#f2f6f8', { rugosidade: 0.35, opacidade: 0.92 });
    const ESP = 0.006;
    this.g.add(malha(new THREE.BoxGeometry(L, ESP, P), plast, [0, ESP / 2, 0]));
    for (const s of [-1, 1]) {
      this.g.add(malha(new THREE.BoxGeometry(ESP, A, P), plast, [s * (L / 2 - ESP / 2), A / 2, 0]));
      this.g.add(malha(new THREE.BoxGeometry(L, A, ESP), plast, [0, A / 2, s * (P / 2 - ESP / 2)]));
    }
    // conteúdo: arroz (metade esquerda) e feijão (direita), com relevo
    this.arroz = malha(tremer(new THREE.BoxGeometry(L / 2 - 0.01, 0.04, P - 0.014, 4, 1, 4), 0.004, 3, [1, 1.6, 1]), mat('#fbf7ec', { rugosidade: 0.9 }), [-L / 4 + 0.002, 0.03, 0]);
    this.feijao = malha(tremer(new THREE.BoxGeometry(L / 2 - 0.01, 0.042, P - 0.014, 4, 1, 4), 0.004, 5, [1, 1.6, 1]), mat('#6b3a22', { rugosidade: 0.6 }), [L / 4 - 0.002, 0.031, 0]);
    this.arroz.material = this.arroz.material.clone(); this.feijao.material = this.feijao.material.clone();
    this.g.add(this.arroz, this.feijao);
    // grãos por cima (arroz soltinho e feijões inteiros)
    this.graos = instanciado(new THREE.CapsuleGeometry(0.0022, 0.007, 2, 5), mat('#ffffff', { rugosidade: 0.8 }), 70);
    this.feijoes = instanciado(new THREE.SphereGeometry(0.006, 6, 5), mat('#ffffff', { rugosidade: 0.45 }), 48);
    for (let i = 0; i < 70; i++) poe(this.graos, i, -L / 4 + ruido(i, 31) * (L / 4 - 0.01), 0.051 + 0.002 * ruido(i, 32), ruido(i, 33) * (P / 2 - 0.012), 1, 1, 1, qEuler(Math.PI / 2, ruido(i, 34) * 3, 0));
    for (let i = 0; i < 48; i++) poe(this.feijoes, i, ruido(i, 41) * (L / 2 - 0.014), 0.053, ruido(i, 42) * (P / 2 - 0.014), 1.3, 0.75, 0.9, qEuler(0, ruido(i, 43) * 3, 0));
    this.graos.visible = false; // só feijão (Revisor: arroz cozido dura 1 dia)
    this.graos.instanceMatrix.needsUpdate = this.feijoes.instanceMatrix.needsUpdate = true;
    this.graos.material = this.graos.material.clone(); this.feijoes.material = this.feijoes.material.clone();
    this.g.add(this.graos, this.feijoes);
    this.bolhas = instanciado(new THREE.SphereGeometry(1, 8, 6), mat('#c9d18a', { rugosidade: 0.3, opacidade: 0.9 }), 10);
    this.g.add(this.bolhas);
    // tampa com dobradiça na borda de trás
    this.frente = o.dobradica !== 'tras';
    const sd = this.frente ? 1 : -1;
    this.tampa = grupo([], [0, A, sd * P / 2]);
    this.tampa.add(malha(new THREE.BoxGeometry(L + 0.008, 0.008, P + 0.008), mat(o.corTampa ?? '#2f9fe0', { rugosidade: 0.45 }), [0, 0.004, -sd * P / 2]));
    this.g.add(this.tampa);
    this.userData = {};
    this.estado(0); this.abre(0);
  }
  abre(k) { this.tampa.rotation.x = (this.frente ? 2.75 : -1.95) * k; }
  estado(k, t = 0) {
    this.arroz.material.color.set('#6b3a22').lerp(C.set('#4b4a33'), k);
    this.feijao.material.color.set('#6b3a22').lerp(C.set('#4b4a33'), k);
    this.graos.material.color.set('#fffdf6').lerp(C.set('#b9bb92'), k);
    this.feijoes.material.color.set('#7a4128').lerp(C.set('#55533a'), k);
    for (let i = 0; i < 10; i++) {
      if (k < 0.3) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const f = (t * 0.6 + i / 10) % 1;
      poe(this.bolhas, i, ruido(i, 1) * this.L * 0.4, 0.055, ruido(i, 2) * this.P * 0.38, 0.006 * Math.sin(Math.PI * f) * k + 0.001);
    }
    this.bolhas.instanceMatrix.needsUpdate = true;
  }
  /** Ponto de cima do conteúdo (local -> mundo). */
  topo() { this.g.updateMatrixWorld(true); return this.g.localToWorld(new THREE.Vector3(0, 0.06, 0)).toArray(); }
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

/** Chão de comida no macro: grãos de arroz e feijão gigantes. */
export function chaoComida(cena, centro, n = 70, raio = 3.2) {
  const arroz = instanciado(new THREE.SphereGeometry(0.24, 10, 8), mat('#6e3a22', { rugosidade: 0.5 }), n);
  const feijao = instanciado(new THREE.SphereGeometry(0.22, 10, 8), mat('#7a4128', { rugosidade: 0.5 }), Math.round(n / 2));
  for (let i = 0; i < n; i++) {
    const a = ruido(i, 11) * Math.PI, d = raio * Math.sqrt(Math.abs(ruido(i, 12)));
    poe(arroz, i, centro[0] + Math.cos(a) * d, centro[1] + 0.05 * ruido(i, 13), centro[2] + Math.sin(a) * d * 0.7, 1.25, 0.72, 0.85, qEuler(0.2 * ruido(i, 15), ruido(i, 14) * 3, 0.15 * ruido(i, 16)));
  }
  for (let i = 0; i < Math.round(n / 2); i++) {
    const a = ruido(i, 21) * Math.PI, d = raio * Math.sqrt(Math.abs(ruido(i, 22)));
    poe(feijao, i, centro[0] + Math.cos(a) * d, centro[1] + 0.06, centro[2] + Math.sin(a) * d * 0.7, 1.2, 0.75, 0.85, qEuler(0, ruido(i, 23) * 3, 0));
  }
  arroz.instanceMatrix.needsUpdate = feijao.instanceMatrix.needsUpdate = true;
  cena.add(arroz, feijao);
  return [arroz, feijao];
}

/** Língua estilizada (macro): rosa, com sulco no meio. */
export function lingua() {
  const g = grupo();
  const geo = new THREE.SphereGeometry(1, 24, 14);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y * 0.28 - 0.06 * Math.exp(-(x * x) / 0.02) * (y > 0 ? 1 : 0)); }
  geo.computeVertexNormals();
  g.add(malha(geo, mat('#ff8fa0', { rugosidade: 0.55 }), [0, 0, 0], undefined, [1.6, 1, 2.6]));
  const pap = instanciado(new THREE.SphereGeometry(1, 6, 4), mat('#ffb3bf', { rugosidade: 0.7 }), 80);
  for (let i = 0; i < 80; i++) { const x = ruido(i, 1) * 1.3, z = ruido(i, 2) * 2.2; poe(pap, i, x, 0.26 * Math.sqrt(Math.max(0, 1 - (x / 1.6) ** 2 - (z / 2.6) ** 2)) + 0.01, z, 0.05); }
  pap.instanceMatrix.needsUpdate = true;
  g.add(pap);
  return g;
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
