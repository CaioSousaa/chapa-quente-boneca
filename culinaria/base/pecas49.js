// Ep. 49 (cuscuz nordestino): peças novas. Jarra grande de água, xícara (com flocão ou água), colher de
// chá com sal, tigela do flocão com estados (seco, úmido, papa com água parada, mexendo), cuscuz errado
// (fundo encharcado e topo cru), cuscuz duro que racha, cubo de gelo e pano de prato.
import { THREE, mat, malha, grupo, rng } from 'lowpoly';
import { clamp, lerp, suave } from 'anim';
import { matDin, instanciado, poe, qEuler, ZERO } from './efeitos.js';
import { FLOCO_GEO, COR_FLOCO } from './cuscuz.js';

const C1 = new THREE.Color(), C2 = new THREE.Color();
const Q1 = new THREE.Quaternion();
function corFloco(k, v, alvo = C1) {
  const i = Math.min(1, Math.floor(clamp(k, 0, 1.999)));
  alvo.set(COR_FLOCO[i]).lerp(C2.set(COR_FLOCO[i + 1]), clamp(k - i));
  return alvo.offsetHSL(0, 0, 0.05 * v);
}
const VIDRO = () => matDin('#e6f6ff', { rugosidade: 0.05, opacidade: 0.32, dupla: true, depthWrite: false });

// ================================================================ jarra grande (1,5 L)
/** Jarra de vidro com água. Base na origem; bico em (-0.085, 0.24, 0); alça em +x. enche(k 0..1). */
export class JarraAgua {
  constructor() {
    this.g = grupo();
    const v = malha(new THREE.CylinderGeometry(0.08, 0.072, 0.24, 18, 1, true), VIDRO(), [0, 0.12, 0]);
    v.renderOrder = 7; v.castShadow = false;
    this.g.add(v);
    this.g.add(malha(new THREE.CylinderGeometry(0.072, 0.072, 0.008, 18), matDin('#dff4ff', { opacidade: 0.5 }), [0, 0.004, 0]));
    this.g.add(malha(new THREE.ConeGeometry(0.03, 0.04, 3, 1, true), VIDRO(), [-0.085, 0.235, 0], [0, 0, Math.PI / 2 + 0.3]));
    const alca = malha(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), mat('#2f8fe0', { rugosidade: 0.4 }), [0.08, 0.13, 0], [0, 0, -Math.PI / 2]);
    this.g.add(alca);
    this.mAgua = matDin('#2f9fe8', { rugosidade: 0.15, opacidade: 0.75, depthWrite: false });
    this.agua = malha(new THREE.CylinderGeometry(0.077, 0.07, 1, 18).translate(0, 0.5, 0), this.mAgua, [0, 0.008, 0]);
    this.agua.renderOrder = 6; this.agua.castShadow = false;
    this.g.add(this.agua);
    this.bico = [-0.09, 0.24, 0];
    this.pega = [0.14, 0.13, 0];
    this.enche(1);
  }
  enche(k) { k = clamp(k); this.agua.visible = k > 0.01; this.agua.scale.y = Math.max(0.001, 0.22 * k); }
}

// ================================================================ xícara (flocão ou água)
/** Xícara de chá com alça (+x). Bico em (-0.045, 0.065, 0). enche(k), cor do conteúdo. */
export function xicara(cor = COR_FLOCO[0], { liquido = false } = {}) {
  const g = grupo();
  const perfil = [[0, 0], [0.03, 0], [0.04, 0.012], [0.046, 0.06], [0.043, 0.062], [0.037, 0.014], [0, 0.006]];
  g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
  g.add(malha(new THREE.TorusGeometry(0.044, 0.003, 3, 20), mat('#e8402f'), [0, 0.061, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.TorusGeometry(0.018, 0.005, 5, 10, Math.PI * 1.3), mat('#ffffff', { rugosidade: 0.3 }), [0.05, 0.034, 0], [0, 0, -Math.PI * 0.65]));
  const mC = liquido ? matDin(cor, { rugosidade: 0.15, opacidade: 0.85, depthWrite: false }) : mat(cor, { rugosidade: 0.9 });
  const cont = malha(new THREE.CylinderGeometry(0.042, 0.036, 1, 16).translate(0, -0.5, 0), mC, [0, 0.058, 0]);
  cont.castShadow = false;
  g.add(cont);
  const enche = (k) => { k = clamp(k); cont.visible = k > 0.02; cont.scale.y = Math.max(0.001, 0.05 * k); };
  enche(1);
  return { g, enche, bico: [-0.046, 0.064, 0], alca: [0.068, 0.034, 0] };
}

/** Colher de chá com um montinho de sal. Ponta (bico) em (-0.06, 0.004, 0); cabo em +x. */
export function colherCha() {
  const AÇO = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.25 });
  const g = grupo([
    malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), AÇO, [-0.04, 0.008, 0], undefined, [0.022, 0.009, 0.016]),
    malha(new THREE.BoxGeometry(0.09, 0.004, 0.009), AÇO, [0.03, 0.01, 0], [0, 0, 0.12]),
  ]);
  const sal = malha(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 0.6 }), [-0.04, 0.008, 0], undefined, [0.017, 0.008, 0.012]);
  g.add(sal);
  return { g, sal, bico: [-0.062, 0.006, 0], cabo: [0.07, 0.016, 0] };
}

// ================================================================ tigela do flocão
/**
 * Tigela funda branca de aro azul (boca em y 0.085, raio 0.13). Estados:
 * aplicar({ qtd 0..1 (flocão dentro), molha 0..1, papa 0..1, agua 0..1 (água parada em volta),
 *           mexe 0..1 (flocos dançando), tampa 0..1 }, t)
 */
export class Tigela49 {
  constructor() {
    this.g = grupo();
    const perfil = [[0, 0], [0.07, 0], [0.115, 0.035], [0.13, 0.08], [0.133, 0.086], [0.124, 0.086], [0.12, 0.08], [0.105, 0.038], [0.065, 0.01], [0, 0.01]];
    this.g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 26), mat('#fdfdfb', { rugosidade: 0.35, dupla: true })));
    this.g.add(malha(new THREE.TorusGeometry(0.132, 0.0035, 3, 30), mat('#2f8fe0'), [0, 0.084, 0], [Math.PI / 2, 0, 0]));
    // monte de flocão (calota) + flocos por cima
    this.mMonte = matDin(COR_FLOCO[0], { rugosidade: 0.85 });
    this.monte = malha(new THREE.SphereGeometry(1, 18, 7, 0, Math.PI * 2, 0, Math.PI / 2), this.mMonte, [0, 0.012, 0]);
    this.g.add(this.monte);
    const n = (this.n = 170);
    this.flocos = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true }), n);
    this.flocos.castShadow = false;
    this.g.add(this.flocos);
    const r = rng(17);
    this.pf = Array.from({ length: n }, () => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      return { a, d, h: r(), rot: [r() * 6, r() * 6, r() * 6], v: r() * 2 - 1, f: r() * 6.28 };
    });
    // papa: calota lisa e brilhante
    this.mPapa = matDin('#e3b33c', { rugosidade: 0.12 });
    this.papa = malha(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mPapa, [0, 0.012, 0]);
    this.g.add(this.papa);
    // água parada (disco azul que enche a borda)
    this.mAgua = matDin('#6cc4f4', { rugosidade: 0.06, opacidade: 0.7, depthWrite: false });
    this.agua = malha(new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2), this.mAgua, [0, 0.03, 0]);
    this.agua.renderOrder = 6; this.agua.castShadow = false;
    this.g.add(this.agua);
    // pano de prato por cima (descanso)
    const pano = new THREE.PlaneGeometry(0.34, 0.34, 6, 6);
    const pos = pano.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); const d = Math.max(Math.abs(x), Math.abs(y)); pos.setZ(i, d > 0.13 ? -(d - 0.13) * 1.6 : 0.006 * Math.sin(x * 40)); }
    pano.computeVertexNormals();
    const tPano = new THREE.CanvasTexture((() => {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e8402f';
      for (let i = 0; i < 8; i++) { x.globalAlpha = 0.55; x.fillRect(i * 16, 0, 8, 128); x.fillRect(0, i * 16, 128, 8); }
      return c;
    })());
    tPano.colorSpace = THREE.SRGBColorSpace;
    this.pano = malha(pano.rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tPano, roughness: 0.9, side: THREE.DoubleSide }), [0, 0.09, 0]);
    this.g.add(this.pano);
    this.aplicar({});
  }
  aplicar(e, t = 0) {
    const qtd = clamp(e.qtd ?? 1), mo = clamp(e.molha ?? 0), pa = clamp(e.papa ?? 0), mx = clamp(e.mexe ?? 0), inc = clamp(e.incha ?? 0);
    const alt = 0.012 + 0.05 * qtd * (1 + 0.15 * inc);
    const R = 0.06 + 0.05 * Math.min(1, qtd * 1.5);
    this.monte.visible = qtd > 0.02 && pa < 0.98;
    this.monte.scale.set(R, Math.max(0.001, alt - 0.012), R);
    corFloco(mo, -0.3, this.mMonte.color);
    for (let i = 0; i < this.n; i++) {
      const p = this.pf[i];
      const vis = qtd > p.h * 0.9 + 0.05 && pa < 0.6;
      if (!vis) { this.flocos.setMatrixAt(i, ZERO); continue; }
      const d = p.d * R * 0.95;
      const yb = 0.012 + (alt - 0.012) * (1 - (d / R) ** 2) * 0.98;
      const pulo = mx * Math.max(0, Math.sin(t * 9 + p.f)) * 0.03 * (0.4 + p.h);
      const ang = p.a + mx * Math.sin(t * 3 + p.f) * 0.3;
      const s = 0.0105 * (1 + 0.2 * inc) * (1 - pa * 0.6);
      poe(this.flocos, i, Math.cos(ang) * d, yb + pulo, Math.sin(ang) * d, s, s, s, qEuler(p.rot[0] + mx * t * 4, p.rot[1], p.rot[2], 'XYZ', Q1));
      this.flocos.setColorAt(i, corFloco(mo, p.v));
    }
    this.flocos.instanceMatrix.needsUpdate = true;
    if (this.flocos.instanceColor) this.flocos.instanceColor.needsUpdate = true;
    // papa
    this.papa.visible = pa > 0.02;
    this.papa.scale.set(0.1, Math.max(0.001, 0.052 * pa), 0.1);
    this.mPapa.opacity = 1;
    // água parada: disco que sobe até a borda da papa
    const ag = clamp(e.agua ?? 0);
    this.agua.visible = ag > 0.02;
    const ya = 0.018 + 0.022 * ag;
    const ra = 0.1 + 0.18 * (ya - 0.01); // raio da tigela nessa altura
    this.agua.position.y = ya;
    this.agua.scale.set(ra, 1, ra);
    this.mAgua.opacity = 0.72 * Math.min(1, ag * 2);
    // pano
    const tp = clamp(e.tampa ?? 0);
    this.pano.visible = tp > 0.01;
    this.pano.position.y = 0.09 + (1 - suave(tp)) * 0.15;
    this.pano.scale.setScalar(Math.max(0.001, 0.82 * (0.4 + 0.6 * tp)));
  }
}

// ================================================================ punhado de flocos (na mão)
/** Montinho de flocos úmidos (para a mão aberta). Origem no centro da palma. */
export function punhado(n = 40) {
  const m = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true }), n);
  m.castShadow = false;
  const r = rng(23);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 0.035;
    poe(m, i, Math.cos(a) * d, 0.004 + 0.02 * (1 - d / 0.035) * r(), Math.sin(a) * d, 0.009, 0.009, 0.009, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
    m.setColorAt(i, corFloco(0.85, r() * 2 - 1));
  }
  m.instanceMatrix.needsUpdate = true;
  return m;
}

// ================================================================ cuscuz errado: fundo encharcado, topo cru
/** Cilindro desenformado (base na origem, R 0.08, H 0.075): metade de baixo escura e molhada, metade de cima crua. */
export function cuscuzErrado() {
  const g = grupo();
  const R = 0.08;
  const baixo = malha(new THREE.CylinderGeometry(R + 0.006, R + 0.012, 0.036, 22), mat('#b07a1c', { rugosidade: 0.1 }), [0, 0.018, 0]);
  const cima = malha(new THREE.CylinderGeometry(R - 0.004, R + 0.004, 0.04, 22), mat(COR_FLOCO[0], { rugosidade: 0.95 }), [0, 0.056, 0]);
  g.add(baixo, cima);
  // flocos crus soltos no topo e escorrendo pelos lados de cima
  const n = 70;
  const fl = instanciado(FLOCO_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), n);
  fl.castShadow = false;
  const r = rng(41);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = i < 50 ? Math.sqrt(r()) * (R - 0.01) : R + 0.002;
    const y = i < 50 ? 0.077 + r() * 0.006 : 0.04 + r() * 0.036;
    poe(fl, i, Math.cos(a) * d, y, Math.sin(a) * d, 0.0095, 0.0095, 0.0095, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
    fl.setColorAt(i, corFloco(0, r() * 2 - 1));
  }
  fl.instanceMatrix.needsUpdate = true;
  g.add(fl);
  // poça de água escorrida
  const poca = malha(new THREE.CircleGeometry(0.115, 22).rotateX(-Math.PI / 2), matDin('#7cc4ea', { rugosidade: 0.08, opacidade: 0.6, depthWrite: false }), [0, 0.0015, 0]);
  poca.renderOrder = 5; poca.castShadow = false;
  g.add(poca);
  return { g, poca };
}

// ================================================================ cuscuz duro que racha
/** Duas metades de um cilindro liso e duro; racha(k) separa e inclina as metades. */
export function cuscuzDuro() {
  const g = grupo();
  const R = 0.075, H = 0.06;
  const m = mat('#c9931c', { rugosidade: 0.22 });
  const mC = mat('#b58217', { rugosidade: 0.5 });
  const metades = [0, 1].map((i) => {
    const h = grupo();
    h.add(malha(new THREE.CylinderGeometry(R, R, H, 20, 1, false, i * Math.PI, Math.PI), m, [0, H / 2, 0]));
    const face = malha(new THREE.PlaneGeometry(2 * R, H), mC, [0, H / 2, 0], [0, i ? 0 : Math.PI, 0]);
    h.add(face);
    g.add(h);
    return h;
  });
  // a face plana do cilindro (theta 0..π) fica em x; giramos para a racha ficar de frente
  g.rotation.y = Math.PI / 2;
  const racha = (k) => {
    k = clamp(k);
    metades.forEach((h, i) => {
      const s = i ? 1 : -1;
      h.position.set(0, 0, 0);
      h.position.z = s * 0.025 * suave(k);
      h.rotation.x = s * 0.35 * suave(k);
    });
  };
  racha(0);
  return { g, racha };
}

// ================================================================ cubo de gelo
export function cuboGelo(tam = 0.035) {
  const m = malha(new THREE.BoxGeometry(tam, tam, tam), matDin('#dff6ff', { rugosidade: 0.05, opacidade: 0.7, depthWrite: false, emissivo: '#a8dcf5', brilho: 0.15 }));
  m.renderOrder = 6;
  return grupo([m], [0, 0, 0]);
}
