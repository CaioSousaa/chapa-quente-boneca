// Ep. 53 (pipoca de panela): peças novas. Panela alta em corte (frente aberta) com tampa de vidro que veda
// e cabo comprido, óleo, grãos e pipocas que estouram (sobem, batem na tampa e caem no monte), pipoca murcha
// boiando, grão grande em corte (vapor girando; incha e estoura; ou racha e o vapor escapa), termômetro de
// óleo (azul -> vermelho, sem número), escumadeira, pano de prato e tigela de pipoca.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, suave, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color();
export const GEO_PIPOCA = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 1), 0.38, 11); g.computeVertexNormals(); return g; })();
export const GEO_GRAO = (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(0.8, 1.1, 0.55); return g; })();

function meiaVolta(perfil, segs) { return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs, Math.PI / 2, Math.PI); }
function faceCorte(contorno) { const s = new THREE.Shape(contorno.map(([r, y]) => new THREE.Vector2(r, y))); const g = new THREE.ShapeGeometry(s); return [g, g.clone().scale(-1, 1, 1)]; }

// ================================================================ panela alta em corte
/** Panela alta (R 0.11, H 0.2) aberta pela frente; cabo comprido em -x (cabo.rotation.y vira pra dentro). */
export class PanelaAlta {
  constructor() {
    const R = (this.R = 0.11), H = (this.H = 0.2);
    const rIn = (this.rIn = R - 0.006);
    this.fundo = 0.01;
    this.g = grupo();
    const ALU = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const DENTRO = mat('#e3e7eb', { metal: 0.3, rugosidade: 0.4, dupla: true });
    const CORTE = mat('#7c8794', { rugosidade: 0.5, dupla: true });
    const fora = [[0, 0], [R - 0.01, 0], [R, 0.01], [R, H], [R + 0.004, H + 0.004], [rIn, H + 0.004]];
    const dentro = [[rIn, H + 0.004], [rIn, this.fundo], [0, this.fundo]];
    this.g.add(malha(meiaVolta(fora, 28), ALU), malha(meiaVolta(dentro, 28), DENTRO));
    for (const geo of faceCorte([...fora, ...dentro])) { const m = malha(geo, CORTE); m.position.z = 0.0003; this.g.add(m); }
    // cabo comprido (pivô na borda)
    this.cabo = grupo([], [-R, H * 0.8, -0.0]);
    this.cabo.add(malha(new THREE.BoxGeometry(0.03, 0.02, 0.025), ALU, [-0.012, 0, 0]));
    this.cabo.add(malha(new THREE.BoxGeometry(0.17, 0.022, 0.03), mat('#1d1e22', { rugosidade: 0.6 }), [-0.105, 0.0, 0]));
    this.g.add(this.cabo);
    // óleo
    this.mOleo = matDin('#f2c43a', { rugosidade: 0.08, opacidade: 0.75, emissivo: '#3a2a00', brilho: 0.3, depthWrite: false });
    const cil = new THREE.CylinderGeometry(rIn - 0.001, rIn - 0.001, 1, 28, 1, false, Math.PI / 2, Math.PI).translate(0, 0.5, 0);
    this.oleo = malha(cil, this.mOleo);
    this.oleo.renderOrder = 5; this.oleo.castShadow = false;
    this.g.add(this.oleo);
    // tampa de vidro que veda (grupo à parte, a cena põe no lugar ou na mão)
    const t = (this.tampa = grupo());
    const vidro = malha(new THREE.SphereGeometry(R + 0.008, 24, 6, 0, Math.PI * 2, 0, 0.45), matDin('#dff3ff', { rugosidade: 0.05, opacidade: 0.28, dupla: true, depthWrite: false }), [0, -(R + 0.008) * Math.cos(0.45) + 0.004, 0]);
    vidro.renderOrder = 8; vidro.castShadow = false;
    t.add(vidro);
    t.add(malha(new THREE.TorusGeometry(R + 0.006, 0.006, 5, 28), mat('#3a3d44', { rugosidade: 0.5 }), [0, 0.002, 0], [Math.PI / 2, 0, 0]));
    t.add(malha(new THREE.CylinderGeometry(0.014, 0.018, 0.022, 10), mat('#1d1e22', { rugosidade: 0.6 }), [0, (R + 0.008) * (1 - Math.cos(0.45)) + 0.012, 0]));
    this.pegaTampa = [0, (R + 0.008) * (1 - Math.cos(0.45)) + 0.022, 0];
    this.alturaTampa = (R + 0.008) * (1 - Math.cos(0.45));
    this.setOleo(0.004);
  }
  setOleo(h) { this.oleo.visible = h > 0.0008; this.oleo.position.y = this.fundo; this.oleo.scale.y = Math.max(0.0008, h); }
  tampaNoLugar() { return [0, this.H + 0.005, 0]; }
}

// ================================================================ pipocas (estouro)
/**
 * n grãos no fundo que estouram: no instante tp[i] o grão vira pipoca, sobe até o teto (tampa) e cai num
 * monte. set(t, { base: [x,y,z] (fundo da panela, mundo), R (raio útil), tp: (i) => instante do estouro,
 * vis (quantos existem), teto (altura relativa), monte (0..1 altura do monte), murcha 0..1, boia (altura do óleo) })
 */
export class Pipocas {
  constructor(cena, n = 80, seed = 3) {
    this.n = n;
    this.pip = instanciado(GEO_PIPOCA, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), n);
    this.gr = instanciado(GEO_GRAO, mat('#f2a91c', { rugosidade: 0.35 }), n);
    this.pip.castShadow = false; this.gr.castShadow = false;
    this.pip.renderOrder = 6; this.gr.renderOrder = 6;
    cena.add(this.pip, this.gr);
    const r = rng(seed);
    this.p = Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const a2 = r() * Math.PI * 2, d2 = Math.sqrt(r());
      return { a, d, a2, d2, h: r(), rot: [r() * 6, r() * 6, r() * 6], s: 0.85 + 0.3 * r(), front: i % 2 === 0, v: r() };
    });
    for (let i = 0; i < n; i++) this.pip.setColorAt(i, C1.set(i % 4 ? '#fffaf0' : '#fff1c4'));
  }
  set(t, o) {
    const { base, R = 0.1, vis = this.n, teto = 0.19, murcha = 0, boia = 0 } = o;
    const tp = o.tp ?? (() => 1e9);
    const monteH = o.monte ?? 0.05;
    const tam = o.tam ?? 0.016;
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (i >= vis) { this.pip.setMatrixAt(i, ZERO); this.gr.setMatrixAt(i, ZERO); continue; }
      // metade dos grãos fica na face do corte (z ~ 0), metade no fundo (z < 0)
      const zf = (z) => (p.front ? -0.004 - Math.abs(z) * 0.25 : -Math.abs(z));
      const xg = Math.cos(p.a) * p.d * R * 0.9, zg = zf(Math.sin(p.a) * p.d * R * 0.9);
      const xm = Math.cos(p.a2) * p.d2 * R * 0.9, zm = zf(Math.sin(p.a2) * p.d2 * R * 0.9);
      const ym = 0.006 + p.h * monteH * (1 - 0.5 * p.d2);
      const ti = tp(i);
      const u = t - ti;
      if (!(u >= 0)) {
        // grão no fundo (tremendo um pouco no calor)
        const tr = o.chia ? 0.0015 * Math.sin(t * 40 + i) : 0;
        poe(this.gr, i, base[0] + xg + tr, base[1] + 0.005, base[2] + zg, 0.006, 0.006, 0.006, qEuler(p.rot[0], p.rot[1], 0, 'XYZ', Q1));
        this.pip.setMatrixAt(i, ZERO);
        continue;
      }
      this.gr.setMatrixAt(i, ZERO);
      // salto: sobe até o teto em 0,18 s, cai no monte em 0,4 s
      let x, y, z;
      const subida = 0.18, queda = 0.42;
      if (u < subida) { const k = u / subida; x = lerp(xg, (xg + xm) / 2, k); z = lerp(zg, (zg + zm) / 2, k); y = lerp(0.004, teto, 1 - (1 - k) ** 2); }
      else if (u < subida + queda) { const k = (u - subida) / queda; x = lerp((xg + xm) / 2, xm, k); z = lerp((zg + zm) / 2, zm, k); y = lerp(teto, ym, k * k); }
      else { x = xm; z = zm; y = ym; }
      if (murcha > 0) { y = Math.max(y, boia - 0.003 + 0.002 * Math.sin(t * 2 + i)); }
      const cresce = Math.min(1, u / 0.06);
      const s = tam * p.s * (0.4 + 0.6 * cresce);
      const sy = s * (1 - 0.35 * murcha);
      poe(this.pip, i, base[0] + x, base[1] + y, base[2] + z, s, sy, s, qEuler(p.rot[0] + u * 6 * (u < 0.6 ? 1 : 0), p.rot[1], p.rot[2], 'XYZ', Q1));
    }
    this.pip.instanceMatrix.needsUpdate = true; this.gr.instanceMatrix.needsUpdate = true;
    this.pip.material.color.set('#ffffff').lerp(C1.set('#e9c766'), 0.55 * murcha);
    this.pip.material.roughness = 0.85 - 0.6 * murcha;
  }
}

// ================================================================ grão grande em corte
/** Grão de milho grande (altura ~0.24) em corte: casca, miolo e o vapor girando. aplicar({ pressao, estoura, racha, escapa }, t) */
export class GraoGrande {
  constructor(cena) {
    this.g = grupo();
    const perfil = [[0, -0.1], [0.06, -0.085], [0.09, -0.02], [0.085, 0.06], [0.05, 0.11], [0, 0.125]];
    const casca = mat('#f2a91c', { rugosidade: 0.3, dupla: true });
    this.casca = malha(meiaVolta(perfil, 20), casca);
    this.g.add(this.casca);
    const miolo = perfil.map(([r, y]) => [r * 0.85, y * 0.85]);
    for (const geo of faceCorte(miolo)) { const m = malha(geo, mat('#fff1c8', { rugosidade: 0.8 })); m.position.z = 0.001; this.g.add(m); }
    // borda da casca no corte
    for (const geo of faceCorte([...perfil, ...miolo.slice().reverse()])) { const m = malha(geo, mat('#d98a10', { rugosidade: 0.4 })); m.position.z = 0.0008; this.g.add(m); }
    // racha (linha escura na casca)
    this.racha = malha(new THREE.BoxGeometry(0.006, 0.07, 0.006), mat('#4a2a10'), [0.085, 0.03, 0.004], [0, 0, 0.35]);
    this.g.add(this.racha);
    // vapor girando dentro
    this.nV = 26;
    this.vap = instanciado(new THREE.IcosahedronGeometry(1, 1), matDin('#ffffff', { rugosidade: 1, opacidade: 0.85, depthWrite: false }), this.nV);
    this.vap.renderOrder = 7;
    this.g.add(this.vap);
    // pipoca gigante (depois do estouro)
    this.pip = malha(GEO_PIPOCA, mat('#ffe7a0', { rugosidade: 0.7, flatShading: true }));
    this.g.add(this.pip);
    cena.add(this.g);
  }
  aplicar(e, t) {
    const pr = clamp(e.pressao ?? 0), es = clamp(e.estoura ?? 0), ra = clamp(e.racha ?? 0), esc = clamp(e.escapa ?? 0);
    const incha = 1 + 0.12 * pr * (1 - es);
    const vivo = es < 0.5;
    this.casca.parent.children.forEach((m) => { if (m !== this.pip && m !== this.vap && m !== this.racha) m.visible = vivo; });
    this.g.scale.setScalar(1);
    this.casca.scale.set(incha, incha, incha);
    this.racha.visible = vivo && ra > 0.02;
    for (let i = 0; i < this.nV; i++) {
      if (!vivo || pr < 0.02) { this.vap.setMatrixAt(i, ZERO); continue; }
      const a = t * (2 + pr * 3) + (i / this.nV) * Math.PI * 2;
      const rr = 0.03 + 0.03 * Math.abs(ruido(i, 1));
      let x = Math.cos(a) * rr, y = -0.04 + (i / this.nV) * 0.12 + 0.01 * Math.sin(t * 3 + i), z = 0.006;
      // escapa pela racha: alguns saem em fio pra fora
      if (esc > 0 && i % 2 === 0) { const f = frac(t * 0.7 + i / this.nV); x = 0.08 + f * 0.09 * esc; y = 0.03 + f * 0.07 * esc; z = 0.01; }
      const s = (0.008 + 0.006 * pr) * (esc > 0 ? 1 - 0.5 * esc : 1);
      poe(this.vap, i, x, y, z, s);
    }
    this.vap.instanceMatrix.needsUpdate = true;
    this.pip.visible = es >= 0.5;
    const k = clamp((es - 0.5) * 2);
    this.pip.scale.setScalar(Math.max(0.001, 0.025 + 0.03 * suave(k)));
    this.pip.rotation.set(t * 0.5, t * 0.3, 0);
    // casca mais escura e dura quando o vapor escapou
    this.casca.material.color.set('#f2a91c').lerp(C1.set('#b07a20'), esc * 0.6);
  }
}

// ================================================================ termômetro de óleo (azul -> vermelho)
function mostradorQuente(x, w, h, k) {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.86, r = Math.min(w * 0.42, h * 0.76);
  const a0 = Math.PI, a1 = 2 * Math.PI;
  for (let i = 0; i < 24; i++) { const u = i / 24; x.strokeStyle = `hsl(${210 - 210 * u}, 85%, 52%)`; x.lineWidth = r * 0.18; x.beginPath(); x.arc(cx, cy, r * 0.82, a0 + (a1 - a0) * u, a0 + (a1 - a0) * (u + 1 / 24) + 0.01); x.stroke(); }
  const a = a0 + (a1 - a0) * k;
  x.strokeStyle = '#1b1b1b'; x.lineWidth = r * 0.07; x.lineCap = 'round';
  x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); x.stroke();
  x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(cx, cy, r * 0.09, 0, Math.PI * 2); x.fill();
}
export class TermometroOleo {
  constructor() {
    this.g = grupo([malha(new THREE.CylinderGeometry(0.0025, 0.0015, 0.16, 6), mat('#cfd6dd', { metal: 0.6, rugosidade: 0.25 }), [0, 0.08, 0])]);
    this.g.add(malha(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 20), mat('#3a3d44', { rugosidade: 0.4 }), [0, 0.19, 0], [Math.PI / 2, 0, 0]));
    this.ct = canvasTex(160, 120, () => {});
    this.g.add(malha(new THREE.CircleGeometry(0.028, 22), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false }), [0, 0.19, 0.0085]));
    this.atual = null; this.set(0);
  }
  set(k) { k = clamp(k); const v = Math.round(k * 80); if (v === this.atual) return; this.atual = v; this.ct.redesenhar((x, w, h) => mostradorQuente(x, w, h, k)); }
}

// ================================================================ utensílios
/** Escumadeira: disco furado na origem (face pra cima), cabo para +x e +y. Pega no fim do cabo. */
export function escumadeira() {
  const tex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9d0d8'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2b2f36'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const px = 18 + i * 18, py = 18 + j * 18; if ((px - 64) ** 2 + (py - 64) ** 2 < 2500) { x.beginPath(); x.arc(px, py, 4, 0, Math.PI * 2); x.fill(); } } });
  const g = grupo([malha(new THREE.CircleGeometry(0.045, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex.tex, transparent: true, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }))]);
  g.add(malha(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6), mat('#c9d0d8', { metal: 0.6 }), [0.1, 0.07, 0], [0, 0, -1.0]));
  return { g, pega: [0.2, 0.135, 0] };
}
/** Pano de prato dobrado (xadrez vermelho e branco). */
export function pano() {
  const tex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(232,64,47,0.6)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } });
  return malha(new THREE.BoxGeometry(0.1, 0.012, 0.07), new THREE.MeshStandardMaterial({ map: tex.tex, roughness: 0.9 }));
}
/** Tigela funda para pipoca (boca y 0.09, raio 0.13). */
export function tigelaPipoca() {
  const perfil = [[0, 0], [0.07, 0], [0.115, 0.04], [0.13, 0.085], [0.133, 0.09], [0.125, 0.09], [0.12, 0.085], [0.107, 0.042], [0.065, 0.01], [0, 0.01]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 26), mat('#e8402f', { rugosidade: 0.4, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(0.132, 0.004, 3, 30), mat('#ffffff'), [0, 0.089, 0], [Math.PI / 2, 0, 0]));
  return g;
}
/** Monte de pipoca para a tigela (base na origem) e três piruás no fundo. */
export function montePipoca(n = 90, R = 0.11, seed = 8) {
  const m = instanciado(GEO_PIPOCA, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), n);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * R;
    const s = 0.011 + r() * 0.004;
    poe(m, i, Math.cos(a) * d, 0.02 + 0.07 * (1 - (d / R) ** 2) * r() + 0.03 * (d / R), Math.sin(a) * d, s, s, s, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
    m.setColorAt(i, C1.set(i % 4 ? '#fffaf0' : '#fff1c4'));
  }
  m.instanceMatrix.needsUpdate = true;
  return m;
}
