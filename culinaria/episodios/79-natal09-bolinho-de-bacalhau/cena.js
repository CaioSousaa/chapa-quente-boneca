// Culinária, Ep. 79 (Natal 9/20): bolinho de bacalhau. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close da panela de óleo dourado e translúcido; um bolinho de massa crua cai, borbulha, racha e se desfaz em
// pedaços e farelo encharcado; a escumadeira pesca só migalhas. Plano médio (de gorro): ela despeja o farelo no prato e
// põe as mãos na cintura ("Hoje não, bebê"). Série: plano médio, fala natural, piscadinha no nome do prato, placa 9/20.
// Receita: bacalhau desfiado cai na tigela de vidro com água e vai pra geladeira (6 H); batata entra na água fervendo
// (15 MIN) e escorre no escorredor; o bacalhau no fogo brando (5 MIN); desfia no pano, que fecha numa trouxinha, torce
// e pinga; refoga azeite, cebola e alho, entra o bacalhau (5 MIN); amassa a batata, 2 colheres de farinha, salsinha e
// pimenta; ela prova (sal só se precisar); bolinha entre as mãos, rola na farinha de rosca, bandeja no freezer (20 MIN);
// o palito de fósforo boia no óleo e acende sozinho (ponto); poucos por vez, vira quando doura; flash do óleo frio
// encharcando (X). Fecho: travessa com bolinhos dourados, um aberto (miolo com fiapos e salsinha), limão e salsinha;
// ela levanta a travessa de gorro, BOLINHO DE BACALHAU, pisca-pisca e FALTAM 11.
// Regras: legenda a 80%; closes só com o braço fino; objetos presos à mão; comida realista (lisa, com brilho).
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, ruido } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, colher as colherPau, garrafaAzeite, escorredor } from './modelos.js';
import { Tela, S, mix3, orb, enq, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { ilha, Frigideira55, Respingos, escumadeira, tabua } from './pecas55.js';
import { PiscaPisca, gorro, placaSerie, placaFaltam, travessaOval, relogioPlaca, placaTexto, matPano } from './pecas73.js';
import { potinho, saleiro } from './pecas78.js';
import { Panela, Bolhas, xicara, tigelinha, meioLimao } from './pecas76.js';
import {
  Bolinho, MeioBolinho, Pedacos, BolhasOleo, Trouxa, Geladeira79, Fosforo, amassador, moedor, pratoRaso, pratoRosca,
  tigelaVidro, tigelaGrande, bandeja, MonteMassa, ramoSalsinha, GEO_LASCA, GEO_PEDACO, GEO_FARELO, GEO_CUBINHO,
  GEO_BATATA, GEO_FOLHA, GEO_GRAO, COR_LASCA, BL, Fogo79, texOleo,
} from './pecas79.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xffecd2, chao: 0xb08a60, sol: 2.15, corSol: 0xffe4c0, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['farofa', 'geladeira', 'Escorre', 'brando', 'espreme', 'abrir', 'salsinha', 'freezer', 'fósforo', 'Poucos', 'dourar', 'oito'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const TMP = new THREE.Object3D();
/** ponto p (local) de um objeto em pos/rot/esc, sem mexer em objeto nenhum */
const W3 = (pos, rot, p, esc = 1) => { TMP.position.set(...pos); TMP.rotation.set(rot[0], rot[1], rot[2]); TMP.scale.setScalar(esc); TMP.updateMatrixWorld(true); return TMP.localToWorld(new THREE.Vector3(...p)).toArray(); };
/** queda com gravidade de A (no instante te) até B; fica em B */
const cai = (t, te, A, B, g = 5.5) => {
  const h = Math.max(0.004, A[1] - B[1]);
  const u = clamp01((t - te) / Math.sqrt((2 * h) / g));
  return [lerp(A[0], B[0], u), A[1] - (A[1] - B[1]) * u * u, lerp(A[2], B[2], u)];
};
const espiral = (n, R, i, fase = 0) => { const d = Math.sqrt((i + 0.5) / n) * R, a = i * 2.39996 + fase; return [Math.cos(a) * d, Math.sin(a) * d]; };

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    abre: q('abre'), farofa: q('farofa'), hoje1: q('Hoje'), nao1: q('não'), bebe: q('bebê'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), bol2: q('bolinho', 2),
    duzentos: q('Duzentos'), bac3: q('bacalhau', 3), desfiado: q('desfiado'), seis: q('seis'), molho: q('molho'), geladeira: q('geladeira'),
    oMesmo: q('O mesmo'), batata1: q('batata'), quinze: q('quinze'), ferver: q('ferver'), escorre: q('Escorre'), bem: q('bem'),
    bac4: q('Bacalhau em'), fogo: q('fogo'), brando: q('brando'), cinco1: q('cinco'), desfia: q('Desfia'), espreme: q('espreme'), pano: q('pano'), agua: q('água'), abrir: q('abrir'),
    refoga: q('Refoga'), cebola: q('cebola'), dois: q('dois'), alho: q('alho'), tres: q('três'), azeite: q('azeite'), eO: q('e o bacalhau'), cinco2: q('cinco', 2),
    batata2: q('Batata amassada'), duas: q('duas'), farinha1: q('farinha'), meia: q('meia'), xicara: q('xícara'), salsinha: q('salsinha'), pimenta: q('pimenta'),
    sal: q('Sal'), soSe: q('só se'), precisar: q('precisar'),
    bolinha: q('Bolinha'), farinha2: q('farinha', 2), rosca: q('rosca'), vinte: q('vinte', 2), freezer: q('freezer'),
    parece: q('Parece'), estranho: q('estranho'), termometro: q('termômetro'), palito: q('palito'), fosforo: q('fósforo'), acendeu: q('acendeu'), ta: q('Tá'), ponto: q('ponto'),
    poucos: q('Poucos'), vez: q('vez'), soVira: q('só vira'), dourar: q('dourar'), oleoFrio: q('Óleo frio'), encharca: q('encharca'), merda: q('merda'),
    parabens: q('Parabéns'), agora: q('Agora'), faltam: q('Faltam'), segue: q('Segue'),
  };
  const FIM = tempos.palavras[tempos.palavras.length - 1].fim + 0.6;
  const B = {
    b0b: T.farofa + 0.4, b1: T.trend - 0.1, b2: T.duzentos - 0.12, b2b: T.seis - 0.15, b3: T.oMesmo - 0.12,
    b4: T.bac4 - 0.12, b4b: T.desfia - 0.22, b5: T.refoga - 0.12, b6: T.batata2 - 0.12, b6b: T.sal - 0.3,
    b7: T.bolinha - 0.12, b7b: T.rosca + 0.3, b8: T.parece - 0.12, b8b: T.palito - 0.35, b9: T.poucos - 0.12,
    b9b: T.oleoFrio - 0.15, b10: T.parabens - 0.1, b10b: T.agora - 0.1, b11: T.faltam - 0.04,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [0.3, 0, 0.9];
  const il = ilha({ L: 2.2, boca: [-0.62, -0.12], botaoXZ: [-0.44, -0.32] }); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PANC = add3(ILHA, il.userData.boca);              // boca do cooktop da ilha
  const pisca = new PiscaPisca(scene, [
    [[-3.25, 2.05, -0.985], [-2.5, 2.05, -0.985], 0.06],
    [[-2.5, 2.2, -0.95], [-1.5, 2.2, -0.95], 0.07],
    [[-1.5, 2.05, -0.985], [-0.68, 2.05, -0.985], 0.06],
    [[-0.66, 2.09, -0.765], [0.66, 2.09, -0.765], 0.07],
    [[0.75, 1.745, -0.62], [2.33, 1.745, -0.62], 0.07],
  ], 14);
  const GEL = [2.83, 0, -0.64], GS = 1.1;
  const gel = new Geladeira79(); gel.g.scale.setScalar(GS); gel.g.position.set(...GEL); scene.add(gel.g);
  const luzQ = new THREE.PointLight('#ffe2b8', 0, 1.1, 2); scene.add(luzQ);

  // ---------------------------------------------------------------- lugares
  const CHG = [0.02, 0, 0.2];          // ela, plano médio do gancho e da série
  const PR = [-0.06, TOPO, 0.98];      // prato do farelo
  const ESC_REP = [-0.06, TOPO + 0.03, 0.98];   // escumadeira largada no prato
  const TV = [0.42, TOPO, 0.86];       // tigela de vidro
  const ESC = [PANC[0] + 0.02, TOPO, PANC[2] + 0.3];
  const PN = [0.4, TOPO, 0.8], TD = [0.42, TOPO, 1.07];
  const TIG = [0.4, TOPO, 0.86];
  const CHT = [0.4, 0, 0.2];
  const TIG7 = [0.36, TOPO, 0.64], PRR = [0.44, TOPO, 0.88], BJ = [0.44, TOPO, 1.11];
  const CHF = [PANC[0], 0, 0.2];
  const TRV = [0.42, TOPO, 0.84];

  // ---------------------------------------------------------------- personagem
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const toque = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  const gor = gorro(); gor.position.set(0, 0.3, 0); toque.add(gor);
  const copa = toque.children.filter((c, i) => i > 0 && c !== gor);
  const dedo = () => grupo([malha(new THREE.CapsuleGeometry(0.015, 0.05, 3, 6), mat('#d9a27a', { rugosidade: 0.85 }), [0, 0.06, 0])]);
  const indic = dedo(); chef.bracos[1].mao.add(indic);
  const indicE = dedo(); chef.bracos[0].mao.add(indicE);

  // ---------------------------------------------------------------- panelas e fogo
  const FS = 1.25;
  const fr = new Panela(0.08); fr.g.scale.setScalar(FS); scene.add(fr.g);     // panela funda da fritura
  fr.setCabo(Math.PI + 0.7);
  const TEX_OQ = texOleo(false), TEX_OF = texOleo(true);
  fr.mAgua.map = TEX_OQ; fr.mAgua.emissive = new THREE.Color('#6a3c00'); fr.mAgua.emissiveIntensity = 0.3; fr.mAgua.roughness = 0.1; fr.mAgua.needsUpdate = true;
  const NIV_O = 0.72;
  const OLEO_Y = PANC[1] + fr.topo(NIV_O) * FS;
  const oleo = (quente = true) => { fr.g.visible = true; fr.g.position.set(...PANC); fr.g.rotation.set(0, 0, 0); fr.nivel(NIV_O, '#ffffff', quente ? 0.84 : 0.72); fr.mAgua.map = quente ? TEX_OQ : TEX_OF; fr.mAgua.emissiveIntensity = quente ? 0.3 : 0.1; };
  const pan = new Panela(0.085); scene.add(pan.g); pan.setCabo(-Math.PI / 2);      // água (batata, bacalhau)
  const frig = new Frigideira55(); frig.g.scale.set(1.25, 1.1, 1.25); scene.add(frig.g);
  frig.setCabo(Math.PI + 0.6);
  frig.mOleo.color.set('#e2c65a'); frig.mOleo.opacity = 0.5; frig.mOleo.emissive.set('#5a4200'); frig.mOleo.emissiveIntensity = 0.3;
  const fogoP = new Fogo79(scene, 18);
  const bolhasA = new Bolhas(scene, 40, '#ffffff');
  const bolhasO = new BolhasOleo(scene, 170);
  const respO = new Respingos(scene, 18);

  // ---------------------------------------------------------------- comida
  const COR_MASSA = ['#dcc48c', '#e4cf9a', '#d2b77c', '#efe0bb', '#dcc48c', '#e4cf9a', '#d2b77c', '#e8d6a6', '#dcc48c', '#3b8a2a'];
  const badBol = new Bolinho(); scene.add(badBol.g);
  const pedM = new Pedacos(scene, 14, GEO_PEDACO, ['#dcc38e', '#e3cc98', '#d6bb82', '#e8d6aa'], { rug: 0.28, cc: 1, ccr: 0.06, semente: 4 });
  const farelo = new Pedacos(scene, 90, GEO_FARELO, COR_MASSA, { rug: 0.3, cc: 0.9, ccr: 0.08, semente: 7 });
  const fiapos = new Pedacos(scene, 12, GEO_LASCA, COR_LASCA, { rug: 0.35, cc: 0.8, semente: 8 });
  const noEscu = new Pedacos(scene, 22, GEO_FARELO, COR_MASSA, { rug: 0.3, cc: 0.9, ccr: 0.08, semente: 9 });
  const pilha = new Pedacos(scene, 34, GEO_FARELO, COR_MASSA, { rug: 0.3, cc: 0.9, ccr: 0.08, semente: 10 });
  const lascas = new Pedacos(scene, 36, GEO_LASCA, COR_LASCA, { rug: 0.42, cc: 0.35, semente: 11 });
  const batatas = new Pedacos(scene, 16, GEO_BATATA, ['#f3dc8f', '#f0d584', '#f5e19a'], { rug: 0.42, cc: 0.25, semente: 12 });
  const cebola = new Pedacos(scene, 44, GEO_CUBINHO, ['#f6f0dc', '#f1e8cc', '#efe4c4'], { rug: 0.3, cc: 0.5, semente: 13 });
  const alho = new Pedacos(scene, 18, GEO_CUBINHO, ['#f3ead0', '#ece0bd'], { rug: 0.3, cc: 0.5, semente: 14 });
  const salsa = new Pedacos(scene, 60, GEO_FOLHA, ['#3b8a2a', '#2f7a24', '#48a035'], { rug: 0.45, cc: 0.3, semente: 15 });
  const pimP = new Pedacos(scene, 30, GEO_GRAO, ['#2a221c', '#3a2e24'], { rug: 0.6, semente: 16 });
  const graos = new Pedacos(scene, 150, GEO_FARELO, ['#d39a4c', '#e8bd72', '#b97a35'], { rug: 0.85, semente: 17 });
  const fritos = [0, 1, 2, 3].map(() => { const b = new Bolinho(); scene.add(b.g); return b; });
  const bola = new Bolinho(); scene.add(bola.g);
  const bj = bandeja(0.3, 0.22); scene.add(bj);
  const crus = Array.from({ length: 8 }, () => { const b = new Bolinho(); b.aplicar({ empanado: 1, frito: 0 }); bj.add(b.g); return b; });
  const VBJ = Array.from({ length: 8 }, (_, i) => [-0.105 + (i % 4) * 0.07, 0.004, i < 4 ? -0.05 : 0.05, 0.1 * ruido(i, 3)]);
  crus.forEach((b, i) => { b.g.position.set(VBJ[i][0], VBJ[i][1], VBJ[i][2]); b.g.rotation.y = Math.PI / 2 + VBJ[i][3]; });
  // travessa final (grupo inteiro: sobe e inclina junto)
  const pratoF = grupo(); scene.add(pratoF);
  const trav = travessaOval(); pratoF.add(trav);
  const VTR = [
    ...[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * Math.PI * 2 + 0.3; return [Math.cos(a) * 0.082, 0.008, Math.sin(a) * 0.05 - 0.012, -a + Math.PI / 2 + 0.15 * ruido(k, 2)]; }),
    [-0.03, 0.03, -0.03, 0.5], [0.032, 0.03, -0.022, -0.7], [0.0, 0.031, 0.022, 1.6],
  ];
  const finais = VTR.map(([x, y, z, r], k) => { const b = new Bolinho(); b.aplicar({ empanado: 1, frito: 0.94 + 0.1 * Math.abs(ruido(k, 8)) }); b.g.position.set(x, y, z); b.g.rotation.y = r; pratoF.add(b.g); return b; });
  const meioA = new MeioBolinho(-1), meioB = new MeioBolinho(1);
  meioA.g.position.set(-0.04, 0.012, 0.1); meioA.g.rotation.set(-0.55, -Math.PI / 2 + 0.3, 0); pratoF.add(meioA.g);
  meioB.g.position.set(0.04, 0.012, 0.105); meioB.g.rotation.set(-0.55, Math.PI / 2 - 0.3, 0); pratoF.add(meioB.g);
  const limoes = [[-0.15, 0.06, 0.4], [0.152, 0.055, -0.6]].map(([x, z, r]) => { const l = meioLimao(); l.scale.setScalar(1.15); l.position.set(x, 0.006, z); l.rotation.y = r; pratoF.add(l); return l; });
  const ramos = [[-0.13, -0.055, 1], [0.13, -0.06, 2], [-0.1, 0.095, 3], [0.11, 0.1, 4]].map(([x, z, s]) => { const r = ramoSalsinha(s, 1.1); r.position.set(x, 0.008, z); r.rotation.y = s; pratoF.add(r); return r; });
  // salsinha picada por cima dos bolinhos (pontos do topo de cada um)
  const salsaF = new Pedacos(pratoF, 60, GEO_FOLHA, ['#2f7a24', '#3b8a2a', '#256a1c'], { rug: 0.45, cc: 0.3, semente: 21 });
  salsaF.set((i) => {
    const b = finais[i % finais.length], k = Math.floor(i / finais.length);
    const a = k * 2.4 + i * 0.7, rr = 0.55 * Math.sqrt(((k * 0.37 + i * 0.13) % 1));
    const ux = Math.cos(a) * rr, uz = Math.sin(a) * rr, uy = Math.sqrt(Math.max(0, 1 - ux * ux - uz * uz));
    b.g.updateMatrix();
    const p = new THREE.Vector3(ux * b.rx, b.base + 0.15 * b.ry + uy * b.ry * 0.9 + 0.0012, uz * b.rz).applyMatrix4(b.g.matrix);
    const s = 0.0032 + 0.0015 * Math.abs(ruido(i, 4));
    return [p.x, p.y, p.z, s, s, s, 0.2 * ruido(i, 5), i * 1.7, 0.2 * ruido(i, 6)];
  });
  void limoes; void ramos;

  // ---------------------------------------------------------------- utensílios
  const escu = escumadeira(); scene.add(escu);
  const ESC_PEGA = [0, 0.105, 0.33];
  const prG = pratoRaso(0.11); scene.add(prG);
  const tigL = tigelinha('#ffffff', 0.065); scene.add(tigL);
  const tigC = tigelinha('#ffffff', 0.06); scene.add(tigC);
  const tigA = tigelinha('#ffffff', 0.045); scene.add(tigA);
  const tv = tigelaVidro(0.09, 0.07); scene.add(tv); tv.userData.mA.opacity = 0.26; tv.userData.mA.color.set('#cfeaf2');
  const tvD = tigelaVidro(0.07, 0.05); scene.add(tvD);
  const tabB = tabua(0.24, 0.16); scene.add(tabB);
  const escd = escorredor(); escd.g.scale.setScalar(0.85); scene.add(escd.g); escd.monte.visible = false;
  const trouxa = new Trouxa(matPano(), 0.3, 0.05); scene.add(trouxa.m);
  const gf = garfo(); gf.scale.setScalar(0.6); scene.add(gf);
  const GF_PEGA = [0, 0.32, 0];
  const colP = colherPau(); colP.scale.setScalar(0.55); scene.add(colP);
  const azeite = garrafaAzeite(); scene.add(azeite.g);
  const tg = tigelaGrande(0.13, 0.085); scene.add(tg);
  const monte = new MonteMassa(tg);
  const farMonte = malha(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fbfaf6', roughness: 0.95 })); tg.add(farMonte);
  const ams = amassador(); scene.add(ams);
  const potF = potinho(0.05, '#ffffff', '#fbfaf6', true); scene.add(potF);
  const colS = AC.colherSopa(); colS.scale.setScalar(1.3); scene.add(colS);
  const capFar = malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#fbfaf6', { rugosidade: 0.95 }), [0, 0.002, 0], undefined, [0.019, 0.011, 0.025]); colS.add(capFar);
  const capMas = malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8d6a6', roughness: 0.5 }), [0, 0.002, 0], undefined, [0.019, 0.012, 0.025]); colS.add(capMas);
  const xic = xicara(); xic.scale.setScalar(1.1); scene.add(xic); xic.userData.agua.material = new THREE.MeshStandardMaterial({ color: '#3b8a2a', roughness: 0.6 });
  const moe = moedor(); scene.add(moe);
  const sal = saleiro(); scene.add(sal);
  const prR = pratoRosca(0.1); scene.add(prR);
  const fos = new Fosforo(); scene.add(fos.g);

  // ---------------------------------------------------------------- efeitos
  const vapor = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.45, ordem: 9 });
  const frio = new Nuvem(scene, 18, '#e8f6ff', { opacidade: 0.5, ordem: 9 });
  const vaporF = new Nuvem(scene, 10, '#ffffff', { opacidade: 0.16, ordem: 9 });
  const MAT_OLEO = new THREE.MeshPhysicalMaterial({ color: '#efb53a', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 });
  const MAT_AGUA = new THREE.MeshPhysicalMaterial({ color: '#d8eef5', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 });
  const quedaFar = new Queda(scene, GEO_FARELO, new THREE.MeshPhysicalMaterial({ color: '#e6d2a2', roughness: 0.3, clearcoat: 0.9 }), 24, { jit: 0.03 });
  const gotasO = new Queda(scene, new THREE.IcosahedronGeometry(1, 2), MAT_OLEO, 10, { jit: 0.02 });
  const gotasA = new Queda(scene, new THREE.IcosahedronGeometry(1, 2), MAT_AGUA, 18, { jit: 0.008, esc: [0.8, 1.3, 0.8] });
  const quedaSal = new Queda(scene, GEO_FOLHA, new THREE.MeshStandardMaterial({ color: '#3b8a2a', roughness: 0.5 }), 36, { jit: 0.04 });
  const quedaPim = new Queda(scene, GEO_GRAO, new THREE.MeshStandardMaterial({ color: '#2a221c', roughness: 0.6 }), 26, { jit: 0.03 });
  const poFar = new AC.Po(scene, '#ffffff', { n: 50, nuvem: 10 });
  const fioAgua = new Fio(scene, '#cfe8f0', { opacidade: 0.6 });
  const fioAzeite = new Fio(scene, '#cdb43a', { opacidade: 0.9 });
  const fios = [fioAgua, fioAzeite];
  const faisc = new Faiscas(scene, 26);
  const conf = new Confete(scene, 140);
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  for (const o of [X1, OK1]) o.traverse((m) => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ color: m.material.color, toneMapped: false, depthTest: false }); m.renderOrder = 11; m.castShadow = false; } });

  // ---------------------------------------------------------------- placas presas à tela
  const plSerie = placaSerie(12, false), plCanto = placaSerie(12, true);
  const pl = (linhas, o = {}) => placaLinhas(linhas, { larg: o.larg ?? 0.62, lh: o.lh ?? 0.1, fonte: o.fonte ?? 0.62, faixa: o.faixa, corFaixa: o.corFaixa });
  const plMolho = pl(['250 g BACALHAU DESFIADO', '6 H NA GELADEIRA']);
  const plBat = pl(['250 g DE BATATA', '15 MIN DEPOIS DE FERVER']);
  const plBrando = pl(['FOGO BRANDO']);
  const plPano = pl(['ESPREME NUM PANO', 'ÁGUA FAZ O BOLINHO ABRIR']);
  const plRef = pl(['1 CEBOLA · 2 ALHOS', '3 COL. DE AZEITE']);
  const plBac = pl(['+ O BACALHAU']);
  const plMassa = pl(['2 COL. DE FARINHA', '½ XÍC. SALSINHA + PIMENTA']);
  const plFreezer = pl(['20 MIN NO FREEZER']);
  const plFos = pl(['FÓSFORO ACENDEU', '= ÓLEO NO PONTO']);
  const plPoucos = pl(['POUCOS POR VEZ', 'SÓ VIRA QUANDO DOURAR']);
  const plFrio = pl(['ÓLEO FRIO ENCHARCA'], { corFaixa: '#9fd3ff' });
  const relog = relogioPlaca();
  const plNome = placaTexto(['BOLINHO DE', 'BACALHAU'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaFaltam('FALTAM 8');
  const placas = [plSerie, plCanto, plMolho, plBat, plBrando, plPano, plRef, plBac, plMassa, plFreezer, plFos, plPoucos, plFrio, relog, plNome, plFaltam];
  for (const p of placas) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1.5), el + (o.sobe ?? 0.5), fov, o.ateTy ?? ty, o.ateTx ?? tx) };
  };
  const MEIO = (t, x, o = {}) => P(t, [x, o.y ?? 1.66, 0.3], o.d ?? 2.85, o.az ?? 0, o.el ?? 4, { ty: 0.5, ...o });
  const GELIN = (t) => ({ t, voo: 0, de: enq(W, H, [2.8, 1.1, -0.97], [2.8, 1.55, 0.42], 74, 0.5, 0.5), ate: enq(W, H, [2.8, 1.1, -0.95], [2.8, 1.55, 0.42], 73, 0.5, 0.5) });
  const planos = [
    P(0, add3(PANC, [0.0, 0.06, 0.01]), 0.62, -10, 50, { empurra: 0.86, gira: 6, sobe: 2, ty: 0.52 }),          // gancho: o bolinho se desfaz no óleo
    MEIO(B.b0b, CHG[0] - 0.06, { d: 3.05, y: 1.46, az: -4, el: 8, empurra: 0.97 }),                      // de gorro: farelo no prato, mão na cintura
    MEIO(B.b1, CHG[0], { d: 2.85, y: 1.68 }),                                                          // série
    P(B.b2, add3(TV, [-0.03, 0.05, 0]), 0.66, 0, 42, { empurra: 0.92, ty: 0.58 }),                                // bacalhau na tigela de água
    GELIN(B.b2b),                                                                                       // geladeira, de dentro
    P(B.b3, [PANC[0] + 0.01, TOPO + 0.06, PANC[2] + 0.15], 1.02, 0, 52, { empurra: 0.95, ty: 0.58 }),                       // batata fervendo e escorre
    P(B.b4, add3(PANC, [-0.04, 0.05, 0.0]), 0.8, 0, 46, { empurra: 0.92, ty: 0.58 }),                            // bacalhau no fogo brando
    P(B.b4b, add3(PN, [0, 0.06, 0.13]), 0.95, 0, 46, { empurra: 0.94, ty: 0.57 }),                               // desfia, pano, espreme
    P(B.b5, add3(PANC, [0, 0.03, 0.02]), 0.82, 0, 58, { empurra: 0.92, ty: 0.58 }),                              // refogado
    P(B.b6, add3(TIG, [0, 0.06, 0.02]), 0.92, 0, 50, { empurra: 0.93, ty: 0.58 }),                               // massa
    MEIO(B.b6b, CHT[0], { d: 3.25, y: 1.5, el: 7 }),                                                  // prova
    P(B.b7, add3(PRR, [0.0, 0.05, 0.06]), 1.05, 0, 55, { empurra: 0.95, ty: 0.55 }),                           // bolinha e farinha de rosca
    P(B.b7b, [GEL[0], 0.45, -0.12], 1.5, -16, 44, { ty: 0.56, empurra: 0.95 }),                        // congelador
    MEIO(B.b8, CHF[0], { d: 2.9, y: 1.52, az: 4, el: 7 }),                                             // fósforo na mão, sobrancelhas
    P(B.b8b, add3(PANC, [0.015, 0.06, 0.01]), 0.46, 0, 54, { empurra: 0.85, gira: 2, ty: 0.56 }),                  // fósforo acende no óleo
    P(B.b9, add3(PANC, [0.0, 0.06, 0.02]), 0.72, 0, 58, { empurra: 0.92, ty: 0.56 }),                            // fritura
    P(B.b9b, add3(PANC, [0.0, 0.05, 0.03]), 0.66, -6, 50, { empurra: 0.9, ty: 0.56 }),                           // flash: óleo frio
    P(B.b10, add3(TRV, [0, 0.03, 0.01]), 0.86, 22, 38, { empurra: 0.88, gira: -4, ty: 0.58 }),                     // prato pronto
    MEIO(B.b10b, CHT[0] - 0.02, { d: 4.0, y: 1.72, az: 3, voo: 0.8 }),                                 // fecho de gorro
    MEIO(B.b11, CHT[0] - 0.02, { d: 4.0, y: 1.72, az: -2 }),
  ];
  const cam = roteiroCamera(planos);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (i, obj, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (alvo, maxB = 0.08) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  const poeObj = (obj, pos, rot = [0, 0, 0]) => { obj.visible = true; obj.position.set(...pos); obj.rotation.set(rot[0], rot[1], rot[2]); obj.updateMatrixWorld(true); };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const PEDS = [pedM, farelo, fiapos, noEscu, pilha, lascas, batatas, cebola, alho, salsa, pimP, graos];
  const todos = [badBol.g, ...fritos.map((b) => b.g), bola.g, bj, pratoF, escu, prG, tigL, tigC, tigA, tv, tvD, tabB, escd.g, trouxa.m, gf, colP, azeite.g,
    tg, ams, potF, colS, xic, moe, sal, prR, fos.g, X1, OK1, gor, indic, indicE, fr.g, pan.g, frig.g];

  // ---------------------------------------------------------------- vagas e caminhos (funções puras de t)
  // gancho: pedaços partindo do miolo do bolinho; farelo espalhando pelo óleo
  const BAD0 = [PANC[0] + 0.0, OLEO_Y - 0.02, PANC[2] + 0.01];
  const PED_IN = Array.from({ length: 14 }, (_, i) => { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 14); return [Math.cos(a) * d * BL.rx * 0.55, BL.ry * (0.55 + 0.35 * ruido(i, 2)), Math.sin(a) * d * BL.rz * 0.55]; });
  const PED_FIM = Array.from({ length: 14 }, (_, i) => { const a = i * 2.39996 + 0.4, d = 0.03 + 0.065 * Math.sqrt((i + 0.5) / 14); return [Math.cos(a) * d, Math.sin(a) * d * 0.9]; });
  const PED_S = Array.from({ length: 14 }, (_, i) => 0.0085 + 0.0045 * Math.abs(ruido(i, 5)));
  const FAR_FIM = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996 + 1.1, d = 0.025 + 0.095 * Math.sqrt((i + 0.5) / 90); return [Math.cos(a) * d, Math.sin(a) * d * 0.9]; });
  const tFar = (i) => 0.55 + 1.35 * ((i * 0.618) % 1);
  const T_QUEBRA = T.abre - 0.25;
  const pedPos = (t, i, fim = 1) => {
    const k = (1 - (1 - S(t, T_QUEBRA, T_QUEBRA + 1.3)) ** 2) * fim;
    const p0 = add3(BAD0, PED_IN[i]);
    const p1 = [PANC[0] + PED_FIM[i][0], OLEO_Y - 0.3 * PED_S[i], PANC[2] + PED_FIM[i][1]];
    const p = mix3(p0, p1, k);
    p[1] += 0.0015 * Math.sin(t * 5 + i) * k;
    return p;
  };
  // tigelinha de lascas: pilha (local)
  const VLT = Array.from({ length: 36 }, (_, i) => { const c = i < 20 ? 0 : 1, j = c ? i - 20 : i, n = c ? 16 : 20; const [x, z] = espiral(n, c ? 0.03 : 0.042, j, c); return [x, 0.012 + 0.009 * c, z]; });
  // tigela de vidro (local): fundo
  const VTV = Array.from({ length: 36 }, (_, i) => { const c = i < 22 ? 0 : 1, j = c ? i - 22 : i, n = c ? 14 : 22; const [x, z] = espiral(n, c ? 0.035 : 0.05, j, 0.7 + c); return [x, 0.012 + 0.008 * c, z]; });
  const SL = (i) => 0.013 + 0.005 * Math.abs(ruido(i, 4));
  const ROT_L = (i) => [0.25 * ruido(i, 6), i * 1.7, 0.25 * ruido(i, 7)];
  // batata: tábua (local), panela (local), escorredor (local, sem escala)
  const SB = (i) => 0.027 + 0.004 * Math.abs(ruido(i, 9));
  const VTB = Array.from({ length: 16 }, (_, i) => [-0.08 + (i % 4) * 0.04 + 0.01 * ruido(i, 1), 0.016 + 0.014, -0.05 + Math.floor(i / 4) * 0.034]);
  const VPB = Array.from({ length: 16 }, (_, i) => { const c = i < 10 ? 0 : 1, j = c ? i - 10 : i, n = c ? 6 : 10; const [x, z] = espiral(n, c ? 0.045 : 0.075, j, c); return [x, 0.016 + 0.014 + 0.024 * c, z]; });
  const VEB = Array.from({ length: 16 }, (_, i) => { const c = i < 9 ? 0 : 1, j = c ? i - 9 : i, n = c ? 7 : 9; const [x, z] = espiral(n, c ? 0.05 : 0.075, j, c * 0.5); return [x, 0.04 + 0.026 * c, z]; });
  const ROT_B = (i) => [0.3 * ruido(i, 3), i * 1.3, 0.3 * ruido(i, 4)];
  // frigideira (local, sem escala): cebola, alho, lascas
  const VFC = Array.from({ length: 44 }, (_, i) => { const [x, z] = espiral(44, 0.08, i, 0.3); return [x + 0.012 * ruido(i, 21), z + 0.012 * ruido(i, 22)]; });
  const VFA = Array.from({ length: 18 }, (_, i) => { const [x, z] = espiral(18, 0.07, i, 1.9); return [x + 0.01 * ruido(i, 23), z + 0.01 * ruido(i, 24)]; });
  const VFL = Array.from({ length: 36 }, (_, i) => espiral(36, 0.08, i, 2.6));
  const VTC = Array.from({ length: 44 }, (_, i) => { const c = i < 26 ? 0 : 1, j = c ? i - 26 : i, n = c ? 18 : 26; const [x, z] = espiral(n, c ? 0.03 : 0.04, j, c); return [x, 0.011 + 0.009 * c, z]; });
  const VTA = Array.from({ length: 18 }, (_, i) => { const [x, z] = espiral(18, 0.028, i, 0.5); return [x, 0.009, z]; });
  // massa (local da tigela grande)
  const MR = 0.104, MY = 0.028;
  const hMonte = (am) => lerp(0.004, 0.03, am);
  const yMonte = (x, z, am) => MY + hMonte(am) * Math.sqrt(Math.max(0, 1 - (Math.hypot(x, z) / MR) ** 2));
  const VMB = Array.from({ length: 16 }, (_, i) => { const [x, z] = espiral(16, 0.07, i, 0.2); return [x, z]; });
  const VML = Array.from({ length: 20 }, (_, i) => { const [x, z] = espiral(20, 0.035, i, 1.2); return [x + 0.03, z - 0.02]; });
  const VMS = Array.from({ length: 60 }, (_, i) => espiral(60, 0.06, i, 0.9));
  const VMP = Array.from({ length: 30 }, (_, i) => espiral(30, 0.055, i, 2.2));
  // grãos da farinha de rosca na bolinha (pontos da superfície, local)
  const VGR = Array.from({ length: 150 }, (_, i) => { const y = 1 - 2 * ((i + 0.5) / 150), r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  // fritura: vagas (relativas ao centro da panela)
  const VFR = [[-0.05, -0.045, 0.35], [0.058, -0.04, -0.45], [-0.048, 0.055, 1.15], [0.06, 0.052, -1.05]];
  const T_FLIP = (i) => T.soVira + 0.3 + 0.27 * i;

  /** bolinho do mundo: centro c (mundo), giro y e rolada (em torno do comprimento) */
  const QR = new THREE.Quaternion(), EU = new THREE.Euler();
  const poeBol = (b, c, ry, rola = 0, esc = [1, 1, 1]) => {
    b.g.visible = true;
    EU.set(rola, ry, 0, 'YXZ'); QR.setFromEuler(EU);
    b.g.quaternion.copy(QR); b.g.scale.set(...esc);
    const off = V.set(0, b.base * esc[1] + 0.0 * b.ry, 0).applyQuaternion(QR);
    // centro do corpo (meio da altura): base + 0,15·ry acima do fundo
    const meio = V2.set(0, (b.base + 0.15 * b.ry) * esc[1], 0).applyQuaternion(QR);
    b.g.position.set(c[0] - meio.x, c[1] - meio.y, c[2] - meio.z);
    void off;
    b.g.updateMatrixWorld(true);
  };
  const CBOL = (b) => b.base + 0.15 * b.ry;   // altura do centro acima do fundo

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    for (const p of PEDS) p.esconder();
    chef.bracos.forEach((b) => (b.mao.visible = true));
    for (const f of fios) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    for (const f of [quedaFar, gotasO, gotasA, quedaSal, quedaPim]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    poFar.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    vapor.set([0, 0, 0], 0, t); frio.set([0, 0, 0], 0, t); vaporF.set([0, 0, 0], 0, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    respO.set(t, 1e9, [0, 0, 0]);
    bolhasO.set(t, []);
    bolhasA.set({ centro: [0, -5, 0], nv: 0 });
    fogoP.set([0, 0, 0], 0.1, 0, t);
    il.userData.setFogo(0, t);
    gel.abrir(0); gel.abrirC(0);
    copa.forEach((o) => (o.visible = true));
    chef.expressao('feliz'); chef.cab.sorriso.scale.setScalar(1);
    luzQ.intensity = 0;
    fos.set(0, t);
    capFar.visible = false; capMas.visible = false; farMonte.visible = false;
    pisca.set(t, 0, true);
    let cm = null;
    const depois = [];
    let sobrancelha = 0;

    /** a panela de óleo com fogo (gancho, fósforo, fritura) */
    const corteFogo = (largo = false) => (c.pos[1] - PANC[1] > 0.3 ? (largo ? 1.7 : 1.0) : 0.55);
    const fritura = (nivelFogo = 0.7) => {
      oleo(true);
      // em close de cima o fogo debaixo da panela larga vira bolinha: só aparece nos planos mais baixos
      fogoP.set(add3(PANC, [0, -0.012, 0]), 0.142, c.pos[1] - PANC[1] > 0.3 ? 0 : nivelFogo, t, [c.pos[0] - PANC[0], c.pos[2] - PANC[2]], corteFogo(true));
    };
    /** gancho: estado do óleo (pedaços e farelo) num instante th */
    const oleoGancho = (th, comBolhas = true) => {
      // bolinho inteiro: cai, borbulha forte, racha
      const tHit = 0.21;
      const quebra = S(th, T_QUEBRA - 0.15, T_QUEBRA + 0.12);
      if (quebra < 0.99) {
        const y = BAD0[1] + Math.max(0, 0.12 - 2.75 * th * th) + 0.003 * Math.sin(th * 9) * Math.exp(-Math.max(0, th - tHit) * 3);
        const treme = 1 + 0.035 * Math.sin(th * 31) * S(th, 0.45, T_QUEBRA);
        const enc = 1 - 0.3 * quebra;
        badBol.aplicar({ empanado: 0, encharcado: 0.55 });
        poeBol(badBol, [BAD0[0], y + CBOL(badBol), BAD0[2]], 0.4, 0, [treme * enc, (2 - treme) * enc, enc]);
      }
      // pedaços
      if (th > T_QUEBRA - 0.15) pedM.set((i) => { const p = pedPos(th, i); const s = PED_S[i] * Math.min(1, 0.6 + (th - T_QUEBRA + 0.15) * 3); return [p[0], p[1], p[2], s, s * 0.8, s, i + th * 0.4 * S(th, T_QUEBRA, T_QUEBRA + 1), i * 0.7, 0]; });
      // farelo: solta da superfície do bolinho e se espalha
      farelo.set((i) => {
        const te = tFar(i);
        if (th < te) return null;
        const k = 1 - (1 - clamp01((th - te) / 0.9)) ** 2;
        const a = i * 2.39996;
        const p0 = [BAD0[0] + Math.cos(a) * BL.rx * 0.9, OLEO_Y - 0.002, BAD0[2] + Math.sin(a) * BL.rz * 0.9];
        const p1 = [PANC[0] + FAR_FIM[i][0], OLEO_Y - 0.0015, PANC[2] + FAR_FIM[i][1]];
        const p = mix3(p0, p1, k);
        const s = (0.0028 + 0.002 * Math.abs(ruido(i, 3))) * Math.min(1, (th - te) / 0.12);
        return [p[0], p[1] + 0.0008 * Math.sin(th * 6 + i), p[2], s, s * 0.8, s, i, i * 0.5 + th, 0];
      });
      fiapos.set((i) => {
        const te = 0.75 + 0.1 * i;
        if (th < te) return null;
        const k = 1 - (1 - clamp01((th - te) / 1.0)) ** 2;
        const a = i * 2.1 + 0.6, d = 0.04 + 0.05 * ((i * 0.37) % 1);
        const p = mix3([BAD0[0], OLEO_Y - 0.002, BAD0[2]], [PANC[0] + Math.cos(a) * d, OLEO_Y - 0.001, PANC[2] + Math.sin(a) * d], k);
        return [p[0], p[1], p[2], 0.008, 0.008, 0.008, 0, i * 1.3, 0];
      });
      farelo.tingir('#cdb071', S(th, 1.2, 2.6) * 0.5);
      if (comBolhas) {
        const focos = [];
        const kb = S(th, 0.2, 0.3);
        if (quebra < 0.99) focos.push({ c: [BAD0[0], OLEO_Y, BAD0[2]], r: 0.034, k: kb * 1.2, ex: 1.15 });
        if (th > T_QUEBRA) for (let i = 0; i < 14; i += 2) { const p = pedPos(th, i); focos.push({ c: [p[0], OLEO_Y, p[2]], r: PED_S[i] * 1.1, k: 0.7 }); }
        bolhasO.set(t, focos);
      }
    };

    if (t < B.b0b) {
      // ============ GANCHO (close): o bolinho cai, borbulha, racha e vira farofa encharcada; a escumadeira pesca migalhas
      sombra([PANC[0], 0.95, PANC[2]]);
      fritura(0.7);
      oleoGancho(t);
      // escumadeira (mão direita): entra por trás, mergulha, varre e levanta só com migalhas
      escu.scale.setScalar(1);
      const tE0 = 1.4, tE1 = 1.72, tE2 = 2.15, tE3 = 2.5;
      if (t > tE0) {
        const RY = 2.72;
        const fora = add3(PANC, [0.16, 0.24, -0.2]);
        const dip = [PANC[0] + 0.035, OLEO_Y - 0.007, PANC[2] + 0.025];
        const varre = [PANC[0] - 0.035, OLEO_Y - 0.007, PANC[2] + 0.02];
        const alto = [PANC[0] - 0.01, OLEO_Y + 0.085, PANC[2] + 0.01];
        let p;
        if (t < tE1) { const k = S(t, tE0, tE1); p = mix3(fora, dip, k); p[1] += 0.05 * Math.sin(Math.PI * k) * (1 - k); }
        else if (t < tE2) p = mix3(dip, varre, S(t, tE1, tE2));
        else p = mix3(varre, alto, S(t, tE2, tE3));
        const rx = -0.18 * S(t, tE2, tE3);
        poeObj(escu, p, [rx, RY, 0]);
        cm = { pos: [PANC[0] + 0.25, 0, 0.2], rot: 0, mb: { mundo: pega(escu, ESC_PEGA) }, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(1, escu, ESC_PEGA));
        if (t > tE1 + 0.25) {
          const kn = S(t, tE1 + 0.25, tE2);
          depois.push(() => noEscu.set((i) => { const [x, z] = espiral(22, 0.04, i, 0.3); const s = (0.003 + 0.0016 * Math.abs(ruido(i, 2))) * kn; return [...local(escu, [x, 0.004 + 0.001 * (i % 3), z]), s, s * 0.8, s, i, i, 0]; }));
        }
        if (t > tE2 + 0.15) gotasO.set(t, tE2 + 0.2, B.b0b + 0.3, () => local(escu, [0.01, -0.002, 0.0]), [PANC[0], OLEO_Y, PANC[2]], 0.0035);
      }
    } else if (t < B.b1) {
      // ============ GANCHO (plano médio, de gorro): mostra a escumadeira cheia de farelo, o farelo pinga no prato;
      // larga a escumadeira no prato e põe as mãos na cintura ("Hoje não, bebê")
      sombra([0.0, 0.95, 0.7]);
      fritura(0.6);
      oleoGancho(B.b0b - 0.2, true);
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      posa(chef, CHG, 0);
      prG.visible = true; prG.position.set(...PR);
      const tD = T.hoje1 - 0.05;
      const mostra = local(chef.corpo, [-0.06, 0.86, 0.6]);
      const k = S(t, tD, tD + 0.45);
      const p = mix3(mostra, ESC_REP, k); p[1] += 0.03 * Math.sin(Math.PI * k);
      const treme = 0.004 * Math.sin(t * 23) * (1 - k) * S(t, B.b0b, B.b0b + 0.2);
      poeObj(escu, add3(p, [treme, 0, 0]), [0.35 * (1 - k), -2.72, 0]); escu.scale.setScalar(1.4); escu.updateMatrixWorld(true);
      const solta = S(t, tD + 0.45, tD + 0.65);
      const quadril = (sx) => [sx * 0.27, 0.64, 0.08];
      const maoA = solta < 0.01 ? { mundo: pega(escu, ESC_PEGA) } : { mundo: mix3(pega(escu, ESC_PEGA), local(chef.corpo, quadril(-1)), solta) };
      if (solta < 0.01) depois.push(() => prende(0, escu, ESC_PEGA));
      const cint = S(t, T.nao1 - 0.15, T.nao1 + 0.2);
      cm = { pos: CHG, rot: 0, ma: maoA, mb: { local: mix3([0.3, 0.55, 0.08], quadril(1), cint) }, olhar: t < T.hoje1 - 0.1 ? mostra : c.pos, incl: 0.02 * cint };
      if (solta >= 1) cm.ma = { local: quadril(-1) };
      // farelo: pinga da escumadeira no prato enquanto ela mostra; o que sobra fica na escumadeira
      const tF0 = B.b0b + 0.1, tF1 = tD - 0.05;
      quedaFar.set(t, tF0, tF1, () => local(escu, [0.0, 0.0, 0.0]), add3(PR, [0, 0.015, 0]), 0.0055);
      const nP = Math.floor(34 * S(t, tF0 + 0.15, tF1 + 0.2));
      pilha.set((i) => { if (i >= nP) return null; const [x, z] = espiral(34, 0.045, i, 0.4); const h = 0.016 + 0.012 * (1 - Math.hypot(x, z) / 0.045); const s = 0.004 + 0.002 * Math.abs(ruido(i, 3)); return [PR[0] + x, PR[1] + h, PR[2] + z, s, s * 0.8, s, i, i, 0]; });
      noEscu.set((i) => { const [x, z] = espiral(22, 0.04, i, 0.3); const s = (0.003 + 0.0016 * Math.abs(ruido(i, 2))) * 1.3; return [...local(escu, [x, 0.004 + 0.001 * (i % 3), z]), s, s * 0.8, s, i, i, 0]; });
      chef.expressao(t < T.bebe - 0.05 ? 'meh' : 'feliz');
      if (t > T.bebe - 0.05) { cm.cabRoll = 0.12 * S(t, T.bebe - 0.05, T.bebe + 0.2); chef.cab.sorriso.scale.setScalar(1.12); }
    } else if (t < B.b2) {
      // ============ SÉRIE: plano médio, de frente, fala natural (a mão direita acompanha de leve), piscadinha no nome
      sombra([0.1, 0.95, 0.6]);
      fritura(0);
      oleoGancho(B.b0b, false);
      prG.visible = true; prG.position.set(...PR);
      pilha.set((i) => { const [x, z] = espiral(34, 0.045, i, 0.4); const h = 0.016 + 0.012 * (1 - Math.hypot(x, z) / 0.045); const s = 0.004 + 0.002 * Math.abs(ruido(i, 3)); return [PR[0] + x, PR[1] + h, PR[2] + z, s, s * 0.8, s, i, i, 0]; });
      escu.scale.setScalar(1.4); poeObj(escu, ESC_REP, [0, -2.72, 0]);
      noEscu.set((i) => { const [x, z] = espiral(22, 0.04, i, 0.3); const s = (0.003 + 0.0016 * Math.abs(ruido(i, 2))) * 1.3; return [...local(escu, [x, 0.004 + 0.001 * (i % 3), z]), s, s * 0.8, s, i, i, 0]; });
      const fala = S(t, T.trend - 0.2, T.trend + 0.3) * (1 - S(t, T.bol2 + 0.4, T.bol2 + 0.85));
      const ph = (t - T.trend) * 4.0;
      const maoD = [0.19 + 0.045 * Math.sin(ph), 0.88 + 0.035 * Math.sin(ph * 1.7 + 0.6), 0.34 + 0.02 * Math.sin(ph * 0.8)];
      const maoE = [-0.28 + 0.012 * Math.sin(ph * 0.9 + 1), 0.62 + 0.015 * Math.sin(ph * 1.3), 0.13];
      const repouso = (sx) => [sx * 0.3, 0.55, 0.08];
      const piscaOlho = t > T.bol2 - 0.02 && t < T.bol2 + 0.28;
      const inclina = -0.17 * S(t, T.bol2 - 0.08, T.bol2 + 0.08) * (1 - S(t, T.bol2 + 0.3, T.bol2 + 0.55));
      cm = {
        pos: CHG, rot: 0, ma: { local: mix3(repouso(-1), maoE, fala) }, mb: { local: mix3(repouso(1), maoD, fala) }, olhar: c.pos,
        roll: 0.018 * Math.sin((t - T.trend) * 2.6), cabRoll: 0.03 * Math.sin((t - T.trend) * 2.6 + 0.8) + inclina, semPiscar: t > T.bol2 - 0.35,
      };
      chef.expressao(piscaOlho ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.setScalar(1 + 0.06 * Math.abs(Math.sin(ph * 1.3)) * fala + 0.12 * S(t, T.bol2 - 0.1, T.bol2 + 0.1) * (1 - S(t, T.bol2 + 0.4, T.bol2 + 0.7)));
    } else if (t < B.b2b) {
      // ============ BACALHAU DESFIADO na tigela de vidro com água (a tigelinha vem na mão esquerda e despeja)
      sombra([TV[0], 0.95, TV[2]]);
      tabB.visible = true; tabB.position.set(...TV); tabB.rotation.set(0, 0, 0); tabB.scale.set(1.25, 1, 1.6);
      const TVt = add3(TV, [0, 0.016, 0]);
      tv.visible = true; tv.position.set(...TVt); tv.rotation.set(0, 0, 0); tv.userData.agua(0.78);
      const fora = add3(TV, [-0.36, 0.26, -0.15]), sobre = add3(TV, [-0.1, 0.11, 0.0]);
      const vem = S(t, B.b2 + 0.05, B.b2 + 0.6) * (1 - S(t, T.desfiado + 0.55, T.desfiado + 0.95));
      const ang = (tt) => 1.9 * S(tt, T.bac3 - 0.4, T.bac3 + 0.1) * (1 - S(tt, T.desfiado + 0.45, T.desfiado + 0.75));
      const pose = (tt) => ({ pos: mix3(fora, sobre, S(tt, B.b2 + 0.05, B.b2 + 0.6) * (1 - S(tt, T.desfiado + 0.55, T.desfiado + 0.95))), rot: [0, Math.PI, ang(tt)] });
      const po = pose(t);
      poeObj(tigL, po.pos, po.rot);
      const tL0 = T.bac3 - 0.05, tL1 = T.desfiado + 0.35;
      const teL = (i) => tL0 + (tL1 - tL0) * ((i + 0.5) / 36);
      lascas.set((i) => {
        const te = teL(i), s = SL(i), r = ROT_L(i);
        const dest = local(tv, VTV[i]);
        if (t < te) { const pp = pose(t); return [...W3(pp.pos, pp.rot, VLT[i]), s, s, s, r[0], r[1], r[2] + pp.rot[2] * 0.3]; }
        const pp = pose(te);
        const p = cai(t, te, W3(pp.pos, pp.rot, VLT[i]), dest);
        return [...p, s, s, s, r[0], r[1], r[2]];
      });
      cm = { pos: [TV[0] + 0.06, 0, 0.25], rot: 0, ma: { mundo: pega(tigL, tigL.userData.pega) }, mb: { mundo: add3(TV, [0.4, 0.3, -0.3]) }, olhar: TV, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(0, tigL, tigL.userData.pega));
      void vem;
    } else if (t < B.b3) {
      // ============ GELADEIRA (câmera de dentro): ela põe a tigela na prateleira; 6 H
      posa(chef, [2.8, 0, 0.42], Math.PI);
      gel.abrir(0.72);
      const PRAT = [GEL[0] - 0.02, GEL[1] + 0.956 * GS + 0.001, -0.4];
      const D0 = local(chef.corpo, [0, 0.86, 0.42]);
      const tA = B.b2b + 0.02, tB = T.molho + 0.15;
      const pd = t < tB ? AC.arco(t, tA, tB, D0, PRAT, 0.05) : PRAT;
      tv.visible = true; tv.position.set(...pd); tv.rotation.set(0, 0, 0); tv.userData.agua(0.78);
      lascas.set((i) => { const s = SL(i), r = ROT_L(i); return [...local(tv, VTV[i]), s, s, s, r[0], r[1], r[2]]; });
      const solta = S(t, tB + 0.05, tB + 0.45);
      const lado = (s) => local(tv, [s * 0.1, 0.05, 0]);
      const maoRep = (s) => local(chef.corpo, [s * 0.3, 0.55, 0.1]);
      cm = { pos: [2.8, 0, 0.42], rot: Math.PI, ma: { mundo: mix3(lado(1), maoRep(-1), solta) }, mb: { mundo: mix3(lado(-1), maoRep(1), solta) }, olhar: t < tB + 0.3 ? pd : c.pos, incl: 0.1 * S(t, tA, tB) * (1 - S(t, tB + 0.2, tB + 0.6)) };
      frio.set(add3(PRAT, [0, 0.0, 0.1]), 0.6, t, { alt: 0.12, abertura: 0.2, vel: 0.22, tam: 0.025, deriva: [0, 0.25] });
      sombra([2.8, 0.95, -0.2]);
    } else if (t < B.b4) {
      // ============ BATATA: entra na água fervendo, 15 min; escorre no escorredor (vapor)
      sombra([PANC[0], 0.95, PANC[2] + 0.15]);
      const tEs0 = T.escorre - 0.32;
      const levanta = S(t, tEs0, tEs0 + 0.45), vira = S(t, tEs0 + 0.3, tEs0 + 0.7);
      const posePan = (tt) => {
        const lv = S(tt, tEs0, tEs0 + 0.45), vr = S(tt, tEs0 + 0.3, tEs0 + 0.7);
        const p = mix3(PANC, add3(ESC, [0.0, 0.17, -0.17]), lv); p[1] += 0.03 * Math.sin(Math.PI * lv);
        return { pos: p, rot: [1.2 * vr, 0, 0] };
      };
      const pp = posePan(t);
      pan.g.visible = true; pan.g.position.set(...pp.pos); pan.g.rotation.set(...pp.rot); pan.setCabo(Math.PI - 0.5); pan.g.updateMatrixWorld(true);
      const nivA = 0.75 * (1 - 0.85 * S(t, tEs0 + 0.5, B.b4 - 0.15));
      pan.nivel(nivA);
      fogoP.set(add3(PANC, [0, -0.012, 0]), 0.118, 0.8 * (1 - levanta), t, [c.pos[0] - PANC[0], c.pos[2] - PANC[2]], corteFogo(true));
      escd.g.visible = true; escd.g.position.set(...ESC); escd.g.rotation.set(0, 0, 0);
      const yW = PANC[1] + pan.topo(0.75);
      if (levanta < 0.05) bolhasA.set({ centro: [PANC[0], yW, PANC[2]], R: 0.085, tam: 0.006, nv: 36, t, vel: 9 });
      vapor.set(levanta < 0.5 ? [PANC[0], yW, PANC[2]] : add3(ESC, [0, 0.06, 0]), levanta < 0.5 ? 0.55 : 0.9 * S(t, tEs0 + 0.6, tEs0 + 0.9), t, { alt: 0.25, abertura: 0.05, vel: 0.45, tam: levanta < 0.5 ? 0.018 : 0.03 });
      // a tábua com as batatas (mão esquerda) inclina e elas caem na água
      const tT0 = B.b3 + 0.05, tT1 = tT0 + 0.45, tTi = tT1 + 0.05, tTf = tTi + 0.4, tTs = tTf + 0.6;
      const poseTab = (tt) => {
        const vem = S(tt, tT0, tT1) * (1 - S(tt, tTs - 0.05, tTs + 0.4));
        const p = mix3(add3(PANC, [-0.46, 0.26, -0.1]), add3(PANC, [-0.16, 0.13, 0.0]), vem);
        return { pos: p, rot: [0, 0, -0.62 * S(tt, tTi, tTf) * (1 - S(tt, tTs - 0.2, tTs + 0.1))] };
      };
      const teB = (i) => tTi + 0.12 + 0.5 * ((i + 0.5) / 16);
      if (t < tTs + 0.45) {
        const pt = poseTab(t);
        poeObj(tabB, pt.pos, pt.rot); tabB.scale.set(1, 1, 1);
        cm = { pos: [PANC[0] + 0.05, 0, 0.22], rot: 0, ma: { mundo: W3(pt.pos, pt.rot, [-0.12, 0.012, 0.0]) }, mb: { mundo: add3(PANC, [0.5, 0.35, -0.3]) }, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
      } else {
        const pg = pan.pegaCabo();
        const vemM = S(t, tEs0 - 0.3, tEs0);
        cm = { pos: [PANC[0] + 0.05, 0, 0.22], rot: 0, ma: { mundo: add3(PANC, [-0.45, 0.35, -0.2]) }, mb: { mundo: mix3(add3(PANC, [0.45, 0.35, -0.2]), pg, vemM) }, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
      }
      const teE = (i) => tEs0 + 0.55 + 0.45 * ((i + 0.5) / 16);
      batatas.tingir('#efd27a', S(t, T.quinze, T.escorre) * 0.5);
      batatas.set((i) => {
        const s = SB(i), r = ROT_B(i);
        const te = teB(i), te2 = teE(i);
        const destPan = VPB[i];
        if (t < te) { const pt = poseTab(t); return [...W3(pt.pos, pt.rot, VTB[i]), s, s * 0.85, s, r[0], r[1], r[2]]; }
        if (t < te2) {
          const pt = poseTab(te);
          const dP = W3(PANC, [0, 0, 0], destPan);
          const p = t < te + 0.5 ? cai(t, te, W3(pt.pos, pt.rot, VTB[i]), dP) : W3(posePan(t).pos, posePan(t).rot, destPan);
          p[1] += 0.002 * Math.sin(t * 6 + i) * S(t, te + 0.3, te + 0.6) * (1 - levanta);
          return [...p, s, s * 0.85, s, r[0], r[1] + 0.3 * Math.sin(t * 2 + i) * (1 - levanta), r[2]];
        }
        const pe = posePan(te2);
        const p = cai(t, te2, W3(pe.pos, pe.rot, destPan), local(escd.g, VEB[i]));
        return [...p, s, s * 0.85, s, r[0], r[1], r[2]];
      });
      fioAgua.set(t, tEs0 + 0.5, B.b4 + 0.3, () => local(pan.g, [0, pan.A, pan.R + 0.004]), add3(ESC, [0.0, 0.03, 0]), 0.012);
    } else if (t < B.b4b) {
      // ============ BACALHAU no fogo brando (a tigela de vidro despeja na panela); 5 MIN
      sombra([PANC[0], 0.95, PANC[2]]);
      pan.g.visible = true; pan.g.position.set(...PANC); pan.g.rotation.set(0, 0, 0); pan.setCabo(Math.PI - 0.5); pan.nivel(0.68);
      const brando = S(t, T.brando - 0.1, T.brando + 0.45);
      fogoP.set(add3(PANC, [0, -0.012, 0]), 0.118, lerp(0.8, 0.32, brando), t, [c.pos[0] - PANC[0], c.pos[2] - PANC[2]], corteFogo(true));
      const yW = PANC[1] + pan.topo(0.68);
      bolhasA.set({ centro: [PANC[0], yW, PANC[2]], R: 0.085, tam: lerp(0.005, 0.0028, brando), nv: Math.round(lerp(30, 10, brando)), t, vel: lerp(8, 3, brando) });
      vapor.set([PANC[0], yW, PANC[2]], 0.35, t, { alt: 0.2, abertura: 0.05, vel: 0.35, tam: 0.014 });
      const fora = add3(PANC, [-0.42, 0.27, -0.12]), sobre = add3(PANC, [-0.14, 0.12, 0.0]);
      const tV0 = B.b4 + 0.03, tV1 = tV0 + 0.4, tVv = T.fogo - 0.1, tVs = T.brando + 0.25;
      const pose = (tt) => ({ pos: mix3(fora, sobre, S(tt, tV0, tV1) * (1 - S(tt, tVs, tVs + 0.4))), rot: [0, Math.PI, 1.5 * S(tt, tV1 - 0.05, tVv) * (1 - S(tt, tVs - 0.2, tVs + 0.1))] });
      const teL = (i) => tV1 + 0.1 + (tVv - tV1 + 0.1) * ((i + 0.5) / 36);
      const VPL = (i) => { const [x, z] = espiral(36, 0.07, i, 0.9); return [x, 0.018 + 0.006 * (i % 3), z]; };
      if (t < tVs + 0.45) {
        const po = pose(t);
        poeObj(tv, po.pos, po.rot); tv.userData.agua(0.78 * (1 - S(t, tV1, tVv)));
        cm = { pos: [PANC[0] + 0.05, 0, 0.22], rot: 0, ma: { mundo: pega(tv, tv.userData.pega) }, mb: { mundo: add3(PANC, [0.5, 0.35, -0.3]) }, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(0, tv, tv.userData.pega));
        fioAgua.set(t, tV1 + 0.05, tVv - 0.1, () => local(tv, [-0.088, 0.07, 0]), add3(PANC, [0, 0.05, 0]), 0.01);
      }
      lascas.tingir('#ffffff', 0.4 * S(t, T.brando, T.desfia));
      lascas.set((i) => {
        const te = teL(i), s = SL(i) * 1.05, r = ROT_L(i);
        const dest = add3(PANC, VPL(i));
        dest[1] += 0.0015 * Math.sin(t * 3 + i);
        if (t < te) { const pp = pose(t); return [...W3(pp.pos, pp.rot, VTV[i]), s, s, s, r[0], r[1], r[2]]; }
        const pp = pose(te);
        return [...cai(t, te, W3(pp.pos, pp.rot, VTV[i]), dest), s, s, s, r[0], r[1], r[2]];
      });
    } else if (t < B.b5) {
      // ============ DESFIA (garfo) e ESPREME NUM PANO: o pano fecha, torce e pinga na tigelinha
      sombra([PN[0], 0.95, PN[2] + 0.08]);
      const tFe0 = T.espreme - 0.08, tFe1 = T.pano + 0.12;
      const fecha = S(t, tFe0, tFe1);
      const tLv0 = tFe1 + 0.02, tLv1 = tLv0 + 0.45;
      const leva = S(t, tLv0, tLv1);
      const torce = 1.3 * S(t, tLv1 - 0.05, B.b5 - 0.2);
      const aperta = S(t, tLv1, tLv1 + 0.4) * (0.7 + 0.3 * Math.sin((t - tLv1) * 7));
      const tp = mix3(PN, add3(TD, [0, 0.1, 0]), leva); tp[1] += 0.04 * Math.sin(Math.PI * leva);
      trouxa.set({ fecha, torce, aperta, t });
      trouxa.m.visible = true; trouxa.m.position.set(...tp); trouxa.m.rotation.set(0, 0, 0); trouxa.m.updateMatrixWorld(true);
      tvD.visible = true; tvD.position.set(...TD); tvD.rotation.set(0, 0, 0);
      const tG0 = tLv1 + 0.15, tG1 = B.b5 - 0.05;
      tvD.userData.agua(0.06 + 0.5 * S(t, tG0 + 0.2, tG1 + 0.2));
      tvD.userData.mA.color.set('#e6e8da');
      gotasA.set(t, tG0, tG1, () => local(trouxa.m, [0, 0.0, 0]), add3(TD, [0, 0.03, 0]), 0.0045);
      // lascas no pano: juntas, desfiam (abrem) e somem dentro da trouxinha
      const kd = S(t, T.desfia - 0.05, T.espreme - 0.15);
      lascas.tingir('#ffffff', 0.4);
      if (fecha < 0.6) lascas.set((i) => {
        const [x0, z0] = espiral(36, 0.045, i, 0.4), [x1, z1] = espiral(36, 0.07, i, 0.4 + 0.3 * ruido(i, 2));
        const enc = 1 - 0.6 * S(fecha, 0, 0.55);
        const s = SL(i) * lerp(1, 0.75, kd);
        return [PN[0] + lerp(x0, x1, kd) * enc, PN[1] + 0.006 + 0.004 * (i % 3) + 0.03 * S(fecha, 0.1, 0.55), PN[2] + lerp(z0, z1, kd) * enc, s, s, s, ROT_L(i)[0], ROT_L(i)[1] + kd * 0.8, ROT_L(i)[2]];
      });
      // mãos: garfo (desfia), cantos do pano (fecha), pescoço e lado da trouxinha (torce)
      const ladoS = local(trouxa.m, [-trouxa.Rs * 1.08, trouxa.Rs * 0.9, 0.0]);
      const pesc = local(trouxa.m, [0, trouxa.topoY + 0.004, 0]);
      const canto = (idx) => { const p = trouxa.m.geometry.attributes.position; return local(trouxa.m, [p.getX(idx), p.getY(idx) + 0.006, p.getZ(idx)]); };
      const foraA = add3(PN, [-0.42, 0.32, -0.3]), foraB = add3(PN, [0.42, 0.32, -0.3]);
      let ma = { mundo: foraA }, mb = { mundo: foraB };
      if (t < tFe0 + 0.05) {
        const vemG = S(t, B.b4b + 0.02, T.desfia + 0.1) * (1 - S(t, T.espreme - 0.4, T.espreme - 0.1));
        const osc = 0.022 * Math.sin((t - T.desfia) * 14);
        const ponta = [PN[0] + osc, PN[1] + 0.02 + 0.006 * Math.abs(Math.sin((t - T.desfia) * 14)), PN[2] + 0.01];
        const pw = mix3(add3(PN, [0.22, 0.25, -0.2]), ponta, vemG);
        gf.visible = vemG > 0.01; gf.position.set(...pw); gf.rotation.set(-0.55, 0.3, 0.2); gf.updateMatrixWorld(true);
        mb = { mundo: pega(gf, GF_PEGA) }; depois.push(() => prende(1, gf, GF_PEGA));
        if (t > T.espreme - 0.45) ma = { mundo: mix3(foraA, canto(0), S(t, T.espreme - 0.45, tFe0)) };
      } else if (t < tFe1 + 0.02) {
        ma = { mundo: canto(0) };
        mb = { mundo: mix3(foraB, canto(32), S(t, tFe0 - 0.05, tFe0 + 0.25)) };
      } else {
        const giro = (t - tLv1) * 6;
        const pescG = add3(pesc, [0.006 * Math.cos(giro), 0, 0.006 * Math.sin(giro)]);
        ma = { mundo: mix3(canto(0), ladoS, S(t, tFe1, tFe1 + 0.25)) };
        mb = { mundo: mix3(canto(32), pescG, S(t, tFe1, tFe1 + 0.15)) };
      }
      cm = { pos: [PN[0] + 0.02, 0, 0.4], rot: 0, ma, mb, olhar: PN, semCorpo: true, maoEsc: 0.5 };
    } else if (t < B.b6) {
      // ============ REFOGA: azeite, cebola, alho, mexe; o bacalhau entra; 5 MIN
      sombra([PANC[0], 0.95, PANC[2]]);
      frig.g.visible = true; frig.g.position.set(...PANC); frig.g.rotation.set(0, 0, 0); frig.setCabo(Math.PI + 0.6); frig.g.updateMatrixWorld(true);
      fogoP.set(add3(PANC, [0, -0.012, 0]), 0.142, c.pos[1] - PANC[1] > 0.3 ? 0 : 0.6, t, [c.pos[0] - PANC[0], c.pos[2] - PANC[2]], corteFogo(true));
      const kOil = 0.16 * S(t, T.refoga + 0.15, T.refoga + 0.6);
      frig.setOleo(Math.max(0.02, kOil)); frig.oleo.visible = kOil > 0.01;
      const espalha = Math.max(0.08, S(t, T.refoga + 0.12, T.refoga + 0.7)); frig.oleo.scale.x *= espalha; frig.oleo.scale.z *= espalha;
      const fundoY = PANC[1] + 0.0095 * 1.1;
      const mexAng = 0.7 * S(t, T.tres - 0.1, T.eO - 0.15) + 0.6 * S(t, T.cinco2 - 0.3, B.b6 - 0.1);
      const giraP = (x, z, k = 1) => { const a = mexAng * k, ca = Math.cos(a), sa = Math.sin(a); return [x * ca - z * sa, x * sa + z * ca]; };
      const foraA = add3(PANC, [-0.45, 0.32, -0.2]), foraB = add3(PANC, [0.45, 0.32, -0.2]);
      let ma = { mundo: foraA }, mb = { mundo: foraB };
      // azeite (mão direita)
      const tZ0 = B.b5 + 0.03, tZ1 = tZ0 + 0.3, tZp = T.refoga + 0.12, tZs = T.cebola - 0.15;
      if (t < tZs + 0.4) {
        const vem = S(t, tZ0, tZ1) * (1 - S(t, tZs, tZs + 0.35));
        const p = mix3(add3(PANC, [0.45, 0.35, -0.2]), add3(PANC, [0.11, 0.19, -0.02]), vem);
        poeObj(azeite.g, p, [0, 0, 1.95 * S(t, tZ1 - 0.05, tZp) * (1 - S(t, tZs - 0.15, tZs + 0.1))]);
        mb = { mundo: pega(azeite.g, azeite.meio) }; depois.push(() => prende(1, azeite.g, azeite.meio));
        fioAzeite.set(t, tZp, tZs - 0.12, () => local(azeite.g, azeite.bico), add3(PANC, [0, 0.012, 0]), 0.004);
      }
      // cebola (mão esquerda) e alho (mão direita)
      const tC0 = T.cebola - 0.2, tC1 = tC0 + 0.3, tCi = tC1 + 0.25, tCs = tCi + 0.45;
      const poseC = (tt) => ({ pos: mix3(add3(PANC, [-0.42, 0.3, -0.12]), add3(PANC, [-0.1, 0.13, 0.0]), S(tt, tC0, tC1) * (1 - S(tt, tCs, tCs + 0.35))), rot: [0, Math.PI, 1.85 * S(tt, tC1 - 0.05, tCi) * (1 - S(tt, tCs - 0.15, tCs + 0.1))] });
      const teC = (i) => tC1 + 0.12 + (tCs - tC1 - 0.2) * ((i + 0.5) / 44);
      if (t > tC0 - 0.05 && t < tCs + 0.4) { const pc = poseC(t); poeObj(tigC, pc.pos, pc.rot); ma = { mundo: pega(tigC, tigC.userData.pega) }; depois.push(() => prende(0, tigC, tigC.userData.pega)); }
      const tA0 = T.dois - 0.05, tA1 = tA0 + 0.28, tAi = tA1 + 0.25, tAs = tAi + 0.4;
      const poseA = (tt) => ({ pos: mix3(add3(PANC, [0.42, 0.3, -0.12]), add3(PANC, [0.09, 0.12, 0.0]), S(tt, tA0, tA1) * (1 - S(tt, tAs, tAs + 0.35))), rot: [0, 0, 1.85 * S(tt, tA1 - 0.05, tAi) * (1 - S(tt, tAs - 0.15, tAs + 0.1))] });
      const teA = (i) => tA1 + 0.12 + (tAs - tA1 - 0.2) * ((i + 0.5) / 18);
      if (t > tA0 - 0.05 && t < tAs + 0.4) { const pa = poseA(t); poeObj(tigA, pa.pos, pa.rot); mb = { mundo: pega(tigA, tigA.userData.pega) }; depois.push(() => prende(1, tigA, tigA.userData.pega)); }
      const doura = S(t, T.tres, T.eO + 1.2);
      cebola.tingir('#d9a24c', 0.85 * doura); alho.tingir('#d39a42', 0.8 * doura);
      cebola.mt.clearcoat = 0.4 + 0.4 * doura;
      const sC = (i) => 0.0085 + 0.0025 * Math.abs(ruido(i, 2));
      cebola.set((i) => {
        const te = teC(i), s = sC(i);
        const [gx, gz] = giraP(VFC[i][0], VFC[i][1], 0.7 + 0.3 * ((i * 0.37) % 1));
        const dest = [PANC[0] + gx, fundoY + s * 0.5, PANC[2] + gz];
        if (t < te) { const pc = poseC(t); return [...W3(pc.pos, pc.rot, VTC[i]), s, s, s, i, i * 0.7, 0]; }
        const pc = poseC(te);
        return [...cai(t, te, W3(pc.pos, pc.rot, VTC[i]), dest), s, s, s, i, i * 0.7 + mexAng, 0];
      });
      alho.set((i) => {
        const te = teA(i), s = 0.0065;
        const [gx, gz] = giraP(VFA[i][0], VFA[i][1], 0.8);
        const dest = [PANC[0] + gx, fundoY + s * 0.5 + 0.004, PANC[2] + gz];
        if (t < te) { const pa = poseA(t); return [...W3(pa.pos, pa.rot, VTA[i]), s, s, s, i, i, 0]; }
        const pa = poseA(te);
        return [...cai(t, te, W3(pa.pos, pa.rot, VTA[i]), dest), s, s, s, i, i + mexAng, 0];
      });
      // bacalhau (mão esquerda, tigelinha)
      const tL0 = T.eO - 0.12, tL1 = tL0 + 0.28, tLi = tL1 + 0.22, tLs = tLi + 0.42;
      const poseL = (tt) => ({ pos: mix3(add3(PANC, [-0.42, 0.3, -0.12]), add3(PANC, [-0.1, 0.13, 0.0]), S(tt, tL0, tL1) * (1 - S(tt, tLs, tLs + 0.35))), rot: [0, Math.PI, 1.85 * S(tt, tL1 - 0.05, tLi) * (1 - S(tt, tLs - 0.15, tLs + 0.1))] });
      const teLb = (i) => tL1 + 0.1 + (tLs - tL1 - 0.18) * ((i + 0.5) / 36);
      if (t > tL0 - 0.05 && t < tLs + 0.4) { const pl2 = poseL(t); poeObj(tigL, pl2.pos, pl2.rot); ma = { mundo: pega(tigL, tigL.userData.pega) }; depois.push(() => prende(0, tigL, tigL.userData.pega)); }
      if (t > tL0 - 0.05) {
        lascas.tingir('#e3c48a', 0.45 * S(t, T.cinco2, B.b6));
        lascas.set((i) => {
          const te = teLb(i), s = SL(i) * 0.9, r = ROT_L(i);
          const [gx, gz] = giraP(VFL[i][0], VFL[i][1], 0.5);
          const dest = [PANC[0] + gx, fundoY + 0.008 + 0.003 * (i % 3), PANC[2] + gz];
          if (t < te) { const pl2 = poseL(t); return [...W3(pl2.pos, pl2.rot, VLT[i]), s, s, s, r[0], r[1], r[2]]; }
          const pl2 = poseL(te);
          return [...cai(t, te, W3(pl2.pos, pl2.rot, VLT[i]), dest), s, s, s, r[0], r[1] + mexAng * 0.5, r[2]];
        });
      }
      // mexe (colher de pau, mão direita)
      const mexe1 = [tAs + 0.3, T.eO - 0.15], mexe2 = [T.cinco2 - 0.35, B.b6 - 0.08];
      for (const [m0, m1] of [mexe1, mexe2]) {
        if (t <= m0 || t >= m1) continue;
        const vemX = S(t, m0, m0 + 0.25) * (1 - S(t, m1 - 0.25, m1));
        const ang = (t - m0) * 6.5, rr = 0.045 * S(t, m0 + 0.15, m0 + 0.4);
        const ponto = add3(PANC, [Math.cos(ang) * rr, 0.012, Math.sin(ang) * rr]);
        const topo = mix3(add3(foraB, [0, -0.1, 0]), add3(ponto, [0.07, 0.2, -0.06]), vemX);
        const baixo = mix3(add3(topo, [0, -0.2, 0]), ponto, vemX);
        colP.visible = true; colP.position.set(...baixo); colP.lookAt(...topo); colP.rotateX(Math.PI / 2); colP.updateMatrixWorld(true);
        mb = { mundo: pega(colP, [0, 0.36, 0]) }; depois.push(() => prende(1, colP, [0, 0.36, 0]));
      }
      // chiado: bolhinhas em volta da cebola
      if (t > tCi) bolhasO.set(t, [0, 1, 2, 3, 4, 5].map((j) => { const [gx, gz] = giraP(VFC[j * 7][0], VFC[j * 7][1], 0.8); return { c: [PANC[0] + gx, fundoY + 0.012, PANC[2] + gz], r: 0.012, k: 0.35 }; }), 0.0022);
      vapor.set(add3(PANC, [0, 0.02, 0]), 0.3 * doura, t, { alt: 0.2, abertura: 0.06, vel: 0.35, tam: 0.014 });
      cm = { pos: [PANC[0] + 0.02, 0, 0.22], rot: 0, ma, mb, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b6b) {
      // ============ MASSA: amassa a batata (com o bacalhau), 2 colheres de farinha, salsinha e pimenta
      sombra([TIG[0], 0.95, TIG[2]]);
      tg.visible = true; tg.position.set(...TIG); tg.rotation.set(0, 0, 0); tg.updateMatrixWorld(true);
      const pressoes = [T.batata2 + 0.12, T.batata2 + 0.5, T.batata2 + 0.88];
      const am = S(t, pressoes[0] - 0.05, pressoes[2] + 0.25);
      monte.m.visible = true; monte.m.position.set(0, MY, 0); monte.m.scale.set(MR, hMonte(am), MR); monte.tinta(0);
      const pLoc = (x, z, dy = 0) => local(tg, [x, yMonte(x, z, am) + dy, z]);
      batatas.tingir('#efd27a', 0.5);
      batatas.set((i) => { const [x, z] = VMB[i]; const s = SB(i) * 0.95; const k = am; const r = ROT_B(i); const p = local(tg, [x * (1 + 0.15 * k), lerp(MY + 0.006 + s * 0.42, yMonte(x, z, am) - 0.007, k), z * (1 + 0.15 * k)]); return [...p, s * (1 + 0.3 * k), s * 0.85 * (1 - 0.72 * k), s * (1 + 0.3 * k), r[0] * (1 - k), r[1], r[2] * (1 - k)]; });
      lascas.tingir('#e3c48a', 0.45);
      lascas.set((i) => { if (i >= 20) return null; const [x, z] = VML[i]; const s = SL(i) * 0.85 * (1 - 0.4 * am); const r = ROT_L(i); return [...pLoc(x, z, lerp(0.012, -0.002, am)), s, s, s, r[0], r[1], r[2]]; });
      // amassador (mão direita): três apertadas
      const foraA = add3(TIG, [-0.45, 0.35, -0.25]), foraB = add3(TIG, [0.45, 0.35, -0.25]);
      let ma = { mundo: foraA }, mb = { mundo: foraB };
      if (t < pressoes[2] + 0.6) {
        const vem = S(t, B.b6 + 0.02, pressoes[0] - 0.12) * (1 - S(t, pressoes[2] + 0.25, pressoes[2] + 0.6));
        let desce = 0;
        for (const p0 of pressoes) desce = Math.max(desce, Math.exp(-(((t - p0) / 0.12) ** 2)));
        const xa = 0.03 * Math.sin((t - B.b6) * 5);
        const baixo = pLoc(xa, 0.0, 0.002);
        const alto = add3(baixo, [0, 0.08, 0]);
        const pa = mix3(add3(foraB, [0, -0.1, 0]), mix3(alto, baixo, desce), vem);
        poeObj(ams, pa, [0, 0.3, 0]);
        mb = { mundo: pega(ams, ams.userData.pega) }; depois.push(() => prende(1, ams, ams.userData.pega));
      }
      // farinha: duas colheradas do potinho (mão esquerda)
      const POTF = add3(TIG, [-0.25, 0, 0.06]);
      potF.visible = true; potF.position.set(...POTF); potF.rotation.set(0, 0, 0);
      let kFar = 0;
      for (let j = 0; j < 2; j++) {
        const t0 = T.duas - 0.05 + 0.75 * j;
        const pf0 = t0 + 0.42, pf1 = t0 + 0.62;
        kFar += 0.5 * S(t, pf0 + 0.05, pf1 + 0.1);
        if (t < t0 - 0.25 || t > t0 + 0.8) continue;
        const noPote = add3(POTF, [0, 0.045, 0]);
        const sobreT = pLoc(-0.03, 0.01, 0.07);
        let p;
        if (t < t0) p = mix3(j ? sobreT : foraA, noPote, S(t, t0 - 0.25, t0));
        else if (t < t0 + 0.2) p = add3(noPote, [0, 0.012 * Math.sin(Math.PI * (t - t0) / 0.2), 0]);
        else if (t < t0 + 0.42) p = AC.arco(t, t0 + 0.2, t0 + 0.42, noPote, sobreT, 0.05);
        else p = j ? mix3(sobreT, foraA, S(t, t0 + 0.65, t0 + 0.8)) : sobreT;
        const tilt = 1.6 * S(t, pf0 - 0.04, pf0 + 0.12) * (1 - S(t, pf1, pf1 + 0.15));
        poeObj(colS, p, [0, 0, -0.5 + tilt]);
        capFar.visible = t > t0 + 0.1 && t < pf0 + 0.08;
        ma = { mundo: pega(colS, colS.userData.pega) }; depois.push(() => prende(0, colS, colS.userData.pega));
        poFar.set(t, pf0, pf1, () => local(colS, [0, 0.0, 0]), pLoc(-0.03, 0.01), 0.9);
      }
      farMonte.visible = kFar > 0.01; farMonte.position.set(-0.03, yMonte(-0.03, 0.01, am) - 0.003, 0.01); farMonte.scale.set(0.028 * Math.sqrt(kFar), 0.012 * kFar, 0.026 * Math.sqrt(kFar));
      // salsinha: xícara (mão direita)
      const tS0 = T.meia - 0.15, tS1 = tS0 + 0.3, tSi = tS1 + 0.25, tSs = T.pimenta - 0.15;
      if (t > tS0 - 0.05 && t < tSs + 0.4) {
        const vem = S(t, tS0, tS1) * (1 - S(t, tSs, tSs + 0.35));
        const p = mix3(add3(TIG, [0.42, 0.3, -0.15]), pLoc(0.08, 0.0, 0.1), vem);
        poeObj(xic, p, [0, 0, 1.9 * S(t, tS1 - 0.05, tSi) * (1 - S(t, tSs - 0.15, tSs + 0.05))]);
        xic.userData.agua.visible = t < tSi + 0.35;
        mb = { mundo: pega(xic, xic.userData.pega) }; depois.push(() => prende(1, xic, xic.userData.pega));
      }
      const sDest = (i) => pLoc(VMS[i][0], VMS[i][1], 0.002);
      quedaSal.set(t, tSi, tSs - 0.2, () => local(xic, xic.userData.bico), pLoc(0.01, 0.0), 0.006);
      const nS = Math.floor(60 * S(t, tSi + 0.12, tSs - 0.05));
      salsa.set((i) => { if (i >= nS) return null; const s = 0.005 + 0.002 * Math.abs(ruido(i, 3)); return [...sDest(i), s, s, s, 0.2 * ruido(i, 1), i * 1.3, 0.2 * ruido(i, 2)]; });
      // pimenta: moedor (mão esquerda)
      const tP0 = T.pimenta - 0.12, tP1 = tP0 + 0.25, tPs = B.b6b - 0.05;
      if (t > tP0 - 0.05) {
        const vem = S(t, tP0, tP1) * (1 - S(t, tPs - 0.1, tPs + 0.25));
        const p = mix3(foraA, pLoc(-0.01, -0.01, 0.13), vem);
        poeObj(moe, p, [0, 0, 0]);
        moe.userData.topo.rotation.y = 9 * S(t, tP1, tPs);
        ma = { mundo: pega(moe, moe.userData.pega) }; depois.push(() => prende(0, moe, moe.userData.pega));
        quedaPim.set(t, tP1 + 0.02, tPs - 0.1, () => local(moe, [0, 0, 0]), pLoc(0, -0.01), 0.0028);
        const nP = Math.floor(30 * S(t, tP1 + 0.15, tPs));
        pimP.set((i) => (i < nP ? [...pLoc(VMP[i][0], VMP[i][1], 0.001), 0.0022, 0.0022, 0.0022] : null));
      }
      cm = { pos: [TIG[0] + 0.02, 0, 0.24], rot: 0, ma, mb, olhar: TIG, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b7) {
      // ============ PROVA (plano médio): prova com a colher; sal, só se precisar (dedo levantado, olha o saleiro)
      sombra([CHT[0], 0.95, 0.6]);
      posa(chef, CHT, 0);
      tg.visible = true; tg.position.set(...TIG); tg.rotation.set(0, 0, 0);
      monte.m.visible = true; monte.m.position.set(0, MY, 0); monte.m.scale.set(MR, hMonte(1), MR); monte.tinta(1);
      const SALP = add3(TIG, [0.27, 0, -0.1]);
      sal.visible = true; sal.position.set(...SALP); sal.rotation.set(0, 0, 0);
      const naTig = local(tg, [0.03, yMonte(0.03, 0, 1) + 0.004, 0.0]);
      const boca = local(chef.corpo, [0.0, 1.17, 0.25]);
      const tC0 = B.b6b + 0.02, tC1 = tC0 + 0.3, tB0 = tC1 + 0.05, tB1 = T.sal + 0.35, tSai = T.soSe + 0.1;
      let cp;
      if (t < tC1) cp = mix3(local(chef.corpo, [0.3, 0.8, 0.45]), naTig, S(t, tC0, tC1));
      else if (t < tSai) cp = AC.arco(t, tB0, tB1, naTig, boca, 0.04);
      else cp = mix3(boca, local(chef.corpo, [0.22, 0.72, 0.42]), S(t, tSai, tSai + 0.35));
      const angC = t < tB0 ? 0.3 : lerp(0.3, 2.45, S(t, tB0, tB1)) * (1 - S(t, tSai, tSai + 0.3)) + 0.3 * S(t, tSai, tSai + 0.3);
      poeObj(colS, cp, [angC, 0, 0.2]);
      capMas.visible = t > tC1 - 0.05 && t < tB1 - 0.02;
      const prova = t > tB1 - 0.08 && t < tSai;
      const dedoK = S(t, T.soSe - 0.15, T.soSe + 0.15) * (1 - S(t, B.b7 - 0.35, B.b7));
      cm = {
        pos: CHT, rot: 0, ma: { local: mix3([-0.3, 0.55, 0.08], [-0.23, 1.2, 0.42], dedoK) }, mb: { mundo: pega(colS, colS.userData.pega) },
        olhar: t < tC1 ? naTig : prova ? c.pos : t > T.soSe ? SALP : c.pos, cabRoll: -0.08 * dedoK,
      };
      depois.push(() => prende(1, colS, colS.userData.pega));
      indicE.visible = dedoK > 0.3;
      chef.expressao(prova ? 'reza' : 'feliz');
      if (prova) chef.cab.sorriso.visible = true;
      sobrancelha = 0.6 * dedoK;
    } else if (t < B.b7b) {
      // ============ BOLINHA entre as mãos e FARINHA DE ROSCA (rola no prato); vai para a bandeja
      sombra([PRR[0] + 0.05, 0.95, PRR[2]]);
      tg.visible = true; tg.position.set(...TIG7); tg.rotation.set(0, 0, 0);
      monte.m.visible = true; monte.m.position.set(0, MY, 0); monte.m.scale.set(MR, hMonte(0.85), MR); monte.tinta(1);
      prR.visible = true; prR.position.set(...PRR);
      bj.visible = true; bj.position.set(...BJ); bj.rotation.set(0, 0, 0);
      crus.forEach((b, i) => { b.g.visible = i < 7; b.aplicar({ empanado: 1, frito: 0 }); });
      const tR0 = B.b7 + 0.02, tR1 = T.farinha2 - 0.12, tD1 = tR1 + 0.15, tRo1 = B.b7b - 0.32, tL1 = B.b7b - 0.02;
      const BC = [0.44, TOPO + 0.11, 0.75];
      const ROS = [PRR[0], prR.userData.topo + TOPO, PRR[2]];
      const coat = S(t, tD1 + 0.05, tRo1 - 0.05);
      const slot8 = local(bj, [VBJ[7][0], VBJ[7][1], VBJ[7][2]]);
      let cBol, rola = 0, ryB = 0.3;
      const rolar = (t - tR0) * 6;
      if (t < tR1) { cBol = BC; rola = rolar; ryB = 0.3 + 0.2 * Math.sin(t * 3); }
      else if (t < tD1) cBol = mix3(BC, add3(ROS, [0, CBOL(bola), 0]), S(t, tR1, tD1));
      else if (t < tRo1) { const dx = 0.032 * Math.sin((t - tD1) * 9); cBol = add3(ROS, [dx, CBOL(bola), 0]); rola = -dx / bola.ry * 0.9; ryB = 0; }
      else { const k = S(t, tRo1, tL1); cBol = add3(mix3(add3(ROS, [0, CBOL(bola), 0]), add3(slot8, [0, CBOL(bola), 0]), k), [0, 0.05 * Math.sin(Math.PI * k), 0]); ryB = Math.PI / 2 * k; }
      const forma = 1 - S(t, tR0, tR1);
      bola.aplicar({ empanado: coat > 0.97 ? 1 : 0, frito: 0 });
      poeBol(bola, cBol, ryB, rola, [1 + 0.06 * forma, 1 - 0.1 * forma, 1 + 0.04 * forma]);
      if (coat > 0.01 && coat <= 0.97) {
        const n = Math.floor(150 * coat);
        graos.set((i) => { if (i >= n) return null; const v = VGR[i]; const p = local(bola.g, [v[0] * bola.rx * 1.01, bola.base + 0.15 * bola.ry + v[1] * bola.ry * 0.92, v[2] * bola.rz * 1.01]); return [...p, 0.0024, 0.002, 0.0024, i, i * 0.7, 0]; });
      }
      // mãos: rolam a bolinha; depois a direita rola no prato e leva pra bandeja
      let ma, mb;
      if (t < tR1) {
        const ph = (t - tR0) * 13;
        ma = { mundo: add3(BC, [-0.068, 0.008 * Math.sin(ph), 0.008 * Math.cos(ph)]) };
        mb = { mundo: add3(BC, [0.068, -0.008 * Math.sin(ph), -0.008 * Math.cos(ph)]) };
        const ent = S(t, B.b7 - 0.1, B.b7 + 0.25);
        ma.mundo = mix3(add3(BC, [-0.25, 0.2, -0.15]), ma.mundo, ent); mb.mundo = mix3(add3(BC, [0.25, 0.2, -0.15]), mb.mundo, ent);
      } else {
        const sai = S(t, tR1, tR1 + 0.35);
        ma = { mundo: mix3(add3(BC, [-0.068, 0, 0]), add3(BC, [-0.25, 0.2, -0.15]), sai) };
        const topoB = add3(cBol, [0, bola.ry + 0.038, -0.005]);
        mb = { mundo: t < tR1 + 0.15 ? mix3(add3(BC, [0.068, 0, 0]), topoB, S(t, tR1, tR1 + 0.15)) : t < tL1 ? topoB : mix3(topoB, add3(slot8, [0.3, 0.3, -0.3]), S(t, tL1, tL1 + 0.3)) };
      }
      cm = { pos: [0.46, 0, 0.42], rot: 0, ma, mb, olhar: PRR, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b8) {
      // ============ CONGELADOR: a bandeja com os bolinhos desce na gaveta; vapor frio; 20 MIN
      gel.abrirC(1);
      const F0 = gel.fundoGaveta();
      const desce = S(t, B.b7b + 0.05, T.freezer - 0.1);
      const solta = S(t, T.freezer, T.freezer + 0.45);
      let pa = mix3(add3(F0, [0, 0.3, 0.2]), add3(F0, [0, 0.002, 0]), desce);
      pa[1] += 0.004 * Math.sin(t * 5) * (1 - desce);
      if (desce >= 1) pa = add3(F0, [0, 0.002, 0]);
      bj.visible = true; bj.position.set(...pa); bj.rotation.set(0, 0, 0);
      crus.forEach((b) => { b.g.visible = true; });
      const CHZ = [GEL[0], 0, 0.78];
      const alca = (s) => add3(pa, [s * 0.16, 0.012, 0]);
      const sai = (s) => add3(alca(s), [s * 0.4, 0.3, 0.35]);
      cm = { pos: CHZ, rot: Math.PI, incl: 0.55, semCorpo: true, maoEsc: 0.5, ma: { mundo: mix3(alca(1), sai(1), solta) }, mb: { mundo: mix3(alca(-1), sai(-1), solta) } };
      const gela = S(t, T.freezer, B.b8 - 0.1);
      faisc.set((i) => add3(pa, [VBJ[i % 8][0] + 0.02 * Math.sin(i * 2.1), 0.035, VBJ[i % 8][2] + 0.02 * Math.cos(i * 1.7)]), gela, t, tela.q, 0.018);
      frio.set(add3(F0, [0, 0.05, 0.05]), 0.75, t, { alt: 0.22, abertura: 0.25, vel: 0.3, tam: 0.03 });
      sombra([GEL[0], 0.6, 0.0]);
    } else if (t < B.b8b) {
      // ============ FÓSFORO (plano médio): ela mostra o palito, sobrancelhas levantadas
      sombra([PANC[0], 0.95, 0.6]);
      fritura(0.6);
      posa(chef, CHF, 0);
      const ergue = S(t, B.b8 + 0.05, B.b8 + 0.5);
      const maoF = mix3([0.3, 0.55, 0.08], [0.24, 1.12, 0.4], ergue);
      fos.g.visible = true; fos.g.scale.setScalar(1.8);
      cm = { pos: CHF, rot: 0, ma: { local: [-0.3, 0.55, 0.08] }, mb: { local: maoF }, olhar: t < T.estranho + 0.3 ? local(chef.corpo, [0.24, 1.2, 0.4]) : c.pos };
      depois.push(() => { const m = chef.mao(1); fos.g.position.set(m.x - 0.002, m.y + fos.L * 0.9 * 0.5 + 0.03, m.z + 0.01); fos.g.rotation.set(0, 0, Math.PI / 2); });
      sobrancelha = S(t, T.estranho - 0.1, T.estranho + 0.2);
      chef.cab.sorriso.scale.setScalar(1 + 0.08 * sobrancelha);
    } else if (t < B.b9) {
      // ============ FÓSFORO no óleo: boia e acende sozinho (câmera lenta); tá no ponto
      sombra([PANC[0], 0.95, PANC[2]]);
      fritura(0.65);
      const tSolta = T.palito + 0.3;
      const sobre = [PANC[0] + 0.015, OLEO_Y + 0.05, PANC[2] + 0.01];
      const boia = [PANC[0] + 0.015, OLEO_Y + 0.0005, PANC[2] + 0.01];
      let fp;
      if (t < tSolta) fp = mix3(add3(sobre, [0.16, 0.16, -0.2]), sobre, S(t, B.b8b + 0.02, tSolta - 0.1));
      else fp = cai(t, tSolta, sobre, boia);
      if (t > tSolta + 0.2) fp = add3(boia, [0.0015 * Math.sin(t * 2.2), 0.0006 * Math.sin(t * 3.1), 0]);
      fos.g.visible = true; fos.g.scale.setScalar(1.6); fos.g.position.set(...fp); fos.g.rotation.set(0, Math.PI + 0.05 * Math.sin(t * 0.8), 0);
      const acende = S(t, T.acendeu - 0.02, T.acendeu + 0.3);
      fos.set(acende, t * 0.55 + 3);
      const pegaF = local(fos.g, [-fos.L * 0.5 - 0.032, 0.012, 0]);
      const pegaSolta = add3(sobre, [(fos.L * 0.5 + 0.032) * 1.6, 0.019, 0]);
      const foraB = add3(PANC, [0.3, 0.3, -0.25]);
      cm = { pos: [PANC[0] + 0.2, 0, 0.22], rot: 0, mb: { mundo: t < tSolta ? pegaF : mix3(pegaSolta, foraB, S(t, tSolta + 0.02, tSolta + 0.4)) }, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
      if (t > tSolta + 0.1) bolhasO.set(t, [{ c: [fp[0], OLEO_Y, fp[2]], r: 0.012, k: 0.55, ex: 3.4 }, { c: [fp[0] + 0.03, OLEO_Y, fp[2]], r: 0.008, k: 0.4 }], 0.0026);
      if (t > T.ponto - 0.25) marca(OK1, [fp[0] + 0.025, OLEO_Y + 0.05, fp[2] + 0.01], pop(t, T.ponto - 0.15, 0.4), 0.6);
      if (acende > 0.05) vapor.set(add3(local(fos.g, [fos.L * 0.55, 0.0, 0]), [0, 0.03, 0]), 0.3 * acende, t, { alt: 0.15, abertura: 0.01, vel: 0.5, tam: 0.006 });
    } else if (t < B.b9b) {
      // ============ FRITURA: poucos por vez (sem encostar), bolhas em volta; só vira quando dourar
      sombra([PANC[0], 0.95, PANC[2]]);
      fritura(0.7);
      const tPoe = B.b9 + 0.05;
      const foraB = add3(PANC, [0.32, 0.32, -0.25]);
      let mb = { mundo: foraB };
      const focos = [];
      fritos.forEach((b, i) => {
        const [x, z, ry] = VFR[i];
        const cBase = [PANC[0] + x, OLEO_Y - 0.019, PANC[2] + z];
        let cc = add3(cBase, [0, CBOL(b), 0]);
        if (i === 3) {
          const desce = S(t, tPoe, tPoe + 0.4);
          cc = mix3(add3(cc, [0.12, 0.12, -0.12]), cc, desce);
          if (desce < 1) mb = { mundo: add3(cc, [0.0, b.ry + 0.035, -0.006]) };
          else mb = { mundo: mix3(add3(cc, [0.0, b.ry + 0.035, -0.006]), foraB, S(t, tPoe + 0.42, tPoe + 0.75)) };
        }
        const tf = T_FLIP(i);
        const k = S(t, tf, tf + 0.26);
        const dentro = i === 3 ? S(t, tPoe + 0.25, tPoe + 0.45) : 1;
        const frito = k < 0.5 ? (i === 3 ? 0.12 : 0.22) + 0.3 * S(t, B.b9, tf) : 0.97;
        b.aplicar({ empanado: 1, frito });
        poeBol(b, add3(cc, [0, 0.018 * Math.sin(Math.PI * k), 0]), ry, Math.PI * k);
        focos.push({ c: [cc[0], OLEO_Y, cc[2]], r: 0.034, k: dentro * (0.9 + 0.2 * Math.sin(t * 3 + i)), ex: 1.1 });
      });
      bolhasO.set(t, focos);
      // escumadeira (mão direita) vira um por um
      const tE0 = T_FLIP(0) - 0.35, tE3 = T_FLIP(3) + 0.45;
      if (t > tE0 && t < tE3 + 0.3) {
        const u = Math.max(0, (t - T_FLIP(0) + 0.02) / 0.27);
        const iA = Math.min(3, Math.floor(u)), f = u - Math.floor(u);
        const iB = Math.min(3, iA + 1), kk = iA < 3 ? S(f, 0.78, 1.0) : 0;
        const x = lerp(VFR[iA][0], VFR[iB][0], kk), z = lerp(VFR[iA][1], VFR[iB][1], kk);
        const alvo = [PANC[0] + x, OLEO_Y - 0.004 + 0.012 * Math.sin(Math.PI * kk), PANC[2] + z + 0.03];
        const vem = S(t, tE0, tE0 + 0.3) * (1 - S(t, tE3, tE3 + 0.3));
        const p = mix3(add3(PANC, [0.2, 0.2, 0.05]), alvo, vem);
        const kf = S(t, T_FLIP(iA), T_FLIP(iA) + 0.26);
        p[1] += 0.02 * Math.sin(Math.PI * kf);
        escu.scale.setScalar(1); poeObj(escu, p, [-0.5 * Math.sin(Math.PI * kf), 2.72, 0]);
        mb = { mundo: pega(escu, ESC_PEGA) }; depois.push(() => prende(1, escu, ESC_PEGA));
      }
      cm = { pos: [PANC[0] + 0.22, 0, 0.22], rot: 0, mb, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b10) {
      // ============ FLASH: óleo frio (sem fogo, sem bolha): o bolinho encharca, fica pálido e solta pedaços; X
      sombra([PANC[0], 0.95, PANC[2]]);
      oleo(false);
      const afunda = S(t, B.b9b, B.b10);
      badBol.aplicar({ empanado: 1, frito: 0.1, encharcado: 1 });
      poeBol(badBol, [BAD0[0], OLEO_Y - 0.028 - 0.004 * afunda + CBOL(badBol) * 0.86, BAD0[2]], 0.4, 0.15, [1.04, 0.86, 1.04]);
      pedM.set((i) => { if (i > 4) return null; const a = i * 1.7 + 0.5, d = 0.045 + 0.012 * i + 0.01 * afunda; const s = PED_S[i] * 0.95; return [BAD0[0] + Math.cos(a) * d, OLEO_Y - 0.004, BAD0[2] + Math.sin(a) * d * 0.9, s, s * 0.75, s, i, i * 0.7, 0]; });
      farelo.tingir('#cdb071', 0.6);
      farelo.set((i) => { if (i > 40) return null; const a = i * 2.39996 + 0.2, d = 0.035 + 0.07 * Math.sqrt((i + 0.5) / 40); const s = 0.003 + 0.0015 * Math.abs(ruido(i, 3)); return [BAD0[0] + Math.cos(a) * d, OLEO_Y - 0.0015, BAD0[2] + Math.sin(a) * d * 0.9, s, s * 0.8, s, i, i, 0]; });
      const kx = pop(t, T.encharca + 0.05, 0.35) * (1 + 0.12 * Math.max(0, Math.sin((t - T.merda) * 14)) * (t > T.merda ? 1 : 0));
      depois.push(() => marca(X1, [BAD0[0] + 0.055, OLEO_Y + 0.07, BAD0[2] + 0.01], kx, 0.6));
    } else {
      // ============ FECHO: travessa (close, depois plano médio de gorro levantando); BOLINHO DE BACALHAU; FALTAM 11
      sombra([TRV[0], 0.95, 0.5]);
      const sobeT = S(t, B.b10b + 0.05, B.b10b + 0.6) * (1 - S(t, B.b11 + 0.05, B.b11 + 0.45));
      posa(chef, CHT, 0);
      const TV2 = mix3(TRV, local(chef.corpo, [0, 1.0, 0.5]), sobeT);
      const tilt = 0.45 * sobeT;
      pratoF.visible = true; pratoF.position.set(...TV2); pratoF.rotation.set(tilt, 0, 0); pratoF.updateMatrixWorld(true);
      const bordaT = (sx) => local(pratoF, [sx * 0.265, 0.03, 0]);
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      // luz quente e brilho na comida
      luzQ.position.set(TV2[0] + 0.12, TV2[1] + 0.38, TV2[2] + 0.32); luzQ.intensity = 0.55;
      vaporF.set(local(pratoF, [0.0, 0.03, 0.1]), 0.5, t, { alt: 0.16, abertura: 0.05, vel: 0.3, tam: 0.009 });
      faisc.set((i) => local(pratoF, [0.16 * Math.sin(i * 2.1), 0.05 + 0.02 * Math.cos(i * 1.3), 0.08 * Math.cos(i * 1.7)]), 0.6, t, tela.q, 0.014);
      if (t < B.b10b) {
        cm = { pos: CHT, rot: 0, ma: { local: [-0.3, 0.55, 0.08] }, mb: { local: [0.3, 0.55, 0.08] }, olhar: TRV };
      } else if (t < B.b11) {
        const pegaK = S(t, B.b10b - 0.2, B.b10b + 0.08);
        cm = { pos: CHT, rot: 0, ma: { mundo: mix3(local(chef.corpo, [-0.3, 0.55, 0.08]), bordaT(-1), pegaK) }, mb: { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.08]), bordaT(1), pegaK) }, olhar: t < T.agora + 0.3 ? TV2 : c.pos };
        if (t > B.b10b + 0.2) conf.set(local(chef.corpo, [0, 1.75, 0.3]), B.b10b + 0.2, t);
      } else {
        const ap = S(t, B.b11 + 0.5, B.b11 + 0.95);
        const solta = S(t, B.b11 + 0.45, B.b11 + 0.65);
        const pulso = 0.025 * Math.sin((t - B.b11) * 5) * ap;
        const maoA = solta < 1 ? { mundo: mix3(bordaT(-1), local(chef.corpo, [-0.3, 0.55, 0.08]), solta) } : { local: [-0.3, 0.55, 0.08] };
        const maoB = ap < 0.01 ? { mundo: mix3(bordaT(1), local(chef.corpo, [0.3, 0.55, 0.08]), solta) } : { local: mix3([0.3, 0.55, 0.08], [0.27 + pulso, 1.3 + pulso, 0.44], ap) };
        cm = { pos: CHT, rot: 0, ma: maoA, mb: maoB, olhar: c.pos };
        indic.visible = ap > 0.4;
        pisca.set(t, S(t, T.faltam, T.faltam + 0.5), true);
      }
    }

    // a Cozinheira
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.olhar) olha(cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.roll) chef.corpo.rotation.z = cm.roll;
      if (cm.cabRoll) chef.cab.g.rotation.z = cm.cabRoll;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      [cm.ma, cm.mb].forEach((alvo, i) => {
        if (!alvo) return;
        const w = alvo.mundo ? new THREE.Vector3(...alvo.mundo) : chef.corpo.localToWorld(new THREE.Vector3(...alvo.local));
        const d = chef.mao(i).distanceTo(w);
        if (d > 0.012 && typeof window !== 'undefined' && window.__avisos !== false) console.warn(`alcance t=${t.toFixed(2)} mao${i} falta ${d.toFixed(3)}`);
      });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.6 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      for (const [dd, i] of [[indic, 1], [indicE, 0]]) {
        if (!dd.visible) continue;
        const br = chef.bracos[i];
        const d = br.mao.position.clone().sub(br.cot.position).normalize();
        dd.quaternion.setFromUnitVectors(UP, d);
      }
      if (cm.semCorpo) gor.visible = false;
      // piscada natural (desligada na frase da série) e sobrancelhas levantadas
      const cb = chef.cab;
      if (!cm.semPiscar && cb.olhoE.visible && cb.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; }
      if (sobrancelha > 0.01) { cb.sobE.position.y = lerp(cb.sobE.position.y, 0.27, sobrancelha); cb.sobD.position.y = lerp(cb.sobD.position.y, 0.27, sobrancelha); cb.sobE.rotation.z = lerp(0.12, 0.25, sobrancelha); cb.sobD.rotation.z = lerp(-0.25, -0.12, sobrancelha); }
    }
    for (const f of depois) f();

    // ---------------------------------------------------------------- placas presas à tela
    const PY = 0.208;
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.bol2 - 0.1, T.bol2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    const lin = (p, de, ate, tl, xf = 0.5, lf = 0.86) => { const k = tela.janela(p, t, de, ate, xf, PY, lf, p.userData.larg, 0.4); if (k > 0) p.userData.set(linhasEm(t, tl)); return k; };
    const comRel = (p, de, ate, tl, tr, voltas, txt) => {
      lin(p, de, ate, tl, 0.385, 0.64);
      const kr = tela.janela(relog, t, tr, ate, 0.845, PY, 0.2, relog.userData.larg, 0.4);
      if (kr > 0) relog.userData.set(voltas, txt);
    };
    if (t >= B.b2 && t < B.b3) comRel(plMolho, T.duzentos - 0.05, B.b3 - 0.1, [T.duzentos - 0.05, T.seis - 0.05], T.seis - 0.05, 6 * S(t, T.seis + 0.1, B.b3 - 0.3), '6 H');
    else if (t >= B.b3 && t < B.b4) comRel(plBat, T.oMesmo - 0.05, B.b4 - 0.1, [T.oMesmo - 0.05, T.quinze - 0.05], T.quinze - 0.05, 0.25 * S(t, T.quinze + 0.1, T.escorre), '15 MIN');
    else if (t >= B.b4 && t < B.b4b) comRel(plBrando, T.fogo - 0.15, B.b4b - 0.08, [T.fogo - 0.15], T.fogo - 0.15, (5 / 60) * S(t, T.cinco1, B.b4b - 0.2), '5 MIN');
    else if (t >= B.b4b && t < B.b5) lin(plPano, T.espreme - 0.05, B.b5 - 0.1, [T.espreme - 0.05, T.agua - 0.05]);
    else if (t >= B.b5 && t < T.eO - 0.12) lin(plRef, T.cebola - 0.05, T.eO - 0.14, [T.cebola - 0.05, T.tres - 0.05]);
    else if (t >= T.eO - 0.12 && t < B.b6) comRel(plBac, T.eO - 0.1, B.b6 - 0.1, [T.eO - 0.1], T.eO - 0.1, (5 / 60) * S(t, T.cinco2, B.b6 - 0.2), '5 MIN');
    else if (t >= B.b6 && t < B.b6b) lin(plMassa, T.duas - 0.05, B.b6b - 0.08, [T.duas - 0.05, T.meia - 0.05]);
    else if (t >= B.b7b && t < B.b8) comRel(plFreezer, B.b7b + 0.02, B.b8 - 0.1, [B.b7b + 0.02], B.b7b + 0.02, (20 / 60) * S(t, T.vinte, T.freezer + 0.4), '20 MIN');
    else if (t >= B.b8b && t < B.b9) lin(plFos, T.acendeu - 0.1, B.b9 - 0.08, [T.acendeu - 0.1, T.ta - 0.05]);
    else if (t >= B.b9 && t < B.b9b) lin(plPoucos, T.poucos - 0.05, B.b9b - 0.08, [T.poucos - 0.05, T.soVira - 0.05]);
    else if (t >= B.b9b && t < B.b10) lin(plFrio, T.oleoFrio - 0.05, B.b10 - 0.1, [T.oleoFrio - 0.05], 0.5, 0.8);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.205, 0.66, plNome.userData.larg, 0.3);
    const kf = t < T.faltam + 0.05 ? 0 : pop(t, T.faltam + 0.05, 0.45);
    plFaltam.visible = kf > 0.002;
    if (plFaltam.visible) tela.pin(plFaltam, 0.5, 0.2, 0.58, plFaltam.userData.larg, 0.4, kf);
    void FIM;
  }

  return { camera, atualizar, rotulos: [] };
}
