// Culinária, Ep. 80 (Natal 10/20): panetone. Vídeo 100% 3D com a Cozinheira de sempre; a COMIDA é realista.
// Gancho: close do panetone alto e dourado na tábua que afunda no meio e murcha como balão furado (sai um sopro de ar
// pelo corte); plano médio de gorro: ela cutuca, ele afunda mais, e ela encara a câmera. Série: fala natural, mão
// acompanhando de leve e piscadinha só no olho em "panetone"; placa 🎄 10/20 (desenho do ep. 72) que vira selo.
// Receita: esponja (fermento fresco esfarelado, água morna, farinha, mistura, a esponja cresce borbulhando, 30 MIN);
// chaleira de água fervendo no fermento (X) x o dedo na água morna (ok); gemas e leite na esponja; farinha, açúcar e
// sal (tigelinhas coloridas em ângulos variados); raspas de laranja no ralador e a colher de baunilha; a espátula
// junta a massa, a manteiga entra em três partes e as mãos sovam até a massa ficar lisa e elástica (fio esticando);
// frutas cristalizadas de um lado e gotas de chocolate do outro; filme plástico, 2 H; duas bolas nas fôrmas de papel
// que crescem até a borda, 1H30; corte em cruz + cubinho de manteiga; forno 180 °C (vidro da porta, resistências
// acesas) com a cúpula subindo e dourando; dois palitos de churrasco atravessam a base; o panetone vira de cabeça pra
// baixo entre duas pilhas de livros. Fecho de gorro: prato com o panetone cortado (miolo amarelo, fios, frutas) e a
// fatia, PANETONE, FALTAM 10. Regras: closes só com a mão/braço fino; objetos presos à mão; legenda a 80%.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, clamp, lerp, ruido } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, cronometro } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, placaLinhas, linhasEm, Queda, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { ilha, tabua } from './pecas55.js';
import { gorro, PiscaPisca, placaSerie, placaTexto, xicaraMedida } from './pecas72.js';
import { RelogioParede } from './pecas54.js';
import { assadeira, tigelaGrande, pratoRaso, tigelinha, FornoBancada, placaFaltam } from './pecas77.js';
import {
  Panetone, PAN, BolaMassa, FioMassa, Tigela80, blocoFermento, GEO_FARELO, M_FARELO, chaleira, copoAgua, laranja, ralador,
  vidroBaunilha, espeto, pilhaLivros, filme, tigelinhaCom, tigelinhaGemas, GEO_CUBO, GEO_GOTA, M_FRUTA, M_CHOC, COR, FRUTAS,
} from './pecas80.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  censura: { desgraca: 'desgr*ça' },
  destaques: ['murchou', 'fresco', 'morna', 'quente', 'dedo', 'gemas', 'laranja', 'baunilha', 'manteiga', 'sova', 'cristalizada', 'chocolate', 'cruz', 'cabeça', 'palitos'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    pan1: q('Panetone'), murchou: q('murchou'), mesa: q('mesa'), que: q('Que'), desgraca: q('desgraça'), meu: q('meu'), filho: q('filho'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), pan2: q('panetone', 2),
    esponja: q('Esponja'), quinze: q('quinze'), fermento1: q('fermento'), fresco: q('fresco'), meia1: q('meia xícara'), agua1: q('água'), morna: q('morna'),
    umaF: q('uma de farinha'), farinha1: q('farinha'), trinta: q('trinta'), minutos1: q('minutos'),
    agua2: q('Água', 2), quente: q('quente'), mata: q('mata'), fermento2: q('fermento', 2), tem: q('tem que'), por: q('pôr'), dedo: q('dedo'),
    mais: q('Mais'), quatro: q('quatro'), gemas: q('gemas'), terco: q('terço'), leite: q('leite'), duas1: q('duas e meia'), farinha2: q('farinha', 2),
    meiaAc: q('meia de açúcar'), acucar: q('açúcar'), meiaCol: q('meia colher'), sal: q('sal'),
    raspas: q('Raspas'), laranja: q('laranja'), umaCol: q('uma colher'), baunilha: q('baunilha'),
    setenta: q('Setenta'), manteiga1: q('manteiga'), aos: q('aos'), poucos: q('poucos'), sova: q('sova'), minutos2: q('minutos', 2),
    umaXic: q('Uma xícara'), fruta: q('fruta'), cristalizada: q('cristalizada'), ou: q('ou'), gota: q('gota'), chocolate: q('chocolate'), descansa: q('descansa'), horas: q('horas'),
    duasF: q('Duas fôrmas'), papel: q('papel'), maisUma: q('mais uma'), meia5: q('meia', 5),
    corte: q('Corte'), cruz: q('cruz'), manteiga2: q('manteiga', 2), cento: q('cento'), graus: q('graus'), quarenta: q('quarenta'), minutos3: q('minutos', 3),
    parece: q('Parece'), esfria: q('esfria'), cabeca: q('cabeça'), baixo: q('baixo'), espetado: q('espetado'), palitos: q('palitos'), assim: q('Assim'), murcha: q('murcha'),
    parabens: q('Parabéns'), agora: q('Agora'), pan3: q('panetone', 3),
    faltam: q('Faltam'), dez2: q('dez', 2), segue: q('Segue'), ceia: q('ceia'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    s1: T.que - 0.13, s2: T.trend - 0.15, s3: T.esponja - 0.12, s3b: T.meia1 - 0.12, s4: T.agua2 - 0.12, s5: T.mais - 0.12, s5b: T.duas1 - 0.12,
    s6: T.raspas - 0.12, s7: T.setenta - 0.12, s8: T.umaXic - 0.12, s9: T.duasF - 0.12, s10: T.corte - 0.15, s11: T.cento - 0.25,
    s12: T.parece - 0.12, s12b: T.esfria + 0.3, s13: T.parabens - 0.15, s14: T.faltam - 0.12, fim: FIM,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const TOPO = 0.92;
  const ILHA = [-0.35, 0, 0.9];
  const il = ilha({ L: 2.6 }); il.position.set(...ILHA); scene.add(il);
  il.children.slice(5).forEach((o) => { o.visible = false; });   // ilha sem cooktop (bancada de preparo)
  const FORNO = [1.3, 0.92, -0.64];
  const forno = new FornoBancada(); forno.g.position.set(...FORNO); scene.add(forno.g);
  const fornoW = (p) => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(V.set(...p)).toArray(); };
  const piscas = [
    new PiscaPisca(scene, [[-2.44, 1.46, -0.93], [-2.44, 2.16, -0.93], [-2.0, 2.18, -0.93], [-1.56, 2.16, -0.93], [-1.56, 1.46, -0.93]], { n: 30, festao: 0.03 }),
    new PiscaPisca(scene, [[-0.66, 2.09, -0.76], [-0.22, 2.09, -0.76], [0.22, 2.09, -0.76], [0.66, 2.09, -0.76]], { n: 22, festao: 0.06 }),
    new PiscaPisca(scene, [[0.76, 1.76, -0.6], [1.28, 1.76, -0.6], [1.8, 1.76, -0.6], [2.32, 1.76, -0.6]], { n: 24, festao: 0.06 }),
  ];

  // ---------------------------------------------------------------- lugares
  const CHG = [0.55, 0, 0.2];                 // ela, plano médio atrás da ilha
  const PAN_G = [0.55, TOPO, 0.84];           // tábua do gancho
  const TIG = [-0.42, TOPO, 0.86];            // tigela grande
  const CH_MIX = [-0.42, 0, 0.36];
  const P_FERM = [-0.2, TOPO, 1.0], P_XIC = [-0.2, TOPO, 1.02], P_FARI = [-0.66, TOPO, 0.72], P_ACUC = [-0.2, TOPO, 0.68], P_SAL = [-0.15, TOPO, 0.86];
  const P_GEM = [-0.67, TOPO, 0.95], P_RAL = [-0.72, TOPO, 0.98], P_LAR = [-0.17, TOPO, 1.02], P_COL = [-0.18, TOPO, 0.72], P_BAU = [-0.12, TOPO, 0.62];
  const P_MANT = [-0.68, TOPO, 0.98], P_ESPC = [-0.17, TOPO, 1.04], P_FRU = [-0.68, TOPO, 0.98], P_CHO = [-0.17, TOPO, 1.0];
  const COMP = [0.45, TOPO, 0.88];            // água quente x dedo
  const CH_C = [0.45, 0, 0.36];
  const FORMAS = [-1.2, TOPO, 0.82];
  const CH_F = [-1.2, 0, 0.32];
  const FA = add3(FORMAS, [-0.1, 0.006, 0]), FB = add3(FORMAS, [0.1, 0.006, 0]);
  const SKW = [-0.42, TOPO, 0.86];
  const LIV = [0.45, TOPO, 0.84], CH_L = [0.45, 0, 0.1];
  const DX_LIV = 0.2;

  // ---------------------------------------------------------------- personagem
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gor = gorro(); chef.cab.g.add(gor);
  const dedoInd = chef.bracos.map((br) => { const d = malha(new THREE.CapsuleGeometry(0.016, 0.05, 3, 6).translate(0, 0.05, 0), mat('#d9a27a', { rugosidade: 0.85 })); br.mao.add(d); return d; });

  // ---------------------------------------------------------------- comida
  const panG = new Panetone({ recheio: 'fruta' }); scene.add(panG.g);
  const panA = new Panetone({ recheio: 'fruta' }); scene.add(panA.g);
  const panB = new Panetone({ recheio: 'choc' }); scene.add(panB.g);
  const TA = Math.PI / 4 - 0.36, TB = Math.PI / 4 + 0.36;
  const QA = 0.35, QB = 0.35 + Math.PI / 2;   // um quarto tirado: as duas faces do miolo a 45° da câmera
  const panF = new Panetone({ recheio: 'fruta', setor: [QB, QA + Math.PI * 2] });
  const fatia = new Panetone({ recheio: 'fruta', setor: [TA, TB], papel: false });
  for (const p of [panG, panA, panB, panF, fatia]) p.brilho(scene.environment, 1.1);
  panG.g.scale.setScalar(1.25);
  const tabG = tabua(0.34, 0.3); tabG.position.set(...PAN_G); scene.add(tabG);
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.5, ordem: 9 });
  const sopro = new Nuvem(scene, 12, '#fff8ec', { opacidade: 0.6, ordem: 9 });
  const fumo = (n, op) => { n.m.material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: op, depthWrite: false }); n.m.geometry = new THREE.SphereGeometry(1, 16, 12); };
  fumo(vapor, 0.28); fumo(sopro, 0.42);
  // tigela e conteúdo
  const tig = tigelaGrande(); tig.position.set(...TIG); scene.add(tig);
  const tc = new Tigela80(); tc.g.position.set(...TIG); scene.add(tc.g);
  const bola = new BolaMassa(); scene.add(bola.g);
  const fioM = new FioMassa(bola.mLisa); scene.add(fioM.m);
  const espS = AC.espatula(); espS.scale.setScalar(1.05); scene.add(espS);
  const pratinho = pratoRaso(0.05); scene.add(pratinho);
  const ferm = blocoFermento(); scene.add(ferm);
  const quedaFer = new Queda(scene, GEO_FARELO, M_FARELO, 26, { jit: 0.035 });
  const xic = xicaraMedida(0.042, 0.075); scene.add(xic);
  const fioAgua = new Fio(scene, '#dcefff', { opacidade: 0.55 });
  const fioLeite = new Fio(scene, COR.leite, { opacidade: 0.96 });
  const fioBau = new Fio(scene, COR.baunilha, { opacidade: 0.97 });
  const fioQuente = new Fio(scene, '#e6f4ff', { opacidade: 0.6 });
  const tFari = tigelinha(0.072, '#e8803a'); scene.add(tFari);
  const tAcuc = tigelinha(0.058, '#f4c3cf'); scene.add(tAcuc);
  const tSal = tigelinha(0.04, '#7fcfa0'); scene.add(tSal);
  const tGem = tigelinhaGemas(tigelinha(0.055, '#3fb7a8')); tGem.userData.conteudo(0); scene.add(tGem);
  const gemaVoa = [0, 1, 2, 3].map(() => { const m = malha(new THREE.SphereGeometry(0.0135, 22, 14), tGem.userData.gemas[0].material, [0, 0, 0], undefined, [1, 0.7, 1]); m.castShadow = false; scene.add(m); return m; });
  const poFarinha = new AC.Po(scene, '#fbfaf5', { n: 80, nuvem: 10 });
  const poAcucar = new AC.Po(scene, '#ffffff', { n: 70, nuvem: 5 });
  const poSal = new AC.Po(scene, '#ffffff', { n: 24, nuvem: 2 });
  for (const p of [poFarinha, poAcucar, poSal]) { p.nv.material = p.nv.material.clone(); p.nv.material.opacity = 0.3; }
  const ral = ralador(); scene.add(ral);
  const lar = laranja(); scene.add(lar);
  const quedaRaspa = new Queda(scene, new THREE.BoxGeometry(1, 0.3, 0.45), new THREE.MeshPhysicalMaterial({ color: COR.laranja, roughness: 0.3, clearcoat: 0.6 }), 40, { jit: 0.04 });
  const colher = grupo();
  { const MI = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3, dupla: true });
    colher.add(malha(new THREE.SphereGeometry(0.02, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MI, [0, 0.009, 0], undefined, [1.3, 0.45, 1]));
    colher.add(malha(new THREE.BoxGeometry(0.11, 0.004, 0.011), MI, [0.08, 0.012, 0], [0, 0, 0.1])); }
  const caldoCol = malha(new THREE.CircleGeometry(0.0175, 20).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: COR.baunilha, roughness: 0.06, clearcoat: 1 }), [0, 0.0075, 0], undefined, [1.3, 1, 1]);
  caldoCol.castShadow = false; colher.add(caldoCol);
  colher.rotation.order = 'YXZ'; scene.add(colher);
  const vBau = vidroBaunilha(); vBau.position.set(...P_BAU); scene.add(vBau);
  const pratoMant = pratoRaso(0.055); scene.add(pratoMant);
  const mantP = [0, 1, 2].map((i) => { const m = malha(new THREE.BoxGeometry(0.022, 0.016, 0.022), tc.mant[0].material); m.geometry = tc.mant[0].geometry; pratoMant.add(m); m.position.set(-0.022 + i * 0.022, 0.02, (i - 1) * 0.006); m.rotation.y = i * 0.5; return m; });
  const mantVoa = [0, 1, 2].map(() => { const m = malha(tc.mant[0].geometry, tc.mant[0].material); scene.add(m); return m; });
  const tFru = tigelinhaCom(tigelinha(0.055, '#ffffff'), 'fruta'); scene.add(tFru);
  const tCho = tigelinhaCom(tigelinha(0.055, '#f6b8c8'), 'choc'); scene.add(tCho);
  tFru.userData.conteudo(0); tCho.userData.conteudo(0);
  const quedaFru = new Queda(scene, GEO_CUBO, M_FRUTA, 26, { cores: FRUTAS, jit: 0.025 });
  const quedaCho = new Queda(scene, GEO_GOTA, M_CHOC, 26, { jit: 0.025 });
  const film = filme(); scene.add(film);
  // água quente x morna
  const cha = chaleira(); scene.add(cha);
  const tMorta = tigelinha(0.062, '#3fb7a8'); tMorta.userData.conteudo(0); scene.add(tMorta);
  const fareloM = new THREE.InstancedMesh(GEO_FARELO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), 14); fareloM.castShadow = false; scene.add(fareloM);
  const aguaM = malha(new THREE.CylinderGeometry(0.05, 0.038, 0.016, 24), new THREE.MeshPhysicalMaterial({ color: '#e9f4f8', roughness: 0.05, transparent: true, opacity: 0.6, depthWrite: false }), [0, 0, 0]); aguaM.renderOrder = 6; aguaM.castShadow = false; scene.add(aguaM);
  const fervura = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.55, ordem: 9 }); fumo(fervura, 0.38);
  const bolhasF = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.8 }), 16); bolhasF.castShadow = false; scene.add(bolhasF);
  const copo = copoAgua(); scene.add(copo);
  // fôrmas, faca, manteiga do corte
  const trayF = assadeira(0.44, 0.3); scene.add(trayF);
  const bolaA = new BolaMassa(), bolaB = new BolaMassa(); scene.add(bolaA.g, bolaB.g);
  bolaA.dirF = bolaA.dirF.map((d, i) => d.clone().set(ruido(i, 91), Math.abs(ruido(i, 92)) * 0.8 + 0.1, ruido(i, 93)).normalize());
  bolaB.dirC = bolaB.dirC.map((d, i) => d.clone().set(ruido(i, 94), Math.abs(ruido(i, 95)) * 0.8 + 0.1, ruido(i, 96)).normalize());
  const faca = AC.faca(); scene.add(faca);
  const mCubo = (() => { const m = malha(tc.mant[0].geometry, tc.mant[0].material); m.scale.setScalar(0.55); return m; });
  const cuboA = mCubo(), cuboB = mCubo(); panA.g.add(cuboA); panB.g.add(cuboB);
  // forno
  const trayO = assadeira(0.44, 0.3); scene.add(trayO);
  const RACK_DENTRO = fornoW([-0.09, 0.119, 0.0]);
  // palitos e livros
  const esp1 = espeto(0.4), esp2 = espeto(0.4); panA.g.add(esp1, esp2);
  const livE = pilhaLivros(3, 5), livD = pilhaLivros(8, 5);
  const HLIV = Math.min(livE.userData.topo, livD.userData.topo);
  livE.position.set(LIV[0] - DX_LIV, TOPO, LIV[2]); livD.position.set(LIV[0] + DX_LIV, TOPO, LIV[2]);
  scene.add(livE, livD);
  // fecho: prato com o panetone cortado e a fatia deitada
  const prato = grupo(); prato.add(pratoRaso(0.2)); prato.scale.setScalar(1.3); scene.add(prato);
  panF.g.position.set(-0.045, 0.012, -0.04); panF.g.rotation.y = -(QA + QB) / 2; prato.add(panF.g);
  (() => {
    // deita a fatia com a face TA para baixo e a TB (miolo) para cima, de frente pra câmera
    const nA = new THREE.Vector3(-Math.cos(TA), 0, Math.sin(TA));
    const q1 = new THREE.Quaternion().setFromUnitVectors(nA, new THREE.Vector3(0, -1, 0));
    const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.5);
    fatia.g.quaternion.copy(q2.multiply(q1));
    fatia.g.position.set(0, 0, 0); fatia.g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(fatia.g);
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    fatia.g.position.set(0.118 - cx, 0.012 - bb.min.y, 0.05 - cz);
    prato.add(fatia.g);
  })();
  // luz quente para a comida (closes e prato pronto)
  const luzComida = new THREE.PointLight('#fff0d6', 0, 1.8, 2); scene.add(luzComida);
  const conf = new Confete(scene, 140);
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const timer = cronometro(); timer.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; o.material.transparent = true; o.renderOrder = 12 + (o.geometry?.type === 'PlaneGeometry' ? 2 : o.geometry?.parameters?.depth < 0.02 ? 1 : 0); } }); scene.add(timer.g);
  const rel = new RelogioParede(0.17); rel.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; } o.renderOrder = 14; }); scene.add(rel.g);
  // placas presas à tela
  const plSerie = placaSerie(10, false), plCanto = placaSerie(10, true);
  scene.add(plSerie, plCanto);
  const plEsp = placaLinhas(['15 g DE FERMENTO FRESCO', '½ XÍC. DE ÁGUA MORNA', '1 XÍC. DE FARINHA', '30 MIN'], { larg: 0.98 });
  const plAgua = placaTexto([['ÁGUA MORNA, NÃO QUENTE', '#ffffff']], { fundo: '#e0261b', larg: 0.86, lh: 0.11 });
  const plGem = placaLinhas(['4 GEMAS', '⅓ XÍC. DE LEITE'], { larg: 0.6 });
  const plSecos = placaLinhas(['2½ XÍC. DE FARINHA', '½ XÍC. DE AÇÚCAR', '½ COL. (CHÁ) DE SAL'], { larg: 0.76 });
  const plLar = placaLinhas(['RASPAS DE 1 LARANJA', '1 COL. (SOPA) DE BAUNILHA'], { larg: 0.8 });
  const plMant = placaLinhas(['75 g DE MANTEIGA AOS POUCOS', 'SOVA 10 MIN'], { larg: 0.86 });
  const plFru = placaLinhas(['1 XÍC. DE FRUTAS', 'OU GOTAS DE CHOCOLATE', 'DESCANSA 2 H'], { larg: 0.8 });
  const plFor = placaLinhas(['2 FÔRMAS DE PAPEL', '+ 1H30'], { larg: 0.66 });
  const plForno = placaTexto(['180 °C · ~40 MIN'], { fundo: '#ffd23f', larg: 0.74, lh: 0.11 });
  const plCab = placaTexto(['ESFRIA DE CABEÇA PRA BAIXO'], { fundo: '#ffffff', larg: 0.9, lh: 0.11 });
  const plNome = placaTexto(['PANETONE'], { fundo: '#ffffff', larg: 0.72, lh: 0.17, fonte: 0.74 });
  const plFaltam = placaFaltam('FALTAM', '10');
  for (const p of [plEsp, plAgua, plGem, plSecos, plLar, plMant, plFru, plFor, plForno, plCab, plNome, plFaltam]) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, x, o = {}) => P(t, [x, o.y ?? 1.55, 0.45], o.d ?? 3.6, o.az ?? 0, o.el ?? 5, { ty: 0.55, empurra: 0.97, ...o });
  const cam = roteiroCamera([
    P(0, add3(PAN_G, [0, 0.14, 0]), 0.8, -16, 20, { ty: 0.52, empurra: 0.85, gira: 8, sobe: 3 }),     // gancho: close no panetone murchando
    MEIO(B.s1, CHG[0] + 0.05, { d: 3.1, ty: 0.5, y: 1.4 }),                                                    // de gorro, cutuca
    MEIO(B.s2, CHG[0], { d: 3.6 }),                                                                    // série
    P(B.s3, add3(TIG, [0.04, 0.05, 0.03]), 0.98, 16, 56, { ty: 0.55 }),                                   // fermento esfarelando
    P(B.s3b, add3(TIG, [-0.03, 0.05, 0.02]), 0.92, -20, 50, { voo: 0.7, ty: 0.55 }),                      // água, farinha, esponja
    P(B.s4, add3(COMP, [-0.025, 0.07, 0.0]), 1.0, 8, 36, { ty: 0.55 }),                                       // água fervendo x dedo
    P(B.s5, add3(TIG, [-0.03, 0.05, 0.04]), 0.95, -26, 52, { ty: 0.56 }),                                 // gemas e leite
    P(B.s5b, add3(TIG, [0.0, 0.05, 0.02]), 0.88, 18, 60, { voo: 0.7, ty: 0.56 }),                         // farinha, açúcar, sal
    P(B.s6, add3(TIG, [0.0, 0.06, 0.03]), 0.95, -6, 46, { voo: 0.7, ty: 0.56 }),                          // raspas e baunilha
    P(B.s7, add3(TIG, [0.0, 0.06, 0.02]), 0.82, 22, 56, { voo: 0.7, ty: 0.56 }),                          // manteiga e sova
    P(B.s8, add3(TIG, [0.0, 0.06, 0.02]), 0.86, -14, 50, { voo: 0.7, ty: 0.56 }),                         // frutas, gotas, descansa
    P(B.s9, add3(FORMAS, [0, 0.07, 0]), 0.92, 6, 44, { ty: 0.55 }),                                        // fôrmas
    P(B.s10, add3(FA, [0.0, 0.1, 0]), 0.74, 2, 50, { voo: 0.6, ty: 0.56 }),                                 // corte em cruz
    P(B.s11, add3(RACK_DENTRO, [0, 0.15, 0.0]), 1.08, -3, 1, { ty: 0.5, empurra: 0.93 }),                 // forno
    P(B.s12, add3(SKW, [0, 0.07, 0]), 1.15, -5, 16, { ty: 0.55 }),                                        // palitos
    P(B.s12b, add3(LIV, [0, 0.215, 0]), 1.05, 4, 12, { ty: 0.5, empurra: 0.92 }),                             // de cabeça pra baixo
    MEIO(B.s13, CHG[0], { d: 2.55, ty: 0.5, y: 1.43 }),                                                          // fecho de gorro
    MEIO(B.s14, CHG[0] - 0.05, { d: 3.3, ty: 0.52, voo: 0.8, y: 1.48 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const poePonto = (obj, rot, p, alvo) => {
    obj.rotation.set(rot[0], rot[1], rot[2]); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true);
    const b = obj.localToWorld(V.set(...p)); obj.position.set(alvo[0] - b.x, alvo[1] - b.y, alvo[2] - b.z); obj.updateMatrixWorld(true);
  };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  const via = (t, ch) => {
    const val = (p) => (typeof p === 'function' ? p() : p);
    if (t <= ch[0][0]) return val(ch[0][1]);
    for (let i = 0; i < ch.length - 1; i++) { const [t0, p0] = ch[i], [t1, p1] = ch[i + 1]; if (t < t1) return mix3(val(p0), val(p1), S(t, t0, t1)); }
    return val(ch[ch.length - 1][1]);
  };
  const arco = (t, t0, t1, A, Bp, alt = 0.08) => { const k = S(t, t0, t1); const p = mix3(A, Bp, k); p[1] += alt * Math.sin(Math.PI * k); return p; };
  const ESPERA = (pos, s) => [pos[0] + s * 0.36, 1.46, pos[2] + 0.42];
  const todos = [panG.g, panA.g, panB.g, tabG, tig, tc.g, bola.g, espS, pratinho, ferm, xic, tFari, tAcuc, tSal, tGem, ...gemaVoa, ral, lar, colher, vBau, pratoMant, ...mantVoa,
    tFru, tCho, film, cha, tMorta, fareloM, aguaM, bolhasF, copo, trayF, bolaA.g, bolaB.g, faca, trayO, esp1, esp2, livE, livD, prato, X1, OK1, timer.g, cuboA, cuboB];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** tigelinha: sai do lugar, inclina sobre o alvo e volta (k pega, v vira) */
  const despeja = (obj, rest, ry, viraMax, alvo, kP, kV) => {
    if (kP <= 0.001) { obj.position.set(...rest); obj.rotation.set(0, ry, 0); obj.updateMatrixWorld(true); return; }
    const bl = obj.userData.bico;
    const bicoRest = [rest[0] + bl[0] * Math.cos(ry) + bl[2] * Math.sin(ry), rest[1] + bl[1], rest[2] - bl[0] * Math.sin(ry) + bl[2] * Math.cos(ry)];
    poePonto(obj, [0, ry, viraMax * kV], bl, mix3(mix3(bicoRest, add3(bicoRest, [0, 0.06, 0]), Math.min(1, kP * 2)), alvo, kP));
  };

  // ---------------------------------------------------------------- linha do tempo da tigela
  const CR = [T.fermento1, T.fresco + 0.45];                       // farelo caindo do bloco
  const AG = [T.agua1 - 0.08, T.morna + 0.5];                      // água morna (xícara)
  const FA1 = [T.farinha1 - 0.18, T.farinha1 + 0.42];              // farinha da esponja
  const MX1 = [T.farinha1 + 0.52, T.minutos1 + 0.02];              // mistura a esponja
  const CRESCE = [T.minutos1 - 0.1, B.s4 - 0.05];                  // a esponja cresce
  const GD = [0, 1, 2, 3].map((i) => T.quatro + 0.2 + 0.17 * i);  // gemas saindo
  const LE = [T.leite - 0.12, T.leite + 0.5];
  const FA2 = [T.farinha2 - 0.08, T.farinha2 + 0.55], AC2 = [T.acucar - 0.08, T.acucar + 0.45], SA2 = [T.sal - 0.3, T.sal + 0.15];
  const RA = [T.raspas + 0.3, T.laranja + 0.6], BA = [T.baunilha - 0.1, T.baunilha + 0.25];
  const MX2 = [T.setenta + 0.05, T.manteiga1 - 0.2];
  const MD = [T.manteiga1 + 0.02, T.aos - 0.05, T.poucos + 0.06];  // cubos de manteiga caindo
  const SV = [T.sova - 0.2, T.minutos2 + 0.12];                    // sova
  const FIO = [T.minutos2 + 0.1, B.s8 + 0.45];                     // fio de massa esticando
  const FR = [T.fruta + 0.05, T.cristalizada + 0.75], CHc = [T.gota + 0.0, T.chocolate + 0.45];
  const FI = [T.descansa - 0.3, T.descansa + 0.3];                 // filme
  const DESC = [T.horas - 0.4, B.s9 - 0.1];                        // a bola cresce
  function estadoTigela(t) {
    const dis = S(t, AG[0] + 0.3, MX1[1]);
    const nivelAgua = 0.24 * S(t, AG[0] + 0.12, AG[1]);
    const misturaE = S(t, MX1[0], MX1[1]);
    const cresce = S(t, CRESCE[0], CRESCE[1]);
    const leite = S(t, LE[0] + 0.1, LE[1] + 0.1);
    const mx2 = S(t, MX2[0], MX2[1]);
    const o = {
      farelo: S(t, CR[0] + 0.15, CR[1] + 0.25), dissolve: dis,
      nivel: (nivelAgua + 0.06 * misturaE + 0.22 * cresce + 0.08 * leite) * (1 - mx2), t,
      cor: '#' + new THREE.Color('#e4ddc8').lerp(new THREE.Color('#dccdaa'), dis).lerp(new THREE.Color(COR.esponja), misturaE).lerp(new THREE.Color('#f2d58a'), leite).getHexString(),
      giro: 7 * clamp(t - MX1[0], 0, MX1[1] - MX1[0]) + 4 * clamp(t - LE[0], 0, 1),
      domo: 0.002 + 0.014 * cresce * (1 - 0.6 * leite), furos: cresce * (1 - 0.7 * leite), bolhas: S(t, CRESCE[0], CRESCE[0] + 0.4) * (1 - 0.6 * S(t, GD[0], LE[1])),
      rug: lerp(0.08, 0.3, misturaE),
      gemas: GD.map((g) => S(t, g + 0.2, g + 0.26) * (1 - mx2)),
      montes: {
        f: (S(t, FA1[0] + 0.08, FA1[1] + 0.05) * (1 - S(t, MX1[0], MX1[0] + 0.35)) + S(t, FA2[0] + 0.08, FA2[1] + 0.05)) * (1 - mx2),
        a: S(t, AC2[0] + 0.08, AC2[1] + 0.05) * (1 - mx2), s: S(t, SA2[0] + 0.12, SA2[1] + 0.1) * (1 - mx2),
      },
      raspas: S(t, RA[0] + 0.1, RA[1]) * (1 - mx2), baunilha: S(t, BA[0] + 0.15, BA[1] + 0.2) * (1 - mx2),
    };
    // a massa (bola) aparece quando a espátula junta tudo
    const lisa = S(t, SV[0] + 0.1, SV[1] - 0.2);
    const ciclo = t > SV[0] && t < SV[1] ? Math.max(0, Math.sin((t - SV[0]) * Math.PI * 2 / 0.46)) : 0;
    const rB = lerp(0.032, 0.058, mx2) * (1 + 0.19 * S(t, DESC[0], DESC[1]));
    const fio = t > FIO[0] && t < FIO[1] + 0.3;
    const b = { r: rB, lisa, achata: 0.22 * ciclo * (1 - lisa * 0.3), giro: 2.6 * clamp(t - SV[0], 0, SV[1] - SV[0]), kF: S(t, FR[0] + 0.25, FR[1] + 0.2), kC: S(t, CHc[0] + 0.25, CHc[1] + 0.2), vis: mx2 > 0.01, fio };
    o.manteiga = MD.map((m) => S(t, m + 0.2, m + 0.26) * (1 - S(t, SV[0], SV[0] + 0.45)));
    o.yMant = 0.011 + 1.55 * rB * 0.8 - 0.004;
    return { o, b };
  }

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    chef.polo = null;
    vapor.set([0, 0, 0], 0, t); sopro.set([0, 0, 0], 0, t); fervura.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    for (const qd of [quedaFer, quedaRaspa, quedaFru, quedaCho]) qd.esconder();
    for (const p of [poFarinha, poAcucar, poSal]) p.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    for (const f of [fioAgua, fioLeite, fioBau, fioQuente]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.003);
    fioM.m.visible = false;
    forno.porta_(0); forno.gradeFora(0); forno.calor(0, t); forno.visor(''); forno.gira(0, 0); forno.mVidro.opacity = 0.32;
    gor.visible = false;
    dedoInd.forEach((d) => { d.visible = false; });
    chef.expressao('feliz'); chef.cab.sorriso.scale.set(1, 1, 1);
    panA.g.position.set(0, 0, 0); panA.g.rotation.set(0, 0, 0); panB.g.rotation.set(0, 0, 0);
    gemaVoa.forEach((m) => { m.visible = false; });
    mantVoa.forEach((m) => { m.visible = false; });
    const brilhoPisca = t >= B.s14 ? 1 : 0.55;
    piscas.forEach((p) => p.set(t, brilhoPisca, t >= B.s14 ? S(t, B.s14, B.s14 + 0.5) : 0));
    let cm = null;
    const depois = [];
    // tigela grande: do fermento até a bola descansando (estado contínuo)
    const naTigela = (t >= B.s3 && t < B.s4) || (t >= B.s5 && t < B.s9);
    if (naTigela) {
      tig.visible = tc.g.visible = true;
      const { o, b } = estadoTigela(t);
      tc.aplicar(o);
      bola.g.visible = b.vis; bola.g.position.set(TIG[0], TIG[1] + 0.011, TIG[2]);
      bola.set(b);
      espS.visible = true;
      if (t < MX2[1]) poePonto(espS, [-1.1, 0.35, 0], [0, 0.02, 0], add3(TIG, [0.055, (b.vis ? 0.03 : tc.nivel) + 0.006, 0.05]));
      else poePonto(espS, [-Math.PI / 2, 0.4, 0], [0, 0.16, 0], add3(P_ESPC, [0, 0.008, 0]));
    }
    sombra(t < B.s3 ? [0.55, 0.95, 0.7] : t < B.s4 ? [-0.42, 0.95, 0.86] : t < B.s5 ? [0.45, 0.95, 0.88] : t < B.s9 ? [-0.42, 0.95, 0.86] : t < B.s11 ? [-1.2, 0.95, 0.82]
      : t < B.s12 ? [1.25, 1.0, -0.6] : t < B.s12b ? [-0.42, 0.95, 0.86] : t < B.s13 ? [0.45, 1.05, 0.84] : [0.5, 0.95, 0.6]);
    const LC = t < B.s1 ? [add3(PAN_G, [0.12, 0.42, 0.42]), 0.55] : naTigela ? [add3(TIG, [0.15, 0.42, 0.32]), 0.35] : t >= B.s9 && t < B.s11 ? [add3(FORMAS, [0.1, 0.4, 0.3]), 0.35]
      : t >= B.s12 && t < B.s13 ? [add3(t < B.s12b ? SKW : LIV, [0.15, 0.45, 0.4]), 0.45] : t >= B.s13 ? [[CHG[0] + 0.3, 1.75, 1.4], 0.9] : null;
    luzComida.intensity = LC ? LC[1] : 0; if (LC) luzComida.position.set(...LC[0]);

    if (t < B.s1) {
      // ============ GANCHO (close): o panetone alto e dourado afunda no meio e murcha; sopro de ar pelo corte
      tabG.visible = true;
      panG.g.visible = true; panG.g.position.set(PAN_G[0], PAN_G[1] + 0.016, PAN_G[2]); panG.g.rotation.set(0, 0.5, 0);
      const m = 0.1 + 0.55 * S(t, 0.12, 1.3) + 0.35 * S(t, T.murchou - 0.15, T.mesa + 0.2);
      panG.set({ nivel: 1.6, assa: 1, corteA: 1, corteB: 1, abre: 1, murcha: m + 0.03 * Math.sin(t * 9) * (1 - S(t, T.mesa, T.mesa + 0.5)) });
      const topo = add3(PAN_G, [0, 0.016 + 1.25 * panG.topoY(), 0]);
      void topo;
    } else if (t < B.s2) {
      // ============ GANCHO (plano médio, de gorro): cutuca o murcho, ele afunda mais; encara a câmera
      posa(chef, CHG, 0);
      gor.visible = true;
      tabG.visible = true;
      panG.g.visible = true; panG.g.position.set(PAN_G[0], PAN_G[1] + 0.016, PAN_G[2]); panG.g.rotation.set(0, 0.5, 0);
      const cut = T.desgraca + 0.12;
      const m = 1 + 0.28 * S(t, cut, cut + 0.4);
      panG.set({ nivel: 1.6, assa: 1, corteA: 1, corteB: 1, abre: 1, murcha: m });
      const topo = add3(PAN_G, [0.01, 0.016 + 1.25 * panG.topoY(), 0.0]);
      const vai = S(t, B.s1 + 0.05, cut) * (1 - S(t, cut + 0.35, cut + 0.75));
      const desce = S(t, cut - 0.15, cut) * (1 - S(t, cut + 0.3, cut + 0.5));
      const REP = local(chef.corpo, [0.3, 0.55, 0.1]);
      const alvo = add3(topo, [0.0, 0.09 - 0.05 * desce, 0.05]);
      cm = { pos: CHG, rot: 0, mb: { mundo: mix3(REP, alvo, vai) }, olhar: t < T.meu - 0.1 ? topo : c.pos };
      if (vai > 0.05) depois.push(() => apontaDedo(1, topo, vai));
      chef.expressao(t < cut + 0.1 ? 'susto' : 'meh');
      if (t > T.meu - 0.1) cm.cabeca = [0, 0.1 * Math.sin((t - T.meu) * 14) * (1 - S(t, T.meu + 0.2, T.meu + 0.6)), 0];
    } else if (t < B.s3) {
      // ============ SÉRIE (sem gesto): fala natural, mão direita acompanha de leve; piscadinha só no olho em "panetone"
      posa(chef, CHG, 0);
      tabG.visible = true;
      panG.g.visible = true; panG.g.position.set(PAN_G[0], PAN_G[1] + 0.016, PAN_G[2]); panG.g.rotation.set(0, 0.5, 0);
      panG.set({ nivel: 1.6, assa: 1, corteA: 1, corteB: 1, abre: 1, murcha: 1.28 });
      const fase = t - T.trend;
      const fala = S(t, T.trend - 0.2, T.trend + 0.35) * (1 - S(t, B.s3 - 0.45, B.s3 - 0.05));
      const repB = [0.27, 0.5, 0.12], falaB = [0.21 + 0.02 * Math.sin(fase * 2.3), 0.74 + 0.025 * Math.sin(fase * 3.1 + 0.4) + 0.012 * Math.sin(fase * 7.3), 0.3 + 0.015 * Math.sin(fase * 1.7)];
      const repA = [-0.27, 0.5 + 0.008 * Math.sin(fase * 1.9) * fala, 0.12 + 0.02 * fala];
      const tw = T.pan2;
      const pisca = t > tw + 0.02 && t < tw + 0.32;
      const inclina = S(t, tw - 0.06, tw + 0.1) * (1 - S(t, tw + 0.36, tw + 0.56));
      cm = { pos: CHG, rot: 0, ma: { local: repA }, mb: { local: mix3(repB, falaB, fala) }, olhar: c.pos,
        tronco: 0.018 * Math.sin(fase * 1.4) * fala, cabZ: 0.03 * Math.sin(fase * 1.1 + 0.6) * fala - 0.175 * inclina,
        cabeca: [0.03 * Math.sin(fase * 2.6) * fala, 0.04 * Math.sin(fase * 0.9) * fala, 0] };
      chef.expressao(pisca ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.set(1.05, 1.05 + 0.08 * Math.max(0, Math.sin(fase * 5.2)) * fala, 1);
    } else if (t < B.s4) {
      // ============ ESPONJA: o fermento fresco esfarela na tigela; água morna; farinha; mistura; cresce borbulhando
      // bloco de fermento (mão direita): sai do pratinho, vai sobre a tigela e esfarela (encolhe enquanto cai)
      pratinho.visible = true; pratinho.position.set(...P_FERM);
      const F0 = add3(P_FERM, [0, 0.012, 0]), F1 = add3(TIG, [0.01, 0.16, 0.0]);
      const pegaF = S(t, T.quinze - 0.45, T.quinze - 0.05), levaF = S(t, T.quinze - 0.05, CR[0] - 0.05);
      const esf = S(t, CR[0], CR[1]);
      ferm.visible = esf < 0.98;
      const pF = levaF > 0 ? arco(t, T.quinze - 0.05, CR[0] - 0.05, F0, F1, 0.05) : F0;
      pF[0] += 0.004 * Math.sin(t * 30) * (esf > 0 && esf < 1 ? 1 : 0);
      ferm.position.set(...pF); ferm.rotation.set(0, 0.3, 0.15 * levaF); ferm.scale.setScalar(Math.max(0.05, 1 - 0.9 * esf));
      quedaFer.set(t, CR[0], CR[1], () => add3(ferm.position.toArray(), [0, 0.002, 0]), add3(TIG, [0, 0.015, 0]), 0.0055);
      const FER_H = () => local(ferm, ferm.userData.pega);
      // xícara de água (mão direita)
      xic.visible = true;
      const pegaX = S(t, AG[0] - 0.55, AG[0] - 0.1) * (1 - S(t, AG[1] + 0.05, AG[1] + 0.45));
      const viraX = S(t, AG[0] - 0.12, AG[0] + 0.12) * (1 - S(t, AG[1] - 0.15, AG[1] + 0.1));
      xic.userData.conteudo(1 - S(t, AG[0], AG[1]), '#d9efff');
      xic.position.set(...P_XIC); xic.rotation.set(0, 0, 0);
      const BICO_X = add3(TIG, [0.05, 0.15, 0.0]);
      despeja(xic, P_XIC, -0.4, 1.75, BICO_X, pegaX, viraX);
      fioAgua.set(t, AG[0] + 0.05, AG[1] - 0.12, () => local(xic, xic.userData.bico), add3(TIG, [0.02, tc.nivel ?? 0.02, 0]), 0.0045);
      // farinha (mão esquerda)
      tFari.visible = true; tFari.userData.conteudo(1 - S(t, FA1[0], FA1[1]) * 0.45, COR.farinha);
      tFari.position.set(...P_FARI); tFari.rotation.set(0, 0, 0);
      const pegaFa = S(t, FA1[0] - 0.45, FA1[0] - 0.05) * (1 - S(t, FA1[1] + 0.05, FA1[1] + 0.45));
      const viraFa = S(t, FA1[0] - 0.1, FA1[0] + 0.1) * (1 - S(t, FA1[1] - 0.1, FA1[1] + 0.1));
      despeja(tFari, P_FARI, 2.4, 1.45, add3(TIG, [-0.05, 0.16, -0.01]), pegaFa, viraFa);
      poFarinha.set(t, FA1[0], FA1[1], () => local(tFari, tFari.userData.bico), add3(TIG, [0, tc.nivel ?? 0.03, 0]), 0.8);
      // espátula (mão direita) mistura
      const REST_E = espS.position.toArray(), ROT_E = espS.rotation.toArray().slice(0, 3), H_REST = local(espS, [0, 0.16, 0]);
      const mexe = S(t, MX1[0], MX1[0] + 0.15) * (1 - S(t, MX1[1] - 0.2, MX1[1]));
      if (mexe > 0.001) { const a = (t - MX1[0]) * 12; poePonto(espS, [lerp(ROT_E[0], -0.35, mexe), lerp(ROT_E[1], 0, mexe), 0.2 * Math.sin(a) * mexe], [0, 0, 0], mix3(REST_E, add3(TIG, [0.045 * Math.cos(a), tc.nivel - 0.006, 0.038 * Math.sin(a)]), mexe)); }
      const ESP_H = () => local(espS, [0, 0.16, 0]);
      const XIC_H = () => local(xic, xic.userData.pega);
      const FAR_H = () => local(tFari, tFari.userData.pega);
      const mb = { mundo: via(t, [[B.s3, ESPERA(CH_MIX, 1)], [T.quinze - 0.45, () => FER_H()], [CR[1], () => add3(ferm.position.toArray(), [0.026, 0.012, 0])], [CR[1] + 0.3, ESPERA(CH_MIX, 1)],
        [AG[0] - 0.55, XIC_H], [AG[1] + 0.45, XIC_H], [MX1[0] - 0.12, H_REST], [MX1[1] + 0.05, ESP_H], [MX1[1] + 0.4, ESPERA(CH_MIX, 1)]]) };
      const ma = { mundo: via(t, [[B.s3, ESPERA(CH_MIX, -1)], [FA1[0] - 0.45, FAR_H], [FA1[1] + 0.45, FAR_H], [FA1[1] + 0.8, ESPERA(CH_MIX, -1)]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > T.quinze - 0.45 && t < CR[1]) { const m = chef.mao(1); ferm.position.set(m.x - 0.026, m.y - 0.012, m.z); }
        if (t > AG[0] - 0.55 && t < AG[1] + 0.45) prende(xic, 1, xic.userData.pega);
        if (t > FA1[0] - 0.45 && t < FA1[1] + 0.45) prende(tFari, 0, tFari.userData.pega);
        if (mexe > 0.001 || (t > MX1[0] - 0.12 && t < MX1[1] + 0.05)) prende(espS, 1, [0, 0.16, 0]);
      });
    } else if (t < B.s5) {
      // ============ ÁGUA QUENTE MATA O FERMENTO (chaleira fervendo, X) x DÁ PRA PÔR O DEDO (água morna, ok)
      const TM = add3(COMP, [0.07, 0, 0.0]), CP = add3(COMP, [-0.12, 0, 0.03]);
      tMorta.visible = true; tMorta.position.set(...TM);
      const derr = [B.s4 + 0.25, T.fermento2 + 0.2];
      const cozinha_ = S(t, derr[0] + 0.2, T.fermento2 + 0.6);
      aguaM.visible = t > derr[0] + 0.1; aguaM.position.set(TM[0], TM[1] + 0.006 + 0.012 * S(t, derr[0], derr[1]), TM[2]); aguaM.scale.set(1, Math.max(0.05, S(t, derr[0], derr[1])), 1);
      fareloM.visible = true;
      const cF = new THREE.Color('#d9cbab').lerp(new THREE.Color('#8a7a5c'), cozinha_);
      for (let i = 0; i < 14; i++) { const a = i * 2.39996, r = 0.032 * Math.sqrt((i + 0.5) / 14), s = 0.0055 * (0.8 + 0.4 * Math.abs(ruido(i, 3))) * (1 - 0.3 * cozinha_); V.set(TM[0] + Math.cos(a) * r, TM[1] + 0.009 + 0.012 * S(t, derr[0], derr[1]) * (1 - cozinha_), TM[2] + Math.sin(a) * r); fareloM.setMatrixAt(i, new THREE.Matrix4().compose(V, new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, 0)), new THREE.Vector3(s, s * 0.7, s))); fareloM.setColorAt(i, cF); }
      fareloM.instanceMatrix.needsUpdate = true; fareloM.instanceColor.needsUpdate = true;
      // chaleira (mão direita): entra, inclina, despeja fervendo, sai
      cha.visible = true;
      const ent = S(t, B.s4 - 0.1, derr[0]) * (1 - S(t, derr[1] + 0.2, derr[1] + 0.6));
      const vira = S(t, derr[0] - 0.1, derr[0] + 0.15) * (1 - S(t, derr[1] - 0.1, derr[1] + 0.15));
      const BICO_C = add3(TM, [0.0, 0.13, 0.0]);
      poePonto(cha, [0, 0.1, 0.75 * vira], cha.userData.bico, mix3(add3(BICO_C, [0.4, 0.22, 0.1]), BICO_C, ent));
      fioQuente.set(t, derr[0] + 0.05, derr[1] - 0.1, () => local(cha, cha.userData.bico), add3(TM, [0, 0.012, 0]), 0.004);
      fervura.set(add3(TM, [0, 0.03, 0]), 0.85 * S(t, derr[0], derr[0] + 0.3) * (1 - S(t, T.tem - 0.2, T.tem + 0.4)), t, { alt: 0.3, abertura: 0.05, vel: 0.6, tam: 0.03 });
      vapor.set(local(cha, cha.userData.bico), 0.7 * ent, t, { alt: 0.18, abertura: 0.02, vel: 0.8, tam: 0.018 });
      const kb = S(t, derr[0] + 0.1, derr[0] + 0.4) * (1 - S(t, T.tem, T.tem + 0.5));
      for (let i = 0; i < 16; i++) { const f = (t * 2.2 + i / 16) % 1, a = i * 2.4, r = 0.04 * Math.sqrt((i + 0.5) / 16); const s = 0.004 * kb * Math.sin(Math.PI * f); V.set(TM[0] + Math.cos(a) * r, TM[1] + 0.022 + 0.004 * f, TM[2] + Math.sin(a) * r); bolhasF.setMatrixAt(i, new THREE.Matrix4().compose(V, new THREE.Quaternion(), new THREE.Vector3(s + 1e-5, s + 1e-5, s + 1e-5))); }
      bolhasF.instanceMatrix.needsUpdate = true; bolhasF.visible = kb > 0.01;
      if (t > T.mata - 0.15) marca(X1, add3(TM, [0, 0.12, 0.02]), S(t, T.mata, T.mata + 0.3) * (1 - S(t, B.s5 - 0.5, B.s5 - 0.2)), 0.85);
      // copo de água morna: o dedo (mão esquerda) entra na água
      copo.visible = true; copo.position.set(...CP);
      const dk = S(t, T.tem - 0.1, T.por - 0.05) * (1 - S(t, B.s5 - 0.6, B.s5 - 0.15));
      const molha = S(t, T.por - 0.05, T.dedo + 0.1) * (1 - S(t, T.dedo + 0.45, T.dedo + 0.7));
      copo.userData.onda(molha, t);
      const ALTO = add3(CP, [-0.03, 0.2, 0.06]), DENTRO = add3(CP, [-0.022, 0.13 - 0.045 * molha, 0.02]);
      const ma = { mundo: mix3(ESPERA(CH_C, -1), mix3(ALTO, DENTRO, S(t, T.por - 0.1, T.dedo)), dk) };
      const mb = { mundo: local(cha, cha.userData.pega) };
      cm = { pos: CH_C, rot: 0, ma, mb: ent > 0.001 ? mb : { mundo: ESPERA(CH_C, 1) }, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => { if (ent > 0.001) prende(cha, 1, cha.userData.pega); });
      if (dk > 0.05) depois.push(() => { apontaDedo(0, add3(CP, [0.004, 0.02, 0]), dk); dedoInd[0].scale.setScalar(1.7 * dk); });
      if (t > T.dedo) marca(OK1, add3(CP, [0.0, 0.17, 0.04]), S(t, T.dedo + 0.15, T.dedo + 0.45), 0.95);
    } else if (t < B.s6) {
      // ============ GEMAS (tigelinha verde-água, inclinada) e LEITE (xícara); depois FARINHA, AÇÚCAR e SAL
      // gemas (mão esquerda)
      tGem.visible = true; tGem.position.set(...P_GEM); tGem.rotation.set(0, 0, 0);
      const pegaG = S(t, GD[0] - 0.55, GD[0] - 0.15) * (1 - S(t, GD[3] + 0.4, GD[3] + 0.8));
      const viraG = S(t, GD[0] - 0.2, GD[0]) * (1 - S(t, GD[3] + 0.3, GD[3] + 0.5));
      despeja(tGem, P_GEM, 2.7, 1.25, add3(TIG, [-0.06, 0.12, 0.0]), pegaG, viraG);
      tGem.userData.gemas.forEach((g, i) => { g.visible = t < GD[i]; });
      gemaVoa.forEach((m, i) => {
        const u = (t - GD[i]) / 0.24;
        m.visible = u > 0 && u < 1;
        if (m.visible) { const a = local(tGem, tGem.userData.bico), b = add3(TIG, [[0.03, -0.028, -0.012, 0.02][i], tc.nivel + 0.004, [0.012, -0.02, 0.034, -0.035][i]]); m.position.set(lerp(a[0], b[0], u), a[1] + (b[1] - a[1]) * u * u, lerp(a[2], b[2], u)); }
      });
      // leite (mão direita)
      xic.visible = true; xic.position.set(...P_XIC); xic.rotation.set(0, 0, 0);
      xic.userData.conteudo(t < B.s5b ? 1 - S(t, LE[0], LE[1]) : 0, COR.leite);
      const pegaL = S(t, LE[0] - 0.5, LE[0] - 0.1) * (1 - S(t, LE[1] + 0.05, LE[1] + 0.45));
      const viraL = S(t, LE[0] - 0.12, LE[0] + 0.1) * (1 - S(t, LE[1] - 0.15, LE[1] + 0.1));
      despeja(xic, P_XIC, -0.7, 1.75, add3(TIG, [0.055, 0.15, 0.02]), pegaL, viraL);
      fioLeite.set(t, LE[0] + 0.05, LE[1] - 0.1, () => local(xic, xic.userData.bico), add3(TIG, [0.03, tc.nivel, 0.01]), 0.0045);
      // farinha (mão esquerda), açúcar e sal (mão direita), cada tigelinha num ângulo
      tFari.visible = true; tFari.position.set(...P_FARI); tFari.rotation.set(0, 0, 0); tFari.userData.conteudo(0.55 * (1 - S(t, FA2[0], FA2[1])), COR.farinha);
      const pegaFa = S(t, FA2[0] - 0.45, FA2[0] - 0.05) * (1 - S(t, FA2[1] + 0.05, FA2[1] + 0.45));
      const viraFa = S(t, FA2[0] - 0.1, FA2[0] + 0.1) * (1 - S(t, FA2[1] - 0.1, FA2[1] + 0.1));
      despeja(tFari, P_FARI, 2.2, 1.5, add3(TIG, [-0.05, 0.16, -0.01]), pegaFa, viraFa);
      poFarinha.set(t, FA2[0], FA2[1], () => local(tFari, tFari.userData.bico), add3(TIG, [0, tc.nivel, 0]), 0.85);
      tAcuc.visible = true; tAcuc.position.set(...P_ACUC); tAcuc.rotation.set(0, 0, 0); tAcuc.userData.conteudo(1 - S(t, AC2[0], AC2[1]), '#ffffff');
      const pegaA = S(t, AC2[0] - 0.45, AC2[0] - 0.05) * (1 - S(t, AC2[1] + 0.05, AC2[1] + 0.4));
      const viraA = S(t, AC2[0] - 0.1, AC2[0] + 0.1) * (1 - S(t, AC2[1] - 0.1, AC2[1] + 0.1));
      despeja(tAcuc, P_ACUC, 0.7, 1.5, add3(TIG, [0.05, 0.15, 0.03]), pegaA, viraA);
      poAcucar.set(t, AC2[0], AC2[1], () => local(tAcuc, tAcuc.userData.bico), add3(TIG, [0.045, tc.nivel, 0.03]), 0.6);
      tSal.visible = true; tSal.position.set(...P_SAL); tSal.rotation.set(0, 0, 0); tSal.userData.conteudo(1 - S(t, SA2[0], SA2[1]), '#ffffff');
      const pegaS = S(t, SA2[0] - 0.4, SA2[0] - 0.05) * (1 - S(t, SA2[1] + 0.05, SA2[1] + 0.35));
      const viraS = S(t, SA2[0] - 0.1, SA2[0] + 0.1) * (1 - S(t, SA2[1] - 0.05, SA2[1] + 0.1));
      despeja(tSal, P_SAL, -0.3, 1.6, add3(TIG, [-0.03, 0.13, 0.04]), pegaS, viraS);
      poSal.set(t, SA2[0], SA2[1], () => local(tSal, tSal.userData.bico), add3(TIG, [-0.045, tc.nivel, 0.035]), 0.5);
      const H = (o) => () => local(o, o.userData.pega);
      const ma = { mundo: via(t, [[B.s5, ESPERA(CH_MIX, -1)], [GD[0] - 0.55, H(tGem)], [GD[3] + 0.8, H(tGem)], [GD[3] + 1.1, ESPERA(CH_MIX, -1)],
        [FA2[0] - 0.45, H(tFari)], [FA2[1] + 0.45, H(tFari)], [FA2[1] + 0.8, ESPERA(CH_MIX, -1)]]) };
      const mb = { mundo: via(t, [[B.s5, ESPERA(CH_MIX, 1)], [LE[0] - 0.5, H(xic)], [LE[1] + 0.45, H(xic)], [LE[1] + 0.75, ESPERA(CH_MIX, 1)],
        [AC2[0] - 0.45, H(tAcuc)], [AC2[1] + 0.4, H(tAcuc)], [SA2[0] - 0.4, H(tSal)], [SA2[1] + 0.35, H(tSal)], [SA2[1] + 0.6, ESPERA(CH_MIX, 1)]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > GD[0] - 0.55 && t < GD[3] + 0.8) prende(tGem, 0, tGem.userData.pega);
        if (t > FA2[0] - 0.45 && t < FA2[1] + 0.45) prende(tFari, 0, tFari.userData.pega);
        if (t > LE[0] - 0.5 && t < LE[1] + 0.45) prende(xic, 1, xic.userData.pega);
        if (t > AC2[0] - 0.45 && t < AC2[1] + 0.4) prende(tAcuc, 1, tAcuc.userData.pega);
        if (t > SA2[0] - 0.4 && t < SA2[1] + 0.35) prende(tSal, 1, tSal.userData.pega);
      });
    } else if (t < B.s7) {
      // ============ RASPAS DE LARANJA (ralador na mão esquerda, laranja na direita) e a COLHER DE BAUNILHA
      const H_RAL = add3(TIG, [-0.02, 0.15, 0.0]);
      const pegaR = S(t, B.s6 + 0.05, RA[0] - 0.05) * (1 - S(t, RA[1] + 0.05, RA[1] + 0.45));
      ral.visible = true;
      const RAL0 = add3(P_RAL, [0, 0.002, 0]);
      poePonto(ral, [0, 0.35, -0.45 * pegaR], [0, 0, 0], mix3(RAL0, H_RAL, pegaR));
      lar.visible = true;
      const pegaL = S(t, B.s6 + 0.1, RA[0]) * (1 - S(t, RA[1], RA[1] + 0.4));
      const ralaK = clamp((t - RA[0]) / (RA[1] - RA[0]));
      const ida = 0.5 - 0.5 * Math.cos(ralaK * Math.PI * 2 * 3);
      const sobre = local(ral, [-0.03 + 0.08 * ida, 0.036, 0]);
      const LAR0 = add3(P_LAR, [0, 0.032, 0]);
      const pl = pegaL < 1 ? mix3(LAR0, add3(local(ral, [0.0, 0.036, 0]), [0, 0.01, 0]), pegaL) : sobre;
      if (t > RA[1]) lar.position.set(...mix3(sobre, LAR0, S(t, RA[1], RA[1] + 0.4))); else lar.position.set(...pl);
      lar.rotation.set(0.4 * ralaK, ralaK * 4, 0);
      quedaRaspa.set(t, RA[0] + 0.05, RA[1], () => local(ral, [0.0, -0.004, 0]), add3(TIG, [0.01, tc.nivel, 0.0]), 0.0045);
      // colher de baunilha (mão direita)
      colher.visible = true; vBau.visible = true;
      const COL0 = add3(P_COL, [0, 0.008, 0]);
      const pegaC = S(t, BA[0] - 0.7, BA[0] - 0.25) * (1 - S(t, BA[1] + 0.25, BA[1] + 0.6));
      const viraC = S(t, BA[0] - 0.15, BA[0] + 0.1) * (1 - S(t, BA[1] + 0.1, BA[1] + 0.3));
      caldoCol.visible = t < BA[0] + 0.2;
      caldoCol.scale.set(1.3 * (1 - 0.6 * S(t, BA[0], BA[0] + 0.2)), 1, 1);
      poePonto(colher, [-1.9 * viraC, 0.8, 0], [0, 0, 0], mix3(COL0, add3(TIG, [0.03, 0.12, 0.03]), pegaC));
      fioBau.set(t, BA[0], BA[1] - 0.05, () => local(colher, [0, 0.008, -0.02]), add3(TIG, [0.0, tc.nivel, 0.005]), 0.0028);
      const COL_H = () => local(colher, [0.125, 0.018, 0]);
      const RAL_H = () => local(ral, ral.userData.pega);
      const ma = { mundo: via(t, [[B.s6, ESPERA(CH_MIX, -1)], [B.s6 + 0.05, RAL_H], [RA[1] + 0.45, RAL_H], [RA[1] + 0.8, ESPERA(CH_MIX, -1)]]) };
      const mb = { mundo: via(t, [[B.s6, ESPERA(CH_MIX, 1)], [B.s6 + 0.1, () => add3(lar.position.toArray(), [0.03, 0.02, 0.0])], [RA[1] + 0.4, () => add3(lar.position.toArray(), [0.03, 0.02, 0])], [BA[0] - 0.7, COL_H], [BA[1] + 0.6, COL_H], [BA[1] + 0.9, ESPERA(CH_MIX, 1)]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > B.s6 + 0.05 && t < RA[1] + 0.45) prende(ral, 0, ral.userData.pega);
        if (t > B.s6 + 0.1 && t < RA[1] + 0.4) { const m = chef.mao(1); lar.position.set(m.x - 0.03, m.y - 0.02, m.z); }
        if (t > BA[0] - 0.7 && t < BA[1] + 0.6) prende(colher, 1, [0.125, 0.018, 0]);
      });
    } else if (t < B.s8) {
      // ============ A ESPÁTULA JUNTA A MASSA; MANTEIGA EM TRÊS PARTES (prato inclinado); SOVA (lisa e elástica)
      poePonto(espS, [-1.1, 0.35, 0], [0, 0.02, 0], add3(TIG, [0.055, 0.036, 0.05]));
      const REST_E = espS.position.toArray(), ROT_E = espS.rotation.toArray().slice(0, 3), H_REST = local(espS, [0, 0.16, 0]);
      const mexe = S(t, MX2[0], MX2[0] + 0.15) * (1 - S(t, MX2[1] - 0.2, MX2[1]));
      const guarda = S(t, MX2[1], MX2[1] + 0.35);
      if (mexe > 0.001) { const a = (t - MX2[0]) * 11; poePonto(espS, [lerp(ROT_E[0], -0.35, mexe), lerp(ROT_E[1], 0, mexe), 0.25 * Math.sin(a) * mexe], [0, 0, 0], mix3(REST_E, add3(TIG, [0.05 * Math.cos(a), 0.03, 0.04 * Math.sin(a)]), mexe)); }
      else if (guarda > 0) poePonto(espS, [lerp(ROT_E[0], -Math.PI / 2, guarda), lerp(ROT_E[1], 0.4, guarda), 0], [0, 0.16, 0], mix3(H_REST, add3(P_ESPC, [0, 0.008, 0]), guarda));
      if (guarda >= 1) poePonto(espS, [-Math.PI / 2, 0.4, 0], [0, 0.16, 0], add3(P_ESPC, [0, 0.008, 0]));
      if (guarda > 0 && guarda < 1) { espS.position.y += 0.06 * Math.sin(Math.PI * guarda); }
      const ESP_H = () => local(espS, [0, 0.16, 0]);
      // prato de manteiga (mão esquerda): inclina na borda da tigela, um cubo de cada vez escorrega
      pratoMant.visible = true;
      const pegaP = S(t, MD[0] - 0.55, MD[0] - 0.2) * (1 - S(t, MD[2] + 0.1, MD[2] + 0.4));
      const viraP = S(t, MD[0] - 0.25, MD[0] - 0.05) * (1 - S(t, MD[2] + 0.04, MD[2] + 0.2));
      const PM_ALVO = add3(TIG, [-0.13, 0.13, 0.0]);
      pratoMant.position.set(...mix3(P_MANT, PM_ALVO, pegaP)); pratoMant.position.y += 0.05 * Math.sin(Math.PI * pegaP);
      pratoMant.rotation.set(0, 0, -0.55 * viraP);
      mantP.forEach((m, i) => { m.visible = t < MD[i]; });
      const { b } = estadoTigela(t);
      mantVoa.forEach((m, i) => {
        const u = (t - MD[i]) / 0.24;
        m.visible = u > 0 && u < 1;
        if (m.visible) { const a = local(pratoMant, [0.04, 0.02, 0]), d = add3(TIG, [[0.02, -0.025, 0][i], 0.011 + 1.55 * b.r * 0.8, [0.015, 0.012, -0.028][i]]); m.position.set(lerp(a[0], d[0], u), a[1] + (d[1] - a[1]) * u * u, lerp(a[2], d[2], u)); m.rotation.set(u * 2, i, 0); }
      });
      // sova: as duas mãos apertam e dobram a massa, alternando; no fim a direita estica um fio
      const topoB = add3(TIG, [0, 0.011 + b.r * 1.55 * 0.8, 0]);
      const sovando = S(t, SV[0] - 0.25, SV[0]) * (1 - S(t, SV[1] - 0.1, SV[1] + 0.15));
      const fase = (t - SV[0]) / 0.46;
      const apA = Math.max(0, Math.sin(fase * Math.PI * 2)), apB = Math.max(0, Math.sin(fase * Math.PI * 2 + Math.PI));
      const maoA = add3(topoB, [-0.035, 0.03 - 0.02 * apA, 0.01]), maoB = add3(topoB, [0.035, 0.03 - 0.02 * apB, -0.005]);
      const estica = S(t, FIO[0], FIO[0] + 0.5);
      const PUXA = add3(topoB, [0.03 + 0.085 * estica, 0.015 + 0.06 * estica, 0.02]);
      const PM_H = () => local(pratoMant, [-0.06, 0.012, 0]);
      void sovando;
      const ma = { mundo: via(t, [[B.s7, ESPERA(CH_MIX, -1)], [MD[0] - 0.55, PM_H], [MD[2] + 0.4, PM_H], [SV[0] + 0.22, () => maoA], [SV[1], () => maoA], [SV[1] + 0.3, ESPERA(CH_MIX, -1)]]) };
      const mb = { mundo: via(t, [[B.s7, ESPERA(CH_MIX, 1)], [MX2[0] - 0.15, H_REST], [MX2[1] + 0.35, ESP_H], [MX2[1] + 0.65, ESPERA(CH_MIX, 1)], [SV[0] - 0.1, ESPERA(CH_MIX, 1)], [SV[0] + 0.12, () => maoB], [FIO[0], () => maoB], [FIO[0] + 0.15, () => add3(topoB, [0.03, 0.02, 0.02])], [FIO[0] + 0.65, () => PUXA]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > MX2[0] - 0.15 && t < MX2[1] + 0.35) prende(espS, 1, [0, 0.16, 0]);
        if (t > MD[0] - 0.55 && t < MD[2] + 0.4) { const m = chef.mao(0); const pg = local(pratoMant, [-0.06, 0.012, 0]); pratoMant.position.x += m.x - pg[0]; pratoMant.position.y += m.y - pg[1]; pratoMant.position.z += m.z - pg[2]; }
        if (t > FIO[0] + 0.15) { const m = chef.mao(1); fioM.set(add3(topoB, [0.03, -0.014, 0.012]), [m.x - 0.012, m.y - 0.01, m.z], 0.013 * (1 - 0.3 * estica)); }
      });
      if (t > T.sova - 0.1) {
        const kr = tela.janela(rel.g, t, T.sova - 0.1, B.s8 - 0.3, 0.84, 0.38, 0.17, 0.4, 0.4);
        if (kr > 0) rel.set(9 + (1 / 6) * S(t, T.sova, B.s8 - 0.3), (t * 40) % 60);
      }
    } else if (t < B.s9) {
      // ============ FRUTAS de um lado, GOTAS do outro; FILME plástico; a massa descansa e cresce (2 H)
      const { b } = estadoTigela(t);
      const topoB = add3(TIG, [0, 0.011 + b.r * 1.55 * 0.8, 0]);
      // o fio que sobrou da sova volta pra massa
      if (t < FIO[1]) { const k = 1 - S(t, B.s8, FIO[1]); const ALTO = add3(topoB, [0.03 + 0.073 * k, 0.005 + 0.06 * k, 0.02]); fioM.set(add3(topoB, [0.03, -0.014, 0.012]), ALTO, 0.009 * k + 0.002); }
      tFru.visible = true; tFru.position.set(...P_FRU); tFru.rotation.set(0, 0, 0); tFru.userData.encher(1 - S(t, FR[0], FR[1]));
      const pegaF = S(t, FR[0] - 0.5, FR[0] - 0.1) * (1 - S(t, FR[1] + 0.05, FR[1] + 0.45));
      const viraF = S(t, FR[0] - 0.12, FR[0] + 0.12) * (1 - S(t, FR[1] - 0.1, FR[1] + 0.1));
      despeja(tFru, P_FRU, 2.6, 1.3, add3(TIG, [-0.05, 0.15, 0.0]), pegaF, viraF);
      quedaFru.set(t, FR[0] + 0.05, FR[1] - 0.05, () => local(tFru, tFru.userData.bico), add3(topoB, [-0.03, -0.01, 0.0]), 0.0065);
      tCho.visible = true; tCho.position.set(...P_CHO); tCho.rotation.set(0, 0, 0); tCho.userData.encher(1 - S(t, CHc[0], CHc[1]));
      const pegaC = S(t, CHc[0] - 0.5, CHc[0] - 0.1) * (1 - S(t, CHc[1] + 0.05, CHc[1] + 0.45));
      const viraC = S(t, CHc[0] - 0.12, CHc[0] + 0.12) * (1 - S(t, CHc[1] - 0.1, CHc[1] + 0.1));
      despeja(tCho, P_CHO, -0.5, 1.3, add3(TIG, [0.05, 0.15, 0.0]), pegaC, viraC);
      quedaCho.set(t, CHc[0] + 0.05, CHc[1] - 0.05, () => local(tCho, tCho.userData.bico), add3(topoB, [0.03, -0.01, 0.0]), 0.007);
      // filme (mão esquerda): vem da esquerda e cobre a tigela
      const cobre = S(t, FI[0], FI[1]);
      film.visible = t > FI[0] - 0.35;
      const FIL0 = add3(TIG, [-0.34, 0.12, 0.05]), FIL1 = add3(TIG, [0, 0.097, 0]);
      film.position.set(...mix3(FIL0, FIL1, cobre)); film.position.y += 0.03 * Math.sin(Math.PI * cobre);
      film.rotation.set(0, 0, 0.25 * (1 - cobre));
      const FIL_H = () => local(film, [-0.13, 0.004, 0.0]);
      const H = (o) => () => local(o, o.userData.pega);
      const ma = { mundo: via(t, [[B.s8, ESPERA(CH_MIX, -1)], [FR[0] - 0.5, H(tFru)], [FR[1] + 0.45, H(tFru)], [FR[1] + 0.8, ESPERA(CH_MIX, -1)], [FI[0] - 0.35, FIL_H], [FI[1] + 0.02, FIL_H], [FI[1] + 0.4, ESPERA(CH_MIX, -1)]]) };
      const mb = { mundo: via(t, [[B.s8, () => add3(topoB, [0.115, 0.075, 0.02])], [FIO[1], ESPERA(CH_MIX, 1)], [CHc[0] - 0.5, H(tCho)], [CHc[1] + 0.45, H(tCho)], [CHc[1] + 0.8, ESPERA(CH_MIX, 1)]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > FR[0] - 0.5 && t < FR[1] + 0.45) prende(tFru, 0, tFru.userData.pega);
        if (t > CHc[0] - 0.5 && t < CHc[1] + 0.45) prende(tCho, 1, tCho.userData.pega);
        if (t > FI[0] - 0.35 && t < FI[1]) { const m = chef.mao(0); const p = local(film, [-0.13, 0.004, 0]); film.position.x += m.x - p[0]; film.position.y += m.y - p[1]; film.position.z += m.z - p[2]; }
      });
      const kr = tela.janela(rel.g, t, T.descansa - 0.1, B.s9 - 0.3, 0.84, 0.38, 0.17, 0.4, 0.4);
      if (kr > 0) rel.set(9 + 2 * S(t, T.descansa, B.s9 - 0.3), (t * 40) % 60);
    } else if (t < B.s11) {
      // ============ DUAS FÔRMAS DE PAPEL: as bolas descem nas fôrmas, assentam e crescem até a borda (1H30);
      // CORTE EM CRUZ (faca) e um cubinho de manteiga
      trayF.visible = true; trayF.position.set(FORMAS[0], FORMAS[1], FORMAS[2]);
      const yF = FORMAS[1] + 0.006;
      panA.g.visible = panB.g.visible = true;
      panA.g.position.set(FA[0], yF, FA[2]); panB.g.position.set(FB[0], yF, FB[2]); panB.g.rotation.set(0, 0.8, 0);
      const desc = [T.duasF - 0.05, T.papel - 0.15];
      const assenta = S(t, desc[1] - 0.1, desc[1] + 0.55);
      const sobe = S(t, T.maisUma, T.meia5 + 0.3);
      const nivel = lerp(-0.95, 0.3, assenta) + 0.7 * sobe;
      const cA = S(t, T.corte, T.corte + 0.28), cB = S(t, T.corte + 0.4, T.cruz + 0.25);
      const vMant = t > T.manteiga2 + 0.05;
      panA.set({ nivel, assa: 0, corteA: cA, corteB: cB, abre: 0, murcha: 0, incl: 1 });
      panB.set({ nivel, assa: 0, corteA: cA, corteB: cB, abre: 0, murcha: 0, incl: 1 });
      // bolas: descem pelas mãos e somem dentro da massa que assenta
      const bolaEm = (bl, F, i, kk) => {
        bl.g.visible = assenta < 0.98;
        const ALTO = add3(F, [0, 0.46, 0.06]);
        const pos = mix3(ALTO, add3(F, [0, 0.004 + 0.035 * assenta, 0]), S(t, desc[0] + 0.05 * i, desc[1] + 0.05 * i));
        bl.g.position.set(...pos);
        bl.set({ r: 0.05 * (1 - 0.45 * assenta), lisa: 1, achata: 0.5 * assenta, kF: kk === 'F' ? 1 : 0, kC: kk === 'C' ? 1 : 0, giro: 0.6 * i });
      };
      bolaEm(bolaA, FA, 0, 'F'); bolaEm(bolaB, FB, 1, 'C');
      const solta = S(t, desc[1] + 0.05, desc[1] + 0.5);
      const segura = (bl) => add3(bl.g.position.toArray(), [0, 0.085 * (1 - 0.45 * assenta) + 0.02, 0]);
      const SAI = (s) => add3(s < 0 ? FA : FB, [s * 0.18, 0.5, -0.12]);
      let ma = { mundo: mix3(segura(bolaA), SAI(-1), solta) };
      let mb = { mundo: mix3(segura(bolaB), SAI(1), solta) };
      // faca (mão direita): duas passadas no A; manteiga (mão esquerda) no centro do corte
      const rc = 0.62 * PAN.R;
      const kFaca = S(t, T.corte - 0.35, T.corte - 0.02) * (1 - S(t, T.cruz + 0.3, T.cruz + 0.7));
      if (t > T.corte - 0.4 && t < T.cruz + 0.75) {
        faca.visible = true;
        let px, pz, ry = 0;
        if (t < T.corte + 0.33) { px = lerp(-rc, rc, cA); pz = 0; }
        else if (t < T.corte + 0.4) { const k = S(t, T.corte + 0.33, T.corte + 0.4); px = lerp(rc, 0, k); pz = lerp(0, -rc, k); ry = Math.PI / 2 * k; }
        else { px = 0; pz = lerp(-rc, rc, cB); ry = Math.PI / 2; }
        const dentro = t > T.corte - 0.02 && t < T.cruz + 0.27 && !(t > T.corte + 0.3 && t < T.corte + 0.42);
        const ponta = [FA[0] + px, FA[1] + PAN.HM + 0.024 - (dentro ? 0.006 : -0.012), FA[2] + pz];
        const FORA = add3(FA, [0.3, 0.3, 0.1]);
        poePonto(faca, [0, ry, 0], [0, -0.05, 0], mix3(FORA, ponta, kFaca));
        mb = { mundo: local(faca, [0, 0.1, 0]) };
        depois.push(() => prende(faca, 1, [0, 0.1, 0]));
      }
      const CUBO_SOBRE = [0, PAN.HM + 0.03, 0];
      cuboA.visible = t > T.manteiga2 - 0.45; cuboB.visible = t > T.manteiga2 + 0.3;
      if (cuboA.visible) {
        const pousa = S(t, T.manteiga2 - 0.45, T.manteiga2 + 0.05);
        const yc = panA.topoY() + 0.004;
        cuboA.position.set(...mix3([-0.044, 0.36, 0.08], [0, yc, 0], pousa)); cuboA.rotation.set(0, 0.4, 0);
        if (t < T.manteiga2 + 0.1) { ma = { mundo: local(panA.g, add3(cuboA.position.toArray(), [-0.03, 0.012, -0.012])) }; }
        else ma = { mundo: mix3(local(panA.g, [-0.03, yc + 0.012, -0.012]), add3(FA, [-0.25, 0.4, 0.05]), S(t, T.manteiga2 + 0.1, T.manteiga2 + 0.5)) };
      }
      if (cuboB.visible) { cuboB.position.set(0, panB.topoY() + 0.004, 0); cuboB.rotation.set(0, 0.3, 0); }
      void CUBO_SOBRE; void vMant;
      cm = { pos: CH_F, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      const kr = tela.janela(rel.g, t, T.maisUma - 0.1, B.s10 - 0.3, 0.84, 0.38, 0.17, 0.4, 0.4);
      if (kr > 0) rel.set(9 + 1.5 * S(t, T.maisUma, B.s10 - 0.3), (t * 40) % 60);
    } else if (t < B.s12) {
      // ============ FORNO 180 °C (pelo vidro da porta): as resistências acendem, a cúpula sobe em cogumelo e doura
      forno.calor(1, t); forno.visor('180°'); forno.mVidro.opacity = 0.12; forno.gira(0, 0.8);
      trayO.visible = true; trayO.position.set(...RACK_DENTRO);
      const k = S(t, B.s11 + 0.05, T.minutos3 + 0.4);
      const assa = S(t, B.s11 + 0.2, T.minutos3 + 0.55);
      panA.g.visible = panB.g.visible = true;
      panA.g.position.set(RACK_DENTRO[0] - 0.094, RACK_DENTRO[1] + 0.006, RACK_DENTRO[2] + 0.01);
      panB.g.position.set(RACK_DENTRO[0] + 0.094, RACK_DENTRO[1] + 0.006, RACK_DENTRO[2] - 0.01); panB.g.rotation.set(0, 0.8, 0);
      const est = { nivel: 1 + 0.6 * k, assa, corteA: 1, corteB: 1, abre: S(t, B.s11 + 0.1, T.minutos3), murcha: 0, incl: 1 };
      panA.set(est); panB.set(est);
      const derrete = S(t, B.s11, B.s11 + 1.0);
      cuboA.visible = cuboB.visible = derrete < 0.98;
      cuboA.position.set(0, panA.topoY() + 0.002, 0); cuboA.scale.set(0.55 * (1 + 0.6 * derrete), 0.55 * (1 - derrete), 0.55 * (1 + 0.6 * derrete));
      cuboB.position.set(0, panB.topoY() + 0.002, 0); cuboB.scale.copy(cuboA.scale);
    } else if (t < B.s12b) {
      // ============ DOIS PALITOS atravessam a base (um de cada lado, pelas duas mãos)
      cuboA.scale.setScalar(0.55);
      panA.g.visible = true; panA.g.position.set(...SKW); panA.g.rotation.set(0, 0.3, 0);
      panA.set({ nivel: 1.6, assa: 1, corteA: 1, corteB: 1, abre: 1, murcha: 0, incl: 1 });
      esp1.visible = esp2.visible = true;
      const ent = S(t, B.s12 + 0.2, T.esfria - 0.3);
      const L = esp1.userData.L;
      const x1 = lerp(PAN.R + 0.004 + L / 2, 0, ent), x2 = -x1;
      esp1.position.set(x1, PAN.ys, 0.028); esp1.rotation.set(0, Math.PI, 0);
      esp2.position.set(x2, PAN.ys, -0.028); esp2.rotation.set(0, 0, 0);
      const solta = S(t, T.esfria - 0.25, T.esfria + 0.15);
      const ponta = (e, s) => local(e, [-(L / 2 - 0.012), 0, 0]);
      const mb = { mundo: mix3(add3(ponta(esp1), [0, 0.008, 0]), ESPERA(CH_MIX, 1), solta) };
      const ma = { mundo: mix3(add3(ponta(esp2), [0, 0.008, 0]), ESPERA(CH_MIX, -1), solta) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45, fino: 0.42 };
    } else if (t < B.s13) {
      // ============ DE CABEÇA PRA BAIXO entre as pilhas de livros: segura pelos palitos, vira no ar e apoia
      livE.visible = livD.visible = true;
      chef.polo = [0.9, 0.35, -0.3];
      panA.g.visible = true;
      panA.set({ nivel: 1.6, assa: 1, corteA: 1, corteB: 1, abre: 1, murcha: 0, incl: 1 });
      esp1.visible = esp2.visible = true;
      esp1.position.set(0, PAN.ys, 0.028); esp1.rotation.set(0, Math.PI, 0);
      esp2.position.set(0, PAN.ys, -0.028); esp2.rotation.set(0, 0, 0);
      const fl = [B.s12b + 0.1, T.baixo + 0.1];
      const phi = Math.PI * S(t, fl[0], fl[1]);
      const yRep = TOPO + HLIV + 0.0027;
      const desce = S(t, fl[1], T.espetado + 0.05);
      const Pv = [LIV[0], lerp(TOPO + 0.33, yRep, desce), LIV[2]];
      panA.g.rotation.set(phi, 0, 0);
      panA.g.updateMatrixWorld(true);
      const off = new THREE.Vector3(0, PAN.ys, 0).applyEuler(panA.g.rotation);
      panA.g.position.set(Pv[0] - off.x, Pv[1] - off.y, Pv[2] - off.z);
      const solta = S(t, T.espetado + 0.15, T.espetado + 0.6);
      const ponta = (s) => add3(local(panA.g, [s * 0.185, PAN.ys, 0]), [0, 0.012, 0]);
      const SAI = (s) => [LIV[0] + s * 0.3, TOPO + 0.5, LIV[2] - 0.15];
      cm = { pos: CH_L, rot: 0, ma: { mundo: mix3(ponta(-1), SAI(-1), solta) }, mb: { mundo: mix3(ponta(1), SAI(1), solta) }, semCorpo: true, maoEsc: 0.45, fino: 0.42 };
      if (t > T.assim) marca(OK1, add3(LIV, [0.0, 0.3, 0.1]), S(t, T.assim + 0.1, T.assim + 0.4), 1.1);
    } else {
      // ============ FECHO (de gorro): apresenta o prato com o panetone cortado e a fatia; PANETONE; FALTAM 10
      posa(chef, CHG, 0);
      gor.visible = true;
      prato.visible = true;
      const l0 = B.s13, l1 = l0 + 0.6, b0 = B.s14 - 0.02, b1 = b0 + 0.5;
      const MOSTRA = add3(CHG, [0.02, 1.15, 0.78]);
      const MESA = [CHG[0] + 0.1, TOPO + 0.001, 0.84];
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pp = mix3(MESA, MOSTRA, sobe);
      pp[1] += 0.006 * Math.sin((t - l1) * 3) * sobe;
      prato.position.set(...pp); prato.rotation.set(0.42 * sobe, 0, 0);
      prato.updateMatrixWorld(true);
      const bordaE = local(prato, [-0.2, 0.03, 0.02]), bordaD = local(prato, [0.2, 0.03, 0.02]);
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const REP_A = local(chef.corpo, [-0.3, 0.55, 0.1]);
      const aponta = S(t, b1 + 0.15, b1 + 0.6);
      const DEDO = local(chef.corpo, [0.3, 1.12 + 0.012 * Math.sin(t * 6), 0.45]);
      cm = { pos: CHG, rot: 0, olhar: t < l0 + 0.1 ? MESA : c.pos,
        ma: { mundo: segura ? bordaE : mix3(bordaE, REP_A, solta) }, mb: { mundo: segura ? bordaD : mix3(bordaD, DEDO, aponta) } };
      if (aponta > 0.05) depois.push(() => apontaDedo(1, local(chef.corpo, [1.4, 1.5, 0.75]), aponta));
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      chef.expressao(t > T.dez2 && t < T.dez2 + 0.25 ? 'pisca' : 'feliz');
      if (t > B.s14) cm.cabeca = [0, 0.08 * Math.sin((t - B.s14) * 2.5), 0];
    }

    // piscada normal (olhos abertos com piscadas curtas), menos na frase da série
    const c0 = chef.cab;
    if (!(t > T.pan2 - 0.5 && t < T.pan2 + 0.8) && c0.olhoE.visible && c0.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { c0.olhoE.scale.y = 0.12; c0.olhoD.scale.y = 0.12; }
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.tronco) chef.corpo.rotation.z = cm.tronco;
      chef.g.updateMatrixWorld(true);
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.cabZ) chef.cab.g.rotation.z = cm.cabZ;
      if (cm.cabeca) { chef.cab.g.rotation.x += cm.cabeca[0]; chef.cab.g.rotation.y += cm.cabeca[1]; chef.cab.g.rotation.z += cm.cabeca[2]; }
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = cm.fino ?? ((cm.maoEsc ?? 0.72) < 0.7 ? 0.58 : 1);
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();

    // ---------------------------------------------------------------- placas presas à tela
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.pan2 - 0.1, T.pan2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.84, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.3); if (k > 0 && m.userData.set) m.userData.set(linhasEm(t, linhasT)); return k; };
    PL(plEsp, T.quinze - 0.15, B.s4 - 0.3, [T.quinze - 0.1, T.meia1 - 0.1, T.umaF - 0.1, T.trinta - 0.1], 0.205, 0.88);
    const kr = tela.janela(rel.g, t, T.trinta - 0.1, B.s4 - 0.3, 0.84, 0.38, 0.17, 0.4, 0.4);
    if (kr > 0) rel.set(9 + 0.5 * S(t, T.trinta, B.s4 - 0.3), (t * 40) % 60);
    PL(plAgua, T.quente - 0.1, B.s5 - 0.3, [], 0.19, 0.84);
    PL(plGem, T.quatro - 0.15, B.s5b - 0.3, [T.quatro - 0.1, T.terco - 0.1], 0.2, 0.62);
    PL(plSecos, T.duas1 - 0.1, B.s6 - 0.3, [T.duas1 - 0.05, T.meiaAc - 0.1, T.meiaCol - 0.1], 0.215, 0.8);
    PL(plLar, T.raspas - 0.05, B.s7 - 0.3, [T.raspas, T.umaCol - 0.1], 0.2, 0.8);
    PL(plMant, T.setenta - 0.05, B.s8 - 0.3, [T.setenta, T.sova - 0.1], 0.2, 0.86);
    PL(plFru, T.umaXic - 0.05, B.s9 - 0.3, [T.umaXic, T.ou - 0.1, T.descansa - 0.1], 0.215, 0.8);
    PL(plFor, T.duasF - 0.05, B.s10 - 0.3, [T.duasF, T.maisUma - 0.1], 0.2, 0.66);
    PL(plForno, T.cento - 0.1, B.s12 - 0.3, [], 0.19, 0.78);
    const kt = S(t, T.cento - 0.05, T.cento + 0.25) * (1 - S(t, B.s12 - 0.4, B.s12 - 0.15));
    timer.g.visible = kt > 0.01;
    if (timer.g.visible) { const s = Math.round(2400 * S(t, T.cento, T.minutos3 + 0.4)); timer.set(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, s >= 2400); tela.pin(timer.g, 0.8, 0.31, 0.26, 0.27, 0.3, kt); }
    PL(plCab, T.baixo + 0.15, B.s13 - 0.3, [], 0.19, 0.9);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.2, 0.7, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam + 0.02, FIM + 1, 0.19, 0.32, 0.3, plFaltam.userData.larg, 0.3);
  }

  /** dedo indicador da mão i apontando para `alvo` (mundo). */
  function apontaDedo(i, alvo, k) {
    const d = dedoInd[i], m = chef.bracos[i].mao;
    d.visible = k > 0.05; d.scale.setScalar(Math.max(0.001, k));
    const pm = m.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(...alvo).sub(pm).normalize();
    const qm = m.getWorldQuaternion(new THREE.Quaternion()).invert();
    dir.applyQuaternion(qm);
    d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }

  const rotulos = [
    { texto: 'FRUTAS', de: T.fruta - 0.1, ate: T.gota - 0.2, alvo: add3(TIG, [-0.07, 0.13, 0.05]), deslocY: 0 },
    { texto: 'GOTAS', de: T.gota - 0.1, ate: T.descansa - 0.3, alvo: add3(TIG, [0.07, 0.13, 0.05]), deslocY: 0 },
  ];
  return { camera, atualizar, rotulos };
}
