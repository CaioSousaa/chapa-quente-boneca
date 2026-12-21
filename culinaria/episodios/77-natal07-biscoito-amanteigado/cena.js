// Culinária, Ep. 77 (Natal 7/20): biscoito amanteigado de Natal. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close da assadeira saindo do forno com as estrelas e árvores esparramadas numa placa só (borda rendada,
// gordura borbulhando), a mão segura a forminha de estrela por cima comparando; plano médio de gorro levantando a placa
// inteira com a espátula (ela dobra mole). Série: gesto v2 (junta as mãos, balança, abre, piscadinha) + placa 🎄 7/20.
// Receita: manteiga macia (não a derretida, X) + açúcar de confeiteiro; mistura até o creme; ovo, gema e gotas de
// limão; farinha em três partes até a massa juntar lisa; "fermento não vai" (estrela com fermento esparrama, sem fica
// reta); disco no plástico na geladeira (câmera de dentro), 30 min; rolo com guias de 0,5 cm, forminha corta estrela
// e árvore e põe na assadeira com um dedo entre eles; congelador; forno 180 °C (de dentro do forno: a borda doura);
// grade de esfriar (DECORA FRIO); tapinha na mão que ia provar a massa crua (FARINHA É CRUA). Fecho de gorro: prato de
// biscoitos decorados (glacê branco, confeitos vermelhos e verdes) e pote de presente com laço, BISCOITO AMANTEIGADO,
// FALTAM 13. Regras: closes só com a mão/braço fino; objetos presos à mão; legenda a 80%; sem bebida.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, clamp, lerp, ruido } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, cronometro } from './modelos.js';
import { Tela, S, mix3, orb, enq, roteiroCamera, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { ilha } from './pecas55.js';
import { gorro, maoAberta, PiscaPisca, placaSerie, placaTexto } from './pecas72.js';
import { RelogioParede, pilula } from './pecas54.js';
import {
  Lote, Biscoito, EstrelaMole, Panqueca, assadeira, cortador, rolo, folhaMassa, MAT_MASSA, guia, espatulaVirar, tigelaGrande,
  MassaTigela, vidroEssencia, discoPlastico, gradeEsfriar, potePresente, pratoRaso, tigelinha, Geladeira77, FornoBancada,
  placaFaltam, setaDedo, COR,
} from './pecas77.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['anta', 'macia', 'derretida', 'creme', 'gema', 'limão', 'poucos', 'fermento', 'geladeira', 'fria', 'meio', 'dedo', 'congelador', 'borda', 'grade', 'crua', 'cru'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  palco.renderer.localClippingEnabled = true;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    cortou: q('Cortou'), estrela: q('estrela'), forno: q('forno'), panqueca: q('panqueca'), sua: q('sua'), anta: q('anta'), esparramou: q('Esparramou'), porra: q('porra'), toda: q('toda'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), bisc1: q('biscoito'), amant1: q('amanteigado'), que: q('que vira'), presente: q('presente'),
    cem1: q('Cem'), manteiga: q('manteiga'), macia: q('macia'), nao1: q('não derretida'), com: q('com cem'), cem2: q('cem', 2), acucar: q('açúcar'), confeiteiro: q('confeiteiro'),
    mistura: q('Mistura'), creme: q('creme'), minutos: q('minutos'), minutos2: q('minutos', 2),
    um: q('Um ovo'), ovo: q('ovo'), uma: q('uma gema'), gema: q('gema'), gotas: q('gotas'), essencia: q('essência'), limao: q('limão'),
    duzentos: q('Duzentos'), farinha1: q('farinha'), aos: q('aos'), poucos: q('poucos'), so: q('só'), juntar: q('juntar'),
    parece: q('Parece'), fermento: q('fermento'), naoVai: q('não vai'), ele: q('ele'), estrela2: q('estrela', 2), esparramar: q('esparramar'),
    plastico: q('Plástico'), trinta: q('trinta'), geladeira: q('geladeira'), massa1: q('Massa fria'), fria: q('fria'), segura: q('segura'), formato: q('formato'),
    abre: q('Abre'), meio: q('meio'), centimetro: q('centímetro'), corta: q('corta'), forminha: q('forminha'), deixa: q('deixa'), dedo: q('dedo'), entre: q('entre'), eles: q('eles'),
    amoleceu: q('Amoleceu'), uns1: q('Uns'), congelador: q('congelador'),
    cento: q('Cento'), oitenta: q('oitenta'), graus: q('graus'), uns2: q('uns dez'), dez: q('dez'), dourar: q('dourar'), borda: q('borda'),
    esfria: q('Esfria'), todinho: q('todinho'), grade: q('grade'), antes: q('antes'), decorar: q('decorar'),
    eMassa: q('E massa'), crua: q('crua'), naoSe: q('não se'), prova: q('prova'), farinha2: q('farinha', 2), tambem: q('também'), alimento: q('alimento'), cru: q('cru'),
    parabens: q('Parabéns'), agora: q('Agora'), fazer: q('fazer'), bisc2: q('biscoito', 2),
    faltam: q('Faltam'), treze: q('treze'), segue: q('Segue'), ceia: q('ceia'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    s1: T.sua - 0.13, s2: T.trend - 0.15, s3: T.que - 0.1, s4: T.cem1 - 0.12, s5: T.mistura - 0.12, s6: T.duzentos - 0.12,
    s7: T.parece - 0.12, s8: T.plastico - 0.12, s9: T.abre - 0.12, s10: T.amoleceu - 0.12, s11: T.cento - 0.12, s11b: T.uns2 - 0.1,
    s12: T.esfria - 0.12, s13: T.eMassa - 0.12, s14: T.parabens - 0.15, s15: T.faltam - 0.12, fim: FIM,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  // a geladeira-caixa sai: entra a de porta com congelador
  coz.g.traverse((o) => { if (o.isMesh && o.position.x > 2.38 && o.position.x < 3.25 && o.position.z > -1.0 && o.position.z < -0.2 && o.position.y > 0.3) o.visible = false; });
  const fg = fogao(); scene.add(fg.g);
  const TOPO = 0.92;
  const ILHA = [-0.35, 0, 0.9];
  const il = ilha({ L: 2.6 }); il.position.set(...ILHA); scene.add(il);
  il.children.slice(5).forEach((o) => { o.visible = false; });   // ilha sem cooktop (bancada de preparo)
  const FORNO = [1.3, 0.92, -0.64];
  const forno = new FornoBancada(); forno.g.position.set(...FORNO); scene.add(forno.g);
  const fornoW = (p) => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(V.set(...p)).toArray(); };
  const GEL = [2.83, 0, -0.64], GS = 1.1;
  const gel = new Geladeira77(); gel.g.scale.setScalar(GS); gel.g.position.set(...GEL); scene.add(gel.g);
  const piscas = [
    new PiscaPisca(scene, [[-2.44, 1.46, -0.93], [-2.44, 2.16, -0.93], [-2.0, 2.18, -0.93], [-1.56, 2.16, -0.93], [-1.56, 1.46, -0.93]], { n: 30, festao: 0.03 }),
    new PiscaPisca(scene, [[-0.66, 2.09, -0.76], [-0.22, 2.09, -0.76], [0.22, 2.09, -0.76], [0.66, 2.09, -0.76]], { n: 22, festao: 0.06 }),
    new PiscaPisca(scene, [[0.76, 1.76, -0.6], [1.28, 1.76, -0.6], [1.8, 1.76, -0.6], [2.32, 1.76, -0.6]], { n: 24, festao: 0.06 }),
  ];

  // ---------------------------------------------------------------- lugares
  const CHG = [0.55, 0, 0.2];                 // ela, plano médio atrás da ilha
  const ASS_G = [0.55, TOPO, 0.84];           // assadeira do gancho na ilha
  const POTE = [0.1, TOPO, 0.66];
  const TIG = [-0.42, TOPO, 0.86];
  const P_MANT = [-0.56, TOPO, 1.05], P_DERR = [-0.28, TOPO, 1.07], P_ACUC = [-0.22, TOPO, 0.66], P_FARI = [-0.64, TOPO, 0.66], P_LIM = [-0.67, TOPO, 0.9], P_OVO = [-0.19, TOPO, 0.92];
  const CH_MIX = [-0.42, 0, 0.36];
  const COMP = [0.45, TOPO, 0.88];
  const FOLHA = [-1.25, TOPO, 1.08], ASS = [-1.2, TOPO, 0.73];
  const CH_ROL = [-1.23, 0, 0.55];
  const GRADE = [0.42, TOPO, 0.86];
  const CH_F = [1.6, 0, 0.12];                // ela (sem corpo) na frente do forno, de costas pra câmera
  const CH_GEL = [2.8, 0, 0.42];              // ela de frente pra geladeira aberta

  // ---------------------------------------------------------------- personagem
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gor = gorro(); chef.cab.g.add(gor);
  const maosAb = [maoAberta(-1), maoAberta(1)]; maosAb.forEach((m) => scene.add(m));
  const dedoInd = chef.bracos.map((br) => { const d = malha(new THREE.CapsuleGeometry(0.016, 0.05, 3, 6).translate(0, 0.05, 0), mat('#d9a27a', { rugosidade: 0.85 })); br.mao.add(d); return d; });

  // ---------------------------------------------------------------- objetos
  const loteA = new Lote(0), loteB = new Lote(1);
  const TIPOS12 = ['estrela', 'arvore', 'estrela', 'arvore', 'arvore', 'estrela', 'arvore', 'estrela', 'estrela', 'arvore', 'estrela', 'arvore'];
  const bisc = TIPOS12.map((tp, i) => { const b = new Biscoito(tp, loteA, i + 1); scene.add(b.g); return b; });
  const VAGAS = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) VAGAS.push([-0.177 + c * 0.118, (r - 1) * 0.115, 0.12 * ruido(r * 4 + c, 3)]);
  const ORD = [10, 9];                      // as duas cortadas na frente da câmera (estrela e árvore), fileira da frente
  // decorados (fecho) e a estrela reta da comparação
  const VAR_PRATO = [['estrela', 'glace'], ['arvore', 'a'], ['estrela', 'acucar'], ['arvore', 'a'], ['estrela', 'contorno']];
  const dec = VAR_PRATO.map(([tp, v], i) => { const b = new Biscoito(tp, loteB, 40 + i, v); b.decorar(true); scene.add(b.g); return b; });
  const VAR_POTE = ['estrela/glace', 'arvore/a', 'estrela/contorno', 'estrela/acucar', 'arvore/a', 'estrela/glace', 'arvore/a', 'estrela/contorno', 'estrela/acucar', 'arvore/a', 'estrela/glace', 'arvore/a'];
  const decPote = VAR_POTE.map((s2, i) => { const [tp, v] = s2.split('/'); const b = new Biscoito(tp, loteB, 60 + i, v); b.decorar(true); return b; });
  const estReta = new Biscoito('estrela', loteB, 90); scene.add(estReta.g);
  const estMole = new EstrelaMole(); scene.add(estMole.g);
  const assG = assadeira(); scene.add(assG);
  const panq = new Panqueca(); scene.add(panq.g, panq.poca);
  const espV = espatulaVirar(); scene.add(espV);
  const cortE = cortador('estrela', '#e0262b'), cortA = cortador('arvore', '#1e9a46'); scene.add(cortE, cortA);
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.5, ordem: 9 });
  const brilho = new Faiscas(scene, 16, '#fff6c2');
  // mistura
  const tig = tigelaGrande(); tig.position.set(...TIG); scene.add(tig);
  const mt = new MassaTigela(); mt.g.position.set(...TIG); scene.add(mt.g);
  const pratoM = pratoRaso(0.065); pratoM.position.set(...P_MANT); scene.add(pratoM);
  const blocoM = malha(new (mt.mant.geometry.constructor)(0.075, 0.038, 0.05, 3, 0.012), mt.mMant); scene.add(blocoM);
  const copoD = grupo([malha(new THREE.CylinderGeometry(0.035, 0.03, 0.06, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#eaf6ff', roughness: 0.05, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }), [0, 0.03, 0])]);
  const derretida = malha(new THREE.CylinderGeometry(0.032, 0.029, 0.034, 18), new THREE.MeshStandardMaterial({ color: '#f6c838', roughness: 0.05, emissive: '#6a4a00', emissiveIntensity: 0.25 }), [0, 0.018, 0]);
  copoD.add(derretida); copoD.children[0].renderOrder = 5; copoD.position.set(...P_DERR); scene.add(copoD);
  const tAcuc = tigelinha(0.055, '#f4c3cf'); tAcuc.position.set(...P_ACUC); scene.add(tAcuc);
  const tFari = tigelinha(0.075, '#d79c5e'); tFari.position.set(...P_FARI); scene.add(tFari);
  const vidro = vidroEssencia(); vidro.scale.setScalar(1.3); vidro.position.set(...P_LIM); scene.add(vidro);
  const pratoO = pratoRaso(0.06); pratoO.position.set(...P_OVO); scene.add(pratoO);
  const ovos = [new AC.Ovo(scene, 1.5), new AC.Ovo(scene, 1.5)];
  const espS = AC.espatula(); espS.scale.setScalar(1.05); scene.add(espS);
  const poAcucar = new AC.Po(scene, '#ffffff', { n: 130, nuvem: 30 });
  const poFarinha = new AC.Po(scene, '#fbfaf5', { n: 70, nuvem: 18 });
  const gotas = [0, 1, 2].map(() => { const m = malha(new THREE.SphereGeometry(0.0045, 10, 8), new THREE.MeshStandardMaterial({ color: COR.limao, roughness: 0.1 }), [0, 0, 0], undefined, [1, 1.4, 1]); m.castShadow = false; scene.add(m); return m; });
  // fermento
  const assC = assadeira(0.3, 0.18); scene.add(assC);
  const lata = AC.lataFermento(); lata.scale.setScalar(1.35); scene.add(lata);
  // geladeira
  const disco = discoPlastico(); scene.add(disco);
  const frio = new Nuvem(scene, 14, '#eaf6ff', { opacidade: 0.35, ordem: 8 });
  // rolo e corte
  const folhas = [folhaMassa(0.235, 0.3, 0.008), folhaMassa(0.235, 0.3, 0.008, [{ tipo: 'estrela', x: -0.055, z: -0.07 }]),
    folhaMassa(0.235, 0.3, 0.008, [{ tipo: 'estrela', x: -0.055, z: -0.07 }, { tipo: 'arvore', x: 0.055, z: 0.07 }])].map((g) => { const m = malha(g, MAT_MASSA); scene.add(m); return m; });
  const rl = rolo(); scene.add(rl);
  const guias = [guia(0.34), guia(0.34)]; guias.forEach((g) => scene.add(g));
  const ass = assadeira(); scene.add(ass);
  const seta = setaDedo(); scene.add(seta);
  const farinhaBanc = malha(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.55 })); farinhaBanc.castShadow = false; scene.add(farinhaBanc);
  // grade, sobras, fecho
  const grd = gradeEsfriar(); scene.add(grd);
  const tSobra = tigelinha(0.08, '#f6d36b'); tSobra.userData.conteudo(1, '#f3e0b0'); scene.add(tSobra);
  const pedaco = malha(new THREE.IcosahedronGeometry(0.014, 1), new THREE.MeshStandardMaterial({ color: COR.massaCrua, roughness: 0.85 })); scene.add(pedaco);
  const pote = potePresente(); pote.scale.setScalar(1.2); pote.position.set(...POTE); scene.add(pote);
  const conteudoPote = grupo(); decPote.forEach((b) => conteudoPote.add(b.g)); pote.add(conteudoPote);
  // pote cheio: biscoitos empilhados com leve inclinação (as bordas e o glacê aparecem pelo vidro)
  decPote.forEach((b, i) => { b.g.position.set(0.012 * Math.sin(i * 2.3), 0.007 + i * 0.0118, 0.012 * Math.cos(i * 1.7)); b.g.rotation.set(0.12 * Math.sin(i * 1.9), i * 1.13, 0.12 * Math.cos(i * 2.7)); b.g.scale.setScalar(0.92); });
  const prato = pratoRaso(0.15); prato.scale.setScalar(1.45); scene.add(prato);
  [[0, 0.014, 0.0, 0.1, 0], [-0.078, 0.012, -0.05, -0.4, 0], [0.078, 0.012, -0.05, 0.35, 0], [-0.07, 0.012, 0.062, 0.3, 0], [0.072, 0.016, 0.055, -0.25, 0.12]].forEach(([x, y, z, ry, rx], i) => { dec[i].g.position.set(x, y, z); dec[i].g.rotation.set(rx, ry, 0); prato.add(dec[i].g); });
  // luz quente para a comida (closes e prato pronto)
  const luzComida = new THREE.PointLight('#fff0d6', 0, 1.8, 2); scene.add(luzComida);
  const conf = new Confete(scene, 140);
  const X1 = xis(0.1); scene.add(X1);
  const X2 = xis(0.1); scene.add(X2);
  const OK1 = check(0.07); scene.add(OK1);
  const timer = cronometro(); timer.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; o.material.transparent = true; o.renderOrder = 12 + (o.geometry?.type === 'PlaneGeometry' ? 2 : o.geometry?.parameters?.depth < 0.02 ? 1 : 0); } }); scene.add(timer.g);
  const rel = new RelogioParede(0.17); rel.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; } o.renderOrder = 14; }); scene.add(rel.g);
  // placas presas à tela
  const plSerie = placaSerie(7, false), plCanto = placaSerie(7, true);
  scene.add(plSerie, plCanto);
  const plMant = placaLinhas(['100 g MANTEIGA MACIA', '(NÃO DERRETIDA)', '100 g AÇÚCAR DE CONFEITEIRO'], { larg: 0.62 });
  const plOvo = placaLinhas(['1 OVO + 1 GEMA', '+ GOTAS DE ESSÊNCIA DE LIMÃO'], { larg: 0.62 });
  const plFar = placaLinhas(['250 g DE FARINHA', 'AOS POUCOS'], { larg: 0.5 });
  const plFerm = placaTexto([['SEM FERMENTO', '#ffffff']], { fundo: '#e0261b', larg: 0.7, lh: 0.11 });
  const plGel = pilula('30 MIN DE GELADEIRA', { larg: 0.7 });
  const plCm = placaLinhas(['0,5 cm DE ESPESSURA', '1 DEDO ENTRE ELES'], { larg: 0.56 });
  const plForno = placaTexto(['180 °C · ~10 MIN'], { fundo: '#ffd23f', larg: 0.74, lh: 0.11 });
  const plDecora = placaTexto(['DECORA FRIO'], { fundo: '#ffffff', larg: 0.64, lh: 0.11 });
  const plCrua = placaTexto([['FARINHA É CRUA', '#ffffff']], { fundo: '#e0261b', larg: 0.72, lh: 0.11 });
  const plNome = placaTexto(['BISCOITO', 'AMANTEIGADO'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaFaltam('FALTAM', '13');
  for (const p of [plMant, plOvo, plFar, plFerm, plGel, plCm, plForno, plDecora, plCrua, plNome, plFaltam]) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, x, o = {}) => P(t, [x, 1.55, 0.45], o.d ?? 3.6, o.az ?? 0, o.el ?? 5, { ty: 0.55, empurra: 0.97, ...o });
  const RACK_FORA = fornoW([-0.09, 0.119, 0.3]);
  const RACK_DENTRO = fornoW([-0.09, 0.119, 0.0]);
  const GELIN = (t) => ({ t, voo: 0, de: enq(W, H, [2.8, 1.1, -0.97], [2.8, 1.55, 0.42], 74, 0.5, 0.5), ate: enq(W, H, [2.8, 1.1, -0.95], [2.8, 1.55, 0.42], 73, 0.5, 0.5) });
  const FORNIN = (t) => ({ t, voo: 0, de: enq(W, H, fornoW([-0.09, 0.338, 0.19]), add3(RACK_DENTRO, [0, 0.01, -0.03]), 68, 0.5, 0.5), ate: enq(W, H, fornoW([-0.09, 0.333, 0.17]), add3(RACK_DENTRO, [0, 0.01, -0.035]), 66, 0.5, 0.5) });
  const cam = roteiroCamera([
    P(0, add3(RACK_FORA, [0.0, 0.01, 0.03]), 0.9, -14, 52, { ty: 0.52, empurra: 0.84, gira: 6, sobe: 2 }),   // gancho: close na assadeira saindo do forno
    MEIO(B.s1, CHG[0] + 0.05, { d: 3.4, ty: 0.5 }),                                                                   // de gorro, levanta a placa
    MEIO(B.s2, CHG[0], { d: 3.6 }),                                                                          // série (corte: sem gorro)
    P(B.s3, [-0.06, TOPO + 0.07, 0.78], 1.3, 0, 46, { ty: 0.52 }),                                            // ingredientes + pote de presente
    P(B.s4, add3(TIG, [-0.03, 0.04, 0.05]), 1.08, -30, 42, { ty: 0.57 }),                                                         // manteiga + açúcar
    P(B.s5, add3(TIG, [0.0, 0.05, 0.02]), 0.82, 12, 62, { voo: 0.6, ty: 0.56 }),                                       // creme, ovo, gema, limão
    P(B.s6, add3(TIG, [-0.06, 0.05, -0.03]), 1.0, 32, 42, { voo: 0.7, ty: 0.56 }),                                     // farinha em três partes
    P(B.s7, add3(COMP, [0.01, 0.02, 0.03]), 0.82, -18, 40),                                                    // sem fermento
    GELIN(B.s8),                                                                                             // geladeira, de dentro
    P(B.s9, [-1.22, TOPO + 0.02, 0.9], 1.0, 0, 66, { ty: 0.52 }),                                                          // abre, corta, um dedo
    P(B.s10, [GEL[0], 0.45, -0.12], 1.95, -16, 44, { ty: 0.56, empurra: 0.95 }),                                              // congelador
    P(B.s11, add3(FORNO, [0.12, 0.2, 0.24]), 1.25, -6, 9, { ty: 0.5 }),                                       // forno 180 °C
    FORNIN(B.s11b),                                                                                          // de dentro do forno: a borda doura
    P(B.s12, add3(GRADE, [0.0, 0.02, 0.04]), 0.78, 16, 40, { empurra: 0.9 }),                                   // grade de esfriar
    MEIO(B.s13, CHG[0], { d: 3.3, ty: 0.47 }),                                                                         // massa crua não se prova
    MEIO(B.s14, CHG[0], { d: 3.15, ty: 0.5 }),                                                             // fecho de gorro
    MEIO(B.s15, CHG[0] - 0.05, { d: 3.85, ty: 0.52, voo: 0.8 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  /** gira o objeto e o põe de modo que o ponto local `p` fique em `alvo` */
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
  /** caminho por chaves [t, ponto | () => ponto], com easing entre chaves (ponto-função = alvo que se move) */
  const via = (t, ch) => {
    const val = (p) => (typeof p === 'function' ? p() : p);
    if (t <= ch[0][0]) return val(ch[0][1]);
    for (let i = 0; i < ch.length - 1; i++) { const [t0, p0] = ch[i], [t1, p1] = ch[i + 1]; if (t < t1) return mix3(val(p0), val(p1), S(t, t0, t1)); }
    return val(ch[ch.length - 1][1]);
  };
  const arco = (t, t0, t1, A, Bp, alt = 0.08) => { const k = S(t, t0, t1); const p = mix3(A, Bp, k); p[1] += alt * Math.sin(Math.PI * k); return p; };
  /** mão de espera nos closes: erguida na frente do ombro, fora do quadro */
  const ESPERA = (pos, s) => [pos[0] + s * 0.36, 1.46, pos[2] + 0.42];
  const todos = [assG, panq.g, panq.poca, espV, cortE, cortA, tig, mt.g, pratoM, blocoM, copoD, tAcuc, tFari, vidro, pratoO, espS, ...gotas, assC, lata, estReta.g, estMole.g,
    disco, ...folhas, rl, ...guias, ass, seta, farinhaBanc, grd, tSobra, pedaco, pote, prato, X1, X2, OK1, timer.g, ...bisc.map((b) => b.g), ...maosAb];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };

  // ---------------------------------------------------------------- estado da tigela (o que já foi feito continua feito)
  const tq1 = T.ovo + 0.1, tq2 = T.gema + 0.12;
  const TD = [T.gotas + 0.12, T.gotas + 0.42, T.essencia + 0.2];        // gotas de limão saem do vidro
  const PF = [[T.farinha1 + 0.02, T.farinha1 + 0.45], [T.poucos - 0.22, T.poucos + 0.18], [T.so - 0.25, T.so + 0.15]];   // 3 despejos de farinha
  const SAI_M = T.manteiga - 0.35, POUSA_M = T.manteiga + 0.4;           // a manteiga sai do pratinho e encosta na tigela
  function estadoTigela(t) {
    const desfaz = S(t, T.mistura + 0.05, T.creme + 0.3);
    const mexe2 = S(t, T.limao + 0.35, B.s6 - 0.1);
    const farofa = S(t, PF[2][1] - 0.1, T.juntar - 0.1);
    const bola = S(t, T.juntar - 0.15, T.juntar + 0.55);
    const f = PF.map(([a, b], i) => S(t, a + 0.05, b + 0.1) * (1 - S(t, (i < 2 ? PF[i + 1][0] - 0.25 : PF[2][1] + 0.05), (i < 2 ? PF[i + 1][0] + 0.05 : PF[2][1] + 0.45))));
    const misturouF = S(t, PF[0][1], PF[2][1] + 0.4);
    const giro = 7 * clamp(t - T.mistura, 0, 1.9) + 8 * clamp(t - (T.limao + 0.35), 0, 0.8) + 6 * clamp(t - PF[0][1], 0, 2.8);
    const gem = (tq) => S(t, tq + 0.28, tq + 0.36) * (1 - mexe2);
    return {
      manteiga: t >= POUSA_M ? 1 : 0, amassa: S(t, T.macia - 0.05, T.macia + 0.3), monteAcucar: S(t, T.cem2 + 0.1, T.confeiteiro + 0.45), desfaz,
      creme: (0.48 * desfaz + 0.06 * S(t, tq1, T.limao)) * (1 - 0.45 * farofa), giro,
      corCreme: '#' + new THREE.Color(COR.creme).lerp(new THREE.Color('#f7e09c'), mexe2).lerp(new THREE.Color('#f6e7c0'), 0.6 * misturouF).getHexString(),
      gemas: [{ x: 0.025, z: 0.012, k: gem(tq1) }, { x: -0.03, z: -0.02, k: gem(tq2) }],
      clara: { x: 0.022, z: 0.01, k: S(t, tq1 + 0.28, tq1 + 0.4) * (1 - mexe2) },
      limao: TD.map((td, i) => ({ x: -0.035 + 0.012 * i, z: 0.03 - 0.02 * i, k: S(t, td + 0.2, td + 0.24) * (1 - mexe2) })),
      farinha: f, farofa: farofa * (1 - bola), bola,
    };
  }

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    bisc.forEach((b) => { b.g.scale.set(1, 1, 1); b.g.rotation.set(0, 0, 0); });
    ovos.forEach((o) => o.set(t, 1e9, [0, 0, 0], [0, 0, 0], [0, 0, 0], 0));
    poAcucar.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]); poFarinha.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    vapor.set([0, 0, 0], 0, t); frio.set([0, 0, 0], 0, t);
    brilho.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    panq.borbulha(t, 0);
    forno.porta_(0); forno.gradeFora(0); forno.calor(t > B.s10 || t < B.s3 ? 0.8 : 0, t); forno.visor(t > B.s10 || t < B.s3 ? '180°' : ''); forno.gira(0, t > B.s10 ? 0.7 : 0); forno.mVidro.opacity = 0.32;
    gel.abrir(0); gel.abrirC(0);
    gor.visible = false;
    maosAb.forEach((m) => { m.visible = false; });
    dedoInd.forEach((d) => { d.visible = false; });
    chef.bracos.forEach((br) => { br.mao.visible = true; });
    chef.expressao('feliz'); chef.cab.sorriso.scale.set(1, 1, 1);
    loteA.set(S(t, B.s11b + 0.2, T.borda + 0.25));
    disco.userData.geada(0);
    pote.visible = true; conteudoPote.visible = t >= B.s14;
    const brilhoPisca = t >= B.s15 ? 1 : 0.55;
    piscas.forEach((p) => p.set(t, brilhoPisca, t >= B.s15 ? S(t, B.s15, B.s15 + 0.5) : 0));
    let cm = null;
    const depois = [];
    // a tigela e os ingredientes ficam na bancada do jeito que estão (do plano dos ingredientes ao da farinha)
    if (t >= B.s3 && t < B.s7) {
      tig.visible = mt.g.visible = true;
      mt.aplicar(estadoTigela(t));
      pratoM.visible = copoD.visible = tAcuc.visible = tFari.visible = vidro.visible = pratoO.visible = true;
      blocoM.visible = t < POUSA_M;
      blocoM.position.set(P_MANT[0], P_MANT[1] + 0.012 + 0.019, P_MANT[2]); blocoM.rotation.set(0, 0.3, 0);
      tAcuc.position.set(...P_ACUC); tAcuc.rotation.set(0, 0, 0); tAcuc.userData.conteudo(1 - S(t, T.cem2 + 0.1, T.confeiteiro + 0.4));
      tFari.position.set(...P_FARI); tFari.rotation.set(0, 0, 0);
      const fk = 1 - PF.reduce((s, [a, b]) => s + S(t, a, b) / 3, 0);
      tFari.userData.conteudo(Math.max(0.0, fk), COR.farinha);
      vidro.position.set(...P_LIM); vidro.rotation.set(0, 0.4, 0);
      espS.visible = true;
      // espátula de silicone descansando na tigela (cabo apoiado na borda de trás)
      poePonto(espS, [-1.1, 0.35, 0], [0, 0.02, 0], add3(TIG, [0.055, mt.nivel + 0.006, 0.05]));
      ovos.forEach((o, i) => { if (t < (i ? tq2 : tq1) - 0.9) o.set(t, 1e9, add3(P_OVO, [i ? -0.022 : 0.022, 0.035, i ? 0.012 : -0.01]), [0, 0, 0], [0, 0, 0], 1); });
    }
    sombra(t < B.s1 ? [1.2, 1.0, -0.4] : t < B.s3 || (t >= B.s13) ? [0.5, 0.95, 0.6] : t < B.s7 ? [-0.4, 0.95, 0.85] : t < B.s8 ? [0.45, 0.95, 0.85]
      : t < B.s9 ? [2.8, 1.05, -0.4] : t < B.s10 ? [-1.22, 0.95, 0.9] : t < B.s11 ? [2.8, 0.4, -0.1] : t < B.s12 ? [1.25, 1.0, -0.6] : [0.42, 0.95, 0.86]);

    const LC = t >= B.s3 && t < B.s7 ? [add3(TIG, [0.15, 0.42, 0.32]), 0.35] : t >= B.s7 && t < B.s8 ? [add3(COMP, [0.1, 0.35, 0.3]), 0.4]
      : t >= B.s9 && t < B.s10 ? [add3(FOLHA, [0.1, 0.4, 0.1]), 0.3] : t >= B.s12 && t < B.s13 ? [add3(GRADE, [0.12, 0.35, 0.35]), 0.4] : t >= B.s14 ? [[CHG[0] + 0.3, 1.7, 1.35], 0.8] : null;
    luzComida.intensity = LC ? LC[1] : 0; if (LC) luzComida.position.set(...LC[0]);
    if (t < B.s1) {
      // ============ GANCHO (close): a assadeira saindo do forno; as estrelas e árvores viraram uma panqueca só
      // (borda rendada escura, gordura borbulhando, fumaça). A mão traz a forminha de estrela e encosta em cima: compara.
      forno.porta_(1); forno.gradeFora(1); forno.calor(0.75, t); forno.visor('180°');
      assG.visible = true; assG.position.set(...RACK_FORA); assG.rotation.set(0, 0, 0);
      panq.g.visible = true; panq.g.position.set(RACK_FORA[0], RACK_FORA[1] + 0.006, RACK_FORA[2]); panq.g.rotation.set(0, 0, 0);
      panq.poca.visible = true; panq.poca.position.set(RACK_FORA[0], RACK_FORA[1] + 0.0068, RACK_FORA[2]);
      if (panq.fn) panq.dobrar(null);
      panq.fnTag = null;
      panq.borbulha(t, 1);
      vapor.set(add3(RACK_FORA, [0, 0.02, -0.03]), 0.7, t, { alt: 0.3, abertura: 0.15, vel: 0.4, tam: 0.02 });
      const entra = S(t, 0.0, 0.6), desce = S(t, 0.6, 1.0), sobe = S(t, T.panqueca - 0.05, T.panqueca + 0.35);
      const yTopo = RACK_FORA[1] + 0.006 + 0.0055;
      const sobre = [RACK_FORA[0] - 0.01 - 0.04 * sobe, yTopo + 0.003 + 0.07 * (1 - desce) + 0.04 * sobe, RACK_FORA[2] + 0.04];
      const pc = mix3(add3(sobre, [0.22, 0.14, 0.22]), sobre, entra);
      pc[1] += 0.003 * Math.sin(t * 7) * desce * (1 - sobe);
      cortE.visible = true; cortE.position.set(...pc); cortE.rotation.set(0, 0.15 * Math.sin(t * 1.7), 0);
      cm = { pos: CH_F, rot: Math.PI, ma: { mundo: local(cortE, cortE.userData.pegaLado) }, semCorpo: true, maoEsc: 0.42 };
      depois.push(() => prende(cortE, 0, cortE.userData.pegaLado));
    } else if (t < B.s2) {
      // ============ GANCHO (plano médio, de gorro): desliza a espátula por baixo e levanta a placa inteira, que dobra
      // mole dos dois lados; no "porra" sacode, e ela encara a câmera
      posa(chef, CHG, 0);
      gor.visible = true;
      assG.visible = true; assG.position.set(...ASS_G); assG.rotation.set(0, 0, 0);
      const yF = ASS_G[1] + 0.006;
      panq.poca.visible = true; panq.poca.position.set(ASS_G[0], yF + 0.0008, ASS_G[2]);
      const entra = S(t, B.s1 + 0.05, T.esparramou - 0.2);
      const ergue = S(t, T.esparramou - 0.1, T.esparramou + 0.55);
      const sac = t > T.porra - 0.05 && t < T.porra + 0.8 ? Math.sin((t - T.porra + 0.05) * 2 * Math.PI * 4) * (1 - S(t, T.porra + 0.3, T.porra + 0.8)) : 0;
      const base = [ASS_G[0], yF + 0.0015, ASS_G[2]];
      const MOSTRA = [CHG[0] + 0.03, 1.27, 0.8];
      let pe = mix3(add3(base, [0.27, 0, 0]), base, entra);
      pe = mix3(pe, MOSTRA, ergue);
      pe[1] += 0.06 * Math.sin(Math.PI * ergue) + 0.022 * sac;
      espV.visible = true; espV.position.set(...pe); espV.rotation.set(0.35 * ergue - 0.08 * sac, 0, 0);
      panq.g.visible = true;
      if (ergue <= 0.001) {
        panq.g.position.set(ASS_G[0], yF + 0.002 * entra, ASS_G[2]); panq.g.rotation.set(0, 0, 0);
        if (panq.fn) panq.dobrar(null);
        panq.fnTag = null;
      } else {
        espV.updateMatrixWorld(true);
        const p0 = local(espV, [0, 0.0015, 0]);
        panq.g.position.set(...p0); panq.g.quaternion.copy(espV.quaternion);
        const dr = 3.2 * ergue + 1.6 * sac * ergue;
        panq.fnTag = null;
        panq.dobrar((x, z) => -dr * Math.max(0, Math.abs(x) - 0.05) ** 2 - 0.7 * dr * Math.max(0, Math.abs(z) - 0.055) ** 2 + 0.002 * ergue * Math.sin(x * 40 + t * 3));
      }
      panq.borbulha(t, 0.6 * (1 - ergue));
      const borda = [ASS_G[0] - 0.255, yF + 0.016, ASS_G[2] + 0.02];
      const larga = S(t, T.esparramou + 0.1, T.esparramou + 0.5);
      cm = { pos: CHG, rot: 0, mb: { mundo: local(espV, espV.userData.pega) }, ma: { mundo: mix3(borda, local(chef.corpo, [-0.3, 0.55, 0.1]), larga) },
        olhar: t < T.porra - 0.15 ? panq.g.position.toArray() : c.pos };
      depois.push(() => {
        prende(espV, 1, espV.userData.pega);
        if (ergue > 0.001) { const p0 = local(espV, [0, 0.0015, 0]); panq.g.position.set(...p0); }
      });
      chef.expressao(t < T.porra - 0.1 ? 'meh' : t < T.toda + 0.2 ? 'susto' : 'meh');
      if (t > T.porra - 0.1 && t < T.porra + 0.6) cm.cabeca = [0, 0.12 * Math.sin((t - T.porra) * 18) * (1 - S(t, T.porra + 0.2, T.porra + 0.6)), 0];
    } else if (t < B.s3) {
      // ============ SÉRIE (sem gesto, 08/12): plano médio, de frente, sorrindo e falando natural; a mão direita
      // acompanha a fala de leve na altura da cintura, a esquerda quase parada; balanço leve do tronco; piscadinha só no
      // olho no nome do prato, com a cabeça inclinando um pouco.
      posa(chef, CHG, 0);
      assG.visible = true; assG.position.set(...ASS_G);
      panq.g.visible = true; panq.g.position.set(ASS_G[0] - 0.01, ASS_G[1] + 0.007, ASS_G[2]); panq.g.rotation.set(0, 0.04, 0);
      panq.poca.visible = true; panq.poca.position.set(ASS_G[0], ASS_G[1] + 0.0068, ASS_G[2]);
      if (!panq.fn || panq.fnTag !== 'caida') { panq.dobrar((x, z) => 0.012 * Math.max(0, Math.abs(x) - 0.12) * Math.sin(z * 30)); panq.fnTag = 'caida'; }
      espV.visible = true; espV.position.set(...add3(ASS_G, [0.33, 0.0013, 0.02])); espV.rotation.set(0, -0.35, 0);
      const fase = t - T.trend;
      const fala = S(t, T.trend - 0.2, T.trend + 0.35) * (1 - S(t, B.s3 - 0.45, B.s3 - 0.05));
      const repB = [0.27, 0.5, 0.12], falaB = [0.21 + 0.02 * Math.sin(fase * 2.3), 0.74 + 0.025 * Math.sin(fase * 3.1 + 0.4) + 0.012 * Math.sin(fase * 7.3), 0.3 + 0.015 * Math.sin(fase * 1.7)];
      const repA = [-0.27, 0.5 + 0.008 * Math.sin(fase * 1.9) * fala, 0.12 + 0.02 * fala];
      const tw = T.bisc1;
      const pisca = t > tw + 0.02 && t < tw + 0.32;
      const inclina = S(t, tw - 0.06, tw + 0.1) * (1 - S(t, tw + 0.36, tw + 0.56));
      cm = { pos: CHG, rot: 0, ma: { local: repA }, mb: { local: mix3(repB, falaB, fala) }, olhar: c.pos,
        tronco: 0.018 * Math.sin(fase * 1.4) * fala, cabZ: 0.03 * Math.sin(fase * 1.1 + 0.6) * fala - 0.175 * inclina,
        cabeca: [0.03 * Math.sin(fase * 2.6) * fala, 0.04 * Math.sin(fase * 0.9) * fala, 0] };
      chef.expressao(pisca ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.set(1.05, 1.05 + 0.08 * Math.max(0, Math.sin(fase * 5.2)) * fala, 1);
    } else if (t < B.s4) {
      // ============ "que vira até presente": os ingredientes na bancada e o pote de presente com laço (brilha)
      cm = null;
      if (t > T.presente - 0.3) brilho.set((i) => add3(POTE, [0.1 * Math.cos(i * 2.4), 0.06 + 0.17 * ((i * 0.37) % 1), 0.09 + 0.05 * Math.sin(i * 2.4)]), S(t, T.presente - 0.3, T.presente + 0.1), t, tela.q, 0.022);
    } else if (t < B.s5) {
      // ============ MANTEIGA MACIA (a mão leva o tablete para a tigela; a espátula afunda: macia) x DERRETIDA (X);
      // AÇÚCAR DE CONFEITEIRO cai da tigelinha (nuvem de pó)
      const M0 = [P_MANT[0], P_MANT[1] + 0.031, P_MANT[2]], M1 = add3(TIG, [0.004, 0.03, 0]);
      if (t < POUSA_M) {
        const pm = arco(t, SAI_M, POUSA_M, M0, M1, 0.1);
        blocoM.visible = true; blocoM.position.set(...pm); blocoM.rotation.set(0, lerp(0.3, 0.25, S(t, SAI_M, POUSA_M)), 0);
      }
      const ma = { mundo: via(t, [[B.s4, ESPERA(CH_MIX, -1)], [SAI_M, add3(M0, [0, 0.026, 0])], [POUSA_M, () => add3(blocoM.visible ? blocoM.position.toArray() : M1, [0, 0.026, 0])], [POUSA_M + 0.08, add3(M1, [0, 0.026, 0])], [POUSA_M + 0.5, ESPERA(CH_MIX, -1)]]) };
      // espátula (mão direita): sai do descanso, afunda na manteiga ("macia") e volta a descansar
      const H_REST = local(espS, [0, 0.16, 0]);
      const REST_E = espS.position.toArray(), ROT_E = espS.rotation.toArray().slice(0, 3);
      const kE = S(t, T.macia - 0.3, T.macia - 0.05) * (1 - S(t, T.nao1 + 0.05, T.nao1 + 0.4));
      const afunda = S(t, T.macia - 0.05, T.macia + 0.25) * (1 - S(t, T.macia + 0.45, T.macia + 0.7));
      if (kE > 0.001) {
        poePonto(espS, [lerp(ROT_E[0], -0.2, kE), lerp(ROT_E[1], 0, kE), 0], [0, 0.0, 0], mix3(add3(REST_E, [0, 0, 0]), add3(TIG, [-0.004, 0.052 - 0.014 * afunda, 0.0]), kE));
      }
      // açúcar (mão direita): tigelinha sobe, inclina sobre a tigela e volta
      const pegaA = S(t, T.com - 0.15, T.cem2 + 0.05) * (1 - S(t, T.confeiteiro + 0.6, B.s5 - 0.08));
      const vira = S(t, T.cem2, T.cem2 + 0.3) * (1 - S(t, T.confeiteiro + 0.45, T.confeiteiro + 0.75));
      const BICO = add3(TIG, [0.045, 0.11, 0.0]);
      tAcuc.position.set(...P_ACUC); tAcuc.rotation.set(0, 0, 0);
      if (pegaA > 0.001) poePonto(tAcuc, [0, 0.6, 1.45 * vira], tAcuc.userData.bico, mix3(add3(P_ACUC, [-0.055, 0.044, 0]), BICO, pegaA));
      poAcucar.set(t, T.cem2 + 0.1, T.confeiteiro + 0.35, () => local(tAcuc, tAcuc.userData.bico), add3(TIG, [0.0, mt.nivel ?? 0.02, 0.0]), 0.55);
      const ESP_H = () => local(espS, [0, 0.16, 0]);
      const ACU_H = () => local(tAcuc, tAcuc.userData.pega);
      const mb = { mundo: via(t, [[B.s4, ESPERA(CH_MIX, 1)], [T.macia - 0.3, H_REST], [T.nao1 + 0.4, ESP_H], [T.nao1 + 0.55, ESP_H], [T.com - 0.15, ACU_H], [B.s5, ACU_H]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > T.com - 0.15) prende(tAcuc, 1, tAcuc.userData.pega);
        else if (kE > 0.001) prende(espS, 1, [0, 0.16, 0]);
        if (t > SAI_M && t < POUSA_M) { const m = chef.mao(0); blocoM.position.set(m.x, m.y - 0.026, m.z); }
      });
      if (t > T.nao1 - 0.2) marca(X1, add3(P_DERR, [0, 0.1, 0.02]), S(t, T.nao1, T.nao1 + 0.3), 0.75);
    } else if (t < B.s6) {
      // ============ MISTURA ATÉ O CREME; OVO (inteiro), GEMA (só a gema) e GOTAS DE LIMÃO; mexe de novo
      const H_REST = local(espS, [0, 0.16, 0]);
      const REST_E = espS.position.toArray(), ROT_E = espS.rotation.toArray().slice(0, 3);
      const ACUC_P = local(tAcuc, tAcuc.userData.pega);
      const m1a = T.mistura + 0.2, m1b = T.creme + 0.35, m2a = T.limao + 0.3, m2b = B.s6 - 0.08;
      const mexe1 = S(t, m1a, m1a + 0.15) * (1 - S(t, m1b, m1b + 0.25));
      const mexe2 = S(t, m2a, m2a + 0.15) * (1 - S(t, m2b - 0.2, m2b));
      const mexendo = Math.max(mexe1, mexe2);
      if (mexendo > 0.001) {
        const a = (t - T.mistura) * 11;
        const alvo = add3(TIG, [0.045 * Math.cos(a) * mexendo, (mt.nivel ?? 0.03) - 0.006, 0.038 * Math.sin(a) * mexendo]);
        poePonto(espS, [lerp(ROT_E[0], -0.35, mexendo), lerp(ROT_E[1], 0, mexendo), 0.2 * Math.sin(a) * mexendo], [0, 0.0, 0], mix3(REST_E, alvo, mexendo));
      }
      const ESP_H = () => local(espS, [0, 0.16, 0]);
      // ovos: a mão direita pega no pratinho, leva sobre a tigela e quebra (o 2º solta só a gema)
      const acima = [add3(TIG, [0.04, 0.12, 0.01]), add3(TIG, [-0.02, 0.12, -0.01])];
      const e0 = [m1b + 0.35, tq1 - 0.08], e1 = [tq1 + 0.4, tq2 - 0.08];
      const posOvo = (i) => (tt) => arco(tt, (i ? e1 : e0)[0], (i ? e1 : e0)[1], add3(P_OVO, [i ? -0.022 : 0.022, 0.035, i ? 0.012 : -0.01]), acima[i], 0.06);
      ovos.forEach((o, i) => {
        o.set(t, i ? tq2 : tq1, posOvo(i), acima[i], add3(TIG, [i ? -0.03 : 0.025, (mt.nivel ?? 0.03), i ? -0.02 : 0.012]), 1);
        if (i === 1) o.clara.visible = false;
      });
      const ovoMao = (i, tt) => add3(posOvo(i)(Math.min(tt, (i ? e1 : e0)[1])), [0.026, 0.01, 0]);
      const mb = { mundo: via(t, [[B.s5, ACUC_P], [m1a, H_REST], [m1b + 0.25, ESP_H], [e0[0], () => ovoMao(0, e0[0])], [tq1 + 0.02, () => ovoMao(0, t)],
        [e1[0], () => ovoMao(1, e1[0])], [tq2 + 0.02, () => ovoMao(1, t)], [tq2 + 0.1, () => ovoMao(1, tq2)], [m2a, H_REST], [B.s6, ESP_H]]) };
      // limão (mão esquerda): vidrinho vira de cabeça pra baixo, três gotas
      const pegaL = S(t, T.gotas - 0.45, T.gotas - 0.15) * (1 - S(t, T.limao + 0.1, T.limao + 0.5));
      const viraL = S(t, T.gotas - 0.15, T.gotas + 0.08) * (1 - S(t, T.essencia + 0.35, T.limao + 0.1));
      const BICO_L = add3(TIG, [-0.035, 0.15, 0.02]);
      vidro.position.set(...P_LIM); vidro.rotation.set(0, 0.4, 0);
      if (pegaL > 0.001) {
        const ergue = add3(P_LIM, [0.02, 0.09, 0]);
        poePonto(vidro, [0, 0.4, -2.5 * viraL], vidro.userData.bico, mix3(mix3(add3(P_LIM, [0, 0.07 * 1.3, 0]), ergue, pegaL), BICO_L, viraL));
        if (vidro.position.y < P_LIM[1]) vidro.position.y = P_LIM[1];
      }
      const LIM_H = () => local(vidro, vidro.userData.pega);
      const ma = { mundo: via(t, [[B.s5, ESPERA(CH_MIX, -1)], [T.gotas - 0.75, ESPERA(CH_MIX, -1)], [T.gotas - 0.45, LIM_H], [T.limao + 0.5, LIM_H], [T.limao + 0.85, ESPERA(CH_MIX, -1)]]) };
      gotas.forEach((g, i) => {
        const u = t - TD[i];
        g.visible = u > 0 && u < 0.2;
        if (g.visible) { const b = local(vidro, vidro.userData.bico); g.position.set(b[0], b[1] - 0.01 - 0.5 * 5.5 * u * u, b[2]); }
      });
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (mexendo > 0.001 || (t > m1a - 0.05 && t < m1b + 0.25) || t > m2a) prende(espS, 1, [0, 0.16, 0]);
        if (t > T.gotas - 0.45 && t < T.limao + 0.5) prende(vidro, 0, vidro.userData.pega);
      });
    } else if (t < B.s7) {
      // ============ 250 g DE FARINHA aos poucos (três despejos), a espátula dobra e a massa junta lisa
      const H_REST = local(espS, [0, 0.16, 0]);
      const REST_E = espS.position.toArray(), ROT_E = espS.rotation.toArray().slice(0, 3);
      const pegaF = S(t, B.s6 + 0.4, PF[0][0] - 0.25) * (1 - S(t, PF[2][1] + 0.2, PF[2][1] + 0.6));
      const BICO_F = add3(TIG, [-0.05, 0.16, -0.01]);
      const viraF = Math.max(...PF.map(([a, b]) => S(t, a - 0.12, a + 0.08) * (1 - S(t, b, b + 0.2))));
      tFari.position.set(...P_FARI); tFari.rotation.set(0, 0, 0);
      if (pegaF > 0.001) poePonto(tFari, [0, 2.35, 1.45 * viraF], tFari.userData.bico, mix3(add3(P_FARI, [0.053, 0.044, 0.053]), mix3(add3(BICO_F, [-0.03, -0.03, -0.03]), BICO_F, viraF), pegaF));
      const FAR_H = () => local(tFari, tFari.userData.pega);
      const ma = { mundo: via(t, [[B.s6, ESPERA(CH_MIX, -1)], [B.s6 + 0.4, FAR_H], [PF[2][1] + 0.6, FAR_H], [PF[2][1] + 0.95, ESPERA(CH_MIX, -1)]]) };
      PF.forEach(([a, b]) => { if (t > a - 0.05 && t < b + 0.4) poFarinha.set(t, a, b, () => local(tFari, tFari.userData.bico), add3(TIG, [0, (mt.nivel ?? 0.03), 0]), 1.1); });
      // espátula (mão direita): dobra depois de cada despejo e mistura no fim
      const dob = [[PF[0][1] + 0.05, PF[1][0] - 0.05], [PF[1][1] + 0.05, PF[2][0] - 0.05], [PF[2][1] + 0.05, B.s7 - 0.2]];
      const ativa = Math.max(...dob.map(([a, b]) => S(t, a, a + 0.15) * (1 - S(t, b - 0.12, b))));
      if (ativa > 0.001) {
        const a = (t - B.s6) * 10;
        const alvo = add3(TIG, [0.05 * Math.cos(a) * ativa, (mt.nivel ?? 0.03) + (mt.bola.visible ? 0.02 : 0), 0.04 * Math.sin(a) * ativa]);
        poePonto(espS, [lerp(ROT_E[0], -0.35, ativa), lerp(ROT_E[1], 0, ativa), 0.25 * Math.sin(a) * ativa], [0, 0.0, 0], mix3(REST_E, alvo, ativa));
      }
      const ESP_H = () => local(espS, [0, 0.16, 0]);
      const mb = { mundo: via(t, [[B.s6, H_REST], [PF[0][1] - 0.05, H_REST], [B.s7, ESP_H]]) };
      cm = { pos: CH_MIX, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (t > B.s6 + 0.4 && t < PF[2][1] + 0.6) prende(tFari, 0, tFari.userData.pega);
        if (t > PF[0][1] - 0.05) prende(espS, 1, [0, 0.16, 0]);
      });
      if (t > T.juntar + 0.2) marca(OK1, add3(TIG, [0.12, 0.12, 0.08]), S(t, T.juntar + 0.3, T.juntar + 0.6), 0.6);
    } else if (t < B.s8) {
      // ============ SEM FERMENTO: a lata ganha um X e a mão tira ela de cena; a estrela COM fermento esparrama, a SEM fica reta
      assC.visible = true; assC.position.set(...COMP);
      const yC = COMP[1] + 0.006;
      estReta.g.visible = true; estReta.g.position.set(COMP[0] + 0.072, yC, COMP[2]); estReta.g.rotation.set(0, 0.1, 0);
      estMole.g.visible = true; estMole.g.position.set(COMP[0] - 0.072, yC, COMP[2]); estMole.g.rotation.set(0, -0.15, 0);
      estMole.set(S(t, T.estrela2 - 0.05, T.esparramar + 0.55));
      const LATA0 = add3(COMP, [-0.02, 0, 0.17]);
      const empurra = S(t, T.naoVai + 0.05, T.naoVai + 0.55);
      lata.visible = empurra < 0.999;
      const lp = add3(LATA0, [0.36 * empurra * empurra, 0, 0.02 * empurra]);
      lata.position.set(...lp); lata.rotation.set(0, 0.3, 0);
      const CHC = [COMP[0] + 0.62, 0, 0.98];
      posa(chef, CHC, -Math.PI / 2);
      const FORA = local(chef.corpo, [0.2, 1.0, -0.1]);
      const maoL = add3(lp, [0.045, 0.045, 0.0]);
      const mb = { mundo: via(t, [[B.s7, FORA], [T.fermento - 0.25, FORA], [T.naoVai - 0.05, () => maoL], [T.naoVai + 0.55, () => maoL], [T.naoVai + 0.9, FORA]]) };
      cm = { pos: CHC, rot: -Math.PI / 2, mb, semCorpo: true, maoEsc: 0.45 };
      if (t > T.fermento - 0.1 && empurra < 0.6) marca(X2, add3(lp, [0, 0.13, 0.02]), S(t, T.fermento, T.fermento + 0.3) * (1 - S(t, T.naoVai + 0.15, T.naoVai + 0.4)), 0.8);
      if (t > T.esparramar - 0.1) {
        marca(X1, add3(COMP, [-0.072, 0.05, 0.065]), S(t, T.esparramar + 0.3, T.esparramar + 0.6), 0.42);
        marca(OK1, add3(COMP, [0.075, 0.05, 0.06]), S(t, T.esparramar + 0.4, T.esparramar + 0.7), 0.38);
      }
    } else if (t < B.s9) {
      // ============ GELADEIRA (câmera de dentro): ela põe o disco de massa no plástico na prateleira; 30 min; a massa gela
      posa(chef, CH_GEL, Math.PI, 0.1 * S(t, B.s8, T.plastico + 0.3) * (1 - S(t, T.trinta + 0.2, T.minutos + 0.5)));
      gel.abrir(0.72);
      const PRAT = [GEL[0] - 0.02, GEL[1] + 0.956 * GS + 0.001, -0.4];
      const pousa = S(t, B.s8 + 0.05, T.plastico + 0.75);
      const solta = S(t, T.plastico + 0.8, T.trinta + 0.1);
      const D0 = local(chef.corpo, [0, 0.88, 0.42]);
      const pd = pousa < 1 ? arco(t, B.s8 + 0.05, T.plastico + 0.75, [D0[0], D0[1], D0[2]], PRAT, 0.05) : PRAT;
      disco.visible = true; disco.position.set(...pd); disco.rotation.set(0, 0.3, 0);
      disco.userData.geada(S(t, T.geladeira, T.formato + 0.3));
      const ladoD = (s) => add3(disco.position.toArray(), [s * 0.09, 0.018, 0.0]);
      const maoRep = (s) => local(chef.corpo, [s * 0.3, 0.55, 0.1]);
      cm = { pos: CH_GEL, rot: Math.PI, ma: { mundo: mix3(ladoD(1), maoRep(-1), solta) }, mb: { mundo: mix3(ladoD(-1), maoRep(1), solta) }, olhar: t < T.trinta ? disco.position.toArray() : c.pos };
      cm.incl = chef.corpo.rotation.x;
      frio.set(add3(PRAT, [0, -0.01, 0.1]), 0.6 * S(t, B.s8, B.s8 + 0.4), t, { alt: 0.12, abertura: 0.2, vel: 0.22, tam: 0.025, deriva: [0, 0.25] });
      chef.expressao(t > T.fria - 0.1 && t < T.fria + 0.25 ? 'pisca' : 'feliz');
    } else if (t < B.s10) {
      // ============ ABRE COM 0,5 cm (rolo sobre as guias), CORTA (estrela e árvore) e põe na assadeira com UM DEDO entre eles
      const yB = TOPO;
      farinhaBanc.visible = true; farinhaBanc.position.set(FOLHA[0], yB + 0.0006, FOLHA[2]); farinhaBanc.scale.set(0.17, 1, 0.2);
      guias.forEach((g, i) => { g.visible = true; g.position.set(FOLHA[0] + (i ? 0.13 : -0.13), yB, FOLHA[2]); });
      ass.visible = true; ass.position.set(...ASS);
      const abre = S(t, B.s9 + 0.1, T.corta - 0.35);
      const furo1 = T.corta + 0.42, furo2 = T.deixa - 0.08;
      const fi = t < furo1 ? 0 : t < furo2 ? 1 : 2;
      const fo = folhas[fi]; fo.visible = true;
      fo.position.set(FOLHA[0], yB, FOLHA[2]);
      fo.scale.set(lerp(0.64, 1, abre), lerp(4, 1, abre), lerp(0.5, 1, abre));
      // rolo: duas idas e uma volta, apoiado nas guias
      const golpe = (t - (B.s9 + 0.1)) / (T.corta - 0.45 - B.s9);
      const zr = FOLHA[2] + 0.09 * Math.sin(Math.PI * 2 * 1.25 * clamp(golpe)) ;
      const sai = S(t, T.corta - 0.4, T.corta - 0.05);
      const espAtual = 0.008 * lerp(4, 1, abre);
      const zRolo = lerp(zr, FOLHA[2] + 0.2, sai);
      rl.visible = true; rl.position.set(FOLHA[0], yB + Math.max(espAtual, 0.008) + 0.022, zRolo); rl.rotation.set(zRolo / 0.022, 0, 0);
      const naRolo = sai < 0.95;
      // cortadores e biscoitos
      const SA = add3(FOLHA, [-0.055, 0, -0.07]), SB = add3(FOLHA, [0.055, 0, 0.07]);
      const V1p = add3(ASS, [VAGAS[ORD[0]][0], 0.006, VAGAS[ORD[0]][1]]), V2p = add3(ASS, [VAGAS[ORD[1]][0], 0.006, VAGAS[ORD[1]][1]]);
      const REP_E = add3(FOLHA, [0.2, 0, 0.08]), REP_A = add3(FOLHA, [-0.2, 0, 0.1]);
      const caminho = (t0, REP, S0, VAGA) => {
        // pega (t0..t0+.25), sobre o corte (..+.45), desce (..+.6), sobe com o biscoito (..+.75), leva (..+1.05), desce na vaga (..+1.15), sobe e volta
        const k = [t0, t0 + 0.25, t0 + 0.42, t0 + 0.56, t0 + 0.72, t0 + 1.02, t0 + 1.14, t0 + 1.4];
        const alto = 0.07;
        let p, comB = false;
        if (t < k[0]) p = REP;
        else if (t < k[2]) p = arco(t, k[0], k[2], REP, add3(S0, [0, alto, 0]), 0.05);
        else if (t < k[3]) p = add3(S0, [0, alto * (1 - S(t, k[2], k[3])) + 0.0005, 0]);
        else if (t < k[4]) { p = add3(S0, [0, alto * S(t, k[3], k[4]), 0]); comB = true; }
        else if (t < k[5]) { p = arco(t, k[4], k[5], add3(S0, [0, alto, 0]), add3(VAGA, [0, alto * 0.6, 0]), 0.03); comB = true; }
        else if (t < k[6]) { p = add3(VAGA, [0, alto * 0.6 * (1 - S(t, k[5], k[6])), 0]); comB = true; }
        else p = arco(t, k[6] + 0.02, k[7] + 0.15, add3(VAGA, [0, 0.005, 0]), REP, 0.06);
        return { p, comB, fora: t >= k[7] + 0.15, solto: t >= k[6] };
      };
      const cE = caminho(T.corta - 0.18, REP_E, SA, V1p);
      const cA = caminho(T.forminha + 0.12, REP_A, SB, V2p);
      cortE.visible = true; cortE.position.set(...cE.p); cortE.rotation.set(0, 0, 0);
      cortA.visible = true; cortA.position.set(...cA.p); cortA.rotation.set(0, 0, 0);
      const bE = bisc[ORD[0]], bA = bisc[ORD[1]];
      if (t > furo1 - 0.01) { bE.g.visible = true; bE.g.position.set(...(cE.solto ? V1p : add3(cE.p, [0, 0.0005, 0]))); }
      if (t > furo2 - 0.01) { bA.g.visible = true; bA.g.position.set(...(cA.solto ? V2p : add3(cA.p, [0, 0.0005, 0]))); }
      // mãos: rolo (as duas), depois direita = estrela, esquerda = árvore; depois o dedo entre os dois
      let ma, mb;
      if (naRolo) { ma = { mundo: local(rl, rl.userData.pegas[0]) }; mb = { mundo: local(rl, rl.userData.pegas[1]) }; }
      else {
        mb = { mundo: t < T.corta - 0.18 ? mix3(local(rl, rl.userData.pegas[1]), add3(REP_E, [0, 0.03, 0]), S(t, T.corta - 0.4, T.corta - 0.18)) : add3(cE.p, [0, 0.03, 0]) };
        ma = { mundo: t < T.forminha + 0.12 ? mix3(local(rl, rl.userData.pegas[0]), add3(REP_A, [0, 0.03, 0]), S(t, T.corta - 0.4, T.forminha + 0.12)) : add3(cA.p, [0, 0.03, 0]) };
        if (cE.fora) mb = { mundo: mix3(add3(cE.p, [0, 0.03, 0]), ESPERA(CH_ROL, 1), S(t, T.corta - 0.18 + 1.55, T.corta - 0.18 + 1.9)) };
        if (cA.fora) ma = { mundo: mix3(add3(cA.p, [0, 0.03, 0]), ESPERA(CH_ROL, -1), S(t, T.forminha + 0.12 + 1.55, T.forminha + 0.12 + 1.9)) };
      }
      // dedo entre os dois (mão direita)
      const dedoK = S(t, T.dedo - 0.35, T.dedo) * (1 - S(t, B.s10 - 0.35, B.s10));
      const MEIO_V = mix3(V1p, V2p, 0.5);
      if (dedoK > 0.001) { mb = { mundo: mix3(ESPERA(CH_ROL, 1), add3(MEIO_V, [0.01, 0.07, -0.05]), dedoK) }; depois.push(() => apontaDedo(1, add3(MEIO_V, [0, 0.0, 0.0]), dedoK)); }
      cm = { pos: CH_ROL, rot: 0, ma, mb, semCorpo: true, maoEsc: 0.45, fino: 0.42 };
      depois.push(() => {
        if (naRolo) { /* o rolo segue as mãos */ }
        if (!cE.fora && t > T.corta - 0.18) { const m = chef.mao(1); cortE.position.set(m.x, m.y - 0.03, m.z); if (cE.comB && !cE.solto) bE.g.position.set(m.x, m.y - 0.03 + 0.0005, m.z); }
        if (!cA.fora && t > T.forminha + 0.12) { const m = chef.mao(0); cortA.position.set(m.x, m.y - 0.03, m.z); if (cA.comB && !cA.solto) bA.g.position.set(m.x, m.y - 0.03 + 0.0005, m.z); }
      });
      if (dedoK > 0.01) { seta.visible = true; seta.position.set(MEIO_V[0], MEIO_V[1] + 0.02, MEIO_V[2]); seta.quaternion.copy(tela.q); seta.scale.setScalar(Math.max(0.001, 0.9 * S(t, T.dedo, T.dedo + 0.25))); }
    } else if (t < B.s11) {
      // ============ CONGELADOR (gaveta de baixo): ela desce a assadeira cheia (12 crus) para dentro; vapor frio; fecha
      gel.abrirC(1);
      const F0 = gel.fundoGaveta();
      const desce = S(t, T.uns1 - 0.35, T.congelador + 0.05);
      const solta = S(t, T.congelador + 0.12, T.congelador + 0.6);
      const A0 = add3(F0, [0, 0.3, 0.2]);
      let pa = mix3(A0, add3(F0, [0, 0.002, 0]), desce);
      pa[1] += 0.004 * Math.sin(t * 5) * (1 - desce);
      if (desce >= 1) pa = add3(F0, [0, 0.002, 0]);
      ass.visible = true; ass.position.set(...pa); ass.rotation.set(0, 0, 0);
      bisc.forEach((b, i) => { b.g.visible = true; b.g.position.set(pa[0] + VAGAS[i][0], pa[1] + 0.006, pa[2] + VAGAS[i][1]); b.g.rotation.set(0, VAGAS[i][2], 0); });
      const CHZ = [GEL[0], 0, 0.78];
      const incl = 0.55;
      const alca = (s) => add3(pa, [s * 0.262, 0.02, 0]);
      // as mãos soltam e saem pelos lados (por onde entraram)
      const sai = (s) => add3(alca(s), [s * 0.4, 0.3, 0.35]);
      cm = { pos: CHZ, rot: Math.PI, incl, semCorpo: true, maoEsc: 0.5,
        ma: { mundo: mix3(alca(1), sai(1), solta) }, mb: { mundo: mix3(alca(-1), sai(-1), solta) } };
      // geada: os biscoitos firmam no frio (brilhinhos e vapor gelado)
      const gela = S(t, T.congelador + 0.3, B.s11 - 0.1);
      brilho.set((i) => add3(pa, [VAGAS[i % 12][0] + 0.02 * Math.sin(i * 2.1), 0.02, VAGAS[i % 12][1] + 0.02 * Math.cos(i * 1.7)]), gela, t, tela.q, 0.02);
      frio.set(add3(F0, [0, 0.05, 0.05]), 0.75, t, { alt: 0.22, abertura: 0.25, vel: 0.3, tam: 0.03 });
    } else if (t < B.s11b) {
      // ============ FORNO 180 °C (de fora): a porta de vidro mostra o forno aceso; ela gira o botão; o visor marca 180°
      forno.calor(1, t); forno.visor('180°'); forno.mVidro.opacity = 0.16;
      const gira = S(t, B.s11 + 0.1, T.oitenta + 0.2);
      forno.gira(0, 0.3 + 0.5 * gira);
      ass.visible = true; ass.position.set(...RACK_DENTRO);
      bisc.forEach((b, i) => { b.g.visible = true; b.g.position.set(RACK_DENTRO[0] + VAGAS[i][0], RACK_DENTRO[1] + 0.006, RACK_DENTRO[2] + VAGAS[i][1]); b.g.rotation.set(0, VAGAS[i][2], 0); });
      const BOT = fornoW([0.305, 0.2, 0.3]);
      const chega = S(t, B.s11, B.s11 + 0.25) * (1 - S(t, T.graus + 0.1, T.graus + 0.45));
      const CHF2 = [FORNO[0] + 0.75, 0, -0.1];
      cm = { pos: CHF2, rot: -Math.PI / 2, semCorpo: true, maoEsc: 0.5, mb: { mundo: mix3(add3(BOT, [0.25, 0.15, 0.3]), add3(BOT, [0.0, 0.0, 0.035]), chega) } };
    } else if (t < B.s12) {
      // ============ DE DENTRO DO FORNO: as bordas douram, as estrelas continuam estrelas; 10 min
      forno.calor(1, t); forno.visor('180°');
      ass.visible = true; ass.position.set(...RACK_DENTRO);
      const cresce = S(t, B.s11b + 0.3, T.borda);
      bisc.forEach((b, i) => { b.g.visible = true; b.g.position.set(RACK_DENTRO[0] + VAGAS[i][0], RACK_DENTRO[1] + 0.006, RACK_DENTRO[2] + VAGAS[i][1]); b.g.rotation.set(0, VAGAS[i][2], 0); b.g.scale.set(1, 1 + 0.12 * cresce, 1); });
      
      if (t > T.borda - 0.1) marca(OK1, add3(RACK_DENTRO, [VAGAS[5][0] + 0.055, 0.05, VAGAS[5][1] + 0.03]), S(t, T.borda, T.borda + 0.3), 0.35);
    } else if (t < B.s13) {
      // ============ GRADE DE ESFRIAR: os biscoitos dourados soltam vapor que vai sumindo; DECORA FRIO
      grd.visible = true; grd.position.set(...GRADE);
      const yG = GRADE[1] + grd.userData.topo;
      bisc.forEach((b, i) => { b.g.visible = true; b.g.position.set(GRADE[0] + VAGAS[i][0] * 0.92, yG, GRADE[2] + VAGAS[i][1] * 0.95); b.g.rotation.set(0, VAGAS[i][2] + 0.1 * ruido(i, 7), 0); b.g.scale.set(1, 1.12, 1); });
      const esfria = S(t, B.s12, T.antes + 0.2);
      vapor.set(add3(GRADE, [0, 0.02, 0]), 0.8 * (1 - esfria), t, { alt: 0.28, abertura: 0.18, vel: 0.4, tam: 0.03 });
      if (t > T.decorar - 0.1) marca(OK1, add3(GRADE, [0.17, 0.07, 0.13]), S(t, T.decorar, T.decorar + 0.3), 0.55);
    } else if (t < B.s14) {
      // ============ MASSA CRUA NÃO SE PROVA: a mão esquerda belisca a massa e leva à boca; a direita dá um tapinha; dedo
      posa(chef, CHG, 0);
      const PS = [CHG[0] - 0.02, TOPO, 0.8];
      tSobra.visible = true; tSobra.position.set(...PS);
      const vai = S(t, B.s13 + 0.05, T.crua - 0.05), boca = S(t, T.crua - 0.05, T.naoSe - 0.05);
      const tapa = T.naoSe + 0.02;
      const leva = vai < 1 ? mix3(local(chef.corpo, [-0.3, 0.55, 0.1]), add3(PS, [-0.01, 0.05, 0]), vai) : mix3(add3(PS, [-0.01, 0.05, 0]), local(chef.corpo, [-0.06, 1.1, 0.34]), boca);
      const pulo = S(t, tapa, tapa + 0.12);
      const caiMao = mix3(leva, local(chef.corpo, [-0.34, 0.8, 0.3]), S(t, tapa, tapa + 0.25));
      const MA = t < tapa ? leva : mix3(caiMao, local(chef.corpo, [-0.3, 0.55, 0.1]), S(t, tapa + 0.5, tapa + 1.0));
      // o pedacinho: belisca, sobe, cai de volta na tigela no tapa
      const pega = vai >= 1 && t < tapa;
      const p0 = add3(PS, [-0.01, 0.045, 0]);
      if (t > T.crua - 0.1) {
        pedaco.visible = true;
        if (t < tapa) pedaco.position.set(...add3(t < T.crua - 0.05 ? p0 : MA, [0.01, -0.012, 0.02]));
        else {
          const u = clamp((t - tapa) / 0.45);
          const de = add3(leva, [0.01, -0.012, 0.02]);
          pedaco.position.set(lerp(de[0], PS[0], u), lerp(de[1], PS[1] + 0.05, u) + 0.12 * Math.sin(Math.PI * u) * (1 - u), lerp(de[2], PS[2], u));
          if (u >= 1) pedaco.visible = false;
        }
      }
      // tapa: a mão direita vem rápida no punho esquerdo
      const mbT = S(t, tapa - 0.3, tapa) * (1 - S(t, tapa + 0.15, tapa + 0.45));
      const dedo = S(t, T.farinha2 - 0.2, T.farinha2 + 0.1) * (1 - S(t, B.s14 - 0.35, B.s14 - 0.05));
      const DEDO = local(chef.corpo, [0.24, 1.12 + 0.01 * Math.sin(t * 5), 0.42]);
      let mb = { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.1]), add3(leva, [0.05, 0.02, 0.02]), mbT) };
      if (dedo > 0.001) mb = { mundo: mix3(local(chef.corpo, [0.3, 0.55, 0.1]), add3(DEDO, [0.03 * Math.sin((t - T.farinha2) * 13) * dedo, 0, 0]), dedo) };
      cm = { pos: CHG, rot: 0, ma: { mundo: MA }, mb, olhar: t < tapa ? (pega ? MA : PS) : c.pos };
      if (dedo > 0.05) depois.push(() => apontaDedo(1, local(chef.corpo, [0.24, 1.9, 0.5]), dedo));
      chef.expressao(t < tapa ? 'feliz' : t < tapa + 0.5 ? 'susto' : 'meh');
      if (t > tapa && t < tapa + 0.6) cm.cabeca = [0, 0.1 * Math.sin((t - tapa) * 20) * (1 - S(t, tapa + 0.2, tapa + 0.6)), 0];
      if (pulo > 0 && pulo < 1) { /* o tapa */ }
    } else {
      // ============ FECHO (de gorro): apresenta o prato de biscoitos decorados; BISCOITO AMANTEIGADO; FALTAM 13 e aponta
      posa(chef, CHG, 0);
      gor.visible = true;
      prato.visible = true;
      const l0 = B.s14, l1 = l0 + 0.6, b0 = B.s15 - 0.02, b1 = b0 + 0.5;
      const MOSTRA = add3(CHG, [0.02, 1.33, 0.74]);
      const MESA = [CHG[0] + 0.12, TOPO + 0.001, 0.82];
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pp = mix3(MESA, MOSTRA, sobe);
      pp[1] += 0.008 * Math.sin((t - l1) * 3) * sobe;
      prato.position.set(...pp); prato.rotation.set(0.72 * sobe, 0, 0);
      prato.updateMatrixWorld(true);
      const bordaE = local(prato, [-0.15, 0.025, 0.0]), bordaD = local(prato, [0.15, 0.025, 0.0]);
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const REP_A = local(chef.corpo, [-0.3, 0.55, 0.1]);
      const aponta = S(t, b1 + 0.15, b1 + 0.6);
      const DEDO = local(chef.corpo, [0.3, 1.12 + 0.012 * Math.sin(t * 6), 0.45]);
      cm = { pos: CHG, rot: 0, olhar: t < l0 + 0.1 ? MESA : c.pos,
        ma: { mundo: segura ? bordaE : mix3(bordaE, REP_A, solta) }, mb: { mundo: segura ? bordaD : mix3(bordaD, DEDO, aponta) } };
      if (aponta > 0.05) depois.push(() => apontaDedo(1, local(chef.corpo, [1.4, 1.5, 0.75]), aponta));
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      chef.expressao(t > T.treze && t < T.treze + 0.25 ? 'pisca' : 'feliz');
      if (t > B.s15) cm.cabeca = [0, 0.08 * Math.sin((t - B.s15) * 2.5), 0];
    }

    // piscada normal (olhos abertos com piscadas curtas), menos na frase da série
    const c0 = chef.cab;
    if (!(t > T.bisc1 - 0.5 && t < T.bisc1 + 0.8) && c0.olhoE.visible && c0.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { c0.olhoE.scale.y = 0.12; c0.olhoD.scale.y = 0.12; }
    // pessoa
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
    // série: entra grande no alto e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.bisc1 - 0.1, T.bisc1 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    // medidas (uma por vez, entre 11% e 30% da altura)
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.84, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.3); if (k > 0 && m.userData.set) m.userData.set(linhasEm(t, linhasT)); return k; };
    PL(plMant, T.manteiga - 0.15, B.s5 - 0.3, [T.manteiga - 0.1, T.nao1 - 0.1, T.cem2 - 0.1], 0.225, 0.86);
    PL(plOvo, T.ovo - 0.15, B.s6 - 0.3, [T.ovo - 0.1, T.gotas - 0.15], 0.215, 0.86);
    PL(plFar, T.duzentos - 0.1, B.s7 - 0.3, [T.duzentos - 0.05, T.aos - 0.1], 0.21, 0.72);
    PL(plFerm, T.fermento - 0.1, B.s8 - 0.3, [], 0.2, 0.74);
    const kg = PL(plGel, T.trinta - 0.15, B.s9 - 0.3, [], 0.145, 0.6, 0.6);
    const kr = tela.janela(rel.g, t, T.trinta - 0.15, B.s9 - 0.3, 0.86, 0.245, 0.17, 0.4, 0.4);
    if (kr > 0) rel.set(9 + 0.5 * S(t, T.trinta, T.formato + 0.4), (t * 40) % 60);
    PL(plCm, T.meio - 0.15, B.s10 - 0.3, [T.meio - 0.1, T.deixa - 0.1], 0.2, 0.74);
    PL(plForno, T.cento - 0.1, B.s12 - 0.3, [], 0.2, 0.78);
    const kt = S(t, T.uns2 - 0.05, T.uns2 + 0.25) * (1 - S(t, B.s12 - 0.4, B.s12 - 0.15));
    timer.g.visible = kt > 0.01;
    if (timer.g.visible) { const s = Math.round(600 * S(t, T.uns2, T.borda + 0.2)); timer.set(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, s >= 600); tela.pin(timer.g, 0.8, 0.31, 0.26, 0.27, 0.3, kt); }
    PL(plDecora, T.todinho - 0.1, B.s13 - 0.3, [], 0.2, 0.66);
    PL(plCrua, T.prova - 0.15, B.s14 - 0.3, [], 0.17, 0.74);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.215, 0.66, plNome.userData.larg, 0.3);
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
    { texto: 'COM FERMENTO', de: T.ele - 0.1, ate: B.s8 - 0.2, alvo: add3(COMP, [-0.02, 0.02, -0.13]), deslocY: 0 },
    { texto: 'SEM FERMENTO', de: T.ele - 0.1, ate: B.s8 - 0.2, alvo: add3(COMP, [0.025, 0.0, 0.14]), deslocY: 0 },
  ];
  return { camera, atualizar, rotulos };
}
