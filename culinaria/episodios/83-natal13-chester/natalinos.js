// Personagens natalinos da série "20 receitas até o Natal" (ep. 83: cópia das classes dos eps. 81 e 82, sem redesenhar).
// - Noel (do ep. 81): roupa vermelha com barra de pelo branco, cinto preto com fivela dourada, barba e bigode brancos e
//   fofos (o `queixo` da barba desce com a boca), gorro vermelho com pompom, bochechas rosadas, nariz redondo.
// - Rena (do ep. 82): bípede, pelo marrom, focinho e barriga mais claros, chifres galhados, orelhas grandes, nariz PRETO,
//   cachecol listrado vermelho e verde, mãos de casco escuro.
// Boca: Noel com `bocaDe(palavras, 'noel')` + `falar(noel, k)` (ep. 81); Rena e Bea com `aberturaFala(palavras, quem)` +
// `falaBoca(boneco, k)` (ep. 82). Só nas palavras daquele personagem (campo "quem" de palavras.json).
import { THREE, mat, malha, grupo, tremer, deformar } from 'lowpoly';
import { clamp } from 'anim';
import { canvasTex } from './efeitos.js';
import { Cozinheira } from './modelos.js';

const FOFO = (seed) => tremer(new THREE.IcosahedronGeometry(1, 2), 0.09, seed);

/** Esconde chapéu de chef, rabo de cavalo, laço e franja; devolve a casca do cabelo. */
function limparCabeca(cab) {
  let casca = null;
  for (const c of cab.g.children) {
    const p = c.position;
    if (c.isGroup && Math.abs(p.y - 0.42) < 1e-3) { c.visible = false; continue; }                         // chapéu
    if (Math.abs(p.x - 0.48) < 1e-3 && Math.abs(p.z + 0.42) < 1e-3) { c.visible = false; continue; }       // rabo
    if (Math.abs(p.x - 0.38) < 1e-3 && Math.abs(p.z + 0.38) < 1e-3) { c.visible = false; continue; }       // laço
    if (c.isMesh && c.geometry.type === 'ConeGeometry') { c.visible = false; continue; }                   // franja
    if (c.isMesh && c.material?.color?.getHexString() === '4a2716' && c.geometry.type !== 'BoxGeometry') casca = c;
  }
  for (const o of [cab.olhoE, cab.olhoD]) o.children.slice(2).forEach((l) => (l.visible = false));      // cílios
  return casca;
}

/** Troca os materiais do corpo pelo mapa cor-antiga -> {material, escala, esconde}. */
function vestir(boneco, mapa, manga) {
  const PB = new Set(boneco.bracos.flatMap((b) => [b.sup, b.inf, b.cot]));
  boneco.corpo.traverse((o) => {
    if (!o.isMesh || !o.material?.color) return;
    if (PB.has(o) || boneco.bracos.some((b) => b.ombro && o.position.distanceTo(b.ombro) < 1e-3)) { o.material = manga; return; }
    const hex = '#' + o.material.color.getHexString();
    const r = mapa[hex];
    if (!r) return;
    if (typeof r === 'function') r(o);
    else if (r === 'some') o.visible = false;
    else o.material = r;
  });
}

/** Gorro de Papai Noel em unidades da cabeça (base em y 0, raio ~0,62). */
export function gorroNoel() {
  const perf = [[0.62, 0], [0.66, 0.12], [0.6, 0.3], [0.46, 0.52], [0.3, 0.74], [0.16, 0.92], [0.05, 1.04], [0.001, 1.08]];
  let geo = new THREE.LatheGeometry(perf.map(([r, y]) => new THREE.Vector2(r, y)), 20);
  geo = deformar(geo, (x, y, z) => { const k = clamp(y / 1.08); return [x + 0.5 * k * k * k, y - 0.32 * k ** 4, z]; });
  const g = grupo([malha(geo, mat('#c8161f', { rugosidade: 0.75 }))]);
  g.add(malha(tremer(new THREE.TorusGeometry(0.64, 0.13, 8, 24), 0.02, 3), mat('#ffffff', { rugosidade: 0.95 }), [0, 0.03, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(FOFO(5), mat('#ffffff', { rugosidade: 0.95 }), [0.52, 0.74, 0], undefined, 0.16));
  return g;
}

// ================================================================ Papai Noel
export class Noel extends Cozinheira {
  constructor() {
    super();
    const VERM = mat('#c8161f', { rugosidade: 0.72 });
    const PELO = mat('#ffffff', { rugosidade: 0.95 });
    const PRETO = mat('#18181c', { rugosidade: 0.4 });
    const OURO = mat('#f0c030', { metal: 0.55, rugosidade: 0.3 });
    vestir(this, {
      '#fbfaf6': (o) => { o.material = VERM; o.scale.set(1.28, 1, 1.24); },     // tronco (barrigão)
      '#e8402f': 'some',                                                       // avental
      '#e8352b': (o) => { if (o.geometry.type === 'ConeGeometry') o.visible = false; else o.material = PELO; },   // gola de pelo
      '#2b2b2b': 'some',                                                       // botões (a barba cobre)
      '#2f3542': VERM,                                                         // calça
      '#1d1d22': (o) => { o.material = PRETO; o.scale.set(1.35, 1.5, 1.25); }, // botas
    }, VERM);
    const c = this.corpo;
    // barra de pelo do casaco, faixa da frente, cinto com fivela
    c.add(malha(tremer(new THREE.TorusGeometry(0.315, 0.04, 6, 26), 0.01, 2), PELO, [0, 0.43, 0], [Math.PI / 2, 0, 0], [1.0, 0.97, 1]));
    for (let i = 0; i < 6; i++) { const y = 0.5 + i * 0.09; const r = (0.25 - ((y - 0.4) / 0.64) * 0.05) * 1.24; c.add(malha(FOFO(10 + i), PELO, [0, y, r - 0.005], undefined, [0.05, 0.05, 0.03])); }
    c.add(malha(new THREE.CylinderGeometry(0.3, 0.305, 0.07, 26), PRETO, [0, 0.62, 0]));
    c.add(malha(new THREE.BoxGeometry(0.1, 0.08, 0.02), OURO, [0, 0.62, 0.3]));
    c.add(malha(new THREE.BoxGeometry(0.06, 0.042, 0.022), PRETO, [0, 0.62, 0.302]));
    // cabeça
    const cab = this.cab;
    const casca = limparCabeca(cab);
    const BRANCO = mat('#f6f4ef', { rugosidade: 0.95 });
    if (casca) casca.material = BRANCO;
    const PELE = mat('#e6ad8a', { rugosidade: 0.85 });
    for (const o of cab.g.children) if (o.isMesh && o.material?.color?.getHexString() === 'd9a27a') o.material = PELE;
    // bochechas mais rosadas e maiores
    for (const o of cab.g.children) if (o.isMesh && o.material?.color?.getHexString() === 'ff8b7a') { o.material = mat('#ff6f6a', { rugosidade: 0.9 }); o.scale.multiplyScalar(1.3); o.position.y += 0.03; }
    // sobrancelhas brancas e fofas
    cab.sobE.material = BRANCO; cab.sobD.material = BRANCO; cab.sobE.scale.set(1.3, 2.0, 1.2); cab.sobD.scale.set(1.3, 2.0, 1.2);
    // nariz redondo
    cab.g.add(malha(new THREE.SphereGeometry(0.1, 14, 10), mat('#e98f78', { rugosidade: 0.7 }), [0, -0.075, 0.635]));
    // bigode (dois rolos fofos logo acima da boca)
    for (const s of [-1, 1]) cab.g.add(malha(FOFO(20 + s), PELO, [s * 0.13, -0.17, 0.6], [0.2, s * 0.35, -s * 0.25], [0.17, 0.075, 0.08]));
    // barba: lados fixos (bochecha/mandíbula) e o queixo, que desce com a boca
    for (const s of [-1, 1]) {
      cab.g.add(malha(FOFO(30 + s), PELO, [s * 0.36, -0.36, 0.38], undefined, [0.2, 0.3, 0.22]));
      cab.g.add(malha(FOFO(40 + s), PELO, [s * 0.5, -0.12, 0.18], undefined, [0.14, 0.28, 0.2]));
    }
    this.queixo = grupo();
    this.queixo.add(malha(FOFO(50), PELO, [0, -0.7, 0.4], undefined, [0.36, 0.27, 0.24]));
    this.queixo.add(malha(FOFO(51), PELO, [0, -0.92, 0.3], undefined, [0.26, 0.2, 0.2]));
    this.queixo.add(malha(FOFO(52), PELO, [0, -0.6, 0.12], undefined, [0.44, 0.34, 0.26]));
    for (const s of [-1, 1]) this.queixo.add(malha(FOFO(53 + s), PELO, [s * 0.28, -0.58, 0.42], undefined, [0.18, 0.2, 0.18]));
    cab.g.add(this.queixo);
    // boca um pouco mais baixa e larga, para aparecer entre o bigode e a barba
    cab.sorriso.position.set(0.02, -0.25, 0.58); cab.sorriso.scale.set(1, 1, 1);
    cab.bocaO.position.set(0.01, -0.29, 0.58); cab.bocaReta.position.set(0.02, -0.28, 0.58);
    // gorro
    this.gorro = gorroNoel();
    this.gorro.position.set(0, 0.3, -0.03); this.gorro.rotation.set(-0.1, 0, 0.04); this.gorro.scale.setScalar(1.06);
    cab.g.add(this.gorro);
    this.expressao('feliz');
  }
  expressao(tipo) {
    super.expressao(tipo === 'bravo' ? 'meh' : tipo);
    const c = this.cab;
    if (tipo === 'bravo') { c.sobE.rotation.z = -0.38; c.sobD.rotation.z = 0.38; c.sobE.position.y = 0.15; c.sobD.position.y = 0.15; }
  }
}

// ================================================================ boca
/** t -> abertura 0..1 da boca de `quem`, sílaba por sílaba, só nas palavras dele. */
export function bocaDe(palavras, quem) {
  const ws = palavras.filter((w) => w.quem === quem);
  return (t) => {
    for (const w of ws) {
      if (t < w.inicio - 0.03) return 0;
      if (t <= w.fim + 0.03) {
        const dur = Math.max(0.08, w.fim - w.inicio);
        const n = Math.max(1, Math.round(dur / 0.17));
        const u = clamp((t - w.inicio) / dur) * n;
        return 0.3 + 0.7 * Math.sin(Math.PI * (u % 1));
      }
    }
    return 0;
  };
}
/** Abre a boca do boneco (chame depois de expressao e dos ajustes de sorriso). */
export function falar(boneco, k) {
  const c = boneco.cab;
  if (boneco.queixo) boneco.queixo.position.y = -0.1 * k;
  if (!(k > 0.02)) { c.bocaO.scale.set(1, 1, 1); return; }
  if (c.sorriso.visible) c.sorriso.scale.y *= 1 + 1.2 * k;
  else if (c.bocaReta.visible) { c.bocaReta.visible = false; c.bocaO.visible = true; c.bocaO.scale.set(0.9, 0.3 + 0.8 * k, 1); }
  else if (c.bocaO.visible) c.bocaO.scale.set(1, 0.7 + 0.5 * k, 1);
}

const lisa = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: o.rugosidade ?? 0.8, metalness: 0, flatShading: o.plano ?? true });

/** Textura de listras (vertical = listras em pé). */
function texListras(cores, n = 8, vertical = true) {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    for (let i = 0; i < n; i++) {
      x.fillStyle = cores[i % cores.length];
      if (vertical) x.fillRect((i * w) / n, 0, w / n + 1, h); else x.fillRect(0, (i * h) / n, w, h / n + 1);
    }
  });
  return tex;
}

// ================================================================ Rena
export class Rena extends Cozinheira {
  constructor() {
    super();
    const PELO = lisa('#8a5632', { rugosidade: 0.9 });
    const CLARO = lisa('#dcb88e', { rugosidade: 0.9 });
    const CASCO = lisa('#3a2618', { rugosidade: 0.6 });
    const CHIFRE = lisa('#cfae7e', { rugosidade: 0.75 });
    const ESCURO = lisa('#4a2c18', { rugosidade: 0.9 });
    const PB = new Set(this.bracos.flatMap((b) => [b.sup, b.inf, b.cot]));
    const omb = new Set();
    this.corpo.children.forEach((o) => { if (this.bracos.some((b) => o.position.distanceTo(b.ombro) < 1e-3)) omb.add(o); });
    // corpo (só os filhos diretos do corpo; a cabeça é tratada à parte)
    for (const o of this.corpo.children) {
      if (!o.isMesh || !o.material?.color) continue;
      const hex = '#' + o.material.color.getHexString();
      if (PB.has(o) || omb.has(o)) { o.material = PELO; continue; }
      if (hex === '#fbfaf6') { o.material = PELO; o.scale.set(1.08, 1, 1.08); continue; }      // tronco peludo
      if (hex === '#e8402f') { o.visible = false; continue; }                                  // avental
      if (hex === '#2b2b2b') { o.visible = false; continue; }                                  // botões
      if (hex === '#e8352b') {                                                                 // lenço -> cachecol
        if (o.geometry.type === 'ConeGeometry') { o.visible = false; continue; }
        const tx = texListras(['#d4202a', '#ffffff', '#1f8a3a', '#ffffff'], 16, true);
        o.material = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, flatShading: true });
        o.scale.set(1.12, 1.5, 1.12);
        continue;
      }
    }
    for (const p of this.pernas) p.children.forEach((o, i) => { o.material = i === 0 ? PELO : CASCO; });
    this.bracos.forEach((b) => { b.mao.material = CASCO; });
    // barriga mais clara
    this.corpo.add(malha(new THREE.SphereGeometry(1, 18, 12), lisa('#dcb88e', { rugosidade: 0.9, plano: false }), [0, 0.7, 0.2], undefined, [0.15, 0.24, 0.07]));
    // ponta do cachecol caindo na frente
    const txP = texListras(['#d4202a', '#1f8a3a'], 6, false);
    const ponta = malha(new THREE.BoxGeometry(0.075, 0.24, 0.022), new THREE.MeshStandardMaterial({ map: txP, roughness: 0.9, flatShading: true }), [0.07, 0.93, 0.205], [0.12, 0, 0.1]);
    this.corpo.add(ponta);
    for (let i = 0; i < 4; i++) this.corpo.add(malha(new THREE.BoxGeometry(0.008, 0.03, 0.008), mat('#d4202a'), [0.045 + i * 0.018 + 0.012, 0.8, 0.23], [0.12, 0, 0.1]));
    // rabinho
    this.corpo.add(malha(new THREE.IcosahedronGeometry(0.06, 1), CLARO, [0, 0.5, -0.24], undefined, [1, 1.3, 0.8]));

    // cabeça: sem chapéu, cabelo, franja, rabo de cavalo e laço; pele vira pelo
    const c = this.cab;
    for (const o of c.g.children) {
      const p = o.position;
      if (o.isGroup && Math.abs(p.y - 0.42) < 1e-3) { o.visible = false; continue; }          // chapéu de chef
      if (!o.isMesh) continue;
      const hex = o.material?.color?.getHexString();
      if (hex === '4a2716' && o !== c.sobE && o !== c.sobD) { o.visible = false; continue; }   // cabelo, franja, rabo
      if (hex === 'e8352b') { o.visible = false; continue; }                                   // laço
      if (hex === 'ff8b7a') { o.visible = false; continue; }                                   // bochechas
      if (hex === 'd9a27a') { o.material = PELO; continue; }                                    // cabeça
    }
    c.sobE.material = ESCURO; c.sobD.material = ESCURO;
    for (const o of [c.olhoE, c.olhoD]) o.children.slice(2).forEach((l) => (l.visible = false));  // sem cílios
    // focinho claro e nariz PRETO
    c.g.add(malha(new THREE.IcosahedronGeometry(1, 3), lisa('#dcb88e', { rugosidade: 0.85, plano: false }), [0, -0.24, 0.45], undefined, [0.36, 0.25, 0.34]));
    const nariz = malha(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: '#111014', roughness: 0.25, metalness: 0.05 }), [0, -0.115, 0.77], [0.25, 0, 0], [0.12, 0.085, 0.08]);
    c.g.add(nariz);
    c.g.add(malha(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-0.04, -0.08, 0.835], undefined, [0.025, 0.014, 0.01]));
    this.nariz = nariz;
    // boca no focinho (sorriso, "O" e reta descem para a frente do focinho)
    c.sorriso.position.set(0, -0.33, 0.745); c.sorriso.rotation.set(0.55, 0, 0); c.sorriso.scale.setScalar(0.75);
    c.bocaO.position.set(0, -0.35, 0.735); c.bocaO.rotation.set(0.6, 0, 0); c.bocaO.scale.setScalar(0.72);
    c.bocaReta.position.set(0, -0.33, 0.745); c.bocaReta.rotation.set(0.55, 0, 0); c.bocaReta.scale.set(0.8, 1, 1);
    c.bocaO.userData.base = 0.72; c.sorriso.userData.base = 0.75;
    // orelhas grandes (pelo por fora, claro por dentro)
    for (const s of [-1, 1]) {
      const o = grupo([], [s * 0.56, 0.3, -0.02], [0.1, -s * 0.35, -s * 1.05]);
      o.add(malha(new THREE.SphereGeometry(1, 12, 8), PELO, [0, 0.2, 0], undefined, [0.12, 0.25, 0.06]));
      o.add(malha(new THREE.SphereGeometry(1, 12, 8), CLARO, [0, 0.2, 0.035], undefined, [0.075, 0.18, 0.03]));
      c.g.add(o);
    }
    // chifres galhados
    const chifre = (s) => {
      const g = grupo([], [s * 0.25, 0.5, -0.06]);
      const tubo = (pts, r) => malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), 16, r, 7), CHIFRE);
      const ponta = (p, r) => malha(new THREE.SphereGeometry(r, 8, 6), CHIFRE, [s * p[0], p[1], p[2]]);
      const tronco = [[0, 0, 0], [0.1, 0.22, -0.02], [0.26, 0.45, -0.06], [0.36, 0.72, -0.04], [0.38, 0.86, 0.0]];
      g.add(tubo(tronco, 0.05), ponta(tronco[4], 0.05));
      const g1 = [[0.08, 0.18, -0.02], [0.06, 0.34, 0.08], [0.03, 0.48, 0.12]];
      g.add(tubo(g1, 0.038), ponta(g1[2], 0.038));
      const g2 = [[0.27, 0.47, -0.06], [0.18, 0.62, 0.0], [0.13, 0.74, 0.04]];
      g.add(tubo(g2, 0.035), ponta(g2[2], 0.035));
      const g3 = [[0.33, 0.64, -0.05], [0.5, 0.74, -0.06], [0.58, 0.84, -0.04]];
      g.add(tubo(g3, 0.032), ponta(g3[2], 0.032));
      return g;
    };
    this.chifres = [chifre(-1), chifre(1)];
    this.chifres.forEach((g) => { g.scale.setScalar(0.8); c.g.add(g); });
    this.expressao('feliz');
  }
  /** Ponto do chifre (mundo) para a mão bater de leve: lado -1/+1. */
  pontoChifre(s = 1) {
    this.g.updateMatrixWorld(true);
    return this.cab.g.localToWorld(new THREE.Vector3(s * 0.34, 0.7, 0.02)).toArray();
  }
}

// ================================================================ boca falando
const VOG = /[aeiouyáéíóúâêôãõàü]+/g;
/** Envelope de abertura da boca (0..1) a partir das palavras do personagem `quem`. */
export function aberturaFala(palavras, quem) {
  const ws = palavras.filter((w) => w.quem === quem).map((w) => ({
    i: w.inicio, f: Math.max(w.fim, w.inicio + 0.12),
    n: Math.max(1, (w.palavra.toLowerCase().match(VOG) || []).length),
  }));
  return (t) => {
    for (const w of ws) {
      if (t < w.i || t > w.f) continue;
      const u = (t - w.i) / (w.f - w.i);
      const s = Math.abs(Math.sin(Math.PI * u * w.n));
      const borda = Math.min(1, u / 0.12, (1 - u) / 0.12);
      return Math.min(1, (0.3 + 0.7 * s) * Math.max(0, borda));
    }
    return 0;
  };
}
/** Abre a boca de `quem` (0..1) por cima da expressão já aplicada. */
export function falaBoca(quem, k) {
  const c = quem.cab;
  const b0 = c.bocaO.userData.base ?? 1;
  if (k <= 0.04) { c.bocaO.scale.setScalar(b0); return; }
  c.sorriso.visible = false; c.bocaReta.visible = false;
  c.bocaO.visible = true;
  c.bocaO.scale.set(b0 * (0.9 + 0.25 * k), b0 * (0.22 + 0.85 * k), b0);
}

/** Polegar para o joinha (vai na mão). */
export function polegar(cor = '#d9a27a') {
  return grupo([malha(new THREE.CapsuleGeometry(0.018, 0.04, 3, 6), mat(cor, { rugosidade: 0.85 }), [0, 0.065, 0.01])]);
}
