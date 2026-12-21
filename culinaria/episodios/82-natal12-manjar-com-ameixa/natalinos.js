// Personagens natalinos (do ep. 82 em diante; os próximos episódios copiam daqui). Todos montados sobre o rig da
// Cozinheira (braços com IK, boca, olhos, piscada), como o Tio do ep. 78: a classe estende `Cozinheira`, troca
// materiais e esconde/acrescenta peças. Só figuras genéricas do folclore (nada de personagem com dono).
// - Rena: bípede, pelo marrom, focinho e barriga mais claros, chifres galhados, orelhas grandes, nariz PRETO
//   (nunca vermelho), cachecol listrado vermelho e verde, mãos de casco escuro.
// - falaBoca(quem, k): abre a boca (0..1) por cima da expressão; aberturaFala(palavras, quem): envelope da boca
//   a partir de palavras.json (campo "quem"), só nas palavras daquele personagem.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { canvasTex } from './efeitos.js';
import { Cozinheira } from './modelos.js';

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
