// Culinária, linha D (Você conhece alguém que...), Ep. 59: "cheira a comida pra ver se estragou". 100% 3D.
// Base: culinaria/base/modelo-curiosidade-cena.js (planos com corte seco e empurrão lento, Tela.pin no topo).
// Cenários separados: cozinha (K, x 0), bancada da zona de perigo (B, x 30) e três macros "por dentro"
// (M1 duas famílias, x 300; M3 divisão em 20 min, x 360; M5 língua, x 420). O painel do nariz fica preso à tela.
// Regras: texto fixo no topo o vídeo todo; legenda a 80% ("merda" sai "m*rda"); objetos na mão seguem a mão
// (pote como filho do corpo, colher pelo cabo, etiqueta presa nos dedos até colar); a Cozinheira nunca prova,
// nunca passa mal; testa franzida no problema; bloco do aprendizado inteiro de uma vez; capa do Vol. 06 no fim.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, pop } from 'anim';
import { Nuvem } from './efeitos.js';
import { Cozinheira, lixeira, colher, xis, check } from './modelos.js';
import { Tela, S, janela, mix3, orb, roteiroCamera } from './calmo.js';
import { ceu, sala, bancada, geladeiraAberta, Relogio, salaMacro } from './cenarios.js';
import {
  painel, topoFixo, pilula, blocoAprendi, painelNariz, termometroZona, calendarioSobra, etiqueta,
  Pote, Verdes, Vermelhas, chaoComida, lingua, capaApostila,
} from './pecas59.js';
import { escreve } from './efeitos.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['cheiro', 'doença', 'nariz', 'vinte', 'tempo', 'duas', 'três', 'lixo', 'provar', 'dúvida', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const FIM = tempos.duracao || 70;
  const T = {
    cara: q('Cara'), olha: q('Olha'), faz: q('E faz'), azedou: q('Azedou'), problema: q('O problema'), uma: q('Uma estraga'),
    outra: q('A outra'), gosto: q('gosto'), caraC: q('cara', 2), ela: q('Se ela'), fora: q('Fora'), algumas: q('algumas'),
    vinte: q('vinte'), pote: q('E o pote'), certo: q('O certo'), sobra: q('Sobra vai'), tres: q('três dias'), passou: q('Passou'),
    naoE: q('E não'), provar: q('provar'), seNao: q('Se não'), ruim: q('Cheiro ruim', 2), duvida: q('Na dúvida'), prazo: q('O prazo'),
  };

  // ---------------------------------------------------------------- cenários
  const K = [0, 0, 0], B = [30, 0, 0], M1 = [300, 2, 0], M3 = [360, 2, 0], M5 = [420, 2, 0];
  const BG = { coz: ceu('#fff3df', '#ffe2c4'), banc: ceu('#fff6ea', '#f3dfc2'), m1: ceu('#fff4dc', '#fff4dc'), m3: ceu('#ffe9ec', '#ffe9ec'), m5: ceu('#ffe3e8', '#ffe3e8') };

  // cozinha
  scene.add(grupo([sala(7, 5, '#fff1e0', '#e6d3b8')], K));
  const gel = geladeiraAberta(); gel.position.set(-0.9, 0, -2.1); scene.add(gel);
  const bancK = bancada(1.6); bancK.position.set(1.1, 0, -2.1); scene.add(bancK);
  const lix = lixeira(); lix.g.scale.setScalar(3); lix.g.position.set(0.7, 0, -1.33); lix.g.rotation.y = Math.PI; scene.add(lix.g);
  const cal = calendarioSobra(); cal.position.set(-0.15, 1.45, -2.44); scene.add(cal);
  for (const [x, y, c] of [[-0.9, 1.47, '#ff9f43'], [-0.75, 1.47, '#7cc46b'], [-1.05, 0.62, '#ffd23f']]) scene.add(malha(new THREE.BoxGeometry(0.1, 0.12, 0.1), mat(c, { rugosidade: 0.6 }), [x, y + 0.06, -2.2]));

  // bancada da zona de perigo
  scene.add(grupo([sala(5, 4, '#f4efe6', '#d9c9b0')], B));
  const bancB = bancada(2.4); bancB.position.set(B[0], 0, -1.6); scene.add(bancB);
  const rel = new Relogio(0.26); rel.g.position.set(B[0] + 0.42, 1.8, -1.95); scene.add(rel.g);
  const termo = termometroZona(); termo.position.set(B[0] - 0.45, 1.55, -1.95); scene.add(termo);
  const TOPO_B = 0.93;
  const poteB = new Pote({ dobradica: 'tras' }); poteB.g.position.set(B[0], TOPO_B, -1.5); scene.add(poteB.g); poteB.abre(1);
  const poteBa = new Pote({ corTampa: '#e8402f', dobradica: 'tras' }); poteBa.g.position.set(B[0] - 0.28, TOPO_B, -1.5); scene.add(poteBa.g); poteBa.abre(1); poteBa.estado(1);
  const poteBc = new Pote({ corTampa: '#3fbf5f', dobradica: 'tras' }); poteBc.g.position.set(B[0] + 0.28, TOPO_B, -1.5); scene.add(poteBc.g);
  const etqVenc = etiqueta('5 DIAS', '#ff3b2f', '#ffffff'); scene.add(etqVenc);
  const etqOk = etiqueta('ONTEM', '#ffffff', '#1b1b1b'); scene.add(etqOk);
  const X1 = xis(0.12), X2 = xis(0.12), OK1 = check(0.1); scene.add(X1, X2, OK1);

  // macros
  const salas = [[M1, '#fff4dc'], [M3, '#ffe9ec'], [M5, '#ffe3e8']].map(([p, c]) => { const s = salaMacro(c); s.position.set(...p); scene.add(s); return s; });
  chaoComida(scene, add3(M1, [0, -1.25, 0]));
  chaoComida(scene, add3(M3, [0, -1.25, 0]), 60);
  const verdes = new Verdes(scene, 18);
  const verm = new Vermelhas(scene, 16);
  const vermDiv = new Vermelhas(scene, 8);
  const vermLing = new Vermelhas(scene, 7);
  const cheiroVerde = new Nuvem(scene, 26, '#b6e35a', { opacidade: 0.75, ordem: 9 });
  const cheiroBom = new Nuvem(scene, 14, '#ffe3ef', { opacidade: 0.7, ordem: 9 });
  const cheiroNeutro = new Nuvem(scene, 10, '#fff6d8', { opacidade: 0.55, ordem: 9 });
  const placaM1 = (txt, cor) => painel(0.7, 0.2, (x, w, h) => { x.fillStyle = cor; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.3); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke(); escreve(x, txt, w / 2, h / 2 + 3, h * 0.5, '#1b1b1b', null, 900, w * 0.86); });
  const plEstraga = placaM1('ESTRAGA', '#b6e35a'); plEstraga.position.set(...add3(M1, [-0.8, 1.15, 0])); scene.add(plEstraga);
  const plDoenca = placaM1('DOENÇA', '#ff8a93'); plDoenca.position.set(...add3(M1, [0.8, 1.15, 0])); scene.add(plDoenca);
  const relM3 = new Relogio(0.45); relM3.g.position.set(...add3(M3, [0.55, 1.15, -0.8])); scene.add(relM3.g);
  const ling = lingua(); ling.position.set(...add3(M5, [0, -0.8, 0])); ling.rotation.y = Math.PI / 2; scene.add(ling);
  const icGosto = painel(1.1, 0.34, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.3); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke(); escreve(x, 'GOSTO: ?', w / 2, h / 2 + 3, h * 0.5, '#9aa2ab', null, 900); });
  icGosto.material.depthTest = false; icGosto.renderOrder = 14; scene.add(icGosto);

  // ---------------------------------------------------------------- Cozinheira e o que ela segura
  const chef = new Cozinheira(); scene.add(chef.g);
  const poteA = new Pote(); chef.corpo.add(poteA.g);                       // a sobra "boa" (cheirada)
  const poteR = new Pote({ corTampa: '#e8402f' }); chef.corpo.add(poteR.g);  // a estragada de verdade
  const poteG = new Pote({ corTampa: '#3fbf5f' }); chef.corpo.add(poteG.g);  // a que vai pra geladeira (com etiqueta)
  const etqG = etiqueta('19/11'); poteG.g.add(etqG); etqG.position.set(0, poteG.A + 0.0095, 0.02); etqG.rotation.x = -Math.PI / 2;
  const poteE = new Pote({ corTampa: '#3fbf5f' }); poteE.g.position.set(1.1, 0.93, -1.95); scene.add(poteE.g);
  const etqE = etiqueta('19/11'); scene.add(etqE);
  const col = colher(); col.scale.setScalar(0.5); scene.add(col);
  const arrozCol = malha(new THREE.SphereGeometry(1, 8, 6), mat('#6b3a22', { rugosidade: 0.5 }), [0, 0.014, 0.014], undefined, [0.03, 0.018, 0.02]);
  col.add(arrozCol);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = topoFixo(); scene.add(topo);
  const plUSDA = pilula('FONTE: USDA', { fundo: '#ffffff', larg: 0.34, alt: 0.07 }); scene.add(plUSDA);
  const pl20 = pilula('20 MIN', { fundo: '#ffd23f', larg: 0.3 }); scene.add(pl20);
  const pl2h = pilula('ATÉ 2 H  ·  ☀ CALOR: 1 H', { fundo: '#ffd23f', larg: 0.7 }); scene.add(pl2h);
  const pl3d = pilula('UNS 3 DIAS (4 NO MÁX.)', { fundo: '#ffd23f', larg: 0.66 }); scene.add(pl3d);
  const nariz = painelNariz(); scene.add(nariz);
  const bloco = blocoAprendi([
    ['CHEIRO RUIM = LIXO', '#e0261b'],
    ['CHEIRO BOM NÃO GARANTE', '#1b1b1b'],
    ['SOBRA: GELADEIRA EM ATÉ 2 H', '#1b1b1b'],
    ['DURA UNS 3 DIAS', '#1b1b1b'],
    ['NA DÚVIDA, JOGA FORA', '#2f7fe0'],
  ]);
  scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol06.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- planos
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.95), az + (o.gira ?? 1.5), el + 0.5, fov, ty, tx) };
  };
  // posições da Cozinheira
  const GEL = [-0.9, 0, -1.25];          // de frente para a câmera, geladeira atrás
  const LIX = [0.25, 0, -1.33];          // de lado (olhando para +x), sobre a lixeira
  const BANC = [1.1, 0, -1.5];           // de costas, na bancada da cozinha
  const GELD = [-0.9, 0, -1.42];         // de frente para a geladeira
  const FECHO = [-0.95, 0, -1.15];
  const rosto = (p) => add3(p, [0, 1.3, 0.05]);
  const potePos = (p) => add3(p, [0, 1.15, 0.26]);
  const s0 = 0, s1 = 1.9, s2 = T.cara, s3 = T.olha - 0.35, s4 = T.faz, s5 = T.azedou - 0.25;
  const s6 = T.problema, s7 = T.uma, s8 = T.outra, s9 = T.gosto - 0.35, s10 = T.caraC - 0.25, s11 = T.ela;
  const s12 = T.fora, s13 = T.algumas, s14 = T.pote, s15 = T.certo, s16 = T.sobra, s17 = T.tres - 0.2;
  const s18 = T.passou, s19 = T.naoE, s20 = q('também') - 0.1, s21 = T.seNao, s22 = T.ruim, s23 = T.prazo;
  const planos = [
    [s0, 'fareja', 'K', 'coz', P(s0, add3(GEL, [0, 1.22, 0.2]), 0.72, 30, 6, { empurra: 0.9, ty: 0.52 })],
    [s1, 'abre', 'K', 'coz', P(s1, add3(GEL, [0, 1.0, 0.1]), 2.5, 22, 8, { ty: 0.52, empurra: 0.92 })],
    [s2, 'encara', 'K', 'coz', P(s2, rosto(GEL), 1.15, -8, 4, { ty: 0.45 })],
    [s3, 'dentro', 'K', 'coz', P(s3, add3(GEL, [0, 1.16, 0.27]), 0.6, 0, 84, { empurra: 0.7, gira: 0, ty: 0.5 })],
    [s4, 'eca', 'K', 'coz', P(s4, add3(GEL, [0, 1.22, 0.1]), 1.25, 22, 6, { ty: 0.48 })],
    [s5, 'lixo', 'K', 'coz', P(s5, [0.5, 0.82, -1.33], 2.2, 14, 12, { ty: 0.5 })],
    [s6, 'm1', 'M1', 'm1', P(s6, add3(M1, [0, 0.25, 0]), 6.4, 0, 6, { ty: 0.5, empurra: 0.9 })],
    [s7, 'm1v', 'M1', 'm1', P(s7, add3(M1, [-0.8, 0.35, 0]), 3.2, 12, 6, { ty: 0.55 })],
    [s8, 'm1r', 'M1', 'm1', P(s8, add3(M1, [0.8, 0.35, 0]), 3.2, -12, 6, { ty: 0.55 })],
    [s9, 'testa', 'K', 'coz', P(s9, rosto(GEL), 1.05, 10, 2, { ty: 0.45 })],
    [s10, 'boniteza', 'B', 'banc', P(s10, add3(poteB.g.position.toArray(), [0, 0.05, 0]), 0.62, 8, 26, { ty: 0.55 })],
    [s11, 'nariz', 'K', 'coz', P(s11, add3(GEL, [0, 1.22, 0.2]), 0.85, 70, 4, { ty: 0.62 })],
    [s12, 'banc', 'B', 'banc', P(s12, [B[0], 1.25, -1.6], 3.0, 0, 6, { ty: 0.5 })],
    [s13, 'm3', 'M3', 'm3', P(s13, add3(M3, [0, 0.3, 0]), 4.3, 0, 5, { ty: 0.55, empurra: 0.92 })],
    [s14, 'cheirosa', 'B', 'banc', P(s14, add3(poteB.g.position.toArray(), [0, 0.12, 0]), 0.9, -10, 14, { ty: 0.58 })],
    [s15, 'etiqueta', 'K', 'coz', P(s15, [1.1, 1.05, -1.9], 1.1, 70, 30, { ty: 0.55 })],
    [s16, 'guarda', 'K', 'coz', P(s16, [-0.9, 1.1, -1.75], 1.9, 55, 10, { ty: 0.55 })],
    [s17, 'calend', 'K', 'coz', P(s17, [-0.15, 1.45, -2.44], 0.75, 0, 0, { ty: 0.55 })],
    [s18, 'tres', 'B', 'banc', P(s18, [B[0], 1.02, -1.5], 2.3, 0, 20, { ty: 0.5 })],
    [s19, 'colher', 'K', 'coz', P(s19, add3(GEL, [0, 1.15, 0.1]), 1.45, 24, 4, { ty: 0.45 })],
    [s20, 'm5', 'M5', 'm5', P(s20, add3(M5, [0, -0.7, 0]), 7.5, 0, 30, { ty: 0.55 })],
    [s21, 'nega', 'K', 'coz', P(s21, rosto(GEL), 1.2, -14, 2, { ty: 0.48 })],
    [s22, 'fecho', 'K', 'coz', P(s22, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3 })],
    [s23, 'apostila', 'K', 'coz', P(s23, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3, empurra: 0.97 })],
  ];
  const cam = roteiroCamera(planos.map((p) => p[4]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  // ---------------------------------------------------------------- ajudantes da Cozinheira
  function franze() { const c = chef.cab; chef.expressao('meh'); c.sobE.rotation.z = 0.22; c.sobD.rotation.z = -0.22; c.sobE.position.y = 0.19; c.sobD.position.y = 0.19; c.olhoE.scale.y = c.olhoD.scale.y = 0.8; }
  function colocar(p, rot) { chef.g.position.set(...p); chef.g.rotation.set(0, rot, 0); chef.andar(0, 0); chef.cab.g.rotation.set(0, 0, 0); chef.g.updateMatrixWorld(true); }
  /** Segura um pote (filho do corpo) com as duas mãos, base em `loc` (coordenadas do corpo). */
  function segura(pote, loc) {
    pote.g.visible = true; pote.g.position.set(...loc); pote.g.rotation.set(0, 0, 0);
    const y = loc[1] + pote.A * 0.55;
    chef.maos({ a: { local: [loc[0] - pote.L / 2 - 0.026, y, loc[2]] }, b: { local: [loc[0] + pote.L / 2 + 0.026, y, loc[2]] } });
  }
  const POTE_LOC = [0, 1.1, 0.27];

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, nome, cena, bg] = planos[i];
    scene.background = BG[bg];
    const centro = { K, B, M1, M3, M5 }[cena];
    focarSombra([centro[0], 0.8, centro[2] - 1]);
    const u = t - cut;

    // texto fixo no topo (sempre) e placas
    tela.pin(topo, 0.5, 0.072, 0.9, topo.userData.larg, 0.4);
    tela.janela(plUSDA, t, T.fora, T.pote - 0.1, 0.5, 0.17, 0.34, plUSDA.userData.larg, 0.4);
    tela.janela(pl20, t, T.vinte - 0.15, T.pote - 0.1, 0.5, 0.235, 0.3, pl20.userData.larg, 0.4);
    tela.janela(pl2h, t, T.sobra + 0.6, s17 - 0.05, 0.5, 0.2, 0.7, pl2h.userData.larg, 0.4);
    tela.janela(pl3d, t, T.tres - 0.1, s18 - 0.05, 0.5, 0.2, 0.66, pl3d.userData.larg, 0.4);
    const kn = tela.janela(nariz, t, s11 + 0.1, s12 - 0.05, 0.5, 0.3, 0.62, nariz.userData.larg, 0.4);
    if (kn > 0) nariz.userData.set(S(t, s11 + 0.3, s11 + 0.8), S(t, s11 + 1.2, s11 + 1.7));
    // bloco do aprendizado: entra inteiro (escala) e fica até a capa
    const kb = t < s22 ? 0 : t < s23 + 0.2 ? Math.min(1, pop(t, s22, 0.35)) : 1 - S(t, s23 + 0.2, s23 + 0.45);
    bloco.visible = kb > 0.002;
    if (bloco.visible) tela.pin(bloco, 0.56, 0.36, 0.82, bloco.userData.larg, 0.4, kb);
    const kc = t < s23 + 0.3 ? 0 : pop(t, s23 + 0.3, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.72, 0.42, 0.4, capa.userData.larg, 0.4, kc);

    // ---------------- cozinha: lixeira e pote da bancada
    lix.tampa.rotation.z = 1.3 * (nome === 'lixo' ? S(u, 0.0, 0.3) : 0);
    // etiqueta: presa nos dedos até colar na tampa
    const colaE = T.certo + 1.1;
    const tampaE = add3(poteE.g.position.toArray(), [0, poteE.A + 0.0095, 0.02]);

    // ---------------- bancada B
    const tres = nome === 'tres';
    poteBa.g.visible = poteBc.g.visible = tres;
    poteB.g.visible = true;
    etqVenc.visible = etqOk.visible = tres;
    etqVenc.position.set(...add3(poteB.g.position.toArray(), [0, poteB.A + 0.0095 - 0.0, 0.02])); etqVenc.rotation.set(-Math.PI / 2, 0, 0);
    etqOk.position.set(...add3(poteBc.g.position.toArray(), [0, poteBc.A + 0.0095, 0.02])); etqOk.rotation.set(-Math.PI / 2, 0, 0);
    poteB.abre(tres ? 0 : 1); poteBc.abre(0); poteBa.abre(1);
    poteBa.estado(1, t); poteB.estado(0, t); poteBc.estado(0, t);
    const ic = (obj, base, t0) => { const k = tres ? pop(t, t0, 0.3) : 0; obj.visible = k > 0.01; obj.position.set(...add3(base, [0, 0.3, 0.05])); obj.scale.setScalar(Math.max(0.001, k)); obj.quaternion.copy(tela.q); };
    ic(X1, poteBa.g.position.toArray(), s18 + 0.3);
    ic(X2, poteB.g.position.toArray(), s18 + 0.9);
    ic(OK1, poteBc.g.position.toArray(), s18 + 1.5);
    termo.userData.acende(S(t, T.fora + 0.4, T.fora + 1.0));
    rel.hora(nome === 'banc' ? 3 + 2 * S(u, 0, 2.5) : 3);
    cheiroBom.set(add3(poteB.g.position.toArray(), [0, 0.08, 0]), nome === 'cheirosa' ? 1 : 0, t, { alt: 0.32, abertura: 0.05, vel: 0.45, tam: 0.03 });

    // ---------------- macros
    const m1 = cena === 'M1';
    verdes.set(t, add3(M1, [-0.8, 0.1, 0]), 0.55, 0.12, m1 ? 1 : 0);
    verm.nuvem(t, add3(M1, [0.8, 0.1, 0]), 0.55, 0.1, m1 ? (nome === 'm1' ? 1 : nome === 'm1r' ? 1 + 0.15 * S(u, 0.2, 1.2) : 1) : 0);
    plEstraga.visible = plDoenca.visible = m1;
    // M3: uma vira 2, 4, 8 enquanto o relógio dá as voltas
    const m3 = cena === 'M3';
    const passo = 0.75, prog = m3 ? clamp((u - 0.4) / passo, 0, 3) : 0;
    const posM3 = (s, k) => { const n = 2 ** s; if (n === 1) return [0, 0]; const a = (k / n) * Math.PI * 2 + 0.3 * s; const r = 0.35 + 0.22 * s; return [Math.cos(a) * r, Math.sin(a) * r * 0.75]; };
    vermDiv.set(t, (k) => {
      if (!m3) return null;
      const s = Math.min(2, Math.floor(prog)), f = prog >= 3 ? 1 : prog - s;
      const n = 2 ** s;
      let de, para;
      if (prog >= 3) { if (k >= 8) return null; para = de = posM3(3, k); }
      else if (k < n) { de = posM3(s, k); para = posM3(s + 1, k); }
      else if (k < 2 * n) { de = posM3(s, k - n); para = posM3(s + 1, k); }
      else return null;
      const e = S(f, 0.25, 0.85);
      return [M3[0] + lerp(de[0], para[0], e), M3[1] + 0.25 + lerp(de[1], para[1], e), M3[2] + 0.3, 0.2 * (1 - 0.15 * Math.sin(Math.PI * e))];
    });
    relM3.hora(m3 ? (Math.min(3, prog) * 20) / 60 + 0.0 : 0);
    // M5: bactérias passam pela língua sem acender nada
    const m5 = cena === 'M5';
    vermLing.set(t, (k) => (m5 ? [M5[0] - 1.6 + ((u * 0.9 + k * 0.45) % 3.2), M5[1] - 0.45 + 0.05 * Math.sin(t * 3 + k), M5[2] + (k % 3 - 1) * 0.35, 0.12] : null));
    if (m5) tela.pin(icGosto, 0.5, 0.24, 0.5, 1.1, 0.4); icGosto.visible = m5;
    cheiroVerde.set(add3(M1, [-0.8, 0.35, 0]), nome === 'm1v' ? 1 : 0, t, { alt: 1.6, abertura: 0.6, vel: 0.35, tam: 0.22 });

    // ---------------- Cozinheira
    chef.g.visible = cena === 'K';
    for (const p of [poteA, poteR, poteG]) p.g.visible = false;
    col.visible = false;
    chef.expressao('feliz');
    chef.cab.bocaReta.rotation.z = -0.08;
    const PA = POTE_LOC;
    let fumaca = null;
    if (chef.g.visible) {
      switch (nome) {
        case 'abre': case 'fareja': {
          colocar(GEL, 0);
          chef.expressao('meh');
          chef.cab.olhoE.scale.y = chef.cab.olhoD.scale.y = 0.15;           // olhos quase fechados (avaliando)
          franze();
          chef.cab.olhoE.scale.y = chef.cab.olhoD.scale.y = 0.2;
          chef.cab.g.rotation.x = 0.42 + 0.03 * Math.sin(t * 7);
          segura(poteA, [PA[0], PA[1] + 0.02 * Math.sin(t * 7), PA[2]]);
          poteA.abre(1); poteA.estado(0, t);
          fumaca = [poteA, '#fff6d8'];
          break;
        }
        case 'encara': {
          colocar(GEL, 0);
          chef.expressao('meh');
          chef.cab.sobD.position.y = 0.25; chef.cab.sobD.rotation.z = 0.1;  // sobrancelha levantada
          segura(poteA, PA); poteA.abre(1); poteA.estado(0, t);
          break;
        }
        case 'dentro': {
          colocar(GEL, 0);
          chef.cab.g.rotation.x = 0.35;
          franze();
          segura(poteA, PA); poteA.abre(1); poteA.estado(0, t);
          break;
        }
        case 'eca': {
          colocar(GEL, 0);
          const k = S(u, 0.25, 0.7);
          franze(); chef.expressao('meh'); franze(); chef.cab.olhoE.scale.y = chef.cab.olhoD.scale.y = lerp(0.8, 0.3, k); chef.cab.bocaReta.rotation.z = -0.08 - 0.25 * k;
          chef.cab.g.rotation.set(-0.3 * k, 0.25 * k, 0);
          segura(poteR, [PA[0], PA[1] - 0.05 * k, PA[2] + 0.08 * k]);
          poteR.abre(1); poteR.estado(1, t);
          fumaca = [poteR, 'verde'];
          break;
        }
        case 'lixo': {
          colocar(LIX, Math.PI / 2);
          chef.expressao('meh');
          chef.cab.g.rotation.x = 0.35;
          const solta = 0.75, cai = clamp((u - solta) / 0.32);
          const loc = [0, 0.66 - 0.6 * cai * cai, 0.43];
          if (cai < 1) { poteR.g.visible = true; poteR.g.position.set(...loc); poteR.g.rotation.set(0.4 * cai, 0, 0); poteR.abre(0); poteR.estado(1, t); }
          if (u < solta) segura(poteR, [0, 0.66, 0.43]);
          else chef.maos({ a: { local: [-0.16, 0.7 + 0.05 * (1 - S(u, solta, solta + 0.5)), 0.38 - 0.15 * S(u, solta, solta + 0.6)] }, b: { local: [0.16, 0.7, 0.38 - 0.15 * S(u, solta, solta + 0.6)] } });
          break;
        }
        case 'testa': {
          colocar(GEL, 0);
          franze();
          chef.cab.g.rotation.set(0.05, -0.1 * S(u, 0, 0.5), 0);
          segura(poteA, PA); poteA.abre(1); poteA.estado(0, t);
          break;
        }
        case 'nariz': {
          colocar(GEL, 0);
          chef.expressao('meh'); chef.cab.olhoE.scale.y = chef.cab.olhoD.scale.y = 0.2;
          chef.cab.g.rotation.x = 0.42;
          segura(poteA, PA); poteA.abre(1); poteA.estado(0, t);
          fumaca = [poteA, 'verde-nariz'];
          break;
        }
        case 'etiqueta': {
          colocar(BANC, Math.PI);
          chef.cab.g.rotation.x = 0.45;
          const k = S(u, 0.1, 1.0);
          const alvo = add3(tampaE, [0.0, 0.03 + 0.18 * (1 - k), 0.12 * (1 - k)]);
          const comMao = t < colaE;
          chef.maos({ b: { mundo: comMao ? add3(alvo, [0.03, 0.02, 0]) : add3(tampaE, [0.06, 0.12 * S(t, colaE, colaE + 0.5), 0.12 * S(t, colaE, colaE + 0.5)]) } });
          etqE.visible = true;
          if (comMao) { const m = chef.mao(1); etqE.position.set(m.x - 0.03, m.y - 0.035, m.z); etqE.rotation.set(-Math.PI / 2, 0, 0); }
          else { etqE.position.set(...tampaE); etqE.rotation.set(-Math.PI / 2, 0, 0); }
          break;
        }
        case 'guarda': {
          colocar(GELD, Math.PI);
          chef.cab.g.rotation.x = 0.1;
          const k = S(u, 0.3, 1.5);
          segura(poteG, [0, 1.05 - 0.0 * k, 0.3 + 0.3 * k]);
          poteG.abre(0); poteG.estado(0, t);
          break;
        }
        case 'colher': case 'nega': {
          colocar(GEL, 0);
          const sobe = nome === 'colher' ? S(u, 0.1, 1.0) : 1 - S(u, 0.0, 0.6);
          chef.expressao(nome === 'nega' ? 'meh' : 'meh');
          if (nome === 'nega') { chef.cab.g.rotation.y = 0.32 * Math.sin(u * 11) * (1 - S(u, 1.6, 2.4)); franze(); }
          const boca = [0.02, lerp(0.98, 1.14, sobe), lerp(0.4, 0.38, sobe)];
          const mao = [0.11, lerp(0.82, 0.99, sobe), lerp(0.36, 0.37, sobe)];
          chef.maos({ b: { local: mao } });
          col.visible = true;
          chef.corpo.updateMatrixWorld(true);
          const Bw = chef.corpo.localToWorld(new THREE.Vector3(...boca)), Mw = chef.mao(1);
          const dir = Mw.clone().sub(Bw).normalize();
          col.quaternion.setFromUnitVectors(UP, dir);
          col.position.copy(Mw).addScaledVector(dir, -0.4 * 0.5);
          break;
        }
        case 'fecho': {
          colocar(FECHO, 0.25);
          chef.maos({ b: { local: [0.5, 1.22, 0.22] } });
          break;
        }
        case 'apostila': {
          colocar(FECHO, 0.25);
          const ac = u < 1.6;
          chef.maos({ a: ac ? { local: [-0.36 + 0.07 * Math.sin(u * 10), 1.42, 0.16] } : null, b: { local: [0.52, 1.18, 0.22] } });
          break;
        }
        default: colocar(GEL, 0);
      }
    }
    etqE.visible = nome === 'etiqueta' || (cena === 'K' && t > colaE && t < s16);
    if (nome !== 'etiqueta' && etqE.visible) { etqE.position.set(...tampaE); etqE.rotation.set(-Math.PI / 2, 0, 0); }
    poteE.g.visible = !(nome === 'guarda');
    poteE.abre(0); poteE.estado(0, t);
    // cheiros saindo do pote
    if (fumaca) {
      const top = fumaca[0].topo();
      if (fumaca[1] === 'verde') { cheiroVerde.set(top, 1, t, { alt: 0.32, abertura: 0.05, vel: 0.5, tam: 0.03, deriva: [0, 0.12] }); cheiroNeutro.set(top, 0, t); }
      else if (fumaca[1] === 'verde-nariz') {
        cheiroVerde.set(top, 1, t, { alt: 0.13, abertura: 0.03, vel: 0.7, tam: 0.025, deriva: [0, -0.12] });
        cheiroNeutro.set(top, 0, t);
      } else { cheiroNeutro.set(top, 1, t, { alt: 0.16, abertura: 0.03, vel: 0.5, tam: 0.02, deriva: [0, -0.1] }); if (!m1) cheiroVerde.set(top, 0, t); }
    } else { cheiroNeutro.set([0, 0, 0], 0, t); if (nome !== 'm1v') cheiroVerde.set([0, 0, 0], 0, t); }
  }

  return { camera: cam, atualizar, rotulos: [] };
}
