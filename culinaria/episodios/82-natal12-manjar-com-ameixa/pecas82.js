// Ep. 82 (Natal 12/20, manjar com calda de ameixa): peças do prato. Tudo é função pura dos parâmetros.
// - Manjar: anel liso e brilhante (malha suave gerada de um perfil, sem facetas), com a calda de ameixa quase preta
//   e espelhada cobrindo o topo e escorrendo em fios pelas paredes, ameixas inteiras por cima e em volta, poça de
//   calda no prato. `derrete` 0..1 desaba o anel numa poça branca de leite de coco (gancho); `balanco` (escala)
//   faz o manjar firme tremer de leve.
// - FormaFuro (fôrma de pudim com furo central, alumínio): óleo (película brilhante), creme enchendo (anel do topo),
//   filme plástico que desce e encosta no creme.
// - Prato raso de porcelana, garrafinha de leite de coco, pote de AMIDO, tigelinha de ameixas, pau de canela.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { canvasTex, escreve, instanciado, poe, qEuler, ZERO } from './efeitos.js';

const lathe = (perfil, segs = 48) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);
const fis = (cor, o = {}) => new THREE.MeshPhysicalMaterial({
  color: cor, roughness: o.r ?? 0.25, metalness: o.m ?? 0, clearcoat: o.cc ?? 0.8, clearcoatRoughness: o.ccr ?? 0.12,
  transparent: o.op !== undefined, opacity: o.op ?? 1, side: o.dupla ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.dw ?? true,
});

export const COR = {
  manjar: '#f7f3ea', coco: '#f4efe3', calda: '#2a0a13', caldaRala: '#7a2a3a', ameixa: '#22090f', creme: '#f5f0e4',
  agua: '#d6ecf5', oleo: '#f3d36a',
};

// ================================================================ ameixa (geometria e material compartilhados)
export const GEO_AMEIXA = (() => {
  const g = tremer(new THREE.IcosahedronGeometry(1, 3), 0.09, 7);
  g.computeVertexNormals();
  return g;
})();
export const MAT_AMEIXA = fis(COR.ameixa, { r: 0.28, cc: 0.9, ccr: 0.1 });
const ESC_AMEIXA = [0.016, 0.012, 0.021];

// ================================================================ perfil do manjar (r, y), do furo ao lado de fora
const PERFIL = [
  [0.030, 0.000], [0.032, 0.025], [0.035, 0.050], [0.037, 0.067], [0.040, 0.077], [0.047, 0.082],
  [0.060, 0.0835], [0.075, 0.084], [0.088, 0.0828],
  [0.096, 0.079], [0.100, 0.070], [0.105, 0.050], [0.110, 0.025], [0.114, 0.007], [0.116, 0.000],
];
export const HM = 0.084;
const NV = 44, NU = 96;
// reamostra o perfil por comprimento de arco (spline suave)
const AMOSTRA = (() => {
  const cur = new THREE.SplineCurve(PERFIL.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = cur.getSpacedPoints(NV - 1);
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(NV - 1, i + 1)];
    const dr = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dr, dy) || 1;
    return { r: p.x, y: p.y, nr: -dy / l, ny: dr / l, s: i / (NV - 1) };
  });
})();
const S_TOPO_IN = 0.36, S_MEIO = 0.5, S_TOPO_OUT = 0.66;
/** ponto do perfil em s (0..1) com normal (interpolado). */
function perfilEm(s) {
  const f = clamp(s) * (NV - 1), i = Math.min(NV - 2, Math.floor(f)), u = f - i;
  const a = AMOSTRA[i], b = AMOSTRA[i + 1];
  return { r: lerp(a.r, b.r, u), y: lerp(a.y, b.y, u), nr: lerp(a.nr, b.nr, u), ny: lerp(a.ny, b.ny, u) };
}
const lobo = (a) => 0.6 * Math.sin(3 * a + 1) + 0.4 * Math.sin(5 * a + 2);
/** fios finos de calda: 7 gotas compridas em volta, cada uma com seu comprimento (0..1). */
const FIOS = Array.from({ length: 7 }, (_, i) => [(i / 7) * Math.PI * 2 + 0.25 + 0.22 * Math.sin(i * 3.1), 0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + 0.4))]);
const fioEm = (a) => { let m = 0; for (const [ai, li] of FIOS) { let d = Math.abs(((a - ai + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI); m = Math.max(m, li * Math.exp(-((d / 0.075) ** 2))); } return m; };
const pingo = (a) => clamp(0.55 + 0.3 * Math.sin(7 * a + 0.5) + 0.25 * Math.sin(13 * a + 1.3) + 0.15 * Math.sin(23 * a + 0.2), 0.12, 1);

/** Grade (NU x nv) fechada em volta, índices com o ângulo dando a volta. */
function grade(nu, nv) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nu * nv * 3), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nu * nv * 3), 3));
  const idx = [];
  for (let u = 0; u < nu; u++) {
    const u2 = (u + 1) % nu;
    for (let v = 0; v < nv - 1; v++) {
      const a = u * nv + v, b = u2 * nv + v, c = u2 * nv + v + 1, d = u * nv + v + 1;
      idx.push(a, b, d, b, c, d);
    }
  }
  geo.setIndex(idx);
  return geo;
}

// ================================================================ manjar
export class Manjar {
  constructor() {
    const g = (this.g = grupo());
    this.corpo = grupo(); g.add(this.corpo);   // o que treme (balanço)
    this.mM = fis(COR.manjar, { r: 0.24, cc: 1, ccr: 0.06 });
    this.geo = grade(NU, NV);
    this.m = new THREE.Mesh(this.geo, this.mM); this.m.castShadow = true; this.m.receiveShadow = true; this.m.frustumCulled = false;
    this.corpo.add(this.m);
    // calda sobre o manjar
    this.NVC = 18;
    this.mC = fis(COR.calda, { r: 0.12, cc: 1, ccr: 0.04 });
    this.geoC = grade(NU, this.NVC);
    this.c = new THREE.Mesh(this.geoC, this.mC); this.c.frustumCulled = false; this.c.castShadow = false;
    this.corpo.add(this.c);
    // ameixas: 9 no topo, 6 no prato
    this.am = instanciado(GEO_AMEIXA, MAT_AMEIXA, 15, true);
    this.am.castShadow = true;
    this.corpo.add(this.am);
    // poça de calda no prato (anel escuro em volta da base)
    this.geoP = grade(NU, 3);
    this.pc = new THREE.Mesh(this.geoP, fis(COR.calda, { r: 0.1, cc: 1, ccr: 0.04 })); this.pc.frustumCulled = false; this.pc.castShadow = false;
    g.add(this.pc);
    // poça branca de leite de coco (gancho) e manchas de calda nela
    this.geoB = grade(NU, 4);
    this.pb = new THREE.Mesh(this.geoB, fis(COR.coco, { r: 0.16, cc: 1, ccr: 0.06 })); this.pb.frustumCulled = false; this.pb.receiveShadow = true;
    g.add(this.pb);
    this.manchas = instanciado(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), fis('#3a1220', { r: 0.12, cc: 1, ccr: 0.05, op: 0.9, dw: false }), 6);
    g.add(this.manchas);
    this.estado = null;
    this.aplicar({});
  }
  /** deformação do derretimento: (r, y) do perfil no ângulo a -> (r', y'). */
  static def(r, y, a, k, t, dentro) {
    if (k <= 0) return [r, y];
    const yn = y / HM;
    const h = 1 - 0.86 * k;
    const yy = y * h + 0.005 * k * Math.sin(a * 4 + t * 3.1) * yn;
    let rr;
    if (dentro) rr = r * (1 - 0.75 * k) + 0.012 * k * (1 - yn);
    else rr = r * (1 + k * (0.42 + 0.16 * lobo(a))) + 0.02 * k * (1 - yn);
    return [rr, Math.max(0.0015, yy)];
  }
  /**
   * e: { derrete 0..1, calda 0..1 (cobertura: 0..0,4 topo, 0,4..1 escorre), ameixas 0..1 (no topo), prato 0..1
   *      (ameixas e poça de calda no prato), t }
   */
  aplicar(e = {}) {
    const k = clamp(e.derrete ?? 0), cal = clamp(e.calda ?? 0), t = e.t ?? 0;
    const am = Array.isArray(e.ameixas) ? e.ameixas : Array.from({ length: 9 }, (_, i) => (i < Math.round(9 * clamp(e.ameixas ?? 0)) ? 1 : 0));
    const chave = [k.toFixed(4), cal.toFixed(4), String(e.topo), String(e.escorre), String(e.soFora), String(e.coroa), String(e.nTopo), (k > 0 ? t : 0).toFixed(3), am.map((x) => x.toFixed(3)).join(','), (e.prato ?? 0).toFixed(3), (e.pratoAm ?? 0).toFixed(3)].join('|');
    if (chave === this.estado) return;
    this.estado = chave;
    // corpo
    const pos = this.geo.attributes.position.array, nor = this.geo.attributes.normal.array;
    for (let u = 0; u < NU; u++) {
      const a = (u / NU) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let v = 0; v < NV; v++) {
        const p = AMOSTRA[v];
        const [r, y] = Manjar.def(p.r, p.y, a, k, t, p.s < S_MEIO);
        const i = (u * NV + v) * 3;
        pos[i] = r * ca; pos[i + 1] = y; pos[i + 2] = r * sa;
        nor[i] = p.nr * ca; nor[i + 1] = p.ny; nor[i + 2] = p.nr * sa;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    if (k > 0) this.geo.computeVertexNormals(); else this.geo.attributes.normal.needsUpdate = true;
    this.geo.computeBoundingSphere();
    // calda: do meio do topo para os dois lados; depois escorre (por dentro pouco, por fora em fios)
    this.c.visible = cal > 0.01;
    if (this.c.visible) {
      const tc = e.topo !== undefined ? clamp(e.topo) : clamp(cal / 0.4), dc = e.escorre !== undefined ? clamp(e.escorre) : clamp((cal - 0.4) / 0.6);
      const pc = this.geoC.attributes.position.array;
      for (let u = 0; u < NU; u++) {
        const a = (u / NU) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const pg = pingo(a);
        const tk = tc * (1 - 0.6 * k), dk = dc * (1 - 0.35 * k);   // derretendo: a calda vira um anel com fios sobre o branco
        let s0 = e.soFora ? S_MEIO + 0.004 : S_MEIO - tk * (S_MEIO - S_TOPO_IN) - dk * 0.1 * pg;
        let s1 = S_MEIO + tk * (S_TOPO_OUT - S_MEIO) + dk * 0.31 * pg;
        if (e.coroa) {   // coroa no topo + fios finos que param no meio da lateral
          const fi = fioEm(a);
          s0 = S_MEIO - 0.02 * tc;
          s1 = S_MEIO + tc * (S_TOPO_OUT + 0.025 - S_MEIO) + dc * (0.015 + 0.17 * fi);
        }
        for (let v = 0; v < this.NVC; v++) {
          const w = v / (this.NVC - 1);
          const s = lerp(s0, s1, w);
          const p = perfilEm(s);
          const borda = Math.min(1, w / 0.12, (1 - w) / 0.12);
          const esp = 0.0008 + 0.0024 * Math.sqrt(Math.max(0, borda));
          const [r, y] = Manjar.def(p.r + p.nr * esp, p.y + p.ny * esp, a, k, t, s < S_MEIO);
          const i = (u * this.NVC + v) * 3;
          pc[i] = r * ca; pc[i + 1] = y; pc[i + 2] = r * sa;
        }
      }
      this.geoC.attributes.position.needsUpdate = true;
      this.geoC.computeVertexNormals();
      this.geoC.computeBoundingSphere();
    }
    // poça de calda no prato
    const kp = clamp(e.prato ?? 0) * (1 - k);
    this.pc.visible = kp > 0.01;
    if (this.pc.visible) {
      const pp = this.geoP.attributes.position.array;
      for (let u = 0; u < NU; u++) {
        const a = (u / NU) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const R = 0.114 + kp * (0.022 + 0.012 * pingo(a + 1));
        const rs = [0.112, lerp(0.113, R, 0.6), R];
        const ys = [0.0028, 0.0026, 0.0007];
        for (let v = 0; v < 3; v++) { const i = (u * 3 + v) * 3; pp[i] = rs[v] * ca; pp[i + 1] = ys[v]; pp[i + 2] = rs[v] * sa; }
      }
      this.geoP.attributes.position.needsUpdate = true; this.geoP.computeVertexNormals(); this.geoP.computeBoundingSphere();
    }
    // poça branca (desmanchou)
    this.pb.visible = k > 0.01;
    if (this.pb.visible) {
      const pp = this.geoB.attributes.position.array;
      for (let u = 0; u < NU; u++) {
        const a = (u / NU) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const R = 0.105 + k * (0.07 + 0.018 * lobo(a + 0.7) + 0.008 * Math.sin(a * 9 + 1));
        const rs = [0.0, R * 0.7, R * 0.95, R];
        const ys = [0.0055, 0.0052, 0.0036, 0.0006];
        for (let v = 0; v < 4; v++) { const i = (u * 4 + v) * 3; pp[i] = rs[v] * ca; pp[i + 1] = ys[v]; pp[i + 2] = rs[v] * sa; }
      }
      this.geoB.attributes.position.needsUpdate = true; this.geoB.computeVertexNormals(); this.geoB.computeBoundingSphere();
    }
    for (let i = 0; i < 6; i++) {
      if (k < 0.15) { this.manchas.setMatrixAt(i, ZERO); continue; }
      const a = i * 1.07 + 0.4, r = lerp(0.1, 0.14, k) + 0.012 * Math.sin(i * 3.1);
      const s = 0.012 + 0.022 * clamp((k - 0.15) / 0.85) * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.3)));
      poe(this.manchas, i, Math.cos(a) * r, 0.0058, Math.sin(a) * r, s * 1.5, 1, s, qEuler(0, -a, 0));
    }
    this.manchas.instanceMatrix.needsUpdate = true;
    // ameixas (no topo: progresso da queda de cada uma; 1 = assentada)
    for (let i = 0; i < 15; i++) {
      let r, y, a, s;
      if (i < 9) {
        const nT = e.nTopo ?? 9;
        const u = i < nT ? am[i] ?? 0 : 0;
        if (u <= 0.001) { this.am.setMatrixAt(i, ZERO); continue; }
        a = (i / nT) * Math.PI * 2 + 0.3; r = 0.071 + 0.004 * Math.sin(i * 2.7);
        [r, y] = Manjar.def(r, HM + 0.0085, a, k, t, false);
        if (k > 0) r += 0.03 * k;
        y += 0.07 * (1 - clamp(u)) ** 2;
        s = 1;
      } else {
        const kq = clamp(e.pratoAm ?? 0) + (k > 0 ? 1 : 0);
        if (kq < 0.02) { this.am.setMatrixAt(i, ZERO); continue; }
        a = ((i - 9) / 6) * Math.PI * 2 + 0.75; r = 0.136 + 0.01 * Math.sin(i * 1.9) + 0.03 * k; y = 0.0085;
        s = Math.min(1, kq);
      }
      poe(this.am, i, Math.cos(a) * r, y, Math.sin(a) * r, ESC_AMEIXA[0] * s, ESC_AMEIXA[1] * s, ESC_AMEIXA[2] * s, qEuler(0.1 * Math.sin(i), -a + 0.4 * Math.sin(i * 1.3), 0.15 * Math.cos(i * 2.1)));
    }
    this.am.instanceMatrix.needsUpdate = true;
  }
  /** balanço de gelatina (0 parado): achata/estica no corpo. */
  balanco(b) { this.corpo.scale.set(1 - 0.5 * b, 1 + b, 1 - 0.5 * b); }
  /** ponto do topo (mundo) num ângulo, para o fio da calda cair. */
  topo(a = 0, r = 0.067) { this.g.updateMatrixWorld(true); return this.g.localToWorld(new THREE.Vector3(Math.cos(a) * r, HM + 0.003, Math.sin(a) * r)).toArray(); }
}

// ================================================================ fôrma com furo
export const FORMA = { R0: 0.096, R1: 0.117, H: 0.087, rt0: 0.038, rt1: 0.03 };
export class FormaFuro {
  constructor() {
    const { R0, R1, H, rt0, rt1 } = FORMA;
    const g = (this.g = grupo());
    this.mA = new THREE.MeshStandardMaterial({ color: '#c5cbd2', metalness: 0.6, roughness: 0.32, side: THREE.DoubleSide });
    const perfil = [
      [R1 + 0.006, H], [R1 + 0.006, H - 0.003], [R0 + 0.003, 0.0], [rt0 - 0.003, 0.0], [rt1 - 0.003, H + 0.006], [rt1, H + 0.006],
      [rt0, 0.003], [R0, 0.003], [R1, H], [R1 + 0.006, H],
    ];
    const m = malha(lathe(perfil, 64), this.mA); m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    // película de óleo por dentro
    this.mO = fis(COR.oleo, { r: 0.05, cc: 1, ccr: 0.03, op: 0, dw: false, dupla: true });
    const pO = [[rt1 + 0.0015, H - 0.004], [rt0 + 0.0015, 0.0045], [R0 - 0.0015, 0.0045], [R1 - 0.0015, H - 0.004]];
    this.oleoM = malha(lathe(pO, 64), this.mO); this.oleoM.castShadow = false; this.oleoM.renderOrder = 3;
    g.add(this.oleoM);
    // creme dentro (anel do topo, refeito a cada nível)
    this.geoCr = grade(64, 2);
    this.mCr = fis(COR.creme, { r: 0.28, cc: 0.7, ccr: 0.15 });
    this.cr = new THREE.Mesh(this.geoCr, this.mCr); this.cr.frustumCulled = false;
    g.add(this.cr);
    // filme plástico (anel que desce e encosta)
    this.geoF = grade(64, 6);
    const { tex } = canvasTex(128, 128, (x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 10; i++) { x.strokeStyle = `rgba(255,255,255,${0.35 + 0.05 * i})`; x.lineWidth = 2; x.beginPath(); x.moveTo(0, i * 13); x.bezierCurveTo(w * 0.3, i * 13 + 8, w * 0.7, i * 13 - 10, w, i * 13 + 4); x.stroke(); }
    });
    const uv = new Float32Array(64 * 6 * 2);
    for (let u = 0; u < 64; u++) for (let v = 0; v < 6; v++) { uv[(u * 6 + v) * 2] = u / 16; uv[(u * 6 + v) * 2 + 1] = v / 5; }
    this.geoF.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.fm = new THREE.Mesh(this.geoF, new THREE.MeshStandardMaterial({ color: '#eef8ff', map: tex, roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
    this.fm.frustumCulled = false; this.fm.renderOrder = 9; this.fm.castShadow = false;
    g.add(this.fm);
    this.oleo(0); this.creme(0); this.filme(0);
    g.userData.pega = [R1 + 0.006, H - 0.01, 0];
  }
  oleo(k) { this.mO.opacity = 0.42 * clamp(k); this.oleoM.visible = k > 0.01; this.mA.roughness = lerp(0.32, 0.16, clamp(k)); }
  raioParede(y) { const { R0, R1, H } = FORMA; return lerp(R0, R1, clamp((y - 0.003) / (H - 0.003))); }
  raioTubo(y) { const { rt0, rt1, H } = FORMA; return lerp(rt0, rt1, clamp((y - 0.003) / (H - 0.003))); }
  /** n 0..1: nível do creme (até 0,92 da altura). */
  creme(n, onda = 0, t = 0) {
    n = clamp(n);
    this.cr.visible = n > 0.01;
    if (!this.cr.visible) return;
    const y = 0.004 + (FORMA.H - 0.012) * n;
    this.yCreme = y;
    const ri = this.raioTubo(y) + 0.0008, re = this.raioParede(y) - 0.0008;
    const p = this.geoCr.attributes.position.array, nn = this.geoCr.attributes.normal.array;
    for (let u = 0; u < 64; u++) {
      const a = (u / 64) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const ond = onda * 0.0025 * Math.sin(a * 3 + t * 5);
      for (let v = 0; v < 2; v++) {
        const r = v ? re : ri, i = (u * 2 + v) * 3;
        p[i] = r * ca; p[i + 1] = y + ond * (v ? 1 : -1); p[i + 2] = r * sa;
        nn[i] = 0; nn[i + 1] = 1; nn[i + 2] = 0;
      }
    }
    this.geoCr.attributes.position.needsUpdate = true; this.geoCr.attributes.normal.needsUpdate = true; this.geoCr.computeBoundingSphere();
  }
  /** k 0..1: o filme desce de cima e encosta no creme (e dobra na borda). */
  filme(k, t = 0) {
    this.fm.visible = k > 0.005;
    if (!this.fm.visible) return;
    const yC = (this.yCreme ?? FORMA.H * 0.9) + 0.0015;
    const p = this.geoF.attributes.position.array;
    const rs = [0.026, 0.05, 0.08, FORMA.R1 - 0.004, FORMA.R1 + 0.012, FORMA.R1 + 0.03];
    for (let u = 0; u < 64; u++) {
      const a = (u / 64) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let v = 0; v < 6; v++) {
        const r = rs[v];
        let yf;
        if (v <= 2) yf = yC + 0.0012 * Math.sin(a * 5 + v * 2.1);
        else if (v === 3) yf = lerp(yC, FORMA.H + 0.002, 0.65);
        else if (v === 4) yf = FORMA.H + 0.004;
        else yf = FORMA.H - 0.012;
        const yAr = FORMA.H + 0.07 + 0.006 * Math.sin(a * 2 + t * 2) - 0.02 * (r / 0.15);
        const y = lerp(yAr, yf, k);
        const i = (u * 6 + v) * 3;
        p[i] = r * ca; p[i + 1] = y; p[i + 2] = r * sa;
      }
    }
    this.geoF.attributes.position.needsUpdate = true; this.geoF.computeVertexNormals(); this.geoF.computeBoundingSphere();
  }
}

// ================================================================ prato raso de porcelana
export function prato(r = 0.17) {
  const perfil = [[0, 0], [r * 0.62, 0], [r * 0.66, 0.002], [r * 0.82, 0.012], [r, 0.02], [r - 0.004, 0.022], [r * 0.8, 0.014], [r * 0.64, 0.005], [0, 0.004]];
  const g = grupo([malha(lathe(perfil, 64), fis('#fbfbf8', { r: 0.25, cc: 0.6, ccr: 0.1 }))]);
  g.add(malha(new THREE.TorusGeometry(r - 0.002, 0.0018, 6, 64), mat('#c8102e', { rugosidade: 0.4 }), [0, 0.021, 0], [Math.PI / 2, 0, 0]));
  g.userData.borda = (s) => [s * (r - 0.004), 0.02, 0];
  return g;
}

// ================================================================ garrafinha de leite de coco (sem marca)
export function garrafaCoco() {
  const g = grupo();
  g.add(malha(lathe([[0, 0], [0.03, 0], [0.031, 0.004], [0.031, 0.1], [0.02, 0.125], [0.012, 0.135], [0.012, 0.15], [0, 0.15]], 24), fis('#f3f8fb', { r: 0.05, cc: 1, op: 0.45, dw: false, dupla: true })));
  g.add(malha(new THREE.CylinderGeometry(0.028, 0.028, 0.095, 24), fis('#fbf9f2', { r: 0.3, cc: 0.4 }), [0, 0.05, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.0135, 0.0135, 0.014, 16), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.152, 0]));
  const { tex } = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7a4a22'; x.fillRect(0, 0, w, h * 0.18); x.fillRect(0, h * 0.82, w, h * 0.18);
    escreve(x, 'LEITE DE', w / 2, h * 0.36, h * 0.2, '#7a4a22', null, 900, w * 0.9);
    escreve(x, 'COCO', w / 2, h * 0.62, h * 0.32, '#3a2412', null, 900, w * 0.9);
  });
  g.add(malha(new THREE.CylinderGeometry(0.0315, 0.0315, 0.06, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), [0, 0.055, 0], [0, -Math.PI / 2, 0]));
  g.userData.pega = [0.034, 0.06, 0];
  g.userData.bico = [0, 0.152, 0];
  return g;
}

// ================================================================ pote de AMIDO
export function poteAmido() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.046, 0.044, 0.11, 24), mat('#ffffff', { rugosidade: 0.45 }), [0, 0.055, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 24), mat('#2f6fe0', { rugosidade: 0.4 }), [0, 0.121, 0]));
  const { tex } = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23f'; x.fillRect(0, h * 0.62, w, h * 0.22);
    escreve(x, 'AMIDO', w / 2, h * 0.38, h * 0.38, '#1f4fb0', null, 900, w * 0.9);
  });
  g.add(malha(new THREE.CylinderGeometry(0.0465, 0.0465, 0.07, 24, 1, true, -Math.PI / 2 - 0.9, 1.8), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), [0, 0.055, 0]));
  g.userData.pega = [0.05, 0.06, 0];
  return g;
}

// ================================================================ tigelinha com ameixas (pilha) e pau de canela
export function pilhaAmeixas(n = 9) {
  const m = instanciado(GEO_AMEIXA, MAT_AMEIXA, n, true);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = i === 0 ? 0 : 0.018 + 0.012 * (i % 3);
    poe(m, i, Math.cos(a) * r, 0.016 + (i < 4 ? 0 : 0.01), Math.sin(a) * r, ESC_AMEIXA[0], ESC_AMEIXA[1], ESC_AMEIXA[2], qEuler(0.2 * i, a, 0.1));
  }
  m.instanceMatrix.needsUpdate = true;
  return m;
}
export function pauCanela() {
  const g = grupo();
  const M = mat('#8a4a1e', { rugosidade: 0.85 });
  g.add(malha(new THREE.CylinderGeometry(0.0065, 0.0065, 0.085, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#8a4a1e', roughness: 0.85, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, Math.PI / 2]));
  g.add(malha(new THREE.CylinderGeometry(0.0045, 0.0045, 0.085, 8, 1, true), M, [0.0015, 0.001, 0.001], [0, 0, Math.PI / 2]));
  g.userData.pega = [0.035, 0.004, 0];
  return g;
}
/** Ameixas boiando na panela da calda (instâncias; set(n 0..1 quantas, y nível local, t)). */
export class AmeixasPanela {
  constructor(n = 10) {
    this.n = n;
    this.m = instanciado(GEO_AMEIXA, MAT_AMEIXA, n);
  }
  set(k, y, t, R = 0.07) {
    const nn = Math.round(this.n * clamp(k));
    for (let i = 0; i < this.n; i++) {
      if (i >= nn) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39 + 0.2 * Math.sin(t * 0.7 + i), r = R * Math.sqrt((i + 0.5) / this.n);
      poe(this.m, i, Math.cos(a) * r, y + 0.002 + 0.0015 * Math.sin(t * 3 + i), Math.sin(a) * r, ESC_AMEIXA[0], ESC_AMEIXA[1], ESC_AMEIXA[2], qEuler(0.3 * i, a, 0));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
