// Culinária, Ep. 76 (Natal 6/20): maionese de batata. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho ("Você conhece alguém que..."): close da mesma tigela de maionese virada purê (pasta amarela empelotada, sem cubo
// nenhum, farelo); a colher levanta uma bola de purê que estica e cai (plop). Plano médio de gorro: ela solta a colher,
// pega o celular de desenho e marca alguém (@ MARCAR -> lista -> MARCADO), aponta pra quem assiste e, no "porra", aponta o
// purê (o palavrão mira a situação, nunca a pessoa marcada). Série (gesto v2 do ep. 72): junta as mãos, balança, abre e
// pisca; placa 🎄 6/20 que vai pro canto. Receita: bloco de batata cortado em cubos iguais (régua); a tábua derrama os
// cubos na água fria, colher de sal; flash da água fervendo desmanchando os cubos (X); fogo médio, fervura mansa, 20 min;
// o garfo entra e o cubo sobe inteiro; a escumadeira tira as batatas pro escorredor; cenoura na mesma água (5 a 8 min);
// a panela escorre no escorredor (vapor que some); molho na tigela: maionese, cebola picada, mostarda, limão, sal e
// pimenta; os legumes frios caem do escorredor e a espátula dobra de leve (cubo continua cubo); salsinha e cebolinha;
// geladeira (2 H); mesa da ceia com ampulheta 2 H que vira 1 H no calorão; fecho de gorro com a tigela, MAIONESE DE
// BATATA num bloco só e FALTAM 14 (ela aponta pro lado do botão de seguir).
// Regras: closes com câmera alta e só o braço fino; objetos presos à mão; legenda a 80%; fogo em camadas; sem bebida.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { pop, clamp, lerp, ruido } from 'anim';
import { Confete, Nuvem, canvasTex, instanciado, poe, qEuler, ZERO, alinhar } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, cronometro, solzinho, escorredor } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, trilha, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { Geladeira, mesa } from './pecas54.js';
import { ilha, tabua } from './pecas55.js';
import { vestirGorro, maoAponta, PiscaPisca, colherServir, poteMaionese, Ampulheta, Termometro, vinheta, Fogo, TigelaFunda, guardanapo, bolaNatal } from './pecas71.js';
import {
  COR, COR_BAT, COR_CEN, Cubos, Maionese, celular, regua, batataCasca, meioLimao, tigelinha, Panela, xicara, Bolhas, maoAberta, placaSerie,
  placaTexto, placaFaltam,
} from './pecas76.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['purê', 'fria', 'desmancha', 'mansa', 'firme', 'esfria', 'leve', 'apertar', 'cubo', 'geladeira', 'máximo', 'nove'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
const Z1 = new THREE.Vector3(0, 0, 1);
const G = 5.5;   // gravidade "de desenho" (a mesma das quedas do calmo.js)

/** Faca de chef (do ep. 72): lâmina comprida em x (fio em y = 0, de x -0.1 a 0.1), cabo preto em +x. */
function facaChef() {
  const g = grupo([malha(new THREE.BoxGeometry(0.2, 0.044, 0.003), mat('#eef2f6', { metal: 0.5, rugosidade: 0.2, emissivo: '#5a6670', brilho: 0.4 }), [0, 0.022, 0])]);
  g.add(malha(new THREE.BoxGeometry(0.1, 0.024, 0.016), mat('#1d1e22', { rugosidade: 0.6 }), [0.15, 0.02, 0]));
  g.userData.pega = [0.15, 0.02, 0];
  return g;
}
/** Escumadeira de cabo curto: disco furado (raio R) na origem, cabo subindo para -z. pega na ponta do cabo. */
function escumadeiraCurta(R = 0.085) {
  const { tex } = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#c9d0d8'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill();
    x.fillStyle = '#2b2f36';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const px = 16 + i * 16, py = 16 + j * 16; if ((px - 64) ** 2 + (py - 64) ** 2 < 2700) { x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill(); } }
  });
  const g = grupo([malha(new THREE.CircleGeometry(R, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }))]);
  g.add(malha(new THREE.TorusGeometry(R, 0.003, 5, 32), mat('#c9d0d8', { metal: 0.6 }), [0, 0.001, 0], [Math.PI / 2, 0, 0]));
  const A = [0, 0.004, -R], Bp = [0, 0.1, -R - 0.23];
  const cabo = malha(new THREE.CylinderGeometry(0.005, 0.005, 1, 6).translate(0, 0.5, 0), mat('#c9d0d8', { metal: 0.6 }));
  alinhar(cabo, A, Bp); cabo.scale.set(1, Math.hypot(...sub3(Bp, A)), 1);
  g.add(cabo);
  g.add(malha(new THREE.BoxGeometry(0.02, 0.016, 0.07), mat('#1d1e22', { rugosidade: 0.6 }), add3(Bp, [0, -0.01, 0.03]), [-0.4, 0, 0]));
  g.userData = { pega: add3(Bp, [0, -0.01, 0.02]), R };
  return g;
}

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    e1: q('e a batata'), batata1: q('batata'), vira: q('vira'), pure: q('purê'),
    essa: q('Essa'), pessoa: q('pessoa'), precisa: q('precisa'), ver: q('ver'), isso: q('isso'), porra: q('porra'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), hoje: q('hoje'), mai2: q('maionese', 2), bat2: q('batata', 2),
    seiscentos: q('Seiscentos'), gramas: q('gramas'), cubos: q('cubos'), mesmo: q('mesmo'), tamanho: q('tamanho'),
    parece: q('Parece'), entra1: q('entra'), agua1: q('água'), fria: q('fria'), meia1: q('meia'), colher1: q('colher'), sal1: q('sal'),
    na1: q('Na fervendo'), fervendo: q('fervendo'), desmancha: q('desmancha'), fora: q('fora'),
    fogo: q('Fogo'), medio: q('médio'), fervura: q('fervura'), mansa: q('mansa'), uns: q('uns'), vinte2: q('vinte', 2), minutos1: q('minutos'),
    o: q('O garfo'), garfo: q('garfo'), entra2: q('entra', 2), continua: q('continua'), firme: q('firme'), tira: q('Tira'),
    mesma: q('Na mesma'), uma1: q('uma cenoura'), cenoura: q('cenoura'), picada: q('picada'), cinco: q('cinco'), oito: q('oito'), minutos2: q('minutos', 2),
    escorre: q('Escorre'), esfria: q('esfria'),
    molho: q('Molho'), xicara: q('uma xícara'), mai3: q('maionese', 3), pote: q('pote'), meia2: q('meia cebola'), cebola: q('cebola'), bem: q('bem picada'),
    colher2: q('uma colher de chá de mostarda'), mostarda: q('mostarda'), limao0: q('uma de limão'), limao: q('limão'), sal2: q('sal', 2), pimenta: q('pimenta'),
    junta: q('Junta'), legumes: q('legumes'), frios: q('frios'), mexendo: q('mexendo'), leve: q('leve'), sem: q('sem apertar'), apertar: q('apertar'), cubo1: q('cubo'), cubo2: q('cubo', 2),
    duas1: q('Duas colheres'), salsinha: q('salsinha'), cebolinha: q('cebolinha'), duas2: q('duas horas de'), geladeira: q('geladeira'),
    mesa: q('Na mesa'), duas3: q('duas horas no'), maximo: q('máximo'), calorao: q('calorão'), uma5: q('uma', 5),
    parabens: q('Parabéns'), agora: q('Agora'), fazer: q('fazer'), mai4: q('maionese', 4),
    faltam: q('Faltam'), catorze: q('nove'), segue: q('Segue'), ceia: q('ceia'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    s1: T.batata1 - 0.1, s2: T.trend - 0.15, s3: T.seiscentos - 0.12, s4: T.parece - 0.12, s5: T.na1 - 0.1, s6: T.fogo - 0.12,
    s7: T.o - 0.12, s7b: T.tira - 0.26, s8: T.escorre - 0.14, s9: T.molho - 0.12, s9b: T.colher2 - 0.1, s10: T.junta - 0.12,
    s10b: T.cubo1 - 0.75, s11: T.duas2 - 0.55, s12: T.mesa - 0.12, s13: T.parabens - 0.12, s14: T.faltam - 0.12,
  };

  // ---------------------------------------------------------------- cenário
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  // a geladeira fixa da cozinha sai: no lugar dela entra a que abre
  coz.g.children.forEach((o) => { const p = o.position; if (p.x > 2.4 && p.x < 3.25 && p.z > -1.05 && p.z < -0.2 && p.y < 2.0) o.visible = false; });
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  il.traverse((o) => { if (o.isInstancedMesh) o.visible = false; });   // os cones azuis saem: o fogo é em línguas de chama
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  // na ilha (mise en place): tábua, panela, escorredor, tigela grande e os potinhos do molho
  const BD = [-0.42, TOPO, 0.8], WD = add3(BD, [0, 0.016, 0]);
  const TK = [-0.92, TOPO, 0.76];
  const POTE = [-1.12, TOPO, 0.6], MOST = [-1.22, TOPO, 0.94], CEB = [-0.66, TOPO, 0.62], VERD = [-0.66, TOPO, 0.98], LIM = [-1.26, TOPO, 0.74];
  const CEN = [-0.3, TOPO, 0.6], ESC = [0.24, TOPO, 0.84], BCASCA = [-0.5, TOPO, 0.6];
  // mesa da ceia
  const MS = [1.45, 0, 0.75];
  const ms = mesa(1.15, 0.72, 0.78); ms.position.set(...MS); scene.add(ms);
  const MT = ms.userData.topo;
  const TRV = [1.42, MT, 0.6];
  const gdn = guardanapo(); gdn.position.set(1.66, MT, 0.42); gdn.rotation.y = -0.3; scene.add(gdn);
  const bola = bolaNatal(); bola.position.set(1.66, MT, 0.88); scene.add(bola);
  const bola2 = bolaNatal('#1f8a46'); bola2.position.set(1.12, MT, 0.46); bola2.rotation.y = 1.2; scene.add(bola2);
  const JAR = [1.08, MT, 0.7];
  const AMP = [1.665, MT, 0.68], THM = [1.775, MT, 0.58];
  const GL = [2.82, 0, -0.62];
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const PRATV = [2.86, 0.956, -0.53];
  const luzes = [
    new PiscaPisca(scene, [
      [[-3.25, 2.1, -0.962], [-2.47, 2.1, -0.962], 0.06], [[-2.47, 2.2, -0.93], [-1.53, 2.2, -0.93], 0.08], [[-1.53, 2.1, -0.962], [-0.68, 2.1, -0.962], 0.06],
      [[-0.66, 2.1, -0.765], [0, 2.1, -0.765], 0.06], [[0, 2.1, -0.765], [0.66, 2.1, -0.765], 0.06],
    ], 7),
    new PiscaPisca(scene, [
      [[0.76, 1.52, -0.962], [1.54, 1.52, -0.962], 0.08], [[1.54, 1.52, -0.962], [2.32, 1.52, -0.962], 0.08],
      [[0.76, 1.755, -0.615], [1.54, 1.755, -0.615], 0.06], [[1.54, 1.755, -0.615], [2.32, 1.755, -0.615], 0.06],
    ], 8),
  ];

  // ---------------------------------------------------------------- Cozinheira
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gorro = vestirGorro(chef);
  const maosAb = [maoAberta(-1), maoAberta(1)]; maosAb.forEach((m) => scene.add(m));
  const dedo = maoAponta(); chef.corpo.add(dedo);
  const CM = [1.45, 0, 0.04], CG = [-0.55, 0, 0.2], CGL = [2.2, 0, 0.1];

  // ---------------------------------------------------------------- objetos
  const SP = 1.2, sB = 0.0275, sC = 0.0165;
  const pan = new Panela(0.11); pan.g.scale.setScalar(SP); scene.add(pan.g);
  const fogoC = new Fogo(scene, 16);
  const tab = tabua(0.36, 0.26); scene.add(tab);
  const bcasca = batataCasca(); bcasca.position.set(...BCASCA); bcasca.rotation.y = 0.5; scene.add(bcasca);
  const faca = facaChef(); faca.scale.setScalar(1.35); scene.add(faca);
  const reg = regua(0.22); scene.add(reg);
  const esc = escorredor(); esc.g.scale.setScalar(0.9); scene.add(esc.g);
  const escu = escumadeiraCurta(); scene.add(escu);
  const gf = garfo(); gf.scale.setScalar(0.75); scene.add(gf);
  const tigCen = tigelinha('#3f8cff', 0.06); scene.add(tigCen);
  const tigCeb = tigelinha('#1f8a46', 0.055); scene.add(tigCeb);
  const cebDentro = grupo(); tigCeb.add(cebDentro);
  for (let i = 0; i < 16; i++) cebDentro.add(malha(new THREE.BoxGeometry(0.008, 0.006, 0.008), mat(COR.cebola, { rugosidade: 0.3, emissivo: '#fffbe8', brilho: 0.12 }), [Math.cos(i * 2.4) * 0.03 * Math.sqrt((i + 0.5) / 16), 0.012 + 0.004 * (i % 3), Math.sin(i * 2.4) * 0.03 * Math.sqrt((i + 0.5) / 16)], [i, i * 2, 0]));
  const tigVer = tigelinha('#ffd23f', 0.05); tigVer.position.set(...VERD); scene.add(tigVer);
  for (let i = 0; i < 18; i++) tigVer.add(malha(new THREE.IcosahedronGeometry(0.0045, 0), mat(i % 3 ? '#2f8f2e' : '#79cf4e', { rugosidade: 0.5 }), [Math.cos(i * 2.4) * 0.026 * Math.sqrt((i + 0.5) / 18), 0.012 + 0.003 * (i % 3), Math.sin(i * 2.4) * 0.026 * Math.sqrt((i + 0.5) / 18)], [i, i, 0], [1, 0.4, 1]));
  const lim = meioLimao(); lim.scale.setScalar(1.6); scene.add(lim);
  const potM = grupo([malha(new THREE.CylinderGeometry(0.028, 0.03, 0.06, 16), mat('#f2c21f', { rugosidade: 0.4 }), [0, 0.03, 0]), malha(new THREE.CylinderGeometry(0.029, 0.029, 0.016, 16), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.068, 0])]);
  potM.position.set(...MOST); scene.add(potM);
  const poteI = poteMaionese(); poteI.scale.setScalar(1.15); poteI.position.set(...POTE); poteI.rotation.y = 0.35; poteI.userData.tampa.visible = false; scene.add(poteI);
  const tampaI = malha(new THREE.CylinderGeometry(0.044, 0.044, 0.022, 24), mat('#2f6fe0', { rugosidade: 0.4 })); tampaI.scale.setScalar(1.15); tampaI.position.set(...add3(POTE, [-0.09, 0.013, 0.07])); scene.add(tampaI);
  const xic = xicara(); xic.scale.setScalar(1.2); scene.add(xic);
  const blob = malha(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: COR.maionese, roughness: 0.2 })); scene.add(blob);
  const colC = AC.colherSopa(); colC.scale.setScalar(1.2); scene.add(colC);
  const mCap = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, flatShading: true });
  const capC = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mCap, [0, 0.002, 0], undefined, [0.018, 0.01, 0.024]);
  colC.add(capC);
  const esp = AC.espatula(); esp.scale.setScalar(1.3); scene.add(esp);
  // as duas tigelas grandes (ilha e mesa) com a maionese dentro
  const tigI = new TigelaFunda(); tigI.g.position.set(...TK); scene.add(tigI.g);
  const salI = new Maionese(tigI.g);
  const tigM = new TigelaFunda(); tigM.g.position.set(...TRV); scene.add(tigM.g);
  const salM = new Maionese(tigM.g);
  const poteM = poteMaionese(); poteM.scale.setScalar(1.25); poteM.position.set(...JAR); poteM.rotation.y = 0.15; scene.add(poteM);
  const colSv2 = colherServir(); colSv2.scale.setScalar(1.2); colSv2.userData.conteudo.visible = false;
  colSv2.position.set(-0.035, 0.12, 0.01); colSv2.rotation.set(0.08, -Math.PI / 2, 0.12); tigM.g.add(colSv2);   // concha enterrada, cabo saindo pela direita
  const luzQ = new THREE.PointLight('#ffeacc', 0, 1.1, 2); scene.add(luzQ);
  const LUZ_Q = 0.7;
  // creme molhado: o reflexo do ambiente fica mais forte só no creme (brilho especular visível)
  for (const sal of [salI, salM]) for (const m of [sal.mCreme, sal.capa.material, sal.massa.material]) { m.envMap = scene.environment; m.envMapIntensity = 1.15; m.roughness = 0.22; m.needsUpdate = true; }   // luz quente e brilho no creme da comida pronta
  const colSv = colherServir(); colSv.scale.setScalar(1.2); colSv.userData.conteudo.visible = false; scene.add(colSv);
  const mPureB = new THREE.MeshStandardMaterial({ color: COR.pure, roughness: 0.8 });
  const blobP = malha(tremer(new THREE.IcosahedronGeometry(1, 2), 0.13, 21), mPureB); scene.add(blobP);
  const fioP = malha(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, 0.5, 0), mPureB); fioP.castShadow = false; scene.add(fioP);
  const cel = celular(); cel.scale.setScalar(1.35); scene.add(cel);
  const amp = new Ampulheta(); scene.add(amp.g);
  const termo = new Termometro(); scene.add(termo.g);
  const sol = solzinho(0.055); scene.add(sol);
  // cubos soltos no mundo (tábua -> panela -> escumadeira -> escorredor) e os do flash
  const batW = new Cubos(scene, 72, COR_BAT, { rugosidade: 0.5, brilhoE: 0.06, emissivo: '#5a4400' });
  const cenW = new Cubos(scene, 40, COR_CEN, { rugosidade: 0.35, brilhoE: 0.1, emissivo: '#ff4a00', semente: 3 });
  const batF = new Cubos(scene, 20, COR_BAT, { rugosidade: 0.6, semente: 9 });
  const GEO_ROIDO = (() => { const g = new THREE.IcosahedronGeometry(0.5, 1); return g; })();
  const batFR = new Cubos(scene, 20, ['#ead083', '#e4c977'], { rugosidade: 0.85, geo: GEO_ROIDO, semente: 9 });
  const migF = instanciado(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#efd88e', roughness: 0.85, flatShading: true }), 70); scene.add(migF);
  // efeitos
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.55, ordem: 9 });
  const vaporE = new Nuvem(scene, 22, '#ffffff', { opacidade: 0.6, ordem: 9 });
  const bolhas = new Bolhas(scene, 34);
  const resp = new AC.Respingo(scene, '#d6eef4', 12);
  const respP = new AC.Respingo(scene, COR.pure, 12);
  const respM = new AC.Respingo(scene, COR.maionese, 10);
  const poSal = new AC.Po(scene, '#ffffff', { n: 50, nuvem: 0 });
  const CUBO = new THREE.BoxGeometry(1, 1, 1), GOTA = new THREE.IcosahedronGeometry(1, 1);
  const salQ = new Queda(scene, CUBO, mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 22, { jit: 0.025 });
  const pimQ = new Queda(scene, CUBO, mat(COR.pimenta), 26, { jit: 0.025 });
  const limQ = new Queda(scene, GOTA, mat('#d8f07a', { rugosidade: 0.08, emissivo: '#9fc23a', brilho: 0.25 }), 14, { jit: 0.012 });
  const fioAgua = new Fio(scene, '#8fcbe6', { opacidade: 0.85 });
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.material) { o.material = new THREE.MeshBasicMaterial({ color: '#e8160c', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 12; } });
  const OK1 = check(0.07); scene.add(OK1);
  OK1.traverse((o) => { if (o.material) { o.material = new THREE.MeshBasicMaterial({ color: '#2fbf4f', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 12; } });
  const conf = new Confete(scene, 140);
  const crono = cronometro();
  crono.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; o.material.transparent = true; o.renderOrder = 12 + (o.geometry?.type === 'PlaneGeometry' ? 2 : o.geometry?.parameters?.depth < 0.02 ? 1 : 0); } });
  scene.add(crono.g);

  // ---------------------------------------------------------------- placas
  const plSerie = placaSerie(11, false), plCanto = placaSerie(11, true), vin = vinheta();
  const plBat = placaLinhas(['600 g DE BATATA', 'EM CUBOS IGUAIS'], { larg: 0.72, lh: 0.11, fonte: 0.6 });
  const plAgua = placaLinhas(['ÁGUA FRIA', '+ ½ COL. CHÁ DE SAL'], { larg: 0.72, lh: 0.11, fonte: 0.6 });
  const plFerv = placaLinhas(['FOGO MÉDIO', 'FERVURA MANSA · ~20 MIN'], { larg: 0.86, lh: 0.11, fonte: 0.58 });
  const plCen = placaLinhas(['CENOURA: 5 A 8 MIN'], { faixa: false, larg: 0.78, lh: 0.12, fonte: 0.58 });
  const plMol1 = placaLinhas(['1 XÍC. MAIONESE', '½ CEBOLA PICADA'], { larg: 0.72, lh: 0.11, fonte: 0.6 });
  const plMol2 = placaLinhas(['1 COL. CHÁ MOSTARDA', '1 COL. CHÁ LIMÃO'], { larg: 0.78, lh: 0.11, fonte: 0.6 });
  const plGel = placaLinhas(['2 H DE GELADEIRA'], { faixa: false, larg: 0.75, lh: 0.12, fonte: 0.6 });
  const plMesa = placaLinhas(['MESA: MÁX. 2 H', 'CALOR: 1 H'], { larg: 0.75, lh: 0.11, fonte: 0.6 });
  const plNome = placaTexto(['MAIONESE', 'DE BATATA'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaFaltam('FALTAM', '9');
  for (const p of [plSerie, plCanto, vin, plBat, plAgua, plFerv, plCen, plMol1, plMol2, plGel, plMesa, plNome, plFaltam]) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEDMESA = (t, o = {}) => P(t, [1.45, 1.42, 0.3], o.d ?? 3.5, 0, 9, { ty: 0.45, ...o });
  const cam = roteiroCamera([
    P(0, add3(TRV, [0.0, 0.09, 0.0]), 0.72, 14, 40, { ty: 0.5, empurra: 0.84, gira: 7, sobe: 2 }),   // gancho: close do purê
    MEDMESA(B.s1, { d: 3.45 }),                                                                     // celular (corte)
    P(B.s2, [CG[0], 1.55, 0.45], 3.6, 0, 5, { ty: 0.55, empurra: 0.97 }),                           // série (corte)
    P(B.s3, add3(WD, [0.0, 0.04, 0]), 0.8, 0, 60, { empurra: 0.93 }),                              // tábua (corte)
    P(B.s4, add3(PZ, [-0.05, 0.05, 0]), 0.95, 0, 57, { voo: 0.8 }),                                 // água fria
    P(B.s5, add3(PZ, [0, 0.06, 0]), 0.8, 0, 52, { empurra: 0.88 }),                                 // flash (corte)
    P(B.s6, add3(PZ, [0.06, 0.04, -0.05]), 1.05, 0, 56),                                             // fogo médio (corte)
    P(B.s7, add3(PZ, [0, 0.05, 0]), 0.8, 0, 60, { voo: 0.6, empurra: 0.94 }),                       // garfo
    P(B.s7b, [0.075, 0.99, 0.8], 1.38, 0, 56, { voo: 0.6 }),                                         // escumadeira + cenoura
    P(B.s8, [0.1, 1.0, 0.82], 1.4, 8, 52, { voo: 0.6 }),                                          // escorre e esfria
    P(B.s9, [-0.95, 0.99, 0.74], 1.0, 0, 60),                                                         // molho (corte)
    P(B.s9b, [-0.93, 0.99, 0.75], 0.98, 10, 56, { voo: 0.7 }),
    P(B.s10, [-0.92, 1.0, 0.76], 0.98, -8, 55, { voo: 0.6 }),                                        // junta
    P(B.s10b, add3(TK, [0, 0.12, 0.02]), 0.74, 0, 40, { voo: 0.85, empurra: 0.9 }),                 // cubo continua cubo + verde
    P(B.s11, [2.45, 1.45, -0.05], 3.75, 4, 8, { ty: 0.45 }),                                             // geladeira (corte)
    P(B.s12, [1.53, 0.9, 0.62], 1.55, 0, 13, { ty: 0.56, empurra: 0.95 }),                            // mesa (corte)
    MEDMESA(B.s13, { empurra: 0.95 }),                                                                // fecho (corte)
    MEDMESA(B.s14, { voo: 0.8, d: 3.6 }),
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- utilitários
  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const posa = (pos, rot, incl = 0) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.andar(0, 0); chef.corpo.rotation.set(incl, 0, 0); chef.corpo.position.x = 0; chef.g.updateMatrixWorld(true); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set([...chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]), dedo]);
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (alvo) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(0.06, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const avisos = new Set();
  /** alcance: avisa se a mão pede mais de 93% do braço (regra de 18/11). */
  const confere = (t, alvos) => alvos.forEach((a, i) => {
    if (!a) return;
    const L = a.local ? V3.set(...a.local) : chef.corpo.worldToLocal(V3.set(...a.mundo));
    const d = L.distanceTo(chef.bracos[i].ombro) / (chef.LA + chef.LB);
    const k = `${Math.floor(t * 2)}-${i}`;
    if (d > 0.93 && !avisos.has(k)) { avisos.add(k); console.warn(`alcance t=${t.toFixed(2)} mao=${i} ${d.toFixed(3)}`); }
  });
  /** dedo indicador (filho do corpo) da mão direita apontando para `alvo` (mundo); k 0..1. */
  const apontaPara = (alvo, k, esc = 1.3) => {
    const br = chef.bracos[1];
    dedo.visible = k > 0.02;
    if (!dedo.visible) return;
    dedo.position.copy(br.mao.position);
    const pm = br.mao.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(...alvo).sub(pm).normalize();
    const qc = chef.corpo.getWorldQuaternion(new THREE.Quaternion()).invert();
    dir.applyQuaternion(qc);
    dedo.quaternion.setFromUnitVectors(Z1, dir);
    dedo.scale.setScalar(Math.max(0.001, k) * esc);
    br.mao.scale.multiplyScalar(1 - 0.7 * k);
  };
  /** onde a mão fica para a ponta do dedo (comprimento L no mundo) tocar em `alvo`. */
  const maoParaDedo = (alvo, L) => {
    const omb = chef.corpo.localToWorld(chef.bracos[1].ombro.clone());
    const d = new THREE.Vector3(...alvo).sub(omb).normalize();
    return [alvo[0] - d.x * L, alvo[1] - d.y * L, alvo[2] - d.z * L];
  };
  // a Cozinheira nos closes: o x do corpo (escondido) anda suave entre as cenas, para o braço nunca saltar
  const xCorpo = trilha([[B.s3, -0.42], [B.s4 - 0.2, -0.42], [B.s4 + 0.4, -0.22], [B.s6 - 0.1, -0.22], [B.s6 + 0.3, -0.06], [B.s7b - 0.05, -0.06], [B.s7b + 0.5, 0.04], [B.s9 - 0.002, 0.04], [B.s9, -0.92]]);
  const FORA = (s, x, z = 0.78) => [x + s * 0.25, 1.3, z - 0.55];   // fora de quadro, atrás (do lado da Cozinheira)

  // ---------------------------------------------------------------- vagas dos cubos
  // tábua: bloco 6 (x) x 4 (z) x 3 (y), com a folga de cada corte (0 = colado, 1 = cortado)
  const NB = 72, NCE = 40;
  const TBX = [], TBZ = [], TBY = [];
  for (let i = 0; i < NB; i++) { TBX.push(i % 6); TBZ.push(Math.floor(i / 6) % 4); TBY.push(Math.floor(i / 24)); }
  const xsDe = (sep) => { const xs = [0]; for (let k = 0; k < sep.length; k++) xs.push(xs[k] + sB + lerp(0.0008, 0.0065, sep[k])); const m = xs[xs.length - 1] / 2; return xs.map((x) => x - m); };
  const vagaTabua = (i, sx, sz) => { const xs = xsDe(sx), zs = xsDe(sz); return [xs[TBX[i]] + 0.03, 0.016 + sB / 2 + 0.0003 + TBY[i] * (sB + 0.0012), zs[TBZ[i]]]; };
  const TAB_FIM = Array.from({ length: NB }, (_, i) => vagaTabua(i, [1, 1, 1, 1, 1], [1, 1, 1]));
  const ROT_B = Array.from({ length: NB }, (_, i) => [ruido(i, 3) * 0.08, ruido(i, 4) * 0.25, ruido(i, 5) * 0.08]);
  // panela (mundo, relativo a PZ): três camadas no fundo
  const VAGA_PAN = Array.from({ length: NB }, (_, i) => {
    const c = i < 30 ? 0 : i < 54 ? 1 : 2, j = [i, i - 30, i - 54][c], n = [30, 24, 18][c], R = [0.092, 0.08, 0.06][c];
    const d = Math.sqrt((j + 0.5) / n) * R, a = j * 2.39996 + c * 0.7;
    return [Math.cos(a) * d, 0.017 * SP + 0.0012 + sB * (0.5 + 0.97 * c), Math.sin(a) * d];
  });
  const VAGA_PANC = Array.from({ length: NCE }, (_, i) => { const d = Math.sqrt((i + 0.5) / 40) * 0.09, a = i * 2.39996 + 0.4; return [Math.cos(a) * d, 0.017 * SP + sC / 2 + 0.001, Math.sin(a) * d]; });
  // escorredor (local, sem a escala 0.9): monte em três camadas; a cenoura por cima
  const sL = sB / 0.9;
  const CAM_E = [[0, 13, 0.064], [13, 24, 0.094], [37, 22, 0.1], [59, 13, 0.068]];
  const VAGA_ESC = Array.from({ length: NB }, (_, i) => {
    const c = i < 13 ? 0 : i < 37 ? 1 : i < 59 ? 2 : 3, [i0, n, R] = CAM_E[c], j = i - i0;
    const d = Math.sqrt((j + 0.5) / n) * R, a = j * 2.39996 + c;
    return [Math.cos(a) * d, 0.021 + sL * (0.5 + 0.95 * c), Math.sin(a) * d];
  });
  const VAGA_ESCC = Array.from({ length: NCE }, (_, i) => { const d = Math.sqrt((i + 0.5) / NCE) * 0.1, a = i * 2.39996 + 0.9; return [Math.cos(a) * d, (d < 0.066 ? 0.021 + sL * 3.35 : 0.021 + sL * 2.4) + 0.5 * sL + 0.007, Math.sin(a) * d]; });
  // escumadeira (local): uma camada e meia
  const VAGA_ESCU = Array.from({ length: 36 }, (_, j) => { const c = j < 24 ? 0 : 1, k = c ? j - 24 : j, n = c ? 12 : 24; const d = Math.sqrt((k + 0.5) / n) * (c ? 0.042 : 0.066), a = k * 2.39996 + c; return [Math.cos(a) * d, sB / 2 + 0.002 + c * sB * 0.95, Math.sin(a) * d]; });
  // tigelinha da cenoura (local)
  const VAGA_TIGC = Array.from({ length: NCE }, (_, i) => { const c = i < 22 ? 0 : 1, j = c ? i - 22 : i, n = c ? 18 : 22; const d = Math.sqrt((j + 0.5) / n) * (c ? 0.03 : 0.036), a = j * 2.39996 + c; return [Math.cos(a) * d, 0.012 + sC * (0.5 + c), Math.sin(a) * d]; });

  // ---------------------------------------------------------------- poses das ferramentas (função de t: servem também para o instante em que cada cubo sai)
  const TILT_B = -0.6;
  /** tábua derramando na panela: entra (a), inclina (b), volta (c). */
  const poseTabua = (tt, k) => {
    const lev = S(tt, k.a0, k.a1) * (1 - S(tt, k.c0, k.c1));
    const inc = S(tt, k.b0, k.b1) * (1 - S(tt, k.c0 - 0.1, k.c0 + 0.25));
    const sobre = add3(PZ, [-0.24, 0.26, -0.005]);
    tab.position.set(...mix3(BD, sobre, lev)); tab.position.y += 0.04 * Math.sin(Math.PI * lev);
    tab.rotation.set(0, 0, TILT_B * inc);
    tab.updateMatrixWorld(true);
  };
  const POUR_T = { a0: B.s4 + 0.38, a1: B.s4 + 1.25, b0: T.entra1 - 0.35, b1: T.entra1 + 0.05, c0: T.fria + 0.52, c1: T.fria + 1.2 };
  const POUR_F = { a0: B.s5 - 0.3, a1: B.s5 + 0.25, b0: B.s5 + 0.0, b1: B.s5 + 0.25, c0: B.s5 + 0.95, c1: B.s5 + 1.5 };
  /** escorredor levado até a tigela e virado (s10). */
  const poseEsc = (tt) => {
    const entra = S(tt, B.s10 + 0.15, T.legumes + 0.15), sai = S(tt, T.frios + 0.5, T.mexendo + 0.6);
    const vira = S(tt, T.legumes - 0.05, T.legumes + 0.3) * (1 - S(tt, T.frios + 0.35, T.frios + 0.6));
    const fora = [-0.5, 1.22, 0.7], sobre = add3(TK, [0.13, 0.21, 0.0]);
    esc.g.position.set(...mix3(fora, sobre, entra * (1 - sai)));
    esc.g.rotation.set(0, 0, 1.25 * vira);
    esc.g.updateMatrixWorld(true);
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of [faca, reg, escu, gf, xic, blob, colC, esp, colSv, blobP, fioP, cel, amp.g, termo.g, sol, X1, OK1, crono.g, gorro]) o.visible = false;
    batW.esconder(); cenW.esconder(); batF.esconder(); batFR.esconder();
    for (let i = 0; i < 70; i++) migF.setMatrixAt(i, ZERO); migF.instanceMatrix.needsUpdate = true;
    salI.set({ modo: 'vazia' }); salM.set({ modo: 'vazia' });
    vapor.set([0, 0, 0], 0, t); vaporE.set([0, 0, 0], 0, t);
    bolhas.set({ centro: [0, -5, 0], nv: 0 });
    resp.set(t, []); respP.set(t, []); respM.set(t, []);
    poSal.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    for (const f of [salQ, pimQ, limQ]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    fioAgua.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    conf.set([0, 0, 0], 1e9, t);
    fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, 0, t);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    gel.abrir(0);
    vin.visible = false;
    dedo.visible = false;
    maosAb.forEach((m) => { m.visible = false; });
    chef.expressao('feliz'); chef.cab.sorriso.scale.set(1, 1, 1);
    // estado fixo do cenário (o que já foi feito continua feito)
    pan.g.position.set(...PZ); pan.g.rotation.set(0, 0, 0); pan.setCabo(Math.PI + 0.4); pan.nivel(t < B.s8 + 0.6 ? 0.9 : 0);
    tab.position.set(...BD); tab.rotation.set(0, 0, 0);
    esc.g.position.set(...ESC); esc.g.rotation.set(0, 0, 0);
    tigCen.position.set(...CEN); tigCen.rotation.set(0, 0, 0);
    tigCeb.position.set(...CEB); tigCeb.rotation.set(0, 0, 0); cebDentro.visible = t < T.cebola;
    lim.position.set(...LIM); lim.rotation.set(0, 0, 0); lim.scale.setScalar(1.6);
    tigI.g.position.set(...TK); tigI.g.rotation.set(0, 0, 0); tigI.g.visible = t < B.s11 || t >= B.s11 && t < B.s12;
    tigM.g.position.set(...TRV); tigM.g.rotation.set(0, 0, 0); tigM.g.visible = t < B.s2 || t >= B.s12;
    colSv2.visible = t >= B.s12; luzQ.intensity = 0;
    capC.visible = false;
    const kLuz = t >= T.faltam ? 1.35 : 1, velLuz = t >= T.faltam ? 2.2 : 1;
    luzes.forEach((l) => l.set(t, kLuz, velLuz));
    const naMesa = t < B.s2 || t >= B.s12;
    sombra(t >= B.s11 && t < B.s12 ? [2.6, 0.95, -0.2] : naMesa ? [1.45, 0.85, 0.5] : [-0.45, 0.95, 0.7]);
    let cm = null;
    const depois = [];
    let aponta = 0, alvoDedo = null, escDedo = 1.3;

    // cubos parados (tábua antes do derrame, panela, escorredor) — cada cena sobrescreve o que mexe
    const naTabua = (i, sx, sz) => { const p = vagaTabua(i, sx, sz); return local(tab, p).concat([sB, ...ROT_B[i]]); };
    const naPanela = (i, bob = 0) => { const v = VAGA_PAN[i]; return [PZ[0] + v[0], PZ[1] + v[1] + bob * Math.sin(t * 5 + i), PZ[2] + v[2], sB, ROT_B[i][0], ROT_B[i][1] + i, ROT_B[i][2]]; };
    const noEsc = (i, cen = false) => { const v = cen ? VAGA_ESCC[i] : VAGA_ESC[i]; return local(esc.g, v).concat([cen ? sC : sB, ROT_B[i % NB][0], ROT_B[i % NB][1] + i, ROT_B[i % NB][2]]); };
    const naTigC = (i) => local(tigCen, VAGA_TIGC[i]).concat([sC, i, i * 0.7, 0]);
    // linha do tempo dos cubos de batata soltos
    if (t >= B.s2 && t < B.s4) batW.set((i) => naTabua(i, t < B.s3 ? [0, 0, 0, 0, 0] : cortesX(t), t < B.s3 ? [0, 0, 0] : cortesZ(t)));
    if (t >= B.s6 && t < B.s7b) batW.set((i) => naPanela(i, 0.0012 * S(t, T.fervura, T.fervura + 0.6)));
    if (t >= B.s7b + 1.8 && t < B.s10) batW.set((i) => noEsc(i));
    if (t >= B.s2 && t < B.s7b + 1.5) cenW.set((i) => naTigC(i));
    if (t >= B.s8 + 1.2 && t < B.s10) cenW.set((i) => noEsc(i, true));

    if (t < B.s1) {
      // ============ GANCHO (close): a maionese virou purê; a colher levanta uma bola de pasta que estica e cai (plop)
      posa(CM, 0);
      salM.set({ modo: 'pure' });
      const SUP = add3(TRV, [0.015, 0.112, 0.02]);
      const tSolta = 1.12, tCai = 1.34;
      const sobe = S(t, -0.35, 0.82), volta = S(t, 1.42, 1.85), arr = S(t, 1.8, B.s1);
      colSv.visible = true;
      const cp = add3(SUP, [-0.028 * arr, -0.014 + 0.115 * sobe * (1 - volta) + 0.004 * Math.sin(t * 5) * sobe * (1 - volta), 0.012 * arr]);
      colSv.position.set(...cp); colSv.rotation.set(0.08 + 0.22 * sobe * (1 - volta), -0.5, 0.06);
      colSv.updateMatrixWorld(true);
      // a bola de purê na concha; o fio grosso de pasta até a tigela; a queda e o plop
      const naConcha = local(colSv, [0, 0.024, 0.004]);
      if (t < tSolta) {
        const droop = S(t, 0.82, tSolta);
        blobP.visible = true; blobP.position.set(...add3(naConcha, [0, -0.004 * droop, 0])); blobP.scale.set(0.034, 0.024 * (1 + 0.35 * droop), 0.04); blobP.rotation.set(0.3, t * 0.2, 0);
        const baixo = add3(naConcha, [0, -0.016, 0]);
        const chao = [baixo[0], SUP[1] - 0.006, baixo[2]];
        const len = baixo[1] - chao[1];
        if (t < 0.98 && len > 0.004) {
          fioP.visible = true; alinhar(fioP, chao, baixo);
          const r = lerp(0.02, 0.006, S(t, 0.05, 0.95));
          fioP.scale.set(r, len, r);
        }
      } else if (t < tCai + 0.65) {
        const y0 = local(colSv, [0, 0.024, 0.004])[1];
        const pA = [naConcha[0], 0, naConcha[2]];
        const u = clamp((t - tSolta) / (tCai - tSolta));
        blobP.visible = true;
        if (t < tCai) { blobP.position.set(pA[0], lerp(y0, SUP[1] + 0.004, u * u), pA[2]); blobP.scale.set(0.027, 0.03, 0.032); }
        else { const k = S(t, tCai, tCai + 0.6); blobP.position.set(pA[0], SUP[1] - 0.004 * k, pA[2]); blobP.scale.set(0.034 + 0.012 * k, 0.012 * (1 - k) + 0.002, 0.038 + 0.012 * k); }
        respP.set(t, [{ t: tCai, pos: [pA[0], SUP[1] + 0.002, pA[2]], tam: 1.5 }]);
      }
      cm = { pos: CM, rot: 0, ma: { mundo: local(chef.corpo, [-0.28, 0.95, -0.08]) }, mb: { mundo: pega(colSv, colSv.userData.pega) }, olhar: SUP, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(colSv, 1, colSv.userData.pega));
      chef.expressao('meh');
    } else if (t < B.s2) {
      // ============ GANCHO (plano médio, de gorro): solta a colher, pega o celular e marca alguém; aponta pra quem assiste;
      // no "porra" aponta o purê (o palavrão é para a situação)
      posa(CM, 0);
      gorro.visible = true;
      salM.set({ modo: 'pure' });
      const SUP = add3(TRV, [0.015, 0.112, 0.02]);
      colSv.visible = true;
      colSv.position.set(...add3(SUP, [-0.028, -0.014, 0.012])); colSv.rotation.set(0.08, -0.5, 0.06);
      colSv.updateMatrixWorld(true);
      // celular (mão esquerda): baixo -> no peito (olhando) -> virado pra câmera -> baixa um pouco
      const sobeC = S(t, T.vira, T.pure + 0.25), mostra = S(t, T.ver - 0.15, T.ver + 0.3), baixa = S(t, T.porra - 0.25, T.porra + 0.15);
      let pc = mix3([-0.27, 0.64, 0.26], [-0.12, 0.99, 0.4], sobeC);
      pc = mix3(pc, [-0.14, 1.07, 0.5], mostra); pc = mix3(pc, [-0.22, 0.95, 0.44], baixa);
      const rx = lerp(lerp(-1.15, -0.38, sobeC), -0.12, mostra) - 0.08 * baixa;
      cel.visible = true;
      cel.position.set(...local(chef.corpo, pc)); cel.rotation.set(rx, 0.12 - 0.04 * mostra, 0.03);
      cel.updateMatrixWorld(true);
      const toques = [T.essa + 0.1, T.pessoa + 0.3, T.precisa + 0.2];
      cel.userData.tela(t < toques[0] + 0.03 ? 0 : t < toques[1] + 0.03 ? 1 : t < toques[2] + 0.03 ? 2 : 3);
      // mão direita: na colher -> solta -> toca 3 vezes -> aponta pra câmera -> aponta o purê
      const REP = local(chef.corpo, [0.3, 0.6, 0.2]);
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(cel.quaternion);
      const Lf = 0.1025 * 0.85 * 1.3;
      const alvoToque = (k) => { const p = local(cel, k === 0 ? cel.userData.botao : cel.userData.linha2); return [p[0] + n.x * 0.004, p[1] + n.y * 0.004, p[2] + n.z * 0.004]; };
      const prensa = toques.map((tq) => S(t, tq - 0.14, tq) * (1 - S(t, tq + 0.04, tq + 0.18)));
      const kToq = S(t, T.essa - 0.3, T.essa - 0.02) * (1 - S(t, T.ver - 0.2, T.ver + 0.1));
      const iq = t < toques[0] + 0.18 ? 0 : 1;
      const pT = alvoToque(iq);
      const pronto = add3(pT, [n.x * 0.04, n.y * 0.04, n.z * 0.04]);
      const ponta = mix3(pronto, pT, Math.max(...prensa));
      const maoToque = maoParaDedo(ponta, Lf);
      const kCam = S(t, T.ver - 0.1, T.ver + 0.3) * (1 - S(t, T.porra - 0.35, T.porra - 0.1));
      const kPure = S(t, T.porra - 0.3, T.porra + 0.05);
      const maoCam = local(chef.corpo, [0.15, 1.08, 0.55]), maoPure = local(chef.corpo, [0.24, 0.86, 0.5]);
      let mb;
      const solta = S(t, B.s1 + 0.12, B.s1 + 0.55);
      if (t < B.s1 + 0.12) mb = pega(colSv, colSv.userData.pega);
      else {
        mb = mix3(pega(colSv, colSv.userData.pega), REP, solta);
        mb = mix3(mb, maoToque, kToq);
        mb = mix3(mb, maoCam, kCam);
        mb = mix3(mb, maoPure, kPure);
      }
      const ma = pega(cel, cel.userData.pega);
      cm = { pos: CM, rot: 0, ma: { mundo: ma }, mb: { mundo: mb }, olhar: t < T.essa - 0.35 ? SUP : t < T.ver - 0.05 ? local(cel, [0, 0, 0]) : c.pos };
      aponta = Math.max(kToq, kCam, kPure); escDedo = kToq > 0.5 ? 0.85 : 1.3;
      alvoDedo = kPure > 0.5 ? SUP : kCam > 0.5 ? c.pos : ponta;
      depois.push(() => prende(cel, 0, cel.userData.pega));
      chef.expressao(t < T.essa - 0.1 ? 'meh' : t < T.porra - 0.12 ? 'feliz' : 'susto');
      if (t >= T.essa - 0.1 && t < T.porra - 0.12) chef.cab.sorriso.scale.set(0.85, 0.8, 1);
    } else if (t < B.s3) {
      // ============ SÉRIE (sem o gesto das mãos, pedido do usuário em 08/12): plano médio de frente, sorrindo e falando
      // natural; a mão direita acompanha a fala de leve na altura da cintura, a esquerda quase parada; tronco balançando de
      // leve; no nome do prato, só a piscadinha de um olho com a cabeça inclinada.
      posa(CG, 0);
      const fala = S(t, T.trend - 0.2, T.trend + 0.4) * (1 - S(t, T.bat2 + 0.35, T.bat2 + 0.95));
      const ph = t - T.trend;
      const ondaD = 0.022 * Math.sin(ph * 4.1) + 0.012 * Math.sin(ph * 6.7 + 1.1);
      const realce = S(t, T.eHoje - 0.15, T.eHoje + 0.25) * (1 - S(t, T.mai2 + 0.3, T.bat2 + 0.5));   // "e hoje é...": a mão sobe um tiquinho
      const maoD = mix3([0.3, 0.5, 0.08], [0.22 + 0.014 * Math.sin(ph * 2.9), 0.86 + ondaD + 0.035 * realce, 0.3 + 0.02 * Math.sin(ph * 3.3 + 0.4) + 0.03 * realce], fala);
      const maoE = mix3([-0.3, 0.5, 0.08], [-0.29, 0.55 + 0.008 * Math.sin(ph * 2.3 + 2), 0.13], fala);
      const tNome = T.mai2;
      const pisca = t > tNome + 0.02 && t < tNome + 0.32;
      const inclina = S(t, tNome - 0.06, tNome + 0.1) * (1 - S(t, tNome + 0.36, tNome + 0.56));
      cm = { pos: CG, rot: 0, ma: { local: maoE }, mb: { local: maoD }, olhar: c.pos,
        tronco: 0.018 * Math.sin(ph * 1.7) * fala, cabZ: 0.035 * Math.sin(ph * 1.3 + 0.6) * fala - 0.175 * inclina };
      chef.expressao(pisca ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.set(1.05 + 0.08 * Math.max(0, Math.sin(ph * 7.5)) * fala, 1.05, 1);
    } else if (t < B.s4) {
      // ============ BATATA EM CUBOS: a faca corta o bloco em 6 colunas e depois em 4 fileiras; a régua mostra o mesmo tamanho
      const tcX = [0, 1, 2, 3, 4].map((k) => B.s3 + 0.25 + k * 0.21), tcZ = [0, 1, 2].map((k) => B.s3 + 1.5 + k * 0.22);
      const fase2 = S(t, tcX[4] + 0.12, tcZ[0] - 0.12);
      const xs = xsDe(cortesX(t)), zs = xsDe(cortesZ(t));
      const desceEm = (tc) => S(t, tc - 0.11, tc - 0.01) * (1 - S(t, tc + 0.02, tc + 0.13));
      // série em x (corta da direita para a esquerda; a mão segura à esquerda) e série em z, misturadas sem salto
      let kx = tcX.findIndex((tc) => t < tc + 0.13); if (kx < 0) kx = 4;
      const xcDe = (k) => (xs[5 - k] + xs[4 - k]) / 2 + 0.03;
      const xa = lerp(xcDe(kx), xcDe(Math.min(4, kx + 1)), S(t, tcX[kx] + 0.12, tcX[kx] + 0.21));
      const posX = [xa, 0.018 + 0.11 * (1 - desceEm(tcX[kx])), 0];
      let kz = tcZ.findIndex((tc) => t < tc + 0.13); if (kz < 0) kz = 2;
      const zcDe = (k) => (zs[3 - k] + zs[2 - k]) / 2;
      const za = lerp(zcDe(kz), zcDe(Math.min(2, kz + 1)), S(t, tcZ[kz] + 0.12, tcZ[kz] + 0.21));
      const posZ = [0.03, 0.018 + 0.11 * (1 - desceEm(tcZ[kz])), za];
      const posL = mix3(posX, posZ, fase2);
      const longeF = add3(WD, [0.3, 0.45, -0.5]);
      const ent = S(t, B.s3, B.s3 + 0.22), saiF = S(t, tcZ[2] + 0.18, tcZ[2] + 0.6);
      // a lâmina (fio em y 0) gira 90° entre as duas séries de cortes; depois sai de quadro
      faca.visible = saiF < 0.999;
      faca.rotation.set(0, lerp(Math.PI / 2, 0, fase2), 0);
      faca.position.set(...mix3(mix3(longeF, local(tab, posL), ent), longeF, saiF));
      // a régua entra deitada na frente das fileiras (mão esquerda), fica lá no "mesmo tamanho" e a mão leva embora
      const kr = S(t, T.mesmo - 0.5, T.mesmo - 0.08), saiR = S(t, T.tamanho + 0.45, B.s4 - 0.03);
      reg.visible = kr > 0.001 && saiR < 0.999;
      const zFrente = zs[3] + sB / 2 + 0.022;
      const regPos = local(tab, [0.03, 0.017, zFrente]);
      const longeR = add3(WD, [-0.25, 0.45, -0.5]);
      reg.position.set(...mix3(mix3(longeR, regPos, kr), longeR, saiR)); reg.rotation.set(0, 0, 0);
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.5, olhar: WD };
      cm.mb = { mundo: faca.visible ? pega(faca, faca.userData.pega) : FORA(1, BD[0]) };
      // mão esquerda: segura o bloco pela ponta esquerda (garra); depois traz a régua, solta, volta e leva
      const garra = local(tab, [xs[0] + 0.03 - 0.035, 0.016 + 3 * sB + 0.012, 0.0]);
      const soltaB = S(t, tcZ[2] + 0.15, tcZ[2] + 0.4);
      let maE = mix3(mix3(FORA(-1, BD[0]), garra, S(t, B.s3, B.s3 + 0.3)), FORA(-1, BD[0]), soltaB);
      const naRegua = clamp(S(t, T.mesmo - 0.8, T.mesmo - 0.5) * (1 - S(t, T.mesmo + 0.02, T.mesmo + 0.3)) + S(t, T.tamanho + 0.22, T.tamanho + 0.45));
      if (naRegua > 0.001) maE = mix3(maE, local(reg, [-0.105, 0.006, -0.008]), naRegua);
      cm.ma = { mundo: maE };
      if (t > T.tamanho - 0.1) marca(OK1, local(tab, [0.03, 0.12, zFrente + 0.02]), pop(t, T.tamanho, 0.35) * (1 - S(t, B.s4 - 0.3, B.s4)), 1.2);
    } else if (t < B.s5) {
      // ============ ÁGUA FRIA: a tábua inclina e os cubos escorregam pra panela com água fria; meia colher de chá de sal
      const k = POUR_T;
      poseTabua(t, k);
      const ord = (i) => 71 - (TBX[i] * 12 + TBY[i] * 4 + TBZ[i]);
      const t0 = T.entra1 - 0.05, dt = 0.015;
      const borda = 0.18 - sB / 2;
      const eventos = [];
      batW.set((i) => {
        const te = t0 + ord(i) * dt;
        const vp = VAGA_PAN[i];
        const fim = add3(PZ, vp);
        if (t < te) {
          const v = TAB_FIM[i];
          const u = S(t, te - 0.32, te);
          return local(tab, [lerp(v[0], borda, u * u), lerp(v[1], 0.016 + sB / 2, u), v[2]]).concat([sB, ...ROT_B[i]]);
        }
        poseTabua(te, k);
        const E0 = local(tab, [borda + 0.012, 0.016 + sB / 2, TAB_FIM[i][2]]);
        poseTabua(t, k);
        const h = Math.max(0.01, E0[1] - fim[1]), dur = Math.sqrt((2 * h) / G);
        const u = clamp((t - te) / dur);
        if ((i % 6) === 0) eventos.push({ t: te + dur * 0.55, pos: [lerp(E0[0], fim[0], 0.55), PZ[1] + pan.topo(0.9) * SP, lerp(E0[2], fim[2], 0.55)], tam: 0.7 });
        return [lerp(E0[0], fim[0], u), Math.max(fim[1], E0[1] - 0.5 * G * (t - te) ** 2), lerp(E0[2], fim[2], u), sB, ROT_B[i][0] + (1 - u) * 2, ROT_B[i][1] + i * u, ROT_B[i][2]];
      });
      resp.set(t, eventos);
      // sal: a colher de chá entra (mão direita), vira e o sal cai
      const entS = S(t, T.meia1 - 0.2, T.colher1 + 0.15), viraS = S(t, T.sal1 - 0.32, T.sal1 - 0.05), saiS = S(t, T.sal1 + 0.35, B.s5 - 0.02);
      const sobreS = add3(PZ, [0.03, pan.topo(0.9) * SP + 0.1, 0.0]);
      colC.visible = entS > 0.001;
      mCap.color.set('#ffffff'); capC.visible = viraS < 0.6;
      colC.position.set(...mix3(add3(sobreS, [0.12, 0.2, -0.35]), sobreS, entS * (1 - saiS))); colC.rotation.set(-0.35, 0, -0.3 - 1.4 * viraS);
      poSal.set(t, T.sal1 - 0.2, T.sal1 + 0.1, () => local(colC, [0, 0, 0]), add3(PZ, [0.03, pan.topo(0.9) * SP, 0]), 0.6);
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ };
      cm.ma = { mundo: mix3(FORA(-1, BD[0]), pega(tab, [-0.17, 0.016, 0.0]), S(t, B.s4, k.a0 + 0.02)) };
      cm.mb = colC.visible ? { mundo: pega(colC, colC.userData.pega) } : { mundo: FORA(1, PZ[0]) };
    } else if (t < B.s6) {
      // ============ FLASH: na água fervendo os cubos desmancham por fora (água turva, farelo, X)
      const k = POUR_F;
      poseTabua(t, k);
      const top = add3(PZ, [0, pan.topo(0.9) * SP, 0]);
      il.userData.setFogo(1, t);
      fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, 1, t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      bolhas.set({ centro: add3(top, [0, 0.001, 0]), R: 0.105, tam: 0.011, nv: 34, t, vel: 15 });
      vapor.set(top, 0.9, t, { alt: 0.28, abertura: 0.07, vel: 0.7, tam: 0.024 });
      const turva = S(t, B.s5 + 0.6, T.desmancha + 0.6);
      pan.nivel(0.9, new THREE.Color(COR.agua).lerp(new THREE.Color('#e9dca6'), turva).getStyle(), lerp(0.45, 0.66, turva));
      const t0 = B.s5 + 0.12;
      const queda = (i) => {
        const te = t0 + i * 0.022;
        const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 20) * 0.088;
        const fim = add3(PZ, [Math.cos(a) * d, 0.017 * SP + sB / 2 + 0.002 + (i % 3) * 0.006, Math.sin(a) * d]);
        return { te, fim };
      };
      const eventos = [];
      batF.set((i) => {
        const { te, fim } = queda(i);
        const xT = 0.03 + (i % 6) * 0.03 - 0.075, zT = ((i % 4) - 1.5) * 0.034;
        if (t < te) { const u = S(t, te - 0.25, te); return local(tab, [lerp(xT, 0.18 - sB / 2, u * u), 0.016 + sB / 2, zT]).concat([sB, ...ROT_B[i]]); }
        poseTabua(te, k); const E0 = local(tab, [0.18, 0.016 + sB / 2, zT]); poseTabua(t, k);
        const h = Math.max(0.01, E0[1] - fim[1]), dur = Math.sqrt((2 * h) / G);
        const u = clamp((t - te) / dur);
        if (i % 4 === 0) eventos.push({ t: te + dur * 0.6, pos: [lerp(E0[0], fim[0], 0.6), top[1], lerp(E0[2], fim[2], 0.6)], tam: 0.9 });
        const e = S(t, te + dur, te + dur + 0.9);
        const sac = 0.006 * Math.sin(t * 23 + i * 2) * S(t, te + dur, te + dur + 0.2);
        return [lerp(E0[0], fim[0], u) + sac, Math.max(fim[1], E0[1] - 0.5 * G * (t - te) ** 2) + Math.abs(sac), lerp(E0[2], fim[2], u) + sac * 0.6, sB * (1 - 0.75 * e), ROT_B[i][0] + t * 2 * e, ROT_B[i][1] + i, ROT_B[i][2]];
      });
      batFR.set((i) => {
        const { te, fim } = queda(i);
        const h = 0.2, dur = Math.sqrt((2 * h) / G);
        const e = S(t, te + dur, te + dur + 0.9);
        if (e <= 0.01) return null;
        const sac = 0.006 * Math.sin(t * 23 + i * 2);
        return [fim[0] + sac, fim[1] - 0.003 + Math.abs(sac), fim[2] + sac * 0.6, sB * 0.95 * e, t * 1.5 + i, i, 0];
      });
      resp.set(t, eventos);
      // farelo girando na água turva
      for (let i = 0; i < 70; i++) {
        const k0 = S(t, t0 + 0.45 + (i % 20) * 0.03, t0 + 1.2 + (i % 20) * 0.03);
        if (k0 <= 0) { migF.setMatrixAt(i, ZERO); continue; }
        const a = i * 2.39996 + t * (1.5 + (i % 5) * 0.3), d = 0.02 + 0.08 * ((i * 0.37) % 1);
        const y = PZ[1] + 0.017 * SP + 0.006 + ((i * 0.61) % 1) * 0.05 + 0.006 * Math.sin(t * 9 + i);
        const s = 0.0035 + 0.003 * ((i * 0.29) % 1);
        poe(migF, i, PZ[0] + Math.cos(a) * d, y, PZ[2] + Math.sin(a) * d, s * k0, s * k0 * 0.7, s * k0, qEuler(i, t * 3 + i, i * 2));
      }
      migF.instanceMatrix.needsUpdate = true;
      marca(X1, add3(top, [0.05, 0.12, 0.04]), pop(t, T.desmancha, 0.35), 0.95);
      const kv = S(t, B.s5, B.s5 + 0.2) * (1 - S(t, B.s6 - 0.2, B.s6));
      vin.visible = kv > 0.01; if (vin.visible) { tela.pin(vin, 0.5, 0.5, 1.0, vin.userData.larg, 0.3, 1); vin.material.opacity = kv; }
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ, ma: { mundo: pega(tab, [-0.17, 0.016, 0.0]) } };
      batW.esconder();
    } else if (t < B.s8) {
      // ============ FOGO MÉDIO, FERVURA MANSA (20 MIN); O GARFO ENTRA E O CUBO SOBE INTEIRO; A ESCUMADEIRA TIRA; CENOURA
      const top = add3(PZ, [0, pan.topo(0.9) * SP, 0]);
      const liga = S(t, T.medio - 0.2, T.medio + 0.3);
      il.userData.setFogo(0.5 * liga, t);
      fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, 0.55 * liga, t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      const ferv = S(t, T.fervura - 0.1, T.fervura + 0.5);
      bolhas.set({ centro: add3(top, [0, 0.001, 0]), R: 0.1, tam: 0.0045, nv: Math.round(4 + 12 * ferv), t, vel: 5 });
      vapor.set(top, 0.15 + 0.3 * ferv, t, { alt: 0.2, abertura: 0.06, vel: 0.45, tam: 0.018 });
      pan.nivel(0.9, new THREE.Color(COR.agua).lerp(new THREE.Color('#e3ecdf'), ferv * 0.6).getStyle(), 0.5);
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ };
      // mão direita no botão (fogo médio)
      const noBotao = S(t, B.s6 + 0.05, T.medio - 0.25) * (1 - S(t, T.medio + 0.35, T.medio + 0.75));
      let mb = noBotao > 0.001 ? mix3(FORA(1, BOTAO[0], 0.75), add3(BOTAO, [0.0, 0.035, 0.0]), noBotao) : FORA(1, PZ[0]);
      let ma = FORA(-1, PZ[0]);
      const J0 = 54;   // o cubo do teste do garfo (camada de cima, no meio)
      if (t >= B.s7 && t < T.tira - 0.2) {
        // garfo (mão esquerda): entra, espeta o cubo, levanta ele inteiro (firme), devolve e sai
        const ent = S(t, B.s7 + 0.1, T.entra2 - 0.15), espeta = S(t, T.entra2 - 0.15, T.entra2 + 0.12);
        const sobe = S(t, T.continua - 0.33, T.continua + 0.12) * (1 - S(t, T.firme + 0.08, T.firme + 0.28)), sai = S(t, T.firme + 0.3, T.tira - 0.22);
        const cubo0 = add3(PZ, VAGA_PAN[J0]);
        const acima = add3(cubo0, [0, 0.11, 0]);
        const longeG = add3(PZ, [-0.2, 0.45, -0.45]);
        let ponta = mix3(longeG, acima, ent);
        ponta = mix3(ponta, add3(cubo0, [0, 0.004, 0]), espeta);
        ponta = add3(ponta, [0, 0.085 * sobe, 0]);
        ponta = mix3(ponta, longeG, sai);
        gf.visible = true; gf.rotation.set(-0.3, -0.2, 0.15);
        gf.position.set(...ponta);
        ma = pega(gf, [0, 0.32, 0]);
        const preso = espeta > 0.999 && sai < 0.001;
        batW.set((i) => (i === J0 ? (preso ? [ponta[0], ponta[1] - 0.004, ponta[2], sB, ...ROT_B[i]] : [cubo0[0], cubo0[1], cubo0[2], sB, ...ROT_B[i]]) : naPanela(i, 0.0012)));
        if (t > T.firme - 0.2) marca(OK1, add3(cubo0, [0.07, 0.15, 0.03]), pop(t, T.firme, 0.35) * (1 - S(t, T.firme + 0.4, T.firme + 0.6)), 1.1);
      }
      if (t >= T.tira - 0.5) {
        // escumadeira (mão direita): duas conchadas da panela pro escorredor
        const conchas = [{ a: T.tira - 0.12, ids: Array.from({ length: 36 }, (_, k) => 36 + k) }, { a: T.tira + 0.72, ids: Array.from({ length: 36 }, (_, k) => k) }];
        const fundoP = add3(PZ, [0, 0.017 * SP + 0.03, 0]), altoP = add3(PZ, [0.02, 0.2, 0]), altoE = add3(ESC, [-0.03, 0.25, 0]);
        const longeE = add3(PZ, [0.5, 0.25, -0.12]);
        const poseEscu = (tt) => {
          let p = mix3(longeE, altoP, S(tt, T.tira - 0.5, conchas[0].a + 0.04));
          let vira = 0;
          for (const cc of conchas) {
            const a = cc.a;
            if (tt < a) continue;
            const desce = S(tt, a + 0.05, a + 0.25), sobe = S(tt, a + 0.3, a + 0.48), vai = S(tt, a + 0.45, a + 0.65), volta = S(tt, a + 0.78, a + 0.92);
            p = mix3(altoP, fundoP, desce * (1 - sobe));
            p = mix3(p, altoE, vai);
            p = mix3(p, altoP, volta);
            vira = S(tt, a + 0.6, a + 0.72) * (1 - S(tt, a + 0.75, a + 0.86));
          }
          const sai = S(tt, conchas[1].a + 0.9, conchas[1].a + 1.3);
          p = mix3(p, longeE, sai);
          escu.position.set(...p); escu.rotation.set(0.0, 0.2, 1.15 * vira);
          escu.updateMatrixWorld(true);
        };
        poseEscu(t);
        escu.visible = t < conchas[1].a + 1.3;
        const naEscu = new Map();
        conchas.forEach((cc) => cc.ids.forEach((id, j) => naEscu.set(id, { cc, j })));
        batW.set((i) => {
          const { cc, j } = naEscu.get(i);
          const a = cc.a;
          if (t < a + 0.25) return naPanela(i, 0.0012);
          const solta = a + 0.62 + (j % 8) * 0.012;
          if (t < solta) { const junta = S(t, a + 0.25, a + 0.34); const pE = local(escu, VAGA_ESCU[j]); const pP = add3(PZ, VAGA_PAN[i]); return mix3(pP, pE, junta).concat([sB, ROT_B[i][0], ROT_B[i][1] + i, ROT_B[i][2]]); }
          poseEscu(solta); const E0 = local(escu, VAGA_ESCU[j]); poseEscu(t);
          const fim = local(esc.g, VAGA_ESC[i]);
          const h = Math.max(0.01, E0[1] - fim[1]), dur = Math.sqrt((2 * h) / G);
          const u = clamp((t - solta) / dur);
          return [lerp(E0[0], fim[0], u), Math.max(fim[1], E0[1] - 0.5 * G * (t - solta) ** 2), lerp(E0[2], fim[2], u), sB, ROT_B[i][0] + (1 - u) * 2, ROT_B[i][1] + i, ROT_B[i][2]];
        });
        mb = escu.visible ? pega(escu, escu.userData.pega) : FORA(1, ESC[0]);
        // vapor saindo das batatas quentes no escorredor
        vaporE.set(add3(ESC, [0, 0.1, 0]), 0.55 * S(t, conchas[0].a + 0.7, conchas[0].a + 1.2), t, { alt: 0.25, abertura: 0.06, vel: 0.45, tam: 0.022 });
      }
      if (t >= B.s7b) {
        // cenoura: a mão esquerda pega a tigelinha, derrama na panela (na mesma água) e devolve
        const pegaC = S(t, T.uma1 - 0.55, T.uma1 - 0.2), leva = S(t, T.uma1 - 0.2, T.cenoura + 0.2), vira = S(t, T.cenoura + 0.15, T.picada + 0.1), volta = S(t, T.picada + 0.55, T.cinco - 0.05), larga = S(t, T.cinco - 0.05, T.cinco + 0.3);
        const sobreP = add3(PZ, [-0.075, 0.17, 0.02]);
        tigCen.position.set(...mix3(CEN, sobreP, leva * (1 - volta))); tigCen.position.y += 0.05 * Math.sin(Math.PI * leva) * (1 - volta);
        tigCen.rotation.set(0, 0, -1.6 * vira * (1 - volta));
        tigCen.updateMatrixWorld(true);
        const tc0 = T.cenoura + 0.25;
        cenW.set((i) => {
          const te = tc0 + i * 0.016;
          const fim = add3(PZ, VAGA_PANC[i]);
          if (t < te) return naTigC(i);
          const E0 = local(tigCen, [0.06, 0.043, 0]);
          const h = Math.max(0.01, E0[1] - fim[1]), dur = Math.sqrt((2 * h) / G);
          const u = clamp((t - te) / dur);
          return [lerp(E0[0], fim[0], u), Math.max(fim[1], E0[1] - 0.5 * G * (t - te) ** 2) + 0.0008 * Math.sin(t * 5 + i) * (u >= 1 ? 1 : 0), lerp(E0[2], fim[2], u), sC, i, i * 0.7 + u, 0];
        });
        resp.set(t, [{ t: tc0 + 0.25, pos: add3(top, [-0.02, 0, 0]), tam: 0.9 }, { t: tc0 + 0.5, pos: add3(top, [0.02, 0, 0.02]), tam: 0.7 }]);
        const pegaT = local(tigCen, tigCen.userData.pega);
        if (pegaC > 0.001) ma = larga > 0.001 ? mix3(pegaT, FORA(-1, CEN[0], 0.7), larga) : mix3(FORA(-1, CEN[0], 0.7), pegaT, pegaC);
        // cronômetro 5 -> 8 min
        const kt = S(t, T.cinco - 0.15, T.cinco + 0.15) * (1 - S(t, B.s8 - 0.3, B.s8 - 0.05));
        crono.g.visible = kt > 0.01;
        if (crono.g.visible) { const m = Math.round(5 + 3 * S(t, T.oito - 0.1, T.oito + 0.35)); crono.set(`${m}:00`, m >= 8); tela.pin(crono.g, 0.78, 0.37, 0.28, 0.27, 0.3, kt); }
      }
      // cronômetro dos 20 min
      if (t < B.s7) {
        const kt = S(t, T.uns - 0.15, T.uns + 0.15) * (1 - S(t, B.s7 - 0.3, B.s7 - 0.05));
        crono.g.visible = kt > 0.01;
        if (crono.g.visible) { const m = Math.round(20 * S(t, T.vinte2 - 0.05, T.minutos1 + 0.5)); crono.set(`${m}:00`, m >= 20); tela.pin(crono.g, 0.78, 0.37, 0.28, 0.27, 0.3, kt); }
      }
      cm.ma = { mundo: ma }; cm.mb = { mundo: mb };
    } else if (t < B.s9) {
      // ============ ESCORRE E ESFRIA: desliga o fogo, a panela vira no escorredor (água e cenoura), o vapor some
      const desl = S(t, B.s8 + 0.1, B.s8 + 0.4);
      il.userData.setFogo(0.5 * (1 - desl), t);
      fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, 0.55 * (1 - desl), t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      const levanta = S(t, B.s8 + 0.25, B.s8 + 0.6), vira = S(t, B.s8 + 0.5, B.s8 + 0.85), desvira = S(t, B.s8 + 1.2, B.s8 + 1.4), volta = S(t, B.s8 + 1.35, B.s8 + 1.75);
      const ang = 1.25 * vira * (1 - desvira);
      const BICO = add3(ESC, [-0.075, 0.16, 0.0]);
      const rim = [(0.105 + 0.004) * SP, (0.11 + 0.003) * SP, 0];
      const rimRot = [rim[0] * Math.cos(-ang) - rim[1] * Math.sin(-ang), rim[0] * Math.sin(-ang) + rim[1] * Math.cos(-ang), 0];
      const noAr = sub3(BICO, rimRot);
      const lev = levanta * (1 - volta);
      pan.g.position.set(...mix3(PZ, noAr, lev)); pan.g.rotation.set(0, 0, -ang * (lev > 0.99 || vira > 0 ? 1 : 0));
      pan.g.updateMatrixWorld(true);
      const esvazia = S(t, B.s8 + 0.55, B.s8 + 1.0);
      pan.nivel(0.9 * (1 - esvazia), '#e3ecdf', 0.5);
      const bicoW = local(pan.g, [0.105 + 0.004, 0.11 + 0.003, 0]);
      fioAgua.set(t, B.s8 + 0.68, B.s8 + 1.12, () => local(pan.g, [0.105 + 0.004, 0.11 + 0.003, 0]), add3(ESC, [-0.02, 0.06, 0]), 0.017);
      const tc0 = B.s8 + 0.72;
      cenW.set((i) => {
        const te = tc0 + i * 0.009;
        const fim = local(esc.g, VAGA_ESCC[i]);
        if (t < te) { const v = VAGA_PANC[i]; return local(pan.g, [v[0] / SP, v[1] / SP, v[2] / SP]).concat([sC, i, i * 0.7, 0]); }
        const E0 = bicoW;
        const h = Math.max(0.01, E0[1] - fim[1]), dur = Math.sqrt((2 * h) / G);
        const u = clamp((t - te) / dur);
        return [lerp(E0[0], fim[0], u), Math.max(fim[1], E0[1] - 0.5 * G * (t - te) ** 2), lerp(E0[2], fim[2], u), sC, i, i * 0.7 + 1, 0];
      });
      const qv = 0.45 + 0.5 * S(t, B.s8 + 0.7, B.s8 + 1.0);
      vaporE.set(add3(ESC, [0, 0.1, 0]), qv * (1 - S(t, T.esfria - 0.2, T.esfria + 0.55)), t, { alt: 0.3, abertura: 0.07, vel: 0.5, tam: 0.026 });
      if (t > T.esfria + 0.1) marca(OK1, add3(ESC, [0.0, 0.2, 0.1]), pop(t, T.esfria + 0.2, 0.35), 1.1);
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.6, olhar: ESC };
      const pc = pan.pegaCabo();
      const kCabo = S(t, B.s8, B.s8 + 0.25) * (1 - S(t, B.s8 + 1.75, B.s8 + 1.95));
      cm.ma = { mundo: mix3(FORA(-1, PZ[0]), pc, kCabo) };
      const noBotao = S(t, B.s8 - 0.05, B.s8 + 0.12) * (1 - S(t, B.s8 + 0.45, B.s8 + 0.75));
      cm.mb = { mundo: mix3(FORA(1, BOTAO[0], 0.75), add3(BOTAO, [0, 0.035, 0]), noBotao) };
      batW.set((i) => noEsc(i));
    } else if (t < B.s11) {
      // ============ MOLHO na tigela grande; depois JUNTA os legumes frios e mexe de leve; salsinha e cebolinha
      cm = { pos: [xCorpo(t), 0, 0.3], rot: 0, semCorpo: true, maoEsc: 0.6, olhar: TK };
      const bocaI = (p) => local(tigI.g, p);
      const paraTig = (w) => tigI.g.worldToLocal(new THREE.Vector3(...w)).toArray();
      const longe = (s) => bocaI([0.06 * s, 0.42, -0.48]);
      // estado do molho
      const pocaK = S(t, T.pote - 0.05, T.pote + 0.35);
      const tCeb = (i) => S(t, T.cebola + 0.62 + (i / 36) * 0.6, T.cebola + 0.8 + (i / 36) * 0.6);
      const tPim = (i) => S(t, T.pimenta + 0.1 + (i / 26) * 0.25, T.pimenta + 0.25 + (i / 26) * 0.25);
      const tSal = (i) => S(t, T.sal2 + 0.12 + (i / 22) * 0.25, T.sal2 + 0.27 + (i / 22) * 0.25);
      const most = S(t, T.mostarda - 0.05, T.mostarda + 0.3);
      // mãos padrão: fora de quadro
      let ma = FORA(-1, TK[0], 0.76), mb = FORA(1, TK[0], 0.76);
      if (t < B.s10) {
        // 1) xícara de maionese (mão direita): entra, vira, a bola de maionese cai e espalha
        if (t < T.meia2) {
          const entra = S(t, T.molho + 0.1, T.xicara + 0.1), vira = S(t, T.mai3 + 0.05, T.mai3 + 0.45), sai = S(t, T.pote + 0.25, T.meia2 - 0.05);
          const rot = [0, Math.PI / 2, 0.3 * (1 - vira) + 1.9 * vira];   // alça pra trás (a mão não tapa a xícara), derrama pra frente
          const naMao = AC.maoParaBico(xic, rot, bocaI([0.0, 0.17, -0.01]));
          xic.visible = sai < 0.999;
          xic.userData.agua.visible = vira < 0.55;
          mb = mix3(mix3(longe(1), naMao, entra), longe(1), sai);
          depois.push(() => {
            AC.prender(xic, chef, 1, rot);
            const tb0 = T.mai3 + 0.32, tb1 = T.pote - 0.02;
            blob.visible = t > tb0 && t < tb1 + 0.04;
            if (blob.visible) { const b0 = AC.bicoMundo(xic); const u = clamp((t - tb0) / (tb1 - tb0)); const fimB = bocaI([0, 0.03, 0]); blob.position.set(...mix3(b0, fimB, u * u)); blob.scale.set(0.024, 0.022 * (1 + 0.5 * u), 0.024); }
            respM.set(t, [{ t: tb1, pos: bocaI([0, 0.025, 0]), tam: 1.1 }]);
          });
        }
        // 2) cebola picada (mão esquerda): pega a tigelinha, derrama e devolve
        const pegaC = S(t, T.meia2 - 0.3, T.meia2 + 0.05), leva = S(t, T.meia2 + 0.05, T.cebola + 0.35), vira = S(t, T.cebola + 0.38, T.cebola + 0.66), volta = S(t, T.bem + 0.3, T.bem + 0.7), larga = S(t, T.bem + 0.7, T.bem + 0.95);
        tigCeb.position.set(...mix3(CEB, bocaI([0.1, 0.16, -0.02]), leva * (1 - volta))); tigCeb.position.y += 0.05 * Math.sin(Math.PI * leva) * (1 - volta);
        tigCeb.rotation.set(0, 0, 1.5 * vira * (1 - volta)); tigCeb.updateMatrixWorld(true);
        const pegaCeb = local(tigCeb, [-0.065, 0.03, 0]);
        if (pegaC > 0.001) ma = larga > 0.001 ? mix3(pegaCeb, FORA(-1, CEB[0], 0.7), larga) : mix3(FORA(-1, CEB[0], 0.7), pegaCeb, pegaC);
        // 3) mostarda (mão direita): colher de chá com mostarda
        if (t > T.colher2 - 0.4 && t < T.limao0) {
          const ent = S(t, T.colher2 - 0.3, T.colher2 + 0.3), viraM = S(t, T.mostarda - 0.2, T.mostarda + 0.05), sai = S(t, T.mostarda + 0.35, T.limao0 - 0.05);
          colC.visible = sai < 0.999; mCap.color.set(COR.mostarda); capC.visible = viraM < 0.6;
          const sobre = bocaI([0.02, 0.1, 0.0]);
          colC.position.set(...mix3(mix3(longe(1), sobre, ent), longe(1), sai)); colC.rotation.set(-0.35, 0, -0.3 - 1.4 * viraM);
          mb = pega(colC, colC.userData.pega);
        }
        // 4) limão (mão esquerda): o meio limão vira (corte pra baixo) e espreme; gotas caem
        if (t > T.limao0 - 0.5 && t < T.sal2 + 0.25) {
          const pegaL = S(t, T.limao0 - 0.45, T.limao0 - 0.15), levaL = S(t, T.limao0 - 0.15, T.limao0 + 0.25), volta2 = S(t, T.limao + 0.5, T.sal2 - 0.05), larga2 = S(t, T.sal2 - 0.05, T.sal2 + 0.2);
          const sobreL = bocaI([-0.02, 0.15, 0.0]);
          lim.position.set(...mix3(LIM, sobreL, levaL * (1 - volta2))); lim.rotation.set(Math.PI * levaL * (1 - volta2), 0, 0);
          const esprem = Math.max(0, Math.sin((t - T.limao) * 14)) * S(t, T.limao - 0.1, T.limao + 0.05) * (1 - S(t, T.limao + 0.4, T.limao + 0.5));
          lim.scale.set(1.6 * (1 + 0.08 * esprem), 1.6 * (1 - 0.15 * esprem), 1.6 * (1 + 0.08 * esprem));
          lim.updateMatrixWorld(true);
          const pegaLim = local(lim, [0.034, 0.014, 0.0]);
          ma = larga2 > 0.001 ? mix3(pegaLim, FORA(-1, LIM[0], 0.7), larga2) : mix3(FORA(-1, LIM[0], 0.7), pegaLim, pegaL);
          limQ.set(t, T.limao - 0.05, T.limao + 0.4, () => local(lim, [0, 0.0, 0]), bocaI([-0.02, 0.03, 0]), 0.0055);
        }
        // 5) sal e pimenta: pitadas da mão direita
        if (t > T.sal2 - 0.35) {
          const ent = S(t, T.sal2 - 0.3, T.sal2 - 0.02), sai = S(t, T.pimenta + 0.45, T.pimenta + 0.75);
          const pm = bocaI([0.01, 0.17, 0.0]);
          mb = mix3(mix3(longe(1), pm, ent), longe(1), sai);
          depois.push(() => {
            const m = chef.mao(1);
            salQ.set(t, T.sal2 + 0.05, T.sal2 + 0.35, [m.x, m.y - 0.03, m.z], bocaI([0, 0.03, 0]), 0.0022);
            pimQ.set(t, T.pimenta + 0.05, T.pimenta + 0.35, [m.x, m.y - 0.03, m.z], bocaI([0, 0.03, 0]), 0.0022);
          });
        }
        salI.set({ modo: 'molho', creme: 0, pocaK, corCreme: '#f4e3a6', cebQueda: tCeb, origemCeb: paraTig(local(tigCeb, tigCeb.userData.bico)), mostarda: most, pimenta: tPim, sal: tSal, t });
      } else {
        // ---- JUNTA: o escorredor (mão direita) entra, vira e os legumes caem; a espátula (mão esquerda) dobra de leve
        poseEsc(t);
        const lip = [-0.14, 0.1, 0];
        const tB = (i) => T.legumes + 0.25 + (i / NB) * 0.75, tC = (i) => T.legumes + 0.3 + (i / 40) * 0.7;
        const fB = (i) => { const te = tB(i); return t < te ? 0 : clamp((t - te) / 0.2); };
        const fC = (i) => { const te = tC(i); return t < te ? 0 : clamp((t - te) / 0.2); };
        const origem = (i, tipo) => { const te = tipo === 'c' ? tC(i) : tB(i); poseEsc(te); const p = paraTig(local(esc.g, lip)); poseEsc(t); return p; };
        // no escorredor, antes de cair: escorregam até a boca
        batW.set((i) => { const te = tB(i); if (t >= te) return null; const u = S(t, te - 0.3, te); return local(esc.g, mix3(VAGA_ESC[i], lip, u * u)).concat([sB, ROT_B[i][0], ROT_B[i][1] + i, ROT_B[i][2]]); });
        cenW.set((i) => { const te = tC(i); if (t >= te) return null; const u = S(t, te - 0.3, te); return local(esc.g, mix3(VAGA_ESCC[i], lip, u * u)).concat([sC, i, i * 0.7 + 1, 0]); });
        const mexe = 1.35 * S(t, T.mexendo + 0.25, T.sem + 0.3);
        const cobre = S(t, T.mexendo + 0.3, T.sem + 0.1);
        const creme = 0.9 * S(t, T.legumes + 0.25, T.legumes + 1.0) + 0.1 * S(t, T.mexendo, T.sem);
        mb = pega(esc.g, [0.16, 0.095, 0]);
        // espátula: duas dobras (de trás pra frente, por cima), sem apertar
        const ent = S(t, T.mexendo - 0.3, T.mexendo + 0.1), sai = S(t, T.sem - 0.05, T.apertar + 0.4);
        if (ent > 0.001 && sai < 0.999) {
          esp.visible = true;
          const u0 = (t - (T.mexendo + 0.1)) / 0.62;
          const k = clamp(Math.floor(u0), 0, 1), u = clamp(u0 - k);
          const via = [[-0.03 + 0.05 * k, 0.085, -0.115], [-0.02 + 0.04 * k, 0.05, -0.04], [0.0 + 0.03 * k, 0.135, 0.03], [0.01 + 0.02 * k, 0.115, 0.1]];
          const seg = Math.min(2, Math.floor(u * 3)), uu = u * 3 - seg;
          const p = u0 < 0 ? via[0] : u0 >= 2 ? via[3] : mix3(via[seg], via[seg + 1], uu * uu * (3 - 2 * uu));
          esp.position.set(...mix3(mix3(longe(-1), bocaI(p), ent), longe(-1), sai));
          esp.rotation.set(lerp(-0.95, -0.25, u0 < 0 ? 0 : u0 >= 2 ? 1 : u), 0.15, 0);
          ma = pega(esp, esp.userData.pega);
        }
        if (t >= B.s10b) {
          mb = FORA(1, TK[0], 0.76);
          // salsinha e cebolinha: duas colheradas (a colher sai de quadro pra encher de novo)
          const ent1 = S(t, T.duas1 - 0.1, T.duas1 + 0.3), v1 = S(t, T.duas1 + 0.42, T.duas1 + 0.62) * (1 - S(t, T.duas1 + 0.78, T.duas1 + 0.98));
          const fora = S(t, T.duas1 + 0.76, T.salsinha + 0.18) * (1 - S(t, T.salsinha + 0.22, T.cebolinha - 0.25));
          const v2 = S(t, T.cebolinha - 0.12, T.cebolinha + 0.08), sai2 = S(t, T.cebolinha + 0.28, T.cebolinha + 0.52);
          const vira = Math.max(v1, v2);
          const topoM = bocaI([0.0, 0.26, 0.0]);
          if (ent1 > 0.001 && sai2 < 0.999) {
            colC.visible = true; mCap.color.set('#3a9a35');
            capC.visible = !(t > T.duas1 + 0.5 && t < T.salsinha + 0.25) && !(t > T.cebolinha);
            colC.position.set(...mix3(mix3(longe(1), topoM, ent1 * (1 - fora)), longe(1), sai2)); colC.rotation.set(-0.4, 0, -0.3 - 1.4 * vira);
            mb = pega(colC, colC.userData.pega);
          }
          if (t > T.cubo1 - 0.1) marca(OK1, bocaI([0.07, 0.22, 0.05]), pop(t, T.cubo1 + 0.15, 0.35) * (1 - S(t, T.duas1 - 0.4, T.duas1 - 0.15)), 1.0);
        } else {
          const naoUsa = S(t, T.frios + 0.55, T.mexendo + 0.85);
          if (naoUsa > 0.001) mb = mix3(mb, FORA(1, TK[0], 0.76), naoUsa);
        }
        const tv1 = T.duas1 + 0.5, tv2 = T.cebolinha + 0.1;
        salI.set({ modo: 'boa', creme, pocaK: 1, batQueda: fB, catQueda: fC, origem, cobre, mexe, mistura: S(t, T.mexendo + 0.25, T.leve + 0.4), cebQueda: () => 1, mostarda: 1, pimenta: () => 1, sal: () => 1, corCreme: COR.creme, t,
          verde: (i) => { const prim = (i % 2) === 0; const te = (prim ? tv1 : tv2) + ((i * 0.618) % 1) * 0.4; return S(t, te, te + 0.22); },
          origemVerde: [0.0, 0.235, 0.0] });
      }
      cm.ma = { mundo: ma }; cm.mb = { mundo: mb };
    } else if (t < B.s12) {
      // ============ DUAS HORAS DE GELADEIRA (plano médio: a tigela entra na geladeira)
      gel.abrir(0.72);
      posa(CGL, 0.35);
      cm = { pos: CGL, rot: 0.35, olhar: PRATV };
      const leva = S(t, B.s11 + 0.08, B.s11 + 0.85), larga = S(t, B.s11 + 0.95, B.s11 + 1.38);
      const pv = mix3(local(chef.corpo, [0.14, 0.82, 0.44]), PRATV, leva);
      pv[1] += 0.04 * Math.sin(Math.PI * leva) * (leva < 1 ? 1 : 0);
      tigI.g.visible = true; tigI.g.position.set(...pv); tigI.g.rotation.set(0, 0, 0);
      salI.set({ modo: 'boa', creme: 1, cobre: 1, mexe: 1.35, verde: () => 1, t });
      // as mãos na borda da tigela, do lado de cada ombro
      const borda = (i) => { const o = chef.corpo.localToWorld(chef.bracos[i].ombro.clone()); const d = new THREE.Vector3(o.x - pv[0], 0, o.z - pv[2]).normalize(); return [pv[0] + d.x * 0.15, pv[1] + 0.085, pv[2] + d.z * 0.15]; };
      cm.mb = { mundo: mix3(borda(1), local(chef.corpo, [0.3, 0.62, 0.2]), larga) };
      cm.ma = { mundo: mix3(borda(0), local(chef.corpo, [-0.3, 0.6, 0.2]), S(t, B.s11 + 0.35, B.s11 + 0.7)) };
    } else if (t < B.s13) {
      // ============ NA MESA: 2 H no máximo; no calorão, 1 H (ampulheta e termômetro)
      salM.set({ modo: 'boa', creme: 1, cobre: 1, mexe: 1.35, verde: () => 1, t });
      const ka = pop(t, T.duas3, 0.4);
      amp.g.visible = ka > 0.001; amp.g.position.set(...AMP); amp.g.scale.setScalar(Math.max(0.001, ka) * 1.15); amp.g.rotation.set(0, -0.1, 0);
      const um = t > T.uma5 - 0.1;
      amp.rotulo(um ? '1 H' : '2 H');
      if (um) amp.g.scale.multiplyScalar(1 + 0.12 * Math.sin(Math.PI * S(t, T.uma5 - 0.1, T.uma5 + 0.2)));
      amp.set(0.55 * S(t, T.duas3 + 0.3, T.calorao - 0.2) + 0.45 * S(t, T.uma5, T.uma5 + 0.55));
      const kt = pop(t, T.calorao, 0.4);
      termo.g.visible = kt > 0.001; termo.g.position.set(...THM); termo.g.scale.setScalar(Math.max(0.001, kt) * 1.1); termo.g.rotation.set(0, -0.25, 0);
      termo.set(0.15 + 0.8 * S(t, T.calorao + 0.15, T.calorao + 0.85));
      const ks = pop(t, T.calorao + 0.1, 0.4);
      sol.visible = ks > 0.001;
      if (sol.visible) { sol.position.set(...add3(THM, [-0.09, 0.4, 0])); sol.quaternion.copy(tela.q); sol.rotateZ(t * 0.7); sol.scale.setScalar(ks * 1.2); }
    } else {
      // ============ FECHO (de gorro): levanta a tigela pra câmera; MAIONESE DE BATATA; FALTAM 14 e aponta pro botão de seguir
      posa(CM, 0);
      gorro.visible = true;
      salM.set({ modo: 'boa', creme: 1, cobre: 1, mexe: 1.35, verde: () => 1, t });
      const l0 = B.s13 + 0.05, l1 = l0 + 0.6, b0 = B.s14 + 0.05, b1 = b0 + 0.5;
      const MOSTRA = add3(CM, [0.0, 1.27, 0.55]);
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pos = mix3(TRV, MOSTRA, sobe);
      pos[1] += 0.006 * Math.sin((t - l1) * 3) * sobe;
      tigM.g.position.set(...pos); tigM.g.rotation.set(0.5 * sobe, 0, 0);
      tigM.g.updateMatrixWorld(true);
      const bordaE = local(tigM.g, [-0.153, 0.07, 0.0]), bordaD = local(tigM.g, [0.153, 0.07, 0.0]);
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const REP_A = local(chef.corpo, [-0.3, 0.55, 0.1]);
      const pega0 = S(t, B.s13 - 0.1, l0 + 0.05);
      cm = { pos: CM, rot: 0, olhar: t < l0 + 0.2 ? TRV : c.pos };
      cm.ma = { mundo: segura ? mix3(REP_A, bordaE, pega0) : mix3(bordaE, REP_A, solta) };
      const ap = S(t, b1 + 0.1, b1 + 0.55);
      const DEDO = local(chef.corpo, [0.4, 1.12 + 0.012 * Math.sin(t * 6), 0.42]);
      cm.mb = { mundo: segura ? mix3(local(chef.corpo, [0.3, 0.55, 0.1]), bordaD, pega0) : mix3(bordaD, DEDO, ap) };
      aponta = ap; alvoDedo = local(chef.corpo, [1.4, 1.5, 0.75]); escDedo = 1.4;
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      if (t > B.s14) chef.cab.g.rotation.y += 0;
      chef.expressao(t > T.catorze + 0.05 && t < T.catorze + 0.3 ? 'pisca' : 'feliz');
    }

    // luz quente perto da comida pronta: brilho no creme
    if (t >= T.mexendo && t < B.s11) { luzQ.position.set(...add3(TK, [0.1, 0.34, 0.3])); luzQ.intensity = LUZ_Q * S(t, T.mexendo, T.mexendo + 0.8); }
    else if (t >= B.s12) { const p = tigM.g.position; luzQ.position.set(p.x + 0.08, p.y + 0.32, p.z + 0.3); luzQ.intensity = LUZ_Q * (t >= B.s13 ? 0.7 : 1); }
    // piscada natural (olhos abertos, piscada curta), desligada na frase da série
    { const cb = chef.cab; if (!(t >= T.mai2 - 0.6 && t < T.mai2 + 0.8) && cb.olhoE.visible && cb.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } }
    // a Cozinheira
    chef.g.visible = !!cm;
    if (cm) {
      const me = cm.maoEsc ?? 0.72;
      chef.bracos.forEach((br) => { br.mao.scale.setScalar(me); br.mao.visible = true; });
      posa(cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.tronco) { chef.corpo.rotation.z = cm.tronco; chef.g.updateMatrixWorld(true); }
      if (cm.olhar) olha(cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.cabZ) chef.cab.g.rotation.z += cm.cabZ;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      confere(t, [cm.ma, cm.mb]);
      corpoVis(!cm.semCorpo);
      const fino = cm.fino ?? (me < 0.7 ? 0.48 : 1);
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      if (aponta > 0.02 && alvoDedo) apontaPara(alvoDedo, aponta, escDedo);
    }
    for (const f of depois) f();

    // ---------------------------------------------------------------- placas presas à tela
    // série (desenho do ep. 72): entra grande no alto com o "Trend" e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.mai2 - 0.1, T.mai2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    // medidas (uma por vez, entre 11% e 30% da altura)
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.78, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.3); if (k > 0) m.userData.set(linhasEm(t, linhasT)); };
    PL(plBat, T.seiscentos - 0.05, B.s4 - 0.1, [T.seiscentos - 0.05, T.cubos - 0.1]);
    PL(plAgua, T.agua1 - 0.1, B.s5 - 0.3, [T.agua1 - 0.1, T.meia1 - 0.05]);
    PL(plFerv, T.fogo - 0.05, B.s7 - 0.15, [T.fogo - 0.05, T.fervura - 0.05], 0.215, 0.86);
    PL(plCen, T.cenoura - 0.1, B.s8 - 0.1, [T.cenoura - 0.1], 0.2, 0.8);
    PL(plMol1, T.xicara - 0.05, T.colher2 - 0.2, [T.xicara - 0.05, T.meia2 - 0.05]);
    PL(plMol2, T.colher2 - 0.05, B.s10 - 0.1, [T.colher2 - 0.05, T.limao0 - 0.05], 0.215, 0.82);
    PL(plGel, B.s11 + 0.02, B.s12 - 0.28, [B.s11 + 0.02], 0.2, 0.74);
    PL(plMesa, T.duas3 - 0.05, B.s13 - 0.3, [T.duas3 - 0.05, T.calorao - 0.05], 0.21, 0.74);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.2, 0.7, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam + 0.02, FIM + 1, 0.19, 0.3, 0.32, plFaltam.userData.larg, 0.3);
  }
  /** folga de cada corte (0..1) na série de cortes em x e em z da tábua. */
  function cortesX(t) { return [0, 1, 2, 3, 4].map((k) => S(t, B.s3 + 0.25 + k * 0.21 - 0.03, B.s3 + 0.25 + k * 0.21 + 0.1)).reverse(); }
  function cortesZ(t) { return [0, 1, 2].map((k) => S(t, B.s3 + 1.5 + k * 0.22 - 0.03, B.s3 + 1.5 + k * 0.22 + 0.1)).reverse(); }

  return { camera, atualizar, rotulos: [] };
}
