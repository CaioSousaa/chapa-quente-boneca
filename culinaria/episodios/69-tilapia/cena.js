// Culinária, Ep. 69: filé de tilápia (receita, molde F3 com cena de diálogo). Vídeo 100% 3D.
// Cena 0 (0 a ATRASO_VOZ s): na barraquinha (placa genérica, sem o nome do prato), o velho (o mesmo tipo do yakisoba)
// pousa no balcão o prato com o filé esfarelado e uma poça de água; a fala dele é o voz-velho.mp3. Depois a Bea:
// farofa no garfo; o truque (seca e não mexe); papel-toalha, sal e colorau, película de farinha; antiaderente com
// óleo brilhando; lado bonito pra baixo; os bracinhos de proteína agarrados no metal (com coraçõezinhos de ex) que
// largam quando a casquinha doura; a borda resiste; vira uma vez; ponto em lascas (flash do meio transparente, X);
// limão só no prato; fecho com FILÉ DE TILÁPIA e a capa do Vol. 02, o velho de joinha. Regras: sem moldura/inset;
// nos closes só os braços entram; objetos presos à mão; legenda a 80%; sem termômetro; sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, Frigideira55 } from './pecas55.js';
import { capaApostila, PratoBrig } from './pecas56.js';
import { limao } from './pecas57.js';
import { Velho, barraquinha } from './pecas58.js';
import { File, Farelo, folhaPapel, rolo, Proteinas, COR } from './pecas69.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['farofa', 'seca', 'mexe', 'ex', 'transparente'],
};

export const ATRASO_VOZ = 2.15;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const FALA_VELHO = [['Aqui', 0.0, 0.48], ['seu', 0.64, 0.88], ['filé', 0.96, 1.28], ['de', 1.32, 1.36], ['tilápia.', 1.48, 2.03]];

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    file0: q('Filé?'), farofa: q('farofa'), veio: q('véio'), vem: q('Vem'), seca: q('seca'), naomexe: q('não mexe'),
    tres1: q('Três filés'), dois: q('dois lados'), tres2: q('Três quartos'), sal: q('sal'), colorau: q('colorau'),
    duas: q('Duas'), farinha: q('farinha'), bate: q('bate'), pelicula: q('película'), antiad: q('Antiaderente'), oleo: q('óleo'),
    brilhou: q('Brilhou'), escorre: q('escorre'), pode: q('Pode'), lado: q('Lado'), mexe2: q('mexe', 2),
    sabe: q('Sabe'), proteina: q('proteína'), ex: q('ex'), quando: q('Quando'), larga: q('larga'), solta: q('solta'),
    levantou: q('Levantou'), resistiu: q('resistiu'), mais: q('Mais um'), vira: q('Vira'), espatula: q('espátula'),
    ponto: q('Ponto'), garfo: q('garfo'), branco: q('Branco'), transp: q('transparente'), lascas: q('lascas'),
    limao: q('Limão'), molhar: q('molhar'), parabens: q('Parabéns'), agora: q('Agora'), essa: q('Essa receita'),
  };
  tempos.palavras.unshift(...FALA_VELHO.map(([palavra, inicio, fim]) => ({ palavra, inicio, fim })));
  const B = {
    s1: ATRASO_VOZ, s1b: T.veio - 0.75, s2: T.vem - 0.12, s3: T.tres1 - 0.12, s4: T.tres2 - 0.12, s5: T.duas - 0.12, s6: T.antiad - 0.12,
    s7: T.brilhou - 0.12, s8: T.lado - 0.12, s9: T.sabe - 0.12, s10: T.quando - 0.12, s11: T.levantou - 0.12, s12: T.vira - 0.12,
    s13: T.ponto - 0.12, s14: T.branco - 0.12, s15: T.limao - 0.12, s16: T.parabens - 0.12, s17: T.essa - 0.12,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const W0 = [-0.95, TOPO, 0.75];
  const tab = tabua(0.34, 0.3); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const velho = new Velho(); velho.g.scale.setScalar(1.18); velho.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(velho.g);
  const CH = [-0.3, 0, 0.22], CHT = [-0.95, 0, 0.2], VK = [-1.28, 0, 0.26];

  // ---------------------------------------------------------------- barraquinha
  const ST = [40, 0, 0];
  const barra = barraquinha('LANCHES'); barra.position.set(...ST); scene.add(barra);
  const SL = (p) => add3(ST, p);
  const BALC = barra.userData.balcao;
  const VB = SL([-0.05, 0, -0.5]), VROT = 0.25;
  const CB = SL([0.98, 0, 0.12]), CROT = -0.85;
  const PR0 = SL([0.42, BALC, 0.1]);

  // ---------------------------------------------------------------- objetos
  const frig = new Frigideira55(); frig.g.scale.set(1.3, 1, 1.3); scene.add(frig.g);
  const prato = new PratoBrig(); prato.monte.visible = false; scene.add(prato.g);      // o prato do velho (farofa)
  const pratoF = new PratoBrig(); pratoF.monte.visible = false; scene.add(pratoF.g);   // a farinha
  const pratoB = new PratoBrig(); pratoB.monte.visible = false; scene.add(pratoB.g);   // o filé servido
  for (const pr of [prato, pratoF, pratoB]) pr.rachas.visible = false;   // (as rachaduras são do prato de brigadeiro)
  const montFar = malha(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.farinha, { rugosidade: 1 }), [0, 0.008, 0], undefined, [0.08, 0.008, 0.08]);
  pratoF.g.add(montFar);
  const poca = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: COR.agua, roughness: 0.05, transparent: true, opacity: 0.8 })); scene.add(poca);
  const farelo = new Farelo(scene, 60);
  const fareloG = new Farelo(scene, 10);
  const files = [0, 1, 2].map(() => { const f = new File(0.13, 0.07); scene.add(f.g); return f; });
  const filB = new File(0.14, 0.075); scene.add(filB.g);     // o filé da velha (servido / o do ponto)
  const folha = folhaPapel(); scene.add(folha);
  const rl = rolo(); scene.add(rl);
  const prot = new Proteinas(scene, 5);
  const metal = malha(new THREE.CircleGeometry(0.25, 40).rotateX(-Math.PI / 2), mat('#2c2f35', { rugosidade: 0.35, metal: 0.4 })); scene.add(metal);
  const gf = garfo(); gf.scale.setScalar(0.8); scene.add(gf);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const capOleo = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2c43a', { rugosidade: 0.1 }), [0, 0.002, 0], undefined, [0.018, 0.008, 0.022]);
  const capColorau = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.colorau, { rugosidade: 0.9 }), [0, 0.002, 0], undefined, [0.012, 0.008, 0.016]);
  colher.add(capOleo, capColorau);
  const esp = (() => { const g = grupo(); g.add(malha(new THREE.BoxGeometry(0.11, 0.003, 0.09), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 }), [0, 0.0015, 0.04])); g.add(malha(new THREE.CylinderGeometry(0.006, 0.007, 0.2, 8), mat('#1d1e22'), [0, 0.06, -0.08], [-Math.PI / 2 + 0.55, 0, 0])); g.userData.pega = [0, 0.1, -0.15]; return g; })();
  scene.add(esp);
  const lim = limao(); lim.scale.setScalar(1.3); scene.add(lim);
  const salPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 26, { jit: 0.04 });
  const colPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat(COR.colorau, { rugosidade: 0.8 }), 26, { jit: 0.04 });
  const farPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 1 }), 26, { jit: 0.03 });
  const fareloCai = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#efe3cf', { rugosidade: 0.75 }), 10, { jit: 0.02 });
  const gotas = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#d8f0a8', { rugosidade: 0.1 }), 8, { jit: 0.02 });
  const vapor = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.6, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plNome = pilula('FILÉ DE TILÁPIA', { fundo: '#ffffff', larg: 0.82, alt: 0.16 });
  scene.add(plNome);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol02.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.03, 0]);
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 0.9, o.az ?? 0, o.el ?? 58, { ty: 0.47, empurra: 0.96, ...o });
  const closeTab = (t, o = {}) => P(t, add3(WD, [0, 0.04, 0]), o.d ?? 0.85, 0, o.el ?? 60, { ty: 0.47, empurra: 0.97, ...o });
  const MEIO = (t, x = -0.3, d = 3.4, o = {}) => P(t, [x, 1.3, 0.5], d, 0, o.el ?? 6, { ty: 0.5, ...o });
  const BARRA = (t, d = 4.8, o = {}) => P(t, SL([0.44, 1.2, 0.02]), d, -14, 12, { ty: 0.5, ...o });
  const cam = roteiroCamera([
    P(0, SL([0.46, 1.28, 0.06]), 4.3, -6, 13, { ty: 0.5, empurra: 0.9, gira: 1 }),   // plano médio: o velho entregando o prato (aproxima devagar)
    P(B.s1, add3(PR0, [0.02, 0.03, 0.02]), 0.68, -90, 70, { ty: 0.52, empurra: 0.93 }),
    BARRA(B.s1b, 4.3, { empurra: 0.97 }),
    MEIO(B.s2, -0.3, 3.4),
    closeTab(B.s3), closeTab(B.s4), closeTab(B.s5, { d: 0.75 }),
    closePan(B.s6, { d: 1.0 }), closePan(B.s7, { d: 0.95 }), closePan(B.s8),
    P(B.s9, add3(PZ, [0, 0.03, 0]), 0.42, 0, 18, { ty: 0.5, empurra: 0.95 }),
    closePan(B.s11, { d: 0.75, el: 50 }), closePan(B.s12, { d: 0.85 }),
    closePan(B.s13, { d: 0.6, el: 55 }), closePan(B.s14, { d: 0.5, el: 55 }),
    closeTab(B.s15, { d: 0.8 }),
    MEIO(B.s16, -0.85, 4.6),
    P(B.s17, [-0.85, 1.4, 0.5], 5.8, 0, 5, { ty: 0.5, tx: 0.42, empurra: 0.98 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const BASE = () => local(frig.g, [0, 0.0095, 0]);
  const VAGAS = [[-0.05, -0.06, 0.4], [0.06, -0.01, -0.3], [-0.03, 0.065, 0.15]];   // [x, z, rotY] dos 3 filés
  const todos = [frig.g, prato.g, pratoF.g, pratoB.g, poca, folha, rl, metal, gf, colher, esp, lim, X1, OK1, filB.g, ...files.map((f) => f.g)];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** o prato do velho: filé esfarelado (farofa), pedaços grudados e uma poça de água */
  const pratoRuim = (t, pp, dyMonte = 0, rot = [0, 0, 0]) => {
    prato.g.visible = true; prato.g.position.set(...pp); prato.g.rotation.set(...rot); prato.g.scale.setScalar(1.35); prato.g.updateMatrixWorld(true);
    // poça e farelo em coordenadas do prato (seguem a inclinação)
    poca.visible = true; poca.position.copy(prato.g.localToWorld(new THREE.Vector3(0.011, 0.0105, -0.005))); poca.quaternion.copy(prato.g.quaternion); poca.scale.set(0.115, 1, 0.1);
    const c0 = prato.g.localToWorld(new THREE.Vector3(0, 0.01, 0)).toArray();
    farelo.set({ centro: c0, R: 0.1, tam: 0.0095, dy: (i) => (i < 14 ? dyMonte : 0), plano: [rot[0], rot[2]] });
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tab.visible = true;
    farelo.esconder(); fareloG.esconder();
    prot.g.visible = false;
    for (const f of [salPo, colPo, farPo, fareloCai, gotas]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    frig.g.visible = true; frig.g.position.set(...PZ); frig.g.rotation.set(0, 0, 0); frig.setCabo(2.5); frig.setOleo(0); frig.setBolhas(t, []);
    frig.mOleo.color.set('#f2c43a'); frig.mOleo.opacity = 0.62;
    capOleo.visible = false; capColorau.visible = false;
    chef.expressao('feliz'); velho.expressao('feliz');
    let cm = null, vl = null;
    const depois = [];
    const naBarra = t < B.s2;
    sombra(naBarra ? SL([0.3, 0.95, 0]) : [-0.4, 0.95, 0.6]);
    const b = BASE();
    files.forEach((f) => f.g.scale.setScalar(1));
    const filesEm = (centro, e, n = 3, dy = () => 0, rot = 0) => files.forEach((f, i) => {
      f.g.visible = i < n; if (i >= n) return;
      const [x, z, ry] = VAGAS[i];
      f.g.position.set(...add3(centro, [x, dy(i), z])); f.g.rotation.set(rot, ry, 0); f.aplicar(e);
    });

    if (t < B.s1) {
      // ============ CENA 0: o velho pousa o prato de farofa e poça no balcão; ela se inclina pra olhar
      posa(chef, CB, CROT, 0.14 * S(t, 1.55, 2.05));
      posa(velho, VB, VROT);
      // o velho estende o prato (inclinado pra ela e pra câmera, a farofa e a poça à vista), segura e pousa no balcão
      const SOBE = 0.45, POUSA = 1.55, SOLTA = 1.8, PEGA_V = [-0.11, 0.022, -0.05];
      const MOSTRA = SL([0.3, 1.16, 0.14]);
      if (t < SOLTA) {
        const k1 = S(t, 0.0, SOBE), k2 = S(t, POUSA, SOLTA);
        const pp = mix3(mix3(SL([0.08, 1.05, -0.2]), MOSTRA, k1), add3(PR0, [0, 0.012, 0]), k2);
        pp[1] += 0.008 * Math.sin(t * 5) * (1 - k2);
        prato.g.position.set(...pp); prato.g.rotation.set(0.62 * (1 - k2), 0, -0.1 * (1 - k2)); prato.g.scale.setScalar(1.35); prato.g.updateMatrixWorld(true);
        vl = { pos: VB, rot: VROT, b: { mundo: pega(prato.g, PEGA_V) }, olhar: local(chef.cab.g, [0, 0, 0.3]) };
        depois.push(() => { prende(velho, prato.g, 1, PEGA_V); pratoRuim(t, prato.g.position.toArray(), 0, [prato.g.rotation.x, 0, prato.g.rotation.z]); });
      } else {
        pratoRuim(t, add3(PR0, [0, 0.0, 0]));
        vl = { pos: VB, rot: VROT, b: { mundo: mix3(add3(PR0, [-0.13, 0.05, -0.06]), local(velho.corpo, [0.22, 0.84, 0.32]), S(t, SOLTA, SOLTA + 0.35)) }, olhar: local(chef.cab.g, [0, 0, 0.3]) };
      }
      const apoio = S(t, 1.55, 2.05);
      cm = { pos: CB, rot: CROT, incl: 0.14 * apoio, ma: { mundo: mix3(local(chef.corpo, [-0.3, 0.55, 0.1]), SL([0.6, BALC + 0.012, -0.04]), apoio) }, mb: { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.1]), SL([0.66, BALC + 0.012, 0.25]), apoio) }, olhar: PR0 };
      chef.expressao(t > 0.6 ? 'meh' : 'feliz');
    } else if (t < B.s1b) {
      // ============ "Filé? Tu quis dizer farofa": o garfo (na mão) levanta farelo, que cai de volta
      posa(chef, CB, CROT, 0.08);
      const desce = S(t, B.s1 + 0.05, B.s1 + 0.45), sobe = S(t, T.farofa - 0.5, T.farofa);
      const tq = T.farofa + 0.15;
      const ponta = add3(PR0, [0.0, 0.03 + (1 - desce) * 0.1 + 0.05 * sobe, 0.0]);
      gf.visible = true; gf.position.set(...ponta); gf.rotation.set(0.15, 0, -0.55);
      cm = { pos: CB, rot: CROT, incl: 0.08, ma: { mundo: SL([0.6, BALC + 0.012, -0.04]) }, mb: { mundo: pega(gf, [0, 0.31, 0]) }, olhar: PR0, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => {
        prende(chef, gf, 1, [0, 0.31, 0]);
        pratoRuim(t, PR0);
        const tip = gf.position.toArray();
        if (t < tq) fareloG.set({ centro: add3(tip, [0, 0.002, 0]), R: 0.012, tam: 0.006 });
        fareloCai.set(t, tq, B.s1b, add3(tip, [0, 0.0, 0]), add3(PR0, [0, 0.012, 0]), 0.006);
      });
      chef.expressao(t > T.farofa ? 'meh' : 'susto');
    } else if (t < B.s2) {
      // ============ "né, véio do cão?": ela se endireita e aponta o garfo pro velho, que sorri
      posa(chef, CB, CROT, 0.08 * (1 - S(t, B.s1b, B.s1b + 0.35)));
      posa(velho, VB, VROT);
      pratoRuim(t, PR0);
      const rosto = local(velho.cab.g, [0, 0, 0.3]);
      const ergue = S(t, B.s1b + 0.05, B.s1b + 0.45);
      gf.visible = true;
      cm = { pos: CB, rot: CROT, incl: 0.08 * (1 - S(t, B.s1b, B.s1b + 0.35)), mb: { mundo: mix3(local(chef.corpo, [0.3, 0.62, 0.15]), local(chef.corpo, [0.2, 1.02, 0.42]), ergue) }, olhar: rosto };
      depois.push(() => {
        const m = chef.mao(1);
        const dir = new THREE.Vector3(...rosto).sub(m).normalize();
        gf.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.lerp(new THREE.Vector3(0, -1, 0), 1 - ergue).normalize());
        gf.position.set(0, 0, 0); gf.updateMatrixWorld(true);
        prende(chef, gf, 1, [0, 0.31, 0]);
      });
      vl = { pos: VB, rot: VROT, olhar: local(chef.cab.g, [0, 0, 0.3]) };
      chef.expressao('meh');
    } else if (t < B.s3) {
      // ============ "Vem que eu mostro: seca o filé e não mexe": o rolo de papel na mão; o dedo de "não mexe"
      posa(chef, CH, 0);
      const sobe = S(t, B.s2 + 0.1, B.s2 + 0.6);
      // a ponta do rolo (com o tubo de papelão) virada pra câmera
      rl.visible = true; rl.rotation.set(0, Math.PI / 2 - 0.35, 0); rl.position.set(...local(chef.corpo, [0.32, 0.8 + 0.35 * sobe, 0.36]));
      const naoMexe = S(t, T.naomexe - 0.3, T.naomexe);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(rl, rl.userData.pega) }, ma: { local: mix3([-0.3, 0.8, 0.3], [-0.26 + 0.05 * Math.sin(t * 14), 1.22, 0.34], naoMexe) }, olhar: c.pos };
      depois.push(() => prende(chef, rl, 1, rl.userData.pega));
      chef.expressao('feliz');
    } else if (t < B.s4) {
      // ============ três filés na tábua; a folha de papel aperta um lado, os filés viram e aperta o outro
      const vira = S(t, T.dois - 0.2, T.dois + 0.3);
      filesEm(WD, { cozido: 0 }, 3, (i) => 0.03 * Math.sin(Math.PI * vira), Math.PI * vira);
      files.forEach((f) => { if (vira > 0.5) f.g.position.y += 0.018; });
      const aperta = (a0, a1) => S(t, a0, a0 + 0.3) * (1 - S(t, a1 - 0.3, a1));
      const k = Math.max(aperta(B.s3 + 0.1, T.dois - 0.25), aperta(T.dois + 0.35, B.s4 - 0.05));
      folha.visible = k > 0.01;
      const yF = 0.024 + 0.05 * (1 - k);
      folha.position.set(...add3(WD, [0, yF, 0])); folha.rotation.set(0, 0, 0);
      const esf = 0.004 * Math.sin(t * 18);
      cm = { pos: CHT, rot: 0, ma: k > 0.01 ? { mundo: add3(WD, [-0.05 + esf, yF + 0.025, 0.0]) } : { mundo: add3(WD, [-0.05, 0.2, -0.3]) }, mb: k > 0.01 ? { mundo: add3(WD, [0.05 - esf, yF + 0.025, 0.02]) } : { mundo: add3(WD, [0.05, 0.2, -0.3]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.s5) {
      // ============ sal (pitada dos dedos) e colorau (colher), só na hora
      const kc = S(t, T.colorau - 0.3, T.colorau + 0.6);
      filesEm(WD, { cozido: 0, colorau: kc });
      const salK = S(t, B.s4 + 0.1, B.s4 + 0.4) * (1 - S(t, T.sal + 0.9, T.sal + 1.2));
      const esf = 0.005 * Math.sin(t * 24);
      if (t < T.sal + 1.2) {
        cm = { pos: CHT, rot: 0, mb: { mundo: mix3(add3(WD, [0.04, 0.2, -0.3]), add3(WD, [0.0 + esf, 0.14, 0.0]), salK) } };
        depois.push(() => { const m = chef.mao(1); salPo.set(t, T.sal - 0.3, T.sal + 0.9, [m.x, m.y - 0.03, m.z], add3(WD, [0, 0.02, 0]), 0.0025); });
      } else {
        const u0 = T.sal + 1.2, u1 = B.s5 - 0.05, u = (t - u0) / (u1 - u0);
        const vira = S(u, 0.4, 0.65);
        colher.visible = true; capColorau.visible = vira < 0.5;
        const cc = mix3(add3(WD, [0.03, 0.18, -0.28]), add3(WD, [0.0, 0.08, 0.0]), S(u, 0, 0.3) * (1 - S(u, 0.85, 1)));
        colher.position.set(...cc); colher.rotation.set(-0.4, 0, -0.3 - 1.3 * vira);
        cm = { pos: CHT, rot: 0, mb: { mundo: pega(colher, [0, 0.13, 0]) } };
        depois.push(() => { prende(chef, colher, 1, [0, 0.13, 0]); if (vira > 0.2 && vira < 0.95) colPo.set(t, u0 + 0.4 * (u1 - u0), u0 + 0.7 * (u1 - u0), local(colher, [0, 0, 0]), add3(WD, [0, 0.02, 0]), 0.0028); });
      }
      Object.assign(cm, { olhar: WD, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s6) {
      // ============ farinha: o filé (na mão, pela cauda) passa no prato e leva batidinhas até ficar só uma película
      pratoF.g.visible = true; pratoF.g.position.set(...add3(WD, [0.0, 0, 0.0])); pratoF.g.scale.setScalar(1.0);
      const f = files[0];
      const mergulha = S(t, B.s5 + 0.2, T.farinha + 0.2) * (1 - S(t, T.farinha + 0.5, T.farinha + 0.9));
      const bate = t > T.bate - 0.2 ? Math.abs(Math.sin((t - T.bate) * 12)) * (1 - S(t, B.s6 - 0.5, B.s6 - 0.2)) : 0;
      const capa = S(t, T.farinha - 0.1, T.farinha + 0.4) * (1 - 0.55 * S(t, T.bate, T.pelicula + 0.5));
      const centro = add3(WD, [0, 0.012 + 0.09 * (1 - mergulha) + 0.015 * bate, 0]);
      f.g.visible = true; f.g.position.set(...centro); f.g.rotation.set(0, 0.2, -0.15 * (1 - mergulha)); f.aplicar({ cozido: 0, colorau: 1, farinha: capa });
      cm = { pos: CHT, rot: 0, mb: { mundo: local(f.g, [-0.058, 0.012, 0]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
      if (bate > 0.05) farPo.set(t, T.bate, B.s6 - 0.3, local(f.g, [0.02, 0, 0]), add3(WD, [0, 0.01, 0]), 0.0025);
    } else if (t < B.s8) {
      // ============ antiaderente no fogo médio-alto, a colher de óleo; o óleo brilha e escorre fácil (a frigideira inclina), sem fumaça
      il.userData.setFogo(0.7, t);
      const kO = S(t, T.oleo - 0.1, T.oleo + 0.5);
      if (t < B.s7) {
        frig.setOleo(0.04 * kO);
        const u0 = B.s6 + 0.2, u = (t - u0) / (B.s7 - 0.1 - u0);
        const vira = S(u, 0.45, 0.65);
        colher.visible = u < 1; capOleo.visible = vira < 0.5;
        const cc = mix3(add3(b, [0.03, 0.2, -0.3]), add3(b, [0.0, 0.07, 0.0]), S(u, 0, 0.35) * (1 - S(u, 0.85, 1)));
        colher.position.set(...cc); colher.rotation.set(-0.4, 0, -0.3 - 1.3 * vira);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(colher, [0, 0.13, 0]) } };
        depois.push(() => prende(chef, colher, 1, [0, 0.13, 0]));
      } else {
        frig.setOleo(0.04);
        const inclina = S(t, T.escorre - 0.2, T.escorre + 0.3) * (1 - S(t, T.pode - 0.2, T.pode + 0.2));
        frig.g.rotation.set(0, 0, 0.12 * inclina); frig.g.position.y += 0.024 * inclina;   // o lado baixo não afunda na grelha
        frig.mOleo.emissive.set('#5a3a00'); frig.mOleo.emissiveIntensity = 0.25 + 0.35 * Math.abs(Math.sin(t * 3));
        cm = { pos: CH, rot: 0, mb: { mundo: frig.cabo.localToWorld(V.set(0, 0.012, frig.R + 0.17)).toArray() } };
        okEm(add3(b, [0.1, 0.1, 0.05]), S(t, T.pode, T.pode + 0.3));
      }
      Object.assign(cm, { olhar: PZ, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s9) {
      // ============ lado bonito pra baixo, sem encostar; a espátula parada no ar
      il.userData.setFogo(0.7, t);
      frig.setOleo(0.04);
      const entra = [0, 1, 2].map((i) => S(t, B.s8 + 0.1 + i * 0.5, B.s8 + 0.55 + i * 0.5));
      files.forEach((f, i) => {
        const [x, z, ry] = VAGAS[i];
        f.g.visible = t > B.s8 + i * 0.5 - 0.1;
        f.g.position.set(...mix3(add3(b, [x + 0.03, 0.12, z - 0.3]), add3(b, [x, 0.0, z]), entra[i])); f.g.rotation.set(0, ry, 0);
        f.aplicar({ cozido: 0.05, colorau: 1, farinha: 0.45 });
      });
      const ativa = entra.findIndex((k) => k > 0 && k < 1);
      frig.setBolhas(t, [[0, 0, 0.09, Math.min(1, entra[0] * 2)]]);
      if (ativa >= 0) cm = { pos: CH, rot: 0, mb: { mundo: local(files[ativa].g, [-0.058, 0.012, 0]) } };
      else {
        esp.visible = true; esp.position.set(...add3(b, [0.05, 0.1, 0.0])); esp.rotation.set(0, 0, 0);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(esp, esp.userData.pega) } };
        depois.push(() => prende(chef, esp, 1, esp.userData.pega));
      }
      Object.assign(cm, { olhar: PZ, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s11) {
      // ============ animação: os bracinhos de proteína agarram o metal (corações de ex); a casquinha doura, eles largam e se dão as mãos
      metal.visible = true; metal.position.set(...add3(PZ, [0, 0.0015, 0]));
      frig.g.visible = true; il.userData.setFogo(0.7, t);
      prot.g.visible = true; prot.g.position.set(...add3(PZ, [0, 0.0015, 0]));
      const ab = S(t, T.proteina - 0.3, T.proteina + 0.3), so = S(t, T.larga - 0.2, T.larga + 0.3), des = 0.08 * S(t, T.solta - 0.2, T.solta + 0.8);
      prot.set(t, ab, so, des, tela.q);
      const dour = S(t, T.quando, T.quando + 1.0);
      const f = files[0];
      f.g.visible = t >= B.s10; f.g.position.set(...add3(PZ, [des, 0.034, -0.03])); f.g.rotation.set(0, 0, 0); f.g.scale.setScalar(1.6); f.aplicar({ cozido: 0.3, farinha: 0.45, crostaA: dour, crostaB: 0.3 * dour, colorau: 1 });
    } else if (t < B.s12) {
      // ============ levantou a borda e resistiu? a espátula tenta e volta
      il.userData.setFogo(0.7, t);
      frig.setOleo(0.04);
      filesEm(b, { cozido: 0.4, colorau: 1, farinha: 0.45, crostaA: 0.5 });
      frig.setBolhas(t, [[0, 0, 0.09, 0.8]]);
      const f = files[0];
      const tenta = S(t, T.levantou, T.levantou + 0.4) * (1 - S(t, T.resistiu + 0.2, T.resistiu + 0.5));
      f.g.rotation.set(0, VAGAS[0][2], 0.22 * tenta);
      esp.visible = true;
      const ep = local(f.g, [0.06, -0.001, 0]);
      esp.position.set(...mix3(add3(ep, [0.06, 0.18, -0.42]), ep, S(t, B.s11, T.levantou) * (1 - S(t, T.mais, T.mais + 0.4)))); esp.rotation.set(0, -Math.PI / 2 + VAGAS[0][2], 0.22 * tenta);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(esp, esp.userData.pega) }, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(chef, esp, 1, esp.userData.pega));
    } else if (t < B.s13) {
      // ============ vira uma vez só, com espátula larga, inteiro e dourado (a frigideira chia)
      il.userData.setFogo(0.7, t);
      frig.setOleo(0.04);
      frig.setBolhas(t, [[0, 0, 0.09, 1]]);
      const vir = [0, 1, 2].map((i) => S(t, B.s12 + 0.3 + i * 0.75, B.s12 + 0.9 + i * 0.75));
      files.forEach((f, i) => {
        const [x, z, ry] = VAGAS[i];
        f.g.visible = true;
        const k = vir[i];
        f.g.position.set(...add3(b, [x, 0.06 * Math.sin(Math.PI * k) + 0.022 * (1 - Math.cos(Math.PI * k)) / 2, z])); f.g.rotation.set(Math.PI * k, ry, 0);
        f.aplicar({ cozido: 0.6, colorau: 1, farinha: 0.45, crostaA: 1, crostaB: 0.2 });
      });
      const ativa = vir.findIndex((k) => k > 0 && k < 1);
      const fi = ativa >= 0 ? ativa : vir.filter((k) => k >= 1).length < 3 ? vir.findIndex((k) => k <= 0) : 2;
      esp.visible = true;
      const fg0 = files[Math.max(0, fi)].g.position;
      const kf = ativa >= 0 ? vir[ativa] : 0;
      const tFim = B.s12 + 0.9 + 2 * 0.75, sai = S(t, tFim + 0.15, tFim + 0.55);
      esp.position.set(fg0.x + 0.06 * sai, b[1] + 0.06 * Math.sin(Math.PI * kf) - 0.003 + 0.2 * sai, fg0.z - 0.03 - 0.35 * sai); esp.rotation.set(-0.3 * Math.sin(Math.PI * kf), 0, 0);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(esp, esp.userData.pega) }, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(chef, esp, 1, esp.userData.pega));
    } else if (t < B.s15) {
      // ============ ponto: o garfo na parte mais grossa afasta a carne; branco, opaco, em lascas (flash do meio transparente, X)
      il.userData.setFogo(0.4, t);
      frig.setOleo(0.03);
      filesEm(b, { cozido: 1, colorau: 1, farinha: 0.3, crostaB: 1 }, 3);
      const f = files[0];
      const flash = t > T.transp - 0.25 && t < T.transp + 0.55;
      f.aplicar({ cozido: flash ? 0.2 : 1, colorau: 1, farinha: 0.3, crostaB: 1, lascas: S(t, T.garfo + 0.3, T.garfo + 0.9), transparente: flash ? 1 : 0 });
      gf.visible = true;
      const gp = local(f.g, [0.035, 0.03, 0]);
      gf.position.set(...mix3(add3(gp, [0.03, 0.1, -0.25]), add3(gp, [0, -0.006, 0]), S(t, B.s13 + 0.1, T.garfo + 0.2))); gf.rotation.set(-0.4, 0, -0.3);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(gf, [0, 0.32, 0]) }, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(chef, gf, 1, [0, 0.32, 0]));
      if (flash) xisEm(add3(gp, [0.04, 0.06, 0.04]), S(t, T.transp - 0.2, T.transp + 0.05), 0.6);
      else if (t > T.lascas) okEm(add3(gp, [0.05, 0.06, 0.04]), S(t, T.lascas, T.lascas + 0.3));
    } else if (t < B.s16) {
      // ============ limão só no prato: o filé no prato e o limão (na mão) espremido por cima
      pratoB.g.visible = true; pratoB.g.position.set(...WD); pratoB.g.scale.setScalar(1.0);
      filB.g.visible = true; filB.g.position.set(...add3(WD, [0, 0.008, 0])); filB.g.rotation.set(0, 0.3, 0); filB.aplicar({ cozido: 1, colorau: 1, farinha: 0.3, crostaB: 1 });
      const lv = S(t, B.s15 + 0.1, B.s15 + 0.5), sai = S(t, B.s16 - 0.4, B.s16 - 0.05);
      lim.visible = true;
      lim.position.set(...mix3(add3(WD, [-0.02, 0.2, -0.3]), add3(WD, [0.01, 0.12, 0.01]), lv * (1 - sai))); lim.rotation.set(Math.PI - 0.55, 0, 0.35);
      lim.scale.set(1.3, 1.3 * (1 - 0.12 * Math.max(0, Math.sin((t - B.s15) * 8)) * (lv > 0.9 ? 1 : 0)), 1.3);
      cm = { pos: CHT, rot: 0, ma: { mundo: pega(lim, [-0.036, -0.012, 0]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => { prende(chef, lim, 0, [-0.036, -0.012, 0]); gotas.set(t, B.s15 + 0.6, B.s16 - 0.5, local(lim, [0, 0.01, 0]), add3(WD, [0, 0.02, 0]), 0.004); });
    } else {
      // ============ Parabéns (FILÉ DE TILÁPIA): ela serve o filé inteiro ao velho, que faz joinha; a capa do Vol. 02
      posa(chef, CH, -0.25);
      posa(velho, VK, 0.35);
      const leva = S(t, B.s16 + 0.15, T.agora - 0.1);
      const pp = mix3([-0.55, TOPO, 0.66], [-0.98, TOPO, 0.62], leva);
      pratoB.g.visible = true; pratoB.g.position.set(...pp); pratoB.g.scale.setScalar(0.95);
      filB.g.visible = true; filB.g.position.set(...add3(pp, [0, 0.008, 0])); filB.g.rotation.set(0, 0.3, 0); filB.aplicar({ cozido: 1, colorau: 1, farinha: 0.3, crostaB: 1 });
      const solta = S(t, T.agora, T.agora + 0.4);
      if (t < B.s17) {
        cm = { pos: CH, rot: -0.25, ma: { mundo: mix3(pega(pratoB.g, [0.12, 0.02, 0.0]), local(chef.corpo, [-0.3, 0.55, 0.12]), solta) }, olhar: t < T.agora ? pp : c.pos };
        if (t > T.agora) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.2, t);
      } else {
        posa(chef, CH, 0.05);
        const aponta = S(t, B.s17 + 0.1, B.s17 + 0.6);
        cm = { pos: CH, rot: 0.05, ma: { local: [-0.3, 0.8, 0.3] }, mb: { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), [-0.04, 1.72 + 0.015 * Math.sin(t * 3), 0.55], aponta) }, olhar: [1.2, 1.6, 3] };
      }
      vl = { pos: VK, rot: 0.35, b: t > T.agora + 0.2 ? Velho.joinha(t) : null, olhar: t > T.agora ? [-0.6, 1.6, 4] : pp };
    }

    const piscar = (who, off) => { const c = who.cab; if (!c.olhoE.visible || !c.olhoD.visible) return; if ((t + off) % 3.4 < 0.12) { c.olhoE.scale.y = 0.12; c.olhoD.scale.y = 0.12; } };
    piscar(chef, 0.7); piscar(velho, 1.9);
    // pessoas
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    velho.g.visible = !!vl;
    if (vl) {
      posa(velho, vl.pos, vl.rot ?? 0);
      if (vl.olhar) olha(velho, vl.olhar, 0.3);
      velho.maos({ a: vl.a ?? null, b: vl.b ?? null });
    }
    for (const f of depois) f();
    tela.janela(plNome, t, T.parabens + 0.05, B.s17 - 0.05, 0.5, 0.115, 0.82, plNome.userData.larg, 0.3);
    const kc = t < T.essa + 0.15 ? 0 : pop(t, T.essa + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.83, 0.38, 0.26, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
