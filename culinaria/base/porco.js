// Modelos novos do Ep. 21 (porco com macaxeira): macaxeira (raiz com casca, ponta cortada com a
// polpa à mostra, fatia boa e fatia com mancha roxa, meias-luas instanciadas que cozinham e viram
// purê, fio do meio), banca de feira com toldo, pedaços de costelinha instanciados (carne, osso e
// gordura, cor por pedaço), bandejas de porco (costelinha, paleta, lombo que seca), prato do gancho,
// tigela grande, faca, dente de alho, meio limão, espeto de 63 °C, lupa da cisticercose (só ícones,
// sem verme), lua da "noite toda" e a travessa do fecho.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, canvasTex, escreve, ZERO } from './efeitos.js';

const C1 = new THREE.Color(), C2 = new THREE.Color();
const misturaCor = (mtl, a, b, x) => { mtl.color.copy(C1.set(a)).lerp(C2.set(b), clamp(x)); };

export const CORP = { cru: '#f19c98', temperado: '#d4512a', branca: '#eee0d4', dourado: '#9a4a20', cozido: '#a2582c', osso: '#f4ecdc' };
export const CORM = { crua: '#fbf7ec', casca: '#7b4a27', cozida: '#f3d67a', pure: '#efe2bf', dura: '#f6f0de' };

// ================================================================ macaxeira
/** Textura da ponta cortada / fatia: polpa branca, anel, fio no meio; `manchada` com riscos roxos e pretos. */
function texPolpa(manchada = false, seed = 5) {
  return canvasTex(256, 256, (x, w, h) => {
    const r = rng(seed);
    x.fillStyle = '#7b4a27';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#efe0bf';
    x.beginPath(); x.arc(w / 2, h / 2, w * 0.47, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fdf9ef';
    x.beginPath(); x.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2); x.fill();
    if (manchada) {
      x.lineCap = 'round';
      for (let i = 0; i < 22; i++) {
        const a = r() * Math.PI * 2, r0 = w * (0.05 + 0.1 * r()), r1 = w * (0.25 + 0.17 * r());
        x.strokeStyle = ['#3a1d44', '#5b2a63', '#1d1418', '#6e3a78'][i % 4];
        x.lineWidth = 5 + r() * 9;
        x.beginPath();
        x.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0);
        x.quadraticCurveTo(w / 2 + Math.cos(a + 0.3) * (r0 + r1) / 2, h / 2 + Math.sin(a + 0.3) * (r0 + r1) / 2, w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1);
        x.stroke();
      }
      for (let i = 0; i < 9; i++) {
        x.fillStyle = i % 2 ? '#2a1830' : '#4d2456';
        x.beginPath(); x.ellipse(w * (0.25 + 0.5 * r()), h * (0.25 + 0.5 * r()), 10 + r() * 22, 8 + r() * 14, r() * 3, 0, Math.PI * 2); x.fill();
      }
    }
    x.fillStyle = manchada ? '#3a2430' : '#e9d6a6';
    x.beginPath(); x.arc(w / 2, h / 2, w * 0.055, 0, Math.PI * 2); x.fill();
  }).tex;
}

/** Raiz inteira, deitada ao longo de x: ponta grossa cortada (polpa à mostra) em -x. */
export function raiz({ comp = 0.26, raio = 0.034, manchada = false, seed = 3 } = {}) {
  const L = comp, R = raio;
  const perfil = [[R * 0.93, -L / 2], [R, -L / 2 + 0.015], [R * 0.98, -L * 0.1], [R * 0.86, L * 0.18], [R * 0.6, L * 0.36], [R * 0.22, L / 2], [0, L / 2 + 0.006]];
  const lat = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 9);
  const geo = tremer(lat, R * 0.06, seed).rotateZ(-Math.PI / 2);
  const g = grupo([malha(geo, mat(CORM.casca, { rugosidade: 0.95, dupla: true }))]);
  // anéis da casca
  for (const k of [-0.3, 0.05, 0.3]) g.add(malha(new THREE.TorusGeometry(R * (k > 0.2 ? 0.78 : 0.97), R * 0.06, 3, 9), mat('#5e3519', { rugosidade: 1 }), [k * L, 0, 0], [0, Math.PI / 2, 0]));
  const tampa = malha(new THREE.CircleGeometry(R * 0.93, 12).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: texPolpa(manchada, seed), roughness: 0.7 }), [-L / 2 - 0.0008, 0, 0]);
  g.add(tampa);
  return g;
}

/** Fatia grossa de macaxeira, face de cima com a polpa (para inserto preso à tela: face para +z). */
export function fatia(manchada = false) {
  const geo = new THREE.CylinderGeometry(0.05, 0.05, 0.026, 14).rotateX(Math.PI / 2);
  const casca = mat(CORM.casca, { rugosidade: 0.95 });
  const face = new THREE.MeshBasicMaterial({ map: texPolpa(manchada, manchada ? 11 : 7), toneMapped: false });
  const m = new THREE.Mesh(geo, [casca, face, face]);
  m.castShadow = false;
  return grupo([m]);
}

/** Meia-lua de macaxeira (comprimento em x, face plana em y = 0, cúpula para +y), escala unitária. */
const MEIALUA = (() => {
  const s = new THREE.Shape();
  s.moveTo(1, 0);
  s.absarc(0, 0, 1, 0, Math.PI, false);
  s.lineTo(1, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 });
  g.translate(0, 0, -0.5);
  g.rotateY(Math.PI / 2);
  return tremer(g, 0.05, 17);
})();
/** Pedaços de macaxeira instanciados (cor e escala por pedaço). set(i, p, q, comp, raio, cor). */
export class Pedacos {
  constructor(n = 10) {
    this.n = n;
    this.m = instanciado(MEIALUA, new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.55 }), n, true);
    const c = new THREE.Color(CORM.crua);
    for (let i = 0; i < n; i++) this.m.setColorAt(i, c);
  }
  set(i, p, q, comp, raio, cor) {
    if (!p || raio <= 0.0005) { this.m.setMatrixAt(i, ZERO); return; }
    poe(this.m, i, p[0], p[1], p[2], comp, raio, raio, q);
    this.m.setColorAt(i, cor);
  }
  fim() { this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}

/** Fio do meio (ao longo de x, centro na origem). */
export function fio(comp = 0.2) {
  return grupo([malha(tremer(new THREE.CylinderGeometry(0.0035, 0.0035, comp, 5, 6), 0.0012, 4).rotateZ(Math.PI / 2), mat('#d9c48a', { rugosidade: 0.8 }))]);
}

// ================================================================ banca de feira
function texToldo() {
  return canvasTex(256, 128, (x, w, h) => {
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8402f'; x.fillRect((i * w) / 8, 0, w / 8 + 1, h); }
  }).tex;
}
/** Caixote com toldo listrado e a placa "MERCADO". Fundo do caixote em y = 0; frente em +z. */
export function banca() {
  const g = grupo();
  const MAD = mat('#d6a466', { rugosidade: 0.85 }), MAD2 = mat('#b07a40', { rugosidade: 0.9 });
  const LX = 0.36, LZ = 0.2;
  g.add(malha(new THREE.BoxGeometry(LX, 0.01, LZ), MAD2, [0, 0.005, 0]));
  for (const y of [0.025, 0.07]) {
    for (const z of [-LZ / 2, LZ / 2]) g.add(malha(new THREE.BoxGeometry(LX, 0.032, 0.012), MAD, [0, y, z]));
    for (const xx of [-LX / 2, LX / 2]) g.add(malha(new THREE.BoxGeometry(0.012, 0.032, LZ), MAD, [xx, y, 0]));
  }
  for (const [xx, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(new THREE.BoxGeometry(0.018, 0.095, 0.018), MAD2, [xx * LX / 2, 0.047, z * LZ / 2]));
  // toldo: dois postes atrás e lona inclinada
  const POSTE = mat('#9aa3ad', { metal: 0.4, rugosidade: 0.4 });
  for (const xx of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), POSTE, [xx * (LX / 2 + 0.01), 0.25, -LZ / 2 - 0.01]));
  const lona = new THREE.MeshStandardMaterial({ map: texToldo(), roughness: 0.8, side: THREE.DoubleSide });
  g.add(malha(new THREE.BoxGeometry(LX + 0.06, 0.006, 0.2), lona, [0, 0.47, -0.02], [0.3, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(LX + 0.06, 0.035, 0.005), lona, [0, 0.43, 0.077], [0.3, 0, 0]));
  // placa
  const ct = canvasTex(256, 72, (x, w, h) => {
    x.fillStyle = '#fffbe8'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#2f8f3a'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
    escreve(x, 'MERCADO', w / 2, h / 2 + 3, h * 0.62, '#2f8f3a', null, 900, w * 0.86);
  });
  g.add(malha(new THREE.PlaneGeometry(0.2, 0.056), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }), [0, 0.33, -LZ / 2 - 0.004]));
  // raízes no caixote (a manchada em cima, com a ponta cortada para a frente-direita)
  const r = [
    [raiz({ comp: 0.3, raio: 0.04, seed: 21 }), [-0.02, 0.05, -0.05], [0, 0.1, 0]],
    [raiz({ comp: 0.27, raio: 0.036, seed: 22 }), [0.01, 0.05, 0.0], [0, -0.08, 0.04]],
    [raiz({ comp: 0.18, raio: 0.022, seed: 23 }), [0.04, 0.05, 0.065], [0, 0.15, 0]],
    [raiz({ comp: 0.32, raio: 0.045, seed: 24 }), [-0.01, 0.08, -0.02], [0.1, 0.25, 0.05]],
  ];
  for (const [o, p, rot] of r) { o.position.set(...p); o.rotation.set(...rot); g.add(o); }
  const ruim = raiz({ comp: 0.26, raio: 0.036, manchada: true, seed: 25 });
  ruim.position.set(0.06, 0.1, 0.02);
  ruim.rotation.set(0, 2.7, 0.08); // ponta cortada para +x/+z
  g.add(ruim);
  const aRuim = new THREE.Object3D(); aRuim.position.set(0.17, 0.12, 0.08); g.add(aRuim);
  return { g, ruim, aRuim };
}

// ================================================================ porco
/** Textura de corte suíno: rosa com veios de gordura. */
function texPorco({ base = '#ee9f9a', escuro = '#d97f7c', veios = 6, seed = 3 } = {}) {
  return canvasTex(256, 256, (x, w, h) => {
    const r = rng(seed);
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { x.fillStyle = escuro; x.globalAlpha = 0.25 + 0.3 * r(); x.fillRect(r() * w, r() * h, 20 + r() * 60, 3 + r() * 4); }
    x.globalAlpha = 1;
    x.strokeStyle = '#fff6ee'; x.lineCap = 'round';
    for (let i = 0; i < veios; i++) {
      x.lineWidth = 2 + r() * 4; x.beginPath();
      let px = r() * w, py = r() * h; x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.3) * 50; py += (r() - 0.5) * 40; x.lineTo(px, py); }
      x.stroke();
    }
  }).tex;
}

const CARNE_GEO = (() => { const g = tremer(new THREE.BoxGeometry(0.066, 0.04, 0.046, 2, 2, 2), 0.0035, 3); return g; })();
const OSSO_GEO = new THREE.CylinderGeometry(0.0085, 0.0095, 0.088, 6).rotateZ(Math.PI / 2).translate(0, -0.003, -0.013);
const GORD_GEO = new THREE.BoxGeometry(0.067, 0.007, 0.028).translate(0, 0.0195, 0.006);
/** Pedaço de costelinha avulso (carne + osso + gordura). */
export function costelaPeca(cor = CORP.cru, osso = CORP.osso) {
  const gord = C1.set(cor).lerp(C2.set('#fff4ea'), 0.55).getStyle();
  return grupo([malha(CARNE_GEO, mat(cor, { rugosidade: 0.65 })), malha(OSSO_GEO, mat(osso, { rugosidade: 0.6 })), malha(GORD_GEO, mat(gord, { rugosidade: 0.55 }))]);
}
/** Pedaços de costelinha instanciados (carne, osso e gordura; cor por pedaço). */
export class Costelas {
  constructor(n = 10) {
    this.n = n;
    const m = () => new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 0.65 });
    this.carne = instanciado(CARNE_GEO, m(), n, true);
    this.osso = instanciado(OSSO_GEO, m(), n, true);
    this.gord = instanciado(GORD_GEO, m(), n, false);
    const c = new THREE.Color(CORP.cru);
    for (let i = 0; i < n; i++) { this.carne.setColorAt(i, c); this.osso.setColorAt(i, c); this.gord.setColorAt(i, c); }
    this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
    this.cG = new THREE.Color(); this.cO = new THREE.Color();
    this.branco = new THREE.Color('#fff4ea'); this.ossoC = new THREE.Color(CORP.osso); this.ossoD = new THREE.Color('#d9b88a');
  }
  add(cena) { cena.add(this.carne, this.osso, this.gord); }
  /** p mundo, rot [x,y,z], esc, cor (THREE.Color), sq (achata em y), dour 0..1 (osso dourado). */
  set(i, p, rot, esc, cor, sq = 1, dour = 0) {
    if (!p || esc <= 0.001) { for (const m of [this.carne, this.osso, this.gord]) m.setMatrixAt(i, ZERO); return; }
    this.q.setFromEuler(this.e.set(rot[0], rot[1], rot[2]));
    for (const m of [this.carne, this.osso, this.gord]) poe(m, i, p[0], p[1], p[2], esc * (1 + (1 - sq) * 0.4), esc * sq, esc * (1 + (1 - sq) * 0.4), this.q);
    this.carne.setColorAt(i, cor);
    this.gord.setColorAt(i, this.cG.copy(cor).lerp(this.branco, 0.5));
    this.osso.setColorAt(i, this.cO.copy(this.ossoC).lerp(this.ossoD, clamp(dour)));
  }
  fim() {
    for (const m of [this.carne, this.osso, this.gord]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}

/** Lombo (tora lisa ao longo de x) que seca: set(seco 0..1) -> cor de papelão, encolhe, racha. */
export function lombo() {
  const g = grupo();
  const geo = tremer(new THREE.CylinderGeometry(0.042, 0.04, 0.17, 12, 3), 0.003, 31).rotateZ(Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ map: texPorco({ base: '#f2a7a2', escuro: '#e2908c', veios: 1, seed: 31 }), roughness: 0.5, flatShading: true });
  const corpo = malha(geo, m, [0, 0.04, 0]);
  g.add(corpo);
  const RACHA = mat('#5a3a22', { rugosidade: 1 });
  const rachas = [];
  for (let i = 0; i < 7; i++) {
    const a = -0.6 + i * 0.3;
    const r = malha(new THREE.BoxGeometry(0.004, 0.055, 0.003), RACHA, [-0.07 + i * 0.023, 0.04 + Math.cos(a) * 0.036, Math.sin(a) * 0.036], [a, 0, 0.3 * ruido(i, 4)]);
    rachas.push(r); g.add(r);
  }
  return {
    g,
    set(seco) {
      seco = clamp(seco);
      misturaCor(m, '#ffffff', '#c99a6c', seco);
      corpo.scale.set(1 - 0.1 * seco, 1 - 0.22 * seco, 1 - 0.22 * seco);
      rachas.forEach((r, i) => { r.visible = seco > 0.3 + i * 0.08; });
    },
  };
}

/** Bandeja de isopor do mercado com o corte (costelinha, paleta ou lombo) e a etiqueta. */
export function bandejaPorco(tipo, nome) {
  const g = grupo();
  const ISO = mat('#f6f6f2', { rugosidade: 0.9 });
  g.add(malha(new THREE.BoxGeometry(0.22, 0.008, 0.15), ISO, [0, 0.004, 0]));
  for (const [x, z, w, d] of [[0, -0.075, 0.22, 0.01], [0, 0.075, 0.22, 0.01], [-0.11, 0, 0.01, 0.15], [0.11, 0, 0.01, 0.15]]) g.add(malha(new THREE.BoxGeometry(w, 0.03, d), ISO, [x, 0.015, z]));
  let lomboObj = null;
  if (tipo === 'costelinha') {
    [[-0.05, -0.03, 0.1], [0.03, -0.035, -0.08], [-0.035, 0.03, -0.05], [0.05, 0.03, 0.12]].forEach(([x, z, ry], i) => {
      const p = costelaPeca(); p.position.set(x, 0.029, z); p.rotation.set(0, ry + (i % 2 ? Math.PI : 0), 0); g.add(p);
    });
  } else if (tipo === 'paleta') {
    const geo = tremer(new THREE.BoxGeometry(0.16, 0.05, 0.1, 3, 1, 2), 0.005, 9);
    g.add(malha(geo, new THREE.MeshStandardMaterial({ map: texPorco({ veios: 9, seed: 9 }), roughness: 0.55, flatShading: true }), [0, 0.033, 0]));
    g.add(malha(tremer(new THREE.BoxGeometry(0.158, 0.012, 0.098, 3, 1, 2), 0.003, 10), mat('#fbefe4', { rugosidade: 0.55 }), [0, 0.062, 0]));
  } else {
    lomboObj = lombo();
    lomboObj.g.position.set(0, 0.006, 0);
    g.add(lomboObj.g);
  }
  const filme = malha(new THREE.PlaneGeometry(0.22, 0.15), new THREE.MeshStandardMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false }), [0, 0.1, 0], [-Math.PI / 2, 0, 0]);
  filme.castShadow = false;
  g.add(filme);
  const et = canvasTex(256, 112, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8402f'; x.fillRect(0, 0, w, h * 0.16);
    escreve(x, nome, w / 2, h * 0.6, h * 0.4, '#1b1b1b', null, 900, w * 0.9);
  });
  const etq = malha(new THREE.PlaneGeometry(0.1, 0.044), new THREE.MeshBasicMaterial({ map: et.tex, toneMapped: false }), [0.055, 0.035, 0.077], [-0.35, 0, 0]);
  etq.castShadow = false;
  g.add(etq);
  return { g, lombo: lomboObj };
}

// ================================================================ louça e utensílios
/** Prato raso (borda em y = 0,025). */
export function prato(r = 0.12, cor = '#ffffff', aro = '#2f8fe0') {
  const perfil = [[0, 0], [r * 0.7, 0], [r * 0.92, 0.018], [r, 0.025], [r * 0.96, 0.026], [r * 0.85, 0.016], [0, 0.01]];
  return grupo([
    malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 22), mat(cor, { rugosidade: 0.3, dupla: true })),
    malha(new THREE.TorusGeometry(r * 0.98, 0.003, 3, 26), mat(aro), [0, 0.0255, 0], [Math.PI / 2, 0, 0]),
  ]);
}
/** Prato do gancho: costelinha cozida e macaxeira dura. `alvo` = topo do pedaço que o garfo não fura. */
export function pratoGancho() {
  const g = prato(0.12);
  const c1 = costelaPeca(CORP.cozido, '#e2c79b'); c1.position.set(-0.045, 0.031, -0.035); c1.rotation.y = 0.5; g.add(c1);
  const c2 = costelaPeca(CORP.cozido, '#e2c79b'); c2.position.set(0.05, 0.031, -0.045); c2.rotation.y = -0.4; g.add(c2);
  const M = mat(CORM.dura, { rugosidade: 0.5 });
  const peca = (p, ry, s = 1, rx = 0) => malha(MEIALUA, M, p, [rx, ry, 0], [0.07 * s, 0.036 * s, 0.036 * s]);
  g.add(peca([-0.055, 0.012, 0.04], 0.9, 0.9), peca([0.06, 0.012, 0.035], -0.7, 0.85));
  const heroi = peca([0.005, 0.012, 0.025], 0.15, 1.1);
  g.add(heroi);
  const alvo = new THREE.Object3D(); alvo.position.set(0.005, 0.052, 0.025); g.add(alvo);
  return { g, alvo };
}
/** Tigela grande (borda em y = 0,1, raio interno ~0,14). */
export function tigelaG(cor = '#8fd0ff') {
  const perfil = [[0, 0], [0.08, 0], [0.135, 0.05], [0.15, 0.1], [0.142, 0.1], [0.127, 0.052], [0.075, 0.008], [0, 0.008]];
  return grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 22), mat(cor, { rugosidade: 0.35, dupla: true }))]);
}
/** Faca: lâmina ao longo de -x (fio em y = 0), cabo em +x. Pegada em (0.1, 0.02, 0). */
export function faca() {
  return grupo([
    malha(new THREE.BoxGeometry(0.16, 0.04, 0.003), mat('#dfe5ec', { metal: 0.6, rugosidade: 0.25 }), [-0.04, 0.02, 0]),
    malha(new THREE.BoxGeometry(0.1, 0.026, 0.018), mat('#2b2b2e', { rugosidade: 0.6 }), [0.09, 0.024, 0]),
  ]);
}
/** Dente de alho. */
export function denteAlho() {
  const g = tremer(new THREE.SphereGeometry(1, 7, 5), 0.08, 41);
  g.scale(0.012, 0.016, 0.01);
  const m = malha(g, mat('#f4ecd6', { rugosidade: 0.6 }));
  m.add(malha(new THREE.ConeGeometry(0.004, 0.01, 5), mat('#e3d2a8'), [0, 0.019, 0]));
  return m;
}
/** Meio limão: face cortada em +y (raio 0,03). */
export function meioLimao(r = 0.03) {
  const ct = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#5aa83a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f7f3cf'; x.beginPath(); x.arc(64, 64, 58, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#d8e86a';
    for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 52, (i / 8) * Math.PI * 2 + 0.06, ((i + 1) / 8) * Math.PI * 2 - 0.06); x.closePath(); x.fill(); }
    x.fillStyle = '#f7f3cf'; x.beginPath(); x.arc(64, 64, 7, 0, Math.PI * 2); x.fill();
  });
  return grupo([
    malha(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#4f9d32', { rugosidade: 0.5, dupla: true })),
    malha(new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.4 }), [0, 0.0005, 0]),
  ]);
}

/** Termômetro de espeto (ponta na origem, sobe em +y). set(graus): verde a partir de 63. */
export class Espeto {
  constructor() {
    const INOX = mat('#cfd6dd', { rugosidade: 0.25, metal: 0.6 });
    this.g = grupo();
    this.g.add(malha(new THREE.CylinderGeometry(0.0028, 0.002, 0.14, 6), INOX, [0, 0.07, 0]));
    this.g.add(malha(new THREE.BoxGeometry(0.06, 0.085, 0.024), mat('#ffd23f', { rugosidade: 0.4 }), [0, 0.18, 0]));
    this.ct = canvasTex(128, 80, () => {});
    this.g.add(malha(new THREE.PlaneGeometry(0.05, 0.031), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.187, 0.0125]));
    this.atual = null;
    this.set(25);
  }
  set(graus) {
    const v = Math.round(graus);
    if (v === this.atual) return;
    this.atual = v;
    this.ct.redesenhar((x, w, h) => {
      x.fillStyle = v >= 63 ? '#bff0c4' : '#e6eef0'; x.fillRect(0, 0, w, h);
      escreve(x, `${v}°C`, w / 2, h / 2 + 4, 50, v >= 63 ? '#127a2e' : '#1b1b1b', null, 900, w * 0.92);
    });
  }
}

/** Lua e estrelas (plano de frente para +z), para a "noite toda". */
export function lua(tam = 0.2) {
  const ct = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#23305e';
    x.beginPath(); x.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffe27a';
    x.beginPath(); x.arc(w * 0.47, h * 0.52, w * 0.27, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#23305e';
    x.beginPath(); x.arc(w * 0.59, h * 0.42, w * 0.24, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff';
    for (const [a, b, r] of [[0.74, 0.7, 9], [0.3, 0.24, 7], [0.77, 0.27, 6], [0.24, 0.74, 5]]) {
      x.beginPath();
      for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.4 : r * 1.6; x.lineTo(w * a + Math.cos(ang) * rr, h * b + Math.sin(ang) * rr); }
      x.closePath(); x.fill();
    }
  });
  const m = malha(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  m.castShadow = false;
  return m;
}

// ================================================================ lupa da cisticercose (só ícones)
/**
 * Lupa presa à tela. aplicar({ porco, xPorco, cerebro, ovos, mal, xMal }): carne de porco com X,
 * cérebro, copo d'água e folha com "ovos de tênia" (bolinhas), e o pedaço mal passado por dentro.
 */
export class LupaCisti {
  constructor(raio = 0.3) {
    this.g = grupo();
    this.ct = canvasTex(512, 512, () => {});
    const disco = malha(new THREE.CircleGeometry(raio, 48), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false, transparent: true }));
    disco.castShadow = false;
    this.g.add(disco);
    this.g.add(malha(new THREE.TorusGeometry(raio, raio * 0.06, 6, 40), mat('#2b2b2e', { rugosidade: 0.4, metal: 0.4 })));
    this.g.add(malha(new THREE.BoxGeometry(raio * 0.16, raio * 0.75, raio * 0.08), mat('#2b2b2e', { rugosidade: 0.4 }), [raio * 0.85, -raio * 1.05, 0], [0, 0, 0.6]));
    this.topo = new THREE.Object3D(); this.topo.position.set(0, raio * 0.9, 0); this.g.add(this.topo);
    this.chave = '';
  }
  aplicar(e) {
    const k = ['porco', 'xPorco', 'cerebro', 'ovos', 'mal', 'xMal'].map((n) => Math.round(clamp(e[n] ?? 0) * 12)).join(',');
    if (k === this.chave) return;
    this.chave = k;
    const v = k.split(',').map((n) => +n / 12);
    const [porco, xPorco, cerebro, ovos, mal, xMal] = v;
    this.ct.redesenhar((x, w, h) => {
      x.save();
      x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.clip();
      x.fillStyle = '#eaf6ff'; x.fillRect(0, 0, w, h);
      const legenda = (txt, a) => {
        x.globalAlpha = a;
        x.fillStyle = '#ffd23f';
        x.beginPath(); x.roundRect(w * 0.2, h * 0.79, w * 0.6, h * 0.11, h * 0.04); x.fill();
        escreve(x, txt, w / 2, h * 0.848, h * 0.07, '#1b1b1b', null, 900, w * 0.56);
        x.globalAlpha = 1;
      };
      const X = (cx, cy, s, a) => {
        if (a <= 0) return;
        x.globalAlpha = a; x.strokeStyle = '#ff3b2f'; x.lineCap = 'round'; x.lineWidth = s * 0.16;
        x.beginPath(); x.moveTo(cx - s / 2, cy - s / 2); x.lineTo(cx + s / 2, cy + s / 2); x.moveTo(cx + s / 2, cy - s / 2); x.lineTo(cx - s / 2, cy + s / 2); x.stroke();
        x.globalAlpha = 1;
      };
      // carne de porco (ícone de costelinha) e cérebro
      if (porco > 0) {
        x.globalAlpha = porco;
        const cx = w * lerp(0.5, 0.3, cerebro), cy = h * 0.46, s = w * lerp(0.42, 0.32, cerebro);
        x.fillStyle = '#f4ecdc'; x.strokeStyle = '#8a6a48'; x.lineWidth = 6;
        x.beginPath(); x.roundRect(cx - s * 0.62, cy + s * 0.1, s * 1.24, s * 0.16, s * 0.08); x.fill(); x.stroke();
        for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * s * 0.62, cy + s * 0.18, s * 0.1, 0, Math.PI * 2); x.fill(); x.stroke(); }
        x.fillStyle = '#f19c98'; x.strokeStyle = '#b8565a';
        x.beginPath(); x.roundRect(cx - s * 0.45, cy - s * 0.3, s * 0.9, s * 0.48, s * 0.16); x.fill(); x.stroke();
        x.fillStyle = '#fff1e8'; x.beginPath(); x.roundRect(cx - s * 0.42, cy - s * 0.27, s * 0.84, s * 0.12, s * 0.06); x.fill();
        x.globalAlpha = 1;
        X(cx, cy, s * 1.05, xPorco * porco);
      }
      if (cerebro > 0 && porco > 0) {
        x.globalAlpha = cerebro * porco;
        const cx = w * 0.72, cy = h * 0.46, s = w * 0.3;
        x.fillStyle = '#ffb3c6'; x.strokeStyle = '#d0607f'; x.lineWidth = 7;
        x.beginPath(); x.ellipse(cx - s * 0.18, cy, s * 0.3, s * 0.36, 0, 0, Math.PI * 2); x.fill(); x.stroke();
        x.beginPath(); x.ellipse(cx + s * 0.18, cy, s * 0.3, s * 0.36, 0, 0, Math.PI * 2); x.fill(); x.stroke();
        x.lineWidth = 5;
        for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(cx + (i % 2 ? 0.16 : -0.2) * s, cy - s * 0.2 + i * s * 0.13, s * 0.09, 0.2, Math.PI - 0.2); x.stroke(); }
        // seta da carne para o cérebro, cortada
        x.strokeStyle = '#7a7a7a'; x.lineWidth = 8; x.setLineDash([14, 10]);
        x.beginPath(); x.moveTo(w * 0.46, cy); x.lineTo(w * 0.52, cy); x.stroke(); x.setLineDash([]);
        x.globalAlpha = 1;
      }
      if (porco > 0.5) legenda('CISTICERCOSE?', porco);
      // água e comida suja com ovos de tênia (bolinhas)
      if (ovos > 0) {
        x.globalAlpha = ovos;
        // copo
        x.fillStyle = '#9fd8ff'; x.strokeStyle = '#4a86b4'; x.lineWidth = 7;
        x.beginPath(); x.moveTo(w * 0.12, h * 0.26); x.lineTo(w * 0.46, h * 0.26); x.lineTo(w * 0.42, h * 0.72); x.lineTo(w * 0.16, h * 0.72); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#c9b48a'; x.globalAlpha = ovos * 0.35; x.fillRect(w * 0.16, h * 0.6, w * 0.26, h * 0.11); x.globalAlpha = ovos;
        // folha de alface
        x.fillStyle = '#7ccf5a'; x.strokeStyle = '#3f8f2c';
        x.beginPath(); x.ellipse(w * 0.72, h * 0.5, w * 0.2, h * 0.24, 0.35, 0, Math.PI * 2); x.fill(); x.stroke();
        x.lineWidth = 5; x.beginPath(); x.moveTo(w * 0.62, h * 0.7); x.lineTo(w * 0.8, h * 0.32); x.stroke();
        x.fillStyle = '#8a6a3a'; x.globalAlpha = ovos * 0.4;
        for (const [a, b] of [[0.66, 0.42], [0.78, 0.58], [0.7, 0.62]]) { x.beginPath(); x.ellipse(w * a, h * b, 18, 10, 0.4, 0, Math.PI * 2); x.fill(); }
        x.globalAlpha = ovos;
        // ovos: bolinhas bege com casca dupla e pontinho
        for (const [a, b] of [[0.22, 0.4], [0.33, 0.5], [0.25, 0.62], [0.37, 0.35], [0.66, 0.4], [0.77, 0.5], [0.71, 0.6], [0.8, 0.38]]) {
          x.fillStyle = '#f3e3b0'; x.strokeStyle = '#8a6a32'; x.lineWidth = 5;
          x.beginPath(); x.arc(w * a, h * b, 17, 0, Math.PI * 2); x.fill(); x.stroke();
          x.lineWidth = 2; x.beginPath(); x.arc(w * a, h * b, 11, 0, Math.PI * 2); x.stroke();
          x.fillStyle = '#8a6a32'; x.beginPath(); x.arc(w * a, h * b, 3.5, 0, Math.PI * 2); x.fill();
        }
        x.globalAlpha = 1;
        legenda('OVO DE TÊNIA', ovos);
      }
      // pedaço mal passado por dentro
      if (mal > 0) {
        x.globalAlpha = mal;
        const cx = w / 2, cy = h * 0.46;
        x.fillStyle = '#9a4a20'; x.strokeStyle = '#5a2a10'; x.lineWidth = 8;
        x.beginPath(); x.roundRect(cx - w * 0.3, cy - h * 0.2, w * 0.6, h * 0.4, h * 0.1); x.fill(); x.stroke();
        x.fillStyle = '#e8b49a'; x.beginPath(); x.roundRect(cx - w * 0.24, cy - h * 0.14, w * 0.48, h * 0.28, h * 0.08); x.fill();
        x.fillStyle = '#e0505c'; x.beginPath(); x.ellipse(cx, cy, w * 0.16, h * 0.085, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#f07a84'; x.beginPath(); x.ellipse(cx - w * 0.04, cy - h * 0.02, w * 0.06, h * 0.03, 0, 0, Math.PI * 2); x.fill();
        x.globalAlpha = 1;
        X(cx, cy, w * 0.4, xMal * mal);
        legenda('MAL PASSADO', mal);
      }
      x.restore();
      x.lineWidth = 10; x.strokeStyle = '#1b1b1b';
      x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 5, 0, Math.PI * 2); x.stroke();
    });
  }
}

// ================================================================ fecho
/** Travessa do fecho: costelinha, macaxeira macia, caldo de colorau e cheiro-verde. */
export function travessaPorco() {
  const g = grupo();
  const perfil = [[0, 0], [0.16, 0], [0.19, 0.03], [0.2, 0.045], [0.19, 0.045], [0.17, 0.03], [0, 0.012]];
  const pr = malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat('#ffffff', { rugosidade: 0.3, dupla: true }));
  pr.scale.set(1.3, 1, 0.9);
  g.add(pr);
  g.add(malha(new THREE.TorusGeometry(0.196, 0.004, 3, 28).scale(1.3, 0.9, 1), mat('#e8402f'), [0, 0.045, 0], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.CircleGeometry(0.17, 20).rotateX(-Math.PI / 2).scale(1.3, 1, 0.9), mat('#c9672e', { rugosidade: 0.3 }), [0, 0.018, 0]));
  const r = rng(61);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3, d = 0.06 + 0.06 * (i % 2);
    const c = costelaPeca(CORP.cozido, '#e2c79b');
    c.position.set(Math.cos(a) * d * 1.2, 0.04, Math.sin(a) * d * 0.75);
    c.rotation.set(0.2 * ruido(i, 2), r() * 3, 0.15 * ruido(i, 3));
    g.add(c);
  }
  const M = mat(CORM.cozida, { rugosidade: 0.45 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.75;
    g.add(malha(MEIALUA, M, [Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.1], [0, r() * 3, 0], [0.065, 0.032, 0.032]));
  }
  for (let i = 0; i < 24; i++) g.add(malha(new THREE.BoxGeometry(0.012, 0.004, 0.006), mat('#3fa34d'), [ruido(i, 1) * 0.17, 0.08 + Math.abs(ruido(i, 2)) * 0.01, ruido(i, 3) * 0.1], [0, r() * 3, 0]));
  return g;
}
