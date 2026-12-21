// Culinária, Ep. 58: yakisoba (linha A, receita). Vídeo 100% 3D.
// Cena 0 (0 a ATRASO_VOZ s): na barraquinha, o velho (brasileiro genérico: boné, avental, bigode, sem caricatura)
// leva o prato empapado com a mão e o solta no balcão na frente da Cozinheira, que se inclina para olhar (mãos no
// balcão). A fala dele é o voz-velho.mp3 (mixar.sh). Depois a Bea.
// Regra de contato (BOSS, 18/11): todo objeto na mão segue a mão JÁ RESOLVIDA (alvo -> IK -> objeto preso à
// mão pelo ponto de pega), orientado pelo cabo/gargalo, sem flutuar nem atravessar balcão; nada aparece do nada
// (o que entra em quadro entra na mão). Comida ruim: macarrão pálido, quebrado e grudado em bolo, legume murcho
// escuro, carne cinza, poça de caldo aguado e manchas de óleo. Comida boa: fios soltos e brilhantes, cores vivas.
// Regras de 17/11 e 18/11: sem moldura/inset, legenda a 80% ("porra" sai "p*rra"), fecho com a capa do Vol. 01
// no lado oposto ao dela, sem preço. Os tempos das palavras ganham +ATRASO_VOZ aqui (uma vez).
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem, Jato } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, SX, escorredor, garfo } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, Frigideira55, tigela } from './pecas55.js';
import { capaApostila, Panela56, PratoBrig } from './pecas56.js';
import { Tiras, TiraPartida, PecaCarne, pinca, geoTira, matsTira, COR as C57 } from './pecas57.js';
import { Velho, barraquinha, Macarrao, Legumes, garrafaShoyu, PoteMolho, Manchas, xicara, COR } from './pecas58.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['ea', 'sobra', 'tudo', 'junto', 'sem', 'parte', 'crua', 'prova', 'link', 'bio'],
};

export const ATRASO_VOZ = 2.0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);
const COR_BOA = '#9a5a26';

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    isso: q('Isso'), sobra: q('sobra'), seu: q('seu'), porra: q('porra'), vem: q('Vem'), verdade: q('verdade'),
    mas: q('Mas tu'), jogou: q('jogou'), junto: q('tudo junto'), pequena: q('pequena'), esfriou: q('Esfriou'), soltou: q('soltou'), legume: q('legume'), carne1: q('carne cinza'), cinza: q('cinza'),
    entao: q('Então'), larga: q('larga'), alto: q('fogo alto'), macarrao: q('Macarrão firme'), meio: q('meio'), termina: q('termina'),
    escorre: q('Escorre'), fio: q('fio de'), tabua: q('Tábua'), crua: q('carne crua'), longe: q('longe'), legumes: q('legumes'),
    lava: q('Lava'), carneNao: q('e a carne'), seLava: q('se lava'), carneEm: q('Carne em'), pouca: q('pouca'),
    doura: q('Doura'), parte: q('parte a'), semParte: q('sem parte'), jaSai: q('já sai'),
    cenoura: q('Cenoura'), depois: q('depois'), cebola: q('cebola'), brocolis: q('brócolis'), repolho: q('Repolho'),
    molho: q('Molho'), tres: q('três'), shoyu: q('shoyu'), meia: q('meia'), agua: q('água', 2), umaCol: q('uma colher'), amido: q('amido'),
    salga: q('Shoyu salga'), pouco: q('pouco'), prova: q('prova'), volta: q('Volta'), mexe: q('mexe'), brilhar: q('brilhar'),
    parabens: q('Parabéns'), agora: q('Agora'), tem: q('Tem mais'), link: q('Link'),
  };
  const B = {
    s1: ATRASO_VOZ, s1b: T.seu - 0.12, s2: T.vem - 0.12, s3: T.mas - 0.12, s4: T.esfriou - 0.12, s5: T.entao - 0.12, s6: T.macarrao - 0.12, s7: T.escorre - 0.15,
    s8: T.tabua - 0.12, s9: T.lava - 0.12, s10: T.carneEm - 0.12, s11: T.doura - 0.12, s12: T.cenoura - 0.12,
    s14: T.molho - 0.12, s15: T.salga - 0.12, s16: T.volta - 0.12, s17: T.parabens - 0.12, s18: T.tem - 0.12,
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
  const W2 = [-0.58, TOPO, 0.78];
  const tab2 = tabua(0.26, 0.24); tab2.position.set(...W2); scene.add(tab2);
  tab2.children[0].material = mat('#7cc46b', { rugosidade: 0.7 });
  const WD2 = add3(W2, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CH = [-0.4, 0, 0.2], CHT = [-0.95, 0, 0.2];   // na frente do fogão / na frente da tábua
  const velho = new Velho(); velho.g.scale.setScalar(1.18); velho.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(velho.g);
  const VK = [-1.12, 0, 0.22];

  // ---------------------------------------------------------------- mundo: barraquinha (longe da cozinha)
  const ST = [40, 0, 0];
  const barra = barraquinha(); barra.position.set(...ST); scene.add(barra);
  const SL = (p) => add3(ST, p);
  const BALC = barra.userData.balcao;
  const VB = SL([-0.05, 0, -0.5]), VROT = 0.25;     // velho atrás do balcão
  const CB = SL([0.98, 0, 0.12]), CROT = -0.85;     // Cozinheira na ponta direita do balcão, virada para o prato
  const PR0 = SL([0.42, BALC, 0.1]);               // onde o prato pousa

  // ---------------------------------------------------------------- objetos
  const frig = new Frigideira55(); frig.g.scale.set(1.3, 1, 1.3); scene.add(frig.g);
  const RF = frig.R * 1.3;
  const panP = new Panela56(); scene.add(panP.g);
  const prato = new PratoBrig(); prato.monte.visible = false; scene.add(prato.g);       // o prato ruim do velho
  const pratoV = new PratoBrig(); pratoV.monte.visible = false; scene.add(pratoV.g);    // o yakisoba bom, servido
  const pratoM = new PratoBrig(); pratoM.monte.visible = false; scene.add(pratoM.g);    // tiras douradas (volta na panela)
  const poca = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7d5a36', roughness: 0.06, transparent: true, opacity: 0.88 })); scene.add(poca);
  const gf = garfo(); gf.scale.setScalar(0.75); scene.add(gf);
  const pc = pinca(); scene.add(pc);
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const escR = escorredor(); const esc = escR.g; if (escR.monte) escR.monte.visible = false; scene.add(esc);
  const oleo = AC.garrafaOleo(); scene.add(oleo);
  const shoyu = garrafaShoyu(); scene.add(shoyu);
  shoyu.userData.pega = [0.03, 0.08, 0];
  const xic = xicara(); xic.scale.setScalar(1.15); scene.add(xic);
  const pote = new PoteMolho(); scene.add(pote.g);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const amidoCol = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }), [0, 0.002, 0], undefined, [0.017, 0.012, 0.022]);
  colher.add(amidoCol);
  const espat = AC.espatula(); espat.scale.setScalar(1.3); scene.add(espat);
  const bowlT = tigela('#e9eef2'); bowlT.scale.setScalar(1.3); scene.add(bowlT);     // tigela com tudo junto (o erro)
  const bowlV = tigela('#7cc46b'); bowlV.scale.setScalar(1.0); scene.add(bowlV);     // tigela dos legumes
  const carneT = new PecaCarne(0.15, 0.022, 0.075, 7); scene.add(carneT.g);           // carne crua na tábua
  const carneP = new PecaCarne(0.1, 0.02, 0.06, 4); scene.add(carneP.g);              // carne crua na pia
  const tiraT = new THREE.Mesh(geoTira(0.046, 0.014, 0.007, 91), matsTira()); scene.add(tiraT);   // uma tira na pinça
  tiraT.material.tom(C57.crua, 0.45);
  const massa = new Macarrao(scene, 90);
  const massa2 = new Macarrao(scene, 40);   // fios pendurados (garfo / pinça) ou na tigela
  const tiras = new Tiras(scene, 24);
  const tirasPrato = new Tiras(scene, 10);
  const partida = new TiraPartida(); scene.add(partida.g);
  const manchas = new Manchas(scene, 10);
  const cenoura = new Legumes(scene, 'cenoura', 16), brocolis = new Legumes(scene, 'brocolis', 14), cebola = new Legumes(scene, 'cebola', 16), repolho = new Legumes(scene, 'repolho', 18);
  const amidoPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 1 }), 30, { jit: 0.02 });
  const pingos = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#6e4f30', { rugosidade: 0.1 }), 10, { jit: 0.012 });
  const agua = new Jato(scene, '#9fd8f5');
  const fioShoyu = new Fio(scene, COR.shoyu, { opacidade: 0.95 });
  const fioAgua = new Fio(scene, '#9fd8f5', { opacidade: 0.75 });
  const fioOleo = new Fio(scene, '#f2c43a', { opacidade: 0.9 });
  const fioMolho = new Fio(scene, COR.molho, { opacidade: 0.95 });
  const espuma = new Nuvem(scene, 14, '#ffffff', { opacidade: 0.9, ordem: 9 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plTabua = pilula('TÁBUA SEPARADA', { fundo: '#ffd23f', larg: 0.74 });
  scene.add(plTabua);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol01.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.02, 0]);
  const MEIO = (t, x = -0.4, d = 3.9, o = {}) => P(t, [x, 1.32, 0.5], d, 0, 5, { ty: 0.5, ...o });
  const PIA = [SX, 1.0, -0.62];
  const BARRA = (t, d = 4.8, o = {}) => P(t, SL([0.44, 1.2, 0.02]), d, -14, 12, { ty: 0.5, ...o });
  globalThis.__diagBraco = true; chef.nome = 'cozinheira';
  const cam = roteiroCamera([
    BARRA(0, 4.8, { empurra: 0.93, gira: 2 }),
    P(B.s1, add3(PR0, [0.02, 0.03, 0.02]), 0.68, -90, 70, { ty: 0.52, empurra: 0.93 }),
    BARRA(B.s1b, 4.3, { empurra: 0.97 }),
    MEIO(B.s2, -0.4, 3.6),
    P(B.s3, add3(PC, [0, 0.08, 0]), 1.15, 0, 52, { ty: 0.5, empurra: 0.97 }),
    P(B.s4, add3(PC, [0, 0.05, 0]), 0.62, 0, 50, { ty: 0.5, empurra: 0.9 }),
    MEIO(B.s5, -0.25, 3.6),
    P(B.s6, add3(PC, [0, 0.12, 0]), 1.0, 0, 36, { ty: 0.5, empurra: 0.97 }),
    P(B.s7, add3(WD, [0, 0.05, 0]), 1.0, 0, 66, { ty: 0.47, empurra: 0.97 }),
    P(B.s8, [-0.77, TOPO, 0.77], 1.45, 0, 64, { ty: 0.47, empurra: 0.97 }),
    P(B.s9, add3(PIA, [0.1, 0.0, 0.02]), 0.95, 80, 30, { ty: 0.45, empurra: 0.97 }),
    P(B.s10, PC, 1.15, 0, 62, { ty: 0.47, empurra: 0.97 }),
    P(B.s11, add3(PC, [0, -0.005, 0]), 0.62, 0, 62, { ty: 0.47, empurra: 0.96 }),
    P(T.parte - 0.25, add3(PC, [0, -0.005, 0]), 0.46, 0, 60, { ty: 0.47, empurra: 0.97 }),
    P(B.s12, PC, 1.1, 0, 62, { ty: 0.47, empurra: 0.96 }),
    P(B.s14, add3(WD, [0, 0.06, 0]), 1.0, 0, 66, { ty: 0.47, empurra: 0.97 }),
    MEIO(B.s15, -0.25, 3.6),
    P(B.s16, add3(PC, [-0.07, 0, 0]), 1.25, 0, 62, { ty: 0.47, empurra: 0.97 }),
    MEIO(B.s17, -0.78, 3.9),
    P(B.s18, [-0.65, 1.4, 0.5], 5.8, 0, 5, { ty: 0.5, tx: 0.42, empurra: 0.98 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  /** pose do boneco já aplicada (para calcular pontos locais antes do IK) */
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  /** ponto de pega do objeto no mundo (com a pose atual do objeto) */
  const pega = (obj, p) => local(obj, p);
  /** move o objeto para o ponto de pega cair na mão i JÁ RESOLVIDA */
  const prende = (obj, quem, i, p) => { const g = new THREE.Vector3(...local(obj, p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const pegaFrig = () => frig.cabo.localToWorld(V.set(0, 0.012, frig.R + 0.17)).toArray();
  const prendeFrig = (quem, i) => { const g = new THREE.Vector3(...pegaFrig()); const m = quem.mao(i); frig.g.position.add(m.sub(g)); frig.g.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  /** nos closes de mão o corpo fica fora do quadro: some tronco, cabeça e pernas; ficam os braços */
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const olha = (who, alvo, maxBaixo = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxBaixo, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  const todos = [tab, tab2, frig.g, panP.g, prato.g, pratoV.g, pratoM.g, poca, gf, pc, faca, esc, oleo, shoyu, xic, pote.g, colher, espat, bowlT, bowlV, carneT.g, carneP.g, tiraT, partida.g, X1, OK1, velho.g, chef.g];
  /** o prato ruim: macarrão pálido quebrado e grudado em bolo, legume murcho escuro, carne cinza, poça e óleo */
  const pratoRuim = (t, pp, dy = 0) => {
    prato.g.visible = true; prato.g.position.set(...pp); prato.g.rotation.set(0, 0, 0); prato.g.scale.setScalar(0.9);
    poca.visible = true; poca.position.set(...add3(pp, [0.004, 0.0115, -0.003])); poca.scale.set(0.094, 1, 0.088);
    manchas.set(t, add3(pp, [0, 0.0125, 0]), 0.085, 1);
    const c = add3(pp, [0, 0.011 + dy, 0]);
    massa.set(t, { centro: c, R: 0.07, alt: 0.03, cor: COR.massaEmpapada, brilho: 0.04, quebra: 0.75, bolo: 0.85, blocoDesloca: [0, 0, 0] });
    brocolis.hq = 0.25; cenoura.hq = 0.25;
    brocolis.set(t, add3(c, [0, 0.012, 0]), 0.05, null, 1, 0, 5);
    cenoura.set(t, add3(c, [0, 0.016, 0]), 0.05, null, 1, 0.8, 6);
    tirasPrato.set(add3(c, [0, 0.014, 0]), 'monte', C57.cinza, 5, null, 0.09);
  };
  /** o yakisoba bom no prato */
  const pratoBom = (t, pp) => {
    pratoV.g.visible = true; pratoV.g.position.set(...pp); pratoV.g.rotation.set(0, 0, 0); pratoV.g.scale.setScalar(0.85);
    const c = add3(pp, [0, 0.01, 0]);
    massa.set(t, { centro: c, R: 0.075, alt: 0.035, cor: COR_BOA, brilho: 1, nv: 70 });
    cenoura.hq = 0.25; brocolis.hq = 0.25;
    cenoura.set(t, add3(c, [0, 0.022, 0]), 0.06, null, 0, 0.3, 7); brocolis.set(t, add3(c, [0, 0.026, 0]), 0.055, null, 0, 0.5, 5);
    tirasPrato.set(add3(c, [0, 0.026, 0]), 'monte', C57.dourada, 5, null, 0.09);
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    globalThis.__t = t;
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tab.visible = true; tab2.visible = true;
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    massa.esconder(); massa2.esconder();
    tiras.set([0, 0, 0], 'monte', C57.crua, 0); tirasPrato.set([0, 0, 0], 'monte', C57.dourada, 0);
    for (const l of [cenoura, brocolis, cebola, repolho]) { l.esconder(); l.hq = 0.25; }
    manchas.set(t, [0, 0, 0], 0.1, 0);
    amidoPo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003); pingos.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    agua.set([0, 0, 0], [0, 0, 0], 0.01, 0, t);
    for (const f of [fioShoyu, fioAgua, fioOleo, fioMolho]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    espuma.set([0, 0, 0], 0, t); vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    frig.g.position.set(...PZ); frig.g.rotation.set(0, 0, 0); frig.setCabo(2.5);
    frig.setOleo(0); frig.setBolhas(t, []); frig.mOleo.color.set('#f2c43a'); frig.mOleo.opacity = 0.62;
    panP.g.rotation.set(0, 0, 0); panP.setCabo(Math.PI + 1.0);
    chef.expressao('feliz'); velho.expressao('feliz');
    let ma = null, mb = null, olhar = null, comChef = false, maoEsc = 0.72, semCorpo = false;
    let vel = null;        // { ma, mb, olhar } (o velho já posado)
    const depois = [];     // ações depois do IK (objetos presos à mão)
    const naBarra = t < B.s2;
    sombra(naBarra ? SL([0.3, 0.95, 0]) : [-0.4, 0.95, 0.6]);

    if (t < B.s1) {
      // ============ CENA 0: o velho leva o prato e solta no balcão; ela se inclina para olhar (mãos no balcão)
      comChef = true;
      const incl = 0.3 * S(t, 1.05, 1.55);
      posa(chef, CB, CROT, incl);
      posa(velho, VB, VROT);
      const SOLTA = 1.0;
      const PEGA_V = [-0.11, 0.022, -0.05];
      let pp;
      if (t < SOLTA) {
        const k = S(t, 0.1, SOLTA);
        pp = mix3(SL([0.18, 1.17, -0.14]), add3(PR0, [0, 0.025, 0]), k);
        pp[1] += 0.03 * Math.sin(Math.PI * k);
        prato.g.position.set(...pp); prato.g.scale.setScalar(0.9); prato.g.updateMatrixWorld(true);
        vel = { ma: null, mb: { mundo: pega(prato.g, PEGA_V) }, olhar: local(chef.cab.g, [0, 0, 0.3]) };
        depois.push(() => { prende(prato.g, velho, 1, PEGA_V); pratoRuim(t, prato.g.position.toArray()); });
      } else {
        const dt = t - SOLTA;
        const queda = 0.025 - 4.9 * dt * dt;
        const pulo = dt > 0.072 ? 0.004 * Math.abs(Math.sin((dt - 0.072) * 26)) * Math.exp(-(dt - 0.072) * 14) : 0;
        pp = add3(PR0, [0, Math.max(0, queda) + pulo, 0]);
        pratoRuim(t, pp);
        const solto = local(velho.corpo, [0.22, 0.84, 0.32]);
        vel = { ma: null, mb: { mundo: mix3(add3(PR0, [-0.11, 0.05, -0.06]), solto, S(t, SOLTA, SOLTA + 0.5)) }, olhar: local(chef.cab.g, [0, 0, 0.3]) };
      }
      const apoio = S(t, 1.05, 1.55);
      ma = { mundo: mix3(local(chef.corpo, [-0.3, 0.55, 0.1]), SL([0.6, BALC + 0.012, -0.04]), apoio) };
      mb = { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.1]), SL([0.66, BALC + 0.012, 0.25]), apoio) };
      chef.expressao(t > SOLTA + 0.2 ? 'meh' : 'feliz');
      olhar = PR0;
    } else if (t < B.s1b) {
      // ============ 1a. "ea que sobra": o garfo na mão dela levanta o bolo grudado, que despenca na poça
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CB, CROT, 0.08);
      ma = { mundo: SL([0.6, BALC + 0.012, -0.04]) };
      const desce = S(t, B.s1 + 0.05, B.s1 + 0.5);
      const sobe = S(t, T.isso + 0.55, T.sobra - 0.05);
      const tq = T.sobra + 0.12, dtq = t - tq;
      const dyBolo = dtq < 0 ? 0.05 * sobe : Math.max(0, 0.05 - 4.9 * dtq * dtq);
      const ponta = add3(PR0, [0.0, 0.03 + (1 - desce) * 0.1 + 0.05 * sobe, 0.0]);
      gf.visible = true; gf.position.set(...ponta); gf.rotation.set(0.15, 0, -0.55);
      mb = { mundo: pega(gf, [0, 0.31, 0]) };
      depois.push(() => {
        prende(gf, chef, 1, [0, 0.31, 0]);
        pratoRuim(t, PR0, 0);
        // o bolo sobe junto com o garfo e cai de volta (tudo grudado)
        const c0 = add3(PR0, [0, 0.011, 0]);
        massa.set(t, { centro: c0, R: 0.07, alt: 0.03, cor: COR.massaEmpapada, brilho: 0.04, quebra: 0.75, bolo: 0.85, desloca: () => [0, dyBolo, 0], blocoDesloca: [0, dyBolo, 0] });
        brocolis.set(t, add3(c0, [0, 0.012 + dyBolo, 0]), 0.05, null, 1, 0, 5);
        cenoura.set(t, add3(c0, [0, 0.016 + dyBolo, 0]), 0.05, null, 1, 0.8, 6);
        tirasPrato.set(add3(c0, [0, 0.014 + dyBolo, 0]), 'monte', C57.cinza, 5, null, 0.09);
        if (dtq > 0) {
          const tip = gf.position.toArray();
          massa2.set(t, { modo: 'pendurado', ponta: add3(tip, [0, 0.006, 0]), cor: COR.massaEmpapada, brilho: 0.04, comp: 0.045, quebra: 0.6, bolo: 0.8, nv: 9 });
          pingos.set(t, tq + 0.1, B.s1b, add3(tip, [0, -0.035, 0]), add3(PR0, [0, 0.012, 0]), 0.0035);
        }
      });
      chef.expressao(t > T.sobra ? 'meh' : 'susto');
      olhar = PR0;
    } else if (t < B.s2) {
      // ============ 1b. "seu p*rra!": ela se endireita e aponta o garfo para o velho (que sorri)
      comChef = true;
      posa(chef, CB, CROT, 0.08 * (1 - S(t, B.s1b, B.s1b + 0.35)));
      posa(velho, VB, VROT);
      pratoRuim(t, PR0);
      const rosto = local(velho.cab.g, [0, 0, 0.3]);
      const ergue = S(t, B.s1b + 0.05, B.s1b + 0.45);
      const alvoMao = mix3(local(chef.corpo, [0.3, 0.62, 0.15]), local(chef.corpo, [0.2, 1.02, 0.42]), ergue);
      gf.visible = true;
      mb = { mundo: alvoMao };
      depois.push(() => {
        const m = chef.mao(1);
        const dir = new THREE.Vector3(...rosto).sub(m).normalize();
        gf.quaternion.setFromUnitVectors(DOWN, dir.lerp(DOWN, 1 - ergue).normalize());
        gf.position.set(0, 0, 0); gf.updateMatrixWorld(true);
        prende(gf, chef, 1, [0, 0.31, 0]);
      });
      vel = { ma: null, mb: null, olhar: local(chef.cab.g, [0, 0, 0.3]) };
      chef.expressao('meh');
      olhar = rosto;
    } else if (t < B.s3) {
      // ============ 2. "Vem que eu mostro o de verdade": tira a frigideira do fogo pelo cabo e pisca
      comChef = true;
      posa(chef, CH, 0);
      frig.g.visible = true;
      const sobe = S(t, B.s2 + 0.05, B.s2 + 0.7);
      const pf = mix3(PZ, local(chef.corpo, [0.12, 0.9, 0.5]), sobe);
      pf[1] += 0.05 * Math.sin(Math.PI * sobe);
      frig.g.position.set(...pf); frig.setCabo(2.5); frig.g.updateMatrixWorld(true);
      mb = { mundo: pegaFrig() };
      depois.push(() => prendeFrig(chef, 1));
      chef.expressao('feliz');
      olhar = [-0.4, 1.6, 4];
    } else if (t < B.s4) {
      // ============ 3. o erro: ela vira a tigela com tudo junto na panela pequena (que transborda)
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CH, 0);
      il.userData.setFogo(0.45, t);
      panP.g.visible = true; panP.g.position.set(...PZ);
      panP.aplicar({ nivel: 0.25, cor: '#5a4a3a', brilho: 0.9 });
      const base = PL([0, panP.topo(0.25), 0]);
      const chega = S(t, B.s3, B.s3 + 0.45), vira = S(t, T.jogou - 0.05, T.jogou + 0.55), sai = S(t, T.junto + 0.4, T.junto + 0.9);
      const pb = mix3(mix3(PL([0.12, 0.25, -0.34]), PL([0.12, 0.16, -0.02]), chega), PL([0.12, 0.25, -0.34]), sai);
      bowlT.visible = sai < 0.98; bowlT.position.set(...pb); bowlT.rotation.set(0, 0, 1.75 * vira * (1 - sai));
      const PEGA_T = [0.03, 0.075, -0.09];
      mb = { mundo: pega(bowlT, PEGA_T) };
      const t0 = T.jogou + 0.15, hq = 0.15;
      const cai = (i, n, a) => S(t, t0 + a + (i / n) * 0.45, t0 + a + 0.3 + (i / n) * 0.45);
      depois.push(() => {
        prende(bowlT, chef, 1, PEGA_T);
        if (t < t0 + 0.05) massa2.set(t, { centro: local(bowlT, [0, 0.012, 0]), R: 0.06, alt: 0.03, cor: COR.massaCrua, brilho: 0.3, nv: 40 });
      });
      massa.set(t, { centro: base, R: 0.075, cor: COR.massaCrua, brilho: 0.3, alt: 0.075, queda: (i) => cai(i, 90, 0.1), hq });
      tiras.set(add3(base, [0, 0.035, 0]), 'monte', C57.crua, 12, (i) => cai(i, 12, 0), 0.12, hq);
      brocolis.hq = hq; cenoura.hq = hq;
      brocolis.set(t, add3(base, [0, 0.045, 0]), 0.065, (i) => cai(i, 10, 0.05), 0, 0, 10);
      cenoura.set(t, add3(base, [0, 0.05, 0]), 0.065, (i) => cai(i, 10, 0.12), 0, 0, 10);
      chef.expressao('feliz');
      olhar = PZ;
    } else if (t < B.s5) {
      // ============ 4. close do estrago: esfriou, soltou água, legume murcho, carne cinza, óleo boiando
      il.userData.setFogo(0.3, t);
      panP.g.visible = true; panP.g.position.set(...PZ);
      const agu = S(t, B.s4, T.soltou + 0.9);
      const nivel = 0.25 + 0.4 * agu;
      panP.aplicar({ nivel, cor: new THREE.Color('#5a4a3a').lerp(new THREE.Color(COR.agua), agu).getStyle(), brilho: 0.95 });
      const base = PL([0, panP.topo(nivel) - 0.012 * agu, 0]);
      const mole = S(t, T.esfriou + 0.3, T.legume + 0.5), cinza = S(t, T.soltou, T.cinza + 0.2);
      massa.set(t, { centro: base, R: 0.078, cor: new THREE.Color(COR.massaCrua).lerp(new THREE.Color(COR.massaEmpapada), agu).getStyle(), brilho: 0.3 - 0.26 * agu, alt: 0.075 - 0.045 * agu, quebra: 0.7 * agu, bolo: 0.75 * agu });
      tiras.set(add3(base, [0, 0.02 - 0.012 * agu, 0]), 'monte', new THREE.Color(C57.crua).lerp(new THREE.Color(C57.cinza), cinza).getStyle(), 12, null, 0.12);
      brocolis.set(t, add3(base, [0, 0.03 - 0.015 * agu, 0]), 0.065, null, mole, 0, 10);
      cenoura.set(t, add3(base, [0, 0.032 - 0.015 * agu, 0]), 0.065, null, mole, 0, 10);
      manchas.set(t, PL([0, panP.topo(nivel) + 0.0012, 0]), 0.085, agu);
      vapor.set(base, 0.35 * agu, t, { alt: 0.15, abertura: 0.05, vel: 0.35, tam: 0.016 });
      xisEm(PL([0.0, panP.A + 0.07, 0.06]), S(t, T.cinza, T.cinza + 0.3), 0.65);
    } else if (t < B.s6) {
      // ============ 5. leva a frigideira larga ao fogo, solta, e gira o botão: fogo alto
      comChef = true;
      posa(chef, CH, 0);
      frig.g.visible = true;
      const poe = S(t, B.s5 + 0.1, T.larga + 0.25);
      const pf = mix3(local(chef.corpo, [0.12, 0.9, 0.5]), PZ, poe);
      pf[1] += 0.05 * Math.sin(Math.PI * poe);
      frig.g.position.set(...pf); frig.setCabo(2.5); frig.g.updateMatrixWorld(true);
      if (poe < 0.999) { mb = { mundo: pegaFrig() }; depois.push(() => prendeFrig(chef, 1)); }
      else {
        const vai = S(t, T.larga + 0.3, T.alto - 0.25), gira = S(t, T.alto - 0.2, T.alto + 0.25);
        const ap = add3(BOTAO, [0.0, 0.035, 0.0]);
        mb = { mundo: mix3(pegaFrig(), add3(ap, [0.012 * gira, 0, 0.01 * gira]), vai) };
      }
      il.userData.setFogo(0.25 + 0.7 * S(t, T.alto - 0.15, T.alto + 0.3), t);
      chef.expressao('feliz');
      olhar = t < T.larga + 0.3 ? PZ : BOTAO;
    } else if (t < B.s7) {
      // ============ 6. a pinça na mão tira o macarrão da água: firme no meio
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CH, 0);
      il.userData.setFogo(0.5, t);
      panP.g.visible = true; panP.g.position.set(...PZ);
      panP.aplicar({ nivel: 0.75, cor: '#d6ecf2', brilho: 0.95 });
      vapor.set(PL([0, panP.topo(0.75), 0]), 0.8, t, { alt: 0.25, abertura: 0.05, vel: 0.5, tam: 0.022 });
      const desce = S(t, B.s6, B.s6 + 0.35), sobe = S(t, T.macarrao + 0.1, T.meio - 0.1);
      const ponta = PL([0.01, panP.topo(0.75) + 0.005 + 0.12 * (1 - desce) + 0.16 * sobe, 0.0]);
      pc.visible = true; pc.position.set(...ponta); pc.rotation.set(-0.45, 0, -0.12); pc.userData.abre(0.1);
      mb = { mundo: pega(pc, [0, 0.19, 0]) };
      depois.push(() => {
        prende(pc, chef, 1, [0, 0.19, 0]);
        if (sobe > 0.02) massa2.set(t, { modo: 'pendurado', ponta: add3(pc.position.toArray(), [0, -0.004, 0]), cor: '#f0d58a', brilho: 0.4, comp: 0.17, nv: 16 });
        okEm(add3(pc.position.toArray(), [0.08, -0.07, 0.03]), S(t, T.meio, T.meio + 0.3));
      });
      chef.expressao('feliz');
      olhar = PZ;
    } else if (t < B.s8) {
      // ============ 7. sacode o escorredor pela alça (mão esquerda) e dá um fio de óleo (mão direita)
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CHT, 0);
      esc.visible = true;
      const sac = Math.sin((t - B.s7) * 14) * (1 - S(t, T.fio - 0.4, T.fio - 0.1));
      esc.position.set(...add3(WD, [0.012 * sac, 0.004 * Math.abs(sac), 0])); esc.rotation.set(0, 0, 0.04 * sac);
      const PEGA_E = [-0.155, 0.1, 0];
      ma = { mundo: pega(esc, PEGA_E) };
      const entra = S(t, T.fio - 0.75, T.fio - 0.35), vira = S(t, T.fio - 0.3, T.fio + 0.05) * (1 - S(t, B.s8 - 0.45, B.s8 - 0.15));
      const rot = [0, 0, 1.95 * vira];
      const bicoAlvo = add3(WD, [0.035, 0.19, 0.0]);
      const naMaoOleo = AC.maoParaBico(oleo, rot, bicoAlvo);
      oleo.visible = entra > 0.01;
      if (oleo.visible) mb = { mundo: mix3(add3(naMaoOleo, [0.02, 0.05, -0.28]), naMaoOleo, entra) };
      depois.push(() => {
        prende(esc, chef, 0, PEGA_E);
        const ce = add3(esc.position.toArray(), [0, 0.022, 0]);
        massa.set(t, { centro: ce, R: 0.1, cor: '#efd27e', brilho: 0.3 + 0.6 * S(t, T.fio, T.fio + 1.0), alt: 0.04, fundo: 0.03, mexe: 0.03 * sac });
        if (oleo.visible) { AC.prender(oleo, chef, 1, rot); fioOleo.set(t, T.fio - 0.05, B.s8 - 0.4, () => AC.bicoMundo(oleo), add3(WD, [0, 0.05, 0]), 0.003); }
      });
      chef.expressao('feliz');
      olhar = WD;
    } else if (t < B.s9) {
      // ============ 8. a faca da carne crua (na mão) corta na tábua dela e vai para os legumes: X
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CHT, 0);
      carneT.g.visible = true; carneT.g.position.set(...add3(WD, [0.01, 0, 0.0])); carneT.g.rotation.set(0, 0, 0);
      const cortes = S(t, B.s8 + 0.2, T.crua + 0.5);
      carneT.aplicar(cortes);
      repolho.set(t, add3(WD2, [0.0, 0.0, 0]), 0.07, null, 0, 0, 12);
      cenoura.set(t, add3(WD2, [0.0, 0.002, 0.02]), 0.06, null, 0, 0, 6);
      faca.visible = true;
      const corte = add3(WD, [0.01 + carneT.xCorte(cortes), 0.074 + 0.03 * Math.abs(Math.sin((t - B.s8) * 9)) * (1 - S(t, T.crua + 0.4, T.crua + 0.6)), 0.0]);
      const vai = S(t, T.longe - 0.35, T.longe + 0.25);
      const pk = mix3(corte, add3(WD2, [0.02, 0.11, 0]), vai);
      pk[1] += 0.06 * Math.sin(Math.PI * vai);
      faca.position.set(...pk); faca.rotation.set(-0.3, 0.45, 0);
      mb = { mundo: pega(faca, [0, 0.1, 0]) };
      depois.push(() => prende(faca, chef, 1, [0, 0.1, 0]));
      xisEm(add3(WD2, [0.0, 0.1, 0.05]), S(t, T.longe + 0.15, T.longe + 0.45), 1.0);
      chef.expressao(t > T.longe + 0.1 ? 'susto' : 'feliz');
      olhar = vai > 0.5 ? WD2 : WD;
    } else if (t < B.s10) {
      // ============ 9. lava a mão na pia; a carne não se lava (X)
      comChef = true; maoEsc = 0.55;
      posa(chef, [SX + 0.02, 0, -0.12], Math.PI);
      const esf = Math.sin((t - B.s9) * 14);
      ma = { mundo: add3(PIA, [-0.035, 0.005 * esf, 0.03]) }; mb = { mundo: add3(PIA, [0.035, -0.005 * esf, 0.03]) };
      agua.set(coz.bicoTorneira, add3(PIA, [0, 0.02, 0]), 0.008, 1, t);
      espuma.set(add3(PIA, [0, 0.0, 0.03]), 1, t, { alt: 0.06, abertura: 0.04, vel: 0.6, tam: 0.012 });
      carneP.g.visible = t > T.carneNao - 0.4; carneP.g.position.set(SX - 0.45, 0.922, -0.62); carneP.aplicar(0);
      xisEm([SX - 0.45, 1.0, -0.57], S(t, T.seLava - 0.2, T.seLava + 0.1), 1.0);
      olhar = PIA;
    } else if (t < B.s12) {
      // ============ 10-11. a pinça põe as tiras (poucas, uma de cada vez), doura, parte a grossa e tira da panela
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CH, 0);
      frig.g.visible = true;
      il.userData.setFogo(0.9, t);
      frig.setOleo(0.05);
      const nivel = PL([0, frig.nivel, 0]);
      const RT = RF * 0.75;
      const vaga = (i) => { const p = tiras.p[i]; return add3(nivel, [-RT * 0.55 + RT * 0.55 * i + (p.h - 0.5) * 0.01, 0.006, (p.d - 0.5) * RT * 0.8]); };
      const ordem = [0, 2, 1];   // a 0 já está na panela; a pinça traz a 2 e depois a 1 (a grossa, no meio)
      const viagens = [[B.s10 + 0.05, B.s10 + 1.1], [B.s10 + 1.15, B.s10 + 2.2]];
      const dour = S(t, T.doura - 0.4, T.doura + 0.7);
      const corT = new THREE.Color(C57.crua).lerp(new THREE.Color(C57.dourada), dour).getStyle();
      const alto = (p) => add3(p, [0.03, 0.12, -0.26]);
      let ponta = alto(PL([0.03, 0.0, 0.0])), abre = 0.2, levando = null, nPan = 1;
      viagens.forEach(([a, b], k) => {
        if (t >= b) nPan = 2 + k;
        else if (t >= a) {
          const dest = add3(vaga(ordem[k + 1]), [0, 0.012, 0]);
          const u = (t - a) / (b - a);
          if (u < 0.55) { ponta = mix3(alto(dest), dest, S(u, 0.0, 0.55)); levando = true; abre = 0.05; }
          else { ponta = mix3(dest, alto(dest), S(u, 0.65, 1.0)); abre = 0.35; }
          if (u >= 0.55) nPan = 2 + k;
        }
      });
      const partir = t >= T.parte - 0.6;
      const sai = S(t, T.jaSai - 0.05, T.jaSai + 0.75);
      if (t >= viagens[1][1]) {
        ponta = mix3(alto(PL([0.03, 0, 0])), add3(nivel, [0.0, 0.03, 0.0]), S(t, T.parte - 0.6, T.parte - 0.15));
        abre = 0.1 + 0.5 * S(t, T.parte, T.parte + 0.5);
        if (t > T.jaSai - 0.4) { ponta = mix3(add3(nivel, [0.0, 0.025, 0.0]), alto(add3(nivel, [0.05, 0, 0])), sai); abre = 0.08; }
      }
      // tiras na panela (a do meio é a grossa, que se parte); posições fixas: só aparecem quando a pinça solta
      const naPanela = sai > 0.02 ? 0 : nPan;
      const colocadas = new Set(ordem.slice(0, naPanela));
      tiras.set(add3(nivel, [0, 0.002, 0]), 'poucas', corT, 3, (i) => (colocadas.has(i) && !(partir && i === 1) ? 1 : 0), RT, 0.22, 1.5);
      frig.setBolhas(t, naPanela > 0 ? [[0, 0, 0.06, 1]] : []);
      if (partir && sai < 0.02) {
        partida.g.visible = true; partida.g.scale.setScalar(2.0); partida.g.position.set(...add3(vaga(1), [0, 0.004, 0]));
        const cru = t > T.semParte - 0.6 && t < T.semParte - 0.05;
        partida.aplicar(S(t, T.parte, T.parte + 0.5), cru);
        if (cru) xisEm(add3(nivel, [0, 0.09, 0.05]), S(t, T.semParte - 0.55, T.semParte - 0.3), 0.6);
        else if (t >= T.semParte - 0.05) okEm(add3(nivel, [0, 0.09, 0.05]), pop(t, T.semParte, 0.35));
      }
      pc.visible = true; pc.position.set(...ponta); pc.rotation.set(-0.5, 0, -0.15); pc.userData.abre(abre);
      mb = { mundo: pega(pc, [0, 0.19, 0]) };
      depois.push(() => {
        prende(pc, chef, 1, [0, 0.19, 0]);
        const tp = pc.position.toArray();
        if (levando) { tiraT.visible = true; tiraT.material.tom(C57.crua, 0.45); tiraT.position.set(...add3(tp, [0, -0.03, 0])); tiraT.rotation.set(0, 0.3, Math.PI / 2); tiraT.scale.setScalar(1.5); }
        if (sai > 0.02) tirasPrato.set(add3(tp, [0, -0.015, 0]), 'monte', C57.dourada, 3, null, 0.05, 0.22, 1.5);
      });
      chef.expressao('feliz');
      olhar = PZ;
    } else if (t < B.s14) {
      // ============ 12-13. a tigela (na mão) despeja cenoura; depois cebola e brócolis; repolho por último
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CH, 0);
      frig.g.visible = true;
      il.userData.setFogo(0.9, t);
      frig.setOleo(0.05);
      const base = PL([0, frig.nivel, 0]);
      const mexe = (t - B.s12) * 0.5;
      const despejos = [[T.cenoura - 0.1, T.cenoura + 0.82], [T.cebola - 0.23, T.brocolis + 0.48], [T.repolho + 0.15, T.repolho + 1.15]];
      let kv = 0, fora = 1;
      for (const [a, b] of despejos) {
        if (t >= a - 0.25 && t < b + 0.25) { fora = 1 - S(t, a - 0.25, a) + S(t, b, b + 0.25); kv = S(t, a + 0.05, a + 0.4) * (1 - S(t, b - 0.35, b)); }
      }
      const pv = mix3(PL([0.03, 0.2, -0.08]), PL([0.05, 0.22, -0.36]), Math.min(1, fora));
      bowlV.visible = fora < 0.98; bowlV.position.set(...pv); bowlV.rotation.set(1.7 * kv, 0, 0);
      const PEGA_V = [0, 0.074, -0.094];
      if (bowlV.visible) { mb = { mundo: pega(bowlV, PEGA_V) }; depois.push(() => prende(bowlV, chef, 1, PEGA_V)); }
      for (const l of [cenoura, cebola, brocolis, repolho]) l.hq = 0.17;
      const [d1, d2, d3] = despejos;
      cenoura.set(t, base, RF * 0.7, (i) => S(t, d1[0] + 0.35 + i * 0.03, d1[0] + 0.6 + i * 0.03), 0, mexe);
      cebola.set(t, base, RF * 0.7, (i) => S(t, d2[0] + 0.4 + i * 0.03, d2[0] + 0.65 + i * 0.03), 0, mexe);
      brocolis.set(t, base, RF * 0.7, (i) => S(t, d2[0] + 0.5 + i * 0.03, d2[0] + 0.75 + i * 0.03), 0, mexe);
      repolho.set(t, base, RF * 0.75, (i) => S(t, d3[0] + 0.35 + i * 0.03, d3[0] + 0.6 + i * 0.03), 0, mexe);
      frig.setBolhas(t, [[0, 0, 0.08, 0.8]]);
      vapor.set(base, 0.5, t, { alt: 0.2, abertura: 0.06, vel: 0.5, tam: 0.018 });
      chef.expressao('feliz');
      olhar = PZ;
    } else if (t < B.s15) {
      // ============ 14. molho no pote: shoyu (garrafa na mão), água (xícara na mão), amido (colher na mão); mistura
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CHT, 0);
      pote.g.visible = true; pote.g.position.set(...WD); pote.g.scale.setScalar(1.4); pote.g.rotation.set(0, 0, 0);
      const sh = S(t, T.tres - 0.1, T.shoyu + 0.5), ag = S(t, T.meia + 0.3, T.agua + 0.5), am = S(t, T.amido - 0.6, T.amido - 0.1), mix = S(t, T.amido, T.amido + 0.5);
      pote.aplicar(0.25 * sh + 0.45 * ag, new THREE.Color(COR.shoyu).lerp(new THREE.Color(COR.molho), 0.6 * ag + 0.3 * mix).getStyle(), am * (1 - mix));
      const boca = add3(WD, [0, 0.09, 0]);
      const fase = (a, b) => ({ entra: S(t, a - 0.35, a), sai: S(t, b, b + 0.3), on: t >= a - 0.35 && t < b + 0.3 });
      const fS = fase(T.tres - 0.2, T.meia - 0.3), fX = fase(T.meia + 0.4, T.agua + 0.4), fC = fase(T.umaCol + 0.15, B.s15 - 0.05);
      const fora = (p) => add3(p, [0.02, 0.05, -0.28]);
      if (fS.on) {
        const vira = S(t, T.tres - 0.15, T.tres + 0.25) * (1 - S(t, T.meia - 0.65, T.meia - 0.3));
        const rot = [0, 0, 0.8 + 1.15 * vira];
        const alvo = AC.maoParaBico(shoyu, rot, add3(boca, [0.03, 0.1, 0]));
        shoyu.visible = true; mb = { mundo: mix3(fora(alvo), alvo, fS.entra * (1 - fS.sai)) };
        depois.push(() => { AC.prender(shoyu, chef, 1, rot); fioShoyu.set(t, T.tres + 0.15, T.meia - 0.7, () => AC.bicoMundo(shoyu), add3(WD, [0, 0.03, 0]), 0.003); });
      } else if (fX.on) {
        const vira = S(t, T.meia + 0.45, T.meia + 0.8) * (1 - S(t, T.agua + 0.05, T.agua + 0.4));
        const rot = [0, 0, 0.5 + 1.1 * vira];
        const alvo = AC.maoParaBico(xic, rot, add3(boca, [0.025, 0.09, 0]));
        xic.visible = true; xic.userData.agua.visible = ag < 0.95; mb = { mundo: mix3(fora(alvo), alvo, fX.entra * (1 - fX.sai)) };
        depois.push(() => { AC.prender(xic, chef, 1, rot); fioAgua.set(t, T.meia + 0.7, T.agua + 0.05, () => AC.bicoMundo(xic), add3(WD, [0, 0.04, 0]), 0.004); });
      } else if (fC.on) {
        const desp = S(t, T.amido - 0.6, T.amido - 0.2);
        const mexeu = t > T.amido;
        const cc = mexeu ? add3(WD, [0.022 * Math.cos(t * 9), 0.055, 0.022 * Math.sin(t * 9)]) : add3(boca, [0, 0.05 - 0.03 * desp, 0]);
        colher.visible = true; colher.position.set(...cc); colher.rotation.set(-0.35, 0, -0.35 - 0.9 * desp * (mexeu ? 0 : 1));
        amidoCol.visible = desp < 0.4;
        mb = { mundo: mix3(fora(pega(colher, [0, 0.13, 0])), pega(colher, [0, 0.13, 0]), fC.entra) };
        depois.push(() => { prende(colher, chef, 1, [0, 0.13, 0]); amidoPo.set(t, T.amido - 0.55, T.amido - 0.15, local(colher, [0, 0.0, 0]), add3(WD, [0, 0.05, 0]), 0.003); });
      }
      chef.expressao('feliz');
      olhar = WD;
    } else if (t < B.s16) {
      // ============ 15. despeja o molho (pote na mão) na frigideira e prova com a colher
      comChef = true;
      posa(chef, CH, 0, -0.06);
      frig.g.visible = true; il.userData.setFogo(0.6, t); frig.setOleo(0.05);
      cenoura.set(t, PL([0, frig.nivel, 0]), RF * 0.7, null, 0, 0); brocolis.set(t, PL([0, frig.nivel, 0]), RF * 0.7, null, 0, 0); repolho.set(t, PL([0, frig.nivel, 0]), RF * 0.75, null, 0, 0); cebola.set(t, PL([0, frig.nivel, 0]), RF * 0.7, null, 0, 0);
      const pousa = S(t, T.prova - 0.55, T.prova - 0.2);
      const vira = S(t, B.s15 + 0.1, B.s15 + 0.6) * (1 - S(t, T.prova - 0.9, T.prova - 0.6));
      const pp = mix3(PL([-0.02, 0.2, -0.12]), PL([-0.34, TOPO - PZ[1] + 0.0, 0.1]), pousa);
      pote.g.visible = true; pote.g.scale.setScalar(1.25); pote.g.position.set(...pp); pote.g.rotation.set(1.3 * vira, 0, 0);
      pote.aplicar(0.6 * (1 - S(t, B.s15 + 0.4, T.prova - 0.7)), COR.molho, 0);
      fioMolho.set(t, B.s15 + 0.45, T.prova - 0.75, () => local(pote.g, [0, 0.055, 0.07]), PL([0, frig.nivel + 0.01, 0]), 0.004);
      const PEGA_P = [0, 0.06, -0.075];
      if (t < T.prova - 0.15) { mb = { mundo: pega(pote.g, PEGA_P) }; depois.push(() => prende(pote.g, chef, 1, PEGA_P)); }
      else {
        const leva = S(t, T.prova, T.prova + 0.6);
        const molha = S(t, T.prova - 0.15, T.prova + 0.05);
        const cb = mix3(PL([0.02, frig.nivel + 0.02 + 0.1 * (1 - molha), 0]), local(chef.corpo, [0.01, 1.16, 0.3]), leva);
        colher.visible = true; colher.position.set(...cb); colher.rotation.set(-0.3 + 2.3 * leva, 0, -0.35 * (1 - leva));
        amidoCol.visible = false;
        mb = { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => prende(colher, chef, 1, [0, 0.13, 0]));
      }
      chef.expressao('feliz');
      olhar = t > T.prova + 0.3 ? [-0.4, 1.6, 4] : PZ;
    } else if (t < B.s17) {
      // ============ 16. volta o macarrão (escorredor na mão esq.) e a carne (prato na mão dir.); mexe com a espátula até brilhar
      comChef = true; maoEsc = 0.6; semCorpo = true;
      posa(chef, CH, 0);
      frig.g.visible = true; il.userData.setFogo(0.8, t); frig.setOleo(0.05);
      const base = PL([0, frig.nivel, 0]);
      const tm = T.mexe - 0.05;
      const mexe = Math.max(0, t - tm) * 1.6;
      const brilho = S(t, T.mexe, T.brilhar + 0.3);
      // escorredor
      const eIn = S(t, B.s16, B.s16 + 0.3), eVira = S(t, B.s16 + 0.25, B.s16 + 0.7), eOut = S(t, B.s16 + 1.05, B.s16 + 1.35);
      const pe = mix3(mix3(PL([-0.12, 0.2, -0.36]), PL([-0.1, 0.14, -0.09]), eIn), PL([-0.12, 0.2, -0.36]), eOut);
      esc.visible = eOut < 0.98; esc.position.set(...pe); esc.rotation.set(0, 0, -1.1 * eVira * (1 - eOut));
      const PEGA_E = [-0.155, 0.1, 0];
      if (esc.visible) { ma = { mundo: pega(esc, PEGA_E) }; depois.push(() => { prende(esc, chef, 0, PEGA_E); if (eVira < 0.3) massa2.set(t, { centro: local(esc, [0, 0.022, 0]), R: 0.1, cor: '#efd27e', brilho: 0.7, alt: 0.04, fundo: 0.03, nv: 40 }); }); }
      // prato da carne dourada
      const pIn = S(t, T.volta + 0.6, T.volta + 0.85), pVira = S(t, T.volta + 0.85, T.volta + 1.15), pOut = S(t, T.volta + 1.35, T.volta + 1.6);
      const pm = mix3(mix3(PL([0.06, 0.2, -0.36]), PL([0.04, 0.15, -0.05]), pIn), PL([0.06, 0.2, -0.36]), pOut);
      const PEGA_M = [0.11, 0.02, 0];
      const comPrato = t >= T.volta + 0.35 && pOut < 0.98;
      pratoM.g.visible = comPrato; pratoM.g.position.set(...pm); pratoM.g.scale.setScalar(0.8); pratoM.g.rotation.set(0, 0, 1.1 * pVira * (1 - pOut));
      if (comPrato) { mb = { mundo: pega(pratoM.g, PEGA_M) }; depois.push(() => { prende(pratoM.g, chef, 1, PEGA_M); if (pVira < 0.4) tirasPrato.set(local(pratoM.g, [0, 0.014, 0]), 'monte', C57.dourada, 8, null, 0.08); }); }
      // espátula (entra depois do prato)
      const sIn = S(t, tm - 0.15, tm + 0.1);
      if (t >= tm - 0.15) {
        espat.visible = true;
        const pa = add3(base, [0.05 * Math.cos(mexe * 3), 0.012, 0.045 * Math.sin(mexe * 3)]);
        espat.position.set(...mix3(add3(pa, [0.02, 0.06, -0.3]), pa, sIn)); espat.rotation.set(-0.55, 0, -0.25);
        mb = { mundo: pega(espat, [0, 0.16, 0]) };
        depois.push(() => prende(espat, chef, 1, [0, 0.16, 0]));
      }
      const corM = new THREE.Color('#efd27e').lerp(new THREE.Color(COR_BOA), 0.35 + 0.65 * brilho).getStyle();
      massa.set(t, { centro: base, R: RF * 0.75, cor: corM, brilho: 0.3 + 0.7 * brilho, alt: 0.04, hq: 0.14, queda: (i) => S(t, B.s16 + 0.35 + (i / 90) * 0.45, B.s16 + 0.65 + (i / 90) * 0.45), mexe });
      tiras.set(add3(base, [0, 0.02, 0]), 'monte', C57.dourada, 10, (i) => S(t, T.volta + 0.95 + i * 0.03, T.volta + 1.2 + i * 0.03), RF * 0.9, 0.12);
      cenoura.set(t, add3(base, [0, 0.022, 0]), RF * 0.7, null, 0, mexe, 8); brocolis.set(t, add3(base, [0, 0.024, 0]), RF * 0.7, null, 0, mexe, 8);
      repolho.set(t, add3(base, [0, 0.02, 0]), RF * 0.75, null, 0, mexe, 8);
      vapor.set(base, 0.6, t, { alt: 0.2, abertura: 0.06, vel: 0.5, tam: 0.018 });
      chef.expressao('feliz');
      olhar = PZ;
    } else {
      // ============ 17-18. empurra o prato bom até o velho (mão no prato), ele faz joinha; ela aponta a capa do Vol. 01
      comChef = true;
      posa(chef, CH, t >= B.s18 ? 0.05 : -0.2);
      posa(velho, VK, 0.35);
      frig.g.visible = true; frig.setOleo(0);
      const leva = S(t, B.s17 + 0.15, T.agora - 0.05);
      const pp = mix3([-0.5, TOPO, 0.68], [-0.95, TOPO, 0.64], leva);
      pratoBom(t, pp);
      const PEGA_B = [0.105, 0.02, 0.0];
      const solta = S(t, T.agora, T.agora + 0.4);
      ma = { mundo: mix3(pega(pratoV.g, PEGA_B), local(chef.corpo, [-0.3, 0.55, 0.12]), solta) };
      vel = { ma: null, mb: t > T.agora + 0.2 ? Velho.joinha(t) : null, olhar: t > T.agora ? [-0.6, 1.6, 4] : pp };
      velho.expressao('feliz');
      if (t >= B.s18) {
        const aponta = S(t, B.s18 + 0.1, B.s18 + 0.6);
        mb = { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), [-0.04, 1.72 + 0.015 * Math.sin(t * 3), 0.55], aponta) };
      }
      if (t > T.agora && t < B.s18) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.3, t);
      chef.expressao('feliz');
      olhar = t < T.agora ? pp : t < B.s18 ? [-0.4, 1.6, 4] : [1.2, 1.6, 3];
    }

    // pessoas
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    if (comChef) {
      chef.g.visible = true;
      if (olhar) olha(chef, olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      // nos closes o braço fica mais fino (a manga não toma o quadro)
      corpoVis(!semCorpo);
      const fino = maoEsc < 0.7 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    if (vel) {
      velho.g.visible = true;
      if (vel.olhar) olha(velho, vel.olhar, 0.3);
      velho.maos({ a: vel.ma, b: vel.mb });
    }
    for (const f of depois) f();
    // placa e capa
    tela.janela(plTabua, t, T.tabua - 0.1, B.s9 - 0.2, 0.5, 0.14, 0.74, plTabua.userData.larg, 0.3);
    const kc = t < T.tem + 0.15 ? 0 : pop(t, T.tem + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.83, 0.38, 0.26, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
