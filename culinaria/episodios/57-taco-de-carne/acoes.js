// Ep. 48 (linha C, duelo bolo de banana x churrasco): objetos e ações da receita "com capricho".
// CEREBRO CRIATIVO, 12/11/2026. Arquivo NOVO: não altera cena.js, duelo.js nem personagens.js.
// Tudo é função pura de t (dá para renderizar qualquer quadro isolado). Unidades em metros, mesma escala
// do Liquidificador/Forma do duelo.js. Cada objeto traz em userData:
//   pega: ponto local onde a mão segura;  bico: ponto local de onde sai o conteúdo (pó, líquido).
// Fio (líquido) e Queda (peças caindo) vêm do calmo.js; aqui ficam o que faltava.
import { THREE, mat, malha, grupo, deformar } from 'lowpoly';
import { clamp, lerp, entre, vaivem, saida, ruido } from 'anim';
import { canvasTex, escreve, instanciado, poe, ZERO, frac, qEuler, matDin } from './efeitos.js';
import { Queda } from './calmo.js';

const V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
const BOLA = new THREE.IcosahedronGeometry(1, 1);
const CUBO = new THREE.BoxGeometry(1, 1, 1);

function rotulo(larg, alt, desenhar, px = 256) {
  const ct = canvasTex(px, Math.round((px * alt) / larg), desenhar);
  return new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7 }));
}
const comPontos = (g, pega, bico) => { g.userData.pega = pega; g.userData.bico = bico; return g; };

// ================================================================ objetos
/** Pacote de farinha de papel, aberto em cima (dobra), faixa azul com "FARINHA". */
export function pacoteFarinha() {
  const g = grupo();
  const corpo = deformar(new THREE.BoxGeometry(0.11, 0.16, 0.07, 2, 3, 2), (x, y, z) => [x * (1 + 0.04 * Math.cos(y * 18)), y, z]);
  g.add(malha(corpo, mat('#f6f1e6', { rugosidade: 0.85 }), [0, 0.08, 0]));
  g.add(malha(new THREE.BoxGeometry(0.112, 0.012, 0.072), mat('#e9e2d2', { rugosidade: 0.9 }), [0, 0.162, 0])); // boca dobrada
  g.add(malha(new THREE.BoxGeometry(0.1, 0.01, 0.06), mat('#ffffff', { rugosidade: 1 }), [0, 0.158, 0])); // farinha na boca
  const r = rotulo(0.1, 0.07, (x, w, h) => {
    x.fillStyle = '#1f5fc4'; x.fillRect(0, 0, w, h);
    escreve(x, 'FARINHA', w / 2, h * 0.55, h * 0.42, '#ffffff', null, 900, w * 0.9);
  });
  r.position.set(0, 0.075, 0.0355); g.add(r);
  return comPontos(g, [0.065, 0.08, 0], [-0.04, 0.17, 0]);
}
/** Caixinha de leite com topo em telhado e bico no canto. */
export function caixaLeite() {
  const g = grupo([malha(new THREE.BoxGeometry(0.07, 0.15, 0.07), mat('#ffffff', { rugosidade: 0.6 }), [0, 0.075, 0])]);
  const tel = new THREE.CylinderGeometry(0.05, 0.05, 0.07, 3, 1); // prisma triangular deitado
  g.add(malha(tel, mat('#ffffff', { rugosidade: 0.6 }), [0, 0.165, 0], [0, 0, Math.PI / 2], [0.55, 1, 1]));
  g.add(malha(new THREE.CylinderGeometry(0.009, 0.009, 0.015, 8), mat('#1f5fc4'), [0.02, 0.19, 0.02]));
  const r = rotulo(0.066, 0.08, (x, w, h) => {
    x.fillStyle = '#2b7de0'; x.fillRect(0, h * 0.3, w, h * 0.45);
    escreve(x, 'LEITE', w / 2, h * 0.53, h * 0.26, '#ffffff', null, 900, w * 0.9);
  });
  r.position.set(0, 0.075, 0.0355); g.add(r);
  return comPontos(g, [0.045, 0.07, 0], [-0.03, 0.18, 0]);
}
/** Garrafa de óleo amarelo-clara com tampa vermelha e rótulo. */
export function garrafaOleo() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.032, 0.035, 0.17, 12), mat('#f3d36b', { rugosidade: 0.15, opacidade: 0.85 }), [0, 0.085, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.012, 0.03, 0.04, 12), mat('#f3d36b', { rugosidade: 0.15, opacidade: 0.85 }), [0, 0.19, 0]));
  g.add(malha(new THREE.CylinderGeometry(0.013, 0.013, 0.015, 10), mat('#d7261e'), [0, 0.215, 0]));
  const r = rotulo(0.06, 0.045, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); escreve(x, 'ÓLEO', w / 2, h * 0.55, h * 0.5, '#c27a00', null, 900, w * 0.9); });
  r.position.set(0, 0.08, 0.036); g.add(r);
  return comPontos(g, [0.04, 0.09, 0], [0, 0.22, 0]);
}
/** Pote de açúcar com montinho branco. */
export function poteAcucar() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.055, 0.045, 0.06, 14), mat('#e8eef4', { rugosidade: 0.3 }), [0, 0.03, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.05, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }), [0, 0.05, 0], undefined, [1, 0.4, 1]));
  return comPontos(g, [0, 0.03, 0], [0, 0.07, 0]);
}
/** Tablete de manteiga com papel dourado aberto. */
export function manteiga() {
  const g = grupo([malha(new THREE.BoxGeometry(0.08, 0.03, 0.045), mat('#f6dc7a', { rugosidade: 0.5 }), [0, 0.015, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.05, 0.032, 0.048), mat('#e0b84a', { rugosidade: 0.3, metal: 0.4 }), [0.018, 0.016, 0]));
  return comPontos(g, [0, 0.02, 0], [-0.04, 0.015, 0]);
}
/** Lata de fermento em pó (vermelha, tampa branca). */
export function lataFermento() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 14), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.035, 0])]);
  g.add(malha(new THREE.CylinderGeometry(0.031, 0.031, 0.01, 14), mat('#ffffff'), [0, 0.074, 0]));
  const r = rotulo(0.05, 0.03, (x, w, h) => { x.fillStyle = '#d7261e'; x.fillRect(0, 0, w, h); escreve(x, 'FERMENTO', w / 2, h * 0.55, h * 0.5, '#ffffff', null, 900, w * 0.92); });
  r.position.set(0, 0.035, 0.031); g.add(r);
  return comPontos(g, [0, 0.04, 0], [0, 0.08, 0]);
}
/** Colher de sopa de metal (cabo para +y; concha em 0). */
export function colherSopa() {
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
  const g = grupo([malha(new THREE.BoxGeometry(0.012, 0.13, 0.005), M, [0, 0.08, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.022, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M, [0, 0, 0], [Math.PI, 0, 0], [1, 0.45, 1.3]));
  return comPontos(g, [0, 0.13, 0], [0, 0, 0]);
}
/** Pincel de cozinha (cerdas para baixo). */
export function pincel() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.008, 0.01, 0.14, 8), mat('#b0702f'), [0, 0.1, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.03, 0.015, 0.012), mat('#c9d0d8', { metal: 0.5 }), [0, 0.03, 0]));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.03, 0.01), mat('#f2e6c8', { rugosidade: 1 }), [0, 0.008, 0]));
  return comPontos(g, [0, 0.14, 0], [0, 0, 0]);
}
/** Espátula de silicone vermelha. */
export function espatula() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 8), mat('#ffffff'), [0, 0.11, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.045, 0.055, 0.006), mat('#d7261e', { rugosidade: 0.5 }), [0, 0.02, 0]));
  return comPontos(g, [0, 0.16, 0], [0, 0, 0]);
}
/** Palito de dente/espeto (para testar o bolo). limpo(k): 1 = limpo, 0 = com massa. */
export function palito() {
  const g = grupo([malha(new THREE.CylinderGeometry(0.0025, 0.0015, 0.12, 6), mat('#e7cf9c'), [0, 0.06, 0])]);
  return comPontos(g, [0, 0.11, 0], [0, 0, 0]);
}
/** Faca de cozinha (lâmina para -y, no plano xy: de frente para a câmera com rotação 0). */
export function faca() {
  const g = grupo([malha(new THREE.BoxGeometry(0.02, 0.08, 0.016), mat('#1d1e22'), [0, 0.1, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.03, 0.11, 0.003), mat('#dfe5ea', { metal: 0.7, rugosidade: 0.2 }), [0.004, 0.005, 0]));
  return comPontos(g, [0, 0.1, 0], [0, -0.05, 0]);
}
/** Tomate com estrelinha verde. */
export function tomate(tam = 1) {
  const g = grupo([malha(new THREE.IcosahedronGeometry(0.035, 1), mat('#e23b2e', { rugosidade: 0.35 }), [0, 0.032, 0], undefined, [1, 0.85, 1])]);
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.BoxGeometry(0.018, 0.003, 0.006), mat('#3f8a2c'), [Math.cos(i * 1.26) * 0.007, 0.062, Math.sin(i * 1.26) * 0.007], [0, -i * 1.26, 0]));
  g.scale.setScalar(tam);
  return comPontos(g, [0, 0.03, 0], [0, 0.03, 0]);
}
/** Cebola com pontinha. */
export function cebola(tam = 1) {
  const g = grupo([malha(new THREE.IcosahedronGeometry(0.035, 1), mat('#d9b28a', { rugosidade: 0.5 }), [0, 0.033, 0], undefined, [1, 0.9, 1])]);
  g.add(malha(new THREE.ConeGeometry(0.01, 0.025, 6), mat('#b98a5e'), [0, 0.072, 0]));
  g.scale.setScalar(tam);
  return comPontos(g, [0, 0.03, 0], [0, 0.03, 0]);
}
/** Banana descascada inteira (para cair no copo). */
export function bananaDescascada() {
  const geo = deformar(new THREE.CylinderGeometry(0.016, 0.014, 0.16, 8, 6), (x, y, z) => [x + 0.25 * y * y, y, z]);
  const g = grupo([malha(geo, mat('#f6e7b0', { rugosidade: 0.6 }), [0, 0.08, 0])]);
  return comPontos(g, [0, 0.08, 0], [0, 0, 0]);
}

// ================================================================ ovo que quebra
/**
 * Ovo inteiro até tq; em tq a casca se abre em duas metades (0,25 s) e a gema + clara caem de A até B com
 * gravidade, achatando ao chegar (respingo). Antes de tq o ovo fica em posA(t) (ex.: na mão do boneco).
 */
export class Ovo {
  constructor(cena, tam = 1.6) {
    const CASCA = mat('#f3e3c6', { rugosidade: 0.6, dupla: true });
    const meia = new THREE.SphereGeometry(0.022, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    this.cima = malha(meia, CASCA, [0, 0, 0], undefined, [1, 1.35, 1]);
    this.baixo = malha(meia, CASCA, [0, 0, 0], [Math.PI, 0, 0], [1, 1.35, 1]);
    this.gema = malha(new THREE.SphereGeometry(0.012, 10, 8), mat('#ffb21f', { rugosidade: 0.25 }));
    this.clara = malha(new THREE.SphereGeometry(0.02, 10, 8), mat('#fffaf0', { rugosidade: 0.1, opacidade: 0.6, depthWrite: false }));
    this.clara.renderOrder = 7;
    for (const m of [this.cima, this.baixo]) m.scale.multiplyScalar(tam);
    this.gema.scale.setScalar(tam); this.clara.scale.setScalar(tam); this.tam = tam;
    cena.add(this.cima, this.baixo, this.gema, this.clara);
    this.g = 5.5;
  }
  /** posA: [x,y,z] ou função t -> [x,y,z] (onde o ovo está antes de quebrar). A = ponto da quebra; B = onde cai. */
  set(t, tq, posA, A, B, vis = 1) {
    const all = [this.cima, this.baixo, this.gema, this.clara];
    if (vis <= 0.01) { for (const m of all) m.visible = false; return; }
    if (t < tq) {
      const P = typeof posA === 'function' ? posA(t) : posA;
      this.cima.visible = this.baixo.visible = true; this.gema.visible = this.clara.visible = false;
      this.cima.position.set(...P); this.baixo.position.set(...P);
      this.cima.rotation.set(0, 0, 0); this.baixo.rotation.set(Math.PI, 0, 0);
      return;
    }
    const ab = saida(entre(t, tq, tq + 0.25));
    // metades se abrem para os lados e somem depois de 0,7 s
    const fora = t > tq + 0.7;
    this.cima.visible = this.baixo.visible = !fora;
    this.cima.position.set(A[0] - 0.025 * this.tam * ab, A[1] + 0.012 * ab, A[2]);
    this.cima.rotation.set(0, 0, 1.2 * ab);
    this.baixo.position.set(A[0] + 0.025 * this.tam * ab, A[1] - 0.004 * ab, A[2]);
    this.baixo.rotation.set(Math.PI, 0, -1.2 * ab);
    // conteúdo: cai a partir de tq + 0,08 s
    const dt = t - tq - 0.08, h = Math.max(0.02, A[1] - B[1]), dur = Math.sqrt((2 * h) / this.g);
    const u = dt / dur;
    const ok = dt > 0 && u < 1.6;
    this.gema.visible = this.clara.visible = ok;
    if (!ok) return;
    const k = clamp(u);
    const y = u < 1 ? A[1] - 0.5 * this.g * dt * dt : B[1];
    const x = lerp(A[0], B[0], k), z = lerp(A[2], B[2], k);
    const achata = u < 1 ? 1 : 1 - 0.6 * clamp((u - 1) / 0.6);
    const estica = u < 1 ? 1 + 0.6 * k : 1;
    const T = this.tam;
    this.gema.position.set(x, y + 0.004 * T, z); this.gema.scale.set(T / Math.sqrt(achata), T * achata * estica, T / Math.sqrt(achata));
    this.clara.position.set(x, y, z); this.clara.scale.set(1.2 * T / achata, 0.7 * T * achata * estica, 1.2 * T / achata);
  }
}

// ================================================================ pó caindo (farinha, açúcar, fermento) + nuvem
/** Fluxo contínuo de grãozinhos de A até B entre t0 e t1, e nuvem de pó que sobe de B enquanto cai. */
export class Po {
  constructor(cena, cor = '#ffffff', o = {}) {
    this.n = o.n ?? 70; this.nN = o.nuvem ?? 26;
    this.m = instanciado(BOLA, mat(cor, { rugosidade: 1 }), this.n);
    this.nv = instanciado(BOLA, mat(cor, { rugosidade: 1, opacidade: 0.55, depthWrite: false }), this.nN);
    this.nv.renderOrder = 7; this.m.castShadow = this.nv.castShadow = false;
    cena.add(this.m, this.nv);
  }
  /** A: bico (array ou função t), B: onde cai, tam: escala do grão (1 = farinha). */
  set(t, t0, t1, A, B, tam = 1, nuvemEm = null) {
    const g = 5.5;
    const C = nuvemEm ?? B;
    for (let i = 0; i < this.n; i++) {
      const te = t0 + (t1 - t0) * frac(i * 0.618) ;
      const dt = t - te;
      const Ae = typeof A === 'function' ? A(Math.min(t, te)) : A;
      const h = Math.max(0.02, Ae[1] - B[1]), dur = Math.sqrt((2 * h) / g);
      if (dt < 0 || dt > dur || te > t1) { this.m.setMatrixAt(i, ZERO); continue; }
      const u = dt / dur;
      const abre = 0.006 + 0.025 * u; // o fio de pó se abre ao cair
      const x = lerp(Ae[0], B[0], u) + ruido(i, 3) * abre, z = lerp(Ae[2], B[2], u) + ruido(i, 4) * abre;
      const y = Ae[1] - 0.5 * g * dt * dt;
      const s = 0.0065 * tam * (0.7 + 0.6 * Math.abs(ruido(i, 5)));
      poe(this.m, i, x, y, z, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
    // nuvem: cada puff nasce em B entre t0+0,1 e t1+0,1, sobe e cresce por 0,9 s
    for (let i = 0; i < this.nN; i++) {
      const te = t0 + 0.1 + (t1 - t0) * (i / this.nN);
      const u = (t - te) / 0.9;
      if (u <= 0 || u >= 1) { this.nv.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996;
      const r = 0.02 + 0.07 * saida(u);
      const s = 0.018 * tam * (0.6 + 1.6 * saida(u)) * Math.sin(Math.PI * u);
      poe(this.nv, i, C[0] + Math.cos(a) * r, C[1] + 0.01 + 0.09 * saida(u) * (0.6 + 0.4 * Math.abs(ruido(i, 6))), C[2] + Math.sin(a) * r, s);
    }
    this.nv.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ respingo (quando algo cai num líquido)
export class Respingo {
  constructor(cena, cor = '#f1d79a', n = 10) {
    this.n = n;
    this.m = instanciado(BOLA, mat(cor, { rugosidade: 0.2 }), n);
    cena.add(this.m);
  }
  /** eventos: [{ t, pos:[x,y,z], tam }] */
  set(t, eventos) {
    // reaproveita as mesmas instâncias: só o evento mais recente aparece
    let e = null;
    for (const ev of eventos) if (t >= ev.t && t < ev.t + 0.45) e = ev;
    for (let i = 0; i < this.n; i++) {
      if (!e) { this.m.setMatrixAt(i, ZERO); continue; }
      const u = (t - e.t) / 0.45, a = (i / this.n) * Math.PI * 2 + e.t;
      const T = e.tam ?? 1;
      poe(this.m, i, e.pos[0] + Math.cos(a) * 0.035 * T * saida(u), e.pos[1] + 0.05 * T * Math.sin(Math.PI * u), e.pos[2] + Math.sin(a) * 0.035 * T * saida(u), 0.006 * T * (1 - u));
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ massa girando no copo do liquidificador
/** Redemoinho na superfície da massa (funil + pedaços de banana girando). liq = Liquidificador do duelo.js. */
export class GiroMassa {
  constructor(liq) {
    this.liq = liq;
    // funil: a borda sobe acima da massa (visível pelo copo transparente) e gira
    this.funil = malha(new THREE.CylinderGeometry(0.074, 0.01, 0.06, 16, 1, true), mat('#e8c98a', { rugosidade: 0.35, dupla: true }));
    this.pedacos = instanciado(BOLA, mat('#f6e7b0', { rugosidade: 0.6 }), 8);
    // linhas de vibração (desenho) dos dois lados do copo
    this.linhas = [-1, 1].map((s) => {
      const g = grupo();
      for (let k = 0; k < 3; k++) g.add(malha(new THREE.BoxGeometry(0.006, 0.05, 0.006), mat('#1b1b1b'), [s * (0.12 + 0.02 * k), 0.25 + 0.05 * (k - 1), 0], [0, 0, s * 0.25]));
      liq.g.add(g); return g;
    });
    liq.g.add(this.funil, this.pedacos);
  }
  /** on 0..1 (liga/desliga com rampa), t em s. Vibra a base junto. */
  set(t, on) {
    const ok = on > 0.01 && this.liq.massa.visible;
    this.funil.visible = ok;
    const topo = this.liq.massa.position.y + this.liq.massa.scale.y / 2;
    if (ok) { this.funil.position.set(0, topo + 0.03 * on - 0.03, 0); this.funil.scale.set(1, on, 1); this.funil.rotation.y = t * 25; }
    for (let i = 0; i < 8; i++) {
      if (!ok) { this.pedacos.setMatrixAt(i, ZERO); continue; }
      const a = t * 18 + i * 0.8, r = 0.035 + 0.025 * (i % 3) / 2;
      poe(this.pedacos, i, Math.cos(a) * r, topo + 0.005 + 0.02 * on * (r / 0.06), Math.sin(a) * r, 0.01 * on);
    }
    this.pedacos.instanceMatrix.needsUpdate = true;
    this.linhas.forEach((g, k) => { g.visible = ok && Math.sin(t * 30 + k * 3) > -0.3; });
    this.liq.g.rotation.z = ok ? 0.015 * on * Math.sin(t * 90) : 0;
  }
}

// ================================================================ cortes, sal e brasa
/** Cubinhos (tomate/cebola picados) caindo da faca/tábua até a tigela. Use .set(t, t0, t1, A, B, tam) da Queda. */
export const cubinhos = (cena, cores, n = 16) => new Queda(cena, CUBO, mat('#ffffff', { rugosidade: 0.4 }), n, { cores, jit: 0.035 });
/** Sal grosso em chuva saindo dos dedos (cristais brancos). */
export const salGrosso = (cena, n = 30) => new Queda(cena, CUBO, mat('#ffffff', { rugosidade: 0.2 }), n, { jit: 0.05 });
/** Movimento da faca picando: devolve a posição da ponta em função de t (4 batidas/s) sobre `base`. */
export function batidaFaca(t, t0, t1, base, passo = 0.012) {
  if (t < t0 || t > t1) return [base[0], base[1] + 0.06, base[2]];
  const f = frac((t - t0) * 4);
  const sobe = f < 0.6 ? saida(f / 0.6) : 1 - vaivem((f - 0.6) / 0.4);
  const avanca = Math.floor((t - t0) * 4) * passo;
  return [base[0] - avanca, base[1] + 0.05 * (1 - sobe) + 0.005, base[2]];
}
/** Brasas: n carvões que vão de preto a vermelho vivo e depois ganham cinza por cima. k: 0 apagado, 1 brasa pronta. */
export class Brasas {
  constructor(cena, n = 14, area = [0.36, 0.2]) {
    this.n = n;
    this.mat = matDin('#2b2b2b', { rugosidade: 0.9 });
    this.cinza = mat('#c9c4bd', { rugosidade: 1 });
    this.g = grupo();
    this.pecas = [];
    for (let i = 0; i < n; i++) {
      const p = malha(new THREE.IcosahedronGeometry(0.022 + 0.008 * Math.abs(ruido(i, 2)), 0), this.mat, [ruido(i, 3) * area[0] / 2, 0.015, ruido(i, 4) * area[1] / 2], [i, i * 2, 0]);
      const c = malha(new THREE.IcosahedronGeometry(0.02, 0), this.cinza, [0, 0.008, 0], undefined, [1, 0.35, 1]);
      p.add(c); this.g.add(p); this.pecas.push(c);
    }
    cena.add(this.g);
  }
  set(t, k) {
    const quente = clamp(k * 1.6), cinza = clamp((k - 0.55) / 0.45);
    const pulso = 0.8 + 0.2 * Math.sin(t * 6);
    this.mat.color.set('#2b2b2b').lerp(new THREE.Color('#7a1d0a'), quente);
    this.mat.emissive.set('#ff4a12'); this.mat.emissiveIntensity = quente * pulso * 0.9;
    for (const c of this.pecas) { c.visible = cinza > 0.02; c.scale.set(cinza, 0.35 * cinza, cinza); }
  }
}
/** Chama do acendedor sólido: três línguas de fogo que tremulam. */
export class Chama {
  constructor(cena) {
    this.g = grupo();
    this.l = [0, 1, 2].map((i) => {
      const m = malha(new THREE.ConeGeometry(0.02, 0.07, 6), new THREE.MeshBasicMaterial({ color: i === 1 ? '#ffd23f' : '#ff7a1a', toneMapped: false, transparent: true, opacity: 0.9 }), [(i - 1) * 0.015, 0.035, 0]);
      this.g.add(m); return m;
    });
    cena.add(this.g);
  }
  set(t, vis) {
    this.g.visible = vis > 0.01;
    this.l.forEach((m, i) => { const s = vis * (0.8 + 0.3 * Math.sin(t * 17 + i * 2)); m.scale.set(s, s * (1 + 0.3 * Math.sin(t * 23 + i)), s); });
  }
}

// ================================================================ ajudantes de boneco (Politico)
/** Leva as duas mãos a pontos do MUNDO (null = repouso). i: 0 = mão esquerda do boneco (lado -x), 1 = direita. */
export function maosEm(pol, alvoA, alvoB) {
  pol.maos({ a: alvoA ? { mundo: alvoA } : null, b: alvoB ? { mundo: alvoB } : null });
}
/** Prende o objeto na mão i (posição do mundo), com o ponto `pega` do objeto na palma; rot opcional [x,y,z]. */
export function prender(obj, pol, i, rot = null) {
  const m = pol.mao(i), p = obj.userData.pega ?? [0, 0, 0];
  obj.updateMatrixWorld(true);
  if (rot) obj.rotation.set(...rot);
  V1.set(...p).multiply(obj.scale).applyEuler(obj.rotation);
  obj.position.set(m.x - V1.x, m.y - V1.y, m.z - V1.z);
}
/** Ponto do mundo do bico do objeto (para o Fio/Po saírem do lugar certo). */
export function bicoMundo(obj) {
  obj.updateMatrixWorld(true);
  return V2.set(...(obj.userData.bico ?? [0, 0, 0])).applyMatrix4(obj.matrixWorld).toArray();
}
/** Onde pôr a mão para que, com a rotação `rot`, o bico do objeto fique em `bicoAlvo` (fio/pó caem retos). */
export function maoParaBico(obj, rot, bicoAlvo) {
  const e = new THREE.Euler(...rot);
  const p = V1.set(...(obj.userData.pega ?? [0, 0, 0])).multiply(obj.scale).applyEuler(e);
  const b = V2.set(...(obj.userData.bico ?? [0, 0, 0])).multiply(obj.scale).applyEuler(e);
  return [bicoAlvo[0] - b.x + p.x, bicoAlvo[1] - b.y + p.y, bicoAlvo[2] - b.z + p.z];
}
/** Arco suave de A até B (levantar e levar), com altura extra no meio. */
export function arco(t, t0, t1, A, B, alt = 0.08) {
  const k = vaivem(entre(t, t0, t1));
  return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) + alt * Math.sin(Math.PI * k), lerp(A[2], B[2], k)];
}
/** Vira a cabeça do boneco para um ponto do mundo (k = 0..1 de intensidade; limites de 35° e 25°). */
export function olhar(pol, ponto, k = 1) {
  pol.g.updateMatrixWorld(true);
  const p = pol.corpo.worldToLocal(V1.set(...ponto)), c = pol.cab.g.position;
  const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z;
  const yaw = clamp(Math.atan2(dx, Math.max(0.05, dz)), -0.6, 0.6);
  const pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.45, 0.45);
  pol.cab.g.rotation.set(pitch * k, yaw * k, 0);
}

// ================================================================ copo do liquidificador solto (para levantar e derramar)
/**
 * Réplica do copo do Liquidificador (mesma medida, já na escala 1) com a massa dentro. Use na hora de derramar:
 * esconda o copo/massa do aparelho e mostre este na mão do boneco. nivel(k) 0..1; inclina com obj.rotation.z.
 * pega = alça (lado +x); bico = borda do lado -x.
 */
export class CopoLiq {
  constructor() {
    this.g = grupo();
    const copo = malha(new THREE.CylinderGeometry(0.085, 0.065, 0.3, 14, 1, true), mat('#e6f6ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }), [0, 0.15, 0]);
    copo.renderOrder = 6; copo.castShadow = false;
    this.g.add(copo);
    this.g.add(malha(new THREE.TorusGeometry(0.05, 0.01, 6, 10, Math.PI), mat('#2b2f36'), [0.09, 0.16, 0], [0, 0, -Math.PI / 2]));
    this.massa = malha(new THREE.CylinderGeometry(0.075, 0.064, 1, 14), mat('#f1d79a', { rugosidade: 0.5 }), [0, 0.01, 0]);
    this.g.add(this.massa);
    comPontos(this.g, [0.14, 0.16, 0], [-0.085, 0.3, 0]);
    this.nivel(0.7);
  }
  nivel(k) { const h = Math.max(0.002, 0.24 * clamp(k)); this.massa.scale.y = h; this.massa.position.y = 0.005 + h / 2; this.massa.visible = k > 0.01; }
}
