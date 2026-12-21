// Culinária, Ep. 65: creme de galinha de festa (receita, molde da pipoca). Vídeo 100% 3D.
// Quadro 0 na mesa de aniversário: a concha levanta o creme cheio de caroço. Erro 1: farinha no leite quente
// (empelotou); truque: farinha dissolvida num pote com leite frio. Erro 2: batata palha antes da festa (virou papa
// no fim do parabéns). Fecho: mesa no máximo 2 h, sobra em pote raso na geladeira, "Parabéns" com o quadro
// CREME DE GALINHA num bloco só e a capa do Vol. 01 com pop do lado oposto.
// Regras: sem moldura/inset; a Cozinheira inteira só no gancho, careta, virada, mesa, geladeira e fecho; nos closes
// só os braços entram (o corpo sai do quadro); todo objeto se move preso à mão já resolvida; legenda a 80%;
// "porra" sai "p*rra"; sem termômetro; sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, concha, solzinho } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { pilula, RelogioParede, Geladeira, mesa, PoteRaso } from './pecas54.js';
import { ilha, tabua, tigela } from './pecas55.js';
import { capaApostila, Panela56, lata } from './pecas56.js';
import { Tiras } from './pecas57.js';
import { PoteMolho, xicara } from './pecas58.js';
import { festa, balao, bandeirinhas, bolo, Bits, Travessa, BatataPalha, Peito, caneca, caixinhaCreme, pacotePalha, COR } from './pecas65.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['caroço', 'frio', 'papa', 'horas'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    hoje: q('Hoje'), cozinha: q('Cozinha'), sal: q('sal.'), parte: q('Parte'), nada: q('nada'), desfia: q('Desfia'), guarda: q('guarda'),
    mas1: q('Mas tu jogou'), farinha1: q('farinha'), empelotou: q('Empelotou'), caroco: q('caroço'), porra: q('porra'),
    truque: q('O truque'), pote: q('pote'), frio: q('frio'), duas: q('Duas'), farinha2: q('farinha', 3), mexe: q('mexe'), gruminho: q('gruminho'),
    refoga: q('Refoga'), alho: q('alho'), entra: q('entra'), mais1: q('Mais uma xícara'), caldo2: q('caldo', 2), junta: q('Junta'), milho: q('milho'),
    ferveu: q('Ferveu'), encorpa: q('encorpa'), desliga: q('Desliga'), creme: q('creme de leite'),
    mas2: q('Mas tu cobriu'), festa: q('festa'), acabou: q('Acabou'), papa: q('papa'), batata2: q('Batata palha só'), servir: q('servir'),
    namesa: q('Na mesa'), horas: q('horas'), calorao: q('calorão'), sobrou: q('Sobrou'), geladeira: q('geladeira'),
    parabens: q('Parabéns', 2), agora: q('Agora'), tem: q('Tem mais'),
  };
  const B = {
    s0b: T.hoje - 0.1, s1: T.cozinha - 0.12, s2: T.parte - 0.12, s3: T.mas1 - 0.12, s4: T.empelotou - 0.12, s4b: T.porra - 0.65,
    s5: T.truque - 0.12, s6: T.duas - 0.12, s7: T.refoga - 0.12, s8: T.mais1 - 0.12, s9: T.junta - 0.12, s10: T.ferveu - 0.12,
    s11: T.desliga - 0.12, s12: T.mas2 - 0.12, s13: T.acabou - 0.12, s14: T.batata2 - 0.12, s15: T.namesa - 0.12, s16: T.sobrou - 0.12,
    s17: T.parabens - 0.12, s18: T.tem - 0.12,
  };

  // ---------------------------------------------------------------- mundo: cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  const W0 = [-0.95, TOPO, 0.75];
  const tab = tabua(0.3, 0.28); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  festa(chef);
  const CH = [-0.4, 0, 0.2], CHT = [-0.95, 0, 0.2];

  // ---------------------------------------------------------------- mundo: mesa de aniversário (à direita da ilha)
  const MS = [1.45, 0, 0.75];
  const ms = mesa(1.15, 0.72, 0.78); ms.position.set(...MS); scene.add(ms);
  const MT = ms.userData.topo;
  const CM = [1.45, 0, 0.04];                      // a Cozinheira atrás da mesa
  const TRV = [1.42, MT, 0.56];                    // a travessa
  const bl = bolo(); bl.position.set(1.8, MT, 0.74); scene.add(bl);
  const baloes = [['#ff4b3a', [0.98, 0, -0.35], 1.85], ['#3f8cff', [1.12, 0, -0.52], 2.05], ['#ffd23f', [1.08, MT, 0.43], 0.42], ['#ff7ac8', [1.86, MT, 0.43], 0.3]]
    .map(([cor, p, h]) => { const b = balao(cor, h); b.position.set(...p); scene.add(b); return b; });
  scene.add(bandeirinhas([0.8, 2.35, -0.95], [2.15, 2.35, -0.95]));
  const relogio = new RelogioParede(0.19); relogio.g.position.set(1.98, 2.1, -0.6); scene.add(relogio.g);
  // o relógio fixo da cozinha sai (fica um relógio só, o que marca as horas)
  coz.g.children.forEach((o) => {
    const p = o.position;
    if (Math.abs(p.x - 1.2) < 0.08 && Math.abs(p.y - 2.72) < 0.08) o.visible = false;
    // a geladeira fixa da cozinha (fechada) sai: no lugar dela fica a que abre
    if (p.x > 2.4 && p.x < 3.2 && p.z > -0.72 && p.z < -0.28 && p.y < 2.0) o.visible = false;
  });
  const sol = solzinho(0.07); sol.position.set(1.8, 2.27, -0.55); scene.add(sol);
  const confMesa = new Bits(scene, 40, '#ff4b3a', 'cubo');
  const confMesa2 = new Bits(scene, 40, '#3f8cff', 'cubo');
  const GL = [2.82, 0, -0.62];
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const CG = [2.82, 0, 0.16], RG = Math.PI;        // a Cozinheira de frente para a geladeira aberta

  // ---------------------------------------------------------------- objetos
  const SP = 1.2;
  const panP = new Panela56(); panP.g.scale.setScalar(SP); scene.add(panP.g);
  const RP = (panP.R - 0.012) * SP;
  const trav = new Travessa(); scene.add(trav.g);
  const cncR = concha(); const cnc = cncR.g; cncR.mConteudo.color.set(COR.cremeCru); scene.add(cnc);
  const p1 = new Peito(0.12), p2 = new Peito(0.11), pT = new Peito(0.13);
  for (const p of [p1, p2, pT]) scene.add(p.g);
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const gf1 = garfo(), gf2 = garfo(); gf1.scale.setScalar(0.8); gf2.scale.setScalar(0.8); scene.add(gf1, gf2);
  const can = caneca(); scene.add(can);
  const leite = AC.caixaLeite(); scene.add(leite);
  const farinha = AC.pacoteFarinha(); scene.add(farinha);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const colFar = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }), [0, 0.002, 0], undefined, [0.017, 0.012, 0.022]);
  const colCreme = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(COR.creme, { rugosidade: 0.3 }), [0, -0.004, 0], undefined, [0.024, 0.012, 0.03]);
  colher.add(colFar, colCreme);
  const pote = new PoteMolho(); scene.add(pote.g);
  const xic = xicara(); xic.scale.setScalar(1.15); scene.add(xic);
  const tigC = tigela('#e9eef2'); scene.add(tigC);       // cebola e alho picados
  const tigF = tigela('#ffd23f'); scene.add(tigF);       // frango desfiado
  const lt = lata(); lt.userData.pega = [0.04, 0.04, 0]; lt.userData.bico = [-0.034, 0.08, 0]; scene.add(lt);
  const cx = caixinhaCreme(); scene.add(cx);
  const pac = pacotePalha(); scene.add(pac);
  const tigFinal = tigela('#ffffff'); scene.add(tigFinal);
  const poteR = new PoteRaso(); scene.add(poteR.g);
  const cremePote = malha(new THREE.BoxGeometry(0.27, 0.025, 0.18), mat(COR.creme, { rugosidade: 0.35 }), [0, 0.018, 0]);
  poteR.g.add(cremePote);
  // conteúdo
  const caroco = new Bits(scene, 46, COR.caroco, 'caroco', { rugosidade: 0.85 });
  const carocoT = new Bits(scene, 26, COR.caroco, 'caroco', { rugosidade: 0.85 });   // na travessa / concha
  const grumo = new Bits(scene, 16, COR.caroco, 'caroco', { rugosidade: 0.85 });     // no pote
  const bolhas = new Bits(scene, 24, '#fff6e6', 'grao', { rugosidade: 0.15 });
  const cebola = new Bits(scene, 34, COR.cebola, 'cubo', { rugosidade: 0.5 });
  const cebolaTig = new Bits(scene, 20, COR.cebola, 'cubo', { rugosidade: 0.5 });
  const milho = new Bits(scene, 40, COR.milho, 'grao', { rugosidade: 0.3 });
  const milhoT = new Bits(scene, 18, COR.milho, 'grao', { rugosidade: 0.3 });
  const frango = new Tiras(scene, 30);       // desfiado (na tábua, na tigela e na panela)
  const frangoT = new Tiras(scene, 15);      // na travessa
  const palha = new BatataPalha(scene, 150);
  const palha2 = new BatataPalha(scene, 60);   // na tigela do fecho
  const farinhaPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 1 }), 70, { jit: 0.03 });
  const salPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 30, { jit: 0.03 });
  const pingos = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat(COR.cremeCru, { rugosidade: 0.4 }), 10, { jit: 0.02 });
  const palhaCai = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat(COR.palha, { rugosidade: 0.45 }), 40, { jit: 0.06, esc: [3, 0.4, 0.4] });
  const fioLeite = new Fio(scene, COR.leite, { opacidade: 0.95 });
  const fioCaldo = new Fio(scene, COR.caldo, { opacidade: 0.9 });
  const fioMist = new Fio(scene, '#f7f3ea', { opacidade: 0.95 });
  const fioCreme = new Fio(scene, '#fffaf0', { opacidade: 0.98 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const fumaca = new Nuvem(scene, 12, '#b8bcc4', { opacidade: 0.7, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plMao = pilula('LAVA A MÃO', { fundo: '#ffd23f', larg: 0.6 });
  const plNome = pilula('CREME DE GALINHA', { fundo: '#ffffff', larg: 0.86, alt: 0.16 });
  scene.add(plMao, plNome);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol01.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.05, 0]);
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 1.0, 0, o.el ?? 62, { ty: 0.47, empurra: 0.96, ...o });
  const closeTab = (t, o = {}) => P(t, add3(WD, [0, 0.05, 0]), o.d ?? 1.0, 0, o.el ?? 64, { ty: 0.47, empurra: 0.97, ...o });
  const closeMesa = (t, o = {}) => P(t, add3(TRV, [0, 0.06, 0.02]), o.d ?? 0.8, 0, o.el ?? 34, { ty: 0.5, empurra: 0.96, ...o });
  const planoMesa = (t, o = {}) => P(t, [CM[0], 1.32, 0.45], o.d ?? 3.3, 0, 6, { ty: 0.5, empurra: 0.97, ...o });
  const MEIO = (t, x = -0.4, d = 3.4, o = {}) => P(t, [x, 1.32, 0.5], d, 0, 5, { ty: 0.5, ...o });
  const cam = roteiroCamera([
    P(0, add3(TRV, [0, 0.07, 0.02]), 0.62, 0, 28, { ty: 0.5, empurra: 0.8, gira: 3 }),
    planoMesa(B.s0b),
    closePan(B.s1, { d: 1.05 }),
    closeTab(B.s2, { d: 0.85 }),
    closePan(B.s3),
    closePan(B.s4, { d: 0.8, el: 58 }),
    MEIO(B.s4b, -0.4, 3.3),
    MEIO(B.s5, -0.95, 3.2),
    closeTab(B.s6, { d: 0.85 }),
    closePan(B.s7), closePan(B.s8), closePan(B.s9), closePan(B.s10, { d: 0.85 }), closePan(B.s11),
    closeMesa(B.s12), closeMesa(B.s13, { d: 0.72 }), closeMesa(B.s14),
    planoMesa(B.s15, { d: 3.4 }),
    P(B.s16, [2.82, 0.98, -0.5], 1.0, 0, 35, { ty: 0.5, empurra: 0.95, gira: 1 }),   // close da prateleira, por cima do ombro dela
    planoMesa(B.s17, { d: 3.4 }),
    P(B.s18, [CM[0], 1.35, 0.4], 4.4, 0, 5, { ty: 0.5, tx: 0.36, empurra: 0.98 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (pos, rot, incl = 0) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.andar(0, 0); chef.corpo.rotation.set(incl, 0, 0); chef.corpo.position.x = 0; chef.g.updateMatrixWorld(true); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const olha = (alvo) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(0.06, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  const PT = (n) => PL([0, panP.topo(n) * SP, 0]);     // superfície do conteúdo da panela
  const todos = [panP.g, trav.g, cnc, p1.g, p2.g, pT.g, faca, gf1, gf2, can, leite, farinha, colher, pote.g, xic, tigC, tigF, lt, cx, pac, tigFinal, poteR.g, X1, OK1, chef.g];
  const bitsTodos = [caroco, carocoT, grumo, bolhas, cebola, cebolaTig, milho, milhoT, confMesa, confMesa2];
  /** despejar: a mão i leva o objeto (pela pega) até a posição de despejo; o bico cai sobre `alvo`.
   *  entra/sai 0..1 trazem o objeto de `fora` (dentro do quadro, do lado dela); vira 0..1 inclina até `ang`. */
  const despeja = (obj, i, alvo, entra, vira, sai, ang = 1.9, fora = [0.02, 0.08, -0.3], base = 0.5, deAbs = null) => {
    const rot = [0, 0, base * (1 - vira) + ang * vira];
    const naMao = AC.maoParaBico(obj, rot, alvo);
    obj.visible = true;
    const alvoMao = mix3(deAbs ?? add3(naMao, fora), naMao, entra * (1 - sai));
    return { alvoMao, depois: () => AC.prender(obj, chef, i, rot) };
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** conteúdo da travessa: creme (bom ou empelotado), frango e milho por cima */
  const travessa = (t, c, o = {}) => {
    trav.g.visible = true; trav.g.position.set(...c); trav.g.rotation.set(0, 0, 0);
    const y = trav.aplicar({ nivel: 0.85, cor: o.cru ? COR.cremeCru : COR.creme, brilho: o.cru ? 0.3 : 0.7 });
    const sup = add3(c, [0, y, 0]);
    if (o.caroco) carocoT.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.13, sz: 0.7, tam: 0.011 });
    frangoT.set(add3(sup, [0, 0.002, 0]), 'monte', COR.frango, o.frango ?? 12, null, 0.22);
    milhoT.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.13, sz: 0.7, tam: 0.006, nv: o.milho ?? 18 });
    return sup;
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tab.visible = true;
    for (const b of bitsTodos) b.esconder();
    frango.set([0, 0, 0], 'monte', COR.frango, 0); frangoT.set([0, 0, 0], 'monte', COR.frango, 0);
    palha.esconder(); palha2.esconder();
    for (const f of [farinhaPo, salPo, pingos, palhaCai]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    for (const f of [fioLeite, fioCaldo, fioMist, fioCreme]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    vapor.set([0, 0, 0], 0, t); fumaca.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    panP.g.position.set(...PZ); panP.setCabo(Math.PI + 1.0);
    bl.userData.acesa(1, t);
    baloes.forEach((b) => b.userData.balanca(t));
    relogio.set(12, 0); sol.visible = false;
    gel.abrir(0); poteR.set(0, 0);
    colFar.visible = false; colCreme.visible = false;
    leite.rotation.set(0, 0, 0); farinha.rotation.set(0, 0, 0);
    chef.expressao('feliz');
    let pos = CH, rot = 0, incl = 0, ma = null, mb = null, olhar = null, maoEsc = 0.72, semCorpo = false;
    const depois = [];
    const naMesa = (t < B.s1) || (t >= B.s12 && t < B.s16) || t >= B.s17;
    sombra(t >= B.s16 && t < B.s17 ? [2.8, 0.95, -0.2] : naMesa ? [1.45, 0.9, 0.5] : [-0.4, 0.95, 0.6]);
    // confete esquecido na mesa (fim da festa) e o bolo
    const fimFesta = t >= B.s13 && t < B.s14;
    bl.userData.acesa(fimFesta || t >= B.s15 ? 0 : 1, t);

    if (t < B.s0b) {
      // ============ QUADRO 0: a concha (na mão) levanta o creme com caroço da travessa; pinga de volta
      pos = CM; maoEsc = 0.6; semCorpo = true;
      const sup = travessa(t, TRV, { cru: true, caroco: true, frango: 6, milho: 8 });
      confMesa.set({ centro: add3(MS, [0, MT + 0.004, 0.05]), R: 0.45, sz: 0.6, tam: 0.006 });
      confMesa2.set({ centro: add3(MS, [0.05, MT + 0.004, 0.0]), R: 0.42, sz: 0.6, tam: 0.006 });
      const sobe = S(t, 0.0, 1.1);
      cnc.visible = true;
      const pc = add3(sup, [0.0, -0.012 + 0.11 * sobe, 0.0]);
      cnc.position.set(...pc); cnc.rotation.set(-0.35, 0.2, 0.15);
      mb = { mundo: pega(cnc, [0.02, 0.34, 0]) };
      depois.push(() => {
        prende(cnc, 1, [0.02, 0.34, 0]);
        const boca = local(cnc, [0, 0.03, 0]);
        carocoT.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.13, sz: 0.7, tam: 0.011, nv: 18 });
        caroco.set({ centro: boca, R: 0.03, sz: 0.9, tam: 0.009, nv: 8 });
        if (sobe > 0.3) pingos.set(t, 0.45, B.s0b, add3(boca, [0, -0.03, 0]), add3(sup, [0, 0.004, 0]), 0.006);
      });
      olhar = TRV;
    } else if (t < B.s1) {
      // ============ "Hoje não, bebê": ela, de chapéu de festa, balança o dedo
      pos = CM;
      travessa(t, TRV, { cru: true, caroco: true, frango: 6, milho: 8 });
      const ab = S(t, B.s0b, B.s0b + 0.3);
      mb = { local: mix3([0.3, 0.6, 0.12], [0.3 + 0.06 * Math.sin((t - B.s0b) * 14), 1.24, 0.32], ab) };
      ma = { local: [-0.3, 0.86, 0.3] };
      chef.expressao(t > T.hoje + 0.4 ? 'feliz' : 'meh');
      olhar = c.pos;
    } else if (t < B.s2) {
      // ============ frango na água fervendo (dois peitos, um de cada vez, na mão) e o sal por cima
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.8, t);
      panP.g.visible = true; panP.aplicar({ nivel: 0.62, cor: '#d6ecf2', brilho: 0.95 });
      const top = PT(0.62);
      vapor.set(top, 0.7, t, { alt: 0.22, abertura: 0.06, vel: 0.5, tam: 0.02 });
      bolhas.set({ centro: top, R: RP * 0.8, tam: 0.006, t, pulsa: true });
      const viagens = [[p1, B.s1 + 0.05, B.s1 + 0.95, [-0.035, 0, 0.01]], [p2, B.s1 + 1.15, B.s1 + 2.0, [0.04, 0, -0.02]]];
      const PEGA_P = [0, 0.012, -0.05];
      let alvo = null;
      for (const [p, a, b, off] of viagens) {
        p.g.visible = t >= a - 0.25; p.aplicar({ cozido: 0.15 * S(t, b, b + 2) });
        const repouso = add3(top, [off[0], -0.006 + 0.002 * Math.sin(t * 5 + off[0] * 50), off[2]]);
        if (t < b) {
          const k = S(t, a - 0.25, a + 0.35);
          p.g.position.set(...mix3(add3(top, [off[0] + 0.02, 0.1, -0.3]), add3(top, [off[0], 0.04, off[2]]), k)); p.g.rotation.set(0.3 * (1 - k), 0.3, 0);
          alvo = pega(p.g, PEGA_P);
          depois.push(() => prende(p.g, 1, PEGA_P));
        } else {
          const dt = t - b;
          p.g.position.set(...add3(repouso, [0, Math.max(0, 0.04 - 4.9 * dt * dt), 0])); p.g.rotation.set(0, 0.3, 0);
        }
      }
      const salK = S(t, T.sal - 0.55, T.sal - 0.25) * (1 - S(t, B.s2 - 0.35, B.s2));
      if (alvo) mb = { mundo: alvo };
      else if (salK > 0.001) {
        const esfrega = 0.006 * Math.sin(t * 22);
        mb = { mundo: mix3(add3(top, [0.03, 0.16, -0.3]), add3(top, [0.01 + esfrega, 0.17, -0.02]), salK) };
        depois.push(() => { const m = chef.mao(1); salPo.set(t, T.sal - 0.2, B.s2 - 0.3, [m.x, m.y - 0.03, m.z], add3(top, [0, 0.002, 0]), 0.0025); });
      } else mb = { mundo: add3(top, [0.03, 0.18, -0.3]) };
      olhar = PZ;
    } else if (t < B.s3) {
      // ============ parte o mais grosso (faca na mão): nada cru; dois garfos desfiam; a caneca guarda o caldo
      pos = CHT; maoEsc = 0.6; semCorpo = true;
      const desf = S(t, T.desfia - 0.05, T.guarda + 0.2);
      pT.g.visible = desf < 0.97; pT.g.position.set(...add3(WD, [-0.02, 0, 0])); pT.g.rotation.set(0, Math.PI / 2, 0); pT.g.scale.setScalar(1.45 * (1 - 0.75 * desf));
      const corta = S(t, B.s2 + 0.1, T.nada - 0.4), abre = S(t, T.nada - 0.35, T.nada + 0.1);
      pT.aplicar({ cozido: 1, partir: abre });
      frango.set(add3(WD, [-0.01, 0.002, 0]), 'monte', COR.frango, Math.round(26 * desf), null, 0.16);
      if (t < T.desfia - 0.15) {
        faca.visible = true;
        const sob = 0.03 * Math.abs(Math.sin((t - B.s2) * 8)) * (1 - S(t, T.nada - 0.6, T.nada - 0.4));
        const ponta = add3(WD, [-0.02, 0.085 + sob + 0.05 * abre, 0.0]);
        faca.position.set(...mix3(add3(ponta, [0.02, 0.1, -0.25]), ponta, S(t, B.s2, B.s2 + 0.25))); faca.rotation.set(-0.25, 0, 0.1);
        mb = { mundo: pega(faca, [0, 0.1, 0]) };
        depois.push(() => prende(faca, 1, [0, 0.1, 0]));
        okEm(add3(WD, [0.09, 0.07, 0.04]), S(t, T.nada + 0.2, T.nada + 0.5));
      } else {
        // dois garfos desfiando, depois a caneca entra com o caldo
        const raspa = (s, i) => add3(WD, [-0.02 + s * (0.012 + 0.03 * Math.abs(Math.sin((t - T.desfia) * 9 + i))), 0.045, 0.0]);
        gf1.visible = true; gf1.position.set(...raspa(-1, 0)); gf1.rotation.set(-0.35, 0, -0.35);
        ma = { mundo: pega(gf1, [0, 0.32, 0]) };
        depois.push(() => prende(gf1, 0, [0, 0.32, 0]));
        const can0 = add3(WD, [0.16, 0, 0.06]);
        if (t < T.guarda - 0.05) {
          gf2.visible = true; gf2.position.set(...raspa(1, 1.5)); gf2.rotation.set(-0.35, 0, 0.35);
          mb = { mundo: pega(gf2, [0, 0.32, 0]) };
          depois.push(() => prende(gf2, 1, [0, 0.32, 0]));
        } else {
          const vem = S(t, T.guarda - 0.05, T.guarda + 0.45);
          can.visible = true; can.position.set(...mix3(add3(can0, [0.02, 0.1, -0.3]), can0, vem)); can.rotation.set(0, Math.PI, 0);
          can.userData.liq.visible = true;
          mb = { mundo: pega(can, can.userData.pega) };
          depois.push(() => { prende(can, 1, can.userData.pega); vapor.set(local(can, [0, 0.07, 0]), 0.5 * vem, t, { alt: 0.12, abertura: 0.02, vel: 0.4, tam: 0.012 }); });
        }
      }
      olhar = WD;
    } else if (t < B.s4) {
      // ============ erro 1: o pacote de farinha (na mão) despeja tudo de uma vez no leite quente
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.6, t);
      panP.g.visible = true; panP.aplicar({ nivel: 0.4, cor: COR.leite, brilho: 0.8 });
      const top = PT(0.4);
      vapor.set(top, 0.8, t, { alt: 0.2, abertura: 0.06, vel: 0.5, tam: 0.02 });
      const entra = S(t, B.s3, B.s3 + 0.35), vira = S(t, T.farinha1 - 0.25, T.farinha1 + 0.15), sai = S(t, B.s4 - 0.55, B.s4 - 0.1);
      const d = despeja(farinha, 1, add3(top, [0.0, 0.1, 0.0]), entra, vira, sai, 2.4, [0.02, 0.1, -0.3], 0.3);
      mb = { mundo: d.alvoMao };
      depois.push(() => { d.depois(); farinhaPo.set(t, T.farinha1, T.farinha1 + 0.7, () => AC.bicoMundo(farinha), add3(top, [0, 0.004, 0]), 0.006); });
      const forma = S(t, T.farinha1 + 0.3, B.s4);
      caroco.set({ centro: add3(top, [0, 0.002, 0]), R: RP * 0.55, tam: 0.009 + 0.004 * forma, nv: Math.round(30 * forma) });
      olhar = PZ;
    } else if (t < B.s4b) {
      // ============ empelotou: caroço de farinha crua; a colher (na mão) mexe e os caroços giram
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.6, t);
      panP.g.visible = true; panP.aplicar({ nivel: 0.42, cor: COR.cremeCru, brilho: 0.25 });
      const top = PT(0.42);
      const mexe = (t - B.s4) * 2.2;
      caroco.set({ centro: add3(top, [0, 0.002, 0]), R: RP * 0.85, tam: 0.012, mexe });
      colher.visible = true;
      const cc = add3(top, [0.045 * Math.cos(mexe * 2), 0.012, 0.04 * Math.sin(mexe * 2)]);
      colher.position.set(...mix3(add3(cc, [0.02, 0.1, -0.3]), cc, S(t, B.s4, B.s4 + 0.3))); colher.rotation.set(-0.5, 0, -0.3);
      mb = { mundo: pega(colher, [0, 0.13, 0]) };
      depois.push(() => prende(colher, 1, [0, 0.13, 0]));
      xisEm(add3(top, [0, 0.1, 0.06]), S(t, T.caroco + 0.2, T.caroco + 0.5), 0.75);
      olhar = PZ;
    } else if (t < B.s5) {
      // ============ careta (p*rra): mãos na cabeça
      pos = CH;
      il.userData.setFogo(0.5, t);
      panP.g.visible = true; panP.aplicar({ nivel: 0.42, cor: COR.cremeCru, brilho: 0.25 });
      caroco.set({ centro: add3(PT(0.42), [0, 0.002, 0]), R: RP * 0.85, tam: 0.012 });
      ma = { local: [-0.18, 1.32, 0.3] }; mb = { local: [0.18, 1.32, 0.3] };
      chef.expressao('aperto');
      olhar = [-0.4, 1.7, 4];
    } else if (t < B.s6) {
      // ============ o truque (a virada): ela pega a xícara de leite frio e despeja no pote
      pos = CHT;
      pote.g.visible = true; pote.g.position.set(...WD); pote.g.scale.setScalar(1.4); pote.g.rotation.set(0, 0, 0);
      const enche = S(t, T.pote + 0.1, T.frio + 0.2);
      pote.aplicar(0.45 * enche, COR.leite, 0);
      xic.visible = true; xic.userData.agua.visible = enche < 0.97;
      posa(pos, rot);
      const mostra = local(chef.corpo, [0.3, 1.02 + 0.015 * Math.sin(t * 5), 0.4]);
      const leva = S(t, T.pote - 0.5, T.pote - 0.05), vira = S(t, T.pote - 0.05, T.pote + 0.35) * (1 - S(t, T.frio + 0.1, T.frio + 0.45)), volta = S(t, T.frio + 0.45, B.s6 - 0.15);
      const d = despeja(xic, 1, add3(WD, [0.03, 0.1, 0]), leva * (1 - volta), vira, 0, 1.6, [0, 0, 0], 0, mostra);
      mb = { mundo: d.alvoMao };
      depois.push(() => { d.depois(); fioLeite.set(t, T.pote + 0.25, T.frio, () => AC.bicoMundo(xic), add3(WD, [0, 0.04, 0]), 0.004); });
      ma = { local: [-0.3, 0.8, 0.3] };
      chef.expressao('feliz');
      olhar = t < T.pote - 0.6 ? c.pos : WD;
    } else if (t < B.s7) {
      // ============ duas colheres de farinha (colher na mão) e o garfo mexe até sumir o gruminho
      pos = CHT; maoEsc = 0.6; semCorpo = true;
      pote.g.visible = true; pote.g.position.set(...WD); pote.g.scale.setScalar(1.4); pote.g.rotation.set(0, 0, 0);
      const top = add3(WD, [0, 0.007 * 1.4 + 0.045 * 0.45 * 1.4, 0]);
      const c1 = [B.s6 + 0.05, B.s6 + 0.95], c2 = [B.s6 + 1.05, T.farinha2 + 0.45];
      const mexeT = T.mexe - 0.1;
      const amido = S(t, c1[0] + 0.5, c1[1]) * 0.6 + S(t, c2[0] + 0.5, c2[1]) * 0.4;
      const some = S(t, mexeT + 0.2, T.gruminho + 0.3);
      pote.aplicar(0.45 + 0.05 * amido, COR.leite, amido * (1 - some));
      grumo.set({ centro: add3(top, [0, 0.001, 0]), R: 0.06, tam: 0.006, nv: Math.round(14 * amido * (1 - some)), mexe: Math.max(0, t - mexeT) * 6 });
      if (t < mexeT) {
        const fase = t < c2[0] ? c1 : c2;
        const u = (t - fase[0]) / (fase[1] - fase[0]);
        const vira = S(u, 0.45, 0.75);
        const cc = mix3(add3(top, [0.02, 0.12, -0.28]), add3(top, [0.0, 0.05, 0.0]), S(u, 0, 0.4) * (1 - S(u, 0.85, 1)));
        colher.visible = true; colher.position.set(...cc); colher.rotation.set(-0.4, 0, -0.3 - 1.4 * vira);
        colFar.visible = vira < 0.5;
        mb = { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => { prende(colher, 1, [0, 0.13, 0]); if (vira > 0.2 && vira < 0.95) farinhaPo.set(t, fase[0] + 0.45 * (fase[1] - fase[0]), fase[0] + 0.8 * (fase[1] - fase[0]), local(colher, [0, 0, 0]), add3(top, [0, 0.003, 0]), 0.0035); });
      } else {
        const g = Math.max(0, t - mexeT) * 9;
        gf1.visible = true;
        const gp = add3(top, [0.025 * Math.cos(g), 0.004, 0.022 * Math.sin(g)]);
        gf1.position.set(...mix3(add3(gp, [0.02, 0.1, -0.28]), gp, S(t, mexeT, mexeT + 0.3))); gf1.rotation.set(-0.45, 0, -0.3);
        mb = { mundo: pega(gf1, [0, 0.32, 0]) };
        depois.push(() => prende(gf1, 1, [0, 0.32, 0]));
      }
      olhar = WD;
    } else if (t < B.s12) {
      // ============ na panela: refogado, mistura do pote, leite e caldo, frango e milho, fervura, desliga e creme de leite
      pos = [-0.24, 0, 0.22]; maoEsc = 0.6; semCorpo = true;
      panP.g.visible = true;
      const fogo = t < T.desliga + 0.45 ? 0.75 : 0;
      il.userData.setFogo(fogo, t);
      // nível e cor do creme ao longo das cenas
      const kMist = S(t, T.entra, T.entra + 1.6), kLeite = S(t, B.s8 + 0.2, B.s8 + 1.6), kCaldo = S(t, B.s8 + 1.8, B.s8 + 3.3);
      const kEnc = S(t, B.s10 + 0.3, T.encorpa + 0.4), kCreme = S(t, T.creme - 0.6, T.creme + 0.8);
      const nivel = 0.08 + 0.2 * kMist + 0.18 * kLeite + 0.1 * kCaldo + 0.06 * kCreme;
      const cor = kMist < 0.02 ? '#c9a04e' : new THREE.Color(COR.cremeCru).lerp(new THREE.Color(COR.creme), 0.5 * kCaldo + 0.3 * kEnc + 0.2 * kCreme).getStyle();
      panP.aplicar({ nivel, cor, brilho: kMist < 0.02 ? 0.9 : 0.35 + 0.3 * kEnc + 0.2 * kCreme });
      const top = PT(nivel);
      const mexe = Math.max(0, t - B.s7 - 1.2) * 1.4;
      // cebola e alho (da tigela) no óleo, dourando; depois boiam no creme
      const caiC = (i) => S(t, B.s7 + 0.45 + (i / 34) * 0.5, B.s7 + 0.7 + (i / 34) * 0.5);
      cebola.set({ centro: add3(top, [0, 0.001, 0]), R: RP * 0.7, tam: 0.006, queda: caiC, mexe, cor: new THREE.Color(COR.cebola).lerp(new THREE.Color('#e7b866'), S(t, B.s7 + 1.0, T.entra)).getStyle(), afunda: kMist, hq: 0.14 });
      // frango e milho (cena 9)
      const caiF = (i) => S(t, B.s9 + 0.45 + (i / 30) * 0.5, B.s9 + 0.75 + (i / 30) * 0.5);
      const caiM = (i) => S(t, T.milho - 0.15 + (i / 40) * 0.5, T.milho + 0.1 + (i / 40) * 0.5);
      if (t >= B.s9) {
        frango.set(add3(top, [0, 0.0, 0]), 'monte', COR.frango, 26, caiF, RP * 1.3, 0.14);
        milho.set({ centro: add3(top, [0, 0.001, 0]), R: RP * 0.8, tam: 0.006, queda: caiM, mexe, hq: 0.14 });
      }
      if (t >= B.s10 && t < T.desliga + 0.5) bolhas.set({ centro: add3(top, [0, 0.001, 0]), R: RP * 0.75, tam: 0.006 + 0.003 * kEnc, t, pulsa: true });
      vapor.set(top, 0.5, t, { alt: 0.18, abertura: 0.06, vel: 0.45, tam: 0.018 });
      // mão esquerda: a colher mexendo sem parar (a partir da mistura)
      const comColher = t >= T.entra - 0.3;
      if (comColher) {
        const ent = S(t, T.entra - 0.3, T.entra);
        const ang = (t - T.entra) * 4.5;
        let cc = add3(top, [-0.01 + 0.035 * Math.cos(ang), 0.012, 0.03 * Math.sin(ang)]);
        const levanta = S(t, T.encorpa - 0.4, T.encorpa) * (1 - S(t, B.s11 - 0.3, B.s11));
        cc = mix3(cc, add3(top, [-0.04, 0.09, 0.02]), levanta);
        colher.visible = true; colher.position.set(...mix3(add3(cc, [-0.04, 0.1, -0.3]), cc, ent)); colher.rotation.set(-0.5 - 0.6 * levanta, 0, 0.5);
        colCreme.visible = levanta > 0.3;
        ma = { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => prende(colher, 0, [0, 0.13, 0]));
      }
      // mão direita: cada coisa entra na mão e sai
      const acima = add3(top, [0.02, 0.11, 0]);
      const janela3 = (a, b) => ({ entra: S(t, a - 0.3, a), sai: S(t, b, b + 0.3), on: t >= a - 0.3 && t < b + 0.3 });
      const jT = janela3(B.s7 + 0.1, B.s7 + 1.3), jP = janela3(T.entra - 0.1, T.entra + 1.7);
      const jX = janela3(B.s8 + 0.1, B.s8 + 1.7), jC = janela3(B.s8 + 1.95, B.s8 + 3.4);
      const jF = janela3(B.s9 + 0.15, B.s9 + 1.15), jL = janela3(T.milho - 0.35, T.milho + 0.75);
      const jB = janela3(T.desliga - 0.05, T.desliga + 0.6), jK = janela3(T.creme - 0.75, T.creme + 0.5);
      if (jT.on) {
        const vira = S(t, B.s7 + 0.3, B.s7 + 0.6);
        tigC.visible = true; tigC.position.set(...mix3(add3(acima, [0.04, 0.03, -0.3]), add3(acima, [0.05, 0.02, -0.02]), jT.entra * (1 - jT.sai))); tigC.rotation.set(0, 0, 1.6 * vira * (1 - jT.sai));
        mb = { mundo: pega(tigC, [0.03, 0.075, -0.09]) };
        depois.push(() => { prende(tigC, 1, [0.03, 0.075, -0.09]); if (vira < 0.3) cebolaTig.set({ centro: local(tigC, [0, 0.012, 0]), R: 0.05, tam: 0.006 }); });
      } else if (jP.on) {
        const vira = S(t, T.entra, T.entra + 0.4) * (1 - S(t, T.entra + 1.4, T.entra + 1.7));
        pote.g.visible = true; pote.g.scale.setScalar(1.2);
        pote.g.position.set(...mix3(add3(acima, [0.03, 0.04, -0.32]), add3(acima, [0.07, 0.03, -0.1]), jP.entra * (1 - jP.sai))); pote.g.rotation.set(1.25 * vira, 0, 0);
        pote.aplicar(0.5 * (1 - S(t, T.entra + 0.3, T.entra + 1.5)), COR.leite, 0);
        mb = { mundo: pega(pote.g, [0, 0.06, -0.075]) };
        depois.push(() => { prende(pote.g, 1, [0, 0.06, -0.075]); fioMist.set(t, T.entra + 0.25, T.entra + 1.45, () => local(pote.g, [0, 0.055, 0.07]), add3(top, [0, 0.003, 0]), 0.0045); });
      } else if (jX.on) {
        const vira = S(t, B.s8 + 0.25, B.s8 + 0.55) * (1 - S(t, B.s8 + 1.4, B.s8 + 1.7));
        const d = despeja(xic, 1, add3(top, [0.04, 0.09, 0]), jX.entra, vira, jX.sai, 1.6);
        xic.userData.agua.visible = kLeite < 0.95;
        mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); fioLeite.set(t, B.s8 + 0.45, B.s8 + 1.45, () => AC.bicoMundo(xic), add3(top, [0, 0.003, 0]), 0.0045); });
      } else if (jC.on) {
        const vira = S(t, B.s8 + 2.1, B.s8 + 2.4) * (1 - S(t, B.s8 + 3.1, B.s8 + 3.4));
        const d = despeja(can, 1, add3(top, [0.04, 0.09, 0]), jC.entra, vira, jC.sai, 1.6);
        can.userData.liq.visible = kCaldo < 0.95;
        mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); fioCaldo.set(t, B.s8 + 2.3, B.s8 + 3.15, () => AC.bicoMundo(can), add3(top, [0, 0.003, 0]), 0.0045); });
      } else if (jF.on) {
        const vira = S(t, B.s9 + 0.25, B.s9 + 0.55);
        tigF.visible = true; tigF.position.set(...mix3(add3(acima, [0.04, 0.03, -0.3]), add3(acima, [0.05, 0.02, -0.02]), jF.entra * (1 - jF.sai))); tigF.rotation.set(0, 0, 1.6 * vira * (1 - jF.sai));
        mb = { mundo: pega(tigF, [0.03, 0.075, -0.09]) };
        depois.push(() => { prende(tigF, 1, [0.03, 0.075, -0.09]); if (vira < 0.3) frangoT.set(local(tigF, [0, 0.012, 0]), 'monte', COR.frango, 12, null, 0.11); });
      } else if (jL.on) {
        const vira = S(t, T.milho - 0.25, T.milho + 0.05) * (1 - S(t, T.milho + 0.5, T.milho + 0.75));
        const d = despeja(lt, 1, add3(top, [0.03, 0.1, 0]), jL.entra, vira, jL.sai, 2.1, [0.02, 0.08, -0.3], 0);
        mb = { mundo: d.alvoMao };
        depois.push(() => d.depois());
      } else if (jB.on) {
        const gira = S(t, T.desliga + 0.15, T.desliga + 0.45);
        const ap = add3(BOTAO, [0.012 * gira, 0.035, 0.01 * gira]);
        mb = { mundo: mix3(add3(ap, [0.02, 0.1, -0.3]), ap, jB.entra * (1 - jB.sai)) };
      } else if (jK.on) {
        const vira = S(t, T.creme - 0.55, T.creme - 0.25) * (1 - S(t, T.creme + 0.2, T.creme + 0.5));
        const d = despeja(cx, 1, add3(top, [0.03, 0.08, 0]), jK.entra, vira, jK.sai, 2.0);
        mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); fioCreme.set(t, T.creme - 0.35, T.creme + 0.25, () => AC.bicoMundo(cx), add3(top, [0, 0.003, 0]), 0.0055); });
      }
      olhar = PZ;
    } else if (t < B.s13) {
      // ============ erro 2: o pacote de batata palha (na mão) cobre a travessa antes da festa
      pos = CM; maoEsc = 0.6; semCorpo = true;
      const sup = travessa(t, TRV);
      const entra = S(t, B.s12, B.s12 + 0.35), vira = S(t, B.s12 + 0.4, B.s12 + 0.75) * (1 - S(t, T.festa + 0.2, T.festa + 0.5)), sai = S(t, T.festa + 0.5, B.s13 - 0.05);
      const d = despeja(pac, 1, add3(sup, [0.02, 0.1, 0]), entra, vira, sai, 2.2);
      mb = { mundo: d.alvoMao };
      const caiP = (i) => S(t, B.s12 + 0.6 + (i / 150) * 1.4, B.s12 + 0.85 + (i / 150) * 1.4);
      depois.push(() => { d.depois(); palhaCai.set(t, B.s12 + 0.55, B.s12 + 1.9, () => AC.bicoMundo(pac), add3(sup, [0, 0.01, 0]), 0.0035); });
      palha.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.12, queda: caiP, hq: 0.12 });
      olhar = TRV;
    } else if (t < B.s14) {
      // ============ acabou o parabéns: velas apagadas (fumacinha), batata palha murcha (papa); a colher afunda
      pos = CM; maoEsc = 0.6; semCorpo = true;
      const sup = travessa(t, TRV);
      palha.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.12, mole: 1 });
      for (const pv of bl.userData.pavios) fumaca.set(local(bl, add3(pv, [0, -0.01, 0])), 0.8, t, { alt: 0.14, abertura: 0.01, vel: 0.25, tam: 0.008 });
      confMesa.set({ centro: add3(MS, [0, MT + 0.004, 0.05]), R: 0.45, sz: 0.6, tam: 0.006 });
      confMesa2.set({ centro: add3(MS, [0.05, MT + 0.004, 0.0]), R: 0.42, sz: 0.6, tam: 0.006 });
      const afunda = S(t, B.s13 + 0.3, T.papa + 0.2);
      colher.visible = true;
      const cc = add3(sup, [0.02, 0.07 - 0.075 * afunda, 0.0]);
      colher.position.set(...mix3(add3(cc, [0.02, 0.1, -0.3]), cc, S(t, B.s13, B.s13 + 0.3))); colher.rotation.set(-0.3, 0, -0.2);
      mb = { mundo: pega(colher, [0, 0.13, 0]) };
      depois.push(() => prende(colher, 1, [0, 0.13, 0]));
      xisEm(add3(sup, [0, 0.12, 0.05]), S(t, T.papa + 0.15, T.papa + 0.45), 0.9);
      olhar = TRV;
    } else if (t < B.s15) {
      // ============ batata palha só na hora de servir: o pacote (na mão) solta a palha crocante
      pos = CM; maoEsc = 0.6; semCorpo = true;
      const sup = travessa(t, TRV);
      const entra = S(t, B.s14, B.s14 + 0.3), vira = S(t, B.s14 + 0.3, B.s14 + 0.6) * (1 - S(t, T.servir - 0.1, T.servir + 0.2)), sai = S(t, T.servir + 0.2, B.s15 - 0.05);
      const d = despeja(pac, 1, add3(sup, [0.02, 0.1, 0]), entra, vira, sai, 2.2);
      mb = { mundo: d.alvoMao };
      const caiP = (i) => S(t, B.s14 + 0.5 + (i / 150) * 1.2, B.s14 + 0.72 + (i / 150) * 1.2);
      depois.push(() => { d.depois(); palhaCai.set(t, B.s14 + 0.45, B.s14 + 1.6, () => AC.bicoMundo(pac), add3(sup, [0, 0.01, 0]), 0.0035); });
      palha.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.12, queda: caiP, hq: 0.12 });
      okEm(add3(sup, [0.1, 0.11, 0.05]), S(t, T.servir + 0.1, T.servir + 0.4));
      olhar = TRV;
    } else if (t < B.s16) {
      // ============ na mesa no máximo duas horas (o relógio corre), no calorão uma (o sol aparece e volta pra 1)
      pos = CM;
      const sup = travessa(t, TRV);
      palha.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.12 });
      const corre = S(t, B.s15 + 0.2, T.horas + 0.2), volta = S(t, T.calorao + 0.1, T.calorao + 0.7);
      relogio.set(12 + 2 * corre - volta, 0);
      sol.visible = t > T.calorao - 0.1; sol.scale.setScalar(Math.max(0.001, pop(t, T.calorao - 0.1, 0.4))); sol.rotation.z = t * 0.6;
      const aponta = S(t, B.s15 + 0.1, B.s15 + 0.5);
      mb = { local: mix3([0.3, 0.6, 0.12], [0.4, 1.42, 0.2], aponta) };
      ma = { local: [-0.3, 0.8, 0.3] };
      chef.expressao('feliz');
      olhar = [1.98, 2.1, -0.6];
    } else if (t < B.s17) {
      // ============ sobrou: pote raso (nas duas mãos) vai pra geladeira aberta
      pos = CG; rot = RG; maoEsc = 0.6; semCorpo = true;
      gel.abrir(0.68);
      poteR.g.visible = true; poteR.set(0, 0); poteR.tampa.visible = false;
      const vai = S(t, B.s16 + 0.2, T.geladeira + 0.3);
      posa(pos, rot);
      const pp = mix3(local(chef.corpo, [0, 0.76, 0.3]), add3(GL, [0.0, 0.956, 0.06]), vai);
      pp[1] += 0.05 * Math.sin(Math.PI * vai);
      poteR.g.position.set(...pp); poteR.g.rotation.set(0, RG - Math.PI, 0); poteR.g.scale.setScalar(0.85);
      ma = { mundo: pega(poteR.g, [0.13, 0.03, 0.08]) };
      mb = { mundo: pega(poteR.g, [-0.13, 0.03, 0.08]) };
      if (vai > 0.97) { ma = { mundo: mix3(ma.mundo, local(chef.corpo, [-0.3, 0.62, 0.15]), S(t, T.geladeira + 0.3, T.geladeira + 0.7)) }; mb = { mundo: mix3(mb.mundo, local(chef.corpo, [0.3, 0.62, 0.15]), S(t, T.geladeira + 0.3, T.geladeira + 0.7)) }; }
      chef.expressao('feliz');
      olhar = add3(GL, [-0.08, 0.95, 0.1]);
    } else {
      // ============ Parabéns (quadro final CREME DE GALINHA) e a capa do Vol. 01
      pos = CM;
      const sup = travessa(t, TRV);
      palha.set({ centro: add3(sup, [0, 0.002, 0]), R: 0.12 });
      if (t < B.s18) {
        // a tigela na mão esquerda e a colherada na direita; depois comemora
        tigFinal.visible = true;
        posa(pos, rot);
        tigFinal.position.set(...local(chef.corpo, [-0.16, 0.86, 0.36])); tigFinal.rotation.set(0, 0, 0); tigFinal.scale.setScalar(0.9);
        const PEGA_T = [-0.085, 0.07, 0];
        ma = { mundo: pega(tigFinal, PEGA_T) };
        const leva = S(t, B.s17 + 0.15, T.agora - 0.2) * (1 - S(t, T.agora - 0.1, T.agora + 0.3));
        const festaK = S(t, T.agora + 0.2, T.agora + 0.6);
        colher.visible = festaK < 0.5;
        const boca = local(chef.corpo, [0.06, 1.15, 0.36]);
        const cc = mix3(local(tigFinal, [0, 0.07, 0]), boca, leva);
        colher.position.set(...cc); colher.rotation.set(-0.3 + 1.2 * leva, 0, -0.4);
        colCreme.visible = true;
        mb = festaK > 0.01 ? { local: mix3([0.25, 1.0, 0.36], [0.42, 1.4 + 0.04 * Math.sin(t * 9), 0.15], festaK) } : { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => {
          prende(tigFinal, 0, PEGA_T);
          const tc = local(tigFinal, [0, 0.064, 0]);
          palha2.set({ centro: tc, R: 0.05, sx: 1, sz: 1, alt: 0.012 });
          if (festaK <= 0.01) prende(colher, 1, [0, 0.13, 0]);
        });
        if (t > T.agora) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.2, t);
        chef.expressao(leva > 0.7 ? 'aperto' : 'feliz');
        olhar = leva > 0.3 ? local(tigFinal, [0, 0, 0]) : c.pos;
      } else {
        rot = 0.1;
        const aponta = S(t, B.s18 + 0.1, B.s18 + 0.6);
        posa(pos, rot);
        mb = { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), add3(CM, [0.42, 1.45 + 0.015 * Math.sin(t * 3), 0.42]), aponta) };
        ma = { local: [-0.3, 0.8, 0.3] };
        chef.expressao('feliz');
        olhar = add3(CM, [1.5, 1.6, 3]);
      }
    }

    // a Cozinheira
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    chef.g.visible = true;
    posa(pos, rot, incl);
    if (olhar) olha(olhar); else chef.cab.g.rotation.set(0, 0, 0);
    chef.maos({ a: ma, b: mb });
    corpoVis(!semCorpo);
    const fino = maoEsc < 0.7 ? 0.72 : 1;
    chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    for (const f of depois) f();
    // placas: LAVA A MÃO (frango cru), o nome do prato no Parabéns e a capa
    tela.janela(plMao, t, B.s1 + 0.3, B.s2 - 0.2, 0.5, 0.13, 0.6, plMao.userData.larg, 0.3);
    tela.janela(plNome, t, T.parabens + 0.05, B.s18 - 0.05, 0.5, 0.115, 0.86, plNome.userData.larg, 0.3);
    const kc = t < T.tem + 0.15 ? 0 : pop(t, T.tem + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.79, 0.38, 0.3, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
