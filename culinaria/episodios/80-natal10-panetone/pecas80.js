// Ep. 80 (Natal 10/20, panetone): peças novas. A COMIDA é realista (sem flatShading, liso, brilho e cores reais);
// a boneca e a cozinha continuam low-poly.
// - Panetone: fôrma de papel marrom-dourada com estampa (pregas), massa crua lisa que cresce na fôrma até a borda,
//   cúpula de cogumelo dourado-escura e brilhante com o corte em cruz aberto, e o murcho do gancho (afunda no meio e
//   enruga). Versão em setor (com uma fatia tirada: miolo amarelo aerado, fios, alvéolos, frutas cristalizadas) e a
//   própria fatia.
// - Massa em bola (grumosa -> lisa e elástica, com frutas de um lado e gotas do outro), fio de massa esticando,
//   conteúdo da tigela (fermento esfarelado, água, esponja borbulhando, gemas, leite, montes de farinha/açúcar/sal,
//   raspas, baunilha, manteiga), bloco de fermento fresco, chaleira, laranja e ralador, copo d'água, palito de
//   churrasco, pilhas de livros, filme plástico, vidro de baunilha.
// Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng } from 'lowpoly';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, ruido } from 'anim';
import { instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';
import { raioTigela } from './pecas77.js';

const C1 = new THREE.Color(), C2 = new THREE.Color(), C3 = new THREE.Color();
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), Q1 = new THREE.Quaternion();
const TAU = Math.PI * 2;
const lathe = (perfil, segs = 32) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const COR = {
  crua: '#f1d896', crosta: '#3f1a06', ombro: '#6a300d', aba: '#b0702c', corte: '#e2aa52', corteCru: '#d8b46e',
  miolo: '#f3c95c', manteiga: '#f7de86', gema: '#ff9c0a', leite: '#fbf8ee', farinha: '#fbfaf5', acucar: '#ffffff',
  agua: '#d6ecf6', fermento: '#d9cbab', esponja: '#ead39c', laranja: '#f38a16', baunilha: '#3a1a08', choc: '#3a1a0a',
};
export const FRUTAS = ['#cf1f2c', '#2e9b3c', '#f2861a', '#e9b520', '#cf1f2c', '#f2861a', '#2e9b3c', '#b8162a'];

// ================================================================ texturas de relevo
function texRelevo(w, h, n, seed, rmin, rmax, rep) {
  const r = rng(seed);
  const { tex } = canvasTex(w, h, (x) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const g = Math.round(90 + 90 * r());
      x.fillStyle = `rgba(${g},${g},${g},0.55)`;
      x.beginPath(); x.ellipse(r() * w, r() * h, rmin + (rmax - rmin) * r(), rmin + (rmax - rmin) * r(), r() * 3, 0, TAU); x.fill();
    }
  });
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...rep);
  return tex;
}
const BUMP_CROSTA = texRelevo(512, 512, 2600, 7, 1, 5, [1, 1]);
const BUMP_MASSA = texRelevo(256, 256, 500, 3, 2, 9, [3, 3]);
const BUMP_LARANJA = texRelevo(256, 256, 1800, 11, 1, 2.5, [3, 3]);

// ================================================================ panetone
export const PAN = { R: 0.08, HM: 0.092, ys: 0.024 };
const U0 = 0.14;

/** Estampa da fôrma de papel: marrom-dourado, faixas escuras com bolinhas douradas, treliça e estrelinhas douradas. */
function texPapel() {
  const { tex } = canvasTex(2048, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#8a521c'); g.addColorStop(0.5, '#b47a2c'); g.addColorStop(1, '#7f4a18');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // faixas de cima e de baixo
    x.fillStyle = '#5a2f10'; x.fillRect(0, 0, w, h * 0.16); x.fillRect(0, h * 0.86, w, h * 0.14);
    x.fillStyle = '#f2cf6c';
    for (let i = 0; i < 96; i++) { x.beginPath(); x.arc((i + 0.5) * (w / 96), h * 0.08, 5, 0, TAU); x.fill(); x.beginPath(); x.arc((i + 0.5) * (w / 96), h * 0.93, 4, 0, TAU); x.fill(); }
    x.fillRect(0, h * 0.16, w, 4); x.fillRect(0, h * 0.86 - 4, w, 4);
    // treliça dourada
    x.strokeStyle = 'rgba(244,210,120,0.55)'; x.lineWidth = 3;
    const p = w / 32;
    for (let i = -4; i < 40; i++) {
      x.beginPath(); x.moveTo(i * p, h * 0.16); x.lineTo(i * p + h * 0.7, h * 0.86); x.stroke();
      x.beginPath(); x.moveTo(i * p + h * 0.7, h * 0.16); x.lineTo(i * p, h * 0.86); x.stroke();
    }
    // estrelinhas
    x.fillStyle = '#ffe08a';
    for (let i = 0; i < 32; i++) {
      const cx = (i + 0.5) * p + h * 0.35 - p / 2, cy = h * 0.51;
      x.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 6 : 15; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      x.closePath(); x.fill();
    }
    // pregas (claro/escuro)
    for (let i = 0; i < 48; i++) {
      const x0 = (i / 48) * w;
      const gg = x.createLinearGradient(x0, 0, x0 + w / 48, 0);
      gg.addColorStop(0, 'rgba(255,240,200,0.16)'); gg.addColorStop(0.5, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(40,20,0,0.22)');
      x.fillStyle = gg; x.fillRect(x0, 0, w / 48, h);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}
let TEX_PAPEL = null;
const MIOLO = {};

/**
 * Miolo (face do corte) desenhado em coordenadas (r, y): amarelo de gema, alvéolos alongados, fios e frutas.
 * poli: contorno [[r, y]...]; nDome: índice onde começa a cúpula no contorno.
 */
function texMiolo(poli, iDome, recheio) {
  const RX = 0.1, YX = 0.21, W = 640, H = 1344;
  const P = ([r, y]) => [(r / RX) * W, (1 - y / YX) * H];
  const rr = rng(recheio === 'choc' ? 21 : 13);
  const ct = canvasTex(W, H, (x) => {
    x.save();
    x.beginPath(); poli.forEach((p, i) => { const [a, b] = P(p); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath();
    x.clip();
    const g = x.createLinearGradient(0, H * 0.1, 0, H);
    g.addColorStop(0, '#fce59c'); g.addColorStop(0.5, '#f8d77c'); g.addColorStop(1, '#f2cb68');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // alvéolos alongados (a massa de panetone abre em fios verticais)
    for (let i = 0; i < 640; i++) {
      const cx = rr() * W, cy = H * 0.05 + rr() * H * 0.95, rx = 2 + 7 * rr(), ry = rx * (2.2 + 2.2 * rr());
      x.fillStyle = `rgba(${170 + 30 * rr()},${112 + 20 * rr()},34,${0.3 + 0.28 * rr()})`;
      x.beginPath(); x.ellipse(cx, cy, rx, ry, (rr() - 0.5) * 0.5, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,240,196,0.6)'; x.lineWidth = 1.5;
      x.beginPath(); x.ellipse(cx, cy + 1.5, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
    }
    // fios
    for (let i = 0; i < 280; i++) {
      const cx = rr() * W, cy = rr() * H, L = 35 + 90 * rr();
      x.strokeStyle = `rgba(255,246,206,${0.45 + 0.35 * rr()})`; x.lineWidth = 1.5 + 2.5 * rr();
      x.beginPath(); x.moveTo(cx, cy);
      x.bezierCurveTo(cx + 8 * (rr() - 0.5), cy - L * 0.33, cx + 10 * (rr() - 0.5), cy - L * 0.66, cx + 6 * (rr() - 0.5), cy - L); x.stroke();
    }
    // frutas/gotas pequenas ao fundo
    for (let i = 0; i < 26; i++) {
      const cx = rr() * W, cy = H * 0.12 + rr() * H * 0.85, s = 30 + 22 * rr();
      if (recheio === 'choc') {
        x.fillStyle = '#3a1a0a'; x.beginPath(); x.ellipse(cx, cy, s * 0.5, s * 0.42, 0, 0, TAU); x.fill();
      } else {
        x.fillStyle = FRUTAS[i % FRUTAS.length]; x.beginPath(); x.roundRect(cx - s / 2, cy - s / 2, s, s * (0.8 + 0.3 * rr()), 4); x.fill();
      }
      x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.arc(cx - s * 0.18, cy - s * 0.18, s * 0.13, 0, TAU); x.fill();
    }
    // crosta (cúpula) e papel
    x.lineJoin = 'round';
    x.beginPath(); poli.slice(iDome).forEach((p, i) => { const [a, b] = P(p); i ? x.lineTo(a, b) : x.moveTo(a, b); });
    x.strokeStyle = '#d0913f'; x.lineWidth = 34; x.stroke();
    x.strokeStyle = '#6a300c'; x.lineWidth = 15; x.stroke();
    x.beginPath(); poli.slice(0, iDome + 1).forEach((p, i) => { const [a, b] = P(p); i ? x.lineTo(a, b) : x.moveTo(a, b); });
    x.strokeStyle = '#8c5a24'; x.lineWidth = 9; x.stroke();
    x.restore();
  });
  return { tex: ct.tex, RX, YX };
}

/**
 * Panetone (origem no centro da base). o: { setor: [ta, tb] (radianos; x = r sen θ, z = r cos θ), papel (true),
 * recheio ('fruta' | 'choc'), faces (true no setor) }. set({ nivel 0..1.6 (0..1 massa crua na fôrma até a borda;
 * 1..1.6 cresce em cogumelo no forno), assa 0..1, corteA/corteB 0..1 (as duas linhas da cruz, progressivas),
 * abre 0..1 (o corte abre), murcha 0..1 (afunda no meio e enruga), incl 0..1 (pedaços aparecendo no topo) }).
 */
export class Panetone {
  constructor(o = {}) {
    this.o = o;
    const g = (this.g = grupo());
    const ta = (this.ta = o.setor ? o.setor[0] : 0), tb = (this.tb = o.setor ? o.setor[1] : TAU);
    const NI = (this.NI = o.NI ?? Math.max(14, Math.round((180 * (tb - ta)) / TAU)));
    const NJ = (this.NJ = o.NJ ?? 52);
    // ---- topo (crosta ou massa)
    const nv = (NI + 1) * (NJ + 1);
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(nv * 3); this.cor = new Float32Array(nv * 3);
    const uv = new Float32Array(nv * 2);
    for (let j = 0; j <= NJ; j++) for (let i = 0; i <= NI; i++) {
      const k = j * (NI + 1) + i, th = ta + ((tb - ta) * i) / NI;
      const rr = 1 - j / NJ;
      uv[2 * k] = 0.5 + 0.5 * rr * Math.sin(th); uv[2 * k + 1] = 0.5 + 0.5 * rr * Math.cos(th);
    }
    const idx = [];
    for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) { const a = j * (NI + 1) + i, b = a + 1, c = a + NI + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.cor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.geo = geo;
    this.mTopo = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, bumpMap: BUMP_CROSTA, bumpScale: 0.6, side: THREE.DoubleSide });
    this.topo = malha(geo, this.mTopo); g.add(this.topo);
    // ---- papel
    if (o.papel !== false) this._papel();
    // ---- pedaços no topo (frutas ou gotas aparecendo na massa)
    const choc = o.recheio === 'choc';
    this.nI = 12;
    this.incl = instanciado(choc ? GEO_GOTA : GEO_CUBO, choc ? M_CHOC : M_FRUTA, this.nI);
    if (!choc) { for (let i = 0; i < this.nI; i++) this.incl.setColorAt(i, C1.set(FRUTAS[i % FRUTAS.length])); this.incl.instanceColor.needsUpdate = true; }
    this.incl.castShadow = false;
    g.add(this.incl);
    this.chave = '';
    this.set({ nivel: o.nivel ?? 1.6, assa: o.assa ?? 1, corteA: 1, corteB: 1, abre: 1, murcha: 0, incl: 0 });
    if (o.setor && o.faces !== false) this._faces();
  }

  _estado(e) {
    const { R, HM } = PAN;
    const n = e.nivel ?? 1.6, m = e.murcha ?? 0;
    let yr, R0 = R - 0.0012, Rb, c0, hd, p;
    if (n <= 1) { yr = HM * (0.36 + 0.64 * n) - 0.004; Rb = R0; c0 = 0.002; hd = 0.01 + 0.02 * Math.max(0, n); p = 0.42; }
    else { const k = clamp((n - 1) / 0.6); yr = HM - 0.004 * (1 - k); Rb = lerp(R0, R * 1.075, k); c0 = 0.002 + 0.016 * k; hd = 0.03 + 0.058 * k; p = 0.42 + 0.22 * k; }
    Rb *= 1 + 0.035 * m; c0 *= 1 - 0.55 * m; R0 *= 1 - 0.05 * m;
    return { yr, R0, Rb, c0, hd, p, m, assa: e.assa ?? 0, cA: e.corteA ?? 0, cB: e.corteB ?? 0, abre: e.abre ?? 0, irr: n > 1 ? 0.3 + 0.7 * clamp((n - 1) / 0.6) : 0.3 };
  }

  /** ponto da superfície (u 0 = encontro com o papel, 1 = centro do topo) no ângulo th: out [x,y,z]; cor em C3. */
  _ponto(u, th, E, out, comCor = true) {
    let r, y;
    if (u < U0) { const a = ((u / U0) * Math.PI) / 2; r = E.R0 + (E.Rb - E.R0) * Math.sin(a); y = E.yr + E.c0 * (1 - Math.cos(a)); }
    else { const ph = (((u - U0) / (1 - U0)) * Math.PI) / 2; r = E.Rb * Math.pow(Math.cos(ph), E.p); y = E.yr + E.c0 + E.hd * Math.sin(ph); }
    const rho = clamp(r / E.Rb);
    if (u >= U0) { r *= 1 + E.irr * (0.012 * Math.sin(3 * th + 0.5) + 0.008 * Math.sin(5 * th + 2.1)); y += E.irr * 0.0035 * Math.sin(4 * th + 1) * rho; }
    if (E.m > 0 && u >= U0) {
      y -= E.m * (E.hd * 0.78 + 0.012) * Math.pow(1 - rho * rho, 0.9);
      y += E.m * 0.005 * Math.sin(13 * th + 2 * Math.sin(3 * th)) * Math.pow(rho, 1.2) * (1 - 0.6 * rho);
      r *= 1 + E.m * 0.022 * Math.sin(9 * th + 1) * rho * rho;
    }
    const x = r * Math.sin(th), z = r * Math.cos(th);
    let fc = 0, fl = 0;
    const rc = 0.62 * E.Rb;
    if ((E.cA > 0 || E.cB > 0) && r < rc && u >= U0) {
      const fade = Math.pow(1 - (r / rc) ** 2, 0.5);
      const w = (0.0012 + 0.0105 * E.abre) * fade + 0.0008;
      const lip = 0.004 + 0.004 * E.abre;
      const linha = (d, ok) => {
        if (!ok) return;
        if (d < w) { const k = Math.sqrt(1 - d / w); y -= (0.002 + 0.007 * E.abre) * k * fade; fc = Math.max(fc, Math.min(1, 1.6 * (1 - d / w) + 0.35)); }
        else if (d < w + lip) { const k = Math.sin((Math.PI * (d - w)) / lip); y += (0.001 + 0.0028 * E.abre) * k * fade; fl = Math.max(fl, k * fade); }
      };
      linha(Math.abs(z), E.cA > 0 && x <= lerp(-rc, rc, E.cA));
      linha(Math.abs(x), E.cB > 0 && z <= lerp(-rc, rc, E.cB));
    }
    out[0] = x; out[1] = y; out[2] = z;
    if (!comCor) return;
    // cor: massa crua -> assada (topo escuro, ombro, aba clara embaixo da cúpula)
    if (u < U0) C2.set(COR.aba).lerp(C1.set(COR.ombro), 0.25 * (u / U0));
    else {
      const kTop = ss(0.95, 0.25, rho);
      C2.set(COR.ombro).lerp(C1.set(COR.crosta), kTop);
      C2.lerp(C1.set(COR.aba), 0.55 * ss(0.85, 1.0, rho) * (1 - u));
    }
    const mot = 1 + 0.08 * Math.sin(7 * th + 11 * rho) + 0.06 * Math.sin(17 * th - 23 * rho + 1) + 0.07 * ruido(Math.round(th * 400) * 7 + Math.round(u * 300), 5) * E.assa;
    C2.multiplyScalar(mot);
    C3.set(COR.crua).multiplyScalar(1 + 0.03 * Math.sin(9 * th + 13 * rho)).lerp(C2, E.assa);
    if (fc > 0) C3.lerp(C1.set(COR.corteCru).lerp(C2.set(COR.corte), E.assa), fc);
    if (fl > 0) C3.multiplyScalar(1 - 0.16 * fl * E.assa);
  }

  set(e) {
    const key = [e.nivel, e.assa, e.corteA, e.corteB, e.abre, e.murcha, e.incl].map((v) => (v ?? 0).toFixed(4)).join('|');
    if (key === this.chave) return;
    this.chave = key;
    const E = (this.E = this._estado(e));
    const { NI, NJ, ta, tb } = this;
    const o3 = [0, 0, 0];
    for (let j = 0; j <= NJ; j++) {
      const u = j / NJ;
      for (let i = 0; i <= NI; i++) {
        const th = ta + ((tb - ta) * i) / NI;
        this._ponto(u, th, E, o3);
        const k = j * (NI + 1) + i;
        this.pos[3 * k] = o3[0]; this.pos[3 * k + 1] = o3[1]; this.pos[3 * k + 2] = o3[2];
        this.cor[3 * k] = C3.r; this.cor[3 * k + 1] = C3.g; this.cor[3 * k + 2] = C3.b;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
    this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
    this.mTopo.clearcoat = 0.18 + 0.5 * E.assa; this.mTopo.roughness = lerp(0.46, 0.4, E.assa); this.mTopo.bumpScale = lerp(0.25, 1.6, E.assa);
    if (this.papel && this._mPapel !== E.m) this._papelForma(E.m);
    // pedaços no topo
    const ki = clamp(e.incl ?? 0);
    for (let i = 0; i < this.nI; i++) {
      if (ki < 0.01) { this.incl.setMatrixAt(i, ZERO); continue; }
      const th = ta + (tb - ta) * (0.5 + 0.5 * ruido(i, 31));
      const u = 0.22 + 0.7 * Math.abs(ruido(i, 32));
      this._ponto(u, th, E, o3, false);
      const s = 0.0055 * ki * (0.8 + 0.4 * Math.abs(ruido(i, 33))) * (1 - 0.35 * E.assa);
      poe(this.incl, i, o3[0], o3[1] - s * 0.25, o3[2], s, s * 0.85, s, qEuler(ruido(i, 34) * 3, ruido(i, 35) * 3, ruido(i, 36) * 3));
    }
    this.incl.instanceMatrix.needsUpdate = true;
  }

  /** topo do panetone no centro (y), para apoiar coisas (manteiga no corte, faca). */
  topoY() { const o3 = [0, 0, 0]; this._ponto(1, 0.3, this.E, o3, false); return o3[1]; }
  /** ponto da superfície (u, θ) no estado atual (local). */
  ponto(u, th) { const o3 = [0, 0, 0]; this._ponto(u, th, this.E, o3, false); return o3; }

  _papel() {
    if (!TEX_PAPEL) TEX_PAPEL = texPapel();
    const { NI, ta, tb } = this;
    const NY = 12;
    this.nyP = NY;
    const nv = (NI + 1) * (NY + 1);
    const geo = new THREE.BufferGeometry();
    this.pPos = new Float32Array(nv * 3);
    const uv = new Float32Array(nv * 2);
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NI; i++) { const k = j * (NI + 1) + i; uv[2 * k] = (ta + ((tb - ta) * i) / NI) / TAU; uv[2 * k + 1] = j / NY; }
    const idx = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NI; i++) { const a = j * (NI + 1) + i, b = a + 1, c = a + NI + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.pGeo = geo;
    this.papel = grupo();
    const fora = new THREE.MeshStandardMaterial({ map: TEX_PAPEL, roughness: 0.4, metalness: 0.3, side: THREE.FrontSide });
    const dentro = new THREE.MeshStandardMaterial({ color: '#d8b07a', roughness: 0.6, side: THREE.BackSide });
    this.papelF = malha(geo, fora); this.papelD = malha(geo, dentro);
    this.papel.add(this.papelF, this.papelD);
    // fundo (leque)
    const fPos = [0, 0.0006, 0], fIdx = [];
    for (let i = 0; i <= NI; i++) { const th = ta + ((tb - ta) * i) / NI; fPos.push((PAN.R + 0.0016) * Math.sin(th), 0.0006, (PAN.R + 0.0016) * Math.cos(th)); }
    for (let i = 0; i < NI; i++) fIdx.push(0, i + 1, i + 2);
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3)); fg.setIndex(fIdx); fg.computeVertexNormals();
    this.papel.add(malha(fg, new THREE.MeshStandardMaterial({ color: '#7f4a18', roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide })));
    this.g.add(this.papel);
    this._papelForma(0);
    // garante a face de fora para fora
    const n = this.pGeo.attributes.normal;
    const k0 = Math.round(NI / 2) + (NI + 1) * 4;
    const th0 = ta + (tb - ta) * 0.5;
    if (n.getX(k0) * Math.sin(th0) + n.getZ(k0) * Math.cos(th0) < 0) { const ix = this.pGeo.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } this.pGeo.index.needsUpdate = true; this._papelForma(0); }
  }
  _papelForma(m) {
    this._mPapel = m;
    const { NI, ta, tb, nyP } = this;
    for (let j = 0; j <= nyP; j++) {
      const y = (PAN.HM * j) / nyP, f = y / PAN.HM;
      for (let i = 0; i <= NI; i++) {
        const th = ta + ((tb - ta) * i) / NI;
        let r = PAN.R + 0.0016 * (0.5 + 0.5 * Math.cos(th * 48)) + 0.0015 * f ** 4;
        r *= 1 - m * (0.06 * f * f) + m * 0.004 * Math.sin(7 * th + 30 * y) * f;
        const k = j * (NI + 1) + i;
        this.pPos[3 * k] = r * Math.sin(th); this.pPos[3 * k + 1] = y - m * 0.004 * f * f * (1 + Math.sin(5 * th)); this.pPos[3 * k + 2] = r * Math.cos(th);
      }
    }
    this.pGeo.attributes.position.needsUpdate = true;
    this.pGeo.computeVertexNormals(); this.pGeo.computeBoundingSphere();
  }

  /** faces do corte (setor): miolo com fios/alvéolos e frutas 3D brilhantes. */
  _faces() {
    const E = this.E, NJ = this.NJ;
    const o3 = [0, 0, 0];
    const contorno = (th) => {
      const pts = [[0, 0.0007], [PAN.R + 0.0012, 0.0007], [PAN.R + 0.0012, E.yr]];
      for (let j = 0; j <= NJ; j++) { this._ponto(j / NJ, th, E, o3, false); pts.push([Math.max(0, Math.hypot(o3[0], o3[2]) - 0.0003), o3[1]]); }
      return pts;
    };
    const recheio = this.o.recheio ?? 'fruta';
    const thM = (this.ta + this.tb) / 2;
    if (!MIOLO[recheio]) { const pm = contorno(0.785); MIOLO[recheio] = texMiolo(pm, 2, recheio); }
    const { tex, RX, YX } = MIOLO[recheio];
    const mF = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.8, roughness: 0.62, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.2, side: THREE.DoubleSide });
    const choc = recheio === 'choc';
    const NB = 17;
    const bits = instanciado(choc ? GEO_GOTA : GEO_CUBO, choc ? M_CHOC : M_FRUTA, NB * 2);
    bits.castShadow = false;
    if (!choc) { for (let i = 0; i < NB * 2; i++) bits.setColorAt(i, C1.set(FRUTAS[(i * 3) % FRUTAS.length])); bits.instanceColor.needsUpdate = true; }
    const dentro = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    let nb = 0;
    [this.ta, this.tb].forEach((th, f) => {
      const pts = contorno(th);
      const shape = new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r, y)));
      const geo = new THREE.ShapeGeometry(shape, 2);
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) { const r = p.getX(i), y = p.getY(i); uv.setXY(i, r / RX, y / YX); p.setXYZ(i, r * Math.sin(th), y, r * Math.cos(th)); }
      geo.computeVertexNormals();
      this.g.add(malha(geo, mF));
      // normal para fora da face
      const nx = f === 0 ? -Math.cos(th) : Math.cos(th), nz = f === 0 ? Math.sin(th) : -Math.sin(th);
      const rr = rng(40 + f);
      let tent = 0;
      for (let k = 0; k < NB && tent < 900; tent++) {
        const r = 0.006 + rr() * (PAN.R - 0.01), y = 0.008 + rr() * (E.yr + E.hd);
        if (!(dentro(pts, r, y) && dentro(pts, r + 0.008, y + 0.008) && dentro(pts, r - 0.006, y + 0.011) && dentro(pts, r + 0.007, y - 0.008))) continue;
        const s = (choc ? 0.0075 : 0.0085) * (0.8 + 0.45 * rr());
        poe(bits, nb++, r * Math.sin(th) + nx * s * 0.12, y, r * Math.cos(th) + nz * s * 0.12, s, s * (0.75 + 0.3 * rr()), s, qEuler(rr() * 3, rr() * 3, rr() * 3));
        k++;
      }
    });
    for (let i = nb; i < NB * 2; i++) bits.setMatrixAt(i, ZERO);
    bits.instanceMatrix.needsUpdate = true;
    this.g.add(bits);
    void thM;
  }
  /** brilho do ambiente (envMap) mais forte no topo assado e nas frutas (prato pronto). */
  brilho(env, k = 1) {
    for (const m of [this.mTopo]) { m.envMap = env; m.envMapIntensity = k; m.needsUpdate = true; }
  }
}
const GEO_CUBO = new RoundedBoxGeometry(1, 1, 1, 2, 0.18);
const GEO_GOTA = (() => {
  const g = lathe([[0, 0], [0.42, 0.02], [0.52, 0.14], [0.42, 0.34], [0.2, 0.62], [0.04, 0.9], [0, 0.95]], 14);
  g.translate(0, -0.3, 0);
  return g;
})();
const M_FRUTA = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 });
const M_CHOC = new THREE.MeshPhysicalMaterial({ color: COR.choc, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 });
export { GEO_CUBO, GEO_GOTA, M_FRUTA, M_CHOC };

// ================================================================ massa em bola
/** deforma uma esfera com ondas suaves (calombos de massa) */
function calombos(geo, amp, seed) {
  const p = geo.attributes.position;
  const r = rng(seed);
  const dirs = Array.from({ length: 7 }, () => new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(2 + 5 * r()));
  const fases = dirs.map(() => r() * 6);
  for (let i = 0; i < p.count; i++) {
    V1.fromBufferAttribute(p, i);
    let d = 0;
    dirs.forEach((dd, k) => { d += Math.sin(V1.dot(dd) + fases[k]); });
    V1.multiplyScalar(1 + (amp * d) / dirs.length);
    p.setXYZ(i, V1.x, V1.y, V1.z);
  }
  geo.computeVertexNormals();
  return geo;
}
/**
 * Bola de massa (origem no ponto de apoio). set({ r, achata 0..1, lisa 0..1 (grumosa -> lisa e brilhante),
 * kF / kC (frutas no lado -x, gotas no lado +x), giro (rotação y), dobra }).
 */
export class BolaMassa {
  constructor() {
    const g = (this.g = grupo());
    this.esc = grupo(); g.add(this.esc);
    this.mLisa = new THREE.MeshPhysicalMaterial({ color: COR.crua, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.35, bumpMap: BUMP_MASSA, bumpScale: 0.2, side: THREE.DoubleSide });
    this.lisa = malha(calombos(new THREE.SphereGeometry(1, 64, 40), 0.025, 5), this.mLisa);
    this.mGrumo = new THREE.MeshStandardMaterial({ color: '#efd393', roughness: 0.78, bumpMap: BUMP_MASSA, bumpScale: 1.4 });
    this.grumo = malha(calombos(new THREE.IcosahedronGeometry(1, 5), 0.16, 9), this.mGrumo);
    this.esc.add(this.lisa, this.grumo);
    this.fr = instanciado(GEO_CUBO, M_FRUTA, 30); this.fr.castShadow = false;
    for (let i = 0; i < 30; i++) this.fr.setColorAt(i, C1.set(FRUTAS[i % FRUTAS.length]));
    this.fr.instanceColor.needsUpdate = true;
    this.ch = instanciado(GEO_GOTA, M_CHOC, 30); this.ch.castShadow = false;
    g.add(this.fr, this.ch);
    this.dirF = Array.from({ length: 30 }, (_, i) => new THREE.Vector3(-0.25 - 0.75 * Math.abs(ruido(i, 51)), ruido(i, 52) * 0.9, ruido(i, 53)).normalize());
    this.dirC = Array.from({ length: 30 }, (_, i) => new THREE.Vector3(0.25 + 0.75 * Math.abs(ruido(i, 61)), ruido(i, 62) * 0.9, ruido(i, 63)).normalize());
    this.set({ r: 0.06 });
  }
  set(o) {
    const r = o.r ?? 0.06, ach = clamp(o.achata ?? 0), lisa = clamp(o.lisa ?? 1);
    const sy = r * (0.8 - 0.32 * ach), sx = r * (1.06 + 0.22 * ach);
    this.esc.scale.set(sx, sy, sx * (1 - 0.05 * ach));
    this.esc.position.y = sy * 0.97;
    this.esc.rotation.set(o.dobra ?? 0, o.giro ?? 0, 0);
    this.lisa.visible = lisa > 0.02;
    this.grumo.visible = lisa < 0.98;
    this.grumo.scale.setScalar(lerp(1.0, 0.9, lisa));
    this.lisa.scale.setScalar(lerp(0.9, 1.0, lisa));
    this.mLisa.roughness = lerp(0.5, 0.32, lisa);
    this.g.updateMatrixWorld(true);
    const put = (m, dirs, k, s0, seed) => {
      for (let i = 0; i < dirs.length; i++) {
        const ki = clamp(k * dirs.length - i);
        if (ki < 0.01) { m.setMatrixAt(i, ZERO); continue; }
        V1.copy(dirs[i]).applyEuler(this.esc.rotation);
        const s = s0 * (0.8 + 0.4 * Math.abs(ruido(i, seed))) * ki;
        poe(m, i, V1.x * sx * 0.98, this.esc.position.y + V1.y * sy * 0.98, V1.z * sx * 0.98, s, s * 0.8, s, qEuler(ruido(i, seed + 1) * 3, ruido(i, seed + 2) * 3, 0));
      }
      m.instanceMatrix.needsUpdate = true;
    };
    put(this.fr, this.dirF, clamp(o.kF ?? 0), 0.0062, 71);
    put(this.ch, this.dirC, clamp(o.kC ?? 0), 0.0068, 81);
  }
  /** ponto do topo da bola (local) */
  topo() { return [0, this.esc.position.y + this.esc.scale.y, 0]; }
}

/** Fio de massa esticando (afina no meio). set(A, B, r0) em coordenadas do pai. */
export class FioMassa {
  constructor(material) {
    const perf = [];
    for (let i = 0; i <= 12; i++) { const y = i / 12; perf.push([1 - 0.62 * Math.sin(Math.PI * y) ** 0.8, y]); }
    this.m = malha(lathe(perf, 18), material);
    this.m.castShadow = false;
    this.U = new THREE.Vector3(0, 1, 0);
  }
  set(A, B, r0) {
    const a = V1.set(...A), d = V2.set(...B).sub(a), L = d.length();
    this.m.visible = r0 > 1e-4 && L > 1e-3;
    if (!this.m.visible) return;
    this.m.position.copy(a);
    this.m.quaternion.setFromUnitVectors(this.U, d.normalize());
    this.m.scale.set(r0, L, r0);
  }
}

// ================================================================ conteúdo da tigela
/**
 * Conteúdo da tigela grande (pecas77.tigelaGrande): aplicar({ farelo 0..1 (fermento esfarelado no fundo, some quando
 * dissolve), nivel 0..1, cor, giro, domo, furos 0..1, bolhas 0..1, t, gemas [k x4], montes {f, a, s} (0..1),
 * raspas 0..1, baunilha 0..1, manteiga [k x3] }).
 */
export class Tigela80 {
  constructor() {
    const g = (this.g = grupo());
    this.ct = canvasTex(512, 512, () => {});
    this.mSup = new THREE.MeshPhysicalMaterial({ map: this.ct.tex, roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    const gs = new THREE.SphereGeometry(1, 48, 10, 0, TAU, 0, Math.PI / 2);
    const p = gs.attributes.position, uv = gs.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + 0.5 * p.getX(i), 0.5 + 0.5 * p.getZ(i));
    this.sup = malha(gs, this.mSup); this.sup.castShadow = false;
    g.add(this.sup);
    this.chave = '';
    // bolhas da esponja
    this.nB = 40;
    this.bolhas = instanciado(new THREE.SphereGeometry(1, 14, 7, 0, TAU, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#f5e6be', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }), this.nB);
    this.bolhas.castShadow = false; g.add(this.bolhas);
    // fermento esfarelado
    this.nF = 22;
    this.farelo = instanciado(calombos(new THREE.IcosahedronGeometry(1, 2), 0.2, 4), new THREE.MeshStandardMaterial({ color: COR.fermento, roughness: 0.85 }), this.nF);
    this.farelo.castShadow = false; g.add(this.farelo);
    // gemas
    const mG = new THREE.MeshPhysicalMaterial({ color: COR.gema, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    this.gemas = [0, 1, 2, 3].map(() => { const m = malha(new THREE.SphereGeometry(0.0135, 24, 16), mG); m.castShadow = false; g.add(m); return m; });
    // montes
    const monte = (cor, rug, seed) => { const m = malha(calombos(new THREE.SphereGeometry(1, 32, 12, 0, TAU, 0, Math.PI / 2), 0.06, seed), new THREE.MeshPhysicalMaterial({ color: cor, roughness: rug, bumpMap: BUMP_MASSA, bumpScale: 0.6 })); m.castShadow = false; g.add(m); return m; };
    this.mF = monte(COR.farinha, 0.95, 21); this.mA = monte('#fffdf8', 0.32, 22); this.mS = monte('#ffffff', 0.3, 23);
    this.mA.material.clearcoat = 0.6; this.mS.material.clearcoat = 0.6;
    // raspas de laranja
    this.nR = 44;
    this.raspas = instanciado(new THREE.BoxGeometry(1, 0.3, 0.45), new THREE.MeshPhysicalMaterial({ color: COR.laranja, roughness: 0.3, clearcoat: 0.6 }), this.nR);
    this.raspas.castShadow = false; g.add(this.raspas);
    // baunilha (manchas escuras brilhantes)
    this.baun = [0, 1, 2].map(() => { const m = malha(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: COR.baunilha, roughness: 0.1, clearcoat: 1 })); m.castShadow = false; g.add(m); return m; });
    // manteiga
    const mM = new THREE.MeshPhysicalMaterial({ color: COR.manteiga, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25 });
    this.mant = [0, 1, 2].map(() => { const m = malha(new RoundedBoxGeometry(0.024, 0.018, 0.024, 3, 0.004), mM); g.add(m); return m; });
    this.nivel = 0.011;
    this.aplicar({});
  }
  desenha(cor, giro, furos) {
    const k = `${cor}|${Math.round(giro * 10) / 10}|${Math.round(furos * 12)}`;
    if (k === this.chave) return;
    this.chave = k;
    this.ct.redesenhar((x, w, h) => {
      x.fillStyle = cor; x.fillRect(0, 0, w, h);
      if (giro > 0.01) {
        x.save(); x.translate(w / 2, h / 2); x.rotate(giro); x.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          x.strokeStyle = i % 2 ? 'rgba(255,255,255,0.3)' : 'rgba(150,100,30,0.14)'; x.lineWidth = 7 - i;
          x.beginPath(); for (let a = 0; a < 9; a += 0.1) { const r = 6 + a * 12 + i * 7; x.lineTo(Math.cos(a + i) * r, Math.sin(a + i) * r); } x.stroke();
        }
        x.restore();
      }
      const n = Math.round(furos * 130);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996, rr = 0.46 * Math.sqrt((i + 0.5) / 130) * w;
        const cx = w / 2 + Math.cos(a) * rr + ruido(i, 3) * 8, cy = h / 2 + Math.sin(a) * rr + ruido(i, 4) * 8, s = 3 + 6 * Math.abs(ruido(i, 5));
        x.fillStyle = 'rgba(150,108,40,0.55)'; x.beginPath(); x.ellipse(cx, cy, s, s * 0.85, 0, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(255,246,214,0.7)'; x.lineWidth = 1.6; x.beginPath(); x.arc(cx, cy, s + 1, Math.PI * 0.9, Math.PI * 1.9); x.stroke();
      }
    });
  }
  aplicar(o) {
    const nv = clamp(o.nivel ?? 0);
    const y = 0.011 + 0.05 * nv + (o.extra ?? 0);
    const rr = raioTigela(y) - 0.002;
    this.nivel = y;
    this.sup.visible = nv > 0.01;
    const domo = o.domo ?? 0.002;
    this.sup.position.y = y; this.sup.scale.set(rr, Math.max(0.0005, domo), rr);
    if (this.sup.visible) this.desenha(o.cor ?? COR.agua, o.giro ?? 0, o.furos ?? 0);
    this.mSup.roughness = o.rug ?? 0.2;
    const topo = (x, z) => y + domo * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (rr * rr)));
    this.topo = topo;
    // bolhas: nascem, crescem e estouram, cada uma no seu tempo
    const kb = clamp(o.bolhas ?? 0), t = o.t ?? 0;
    for (let i = 0; i < this.nB; i++) {
      if (kb < 0.01 || !this.sup.visible) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const per = 0.7 + 0.5 * Math.abs(ruido(i, 7));
      const f = (t / per + Math.abs(ruido(i, 8))) % 1;
      const ciclo = Math.floor(t / per + Math.abs(ruido(i, 8)));
      const a = ruido(i * 13 + ciclo, 9) * Math.PI, r = Math.sqrt(Math.abs(ruido(i * 7 + ciclo, 10))) * rr * 0.85;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const s = (0.003 + 0.0065 * Math.abs(ruido(i, 11))) * kb * Math.sin(Math.PI * Math.min(1, f * 1.15));
      poe(this.bolhas, i, x, topo(x, z) - s * 0.25, z, s, s * 0.85, s);
    }
    this.bolhas.instanceMatrix.needsUpdate = true;
    // fermento esfarelado (no fundo; com a água ele boia e se desfaz)
    const kf = clamp(o.farelo ?? 0), dis = clamp(o.dissolve ?? 0);
    for (let i = 0; i < this.nF; i++) {
      if (kf < 0.01 || dis > 0.99) { this.farelo.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996, r = 0.045 * Math.sqrt((i + 0.5) / this.nF);
      const s = 0.006 * (0.7 + 0.5 * Math.abs(ruido(i, 12))) * clamp(kf * this.nF - i * 0.6) * (1 - dis);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      poe(this.farelo, i, x, (nv > 0.01 ? y : 0.013) + s * 0.1, z, s, s * 0.7, s, qEuler(i, i * 2, 0));
    }
    this.farelo.instanceMatrix.needsUpdate = true;
    const gs = o.gemas ?? [];
    const PG = [[0.03, 0.012], [-0.028, -0.02], [-0.012, 0.034], [0.02, -0.035]];
    this.gemas.forEach((m, i) => { const k = gs[i] ?? 0; m.visible = k > 0.02; if (m.visible) { m.position.set(PG[i][0], topo(...PG[i]) + 0.004, PG[i][1]); m.scale.set(k, 0.62 * k, k); } });
    const mt = o.montes ?? {};
    const M = [[this.mF, mt.f ?? 0, 0.05, 0.034, [0.0, -0.005]], [this.mA, mt.a ?? 0, 0.032, 0.02, [0.045, 0.03]], [this.mS, mt.s ?? 0, 0.012, 0.007, [-0.045, 0.035]]];
    for (const [m, k, rad, alt, [x, z]] of M) { m.visible = k > 0.01; if (m.visible) { const r = rad * Math.sqrt(k); m.scale.set(r, alt * k + 0.001, r); m.position.set(x, topo(x, z) - 0.001, z); } }
    const kr = clamp(o.raspas ?? 0);
    for (let i = 0; i < this.nR; i++) {
      const ki = clamp(kr * this.nR * 1.2 - i);
      if (ki < 0.01) { this.raspas.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996 + 0.7, r = 0.07 * Math.sqrt((i + 0.5) / this.nR);
      const x = Math.cos(a) * r + 0.01, z = Math.sin(a) * r;
      poe(this.raspas, i, x, topo(x, z) + 0.0012, z, 0.0055 * ki, 0.0055 * ki, 0.0055 * ki, qEuler(0, i * 1.7, 0));
    }
    this.raspas.instanceMatrix.needsUpdate = true;
    const kv = clamp(o.baunilha ?? 0);
    const PB = [[-0.012, 0.006, 0.011], [0.006, -0.012, 0.007], [0.016, 0.014, 0.005]];
    this.baun.forEach((m, i) => { const k = clamp(kv * 3 - i); m.visible = k > 0.02; if (m.visible) { m.position.set(PB[i][0], topo(PB[i][0], PB[i][1]) + 0.0008, PB[i][1]); m.scale.setScalar(PB[i][2] * k); } });
    const km = o.manteiga ?? [];
    const PM = [[0.02, 0.015], [-0.025, 0.012], [0.0, -0.028]];
    this.mant.forEach((m, i) => { const k = km[i] ?? 0; m.visible = k > 0.02; if (m.visible) { m.position.set(PM[i][0], (o.yMant ?? topo(...PM[i])) + 0.007 * k, PM[i][1]); m.scale.set(k, k, k); m.rotation.y = i * 0.7; } });
  }
}

// ================================================================ utensílios e cenário
/** Bloco de fermento fresco (bege acinzentado, esfarelando). pega no lado +x. */
export function blocoFermento() {
  const m = malha(new RoundedBoxGeometry(0.042, 0.02, 0.03, 3, 0.004), new THREE.MeshStandardMaterial({ color: COR.fermento, roughness: 0.85, bumpMap: BUMP_MASSA, bumpScale: 1.2 }), [0, 0.01, 0]);
  const g = grupo([m]);
  g.userData = { pega: [0.026, 0.012, 0] };
  return g;
}
export const GEO_FARELO = calombos(new THREE.IcosahedronGeometry(1, 2), 0.2, 4);
export const M_FARELO = new THREE.MeshStandardMaterial({ color: COR.fermento, roughness: 0.85 });

/** Chaleira esmaltada vermelha (bico em -x, alça em cima). pega na alça; bico na ponta. */
export function chaleira() {
  const g = grupo();
  const ESM = new THREE.MeshStandardMaterial({ color: '#d42a22', roughness: 0.22, metalness: 0.05 });
  const PRETO = new THREE.MeshStandardMaterial({ color: '#1d1e22', roughness: 0.45 });
  g.add(malha(lathe([[0, 0], [0.058, 0], [0.068, 0.02], [0.07, 0.05], [0.062, 0.085], [0.04, 0.105], [0.034, 0.108], [0, 0.108]], 32), ESM));
  g.add(malha(new THREE.CylinderGeometry(0.036, 0.038, 0.008, 24), new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.3 }), [0, 0.11, 0]));
  g.add(malha(new THREE.SphereGeometry(0.01, 12, 8), PRETO, [0, 0.121, 0]));
  const bico = malha(new THREE.CylinderGeometry(0.008, 0.016, 0.085, 14, 1, true), ESM, [-0.078, 0.075, 0], [0, 0, 0.95]);
  g.add(bico);
  g.add(malha(new THREE.TorusGeometry(0.048, 0.006, 8, 20, Math.PI), PRETO, [0, 0.112, 0], [0, 0, 0]));
  g.userData = { pega: [0, 0.16, 0], bico: [-0.112, 0.105, 0] };
  return g;
}

/** Copo de vidro com água morna (nível em y 0.07). */
export function copoAgua() {
  const g = grupo();
  const vidro = malha(new THREE.CylinderGeometry(0.034, 0.029, 0.1, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#eef8ff', roughness: 0.04, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), [0, 0.05, 0]);
  vidro.renderOrder = 6; vidro.castShadow = false; g.add(vidro);
  const fundo = malha(new THREE.CylinderGeometry(0.029, 0.029, 0.006, 24), new THREE.MeshPhysicalMaterial({ color: '#dff0fa', roughness: 0.05, transparent: true, opacity: 0.5 }), [0, 0.003, 0]);
  fundo.renderOrder = 5; g.add(fundo);
  const agua = malha(new THREE.CylinderGeometry(0.0315, 0.029, 0.064, 24), new THREE.MeshPhysicalMaterial({ color: '#cfe8f6', roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }), [0, 0.038, 0]);
  agua.renderOrder = 5; agua.castShadow = false; g.add(agua);
  const onda = malha(new THREE.RingGeometry(0.6, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }), [0, 0.0705, 0]);
  onda.renderOrder = 7; g.add(onda);
  g.userData = { nivel: 0.07, onda: (k, t) => { onda.visible = k > 0.01; const s = 0.006 + 0.022 * ((t * 1.6) % 1); onda.scale.setScalar(s); onda.material.opacity = 0.6 * k * (1 - ((t * 1.6) % 1)); } };
  g.userData.onda(0, 0);
  return g;
}

/** Laranja (casca com poros) e ralador fino (lâmina comprida em x, cabo preto em +x). */
export function laranja() {
  const m = malha(new THREE.SphereGeometry(0.034, 36, 24), new THREE.MeshPhysicalMaterial({ color: COR.laranja, roughness: 0.42, clearcoat: 0.35, bumpMap: BUMP_LARANJA, bumpScale: 1.2 }), [0, 0, 0], undefined, [1, 0.94, 1]);
  const g = grupo([m]);
  g.add(malha(new THREE.CylinderGeometry(0.004, 0.005, 0.004, 8), new THREE.MeshStandardMaterial({ color: '#5a7a2a' }), [0, 0.032, 0]));
  return g;
}
export function ralador() {
  const g = grupo();
  const { tex } = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#cfd6dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#5c646c'; for (let i = 0; i < 60; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(10 + i * 8.3, 12 + j * 13.5, 2.4, 1.5, 0.4, 0, TAU); x.fill(); } });
  g.add(malha(new THREE.BoxGeometry(0.2, 0.002, 0.026), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.3 }), [0, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(0.11, 0.012, 0.022), new THREE.MeshStandardMaterial({ color: '#1d1e22', roughness: 0.5 }), [0.15, 0.002, 0]));
  g.userData = { pega: [0.17, 0.008, 0], ponta: [-0.1, 0, 0] };
  return g;
}

/** Vidro de extrato de baunilha (vidro escuro, rótulo creme). */
export function vidroBaunilha() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.019, 0.019, 0.06, 18), new THREE.MeshPhysicalMaterial({ color: '#2a1206', roughness: 0.08, clearcoat: 1 }), [0, 0.03, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.009, 0.017, 0.014, 14), new THREE.MeshPhysicalMaterial({ color: '#2a1206', roughness: 0.08 }), [0, 0.067, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.0105, 0.0105, 0.016, 14), new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.4 }), [0, 0.082, 0]));
  const { tex } = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f3e6c4'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a2e10'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); escreve(x, 'BAUNILHA', w * 0.5, h * 0.54, h * 0.34, '#3a1a08', null, 900, w * 0.86); });
  const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0195, 0.03, 20, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  rot.position.y = 0.028; g.add(rot);
  return g;
}

/** Palito de churrasco (eixo x, centro na origem, ponta em +x). */
export function espeto(L = 0.44) {
  const g = grupo();
  const M = new THREE.MeshStandardMaterial({ color: '#e4c78f', roughness: 0.7 });
  g.add(malha(new THREE.CylinderGeometry(0.0036, 0.0036, L - 0.02, 8).rotateZ(Math.PI / 2), M, [-0.01, 0, 0]));
  g.add(malha(new THREE.ConeGeometry(0.0036, 0.02, 8).rotateZ(-Math.PI / 2), M, [L / 2 - 0.01, 0, 0]));
  g.userData = { L };
  return g;
}

/** Pilha de livros coloridos (base na origem). userData.topo = altura. */
export function pilhaLivros(seed = 1, n = 5) {
  const g = grupo();
  const r = rng(seed);
  const cores = ['#2b5ca8', '#c8372b', '#2e8a4e', '#e0a12a', '#6b3fa0', '#1f6f7a', '#b8452f', '#3d3d48'];
  let y = 0;
  for (let i = 0; i < n; i++) {
    const L = 0.16 + 0.035 * r(), P = 0.21 + 0.03 * r(), A = 0.034 + 0.014 * r();
    const b = grupo([], [0.008 * (r() - 0.5), y, 0.01 * (r() - 0.5)], [0, 0.14 * (r() - 0.5), 0]);
    const cor = cores[Math.floor(r() * cores.length)];
    b.add(malha(new RoundedBoxGeometry(L, A, P, 2, 0.004), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55 }), [0, A / 2, 0]));
    b.add(malha(new THREE.BoxGeometry(L - 0.006, A - 0.008, P - 0.006), new THREE.MeshStandardMaterial({ color: '#f6f0de', roughness: 0.9 }), [0.004, A / 2, 0.004]));
    b.add(malha(new THREE.BoxGeometry(0.004, A * 0.25, P * 0.7), new THREE.MeshStandardMaterial({ color: '#f2cf6c', roughness: 0.4, metalness: 0.4 }), [-L / 2 - 0.0005, A * 0.5, 0]));
    g.add(b);
    y += A;
  }
  g.userData = { topo: y };
  return g;
}

/** Filme plástico esticado sobre a tigela (r da boca), brilhante e transparente. */
export function filme(r = 0.134) {
  const geo = new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const k = 1 - (x * x + z * z) / (r * r); p.setY(i, -0.006 * k + 0.0012 * Math.sin(x * 120) * k); }
  geo.computeVertexNormals();
  const m = malha(geo, new THREE.MeshPhysicalMaterial({ color: '#e6f4ff', roughness: 0.03, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }));
  m.renderOrder = 8; m.castShadow = false;
  // borda do filme (dobra brilhante) e reflexos
  const borda = malha(new THREE.TorusGeometry(r, 0.0022, 6, 48).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.7, depthWrite: false }));
  borda.renderOrder = 8; m.add(borda);
  for (const [x, z, a] of [[-0.04, -0.03, 0.6], [0.03, 0.04, 0.5]]) { const f = malha(new THREE.PlaneGeometry(0.07, 0.008).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false }), [x, -0.002, z], [0, a, 0]); f.renderOrder = 9; m.add(f); }
  return m;
}

/** Tigelinha com cubinhos de fruta cristalizada ou gotas de chocolate (conteúdo 0..1). */
export function tigelinhaCom(base, tipo) {
  const choc = tipo === 'choc';
  const n = 26;
  const m = instanciado(choc ? GEO_GOTA : GEO_CUBO, choc ? M_CHOC : M_FRUTA, n);
  if (!choc) { for (let i = 0; i < n; i++) m.setColorAt(i, C1.set(FRUTAS[i % FRUTAS.length])); m.instanceColor.needsUpdate = true; }
  m.castShadow = false;
  base.add(m);
  base.userData.encher = (k) => {
    for (let i = 0; i < n; i++) {
      const vis = i < Math.round(n * clamp(k));
      if (!vis) { m.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996, r = 0.042 * Math.sqrt((i + 0.5) / n);
      const s = choc ? 0.0075 : 0.0068;
      poe(m, i, Math.cos(a) * r, 0.012 + 0.006 * (1 - r / 0.045) + 0.004 * Math.abs(ruido(i, 3)), Math.sin(a) * r, s, s * 0.85, s, qEuler(ruido(i, 4) * 3, ruido(i, 5) * 3, 0));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  base.userData.encher(1);
  return base;
}

/** Tigelinha com 4 gemas (conteúdo por gema 0/1). */
export function tigelinhaGemas(base) {
  const mG = new THREE.MeshPhysicalMaterial({ color: COR.gema, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const PG = [[0.016, 0.012], [-0.017, 0.01], [0.0, -0.018], [0.002, 0.004]];
  const gs = PG.map(([x, z], i) => { const m = malha(new THREE.SphereGeometry(0.0135, 22, 14), mG, [x, 0.014 + (i === 3 ? 0.008 : 0), z], undefined, [1, 0.62, 1]); m.castShadow = false; base.add(m); return m; });
  base.userData.gemas = gs;
  return base;
}
