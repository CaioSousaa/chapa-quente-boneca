// Ep. 72 (Natal 02/20, rabanada): peças novas. Pão francês amanhecido que se corta em 4 fatias na diagonal (cortes de
// verdade: cada fatia é um pedaço do pão, com casca e miolo), a fatia deitada (crua, no leite, no ovo, frita dos dois
// lados, no açúcar com canela, ou encharcada de óleo, pálida e murcha), prato fundo com líquido ou montinho, xícara de
// medida, pegador (do Ep. 57), fogo em camadas (do Ep. 67), gorro de Papai Noel por cima do chapéu de chef, mão aberta
// (gesto de "tcharam"), pisca-pisca, a placa da série (árvore + 2/20), o corte do pão no óleo (animação do vapor) e a
// travessa do fecho. Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO, frac } from './efeitos.js';

const C1 = new THREE.Color(), C2 = new THREE.Color();
const Q1 = new THREE.Quaternion();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const CUBO = new THREE.BoxGeometry(1, 1, 1);

export const COR = {
  casca: '#dc9a48', cascaClara: '#f7dfa6', cascaEscura: '#b06a26',
  miolo: '#f4e4bf', mioloFresco: '#fbf1d8', leite: '#f7f3ea', molhado: '#e9dcc0', ovo: '#f6c335', ovoCru: '#fff3cf',
  frito: '#d4862c', fritoEscuro: '#9a5418', encharcado: '#cdb57a', oleo: '#f2c43a', canela: '#8a4a1f', acucarCanela: '#d6a878',
};

// ================================================================ pão francês (seção do pão por planos diagonais)
// Pão: eixo comprido em x, base em y = 0. Semieixos a (x), c (z), alto bt (em cima) e bb (embaixo, achatado).
const PAO = { a: 0.082, c: 0.037, bt: 0.042, bb: 0.013, th: 0.95 };
/** Seção do pão no plano vertical u·p = s (u = (cos th, 0, sin th)): elipse { w0, rw, R } ou null. */
function secao(s, P = PAO) {
  const { a, c, th } = P;
  const sn = Math.sin(th), cs = Math.cos(th);
  const A = (sn * sn) / (a * a) + (cs * cs) / (c * c);
  const B = 2 * s * sn * cs * (1 / (c * c) - 1 / (a * a));
  const C = s * s * ((cs * cs) / (a * a) + (sn * sn) / (c * c));
  const R2 = 1 - C + (B * B) / (4 * A);
  if (R2 <= 1e-6) return { w0: -B / (2 * A), rw: 0, R: 0 };
  const R = Math.sqrt(R2);
  return { w0: -B / (2 * A), rw: R / Math.sqrt(A), R };
}
export const SMAX = (() => { const { a, c, th } = PAO; return Math.sqrt(a * a * Math.cos(th) ** 2 + c * c * Math.sin(th) ** 2); })();
const U = [Math.cos(PAO.th), 0, Math.sin(PAO.th)], VV = [-Math.sin(PAO.th), 0, Math.cos(PAO.th)];
/** ponto do contorno da seção s no ângulo f (x, y, z locais do pão) */
function pontoPao(s, f, P = PAO) {
  const sc = secao(s, P);
  const w = sc.w0 + sc.rw * Math.cos(f);
  const sf = Math.sin(f);
  let y = P.bb + (sf > 0 ? P.bt : P.bb) * sc.R * sf;
  const x = s * U[0] + w * VV[0], z = s * U[2] + w * VV[2];
  // pestana: a crista mais alta no meio do pão (z perto de 0, em cima)
  if (sf > 0) y += 0.011 * Math.exp(-(((z - 0.004) / 0.008) ** 2)) * Math.sqrt(sc.R) * sf;
  return [x, Math.max(0, y), z];
}
function texMiolo(seed = 3, base = '#ffffff') {
  const r = rng(seed);
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(160,120,60,${0.12 + 0.22 * r()})`;
      x.beginPath(); x.ellipse(r() * w, r() * h, 1.5 + 4 * r(), 1 + 3 * r(), r() * 3, 0, 7); x.fill();
    }
  });
  return tex;
}
const TEX = {};
const texM = () => (TEX.m ??= texMiolo(3));
/** Pedaço do pão entre os planos s0 e s1 (com casca na lateral e miolo nos cortes). */
function geoPedaco(s0, s1, ns = 7, nf = 28) {
  const pos = [], cor = [], uv = [], idx = [];
  const e = SMAX * 0.995;
  const a0 = Math.max(-e, s0), a1 = Math.min(e, s1);
  const cC = new THREE.Color(COR.casca), cL = new THREE.Color(COR.cascaClara), cE = new THREE.Color(COR.cascaEscura);
  // parede (casca)
  for (let i = 0; i <= ns; i++) {
    const s = lerp(a0, a1, i / ns);
    for (let j = 0; j <= nf; j++) {
      const f = (j / nf) * Math.PI * 2;
      const p = pontoPao(s, f);
      pos.push(...p);
      const sf = Math.sin(f);
      const crista = Math.exp(-(((p[2] - 0.004) / 0.008) ** 2)) * Math.max(0, sf);
      C1.copy(cC).lerp(cE, clamp(-sf * 1.4)).lerp(cL, clamp(crista * 1.3));
      cor.push(C1.r, C1.g, C1.b);
      uv.push(j / nf, i / ns);
    }
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nf; j++) {
    const a = i * (nf + 1) + j, b = a + nf + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const nParede = idx.length;
  // tampas (miolo) nos cortes que não são ponta
  const tampa = (s, sinal) => {
    const sc = secao(s);
    if (sc.R < 0.05) return;
    const c0 = pos.length / 3;
    const cx = s * U[0] + sc.w0 * VV[0], cz = s * U[2] + sc.w0 * VV[2];
    pos.push(cx, PAO.bb, cz); cor.push(1, 1, 1); uv.push(0.5, 0.5);
    for (let j = 0; j <= nf; j++) {
      const f = (j / nf) * Math.PI * 2;
      const p = pontoPao(s, f);
      // o miolo fica um pouco para dentro da casca
      const k = 0.93;
      pos.push(cx + (p[0] - cx) * k, PAO.bb + (p[1] - PAO.bb) * k, cz + (p[2] - cz) * k);
      cor.push(1, 1, 1); uv.push(0.5 + 0.5 * Math.cos(f), 0.5 + 0.5 * Math.sin(f));
    }
    for (let j = 0; j < nf; j++) sinal > 0 ? idx.push(c0, c0 + 1 + j, c0 + 2 + j) : idx.push(c0, c0 + 2 + j, c0 + 1 + j);
    // borda da casca (anel fino entre o miolo e a casca)
  };
  if (s0 > -e) tampa(a0, -1);
  if (s1 < e) tampa(a1, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(0, nParede, 0);
  g.addGroup(nParede, idx.length - nParede, 1);
  g.computeVertexNormals();
  return g;
}
/**
 * Pão francês com 4 pedaços (fatias na diagonal). Os pedaços ficam colados até o corte; depois cada um se afasta um
 * pouco ao longo de u e inclina. set({ separa: [k0, k1, k2] (0..1 por corte) }). userData: U, V (direções do corte),
 * cortes (s de cada corte), ponta (local da ponta +x, onde a mão pega para o toc-toc).
 */
export class PaoFrances {
  constructor() {
    const g = (this.g = grupo());
    this.mCasca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, flatShading: true, side: THREE.DoubleSide });
    this.mMiolo = new THREE.MeshStandardMaterial({ color: COR.miolo, map: texM(), roughness: 0.95, side: THREE.DoubleSide });
    this.cortes = [-0.42 * SMAX, 0, 0.42 * SMAX];
    const lim = [-1, ...this.cortes, 1];
    this.pecas = [];
    for (let i = 0; i < 4; i++) {
      const geo = geoPedaco(lim[i], lim[i + 1]);
      const sm = (Math.max(-SMAX, lim[i]) + Math.min(SMAX, lim[i + 1])) / 2;
      const c = [sm * U[0], 0, sm * U[2]];
      geo.translate(-c[0], 0, -c[2]);
      const m = new THREE.Mesh(geo, [this.mCasca, this.mMiolo]);
      m.castShadow = true; m.receiveShadow = true;
      m.position.set(...c);
      g.add(m);
      this.pecas.push({ m, c });
    }
    this.U = U; this.V = VV;
    this.ponta = [PAO.a * 0.92, 0.02, 0];
  }
  /** separa: k de cada corte (0 colado, 1 separado e inclinado). */
  set({ separa = [0, 0, 0] } = {}) {
    // deslocamento acumulado: cada corte empurra os pedaços de cima (maior s) um pouco para +u
    let acc = 0;
    this.pecas.forEach((p, i) => {
      if (i > 0) acc += 0.006 * clamp(separa[i - 1]);
      const off = acc - 0.009 * (clamp(separa[0]) + clamp(separa[1]) + clamp(separa[2])) / 2;
      p.m.position.set(p.c[0] + U[0] * off, 0, p.c[2] + U[2] * off);
      // inclinação: os pedaços de ponta deitam um pouquinho para fora quando soltam
      const k = i === 0 ? clamp(separa[0]) : i === 3 ? clamp(separa[2]) : 0;
      const sinal = i === 0 ? -1 : 1;
      p.m.setRotationFromAxisAngle(new THREE.Vector3(VV[0], 0, VV[2]), sinal * 0.12 * k);
    });
  }
}

// ================================================================ fatia deitada (rabanada)
/** Contorno da fatia (a seção do meio do pão): em x a largura, em z o alto (cúpula para -z, base reta em +z). */
function contornoFatia(esc = 1) {
  const sc = secao(0);
  const rw = sc.rw * esc;
  const s = new THREE.Shape();
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * Math.PI * 2;
    const sf = Math.sin(f);
    const x = rw * Math.cos(f), y = (sf > 0 ? PAO.bt : PAO.bb * 1.6) * sf * esc + (PAO.bt - PAO.bb * 1.6) * -0.5 * esc;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return { s, rw, alto: (PAO.bt + PAO.bb * 1.6) * esc };
}
function texCrosta(seed, base = '#ffffff') {
  const r = rng(seed);
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, rr = 10 + 26 * r(); const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(150,75,15,${0.1 + 0.14 * r()})`); gr.addColorStop(1, 'rgba(150,75,15,0)'); x.fillStyle = gr; x.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); }
    for (let i = 0; i < 60; i++) { const cx = r() * w, cy = r() * h, rr = 6 + 16 * r(); const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, `rgba(255,225,160,${0.2 + 0.25 * r()})`); gr.addColorStop(1, 'rgba(255,225,160,0)'); x.fillStyle = gr; x.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
/**
 * Fatia deitada (base em y 0, face de cima em y = esp). Estados em aplicar({ leite, ovo, friA (baixo), friB (cima),
 * acucar, encharcado, fresco }) e forma em forma({ curva, pegaX, aperta }): curva > 0 faz a ponta oposta à pega cair
 * (fatia mole pendurada), aperta 0..1 achata perto da pega.
 */
export class Fatia {
  constructor({ esp = 0.024, esc = 0.86, fresco = false, seed = 1, cor = null, corCasca = null } = {}) {
    const { s, rw, alto } = contornoFatia(esc);
    this.rw = rw; this.alto = alto; this.esp = esp; this.fresco = fresco;
    this.cor0 = cor ?? (fresco ? COR.mioloFresco : COR.miolo); this.casca0 = corCasca ?? COR.casca;
    const g = (this.g = grupo());
    const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 24, steps: 1 });
    geo.rotateX(-Math.PI / 2); // a face do shape vira o topo (y = esp) e a base (y = 0)
    geo.translate(0, 0, 0);
    this.mMiolo = matDin(fresco ? COR.mioloFresco : COR.miolo, { rugosidade: 0.95, liso: true });
    this.mMiolo.map = texM();
    this.mCasca = matDin(COR.casca, { rugosidade: 0.6 });
    this.corpo = new THREE.Mesh(geo, [this.mMiolo, this.mCasca]);
    this.corpo.castShadow = true; this.corpo.receiveShadow = true;
    g.add(this.corpo);
    // peles de fritura (baixo e cima), com textura de crosta
    const pele = (cima) => {
      const gg = new THREE.ShapeGeometry(s, 24); gg.rotateX(-Math.PI / 2);
      gg.translate(0, cima ? esp + 0.0035 : -0.0035, 0);
      if (!cima) { gg.index && gg.setIndex(Array.from(gg.index.array).reverse()); }
      gg.computeVertexNormals();
      return gg;
    };
    const mk = (sd) => { const m = new THREE.MeshStandardMaterial({ color: COR.frito, map: texCrosta(sd), roughness: 0.45, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); m.map.repeat.set(1 / (2 * rw), 1 / (2 * rw)); m.map.offset.set(0.5, 0.5); return m; };
    this.mA = mk(seed * 7 + 1); this.mB = mk(seed * 7 + 4);
    this.peleA = new THREE.Mesh(pele(false), this.mA); this.peleB = new THREE.Mesh(pele(true), this.mB);
    this.peleA.renderOrder = 2; this.peleB.renderOrder = 2;
    g.add(this.peleA, this.peleB);
    // açúcar com canela (grãozinhos) em cima e nas bordas, com brilhos
    const r = rng(seed * 13 + 5);
    this.nA = 150;
    this.grao = instanciado(CUBO, mat('#ffffff', { rugosidade: 0.25 }), this.nA);
    const cores = ['#fffaf0', '#fff4e0', '#8a4a1f', '#fffdf6', '#a65a26'];
    for (let i = 0; i < this.nA; i++) this.grao.setColorAt(i, C1.set(cores[i % cores.length]));
    this.pa = Array.from({ length: this.nA }, (_, i) => {
      const f = r() * Math.PI * 2, rr = i < 100 ? Math.sqrt(r()) * 0.92 : 0.98 + 0.03 * r();
      const sf = Math.sin(f);
      const x = rw * rr * Math.cos(f), z = ((sf > 0 ? PAO.bt : PAO.bb * 1.6) * sf * esc + (PAO.bt - PAO.bb * 1.6) * -0.5 * esc) * rr;
      return { x, z: -z, y: i < 100 ? esp + 0.004 : esp * r(), q: qEuler(r() * 3, r() * 3, r() * 3, 'XYZ', new THREE.Quaternion()), s: 0.0022 + 0.0016 * r() };
    });
    g.add(this.grao);
    this.nBr = 10;
    this.brilho = instanciado(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), this.nBr);
    this.brilho.renderOrder = 8;
    g.add(this.brilho);
    // pontos-chave locais
    this.borda = [rw * 0.92, esp * 0.5, 0];          // onde a mão/pegador pega (+x)
    this.base = { pos: geo.attributes.position.array.slice(), A: this.peleA.geometry.attributes.position.array.slice(), B: this.peleB.geometry.attributes.position.array.slice(), gr: this.pa.map((p) => [p.x, p.y, p.z]) };
    this.chaveForma = '';
    this.estado = {};
    this.aplicar({});
  }
  aplicar(e = {}) {
    this.estado = e;
    const leite = clamp(e.leite ?? 0), ovo = clamp(e.ovo ?? 0), ench = clamp(e.encharcado ?? 0);
    const fA = clamp(e.friA ?? 0), fB = clamp(e.friB ?? 0);
    this.mMiolo.color.set(this.cor0).lerp(C1.set(e.corMolhado ?? COR.molhado), leite).lerp(C1.set(COR.ovo), ovo * 0.85).lerp(C1.set(COR.encharcado), ench);
    this.mMiolo.roughness = lerp(0.95, 0.35, Math.max(leite * 0.4, ovo * 0.8, ench));
    this.mMiolo.emissive.set(ench > 0 ? '#3a2a00' : '#000000'); this.mMiolo.emissiveIntensity = 0.35 * ench;
    this.mCasca.color.set(this.casca0).lerp(C1.set(COR.ovo), ovo * 0.5).lerp(C1.set('#c9a24e'), ench * 0.6);
    this.mCasca.roughness = lerp(0.6, 0.25, Math.max(ovo, ench));
    const corF = (k) => C1.set(COR.ovo).lerp(C2.set(COR.frito), clamp(k * 1.3)).lerp(C2.set(COR.fritoEscuro), clamp((k - 0.75) * 2));
    for (const [m, k] of [[this.mA, fA], [this.mB, fB]]) {
      m.visible = k > 0.02 || ench > 0.02;
      m.opacity = Math.max(clamp(k * 1.5), ench * 0.75);
      m.color.copy(ench > 0.02 && k < 0.02 ? C1.set('#b89a52') : corF(k));
      m.roughness = ench > 0.02 ? 0.06 : lerp(0.5, 0.35, k);
      m.metalness = ench > 0.02 && k < 0.02 ? 0.25 : 0;
    }
    const ac = clamp(e.acucar ?? 0);
    const n = Math.round(this.nA * ac);
    for (let i = 0; i < this.nA; i++) {
      if (i >= n) { this.grao.setMatrixAt(i, ZERO); continue; }
      const p = this.pa[i], b = this.base.gr[i];
      poe(this.grao, i, b[0], b[1] + this.dy(b[0]), b[2], p.s, p.s, p.s, p.q);
    }
    this.grao.instanceMatrix.needsUpdate = true;
    this.brilhoK = ac;
  }
  /** deslocamento vertical da forma atual em x (curva) */
  dy(x) {
    const c = this.forma0 ?? { curva: 0, pegaX: this.rw };
    const d = Math.max(0, c.pegaX - x);
    return -c.curva * d * d;
  }
  /** curva: queda da ponta (1/m); pegaX: x da pega; aperta 0..1: achata perto da pega. */
  forma({ curva = 0, pegaX = null, aperta = 0 } = {}) {
    const px = pegaX ?? this.rw * 0.92;
    const chave = `${curva.toFixed(3)},${px.toFixed(4)},${aperta.toFixed(3)}`;
    if (chave === this.chaveForma) return;
    this.chaveForma = chave;
    this.forma0 = { curva, pegaX: px };
    const ap = (x, y) => {
      const perto = clamp(1 - Math.abs(x - px) / (this.rw * 0.7));
      return y * (1 - 0.55 * aperta * perto) + this.esp * 0.275 * aperta * perto;
    };
    const def = (src, attr) => {
      const arr = attr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = src[i];
        const d = Math.max(0, px - x);
        arr[i] = x; arr[i + 1] = ap(x, src[i + 1]) - curva * d * d; arr[i + 2] = src[i + 2];
      }
      attr.needsUpdate = true;
    };
    def(this.base.pos, this.corpo.geometry.attributes.position); this.corpo.geometry.computeVertexNormals();
    def(this.base.A, this.peleA.geometry.attributes.position);
    def(this.base.B, this.peleB.geometry.attributes.position);
    this.aplicar(this.estado);
  }
  /** brilhos do açúcar (piscam) */
  brilhar(t) {
    const k = this.brilhoK ?? 0;
    for (let i = 0; i < this.nBr; i++) {
      if (k < 0.3) { this.brilho.setMatrixAt(i, ZERO); continue; }
      const p = this.base.gr[(i * 37) % 100];
      const f = Math.max(0, Math.sin(t * 5 + i * 2.1));
      const s = 0.004 * f * f * k;
      poe(this.brilho, i, p[0], p[1] + 0.002 + this.dy(p[0]), p[2], s, s * 1.8, s, qEuler(0, t + i, 0, 'XYZ', Q1));
    }
    this.brilho.instanceMatrix.needsUpdate = true;
  }
}

/** Fatia fresca que desmancha: duas metades (corte em x = 0) que se separam. set({ parte 0..1 }). */
export class FatiaQuebra {
  constructor(cena) {
    // a = metade da pega (x > 0), b = metade de longe (x < 0), que rasga e cai; recorte por planos (renderer.localClippingEnabled)
    const o = { fresco: true, esp: 0.03, cor: '#fffaf0', corCasca: '#eab26a' };
    this.a = new Fatia({ ...o, seed: 21 });
    this.b = new Fatia({ ...o, seed: 22 });
    this.pl = [new THREE.Plane(), new THREE.Plane()];
    const recorta = (f, p) => { for (const m of [f.mMiolo, f.mCasca, f.mA, f.mB]) m.clippingPlanes = [p]; };
    recorta(this.a, this.pl[0]); recorta(this.b, this.pl[1]);
    // borda rasgada (miolo) que tampa o oco de cada metade
    this.mR = [matDin(COR.mioloFresco, { rugosidade: 0.95 }), matDin(COR.mioloFresco, { rugosidade: 0.95 })];
    const rasgo = (f, s, mr) => {
      const geo = deformar(new THREE.BoxGeometry(0.005, f.esp * 0.92, f.alto * 0.94, 1, 2, 6), (x, y, z) => [x + 0.0025 * Math.sin(z * 260 + y * 90), y, z]);
      const m = malha(geo, mr, [s * 0.0028, f.esp * 0.5, 0]);
      m.castShadow = false;
      f.g.add(m);
    };
    rasgo(this.a, 1, this.mR[0]); rasgo(this.b, -1, this.mR[1]);
    cena.add(this.a.g, this.b.g);
    this.n = new THREE.Vector3(); this.p = new THREE.Vector3();
  }
  aplicar(e) { this.a.aplicar(e); this.b.aplicar(e); this.mR[0].color.copy(this.a.mMiolo.color); this.mR[1].color.copy(this.b.mMiolo.color); }
  /** chame depois de posicionar as metades */
  recortar() {
    for (const [f, s, pl] of [[this.a, 1, this.pl[0]], [this.b, -1, this.pl[1]]]) {
      f.g.updateMatrixWorld(true);
      this.n.set(s, 0, 0).transformDirection(f.g.matrixWorld);
      this.p.setFromMatrixPosition(f.g.matrixWorld);
      pl.setFromNormalAndCoplanarPoint(this.n, this.p);
    }
  }
  set visible(v) { this.a.g.visible = v; this.b.g.visible = v; }
}

// ================================================================ prato fundo com líquido ou montinho
/** Prato fundo de raio r (boca em y ~0.045): liquido(k, cor, opac) e monte (açúcar) com cor. */
export class PratoFundo {
  constructor(r = 0.09, cor = '#1f8a4c') {
    this.r = r;
    const g = (this.g = grupo());
    const perfil = [[0, 0], [0.5, 0], [0.56, 0.004], [0.62, 0.008], [0.8, 0.03], [1, 0.042], [0.97, 0.046], [0.77, 0.034], [0.6, 0.012], [0, 0.011]].map(([a, b]) => new THREE.Vector2(a * r, b * (r / 0.09)));
    g.add(malha(new THREE.LatheGeometry(perfil, 32), mat(cor, { rugosidade: 0.25, dupla: true })));
    g.add(malha(new THREE.TorusGeometry(r * 0.985, 0.0032, 4, 40), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.044 * (r / 0.09), 0], [Math.PI / 2, 0, 0]));
    this.mLiq = matDin('#ffffff', { rugosidade: 0.12, liso: true, opacidade: 0.96 });
    this.liq = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mLiq);
    this.liq.castShadow = false; this.liq.renderOrder = 3;
    g.add(this.liq);
    this.mMonte = matDin('#ffffff', { rugosidade: 0.9, liso: true });
    this.monte = malha(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.mMonte);
    this.monte.castShadow = false;
    g.add(this.monte);
    this.liquido(0); this.setMonte(0);
  }
  /** raio interno na altura y */
  raioEm(y) { const k = this.r / 0.09; return this.r * (0.6 + 0.17 * clamp((y - 0.012 * k) / (0.022 * k))); }
  liquido(k, cor = '#ffffff', opac = 0.96) {
    k = clamp(k);
    this.liq.visible = k > 0.01;
    const y = (0.012 + 0.018 * k) * (this.r / 0.09);
    const rr = this.raioEm(y);
    this.liq.position.y = y; this.liq.scale.set(rr, 1, rr);
    this.mLiq.color.set(cor); this.mLiq.opacity = opac;
    this.nivel = y;
  }
  setMonte(k, cor = '#ffffff', larg = 0.55) {
    k = clamp(k);
    this.monte.visible = k > 0.01;
    const rr = this.r * larg * Math.sqrt(k);
    this.monte.position.y = 0.011 * (this.r / 0.09); this.monte.scale.set(rr, 0.02 * k + 0.004, rr);
    this.mMonte.color.set(cor);
    this.topoMonte = this.monte.position.y + this.monte.scale.y;
  }
}

/** Xícara de medida (alça em +x, bico em -x); conteudo(k, cor). userData: pega, bico. */
export function xicaraMedida(r = 0.04, alt = 0.07) {
  const M = mat('#ffffff', { rugosidade: 0.3, dupla: true });
  const g = grupo([malha(new THREE.CylinderGeometry(r, r * 0.84, alt, 18, 1, true), M, [0, alt / 2, 0])]);
  g.add(malha(new THREE.CircleGeometry(r * 0.84, 18).rotateX(-Math.PI / 2), M, [0, 0.001, 0]));
  g.add(malha(new THREE.TorusGeometry(r * 0.52, 0.006, 6, 12, Math.PI), M, [r + 0.004, alt * 0.55, 0], [0, 0, -Math.PI / 2]));
  g.add(malha(new THREE.TorusGeometry(r * 1.01, 0.0025, 4, 24), mat('#d7261e'), [0, alt * 0.72, 0], [Math.PI / 2, 0, 0]));
  const mC = matDin('#ffffff', { rugosidade: 0.2 });
  const cont = malha(new THREE.CylinderGeometry(r * 0.97, r * 0.84, 1, 18), mC, [0, 0, 0]);
  cont.castShadow = false;
  g.add(cont);
  g.userData = {
    pega: [r + 0.03, alt * 0.55, 0], bico: [-r, alt, 0],
    conteudo(k, cor) { k = clamp(k); cont.visible = k > 0.02; const h = alt * 0.85 * k; cont.scale.set(1, Math.max(0.001, h), 1); cont.position.y = h / 2 + 0.001; mC.color.set(cor); },
  };
  g.userData.conteudo(0, '#fff');
  return g;
}

// ================================================================ pegador (do Ep. 57)
/** Pegador: pontas na origem, apontando para -y; cabo para cima. abre(k 0..1). pega em [0, 0.19, 0]. */
export function pinca() {
  const g = grupo();
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
  g.userData.bracos = [-1, 1].map((s) => { const b = grupo([malha(new THREE.BoxGeometry(0.008, 0.2, 0.006), M, [0, 0.1, 0]), malha(new THREE.BoxGeometry(0.016, 0.024, 0.008), mat('#d7261e'), [0, 0.01, 0])], [s * 0.004, 0, 0]); g.add(b); return { b, s }; });
  g.add(malha(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 8), mat('#1d1e22'), [0, 0.2, 0], [0, 0, Math.PI / 2]));
  g.userData.abre = (k) => g.userData.bracos.forEach(({ b, s }) => { b.rotation.z = -s * 0.16 * clamp(k); });
  g.userData.pega = [0, 0.185, 0];
  return g;
}

// ================================================================ fogo em camadas (do Ep. 67)
const PERFIL_CHAMA = [[0, 0], [0.42, 0.06], [0.55, 0.2], [0.5, 0.42], [0.34, 0.66], [0.16, 0.86], [0.0, 1.0]].map(([r, y]) => new THREE.Vector2(r, y));
const GEO_CHAMA = new THREE.LatheGeometry(PERFIL_CHAMA, 14);
/**
 * Fogo na panela: línguas de chama em três camadas (vermelho por fora, laranja, miolo amarelo) que tremulam e balançam,
 * algumas línguas altas atrás, faíscas e luz laranja. set(t, centro, raio, k), k 0..1 (0 esconde tudo).
 */
export class Fogo {
  constructor(cena, n = 14) {
    this.g = grupo();
    const camadas = [['#ff2a10', 0.62, 1.0], ['#ff7a12', 0.78, 0.72], ['#ffd23a', 0.92, 0.45]];
    this.mats = camadas.map(([cor, op]) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }));
    const r = rng(33);
    this.l = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.2, alto = i % 4 === 1;
      const tongue = grupo();
      camadas.forEach(([, , esc], c) => { const m = malha(GEO_CHAMA, this.mats[c]); m.scale.setScalar(esc); m.position.z = 0.002 * c; m.renderOrder = 7 + c; m.castShadow = false; tongue.add(m); });
      this.g.add(tongue);
      this.l.push({ tongue, a, h: alto ? 0.34 + 0.12 * r() : 0.15 + 0.1 * r(), w: alto ? 0.065 : 0.045 + 0.02 * r(), f: 7 + 6 * r(), ph: r() * 6.28, atras: alto });
    }
    this.nF = 26;
    this.fa = instanciado(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffdc6a', toneMapped: false }), this.nF);
    this.fa.renderOrder = 10;
    this.g.add(this.fa);
    this.pf = Array.from({ length: this.nF }, () => ({ a: r() * 6.28, v: 0.25 + 0.3 * r(), fase: r(), dx: (r() - 0.5) * 0.25 }));
    this.luz = new THREE.PointLight('#ff8a3a', 0, 2.6, 2);
    this.g.add(this.luz);
    cena.add(this.g);
  }
  /** esc: tamanho geral; teto: altura máxima relativa (a tampa achata as chamas) */
  set(t, centro, raio, k, o = {}) {
    this.g.visible = k > 0.01;
    if (!this.g.visible) { this.luz.intensity = 0; return; }
    const esc = o.esc ?? 1, teto = o.teto ?? 9;
    this.g.position.set(...centro);
    this.l.forEach(({ tongue, a, h, w, f, ph, atras }, i) => {
      const fl = 1 + 0.22 * Math.sin(t * f + ph) + 0.12 * Math.sin(t * f * 2.3 + ph * 1.7) + 0.08 * Math.sin(t * 23 + i);
      const frente = Math.max(0, Math.sin(a));
      const H = Math.min(teto, h * k * fl * (1 - 0.6 * frente) * esc), Wd = w * Math.min(1, k * 1.4) * Math.min(1, teto / 0.06) * (1 + 0.1 * Math.sin(t * f * 1.4 + ph)) * esc;
      const rr = raio * (atras ? 0.55 : 0.85);
      tongue.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr - (atras ? 0.02 : 0));
      tongue.scale.set(Wd, Math.max(1e-4, H), Wd);
      tongue.rotation.set(0.18 * Math.sin(t * 3.1 + ph), 0, 0.22 * Math.sin(t * 2.7 + ph) - Math.cos(a) * 0.25);
    });
    for (let i = 0; i < this.nF; i++) {
      const p = this.pf[i];
      const u = (t * p.v + p.fase) % 1;
      if (k < 0.3 || teto < 0.1) { this.fa.setMatrixAt(i, ZERO); continue; }
      const rr = raio * (0.6 + 0.5 * u);
      poe(this.fa, i, Math.cos(p.a) * rr + p.dx * u * esc, (0.05 + 0.55 * u * k) * esc, Math.sin(p.a) * rr * 0.6, 0.0045 * (1 - u) * k * esc);
    }
    this.fa.instanceMatrix.needsUpdate = true;
    this.luz.position.set(0, 0.45 * esc, 0.1);
    this.luz.intensity = 0.55 * k * (0.85 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 29));
  }
}

// ================================================================ gorro de Papai Noel (por cima do chapéu de chef)
/**
 * Gorro em coordenadas da cabeça (cab.g): fica por cima do chapéu de chef (o toque continua inteiro por baixo):
 * barra branca em volta da parte de cima do chapéu, cone vermelho que cai para +x (direita da tela) e pompom.
 */
export function gorro() {
  const g = grupo([], [0, 0.42, -0.04], [-0.12, 0, 0]);
  const VERM = mat('#d81f26', { rugosidade: 0.75 });
  const BRANCO = mat('#fbfbf8', { rugosidade: 1 });
  const H = 0.95;
  const cone = deformar(new THREE.CylinderGeometry(0.03, 0.47, H, 16, 10), (x, y, z) => {
    const u = clamp((y + H / 2) / H);
    return [x + 0.55 * u * u * u, y - 0.25 * u * u * u, z];
  });
  g.add(malha(tremer(cone, 0.012, 5), VERM, [0, 0.78 + H / 2, 0]));
  g.add(malha(tremer(new THREE.TorusGeometry(0.47, 0.11, 7, 20), 0.02, 9), BRANCO, [0, 0.8, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.13, 1), 0.03, 4), BRANCO, [0.58, 0.78 + H - 0.24, 0]));
  return g;
}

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

// ================================================================ pisca-pisca (parede da cozinha e janela)
/**
 * Fio com lâmpadas coloridas ao longo de uma polilinha (em festões). set(t, brilho 0..1, rapido 0..1): as cores
 * acendem em sequência.
 */
export class PiscaPisca {
  constructor(cena, pontos, { n = 40, festao = 0.06, z = 0 } = {}) {
    const pts = [];
    for (let i = 0; i < pontos.length - 1; i++) {
      const [a, b] = [pontos[i], pontos[i + 1]];
      const m = 14;
      for (let k = 0; k <= m; k++) {
        const u = k / m;
        pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - festao * Math.sin(Math.PI * u), lerp(a[2], b[2], u) + z));
      }
    }
    this.curva = new THREE.CatmullRomCurve3(pts);
    const fio = new THREE.Mesh(new THREE.TubeGeometry(this.curva, 200, 0.006, 4), mat('#1f4d2b', { rugosidade: 0.8 }));
    fio.castShadow = false;
    this.n = n;
    this.cores = ['#ff3030', '#ffd23f', '#2fd35a', '#3f8cff', '#ff7ac8', '#ff9f1c'];
    this.m = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), n);
    this.halo = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.28, depthWrite: false }), n);
    this.halo.renderOrder = 4;
    this.g = grupo([fio, this.m, this.halo]);
    cena.add(this.g);
    this.p = Array.from({ length: n }, (_, i) => this.curva.getPointAt((i + 0.5) / n));
  }
  set(t, brilho = 0.6, rapido = 0) {
    for (let i = 0; i < this.n; i++) {
      const c = this.cores[i % this.cores.length];
      const fase = Math.floor(t * (1.2 + 3 * rapido)) % 3;
      const on = (i % 3) === fase ? 1 : 0.55;
      const b = brilho * on;
      C1.set(c).multiplyScalar(0.35 + 0.65 * b);
      this.m.setColorAt(i, C1); this.halo.setColorAt(i, C1);
      const p = this.p[i];
      poe(this.m, i, p.x, p.y - 0.018, p.z + 0.012, 0.016, 0.024, 0.016);
      poe(this.halo, i, p.x, p.y - 0.018, p.z + 0.012, 0.03 * (0.4 + b), 0.04 * (0.4 + b), 0.03 * (0.4 + b));
    }
    this.m.instanceMatrix.needsUpdate = true; this.halo.instanceMatrix.needsUpdate = true;
    this.m.instanceColor.needsUpdate = true; this.halo.instanceColor.needsUpdate = true;
  }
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

// ================================================================ seta 3D (vapor e óleo)
const GEO_HASTE = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0);
const GEO_PONTA = new THREE.ConeGeometry(1, 1, 10).translate(0, 0.5, 0);
/** Setas instanciadas: cada uma com base, direção e comprimento. */
export class Setas {
  constructor(cena, n, cor, o = {}) {
    this.n = n;
    const m = new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: o.opacidade ?? 1, depthWrite: false });
    this.h = instanciado(GEO_HASTE, m, n); this.p = instanciado(GEO_PONTA, m, n);
    this.h.renderOrder = this.p.renderOrder = o.ordem ?? 9;
    const contorno = new THREE.MeshBasicMaterial({ color: o.contorno ?? '#1b1b1b', toneMapped: false, side: THREE.BackSide });
    this.hc = instanciado(GEO_HASTE, contorno, n); this.pc = instanciado(GEO_PONTA, contorno, n);
    this.hc.renderOrder = this.pc.renderOrder = (o.ordem ?? 9) - 1;
    cena.add(this.h, this.p, this.hc, this.pc);
    this.up = new THREE.Vector3(0, 1, 0); this.d = new THREE.Vector3(); this.q = new THREE.Quaternion();
  }
  /** lista: [{ de:[x,y,z], dir:[x,y,z], comp, larg }] */
  set(lista) {
    for (let i = 0; i < this.n; i++) {
      const s = lista[i];
      if (!s || s.comp < 0.003) { for (const m of [this.h, this.p, this.hc, this.pc]) m.setMatrixAt(i, ZERO); continue; }
      this.d.set(...s.dir).normalize();
      this.q.setFromUnitVectors(this.up, this.d);
      const lw = s.larg ?? 0.012, ph = Math.min(s.comp * 0.45, lw * 3.2), hh = s.comp - ph;
      const [x, y, z] = s.de;
      poe(this.h, i, x, y, z, lw, Math.max(1e-4, hh), lw, this.q);
      poe(this.hc, i, x, y, z, lw * 1.45, Math.max(1e-4, hh), lw * 1.45, this.q);
      poe(this.p, i, x + this.d.x * hh, y + this.d.y * hh, z + this.d.z * hh, lw * 2.4, ph, lw * 2.4, this.q);
      poe(this.pc, i, x + this.d.x * (hh - lw * 0.4), y + this.d.y * (hh - lw * 0.4), z + this.d.z * (hh - lw * 0.4), lw * 3.1, ph + lw * 1.1, lw * 3.1, this.q);
    }
    for (const m of [this.h, this.p, this.hc, this.pc]) m.instanceMatrix.needsUpdate = true;
  }
}

/** Corte da fatia (animação): miolo com furinhos, casca nas bordas; encharca(k) sobe o amarelo do óleo de baixo. */
export function corteFatia(L = 0.62, A = 0.22) {
  const g = grupo();
  const r = rng(72);
  const { tex } = canvasTex(512, Math.round(512 * A / L), (x, w, h) => {
    x.fillStyle = COR.miolo; x.beginPath(); x.roundRect(0, 0, w, h, h * 0.25); x.fill();
    for (let i = 0; i < 70; i++) {
      x.fillStyle = `rgba(150,105,50,${0.3 + 0.3 * r()})`;
      x.beginPath(); x.ellipse(w * (0.06 + 0.88 * r()), h * (0.15 + 0.7 * r()), 4 + 12 * r(), 3 + 8 * r(), r() * 3, 0, 7); x.fill();
    }
    x.lineWidth = h * 0.08; x.strokeStyle = COR.casca; x.beginPath(); x.roundRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08, h * 0.22); x.stroke();
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(L, A), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.016;
  g.add(face);
  g.add(malha(new THREE.BoxGeometry(L * 0.99, A * 0.99, 0.03), mat(COR.casca, { rugosidade: 0.6 })));
  const mOleo = new THREE.MeshBasicMaterial({ color: '#f2b51a', toneMapped: false, transparent: true, opacity: 0.72, depthWrite: false });
  const ench = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.94, 1).translate(0, 0.5, 0), mOleo);
  ench.position.set(0, -A * 0.47, 0.018); ench.renderOrder = 5;
  g.add(ench);
  g.userData.encharca = (k) => { k = clamp(k); ench.visible = k > 0.01; ench.scale.y = Math.max(1e-3, A * 0.94 * k); };
  g.userData.encharca(0);
  g.userData.L = L; g.userData.A = A;
  return g;
}

// ================================================================ travessa do fecho (rabanadas no açúcar)
/** Travessa oval vermelha (borda branca), boca em y ~0.02. */
export function travessa(L = 0.36, P = 0.24) {
  const g = grupo();
  const perfil = [[0, 0], [0.4, 0], [0.47, 0.012], [0.5, 0.03], [0.485, 0.032], [0.44, 0.014], [0, 0.01]].map(([a, b]) => new THREE.Vector2(a, b));
  const geo = new THREE.LatheGeometry(perfil, 40); geo.scale(L * 2 / 1.0 / 2, 1, P * 2 / 1.0 / 2);
  g.add(malha(geo, mat('#ffffff', { rugosidade: 0.3, dupla: true })));
  g.add(malha(new THREE.TorusGeometry(0.485, 0.008, 4, 40), mat('#d7261e'), [0, 0.031, 0], [Math.PI / 2, 0, 0], [L, P, 1]));
  return g;
}

/** Pau de canela (enfeite). */
export function pauCanela() {
  return malha(new THREE.CylinderGeometry(0.007, 0.007, 0.08, 7), mat('#7a3d15', { rugosidade: 0.8 }), [0, 0.007, 0], [0, 0, Math.PI / 2]);
}

/** Cubinho de pão (teste do óleo): cor(k) vai do miolo ao dourado. */
export function cubinho() {
  const m = malha(tremer(new THREE.BoxGeometry(0.016, 0.016, 0.016, 2, 2, 2), 0.0015, 4), matDin(COR.miolo, { rugosidade: 0.8 }));
  m.userData.cor = (k) => m.material.color.set(COR.miolo).lerp(C1.set('#d98a2e'), clamp(k)).lerp(C2.set('#a35a18'), clamp((k - 0.8) * 3));
  return m;
}

/** Gotas de óleo pingando (loop enquanto vis > 0), com câmera lenta. */
export class Pingos {
  constructor(cena, n = 6, cor = COR.oleo) {
    this.n = n;
    this.m = instanciado(new THREE.SphereGeometry(1, 10, 8), mat(cor, { rugosidade: 0.05, emissivo: '#5a3a00', brilho: 0.3 }), n);
    this.m.castShadow = false;
    cena.add(this.m);
  }
  /** de: ponto (ou função i -> ponto), ate: y do chão; per: período; vis 0..1 */
  set(t, de, yChao, vis, o = {}) {
    const per = o.per ?? 0.9, g = o.g ?? 2.2, tam = o.tam ?? 0.006;
    for (let i = 0; i < this.n; i++) {
      if (vis < 0.02) { this.m.setMatrixAt(i, ZERO); continue; }
      const A = typeof de === 'function' ? de(i) : de;
      const u = frac(t / per + i / this.n);
      const cresce = 0.35;   // a gota cresce pendurada e depois cai
      let y = A[1], s = tam * vis;
      if (u < cresce) { s *= 0.4 + 0.6 * (u / cresce); y -= s * 0.6; }
      else { const dt = (u - cresce) * per; y = A[1] - s * 0.6 - 0.5 * g * dt * dt; if (y < yChao) { this.m.setMatrixAt(i, ZERO); continue; } }
      const estica = u < cresce ? 1.2 : 1.5;
      poe(this.m, i, A[0], y, A[2], s, s * estica, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
