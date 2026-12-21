// Ep. 73 (Natal 3/20, pernil assado): peças do prato e do Natal. Tudo é função pura de t.
// - Pernil: peça com osso e pele em losangos (lathe ao longo de +x, osso saindo em +x), estados de pele
//   (crua, congelada, marinada, assando, dourada com pururuca), riscos progressivos, corte em `uc` com a ponta
//   que rola de lado e a face do corte (miolo cru vermelho, rosado ou cozido), cristais de gelo, tempero e bolhas.
// - Fatia (face do corte dos dois lados), Assadeira funda (caldo), FornoBancada (porta, grade que desliza,
//   resistências, visor), Pilao + maoPilao, meiaFruta, Calendario (folhas viram), PiscaPisca, gorro de Papai Noel,
//   dedos (mão aberta e joinha), Lencol (pano/papel que desce e cobre), CaiFica (peças que caem e ficam), selo e
//   placas da série (árvore desenhada, sem emoji).
import { THREE, mat, malha, grupo, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const UP = new THREE.Vector3(0, 1, 0);
const V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// ================================================================ pernil
export const PR = { R: 0.1, L: 0.34, V: 0.82, BASE: 0.38 };
PR.hAx = PR.BASE * PR.R;   // altura do eixo sobre a tábua
/** raio relativo (0..1) ao longo do comprimento u (0 = ponta redonda, 1 = canela, onde sai o osso). */
export function fPerfil(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 0.27;
  if (u < 0.34) { const a = (0.34 - u) / 0.34; return Math.sqrt(Math.max(0, 1 - a * a)); }
  return 0.27 + 0.73 * (1 - sstep((u - 0.34) / 0.66));
}
/** y relativo ao eixo depois do achatamento (topo 0,82; base plana). */
const achata = (y) => (y >= 0 ? y * PR.V : Math.max(y * PR.V, -PR.hAx));
const xDeU = (u) => u * PR.L - PR.L / 2;

function amostrasU(u0, u1) {
  const base = [0, 0.004, 0.012, 0.025, 0.045, 0.07, 0.1, 0.14, 0.19, 0.25, 0.31, 0.37, 0.43, 0.49, 0.55, 0.61, 0.67, 0.72, 0.77, 0.82, 0.87, 0.91, 0.95, 0.98, 1.0];
  const us = base.filter((u) => u > u0 + 1e-4 && u < u1 - 1e-4);
  return [u0, ...us, u1];
}
/** Lathe de u0 a u1 (com o fecho da canela se u1 = 1), já deitado em +x, achatado e com uv.y = u. */
function geoCorpo(u0, u1, fechaCanela) {
  const { R, L } = PR;
  const pts = amostrasU(u0, u1).map((u) => new THREE.Vector2(Math.max(1e-4, R * fPerfil(u)), u * L));
  if (u0 <= 0) pts[0].x = 0;
  if (fechaCanela) { pts.push(new THREE.Vector2(R * 0.2, L + 0.007), new THREE.Vector2(0.016, L + 0.012)); }
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateZ(-Math.PI / 2);                     // eixo do torno (y) -> +x
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - L / 2;
    p.setXYZ(i, x, achata(p.getY(i)) + PR.hAx, p.getZ(i));
    uv.setY(i, clamp((x + L / 2) / L));
  }
  geo.computeVertexNormals();
  return geo;
}
/** Contorno da seção em u (no plano [z, y relativo ao eixo]). */
function contornoSecao(u, n = 40) {
  const r = PR.R * fPerfil(u);
  const out = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out.push([r * Math.sin(a), achata(r * Math.cos(a))]); }
  return out;
}
const UVC = (z, y) => [0.5 + z / (2.4 * PR.R), 0.5 + y / (2.4 * PR.R)];
/** Desenha a face do corte na textura (mesmo mapa UVC): pele, gordura, carne, miolo e osso (ou furo). */
function desenhaCorte(x, w, h, u, o) {
  const cont = contornoSecao(u, 48);
  const px = (z, y, k = 1) => { const [a, b] = UVC(z * k, y * k); return [a * w, (1 - b) * h]; };
  const caminho = (k) => { x.beginPath(); cont.forEach(([z, y], i) => { const [a, b] = px(z, y, k); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.closePath(); };
  x.fillStyle = o.pele; caminho(1.0); x.fill();
  x.fillStyle = o.gordura; caminho(0.93); x.fill();
  x.fillStyle = o.carne; caminho(0.85); x.fill();
  const [cx, cy] = px(0, 0);
  const rm = o.mioloR * PR.R * fPerfil(u) / (2.4 * PR.R) * w;
  const g = x.createRadialGradient(cx, cy, rm * 0.15, cx, cy, rm);
  g.addColorStop(0, o.miolo); g.addColorStop(0.6, o.miolo); g.addColorStop(1, o.carne);
  x.save(); caminho(0.85); x.clip();
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  // fibras
  x.strokeStyle = 'rgba(80,30,20,0.12)'; x.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const a = i * 0.9; x.beginPath(); x.moveTo(cx + Math.cos(a) * rm * 0.3, cy + Math.sin(a) * rm * 0.3); x.lineTo(cx + Math.cos(a + 0.3) * w * 0.4, cy + Math.sin(a + 0.3) * w * 0.4); x.stroke(); }
  if (o.suco) {
    // caldo escorrendo do miolo para baixo, brilhante
    x.fillStyle = o.suco;
    x.beginPath(); x.ellipse(cx + w * 0.01, cy + rm * 0.9, rm * 0.35, rm * 1.1, 0, 0, Math.PI * 2); x.fill();
    x.fillRect(cx - rm * 0.12, cy, rm * 0.24, h);
  }
  x.restore();
  // brilho úmido
  x.fillStyle = 'rgba(255,255,255,0.28)'; x.beginPath(); x.ellipse(cx - rm * 0.7, cy - rm * 0.6, rm * 0.45, rm * 0.18, -0.5, 0, Math.PI * 2); x.fill();
  const ro = 0.017 / (2.4 * PR.R) * w;
  if (o.osso) {
    x.fillStyle = '#efe4cf'; x.beginPath(); x.arc(cx, cy, ro, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#c99a78'; x.beginPath(); x.arc(cx, cy, ro * 0.45, 0, Math.PI * 2); x.fill();
  } else if (o.furo) {
    x.fillStyle = '#5a1418'; x.beginPath(); x.arc(cx, cy, ro, 0, Math.PI * 2); x.fill();
  }
}
/** Face plana da seção em u, virada para +x (sentido 1) ou -x (sentido -1). */
function geoFace(u, sentido) {
  const s = new THREE.Shape();
  contornoSecao(u, 48).forEach(([z, y], i) => (i ? s.lineTo(-z * sentido, y) : s.moveTo(-z * sentido, y)));
  const geo = new THREE.ShapeGeometry(s);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const [a, b] = UVC(-p.getX(i) * sentido, p.getY(i)); uv.setXY(i, a, b); }
  geo.rotateY(sentido * Math.PI / 2);
  geo.translate(xDeU(u), PR.hAx, 0);
  return geo;
}
/** Desenho da pele: losangos (riscos 0..1 da ponta redonda à canela), aberto 0..1 (cortes abertos do assado). */
function desenhaPele(x, w, h, riscos, aberto) {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    x.fillStyle = `rgba(${ruido(i, 3) > 0 ? '255,255,255' : '90,50,30'},${0.05 + 0.05 * Math.abs(ruido(i, 4))})`;
    x.beginPath(); x.ellipse((ruido(i, 1) * 0.5 + 0.5) * w, (ruido(i, 2) * 0.5 + 0.5) * h, 10 + 18 * Math.abs(ruido(i, 5)), 6 + 10 * Math.abs(ruido(i, 6)), ruido(i, 7) * 3, 0, Math.PI * 2); x.fill();
  }
  if (riscos <= 0.001) return;
  const NA = 16, NV = 9;
  x.save();
  x.beginPath(); x.rect(0, h * (1 - riscos), w, h * riscos); x.clip();
  if (aberto > 0.01) {
    // miolo estufado de cada losango (pururuca)
    for (let a = 0; a < NA; a++) for (let b = 0; b < NV; b++) {
      const uu = (a + 0.5) / NA, vv = (b + 0.5) / NV;
      x.fillStyle = `rgba(255,236,190,${0.35 * aberto})`;
      x.beginPath(); x.ellipse(uu * w, (1 - vv) * h, w / NA * 0.32, h / NV * 0.3, 0, 0, Math.PI * 2); x.fill();
    }
  }
  x.lineCap = 'round';
  x.strokeStyle = aberto > 0.01 ? `rgb(${lerp(150, 105, aberto)},${lerp(95, 55, aberto)},${lerp(80, 25, aberto)})` : '#a8705f';
  x.lineWidth = lerp(3, 6.5, aberto);
  for (let k = -NV - 1; k <= NA + NV + 1; k++) {
    for (const sg of [1, -1]) {
      // NA*u + sg*NV*v = k
      x.beginPath();
      for (let j = 0; j <= 12; j++) {
        const v = j / 12, u = (k - sg * NV * v) / NA;
        const X = u * w, Y = (1 - v) * h;
        if (j) x.lineTo(X, Y); else x.moveTo(X, Y);
      }
      x.stroke();
    }
  }
  x.restore();
}

/** Ponto na pele: u ao longo, ang a partir do topo (rad), afastado `off` da superfície (local do pernil). */
export function pontoPele(u, ang, off = 0) {
  const r = PR.R * fPerfil(u);
  const z = r * Math.sin(ang), y = r * Math.cos(ang) * PR.V;
  const n = V1.set(0, Math.cos(ang) / PR.V, Math.sin(ang)).normalize();
  return { p: [xDeU(u), PR.hAx + y + n.y * off, z + n.z * off], n: n.toArray() };
}

export class Pernil {
  constructor(uc = 0.72) {
    this.uc = uc;
    const g = (this.g = grupo());
    const ct = (this.ctPele = canvasTex(1024, 512, (x, w, h) => desenhaPele(x, w, h, 0, 0)));
    this.mPele = matDin('#f4c9b5', { rugosidade: 0.55, liso: true });
    this.mPele.map = ct.tex;
    this.corpo = malha(geoCorpo(0, uc, false), this.mPele);
    g.add(this.corpo);
    this.ponta = grupo([], [0, 0, 0]);
    this.pontaM = malha(geoCorpo(uc, 1, true), this.mPele);
    this.ponta.add(this.pontaM);
    g.add(this.ponta);
    // faces do corte (só aparecem com o corte aberto)
    this.ctCorte = canvasTex(512, 512, () => {});
    this.mCorte = new THREE.MeshStandardMaterial({ map: this.ctCorte.tex, roughness: 0.3 });
    this.faceCorpo = malha(geoFace(uc, 1), this.mCorte);
    this.facePonta = malha(geoFace(uc, -1), this.mCorte);
    this.ponta.add(this.facePonta);
    g.add(this.faceCorpo);
    // osso: um toco no corpo (passa da face 1,5 cm) e o resto na ponta, com a cabeça na canela
    this.mOsso = matDin('#efe4cf', { rugosidade: 0.5, liso: true });
    const xs = xDeU(Math.max(0.5, uc - 0.2)), xc = xDeU(uc), xe = PR.L / 2 + 0.05;
    this.temOsso = uc > 0.55;
    this.ossoCorpo = malha(new THREE.CylinderGeometry(0.0165, 0.0165, Math.max(0.01, xc + 0.015 - xs), 12).rotateZ(Math.PI / 2), this.mOsso, [(xs + xc + 0.015) / 2, PR.hAx, 0]);
    this.ossoCorpo.visible = this.temOsso;
    g.add(this.ossoCorpo);
    this.ponta.add(malha(new THREE.CylinderGeometry(0.0165, 0.0165, xe - xc, 12).rotateZ(Math.PI / 2), this.mOsso, [(xc + xe) / 2, PR.hAx, 0]));
    this.ponta.add(malha(new THREE.SphereGeometry(0.025, 14, 10), this.mOsso, [xe + 0.008, PR.hAx + 0.004, 0.006], undefined, [0.85, 1, 1.15]));
    this.ponta.add(malha(new THREE.SphereGeometry(0.019, 12, 8), this.mOsso, [xe + 0.004, PR.hAx - 0.006, -0.016]));
    // decorações na pele: gelo, tempero, bolhas da pururuca (as da ponta vão junto com ela quando rola)
    const amostra = (n, seed, a0 = 1.25) => Array.from({ length: n }, (_, i) => ({ u: 0.06 + 0.9 * (0.5 + 0.5 * ruido(i, seed)), a: a0 * ruido(i, seed + 1), k: Math.abs(ruido(i, seed + 2)), r: ruido(i, seed + 3) }));
    const duas = (pts, geo, m, cores) => {
      const lados = [pts.filter((q) => q.u < uc - 0.02), pts.filter((q) => q.u > uc + 0.02)];
      return lados.map((lista, j) => {
        const im = instanciado(geo, m, Math.max(1, lista.length));
        if (cores) lista.forEach((_, i) => im.setColorAt(i, C1.set(cores[i % cores.length])));
        (j ? this.ponta : g).add(im);
        return { im, lista };
      });
    };
    this.dGelo = duas(amostra(90, 11), new THREE.OctahedronGeometry(1, 0), mat('#ffffff', { rugosidade: 0.2, emissivo: '#dff4ff', brilho: 0.4 }));
    this.dTemp = duas(amostra(110, 21), new THREE.BoxGeometry(1, 0.6, 1), mat('#ffffff', { rugosidade: 0.6 }), ['#f3e8c0', '#efe0a8', '#2a221c', '#f6eed0', '#3a2e24']);
    this.mBolha = matDin('#f0b55a', { rugosidade: 0.3, liso: true });
    this.dBolha = duas(amostra(260, 31, 1.4), new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), this.mBolha);
    this.chavePele = ''; this.chaveCorte = '';
    this.aplicar({});
  }
  /** Ponto da pele (mundo). */
  mundo(u, ang, off = 0) { this.g.updateMatrixWorld(true); const { p } = pontoPele(u, ang, off); return this.g.localToWorld(V1.set(...p)).toArray(); }
  local(p) { this.g.updateMatrixWorld(true); return this.g.localToWorld(V1.set(...p)).toArray(); }
  /**
   * e: { cor, rug, brilho, riscos, aberto, gelo, tempero, bolhas, t, corte (0..1 a ponta rola de lado),
   *      faceCorte: { carne, miolo, mioloR, suco }, osso: cor }
   */
  aplicar(e = {}) {
    this.mPele.color.set(e.cor ?? '#f4c9b5');
    this.mPele.roughness = e.rug ?? 0.55;
    this.mPele.emissive.set(e.emissivo ?? '#000000'); this.mPele.emissiveIntensity = e.brilho ?? 0;
    const riscos = Math.round(clamp(e.riscos ?? 0) * 24) / 24, aberto = Math.round(clamp(e.aberto ?? 0) * 8) / 8;
    const ch = `${riscos}|${aberto}`;
    if (ch !== this.chavePele) { this.chavePele = ch; this.ctPele.redesenhar((x, w, h) => desenhaPele(x, w, h, riscos, aberto)); }
    this.mOsso.color.set(e.osso ?? '#efe4cf');
    const t = e.t ?? 0;
    const dec = (pares, fn) => pares.forEach(({ im, lista }) => { lista.forEach((q, i) => fn(im, q, i)); im.instanceMatrix.needsUpdate = true; });
    // gelo
    const gl = clamp(e.gelo ?? 0);
    dec(this.dGelo, (im, q, i) => {
      if (gl < 0.01) { im.setMatrixAt(i, ZERO); return; }
      const { p, n } = pontoPele(q.u, q.a, 0.002);
      Q1.setFromUnitVectors(UP, V1.set(...n));
      const s = 0.006 * (0.5 + q.k) * gl;
      poe(im, i, p[0], p[1], p[2], s, s * 0.35, s * 1.3, Q1);
    });
    // tempero (alho, pimenta)
    const tp = clamp(e.tempero ?? 0);
    dec(this.dTemp, (im, q, i) => {
      if (tp < 0.01) { im.setMatrixAt(i, ZERO); return; }
      const { p, n } = pontoPele(q.u, q.a, 0.001);
      Q1.setFromUnitVectors(UP, V1.set(...n));
      const s = 0.0036 * (0.6 + q.k) * tp;
      poe(im, i, p[0], p[1], p[2], s, s, s, Q1);
    });
    // bolhas da pururuca (crescem com `bolhas`, algumas estalam)
    const bl = clamp(e.bolhas ?? 0);
    this.mBolha.color.set(e.corBolha ?? '#f0b55a');
    dec(this.dBolha, (im, q, i) => {
      const k = clamp(bl * 1.7 - q.k * 0.7);
      if (k < 0.02) { im.setMatrixAt(i, ZERO); return; }
      const est = e.estala ? Math.max(0, Math.sin(t * (5 + 3 * q.k) + i)) ** 6 * 0.4 : 0;
      const { p, n } = pontoPele(q.u, q.a, -0.001);
      Q1.setFromUnitVectors(UP, V1.set(...n));
      const s = 0.0042 * (0.55 + 0.8 * Math.abs(q.r)) * k * (1 + est);
      poe(im, i, p[0], p[1], p[2], s, s * 0.6, s, Q1);
    });
    // corte
    const kc = clamp(e.corte ?? 0);
    const aberto2 = kc > 0.001;
    this.faceCorpo.visible = aberto2; this.facePonta.visible = aberto2;
    this.ossoCorpo.visible = this.temOsso;
    this.ponta.visible = e.semPonta ? false : true;
    // a ponta rola de lado (para -z local) e se afasta: gira em volta do eixo x na base e sobe o que afundaria
    const th = 0.62 * kc;
    this.ponta.position.set(0.035 * kc, 0.055 * Math.sin(th), -0.12 * kc);
    this.ponta.rotation.set(-th, 0, 0);
    if (aberto2) {
      const fc = e.faceCorte ?? {};
      const o = { pele: fc.pele ?? '#b9672a', gordura: fc.gordura ?? '#f3e3c4', carne: fc.carne ?? '#cfa27e', miolo: fc.miolo ?? '#b8303a', mioloR: fc.mioloR ?? 0.62, suco: fc.suco ?? null, osso: this.temOsso };
      const ch2 = JSON.stringify(o);
      if (ch2 !== this.chaveCorte) { this.chaveCorte = ch2; this.ctCorte.redesenhar((x, w2, h2) => desenhaCorte(x, w2, h2, this.uc, o)); }
    }
  }
  /** Altura (mundo) do topo do pernil ou da tenda de um pano por cima, no ponto (xw, zw); base = y da tábua. */
  altura(xw, zw, rotY = this.g.rotation.y) {
    const P = this.g.position;
    const dx = xw - P.x, dz = zw - P.z, c = Math.cos(rotY), s = Math.sin(rotY);
    const x = dx * c - dz * s, z = dx * s + dz * c;
    const u = (x + PR.L / 2) / PR.L;
    const r = u > 0 && u < 1 ? PR.R * fPerfil(u) : 0;
    let top = 0;
    if (r > 0 && Math.abs(z) < r) top = PR.hAx + PR.V * Math.sqrt(r * r - z * z);
    const ez = Math.max(0, Math.abs(z) - r), ex = u < 0 ? -u * PR.L : u > 1 ? (u - 1) * PR.L : 0;
    const tenda = PR.hAx + 0.012 - 1.35 * Math.hypot(ez, ex);
    return P.y + Math.max(0, top, tenda);
  }
}

/** Fatia do pernil (seção em u), deitada: face do corte para +y. Pivô no centro do eixo. */
export class Fatia {
  constructor(u = 0.45, esp = 0.016) {
    const s = new THREE.Shape();
    contornoSecao(u, 48).forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 4 });
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const [a, b] = UVC(p.getX(i), p.getY(i)); uv.setXY(i, a, b); }
    geo.translate(0, 0, -esp / 2);
    this.ct = canvasTex(512, 512, () => {});
    this.m = malha(geo, new THREE.MeshStandardMaterial({ map: this.ct.tex, roughness: 0.32 }));
    this.g = grupo([this.m]);
    this.u = u; this.esp = esp; this.chave = '';
    this.deitar(1);
  }
  /** 0 = em pé (face para +z), 1 = deitada (tomba para +z: a outra face fica para cima). */
  deitar(k) { this.m.rotation.set(Math.PI / 2 * k, 0, 0); this.m.position.set(0, (PR.hAx) * (1 - k) + this.esp / 2 * k, 0); }
  aplicar(fc = {}) {
    const o = { pele: fc.pele ?? '#b9672a', gordura: fc.gordura ?? '#f3e3c4', carne: fc.carne ?? '#d8ae8c', miolo: fc.miolo ?? '#eda3a0', mioloR: fc.mioloR ?? 0.6, suco: fc.suco ?? null, osso: false };
    const ch = JSON.stringify(o);
    if (ch !== this.chave) { this.chave = ch; this.ct.redesenhar((x, w, h) => desenhaCorte(x, w, h, this.u, o)); }
  }
}

// ================================================================ assadeira funda
export class Assadeira {
  constructor(L = 0.46, P = 0.31, A = 0.075) {
    this.L = L; this.P = P; this.A = A;
    const g = (this.g = grupo());
    const M = mat('#d9dee4', { metal: 0.3, rugosidade: 0.38 });
    const e = 0.007;
    g.add(malha(new THREE.BoxGeometry(L, e, P), M, [0, e / 2, 0]));
    for (const s of [-1, 1]) {
      g.add(malha(new THREE.BoxGeometry(L, A, e), M, [0, A / 2, s * (P / 2 - e / 2)]));
      g.add(malha(new THREE.BoxGeometry(e, A, P), M, [s * (L / 2 - e / 2), A / 2, 0]));
      g.add(malha(new THREE.BoxGeometry(L + 0.02, 0.008, 0.016), M, [0, A, s * (P / 2 + 0.002)]));
      g.add(malha(new THREE.BoxGeometry(0.016, 0.008, P + 0.02), M, [s * (L / 2 + 0.002), A, 0]));
      g.add(malha(new THREE.TorusGeometry(0.035, 0.007, 6, 14, Math.PI), M, [s * (L / 2 + 0.01), A - 0.004, 0], [-Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]));
    }
    this.mCaldo = matDin('#e89a3a', { rugosidade: 0.08, opacidade: 0.85, liso: true });
    this.caldoM = malha(new THREE.PlaneGeometry(L - 2 * e, P - 2 * e).rotateX(-Math.PI / 2), this.mCaldo, [0, 0.012, 0]);
    this.caldoM.castShadow = false;
    g.add(this.caldoM);
    this.alcas = [[-(L / 2 + 0.04), A, 0], [L / 2 + 0.04, A, 0]];
    this.caldo(0);
  }
  /** nível 0..1 (até 3,5 cm), cor. */
  caldo(n, cor = '#e89a3a', opac = 0.85) {
    this.caldoM.visible = n > 0.01;
    this.caldoM.position.y = 0.008 + 0.03 * clamp(n);
    this.mCaldo.color.set(cor); this.mCaldo.opacity = opac;
  }
}

// ================================================================ forno elétrico de bancada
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
    // interior (paredes vistas por dentro) que esquenta
    this.mInt = matDin('#4a4440', { rugosidade: 0.7, dupla: true });
    const cav = malha(new THREE.BoxGeometry(0.555, 0.315, 0.455), this.mInt, [-0.09, 0.215, 0.005]);
    cav.material.side = THREE.BackSide; cav.castShadow = false;
    g.add(cav);
    // resistências (em cima e embaixo)
    this.mRes = matDin('#3a3a3a', { rugosidade: 0.5, emissivo: '#ff5a1a', brilho: 0 });
    for (const y of [0.075, 0.355]) for (const z of [-0.13, 0, 0.13]) g.add(malha(new THREE.CylinderGeometry(0.005, 0.005, 0.52, 6).rotateZ(Math.PI / 2), this.mRes, [-0.09, y, z]));
    // grade que desliza (y 0,115)
    this.grade = grupo([], [-0.09, 0.115, 0]);
    for (let i = 0; i < 9; i++) this.grade.add(malha(new THREE.BoxGeometry(0.004, 0.004, 0.42), INOX, [-0.24 + i * 0.06, 0, 0]));
    for (const z of [-0.2, 0, 0.2]) this.grade.add(malha(new THREE.BoxGeometry(0.52, 0.005, 0.005), INOX, [0, 0.002, z]));
    g.add(this.grade);
    // porta: dobradiça embaixo na frente; abre para fora e para baixo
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
    // painel: visor e botões
    this.ctVisor = canvasTex(256, 112, () => {});
    const visor = malha(new THREE.PlaneGeometry(0.13, 0.057), new THREE.MeshBasicMaterial({ map: this.ctVisor.tex, toneMapped: false }), [0.305, 0.31, D / 2 + 0.002]);
    visor.castShadow = false; g.add(visor);
    this.botoes = [0.2, 0.1].map((y) => {
      const b = grupo([malha(new THREE.CylinderGeometry(0.032, 0.035, 0.03, 16).rotateX(Math.PI / 2), mat('#16171a', { rugosidade: 0.4 })), malha(new THREE.BoxGeometry(0.008, 0.034, 0.008), mat('#ff7a1a', { emissivo: '#ff7a1a', brilho: 0.4 }), [0, 0.012, 0.018])], [0.305, y, D / 2 + 0.015]);
      g.add(b); return b;
    });
    this.boca = [-0.09, 0.13, D / 2];   // borda de baixo da boca (local)
    this.visorTxt = null;
    this.visor('');
    this.porta.rotation.x = 0;
  }
  porta_(k) { this.porta.rotation.x = 1.5 * clamp(k); }
  /** k da grade: 0 dentro, 1 puxada 0,24 m para fora. */
  gradeFora(k) { this.grade.position.z = 0.24 * clamp(k); }
  calor(k, t = 0) {
    k = clamp(k);
    const pul = 0.9 + 0.1 * Math.sin(t * 5);
    this.mRes.emissiveIntensity = 1.6 * k * pul;
    this.mRes.color.set('#3a3a3a').lerp(C1.set('#ff7a2a'), k);
    this.mInt.color.set('#4a4440').lerp(C1.set('#ffb25a'), k * 0.85);
    this.mInt.emissive.set('#ff8a2a'); this.mInt.emissiveIntensity = 0.55 * k;
  }
  visor(txt) {
    if (txt === this.visorTxt) return;
    this.visorTxt = txt;
    this.ctVisor.redesenhar((x, w, h) => { x.fillStyle = '#0d1410'; x.fillRect(0, 0, w, h); if (txt) escreve(x, txt, w / 2, h / 2 + 4, h * 0.72, '#ff5a2a', null, 900, w * 0.9); });
  }
  gira(i, k) { this.botoes[i].rotation.z = -2.4 * clamp(k); }
}

// ================================================================ pilão
/** Pilão de madeira (boca em y 0,115). conteudo(nivel 0..1, cor). */
export class Pilao {
  constructor() {
    const g = (this.g = grupo());
    const perf = [[0, 0], [0.058, 0], [0.072, 0.02], [0.066, 0.06], [0.082, 0.112], [0.074, 0.116], [0.06, 0.062], [0.034, 0.03], [0, 0.03]];
    g.add(malha(new THREE.LatheGeometry(perf.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#a86a34', { rugosidade: 0.7, dupla: true })));
    this.mC = matDin('#efe2b0', { rugosidade: 0.45, liso: true });
    this.sup = malha(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), this.mC);
    this.sup.castShadow = false;
    g.add(this.sup);
    this.boca = [0, 0.116, 0];
    this.conteudo(0);
  }
  conteudo(n, cor = '#efe2b0') {
    n = clamp(n);
    this.sup.visible = n > 0.01;
    const y = 0.034 + 0.072 * n;
    const r = y < 0.062 ? lerp(0.034, 0.06, (y - 0.03) / 0.032) : lerp(0.06, 0.074, (y - 0.062) / 0.054);
    this.sup.position.y = y; this.sup.scale.setScalar(r);
    this.mC.color.set(cor);
    this.nivel = y;
  }
}
/** Mão de pilão: ponta (bola) na origem, cabo para +y. pega em (0, 0.15, 0). */
export function maoPilao() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.013, 0.02, 0.17, 10), mat('#b8783c', { rugosidade: 0.7 }), [0, 0.095, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.024, 12, 8), mat('#b8783c', { rugosidade: 0.7 }), [0, 0.012, 0]));
  g.userData.pega = [0, 0.15, 0];
  return g;
}

// ================================================================ meia laranja / meio limão (corte para -y)
export function meiaFruta(R = 0.04, casca = '#f39a1e', polpa = '#ffb63a', gomo = '#ffe0a0') {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(R, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(casca, { rugosidade: 0.55, dupla: true }), [0, 0, 0], [Math.PI, 0, 0]));
  const { tex } = canvasTex(128, 128, (x) => {
    x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(64, 64, 63, 0, Math.PI * 2); x.fill();
    x.fillStyle = polpa; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.fill();
    x.strokeStyle = gomo; x.lineWidth = 4;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); x.stroke(); }
    x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(64, 64, 7, 0, Math.PI * 2); x.fill();
  });
  g.add(malha(new THREE.CircleGeometry(R * 0.98, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), [0, -0.001, 0]));
  g.userData.pega = [0, R * 0.55, 0];
  return g;
}
/** Rodela de laranja (enfeite da travessa), face para +y. */
export function rodelaLaranja(R = 0.032) {
  const { tex } = canvasTex(128, 128, (x) => {
    x.fillStyle = '#f39a1e'; x.beginPath(); x.arc(64, 64, 63, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(64, 64, 57, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffb63a'; x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffe0a0'; x.lineWidth = 4;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); x.stroke(); }
  });
  return malha(new THREE.CylinderGeometry(R, R, 0.006, 20), [mat('#f39a1e'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })]);
}

// ================================================================ calendário (folhas que viram)
function arvore(x, cx, cy, h) {
  // árvore de Natal (mesmo desenho do ep. 72): três camadas verdes, tronco, estrela e bolinhas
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
export { arvore };
export class Calendario {
  constructor(dias = [22, 23, 24], L = 0.2, A = 0.26) {
    const g = (this.g = grupo());
    const cab = canvasTex(256, 80, (x, w, h) => { x.fillStyle = '#e0261b'; x.fillRect(0, 0, w, h); escreve(x, 'DEZEMBRO', w / 2, h / 2 + 3, h * 0.55, '#ffffff', null, 900, w * 0.86); });
    g.add(malha(new THREE.PlaneGeometry(L, A * 0.24), new THREE.MeshStandardMaterial({ map: cab.tex, roughness: 0.6 }), [0, A * 0.38, 0.002]));
    g.add(malha(new THREE.BoxGeometry(L + 0.01, A + 0.01, 0.004), mat('#5b3a22', { rugosidade: 0.8 }), [0, 0, -0.002]));
    this.folhas = dias.map((d, i) => {
      const ct = canvasTex(256, 220, (x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
        escreve(x, String(d), w / 2, h * 0.5, h * 0.72, d === 24 ? '#e0261b' : '#1b1b1b', null, 900, w * 0.8);
        if (d === 24) arvore(x, w * 0.86, h * 0.22, h * 0.16);
      });
      const piv = grupo([], [0, A * 0.26, 0.004 + (dias.length - i) * 0.0015]);
      piv.add(malha(new THREE.PlaneGeometry(L * 0.96, A * 0.72), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7, side: THREE.DoubleSide }), [0, -A * 0.36, 0]));
      g.add(piv);
      return piv;
    });
  }
  /** vira[i] 0..1 por folha (a de cima primeiro). */
  set(vira) {
    this.folhas.forEach((f, i) => {
      const k = clamp(vira[i] ?? 0);
      f.rotation.x = -Math.PI * 0.92 * k;
      f.visible = k < 0.99;
    });
  }
}

// ================================================================ pisca-pisca
const CORES_PISCA = ['#ff3b2f', '#2fd35a', '#ffd23f', '#3f8cff', '#ff5ad1'];
export class PiscaPisca {
  /** trechos: [[A, B, flecha], ...] em coordenadas do mundo; n lâmpadas por trecho. */
  constructor(cena, trechos, porTrecho = 14) {
    const pts = [];
    const fio = [];
    for (const [A, B, fl] of trechos) {
      const P = (k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - fl * Math.sin(Math.PI * k), lerp(A[2], B[2], k)];
      const curva = [];
      for (let i = 0; i <= 16; i++) curva.push(new THREE.Vector3(...P(i / 16)));
      fio.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curva), 24, 0.004, 4));
      for (let i = 0; i < porTrecho; i++) pts.push(P((i + 0.5) / porTrecho));
    }
    this.fios = fio.map((geo) => { const m = malha(geo, mat('#1f5a2c', { rugosidade: 0.6 })); m.castShadow = false; cena.add(m); return m; });
    this.pts = pts;
    this.n = pts.length;
    this.lamp = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), this.n);
    this.halo = instanciado(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }), this.n);
    this.halo.renderOrder = 3;
    cena.add(this.lamp, this.halo);
  }
  /** acende 0..1 (o brilho extra do fecho); vis liga/desliga. */
  set(t, acende = 0, vis = true) {
    this.fios.forEach((f) => (f.visible = vis));
    for (let i = 0; i < this.n; i++) {
      if (!vis) { this.lamp.setMatrixAt(i, ZERO); this.halo.setMatrixAt(i, ZERO); continue; }
      const p = this.pts[i];
      const on = 0.5 + 0.5 * Math.sin(t * (2.2 + acende * 3) + i * 1.7);
      const br = lerp(0.55 + 0.45 * on, 0.8 + 0.2 * on, acende) * (1 + 0.6 * acende);
      C1.set(CORES_PISCA[i % CORES_PISCA.length]).multiplyScalar(Math.min(1.6, br));
      this.lamp.setColorAt(i, C1); this.halo.setColorAt(i, C1);
      const bs = 1 + 0.45 * acende;
      poe(this.lamp, i, p[0], p[1] - 0.012, p[2] + 0.01, 0.011 * bs, 0.016 * bs, 0.011 * bs);
      const hs = (0.02 + 0.055 * acende) * (0.6 + 0.4 * on);
      poe(this.halo, i, p[0], p[1] - 0.012, p[2] + 0.012, hs);
    }
    this.lamp.instanceMatrix.needsUpdate = true; this.halo.instanceMatrix.needsUpdate = true;
    if (this.lamp.instanceColor) this.lamp.instanceColor.needsUpdate = true;
    if (this.halo.instanceColor) this.halo.instanceColor.needsUpdate = true;
  }
}

// ================================================================ gorro de Papai Noel (por cima do chapéu de chef)
/** Em unidades da cabeça da Cozinheira (cab.g). Cobre a copa do chapéu; a faixa do chapéu continua à mostra. */
export function gorro() {
  const perf = [[0.6, 0], [0.66, 0.12], [0.6, 0.3], [0.46, 0.52], [0.3, 0.74], [0.16, 0.92], [0.05, 1.04], [0.001, 1.08]];
  let geo = new THREE.LatheGeometry(perf.map(([r, y]) => new THREE.Vector2(r, y)), 18);
  geo = deformar(geo, (x, y, z) => { const k = clamp(y / 1.08); return [x + 0.5 * k * k * k, y - 0.32 * k ** 4, z]; });
  const g = grupo([malha(geo, mat('#d62828', { rugosidade: 0.75, liso: false }))]);
  g.add(malha(new THREE.TorusGeometry(0.6, 0.12, 8, 22), mat('#ffffff', { rugosidade: 0.95 }), [0, 0.02, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.IcosahedronGeometry(0.15, 1), mat('#ffffff', { rugosidade: 0.95 }), [0.5, 0.74, 0]));
  return g;
}

// ================================================================ dedos (mão aberta) e polegar (joinha)
/** Dedos para pôr como filhos da mão (esfera de raio 0,056): palma para +z, dedos para +y. s = lado do braço. */
export function dedos(s) {
  const M = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => {
    const L = [0.042, 0.05, 0.048, 0.038][s > 0 ? i : 3 - i];
    g.add(malha(new THREE.CapsuleGeometry(0.0145, L, 3, 6), M, [k * 0.024, 0.05 + L / 2, 0], [0, 0, -k * 0.09]));
  });
  g.add(malha(new THREE.CapsuleGeometry(0.016, 0.032, 3, 6), M, [-s * 0.058, 0.012, 0.004], [0, 0, s * 0.95]));
  return g;
}
export function polegar() {
  return grupo([malha(new THREE.CapsuleGeometry(0.018, 0.04, 3, 6), mat('#d9a27a', { rugosidade: 0.85 }), [0, 0.065, 0.01])]);
}

// ================================================================ pano / papel que desce e cobre
/** Folha flexível (malha na origem, vértices em coordenadas do mundo). */
export class Lencol {
  constructor(cena, larg, prof, material, n = 28, amassado = 0) {
    const geo = new THREE.PlaneGeometry(larg, prof, n, n).rotateX(-Math.PI / 2);
    this.base = Float32Array.from(geo.attributes.position.array);
    this.n = n;
    this.m = new THREE.Mesh(geo, material);
    this.m.castShadow = true; this.m.receiveShadow = true;
    this.m.frustumCulled = false;
    this.amass = amassado; this.larg = larg; this.prof = prof;
    this.ruido = Array.from({ length: geo.attributes.position.count }, (_, i) => ruido(i, 17));
    cena.add(this.m);
  }
  _fim() {
    const pos = this.m.geometry.attributes.position;
    pos.needsUpdate = true;
    this.m.geometry.computeVertexNormals();
    this.m.position.set(0, 0, 0); this.m.rotation.set(0, 0, 0); this.m.scale.set(1, 1, 1);
  }
  /** Folha esticada (segura pelas bordas) na altura yHold que desce e assenta em h(x,z). esc encolhe (dobrada). */
  set(centro, rotY, h, yHold, esc = 1, caida = 0, modo = 'meio') {
    const pos = this.m.geometry.attributes.position;
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const hl = this.larg / 2;
    for (let i = 0; i < pos.count; i++) {
      const lx = this.base[3 * i] * esc, lz = this.base[3 * i + 2] * esc;
      const xw = centro[0] + lx * c + lz * s, zw = centro[2] - lx * s + lz * c;
      const apoio = h(xw, zw) + 0.004 + this.amass * Math.abs(this.ruido[i]);
      const u = this.base[3 * i] / hl;   // -1..1 ao longo de x
      const cai = modo === 'meio' ? 1 - u * u : modo === 'borda+' ? ((1 - u) / 2) ** 2 : ((1 + u) / 2) ** 2;
      pos.setXYZ(i, xw, Math.max(apoio, yHold - caida * cai), zw);
    }
    this._fim();
  }
  /**
   * Pano pendurado pelo meio (pinça em `pin`): s = 0 pendurado (estreito, caído), 1 estendido e assentado em h.
   * esc encolhe o pano (dobrado).
   */
  setPendurado(pin, rotY, h, s, esc = 1, estreito = 0.28) {
    const pos = this.m.geometry.attributes.position;
    const c = Math.cos(rotY), sn = Math.sin(rotY);
    const cc = lerp(estreito, 1, s);
    for (let i = 0; i < pos.count; i++) {
      const lx = this.base[3 * i] * esc, lz = this.base[3 * i + 2] * esc;
      const r = Math.hypot(lx, lz);
      const ox = lx * c + lz * sn, oz = -lx * sn + lz * c;
      const xw = pin[0] + ox * cc, zw = pin[2] + oz * cc;
      const pend = pin[1] - r * Math.sqrt(Math.max(0, 1 - cc * cc)) * 0.98 - 0.004;
      const apoio = h(xw, zw) + 0.004 + this.amass * Math.abs(this.ruido[i]);
      const y = lerp(pend, apoio, s * s);
      pos.setXYZ(i, xw, Math.max(apoio, y), zw);
    }
    this._fim();
  }
  /** canto em coordenadas do mundo (sx, sz = ±1). */
  canto(sx, sz) {
    const pos = this.m.geometry.attributes.position;
    const n = this.n;
    const ix = sx > 0 ? n : 0, iz = sz > 0 ? n : 0;
    const i = iz * (n + 1) + ix;
    return [pos.getX(i), pos.getY(i), pos.getZ(i)];
  }
  /** meio de uma borda (sx = ±1 borda em x, ou sz = ±1 borda em z) */
  borda(sx, sz) {
    const pos = this.m.geometry.attributes.position;
    const n = this.n, h = Math.round(n / 2);
    const ix = sx > 0 ? n : sx < 0 ? 0 : h, iz = sz > 0 ? n : sz < 0 ? 0 : h;
    const i = iz * (n + 1) + ix;
    return [pos.getX(i), pos.getY(i), pos.getZ(i)];
  }
}

// ================================================================ relógio (gráfico na tela)
/** Relógio desenhado com o texto embaixo ("8 H", "3H30"...). set(voltas, texto): o ponteiro grande dá `voltas`. */
export function relogioPlaca() {
  const larg = 0.24, alt = 0.31;
  const ct = canvasTex(256, 330, () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  let chave = '';
  m.userData.set = (voltas, texto) => {
    const v = Math.round(voltas * 96) / 96;
    const k = `${v}|${texto}`;
    if (k === chave) return;
    chave = k;
    ct.redesenhar((x, w, h) => {
      const cx = w / 2, cy = w / 2, r = w * 0.44;
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(cx + 5, cy + 7, r, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
      x.lineWidth = 12; x.strokeStyle = '#e0261b'; x.stroke();
      x.strokeStyle = '#1b1b1b';
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.lineWidth = i % 3 ? 4 : 8; x.beginPath(); x.moveTo(cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72); x.lineTo(cx + Math.sin(a) * r * 0.86, cy - Math.cos(a) * r * 0.86); x.stroke(); }
      const ponteiro = (a, L, lw, cor) => { x.strokeStyle = cor; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); x.stroke(); };
      ponteiro((v / 12) * Math.PI * 2, r * 0.45, 12, '#1b1b1b');
      ponteiro(v * Math.PI * 2, r * 0.7, 8, '#1b1b1b');
      x.fillStyle = '#e0261b'; x.beginPath(); x.arc(cx, cy, 10, 0, Math.PI * 2); x.fill();
      if (texto) {
        x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(w * 0.06, w * 0.95, w * 0.88, h - w * 0.97, 18); x.fill();
        x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.stroke();
        escreve(x, texto, w / 2, w * 0.95 + (h - w * 0.97) / 2 + 3, (h - w * 0.97) * 0.62, '#1b1b1b', null, 900, w * 0.8);
      }
    });
  };
  m.userData.set(0, '');
  return m;
}
export function matPano() {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(224,38,27,0.75)';
    for (let i = 0; i < 8; i++) { x.fillRect(i * 32, 0, 14, h); x.fillRect(0, i * 32, w, 14); }
  });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide });
}
export const matAluminio = () => {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#d4d9df'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const cx = (ruido(i, 41) * 0.5 + 0.5) * w, cy = (ruido(i, 42) * 0.5 + 0.5) * h, r = 14 + 26 * Math.abs(ruido(i, 43));
      x.fillStyle = ruido(i, 44) > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(120,128,138,0.35)';
      x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.26 + ruido(i, 45 + k); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7); } x.closePath(); x.fill();
    }
    x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 2;
    for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo((ruido(i, 51) * 0.5 + 0.5) * w, (ruido(i, 52) * 0.5 + 0.5) * h); x.lineTo((ruido(i, 53) * 0.5 + 0.5) * w, (ruido(i, 54) * 0.5 + 0.5) * h); x.stroke(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
  return new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, metalness: 0.55, roughness: 0.32, side: THREE.DoubleSide, flatShading: true });
};
export const matFilme = () => new THREE.MeshStandardMaterial({ color: '#eef8ff', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });

// ================================================================ peças que caem e ficam
/** n peças: cada uma sai de A no instante te, cai com gravidade e fica em B com a rotação final. */
export class CaiFica {
  constructor(cena, geo, material, n, cores = null) {
    this.n = n;
    this.m = instanciado(geo, material, n, true);
    if (cores) for (let i = 0; i < n; i++) this.m.setColorAt(i, C1.set(cores[i % cores.length]));
    cena.add(this.m);
  }
  /** pecas: [{ te, A, B, rot:[x,y,z], esc:[sx,sy,sz] }]; vis false esconde tudo. */
  set(t, pecas, vis = true) {
    for (let i = 0; i < this.n; i++) {
      const p = pecas[i];
      if (!vis || !p || t < p.te) { this.m.setMatrixAt(i, ZERO); continue; }
      const h = Math.max(0.01, p.A[1] - p.B[1]);
      const dur = Math.sqrt((2 * h) / 5.5);
      const u = clamp((t - p.te) / dur);
      const x = lerp(p.A[0], p.B[0], u), z = lerp(p.A[2], p.B[2], u);
      const y = u < 1 ? p.A[1] - 0.5 * 5.5 * (t - p.te) ** 2 : p.B[1];
      const gira = 1 - u;
      const q = qEuler(p.rot[0] + gira * 2.1, p.rot[1] + gira * 1.3, p.rot[2] + gira * 1.7);
      poe(this.m, i, x, Math.max(y, p.B[1]), z, ...p.esc, q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ selo e placas
export function selo(texto = 'NO PONTO', cor = '#2fbf4f') {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.arc(w / 2 + 5, h / 2 + 7, w * 0.46, 0, Math.PI * 2); x.fill();
    x.fillStyle = cor; x.beginPath(); x.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); x.fill();
    x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.39, 0, Math.PI * 2); x.stroke();
    escreve(x, texto, w / 2, h * 0.52, h * 0.17, '#ffffff', '#1b5a2a', 900, w * 0.7);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 11; m.castShadow = false;
  return m;
}
/** Placa da série (mesmo desenho do ep. 72): caixa vermelha com borda branca, árvore + "N/20" e a faixa amarela
 *  "TREND 20 RECEITAS ATÉ O NATAL"; a compacta (canto) só com árvore + N/20. */
export function placaSerie(n = 3, compacta = false) {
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
/** Placa grande "FALTAM 17" (vermelha, borda branca). */
export function placaFaltam(txt = 'FALTAM 17') {
  const larg = 0.5, alt = 0.24;
  const { tex } = canvasTex(700, 336, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 20, w - 24, h - 26, h * 0.22); x.fill();
    x.fillStyle = '#e0261b'; x.beginPath(); x.roundRect(6, 6, w - 24, h - 26, h * 0.22); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#ffffff'; x.stroke();
    arvore(x, w * 0.16, h * 0.47, h * 0.42);
    escreve(x, txt, w * 0.58, h * 0.47, h * 0.36, '#ffffff', null, 900, w * 0.68);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
/** Travessa oval branca grande (para o pernil pronto). */
export function travessaOval() {
  const perf = [[0, 0], [0.2, 0], [0.235, 0.012], [0.26, 0.03], [0.252, 0.032], [0.228, 0.016], [0.19, 0.008], [0, 0.008]];
  const m = malha(new THREE.LatheGeometry(perf.map(([r, y]) => new THREE.Vector2(r, y)), 40), mat('#ffffff', { rugosidade: 0.22, dupla: true }));
  m.scale.set(1.0, 1, 0.68);
  return grupo([m]);
}

// ================================================================ mão aberta (mesma peça do ep. 72: palma, 4 dedos e polegar)
export function maoAberta(lado = 1) {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.06, 10, 8), PELE, [0, 0, 0], undefined, [0.95, 1.05, 0.5]));
  const dd = [];
  const geoD = new THREE.CapsuleGeometry(0.017, 0.05, 3, 6);
  for (let i = 0; i < 4; i++) {
    const x = (-0.042 + i * 0.028) * lado;
    const d = grupo([malha(geoD, PELE, [0, 0.035, 0])], [x, 0.045, 0], [0, 0, -(i - 1.5) * 0.14 * lado]);
    g.add(d); dd.push(d);
  }
  const pol = grupo([malha(new THREE.CapsuleGeometry(0.018, 0.04, 3, 6), PELE, [0, 0.03, 0])], [-0.055 * lado, 0.0, 0.01], [0, 0, 0.95 * lado]);
  g.add(pol); dd.push(pol);
  g.userData.abrir = (k) => { k = clamp(k); dd.forEach((d) => d.scale.set(1, Math.max(0.05, k), 1)); };
  return g;
}

// ================================================================ bloco de texto (mesmo desenho do ep. 75; nome do prato no fecho)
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
