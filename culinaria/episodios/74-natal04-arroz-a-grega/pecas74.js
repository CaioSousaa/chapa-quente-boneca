// Ep. 74 (Natal 4/20, arroz à grega): peças novas. Panela de arroz vista de cima com tudo dentro (azeite,
// cubinhos de cebola/cenoura/pimentão, arroz em grãos-cápsula cru fino e translúcido -> cozido gordo e
// brilhante, água fervendo com bolhas, furinhos de vapor, uvas-passas secas -> inchadas, louro, salsinha);
// o bloco de papa do gancho (grãos amontoados e deformados, com caroços e brilho úmido, cenoura crua);
// a travessa do prato pronto; xícara medidora; tigela com os cubinhos; chaleira; prato e pratinho;
// fogo em línguas de chama em camadas; gorro de Papai Noel por cima do chapéu de chef; pisca-pisca;
// selo "4/20" da série; mão aberta do gesto 🫸🫷. Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer, torno } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const CUBO = new THREE.BoxGeometry(1, 1, 1);
const lathe = (perfil, segs = 32) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export const COR = {
  cru: '#efe7d2', cozido: '#fffdf7', papa: '#ddd5bf', cebola: '#f3ecd6', cebolaRef: '#ecd48e', cenoura: '#ff8a1f', cenouraCrua: '#ffa04a',
  pimentao: '#e3241a', passaSeca: '#3a1d14', passa: '#5e2a22', passaDourada: '#d8952a', passaDouradaSeca: '#9c6a22', cenouraViva: '#ff7400', pimentaoVivo: '#ea1a0e', salsa: '#3c9d3f', salsa2: '#5cbf4a', agua: '#cfe7f3', oleo: '#e7bf3a',
};
/** Grão de arroz (cápsula, eixo y): cru fica fino, cozido gordo. */
export const GRAO = new THREE.CapsuleGeometry(0.0021, 0.0082, 2, 6);
export const GEO_PASSA = tremer(new THREE.IcosahedronGeometry(1, 1), 0.3, 5);
export const GEO_PASSA_LISA = new THREE.SphereGeometry(1, 10, 8);
const GEO_FOLHINHA = new THREE.BoxGeometry(1, 0.25, 0.7);

// ================================================================ panela de arroz (vista de cima)
/**
 * Panela de inox (R 0,15, H 0,12) com duas alças laterais. aplicar(e, t), e = {
 *   oleo 0..1, veg: [cebola, cenoura, pimentão] 0..1 (quantos já caíram), murcha 0..1,
 *   arroz 0..1 (quanto já caiu), cozido 0..1, brilho 0..1, mexe (ângulo), solto 0..1 (garfo),
 *   agua 0..1 (nível acima do arroz), ferve 0..1, furos 0..1, turva 0..1, papa 0..1,
 *   passas 0..1, incha 0..1, salsa 0..1, louro 0..1 }.
 */
export class Panela74 {
  constructor(o = {}) {
    const R = (this.R = o.R ?? 0.15), H = (this.H = o.H ?? 0.12);
    const rIn = (this.rIn = R - 0.006), fundo = (this.fundo = 0.01);
    const g = (this.g = grupo());
    const INOX = mat('#c6cdd5', { metal: 0.55, rugosidade: 0.28, dupla: true });
    const DENTRO = mat('#8d969f', { metal: 0.35, rugosidade: 0.42, dupla: true });
    g.add(malha(lathe([[0, 0], [R - 0.012, 0], [R, 0.012], [R, H], [R + 0.004, H + 0.003], [rIn, H + 0.004]], 44), INOX));
    g.add(malha(lathe([[rIn, H + 0.004], [rIn, fundo + 0.004], [rIn - 0.004, fundo], [0, fundo]], 44), DENTRO));
    const PRETO = mat('#1d1e22', { rugosidade: 0.55 });
    for (const s of [-1, 1]) g.add(malha(new THREE.TorusGeometry(0.026, 0.0075, 6, 12, Math.PI), PRETO, [s * (R + 0.002), H * 0.8, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]));
    this.alca = (s) => [s * (R + 0.027), H * 0.8, 0];
    // azeite no fundo
    this.mOleo = matDin('#f0c53a', { rugosidade: 0.03, opacidade: 0.55, emissivo: '#5a3f00', brilho: 0.35, depthWrite: false, liso: true });
    this.oleo = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mOleo);
    this.oleo.renderOrder = 3; this.oleo.castShadow = false;
    g.add(this.oleo);
    // cama do arroz (cilindro com o topo na altura do arroz)
    this.mCama = matDin(COR.cru, { rugosidade: 0.7 });
    this.cama = malha(new THREE.CylinderGeometry(rIn - 0.0015, rIn - 0.0015, 1, 44).translate(0, 0.5, 0), this.mCama);
    this.cama.castShadow = false;
    g.add(this.cama);
    // grãos
    const r = rng(74);
    this.nG = 2100;
    this.mGrao = matDin(COR.cru, { rugosidade: 0.45, opacidade: 0.86, emissivo: '#2a2418', brilho: 0.35 });
    this.graos = instanciado(GRAO, this.mGrao, this.nG);
    this.pg = Array.from({ length: this.nG }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * (rIn - 0.005), yaw: r() * 6.283, tilt: (r() - 0.5) * 0.5, roll: r() * 6.283, j: r(), w: r() }));
    g.add(this.graos);
    // caroços da papa (só no "empapou")
    this.nC = 16;
    this.mCaroco = matDin(COR.papa, { rugosidade: 0.22 });
    this.carocos = instanciado(tremer(new THREE.IcosahedronGeometry(1, 2), 0.16, 9), this.mCaroco, this.nC);
    this.pc = Array.from({ length: this.nC }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * (rIn - 0.03), s: 0.012 + 0.01 * r() }));
    g.add(this.carocos);
    // cubinhos de legumes: cebola, cenoura, pimentão
    this.nT = 46;
    this.nV = this.nT * 3;
    this.mVeg = matDin('#ffffff', { rugosidade: 0.35 });
    this.veg = instanciado(CUBO, this.mVeg, this.nV);
    this.pv = Array.from({ length: this.nV }, (_, i) => ({ tipo: Math.floor(i / this.nT), a: r() * 6.283, d: Math.sqrt(r()) * (rIn - 0.012), rot: [r() * 6, r() * 6, r() * 6], sup: r() < (Math.floor(i / this.nT) === 0 ? 0.3 : 0.95), o: r() }));
    this.setCoresVeg(0);
    g.add(this.veg);
    // água
    this.mAgua = matDin(COR.agua, { rugosidade: 0.04, opacidade: 0.5, depthWrite: false, liso: true, emissivo: '#20343c', brilho: 0.25 });
    this.agua = malha(new THREE.CircleGeometry(1, 44).rotateX(-Math.PI / 2), this.mAgua);
    this.agua.renderOrder = 5; this.agua.castShadow = false;
    g.add(this.agua);
    this.nB = 60;
    this.bolhas = instanciado(BOLA, matDin('#ffffff', { rugosidade: 0.1, opacidade: 0.8, depthWrite: false }), this.nB);
    this.bolhas.renderOrder = 6;
    g.add(this.bolhas);
    // furinhos de vapor no arroz
    this.nF = 18;
    this.furos = instanciado(new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), mat('#a39b85', { rugosidade: 0.9 }), this.nF);
    this.furosB = instanciado(BOLA, matDin('#f4f8fa', { rugosidade: 0.15, opacidade: 0.75, depthWrite: false }), this.nF);
    this.pf = Array.from({ length: this.nF }, () => ({ a: r() * 6.283, d: Math.sqrt(0.08 + 0.92 * r()) * (rIn - 0.02), f: r() }));
    g.add(this.furos, this.furosB);
    // passas: secas (enrugadas) e inchadas (lisas)
    this.nP = 32;
    this.passasS = instanciado(GEO_PASSA, mat(COR.passaDouradaSeca, { rugosidade: 0.8 }), this.nP);
    this.passasL = instanciado(GEO_PASSA_LISA, matDin(COR.passaDourada, { rugosidade: 0.16, liso: true, emissivo: '#4a2a00', brilho: 0.35 }), this.nP);
    this.pp = Array.from({ length: this.nP }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * (rIn - 0.018), yaw: r() * 6.283 }));
    g.add(this.passasS, this.passasL);
    // salsinha
    this.nS = 150;
    this.salsa = instanciado(GEO_FOLHINHA, mat('#ffffff', { rugosidade: 0.6 }), this.nS);
    for (let i = 0; i < this.nS; i++) this.salsa.setColorAt(i, C1.set(i % 3 ? COR.salsa : COR.salsa2));
    this.ps = Array.from({ length: this.nS }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * (rIn - 0.015), yaw: r() * 6.283 }));
    g.add(this.salsa);
    this.e = {};
    this.aplicar({}, 0);
  }
  setCoresVeg(murcha) {
    const cores = [C2.set(COR.cebola).lerp(C1.set(COR.cebolaRef), murcha).getHex(), new THREE.Color(COR.cenouraViva).getHex(), new THREE.Color(COR.pimentaoVivo).getHex()];
    for (let i = 0; i < this.nV; i++) this.veg.setColorAt(i, C1.setHex(cores[this.pv[i].tipo]));
    this.veg.instanceColor.needsUpdate = true;
  }
  /** altura (local) do topo do arroz no raio d */
  topoArroz(d = 0) {
    const e = this.e;
    const arroz = clamp(e.arroz ?? 0), coz = clamp(e.cozido ?? 0);
    if (arroz < 0.005) return this.fundo;
    const h = lerp(0.02, 0.046, coz) * arroz + 0.004 * (e.papa ?? 0);
    return this.fundo + 0.003 + h + 0.004 * coz * (1 - (d / this.rIn) ** 2);
  }
  /** nível (local) da água */
  nivelAgua() { return lerp(this.topoArroz(0) + 0.001, this.fundo + 0.062, clamp(this.e.agua ?? 0)); }
  /** topo do que estiver na panela (para soltar coisas em cima) */
  topo() { return (this.e.agua ?? 0) > 0.02 ? this.nivelAgua() : Math.max(this.topoArroz(0), this.fundo + 0.006); }
  /** ponto (local) do grão i no topo */
  pontoGrao(i) { const p = this.pg[i % this.nG]; return [Math.cos(p.a) * p.d, this.topoArroz(p.d) + 0.002, Math.sin(p.a) * p.d]; }
  aplicar(e, t) {
    this.e = e;
    const { rIn, fundo } = this;
    const oleo = clamp(e.oleo ?? 0), arroz = clamp(e.arroz ?? 0), coz = clamp(e.cozido ?? 0), brilho = clamp(e.brilho ?? 0);
    const papa = clamp(e.papa ?? 0), solto = clamp(e.solto ?? 0), mexe = e.mexe ?? 0, murcha = clamp(e.murcha ?? 0);
    // azeite
    this.oleo.visible = oleo > 0.01 && arroz < 0.5;
    this.oleo.position.y = fundo + 0.0012;
    this.oleo.scale.set(Math.max(0.001, rIn * (0.18 + 0.42 * oleo)), 1, Math.max(0.001, rIn * (0.16 + 0.36 * oleo)));
    this.mOleo.emissiveIntensity = 0.15 + 0.12 * Math.sin(t * 3);
    // cama do arroz
    const top0 = this.topoArroz(0);
    this.cama.visible = arroz > 0.01;
    this.cama.scale.set(1, Math.max(0.001, top0 - fundo - 0.0035 * (1 - coz)), 1);
    this.cama.position.y = fundo;
    this.mCama.color.set(COR.cru).lerp(C1.set(COR.cozido), coz).lerp(C2.set(COR.papa), papa);
    this.mCama.roughness = lerp(0.7, 0.5, coz) - 0.2 * papa;
    // material dos grãos: cru translúcido -> envolvido no azeite (brilha) -> cozido branco e brilhante
    this.mGrao.color.set(COR.cru).lerp(C1.set('#f6efdc'), brilho * (1 - coz)).lerp(C2.set(COR.cozido), coz).lerp(C1.set(COR.papa), papa);
    this.mGrao.opacity = lerp(0.84, 1, Math.max(coz, papa));
    this.mGrao.transparent = this.mGrao.opacity < 0.999;
    this.mGrao.roughness = lerp(lerp(0.45, 0.12, brilho), 0.16, coz) - 0.12 * papa;
    this.mGrao.emissive.set('#2a2418').lerp(C1.set('#3a3a36'), coz);
    this.mGrao.emissiveIntensity = lerp(0.35, 0.2, coz) + 0.25 * brilho * (1 - coz);
    const nVis = Math.floor(this.nG * clamp(arroz * 1.12));
    const sx = lerp(0.82, 1.32, coz) + 0.45 * papa, sy = lerp(1.0, 1.12, coz) - 0.1 * papa;
    for (let i = 0; i < this.nG; i++) {
      if (i >= nVis) { this.graos.setMatrixAt(i, ZERO); continue; }
      const p = this.pg[i];
      const gir = mexe * (0.55 + 0.45 * p.d / rIn) + 0.15 * Math.sin(mexe * 0.7 + p.w * 6) * Math.min(1, Math.abs(mexe));
      const a = p.a + gir;
      const x = Math.cos(a) * p.d, z = Math.sin(a) * p.d;
      const y = this.topoArroz(p.d) - 0.0013 + p.j * 0.0022 + solto * 0.004 * p.w + papa * 0.002 * Math.sin(p.w * 40);
      const tilt = p.tilt + solto * (p.w - 0.5) * 1.6 + papa * (p.w - 0.5) * 2.2;
      poe(this.graos, i, x, y, z, sx, sy, sx, qEuler(Math.PI / 2 + tilt, p.yaw + gir, p.roll * papa, 'YXZ', Q1));
    }
    this.graos.instanceMatrix.needsUpdate = true;
    // caroços da papa
    for (let i = 0; i < this.nC; i++) {
      if (papa < 0.02 || arroz < 0.1) { this.carocos.setMatrixAt(i, ZERO); continue; }
      const c = this.pc[i];
      const s = c.s * papa;
      poe(this.carocos, i, Math.cos(c.a) * c.d, this.topoArroz(c.d) + s * 0.55, Math.sin(c.a) * c.d, s, s * 0.75, s);
    }
    this.carocos.instanceMatrix.needsUpdate = true;
    this.mCaroco.color.set(COR.papa);
    // cubinhos
    if (Math.abs(murcha - (this._murcha ?? -1)) > 0.02) { this.setCoresVeg(murcha); this._murcha = murcha; }
    const vegK = e.veg ?? [0, 0, 0];
    for (let i = 0; i < this.nV; i++) {
      const p = this.pv[i];
      const chegou = clamp(vegK[p.tipo] * 1.05) * this.nT;
      const idx = i % this.nT;
      if (idx >= chegou || (arroz > 0.35 && !p.sup)) { this.veg.setMatrixAt(i, ZERO); continue; }
      const gir = mexe * (0.55 + 0.45 * p.d / rIn);
      const a = p.a + gir;
      const x = Math.cos(a) * p.d, z = Math.sin(a) * p.d;
      const yFundo = fundo + 0.0045 + 0.004 * (p.o > 0.6 ? 1 : 0);
      const yArroz = this.topoArroz(p.d) - 0.0015 + solto * 0.003;
      const y = arroz > 0.01 ? lerp(yFundo, yArroz, clamp(arroz * 1.6)) : yFundo;
      const s = (p.tipo === 0 ? 0.0095 : 0.011) * (1 - 0.12 * murcha);
      poe(this.veg, i, x, y, z, s, s * (p.tipo === 2 ? 0.55 : 1), s, qEuler(p.rot[0] * (1 - 0.7 * arroz), p.rot[1] + gir, p.rot[2] * (1 - 0.7 * arroz), 'XYZ', Q1));
    }
    this.veg.instanceMatrix.needsUpdate = true;
    this.mVeg.roughness = lerp(0.45, 0.2, Math.max(murcha, oleo * 0.6));
    // água e bolhas
    const agua = clamp(e.agua ?? 0), ferve = clamp(e.ferve ?? 0);
    const ny = this.nivelAgua();
    this.agua.visible = agua > 0.02 || (e.turva ?? 0) > 0.02;
    this.agua.position.y = ny;
    this.agua.scale.setScalar(rIn - 0.0008);
    const turva = clamp(e.turva ?? 0);
    this.mAgua.color.set(COR.agua).lerp(C1.set('#f2efe4'), turva);
    this.mAgua.opacity = lerp(0.42, 0.82, turva);
    for (let i = 0; i < this.nB; i++) {
      if (ferve < 0.02 || agua < 0.02) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (1.4 + 0.9 * Math.abs(ruido(i, 3))) + i * 0.37);
      const a = Math.abs(ruido(i, 1)) * 6.283 + Math.floor(t * 1.4 + i * 0.37) * 1.7, d = Math.sqrt(Math.abs(ruido(i + Math.floor(t * 1.4 + i * 0.37), 2))) * (rIn - 0.012);
      const s = (0.0035 + 0.004 * Math.abs(ruido(i, 4))) * ferve * Math.sin(Math.PI * f);
      poe(this.bolhas, i, Math.cos(a) * d, ny + s * 0.3, Math.sin(a) * d, s, s * 0.7, s);
    }
    this.bolhas.instanceMatrix.needsUpdate = true;
    // furinhos de vapor (aparecem quando a água chega no arroz)
    const furos = clamp(e.furos ?? 0);
    for (let i = 0; i < this.nF; i++) {
      const p = this.pf[i];
      if (furos < 0.02 || clamp(furos * 1.3 - p.f * 0.3) < 0.02) { this.furos.setMatrixAt(i, ZERO); this.furosB.setMatrixAt(i, ZERO); continue; }
      const k = clamp(furos * 1.3 - p.f * 0.3);
      const x = Math.cos(p.a) * p.d, z = Math.sin(p.a) * p.d, y = this.topoArroz(p.d) + 0.0016;
      poe(this.furos, i, x, y, z, 0.0042 * k);
      const f = frac(t * 1.7 + p.f * 3);
      const sb = 0.0038 * k * Math.sin(Math.PI * f) * (agua < 0.05 ? 1 : 0.4);
      poe(this.furosB, i, x, y + sb * 0.4, z, sb, sb * 0.8, sb);
    }
    this.furos.instanceMatrix.needsUpdate = true; this.furosB.instanceMatrix.needsUpdate = true;
    // passas
    const nPas = clamp(e.passas ?? 0) * this.nP, incha = sm(e.incha ?? 0);
    for (let i = 0; i < this.nP; i++) {
      const p = this.pp[i];
      if (i >= nPas) { this.passasS.setMatrixAt(i, ZERO); this.passasL.setMatrixAt(i, ZERO); continue; }
      const gir = mexe * (0.55 + 0.45 * p.d / rIn) * 0;
      const x = Math.cos(p.a + gir) * p.d, z = Math.sin(p.a + gir) * p.d;
      const y = this.topoArroz(p.d) + 0.002 + 0.0015 * incha + solto * 0.002;
      const q = qEuler(0.2, p.yaw, 0.15, 'XYZ', Q1);
      const ks = 1 - incha, kl = incha;
      poe(this.passasS, i, x, y, z, 0.0052 * (0.6 + 0.4 * ks) * (ks > 0.02 ? 1 : 0), 0.0036 * (0.6 + 0.4 * ks) * (ks > 0.02 ? 1 : 0), 0.0068 * (0.6 + 0.4 * ks), q);
      poe(this.passasL, i, x, y + 0.0008, z, 0.0064 * (0.5 + 0.5 * kl) * (kl > 0.02 ? 1 : 0), 0.005 * (0.5 + 0.5 * kl) * (kl > 0.02 ? 1 : 0), 0.0085 * (0.5 + 0.5 * kl), q);
    }
    this.passasS.instanceMatrix.needsUpdate = true; this.passasL.instanceMatrix.needsUpdate = true;
    // salsinha
    const nS = clamp(e.salsa ?? 0) * this.nS;
    for (let i = 0; i < this.nS; i++) {
      const p = this.ps[i];
      if (i >= nS) { this.salsa.setMatrixAt(i, ZERO); continue; }
      poe(this.salsa, i, Math.cos(p.a) * p.d, this.topoArroz(p.d) + 0.0035, Math.sin(p.a) * p.d, 0.0062, 0.0062, 0.0062, qEuler(0.3 * ruido(i, 5), p.yaw, 0.3 * ruido(i, 6), 'XYZ', Q1));
    }
    this.salsa.instanceMatrix.needsUpdate = true;
  }
  /** ponto (local) da passa i (no topo) */
  pontoPassa(i) { const p = this.pp[i]; return [Math.cos(p.a) * p.d, this.topoArroz(p.d) + 0.003, Math.sin(p.a) * p.d]; }
}

// ================================================================ bloco de papa do gancho
/**
 * Bloco de arroz empapado em cima do prato (base em y 0): núcleo úmido e caroçudo coberto de grãos inchados,
 * deformados e grudados, caroços e cubos de cenoura CRUA (laranja-claro, quinas vivas). Grupo único (sai inteiro).
 */
export class BlocoPapa {
  constructor() {
    const g = (this.g = grupo());
    const RX = 0.072, RY = 0.036, RZ = 0.062, CY = 0.028;
    this.dim = { RX, RY, RZ, CY };
    const mNucleo = mat('#cdc4a9', { rugosidade: 0.14 });
    const nucleo = malha(tremer(new THREE.IcosahedronGeometry(1, 3), 0.09, 31), mNucleo, [0, CY, 0], undefined, [RX * 0.96, RY * 0.98, RZ * 0.96]);
    g.add(nucleo);
    const r = rng(41);
    const n = 640;
    const gr = instanciado(GRAO, mat('#ffffff', { rugosidade: 0.16 }), n, true);
    const cores = ['#ddd5bf', '#d2c9af', '#e6dfcc', '#c9bfa4'];
    const pts = [];
    for (let i = 0; i < n; i++) {
      const th = r() * 6.283, ph = Math.acos(1 - r() * 1.75);
      const bump = 1 + 0.12 * Math.sin(th * 3 + ph * 5) + 0.06 * (r() - 0.5);
      const x = RX * Math.sin(ph) * Math.cos(th) * bump, y = CY + RY * Math.cos(ph) * bump, z = RZ * Math.sin(ph) * Math.sin(th) * bump;
      if (y < 0.002) continue;
      pts.push([x, y, z]);
      poe(gr, i, x, y, z, 1.25 + 0.25 * r(), 0.85 + 0.12 * r(), 1.2, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
      gr.setColorAt(i, C1.set(cores[i % cores.length]));
    }
    gr.instanceMatrix.needsUpdate = true;
    g.add(gr);
    // caroços (bolotas de grãos grudados)
    for (let i = 0; i < 8; i++) {
      const th = (i / 8) * 6.283 + r() * 0.5, ph = 0.5 + r() * 0.8;
      const s = 0.009 + 0.006 * r();
      g.add(malha(tremer(new THREE.IcosahedronGeometry(1, 1), 0.2, 50 + i), mat(i % 2 ? '#d8cfb5' : '#c8bea2', { rugosidade: 0.15 }), [RX * Math.sin(ph) * Math.cos(th) * 0.98, CY + RY * Math.cos(ph) * 0.98, RZ * Math.sin(ph) * Math.sin(th) * 0.98], [r(), r(), r()], [s, s * 0.75, s]));
    }
    // cenoura crua: cubos grandes, laranja-claro, foscos
    for (let i = 0; i < 11; i++) {
      const th = r() * 6.283, ph = 0.25 + r() * 1.05;
      const s = 0.011 + 0.004 * r();
      g.add(malha(CUBO, mat(COR.cenouraCrua, { rugosidade: 0.85 }), [RX * Math.sin(ph) * Math.cos(th) * 1.0, CY + RY * Math.cos(ph) * 1.0, RZ * Math.sin(ph) * Math.sin(th) * 1.0], [r() * 3, r() * 3, r() * 3], s));
    }
    // pimentão pálido e murcho
    for (let i = 0; i < 4; i++) {
      const th = r() * 6.283, ph = 0.4 + r() * 0.8;
      g.add(malha(CUBO, mat('#b8553a', { rugosidade: 0.6 }), [RX * Math.sin(ph) * Math.cos(th) * 0.99, CY + RY * Math.cos(ph) * 0.99, RZ * Math.sin(ph) * Math.sin(th) * 0.99], [r() * 3, r() * 3, r() * 3], [0.01, 0.004, 0.01]));
    }
    /** pontos da superfície onde as passas secas ficam presas (local) */
    this.vagasPassa = [[-0.03, 0.058, 0.03], [0.035, 0.056, 0.035], [0.05, 0.045, -0.02], [-0.045, 0.05, -0.025], [0.005, 0.064, 0.0]];
  }
}

// ================================================================ travessa do prato pronto
/** Travessa redonda branca (boca y 0,03) com o arroz à grega em domo: grãos soltos e brilhantes, cubinhos, passas e salsinha. */
export class Travessa74 {
  constructor() {
    const g = (this.g = grupo());
    const RT = 0.17;
    g.add(malha(lathe([[0, 0], [RT * 0.7, 0], [RT * 0.78, 0.008], [RT, 0.028], [RT - 0.006, 0.031], [RT * 0.76, 0.012], [0, 0.011]], 48), mat('#ffffff', { rugosidade: 0.22, dupla: true })));
    g.add(malha(new THREE.TorusGeometry(RT - 0.003, 0.004, 5, 48), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.03, 0], [Math.PI / 2, 0, 0]));
    const RD = (this.RD = 0.12), HD = (this.HD = 0.09), Y0 = (this.Y0 = 0.011);
    this.alt = (d) => Y0 + HD * Math.pow(Math.max(0, 1 - (d / RD) ** 2), 0.75);
    const perfil = [];
    for (let i = 0; i <= 12; i++) { const d = RD * (1 - i / 12); perfil.push([d, this.alt(d) - 0.003]); }
    perfil.unshift([RD + 0.004, Y0]);
    g.add(malha(lathe(perfil.reverse().map(([a, b]) => [a, b]).reverse(), 40), mat('#f7f3e8', { rugosidade: 0.5, dupla: true })));
    const r = rng(17);
    const pos = (d, a) => [Math.cos(a) * d, this.alt(d), Math.sin(a) * d];
    const normal = (d, a) => { const e = 0.002; const dy = (this.alt(d + e) - this.alt(d - e)) / (2 * e); const v = new THREE.Vector3(-Math.cos(a) * dy, 1, -Math.sin(a) * dy); return v.normalize(); };
    const UP = new THREE.Vector3(0, 1, 0);
    const n = 1500;
    const gr = instanciado(GRAO, mat('#fffdf7', { rugosidade: 0.15, emissivo: '#2a2a26', brilho: 0.25 }), n);
    const qn = new THREE.Quaternion(), qg = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const d = Math.sqrt(r()) * RD * 0.99, a = r() * 6.283;
      const [x, y, z] = pos(d, a);
      qn.setFromUnitVectors(UP, normal(d, a));
      qg.copy(qn).multiply(qEuler(0, r() * 6.283, 0, 'XYZ', Q1)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + (r() - 0.5) * 0.9, 0, 0)));
      const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.001, z), qg, new THREE.Vector3(1.3, 1.12, 1.3));
      gr.setMatrixAt(i, M);
    }
    gr.instanceMatrix.needsUpdate = true;
    g.add(gr);
    // cubinhos
    const nv = 150;
    const veg = instanciado(CUBO, mat('#ffffff', { rugosidade: 0.25 }), nv);
    const cores = [COR.cenouraViva, COR.pimentaoVivo, COR.cenouraViva, COR.pimentaoVivo, COR.cebolaRef];
    for (let i = 0; i < nv; i++) {
      const d = Math.sqrt(r()) * RD * 0.95, a = r() * 6.283;
      const [x, y, z] = pos(d, a);
      const s = 0.0105;
      poe(veg, i, x, y + 0.0025, z, s, s * (i % 5 === 1 ? 0.6 : 1), s, qEuler(r() * 0.6, r() * 6, r() * 0.6, 'XYZ', Q1));
      veg.setColorAt(i, C1.set(cores[i % cores.length]));
    }
    veg.instanceMatrix.needsUpdate = true;
    g.add(veg);
    // passas inchadas (as primeiras 3 são as que a Cozinheira separa no pratinho)
    this.nP = 30;
    this.passas = instanciado(GEO_PASSA_LISA, mat(COR.passaDourada, { rugosidade: 0.16, emissivo: '#4a2a00', brilho: 0.35 }), this.nP);
    this.pPas = [];
    for (let i = 0; i < this.nP; i++) {
      let d = Math.sqrt(r()) * RD * 0.9, a = r() * 6.283;
      if (i < 3) { d = RD * (0.35 + 0.15 * i); a = Math.PI * (1.25 + 0.22 * i); }   // do lado de trás (perto dela), bem à vista
      const p = pos(d, a); p[1] += 0.004;
      this.pPas.push({ p, q: qEuler(0.2, r() * 6, 0.1, 'XYZ', new THREE.Quaternion()) });
    }
    g.add(this.passas);
    // salsinha
    const ns = 140;
    const sal = instanciado(GEO_FOLHINHA, mat('#ffffff', { rugosidade: 0.6 }), ns);
    for (let i = 0; i < ns; i++) {
      const d = Math.sqrt(r()) * RD * 0.95, a = r() * 6.283;
      const [x, y, z] = pos(d, a);
      poe(sal, i, x, y + 0.0035, z, 0.0065, 0.0065, 0.0065, qEuler(0.3 * ruido(i, 5), r() * 6, 0.3 * ruido(i, 6), 'XYZ', Q1));
      sal.setColorAt(i, C1.set(i % 3 ? COR.salsa : COR.salsa2));
    }
    sal.instanceMatrix.needsUpdate = true;
    g.add(sal);
    this.setPassas([]);
  }
  /** esconde as passas da lista (as que já saíram) */
  setPassas(fora) {
    for (let i = 0; i < this.nP; i++) {
      if (fora.includes(i)) { this.passas.setMatrixAt(i, ZERO); continue; }
      const { p, q } = this.pPas[i];
      poe(this.passas, i, p[0], p[1], p[2], 0.011, 0.0085, 0.014, q);
    }
    this.passas.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ prato raso e pratinho
export function prato(R = 0.125, cor = '#ffffff') {
  const g = grupo([malha(lathe([[0, 0], [R * 0.64, 0], [R * 0.8, 0.006], [R, 0.022], [R - 0.004, 0.024], [R * 0.72, 0.01], [0, 0.008]], 36), mat(cor, { rugosidade: 0.25, dupla: true }))]);
  g.userData.fundo = 0.008;
  return g;
}

// ================================================================ xícara medidora com conteúdo
/**
 * Xícara de vidro (alça em +x, boca em y 0,085) com arroz cru ou passas. set(cheio 0..1).
 * pega = alça; bico = borda do lado -x.
 */
export class Xicara74 {
  constructor(tipo = 'arroz') {
    const g = (this.g = grupo());
    const v = malha(new THREE.CylinderGeometry(0.05, 0.043, 0.085, 22, 1, true).translate(0, 0.0425, 0), matDin('#e8f6ff', { rugosidade: 0.05, opacidade: 0.38, dupla: true, depthWrite: false }));
    v.renderOrder = 8; v.castShadow = false; g.add(v);
    g.add(malha(new THREE.CircleGeometry(0.043, 22).rotateX(-Math.PI / 2), matDin('#e8f6ff', { rugosidade: 0.05, opacidade: 0.5, depthWrite: false }), [0, 0.002, 0]));
    g.add(malha(new THREE.TorusGeometry(0.026, 0.0075, 6, 12, Math.PI), mat('#e05a2a', { rugosidade: 0.4 }), [0.05, 0.045, 0], [0, 0, -Math.PI / 2]));
    for (let i = 1; i <= 3; i++) g.add(malha(new THREE.BoxGeometry(0.012, 0.0018, 0.001), mat('#e05a2a'), [-0.008 + 0.004 * i, 0.02 * i, 0.0468], [0, 0, 0]));
    this.tipo = tipo;
    this.mC = mat(tipo === 'arroz' ? COR.cru : COR.passaDouradaSeca, { rugosidade: tipo === 'arroz' ? 0.5 : 0.8 });
    this.conteudo = malha(new THREE.CylinderGeometry(0.046, 0.042, 1, 22).translate(0, 0.5, 0), this.mC, [0, 0.003, 0]);
    g.add(this.conteudo);
    const n = tipo === 'arroz' ? 140 : 30;
    this.n = n;
    this.itens = tipo === 'arroz' ? instanciado(GRAO, mat(COR.cru, { rugosidade: 0.4 }), n) : instanciado(GEO_PASSA, mat(COR.passaDouradaSeca, { rugosidade: 0.8 }), n);
    const r = rng(tipo === 'arroz' ? 3 : 4);
    this.pi = Array.from({ length: n }, () => ({ a: r() * 6.283, d: Math.sqrt(r()) * 0.04, yaw: r() * 6.283, j: r() }));
    g.add(this.itens);
    g.userData = { pega: [0.078, 0.045, 0], bico: [-0.05, 0.085, 0] };
    this.set(1);
  }
  set(cheio) {
    const k = clamp(cheio);
    this.conteudo.visible = k > 0.02;
    const h = 0.078 * k;
    this.conteudo.scale.y = Math.max(0.001, h);
    for (let i = 0; i < this.n; i++) {
      const p = this.pi[i];
      if (k < 0.02) { this.itens.setMatrixAt(i, ZERO); continue; }
      const y = 0.003 + h + p.j * 0.002;
      if (this.tipo === 'arroz') poe(this.itens, i, Math.cos(p.a) * p.d, y, Math.sin(p.a) * p.d, 0.85, 1, 0.85, qEuler(Math.PI / 2, p.yaw, 0, 'YXZ', Q1));
      else if (i < 22) poe(this.itens, i, Math.cos(p.a) * p.d * 0.9, y, Math.sin(p.a) * p.d * 0.9, 0.0055, 0.004, 0.007, qEuler(0.2, p.yaw, 0, 'XYZ', Q1));
      else this.itens.setMatrixAt(i, ZERO);
    }
    this.itens.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ tigela com os cubinhos (cebola, cenoura, pimentão)
/** Tigela amarela (boca em y 0,075, R 0,095) com três montinhos. set([cebola, cenoura, pimentão] restante 0..1). pega = borda +x. */
export class TigelaVeg {
  constructor() {
    const g = (this.g = grupo());
    g.add(malha(lathe([[0, 0], [0.05, 0], [0.085, 0.035], [0.095, 0.075], [0.088, 0.075], [0.078, 0.038], [0.045, 0.008], [0, 0.008]], 28), mat('#ffd23f', { rugosidade: 0.4, dupla: true })));
    const n = 30 * 3;
    this.m = instanciado(CUBO, mat('#ffffff', { rugosidade: 0.4 }), n);
    const r = rng(8);
    const centros = [[-0.03, 0.022], [0.028, 0.02], [0.0, -0.032]];
    const cores = [COR.cebola, COR.cenouraViva, COR.pimentaoVivo];
    this.p = Array.from({ length: n }, (_, i) => {
      const tipo = Math.floor(i / 30), a = r() * 6.283, d = Math.sqrt(r()) * 0.03;
      this.m.setColorAt(i, C1.set(cores[tipo]));
      return { tipo, x: centros[tipo][0] + Math.cos(a) * d, z: centros[tipo][1] + Math.sin(a) * d, h: (1 - d / 0.03) * 0.022 * r(), rot: [r() * 6, r() * 6, r() * 6] };
    });
    g.add(this.m);
    g.userData = { pega: [0.1, 0.07, 0], bico: [-0.09, 0.075, 0] };
    this.set([1, 1, 1]);
  }
  set(resto) {
    for (let i = 0; i < this.p.length; i++) {
      const p = this.p[i];
      const k = clamp(resto[p.tipo]);
      if ((i % 30) >= k * 30) { this.m.setMatrixAt(i, ZERO); continue; }
      poe(this.m, i, p.x, 0.014 + p.h, p.z, 0.0105, 0.0105 * (p.tipo === 2 ? 0.55 : 1), 0.0105, qEuler(...p.rot, 'XYZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ chaleira (bico para -x, alça em cima/+x), do Ep. 60
export function chaleira() {
  const g = grupo();
  const INOX = mat('#c9d0d8', { metal: 0.65, rugosidade: 0.28 });
  const corpo = torno([[0.001, 0], [0.075, 0.004], [0.088, 0.04], [0.082, 0.085], [0.055, 0.115], [0.03, 0.125], [0.001, 0.128]], 20);
  g.add(malha(corpo, INOX));
  const tampa = grupo([malha(new THREE.CylinderGeometry(0.03, 0.033, 0.008, 14), INOX, [0, 0.128, 0]), malha(new THREE.SphereGeometry(0.014, 8, 6), mat('#2b2b2b'), [0, 0.138, 0])]);
  g.add(tampa);
  const pts = [[-0.07, 0.03, 0], [-0.12, 0.06, 0], [-0.15, 0.11, 0], [-0.175, 0.14, 0]].map((p) => new THREE.Vector3(...p));
  g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.009, 6, false), INOX));
  const al = new THREE.CatmullRomCurve3([[0.07, 0.07, 0], [0.11, 0.14, 0], [0.06, 0.2, 0], [-0.01, 0.17, 0], [-0.03, 0.125, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(malha(new THREE.TubeGeometry(al, 16, 0.011, 6, false), mat('#2b2b2b', { rugosidade: 0.5 })));
  g.userData = { pega: [0.075, 0.18, 0], bico: [-0.178, 0.143, 0], tampa };
  return g;
}
/** Arcos do apito (três "ondas" amarelas que pulsam saindo do bico). set(t, k) */
export class Apito {
  constructor(cena) {
    this.g = grupo();
    this.arcos = [0, 1, 2].map((i) => { const m = malha(new THREE.TorusGeometry(1, 0.08, 4, 16, Math.PI * 0.55), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false, transparent: true }), [0, 0, 0], [0, 0, -Math.PI * 0.27]); m.castShadow = false; m.renderOrder = 11; this.g.add(m); return m; });
    cena.add(this.g);
  }
  set(t, k, pos, q) {
    this.g.visible = k > 0.01;
    if (!this.g.visible) return;
    this.g.position.set(...pos); this.g.quaternion.copy(q);
    this.arcos.forEach((m, i) => { const f = frac(t * 2.2 + i / 3); const r = 0.02 + 0.05 * f; m.scale.set(r, r, r); m.position.set(-0.012 - 0.03 * f, 0, 0); m.material.opacity = k * (1 - f); });
  }
}

// ================================================================ fogo em línguas de chama (três camadas)
const PERFIL_CHAMA = [[0, 0], [0.42, 0.06], [0.55, 0.2], [0.5, 0.42], [0.34, 0.66], [0.16, 0.86], [0.0, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
const GEO_CHAMA = new THREE.LatheGeometry(PERFIL_CHAMA, 12);
/**
 * Fogo da boca do fogão: anel de línguas de chama em três camadas (vermelho por fora, laranja, miolo amarelo) que
 * tremulam e saem em volta do fundo da panela, inclinadas para fora; as do lado da câmera (+z) ficam mais baixas.
 * set(t, centro, raio, k) com k: 0 desligado, ~0,35 baixo, ~0,6 médio, ~0,9 alto.
 */
export class FogoBoca {
  constructor(cena, n = 16) {
    this.g = grupo();
    const camadas = [['#ff2a10', 0.7, 1.0], ['#ff7a12', 0.85, 0.72], ['#ffd23a', 0.95, 0.45]];
    this.mats = camadas.map(([cor, op]) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }));
    const r = rng(33);
    this.l = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.15;
      const lingua = grupo();
      camadas.forEach(([, , esc], c) => { const m = malha(GEO_CHAMA, this.mats[c]); m.scale.setScalar(esc); m.position.y = 0.002 * c; m.renderOrder = 4 + c; m.castShadow = false; lingua.add(m); });
      this.g.add(lingua);
      this.l.push({ lingua, a, h: 0.05 + 0.03 * r(), w: 0.022 + 0.008 * r(), f: 8 + 6 * r(), ph: r() * 6.28 });
    }
    this.luz = new THREE.PointLight('#ff8a3a', 0, 1.2, 2);
    this.g.add(this.luz);
    cena.add(this.g);
  }
  set(t, centro, raio, k) {
    this.g.visible = k > 0.01;
    if (!this.g.visible) { this.luz.intensity = 0; return; }
    this.g.position.set(...centro);
    this.l.forEach(({ lingua, a, h, w, f, ph }, i) => {
      const fl = 1 + 0.22 * Math.sin(t * f + ph) + 0.12 * Math.sin(t * f * 2.3 + ph * 1.7) + 0.08 * Math.sin(t * 23 + i);
      const frente = Math.max(0, Math.sin(a));
      const H = h * (0.3 + 0.95 * k) * fl * (1 - 0.3 * frente), Wd = w * (0.65 + 0.5 * k);
      lingua.position.set(Math.cos(a) * raio, 0, Math.sin(a) * raio);
      lingua.scale.set(Wd, H, Wd);
      // inclinada para fora (para sair em volta da panela)
      const incl = 0.62 + 0.12 * k + 0.1 * Math.sin(t * 3.1 + ph);
      lingua.rotation.set(Math.sin(a) * incl, 0, -Math.cos(a) * incl);
    });
    this.luz.intensity = 0;
  }
}

// ================================================================ gorro de Papai Noel (por cima do chapéu de chef)
/** Gorro no referencial do chapéu (toque) da cabeça: base em y ~0,46, raio 0,7; ponta caída para +x com pompom. */
export function gorro() {
  const g = grupo();
  const VERM = mat('#d7261e', { rugosidade: 0.75 });
  const BRANCO = mat('#ffffff', { rugosidade: 0.95 });
  const geo = new THREE.CylinderGeometry(0.06, 0.72, 1.0, 18, 8, true).translate(0, 0.5, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const u = y;   // 0 na base, 1 na ponta
    p.setX(i, p.getX(i) + 0.75 * u * u * u);
    p.setY(i, y * (1 - 0.45 * u * u));
  }
  geo.computeVertexNormals();
  g.add(malha(geo, mat('#d7261e', { rugosidade: 0.75, dupla: true }), [0, 0.5, 0]));
  g.add(malha(tremer(new THREE.TorusGeometry(0.7, 0.13, 7, 22), 0.03, 4), BRANCO, [0, 0.5, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.17, 1), 0.04, 6), BRANCO, [0.75 + 0.06, 0.5 + 0.55 + 0.02, 0]));
  void VERM;
  return g;
}

// ================================================================ pisca-pisca
/** Fio com lâmpadas coloridas que piscam em sequência. pontos = caminho do fio (mundo). set(t, k 0..1, festa 0..1) */
export class PiscaPisca {
  constructor(cena, pontos, n = 30) {
    const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)));
    this.g = grupo();
    this.g.add(malha(new THREE.TubeGeometry(curva, 80, 0.004, 4, false), mat('#1f4d2a', { rugosidade: 0.8 })));
    this.n = n;
    this.cores = ['#ff3b30', '#ffd23f', '#3fd35f', '#3f8cff', '#ff7ac8'].map((c) => new THREE.Color(c));
    this.lamp = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), n);
    this.halo = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }), n);
    this.halo.renderOrder = 3;
    this.pos = [];
    for (let i = 0; i < n; i++) {
      const p = curva.getPointAt((i + 0.5) / n);
      this.pos.push(p);
      poe(this.lamp, i, p.x, p.y - 0.018, p.z + 0.006, 0.014, 0.022, 0.014);
      this.lamp.setColorAt(i, this.cores[i % 5]);
      this.halo.setColorAt(i, this.cores[i % 5]);
    }
    this.lamp.instanceMatrix.needsUpdate = true;
    this.g.add(this.lamp, this.halo);
    cena.add(this.g);
  }
  set(t, k = 1, festa = 0) {
    for (let i = 0; i < this.n; i++) {
      const p = this.pos[i];
      const onda = 0.5 + 0.5 * Math.sin(t * (2.2 + 4 * festa) - i * (0.9 + festa));
      const b = (0.45 + 0.55 * onda) * k;
      this.lamp.setColorAt(i, C1.copy(this.cores[i % 5]).multiplyScalar(0.35 + 0.75 * b));
      this.halo.setColorAt(i, C1.copy(this.cores[i % 5]).multiplyScalar(b));
      const s = (0.03 + 0.03 * festa) * b;
      poe(this.halo, i, p.x, p.y - 0.018, p.z + 0.01, s);
    }
    this.lamp.instanceColor.needsUpdate = true; this.halo.instanceColor.needsUpdate = true; this.halo.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ selo da série (árvore desenhada + "4/20")
function arvore(x, cx, cy, h) {
  x.save(); x.translate(cx, cy);
  x.fillStyle = '#7a4a22'; x.fillRect(-h * 0.06, h * 0.36, h * 0.12, h * 0.14);
  const camadas = [[0.5, 0.36, 0.38], [0.28, 0.12, 0.3], [0.06, -0.12, 0.22]];
  for (const [base, topo, larg] of camadas) {
    x.fillStyle = '#1f9d47'; x.strokeStyle = '#0d5a26'; x.lineWidth = h * 0.025;
    x.beginPath(); x.moveTo(-larg * h, base * h - h * 0.12); x.lineTo(0, topo * h - h * 0.36); x.lineTo(larg * h, base * h - h * 0.12); x.closePath(); x.fill(); x.stroke();
  }
  const bolas = [[-0.16, 0.2, '#ff3b30'], [0.14, 0.12, '#3f8cff'], [-0.06, -0.02, '#ffd23f'], [0.1, 0.3, '#ff7ac8'], [-0.02, 0.18, '#ffffff']];
  for (const [bx, by, c] of bolas) { x.fillStyle = c; x.beginPath(); x.arc(bx * h, by * h, h * 0.04, 0, Math.PI * 2); x.fill(); }
  // estrela
  x.fillStyle = '#ffd23f'; x.strokeStyle = '#b8860b'; x.lineWidth = h * 0.015;
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = (i % 2 ? 0.045 : 0.1) * h; x.lineTo(Math.cos(a) * rr, -0.5 * h + Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.stroke();
  x.restore();
}
/** Selo: árvore + "4/20" grande e a faixa "TREND 20 RECEITAS ATÉ O NATAL". larg 0,6 x alt 0,26. */
export function selo(num = '4/20', faixa = 'TREND 20 RECEITAS ATÉ O NATAL') {
  const larg = 0.6, alt = 0.26;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 18, w - 22, h - 24, 40); x.fill();
    x.fillStyle = '#d7261e'; x.beginPath(); x.roundRect(8, 8, w - 22, h - 24, 40); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#ffffff'; x.stroke();
    const hTopo = (h - 24) * 0.64;
    arvore(x, w * 0.2, 8 + hTopo * 0.55, hTopo * 0.9);
    escreve(x, num, w * 0.6, 8 + hTopo * 0.55, hTopo * 0.78, '#ffffff', '#7a0f0a', 900, w * 0.56);
    x.fillStyle = '#0f6b33'; x.beginPath(); x.roundRect(40, 8 + hTopo, w - 86, (h - 24) - hTopo - 22, 22); x.fill();
    escreve(x, faixa, w / 2 - 7, 8 + hTopo + ((h - 24) - hTopo - 22) / 2 + 3, ((h - 24) - hTopo - 22) * 0.62, '#ffd23f', null, 900, w - 130);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

// ================================================================ mão aberta (palma para a frente) do gesto 🫸🫷
/** Mão espalmada (palma em +z, dedos para +y), na pele da Cozinheira; tamanho da mão de repouso (0,056). */
export function maoAberta(lado = 1) {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.082, 0.078, 0.03), PELE, [0, 0, 0]));
  g.add(malha(new THREE.SphereGeometry(0.041, 8, 6), PELE, [0, -0.02, 0], undefined, [1, 0.8, 0.45]));
  for (let i = 0; i < 4; i++) {
    const x = -0.03 + i * 0.02, L = [0.046, 0.054, 0.052, 0.042][i];
    g.add(malha(new THREE.CapsuleGeometry(0.0085, L, 2, 6), PELE, [x * 1.05, 0.04 + L / 2, 0], [0, 0, -(i - 1.5) * 0.09]));
  }
  g.add(malha(new THREE.CapsuleGeometry(0.009, 0.036, 2, 6), PELE, [-lado * 0.05, 0.002, 0.004], [0, 0, lado * 0.85]));
  return g;
}

// ================================================================ estrelinha do "toc" e brilho
export function estrela(cor = '#ffffff', pontas = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < pontas * 2; i++) {
    const a = (i / (pontas * 2)) * Math.PI * 2 + Math.PI / 2, r = i % 2 === 0 ? 1 : 0.38;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.renderOrder = 11; m.castShadow = false;
  return m;
}

// ================================================================ mão apontando (indicador para +x)
export function maoAponta() {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.IcosahedronGeometry(0.05, 1), PELE, [0, 0, 0], undefined, [1, 0.85, 0.9]));
  g.add(malha(new THREE.CapsuleGeometry(0.011, 0.06, 2, 6), PELE, [0.058, 0.012, 0], [0, 0, -Math.PI / 2]));
  g.add(malha(new THREE.CapsuleGeometry(0.011, 0.02, 2, 6), PELE, [0.01, 0.042, 0.012], [0.3, 0, -0.5]));
  return g;
}

// ================================================================ fios de goma (papa grudando)
const UP_F = new THREE.Vector3(0, 1, 0);
/** n fios (cilindros) entre dois pontos; set(i, A, B, raio). */
export class Fios {
  constructor(cena, n, cor = '#d9d0b6') {
    this.ms = [];
    for (let i = 0; i < n; i++) {
      const m = malha(new THREE.CylinderGeometry(1, 0.7, 1, 7, 1, true).translate(0, 0.5, 0), mat(cor, { rugosidade: 0.15, dupla: true }));
      m.castShadow = false; m.visible = false; cena.add(m); this.ms.push(m);
    }
  }
  set(i, A, B, r) {
    const m = this.ms[i];
    const a = new THREE.Vector3(...A), d = new THREE.Vector3(...B).sub(a);
    const L = d.length();
    m.visible = r > 1e-4 && L > 1e-4;
    if (!m.visible) return;
    m.position.copy(a); m.quaternion.setFromUnitVectors(UP_F, d.normalize()); m.scale.set(r, L, r);
  }
  esconder() { this.ms.forEach((m) => { m.visible = false; }); }
}

// ================================================================ placa da série e mão aberta: cópia do Ep. 72 (padrão da série)
function arvore72(x, cx, cy, h) {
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
      arvore72(x, h * 0.55, h * 0.52, h * 0.62);
      escreve(x, `${n}/20`, w * 0.62, h * 0.47, h * 0.56, '#ffffff', null, 900, w * 0.6);
    } else {
      arvore72(x, h * 0.42, h * 0.42, h * 0.5);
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
export function maoAberta72(lado = 1) {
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

// ================================================================ placa de texto (bloco do nome do prato), cópia do Ep. 75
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
