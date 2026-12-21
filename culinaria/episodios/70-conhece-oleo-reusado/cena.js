// Culinária, linha D, Ep. 70: óleo reusado até ficar preto. 100% 3D, abertura em cena (molde do yakisoba).
// Cena 0: lanchonete genérica (sem nome, sem marca). Atrás do balcão, o atendente frita batata num tacho de óleo
// preto espumando; a Cozinheira, cliente, olha o tacho e diz a 1ª linha. O áudio tem 69,3 s, então a voz começa em 0
// e o close do óleo com "ÓLEO DA 10ª FRITURA" fica no "Aaa, entendi".
// Depois, a cozinha da base (casa) para os passos; macros por dentro: óleo se degradando e o cano entupindo.
// Regras: texto fixo no topo; legenda a 80% ("cago" sai "c*go"); escumadeira e garrafa presas à mão; óleo quente
// nunca respinga nem é tocado; nada vai pela pia; bloco do aprendizado inteiro; capa do Vol. 06 no fim.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, pop, ruido } from 'anim';
import { Nuvem } from './efeitos.js';
import { cozinha, fogao, Cozinheira, xis, SX } from './modelos.js';
import { Tela, S, orb, roteiroCamera, Fio } from './calmo.js';
import { ceu, salaMacro, geladeiraAberta } from './cenarios.js';
import { garrafaOleo } from './acoes.js';
import {
  painel, topoFixo, pilula, blocoAprendi, capaApostila, gotinha, Gente,
  lanchonete, Tacho, Batatas, escumadeira, poteEscuro, Garrafa, canoCorte, pastel,
} from './pecas70.js';
import { escreve, instanciado, poe, ZERO } from './efeitos.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  censura: { cago: 'c*go' },
  destaques: ['tóxicas', 'diarreia', 'espuma', 'fumaça', 'lixo', 'oitenta', 'esfriar', 'fechado', 'meses', 'novo', 'pia', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    porIsso: q('Por isso'), cago: q('cago'), natal: q('Esse óleo'), usado: q('Usado'), diarreia: q('Pode até'), certo: q('O certo'),
    espuma: q('fez espuma'), fumaca: q('soltou fumaça'), cheiro: q('mudou o'), aposenta: q('Aposenta'), reusar: q('Pra reusar'),
    depois: q('Depois'), coa: q('e coa'), guarda: q('Guarda'), demorar: q('Vai demorar'), gel: q('Geladeira'), assim: q('Assim dura'),
    natais: q('Não três'), naoE: q('E não'), novo: q('o novo'), anvisa: q('A Anvisa'), velho: q('Óleo velho'), jogar: q('Jogar fora'),
    pia: q('Nunca na'), garrafa: q('Garrafa'), manda: q('Manda'), parabens: q('Parabéns'), tem: q('Tem mais'),
  };
  const FIM = 69.9;

  // ---------------------------------------------------------------- lanchonete (x -40)
  const LC = [-40, 0, 0];
  const lan = lanchonete(); lan.position.set(...LC); scene.add(lan);
  const TACHO = add3(LC, [0.15, 1.04, -0.02]);
  const tacho = new Tacho(0.2); tacho.g.position.set(...TACHO); tacho.cor(1); scene.add(tacho.g);
  const plOleo = painel(0.22, 0.09, (x, w, h) => { x.fillStyle = '#ffd23f'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, h * 0.25); x.fill(); x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke(); escreve(x, 'ÓLEO', w / 2, h / 2 + 3, h * 0.62, '#1b1b1b', null, 900); }, 512);
  plOleo.scale.setScalar(1.1); plOleo.position.set(TACHO[0], TACHO[1] + 0.07, TACHO[2] + 0.208); scene.add(plOleo);
  const hasteOleo = malha(new THREE.BoxGeometry(0.01, 0.06, 0.01), mat('#2b2e33'), [TACHO[0], TACHO[1] + 0.16, TACHO[2] + 0.205]); scene.add(hasteOleo);
  const bat = new Batatas(scene, 14);
  const esc = escumadeira(); scene.add(esc);
  const gorro = grupo([malha(new THREE.ConeGeometry(0.03, 0.06, 12), mat('#e8402f', { rugosidade: 0.6 }), [0, 0.03, 0], [0, 0, 0.5]), malha(new THREE.TorusGeometry(0.03, 0.01, 6, 14), mat('#ffffff', { rugosidade: 0.9 }), [0, 0.003, 0], [Math.PI / 2, 0, 0]), malha(new THREE.SphereGeometry(0.01, 8, 6), mat('#ffffff'), [0.022, 0.058, 0])]);
  scene.add(gorro);
  const pisca = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#ffffff', { emissivo: '#fff3b8', brilho: 0.7 }), 14);
  { const cores = ['#ff4d4d', '#ffd23f', '#3fbf5f', '#4f8fd6']; const c = new THREE.Color(); for (let k = 0; k < 14; k++) { c.set(cores[k % 4]); pisca.setColorAt(k, c); poe(pisca, k, LC[0] - 1.1 + k * 0.17, 2.32 - 0.05 * Math.sin((k / 13) * Math.PI), 0.42, 0.025); } pisca.instanceMatrix.needsUpdate = true; }
  scene.add(pisca);
  const fumLan = new Nuvem(scene, 16, '#8f8f8f', { opacidade: 0.6, ordem: 9 });
  const atend = new Gente({ camisa: '#ffffff', calca: '#3b4a6b', cabelo: '#2b1a10', bone: '#2f6b4f', avental: '#2f6b4f' }); scene.add(atend.g);
  const ATEND = add3(LC, [0.24, 0, -0.38]);
  const COZ_LAN = add3(LC, [-0.3, 0, 0.42]);

  // ---------------------------------------------------------------- casa (cozinha da base)
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const BOCA = [fg.bocas[3].x, fg.topoGrelha, fg.bocas[3].z];
  const panela = new Tacho(0.16); panela.g.position.set(...BOCA); panela.cor(0.35); scene.add(panela.g);
  const termo = grupo([malha(new THREE.CylinderGeometry(0.004, 0.003, 0.22, 6), mat('#cfd6dd', { metal: 0.6 }), [0, -0.1, 0])]);
  const visorT = painel(0.09, 0.05, (x, w, h) => { x.fillStyle = '#ff5a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#eef3f5'; x.fillRect(w * 0.1, h * 0.15, w * 0.8, h * 0.7); escreve(x, '180 °C', w / 2, h / 2 + 3, h * 0.5, '#1b1b1b', null, 900); }, 256);
  visorT.position.set(0, 0.03, 0.006); termo.add(visorT);
  termo.add(malha(new THREE.BoxGeometry(0.1, 0.065, 0.01), mat('#ff5a4a'), [0, 0.03, 0]));
  termo.position.set(BOCA[0] + 0.12, BOCA[1] + 0.2, BOCA[2]); termo.rotation.set(0, 0, 0.35); scene.add(termo);
  const fumCasa = new Nuvem(scene, 12, '#9a9a9a', { opacidade: 0.6, ordem: 9 });
  const TAMPO = 0.92, MESA = [1.25, TAMPO, -0.62];
  // coar: tigela + peneira apoiada, óleo pingando
  const tig = grupo([malha(new THREE.SphereGeometry(0.11, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { rugosidade: 0.3, dupla: true }), [0, 0.11, 0])]);
  tig.position.set(...MESA); scene.add(tig);
  const oleoTig = malha(new THREE.CircleGeometry(0.09, 20).rotateX(-Math.PI / 2), mat('#c9962e', { rugosidade: 0.08, opacidade: 0.9 }), [MESA[0], TAMPO + 0.05, MESA[2]]); oleoTig.castShadow = false; scene.add(oleoTig);
  const peneira = grupo([malha(new THREE.SphereGeometry(0.1, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#c9d0d8', { metal: 0.5, rugosidade: 0.4, opacidade: 0.75, dupla: true }), [0, 0, 0]), malha(new THREE.TorusGeometry(0.1, 0.006, 6, 24), mat('#9aa2ab', { metal: 0.6 }), [0, 0, 0], [Math.PI / 2, 0, 0])]);
  peneira.position.set(MESA[0], TAMPO + 0.13, MESA[2]); scene.add(peneira);
  const migalhas = instanciado(new THREE.IcosahedronGeometry(1, 0), mat('#6b4a22', { rugosidade: 0.9 }), 14);
  for (let k = 0; k < 14; k++) poe(migalhas, k, MESA[0] + ruido(k, 1) * 0.05, TAMPO + 0.045 + 0.005 * Math.abs(ruido(k, 3)), MESA[2] + ruido(k, 2) * 0.05, 0.007);
  migalhas.instanceMatrix.needsUpdate = true; scene.add(migalhas);
  const pingosLan = [0, 1, 2, 3].map(() => { const g = gotinha(0.006); g.material = g.material.clone(); g.material.color.set('#1a1208'); scene.add(g); return g; });
  const pingos = [0, 1, 2].map(() => { const g = gotinha(0.007); g.material = g.material.clone(); g.material.color.set('#c9962e'); scene.add(g); return g; });
  const pote = poteEscuro(); scene.add(pote);
  const gel = geladeiraAberta(); gel.position.set(2.82, 0, -0.62); scene.add(gel);
  for (const o of coz.g.children) { const p = o.position; if (p.x > 2.4 && p.x < 3.3 && p.z > -0.75 && p.y < 2.1) o.visible = false; }
  const cal = painel(0.36, 0.26, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f7fe0'; x.fillRect(0, 0, w, h * 0.26); escreve(x, 'ATÉ 3 MESES', w / 2, h * 0.13 + 3, h * 0.15, '#ffffff', null, 900); for (let i = 0; i < 3; i++) { x.fillStyle = '#7ed957'; x.fillRect(w * 0.08 + i * w * 0.3, h * 0.38, w * 0.24, h * 0.48); escreve(x, `${i + 1}º`, w * 0.2 + i * w * 0.3, h * 0.62, h * 0.18, '#1b1b1b', null, 900); } }, 512);
  cal.position.set(1.25, 1.3, -0.985); scene.add(cal);
  const gorros = [0, 1, 2].map((k) => { const g = gorro.clone(); g.position.set(1.1 + k * 0.15, TAMPO, -0.75); scene.add(g); return g; });
  const Xs = [0, 1, 2].map(() => { const x = xis(0.07); scene.add(x); return x; });
  const XN = xis(0.12); scene.add(XN);
  const garrOleo = garrafaOleo(); scene.add(garrOleo);
  const fioNovo = new Fio(scene, '#f2c43a', { opacidade: 0.9 });
  const pasBom = pastel(true); pasBom.scale.setScalar(1.3); pasBom.position.set(1.15, TAMPO + 0.005, -0.62); scene.add(pasBom);
  const pasRuim = pastel(false); pasRuim.scale.setScalar(1.3); pasRuim.position.set(1.36, TAMPO + 0.005, -0.62); scene.add(pasRuim);
  const papel = malha(new THREE.BoxGeometry(0.5, 0.004, 0.2), mat('#ffffff', { rugosidade: 0.95 }), [1.25, TAMPO + 0.002, -0.62]); scene.add(papel);
  const manchaPapel = malha(new THREE.CircleGeometry(0.07, 18).rotateX(-Math.PI / 2), mat('#d9b25a', { rugosidade: 0.4, opacidade: 0.7 }), [1.36, TAMPO + 0.0045, -0.6]); manchaPapel.castShadow = false; scene.add(manchaPapel);
  const pingoPastel = [0, 1].map(() => { const g = gotinha(0.006); g.material = g.material.clone(); g.material.color.set('#c9962e'); scene.add(g); return g; });
  const garPet = new Garrafa(); garPet.g.position.set(1.08, TAMPO, -0.62); scene.add(garPet.g);
  const funil = grupo([malha(new THREE.ConeGeometry(0.05, 0.07, 16, 1, true), mat('#ffd23f', { rugosidade: 0.5, dupla: true }), [0, 0.035, 0], [Math.PI, 0, 0])]);
  funil.position.set(1.08, TAMPO + 0.31, -0.62); scene.add(funil);
  const fioPet = new Fio(scene, '#3a2a14', { opacidade: 0.9 });
  const caixa = grupo([malha(new THREE.BoxGeometry(0.3, 0.22, 0.22), mat('#3fbf5f', { rugosidade: 0.7 }), [0, 0.11, 0])]);
  const caixaTxt = painel(0.26, 0.08, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); escreve(x, 'COLETA DE ÓLEO', w / 2, h / 2 + 2, h * 0.45, '#2f6b4f', null, 900, w * 0.9); }, 512);
  caixaTxt.position.set(0, 0.13, 0.112); caixa.add(caixaTxt);
  caixa.position.set(1.32, TAMPO, -0.68); scene.add(caixa);
  const BG = { lan: ceu('#fff1e0', '#ffe2c4'), coz: ceu('#fff3df', '#ffe2c4'), m: ceu('#fff4dc', '#fff4dc'), m2: ceu('#eef3f6', '#eef3f6') };

  // macros
  const M1 = [300, 2, 0], M2 = [340, 2, 0];
  [[M1, '#fff1cf'], [M2, '#eef3f6']].forEach(([p, c]) => { const s = salaMacro(c); s.position.set(...p); scene.add(s); });
  const gotas = instanciado(new THREE.IcosahedronGeometry(1, 2), mat('#ffffff', { rugosidade: 0.15 }), 40); scene.add(gotas);
  const corG = new THREE.Color();
  const bolhas = new Nuvem(scene, 18, '#e8dfb8', { opacidade: 0.8, ordem: 9 });
  const cano = canoCorte(); cano.position.set(...M2); scene.add(cano);
  const agua = instanciado(new THREE.SphereGeometry(1, 8, 6), mat('#9fd8ff', { rugosidade: 0.1, opacidade: 0.8 }), 20); scene.add(agua);

  // ---------------------------------------------------------------- Cozinheira
  const chef = new Cozinheira(); scene.add(chef.g);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = topoFixo('ÓLEO REUSADO ATÉ FICAR PRETO'); scene.add(topo);
  const pl0 = pilula('ÓLEO DA 10ª FRITURA', { fundo: '#ffd23f', larg: 0.84, alt: 0.15 }); scene.add(pl0);
  const plAnvisa = pilula('ANVISA', { fundo: '#ffffff', larg: 0.24, alt: 0.07 }); scene.add(plAnvisa);
  const plToxico = pilula('USO LONGO = SUBSTÂNCIAS TÓXICAS', { fundo: '#ffd23f', larg: 0.84 }); scene.add(plToxico);
  const icones = ['ESCURO', 'ESPUMA', 'FUMAÇA', 'CHEIRO'].map((tx) => { const p = pilula(tx, { fundo: '#ff8a80', larg: 0.3 }); scene.add(p); return p; });
  const plLixo = pilula('= TROCA', { fundo: '#ffd23f', larg: 0.3 }); scene.add(plLixo);
  const pl180 = pilula('MÁX. 180 °C, SEM FUMAÇA', { fundo: '#ffd23f', larg: 0.7 }); scene.add(pl180);
  const plEsfria = pilula('ESPERA ESFRIAR E COA', { fundo: '#ffd23f', larg: 0.62 }); scene.add(plEsfria);
  const plGuarda = pilula('FECHADO, LONGE DA LUZ', { fundo: '#ffd23f', larg: 0.66 }); scene.add(plGuarda);
  const plUSDA = pilula('USDA', { fundo: '#ffffff', larg: 0.2, alt: 0.07 }); scene.add(plUSDA);
  const plNovo = pilula('ÓLEO NOVO NO VELHO? NÃO', { fundo: '#ff8a80', larg: 0.7 }); scene.add(plNovo);
  const plIdeal = pilula('ANVISA: O IDEAL É NÃO REUTILIZAR', { fundo: '#ffffff', larg: 0.86 }); scene.add(plIdeal);
  const plPia = pilula('NA PIA, NUNCA', { fundo: '#ff8a80', larg: 0.42 }); scene.add(plPia);
  const plPet = pilula('PET FECHADA → PONTO DE COLETA', { fundo: '#ffd23f', larg: 0.86 }); scene.add(plPet);
  const bloco = blocoAprendi([
    ['ESCURO, ESPUMA, FUMAÇA, CHEIRO: TROCA', '#e0261b'],
    ['ATÉ 180 °C, SEM FUMAÇA', '#1b1b1b'],
    ['ESFRIA, COA E GUARDA FECHADO', '#1b1b1b'],
    ['NÃO COMPLETA COM ÓLEO NOVO', '#1b1b1b'],
    ['NA PIA, NUNCA', '#2f7fe0'],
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
  const FECHO = [-0.9, 0, 0.55];
  const planos = [
    [0, 'abre', 'L', 'lan', P(0, add3(TACHO, [0.03, 0.16, -0.06]), 2.5, 6, 34, { ty: 0.6, empurra: 0.95 })],
    [T.porIsso, 'olha', 'L', 'lan', P(T.porIsso, add3(LC, [0.03, 1.22, 0.08]), 3.4, 20, 12, { ty: 0.58 })],
    [T.cago - 0.4, 'cago', 'L', 'lan', P(T.cago - 0.4, add3(LC, [0.03, 1.18, 0.1]), 3.3, 26, 10, { ty: 0.56 })],
    [T.natal, 'natal', 'L', 'lan', P(T.natal, add3(TACHO, [0, 0.14, 0]), 0.75, 0, 40, { ty: 0.5 })],
    [T.usado, 'm1', 'M1', 'm', P(T.usado, M1, 4.6, 0, 6, { ty: 0.5, empurra: 0.9 })],
    [T.diarreia, 'diarreia', 'L', 'lan', P(T.diarreia, add3(COZ_LAN, [0, 1.15, 0]), 2.2, -14, 4, { ty: 0.5 })],
    [T.certo, 'sinais', 'L', 'lan', P(T.certo, add3(TACHO, [0, 0.14, 0]), 0.9, -22, 30, { ty: 0.58 })],
    [T.aposenta, 'aposenta', 'L', 'lan', P(T.aposenta, add3(TACHO, [0, 0.16, 0]), 1.1, -30, 26, { ty: 0.58 })],
    [T.reusar, 'termo', 'K', 'coz', P(T.reusar, add3(BOCA, [0.04, 0.16, 0]), 0.85, -25, 28, { ty: 0.55 })],
    [T.depois, 'esfria', 'K', 'coz', P(T.depois, add3(MESA, [0, 0.12, 0]), 0.75, 0, 30, { ty: 0.55 })],
    [T.guarda, 'pote', 'K', 'coz', P(T.guarda, add3(MESA, [0, 0.1, 0]), 0.7, 0, 18, { ty: 0.55 })],
    [T.demorar, 'gel', 'K', 'coz', P(T.demorar, [2.82, 0.75, -0.5], 1.4, 0, 6, { ty: 0.5 })],
    [T.assim, 'meses', 'K', 'coz', P(T.assim, [1.25, 1.12, -0.85], 1.5, 0, 8, { ty: 0.48 })],
    [T.naoE, 'novo', 'K', 'coz', P(T.naoE, add3(BOCA, [-0.12, 0.22, 0.1]), 1.6, 35, 14, { ty: 0.5 })],
    [T.anvisa, 'anvisa', 'K', 'coz', P(T.anvisa, add3(BOCA, [0, 0.14, 0]), 0.8, 0, 36, { ty: 0.58 })],
    [T.velho, 'pasteis', 'K', 'coz', P(T.velho, [1.255, TAMPO + 0.04, -0.62], 1.35, 0, 30, { ty: 0.55 })],
    [T.jogar, 'cano', 'M2', 'm2', P(T.jogar, add3(M2, [2.5, 0, 0]), 3.6, 72, 8, { ty: 0.48, empurra: 0.92 })],
    [T.garrafa, 'pet', 'K', 'coz', P(T.garrafa, [1.2, TAMPO + 0.17, -0.65], 1.5, 0, 14, { ty: 0.55 })],
    [T.manda, 'manda', 'K', 'coz', P(T.manda, add3(FECHO, [0, 1.0, 0]), 2.6, 8, 6, { ty: 0.5 })],
    [T.parabens, 'fecho', 'K', 'coz', P(T.parabens, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3 })],
    [T.tem, 'apostila', 'K', 'coz', P(T.tem, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3, empurra: 0.97 })],
  ];
  const cam = roteiroCamera(planos.map((p) => p[4]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  const alegre = (c) => { c.expressao('feliz'); c.cab.olhoD.visible = true; c.cab.piscaD.visible = false; };
  const colocar = (c, p, rot) => { c.g.visible = true; c.g.position.set(...p); c.g.rotation.set(0, rot, 0); c.andar(0, 0); c.cab.g.rotation.set(0, 0, 0); c.g.updateMatrixWorld(true); };
  const franze = (c) => { c.expressao('meh'); const h = c.cab; h.sobE.rotation.z = 0.22; h.sobD.rotation.z = -0.22; h.sobE.position.y = 0.19; h.sobD.position.y = 0.19; };
  const ic = (obj, p, t0, t) => { const k = pop(t, t0, 0.3); obj.visible = t > t0 && k > 0.01; obj.position.set(...p); obj.scale.setScalar(Math.max(0.001, k)); obj.quaternion.copy(tela.q); };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, nome, cena, bg] = planos[i];
    scene.background = BG[bg];
    focarSombra(cena === 'L' ? [LC[0], 0.8, -0.4] : cena === 'K' ? [0.8, 0.8, -0.5] : [M1[0], 0.8, 0]);
    const u = t - cut;

    // ---------------- tela
    tela.pin(topo, 0.5, 0.072, 0.9, topo.userData.larg, 0.4);
    const k0 = t < 1.6 ? 1 : 1 - S(t, 1.6, 1.85);
    pl0.visible = false;
    tela.janela(plToxico, t, T.usado + 0.3, T.diarreia - 0.05, 0.5, 0.2, 0.84, plToxico.userData.larg, 0.4);
    tela.janela(plAnvisa, t, T.usado + 0.5, T.diarreia - 0.05, 0.5, 0.26, 0.24, plAnvisa.userData.larg, 0.4);
    const tIc = [T.certo + 0.9, T.espuma, T.fumaca, T.cheiro];
    icones.forEach((p, k) => tela.janela(p, t, tIc[k], T.reusar - 0.05, k % 2 ? 0.72 : 0.28, 0.2 + Math.floor(k / 2) * 0.06, 0.3, p.userData.larg, 0.4));
    tela.janela(plLixo, t, T.aposenta, T.reusar - 0.05, 0.5, 0.33, 0.3, plLixo.userData.larg, 0.4);
    tela.janela(pl180, t, T.reusar + 0.6, T.depois - 0.05, 0.5, 0.2, 0.7, pl180.userData.larg, 0.4);
    tela.janela(plEsfria, t, T.depois + 0.3, T.guarda - 0.05, 0.5, 0.2, 0.62, plEsfria.userData.larg, 0.4);
    tela.janela(plGuarda, t, T.guarda + 0.3, T.assim - 0.05, 0.5, 0.2, 0.66, plGuarda.userData.larg, 0.4);
    tela.janela(plUSDA, t, T.assim + 0.2, T.naoE - 0.05, 0.5, 0.18, 0.2, plUSDA.userData.larg, 0.4);
    tela.janela(plNovo, t, T.naoE + 0.6, T.anvisa - 0.05, 0.5, 0.2, 0.7, plNovo.userData.larg, 0.4);
    tela.janela(plIdeal, t, T.anvisa + 0.2, T.velho - 0.05, 0.5, 0.2, 0.86, plIdeal.userData.larg, 0.4);
    tela.janela(plPia, t, T.pia + 0.2, T.garrafa - 0.05, 0.5, 0.2, 0.42, plPia.userData.larg, 0.4);
    tela.janela(plPet, t, T.garrafa + 0.2, T.manda - 0.05, 0.5, 0.2, 0.86, plPet.userData.larg, 0.4);
    const kb = t < T.parabens ? 0 : t < T.tem + 0.2 ? Math.min(1, pop(t, T.parabens, 0.35)) : 1 - S(t, T.tem + 0.2, T.tem + 0.45);
    bloco.visible = kb > 0.002;
    if (bloco.visible) tela.pin(bloco, 0.56, 0.36, 0.88, bloco.userData.larg, 0.4, kb);
    const kc = t < T.tem + 0.3 ? 0 : pop(t, T.tem + 0.3, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.72, 0.42 + 0.006 * Math.sin(t * 2.5), 0.4, capa.userData.larg, 0.4, kc * (1 + 0.015 * Math.sin(t * 3.1)));

    // ---------------- lanchonete: tacho preto, espuma, fumaça, gorrinho, batatas na escumadeira
    tacho.anima(t, 1);
    fumLan.set(add3(TACHO, [0, 0.14, 0]), cena === 'L' ? 0.8 : 0, t, { alt: 0.35, abertura: 0.08, vel: 0.4, tam: 0.03 });
    gorro.visible = cena === 'L';
    plOleo.visible = cena === 'L' && !['natal', 'sinais', 'aposenta'].includes(nome); hasteOleo.visible = false;
    gorro.position.set(TACHO[0] - 0.07 + 0.01 * Math.sin(t), TACHO[1] + 0.122, TACHO[2] + 0.05); gorro.rotation.set(0.1 * Math.sin(t * 1.3), t * 0.3, 0.15);
    const closeT = ['natal', 'sinais', 'aposenta'].includes(nome);
    atend.g.visible = cena === 'L' && !closeT;
    if (closeT) { esc.visible = false; bat.set(add3(TACHO, [0.03, 0.125, 0.02]), 0.8, 1, 0.07); }
    else if (atend.g.visible) {
      colocar(atend, ATEND, -0.25);
      atend.g.position.y += 0.26; atend.g.updateMatrixWorld(true);
      atend.cab.g.rotation.set(0.3, 0.15, 0);
      if (nome === 'cago' || nome === 'diarreia') atend.expressao('meh'); else alegre(atend);
      const sobe = 0.5 - 0.5 * Math.cos(t * 2.4);
      const cesta = add3(TACHO, [0.0, 0.125 + 0.12 * sobe, 0.03]);
      // escumadeira: cesta levantando batata do óleo, cabo subindo até a mão
      const mao = add3(TACHO, [-0.1, 0.36 + 0.1 * sobe, -0.12]);
      pingosLan.forEach((g, n) => { const f = (t * 1.6 + n / 4) % 1; g.visible = sobe > 0.25; g.position.set(cesta[0] - 0.03 + 0.02 * n, cesta[1] - 0.01 - (cesta[1] - TACHO[1] - 0.125) * f, cesta[2] + 0.01 * (n % 2)); });
      atend.maos({ a: { mundo: mao }, b: { local: [0.26, 0.82, 0.3] } });
      const m = atend.mao(0);
      const A = new THREE.Vector3(...cesta), B = new THREE.Vector3(m.x, m.y, m.z);
      const d = B.clone().sub(A); const len = d.length();
      esc.visible = true; esc.position.copy(A); esc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); esc.scale.set(1, len / 0.3, 1);
      bat.set(add3(cesta, [0, 0.008, 0]), 0.8, 1, 0.04);
    } else { esc.visible = false; bat.set([0, -10, 0], 0, 0); }
    if (!(atend.g.visible && !closeT)) pingosLan.forEach((g) => { g.visible = false; });

    // ---------------- casa
    const k = cena === 'K';
    panela.anima(t, nome === 'anvisa' || nome === 'novo' ? 0.6 : 0);
    panela.cor(nome === 'novo' ? lerp(0.35, 0.85, S(t, T.novo, T.novo + 1.2)) : nome === 'anvisa' ? 0.85 : 0.35);
    termo.visible = nome === 'termo';
    const fumaK = nome === 'termo' ? Math.max(0, Math.sin(Math.PI * clamp((u - 1.2) / 2.0))) : 0;
    fumCasa.set(add3(BOCA, [0, 0.14, 0]), fumaK, t, { alt: 0.25, abertura: 0.05, vel: 0.5, tam: 0.02 });
    fg.setFogo?.(3, nome === 'termo' ? 1 - 0.6 * S(u, 2.5, 3.0) : 0, t);
    const coando = nome === 'esfria';
    tig.visible = peneira.visible = oleoTig.visible = coando;
    migalhas.visible = coando;
    pingos.forEach((g, n) => { const f = (u * 1.4 + n / 3) % 1; g.visible = coando && u > 1.5; g.position.set(MESA[0] + 0.02 * (n - 1), TAMPO + 0.1 - 0.05 * f, MESA[2]); });
    pote.visible = nome === 'pote' || nome === 'gel';
    if (nome === 'pote') pote.position.set(...MESA);
    if (nome === 'gel') pote.position.set(2.82, 0.6, -0.55);
    cal.visible = nome === 'meses';
    gorros.forEach((g) => { g.visible = nome === 'meses'; });
    Xs.forEach((x, n) => ic(x, [1.1 + n * 0.15, TAMPO + 0.12, -0.7], nome === 'meses' ? T.natais + n * 0.25 : 999, t));
    // óleo novo: a Cozinheira despeja com a garrafa na mão
    garrOleo.visible = false; fioNovo.set(t, 0, -1, [0, 0, 0], [0, 0, 0], 0.01);
    pasBom.visible = pasRuim.visible = papel.visible = manchaPapel.visible = nome === 'pasteis';
    pingoPastel.forEach((g, n) => { const f = (u * 1.2 + n / 2) % 1; g.visible = nome === 'pasteis'; g.position.set(1.38 + 0.03 * n, TAMPO + 0.02 - 0.012 * f, -0.6); });
    garPet.g.visible = funil.visible = caixa.visible = nome === 'pet';
    garPet.nivel(nome === 'pet' ? S(u, 0.2, 1.8) * 0.85 : 0);
    garPet.tampa.visible = nome === 'pet' && u > 2.0;
    funil.visible = nome === 'pet' && u <= 2.0;
    fioPet.set(t, nome === 'pet' ? cut + 0.1 : -9, nome === 'pet' ? cut + 1.8 : -8, [1.08, TAMPO + 0.36, -0.62], [1.08, TAMPO + 0.22, -0.62], 0.006);
    ic(XN, add3(BOCA, [0.12, 0.3, 0.05]), nome === 'novo' ? T.novo + 0.8 : 999, t);

    // ---------------- macros
    const m1 = cena === 'M1';
    for (let n = 0; n < 40; n++) {
      if (!m1) { gotas.setMatrixAt(n, ZERO); continue; }
      const kk = S(u, 0.4, 2.4);
      const sx = ruido(n, 1) * 1.8, sy = ruido(n, 2) * 1.3;
      const cad = Math.floor(n / 8), pos = n % 8;
      const cx = -1.6 + pos * 0.42, cy = -1.0 + cad * 0.5 + 0.12 * Math.sin(pos * 1.3);
      poe(gotas, n, M1[0] + lerp(sx, cx, kk), M1[1] + lerp(sy, cy, kk), M1[2] + ruido(n, 3) * 0.3, 0.17 + 0.03 * kk);
      corG.set('#f2c43a').lerp(new THREE.Color('#3a2410'), kk); gotas.setColorAt(n, corG);
    }
    gotas.instanceMatrix.needsUpdate = true; if (gotas.instanceColor) gotas.instanceColor.needsUpdate = true;
    bolhas.set(add3(M1, [0, -1.6, 0.5]), m1 ? S(u, 0.8, 1.6) : 0, t, { alt: 2.6, abertura: 2.0, vel: 0.5, tam: 0.12 });
    const m2 = cena === 'M2';
    cano.userData.set(m2 ? S(u, 0.4, 3.5) : 0);
    for (let n = 0; n < 20; n++) {
      if (!m2) { agua.setMatrixAt(n, ZERO); continue; }
      const vel = 1 - 0.85 * S(u, 1.5, 4.0);
      const x = -2.2 + ((u * 1.6 * vel + n * 0.22) % 4.4);
      const rr = 0.85 - 0.75 * S(u, 0.4, 3.5); poe(agua, n, M2[0] + 2.0 + x * 0.3, M2[1] + ruido(n, 5) * rr * 0.55, M2[2] + ruido(n, 6) * rr * 0.55, 0.05 + 0.04 * rr);
    }
    agua.instanceMatrix.needsUpdate = true;

    // ---------------- Cozinheira
    chef.g.visible = false;
    alegre(chef);
    switch (nome) {
      case 'abre': break;
      case 'olha': {
        colocar(chef, COZ_LAN, 0.95);
        chef.cab.g.rotation.set(0.12, 0.1, 0);
        chef.maos({});
        if (nome === 'olha' && u > 0.6) { chef.expressao('susto'); }
        
        break;
      }
      case 'cago': case 'diarreia': {
        colocar(chef, COZ_LAN, nome === 'cago' ? 0.9 : -0.25);
        chef.expressao(nome === 'cago' && t > T.cago - 0.1 ? 'aperto' : 'meh');
        if (nome === 'diarreia') franze(chef);
        const k2 = 0.02 * Math.sin(t * 9);
        chef.maos({ a: { local: [-0.12, 0.8 + k2, 0.27] }, b: { local: [0.12, 0.78 - k2, 0.27] } });
        chef.g.position.y = -0.01 * Math.abs(Math.sin(t * 8));
        break;
      }
      case 'novo': {
        colocar(chef, [BOCA[0] - 0.55, 0, BOCA[2] + 0.35], Math.PI / 2 + 0.6);
        chef.cab.g.rotation.x = 0.3;
        const inc = S(u, 0.3, 1.0);
        const bico = add3(BOCA, [-0.03, 0.3, 0.02]);
        const mao = add3(bico, [-0.12, 0.02 + 0.05 * (1 - inc), 0.03]);
        chef.maos({ qualquer: { mundo: mao } });
        const ma = chef.mao(chef.mao(0).distanceTo(new THREE.Vector3(...mao)) < chef.mao(1).distanceTo(new THREE.Vector3(...mao)) ? 0 : 1);
        garrOleo.visible = true; garrOleo.position.set(ma.x + 0.04, ma.y - 0.04, ma.z); garrOleo.rotation.set(0, 0, -1.9 * inc);
        fioNovo.set(t, cut + 1.0, cut + 2.4, [ma.x + 0.11, ma.y - 0.02, ma.z], add3(BOCA, [0, 0.12, 0]), 0.008);
        break;
      }
      case 'manda': colocar(chef, FECHO, 0.2); chef.maos({ b: { local: [0.3, 1.1, 0.42] } }); break;
      case 'fecho': colocar(chef, FECHO, 0.25); chef.maos({ b: { local: [0.5, 1.22, 0.22] } }); break;
      case 'apostila': {
        colocar(chef, FECHO, 0.25);
        chef.maos({ a: { local: [-0.36 + 0.07 * Math.sin(u * 8), 1.42, 0.16] }, b: { local: [0.52, 1.18 + 0.02 * Math.sin(u * 3), 0.22] } });
        chef.cab.g.rotation.z = 0.06 * Math.sin(u * 2.2);
        break;
      }
      default: break;
    }
  }

  return { camera: cam, atualizar, rotulos: [
    { texto: 'Óleo novo', de: T.velho + 0.3, ate: T.jogar - 0.1, alvo: [1.15, TAMPO + 0.06, -0.62] },
    { texto: 'No óleo velho', de: T.velho + 0.8, ate: T.jogar - 0.1, alvo: [1.36, TAMPO + 0.06, -0.62], deslocY: -0.09 * H },
    { texto: 'Cano da pia', de: T.jogar + 0.2, ate: T.pia + 0.4, alvo: [M2[0] + 2.5, M2[1] - 1.12, M2[2]], deslocY: 0 },
    { texto: 'Gordura endurecendo', de: T.pia + 0.6, ate: T.garrafa - 0.1, alvo: [M2[0] + 2.5, M2[1] - 1.12, M2[2]], deslocY: 0 },
  ] };
}
