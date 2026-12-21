// Ep. 54: personagens novos e figurino. Todos com olhos e exatamente dois braços.
// - Bacteria: bastonete verde com olhos, boca e dois bracinhos; chapéu de festa opcional; perde a cor no calor.
// - EsporoGrande: a mesma bactéria dormindo dentro de uma casca grossa (abre na frente); a casca racha e cai.
// - Abelha: fofa, listrada, olhos, duas asas e dois braços; ferrão solta a gota roxa.
// - Avo: corpo da Cozinheira (mesmo braço de dois segmentos) com cabeça nova: coque branco, óculos redondos,
//   xale lilás e chinelo. Não é ninguém real.
// - vestir(chef, {...}): roupão, touca de dormir, cabelo bagunçado (sem chapéu); sentar(chef, k); cinza(chef, on).
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin } from './efeitos.js';
import { Cozinheira } from './modelos.js';

const C1 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 2);

// ================================================================ bactéria
const CAPS = new THREE.CapsuleGeometry(0.5, 1.0, 6, 14).rotateZ(Math.PI / 2);
const PRETO = () => mat('#1a1210', { rugosidade: 0.5 });
export class Bacteria {
  constructor(cor = '#5fd14a') {
    this.cor = cor;
    const g = (this.g = grupo());
    this.m = matDin(cor, { rugosidade: 0.55, liso: true });
    this.mEsc = matDin('#3fa832', { rugosidade: 0.6, liso: true });
    this.corpo = grupo();
    this.corpo.add(malha(CAPS, this.m));
    for (const [x, y] of [[-0.55, 0.22], [0.62, -0.18], [-0.15, -0.3], [0.3, 0.3]]) this.corpo.add(malha(BOLA, this.mEsc, [x, y, 0.42], undefined, [0.09, 0.07, 0.05]));
    g.add(this.corpo);
    // rosto (na frente, +z)
    const BR = mat('#ffffff', { rugosidade: 0.3 });
    this.olhos = grupo();
    for (const s of [-1, 1]) {
      this.olhos.add(malha(BOLA, BR, [s * 0.2, 0.1, 0.42], undefined, [0.16, 0.19, 0.08]));
      this.olhos.add(malha(BOLA, PRETO(), [s * 0.19, 0.08, 0.49], undefined, [0.085, 0.1, 0.04]));
      this.olhos.add(malha(BOLA, BR, [s * 0.19 + 0.03, 0.13, 0.52], undefined, 0.028));
    }
    this.fechados = grupo();
    for (const s of [-1, 1]) this.fechados.add(malha(new THREE.TorusGeometry(0.11, 0.028, 4, 10, Math.PI), PRETO(), [s * 0.2, 0.08, 0.47], [0, 0, Math.PI]));
    this.sorriso = malha(new THREE.TorusGeometry(0.1, 0.03, 4, 10, Math.PI), mat('#8e1f22'), [0, -0.13, 0.47], [0, 0, Math.PI]);
    this.bocaO = malha(BOLA, mat('#8e1f22'), [0, -0.16, 0.47], undefined, [0.09, 0.11, 0.04]);
    g.add(this.olhos, this.fechados, this.sorriso, this.bocaO);
    // dois bracinhos (ombro no flanco, pivô gira em z)
    this.bracos = [-1, 1].map((s) => {
      const piv = grupo([], [s * 0.93, -0.05, 0.12]);
      piv.add(malha(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 6), this.m, [s * 0.18, -0.105, 0], [0, 0, -s * 2.09]));
      piv.add(malha(BOLA, this.m, [s * 0.37, -0.21, 0], undefined, 0.11));
      g.add(piv);
      return { piv, s };
    });
    // chapéu de festa
    this.chapeu = grupo([], [0.1, 0.48, 0], [0, 0, -0.25]);
    this.chapeu.add(malha(new THREE.ConeGeometry(0.2, 0.5, 10), mat('#ff4b8a', { rugosidade: 0.5 }), [0, 0.25, 0]));
    this.chapeu.add(malha(new THREE.TorusGeometry(0.17, 0.035, 4, 12), mat('#ffd23f'), [0, 0.1, 0], [Math.PI / 2, 0, 0]));
    this.chapeu.add(malha(BOLA, mat('#ffd23f'), [0, 0.52, 0], undefined, 0.07));
    g.add(this.chapeu);
    g.traverse((o) => { o.castShadow = false; });
    this.aplicar({});
  }
  /**
   * e: { pos, s, rot (z), yaw, braco 0..1 (levanta), olhos 'aberto'|'fechado', boca 'sorri'|'o', chapeu, cinza 0..1,
   *      alfa 0..1, estica (x), t }
   */
  aplicar(e) {
    const g = this.g;
    g.visible = (e.alfa ?? 1) > 0.01 && (e.s ?? 1) > 1e-5;
    if (!g.visible) return;
    if (e.pos) g.position.set(...e.pos);
    g.scale.setScalar(e.s ?? 1);
    g.rotation.set(0, e.yaw ?? 0, e.rot ?? 0);
    const est = e.estica ?? 0;
    this.corpo.scale.set(1 + est, 1 - 0.18 * est, 1 - 0.1 * est);
    const t = e.t ?? 0;
    const br = clamp(e.braco ?? 0);
    this.bracos.forEach(({ piv, s }) => { piv.rotation.z = s * (br * 1.6 + 0.15 * Math.sin(t * 6 + s)); piv.position.x = s * (0.93 + 1.0 * est); });
    const fech = e.olhos === 'fechado';
    this.olhos.visible = !fech; this.fechados.visible = fech;
    this.bocaO.visible = e.boca === 'o'; this.sorriso.visible = e.boca !== 'o';
    this.chapeu.visible = !!e.chapeu;
    const c = clamp(e.cinza ?? 0);
    this.m.color.set(this.cor).lerp(C1.set('#9a9a9a'), c);
    this.mEsc.color.set('#3fa832').lerp(C1.set('#7d7d7d'), c);
    const a = clamp(e.alfa ?? 1);
    for (const m of [this.m, this.mEsc]) { m.transparent = a < 0.999; m.opacity = a; }
  }
}

// ================================================================ esporo grande (bactéria dormindo na casca)
export class EsporoGrande {
  constructor() {
    const g = (this.g = grupo());
    this.bac = new Bacteria();
    g.add(this.bac.g);
    const CASCA = mat('#b9844b', { rugosidade: 0.85, dupla: true });
    const geo = (phi0, len) => tremer(new THREE.SphereGeometry(1, 18, 12, phi0, len, 0, Math.PI), 0.06, 3);
    // casca aberta na frente (+z = phi pi/2): duas metades
    const ab = 0.75;
    this.metades = [
      { g: grupo([malha(geo(Math.PI / 2 + ab, Math.PI - ab), CASCA)], [0, 0, 0]), s: 1 },
      { g: grupo([malha(geo(1.5 * Math.PI, Math.PI - ab), CASCA)], [0, 0, 0]), s: -1 },
    ];
    this.metades.push({ g: grupo([malha(tremer(new THREE.SphereGeometry(1, 14, 8, Math.PI / 2 - ab - 0.15, 2 * ab + 0.3, Math.PI * 0.6, Math.PI * 0.4), 0.05, 5), CASCA)], [0, 0, 0]), s: 0 });
    for (const m of this.metades) { m.g.scale.set(1.35, 0.95, 0.95); g.add(m.g); }
    g.traverse((o) => { o.castShadow = false; });
  }
  /** e: { racha 0..1 (casca abre e cai), acorda 0..1 (olhos, braços, bocejo), t } */
  aplicar(e) {
    const r = clamp(e.racha ?? 0), ac = clamp(e.acorda ?? 0), t = e.t ?? 0;
    this.metades.forEach(({ g, s }) => {
      g.rotation.set(s === 0 ? 0.8 * r : 0, -s * 1.1 * r, s * 0.4 * r);
      g.position.set(s * 0.7 * r, -0.9 * r * r - (s === 0 ? 0.4 * r : 0), (s === 0 ? 0.3 : -0.3) * r);
      g.visible = r < 0.98;
    });
    const boceja = ac > 0.2 && ac < 0.85;
    this.bac.aplicar({
      pos: [0, 0.15 * ac, 0.05], s: 0.85 + 0.15 * ac, rot: 0.05 * Math.sin(t * 2),
      braco: ac > 0.15 ? 0.6 + 0.4 * Math.sin(Math.min(1, ac * 1.3) * Math.PI / 2) : -0.3,
      olhos: ac > 0.35 ? 'aberto' : 'fechado', boca: boceja ? 'o' : 'sorri', estica: 0.25 * Math.sin(Math.PI * ac), t,
    });
  }
}

// ================================================================ abelha
export class Abelha {
  constructor() {
    const g = (this.g = grupo());
    const { tex } = (() => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 128;
      const x = c.getContext('2d');
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#2b2118' : '#ffc928'; x.fillRect(0, i * 16, 64, 16); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { tex };
    })();
    const corpo = malha(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), [0, 0, 0], [0, 0, Math.PI / 2], [0.75, 1.05, 0.75]);
    g.add(corpo);
    g.add(malha(new THREE.ConeGeometry(0.16, 0.4, 8), PRETO(), [-1.15, -0.05, 0], [0, 0, Math.PI / 2]));
    this.ferrao = [-1.35, -0.05, 0];
    // cabeça
    const cab = grupo([], [1.05, 0.35, 0.1]);
    cab.add(malha(BOLA, mat('#ffc928', { rugosidade: 0.6 }), [0, 0, 0], undefined, 0.62));
    const BR = mat('#ffffff', { rugosidade: 0.3 });
    for (const s of [-1, 1]) {
      cab.add(malha(BOLA, BR, [s * 0.22, 0.1, 0.5], undefined, [0.17, 0.22, 0.1]));
      cab.add(malha(BOLA, PRETO(), [s * 0.21, 0.08, 0.58], undefined, [0.09, 0.12, 0.05]));
      cab.add(malha(BOLA, BR, [s * 0.21 + 0.035, 0.13, 0.62], undefined, 0.03));
      cab.add(malha(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 5), PRETO(), [s * 0.2, 0.75, 0.05], [0, 0, -s * 0.35]));
      cab.add(malha(BOLA, PRETO(), [s * 0.28, 0.98, 0.05], undefined, 0.07));
      cab.add(malha(BOLA, mat('#ff8b7a'), [s * 0.38, -0.12, 0.45], undefined, [0.09, 0.06, 0.04]));
    }
    cab.add(malha(new THREE.TorusGeometry(0.12, 0.03, 4, 10, Math.PI), mat('#8e1f22'), [0, -0.18, 0.56], [0, 0, Math.PI]));
    cab.rotation.y = -0.5;
    g.add(cab);
    // asas
    const mAsa = matDin('#e6f7ff', { rugosidade: 0.1, opacidade: 0.6, dupla: true, depthWrite: false });
    this.asas = [-1, 1].map((s) => {
      const p = grupo([], [0.1, 0.6, s * 0.2]);
      const a = malha(new THREE.CircleGeometry(0.5, 16), mAsa, [0, 0.4, 0], [Math.PI / 2, 0, 0], [0.65, 1, 1]);
      a.renderOrder = 9; p.add(a); g.add(p); return { p, s };
    });
    // dois braços
    this.bracos = [-1, 1].map((s) => {
      const p = grupo([], [0.55, -0.35, s * 0.45]);
      p.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 5), PRETO(), [0.08, -0.18, 0], [0, 0, 0.4]));
      p.add(malha(BOLA, mat('#ffc928'), [0.18, -0.4, 0], undefined, 0.09));
      g.add(p); return { p, s };
    });
    g.traverse((o) => { o.castShadow = false; });
  }
  /** e: { pos, s, yaw, voa 0..1 (bate as asas), acena 0..1, t } */
  aplicar(e) {
    const t = e.t ?? 0;
    if (e.pos) this.g.position.set(...e.pos);
    this.g.scale.setScalar(e.s ?? 1);
    this.g.rotation.set(0, e.yaw ?? 0, 0.1 * Math.sin(t * 3));
    const bate = (e.voa ?? 0) > 0.01 ? Math.sin(t * 60) * 0.7 * e.voa : 0.15 * Math.sin(t * 4);
    this.asas.forEach(({ p, s }) => { p.rotation.x = s * (0.35 + bate); });
    const ac = clamp(e.acena ?? 0);
    this.bracos.forEach(({ p, s }, i) => { p.rotation.z = i === 1 ? ac * (2.2 + 0.4 * Math.sin(t * 12)) : 0.2 * Math.sin(t * 5); });
  }
}

// ================================================================ avó (corpo da Cozinheira, cabeça e roupa novas)
function cabecaAvo() {
  const PELE = mat('#eab896', { rugosidade: 0.85 });
  const CAB = mat('#f1f1f1', { rugosidade: 0.95 });
  const PR = PRETO();
  const BOCA = mat('#8e1f22', { rugosidade: 0.7 });
  const g = grupo();
  g.add(malha(new THREE.IcosahedronGeometry(0.62, 2), PELE));
  g.add(malha(tremer(new THREE.SphereGeometry(0.665, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), 0.02, 6), CAB, [0, 0.02, -0.03], [-0.35, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.3, 1), 0.03, 4), CAB, [0, 0.55, -0.42]));
  function olho(x, lado) {
    const o = grupo([], [x, 0.02, 0.56]);
    o.add(malha(new THREE.SphereGeometry(0.09, 8, 6), PR, [0, 0, 0], undefined, [0.85, 1.15, 0.5]));
    o.add(malha(new THREE.SphereGeometry(0.028, 5, 4), mat('#ffffff', { rugosidade: 0.3 }), [0.03, 0.045, 0.05]));
    return o;
  }
  const olhoE = olho(-0.22, -1), olhoD = olho(0.22, 1);
  const pisca = (x) => malha(new THREE.TorusGeometry(0.08, 0.024, 3, 8, Math.PI), PR, [x, -0.01, 0.57], [0.1, x > 0 ? 0.3 : -0.3, 0]);
  const piscaE = pisca(-0.22), piscaD = pisca(0.22);
  g.add(olhoE, olhoD, piscaE, piscaD);
  // óculos redondos
  const ARO = mat('#8a5a32', { rugosidade: 0.4 });
  for (const s of [-1, 1]) g.add(malha(new THREE.TorusGeometry(0.15, 0.022, 5, 16), ARO, [s * 0.22, 0.02, 0.62]));
  g.add(malha(new THREE.BoxGeometry(0.14, 0.025, 0.02), ARO, [0, 0.05, 0.64]));
  const sobE = malha(new THREE.BoxGeometry(0.14, 0.03, 0.03), CAB, [-0.22, 0.22, 0.56], [0, -0.3, 0.12]);
  const sobD = malha(new THREE.BoxGeometry(0.14, 0.03, 0.03), CAB, [0.22, 0.21, 0.56], [0, 0.3, -0.12]);
  g.add(sobE, sobD);
  for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.08, 6, 4), mat('#ff9a8a', { rugosidade: 0.9 }), [s * 0.36, -0.16, 0.46], [0, s * 0.6, 0], [1, 0.6, 0.35]));
  const sorriso = grupo([], [0.0, -0.25, 0.565], [0.3, 0, 0]);
  sorriso.add(malha(new THREE.CircleGeometry(0.12, 10, Math.PI, Math.PI), BOCA, [0, 0, 0], undefined, [1, 0.7, 1]));
  const bocaO = grupo([], [0, -0.27, 0.56], [0.35, 0, 0]);
  bocaO.add(malha(new THREE.CircleGeometry(0.08, 10), BOCA, [0, 0, 0], undefined, [0.8, 1.1, 1]));
  const bocaReta = malha(new THREE.BoxGeometry(0.18, 0.03, 0.03), BOCA, [0, -0.26, 0.56], [0.3, 0, 0]);
  g.add(sorriso, bocaO, bocaReta);
  return { g, olhoE, olhoD, piscaE, piscaD, sorriso, bocaO, bocaReta, sobE, sobD };
}
const TROCA_AVO = { '#fbfaf6': '#7d9fd6', '#2f3542': '#e3cbb5', '#1d1d22': '#e86a8a', '#e8352b': '#c9a3e6', '#2b2b2b': '#ffffff', '#d9a27a': '#eab896' };
export class Avo extends Cozinheira {
  constructor() {
    super();
    // troca as cores do corpo (vestido azul, xale lilás, meia clara, chinelo rosa) e tira o avental
    this.corpo.traverse((o) => {
      if (!o.isMesh || !o.material?.color) return;
      const hex = '#' + o.material.color.getHexString();
      if (hex === '#e8402f') { o.visible = false; return; }
      if (TROCA_AVO[hex]) o.material = mat(TROCA_AVO[hex], { rugosidade: 0.85, dupla: o.material.side === THREE.DoubleSide });
    });
    // xale lilás nos ombros
    this.corpo.add(malha(new THREE.CylinderGeometry(0.23, 0.29, 0.2, 14, 1, true), mat('#c9a3e6', { rugosidade: 0.9, dupla: true }), [0, 0.95, 0]));
    this.corpo.add(malha(new THREE.ConeGeometry(0.12, 0.2, 3), mat('#c9a3e6', { rugosidade: 0.9 }), [0, 0.82, 0.22], [Math.PI, 0, 0]));
    // cabeça nova
    this.corpo.remove(this.cab.g);
    const cab = cabecaAvo();
    cab.g.scale.setScalar(0.36);
    cab.g.position.set(0, 1.27, 0);
    this.corpo.add(cab.g);
    this.cab = cab;
    this.expressao('feliz');
  }
}

// ================================================================ figurino e poses da Cozinheira
const MAT_ROUPAO = mat('#f29bb8', { rugosidade: 0.9, dupla: true });
/** chef: Cozinheira. o: { roupao, touca, bagunca } (sem chapéu quando roupao, touca ou bagunca). */
export function vestir(chef, o = {}) {
  const u = chef.userData54 ?? (chef.userData54 = {});
  if (!u.feito) {
    u.feito = true;
    u.chapeu = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
    u.roupao = grupo([
      malha(new THREE.CylinderGeometry(0.235, 0.29, 0.66, 14, 1, true), MAT_ROUPAO, [0, 0.68, 0]),
      malha(new THREE.TorusGeometry(0.255, 0.03, 5, 16), mat('#d9668c'), [0, 0.66, 0], [Math.PI / 2, 0, 0]),
      malha(new THREE.BoxGeometry(0.07, 0.3, 0.02), MAT_ROUPAO, [-0.07, 0.86, 0.22], [0, 0, -0.35]),
      malha(new THREE.BoxGeometry(0.07, 0.3, 0.02), MAT_ROUPAO, [0.07, 0.86, 0.22], [0, 0, 0.35]),
    ]);
    chef.corpo.add(u.roupao);
    u.mangas = chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot]);
    u.matManga = u.mangas[0].material;
    u.touca = grupo([], [0, 0.42, -0.04], [-0.15, 0, 0.25]);
    u.touca.add(malha(new THREE.ConeGeometry(0.62, 1.1, 14, 1, true), mat('#6cb8ff', { rugosidade: 0.9, dupla: true }), [0, 0.45, -0.05], [-0.5, 0, 0]));
    u.touca.add(malha(new THREE.TorusGeometry(0.62, 0.1, 6, 18), mat('#ffffff', { rugosidade: 0.9 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
    u.touca.add(malha(BOLA, mat('#ffffff', { rugosidade: 0.9 }), [0, 0.65, -0.62], undefined, 0.16));
    chef.cab.g.add(u.touca);
    u.bagunca = grupo();
    const CAB = mat('#4a2716', { rugosidade: 0.9 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 1.6 - 0.8;
      u.bagunca.add(malha(new THREE.ConeGeometry(0.1, 0.34, 4), CAB, [Math.sin(a) * 0.42, 0.5 + 0.06 * (i % 2), Math.cos(a) * 0.3 - 0.1], [Math.cos(a) * 0.6 - 0.2, 0, -Math.sin(a) * 0.7]));
    }
    chef.cab.g.add(u.bagunca);
  }
  const semChapeu = !!(o.roupao || o.touca || o.bagunca);
  if (u.chapeu) u.chapeu.visible = !semChapeu;
  u.roupao.visible = !!o.roupao;
  for (const m of u.mangas) m.material = o.roupao ? MAT_ROUPAO : u.matManga;
  u.touca.visible = !!o.touca;
  u.bagunca.visible = !!(o.bagunca || o.roupao);
}
/** Sentada: pernas para frente (k 0..1). Chame depois de chef.andar(). Baixa o corpo de `desce`. */
export function sentar(chef, k = 1, desce = 0.07) {
  chef.pernas.forEach((p) => { p.rotation.x = -1.45 * k; });
  chef.corpo.position.y -= desce * k;
}
/** Preto e branco (só este objeto): troca cada material pela cópia cinza dele (chame depois de vestir). */
export function cinza(obj, on) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const cur = o.material;
    const base = cur.userData.ehCinza ? cur.userData.base : cur;
    if (on && !base.userData.cinza) {
      const m = base.clone();
      if (m.color) { const c = m.color; const l = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; m.color.setRGB(l, l, l); }
      if (m.emissive) m.emissive.setRGB(0, 0, 0);
      m.userData = { ehCinza: true, base };
      base.userData.cinza = m;
    }
    o.material = on ? base.userData.cinza : base;
  });
}
