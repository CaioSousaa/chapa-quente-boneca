// Ferramentas da cena "calma" (v2, 05/11/2026), feitas para o Ep. 36 e para copiar nos próximos:
// - trilha(): chaves [t, valor] interpoladas por Hermite monotônica (PCHIP): passa pelas chaves sem
//   passar do ponto, para em cada chave repetida e nunca salta;
// - Camera: planos fixos com no máximo um empurrão lento dentro do plano, e troca por corte seco ou por
//   voo curto com easing in-out;
// - Tela: prende placas, insertos e cartões à câmera (posição em fração da tela) com escala suave;
// - Queda: peças que saem do recipiente uma a uma e caem em trajetória contínua até a panela;
// - Fio: fio de líquido cuja ponta desce do bico e cuja cauda solta no fim (nada aparece inteiro);
// - placaLinhas(): placa de medidas em que cada linha entra com fade e a caixa cresce suave.
// Tudo é função pura de t.
import { THREE, mat } from 'lowpoly';
import { clamp, entre, lerp, ruido } from 'anim';
import { instanciado, poe, qEuler, alinhar, canvasTex, escreve, matDin, ZERO, frac } from './efeitos.js';

/** Easing in-out cúbico. */
export const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
/** 0 antes de a, 1 depois de b, com easing in-out. */
export const S = (t, a, b) => io(entre(t, a, b));
/** Janela: sobe em [a, a+s], fica em 1 e desce em [b-s, b]. */
export const janela = (t, a, b, s = 0.3) => S(t, a, a + s) * (1 - S(t, b - s, b));
export const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const soma3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/**
 * Trilha por chaves [[t, v], ...] (v número ou array). Hermite monotônica por canal: suave, sem
 * passar do ponto; antes da primeira e depois da última chave fica parada.
 */
export function trilha(chaves) {
  const k = [...chaves].sort((a, b) => a[0] - b[0]);
  const n = k.length;
  const arr = Array.isArray(k[0][1]);
  const NC = arr ? k[0][1].length : 1;
  const ts = k.map((c) => c[0]);
  const v = k.map((c) => (arr ? c[1] : [c[1]]));
  const m = v.map(() => new Array(NC).fill(0));
  for (let ch = 0; ch < NC; ch++) {
    const d = [];
    for (let i = 0; i < n - 1; i++) d.push((v[i + 1][ch] - v[i][ch]) / Math.max(1e-6, ts[i + 1] - ts[i]));
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) continue;
      const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i];
      const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
      m[i][ch] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  const out = new Array(NC);
  return (t) => {
    if (n === 1 || t <= ts[0]) return arr ? [...v[0]] : v[0][0];
    if (t >= ts[n - 1]) return arr ? [...v[n - 1]] : v[n - 1][0];
    let i = 0;
    while (ts[i + 1] <= t) i++;
    const h = ts[i + 1] - ts[i];
    const u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (let ch = 0; ch < NC; ch++) out[ch] = h00 * v[i][ch] + h10 * h * m[i][ch] + h01 * v[i + 1][ch] + h11 * h * m[i + 1][ch];
    return arr ? [...out] : out[0];
  };
}

// ---------------------------------------------------------------- câmera em planos
const UP = new THREE.Vector3(0, 1, 0);
/** Enquadra `suj` visto de `pos`, com o sujeito em (tx, ty) da tela (0,0 = canto de cima à esquerda). */
export function enq(W, H, pos, suj, fov = 40, ty = 0.5, tx = 0.5) {
  const Pp = new THREE.Vector3(...pos), Sj = new THREE.Vector3(...suj);
  const f = Sj.clone().sub(Pp); const d = f.length(); f.normalize();
  const r = new THREE.Vector3().crossVectors(f, UP).normalize();
  const u = new THREE.Vector3().crossVectors(r, f);
  const hv = d * Math.tan((fov * Math.PI) / 360), hh = hv * (W / H);
  const alvo = Sj.clone().addScaledVector(u, -(0.5 - ty) * 2 * hv).addScaledVector(r, (0.5 - tx) * 2 * hh);
  return { pos: [...pos], alvo: alvo.toArray(), fov };
}
/** Órbita: distância, azimute (graus, + = câmera à direita) e elevação (graus) em volta do sujeito. */
export function orb(W, H, suj, dist, az, el, fov = 40, ty = 0.5, tx = 0.5) {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return enq(W, H, [suj[0] + dist * Math.sin(a) * Math.cos(e), suj[1] + dist * Math.sin(e), suj[2] + dist * Math.cos(a) * Math.cos(e)], suj, fov, ty, tx);
}
const lerpCam = (a, b, k) => ({ pos: mix3(a.pos, b.pos, k), alvo: mix3(a.alvo, b.alvo, k), fov: lerp(a.fov, b.fov, k) });
/**
 * Roteiro de planos: [{ t, de, ate?, voo? }]. `de` é o enquadramento no começo do plano e `ate` no fim
 * (o empurrão lento, com easing ao longo do plano todo). Sem `voo`, a troca é corte seco; com `voo`
 * (0,6 a 0,9 s), a câmera sai parada do fim do plano anterior e chega parada no começo deste.
 */
export function roteiroCamera(planos) {
  const p = [...planos].sort((a, b) => a.t - b.t);
  const fim = (i) => p[i].ate ?? p[i].de;
  return (t) => {
    let i = 0;
    while (i < p.length - 1 && p[i + 1].t <= t) i++;
    const s = p[i];
    const voo = s.voo ?? 0;
    if (voo > 0 && i > 0 && t < s.t + voo) return lerpCam(fim(i - 1), s.de, io((t - s.t) / voo));
    const prox = i < p.length - 1 ? p[i + 1].t : s.t + 4;
    return lerpCam(s.de, fim(i), io(entre(t, s.t + voo, prox)));
  };
}

// ---------------------------------------------------------------- coisas presas à tela
export class Tela {
  constructor(W, H) {
    this.W = W; this.H = H;
    this.cam = new THREE.PerspectiveCamera();
    this.q = new THREE.Quaternion();
    this.pos = new THREE.Vector3(); this.f = new THREE.Vector3(); this.r = new THREE.Vector3(); this.u = new THREE.Vector3();
    this.tv = 0; this.th = 0;
  }
  atualizar(c) {
    this.cam.position.set(...c.pos);
    this.cam.lookAt(...c.alvo);
    this.q.copy(this.cam.quaternion);
    this.pos.set(...c.pos);
    this.f.set(...c.alvo).sub(this.pos).normalize();
    this.r.crossVectors(this.f, UP).normalize();
    this.u.crossVectors(this.r, this.f);
    this.tv = Math.tan((c.fov * Math.PI) / 360);
    this.th = this.tv * (this.W / this.H);
  }
  /** Centro do objeto em (xf, yf) da tela, largura lf da tela para um objeto de largura `larg`, a d metros. */
  pin(obj, xf, yf, lf, larg, d = 0.5, esc = 1) {
    const x = (2 * xf - 1) * this.th * d, y = (1 - 2 * yf) * this.tv * d;
    obj.position.copy(this.pos).addScaledVector(this.f, d).addScaledVector(this.r, x).addScaledVector(this.u, y);
    obj.quaternion.copy(this.q);
    obj.scale.setScalar(Math.max(1e-4, ((lf * 2 * this.th * d) / larg) * esc));
  }
  /** Como pin, mas com entrada e saída em escala suave (0,35 s / 0,25 s). Devolve a escala (0..1). */
  janela(obj, t, de, ate, xf, yf, lf, larg, d = 0.5) {
    const k = de > t ? 0 : t < ate ? io(entre(t, de, de + 0.35)) : 1 - io(entre(t, ate, ate + 0.25));
    obj.visible = k > 0.002;
    if (obj.visible) this.pin(obj, xf, yf, lf, larg, d, k);
    return k;
  }
  /** Ponto do mundo -> fração da tela [x, y]. */
  naTela(p) {
    const v = new THREE.Vector3(...p).sub(this.pos);
    const z = v.dot(this.f);
    return [0.5 + v.dot(this.r) / (z * this.th) / 2, 0.5 - v.dot(this.u) / (z * this.tv) / 2];
  }
}

// ---------------------------------------------------------------- peças caindo
/**
 * n peças saem do recipiente uma a uma entre t0 e t1 (cada uma no seu instante), nascem pequenas no bico
 * e caem com gravidade até B (com espalhamento `jit`). Quem chega some: o conteúdo da panela cresce junto.
 */
export class Queda {
  constructor(cena, geo, material, n, o = {}) {
    this.n = n;
    this.o = { jit: 0.03, g: 5.5, esc: [1, 1, 1], ...o };
    this.m = instanciado(geo, material, n);
    this.m.castShadow = false;
    this.m.renderOrder = o.ordem ?? 0;
    if (o.cores) {
      const c = new THREE.Color();
      for (let i = 0; i < n; i++) { c.set(o.cores[i % o.cores.length]); this.m.setColorAt(i, c); }
    }
    cena.add(this.m);
  }
  /** A: [x,y,z] ou função do instante de saída; B: onde cai. */
  set(t, t0, t1, A, B, tam) {
    const { jit, g, esc } = this.o;
    for (let i = 0; i < this.n; i++) {
      const te = t0 + (t1 - t0) * clamp((i + 0.5 + 0.35 * ruido(i, 3)) / this.n);
      if (!(t >= te)) { this.m.setMatrixAt(i, ZERO); continue; }
      const Ae = typeof A === 'function' ? A(te) : A;
      const h = Math.max(0.02, Ae[1] - B[1]);
      const dur = Math.sqrt((2 * h) / g);
      const dt = t - te;
      const u = dt / dur;
      if (u >= 1) { this.m.setMatrixAt(i, ZERO); continue; }
      const bx = B[0] + ruido(i, 4) * jit, bz = B[2] + ruido(i, 5) * jit * 0.7;
      const ax = Ae[0] + ruido(i, 6) * 0.008, az = Ae[2] + ruido(i, 7) * 0.008;
      const x = lerp(ax, bx, u), z = lerp(az, bz, u);
      const y = Ae[1] - 0.5 * g * dt * dt;
      const s = tam * Math.min(1, dt / 0.06) * (0.85 + 0.3 * Math.abs(ruido(i, 8)));
      poe(this.m, i, x, y, z, s * esc[0], s * esc[1], s * esc[2], qEuler(i * 1.7 + dt * 7, i * 0.9, i * 2.3 + dt * 5));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
}

// ---------------------------------------------------------------- fio de líquido
const CIL = new THREE.CylinderGeometry(1, 1, 1, 10, 4, true).translate(0, 0.5, 0);
const GOTA = new THREE.IcosahedronGeometry(1, 1);
export class Fio {
  constructor(cena, cor, o = {}) {
    this.mt = matDin(cor, { rugosidade: 0.15, opacidade: o.opacidade ?? 0.92, depthWrite: false });
    this.m = new THREE.Mesh(CIL, this.mt);
    this.m.castShadow = false;
    this.m.visible = false;
    this.m.renderOrder = o.ordem ?? 6;
    this.gotas = instanciado(GOTA, this.mt, 8);
    this.gotas.renderOrder = this.m.renderOrder;
    cena.add(this.m, this.gotas);
  }
  /** A(t) bico (array ou função), B onde cai; o fio existe de t0 a t1 (+ o tempo da cauda cair). */
  set(t, t0, t1, A, B, r) {
    const q = 0.16;
    const on = t >= t0 && t <= t1 + q;
    this.m.visible = on;
    if (!on) { for (let i = 0; i < 8; i++) this.gotas.setMatrixAt(i, ZERO); this.gotas.instanceMatrix.needsUpdate = true; return; }
    const Ap = typeof A === 'function' ? A(t) : A;
    const uc = clamp((t - t0) / q), uk = clamp((t - t1) / q);
    const baixo = mix3(Ap, B, uc * uc), alto = mix3(Ap, B, uk * uk);
    const len = Math.hypot(baixo[0] - alto[0], baixo[1] - alto[1], baixo[2] - alto[2]);
    if (len < 1e-4) { this.m.visible = false; return; }
    alinhar(this.m, baixo, alto);
    const w = r * (1 + 0.1 * Math.sin(t * 37)) * Math.min(1, (t - t0) / 0.08 + 0.2);
    this.m.scale.set(w, len, w);
    const resp = uc >= 1 && uk < 1;
    for (let i = 0; i < 8; i++) {
      if (!resp) { this.gotas.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * 2.4 + i / 8);
      const a = i * 2.3;
      poe(this.gotas, i, B[0] + Math.cos(a) * f * 0.04, B[1] + Math.sin(Math.PI * f) * 0.025, B[2] + Math.sin(a) * f * 0.025, r * 0.9 * (1 - f));
    }
    this.gotas.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- placa de medidas linha por linha
/**
 * Placa com as linhas fixas. set(vis) com vis = array 0..1 por linha: a linha entra com fade e um leve
 * crescimento, e a caixa branca cresce suave até ela. o.vermelha: primeira linha em vermelho;
 * o.borda / o.faixa (cor da faixa da última linha que entrou).
 */
export function placaLinhas(linhas, o = {}) {
  const larg = o.larg ?? 0.5;
  const N = linhas.length;
  const lhM = o.lh ?? 0.085; // altura de cada linha (unidades do plano)
  const alt = 0.05 + lhM * N;
  const W = 768, H = Math.round((768 * alt) / larg);
  const pad = (0.025 / alt) * H, lh = (lhM / alt) * H;
  const ct = canvasTex(W, H, () => {});
  const desenha = (x, w, h, vis) => {
    const tot = vis.reduce((s, v) => s + clamp(v), 0);
    if (tot < 0.01) return;
    const hb = pad * 2 + lh * tot;
    x.fillStyle = '#ffffff';
    x.beginPath(); x.roundRect(8, 8, w - 16, hb - 16, Math.min(lh * 0.35, hb * 0.3)); x.fill();
    x.lineWidth = 12; x.strokeStyle = o.borda ?? '#1b1b1b'; x.stroke();
    let ult = -1;
    vis.forEach((v, i) => { if (v > 0.5) ult = i; });
    vis.forEach((v, i) => {
      const a = clamp(v);
      if (a < 0.02) return;
      const cy = pad + lh * (i + 0.5);
      x.save();
      x.globalAlpha = a;
      x.translate(w / 2, cy);
      const s = 0.85 + 0.15 * a;
      x.scale(s, s);
      if (i === ult && o.faixa !== false && (i > 0 || N === 1 || !o.vermelha)) {
        x.fillStyle = o.corFaixa ?? '#ffd23f';
        x.beginPath(); x.roundRect(-w * 0.45, -lh * 0.44, w * 0.9, lh * 0.88, lh * 0.2); x.fill();
      }
      escreve(x, linhas[i], 0, lh * 0.04, lh * (o.fonte ?? 0.6), i === 0 && o.vermelha ? '#e0261b' : '#1b1b1b', null, 900, w * 0.84);
      x.restore();
    });
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
  m.renderOrder = 12;
  m.castShadow = false;
  let chave = '';
  m.userData.larg = larg; m.userData.alt = alt;
  /** vis: array 0..1 (quantizado em 1/12 para não redesenhar à toa). */
  m.userData.set = (vis) => {
    const qv = vis.map((v) => Math.round(clamp(v) * 12) / 12);
    const k = qv.join(',');
    if (k === chave) return;
    chave = k;
    ct.redesenhar((x, w, h) => desenha(x, w, h, qv));
  };
  return m;
}
/** vis de cada linha a partir dos instantes de entrada (fade de 0,3 s). */
export const linhasEm = (t, tempos) => tempos.map((t0) => S(t, t0, t0 + 0.3));
