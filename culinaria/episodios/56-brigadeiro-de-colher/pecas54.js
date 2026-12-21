// Ep. 54 (arroz guardado, linha B): objetos novos. Panela de arroz em corte com a frente em "raio X",
// arroz (face do corte com grãos), esporos pequenos, bolhas, toxina (nuvem roxa), termômetro de parede só com
// faixas de cor, relógio de parede sem número, geladeira com porta, micro-ondas com prato que gira, janela
// redonda (lua -> sol), mesa, cadeira, sofá com manta, copo d'água, prato, pote raso com tampa, frigideira
// de arroz frito e a fachada da casa (para o fecho). Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
export const GEO_GRAO_ARROZ = new THREE.CapsuleGeometry(0.0013, 0.0042, 2, 6);

/** Meia volta (z <= 0, a de trás) ou a da frente (z >= 0). */
export function meia(perfil, segs, frente = false) {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs, frente ? -Math.PI / 2 : Math.PI / 2, Math.PI);
}
/** Face do corte (plano z = 0) a partir do contorno (r, y) do lado direito; devolve as duas metades. */
export function faceCorte(contorno) {
  const s = new THREE.Shape(contorno.map(([r, y]) => new THREE.Vector2(r, y)));
  const g = new THREE.ShapeGeometry(s);
  // a metade espelhada precisa da ordem dos vértices invertida (senão a face fica de costas e escura)
  const m = g.clone().scale(-1, 1, 1);
  const idx = m.index;
  for (let i = 0; i < idx.count; i += 3) { const b = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, b); }
  idx.needsUpdate = true;
  return [g, m];
}

/** Textura de arroz soltinho (grãos claros com contorno suave), repetível. */
function texArroz(fundo = '#efe8d6') {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = fundo; x.fillRect(0, 0, w, h);
    const r = rng(54);
    for (let i = 0; i < 95; i++) {
      const cx = r() * w, cy = r() * h, a = r() * Math.PI;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        x.save(); x.translate(cx + dx, cy + dy); x.rotate(a);
        x.fillStyle = 'rgba(160,140,110,0.35)'; x.beginPath(); x.ellipse(1.5, 2, 13, 5.2, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = i % 5 ? '#fffdf7' : '#f7f1e2'; x.beginPath(); x.ellipse(0, 0, 13, 5.2, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.ellipse(-3, -1.5, 6, 1.6, 0, 0, Math.PI * 2); x.fill();
        x.restore();
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const TEX_ARROZ = { t: null };
export function matArroz(rep = 15) {
  TEX_ARROZ.t ??= texArroz();
  const t = TEX_ARROZ.t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide });
}

// ================================================================ panela de arroz em corte
/**
 * Panela de arroz (R 0,125, H 0,12) com duas alças, tampa de alumínio e arroz dentro. A frente (z >= 0) pode
 * virar "raio X": setCorte(k), 0 = panela inteira, 1 = aberta, mostrando a face do corte do arroz.
 * Conteúdo da face do corte (esporos, bactérias, toxina) fica com a cena, em coordenadas locais (z ~ 0,003).
 */
export class PanelaArroz {
  constructor() {
    const R = (this.R = 0.125), H = (this.H = 0.12);
    const rIn = (this.rIn = R - 0.006);
    const fundo = (this.fundo = 0.008);
    const hR = (this.hR = 0.084);
    const g = (this.g = grupo());
    const ALU = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const DENTRO = mat('#e3e7eb', { metal: 0.3, rugosidade: 0.4, dupla: true });
    const CORTE = mat('#7c8794', { rugosidade: 0.5, dupla: true });
    const PRETO = mat('#1d1e22', { rugosidade: 0.6 });
    const fora = [[0, 0], [R - 0.01, 0], [R, 0.01], [R, H], [R + 0.004, H + 0.004], [rIn, H + 0.004]];
    const dentro = [[rIn, H + 0.004], [rIn, fundo], [0, fundo]];
    g.add(malha(meia(fora, 30), ALU), malha(meia(dentro, 30), DENTRO));
    // frente (raio X)
    this.mFrente = matDin('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true, opacidade: 1 });
    this.mFrenteDentro = matDin('#e3e7eb', { metal: 0.3, rugosidade: 0.4, dupla: true, opacidade: 1 });
    this.frente = grupo([malha(meia(fora, 30, true), this.mFrente), malha(meia(dentro, 30, true), this.mFrenteDentro)]);
    g.add(this.frente);
    // faces do corte da parede da panela
    this.corteParede = grupo();
    for (const geo of faceCorte([...fora, ...dentro])) this.corteParede.add(malha(geo, CORTE, [0, 0, 0.0004]));
    g.add(this.corteParede);
    // alças
    for (const s of [-1, 1]) {
      g.add(malha(new THREE.TorusGeometry(0.022, 0.006, 5, 10, Math.PI), PRETO, [s * (R + 0.004), H * 0.78, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]));
    }
    this.alca = (s) => [s * (R + 0.026), H * 0.78, 0];
    // arroz: topo (duas metades) e a face do corte com textura de grãos
    const topo = [[rIn - 0.0015, fundo], [rIn - 0.0015, hR - 0.004], [rIn * 0.8, hR + 0.002], [rIn * 0.45, hR + 0.008], [0, hR + 0.0095]];
    this.mArroz = matArroz(14);
    this.mArrozTopo = matArroz(10);
    this.arrozTras = malha(meia(topo, 26), this.mArrozTopo);
    this.arrozFrente = malha(meia(topo, 26, true), this.mArrozTopo);
    g.add(this.arrozTras, this.arrozFrente);
    this.corteArroz = grupo();
    for (const geo of faceCorte(topo.slice().reverse().concat([[0, fundo]]))) this.corteArroz.add(malha(geo, this.mArroz, [0, 0, 0.0008]));
    g.add(this.corteArroz);
    // grãos em relevo na face e no topo
    const r = rng(7);
    this.nGF = 46;
    this.graosFace = instanciado(GEO_GRAO_ARROZ, mat('#fffdf6', { rugosidade: 0.6 }), this.nGF);
    for (let i = 0; i < this.nGF; i++) {
      const x = (r() * 2 - 1) * (rIn - 0.008), y = fundo + 0.004 + r() * (hR - fundo - 0.008);
      poe(this.graosFace, i, x, y, 0.0012, 1, 1, 0.6, qEuler(0, 0, r() * Math.PI, 'XYZ', Q1));
    }
    this.graosFace.instanceMatrix.needsUpdate = true;
    this.nGT = 70;
    this.graosTopo = instanciado(GEO_GRAO_ARROZ, mat('#fffdf6', { rugosidade: 0.6 }), this.nGT);
    this.graosTopoF = instanciado(GEO_GRAO_ARROZ, mat('#fffdf6', { rugosidade: 0.6 }), this.nGT);
    for (let i = 0; i < this.nGT; i++) {
      const a = Math.PI * (0.5 + r()), d = Math.sqrt(r()) * (rIn - 0.01);
      const y = hR + 0.0095 * (1 - (d / rIn) ** 2) + 0.001;
      poe(this.graosTopo, i, Math.sin(a) * d, y, Math.cos(a) * d, 1, 1, 1, qEuler(Math.PI / 2, 0, r() * 6, 'XYZ', Q1));
      poe(this.graosTopoF, i, -Math.sin(a) * d, y, -Math.cos(a) * d, 1, 1, 1, qEuler(Math.PI / 2, 0, r() * 6, 'XYZ', Q1));
    }
    this.graosTopo.instanceMatrix.needsUpdate = true; this.graosTopoF.instanceMatrix.needsUpdate = true;
    g.add(this.graosFace, this.graosTopo, this.graosTopoF);
    // tampa (metade de trás fixa, metade da frente some no raio X)
    const pT = [[R + 0.008, 0], [R + 0.004, 0.006], [R * 0.9, 0.016], [R * 0.6, 0.032], [R * 0.25, 0.04], [0, 0.041]];
    this.tampa = grupo([], [0, H + 0.004, 0]);
    const TAMPA = mat('#d3d9e0', { metal: 0.55, rugosidade: 0.25, dupla: true });
    this.mTampaF = matDin('#d3d9e0', { metal: 0.55, rugosidade: 0.25, dupla: true, opacidade: 1 });
    this.tampaTras = malha(meia(pT, 30), TAMPA);
    this.tampaFrente = malha(meia(pT, 30, true), this.mTampaF);
    this.tampa.add(this.tampaTras, this.tampaFrente);
    this.tampa.add(malha(new THREE.CylinderGeometry(0.016, 0.02, 0.02, 10), PRETO, [0, 0.05, 0]));
    this.pegaTampa = [0, 0.06, 0];
    g.add(this.tampa);
    this.setCorte(0);
    this.setVerde(0);
  }
  /** k: 0 inteira, 1 aberta. No meio, a frente fica azulada e transparente (raio X). */
  setCorte(k) {
    k = clamp(k);
    const aberta = k > 0.04;
    this.frente.visible = k < 0.999;
    this.tampaFrente.visible = k < 0.999;
    const op = 1 - k;
    for (const m of [this.mFrente, this.mFrenteDentro, this.mTampaF]) {
      m.opacity = op; m.transparent = k > 0.001; m.depthWrite = k < 0.001;
      m.emissive.set('#3f8cff'); m.emissiveIntensity = 0.9 * Math.sin(Math.PI * Math.min(1, k * 1.2));
    }
    this.mFrente.color.set('#c9d0d8').lerp(C1.set('#9fd8ff'), Math.sin(Math.PI * k));
    this.frente.renderOrder = 9; this.tampaFrente.renderOrder = 9;
    this.corteParede.visible = aberta;
    this.corteArroz.visible = aberta;
    this.graosFace.visible = aberta;
    this.arrozFrente.visible = !aberta;
    this.graosTopoF.visible = !aberta;
  }
  /** Arroz esverdeado (restos com bactéria) 0..1. */
  setVerde(k) {
    for (const m of [this.mArroz, this.mArrozTopo]) m.color.set('#ffffff').lerp(C1.set('#cfe8b0'), clamp(k));
  }
  /** Tampa: 1 no lugar, 0 fora (a cena move a tampa quando 0). */
  tampaNoLugar() { this.tampa.position.set(0, this.H + 0.004, 0); this.tampa.rotation.set(0, 0, 0); }
  /** Ponto da face do corte, coordenadas locais: u, v em 0..1 dentro do arroz. */
  naFace(u, v, z = 0.003) {
    const x = lerp(-this.rIn + 0.012, this.rIn - 0.012, u);
    return [x, lerp(this.fundo + 0.008, this.hR - 0.006, v), z];
  }
}

// ================================================================ esporos pequenos, bolhas e toxina
/** Esporos pequenos (bolinha com casca escura) na face do corte. set(t, vis(i) 0..1, brilho). */
export class EsporosPequenos {
  constructor(pai, pontos) {
    this.p = pontos;
    const n = pontos.length;
    this.casca = instanciado(BOLA, mat('#7a4a22', { rugosidade: 0.6 }), n);
    this.miolo = instanciado(BOLA, mat('#e0a35c', { rugosidade: 0.5 }), n);
    this.luz = instanciado(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ color: '#fff7c2', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }), n);
    this.luz.renderOrder = 7;
    pai.add(this.casca, this.miolo, this.luz);
  }
  set(t, vis, brilho = 0, tam = 0.0042) {
    this.p.forEach((p, i) => {
      const v = clamp(typeof vis === 'function' ? vis(i) : vis);
      const s = tam * v * (1 + 0.04 * Math.sin(t * 3 + i));
      poe(this.casca, i, p[0], p[1], p[2], s);
      poe(this.miolo, i, p[0], p[1], p[2] + s * 0.45, s * 0.72);
      const b = brilho * v * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7));
      poe(this.luz, i, p[0] + s * 0.5, p[1] + s * 0.5, p[2] + s * 1.1, s * 0.55 * b);
    });
    for (const m of [this.casca, this.miolo, this.luz]) m.instanceMatrix.needsUpdate = true;
  }
}

/** Bolhas de fervura subindo na face do corte (área: x0..x1, y0..y1, z). */
export class Bolhas {
  constructor(pai, n = 22) {
    this.n = n;
    this.m = instanciado(BOLA, matDin('#e9f6ff', { rugosidade: 0.1, opacidade: 0.75, depthWrite: false }), n);
    this.m.renderOrder = 6;
    pai.add(this.m);
  }
  set(t, k, area) {
    const [x0, x1, y0, y1, z] = area;
    for (let i = 0; i < this.n; i++) {
      if (k < 0.01) { this.m.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (0.7 + 0.3 * Math.abs(ruido(i, 2))) + i / this.n);
      const x = lerp(x0, x1, (ruido(i, 1) + 1) / 2) + 0.002 * Math.sin(t * 5 + i);
      poe(this.m, i, x, lerp(y0, y1, f), z, 0.0028 * k * (0.6 + 0.6 * f) * Math.min(1, f * 6));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** Toxina: nuvenzinha roxa que brilha (sem rosto: não é personagem). set(pos, esc, t, k) */
export class Toxina {
  constructor(cena, n = 9) {
    this.g = grupo();
    this.mt = matDin('#a35cff', { rugosidade: 0.9, opacidade: 0.82, emissivo: '#7a2cff', brilho: 0.75, depthWrite: false });
    this.bolas = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const b = malha(BOLA, this.mt, [Math.cos(a) * 0.55 * (i % 2 ? 1 : 0.6), Math.sin(a) * 0.3 + (i % 3) * 0.08, Math.sin(a) * 0.2], undefined, 0.42 + 0.12 * (i % 3));
      b.castShadow = false; b.renderOrder = 8;
      this.g.add(b); this.bolas.push(b);
    }
    this.miolo = malha(BOLA, matDin('#e2c4ff', { rugosidade: 1, opacidade: 0.6, emissivo: '#c08cff', brilho: 0.9, depthWrite: false }), [0, 0.05, 0.15], undefined, 0.35);
    this.miolo.castShadow = false; this.miolo.renderOrder = 9;
    this.g.add(this.miolo);
    cena.add(this.g);
  }
  set(pos, esc, t, k = 1) {
    this.g.visible = k > 0.01 && esc > 1e-4;
    if (!this.g.visible) return;
    this.g.position.set(...pos);
    this.g.scale.setScalar(esc * (0.6 + 0.4 * clamp(k)) * (1 + 0.05 * Math.sin(t * 4)));
    this.bolas.forEach((b, i) => { b.position.y = Math.sin((i / this.bolas.length) * 6.28) * 0.3 + (i % 3) * 0.08 + 0.05 * Math.sin(t * 3 + i); });
    this.mt.opacity = 0.82 * clamp(k);
    this.mt.emissiveIntensity = 0.65 + 0.25 * Math.sin(t * 6);
  }
}

// ================================================================ termômetro de parede (faixas, sem número)
function desenhaTermo(x, w, h, k, pisca) {
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill();
  const y0 = h * 0.86, y1 = h * 0.07, alt = y0 - y1;
  const faixa = (a, b, cor) => { x.fillStyle = cor; x.fillRect(10, y0 - alt * b, w - 20, alt * (b - a)); };
  faixa(0, 0.22, '#3f8cff');
  // meio: listras amarelas e vermelhas
  for (let i = 0; i < 8; i++) faixa(0.22 + (0.48 * i) / 8, 0.22 + (0.48 * (i + 1)) / 8, i % 2 ? '#ffb020' : '#ffd23f');
  faixa(0.7, 1, '#e0261b');
  if (pisca > 0) { x.fillStyle = `rgba(255,255,255,${0.55 * pisca})`; x.fillRect(10, y0 - alt * 0.7, w - 20, alt * 0.48); x.lineWidth = 8; x.strokeStyle = `rgba(255,59,47,${pisca})`; x.strokeRect(12, y0 - alt * 0.7, w - 24, alt * 0.48); }
  // tubo e líquido
  const cx = w / 2, tw = w * 0.22;
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(cx - tw / 2 - 5, y1 - 5, tw + 10, alt + 10, tw); x.fill();
  x.lineWidth = 5; x.strokeStyle = '#1b1b1b'; x.stroke();
  const lv = y0 - alt * clamp(k);
  x.fillStyle = '#e0261b'; x.beginPath(); x.roundRect(cx - tw / 2 + 4, lv, tw - 8, y0 - lv + 10, tw / 2); x.fill();
  x.beginPath(); x.arc(cx, h * 0.915, w * 0.2, 0, Math.PI * 2); x.fillStyle = '#e0261b'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#1b1b1b'; x.stroke();
  // seta no nível
  x.fillStyle = '#1b1b1b'; x.beginPath(); x.moveTo(cx + tw / 2 + 8, lv); x.lineTo(cx + tw / 2 + 30, lv - 12); x.lineTo(cx + tw / 2 + 30, lv + 12); x.fill();
  x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.stroke();
}
export class TermometroParede {
  constructor(sobre = false) {
    this.g = grupo();
    this.g.add(malha(new THREE.BoxGeometry(0.11, 0.42, 0.016), sobre ? new THREE.MeshBasicMaterial({ color: '#c98a4b', depthTest: false, depthWrite: false, transparent: true }) : mat('#c98a4b', { rugosidade: 0.7 })));
    this.ct = canvasTex(128, 480, () => {});
    this.face = malha(new THREE.PlaneGeometry(0.094, 0.4), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false, transparent: true }), [0, 0, 0.0085]);
    this.face.castShadow = false;
    this.g.add(this.face);
    if (sobre) { this.face.material.depthTest = false; this.face.material.depthWrite = false; this.g.traverse((o) => { o.renderOrder = 13; o.castShadow = false; }); this.face.renderOrder = 14; }
    this.chave = '';
    this.set(0.5);
  }
  set(k, pisca = 0) {
    const ch = `${Math.round(clamp(k) * 120)}|${Math.round(clamp(pisca) * 8)}`;
    if (ch === this.chave) return;
    this.chave = ch;
    this.ct.redesenhar((x, w, h) => desenhaTermo(x, w, h, k, pisca));
  }
}
/** Níveis do termômetro: fogo, morno (zona do meio), geladeira. */
export const TERMO = { fogo: 0.9, morno: 0.46, frio: 0.12 };

// ================================================================ relógio de parede (sem número)
export class RelogioParede {
  constructor(r = 0.17) {
    this.r = r;
    const g = (this.g = grupo());
    g.add(malha(new THREE.CylinderGeometry(r, r, 0.03, 36), mat('#fffdf6', { rugosidade: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
    g.add(malha(new THREE.TorusGeometry(r, r * 0.12, 6, 36), mat('#ff6b4a', { rugosidade: 0.5 }), [0, 0, 0.012]));
    const PRETO = mat('#24262a', { rugosidade: 0.5 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, grande = i % 3 === 0;
      g.add(malha(new THREE.BoxGeometry(r * (grande ? 0.07 : 0.035), r * (grande ? 0.2 : 0.11), 0.006), PRETO, [Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.017], [0, 0, -a]));
    }
    const ponteiro = (larg, comp, cor, z) => {
      const p = grupo([], [0, 0, z]);
      p.add(malha(new THREE.BoxGeometry(larg, comp, 0.006), mat(cor, { rugosidade: 0.4 }), [0, comp * 0.42, 0]));
      g.add(p); return p;
    };
    this.hora = ponteiro(r * 0.1, r * 0.55, '#24262a', 0.02);
    this.min = ponteiro(r * 0.07, r * 0.82, '#24262a', 0.026);
    this.seg = ponteiro(r * 0.025, r * 0.86, '#e0261b', 0.032);
    g.add(malha(new THREE.CylinderGeometry(r * 0.08, r * 0.08, 0.012, 12), mat('#e0261b'), [0, 0, 0.036], [Math.PI / 2, 0, 0]));
  }
  /** horas (decimal, 0..24) e segundos (0..60). */
  set(horas, seg = 0) {
    this.hora.rotation.z = -((horas % 12) / 12) * Math.PI * 2;
    this.min.rotation.z = -(horas % 1) * Math.PI * 2;
    this.seg.rotation.z = -(seg / 60) * Math.PI * 2;
  }
}
/** Segundos com "tique": salta no instante t0 e assenta com um leve rebote. */
export function tique(t, t0, base = 10) {
  if (t < t0) return base;
  const u = (t - t0) / 0.18;
  return base + 1 + (u < 1 ? 0.25 * Math.sin(u * Math.PI) : 0);
}

// ================================================================ janela redonda (lua -> sol)
export class JanelaRedonda {
  constructor(r = 0.21) {
    const g = (this.g = grupo());
    this.r = r;
    this.mDia = new THREE.MeshBasicMaterial({ color: '#8fd3ff', toneMapped: false });
    this.mNoite = new THREE.MeshBasicMaterial({ color: '#1d2a5e', toneMapped: false, transparent: true });
    g.add(malha(new THREE.CircleGeometry(r, 32), this.mDia, [0, 0, 0.002]));
    const noite = malha(new THREE.CircleGeometry(r, 32), this.mNoite, [0, 0, 0.003]); noite.castShadow = false; g.add(noite);
    this.mEst = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true });
    for (const [x, y] of [[0.08, 0.1], [-0.1, 0.05], [0.12, -0.06], [-0.04, -0.12], [0.02, 0.15], [-0.13, -0.04]]) g.add(malha(new THREE.CircleGeometry(0.008, 5), this.mEst, [x * r / 0.21, y * r / 0.21, 0.004]));
    this.lua = grupo([malha(new THREE.CircleGeometry(r * 0.3, 20), new THREE.MeshBasicMaterial({ color: '#fff3b8', toneMapped: false, transparent: true }), [0, 0, 0])]);
    this.luaS = malha(new THREE.CircleGeometry(r * 0.27, 20), this.mNoite, [r * 0.12, r * 0.09, 0.001]);
    this.lua.add(this.luaS);
    this.sol = grupo([malha(new THREE.CircleGeometry(r * 0.3, 20), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false, transparent: true }), [0, 0, 0])]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; this.sol.add(malha(new THREE.PlaneGeometry(r * 0.08, r * 0.16), this.sol.children[0].material, [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0], [0, 0, a - Math.PI / 2])); }
    // os astros ficam presos dentro do círculo (máscara pelo stencil seria demais: eles andam só no miolo)
    this.lua.position.z = 0.005; this.sol.position.z = 0.005;
    g.add(this.lua, this.sol);
    const MOLD = mat('#ffffff', { rugosidade: 0.5 });
    g.add(malha(new THREE.TorusGeometry(r + 0.015, 0.03, 8, 36), MOLD, [0, 0, 0.012]));
    g.add(malha(new THREE.BoxGeometry(r * 2, 0.02, 0.02), MOLD, [0, 0, 0.012]));
    g.add(malha(new THREE.BoxGeometry(0.02, r * 2, 0.02), MOLD, [0, 0, 0.012]));
    this.set(0, 0);
  }
  /** n: 1 noite, 0 dia; f: posição do astro (0..1, passa da esquerda para a direita). */
  set(n, f = 0.5) {
    n = clamp(n);
    this.mNoite.opacity = n; this.mEst.opacity = n;
    this.lua.children[0].material.opacity = n;
    this.lua.visible = n > 0.02; this.sol.visible = n < 0.98;
    this.sol.children[0].material.opacity = 1 - n;
    const a = Math.PI * (0.85 - 0.7 * clamp(f));
    const p = [Math.cos(a) * this.r * 0.42, -this.r * 0.25 + Math.sin(a) * this.r * 0.5];
    this.lua.position.set(p[0], p[1], 0.005);
    this.sol.position.set(p[0], p[1], 0.0055);
  }
}

// ================================================================ geladeira com porta (dobradiça à esquerda)
export class Geladeira {
  constructor(L = 0.8, A = 1.85, P = 0.68) {
    const g = (this.g = grupo());
    this.L = L; this.A = A; this.P = P;
    const COR = mat('#a7dcef', { rugosidade: 0.35 });
    const DENTRO = mat('#f4fbff', { rugosidade: 0.5, emissivo: '#fffbe8', brilho: 0.35 });
    const e = 0.03;
    g.add(malha(new THREE.BoxGeometry(L, A, e), COR, [0, A / 2, -P / 2 + e / 2]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(e, A, P), COR, [s * (L / 2 - e / 2), A / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, e, P), COR, [0, A - e / 2, 0]), malha(new THREE.BoxGeometry(L, 0.08, P), COR, [0, 0.04, 0]));
    g.add(malha(new THREE.BoxGeometry(L - 2 * e, A - 0.11, 0.004), DENTRO, [0, A / 2 + 0.02, -P / 2 + e + 0.002]));
    for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.004, A - 0.11, P - e), DENTRO, [s * (L / 2 - e - 0.002), A / 2 + 0.02, e / 2]));
    this.prateleiras = [0.5, 0.95, 1.55].map((y) => {
      g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.012, P - 0.06), mat('#eaf8ff', { rugosidade: 0.2, emissivo: '#dff3ff', brilho: 0.45 }), [0, y, -0.01]));
      g.add(malha(new THREE.BoxGeometry(L - 2 * e, 0.03, 0.012), mat('#7fc4e6', { rugosidade: 0.3 }), [0, y, P / 2 - 0.04]));
      return y;
    });
    // coisas na geladeira (sem rótulo)
    g.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), mat('#ffffff'), [-0.22, 0.95 + 0.106, -0.12]));
    g.add(malha(new THREE.BoxGeometry(0.16, 0.1, 0.12), mat('#ffd23f', { rugosidade: 0.5 }), [0.2, 1.55 + 0.056, -0.15]));
    g.add(malha(new THREE.SphereGeometry(0.05, 10, 8), mat('#ff4b3a', { rugosidade: 0.4 }), [0.24, 0.5 + 0.055, -0.1]));
    g.add(malha(new THREE.SphereGeometry(0.045, 10, 8), mat('#3fbf5f', { rugosidade: 0.4 }), [0.12, 0.5 + 0.05, -0.16]));
    // porta (pivô na borda direita, de frente): abre para a direita
    this.porta = grupo([], [L / 2, 0, P / 2]);
    this.porta.add(malha(new THREE.BoxGeometry(L, A, 0.05), COR, [-L / 2, A / 2, 0.025]));
    this.porta.add(malha(new THREE.BoxGeometry(L - 0.06, 0.012, 0.012), mat('#6aa9c0'), [-L / 2, A * 0.72, 0.053]));
    this.porta.add(malha(new THREE.BoxGeometry(0.03, 0.36, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [-L + 0.07, A * 0.55, 0.07]));
    this.porta.add(malha(new THREE.BoxGeometry(0.03, 0.22, 0.04), mat('#ffffff', { rugosidade: 0.3 }), [-L + 0.07, A * 0.84, 0.07]));
    for (const [x, y, c] of [[-0.2, 1.5, '#ff4b3a'], [-0.3, 1.42, '#ffd23f'], [-0.24, 1.1, '#3fbf5f']]) this.porta.add(malha(new THREE.BoxGeometry(0.07, 0.07, 0.02), mat(c), [x, y, 0.06]));
    g.add(this.porta);
  }
  /** abre 0..1 (0 fechada). */
  abrir(k) { this.porta.rotation.y = 2.2 * clamp(k); }
  /** puxador da porta no mundo (porta girada). */
  puxador() { this.porta.updateMatrixWorld(true); return this.porta.localToWorld(new THREE.Vector3(-this.L + 0.07, this.A * 0.55, 0.1)).toArray(); }
}

// ================================================================ micro-ondas (porta à esquerda, prato que gira)
export class MicroOndas {
  constructor() {
    const L = (this.L = 0.5), A = (this.A = 0.3), P = (this.P = 0.38);
    const g = (this.g = grupo());
    const CASCA = mat('#f2f4f6', { rugosidade: 0.4 });
    const e = 0.02;
    g.add(malha(new THREE.BoxGeometry(L, e, P), CASCA, [0, e / 2, 0]), malha(new THREE.BoxGeometry(L, e, P), CASCA, [0, A - e / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(e, A, P), CASCA, [-L / 2 + e / 2, A / 2, 0]), malha(new THREE.BoxGeometry(e, A, P), CASCA, [L / 2 - e / 2, A / 2, 0]));
    g.add(malha(new THREE.BoxGeometry(L, A, e), CASCA, [0, A / 2, -P / 2 + e / 2]));
    // painel (direita), com botões redondos e visor sem número
    g.add(malha(new THREE.BoxGeometry(0.12, A - 0.02, 0.02), mat('#2c333c', { rugosidade: 0.3 }), [L / 2 - 0.07, A / 2, P / 2 - 0.005]));
    this.mVisor = matDin('#1f3d2a', { rugosidade: 0.3, emissivo: '#3fe07a', brilho: 0 });
    g.add(malha(new THREE.BoxGeometry(0.08, 0.035, 0.008), this.mVisor, [L / 2 - 0.07, A - 0.06, P / 2 + 0.008]));
    for (const y of [0.15, 0.08]) g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.015, 12), mat('#c9d0d8', { metal: 0.5 }), [L / 2 - 0.07, y, P / 2 + 0.01], [Math.PI / 2, 0, 0]));
    // interior e luz
    this.mDentro = matDin('#e8e2c8', { rugosidade: 0.6, emissivo: '#ffcf6a', brilho: 0 });
    g.add(malha(new THREE.BoxGeometry(L - 0.17, A - 0.05, 0.004), this.mDentro, [-0.06, A / 2, -P / 2 + e + 0.003]));
    // prato giratório
    this.prato = grupo([malha(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 28), matDin('#dff3ff', { rugosidade: 0.05, opacidade: 0.55 }))], [-0.06, e + 0.012, 0]);
    g.add(this.prato);
    // porta (pivô à esquerda)
    this.porta = grupo([], [-L / 2, 0, P / 2]);
    this.porta.add(malha(new THREE.BoxGeometry(L - 0.13, A - 0.01, 0.025), mat('#e4e8ec', { rugosidade: 0.4 }), [(L - 0.13) / 2, A / 2, 0.012]));
    this.mVidro = matDin('#1d2328', { rugosidade: 0.1, opacidade: 0.72, emissivo: '#ffcf6a', brilho: 0, depthWrite: false });
    const vidro = malha(new THREE.PlaneGeometry(L - 0.2, A - 0.08), this.mVidro, [(L - 0.13) / 2 - 0.01, A / 2, 0.026]);
    vidro.renderOrder = 7; vidro.castShadow = false;
    this.porta.add(vidro);
    this.porta.add(malha(new THREE.BoxGeometry(0.02, A - 0.1, 0.03), mat('#9aa3ad', { metal: 0.4 }), [L - 0.155, A / 2, 0.04]));
    g.add(this.porta);
  }
  /** abre 0..1; liga 0..1 (luz e visor); giro em radianos. */
  set(abre, liga, giro) {
    this.porta.rotation.y = -1.6 * clamp(abre);
    this.mDentro.emissiveIntensity = 0.9 * liga;
    this.mVidro.emissiveIntensity = 0.35 * liga;
    this.mVisor.emissiveIntensity = 0.9 * liga;
    this.prato.rotation.y = giro;
  }
  /** centro do prato no mundo */
  centroPrato() { this.prato.updateMatrixWorld(true); return this.prato.getWorldPosition(new THREE.Vector3()).toArray(); }
}

// ================================================================ mesa, cadeira, prato, copo, sofá
export function mesa(L = 1.15, P = 0.72, A = 0.78) {
  const g = grupo();
  const MAD = mat('#b8743e', { rugosidade: 0.7 });
  g.add(malha(new THREE.BoxGeometry(L, 0.05, P), MAD, [0, A - 0.025, 0]));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(new THREE.BoxGeometry(0.06, A - 0.05, 0.06), MAD, [sx * (L / 2 - 0.06), (A - 0.05) / 2, sz * (P / 2 - 0.06)]));
  // toalha xadrez que cai pela frente (esconde as pernas de quem senta)
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(232,64,47,0.55)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 3);
  const T = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
  const toalha = [malha(new THREE.BoxGeometry(L + 0.04, 0.006, P + 0.04), T, [0, A + 0.003, 0]), malha(new THREE.BoxGeometry(L + 0.04, 0.32, 0.006), T, [0, A - 0.16, P / 2 + 0.02])];
  for (const s of [-1, 1]) toalha.push(malha(new THREE.BoxGeometry(0.006, 0.32, P + 0.04), T, [s * (L / 2 + 0.02), A - 0.16, 0]));
  g.add(...toalha);
  g.userData.toalha = toalha;
  g.userData.topo = A + 0.006;
  return g;
}
export function cadeira(cor = '#e8402f') {
  const g = grupo();
  const M = mat(cor, { rugosidade: 0.6 });
  g.add(malha(new THREE.BoxGeometry(0.42, 0.05, 0.42), M, [0, 0.47, 0]));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(malha(new THREE.BoxGeometry(0.04, 0.47, 0.04), mat('#8a5a32'), [sx * 0.18, 0.235, sz * 0.18]));
  g.add(malha(new THREE.BoxGeometry(0.42, 0.5, 0.04), M, [0, 0.75, -0.2]));
  return g;
}
export function prato(r = 0.13) {
  const perfil = [[0, 0], [r * 0.6, 0], [r * 0.75, 0.006], [r, 0.022], [r - 0.006, 0.024], [r * 0.72, 0.01], [0, 0.008]];
  return grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 28), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
}
/** Copo d'água (transparente) com água; boca em y = alt. */
export class Copo {
  constructor(r = 0.042, alt = 0.12, nivel = 0.75) {
    this.r = r; this.alt = alt; this.nivel = nivel;
    const g = (this.g = grupo());
    const vidro = malha(new THREE.CylinderGeometry(r, r * 0.86, alt, 24, 1, true), matDin('#e8f7ff', { rugosidade: 0.05, opacidade: 0.28, dupla: true, depthWrite: false }), [0, alt / 2, 0]);
    vidro.renderOrder = 9; vidro.castShadow = false;
    g.add(vidro, malha(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.008, 24), matDin('#e8f7ff', { rugosidade: 0.05, opacidade: 0.4, depthWrite: false }), [0, 0.004, 0]));
    this.mAgua = matDin('#8fd3ff', { rugosidade: 0.05, opacidade: 0.42, depthWrite: false });
    const agua = malha(new THREE.CylinderGeometry(r * 0.96, r * 0.86, alt * nivel, 24), this.mAgua, [0, (alt * nivel) / 2 + 0.006, 0]);
    agua.renderOrder = 8; agua.castShadow = false;
    g.add(agua);
    this.superficie = [0, alt * nivel + 0.006, 0];
  }
}
export function sofa() {
  const g = grupo();
  const M = mat('#3f7fd9', { rugosidade: 0.85 });
  const M2 = mat('#356bc0', { rugosidade: 0.85 });
  g.add(malha(new THREE.BoxGeometry(1.5, 0.3, 0.75), M2, [0, 0.2, 0]));
  g.add(malha(new THREE.BoxGeometry(1.4, 0.14, 0.62), M, [0, 0.42, 0.04]));
  g.add(malha(new THREE.BoxGeometry(1.5, 0.5, 0.18), M, [0, 0.6, -0.3]));
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.16, 0.42, 0.75), M2, [s * 0.75, 0.42, 0]));
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.4, 0.3, 0.12), mat('#ffd23f', { rugosidade: 0.9 }), [s * 0.45, 0.62, -0.18], [-0.2, 0, s * 0.1]));
  g.userData.assento = 0.49;
  return g;
}
export function manta() {
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ff8a5c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff1e0'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 32 + 10, w, 10); });
  const geo = new THREE.BoxGeometry(0.62, 0.035, 0.7, 6, 1, 6);
  // dobra por cima das pernas e cai na frente
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.15) { p.setY(i, p.getY(i) - (z - 0.15) * 1.2); p.setZ(i, 0.15 + (z - 0.15) * 0.35); } }
  geo.computeVertexNormals();
  return malha(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }));
}

// ================================================================ pote raso (com tampa) e camada de arroz
export class PoteRaso {
  constructor() {
    const L = (this.L = 0.3), P = (this.P = 0.21), A = (this.A = 0.045);
    const g = (this.g = grupo());
    const M = matDin('#9fd0ff', { rugosidade: 0.25, opacidade: 0.92 });
    const e = 0.005;
    g.add(malha(new THREE.BoxGeometry(L, e, P), M, [0, e / 2, 0]));
    for (const s of [-1, 1]) { g.add(malha(new THREE.BoxGeometry(L, A, e), M, [0, A / 2, s * (P / 2 - e / 2)])); g.add(malha(new THREE.BoxGeometry(e, A, P), M, [s * (L / 2 - e / 2), A / 2, 0])); }
    // arroz: monte que espalha em camada fina
    this.arroz = malha(new THREE.BoxGeometry(1, 1, 1, 4, 1, 4), matArroz(6), [0, e, 0]);
    g.add(this.arroz);
    this.nG = 60;
    this.graos = instanciado(GEO_GRAO_ARROZ, mat('#fffdf6', { rugosidade: 0.6 }), this.nG);
    g.add(this.graos);
    const r = rng(12);
    this.gp = Array.from({ length: this.nG }, () => [r() * 2 - 1, r() * 2 - 1, r() * 6]);
    // tampa azul
    this.tampa = grupo([malha(new THREE.BoxGeometry(L + 0.012, 0.012, P + 0.012), mat('#3f8cff', { rugosidade: 0.4 }), [0, 0.006, 0])], [0, A, 0]);
    g.add(this.tampa);
  }
  /** espalha 0 (monte no meio) .. 1 (camada fina no pote todo); arroz 0..1 (some). */
  set(espalha, vis = 1) {
    const k = clamp(espalha);
    const lx = lerp(0.12, this.L - 0.02, k), lz = lerp(0.1, this.P - 0.02, k), h = lerp(0.05, 0.018, k);
    this.arroz.visible = vis > 0.01;
    this.arroz.scale.set(lx, h, lz); this.arroz.position.y = 0.005 + h / 2;
    this.gp.forEach(([u, v, a], i) => poe(this.graos, i, u * lx * 0.45, 0.005 + h + 0.0008, v * lz * 0.45, vis > 0.01 ? 1 : 0, 1, 1, qEuler(Math.PI / 2, 0, a, 'XYZ', Q1)));
    this.graos.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ frigideira de arroz frito (vista de cima)
export class FrigideiraArroz {
  constructor() {
    const R = (this.R = 0.15);
    const g = (this.g = grupo());
    const perfil = [[0, 0], [R - 0.02, 0], [R, 0.05], [R - 0.008, 0.052], [R - 0.024, 0.009], [0, 0.009]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 30), mat('#2b2e33', { rugosidade: 0.45, metal: 0.2, dupla: true })));
    g.add(malha(new THREE.CircleGeometry(R - 0.024, 30).rotateX(-Math.PI / 2), mat('#3d4148', { rugosidade: 0.5 }), [0, 0.0095, 0]));
    g.add(malha(new THREE.BoxGeometry(0.24, 0.026, 0.035), mat('#1d1e22', { rugosidade: 0.6 }), [-(R + 0.11), 0.045, 0], [0, 0, 0.15]));
    this.cabo = [-(R + 0.2), 0.06, 0];
    this.n = 150;
    this.graos = instanciado(GEO_GRAO_ARROZ, mat('#f6e6b8', { rugosidade: 0.5 }), this.n);
    this.nP = 26;
    this.pedacos = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 0.5 }), this.nP);
    const cores = ['#ff8a2a', '#ffd23f', '#ff8a2a', '#f4c430'];
    for (let i = 0; i < this.nP; i++) this.pedacos.setColorAt(i, C1.set(cores[i % cores.length]));
    g.add(this.graos, this.pedacos);
    const r = rng(21);
    this.p = Array.from({ length: this.n + this.nP }, () => ({ a: r() * 6.28, d: Math.sqrt(r()) * (R - 0.035), rot: [r() * 6, r() * 6, r() * 6], v: 0.4 + r() * 0.6 }));
  }
  /** salto: 0..1 (fase do salteado: os grãos sobem e caem); esc dos grãos. */
  set(t, salto) {
    for (let i = 0; i < this.n + this.nP; i++) {
      const p = this.p[i];
      const sobe = salto > 0 ? Math.max(0, Math.sin(Math.PI * clamp(salto * (0.8 + 0.4 * p.v)))) : 0;
      const a = p.a + sobe * 0.6;
      const x = Math.cos(a) * p.d * (1 - 0.15 * sobe), z = Math.sin(a) * p.d * (1 - 0.15 * sobe);
      const y = 0.013 + 0.004 * ((i * 7) % 3) + sobe * 0.12 * p.v;
      const q = qEuler(p.rot[0] + sobe * 4, p.rot[1], p.rot[2] + sobe * 3, 'XYZ', Q1);
      if (i < this.n) poe(this.graos, i, x, y, z, 1.25, 1.25, 1.25, q);
      else poe(this.pedacos, i - this.n, x, y + 0.002, z, 0.009, 0.009, 0.009, q);
    }
    this.graos.instanceMatrix.needsUpdate = true; this.pedacos.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ placa em pílula (vermelha ou amarela)
export function pilula(texto, o = {}) {
  const fundo = o.fundo ?? '#ffd23f', cor = o.cor ?? '#1b1b1b';
  const larg = o.larg ?? 0.62, alt = o.alt ?? 0.15;
  const W = 768, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 20, w - 24, h - 26, (h - 26) / 2); x.fill();
    x.fillStyle = fundo; x.beginPath(); x.roundRect(8, 8, w - 24, h - 26, (h - 26) / 2); x.fill();
    x.lineWidth = 12; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, texto, w / 2 - 8, (h - 18) / 2 + h * 0.03, h * 0.5, cor, null, 900, w * 0.8);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}

// ================================================================ fachada da casa (fecho)
/**
 * Parede da frente (z = zf) com a janela aberta em (jx, jy) de jl x ja, telhado de duas águas, porta,
 * grama, cerca, árvore e poste. Fica escondida fora do fecho.
 */
export function fachada({ zf = 3.1, jx = 0.9, jy = 1.5, jl = 1.1, ja = 1.05, L = 6.8, A = 3.2 } = {}) {
  const g = grupo();
  const PAREDE = mat('#ffe3a6', { rugosidade: 0.9 });
  const e = 0.1;
  const x0 = -L / 2, x1 = L / 2, jx0 = jx - jl / 2, jx1 = jx + jl / 2, jy0 = jy - ja / 2, jy1 = jy + ja / 2;
  const caixa = (a, b, c, d) => g.add(malha(new THREE.BoxGeometry(b - a, d - c, e), PAREDE, [(a + b) / 2, (c + d) / 2, zf + e / 2]));
  caixa(x0, jx0, 0, A); caixa(jx1, x1, 0, A); caixa(jx0, jx1, 0, jy0); caixa(jx0, jx1, jy1, A);
  // moldura e peitoril da janela, floreira
  const MOLD = mat('#ffffff', { rugosidade: 0.5 });
  g.add(malha(new THREE.BoxGeometry(jl + 0.12, 0.06, 0.08), MOLD, [jx, jy1 + 0.03, zf + 0.12]));
  g.add(malha(new THREE.BoxGeometry(jl + 0.2, 0.06, 0.2), MOLD, [jx, jy0 - 0.03, zf + 0.16]));
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.06, ja + 0.06, 0.08), MOLD, [jx + s * (jl / 2 + 0.03), jy, zf + 0.12]));
  g.add(malha(new THREE.BoxGeometry(jl, 0.16, 0.16), mat('#c8553d'), [jx, jy0 - 0.14, zf + 0.2]));
  for (let i = 0; i < 9; i++) g.add(malha(BOLA, mat(i % 3 ? '#ff6b8a' : '#ffd23f'), [jx - jl / 2 + 0.08 + i * (jl - 0.16) / 8, jy0 - 0.04 + 0.03 * Math.sin(i * 2), zf + 0.22], undefined, 0.05));
  // porta
  g.add(malha(new THREE.BoxGeometry(0.85, 2.0, 0.06), mat('#c8553d', { rugosidade: 0.6 }), [-1.7, 1.0, zf + e + 0.03]));
  g.add(malha(BOLA, mat('#ffd23f', { metal: 0.4 }), [-1.4, 1.0, zf + e + 0.08], undefined, 0.035));
  g.add(malha(new THREE.BoxGeometry(1.05, 0.08, 0.5), mat('#bfbfbf'), [-1.7, 0.04, zf + 0.35]));
  // frontão (triângulo) e telhado de duas águas
  const H2 = 1.5;
  const tri = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(0, H2)]);
  g.add(malha(new THREE.ExtrudeGeometry(tri, { depth: e, bevelEnabled: false }), PAREDE, [0, A, zf]));
  const TELHA = mat('#c8553d', { rugosidade: 0.7 });
  const ang = Math.atan2(H2, L / 2), comp = Math.hypot(H2, L / 2) + 0.35;
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(comp, 0.12, 4.6), TELHA, [s * (L / 4 + 0.1), A + H2 / 2 + 0.06, 1.0], [0, 0, -s * ang]));
  g.add(malha(new THREE.BoxGeometry(L + 0.3, 0.1, 0.12), mat('#ffffff'), [0, A + 0.02, zf + 0.12]));
  // terreno
  const grama = malha(new THREE.PlaneGeometry(40, 30), mat('#7cc46b', { rugosidade: 1 }), [0, -0.004, zf + 14], [-Math.PI / 2, 0, 0]);
  grama.castShadow = false;
  g.add(grama);
  g.add(malha(new THREE.BoxGeometry(1.0, 0.02, 6), mat('#d9c7a3', { rugosidade: 1 }), [-1.7, 0.005, zf + 3.2]));
  // cerca baixa
  for (let i = -12; i <= 12; i++) { if (Math.abs(i * 0.36 + 1.7) < 0.55) continue; g.add(malha(new THREE.BoxGeometry(0.08, 0.6, 0.04), MOLD, [i * 0.36, 0.3, zf + 4.2])); }
  g.add(malha(new THREE.BoxGeometry(9, 0.06, 0.04), MOLD, [0, 0.45, zf + 4.2]));
  // árvore e arbustos
  g.add(malha(new THREE.CylinderGeometry(0.1, 0.14, 1.6, 7), mat('#8a5a32'), [2.9, 0.8, zf + 2.2]));
  g.add(malha(tremer(new THREE.IcosahedronGeometry(0.9, 1), 0.12, 5), mat('#4caf50', { rugosidade: 0.9 }), [2.9, 2.1, zf + 2.2]));
  for (const [x, s] of [[-0.2, 0.22], [1.4, 0.22], [-2.8, 0.38]]) g.add(malha(tremer(new THREE.IcosahedronGeometry(s, 1), 0.08, 9), mat('#5cbf5c', { rugosidade: 0.9 }), [x, s * 0.7, zf + 0.45]));
  // poste com luz quente
  g.add(malha(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8), mat('#2b2e33'), [-3.0, 1.2, zf + 3.6]));
  g.add(malha(new THREE.SphereGeometry(0.16, 12, 8), mat('#fff3b8', { emissivo: '#ffd27a', brilho: 1 }), [-3.0, 2.5, zf + 3.6]));
  // luz da janela (para fora, ao entardecer)
  const brilho = malha(new THREE.PlaneGeometry(jl, ja), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.0, toneMapped: false, depthWrite: false }), [jx, jy, zf + e + 0.002]);
  brilho.castShadow = false;
  g.add(brilho);
  g.userData.brilho = brilho;
  return g;
}
