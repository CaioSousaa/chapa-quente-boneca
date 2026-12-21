// Ep. 83 (Natal 13/20, chester assado): peças do prato. Tudo é função pura de t.
// - Chester: ave de verdade (corpo com peito em dois gomos e sulco do osso, coxas, sobrecoxas e asas dobradas),
//   pescoço em +x, cauda em -x, base em y 0. Estados de pele (congelado na embalagem, cru, marinado, assado pálido,
//   dourado brilhante com reflexo), tempero na pele, cristais de gelo e a coxa do lado +z que abre na junta
//   (`abre` 0..1), mostrando a carne por dentro (crua rosada com caldo rosado, ou cozida branca e úmida).
// - FatiaPeito (carne branca úmida com a borda de pele dourada), Termometro digital (sonda + visor), alecrim,
//   cacho de uva, LiqMarinada (o liquidificador do ep. 78 com cebola, alho e suco, e o purê laranja da marinada),
//   Germes (bactérias verdes que espirram da pia).
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';
import { Liquidificador78 } from './pecas78.js';

const UP = new THREE.Vector3(0, 1, 0);
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const fis = (cor, o = {}) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: o.r ?? 0.4, metalness: 0, clearcoat: o.cc ?? 0, clearcoatRoughness: o.ccr ?? 0.2, transparent: o.op !== undefined, opacity: o.op ?? 1, side: o.dupla ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.dw ?? true });

/** Junta as normais de vértices na mesma posição (costura e polos da esfera ficam lisos). */
function suavizar(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const mapa = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
    let e = mapa.get(k);
    if (!e) { e = { x: 0, y: 0, z: 0, ids: [] }; mapa.set(k, e); }
    e.x += n.getX(i); e.y += n.getY(i); e.z += n.getZ(i); e.ids.push(i);
  }
  for (const e of mapa.values()) {
    if (e.ids.length < 2) continue;
    const l = Math.hypot(e.x, e.y, e.z) || 1;
    for (const i of e.ids) n.setXYZ(i, e.x / l, e.y / l, e.z / l);
  }
  n.needsUpdate = true;
  return geo;
}
/** Esfera deformada por f(ux,uy,uz) -> [x,y,z], com a costura virada para baixo (rotZ) e normais lisas. */
function esferaF(f, seg = 48, anel = 32, rotZ = true) {
  const g = new THREE.SphereGeometry(1, seg, anel);
  if (rotZ) g.rotateZ(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const r = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, r[0], r[1], r[2]); }
  g.computeVertexNormals();
  return suavizar(g);
}

// ================================================================ chester
export const CHS = { L: 0.15, W: 0.112, Y0: 0.072, HT: 0.088, HB: 0.075 };
/** Corpo: ponto da esfera unitária -> ponto local (base y 0, pescoço +x, cauda -x). */
export function corpoF(ux, uy, uz, inf = 1) {
  const taper = 1 - 0.24 * Math.max(0, ux) ** 2 - 0.05 * Math.max(0, -ux) ** 3;
  const X = CHS.L * ux * inf;
  let Z = CHS.W * uz * taper * inf;
  let Y;
  if (uy >= 0) {
    const sulco = 1 - 0.1 * Math.exp(-((uz / 0.2) ** 2)) * ss(-0.75, 0.05, ux) * uy;      // sulco do osso do peito
    const gomo = 1 + 0.06 * Math.exp(-(((Math.abs(uz) - 0.42) / 0.25) ** 2)) * uy;          // os dois gomos do peito
    Y = CHS.Y0 + CHS.HT * uy * sulco * gomo * (1 - 0.26 * Math.max(0, ux) ** 2) * inf;
  } else {
    Y = Math.max(0.002, CHS.Y0 + CHS.HB * uy * inf);
    Z *= 1 - 0.12 * uy * uy;
  }
  return [X, Y, Z];
}
// pernas (coordenadas locais do chester, lado s = +1 / -1)
const COXA = { c: [-0.035, 0.07, 0.097], r: [0.074, 0.054, 0.05] };   // sobrecoxa
const JOELHO = [-0.098, 0.096, 0.106], PONTA = [-0.2, 0.128, 0.045];   // coxa (drumstick)
const PIVO = [-0.03, 0.018, 0.142];                                      // a perna tomba por cima da borda de baixo/fora
const DIR_JUNTA = new THREE.Vector3(-0.32, 0.1, 0.94).normalize();      // centro da junta no corpo (esfera unitária)

/** Pele (desenho em cinza; a cor vem do material): poros, manchas de dourado, tempero. */
function desenhaPele(x, w, h, o) {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  // dourado: manchas grandes mais fortes no alto (u = 0,5 é o topo do peito)
  if (o.dour > 0.01) {
    // tostado contínuo: mais escuro no alto do peito (u = 0,5), sem bordas duras
    const gr = x.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(120,62,18,0)');
    gr.addColorStop(0.3, `rgba(120,62,18,${(0.1 * o.dour).toFixed(3)})`);
    gr.addColorStop(0.5, `rgba(105,50,14,${(0.3 * o.dour).toFixed(3)})`);
    gr.addColorStop(0.7, `rgba(120,62,18,${(0.1 * o.dour).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(120,62,18,0)');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    // manchas macias (gradiente radial), poucas e fracas
    for (let i = 0; i < 160; i++) {
      const u = 0.5 + 0.5 * ruido(i, 3), v = 0.5 + 0.5 * ruido(i, 4);
      const topo = Math.exp(-(((u - 0.5) / 0.26) ** 2));
      const a = o.dour * (0.04 + 0.1 * topo) * (0.4 + 0.6 * Math.abs(ruido(i, 5)));
      const r = 18 + 40 * Math.abs(ruido(i, 6));
      const rg = x.createRadialGradient(u * w, v * h, 0, u * w, v * h, r);
      rg.addColorStop(0, `rgba(95,45,12,${a.toFixed(3)})`); rg.addColorStop(1, 'rgba(95,45,12,0)');
      x.fillStyle = rg; x.fillRect(u * w - r, v * h - r, 2 * r, 2 * r);
    }
    // pele crocante: pontinhos escuros e bolhinhas claras
    for (let i = 0; i < 1600; i++) {
      const u = 0.5 + 0.5 * ruido(i, 13), v = 0.5 + 0.5 * ruido(i, 14);
      x.fillStyle = ruido(i, 15) > 0.1 ? `rgba(80,40,10,${(0.18 * o.dour).toFixed(3)})` : `rgba(255,236,190,${(0.35 * o.dour).toFixed(3)})`;
      x.beginPath(); x.arc(u * w, v * h, 1.5 + 3 * Math.abs(ruido(i, 16)), 0, Math.PI * 2); x.fill();
    }
  }
  // poros da pele crua
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(150,95,80,${(0.06 + 0.08 * o.cru).toFixed(3)})`;
    x.beginPath(); x.arc((0.5 + 0.5 * ruido(i, 21)) * w, (0.5 + 0.5 * ruido(i, 22)) * h, 1.2 + 1.8 * Math.abs(ruido(i, 23)), 0, Math.PI * 2); x.fill();
  }
  // marinada: páprica e noz-moscada grudadas, pedacinhos de cebola
  if (o.tempero > 0.01) {
    for (let i = 0; i < 1300; i++) {
      const r = ruido(i, 31);
      x.fillStyle = r > 0.45 ? `rgba(160,40,15,${(0.55 * o.tempero).toFixed(3)})` : r > -0.3 ? `rgba(120,60,25,${(0.4 * o.tempero).toFixed(3)})` : `rgba(255,245,220,${(0.5 * o.tempero).toFixed(3)})`;
      x.beginPath(); x.arc((0.5 + 0.5 * ruido(i, 32)) * w, (0.5 + 0.5 * ruido(i, 33)) * h, 1.5 + 2.5 * Math.abs(ruido(i, 34)), 0, Math.PI * 2); x.fill();
    }
  }
}
/** Face da junta (mapa polar: y = 0 no centro/polo, y = yR na borda). o.cozido; o.osso: cabeça do osso no centro. */
function desenhaJunta(x, w, h, o, yR) {
  const cru = !o.cozido;
  const anel = (r0, r1, cor) => { x.fillStyle = cor; x.fillRect(0, r0 * yR, w, (r1 - r0) * yR + 1); };
  x.fillStyle = cru ? '#efa3a6' : '#f4e8d6'; x.fillRect(0, 0, w, h);
  if (o.osso) { anel(0, 0.17, cru ? '#f1e4d4' : '#ead6b8'); anel(0.17, 0.24, cru ? '#c43a4c' : '#d9b48c'); }
  else { anel(0, 0.14, cru ? '#6e1420' : '#c99a6e'); anel(0.14, 0.26, cru ? '#b02a3c' : '#e2c6a2'); }
  // carne: rosa forte perto do osso, mais clara pra fora (ou branca úmida, cozida)
  const g = x.createLinearGradient(0, 0.24 * yR, 0, 0.82 * yR);
  g.addColorStop(0, cru ? '#d9606e' : '#ead8bd'); g.addColorStop(0.45, cru ? '#ec8f97' : '#f6ecdd'); g.addColorStop(1, cru ? '#f4b2ad' : '#f8f0e4');
  x.fillStyle = g; x.fillRect(0, 0.24 * yR, w, 0.58 * yR);
  // fibras irregulares e fracas + manchas de carne (sem cara de rodela de toranja)
  for (let i = 0; i < 40; i++) {
    const xx = (0.5 + 0.5 * ruido(i, 41)) * w;
    x.strokeStyle = cru ? `rgba(170,40,60,${(0.06 + 0.06 * Math.abs(ruido(i, 42))).toFixed(2)})` : `rgba(200,170,130,${(0.1 + 0.06 * Math.abs(ruido(i, 42))).toFixed(2)})`;
    x.lineWidth = 3 + 5 * Math.abs(ruido(i, 43));
    x.beginPath(); x.moveTo(xx, (0.28 + 0.2 * Math.abs(ruido(i, 45))) * yR); x.lineTo(xx + 30 * ruido(i, 44), (0.6 + 0.2 * Math.abs(ruido(i, 46))) * yR); x.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const cx = (0.5 + 0.5 * ruido(i, 47)) * w, cy = (0.28 + 0.52 * Math.abs(ruido(i, 48))) * yR, r = 14 + 30 * Math.abs(ruido(i, 49));
    const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const cor = cru ? (ruido(i, 50) > 0 ? '196,70,88' : '248,190,188') : (ruido(i, 50) > 0 ? '226,204,170' : '252,246,236');
    rg.addColorStop(0, `rgba(${cor},0.35)`); rg.addColorStop(1, `rgba(${cor},0)`);
    x.fillStyle = rg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  // gordura amarelada e a pele dourada da borda
  anel(0.82, 0.9, cru ? '#f6dcc0' : '#f3dca8');
  anel(0.9, 1.01, o.corPele ?? '#b8692a');
  // brilho molhado (manchas claras)
  for (let i = 0; i < 18; i++) {
    x.fillStyle = 'rgba(255,255,255,0.28)';
    x.beginPath(); x.ellipse((0.5 + 0.5 * ruido(i, 51)) * w, (0.35 + 0.35 * Math.abs(ruido(i, 52))) * yR, 18, 5, 0, 0, Math.PI * 2); x.fill();
  }
  if (cru) {
    // sangue/caldo rosado escorrendo
    for (let i = 0; i < 10; i++) {
      x.fillStyle = 'rgba(190,30,50,0.35)';
      const xx = (0.5 + 0.5 * ruido(i, 61)) * w;
      x.fillRect(xx, 0.2 * yR, 6 + 8 * Math.abs(ruido(i, 62)), 0.7 * yR);
    }
  }
}

export class Chester {
  constructor() {
    const g = (this.g = grupo());
    this.ct = canvasTex(1024, 512, (x, w, h) => desenhaPele(x, w, h, { dour: 0, cru: 1, tempero: 0 }));
    this.mPele = new THREE.MeshPhysicalMaterial({ color: '#f2cdb8', map: this.ct.tex, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.3, sheen: 0.0 });
    // corpo
    this.corpo = malha(esferaF((x, y, z) => corpoF(x, y, z), 72, 44), this.mPele);
    g.add(this.corpo);
    // asas dobradas (perto do pescoço) e a pontinha do pescoço
    for (const s of [-1, 1]) {
      const asa = malha(esferaF((x, y, z) => [x * 0.062, y * 0.03, z * 0.034], 24, 16, false), this.mPele, [0.07, 0.05, s * 0.094], [0, s * 0.35, s * 0.25]);
      const ponta = malha(esferaF((x, y, z) => [x * 0.04, y * 0.018, z * 0.022], 18, 12, false), this.mPele, [0.105, 0.024, s * 0.088], [0, s * 0.9, 0]);
      g.add(asa, ponta);
    }
    g.add(malha(esferaF((x, y, z) => [x * 0.03, y * 0.03, z * 0.04], 18, 12, false), this.mPele, [0.145, 0.05, 0]));
    // pernas: grupo com pivô na borda de baixo/fora; a do lado +z abre na junta
    this.mOsso = new THREE.MeshPhysicalMaterial({ color: '#efe3cf', roughness: 0.45, clearcoat: 0.3 });
    this.pernas = [-1, 1].map((s) => {
      const piv = grupo([], [PIVO[0], PIVO[1], s * PIVO[2]]);
      const off = (p) => [p[0] - PIVO[0], p[1] - PIVO[1], s * p[2] - s * PIVO[2]];
      const sob = malha(esferaF((x, y, z) => [x * COXA.r[0], y * COXA.r[1], z * COXA.r[2]], 36, 24, false), this.mPele, off(COXA.c), [0, s * -0.12, s * 0.12]);
      piv.add(sob);
      // coxa: torno ao longo de +y, do joelho à ponta, com o ossinho
      const J = new THREE.Vector3(JOELHO[0], JOELHO[1], s * JOELHO[2]), Pn = new THREE.Vector3(PONTA[0], PONTA[1], s * PONTA[2]);
      const d = Pn.clone().sub(J); const L = d.length(); d.normalize();
      const perf = [[0.0, -0.012], [0.028, -0.004], [0.04, 0.02], [0.039, 0.045], [0.031, 0.07], [0.02, 0.088], [0.0135, L - 0.012], [0.012, L - 0.004], [0.0, L]];
      const coxa = malha(suavizar((() => { const gg = new THREE.LatheGeometry(perf.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), 28); gg.computeVertexNormals(); return gg; })()), this.mPele);
      coxa.position.set(...off(JOELHO)); coxa.quaternion.setFromUnitVectors(UP, d);
      piv.add(coxa);
      const osso = grupo([], off(PONTA));
      osso.quaternion.setFromUnitVectors(UP, d);
      osso.add(malha(new THREE.CylinderGeometry(0.0085, 0.0085, 0.022, 14), this.mOsso, [0, 0.006, 0]));
      osso.add(malha(new THREE.SphereGeometry(0.012, 16, 12), this.mOsso, [0.005, 0.02, 0], undefined, [1, 0.8, 1.1]));
      osso.add(malha(new THREE.SphereGeometry(0.01, 14, 10), this.mOsso, [-0.006, 0.021, 0.004]));
      piv.add(osso);
      g.add(piv);
      return { s, piv };
    });
    // faces da junta (lado +z): no corpo (calota sobre a pele, coberta pela sobrecoxa) e na sobrecoxa (calota de dentro)
    this.ctJ = canvasTex(512, 512, () => {});
    this.ctJc = canvasTex(512, 512, () => {});
    const mJ = (ct) => new THREE.MeshPhysicalMaterial({ map: ct.tex, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
    this.mJ = mJ(this.ctJ); this.mJc = mJ(this.ctJc);
    const ANG_C = 0.46, ANG_P = 0.78;
    this.yRc = 512; this.yRp = 512;   // uv.y da calota vai de 1 (polo) a 0 (borda)
    const capC = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, ANG_C);
    capC.applyQuaternion(Q1.setFromUnitVectors(UP, DIR_JUNTA));
    { const p = capC.attributes.position; for (let i = 0; i < p.count; i++) { const r = corpoF(p.getX(i), p.getY(i), p.getZ(i), 1.012); p.setXYZ(i, r[0], r[1], r[2]); } capC.computeVertexNormals(); }
    this.faceCorpo = malha(capC, this.mJc); g.add(this.faceCorpo);
    const capP = new THREE.SphereGeometry(1.006, 40, 14, 0, Math.PI * 2, 0, ANG_P);
    capP.rotateX(-Math.PI / 2);   // polo para -z (de dentro)
    capP.scale(COXA.r[0], COXA.r[1], COXA.r[2]); capP.computeVertexNormals();
    this.facePerna = malha(capP, this.mJ, [COXA.c[0] - PIVO[0], COXA.c[1] - PIVO[1], COXA.c[2] - PIVO[2]], [0, -0.12, 0.12]);
    this.pernas[1].piv.add(this.facePerna);
    // embalagem (congelado), cristais de gelo, tempero em grão
    const mEmb = fis('#fbeff0', { r: 0.12, cc: 1, ccr: 0.05, op: 0.36, dw: false });
    this.emb = grupo();
    const saco = malha(esferaF((x, y, z) => { const [a, b, c] = corpoF(x, y, z, 1); return [a * 1.42 - 0.02, b * 1.12 + 0.004, c * 1.45]; }, 40, 26), mEmb);
    saco.renderOrder = 6;
    this.emb.add(saco);
    this.emb.add(malha(new THREE.ConeGeometry(0.03, 0.05, 12).rotateZ(Math.PI / 2), mEmb, [0.235, 0.07, 0]));
    this.emb.add(malha(new THREE.TorusGeometry(0.014, 0.005, 6, 12), mat('#e0261b'), [0.212, 0.07, 0], [0, Math.PI / 2, 0]));
    const rot = canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 30); x.fill();
      x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(4, 4, w - 8, h * 0.5, 30); x.fill();
      escreve(x, 'AVE TEMPERADA', w / 2, h * 0.27, h * 0.24, '#ffffff', null, 900, w * 0.86);
      escreve(x, 'CONGELADA', w / 2, h * 0.72, h * 0.26, '#1b3a8a', null, 900, w * 0.8);
    });
    const rotulo = malha(new THREE.PlaneGeometry(0.15, 0.075).rotateX(-Math.PI / 2 + 0.05), new THREE.MeshStandardMaterial({ map: rot.tex, roughness: 0.4 }), [0.0, 0.178, 0], [0, -Math.PI / 2, 0]);
    this.emb.add(rotulo);
    g.add(this.emb);
    const amostra = (n, seed, ymin = -0.1) => {
      const out = [];
      for (let i = 0; out.length < n && i < n * 6; i++) {
        V1.set(ruido(i, seed), Math.abs(ruido(i, seed + 1)) * 1.4 - 0.2, ruido(i, seed + 2));
        if (V1.lengthSq() < 0.01) continue;
        V1.normalize();
        if (V1.y < ymin) continue;
        out.push({ u: V1.toArray(), k: Math.abs(ruido(i, seed + 3)) });
      }
      return out;
    };
    this.pGelo = amostra(110, 11);
    this.gelo = instanciado(new THREE.OctahedronGeometry(1, 0), mat('#ffffff', { rugosidade: 0.2, emissivo: '#dff4ff', brilho: 0.45 }), this.pGelo.length);
    g.add(this.gelo);
    this.pTemp = amostra(150, 21, 0.05);
    this.temp = instanciado(new THREE.BoxGeometry(1, 0.6, 1), mat('#ffffff', { rugosidade: 0.6 }), this.pTemp.length);
    this.pTemp.forEach((_, i) => this.temp.setColorAt(i, C1.set(['#a8321a', '#f3ead2', '#8a4a1c', '#c2401e', '#efe0b8'][i % 5])));
    g.add(this.temp);
    this.chave = ''; this.chaveJ = '';
    this.aplicar({});
  }
  /** ponto da superfície do corpo (direção na esfera unitária) + afastamento; local -> mundo. */
  sup(dir, off = 0) {
    V2.set(...dir).normalize();
    const [x, y, z] = corpoF(V2.x, V2.y, V2.z);
    this.g.updateMatrixWorld(true);
    return this.g.localToWorld(V1.set(x, y + off, z)).toArray();
  }
  local(p) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V1.set(...p)).toArray(); }
  /** pontos úteis (mundo): coxa (meio da sobrecoxa do lado s), peito (lado s), junta, topo, cavidade. */
  coxa(s = 1, off = 0) { return this.local([COXA.c[0] - 0.005, COXA.c[1] + COXA.r[1] + off, s * (COXA.c[2] + 0.012)]); }
  peito(s = 1, off = 0) { return this.sup([0.12, 0.8, s * 0.42], off); }
  junta() { return this.local([-0.032, 0.105, 0.102]); }
  /** Topo (y mundo) sobre (xw, zw), para panos/papel: o corpo + folga `f`. */
  altura(xw, zw, f = 0) {
    const P = this.g.position, ry = this.g.rotation.y;
    const dx = xw - P.x, dz = zw - P.z, c = Math.cos(ry), s = Math.sin(ry);
    const x = dx * c - dz * s, z = dx * s + dz * c;
    const ux = x / (CHS.L * 1.25), uz = z / (CHS.W * 1.35);
    const r2 = ux * ux + uz * uz;
    const top = r2 < 1 ? (CHS.Y0 + CHS.HT * 1.02) * Math.sqrt(1 - r2) ** 0.7 : 0;
    return P.y + Math.max(0, top) + f;
  }
  /**
   * e: { cor, rug, cc, ccr, dour (manchas de dourado 0..1), cru (poros), tempero (pintinhas da marinada 0..1),
   *      gelo 0..1, emb (embalagem) bool, abre 0..1 (a perna +z tomba na junta), cozido (faces da junta), brilho }
   */
  aplicar(e = {}) {
    this.mPele.color.set(e.cor ?? '#f2cdb8');
    this.mPele.roughness = e.rug ?? 0.45;
    this.mPele.clearcoat = e.cc ?? 0.3;
    this.mPele.clearcoatRoughness = e.ccr ?? 0.3;
    this.mPele.emissive.set(e.emissivo ?? '#000000'); this.mPele.emissiveIntensity = e.brilho ?? 0;
    const q = (v) => Math.round(clamp(v ?? 0) * 10) / 10;
    const o = { dour: q(e.dour), cru: q(e.cru ?? 1), tempero: q(e.tempero) };
    const ch = `${o.dour}|${o.cru}|${o.tempero}`;
    if (ch !== this.chave) { this.chave = ch; this.ct.redesenhar((x, w, h) => desenhaPele(x, w, h, o)); }
    this.emb.visible = !!e.emb;
    // gelo
    const gl = clamp(e.gelo ?? 0);
    this.pGelo.forEach((p, i) => {
      if (gl < 0.01) { this.gelo.setMatrixAt(i, ZERO); return; }
      const [x, y, z] = corpoF(...p.u, 1.01);
      Q1.setFromUnitVectors(UP, V1.set(...p.u));
      const s = 0.006 * (0.5 + p.k) * gl;
      poe(this.gelo, i, x, y, z, s, s * 0.4, s * 1.3, Q1);
    });
    this.gelo.instanceMatrix.needsUpdate = true;
    const tp = clamp(e.graos ?? 0);
    this.pTemp.forEach((p, i) => {
      if (tp < 0.01) { this.temp.setMatrixAt(i, ZERO); return; }
      const [x, y, z] = corpoF(...p.u, 1.004);
      Q1.setFromUnitVectors(UP, V1.set(...p.u));
      const s = 0.0034 * (0.6 + p.k) * tp;
      poe(this.temp, i, x, y, z, s, s, s, Q1);
    });
    this.temp.instanceMatrix.needsUpdate = true;
    // a perna do lado +z tomba na junta
    const k = clamp(e.abre ?? 0);
    const pp = this.pernas[1].piv;
    pp.rotation.set(0.95 * k, 0.32 * k, 0);
    pp.position.set(PIVO[0] - 0.012 * k, PIVO[1] + 0.004 * k, PIVO[2] + 0.03 * k);
    this.faceCorpo.visible = k > 0.001; this.facePerna.visible = k > 0.001;
    if (k > 0.001) {
      const cz = !!e.cozido, cp = e.corPeleCorte ?? '#a95e24';
      const chJ = `${cz}|${cp}`;
      if (chJ !== this.chaveJ) {
        this.chaveJ = chJ;
        this.ctJ.redesenhar((x, w, h) => desenhaJunta(x, w, h, { cozido: cz, osso: true, corPele: cp }, this.yRp));
        this.ctJc.redesenhar((x, w, h) => desenhaJunta(x, w, h, { cozido: cz, osso: false, corPele: cp }, this.yRc));
      }
    }
  }
}
/** Estados prontos da pele. */
export const PELE = {
  cong: { cor: '#f0d6cc', rug: 0.3, cc: 0.4, ccr: 0.15, cru: 1, gelo: 1, emb: true },
  cru: { cor: '#f4cdb9', rug: 0.38, cc: 0.45, ccr: 0.2, cru: 1 },
  mar: { cor: '#ee9a5c', rug: 0.25, cc: 0.7, ccr: 0.12, cru: 0.4, tempero: 1, graos: 1 },
  ass: { cor: '#efbe84', rug: 0.33, cc: 0.55, ccr: 0.15, cru: 0.2, tempero: 0.5, dour: 0.25, graos: 0.3 },
  dou: { cor: '#cd7f36', rug: 0.3, cc: 0.95, ccr: 0.08, cru: 0, tempero: 0.15, dour: 1, emissivo: '#2c1305', brilho: 0.09 },
};
export function mixPele(a, b, k) {
  const r = { ...(k < 0.5 ? a : b) };
  r.cor = '#' + C1.set(a.cor).lerp(C2.set(b.cor), k).getHexString();
  for (const c of ['rug', 'cc', 'ccr', 'cru', 'tempero', 'dour', 'graos', 'gelo', 'brilho']) r[c] = lerp(a[c] ?? 0, b[c] ?? 0, k);
  if (a.emissivo || b.emissivo) r.emissivo = '#' + C1.set(a.emissivo ?? '#000000').lerp(C2.set(b.emissivo ?? '#000000'), k).getHexString();
  return r;
}

// ================================================================ fatia do peito
/** Fatia deitada (face do corte para +y), meia-lua do peito: carne branca úmida e a borda de pele dourada. */
export class FatiaPeito {
  constructor(L = 0.1, A = 0.05, esp = 0.011) {
    const s = new THREE.Shape();
    const N = 24;
    for (let i = 0; i <= N; i++) { const a = Math.PI * (i / N); const x = -Math.cos(a) * L / 2, y = Math.sin(a) ** 0.75 * A; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
    s.lineTo(-L / 2, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 6 });
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (L * 1.08), p.getY(i) / (A * 1.08));
    geo.translate(0, 0, -esp / 2);
    geo.rotateX(-Math.PI / 2);   // deitada: a face do corte para +y
    geo.computeVertexNormals();
    const ct = canvasTex(512, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#f2e6d3'); g.addColorStop(0.7, '#f8efe2'); g.addColorStop(1, '#f6ead8');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      // fibras do peito
      for (let i = 0; i < 60; i++) {
        x.strokeStyle = `rgba(205,180,145,${(0.18 + 0.12 * Math.abs(ruido(i, 3))).toFixed(2)})`; x.lineWidth = 1.5 + 2 * Math.abs(ruido(i, 4));
        const y0 = (0.5 + 0.5 * ruido(i, 5)) * h;
        x.beginPath(); x.moveTo(0, y0); x.bezierCurveTo(w * 0.3, y0 + 10 * ruido(i, 6), w * 0.7, y0 - 10 * ruido(i, 7), w, y0 + 6 * ruido(i, 8)); x.stroke();
      }
      // borda de pele dourada no arco + gordurinha
      x.save();
      x.beginPath();
      for (let i = 0; i <= N; i++) { const a = Math.PI * (i / N); const u = 0.5 - Math.cos(a) / 2 / 1.08, v = Math.sin(a) ** 0.75 / 1.08; if (i) x.lineTo(u * w, (1 - v) * h); else x.moveTo(u * w, (1 - v) * h); }
      x.lineWidth = 16; x.strokeStyle = '#f3d9a6'; x.stroke();
      x.lineWidth = 9; x.strokeStyle = '#b7672a'; x.stroke();
      x.restore();
      // brilho úmido
      for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse((0.25 + 0.5 * Math.abs(ruido(i, 9))) * w, (0.4 + 0.4 * Math.abs(ruido(i, 10))) * h, 26, 6, 0.2, 0, Math.PI * 2); x.fill(); }
    });
    const mFace = new THREE.MeshPhysicalMaterial({ map: ct.tex, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 });
    const mLado = new THREE.MeshPhysicalMaterial({ color: '#c07433', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.1 });
    this.m = new THREE.Mesh(geo, [mFace, mLado]);
    this.m.castShadow = true; this.m.receiveShadow = true;
    this.g = grupo([this.m]);
    this.L = L; this.A = A; this.esp = esp;
  }
}

// ================================================================ termômetro digital de espeto
/** Origem na ponta da sonda; o corpo fica em +y. pega = meio do corpo. set(texto) no visor. */
export class Termometro {
  constructor() {
    const g = (this.g = grupo());
    const INOX = mat('#d4dbe2', { metal: 0.7, rugosidade: 0.2 });
    g.add(malha(new THREE.ConeGeometry(0.0022, 0.008, 10), INOX, [0, 0.004, 0], [Math.PI, 0, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.0022, 0.0022, 0.11, 10), INOX, [0, 0.063, 0]));
    const CORPO = mat('#f4f4f2', { rugosidade: 0.4 });
    g.add(malha(new THREE.CylinderGeometry(0.008, 0.012, 0.012, 14), mat('#e0261b', { rugosidade: 0.45 }), [0, 0.122, 0]));
    g.add(malha(new THREE.BoxGeometry(0.036, 0.075, 0.016), CORPO, [0, 0.165, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 16).rotateX(Math.PI / 2), CORPO, [0, 0.2025, 0]));
    g.add(malha(new THREE.BoxGeometry(0.012, 0.006, 0.004), mat('#e0261b'), [0, 0.14, 0.009]));
    this.ct = canvasTex(256, 160, () => {});
    const visor = malha(new THREE.PlaneGeometry(0.03, 0.019), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.183, 0.0085]);
    visor.castShadow = false;
    g.add(visor);
    this.visor = visor;
    this.pega = [0, 0.16, 0];
    this.txt = null;
    this.set('');
  }
  set(txt) {
    if (txt === this.txt) return;
    this.txt = txt;
    this.ct.redesenhar((x, w, h) => {
      x.fillStyle = '#b9d3a6'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#4a5a40'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
      if (txt) escreve(x, txt, w / 2, h * 0.55, h * 0.62, '#16200f', null, 900, w * 0.9);
    });
  }
}

// ================================================================ enfeites da travessa
/** Raminho de alecrim ao longo de +x (comprimento L), deitado. */
export function alecrim(L = 0.12, seed = 1) {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.0016, 0.0022, L, 6).rotateZ(Math.PI / 2), mat('#6b5a2e', { rugosidade: 0.7 }), [0, 0.003, 0]));
  const n = Math.round(L / 0.0042);
  const ag = instanciado(new THREE.CapsuleGeometry(0.0017, 0.016, 2, 5), new THREE.MeshStandardMaterial({ color: '#2f5a2a', roughness: 0.55 }), n * 2);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const x = -L / 2 + (i + 0.5) * (L / n);
    const enc = 0.55 + 0.45 * Math.sin(Math.PI * (i + 0.5) / n);
    V2.set(0.45 + 0.2 * ruido(i * 2 + s, seed), 0.22 + 0.1 * ruido(i, seed + 3), s * (0.85 + 0.1 * ruido(i, seed + 4))).normalize();
    Q1.setFromUnitVectors(UP, V2);
    const meio = 0.009 * enc;
    poe(ag, i * 2 + (s > 0 ? 1 : 0), x + V2.x * meio, 0.004 + V2.y * meio, V2.z * meio, 1, enc, 1, Q1);
  }
  ag.instanceMatrix.needsUpdate = true;
  g.add(ag);
  return g;
}
/** Cacho de uva (roxa ou verde), deitado, ao longo de +x. */
export function uvas(cor = '#5a2468', n = 13, seed = 2) {
  const g = grupo();
  const m = instanciado(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }), n, true);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const lar = 0.026 * (1 - 0.65 * u);
    const r = 0.0105 + 0.0015 * ruido(i, seed);
    poe(m, i, -0.03 + 0.07 * u + 0.004 * ruido(i, seed + 1), r + 0.006 * (i % 3 === 0 ? 1 : 0), lar * ruido(i, seed + 2), r, r * 1.05, r);
  }
  m.instanceMatrix.needsUpdate = true;
  g.add(m);
  g.add(malha(new THREE.CylinderGeometry(0.0018, 0.0018, 0.03, 6).rotateZ(Math.PI / 2 + 0.3), mat('#6b5a2e'), [-0.045, 0.012, 0]));
  return g;
}

// ================================================================ liquidificador da marinada
/** O do ep. 78, com cebola/alho (pedaços) e o líquido (suco) antes de bater; o purê é a marinada laranja. */
export class LiqMarinada extends Liquidificador78 {
  constructor() {
    super();
    for (let i = 0; i < this.nP; i++) this.ped.setColorAt(i, C1.set(i < 14 ? (i % 3 ? '#f4ecda' : '#e9dcc0') : '#fbf5e2'));
    this.ped.instanceColor.needsUpdate = true;
    this.mPure.color.set('#dc6a2e'); this.mPure.roughness = 0.25;
    this.funil.material.color.set('#e8823e');
    this.mLiq = new THREE.MeshStandardMaterial({ color: '#f7a12c', roughness: 0.12, transparent: true, opacity: 0.86, depthWrite: false });
    this.liq = malha(new THREE.CylinderGeometry(1, 0.85, 1, 20), this.mLiq);
    this.liq.renderOrder = 5; this.liq.castShadow = false;
    this.copo.add(this.liq);
    // pó de páprica/noz-moscada boiando
    this.po = malha(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b8401c', roughness: 0.8 }));
    this.po.castShadow = false;
    this.copo.add(this.po);
    this.liquido(0);
  }
  /** nível do suco 0..1 (até 0,13 m); po 0..1 (camada de páprica no fundo/na superfície). */
  liquido(n, po = 0, cor = '#f7a12c') {
    const h = 0.13 * clamp(n);
    this.liq.visible = h > 0.003;
    if (this.liq.visible) { const r = lerp(0.054, 0.066, h / 0.13); this.liq.scale.set(r, h, r); this.liq.position.y = 0.012 + h / 2; }
    this.mLiq.color.set(cor);
    const y = 0.012 + Math.max(h, 0.035);
    this.po.visible = po > 0.02; this.po.position.y = y + 0.001; this.po.scale.setScalar(lerp(0.054, 0.066, Math.min(1, y / 0.14)) * (0.4 + 0.55 * clamp(po)));
  }
}

// ================================================================ bactérias que espirram da pia
export class Germes {
  constructor(cena, n = 34) {
    this.n = n;
    const geo = tremer(new THREE.IcosahedronGeometry(1, 1), 0.22, 7);
    this.m = instanciado(geo, new THREE.MeshStandardMaterial({ color: '#5fd13c', roughness: 0.35, emissive: '#1f6a10', emissiveIntensity: 0.6 }), n);
    this.m.castShadow = false;
    this.olhos = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#10200a' }), n * 2);
    cena.add(this.m, this.olhos);
  }
  /** espirram de A entre t0 e t1 e caem nos pontos `alvos` (lista), onde ficam tremendo. */
  set(t, t0, t1, A, alvos, tam = 0.012) {
    for (let i = 0; i < this.n; i++) {
      const te = t0 + (t1 - t0) * ((i * 0.618) % 1);
      if (t < te || !alvos.length) { this.m.setMatrixAt(i, ZERO); this.olhos.setMatrixAt(2 * i, ZERO); this.olhos.setMatrixAt(2 * i + 1, ZERO); continue; }
      const B = alvos[i % alvos.length];
      const Bj = [B[0] + 0.05 * ruido(i, 3), B[1], B[2] + 0.035 * ruido(i, 4)];
      const dur = 0.45 + 0.15 * Math.abs(ruido(i, 5));
      const u = clamp((t - te) / dur);
      const x = lerp(A[0], Bj[0], u), z = lerp(A[2], Bj[2], u);
      const y = lerp(A[1], Bj[1], u) + 0.16 * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.abs(ruido(i, 6)));
      const s = tam * (0.7 + 0.5 * Math.abs(ruido(i, 7))) * Math.min(1, (t - te) / 0.12) * (1 + 0.08 * Math.sin(t * 9 + i));
      const yy = y + s;
      poe(this.m, i, x, yy, z, s, s * 1.08, s);
      for (const k of [0, 1]) poe(this.olhos, 2 * i + k, x + (k ? 0.35 : -0.35) * s, yy + 0.25 * s, z + 0.85 * s, s * 0.2);
    }
    this.m.instanceMatrix.needsUpdate = true; this.olhos.instanceMatrix.needsUpdate = true;
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); for (let i = 0; i < 2 * this.n; i++) this.olhos.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; this.olhos.instanceMatrix.needsUpdate = true; }
}

// ================================================================ tenda de papel-alumínio e poça de caldo
/** Tenda de papel-alumínio em domo (sem encostar na pele): base (borda) em y 0, cumeeira em y h, ao longo de x. */
export function tendaAluminio(material, L = 0.5, P = 0.36, h = 0.15) {
  const geo = new THREE.PlaneGeometry(L, P, 28, 18).rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const u = Math.abs(z) / (P / 2), v = Math.abs(x) / (L / 2);
    const y = h * (1 - u * u) * (1 - 0.5 * v ** 4) + 0.0035 * ruido(i, 61) * (1 - u * u * u);
    p.setXYZ(i, x, Math.max(0, y), z * (1 + 0.04 * (1 - u)));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true; m.receiveShadow = true;
  return grupo([m]);
}
/** Poça de caldo rosado (elipse brilhante, deitada). esc 0..1. */
export function poca(cor = '#d8667a') {
  const m = malha(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.88, depthWrite: false }));
  m.castShadow = false; m.renderOrder = 3;
  return m;
}
