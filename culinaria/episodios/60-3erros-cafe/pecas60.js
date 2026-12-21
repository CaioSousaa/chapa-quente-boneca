// Ep. 60 (linha D, "3 erros no café"): peças do café coado. Tudo genérico, sem marca.
// Cópias diretas (sem dependência entre episódios): xicara (Ep. 58), capaApostila (Ep. 56), pilula (Ep. 54),
// ilha (Ep. 55, aqui sem cooktop). Novas: Jarra, Coador (inteiro e em corte), Chaleira, Pacote (abre e fecha,
// com prendedor), Armario (porta abre), colher de pó com monte, Medidor, Xicrinhas (grade de 270), CopoCorte
// (macro "dentro da xícara") e BarraAroma (contador de dias e barra de aroma).
// Cada objeto que vai na mão tem userData.pega (ponto local da pega) e, quando despeja, userData.bico.
import { THREE, mat, malha, grupo, torno, deformar } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

export const COR = {
  po: '#4a2c1a', poClaro: '#6b4127', agua: '#a9dcf2', cafe: '#3b2112', cafeForte: '#1a0d06', cafeFraco: '#b98a5a',
  caramelo: '#5a3418', papel: '#f3ead8', kraft: '#2b1a12', vidro: '#d8eef7',
};

// ================================================================ cópias
export function xicara() {
  const M = mat('#ffffff', { rugosidade: 0.3, dupla: true });
  const g = grupo([malha(new THREE.CylinderGeometry(0.042, 0.035, 0.075, 18, 1, true), M, [0, 0.0375, 0])]);
  g.add(malha(new THREE.CircleGeometry(0.035, 18).rotateX(-Math.PI / 2), M, [0, 0.001, 0]));
  g.add(malha(new THREE.TorusGeometry(0.022, 0.007, 6, 12, Math.PI), M, [0.046, 0.04, 0], [0, 0, -Math.PI / 2]));
  const liq = malha(new THREE.CircleGeometry(0.039, 18).rotateX(-Math.PI / 2), matDin(COR.cafe, { rugosidade: 0.08 }), [0, 0.06, 0]);
  g.add(liq);
  g.userData = { pega: [0.066, 0.04, 0], liq, cor: (c) => liq.material.color.set(c) };
  return g;
}

export function capaApostila(tex) {
  const g = grupo();
  const L = 0.64, A = 0.908;
  const sombra = malha(new THREE.PlaneGeometry(L + 0.06, A + 0.06), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthTest: false, depthWrite: false }), [0.018, -0.022, -0.002]);
  const borda = malha(new THREE.PlaneGeometry(L + 0.04, A + 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, depthWrite: false, transparent: true }), [0, 0, -0.001]);
  const capa = malha(new THREE.PlaneGeometry(L, A), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthTest: false, depthWrite: false, transparent: true }));
  [sombra, borda, capa].forEach((m, i) => { m.renderOrder = 20 + i; m.castShadow = false; g.add(m); });
  g.userData.larg = L + 0.04;
  return g;
}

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

/** Ilha da cozinha (Ep. 55) sem cooktop: só armário turquesa e tampo claro. Topo em y = A. */
export function ilha({ L = 1.8, P = 0.72, A = 0.92 } = {}) {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(L, A - 0.06, P - 0.04), mat('#33b5a5', { rugosidade: 0.6 }), [0, (A - 0.06) / 2, 0]));
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.BoxGeometry(L / 3 - 0.03, A - 0.2, 0.02), mat('#3fc7b6', { rugosidade: 0.55 }), [-L / 3 + (L / 3) * i, (A - 0.06) / 2, P / 2 - 0.01]));
  g.add(malha(new THREE.BoxGeometry(L + 0.04, 0.06, P + 0.04), mat('#f7f2ea', { rugosidade: 0.45 }), [0, A - 0.03, 0]));
  return g;
}

// ================================================================ jarra de vidro (recebe o café)
export class Jarra {
  constructor() {
    this.g = grupo();
    const VID = mat(COR.vidro, { rugosidade: 0.05, opacidade: 0.32, depthWrite: false, dupla: true });
    this.H = 0.17; this.R = 0.068;
    const corpo = malha(new THREE.CylinderGeometry(this.R, this.R * 0.95, this.H, 22, 1, true), VID, [0, this.H / 2, 0]);
    corpo.renderOrder = 8; corpo.castShadow = false;
    this.g.add(corpo);
    this.g.add(malha(new THREE.CylinderGeometry(this.R * 0.96, this.R * 0.96, 0.006, 22), mat('#cfe4ee', { opacidade: 0.5, depthWrite: false }), [0, 0.003, 0]));
    // alça preta
    this.g.add(malha(new THREE.TorusGeometry(0.045, 0.009, 6, 14, Math.PI), mat('#2b2b2b', { rugosidade: 0.5 }), [this.R + 0.005, this.H * 0.55, 0], [0, 0, -Math.PI / 2]));
    this.mLiq = matDin(COR.cafe, { rugosidade: 0.1, opacidade: 0.95 });
    this.liq = malha(new THREE.CylinderGeometry(this.R * 0.93, this.R * 0.9, 1, 22).translate(0, 0.5, 0), this.mLiq, [0, 0.006, 0]);
    this.liq.castShadow = false;
    this.g.add(this.liq);
    this.boca = [0, this.H, 0];
    this.nivel(0);
  }
  nivel(k, cor) {
    this.liq.visible = k > 0.005;
    this.liq.scale.y = Math.max(0.001, k * this.H * 0.85);
    if (cor) this.mLiq.color.set(cor);
  }
}

// ================================================================ coador: suporte + filtro de papel + pó + água
/**
 * Suporte plástico com aro e cone de papel. corte = true: metade do cone (a parte aberta para +z),
 * para o macro em corte. Topo do cone em y = H; ponta embaixo em y = 0 (o suporte fica entre 0 e 0,03).
 * po(k): camada de pó; agua(k, cor): água no cone (0 = vazio, 1 = até a borda); transborda(k).
 */
export class Coador {
  constructor({ corte = false } = {}) {
    this.g = grupo();
    this.H = 0.13; this.R = 0.075;
    const ini = corte ? -Math.PI / 2 : 0, arco = corte ? Math.PI : Math.PI * 2;
    // cone de papel (ponta para baixo)
    const papel = malha(new THREE.ConeGeometry(this.R, this.H, 26, 4, true, ini, arco).rotateX(Math.PI), mat(COR.papel, { rugosidade: 0.95, dupla: true }), [0, this.H / 2 + 0.012, 0]);
    this.g.add(papel);
    // suporte vermelho: aro em cima e anel embaixo, com cabo
    const PL = mat('#e8402f', { rugosidade: 0.45, dupla: true });
    if (!corte) {
      this.g.add(malha(new THREE.TorusGeometry(this.R + 0.006, 0.007, 6, 28), PL, [0, this.H + 0.012, 0], [Math.PI / 2, 0, 0]));
      this.g.add(malha(new THREE.TorusGeometry(this.R * 1.05, 0.012, 6, 26), PL, [0, 0.006, 0], [Math.PI / 2, 0, 0]));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const h = new THREE.Vector3(Math.cos(a) * (this.R + 0.004), this.H + 0.012, Math.sin(a) * (this.R + 0.004));
        const b = new THREE.Vector3(Math.cos(a) * 0.028, 0.012, Math.sin(a) * 0.028);
        const m = malha(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), PL);
        m.position.copy(h).add(b).multiplyScalar(0.5); m.scale.y = h.distanceTo(b);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), h.clone().sub(b).normalize());
        this.g.add(m);
      }
      this.g.add(malha(new THREE.BoxGeometry(0.06, 0.012, 0.02), PL, [-(this.R + 0.035), this.H + 0.008, 0]));
    }
    // pó: tronco de cone dentro do papel (do fundo até a altura hp)
    this.mPo = matDin(COR.po, { rugosidade: 1, dupla: corte });
    this.poM = malha(new THREE.ConeGeometry(1, 1, 26, 1, false, ini, arco).rotateX(Math.PI).translate(0, 0.5, 0), this.mPo);
    this.poM.castShadow = false;
    this.g.add(this.poM);
    // água: cone até a altura ha
    this.mAg = matDin(COR.agua, { rugosidade: 0.06, opacidade: 0.82, depthWrite: false, dupla: corte });
    this.agM = malha(new THREE.ConeGeometry(1, 1, 26, 1, false, ini, arco).rotateX(Math.PI).translate(0, 0.5, 0), this.mAg);
    this.agM.renderOrder = 7; this.agM.castShadow = false;
    this.g.add(this.agM);
    // grãos boiando (quando o jorro bate)
    this.boia = instanciado(new THREE.IcosahedronGeometry(1, 0), mat(COR.po, { rugosidade: 1 }), 30);
    this.g.add(this.boia);
    this.corte = corte;
    if (corte) {
      const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1, 1), new THREE.Vector2(-1, 1)]));
      this.fPo = malha(tri, this.mPo); this.fAg = malha(tri, this.mAg);
      this.fAg.renderOrder = 7; this.fPo.castShadow = this.fAg.castShadow = false;
      this.g.add(this.fPo, this.fAg);
    }
    this.topo = [0, this.H + 0.012, 0];
    this.ponta = [0, 0.012, 0];
    this.po(0.45); this.agua(0);
  }
  _cone(m, frac) {
    m.visible = frac > 0.01;
    const h = this.H * frac, r = this.R * frac * 0.97;
    m.scale.set(r, h, r);
    m.position.set(0, 0.012, 0);
  }
  _face(m, frac, z) {
    if (!m) return;
    m.visible = frac > 0.01;
    m.scale.set(this.R * frac * 0.97, this.H * frac, 1);
    m.position.set(0, 0.012, z);
  }
  po(k) { this.kPo = k; this._cone(this.poM, k); this._face(this.fPo, k, 0.002); }
  agua(k, cor) { this.kAg = k; this._cone(this.agM, Math.max(k, 0)); this._face(this.fAg, k, 0.001); if (cor) this.mAg.color.set(cor); }
  /** grãos boiando na superfície da água, mexidos pelo jorro (agita 0..1) */
  boiar(t, k, agita = 1) {
    const h = 0.012 + this.H * this.kAg, r = this.R * this.kAg * 0.9;
    for (let i = 0; i < 30; i++) {
      if (k < 0.02 || this.kAg < 0.15) { this.boia.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39996 + t * (0.8 + agita * 3) * (i % 2 ? 1 : -1);
      const rr = r * Math.sqrt(((i * 0.618) % 1));
      poe(this.boia, i, Math.cos(a) * rr, h + 0.002 + 0.004 * Math.sin(t * 9 + i) * agita, Math.sin(a) * rr, 0.0045 * k * (0.7 + 0.6 * Math.abs(ruido(i, 3))), undefined, undefined, qEuler(i, t * 2 + i, 0));
    }
    this.boia.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ chaleira (bico para -x, alça em cima/+x)
export function chaleira() {
  const g = grupo();
  const INOX = mat('#c9d0d8', { metal: 0.65, rugosidade: 0.28 });
  const corpo = torno([[0.001, 0], [0.075, 0.004], [0.088, 0.04], [0.082, 0.085], [0.055, 0.115], [0.03, 0.125], [0.001, 0.128]], 20);
  g.add(malha(corpo, INOX));
  g.add(malha(new THREE.SphereGeometry(0.014, 8, 6), mat('#2b2b2b'), [0, 0.132, 0]));
  // bico (pescoço de ganso): sai de baixo e sobe para -x
  const pts = [[-0.07, 0.03, 0], [-0.12, 0.06, 0], [-0.15, 0.11, 0], [-0.175, 0.14, 0]].map((p) => new THREE.Vector3(...p));
  const curva = new THREE.CatmullRomCurve3(pts);
  g.add(malha(new THREE.TubeGeometry(curva, 12, 0.009, 6, false), INOX));
  // alça preta em arco por cima
  const al = new THREE.CatmullRomCurve3([[0.07, 0.07, 0], [0.11, 0.14, 0], [0.06, 0.2, 0], [-0.01, 0.17, 0], [-0.03, 0.125, 0]].map((p) => new THREE.Vector3(...p)));
  g.add(malha(new THREE.TubeGeometry(al, 16, 0.011, 6, false), mat('#2b2b2b', { rugosidade: 0.5 })));
  g.userData = { pega: [0.06, 0.195, 0], bico: [-0.178, 0.143, 0] };
  return g;
}

// ================================================================ pacote de café (abre e fecha) e prendedor
/**
 * Pacote de papel escuro, sem marca: "CAFÉ / TORRADO E MOÍDO". aberto(k): 0 = boca enrolada para baixo e
 * presa com prendedor; 1 = boca aberta (aparece o pó). pega = meio do pacote; boca = centro da abertura.
 */
export class Pacote {
  constructor({ larg = 0.11, alt = 0.17, prof = 0.06 } = {}) {
    this.g = grupo();
    this.L = larg; this.A = alt; this.P = prof;
    const KR = mat(COR.kraft, { rugosidade: 0.75, dupla: true });
    const corpo = deformar(new THREE.BoxGeometry(larg, alt, prof, 3, 4, 2), (x, y, z) => {
      const b = Math.cos((y / alt) * Math.PI);
      return [x * (1 + 0.05 * b), y, z * (1 + 0.3 * b)];
    });
    this.g.add(malha(corpo, KR, [0, alt / 2, 0]));
    const ct = canvasTex(256, 300, (x, w, h) => {
      x.fillStyle = '#c8a061'; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 22); x.fill();
      escreve(x, 'CAFÉ', w / 2, h * 0.34, h * 0.2, '#2b1a12', null, 900);
      escreve(x, 'TORRADO', w / 2, h * 0.58, h * 0.1, '#2b1a12', null, 800);
      escreve(x, 'E MOÍDO', w / 2, h * 0.72, h * 0.1, '#2b1a12', null, 800);
      x.fillStyle = '#6b4127';
      for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(w * (0.36 + i * 0.14), h * 0.88, 13, 9, 0.4, 0, Math.PI * 2); x.fill(); }
    });
    const rot = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.8, alt * 0.62), new THREE.MeshStandardMaterial({ map: ct.tex, roughness: 0.7 }));
    rot.position.set(0, alt * 0.45, prof * 0.62 + 0.002);
    this.g.add(rot);
    // boca: dois painéis (frente e trás) com pivô no topo do corpo
    this.abas = [1, -1].map((s) => {
      const p = grupo([], [0, alt, s * prof * 0.42]);
      p.add(malha(new THREE.BoxGeometry(larg * 1.02, 0.06, 0.003), KR, [0, 0.03, 0]));
      this.g.add(p);
      return { p, s };
    });
    // dobra enrolada (quando fechado)
    this.rolo = malha(new THREE.CylinderGeometry(0.012, 0.012, larg * 1.02, 10).rotateZ(Math.PI / 2), KR, [0, alt + 0.01, 0]);
    this.g.add(this.rolo);
    // pó visível na boca aberta
    this.poTopo = malha(new THREE.BoxGeometry(larg * 0.95, 0.004, prof * 0.75), mat(COR.po, { rugosidade: 1 }), [0, alt - 0.012, 0]);
    this.g.add(this.poTopo);
    this.prendedor = prendedor();
    this.g.add(this.prendedor);
    this.g.userData = { pega: [0, alt * 0.5, prof * 0.5], boca: [0, alt + 0.03, 0] };
    this.aberto(0);
  }
  /** k 0..1; comPrendedor: mostra o prendedor fechando a dobra */
  aberto(k, comPrendedor = true) {
    k = clamp(k);
    for (const { p, s } of this.abas) { p.rotation.x = s * lerp(0, 0.45, k); p.visible = k > 0.15; p.scale.y = Math.max(0.01, k); }
    this.rolo.visible = k < 0.5;
    this.poTopo.visible = k > 0.4;
    this.prendedor.visible = comPrendedor && k < 0.35;
    this.prendedor.position.set(this.L * 0.18, this.A + 0.012, 0.005);
  }
}
export function prendedor() {
  const M = mat('#7cc46b', { rugosidade: 0.5 });
  const g = grupo([malha(new THREE.BoxGeometry(0.012, 0.06, 0.008), M, [0, 0, 0.007]), malha(new THREE.BoxGeometry(0.012, 0.06, 0.008), M, [0, 0, -0.007])]);
  g.add(malha(new THREE.TorusGeometry(0.008, 0.002, 4, 10), mat('#c9d0d8', { metal: 0.6 }), [0, 0.006, 0], [0, Math.PI / 2, 0]));
  return g;
}

// ================================================================ armário aéreo com porta (dobradiça à esquerda)
export class Armario {
  constructor({ L = 0.46, A = 0.5, P = 0.3 } = {}) {
    this.g = grupo();
    this.L = L; this.A = A; this.P = P;
    const AM = mat('#ffc94a', { rugosidade: 0.55 });
    const DENTRO = mat('#a8742a', { rugosidade: 0.9 });
    // caixa aberta na frente (+z): fundo, laterais, teto, piso e uma prateleira
    this.g.add(malha(new THREE.BoxGeometry(L, A, 0.02), DENTRO, [0, A / 2, -P / 2 + 0.01]));
    for (const s of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(0.02, A, P), AM, [s * (L / 2 - 0.01), A / 2, 0]));
    this.g.add(malha(new THREE.BoxGeometry(L, 0.02, P), AM, [0, A - 0.01, 0]));
    this.g.add(malha(new THREE.BoxGeometry(L, 0.02, P), AM, [0, 0.01, 0]));
    this.g.add(malha(new THREE.BoxGeometry(L - 0.04, 0.015, P - 0.03), AM, [0, A * 0.55, -0.01]));
    // porta com pivô na lateral esquerda
    this.porta = grupo([], [-L / 2, 0, P / 2 + 0.012]);
    this.porta.add(malha(new THREE.BoxGeometry(L, A, 0.02), mat('#ffd76e', { rugosidade: 0.5 }), [L / 2, A / 2, 0]));
    this.porta.add(malha(new THREE.SphereGeometry(0.016, 6, 4), mat('#ffffff'), [L - 0.05, A * 0.25, 0.018]));
    this.g.add(this.porta);
    this.piso = 0.02;           // y local do piso de dentro
    this.abre(0);
  }
  abre(k) { this.porta.rotation.y = -1.9 * clamp(k); }
}

// ================================================================ colher de sopa com monte de pó
export function colherPo() {
  const M = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 });
  const g = grupo([malha(new THREE.BoxGeometry(0.012, 0.13, 0.005), M, [0, 0.08, 0])]);
  g.add(malha(new THREE.SphereGeometry(0.022, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M, [0, 0, 0], [Math.PI, 0, 0], [1, 0.45, 1.3]));
  const monte = malha(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.po, { rugosidade: 1 }), [0, -0.001, 0]);
  g.add(monte);
  g.userData = { pega: [0, 0.135, 0], bico: [0, 0, 0] };
  /** k: 0 = vazia, 0,5 = nivelada (do mesmo jeito), 1 = montanha */
  g.userData.monte = (k) => {
    monte.visible = k > 0.03;
    const r = 0.0215 * Math.min(1, 0.35 + k * 1.3);
    monte.scale.set(r, 0.002 + 0.03 * Math.max(0, k - 0.45) + 0.004 * Math.min(k, 0.45) / 0.45, r * 1.28);
  };
  g.userData.monte(0.5);
  return g;
}

// ================================================================ jarra medidora de água (mesma água)
export function medidor() {
  const g = grupo();
  const VID = mat(COR.vidro, { rugosidade: 0.05, opacidade: 0.35, depthWrite: false, dupla: true });
  const c = malha(new THREE.CylinderGeometry(0.05, 0.045, 0.13, 18, 1, true), VID, [0, 0.065, 0]); c.renderOrder = 8; c.castShadow = false;
  g.add(c);
  const ag = malha(new THREE.CylinderGeometry(0.047, 0.044, 0.09, 18), mat(COR.agua, { rugosidade: 0.05, opacidade: 0.8, depthWrite: false }), [0, 0.047, 0]); ag.castShadow = false;
  g.add(ag);
  for (let i = 1; i <= 4; i++) g.add(malha(new THREE.BoxGeometry(0.02, 0.003, 0.002), mat('#e8402f'), [0, i * 0.025, 0.051]));
  g.add(malha(new THREE.BoxGeometry(0.03, 0.004, 0.003), mat('#ffd23f', { emissivo: '#ffd23f', brilho: 0.5 }), [0, 0.092, 0.052]));
  g.add(malha(new THREE.TorusGeometry(0.03, 0.007, 6, 12, Math.PI), VID, [0.056, 0.07, 0], [0, 0, -Math.PI / 2]));
  g.userData = { pega: [0.084, 0.07, 0] };
  return g;
}

// ================================================================ grade de xicrinhas (270)
/** Xicrinhas instanciadas: corpo branco e o café por cima, com cor de cada uma. set(fn) posiciona. */
export class Xicrinhas {
  constructor(cena, n = 270) {
    this.n = n;
    this.corpo = instanciado(new THREE.CylinderGeometry(1, 0.8, 1.1, 12), mat('#ffffff', { rugosidade: 0.35 }), n);
    this.liq = instanciado(new THREE.CylinderGeometry(0.92, 0.92, 0.05, 12), mat('#ffffff', { rugosidade: 0.15 }), n);
    this.asa = instanciado(new THREE.TorusGeometry(0.42, 0.12, 4, 8, Math.PI), mat('#ffffff', { rugosidade: 0.35 }), n);
    cena.add(this.corpo, this.liq, this.asa);
    // força de cada café (0 = quase transparente, 1 = quase preto), espalhada
    this.forca = Array.from({ length: n }, (_, i) => clamp(0.5 + 0.48 * ruido(i, 11) + 0.15 * ruido(i, 12)));
    const c = new THREE.Color();
    this.ordem = [...this.forca.keys()].sort((a, b) => this.forca[a] - this.forca[b]);
    this.rank = new Array(n); this.ordem.forEach((i, r) => { this.rank[i] = r; });
    for (let i = 0; i < n; i++) { c.set(corForca(this.forca[i])); this.liq.setColorAt(i, c); }
    this.liq.instanceColor.needsUpdate = true;
  }
  /** pos(i) -> [x,y,z] ou null; tam = raio da xicrinha */
  set(pos, tam) {
    for (let i = 0; i < this.n; i++) {
      const p = pos(i);
      if (!p) { this.corpo.setMatrixAt(i, ZERO); this.liq.setMatrixAt(i, ZERO); this.asa.setMatrixAt(i, ZERO); continue; }
      poe(this.corpo, i, p[0], p[1], p[2], tam, tam, tam, qEuler(Math.PI / 2 - 0.5, 0, 0));
      // o café: disco na boca, um pouco para a frente (a câmera olha de frente e de cima)
      poe(this.liq, i, p[0], p[1] + tam * 0.27, p[2] + tam * 0.5, tam * 0.9, tam, tam * 0.9, qEuler(Math.PI / 2 - 0.5, 0, 0));
      poe(this.asa, i, p[0] + tam * 0.98, p[1], p[2], tam, tam, tam, qEuler(0, 0, -Math.PI / 2));
    }
    for (const m of [this.corpo, this.liq, this.asa]) m.instanceMatrix.needsUpdate = true;
  }
  esconder() { this.set(() => null, 1); }
}
/** Cor do café pela força: 0 claro e ralo, 0,5 caramelo, 1 quase preto. */
export function corForca(f) {
  const a = new THREE.Color('#d9b48a'), b = new THREE.Color(COR.caramelo), c = new THREE.Color('#120804');
  return f < 0.5 ? a.lerp(b, f / 0.5).getStyle() : b.clone().lerp(c, (f - 0.5) / 0.5).getStyle();
}

// ================================================================ macro: xícara em corte com o café dissolvido
/**
 * Xícara grande cortada ao meio (parte aberta para +z) com o café (meio cilindro translúcido) e as bolinhas do
 * café dissolvido. set(t, forca, vis): forca 0..1 muda a cor e quantas bolinhas aparecem.
 */
export class CopoCorte {
  constructor(cena, R = 0.9, H = 1.2) {
    this.g = grupo();
    this.R = R; this.H = H;
    const BR = mat('#ffffff', { rugosidade: 0.35, dupla: true });
    this.g.add(malha(new THREE.CylinderGeometry(R, R * 0.85, H, 32, 1, true, -Math.PI / 2, Math.PI), BR, [0, H / 2, 0], [0, Math.PI, 0]));
    this.g.add(malha(new THREE.CircleGeometry(R * 0.85, 32, 0, Math.PI).rotateX(-Math.PI / 2), BR, [0, 0.01, 0], [0, Math.PI, 0]));
    // borda do corte (espessura da louça)
    for (const s of [-1, 1]) this.g.add(malha(new THREE.BoxGeometry(0.07, H, 0.02), BR, [s * R * 0.925, H / 2, 0]));
    this.mLiq = matDin(COR.cafe, { rugosidade: 0.1, opacidade: 0.55, depthWrite: false, dupla: true });
    const liq = malha(new THREE.CylinderGeometry(R * 0.96, R * 0.82, H * 0.82, 32, 1, false, -Math.PI / 2, Math.PI), this.mLiq, [0, H * 0.42, 0], [0, Math.PI, 0]);
    liq.renderOrder = 6; liq.castShadow = false;
    this.g.add(liq);
    this.bol = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#3a1d0c', { rugosidade: 0.4 }), 160);
    this.bol.renderOrder = 5;
    this.g.add(this.bol);
    cena.add(this.g);
  }
  set(t, forca, vis = 1) {
    this.g.visible = vis > 0.01;
    this.mLiq.color.set(corForca(forca));
    this.mLiq.opacity = lerp(0.35, 0.9, forca);
    const n = Math.round(lerp(10, 160, forca));
    for (let i = 0; i < 160; i++) {
      if (i >= n || vis < 0.01) { this.bol.setMatrixAt(i, ZERO); continue; }
      const a = Math.PI * (0.05 + 0.9 * ((i * 0.618) % 1));
      const r = this.R * 0.75 * Math.sqrt(((i * 0.377) % 1));
      const y = 0.08 + this.H * 0.72 * ((i * 0.271) % 1) + 0.03 * Math.sin(t * 1.6 + i);
      poe(this.bol, i, Math.cos(a) * r + 0.02 * Math.sin(t * 1.3 + i * 2), y, Math.sin(a) * r * 0.6 + 0.05, 0.03 * vis * (0.7 + 0.5 * Math.abs(ruido(i, 4))));
    }
    this.bol.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ barra de aroma com contador de dias (presa à tela)
export function barraAroma() {
  const larg = 0.6, alt = 0.24;
  const ct = canvasTex(768, Math.round((768 * alt) / larg), () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  let chave = '';
  m.userData.set = (dia, aroma) => {
    const k = `${dia}|${Math.round(aroma * 100)}`;
    if (k === chave) return;
    chave = k;
    ct.redesenhar((x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 26); x.fill();
      x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke();
      escreve(x, `DIA ${dia}`, w * 0.2, h * 0.52, h * 0.24, '#1b1b1b', null, 900, w * 0.3);
      const bx = w * 0.39, bw = w * 0.55, by = h * 0.52, bh = h * 0.34;
      escreve(x, 'AROMA', bx + bw / 2, h * 0.25, h * 0.17, '#6b4127', null, 900);
      x.fillStyle = '#eadfd2'; x.beginPath(); x.roundRect(bx, by - bh / 2, bw, bh, bh / 2); x.fill();
      x.fillStyle = aroma > 0.75 ? '#7a4a22' : '#b5793e';
      x.beginPath(); x.roundRect(bx, by - bh / 2, Math.max(bh, bw * aroma), bh, bh / 2); x.fill();
      x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.beginPath(); x.roundRect(bx, by - bh / 2, bw, bh, bh / 2); x.stroke();
    });
  };
  m.userData.set(1, 1);
  return m;
}

// ================================================================ card numerado da abertura (regra do usuário: capa dos "3 erros")
export function cardNumero(n, fundo) {
  const larg = 0.24, alt = 0.24;
  const { tex } = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.roundRect(30, 38, w - 44, h - 50, 70); x.fill();
    x.fillStyle = fundo; x.beginPath(); x.roundRect(16, 16, w - 44, h - 50, 70); x.fill();
    x.lineWidth = 20; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, String(n), (w - 28) / 2, (h - 34) / 2 + h * 0.04, h * 0.62, '#ffffff', '#1b1b1b', 900);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 14; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
