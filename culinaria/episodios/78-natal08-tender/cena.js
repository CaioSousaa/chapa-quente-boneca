// Culinária, Ep. 78 (Natal 8/20): pernil defumado (o "tender" de mercado) com calda de abacaxi. Vídeo 100% 3D com a Cozinheira de sempre e o Tio.
// Cena 0 (fala do Tio, já no audio.mp3): o Tio (boneco genérico de camisa de Natal) tira do forno aberto, no meio da
// fumaça, um tender PRETO de calda queimada e rachada, na luva térmica, e mostra orgulhoso ("Três horas de forno!").
// A Cozinheira (de gorro) abana a fumaça, olha o tender e o Tio, que esconde a luva atrás das costas; close do tender
// virando carvão (casca esfarelando). Série: plano médio, fala natural (mão acompanhando de leve) e piscadinha no nome do prato, placa 8/20.
// Receita: embalagem com selos COZIDO e DEFUMADO; forno que só esquenta e dá brilho (seta + brilhos); balança 1 kg;
// forno a 180 °C; losangos rasos e um cravo em cada cruzamento; abacaxi batido sem água e coado; panela com mascavo,
// mel e mostarda engrossando (8 a 10 min); saleiro na gaveta (sem sal); manteiga, metade da calda, papel-alumínio,
// forno 30 min; tira o papel e só agora o resto da calda (flash do queimado com X); 15 a 20 min regando até
// espelhar; descansa 5 min e fatia (fatias rosadas tombam). Fecho de gorro com PERNIL COM ABACAXI, o Tio de joinha
// ao fundo, pisca-pisca e FALTAM 12. Regras: legenda a 80%; closes só com os braços finos; objetos presos à mão.
import { THREE, mat, malha, grupo, seta } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, colher as colherPau, concha } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { Copo } from './pecas54.js';
import { ilha, tabua } from './pecas55.js';
import {
  Assadeira, FornoBancada, PiscaPisca, gorro, polegar, Lencol, matAluminio, placaSerie, placaFaltam, travessaOval,
  relogioPlaca, placaTexto,
} from './pecas73.js';
import {
  Tender, TD, CRAVOS, CORTES, FatiaTender, PontaTender, Embalagem, seloIcone, Liquidificador78, JarraMedida, Peneira,
  Panela78, potinho, poteMel, saleiro, Gaveteiro, BalancaCozinha, rodelaAbacaxi, cereja, Tio, Fogo,
} from './pecas78.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xffecd2, chao: 0xb08a60, sol: 2.15, corSol: 0xffe4c0, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['carvão', 'criatura', 'defumado', 'losangos', 'cravo', 'coado', 'engrossar', 'salgado', 'queima', 'brilhar', 'doze'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const C1 = new THREE.Color(), C2 = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

// estados do tender
const NC = CRAVOS.length;
const E = {
  cru: {},
  riscado: { riscos: 1 },
  cravado: { riscos: 1, cravos: NC },
  manteiga: { riscos: 1, cravos: NC, manteiga: 1 },
  meia: { riscos: 1, cravos: NC, manteiga: 1, calda: 0.55 },
  coberto: { riscos: 1, cravos: NC, manteiga: 1, calda: 0.7 },
  glace: { riscos: 1, cravos: NC, manteiga: 1, calda: 1, dourado: 0.35, brilho: 0.35 },
  pronto: { riscos: 1, cravos: NC, manteiga: 1, calda: 1, dourado: 1, brilho: 1 },
  queimado: { riscos: 1, cravos: NC, calda: 1, queimado: 1 },
};
const mixE = (a, b, k) => {
  const r = {};
  for (const c of ['riscos', 'cravos', 'manteiga', 'calda', 'dourado', 'brilho', 'queimado']) r[c] = lerp(a[c] ?? 0, b[c] ?? 0, k);
  return r;
};

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    fiz: q('Fiz'), pernil1: q('pernil'), tres1: q('Três'), forno1: q('forno'),
    tres2: q('Três', 2), esse: q('Esse pernil'), criatura: q('criatura'), isso: q('Isso'), carvao: q('carvão'), porra: q('porra'),
    trend: q('Trend'), e1: q('e hoje'), pernil3: q('pernil', 3),
    parece: q('Parece'), pernil4: q('pernil', 4), cozido2: q('cozido', 2), defumado: q('defumado'), forno2: q('forno', 2), esquenta: q('esquenta'), brilho: q('brilho'),
    pernil5: q('pernil', 5), quilo: q('quilo'), fornoA: q('forno a'), cento: q('cento'), graus: q('graus'),
    losangos: q('Losangos'), rasos: q('rasos'), cravo: q('cravo'), cruzamento: q('cruzamento'),
    calda1: q('Calda'), trezentos: q('trezentos'), abacaxi: q('abacaxi'), batido: q('batido'), sem: q('sem água'), coado: q('coado'),
    naPanela: q('Na panela'), oitenta2: q('oitenta', 2), mascavo: q('mascavo'), sessenta: q('sessenta'), mel: q('mel'), trinta1: q('trinta'), mostarda: q('mostarda'),
    oito: q('Oito'), engrossar: q('engrossar'),
    sal: q('Sal'), nao: q('não'), ele: q('ele já vem'), salgado: q('salgado'),
    tresCol: q('Três colheres'), manteiga: q('manteiga'), metade: q('metade'), papelAl: q('papel-alumínio'), trinta2: q('trinta', 2), forno4: q('forno', 4),
    tira: q('Tira'), papel: q('papel'), soAgora: q('só agora'), resto: q('resto'), antes: q('Antes'), queima: q('queima'),
    mais: q('Mais'), regando: q('regando'), cinco1: q('cinco'), brilhar: q('brilhar'),
    descansa: q('Descansa'), fatia: q('fatia'),
    parabens: q('Parabéns'), agora: q('Agora'), faltam: q('Faltam'),
  };
  const FIM = tempos.palavras[tempos.palavras.length - 1].fim + 0.6;
  const B = {
    b0b: T.tres1 - 0.3, b1: T.tres2 - 0.1, b2: T.isso - 0.06, b2b: T.porra - 0.08, b3: T.trend - 0.1, b4: T.parece - 0.1, b5: T.forno2 - 0.12,
    b6: T.pernil5 - 0.12, b7: T.fornoA - 0.06, b8: T.losangos - 0.12, b9: T.calda1 - 0.1, b10: T.naPanela - 0.1,
    b11: T.sal - 0.25, b12: T.tresCol - 0.12, b13: T.trinta2 - 0.1, b14: T.tira - 0.1, b15: T.antes - 0.1,
    b16: T.mais - 0.12, b17: T.descansa - 0.1, b18: T.parabens + 0.27, b19: T.faltam - 0.04,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [0.3, 0, 0.9];
  const il = ilha({ L: 2.2, boca: [-0.62, -0.12], botaoXZ: [-0.44, -0.32] }); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PANC = add3(ILHA, il.userData.boca);            // panelinha no cooktop da ilha
  const TAB = [0.7, TOPO, 0.82], TABT = TOPO + 0.016;
  const tab = tabua(0.5, 0.36); tab.position.set(...TAB); scene.add(tab);
  const FORNO = [1.12, TOPO, -0.64];
  const CH = [0.75, 0, 0.2], CHB = [0.72, 0, 0.36];
  const TIO_F = [1.7, 0, -0.05], TIO_K = [0.0, 0, 0.08], CHR = [2.45, 0, 0.4];
  const pisca = new PiscaPisca(scene, [
    [[-3.25, 2.05, -0.985], [-2.5, 2.05, -0.985], 0.06],
    [[-2.5, 2.2, -0.95], [-1.5, 2.2, -0.95], 0.07],
    [[-1.5, 2.05, -0.985], [-0.68, 2.05, -0.985], 0.06],
    [[-0.66, 2.09, -0.765], [0.66, 2.09, -0.765], 0.07],
    [[0.75, 1.745, -0.62], [2.33, 1.745, -0.62], 0.07],
  ], 14);
  const forno = new FornoBancada(); forno.g.position.set(...FORNO); scene.add(forno.g);
  const fornoW = (p) => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(V.set(...p)).toArray(); };

  // ---------------------------------------------------------------- personagens
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const toque = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  const gor = gorro(); gor.position.set(0, 0.3, 0); toque.add(gor);
  const copa = toque.children.filter((c, i) => i > 0 && c !== gor);
  const pol = polegar(); chef.bracos[1].mao.add(pol);
  const dedo = () => grupo([malha(new THREE.CapsuleGeometry(0.015, 0.05, 3, 6), mat('#d9a27a', { rugosidade: 0.85 }), [0, 0.06, 0])]);
  const indic = dedo(); chef.bracos[1].mao.add(indic);
  const indicE = dedo(); chef.bracos[0].mao.add(indicE);
  const tio = new Tio(); tio.g.scale.setScalar(1.3); scene.add(tio.g);
  const luva = tio.luva; scene.add(luva);
  const polT = polegar(); tio.bracos[0].mao.add(polT);

  // ---------------------------------------------------------------- objetos
  const A = new Tender(); scene.add(A.g);                // o tender da receita
  const Q = new Tender(); scene.add(Q.g);                // o do Tio (queimado)
  const emb = new Embalagem(); scene.add(emb.g);
  const selos = [seloIcone('COZIDO', '#2fbf4f', 'check'), seloIcone('DEFUMADO', '#c0641c', 'fumaca')]; selos.forEach((s) => scene.add(s));
  const ponta = new PontaTender(CORTES[1], A.mCasca, A.mFace); scene.add(ponta.g);
  const fat = [CORTES[2], CORTES[3], CORTES[3] - 0.026, CORTES[3] - 0.052].map((xa) => { const f = new FatiaTender(xa, 0.024); scene.add(f.g); return f; });
  const ass = new Assadeira(0.34, 0.27, 0.055); scene.add(ass.g);
  const liq = new Liquidificador78(); scene.add(liq.g);
  const jar = new JarraMedida(); scene.add(jar.g);
  const pen = new Peneira(); pen.g.scale.setScalar(0.9); scene.add(pen.g);
  const pan = new Panela78(); scene.add(pan.g);
  const fogoP = new Fogo(scene, 16);
  const potAcu = potinho(0.05, '#ffffff', '#8a5526', true); scene.add(potAcu);
  const potMant = potinho(0.045, '#ffffff', '#f3d36a', false); scene.add(potMant);
  const potCravo = potinho(0.035, '#ffffff', '#3b2416', true); scene.add(potCravo);
  const potAbx = potinho(0.065, '#ffffff', '#ffd23a', true); scene.add(potAbx);
  for (let i = 0; i < 7; i++) potAbx.add(malha(new THREE.BoxGeometry(0.022, 0.02, 0.022), mat(i % 2 ? '#ffd23a' : '#ffe27a', { rugosidade: 0.45 }), [Math.cos(i * 0.9) * 0.025 * (i ? 1 : 0), 0.05 + 0.006 * (i % 3), Math.sin(i * 0.9) * 0.025 * (i ? 1 : 0)], [i, i * 0.6, 0.3]));
  const mel = poteMel(); scene.add(mel);
  const sal = saleiro(); scene.add(sal);
  const gav = new Gaveteiro(); scene.add(gav.g);
  const bal = new BalancaCozinha(); scene.add(bal.g);
  const copoA = new Copo(0.036, 0.1, 0.75); scene.add(copoA.g);
  const faca = AC.faca(); faca.scale.setScalar(1.3); scene.add(faca);
  const FACA_PEGA = [0, 0.1, 0], FACA_PONTA = [0, -0.05 * 1.3, 0];
  const pinc = AC.pincel(); pinc.scale.setScalar(1.3); scene.add(pinc);
  const cerdas = malha(new THREE.BoxGeometry(0.032, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: '#f3d36a', roughness: 0.2 }), [0, 0.004, 0]); pinc.add(cerdas);
  const col = AC.colherSopa(); col.scale.setScalar(1.3); scene.add(col);
  const bolMost = malha(new THREE.SphereGeometry(0.014, 16, 10), new THREE.MeshStandardMaterial({ color: '#e8c22a', roughness: 0.35 }), [0, 0, 0], undefined, [1.1, 0.6, 1.1]); scene.add(bolMost);
  const colP = colherPau(); colP.scale.setScalar(0.55); scene.add(colP);
  const con = concha(); con.g.scale.setScalar(0.8); scene.add(con.g); con.mConteudo.color.set('#c8701a');
  const CON_PEGA = [0.02, 0.33, 0];
  const cravoMao = grupo([malha(new THREE.SphereGeometry(0.0052, 8, 6), mat('#3b2416', { rugosidade: 0.7 })), malha(new THREE.CylinderGeometry(0.002, 0.0015, 0.016, 5), mat('#3b2416'), [0, -0.009, 0])]); scene.add(cravoMao);
  const foil = new Lencol(scene, 0.44, 0.38, matAluminio(), 24, 0.003);
  const trav = travessaOval(); scene.add(trav);
  const rodelas = [0, 1, 2, 3].map(() => { const r = rodelaAbacaxi(0.038); scene.add(r); return r; });
  const cerejas = [0, 1, 2, 3].map(() => { const c = cereja(); scene.add(c); return c; });
  const fumaca = new Nuvem(scene, 30, '#4d4642', { opacidade: 0.5, ordem: 9 });
  const fumForno = new Nuvem(scene, 34, '#5a5450', { opacidade: 0.48, ordem: 9 });
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.45, ordem: 9 });
  const migalhas = new Queda(scene, new THREE.IcosahedronGeometry(1, 0), mat('#4a3a30', { rugosidade: 0.9 }), 22, { jit: 0.05 });
  const pedQ = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffd23a', { rugosidade: 0.45 }), 14, { jit: 0.025 });
  const acuQ = new Queda(scene, new THREE.IcosahedronGeometry(1, 0), mat('#a86f38', { rugosidade: 0.9 }), 50, { jit: 0.025 });
  const fioSuco = new Fio(scene, '#ffcf3a', { opacidade: 0.92 });
  const fioPure = new Fio(scene, '#f6c42a', { opacidade: 0.95 });
  const fioCoado = new Fio(scene, '#ffd84a', { opacidade: 0.85 });
  const fioMel = new Fio(scene, '#d99a1a', { opacidade: 0.95 });
  const fioCalda = new Fio(scene, '#d27a16', { opacidade: 0.95 });
  const fioRega = new Fio(scene, '#c8701a', { opacidade: 0.95 });
  const fios = [fioSuco, fioPure, fioCoado, fioMel, fioCalda, fioRega];
  const faisc = new Faiscas(scene, 26);
  const conf = new Confete(scene, 140);
  const setaV = seta({ cor: '#ff2a1a', tam: 0.13 });
  setaV.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff1e12', toneMapped: false, depthTest: false }); o.renderOrder = 11; o.castShadow = false; } }); scene.add(setaV);
  const X1 = xis(0.12); scene.add(X1);
  X1.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false, depthTest: false }); o.renderOrder = 11; o.castShadow = false; } });

  // placas presas à tela
  const plSerie = placaSerie(8, false), plCanto = placaSerie(8, true);
  const pl = (linhas, o = {}) => placaLinhas(linhas, { larg: o.larg ?? 0.62, lh: o.lh ?? 0.1, fonte: o.fonte ?? 0.62, faixa: o.faixa });
  const plCoz = pl(['JÁ VEM COZIDO', 'E DEFUMADO']);
  const plForno = pl(['O FORNO SÓ ESQUENTA', 'E DÁ BRILHO']);
  const pl1kg = pl(['PERNIL DE 1 KG', 'FORNO A 180 °C']);
  const plLos = pl(['LOSANGOS RASOS', 'CRAVO NOS CRUZAMENTOS']);
  const plAbx = pl(['300 g DE ABACAXI', 'BATIDO SEM ÁGUA E COADO']);
  const plCalda = pl(['80 g MASCAVO · 60 g MEL', '30 g DE MOSTARDA']);
  const plEng = pl(['ATÉ ENGROSSAR']);
  const plSal = pl(['SEM SAL', 'JÁ VEM SALGADO']);
  const plMant = pl(['3 COL. DE MANTEIGA', '+ METADE DA CALDA']);
  const plPapel = pl(['PAPEL-ALUMÍNIO', '30 MIN COBERTO']);
  const plResto = pl(['RESTO DA CALDA', 'SÓ NO FIM']);
  const plRega = pl(['+15 A 20 MIN', 'REGANDO A CADA 5']);
  const plDesc = pl(['DESCANSA 5 MIN']);
  const relog = relogioPlaca();
  const plNome = placaTexto(['PERNIL COM', 'ABACAXI'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaFaltam('FALTAM 12');
  const placas = [plSerie, plCanto, plCoz, plForno, pl1kg, plLos, plAbx, plCalda, plEng, plSal, plMant, plPapel, plResto, plRega, plDesc, relog, plNome, plFaltam];
  for (const p of placas) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1.5), el + (o.sobe ?? 0.5), fov, o.ateTy ?? ty, o.ateTx ?? tx) };
  };
  const MEIO = (t, o = {}) => P(t, [CH[0] + (o.dx ?? 0), o.y ?? 1.66, 0.3], o.d ?? 2.85, o.az ?? 0, o.el ?? 4, { ty: 0.5, ...o });
  const RACK = (k) => fornoW([-0.09, 0.1175, 0.24 * k]);
  const PANH = add3(RACK(1), [0.07, 0, 0]);   // a assadeira do Tio na grade puxada
  // ponto do tender na luva, na altura do peito (pose fixa do Tio virado pra ela)
  tio.g.position.set(...TIO_F); tio.g.rotation.y = 0.75; tio.corpo.rotation.set(0, 0, 0); tio.g.updateMatrixWorld(true);
  const TPEITO = tio.corpo.localToWorld(new THREE.Vector3(-0.2, 0.98 + 0.05, 0.46)).toArray();
  const planos = [
    P(0, [1.13, 1.17, -0.33], 1.0, -16, 16, { empurra: 0.88, gira: 4, ty: 0.5 }),               // gancho: close do tender preto saindo do forno
    P(B.b0b, [1.55, 1.58, -0.02], 2.1, -25, 6, { empurra: 0.94, gira: 2, ty: 0.5, voo: 0.7 }),   // o Tio mostra, orgulhoso
    P(B.b1, [2.08, 1.42, 0.18], 3.9, -10, 6, { ty: 0.48, empurra: 0.97 }),                   // dois: ela abana e olha
    P(B.b2, TPEITO, 0.66, -22, 12, { empurra: 0.86, gira: 5 }),                                // close: carvão (casca esfarelando)
    P(B.b2b, [2.08, 1.42, 0.18], 3.75, -8, 6, { ty: 0.48, empurra: 0.98 }),                  // dois: ele esconde a luva
    MEIO(B.b3, { az: 0, d: 2.85, y: 1.68 }),                                                  // série
    P(B.b4, add3(TAB, [0, 0.075, 0.02]), 0.72, 0, 28, { empurra: 0.9 }),                       // embalagem e selos
    P(B.b5, add3(FORNO, [-0.09, 0.24, 0.18]), 0.72, -8, 14, { empurra: 0.9 }),               // forno: esquenta e brilho
    P(B.b6, add3(TAB, [0, 0.09, 0]), 0.82, 0, 42),                                             // balança 1 kg
    P(B.b7, add3(FORNO, [0.24, 0.27, 0.3]), 0.8, 14, 10, { ty: 0.56 }),                                     // botão 180
    P(B.b8, add3(TAB, [0, 0.08, 0.02]), 0.74, 0, 46, { empurra: 0.94, ty: 0.56 }),                      // losangos e cravos
    P(B.b9, [0.5, TOPO + 0.17, 1.0], 1.45, 0, 26, { ty: 0.5 }),                                            // liquidificador e peneira
    P(B.b10, add3(PANC, [0, 0.05, 0]), 0.95, 0, 56),                                            // panela da calda
    MEIO(B.b11, { az: 0, d: 3.45, y: 1.5, el: 12, ty: 0.47 }),                                                 // saleiro na gaveta
    P(B.b12, add3(TAB, [0, 0.09, 0]), 0.85, 0, 55),                                            // manteiga, metade da calda, papel
    P(B.b13, add3(FORNO, [-0.09, 0.19, 0.34]), 1.25, -18, 16),                                // forno: entra (30 min)
    P(B.b14, add3(FORNO, [0.04, 0.16, 0.42]), 1.2, -12, 30),                                  // tira o papel, resto da calda
    P(B.b15, [1.55, 1.58, -0.02], 2.1 * 0.94, -23, 6.5, { empurra: 0.97, ty: 0.45 }),            // flash: o tender do Tio, com X
    P(B.b16, add3(FORNO, [-0.06, 0.2, 0.14]), 0.78, -6, 16, { empurra: 0.8, ateSuj: add3(FORNO, [-0.04, 0.18, 0.36]) }),   // regando até brilhar
    P(B.b17, add3(TAB, [-0.01, 0.07, 0.02]), 0.98, 8, 42),                                    // descansa e fatia
    MEIO(B.b18, { az: 3, d: 4.35, y: 1.72, dx: -0.33 }),                                        // fecho
    MEIO(B.b19, { az: -2, d: 4.35, y: 1.72, dx: -0.28, voo: 0.7 }),
  ];
  const cam = roteiroCamera(planos);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0, fase = 0, amp = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(fase, amp); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (quem, i, obj, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.08) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const poeT = (td, pos, rotY, e) => { td.g.visible = true; td.g.position.set(...pos); td.g.rotation.set(0, rotY, 0); td.g.updateMatrixWorld(true); td.aplicar(e); };
  const fornoBase = () => { forno.porta_(0); forno.gradeFora(0); forno.calor(0, 0); forno.visor(''); forno.gira(0, 0); forno.mVidro.opacity = 0.32; };
  const hAss = (pp, td) => (x, z) => {
    const dx = Math.abs(x - pp[0]) - ass.L / 2, dz = Math.abs(z - pp[2]) - ass.P / 2;
    const fora = Math.max(dx, dz);
    const borda = pp[1] + ass.A + 0.008;
    const base = fora < 0 ? borda : Math.max(pp[1], borda - 3 * fora);
    const h = td.altura(x, z);
    return Math.max(base, h > td.g.position.y + 0.0005 ? h : base);
  };
  /** luva: posição e orientação a partir do antebraço do Tio (palma pra cima); devolve o topo da palma. */
  const luvaEm = () => {
    const br = tio.bracos[0];
    tio.g.updateMatrixWorld(true);
    const m = br.mao.getWorldPosition(new THREE.Vector3());
    const c = br.cot.getWorldPosition(new THREE.Vector3());
    const d = m.clone().sub(c).normalize();
    let z = UP.clone().addScaledVector(d, -d.y);
    if (z.lengthSq() < 1e-4) z.set(0, 0, 1);
    z.normalize();
    const x = new THREE.Vector3().crossVectors(d, z).normalize();
    luva.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
    luva.position.copy(m).addScaledVector(d, -0.03);
    luva.visible = true;
    br.mao.visible = false;
    return m.clone().addScaledVector(d, 0.025).addScaledVector(z, 0.03).toArray();
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const todos = [A.g, Q.g, emb.g, ...selos, ponta.g, ...fat.map((f) => f.g), ass.g, liq.g, jar.g, pen.g, pan.g, potAcu, potMant, potCravo, potAbx, mel, sal, gav.g, bal.g, copoA.g,
    faca, pinc, col, bolMost, colP, con.g, cravoMao, foil.m, trav, ...rodelas, ...cerejas, setaV, X1, gor, indic, indicE, pol, polT, luva];
  const PY = 0.208;

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    chef.bracos.forEach((b) => (b.mao.visible = true)); tio.bracos.forEach((b) => (b.mao.visible = true));
    tab.visible = true;
    for (const f of fios) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    for (const f of [migalhas, pedQ, acuQ]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    fumaca.set([0, 0, 0], 0, t); fumForno.set([0, 0, 0], 0, t); vapor.set([0, 0, 0], 0, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    fornoBase();
    il.userData.setFogo(0, t);
    fogoP.set([0, 0, 0], 0.1, 0, t);
    ass.caldo(0); liq.pedacos(0, 0, t); liq.copo.position.set(0, 0.135, 0); liq.copo.rotation.set(0, 0, 0);
    jar.nivel(0); pen.polpaK(0); pan.conteudo(0); gav.abrir(0); bal.peso(0);
    copa.forEach((o) => (o.visible = true));
    chef.expressao('feliz'); chef.cab.sorriso.scale.setScalar(1);
    tio.expressao('feliz'); tio.cab.sorriso.scale.setScalar(1);
    pisca.set(t, 0, true);
    let cm = null, tm = null;
    const depois = [];

    /** O Tio no gancho (th = tempo do gancho): tira o tender do forno, mostra orgulhoso, vira pra ela e esconde. */
    const ganchoTio = (th) => {
      const base0 = add3(PANH, [0, 0.008, 0]);
      const vira = S(th, T.tres1 - 0.35, T.tres1 + 0.4);
      const viraEla = S(th, T.tres2 - 0.05, T.tres2 + 0.45);
      const rot = lerp(lerp(-0.9, -0.55, vira), 0.75, viraEla);
      const curva = 0.14 * (1 - S(th, T.fiz + 0.5, T.pernil1 + 0.72));
      posa(tio, TIO_F, rot, curva + 0.03 * vira);
      const sobe = S(th, T.fiz, T.fiz + 0.5), sai = S(th, T.pernil1 + 0.3, T.tres1 + 0.06);
      const kUp = S(th, T.tres1 - 0.1, T.tres1 + 0.55);
      const esconde = S(th, T.porra - 0.05, T.porra + 0.32);
      const p1 = add3(base0, [0.03, 0.13, 0.02]);
      const p2 = local(tio.corpo, [-0.2, 0.95, 0.42]);
      const p3 = mix3(local(tio.corpo, [-0.11, 1.15, 0.42]), local(tio.corpo, [-0.2, 0.98, 0.46]), viraEla);
      const p4 = local(tio.corpo, [-0.12, 0.8, -0.44]);
      const bob = 0.012 * Math.sin(th * 6) * kUp * (1 - esconde);
      const alvo = add3(mix3(mix3(mix3(mix3(base0, p1, sobe), p2, sai), p3, kUp), p4, esconde), [0, bob, 0]);
      const rostoC = local(chef.cab.g, [0, 0, 0.3]);
      tm = {
        pos: TIO_F, rot, incl: curva + 0.03 * vira + 0.04 * esconde,
        ma: { mundo: add3(alvo, [0, -0.034, 0]) }, mb: { local: mix3([0.3, 0.62, 0.06], [0.12, 0.8, -0.36], esconde) },
        olhar: th < T.tres1 - 0.44 ? alvo : viraEla > 0.5 ? rostoC : c.pos, luva: true,
      };
      if (th > T.criatura - 0.05) tio.expressao(th > T.porra - 0.1 ? 'susto' : 'meh'); else tio.cab.sorriso.scale.setScalar(1.25);
      depois.push(() => {
        const pal = luvaEm();
        poeT(Q, mix3(base0, pal, sobe), 0.3, E.queimado);
        fumaca.set(add3(Q.g.position.toArray(), [0, 0.1, 0]), lerp(1, 0.8, esconde), t, { alt: lerp(0.42, 0.2, viraEla), abertura: 0.04, vel: 0.5, tam: lerp(0.032, 0.026, viraEla), deriva: [lerp(-0.14, 0.06, viraEla), lerp(-0.06, -0.2, viraEla)] });
      });
    };
    const fornoGancho = (k) => {
      forno.porta_(1); forno.gradeFora(1); forno.calor(lerp(0.6, 0.2, k), t); forno.visor('220°');
      ass.g.visible = true; ass.g.position.set(...PANH); ass.caldo(0.3, '#1c0f08', 0.95);
      fumForno.set(fornoW([-0.09, 0.24, 0.24]), lerp(1, 0.4, k), t, { alt: 0.8, abertura: 0.12, vel: 0.45, tam: 0.075, deriva: [0.1, 0.3] });
    };

    if (t < B.b3) {
      // ============ GANCHO (fala do Tio + reação): forno aberto soltando fumaça, o tender preto na luva
      fornoGancho(S(t, T.pernil1 + 0.12, B.b3));
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      // Cozinheira (de gorro) à direita do Tio: abana a fumaça, olha o tender, olha o Tio
      posa(chef, CHR, -0.9);
      const quadril = (sx) => [sx * 0.27, 0.64, 0.08];
      const rep = (sx) => [sx * 0.3, 0.55, 0.08];
      if (t < B.b2) {
        const abana = S(t, T.tres2 - 0.2, T.tres2 + 0.12) * (1 - S(t, T.esse + 0.05, T.esse + 0.4));
        const maos = S(t, T.esse + 0.3, T.esse + 0.7);
        const fan = [0.3 + 0.05 * Math.sin(t * 17), 1.2 + 0.025 * Math.sin(t * 17 + 1.2), 0.22 + 0.06 * Math.sin(t * 17)];
        cm = {
          pos: CHR, rot: -0.9, incl: 0.03 * maos,
          ma: { local: mix3(rep(-1), quadril(-1), maos) },
          mb: { local: mix3(mix3(rep(1), fan, abana), quadril(1), maos) },
          olhar: null,
        };
        chef.expressao(t < T.esse - 0.1 ? 'susto' : 'meh');
      } else {
        cm = { pos: CHR, rot: -0.9, ma: { local: quadril(-1) }, mb: { local: quadril(1) }, olhar: null };
        chef.expressao('meh');
      }
      ganchoTio(t);
      const alvoQ = () => add3(Q.g.position.toArray(), [0, 0.06, 0]);
      const rostoT = local(tio.cab.g, [0, 0, 0.3]);
      cm.olhar = t < T.tres2 + 0.5 ? rostoT : t < T.criatura - 0.05 ? alvoQ() : rostoT;
      if (t > B.b2 && t < B.b2b) {
        // ============ close: o tender preto na luva, fumaça, a casca rachada esfarelando
        sombra(TPEITO);
        depois.push(() => migalhas.set(t, T.carvao - 0.15, B.b2b, (te) => Q.mundo(0.4 * Math.sin(te * 9), 0.6 + 0.2 * Math.cos(te * 7), 0.0), add3(Q.g.position.toArray(), [0.02, -1.2, 0.08]), 0.011));
      } else sombra([2.0, 0.95, 0.1]);
    } else if (t < B.b4) {
      // ============ SÉRIE (sem gesto das mãos, pedido do usuário em 08/12): plano médio, de frente, sorrindo e
      // falando natural; a mão direita acompanha a fala de leve na altura do peito, a esquerda quase parada na
      // cintura; tronco balança de leve; piscadinha de um olho só no nome do prato (~0,3 s, cabeça inclina ~10°)
      sombra([0.75, 0.95, 0.5]);
      forno.porta_(1); forno.gradeFora(1); forno.calor(0.2, t); forno.visor('220°');
      ass.g.visible = true; ass.g.position.set(...PANH); ass.caldo(0.3, '#1c0f08', 0.95);
      fumForno.set(fornoW([-0.09, 0.26, 0.26]), 0.35 * (1 - S(t, B.b3, B.b3 + 2.5)), t, { alt: 0.75, abertura: 0.1, vel: 0.42, tam: 0.06, deriva: [0.12, 0.25] });
      const fala = S(t, T.trend - 0.2, T.trend + 0.3) * (1 - S(t, T.pernil3 + 0.4, T.pernil3 + 0.85));
      const ph = (t - T.trend) * 4.0;
      const maoD = [0.19 + 0.045 * Math.sin(ph), 0.88 + 0.035 * Math.sin(ph * 1.7 + 0.6), 0.34 + 0.02 * Math.sin(ph * 0.8)];
      const maoE = [-0.28 + 0.012 * Math.sin(ph * 0.9 + 1), 0.62 + 0.015 * Math.sin(ph * 1.3), 0.13];
      const repouso = (sx) => [sx * 0.3, 0.55, 0.08];
      const piscaOlho = t > T.pernil3 - 0.02 && t < T.pernil3 + 0.28;
      const inclina = -0.17 * S(t, T.pernil3 - 0.08, T.pernil3 + 0.08) * (1 - S(t, T.pernil3 + 0.3, T.pernil3 + 0.55));
      const semPiscar = t > T.pernil3 - 0.35;   // sem piscada natural até o fim da frase (não parecer segunda piscadinha)
      cm = {
        pos: CH, rot: 0, ma: { local: mix3(repouso(-1), maoE, fala) }, mb: { local: mix3(repouso(1), maoD, fala) }, olhar: c.pos,
        roll: 0.018 * Math.sin((t - T.trend) * 2.6), cabRoll: 0.03 * Math.sin((t - T.trend) * 2.6 + 0.8) + inclina, semPiscar,
      };
      chef.expressao(piscaOlho ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.setScalar(1 + 0.06 * Math.abs(Math.sin(ph * 1.3)) * fala + 0.12 * S(t, T.pernil3 - 0.1, T.pernil3 + 0.1) * (1 - S(t, T.pernil3 + 0.4, T.pernil3 + 0.7)));
    } else if (t < B.b5) {
      // ============ embalagem: o dedo toca o rótulo; selos COZIDO e DEFUMADO
      sombra([0.7, 0.95, 0.82]);
      const PT = add3(TAB, [0, 0.016, 0]);
      poeT(A, PT, 0, E.cru);
      emb.g.visible = true; emb.g.position.set(...PT); emb.g.rotation.set(0, 0, 0);
      const tap = (t0) => Math.exp(-(((t - t0) / 0.12) ** 2));
      const ida = S(t, T.pernil4 - 0.3, T.pernil4 + 0.2) * (1 - S(t, B.b5 - 0.45, B.b5 - 0.1));
      const s0 = emb.selo(0), s1 = emb.selo(1);
      const alvoD = t < T.defumado - 0.25 ? s0 : mix3(s0, s1, S(t, T.defumado - 0.25, T.defumado - 0.02));
      const fora = add3(PT, [0.25, 0.3, -0.35]);
      const press = 0.03 * (1 - tap(T.cozido2 + 0.05) - tap(T.defumado + 0.05));
      const dedoAlvo = add3(alvoD, [0.012, 0.075 + press, -0.02]);
      cm = { pos: CH, rot: 0, mb: { mundo: mix3(fora, dedoAlvo, ida) }, olhar: PT, semCorpo: true, maoEsc: 0.6 };
      indic.visible = ida > 0.3;
      selos.forEach((s, i) => {
        const t0 = i ? T.defumado + 0.02 : T.cozido2 + 0.02;
        const k = t < t0 ? 0 : pop(t, t0, 0.45);
        s.visible = k > 0.01;
        if (s.visible) { s.position.set(...(i ? s1 : s0)); s.quaternion.copy(tela.q); s.scale.setScalar(0.07 * k); }
      });
    } else if (t < B.b6) {
      // ============ forno (vidro): o forno só esquenta e dá brilho
      sombra([1.05, 0.95, -0.6]);
      const kq = S(t, T.esquenta - 0.3, T.esquenta + 0.4);
      forno.calor(0.25 + 0.75 * kq, t); forno.visor(`${Math.round(lerp(120, 180, kq) / 5) * 5}°`); forno.gira(0, 0.6);
      forno.mVidro.opacity = 0.12;
      const pp = add3(RACK(0), [0.0, 0, 0]);
      ass.g.visible = true; ass.g.position.set(...pp); ass.caldo(0.25, '#c8701a', 0.92);
      const kb = S(t, T.brilho - 0.15, T.brilho + 0.4);
      poeT(A, add3(pp, [0, 0.006, 0]), 0.2, mixE(E.meia, E.pronto, kb));
      vapor.set(A.mundo(0, 0, 0.01), 0.5 * kq, t, { alt: 0.15, abertura: 0.05, vel: 0.35, tam: 0.012 });
      faisc.set((i) => A.mundo(0.7 * Math.sin(i * 2.1), 0.65 * Math.cos(i * 1.3), 0.01), kb, t, tela.q, 0.022);
      const ks = t < T.forno2 + 0.05 ? 0 : pop(t, T.forno2 + 0.05, 0.4);
      if (ks > 0.002) {
        const alvo = A.mundo(-0.3, 0.3, 0.015);
        const dir = tela.u.clone().multiplyScalar(0.8).add(tela.r.clone().multiplyScalar(-0.7)).normalize();
        setaV.visible = true; setaV.quaternion.setFromUnitVectors(UP, dir);
        setaV.position.set(...alvo).addScaledVector(dir, 0.015 + 0.006 * Math.sin(t * 9)); setaV.scale.setScalar(ks);
      }
    } else if (t < B.b7) {
      // ============ balança: o tender de 1 kg desce nas mãos dela
      sombra([0.7, 0.95, 0.82]);
      tab.visible = false;
      bal.g.visible = true; bal.g.position.set(...TAB); bal.g.rotation.set(0, 0, 0);
      const topo = local(bal.g, bal.centro);
      const tp = add3(topo, [0, 0, 0]);
      const vem = S(t, B.b6 + 0.05, T.quilo - 0.25), solta = S(t, T.quilo - 0.2, T.quilo + 0.15);
      const pos = mix3(add3(tp, [0, 0.22, -0.12]), tp, vem);
      poeT(A, pos, 0, E.cru);
      const kg = S(t, T.quilo - 0.25, T.quilo + 0.3);
      bal.peso(Math.min(1.0, kg * 1.0 + 0.02 * Math.sin(Math.PI * kg)));
      const lado = (sx) => A.local([sx * (TD.rx + 0.01), TD.h0 + 0.01, 0]);
      const foraA = add3(tp, [-0.32, 0.3, -0.3]), foraB = add3(tp, [0.32, 0.3, -0.3]);
      cm = { pos: CH, rot: 0, ma: { mundo: mix3(lado(-1), foraA, solta) }, mb: { mundo: mix3(lado(1), foraB, solta) }, olhar: tp, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b8) {
      // ============ forno a 180 °C: ela gira o botão; o visor sobe
      sombra([1.2, 0.95, -0.5]);
      const gk = S(t, T.fornoA + 0.05, T.cento + 0.15);
      forno.gira(0, gk);
      const kv = S(t, T.cento - 0.05, T.graus + 0.3);
      forno.visor(`${Math.round(lerp(25, 180, kv) / 5) * 5}°`);
      forno.calor(kv, t);
      const botao = fornoW([0.305, 0.2, 0.3]);
      const CHF = [1.66, 0, -0.18];
      const foraA = add3(FORNO, [0.75, 0.45, 0.5]);
      const ida = S(t, B.b7 + 0.02, T.fornoA + 0.05) * (1 - S(t, T.graus + 0.05, T.graus + 0.4));
      cm = { pos: CHF, rot: -Math.PI / 2, mb: { mundo: mix3(foraA, add3(botao, [0.01, 0.0, 0.03]), ida) }, olhar: botao, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b9) {
      // ============ losangos rasos (a faca risca; os riscos aparecem atrás) e um cravo em cada cruzamento
      sombra([0.7, 0.95, 0.82]);
      const PT = add3(TAB, [0, 0.016, 0]);
      const POTC = add3(TAB, [0.19, 0.016, -0.1]);
      potCravo.visible = true; potCravo.position.set(...POTC);
      const t0r = T.losangos - 0.05, t1r = T.rasos + 0.5;
      const pr = S(t, t0r, t1r);
      const t0c = T.cravo - 0.12, t1c = T.cruzamento + 0.72;
      const nC = clamp01((t - t0c) / (t1c - t0c)) * NC;
      poeT(A, PT, 0, { riscos: t < t0r ? 0 : 0.04 + 0.96 * pr, cravos: Math.floor(nC) + (nC % 1 > 0.55 ? 1 : 0) });
      if (t < t1r + 0.25) {
        const zig = Math.sin(pr * Math.PI * 2 * 5);
        const X = -0.95 + 1.9 * pr, Z = 0.78 * zig * Math.sqrt(Math.max(0, 1 - X * X));
        const tip = A.mundo(Math.max(-0.95, Math.min(0.95, X)), Z, -0.003);
        const entra = S(t, t0r - 0.25, t0r + 0.05) * (1 - S(t, t1r, t1r + 0.25));
        const fora = add3(tip, [0.12, 0.22, -0.3]);
        const pw = mix3(fora, tip, entra);
        faca.visible = true; faca.rotation.set(-0.55, zig > 0 ? 0.5 : -0.5, 0);
        faca.position.set(pw[0], pw[1] - FACA_PONTA[1], pw[2]); faca.updateMatrixWorld(true);
        cm = { pos: CHB, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: PT, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(chef, 1, faca, FACA_PEGA));
      } else {
        // a mão pega os cravos no potinho e espeta um por um (toque rápido em cada cruzamento)
        const dentroPote = add3(POTC, [0, 0.04, 0]);
        const i = Math.min(NC - 1, Math.floor(nC));
        const f = nC - Math.floor(nC);
        const cur = A.cravoMundo(i, 0.004), prev = i > 0 ? A.cravoMundo(i - 1, 0.004) : dentroPote;
        const salto = Math.sin(Math.PI * Math.min(1, f / 0.55));
        let ponto;
        if (t < t0c) ponto = mix3(add3(POTC, [0.15, 0.25, -0.3]), dentroPote, S(t, t1r + 0.2, t0c));
        else if (t < t1c) ponto = add3(mix3(prev, cur, S(f, 0, 0.55)), [0, 0.03 * salto + (f > 0.55 ? 0.006 * (1 - S(f, 0.55, 0.75)) : 0), 0]);
        else ponto = mix3(A.cravoMundo(NC - 1, 0.004), add3(PT, [0.2, 0.3, -0.3]), S(t, t1c, t1c + 0.35));
        cm = { pos: CHB, rot: 0, mb: { mundo: add3(ponto, [0.01, 0.06, -0.012]) }, olhar: PT, semCorpo: true, maoEsc: 0.6 };
        indic.visible = true;
        if (t > t0c - 0.05 && t < t1c && f < 0.55) {
          cravoMao.visible = true;
          depois.push(() => { const m = chef.mao(1); cravoMao.position.set(m.x - 0.01, m.y - 0.058, m.z + 0.012); cravoMao.rotation.set(0, 0, 0); });
        }
      }
    } else if (t < B.b10) {
      // ============ abacaxi no liquidificador (sem água), bate e coa na peneira sobre a jarra
      sombra([0.45, 0.95, 0.8]);
      tab.visible = false;
      const LIQ = [0.56, TOPO, 0.95], JAR = [0.29, TOPO, 1.02], COPO = [0.7, TOPO, 1.15];
      liq.g.visible = true; liq.g.position.set(...LIQ);
      jar.g.visible = true; jar.g.position.set(...JAR);
      pen.g.visible = true; pen.g.position.set(...add3(JAR, [0, 0.137, 0])); pen.g.rotation.set(0, Math.PI * 0.85, 0);
      copoA.g.visible = true; copoA.g.position.set(...COPO);
      xisEm(add3(COPO, [0, 0.08, 0.05]), t < T.sem + 0.05 ? 0 : pop(t, T.sem + 0.05, 0.35), 0.8);
      // pedaços: a tigela vem na mão esquerda, inclina e despeja
      const tA0 = T.trezentos - 0.35, tA1 = T.abacaxi + 0.45;
      const vem = S(t, tA0 - 0.35, tA0) * (1 - S(t, tA1, tA1 + 0.35));
      const vira = S(t, tA0 + 0.05, tA0 + 0.4) * (1 - S(t, tA1 - 0.2, tA1));
      const boca = local(liq.copo, [0, 0.25, 0]);
      const acima = add3(boca, [0.07, 0.1, 0]);
      const foraT = add3(LIQ, [-0.15, 0.45, -0.35]);
      const tp = mix3(foraT, acima, vem);
      cm = { pos: [0.48, 0, 0.42], rot: 0, ma: { mundo: add3(LIQ, [-0.45, 0.4, -0.35]) }, mb: { mundo: add3(LIQ, [0.3, 0.35, -0.3]) }, olhar: LIQ, semCorpo: true, maoEsc: 0.6 };
      potAbx.visible = vem > 0.01; potAbx.position.set(...tp); potAbx.rotation.set(0, 0, 1.9 * vira);
      if (vem > 0.01) { potAbx.updateMatrixWorld(true); cm.ma = { mundo: pega(potAbx, potAbx.userData.pega) }; depois.push(() => prende(chef, 0, potAbx, potAbx.userData.pega)); }
      pedQ.set(t, tA0 + 0.3, tA1 - 0.15, () => local(potAbx, [-0.06, 0.05, 0]), add3(boca, [0, -0.15, 0]), 0.022);
      const nPed = S(t, tA0 + 0.45, tA1);
      // bate (botão)
      const bate = S(t, T.batido + 0.05, T.sem + 0.5);
      // coa: a mão direita pega a alça, tira o copo, inclina sobre a peneira
      const tC0 = T.coado - 0.3, tC1 = T.coado + 0.25, tC2 = B.b10 - 0.05;
      const ergue = S(t, tC0, tC0 + 0.25), leva = S(t, tC0 + 0.15, tC1), inclina = S(t, tC1 - 0.15, tC1 + 0.12);
      const sobrePen = add3(JAR, [0.16, 0.2, 0]);
      const cpos = mix3(mix3([0, 0.135, 0], [0, 0.19, 0], ergue), [sobrePen[0] - LIQ[0], sobrePen[1] - LIQ[1], sobrePen[2] - LIQ[2]], leva);
      liq.copo.position.set(...cpos); liq.copo.rotation.set(0, 0, 1.75 * inclina);
      const nivel = 1 - 0.85 * S(t, tC1, tC2);
      liq.pedacos(nPed, bate, t, nivel);
      fioPure.set(t, tC1 + 0.02, tC2 - 0.1, () => local(liq.copo, liq.bico), add3(JAR, [0, 0.11, 0]), 0.012);
      pen.polpaK(0.8 * S(t, tC1 + 0.1, tC2));
      fioCoado.set(t, tC1 + 0.18, tC2 + 1, add3(JAR, [0, 0.07, 0]), add3(JAR, [0, 0.01, 0]), 0.006);
      jar.nivel(0.55 * S(t, tC1 + 0.25, tC2 + 0.1));
      const btn = local(liq.g, [0, 0.06, 0.1]);
      const foraB = add3(LIQ, [0.3, 0.35, -0.3]);
      const apertaB = S(t, T.batido - 0.35, T.batido - 0.02) * (1 - S(t, T.batido + 0.12, T.batido + 0.4));
      if (t < tC0 - 0.3) cm.mb = { mundo: mix3(foraB, add3(btn, [0, 0.0, 0.03 - 0.008 * Math.exp(-(((t - T.batido) / 0.08) ** 2))]), apertaB) };
      else cm.mb = { mundo: mix3(foraB, pega(liq.copo, liq.pega), S(t, tC0 - 0.3, tC0)) };
    } else if (t < B.b11) {
      // ============ panela: suco, mascavo, mel, mostarda; mexe 8 a 10 min até engrossar
      sombra([PANC[0], 0.95, PANC[2]]);
      fogoP.set(add3(PANC, [0, -0.012, 0]), 0.1, 0.75, t, [c.pos[0] - PANC[0], c.pos[2] - PANC[2]]);
      pan.g.visible = true; pan.g.position.set(...PANC); pan.g.rotation.set(0, -Math.PI / 2, 0);
      const boca = add3(PANC, [0, 0.07, 0]);
      const fora = (sx) => add3(PANC, [sx * 0.42, 0.4, -0.3]);
      // suco: jarra (mão direita) inclina e despeja
      const tJ0 = B.b10 + 0.05, tJ1 = T.oitenta2 - 0.05;
      const vemJ = S(t, tJ0, tJ0 + 0.3) * (1 - S(t, tJ1 - 0.25, tJ1 + 0.05));
      const viraJ = S(t, tJ0 + 0.25, tJ0 + 0.45) * (1 - S(t, tJ1 - 0.35, tJ1 - 0.15));
      jar.nivel(0.55 * (1 - S(t, tJ0 + 0.4, tJ1 - 0.2)));
      const nSuco = 0.55 * S(t, tJ0 + 0.45, tJ1 - 0.1);
      // mascavo: potinho (mão esquerda)
      const tA0 = T.oitenta2 - 0.1, tA1 = T.sessenta - 0.15;
      const vemA = S(t, tA0, tA0 + 0.35) * (1 - S(t, tA1 - 0.3, tA1));
      const viraA = S(t, tA0 + 0.35, tA0 + 0.65) * (1 - S(t, tA1 - 0.55, tA1 - 0.3));
      // mel: pote (mão direita)
      const tM0 = T.sessenta - 0.2, tM1 = T.trinta1 - 0.05;
      const vemM = S(t, tM0, tM0 + 0.3) * (1 - S(t, tM1 - 0.25, tM1));
      const viraM = S(t, tM0 + 0.28, tM0 + 0.5) * (1 - S(t, tM1 - 0.45, tM1 - 0.25));
      // mostarda: colher (mão esquerda)
      const tS0 = T.trinta1 - 0.15, tS1 = T.oito - 0.2;
      const vemS = S(t, tS0, tS0 + 0.3) * (1 - S(t, tS1 - 0.3, tS1));
      const viraS = S(t, T.mostarda + 0.1, T.mostarda + 0.3);
      // mexe
      const tX0 = T.oito - 0.15, tX1 = B.b11 - 0.15;
      const vemX = S(t, tX0, tX0 + 0.25) * (1 - S(t, tX1 - 0.25, tX1));
      const mexe = S(t, tX0 + 0.2, tX0 + 0.5);
      const dissolve = S(t, tX0 + 0.3, tX0 + 1.4);
      const kEng = S(t, T.oito + 0.2, T.engrossar + 0.5);
      const cor = '#' + C1.set('#ffcf3a').lerp(C2.set('#e8a52a'), S(t, T.oitenta2 + 0.5, T.mostarda + 0.5)).lerp(C2.set('#c8701a'), kEng).getHexString();
      const acucar = S(t, T.mascavo - 0.1, T.sessenta - 0.4) * (1 - dissolve);
      const melK = S(t, T.mel - 0.1, T.mel + 0.4) * (1 - dissolve);
      const mostK = (t > T.mostarda + 0.45 ? 1 : 0) * (1 - dissolve);
      pan.conteudo(Math.max(0.02, nSuco + 0.04 * S(t, T.mascavo, T.mostarda + 0.6)), { cor, acucar, mel: melK, mostarda: mostK, ferve: S(t, tJ1, tJ1 + 1.2) * lerp(0.5, 1, kEng), grosso: kEng, t });
      vapor.set(add3(PANC, [0, 0.07, 0]), 0.45 + 0.35 * kEng, t, { alt: 0.22, abertura: 0.04, vel: 0.4, tam: 0.016 });
      const ma0 = fora(-1), mb0 = fora(1);
      let ma = { mundo: ma0 }, mb = { mundo: mb0 };
      if (vemJ > 0.01) {
        const jp = mix3(fora(1), add3(boca, [0.13, 0.15, 0.0]), vemJ);
        jar.g.visible = true; jar.g.position.set(...jp); jar.g.rotation.set(0, 0, 1.9 * viraJ); jar.g.updateMatrixWorld(true);
        mb = { mundo: pega(jar.g, jar.pega) }; depois.push(() => prende(chef, 1, jar.g, jar.pega));
        fioSuco.set(t, tJ0 + 0.42, tJ1 - 0.25, () => local(jar.g, jar.bico), add3(PANC, [0, 0.02, 0]), 0.007);
      }
      if (vemA > 0.01) {
        const ap = mix3(fora(-1), add3(boca, [-0.12, 0.08, 0.02]), vemA);
        potAcu.visible = true; potAcu.position.set(...ap); potAcu.rotation.set(0, Math.PI, -0.0); potAcu.rotateZ(1.6 * viraA); potAcu.updateMatrixWorld(true);
        ma = { mundo: pega(potAcu, potAcu.userData.pega) }; depois.push(() => prende(chef, 0, potAcu, potAcu.userData.pega));
        acuQ.set(t, tA0 + 0.55, tA1 - 0.55, () => local(potAcu, [-0.05, 0.035, 0]), add3(PANC, [0.018, 0.03, -0.01]), 0.0036);
      }
      if (vemM > 0.01) {
        const mp = mix3(fora(1), add3(boca, [0.1, 0.11, 0.0]), vemM);
        mel.visible = true; mel.position.set(...mp); mel.rotation.set(0, 0, 2.0 * viraM); mel.updateMatrixWorld(true);
        mb = { mundo: pega(mel, mel.userData.pega) }; depois.push(() => prende(chef, 1, mel, mel.userData.pega));
        fioMel.set(t, tM0 + 0.45, tM1 - 0.3, () => local(mel, mel.userData.bico), add3(PANC, [-0.02, 0.03, 0]), 0.0065);
      }
      if (vemS > 0.01) {
        const sp = mix3(fora(-1), add3(boca, [-0.02, 0.06, 0.06]), vemS);
        col.visible = true; col.position.set(...sp); col.rotation.set(-0.6, 0, -0.4 + 2.4 * viraS); col.updateMatrixWorld(true);
        ma = { mundo: pega(col, col.userData.pega) }; depois.push(() => prende(chef, 0, col, col.userData.pega));
        const tb = T.mostarda + 0.22;
        if (t < tb) { bolMost.visible = true; depois.push(() => bolMost.position.set(...local(col, [0, 0.01, 0]))); }
        else if (t < T.mostarda + 0.46) {
          const u = (t - tb) / 0.24;
          depois.push(() => { const a0 = local(col, [0, 0.0, 0]); bolMost.visible = true; bolMost.position.set(lerp(a0[0], PANC[0] + 0.025, u), lerp(a0[1], PANC[1] + pan.nivel + 0.004, u * u), lerp(a0[2], PANC[2] - 0.03, u)); });
        }
      }
      if (vemX > 0.01) {
        const ang = (t - tX0) * 7;
        const rr = 0.035 * mexe;
        const ponto = add3(PANC, [Math.cos(ang) * rr, pan.nivel + 0.005, Math.sin(ang) * rr]);
        colP.visible = true;
        const topo = mix3(add3(fora(1), [0, -0.1, 0]), add3(ponto, [0.06, 0.2, -0.06]), vemX);
        const baixo = mix3(add3(topo, [0, -0.2, 0]), ponto, vemX);
        colP.position.set(...baixo); colP.lookAt(...topo); colP.rotateX(Math.PI / 2);
        colP.updateMatrixWorld(true);
        mb = { mundo: pega(colP, [0, 0.36, 0]) }; depois.push(() => prende(chef, 1, colP, [0, 0.36, 0]));
      }
      cm = { pos: [PANC[0], 0, 0.22], rot: 0, ma, mb, olhar: PANC, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b12) {
      // ============ sal, não: ela mostra o saleiro, faz "não" e guarda na gaveta
      sombra([0.85, 0.95, 0.5]);
      tab.visible = false;
      const GAV = [0.9, TOPO, 0.6], SAL0 = [1.12, TOPO, 0.58];
      gav.g.visible = true; gav.g.position.set(...GAV);
      const tPeg = [B.b11 + 0.02, T.sal - 0.05], tMos = T.sal + 0.35;
      const tAb = [T.nao + 0.45, T.nao + 0.85], tLev = [tAb[1] - 0.1, tAb[1] + 0.4], tSolta = tLev[1] + 0.22, tFe = [tSolta + 0.12, tSolta + 0.5];
      const abre = S(t, tAb[0], tAb[1]) * (1 - S(t, tFe[0], tFe[1]));
      gav.abrir(0.85 * abre);
      posa(chef, CH, 0);
      const rosto = local(chef.corpo, [0.34, 1.12, 0.42]);
      const dentro = gav.dentro();
      const sobreG = add3(dentro, [0, 0.12, 0]);
      let sp;
      if (t < tPeg[0] + 0.25) sp = SAL0;
      else if (t < tLev[0]) sp = mix3(SAL0, rosto, S(t, tPeg[0] + 0.25, tMos));
      else if (t < tSolta) sp = mix3(mix3(rosto, sobreG, S(t, tLev[0], tLev[1] - 0.12)), dentro, S(t, tLev[1] - 0.15, tSolta));
      else sp = gav.dentro();
      const shake = t > T.nao - 0.05 && t < T.nao + 0.45 ? 0.04 * Math.sin((t - T.nao) * 28) : 0;
      sal.visible = true; sal.position.set(sp[0] + shake * 0.3, sp[1], sp[2]); sal.rotation.set(0, 0, 0); sal.updateMatrixWorld(true);
      xisEm(add3(sal.position.toArray(), [0, 0.06, 0.06]), t < T.nao ? 0 : pop(t, T.nao, 0.35) * (1 - S(t, tLev[0] + 0.1, tLev[0] + 0.3)), 0.75);
      // mão direita: saleiro; esquerda: dedo "não", gaveta (abre e fecha)
      let mb;
      if (t < tPeg[0]) mb = { local: [0.3, 0.55, 0.08] };
      else if (t < tSolta) mb = { mundo: pega(sal, sal.userData.pega) };
      else mb = { mundo: mix3(pega(sal, sal.userData.pega), local(chef.corpo, [0.3, 0.55, 0.08]), S(t, tSolta, tSolta + 0.35)) };
      if (t < tPeg[0] + 0.25) mb = { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.08]), pega(sal, sal.userData.pega), S(t, tPeg[0], tPeg[0] + 0.25)) };
      if (t >= tPeg[0] + 0.2 && t < tSolta) depois.push(() => { if (t > tPeg[0] + 0.25) prende(chef, 1, sal, sal.userData.pega); });
      const pux = gav.puxador();
      const nao = S(t, T.nao - 0.15, T.nao + 0.05) * (1 - S(t, T.nao + 0.4, tAb[0] - 0.1));
      const naoL = [-0.14 + 0.05 * Math.sin((t - T.nao) * 22), 1.28, 0.42];
      let ma;
      if (t < tAb[0] - 0.3) ma = { local: mix3([-0.3, 0.55, 0.08], naoL, nao) };
      else if (t < tAb[1] + 0.05) ma = { mundo: mix3(local(chef.corpo, naoL), pux, S(t, tAb[0] - 0.3, tAb[0])) };
      else if (t < tFe[0] - 0.25) ma = { mundo: mix3(pux, local(chef.corpo, [-0.25, 0.7, 0.3]), S(t, tAb[1] + 0.05, tAb[1] + 0.3)) };
      else if (t < tFe[1] + 0.05) ma = { mundo: mix3(local(chef.corpo, [-0.25, 0.7, 0.3]), pux, S(t, tFe[0] - 0.25, tFe[0])) };
      else ma = { mundo: mix3(pux, local(chef.corpo, [-0.3, 0.55, 0.08]), S(t, tFe[1] + 0.05, tFe[1] + 0.4)) };
      indicE.visible = nao > 0.3;
      cm = { pos: CH, rot: 0, ma, mb, olhar: t < tLev[0] ? (t < T.nao - 0.1 ? sp : c.pos) : dentro, cabYaw: shake * 4 };
      chef.expressao(t > T.nao - 0.1 && t < tAb[0] ? 'meh' : 'feliz');
      if (t > tSolta) depois.push(() => { sal.visible = true; sal.position.set(...gav.dentro()); });
    } else if (t < B.b13) {
      // ============ manteiga (pincel), metade da calda (panela), papel-alumínio por cima
      sombra([0.7, 0.95, 0.82]);
      tab.visible = false;
      const PA = [0.7, TOPO, 0.8];
      ass.g.visible = true; ass.g.position.set(...PA);
      const kMa = S(t, T.manteiga - 0.3, T.metade - 0.2);
      const kCa = S(t, T.metade + 0.2, T.papelAl - 0.15);
      poeT(A, add3(PA, [0, 0.006, 0]), 0, { ...E.cravado, manteiga: kMa, calda: 0.55 * kCa });
      ass.caldo(0.2 * kCa, '#d27a16', 0.9);
      const POTM = add3(PA, [0.27, 0, 0.1]);
      potMant.visible = true; potMant.position.set(...POTM); potMant.rotation.set(0, 0, 0);
      const fora = (sx) => add3(PA, [sx * 0.42, 0.35, -0.3]);
      let ma = { mundo: fora(-1) }, mb = { mundo: fora(1) };
      // pincel: molha na manteiga e passa três vezes
      const tP0 = B.b12 + 0.02, tP1 = T.metade - 0.15;
      const vemP = S(t, tP0, tP0 + 0.25) * (1 - S(t, tP1 - 0.2, tP1));
      if (vemP > 0.01) {
        const molha = add3(POTM, [0, 0.03, 0]);
        const u = clamp01((t - (tP0 + 0.45)) / (tP1 - 0.25 - (tP0 + 0.45)));
        const k3 = Math.min(2, Math.floor(u * 3)), f = u * 3 - k3;
        const Zs = [-0.35, 0.1, 0.5];
        const X = lerp(-0.7, 0.7, f), Z = Zs[k3];
        const sobre = A.mundo(X, Z, 0.006);
        let pp;
        if (t < tP0 + 0.45) pp = mix3(mix3(fora(1), add3(molha, [0, 0.06, 0]), S(t, tP0, tP0 + 0.25)), molha, S(t, tP0 + 0.25, tP0 + 0.4));
        else pp = add3(sobre, [0, 0.01 * Math.sin(Math.PI * f), 0]);
        pinc.visible = true; pinc.position.set(...pp); pinc.rotation.set(-0.35, 0, -0.5); pinc.updateMatrixWorld(true);
        mb = { mundo: pega(pinc, pinc.userData.pega) }; depois.push(() => prende(chef, 1, pinc, pinc.userData.pega));
      }
      // metade da calda: panela pelo cabo, inclina e derrama em fio
      const tC0 = T.metade - 0.25, tC1 = T.papelAl - 0.05;
      const vemC = S(t, tC0, tC0 + 0.3) * (1 - S(t, tC1 - 0.25, tC1));
      const viraC = S(t, tC0 + 0.28, tC0 + 0.48) * (1 - S(t, tC1 - 0.4, tC1 - 0.22));
      if (vemC > 0.01) {
        pan.g.visible = true;
        const cp = mix3(fora(-1), A.mundo(-0.95, 0.0, 0.13), vemC);
        pan.g.position.set(...cp); pan.g.rotation.set(0, 0, -1.2 * viraC); pan.g.updateMatrixWorld(true);
        pan.conteudo(0.65 - 0.3 * kCa, { cor: '#c8701a', grosso: 1, t });
        ma = { mundo: pega(pan.g, pan.pega) }; depois.push(() => prende(chef, 0, pan.g, pan.pega));
        fioCalda.set(t, tC0 + 0.45, tC1 - 0.3, () => local(pan.g, pan.bico), A.mundo(0, 0.05, 0.004), 0.0065);
      }
      // papel-alumínio: vem esticado pelas bordas e assenta
      const tF0 = T.papelAl - 0.1, tF1 = T.papelAl + 0.5, tF2 = B.b13 - 0.2;
      if (t > tF0 - 0.3) {
        const vem = S(t, tF0 - 0.2, tF1 - 0.1), baixa = S(t, tF1 - 0.15, tF2);
        const cen = mix3(add3(PA, [0.45, 0, 0]), PA, vem);
        const yH = lerp(PA[1] + 0.2, PA[1] - 0.05, baixa);
        foil.m.visible = true; foil.set(cen, 0, hAss(PA, A), yH, lerp(0.6, 1, baixa), 0.1 * (1 - baixa), 'borda+');
        const solta = S(t, tF2 - 0.05, tF2 + 0.15);
        const c1 = foil.canto(1, -1), c2 = foil.canto(1, 1);
        if (t > tC1) ma = { mundo: mix3(mix3(fora(-1), add3(c1, [0, 0.015, 0]), S(t, tC1, tC1 + 0.3)), fora(-1), solta) };
        if (t > tP1 - 0.05) mb = { mundo: mix3(mix3(fora(1), add3(c2, [0, 0.015, 0]), S(t, tF0 - 0.3, tF0)), fora(1), solta) };
      }
      cm = { pos: [0.95, 0, 0.32], rot: 0, ma, mb, olhar: PA, semCorpo: true, maoEsc: 0.6 };
    } else if (t < B.b16) {
      if (t < B.b15) {
        // ============ forno: entra (180 °C, 30 min coberto); depois abre, tira o papel e põe o resto da calda
        sombra([1.1, 0.95, -0.5]);
        const CHF = [1.66, 0, -0.18];
        forno.calor(1, t);
        const portaEm = (pk) => { const a = 1.5 * pk; return fornoW([0.12, 0.06 + 0.29 * Math.cos(a) - 0.09 * Math.sin(a), 0.24 + 0.29 * Math.sin(a) + 0.09 * Math.cos(a)]); };
        const foraA = add3(FORNO, [0.75, 0.45, -0.35]), foraB = add3(FORNO, [0.72, 0.42, 0.45]);
        cm = { pos: CHF, rot: -Math.PI / 2, olhar: fornoW([-0.09, 0.15, 0.2]), semCorpo: true, maoEsc: 0.6 };
        let gk, pk;
        if (t < B.b14) {
          const t0 = B.b13;
          const desce = S(t, t0, t0 + 0.3), empurra = S(t, t0 + 0.32, t0 + 0.8), fecha = S(t, t0 + 1.0, t0 + 1.45);
          gk = 1 - empurra; pk = 1 - fecha;
          const pp = add3(RACK(gk), [0, 0.05 * (1 - desce), 0]);
          ass.g.visible = true; ass.g.position.set(...pp); ass.caldo(0.2, '#d27a16', 0.9);
          poeT(A, add3(pp, [0, 0.006, 0]), 0, E.meia);
          foil.m.visible = true; foil.set(pp, 0, hAss(pp, A), pp[1] - 0.05);
          const alca = add3(pp, [ass.L / 2 + 0.04, ass.A, 0]);
          const borda = add3(pp, [0.12, ass.A + 0.012, ass.P / 2 + 0.006]);
          cm.ma = { mundo: mix3(alca, foraA, S(t, t0 + 0.85, t0 + 1.1)) };
          if (t < t0 + 0.85) cm.mb = { mundo: borda };
          else if (t < t0 + 1.5) cm.mb = { mundo: mix3(borda, portaEm(pk), S(t, t0 + 0.85, t0 + 1.0)) };
          else cm.mb = { mundo: mix3(portaEm(pk), foraB, S(t, t0 + 1.5, t0 + 1.75)) };
          forno.visor('180°');
        } else {
          const tAb = [B.b14 + 0.02, B.b14 + 0.3], tPu = [tAb[1] - 0.04, tAb[1] + 0.26], tPa = [tPu[1] - 0.02, T.papel + 0.4];
          pk = S(t, tAb[0], tAb[1]); gk = S(t, tPu[0], tPu[1]);
          const lev = S(t, tPa[0], tPa[1]);
          const pp = RACK(gk);
          ass.g.visible = true; ass.g.position.set(...pp); ass.caldo(0.25, '#c8701a', 0.9);
          const tR0 = T.soAgora - 0.2, tR1 = T.resto + 0.65;
          const kR = S(t, tR0 + 0.35, tR1 - 0.1);
          poeT(A, add3(pp, [0, 0.006, 0]), 0, mixE(E.coberto, E.glace, kR));
          if (lev < 0.999) {
            const cen = add3(pp, [0.25 * lev, 0, -0.1 * lev]);
            foil.m.visible = true; foil.set(cen, -0.2 * lev, hAss(pp, A), pp[1] - 0.05 + 0.5 * lev, 1, 0.12 * lev, 'borda+');
          }
          const alca = add3(pp, [ass.L / 2 + 0.04, ass.A, 0]);
          // ma (trás): alça (puxa), canto do papel (tira), depois fora
          if (t < tPu[0] - 0.25) cm.ma = { mundo: foraA };
          else if (t < tPu[1]) cm.ma = { mundo: mix3(foraA, alca, S(t, tPu[0] - 0.25, tPu[0])) };
          else if (t < tPa[1] + 0.05) { const cn = foil.canto(1, -1); cm.ma = { mundo: mix3(alca, add3(cn, [-0.01, 0.018, 0]), S(t, tPu[1], tPa[0] + 0.08)) }; }
          else cm.ma = { mundo: mix3(add3(pp, [0.53, 0.47, -0.3]), foraA, S(t, tPa[1] + 0.05, tPa[1] + 0.3)) };
          // mb (frente): porta (abre), depois a panela com o resto da calda
          if (t < tAb[1] + 0.05) cm.mb = { mundo: mix3(foraB, portaEm(pk), S(t, B.b14 - 0.25, tAb[0])) };
          else if (t < tR0) cm.mb = { mundo: mix3(portaEm(pk), foraB, S(t, tAb[1] + 0.05, tAb[1] + 0.3)) };
          else {
            const vemC = S(t, tR0, tR0 + 0.3) * (1 - S(t, tR1 - 0.15, tR1 + 0.15));
            const viraC = S(t, tR0 + 0.25, tR0 + 0.45) * (1 - S(t, tR1 - 0.3, tR1 - 0.1));
            pan.g.visible = vemC > 0.01;
            if (pan.g.visible) {
              const cp = mix3(foraB, add3(A.local([0.14, TD.h0 + TD.ry + 0.1, 0.02]), [0, 0, 0]), vemC);
              pan.g.position.set(...cp); pan.g.rotation.set(0, Math.PI, 0); pan.g.rotateZ(-1.15 * viraC); pan.g.updateMatrixWorld(true);
              pan.conteudo(0.35 * (1 - 0.8 * kR), { cor: '#c8701a', grosso: 1, t });
              cm.mb = { mundo: pega(pan.g, pan.pega) }; depois.push(() => prende(chef, 1, pan.g, pan.pega));
              fioCalda.set(t, tR0 + 0.42, tR1 - 0.2, () => local(pan.g, pan.bico), A.mundo(0, 0.05, 0.004), 0.0065);
            } else cm.mb = { mundo: foraB };
          }
          forno.visor('180°');
        }
        forno.porta_(pk); forno.gradeFora(gk); forno.gira(0, 0.6);
      } else {
        // ============ flash: o tender queimado do Tio saindo do forno (como no gancho), com X (o açúcar queima)
        sombra([1.6, 0.95, -0.1]);
        fornoGancho(0.3);
        ganchoTio(T.forno1 + 0.06);
        const kx = pop(t, T.antes + 0.1, 0.35) * (1 + 0.12 * Math.max(0, Math.sin((t - T.queima) * 14)) * (t > T.queima ? 1 : 0));
        depois.push(() => xisEm(add3(Q.g.position.toArray(), [0.0, 0.07, 0.12]), kx, 1.1));
      }
    } else if (t < B.b17) {
      // ============ +15 a 20 min: forno (vidro), abre e rega com a concha; fica dourado e espelhado
      sombra([1.1, 0.95, -0.5]);
      const CHF = [1.66, 0, -0.18];
      forno.calor(1, t); forno.visor('180°'); forno.gira(0, 0.6);
      const portaEm = (pk) => { const a = 1.5 * pk; return fornoW([0.12, 0.06 + 0.29 * Math.cos(a) - 0.09 * Math.sin(a), 0.24 + 0.29 * Math.sin(a) + 0.09 * Math.cos(a)]); };
      const tAb = [T.regando - 0.15, T.regando + 0.15], tPu = [tAb[1] - 0.04, tAb[1] + 0.28];
      const pk = S(t, tAb[0], tAb[1]), gk = S(t, tPu[0], tPu[1]);
      forno.porta_(pk); forno.gradeFora(gk);
      forno.mVidro.opacity = 0.12;
      const pp = RACK(gk);
      ass.g.visible = true; ass.g.position.set(...pp); ass.caldo(0.3, '#b8621a', 0.9);
      const tC = [tPu[1] + 0.02, T.brilhar - 0.05];
      const kD = S(t, B.b16, tAb[0]) * 0.5 + 0.5 * S(t, tC[0] + 0.3, T.brilhar + 0.2);
      poeT(A, add3(pp, [0, 0.006, 0]), 0, mixE(E.glace, E.pronto, kD));
      const foraA = add3(FORNO, [0.75, 0.45, -0.35]), foraB = add3(FORNO, [0.72, 0.42, 0.45]);
      cm = { pos: CHF, rot: -Math.PI / 2, olhar: fornoW([-0.09, 0.15, 0.2]), semCorpo: true, maoEsc: 0.6 };
      const alca = add3(pp, [ass.L / 2 + 0.04, ass.A, 0]);
      cm.ma = t < tPu[0] - 0.25 ? { mundo: foraA } : t < tC[0] + 0.1 ? { mundo: mix3(foraA, alca, S(t, tPu[0] - 0.25, tPu[0])) } : { mundo: mix3(alca, foraA, S(t, tC[0] + 0.1, tC[0] + 0.4)) };
      if (t < tAb[1] + 0.05) cm.mb = { mundo: mix3(foraB, portaEm(pk), S(t, tAb[0] - 0.3, tAb[0])) };
      else if (t < tC[0]) cm.mb = { mundo: mix3(portaEm(pk), foraB, S(t, tAb[1] + 0.05, tAb[1] + 0.3)) };
      else if (t < tC[1]) {
        // concha: pega o caldo no canto da assadeira e rega por cima (duas vezes)
        const u = (t - tC[0]) / (tC[1] - tC[0]);
        const v = (u * 2) % 1, ida = Math.floor(u * 2);
        const mergulha = Math.sin(Math.PI * Math.min(1, v / 0.3));
        const sobre = S(v, 0.32, 0.5), derrama = S(v, 0.5, 0.65) * (1 - S(v, 0.88, 1));
        const lado = add3(pp, [0.12, 0.018 + 0.09 * (1 - mergulha), 0.09]);
        const cima = add3(A.mundo(ida ? 0.2 : -0.25, 0.0, 0.0), [0.03, 0.07, 0]);
        const cp = mix3(mix3(add3(foraB, [0, -0.05, 0]), lado, S(u, 0, 0.06)), cima, sobre);
        const cpf = mix3(cp, add3(foraB, [0, -0.05, 0]), S(u, 0.94, 1));
        con.g.visible = true; con.g.position.set(...cpf); con.g.rotation.set(0, 0, -0.35 - 0.9 * derrama); con.g.updateMatrixWorld(true);
        con.conteudo.visible = v > 0.2 && derrama < 0.5;
        cm.mb = { mundo: pega(con.g, CON_PEGA) };
        depois.push(() => prende(chef, 1, con.g, CON_PEGA));
        const t0 = tC[0] + (ida * 0.5 + 0.27) * (tC[1] - tC[0]);
        fioRega.set(t, t0, t0 + 0.16 * (tC[1] - tC[0]), () => local(con.g, [0, 0.03, 0]), A.mundo(ida ? 0.2 : -0.25, 0.1, 0.004), 0.0045);
      } else cm.mb = { mundo: foraB };
      const kb = S(t, T.brilhar - 0.1, T.brilhar + 0.35);
      faisc.set((i) => A.mundo(0.75 * Math.sin(i * 2.1), 0.7 * Math.cos(i * 1.3), 0.01), kb, t, tela.q, 0.02);
      vapor.set(A.mundo(0, 0, 0.01), 0.4, t, { alt: 0.15, abertura: 0.05, vel: 0.35, tam: 0.012 });
    } else if (t < B.b18) {
      // ============ descansa 5 min e fatia: a faca corta; a ponta sai e as fatias rosadas tombam uma sobre a outra
      sombra([0.7, 0.95, 0.82]);
      const PT = add3(TAB, [-0.08, 0.016, 0]);
      const cortes = [T.fatia - 0.05, T.fatia + 0.27, T.fatia + 0.59].map((t0) => [t0, t0 + 0.2]);
      const n = cortes.filter(([, t1]) => t >= t1).length;
      A.g.position.set(...PT); A.g.rotation.set(0, 0, 0); A.g.updateMatrixWorld(true);
      if (n >= 1) {
        const k = S(t, cortes[0][1], cortes[0][1] + 0.3);
        ponta.g.visible = true; ponta.g.position.set(...add3(PT, [0.16 * k, 0, -0.02 * k])); ponta.g.rotation.set(0, 0, -0.3 * k); ponta.g.updateMatrixWorld(true);
      }
      const borda = '#dc9a30';
      [0, 1].forEach((i) => {
        if (n < i + 2) return;
        const f = fat[i]; f.aplicar(borda);
        const k = S(t, cortes[i + 1][1], cortes[i + 1][1] + 0.32);
        f.g.visible = true; f.tombar(k);
        const xa = CORTES[i + 2];
        f.g.position.set(...A.local([xa + (i ? 0.004 : 0.006) * k, 0.024 * i * k, 0.02 * i * k]));
        f.g.rotation.set(0, 0, 0); f.g.updateMatrixWorld(true);
      });
      // cravos que saíram junto com a ponta e as fatias acompanham as peças
      const inv = A.g.matrixWorld.clone().invert();
      const mover = (x) => {
        if (n >= 1 && x > CORTES[1] - 0.002) return inv.clone().multiply(ponta.g.matrixWorld);
        for (const i of [0, 1]) if (n >= i + 2 && x > CORTES[i + 2] - 0.002) return inv.clone().multiply(fat[i].m.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(-CORTES[i + 2], 0, 0));
        return null;
      };
      poeT(A, PT, 0, { ...E.pronto, corte: n, mover, poca: true });
      vapor.set(A.mundo(0, 0, 0.01), 0.45, t, { alt: 0.15, abertura: 0.05, vel: 0.35, tam: 0.012 });
      const fatiando = t > cortes[0][0] - 0.3 && t < cortes[2][1] + 0.35;
      if (fatiando) {
        const iC = Math.min(2, cortes.findIndex(([, t1]) => t < t1 + 0.12) < 0 ? 2 : cortes.findIndex(([, t1]) => t < t1 + 0.12));
        const [t0, t1] = cortes[iC];
        const xc = CORTES[iC + 1];
        const hTop = TD.h0 + TD.ry * Math.sqrt(Math.max(0, 1 - (xc / TD.rx) ** 2));
        const dn = S(t, t0, t1);
        const up = iC < 2 ? S(t, t1, t1 + 0.12) : S(t, t1, t1 + 0.3);
        const tipY = lerp(hTop + 0.03, 0.003, dn) + (hTop + 0.03) * up;
        const tip = A.local([xc + 0.002, tipY, 0]);
        const sai = S(t, cortes[2][1] + 0.05, cortes[2][1] + 0.35);
        const entra = S(t, cortes[0][0] - 0.3, cortes[0][0]);
        const fora = add3(tip, [0.2, 0.25, -0.3]);
        const pw = mix3(mix3(fora, tip, entra), fora, sai);
        faca.visible = true; faca.rotation.set(0, Math.PI / 2, 0);
        faca.position.set(pw[0], pw[1] - FACA_PONTA[1], pw[2]); faca.updateMatrixWorld(true);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: PT, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(chef, 1, faca, FACA_PEGA));
      }
    } else {
      // ============ FECHO: de gorro, apresenta a travessa; TENDER COM ABACAXI; o Tio de joinha ao fundo; FALTAM 12
      sombra([0.85, 0.95, 0.4]);
      tab.visible = false;
      const sobeT = S(t, B.b18 + 0.15, B.b18 + 0.65) * (1 - S(t, B.b19 + 0.05, B.b19 + 0.45));
      posa(chef, CH, 0);
      const TV = mix3([0.75, TOPO, 0.8], local(chef.corpo, [0, 1.0, 0.5]), sobeT);
      const tilt = 0.45 * sobeT;
      const nb = (o) => add3(TV, [o[0], o[1] * Math.cos(tilt) - o[2] * Math.sin(tilt), o[1] * Math.sin(tilt) + o[2] * Math.cos(tilt)]);
      trav.visible = true; trav.position.set(...TV); trav.rotation.set(tilt, 0, 0);
      poeT(A, nb([-0.06, 0.008, -0.04]), -0.75, { ...E.pronto, corte: 3, poca: true }); A.g.rotation.set(tilt, -0.75, 0);
      fat.forEach((f, i) => {
        f.aplicar('#dc9a30'); f.g.visible = true; f.tombar(1);
        f.g.position.set(...nb([0.02 + i * 0.045, 0.008 + i * 0.004, 0.02 - i * 0.01]));
        f.g.rotation.set(tilt, -0.35 + 0.1 * i, 0);
      });
      const RX = [-0.215, -0.19, 0.205, 0.225], RZ = [0.04, -0.06, -0.07, 0.04];
      rodelas.forEach((r, i) => { r.visible = true; r.position.set(...nb([RX[i], 0.009 + 0.002 * i, RZ[i]])); r.rotation.set(0.04 + tilt, i, 0.04); });
      cerejas.forEach((ce, i) => { ce.visible = true; ce.position.set(...nb([RX[i], 0.03, RZ[i]])); });
      const bordaT = (sx) => nb([sx * 0.265, 0.03, 0]);
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      // o Tio ao fundo, de joinha
      posa(tio, TIO_K, 0.45);
      const jo = S(t, T.agora - 0.1, T.agora + 0.3);
      tm = { pos: TIO_K, rot: 0.45, mb: { local: [0.3, 0.55, 0.08] }, ma: { local: mix3([-0.3, 0.55, 0.08], [-0.3, 1.12 + 0.02 * Math.sin(t * 6), 0.3], jo) }, olhar: c.pos };
      polT.visible = jo > 0.4;
      if (t < B.b19) {
        cm = { pos: CH, rot: 0, ma: { mundo: bordaT(-1) }, mb: { mundo: bordaT(1) }, olhar: t < T.agora ? TV : c.pos };
        if (t > B.b18 + 0.1) conf.set(local(chef.corpo, [0, 1.75, 0.3]), B.b18 + 0.1, t);
      } else {
        const ap = S(t, B.b19 + 0.5, B.b19 + 0.95);
        const solta = S(t, B.b19 + 0.45, B.b19 + 0.65);
        const pulso = 0.025 * Math.sin((t - B.b19) * 5) * ap;
        const maoA = solta < 1 ? { mundo: mix3(bordaT(-1), local(chef.corpo, [-0.3, 0.55, 0.08]), solta) } : { local: [-0.3, 0.55, 0.08] };
        const maoB = ap < 0.01 ? { mundo: mix3(bordaT(1), local(chef.corpo, [0.3, 0.55, 0.08]), solta) } : { local: mix3([0.3, 0.55, 0.08], [0.27 + pulso, 1.3 + pulso, 0.44], ap) };
        cm = { pos: CH, rot: 0, ma: maoA, mb: maoB, olhar: c.pos };
        indic.visible = ap > 0.4;
        pisca.set(t, S(t, T.faltam, T.faltam + 0.5), true);
      }
    }

    // pessoas
    const piscar = (who, fase, sem) => { const cb = who.cab; if (sem || !cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + fase) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    piscar(chef, 0.7, cm?.semPiscar); piscar(tio, 1.9, false);
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.roll) chef.corpo.rotation.z = cm.roll;
      if (cm.cabRoll) chef.cab.g.rotation.z = cm.cabRoll;
      if (cm.cabYaw) chef.cab.g.rotation.y += cm.cabYaw;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      [cm.ma, cm.mb].forEach((alvo, i) => {
        if (!alvo) return;
        const w = alvo.mundo ? new THREE.Vector3(...alvo.mundo) : chef.corpo.localToWorld(new THREE.Vector3(...alvo.local));
        const d = chef.mao(i).distanceTo(w);
        if (d > 0.012 && typeof window !== 'undefined' && window.__avisos !== false) console.warn(`alcance t=${t.toFixed(2)} chef mao${i} falta ${d.toFixed(3)}`);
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
      if (cm.semCorpo) { gor.visible = false; }
    }
    tio.g.visible = !!tm;
    if (tm) {
      tio.bracos.forEach((br) => br.mao.scale.setScalar(0.72));
      posa(tio, tm.pos, tm.rot ?? 0, tm.incl ?? 0, tm.fase ?? 0, tm.amp ?? 0);
      if (tm.olhar) olha(tio, tm.olhar); else tio.cab.g.rotation.set(0, 0, 0);
      tio.maos({ a: tm.ma ?? null, b: tm.mb ?? null });
      [tm.ma, tm.mb].forEach((alvo, i) => {
        if (!alvo) return;
        const w = alvo.mundo ? new THREE.Vector3(...alvo.mundo) : tio.corpo.localToWorld(new THREE.Vector3(...alvo.local));
        const d = tio.mao(i).distanceTo(w);
        if (d > 0.012 && typeof window !== 'undefined' && window.__avisos !== false) console.warn(`alcance t=${t.toFixed(2)} tio mao${i} falta ${d.toFixed(3)}`);
      });
    }
    for (const f of depois) f();

    // placas e gráficos presos à tela
    // série (igual ao ep. 72): entra grande no alto e vai para o canto superior esquerdo, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.pernil3 - 0.1, T.pernil3 + 0.6);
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
    if (t < B.b5) lin(plCoz, T.pernil4 - 0.05, B.b5 - 0.1, [T.pernil4 - 0.05, T.defumado]);
    else if (t < B.b6) lin(plForno, B.b5 + 0.05, B.b6 - 0.12, [B.b5 + 0.05, T.brilho - 0.25]);
    else if (t < B.b8) lin(pl1kg, T.pernil5 - 0.05, B.b8 - 0.1, [T.pernil5 - 0.05, T.fornoA]);
    else if (t < B.b9) lin(plLos, T.losangos - 0.05, B.b9 - 0.1, [T.losangos - 0.05, T.cravo]);
    else if (t < B.b10) lin(plAbx, T.trezentos - 0.05, B.b10 - 0.08, [T.trezentos - 0.05, T.batido]);
    else if (t < T.oito - 0.1) lin(plCalda, T.oitenta2 - 0.05, T.oito - 0.12, [T.oitenta2 - 0.05, T.trinta1]);
    else if (t < B.b11) comRel(plEng, T.oito - 0.1, B.b11 - 0.12, [T.oito - 0.1], T.oito - 0.1, (9 / 60) * S(t, T.oito + 0.2, B.b11 - 0.3), '8 A 10 MIN');
    else if (t < B.b12) lin(plSal, T.sal - 0.05, B.b12 - 0.1, [T.sal - 0.05, T.ele], 0.5, 0.7);
    else if (t < T.papelAl - 0.1) lin(plMant, T.tresCol - 0.05, T.papelAl - 0.12, [T.tresCol - 0.05, T.metade]);
    else if (t < B.b14) comRel(plPapel, T.papelAl - 0.08, B.b14 - 0.06, [T.papelAl - 0.08, T.trinta2], T.trinta2, 0.5 * S(t, T.trinta2 + 0.2, B.b14 - 0.2), '30 MIN');
    else if (t < B.b16) lin(plResto, T.soAgora - 0.05, B.b16 - 0.08, [T.soAgora - 0.05, T.antes]);
    else if (t < B.b17) comRel(plRega, T.mais - 0.05, B.b17 - 0.1, [T.mais - 0.05, T.regando], T.mais, (20 / 60) * S(t, T.mais + 0.2, T.brilhar), '15 A 20 MIN');
    else if (t < B.b18) comRel(plDesc, T.descansa - 0.05, B.b18 - 0.26, [T.descansa - 0.05], T.descansa - 0.05, (5 / 60) * S(t, T.descansa + 0.2, T.fatia), '5 MIN');
    tela.janela(plNome, t, B.b18 + 0.06, T.faltam - 0.05, 0.5, 0.205, 0.66, plNome.userData.larg, 0.3);
    const kf = t < T.faltam + 0.05 ? 0 : pop(t, T.faltam + 0.05, 0.45);
    plFaltam.visible = kf > 0.002;
    if (plFaltam.visible) tela.pin(plFaltam, 0.5, 0.2, 0.58, plFaltam.userData.larg, 0.4, kf);
    void FIM;
  }

  return { camera, atualizar, rotulos: [] };
}
