// Inset da Cozinheira (Chapa Quente, pedido do usuário de 13/11/2026: "a boneca tem que aparecer em todas as cenas").
// Uma segunda cena (parede de azulejo + bancada na cintura) com a MESMA Cozinheira (escala 1,3), desenhada num
// quadro fixo no canto inferior direito, fora da zona da interface do TikTok, logo depois do render principal.
// Ela reage à ação do plano principal: olha, aponta, mão na cabeça, careta, prova, joinha, nega com a cabeça.
//   const ins = new InsetChef(palco, Cozinheira);  ins.instalar();   // depois de envolver o renderer.render
//   ins.set(t, { vis, pose, expr, olha, garfo })                       // a cada quadro, dentro do atualizar(t)
import { THREE, mat, malha, grupo } from 'lowpoly';
import { vestir } from './gente54.js';
import { canvasTex } from './efeitos.js';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const POSES = {
  neutro: { a: [-0.28, 0.6, 0.12], b: [0.28, 0.6, 0.12] },
  bancada: { a: [-0.2, 0.74, 0.34], b: [0.2, 0.74, 0.34] },
  aponta: { a: [-0.66, 1.08, 0.3], b: [0.28, 0.6, 0.12] },
  cabeca: { a: [-0.19, 1.34, 0.1], b: [0.19, 1.34, 0.1] },
  careta: { a: [-0.13, 1.18, 0.2], b: [0.13, 1.18, 0.2] },
  prova: { a: [-0.28, 0.6, 0.12], b: [0.05, 1.16, 0.27] },
  joinha: { a: [-0.28, 0.6, 0.12], b: [0.34, 1.12, 0.26] },
  nao: { a: [-0.3, 0.64, 0.02], b: [0.3, 0.64, 0.02] },
  cruza: { a: [0.14, 0.84, 0.2], b: [-0.14, 0.84, 0.2] },
  festa: { a: [-0.42, 1.42, 0.12], b: [0.42, 1.42, 0.12] },
  pensa: { a: [-0.28, 0.6, 0.12], b: [0.07, 1.1, 0.24] },
  conta: { a: [-0.13, 1.0, 0.33], b: [0.11, 1.05, 0.34] },
  dedo: { a: [-0.28, 0.6, 0.12], b: [0.3, 1.26, 0.3] },
  boceja: { a: [-0.28, 0.6, 0.12], b: [0.05, 1.2, 0.3] },
  dorme: { a: [-0.12, 0.8, 0.27], b: [0.12, 0.8, 0.27] },
  barriga: { a: [-0.1, 0.78, 0.27], b: [0.12, 0.82, 0.27] },
};

export class InsetChef {
  /** caixa em fração da tela (x, y a partir do topo, largura, altura) */
  constructor(palco, Cozinheira, caixa = { x: 0.53, y: 0.545, w: 0.35, h: 0.205 }) {
    this.palco = palco;
    this.caixa = caixa;
    const sc = (this.scene = new THREE.Scene());
    sc.background = new THREE.Color('#ffd9a8');
    sc.environment = palco.scene.environment ?? null;
    sc.add(new THREE.HemisphereLight(0xfff4e6, 0xb08a60, 1.1));
    const sol = new THREE.DirectionalLight(0xfff0dc, 1.8); sol.position.set(1.5, 3, 3); sc.add(sol);
    const pre = new THREE.DirectionalLight(0xe6f0ff, 0.5); pre.position.set(-2, 1.5, 2); sc.add(pre);
    // parede de azulejo e bancada na cintura
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const x = cv.getContext('2d');
    x.fillStyle = '#9fd3e0'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#e9f6f9' : '#d6eef4'; x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); }
    x.fillStyle = '#6cc3dc'; x.save(); x.translate(32, 32); x.rotate(Math.PI / 4); x.fillRect(-8, -8, 16, 16); x.restore();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6);
    sc.add(malha(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), [0, 1.4, -0.7]));
    sc.add(malha(new THREE.BoxGeometry(3.2, 0.06, 0.6), mat('#f3efe6', { rugosidade: 0.4 }), [0, 0.89, 0.42]));
    sc.add(malha(new THREE.BoxGeometry(3.2, 0.9, 0.55), mat('#3fc4b0', { rugosidade: 0.6 }), [0, 0.43, 0.45]));
    this.chef = new Cozinheira();
    this.chef.g.scale.setScalar(1.3);
    this.chef.bracos.forEach((b) => b.mao.scale.setScalar(0.72));
    sc.add(this.chef.g);
    // garfo para provar (opcional)
    this.garfo = grupo([malha(new THREE.BoxGeometry(0.012, 0.14, 0.012), mat('#2b2b2b'), [0, -0.07, 0]), malha(new THREE.BoxGeometry(0.04, 0.05, 0.008), mat('#dfe5ec', { metal: 0.6 }), [0, 0.02, 0])]);
    this.bocado = malha(new THREE.SphereGeometry(0.025, 8, 6), mat('#f3c43a', { rugosidade: 0.6 }), [0, 0.06, 0]);
    this.garfo.add(this.bocado);
    sc.add(this.garfo);
    // zzz (dormindo)
    const { tex } = canvasTex(128, 128, (x) => { x.font = '900 110px Montserrat'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#1b1b1b'; x.strokeText('Z', 64, 66); x.fillStyle = '#ffffff'; x.fillText('Z', 64, 66); });
    this.zs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.renderOrder = 10; sc.add(m); return m; });
    const aspect = (caixa.w * palco.W) / (caixa.h * palco.H);
    this.cam = new THREE.PerspectiveCamera(30, aspect, 0.05, 20);
    this.cam.position.set(0.0, 1.66, 2.05);
    this.cam.lookAt(0, 1.6, 0);
    this.vis = false;
    this.estado = { pose: 'neutro', expr: 'feliz', olha: 0 };
  }
  /** chama dentro do wrapper do render principal */
  desenhar(r) {
    if (!this.vis) return;
    const { W, H } = this.palco, c = this.caixa;
    const x = Math.round(c.x * W), w = Math.round(c.w * W), h = Math.round(c.h * H), yTopo = Math.round(c.y * H);
    const y = H - yTopo - h;
    const borda = 8;
    const autoClear = r.autoClear, cor = r.getClearColor(new THREE.Color()), alfa = r.getClearAlpha();
    r.setScissorTest(true);
    r.setScissor(x - borda, y - borda, w + 2 * borda, h + 2 * borda); r.setViewport(x - borda, y - borda, w + 2 * borda, h + 2 * borda);
    r.setClearColor('#e8402f', 1); r.clear(true, true, false);
    r.setScissor(x, y, w, h); r.setViewport(x, y, w, h);
    r.autoClear = true;
    const sombra = r.shadowMap.enabled; r.shadowMap.enabled = false;
    r.render(this.scene, this.cam);
    r.shadowMap.enabled = sombra;
    r.setScissorTest(false);
    r.setViewport(0, 0, W, H);
    r.setClearColor(cor, alfa); r.autoClear = autoClear;
  }
  /** estado do quadro: { vis, pose, expr, olha (-1 esquerda .. 1), garfo (0..1), t } */
  set(t, e = {}) {
    this.vis = e.vis !== false;
    if (!this.vis) return;
    const ch = this.chef;
    const pose = POSES[e.pose] ?? POSES.neutro;
    const resp = Math.sin(t * 2.2) * 0.008;
    ch.g.position.set(0, resp, 0);
    ch.g.rotation.y = 0;
    ch.g.updateMatrixWorld(true);
    ch.andar(0, 0);
    vestir(ch, e.roupa ?? {});
    ch.expressao(e.expr ?? 'feliz');
    let olha = e.olha ?? -0.35;
    if (e.pose === 'nao') olha = 0.4 * Math.sin(t * 11);
    const dorme = e.pose === 'dorme';
    ch.cab.g.rotation.set(0.05 * Math.sin(t * 1.3) + (dorme ? 0.12 : 0), olha * 0.55, e.pose === 'cabeca' || e.pose === 'careta' ? 0.08 * Math.sin(t * 6) : dorme ? 0.22 : 0);
    this.zs.forEach((z, i) => {
      z.visible = !!e.zzz;
      if (!z.visible) return;
      const f = (t * 0.45 + i / 3) % 1;
      z.position.set(0.32 + 0.12 * f + 0.03 * Math.sin(t * 2 + i), 1.78 + 0.32 * f, 0.3);
      z.scale.setScalar(0.45 + 0.75 * f);
      z.material.opacity = Math.min(1, f * 5) * (1 - f) * 1.6;
    });
    // pequenas variações para não parecer congelado
    const ond = (k) => [k[0], k[1] + 0.012 * Math.sin(t * 3 + k[0] * 9), k[2]];
    let a = ond(pose.a), b = ond(pose.b);
    if (e.pose === 'festa') { a = [a[0], a[1] + 0.05 * Math.sin(t * 9), a[2]]; b = [b[0], b[1] + 0.05 * Math.sin(t * 9 + 1.5), b[2]]; }
    if (e.pose === 'aponta') a = [a[0] + 0.02 * Math.sin(t * 5), a[1], a[2]];
    if (e.pose === 'dedo') b = [b[0] + 0.07 * Math.sin(t * 12), b[1], b[2]];
    if (e.pose === 'conta') { const k = Math.floor(t * 2.2) % 3; b = [b[0] - 0.02 * k, b[1] + 0.03 * Math.sin(t * 13), b[2]]; }
    ch.maos({ a: { local: a }, b: { local: b } });
    const g = clamp01(e.garfo ?? (e.pose === 'prova' ? 1 : 0));
    this.garfo.visible = g > 0.01;
    if (this.garfo.visible) {
      const m = ch.mao(1);
      this.garfo.position.set(m.x - 0.01, m.y + 0.07, m.z + 0.02);
      this.garfo.rotation.set(0.2, 0, 0.3);
      this.bocado.material.color.set(e.cor ?? '#f3c43a');
    }
  }
}
