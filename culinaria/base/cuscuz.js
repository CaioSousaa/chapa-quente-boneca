// Modelos novos do Ep. 08 (cuscuz com ovo): cuscuzeira em corte (água, disco furado, flocão
// instanciado, vapor por dentro que passa ou fica preso, tampa), pacote de flocão, tigela com o
// flocão que molha, copo de água, prato com o cuscuz desenformado (fofinho, farofa que desmancha,
// pedra), ovo frito, carteira vazia com traça, mochila, cuscuz paulista e a lupa do vapor.
import { THREE, mat, malha, grupo, rng, tremer, deformar, haste } from 'lowpoly';
import { clamp, lerp, suave, ruido } from 'anim';
import { matDin, instanciado, poe, canvasTex, escreve, qEuler, frac, ZERO } from './efeitos.js';

const C1 = new THREE.Color(), C2 = new THREE.Color(), C3 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const Q1 = new THREE.Quaternion();
export const COR_FLOCO = ['#f8e6a6', '#e8b545', '#f5c42c']; // seco, molhado, cozido
/** Cor do flocão no estado k (0 seco, 1 molhado, 2 cozido), com variação v (-1..1). */
function corFloco(k, v, alvo = C1) {
  const i = Math.min(1, Math.floor(clamp(k, 0, 1.999)));
  alvo.set(COR_FLOCO[i]).lerp(C2.set(COR_FLOCO[i + 1]), clamp(k - i));
  return alvo.offsetHSL(0, 0, 0.05 * v);
}
// floco: pedrinha achatada e irregular
export const FLOCO_GEO = (() => {
  const g = tremer(new THREE.IcosahedronGeometry(1, 0), 0.22, 4);
  g.scale(1, 0.45, 1);
  g.computeVertexNormals();
  return g;
})();

// ================================================================ geometria em corte (do Ep. 02/05)
function meiaVolta(perfil, segs) {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs, Math.PI / 2, Math.PI);
}
function faceCorte(contorno) {
  const forma = new THREE.Shape(contorno.map(([r, y]) => new THREE.Vector2(r, y)));
  const g1 = new THREE.ShapeGeometry(forma);
  return [g1, g1.clone().scale(-1, 1, 1)];
}
function semRepetidos(pts) {
  const out = [];
  for (const p of pts) { const u = out[out.length - 1]; if (!u || u[0] !== p[0] || u[1] !== p[1]) out.push(p); }
  return out;
}
function camada(r, mTopo, mCorte, segs = 20) {
  const cil = new THREE.CylinderGeometry(r, r, 1, segs, 1, false, Math.PI / 2, Math.PI).translate(0, 0.5, 0);
  const face = new THREE.PlaneGeometry(2 * r, 1).translate(0, 0.5, 0.0004);
  const a = malha(cil, mTopo), b = malha(face, mCorte);
  a.castShadow = b.castShadow = false;
  a.renderOrder = b.renderOrder = 4;
  const g = grupo([a, b]);
  g.visible = false;
  return g;
}
function poeCamada(c, base, h) {
  c.visible = h > 0.0012;
  c.position.y = base;
  c.scale.y = Math.max(h, 0.0012);
}

// ================================================================ cuscuzeira em corte
/**
 * Cuscuzeira de alumínio aberta pela frente (z > 0). Embaixo a água, no meio o disco furado e em
 * cima o flocão. A tampa é um grupo à parte (`this.tampa`), que a cena põe na mão ou no lugar.
 */
export class Cuscuzeira {
  constructor() {
    const R = (this.R = 0.13), H = (this.H = 0.29);
    const rIn = (this.rIn = R - 0.008), fundo = (this.fundo = 0.012);
    const yd = (this.yDisco = 0.118);
    this.g = grupo();
    const c = (this.corpo = grupo());
    this.g.add(c);
    const ALU = mat('#d3d9e0', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const mDentro = mat('#e6eaee', { metal: 0.25, rugosidade: 0.45, dupla: true });
    const mCorte = mat('#7c8794', { rugosidade: 0.5, dupla: true });
    const fora = [[0, 0], [R - 0.015, 0], [R, 0.015], [R, yd - 0.012], [R + 0.009, yd - 0.006], [R + 0.009, yd + 0.008], [R, yd + 0.014],
      [R, H - 0.005], [R + 0.007, H], [R + 0.007, H + 0.006], [rIn, H + 0.006]];
    const dentro = [[rIn, H + 0.006], [rIn, fundo], [0, fundo]];
    c.add(malha(meiaVolta(fora, 26), ALU), malha(meiaVolta(dentro, 26), mDentro));
    for (const geo of faceCorte(semRepetidos([...fora, ...dentro]))) { const m = malha(geo, mCorte); m.position.z = 0.0002; c.add(m); }
    // alças dos lados
    for (const s of [-1, 1]) c.add(malha(new THREE.BoxGeometry(0.05, 0.016, 0.03), mat('#26272b', { rugosidade: 0.55 }), [s * (R + 0.03), H - 0.03, -0.03]));

    // disco furado: meio disco com furos (visto de cima) + faixa no corte com os furos vazados
    const tDisco = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#c4ccd4'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#3d454f';
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
        x.beginPath(); x.arc(14 + i * 29 + (j % 2) * 14, 14 + j * 29, 6, 0, Math.PI * 2); x.fill();
      }
    });
    const disco = malha(new THREE.CircleGeometry(rIn - 0.001, 28, 0, Math.PI).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: tDisco.tex, metalness: 0.4, roughness: 0.35, side: THREE.DoubleSide }), [0, yd, 0]);
    disco.receiveShadow = false;
    const tFaixa = canvasTex(512, 16, (x, w, h) => {
      for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#a7b0ba' : 'rgba(0,0,0,0)'; x.fillRect((i * w) / 32, 0, w / 32 + 1, h); }
    });
    const faixa = malha(new THREE.PlaneGeometry(2 * rIn, 0.008), new THREE.MeshBasicMaterial({ map: tFaixa.tex, transparent: true, side: THREE.DoubleSide }), [0, yd - 0.002, 0.0008]);
    c.add(disco, faixa);
    // ressalto onde o disco apoia
    c.add(malha(new THREE.CylinderGeometry(rIn, rIn, 0.006, 26, 1, true, Math.PI / 2, Math.PI), mCorte, [0, yd - 0.006, 0]));

    // água
    this.mAgua = matDin('#2aa6ee', { rugosidade: 0.2, opacidade: 0.6, depthWrite: false });
    this.mAguaC = matDin('#58c3f6', { rugosidade: 0.3, opacidade: 0.7, depthWrite: false });
    this.cAgua = camada(rIn - 0.001, this.mAgua, this.mAguaC);
    c.add(this.cAgua);
    this.nB = 12;
    this.bolhas = instanciado(BOLA, matDin('#ffffff', { rugosidade: 0.2, opacidade: 0.65, depthWrite: false }), this.nB);
    this.bolhas.renderOrder = 5;
    c.add(this.bolhas);

    // massa (o bloco liso da "pedra"): meio cilindro + face do corte, por cima dos flocos
    this.mMassa = matDin('#d9a52a', { rugosidade: 0.3, opacidade: 0, depthWrite: false });
    this.cMassa = camada(rIn - 0.002, this.mMassa, this.mMassa);
    this.cMassa.children.forEach((m) => { m.renderOrder = 7; });
    c.add(this.cMassa);

    // flocão: metade no plano do corte (é o que aparece), metade no fundo
    const N = (this.nF = 360);
    this.flocos = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true }), N);
    this.flocos.renderOrder = 6;
    c.add(this.flocos);
    const r = rng(31);
    this.fl = Array.from({ length: N }, (_, i) => {
      const face = i % 5 < 3;
      let x, z;
      if (face) { x = (r() * 2 - 1) * (rIn - 0.011); z = -0.003 - r() * 0.013; }
      else {
        const a = Math.PI + r() * Math.PI, d = Math.sqrt(r()) * (rIn - 0.012);
        x = Math.cos(a) * d; z = Math.min(Math.sin(a) * d, -0.018 - r() * 0.02);
      }
      return { x, z, h: r(), s: 0.0085 + r() * 0.0035, rot: [r() * 6, r() * 6, r() * 6], v: r() * 2 - 1 };
    });
    const ordem = this.fl.map((_, i) => i).sort((a, b) => this.fl[a].h - this.fl[b].h);
    this.rank = new Array(N);
    ordem.forEach((i, k) => { this.rank[i] = k; });

    // vapor por dentro: sobe da água, passa pelo disco e pelos flocos (ou fica preso embaixo)
    this.nV = 22;
    this.vapor = instanciado(BOLA, matDin('#ffffff', { rugosidade: 1, opacidade: 0.75, depthWrite: false }), this.nV);
    this.vapor.renderOrder = 8;
    c.add(this.vapor);

    // tampa (metade de trás + face do corte) e pegador
    const t = (this.tampa = grupo());
    const pT = [[0, 0], [R + 0.012, 0], [R + 0.012, 0.012], [R * 0.92, 0.032], [R * 0.5, 0.052], [0.02, 0.058], [0, 0.058]];
    t.add(malha(meiaVolta(pT, 26), ALU));
    for (const geo of faceCorte(pT)) { const m = malha(geo, mCorte); m.position.z = 0.0003; t.add(m); }
    t.add(malha(new THREE.CylinderGeometry(0.018, 0.022, 0.024, 10), mat('#26272b', { rugosidade: 0.55 }), [0, 0.07, -0.006]));
    this.pegador = [0, 0.085, 0];
  }

  /** Posição da tampa no lugar (referencial da cuscuzeira). */
  tampaNoLugar() { return [0, this.H + 0.006, 0]; }

  /**
   * e = { enche 0..1, alt (altura do flocão cheio, m), cor 0..2 (seco, molhado, cozido), aperta 0..1,
   *       massa 0..1 (bloco liso da pedra), incha 0..1, agua (m), ferve, vapor 0..1, tranca 0..1 }
   */
  aplicar(e, t) {
    const { yDisco: yd, fundo, rIn } = this;
    // água e bolhas
    const agua = e.agua ?? 0.05;
    poeCamada(this.cAgua, fundo + 0.001, agua);
    const fv = e.ferve ?? 0;
    for (let i = 0; i < this.nB; i++) {
      if (fv <= 0.01) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (1.1 + 0.5 * Math.abs(ruido(i, 3))) + i / this.nB);
      poe(this.bolhas, i, ruido(i, 1) * (rIn - 0.02), fundo + 0.006 + f * agua, -0.004 - 0.02 * Math.abs(ruido(i, 2)), 0.005 * fv * (0.6 + f));
    }
    this.bolhas.instanceMatrix.needsUpdate = true;

    // flocos
    const enche = clamp(e.enche ?? 0), aperta = clamp(e.aperta ?? 0), incha = clamp(e.incha ?? 0);
    const alt = (e.alt ?? 0.11) * (1 - 0.42 * aperta) * (1 + 0.1 * incha);
    const cor = e.cor ?? 0, N = this.nF;
    for (let i = 0; i < N; i++) {
      const p = this.fl[i];
      const k = clamp(enche * N * 1.0 - this.rank[i]); // 0 ainda não caiu, 1 no lugar
      if (k <= 0) { this.flocos.setMatrixAt(i, ZERO); continue; }
      const y = yd + 0.006 + p.h * alt + (1 - suave(k)) * 0.12;
      const s = p.s * (1 + 0.22 * incha) * (0.4 + 0.6 * k);
      const ach = 1 - 0.6 * aperta;
      poe(this.flocos, i, p.x * (1 - 0.02 * incha), y, p.z, s * (1 + 0.4 * aperta), s * (1 - 0.3 * aperta), s * (1 + 0.4 * aperta),
        qEuler(p.rot[0] * ach, p.rot[1], p.rot[2] * ach, 'XYZ', Q1));
      this.flocos.setColorAt(i, corFloco(cor, p.v));
    }
    this.flocos.instanceMatrix.needsUpdate = true;
    if (this.flocos.instanceColor) this.flocos.instanceColor.needsUpdate = true;
    // massa da pedra
    const ms = clamp(e.massa ?? 0);
    this.mMassa.opacity = ms;
    this.mMassa.color.copy(C3.set('#e0ad2e')).lerp(C2.set('#c99520'), ms);
    poeCamada(this.cMassa, yd + 0.003, ms > 0.01 ? alt + 0.012 : 0);

    // vapor de dentro
    const vp = e.vapor ?? 0, tr = clamp(e.tranca ?? 0);
    const topo = yd + 0.006 + (enche > 0.05 ? alt : 0) + 0.04;
    for (let i = 0; i < this.nV; i++) {
      if (vp <= 0.01) { this.vapor.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (0.55 + 0.25 * Math.abs(ruido(i, 4))) + i / this.nV);
      const y0 = fundo + agua + 0.004;
      const yMax = lerp(topo, yd - 0.012, tr);
      const y = Math.min(y0 + f * (topo - y0), yMax);
      const preso = y >= yMax - 0.001 && tr > 0.5;
      const x = ruido(i, 1) * (rIn - 0.025) + 0.006 * Math.sin(t * 3 + i);
      const s = (preso ? 0.011 : 0.006 + 0.007 * f) * vp * Math.min(1, f / 0.08) * (preso ? 1 : (1 - f) ** 0.4);
      poe(this.vapor, i, x, y, -0.006 - 0.012 * Math.abs(ruido(i, 2)), s * (preso ? 1.5 : 1), s * (preso ? 0.6 : 1), s);
    }
    this.vapor.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ pacote de flocão
/** Pacote em pé, boca aberta em (0, 0.08, 0). */
export function pacoteFlocao() {
  const ct = canvasTex(256, 384, (x, w, h) => {
    x.fillStyle = '#ffb703'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e63946'; x.fillRect(0, h * 0.62, w, h * 0.22);
    x.fillStyle = '#ffffff';
    x.beginPath(); x.ellipse(w / 2, h * 0.47, w * 0.36, h * 0.085, 0, 0, Math.PI * 2); x.fill();
    escreve(x, 'FLOCÃO', w / 2, h * 0.22, 62, '#1b1b1b', null, 900, w * 0.9);
    escreve(x, 'DE MILHO', w / 2, h * 0.34, 34, '#1b1b1b', null, 800, w * 0.9);
    escreve(x, '500 g', w / 2, h * 0.47, 40, '#e63946', null, 900, w * 0.6);
    // espiga
    x.fillStyle = '#ffd23f';
    x.beginPath(); x.ellipse(w / 2, h * 0.73, 22, 34, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#3fa34d';
    x.beginPath(); x.ellipse(w / 2 - 22, h * 0.76, 10, 30, 0.5, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.ellipse(w / 2 + 22, h * 0.76, 10, 30, -0.5, 0, Math.PI * 2); x.fill();
  });
  const lado = mat('#ffa400', { rugosidade: 0.7 });
  const frente = new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7 });
  const g = grupo([malha(new THREE.BoxGeometry(0.1, 0.15, 0.05), [lado, lado, lado, lado, frente, frente])]);
  g.add(malha(new THREE.BoxGeometry(0.1, 0.012, 0.05), mat(COR_FLOCO[0], { rugosidade: 0.95 }), [0, 0.072, 0]));
  return g;
}

// ================================================================ tigela com o flocão
/** Tigela (borda em y 0.075) com um monte de flocão. aplicar({ molha 0..1, agua 0..1, incha 0..1 }). */
export class TigelaFlocao {
  constructor() {
    this.g = grupo();
    const perfil = [[0, 0], [0.06, 0], [0.1, 0.03], [0.115, 0.07], [0.118, 0.076], [0.11, 0.076], [0.106, 0.07], [0.092, 0.032], [0.056, 0.009], [0, 0.009]];
    this.g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 22), mat('#fdfdfb', { rugosidade: 0.35, dupla: true })));
    this.g.add(malha(new THREE.TorusGeometry(0.117, 0.003, 3, 26), mat('#2f8fe0'), [0, 0.074, 0], [Math.PI / 2, 0, 0]));
    this.mMonte = matDin(COR_FLOCO[0], { rugosidade: 0.85 });
    this.monte = malha(new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), this.mMonte, [0, 0.03, 0], undefined, [0.098, 0.04, 0.098]);
    this.g.add(this.monte);
    const n = (this.n = 120);
    this.flocos = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true }), n);
    this.flocos.castShadow = false;
    this.g.add(this.flocos);
    const r = rng(7);
    this.pf = Array.from({ length: n }, () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.094;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 0.03 + 0.04 * (1 - (d / 0.1) ** 2) - r() * 0.004, rot: [r() * 6, r() * 6, r() * 6], v: r() * 2 - 1 };
    });
    this.mAgua = matDin('#4bb8f2', { rugosidade: 0.15, opacidade: 0.75, depthWrite: false });
    this.poca = malha(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), this.mAgua, [0, 0.072, 0]);
    this.poca.renderOrder = 6;
    this.g.add(this.poca);
  }
  aplicar(e) {
    const mo = clamp(e.molha ?? 0), inc = clamp(e.incha ?? 0);
    corFloco(mo, -0.3, this.mMonte.color);
    for (let i = 0; i < this.n; i++) {
      const p = this.pf[i];
      poe(this.flocos, i, p.x, p.y * (1 + 0.12 * inc), p.z, 0.0105 * (1 + 0.2 * inc), 0.0105, 0.0105 * (1 + 0.2 * inc), qEuler(p.rot[0], p.rot[1], p.rot[2], 'XYZ', Q1));
      this.flocos.setColorAt(i, corFloco(mo, p.v));
    }
    this.flocos.instanceMatrix.needsUpdate = true;
    if (this.flocos.instanceColor) this.flocos.instanceColor.needsUpdate = true;
    const ag = clamp(e.agua ?? 0);
    this.poca.visible = ag > 0.02;
    this.poca.scale.set(0.03 + 0.05 * ag, 1, 0.03 + 0.05 * ag);
    this.mAgua.opacity = 0.75 * ag;
  }
}

// ================================================================ copo medidor com água
/** Copo transparente (bico em (-0.045, 0.1, 0)), pegada na alça (+x). aplicar(nivel 0..1). */
export function copoAgua() {
  const g = grupo();
  const vidro = malha(new THREE.CylinderGeometry(0.042, 0.036, 0.1, 14, 1, true), matDin('#dff4ff', { rugosidade: 0.1, opacidade: 0.35, dupla: true, depthWrite: false }), [0, 0.05, 0]);
  vidro.renderOrder = 7;
  g.add(vidro);
  g.add(malha(new THREE.CylinderGeometry(0.036, 0.036, 0.004, 14), matDin('#dff4ff', { opacidade: 0.4 }), [0, 0.002, 0]));
  const agua = malha(new THREE.CylinderGeometry(0.039, 0.035, 1, 14).translate(0, 0.5, 0), matDin('#2f9fe8', { rugosidade: 0.2, opacidade: 0.8, depthWrite: false }), [0, 0.004, 0]);
  agua.renderOrder = 6;
  g.add(agua);
  g.add(malha(new THREE.TorusGeometry(0.026, 0.006, 4, 10, Math.PI), mat('#2f8fe0', { rugosidade: 0.4 }), [0.042, 0.055, 0], [0, 0, -Math.PI / 2]));
  for (let i = 1; i <= 3; i++) g.add(malha(new THREE.BoxGeometry(0.014, 0.002, 0.002), mat('#e8402f'), [0, 0.02 + i * 0.022, 0.041]));
  const aplicar = (nivel) => { agua.visible = nivel > 0.02; agua.scale.y = Math.max(0.001, 0.09 * clamp(nivel)); };
  aplicar(1);
  return { g, aplicar, bico: [-0.045, 0.1, 0], alca: [0.068, 0.055, 0] };
}

// ================================================================ ovo frito (gema firme, borda dourada)
export function ovoFrito() {
  const g = grupo();
  const borda = (k) => deformar(new THREE.CylinderGeometry(1, 1, 0.12, 18, 1), (x, y, z) => {
    const a = Math.atan2(z, x), f = 1 + 0.13 * Math.sin(a * 3 + k) + 0.07 * Math.sin(a * 5 + 2 * k);
    return [x * f, y, z * f];
  });
  g.add(malha(borda(1), mat('#e2ae5c', { rugosidade: 0.7 }), [0, 0.003, 0], undefined, [0.053, 0.05, 0.053]));
  g.add(malha(borda(1.3), mat('#fffcf2', { rugosidade: 0.45 }), [0, 0.006, 0], undefined, [0.047, 0.05, 0.047]));
  g.add(malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f39a12', { rugosidade: 0.65 }), [0.006, 0.011, 0.004], undefined, [0.021, 0.013, 0.021]));
  return g;
}

// ================================================================ prato com o cuscuz desenformado
/**
 * Prato raso com o cuscuz em forma de cilindro (o formato da cuscuzeira). Modos: 'fofo' (amarelo,
 * com poros), 'pedra' (liso, denso e brilhante) e 'farofa' (flocos soltos que desmancham).
 * set({ modo, desmancha 0..1, ovos 0..2 }).
 */
export class PratoCuscuz {
  constructor() {
    this.g = grupo();
    const perfil = [[0, 0], [0.1, 0], [0.13, 0.018], [0.14, 0.026], [0.132, 0.026], [0.118, 0.018], [0, 0.009]];
    this.g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
    this.g.add(malha(new THREE.TorusGeometry(0.137, 0.003, 3, 28), mat('#e8402f'), [0, 0.026, 0], [Math.PI / 2, 0, 0]));
    const RC = (this.RC = 0.08), HC = (this.HC = 0.072);
    this.base = 0.009;
    const pc = [[0, 0], [RC, 0], [RC + 0.003, 0.012], [RC + 0.001, HC - 0.014], [RC - 0.012, HC], [0, HC + 0.004]];
    const geoC = new THREE.LatheGeometry(pc.map(([r, y]) => new THREE.Vector2(r, y)), 24);
    // poros: pontinhos escuros e claros no amarelo
    const tPoros = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#f4c534'; x.fillRect(0, 0, w, h);
      const r = rng(5);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = i % 3 ? 'rgba(170,110,10,0.55)' : 'rgba(255,240,170,0.8)';
        x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 4, 1.5 + r() * 2.5, r() * 3, 0, Math.PI * 2); x.fill();
      }
    });
    tPoros.tex.wrapS = tPoros.tex.wrapT = THREE.RepeatWrapping;
    tPoros.tex.repeat.set(3, 1);
    this.fofo = malha(geoC, new THREE.MeshStandardMaterial({ map: tPoros.tex, roughness: 0.85, flatShading: true }), [0, this.base, 0]);
    this.pedra = malha(geoC, mat('#cf9a1f', { rugosidade: 0.18, metal: 0.05 }), [0, this.base, 0], undefined, [0.97, 0.82, 0.97]);
    this.g.add(this.fofo, this.pedra);
    // farofa: flocos que formam o cilindro e desmancham
    const n = (this.n = 170);
    this.farofa = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, flatShading: true }), n);
    this.farofa.castShadow = false;
    this.g.add(this.farofa);
    const r = rng(11);
    this.pf = Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * RC, y = r() * HC;
      const cai = i % 6 === 0; // estes caem pela borda do prato
      const a2 = a + (r() - 0.5) * 0.6, d2 = cai ? 0.15 + r() * 0.06 : Math.sqrt(r()) * 0.122;
      return { a, d, y, a2, d2, y2: cai ? -0.25 - r() * 0.2 : 0.004 + 0.022 * (1 - d2 / 0.13) * r(), cai, atraso: r() * 0.35, rot: [r() * 6, r() * 6, r() * 6], v: r() * 2 - 1 };
    });
    for (let i = 0; i < n; i++) this.farofa.setColorAt(i, corFloco(0.15, this.pf[i].v));
    // ovos
    this.ovos = [ovoFrito(), ovoFrito()];
    this.posOvo = [[-0.022, HC + 0.006, 0.018, 0.4], [0.03, HC + 0.01, -0.016, 2.1]];
    for (const o of this.ovos) this.g.add(o);
    this.set({ modo: 'fofo', ovos: 0 });
  }
  /** Topo do cuscuz no referencial do prato (onde o ovo pousa). */
  topo() { return [0, this.base + this.HC + 0.01, 0]; }
  set({ modo = 'fofo', desmancha = 0, ovos = 0 }, t = 0) {
    this.fofo.visible = modo === 'fofo';
    this.pedra.visible = modo === 'pedra';
    const fa = modo === 'farofa';
    this.farofa.visible = fa;
    if (fa) {
      for (let i = 0; i < this.n; i++) {
        const p = this.pf[i];
        const k = clamp((desmancha - p.atraso) / 0.65);
        const kk = suave(k);
        const a = lerp(p.a, p.a2, kk), d = lerp(p.d, p.d2, kk);
        let y = this.base + lerp(p.y, Math.max(p.y2, -0.01), kk);
        if (p.cai) y = this.base + lerp(p.y, p.y2, k * k);
        const tremor = k > 0 && k < 1 ? 0.002 * Math.sin(t * 40 + i) : 0;
        poe(this.farofa, i, Math.cos(a) * d + tremor, y, Math.sin(a) * d, 0.0095, 0.0095, 0.0095, qEuler(p.rot[0] + kk * 2, p.rot[1], p.rot[2], 'XYZ', Q1));
      }
      this.farofa.instanceMatrix.needsUpdate = true;
      if (this.farofa.instanceColor) this.farofa.instanceColor.needsUpdate = true;
    }
    this.ovos.forEach((o, i) => {
      const k = clamp(ovos - i);
      o.visible = k > 0.01 && modo === 'fofo';
      const [x, y, z, ry] = this.posOvo[i];
      o.position.set(x, this.base + y + (1 - suave(k)) * 0.09, z);
      o.rotation.set(0.15 * (1 - k) * Math.sin(t * 9), ry, 0);
    });
  }
}

// ================================================================ carteira vazia e a traça
/** Carteira aberta como um livro, de frente para +z. abrir(k 0..1). */
export function carteira() {
  const COURO = mat('#7a4a22', { rugosidade: 0.7 });
  const DENTRO = mat('#c3955c', { rugosidade: 0.85 });
  const BOLSO = mat('#a87a45', { rugosidade: 0.85 });
  const metade = (s) => {
    const h = grupo();
    h.add(malha(new THREE.BoxGeometry(0.1, 0.085, 0.007), COURO, [s * 0.05, 0, 0]));
    h.add(malha(new THREE.BoxGeometry(0.092, 0.077, 0.002), DENTRO, [s * 0.05, 0, 0.0045]));
    for (const y of [0.018, -0.004]) h.add(malha(new THREE.BoxGeometry(0.08, 0.024, 0.003), BOLSO, [s * 0.05, y - 0.012, 0.006]));
    return h;
  };
  const esq = metade(-1), dir = metade(1);
  const g = grupo([esq, dir]);
  const abrir = (k) => { const a = (1 - clamp(k)) * 1.45 + 0.25; esq.rotation.y = a; dir.rotation.y = -a; };
  abrir(1);
  return { g, abrir };
}
/** Traça cinza que bate asa. set(pos [x,y,z], t, vis). */
export class Traca {
  constructor() {
    this.g = grupo();
    const CORPO = mat('#6f665b', { rugosidade: 0.9 });
    this.g.add(malha(new THREE.CapsuleGeometry(0.005, 0.016, 2, 6), CORPO, [0, 0, 0], [0, 0, Math.PI / 2]));
    const ASA = mat('#b9ad98', { rugosidade: 0.9, dupla: true });
    const forma = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.006, 0.026), new THREE.Vector2(-0.012, 0.03), new THREE.Vector2(-0.014, 0.004)]);
    this.asas = [-1, 1].map((s) => {
      const p = grupo();
      const m = malha(new THREE.ShapeGeometry(forma), ASA, [0, 0, 0], [Math.PI / 2, 0, 0]);
      m.scale.z = s;
      p.add(m);
      this.g.add(p);
      return { p, s };
    });
    for (const s of [-1, 1]) this.g.add(haste([0.01, 0, 0], [0.018, 0.008, s * 0.006], 0.0008, 3, CORPO));
  }
  set(pos, t, vis = 1) {
    this.g.visible = vis > 0.01;
    this.g.position.set(...pos);
    this.g.scale.setScalar(Math.max(0.001, vis) * 1.6);
    const bate = 0.25 + 1.0 * Math.abs(Math.sin(t * 26));
    for (const { p, s } of this.asas) p.rotation.x = s * bate;
    this.g.rotation.set(0.3 * Math.sin(t * 5), -0.6 + 0.4 * Math.sin(t * 2.3), 0.2);
  }
}

// ================================================================ mochila (nas costas da cozinheira)
/** No referencial do corpo da cozinheira: corpo da mochila atrás e alças por cima dos ombros. */
export function mochila() {
  const g = grupo();
  const AZ = mat('#3d6fd9', { rugosidade: 0.7 }), ESC = mat('#2b4fa8', { rugosidade: 0.7 }), ZIP = mat('#ffd23f', { rugosidade: 0.4 });
  g.add(malha(deformar(new THREE.BoxGeometry(0.34, 0.42, 0.15, 2, 2, 2), (x, y, z) => [x * (1 - 0.15 * (y > 0 ? 1 : 0) * Math.abs(x) * 4), y, z]), AZ, [0, 0.86, -0.31]));
  g.add(malha(new THREE.BoxGeometry(0.24, 0.16, 0.05), ESC, [0, 0.76, -0.395]));
  g.add(malha(new THREE.BoxGeometry(0.22, 0.008, 0.008), ZIP, [0, 0.84, -0.42]));
  g.add(malha(new THREE.TorusGeometry(0.03, 0.008, 4, 10, Math.PI), ESC, [0, 1.07, -0.31]));
  for (const s of [-1, 1]) {
    const pts = [[s * 0.11, 1.0, -0.2], [s * 0.11, 1.075, -0.03], [s * 0.115, 1.03, 0.16], [s * 0.12, 0.92, 0.215], [s * 0.125, 0.8, 0.232]];
    for (let i = 0; i < pts.length - 1; i++) g.add(haste(pts[i], pts[i + 1], 0.014, 5, ESC));
  }
  return g;
}

// ================================================================ cuscuz paulista
/** Prato com o cuscuz paulista em forma de anel (sardinha, ovo, ervilha e tomate). */
export function cuscuzPaulista() {
  const g = grupo();
  const perfil = [[0, 0], [0.1, 0], [0.13, 0.018], [0.14, 0.026], [0.132, 0.026], [0.118, 0.018], [0, 0.009]];
  g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
  g.add(malha(new THREE.TorusGeometry(0.137, 0.003, 3, 28), mat('#2fbf4f'), [0, 0.026, 0], [Math.PI / 2, 0, 0]));
  const anel = [[0.036, 0], [0.096, 0], [0.099, 0.012], [0.094, 0.058], [0.082, 0.072], [0.05, 0.072], [0.04, 0.06], [0.034, 0.012], [0.036, 0]];
  g.add(malha(new THREE.LatheGeometry(anel.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#e0892f', { rugosidade: 0.75 }), [0, 0.009, 0]));
  const PRATA = mat('#a9bccd', { rugosidade: 0.3, metal: 0.4 }), COSTA = mat('#56697d', { rugosidade: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const s = grupo([], [Math.cos(a) * 0.066, 0.083, Math.sin(a) * 0.066], [0, -a, 0]);
    s.add(malha(new THREE.SphereGeometry(1, 8, 5), PRATA, [0, 0, 0], undefined, [0.006, 0.005, 0.026]));
    s.add(malha(new THREE.SphereGeometry(1, 8, 5), COSTA, [0, 0.003, 0], undefined, [0.003, 0.003, 0.024]));
    s.add(malha(new THREE.ConeGeometry(0.006, 0.012, 4), PRATA, [0, 0, 0.03], [Math.PI / 2, 0, 0]));
    g.add(s);
    const at = a + Math.PI / 6;
    g.add(malha(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 10), mat('#e8402f', { rugosidade: 0.6 }), [Math.cos(at) * 0.066, 0.082, Math.sin(at) * 0.066]));
  }
  // rodelas de ovo e ervilhas pelo lado de fora
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const o = grupo([], [Math.cos(a) * 0.098, 0.044, Math.sin(a) * 0.098], [0, -a, 0]);
    o.add(malha(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 12), mat('#fffcf2'), [0.0, 0, 0], [0, 0, Math.PI / 2]));
    o.add(malha(new THREE.CylinderGeometry(0.007, 0.007, 0.005, 10), mat('#f5b21a'), [0.0005, 0, 0], [0, 0, Math.PI / 2]));
    g.add(o);
  }
  const ERV = mat('#5cc24a', { rugosidade: 0.6 });
  const r = rng(3);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, y = 0.02 + r() * 0.05;
    g.add(malha(new THREE.IcosahedronGeometry(0.005, 0), ERV, [Math.cos(a) * 0.097, y, Math.sin(a) * 0.097]));
  }
  return g;
}

// ================================================================ lupa do vapor
/** Lente presa à tela: à esquerda o flocão solto (o vapor passa), à direita apertado (incha e tranca). */
export class LupaVapor {
  constructor(raio = 0.3) {
    this.g = grupo();
    this.ct = canvasTex(512, 512, () => {});
    this.disco = malha(new THREE.CircleGeometry(raio, 48), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false, transparent: true }));
    this.disco.castShadow = false;
    this.g.add(this.disco);
    this.g.add(malha(new THREE.TorusGeometry(raio, raio * 0.06, 6, 40), mat('#2b2b2e', { rugosidade: 0.4, metal: 0.4 })));
    this.g.add(malha(new THREE.BoxGeometry(raio * 0.16, raio * 0.75, raio * 0.08), mat('#2b2b2e', { rugosidade: 0.4 }), [raio * 0.85, -raio * 1.05, 0], [0, 0, 0.6]));
    this.raio = raio;
    const r = rng(41);
    // solto: poucos flocos com frestas; apertado: muitos, encostados
    this.solto = Array.from({ length: 16 }, (_, i) => [24 + (i % 4) * 58 + r() * 22, 250 + Math.floor(i / 4) * 40 + r() * 14, r() * 0.8 - 0.4, r()]);
    this.apert = Array.from({ length: 42 }, (_, i) => [272 + (i % 7) * 34 + r() * 8, 262 + Math.floor(i / 7) * 23 + r() * 6, r() * 0.5 - 0.25, r()]);
  }
  /** Ponto da lente (px do canvas) no referencial da lupa. */
  ponto(px, py) { return [(px / 512 - 0.5) * 2 * this.raio, (0.5 - py / 512) * 2 * this.raio, 0.005]; }
  /** apertado 0..1 (os flocos da direita aparecem), incha 0..1, tranca 0..1. */
  aplicar(apertado, incha, tranca, t) {
    this.ct.redesenhar((x, w, h) => {
      x.save();
      x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.clip();
      x.fillStyle = '#39414d'; x.fillRect(0, 0, w, h);
      // água embaixo
      x.fillStyle = '#2a8fd8';
      x.fillRect(0, 452, w, 60);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(40 + i * 88 + 10 * Math.sin(t * 3 + i), 456, 26, 4, 0, 0, Math.PI * 2); x.fill(); }
      // disco furado
      x.fillStyle = '#b4bcc5';
      x.fillRect(0, 404, w, 16);
      x.fillStyle = '#39414d';
      for (let i = 0; i < 16; i++) x.fillRect(10 + i * 32, 404, 12, 16);
      const floco = (cx, cy, rot, s, v) => {
        x.save(); x.translate(cx, cy); x.rotate(rot);
        x.fillStyle = v < 0.5 ? '#efb83a' : '#f6c949';
        x.beginPath(); x.ellipse(0, 0, 22 * s, 11 * s, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = 'rgba(150,95,10,0.7)'; x.lineWidth = 3; x.stroke();
        x.restore();
      };
      const bolha = (cx, cy, r, a = 0.9) => { x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
      // esquerda: solto; o vapor passa pelas frestas e sai em cima
      for (const [cx, cy, rot, v] of this.solto) floco(cx, cy, rot, 0.85, v);
      for (let i = 0; i < 9; i++) {
        const f = (t * 0.45 + i / 9) % 1;
        const cx = 30 + i * 25 + 8 * Math.sin(t * 4 + i * 2);
        bolha(cx, 450 - f * 360, 8 + 6 * f, 0.9 * (1 - f * 0.6));
      }
      // direita: apertado (aparece), incha e tranca: o vapor bate embaixo e fica
      if (apertado > 0.01) {
        x.globalAlpha = apertado;
        const s = 1.0 + 0.4 * incha;
        for (const [cx, cy, rot, v] of this.apert) floco(cx + (cx - 384) * 0.04 * incha, cy, rot, s, v);
        x.globalAlpha = 1;
      }
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.45 + i / 8 + 0.05) % 1;
        const cx = 282 + i * 28 + 6 * Math.sin(t * 4 + i);
        const yLivre = 450 - f * 360;
        const yMin = lerp(90, 398, tranca);
        const y = Math.max(yLivre, yMin);
        const preso = tranca > 0.5 && y <= yMin + 1;
        bolha(cx, preso ? 430 + 6 * Math.sin(t * 6 + i) : y, preso ? 13 : 8 + 6 * f, 0.9);
      }
      // divisória e títulos
      x.fillStyle = '#ffffff'; x.fillRect(254, 60, 4, 452);
      escreve(x, 'SOLTO', 140, 130, 46, '#ffffff', '#1d6b2f', 900);
      escreve(x, 'APERTADO', 372, 130, 40, '#ffffff', '#b3261e', 900, 220);
      // ✓ e ✗
      x.lineCap = 'round';
      x.strokeStyle = '#2fbf4f'; x.lineWidth = 14;
      x.beginPath(); x.moveTo(108, 190); x.lineTo(130, 212); x.lineTo(172, 168); x.stroke();
      if (tranca > 0.3) {
        x.globalAlpha = clamp((tranca - 0.3) / 0.4);
        x.strokeStyle = '#ff3b2f'; x.lineWidth = 16;
        x.beginPath(); x.moveTo(352, 168); x.lineTo(396, 212); x.moveTo(396, 168); x.lineTo(352, 212); x.stroke();
        x.globalAlpha = 1;
      }
      x.restore();
      x.lineWidth = 10; x.strokeStyle = '#1b1b1b';
      x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 5, 0, Math.PI * 2); x.stroke();
    });
  }
}
