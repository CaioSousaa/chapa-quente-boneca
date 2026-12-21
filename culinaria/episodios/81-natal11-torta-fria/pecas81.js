// Ep. 81 (torta fria, receita 6/20): peças do prato. Comida realista (liso, segmentos, brilho), cozinha low-poly.
// - Torta: bloco retangular em camadas (pão de forma sem casca com miolo poroso, maionese fininha, recheio rosado de frango
//   desfiado com molho de tomate e requeijão), cobertura branca brilhante de maionese com ondas de espátula, batata palha
//   dourada e azeitonas verdes. Estados: montagem camada por camada (prog[]), cobertura, palha, azeitonas e a versão que
//   DESABA (camadas escorregando, pão encharcado, recheio vazando, maionese escorrendo e poça no prato).
// - Forma de bolo inglês (inox) com heightfield para o filme plástico (Lencol), fatias de pão, travessa retangular,
//   panela de pressão simples (tampa com válvula), frigideira com o refogado, jarra de caldo, tigelinhas de picado,
//   caixinha de molho de tomate, copo de requeijão, azeitona, prato de sobremesa.
import { THREE, mat, malha, grupo, deformar, tremer, rng } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const C1 = new THREE.Color(), C2 = new THREE.Color();
const Q1 = new THREE.Quaternion();

// ================================================================ texturas
function texPao() {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#f4e6c6'; x.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 900; i++) {
      const px = r() * w, py = r() * h, s = 0.6 + r() * 2.6;
      x.fillStyle = r() < 0.55 ? `rgba(196,160,104,${0.25 + 0.3 * r()})` : `rgba(255,250,236,${0.5 * r()})`;
      x.beginPath(); x.ellipse(px, py, s * (1 + r()), s, r() * 3, 0, 6.3); x.fill();
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
function texRecheio() {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#d98a62'; x.fillRect(0, 0, w, h);
    const r = rng(7);
    x.lineCap = 'round';
    for (let i = 0; i < 700; i++) {
      const px = r() * w, py = r() * h, L = 6 + r() * 16, a = r() * 6.3;
      const k = r();
      x.strokeStyle = k < 0.45 ? '#f6d3b4' : k < 0.75 ? '#b9552f' : '#eab08a';
      x.lineWidth = 1.5 + r() * 3;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.6) * L * 0.6, py + Math.sin(a + 0.6) * L * 0.6, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
    }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,246,232,${0.6 + 0.4 * r()})`; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 3.5, 0, 6.3); x.fill(); }   // requeijão
    for (let i = 0; i < 40; i++) { x.fillStyle = '#b8401f'; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2, 0, 6.3); x.fill(); }                             // molho
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const TEX = {};
const tex = (k) => (TEX[k] ??= k === 'pao' ? texPao() : texRecheio());

/** UV por projeção de caixa em metros (textura com a mesma escala em todas as faces). */
function uvCaixa(geo, tile = 0.06) {
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) uv.setXY(i, x / tile, z / tile);
    else if (az >= ax) uv.setXY(i, x / tile, y / tile);
    else uv.setXY(i, z / tile, y / tile);
  }
  uv.needsUpdate = true;
  return geo;
}

// ================================================================ materiais
export const matMaionese = (cor = '#fbf4de') => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.24, clearcoat: 0.65, clearcoatRoughness: 0.18 });
const matPao = () => { const t = tex('pao').clone(); t.repeat.set(1, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: '#ffffff', roughness: 0.88 }); };
const matRech = () => { const t = tex('rech').clone(); t.repeat.set(1, 1); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, color: '#ffffff', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }); };

// ================================================================ torta
export const TF = { L: 0.25, P: 0.12 };
const SEQ = ['pao', 'maio', 'rech', 'pao', 'maio', 'rech', 'pao', 'maio', 'rech', 'pao'];
const ESP = { pao: 0.013, maio: 0.003, rech: 0.0155 };
export const TF_H = SEQ.reduce((s, k) => s + ESP[k], 0);

export class Torta {
  /** L: comprimento (uma fatia é uma Torta curta). */
  constructor(L = TF.L, o = {}) {
    this.L = L; this.P = o.P ?? TF.P;
    const g = (this.g = grupo());
    this.mPao = matPao(); this.mRech = matRech(); this.mMaio = matMaionese('#fbf2d6');
    this.camadas = [];
    let y = 0;
    SEQ.forEach((k, i) => {
      const h = ESP[k];
      let geo = new RoundedBoxGeometry(L, h, this.P, 2, Math.min(h * 0.45, k === 'pao' ? 0.003 : 0.0012));
      if (k === 'rech') {
        geo = deformar(geo, (x, yy, z) => {
          const lado = Math.max(Math.abs(x) / (L / 2), Math.abs(z) / (this.P / 2));
          const b = lado > 0.95 ? 0.0028 * (0.6 + 0.4 * Math.sin(x * 160 + z * 90 + i)) : 0;
          return [x + Math.sign(x) * b * (Math.abs(x) / (L / 2) > 0.95 ? 1 : 0), yy * (1 + 0.15 * Math.sin(x * 120 + z * 70)), z + Math.sign(z) * b * (Math.abs(z) / (this.P / 2) > 0.95 ? 1 : 0)];
        });
      }
      uvCaixa(geo, k === 'pao' ? 0.07 : 0.045);
      const m = malha(geo, k === 'pao' ? this.mPao : k === 'rech' ? this.mRech : this.mMaio, [0, y + h / 2, 0]);
      m.receiveShadow = true;
      g.add(m);
      this.camadas.push({ k, m, y0: y + h / 2, h });
      y += h;
    });
    this.H = y;
    // cobertura (maionese por cima e nos lados), com ondas de espátula
    const CL = L + 0.014, CP = this.P + 0.014, CH = y + 0.008;
    const cg = deformar(new RoundedBoxGeometry(CL, CH, CP, 6, 0.008), (x, yy, z) => {
      const top = yy > CH / 2 - 0.004 ? 1 : 0;
      const onda = top * (0.0026 * Math.sin(x * 70 + Math.sin(z * 40) * 1.5) + 0.0015 * Math.sin(z * 95 + x * 20));
      const lado = Math.abs(z) > CP / 2 - 0.004 || Math.abs(x) > CL / 2 - 0.004 ? 0.0013 * Math.sin(yy * 260 + x * 50 + z * 50) + 0.0008 * Math.sin(x * 140 + z * 140) : 0;
      return [x + Math.sign(x) * lado, yy + onda, z + Math.sign(z) * lado];
    });
    this.mCob = matMaionese('#fbf0d0');
    this.cob = malha(cg, this.mCob, [0, CH / 2 - 0.0035, 0]);
    this.cob.receiveShadow = true;
    g.add(this.cob);
    this.CL = CL; this.CP = CP; this.CH = CH;
    this.topo = CH - 0.0035;
    // batata palha (fininha e dourada)
    const r = rng(o.seed ?? 11);
    this.nP = o.nPalha ?? Math.round(420 * L / TF.L);
    this.palha = instanciado(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, emissive: '#5a3800', emissiveIntensity: 0.22 }), this.nP, true);
    const CORES = ['#f2c14a', '#e9ad35', '#f8d878', '#eeb642', '#dc9a2a', '#f5cb5c'];
    this.pP = Array.from({ length: this.nP }, (_, i) => {
      this.palha.setColorAt(i, C1.set(CORES[i % CORES.length]));
      return { x: (r() - 0.5) * (CL - 0.01), z: (r() - 0.5) * (CP - 0.01), h: r() * 0.009, yaw: r() * 6.3, tilt: (r() - 0.5) * 0.7, L: 0.016 + r() * 0.014, d: r() };
    });
    g.add(this.palha);
    // azeitonas verdes com pimentão (duas fileiras em zigue-zague)
    this.az = [];
    const nA = Math.max(1, Math.round(7 * L / TF.L));
    const mA = new THREE.MeshPhysicalMaterial({ color: '#7a8a26', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 });
    const mPim = new THREE.MeshStandardMaterial({ color: '#d8341f', roughness: 0.35 });
    for (let i = 0; i < nA; i++) {
      const a = grupo([malha(new THREE.SphereGeometry(1, 18, 12), mA, [0, 0, 0], undefined, [0.0105, 0.0095, 0.0145])]);
      a.add(malha(new THREE.SphereGeometry(1, 10, 8), mPim, [0, 0.003, 0.0125], undefined, [0.0045, 0.004, 0.0035]));
      const x = nA === 1 ? 0 : lerp(-CL / 2 + 0.024, CL / 2 - 0.024, i / (nA - 1));
      a.userData = { x, z: (i % 2 ? 1 : -1) * 0.022, rot: 0.6 + i };
      g.add(a); this.az.push(a);
    }
    // escorridos e poça da versão que desaba
    this.mPoca = new THREE.MeshPhysicalMaterial({ color: '#f2e2b8', roughness: 0.2, clearcoat: 0.6, transparent: true, opacity: 0.95 });
    this.poca = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), this.mPoca, [0, 0.0015, 0]); this.poca.castShadow = false; g.add(this.poca);
    this.mPocaL = new THREE.MeshStandardMaterial({ color: '#d77a4d', roughness: 0.15, transparent: true, opacity: 0.85 });
    this.pocaL = malha(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), this.mPocaL, [0, 0.001, 0]); this.pocaL.castShadow = false; g.add(this.pocaL);
    this.capa = malha(deformar(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), (x, yy, z) => [x, yy * (1 + 0.15 * Math.sin(x * 9 + z * 7)), z]), matMaionese('#f6ecd0'));
    g.add(this.capa);
    this.gotas = Array.from({ length: 6 }, (_, i) => { const m = malha(new THREE.CapsuleGeometry(1, 1, 4, 10), this.mPoca); m.castShadow = false; g.add(m); return m; });
    this.aplicar({});
  }
  /**
   * e.prog: array 0..1 por elemento (10: pão, maio, recheio... de baixo pra cima) ou e.n (quantos prontos, padrão todos);
   * e.cob 0..1 (a cobertura avança de -x pra +x), e.palha 0..1 ou e.palhaQ(i) 0..1 (queda), e.azeit 0..1 ou e.azQ(i),
   * e.desaba 0..1 (versão ruim), e.molhado 0..1 (pão do caldo), e.t (tempo, pros tremidos).
   */
  aplicar(e = {}) {
    const n = SEQ.length;
    const prog = e.prog ?? Array.from({ length: n }, (_, i) => (i < (e.n ?? n) ? 1 : 0));
    const d = clamp(e.desaba ?? 0), t = e.t ?? 0;
    const mol = clamp(e.molhado ?? 0);
    this.mPao.color.set('#ffffff').lerp(C1.set(d > 0 ? '#d9bd86' : '#f0d9a8'), Math.max(mol * 0.55, d));
    this.mPao.roughness = lerp(0.88, 0.55, Math.max(mol, d));
    let y = 0;
    this.camadas.forEach((c, i) => {
      const p = clamp(prog[i]);
      c.m.visible = p > 0.001;
      const sq = 1 - 0.32 * d * (c.k === 'rech' ? 1.4 : 1);
      const h = c.h * sq;
      if (!c.m.visible) return;
      const u = i / (n - 1);
      if (c.k === 'pao') {
        c.m.scale.set(1, sq, 1);
        c.m.position.set(0, y + h / 2 + (1 - p) * 0.05, 0);
      } else {
        // pasta espalhada: cresce de -x pra +x
        c.m.scale.set(Math.max(0.001, p), sq * (0.6 + 0.4 * p), 1);
        c.m.position.set(-this.L / 2 * (1 - p), y + h / 2, 0);
      }
      if (d > 0) {
        const sh = d * 0.075 * Math.pow(u, 1.25) + 0.002 * Math.sin(t * 5 + i) * d;
        c.m.position.x += sh;
        c.m.position.z += d * 0.012 * Math.pow(u, 1.5);
        c.m.position.y -= d * 0.006 * Math.pow(u, 2);
        c.m.rotation.set(d * 0.05 * u, 0, -d * 0.16 * Math.pow(u, 1.2));
        if (c.k === 'rech') c.m.scale.set(1 + 0.12 * d, sq * 0.9, 1 + 0.16 * d);
      } else c.m.rotation.set(0, 0, 0);
      y += p > 0.999 || c.k !== 'pao' ? h : h * p;
    });
    // cobertura
    const kc = clamp(e.cob ?? 0);
    this.cob.visible = kc > 0.002 && d === 0;
    if (this.cob.visible) {
      if (e.corte === 'fim' && kc >= 1) { this.cob.scale.set((this.L + 0.006) / this.CL, 1, 1); this.cob.position.x = -0.004; }
      else if (e.corte === 'fatia' && kc >= 1) { this.cob.scale.set((this.L - 0.002) / this.CL, 1, 1); this.cob.position.x = 0; }
      else { this.cob.scale.set(kc, 1, 1); this.cob.position.x = -this.CL / 2 * (1 - kc); }
    }
    const topo = this.cob.visible ? this.topo : y;
    // palha
    const pk = clamp(e.palha ?? 0);
    const tilt = d > 0 ? -d * 0.16 : 0;
    for (let i = 0; i < this.nP; i++) {
      const p = this.pP[i];
      let q = e.palhaQ ? clamp(e.palhaQ(i)) : (p.d < pk ? 1 : 0);
      if (q <= 0) { this.palha.setMatrixAt(i, ZERO); continue; }
      let x = p.x, z = p.z, yy = topo + 0.0015 + p.h;
      if (d > 0) {   // escorregando com a camada de cima e caindo pela borda +x
        x += d * 0.08;
        const cai = clamp((d - 0.35 - p.d * 0.4) / 0.4);
        if (p.x > 0 && cai > 0) { x += cai * 0.05 * (0.5 + p.d); yy = lerp(yy, 0.003 + p.h * 0.4, cai * cai); }
      }
      yy += (1 - q * q) * 0.14;
      poe(this.palha, i, x, yy, z, p.L, 0.0026, 0.0026, qEuler(p.tilt + tilt, p.yaw, 0.15 * p.tilt, 'YXZ', Q1));
    }
    this.palha.instanceMatrix.needsUpdate = true;
    // azeitonas
    const ak = clamp(e.azeit ?? 0);
    this.az.forEach((a, i) => {
      const q = e.azQ ? clamp(e.azQ(i)) : (i < ak * this.az.length - 0.01 ? 1 : 0);
      a.visible = q > 0;
      if (!a.visible) return;
      a.position.set(a.userData.x, topo + 0.0085 + (1 - q * q) * 0.07, a.userData.z);
      a.rotation.set(0, a.userData.rot, 0.15);
    });
    // desabando: capa de maionese escorregando, gotas escorrendo e poças no prato
    this.capa.visible = d > 0; this.poca.visible = d > 0.02; this.pocaL.visible = d > 0.05;
    this.gotas.forEach((m) => (m.visible = d > 0.05));
    if (d > 0) {
      const xc = d * 0.085;
      this.capa.position.set(xc, y - 0.004 - 0.01 * d, 0.01 * d); this.capa.rotation.set(0, 0, -0.2 * d);
      this.capa.scale.set(this.L * 0.5, 0.012 + 0.004 * Math.sin(t * 3), this.P * 0.55);
      const R = 0.05 + 0.09 * d;
      this.poca.position.set(0.09 + 0.02 * d, 0.0015, 0.0); this.poca.scale.set(R * 1.25, 1, R * 0.95);
      this.pocaL.position.set(0.05, 0.001, 0.035); this.pocaL.scale.set(0.05 + 0.08 * d, 1, 0.035 + 0.04 * d);
      this.gotas.forEach((m, i) => {
        const zz = (i / 5 - 0.5) * this.P * 0.9;
        const len = (0.012 + 0.04 * d) * (0.6 + 0.5 * Math.abs(Math.sin(i * 2.1)));
        const r0 = 0.0045 + 0.002 * (i % 2);
        const xe = this.L / 2 + xc + 0.004 - 0.01 * Math.abs(zz) / this.P;
        m.position.set(xe, Math.max(r0 + 0.002, y - 0.01 - len / 2 - 0.012 * d), zz);
        m.scale.set(r0, len, r0 * 0.85);
        m.rotation.set(0, 0, -0.12 * d);
      });
    }
  }
}

// ================================================================ forma de bolo inglês (origem no fundo interno, y 0)
export class Forma {
  constructor() {
    this.L = 0.262; this.P = 0.134; this.A = 0.11; const e = 0.005;
    const M = mat('#c3cad2', { metal: 0.6, rugosidade: 0.32 });
    const D = mat('#dde3e9', { metal: 0.45, rugosidade: 0.38 });
    const g = (this.g = grupo());
    g.add(malha(new THREE.BoxGeometry(this.L + 2 * e, e, this.P + 2 * e), M, [0, -e / 2, 0]));
    for (const s of [-1, 1]) {
      g.add(malha(new THREE.BoxGeometry(e, this.A, this.P + 2 * e), D, [s * (this.L / 2 + e / 2), this.A / 2, 0]));
      g.add(malha(new THREE.BoxGeometry(this.L, this.A, e), D, [0, this.A / 2, s * (this.P / 2 + e / 2)]));
      g.add(malha(new THREE.BoxGeometry(0.014, 0.006, this.P + 0.034), M, [s * (this.L / 2 + 0.008), this.A + 0.003, 0]));
      g.add(malha(new THREE.BoxGeometry(this.L + 0.03, 0.006, 0.014), M, [0, this.A + 0.003, s * (this.P / 2 + 0.008)]));
    }
    this.e = e;
  }
  /** Altura (mundo) onde o filme encosta, com a forma em `pos` sem rotação. */
  h(pos, bancada) {
    const { L, P, A } = this;
    return (x, z) => {
      const dx = Math.abs(x - pos[0]), dz = Math.abs(z - pos[2]);
      if (dx < L / 2 - 0.002 && dz < P / 2 - 0.002) return pos[1];
      if (dx < L / 2 + 0.017 && dz < P / 2 + 0.017) return pos[1] + A + 0.006;
      return bancada;
    };
  }
}

/** Fatia de pão de forma sem casca (miolo), base em y 0. */
export function fatiaPao(L = 0.0833, P = TF.P, h = ESP.pao) {
  return malha(new RoundedBoxGeometry(L, h, P, 2, 0.003), matPao(), [0, h / 2, 0]);
}

/** Travessa retangular branca com bordinha (topo do fundo em y = userData.fundo). */
export function travessa(L = 0.36, P = 0.21) {
  const B = new THREE.MeshPhysicalMaterial({ color: '#1f7a4c', roughness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.08 });
  const M = new THREE.MeshPhysicalMaterial({ color: '#e0b24a', metalness: 0.6, roughness: 0.25, clearcoat: 0.6 });
  const g = grupo([malha(new RoundedBoxGeometry(L, 0.014, P, 3, 0.006), B, [0, 0.007, 0])]);
  for (const s of [-1, 1]) {
    g.add(malha(new RoundedBoxGeometry(L, 0.012, 0.016, 2, 0.005), M, [0, 0.016, s * (P / 2 - 0.008)]));
    g.add(malha(new RoundedBoxGeometry(0.016, 0.012, P, 2, 0.005), M, [s * (L / 2 - 0.008), 0.016, 0]));
  }
  g.userData.fundo = 0.014;
  return g;
}

/** Prato raso redondo (fundo em y 0.008). */
export function pratinho(r = 0.085) {
  const perfil = [[0, 0], [r * 0.6, 0], [r * 0.72, 0.006], [r, 0.02], [r - 0.006, 0.022], [r * 0.7, 0.01], [0, 0.009]];
  return grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 32), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 0.7, side: THREE.DoubleSide }))]);
}

// ================================================================ panela de pressão (simples, de cima)
export class Pressao {
  constructor() {
    const R = (this.R = 0.12), H = (this.H = 0.15);
    const g = (this.g = grupo());
    const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.28, dupla: true });
    const IN = mat('#e3e7ec', { metal: 0.35, rugosidade: 0.4, dupla: true });
    g.add(malha(new THREE.LatheGeometry([[0, 0], [R - 0.01, 0], [R, 0.012], [R, H], [R + 0.006, H + 0.004]].map(([a, b]) => new THREE.Vector2(a, b)), 32), M));
    g.add(malha(new THREE.LatheGeometry([[R - 0.004, H], [R - 0.004, 0.01], [0, 0.008]].map(([a, b]) => new THREE.Vector2(a, b)), 32), IN));
    const PRETO = mat('#222327', { rugosidade: 0.5 });
    g.add(malha(new THREE.BoxGeometry(0.2, 0.024, 0.04), PRETO, [-R - 0.1, H - 0.02, 0]));
    g.add(malha(new THREE.BoxGeometry(0.06, 0.022, 0.05), PRETO, [R + 0.03, H - 0.02, 0]));
    // água
    this.mAgua = new THREE.MeshPhysicalMaterial({ color: '#bfe3ee', roughness: 0.05, transparent: true, opacity: 0.34, clearcoat: 1, depthWrite: false });
    this.agua = malha(new THREE.CircleGeometry(R - 0.005, 32).rotateX(-Math.PI / 2), this.mAgua);
    this.agua.castShadow = false; g.add(this.agua);
    // tampa (origem no centro da borda)
    const t = (this.tampa = grupo());
    t.add(malha(new THREE.CylinderGeometry(R + 0.008, R + 0.01, 0.014, 32), M, [0, 0.007, 0]));
    t.add(malha(new THREE.SphereGeometry(R * 0.9, 28, 8, 0, Math.PI * 2, 0, 0.5), M, [0, -R * 0.9 * Math.cos(0.5) + 0.016, 0]));
    t.add(malha(new THREE.BoxGeometry(0.22, 0.022, 0.036), PRETO, [-0.05, 0.03, 0]));
    t.add(malha(new THREE.CylinderGeometry(0.012, 0.014, 0.03, 12), PRETO, [0.04, 0.045, 0]));
    t.add(malha(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 12), mat('#3a3b40', { rugosidade: 0.4 }), [0.04, 0.066, 0]));
    g.add(t);
    this.nivel(0);
    this.fechar(0);
  }
  nivel(k) { this.agua.visible = k > 0.01; this.agua.position.y = 0.01 + 0.085 * k; }
  get yAgua() { return this.agua.position.y; }
  /** 0 = tampa fora (escondida), 1 = fechada. pos: a tampa vem de cima com a mão. */
  fechar(k) { this.tampa.visible = k > 0; this.tampa.position.set(0, this.H + 0.002 + (1 - k) * 0.2, 0); }
  valvula() { this.g.updateMatrixWorld(true); return this.g.localToWorld(new THREE.Vector3(0.04, this.H + 0.08, 0)).toArray(); }
  pegaTampa() { return [-0.15, 0.04, 0]; }
}

// ================================================================ frigideira com o refogado
export class Frigideira {
  constructor() {
    const R = (this.R = 0.14);
    const g = (this.g = grupo());
    const FORA = mat('#2b2c31', { rugosidade: 0.35, dupla: true });
    const DENTRO = mat('#3a3c42', { rugosidade: 0.3, dupla: true });
    g.add(malha(new THREE.LatheGeometry([[0, 0], [R - 0.02, 0], [R, 0.042], [R + 0.006, 0.046]].map(([a, b]) => new THREE.Vector2(a, b)), 36), FORA));
    g.add(malha(new THREE.CircleGeometry(R - 0.02, 36).rotateX(-Math.PI / 2), DENTRO, [0, 0.004, 0]));
    g.add(malha(new THREE.BoxGeometry(0.2, 0.018, 0.034), mat('#1a1a1d', { rugosidade: 0.5 }), [-R - 0.1, 0.04, 0], [0, 0, 0.12]));
    // base líquida (óleo -> molho -> recheio)
    this.mBase = new THREE.MeshPhysicalMaterial({ color: '#e6c46a', roughness: 0.15, clearcoat: 0.6, transparent: true, opacity: 0.7 });
    this.base = malha(new THREE.CircleGeometry(R - 0.012, 36).rotateX(-Math.PI / 2), this.mBase, [0, 0.008, 0]);
    this.base.castShadow = false; g.add(this.base);
    // monte cremoso do recheio (textura de frango desfiado)
    const t = tex('rech').clone(); t.repeat.set(2, 2); t.needsUpdate = true;
    this.mMonte = new THREE.MeshPhysicalMaterial({ map: t, color: '#ffffff', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    this.monte = malha(deformar(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => [x, y * (1 + 0.25 * Math.sin(x * 7 + z * 5) * Math.cos(z * 6)), z]), this.mMonte, [0, 0.006, 0]);
    g.add(this.monte);
    // pedacinhos: cebola e alho (cubinhos), requeijão (colheradas)
    const r = rng(5);
    this.nB = 70;
    this.bits = instanciado(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.92 }), this.nB);
    this.pB = Array.from({ length: this.nB }, () => ({ a: r() * 6.3, d: Math.sqrt(r()) * 0.85, s: 0.007 + r() * 0.005, rot: r() * 3 }));
    g.add(this.bits);
    this.dol = Array.from({ length: 4 }, (_, i) => { const m = malha(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), matMaionese('#fbf7ee')); g.add(m); m.userData = { a: i * 1.7 + 0.4, d: 0.35 + 0.15 * (i % 2) }; return m; });
    this.aplicar({});
  }
  /** e: cebola 0..1, alho 0..1, dourado 0..1, frango 0..1 (monte cresce), molho 0..1, req 0..1 (colheradas), mistura 0..1 */
  aplicar(e = {}) {
    const R = this.R - 0.02;
    const ceb = clamp(e.cebola ?? 0), alho = clamp(e.alho ?? 0), dour = clamp(e.dourado ?? 0), fr = clamp(e.frango ?? 0), mo = clamp(e.molho ?? 0), rq = clamp(e.req ?? 0), mx = clamp(e.mistura ?? 0);
    this.base.visible = true;
    this.mBase.color.set('#e9cf7a').lerp(C1.set('#b8321e'), mo).lerp(C2.set('#d9825a'), mx);
    this.mBase.opacity = lerp(0.55, 0.96, Math.max(mo, mx));
    this.base.position.y = 0.006 + 0.012 * mo;
    // cubinhos (40 de cebola, 30 de alho), dourando; somem debaixo do frango/molho
    const cobre = Math.max(fr * 0.85, mo);
    for (let i = 0; i < this.nB; i++) {
      const p = this.pB[i];
      const ehAlho = i >= 40;
      const k = ehAlho ? alho * (i - 40 < 30 * alho ? 1 : 0) : (i < 40 * ceb ? 1 : 0);
      if (!k || cobre > 0.95) { this.bits.setMatrixAt(i, ZERO); continue; }
      this.bits.setColorAt(i, C1.set(ehAlho ? '#f7efcf' : '#f3ecdc').lerp(C2.set(ehAlho ? '#e2b560' : '#d9a24e'), dour * (0.6 + 0.4 * Math.sin(i))));
      const s = p.s * (ehAlho ? 0.6 : 1);
      poe(this.bits, i, Math.cos(p.a) * p.d * R, 0.012 + s / 2 - cobre * 0.008, Math.sin(p.a) * p.d * R, s, s * 0.8, s, qEuler(p.rot, p.rot * 2, 0, 'XYZ', Q1));
    }
    this.bits.instanceMatrix.needsUpdate = true;
    if (this.bits.instanceColor) this.bits.instanceColor.needsUpdate = true;
    // monte do recheio
    this.monte.visible = fr > 0.01;
    this.monte.scale.set(R * (0.55 + 0.38 * Math.max(fr, mx)), 0.012 + 0.03 * fr, R * (0.55 + 0.38 * Math.max(fr, mx)));
    this.mMonte.color.set('#f4e2cc').lerp(C1.set('#f0a888'), mo * 0.6).lerp(C2.set('#ffffff'), mx);
    // colheradas de requeijão que derretem na mistura
    this.dol.forEach((m, i) => {
      const k = clamp(rq * 4 - i);
      m.visible = k > 0.01 && mx < 0.98;
      if (!m.visible) return;
      const s = 0.022 * k * (1 - mx);
      m.position.set(Math.cos(m.userData.a) * m.userData.d * R, 0.006 + 0.03 * fr, Math.sin(m.userData.a) * m.userData.d * R);
      m.scale.set(s, s * 0.6, s);
    });
  }
  topo(fr = 1) { return 0.006 + 0.03 * fr + 0.004; }
}

// ================================================================ potes, jarra, caixinhas
/** Jarra de vidro com caldo dourado. */
export function jarraCaldo() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.045, 0.042, 0.13, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#eef6fa', roughness: 0.05, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), [0, 0.065, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.041, 0.039, 0.095, 24), new THREE.MeshPhysicalMaterial({ color: '#e0a83c', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 }), [0, 0.049, 0]));
  g.add(malha(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), mat('#eef6fa', { rugosidade: 0.1, opacidade: 0.5 }), [0.05, 0.07, 0], [0, 0, -Math.PI / 2]));
  return g;
}
/** Tigelinha com picado (cebola ou alho): monte de cubinhos. pega na borda +x, bico em -x. */
export function tigelinhaPicado(cor = '#f3ecdc', r = 0.05) {
  const g = grupo([malha(new THREE.LatheGeometry([[0, 0], [r * 0.55, 0], [r, r * 0.6], [r * 1.05, r * 0.62], [r * 0.95, r * 0.6], [r * 0.5, 0.006], [0, 0.006]].map(([a, b]) => new THREE.Vector2(a, b)), 24), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
  const rr = rng(r * 1000);
  for (let i = 0; i < 26; i++) {
    const a = rr() * 6.3, d = Math.sqrt(rr()) * r * 0.75, s = 0.007 + rr() * 0.004;
    g.add(malha(new THREE.BoxGeometry(s, s * 0.8, s), new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.3, transparent: true, opacity: 0.95 }), [Math.cos(a) * d, r * 0.25 + (1 - d / r) * r * 0.3 + rr() * 0.008, Math.sin(a) * d], [rr() * 3, rr() * 3, 0]));
  }
  g.userData = { pega: [r * 1.02, r * 0.6, 0], bico: [-r * 1.02, r * 0.62, 0] };
  return g;
}
/** Caixinha de molho de tomate (bico em -x no alto). */
export function caixaMolho() {
  const { tex: t } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#c8241b'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2e9a46'; x.fillRect(0, h * 0.72, w, h * 0.1);
    escreve(x, 'MOLHO DE', w / 2, h * 0.28, 42, '#ffffff', null, 900, w * 0.9);
    escreve(x, 'TOMATE', w / 2, h * 0.5, 58, '#ffffff', null, 900, w * 0.9);
    x.fillStyle = '#e8402f'; x.beginPath(); x.arc(w * 0.5, h * 0.9, 18, 0, 6.3); x.fill();
  });
  const g = grupo([malha(new THREE.BoxGeometry(0.07, 0.1, 0.035), [mat('#c8241b'), mat('#c8241b'), mat('#c8241b'), mat('#c8241b'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), mat('#c8241b')], [0, 0.05, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10), mat('#ffffff'), [-0.025, 0.106, 0]));
  g.userData = { pega: [0.035, 0.05, 0], bico: [-0.025, 0.112, 0] };
  return g;
}
/** Copo de requeijão (vidro, sem tampa, conteúdo branco cremoso). */
export function copoRequeijao() {
  const { tex: t } = canvasTex(512, 128, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h);
    x.fillStyle = '#2a63c9'; x.fillRect(0, h * 0.18, w * 0.5, h * 0.64);
    escreve(x, 'REQUEIJÃO', w * 0.25, h * 0.5, 44, '#ffffff', null, 900, w * 0.46);
  });
  const g = grupo([malha(new THREE.CylinderGeometry(0.04, 0.034, 0.085, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#f2f8fb', roughness: 0.05, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }), [0, 0.0425, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.037, 0.032, 0.07, 24), matMaionese('#fbf8f0'), [0, 0.036, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.0405, 0.0405, 0.035, 32, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4 }), [0, 0.045, 0]));
  g.userData = { pega: [0.04, 0.045, 0], bico: [-0.04, 0.085, 0] };
  return g;
}
/** Colher de servir grande (concha rasa na origem, cabo pra +y). Pega em (0, 0.2, 0). */
export function colherServir() {
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.25 });
  const g = grupo([malha(new THREE.BoxGeometry(0.014, 0.18, 0.006), M, [0, 0.11, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.03, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M, [0, 0, 0], [Math.PI, 0, 0], [1, 0.45, 1.3]));
  return g;
}
/** Cravo-da-índia (pequeno, base no meio). */
export function cravo() {
  const M = mat('#4a2a18', { rugosidade: 0.7 });
  return grupo([malha(new THREE.SphereGeometry(0.0055, 8, 6), M, [0, 0.009, 0]), malha(new THREE.CylinderGeometry(0.0022, 0.0014, 0.018, 5), M, [0, 0, 0])]);
}
