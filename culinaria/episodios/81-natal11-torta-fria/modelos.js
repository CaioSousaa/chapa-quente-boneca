// Modelos do Ep. 02 (feijão caseiro). Partes copiadas do Ep. 01 (cozinha, fogão, cabeça da
// cozinheira, cronômetro, sinais) e adaptadas; o resto é novo: feijão carioca instanciado,
// panela de pressão em corte (válvula, canal, linha de metade), tigela de molho, escorredor,
// frigideira do refogado, concha, balança, lixeira e a cozinheira com braço de dois segmentos
// (ombro, cotovelo e mão: o braço nunca estica) e pernas que andam.
import { THREE, mat, malha, grupo, rng, tremer, deformar, haste, tubo } from 'lowpoly';
import { clamp, lerp, suave, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, frac, ZERO } from './efeitos.js';

const DOWN = new THREE.Vector3(0, -1, 0);
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();
const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();

const BOLA1 = new THREE.IcosahedronGeometry(1, 1);
const CUBO = new THREE.BoxGeometry(1, 1, 1);

const misturaCor = (mtl, a, b, x) => { mtl.color.copy(C1.set(a)).lerp(C2.set(b), clamp(x)); };

// ================================================================ feijão carioca
/** Feijão: comprimento 2 no eixo x, altura ~1,2 em y, espessura ~1 em z (escale pela metade do comprimento). */
export const FEIJAO_GEO = (() => {
  const g = new THREE.SphereGeometry(1, 10, 7);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x, y * 0.6 + 0.16 * x * x - 0.08, z * 0.5);
  }
  g.computeVertexNormals();
  return g;
})();
let TEX_FEIJAO = null;
function texFeijao() {
  if (TEX_FEIJAO) return TEX_FEIJAO;
  const { tex } = canvasTex(128, 64, (x, w, h) => {
    x.fillStyle = '#efd9b0';
    x.fillRect(0, 0, w, h);
    const r = rng(17);
    x.strokeStyle = '#9b6a44';
    x.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      x.lineWidth = 2.5 + r() * 3.5;
      x.beginPath();
      let px = r() * w, py = r() * h;
      x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 12; py += 5 + r() * 9; x.lineTo(px, py); }
      x.stroke();
    }
    x.fillStyle = '#b5845c';
    for (let i = 0; i < 50; i++) { x.beginPath(); x.arc(r() * w, r() * h, 1.2 + r() * 2, 0, 6.29); x.fill(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  TEX_FEIJAO = tex;
  return tex;
}
export function matFeijao(cor = '#ffffff', o = {}) {
  return new THREE.MeshStandardMaterial({ map: texFeijao(), color: cor, flatShading: true, roughness: o.rugosidade ?? 0.5, metalness: 0 });
}

// ================================================================ geometria em corte (do Ep. 01)
/** Torno só na metade de trás (z <= 0): a frente fica aberta para a câmera. */
export function meiaVolta(perfil, segs) {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs, Math.PI / 2, Math.PI);
}
/** Faces do corte (plano z = 0) para um contorno fechado [[r,y],...]: lado +x e lado -x. */
export function faceCorte(contorno) {
  const forma = new THREE.Shape(contorno.map(([r, y]) => new THREE.Vector2(r, y)));
  const g1 = new THREE.ShapeGeometry(forma);
  return [g1, g1.clone().scale(-1, 1, 1)];
}
function semRepetidos(pts) {
  const out = [];
  for (const p of pts) { const u = out[out.length - 1]; if (!u || u[0] !== p[0] || u[1] !== p[1]) out.push(p); }
  return out;
}
/** Camada de conteúdo (meio cilindro de altura 1 + face do corte). Escale em y. */
function camada(r, mTopo, mCorte, segs = 18) {
  const cil = new THREE.CylinderGeometry(r, r, 1, segs, 1, false, Math.PI / 2, Math.PI).translate(0, 0.5, 0);
  const face = new THREE.PlaneGeometry(2 * r, 1).translate(0, 0.5, 0.0004);
  const a = malha(cil, mTopo), b = malha(face, mCorte);
  a.castShadow = b.castShadow = false;
  const g = grupo([a, b]);
  g.visible = false;
  return g;
}
function poeCamada(c, base, h) {
  c.visible = h > 0.0012;
  c.position.y = base;
  c.scale.y = Math.max(h, 0.0012);
}

// ================================================================ conteúdo: feijão + líquido (em corte)
export const VAZIO = {
  feijao: 0, liquido: 0, inchado: 0, cozido: 0, turvo: 0, caldo: 0, grosso: 0, cinza: 0,
  ferve: 0, vapor: 0, agita: 0, susp: 0, duros: 0, boia: 0, espuma: 0, espumaAlt: 0, louro: 0,
};

/**
 * Camada de feijão (base opaca + feijões na face do corte e no topo) e líquido por cima
 * (água, água turva do molho, caldo ralo ou grosso). `feijao` e `liquido` são alturas a partir do fundo.
 */
export class ConteudoFeijao {
  constructor(pai, o) {
    Object.assign(this, { rIn: o.rIn, fundo: o.fundo, H: o.H });
    const segs = o.segs ?? 20;
    this.L = o.L ?? 0.017; // meio comprimento do feijão seco
    const rC = o.rIn - 0.0012;
    this.mLiq = matDin('#2aa6ee', { rugosidade: 0.2, opacidade: 0.8, depthWrite: false });
    this.mLiqC = matDin('#58c3f6', { rugosidade: 0.35, opacidade: 0.82, depthWrite: false });
    this.cLiq = camada(rC, this.mLiq, this.mLiqC, segs);
    this.cLiq.renderOrder = 1;
    this.cLiq.children.forEach((m) => { m.renderOrder = 1; });
    this.mBase = matDin('#d2b48c', { rugosidade: 0.85 });
    this.mBaseC = matDin('#c7a77c', { rugosidade: 0.85 });
    this.cBase = camada(rC, this.mBase, this.mBaseC, segs);
    pai.add(this.cLiq, this.cBase);

    const nF = o.nFace ?? 70, nT = o.nTopo ?? 110, nS = o.nSusp ?? 20;
    Object.assign(this, { nF, nT, nS });
    this.mF = matFeijao();
    this.inst = instanciado(FEIJAO_GEO, this.mF, nF + nT + nS);
    this.inst.receiveShadow = true;
    const r = rng(o.seed ?? 5);
    this.pb = [];
    const cor = new THREE.Color();
    for (let i = 0; i < nF + nT + nS; i++) {
      this.pb.push({ u: r() * 2 - 1, v: r(), dz: 0.004 + r() * 0.007, rz: r() * Math.PI * 2, a: Math.PI + r() * Math.PI, d: Math.sqrt(r()), ry: r() * 6.28, ph: r() * 6.28, s: 0.85 + r() * 0.3, w: r() });
      cor.setHSL(0.08, 0.2 + r() * 0.25, 0.86 + r() * 0.14);
      this.inst.setColorAt(i, cor);
    }
    pai.add(this.inst);
    // feijões duros (no topo da camada) e boiando (na superfície do líquido): escuros e menores
    this.nD = o.nDuros ?? 9;
    this.duros = instanciado(FEIJAO_GEO, matFeijao('#6b4a33'), this.nD);
    this.boias = instanciado(FEIJAO_GEO, matFeijao('#6b4a33'), this.nD);
    pai.add(this.duros, this.boias);
    // folha de louro boiando
    this.louro = folhaLouro(0.05);
    this.louro.visible = false;
    pai.add(this.louro);
    // bolhas, vapor e espuma
    this.nB = o.nBolhas ?? 26;
    this.bolhas = instanciado(BOLA1, mat('#eaf8ff', { rugosidade: 0.15 }), this.nB);
    this.nV = o.nVapor ?? 18;
    this.vapor = instanciado(BOLA1, matDin('#ffffff', { rugosidade: 1, opacidade: 0.78, depthWrite: false }), this.nV);
    this.vapor.renderOrder = 3;
    this.nE = o.nEspuma ?? 26;
    this.mEsp = matDin('#fbf1e2', { rugosidade: 0.6 });
    this.espuma = instanciado(BOLA1, this.mEsp, this.nE);
    pai.add(this.bolhas, this.vapor, this.espuma);
    this.topo = this.fundo;
    this.topoFeijao = this.fundo;
  }

  aplicar(e, t) {
    const { rIn, fundo } = this;
    const hB = e.feijao;
    const baseTop = fundo + hB;
    const liqTop = fundo + Math.max(e.liquido, 0);
    poeCamada(this.cBase, fundo + 0.0006, hB);
    const hL = Math.max(0, liqTop - baseTop);
    poeCamada(this.cLiq, baseTop, hL);
    this.topo = Math.max(baseTop, liqTop);
    this.topoFeijao = baseTop;

    // cores do líquido: água -> turva -> caldo ralo -> caldo grosso -> sem graça (cinza)
    const lc = C1.set('#2aa6ee'), lf = C2.set('#58c3f6');
    const tmp = new THREE.Color();
    lc.lerp(tmp.set('#c99a86'), e.turvo); lf.lerp(tmp.set('#d8ad9a'), e.turvo);
    lc.lerp(tmp.set('#b5824f'), e.caldo); lf.lerp(tmp.set('#c4935f'), e.caldo);
    lc.lerp(tmp.set('#6a3a20'), e.grosso); lf.lerp(tmp.set('#7b4527'), e.grosso);
    lc.lerp(tmp.set('#b9b2a6'), e.cinza * 0.75); lf.lerp(tmp.set('#c6c0b5'), e.cinza * 0.75);
    this.mLiq.color.copy(lc); this.mLiqC.color.copy(lf);
    this.mLiq.opacity = lerp(lerp(0.8, 0.86, Math.max(e.turvo, e.caldo)), 0.97, e.grosso);
    this.mLiqC.opacity = lerp(lerp(0.82, 0.9, Math.max(e.turvo, e.caldo)), 0.99, e.grosso);
    this.mLiq.roughness = lerp(0.2, 0.3, e.grosso);
    // feijão: seco (bege riscado) -> de molho (mais claro) -> cozido (marrom) -> cinza
    const cf = this.mF.color.set('#ffffff');
    cf.lerp(tmp.set('#fff2ea'), e.inchado * 0.7);
    cf.lerp(tmp.set('#a8704c'), e.cozido);
    cf.lerp(tmp.set('#a49f97'), e.cinza * 0.65);
    misturaCor(this.mBase, '#d2b48c', '#6f4229', e.cozido);
    misturaCor(this.mBaseC, '#c7a77c', '#7d4b2e', e.cozido);
    if (e.cinza > 0) { this.mBase.color.lerp(tmp.set('#9c958b'), e.cinza * 0.6); this.mBaseC.color.lerp(tmp.set('#a69f95'), e.cinza * 0.6); }

    // feijões
    const k = this.L * lerp(1, 1.27, e.inchado) * lerp(1, 1.06, e.cozido);
    const m = this.inst;
    const nF = this.nF, nT = this.nT;
    for (let i = 0; i < this.pb.length; i++) {
      const p = this.pb[i];
      let x, y, z, q, s = k * p.s;
      if (i < nF) {
        if (hB < 0.008) { m.setMatrixAt(i, ZERO); continue; }
        x = p.u * (rIn - k * 1.1);
        y = fundo + k * 0.55 + p.v * Math.max(0, hB - k * 1.1);
        z = p.dz;
        let rz = p.rz;
        if (e.agita > 0) { x += 0.004 * Math.sin(t * 23 + p.ph) * e.agita; y += 0.004 * Math.abs(Math.sin(t * 19 + p.ph * 2)) * e.agita; rz += 0.2 * Math.sin(t * 9 + p.ph) * e.agita; }
        q = qEuler(0, 0, rz, 'XYZ', Q1);
      } else if (i < nF + nT) {
        if (hB < 0.008) { m.setMatrixAt(i, ZERO); continue; }
        const rr = p.d * (rIn - k * 1.1);
        x = Math.cos(p.a) * rr;
        z = Math.sin(p.a) * rr;
        y = baseTop + k * 0.2;
        if (e.agita > 0) y += 0.006 * Math.abs(Math.sin(t * 17 + p.ph)) * e.agita;
        q = qEuler(Math.PI / 2 + (p.w - 0.5) * 0.5, p.ry, 0, 'YXZ', Q1);
      } else {
        // suspensos no líquido (fervura forte)
        if (e.susp <= 0.01 || hL < 0.025) { m.setMatrixAt(i, ZERO); continue; }
        const f = frac(t * (0.35 + 0.35 * p.w) + p.v);
        x = p.u * (rIn - k * 1.2) + 0.02 * Math.sin(t * 2.2 + p.ph);
        y = baseTop + k + f * Math.max(0, hL - 2 * k);
        z = p.dz;
        q = qEuler(t * 2 + p.ph, 0, t * 3 + p.rz, 'XYZ', Q1);
        s *= e.susp * Math.sin(Math.PI * f) ** 0.3;
      }
      poe(m, i, x, y, z, s, s, s, q);
    }
    m.instanceMatrix.needsUpdate = true;

    // duros: pulam no topo da camada; boias: na superfície do líquido
    for (let i = 0; i < this.nD; i++) {
      const a = Math.PI + (0.12 + 0.76 * (i / Math.max(1, this.nD - 1))) * Math.PI;
      const d = (0.35 + 0.5 * Math.abs(ruido(i, 61))) * (rIn - 0.03);
      const sD = k * 0.82 * e.duros;
      if (sD > 1e-4 && hB > 0.008) {
        const pulo = 0.012 * Math.abs(Math.sin(t * 7 + i * 1.7));
        const naFace = i % 2 === 0;
        poe(this.duros, i, naFace ? ruido(i, 62) * (rIn - 0.04) : Math.cos(a) * d, baseTop + k * 0.3 + pulo, naFace ? 0.012 : Math.sin(a) * d * 0.6, sD, sD, sD, qEuler(Math.PI / 2, i * 1.3 + t * 0.5, 0, 'YXZ', Q1));
      } else this.duros.setMatrixAt(i, ZERO);
      const sB = k * 0.85 * e.boia;
      if (sB > 1e-4 && hL > 0.01) {
        const naFace = i % 3 === 0;
        poe(this.boias, i, naFace ? ruido(i, 63) * (rIn - 0.04) : Math.cos(a) * d * 0.9, liqTop + 0.003 + 0.004 * Math.sin(t * 2.5 + i), naFace ? 0.01 : Math.sin(a) * d * 0.7, sB, sB, sB, qEuler(Math.PI / 2, i * 2.1 + 0.3 * Math.sin(t + i), 0, 'YXZ', Q1));
      } else this.boias.setMatrixAt(i, ZERO);
    }
    this.duros.instanceMatrix.needsUpdate = true;
    this.boias.instanceMatrix.needsUpdate = true;

    // louro boiando
    this.louro.visible = e.louro > 0.01 && hL > 0.01;
    if (this.louro.visible) {
      this.louro.position.set(rIn * 0.25 + 0.01 * Math.sin(t * 1.3), liqTop + 0.004, -rIn * 0.35);
      this.louro.rotation.set(-Math.PI / 2, 0, 0.6 + 0.15 * Math.sin(t * 0.9));
      this.louro.scale.setScalar(e.louro);
    }

    // bolhas (na face e na superfície do líquido)
    const on = e.ferve > 0.01 && hL > 0.01;
    const nFace = Math.round(this.nB * 0.6);
    for (let i = 0; i < this.nB; i++) {
      if (!on) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      if (i < nFace) {
        const f = frac(t * (0.8 + 0.5 * Math.abs(ruido(i, 3))) + i * 0.37);
        const y = baseTop + 0.006 + f * Math.max(0, hL - 0.012);
        const s = (0.005 + 0.007 * Math.abs(ruido(i, 13))) * e.ferve * Math.min(1, f / 0.15);
        poe(this.bolhas, i, ruido(i, 11) * (rIn - 0.03), y, 0.008, s);
      } else {
        const a = Math.PI + Math.abs(ruido(i, 4)) * Math.PI;
        const d = Math.sqrt(Math.abs(ruido(i, 5))) * (rIn - 0.03);
        const f = frac(t * 1.9 + i * 0.31);
        const s = 0.014 * e.ferve * Math.sin(Math.PI * f);
        poe(this.bolhas, i, Math.cos(a) * d, liqTop, Math.sin(a) * d, s, s * 0.55, s);
      }
    }
    this.bolhas.instanceMatrix.needsUpdate = true;

    // vapor saindo pela boca aberta
    for (let i = 0; i < this.nV; i++) {
      if (e.vapor <= 0.01) { this.vapor.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 0.55 + i / this.nV + ruido(i, 8) * 0.03);
      const x = ruido(i, 1) * rIn * 0.6 + Math.sin(t * 1.4 + i) * 0.025;
      const z = -Math.abs(ruido(i, 2)) * rIn * 0.6 + 0.03;
      const yy = Math.max(this.topo, (this.H ?? 0.3) * 0.6) + 0.02 + f * 0.5;
      const s = (0.026 + 0.05 * f) * e.vapor * Math.min(1, f / 0.15) * (1 - f) ** 0.7;
      poe(this.vapor, i, x, yy, z, s);
    }
    this.vapor.instanceMatrix.needsUpdate = true;

    // espuma na superfície (e subindo até a tampa quando espumaAlt > 0)
    misturaCor(this.mEsp, '#fbf1e2', '#e9cdb0', e.caldo);
    for (let i = 0; i < this.nE; i++) {
      if (e.espuma <= 0.01) { this.espuma.setMatrixAt(i, ZERO); continue; }
      const pul = 1 + 0.15 * Math.sin(t * 9 + i * 1.7);
      const naFace = i % 3 === 0;
      const x = naFace ? ruido(i, 41) * (rIn - 0.025) : Math.cos(Math.PI + Math.abs(ruido(i, 42)) * Math.PI) * Math.sqrt(Math.abs(ruido(i, 43))) * (rIn - 0.025);
      const z = naFace ? 0.01 : -Math.abs(ruido(i, 44)) * (rIn - 0.03) * 0.8;
      const sobe = e.espumaAlt * Math.abs(ruido(i, 45));
      const s = (0.016 + 0.014 * Math.abs(ruido(i, 46))) * e.espuma * pul;
      poe(this.espuma, i, x * (1 - 0.3 * sobe / Math.max(0.001, e.espumaAlt + 0.001) * 0), liqTop + 0.004 + sobe, z, s);
    }
    this.espuma.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ panela de pressão em corte
export class PanelaPressao {
  constructor(o = {}) {
    const R = (this.R = o.R ?? 0.19), H = (this.H = o.H ?? 0.27);
    const rIn = (this.rIn = R - 0.014), fundo = (this.fundo = 0.022);
    this.g = grupo(); // fica no fogão
    const c = (this.corpo = grupo()); // treme
    this.g.add(c);
    this.mFora = matDin('#c3ccd6', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const mDentro = mat('#e7ebef', { metal: 0.25, rugosidade: 0.4, dupla: true });
    const mCorte = mat('#7c8794', { rugosidade: 0.5, dupla: true });
    const fora = [[0, 0], [R - 0.02, 0], [R, 0.02], [R, H - 0.006], [R + 0.009, H], [R + 0.009, H + 0.008], [rIn, H + 0.008]];
    const dentro = [[rIn, H + 0.008], [rIn, fundo], [0, fundo]];
    c.add(malha(meiaVolta(fora, 24), this.mFora), malha(meiaVolta(dentro, 24), mDentro));
    for (const geo of faceCorte(semRepetidos([...fora, ...dentro]))) { const m = malha(geo, mCorte); m.position.z = 0.0002; c.add(m); }
    // cabos: o comprido aponta para a cozinheira (esquerda e um pouco para a frente)
    const PRETO = mat('#26272b', { rugosidade: 0.55 });
    this.dirCabo = new THREE.Vector3(-Math.cos(0.42), 0, Math.sin(0.42));
    const caboCorpo = grupo([malha(new THREE.BoxGeometry(0.29, 0.03, 0.05), PRETO, [-0.145, 0, 0])], [0, H - 0.028, 0], [0, -0.42, 0]);
    caboCorpo.children[0].position.x = -R - 0.13;
    c.add(caboCorpo);
    c.add(grupo([malha(new THREE.BoxGeometry(0.07, 0.03, 0.06), PRETO, [R + 0.04, 0, 0])], [0, H - 0.03, 0], [0, -0.42, 0]));

    // conteúdo
    this.cont = new ConteudoFeijao(c, { rIn, fundo, H, L: 0.018, nFace: 80, nTopo: 120, nSusp: 22, seed: 7 });

    // linha amarela de "metade da panela"
    const AM = mat('#ffd23f', { emissivo: '#ffd23f', brilho: 0.7 });
    this.yMetade = fundo + (H - fundo) / 2;
    this.linha = grupo([
      malha(new THREE.TorusGeometry(rIn + 0.002, 0.006, 4, 24, Math.PI), AM, [0, 0, 0], [-Math.PI / 2, 0, 0]),
      malha(new THREE.BoxGeometry(2 * rIn, 0.012, 0.006), AM, [0, 0, 0.014]),
      malha(new THREE.ConeGeometry(0.024, 0.048, 3), AM, [-R - 0.06, 0, 0.02], [0, 0, -Math.PI / 2]),
      malha(new THREE.ConeGeometry(0.024, 0.048, 3), AM, [R + 0.06, 0, 0.02], [0, 0, Math.PI / 2]),
    ], [0, this.yMetade, 0]);
    this.linha.visible = false;
    c.add(this.linha);

    // tampa (metade de trás + face do corte), cabo, tubo da válvula, canal no corte e peso
    const t = (this.tampa = grupo());
    const pT = [[0, 0], [R + 0.014, 0], [R + 0.014, 0.012], [R * 0.9, 0.03], [R * 0.5, 0.048], [0.016, 0.054], [0, 0.054]];
    t.add(malha(meiaVolta(pT, 24), this.mFora));
    for (const geo of faceCorte(pT)) { const m = malha(geo, mCorte); m.position.z = 0.0003; t.add(m); }
    const caboT = grupo([malha(new THREE.BoxGeometry(0.3, 0.026, 0.045), PRETO, [-R - 0.12, 0, 0])], [0, 0.03, 0], [0, -0.42, 0]);
    t.add(caboT);
    this.yValv = 0.054;
    t.add(malha(new THREE.CylinderGeometry(0.013, 0.015, 0.05, 10), mat('#aeb8c3', { metal: 0.6, rugosidade: 0.25 }), [0, this.yValv + 0.025, -0.012]));
    // canal da válvula visto no corte (faixa escura atravessando a tampa e o tubo)
    const CANAL = mat('#1c2026', { rugosidade: 0.9 });
    t.add(malha(new THREE.BoxGeometry(0.011, 0.11, 0.004), CANAL, [0, 0.045, 0.004]));
    // peso da válvula (gira e balança quando a panela pega pressão)
    const peso = (this.peso = grupo([], [0, this.yValv + 0.065, -0.006]));
    peso.add(malha(new THREE.CylinderGeometry(0.028, 0.031, 0.032, 12), mat('#3a3d44', { metal: 0.3, rugosidade: 0.4 })));
    peso.add(malha(new THREE.SphereGeometry(0.014, 8, 6), mat('#3a3d44', { metal: 0.3, rugosidade: 0.4 }), [0, 0.022, 0]));
    peso.add(malha(new THREE.BoxGeometry(0.012, 0.01, 0.06), mat('#ffd23f'), [0, 0.012, 0]));
    t.add(peso);
    // válvula de segurança vermelha
    t.add(malha(new THREE.CylinderGeometry(0.012, 0.014, 0.024, 8), mat('#e8402f', { rugosidade: 0.5 }), [0.085, 0.048, -0.05]));
    // entupimento: tampão de feijão e espuma dentro do canal
    this.tampao = grupo([
      malha(FEIJAO_GEO, matFeijao('#b98a62'), [0, 0.035, 0.009], [0, 0, Math.PI / 2], 0.013),
      malha(new THREE.IcosahedronGeometry(0.009, 0), mat('#f3e6d2'), [0.002, 0.06, 0.009]),
      malha(new THREE.IcosahedronGeometry(0.008, 0), mat('#f3e6d2'), [-0.002, 0.075, 0.009]),
    ]);
    this.tampao.visible = false;
    t.add(this.tampao);
    // espuma subindo pelo canal
    this.espCanal = instanciado(BOLA1, mat('#fbf1e2', { rugosidade: 0.6 }), 6);
    t.add(this.espCanal);
    // jatos de vapor e "ondas" do apito
    this.nJ = 16;
    this.jatos = instanciado(BOLA1, matDin('#ffffff', { rugosidade: 1, opacidade: 0.85, depthWrite: false }), this.nJ);
    this.jatos.renderOrder = 3;
    t.add(this.jatos);
    const ONDA = mat('#ffffff', { emissivo: '#ffffff', brilho: 0.5 });
    this.ondas = [];
    for (let i = 0; i < 4; i++) {
      const lado = i % 2 ? 1 : -1;
      const o = malha(new THREE.TorusGeometry(0.05 + 0.03 * Math.floor(i / 2), 0.005, 3, 10, 1.3), ONDA, [0, this.yValv + 0.07, 0.01], [0, 0, lado > 0 ? -0.65 : Math.PI - 0.65]);
      o.castShadow = false;
      this.ondas.push(o);
      t.add(o);
    }
    t.visible = false;
    c.add(t);
    this.topo = fundo;
  }

  /** Ponto da pegada do cabo da tampa (no referencial da panela), quando a tampa está no lugar. */
  pegadaTampa() { return this.dirCabo.clone().multiplyScalar(this.R + 0.25).add(new THREE.Vector3(0, this.H + 0.008 + 0.03, 0)); }

  /**
   * e: estado do conteúdo (VAZIO) + tampa (0..1: 1 = fechada no lugar), giro (velocidade do peso),
   * jato (vapor saindo pela válvula), apito (ondas), entupido, tremor, alerta (brilho vermelho), metade.
   */
  aplicar(e, t) {
    this.cont.aplicar(e, t);
    this.topo = this.cont.topo;
    const tr = e.tremor ?? 0;
    this.corpo.position.set(0.006 * tr * Math.sin(t * 61), 0.003 * tr * Math.abs(Math.sin(t * 47)), 0.004 * tr * Math.sin(t * 53));
    this.corpo.rotation.z = 0.012 * tr * Math.sin(t * 37);
    this.mFora.emissive.setRGB(0.55 * (e.alerta ?? 0) * (0.5 + 0.5 * Math.sin(t * 18)), 0, 0);
    // linha de metade
    const lm = e.metade ?? 0;
    this.linha.visible = lm > 0.01;
    this.linha.scale.set(Math.max(0.001, lm), 1, 1);
    // tampa
    const tp = e.tampa ?? 0;
    const t_ = this.tampa;
    t_.visible = tp > 0.01;
    if (t_.visible && !e.tampaLivre) {
      const sobe = 1 - suave(clamp(tp));
      t_.position.set(this.dirCabo.x * sobe * 0.25, this.H + 0.008 + sobe * 0.3, this.dirCabo.z * sobe * 0.25);
      t_.rotation.set(0, 0, sobe * 0.3);
    }
    // peso girando e jatos
    const giro = e.giro ?? 0;
    this.peso.rotation.y = t * 14 * giro;
    this.peso.rotation.z = 0.12 * giro * Math.sin(t * 23);
    this.peso.position.y = this.yValv + 0.065 + 0.006 * giro * Math.abs(Math.sin(t * 29));
    const jato = e.jato ?? 0;
    for (let i = 0; i < this.nJ; i++) {
      if (jato <= 0.01) { this.jatos.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (1.6 + 0.8 * Math.abs(ruido(i, 3))) + i / this.nJ);
      const lado = i % 2 ? 1 : -1;
      const x = lado * (0.03 + f * 0.12 * (0.6 + 0.4 * jato)) + Math.sin(t * 5 + i) * 0.01;
      const y = this.yValv + 0.06 + f * 0.2 * jato + 0.03 * f * f;
      const s = (0.012 + 0.04 * f) * jato * Math.min(1, f / 0.1) * (1 - f) ** 0.5;
      poe(this.jatos, i, x, y, -0.01 + ruido(i, 5) * 0.02, s);
    }
    this.jatos.instanceMatrix.needsUpdate = true;
    const ap = e.apito ?? 0;
    this.ondas.forEach((o, i) => {
      const f = frac(t * 2.2 + (i >> 1) * 0.5);
      o.visible = ap > 0.01;
      o.scale.setScalar(ap * (0.6 + 0.9 * f));
    });
    // entupimento
    const ent = e.entupido ?? 0;
    this.tampao.visible = ent > 0.02;
    this.tampao.scale.setScalar(Math.max(0.001, ent));
    for (let i = 0; i < 6; i++) {
      const sobe = clamp(ent * 1.6 - i * 0.12);
      if (sobe <= 0.01 || !t_.visible) { this.espCanal.setMatrixAt(i, ZERO); continue; }
      poe(this.espCanal, i, 0.003 * Math.sin(t * 9 + i), -0.01 + i * 0.016, 0.009, 0.0075 * sobe);
    }
    this.espCanal.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ tigela de molho (em corte)
export class Tigela {
  constructor(o = {}) {
    const R = (this.R = o.R ?? 0.15), H = (this.H = o.H ?? 0.14);
    const rIn = (this.rIn = R - 0.022), fundo = (this.fundo = 0.024);
    this.g = grupo();
    const mFora = mat(o.cor ?? '#9fdcf2', { rugosidade: 0.25, dupla: true });
    const mDentro = mat(o.corDentro ?? '#d9f3fb', { rugosidade: 0.25, dupla: true });
    const mCorte = mat(o.corCorte ?? '#6cc1e0', { rugosidade: 0.4, dupla: true });
    const fora = [[0, 0], [R * 0.62, 0], [R * 0.66, 0.01], [R * 0.9, H * 0.35], [R * 0.98, H * 0.75], [R, H], [rIn, H]];
    const dentro = [[rIn, H], [rIn, fundo], [0, fundo]];
    this.g.add(malha(meiaVolta(fora, 20), mFora), malha(meiaVolta(dentro, 20), mDentro));
    for (const geo of faceCorte(semRepetidos([...fora, ...dentro]))) { const m = malha(geo, mCorte); m.position.z = 0.0002; this.g.add(m); }
    this.cont = new ConteudoFeijao(this.g, { rIn, fundo, H, L: 0.016, nFace: 46, nTopo: 70, nSusp: 0, nBolhas: 12, nVapor: 0, nEspuma: 0, seed: o.seed ?? 9 });
  }
  aplicar(e, t) { this.cont.aplicar(e, t); }
  get topo() { return this.cont.topo; }
}

// ================================================================ escorredor (no fundo da pia)
export function escorredor() {
  const g = grupo();
  const ct = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#ff5a3c'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#9c2414';
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 14 + j * 18, 3.4, 0, 6.29); x.fill(); }
  });
  ct.tex.wrapS = THREE.RepeatWrapping;
  const perfil = [[0, 0.012], [0.06, 0.012], [0.07, 0.0], [0.08, 0.012], [0.12, 0.05], [0.14, 0.1], [0.135, 0.1], [0.115, 0.05], [0.065, 0.02], [0, 0.02]];
  const corpo = new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18),
    new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.5, side: THREE.DoubleSide, flatShading: true }));
  corpo.castShadow = corpo.receiveShadow = true;
  g.add(corpo);
  for (const s of [-1, 1]) g.add(malha(new THREE.BoxGeometry(0.04, 0.012, 0.03), mat('#ff5a3c'), [s * 0.15, 0.095, 0]));
  // monte de feijão (aparece com `monte.scale`)
  const monte = grupo([], [0, 0.02, 0]);
  const n = 70;
  const m = instanciado(FEIJAO_GEO, matFeijao('#fff2ea'), n);
  const r = rng(23);
  for (let i = 0; i < n; i++) {
    const th = r() * Math.PI * 2, ph = Math.acos(1 - r() * 0.95);
    const a = 0.105, hh = 0.05;
    poe(m, i, a * Math.sin(ph) * Math.cos(th), hh * Math.cos(ph) * 0.9 + 0.006, a * Math.sin(ph) * Math.sin(th), 0.021, 0.021, 0.021, qEuler(Math.PI / 2 + (r() - 0.5) * 0.6, r() * 6.28, 0, 'YXZ'));
  }
  m.instanceMatrix.needsUpdate = true;
  monte.add(malha(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e8cfae'), [0, 0, 0], undefined, [0.1, 0.045, 0.1]));
  monte.add(m);
  monte.visible = false;
  g.add(monte);
  return { g, monte };
}

// ================================================================ frigideira (refogado), vista de cima
export class Frigideira {
  constructor(o = {}) {
    const R = (this.R = o.R ?? 0.13);
    const rIn = (this.rIn = R - 0.012);
    const g = (this.g = grupo());
    const perfil = [[0, 0], [R - 0.02, 0], [R, 0.045], [R - 0.008, 0.046], [R - 0.024, 0.008], [0, 0.008]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 22), mat('#2b2e33', { rugosidade: 0.45, metal: 0.2, dupla: true })));
    g.add(malha(new THREE.CircleGeometry(R - 0.024, 22).rotateX(-Math.PI / 2), mat('#3d4148', { rugosidade: 0.5 }), [0, 0.0085, 0]));
    // cabo comprido para a esquerda (para a cozinheira)
    this.dirCabo = new THREE.Vector3(-Math.cos(0.5), 0.18, Math.sin(0.5)).normalize();
    const cabo = grupo([malha(new THREE.BoxGeometry(0.22, 0.024, 0.032), mat('#1d1e22', { rugosidade: 0.6 }), [-0.11, 0, 0])], [0, 0.04, 0]);
    cabo.position.set(this.dirCabo.x * R, 0.038, this.dirCabo.z * R);
    cabo.rotation.set(0, -0.5, 0.18);
    g.add(cabo);
    const y0 = 0.012;
    this.y0 = y0;
    // azeite
    this.mOleo = matDin('#d9c23c', { rugosidade: 0.12, opacidade: 0.85, emissivo: '#3a3000', brilho: 0.4 });
    this.oleo = malha(new THREE.CircleGeometry(rIn - 0.01, 20).rotateX(-Math.PI / 2), this.mOleo, [0, y0, 0]);
    this.oleo.castShadow = false;
    g.add(this.oleo);
    // cebola, alho, sal
    this.nC = 42;
    this.mCebola = matDin('#f4e2f0', { rugosidade: 0.5 });
    this.cebola = instanciado(CUBO, this.mCebola, this.nC);
    this.nA = 18;
    this.mAlho = matDin('#fbf4dc', { rugosidade: 0.5 });
    this.alho = instanciado(CUBO, this.mAlho, this.nA);
    this.nS = 36;
    this.sal = instanciado(CUBO, mat('#ffffff', { rugosidade: 0.3, emissivo: '#ffffff', brilho: 0.2 }), this.nS);
    // feijões inteiros (2 conchas) e pasta amassada
    this.nF = 26;
    this.mFeij = matFeijao('#a8704c');
    this.feij = instanciado(FEIJAO_GEO, this.mFeij, this.nF);
    this.pasta = malha(tremer(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.08, 31), mat('#7a4527', { rugosidade: 0.55 }), [0, y0, 0], undefined, [0.09, 0.028, 0.09]);
    this.pasta.visible = false;
    // bolhinhas do chiado e vapor
    this.nB = 20;
    this.bolhas = instanciado(BOLA1, mat('#fff8d8', { rugosidade: 0.2 }), this.nB);
    this.nV = 12;
    this.vapor = instanciado(BOLA1, matDin('#ffffff', { rugosidade: 1, opacidade: 0.75, depthWrite: false }), this.nV);
    this.vapor.renderOrder = 3;
    g.add(this.cebola, this.alho, this.sal, this.feij, this.pasta, this.bolhas, this.vapor);
    this.pos = (i, seed, raio = 0.82) => {
      const a = Math.abs(ruido(i, seed)) * Math.PI * 2, d = Math.sqrt(Math.abs(ruido(i, seed + 1))) * rIn * raio;
      return [Math.cos(a) * d, Math.sin(a) * d];
    };
  }
  /** e: { oleo, cebola, cebolaCai, dourada, alho, alhoCai, sal, feijoes, pasta, ferve, vapor, mexe } */
  aplicar(e, t) {
    const y0 = this.y0;
    this.oleo.visible = e.oleo > 0.01;
    this.oleo.scale.setScalar(Math.max(0.001, e.oleo));
    const dour = e.dourada ?? 0;
    misturaCor(this.mCebola, '#f4e2f0', '#e3a844', dour);
    misturaCor(this.mAlho, '#fbf4dc', '#eab650', clamp(dour - 0.3));
    const mexe = e.mexe ?? 0;
    const giro = mexe * t * 2.5;
    const cai = (n, kCai, i, seed) => {
      const atraso = Math.abs(ruido(i, seed)) * 0.45;
      return clamp((kCai - atraso) / 0.55);
    };
    for (let i = 0; i < this.nC; i++) {
      if ((e.cebola ?? 0) <= 0.01) { this.cebola.setMatrixAt(i, ZERO); continue; }
      let [x, z] = this.pos(i, 31);
      const a = giro * (0.6 + 0.4 * Math.abs(ruido(i, 35)));
      [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
      const c = cai(this.nC, e.cebolaCai ?? 1, i, 34);
      const yy = lerp(0.32, y0 + 0.008, c * c) + (c >= 1 ? 0.003 * Math.abs(Math.sin(t * 33 + i * 2)) * (e.ferve ?? 0) : 0);
      const s = 0.015 * e.cebola * (1 - 0.15 * dour);
      poe(this.cebola, i, x, yy, z, s, s, s, qEuler(i, i * 2.1, i * 0.7));
    }
    this.cebola.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.nA; i++) {
      if ((e.alho ?? 0) <= 0.01) { this.alho.setMatrixAt(i, ZERO); continue; }
      let [x, z] = this.pos(i, 51, 0.6);
      const a = giro * 0.8;
      [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
      const c = cai(this.nA, e.alhoCai ?? 1, i, 54);
      const s = 0.011 * e.alho;
      poe(this.alho, i, x, lerp(0.3, y0 + 0.014, c * c), z, s, s * 0.8, s, qEuler(i * 1.7, i, 0));
    }
    this.alho.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.nS; i++) {
      if ((e.sal ?? 0) <= 0.01) { this.sal.setMatrixAt(i, ZERO); continue; }
      const [x, z] = this.pos(i, 71, 0.5);
      poe(this.sal, i, x * 0.6, y0 + 0.022, z * 0.6, 0.0045 * e.sal);
    }
    this.sal.instanceMatrix.needsUpdate = true;
    // feijões inteiros -> pasta
    const pas = e.pasta ?? 0;
    const fe = (e.feijoes ?? 0) * (1 - clamp(pas * 1.4));
    for (let i = 0; i < this.nF; i++) {
      const vis = clamp(fe * this.nF - i);
      if (vis <= 0.01) { this.feij.setMatrixAt(i, ZERO); continue; }
      const [x, z] = this.pos(i, 81, 0.55);
      const s = 0.02 * vis;
      poe(this.feij, i, x, y0 + 0.02 + 0.006 * (i % 3), z, s, s, s, qEuler(Math.PI / 2, i * 1.1, 0, 'YXZ'));
    }
    this.feij.instanceMatrix.needsUpdate = true;
    this.pasta.visible = pas > 0.01;
    this.pasta.scale.set(0.095 * Math.min(1, pas * 1.2 + 0.2), 0.03 * pas, 0.095 * Math.min(1, pas * 1.2 + 0.2));
    this.pasta.rotation.y = giro * 0.5;
    // chiado
    for (let i = 0; i < this.nB; i++) {
      const f = (e.ferve ?? 0);
      if (f <= 0.01) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const [x, z] = this.pos(i, 91, 0.9);
      const u = frac(t * 2.4 + i * 0.37);
      const s = 0.008 * f * Math.sin(Math.PI * u);
      poe(this.bolhas, i, x, y0 + 0.006, z, s, s * 0.6, s);
    }
    this.bolhas.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.nV; i++) {
      const v = e.vapor ?? 0;
      if (v <= 0.01) { this.vapor.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 0.6 + i / this.nV);
      const [x, z] = this.pos(i, 95, 0.6);
      const s = (0.02 + 0.04 * f) * v * Math.min(1, f / 0.15) * (1 - f) ** 0.7;
      poe(this.vapor, i, x + Math.sin(t + i) * 0.02, y0 + 0.03 + f * 0.35, z, s);
    }
    this.vapor.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ fogão (do Ep. 01)
export function fogao() {
  const g = grupo();
  const BRANCO = mat('#f7f7f3', { rugosidade: 0.4 });
  const PRETO = mat('#24262a', { rugosidade: 0.6 });
  const CROMO = mat('#c9d0d8', { rugosidade: 0.25, metal: 0.6 });
  g.add(malha(new THREE.BoxGeometry(1.4, 0.82, 0.7), BRANCO, [0, 0.45, -0.65]));
  for (const [x, z] of [[-0.64, -0.36], [0.64, -0.36], [-0.64, -0.94], [0.64, -0.94]]) g.add(malha(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 6), PRETO, [x, 0.025, z]));
  g.add(malha(new THREE.BoxGeometry(1.42, 0.04, 0.72), mat('#e3e7eb', { rugosidade: 0.3 }), [0, 0.88, -0.65]));
  g.add(malha(new THREE.BoxGeometry(1.42, 0.14, 0.04), BRANCO, [0, 0.97, -0.99]));
  g.add(malha(new THREE.BoxGeometry(1.36, 0.12, 0.02), mat('#eceff2', { rugosidade: 0.35 }), [0, 0.775, -0.296]));
  g.add(malha(new THREE.BoxGeometry(1.24, 0.5, 0.02), BRANCO, [0, 0.43, -0.293]));
  g.add(malha(new THREE.BoxGeometry(0.86, 0.25, 0.012), mat('#2c333c', { rugosidade: 0.15, metal: 0.2 }), [0, 0.44, -0.282]));
  g.add(haste([-0.45, 0.66, -0.26], [0.45, 0.66, -0.26], 0.014, 6, CROMO));
  for (const x of [-0.45, 0.45]) g.add(haste([x, 0.66, -0.26], [x, 0.66, -0.29], 0.01, 5, CROMO));
  const QUEIM = mat('#1e1f22', { rugosidade: 0.5 });
  const TAMPA = mat('#3a3c40', { rugosidade: 0.4 });
  // bocas: 0 frente-esq (pressão), 1 trás-esq (frigideira), 2 trás-dir, 3 frente-dir
  const POS = [[-0.3, -0.47], [-0.3, -0.82], [0.3, -0.82], [0.3, -0.47]];
  const BOTX = [-0.5, -0.17, 0.17, 0.5];
  const mChama = mat('#1d5ae0', { emissivo: '#3f8cff', brilho: 0.95, rugosidade: 1 });
  const mMiolo = mat('#c8ecff', { emissivo: '#a8e2ff', brilho: 0.9, rugosidade: 1 });
  const cone = new THREE.ConeGeometry(0.022, 0.07, 5).translate(0, 0.035, 0);
  const bocas = POS.map(([x, z], i) => {
    g.add(malha(new THREE.CylinderGeometry(0.11, 0.12, 0.02, 14), QUEIM, [x, 0.91, z]));
    g.add(malha(new THREE.CylinderGeometry(0.065, 0.07, 0.025, 12), TAMPA, [x, 0.928, z]));
    const gr = grupo([], [x, 0.944, z]);
    gr.add(malha(new THREE.BoxGeometry(0.46, 0.022, 0.024), PRETO));
    gr.add(malha(new THREE.BoxGeometry(0.024, 0.022, 0.46), PRETO));
    gr.add(malha(new THREE.TorusGeometry(0.2, 0.011, 4, 18), PRETO, [0, 0, 0], [Math.PI / 2, 0, 0]));
    g.add(gr);
    const fora = instanciado(cone, mChama, 12);
    const dentro = instanciado(cone, mMiolo, 12);
    g.add(fora, dentro);
    const botao = grupo([], [BOTX[i], 0.775, -0.284], [Math.PI / 2, 0, 0]);
    botao.add(malha(new THREE.CylinderGeometry(0.042, 0.046, 0.04, 10), PRETO));
    const marca = grupo([], [BOTX[i], 0.775, -0.262]);
    marca.add(malha(new THREE.BoxGeometry(0.012, 0.05, 0.008), mat('#e8402f'), [0, 0.012, 0]));
    g.add(botao, marca);
    return { x, z, fora, dentro, marca, botao: [BOTX[i], 0.775, -0.26] };
  });
  function setFogo(i, nivel, t) {
    const b = bocas[i];
    const on = nivel > 0.01;
    const r0 = lerp(0.075, 0.2, nivel), h = lerp(0.55, 2.7, nivel);
    const incl = lerp(0.25, 0.85, nivel), larg = lerp(0.8, 1.7, nivel);
    for (let k = 0; k < 12; k++) {
      if (!on) { b.fora.setMatrixAt(k, ZERO); b.dentro.setMatrixAt(k, ZERO); continue; }
      const a = (k / 12) * Math.PI * 2 + 0.2;
      const fl = 1 + 0.18 * Math.sin(t * 21 + k * 2.3) + 0.1 * Math.sin(t * 13 + k);
      const q = qEuler(incl, a, 0, 'YXZ', Q1);
      poe(b.fora, k, b.x + Math.sin(a) * r0, 0.925, b.z + Math.cos(a) * r0, larg, h * fl, larg, q);
      poe(b.dentro, k, b.x + Math.sin(a) * r0 * 0.92, 0.926, b.z + Math.cos(a) * r0 * 0.92, larg * 0.55, h * fl * 0.5, larg * 0.55, q);
    }
    b.fora.instanceMatrix.needsUpdate = true;
    b.dentro.instanceMatrix.needsUpdate = true;
    b.marca.rotation.z = -nivel * 2.6;
  }
  return { g, bocas, setFogo, topoGrelha: 0.956 };
}

// ================================================================ cozinha (do Ep. 01, com a pia mais perto do fogão e janela dia/noite)
function texXadrez(c1, c2, px = 64) {
  const { tex } = canvasTex(px * 2, px * 2, (x) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? c1 : c2; x.fillRect(i * px, j * px, px, px); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
function texAzulejo() {
  const { tex } = canvasTex(256, 256, (x) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const X = i * 128, Y = j * 128;
      x.fillStyle = '#c9e4ea';
      x.fillRect(X, Y, 128, 128);
      x.fillStyle = (i + j) % 2 ? '#ffffff' : '#f2fbfd';
      x.fillRect(X + 4, Y + 4, 120, 120);
      if ((i + j) % 2 === 0) {
        x.fillStyle = '#6cc3dc';
        x.save(); x.translate(X + 64, Y + 64); x.rotate(Math.PI / 4);
        x.fillRect(-16, -16, 32, 32);
        x.restore();
        x.fillStyle = '#ffffff';
        x.beginPath(); x.arc(X + 64, Y + 64, 7, 0, Math.PI * 2); x.fill();
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
function matTex(tex, rep, o = {}) {
  const t = tex.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: o.rugosidade ?? 0.8, metalness: 0 });
}

export const SX = -2.0; // centro da pia
export function cozinha() {
  const g = grupo();
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), matTex(texXadrez('#f1d6a6', '#e2b57f'), [28, 20]));
  chao.rotation.x = -Math.PI / 2;
  chao.position.set(0, 0, 3.6);
  chao.receiveShadow = true;
  g.add(chao);
  const PINTURA = mat('#ffd98e', { rugosidade: 0.9 });
  const PINT_LADO = mat('#ffe3a6', { rugosidade: 0.9 });
  g.add(malha(new THREE.BoxGeometry(6.8, 3.2, 0.1), PINTURA, [0, 1.6, -1.05]));
  const azul = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.08), matTex(texAzulejo(), [22, 3.6], { rugosidade: 0.45 }));
  azul.position.set(0, 1.46, -0.998);
  azul.receiveShadow = true;
  g.add(azul);
  g.add(malha(new THREE.BoxGeometry(6.6, 0.05, 0.03), mat('#ffffff'), [0, 2.02, -0.99]));
  for (const s of [-1, 1]) {
    g.add(malha(new THREE.BoxGeometry(0.1, 3.2, 4.2), PINT_LADO, [s * 3.35, 1.6, 1.0]));
    g.add(malha(new THREE.BoxGeometry(0.03, 0.1, 4.2), mat('#ffffff'), [s * 3.29, 0.05, 1.0]));
  }
  g.add(malha(new THREE.BoxGeometry(6.6, 0.1, 0.04), mat('#ffffff'), [0, 0.05, -0.99]));

  const ARMARIO = mat('#33b5a5', { rugosidade: 0.6 });
  const PORTA = mat('#3fc7b6', { rugosidade: 0.55 });
  const TAMPO = mat('#f7f2ea', { rugosidade: 0.45 });
  const PUX = mat('#f3d36b', { rugosidade: 0.3, metal: 0.3 });
  const SOMBRA = mat('#22403c', { rugosidade: 1 });
  function bancada(x0, x1, portas) {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    g.add(malha(new THREE.BoxGeometry(w, 0.78, 0.62), ARMARIO, [cx, 0.47, -0.69]));
    g.add(malha(new THREE.BoxGeometry(w - 0.02, 0.08, 0.55), SOMBRA, [cx, 0.04, -0.73]));
    const pw = w / portas;
    for (let i = 0; i < portas; i++) {
      const px = x0 + pw * (i + 0.5);
      g.add(malha(new THREE.BoxGeometry(pw - 0.03, 0.7, 0.02), PORTA, [px, 0.47, -0.375]));
      g.add(malha(new THREE.SphereGeometry(0.018, 6, 4), PUX, [px + (i % 2 ? -1 : 1) * (pw / 2 - 0.07), 0.7, -0.355]));
    }
  }
  bancada(-3.3, -0.72, 4);
  bancada(0.72, 2.36, 3);
  const tampo = (x0, x1, z0, z1) => g.add(malha(new THREE.BoxGeometry(x1 - x0, 0.06, z1 - z0), TAMPO, [(x0 + x1) / 2, 0.89, (z0 + z1) / 2]));
  const P0 = SX - 0.31, P1 = SX + 0.31;
  tampo(-3.3, P0, -1.01, -0.3); tampo(P1, -0.71, -1.01, -0.3);
  tampo(P0, P1, -1.01, -0.88); tampo(P0, P1, -0.46, -0.3);
  tampo(0.71, 2.37, -1.01, -0.3);
  // pia
  const INOX = mat('#b9c2cb', { rugosidade: 0.3, metal: 0.55 });
  g.add(malha(new THREE.BoxGeometry(0.62, 0.02, 0.42), mat('#a3acb5', { rugosidade: 0.35, metal: 0.5 }), [SX, 0.8, -0.67]));
  g.add(malha(new THREE.BoxGeometry(0.62, 0.11, 0.012), INOX, [SX, 0.855, -0.874]));
  g.add(malha(new THREE.BoxGeometry(0.62, 0.11, 0.012), INOX, [SX, 0.855, -0.466]));
  g.add(malha(new THREE.BoxGeometry(0.012, 0.11, 0.42), INOX, [P0 + 0.006, 0.855, -0.67]));
  g.add(malha(new THREE.BoxGeometry(0.012, 0.11, 0.42), INOX, [P1 - 0.006, 0.855, -0.67]));
  const ralo = [SX + 0.16, 0.812, -0.62];
  g.add(malha(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 10), mat('#5d646b'), ralo));
  // torneira
  const CROMO = mat('#d7dde3', { rugosidade: 0.18, metal: 0.75 });
  g.add(malha(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 10), CROMO, [SX, 0.935, -0.95]));
  g.add(malha(tubo([[SX, 0.93, -0.95], [SX, 1.18, -0.95], [SX, 1.27, -0.86], [SX, 1.24, -0.72], [SX, 1.18, -0.68]], 0.02, 20, 8), CROMO));
  g.add(malha(new THREE.BoxGeometry(0.1, 0.018, 0.022), CROMO, [SX + 0.07, 1.02, -0.95], [0, 0, 0.35]));
  const bicoTorneira = [SX, 1.165, -0.68];
  // janela sobre a pia (dia/noite)
  const MOLD = mat('#ffffff', { rugosidade: 0.5 });
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.62), new THREE.MeshBasicMaterial({ color: '#8fd3ff', toneMapped: false }));
  vidro.position.set(SX, 1.78, -0.996);
  g.add(vidro);
  const mNuvem = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true });
  for (const [x, y, s] of [[-0.18, 0.12, 0.06], [-0.11, 0.14, 0.075], [-0.04, 0.12, 0.055], [0.18, -0.08, 0.045], [0.24, -0.06, 0.06]]) {
    const n = new THREE.Mesh(new THREE.CircleGeometry(s, 10), mNuvem);
    n.position.set(SX + x, 1.78 + y, -0.994);
    g.add(n);
  }
  const mSol = new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false, transparent: true });
  const solJ = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), mSol);
  solJ.position.set(SX + 0.2, 1.95, -0.9945);
  g.add(solJ);
  const mNoite = new THREE.MeshBasicMaterial({ color: '#1d2a5e', toneMapped: false, transparent: true, opacity: 0 });
  const noite = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.62), mNoite);
  noite.position.set(SX, 1.78, -0.993);
  g.add(noite);
  const mLua = new THREE.MeshBasicMaterial({ color: '#fff3b8', toneMapped: false, transparent: true, opacity: 0 });
  const lua = new THREE.Mesh(new THREE.CircleGeometry(0.075, 18), mLua);
  lua.position.set(SX - 0.17, 1.93, -0.992);
  const mLuaS = new THREE.MeshBasicMaterial({ color: '#1d2a5e', toneMapped: false, transparent: true, opacity: 0 });
  const luaS = new THREE.Mesh(new THREE.CircleGeometry(0.066, 18), mLuaS);
  luaS.position.set(SX - 0.135, 1.955, -0.9915);
  g.add(lua, luaS);
  const mEst = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, opacity: 0 });
  for (const [x, y] of [[0.05, 0.2], [0.2, 0.08], [0.28, 0.22], [-0.05, -0.05], [0.12, -0.18], [-0.28, -0.15], [0.3, -0.2]]) {
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.011, 5), mEst);
    e.position.set(SX + x, 1.78 + y, -0.9915);
    g.add(e);
  }
  const janela = {
    set(n) {
      n = clamp(n);
      mNoite.opacity = n; mLua.opacity = n; mLuaS.opacity = n; mEst.opacity = n;
      mNuvem.opacity = 1 - n; mSol.opacity = 1 - n;
    },
  };
  janela.set(0);
  g.add(malha(new THREE.BoxGeometry(0.9, 0.05, 0.06), MOLD, [SX, 2.12, -0.99]));
  g.add(malha(new THREE.BoxGeometry(0.96, 0.05, 0.12), MOLD, [SX, 1.44, -0.96]));
  for (const x of [SX - 0.425, SX + 0.425]) g.add(malha(new THREE.BoxGeometry(0.05, 0.72, 0.06), MOLD, [x, 1.78, -0.99]));
  g.add(malha(new THREE.BoxGeometry(0.025, 0.62, 0.03), MOLD, [SX, 1.78, -0.985]));
  g.add(malha(new THREE.BoxGeometry(0.8, 0.025, 0.03), MOLD, [SX, 1.78, -0.985]));
  g.add(malha(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 8), mat('#d9693c'), [SX + 0.3, 1.505, -0.94]));
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.ConeGeometry(0.025, 0.12, 4), mat('#4caf50'), [SX + 0.3 + ruido(i, 2) * 0.03, 1.6, -0.94 + ruido(i, 3) * 0.02], [ruido(i, 4) * 0.4, 0, ruido(i, 5) * 0.4]));

  // prateleira sobre o fogão com potes
  const MADEIRA = mat('#c98a4b', { rugosidade: 0.7 });
  g.add(malha(new THREE.BoxGeometry(1.3, 0.04, 0.22), MADEIRA, [0, 2.12, -0.89]));
  const potes = [['#ff8a3d', 0.16], ['#ffd23f', 0.13], ['#7cc95b', 0.17], ['#ff6b8a', 0.12], ['#6cb8ff', 0.15]];
  potes.forEach(([c, h], i) => {
    const x = -0.5 + i * 0.25;
    g.add(malha(new THREE.CylinderGeometry(0.055, 0.055, h, 8), mat('#eef6f8', { rugosidade: 0.2 }), [x, 2.14 + h / 2, -0.89]));
    g.add(malha(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 8), mat(c), [x, 2.14 + h + 0.015, -0.89]));
  });
  const AMAR = mat('#ffc94a', { rugosidade: 0.55 });
  g.add(malha(new THREE.BoxGeometry(1.6, 0.66, 0.36), AMAR, [1.54, 2.1, -0.82]));
  for (let i = 0; i < 3; i++) {
    const x = 0.74 + 1.6 / 3 * (i + 0.5);
    g.add(malha(new THREE.BoxGeometry(1.6 / 3 - 0.03, 0.6, 0.02), mat('#ffd76e', { rugosidade: 0.5 }), [x, 2.1, -0.635]));
    g.add(malha(new THREE.SphereGeometry(0.018, 6, 4), mat('#ffffff'), [x + 0.18, 1.88, -0.62]));
  }
  const GEL = mat('#a7dcef', { rugosidade: 0.35 });
  g.add(malha(new THREE.BoxGeometry(0.8, 1.95, 0.7), GEL, [2.82, 0.985, -0.66]));
  g.add(malha(new THREE.BoxGeometry(0.8, 0.02, 0.02), mat('#6aa9c0'), [2.82, 1.38, -0.305]));
  for (const [y0, y1] of [[1.45, 1.75], [0.65, 1.2]]) g.add(haste([2.5, y0, -0.28], [2.5, y1, -0.28], 0.016, 6, mat('#ffffff')));
  for (const [x, y, c] of [[2.95, 1.6, '#ff4b3a'], [3.05, 1.52, '#ffd23f'], [2.85, 0.95, '#3fbf5f']]) g.add(malha(new THREE.BoxGeometry(0.07, 0.07, 0.02), mat(c), [x, y, -0.3]));
  g.add(malha(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 8), mat('#e2683c'), [2.18, 0.99, -0.82]));
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    g.add(malha(new THREE.ConeGeometry(0.04, 0.26, 4), mat('#3fa34d'), [2.18 + Math.sin(a) * 0.05, 1.18, -0.82 + Math.cos(a) * 0.04], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]));
  }
  // relógio
  g.add(malha(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), mat('#ffffff'), [1.2, 2.72, -0.99], [Math.PI / 2, 0, 0]));
  g.add(malha(new THREE.TorusGeometry(0.14, 0.018, 4, 16), mat('#ff6b4a'), [1.2, 2.72, -0.975]));
  g.add(malha(new THREE.BoxGeometry(0.012, 0.09, 0.01), mat('#222'), [1.2, 2.75, -0.97]));
  g.add(malha(new THREE.BoxGeometry(0.07, 0.012, 0.01), mat('#222'), [1.23, 2.72, -0.97]));
  // tapete
  g.add(malha(new THREE.BoxGeometry(1.5, 0.01, 0.6), mat('#ff8a5c', { rugosidade: 1 }), [0, 0.005, 0.25]));
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.BoxGeometry(1.5, 0.012, 0.05), mat('#fff1e0', { rugosidade: 1 }), [0, 0.006, 0.03 + i * 0.11]));
  return { g, bicoTorneira, janela, ralo };
}

// ================================================================ cozinheira (cabeça do Ep. 01; braços e pernas novos)
function toque(BRANCO) {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.5, 0.52, 0.32, 12), BRANCO, [0, 0.16, 0]));
  const r = rng(6);
  const bola = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(malha(tremer(bola, 0.05, i + 3), BRANCO, [Math.sin(a) * 0.36, 0.5 + r() * 0.04, Math.cos(a) * 0.36], undefined, 0.3));
  }
  g.add(malha(tremer(bola, 0.05, 99), BRANCO, [0, 0.66, 0], undefined, 0.36));
  return g;
}

function cabecaChef() {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const CABELO = mat('#4a2716', { rugosidade: 0.9 });
  const PRETO = mat('#1a1210', { rugosidade: 0.5 });
  const BOCA = mat('#8e1f22', { rugosidade: 0.7 });
  const BRANCO = mat('#fbfaf6', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.IcosahedronGeometry(0.62, 2), PELE));
  const casca = deformar(new THREE.SphereGeometry(0.67, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.72), (x, y, z) => {
    let Z = z;
    if (z > 0.25 && y < 0.38) Z = 0.25 + (z - 0.25) * 0.1 - (0.38 - y) * 0.15;
    return [x * 1.02, y, Z - 0.03];
  });
  g.add(malha(tremer(casca, 0.02, 4), CABELO));
  for (let i = -2; i <= 2; i++) {
    g.add(malha(new THREE.ConeGeometry(0.11, 0.3, 4), CABELO, [i * 0.13, 0.33 - Math.abs(i) * 0.02, 0.52 - Math.abs(i) * 0.05], [Math.PI - 0.5, 0, i * 0.12]));
  }
  const rabo = deformar(new THREE.CylinderGeometry(0.2, 0.06, 0.85, 7, 4), (x, y, z) => {
    const t = (0.425 - y) / 0.85;
    return [x + t * t * 0.25, y, z - t * 0.1];
  });
  g.add(malha(tremer(rabo, 0.015, 8), CABELO, [0.48, -0.1, -0.42], [0.35, 0, 0.55]));
  g.add(malha(new THREE.TorusGeometry(0.15, 0.05, 4, 8), mat('#e8352b'), [0.38, 0.18, -0.38], [1.2, 0.3, 0.6]));
  function olho(x, lado) {
    const o = grupo([], [x, 0.02, 0.56]);
    o.add(malha(new THREE.SphereGeometry(0.1, 8, 6), PRETO, [0, 0, 0], undefined, [0.85, 1.15, 0.5]));
    o.add(malha(new THREE.SphereGeometry(0.03, 5, 4), mat('#ffffff', { rugosidade: 0.3 }), [0.03, 0.05, 0.05]));
    for (const k of [0, 1]) o.add(malha(new THREE.BoxGeometry(0.07, 0.025, 0.03), PRETO, [lado * (0.09 + k * 0.02), 0.08 + k * 0.04, -0.01], [0, 0, -lado * (0.5 + k * 0.4)]));
    return o;
  }
  const olhoE = olho(-0.22, -1), olhoD = olho(0.22, 1);
  const pisca = (x) => malha(new THREE.TorusGeometry(0.085, 0.025, 3, 8, Math.PI), PRETO, [x, -0.01, 0.57], [0.1, x > 0 ? 0.3 : -0.3, 0]);
  const piscaE = pisca(-0.22), piscaD = pisca(0.22);
  g.add(olhoE, olhoD, piscaE, piscaD);
  const sobE = malha(new THREE.BoxGeometry(0.16, 0.035, 0.03), CABELO, [-0.22, 0.18, 0.56], [0, -0.3, 0.12]);
  const sobD = malha(new THREE.BoxGeometry(0.16, 0.035, 0.03), CABELO, [0.22, 0.17, 0.56], [0, 0.3, -0.25]);
  g.add(sobE, sobD);
  for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.075, 6, 4), mat('#ff8b7a', { rugosidade: 0.9 }), [s * 0.36, -0.15, 0.46], [0, s * 0.6, 0], [1, 0.6, 0.35]));
  const sorriso = grupo([], [0.04, -0.23, 0.565], [0.3, 0.05, 0]);
  sorriso.add(malha(new THREE.CircleGeometry(0.15, 10, Math.PI, Math.PI), BOCA, [0, 0, 0], undefined, [1, 0.85, 1]));
  sorriso.add(malha(new THREE.CircleGeometry(0.075, 8, Math.PI, Math.PI), mat('#ff7a8a', { rugosidade: 0.8 }), [0.02, -0.06, 0.006]));
  const bocaO = grupo([], [0.02, -0.27, 0.56], [0.35, 0, 0]);
  bocaO.add(malha(new THREE.CircleGeometry(0.1, 10), BOCA, [0, 0, 0], undefined, [0.8, 1.1, 1]));
  bocaO.add(malha(new THREE.CircleGeometry(0.05, 8), mat('#ff7a8a', { rugosidade: 0.8 }), [0, -0.04, 0.004], undefined, [1, 0.6, 1]));
  const bocaReta = malha(new THREE.BoxGeometry(0.2, 0.035, 0.03), BOCA, [0.03, -0.26, 0.56], [0.3, 0, -0.08]);
  g.add(sorriso, bocaO, bocaReta);
  const chapeu = toque(BRANCO);
  chapeu.position.set(0, 0.42, -0.04);
  chapeu.rotation.x = -0.12;
  g.add(chapeu);
  return { g, olhoE, olhoD, piscaE, piscaD, sorriso, bocaO, bocaReta, sobE, sobD };
}

export class Cozinheira {
  constructor() {
    const g = (this.g = grupo());
    const corpo = (this.corpo = grupo());
    g.add(corpo);
    const CALCA = mat('#2f3542', { rugosidade: 0.8 });
    const BRANCO = mat('#fbfaf6', { rugosidade: 0.85 });
    const PELE = mat('#d9a27a', { rugosidade: 0.85 });
    // pernas com pivô no quadril (andam)
    this.pernas = [-1, 1].map((s) => {
      const piv = grupo([], [s * 0.09, 0.44, 0]);
      piv.add(malha(new THREE.CylinderGeometry(0.07, 0.062, 0.4, 7), CALCA, [0, -0.2, 0]));
      piv.add(malha(new THREE.BoxGeometry(0.11, 0.06, 0.18), mat('#1d1d22'), [0, -0.41, 0.03]));
      corpo.add(piv);
      return piv;
    });
    corpo.add(malha(new THREE.CylinderGeometry(0.2, 0.25, 0.64, 12), BRANCO, [0, 0.72, 0]));
    corpo.add(malha(deformar(new THREE.CylinderGeometry(0.255, 0.27, 0.36, 12, 1, true, -0.9, 1.8), (x, y, z) => [x, y, z + 0.004]), mat('#e8402f', { rugosidade: 0.8, dupla: true }), [0, 0.58, 0]));
    for (let i = 0; i < 3; i++) corpo.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8), mat('#2b2b2b'), [0, 0.98 - i * 0.07, 0.2 + i * 0.006], [Math.PI / 2 - 0.15, 0, 0]));
    corpo.add(malha(new THREE.CylinderGeometry(0.15, 0.19, 0.07, 10), mat('#e8352b'), [0, 1.04, 0]));
    corpo.add(malha(new THREE.ConeGeometry(0.07, 0.13, 3), mat('#e8352b'), [0.01, 0.98, 0.17], [Math.PI + 0.3, 0, 0]));
    const cab = cabecaChef();
    cab.g.scale.setScalar(0.36);
    cab.g.position.set(0, 1.27, 0);
    corpo.add(cab.g);
    this.cab = cab;
    // braços: ombro -> cotovelo -> mão, com comprimentos fixos (nada estica)
    this.LA = 0.33; this.LB = 0.32;
    this.bracos = [-1, 1].map((s) => {
      const ombro = new THREE.Vector3(s * 0.235, 0.97, 0);
      const sup = malha(new THREE.CylinderGeometry(0.056, 0.05, 1, 7).translate(0, -0.5, 0), BRANCO);
      const inf = malha(new THREE.CylinderGeometry(0.05, 0.043, 1, 7).translate(0, -0.5, 0), BRANCO);
      const cot = malha(new THREE.IcosahedronGeometry(0.051, 1), BRANCO);
      const omb = malha(new THREE.IcosahedronGeometry(0.06, 1), BRANCO, ombro.toArray());
      const mao = malha(new THREE.IcosahedronGeometry(0.056, 1), PELE);
      corpo.add(sup, inf, cot, omb, mao);
      return { s, ombro, sup, inf, cot, mao, repouso: new THREE.Vector3(s * 0.3, 0.5, 0.08) };
    });
    this.maos({});
  }
  expressao(tipo) {
    const c = this.cab;
    const susto = tipo === 'susto', feliz = tipo === 'feliz', meh = tipo === 'meh', reza = tipo === 'reza', aperto = tipo === 'aperto';
    const fechados = reza || aperto;
    c.olhoE.visible = !fechados;
    // 'feliz' agora é sorriso de olhos abertos; a piscadela é o tipo 'pisca' (pedido do usuário, 23/11: olho piscado travado)
    const pisca = tipo === 'pisca';
    c.olhoD.visible = !pisca && !fechados;
    c.piscaE.visible = fechados;
    c.piscaD.visible = pisca || fechados;
    const meio = meh ? 0.45 : 1;
    c.olhoE.scale.y = meio; c.olhoD.scale.y = meio;
    c.sorriso.visible = !susto && !meh && !aperto;
    c.bocaO.visible = susto;
    c.bocaReta.visible = meh || aperto;
    c.sobE.position.y = susto || aperto ? 0.25 : meh ? 0.13 : 0.18;
    c.sobD.position.y = susto || aperto ? 0.25 : meh ? 0.12 : 0.17;
    c.sobE.rotation.z = meh ? 0 : 0.12;
    c.sobD.rotation.z = meh ? 0 : -0.25;
  }
  /** Pernas: fase do passo (radianos) e amplitude. */
  andar(fase, amp = 0.5) {
    const s = Math.sin(fase) * amp;
    this.pernas[0].rotation.x = s;
    this.pernas[1].rotation.x = -s;
    this.corpo.position.y = Math.abs(Math.cos(fase)) * amp * 0.03;
  }
  /** Braço i com a mão no alvo (coordenadas locais do corpo). Dois segmentos de comprimento fixo. */
  bracoLocal(i, alvo) {
    const b = this.bracos[i];
    const { LA, LB } = this;
    const d = V1.copy(alvo).sub(b.ombro);
    let dist = d.length();
    if (dist < 1e-4) { d.set(0, -1, 0); dist = 0.3; } else d.divideScalar(dist);
    dist = clamp(dist, 0.12, LA + LB - 0.003);
    const a = (LA * LA - LB * LB + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, LA * LA - a * a));
    // polo: o cotovelo vai para fora, para baixo e um pouco para trás
    if (this.polo) V2.set(b.s * this.polo[0], this.polo[1], this.polo[2]); else V2.set(b.s * 0.8, -0.75, -0.35);   // ep. 80: polo opcional (cotovelo pra cima)
    V2.addScaledVector(d, -V2.dot(d));
    if (V2.lengthSq() < 1e-6) V2.set(b.s, 0, 0);
    V2.normalize();
    const E = V3.copy(b.ombro).addScaledVector(d, a).addScaledVector(V2, h);
    const M = V4.copy(b.ombro).addScaledVector(d, dist);
    b.sup.position.copy(b.ombro);
    b.sup.quaternion.setFromUnitVectors(DOWN, V5.copy(E).sub(b.ombro).normalize());
    b.sup.scale.set(1, LA, 1);
    b.inf.position.copy(E);
    b.inf.quaternion.setFromUnitVectors(DOWN, V5.copy(M).sub(E).normalize());
    b.inf.scale.set(1, LB, 1);
    b.cot.position.copy(E);
    b.mao.position.copy(M);
  }
  /**
   * Mãos: cada item é null (repouso), um ponto local {local:[x,y,z]} ou um ponto do mundo {mundo:[x,y,z]}.
   * Com `qualquer: {mundo}` usa o braço mais perto do alvo e deixa o outro em repouso.
   */
  maos({ a = null, b = null, qualquer = null } = {}) {
    this.g.updateMatrixWorld(true);
    const loc = (m) => {
      if (!m) return null;
      if (m.local) return new THREE.Vector3(...m.local);
      return this.corpo.worldToLocal(new THREE.Vector3(...m.mundo));
    };
    let alvos = [loc(a), loc(b)];
    if (qualquer) {
      const p = loc(qualquer);
      const d0 = p.distanceTo(this.bracos[0].ombro), d1 = p.distanceTo(this.bracos[1].ombro);
      alvos = d0 < d1 ? [p, alvos[1]] : [alvos[0], p];
    }
    this.bracos.forEach((br, i) => this.bracoLocal(i, alvos[i] ?? br.repouso));
  }
  mao(i) { return this.bracos[i].mao.getWorldPosition(new THREE.Vector3()); }
}

// ================================================================ utensílios
export function colher() {
  const MAD = mat('#b0702f', { rugosidade: 0.8 });
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.012, 0.014, 0.38, 6), MAD, [0, 0.23, 0]));
  g.add(malha(deformar(new THREE.SphereGeometry(0.045, 8, 6), (x, y, z) => [x, y * 1.4, z * 0.45]), MAD, [0, 0, 0]));
  return g; // pegada em (0, 0.4, 0)
}
export function garfo() {
  const AC = mat('#dfe5ec', { metal: 0.6, rugosidade: 0.25 });
  const g = grupo();
  for (let i = 0; i < 4; i++) g.add(malha(new THREE.BoxGeometry(0.008, 0.085, 0.008), AC, [-0.024 + i * 0.016, 0.0425, 0]));
  g.add(malha(new THREE.BoxGeometry(0.058, 0.018, 0.01), AC, [0, 0.09, 0]));
  g.add(malha(new THREE.BoxGeometry(0.016, 0.06, 0.009), AC, [0, 0.125, 0]));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.2, 0.014), mat('#2b2b2b'), [0, 0.25, 0]));
  return g; // pegada em (0, 0.32, 0)
}
/** Concha de inox: ponta (fundo da concha) na origem, cabo para +y. Pegada em (0, 0.34, 0). */
export function concha() {
  const AC = mat('#d3dae2', { metal: 0.6, rugosidade: 0.25, dupla: true });
  const g = grupo();
  const cuia = grupo([], [0, 0.035, 0]);
  cuia.add(malha(new THREE.SphereGeometry(0.045, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), AC));
  // conteúdo (caldo/feijão), visível pela boca da concha
  const mConteudo = matDin('#7a4527', { rugosidade: 0.4 });
  const conteudo = malha(new THREE.CircleGeometry(0.041, 12).rotateX(-Math.PI / 2), mConteudo, [0, -0.008, 0]);
  conteudo.castShadow = false;
  cuia.add(conteudo);
  g.add(cuia);
  g.add(haste([0.04, 0.04, 0], [0.02, 0.36, 0], 0.008, 6, AC));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.07, 0.012), mat('#2b2b2b'), [0.02, 0.33, 0]));
  return { g, conteudo, mConteudo, boca: [0, 0.035, 0] };
}
export function garrafaAzeite() {
  const g = grupo();
  g.add(malha(new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.036, 0.01], [0.036, 0.15], [0.016, 0.19], [0.011, 0.21], [0.011, 0.23], [0, 0.23]].map(([r, y]) => new THREE.Vector2(r, y)), 10), mat('#3f8f3a', { rugosidade: 0.15, emissivo: '#0f2a0c', brilho: 0.5 })));
  g.add(malha(new THREE.CylinderGeometry(0.037, 0.037, 0.06, 10), mat('#ffd23f'), [0, 0.08, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.015, 0.015, 0.025, 8), mat('#2b2b2b'), [0, 0.235, 0]));
  return { g, bico: [0, 0.25, 0], meio: [0, 0.09, 0] };
}
/** Xícara (laranja) cheia de feijão de molho. Alça em -x, bico em +x. */
export function xicaraFeijao() {
  const g = grupo();
  g.add(malha(new THREE.LatheGeometry([[0, 0], [0.045, 0], [0.06, 0.015], [0.066, 0.085], [0.06, 0.085], [0.054, 0.02], [0, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 12), mat('#ff8a5c', { rugosidade: 0.4, dupla: true })));
  g.add(malha(new THREE.TorusGeometry(0.028, 0.008, 5, 10, Math.PI), mat('#ff8a5c'), [-0.066, 0.045, 0], [0, 0, Math.PI / 2]));
  const n = 14, m = instanciado(FEIJAO_GEO, matFeijao('#fff2ea'), n);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = 0.042 * Math.sqrt((i + 0.5) / n);
    poe(m, i, Math.cos(a) * d, 0.078 + 0.006 * (i % 2), Math.sin(a) * d, 0.017, 0.017, 0.017, qEuler(Math.PI / 2, i, 0, 'YXZ'));
  }
  m.instanceMatrix.needsUpdate = true;
  g.add(m);
  return { g, bico: [0.07, 0.085, 0], alca: [-0.1, 0.045, 0] };
}
/** Folha de louro (plana, deitada no plano xy). */
export function folhaLouro(tam = 0.07) {
  const s = new THREE.Shape();
  s.moveTo(-1, 0);
  s.quadraticCurveTo(-0.2, 0.42, 1, 0);
  s.quadraticCurveTo(-0.2, -0.42, -1, 0);
  const g = grupo();
  const f = malha(new THREE.ShapeGeometry(s), mat('#4f9a3a', { rugosidade: 0.6, dupla: true }), [0, 0, 0], undefined, [tam, tam, tam]);
  const nerv = malha(new THREE.BoxGeometry(1.9, 0.05, 0.02), mat('#a7cf6a'), [0, 0, 0.002], undefined, [tam, tam, tam]);
  g.add(f, nerv);
  return g;
}

// ================================================================ saco, prato, balança, lixeira, sinais
export function saco({ larg = 0.22, alt = 0.3, prof = 0.1, cor = '#e8402f', titulo = 'FEIJÃO', sub = 'CARIOCA', corSub = '#ffffff', fundoSub, teia = false } = {}) {
  const g = grupo();
  const corpo = deformar(new THREE.BoxGeometry(larg, alt, prof, 3, 4, 2), (x, y, z) => {
    const b = Math.cos((y / alt) * Math.PI);
    return [x * (1 + 0.06 * b), y, z * (1 + 0.4 * b)];
  });
  g.add(malha(corpo, mat(cor, { rugosidade: 0.6 }), [0, alt / 2, 0]));
  g.add(malha(new THREE.BoxGeometry(larg * 1.03, 0.03, prof * 0.4), mat(cor, { rugosidade: 0.6 }), [0, alt + 0.012, 0]));
  const W = 256, H = Math.round(256 * 0.72 * alt / (larg * 0.86));
  const ct = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = '#fffaf0';
    x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill();
    escreve(x, titulo, w / 2, h * 0.24, h * 0.17, '#2b2b2b');
    x.fillStyle = fundoSub ?? cor;
    x.beginPath(); x.roundRect(18, h * 0.42, w - 36, h * 0.36, 16); x.fill();
    escreve(x, sub, w / 2, h * 0.605, h * (sub.length > 6 ? 0.15 : 0.2), corSub);
    // três feijõezinhos desenhados
    for (let i = 0; i < 3; i++) {
      x.fillStyle = '#d8b88a';
      x.beginPath(); x.ellipse(w * (0.36 + i * 0.14), h * 0.885, 13, 8, 0.2, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#8a5a3a'; x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(w * (0.36 + i * 0.14) - 6, h * 0.885 - 4); x.lineTo(w * (0.36 + i * 0.14) + 3, h * 0.885 + 5); x.stroke();
    }
    if (teia) {
      x.strokeStyle = 'rgba(60,60,60,0.85)'; x.lineWidth = 3;
      for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(w - 6, 6); x.lineTo(w - 6 - Math.cos(k * 0.38) * 90, 6 + Math.sin(k * 0.38) * 90); x.stroke(); }
      for (let r = 25; r <= 85; r += 20) { x.beginPath(); x.arc(w - 6, 6, r, Math.PI / 2, Math.PI); x.stroke(); }
    }
  });
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.86, alt * 0.72), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7 }));
  rot.position.set(0, alt * 0.5, prof * 0.7 + 0.003);
  g.add(rot);
  return g;
}

/** Prato final: arroz branco e uma concha de feijão com caldo grosso por cima. */
export function pratoFeijao() {
  const g = grupo();
  const R = 0.2;
  g.add(malha(new THREE.LatheGeometry([[0, 0], [R * 0.6, 0], [R * 0.64, 0.01], [R, 0.026], [R, 0.032], [R * 0.95, 0.032], [R * 0.6, 0.015], [0, 0.015]].map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#ffffff', { rugosidade: 0.35, dupla: true })));
  g.add(malha(new THREE.TorusGeometry(R * 0.97, 0.004, 3, 24), mat('#4aa3df'), [0, 0.031, 0], [Math.PI / 2, 0, 0]));
  // arroz (monte à esquerda)
  g.add(malha(tremer(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.05, 3), mat('#fbf6ea', { rugosidade: 0.9 }), [-0.055, 0.015, 0], undefined, [0.1, 0.06, 0.1]));
  // feijão com caldo (à direita)
  g.add(malha(tremer(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.06, 5), mat('#6a3a20', { rugosidade: 0.3 }), [0.06, 0.015, 0.01], undefined, [0.1, 0.04, 0.095]));
  const n = 22, m = instanciado(FEIJAO_GEO, matFeijao('#a8704c'), n);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = 0.075 * Math.sqrt((i + 0.5) / n);
    poe(m, i, 0.06 + Math.cos(a) * d, 0.015 + 0.04 * Math.sqrt(Math.max(0, 1 - (d / 0.09) ** 2)), 0.01 + Math.sin(a) * d * 0.95, 0.018, 0.018, 0.018, qEuler(Math.PI / 2 - 0.2, i * 1.3, 0, 'YXZ'));
  }
  m.instanceMatrix.needsUpdate = true;
  g.add(m);
  // salsinha
  const r = rng(5);
  for (let i = 0; i < 6; i++) g.add(malha(new THREE.OctahedronGeometry(0.01, 0), mat('#3fa34d'), [0.04 + r() * 0.06, 0.06, r() * 0.06 - 0.03], [r(), r(), r()], [1, 0.4, 1]));
  return g;
}

/** Balança de dois pratos: gás (nuvem verde) de um lado, nutrientes (pedrinhas) do outro. */
export function balanca() {
  const g = grupo();
  const OURO = mat('#f2c13a', { metal: 0.5, rugosidade: 0.35 });
  g.add(malha(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), OURO, [0, 0.08, 0]));
  g.add(malha(new THREE.ConeGeometry(0.05, 0.04, 8), OURO, [0, 0.02, 0]));
  const trave = grupo([], [0, 0.17, 0]);
  trave.add(malha(new THREE.BoxGeometry(0.3, 0.012, 0.012), OURO));
  trave.add(malha(new THREE.SphereGeometry(0.014, 8, 6), OURO));
  g.add(trave);
  const pratos = [-1, 1].map((s) => {
    const p = grupo([], [s * 0.14, 0.17, 0]);
    p.add(haste([0, 0, 0], [-0.04, -0.09, 0], 0.003, 4, OURO), haste([0, 0, 0], [0.04, -0.09, 0], 0.003, 4, OURO));
    p.add(malha(new THREE.CylinderGeometry(0.055, 0.04, 0.012, 12), OURO, [0, -0.095, 0]));
    g.add(p);
    return p;
  });
  // gás (verde) no prato da esquerda
  const GAS = mat('#7bd34a', { rugosidade: 0.9, emissivo: '#2d6a10', brilho: 0.3 });
  for (const [x, y, s] of [[-0.02, -0.07, 0.03], [0.018, -0.068, 0.026], [0, -0.045, 0.024]]) pratos[0].add(malha(BOLA1, GAS, [x, y, 0], undefined, s));
  // nutrientes (pedrinhas coloridas) no prato da direita
  for (const [x, c] of [[-0.02, '#ff7a3d'], [0.0, '#3fbf5f'], [0.022, '#b05cff']]) pratos[1].add(malha(new THREE.OctahedronGeometry(0.014, 0), mat(c, { rugosidade: 0.2, emissivo: c, brilho: 0.25 }), [x, -0.078, 0]));
  return {
    g,
    set(ang) {
      trave.rotation.z = ang;
      pratos.forEach((p, i) => {
        const s = i ? 1 : -1;
        p.position.set(s * 0.14 * Math.cos(ang), 0.17 + s * 0.14 * Math.sin(ang), 0);
      });
    },
  };
}

export function lixeira() {
  const g = grupo();
  g.add(malha(new THREE.CylinderGeometry(0.07, 0.06, 0.15, 10), mat('#8e9aa6', { metal: 0.4, rugosidade: 0.35 }), [0, 0.075, 0]));
  const tampa = grupo([], [-0.07, 0.152, 0]);
  tampa.add(malha(new THREE.CylinderGeometry(0.074, 0.074, 0.016, 10), mat('#3fbf5f', { rugosidade: 0.5 }), [0.07, 0, 0]));
  tampa.add(malha(new THREE.BoxGeometry(0.03, 0.012, 0.02), mat('#2b2b2b'), [0.13, 0.012, 0]));
  g.add(tampa);
  return { g, tampa };
}

/** Sol de desenho (calor): disco amarelo com raios. Fica de frente para +z. */
export function solzinho(tam = 0.08) {
  const g = grupo();
  const m = new THREE.MeshBasicMaterial({ color: '#ffb21f', toneMapped: false, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.CircleGeometry(tam, 16), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false, side: THREE.DoubleSide })));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.ConeGeometry(tam * 0.22, tam * 0.5, 3), m);
    r.position.set(Math.cos(a) * tam * 1.35, Math.sin(a) * tam * 1.35, -0.001);
    r.rotation.z = a - Math.PI / 2;
    g.add(r);
  }
  return g;
}
/** Gota de água (umidade). Ponta para cima. */
export function gota(tam = 0.03) {
  const g = grupo();
  const m = mat('#3fb6f5', { rugosidade: 0.15, emissivo: '#0f5a8a', brilho: 0.4 });
  g.add(malha(new THREE.SphereGeometry(tam, 10, 8), m));
  g.add(malha(new THREE.ConeGeometry(tam * 0.86, tam * 1.6, 10), m, [0, tam * 1.05, 0]));
  return g;
}

// ================================================================ cronômetro, lupa e sinais (do Ep. 01)
export function cronometro() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.27, 0.17, 0.07), mat('#ff5a4a', { rugosidade: 0.45 })));
  g.add(malha(new THREE.BoxGeometry(0.235, 0.12, 0.01), mat('#ffffff'), [0, -0.005, 0.036]));
  g.add(malha(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10), mat('#ffd23f'), [0.08, 0.1, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mat('#2b2b2b'), [-0.06, 0.095, 0]));
  let atual = null;
  const ct = canvasTex(256, 128, () => {});
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.105), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }));
  tela.position.set(0, -0.005, 0.042);
  g.add(tela);
  const set = (txt, alerta = false) => {
    const k = txt + alerta;
    if (k === atual) return;
    atual = k;
    ct.redesenhar((x, w, h) => {
      x.fillStyle = alerta ? '#ffe9a8' : '#cdf3d0';
      x.beginPath(); x.roundRect(0, 0, w, h, 14); x.fill();
      escreve(x, txt, w / 2, h / 2 + 4, txt.length > 4 ? 70 : 84, '#1f2a1f');
    });
  };
  set('0:00');
  return { g, set };
}
/** Lupa com um feijão gigante em corte: casca marrom, polpa bege e o miolo branco e duro (cru). */
export function lupa() {
  const g = grupo();
  g.add(malha(new THREE.TorusGeometry(0.15, 0.016, 6, 28), mat('#2b2b2b', { rugosidade: 0.4 })));
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }));
  lente.position.z = -0.012;
  g.add(lente);
  g.add(haste([0.1, -0.11, 0], [0.21, -0.25, 0], 0.02, 7, mat('#e8402f')));
  const forma = new THREE.Shape();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x = Math.cos(a);
    let y = Math.sin(a) * 0.62;
    if (y > 0) y -= 0.2 * Math.exp(-(x * x) / 0.12);
    if (i === 0) forma.moveTo(x, y); else forma.lineTo(x, y);
  }
  const geo = new THREE.ShapeGeometry(forma);
  const grao = grupo([], [0, 0.005, 0.004], [0, 0, 0.12]);
  const casca = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#8a5434', toneMapped: false }));
  casca.scale.set(0.12, 0.12, 1);
  const polpa = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#e9cfa2', toneMapped: false }));
  polpa.scale.set(0.108, 0.105, 1);
  polpa.position.z = 0.001;
  const miolo = grupo([], [0, -0.004, 0.002]);
  const mioloM = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
  const mioloB = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 24), new THREE.MeshBasicMaterial({ color: '#b9b1a3', toneMapped: false }));
  mioloB.scale.set(1, 0.6, 1);
  mioloB.position.z = 0.001;
  miolo.add(mioloM, mioloB);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.06, 6), new THREE.MeshBasicMaterial({ color: '#d9d2c4', toneMapped: false }));
    p.position.set(-0.5 + i * 0.2, (i % 2 ? 0.15 : -0.15), 0.002);
    p.scale.set(1, 2, 1);
    miolo.add(p);
  }
  miolo.scale.set(0.07, 0.07, 1);
  grao.add(casca, polpa, miolo);
  g.add(grao);
  return { g, miolo };
}
export function xis(tam = 0.3, cor = '#ff3b2f') {
  const m = mat(cor, { emissivo: cor, brilho: 0.35 });
  return grupo([
    malha(new THREE.BoxGeometry(tam, tam * 0.2, tam * 0.08), m, [0, 0, 0], [0, 0, Math.PI / 4]),
    malha(new THREE.BoxGeometry(tam, tam * 0.2, tam * 0.08), m, [0, 0, 0], [0, 0, -Math.PI / 4]),
  ]);
}
export function check(tam = 0.2) {
  const m = mat('#2fbf4f', { emissivo: '#2fbf4f', brilho: 0.35 });
  return grupo([
    malha(new THREE.BoxGeometry(tam * 0.5, tam * 0.18, tam * 0.08), m, [-tam * 0.2, -tam * 0.08, 0], [0, 0, -Math.PI / 4]),
    malha(new THREE.BoxGeometry(tam, tam * 0.18, tam * 0.08), m, [tam * 0.18, tam * 0.1, 0], [0, 0, Math.PI / 3.6]),
  ]);
}
export function proibido(tam = 0.18) {
  const m = mat('#ff3b2f', { emissivo: '#ff3b2f', brilho: 0.35 });
  return grupo([
    malha(new THREE.TorusGeometry(tam, tam * 0.16, 6, 24), m),
    malha(new THREE.BoxGeometry(tam * 1.9, tam * 0.26, tam * 0.1), m, [0, 0, 0], [0, 0, -Math.PI / 4]),
  ]);
}
/** Tampinha de panela (ícone, inteira) para o "sem tampa". */
export function tampinha(tam = 0.1) {
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(tam, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#c3ccd6', { metal: 0.4, rugosidade: 0.3 }), [0, 0, 0], undefined, [1, 0.35, 1]));
  g.add(malha(new THREE.SphereGeometry(tam * 0.18, 8, 6), mat('#26272b'), [0, tam * 0.38, 0]));
  return g;
}
