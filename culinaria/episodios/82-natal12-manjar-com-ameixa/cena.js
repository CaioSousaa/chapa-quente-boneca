// Culinária, Ep. 82 (Natal 9/20 na série): manjar com calda de ameixa. Vídeo 100% 3D com a Cozinheira de sempre e a
// Rena (natalinos.js, rig da Cozinheira; nariz PRETO). Duas vozes: a boca de cada um mexe só nas palavras dele
// (campo "quem" de palavras.json); quem não fala reage.
// Gancho (Rena): close do manjar sendo desenformado e desabando numa poça branca de leite de coco, com a calda de
// ameixa escorrendo; plano médio da Rena enojada, fôrma vazia pingando numa mão e a outra na cabeça ("Que m*rda").
// Série: plano médio, fala natural e piscadinha no "manjar", placa 9/20 (desenho do ep. 72) que vira selo.
// Receita: fôrma com furo (seta) untada com pincel; panela com leite de coco, leite e leite condensado; amido no
// leite frio (batedor); flash do amido no leite quente empelotando (X); ferveu, fogo baixo, entra o amido, mexe
// 3 min. Rena impaciente ("Tá mole, criatura!") pega o pote de AMIDO; a Cozinheira, calma, tira o pote da mão dela e
// aponta pra geladeira; a Rena cruza os braços. Creme na fôrma, filme encostado, geladeira 3 h; calda (ameixas,
// água, açúcar), 25 min de fogo baixo e o pau de canela; faca na borda, prato por cima, vira de uma vez, a fôrma
// sai, o manjar treme e a calda escura cobre e escorre. Rena bate no chifre e faz joinha. Fecho de gorro com o
// manjar, MANJAR COM AMEIXA (desenho do ep. 75), a Rena batendo palmas, FALTAM 11.
import { THREE, mat, malha, seta } from 'lowpoly';
import { pop, clamp, lerp } from 'anim';
import { Confete, Nuvem, Faiscas, instanciado, poe, qEuler, ZERO } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Fio, Queda, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { Geladeira, RelogioParede } from './pecas54.js';
import { ilha } from './pecas55.js';
import { batedor, lata, TigelaVidro, tigelinha, Fogo, PiscaPisca, gorroNatal, placaFaltam, placaSerie, placaTexto } from './pecas75.js';
import { xicaraMedida } from './pecas72.js';
import { Panela78, potinho } from './pecas78.js';
import { Manjar, FormaFuro, FORMA, prato, garrafaCoco, poteAmido, pauCanela, AmeixasPanela, GEO_AMEIXA, MAT_AMEIXA, COR } from './pecas82.js';
import { Rena, aberturaFala, falaBoca, polegar } from './natalinos.js';
import { tremer } from 'lowpoly';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['sopa', 'furo', 'frio', 'empelota', 'baixo', 'mole', 'geladeira', 'ameixa', 'canela', 'vira', 'chifre', 'onze'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const PI = Math.PI;

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    sopa: q('sopa'), que1: q('Que merda'), hein: q('hein'),
    trend: q('Trend'), manjar2: q('manjar', 2),
    forma: q('Fôrma'), furo: q('furo'), untada: q('untada'), camada: q('camada'), oleo: q('óleo'),
    napanela: q('Na panela'), quatrocentos: q('quatrocentos'), tres1: q('três xícaras'), lata: q('lata'), condensado: q('condensado'),
    aparte: q('À parte'), uma1: q('uma xícara de amido'), numa: q('numa'), frio1: q('frio'), senao: q('senão'), empelota: q('empelota'),
    ferveu: q('Ferveu'), fogo1: q('Fogo baixo'), entra: q('entra'), mexe: q('mexe'),
    ta: q('Tá'), mole1: q('mole'), bota: q('Bota'),
    parece: q('Parece'), sai: q('sai'), quem: q('Quem'), geladeira1: q('geladeira'),
    pra: q('Pra fôrma'), filme: q('filme'), encostado: q('encostado'), tres3: q('três horas'), geladeira2: q('geladeira', 2),
    calda: q('Calda'), trezentos: q('trezentos'), duas: q('duas xícaras'), tres4: q('três quartos'), acucar: q('açúcar'),
    vinte2: q('Vinte e cinco'), mais: q('mais cinco'), pau: q('pau'),
    solta: q('Solta'), faca: q('faca'), vira: q('vira'), vez: q('vez'),
    chifre: q('chifre'), coisa: q('coisa'), linda: q('linda'), porra: q('porra'),
    parabens: q('Parabéns'), agora: q('Agora'), manjar3: q('manjar', 3), faltam: q('Faltam'), segue: q('Segue'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    g1: T.sopa - 0.05, s: T.trend - 0.15, f: T.forma - 0.12, p: T.napanela - 0.12, p2: T.tres1 - 0.2, a: T.aparte - 0.12,
    fl: T.senao - 0.05, fe: T.ferveu - 0.1, r1: T.ta - 0.3, r2: T.parece - 0.1, fo: T.pra - 0.12, ge: T.tres3 - 0.12,
    ca: T.calda - 0.1, ca2: T.duas - 0.15, cz: T.vinte2 - 0.08, vi: T.solta - 0.1, re: T.chifre - 0.45, fe2: T.parabens - 0.15, fa: T.faltam - 0.1,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  coz.g.children.forEach((o) => { if (o.position.x > 2.4 && o.position.x < 3.3 && o.position.z < -0.2) o.visible = false; });
  const fg = fogao(); scene.add(fg.g);
  const TOPO = 0.92;
  const ILHA = [-1.0, 0, 0.85];
  const il = ilha({ L: 2.4, boca: [0.75, -0.1], botaoXZ: [1.0, -0.28] }); il.position.set(...ILHA); scene.add(il);
  const COOK = add3(ILHA, il.userData.boca);
  const PG = [-0.92, TOPO, 0.86], RG = [-0.88, 0, 0.2];        // gancho: prato e Rena
  const CHS = [-1.72, 0, 0.2];                                   // série
  const WA = [-0.82, TOPO, 0.86];                                // fôrma
  const WB = [-1.3, TOPO, 0.86];                                 // tigela do amido
  const CHC = [-0.52, 0, 0.2], RES = [0.36, 0, 0.28];            // fogão: Cozinheira e Rena
  const POTE0 = [0.12, TOPO, 0.62], POTE1 = [-0.06, TOPO, 0.56];
  const GL = [2.86, 0, -0.66];
  const WV = [-1.1, TOPO, 0.86], CHV = [-1.12, 0, 0.2], REF = [-0.48, 0, 0.26], RER = [-0.5, 0, 0.26], WR = [-1.0, TOPO, 1.0];   // vira, elogio e fecho
  const pisca = new PiscaPisca(scene, [
    [-2.47, 1.48, -0.935], [-2.475, 1.8, -0.935], [-2.45, 2.16, -0.935], [-2.2, 2.11, -0.935], [-2.0, 2.15, -0.935], [-1.8, 2.11, -0.935],
    [-1.55, 2.17, -0.935], [-1.35, 2.06, -0.965], [-1.1, 2.12, -0.965], [-0.86, 2.05, -0.965], [-0.68, 2.11, -0.965],
  ], 46);

  // ---------------------------------------------------------------- personagens
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gorro = gorroNatal(); gorro.position.set(0, 1.0, -0.07); gorro.rotation.set(-0.12, 0, 0.05); chef.cab.g.add(gorro);
  const dedo = (cor) => malha(new THREE.CapsuleGeometry(0.016, 0.05, 3, 6).translate(0, 0.05, 0), mat(cor, { rugosidade: 0.85 }));
  const dedoC = chef.bracos.map((br) => { const d = dedo('#d9a27a'); br.mao.add(d); return d; });
  const rena = new Rena(); rena.g.scale.setScalar(1.2); scene.add(rena.g);
  const dedoR = rena.bracos.map((br) => { const d = dedo('#3a2618'); br.mao.add(d); return d; });
  const polR = polegar('#3a2618'); rena.bracos[1].mao.add(polR);
  const abrB = aberturaFala(tempos.palavras, 'bea'), abrR = aberturaFala(tempos.palavras, 'rena');

  // ---------------------------------------------------------------- objetos
  const man = new Manjar(); scene.add(man.g);
  const pr = prato(); scene.add(pr);
  const forma = new FormaFuro(); scene.add(forma.g);
  const potOleo = potinho(0.04, '#ffffff', COR.oleo, false); potOleo.scale.setScalar(1.2); scene.add(potOleo);
  const pinc = AC.pincel(); pinc.scale.setScalar(1.2); scene.add(pinc);
  const setaF = seta({ cor: '#ff2a1a', tam: 0.13 });
  setaF.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff1e12', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 11; o.castShadow = false; } }); scene.add(setaF);
  const panC = new Panela78(); panC.g.scale.setScalar(1.45); scene.add(panC.g);
  const panK = new Panela78(); panK.g.scale.setScalar(1.2); scene.add(panK.g);
  for (let i = 0; i < panK.nA; i++) panK.acu.setColorAt(i, new THREE.Color(i % 3 ? '#ffffff' : '#f1ece0'));
  panK.acu.instanceColor.needsUpdate = true;
  const ampan = new AmeixasPanela(10); panK.g.add(ampan.m);
  const pel = instanciado(tremer(new THREE.IcosahedronGeometry(1, 1), 0.28, 5), mat('#efe5cc', { rugosidade: 0.95 }), 14); panC.g.add(pel);
  const gc = garrafaCoco(); gc.scale.setScalar(1.15); scene.add(gc);
  const cx = AC.caixaLeite(); cx.scale.setScalar(1.15); scene.add(cx);
  const lt = lata(); lt.scale.setScalar(1.3); scene.add(lt);
  const tv = new TigelaVidro(); scene.add(tv.g);
  const xA = xicaraMedida(0.045, 0.07); scene.add(xA);
  const xB = xicaraMedida(0.045, 0.07); scene.add(xB);
  const bat = batedor(); bat.scale.setScalar(1.3); scene.add(bat);
  const pote = poteAmido(); pote.scale.setScalar(1.2); scene.add(pote);
  const tgA = tigelinha('#ffffff'); tgA.scale.setScalar(1.25); scene.add(tgA);
  const pilha = instanciado(GEO_AMEIXA, MAT_AMEIXA, 9); tgA.add(pilha);
  const PILHA = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i === 0 ? 0 : 0.016 + 0.01 * (i % 3); return [Math.cos(a) * r, 0.018 + (i < 4 ? 0 : 0.01), Math.sin(a) * r, a]; });
  const pilhaN = (n) => { for (let i = 0; i < 9; i++) { if (i >= n) { pilha.setMatrixAt(i, ZERO); continue; } const [x, y, z, a] = PILHA[8 - i]; poe(pilha, i, x, y, z, 0.016, 0.012, 0.021, qEuler(0.2 * i, a, 0.1)); } pilha.instanceMatrix.needsUpdate = true; };
  const canela = pauCanela(); canela.scale.setScalar(1.3); scene.add(canela);
  const faca = AC.faca(); faca.scale.setScalar(1.3); scene.add(faca);
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const fogo = new Fogo(scene, 16);
  // efeitos
  const fioCoco = new Fio(scene, '#f8f5ee'), fioLeite = new Fio(scene, '#fbfaf5'), fioLC = new Fio(scene, '#f2e4c0', { opacidade: 0.98 });
  const fioAmido = new Fio(scene, '#fdfcf8'), fioCreme = new Fio(scene, COR.creme, { opacidade: 0.98 }), fioAgua = new Fio(scene, '#cdeeff', { opacidade: 0.7 });
  const fioCalda = new Fio(scene, '#3a0e1a', { opacidade: 0.98 }), fioPinga = new Fio(scene, '#f4efe3', { opacidade: 0.95 }), fioMole = new Fio(scene, COR.creme, { opacidade: 0.97 });
  const fios = [fioCoco, fioLeite, fioLC, fioAmido, fioCreme, fioAgua, fioCalda, fioPinga, fioMole];
  fioCalda.mt.roughness = 0.08;
  const poAmido = new AC.Po(scene, '#ffffff', { n: 60, nuvem: 18 });
  const poAcu = new AC.Po(scene, '#ffffff', { n: 60, nuvem: 4 });
  const quedaAm = new Queda(scene, GEO_AMEIXA, MAT_AMEIXA, 9, { jit: 0.035, esc: [1, 0.75, 1.3] });
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.5, ordem: 9 });
  const conf = new Confete(scene, 140);
  const faisc = new Faiscas(scene, 18);
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 11; o.castShadow = false; } });
  // placas
  const pl = (linhas, o = {}) => { const m = placaLinhas(linhas, { larg: o.larg ?? 0.62, lh: o.lh ?? 0.085, fonte: 0.62, faixa: o.faixa }); scene.add(m); return m; };
  const plForma = pl(['FÔRMA COM FURO', 'UNTADA COM ÓLEO']);
  const plPan = pl(['400 ml LEITE DE COCO', '3 XÍC. DE LEITE', '1 LATA L. CONDENSADO'], { lh: 0.072 });
  const plAmido = pl(['1 XÍC. DE AMIDO', 'EM 1 XÍC. DE LEITE FRIO']);
  const plFogo = pl(['FOGO BAIXO', 'MEXE 3 MIN']);
  const plGel = pl(['FILME ENCOSTADO', '3 H DE GELADEIRA']);
  const plCalda = pl(['300 g DE AMEIXA', '2 ½ XÍC. DE ÁGUA', '¾ XÍC. DE AÇÚCAR'], { lh: 0.072 });
  const plCoz = pl(['25 MIN FOGO BAIXO', '+ 5 MIN COM CANELA']);
  const plVira = pl(['SOLTA A BORDA E VIRA'], { faixa: false, lh: 0.1 });
  const rel = new RelogioParede(0.17); rel.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; } o.renderOrder = 14; }); scene.add(rel.g);
  const plNome = placaTexto(['MANJAR COM', 'AMEIXA'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 }); scene.add(plNome);
  const plSerie = placaSerie(9, false), plCanto = placaSerie(9, true); scene.add(plSerie, plCanto);
  const plFaltam = placaFaltam('FALTAM', '11'); scene.add(plFaltam);
  const placas = [plForma, plPan, plAmido, plFogo, plGel, plCalda, plCoz, plVira, rel.g, plNome, plSerie, plCanto, plFaltam];

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, o = {}) => P(t, [o.x ?? CHS[0], o.y ?? 1.62, o.z ?? 0.22], o.d ?? 2.35, o.az ?? 0, o.el ?? 5, { ty: 0.58, empurra: 0.98, gira: 0.6, ...o });
  const CLOSE = (t, alvo, o = {}) => P(t, alvo, o.d ?? 0.75, o.az ?? 0, o.el ?? 58, { ty: 0.55, empurra: 0.96, ...o });
  const XR = (CHC[0] + RES[0]) / 2, XF = (CHV[0] + REF[0]) / 2;
  const cam = roteiroCamera([
    CLOSE(0, add3(PG, [0, 0.045, 0]), { d: 0.6, el: 34, az: -8, empurra: 0.86, gira: 6, ty: 0.56 }),
    MEIO(B.g1, { x: RG[0] + 0.02, y: 1.62, d: 2.8, ty: 0.44 }),
    MEIO(B.s, { x: CHS[0], d: 2.8 }),
    CLOSE(B.f, add3(WA, [0, 0.05, 0]), { d: 0.72, el: 58 }),
    CLOSE(B.p, add3(COOK, [0.03, 0.05, 0]), { d: 0.85, el: 56 }),
    CLOSE(B.p2, add3(COOK, [0.0, 0.05, 0]), { d: 0.82, el: 54, az: -6, voo: 0.6 }),
    CLOSE(B.a, add3(WB, [0, 0.05, -0.02]), { d: 0.75, el: 56 }),
    CLOSE(B.fl, add3(COOK, [0, 0.07, 0]), { d: 0.62, el: 40, az: -14, empurra: 0.9 }),
    CLOSE(B.fe, add3(COOK, [0, 0.05, 0]), { d: 0.8, el: 54 }),
    MEIO(B.r1, { x: XR + 0.02, d: 3.8, ty: 0.47 }),
    MEIO(B.r2, { x: XR + 0.05, d: 3.65, az: 4, ty: 0.47, voo: 0.7 }),
    CLOSE(B.fo, add3(WA, [0.05, 0.06, 0]), { d: 0.95, el: 52 }),
    P(B.ge, [GL[0], 1.0, -0.55], 1.5, 0, 46, { ty: 0.55 }),
    CLOSE(B.ca, add3(COOK, [0.04, 0.05, 0]), { d: 0.82, el: 56 }),
    CLOSE(B.ca2, add3(COOK, [0.0, 0.05, 0]), { d: 0.8, el: 54, az: 6, voo: 0.6 }),
    CLOSE(B.cz, add3(COOK, [0, 0.06, 0]), { d: 0.6, el: 42, az: -10, voo: 0.7 }),
    CLOSE(B.vi, add3(WV, [0, 0.08, 0]), { d: 0.9, el: 40 }),
    MEIO(B.re, { x: -0.74, y: 1.4, d: 3.1, ty: 0.45, el: 10 }),
    MEIO(B.fe2, { x: XF, d: 3.3, ty: 0.47 }),
    MEIO(B.fa, { x: XF, d: 3.45, ty: 0.47, voo: 0.7 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0, fase = 0, amp = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(fase, amp); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const poePonto = (obj, rot, p, alvo, ordem = 'XYZ') => {
    obj.rotation.set(rot[0], rot[1], rot[2], ordem); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true);
    const b = obj.localToWorld(V.set(...p)); obj.position.set(alvo[0] - b.x, alvo[1] - b.y, alvo[2] - b.z); obj.updateMatrixWorld(true);
  };
  const PBc = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const PBr = new Set(rena.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (who, PB, v) => who.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const ESPERA = (pos, s, rot = 0) => { const lx = s * 0.36, lz = 0.42; return [pos[0] + lx * Math.cos(rot) + lz * Math.sin(rot), 1.46, pos[2] - lx * Math.sin(rot) + lz * Math.cos(rot)]; };
  const SAI_D = [0.22, 0.5, -0.35], SAI_E = [-0.22, 0.5, -0.35];
  const todos = [man.g, pr, forma.g, potOleo, pinc, setaF, panC.g, panK.g, gc, cx, lt, tv.g, xA, xB, bat, pote, tgA, canela, faca, X1];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const poeManjar = (pos, rx = 0, ry = 0.3, esc = 1) => {
    pr.visible = true; pr.position.set(...pos); pr.rotation.set(rx, 0, 0); pr.scale.setScalar(esc); pr.updateMatrixWorld(true);
    man.g.visible = true; man.g.position.set(...local(pr, [0, 0.004, 0])); man.g.rotation.set(rx, ry, 0, 'XYZ'); man.g.scale.setScalar(esc);
  };
  const FINAL = { calda: 1, ameixas: 1, prato: 1, pratoAm: 1, coroa: true, nTopo: 6 };
  const TOPAM = [0, 1, 2, 3, 4, 5];
  const luzM = new THREE.PointLight('#fff4e6', 0, 1.8, 2); scene.add(luzM);
  const brilho = (k = 0.45) => { const p = local(man.g, [0.12, 0.42, 0.4]); luzM.position.set(...p); luzM.intensity = k; };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    for (const f of fios) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    poAmido.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); poAcu.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]);
    quedaAm.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.016);
    vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    fogo.set(add3(COOK, [0, -0.012, 0]), 0.13, 0, t);
    for (let i = 0; i < 14; i++) pel.setMatrixAt(i, ZERO); pel.instanceMatrix.needsUpdate = true;
    ampan.set(0, 0, t);
    gorro.visible = t < B.s || t >= B.fe2;
    dedoC.forEach((d) => (d.visible = false)); dedoR.forEach((d) => (d.visible = false)); polR.visible = false;
    pisca.set(t, 0.55, t > T.faltam - 0.1 ? S(t, T.faltam - 0.1, T.faltam + 0.4) : 0);
    man.balanco(0); man.g.scale.setScalar(1); pr.scale.setScalar(1); luzM.intensity = 0;
    forma.oleo(0); forma.creme(0); forma.filme(0); forma.g.rotation.set(0, 0, 0);
    let cm = null, rm = null;
    let exC = 'feliz', exR = 'feliz';
    const depois = [];

    /** objeto que entra, inclina com o bico parado em `alvo` e sai. lado +1: bico em -x local (vem da direita); -1: vira em y. */
    const despeja = (obj, bico, alvo, t0, t1, ang, lado) => {
      if (t < t0 - 0.45 || t > t1 + 0.45) return -1;
      const entra = S(t, t0 - 0.45, t0), volta = S(t, t1, t1 + 0.45);
      const vira = S(t, t0, t0 + 0.3) * (1 - S(t, t1 - 0.25, t1));
      poePonto(obj, lado > 0 ? [0, 0, ang * vira] : [0, PI, ang * vira], bico, add3(alvo, [lado * 0.06 * (1 - vira), 0.14 * (1 - vira), 0]), 'YXZ');
      const sai = lado > 0 ? SAI_D : SAI_E;
      obj.position.add(V2.set(...mix3(sai, [0, 0, 0], entra))).add(V2.set(...mix3([0, 0, 0], sai, volta)));
      obj.updateMatrixWorld(true);
      obj.visible = true;
      return vira;
    };

    if (t < B.s) {
      // ============ GANCHO: a fôrma sobe e o manjar desaba numa poça branca; a Rena enojada xinga
      sombra([PG[0], 0.95, PG[2]]);
      const kD = 1 - (1 - clamp((t - 0.12) / 1.55)) ** 2;
      pr.visible = true;
      poeManjar(PG, 0, 0.3);
      man.aplicar({ derrete: 0.05 + 0.95 * kD, calda: 1, soFora: true, topo: +(0.6 - 0.3 * kD).toFixed(3), escorre: +(0.35 - 0.05 * kD).toFixed(3), ameixas: 1, t });
      const medio = t >= B.g1;
      if (!medio) {
        // close: a mão (casco) da Rena levanta a fôrma
        forma.g.visible = true;
        const sobe = S(t, -0.75, 0.5);
        forma.g.rotation.set(PI, 0, 0.12 * sobe);
        forma.g.position.set(PG[0] + 0.03 * sobe, PG[1] + 0.004 + FORMA.H + 0.34 * sobe, PG[2] - 0.12 * sobe);
        forma.g.updateMatrixWorld(true);
        rm = { pos: RG, rot: 0, mb: { mundo: local(forma.g, [0.07, -0.035, 0]) }, semCorpo: true, maoEsc: 0.42 };
        depois.push(() => {
          prende(rena, forma.g, 1, [0.07, -0.035, 0]);
          fioPinga.set(t, 0.2, 0.85, () => local(forma.g, [FORMA.R1, FORMA.H, 0]), add3(PG, [0.13, 0.01, 0]), 0.0035);
        });
      } else {
        // plano médio: a fôrma vazia pingando na mão esquerda, a direita aponta a poça e vai pra cabeça
        posa(rena, RG, 0, -0.03);
        forma.g.visible = true;
        const fala = S(t, B.g1, B.g1 + 0.4);
        const kc = S(t, T.que1 - 0.15, T.que1 + 0.25);
        const cab = local(rena.corpo, [0.17, 1.47, 0.1]);
        const aponta = local(rena.corpo, [0.22, 0.98, 0.48]);
        const balB = 0.015 * Math.sin(t * 7);
        rm = {
          pos: RG, rot: 0, incl: -0.03 - 0.04 * kc,
          ma: { local: [-0.33, 1.02 + 0.01 * Math.sin(t * 3), 0.38] },
          mb: { mundo: mix3(mix3(local(rena.corpo, [0.3, 0.55, 0.08]), add3(aponta, [0, balB, 0]), fala), cab, kc) },
          olhar: t < T.que1 - 0.1 ? add3(PG, [0, 0.02, 0]) : c.pos,
          cabeca: t > T.hein - 0.05 ? [0, 0.16 * Math.sin((t - T.hein) * 20) * (1 - S(t, T.hein + 0.15, B.s)), 0] : [0, 0, 0],
        };
        exR = 'meh';
        depois.push(() => {
          const m = rena.mao(0);
          poePonto(forma.g, [PI + 0.55, 0.2, -0.35], forma.g.userData.pega, m.toArray());
          fioPinga.set(t, B.g1 + 0.05, T.que1 + 0.4, () => local(forma.g, [-FORMA.R1, FORMA.H, 0]), add3(PG, [-0.06, 0.01, 0.0]), 0.003);
          if (fala > 0.5 && kc < 0.5) apontaDedo(rena, dedoR, 1, add3(PG, [0, 0.01, 0]), fala * (1 - kc));
        });
      }
    } else if (t < B.f) {
      // ============ SÉRIE: plano médio, fala natural (mão acompanha de leve), piscadinha no "manjar"
      sombra([CHS[0], 0.95, 0.5]);
      const fala = S(t, T.trend - 0.1, T.trend + 0.4) * (1 - S(t, T.manjar2 + 0.6, T.manjar2 + 1.1));
      const u = t - T.trend;
      const maoB = mix3([0.3, 0.5, 0.08], [0.27 + 0.02 * Math.sin(u * 2.3), 0.8 + 0.035 * Math.sin(u * 3.1) + 0.015 * Math.sin(u * 7.3), 0.26 + 0.02 * Math.sin(u * 1.9)], fala);
      const maoA = mix3([-0.3, 0.5, 0.08], [-0.3 + 0.01 * Math.sin(u * 1.7), 0.56 + 0.012 * Math.sin(u * 2.1 + 1), 0.12], fala);
      cm = { pos: CHS, rot: 0, ma: { local: maoA }, mb: { local: maoB }, olhar: c.pos, semPiscar: t > T.manjar2 - 0.6 && t < T.manjar2 + 0.8 };
      const tw = T.manjar2;
      if (t > tw && t < tw + 0.3) exC = 'pisca';
      const incl = -0.15 * S(t, tw - 0.08, tw + 0.08) * (1 - S(t, tw + 0.28, tw + 0.5));
      cm.cabeca = [0.03 * Math.sin(u * 2.6), 0.04 * Math.sin(u * 1.3), 0.03 * Math.sin(u * 1.9) + incl];
      cm.tronco = 0.012 * Math.sin(u * 2.2 + 0.6);
    } else if (t < B.p) {
      // ============ fôrma com furo (seta no furo), pincel com óleo por dentro
      sombra([WA[0], 0.95, WA[2]]);
      forma.g.visible = true; forma.g.position.set(...WA);
      const POT = add3(WA, [0.2, 0, -0.1]);
      potOleo.visible = true; potOleo.position.set(...POT);
      forma.oleo(S(t, T.camada - 0.25, T.oleo + 0.45));
      const ks = t < T.furo ? 0 : pop(t, T.furo, 0.35) * (1 - S(t, T.untada - 0.3, T.untada));
      setaF.visible = ks > 0.01;
      if (setaF.visible) { setaF.quaternion.identity(); setaF.position.set(WA[0], WA[1] + FORMA.H + 0.012 + 0.008 * Math.abs(Math.sin(t * 7)), WA[2]); setaF.scale.setScalar(ks); }
      const CP = [WA[0], 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: WA, semCorpo: true, maoEsc: 0.5 };
      // mão a segura a borda da fôrma
      const borda = local(forma.g, [-(FORMA.R1 + 0.006), FORMA.H + 0.006, 0.0]);
      cm.ma = { mundo: mix3(ESPERA(CP, -1), add3(borda, [0, 0.012, 0]), S(t, B.f, B.f + 0.45)) };
      // pincel: molha no óleo e passa por dentro (vai e volta)
      const t0 = T.untada - 0.35, tm = T.untada + 0.15, tb = T.camada - 0.15, t1 = B.p - 0.35;
      pinc.visible = true;
      const molha = add3(POT, [0, 0.03, 0]);
      const PIN0 = add3(POT, [0.05, 0.0, 0.08]);
      const yP = FORMA.H * 0.45, rw = forma.raioParede(yP) - 0.012;
      const a = -0.25 + 1.25 * Math.sin(2 * PI * 0.65 * Math.max(0, t - tb));
      const naParede = add3(WA, [rw * Math.cos(a), yP, rw * Math.sin(a)]);
      let tip, rot;
      if (t < t0) { tip = PIN0; rot = [0, 0, PI / 2]; }
      else if (t < tm) { const k = S(t, t0, tm); tip = mix3(PIN0, molha, k); tip[1] += 0.08 * Math.sin(PI * k); rot = [0, 0, lerp(PI / 2, 0.3, k)]; }
      else if (t < tb) { const k = S(t, tm + 0.05, tb); tip = mix3(molha, naParede, k); tip[1] += 0.07 * Math.sin(PI * k); rot = [0, lerp(0, -a, k), 0.3]; }
      else if (t < t1) { tip = naParede; rot = [0, -a, 0.35]; }
      else { const k = S(t, t1, t1 + 0.35); tip = mix3(naParede, PIN0, k); tip[1] += 0.08 * Math.sin(PI * k); rot = [0, lerp(-a, 0, k), lerp(0.35, PI / 2, k)]; }
      poePonto(pinc, rot, [0, 0, 0], tip);
      const segura = t > t0 - 0.1 && t < t1 + 0.3;
      cm.mb = segura ? { mundo: local(pinc, pinc.userData.pega) } : { mundo: mix3(ESPERA(CP, 1), local(pinc, pinc.userData.pega), t < t0 ? S(t, t0 - 0.45, t0 - 0.1) : 1 - S(t, t1 + 0.3, t1 + 0.7)) };
      if (segura) depois.push(() => prende(chef, pinc, 1, pinc.userData.pega));
    } else if (t < B.a) {
      // ============ panela: leite de coco (garrafinha), leite (caixinha), leite condensado (lata)
      sombra([COOK[0], 0.95, COOK[2]]);
      panC.g.visible = true; panC.g.position.set(...COOK); panC.g.rotation.set(0, -PI / 2, 0);
      const tc = [T.quatrocentos - 0.1, T.tres1 - 0.35], tl = [T.tres1 - 0.05, T.lata - 0.45], tk = [T.lata - 0.05, T.condensado + 0.55];
      const nC = 0.3 * S(t, tc[0] + 0.2, tc[1]), nL = 0.3 * S(t, tl[0] + 0.2, tl[1]), nK = 0.16 * S(t, tk[0] + 0.25, tk[1]);
      const cor = '#' + new THREE.Color('#f7f4ec').lerp(new THREE.Color('#f2e6c8'), S(t, tk[0] + 0.2, tk[1]) * 0.5).getHexString();
      panC.conteudo(Math.max(0.02, nC + nL + nK), { cor, t });
      const sup = () => add3(COOK, [0.0, panC.nivel * 1.45, 0.01]);
      const CP = [COOK[0] - 0.05, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: COOK, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      const alvoD = add3(COOK, [0.06, 0.17, 0.0]), alvoE = add3(COOK, [-0.06, 0.17, 0.0]);
      if (despeja(gc, gc.userData.bico, alvoD, tc[0], tc[1], 1.95, 1) >= 0) {
        cm.mb = { mundo: local(gc, gc.userData.pega) };
        depois.push(() => { prende(chef, gc, 1, gc.userData.pega); fioCoco.set(t, tc[0] + 0.25, tc[1] - 0.15, () => local(gc, gc.userData.bico), sup(), 0.008); });
      }
      if (despeja(cx, cx.userData.bico, alvoE, tl[0], tl[1], 1.8, -1) >= 0) {
        cm.ma = { mundo: local(cx, cx.userData.pega) };
        depois.push(() => { prende(chef, cx, 0, cx.userData.pega); fioLeite.set(t, tl[0] + 0.25, tl[1] - 0.15, () => local(cx, cx.userData.bico), sup(), 0.009); });
      }
      if (despeja(lt, lt.userData.bico, alvoD, tk[0], tk[1], 1.9, 1) >= 0) {
        cm.mb = { mundo: local(lt, lt.userData.pega) };
        depois.push(() => { prende(chef, lt, 1, lt.userData.pega); fioLC.set(t, tk[0] + 0.25, tk[1] - 0.15, () => local(lt, lt.userData.bico), sup(), 0.008); });
      }
    } else if (t < B.fl) {
      // ============ amido (xícara) no leite frio da tigela de vidro; o batedor dissolve
      sombra([WB[0], 0.95, WB[2]]);
      tv.g.visible = true; tv.g.position.set(...WB); tv.g.rotation.set(0, 0, 0);
      const CP = [WB[0], 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: WB, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      const ta = [T.uma1 - 0.1, T.numa + 0.15];
      xA.userData.conteudo(0.8 * (1 - S(t, ta[0] + 0.3, ta[1] - 0.1)), '#ffffff');
      const supT = add3(WB, [0, tv.ytop + 0.004, 0]);
      if (despeja(xA, xA.userData.bico, add3(WB, [0.05, 0.14, 0]), ta[0], ta[1], 1.7, 1) >= 0) {
        cm.mb = { mundo: local(xA, xA.userData.pega) };
        depois.push(() => { prende(chef, xA, 1, xA.userData.pega); poAmido.set(t, ta[0] + 0.3, ta[1] - 0.1, local(xA, xA.userData.bico), supT, 1.2); });
      }
      const b0 = T.numa + 0.35, b1 = B.fl - 0.25;
      const gr = S(t, ta[0] + 0.4, ta[1]) * (1 - S(t, b0 + 0.3, b1 - 0.3));
      const giro = (t - b0) * 2 * PI * 2.0;
      tv.aplicar({ nivel: 1, grumos: gr, giro: t > b0 ? giro * 0.25 : 0 });
      const BAT0 = add3(WB, [-0.17, 0.02, -0.12]);
      bat.visible = true;
      const dentro = add3(WB, [0.03 * Math.cos(giro), 0.02, 0.03 * Math.sin(giro)]);
      if (t < b0 - 0.4) { bat.position.set(...BAT0); bat.rotation.set(0, -0.9, PI / 2); }
      else if (t < b0) { const k = S(t, b0 - 0.4, b0); bat.position.set(...mix3(BAT0, add3(WB, [0.03, 0.02, 0]), k)); bat.position.y += 0.12 * Math.sin(PI * k); bat.rotation.set(-0.45 * k, -0.9 * (1 - k), (PI / 2) * (1 - k)); }
      else { bat.position.set(...dentro); bat.rotation.set(-0.45, 0, 0.12 * Math.sin(giro)); }
      if (t > b0 - 0.45) { cm.ma = { mundo: local(bat, bat.userData.pega) }; depois.push(() => prende(chef, bat, 0, bat.userData.pega)); }
      else cm.ma = { mundo: mix3(ESPERA(CP, -1), local(bat, bat.userData.pega), S(t, b0 - 0.8, b0 - 0.45)) };
    } else if (t < B.fe) {
      // ============ flash: amido direto no leite QUENTE empelota (X)
      sombra([COOK[0], 0.95, COOK[2]]);
      panC.g.visible = true; panC.g.position.set(...COOK); panC.g.rotation.set(0, -PI / 2, 0);
      panC.conteudo(0.76, { cor: '#f6f1e4', ferve: 0.8, grosso: 0.1, t });
      fogo.set(add3(COOK, [0, -0.012, 0]), 0.14, 0.7, t, [c.pos[0] - COOK[0], c.pos[2] - COOK[2]]);
      vapor.set(add3(COOK, [0, panC.nivel * 1.45 + 0.01, 0]), 0.5, t, { alt: 0.12, abertura: 0.05, tam: 0.01 });
      const ta = [B.fl - 0.25, T.empelota - 0.05];
      xA.userData.conteudo(0.8 * (1 - S(t, ta[0] + 0.25, ta[1])), '#ffffff');
      const CP = [COOK[0] - 0.05, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: COOK, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      if (despeja(xA, xA.userData.bico, add3(COOK, [0.06, 0.17, 0.02]), ta[0], ta[1], 1.8, 1) >= 0) {
        cm.mb = { mundo: local(xA, xA.userData.pega) };
        depois.push(() => { prende(chef, xA, 1, xA.userData.pega); poAmido.set(t, ta[0] + 0.25, ta[1], local(xA, xA.userData.bico), add3(COOK, [0, panC.nivel * 1.45, 0]), 1.2); });
      }
      const kp = S(t, B.fl + 0.15, T.empelota + 0.2);
      for (let i = 0; i < 14; i++) {
        const a = i * 2.39996 + 0.3 * Math.sin(t * 2 + i), r = 0.012 + 0.065 * Math.sqrt((i + 0.5) / 14);
        const s = 0.009 * kp * (0.6 + 0.6 * Math.abs(Math.sin(i * 1.7)));
        poe(pel, i, Math.cos(a) * r, panC.nivel + s * 0.25, Math.sin(a) * r, s, s * 0.7, s, qEuler(i, a, 0));
      }
      pel.instanceMatrix.needsUpdate = true;
      xisEm(add3(COOK, [0, 0.2, 0.06]), t < T.empelota ? 0 : pop(t, T.empelota, 0.35), 0.9);
    } else if (t < B.r1) {
      // ============ ferveu: fogo baixo, entra o amido (tigela), mexe 3 min (batedor)
      sombra([COOK[0], 0.95, COOK[2]]);
      panC.g.visible = true; panC.g.position.set(...COOK); panC.g.rotation.set(0, -PI / 2, 0);
      const baixa = S(t, T.fogo1 - 0.05, T.fogo1 + 0.45);
      const ta = [T.entra - 0.1, T.mexe - 0.05];
      const kA = S(t, ta[0] + 0.25, ta[1] - 0.1);
      const grosso = S(t, T.mexe + 0.2, B.r1 - 0.2);
      const cor = '#' + new THREE.Color('#f6f1e4').lerp(new THREE.Color('#f5efe1'), grosso).getHexString();
      panC.conteudo(0.76 + 0.06 * kA, { cor, ferve: lerp(1, 0.4, baixa), grosso: 0.2 + 0.8 * grosso, t });
      fogo.set(add3(COOK, [0, -0.012, 0]), 0.14, lerp(0.85, 0.32, baixa), t, [c.pos[0] - COOK[0], c.pos[2] - COOK[2]]);
      vapor.set(add3(COOK, [0, panC.nivel * 1.45 + 0.01, 0]), 0.6, t, { alt: 0.22, abertura: 0.05, tam: 0.013 });
      const CP = [COOK[0] - 0.05, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: COOK, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      tv.aplicar({ nivel: 1 - 0.95 * kA });
      if (despeja(tv.g, tv.g.userData.bico, add3(COOK, [-0.07, 0.16, 0]), ta[0], ta[1], 1.45, -1) >= 0) {
        cm.ma = { mundo: local(tv.g, tv.g.userData.pega) };
        depois.push(() => { prende(chef, tv.g, 0, tv.g.userData.pega); fioAmido.set(t, ta[0] + 0.22, ta[1] - 0.15, () => local(tv.g, tv.g.userData.bico), add3(COOK, [-0.02, panC.nivel * 1.45, 0]), 0.009); });
      }
      const b0 = T.mexe - 0.05;
      bat.visible = true;
      const giro = (t - b0) * 2 * PI * 1.3;
      const ENTRA = add3(COOK, [0.2, 0.35, -0.4]);
      const dentro = add3(COOK, [0.05 * Math.cos(giro), panC.nivel * 1.45 - 0.02, 0.05 * Math.sin(giro)]);
      bat.position.set(...mix3(ENTRA, dentro, S(t, b0 - 0.35, b0 + 0.1)));
      bat.rotation.set(-0.5, 0, 0.15 * Math.sin(giro));
      if (t > b0 - 0.35) { cm.mb = { mundo: local(bat, bat.userData.pega) }; depois.push(() => prende(chef, bat, 1, bat.userData.pega)); }
    } else if (t < B.fo) {
      // ============ no fogão, plano médio: a Rena chega impaciente, pega o AMIDO; a Cozinheira tira o pote, calma,
      // e aponta pra geladeira; a Rena cruza os braços
      sombra([0.0, 0.95, 0.5]);
      panC.g.visible = true; panC.g.position.set(...COOK); panC.g.rotation.set(0, -PI / 2, 0);
      panC.conteudo(0.84, { cor: '#f5efe1', ferve: 0.35, grosso: 1, t });
      fogo.set(add3(COOK, [0, -0.012, 0]), 0.14, 0.32, t, [c.pos[0] - COOK[0], c.pos[2] - COOK[2]]);
      vapor.set(add3(COOK, [0, panC.nivel * 1.45 + 0.01, 0]), 0.45, t, { alt: 0.22, abertura: 0.05, tam: 0.013 });
      const supP = (dx = 0, dz = 0) => add3(COOK, [dx, panC.nivel * 1.45 - 0.015, dz]);
      // Rena: entra andando pela direita
      const anda = S(t, B.r1, B.r1 + 0.55);
      const RP = mix3([0.85, 0, 0.34], RES, anda);
      const rRot = -0.45;
      posa(rena, RP, rRot); posa(chef, CHC, 0.08);
      const rosC = local(chef.cab.g, [0, 0, 0.2]);
      // pote: no balcão; a Rena pega (mão a) e ergue sobre a panela; a Cozinheira toma (mão b) e põe do lado dela
      const pg0 = T.bota - 0.05, pg1 = T.bota + 0.35, pAlto = add3(COOK, [0.17, 0.28, 0.02]);
      const tg0 = T.parece + 0.15, tg1 = tg0 + 0.4, solR = tg1 + 0.25, tl0 = solR + 0.05, tl1 = tl0 + 0.55;
      let pp;
      if (t < pg0) pp = POTE0;
      else if (t < solR) pp = add3(mix3(POTE0, pAlto, S(t, pg0, pg1)), [0.008 * Math.sin(t * 22) * S(t, pg1, pg1 + 0.2) * (1 - S(t, tg0, tg1)), 0.06 * Math.sin(PI * S(t, pg0, pg1)), 0]);
      else { pp = mix3(pAlto, POTE1, S(t, tl0, tl1)); pp[1] += 0.05 * Math.sin(PI * S(t, tl0, tl1)); }
      pote.visible = true; pote.position.set(...pp); pote.rotation.set(0, PI * 0.15, 0.25 * S(t, pg1 - 0.1, pg1 + 0.2) * (1 - S(t, tg0, tg1))); pote.updateMatrixWorld(true);
      const pegaPote = local(pote, pote.userData.pega), pegaPoteC = local(pote, [-0.05, 0.06, 0]);
      // Rena: braços
      const cruz = S(t, solR, solR + 0.55);
      const apMole = S(t, T.ta, T.ta + 0.3) * (1 - S(t, T.mole1 + 0.6, pg0 - 0.35));
      let rma;
      const descanso = (s) => [s * 0.3, 0.55, 0.08];
      if (t < pg0 - 0.4) rma = { local: mix3(descanso(-1), [-0.2, 1.02, 0.45], apMole) };
      else if (t < solR) rma = { mundo: t < pg0 ? mix3(local(rena.corpo, [-0.2, 1.02, 0.45]), pegaPote, S(t, pg0 - 0.4, pg0)) : pegaPote };
      else rma = { local: mix3(rena.corpo.worldToLocal(new THREE.Vector3(...pegaPote)).toArray(), [0.2, 0.86, 0.26], cruz) };
      const rmb = { local: mix3(descanso(1), [-0.2, 0.9, 0.25], cruz) };
      const olharR = t < T.parece ? (t < T.bota ? supP() : rosC) : t < T.geladeira1 - 0.1 ? rosC : t < T.geladeira1 + 0.9 ? add3(GL, [-0.5, 1.2, 0.3]) : rosC;
      rm = { pos: RP, rot: rRot, fase: (t - B.r1) * 9, amp: 0.5 * (1 - anda), incl: 0.04 * S(t, T.ta, T.ta + 0.3) * (1 - cruz) - 0.03 * cruz, ma: rma, mb: rmb, olhar: olharR };
      rm.cabeca = t > T.geladeira1 + 0.8 ? [0.06 * Math.sin((t - T.geladeira1) * 9) * (1 - S(t, T.geladeira1 + 1.0, T.geladeira1 + 1.5)), 0, 0] : [0, 0, 0];
      exR = t < solR + 0.2 ? 'meh' : t < T.geladeira1 + 0.5 ? 'meh' : 'feliz';
      if (t < pg0 && apMole > 0.3) depois.push(() => apontaDedo(rena, dedoR, 0, supP(), apMole));
      // Cozinheira: mexe; ergue o batedor (o creme escorre mole); tira o pote; aponta pra geladeira
      const CP = CHC;
      const giro = (t - B.r1) * 2 * PI * 1.1;
      const ergue = S(t, T.mole1 - 0.1, T.mole1 + 0.3) * (1 - S(t, T.bota - 0.2, T.bota + 0.2));
      const solta = S(t, T.parece - 0.15, T.parece + 0.15);
      const dentro = supP(0.045 * Math.cos(giro) * (1 - ergue), 0.045 * Math.sin(giro) * (1 - ergue));
      const alto = add3(COOK, [0.02, 0.26, 0.02]);
      bat.visible = true;
      if (solta < 0.01) { bat.position.set(...mix3(dentro, alto, ergue)); bat.rotation.set(-0.45 + 0.25 * ergue, 0, 0.12 * Math.sin(giro) * (1 - ergue)); }
      else { bat.position.set(...add3(COOK, [-0.04, panC.nivel * 1.45 - 0.035, -0.03])); bat.rotation.set(-0.2, 0, 0.55); }
      const pegaBat = local(bat, bat.userData.pega);
      let cmb;
      if (t < T.parece - 0.15) { cmb = { mundo: pegaBat }; depois.push(() => prende(chef, bat, 1, bat.userData.pega)); }
      else if (t < tg0) cmb = { mundo: mix3(pegaBat, pegaPoteC, S(t, T.parece - 0.15, tg0)) };
      else if (t < tl1 + 0.05) cmb = { mundo: pegaPoteC };
      else {
        const ap = S(t, T.quem - 0.1, T.geladeira1 - 0.1);
        cmb = { local: mix3(mix3([0.3, 0.55, 0.08], [0.24, 0.85, 0.3], S(t, tl1 + 0.05, tl1 + 0.4)), [0.3, 1.3, 0.32], ap) };
        if (ap > 0.05) depois.push(() => apontaDedo(chef, dedoC, 1, add3(local(chef.corpo, [0.3, 1.3, 0.32]), [0.6, 0.35, -0.25]), ap));
      }
      if (t > tg1 && t < tl1 + 0.05) depois.push(() => prende(chef, pote, 1, [-0.05, 0.06, 0]));
      else if (t > pg0 && t <= tg1) depois.push(() => prende(rena, pote, 0, pote.userData.pega));
      if (ergue > 0.3) depois.push(() => fioMole.set(t, T.mole1 + 0.2, T.bota - 0.1, () => local(bat, [0, 0.0, 0]), supP(0.02, 0.02), 0.006));
      const olharC = t < T.ta + 0.2 ? COOK : t < T.parece - 0.2 ? local(rena.cab.g, [0, 0, 0.2]) : t < T.quem - 0.1 ? local(rena.cab.g, [0, 0, 0.2]) : t < T.geladeira1 - 0.2 ? c.pos : add3(GL, [-0.3, 1.3, 0.3]);
      cm = { pos: CP, rot: 0.08, ma: { local: [-0.28, 0.6 + 0.01 * Math.sin(t * 2), 0.14] }, mb: cmb, olhar: olharC };
      exC = t > T.ta && t < T.parece ? 'meh' : 'feliz';
    } else if (t < B.ge) {
      // ============ pra fôrma: a panela despeja o creme grosso; o filme desce e encosta no creme
      sombra([WA[0] + 0.2, 0.95, WA[2]]);
      forma.g.visible = true; forma.g.position.set(...WA); forma.oleo(1);
      const k0 = B.fo + 0.02, k1 = k0 + 0.55, v0 = k1 - 0.1, v1 = T.filme - 0.05, s1 = v1 + 0.45;
      const leva = S(t, k0, k1), vira = S(t, v0, v0 + 0.25) * (1 - S(t, v1 - 0.2, v1));
      const nF = S(t, v0 + 0.15, v1);
      forma.creme(0.92 * nF, 1 - nF, t);
      const CP = [WA[0] + 0.15, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: WA, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      if (t < s1 + 0.05) {
        panC.g.visible = true;
        const th = lerp(-PI / 2, -PI, leva);
        poePonto(panC.g, [0, th, -1.25 * vira], panC.bico, add3(WA, [0.075, FORMA.H + 0.07, 0.0]), 'XYZ');
        const pB = panC.g.position.toArray();
        panC.g.position.set(...mix3(COOK, pB, leva));
        panC.g.position.add(V2.set(...mix3([0, 0, 0], [0.25, 0.45, -0.3], S(t, v1, s1))));
        panC.g.position.y += 0.06 * Math.sin(PI * leva) * (1 - S(t, k1 - 0.1, k1));
        panC.g.updateMatrixWorld(true);
        panC.conteudo(0.84 * (1 - 0.9 * nF), { cor: '#f5efe1', grosso: 1, t });
        cm.mb = { mundo: local(panC.g, panC.pega) };
        depois.push(() => { prende(chef, panC.g, 1, panC.pega); fioCreme.set(t, v0 + 0.15, v1 - 0.12, () => local(panC.g, panC.bico), add3(WA, [0.075, forma.yCreme ?? 0.01, 0]), 0.012); });
      }
      // filme: vem na mão a pela esquerda, desce e encosta
      const f0 = T.filme - 0.3, f1 = T.encostado + 0.5;
      if (t > f0 - 0.4) {
        const vem = S(t, f0 - 0.4, f0);
        const kF = S(t, f0, f1);
        forma.filme(kF, t);
        forma.fm.position.set(-0.3 * (1 - vem), 0.15 * (1 - vem), 0);
        const yb = lerp(FORMA.H + 0.05, FORMA.H - 0.012, kF);
        const borda = add3(WA, [-(FORMA.R1 + 0.03) - 0.3 * (1 - vem), yb + 0.012 + 0.15 * (1 - vem), 0]);
        const solta = S(t, f1 + 0.05, f1 + 0.4);
        cm.ma = { mundo: mix3(borda, ESPERA(CP, -1), solta) };
        // mão b alisa o filme no fim
        if (t > s1 + 0.1) {
          const al = S(t, s1 + 0.1, s1 + 0.4) * (1 - S(t, B.ge - 0.45, B.ge - 0.1));
          cm.mb = { mundo: mix3(ESPERA(CP, 1), add3(WA, [0.07 + 0.02 * Math.sin(t * 9), (forma.yCreme ?? 0.08) + 0.03, 0.02 * Math.cos(t * 9)]), al) };
        }
      }
    } else if (t < B.ca) {
      // ============ três horas de geladeira: a fôrma (com filme) entra na prateleira; relógio na tela
      sombra([GL[0], 0.95, -0.5]);
      const g0 = B.ge, g1 = T.tres3 + 0.6, g2 = g1 + 0.3;
      const POS0 = [GL[0], 1.06, -0.1], POS1 = [GL[0], 0.958, -0.62];
      const k = S(t, g0, g1);
      const pos = mix3(POS0, POS1, k); pos[1] += 0.035 * Math.sin(PI * k);
      forma.g.visible = true; forma.g.position.set(...pos); forma.oleo(1); forma.creme(0.92); forma.filme(1, t); forma.fm.position.set(0, 0, 0);
      gel.abrir(1.62 / 2.2);
      const CHG = [GL[0], 0, 0.05];
      const bE = local(forma.g, [-(FORMA.R1 + 0.012), FORMA.H - 0.005, 0]), bD = local(forma.g, [FORMA.R1 + 0.012, FORMA.H - 0.005, 0]);
      const FORA = (s) => [GL[0] + s * 0.25, 0.75, 0.3];
      cm = { pos: CHG, rot: PI, olhar: POS1, semCorpo: true, maoEsc: 0.5 };
      cm.ma = { mundo: t < g1 ? bD : mix3(bD, FORA(1), S(t, g1, g2 + 0.2)) };
      cm.mb = { mundo: t < g1 ? bE : mix3(bE, FORA(-1), S(t, g1, g2 + 0.2)) };
    } else if (t < B.cz) {
      // ============ calda: ameixas (tigelinha), água (xícara) e açúcar (xícara) na panelinha
      sombra([COOK[0], 0.95, COOK[2]]);
      panK.g.visible = true; panK.g.position.set(...COOK); panK.g.rotation.set(0, -PI / 2, 0);
      const ta = [T.trezentos - 0.1, T.duas - 0.45], tw = [T.duas - 0.05, T.tres4 - 0.25], ts = [T.tres4 - 0.05, T.acucar + 0.45];
      const nAm = S(t, ta[0] + 0.35, ta[1] - 0.1);
      const nAg = 0.5 * S(t, tw[0] + 0.25, tw[1] - 0.1);
      const acu = S(t, ts[0] + 0.35, ts[1] - 0.05);
      panK.conteudo(Math.max(0.03, nAg + 0.06 * acu), { cor: '#d9c4c6', acucar: acu, t });
      const ySup = panK.nivel;
      ampan.set(nAm, nAg > 0.05 ? ySup : 0.012, t);
      const supW = () => add3(COOK, [0, panK.nivel * 1.2 + 0.005, 0]);
      const CP = [COOK[0] - 0.05, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: COOK, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      pilhaN(Math.round(9 * (1 - nAm)));
      if (despeja(tgA, tgA.userData.bico, add3(COOK, [0.05, 0.15, 0]), ta[0], ta[1], 1.25, 1) >= 0) {
        cm.mb = { mundo: local(tgA, tgA.userData.pega) };
        depois.push(() => { prende(chef, tgA, 1, tgA.userData.pega); quedaAm.set(t, ta[0] + 0.3, ta[1] - 0.15, () => local(tgA, tgA.userData.bico), add3(COOK, [0, 0.03, 0]), 0.016); });
      }
      xB.userData.conteudo(0.85 * (1 - S(t, tw[0] + 0.25, tw[1] - 0.1)), '#cdeeff');
      if (despeja(xB, xB.userData.bico, add3(COOK, [-0.05, 0.15, 0]), tw[0], tw[1], 1.75, -1) >= 0) {
        cm.ma = { mundo: local(xB, xB.userData.pega) };
        depois.push(() => { prende(chef, xB, 0, xB.userData.pega); fioAgua.set(t, tw[0] + 0.25, tw[1] - 0.15, () => local(xB, xB.userData.bico), supW(), 0.009); });
      }
      xA.userData.conteudo(0.75 * (1 - S(t, ts[0] + 0.3, ts[1] - 0.1)), '#ffffff');
      if (despeja(xA, xA.userData.bico, add3(COOK, [0.05, 0.15, 0]), ts[0], ts[1], 1.75, 1) >= 0) {
        cm.mb = { mundo: local(xA, xA.userData.pega) };
        depois.push(() => { prende(chef, xA, 1, xA.userData.pega); poAcu.set(t, ts[0] + 0.3, ts[1] - 0.1, local(xA, xA.userData.bico), supW(), 0.9); });
      }
    } else if (t < B.vi) {
      // ============ 25 min em fogo baixo (escurece e engrossa) + 5 com o pau de canela
      sombra([COOK[0], 0.95, COOK[2]]);
      panK.g.visible = true; panK.g.position.set(...COOK); panK.g.rotation.set(0, -PI / 2, 0);
      const ke = S(t, B.cz + 0.2, T.mais + 0.3);
      const cor = '#' + new THREE.Color('#d9c4c6').lerp(new THREE.Color('#5a1828'), S(t, B.cz, B.cz + 0.9)).lerp(new THREE.Color(COR.calda), S(t, B.cz + 0.8, B.cz + 1.8)).getHexString();
      panK.conteudo(0.56 - 0.1 * ke, { cor, acucar: 1 - S(t, B.cz, B.cz + 1.0), ferve: 0.75, grosso: ke, t });
      ampan.set(1, panK.nivel, t);
      fogo.set(add3(COOK, [0, -0.012, 0]), 0.115, 0.34, t, [c.pos[0] - COOK[0], c.pos[2] - COOK[2]]);
      vapor.set(add3(COOK, [0, panK.nivel * 1.2 + 0.01, 0]), 0.45, t, { alt: 0.2, abertura: 0.045, tam: 0.011 });
      const CP = [COOK[0] - 0.05, 0, 0.2];
      cm = { pos: CP, rot: 0, olhar: COOK, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      // canela: a mão a traz pela esquerda e solta na calda; ela boia
      const c0 = T.pau - 0.55, c1 = T.pau + 0.05, c2 = c1 + 0.22;
      if (t > c0 - 0.1) {
        canela.visible = true;
        const sobre = add3(COOK, [-0.01, panK.nivel * 1.2 + 0.07, 0.01]);
        const boia = add3(COOK, [0.0 + 0.004 * Math.sin(t * 2), panK.nivel * 1.2 + 0.004, 0.012]);
        let cp;
        if (t < c1) cp = mix3(add3(COOK, [-0.3, 0.45, -0.25]), sobre, S(t, c0, c1 - 0.05));
        else { const u = clamp((t - c1) / (c2 - c1)); cp = mix3(sobre, boia, u * u); }
        canela.position.set(...cp); canela.rotation.set(0, 0.5 + 0.1 * Math.sin(t), t > c1 ? 0.05 * Math.sin(t * 3) : 0.2); canela.updateMatrixWorld(true);
        if (t < c1 + 0.05) { cm.ma = { mundo: local(canela, canela.userData.pega) }; depois.push(() => { if (t < c1) prende(chef, canela, 0, canela.userData.pega); }); }
        else cm.ma = { mundo: mix3(local(canela, canela.userData.pega), ESPERA(CP, -1), S(t, c1 + 0.05, c1 + 0.45)) };
      }
    } else if (t < B.re) {
      // ============ faca na borda; prato por cima; vira de uma vez; a fôrma sai; a calda escura cobre e escorre
      sombra([WV[0], 0.95, WV[2]]);
      const CP = CHV;
      cm = { pos: CP, rot: 0, olhar: WV, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      const k0 = T.solta + 0.12, k1 = T.faca + 0.15;           // faca contornando
      const pl0 = T.vira - 0.3, pl1 = T.vira + 0.03;           // prato desce (entra a partir de pl0 - 0.4)
      const f0 = T.vira + 0.06, f1 = f0 + 0.5;                 // vira
      const l0 = f1 + 0.08, l1 = l0 + 0.45;                     // fôrma sai
      const c0 = l1 - 0.05, c1 = B.re - 0.12;                   // calda
      const PANR = add3(WV, [-0.31, 0, -0.04]);
      const phi = PI * S(t, f0, f1);
      const u = S(t, f0, f1);
      const Py = lerp(TOPO + FORMA.H, TOPO + 0.004, u) + 0.07 * Math.sin(PI * u);
      const piv = new THREE.Vector3(WV[0], Py, WV[2]);
      const Rx = new THREE.Matrix4().makeRotationX(phi);
      const rel3 = (p) => new THREE.Vector3(...p).applyMatrix4(Rx).add(piv).toArray();
      // fôrma (até sair) e creme dentro
      forma.g.visible = true; forma.oleo(1);
      if (t < l0) {
        forma.g.position.set(...rel3([0, -FORMA.H, 0])); forma.g.rotation.set(phi, 0, 0);
        if (phi < PI * 0.97) forma.creme(0.92);
      } else {
        const ks = S(t, l0, l1 + 0.3);
        forma.g.position.set(...add3(rel3([0, -FORMA.H, 0]), [0.22 * ks, 0.5 * ks, -0.3 * ks])); forma.g.rotation.set(PI, 0, -0.3 * ks);
        forma.g.visible = t < l1 + 0.3;
      }
      forma.g.updateMatrixWorld(true);
      // prato
      const plVis = t > pl0 - 0.4;
      const bDp = () => local(pr, pr.userData.borda(1));
      if (plVis) {
        pr.visible = true;
        if (t < pl1) {
          const k = S(t, pl0 - 0.4, pl1);
          pr.position.set(...mix3(add3(WV, [0, FORMA.H + 0.32, -0.25]), add3(WV, [0, FORMA.H + 0.004 + 0.0, 0]), k)); pr.rotation.set(PI, 0, 0);
          pr.position.y += 0.0;
        } else { pr.position.set(...rel3([0, 0.004, 0])); pr.rotation.set(PI + phi, 0, 0); }
        pr.updateMatrixWorld(true);
        const bE = local(pr, pr.userData.borda(-1)), bD = local(pr, pr.userData.borda(1));
        const vemM = S(t, pl0 - 0.5, pl0 - 0.1);
        cm.ma = { mundo: mix3(ESPERA(CP, -1), bE, vemM) };
        if (t < l0 - 0.05) cm.mb = { mundo: mix3(ESPERA(CP, 1), bD, S(t, k1 + 0.2, pl0 + 0.1)) };
      }
      // manjar: aparece quando já está de cabeça pra baixo dentro da fôrma (escondido), firme; treme quando a fôrma sai
      if (phi >= PI * 0.97) {
        man.g.visible = true; man.g.position.set(...rel3([0, 0, 0])); man.g.rotation.set(PI + phi, 0.3, 0, 'XYZ');
        const ee = lerp(0.9, 1, S(t, l0 + 0.05, l1)); man.g.scale.set(ee, 1, ee);
        const kc = S(t, c0 + 0.1, c1);
        const quedas = TOPAM.map((i) => { const te = c0 + 0.45 + 0.07 * i; return t < te ? 0 : clamp((t - te) / 0.16) * 0.999 + (t > te + 0.16 ? 0.001 : 0); });
        man.aplicar({ calda: kc, ameixas: quedas, prato: S(t, c1 - 0.45, c1 + 0.2), pratoAm: 0, coroa: true, nTopo: 6 });
        brilho(0.35);
        const dt = t - l0;
        man.balanco(dt > 0 ? 0.045 * Math.exp(-dt * 2.6) * Math.sin(dt * 15) : 0);
        faisc.set((i) => man.topo(i * 0.7, 0.05 + 0.04 * (i % 3)), S(t, c1 - 0.3, c1), t, tela.q, 0.012);
      }
      // faca contorna a borda (mão b)
      if (t > k0 - 0.4 && t < k1 + 0.25) {
        faca.visible = true;
        const a = 0.15 + 1.35 * Math.sin(2 * PI * 0.85 * Math.max(0, t - k0));
        const desce = S(t, k0 - 0.1, k0 + 0.15) * (1 - S(t, k1, k1 + 0.3));
        const tip = add3(WV, [(FORMA.R1 - 0.004) * Math.cos(a), lerp(FORMA.H + 0.08, FORMA.H - 0.035, desce), (FORMA.R1 - 0.004) * Math.sin(a)]);
        tip[0] += 0.25 * (1 - S(t, k0 - 0.4, k0 - 0.1)) + 0.2 * S(t, k1, k1 + 0.25);
        tip[1] += 0.3 * (1 - S(t, k0 - 0.4, k0 - 0.1)) + 0.3 * S(t, k1, k1 + 0.25);
        poePonto(faca, [0, PI / 2 - a, 0], [0, -0.05, 0], tip);
        cm.mb = { mundo: local(faca, faca.userData.pega) };
        depois.push(() => prende(chef, faca, 1, faca.userData.pega));
        if (!plVis) cm.ma = { mundo: add3(local(forma.g, [-(FORMA.R1 + 0.006), FORMA.H + 0.006, 0]), [0, 0.012, 0]) };
      }
      // a fôrma sai (mão b no fundo dela)
      if (t > l0 - 0.3 && t < l1 + 0.3) {
        const fundo = local(forma.g, [0.06, -0.035, 0]);
        cm.mb = { mundo: t < l0 ? mix3(bDp(), fundo, S(t, l0 - 0.3, l0)) : fundo };
        if (t >= l0) depois.push(() => prende(chef, forma.g, 1, [0.06, -0.035, 0]));
      } else if (t >= l1 + 0.3) cm.mb = { mundo: mix3(local(forma.g, [0.06, -0.035, 0]), ESPERA(CP, 1), S(t, l1 + 0.3, l1 + 0.6)) };
      // calda: a panelinha (mão a) vem pela esquerda e derrama em volta do anel
      // a panelinha da calda espera no balcão à esquerda; a mão a sai do prato, pega o cabo, ergue e derrama
      panK.g.visible = true;
      panK.conteudo(0.42 * (1 - 0.8 * S(t, c0 + 0.1, c1)), { cor: COR.calda, grosso: 1, t });
      const lev = S(t, c0 - 0.35, c0);
      if (lev <= 0) { panK.g.position.set(...PANR); panK.g.rotation.set(0, 0, 0); panK.g.updateMatrixWorld(true); }
      if (t > c0 - 0.65) {
        const vira = S(t, c0, c0 + 0.25) * (1 - S(t, c1 - 0.2, c1));
        const a = PI + 0.75 * Math.sin(2 * PI * 0.7 * Math.max(0, t - c0));
        const alvo = add3(man.g.visible ? man.topo(a) : add3(WV, [-0.07, 0.085, 0]), [0, 0.06, 0]);
        if (lev > 0) {
          poePonto(panK.g, [0, 0, -1.2 * vira], panK.bico, alvo);
          panK.g.position.set(...mix3(PANR, panK.g.position.toArray(), lev));
          panK.g.position.y += 0.06 * Math.sin(PI * lev) * (1 - lev);
          panK.g.updateMatrixWorld(true);
        }
        const pegaK = local(panK.g, panK.pega);
        cm.ma = { mundo: t < c0 - 0.35 ? mix3(local(pr, pr.userData.borda(-1)), pegaK, S(t, c0 - 0.65, c0 - 0.35)) : pegaK };
        if (lev > 0) depois.push(() => { prende(chef, panK.g, 0, panK.pega); fioCalda.set(t, c0 + 0.12, c1 - 0.15, () => local(panK.g, panK.bico), man.topo(a), 0.007); });
      }
    } else if (t < B.fe2) {
      // ============ a Rena elogia: bate de leve no chifre e faz joinha, encantada
      sombra([WR[0] + 0.25, 0.95, 0.6]);
      poeManjar(WR, 0, 0.3, 1.55);
      man.aplicar({ ...FINAL, t });
      brilho(0.5);
      man.balanco(0.012 * Math.sin((t - B.re) * 9) * (0.6 + 0.4 * Math.sin(t * 1.3)));
      faisc.set((i) => man.topo(i * 0.7, 0.05 + 0.04 * (i % 3)), 0.7, t, tela.q, 0.012);
      const tap = S(t, T.chifre - 0.3, T.chifre) * (1 - S(t, T.coisa - 0.1, T.coisa + 0.2));
      const jo = S(t, T.linda - 0.25, T.linda + 0.1);
      posa(rena, RER, -0.3);
      const chifreP = local(rena.corpo, [0.2, 1.5 + 0.03 * Math.abs(Math.sin((t - T.chifre) * 14)), 0.06]);
      const repB = local(rena.corpo, [0.3, 0.55, 0.08]);
      const joinha = local(rena.corpo, [0.27, 1.1 + 0.02 * Math.sin(t * 7) * jo, 0.36]);
      rm = {
        pos: RER, rot: -0.3, incl: 0.02 * Math.sin(t * 3),
        ma: { local: [-0.3, 0.72 + 0.012 * Math.sin(t * 2.5), 0.2] },
        mb: { mundo: mix3(mix3(repB, chifreP, tap), joinha, jo) },
        olhar: t < T.chifre - 0.1 ? add3(WR, [0, 0.1, 0]) : t < T.linda - 0.3 ? c.pos : t < T.porra ? add3(WR, [0, 0.1, 0]) : c.pos,
      };
      if (t > T.porra) { rm.pos = add3(RER, [0, 0.025 * Math.abs(Math.sin((t - T.porra) * 9)), 0]); }
      polR.visible = jo > 0.4;
    } else {
      // ============ FECHO: de gorro, ergue o manjar; MANJAR COM AMEIXA; a Rena bate palmas; FALTAM 11
      sombra([XF, 0.95, 0.5]);
      posa(chef, CHV, 0);
      const l0 = B.fe2, l1 = l0 + 0.6, b0 = B.fa - 0.05, b1 = b0 + 0.5;
      const MOSTRA = add3(CHV, [0.02, 1.4, 0.56]);
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pos = mix3(WV, MOSTRA, sobe);
      pos[1] += 0.008 * Math.sin((t - l1) * 3) * sobe;
      poeManjar(pos, 0.45 * sobe, 0.3, 1.4);
      man.aplicar({ ...FINAL, t });
      brilho(0.4);
      man.balanco(0.012 * Math.sin((t - l0) * 9));
      const bE = local(pr, pr.userData.borda(-1)), bD = local(pr, pr.userData.borda(1));
      cm = { pos: CHV, rot: 0, olhar: t < l0 + 0.3 ? WV : c.pos };
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const REP_A = local(chef.corpo, [-0.3, 0.55, 0.1]);
      const aponta = S(t, b1 + 0.1, b1 + 0.55);
      const DEDO = local(chef.corpo, [-0.34, 1.36 + 0.012 * Math.sin(t * 6), 0.4]);
      const REP_B = local(chef.corpo, [0.3, 0.55, 0.1]);
      cm.ma = { mundo: segura ? bE : mix3(bE, DEDO, aponta) };
      cm.mb = { mundo: segura ? bD : mix3(bD, REP_B, solta) };
      if (aponta > 0.05) depois.push(() => apontaDedo(chef, dedoC, 0, local(chef.corpo, [-0.6, 2.4, 0.6]), aponta));
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      if (t > B.fa) cm.cabeca = [0, 0.08 * Math.sin((t - B.fa) * 2.5), 0];
      // Rena: palmas, pulinho, joinha no "Faltam"
      posa(rena, REF, -0.25);
      const ab = Math.abs(Math.sin((t - l0) * 8));
      const jo = S(t, T.faltam - 0.2, T.faltam + 0.2);
      const palma = (s) => [s * (0.05 + 0.06 * ab), 1.02, 0.38];
      rm = {
        pos: add3(REF, [0, 0.02 * Math.abs(Math.sin((t - l0) * 5)), 0]), rot: -0.25,
        ma: { local: mix3(palma(-1), [-0.28, 0.6, 0.14], jo) },
        mb: { local: mix3(palma(1), [0.27, 1.12 + 0.02 * Math.sin(t * 7), 0.36], jo) },
        olhar: t < T.agora ? local(man.g, [0, 0.05, 0]) : t < T.faltam ? local(chef.cab.g, [0, 0, 0.2]) : c.pos,
      };
      polR.visible = jo > 0.4;
    }

    // pessoas
    const piscar = (who, off, sem) => { const cb = who.cab; if (sem || !cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + off) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    chef.expressao(exC);
    rena.expressao(exR);
    piscar(chef, 0.7, exC === 'pisca' || cm?.semPiscar);
    piscar(rena, 1.9, false);
    falaBoca(chef, abrB(t));
    falaBoca(rena, abrR(t));
    const aplica = (who, m, PB, idle) => {
      who.g.visible = !!m;
      if (!m) return;
      const me = m.maoEsc ?? 0.72;
      who.bracos.forEach((br) => br.mao.scale.setScalar(me));
      posa(who, m.pos, m.rot ?? 0, m.incl ?? 0, m.fase ?? 0, m.amp ?? 0);
      if (m.tronco) { who.corpo.rotation.z = m.tronco; who.g.updateMatrixWorld(true); }
      if (m.olhar) olha(who, m.olhar); else who.cab.g.rotation.set(0, 0, 0);
      if (m.cabeca) { who.cab.g.rotation.x += m.cabeca[0]; who.cab.g.rotation.y += m.cabeca[1]; who.cab.g.rotation.z += m.cabeca[2]; }
      if (idle) { who.cab.g.rotation.z += 0.025 * Math.sin(t * 1.7 + idle); who.corpo.position.y += 0.004 * Math.sin(t * 2.2 + idle); }
      who.maos({ a: m.ma ?? null, b: m.mb ?? null });
      corpoVis(who, PB, !m.semCorpo);
      const fino = m.fino ?? (me < 0.7 ? 0.55 : 1);
      who.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    };
    aplica(chef, cm, PBc, 0);
    if (cm?.semCorpo) gorro.visible = false;
    aplica(rena, rm, PBr, 1.3);
    for (const f of depois) f();

    // placas (presas à tela, entre 11% e 30% da altura)
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.84, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.4); if (k > 0) m.userData.set(linhasEm(t, linhasT)); };
    const REL = (de, ate, h, s) => { const kr = tela.janela(rel.g, t, de, ate, 0.87, 0.21, 0.17, 0.4, 0.4); if (kr > 0) rel.set(h, s); };
    PL(plForma, T.forma, B.p - 0.1, [T.forma, T.untada]);
    PL(plPan, T.quatrocentos - 0.1, B.a - 0.1, [T.quatrocentos - 0.1, T.tres1, T.lata], 0.222, 0.76);
    PL(plAmido, T.uma1, B.fl - 0.08, [T.uma1, T.numa]);
    PL(plFogo, T.fogo1, B.r1 - 0.1, [T.fogo1, T.mexe], 0.215, 0.66, 0.4);
    if (t > T.mexe && t < B.r1) REL(T.mexe, B.r1 - 0.1, 10 + (3 / 60) * S(t, T.mexe + 0.1, B.r1 - 0.3), ((t - T.mexe) * 180) % 60);
    PL(plGel, T.filme, B.ca - 0.1, [T.filme, T.tres3], 0.215, 0.66, 0.4);
    if (t > T.tres3 - 0.1 && t < B.ca) REL(T.tres3, B.ca - 0.1, 9 + 3 * S(t, T.tres3 + 0.2, T.geladeira2 + 0.8), (t * 40) % 60);
    PL(plCalda, T.trezentos - 0.1, B.cz - 0.1, [T.trezentos - 0.1, T.duas, T.tres4], 0.222, 0.76);
    PL(plCoz, T.vinte2, B.vi - 0.1, [T.vinte2, T.mais], 0.215, 0.66, 0.4);
    if (t > T.vinte2 - 0.1 && t < B.vi) REL(T.vinte2, B.vi - 0.1, 10 + (25 / 60) * S(t, T.vinte2 + 0.2, T.mais - 0.1) + (5 / 60) * S(t, T.mais, B.vi - 0.4), (t * 60) % 60);
    PL(plVira, T.solta, T.vez + 0.35, [T.solta], 0.2, 0.8);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.215, 0.7, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam + 0.02, FIM + 1, 0.19, 0.3, 0.32, plFaltam.userData.larg, 0.3);
    // placa da série (desenho do ep. 72): entra grande e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.manjar2 - 0.1, T.manjar2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
  }

  /** dedo indicador da mão i de `who` apontando para `alvo` (mundo). */
  function apontaDedo(who, dedos, i, alvo, k) {
    const d = dedos[i], m = who.bracos[i].mao;
    d.visible = k > 0.05; d.scale.setScalar(Math.max(0.001, k));
    const pm = m.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(...alvo).sub(pm).normalize();
    const qm = m.getWorldQuaternion(new THREE.Quaternion()).invert();
    dir.applyQuaternion(qm);
    d.quaternion.setFromUnitVectors(UP, dir);
  }

  return { camera, atualizar, rotulos: [] };
}
