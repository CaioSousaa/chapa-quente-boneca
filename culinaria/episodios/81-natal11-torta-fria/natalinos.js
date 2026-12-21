// Personagens natalinos da série "20 receitas até o Natal" (do ep. 81 em diante; os próximos episódios COPIAM este arquivo).
// Todos montados sobre o rig da Cozinheira (classe que estende Cozinheira, como o Tio do ep. 78): herdam braços com IK,
// boca (sorriso / bocaO / bocaReta), olhos e piscada. Cartuns low-poly no mesmo estilo dela.
// - Noel: roupa vermelha com barra de pelo branco, cinto preto com fivela dourada, barba e bigode brancos e fofos (a parte de
//   baixo da barba, `queixo`, desce junto com a boca), gorro vermelho com pompom, bochechas rosadas, nariz redondo.
// - Duende (gnomo): pequeno (a cena usa escala ~0,62 contra 1,3 da Cozinheira), gorro vermelho cônico e alto caindo até o
//   nariz (sem olhos visíveis), barba grande e branca, nariz redondo e rosado, túnica verde, botas marrons. Fica em pé na bancada.
// Boca: `bocaDe(palavras, quem)` devolve t -> abertura 0..1 só nas palavras daquele personagem (campo "quem" do palavras.json);
// `falar(boneco, k)` abre a boca (e desce o queixo da barba) depois de `expressao()`.
// Expressões extras: 'bravo' (sobrancelhas em V, olhos semicerrados, boca reta).
import { THREE, mat, malha, grupo, tremer, deformar } from 'lowpoly';
import { clamp } from 'anim';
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

// ================================================================ Duende / gnomo
export class Duende extends Cozinheira {
  constructor() {
    super();
    const VERDE = mat('#2f8f45', { rugosidade: 0.78 });
    const MARROM = mat('#6a4528', { rugosidade: 0.8 });
    const BOTA = mat('#4a2c18', { rugosidade: 0.6 });
    const PELO = mat('#ffffff', { rugosidade: 0.95 });
    const OURO = mat('#f0c030', { metal: 0.55, rugosidade: 0.3 });
    vestir(this, {
      '#fbfaf6': (o) => { o.material = VERDE; o.scale.set(1.2, 1, 1.18); },      // túnica
      '#e8402f': 'some',
      '#e8352b': 'some',
      '#2b2b2b': 'some',
      '#2f3542': MARROM,
      '#1d1d22': (o) => { o.material = BOTA; o.scale.set(1.3, 1.4, 1.6); o.position.z += 0.02; },
    }, VERDE);
    const c = this.corpo;
    c.add(malha(new THREE.CylinderGeometry(0.29, 0.295, 0.06, 24), MARROM, [0, 0.6, 0]));
    c.add(malha(new THREE.BoxGeometry(0.09, 0.07, 0.02), OURO, [0, 0.6, 0.29]));
    c.add(malha(new THREE.BoxGeometry(0.05, 0.035, 0.022), MARROM, [0, 0.6, 0.292]));
    // barra da túnica em bico
    c.add(malha(new THREE.CylinderGeometry(0.3, 0.31, 0.04, 24), mat('#246f36', { rugosidade: 0.8 }), [0, 0.42, 0]));
    // cabeça maior (cartum) e sem olhos à mostra
    const cab = this.cab;
    cab.g.scale.setScalar(0.42); cab.g.position.y = 1.3;
    const casca = limparCabeca(cab);
    if (casca) casca.visible = false;
    for (const o of [cab.olhoE, cab.olhoD, cab.piscaE, cab.piscaD, cab.sobE, cab.sobD]) o.visible = false;
    const PELE = mat('#eab494', { rugosidade: 0.85 });
    for (const o of cab.g.children) if (o.isMesh && o.material?.color?.getHexString() === 'd9a27a') o.material = PELE;
    // gorro cônico alto, caindo até o nariz (a ponta tomba pra trás)
    const geo = deformar(new THREE.ConeGeometry(0.74, 1.9, 22, 10, false), (x, y, z) => {
      const u = clamp((y + 0.95) / 1.9);
      return [x * (1 - 0.06 * u), y + 0.95, z - 0.25 * u * u * u + 0.02 * Math.sin(u * 9)];
    });
    this.gorro = grupo([malha(geo, mat('#c8161f', { rugosidade: 0.8 }))], [0, -0.1, -0.03], [0.12, 0, 0.05]);
    this.gorro.add(malha(new THREE.CylinderGeometry(0.75, 0.76, 0.07, 22, 1, true), mat('#a8121a', { rugosidade: 0.8, dupla: true }), [0, 0.03, 0]));
    cab.g.add(this.gorro);
    // nariz grande, redondo e rosado
    cab.g.add(malha(new THREE.SphereGeometry(0.19, 16, 12), new THREE.MeshStandardMaterial({ color: '#f4a08e', roughness: 0.55 }), [0, -0.16, 0.66]));
    // bigode sob o nariz
    for (const s of [-1, 1]) cab.g.add(malha(FOFO(60 + s), PELO, [s * 0.16, -0.32, 0.6], [0.1, s * 0.4, -s * 0.35], [0.2, 0.09, 0.1]));
    // barba grande: fundo (atrás da boca), lados e o queixo que desce com a boca
    cab.g.add(malha(FOFO(70), PELO, [0, -0.5, 0.42], undefined, [0.36, 0.2, 0.12]));
    for (const s of [-1, 1]) cab.g.add(malha(FOFO(71 + s), PELO, [s * 0.38, -0.45, 0.36], undefined, [0.24, 0.34, 0.24]));
    this.queixo = grupo();
    this.queixo.add(malha(FOFO(80), PELO, [0, -0.95, 0.42], undefined, [0.4, 0.32, 0.26]));
    this.queixo.add(malha(FOFO(81), PELO, [0, -1.22, 0.36], undefined, [0.3, 0.24, 0.22]));
    this.queixo.add(malha(FOFO(82), PELO, [0, -1.42, 0.3], undefined, [0.17, 0.15, 0.15]));
    this.queixo.add(malha(FOFO(83), PELO, [0, -0.9, 0.12], undefined, [0.5, 0.4, 0.3]));
    cab.g.add(this.queixo);
    // boca entre o bigode e a barba
    cab.sorriso.position.set(0.0, -0.44, 0.58); cab.bocaO.position.set(0.0, -0.47, 0.58); cab.bocaReta.position.set(0.0, -0.46, 0.585);
    this.expressao('feliz');
  }
  expressao(tipo) {
    super.expressao(tipo === 'bravo' ? 'meh' : tipo);
    const c = this.cab;
    for (const o of [c.olhoE, c.olhoD, c.piscaE, c.piscaD]) o.visible = false;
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
