// Ep. 79 (Natal 9/20, bolinho de bacalhau): peças do prato. Tudo é função pura de t.
// Comida realista (pedido de 08/12): nada facetado, muitos segmentos, cores de comida de verdade, brilho de fritura.
// - Bolinho: oval com crosta rugosa de farinha de rosca (cada vértice é um grãozinho: relevo + cor por vértice), nos
//   estados massa crua (creme com fiapos, salsinha e pimenta), empanado cru, frito (dourado-escuro com brilho) e
//   encharcado (pálido e oleoso). MeioBolinho: metade com o miolo claro (fiapos de bacalhau, salsinha, pimenta).
// - Pedacos (instanciados, lisos, com brilho opcional): lascas de bacalhau, massa esfarelada, farelo, cebola, alho,
//   salsinha picada, batata. BolhasOleo: anel de bolhinhas em volta de cada peça que frita (nascem, crescem, estouram).
// - Trouxa: pano xadrez que fecha numa trouxinha e torce (espremer o bacalhau).
// - Geladeira79 (cópia da Geladeira77 do ep. 77), fósforo que acende sozinho, amassador, moedor de pimenta, prato de
//   farinha de rosca, tigela de vidro, tigela grande, massa na tigela, bandeja, ramo de salsinha, prato raso.
import { THREE, mat, malha, grupo, rng, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const V1 = new THREE.Vector3();

// ================================================================ ruído suave (valor, trilinear)
const hash3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
    r += hash3(ix + dx, iy + dy, iz + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  }
  return r;
}
const hq = (x, y, z, s = 0) => hash3(Math.round(x * 997) + s, Math.round(y * 991) - s, Math.round(z * 983) + 2 * s);

// ================================================================ bolinho
/** meias medidas do bolinho (x = comprimento) */
export const BL = { rx: 0.034, ry: 0.022, rz: 0.025 };
const FUNDO = 0.84;  // fundo levemente achatado (em unidades da esfera)
const achata = (y) => (y < -0.68 ? -0.68 + (y + 0.68) * 0.5 : y);

function geoCrosta(seg = 150) {
  const cor = [];
  // polos da esfera nas pontas (x), onde não aparecem de cima
  const g = deformar(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.6)).rotateZ(Math.PI / 2), (x, y, z, i) => {
    const lumps = (vnoise(x * 2.1 + 3.1, y * 2.1, z * 2.1) - 0.5) * 0.1;
    const cr = (hq(x, y, z) - 0.5) * 2;                       // um grãozinho por vértice
    const cc = vnoise(x * 13 + 7, y * 13, z * 13);            // grumos maiores
    const r = 1 + lumps + 0.024 * cr + 0.016 * (cc - 0.5);
    let m = 0.95 + 0.14 * (vnoise(x * 4 + 2, y * 4, z * 4) - 0.5);
    m *= 1 - 0.45 * Math.pow(clamp(cr * 0.5 + 0.5), 1.5);    // grão saliente: mais tostado
    if (hq(x, y, z, 5) > 0.93) m = Math.min(1.06, m * 1.28);  // grão claro aqui e ali
    if (hq(x, y, z, 7) > 0.965) m *= 0.72;                     // pontinho mais escuro
    cor[i] = [m, m * (0.965 + 0.04 * cc), m * (0.9 + 0.07 * cc)];
    return [x * r, achata(y) * r, z * r];
  });
  const c = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < g.attributes.position.count; i++) { const k = cor[i] ?? [1, 1, 1]; c[3 * i] = k[0]; c[3 * i + 1] = k[1]; c[3 * i + 2] = k[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
const CORES_MASSA = { base: '#e8d6a6', fio: '#f7f1e2', salsa: '#3b8a2a', salsa2: '#2d7322', pimenta: '#2a221c' };
function geoMassa(seg = 72, granulo = 0) {
  const cor = [];
  const base = new THREE.Color(CORES_MASSA.base), fio = new THREE.Color(CORES_MASSA.fio);
  const sal = new THREE.Color(CORES_MASSA.salsa), sal2 = new THREE.Color(CORES_MASSA.salsa2), pim = new THREE.Color(CORES_MASSA.pimenta);
  const g = deformar(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.66)).rotateZ(Math.PI / 2), (x, y, z, i) => {
    const lumps = (vnoise(x * 2.4 + 1.3, y * 2.4, z * 2.4) - 0.5) * 0.12 + (vnoise(x * 7, y * 7 + 4, z * 7) - 0.5) * 0.04;
    const gr = granulo * (hq(x, y, z, 3) - 0.5) * 0.08;
    const r = 1 + lumps + gr;
    const c = new THREE.Color().copy(base).multiplyScalar(0.93 + 0.12 * vnoise(x * 4, y * 4, z * 4));
    const st = Math.sin(x * 31 + y * 9 + 6 * vnoise(x * 3, y * 3 + 2, z * 3));
    if (st > 0.8) c.lerp(fio, 0.85);
    const h = hq(x, y, z, 11);
    if (h > 0.952) c.copy(h > 0.975 ? sal : sal2);
    else if (h < 0.012) c.copy(pim);
    cor[i] = [c.r, c.g, c.b];
    return [x * r, achata(y) * r, z * r];
  });
  const c = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < g.attributes.position.count; i++) { const k = cor[i] ?? [1, 1, 1]; c[3 * i] = k[0]; c[3 * i + 1] = k[1]; c[3 * i + 2] = k[2]; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
let _GC = null, _GM = null;
const GEO_CROSTA = () => (_GC ??= geoCrosta());
const GEO_MASSA = () => (_GM ??= geoMassa());

export const COR_BOL = { cru: '#dcc08f', frito: '#a5652a', ench: '#cdb27e' };
/**
 * Bolinho com origem no ponto de apoio (fundo). aplicar({ empanado 0..1, frito 0..1, encharcado 0..1 }).
 * empanado < 0,5 mostra a massa crua (creme com fiapos); acima disso, a crosta de farinha de rosca.
 */
export class Bolinho {
  constructor(o = {}) {
    const esc = o.esc ?? 1;
    this.rx = BL.rx * esc; this.ry = BL.ry * esc; this.rz = BL.rz * esc;
    this.base = FUNDO * this.ry;
    this.g = grupo();
    this.mC = new THREE.MeshPhysicalMaterial({ color: COR_BOL.cru, vertexColors: true, roughness: 0.75, clearcoat: 0, clearcoatRoughness: 0.3 });
    this.mM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.4 });
    this.crosta = malha(GEO_CROSTA(), this.mC, [0, this.base, 0], undefined, [this.rx, this.ry, this.rz]);
    this.massa = malha(GEO_MASSA(), this.mM, [0, this.base, 0], undefined, [this.rx * 0.97, this.ry * 0.97, this.rz * 0.97]);
    this.g.add(this.crosta, this.massa);
    this.est = '';
    this.aplicar({});
  }
  aplicar({ empanado = 1, frito = 0, encharcado = 0 } = {}) {
    const k = `${empanado > 0.5 ? 1 : 0}|${Math.round(frito * 40)}|${Math.round(encharcado * 40)}`;
    if (k === this.est) return;
    this.est = k;
    this.massa.visible = empanado <= 0.5; this.crosta.visible = empanado > 0.5;
    this.mC.color.set(COR_BOL.cru).lerp(C2.set(COR_BOL.frito), frito).lerp(C2.set(COR_BOL.ench), encharcado);
    this.mC.roughness = lerp(lerp(0.78, 0.4, frito), 0.2, encharcado);
    this.mC.clearcoat = clamp(0.7 * frito + encharcado);
    this.mC.clearcoatRoughness = lerp(0.3, 0.05, encharcado);
    this.mM.clearcoat = lerp(0.15, 1, encharcado); this.mM.clearcoatRoughness = lerp(0.4, 0.05, encharcado);
    this.mM.color.set('#ffffff').lerp(C2.set('#e9d6a8'), 0.5 * encharcado);
  }
  /** ponto local (em fração dos raios, origem no centro) -> mundo */
  mundo(fx, fy, fz) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V1.set(fx * this.rx, this.base + fy * this.ry, fz * this.rz)).toArray(); }
}

// ---------------------------------------------------------------- miolo (metade aberta)
function texMiolo() {
  return canvasTex(512, 512, (x, w, h) => {
    const r = rng(79);
    const cx = w / 2, cy = h / 2, R = w / 2;
    // base creme de batata com bacalhau, com sombreado fofo
    const gr = x.createRadialGradient(cx, cy * 0.9, R * 0.1, cx, cy, R);
    gr.addColorStop(0, '#f3e6c0'); gr.addColorStop(0.75, '#ead8a8'); gr.addColorStop(0.9, '#dcc087'); gr.addColorStop(0.95, '#b97a32'); gr.addColorStop(1, '#8a4c18');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.85;
      x.fillStyle = r() < 0.5 ? `rgba(255,248,226,${0.25 + 0.3 * r()})` : `rgba(196,165,105,${0.15 + 0.2 * r()})`;
      x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6 + 16 * r(), 4 + 8 * r(), r() * 3, 0, 7); x.fill();
    }
    // fiapos de bacalhau (lascas brancas com sombra)
    for (let i = 0; i < 40; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.78;
      const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d, ang = r() * 3.14, L = 26 + 40 * r();
      const c0 = [px - Math.cos(ang) * L / 2, py - Math.sin(ang) * L / 2], c1 = [px + Math.cos(ang) * L / 2, py + Math.sin(ang) * L / 2];
      const bend = (r() - 0.5) * 18;
      for (const [cor, lw, off] of [['rgba(150,118,72,0.7)', 10 + 5 * r(), 3], ['#fffdf6', 7 + 5 * r(), 0]]) {
        x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round';
        x.beginPath(); x.moveTo(c0[0] + off, c0[1] + off); x.quadraticCurveTo(px + bend + off, py - bend + off, c1[0] + off, c1[1] + off); x.stroke();
      }
    }
    // salsinha picada
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.82;
      x.fillStyle = r() < 0.5 ? '#3b8a2a' : '#2b6f20';
      x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 5 + 7 * r(), 3 + 4 * r(), r() * 3, 0, 7); x.fill();
    }
    // pimenta
    for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.85; x.fillStyle = '#2a221c'; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.2 + 1.6 * r(), 0, 7); x.fill(); }
    // furinhos de ar (miolo leve)
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.8; x.fillStyle = 'rgba(150,118,70,0.35)'; x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2 + 4 * r(), 1.5 + 2.5 * r(), r() * 3, 0, 7); x.fill(); }
  }).tex;
}
let _texMiolo = null;
/**
 * Metade do bolinho frito: lado -1 guarda x <= 0 (face do corte virada para +x); lado 1 guarda x >= 0 (face para -x).
 * Origem no fundo, como o Bolinho. aplicar(frito) igual ao Bolinho.
 */
export class MeioBolinho {
  constructor(lado = -1) {
    this.lado = lado;
    const { rx, ry, rz } = BL;
    this.base = FUNDO * ry;
    this.g = grupo();
    const geo = GEO_CROSTA().clone();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const xx = p.getX(i); if (xx * lado < 0.02) p.setX(i, lado * 0.02); }
    geo.computeVertexNormals();
    this.mC = new THREE.MeshPhysicalMaterial({ color: COR_BOL.frito, vertexColors: true, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.3 });
    this.g.add(malha(geo, this.mC, [0, this.base, 0], undefined, [rx, ry, rz]));
    // face do corte: anel subdividido, levemente fofo
    const fg = new THREE.RingGeometry(0.0, 1, 56, 12);
    const fp = fg.attributes.position;
    const yc = (1 - FUNDO) / 2;               // centro da seção (o fundo é achatado)
    const ay = ((1 + FUNDO) / 2) * 0.97, az = 0.97;
    // (u, v) do anel -> plano x = lado·0,02·rx; a face sai um pouco para fora (sentido -lado) e fica fofa no meio.
    // z = lado·u deixa a normal do anel (+z) virada para -lado em x.
    for (let i = 0; i < fp.count; i++) {
      const u = fp.getX(i), v = fp.getY(i);
      const rr = Math.hypot(u, v);
      const fofo = (vnoise(u * 6 + 2, v * 6, 1.3) - 0.35) * 0.05 * (1 - rr ** 4) + 0.06 * (1 - rr * rr);
      fp.setXYZ(i, lado * (0.02 * rx - 0.0004 - fofo * rx), (yc + v * ay) * ry, lado * u * az * rz);
    }
    fg.computeVertexNormals();
    _texMiolo ??= texMiolo();
    this.mF = new THREE.MeshPhysicalMaterial({ map: _texMiolo, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.5, side: THREE.DoubleSide });
    this.face = malha(fg, this.mF, [0, this.base, 0]);
    this.g.add(this.face);
  }
  /** ponto do centro da face (mundo) */
  centroFace() { this.g.updateMatrixWorld(true); return this.g.localToWorld(V1.set(-this.lado * 0.04 * BL.rx, this.base + 0.15 * BL.ry, 0)).toArray(); }
}

// ================================================================ pedaços instanciados (lisos)
const superElip = (p, seg) => deformar(new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), (x, y, z) => {
  const L = Math.pow(Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p, 1 / p);
  const k = 0.5 / Math.max(1e-6, L);
  return [x * k, y * k, z * k];
});
/** lasca de bacalhau: comprida, achatada, levemente curva e fibrosa */
export const GEO_LASCA = deformar(new THREE.SphereGeometry(1, 22, 14), (x, y, z) => {
  const fib = 0.1 * Math.sin(z * 26 + x * 4) + 0.18 * (vnoise(x * 3 + 1, y * 3, z * 3) - 0.5);
  const larg = 0.55 + 0.25 * Math.sin(x * 2.2 + 1);   // mais larga numa ponta (lasca que se solta em folhas)
  return [x * (1 + 0.15 * (vnoise(x * 2, y * 2 + 3, z * 2) - 0.5)), (y * 0.2 + 0.1 * x * x - 0.05 * z * z) * (1 + fib), z * larg * (1 + 0.6 * fib)];
});
/** pedaço de massa (lisinho, irregular) */
export const GEO_PEDACO = deformar(new THREE.IcosahedronGeometry(1, 3), (x, y, z) => {
  const k = 1 + 0.28 * (vnoise(x * 1.8 + 5, y * 1.8, z * 1.8) - 0.5) + 0.1 * (vnoise(x * 5, y * 5, z * 5 + 2) - 0.5);
  return [x * k, y * k * 0.8, z * k];
});
/** farelo (grumo pequeno) */
export const GEO_FARELO = deformar(new THREE.IcosahedronGeometry(1, 1), (x, y, z) => { const k = 1 + 0.35 * (hq(x, y, z, 9) - 0.5); return [x * k, y * k * 0.75, z * k]; });
/** cubinho de quinas arredondadas (cebola, alho) */
export const GEO_CUBINHO = superElip(5, 4);
/** pedaço de batata descascada (bloco de quinas bem arredondadas) */
export const GEO_BATATA = deformar(superElip(3.2, 8), (x, y, z) => { const k = 1 + 0.05 * (vnoise(x * 3 + 1, y * 3, z * 3) - 0.5); return [x * k, y * k, z * k]; });
/** salsinha picada (folhinha) */
export const GEO_FOLHA = deformar(new THREE.IcosahedronGeometry(1, 1), (x, y, z) => [x * (1.3 + 0.3 * Math.sin(z * 5)), y * 0.18, z * 0.45 * (1 + 0.4 * Math.sin(x * 4))]);
/** grão (pimenta, farinha de rosca) */
export const GEO_GRAO = new THREE.IcosahedronGeometry(1, 1);

/**
 * n pedaços instanciados com cor por instância e material físico (brilho opcional).
 * set(fn): fn(i) -> null | [x, y, z, s, sy?, sz?, rx?, ry?, rz?]. tingir(cor, k) mistura as cores com `cor`.
 */
export class Pedacos {
  constructor(pai, n, geo, cores, o = {}) {
    this.n = n;
    this.mt = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: o.rug ?? 0.5, clearcoat: o.cc ?? 0, clearcoatRoughness: o.ccr ?? 0.25 });
    this.m = instanciado(geo, this.mt, n, o.sombra ?? true);
    this.m.renderOrder = o.ordem ?? 0;
    const r = rng(o.semente ?? n * 3 + 1);
    this.base = Array.from({ length: n }, () => cores[Math.floor(r() * cores.length)]);
    this.chave = '';
    this.tingir(null, 0);
    pai.add(this.m);
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  set(fn) {
    for (let i = 0; i < this.n; i++) {
      const r = fn(i);
      if (!r) { this.m.setMatrixAt(i, ZERO); continue; }
      poe(this.m, i, r[0], r[1], r[2], r[3], r[4] ?? r[3], r[5] ?? r[3], qEuler(r[6] ?? 0, r[7] ?? 0, r[8] ?? 0, 'YXZ', Q1));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  tingir(cor, k) {
    k = Math.round(clamp(k) * 24) / 24;
    const ch = `${cor}|${k}`;
    if (ch === this.chave) return;
    this.chave = ch;
    for (let i = 0; i < this.n; i++) {
      C1.set(this.base[i]);
      if (cor && k > 0) C1.lerp(C2.set(cor), k);
      this.m.setColorAt(i, C1);
    }
    this.m.instanceColor.needsUpdate = true;
  }
}
export const COR_LASCA = ['#f6f1e6', '#efe6d4', '#f9f5ec', '#e9dcc4', '#f3e9da'];

// ================================================================ bolhas de fritura
/** Anel de bolhinhas em volta de cada foco { c: [x,y,z] (na superfície do óleo), r, k, ex (achata em x) }. */
export class BolhasOleo {
  constructor(cena, n = 150) {
    this.n = n;
    this.m = instanciado(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#fff2c8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.78, depthWrite: false }), n);
    this.m.renderOrder = 7;
    cena.add(this.m);
  }
  set(t, focos, tam = 0.0034) {
    const nf = focos.length;
    for (let i = 0; i < this.n; i++) {
      const fo = nf ? focos[i % nf] : null;
      if (!fo || fo.k < 0.02) { this.m.setMatrixAt(i, ZERO); continue; }
      const j = Math.floor(i / Math.max(1, nf));
      const vel = 1.6 + 1.3 * Math.abs(ruido(i, 3));
      const ph = t * vel + Math.abs(ruido(i, 4)) * 0.9 + j * 0.37;
      const f = frac(ph), ciclo = Math.floor(ph);
      const a = j * 2.39996 + ciclo * 1.3 + ruido(i, 5) * 0.5;
      const rr = fo.r * (0.95 + 0.4 * Math.abs(ruido(i + ciclo * 7, 6))) + 0.003 * f;
      const s = tam * fo.k * (0.45 + 0.9 * Math.abs(ruido(i + ciclo * 3, 7))) * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.1)), 0.6);
      poe(this.m, i, fo.c[0] + Math.cos(a) * rr * (fo.ex ?? 1), fo.c[1] + s * 0.25, fo.c[2] + Math.sin(a) * rr, s, s * 0.7, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ pano que vira trouxinha
/** Pano quadrado (lado L) deitado em y = 0, centro na origem. set({ fecha, torce, aperta }). */
export class Trouxa {
  constructor(material, L = 0.3, Rs = 0.05) {
    const geo = new THREE.PlaneGeometry(1, 1, 32, 32).rotateX(-Math.PI / 2);
    this.base = geo.attributes.position.array.slice();
    this.m = new THREE.Mesh(geo, material);
    this.m.castShadow = true; this.m.receiveShadow = true;
    this.L = L; this.Rs = Rs;
    this.topoY = 0;
    this.set({});
  }
  set({ fecha = 0, torce = 0, aperta = 0, t = 0 } = {}) {
    const p = this.m.geometry.attributes.position;
    const { L } = this;
    const Rs = this.Rs * (1 + 0.1 * aperta), hS = 1 - 0.2 * aperta;
    const th0 = Math.PI * 0.86, rN = 0.76;
    let topo = 0;
    for (let i = 0; i < p.count; i++) {
      const u = this.base[3 * i], v = this.base[3 * i + 2];
      const r = Math.max(Math.abs(u), Math.abs(v)) * 2;
      let phi = Math.atan2(v, u);
      let rad, y;
      if (r <= rN) { const th = (r / rN) * th0; rad = Rs * Math.sin(th); y = Rs * (1 - Math.cos(th)) * hS; }
      else {
        const s = (r - rN) / (1 - rN);
        rad = Rs * Math.sin(th0) * (1 - 0.7 * s);
        y = Rs * (1 - Math.cos(th0)) * hS + s * Rs * 1.1;
        phi += torce * s * 2.6;
      }
      rad *= 1 + 0.09 * Math.sin(phi * 9 + r * 4 + t * 0.5) * Math.min(1, r * 1.4);
      const k = clamp((fecha - (1 - r) * 0.3) / 0.7);
      const kk = k * k * (3 - 2 * k);
      const fx = u * L, fz = v * L, fy = 0.0015 + 0.002 * Math.sin(u * 30) * Math.sin(v * 27);
      const sx = rad * Math.cos(phi), sz = rad * Math.sin(phi);
      const yy = lerp(fy, y, kk) + 0.04 * Math.sin(Math.PI * kk) * r;
      p.setXYZ(i, lerp(fx, sx, kk), yy, lerp(fz, sz, kk));
      if (yy > topo) topo = yy;
    }
    p.needsUpdate = true;
    this.m.geometry.computeVertexNormals();
    this.topoY = topo;
  }
}

// ================================================================ geladeira (cópia da Geladeira77, ep. 77)
/** Geladeira (L x A x P): compartimento de cima (porta abre para a direita) e gaveta de congelador embaixo, que
 *  desliza para a frente (abrirC). fundoGaveta() e puxadorC() devolvem pontos do mundo. */
export class Geladeira79 {
  constructor(L = 0.8, A = 1.85, P = 0.68) {
    const g = (this.g = grupo());
    this.L = L; this.A = A; this.P = P;
    const COR = mat('#a7dcef', { rugosidade: 0.35 });
    const DENTRO = mat('#eef8ff', { rugosidade: 0.5, emissivo: '#fffbe8', brilho: 0.3 });
    const GELO = mat('#e8f6ff', { rugosidade: 0.35, emissivo: '#cfeaff', brilho: 0.35 });
    const e = 0.03;
    const yF = 0.64;
    this.yF = yF;
    g.add(malha(new THREE.BoxGeometry(L, A, e), COR, [0, A / 2, -P / 2 + e / 2]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(e, A, P), COR, [s * (L / 2 - e / 2), A / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, e, P), COR, [0, A - e / 2, 0]), malha(new THREE.BoxGeometry(L, 0.06, P), COR, [0, 0.03, 0]));
    g.add(malha(new THREE.BoxGeometry(L, 0.04, P), COR, [0, yF - 0.02, 0]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, A - yF - e, 0.004), DENTRO, [0, (A - e + yF) / 2, -P / 2 + e + 0.002]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.004, A - yF - e, P - e), DENTRO, [s * (L / 2 - e - 0.002), (A - e + yF) / 2, e / 2]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.004, P - e), DENTRO, [0, A - e - 0.002, e / 2]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.012, P - 0.06), mat('#eaf8ff', { rugosidade: 0.2, emissivo: '#dff3ff', brilho: 0.45 }), [0, 0.95, -0.01]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.03, 0.012), mat('#7fc4e6', { rugosidade: 0.3 }), [0, 0.95, P / 2 - 0.04]));
    g.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), mat('#ffffff'), [-0.24, yF + 0.1, -0.14]));
    g.add(malha(new THREE.SphereGeometry(0.05, 10, 8), mat('#ff4b3a', { rugosidade: 0.4 }), [0.24, yF + 0.05, -0.12]));
    g.add(malha(new THREE.SphereGeometry(0.045, 10, 8), mat('#3fbf5f', { rugosidade: 0.4 }), [0.13, yF + 0.045, -0.17]));
    g.add(malha(new THREE.BoxGeometry(0.14, 0.09, 0.12), mat('#ffd23f', { rugosidade: 0.5 }), [0.24, 0.95 + 0.05, -0.17]));
    this.porta = grupo([], [L / 2, yF - 0.04, P / 2]);
    this.porta.add(malha(new THREE.BoxGeometry(L, A - yF + 0.04, 0.05), COR, [-L / 2, (A - yF + 0.04) / 2, 0.025]));
    this.porta.add(malha(new THREE.BoxGeometry(0.03, 0.36, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [-L + 0.07, 0.45, 0.07]));
    for (const [x, y, c] of [[-0.2, 0.75, '#ff4b3a'], [-0.3, 0.68, '#ffd23f'], [-0.24, 0.4, '#3fbf5f']]) this.porta.add(malha(new THREE.BoxGeometry(0.07, 0.07, 0.02), mat(c), [x, y, 0.06]));
    g.add(this.porta);
    this.gaveta = grupo();
    const yB = 0.3, yT = 0.58;
    this.yB = yB;
    this.gaveta.add(malha(new THREE.BoxGeometry(L - 0.01, yF - 0.1, 0.05), COR, [0, 0.06 + (yF - 0.1) / 2, P / 2 + 0.025]));
    this.gaveta.add(malha(new THREE.BoxGeometry(0.4, 0.03, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [0, yF - 0.09, P / 2 + 0.07]));
    const floco = (x, y) => { for (let i = 0; i < 3; i++) this.gaveta.add(malha(new THREE.BoxGeometry(0.1, 0.012, 0.01), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.2 }), [x, y, P / 2 + 0.053], [0, 0, (i * Math.PI) / 3])); };
    floco(0, 0.27);
    const wb = L - 0.1, db = P - 0.08;
    this.gaveta.add(malha(new THREE.BoxGeometry(wb, 0.012, db), GELO, [0, yB, -0.01]));
    for (const s of [-1, 1]) this.gaveta.add(malha(new THREE.BoxGeometry(0.012, yT - yB, db), GELO, [s * wb / 2, (yB + yT) / 2, -0.01]));
    this.gaveta.add(malha(new THREE.BoxGeometry(wb, yT - yB, 0.012), GELO, [0, (yB + yT) / 2, -0.01 - db / 2]));
    for (let i = 0; i < 5; i++) this.gaveta.add(malha(new THREE.BoxGeometry(0.035, 0.03, 0.035), new THREE.MeshStandardMaterial({ color: '#eaf8ff', roughness: 0.1, transparent: true, opacity: 0.8 }), [-wb / 2 + 0.04 + 0.03 * (i % 2), yB + 0.02, -db / 2 + 0.05 + 0.04 * i], [0, i * 0.7, 0]));
    for (const s of [-1, 1]) this.gaveta.add(malha(new THREE.BoxGeometry(0.02, 0.012, db), mat('#ffffff', { rugosidade: 0.6, emissivo: '#ffffff', brilho: 0.15 }), [s * wb / 2, yT, -0.01]));
    g.add(this.gaveta);
    this.abrirC(0);
  }
  abrir(k) { this.porta.rotation.y = 2.1 * clamp(k); }
  abrirC(k) { this.gaveta.position.z = 0.5 * clamp(k); }
  fundoGaveta() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(new THREE.Vector3(0, this.yB + 0.006, -0.01)).toArray(); }
  puxadorC() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(new THREE.Vector3(0, this.yF - 0.09, this.P / 2 + 0.1)).toArray(); }
}

// ================================================================ fósforo que acende
const GEO_CHAMA = (() => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) ** 0.6 + 0.001, u)); }
  return new THREE.LatheGeometry(pts, 10);
})();
/** Palito de fósforo deitado em +x (cabeça na ponta +x). Origem no meio do palito. set(acende 0..1, t). */
export class Fosforo {
  constructor() {
    const g = (this.g = grupo());
    const L = 0.052;
    this.L = L;
    g.add(malha(new THREE.BoxGeometry(L, 0.0028, 0.0028), mat('#ecd3a0', { rugosidade: 0.8 })));
    this.mCab = matDin('#c3261c', { rugosidade: 0.55, liso: true });
    this.cab = malha(new THREE.SphereGeometry(0.0034, 14, 10), this.mCab, [L / 2 + 0.002, 0, 0], undefined, [1.45, 1, 1]);
    g.add(this.cab);
    const m = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false });
    this.chama = grupo([], [L / 2 + 0.003, 0.0, 0]);
    this.camadas = [['#e8321e', 0.75, 1.0], ['#ff8a1c', 0.88, 0.72], ['#ffe14a', 0.95, 0.45], ['#fffbe0', 0.9, 0.22]].map(([c, op, e], k) => {
      const l = malha(GEO_CHAMA, m(c, op)); l.castShadow = false; l.renderOrder = 8 + k; l.userData.e = e;
      this.chama.add(l); return l;
    });
    this.halo = malha(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffb84a', toneMapped: false, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.halo.castShadow = false; this.halo.renderOrder = 12;
    this.chama.add(this.halo);
    g.add(this.chama);
    this.set(0, 0);
  }
  set(acende, t) {
    const k = clamp(acende);
    this.chama.visible = k > 0.01;
    const fl = 1 + 0.16 * Math.sin(t * 23) + 0.1 * Math.sin(t * 37 + 1);
    this.camadas.forEach((l, i) => {
      const e = l.userData.e;
      const w = 0.011 * e * (0.6 + 0.4 * k), h = 0.03 * e * k * fl;
      l.scale.set(w, Math.max(1e-4, h), w);
      l.rotation.set(0, 0, 0.08 * Math.sin(t * 7 + i));
    });
    this.halo.scale.setScalar(0.004 + 0.008 * k * fl);
    this.halo.position.y = 0.01 * k;
    this.mCab.color.set('#c3261c').lerp(C2.set('#2a1a12'), clamp(k * 1.6));
  }
}

// ================================================================ utensílios
/** Amassador de batata: grade de baixo em y = 0, cabo em cima. pega no cabo. */
export function amassador() {
  const INOX = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.28 });
  const g = grupo();
  g.add(malha(new THREE.TorusGeometry(0.04, 0.0035, 8, 28), INOX, [0, 0.002, 0], [Math.PI / 2, 0, 0]));
  for (let i = -2; i <= 2; i++) g.add(malha(new THREE.BoxGeometry(0.0045, 0.0045, 0.078 * Math.sqrt(1 - (i * 0.016 / 0.04) ** 2)), INOX, [i * 0.016, 0.002, 0]));
  for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 6), INOX, [s * 0.03, 0.05, 0], [0, 0, -s * 0.28]));
  g.add(malha(new THREE.CapsuleGeometry(0.011, 0.07, 4, 10), mat('#d7261e', { rugosidade: 0.5 }), [0, 0.105, 0], [0, 0, Math.PI / 2]));
  g.userData.pega = [0, 0.105, 0];
  return g;
}
/** Moedor de pimenta de madeira: bico em y = 0; topo gira (set(giro)). pega no corpo. */
export function moedor() {
  const MAD = mat('#5a3418', { rugosidade: 0.45 });
  const g = grupo([malha(new THREE.LatheGeometry([[0, 0], [0.016, 0], [0.02, 0.012], [0.017, 0.05], [0.02, 0.085], [0.018, 0.095], [0, 0.095]].map(([a, b]) => new THREE.Vector2(a, b)), 16), MAD)]);
  const topo = grupo([malha(new THREE.SphereGeometry(0.016, 14, 10), MAD, [0, 0.008, 0], undefined, [1, 0.8, 1]), malha(new THREE.SphereGeometry(0.005, 8, 6), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 }), [0, 0.022, 0])], [0, 0.095, 0]);
  g.add(topo);
  g.userData = { pega: [0.02, 0.05, 0], topo };
  return g;
}
/** Prato raso branco com borda vermelha (r). */
export function pratoRaso(r = 0.11) {
  const perfil = [[0, 0], [0.6, 0], [0.7, 0.008], [0.95, 0.024], [1, 0.03], [0.97, 0.032], [0.74, 0.014], [0, 0.011]].map(([a, b]) => new THREE.Vector2(a * r, b));
  const g = grupo([malha(new THREE.LatheGeometry(perfil, 40), mat('#ffffff', { rugosidade: 0.25, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(r * 0.985, 0.0028, 4, 40), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.031, 0], [Math.PI / 2, 0, 0]));
  g.userData.fundo = 0.011;
  return g;
}
/** Prato fundo com farinha de rosca (superfície granulada dourada). Topo da farinha em userData.topo. */
export function pratoRosca(r = 0.1) {
  const g = pratoRaso(r);
  const fg = new THREE.RingGeometry(0, r * 0.78, 128, 40).rotateX(-Math.PI / 2);
  const p = fg.attributes.position;
  const cor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const rr = Math.hypot(x, z) / (r * 0.78);
    const h = 0.0015 + (1 - rr * rr) * 0.007 + (hq(x * 10, 0.3, z * 10, 4) - 0.5) * 0.0016 + (vnoise(x * 90, 1, z * 90) - 0.5) * 0.002;
    p.setY(i, h);
    const m = 0.82 + 0.3 * hq(x * 10, 0.7, z * 10, 8);
    C1.set('#d9a55a').multiplyScalar(m);
    cor[3 * i] = C1.r; cor[3 * i + 1] = C1.g; cor[3 * i + 2] = C1.b;
  }
  fg.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  fg.computeVertexNormals();
  g.add(malha(fg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), [0, 0.012, 0]));
  // grãos soltos por cima
  const n = 260, rg = rng(9);
  const gr = instanciado(GEO_FARELO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), n, true);
  for (let i = 0; i < n; i++) {
    const a = rg() * 6.283, d = Math.sqrt(rg()) * r * 0.74, rr = d / (r * 0.78);
    poe(gr, i, Math.cos(a) * d, 0.0135 + (1 - rr * rr) * 0.007, Math.sin(a) * d, 0.0016 + 0.0016 * rg(), undefined, undefined, qEuler(rg() * 6, rg() * 6, rg() * 6));
    gr.setColorAt(i, C1.set(rg() < 0.5 ? '#d39a4c' : rg() < 0.5 ? '#e8bd72' : '#b97a35'));
  }
  gr.instanceMatrix.needsUpdate = true;
  g.add(gr);
  g.userData.topo = 0.012 + 0.0085;
  return g;
}
/** Tigela de vidro (boca em y = A) com água; agua(k) muda o nível. */
export function tigelaVidro(R = 0.09, A = 0.07) {
  const g = grupo();
  const perf = [[0, 0], [R * 0.62, 0], [R * 0.9, A * 0.4], [R, A], [R - 0.005, A], [R * 0.86, A * 0.4], [R * 0.6, 0.006], [0, 0.006]];
  const v = malha(new THREE.LatheGeometry(perf.map(([a, b]) => new THREE.Vector2(a, b)), 40), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.05, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }));
  v.renderOrder = 9; v.castShadow = false;
  g.add(v);
  const mA = new THREE.MeshPhysicalMaterial({ color: '#bfe2ee', roughness: 0.04, transparent: true, opacity: 0.42, depthWrite: false, clearcoat: 1 });
  const ag = malha(new THREE.CylinderGeometry(1, 1, 1, 40), mA);
  ag.renderOrder = 8; ag.castShadow = false;
  g.add(ag);
  g.userData = {
    R, A, mA,
    agua(k) {
      const h = Math.max(0.001, (A - 0.012) * clamp(k));
      ag.visible = k > 0.01;
      const rTop = lerp(R * 0.62, R * 0.98, h / A);
      ag.scale.set(lerp(R * 0.62, rTop, 0.6) - 0.004, h, lerp(R * 0.62, rTop, 0.6) - 0.004);
      ag.position.y = 0.006 + h / 2;
      return 0.006 + h;
    },
    pega: [R + 0.005, A * 0.85, 0],
  };
  g.userData.agua(0.8);
  return g;
}
/** Tigela grande (boca em y = A, raio R). */
export function tigelaGrande(R = 0.13, A = 0.085, cor = '#ffffff') {
  const perfil = [[0, 0], [R * 0.5, 0], [R * 0.85, A * 0.35], [R, A], [R - 0.006, A], [R * 0.82, A * 0.36], [R * 0.46, 0.008], [0, 0.008]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 48), mat(cor, { rugosidade: 0.3, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(R - 0.003, 0.003, 6, 48), mat('#d7261e', { rugosidade: 0.4 }), [0, A, 0], [Math.PI / 2, 0, 0]));
  g.userData = { R, A, pega: [R + 0.005, A * 0.8, 0] };
  return g;
}
/** Bandeja de alumínio (topo do fundo em y = 0.004). */
export function bandeja(L = 0.34, P = 0.24) {
  const M = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.32 });
  const g = grupo([malha(new THREE.BoxGeometry(L, 0.004, P), M, [0, 0.002, 0])]);
  for (const s of [-1, 1]) { g.add(malha(new THREE.BoxGeometry(L, 0.018, 0.004), M, [0, 0.009, s * P / 2])); g.add(malha(new THREE.BoxGeometry(0.004, 0.018, P), M, [s * L / 2, 0.009, 0])); }
  g.userData = { L, P, topo: 0.004 };
  return g;
}

/** Monte de purê na tigela (base em y 0, raio 1, altura 1), com duas tintas: lisa e com salsinha. */
export class MonteMassa {
  constructor(pai) {
    const geo = deformar(new THREE.SphereGeometry(1, 72, 26, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => {
      const a = Math.atan2(z, x), r = Math.hypot(x, z);
      const k = 1 + 0.05 * Math.sin(4 * a + 0.4) * Math.sin(Math.PI * y) + 0.035 * Math.sin(11 * a + 2) * y;
      const bol = 0.1 * (vnoise(x * 3 + 2, y * 3, z * 3) - 0.5) * y + 0.06 * (vnoise(x * 8, y * 8 + 1, z * 8) - 0.5) * y;
      return [x * k, y * (1 + 0.08 * Math.sin(5 * a + r * 9)) + bol, z * k];
    });
    const p = geo.attributes.position;
    this.cA = new Float32Array(p.count * 3); this.cB = new Float32Array(p.count * 3);
    const base = new THREE.Color('#e9d39a'), fio = new THREE.Color('#f7f0dc'), sal = new THREE.Color('#3b8a2a'), pim = new THREE.Color('#2a221c');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      C1.copy(base).multiplyScalar(0.92 + 0.14 * vnoise(x * 5, y * 5, z * 5));
      if (Math.sin(x * 26 + z * 7 + 6 * vnoise(x * 3, y * 3 + 2, z * 3)) > 0.78) C1.lerp(fio, 0.8);
      this.cA[3 * i] = C1.r; this.cA[3 * i + 1] = C1.g; this.cA[3 * i + 2] = C1.b;
      const h = hq(x, y, z, 13);
      if (h > 0.93) C1.copy(sal).multiplyScalar(0.85 + 0.3 * hq(x, y, z, 2)); else if (h < 0.015) C1.copy(pim);
      this.cB[3 * i] = C1.r; this.cB[3 * i + 1] = C1.g; this.cB[3 * i + 2] = C1.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.cA), 3));
    this.mt = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 });
    this.m = malha(geo, this.mt);
    pai.add(this.m);
    this.k = -1;
  }
  /** mistura 0..1: lisa -> com salsinha e pimenta */
  tinta(k) {
    k = Math.round(clamp(k) * 16) / 16;
    if (k === this.k) return;
    this.k = k;
    const c = this.m.geometry.attributes.color;
    for (let i = 0; i < c.array.length; i++) c.array[i] = lerp(this.cA[i], this.cB[i], k);
    c.needsUpdate = true;
  }
}

/** Ramo de salsinha (folhas lisas em três lóbulos e talos finos), base na origem. */
export function ramoSalsinha(seed = 1, esc = 1) {
  const r = rng(seed * 17 + 3);
  const g = grupo();
  const TALO = mat('#3f7f2c', { rugosidade: 0.6 });
  const F = new THREE.MeshPhysicalMaterial({ color: '#2a6a1e', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const F2 = new THREE.MeshPhysicalMaterial({ color: '#357a26', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const folha = deformar(new THREE.SphereGeometry(1, 16, 8), (x, y, z) => { const a = Math.atan2(z, x); const k = 1 + 0.22 * Math.cos(3 * a) + 0.12 * Math.abs(Math.sin(9 * a)); return [x * k * 1.2, y * 0.15, z * k * 0.75]; });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r() * 0.6, L = (0.012 + 0.008 * r()) * esc;
    const fim = [Math.cos(a) * L, 0.01 * esc + 0.006 * r() * esc, Math.sin(a) * L];
    const talo = malha(new THREE.CylinderGeometry(0.0012 * esc, 0.0016 * esc, 1, 5), TALO);
    talo.position.set(fim[0] / 2, fim[1] / 2 + 0.002, fim[2] / 2);
    talo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...fim).normalize());
    talo.scale.set(1, Math.hypot(...fim), 1);
    g.add(talo);
    for (let j = 0; j < 3; j++) {
      const b = a + (j - 1) * 0.7;
      const s = (0.0075 + 0.003 * r()) * esc;
      g.add(malha(folha, j % 2 ? F2 : F, [fim[0] + Math.cos(b) * s * 0.9, fim[1] + 0.002 * j, fim[2] + Math.sin(b) * s * 0.9], [r() * 0.5 - 0.25, -b, r() * 0.4 - 0.2], [s, s, s]));
    }
  }
  return g;
}
/** Gomo de limão taiti (deitado, polpa pra cima-frente). */
export function gomoLimao(R = 0.026) {
  const g = grupo();
  const casca = new THREE.MeshPhysicalMaterial({ color: '#4a9a2e', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
  const polpa = new THREE.MeshPhysicalMaterial({ color: '#d6e98a', roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  // quarto de esfera alongada: casca por fora, duas faces de polpa
  const ang = Math.PI / 2;
  const geoC = new THREE.SphereGeometry(R, 24, 16, 0, ang, 0, Math.PI);
  g.add(malha(geoC, casca, [0, 0, 0], undefined, [1, 1, 1.5]));
  const face = (rotY) => {
    const sh = new THREE.Shape(); sh.absarc(0, 0, R * 0.97, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(0, -R * 0.97);
    const m = malha(new THREE.ShapeGeometry(sh, 20), polpa);
    m.rotation.y = rotY; m.scale.set(1, 1, 1);
    return m;
  };
  const f1 = face(-Math.PI / 2); f1.scale.set(1.5, 1, 1); g.add(f1);
  const f2 = face(Math.PI); g.add(f2);
  g.add(malha(new THREE.CylinderGeometry(0.0015, 0.0015, R * 1.9, 5), mat('#f4f8d6', { rugosidade: 0.3 }), [0.001, 0, 0.001]));
  return g;
}

// ================================================================ fogo em línguas de chama em camadas (do ep. 78)
const GEO_LINGUA = (() => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) ** 0.6 + 0.001, u)); }
  return new THREE.LatheGeometry(pts, 8);
})();
/** n línguas em volta da boca: vermelho por fora, laranja no meio, amarelo no miolo. corte: quanto as do lado da
 *  câmera abaixam (1 = somem; em close de cima só aparecem as dos lados e as de trás, nunca "bolinhas"). */
export class Fogo79 {
  constructor(cena, n = 16) {
    this.n = n;
    const m = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, transparent: true, opacity: op, depthWrite: false });
    this.camadas = [['#e8321e', 0.8, 1.0], ['#ff8a1c', 0.9, 0.72], ['#ffe14a', 0.95, 0.45]].map(([c, op, e], k) => {
      const im = instanciado(GEO_LINGUA, m(c, op), n);
      im.renderOrder = 5 + k;
      cena.add(im);
      return { im, e };
    });
  }
  set(centro, raio, nivel, t, dirCam = [0, 1], corte = 0.55) {
    const on = nivel > 0.01;
    const dl = Math.hypot(dirCam[0], dirCam[1]) || 1;
    for (const { im, e } of this.camadas) {
      for (let i = 0; i < this.n; i++) {
        if (!on) { im.setMatrixAt(i, ZERO); continue; }
        const a = (i / this.n) * Math.PI * 2 + 0.13;
        const ca = Math.cos(a), sa = Math.sin(a);
        const frente = clamp((ca * dirCam[0] + sa * dirCam[1]) / dl);
        const fl = 1 + 0.22 * Math.sin(t * 19 + i * 2.3) + 0.12 * Math.sin(t * 31 + i * 1.1);
        const h = 0.11 * nivel * fl * e * (1 - corte * frente);
        if (h < 0.004) { im.setMatrixAt(i, ZERO); continue; }
        const w = 0.034 * e * (0.7 + 0.3 * nivel);
        const sway = 0.15 * Math.sin(t * 7 + i);
        poe(im, i, centro[0] + ca * raio, centro[1], centro[2] + sa * raio, w, h, w, qEuler(sway * 0.5 + 0.25 * sa, 0, sway * 0.5 - 0.25 * ca));
      }
      im.instanceMatrix.needsUpdate = true;
    }
  }
}

/** Superfície do óleo quente: dourado mais claro no meio, âmbar perto da parede, com reflexos suaves. */
export function texOleo(frio = false) {
  return canvasTex(512, 512, (x, w, h) => {
    const g = x.createRadialGradient(w * 0.46, h * 0.44, w * 0.04, w / 2, h / 2, w / 2);
    if (frio) { g.addColorStop(0, '#f7e3a6'); g.addColorStop(0.7, '#efd58a'); g.addColorStop(1, '#d8b866'); }
    else { g.addColorStop(0, '#ffd463'); g.addColorStop(0.45, '#f6b937'); g.addColorStop(0.85, '#dc9620'); g.addColorStop(1, '#b97412'); }
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = rng(31);
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28, d = (0.1 + 0.32 * r()) * w;
      x.strokeStyle = `rgba(255,246,200,${0.12 + 0.12 * r()})`; x.lineWidth = 3 + 6 * r(); x.lineCap = 'round';
      x.beginPath(); x.arc(w / 2, h / 2, d, a, a + 0.4 + 0.6 * r()); x.stroke();
    }
  }).tex;
}
