// Ep. 75 (Natal 05/20, bombom de travessa): peças novas. Travessa redonda de vidro (creme, 10 bombons genéricos,
// ganache lisa e brilhante ou ganache empelotada e rachada como terra seca, raspas), batedor de arame, panela com
// creme (cabo pra dentro), lata de leite condensado sem marca, tigela de vidro com leite e amido, tigela de
// cerâmica com chocolate picado (derrete, empelota com a gota d'água, vira ganache com o creme de leite), filme
// plástico que deita no creme, tigelinha de gemas, tigelinha de bombons, pacote de biscoito genérico, fogo em
// línguas de chama em camadas, pisca-pisca, gorro de Papai Noel (por cima do chapéu de chef), dedos abertos para o
// gesto de "tcharam" e as placas da série. Tudo é função pura de t.
import { THREE, mat, malha, grupo, tremer, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const V1 = new THREE.Vector3();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const lathe = (perfil, segs = 32) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);

export const COR = {
  creme: '#f3d77e', cremeRalo: '#f7efd9', leite: '#fbf8f0', gema: '#ffa914', baunilha: '#5a3412',
  choc: '#3a1c0e', chocPicado: '#4a2616', ruim: '#6a4c3c', ruimEsc: '#22120a', bombom: '#4a2613', listra: '#ead6ac',
  ganache: '#3a1b0d', lcond: '#f2e4c0', agua: '#cdeeff', raspa: '#6b3a1f',
};
const matVidro = (op = 0.26) => matDin('#e3f4ff', { rugosidade: 0.04, opacidade: op, liso: true, dupla: true, depthWrite: false });

// ================================================================ bombom genérico (sem marca, sem embalagem)
export function bombom(tam = 1) {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.019, 14, 10), mat(COR.bombom, { rugosidade: 0.35 }), [0, 0.016, 0], undefined, [1, 0.88, 1]));
  // fios de chocolate branco por cima (zigue-zague)
  const L = mat(COR.listra, { rugosidade: 0.5 });
  for (let k = 0; k < 3; k++) g.add(malha(new THREE.TorusGeometry(0.0165, 0.0018, 4, 14, Math.PI * 0.75), L, [0, 0.022 + 0.004 * (k === 1 ? 1 : 0), (k - 1) * 0.008], [0.35 + (k - 1) * 0.5, 0, Math.PI * 0.125]));
  g.scale.setScalar(tam);
  return g;
}
/** As 10 vagas dos bombons na travessa (3-4-3, alinhados). */
export const VAGAS_BOMBOM = [[-0.048, -0.052], [0, -0.052], [0.048, -0.052], [-0.072, 0], [-0.024, 0], [0.024, 0], [0.072, 0], [-0.048, 0.052], [0, 0.052], [0.048, 0.052]];

// ================================================================ travessa redonda de vidro (23 cm)
/**
 * Base em y = 0. Paredes retas de vidro (dá para ver as camadas por fora). aplicar({ creme 0..1, corCreme,
 * bombons n (0..10) ou array de posições [x,y,z] locais, ganache 0..1 (espalhando do centro), ruim (bool),
 * raspas 0..1 }). asa(s) = ponto local de pega de cada asa (s = -1/+1, eixo x).
 */
export class Travessa75 {
  constructor() {
    const g = (this.g = grupo());
    const R = (this.R = 0.15), H = (this.H = 0.07), e = 0.006, f = (this.fundo = 0.008);
    this.ri = R - e;
    const vidro = malha(lathe([[0, 0], [R, 0], [R, H], [R - e, H], [R - e, f], [0, f]], 56), matVidro(0.24));
    vidro.renderOrder = 8; vidro.castShadow = false;
    g.add(vidro);
    const borda = malha(new THREE.TorusGeometry(R - e / 2, e * 0.55, 6, 56), matDin('#ffffff', { rugosidade: 0.1, opacidade: 0.6, liso: true, depthWrite: false }), [0, H, 0], [Math.PI / 2, 0, 0]);
    borda.renderOrder = 8; borda.castShadow = false;
    g.add(borda);
    // fundo com um leve reflexo (para o vidro ler como vidro de cima)
    const asaM = matDin('#e8f6ff', { rugosidade: 0.05, opacidade: 0.55, liso: true, depthWrite: false });
    for (const s of [-1, 1]) {
      const a = malha(new THREE.TorusGeometry(0.024, 0.0075, 6, 14, Math.PI), asaM, [s * (R + 0.002), H - 0.008, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]);
      a.renderOrder = 8; g.add(a);
    }
    // creme (cilindro que sobe)
    this.mCreme = matDin(COR.creme, { rugosidade: 0.3, liso: true });
    this.creme = malha(new THREE.CylinderGeometry(this.ri - 0.0008, this.ri - 0.0008, 1, 56), this.mCreme);
    g.add(this.creme);
    // bombons
    this.bombons = VAGAS_BOMBOM.map(() => { const b = bombom(); g.add(b); return b; });
    // ganache lisa: malha polar com calombos sobre os bombons
    this.mGan = matDin(COR.ganache, { rugosidade: 0.12, liso: true });
    this.gan = this._ganacheGeo();
    g.add(this.gan);
    this.ganLado = malha(new THREE.CylinderGeometry(this.ri - 0.0009, this.ri - 0.0009, 1, 56, 1, true), this.mGan);
    g.add(this.ganLado);
    // ganache ruim: superfície rachada como terra seca (textura de células), placas soltas no caminho da colher,
    // pelotas e grão de açúcar (opaca, granulosa)
    this.ruim = grupo();
    this.ruimBase = malha(new THREE.CylinderGeometry(this.ri - 0.001, this.ri - 0.001, 0.014, 48), mat(COR.ruimEsc, { rugosidade: 1 }), [0, 0, 0]);
    this.ruim.add(this.ruimBase);
    this.ruimTopo = malha(new THREE.CircleGeometry(this.ri - 0.001, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: texRachada(), roughness: 1, metalness: 0 }), [0, 0.0142, 0]);
    this.ruimTopo.receiveShadow = true;
    this.ruim.add(this.ruimTopo);
    const placaGeo = deformar(new THREE.CylinderGeometry(0.016, 0.0165, 0.005, 7, 1), (x, y, z) => { const a = Math.atan2(z, x); const k = 1 + 0.18 * Math.sin(a * 3 + 1.3) + 0.1 * Math.sin(a * 5); return [x * k, y + (y > 0 ? 0.0012 * Math.hypot(x, z) / 0.016 : 0), z * k]; });
    this.placasPos = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
      const x = -0.12 + i * 0.03 + ruido(i, j + 3) * 0.004, z = -0.018 + j * 0.03 + ruido(i + 7, j) * 0.004;
      if (Math.hypot(x, z) < this.ri - 0.015) this.placasPos.push([x, z, ruido(i, j + 9) * Math.PI, ruido(i + 3, j) * 0.06, ruido(i + 5, j + 1) * 0.06]);
    }
    this.mPlaca = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true });
    this.placas = instanciado(placaGeo, this.mPlaca, this.placasPos.length, true);
    const tons = ['#6f5444', '#644a3b', '#7a5f4f', '#5e4536'];
    this.placasPos.forEach((_, i) => this.placas.setColorAt(i, C1.set(tons[i % tons.length])));
    this.ruim.add(this.placas);
    this.pelotas = instanciado(tremer(new THREE.IcosahedronGeometry(1, 1), 0.28, 5), mat('#5a4032', { rugosidade: 1 }), 46, true);
    this.ruim.add(this.pelotas);
    this.graos = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#b7a08f', { rugosidade: 1 }), 220);
    this.ruim.add(this.graos);
    g.add(this.ruim);
    // raspas de chocolate (decoração do pronto)
    this.raspas = instanciado(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true, 0, Math.PI * 1.3), mat(COR.raspa, { rugosidade: 0.5, dupla: true }), 36);
    g.add(this.raspas);
    this.aplicar({});
  }
  _ganacheGeo() {
    const NR = 22, NA = 64, ri = this.ri - 0.001;
    const pos = [], idx = [];
    const bump = (x, z) => { let b = 0; for (const [bx, bz] of VAGAS_BOMBOM) { const d2 = (x - bx) ** 2 + (z - bz) ** 2; b += Math.exp(-d2 / (2 * 0.0145 ** 2)); } return Math.min(1, b); };
    pos.push(0, 0, 0);
    for (let i = 1; i <= NR; i++) for (let k = 0; k < NA; k++) {
      const r = (i / NR) * ri, a = (k / NA) * Math.PI * 2;
      pos.push(r * Math.cos(a), 0, r * Math.sin(a));
    }
    for (let k = 0; k < NA; k++) idx.push(0, 1 + ((k + 1) % NA), 1 + k);
    for (let i = 1; i < NR; i++) for (let k = 0; k < NA; k++) {
      const a = 1 + (i - 1) * NA + k, b = 1 + (i - 1) * NA + ((k + 1) % NA), c = 1 + i * NA + k, d = 1 + i * NA + ((k + 1) % NA);
      idx.push(a, b, d, a, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    this.ganBase = Float32Array.from(pos);
    this.ganBump = new Float32Array(pos.length / 3);
    for (let v = 0; v < this.ganBump.length; v++) this.ganBump[v] = bump(pos[v * 3], pos[v * 3 + 2]);
    const m = new THREE.Mesh(geo, this.mGan);
    m.castShadow = false; m.receiveShadow = true;
    return m;
  }
  /** altura local do topo do creme */
  topoCreme(k = 1) { return this.fundo + 0.026 * clamp(k); }
  asa(s) { return [s * (this.R + 0.026), this.H - 0.008, 0]; }
  aplicar(e = {}) {
    const kc = clamp(e.creme ?? 1);
    const hC = Math.max(0.0005, 0.026 * kc);
    this.creme.visible = kc > 0.01;
    this.creme.scale.set(1, hC, 1); this.creme.position.y = this.fundo + hC / 2;
    this.mCreme.color.set(e.corCreme ?? COR.creme);
    const yc = this.fundo + hC;
    // bombons: n inteiros nas vagas, ou posições explícitas
    const nb = e.bombons ?? 10;
    this.bombons.forEach((b, i) => {
      if (Array.isArray(nb)) { const p = nb[i]; b.visible = !!p; if (p) b.position.set(...p); return; }
      b.visible = i < nb;
      b.position.set(VAGAS_BOMBOM[i][0], yc - 0.006, VAGAS_BOMBOM[i][1]);
      b.rotation.set(0, i * 0.7, 0);
    });
    // ganache lisa espalhando do centro (os bombons ficam por baixo dela)
    const kg = clamp(e.ganache ?? 0);
    if (kg > 0.75 && !e.ruim) this.bombons.forEach((b) => { b.visible = false; });
    this.gan.visible = kg > 0.005 && !e.ruim;
    this.ganLado.visible = this.gan.visible && kg > 0.97;
    if (this.gan.visible) {
      const esp = lerp(0.18, 1, Math.min(1, kg / 0.85)), cheio = clamp((kg - 0.85) / 0.15);
      const ent = lerp(0.6, 1, kg);
      const p = this.gan.geometry.attributes.position;
      const ri = this.ri - 0.001;
      for (let v = 0; v < p.count; v++) {
        const x = this.ganBase[v * 3], z = this.ganBase[v * 3 + 2];
        const r = Math.hypot(x, z) / ri;
        const borda = lerp(1 - r ** 6, 1, cheio);
        p.setXYZ(v, x * esp, (0.006 + 0.013 * ent) * borda + 0.0145 * this.ganBump[v] * clamp(0.4 + kg), z * esp);
      }
      p.needsUpdate = true;
      this.gan.geometry.computeVertexNormals();
      this.gan.position.y = yc + 0.004;
      this.ganLado.scale.set(1, 0.02, 1); this.ganLado.position.y = yc + 0.004 + 0.009;
    }
    // ganache ruim
    this.ruim.visible = !!e.ruim;
    if (e.ruim) {
      this.ruim.position.y = yc;
      this.ruimBase.position.y = 0.007;
      this.aplicarRuim(e.arrasto ?? null);
    }
    // raspas
    const kr = clamp(e.raspas ?? 0);
    for (let i = 0; i < 36; i++) {
      if (kr < 0.01 || !this.gan.visible) { this.raspas.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996, r = 0.012 + 0.11 * Math.sqrt((i + 0.5) / 36);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      let bmp = 0; for (const [bx, bz] of VAGAS_BOMBOM) bmp = Math.max(bmp, Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (2 * 0.0145 ** 2)));
      poe(this.raspas, i, x, yc + 0.004 + 0.019 + 0.0145 * bmp + 0.002, z, 0.004 * kr, 0.014 * kr, 0.004 * kr, qEuler(Math.PI / 2, i * 1.3, ruido(i, 4) * 0.4));
    }
    this.raspas.instanceMatrix.needsUpdate = true;
  }
  /** Placas, pelotas e grãos da ganache ruim; arrasto = { x, z } (a colher passando: as placas do caminho quebram, sobem e empilham na frente). */
  aplicarRuim(arr) {
    this.placasPos.forEach(([x, z, ry, tx, tz], i) => {
      let dx = 0, dy = 0, inc = 0;
      if (arr) {
        const faixa = clamp(1 - Math.abs(z - arr.z) / 0.04);
        const passou = clamp((arr.x - x + 0.025) / 0.05);
        const larga = clamp((arr.x - x - 0.03) / 0.09);
        dx = 0.028 * passou * faixa * (1 - 0.7 * larga); dy = 0.008 * passou * faixa * (1 - 0.5 * larga); inc = 0.9 * passou * faixa * (1 - 0.4 * larga);
      }
      const lado = z > (arr?.z ?? 0) ? 1 : -1;
      const q = qEuler(tx + lado * inc * 0.6, ry, tz - inc, 'XYZ', Q1);
      poe(this.placas, i, x + dx, 0.0168 + dy, z + lado * 0.006 * inc, 1, 1, 1, q);
    });
    this.placas.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996 + 0.5, r = 0.015 + 0.115 * Math.sqrt((i + 0.5) / 46);
      const s = 0.004 + 0.006 * Math.abs(ruido(i, 3));
      poe(this.pelotas, i, Math.cos(a) * r, 0.0145 + s * 0.45, Math.sin(a) * r, s, s * 0.75, s, qEuler(i, i * 0.7, 0));
    }
    this.pelotas.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 220; i++) {
      const a = i * 2.39996, r = 0.005 + 0.13 * Math.sqrt((i + 0.5) / 220);
      poe(this.graos, i, Math.cos(a) * r, 0.0146, Math.sin(a) * r, 0.0016, 0.0011, 0.0016, qEuler(0, i, 0));
    }
    this.graos.instanceMatrix.needsUpdate = true;
  }
}

/** Textura de chocolate empelotado e rachado (células tipo terra seca, fissuras escuras, manchas claras de açúcar). */
function texRachada() {
  const N = 512, sem = [];
  for (let i = 0; i < 46; i++) sem.push([(0.5 + 0.48 * ruido(i, 21)) * N, (0.5 + 0.48 * ruido(i, 22)) * N, ruido(i, 23)]);
  const { tex } = canvasTex(N, N, (x, w, h) => {
    const img = x.createImageData(w, h), d = img.data;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      let d1 = 1e9, d2 = 1e9, k1 = 0;
      const jx = px + 6 * Math.sin(py * 0.05) + 3 * Math.sin(py * 0.17 + px * 0.03), jy = py + 6 * Math.sin(px * 0.045) + 3 * Math.cos(px * 0.13);
      for (let i = 0; i < sem.length; i++) { const dd = (jx - sem[i][0]) ** 2 + (jy - sem[i][1]) ** 2; if (dd < d1) { d2 = d1; d1 = dd; k1 = i; } else if (dd < d2) d2 = dd; }
      const borda = Math.sqrt(d2) - Math.sqrt(d1);
      const tom = sem[k1][2];
      let r = 112 + 14 * tom, g = 84 + 11 * tom, b = 68 + 9 * tom;
      const ruidoFino = (Math.sin(px * 12.9898 + py * 78.233) * 43758.5453) % 1;
      const gr = Math.abs(ruidoFino);
      if (gr > 0.86) { r += 46; g += 40; b += 36; } else if (gr < 0.12) { r -= 22; g -= 18; b -= 14; }
      const somb = Math.min(1, borda / 9);
      r *= 0.62 + 0.38 * somb; g *= 0.62 + 0.38 * somb; b *= 0.62 + 0.38 * somb;
      if (borda < 2.6) { r = 26; g = 14; b = 9; }
      const o = (py * w + px) * 4;
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  });
  return tex;
}

// ================================================================ colher de servir (cabo no plano da borda da concha)
/** Concha na origem (boca para +y, comprida em z); cabo para -z, subindo um pouco. pega = ponta do cabo. */
export function colherServir() {
  const M = mat('#d3d9df', { metal: 0.6, rugosidade: 0.28, dupla: true });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.026, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M, [0, 0, 0], undefined, [1, 0.45, 1.35]));
  g.add(malha(new THREE.TorusGeometry(0.026, 0.0016, 4, 24), M, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1.35, 1]));
  g.add(malha(new THREE.BoxGeometry(0.011, 0.0045, 0.17), M, [0, 0.008, -0.118], [-0.1, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(0.018, 0.005, 0.04), M, [0, 0.016, -0.19], [-0.1, 0, 0]));
  g.userData.pega = [0, 0.017, -0.19];
  return g;
}

// ================================================================ sousplat de Natal (vermelho com flocos)
export function sousplat(r = 0.2) {
  const { tex } = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#c8102e'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffd23f'; x.lineWidth = 14; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 12, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 5;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, R = w * 0.42, cx = w / 2 + Math.cos(a) * R, cy = h / 2 + Math.sin(a) * R, s = 13;
      for (let k = 0; k < 3; k++) { const b = (k * Math.PI) / 3; x.beginPath(); x.moveTo(cx - Math.cos(b) * s, cy - Math.sin(b) * s); x.lineTo(cx + Math.cos(b) * s, cy + Math.sin(b) * s); x.stroke(); }
    }
  });
  const m = malha(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  m.receiveShadow = true; m.castShadow = false;
  return m;
}

// ================================================================ batedor de arame
/** Ponta (fundo dos arames) na origem, cabo para +y. pega = (0, 0.24, 0). */
export function batedor() {
  const g = grupo();
  const INOX = mat('#dfe5ea', { metal: 0.7, rugosidade: 0.22 });
  const a = 0.034, b = 0.075;
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const u = (i / 40) * Math.PI * 2;
      const y = b * (1 - Math.cos(u));
      const x = a * Math.sin(u) * (1 - 0.8 * (y / (2 * b)) ** 3);
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const fio = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.0016, 4, true), INOX, [0, 0, 0], [0, (k * Math.PI) / 4, 0]);
    fio.castShadow = false;
    g.add(fio);
  }
  g.add(malha(new THREE.CylinderGeometry(0.006, 0.009, 0.02, 10), INOX, [0, 0.155, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.011, 0.009, 0.12, 12), mat('#e8402f', { rugosidade: 0.5 }), [0, 0.22, 0]));
  g.userData.pega = [0, 0.235, 0];
  return g;
}

// ================================================================ panela com creme (cabo pra dentro)
export class Panela75 {
  constructor() {
    const R = (this.R = 0.125), A = (this.A = 0.1), fundo = (this.fundo = 0.012);
    const g = (this.g = grupo());
    const INOX = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true });
    g.add(malha(lathe([[0, 0], [R, 0], [R, A], [R + 0.004, A + 0.003], [R - 0.005, A + 0.003], [R - 0.005, fundo], [0, fundo]], 40), INOX));
    g.add(malha(new THREE.CylinderGeometry(R + 0.0035, R + 0.0035, fundo, 40), mat('#7c8794', { metal: 0.5, rugosidade: 0.35 }), [0, fundo / 2, 0]));
    g.add(malha(new THREE.CircleGeometry(R - 0.006, 36).rotateX(-Math.PI / 2), mat('#9aa3ad', { metal: 0.4, rugosidade: 0.4 }), [0, fundo + 0.0005, 0]));
    // cabo (pivô na borda; rotation.y gira)
    this.cabo = grupo([], [0, A * 0.82, 0]);
    this.cabo.add(malha(new THREE.BoxGeometry(0.03, 0.02, 0.2), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.008, R + 0.1], [0.12, 0, 0]));
    g.add(this.cabo);
    // líquido
    this.mLiq = matDin(COR.leite, { rugosidade: 0.2, liso: true });
    this.liq = malha(new THREE.CylinderGeometry(R - 0.006, R - 0.007, 1, 40), this.mLiq);
    g.add(this.liq);
    // gemas boiando, mancha de baunilha, leite condensado em espiral (antes de mexer)
    this.gemas = [0, 1, 2].map(() => { const m = malha(new THREE.SphereGeometry(0.0145, 14, 10), mat(COR.gema, { rugosidade: 0.2 }), [0, 0, 0], undefined, [1, 0.55, 1]); g.add(m); return m; });
    this.mBaun = matDin(COR.baunilha, { rugosidade: 0.2, liso: true, opacidade: 0.85 });
    this.baun = malha(new THREE.CircleGeometry(0.022, 16).rotateX(-Math.PI / 2), this.mBaun); g.add(this.baun);
    this.mLC = matDin(COR.lcond, { rugosidade: 0.15, liso: true });
    this.lc = malha(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2), this.mLC); g.add(this.lc);
    // ondas (rastro do batedor)
    this.mOnda = matDin(COR.creme, { rugosidade: 0.25, liso: true });
    this.ondas = [0, 1, 2].map(() => { const m = malha(new THREE.TorusGeometry(1, 0.06, 6, 40, Math.PI * 1.2), this.mOnda, [0, 0, 0], [Math.PI / 2, 0, 0]); g.add(m); return m; });
    this.aplicar({});
  }
  /** e: { nivel 0..1, cor, brilho 0..1, gemas n (0..3, boiando), baun 0..1, lc 0..1 (mancha de leite condensado), onda {a, r, k} } */
  aplicar(e = {}) {
    const nivel = clamp(e.nivel ?? 0);
    const h = Math.max(0.001, (this.A - this.fundo - 0.02) * nivel);
    this.liq.visible = nivel > 0.01;
    this.liq.scale.set(1, h, 1); this.liq.position.y = this.fundo + h / 2;
    this.mLiq.color.set(e.cor ?? COR.leite);
    this.mLiq.roughness = lerp(0.6, 0.12, clamp(e.brilho ?? 0.8));
    const y = this.fundo + h;
    this.y = y;
    const ng = e.gemas ?? 0;
    this.gemas.forEach((m, i) => { m.visible = i < ng && nivel > 0.01; m.position.set(Math.cos(i * 2.1 + 0.5) * 0.04, y + 0.002, Math.sin(i * 2.1 + 0.5) * 0.04); });
    const kb = clamp(e.baun ?? 0);
    this.baun.visible = kb > 0.01 && nivel > 0.01; this.baun.position.set(-0.03, y + 0.0008, 0.035); this.baun.scale.setScalar(0.3 + 0.7 * kb);
    const kl = clamp(e.lc ?? 0);
    this.lc.visible = kl > 0.01 && nivel > 0.01; this.lc.position.set(0.012, y + 0.0005, -0.01); this.lc.scale.setScalar(0.02 + 0.07 * kl);
    const o = e.onda;
    this.ondas.forEach((m, i) => {
      m.visible = !!o && o.k > 0.02 && nivel > 0.01;
      if (!m.visible) return;
      const r = 0.03 + i * 0.03;
      m.position.set(0, y + 0.0008, 0); m.scale.set(r, r, 0.045 * o.k);
      m.rotation.set(Math.PI / 2, 0, o.a + i * 1.3);
    });
    if (o) this.mOnda.color.copy(this.mLiq.color).offsetHSL(0, 0.04, 0.04);
  }
  setCabo(a) { this.cabo.rotation.y = a; }
  pegaCabo() { this.cabo.updateMatrixWorld(true); return this.cabo.localToWorld(new THREE.Vector3(0, 0.03, this.R + 0.15)).toArray(); }
  pegaLocal() { return [Math.sin(this.cabo.rotation.y) * (this.R + 0.15), this.A * 0.82 + 0.03, Math.cos(this.cabo.rotation.y) * (this.R + 0.15)]; }
}

// ================================================================ lata de leite condensado (sem marca)
export function lata() {
  const { tex } = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(0, h * 0.35, w, h * 0.3); x.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(30 + i * 64, h / 2, 9, 0, Math.PI * 2); x.fill(); } });
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }), [0, 0.04, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.039, 0.039, 0.004, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.002, 0]));
  g.add(malha(new THREE.TorusGeometry(0.037, 0.003, 4, 24), mat('#c9d0d8', { metal: 0.6 }), [0, 0.08, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.CircleGeometry(0.035, 20).rotateX(-Math.PI / 2), mat(COR.lcond, { rugosidade: 0.3 }), [0, 0.072, 0]));
  g.userData.pega = [0.04, 0.04, 0];
  g.userData.bico = [-0.037, 0.08, 0];
  return g;
}

// ================================================================ tigela de vidro com leite (e amido)
/** Boca em y 0.085, raio 0.105. aplicar({ nivel 0..1, grumos 0..1, giro (rad) }). bico = borda do lado -x. */
export class TigelaVidro {
  constructor() {
    const g = (this.g = grupo());
    this.perfil = [[0, 0], [0.06, 0], [0.09, 0.03], [0.105, 0.085]];
    const vid = malha(lathe([...this.perfil, [0.099, 0.085], [0.085, 0.033], [0.056, 0.006], [0, 0.006]], 40), matVidro(0.3));
    vid.renderOrder = 8; vid.castShadow = false; g.add(vid);
    this.mLeite = matDin(COR.leite, { rugosidade: 0.25, liso: true });
    this.corpo = malha(lathe([[0, 0], [0.055, 0], [0.083, 0.03], [0.094, 0.06], [0, 0.06]], 36), this.mLeite, [0, 0.006, 0]);
    g.add(this.corpo);
    this.grumos = instanciado(tremer(new THREE.IcosahedronGeometry(1, 0), 0.2, 3), mat('#ffffff', { rugosidade: 1 }), 18);
    g.add(this.grumos);
    this.aplicar({});
    g.userData.pega = [0.108, 0.07, 0];
    g.userData.bico = [-0.106, 0.086, 0];
  }
  aplicar(e = {}) {
    const n = clamp(e.nivel ?? 1);
    this.corpo.visible = n > 0.02;
    this.corpo.scale.set(1, Math.max(0.02, n), 1);
    const ytop = 0.006 + 0.06 * n;
    const kg = clamp(e.grumos ?? 0), giro = e.giro ?? 0;
    for (let i = 0; i < 18; i++) {
      if (kg < 0.02 || n < 0.1) { this.grumos.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996 + giro * (1 + 0.3 * (i % 3)), r = 0.012 + 0.06 * Math.sqrt((i + 0.5) / 18) * (0.6 + 0.4 * kg);
      const s = 0.0065 * kg * (0.7 + 0.5 * Math.abs(ruido(i, 2)));
      poe(this.grumos, i, Math.cos(a) * r, ytop + s * 0.3, Math.sin(a) * r, s, s * 0.7, s, qEuler(i, a, 0));
    }
    this.grumos.instanceMatrix.needsUpdate = true;
    this.ytop = ytop;
  }
}

// ================================================================ tigela de cerâmica com chocolate
/**
 * Boca em y 0.075 (raio 0.1). aplicar({ picado 0..1 (pedaços na tigela), derrete 0..1, seize {x, z, r} (pelotas a
 * partir do ponto da gota), creme 0..1 (creme de leite por cima, em espiral), mistura 0..1 (vira ganache), nivel
 * 0..1 (esvazia ao despejar), giro }).
 */
export class TigelaChoc {
  constructor() {
    const g = (this.g = grupo());
    g.add(malha(lathe([[0, 0], [0.055, 0], [0.085, 0.03], [0.1, 0.075], [0.094, 0.077], [0.08, 0.034], [0.052, 0.007], [0, 0.007]], 40), mat('#fbfbf7', { rugosidade: 0.3, dupla: true })));
    g.add(malha(new THREE.TorusGeometry(0.097, 0.004, 6, 40), mat('#e8402f', { rugosidade: 0.4 }), [0, 0.072, 0], [Math.PI / 2, 0, 0]));
    this.n = 30;
    this.geoPed = tremer(new THREE.BoxGeometry(1, 1, 1, 2, 2, 2), 0.18, 4);
    this.matPed = matDin(COR.chocPicado, { rugosidade: 0.45 });
    this.pedacos = instanciado(this.geoPed, this.matPed, this.n, true);
    this.pilha = Array.from({ length: this.n }, (_, i) => { const a = i * 2.39996, r = 0.06 * Math.sqrt((i + 0.5) / this.n); return [Math.cos(a) * r, 0.012 + 0.03 * (1 - r / 0.06) * 0.6 + 0.004 * (i % 3), Math.sin(a) * r]; });
    g.add(this.pedacos);
    this.mDer = matDin(COR.choc, { rugosidade: 0.12, liso: true });
    this.der = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mDer);
    g.add(this.der);
    this.derCorpo = malha(lathe([[0, 0], [0.05, 0], [0.078, 0.03], [0.081, 0.036], [0, 0.036]], 36), this.mDer, [0, 0.007, 0]);
    g.add(this.derCorpo);
    // pelotas (chocolate empelotado)
    this.pelotas = instanciado(tremer(new THREE.IcosahedronGeometry(1, 1), 0.3, 8), mat('#5a3d2e', { rugosidade: 1 }), 60);
    g.add(this.pelotas);
    // creme de leite em espiral
    this.mCreme = matDin('#fbf6ea', { rugosidade: 0.25, liso: true });
    const pts = [];
    for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * Math.PI * 2 * 3.3, r = 0.006 + 0.068 * u; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    this.mEsp = matDin('#fbf6ea', { rugosidade: 0.25, liso: true, opacidade: 1 });
    this.espiral = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.0042, 5), this.mEsp, [0, 0, 0], undefined, [1, 0.3, 1]);
    g.add(this.espiral);
    this.poca = malha(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2), this.mCreme);
    g.add(this.poca);
    g.userData.pega = [0.103, 0.06, 0];
    g.userData.bico = [-0.1, 0.076, 0];
    this.aplicar({});
  }
  static tam(i) { return 0.014 * (0.8 + 0.4 * Math.abs(ruido(i, 4))); }
  static rot(i, alvo) { return qEuler(ruido(i, 1) * 0.6, i * 1.7, ruido(i, 2) * 0.6, 'XYZ', alvo); }
  /** raio interno na altura y (local) */
  rIn(y) { return y < 0.03 ? lerp(0.052, 0.08, y / 0.03) : lerp(0.08, 0.094, (y - 0.03) / 0.047); }
  aplicar(e = {}) {
    const pic = e.picado ?? 1, der = clamp(e.derrete ?? 0), mis = clamp(e.mistura ?? 0), niv = clamp(e.nivel ?? 1), giro = e.giro ?? 0;
    // pedaços: os primeiros `pic*n` estão na tigela; afundam e encolhem ao derreter
    for (let i = 0; i < this.n; i++) {
      const dentro = Array.isArray(pic) ? pic[i] : i < pic * this.n;
      if (!dentro || der > 0.97) { this.pedacos.setMatrixAt(i, ZERO); continue; }
      const [x, y, z] = this.pilha[i];
      const s = TigelaChoc.tam(i) * (1 - 0.75 * der);
      const a = giro * 0.5;
      const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
      poe(this.pedacos, i, X * (1 - 0.3 * der), lerp(y, 0.028, der), Z * (1 - 0.3 * der), s, s * 0.55, s * 0.8, TigelaChoc.rot(i, Q1));
    }
    this.pedacos.instanceMatrix.needsUpdate = true;
    // chocolate derretido (sobe com o derretimento; desce ao esvaziar)
    const hDer = 0.036 * Math.min(1, der * 1.25 + 0.0) * (1 + 0.45 * clamp(e.creme ?? 0) * 0 + 0.4 * mis) * niv;
    this.der.visible = der > 0.02 && hDer > 0.001;
    this.derCorpo.visible = this.der.visible;
    const yS = 0.007 + Math.max(0.001, hDer);
    this.der.position.y = yS; this.der.scale.setScalar(this.rIn(yS) - 0.001);
    this.derCorpo.scale.set(1, Math.max(0.02, hDer / 0.036), 1);
    const kz = e.seize ? clamp(e.seize.r / 0.08) : 0;
    C1.set(COR.choc).lerp(C2.set('#4a2312'), mis).lerp(C2.set('#55392b'), kz);
    this.mDer.color.copy(C1);
    this.mDer.roughness = lerp(lerp(0.12, 0.14, mis), 0.85, kz);
    this.ytop = yS;
    // pelotas do seize
    const sz = e.seize;
    for (let i = 0; i < 60; i++) {
      if (!sz || !this.der.visible) { this.pelotas.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996, r = 0.004 + 0.085 * Math.sqrt((i + 0.5) / 60);
      const x = sz.x + Math.cos(a) * r, z = sz.z + Math.sin(a) * r;
      if (Math.hypot(x, z) > this.rIn(yS) - 0.008) { this.pelotas.setMatrixAt(i, ZERO); continue; }
      const k = clamp((sz.r - r) / 0.02);
      const s = (0.004 + 0.006 * Math.abs(ruido(i, 3))) * k;
      poe(this.pelotas, i, x, yS + s * 0.35, z, s, s * 0.75, s, qEuler(i, i * 0.5, 0));
    }
    this.pelotas.instanceMatrix.needsUpdate = true;
    // creme de leite: poça no centro que cresce, e a espiral quando mistura
    const kc = clamp(e.creme ?? 0);
    this.poca.visible = kc > 0.02 && mis < 0.98;
    this.poca.position.set(0.008, yS + 0.0012, -0.004); this.poca.scale.setScalar((0.015 + 0.045 * kc) * (1 - mis));
    this.espiral.visible = mis > 0.02 && mis < 0.97;
    this.espiral.position.set(0, yS + 0.0008, 0); this.espiral.rotation.set(0, -giro * 1.5, 0);
    const re = (this.rIn(yS) / 0.085) * (0.6 + 0.4 * clamp(mis * 3));
    this.espiral.scale.set(re, 0.3 * (1 - mis), re);
    this.mEsp.opacity = clamp(1.2 * (1 - mis));
  }
}

// ================================================================ filme plástico
/** Folha quadrada que deita no creme (de trás para a frente) e escorre pela borda da travessa. */
export class Filme {
  constructor(L = 0.38) {
    this.L = L;
    const geo = new THREE.PlaneGeometry(L, L, 30, 30).rotateX(-Math.PI / 2);
    this.base = Float32Array.from(geo.attributes.position.array);
    const { tex } = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0.26)'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { x.strokeStyle = `rgba(255,255,255,${0.3 + 0.35 * Math.abs(ruido(i, 3))})`; x.lineWidth = 1 + 3 * Math.abs(ruido(i, 4)); x.beginPath(); const y0 = (i / 16) * h * 1.6 - h * 0.3; x.moveTo(0, y0); x.bezierCurveTo(w * 0.3, y0 + 20 * ruido(i, 5), w * 0.7, y0 - 30 + 20 * ruido(i, 6), w, y0 - 50); x.stroke(); }
      x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 6; x.strokeRect(2, 2, w - 4, h - 4);
    });
    this.m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#eef8ff', map: tex, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    this.m.renderOrder = 9; this.m.castShadow = false;
    this.g = this.m;
  }
  /**
   * Coordenadas locais da travessa. A borda de trás (z = -L/2, lado de quem cozinha) fica na mão; a de frente (lado
   * da câmera) deita primeiro. k 0..1: a linha de contato anda de +L/2 até -L/2; maoY: altura da borda de trás;
   * sobe: tudo erguido (entrada e saída); dz: deslize em z (saída para trás).
   */
  set(k, maoY, tr, yCreme, sobe = 0, dz = 0) {
    const p = this.m.geometry.attributes.position;
    const ri = tr.ri, R = tr.R, H = tr.H, L2 = this.L / 2;
    const zc = lerp(L2 + 0.02, -L2 - 0.02, k);
    for (let v = 0; v < p.count; v++) {
      const x = this.base[v * 3], z0 = this.base[v * 3 + 2], z = z0 + dz;
      const r = Math.hypot(x, z);
      let yd;
      if (r < ri - 0.004) yd = yCreme + 0.0018 + 0.0016 * Math.sin(x * 55 + z * 23) * Math.cos(z * 31 - x * 12);
      else if (r < R + 0.003) yd = lerp(yCreme + 0.002, H + 0.004, clamp((r - (ri - 0.004)) / 0.01));
      else yd = H + 0.004 - (r - R - 0.003) * 1.1;
      let y = yd;
      if (z0 < zc) {
        // ainda no ar: rampa da linha de contato até a mão (borda de trás)
        const u = clamp((zc - z0) / Math.max(0.01, zc + L2));
        y = Math.max(yd, lerp(Math.max(yd, H + 0.006), maoY, u ** 0.85));
      }
      p.setXYZ(v, x, y + sobe * (0.4 + 0.6 * clamp((L2 - z0) / this.L)), z);
    }
    p.needsUpdate = true;
    this.m.geometry.computeVertexNormals();
  }
}

// ================================================================ tigelinhas (gemas, bombons)
export function tigelinha(cor = '#ffffff') {
  const g = grupo([malha(lathe([[0, 0], [0.035, 0], [0.06, 0.025], [0.066, 0.045], [0.06, 0.045], [0.054, 0.027], [0.03, 0.006], [0, 0.006]], 26), mat(cor, { rugosidade: 0.3, dupla: true }))]);
  g.userData.pega = [0.068, 0.035, 0];
  g.userData.bico = [-0.066, 0.046, 0];
  return g;
}

// ================================================================ pacote de biscoito (genérico)
export function pacoteBiscoito() {
  const { tex } = canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8402f'; x.fillRect(0, h * 0.62, w, h * 0.38);
    for (let i = 0; i < 3; i++) { x.fillStyle = '#e2a54a'; x.beginPath(); x.arc(w * 0.2 + i * w * 0.3, h * 0.33, h * 0.17, 0, Math.PI * 2); x.fill(); x.fillStyle = '#c98a35'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(w * 0.2 + i * w * 0.3 + Math.cos(k * 1.3) * h * 0.08, h * 0.33 + Math.sin(k * 1.3) * h * 0.08, 3, 0, Math.PI * 2); x.fill(); } }
    escreve(x, 'BISCOITO', w / 2, h * 0.81, h * 0.24, '#ffffff', null, 900, w * 0.9);
  });
  const g = grupo([malha(new THREE.BoxGeometry(0.2, 0.125, 0.055), [mat('#ffd23f'), mat('#ffd23f'), mat('#ffd23f'), mat('#ffd23f'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), mat('#ffd23f')], [0, 0.0625, 0])]);
  g.userData.pega = [0.1, 0.06, 0];
  return g;
}

// ================================================================ pano de prato
export function pano() {
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(232,64,47,0.6)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } });
  const geo = deformar(new THREE.BoxGeometry(0.09, 0.02, 0.07, 4, 2, 4), (x, y, z) => [x, y + 0.006 * Math.sin(x * 60) * Math.cos(z * 50), z]);
  return malha(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
}

// ================================================================ fogo em línguas de chama em camadas
const GEO_CHAMA = (() => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) ** 0.6 + 0.001, u)); }
  return new THREE.LatheGeometry(pts, 8);
})();
/** n línguas em volta da boca: vermelho por fora, laranja no meio, amarelo no miolo, tremulando em loop. */
export class Fogo {
  constructor(cena, n = 14) {
    this.n = n;
    const m = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false });
    this.camadas = [['#e8321e', 0.8, 1.0], ['#ff8a1c', 0.9, 0.72], ['#ffe14a', 0.95, 0.45]].map(([c, op, e], k) => {
      const im = instanciado(GEO_CHAMA, m(c, op), n);
      im.renderOrder = 5 + k;
      cena.add(im);
      return { im, e };
    });
    this.luz = new THREE.PointLight('#ff8a2a', 0, 0.9, 2);
    cena.add(this.luz);
  }
  /** centro [x,y,z] da base das chamas, raio do anel, nivel 0..1, t, dirCam [dx, dz] (as do lado da câmera ficam baixas). */
  set(centro, raio, nivel, t, dirCam = [0, 1]) {
    const on = nivel > 0.01;
    const dl = Math.hypot(dirCam[0], dirCam[1]) || 1;
    for (const { im, e } of this.camadas) {
      for (let i = 0; i < this.n; i++) {
        if (!on) { im.setMatrixAt(i, ZERO); continue; }
        const a = (i / this.n) * Math.PI * 2 + 0.13;
        const ca = Math.cos(a), sa = Math.sin(a);
        const frente = clamp((ca * dirCam[0] + sa * dirCam[1]) / dl);
        const fl = 1 + 0.22 * Math.sin(t * 19 + i * 2.3) + 0.12 * Math.sin(t * 31 + i * 1.1);
        const h = 0.11 * nivel * fl * e * (1 - 0.55 * frente);
        const w = 0.034 * e * (0.7 + 0.3 * nivel);
        const sway = 0.15 * Math.sin(t * 7 + i);
        poe(im, i, centro[0] + ca * raio, centro[1], centro[2] + sa * raio, w, h, w, qEuler(sway * 0.5 + 0.25 * sa, 0, sway * 0.5 - 0.25 * ca));
      }
      im.instanceMatrix.needsUpdate = true;
    }
    this.luz.intensity = 0;
    this.luz.position.set(centro[0], centro[1] + 0.05, centro[2]);
  }
}

// ================================================================ pisca-pisca
export class PiscaPisca {
  constructor(cena, pontos, n = 44) {
    const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)));
    cena.add(malha(new THREE.TubeGeometry(curva, 160, 0.0035, 4), mat('#2c5a2a', { rugosidade: 0.6 })));
    this.n = n;
    this.cores = ['#ff3b3b', '#3bdc5a', '#ffd23f', '#3f8cff', '#ff7ac8'].map((c) => new THREE.Color(c));
    const geo = new THREE.SphereGeometry(1, 10, 8); geo.scale(0.8, 1.15, 0.8);
    this.m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), n);
    this.halo = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }), n);
    this.halo.renderOrder = 4;
    this.pts = curva.getSpacedPoints(n - 1).map((p) => [p.x, p.y - 0.014, p.z + 0.004]);
    this.m.frustumCulled = false; this.halo.frustumCulled = false;
    cena.add(this.m, this.halo);
    this.set(0, 0.5, 0);
  }
  /** base 0..1 (aceso suave, piscando devagar); festa 0..1 (acende forte, em corrida). */
  set(t, base, festa = 0) {
    for (let i = 0; i < this.n; i++) {
      const p = this.pts[i];
      const lento = Math.sin(t * 1.7 + i * 2.1) > -0.2 ? 1 : 0.45;
      const corre = frac(t * 1.4 - i / 9) < 0.55 ? 1 : 0.35;
      const b = Math.max(base * lento * 0.75, festa * corre);
      poe(this.m, i, p[0], p[1], p[2], 0.014, 0.014, 0.014);
      poe(this.halo, i, p[0], p[1], p[2], 0.014 + 0.03 * b * (0.35 + 0.65 * festa) + 0.02 * festa);
      C1.copy(this.cores[i % 5]).multiplyScalar(0.3 + 0.9 * b);
      this.m.setColorAt(i, C1);
      C1.copy(this.cores[i % 5]).multiplyScalar(b);
      this.halo.setColorAt(i, C1);
    }
    this.m.instanceMatrix.needsUpdate = true; this.halo.instanceMatrix.needsUpdate = true;
    this.m.instanceColor.needsUpdate = true; this.halo.instanceColor.needsUpdate = true;
  }
}

// ================================================================ gorro de Papai Noel (vai por cima do chapéu de chef)
export function gorroNatal() {
  const g = grupo();
  const VERM = mat('#d4202a', { rugosidade: 0.8, dupla: true });
  const BRANCO = mat('#ffffff', { rugosidade: 1 });
  const cone = deformar(new THREE.ConeGeometry(0.6, 1.0, 22, 10, true).translate(0, 0.5, 0), (x, y, z) => { const u = y; return [x * (1 - 0.15 * u) + 0.5 * u * u * u, y * (1 - 0.32 * u * u), z]; });
  g.add(malha(cone, VERM));
  g.add(malha(tremer(new THREE.TorusGeometry(0.6, 0.15, 8, 26), 0.035, 3), BRANCO, [0, 0.02, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.17, 1), 0.035, 5), BRANCO, [0.5, 0.68, 0]));
  return g;
}

// ================================================================ dedos abertos (gesto de "tcharam", palma para a frente)
/** s = lado do braço (-1 / +1). Os dedos ficam no plano xy do corpo (palma para a câmera), polegar para o meio. */
export function dedosAbertos(s) {
  const g = grupo();
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const ded = (len) => new THREE.CapsuleGeometry(0.0145, len, 3, 6).translate(0, len / 2 + 0.0145, 0);
  const angs = [[-0.42, 0.03], [-0.14, 0.04], [0.14, 0.037], [0.42, 0.028]];
  for (const [a, len] of angs) g.add(malha(ded(len), PELE, [Math.sin(a) * 0.036, Math.cos(a) * 0.036, 0.004], [0, 0, -a]));
  const ap = -s * 1.75;
  g.add(malha(ded(0.026), PELE, [Math.sin(ap) * 0.04, Math.cos(ap) * 0.04, 0.008], [0, 0, -ap]));
  return g;
}

// ================================================================ placas da série
/** Selo da série: árvore desenhada + "5/20" (fica no canto). larg em unidades do plano. */
export function seloSerie(num = '5/20') {
  const larg = 0.5, alt = 0.21;
  const { tex } = canvasTex(1024, Math.round((1024 * alt) / larg), (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, h * 0.3); x.fill();
    x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, h * 0.3); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#ffffff'; x.stroke();
    // árvore
    const cx = h * 0.62, base = h * 0.82, alto = h * 0.64;
    x.fillStyle = '#7a4a22'; x.fillRect(cx - h * 0.05, base - h * 0.06, h * 0.1, h * 0.1);
    for (let k = 0; k < 3; k++) {
      const y0 = base - h * 0.04 - k * alto * 0.26, lw = h * (0.34 - k * 0.07);
      x.fillStyle = k % 2 ? '#2fa84a' : '#1f8a3a';
      x.beginPath(); x.moveTo(cx - lw, y0); x.lineTo(cx + lw, y0); x.lineTo(cx, y0 - alto * 0.42); x.closePath(); x.fill();
    }
    x.fillStyle = '#ffd23f';
    x.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? h * 0.045 : h * 0.1, a = -Math.PI / 2 + (k * Math.PI) / 5; x.lineTo(cx + Math.cos(a) * r, base - alto - h * 0.02 + Math.sin(a) * r); }
    x.closePath(); x.fill();
    for (const [dx, dy, c] of [[-0.12, -0.18, '#ff3b3b'], [0.1, -0.3, '#3f8cff'], [-0.04, -0.42, '#ffd23f'], [0.14, -0.12, '#ffd23f'], [-0.15, -0.07, '#3f8cff']]) { x.fillStyle = c; x.beginPath(); x.arc(cx + dx * h, base + dy * h, h * 0.032, 0, Math.PI * 2); x.fill(); }
    escreve(x, num, w * 0.6, h * 0.46, h * 0.62, '#ffffff', null, 900, w * 0.6);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
/** Faixa "TREND 20 RECEITAS ATÉ O NATAL". */
export function faixaSerie(texto = 'TREND 20 RECEITAS ATÉ O NATAL') {
  const larg = 0.9, alt = 0.13;
  const { tex } = canvasTex(1280, Math.round((1280 * alt) / larg), (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 18, w - 22, h - 26, (h - 26) / 2); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 22, h - 26, (h - 26) / 2); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, texto, w / 2 - 6, (h - 18) / 2 + h * 0.03, h * 0.46, '#c8102e', null, 900, w * 0.86);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
/** Placa grande de duas linhas (ex.: FALTAM / 15). */
export function placaFaltam(l1 = 'FALTAM', l2 = '15') {
  const larg = 0.5, alt = 0.42;
  const { tex } = canvasTex(768, Math.round((768 * alt) / larg), (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, 40); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, 40); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, l1, w / 2 - 9, h * 0.25, h * 0.2, '#1b1b1b', null, 900, w * 0.8);
    x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(w * 0.18, h * 0.4, w * 0.62, h * 0.47, 30); x.fill();
    escreve(x, l2, w / 2 - 9, h * 0.645, h * 0.42, '#ffffff', null, 900, w * 0.6);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

// ================================================================ visor do micro-ondas
/** Plano com "MÉDIA" e o tempo (m:ss); set(seg, liga). */
export function visorMicro() {
  const ct = canvasTex(256, 96, () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.0375), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }));
  let chave = '';
  m.userData.set = (seg, liga) => {
    const s = Math.max(0, Math.ceil(seg - 1e-6));
    const k = `${s}|${liga ? 1 : 0}`;
    if (k === chave) return;
    chave = k;
    ct.redesenhar((x, w, h) => {
      x.fillStyle = '#0f1a12'; x.fillRect(0, 0, w, h);
      const cor = liga ? '#5dff8f' : '#1f5a33';
      escreve(x, 'MÉDIA', w * 0.27, h * 0.52, h * 0.34, cor, null, 900, w * 0.42);
      escreve(x, `0:${String(s).padStart(2, '0')}`, w * 0.72, h * 0.52, h * 0.56, cor, null, 900, w * 0.46);
    });
  };
  m.userData.set(30, false);
  return m;
}

// ======== cópia do Ep. 72 (padrão da série, 07/12): mão aberta, placa da série e placa de texto
// ================================================================ mão aberta (palma de frente, dedos pra cima)
/** Mão aberta (pele da Cozinheira): palma no plano xy virada para +z, dedos para +y. abrir(k 0..1). */
export function maoAberta(lado = 1) {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.06, 10, 8), PELE, [0, 0, 0], undefined, [0.95, 1.05, 0.5]));
  const dedos = [];
  const geoD = new THREE.CapsuleGeometry(0.017, 0.05, 3, 6);
  for (let i = 0; i < 4; i++) {
    const x = (-0.042 + i * 0.028) * lado;
    const d = grupo([malha(geoD, PELE, [0, 0.035, 0])], [x, 0.045, 0], [0, 0, -(i - 1.5) * 0.14 * lado]);
    g.add(d); dedos.push(d);
  }
  const pol = grupo([malha(new THREE.CapsuleGeometry(0.018, 0.04, 3, 6), PELE, [0, 0.03, 0])], [-0.055 * lado, 0.0, 0.01], [0, 0, 0.95 * lado]);
  g.add(pol); dedos.push(pol);
  g.userData.abrir = (k) => { k = clamp(k); dedos.forEach((d) => d.scale.set(1, Math.max(0.05, k), 1)); g.children[0].scale.set(0.95, 1.05, 0.5); };
  return g;
}

// ================================================================ placa da série
function arvore(x, cx, cy, h) {
  // árvore de Natal: três camadas verdes, tronco, estrela e bolinhas
  x.fillStyle = '#7a4a22'; x.fillRect(cx - h * 0.07, cy + h * 0.34, h * 0.14, h * 0.14);
  const camadas = [[0.36, 0.34, 0.5], [0.06, 0.04, 0.4], [-0.22, -0.24, 0.3]];
  x.fillStyle = '#1e9a46'; x.strokeStyle = '#0d5a26'; x.lineWidth = h * 0.03;
  for (const [yb, , lb] of camadas) {
    x.beginPath(); x.moveTo(cx - h * lb, cy + h * yb); x.lineTo(cx + h * lb, cy + h * yb); x.lineTo(cx, cy + h * (yb - 0.42)); x.closePath(); x.fill(); x.stroke();
  }
  const bolas = [[-0.2, 0.25, '#ff3030'], [0.18, 0.2, '#ffd23f'], [0.0, 0.02, '#3f8cff'], [-0.1, -0.12, '#ffd23f'], [0.1, -0.18, '#ff3030']];
  for (const [bx, by, c] of bolas) { x.fillStyle = c; x.beginPath(); x.arc(cx + h * bx, cy + h * by, h * 0.055, 0, 7); x.fill(); }
  x.fillStyle = '#ffd23f'; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 0.06 : 0.14) * h; x.lineTo(cx + Math.cos(a) * r, cy - h * 0.52 + Math.sin(a) * r); }
  x.closePath(); x.fill();
}
/** Placa grande da série (árvore + "2/20" + "TREND 20 RECEITAS ATÉ O NATAL") e a pequena do canto (árvore + 2/20). */
export function placaSerie(n = 2, compacta = false) {
  const larg = compacta ? 0.36 : 0.9, alt = compacta ? 0.14 : 0.34;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, h * 0.22); x.fill();
    x.fillStyle = '#d7261e'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, h * 0.22); x.fill();
    x.lineWidth = compacta ? 14 : 16; x.strokeStyle = '#ffffff'; x.stroke();
    if (compacta) {
      arvore(x, h * 0.55, h * 0.52, h * 0.62);
      escreve(x, `${n}/20`, w * 0.62, h * 0.47, h * 0.56, '#ffffff', null, 900, w * 0.6);
    } else {
      arvore(x, h * 0.42, h * 0.42, h * 0.5);
      escreve(x, `${n}/20`, w * 0.6, h * 0.36, h * 0.46, '#ffffff', null, 900, w * 0.6);
      x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(w * 0.05, h * 0.66, w * 0.86, h * 0.2, h * 0.08); x.fill();
      escreve(x, 'TREND 20 RECEITAS ATÉ O NATAL', w * 0.48, h * 0.765, h * 0.12, '#1b1b1b', null, 900, w * 0.82);
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

/** Placa de uma ou duas linhas (fundo branco/amarelo, borda preta). */
export function placaTexto(linhas, o = {}) {
  const larg = o.larg ?? 0.8, lh = o.lh ?? 0.11;
  const alt = 0.05 + lh * linhas.length;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 20, w - 24, h - 26, h * 0.18); x.fill();
    x.fillStyle = o.fundo ?? '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 24, h - 26, h * 0.18); x.fill();
    x.lineWidth = 14; x.strokeStyle = o.borda ?? '#1b1b1b'; x.stroke();
    const lp = (h - 26) / linhas.length;
    linhas.forEach((l, i) => {
      const [txt, cor] = Array.isArray(l) ? l : [l, o.cor ?? '#1b1b1b'];
      escreve(x, txt, (w - 16) / 2, 8 + lp * (i + 0.5) + lp * 0.04, lp * (o.fonte ?? 0.62), cor, null, 900, w * 0.86);
    });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

