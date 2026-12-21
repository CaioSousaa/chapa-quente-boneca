// Ep. 55 (pastel de queijo, linha A): peças novas. Pastel em meia-lua que incha, murcha, abre e quebra
// (com o oco por dentro), massa que se abre e dobra, cubinhos de mussarela, frigideira funda com óleo,
// linha da metade, bolhas e respingos, tampa de vidro, bancada central (ilha) com uma boca de fogo e botão,
// chama no óleo, pedacinho de massa do teste, escumadeira, pano, prato com papel-toalha, jarra d'água,
// fatia de tomate, tigela, tábua e o fio de queijo. Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, frac, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const BOLA = new THREE.IcosahedronGeometry(1, 2);
const CUBO = new THREE.BoxGeometry(1, 1, 1);
const S01 = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export const COR = { cru: '#f1dcae', frito: '#e3962e', escuro: '#5a3214', queijo: '#fff1a8' };

/** Textura de pastel frito: bolhinhas mais claras e mais escuras. */
function texPastel() {
  const { tex } = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    const r = rng(55);
    for (let i = 0; i < 140; i++) {
      const cx = r() * w, cy = r() * h, rad = 3 + r() * 9;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        x.fillStyle = `rgba(255,236,190,${0.45 + 0.4 * r()})`; x.beginPath(); x.arc(cx + dx, cy + dy, rad, 0, Math.PI * 2); x.fill();
        x.strokeStyle = 'rgba(150,80,20,0.35)'; x.lineWidth = 1.5; x.stroke();
      }
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
const TEX = { p: null };

// ================================================================ pastel em meia-lua
/**
 * Meia-lua de raio R: a dobra (reta) fica no eixo x em z = 0 e a barriga vai para +z. Casca de cima e de baixo
 * com altura H·f(r, θ); borda com marcas de garfo; o oco escuro por dentro (aparece na mordida e quando abre).
 * aplicar({ H, frito 0..1, mordida (bool), abre 0..1 (a casca de cima levanta pela dobra), garfo 0..1,
 *           metade: 0 inteira | -1 só x<0 | 1 só x>0 (para quebrar) })
 */
export class Pastel {
  constructor(R = 0.085, o = {}) {
    this.R = R;
    this.metade = o.metade ?? 0;
    const g = (this.g = grupo());
    TEX.p ??= texPastel();
    const t = TEX.p.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.needsUpdate = true;
    this.m = new THREE.MeshStandardMaterial({ color: COR.cru, map: t, roughness: 0.55, side: THREE.DoubleSide });
    this.mDentro = new THREE.MeshStandardMaterial({ color: '#f7e2b0', roughness: 0.8, side: THREE.DoubleSide });
    const SR = 12, ST = 28;
    const th0 = this.metade > 0 ? 0 : this.metade < 0 ? Math.PI / 2 : 0;
    const th1 = this.metade > 0 ? Math.PI / 2 : Math.PI;
    this.par = [];
    for (let i = 0; i <= SR; i++) for (let j = 0; j <= ST; j++) this.par.push([i / SR, lerp(th0, th1, j / ST)]);
    const idx = [];
    for (let i = 0; i < SR; i++) for (let j = 0; j < ST; j++) { const a = i * (ST + 1) + j, b = a + ST + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const mk = () => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(this.par.length * 3), 3)); const uv = []; for (const [r, th] of this.par) uv.push(0.5 + 0.5 * r * Math.cos(th), 0.5 * r * Math.sin(th)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); return ge; };
    this.geoTopo = mk(); this.geoBase = mk(); this.geoDentro = mk();
    // a casca de cima tem pivô na dobra (para abrir)
    this.tampa = grupo();
    this.topo = malha(this.geoTopo, this.m); this.tampa.add(this.topo);
    this.base = malha(this.geoBase, this.m);
    this.dentro = malha(this.geoDentro, this.mDentro);
    g.add(this.tampa, this.base, this.dentro);
    // oco escuro (só aparece pela mordida ou pela casca aberta)
    this.oco = malha(BOLA, mat('#6b4018', { rugosidade: 1 }), [0, 0.0, R * 0.42], undefined, [R * 0.55, R * 0.05, R * 0.3]);
    this.oco.castShadow = false;
    g.add(this.oco);
    // borda frisada (só na curva) e marcas de garfo
    const pts = [];
    for (let j = 0; j <= 40; j++) { const th = lerp(th0, th1, j / 40); pts.push(new THREE.Vector3(Math.cos(th) * R * 0.985, 0, Math.sin(th) * R * 0.985)); }
    const curva = new THREE.CatmullRomCurve3(pts);
    this.borda = malha(new THREE.TubeGeometry(curva, 40, R * 0.075, 6, false), this.m, [0, 0, 0], undefined, [1, 0.45, 1]);
    g.add(this.borda);
    this.nM = 18;
    this.marcas = instanciado(CUBO, mat('#a5651f', { rugosidade: 0.7 }), this.nM);
    g.add(this.marcas);
    this.th0 = th0; this.th1 = th1;
    this.estado = '';
    this.aplicar({});
  }
  f(r, th) { return Math.pow(Math.max(0, Math.sin(th)), 0.55) * Math.pow(Math.max(0, 4 * r * (1 - r)), 0.6) * (this.metade ? 1 : 1); }
  aplicar(e = {}) {
    const H = e.H ?? 0.024, R = this.R;
    const mordida = !!e.mordida;
    const chave = `${H.toFixed(4)}|${mordida}`;
    if (chave !== this.estado) {
      this.estado = chave;
      const pt = this.geoTopo.attributes.position, pb = this.geoBase.attributes.position, pd = this.geoDentro.attributes.position;
      const C = [0, R], b = R * 0.42;
      this.par.forEach(([r, th], k) => {
        let x = R * r * Math.cos(th), z = R * r * Math.sin(th);
        const f = this.f(r, th);
        if (mordida) {
          const dx = x - C[0], dz = z - C[1], d = Math.hypot(dx, dz);
          if (d < b) { const s = b / Math.max(1e-4, d); x = C[0] + dx * s; z = C[1] + dz * s; if (z > C[1]) z = C[1] - (z - C[1]); }
        }
        pt.setXYZ(k, x, H * f + 0.0015, z);
        pb.setXYZ(k, x, -0.3 * H * f - 0.0015, z);
        pd.setXYZ(k, x, -0.3 * H * f + 0.0008, z);
      });
      for (const ge of [this.geoTopo, this.geoBase, this.geoDentro]) { ge.attributes.position.needsUpdate = true; ge.computeVertexNormals(); ge.computeBoundingSphere(); }
      this.oco.scale.set(R * 0.5, Math.max(0.002, H * 0.45), R * 0.28);
      this.oco.position.set(0, H * 0.2, R * 0.45);
      // a borda acompanha a mordida: some no meio da curva
      this.borda.visible = !mordida;
    }
    const fr = clamp(e.frito ?? 0), esc = clamp(e.escuro ?? 0);
    this.m.color.set(COR.cru).lerp(C1.set(COR.frito), fr).lerp(C2.set(COR.escuro), esc);
    this.m.map.repeat.set(3, 3);
    this.m.map.offset.set(0, 0);
    this.m.map.needsUpdate = false;
    this.m.emissive.set('#000000');
    // bolhinhas só no frito
    this.m.map = fr > 0.05 ? this.m.map : this.m.map;
    const ab = clamp(e.abre ?? 0);
    this.tampa.rotation.set(-1.9 * ab, 0, 0);
    this.dentro.visible = ab > 0.01 || mordida;
    this.oco.visible = mordida || ab > 0.01 ? !(ab > 0.01) : false;
    // marcas de garfo (aparecem em volta conforme o garfo passa)
    const gf = clamp(e.garfo ?? 0);
    for (let i = 0; i < this.nM; i++) {
      const u = (i + 0.5) / this.nM;
      if (u > gf || mordida) { this.marcas.setMatrixAt(i, ZERO); continue; }
      const th = lerp(this.th0, this.th1, u);
      poe(this.marcas, i, Math.cos(th) * R * 0.96, 0.002, Math.sin(th) * R * 0.96, R * 0.012, R * 0.02, R * 0.13, qEuler(0, -th, 0, 'XYZ', Q1));
    }
    this.marcas.instanceMatrix.needsUpdate = true;
  }
  /** pega no mundo: o ponto da barriga (onde a mão segura) */
  pega() { this.g.updateMatrixWorld(true); return this.g.localToWorld(new THREE.Vector3(0, 0.01, this.R * 0.5)).toArray(); }
}

// ================================================================ massa: disco que abre e dobra
/** Disco de massa (raio R) em duas metades: a de baixo (z ≥ 0) fica; a de cima (z ≤ 0) gira pela dobra. dobra: 0 aberto, 1 dobrado. */
export class Massa {
  constructor(R = 0.105) {
    this.R = R;
    const g = (this.g = grupo());
    const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 220; i++) { x.fillStyle = `rgba(255,255,255,${0.5 * r()})`; x.fillRect(r() * w, r() * h, 2, 2); x.fillStyle = `rgba(190,150,90,${0.12 * r()})`; x.fillRect(r() * w, r() * h, 3, 3); } });
    this.m = new THREE.MeshStandardMaterial({ color: COR.cru, map: tex, roughness: 0.85, side: THREE.DoubleSide });
    const meia = (a0) => { const ge = new THREE.CylinderGeometry(R, R, 0.004, 40, 1, false, a0, Math.PI); return ge; };
    // Cylinder: x = r sin(θ), z = r cos(θ). θ ∈ [-π/2, π/2] → z ≥ 0 (baixo); θ ∈ [π/2, 3π/2] → z ≤ 0 (cima)
    this.baixo = malha(meia(-Math.PI / 2), this.m, [0, 0.002, 0]);
    this.cima = grupo([malha(meia(Math.PI / 2), this.m, [0, 0.002, 0])]);
    g.add(this.baixo, this.cima);
    this.aplicar({ dobra: 0 });
  }
  /** dobra 0..1; alt: altura do recheio (a metade de cima pousa por cima) */
  aplicar(e = {}) {
    const k = clamp(e.dobra ?? 0);
    this.cima.rotation.set(Math.PI * k, 0, 0);
    this.cima.position.y = (e.alt ?? 0.006) * Math.sin(Math.PI * 0.5 * k) + 0.002 * k;
    this.m.color.set(COR.cru).lerp(C1.set(COR.frito), clamp(e.frito ?? 0));
  }
}

// ================================================================ cubinhos de mussarela
/** Até n cubinhos em posições locais do disco. modo: 'um' | 'beirada' | 'meio' | 'nada'; vis 0..1 (quantos já caíram). */
export class Queijos {
  constructor(R = 0.105, n = 70) {
    this.n = n; this.R = R;
    this.g = grupo();
    this.m = instanciado(new THREE.BoxGeometry(1, 1, 1), mat(COR.queijo, { rugosidade: 0.45 }), n, true);
    this.g.add(this.m);
    const r = rng(17);
    this.p = Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      return { a, d, rot: [r() * 0.6, r() * 3, r() * 0.6], h: r(), s: 0.85 + 0.3 * r(), i };
    });
  }
  /** queda: (i) => 0..1 (0 = no alto, 1 = pousado) para animar a chegada; padrão: todos pousados */
  aplicar(modo, t = 0, queda = null, alto = 0.35) {
    const R = this.R, L = 0.0095;
    this.p.forEach((p, i) => {
      let x, y, z, on = true;
      if (modo === 'um') { on = i === 0; x = 0; z = 0; y = L / 2; }
      else if (modo === 'beirada') { on = i < 62; const d = Math.pow(p.d, 0.55) * (R + 0.006); x = Math.cos(p.a) * d; z = Math.sin(p.a) * d; y = L / 2 + (i % 3) * 0.004; }
      else if (modo === 'meio') { on = i < 44; const d = p.d * R * 0.42; x = Math.cos(p.a) * d * 1.3; z = R * 0.4 + Math.sin(p.a) * d * 0.6; y = L / 2 + 0.018 * (1 - p.d) * p.h + (i % 4) * 0.003; }
      else on = false;
      if (!on) { this.m.setMatrixAt(i, ZERO); return; }
      const k = queda ? clamp(queda(i)) : 1;
      if (k <= 0) { this.m.setMatrixAt(i, ZERO); return; }
      const yy = y + (1 - k * k) * alto;
      poe(this.m, i, x, yy, z, L * p.s, L * p.s, L * p.s, qEuler(p.rot[0] + (1 - k) * 4, p.rot[1], p.rot[2], 'XYZ', Q1));
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ frigideira funda com óleo
export class Frigideira55 {
  constructor() {
    const R = (this.R = 0.13), A = (this.A = 0.06);
    const g = (this.g = grupo());
    const perfil = [[0, 0], [R - 0.025, 0], [R, A], [R - 0.006, A + 0.003], [R - 0.031, 0.008], [0, 0.008]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 36), mat('#2b2e33', { rugosidade: 0.45, metal: 0.25, dupla: true })));
    g.add(malha(new THREE.CircleGeometry(R - 0.031, 36).rotateX(-Math.PI / 2), mat('#3a3e45', { rugosidade: 0.5 }), [0, 0.0085, 0]));
    this.cabo = grupo([], [0, A * 0.75, 0]);
    this.cabo.add(malha(new THREE.BoxGeometry(0.028, 0.02, 0.22), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.01, R + 0.1], [0.1, 0, 0]));
    g.add(this.cabo);
    // óleo (disco que sobe) e a linha pontilhada da metade
    this.mOleo = matDin('#f2c43a', { rugosidade: 0.06, opacidade: 0.62, emissivo: '#5a3a00', brilho: 0.25, depthWrite: false, liso: true });
    this.oleo = malha(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.mOleo);
    this.oleo.renderOrder = 6; this.oleo.castShadow = false;
    g.add(this.oleo);
    this.nP = 26;
    this.pontos = instanciado(CUBO, mat('#ffffff', { emissivo: '#ffffff', brilho: 0.6 }), this.nP);
    g.add(this.pontos);
    this.nB = 40;
    this.bolhas = instanciado(BOLA, matDin('#fff6d0', { rugosidade: 0.1, opacidade: 0.85, depthWrite: false }), this.nB);
    this.bolhas.renderOrder = 7;
    g.add(this.bolhas);
    this.setOleo(0.5); this.setPontos(0);
  }
  /** nível 0..1 da altura interna */
  setOleo(k) {
    k = clamp(k);
    this.nivel = 0.009 + (this.A - 0.012) * k;
    this.oleo.visible = k > 0.01;
    const r = lerp(this.R - 0.031, this.R - 0.004, (this.nivel - 0.009) / (this.A - 0.009));
    this.oleo.scale.set(r, 1, r); this.oleo.position.y = this.nivel;
  }
  /** a linha pontilhada da metade (0..1 de opacidade/tamanho) */
  setPontos(k) {
    const yh = 0.009 + (this.A - 0.012) * 0.5, r = lerp(this.R - 0.031, this.R - 0.004, (yh - 0.009) / (this.A - 0.009)) - 0.002;
    for (let i = 0; i < this.nP; i++) {
      const a = (i / this.nP) * Math.PI * 2;
      if (k < 0.01) { this.pontos.setMatrixAt(i, ZERO); continue; }
      poe(this.pontos, i, Math.cos(a) * r, yh, Math.sin(a) * r, 0.012 * k, 0.003, 0.004, qEuler(0, -a + Math.PI / 2, 0, 'XYZ', Q1));
    }
    this.pontos.instanceMatrix.needsUpdate = true;
  }
  /** bolhas em volta de centros (local): lista de [x, z, raio, intensidade] */
  setBolhas(t, focos) {
    for (let i = 0; i < this.nB; i++) {
      const fo = focos.length ? focos[i % focos.length] : null;
      if (!fo || fo[3] < 0.02) { this.bolhas.setMatrixAt(i, ZERO); continue; }
      const f = frac(t * (1.6 + 0.7 * Math.abs(ruido(i, 3))) + i * 0.37);
      const a = i * 2.39 + t * 0.6, rr = fo[2] * (1.05 + 0.5 * f);
      poe(this.bolhas, i, fo[0] + Math.cos(a) * rr, this.nivel + 0.002 + 0.006 * Math.sin(Math.PI * f), fo[1] + Math.sin(a) * rr, 0.0045 * fo[3] * (1 - f * 0.6));
    }
    this.bolhas.instanceMatrix.needsUpdate = true;
  }
  /** giro do cabo em torno do centro (0 = para +z, fora da bancada) */
  setCabo(a) { this.cabo.rotation.y = a; }
  /** onde a mão segura o cabo (meio do cabo) */
  pegaCabo() { this.cabo.updateMatrixWorld(true); return this.cabo.localToWorld(new THREE.Vector3(0, 0.03, this.R + 0.13)).toArray(); }
}

/** Tampa de vidro da frigideira (pegador em cima). */
export function tampaVidro(R = 0.135) {
  const g = grupo();
  const v = malha(new THREE.SphereGeometry(R, 28, 6, 0, Math.PI * 2, 0, 0.42), matDin('#dff3ff', { rugosidade: 0.05, opacidade: 0.35, dupla: true, depthWrite: false }), [0, -R * Math.cos(0.42), 0]);
  v.renderOrder = 8; v.castShadow = false; g.add(v);
  g.add(malha(new THREE.TorusGeometry(R, 0.006, 5, 32), mat('#3a3d44', { rugosidade: 0.5 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  const hp = R * (1 - Math.cos(0.42));
  g.add(malha(new THREE.CylinderGeometry(0.016, 0.02, 0.024, 12), mat('#1d1e22', { rugosidade: 0.6 }), [0, hp + 0.012, 0]));
  g.userData.pega = [0, hp + 0.026, 0];
  return g;
}

// ================================================================ bancada central com uma boca de fogo
const Q2 = new THREE.Quaternion();
export function ilha({ L = 1.8, P = 0.72, A = 0.92, boca = [0.48, -0.12], botaoXZ = [0.66, -0.32] } = {}) {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(L, A - 0.06, P - 0.04), mat('#33b5a5', { rugosidade: 0.6 }), [0, (A - 0.06) / 2, 0]));
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.BoxGeometry(L / 3 - 0.03, A - 0.2, 0.02), mat('#3fc7b6', { rugosidade: 0.55 }), [-L / 3 + (L / 3) * i, (A - 0.06) / 2, P / 2 - 0.01]));
  g.add(malha(new THREE.BoxGeometry(L + 0.04, 0.06, P + 0.04), mat('#f7f2ea', { rugosidade: 0.45 }), [0, A - 0.03, 0]));
  // cooktop: vidro preto, queimador, grade
  const bx = boca[0], bz = boca[1];
  g.add(malha(new THREE.BoxGeometry(0.46, 0.008, 0.46), mat('#1b1d21', { rugosidade: 0.15, metal: 0.2 }), [bx, A + 0.004, bz]));
  g.add(malha(new THREE.CylinderGeometry(0.075, 0.08, 0.012, 16), mat('#3a3c40', { rugosidade: 0.4 }), [bx, A + 0.014, bz]));
  const grade = grupo([], [bx, A + 0.03, bz]);
  const PRETO = mat('#24262a', { rugosidade: 0.6 });
  grade.add(malha(new THREE.BoxGeometry(0.4, 0.016, 0.018), PRETO), malha(new THREE.BoxGeometry(0.018, 0.016, 0.4), PRETO));
  grade.add(malha(new THREE.TorusGeometry(0.17, 0.008, 4, 22), PRETO, [0, 0, 0], [Math.PI / 2, 0, 0]));
  g.add(grade);
  // botão no tampo, do lado de quem cozinha (-z)
  const botao = grupo([], [botaoXZ[0], A + 0.012, botaoXZ[1]]);
  botao.add(malha(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 12), PRETO));
  const marca = malha(new THREE.BoxGeometry(0.008, 0.032, 0.03), mat('#e8402f'), [0, 0.003, 0.015]);
  botao.add(marca);
  g.add(botao);
  // chamas
  const mChama = mat('#1d5ae0', { emissivo: '#3f8cff', brilho: 0.95, rugosidade: 1 });
  const mMiolo = mat('#c8ecff', { emissivo: '#a8e2ff', brilho: 0.9, rugosidade: 1 });
  const cone = new THREE.ConeGeometry(0.018, 0.06, 5).translate(0, 0.03, 0);
  const fora = instanciado(cone, mChama, 14), dentro = instanciado(cone, mMiolo, 14);
  g.add(fora, dentro);
  function setFogo(nivel, t, azul = true) {   // Ep. 74: azul=false deixa só o botão girar (as chamas em camadas vêm de FogoBoca)
    const on = nivel > 0.01 && azul;
    const r0 = lerp(0.112, 0.138, nivel), h = lerp(0.35, 1.25, nivel), incl = lerp(0.7, 1.05, nivel), larg = lerp(0.8, 1.4, nivel);
    for (let k = 0; k < 14; k++) {
      if (!on) { fora.setMatrixAt(k, ZERO); dentro.setMatrixAt(k, ZERO); continue; }
      const a = (k / 14) * Math.PI * 2 + 0.2;
      const fl = 1 + 0.18 * Math.sin(t * 21 + k * 2.3) + 0.1 * Math.sin(t * 13 + k);
      const q = qEuler(incl, a, 0, 'YXZ', Q2);
      poe(fora, k, bx + Math.sin(a) * r0, A + 0.018, bz + Math.cos(a) * r0, larg, h * fl, larg, q);
      poe(dentro, k, bx + Math.sin(a) * r0, A + 0.019, bz + Math.cos(a) * r0, larg * 0.55, h * fl * 0.5, larg * 0.55, q);
    }
    fora.instanceMatrix.needsUpdate = true; dentro.instanceMatrix.needsUpdate = true;
    botao.rotation.y = -nivel * 2.4;
  }
  setFogo(0, 0);
  g.userData = { setFogo, topo: A, boca: [bx, A + 0.038, bz], botao: [botaoXZ[0], A + 0.03, botaoXZ[1]] };
  return g;
}

// ================================================================ fogo no óleo
export class ChamaOleo {
  constructor(cena, n = 16) {
    this.n = n;
    const geo = new THREE.ConeGeometry(1, 2.4, 7).translate(0, 1.2, 0);
    this.ext = instanciado(geo, new THREE.MeshBasicMaterial({ color: '#ff7a1a', toneMapped: false, transparent: true, opacity: 0.92, depthWrite: false }), n);
    this.int = instanciado(geo, new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false }), n);
    this.ext.renderOrder = 9; this.int.renderOrder = 10;
    cena.add(this.ext, this.int);
  }
  set(t, centro, raio, k) {
    for (let i = 0; i < this.n; i++) {
      if (k < 0.01) { this.ext.setMatrixAt(i, ZERO); this.int.setMatrixAt(i, ZERO); continue; }
      const a = i * 2.39, d = raio * Math.sqrt((i + 0.5) / this.n);
      const fl = 1 + 0.3 * Math.sin(t * 19 + i * 1.7) + 0.15 * Math.sin(t * 31 + i);
      const s = 0.022 * k * (1.2 - d / raio * 0.5);
      const x = centro[0] + Math.cos(a) * d, z = centro[2] + Math.sin(a) * d;
      poe(this.ext, i, x, centro[1], z, s, s * fl, s);
      poe(this.int, i, x, centro[1] + 0.001, z, s * 0.55, s * fl * 0.6, s * 0.55);
    }
    this.ext.instanceMatrix.needsUpdate = true; this.int.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ respingos de óleo (câmera lenta)
export class Respingos {
  constructor(cena, n = 22) {
    this.n = n;
    this.m = instanciado(BOLA, mat('#f2c43a', { rugosidade: 0.1, emissivo: '#5a3a00', brilho: 0.3 }), n);
    cena.add(this.m);
    this.p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + Math.sin(i * 7.1) * 0.6; return { a, v: 0.25 + 0.3 * Math.abs(Math.sin(i * 3.7)), up: 0.5 + 0.5 * Math.abs(Math.cos(i * 2.3)), t0: (i % 7) * 0.06 }; });
  }
  /** só para os lados e para a frente (nunca na direção de quem cozinha, -z) */
  set(t, t0, origem, lento = 0.5) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i]; const u = (t - t0 - p.t0) * lento;
      if (u < 0 || u > 0.7) { this.m.setMatrixAt(i, ZERO); continue; }
      const a = p.a, dz = Math.abs(Math.sin(a));
      const x = origem[0] + Math.cos(a) * p.v * u, z = origem[2] + dz * p.v * u * 0.8 + 0.02;
      const y = origem[1] + p.up * u - 2.5 * u * u;
      poe(this.m, i, x, Math.max(origem[1] - 0.04, y), z, 0.0042);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ utensílios e coisas da bancada
/** Pedacinho de massa (teste do óleo). */
export function pedacinho() {
  return malha(tremer(new THREE.IcosahedronGeometry(1, 1), 0.25, 3), matDin(COR.cru, { rugosidade: 0.7 }), [0, 0, 0], undefined, 0.011);
}
/** Escumadeira: disco furado na origem, cabo para +z (sai do quadro). */
export function escumadeira() {
  const tex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9d0d8'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2b2f36'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const px = 18 + i * 18, py = 18 + j * 18; if ((px - 64) ** 2 + (py - 64) ** 2 < 2500) { x.beginPath(); x.arc(px, py, 4, 0, Math.PI * 2); x.fill(); } } });
  const g = grupo([malha(new THREE.CircleGeometry(0.05, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex.tex, transparent: true, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }))]);
  g.add(malha(new THREE.CylinderGeometry(0.004, 0.004, 0.36, 6), mat('#c9d0d8', { metal: 0.6 }), [0, 0.06, 0.2], [1.25, 0, 0]));
  return g;
}
/** Pano de prato dobrado (xadrez). */
export function pano() {
  const { tex } = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(63,140,255,0.55)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } });
  return malha(new THREE.BoxGeometry(0.13, 0.012, 0.42).translate(0, 0, -0.17), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
}
/** Prato com papel-toalha. */
export function pratoPapel() {
  const g = grupo();
  const perfil = [[0, 0], [0.08, 0], [0.1, 0.006], [0.125, 0.022], [0.12, 0.024], [0.09, 0.01], [0, 0.008]];
  g.add(malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 28), mat('#ffffff', { rugosidade: 0.3, dupla: true })));
  g.add(malha(new THREE.BoxGeometry(0.16, 0.003, 0.16), mat('#f4f1ea', { rugosidade: 1 }), [0, 0.011, 0], [0, 0.4, 0]));
  return g;
}
/** Jarra d'água (boca em y 0.2, alça em +x). */
export function jarra() {
  const g = grupo();
  const v = malha(new THREE.CylinderGeometry(0.06, 0.055, 0.2, 20, 1, true), matDin('#e8f7ff', { rugosidade: 0.05, opacidade: 0.3, dupla: true, depthWrite: false }), [0, 0.1, 0]);
  v.renderOrder = 9; v.castShadow = false; g.add(v);
  const a = malha(new THREE.CylinderGeometry(0.056, 0.052, 0.14, 20), matDin('#7fc8f5', { rugosidade: 0.05, opacidade: 0.55, depthWrite: false }), [0, 0.072, 0]);
  a.renderOrder = 8; a.castShadow = false; g.add(a);
  g.add(malha(new THREE.TorusGeometry(0.045, 0.008, 6, 12, Math.PI), mat('#e8f7ff', { rugosidade: 0.1 }), [0.06, 0.11, 0], [0, 0, -Math.PI / 2]));
  g.add(malha(new THREE.ConeGeometry(0.02, 0.03, 3), mat('#e8f7ff', { rugosidade: 0.1 }), [-0.062, 0.195, 0], [0, 0, Math.PI / 2]));
  return g;
}
/** Fatia de tomate (molhada). */
export function fatiaTomate() {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#e3352b'; x.beginPath(); x.arc(64, 64, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ff6a50'; x.beginPath(); x.arc(64, 64, 50, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; x.fillStyle = '#ffb08a'; x.beginPath(); x.ellipse(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26, 16, 10, a, 0, Math.PI * 2); x.fill(); x.fillStyle = '#f7e27a'; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(64 + Math.cos(a) * (20 + k * 4), 64 + Math.sin(a) * (20 + k * 4), 2.5, 0, Math.PI * 2); x.fill(); } }
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(48, 44, 14, 6, -0.6, 0, Math.PI * 2); x.fill();
  });
  return malha(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 22), [new THREE.MeshStandardMaterial({ color: '#e3352b', roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.2 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.2 })]);
}
/** Tigela funda (boca em y 0.075). */
export function tigela(cor = '#ffd23f') {
  const perfil = [[0, 0], [0.05, 0], [0.085, 0.035], [0.095, 0.075], [0.088, 0.075], [0.078, 0.038], [0.045, 0.008], [0, 0.008]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 26), mat(cor, { rugosidade: 0.4, dupla: true }))]);
  return g;
}
/** Tábua de madeira (topo em y 0.016). */
export function tabua(L = 0.3, P = 0.28) {
  const g = grupo([malha(new THREE.BoxGeometry(L, 0.016, P), mat('#c98a4b', { rugosidade: 0.7 }), [0, 0.008, 0])]);
  return g;
}

/** Fio de queijo entre dois pontos (afina quando estica). */
export class FioQueijo {
  constructor(cena) {
    this.m = malha(new THREE.CylinderGeometry(1, 1, 1, 10, 6, true).translate(0, 0.5, 0), mat(COR.queijo, { rugosidade: 0.4, dupla: true }));
    this.m.castShadow = false;
    cena.add(this.m);
    this.V = new THREE.Vector3(); this.U = new THREE.Vector3(0, 1, 0);
  }
  set(A, B, raio) {
    const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B);
    const d = b.clone().sub(a), L = d.length();
    this.m.visible = raio > 1e-4 && L > 1e-4;
    if (!this.m.visible) return;
    this.m.position.copy(a);
    this.m.quaternion.setFromUnitVectors(this.U, d.normalize());
    this.m.scale.set(raio, L, raio);
  }
}
