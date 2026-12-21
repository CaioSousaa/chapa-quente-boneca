// Culinária, Ep. 71: Natal 1/20, salpicão de frango (receita; série "20 receitas até o Natal"). Vídeo 100% 3D.
// Gancho na mesa da ceia: a colher de servir levanta batata palha murcha pingando de uma travessa de "sopa de maionese";
// a Cozinheira, de gorro de Papai Noel por cima do chapéu de chef, solta a colher (plop) e aponta: "seu inútil".
// Frase da série na cozinha: plano médio de frente, as mãos abrem com as palmas para fora (🫸🏻 🫷🏻), piscadinha, e a placa
// "🎄 1/20 · TREND 20 RECEITAS ATÉ O NATAL" entra com sininho e vai para o canto (fica até o fim).
// Receita: peito na água com meia cebola e dois louros; ferveu, fogo baixo (a mão vira o botão), 20 min no cronômetro;
// parte no meio (nada rosado), desfia morno com dois garfos; tigela na geladeira; flash do frango quente no pote (X);
// cenoura no ralador plano, lata de milho escorrida; maionese, creme de leite, cheiro-verde, sal e pimenta por cima;
// mistura; travessa na geladeira (1 H); a maionese de pote com auréola, a travessa esquecida no sol com bactérias;
// ampulheta 2 H que vira 1 H no calor; batata palha em chuva crocante (flash da murcha, X); fecho com o gorro,
// SALPICÃO DE FRANGO num bloco só e FALTAM 19, ela aponta para o lado do botão de seguir.
// Regras: sem moldura/inset; nos closes só o braço fino entra; objetos presos à mão já resolvida; legenda a 80%;
// placas entre 11% e 30% da altura; selo 1/20 no canto de cima; pisca-pisca fixo no cenário.
import { THREE, mat, malha } from 'lowpoly';
import { pop, clamp, lerp, entre, elastico } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, folhaLouro, cronometro, solzinho } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { pilula, Geladeira, mesa } from './pecas54.js';
import { ilha, tabua, tigela } from './pecas55.js';
import { Panela56 } from './pecas56.js';
import { Tiras } from './pecas57.js';
import { xicara } from './pecas58.js';
import { Bits, Peito, pacotePalha } from './pecas65.js';
import { Bacteria } from './gente54.js';
import {
  COR, vestirGorro, maoAberta, maoAponta, PiscaPisca, Cobertura, colherServir, Pendurados, poteMaionese, aureola, raladorPlano, cenoura,
  lataMilho, meiaCebola, Ampulheta, Termometro, vinheta, sininho, placaSerie, Fogo, placaTexto, TigelaFunda, GEO_MONTE, raminhoSalsa, guardanapo, bolaNatal,
} from './pecas71.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['boiando', 'rosado', 'morno', 'nunca', 'fino', 'vilã', 'perigo', 'máximo', 'servir', 'dezenove'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    boiando: q('boiando'), isso: q('Isso'), sopa: q('sopa'), seu: q('seu'), inutil: q('inútil'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), hoje: q('hoje'), salp1: q('salpicão', 2),
    um: q('Um peito'), agua: q('água'), cebola: q('cebola'), duas1: q('duas folhas'), louro: q('louro'),
    ferveu: q('Ferveu'), fogo: q('fogo baixo'), vinte2: q('vinte minutos'),
    parte: q('Parte'), nada: q('nada'), desfia: q('Desfia'), garfos: q('garfos'),
    e: q('E vai'), frango2: q('Frango quente'), nunca: q('nunca'),
    rala: q('Rala'), escorre: q('escorre'), milho: q('milho'),
    molho: q('Molho'), meia2: q('meia xícara'), meia3: q('meia de creme'), duas2: q('duas colheres'), cheiro: q('cheiro-verde'),
    sal: q('sal'), pimenta: q('pimenta'), mistura: q('Mistura'), umaHora: q('uma hora'),
    parece: q('Parece'), maio4: q('maionese', 4), nao: q('não é'), perigo: q('perigo'), travessa: q('travessa'),
    duasH: q('Duas horas'), calorao: q('calorão'), uma2: q('uma', 4),
    batata2: q('Batata palha só'), servir: q('servir'), senao: q('senão'), merda: q('merda'),
    parabens: q('Parabéns'), fazer: q('fazer'), faltam: q('Faltam'), segue: q('Segue'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    voo0: T.boiando - 0.08, s1: T.trend - 0.12, s2: T.um - 0.12, s2b: T.ferveu - 0.12, s3: T.parte - 0.12, s4: T.e - 0.12, s4b: T.frango2 - 0.12,
    s5: T.rala - 0.12, s6: T.molho - 0.12, s6b: T.duas2 - 0.2, s7: T.mistura - 0.12, s7b: T.umaHora - 0.1,
    s8: T.parece - 0.12, s8b: T.nao + 0.9, s9: T.duasH - 0.12, s10: T.batata2 - 0.12, s11: T.parabens - 0.12, s12: T.faltam - 0.12,
  };

  // ---------------------------------------------------------------- cenário
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  // a geladeira fixa da cozinha sai: no lugar dela entra a que abre
  coz.g.children.forEach((o) => { const p = o.position; if (p.x > 2.4 && p.x < 3.25 && p.z > -1.05 && p.z < -0.2 && p.y < 2.0) o.visible = false; });
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  // os cones da boca somem (o botão continua girando com setFogo); o fogo é o do ep. 75, em línguas de chama
  il.traverse((o) => { if (o.isInstancedMesh) o.visible = false; });
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  const W0 = [-0.95, TOPO, 0.75];
  const tab = tabua(0.34, 0.3); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const TK = [-0.92, TOPO, 0.76];       // travessa na ilha (montagem)
  const TB = [-0.645, TOPO, 0.6];       // tigelinha do líquido da lata
  const JK = [-0.66, TOPO, 0.74];       // pote de maionese (flash)
  const MS = [1.45, 0, 0.75];
  const ms = mesa(1.15, 0.72, 0.78); ms.position.set(...MS); scene.add(ms);
  const MT = ms.userData.topo;
  const TRV = [1.42, MT, 0.6];
  const gdn = guardanapo(); gdn.position.set(1.64, MT, 0.42); gdn.rotation.y = -0.3; scene.add(gdn);
  const bola = bolaNatal(); bola.position.set(1.64, MT, 0.87); scene.add(bola);
  const bola2 = bolaNatal('#1f8a46'); bola2.position.set(1.12, MT, 0.48); bola2.rotation.y = 1.2; scene.add(bola2);
  const JAR = [1.08, MT, 0.68];
  const AMP = [1.7, MT, 0.68], THM = [1.82, MT, 0.58];
  const GL = [2.82, 0, -0.62];
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const PRAT = [2.72, 0.956, -0.55];
  const PRATV = [2.86, 0.956, -0.53];
  // pisca-pisca (fixo): parede da cozinha, janela e prateleira; parede e armário da mesa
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
  const abertas = [maoAberta(-1), maoAberta(1)];
  abertas.forEach((m) => chef.corpo.add(m));
  const dedo = maoAponta(); chef.corpo.add(dedo);
  const CM = [1.45, 0, 0.04], CG = [-0.55, 0, 0.2], CH = [-0.3, 0, 0.22], CHT = [-0.95, 0, 0.2], CGL = [2.2, 0, 0.1];

  // ---------------------------------------------------------------- objetos
  const SP = 1.2;
  const pan = new Panela56(); pan.g.scale.setScalar(SP); scene.add(pan.g);
  const RP = (pan.R - 0.012) * SP;
  pan.mMassa.transparent = true; pan.mMassa.opacity = 0.55; pan.mMassa.depthWrite = false; pan.massaCorpo.renderOrder = 5;
  const crono = cronometro(); crono.g.scale.setScalar(0.42); scene.add(crono.g);
  const peitoCru = new Peito(0.13); peitoCru.g.scale.setScalar(1.25); scene.add(peitoCru.g);
  const pT = new Peito(0.13); scene.add(pT.g);
  const ceb = meiaCebola(); ceb.scale.setScalar(1.15); scene.add(ceb);
  const louros = [folhaLouro(0.04), folhaLouro(0.04)]; louros.forEach((l) => scene.add(l));
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const gf1 = garfo(), gf2 = garfo(); gf1.scale.setScalar(0.8); gf2.scale.setScalar(0.8); scene.add(gf1, gf2);
  const frango = new Tiras(scene, 30);
  const frangoK = new Tiras(scene, 16);      // no pote (flash)
  const tigF = tigela('#3f8cff'); tigF.userData = { pega: [0.093, 0.07, 0], bico: [-0.093, 0.075, 0] }; scene.add(tigF);
  const tigB = tigela('#ffd23f'); tigB.scale.setScalar(0.8); scene.add(tigB);
  const liqB = malha(new THREE.CircleGeometry(0.07, 20).rotateX(-Math.PI / 2), mat('#e9dd9a', { rugosidade: 0.08 }));
  liqB.castShadow = false; tigB.add(liqB);
  const poteK = poteMaionese(); poteK.scale.setScalar(1.15); scene.add(poteK);
  const poteM = poteMaionese(); poteM.scale.setScalar(1.25); scene.add(poteM);
  const aur = aureola(0.045); scene.add(aur);
  const trav = new TigelaFunda(); scene.add(trav.g);
  const salsa = raminhoSalsa(); scene.add(salsa);
  const HEMI = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const mDomo = new THREE.MeshStandardMaterial({ color: COR.creme, roughness: 0.4 });
  const domo = malha(GEO_MONTE, mDomo); scene.add(domo);
  const mCapa = new THREE.MeshStandardMaterial({ color: COR.maionese, roughness: 0.2 });
  const capa = malha(HEMI, mCapa); scene.add(capa);
  const blob = malha(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: COR.maionese, roughness: 0.2 })); scene.add(blob);
  const cF = new Cobertura(scene, 150, 'fiapo', COR.frango, { rugosidade: 0.65, sombra: true });
  const cC = new Cobertura(scene, 170, 'palito', COR.cenoura, { rugosidade: 0.45, emissivo: '#ff5a00', brilhoE: 0.06 });
  const cM = new Cobertura(scene, 65, 'grao', COR.milho, { rugosidade: 0.3, liso: true, emissivo: '#ffb000', brilhoE: 0.12 });
  const cV = new Cobertura(scene, 70, 'cubo', COR.verde, { rugosidade: 0.5 });
  const cP = new Cobertura(scene, 24, 'grao', COR.pimenta, { rugosidade: 0.6 });
  const cPalha = new Cobertura(scene, 400, 'palito', '#ffffff', { rugosidade: 0.22, sombra: true, emissivo: '#b88a00', brilhoE: 0.16, cores: ['#f4c542', '#e8b13a', '#fbe08a', '#f4c542', '#f7d264'], semente: 0 });
  const cPalhaB = new Cobertura(scene, 34, 'palito', '#ffffff', { rugosidade: 0.22, sombra: true, emissivo: '#b88a00', brilhoE: 0.16, cores: ['#f4c542', '#e8b13a', '#fbe08a', '#f4c542', '#f7d264'], semente: 7 });  // caindo pela borda
  const cPalhaM = new Cobertura(scene, 18, 'palito', '#ffffff', { rugosidade: 0.22, sombra: true, emissivo: '#b88a00', brilhoE: 0.16, cores: ['#f4c542', '#e8b13a', '#fbe08a', '#f4c542', '#f7d264'], semente: 8 });  // na toalha
  const cMole = new Cobertura(scene, 90, 'mole', COR.palhaMole, { rugosidade: 0.95, liso: true });
  const cMole2 = new Cobertura(scene, 40, 'mole', '#5f4520', { rugosidade: 0.95, liso: true, semente: 6 });   // boiando na poça
  const cFs = new Cobertura(scene, 40, 'fiapo', '#cdbf9c', { rugosidade: 0.95, semente: 3 });
  const cCs = new Cobertura(scene, 40, 'palito', '#c99a6a', { rugosidade: 0.95, semente: 4 });
  const cMs = new Cobertura(scene, 22, 'grao', '#cdb46a', { rugosidade: 0.95, semente: 5 });
  const xic1 = xicara(); xic1.scale.setScalar(1.2); xic1.userData.agua.material = mat(COR.maionese, { rugosidade: 0.2 }); scene.add(xic1);
  const xic2 = xicara(); xic2.scale.setScalar(1.2); xic2.userData.agua.material = mat(COR.cremeLeite, { rugosidade: 0.2 }); scene.add(xic2);
  const colS = AC.colherSopa(); colS.scale.setScalar(1.3); scene.add(colS);
  const capVerde = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.verde, { rugosidade: 0.7 }), [0, 0.002, 0], undefined, [0.018, 0.01, 0.024]);
  colS.add(capVerde);
  const colSv = colherServir(); scene.add(colSv);
  const pend = new Pendurados(scene, 7);
  const ral = raladorPlano(); scene.add(ral);
  const cen = cenoura(); cen.scale.setScalar(1.1); scene.add(cen);
  const lata = lataMilho(); lata.scale.setScalar(1.1); scene.add(lata);
  const pac = pacotePalha(); pac.scale.setScalar(1.25); scene.add(pac);
  const amp = new Ampulheta(); scene.add(amp.g);
  const termo = new Termometro(); scene.add(termo.g);
  const sol = solzinho(0.055); scene.add(sol);
  const bacs = Array.from({ length: 6 }, () => { const b = new Bacteria(); scene.add(b.g); return b; });
  const fogoC = new Fogo(scene, 16);
  const bolhas = new Bits(scene, 26, '#ffffff', 'grao', { rugosidade: 0.15 });
  const resp = new AC.Respingo(scene, COR.caldo, 12);
  const respA = new AC.Respingo(scene, '#d6eef4', 12);
  const GOTA = new THREE.IcosahedronGeometry(1, 1), CUB = new THREE.BoxGeometry(1, 1, 1);
  const pingo = new Queda(scene, GOTA, mat(COR.caldo, { rugosidade: 0.1 }), 9, { jit: 0.012 });
  const salPo = new Queda(scene, CUB, mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 26, { jit: 0.025 });
  const pimPo = new Queda(scene, CUB, mat(COR.pimenta), 24, { jit: 0.025 });
  const verdePo1 = new Queda(scene, CUB, mat(COR.verde), 20, { jit: 0.03 });
  const verdePo2 = new Queda(scene, CUB, mat(COR.verde), 20, { jit: 0.03 });
  const cenPo = new Queda(scene, CUB, mat(COR.cenoura), 40, { jit: 0.02, esc: [3.5, 0.5, 0.5] });
  const milPo = new Queda(scene, new THREE.SphereGeometry(1, 8, 6), mat(COR.milho, { rugosidade: 0.35 }), 34, { jit: 0.03 });
  const palhaCai = new Queda(scene, CUB, mat('#f4c542', { rugosidade: 0.22, emissivo: '#b88a00', brilho: 0.16 }), 70, { jit: 0.09, esc: [4.5, 0.4, 0.4] });
  const frangoCai = new Queda(scene, CUB, mat(COR.frango, { rugosidade: 0.6 }), 18, { jit: 0.02, esc: [3, 1.2, 1.4] });
  const fioMilho = new Fio(scene, '#efe6b0', { opacidade: 0.75 });
  const fioCreme = new Fio(scene, COR.cremeLeite, { opacidade: 0.98 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.6, ordem: 9 });
  const fais = new Faiscas(scene, 16, '#fff6c2');
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.material) { o.material = new THREE.MeshBasicMaterial({ color: '#e8160c', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 12; } });
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);

  // ---------------------------------------------------------------- placas
  const plSerie = placaSerie(1, false), selo = placaSerie(1, true), sino = sininho(), vin = vinheta();
  const plCeb = placaLinhas(['½ CEBOLA', '2 LOUROS', '20 MIN'], { larg: 0.62, lh: 0.1, fonte: 0.62 });
  const plRosa = placaLinhas(['NADA ROSADO'], { faixa: false, larg: 0.62, lh: 0.12, fonte: 0.6 });
  const plFrio = placaLinhas(['FRANGO FRIO NA MAIONESE'], { faixa: false, larg: 0.9, lh: 0.12, fonte: 0.56 });
  const plMolho = placaLinhas(['½ XÍC. MAIONESE', '½ XÍC. CREME DE LEITE', '2 COL. CHEIRO-VERDE'], { larg: 0.9, lh: 0.1, fonte: 0.6 });
  const plSal = placaLinhas(['SAL E PIMENTA', '2 PITADAS DE CADA'], { larg: 0.8, lh: 0.1, fonte: 0.6 });
  const plHora = placaLinhas(['1 H DE GELADEIRA'], { faixa: false, larg: 0.75, lh: 0.12, fonte: 0.6 });
  const plMesa = placaLinhas(['MESA: MÁX. 2 H', 'CALOR: 1 H'], { larg: 0.75, lh: 0.11, fonte: 0.6 });
  const plPalha = placaLinhas(['BATATA PALHA SÓ NA HORA'], { faixa: false, larg: 0.9, lh: 0.12, fonte: 0.56 });
  const plNome = placaTexto(['SALPICÃO', 'DE FRANGO'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = pilula('FALTAM 19', { fundo: '#c8102e', cor: '#ffffff', larg: 0.62, alt: 0.2 });
  const placas = [plSerie, selo, sino, vin, plCeb, plRosa, plFrio, plMolho, plSal, plHora, plMesa, plPalha, plNome, plFaltam];
  placas.forEach((p) => scene.add(p));
  plSerie.material.transparent = true; selo.material.transparent = true;

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.05, 0]);
  const MEDMESA = (t, o = {}) => P(t, [1.45, 1.4, 0.3], o.d ?? 3.5, 0, 9, { ty: 0.45, ...o });
  const GELA = (t) => P(t, [2.6, 1.5, -0.1], 3.55, 4, 8, { ty: 0.45, empurra: 0.97 });
  const cam = roteiroCamera([
    P(0, add3(TRV, [0.01, 0.07, 0.0]), 0.6, 12, 40, { ty: 0.5, empurra: 0.84, gira: 5 }),
    MEDMESA(B.voo0),
    P(B.s1, [CG[0], 1.48, 0.25], 3.35, 0, 5, { ty: 0.56, empurra: 0.97 }),
    P(B.s2, PC, 0.95, 0, 58, { ty: 0.47, empurra: 0.96 }),
    P(B.s2b, add3(PC, [0.09, 0, 0.05]), 1.15, 12, 52, { ty: 0.47, empurra: 0.97, voo: 0.7 }),
    P(B.s3, add3(WD, [0, 0.04, 0]), 0.85, 0, 60, { ty: 0.47 }),
    GELA(B.s4),
    P(B.s4b, add3(JK, [0, 0.1, 0]), 0.62, -8, 33, { ty: 0.5, empurra: 0.9 }),
    P(B.s5, add3(TK, [0.15, 0.06, -0.05]), 1.05, 0, 58, { ty: 0.5 }),
    P(B.s6, add3(TK, [0, 0.05, 0]), 0.8, 0, 62, { ty: 0.5 }),
    P(B.s6b, add3(TK, [0, 0.05, 0]), 0.72, 14, 56, { ty: 0.5, voo: 0.7 }),
    GELA(B.s7b),
    P(B.s8, add3(JAR, [0.03, 0.12, 0]), 0.78, -6, 15, { ty: 0.58, empurra: 0.92 }),
    P(B.s8b, add3(TRV, [0, 0.1, 0]), 0.8, 4, 26, { ty: 0.57, voo: 0.75 }),
    P(B.s9, [1.55, 0.93, 0.63], 1.65, 0, 9, { ty: 0.6, empurra: 0.96 }),
    P(B.s10, add3(TRV, [0, 0.07, 0]), 0.88, 0, 42, { ty: 0.64, empurra: 0.94 }),
    MEDMESA(B.s11, { empurra: 0.95 }),
    P(B.s12, [1.68, 1.4, 0.3], 3.6, 0, 9, { ty: 0.45, tx: 0.36, voo: 0.8 }),
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- utilitários
  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const posa = (pos, rot, incl = 0) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.andar(0, 0); chef.corpo.rotation.set(incl, 0, 0); chef.corpo.position.x = 0; chef.g.updateMatrixWorld(true); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set([...chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]), ...abertas, dedo]);
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (alvo) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(0.06, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k, tam = 1) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k * tam)); };
  const despeja = (obj, i, alvo, entra, vira, sai, ang = 1.9, fora = [0.02, 0.08, -0.3], base = 0.3, deAbs = null) => {
    const rot = [0, 0, base * (1 - vira) + ang * vira];
    const naMao = AC.maoParaBico(obj, rot, alvo);
    obj.visible = true;
    const alvoMao = mix3(deAbs ?? add3(naMao, fora), naMao, entra * (1 - sai));
    return { alvoMao, depois: () => AC.prender(obj, chef, i, rot) };
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const PT = (n) => add3(PZ, [0, pan.topo(n) * SP, 0]);
  // monte do salpicão na tigela funda (coordenadas da tigela): a base do monte fica logo abaixo da borda
  const DOMO = { rx: 0.142, rz: 0.142, h: 0.1 };
  const domoEm = (c) => add3(c, [0, 0.072, 0]);
  /** o MESMO salpicão estragado: monte afundado numa poça aguada, batata palha escura e murcha afundando, sem brilho */
  const travessaRuim = (c, t) => {
    trav.g.visible = true; trav.g.position.set(...c);
    const yL = 0.064;
    trav.poca(yL);
    const dc = add3(c, [0, yL - 0.008, 0]);
    const M = { rx: 0.102, rz: 0.102, h: 0.058 };
    domo.visible = true; domo.position.set(...dc); domo.scale.set(M.rx, M.h, M.rz);
    mDomo.color.set('#c9b98a'); mDomo.roughness = 0.95;
    const base = { centro: dc, ...M };
    cFs.set({ ...base, tam: 0.0085, comp: 7, afunda: 0.5 });
    cCs.set({ ...base, tam: 0.004, comp: 4.5, afunda: 0.5 });
    cMs.set({ ...base, tam: 0.0058, afunda: 0.5 });
    cMole.set({ ...base, h: M.h + 0.002, tam: 0.008, comp: 4.6, deitado: 0.85, afunda: 0.55, dmax: 0.95 });
    cMole2.set({ centro: add3(c, [0, yL - 0.0015, 0]), rx: 0.132, rz: 0.132, h: 0, anel: [0.8, 0.97], tam: 0.0078, comp: 4.4, deitado: 1, boia: t });
    return add3(c, [0.03, yL, 0.045]);
  };
  /** salpicão bom: monte cremoso e brilhante, frango desfiado, muita cenoura, milho, cheiro-verde; por cima, batata palha dourada */
  const travessaBoa = (c, o = {}) => {
    trav.g.visible = true; trav.g.position.set(...c);
    const dc = domoEm(c);
    domo.visible = true; domo.position.set(...dc); domo.scale.set(DOMO.rx, DOMO.h, DOMO.rz);
    mDomo.color.set(o.corDomo ?? COR.creme); mDomo.roughness = 0.14;
    const base = { centro: dc, ...DOMO, afunda: 0.45 };
    cF.set({ ...base, tam: 0.0085, comp: 7, cor: '#efd3a8', nv: 120 });
    cC.set({ ...base, tam: 0.0042, comp: 5.5, afunda: 0.6 });
    cM.set({ ...base, tam: 0.0064 });
    cV.set({ ...base, tam: 0.0038 });
    cP.set({ ...base, tam: 0.0016 });
    const pk = clamp(o.palha ?? 0);
    if (pk > 0) {
      cPalha.set({ ...base, afunda: 0, h: DOMO.h + 0.008, dmax: 0.87, tam: 0.0044, comp: 9, queda: o.palhaQueda, hq: 0.12, nv: Math.round(400 * pk) });
      const qB = o.palhaQueda ? (i) => o.palhaQueda(330 + i) : null;
      cPalhaB.set({ centro: add3(c, [0, 0.087, 0]), rx: 0.15, rz: 0.15, h: 0, anel: [0.9, 1.04], tam: 0.0044, comp: 8.5, queda: qB, hq: 0.12 });
      cPalhaM.set({ centro: add3(c, [0, 0.003, 0]), rx: 0.2, rz: 0.2, h: 0, anel: [0.85, 1.15], tam: 0.0044, comp: 8, deitado: 0.7, queda: qB, hq: 0.12 });
    }
    if (o.salsa !== false) {
      salsa.visible = true; salsa.position.set(...add3(dc, [0.005, DOMO.h + (pk > 0 ? 0.006 : -0.004), 0])); salsa.rotation.set(0.15, 0.6, -0.1); salsa.scale.setScalar(1.3);
    }
    return add3(dc, [0, DOMO.h, 0]);
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    // tudo escondido; cada cena liga o que usa
    for (const o of [pan.g, crono.g, peitoCru.g, pT.g, ceb, ...louros, faca, gf1, gf2, tigF, tigB, poteK, poteM, aur, trav.g, domo, capa, blob,
      xic1, xic2, colS, colSv, ral, cen, lata, pac, amp.g, termo.g, sol, X1, OK1, tab]) o.visible = false;
    for (const b of [cF, cC, cM, cV, cP, cPalha, cPalhaB, cPalhaM, cMole, cMole2, cFs, cCs, cMs, bolhas]) b.esconder();
    trav.poca(null); salsa.visible = false; chef.cab.sorriso.scale.set(1, 1, 1);
    bacs.forEach((b) => { b.g.visible = false; });
    frango.set([0, 0, 0], 'monte', COR.frango, 0); frangoK.set([0, 0, 0], 'monte', COR.frango, 0);
    for (const f of [pingo, salPo, pimPo, verdePo1, verdePo2, cenPo, milPo, palhaCai, frangoCai]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    for (const f of [fioMilho, fioCreme]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    resp.set(t, []); respA.set(t, []);
    pend.set([0, 0, 0], t, 0);
    vapor.set([0, 0, 0], 0, t);
    fais.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, 0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    gel.abrir(0);
    colSv.userData.conteudo.visible = false;
    poteK.userData.tampa.visible = true; poteM.userData.tampa.visible = true; poteM.userData.rosto.visible = false; poteK.userData.rosto.visible = false;
    capVerde.visible = false;
    xic1.userData.agua.visible = true; xic2.userData.agua.visible = true;
    lata.userData.milho.visible = true;
    cen.userData.encurta(0);
    mDomo.color.set(COR.creme);
    chef.expressao('feliz');
    gorro.visible = t < B.s1 || t >= B.s11;
    const kLuz = t >= T.faltam ? 1.35 : 1, velLuz = t >= T.faltam ? 2.2 : 1;
    luzes.forEach((l) => l.set(t, kLuz, velLuz));
    let cm = null;
    let abre = 0, palmaCima = false, palmaDentro = false, aponta1 = 0;
    const depois = [];
    const naMesa = t < B.s1 || (t >= B.s8 && t < B.s10 + 10);
    sombra(t >= B.s4 && t < B.s4b || t >= B.s7b && t < B.s8 ? [2.6, 0.95, -0.2] : naMesa ? [1.45, 0.85, 0.5] : [-0.5, 0.95, 0.6]);

    if (t < B.s1) {
      // ============ GANCHO: a colher (na mão) levanta batata palha murcha pingando da sopa de maionese; ela solta (plop) e aponta
      posa(CM, 0);
      const sup = travessaRuim(TRV, t);
      poteM.visible = true; poteM.position.set(...JAR); poteM.rotation.set(0, 0.3, 0);
      const sobe = 0.15 + 0.85 * S(t, 0.0, 1.15);
      const tSolta = T.isso + 0.02, tCai = T.isso + 0.3;
      const k = S(t, tSolta, tCai);
      colSv.visible = true;
      const segura = add3(sup, [0.035, -0.012 + 0.125 * sobe + 0.004 * Math.sin(t * 6) * sobe, 0.03]);
      const descanso = add3(sup, [0.02, 0.002, 0.04]);
      const caiPos = mix3(segura, descanso, k * k);
      colSv.position.set(...caiPos); colSv.rotation.set(0.05 - 0.4 * k, -0.45, 0.12 * k);
      colSv.userData.conteudo.visible = t < tCai;
      const close = t < B.voo0;
      const maoEsc = close ? 0.6 : 0.72, finoH = close ? 0.72 : 1;
      if (t < tSolta) {
        cm = { pos: CM, rot: 0, mb: { mundo: pega(colSv, colSv.userData.pega) }, olhar: sup, maoEsc, fino: finoH, semCorpo: close };
        depois.push(() => {
          prende(colSv, 1, colSv.userData.pega);
          const p0 = local(colSv, [0, 0.004, 0.012]);
          pend.set(p0, t, sobe);
          pingo.set(t, 0.55, tSolta, (te) => add3(p0, [0.01 * Math.sin(te * 9), -0.075 * sobe, 0]), add3(sup, [0.03, 0, 0.04]), 0.0045);
        });
      } else {
        const aponta = S(t, T.seu - 0.25, T.seu + 0.1);
        const solto = local(chef.corpo, [0.26, 0.86, 0.42]);
        const mao0 = mix3(solto, local(chef.corpo, [0.3, 0.62, 0.2]), S(t, tSolta, tSolta + 0.5));
        cm = { pos: CM, rot: 0, mb: { mundo: mix3(mao0, local(chef.corpo, [0.12, 1.02, 0.6]), aponta) }, olhar: c.pos, maoEsc, fino: finoH };
        aponta1 = aponta;
        resp.set(t, [{ t: tCai, pos: add3(sup, [0.02, 0.0, 0.04]), tam: 1.8 }]);
      }
      chef.expressao('meh');
    } else if (t < B.s2) {
      // ============ FRASE DA SÉRIE (gesto v2): junta as mãos no peito com as palmas uma pra outra (🫸🏻🫷🏻), balança de
      // ansiedade em "das vinte receitas até o Natal", ABRE até a largura dos ombros em "e hoje é" (com overshoot),
      // piscadinha de um olho com a cabeça inclinando no nome do prato, e as mãos descem.
      const junta = S(t, T.trend - 0.12, T.trend + 0.2);
      const kAbre = t < T.eHoje - 0.05 ? 0 : elastico(entre(t, T.eHoje - 0.05, T.eHoje + 0.38));
      const desce = S(t, T.salp1 + 0.62, T.salp1 + 1.02);
      const ansia = junta * (1 - S(t, T.eHoje - 0.2, T.eHoje - 0.02));
      const fase = (t - T.trend) * 2 * Math.PI * 2.6;
      const bal = 0.017 * Math.sin(fase) * ansia;
      const xm = lerp(0.062, 0.3, kAbre);
      const alvo = (s) => mix3([s * 0.3, 0.5, 0.08], [s * xm, 0.98 + bal, 0.34 - 0.03 * clamp(kAbre)], junta * (1 - desce));
      const pisca = t >= T.salp1 + 0.03 && t < T.salp1 + 0.33;
      const inclina = S(t, T.salp1 - 0.08, T.salp1 + 0.08) * (1 - S(t, T.salp1 + 0.36, T.salp1 + 0.56));
      cm = { pos: CG, rot: 0, ma: { local: alvo(-1) }, mb: { local: alvo(1) }, olhar: c.pos,
        balZ: 0.022 * Math.sin(fase * 0.5) * ansia, cabZ: 0.05 * Math.sin(fase * 0.5 + 0.6) * ansia - 0.18 * inclina };
      abre = junta * (1 - desce); palmaDentro = true;
      chef.expressao(pisca ? 'pisca' : 'feliz');
      const sorri = clamp(kAbre);
      chef.cab.sorriso.scale.set(lerp(0.7, 1.15, sorri), lerp(0.5, 1.2, sorri), 1);
      // a panela já está no fogão (fundo) e a travessa? não: a ilha fica limpa
      pan.g.visible = true; pan.g.position.set(...PZ); pan.setCabo(Math.PI + 0.4); pan.aplicar({ nivel: 0.62, cor: '#c4e4ee', brilho: 0.95 });
      crono.g.visible = true; crono.g.position.set(0.13, 0.958, 0.95); crono.g.rotation.set(-0.35, -0.2, 0); crono.set('20:00');
    } else if (t < B.s3) {
      // ============ peito na água com meia cebola e dois louros; ferveu, fogo baixo (a mão vira o botão), 20 min
      cm = { pos: CH, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ };
      const fogo = t < T.fogo + 0.15 ? 0.55 : lerp(0.55, 0.16, S(t, T.fogo + 0.15, T.fogo + 0.65));
      il.userData.setFogo(fogo, t);
      fogoC.set(add3(PZ, [0, -0.012, 0]), 0.138, lerp(0.85, 0.3, S(t, T.fogo + 0.15, T.fogo + 0.65)), t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      pan.g.visible = true; pan.g.position.set(...PZ); pan.setCabo(Math.PI + 0.4);
      const nivel = 0.62 + 0.05 * S(t, T.agua, T.agua + 0.3);
      pan.aplicar({ nivel, cor: '#c4e4ee', brilho: 0.95 });
      const top = PT(nivel);
      const ferv = S(t, T.ferveu - 0.25, T.ferveu + 0.35) * (1 - 0.55 * S(t, T.fogo + 0.3, T.fogo + 1.0));
      bolhas.set({ centro: add3(top, [0, 0.001, 0]), R: RP * 0.8, tam: 0.0035 + 0.0045 * ferv, t, pulsa: true, nv: Math.round(5 + 21 * ferv) });
      vapor.set(top, 0.15 + 0.65 * ferv, t, { alt: 0.22, abertura: 0.06, vel: 0.5, tam: 0.02 });
      const cozido = S(t, T.vinte2 + 0.1, T.vinte2 + 1.1);
      crono.g.visible = true; crono.g.position.set(0.13, 0.958, 0.95); crono.g.rotation.set(-0.35, -0.2, 0);
      crono.set(t < T.vinte2 ? '20:00' : `${Math.round(20 * (1 - cozido))}:00`);
      // a mão faz uma tarefa por vez: entra de fora (a→b), segura até soltar (c) e volta pra fora (c→c+0.32)
      const FORA = add3(top, [0.04, 0.26, -0.44]);
      const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const offDe = (obj, rot, p) => { obj.position.set(0, 0, 0); obj.rotation.set(...rot); obj.updateMatrixWorld(true); return obj.localToWorld(new THREE.Vector3(...p)).toArray(); };
      let maoP = FORA, segurando = null;
      const leva = (obj, k, rot, pegaL, resto, alt) => {
        const off = offDe(obj, rot, pegaL);
        const dentro = add3(resto, [0, alt, 0]);
        obj.visible = t >= k.a;
        if (t < k.a) return;
        if (t < k.c) {
          const p = mix3(sub3(FORA, off), dentro, S(t, k.a, k.b));
          obj.position.set(...p); obj.rotation.set(...rot);
          maoP = add3(p, off); segurando = [obj, pegaL];
        } else {
          const dt = t - k.c;
          obj.position.set(resto[0], Math.max(resto[1], dentro[1] - 4.9 * dt * dt), resto[2]); obj.rotation.set(...rot);
          if (t < k.c + 0.32) maoP = mix3(add3(dentro, off), FORA, S(t, k.c, k.c + 0.32));
        }
      };
      const kF = { a: B.s2 + 0.05, b: B.s2 + 0.8, c: T.agua - 0.05 };
      const kC = { a: kF.c + 0.34, b: kF.c + 0.78, c: T.cebola };
      const kL1 = { a: kC.c + 0.33, b: kC.c + 0.66, c: T.duas1 + 0.12 };
      const kL2 = { a: kL1.c + 0.33, b: kL1.c + 0.58, c: T.louro + 0.08 };
      const kK = { a: T.fogo - 0.42, b: T.fogo + 0.05, c: T.fogo + 0.75 };
      peitoCru.aplicar({ cozido });
      leva(peitoCru.g, kF, [0, 0.4, 0], [0, 0.012, -0.05], [top[0] - 0.025, PZ[1] + pan.fundo * SP + 0.002, top[2] + 0.012], 0.11);
      leva(ceb, kC, [0, 0.3, 0], ceb.userData.pega, add3(top, [0.058, -0.016 + 0.0015 * Math.sin(t * 4 + 1), -0.04]), 0.066);
      // dois louros: entre os dedos; soltos, caem balançando e boiam
      [[louros[0], kL1, add3(top, [-0.055, 0.0015, -0.055])], [louros[1], kL2, add3(top, [0.04, 0.0015, 0.05])]].forEach(([l, k, resto], i) => {
        l.visible = t >= k.a;
        if (t < k.a) return;
        const dentro = add3(resto, [0, 0.06, 0]);
        const PINCA = [0.0, 0.018, -0.012];
        if (t < k.c) {
          const p = mix3(sub3(FORA, PINCA), dentro, S(t, k.a, k.b));
          l.position.set(...p); l.rotation.set(-1.2, 0.3 * i, 0.2);
          maoP = add3(p, PINCA);
        } else {
          const u = S(t, k.c, k.c + 0.55);
          l.position.set(...add3(mix3(dentro, resto, u), [0.01 * Math.sin(t * 9) * (1 - u), 0, 0])); l.rotation.set(lerp(-1.2, -Math.PI / 2, u), 0.3 * i + 0.4 * u, 0.2 * (1 - u));
          if (t < k.c + 0.32) maoP = mix3(add3(dentro, PINCA), FORA, S(t, k.c, k.c + 0.32));
        }
      });
      // a mão vira o botão do fogo (fogo baixo)
      if (t >= kK.a) {
        const gira = S(t, T.fogo + 0.15, T.fogo + 0.65);
        const noBotao = add3(BOTAO, [0.012 * gira, 0.04, 0.012 * gira]);
        if (t < kK.c) maoP = mix3(FORA, noBotao, S(t, kK.a, kK.b));
        else if (t < kK.c + 0.35) maoP = mix3(noBotao, FORA, S(t, kK.c, kK.c + 0.35));
      }
      cm.mb = { mundo: maoP };
      if (segurando) { const [o, p] = segurando; depois.push(() => prende(o, 1, p)); }
      respA.set(t, [{ t: kF.c + 0.1, pos: add3(top, [-0.02, 0, 0.01]), tam: 1.3 }, { t: kC.c + 0.11, pos: add3(top, [0.058, 0, -0.04]), tam: 1.0 }]);
      // placa ½ CEBOLA · 2 LOUROS · 20 MIN
      plCeb.userData.set(linhasEm(t, [T.cebola, T.louro, T.vinte2]));
    } else if (t < B.s4) {
      // ============ parte no meio (nada rosado) e desfia ainda morno com dois garfos
      cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: WD };
      tab.visible = true;
      const desf = S(t, T.desfia - 0.05, T.garfos + 0.5);
      pT.g.visible = desf < 0.97; pT.g.position.set(...add3(WD, [-0.02, 0, 0])); pT.g.rotation.set(0, Math.PI / 2, 0); pT.g.scale.setScalar(1.45 * (1 - 0.75 * desf));
      const abreP = S(t, T.nada - 0.35, T.nada + 0.1);
      pT.aplicar({ cozido: 1, partir: abreP });
      frango.set(add3(WD, [-0.01, 0.002, 0]), 'monte', COR.frango, Math.round(26 * desf), null, 0.16);
      vapor.set(add3(WD, [0, 0.03, 0]), 0.35 + 0.25 * desf, t, { alt: 0.16, abertura: 0.05, vel: 0.4, tam: 0.013 });
      if (t < T.desfia - 0.15) {
        faca.visible = true;
        const sob = 0.03 * Math.abs(Math.sin((t - B.s3) * 8)) * (1 - S(t, T.nada - 0.6, T.nada - 0.4));
        const ponta = add3(WD, [-0.02, 0.085 + sob + 0.05 * abreP, 0.0]);
        faca.position.set(...mix3(add3(ponta, [0.02, 0.1, -0.25]), ponta, S(t, B.s3, B.s3 + 0.3))); faca.rotation.set(-0.25, 0, 0.1);
        cm.mb = { mundo: pega(faca, [0, 0.1, 0]) };
        depois.push(() => prende(faca, 1, [0, 0.1, 0]));
        okEm(add3(WD, [0.09, 0.07, 0.04]), S(t, T.nada + 0.2, T.nada + 0.5));
      } else {
        const raspa = (s, i) => add3(WD, [-0.02 + s * (0.012 + 0.03 * Math.abs(Math.sin((t - T.desfia) * 9 + i))), 0.045, 0.0]);
        const ent = S(t, T.desfia - 0.15, T.desfia + 0.2), sai = S(t, B.s4 - 0.35, B.s4 - 0.05);
        gf1.visible = true; gf1.position.set(...mix3(add3(raspa(-1, 0), [-0.05, 0.12, -0.25]), raspa(-1, 0), ent * (1 - sai))); gf1.rotation.set(-0.35, 0, -0.35);
        gf2.visible = true; gf2.position.set(...mix3(add3(raspa(1, 1.5), [0.05, 0.12, -0.25]), raspa(1, 1.5), ent * (1 - sai))); gf2.rotation.set(-0.35, 0, 0.35);
        cm.ma = { mundo: pega(gf1, [0, 0.32, 0]) }; cm.mb = { mundo: pega(gf2, [0, 0.32, 0]) };
        depois.push(() => { prende(gf1, 0, [0, 0.32, 0]); prende(gf2, 1, [0, 0.32, 0]); });
      }
    } else if (t < B.s4b) {
      // ============ a tigela de frango desfiado vai pra geladeira (plano médio: ela ao lado da porta aberta)
      gel.abrir(0.72);
      posa(CGL, 0.35);
      cm = { pos: CGL, rot: 0.35, olhar: PRAT };
      const leva = S(t, B.s4 + 0.1, B.s4 + 0.85), larga = S(t, B.s4 + 0.98, B.s4 + 1.4);
      const pb = mix3(local(chef.corpo, [0.2, 0.82, 0.42]), PRAT, leva);
      pb[1] += 0.05 * Math.sin(Math.PI * leva) * (leva < 1 ? 1 : 0);
      tigF.visible = true; tigF.position.set(...pb); tigF.rotation.set(0, 0, 0);
      const rim = pega(tigF, [-0.09, 0.072, 0.02]);
      cm.mb = { mundo: mix3(rim, local(chef.corpo, [0.3, 0.62, 0.2]), larga) };
      cm.ma = { mundo: mix3(pega(tigF, [0.0, 0.0, 0.07]), local(chef.corpo, [-0.3, 0.6, 0.2]), S(t, B.s4 + 0.35, B.s4 + 0.7)) };
      frango.set(local(tigF, [0, 0.012, 0]), 'monte', COR.frango, 18, null, 0.11);
      vapor.set(local(tigF, [0, 0.05, 0]), 0.35 * (1 - leva * 0.5), t, { alt: 0.12, abertura: 0.03, vel: 0.4, tam: 0.012 });
    } else if (t < B.s5) {
      // ============ FLASH: frango quente caindo no pote de maionese (vinheta vermelha, X)
      cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: JK };
      poteK.visible = true; poteK.position.set(...JK); poteK.rotation.set(0, 0.2, 0); poteK.userData.tampa.visible = false;
      const boca = local(poteK, [0, 0.105, 0]);
      const entra = S(t, B.s4b, B.s4b + 0.4), vira = S(t, B.s4b + 0.45, B.s4b + 0.85), sai = S(t, T.nunca - 0.2, T.nunca + 0.25);
      tigF.visible = true;
      const d = despeja(tigF, 1, add3(boca, [0.02, 0.09, 0]), entra, vira, sai, 1.7, [0.03, 0.08, -0.3], 0);
      cm.mb = { mundo: d.alvoMao };
      const tq0 = B.s4b + 0.6, tq1 = B.s4b + 1.4;
      depois.push(() => {
        d.depois();
        if (vira < 0.35) frango.set(local(tigF, [0, 0.012, 0]), 'monte', COR.frango, 16, null, 0.11);
        frangoCai.set(t, tq0, tq1, () => AC.bicoMundo(tigF), add3(boca, [0, 0.004, 0]), 0.006);
        vapor.set(local(tigF, [0, 0.05, 0]), 0.9 * (1 - sai), t, { alt: 0.16, abertura: 0.04, vel: 0.55, tam: 0.016 });
      });
      frangoK.set(add3(boca, [0, 0.0, 0]), 'monte', COR.frango, 16, (i) => S(t, tq0 + 0.2 + (i / 16) * (tq1 - tq0), tq0 + 0.4 + (i / 16) * (tq1 - tq0)), 0.07, 0.08, 0.8);
      const vapK = S(t, tq0 + 0.3, tq0 + 0.7);
      if (sai > 0.5) vapor.set(add3(boca, [0, 0.02, 0]), vapK, t, { alt: 0.18, abertura: 0.03, vel: 0.55, tam: 0.016 });
      xisEm(add3(boca, [0, 0.06, 0.05]), pop(t, T.nunca, 0.35), 1.25);
      const kv = S(t, B.s4b, B.s4b + 0.2) * (1 - S(t, B.s5 - 0.2, B.s5));
      vin.visible = kv > 0.01; if (vin.visible) { tela.pin(vin, 0.5, 0.5, 1.0, vin.userData.larg, 0.3, 1); vin.material.opacity = kv; }
    } else if (t < B.s8) {
      // ============ MONTAGEM NA TRAVESSA (ilha): cenoura ralada, milho escorrido, molho por cima, mistura; geladeira
      const naGela = t >= B.s7b;
      const c0 = naGela ? null : TK;
      // estado do monte ao longo das cenas
      const mixK = S(t, T.mistura + 0.05, T.mistura + 0.95);
      const capK = 0.55 * S(t, B.s6 + 1.55, B.s6 + 1.85) + 0.45 * S(t, T.meia3 + 0.45, T.meia3 + 1.1);
      if (!naGela) {
        trav.g.visible = true; trav.g.position.set(...c0);
        const dc = domoEm(c0);
        domo.visible = true; domo.position.set(...dc); domo.scale.set(DOMO.rx, DOMO.h, DOMO.rz);
        mDomo.color.set(COR.frangoCorpo).lerp(new THREE.Color(COR.creme), mixK); mDomo.roughness = lerp(0.7, 0.22, mixK);
        const base = { centro: dc, ...DOMO };
        const topoD = add3(dc, [0, DOMO.h, 0]);
        cF.set({ ...base, tam: 0.0085, comp: 7, mexe: mixK * 1.2, afunda: 0.45 * mixK, cor: new THREE.Color(COR.frango).lerp(new THREE.Color('#f3e4c6'), mixK).getStyle() });
        // cenoura (setor da frente à direita) e milho (frente à esquerda)
        const tc = (i) => T.rala + 0.3 + (i / 60) * 1.25;
        const tm = (i) => T.milho - 0.05 + (i / 40) * 0.65;
        cC.set({ ...base, tam: 0.0044, comp: 5, setor: [0.75, 1.5], mix: mixK, mexe: mixK * 1.5, afunda: 0.35 * mixK, queda: (i) => S(t, tc(i), tc(i) + 0.25), hq: 0.12 });
        cM.set({ ...base, tam: 0.0064, setor: [-0.55, 1.3], mix: mixK, mexe: mixK * 1.5, afunda: 0.35 * mixK, queda: (i) => S(t, tm(i), tm(i) + 0.25), hq: 0.12 });
        // capa de molho por cima (maionese + creme), com cheiro-verde e pimenta
        const cap = { centro: add3(dc, [0, DOMO.h * 0.82, 0]), rx: 0.08, rz: 0.08, h: 0.022 };
        const ok = capK * (1 - mixK);
        capa.visible = ok > 0.01;
        if (capa.visible) { capa.position.set(...cap.centro); capa.scale.set(0.085 * Math.sqrt(ok), 0.026 * ok + 0.002, 0.085 * Math.sqrt(ok)); }
        mCapa.color.set(COR.maionese).lerp(new THREE.Color('#fffdf4'), S(t, T.meia3 + 0.4, T.meia3 + 1.2));
        const mixP = (a, b) => ({ centro: mix3(a.centro, b.centro, mixK), rx: lerp(a.rx, b.rx, mixK), rz: lerp(a.rz, b.rz, mixK), h: lerp(a.h, b.h, mixK) });
        const pV = mixP(cap, base), tv = (i) => (i < 20 ? T.duas2 + 0.55 + (i / 20) * 0.3 : T.duas2 + 1.45 + ((i - 20) / 20) * 0.3);
        cV.set({ ...pV, tam: 0.0036, mexe: mixK * 2, afunda: 0.3 * mixK, queda: (i) => S(t, tv(i), tv(i) + 0.22), hq: 0.12, dmax: 0.85 });
        const tp = (i) => T.pimenta + 0.1 + (i / 24) * 0.3;
        cP.set({ ...pV, tam: 0.0016, mexe: mixK * 2, queda: (i) => S(t, tp(i), tp(i) + 0.2), hq: 0.12, dmax: 0.85 });
        if (t < B.s6) {
          // ---- ralador e cenoura; depois a lata de milho
          cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: c0 };
          tigB.visible = true; tigB.position.set(...TB);
          const kL = S(t, T.escorre + 0.25, T.escorre + 0.85);
          liqB.visible = kL > 0.02; liqB.position.y = 0.012 + 0.03 * kL; liqB.scale.setScalar(0.7 + 0.35 * kL);
          if (t < T.escorre - 0.2) {
            const ent = S(t, B.s5, B.s5 + 0.35), sai = S(t, T.escorre - 0.55, T.escorre - 0.25);
            const cen0 = add3(c0, [0.075, 0.215, 0.035]);
            const dir = new THREE.Vector3(-0.45, 0.5, -0.55).normalize();
            const xA = new THREE.Vector3().crossVectors(UPV, dir).normalize();
            const yA = new THREE.Vector3().crossVectors(dir, xA);
            const mtx = new THREE.Matrix4().makeBasis(xA, yA, dir);
            const fora = [0.0, 0.16, -0.3];
            const cRal = mix3(add3(cen0, fora), cen0, ent * (1 - sai));
            ral.visible = true; ral.position.set(...cRal); ral.quaternion.setFromRotationMatrix(mtx);
            cm.ma = { mundo: pega(ral, ral.userData.pega) };
            // cenoura esfregando na lâmina
            const enc = S(t, T.rala + 0.1, T.escorre - 0.5);
            cen.visible = true; cen.userData.encurta(enc);
            const sV = 0.5 + 0.3 * Math.sin((t - B.s5) * 15);
            const contato = new THREE.Vector3(...cRal).addScaledVector(dir, (sV - 0.5) * 0.17 - 0.01).addScaledVector(yA, 0.003);
            const dC = yA.clone().negate().addScaledVector(dir, 0.95).normalize();
            cen.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dC);
            const ponta = new THREE.Vector3(0, -0.15 * (1 - 0.55 * enc), 0).multiplyScalar(1.1).applyQuaternion(cen.quaternion);
            cen.position.copy(contato).sub(ponta);
            cm.mb = { mundo: pega(cen, cen.userData.pega) };
            depois.push(() => { prende(ral, 0, ral.userData.pega); prende(cen, 1, cen.userData.pega); });
            const embaixo = new THREE.Vector3(...cRal).addScaledVector(yA, -0.01).toArray();
            cenPo.set(t, T.rala + 0.15, T.rala + 1.45, () => embaixo, add3(dc, [0.075, DOMO.h * 0.6, 0.04]), 0.0045);
          } else {
            // lata: o líquido escorre na tigelinha e o milho cai na travessa
            const ent = S(t, T.escorre - 0.25, T.escorre + 0.1), sai = S(t, B.s6 - 0.2, B.s6 + 0.1);
            const vai = S(t, T.milho - 0.4, T.milho - 0.1);
            const ang = lerp(0.3, 1.25, S(t, T.escorre + 0.05, T.escorre + 0.3)) * (1 - vai) + vai * lerp(1.0, 2.3, S(t, T.milho - 0.15, T.milho + 0.1));
            const alvoB = mix3(add3(TB, [0.02, 0.1, 0]), add3(dc, [0.075, DOMO.h + 0.09, -0.045]), vai);
            lata.visible = true;
            const rot = [0, 0, ang];
            const naMao = AC.maoParaBico(lata, rot, alvoB);
            cm.mb = { mundo: mix3(add3(naMao, [0.03, 0.08, -0.3]), naMao, ent * (1 - sai)) };
            lata.userData.milho.visible = t < T.milho + 0.5;
            depois.push(() => {
              AC.prender(lata, chef, 1, rot);
              fioMilho.set(t, T.escorre + 0.22, T.escorre + 0.8, () => AC.bicoMundo(lata), add3(TB, [0, 0.03, 0]), 0.0035);
              milPo.set(t, T.milho, T.milho + 0.6, () => AC.bicoMundo(lata), add3(dc, [0.075, DOMO.h * 0.6, -0.045]), 0.0055);
            });
          }
        } else if (t < B.s7) {
          // ---- molho por cima: maionese, creme de leite, cheiro-verde (2 colheres), sal e pimenta
          cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: c0 };
          const capTop = add3(cap.centro, [0, 0.024 * capK + 0.002, 0]);
          const tM = B.s6;
          if (t < T.meia3 - 0.3) {
            const entra = S(t, tM + 0.55, tM + 0.95), vira = S(t, tM + 1.15, tM + 1.5), sai = S(t, tM + 1.95, tM + 2.35);
            const d = despeja(xic1, 1, add3(capTop, [0.025, 0.09, 0]), entra, vira, sai, 1.9, [0.03, 0.3, -0.5], 0);
            xic1.userData.agua.visible = vira < 0.55;
            cm.mb = { mundo: d.alvoMao };
            depois.push(() => {
              d.depois();
              const tb0 = tM + 1.35, tb1 = tM + 1.62;
              blob.visible = t > tb0 && t < tb1 + 0.05;
              if (blob.visible) {
                const b0 = AC.bicoMundo(xic1);
                const u = clamp((t - tb0) / (tb1 - tb0));
                const pb = mix3(b0, capTop, u * u);
                blob.position.set(...pb); blob.scale.set(0.022, 0.02 * (1 + 0.6 * u) * (u > 0.97 ? 0.5 : 1), 0.022);
              }
            });
          } else if (t < T.duas2 - 0.25) {
            const entra = S(t, T.meia3 - 0.3, T.meia3 + 0.05), vira = S(t, T.meia3 + 0.25, T.meia3 + 0.5) * (1 - S(t, T.meia3 + 1.1, T.meia3 + 1.3)), sai = S(t, T.meia3 + 1.25, T.meia3 + 1.55);
            const d = despeja(xic2, 1, add3(capTop, [0.03, 0.1, 0]), entra, vira, sai, 1.8, [0.03, 0.3, -0.5], 0);
            xic2.userData.agua.visible = t < T.meia3 + 0.9;
            cm.mb = { mundo: d.alvoMao };
            depois.push(() => { d.depois(); fioCreme.set(t, T.meia3 + 0.42, T.meia3 + 1.08, () => AC.bicoMundo(xic2), capTop, 0.0048); });
          } else if (t < T.sal - 0.1) {
            // colher de cheiro-verde: vira, sobe pra fora, volta cheia, vira de novo
            const t1 = T.duas2 - 0.25;
            const ent = S(t, t1, t1 + 0.35), v1 = S(t, t1 + 0.5, t1 + 0.75), fora = S(t, t1 + 0.8, t1 + 1.02) * (1 - S(t, t1 + 1.05, t1 + 1.3));
            const v2 = S(t, t1 + 1.4, t1 + 1.65), sai = S(t, t1 + 1.75, t1 + 2.0);
            const vira = t < t1 + 1.0 ? v1 : v2;
            capVerde.visible = !(t > t1 + 0.6 && t < t1 + 1.05) && !(t > t1 + 1.5);
            colS.visible = true;
            const acima = add3(capTop, [0.01, 0.075, 0]);
            const cc = mix3(add3(acima, [0.03, 0.3, -0.5]), acima, ent * (1 - sai) * (1 - fora));
            colS.position.set(...cc); colS.rotation.set(-0.4, 0, -0.3 - 1.4 * vira);
            cm.mb = { mundo: pega(colS, [0, 0.13, 0]) };
            depois.push(() => {
              prende(colS, 1, [0, 0.13, 0]);
              verdePo1.set(t, t1 + 0.55, t1 + 0.8, local(colS, [0, 0, 0]), capTop, 0.0034);
              verdePo2.set(t, t1 + 1.45, t1 + 1.7, local(colS, [0, 0, 0]), capTop, 0.0034);
            });
          } else {
            // pitadas: sal e depois pimenta, saindo dos dedos
            const ent = S(t, T.sal - 0.15, T.sal + 0.1), sai = S(t, T.pimenta + 0.5, T.pimenta + 0.8);
            const esf = 0.005 * Math.sin(t * 24);
            const pm = add3(capTop, [0.015 + esf, 0.15, 0.0]);
            cm.mb = { mundo: mix3(add3(pm, [0.03, 0.22, -0.45]), pm, ent * (1 - sai)) };
            depois.push(() => {
              const m = chef.mao(1);
              salPo.set(t, T.sal + 0.05, T.sal + 0.35, [m.x, m.y - 0.03, m.z], capTop, 0.0024);
              pimPo.set(t, T.pimenta + 0.08, T.pimenta + 0.38, [m.x, m.y - 0.03, m.z], capTop, 0.0022);
            });
          }
        } else {
          // ---- mistura tudo (colher de servir)
          cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: c0 };
          const ent = S(t, B.s7 - 0.05, B.s7 + 0.2);
          const ang = (t - B.s7) * 8.5;
          const pc = add3(topoD, [0.07 * Math.cos(ang), -0.012 + 0.008 * Math.sin(ang * 2), 0.045 * Math.sin(ang)]);
          colSv.visible = true;
          colSv.position.set(...mix3(add3(pc, [0.04, 0.15, -0.3]), pc, ent)); colSv.rotation.set(0.35, -0.5 + 0.3 * Math.sin(ang), 0);
          cm.mb = { mundo: pega(colSv, colSv.userData.pega) };
          depois.push(() => prende(colSv, 1, colSv.userData.pega));
        }
      } else {
        // ---- a travessa vai pra geladeira (plano médio); 1 H DE GELADEIRA
        gel.abrir(0.72);
        posa(CGL, 0.35);
        cm = { pos: CGL, rot: 0.35, olhar: PRATV };
        const leva = S(t, B.s7b + 0.08, B.s7b + 0.85), larga = S(t, B.s7b + 0.95, B.s7b + 1.38);
        const pv = mix3(local(chef.corpo, [0.36, 0.82, 0.44]), PRATV, leva);
        pv[1] += 0.04 * Math.sin(Math.PI * leva) * (leva < 1 ? 1 : 0);
        travessaBoa(pv, {});
        trav.g.rotation.set(0, 0, 0);
        const alca = add3(pv, [-0.152, 0.088, 0.0]);
        cm.mb = { mundo: mix3(alca, local(chef.corpo, [0.3, 0.62, 0.2]), larga) };
      }
    } else if (t < B.s9) {
      // ============ PARECE ESTRANHO: a maionese de pote com auréola (não é a vilã); a travessa esquecida no sol com bactérias
      poteM.visible = true; poteM.position.set(...JAR); poteM.rotation.set(0, 0.15, 0);
      const pula = 0.012 * Math.abs(Math.sin((t - T.maio4 - 0.3) * 9)) * S(t, T.maio4 + 0.3, T.maio4 + 0.4) * (1 - S(t, T.maio4 + 1.1, T.maio4 + 1.3));
      poteM.position.y += pula;
      poteM.userData.rosto.visible = t > T.maio4 + 0.25;
      const desce = S(t, T.maio4 - 0.15, T.maio4 + 0.4);
      aur.visible = t > T.maio4 - 0.15;
      aur.position.set(...add3(JAR, [0, lerp(0.42, 0.2, desce) + pula + 0.006 * Math.sin(t * 3), 0])); aur.rotation.set(0.18, t * 0.8, 0);
      okEm(add3(JAR, [0.085, 0.11, 0.05]), pop(t, T.nao + 0.05, 0.35), 1.15);
      const quente = S(t, T.perigo, T.perigo + 1.2);
      const topo = travessaBoa(TRV, { corDomo: new THREE.Color(COR.creme).lerp(new THREE.Color('#e8cf8e'), 0.6 * quente).getStyle() });
      sol.visible = t > T.perigo + 0.05;
      if (sol.visible) { const ks = pop(t, T.perigo + 0.05, 0.4); sol.position.set(...add3(TRV, [0.02, 0.3, -0.05])); sol.quaternion.copy(tela.q); sol.rotateZ(t * 0.7); sol.scale.setScalar(Math.max(0.001, ks)); }
      bacs.forEach((b, i) => {
        const t0 = T.travessa + 0.1 + i * 0.28;
        const k = pop(t, t0, 0.4);
        if (k <= 0.001) return;
        const a = i * 1.05 + 0.4, d = 0.25 + 0.5 * ((i * 0.37) % 1);
        const yy = DOMO.h * Math.sqrt(1 - d * d);
        const p = add3(domoEm(TRV), [Math.cos(a) * d * DOMO.rx, yy + 0.034 * k, Math.sin(a) * d * DOMO.rz]);
        b.aplicar({ pos: p, s: 0.027 * k, yaw: 0.1 * Math.sin(t * 2 + i), rot: 0.15 * Math.sin(t * 5 + i), braco: 1, olhos: 'aberto', boca: 'sorri', t });
        b.g.visible = true;
      });
      void topo;
    } else if (t < B.s10) {
      // ============ DUAS HORAS fora da geladeira, no máximo; no calorão, uma (ampulheta 2 H -> 1 H, termômetro)
      travessaBoa(TRV, {});
      poteM.visible = true; poteM.position.set(...JAR); poteM.rotation.set(0, 0.15, 0);
      const ka = pop(t, T.duasH, 0.4);
      amp.g.visible = ka > 0.001; amp.g.position.set(...AMP); amp.g.scale.setScalar(Math.max(0.001, ka) * 1.15); amp.g.rotation.set(0, -0.1, 0);
      const um = t > T.uma2 - 0.1;
      amp.rotulo(um ? '1 H' : '2 H');
      if (um) amp.g.scale.multiplyScalar(1 + 0.12 * Math.sin(Math.PI * S(t, T.uma2 - 0.1, T.uma2 + 0.2)));
      amp.set(0.55 * S(t, T.duasH + 0.3, T.calorao - 0.2) + 0.45 * S(t, T.uma2, T.uma2 + 0.55));
      const kt = pop(t, T.calorao, 0.4);
      termo.g.visible = kt > 0.001; termo.g.position.set(...THM); termo.g.scale.setScalar(Math.max(0.001, kt) * 1.1); termo.g.rotation.set(0, -0.25, 0);
      termo.set(0.15 + 0.8 * S(t, T.calorao + 0.15, T.calorao + 0.85));
      const ks = pop(t, T.calorao + 0.1, 0.4);
      sol.visible = ks > 0.001;
      if (sol.visible) { sol.position.set(...add3(THM, [-0.09, 0.4, 0])); sol.quaternion.copy(tela.q); sol.rotateZ(t * 0.7); sol.scale.setScalar(ks * 1.2); }
      plMesa.userData.set(linhasEm(t, [T.duasH, T.calorao]));
    } else if (t < B.s11) {
      // ============ batata palha só na hora: chuva crocante; flash da murcha (X)
      const flash = t >= T.senao - 0.05;
      if (!flash) {
        cm = { pos: CM, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: TRV };
        const tq = (i) => T.batata2 + 0.45 + (i / 400) * 1.3;
        const topo = travessaBoa(TRV, { palha: 1, palhaQueda: (i) => S(t, tq(i), tq(i) + 0.2) });
        const entra = S(t, B.s10, B.s10 + 0.35), vira = S(t, B.s10 + 0.35, B.s10 + 0.6), sai = S(t, T.servir + 0.1, T.servir + 0.45);
        const d = despeja(pac, 1, add3(topo, [0.025, 0.1, 0]), entra, vira, sai, 2.0, [0.03, 0.12, -0.32], 0);
        cm.mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); palhaCai.set(t, T.batata2 + 0.35, T.batata2 + 1.6, () => AC.bicoMundo(pac), add3(topo, [0, 0.0, 0]), 0.0055); });
        const crec = S(t, T.batata2 + 0.5, T.batata2 + 0.7) * (1 - S(t, T.servir + 0.3, T.servir + 0.6));
        fais.set((i) => add3(topo, [Math.cos(i * 2.3) * 0.11 * ((i * 0.41) % 1), -0.02, Math.sin(i * 2.3) * 0.11 * ((i * 0.41) % 1) + 0.02]), crec, t, tela.q, 0.022);
      } else {
        const sup = travessaRuim(TRV, t);
        xisEm(add3(sup, [0, 0.07, 0.06]), pop(t, T.merda, 0.35), 1.35);
        const kv = S(t, T.senao - 0.05, T.senao + 0.15);
        vin.visible = true; tela.pin(vin, 0.5, 0.5, 1.0, vin.userData.larg, 0.3, 1); vin.material.opacity = kv;
      }
    } else {
      // ============ FECHO: de gorro, apresenta o salpicão (palmas pra cima); SALPICÃO DE FRANGO; FALTAM 19 e aponta pro lado
      travessaBoa(TRV, { palha: 1 });
      poteM.visible = true; poteM.position.set(...JAR); poteM.rotation.set(0, 0.15, 0);
      if (t < B.s12) {
        const ab = S(t, B.s11 + 0.05, B.s11 + 0.4) * (1 - S(t, B.s12 - 0.3, B.s12));
        const q2 = 0.015 * Math.sin((t - B.s11) * 7) * Math.exp(-(t - B.s11) * 1.5);
        cm = { pos: CM, rot: 0, ma: { local: mix3([-0.3, 0.5, 0.08], [-0.3, 0.76 + q2, 0.42], ab) }, mb: { local: mix3([0.3, 0.5, 0.08], [0.3, 0.76 + q2, 0.42], ab) }, olhar: t < T.parabens + 0.5 ? TRV : c.pos };
        abre = ab; palmaCima = true;
        if (t > T.parabens) conf.set([1.45, 2.0, 0.35], T.parabens + 0.05, t);
      } else {
        const ap = S(t, B.s12 + 0.15, B.s12 + 0.65);
        const bal = 0.02 * Math.sin((t - T.segue) * 8) * S(t, T.segue, T.segue + 0.2) * (1 - S(t, T.segue + 1.2, T.segue + 1.5));
        cm = { pos: CM, rot: 0.08, ma: { local: [-0.3, 0.5, 0.08] }, mb: { local: mix3([0.3, 0.5, 0.08], [0.56, 1.1 + bal, 0.28], ap) }, olhar: c.pos };
        aponta1 = ap;
      }
      chef.expressao('feliz');
    }

    // piscada natural (olhos abertos com piscadas curtas)
    { const cb = chef.cab; if (!(t >= B.s1 && t < B.s2) && cb.olhoE.visible && cb.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } }
    // a Cozinheira
    chef.g.visible = !!cm;
    if (cm) {
      const me = cm.maoEsc ?? 0.72;
      chef.bracos.forEach((br) => br.mao.scale.setScalar(me));
      posa(cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.balZ) { chef.corpo.rotation.z = cm.balZ; chef.g.updateMatrixWorld(true); }
      if (cm.olhar) olha(cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.cabZ) chef.cab.g.rotation.z += cm.cabZ;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = cm.fino ?? (me < 0.7 ? 0.72 : 1);
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      // mãos abertas (gesto da série e o "tcharam" do fecho)
      abertas.forEach((m, i) => {
        const br = chef.bracos[i], lado = br.s;
        m.visible = abre > 0.01;
        if (!m.visible) return;
        m.position.copy(br.mao.position);
        if (palmaCima) m.rotation.set(Math.PI / 2 - 0.3, Math.PI, -lado * 0.15);
        else if (palmaDentro) m.rotation.set(0, -lado * 1.12, -lado * 0.06);
        else m.rotation.set(-0.05, lado * 0.35, -lado * 0.18);
        m.scale.setScalar(Math.max(0.001, abre) * 1.55);
        br.mao.scale.setScalar(me * (1 - 0.6 * abre));
      });
      const brD = chef.bracos[1];
      dedo.visible = aponta1 > 0.01;
      if (dedo.visible) {
        dedo.position.copy(brD.mao.position);
        dedo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), brD.mao.position.clone().sub(brD.cot.position).normalize());
        dedo.scale.setScalar(Math.max(0.001, aponta1) * 1.5);
        brD.mao.scale.setScalar(me * (1 - 0.7 * aponta1));
      }
    }
    for (const f of depois) f();

    // ---------------- placas (presas à tela, entre 11% e 30% da altura; uma por vez)
    // série: entra grande com o sininho e vai pro canto; o selo fica até o fim
    const kIn = t < T.trend ? 0 : clamp(pop(t, T.trend, 0.4), 0, 1.2);
    const mv = S(t, T.hoje - 0.1, T.hoje + 0.55);
    const SEL = { x: 0.2, y: 0.085, l: 0.32 };
    plSerie.visible = kIn > 0.002 && mv < 0.999;
    if (plSerie.visible) {
      const xf = lerp(0.5, SEL.x, mv), yf = lerp(0.17, SEL.y, mv), lf = lerp(0.86, SEL.l, mv);
      tela.pin(plSerie, xf, yf, lf, plSerie.userData.larg, 0.3, kIn);
      plSerie.material.opacity = 1 - S(mv, 0.75, 1);
      const kS = kIn * (1 - S(mv, 0, 0.4));
      sino.visible = kS > 0.01;
      if (sino.visible) {
        const hP = lf * (0.34 / 0.9) * (W / H);
        tela.pin(sino, xf + lf * 0.45, yf - hP * 0.42, 0.11, sino.userData.larg, 0.29, kS);
        sino.rotateZ(0.45 * Math.sin((t - T.trend) * 10) * Math.exp(-(t - T.trend) * 0.6));
      }
    } else sino.visible = false;
    const kSel = S(mv, 0.75, 1);
    selo.visible = kSel > 0.01;
    if (selo.visible) { tela.pin(selo, SEL.x, SEL.y, SEL.l, selo.userData.larg, 0.31, 1); selo.material.opacity = kSel; }
    // medidas
    tela.janela(plCeb, t, T.cebola - 0.05, B.s3 - 0.05, 0.5, 0.215, 0.58, plCeb.userData.larg, 0.3);
    tela.janela(plRosa, t, T.nada + 0.1, T.desfia + 0.9, 0.5, 0.172, 0.6, plRosa.userData.larg, 0.3);
    plFrio.userData.set([1]);
    tela.janela(plFrio, t, T.frango2, B.s5 - 0.05, 0.5, 0.17, 0.86, plFrio.userData.larg, 0.3);
    plMolho.userData.set(linhasEm(t, [T.meia2, T.meia3, T.duas2]));
    tela.janela(plMolho, t, T.meia2 - 0.05, T.sal - 0.1, 0.5, 0.215, 0.82, plMolho.userData.larg, 0.3);
    plSal.userData.set(linhasEm(t, [T.sal + 0.2, T.pimenta]));
    tela.janela(plSal, t, T.sal + 0.2, B.s7b - 0.05, 0.5, 0.19, 0.74, plSal.userData.larg, 0.3);
    plRosa.userData.set([1]); plHora.userData.set([1]); plPalha.userData.set([1]);
    tela.janela(plHora, t, T.umaHora + 0.18, B.s8 + 0.7, 0.5, 0.17, 0.72, plHora.userData.larg, 0.3);
    tela.janela(plMesa, t, T.duasH, B.s10 - 0.05, 0.5, 0.198, 0.72, plMesa.userData.larg, 0.3);
    tela.janela(plPalha, t, T.batata2 + 0.4, T.senao + 0.3, 0.5, 0.17, 0.86, plPalha.userData.larg, 0.3);
    tela.janela(plNome, t, T.parabens + 0.05, B.s12 + 0.05, 0.5, 0.2, 0.62, plNome.userData.larg, 0.3);
    const kf = t < T.faltam ? 0 : pop(t, T.faltam, 0.45);
    plFaltam.visible = kf > 0.002;
    if (plFaltam.visible) tela.pin(plFaltam, 0.69, 0.2, 0.5, plFaltam.userData.larg, 0.3, kf);
    if (!(t >= B.s4b && t < B.s5) && !(t >= T.senao - 0.05 && t < B.s11)) vin.visible = false;
  }

  return { camera, atualizar, rotulos: [] };
}
