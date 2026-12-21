// Ep. 78 (Natal 8/20, tender com calda de abacaxi): peças do prato. Tudo é função pura de t.
// - Tender: peça "bolinha" oval e rosada de base achatada; losangos rasos que aparecem atrás da faca (riscos),
//   cravo em cada cruzamento (cravos), manteiga, calda de abacaxi (metade e inteira), dourado espelhado e a
//   versão queimada do Tio (preta, rachada, com a calda craquelada). Corte em fatias: o corpo é recortado num
//   plano x = xc (a face do corte é rosada com a borda dourada) e as fatias (FatiaTender) tombam na tábua.
// - Embalagem (plástico a vácuo + rótulo TENDER), Liquidificador78 (copo solto com alça e bico, pedaços de
//   abacaxi que viram purê com redemoinho), Peneira + JarraMedida (suco coado), Panela78 (calda que borbulha e
//   engrossa, montinho de mascavo, mel, mostarda), potinhos, pote de mel, saleiro, Gaveteiro (gaveta que abre
//   pra câmera), luva térmica, rodela de abacaxi dourada, cereja, Tio (boneco genérico de camisa de Natal).
import { THREE, mat, malha, grupo, deformar, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';
import { Cozinheira } from './modelos.js';

const UP = new THREE.Vector3(0, 1, 0);
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();

// ================================================================ tender
export const TD = { rx: 0.1, ry: 0.09, rz: 0.088, h0: 0.045 };
const lomb = (X, Y, Z) => (1 + 0.034 * Math.sin(3.1 * X + 1.3 * Z + 0.4) * Math.cos(2.3 * Z - 0.7 * X) + 0.016 * Math.sin(5 * Y + 2 * X) + 0.012 * Math.sin(7 * X - 3 * Z)) * (Y > 0.75 ? 1 - 0.25 * (Y - 0.75) : 1);
/** Ponto da superfície (local) a partir da direção unitária. */
function pontoDir(X, Y, Z) {
  const k = lomb(X, Y, Z);
  return [X * TD.rx * k, Math.max(Y * TD.ry * k, -TD.h0) + TD.h0, Z * TD.rz * k];
}
/** uv planar de cima (o desenho dos losangos é feito no plano x-z). */
const UVT = (x, z) => [0.5 + x / (2.1 * TD.rx), 0.5 + z / (2.1 * TD.rz)];
/** Esfera achatada; com xc corta (lado 1 guarda x <= xc; lado -1 guarda x >= xc): o que passa encosta no plano. */
function geoTender(xc = Infinity, lado = 1) {
  const geo = new THREE.SphereGeometry(1, 64, 40);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = pontoDir(p.getX(i), p.getY(i), p.getZ(i));
    const xx = lado > 0 ? Math.min(x, xc) : Math.max(x, xc);
    p.setXYZ(i, xx, y, z);
    const [a, b] = UVT(x, z);
    uv.setXY(i, a, b);
  }
  geo.computeVertexNormals();
  return geo;
}
/** Seção do tender em x (contorno em [z, y] local): elipse cortada na base. */
function secao(x, n = 48) {
  const f = Math.sqrt(Math.max(0.0004, 1 - (x / TD.rx) ** 2));
  const Rz = TD.rz * f * 0.995, Ry = TD.ry * f * 0.995;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([Rz * Math.cos(a), Math.max(Ry * Math.sin(a), -TD.h0) + TD.h0]);
  }
  return { pts: out, Rz, Ry };
}
/** Desenho da face do corte (rosada, suculenta, com a borda da casca). */
function desenhaFace(x, w, h, borda) {
  const cx = w / 2, cy = h * 0.5;
  const el = (k, cor) => { x.fillStyle = cor; x.beginPath(); x.ellipse(cx, cy, w * 0.5 * k, h * 0.5 * k, 0, 0, Math.PI * 2); x.fill(); };
  el(1.0, borda);
  el(0.93, '#c9756a');
  el(0.89, '#f0a3a1');
  const g = x.createRadialGradient(cx, cy * 0.95, 4, cx, cy, w * 0.44);
  g.addColorStop(0, '#f8c2bf'); g.addColorStop(0.7, '#f2aaa8'); g.addColorStop(1, '#eb9b98');
  x.save(); x.beginPath(); x.ellipse(cx, cy, w * 0.445, h * 0.445, 0, 0, Math.PI * 2); x.clip();
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  // marmoreio claro (músculos do pernil)
  x.strokeStyle = 'rgba(255,228,224,0.75)'; x.lineWidth = 5; x.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    x.beginPath();
    const a0 = i * 0.9 + 0.3;
    x.moveTo(cx + Math.cos(a0) * w * 0.08, cy + Math.sin(a0) * h * 0.08);
    x.quadraticCurveTo(cx + Math.cos(a0 + 0.6) * w * 0.3, cy + Math.sin(a0 + 0.6) * h * 0.2, cx + Math.cos(a0 + 0.2) * w * 0.44, cy + Math.sin(a0 + 0.2) * h * 0.44);
    x.stroke();
  }
  x.restore();
  // brilho de suco
  x.fillStyle = 'rgba(255,255,255,0.42)'; x.beginPath(); x.ellipse(cx - w * 0.14, cy - h * 0.16, w * 0.13, h * 0.05, -0.4, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.28)'; x.beginPath(); x.ellipse(cx + w * 0.12, cy + h * 0.06, w * 0.07, h * 0.03, 0.3, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.arc(cx + ruido(i, 71) * w * 0.32, cy + ruido(i, 72) * h * 0.3, 2 + 4 * Math.abs(ruido(i, 73)), 0, Math.PI * 2); x.fill(); }
}
/** Face plana (D) da seção em x, virada para +x (sentido 1) ou -x. */
function geoFace(xc, sentido) {
  const { pts, Rz } = secao(xc);
  const s = new THREE.Shape();
  pts.forEach(([z, y], i) => (i ? s.lineTo(-z * sentido, y) : s.moveTo(-z * sentido, y)));
  const geo = new THREE.ShapeGeometry(s);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  const Ry = TD.ry * Math.sqrt(Math.max(0.0004, 1 - (xc / TD.rx) ** 2));
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) * sentido / (2 * Rz), 0.5 + (p.getY(i) - TD.h0) / (2 * Ry));
  geo.rotateY(sentido * Math.PI / 2);
  geo.translate(xc + 0.0008 * sentido, 0, 0);
  return geo;
}

// camadas do desenho da casca (feitas uma vez; o estado só mistura)
const NOR = (X, Z, w, h) => [(0.5 + X / 2.1) * w, (0.5 - Z / 2.1) * h];
const ESP = 0.5;   // espaçamento dos losangos (unidades normalizadas)
function linhasLosango(x, w, h, cor, lw) {
  // só no topo (nos lados a projeção de cima esticaria as linhas em gomos)
  x.save(); x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.86 / 2.1, h * 0.86 / 2.1, 0, 0, Math.PI * 2); x.clip();
  x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round';
  for (let k = -6; k <= 6; k++) for (const sg of [1, -1]) {
    // X + sg*Z = k*ESP
    x.beginPath();
    for (let j = 0; j <= 30; j++) {
      const X = -1.1 + (2.2 * j) / 30, Z = (k * ESP - X) * sg;
      const [a, b] = NOR(X, Z, w, h);
      if (j) x.lineTo(a, b); else x.moveTo(a, b);
    }
    x.stroke();
  }
  x.restore();
}
const CAM = (() => {
  const W = 1024;
  const mk = (f) => { const c = document.createElement('canvas'); c.width = W; c.height = W; f(c.getContext('2d'), W, W); return c; };
  const base = mk((x, w, h) => {
    x.fillStyle = '#e99a88'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      x.fillStyle = ruido(i, 3) > 0.1 ? `rgba(196,112,92,${0.1 + 0.1 * Math.abs(ruido(i, 4))})` : `rgba(250,196,180,${0.12 + 0.1 * Math.abs(ruido(i, 4))})`;
      x.beginPath(); x.ellipse((ruido(i, 1) * 0.5 + 0.5) * w, (ruido(i, 2) * 0.5 + 0.5) * h, 14 + 34 * Math.abs(ruido(i, 5)), 8 + 18 * Math.abs(ruido(i, 6)), ruido(i, 7) * 3, 0, Math.PI * 2); x.fill();
    }
    // borda defumada (lados mais escuros)
    const g = x.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.5);
    g.addColorStop(0, 'rgba(160,70,50,0)'); g.addColorStop(1, 'rgba(160,70,50,0.35)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  const riscos = mk((x, w, h) => { linhasLosango(x, w, h, '#8f4236', 14); linhasLosango(x, w, h, '#ffe2da', 6); });
  const calda = mk((x, w, h) => {
    x.fillStyle = '#ecac45'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      x.fillStyle = ruido(i, 13) > 0 ? `rgba(255,222,120,${0.22 * Math.abs(ruido(i, 14))})` : `rgba(190,110,30,${0.2 * Math.abs(ruido(i, 14))})`;
      x.beginPath(); x.ellipse((ruido(i, 11) * 0.5 + 0.5) * w, (ruido(i, 12) * 0.5 + 0.5) * h, 20 + 40 * Math.abs(ruido(i, 15)), 10 + 20 * Math.abs(ruido(i, 16)), ruido(i, 17) * 3, 0, Math.PI * 2); x.fill();
    }
    linhasLosango(x, w, h, '#b0661c', 9);
    linhasLosango(x, w, h, '#d98f2e', 4);
  });
  const dourado = mk((x, w, h) => {
    const g = x.createRadialGradient(w * 0.45, h * 0.55, 10, w * 0.5, h * 0.5, w * 0.52);
    g.addColorStop(0, '#f6cc62'); g.addColorStop(0.55, '#ebb04a'); g.addColorStop(0.85, '#d4922e'); g.addColorStop(1, '#b8741e');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      x.fillStyle = ruido(i, 23) > 0 ? `rgba(255,226,130,${0.24 * Math.abs(ruido(i, 24))})` : `rgba(150,70,15,${0.18 * Math.abs(ruido(i, 24))})`;
      x.beginPath(); x.ellipse((ruido(i, 21) * 0.5 + 0.5) * w, (ruido(i, 22) * 0.5 + 0.5) * h, 16 + 30 * Math.abs(ruido(i, 25)), 8 + 16 * Math.abs(ruido(i, 26)), ruido(i, 27) * 3, 0, Math.PI * 2); x.fill();
    }
    // calda caramelizada nos cortes (mais escura e fina) e borda dourada clara
    linhasLosango(x, w, h, '#b0661a', 9);
    linhasLosango(x, w, h, '#7a3c0c', 3);
    // reflexos da calda espelhada (faixas claras no meio de cada losango)
    x.fillStyle = 'rgba(255,244,196,0.55)';
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
      const X = (a + b + 1) * ESP / 2, Z = (a - b) * ESP / 2;
      if (X * X + Z * Z > 1.1) continue;
      const [px, py] = NOR(X - 0.06, Z + 0.06, w, h);
      x.beginPath(); x.ellipse(px, py, 18, 6, -0.7, 0, Math.PI * 2); x.fill();
    }
  });
  const queimado = mk((x, w, h) => {
    x.fillStyle = '#120c09'; x.fillRect(0, 0, w, h);
    // placas de calda queimada (preto brilhante e marrom torrado)
    for (let i = 0; i < 300; i++) {
      const r = Math.abs(ruido(i, 34));
      x.fillStyle = ruido(i, 33) > 0.25 ? `rgba(58,32,18,${0.45 * r})` : ruido(i, 33) > -0.4 ? `rgba(4,3,2,${0.7 * r})` : `rgba(96,88,80,${0.35 * r})`;
      x.beginPath(); x.ellipse((ruido(i, 31) * 0.5 + 0.5) * w, (ruido(i, 32) * 0.5 + 0.5) * h, 10 + 30 * Math.abs(ruido(i, 35)), 8 + 22 * Math.abs(ruido(i, 36)), ruido(i, 37) * 3, 0, Math.PI * 2); x.fill();
    }
    linhasLosango(x, w, h, '#070504', 14);
    // trincas da calda (rede fina e clara, como caramelo queimado rachado)
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 130; i++) {
      let px = (ruido(i, 41) * 0.5 + 0.5) * w, py = (ruido(i, 42) * 0.5 + 0.5) * h;
      x.strokeStyle = i % 4 === 0 ? 'rgba(150,70,25,0.9)' : i % 4 === 1 ? 'rgba(120,110,100,0.7)' : 'rgba(80,44,22,0.95)';
      x.lineWidth = 2 + 4 * Math.abs(ruido(i, 43));
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 5; k++) { px += ruido(i * 7 + k, 44) * 60; py += ruido(i * 7 + k, 45) * 60; x.lineTo(px, py); }
      x.stroke();
    }
    // bolhas de açúcar queimado e cinza
    for (let i = 0; i < 140; i++) {
      x.fillStyle = i % 3 ? `rgba(40,24,14,${0.6 + 0.3 * Math.abs(ruido(i, 52))})` : `rgba(130,122,114,${0.35 + 0.3 * Math.abs(ruido(i, 52))})`;
      x.beginPath(); x.arc((ruido(i, 50) * 0.5 + 0.5) * w, (ruido(i, 51) * 0.5 + 0.5) * h, 3 + 6 * Math.abs(ruido(i, 53)), 0, Math.PI * 2); x.fill();
    }
  });
  return { W, base, riscos, calda, dourado, queimado };
})();

/** Cravos: interseções dos losangos no topo (ordem de inserção em zigue-zague por fileira). */
export const CRAVOS = (() => {
  const out = [];
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
    const X = (a + b) * ESP / 2, Z = (a - b) * ESP / 2;
    if (X * X + Z * Z > 0.62) continue;
    out.push([X, Z]);
  }
  // fileiras em z (de trás pra frente), zigue-zague em x
  out.sort((p, q) => (Math.abs(p[1] - q[1]) > 0.01 ? q[1] - p[1] : p[0] - q[0]));
  const fil = [];
  out.forEach((p) => { const f = fil.find((r) => Math.abs(r[0][1] - p[1]) < 0.01); if (f) f.push(p); else fil.push([p]); });
  return fil.flatMap((r, i) => (i % 2 ? r.slice().reverse() : r));
})();
/** Ponto da superfície de cima (local) em coordenadas normalizadas X, Z; n normal; off afasta. */
export function pontoTopo(X, Z, off = 0) {
  const s = Math.sqrt(Math.max(0, 1 - X * X - Z * Z));
  const [x, y, z] = pontoDir(X, s, Z);
  V1.set(x / TD.rx ** 2, (y - TD.h0) / TD.ry ** 2, z / TD.rz ** 2).normalize();
  return { p: [x + V1.x * off, y + V1.y * off, z + V1.z * off], n: V1.toArray() };
}

export const CORTES = [Infinity, 0.5 * TD.rx, 0.24 * TD.rx, -0.02 * TD.rx];
export class Tender {
  constructor() {
    const g = (this.g = grupo());
    this.ct = canvasTex(CAM.W, CAM.W, () => {});
    this.mCasca = new THREE.MeshPhysicalMaterial({ map: this.ct.tex, roughness: 0.55, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.08 });
    this.geos = CORTES.map((xc) => geoTender(xc, 1));
    this.corpo = malha(this.geos[0], this.mCasca);
    g.add(this.corpo);
    // faces do corte (uma por estado)
    this.ctFace = canvasTex(512, 512, () => {});
    this.mFace = new THREE.MeshPhysicalMaterial({ map: this.ctFace.tex, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15 });
    // calda de abacaxi: película dourada translúcida e espelhada por cima (sem a face do corte)
    this.mCalda = new THREE.MeshPhysicalMaterial({ color: '#f2b84a', roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.5, depthWrite: false });
    this.geosCalda = CORTES.map((xc) => {
      const gc = geoTender(xc - 0.0025, 1);
      const pp = gc.attributes.position;
      for (let i = 0; i < pp.count; i++) pp.setXYZ(i, Math.min(pp.getX(i) * 1.014, xc - 0.0018), pp.getY(i) * 1.014 + 0.0004, pp.getZ(i) * 1.014);
      gc.computeVertexNormals();
      return gc;
    });
    this.calda = malha(this.geosCalda[0], this.mCalda); this.calda.renderOrder = 3; this.calda.castShadow = false;
    g.add(this.calda);
    // escorridos de calda pelos lados (dois gomos por escorrido) e a poça brilhante na base
    this.mPinga = new THREE.MeshPhysicalMaterial({ color: '#d98a26', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.93 });
    this.nE = 6;
    this.pinga = instanciado(new THREE.CapsuleGeometry(1, 1, 4, 10), this.mPinga, this.nE * 2);
    this.pinga.renderOrder = 3;
    g.add(this.pinga);
    this.escorre = [[0.5, 0.22, -0.42, 0.0052], [1.45, 0.05, -0.3, 0.0042], [2.3, 0.3, -0.45, 0.0058], [3.5, 0.12, -0.36, 0.0046], [4.4, 0.26, -0.44, 0.0055], [5.5, -0.02, -0.28, 0.004]].map(([a, y0, y1, r]) => ({ a, y0, y1, r }));
    this.poca = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#e29a30', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.85, depthWrite: false }), [0, 0.0015, 0], undefined, [TD.rx * 1.18, 1, TD.rz * 1.18]);
    this.poca.castShadow = false; this.poca.renderOrder = 2;
    g.add(this.poca);
    this.faces = CORTES.map((xc, i) => { const m = malha(i ? geoFace(xc, 1) : new THREE.BufferGeometry(), this.mFace); m.visible = false; g.add(m); return m; });
    // cravos (cabeça, quatro pontas e o talo que entra na carne)
    const n = CRAVOS.length;
    this.n = n;
    const MC = mat('#24140b', { rugosidade: 0.7 });
    this.mCravo = matDin('#24140b', { rugosidade: 0.55, liso: true });
    this.cab = instanciado(new THREE.SphereGeometry(1, 8, 6), this.mCravo, n, true);
    this.pts = instanciado(new THREE.OctahedronGeometry(1, 0), this.mCravo, n, true);
    this.talo = instanciado(new THREE.CylinderGeometry(0.25, 0.18, 1, 5).translate(0, -0.5, 0), MC, n);
    g.add(this.cab, this.pts, this.talo);
    this.chave = ''; this.chaveFace = '';
    this.aplicar({});
  }
  /** Ponto do topo no mundo. */
  mundo(X, Z, off = 0) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V2.set(...pontoTopo(X, Z, off).p)).toArray(); }
  local(p) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V2.set(...p)).toArray(); }
  cravoMundo(i, off = 0) { const [X, Z] = CRAVOS[i]; return this.mundo(X, Z, off); }
  /**
   * e: { riscos 0..1 (da esquerda pra direita), cravos (quantos, pode ser fração), semCravo (índice na mão),
   *      manteiga, calda, dourado, queimado (0..1), brilho (0..1, espelho), corte (0..3 fatias tiradas) }
   */
  aplicar(e = {}) {
    const q = (v, n) => Math.round(clamp(v ?? 0) * n) / n;
    const ri = q(e.riscos, 24), ma = q(e.manteiga, 6), ca = q(e.calda, 12), dou = q(e.dourado, 10), qu = q(e.queimado, 8);
    const ch = `${ri}|${ma}|${ca}|${dou}|${qu}`;
    if (ch !== this.chave) {
      this.chave = ch;
      this.ct.redesenhar((x, w, h) => {
        x.drawImage(CAM.base, 0, 0);
        if (ri > 0) { x.save(); x.beginPath(); x.rect(0, 0, w * (0.02 + 0.98 * ri), h); x.clip(); x.drawImage(CAM.riscos, 0, 0); x.restore(); }
        if (ma > 0) { x.fillStyle = `rgba(255,232,160,${0.18 * ma})`; x.fillRect(0, 0, w, h); }
        if (ca > 0) { x.globalAlpha = 0.78 * ca; x.drawImage(CAM.calda, 0, 0); x.globalAlpha = 1; }
        if (dou > 0) { x.globalAlpha = dou; x.drawImage(CAM.dourado, 0, 0); x.globalAlpha = 1; }
        if (qu > 0) { x.globalAlpha = qu; x.drawImage(CAM.queimado, 0, 0); x.globalAlpha = 1; }
      });
    }
    const brilho = clamp(e.brilho ?? 0);
    const quei = clamp(e.queimado ?? 0);
    const kc = clamp(e.calda ?? 0) * (1 - quei);
    this.mCasca.roughness = lerp(lerp(lerp(0.55, 0.32, clamp(e.manteiga ?? 0)), 0.26, kc), 0.2, brilho);
    this.mCasca.roughness = lerp(this.mCasca.roughness, 0.92, quei);
    this.mCasca.metalness = 0;
    this.mCasca.emissive.set('#5a2600'); this.mCasca.emissiveIntensity = 0.06 * brilho + 0.03 * clamp(e.dourado ?? 0);
    // película de calda, escorridos e poça
    this.mCasca.clearcoat = kc;
    this.calda.visible = kc > 0.04;
    this.mCalda.opacity = lerp(0.12, 0.24, kc);
    this.mCalda.color.set('#f6c45a').lerp(C1.set('#e49c34'), clamp(e.dourado ?? 0));
    this.poca.visible = !!e.poca && kc > 0.3;
    // cravos
    this.mCravo.color.set(quei > 0.5 ? '#0e0907' : '#24140b');
    const nc = e.cravos ?? 0;
    const ic = Math.min(CORTES.length - 1, Math.max(0, Math.round(e.corte ?? 0)));
    const xc = CORTES[ic];
    const MV = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) {
      const [X, Z] = CRAVOS[i];
      const k = clamp(nc - i);
      const M = e.mover ? e.mover(X * TD.rx) : null;
      if (k < 0.5 || i === e.semCravo || (!M && X * TD.rx > xc - 0.008)) { this.cab.setMatrixAt(i, ZERO); this.pts.setMatrixAt(i, ZERO); this.talo.setMatrixAt(i, ZERO); continue; }
      let { p, n } = pontoTopo(X, Z, 0.0035);
      if (M) { p = MV.set(...p).applyMatrix4(M).toArray(); n = V1.set(...n).transformDirection(M).toArray(); }
      Q1.setFromUnitVectors(UP, V1.set(...n));
      const r = 1 + 0.15 * ruido(i, 9);
      poe(this.cab, i, p[0], p[1], p[2], 0.0039 * r, 0.0034 * r, 0.0039 * r, Q1);
      const q2 = Q1.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, i * 0.7));
      poe(this.pts, i, p[0], p[1] - 0.001, p[2], 0.0062 * r, 0.0018, 0.0062 * r, q2);
      poe(this.talo, i, p[0], p[1], p[2], 0.009, 0.012, 0.009, Q1);
    }
    this.cab.instanceMatrix.needsUpdate = true; this.pts.instanceMatrix.needsUpdate = true; this.talo.instanceMatrix.needsUpdate = true;
    // corte
    this.corpo.geometry = this.geos[ic];
    this.calda.geometry = this.geosCalda[ic];
    // escorridos: dois gomos retos que seguem a superfície do lado, de cima pra baixo
    const kE = clamp((kc - 0.35) / 0.65);
    const A0 = new THREE.Vector3(), B0 = new THREE.Vector3(), D0 = new THREE.Vector3();
    this.escorre.forEach((d, i) => {
      const pts = [d.y0, (d.y0 + d.y1) / 2, d.y1].map((Y) => {
        const h = Math.sqrt(Math.max(0, 1 - Y * Y));
        const [x, y, z] = pontoDir(Math.cos(d.a) * h, Y, Math.sin(d.a) * h);
        V1.set(x / TD.rx ** 2, (y - TD.h0) / TD.ry ** 2, z / TD.rz ** 2).normalize();
        return new THREE.Vector3(x, y, z).addScaledVector(V1, d.r * 0.55);
      });
      const xm = pts[1].x;
      const M = e.mover && xm > xc - 0.008 ? e.mover(xm) : null;
      for (let k = 0; k < 2; k++) {
        const j = i * 2 + k;
        if (kE < 0.02 || (!M && xm > xc - 0.008)) { this.pinga.setMatrixAt(j, ZERO); continue; }
        A0.copy(pts[k]); B0.copy(pts[k + 1]);
        if (k === 1) B0.lerp(A0, 1 - kE);   // o escorrido desce conforme a calda aumenta
        if (M) { A0.applyMatrix4(M); B0.applyMatrix4(M); }
        D0.copy(B0).sub(A0);
        const L = D0.length();
        Q1.setFromUnitVectors(UP, D0.normalize());
        const rr = d.r * (k ? 1.15 : 0.8) * Math.min(1, kE * 2);
        poe(this.pinga, j, (A0.x + B0.x) / 2, (A0.y + B0.y) / 2, (A0.z + B0.z) / 2, rr, Math.max(1e-4, L / 2 - rr * 0.5) / 1, rr, Q1);
      }
    });
    this.pinga.instanceMatrix.needsUpdate = true;
    this.faces.forEach((f, i) => (f.visible = i === ic && ic > 0));
    if (ic > 0) {
      const borda = (e.dourado ?? 0) > 0.5 ? '#dc9a30' : (e.calda ?? 0) > 0.5 ? '#e8a23c' : '#d98872';
      if (borda !== this.chaveFace) { this.chaveFace = borda; this.ctFace.redesenhar((x, w, h) => desenhaFace(x, w, h, borda)); }
    }
  }
  /** Altura (mundo) do topo do tender (ou da tenda de um papel por cima) em (xw, zw). */
  altura(xw, zw) {
    const P = this.g.position, r = this.g.rotation.y;
    const dx = xw - P.x, dz = zw - P.z, c = Math.cos(r), s = Math.sin(r);
    const X = (dx * c - dz * s) / (TD.rx * 1.02), Z = (dx * s + dz * c) / (TD.rz * 1.02);
    const d2 = X * X + Z * Z;
    const top = d2 < 1 ? TD.h0 + TD.ry * 1.02 * Math.sqrt(1 - d2) : 0;
    const fora = Math.max(0, Math.sqrt(d2) - 1) * TD.rx;
    const tenda = TD.h0 + 0.01 - 1.4 * fora;
    return P.y + Math.max(0, top, tenda);
  }
}

/** Fatia do tender: seção em xa com espessura esp; tomba (k) pra +x e deita com a face rosada pra cima. */
export class FatiaTender {
  constructor(xa, esp = 0.02) {
    const { pts, Rz, Ry } = secao(xa);
    const s = new THREE.Shape();
    pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 4 });
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * Rz), 0.5 + (p.getY(i) - TD.h0) / (2 * Ry));
    geo.rotateY(Math.PI / 2);   // extrusão vai para +x
    this.ct = canvasTex(512, 512, () => {});
    this.m = malha(geo, new THREE.MeshPhysicalMaterial({ map: this.ct.tex, roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.15 }));
    this.piv = grupo([this.m]);
    this.g = grupo([this.piv]);
    this.esp = esp; this.alt = TD.h0 + Ry; this.chave = '';
    this.tombar(0);
  }
  /** k 0 em pé (como saiu do corte), 1 deitada pra +x (face de dentro pra cima). */
  tombar(k) {
    k = clamp(k);
    // gira em volta da aresta de baixo do lado +x
    this.piv.position.set(this.esp, 0, 0);
    this.m.position.set(-this.esp, 0, 0);
    this.piv.rotation.set(0, 0, -Math.PI / 2 * k);
  }
  aplicar(borda = '#dc9a30') { if (borda !== this.chave) { this.chave = borda; this.ct.redesenhar((x, w, h) => desenhaFace(x, w, h, borda)); } }
}

/** Ponta (calcanhar) do tender cortado em xc: guarda x >= xc; a face fica pra -x. */
export class PontaTender {
  constructor(xc = CORTES[1], mCasca, mFace) {
    this.g = grupo([malha(geoTender(xc, -1), mCasca), malha(geoFace(xc, -1), mFace)]);
    this.xc = xc;
  }
}

// ================================================================ embalagem (plástico a vácuo + rótulo)
export class Embalagem {
  constructor() {
    const geo = deformar(new THREE.SphereGeometry(1, 40, 24), (X, Y, Z) => { const [x, y, z] = pontoDir(X, Y, Z); return [x * 1.05, y * 1.04 - 0.001, z * 1.05]; });
    const plast = new THREE.MeshStandardMaterial({ color: '#fff2ee', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false });
    const sh = malha(geo, plast); sh.renderOrder = 4; sh.castShadow = false;
    // pontas torcidas do plástico (lacre de metal dos dois lados)
    const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
    const lac = (s) => grupo([malha(new THREE.ConeGeometry(0.02, 0.04, 8), plast, [0, 0, 0], [0, 0, s * Math.PI / 2]), malha(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 8), M, [s * 0.02, 0, 0], [0, 0, Math.PI / 2])], [s * (TD.rx * 1.05 + 0.012), TD.h0 + 0.01, 0]);
    // rótulo na frente-de-cima
    const ct = canvasTex(640, 400, (x, w, h) => {
      x.fillStyle = '#d7261e'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 40); x.fill();
      x.lineWidth = 12; x.strokeStyle = '#ffffff'; x.stroke();
      escreve(x, 'PERNIL', w / 2, h * 0.36, h * 0.3, '#ffffff', null, 900, w * 0.86);
      x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(w * 0.12, h * 0.6, w * 0.76, h * 0.24, 20); x.fill();
      escreve(x, 'DEFUMADO', w / 2, h * 0.725, h * 0.17, '#1b1b1b', null, 900, w * 0.7);
    });
    const rot = malha(new THREE.SphereGeometry(1, 24, 12, Math.PI / 2 - 0.62, 1.24, 0.3, 0.72), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.45 }));
    { // deforma mantendo o uv (o deformar do lowpoly solda e perde o uv)
      const pp = rot.geometry.attributes.position;
      for (let i = 0; i < pp.count; i++) { const [x, y, z] = pontoDir(pp.getX(i), pp.getY(i), pp.getZ(i)); pp.setXYZ(i, x * 1.06, y * 1.05 + 0.001, z * 1.06); }
      rot.geometry.computeVertexNormals();
    }
    rot.castShadow = false;
    this.g = grupo([sh, lac(1), lac(-1), rot]);
    // pontos dos selos (local): esquerda e direita do rótulo, mais embaixo
    this.selos = [pontoTopo(-0.52, 0.84, 0.035).p, pontoTopo(0.52, 0.84, 0.035).p];
  }
  selo(i) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V2.set(...this.selos[i])).toArray(); }
}
/** Selo redondo grande (de frente pra câmera) com ícone: 'check' ou 'fumaca'. */
export function seloIcone(texto, cor, icone = 'check') {
  const { tex } = canvasTex(320, 320, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(w / 2 + 6, h / 2 + 8, w * 0.46, 0, Math.PI * 2); x.fill();
    x.fillStyle = cor; x.beginPath(); x.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = '#ffffff'; x.lineWidth = 18; x.lineCap = 'round'; x.lineJoin = 'round';
    if (icone === 'check') { x.beginPath(); x.moveTo(w * 0.36, h * 0.33); x.lineTo(w * 0.47, h * 0.43); x.lineTo(w * 0.66, h * 0.22); x.stroke(); }
    else { for (let k = 0; k < 3; k++) { x.beginPath(); const bx = w * (0.4 + k * 0.1); x.moveTo(bx, h * 0.42); x.bezierCurveTo(bx - 22, h * 0.36, bx + 22, h * 0.3, bx, h * 0.2); x.stroke(); } }
    escreve(x, texto, w / 2, h * 0.66, h * (texto.length > 6 ? 0.13 : 0.16), '#ffffff', 'rgba(0,0,0,0.35)', 900, w * 0.76);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 11; m.castShadow = false;
  return m;
}

// ================================================================ liquidificador (copo solto com alça e bico)
const GEO_CUBO = new THREE.BoxGeometry(1, 1, 1);
export class Liquidificador78 {
  constructor() {
    const g = (this.g = grupo());
    const PRETO = mat('#2b2f36', { rugosidade: 0.5 });
    g.add(malha(new THREE.BoxGeometry(0.17, 0.11, 0.17), PRETO, [0, 0.055, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.06, 0.07, 0.025, 14), mat('#3a3f47', { rugosidade: 0.4 }), [0, 0.122, 0]));
    this.botao = grupo([malha(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 12), mat('#e8402f', { rugosidade: 0.4 }))], [0, 0.06, 0.088], [Math.PI / 2, 0, 0]);
    g.add(this.botao);
    // copo (filho de `copo`, origem na base do copo)
    const copo = (this.copo = grupo([], [0, 0.135, 0]));
    const vidro = malha(new THREE.LatheGeometry([[0.05, 0], [0.056, 0.01], [0.074, 0.2], [0.078, 0.24], [0.08, 0.245]].map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.32, dupla: true, depthWrite: false }));
    vidro.renderOrder = 6; vidro.castShadow = false;
    copo.add(vidro);
    copo.add(malha(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 16), mat('#d9dde2', { metal: 0.5, rugosidade: 0.3 }), [0, 0.006, 0]));
    // lâmina
    this.lamina = grupo([malha(new THREE.BoxGeometry(0.07, 0.003, 0.012), mat('#c9d0d8', { metal: 0.7, rugosidade: 0.2 })), malha(new THREE.BoxGeometry(0.012, 0.003, 0.06), mat('#c9d0d8', { metal: 0.7, rugosidade: 0.2 }))], [0, 0.02, 0]);
    copo.add(this.lamina);
    // alça (+x) e bico (-x)
    const AL = mat('#2b2f36', { rugosidade: 0.5 });
    copo.add(malha(new THREE.BoxGeometry(0.018, 0.17, 0.03), AL, [0.118, 0.13, 0]));
    copo.add(malha(new THREE.BoxGeometry(0.05, 0.02, 0.03), AL, [0.095, 0.21, 0]));
    copo.add(malha(new THREE.BoxGeometry(0.05, 0.02, 0.03), AL, [0.09, 0.05, 0]));
    copo.add(malha(new THREE.ConeGeometry(0.018, 0.03, 3), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.4, depthWrite: false }), [-0.086, 0.24, 0], [0, 0, Math.PI / 2]));
    // tampa
    this.tampaG = malha(new THREE.CylinderGeometry(0.084, 0.084, 0.018, 16), PRETO, [0, 0.252, 0]);
    copo.add(this.tampaG);
    // conteúdo: pedaços de abacaxi e o purê
    this.nP = 22;
    this.ped = instanciado(GEO_CUBO, mat('#ffd23a', { rugosidade: 0.45 }), this.nP, true);
    for (let i = 0; i < this.nP; i++) this.ped.setColorAt(i, C1.set(i % 4 === 0 ? '#ffe680' : i % 3 ? '#ffd23a' : '#f7c22a'));
    copo.add(this.ped);
    this.mPure = matDin('#f6c42a', { rugosidade: 0.35, liso: true });
    this.pure = malha(new THREE.CylinderGeometry(1, 0.85, 1, 18), this.mPure);
    copo.add(this.pure);
    this.funil = malha(new THREE.ConeGeometry(1, 1, 18, 1, true).rotateX(Math.PI), matDin('#ffde5a', { rugosidade: 0.3, liso: true, dupla: true }));
    copo.add(this.funil);
    g.add(copo);
    this.pega = [0.118, 0.14, 0];   // alça (no copo)
    this.bico = [-0.09, 0.245, 0];  // bico (no copo)
    this.pedacos(0, 0, 0); this.tampa(0);
  }
  tampa(k) { this.tampaG.visible = k > 0.5; }
  /** n: pedaços dentro (0..1 do total), bate: 0..1 (vira purê), t; nivel: 0..1 quanto de purê sobrou (ao despejar). */
  pedacos(n, bate, t, nivel = 1) {
    bate = clamp(bate);
    for (let i = 0; i < this.nP; i++) {
      const k = clamp(n * this.nP - i) * (1 - clamp(bate * 1.6 - (i % 5) * 0.08));
      if (k < 0.05) { this.ped.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.4 + bate * t * 22, r = 0.016 + 0.018 * ((i * 7) % 3) / 2;
      const y = 0.03 + 0.022 * Math.floor(i / 6) + 0.012 * (i % 2);
      const s = 0.026 * k * (0.8 + 0.3 * Math.abs(ruido(i, 3)));
      poe(this.ped, i, Math.cos(a) * r, y + (bate > 0 ? 0.03 * bate * Math.sin(t * 30 + i) : 0), Math.sin(a) * r, s, s * 0.9, s, qEuler(i, i * 0.7 + bate * t * 9, i * 1.3));
    }
    this.ped.instanceMatrix.needsUpdate = true;
    const h = 0.15 * clamp(bate * 1.3) * nivel;
    this.pure.visible = h > 0.004;
    if (this.pure.visible) { const r = lerp(0.055, 0.07, h / 0.15); this.pure.scale.set(r, h, r); this.pure.position.y = 0.012 + h / 2; }
    const giro = bate > 0.05 && bate < 0.98 && nivel > 0.9;
    this.funil.visible = giro;
    if (giro) { this.funil.scale.set(0.05, 0.035, 0.05); this.funil.position.y = 0.012 + h - 0.0174; this.funil.rotation.y = t * 25; }
    this.lamina.rotation.y = bate > 0 && bate < 1 ? t * 60 : 0;
  }
}

// ================================================================ peneira e jarra de medida
export class JarraMedida {
  constructor() {
    const g = (this.g = grupo());
    const vidro = malha(new THREE.LatheGeometry([[0, 0], [0.062, 0], [0.066, 0.01], [0.07, 0.13], [0.072, 0.135]].map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }));
    vidro.renderOrder = 6; vidro.castShadow = false;
    g.add(vidro);
    for (let i = 1; i <= 3; i++) g.add(malha(new THREE.BoxGeometry(0.018, 0.003, 0.003), mat('#d7261e'), [0, 0.032 * i, 0.069]));
    g.add(malha(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.5, depthWrite: false }), [0.075, 0.075, 0], [0, 0, -Math.PI / 2]));
    this.mSuco = matDin('#ffcf3a', { rugosidade: 0.15, liso: true, opacidade: 0.88 });
    this.suco = malha(new THREE.CylinderGeometry(0.066, 0.061, 1, 18), this.mSuco);
    this.suco.renderOrder = 5; this.suco.castShadow = false;
    g.add(this.suco);
    this.pega = [0.112, 0.075, 0]; this.bico = [-0.072, 0.135, 0];
    this.nivel(0);
  }
  nivel(k, cor = '#ffcf3a') {
    const h = 0.12 * clamp(k);
    this.suco.visible = h > 0.002;
    this.suco.scale.set(1, Math.max(1e-4, h), 1); this.suco.position.y = 0.004 + h / 2;
    this.mSuco.color.set(cor);
    this.topo = 0.004 + h;
  }
}
export class Peneira {
  constructor() {
    const ct = canvasTex(256, 256, (x, w, h) => {
      x.clearRect(0, 0, w, h);
      x.strokeStyle = '#8a9099'; x.lineWidth = 3;
      for (let i = 0; i <= w; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    });
    ct.tex.wrapS = ct.tex.wrapT = THREE.RepeatWrapping; ct.tex.repeat.set(3, 2);
    const tela = malha(new THREE.SphereGeometry(0.078, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ map: ct.tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }));
    const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
    const g = (this.g = grupo([tela, malha(new THREE.TorusGeometry(0.079, 0.005, 6, 24), M, [0, 0, 0], [Math.PI / 2, 0, 0])]));
    g.add(malha(new THREE.BoxGeometry(0.14, 0.008, 0.016), mat('#2b2b2b', { rugosidade: 0.5 }), [0.15, 0.004, 0]));
    g.add(malha(new THREE.BoxGeometry(0.03, 0.006, 0.012), M, [-0.088, 0, 0]));
    // polpa que fica na peneira
    this.mPolpa = matDin('#f2c13a', { rugosidade: 0.85 });
    this.polpa = malha(tremer(new THREE.SphereGeometry(0.06, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0.004, 3), this.mPolpa);
    g.add(this.polpa);
    this.fundo = [0, -0.078, 0];
    this.polpaK(0);
  }
  polpaK(k) { k = clamp(k); this.polpa.visible = k > 0.02; this.polpa.scale.set(0.95 * Math.sqrt(k), 0.55 * k, 0.95 * Math.sqrt(k)); this.polpa.position.y = -0.074 + 0.074 * (1 - 0.55 * k) * 0.0; }
}

// ================================================================ panelinha da calda
export class Panela78 {
  constructor(R = 0.085, A = 0.07) {
    this.R = R; this.A = A;
    const g = (this.g = grupo());
    const INOX = mat('#cfd6dd', { metal: 0.55, rugosidade: 0.3, dupla: true });
    g.add(malha(new THREE.LatheGeometry([[0, 0.004], [R * 0.92, 0.004], [R, 0.016], [R, A], [R + 0.004, A + 0.004], [R - 0.004, A + 0.004], [R - 0.006, 0.02], [0, 0.012]].map(([r, y]) => new THREE.Vector2(r, y)), 22), INOX));
    // cabo comprido (para -x local)
    g.add(malha(new THREE.BoxGeometry(0.03, 0.01, 0.022), INOX, [-(R + 0.012), A - 0.01, 0]));
    g.add(malha(new THREE.BoxGeometry(0.15, 0.018, 0.026), mat('#1f2126', { rugosidade: 0.5 }), [-(R + 0.095), A - 0.004, 0], [0, 0, 0.12]));
    this.pega = [-(R + 0.11), A + 0.004, 0];
    this.bico = [R + 0.004, A + 0.004, 0];
    // conteúdo
    this.mC = matDin('#ffcf3a', { rugosidade: 0.12, liso: true });
    this.sup = malha(new THREE.CircleGeometry(R - 0.006, 24).rotateX(-Math.PI / 2), this.mC);
    this.sup.castShadow = false;
    g.add(this.sup);
    // bolhas (meias-esferas que crescem e estouram)
    this.nB = 16;
    this.mB = matDin('#ffd860', { rugosidade: 0.1, liso: true });
    this.bol = instanciado(new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), this.mB, this.nB);
    g.add(this.bol);
    // montinho de mascavo, mel (espiral) e mostarda (bolota)
    this.nA = 70;
    this.acu = instanciado(new THREE.IcosahedronGeometry(1, 0), mat('#ffffff', { rugosidade: 0.9 }), this.nA);
    for (let i = 0; i < this.nA; i++) this.acu.setColorAt(i, C1.set(i % 3 ? '#a86f38' : '#8a5526'));
    g.add(this.acu);
    this.mMel = matDin('#d99a1a', { rugosidade: 0.1, liso: true, opacidade: 0.92 });
    this.mel = malha(new THREE.TorusGeometry(0.03, 0.006, 6, 20), this.mMel, [0, 0, 0], [Math.PI / 2, 0, 0]);
    g.add(this.mel);
    this.most = malha(new THREE.SphereGeometry(0.016, 10, 6), mat('#e8c22a', { rugosidade: 0.5 }), [0, 0, 0], undefined, [1.2, 0.5, 1]);
    g.add(this.most);
    this.conteudo(0);
  }
  /**
   * c: { nivel 0..1, cor, acucar 0..1 (montinho; dissolve com 'mexe'), mel 0..1, mostarda 0..1, ferve 0..1 (bolhas),
   *      grosso 0..1 (bolhas maiores e lentas), t }
   */
  conteudo(n, c = {}) {
    n = clamp(n);
    const y = 0.014 + (this.A - 0.024) * n;
    this.nivel = y;
    this.sup.visible = n > 0.02;
    this.sup.position.y = y; this.sup.scale.setScalar(lerp(0.95, 1, n));
    this.mC.color.set(c.cor ?? '#ffcf3a');
    this.mC.roughness = lerp(0.18, 0.06, clamp(c.grosso ?? 0));
    const t = c.t ?? 0;
    const fe = clamp(c.ferve ?? 0), gr = clamp(c.grosso ?? 0);
    this.mB.color.set(c.cor ?? '#ffcf3a').lerp(C1.set('#ffffff'), 0.12);
    for (let i = 0; i < this.nB; i++) {
      if (fe < 0.02 || n < 0.05) { this.bol.setMatrixAt(i, ZERO); continue; }
      const vel = lerp(2.2, 0.9, gr);
      const f = (t * vel + ruido(i, 3) * 0.5 + i / this.nB) % 1;
      const a = i * 2.4 + Math.floor(t * vel + ruido(i, 3) * 0.5 + i / this.nB) * 1.7, r = (this.R - 0.02) * Math.sqrt(Math.abs(ruido(i + Math.floor(t * vel), 5)));
      const s = lerp(0.006, 0.012, gr) * Math.sin(Math.PI * f) * fe * (0.6 + 0.6 * Math.abs(ruido(i, 6)));
      poe(this.bol, i, Math.cos(a) * r, y, Math.sin(a) * r, s, s * 0.8, s);
    }
    this.bol.instanceMatrix.needsUpdate = true;
    const ac = clamp(c.acucar ?? 0);
    for (let i = 0; i < this.nA; i++) {
      if (ac < 0.02) { this.acu.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39, d = 0.032 * Math.sqrt((i + 0.5) / this.nA);
      const h = 0.012 * (1 - d / 0.034);
      poe(this.acu, i, 0.018 + Math.cos(a) * d, y + h * ac, -0.01 + Math.sin(a) * d, 0.0038 * ac, 0.0038 * ac, 0.0038 * ac, qEuler(i, i * 0.7, i * 1.3));
    }
    this.acu.instanceMatrix.needsUpdate = true;
    const me = clamp(c.mel ?? 0);
    this.mel.visible = me > 0.02; this.mel.position.y = y + 0.001; this.mel.scale.set(me, me, 0.4 * me); this.mel.position.x = -0.02;
    const mo = clamp(c.mostarda ?? 0);
    this.most.visible = mo > 0.02; this.most.position.set(0.025, y + 0.002, 0.03); this.most.scale.set(1.2 * mo, 0.5 * mo, mo);
  }
}

// ================================================================ potinhos, mel, saleiro, gaveteiro
/** Potinho de cerâmica com conteúdo (monte ou liso). pega na borda (+x). */
export function potinho(r = 0.05, cor = '#ffffff', conteudo = '#8a5526', monte = true) {
  const g = grupo([malha(new THREE.LatheGeometry([[0, 0], [r * 0.6, 0], [r * 0.95, r * 0.5], [r, r * 0.75], [r * 0.93, r * 0.75], [r * 0.85, r * 0.45], [0, r * 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 18), mat(cor, { rugosidade: 0.35, dupla: true }))]);
  const mC = matDin(conteudo, { rugosidade: monte ? 0.9 : 0.2, liso: !monte });
  const c = malha(monte ? tremer(new THREE.SphereGeometry(r * 0.82, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.002, 4) : new THREE.CircleGeometry(r * 0.84, 18).rotateX(-Math.PI / 2), mC, [0, r * 0.52, 0], undefined, monte ? [1, 0.45, 1] : 1);
  g.add(c);
  g.userData = { pega: [r * 0.95, r * 0.7, 0], bico: [-r, r * 0.75, 0], conteudo: c, mC };
  return g;
}
/** Pote de vidro de mel (bico em -x, pega no corpo). */
export function poteMel() {
  const g = grupo([malha(new THREE.LatheGeometry([[0, 0], [0.038, 0], [0.042, 0.012], [0.042, 0.075], [0.03, 0.09], [0.022, 0.095], [0.022, 0.105], [0, 0.105]].map(([a, b]) => new THREE.Vector2(a, b)), 16), mat('#ffe6a0', { rugosidade: 0.05, opacidade: 0.4, dupla: true, depthWrite: false }))]);
  g.add(malha(new THREE.CylinderGeometry(0.039, 0.039, 0.065, 16), mat('#e0a21a', { rugosidade: 0.15, emissivo: '#5a3000', brilho: 0.3 }), [0, 0.04, 0]));
  const ct = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); escreve(x, 'MEL', w / 2, h / 2 + 4, h * 0.7, '#b36b00', null, 900, w * 0.8); });
  g.add(malha(new THREE.CylinderGeometry(0.0435, 0.0435, 0.03, 16, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.5, side: THREE.DoubleSide }), [0, 0.045, 0]));
  g.userData = { pega: [0.045, 0.05, 0], bico: [-0.022, 0.105, 0] };
  return g;
}
/** Saleiro de vidro (sal branco, tampa de metal com furinhos). Base na origem. */
export function saleiro() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.028, 0.03, 0.08, 14), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.45, depthWrite: false }), [0, 0.04, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.025, 0.027, 0.06, 14), mat('#ffffff', { rugosidade: 0.9 }), [0, 0.032, 0]));
  g.add(malha(new THREE.SphereGeometry(0.029, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 }), [0, 0.08, 0], undefined, [1, 0.7, 1]));
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 6), mat('#2b2b2b'), [Math.cos(i * 1.26) * 0.01 * (i ? 1 : 0), 0.1, Math.sin(i * 1.26) * 0.01 * (i ? 1 : 0)]));
  g.userData = { pega: [0.042, 0.045, 0] };
  return g;
}
/** Gaveteiro de madeira com uma gaveta que abre para +z. Base na origem. abrir(k). */
export class Gaveteiro {
  constructor(L = 0.24, A = 0.13, P = 0.2) {
    const MAD = mat('#b07a44', { rugosidade: 0.7 }), MAD2 = mat('#9a6634', { rugosidade: 0.7 });
    const g = (this.g = grupo());
    const e = 0.012;
    g.add(malha(new THREE.BoxGeometry(L, e, P), MAD, [0, A - e / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, e, P), MAD, [0, e / 2, 0]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(e, A, P), MAD, [s * (L / 2 - e / 2), A / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, A, e), MAD, [0, A / 2, -P / 2 + e / 2]));
    const gav = (this.gaveta = grupo());
    const li = L - 2 * e - 0.006, ai = A - 2 * e - 0.006, pi = P - e - 0.01;
    gav.add(malha(new THREE.BoxGeometry(li, 0.008, pi), MAD2, [0, 0.004, 0]));
    for (const s of [-1, 1]) gav.add(malha(new THREE.BoxGeometry(0.008, ai * 0.8, pi), MAD2, [s * (li / 2 - 0.004), ai * 0.4, 0]));
    gav.add(malha(new THREE.BoxGeometry(li, ai * 0.8, 0.008), MAD2, [0, ai * 0.4, -pi / 2 + 0.004]));
    gav.add(malha(new THREE.BoxGeometry(L - 0.004, A - 2 * e - 0.002, 0.014), mat('#d7261e', { rugosidade: 0.6 }), [0, (A - 2 * e) / 2, pi / 2]));
    gav.add(malha(new THREE.SphereGeometry(0.011, 10, 6), mat('#f3d36b', { metal: 0.3, rugosidade: 0.3 }), [0, (A - 2 * e) / 2, pi / 2 + 0.012]));
    gav.position.set(0, e + 0.002, 0.004);
    g.add(gav);
    this.P = P; this.pi = pi; this.A = A; this.e = e;
    this.abrir(0);
  }
  abrir(k) { this.gaveta.position.z = 0.004 + clamp(k) * this.pi * 0.72; }
  /** puxador (mundo) */
  puxador() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(V2.set(0, (this.A - 2 * this.e) / 2, this.pi / 2 + 0.02)).toArray(); }
  dentro() { this.gaveta.updateMatrixWorld(true); return this.gaveta.localToWorld(V2.set(0, 0.008, 0.02)).toArray(); }
}

// ================================================================ fogo em línguas de chama em camadas (igual ao ep. 75)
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
  }
}

// ================================================================ balança de cozinha digital
export class BalancaCozinha {
  constructor() {
    const g = (this.g = grupo());
    g.add(malha(new THREE.BoxGeometry(0.22, 0.03, 0.26), mat('#f4f4f2', { rugosidade: 0.4 }), [0, 0.015, 0]));
    g.add(malha(new THREE.CylinderGeometry(0.092, 0.092, 0.008, 28), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.25 }), [0, 0.034, -0.028]));
    this.ct = canvasTex(256, 96, () => {});
    const vis = malha(new THREE.PlaneGeometry(0.1, 0.036), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.0305, 0.1], [-Math.PI / 2, 0, 0]);
    vis.castShadow = false;
    g.add(vis);
    this.topo = 0.038; this.centro = [0, 0.038, -0.028]; this.txt = null;
    this.peso(0);
  }
  peso(kg) {
    const txt = kg <= 0.001 ? '0,00 kg' : `${kg.toFixed(2).replace('.', ',')} kg`;
    if (txt === this.txt) return;
    this.txt = txt;
    this.ct.redesenhar((x, w, h) => { x.fillStyle = '#16201a'; x.fillRect(0, 0, w, h); escreve(x, txt, w / 2, h / 2 + 4, h * 0.7, '#7dff8a', null, 900, w * 0.9); });
  }
}

// ================================================================ abacaxi e cereja (enfeite da travessa)
export function rodelaAbacaxi(R = 0.04) {
  const { tex } = canvasTex(128, 128, (x) => {
    x.fillStyle = '#c9861c'; x.beginPath(); x.arc(64, 64, 63, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffcf3a'; x.beginPath(); x.arc(64, 64, 55, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#f0a822'; x.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.beginPath(); x.moveTo(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18); x.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); x.stroke(); }
    x.fillStyle = 'rgba(190,110,20,0.5)'; x.beginPath(); x.arc(64, 64, 55, 0, Math.PI * 2); x.arc(64, 64, 42, 0, Math.PI * 2, true); x.fill();
  });
  const geo = new THREE.LatheGeometry([[R * 0.3, 0], [R, 0], [R, 0.01], [R * 0.3, 0.01], [R * 0.3, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 24);
  const lado = new THREE.MeshPhysicalMaterial({ color: '#e0a024', roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const g = grupo([malha(geo, lado)]);
  const topo = malha(new THREE.RingGeometry(R * 0.3, R, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.1 }), [0, 0.0102, 0]);
  const uv = topo.geometry.attributes.uv, p = topo.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * R), 0.5 - p.getZ(i) / (2 * R));
  g.add(topo);
  return g;
}
export function cereja() {
  return grupo([malha(new THREE.SphereGeometry(0.012, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#c8102a', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })), malha(new THREE.CylinderGeometry(0.0012, 0.0012, 0.02, 6), new THREE.MeshStandardMaterial({ color: '#4a7a2a', roughness: 0.6 }), [0.003, 0.018, 0], [0, 0, -0.3])]);
}

// ================================================================ luva térmica (vermelha com punho branco)
/** Luva para pôr no lugar da mão: dedos para +y, palma para +z. */
export function luvaTermica() {
  const ct = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#efe9df'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,135,115,0.55)'; x.lineWidth = 3;
    for (let i = -h; i < w + h; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
  });
  const M = new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.9 });
  const g = grupo();
  g.add(malha(new THREE.CapsuleGeometry(0.05, 0.075, 4, 10), M, [0, 0.055, 0], undefined, [1, 1, 0.62]));
  g.add(malha(new THREE.CapsuleGeometry(0.02, 0.04, 3, 8), M, [-0.05, 0.04, 0.012], [0, 0, 0.75]));
  g.add(malha(new THREE.CylinderGeometry(0.052, 0.056, 0.035, 14), mat('#1f8a45', { rugosidade: 0.9 }), [0, -0.02, 0], undefined, [1, 1, 0.7]));
  return g;
}

// ================================================================ o Tio (boneco genérico, camisa de Natal)
function texCamisa() {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#c41f26'; x.fillRect(0, 0, w, h);
    const floco = (cx, cy, r) => {
      x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
    };
    const arv = (cx, cy, r) => { x.fillStyle = '#1f8a45'; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.7, cy + r * 0.6); x.lineTo(cx - r * 0.7, cy + r * 0.6); x.closePath(); x.fill(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(cx, cy - r, 3, 0, 7); x.fill(); };
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = (i + 0.5 + (j % 2) * 0.5) * (w / 4), cy = (j + 0.5) * (h / 4);
      if ((i + j) % 2) floco(cx, cy, 11); else arv(cx, cy, 13);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
export class Tio extends Cozinheira {
  constructor() {
    super();
    const tex = texCamisa();
    const tCorpo = tex.clone(); tCorpo.repeat.set(2, 1.6); tCorpo.needsUpdate = true;
    const tBraco = tex.clone(); tBraco.repeat.set(0.8, 0.8); tBraco.needsUpdate = true;
    const CAMISA = new THREE.MeshStandardMaterial({ map: tCorpo, roughness: 0.85, flatShading: true });
    const MANGA = new THREE.MeshStandardMaterial({ map: tBraco, roughness: 0.85, flatShading: true });
    const PELE = mat('#c98d64', { rugosidade: 0.85 });
    const CABELO = mat('#a19c96', { rugosidade: 0.9 });
    const PB = new Set(this.bracos.flatMap((b) => [b.sup, b.inf, b.cot]));
    this.corpo.traverse((o) => {
      if (!o.isMesh || !o.material?.color) return;
      const hex = '#' + o.material.color.getHexString();
      if (PB.has(o) || this.bracos.some((b) => b.ombro && o.position.distanceTo(b.ombro) < 1e-3)) { o.material = MANGA; return; }
      if (hex === '#fbfaf6') { o.material = CAMISA; o.scale.set(1.1, 1, 1.1); return; }   // tronco (barriguinha)
      if (hex === '#e8402f') { o.visible = false; return; }                                  // avental
      if (hex === '#e8352b') { o.material = mat('#1f8a45', { rugosidade: 0.8 }); if (o.geometry.type === 'ConeGeometry') o.visible = false; return; }   // gola verde
      if (hex === '#2b2b2b') { o.material = mat('#ffffff', { rugosidade: 0.5 }); o.position.z += 0.02; return; }   // botões
      if (hex === '#2f3542') { o.material = mat('#3d5a80', { rugosidade: 0.85 }); return; }   // calça jeans
      if (hex === '#1d1d22') { o.material = mat('#5a3a22', { rugosidade: 0.7 }); return; }    // sapato
      if (hex === '#d9a27a') { o.material = PELE; return; }
    });
    // cabeça: sem chapéu, sem rabo de cavalo, sem franja de menina; cabelo grisalho, bigode, sem cílios
    for (const c of this.cab.g.children) {
      const p = c.position;
      if (c.isGroup && Math.abs(p.y - 0.42) < 1e-3) { c.visible = false; continue; }
      if (Math.abs(p.x - 0.48) < 1e-3 && Math.abs(p.z + 0.42) < 1e-3) { c.visible = false; continue; }
      if (Math.abs(p.x - 0.38) < 1e-3 && Math.abs(p.z + 0.38) < 1e-3) { c.visible = false; continue; }
      if (c.isMesh && c.geometry.type === 'ConeGeometry') { c.visible = false; continue; }
      if (c.isMesh && c.material?.color?.getHexString() === '4a2716') c.material = CABELO;
      if (c.isMesh && c.material?.color?.getHexString() === 'd9a27a') c.material = PELE;
    }
    for (const o of [this.cab.olhoE, this.cab.olhoD]) o.children.slice(2).forEach((l) => (l.visible = false));
    this.cab.sobE.scale.set(1.15, 1.5, 1); this.cab.sobD.scale.set(1.15, 1.5, 1);
    // topete curto na frente (cabelo de homem)
    for (let i = -2; i <= 2; i++) this.cab.g.add(malha(new THREE.SphereGeometry(0.12, 8, 6), CABELO, [i * 0.14, 0.5 - Math.abs(i) * 0.03, 0.38 - Math.abs(i) * 0.04], undefined, [1, 0.55, 0.8]));
    // bigode grisalho (entre -0,13 e -0,21, colado ao rosto)
    const BIG = mat('#d4d0cb', { rugosidade: 0.8 });
    for (const s of [-1, 1]) this.cab.g.add(malha(new THREE.SphereGeometry(1, 10, 6), BIG, [s * 0.085, -0.165, 0.585], [0.25, s * 0.28, -s * 0.15], [0.11, 0.038, 0.045]));
    // mão direita com luva térmica (posta pela cena)
    this.luva = luvaTermica();
    this.expressao('feliz');
  }
}
