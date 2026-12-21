// Ep. 76 (Natal 06/20, maionese de batata): peças novas. Cubo de batata (quinas arredondadas) e cubinho de cenoura
// instanciados, a maionese na tigela (monte de creme branco brilhante com cubos inteiros de batata, cenoura em cubinhos,
// salsinha e cebolinha; ou o purê pastoso do gancho, sem cubo nenhum, com pedaços esfarelados), o molho no fundo da
// tigela (maionese, cebola picada, mostarda, pimenta), celular de desenho (marcar alguém), régua, batata com casca, meio
// limão, tigelinha, colher de chá, panela (do Ep. 56), xícara (do Ep. 58) e bolhas (do Ep. 65). Copiadas do Ep. 72/75
// (padrão da série, 07/12): placa da série, placa de texto, placa FALTAM e a mão aberta do gesto. Tudo é função pura de t.
import { THREE, mat, malha, grupo, rng, tremer, deformar } from 'lowpoly';
import { clamp, lerp } from 'anim';
import { matDin, instanciado, poe, qEuler, canvasTex, escreve, ZERO } from './efeitos.js';

const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0);
const E1 = new THREE.Euler();

/** cores das peças (as mesmas em todo o vídeo: tábua, panela, escorredor e tigela) */
export const COR_BAT = ['#f2d27a', '#f0cd6c', '#f5da8a', '#eecb6e'];
export const COR_CEN = ['#ff6f12', '#ff8420', '#f2600c'];
export const COR = {
  batata: '#f2d27a', batataCoberta: '#f8e8b4', cenoura: '#f2762a', creme: '#fff5da', maionese: '#f8f0cf',
  pure: '#ecd27e', migalha: '#e3c56a', salsa: '#2f8f2e', salsa2: '#45ad3a', cebolinha: '#79cf4e', cebola: '#fbf3d2',
  mostarda: '#cf9a12', pimenta: '#2a211c', agua: '#c4e4ee', casca: '#b9854b',
};

// ================================================================ cubos (batata e cenoura)
/** Cubo de quinas levemente arredondadas (superelipsoide p = 10), lado 1, centro na origem. */
export const GEO_CUBO_R = (() => {
  const g = deformar(new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), (x, y, z) => {
    const L = Math.pow(Math.abs(x) ** 10 + Math.abs(y) ** 10 + Math.abs(z) ** 10, 1 / 10);
    const k = 0.5 / Math.max(1e-6, L);
    return [x * k, y * k, z * k];
  });
  return g;
})();
const GEO_MIGALHA = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 0), 0.28, 11); g.computeVertexNormals(); return g; })();
const GEO_FLOCO = (() => { const g = tremer(new THREE.IcosahedronGeometry(1, 0), 0.25, 5); g.scale(1, 0.32, 1); g.computeVertexNormals(); return g; })();
const GEO_ANEL = new THREE.TorusGeometry(1, 0.42, 5, 9);

/**
 * n cubos instanciados (cor por instância). set(fn): fn(i) devolve null (escondido) ou [x, y, z, lado, rx, ry, rz]
 * (ou { p, s, q } com quaternion). tingir(cor, k): mistura todas as cores com `cor`.
 */
export class Cubos {
  constructor(pai, n, cores, o = {}) {
    this.n = n;
    this.mt = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: o.rugosidade ?? 0.5, flatShading: false, emissive: o.emissivo ?? '#000000', emissiveIntensity: o.brilhoE ?? 0 });
    this.m = instanciado(o.geo ?? GEO_CUBO_R, this.mt, n, o.sombra ?? true);
    const r = rng(n * 5 + 7 + (o.semente ?? 0));
    this.base = Array.from({ length: n }, () => cores[Math.floor(r() * cores.length)]);
    this.chave = '';
    this.tingir(null, 0);
    pai.add(this.m);
  }
  esconder() { for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, ZERO); this.m.instanceMatrix.needsUpdate = true; }
  set(fn) {
    for (let i = 0; i < this.n; i++) {
      const r = fn(i);
      if (!r) { this.m.setMatrixAt(i, ZERO); continue; }
      if (Array.isArray(r)) poe(this.m, i, r[0], r[1], r[2], r[3], r[3], r[3], qEuler(r[4] ?? 0, r[5] ?? 0, r[6] ?? 0, 'YXZ', Q1));
      else poe(this.m, i, r.p[0], r.p[1], r.p[2], r.s, r.sy ?? r.s, r.sz ?? r.s, r.q);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  tingir(cor, k) {
    k = Math.round(clamp(k) * 24) / 24;
    const ch = `${cor}|${k}`;
    if (ch === this.chave) return;
    this.chave = ch;
    for (let i = 0; i < this.n; i++) {
      C1.set(this.base[i]);
      if (cor && k > 0) C1.lerp(C2.set(cor), k);
      this.m.setColorAt(i, C1);
    }
    this.m.instanceColor.needsUpdate = true;
  }
}

// ================================================================ a maionese na tigela (TigelaFunda do ep. 71)
// Comida boa refeita em 08/12 (usuário: "maionese pouco realista"): nada facetado, o creme é o que mais aparece.
// Cada cubo de batata (quinas arredondadas, amarelo-claro pálido) vai envolvido numa capa de creme marfim brilhante;
// entre os cubos, uma massa cremosa contínua (gotas lisas fundidas); cenoura em cubinhos pequenos meio enterrados;
// salsinha em pontinhos e cebolinha em tirinhas finas por cima.
const NB = 72, NC = 32, NM = 150, NS = 130, NT = 46;
const superCubo = (p, seg) => deformar(new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), (x, y, z) => {
  const L = Math.pow(Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p, 1 / p);
  const k = 0.5 / Math.max(1e-6, L);
  return [x * k, y * k, z * k];
});
/** cubo de batata cozida: quinas bem arredondadas, liso */
const GEO_BAT = superCubo(4.5, 10);
/** capa de creme: um cubo mole (quase almofada) com ondinhas, que envolve a parte de cima e os lados do cubo */
const GEO_CAPA = (() => {
  const g = superCubo(3.4, 12);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.03 * Math.sin(9 * x + 4 * z + 1) * Math.cos(7 * z - 3 * y) + 0.02 * Math.sin(13 * y + 5 * x) + 0.05 * Math.max(0, -y) * Math.sin(11 * x + 7 * z);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
})();
const GEO_GOTA = new THREE.SphereGeometry(1, 24, 16);
const GEO_PONTO = new THREE.SphereGeometry(1, 10, 8);
const GEO_TIRA = new THREE.CylinderGeometry(1, 1, 1, 10);
/** Monte (meia esfera com caroços suaves): base em y 0, raio 1, altura 1. */
const GEO_DOMO = deformar(new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => {
  const a = Math.atan2(z, x);
  const k = 1 + 0.03 * Math.sin(5 * a + 1.3) * Math.sin(Math.PI * y) + 0.025 * Math.sin(9 * a) * y;
  return [x * k, y * (1 + 0.04 * Math.sin(7 * a) * (1 - y)), z * k];
});
/** Purê: monte achatado, empelotado e com marcas de colher. */
const GEO_PURE = deformar(new THREE.SphereGeometry(1, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2), (x, y, z) => {
  const a = Math.atan2(z, x), r = Math.hypot(x, z);
  const k = 1 + 0.05 * Math.sin(4 * a + 0.4) * Math.sin(Math.PI * y) + 0.04 * Math.sin(11 * a + 2) * y;
  const sulco = -0.16 * Math.exp(-(((r - 0.45) / 0.09) ** 2)) * (0.6 + 0.4 * Math.sin(3 * a + 1)) * y;
  const bolota = 0.12 * Math.max(0, Math.sin(6 * a + r * 7)) * y * y;
  return [x * k, y * (1 + 0.1 * Math.sin(5 * a + r * 9)) + sulco + bolota, z * k];
});
function texPure() {
  return canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#e4c66c'; x.fillRect(0, 0, w, h);
    const r = rng(76);
    // marcas de colher (manchas mais claras e mais escuras, alongadas)
    for (let i = 0; i < 70; i++) {
      x.fillStyle = r() < 0.45 ? `rgba(255,238,180,${0.35 + 0.3 * r()})` : `rgba(170,128,48,${0.22 + 0.25 * r()})`;
      x.beginPath(); x.ellipse(r() * w, r() * h, 18 + 40 * r(), 4 + 8 * r(), r() * 3, 0, 7); x.fill();
    }
    // cenoura amassada (pontinhos laranja) e farelo
    for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(236,122,40,${0.55 + 0.3 * r()})`; x.beginPath(); x.ellipse(r() * w, r() * h, 2 + 3 * r(), 1.5 + 2 * r(), r() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(214,182,96,${0.5 + 0.3 * r()})`; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + 2.5 * r(), 0, 7); x.fill(); }
  }).tex;
}
// vagas no monte: espiral dourada (espalha por igual), com tamanho e giro de cada peça
const VB = Array.from({ length: NB }, (_, i) => { const r = rng(300 + i); return { d: Math.sqrt((i + 0.5) / NB) * 0.93, a: i * 2.39996 + 0.3 + (r() - 0.5) * 0.35, s: 0.0275 * (0.95 + 0.1 * r()), yaw: r() * 6.283, tx: (r() - 0.5) * 0.5, tz: (r() - 0.5) * 0.5, h: r(), cx: (r() - 0.5) * 0.22, cz: (r() - 0.5) * 0.22, cs: 0.95 + 0.12 * r() }; });
const VC = Array.from({ length: NC }, (_, i) => { const r = rng(500 + i); return { d: Math.sqrt((i + 0.5) / NC) * 0.9, a: i * 2.39996 + 1.75 + (r() - 0.5) * 0.4, s: 0.0092 * (0.9 + 0.2 * r()), yaw: r() * 6.283, tx: (r() - 0.5) * 1.2, tz: (r() - 0.5) * 1.2, h: r() }; });
const VM = Array.from({ length: NM }, (_, i) => { const r = rng(700 + i); return { d: Math.sqrt((i + 0.5) / NM) * 0.97, a: i * 2.39996 + 0.62 + (r() - 0.5) * 0.3, rb: 0.0105 + 0.007 * r(), h: r(), ry: r() * 6.283 }; });
const COR_CREME = ['#fff5da', '#fff0cc', '#fff8e6', '#fbedc4'];

/**
 * O conteúdo da tigela, em coordenadas da tigela (base em y 0, borda em y ~0.088; filho do grupo da tigela).
 * set(o) com o = {
 *   modo: 'vazia' | 'molho' | 'boa' | 'pure',
 *   creme 0..1 (0: poça no fundo, 1: monte), pocaK 0..1 (tamanho da poça), corCreme,
 *   batQueda(i) 0..1 e catQueda(i) 0..1 (caindo de `origem`), origem [x,y,z] local ou função (i, 'b'|'c'),
 *   cobre 0..1 (cubos envolvidos no creme), mexe (rad),
 *   cebQueda(i), origemCeb, mostarda 0..1, mistura 0..1, pimenta(i) 0..1, sal(i),
 *   verde(i) 0..1 (salsinha i < 130, cebolinha 200 + j), origemVerde, t
 * }
 */
export class Maionese {
  constructor(pai) {
    this.pai = pai;
    const creme = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.24, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.12, specularIntensity: 1.0 });
    this.mCreme = creme(); this.mCreme.color.set(COR.creme);
    this.domo = malha(GEO_DOMO, this.mCreme); this.domo.castShadow = false;
    this.mPure = new THREE.MeshStandardMaterial({ map: texPure(), roughness: 0.82 });
    this.pure = malha(GEO_PURE, this.mPure); this.pure.castShadow = false;
    // soro: o líquido aguado que separou do purê, brilhando em volta
    this.soro = malha(new THREE.RingGeometry(0.098, 0.138, 44).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e2cf85', roughness: 0.04, transparent: true, opacity: 0.82, depthWrite: false }), [0, 0.064, 0]);
    this.soro.castShadow = false; this.soro.renderOrder = 2;
    pai.add(this.domo, this.pure, this.soro);
    this.bat = new Cubos(pai, NB, COR_BAT, { rugosidade: 0.55, geo: GEO_BAT });
    this.cen = new Cubos(pai, NC, ['#f08a3a', '#f3954a', '#ea7d2c'], { rugosidade: 0.42, geo: GEO_BAT, semente: 3 });
    const r = rng(77);
    this.capa = instanciado(GEO_CAPA, creme(), NB, true);
    for (let i = 0; i < NB; i++) this.capa.setColorAt(i, C1.set(COR_CREME[i % 4]));
    this.massa = instanciado(GEO_GOTA, creme(), NM, true);
    for (let i = 0; i < NM; i++) this.massa.setColorAt(i, C1.set(['#f7e8c4', '#f4e3b8', '#f9edcf'][i % 3]));
    this.capa.instanceColor.needsUpdate = true; this.massa.instanceColor.needsUpdate = true;
    this.salsa = instanciado(GEO_PONTO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), NS);
    for (let i = 0; i < NS; i++) this.salsa.setColorAt(i, C1.set(r() < 0.5 ? '#2f8f2e' : r() < 0.5 ? '#3fa83a' : '#267a26'));
    this.salsa.instanceColor.needsUpdate = true;
    this.ceb = instanciado(GEO_TIRA, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 }), NT);
    for (let i = 0; i < NT; i++) this.ceb.setColorAt(i, C1.set(i % 3 ? '#5fbf45' : '#7dd35a'));
    this.ceb.instanceColor.needsUpdate = true;
    this.cebola = instanciado(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: COR.cebola, roughness: 0.3, emissive: '#fffbe8', emissiveIntensity: 0.12 }), 36);
    this.pim = instanciado(GEO_MIGALHA, new THREE.MeshStandardMaterial({ color: COR.pimenta, roughness: 0.7 }), 26);
    this.salM = instanciado(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 22);
    this.mMost = new THREE.MeshStandardMaterial({ color: COR.mostarda, roughness: 0.25 });
    this.most = malha(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.mMost); this.most.castShadow = false;
    this.mig = instanciado(GEO_MIGALHA, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), 40);
    for (let i = 0; i < 40; i++) this.mig.setColorAt(i, C1.set(i % 3 === 0 ? '#d8b75a' : i % 3 === 1 ? COR.migalha : '#f0d98c'));
    this.mig.instanceColor.needsUpdate = true;
    for (const m of [this.salsa, this.ceb, this.cebola, this.pim, this.salM, this.mig]) { m.castShadow = false; pai.add(m); }
    pai.add(this.capa, this.massa, this.most);
    this.inst = [this.capa, this.massa, this.salsa, this.ceb, this.cebola, this.pim, this.salM, this.mig];
    this.dom = { Y: 0.058, rx: 0.142, h: 0.115 };
  }
  /** superfície do monte (vaga d, a) com os parâmetros atuais: [x, y, z] e normal. */
  sup(d, a, P, n) {
    const { Y, rx, h } = this.dom;
    const R = rx * 0.88;   // as peças ficam um pouco para dentro da borda do creme
    const x = Math.cos(a) * d * R, z = Math.sin(a) * d * R, y = Y + h * Math.sqrt(Math.max(0, 1 - d * d));
    P.set(x, y, z);
    if (n) n.set(x / (R * R), (y - Y) / (h * h) + 1e-6, z / (R * R)).normalize();
    return P;
  }
  esconderTudo() {
    this.domo.visible = this.pure.visible = this.most.visible = this.soro.visible = false;
    this.bat.esconder(); this.cen.esconder();
    for (const m of this.inst) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, ZERO); m.instanceMatrix.needsUpdate = true; }
  }
  set(o = {}) {
    this.esconderTudo();
    const modo = o.modo ?? 'boa';
    if (modo === 'vazia') return;
    if (modo === 'pure') {
      // o MESMO prato estragado: pasta amarela empelotada, sem cubo nenhum, com farelo e cenoura amassada
      this.pure.visible = true; this.soro.visible = true;
      this.pure.position.set(0, 0.056, 0); this.pure.scale.set(0.126, 0.06 + (o.afundaPure ?? 0) * -0.012, 0.126);
      this.pure.rotation.y = 0.6;
      const r = rng(41);
      for (let i = 0; i < 40; i++) {
        const d = Math.sqrt(r()) * 0.85, a = r() * 6.283;
        const R = 0.126 * 0.95;
        const x = Math.cos(a) * d * R, z = Math.sin(a) * d * R;
        const y = 0.056 + 0.06 * Math.sqrt(Math.max(0, 1 - d * d)) * 0.92;
        const s = 0.005 + 0.008 * r();
        poe(this.mig, i, x, y, z, s, s * 0.7, s * 1.1, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
      }
      this.mig.instanceMatrix.needsUpdate = true;
      return;
    }
    // ---- creme: poça no fundo (molho) até o monte alto e arredondado
    const k = clamp(o.creme ?? 1);
    this.dom = { Y: lerp(0.014, 0.058, k), rx: lerp(0.088, 0.142, k), h: lerp(0.02, 0.115, k) };
    const pk = clamp(o.pocaK ?? 1);
    this.domo.visible = pk > 0.01;
    this.domo.position.set(0, this.dom.Y, 0);
    this.domo.scale.set(this.dom.rx * Math.sqrt(pk), this.dom.h * pk + 0.001, this.dom.rx * Math.sqrt(pk));
    this.mCreme.color.set(o.corCreme ?? COR.creme);
    const mexe = o.mexe ?? 0;
    const P = V1, N = V2;
    // ---- molho: cebola picada, sal e mostarda por cima da poça (somem quando mistura)
    const mist = clamp(o.mistura ?? 0);
    if (modo === 'molho' || mist < 1) {
      for (let i = 0; i < this.cebola.count; i++) {
        const q = o.cebQueda ? clamp(o.cebQueda(i)) : 0;
        if (q <= 0 || mist > 0.98) { this.cebola.setMatrixAt(i, ZERO); continue; }
        const r = rng(900 + i);
        const d = Math.sqrt(r()) * 0.7 * Math.sqrt(pk), a = r() * 6.283 + mexe * 0.8;
        this.sup(d, a, P, null);
        const s = 0.0095 * (0.8 + 0.4 * r()) * (1 - mist);
        const ox = o.origemCeb ?? [0, 0.3, 0];
        const x = lerp(ox[0] + (r() - 0.5) * 0.02, P.x, q), z = lerp(ox[2] + (r() - 0.5) * 0.02, P.z, q), y = lerp(ox[1], P.y + s * 0.3, q * q);
        poe(this.cebola, i, x, y, z, s, s * 0.8, s, qEuler(r() * 6 + (1 - q) * 4, r() * 6, r() * 6, 'XYZ', Q1));
      }
      this.cebola.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < this.salM.count; i++) {
        const q = o.sal ? clamp(o.sal(i)) : 0;
        if (q < 1 || mist > 0.3) { this.salM.setMatrixAt(i, ZERO); continue; }
        const r = rng(1500 + i);
        const d = Math.sqrt(r()) * 0.6, a = r() * 6.283;
        this.sup(d, a, P, null);
        poe(this.salM, i, P.x, P.y + 0.0006, P.z, 0.0018);
      }
      this.salM.instanceMatrix.needsUpdate = true;
      const mk = clamp(o.mostarda ?? 0) * (1 - mist);
      this.most.visible = mk > 0.01;
      if (this.most.visible) { this.sup(0.18, 2.2, P, null); this.most.position.set(P.x, P.y - 0.002, P.z); this.most.scale.set(0.026 * Math.sqrt(mk), 0.0035 * mk + 0.0004, 0.012 * Math.sqrt(mk)); this.most.rotation.y = 0.7; }
    }
    // pimenta-do-reino: pontinhos que ficam no creme
    for (let i = 0; i < this.pim.count; i++) {
      const q = o.pimenta ? clamp(o.pimenta(i)) : 0;
      if (q < 1) { this.pim.setMatrixAt(i, ZERO); continue; }
      const r = rng(1200 + i);
      const d = Math.sqrt(r()) * 0.8, a = r() * 6.283 + mexe * (0.6 + 0.5 * r());
      this.sup(d, a, P, null);
      const s = (modo === 'molho' ? 0.0032 : 0.0018) * (0.7 + 0.6 * r());
      poe(this.pim, i, P.x, P.y + (modo === 'molho' ? 0.0005 : 0.012), P.z, s, s * 0.6, s, qEuler(r() * 6, r() * 6, r() * 6, 'XYZ', Q1));
    }
    this.pim.instanceMatrix.needsUpdate = true;
    if (modo === 'molho') return;

    // ---- batata (cubos de quina arredondada) e cenoura (cubinhos pequenos)
    const cobre = clamp(o.cobre ?? 1);
    const orig = o.origem ?? [0, 0.35, 0];
    this.bat.tingir('#f2e2a8', 0.15 + 0.85 * cobre);   // cozida e envolvida: amarelo-claro pálido
    const capas = [];
    const pecas = (vagas, cubos, queda, alto, tipo) => {
      cubos.set((i) => {
        const v = vagas[i];
        const q = queda ? clamp(queda(i)) : 1;
        if (q <= 0) return null;
        let c;
        const s = v.s;
        if (tipo === 'c') {
          const m = VM[(i * 37 + 11) % NM];
          this.sup(m.d, m.a + mexe * (0.45 + 0.5 * m.h), P, N);
          c = P.clone().addScaledVector(N, 0.004 + m.rb * 0.62 * lerp(0.55, 1, cobre) + s * 0.05);
        } else {
          this.sup(v.d, v.a + mexe * (0.5 + 0.6 * v.h), P, N);
          c = P.clone().addScaledVector(N, s * alto);
        }
        Q1.setFromUnitVectors(UPV, N);
        Q2.setFromEuler(E1.set(v.tx, v.yaw + mexe * 1.3 * v.h, v.tz, 'YXZ'));
        const qq = Q1.clone().multiply(Q2);
        if (q < 1) {
          // caindo da boca do escorredor: acelera e gira
          const oi = typeof orig === 'function' ? orig(i, tipo) : orig;
          const x = lerp(oi[0] + (v.h - 0.5) * 0.05, c.x, q), z = lerp(oi[2] + (v.tx) * 0.04, c.z, q);
          const y = lerp(oi[1], c.y, q * q);
          Q2.setFromEuler(E1.set((1 - q) * 5 + v.tx, v.yaw, (1 - q) * 3, 'XYZ'));
          return { p: [x, y, z], s, q: qq.slerp(Q2, 1 - q) };
        }
        if (tipo === 'b') capas[i] = { c, qq, v };
        return { p: c.toArray(), s, q: qq };
      });
    };
    pecas(VB, this.bat, o.batQueda, 0.34, 'b');
    pecas(VC, this.cen, o.catQueda ?? o.batQueda, 0.75, 'c');
    // capa de creme em volta de cada cubo (cresce de dentro do cubo enquanto mistura: nada surge do nada)
    const V3 = new THREE.Vector3();
    for (let i = 0; i < NB; i++) {
      const cp = capas[i];
      if (!cp || cobre < 0.02) { this.capa.setMatrixAt(i, ZERO); continue; }
      const { c, qq, v } = cp;
      const g = lerp(0.55, 1, cobre) * v.cs * v.s;
      V3.set(v.cx * v.s, 0.2 * v.s, v.cz * v.s).applyQuaternion(qq).add(c);
      poe(this.capa, i, V3.x, V3.y, V3.z, 1.03 * g, 0.72 * g, 1.01 * g, qq);
    }
    this.capa.instanceMatrix.needsUpdate = true;
    // massa cremosa contínua entre os cubos (gotas lisas que se fundem)
    for (let i = 0; i < NM; i++) {
      const m = VM[i];
      this.sup(m.d, m.a + mexe * (0.45 + 0.5 * m.h), P, N);
      const rb = m.rb * lerp(0.55, 1, cobre);
      Q1.setFromUnitVectors(UPV, N); Q2.setFromAxisAngle(UPV, m.ry); Q1.multiply(Q2);
      poe(this.massa, i, P.x + N.x * 0.004, P.y + N.y * 0.004, P.z + N.z * 0.004, rb * 1.3, rb * 0.62, rb * 1.15, Q1);
    }
    this.massa.instanceMatrix.needsUpdate = true;
    // ---- salsinha (pontinhos) e cebolinha (tirinhas finas) por cima: no alto da capa de creme ou na massa
    const verde = o.verde;
    const P0 = new THREE.Vector3();
    const deCima = (i, salt) => {
      const r = rng(salt + i);
      if (i % 3 !== 2) {
        const j = (i * 7 + 3) % NB, v = VB[j];
        this.sup(v.d, v.a + mexe * (0.5 + 0.6 * v.h), P, N);
        P0.copy(P).addScaledVector(N, v.s * (0.34 + 0.2 + 0.37 * lerp(0.55, 1, cobre) * v.cs)); P0.x += (r() - 0.5) * 0.014; P0.z += (r() - 0.5) * 0.014;
        return P0;
      }
      const m = VM[(i * 11 + 5) % NM];
      this.sup(m.d, m.a + mexe * (0.45 + 0.5 * m.h), P, N);
      return P0.copy(P).addScaledVector(N, 0.004 + m.rb * 0.6);
    };
    const vo = o.origemVerde ?? [0, 0.3, 0];
    for (let i = 0; i < NS; i++) {
      const q = verde ? clamp(verde(i)) : 0;
      if (q <= 0) { this.salsa.setMatrixAt(i, ZERO); continue; }
      deCima(i, 2000);
      const r = rng(2100 + i);
      const x = lerp(vo[0] + (r() - 0.5) * 0.03, P0.x, q), z = lerp(vo[2] + (r() - 0.5) * 0.03, P0.z, q), y = lerp(vo[1], P0.y, q * q);
      const s = 0.0021 * (0.8 + 0.5 * r());
      poe(this.salsa, i, x, y, z, s * 1.2, s * 0.55, s, qEuler((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3, 'XYZ', Q1));
    }
    this.salsa.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NT; i++) {
      const q = verde ? clamp(verde(200 + i)) : 0;
      if (q <= 0) { this.ceb.setMatrixAt(i, ZERO); continue; }
      deCima(i, 2400);
      const r = rng(2500 + i);
      const x = lerp(vo[0] + (r() - 0.5) * 0.03, P0.x, q), z = lerp(vo[2] + (r() - 0.5) * 0.03, P0.z, q), y = lerp(vo[1], P0.y + 0.0008, q * q);
      // tirinha deitada (cilindro fino ao longo de x)
      poe(this.ceb, i, x, y, z, 0.0011, 0.0055 + 0.003 * r(), 0.0011, qEuler(0, r() * 6.283, Math.PI / 2 + (r() - 0.5) * 0.3 + (1 - q) * 2, 'YXZ', Q1));
    }
    this.ceb.instanceMatrix.needsUpdate = true;
  }
}

// ================================================================ celular de desenho (marcar alguém)
function avatar(x, cx, cy, r, cor) {
  x.fillStyle = cor; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.92)';
  x.beginPath(); x.arc(cx, cy - r * 0.22, r * 0.34, 0, 7); x.fill();
  x.beginPath(); x.ellipse(cx, cy + r * 0.62, r * 0.6, r * 0.4, 0, Math.PI, 0); x.fill();
}
function fotoPure(x, X, Y, W, H) {
  x.fillStyle = '#fbe9cf'; x.beginPath(); x.roundRect(X, Y, W, H, 22); x.fill();
  const cx = X + W / 2, cy = Y + H * 0.6;
  // tigela branca com filete vermelho e a pasta amarela empelotada por cima
  x.fillStyle = '#ecd27e';
  x.beginPath(); x.moveTo(cx - W * 0.36, cy);
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; x.lineTo(cx + Math.cos(a) * W * 0.36, cy + Math.sin(a) * H * 0.3 + (i % 2 ? -8 : 6)); }
  x.closePath(); x.fill();
  x.fillStyle = 'rgba(190,150,60,0.55)';
  for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(cx - W * 0.25 + i * W * 0.06, cy - H * 0.12 + (i % 3) * 9, 12, 5, 0.4, 0, 7); x.fill(); }
  x.fillStyle = '#ec7a28';
  for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(cx - W * 0.2 + i * W * 0.065, cy - H * 0.06 - (i % 2) * 10, 4, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy, W * 0.4, H * 0.13, 0, 0, Math.PI); x.lineTo(cx - W * 0.4, cy); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy, W * 0.4, H * 0.05, 0, 0, 7); x.fill();
  x.strokeStyle = '#d7261e'; x.lineWidth = 6; x.beginPath(); x.ellipse(cx, cy, W * 0.4, H * 0.05, 0, Math.PI, 0); x.stroke();
  x.fillStyle = '#ecd27e'; x.beginPath(); x.ellipse(cx, cy - 2, W * 0.37, H * 0.035, 0, 0, 7); x.fill();
}
function desenhaTela(x, w, h, estado) {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, w, 34);
  x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w - 30 - i * 18, 17, 5, 0, 7); x.fill(); }
  if (estado === 1 || estado === 2) {
    x.fillStyle = '#2f6fe0'; x.fillRect(0, 34, w, 92);
    escreve(x, 'MARCAR @', w / 2, 82, 50, '#ffffff', null, 900, w * 0.86);
    const cores = ['#ff9f1c', '#3f8cff', '#ff5fd2', '#2fbf4f'];
    for (let i = 0; i < 4; i++) {
      const y = 175 + i * 128;
      if (estado === 2 && i === 1) { x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(12, y - 56, w - 24, 112, 22); x.fill(); }
      avatar(x, 72, y, 42, cores[i]);
      x.fillStyle = '#c9ccd3'; x.beginPath(); x.roundRect(132, y - 20, 150 + 30 * (i % 2), 18, 9); x.fill();
      x.fillStyle = '#e3e5ea'; x.beginPath(); x.roundRect(132, y + 10, 100, 14, 7); x.fill();
      if (estado === 2 && i === 1) { x.fillStyle = '#e0261b'; x.beginPath(); x.arc(w - 50, y, 26, 0, 7); x.fill(); escreve(x, '@', w - 50, y + 2, 38, '#ffffff', null, 900); }
    }
    return;
  }
  fotoPure(x, 18, 50, w - 36, h * 0.5);
  // coraçãozinho e balão de comentário
  x.fillStyle = '#e0261b'; x.beginPath(); x.arc(46, h * 0.62, 13, 0, 7); x.arc(68, h * 0.62, 13, 0, 7); x.fill();
  x.beginPath(); x.moveTo(34, h * 0.625); x.lineTo(57, h * 0.665); x.lineTo(80, h * 0.625); x.fill();
  x.fillStyle = '#c9ccd3'; x.beginPath(); x.roundRect(104, h * 0.605, 170, 18, 9); x.fill();
  if (estado === 0) {
    x.fillStyle = '#2f6fe0'; x.beginPath(); x.roundRect(26, h * 0.72, w - 52, 120, 60); x.fill();
    escreve(x, '@ MARCAR', w / 2, h * 0.72 + 62, 60, '#ffffff', null, 900, w * 0.78);
  } else {
    x.fillStyle = '#2fbf4f'; x.beginPath(); x.roundRect(26, h * 0.72, w - 52, 120, 60); x.fill();
    escreve(x, '@ MARCADO ✓', w / 2, h * 0.72 + 62, 54, '#ffffff', null, 900, w * 0.8);
  }
}
/**
 * Celular de desenho (tela para +z, comprido em y). userData: pega (borda de baixo à esquerda, por trás), botao (o
 * botão "@ MARCAR" na tela), linha2 (a pessoa da lista), tela(estado): 0 post com "@ MARCAR", 1 lista, 2 escolhida, 3 marcado.
 */
export function celular() {
  const L = 0.118, A = 0.222, E = 0.013;
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(L, A, E), mat('#22252b', { rugosidade: 0.35 })));
  for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(E / 2, E / 2, A * 0.9, 8), mat('#22252b', { rugosidade: 0.35 }), [s * L / 2, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(L * 0.18, 0.006, 0.002), mat('#0d0e10'), [0, A * 0.46, E / 2 + 0.0005]));
  const ct = canvasTex(360, 690, () => {});
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.9, A * 0.88), new THREE.MeshBasicMaterial({ map: ct.tex, toneMapped: false }));
  tela.position.set(0, -A * 0.01, E / 2 + 0.0008);
  tela.castShadow = false;
  g.add(tela);
  let atual = -1;
  const TL = L * 0.9, TA = A * 0.88;
  const ponto = (u, v) => [-TL / 2 + u * TL, -A * 0.01 + TA / 2 - v * TA, E / 2 + 0.001];
  g.userData = {
    pega: [-L * 0.36, -A * 0.36, -E * 0.9],
    botao: ponto(0.5, 0.72 + 60 / 690 + 0.0),
    linha2: ponto(0.5, (175 + 128) / 690),
    tela(estado) { if (estado === atual) return; atual = estado; ct.redesenhar((x, w, h) => desenhaTela(x, w, h, estado)); },
  };
  g.userData.tela(0);
  return g;
}

// ================================================================ utensílios e ingredientes
/** Régua amarela (comprida em x, marcas em cm), base em y 0. */
export function regua(L = 0.22) {
  const { tex } = canvasTex(768, 96, (x, w, h) => {
    x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1b1b1b';
    for (let i = 0; i <= 44; i++) { const px = 12 + i * ((w - 24) / 44); const alto = i % 4 === 0 ? 0.5 : 0.26; x.fillRect(px - 1.5, 0, 3, h * alto); }
    for (let i = 0; i <= 11; i++) { const px = 12 + i * 4 * ((w - 24) / 44); if (i > 0 && i < 11) escreve(x, String(i), px, h * 0.74, 26, '#1b1b1b', null, 800); }
  });
  const g = grupo();
  const M = mat('#f2c21f', { rugosidade: 0.5 });
  g.add(malha(new THREE.BoxGeometry(L, 0.004, 0.034), [M, M, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), M, M, M], [0, 0.002, 0]));
  return g;
}
/** Batata com casca (base em y 0). */
export function batataCasca() {
  const g = grupo();
  g.add(malha(tremer(new THREE.IcosahedronGeometry(1, 2), 0.06, 13), mat(COR.casca, { rugosidade: 0.85 }), [0, 0.034, 0], undefined, [0.06, 0.036, 0.045]));
  for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(malha(new THREE.SphereGeometry(0.004, 5, 4), mat('#7a5226'), [Math.cos(a) * 0.045, 0.045 + (i % 2) * 0.012, Math.sin(a) * 0.032])); }
  return g;
}
/** Meio limão (corte para cima). */
export function meioLimao() {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#3f9a2e'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill();
    x.fillStyle = '#f6fbe0'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill();
    x.fillStyle = '#cfe86a';
    for (let i = 0; i < 9; i++) { const a0 = (i / 9) * Math.PI * 2 + 0.08, a1 = ((i + 1) / 9) * Math.PI * 2 - 0.08; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 50, a0, a1); x.closePath(); x.fill(); }
    x.fillStyle = '#f6fbe0'; x.beginPath(); x.arc(64, 64, 7, 0, 7); x.fill();
  });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.03, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#4caf3a', { rugosidade: 0.5 }), [0, 0.03, 0], undefined, [1, 1.05, 1]));
  g.add(malha(new THREE.CircleGeometry(0.03, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), [0, 0.0302, 0]));
  g.userData = { pega: [0, 0.05, 0] };
  return g;
}
/** Tigelinha (boca em y ~0.04, raio 0.055). conteudo: grupo para pôr coisas dentro. */
export function tigelinha(cor = '#ffffff', r = 0.055) {
  const perfil = [[0, 0], [r * 0.55, 0], [r * 0.9, r * 0.35], [r, r * 0.72], [r * 0.93, r * 0.72], [r * 0.83, r * 0.36], [r * 0.5, r * 0.1], [0, r * 0.1]];
  const g = grupo([malha(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 28), mat(cor, { rugosidade: 0.3, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(r * 0.965, 0.0022, 4, 30), mat('#d7261e'), [0, r * 0.72, 0], [Math.PI / 2, 0, 0]));
  g.userData = { pega: [r + 0.01, r * 0.5, 0], bico: [-r, r * 0.72, 0], boca: r * 0.72 };
  return g;
}

// ================================================================ copiados (padrão das receitas)
/** Panela de inox com cabo (do Ep. 56): massa = conteúdo (aqui, a água); topo(nivel), pegaCabo(). */
export class Panela {
  constructor(A0 = 0.085) {
    const R = (this.R = 0.105), A = (this.A = A0), fundo = (this.fundo = 0.016);
    const g = (this.g = grupo());
    const INOX = mat('#c9d0d8', { metal: 0.55, rugosidade: 0.3, dupla: true });
    const perfil = [[0, 0], [R, 0], [R, A], [R + 0.004, A + 0.003], [R - 0.005, A + 0.003], [R - 0.005, fundo], [0, fundo]];
    g.add(malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 36), INOX));
    g.add(malha(new THREE.CylinderGeometry(R + 0.0035, R + 0.0035, fundo, 36), mat('#7c8794', { metal: 0.5, rugosidade: 0.35 }), [0, fundo / 2, 0]));
    g.add(malha(new THREE.CircleGeometry(R - 0.006, 32).rotateX(-Math.PI / 2), mat('#9aa3ad', { metal: 0.4, rugosidade: 0.4 }), [0, fundo + 0.0005, 0]));
    this.cabo = grupo([], [0, A * 0.8, 0]);
    this.cabo.add(malha(new THREE.BoxGeometry(0.028, 0.02, 0.2), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.008, R + 0.1], [0.12, 0, 0]));
    g.add(this.cabo);
    this.mAgua = new THREE.MeshStandardMaterial({ color: COR.agua, roughness: 0.08, transparent: true, opacity: 0.5, depthWrite: false });
    this.agua = malha(new THREE.CylinderGeometry(R - 0.006, R - 0.008, 1, 36), this.mAgua);
    this.agua.castShadow = false; this.agua.renderOrder = 5;
    g.add(this.agua);
    this.nivel(0.7);
  }
  nivel(k, cor = COR.agua, op = 0.5) {
    const h = Math.max(0.001, (this.A - this.fundo - 0.01) * k);
    this.agua.visible = k > 0.01;
    this.agua.scale.set(1, h, 1); this.agua.position.y = this.fundo + 0.001 + h / 2;
    this.mAgua.color.set(cor); this.mAgua.opacity = op;
  }
  setCabo(a) { this.cabo.rotation.y = a; }
  pegaCabo() { this.cabo.updateMatrixWorld(true); return this.cabo.localToWorld(new THREE.Vector3(0, 0.03, this.R + 0.13)).toArray(); }
  topo(k) { return this.fundo + 0.001 + Math.max(0.001, (this.A - this.fundo - 0.01) * k); }
}
/** Xícara de medida (do Ep. 58, alça em +x): pega = alça, bico = borda em -x; userData.agua é o disco do conteúdo. */
export function xicara() {
  const M = mat('#ffffff', { rugosidade: 0.3, dupla: true });
  const g = grupo([malha(new THREE.CylinderGeometry(0.042, 0.035, 0.075, 18, 1, true), M, [0, 0.0375, 0])]);
  g.add(malha(new THREE.CircleGeometry(0.035, 18).rotateX(-Math.PI / 2), M, [0, 0.001, 0]));
  g.add(malha(new THREE.TorusGeometry(0.022, 0.007, 6, 12, Math.PI), M, [0.046, 0.04, 0], [0, 0, -Math.PI / 2]));
  const agua = malha(new THREE.CircleGeometry(0.039, 18).rotateX(-Math.PI / 2), mat(COR.maionese, { rugosidade: 0.2 }), [0, 0.058, 0]);
  g.add(agua);
  g.userData = { pega: [0.066, 0.04, 0], bico: [-0.042, 0.075, 0], agua };
  return g;
}
/** Bolhas de fervura num disco (do Ep. 65, forma 'grao'), pulsando. */
const GEO_BOLHA = (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(1, 0.8, 0.85); return g; })();
export class Bolhas {
  constructor(cena, n, cor = '#ffffff') {
    this.n = n;
    this.m = instanciado(GEO_BOLHA, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.15, transparent: true, opacity: 0.85 }), n, false);
    this.m.renderOrder = 6;
    cena.add(this.m);
    const r = rng(n * 7 + 3);
    this.p = Array.from({ length: n }, () => ({ a: r() * 6.28, d: Math.sqrt(r()), s: 0.6 + 0.8 * r() }));
  }
  /** centro (superfície da água), R, tam, nv, t, vel (pulso) */
  set(o) {
    const { centro, R = 0.08, tam = 0.005, nv = this.n, t = 0, vel = 6 } = o;
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      if (i >= nv) { this.m.setMatrixAt(i, ZERO); continue; }
      const s = tam * p.s * Math.max(0, Math.sin(t * vel + p.a * 9));
      poe(this.m, i, centro[0] + Math.cos(p.a) * p.d * R, centro[1] + s * 0.3, centro[2] + Math.sin(p.a) * p.d * R * 0.92, s, s * 0.8, s);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---- cópia do Ep. 72 (padrão da série, 07/12): mão aberta, placa da série e placa de texto
/** Mão aberta (pele da Cozinheira): palma no plano xy virada para +z, dedos para +y. abrir(k 0..1). */
export function maoAberta(lado = 1) {
  const PELE = mat('#d9a27a', { rugosidade: 0.85 });
  const g = grupo();
  g.add(malha(new THREE.SphereGeometry(0.06, 10, 8), PELE, [0, 0, 0], undefined, [0.95, 1.05, 0.5]));
  const dedos = [];
  const geoD = new THREE.CapsuleGeometry(0.017, 0.05, 3, 6);
  for (let i = 0; i < 4; i++) {
    const x = (-0.042 + i * 0.028) * lado;
    const d = grupo([malha(geoD, PELE, [0, 0.035, 0])], [x, 0.045, 0], [0, 0, -(i - 1.5) * 0.14 * lado]);
    g.add(d); dedos.push(d);
  }
  const pol = grupo([malha(new THREE.CapsuleGeometry(0.018, 0.04, 3, 6), PELE, [0, 0.03, 0])], [-0.055 * lado, 0.0, 0.01], [0, 0, 0.95 * lado]);
  g.add(pol); dedos.push(pol);
  g.userData.abrir = (k) => { k = clamp(k); dedos.forEach((d) => d.scale.set(1, Math.max(0.05, k), 1)); g.children[0].scale.set(0.95, 1.05, 0.5); };
  return g;
}
function arvore(x, cx, cy, h) {
  // árvore de Natal: três camadas verdes, tronco, estrela e bolinhas
  x.fillStyle = '#7a4a22'; x.fillRect(cx - h * 0.07, cy + h * 0.34, h * 0.14, h * 0.14);
  const camadas = [[0.36, 0.34, 0.5], [0.06, 0.04, 0.4], [-0.22, -0.24, 0.3]];
  x.fillStyle = '#1e9a46'; x.strokeStyle = '#0d5a26'; x.lineWidth = h * 0.03;
  for (const [yb, , lb] of camadas) {
    x.beginPath(); x.moveTo(cx - h * lb, cy + h * yb); x.lineTo(cx + h * lb, cy + h * yb); x.lineTo(cx, cy + h * (yb - 0.42)); x.closePath(); x.fill(); x.stroke();
  }
  const bolas = [[-0.2, 0.25, '#ff3030'], [0.18, 0.2, '#ffd23f'], [0.0, 0.02, '#3f8cff'], [-0.1, -0.12, '#ffd23f'], [0.1, -0.18, '#ff3030']];
  for (const [bx, by, c] of bolas) { x.fillStyle = c; x.beginPath(); x.arc(cx + h * bx, cy + h * by, h * 0.055, 0, 7); x.fill(); }
  x.fillStyle = '#ffd23f'; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 0.06 : 0.14) * h; x.lineTo(cx + Math.cos(a) * r, cy - h * 0.52 + Math.sin(a) * r); }
  x.closePath(); x.fill();
}
/** Placa grande da série (árvore + "N/20" + "TREND 20 RECEITAS ATÉ O NATAL") e a pequena do canto (árvore + N/20). */
export function placaSerie(n = 2, compacta = false) {
  const larg = compacta ? 0.36 : 0.9, alt = compacta ? 0.14 : 0.34;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, h * 0.22); x.fill();
    x.fillStyle = '#d7261e'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, h * 0.22); x.fill();
    x.lineWidth = compacta ? 14 : 16; x.strokeStyle = '#ffffff'; x.stroke();
    if (compacta) {
      arvore(x, h * 0.55, h * 0.52, h * 0.62);
      escreve(x, `${n}/20`, w * 0.62, h * 0.47, h * 0.56, '#ffffff', null, 900, w * 0.6);
    } else {
      arvore(x, h * 0.42, h * 0.42, h * 0.5);
      escreve(x, `${n}/20`, w * 0.6, h * 0.36, h * 0.46, '#ffffff', null, 900, w * 0.6);
      x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(w * 0.05, h * 0.66, w * 0.86, h * 0.2, h * 0.08); x.fill();
      escreve(x, 'TREND 20 RECEITAS ATÉ O NATAL', w * 0.48, h * 0.765, h * 0.12, '#1b1b1b', null, 900, w * 0.82);
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
/** Placa de uma ou duas linhas (fundo branco/amarelo, borda preta). */
export function placaTexto(linhas, o = {}) {
  const larg = o.larg ?? 0.8, lh = o.lh ?? 0.11;
  const alt = 0.05 + lh * linhas.length;
  const W = 1024, H = Math.round((W * alt) / larg);
  const { tex } = canvasTex(W, H, (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(14, 20, w - 24, h - 26, h * 0.18); x.fill();
    x.fillStyle = o.fundo ?? '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 24, h - 26, h * 0.18); x.fill();
    x.lineWidth = 14; x.strokeStyle = o.borda ?? '#1b1b1b'; x.stroke();
    const lp = (h - 26) / linhas.length;
    linhas.forEach((l, i) => {
      const [txt, cor] = Array.isArray(l) ? l : [l, o.cor ?? '#1b1b1b'];
      escreve(x, txt, (w - 16) / 2, 8 + lp * (i + 0.5) + lp * 0.04, lp * (o.fonte ?? 0.62), cor, null, 900, w * 0.86);
    });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 12; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
// ---- cópia do Ep. 75: placa grande FALTAM N
/** Placa grande de duas linhas (ex.: FALTAM / 14). */
export function placaFaltam(l1 = 'FALTAM', l2 = '14') {
  const larg = 0.5, alt = 0.42;
  const { tex } = canvasTex(768, Math.round((768 * alt) / larg), (x, w, h) => {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.roundRect(16, 22, w - 26, h - 30, 40); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 26, h - 30, 40); x.fill();
    x.lineWidth = 14; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, l1, w / 2 - 9, h * 0.25, h * 0.2, '#1b1b1b', null, 900, w * 0.8);
    x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(w * 0.18, h * 0.4, w * 0.62, h * 0.47, 30); x.fill();
    escreve(x, l2, w / 2 - 9, h * 0.645, h * 0.42, '#ffffff', null, 900, w * 0.6);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }));
  m.renderOrder = 13; m.castShadow = false;
  m.userData.larg = larg;
  return m;
}
