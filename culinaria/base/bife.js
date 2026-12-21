// Modelos novos do Ep. 23 (bife acebolado): bife em camadas (crosta de baixo, miolo e crosta de
// cima, com marmoreio que some quando doura; meia-peça com a face do corte para o bife cortado),
// chinelo, bandeja do mercado com bife, painel do "1 dedo", painel do furo (a bactéria vai pro
// meio), lupa do caldo (água + mioglobina), gota de sangue, cartões do sal (antes x depois),
// garrafa de vinagre, tablete de manteiga, seta dupla verde, poça no prato, faca e prato raso
// (do Ep. 09) e o ícone da geladeira (do Ep. 17). Tudo de frente para +z.
import { THREE, mat, malha, grupo, rng, tubo } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, canvasTex, escreve } from './efeitos.js';
// (bandeja do Ep. 23 não é usada no Ep. 46)
const bandeja = () => { throw new Error('bandeja indisponível'); };

const C1 = new THREE.Color();
const corDe = (c) => (c?.isColor ? c : C1.set(c));

// ================================================================ cores do bife
export const CORBF = {
  cru: '#c8323a', cruLado: '#b52a33', gordura: '#fbf1e2',
  cinza: '#9b8b84', cinzaLado: '#8c7c75', gordCinza: '#d9d0c8',
  dourado: '#7c3b18', douradoLado: '#8a4a2a', gordDour: '#c98e55',
  seco: '#7d6a5c', secoLado: '#6e5c50', gordSeco: '#8f7b6c',
  rosado: '#d8737a', suco: '#b3121f', molho: '#7a3a16',
  sopa: '#a68a80', oleo: '#f3b23a',
};

// ================================================================ texturas
let _texDet = null;
/** Detalhe em tons de cinza (fibras e pontinhos): a cor do material dá o tom. */
function texDetalhe() {
  if (_texDet) return _texDet;
  _texDet = canvasTex(256, 192, (x, w, h) => {
    const r = rng(17);
    x.fillStyle = '#f2f2f2';
    x.fillRect(0, 0, w, h);
    x.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      x.strokeStyle = r() < 0.5 ? 'rgba(150,150,150,0.45)' : 'rgba(255,255,255,0.5)';
      x.lineWidth = 2 + r() * 3;
      const px = r() * w, py = r() * h;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 30 + r() * 40, py + (r() - 0.5) * 14); x.stroke();
    }
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(90,90,90,${0.2 + 0.3 * r()})`;
      x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4, r() * 3, 0, Math.PI * 2); x.fill();
    }
  }).tex;
  return _texDet;
}
const _texMarm = {};
/** Marmoreio (veios de gordura e a capa de gordura na borda da frente), com alfa. */
function texMarmoreio(seed = 1) {
  if (_texMarm[seed]) return _texMarm[seed].tex;
  _texMarm[seed] = canvasTex(256, 192, (x, w, h) => {
    const r = rng(seed * 7 + 3);
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#ffffff';
    x.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      x.lineWidth = 3 + r() * 5;
      x.beginPath();
      let px = r() * w, py = h * (0.15 + 0.7 * r());
      x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.35) * 50; py += (r() - 0.5) * 34; x.lineTo(px, py); }
      x.stroke();
    }
    // capa de gordura na borda da frente (v perto de 0 = +z)
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.moveTo(0, h);
    for (let k = 0; k <= 12; k++) x.lineTo((k / 12) * w, h - h * (0.1 + 0.035 * Math.sin(k * 1.7 + seed)));
    x.lineTo(w, h);
    x.closePath();
    x.fill();
  });
  return _texMarm[seed].tex;
}
let _texCorte = null;
/** Face do corte: crosta marrom em cima e embaixo, miolo rosado. */
function texCorte() {
  if (_texCorte) return _texCorte;
  _texCorte = canvasTex(128, 64, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6a3014'); g.addColorStop(0.13, '#7a3a18'); g.addColorStop(0.2, '#c45a5f');
    g.addColorStop(0.5, '#e07c84'); g.addColorStop(0.8, '#c45a5f'); g.addColorStop(0.87, '#7a3a18'); g.addColorStop(1, '#6a3014');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }).tex;
  return _texCorte;
}

// ================================================================ bife
/** Contorno de superelipse irregular (L em x, W em z); metade 'esq' (x <= 0) ou 'dir' (x >= 0). */
function contorno(L, W, seed, metade) {
  const n = 2.7, N = 32;
  const a0 = metade === 'esq' ? Math.PI / 2 : metade === 'dir' ? -Math.PI / 2 : 0;
  const passos = metade ? N / 2 : N;
  const pts = [];
  for (let k = 0; k < passos + (metade ? 1 : 0); k++) {
    const a = a0 + (k / N) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const r = 1 + 0.045 * Math.sin(3 * a + seed) + 0.025 * Math.sin(5 * a + seed * 2.3);
    let x = Math.sign(c) * Math.abs(c) ** (2 / n) * (L / 2) * r;
    const y = Math.sign(s) * Math.abs(s) ** (2 / n) * (W / 2) * r;
    if (metade === 'esq') x = Math.min(x, 0);
    if (metade === 'dir') x = Math.max(x, 0);
    if (k === 0 && metade) x = 0;
    pts.push(new THREE.Vector2(x, y));
  }
  return pts;
}
function camadaGeo(shape, y0, h, L, W, curva) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 2 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  dobra(g, L, W, curva);
  return g;
}
/** UV do topo pelo contorno e a "sola" (pontas levantadas) do bife do gancho. */
function dobra(g, L, W, curva) {
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    uv.setXY(i, (x + L / 2) / L, (-z + W / 2) / W);
    if (curva) p.setY(i, p.getY(i) + curva * (0.03 * (x / (L / 2)) ** 4 + 0.008 * (z / (W / 2)) ** 2));
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
}

/**
 * Bife deitado (origem no centro da base, comprimento em x, largura em z). Três camadas: a crosta de
 * baixo (encosta na frigideira), o miolo e a crosta de cima; cada crosta tem a própria cor e o
 * marmoreio por cima. set({ cima, baixo, meio, marmCima, marmBaixo, encolhe, virado, brilho, corte }).
 * Com `metade`, a peça é só a metade (x <= 0 ou x >= 0) e mostra a face do corte rosada.
 */
export class Bife {
  constructor(o = {}) {
    const L = (this.L = o.L ?? 0.13), W = (this.W = o.W ?? 0.085), E = (this.E = o.E ?? 0.02);
    const c = Math.min(0.0045, E * 0.24);
    const curva = o.curva ?? 0;
    const seed = o.seed ?? 1;
    const shape = new THREE.Shape(contorno(L, W, seed, o.metade));
    this.g = grupo();
    this.piv = grupo([], [0, E / 2, 0]);
    this.g.add(this.piv);
    this.corpo = grupo([], [0, -E / 2, 0]);
    this.piv.add(this.corpo);
    const det = texDetalhe();
    const capa = (cor) => { const m = matDin(cor, { rugosidade: 0.6 }); m.map = det; return m; };
    this.mCima = capa(CORBF.cru); this.mCimaL = matDin(CORBF.cruLado, { rugosidade: 0.6 });
    this.mBaixo = capa(CORBF.cru); this.mBaixoL = matDin(CORBF.cruLado, { rugosidade: 0.6 });
    this.mMeio = matDin(CORBF.cruLado, { rugosidade: 0.6 });
    this.corpo.add(malha(camadaGeo(shape, 0, c, L, W, curva), [this.mBaixo, this.mBaixoL]));
    this.corpo.add(malha(camadaGeo(shape, c, E - 2 * c, L, W, curva), [this.mMeio, this.mMeio]));
    this.corpo.add(malha(camadaGeo(shape, E - c, c, L, W, curva), [this.mCima, this.mCimaL]));
    // marmoreio (folha com alfa colada nas duas faces de fora)
    const folha = new THREE.ShapeGeometry(shape, 2);
    folha.rotateX(-Math.PI / 2);
    const fC = folha.clone(); fC.translate(0, E + 0.0007, 0); dobra(fC, L, W, curva);
    const fB = folha.clone(); fB.translate(0, -0.0007, 0); dobra(fB, L, W, curva);
    const marm = () => new THREE.MeshStandardMaterial({ map: texMarmoreio(seed), alphaTest: 0.5, color: CORBF.gordura, roughness: 0.5, flatShading: true, side: THREE.DoubleSide });
    this.mMarC = marm(); this.mMarB = marm();
    this.marC = malha(fC, this.mMarC); this.marB = malha(fB, this.mMarB);
    this.marC.castShadow = this.marB.castShadow = false;
    this.corpo.add(this.marC, this.marB);
    // face do corte (meia-peça)
    if (o.metade) {
      const pts = shape.getPoints();
      const zA = -pts[0].y, zB = -pts[pts.length - 1].y;
      const larg = Math.abs(zB - zA);
      this.mCorte = new THREE.MeshStandardMaterial({ map: texCorte(), roughness: 0.45, flatShading: true });
      const face = malha(new THREE.PlaneGeometry(larg, E), this.mCorte, [o.metade === 'esq' ? 0.0004 : -0.0004, E / 2, (zA + zB) / 2], [0, o.metade === 'esq' ? Math.PI / 2 : -Math.PI / 2, 0]);
      face.castShadow = false;
      this.corpo.add(face);
    }
    this.set({});
  }
  set(o = {}) {
    const cima = o.cima ?? CORBF.cru, baixo = o.baixo ?? cima;
    this.mCima.color.copy(corDe(cima));
    this.mCimaL.color.copy(corDe(o.cimaLado ?? o.meio ?? CORBF.cruLado));
    this.mBaixo.color.copy(corDe(baixo));
    this.mBaixoL.color.copy(corDe(o.baixoLado ?? o.meio ?? CORBF.cruLado));
    this.mMeio.color.copy(corDe(o.meio ?? CORBF.cruLado));
    this.mMarC.color.copy(corDe(o.marmCima ?? CORBF.gordura));
    this.mMarB.color.copy(corDe(o.marmBaixo ?? o.marmCima ?? CORBF.gordura));
    const br = o.brilho ?? 0;
    this.mCima.roughness = this.mBaixo.roughness = lerp(0.6, 0.3, br);
    const k = o.encolhe ?? 0;
    this.corpo.scale.set(1 - 0.16 * k, 1 + 0.2 * k, 1 - 0.16 * k);
    this.piv.rotation.x = Math.PI * (o.virado ?? 0);
  }
}

/** Mistura de cores (devolve uma Color nova a cada chamada de `mix` com o alvo dado). */
export function misturador() {
  const cs = Array.from({ length: 24 }, () => new THREE.Color());
  let i = 0;
  return (a, b, x) => { const c = cs[i++ % cs.length]; return c.copy(corDe(a)).lerp(C1.set(b?.isColor ? '#000000' : b), 0).lerp(b?.isColor ? b : new THREE.Color(b), clamp(x)); };
}

// ================================================================ bandeja do mercado com bife
export function bandejaBife(nome, seed = 1) {
  const b = bandeja('acem', nome);
  b.g.remove(b.peca);
  const bf = new Bife({ seed, L: 0.14, W: 0.095, E: 0.024 });
  bf.g.position.set(0, 0.008, -0.008);
  b.g.add(bf.g);
  return { g: b.g, bife: bf };
}

// ================================================================ chinelo
/** Chinelo (sola em forma de pé, duas camadas e a tira em Y). Comprimento em x (ponta em +x). */
export function chinelo(L = 0.17) {
  const ctrl = [[0, 0.028], [0.12, 0.031], [0.42, 0.024], [0.74, 0.036], [0.9, 0.034], [1, 0.026]];
  const larg = (u) => {
    let i = 0;
    while (i < ctrl.length - 2 && u > ctrl[i + 1][0]) i++;
    const [u0, w0] = ctrl[i], [u1, w1] = ctrl[i + 1];
    const k = clamp((u - u0) / (u1 - u0));
    return lerp(w0, w1, k * k * (3 - 2 * k));
  };
  const N = 20, pts = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, x = (u - 0.5) * L, ponta = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 8));
    pts.push(new THREE.Vector2(x, larg(u) * ponta));
  }
  for (let k = N - 1; k >= 1; k--) {
    const u = k / N, x = (u - 0.5) * L, ponta = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 8));
    pts.push(new THREE.Vector2(x, -larg(u) * ponta * 0.92));
  }
  const shape = new THREE.Shape(pts);
  const geo = (h, y0) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); g.computeVertexNormals(); return g; };
  const AZUL = mat('#2f6fe0', { rugosidade: 0.6 });
  const g = grupo([
    malha(geo(0.009, 0), AZUL),
    malha(geo(0.006, 0.009), mat('#ffd23f', { rugosidade: 0.7 })),
  ]);
  const top = 0.0152;
  const post = [L * 0.27, top, 0];
  g.add(malha(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 6), AZUL, [post[0], top + 0.011, 0]));
  for (const s of [-1, 1]) {
    g.add(malha(tubo([[post[0], top + 0.02, 0], [L * 0.12, top + 0.026, s * 0.022], [-L * 0.02, top + 0.004, s * 0.029]], 0.0048, 10, 5), AZUL));
  }
  return g;
}

// ================================================================ painéis presos à tela
function painelBase(x, w, h) {
  x.fillStyle = '#ffffff';
  x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, h * 0.1); x.fill();
  x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke();
}
function planoTex(ct, larg, alt) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  m.castShadow = false;
  return m;
}
/** Bife de lado + dedo deitado do lado, da mesma altura (a régua do "1 dedo"). */
export function painelDedo(larg = 0.6, alt = 0.3) {
  const ct = canvasTex(768, Math.round(768 * alt / larg), (x, w, h) => {
    painelBase(x, w, h);
    const cy = h * 0.6, esp = h * 0.24;
    // bife de lado
    const x0 = w * 0.1, x1 = w * 0.56;
    x.fillStyle = '#c8323a';
    x.beginPath(); x.roundRect(x0, cy - esp / 2, x1 - x0, esp, esp * 0.35); x.fill();
    x.lineWidth = 6; x.strokeStyle = '#8e1a24'; x.stroke();
    x.strokeStyle = '#fbf1e2'; x.lineCap = 'round'; x.lineWidth = 7;
    for (const [a, b, c] of [[0.2, 0.42, -0.2], [0.33, 0.5, 0.18], [0.12, 0.24, 0.05]]) {
      x.beginPath(); x.moveTo(x0 + (x1 - x0) * a, cy + esp * c); x.quadraticCurveTo(x0 + (x1 - x0) * (a + b) / 2, cy + esp * (c + 0.2), x0 + (x1 - x0) * b, cy + esp * c); x.stroke();
    }
    x.fillStyle = '#fbf1e2';
    x.beginPath(); x.roundRect(x1 - esp * 0.45, cy - esp / 2 + 3, esp * 0.4, esp - 6, esp * 0.18); x.fill();
    // dedo deitado
    const d0 = w * 0.62, d1 = w * 0.92;
    x.fillStyle = '#d9a27a';
    x.beginPath(); x.roundRect(d0, cy - esp / 2, d1 - d0, esp, esp / 2); x.fill();
    x.lineWidth = 6; x.strokeStyle = '#a8704a'; x.stroke();
    x.fillStyle = '#f6d2c0';
    x.beginPath(); x.roundRect(d0 + esp * 0.18, cy - esp * 0.3, esp * 0.7, esp * 0.6, esp * 0.25); x.fill();
    x.strokeStyle = '#a8704a'; x.lineWidth = 4;
    for (const f of [0.5, 0.75]) { x.beginPath(); x.moveTo(d0 + (d1 - d0) * f, cy - esp * 0.3); x.lineTo(d0 + (d1 - d0) * f, cy + esp * 0.3); x.stroke(); }
    // linhas tracejadas e a chave amarela
    x.setLineDash([12, 10]); x.strokeStyle = '#1b1b1b'; x.lineWidth = 4;
    for (const y of [cy - esp / 2, cy + esp / 2]) { x.beginPath(); x.moveTo(w * 0.05, y); x.lineTo(w * 0.95, y); x.stroke(); }
    x.setLineDash([]);
    x.fillStyle = '#ffd23f'; x.strokeStyle = '#1b1b1b'; x.lineWidth = 5;
    const bx = w * 0.59;
    x.beginPath(); x.moveTo(bx, cy - esp / 2); x.lineTo(bx - 14, cy - esp / 2 + 22); x.lineTo(bx + 14, cy - esp / 2 + 22); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(bx, cy + esp / 2); x.lineTo(bx - 14, cy + esp / 2 - 22); x.lineTo(bx + 14, cy + esp / 2 - 22); x.closePath(); x.fill(); x.stroke();
    escreve(x, 'BIFE', (x0 + x1) / 2, cy - esp / 2 - h * 0.12, h * 0.11, '#1b1b1b', null, 900);
    escreve(x, 'DEDO', (d0 + d1) / 2, cy - esp / 2 - h * 0.12, h * 0.11, '#1b1b1b', null, 900);
  });
  return planoTex(ct, larg, alt);
}

/** Corte do bife: bactéria só por fora; o garfo entra e leva a bactéria pro meio; o suco sai pelo furo. */
export class PainelFuro {
  constructor(larg = 0.6, alt = 0.32) {
    this.ct = canvasTex(768, Math.round(768 * alt / larg), () => {});
    this.m = planoTex(this.ct, larg, alt);
    this.atual = '';
    this.aplicar(0, 0, 0);
  }
  aplicar(entra, sai, suco) {
    const ch = [entra, sai, suco].map((v) => Math.round(clamp(v) * 20)).join();
    if (ch === this.atual) return;
    this.atual = ch;
    this.ct.redesenhar((x, w, h) => {
      painelBase(x, w, h);
      const r = rng(9);
      const bact = (bx, by, s = 1) => {
        x.save(); x.translate(bx, by); x.rotate(r() * 3);
        x.fillStyle = '#5fd63a'; x.strokeStyle = '#1f6e12'; x.lineWidth = 3;
        x.beginPath(); x.roundRect(-11 * s, -5 * s, 22 * s, 10 * s, 5 * s); x.fill(); x.stroke();
        x.restore();
      };
      const x0 = w * 0.12, x1 = w * 0.88, y0 = h * 0.42, y1 = h * 0.84;
      // bife em corte: crosta marrom, miolo rosado
      x.fillStyle = '#7a3a18';
      x.beginPath(); x.roundRect(x0, y0, x1 - x0, y1 - y0, 26); x.fill();
      x.fillStyle = '#e07c84';
      x.beginPath(); x.roundRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28, 18); x.fill();
      // bactéria na superfície
      for (let i = 0; i < 11; i++) bact(x0 + 30 + i * (x1 - x0 - 60) / 10, y0 - 4);
      for (let i = 0; i < 9; i++) bact(x0 + 50 + i * (x1 - x0 - 100) / 8, y1 + 4);
      // garfo: 3 dentes descendo no meio
      const fx = w * 0.5;
      const prof = clamp(entra) * (1 - clamp(sai));
      const ponta = lerp(y0 - h * 0.28, y0 + (y1 - y0) * 0.62, prof);
      // furos (depois que o garfo entrou)
      if (entra > 0.6) {
        x.fillStyle = '#8e1a24';
        for (const dx of [-26, 0, 26]) x.fillRect(fx + dx - 4, y0, 8, (y1 - y0) * 0.62 * Math.min(1, entra));
      }
      // bactéria levada pro meio
      const fundo = y0 + (y1 - y0) * 0.62 * clamp(entra);
      for (const [k, dx] of [[0, -26], [1, 0], [2, 26]]) {
        const by = sai > 0 ? fundo - 4 : Math.min(ponta, fundo) - 4;
        bact(fx + dx + (k - 1) * 3, Math.max(y0 - 4, by), 0.9);
      }
      if (prof > 0.001 || entra < 0.99) {
        x.fillStyle = '#cfd6dd'; x.strokeStyle = '#7d858f'; x.lineWidth = 3;
        for (const dx of [-26, 0, 26]) { x.beginPath(); x.rect(fx + dx - 5, ponta - h * 0.3, 10, h * 0.3); x.fill(); x.stroke(); }
        x.beginPath(); x.rect(fx - 36, ponta - h * 0.36, 72, h * 0.07); x.fill(); x.stroke();
        x.fillStyle = '#2b2b2b'; x.fillRect(fx - 10, ponta - h * 0.6, 20, h * 0.24);
      }
      // suco saindo pelo furo
      if (suco > 0.01) {
        x.fillStyle = '#c0182a';
        const n = 7;
        for (let i = 0; i < n; i++) {
          const f = (i / n + suco * 0.8) % 1;
          const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35;
          const d = 20 + f * 90 * clamp(suco * 2);
          x.globalAlpha = 1 - f * 0.5;
          x.beginPath(); x.ellipse(fx + Math.cos(a) * d, y0 - 6 + Math.sin(a) * d * 0.7, 9, 12, a, 0, Math.PI * 2); x.fill();
        }
        x.globalAlpha = 1;
      }
    });
  }
}

/** Lupa (presa à tela): o caldo é água (azul) com mioglobina (bolinhas vermelhas com ferro no meio). */
export class LupaSuco {
  constructor(raio = 0.3) {
    this.g = grupo();
    this.ct = canvasTex(512, 512, () => {});
    const disco = malha(new THREE.CircleGeometry(raio, 48), new THREE.MeshBasicMaterial({ map: this.ct.tex, toneMapped: false, transparent: true }));
    disco.castShadow = false;
    this.g.add(disco);
    this.g.add(malha(new THREE.TorusGeometry(raio, raio * 0.06, 6, 40), mat('#2b2b2e', { rugosidade: 0.4, metal: 0.4 })));
    this.g.add(malha(new THREE.BoxGeometry(raio * 0.16, raio * 0.75, raio * 0.08), mat('#2b2b2e', { rugosidade: 0.4 }), [raio * 0.85, -raio * 1.05, 0], [0, 0, 0.6]));
    this.g.traverse((m) => { m.castShadow = false; });
    const r = rng(23);
    this.agua = Array.from({ length: 34 }, () => [r(), r(), r() * 6]);
    this.mio = Array.from({ length: 9 }, () => [0.15 + 0.7 * r(), 0.2 + 0.6 * r(), r() * 6]);
  }
  aplicar(k, t) {
    this.ct.redesenhar((x, w, h) => {
      x.save();
      x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.clip();
      x.fillStyle = '#d6f0ff'; x.fillRect(0, 0, w, h);
      // moléculas de água
      for (const [u, v, f] of this.agua) {
        const px = u * w + 6 * Math.sin(t * 1.3 + f), py = v * h + 6 * Math.cos(t * 1.1 + f);
        x.fillStyle = '#3f8fe0';
        x.beginPath(); x.arc(px, py, 11, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#ffffff';
        x.beginPath(); x.arc(px - 11, py - 8, 6, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.arc(px + 11, py - 8, 6, 0, Math.PI * 2); x.fill();
      }
      // mioglobina
      const n = Math.round(this.mio.length * clamp(k * 1.2));
      for (let i = 0; i < n; i++) {
        const [u, v, f] = this.mio[i];
        const px = u * w + 8 * Math.sin(t * 0.9 + f), py = v * h + 8 * Math.cos(t * 0.8 + f);
        x.fillStyle = '#c0182a'; x.strokeStyle = '#7a0a14'; x.lineWidth = 5;
        x.beginPath();
        for (let a = 0; a <= 12; a++) { const ang = (a / 12) * Math.PI * 2, rr = 34 + 6 * Math.sin(ang * 4 + f); x.lineTo(px + Math.cos(ang) * rr, py + Math.sin(ang) * rr); }
        x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#ffb02e';
        x.beginPath(); x.arc(px, py, 10, 0, Math.PI * 2); x.fill();
      }
      escreve(x, 'ÁGUA', w * 0.5, h * 0.16, 54, '#1f5fb0', '#ffffff', 900);
      if (k > 0.3) escreve(x, 'MIOGLOBINA', w * 0.5, h * 0.86, 50, '#b0101e', '#ffffff', 900);
      x.restore();
      x.lineWidth = 10; x.strokeStyle = '#1b1b1b';
      x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 5, 0, Math.PI * 2); x.stroke();
    });
  }
}

/** Gota de sangue (ícone). */
export function gotaSangue(tam = 0.14) {
  const ct = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#8a0a14'; x.strokeStyle = '#1b1b1b'; x.lineWidth = 9;
    x.beginPath();
    x.moveTo(w / 2, h * 0.06);
    x.bezierCurveTo(w * 0.62, h * 0.3, w * 0.86, h * 0.48, w * 0.84, h * 0.66);
    x.arc(w / 2, h * 0.66, w * 0.34, 0, Math.PI, false);
    x.bezierCurveTo(w * 0.14, h * 0.48, w * 0.38, h * 0.3, w / 2, h * 0.06);
    x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.beginPath(); x.ellipse(w * 0.38, h * 0.62, 14, 30, 0.4, 0, Math.PI * 2); x.fill();
  });
  return planoTex(ct, tam, tam);
}

/** Cartão do sal: bife cru (antes) ou dourado (depois) com sal por cima. */
export function cartaoSal(depois, larg = 0.34, alt = 0.26) {
  const ct = canvasTex(512, Math.round(512 * alt / larg), (x, w, h) => {
    painelBase(x, w, h);
    const r = rng(depois ? 31 : 37);
    const cx = w * 0.5, cy = h * 0.55, rx = w * 0.34, ry = h * 0.3;
    x.fillStyle = depois ? '#7c3b18' : '#c8323a';
    x.strokeStyle = depois ? '#4a2010' : '#8e1a24'; x.lineWidth = 7;
    x.beginPath();
    for (let a = 0; a <= 32; a++) { const ang = (a / 32) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang); x.lineTo(cx + Math.sign(c) * Math.abs(c) ** 0.74 * rx, cy + Math.sign(s) * Math.abs(s) ** 0.74 * ry); }
    x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = depois ? '#c98e55' : '#fbf1e2'; x.lineWidth = 8; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const y = cy - ry * 0.5 + i * ry * 0.45; x.beginPath(); x.moveTo(cx - rx * 0.6, y + 8); x.quadraticCurveTo(cx, y - 14, cx + rx * 0.5, y + 6); x.stroke(); }
    if (depois) { x.fillStyle = 'rgba(40,15,5,0.5)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(cx + (r() - 0.5) * rx * 1.6, cy + (r() - 0.5) * ry * 1.5, 4 + r() * 6, 0, Math.PI * 2); x.fill(); } }
    // sal
    for (let i = 0; i < 40; i++) {
      const px = cx + (r() - 0.5) * rx * 1.6, py = cy + (r() - 0.5) * ry * 1.4;
      x.fillStyle = '#ffffff'; x.strokeStyle = '#9aa4ae'; x.lineWidth = 2;
      x.save(); x.translate(px, py); x.rotate(r() * 2); x.beginPath(); x.rect(-5, -5, 10, 10); x.fill(); x.stroke(); x.restore();
    }
  });
  return planoTex(ct, larg, alt);
}

/** Seta dupla verde (a folga entre os bifes). Largura 1, deitada em x. */
export function setaDupla(larg = 0.1) {
  const ct = canvasTex(256, 96, (x, w, h) => {
    x.fillStyle = '#2fbf4f'; x.strokeStyle = '#0f5a22'; x.lineWidth = 6;
    x.beginPath();
    x.moveTo(6, h / 2); x.lineTo(54, 10); x.lineTo(54, h * 0.36); x.lineTo(w - 54, h * 0.36); x.lineTo(w - 54, 10); x.lineTo(w - 6, h / 2);
    x.lineTo(w - 54, h - 10); x.lineTo(w - 54, h * 0.64); x.lineTo(54, h * 0.64); x.lineTo(54, h - 10); x.closePath();
    x.fill(); x.stroke();
  });
  const m = planoTex(ct, larg, larg * 96 / 256);
  m.renderOrder = 9;
  return m;
}

// ================================================================ vinagre e manteiga
/** Garrafinha de vinagre (vidro claro, rótulo VINAGRE). Bico em (0, 0.2, 0); pegada em (0, 0.08, 0). */
export function vinagre() {
  const perfil = [[0, 0], [0.028, 0], [0.03, 0.004], [0.03, 0.12], [0.024, 0.14], [0.01, 0.17], [0.009, 0.2], [0, 0.2]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 14), mat('#e8f6ff', { rugosidade: 0.08, opacidade: 0.45, depthWrite: false, dupla: true }))]);
  g.add(malha(new THREE.CylinderGeometry(0.026, 0.026, 0.11, 12), mat('#f4eec4', { rugosidade: 0.2, opacidade: 0.85 }), [0, 0.06, 0]));
  const et = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f8fe0'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); escreve(x, 'VINAGRE', w / 2, h / 2 + 2, 50, '#1b1b1b', null, 900, w * 0.9); });
  g.add(malha(new THREE.CylinderGeometry(0.0312, 0.0312, 0.05, 16, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ map: et.tex, toneMapped: false, side: THREE.DoubleSide }), [0, 0.07, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 10), mat('#e8402f', { rugosidade: 0.4 }), [0, 0.205, 0]));
  g.traverse((m) => { m.castShadow = false; });
  return g;
}
/** Tablete de manteiga. set(derrete 0..1): encolhe e vira poça amarela. */
export function manteiga() {
  const cubo = malha(new THREE.BoxGeometry(0.04, 0.022, 0.03), mat('#ffe27a', { rugosidade: 0.4 }), [0, 0.011, 0]);
  const poca = malha(new THREE.CircleGeometry(0.05, 14).rotateX(-Math.PI / 2), matDin('#ffd84a', { rugosidade: 0.1, opacidade: 0.85, depthWrite: false }), [0, 0.001, 0]);
  poca.castShadow = false;
  poca.renderOrder = 6;
  const g = grupo([cubo, poca]);
  return {
    g,
    set(d) {
      d = clamp(d);
      cubo.visible = d < 0.97;
      cubo.scale.set(1 + 0.3 * d, Math.max(0.05, 1 - d), 1 + 0.3 * d);
      cubo.position.y = 0.011 * Math.max(0.05, 1 - d);
      poca.visible = d > 0.05;
      poca.scale.setScalar(0.3 + 0.9 * d);
      poca.material.opacity = 0.85 * Math.min(1, d * 2) * (1 - 0.5 * clamp((d - 0.8) * 5));
    },
  };
}

// ================================================================ poça no prato
/** Poça rasa (disco irregular). set(k, cor). */
export function poca(raio = 0.08, seed = 1) {
  const r = rng(seed);
  const pts = [];
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, d = raio * (0.8 + 0.3 * r()); pts.push(new THREE.Vector2(Math.cos(a) * d, Math.sin(a) * d)); }
  const geo = new THREE.ShapeGeometry(new THREE.Shape(pts));
  geo.rotateX(-Math.PI / 2);
  const m = matDin(CORBF.suco, { rugosidade: 0.08, opacidade: 0.92, depthWrite: false });
  const me = malha(geo, m);
  me.castShadow = false;
  me.renderOrder = 4;
  return { g: me, set(k, cor) { me.visible = k > 0.01; me.scale.setScalar(Math.max(0.01, k)); if (cor) m.color.copy(corDe(cor)); } };
}

// ================================================================ utensílios copiados
/** Faca de mesa: ponta na origem, lâmina em +y (fio em -x), cabo até 0,28. Pegada em (0, 0.23, 0). */
export function faca() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(-0.022, 0.03, -0.026, 0.07); s.lineTo(-0.026, 0.15); s.lineTo(0.004, 0.15); s.lineTo(0.004, 0.0); s.closePath();
  const g = grupo();
  g.add(malha(new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }), mat('#dfe5ec', { metal: 0.6, rugosidade: 0.25 }), [0.011, 0, -0.0015]));
  g.add(malha(new THREE.BoxGeometry(0.022, 0.13, 0.016), mat('#2b2b2e', { rugosidade: 0.6 }), [0, 0.215, 0]));
  return g;
}
/** Prato raso (Ep. 09), com a cor do friso. */
export function pratoRaso(R = 0.17, aro = '#2f8fe0') {
  const g = grupo([malha(new THREE.LatheGeometry([[0, 0], [R * 0.78, 0], [R * 0.95, 0.018], [R, 0.024], [R * 0.96, 0.024], [R * 0.76, 0.007], [0, 0.007]].map(([r, y]) => new THREE.Vector2(r, y)), 26), mat('#ffffff', { rugosidade: 0.3, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(R * 0.975, 0.003, 3, 30), mat(aro), [0, 0.024, 0], [Math.PI / 2, 0, 0]));
  return g;
}
/** Ícone da geladeira (Ep. 17). */
export function iconeGeladeira(larg = 0.2) {
  const ct = canvasTex(256, 320, (x, w, h) => {
    x.fillStyle = '#a7dcef'; x.strokeStyle = '#1b1b1b'; x.lineWidth = 10;
    x.beginPath(); x.roundRect(30, 10, w - 60, h - 20, 26); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(30, h * 0.36); x.lineTo(w - 30, h * 0.36); x.stroke();
    x.fillStyle = '#1b1b1b'; x.fillRect(52, h * 0.16, 12, 40); x.fillRect(52, h * 0.44, 12, 60);
    x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.lineCap = 'round';
    const cx = w * 0.58, cy = h * 0.66, r = 52;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      x.beginPath(); x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke();
    }
  });
  const m = planoTex(ct, larg, larg * 1.25);
  m.renderOrder = 10;
  return m;
}
