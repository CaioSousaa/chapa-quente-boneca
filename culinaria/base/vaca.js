// Ep. 47 (de onde vem o leite): vacas low-poly e figurinos da Cozinheira.
// Vaca: corpo em caixa arredondada com textura de malhas (Holandesa preta e branca; Gir avermelhada com
// corcova e orelha longa caída; Girolando malhada clara, orelha caída), cabeça num pivô de pescoço (pasta,
// bebe), rabo que balança, úbere rosado com quatro tetos (para a ordenhadeira). Frente em +z, chão em y = 0.
// Figurinos: vestir(chef, 'fazenda' | 'laticinio') troca só a roupa (camisa xadrez, macacão jeans, botas
// verdes e chapéu de palha; ou jaleco, touca com rede, botas brancas e máscara). Rosto, cabelo, proporção e
// braços articulados continuam os da classe Cozinheira.
import { THREE, mat, malha, grupo, tremer, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { canvasTex } from './efeitos.js';

// ================================================================ vaca
function texMalhas(base, mancha, seed, n = 9) {
  return canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    if (!mancha) return;
    let s = seed * 9301 + 49297;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    x.fillStyle = mancha;
    for (let i = 0; i < n; i++) {
      const cx = r() * w, cy = r() * h, R = 14 + r() * 26;
      x.beginPath();
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * Math.PI * 2, rr = R * (0.7 + 0.5 * r());
        if (k === 0) x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      x.closePath(); x.fill();
    }
  }).tex;
}
const TIPOS = {
  holandesa: { base: '#fbfaf6', mancha: '#1d1d22', cabeca: '#1d1d22', orelha: 'curta', corcova: false, n: 10 },
  gir: { base: '#b5562e', mancha: '#8e3d1f', cabeca: '#a44a26', orelha: 'longa', corcova: true, n: 6 },
  girolando: { base: '#f4ece0', mancha: '#6b4a3a', cabeca: '#7a5544', orelha: 'media', corcova: false, n: 7 },
};
export class Vaca {
  constructor(tipo = 'girolando', seed = 1) {
    const T = TIPOS[tipo];
    this.g = grupo();
    const corpoMat = new THREE.MeshStandardMaterial({ map: texMalhas(T.base, T.mancha, seed, T.n), roughness: 0.85, flatShading: true });
    const PRETO = mat('#1d1d22', { rugosidade: 0.6 });
    const ROSA = mat('#f2a5a8', { rugosidade: 0.6 });
    const CHIFRE = mat('#e9dfc6', { rugosidade: 0.5 });
    const cabMat = mat(T.cabeca, { rugosidade: 0.8 });
    const corpo = tremer(new THREE.BoxGeometry(0.62, 0.42, 1.25, 3, 2, 4), 0.012, seed);
    const C = malha(corpo, corpoMat, [0, 0.82, 0]);
    this.g.add(C);
    if (T.corcova) this.g.add(malha(new THREE.SphereGeometry(0.16, 8, 6), corpoMat, [0, 1.06, 0.42], undefined, [1, 0.8, 1.1]));
    // pernas e cascos
    for (const [x, z] of [[-0.22, 0.48], [0.22, 0.48], [-0.22, -0.48], [0.22, -0.48]]) {
      this.g.add(malha(new THREE.CylinderGeometry(0.07, 0.06, 0.62, 6), corpoMat, [x, 0.35, z]));
      this.g.add(malha(new THREE.CylinderGeometry(0.065, 0.07, 0.07, 6), PRETO, [x, 0.035, z]));
    }
    // úbere e tetos
    this.ubere = grupo([], [0, 0.56, -0.32]);
    this.ubere.add(malha(new THREE.SphereGeometry(0.15, 10, 8), ROSA, [0, 0, 0], undefined, [1, 0.7, 1]));
    this.tetos = [];
    for (const [x, z] of [[-0.06, 0.06], [0.06, 0.06], [-0.06, -0.06], [0.06, -0.06]]) {
      const t = malha(new THREE.CylinderGeometry(0.018, 0.014, 0.07, 6), ROSA, [x, -0.12, z]);
      this.ubere.add(t);
      this.tetos.push(t);
    }
    this.g.add(this.ubere);
    // pescoço e cabeça (pivô)
    this.pesc = grupo([], [0, 0.95, 0.6]);
    this.pesc.add(malha(new THREE.CylinderGeometry(0.15, 0.2, 0.38, 7), corpoMat, [0, 0.05, 0.12], [1.1, 0, 0]));
    const cab = grupo([], [0, 0.12, 0.38]);
    cab.add(malha(tremer(new THREE.BoxGeometry(0.26, 0.3, 0.36, 2, 2, 2), 0.01, seed + 3), cabMat, [0, 0, 0]));
    cab.add(malha(new THREE.BoxGeometry(0.24, 0.17, 0.12), ROSA, [0, -0.08, 0.22]));
    for (const s of [-1, 1]) {
      cab.add(malha(new THREE.SphereGeometry(0.026, 6, 4), PRETO, [s * 0.05, -0.06, 0.285]));
      cab.add(malha(new THREE.SphereGeometry(0.035, 6, 4), PRETO, [s * 0.13, 0.06, 0.12]));
      cab.add(malha(new THREE.SphereGeometry(0.012, 4, 3), mat('#ffffff'), [s * 0.14, 0.075, 0.145]));
      if (T.orelha === 'longa') cab.add(malha(new THREE.BoxGeometry(0.06, 0.24, 0.025), cabMat, [s * 0.17, -0.06, 0.0], [0, 0, s * 0.25]));
      else if (T.orelha === 'media') cab.add(malha(new THREE.BoxGeometry(0.16, 0.06, 0.03), cabMat, [s * 0.2, 0.02, -0.02], [0, 0, s * -0.5]));
      else cab.add(malha(new THREE.BoxGeometry(0.16, 0.06, 0.03), cabMat, [s * 0.2, 0.08, -0.02], [0, 0, s * 0.15]));
      cab.add(malha(new THREE.ConeGeometry(0.025, 0.09, 5), CHIFRE, [s * 0.1, 0.18, -0.06], [0, 0, s * -0.4]));
    }
    this.boca = [0, -0.1, 0.3];
    this.cab = cab;
    this.pesc.add(cab);
    this.g.add(this.pesc);
    // rabo
    this.rabo = grupo([], [0, 0.98, -0.62]);
    this.rabo.add(malha(new THREE.CylinderGeometry(0.02, 0.015, 0.55, 5), corpoMat, [0, -0.27, -0.02]));
    this.rabo.add(malha(new THREE.SphereGeometry(0.045, 6, 4), PRETO, [0, -0.56, -0.02], undefined, [1, 1.6, 1]));
    this.g.add(this.rabo);
  }
  /** abaixa 0..1 (pastar/beber), t anima rabo e mastigação. */
  anima(t, abaixa = 0, seed = 0) {
    this.pesc.rotation.x = lerp(-0.15, 0.95, clamp(abaixa));
    this.cab.rotation.x = 0.04 * Math.sin(t * 7 + seed) * abaixa;
    this.rabo.rotation.z = 0.25 * Math.sin(t * 1.7 + seed);
    this.rabo.rotation.x = 0.15 + 0.08 * Math.sin(t * 2.3 + seed);
  }
  /** Ponto da boca no mundo. */
  bocaMundo() { this.g.updateMatrixWorld(true); return this.cab.localToWorld(new THREE.Vector3(...this.boca)).toArray(); }
}

// ================================================================ figurinos
function texXadrez() {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(214,40,40,0.85)';
    for (let i = 0; i < 4; i++) { x.fillRect(i * 32, 0, 16, h); x.fillRect(0, i * 32, w, 16); }
    x.fillStyle = 'rgba(150,20,20,0.9)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 32, j * 32, 16, 16);
  }).tex;
}
function texRede() {
  const ct = canvasTex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(170,190,205,0.9)'; x.lineWidth = 2;
    for (let i = -h; i < w; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
  });
  ct.tex.wrapS = ct.tex.wrapT = THREE.RepeatWrapping;
  ct.tex.repeat.set(3, 2);
  return ct.tex;
}

/**
 * Veste a Cozinheira (instância nova). Troca materiais e acrescenta peças; devolve { mascara(k) } no laticínio.
 * Ordem dos filhos de chef.corpo (classe Cozinheira): pernas (2), tronco, avental, 3 botões, lenço (anel e
 * ponta), cabeça, braços.
 */
export function vestir(chef, roupa) {
  const ch = chef.corpo.children;
  const [pE, pD, tronco, avental, b1, b2, b3, lencoA, lencoP] = ch;
  const cab = chef.cab.g;
  const chapeu = cab.children[cab.children.length - 1]; // toque, o último acrescentado na cabeça
  chapeu.visible = false;
  const pernas = [pE, pD];
  const ombro = (b) => ch[ch.indexOf(b.cot) + 1];
  if (roupa === 'fazenda') {
    const XAD = new THREE.MeshStandardMaterial({ map: texXadrez(), roughness: 0.85, flatShading: true });
    const JEANS = mat('#3c64a8', { rugosidade: 0.85 });
    const BOTA = mat('#2f8f3a', { rugosidade: 0.5 });
    const PELE = mat('#d9a27a', { rugosidade: 0.85 });
    tronco.material = XAD;
    avental.visible = false;
    for (const b of [b1, b2, b3]) b.visible = false;
    // macacão: peito e alças
    chef.corpo.add(malha(new THREE.BoxGeometry(0.3, 0.26, 0.05), JEANS, [0, 0.79, 0.215]));
    chef.corpo.add(malha(new THREE.CylinderGeometry(0.255, 0.27, 0.3, 12), JEANS, [0, 0.55, 0]));
    for (const s of [-1, 1]) chef.corpo.add(malha(new THREE.BoxGeometry(0.045, 0.32, 0.03), JEANS, [s * 0.12, 0.93, 0.2], [0.25, 0, 0]));
    for (const s of [-1, 1]) chef.corpo.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 8), mat('#f2c23a', { metal: 0.5 }), [s * 0.12, 0.89, 0.24], [Math.PI / 2, 0, 0]));
    for (const p of pernas) {
      p.children[0].material = JEANS;
      p.children[1].visible = false;
      p.add(malha(new THREE.CylinderGeometry(0.075, 0.08, 0.2, 8), BOTA, [0, -0.33, 0.0]));
      p.add(malha(new THREE.BoxGeometry(0.12, 0.06, 0.2), BOTA, [0, -0.41, 0.03]));
    }
    // mangas dobradas: braço xadrez, antebraço de pele, punho dobrado
    for (const b of chef.bracos) { b.sup.material = XAD; ombro(b).material = XAD; b.cot.material = XAD; b.inf.material = PELE; }
    // lenço do pescoço continua vermelho; chapéu de palha
    const PALHA = mat('#e7c46a', { rugosidade: 0.9 });
    const ch2 = grupo([], [0, 0.5, -0.02], [-0.12, 0, 0]);
    ch2.add(malha(new THREE.CylinderGeometry(1.15, 1.2, 0.06, 18), PALHA));
    ch2.add(malha(new THREE.CylinderGeometry(0.58, 0.66, 0.42, 14), PALHA, [0, 0.22, 0]));
    ch2.add(malha(new THREE.CylinderGeometry(0.665, 0.665, 0.1, 14), mat('#c9402f'), [0, 0.07, 0]));
    cab.add(ch2);
    return { mascara() {} };
  }
  // laticínio
  const BR = mat('#fbfbfb', { rugosidade: 0.7 });
  const BOTA = mat('#f4f6f8', { rugosidade: 0.4 });
  avental.visible = false;
  lencoA.visible = false; lencoP.visible = false;
  tronco.material = BR;
  // jaleco: saia até o joelho e gola
  chef.corpo.add(malha(new THREE.CylinderGeometry(0.27, 0.3, 0.32, 12, 1, true), mat('#fbfbfb', { rugosidade: 0.7, dupla: true }), [0, 0.3, 0]));
  chef.corpo.add(malha(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 10), BR, [0, 1.04, 0]));
  chef.corpo.add(malha(new THREE.BoxGeometry(0.08, 0.1, 0.01), mat('#8fc6e8'), [0.12, 0.88, 0.205]));
  for (const p of pernas) {
    p.children[0].material = mat('#d5dbe2', { rugosidade: 0.8 });
    p.children[1].visible = false;
    p.add(malha(new THREE.CylinderGeometry(0.075, 0.08, 0.22, 8), BOTA, [0, -0.32, 0]));
    p.add(malha(new THREE.BoxGeometry(0.12, 0.06, 0.2), BOTA, [0, -0.41, 0.03]));
  }
  for (const b of chef.bracos) { b.sup.material = BR; b.inf.material = BR; b.cot.material = BR; ombro(b).material = BR; }
  // touca com rede (cobre o cabelo de cima e o coque)
  const REDE = new THREE.MeshStandardMaterial({ map: texRede(), roughness: 0.9, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  const touca = malha(new THREE.SphereGeometry(0.74, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), REDE, [0, 0.12, -0.05], undefined, [1.02, 0.95, 1.05]);
  cab.add(touca);
  cab.add(malha(new THREE.TorusGeometry(0.72, 0.05, 5, 22), REDE, [0, 0.13, -0.05], [Math.PI / 2 + 0.05, 0, 0]));
  // máscara: placa curva azul-clara; k = 0 no queixo, 1 sobre a boca e o nariz
  const MASC = mat('#9fd0ea', { rugosidade: 0.8, dupla: true });
  const masc = grupo();
  const placa = deformar(new THREE.CylinderGeometry(0.66, 0.66, 0.32, 14, 2, true, -0.9, 1.8), (x, y, z) => [x, y, z]);
  masc.add(malha(placa, MASC));
  for (const s of [-1, 1]) masc.add(malha(new THREE.TorusGeometry(0.3, 0.012, 3, 12, Math.PI), mat('#ffffff'), [s * 0.5, 0.05, -0.2], [0, s * 1.2, 0]));
  cab.add(masc);
  const mascara = (k) => {
    k = clamp(k);
    masc.position.set(0, lerp(-0.55, -0.16, k), lerp(-0.06, 0.0, k));
    masc.rotation.x = lerp(0.35, 0, k);
    masc.scale.set(lerp(0.85, 1, k), 1, lerp(0.85, 1, k));
  };
  mascara(0);
  return { mascara };
}
