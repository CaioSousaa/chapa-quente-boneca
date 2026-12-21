// Ep. 77 (Natal 07/20, biscoito amanteigado): peças novas.
// - Biscoito em forma de estrela e de arvorezinha (geometria própria: tampa em leque, borda arredondada e cores por
//   vértice: miolo amarelo-claro, borda dourada); o "lote" muda de cru a assado (k) e tem decoração de glacê branco com
//   confeitos vermelhos e verdes.
// - Placa esparramada do gancho (grade com textura: estrelas que viraram uma panqueca só, borda rendada escura,
//   gordura brilhando, bolhinhas), que dobra quando a espátula levanta.
// - Assadeira escura, cortadores (estrela vermelha, árvore verde), massa aberta (com e sem furos), rolo, guias,
//   tigela de massa (manteiga, açúcar, creme, ovo, farinha, farofa, bola lisa), vidrinho de essência, meia casca com
//   gema, disco de massa no plástico, grade de esfriar, pote de presente com laço, espátula de virar.
// - Geladeira com congelador em cima (porta própria) e o forno elétrico de bancada (cópia do Ep. 73).
// Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const C1 = new THREE.Color(), C2 = new THREE.Color();
const V1 = new THREE.Vector3();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const lathe = (perfil, segs = 32) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs);

export const COR = {
  massaCrua: '#f6e5b8', massa: '#f3dca0', manteiga: '#f8dc6e', creme: '#fbefca', gema: '#ffae1a', clara: '#fffaf0',
  farinha: '#fbfaf5', limao: '#ffe14d', glace: '#ffffff', verm: '#e0262b', verde: '#1f9d4a',
};

// ================================================================ contornos (plano xy; +y vira -z no mundo)
/** Corta os cantos (Chaikin) com fração q: arredonda sem perder o formato. */
function chaikin(pts, it = 2, q = 0.18) {
  for (let k = 0; k < it; k++) {
    const o = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      o.push([(1 - q) * a[0] + q * b[0], (1 - q) * a[1] + q * b[1]], [q * a[0] + (1 - q) * b[0], q * a[1] + (1 - q) * b[1]]);
    }
    pts = o;
  }
  return pts;
}
const areaSinal = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const ccw = (p) => (areaSinal(p) < 0 ? [...p].reverse() : p);

/** Estrela de 5 pontas (ponta para +y), raio externo R. */
export function contornoEstrela(R = 0.043, ri = 0.47) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * ri : R * 1.05;
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return ccw(chaikin(p, 2, 0.16));
}
/** Arvorezinha (três andares e tronco), altura H, ponta para +y. */
export function contornoArvore(H = 0.094) {
  const b = [[0, 0.5], [0.24, 0.2], [0.13, 0.2], [0.34, -0.1], [0.2, -0.1], [0.42, -0.36], [0.09, -0.36], [0.09, -0.5],
    [-0.09, -0.5], [-0.09, -0.36], [-0.42, -0.36], [-0.2, -0.1], [-0.34, -0.1], [-0.13, 0.2], [-0.24, 0.2]];
  return ccw(chaikin(b.map(([x, y]) => [x * H, y * H + 0.04 * H]), 2, 0.14));
}
const CENTRO = { estrela: [0, 0], arvore: [0, -0.004] };
const CONT = { estrela: contornoEstrela(), arvore: contornoArvore() };
export function contorno(tipo) { return CONT[tipo]; }

/** Ponto dentro do polígono (par-ímpar). */
function dentro(p, [x, y]) {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}
/** Move cada ponto em direção ao centro c pela distância d (contração radial). */
const contrai = (p, c, d) => p.map(([x, y]) => { const dx = x - c[0], dy = y - c[1], r = Math.hypot(dx, dy) || 1; const k = Math.max(0.05, 1 - d / r); return [c[0] + dx * k, c[1] + dy * k]; });
/** Desloca o contorno para fora (bissetriz das normais), distância d. */
function desloca(p, d) {
  const n = p.length;
  return p.map((a, i) => {
    const b = p[(i + 1) % n], z = p[(i - 1 + n) % n];
    const e1 = [a[0] - z[0], a[1] - z[1]], e2 = [b[0] - a[0], b[1] - a[1]];
    const n1 = [e1[1], -e1[0]], n2 = [e2[1], -e2[0]];
    const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const m = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2];
    const lm = Math.hypot(...m) || 1;
    const cos = Math.max(0.35, (m[0] / lm) * (n1[0] / l1) + (m[1] / lm) * (n1[1] / l1));
    return [a[0] + (m[0] / lm) * (d / cos), a[1] + (m[1] / lm) * (d / cos)];
  });
}

// ================================================================ biscoito realista (anéis com quina arredondada, degradê, poros)
/** Textura de massa: cor quase branca com grãos e poros (multiplica a cor por vértice) e relevo dos poros. */
function texturasMassa(seed = 91) {
  const N = 256, r = rng(seed);
  const pinta = (x, px, py, rad, cor) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { if (px + dx < -rad || px + dx > N + rad || py + dy < -rad || py + dy > N + rad) continue; x.fillStyle = cor; x.beginPath(); x.arc(px + dx, py + dy, rad, 0, 7); x.fill(); } };
  const cor = canvasTex(N, N, (x) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 1100; i++) { const a = r(); pinta(x, r() * N, r() * N, 0.6 + 1.8 * r(), a < 0.55 ? `rgba(160,100,35,${0.04 + 0.08 * r()})` : `rgba(255,252,240,${0.2 + 0.3 * r()})`); }
    for (let i = 0; i < 160; i++) pinta(x, r() * N, r() * N, 0.7 + 1.1 * r(), `rgba(120,70,20,${0.12 + 0.12 * r()})`);
  });
  const rel = canvasTex(N, N, (x) => {
    x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 1600; i++) { const v = Math.round(154 + (r() - 0.5) * 70); pinta(x, r() * N, r() * N, 1 + 2.2 * r(), `rgba(${v},${v},${v},0.7)`); }
    for (let i = 0; i < 320; i++) pinta(x, r() * N, r() * N, 0.8 + 1.4 * r(), 'rgba(25,25,25,0.75)');
  });
  for (const t of [cor.tex, rel.tex]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
  rel.tex.colorSpace = THREE.NoColorSpace;
  return { cor: cor.tex, rel: rel.tex };
}
const TEX_M = texturasMassa();
const UVS = 11;   // repetições por metro
export const MAT_BISC = new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX_M.cor, bumpMap: TEX_M.rel, bumpScale: 3, roughness: 0.48, metalness: 0 });

const CORES_B = {
  cru: { c: '#f7e7c1', e: '#efdcad', f: '#e8d3a1' },
  assado: { c: '#f3d9a0', e: '#d9a35a', f: '#c48a42' },
};
/**
 * Geometria do biscoito: tampa levemente abaulada, quina de cima arredondada (raio rb), lateral, quina de baixo (rf)
 * e fundo. pts no plano (x, y) -> mundo (x, -y); espessura esp. Devolve { geo, gs } (gs: 0 miolo .. 1 borda .. 1.2 fundo).
 */
function geoBiscoito(pts, c, esp = 0.0078, o = {}) {
  const n = pts.length;
  const rb = o.rb ?? 0.0034, rf = o.rf ?? 0.0014, dome = o.dome ?? 0.0012;
  const aneis = [];
  const push = (P, y, g) => aneis.push({ P, y, g });
  // todos os anéis são o contorno encolhido em direção ao centro (homotetia): nunca dobram nem cruzam
  const R0 = o.R0 ?? 0.03;
  const esc = (k) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]);
  const sBase = 1 - (rb + (o.faixa ?? 0.0032)) / R0;
  push(esc(sBase * 0.42), esp + dome * 0.85, 0);
  push(esc(sBase * 0.8), esp + dome * 0.55, 0.14);
  push(esc(sBase), esp + dome * 0.15, 0.42);
  const NB = 5;
  for (let k = 0; k <= NB; k++) { const th = (k / NB) * (Math.PI / 2); push(esc(1 - (rb * (1 - Math.sin(th))) / R0), esp - rb * (1 - Math.cos(th)), 0.5 + 0.5 * (k / NB)); }
  for (let k = 0; k <= 3; k++) { const th = (k / 3) * (Math.PI / 2); push(esc(1 - (rf * (1 - Math.cos(th))) / R0), rf * (1 - Math.sin(th)), 1.0 + 0.12 * (k / 3)); }
  push(esc(0.6), 0, 1.2);
  const pos = [], uv = [], gs = [];
  const V = (x, y, z, g) => { pos.push(x, y, z); uv.push(x * UVS + 0.37, z * UVS + 0.11 + y * 2); gs.push(g); return pos.length / 3 - 1; };
  const topo = V(c[0], esp + dome, -c[1], 0);
  const idsA = aneis.map(({ P, y, g }) => P.map(([x, z]) => V(x, y, -z, g)));
  const fundo = V(c[0], 0, -c[1], 1.2);
  const idx = [];
  for (let i = 0; i < n; i++) idx.push(topo, idsA[0][i], idsA[0][(i + 1) % n]);
  for (let a = 0; a < idsA.length - 1; a++) { const P = idsA[a], Q = idsA[a + 1]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(P[i], Q[i], Q[j], P[i], Q[j], P[j]); } }
  const E = idsA[idsA.length - 1];
  for (let i = 0; i < n; i++) idx.push(fundo, E[(i + 1) % n], E[i]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { geo, gs, n };
}
const C3 = new THREE.Color(), C4 = new THREE.Color();
const ss01 = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** pinta pelo ponto k (0 cru .. 1 assado); extra escurece a borda (estrela que esparramou). */
function pintar(geo, gs, k, extra = 0) {
  const col = geo.attributes.color;
  C1.set(CORES_B.cru.c).lerp(C2.set(CORES_B.assado.c), k);
  C3.set(CORES_B.cru.e).lerp(C2.set(CORES_B.assado.e), k);
  C4.set(CORES_B.cru.f).lerp(C2.set(CORES_B.assado.f), k);
  const tmp = new THREE.Color();
  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    if (g <= 1) tmp.copy(C1).lerp(C3, ss01((g - 0.04) / 0.96) * 0.85 + 0.15 * (g >= 0.99 ? 1 : 0));
    else tmp.copy(C3).lerp(C4, (g - 1) / 0.2);
    if (extra > 0 && g > 0.2) tmp.lerp(C2.set('#9a5418'), extra * ss01((g - 0.2) / 0.8));
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  col.needsUpdate = true;
}

/** Lote de biscoitos que assam juntos: geometria por tipo com a cor do ponto k (0 cru, 1 assado). */
export class Lote {
  constructor(k = 0) {
    this.g = {};
    for (const tipo of ['estrela', 'arvore']) this.g[tipo] = geoBiscoito(CONT[tipo], CENTRO[tipo]);
    this.k = -1;
    this.set(k);
  }
  set(k) {
    const kq = Math.round(clamp(k) * 24) / 24;
    if (kq === this.k) return;
    this.k = kq;
    for (const tipo in this.g) pintar(this.g[tipo].geo, this.g[tipo].gs, kq);
  }
}

// ---------------------------------------------------------------- decoração (glacê em relevo, confeitos, açúcar cristal)
const GLACE = new THREE.MeshPhysicalMaterial({ color: '#fdfcf8', roughness: 0.22, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.04 });
const CONF_V = new THREE.MeshPhysicalMaterial({ color: '#d4182a', roughness: 0.25, clearcoat: 0.6 });
const CONF_G = new THREE.MeshPhysicalMaterial({ color: '#1c9a45', roughness: 0.25, clearcoat: 0.6 });
const OURO = new THREE.MeshPhysicalMaterial({ color: '#ffcf3a', roughness: 0.25, metalness: 0.3, clearcoat: 0.6 });
const CRISTAL = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.55, emissive: '#fff6e0', emissiveIntensity: 0.25 });
const GEO_BOLINHA = new THREE.SphereGeometry(0.0024, 14, 10);
const GEO_CRISTAL = new THREE.BoxGeometry(1, 1, 1);
const ESP_B = 0.0078, DOMO_B = 0.0012;
/** altura da superfície de cima numa distância d da borda (aprox.) */
const alturaTopo = (d) => ESP_B + DOMO_B * Math.min(1, d / 0.02) * 0.85;
function bisnaga(pts3, raio = 0.0017, fechado = false) {
  const curva = new THREE.CatmullRomCurve3(pts3.map((p) => new THREE.Vector3(...p)), fechado, 'centripetal');
  const m = malha(new THREE.TubeGeometry(curva, Math.max(24, pts3.length * 3), raio, 8, fechado), GLACE);
  m.castShadow = false;
  return m;
}
function decoracao(tipo, seed, variante) {
  const g = grupo();
  const r = rng(seed);
  const pts = CONT[tipo], c = CENTRO[tipo];
  const bola = (x, z, y, cor) => { const b = malha(GEO_BOLINHA, cor, [x, y, z]); b.castShadow = false; g.add(b); };
  const dentroDe = (P) => { for (let t = 0; t < 50; t++) { const p = [(r() - 0.5) * 0.08, (r() - 0.5) * 0.09]; if (dentro(P, p)) return p; } return [c[0], c[1]]; };
  if (tipo === 'estrela' && variante === 'glace') {
    // glacê cobrindo a estrela (em relevo, brilhante) e bolinhas vermelhas e verdes
    const gp = pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.86, c[1] + (y - c[1]) * 0.86]);
    const { geo } = geoBiscoito(gp, c, 0.0022, { rb: 0.0011, rf: 0.0006, dome: 0.0007, d1: 0.01, d2: 0.004, faixa: 0.0012 });
    const m = malha(geo, GLACE, [0, alturaTopo(0.006) - 0.0004, 0]); m.castShadow = false; g.add(m);
    const yTop = alturaTopo(0.006) + 0.0026;
    for (let i = 0; i < 9; i++) { const [x, y] = dentroDe(contrai(pts, c, 0.012)); bola(x, -y, yTop + 0.0012, i % 2 ? CONF_G : CONF_V); }
  } else if (tipo === 'estrela' && variante === 'acucar') {
    // açúcar cristal cintilando em cima da estrela
    const N = 90;
    const ins = new THREE.InstancedMesh(GEO_CRISTAL, CRISTAL, N); ins.castShadow = false;
    const P = contrai(pts, c, 0.004);
    for (let i = 0; i < N; i++) {
      const [x, y] = dentroDe(P);
      const s = 0.0009 + 0.0007 * r();
      ins.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, alturaTopo(0.02) + 0.0004, -y), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), new THREE.Vector3(s, s, s)));
    }
    g.add(ins);
  } else if (tipo === 'estrela') {
    // contorno de bisnaga, pontinhos nas pontas e bolinhas no meio
    const lin = pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.87, alturaTopo(0.004) + 0.0009, -(c[1] + (y - c[1]) * 0.87)]);
    g.add(bisnaga(lin, 0.0016, true));
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i * 2 * Math.PI) / 5; const d = malha(new THREE.SphereGeometry(0.0024, 12, 8), GLACE, [Math.cos(a) * 0.026, alturaTopo(0.012) + 0.0012, -Math.sin(a) * 0.026], undefined, [1, 0.6, 1]); d.castShadow = false; g.add(d); }
    bola(0, 0, alturaTopo(0.03) + 0.0018, CONF_V); bola(0.008, 0.006, alturaTopo(0.03) + 0.0016, CONF_G); bola(-0.007, 0.006, alturaTopo(0.03) + 0.0016, CONF_G);
  } else {
    // arvorezinha: contorno, guirlandas em zigue-zague, bolinhas vermelhas e verdes e a estrelinha dourada na ponta
    const H = 0.094, sh = 0.04 * H;
    const lin = pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.88, alturaTopo(0.004) + 0.0009, -(c[1] + (y - c[1]) * 0.88)]);
    g.add(bisnaga(lin, 0.0014, true));
    const linhas = [[0.27, 0.12, 0.17], [0.02, 0.22, -0.07], [-0.25, 0.31, -0.33]];
    for (const [y0, w, y1] of linhas) {
      const p3 = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8; p3.push([lerp(-w, w, u) * H, alturaTopo(0.015) + 0.0012, -((lerp(y0, y1, u) - 0.045 * Math.sin(Math.PI * u)) * H + sh)]); }
      g.add(bisnaga(p3, 0.0015, false));
    }
    const bol = [[-0.1, 0.12, 0], [0.08, 0.08, 1], [-0.17, -0.15, 1], [0.15, -0.13, 0], [0.0, -0.05, 0], [0.25, -0.31, 1], [-0.25, -0.3, 0], [0.03, 0.3, 1], [-0.05, -0.27, 1]];
    for (const [x, y, k] of bol) bola(x * H, -(y * H + sh), alturaTopo(0.015) + 0.0018, k ? CONF_G : CONF_V);
    const st = malha(new THREE.OctahedronGeometry(0.005, 0), OURO, [0, alturaTopo(0.01) + 0.0025, -(0.43 * H + sh)], [0, 0, 0], [1, 0.5, 1]);
    st.castShadow = false; g.add(st);
  }
  return g;
}

/** Um biscoito do lote (malha + decoração opcional: 'contorno' | 'glace' | 'acucar' para estrela). origem no centro do fundo. */
export class Biscoito {
  constructor(tipo, lote, seed = 1, variante = 'contorno') {
    this.tipo = tipo;
    this.g = grupo();
    this.m = malha(lote.g[tipo].geo, MAT_BISC);
    this.g.add(this.m);
    this.esp = ESP_B;
    this.deco = decoracao(tipo, seed, variante);
    this.deco.visible = false;
    this.g.add(this.deco);
  }
  decorar(v) { this.deco.visible = !!v; }
}

/** Estrela que esparrama (comparação do fermento): mesmo contorno, morfa para a bolha redonda. set(k). */
export class EstrelaMole {
  constructor() {
    const pts = CONT.estrela;
    this.base = geoBiscoito(pts, CENTRO.estrela);
    this.geo = this.base.geo;
    this.p0 = Float32Array.from(this.geo.attributes.position.array);
    const angs = pts.map(([x, y]) => [Math.atan2(y, x), Math.hypot(x, y)]).sort((a, b) => a[0] - b[0]);
    const raioCont = (a) => {
      for (let i = 0; i < angs.length; i++) {
        const [a0, r0] = angs[i], [a1, r1] = angs[(i + 1) % angs.length];
        const b1 = i === angs.length - 1 ? a1 + Math.PI * 2 : a1;
        let aa = a; if (aa < a0) aa += Math.PI * 2;
        if (aa >= a0 && aa <= b1) return lerp(r0, r1, (aa - a0) / Math.max(1e-6, b1 - a0));
      }
      return angs[0][1];
    };
    this.p1 = Float32Array.from(this.p0);
    for (let i = 0; i < this.p1.length; i += 3) {
      const x = this.p0[i], y = this.p0[i + 1], z = this.p0[i + 2];
      const r = Math.hypot(x, z);
      this.p1[i + 1] = y * 0.55;
      if (r < 1e-5) continue;
      const a = Math.atan2(-z, x);
      const alvo = 0.045 * 1.36 * (0.8 + 0.08 * Math.cos(5 * (a - Math.PI / 2)) + 0.03 * Math.sin(3 * a + 1));
      const rr = Math.min(r / raioCont(a), 1.02) * alvo;
      this.p1[i] = Math.cos(a) * rr; this.p1[i + 2] = -Math.sin(a) * rr;
    }
    this.g = malha(this.geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: TEX_M.cor, bumpMap: TEX_M.rel, bumpScale: 3, roughness: 0.45 }));
    this.k = -1;
    this.set(0);
  }
  set(k) {
    k = Math.round(clamp(k) * 30) / 30;
    if (k === this.k) return;
    this.k = k;
    const p = this.geo.attributes.position.array;
    for (let i = 0; i < p.length; i++) p[i] = lerp(this.p0[i], this.p1[i], k);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    pintar(this.geo, this.base.gs, 1, 0.6 * k);   // a que esparramou doura mais (e queima) na borda fina
  }
}

// ================================================================ placa esparramada (gancho)
/**
 * Panqueca de biscoito: as estrelas e árvores esparramaram e grudaram numa placa só (borda rendada escura, miolo
 * pálido e engordurado, marcas das estrelas, furinhos). Plano em grade (L x P) com textura de alfa; dobrar(fn) muda a
 * altura de cada vértice: fn(x, z) -> y. Duas faces (em cima e embaixo, mais escura).
 */
export class Panqueca {
  constructor(L = 0.44, P = 0.31) {
    this.L = L; this.P = P;
    const ex = L / 0.38, ez = P / 0.27;
    const W = 640, H = Math.round((W * P) / L);
    const px = (x) => (x / L + 0.5) * W, pz = (z) => (z / P + 0.5) * H;
    // posições das 7 peças que esparramaram (x, z, tipo)
    const pecas = [[-0.13, -0.075, 'estrela'], [0.0, -0.08, 'arvore'], [0.13, -0.07, 'estrela'], [-0.07, 0.065, 'arvore'], [0.06, 0.06, 'estrela'], [-0.165, 0.05, 'estrela'], [0.165, 0.055, 'arvore']].map(([x, z, k]) => [x * ex, z * ez, k]);
    this.pecas = pecas;
    const caminho = (x, pts, cx, cz, esc) => { x.beginPath(); pts.forEach(([a, b], i) => { const X = px(cx + a * esc), Y = pz(cz - b * esc); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
    const r = rng(77);
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    // máscara: uma placa só (retângulo arredondado ondulado) + as peças esparramadas formando calombos na borda
    const mask = mk(), xm = mask.getContext('2d');
    xm.fillStyle = '#fff';
    xm.beginPath();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a);
      const w = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11 + 2) + 0.02 * Math.sin(a * 23);
      const X = 0.42 * L * Math.sign(c) * Math.abs(c) ** 0.45 * w, Z = 0.4 * P * Math.sign(s2) * Math.abs(s2) ** 0.45 * w;
      i ? xm.lineTo(px(X), pz(Z)) : xm.moveTo(px(X), pz(Z));
    }
    xm.closePath(); xm.fill();
    for (const [cx, cz, tipo] of pecas) { caminho(xm, chaikin(CONT[tipo], 3, 0.3), cx, cz, 1.7); xm.fill(); }
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.28, rr = 0.86 + 0.12 * r();
      xm.beginPath(); xm.ellipse(px(Math.cos(a) * L * 0.45 * rr), pz(Math.sin(a) * P * 0.45 * rr), W * (0.01 + 0.018 * r()), W * (0.008 + 0.014 * r()), a, 0, 7); xm.fill();
    }
    // distância da borda (borrão) e marcas das peças (miolo mais grosso, mais claro)
    const blur = mk(), xb = blur.getContext('2d');
    xb.filter = `blur(${Math.round(W * 0.03)}px)`; xb.drawImage(mask, 0, 0);
    const marca = mk(), xk = marca.getContext('2d');
    xk.filter = `blur(${Math.round(W * 0.014)}px)`; xk.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cz, tipo] of pecas) { caminho(xk, chaikin(CONT[tipo], 2, 0.25), cx, cz, 1.3); xk.fill(); }
    const dm = xm.getImageData(0, 0, W, H).data, db = xb.getImageData(0, 0, W, H).data, dk = xk.getImageData(0, 0, W, H).data;
    const out = mk(), xo = out.getContext('2d'), img = xo.createImageData(W, H), d = img.data;
    const out2 = mk(), xo2 = out2.getContext('2d'), img2 = xo2.createImageData(W, H), d2 = img2.data;
    const cE = new THREE.Color('#3a1806'), cM = new THREE.Color('#985624'), cC = new THREE.Color('#d6a862'), cK = new THREE.Color('#f1d89c'), tmp = new THREE.Color();
    const manchas = Array.from({ length: 26 }, () => [r() * W, r() * H, W * (0.01 + 0.025 * r())]);
    const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    // furinhos da renda (perto da borda) e bolhas no miolo
    const furos = Array.from({ length: 90 }, () => [r() * W, r() * H, W * (0.004 + 0.008 * r())]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const m = dm[i + 3] / 255, b = db[i + 3] / 255, k = dk[i + 3] / 255;
      let a = m > 0.5 ? 1 : 0;
      if (a && b < 0.62) for (const [fx, fy, fr] of furos) { if ((x - fx) ** 2 + (y - fy) ** 2 < fr * fr) { a = 0; break; } }
      const n = 0.028 * Math.sin(x * 0.05 + 1.3 * Math.sin(y * 0.031)) + 0.024 * Math.sin(y * 0.071 + 2 * Math.sin(x * 0.043)) + 0.03 * (r() - 0.5);
      tmp.copy(cE).lerp(cM, ss(0.22, 0.45, b)).lerp(cC, ss(0.45, 0.85, b)).lerp(cK, 0.9 * k * ss(0.55, 0.85, b));
      for (const [mx, my, mr] of manchas) { const d2 = ((x - mx) ** 2 + (y - my) ** 2) / (mr * mr); if (d2 < 1) tmp.lerp(cM, 0.35 * (1 - d2)); }
      d[i] = 255 * clamp(tmp.r + n); d[i + 1] = 255 * clamp(tmp.g + n); d[i + 2] = 255 * clamp(tmp.b + n * 0.7); d[i + 3] = 255 * a;
      tmp.set('#6e3410').lerp(C1.set('#9a5418'), ss(0.3, 0.8, b));
      d2[i] = 255 * tmp.r; d2[i + 1] = 255 * tmp.g; d2[i + 2] = 255 * tmp.b; d2[i + 3] = 255 * a;
    }
    xo.putImageData(img, 0, 0); xo2.putImageData(img2, 0, 0);
    const tx = new THREE.CanvasTexture(out); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const tx2 = new THREE.CanvasTexture(out2); tx2.colorSpace = THREE.SRGBColorSpace;
    this.geo = new THREE.PlaneGeometry(L, P, 72, 52).rotateX(-Math.PI / 2);
    this.y0 = Float32Array.from(this.geo.attributes.position.array);
    this.base = new Float32Array(this.y0.length / 3);
    for (let i = 0; i < this.base.length; i++) {
      const x = this.y0[i * 3], z = this.y0[i * 3 + 2];
      const ix = Math.min(W - 1, Math.max(0, Math.floor(px(x)))), iz = Math.min(H - 1, Math.max(0, Math.floor(pz(z))));
      const j = (iz * W + ix) * 4;
      this.base[i] = 0.0032 * (dk[j + 3] / 255) + 0.0012 * (db[j + 3] / 255);
    }
    const mTop = new THREE.MeshPhysicalMaterial({ map: tx, bumpMap: tx, bumpScale: 1.5, alphaTest: 0.5, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2, side: THREE.FrontSide });
    const mBot = new THREE.MeshStandardMaterial({ map: tx2, alphaTest: 0.5, roughness: 0.6, side: THREE.BackSide });
    this.g = grupo();
    this.top = malha(this.geo, mTop); this.bot = malha(this.geo, mBot);
    this.top.position.y = 0.0045; this.bot.position.y = 0.0045;
    // borda grossa: uma cópia um pouco abaixo dá espessura na silhueta
    this.lado = malha(this.geo, mBot, [0, 0.0015, 0]);
    this.g.add(this.top, this.bot, this.lado);
    // poça de gordura em volta (fica na assadeira quando a placa sobe)
    const gc = mk(), xg = gc.getContext('2d');
    xg.filter = `blur(${Math.round(W * 0.04)}px)`; xg.drawImage(mask, 0, 0); xg.drawImage(mask, 0, 0);
    const txg = new THREE.CanvasTexture(gc);
    this.poca = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.12, P * 1.12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f2c84a', alphaMap: txg, transparent: true, opacity: 0.7, roughness: 0.04, metalness: 0.1, emissive: '#6a4800', emissiveIntensity: 0.3, depthWrite: false }));
    this.poca.renderOrder = 2; this.poca.castShadow = false;
    // máscara para sortear bolhas dentro
    this.dm = dm; this.W = W; this.H = H;
    const pontos = [];
    for (let t = 0; t < 600 && pontos.length < 26; t++) {
      const x = (r() - 0.5) * L * 0.9, z = (r() - 0.5) * P * 0.9;
      const ix = Math.floor(px(x)), iz = Math.floor(pz(z));
      if (db[(iz * W + ix) * 4 + 3] > 200) pontos.push([x, z, r()]);
    }
    this.bolhasP = pontos;
    this.bolhas = instanciado(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff0c0', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#6a4a00', emissiveIntensity: 0.15 }), pontos.length);
    this.g.add(this.bolhas);
    this.fn = null;
    this.dobrar(null);
  }
  /** fn(x, z) -> deslocamento em y (null = plana). */
  dobrar(fn) {
    const p = this.geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = this.base[i / 3] + (fn ? fn(this.y0[i], this.y0[i + 2]) : 0);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.fn = fn;
  }
  /** bolhinhas de gordura que crescem e estouram (k 0..1 liga). */
  borbulha(t, k) {
    this.bolhasP.forEach(([x, z, f], i) => {
      const u = (t * (0.9 + 0.5 * f) + f) % 1;
      const s = k * 0.0045 * (0.6 + 0.8 * f) * Math.sin(Math.PI * Math.min(1, u / 0.85)) * (u < 0.85 ? 1 : 0);
      const y = (this.fn ? this.fn(x, z) : 0) + 0.0075;
      poe(this.bolhas, i, x, y, z, s, s * 0.7, s);
    });
    this.bolhas.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ utensílios
/** Assadeira escura (L x P), fundo em y 0.006; userData.topo, L, P. */
export function assadeira(L = 0.5, P = 0.36) {
  const g = grupo();
  const M = mat('#3a3e45', { rugosidade: 0.38, metal: 0.45 });
  const F = mat('#474c54', { rugosidade: 0.42, metal: 0.35 });
  g.add(malha(new THREE.BoxGeometry(L, 0.006, P), F, [0, 0.003, 0]));
  const h = 0.02, e = 0.006;
  for (const s of [-1, 1]) {
    g.add(malha(new THREE.BoxGeometry(L + e, h, e), M, [0, h / 2, s * (P / 2)], [s * 0.18, 0, 0]));
    g.add(malha(new THREE.BoxGeometry(e, h, P + e), M, [s * (L / 2), h / 2, 0], [0, 0, -s * 0.18]));
  }
  for (const s of [-1, 1]) g.add(malha(new THREE.TorusGeometry(0.004, 0.0035, 4, 8), M, [s * (L / 2 + 0.006), h, 0]));
  g.userData = { topo: 0.006, L, P };
  return g;
}
/** Cortador (parede fina com o contorno), altura h; pega no topo. */
export function cortador(tipo, cor) {
  const pts = CONT[tipo];
  const fora = desloca(pts, 0.0022);
  const sh = new THREE.Shape(fora.map(([x, y]) => new THREE.Vector2(x, y)));
  sh.holes.push(new THREE.Path(pts.map(([x, y]) => new THREE.Vector2(x, y))));
  const h = 0.024;
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2);
  const g = grupo([malha(geo, mat(cor, { rugosidade: 0.35 }))]);
  // aba de cima (onde o dedo apoia)
  const aba = new THREE.Shape(desloca(pts, 0.0042).map(([x, y]) => new THREE.Vector2(x, y)));
  aba.holes.push(new THREE.Path(desloca(pts, 0.0008).map(([x, y]) => new THREE.Vector2(x, y))));
  g.add(malha(new THREE.ExtrudeGeometry(aba, { depth: 0.002, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2), mat(cor, { rugosidade: 0.3 }), [0, h - 0.002, 0]));
  const ponta = tipo === 'estrela' ? [0.052, 0.016, -0.017] : [0.046, 0.014, 0.03];
  g.userData = { pega: [0, h + 0.004, 0], pegaLado: ponta, h };
  return g;
}
/** Rolo de massa (eixo x), raio 0.022; userData.pegas = [esq, dir] (locais). */
export function rolo() {
  const g = grupo();
  const MAD = mat('#dcae72', { rugosidade: 0.6 });
  g.add(malha(new THREE.CylinderGeometry(0.022, 0.022, 0.27, 18).rotateZ(Math.PI / 2), MAD));
  for (const s of [-1, 1]) {
    g.add(malha(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 10).rotateZ(Math.PI / 2), MAD, [s * 0.145, 0, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.012, 0.013, 0.055, 10).rotateZ(Math.PI / 2), mat('#b8803f', { rugosidade: 0.6 }), [s * 0.18, 0, 0]));
  }
  // listras para ver o giro
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.BoxGeometry(0.25, 0.002, 0.004), mat('#c99558'), [0, Math.cos(i * 2.1) * 0.0215, Math.sin(i * 2.1) * 0.0215], [i * 2.1, 0, 0]));
  g.userData = { pegas: [[-0.18, 0, 0], [0.18, 0, 0]] };
  return g;
}
/** Folha de massa aberta (L x P, espessura esp) com furos [{ tipo, x, z }] (furos no formato do cortador). */
export function folhaMassa(L = 0.34, P = 0.25, esp = 0.008, furos = []) {
  const pts = [];
  const N = 48;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const ex = 4;
    const rx = (L / 2) * Math.sign(c) * Math.abs(c) ** (2 / ex), ry = (P / 2) * Math.sign(s) * Math.abs(s) ** (2 / ex);
    pts.push(new THREE.Vector2(rx * (1 + 0.02 * ruido(i, 5)), ry * (1 + 0.025 * ruido(i, 6))));
  }
  const sh = new THREE.Shape(pts);
  for (const f of furos) sh.holes.push(new THREE.Path(CONT[f.tipo].map(([x, y]) => new THREE.Vector2(x + f.x, y - f.z))));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: esp - 0.002, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.0015, bevelOffset: -0.0015, bevelSegments: 2, curveSegments: 2 }).rotateX(-Math.PI / 2).translate(0, 0.001, 0);
  const g = mergeVertices(geo, 1e-5);
  g.computeVertexNormals();
  return g;
}
const REL_MASSA = TEX_M.rel.clone(); REL_MASSA.repeat.set(9, 9); REL_MASSA.needsUpdate = true;
export const MAT_MASSA = new THREE.MeshStandardMaterial({ color: '#f3e0b0', roughness: 0.42, bumpMap: REL_MASSA, bumpScale: 0.6 });

/** Guia de madeira de 0,5 cm (comprida em z). */
export function guia(L = 0.3) {
  return malha(new THREE.BoxGeometry(0.016, 0.008, L), mat('#c48b4e', { rugosidade: 0.6 }), [0, 0.004, 0]);
}

/** Espátula de virar (lâmina lisa no plano xz, ponta em +z; cabo sobe para -z). pega no cabo. */
export function espatulaVirar() {
  const g = grupo();
  const INOX = mat('#d4dae0', { metal: 0.6, rugosidade: 0.25 });
  g.add(malha(new THREE.BoxGeometry(0.1, 0.0025, 0.11), INOX, [0, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(0.018, 0.003, 0.06), INOX, [0, 0.012, -0.075], [0.45, 0, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.011, 0.012, 0.13, 10), mat('#1d1e22', { rugosidade: 0.5 }), [0, 0.06, -0.15], [Math.PI / 2 - 0.45, 0, 0]));
  g.userData = { pega: [0, 0.075, -0.18] };
  return g;
}

/** Tigela grande de cerâmica (boca r 0.13, altura 0.095), branca com faixa vermelha. */
export function tigelaGrande() {
  const perf = [[0, 0], [0.07, 0], [0.074, 0.004], [0.1, 0.03], [0.122, 0.065], [0.132, 0.092], [0.13, 0.097], [0.124, 0.095], [0.116, 0.065], [0.094, 0.032], [0.066, 0.011], [0, 0.011]];
  const g = grupo([malha(lathe(perf, 48), new THREE.MeshStandardMaterial({ color: '#7fbde3', roughness: 0.22, side: THREE.DoubleSide }))]);
  g.add(malha(new THREE.TorusGeometry(0.131, 0.0035, 8, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 }), [0, 0.0965, 0], [Math.PI / 2, 0, 0]));
  return g;
}
/** raio interno da tigela grande na altura y */
export const raioTigela = (y) => (y < 0.011 ? 0.066 : y < 0.032 ? lerp(0.066, 0.094, (y - 0.011) / 0.021) : y < 0.065 ? lerp(0.094, 0.116, (y - 0.032) / 0.033) : lerp(0.116, 0.124, (y - 0.065) / 0.03));

/**
 * Conteúdo da tigela grande: aplicar({ manteiga (0..1 bloco inteiro -> se desfaz), monteAcucar, creme (nível 0..1),
 * corCreme, giro, gemas: [{x,z,k}], farinha: [k1,k2,k3], farofa 0..1, bola 0..1 }). Tudo em coordenadas da tigela.
 */
export class MassaTigela {
  constructor() {
    const g = (this.g = grupo());
    // bloco de manteiga macio (cantos redondos), com amassado da espátula
    this.mMant = new THREE.MeshPhysicalMaterial({ color: '#f7e08f', roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.3 });
    this.mant = malha(new RoundedBoxGeometry(0.075, 0.038, 0.05, 4, 0.01), this.mMant);
    g.add(this.mant);
    this.dent = malha(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#efcd5a', roughness: 0.5, side: THREE.BackSide }));
    this.mant.add(this.dent);
    // açúcar de confeiteiro (montinho fofo)
    this.acucar = malha(tremer(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0.035, 7), new THREE.MeshStandardMaterial({ color: '#fdfdfb', roughness: 0.95, bumpMap: REL_MASSA, bumpScale: 0.4 }));
    this.acucar.castShadow = false;
    g.add(this.acucar);
    // creme (superfície com redemoinho)
    this.ctSup = canvasTex(256, 256, () => {});
    this.mSup = new THREE.MeshStandardMaterial({ map: this.ctSup.tex, roughness: 0.28 });
    this.sup = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mSup);
    this.sup.castShadow = false;
    g.add(this.sup);
    this.supCor = '';
    // gemas/claras no creme
    this.gemas = [0, 1].map(() => { const m = malha(new THREE.SphereGeometry(0.014, 14, 10), mat(COR.gema, { rugosidade: 0.2 }), [0, 0, 0], undefined, [1, 0.6, 1]); g.add(m); return m; });
    this.claras = [0].map(() => { const m = malha(new THREE.CircleGeometry(0.032, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fffdf4', roughness: 0.05, transparent: true, opacity: 0.8 })); m.castShadow = false; g.add(m); return m; });
    this.limao = [0, 1, 2].map(() => { const m = malha(new THREE.CircleGeometry(0.006, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: COR.limao, roughness: 0.1 })); m.castShadow = false; g.add(m); return m; });
    // montes de farinha
    this.farinhas = [0, 1, 2].map((i) => { const m = malha(tremer(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0.08, 20 + i), new THREE.MeshStandardMaterial({ color: COR.farinha, roughness: 1 })); m.castShadow = false; g.add(m); return m; });
    // farofa (massa quebradiça)
    this.nF = 46;
    this.farofa = instanciado(tremer(new THREE.IcosahedronGeometry(1, 2), 0.12, 3), new THREE.MeshStandardMaterial({ color: '#f2dcaa', roughness: 0.55 }), this.nF, true);
    g.add(this.farofa);
    // bola lisa
    this.bola = malha(tremer(new THREE.SphereGeometry(1, 48, 28), 0.012, 8), new THREE.MeshStandardMaterial({ color: '#f2dca6', roughness: 0.4, bumpMap: REL_MASSA, bumpScale: 0.4 }));
    g.add(this.bola);
    this.aplicar({});
  }
  desenhaSup(cor, giro) {
    const k = `${cor}|${Math.round(giro * 20) / 20}`;
    if (k === this.supCor) return;
    this.supCor = k;
    this.ctSup.redesenhar((x, w, h) => {
      x.fillStyle = cor; x.fillRect(0, 0, w, h);
      x.save(); x.translate(w / 2, h / 2); x.rotate(giro);
      x.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        x.strokeStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(170,120,40,0.16)'; x.lineWidth = 7 - i;
        x.beginPath();
        for (let a = 0; a < 9; a += 0.1) { const r = 6 + a * 12 + i * 7; x.lineTo(Math.cos(a + i) * r, Math.sin(a + i) * r); }
        x.stroke();
      }
      x.restore();
    });
  }
  aplicar(o) {
    const mant = o.manteiga ?? 0, ac = o.monteAcucar ?? 0, cr = o.creme ?? 0;
    // manteiga: inteira (1) se desfaz no creme (mant 1 -> 0 via o.desfaz)
    const desf = clamp(o.desfaz ?? 0);
    this.mant.visible = mant > 0.01 && desf < 0.98;
    this.mant.scale.set(1 + 0.15 * desf, (1 - 0.85 * desf) * (1 - 0.18 * (o.amassa ?? 0)), 1 + 0.1 * desf);
    this.mant.position.set(0.004, 0.011 + 0.019 * (1 - 0.85 * desf), 0.0);
    this.mant.rotation.y = 0.25;
    this.dent.visible = (o.amassa ?? 0) > 0.05;
    this.dent.scale.set(0.016, 0.009 * (o.amassa ?? 0), 0.012); this.dent.position.set(-0.008, 0.019, 0); this.dent.rotation.x = Math.PI;
    this.acucar.visible = ac > 0.01 && desf < 0.98;
    const ra = 0.05 * Math.sqrt(ac) * (1 - 0.6 * desf);
    this.acucar.scale.set(ra, Math.max(0.001, 0.028 * ac * (1 - 0.8 * desf)), ra * 0.9);
    this.acucar.position.set(-0.005, this.mant.visible ? 0.011 + 0.034 * (1 - 0.85 * desf) * 0.8 : 0.011, 0.005);
    // creme
    this.sup.visible = cr > 0.01;
    const y = 0.011 + 0.035 * clamp(cr);
    const rr = raioTigela(y) - 0.002;
    this.sup.position.y = y; this.sup.scale.set(rr, 1, rr);
    this.nivel = y;
    if (this.sup.visible) this.desenhaSup(o.corCreme ?? COR.creme, o.giro ?? 0);
    // gemas e clara sobre o creme
    const gs = o.gemas ?? [];
    this.gemas.forEach((m, i) => { const gg = gs[i]; m.visible = !!gg && gg.k > 0.02; if (m.visible) { m.position.set(gg.x, y + 0.004, gg.z); m.scale.set(gg.k, 0.6 * gg.k, gg.k); } });
    const cl = o.clara;
    this.claras[0].visible = !!cl && cl.k > 0.02;
    if (this.claras[0].visible) { this.claras[0].position.set(cl.x, y + 0.0015, cl.z); this.claras[0].scale.setScalar(cl.k); }
    const lm = o.limao ?? [];
    this.limao.forEach((m, i) => { const l = lm[i]; m.visible = !!l && l.k > 0.02; if (m.visible) { m.position.set(l.x, y + 0.001, l.z); m.scale.setScalar(l.k); } });
    // farinha
    const fs = o.farinha ?? [0, 0, 0];
    const POS_F = [[0.01, 0.0], [-0.04, 0.03], [0.04, -0.03]];
    this.farinhas.forEach((m, i) => { const k = fs[i] ?? 0; m.visible = k > 0.01; if (m.visible) { const r = 0.045 * Math.sqrt(k); m.scale.set(r, 0.03 * k + 0.002, r); m.position.set(POS_F[i][0], y - 0.001, POS_F[i][1]); } });
    // farofa
    const ff = clamp(o.farofa ?? 0);
    for (let i = 0; i < this.nF; i++) {
      if (ff < 0.01) { this.farofa.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996, r = 0.012 + 0.08 * Math.sqrt((i + 0.5) / this.nF);
      const s = (0.008 + 0.006 * Math.abs(ruido(i, 3))) * ff * (1 - 0.5 * clamp(o.bola ?? 0));
      poe(this.farofa, i, Math.cos(a) * r * (1 - 0.5 * clamp(o.bola ?? 0)), y + 0.004 + 0.006 * Math.abs(ruido(i, 4)), Math.sin(a) * r * (1 - 0.5 * clamp(o.bola ?? 0)), s, s * 0.8, s, qEuler(i, i * 1.3, i * 0.7));
    }
    this.farofa.instanceMatrix.needsUpdate = true;
    // bola
    const b = clamp(o.bola ?? 0);
    this.bola.visible = b > 0.01;
    if (this.bola.visible) { const r = 0.066 * (0.55 + 0.45 * b); this.bola.scale.set(r, r * 0.78, r); this.bola.position.set(0, 0.011 + r * 0.6, 0); }
  }
}

/** Vidrinho de essência (âmbar, rótulo amarelo LIMÃO, conta-gotas). bico no topo. */
export function vidroEssencia() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#8a4a14', roughness: 0.15, metalness: 0.1 }), [0, 0.025, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.008, 0.016, 0.012, 12), new THREE.MeshStandardMaterial({ color: '#8a4a14', roughness: 0.15 }), [0, 0.056, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.0085, 0.0085, 0.014, 12), mat('#f4f4f0', { rugosidade: 0.4 }), [0, 0.068, 0]));
  g.add(malha(new THREE.SphereGeometry(0.009, 10, 8), mat('#2b2b2b', { rugosidade: 0.5 }), [0, 0.079, 0], undefined, [1, 1.2, 1]));
  const { tex } = canvasTex(256, 128, (x, w, h) => { x.fillStyle = COR.limao; x.fillRect(0, 0, w, h); x.fillStyle = '#3f9a2c'; x.beginPath(); x.ellipse(w * 0.16, h * 0.5, w * 0.08, h * 0.3, 0.4, 0, 7); x.fill(); escreve(x, 'LIMÃO', w * 0.6, h * 0.54, h * 0.48, '#1b1b1b', null, 900, w * 0.7); });
  const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.026, 18, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  rot.position.y = 0.024; g.add(rot);
  g.userData = { pega: [0, 0.035, 0], bico: [0, 0.07, 0] };
  return g;
}

/** Meia casca de ovo (boca para +y) com gema dentro (gema visível até soltar). pega pela casca. */
export function meiaCasca() {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.03, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#f3e3c6', { rugosidade: 0.6, dupla: true }), [0, 0, 0], undefined, [1, 1.3, 1]));
  const gema = malha(new THREE.SphereGeometry(0.018, 14, 10), mat(COR.gema, { rugosidade: 0.2 }), [0, -0.006, 0]);
  g.add(gema);
  g.userData = { pega: [0.02, -0.025, 0], gema, boca: [0, 0, 0] };
  return g;
}

/** Disco de massa embrulhado em plástico (filme transparente brilhante com dobras). */
export function discoPlastico() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.075, 0.078, 0.032, 32), new THREE.MeshStandardMaterial({ color: COR.massaCrua, roughness: 0.8 }), [0, 0.016, 0]));
  const film = new THREE.MeshStandardMaterial({ color: '#eef8ff', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const f = malha(tremer(new THREE.CylinderGeometry(0.081, 0.083, 0.037, 24, 2), 0.0025, 5), film, [0, 0.0185, 0]);
  f.castShadow = false; f.renderOrder = 4; g.add(f);
  for (let i = 0; i < 5; i++) { const d = malha(new THREE.BoxGeometry(0.05, 0.0012, 0.006), film, [Math.cos(i * 1.3) * 0.03, 0.0375, Math.sin(i * 1.3) * 0.03], [0, i * 1.3, 0]); d.renderOrder = 4; g.add(d); }
  // geada (liga com geada(k))
  const mG = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0, depthWrite: false });
  const ge = malha(new THREE.CylinderGeometry(0.083, 0.085, 0.039, 24), mG, [0, 0.0185, 0]); ge.renderOrder = 5; ge.castShadow = false; g.add(ge);
  g.userData = { geada: (k) => { mG.opacity = 0.45 * clamp(k); ge.visible = k > 0.01; } };
  g.userData.geada(0);
  return g;
}

/** Grade de esfriar (L x P) com pezinhos; topo dos arames em y 0.016. */
export function gradeEsfriar(L = 0.46, P = 0.34) {
  const g = grupo();
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
  const y = 0.014;
  for (let i = 0; i <= 22; i++) g.add(malha(new THREE.CylinderGeometry(0.0016, 0.0016, P, 5).rotateX(Math.PI / 2), M, [-L / 2 + (i * L) / 22, y, 0]));
  for (const z of [-P / 2, -P / 6, P / 6, P / 2]) g.add(malha(new THREE.CylinderGeometry(0.002, 0.002, L, 5).rotateZ(Math.PI / 2), M, [0, y - 0.003, z]));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(new THREE.CylinderGeometry(0.002, 0.002, 0.012, 5), M, [x * L / 2.1, 0.006, z * P / 2]));
  g.userData = { topo: y + 0.0016 };
  return g;
}

/** Pote de presente: vidro, tampa vermelha, fita vermelha com laço. conteudo(lista de biscoitos) -> encher(v). */
export function potePresente() {
  const g = grupo();
  const perf = [[0, 0], [0.07, 0], [0.074, 0.006], [0.075, 0.14], [0.066, 0.155], [0.06, 0.162], [0.06, 0.172]];
  const vidro = new THREE.MeshStandardMaterial({ color: '#e9f7ff', roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const v = malha(lathe(perf, 36), vidro); v.renderOrder = 8; v.castShadow = false; g.add(v);
  // fundo grosso de vidro
  const fv = malha(new THREE.CylinderGeometry(0.07, 0.07, 0.006, 32), new THREE.MeshStandardMaterial({ color: '#d8eef8', roughness: 0.1, transparent: true, opacity: 0.5 }), [0, 0.003, 0]); fv.renderOrder = 7; g.add(fv);
  // tampa
  const VERM = mat('#d7261e', { rugosidade: 0.45 });
  g.add(malha(new THREE.CylinderGeometry(0.066, 0.066, 0.022, 32), VERM, [0, 0.176, 0]));
  g.add(malha(new THREE.TorusGeometry(0.066, 0.004, 6, 32), mat('#ffd23f', { rugosidade: 0.3, metal: 0.4 }), [0, 0.187, 0], [Math.PI / 2, 0, 0]));
  // fita no pescoço + laço na frente
  const FITA = mat('#c8102e', { rugosidade: 0.5, dupla: true });
  g.add(malha(new THREE.CylinderGeometry(0.0625, 0.0625, 0.016, 32, 1, true), FITA, [0, 0.16, 0]));
  const laco = grupo([], [0, 0.162, 0.064]);
  for (const s of [-1, 1]) {
    laco.add(malha(new THREE.TorusGeometry(0.02, 0.0065, 6, 14), FITA, [s * 0.021, 0.006, 0.006], [0, s * 0.35, s * 0.35], [1, 0.62, 0.55]));
    laco.add(malha(new THREE.BoxGeometry(0.01, 0.05, 0.003), FITA, [s * 0.012, -0.024, 0.008], [0.15, 0, s * 0.35]));
  }
  laco.add(malha(new THREE.SphereGeometry(0.008, 10, 8), FITA, [0, 0.006, 0.01]));
  g.add(laco);
  g.userData = { laco, boca: [0, 0.172, 0] };
  return g;
}

/** Prato raso branco com borda vermelha (r), superfície em y ~0.012. */
export function pratoRaso(r = 0.13) {
  const perfil = [[0, 0], [0.6, 0], [0.7, 0.008], [0.95, 0.024], [1, 0.03], [0.97, 0.032], [0.74, 0.014], [0, 0.011]].map(([a, b]) => new THREE.Vector2(a * r, b));
  const g = grupo([malha(new THREE.LatheGeometry(perfil, 36), mat('#ffffff', { rugosidade: 0.25, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(r * 0.985, 0.0028, 4, 40), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.031, 0], [Math.PI / 2, 0, 0]));
  return g;
}
/** Tigelinha (boca r) para açúcar/farinha; userData.bico e pega. */
export function tigelinha(r = 0.06, cor = '#ffffff') {
  const perf = [[0, 0], [r * 0.55, 0], [r * 0.58, 0.004], [r * 0.85, 0.02], [r, 0.042], [r * 0.95, 0.044], [r * 0.8, 0.02], [r * 0.5, 0.006], [0, 0.006]];
  const g = grupo([malha(lathe(perf, 40), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.28, side: THREE.DoubleSide }))]);
  g.add(malha(new THREE.TorusGeometry(r * 0.99, 0.0025, 6, 40), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }), [0, 0.043, 0], [Math.PI / 2, 0, 0]));
  const monte = malha(tremer(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0.03, 3), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, bumpMap: REL_MASSA, bumpScale: 0.4 }));
  monte.castShadow = false; g.add(monte);
  g.userData = {
    pega: [r + 0.005, 0.03, 0], bico: [-r, 0.044, 0],
    conteudo(k, cor = '#ffffff') { k = clamp(k); monte.visible = k > 0.02; monte.scale.set(r * 0.82 * Math.sqrt(k), 0.035 * k + 0.002, r * 0.82 * Math.sqrt(k)); monte.position.y = 0.006; monte.material.color.set(cor); },
  };
  g.userData.conteudo(1);
  return g;
}

// ================================================================ geladeira com gaveta de congelador embaixo
/** Geladeira (L x A x P): compartimento de cima (porta abre para a direita) e gaveta de congelador embaixo, que
 *  desliza para a frente (abrirC). fundoGaveta() e puxadorC() devolvem pontos do mundo. */
export class Geladeira77 {
  constructor(L = 0.8, A = 1.85, P = 0.68) {
    const g = (this.g = grupo());
    this.L = L; this.A = A; this.P = P;
    const COR = mat('#a7dcef', { rugosidade: 0.35 });
    const DENTRO = mat('#eef8ff', { rugosidade: 0.5, emissivo: '#fffbe8', brilho: 0.3 });
    const GELO = mat('#e8f6ff', { rugosidade: 0.35, emissivo: '#cfeaff', brilho: 0.35 });
    const e = 0.03;
    const yF = 0.64;      // piso do compartimento de cima
    this.yF = yF;
    g.add(malha(new THREE.BoxGeometry(L, A, e), COR, [0, A / 2, -P / 2 + e / 2]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(e, A, P), COR, [s * (L / 2 - e / 2), A / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, e, P), COR, [0, A - e / 2, 0]), malha(new THREE.BoxGeometry(L, 0.06, P), COR, [0, 0.03, 0]));
    g.add(malha(new THREE.BoxGeometry(L, 0.04, P), COR, [0, yF - 0.02, 0]));
    // compartimento de cima por dentro
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, A - yF - e, 0.004), DENTRO, [0, (A - e + yF) / 2, -P / 2 + e + 0.002]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.004, A - yF - e, P - e), DENTRO, [s * (L / 2 - e - 0.002), (A - e + yF) / 2, e / 2]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.004, P - e), DENTRO, [0, A - e - 0.002, e / 2]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.012, P - 0.06), mat('#eaf8ff', { rugosidade: 0.2, emissivo: '#dff3ff', brilho: 0.45 }), [0, 0.95, -0.01]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.03, 0.012), mat('#7fc4e6', { rugosidade: 0.3 }), [0, 0.95, P / 2 - 0.04]));
    g.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), mat('#ffffff'), [-0.24, yF + 0.1, -0.14]));
    g.add(malha(new THREE.SphereGeometry(0.05, 10, 8), mat('#ff4b3a', { rugosidade: 0.4 }), [0.24, yF + 0.05, -0.12]));
    g.add(malha(new THREE.SphereGeometry(0.045, 10, 8), mat('#3fbf5f', { rugosidade: 0.4 }), [0.13, yF + 0.045, -0.17]));
    g.add(malha(new THREE.BoxGeometry(0.14, 0.09, 0.12), mat('#ffd23f', { rugosidade: 0.5 }), [0.24, 0.95 + 0.05, -0.17]));
    // porta de cima (pivô na borda direita)
    this.porta = grupo([], [L / 2, yF - 0.04, P / 2]);
    this.porta.add(malha(new THREE.BoxGeometry(L, A - yF + 0.04, 0.05), COR, [-L / 2, (A - yF + 0.04) / 2, 0.025]));
    this.porta.add(malha(new THREE.BoxGeometry(0.03, 0.36, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [-L + 0.07, 0.45, 0.07]));
    for (const [x, y, c] of [[-0.2, 0.75, '#ff4b3a'], [-0.3, 0.68, '#ffd23f'], [-0.24, 0.4, '#3fbf5f']]) this.porta.add(malha(new THREE.BoxGeometry(0.07, 0.07, 0.02), mat(c), [x, y, 0.06]));
    g.add(this.porta);
    // gaveta do congelador (frente + caixa gelada aberta em cima)
    this.gaveta = grupo();
    const yB = 0.3, yT = 0.58;   // fundo e boca da caixa
    this.yB = yB;
    this.gaveta.add(malha(new THREE.BoxGeometry(L - 0.01, yF - 0.1, 0.05), COR, [0, 0.06 + (yF - 0.1) / 2, P / 2 + 0.025]));
    this.gaveta.add(malha(new THREE.BoxGeometry(0.4, 0.03, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [0, yF - 0.09, P / 2 + 0.07]));
    const floco = (x, y) => { for (let i = 0; i < 3; i++) this.gaveta.add(malha(new THREE.BoxGeometry(0.1, 0.012, 0.01), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.2 }), [x, y, P / 2 + 0.053], [0, 0, (i * Math.PI) / 3])); };
    floco(0, 0.27);
    const wb = L - 0.1, db = P - 0.08;
    this.gaveta.add(malha(new THREE.BoxGeometry(wb, 0.012, db), GELO, [0, yB, -0.01]));
    for (const s of [-1, 1]) this.gaveta.add(malha(new THREE.BoxGeometry(0.012, yT - yB, db), GELO, [s * wb / 2, (yB + yT) / 2, -0.01]));
    this.gaveta.add(malha(new THREE.BoxGeometry(wb, yT - yB, 0.012), GELO, [0, (yB + yT) / 2, -0.01 - db / 2]));
    // cubinhos de gelo no canto e geada fina na borda
    for (let i = 0; i < 5; i++) this.gaveta.add(malha(new THREE.BoxGeometry(0.035, 0.03, 0.035), new THREE.MeshStandardMaterial({ color: '#eaf8ff', roughness: 0.1, transparent: true, opacity: 0.8 }), [-wb / 2 + 0.04 + 0.03 * (i % 2), yB + 0.02, -db / 2 + 0.05 + 0.04 * i], [0, i * 0.7, 0]));
    for (const s of [-1, 1]) this.gaveta.add(malha(new THREE.BoxGeometry(0.02, 0.012, db), mat('#ffffff', { rugosidade: 0.6, emissivo: '#ffffff', brilho: 0.15 }), [s * wb / 2, yT, -0.01]));
    g.add(this.gaveta);
    this.abrirC(0);
  }
  abrir(k) { this.porta.rotation.y = 2.1 * clamp(k); }
  /** gaveta: 0 fechada, 1 puxada 0,5 m para a frente */
  abrirC(k) { this.gaveta.position.z = 0.5 * clamp(k); }
  fundoGaveta() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(new THREE.Vector3(0, this.yB + 0.006, -0.01)).toArray(); }
  puxadorC() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(new THREE.Vector3(0, this.yF - 0.09, this.P / 2 + 0.1)).toArray(); }
}

// ================================================================ forno elétrico de bancada (cópia do Ep. 73)
/** Origem na base, frente em +z. Cavidade x -0,37..0,19; painel à direita. porta(k), grade(k) (desliza para fora),
 *  calor(k) (resistências e luz), visor(texto). */
export class FornoBancada {
  constructor() {
    const g = (this.g = grupo());
    const CASCA = mat('#2f3238', { rugosidade: 0.45, metal: 0.25 });
    const INOX = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.28 });
    const W = 0.8, H = 0.4, D = 0.48;
    this.W = W; this.H = H; this.D = D;
    g.add(malha(new THREE.BoxGeometry(W, 0.03, D), CASCA, [0, H - 0.015, 0]));
    g.add(malha(new THREE.BoxGeometry(W, 0.05, D), CASCA, [0, 0.035, 0]));
    g.add(malha(new THREE.BoxGeometry(0.03, H - 0.08, D), CASCA, [-W / 2 + 0.015, H / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(0.03, H - 0.08, D), CASCA, [0.205, H / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(0.19, H - 0.08, D), CASCA, [0.305, H / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(W, H - 0.08, 0.02), CASCA, [0, H / 2, -D / 2 + 0.01]));
    for (const [x, z] of [[-0.35, 0.2], [0.35, 0.2], [-0.35, -0.2], [0.35, -0.2]]) g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8), mat('#1b1b1e'), [x, 0.004, z]));
    this.mInt = matDin('#4a4440', { rugosidade: 0.7, dupla: true });
    const cav = malha(new THREE.BoxGeometry(0.555, 0.315, 0.455), this.mInt, [-0.09, 0.215, 0.005]);
    cav.material.side = THREE.BackSide; cav.castShadow = false;
    g.add(cav);
    this.mRes = matDin('#3a3a3a', { rugosidade: 0.5, emissivo: '#ff5a1a', brilho: 0 });
    for (const y of [0.075, 0.355]) for (const z of [-0.13, 0, 0.13]) g.add(malha(new THREE.CylinderGeometry(0.005, 0.005, 0.52, 6).rotateZ(Math.PI / 2), this.mRes, [-0.09, y, z]));
    this.grade = grupo([], [-0.09, 0.115, 0]);
    for (let i = 0; i < 9; i++) this.grade.add(malha(new THREE.BoxGeometry(0.004, 0.004, 0.42), INOX, [-0.24 + i * 0.06, 0, 0]));
    for (const z of [-0.2, 0, 0.2]) this.grade.add(malha(new THREE.BoxGeometry(0.52, 0.005, 0.005), INOX, [0, 0.002, z]));
    g.add(this.grade);
    this.porta = grupo([], [-0.09, 0.06, D / 2]);
    const Mm = mat('#26282d', { rugosidade: 0.4, metal: 0.2 });
    this.porta.add(malha(new THREE.BoxGeometry(0.58, 0.04, 0.02), Mm, [0, 0.02, 0.01]));
    this.porta.add(malha(new THREE.BoxGeometry(0.58, 0.05, 0.02), Mm, [0, 0.305, 0.01]));
    for (const s of [-1, 1]) this.porta.add(malha(new THREE.BoxGeometry(0.05, 0.33, 0.02), Mm, [s * 0.265, 0.165, 0.01]));
    this.mVidro = matDin('#20242b', { rugosidade: 0.05, opacidade: 0.32, depthWrite: false });
    const vidro = malha(new THREE.BoxGeometry(0.48, 0.25, 0.006), this.mVidro, [0, 0.165, 0.01]);
    vidro.renderOrder = 6; vidro.castShadow = false;
    this.porta.add(vidro);
    this.porta.add(malha(new THREE.CylinderGeometry(0.011, 0.011, 0.46, 8).rotateZ(Math.PI / 2), INOX, [0, 0.29, 0.06]));
    for (const s of [-1, 1]) this.porta.add(malha(new THREE.BoxGeometry(0.014, 0.014, 0.05), INOX, [s * 0.2, 0.29, 0.035]));
    g.add(this.porta);
    this.ctVisor = canvasTex(256, 112, () => {});
    const visor = malha(new THREE.PlaneGeometry(0.13, 0.057), new THREE.MeshBasicMaterial({ map: this.ctVisor.tex, toneMapped: false }), [0.305, 0.31, D / 2 + 0.002]);
    visor.castShadow = false; g.add(visor);
    this.botoes = [0.2, 0.1].map((y) => {
      const b = grupo([malha(new THREE.CylinderGeometry(0.032, 0.035, 0.03, 16).rotateX(Math.PI / 2), mat('#16171a', { rugosidade: 0.4 })), malha(new THREE.BoxGeometry(0.008, 0.034, 0.008), mat('#ff7a1a', { emissivo: '#ff7a1a', brilho: 0.4 }), [0, 0.012, 0.018])], [0.305, y, D / 2 + 0.015]);
      g.add(b); return b;
    });
    this.luz = new THREE.PointLight('#ffd28a', 0, 0.9, 2);
    this.luz.position.set(-0.09, 0.3, 0.05);
    g.add(this.luz);
    this.visorTxt = null;
    this.visor('');
  }
  porta_(k) { this.porta.rotation.x = 1.5 * clamp(k); }
  /** k da grade: 0 dentro, 1 puxada para fora (até 0,3 m). */
  gradeFora(k) { this.grade.position.z = 0.3 * clamp(k); }
  calor(k, t = 0) {
    k = clamp(k);
    const pul = 0.9 + 0.1 * Math.sin(t * 5);
    this.mRes.emissiveIntensity = 0.95 * k * pul;   // ep. 80: brasa laranja, sem cor-de-rosa
    this.mRes.emissive.set('#ff7a10');
    this.mRes.color.set('#3a3a3a').lerp(C1.set('#ff8a1a'), k);
    this.mInt.color.set('#4a4440').lerp(C1.set('#ffb25a'), k * 0.85);
    this.mInt.emissive.set('#ff8a2a'); this.mInt.emissiveIntensity = 0.45 * k;
    this.luz.intensity = 0.25 * k * pul;
  }
  visor(txt) {
    if (txt === this.visorTxt) return;
    this.visorTxt = txt;
    this.ctVisor.redesenhar((x, w, h) => { x.fillStyle = '#0d1410'; x.fillRect(0, 0, w, h); if (txt) escreve(x, txt, w / 2, h / 2 + 4, h * 0.72, '#ff5a2a', null, 900, w * 0.9); });
  }
  gira(i, k) { this.botoes[i].rotation.z = -2.4 * clamp(k); }
}

// ================================================================ placas
/** Placa grande de duas linhas (ex.: FALTAM / 13), do Ep. 75. */
export function placaFaltam(l1 = 'FALTAM', l2 = '13') {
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
/** Seta dupla "1 DEDO" (entre dois biscoitos), desenhada num plano. */
export function setaDedo() {
  const larg = 0.06, alt = 0.03;
  const { tex } = canvasTex(256, 128, (x, w, h) => {
    x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineWidth = 12; x.lineCap = 'round';
    x.beginPath(); x.moveTo(w * 0.18, h * 0.5); x.lineTo(w * 0.82, h * 0.5); x.stroke();
    for (const s of [-1, 1]) { x.beginPath(); const cx = s < 0 ? w * 0.08 : w * 0.92; x.moveTo(cx, h * 0.5); x.lineTo(cx - s * w * 0.16, h * 0.2); x.lineTo(cx - s * w * 0.16, h * 0.8); x.closePath(); x.fill(); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 11; m.castShadow = false;
  return m;
}
