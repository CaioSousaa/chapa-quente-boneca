// Culinária, Ep. 81 (Natal, receita 6/20): torta fria de frango. Vídeo 100% 3D com a Cozinheira de sempre (voz Bea) e
// dois personagens natalinos (natalinos.js): o Papai Noel (noel) e o gnomo/duende (duende). Cada um mexe a boca só nas
// próprias palavras (campo "quem" do palavras.json).
// Gancho (Noel): close da torta fria desabando na travessa da mesa da ceia (camadas escorregando, maionese escorrendo,
// batata palha caindo); o Noel debruçado, indignado, aponta. Duende: em pé na mesa, emburrado, aponta o pote de maionese;
// o Noel olha pra ele. Série: plano médio, fala natural, piscadinha em "torta", placa 6/20 que vira selo.
// Receita: peito na pressão (água, 3 louros, 2 cravos, 5 pimentas, tampa, 15 min); desfia com dois garfos (jarra de caldo);
// refogado na frigideira (cebola, alho, frango, molho em filete, requeijão em colheradas); sal só no fim e esfria; filme na
// forma; pão sem casca apertado e pincelado com caldo; maionese, recheio, 3 camadas, fecha com pão. Duende de novo na
// bancada apontando o pote; ela responde calma (o pote ganha auréola), o duende fica sem graça; o frango morno com
// bactérias vai pra geladeira; forma 4 h na geladeira; desenforma, cobre de maionese, batata palha e azeitona; mesa da
// ceia com ampulheta 2 H -> 1 H; o Noel prova a fatia firme e faz joinha; fecho de gorro com TORTA FRIA e FALTAM 14,
// o Noel e o duende comemorando ao lado. Regras: legenda a 80%; closes só com braço fino; objetos presos à mão resolvida.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, clamp, lerp } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, folhaLouro, solzinho } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { Geladeira, mesa } from './pecas54.js';
import { ilha, tigela } from './pecas55.js';
import { Tiras } from './pecas57.js';
import { Peito, pacotePalha, caneca } from './pecas65.js';
import { Bacteria } from './gente54.js';
import { maoAponta, poteMaionese, aureola, Ampulheta, Termometro, bolaNatal, guardanapo } from './pecas71.js';
import { PiscaPisca, gorro, polegar, Lencol, matFilme, placaSerie, placaFaltam, relogioPlaca, placaTexto } from './pecas73.js';
import { saleiro, Fogo } from './pecas78.js';
import { Noel, Duende, bocaDe, falar } from './natalinos.js';
import {
  Torta, TF, Forma, fatiaPao, travessa, pratinho, Pressao, Frigideira, jarraCaldo, tigelinhaPicado, caixaMolho, copoRequeijao,
  colherServir, cravo,
} from './pecas81.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff2e2, chao: 0xb08a60, sol: 2.15, corSol: 0xffe8cc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['desabamento', 'pressão', 'caldo', 'requeijão', 'fim', 'apertado', 'camadas', 'vilã', 'geladeira', 'firmar', 'máximo', 'ceia'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), FZ = new THREE.Vector3(0, 0, 1);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const fimDe = (s, n = 1) => tempos.quando(s, n).fim;
  const T = {
    torta1: q('Torta'), desab: q('desabamento'), culpa: q('Culpa'), pote1: q('pote'), veio: q('véio'),
    trend: q('Trend'), eHoje: q('e hoje'), torta2: q('torta', 2),
    peito: q('Peito'), pressao: q('pressão'), tres1: q('três'), agua: q('água'), tres2: q('três', 2), louro: q('louro'),
    dois: q('dois'), cravos: q('cravos'), cinco: q('cinco'), pimenta: q('pimenta'), quinze: q('Quinze'), minutos: q('minutos'),
    desfia: q('Desfia'), guarda: q('guarda'), caldo1: q('caldo'),
    refoga: q('Refoga'), meia: q('meia'), cebola: q('cebola'), tres3: q('três', 3), alho: q('alho'), oFrango: q('o frango'), trezentos: q('trezentos'),
    tomate: q('tomate'), um: q('um copo'), requeijao1: q('requeijão'),
    sal: q('Sal'), fim: q('fim'), salga: q('salga'), esfria: q('esfria'),
    forma: q('Forma'), filme: q('filme'), plastico: q('plástico'), pao1: q('Pão'), apertado: q('apertado'), pincelado: q('pincelado'), caldo2: q('caldo', 2),
    meiaX: q('Meia xícara'), duas: q('duas de recheio'), tresC: q('três camadas'), fecha: q('fecha'), pao2: q('com pão'),
    olha: q('Olha'), pote2: q('pote', 2), porra2: q('porra', 2),
    parece: q('Parece'), vila: q('vilã'), maio4: q('maionese', 4), frango3: q('o frango', 2), fora: q('fora'), gel1: q('geladeira'),
    quatro: q('Quatro'), firmar: q('firmar'),
    desenforma: q('Desenforma'), cobre: q('cobre'), batata: q('batata'), azeitona: q('azeitona'),
    naMesa: q('Na mesa'), duasH: q('duas horas'), calorao: q('calorão'), uma: q('uma'),
    ho: q('Ho'), essa: q('Essa'), aguenta: q('aguenta'), ceia1: q('ceia'),
    parabens: q('Parabéns'), agora: q('Agora'), torta3: q('torta', 3), faltam: q('Faltam'), segue: q('Segue'),
  };
  const B = {
    b1: T.torta1 - 0.12, b2: T.culpa - 0.28, b3: T.trend - 0.14, b4: T.peito - 0.12, b5: T.desfia - 0.14, b6: T.refoga - 0.14,
    b7: T.sal - 0.22, b8: T.forma - 0.1, b9: T.meiaX - 0.1, b9b: T.tresC - 0.06, b10: T.olha - 0.2, b11: T.frango3 - 0.1,
    b12: T.quatro - 0.1, b13: T.desenforma - 0.12, b14: T.naMesa - 0.12, b15: T.ho - 0.2, b16: T.parabens - 0.1, b17: T.faltam - 0.05,
  };
  for (const [k, v] of Object.entries(T)) if (!Number.isFinite(v)) console.warn('T inválido', k);
  for (const [k, v] of Object.entries(B)) if (!Number.isFinite(v)) console.warn('B inválido', k);
  const bocaBea = bocaDe(tempos.palavras, 'bea'), bocaNoel = bocaDe(tempos.palavras, 'noel'), bocaDuende = bocaDe(tempos.palavras, 'duende');

  // ---------------------------------------------------------------- cenário (layout do ep. 71)
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  coz.g.children.forEach((o) => { const p = o.position; if (p.x > 2.4 && p.x < 3.25 && p.z > -1.05 && p.z < -0.2 && p.y < 2.0) o.visible = false; });
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  il.traverse((o) => { if (o.isInstancedMesh) o.visible = false; });
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  const W0 = [-0.95, TOPO, 0.75];
  const FM = [-0.95, TOPO + 0.005, 0.8];          // forma (fundo interno)
  const PO = [-0.72, TOPO, 0.9];                  // pote de maionese na bancada
  const TR = [-1.27, TOPO, 0.9];                  // tigela do recheio
  const JC = [-1.25, TOPO, 0.68];                 // jarra de caldo
  const GI = [-0.45, TOPO, 0.72];                 // duende na bancada
  const MS = [1.45, 0, 0.75];
  const ms = mesa(1.15, 0.72, 0.78); ms.position.set(...MS); scene.add(ms);
  const MT = ms.userData.topo;
  const TRV = [1.3, MT, 0.6];                     // travessa da torta na mesa
  const JAR = [1.56, MT, 0.86];                    // pote de maionese na mesa (gancho)
  const GN = [1.72, MT, 0.66];                     // duende na mesa (gancho)
  const GN2 = [0.98, MT, 0.74];                   // duende na mesa (fecho)
  const AMP = [1.57, MT, 0.72], THM = [1.66, MT, 0.58];
  const PRF = [1.84, MT, 0.62];                   // pratinho da fatia do Noel
  const gdn = guardanapo(); gdn.position.set(1.0, MT, 0.48); gdn.rotation.y = -0.3; scene.add(gdn);
  const bola = bolaNatal(); bola.position.set(1.95, MT, 0.95); scene.add(bola);
  const bola2 = bolaNatal('#1f8a46'); bola2.position.set(0.95, MT, 1.0); bola2.rotation.y = 1.2; scene.add(bola2);
  const GL = [2.82, 0, -0.62];
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const PRAT = [2.72, 0.956, -0.55];
  const PRATB = [2.8, 0.506, -0.6];               // prateleira de baixo (forma)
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

  // ---------------------------------------------------------------- personagens
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const toque = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  const gor = gorro(); gor.position.set(0, 0.3, 0); toque.add(gor);
  const copa = toque.children.filter((c, i) => i > 0 && c !== gor);
  const dedo = () => grupo([malha(new THREE.CapsuleGeometry(0.015, 0.05, 3, 6), mat('#d9a27a', { rugosidade: 0.85 }), [0, 0.06, 0])]);
  const indic = dedo(); chef.bracos[1].mao.add(indic);
  const indicE = dedo(); chef.bracos[0].mao.add(indicE);
  const noel = new Noel(); noel.g.scale.setScalar(1.3); scene.add(noel.g);
  const duende = new Duende(); duende.g.scale.setScalar(0.36); scene.add(duende.g);
  const apN = maoAponta(); noel.corpo.add(apN);
  const apD = maoAponta(); duende.corpo.add(apD);
  const polN = polegar(); noel.bracos[0].mao.add(polN);
  const polD = polegar(); duende.bracos[1].mao.add(polD);

  // ---------------------------------------------------------------- objetos
  const tRuim = new Torta(TF.L, { seed: 3 }); scene.add(tRuim.g);
  const tor = new Torta(TF.L); scene.add(tor.g);                                   // a da receita
  const tCort = new Torta(TF.L - 0.05, { seed: 5 }); scene.add(tCort.g);           // pronta, sem uma fatia
  const fatia = new Torta(0.045, { seed: 9 }); scene.add(fatia.g);                  // a fatia firme
  const trav = travessa(); scene.add(trav);
  const trav2 = travessa(); scene.add(trav2);
  const prt = pratinho(); scene.add(prt);
  const forma = new Forma(); scene.add(forma.g);
  const filme = new Lencol(scene, 0.42, 0.3, new THREE.MeshPhysicalMaterial({ color: '#eaf6ff', roughness: 0.06, metalness: 0.05, clearcoat: 1, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), 34, 0.0012);
  const fatias = [0, 1, 2].map(() => { const f = fatiaPao(); const g = grupo([f]); scene.add(g); return g; });
  const tampaPao = grupo([fatiaPao(TF.L)]); scene.add(tampaPao);
  const pp = new Pressao(); scene.add(pp.g);
  const peito = new Peito(0.13); peito.g.scale.setScalar(1.3); scene.add(peito.g);
  const louros = [0, 1, 2].map(() => { const l = folhaLouro(0.04); scene.add(l); return l; });
  const cravos = [0, 1].map(() => { const c = cravo(); c.scale.setScalar(1.3); scene.add(c); return c; });
  const pims = instMini('#1d1712', 5);
  const can = caneca('#ffffff'); can.userData.liq.material = new THREE.MeshPhysicalMaterial({ color: '#d6ecf3', roughness: 0.05, transparent: true, opacity: 0.8 }); can.scale.setScalar(1.15); scene.add(can);
  const fogoP = new Fogo(scene, 16);
  const tigF = tigela('#3f8cff'); tigF.userData = { pega: [0.093, 0.07, 0], bico: [-0.093, 0.075, 0] }; scene.add(tigF);
  const frango = new Tiras(scene, 30);
  const gf1 = garfo(), gf2 = garfo(); gf1.scale.setScalar(0.8); gf2.scale.setScalar(0.8); scene.add(gf1, gf2);
  const jc = jarraCaldo(); scene.add(jc);
  const fr = new Frigideira(); scene.add(fr.g);
  const tCeb = tigelinhaPicado('#f3ecdc'); scene.add(tCeb);
  const tAlho = tigelinhaPicado('#f8f1d6', 0.038); scene.add(tAlho);
  const cxM = caixaMolho(); cxM.scale.setScalar(1.1); scene.add(cxM);
  const cpR = copoRequeijao(); cpR.scale.setScalar(1.1); scene.add(cpR);
  const sal = saleiro(); scene.add(sal);
  const pinc = AC.pincel(); pinc.scale.setScalar(1.2); scene.add(pinc);
  const esp = AC.espatula(); esp.scale.setScalar(1.2); scene.add(esp);
  const espMaio = malha(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshPhysicalMaterial({ color: '#fbf4de', roughness: 0.22, clearcoat: 0.6 }), [0, 0.012, 0.006], undefined, [0.02, 0.012, 0.01]); esp.add(espMaio);
  const colS = colherServir(); scene.add(colS);
  const colRech = malha(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshPhysicalMaterial({ color: '#e19a72', roughness: 0.4, clearcoat: 0.3 }), [0, 0.006, 0], undefined, [0.026, 0.016, 0.03]); colS.add(colRech);
  const tigR = tigela('#ffffff'); scene.add(tigR);
  const tigRm = malha(new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2), fr.mMonte, [0, 0.02, 0], undefined, [0.08, 0.035, 0.08]); tigR.add(tigRm);
  const poteB = poteMaionese(); poteB.scale.setScalar(1.25); scene.add(poteB);
  const poteM = poteMaionese(); poteM.scale.setScalar(1.25); scene.add(poteM);
  const aur = aureola(0.05); scene.add(aur);
  const pac = pacotePalha(); pac.scale.setScalar(1.2); scene.add(pac);
  const garfoN = garfo(); garfoN.scale.setScalar(0.7); scene.add(garfoN);
  const pedaco = new Torta(0.022, { P: 0.03, seed: 13, nPalha: 8 }); pedaco.aplicar({ cob: 1, palha: 1 }); pedaco.g.scale.setScalar(0.9); garfoN.add(pedaco.g);
  const amp = new Ampulheta(); scene.add(amp.g);
  const termo = new Termometro(); scene.add(termo.g);
  const sol = solzinho(0.055); scene.add(sol);
  const bacs = Array.from({ length: 5 }, () => { const b = new Bacteria(); scene.add(b.g); return b; });
  const GOTA = new THREE.IcosahedronGeometry(1, 1), CUB = new THREE.BoxGeometry(1, 1, 1);
  const cebCai = new Queda(scene, CUB, new THREE.MeshPhysicalMaterial({ color: '#f3ecdc', roughness: 0.3 }), 18, { jit: 0.04 });
  const alhoCai = new Queda(scene, CUB, new THREE.MeshPhysicalMaterial({ color: '#f8f1d6', roughness: 0.3 }), 12, { jit: 0.03 });
  const frCai = new Queda(scene, CUB, mat('#efd3a8', { rugosidade: 0.6 }), 18, { jit: 0.03, esc: [3, 1.2, 1.4] });
  const reqCai = new Queda(scene, GOTA, new THREE.MeshPhysicalMaterial({ color: '#fbf8f0', roughness: 0.25, clearcoat: 0.5 }), 3, { jit: 0.03 });
  const pimCai = new Queda(scene, GOTA, mat('#1d1712', { rugosidade: 0.6 }), 5, { jit: 0.02 });
  const salPo = new Queda(scene, CUB, mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 26, { jit: 0.03 });
  const palhaCai = new Queda(scene, CUB, new THREE.MeshStandardMaterial({ color: '#f2c14a', roughness: 0.38, emissive: '#5a3800', emissiveIntensity: 0.22 }), 60, { jit: 0.07, esc: [5, 0.5, 0.5] });
  const palhaRuim = new Queda(scene, CUB, new THREE.MeshStandardMaterial({ color: '#e2ad45', roughness: 0.5 }), 26, { jit: 0.04, esc: [5, 0.5, 0.5] });
  const fioAgua = new Fio(scene, '#d6ecf3', { opacidade: 0.75 });
  const fioMolho = new Fio(scene, '#b8291b', { opacidade: 0.97 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.6, ordem: 9 });
  const frio = new Faiscas(scene, 18, '#dff6ff');
  const fais = new Faiscas(scene, 16, '#fff6c2');
  const conf = new Confete(scene, 140);
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.material) { o.material = new THREE.MeshBasicMaterial({ color: '#e8160c', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 12; } });
  const OK1 = check(0.07); scene.add(OK1);

  /** n bolinhas instanciadas (grãos de pimenta boiando). */
  function instMini(cor, n) {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat(cor, { rugosidade: 0.6 }), n);
    m.castShadow = false; scene.add(m);
    return m;
  }

  // ---------------------------------------------------------------- placas
  const plSerie = placaSerie(6, false), plCanto = placaSerie(6, true);
  const pl = (linhas, o = {}) => placaLinhas(linhas, { larg: o.larg ?? 0.78, lh: o.lh ?? 0.1, fonte: o.fonte ?? 0.6, faixa: o.faixa });
  const plPressao = pl(['3 XÍC. DE ÁGUA', '3 LOUROS · 2 CRAVOS', '5 GRÃOS DE PIMENTA']);
  const pl15 = pl(['15 MIN DE PRESSÃO'], { larg: 0.62 });
  const plRef = pl(['½ CEBOLA · 3 DENTES DE ALHO', '300 g DE MOLHO DE TOMATE', '1 COPO DE REQUEIJÃO'], { larg: 0.9 });
  const plSal = pl(['SAL SÓ NO FIM', 'REQUEIJÃO JÁ SALGA'], { larg: 0.7 });
  const plPao = pl(['FILME PLÁSTICO NA FORMA', 'PÃO APERTADO + CALDO'], { larg: 0.86 });
  const plMont = pl(['½ XÍC. MAIONESE', '2 XÍC. RECHEIO', '3 CAMADAS'], { larg: 0.66 });
  const plFrio = pl(['FRANGO FORA DA GELADEIRA'], { larg: 0.9, faixa: false });
  const pl4h = pl(['4 H DE GELADEIRA'], { larg: 0.62 });
  const plMesa = pl(['MESA: MÁX. 2 H', 'CALOR: 1 H'], { larg: 0.66 });
  const relog = relogioPlaca();
  const plNome = placaTexto(['TORTA FRIA'], { fundo: '#ffffff', larg: 0.78, lh: 0.17, fonte: 0.74 });
  const plFaltam = placaFaltam('FALTAM 14');
  const placas = [plSerie, plCanto, plPressao, pl15, plRef, plSal, plPao, plMont, plFrio, pl4h, plMesa, relog, plNome, plFaltam];
  for (const p of placas) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1.5), el + (o.sobe ?? 0.5), fov, o.ateTy ?? ty, tx) };
  };
  const CG = [-0.55, 0, 0.2], CH = [-0.3, 0, 0.22], CHT = [-0.95, 0, 0.2], CGL = [2.2, 0, 0.1];
  const CM = [1.3, 0, -0.08], CNo = [1.32, 0, -0.22], CN = [1.92, 0, -0.08];
  const PC = add3(PZ, [0, 0.05, 0]);
  const cam = roteiroCamera([
    P(0, add3(TRV, [0.03, 0.05, 0]), 0.66, 18, 24, { ty: 0.52, empurra: 0.86, gira: 7 }),                // close: a torta desabando
    P(B.b1, [1.3, 1.3, 0.2], 2.55, -30, 8, { ty: 0.5, empurra: 0.95 }),                     // o Noel debruçado aponta
    P(B.b2, [1.5, 1.28, 0.3], 2.85, -6, 8, { ty: 0.5, empurra: 0.97 }),                                 // o duende na mesa e o Noel
    P(B.b3, [CG[0], 1.48, 0.25], 3.35, 0, 5, { ty: 0.56, empurra: 0.97 }),                               // série
    P(B.b4, PC, 0.95, 0, 56, { ty: 0.5, empurra: 0.95 }),                                                // pressão
    P(B.b5, add3(W0, [0.05, 0.04, 0]), 1.0, 0, 50, { ty: 0.5 }),                                       // desfia
    P(B.b6, PC, 0.9, 0, 58, { ty: 0.5, empurra: 0.95 }),                                                 // refogado
    P(B.b7, [CH[0] + 0.05, 1.42, 0.3], 3.2, 0, 7, { ty: 0.54, empurra: 0.97 }),                         // sal e esfria
    P(B.b8, add3(FM, [0, 0.07, 0]), 1.05, 0, 58, { ty: 0.5, empurra: 0.85 }),                            // filme e pão
    P(B.b9, add3(FM, [0, 0.08, 0]), 0.8, 6, 52, { ty: 0.5, empurra: 0.96, voo: 0.6 }),                   // maionese e recheio
    P(B.b9b, add3(FM, [0, 0.1, 0.02]), 0.78, -14, 40, { ty: 0.52, empurra: 0.95 }),                      // 3 camadas, fecha com pão
    P(B.b10, [-0.72, 1.42, 0.45], 2.95, 6, 8, { ty: 0.47, empurra: 0.96 }),                              // duende na bancada / vilã
    P(B.b11, [2.38, 1.45, -0.05], 3.6, 4, 8, { ty: 0.47, empurra: 0.97 }),                                 // geladeira: o frango
    P(B.b12, add3(PRATB, [0.0, 0.1, 0.1]), 0.9, -10, 22, { ty: 0.5, empurra: 0.9 }),                      // 4 h de geladeira
    P(B.b13, [-0.92, TOPO + 0.08, 0.82], 1.12, 0, 42, { ty: 0.52, empurra: 0.92 }),                     // desenforma e cobre
    P(B.b14, [1.42, 0.98, 0.62], 1.75, 0, 20, { ty: 0.6, empurra: 0.95 }),                                // mesa: 2 h
    P(B.b15, [1.74, 1.3, 0.3], 2.75, -10, 9, { ty: 0.45, empurra: 0.96 }),                               // o Noel prova
    P(B.b16, [1.5, 1.55, 0.3], 4.1, 0, 8, { ty: 0.45, empurra: 0.97 }),                                 // fecho
    P(B.b17, [1.5, 1.57, 0.3], 4.0, 0, 8, { ty: 0.45, voo: 0.7 }),
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- utilitários
  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (quem, i, obj, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.08) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k, tam = 1) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k * tam)); };
  const despeja = (obj, i, alvo, entra, vira, sai, ang = 1.9, fora = [0.02, 0.08, -0.3], base = 0.3) => {
    const rot = [0, 0, base * (1 - vira) + ang * vira];
    const naMao = AC.maoParaBico(obj, rot, alvo);
    obj.visible = true;
    const alvoMao = mix3(add3(naMao, fora), naMao, entra * (1 - sai));
    return { alvoMao, depois: () => AC.prender(obj, chef, i, rot) };
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const poeT = (tt, pos, rotY, e) => { tt.g.visible = true; tt.g.position.set(...pos); tt.g.rotation.set(0, rotY, 0); tt.aplicar(e); };
  const PY = 0.205;
  const todos = [tRuim.g, tor.g, tCort.g, fatia.g, trav, trav2, prt, forma.g, filme.m, ...fatias, tampaPao, pp.g, peito.g, ...louros, ...cravos, pims, can, tigF, gf1, gf2, jc, fr.g,
    tCeb, tAlho, cxM, cpR, sal, pinc, esp, colS, tigR, poteB, poteM, aur, pac, garfoN, amp.g, termo.g, sol, X1, OK1, indic, indicE, apN, apD, polN, polD, gor];
  const ESTADO_PRONTA = { cob: 1, palha: 1, azeit: 1 };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    bacs.forEach((b) => (b.g.visible = false));
    frango.set([0, 0, 0], 'monte', '#efd3a8', 0);
    for (const f of [cebCai, alhoCai, frCai, reqCai, pimCai, salPo, palhaCai, palhaRuim]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    for (const f of [fioAgua, fioMolho]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    vapor.set([0, 0, 0], 0, t); frio.set(() => [0, 0, 0], 0, t, tela.q); fais.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    fogoP.set([0, 0, 0], 0.1, 0, t);
    gel.abrir(0);
    filme.m.visible = false;
    for (let i = 0; i < 5; i++) pims.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); pims.instanceMatrix.needsUpdate = true;
    poteB.userData.tampa.visible = true; poteM.userData.tampa.visible = true; poteM.userData.rosto.visible = false; poteB.userData.rosto.visible = false;
    copa.forEach((o) => (o.visible = true));
    chef.expressao('feliz'); chef.cab.sorriso.scale.setScalar(1);
    noel.expressao('feliz'); noel.cab.sorriso.scale.setScalar(1);
    duende.expressao('feliz'); duende.cab.sorriso.scale.setScalar(1);
    chef.bracos.forEach((b) => (b.mao.visible = true));
    pp.fechar(0); pp.nivel(0);
    const kLuz = t >= T.faltam ? 1.35 : 0;
    luzes.forEach((l) => l.set(t, kLuz, true));
    let cm = null, nm = null, dm = null;
    const depois = [];

    if (t < B.b3) {
      // ============ GANCHO: a torta fria desabando na travessa da mesa; o Noel debruçado, indignado, aponta; o duende na mesa
      sombra([1.45, 0.85, 0.5]);
      trav.visible = true; trav.position.set(...TRV);
      const dk = 0.28 + 0.72 * S(t, 0, 2.3);
      poeT(tRuim, add3(TRV, [-0.02, trav.userData.fundo, 0]), 0, { desaba: dk, palha: 1, t });
      tRuim.cob.visible = false;
      // batata palha escorregando e caindo pela borda
      depois.push(() => palhaRuim.set(t, 0.0, 2.6, (te) => tRuim.g.localToWorld(new THREE.Vector3(TF.L / 2 + 0.06 * dk, tRuim.H - 0.01, (Math.sin(te * 13) * 0.04))).toArray(), add3(TRV, [0.15, 0.02, 0.0]), 0.0055));
      poteM.visible = true; poteM.position.set(...JAR); poteM.rotation.set(0, -0.5, 0);
      // duende: em pé na mesa, emburrado, aponta o pote (posado antes, para os pontos locais)
      const apD0 = S(t, T.culpa + 0.05, T.culpa + 0.4);
      const pula = Math.abs(Math.sin((t - T.culpa) * 9)) * 0.012 * S(t, T.culpa, T.culpa + 0.1) * (1 - S(t, T.veio + 0.3, T.veio + 0.5));
      posa(duende, add3(GN, [0, pula, 0]), -0.35, 0.05);
      // Noel: debruçado sobre a torta, aponta (mão esquerda na cintura); ouvindo o duende, vira pra ele e cruza os braços
      const inc = 0.16 * S(t, B.b1 - 0.3, B.b1 + 0.4);
      const kCruza = S(t, T.culpa + 0.1, T.culpa + 0.6);
      const aponta = S(t, T.torta1 - 0.25, T.torta1 + 0.15) * (1 - kCruza);
      const alvoT = add3(TRV, [0, 0.08, 0]);
      const viraD = S(t, T.culpa - 0.05, T.culpa + 0.4);
      const sacode = 0.015 * Math.sin(t * 15) * S(t, T.desab, T.desab + 0.2) * (1 - S(t, T.desab + 0.7, T.desab + 0.95));
      const rotN = lerp(0.05, 0.38, viraD), incN = inc * (1 - 0.6 * viraD);
      posa(noel, CNo, rotN, incN);
      const pAp = add3(mix3(local(noel.corpo, [-0.3, 0.62, 0.2]), mix3(local(noel.corpo, [-0.18, 1.05, 0.55]), alvoT, 0.45), S(t, T.torta1 - 0.25, T.torta1 + 0.15)), [0, sacode, 0]);
      nm = {
        pos: CNo, rot: rotN, incl: incN, bracoAp: 0,
        ma: { mundo: mix3(pAp, local(noel.corpo, [0.15, 0.89, 0.34]), kCruza) },
        mb: { local: mix3([0.32, 0.62, 0.05], [-0.15, 0.86, 0.36], kCruza) },
        olhar: viraD > 0.4 ? local(duende.cab.g, [0, 0, 0]) : alvoT, aponta, expr: 'bravo', fala: bocaNoel(t),
      };
      dm = {
        pos: add3(GN, [0, pula, 0]), rot: -0.35, incl: 0.05,
        ma: apD0 > 0.01 ? { mundo: mix3(local(duende.corpo, [-0.3, 0.6, 0.1]), add3(JAR, [0.06, 0.2, 0.0]), apD0 * 0.85) } : { local: [-0.28, 0.62, 0.12] },
        mb: { local: [0.28, 0.66, 0.16] }, aponta: apD0, olhar: t < T.culpa ? local(noel.cab.g, [0, 0, 0]) : t < T.pote1 + 0.2 ? JAR : c.pos,
        expr: t < T.culpa - 0.2 ? 'meh' : 'bravo', fala: bocaDuende(t),
      };
      if (t < B.b1) { nm = null; dm = null; }   // primeiro plano: só a torta desabando
    } else if (t < B.b4) {
      // ============ SÉRIE: plano médio, fala natural (mão direita acompanha), piscadinha em "torta"
      sombra([-0.5, 0.95, 0.6]);
      pp.g.visible = true; pp.g.position.set(...PZ); pp.g.rotation.set(0, 0, 0);
      const fala = S(t, T.trend - 0.2, T.trend + 0.3) * (1 - S(t, T.torta2 + 0.5, T.torta2 + 0.9));
      const ph = (t - T.trend) * 4.0;
      const maoD = [0.19 + 0.045 * Math.sin(ph), 0.88 + 0.035 * Math.sin(ph * 1.7 + 0.6), 0.34 + 0.02 * Math.sin(ph * 0.8)];
      const maoE = [-0.28 + 0.012 * Math.sin(ph * 0.9 + 1), 0.62 + 0.015 * Math.sin(ph * 1.3), 0.13];
      const rep = (sx) => [sx * 0.3, 0.55, 0.08];
      const piscaOlho = t > T.torta2 - 0.02 && t < T.torta2 + 0.28;
      const inclina = -0.17 * S(t, T.torta2 - 0.08, T.torta2 + 0.08) * (1 - S(t, T.torta2 + 0.3, T.torta2 + 0.55));
      cm = {
        pos: CG, rot: 0, ma: { local: mix3(rep(-1), maoE, fala) }, mb: { local: mix3(rep(1), maoD, fala) }, olhar: c.pos,
        roll: 0.018 * Math.sin((t - T.trend) * 2.6), cabRoll: 0.03 * Math.sin((t - T.trend) * 2.6 + 0.8) + inclina, semPiscar: t > T.torta2 - 0.35,
      };
      chef.expressao(piscaOlho ? 'pisca' : 'feliz');
      chef.cab.sorriso.scale.setScalar(1 + 0.12 * S(t, T.torta2 - 0.1, T.torta2 + 0.1) * (1 - S(t, T.torta2 + 0.4, T.torta2 + 0.7)));
    } else if (t < B.b5) {
      // ============ PRESSÃO: peito, água (3 xíc.), 3 louros, 2 cravos, 5 pimentas, tampa; 15 min
      sombra([-0.07, 0.95, 0.75]);
      cm = { pos: CH, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ };
      pp.g.visible = true; pp.g.position.set(...PZ); pp.g.rotation.set(0, 0, 0);
      const nivel = 0.15 + 0.8 * S(t, T.tres1 + 0.1, T.agua + 0.5);
      pp.nivel(nivel);
      const yA = PZ[1] + pp.yAgua;
      const FORA = add3(PZ, [0.05, 0.32, -0.42]);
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
      // peito: vem na mão e assenta no fundo
      leva(peito.g, { a: B.b4 + 0.05, b: B.b4 + 0.7, c: T.pressao - 0.05 }, [0, 0.4, 0], [0, 0.015, -0.05], add3(PZ, [-0.01, 0.012, 0.0]), 0.1);
      peito.aplicar({ cozido: 0 });
      // água: a caneca entra, vira e enche (fio)
      const kA = { e: S(t, T.pressao + 0.32, T.tres1 - 0.05), v: S(t, T.tres1 - 0.05, T.tres1 + 0.25), s: S(t, T.agua + 0.1, T.agua + 0.38) };
      if (t > T.pressao + 0.3 && t < T.agua + 0.4) {
        const d = despeja(can, 1, add3(PZ, [0.04, 0.24, 0.02]), kA.e, kA.v, kA.s, 1.8, [0.05, 0.3, -0.42], 0);
        maoP = d.alvoMao; segurando = null;
        depois.push(() => { d.depois(); fioAgua.set(t, T.tres1 + 0.1, T.agua + 0.12, () => AC.bicoMundo(can), [PZ[0] + 0.03, yA, PZ[2] + 0.02], 0.007); });
        can.userData.liq.visible = kA.v < 0.6;
      }
      // a mão para sobre a panela com 3 louros e 2 cravos entre os dedos e solta um por um; depois 5 grãos de pimenta
      const tH0 = T.agua + 0.42, tH1 = T.pimenta + 0.2;
      const hover = (tt) => add3(PZ, [0.0, 0.14 + 0.008 * Math.sin(tt * 5), 0.0]);
      if (t > tH0 && t < tH1 + 0.3) maoP = mix3(FORA, hover(t), S(t, tH0, tH0 + 0.3) * (1 - S(t, tH1, tH1 + 0.27)));
      const solta = (obj, r0, resto, rot0, off, i) => {
        if (t < tH0) { obj.visible = false; return; }
        obj.visible = true;
        if (t < r0) { obj.position.set(...add3(maoP, off)); obj.rotation.set(...rot0); return; }
        const u = S(t, r0, r0 + 0.45);
        const de = add3(hover(r0), off);
        obj.position.set(...add3(mix3(de, resto, u), [0.008 * Math.sin(t * 9 + i) * (1 - u), 0, 0]));
        obj.rotation.set(lerp(rot0[0], -Math.PI / 2, u), rot0[1] + 0.4 * u, rot0[2] * (1 - u));
      };
      const PL = [[-0.05, 0.04], [0.045, 0.045], [0.0, -0.06]];
      const RL = [T.tres2 + 0.08, T.tres2 + 0.45, T.louro + 0.15];
      louros.forEach((l, i) => solta(l, RL[i], [PZ[0] + PL[i][0], yA + 0.0015, PZ[2] + PL[i][1]], [-1.2, 0.5 * i, 0.2], [-0.012 + 0.012 * i, -0.035, 0.012], i));
      const PCV = [[0.06, -0.02], [-0.03, -0.02]];
      cravos.forEach((cv, i) => solta(cv, T.cravos - 0.05 + i * 0.25, [PZ[0] + PCV[i][0], yA + 0.002, PZ[2] + PCV[i][1]], [1.3, 0, 0.3], [0.006 - 0.012 * i, -0.03, 0.016], i + 3));
      pimCai.set(t, T.cinco + 0.05, T.pimenta + 0.15, () => add3(hover(t), [0, -0.025, 0.012]), [PZ[0] + 0.01, yA, PZ[2]], 0.0045);
      const nPim = clamp(Math.floor(5 * S(t, T.cinco + 0.25, T.pimenta + 0.35) + 0.01), 0, 5);
      const PP = [[0.03, 0.05], [-0.06, -0.01], [0.07, 0.01], [-0.02, -0.07], [0.01, 0.075]];
      for (let i = 0; i < nPim; i++) pims.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(PZ[0] + PP[i][0], yA + 0.003, PZ[2] + PP[i][1]), new THREE.Quaternion(), new THREE.Vector3(0.0045, 0.0045, 0.0045)));
      pims.instanceMatrix.needsUpdate = true;
      // tampa: vem na mão pelo cabo, fecha; fogo alto; vapor pela válvula
      const kL0 = T.quinze - 0.4, kL1 = T.quinze + 0.15;
      if (t > kL0) {
        const fecha = S(t, kL0, kL1);
        pp.fechar(1);
        pp.tampa.position.set(...mix3([0.2, pp.H + 0.32, -0.42], [0, pp.H + 0.002, 0], fecha));
        const cabo = local(pp.tampa, [-0.15, 0.04, 0]);
        maoP = t < kL1 + 0.05 ? cabo : mix3(cabo, FORA, S(t, kL1 + 0.05, kL1 + 0.4));
      }
      const fogo = S(t, T.quinze - 0.1, T.quinze + 0.4);
      fogoP.set(add3(PZ, [0, -0.012, 0]), 0.1, 0.8 * fogo, t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      vapor.set(pp.valvula(), S(t, T.minutos - 0.1, T.minutos + 0.4), t, { alt: 0.3, abertura: 0.02, vel: 0.9, tam: 0.02 });
      cm.mb = { mundo: maoP };
      if (segurando) { const [o, p] = segurando; depois.push(() => prende(chef, 1, o, p)); }
      // água e cravos sobem junto com o nível (louros boiam)
    } else if (t < B.b6) {
      // ============ DESFIA com dois garfos; a jarra de caldo guardada ao lado
      sombra([-0.95, 0.95, 0.7]);
      cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: W0 };
      const TG = add3(W0, [0.0, 0, 0.02]);
      tigF.visible = true; tigF.position.set(...TG); tigF.rotation.set(0, 0, 0);
      const desf = S(t, T.desfia - 0.1, T.caldo1 + 0.2);
      peito.g.visible = desf < 0.97; peito.g.position.set(...add3(TG, [0, 0.01, 0])); peito.g.rotation.set(0, Math.PI / 2, 0); peito.g.scale.setScalar(1.3 * (1 - 0.75 * desf));
      peito.aplicar({ cozido: 1, partir: S(t, B.b5, T.desfia + 0.1) });
      frango.set(add3(TG, [0, 0.012, 0]), 'monte', '#efd3a8', Math.round(4 + 24 * desf), null, 0.14);
      vapor.set(add3(TG, [0, 0.05, 0]), 0.35, t, { alt: 0.16, abertura: 0.05, vel: 0.4, tam: 0.013 });
      jc.visible = true; jc.position.set(...add3(W0, [0.2, 0, -0.08]));
      okEm(local(jc, [0, 0.2, 0.05]), pop(t, T.caldo1 + 0.05, 0.35), 0.9);
      const raspa = (s, i) => add3(TG, [s * (0.012 + 0.03 * Math.abs(Math.sin((t - T.desfia) * 9 + i))), 0.055, 0.0]);
      const ent = S(t, B.b5, B.b5 + 0.3), sai = S(t, B.b6 - 0.3, B.b6 - 0.02);
      gf1.visible = true; gf1.position.set(...mix3(add3(raspa(-1, 0), [-0.05, 0.12, -0.25]), raspa(-1, 0), ent * (1 - sai))); gf1.rotation.set(-0.35, 0, -0.35);
      gf2.visible = true; gf2.position.set(...mix3(add3(raspa(1, 1.5), [0.05, 0.12, -0.25]), raspa(1, 1.5), ent * (1 - sai))); gf2.rotation.set(-0.35, 0, 0.35);
      cm.ma = { mundo: pega(gf1, [0, 0.32, 0]) }; cm.mb = { mundo: pega(gf2, [0, 0.32, 0]) };
      depois.push(() => { prende(chef, 0, gf1, [0, 0.32, 0]); prende(chef, 1, gf2, [0, 0.32, 0]); });
    } else if (t < B.b7) {
      // ============ REFOGADO: cebola, alho, frango, molho de tomate (filete), requeijão (colheradas)
      sombra([-0.07, 0.95, 0.75]);
      cm = { pos: CH, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: PZ };
      fr.g.visible = true; fr.g.position.set(...PZ); fr.g.rotation.set(0, Math.PI + 0.35, 0);
      fogoP.set(add3(PZ, [0, -0.012, 0]), 0.1, 0.6, t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      // uma tarefa por vez, sem sobreposição: [t0 - 0,35 ; t1 + 0,35]
      const J = {
        ceb: [T.meia - 0.04, T.cebola + 0.37], alho: [T.tres3 + 0.27, T.alho + 0.07], fr: [T.oFrango + 0.25, T.oFrango + 0.7],
        mo: [T.trezentos + 0.52, T.tomate + 0.17], rq: [T.um + 0.07, T.requeijao1 + 0.18],
      };
      const ceb = S(t, J.ceb[0] + 0.15, J.ceb[1] + 0.2), alho = S(t, J.alho[0] + 0.15, J.alho[1] + 0.15);
      const frK = S(t, J.fr[0] + 0.1, J.fr[1] + 0.2), mo = S(t, J.mo[0] + 0.15, J.mo[1] + 0.1);
      const rq = S(t, J.rq[0] + 0.15, J.rq[1] + 0.15), mx = S(t, J.rq[1] + 0.2, B.b7 + 2.5);
      fr.aplicar({ cebola: ceb, alho, dourado: S(t, J.ceb[1], J.fr[0]), frango: frK, molho: mo, req: rq, mistura: mx });
      vapor.set(add3(PZ, [0, 0.04, 0]), 0.3 + 0.3 * frK, t, { alt: 0.2, abertura: 0.06, vel: 0.45, tam: 0.018 });
      const alvoP = add3(PZ, [0.0, 0.16, 0.0]);
      const fora = [0.1, 0.35, -0.5];
      let d = null;
      const passo = (obj, [t0, t1], ang, quedaFn) => {
        if (t < t0 - 0.35 || t > t1 + 0.35) return false;
        const entra = S(t, t0 - 0.35, t0), vira = S(t, t0, t0 + 0.25), sai = S(t, t1, t1 + 0.32);
        d = despeja(obj, 1, alvoP, entra, vira * (1 - sai), sai, ang, fora, 0);
        if (quedaFn) depois.push(quedaFn);
        return true;
      };
      const B0 = add3(PZ, [0, 0.012, 0]);
      passo(tCeb, J.ceb, 1.7, () => cebCai.set(t, J.ceb[0] + 0.15, J.ceb[1], () => AC.bicoMundo(tCeb), B0, 0.009)) ||
      passo(tAlho, J.alho, 1.7, () => alhoCai.set(t, J.alho[0] + 0.15, J.alho[1], () => AC.bicoMundo(tAlho), B0, 0.006)) ||
      passo(tigF, J.fr, 1.6, () => { frCai.set(t, J.fr[0] + 0.1, J.fr[1], () => AC.bicoMundo(tigF), B0, 0.0065); if (t < J.fr[1] - 0.05) frango.set(local(tigF, [0, 0.012, 0]), 'monte', '#efd3a8', Math.round(14 * (1 - S(t, J.fr[0], J.fr[1]))), null, 0.1); }) ||
      passo(cxM, J.mo, 1.9, () => fioMolho.set(t, J.mo[0] + 0.15, J.mo[1], () => AC.bicoMundo(cxM), add3(PZ, [0, 0.02, 0]), 0.0075)) ||
      passo(cpR, J.rq, 2.0, () => reqCai.set(t, J.rq[0] + 0.15, J.rq[1], () => AC.bicoMundo(cpR), add3(PZ, [0, 0.03, 0]), 0.016));
      if (d) { cm.mb = { mundo: d.alvoMao }; depois.push(d.depois); }
      else cm.mb = { mundo: add3(alvoP, add3(fora, [0, 0.05, 0])) };
    } else if (t < B.b8) {
      // ============ SAL SÓ NO FIM (dedo balançando, saleiro na mão), apaga o fogo e esfria
      sombra([-0.3, 0.95, 0.6]);
      fr.g.visible = true; fr.g.position.set(...PZ); fr.g.rotation.set(0, Math.PI + 0.35, 0);
      fr.aplicar({ cebola: 1, alho: 1, dourado: 1, frango: 1, molho: 1, req: 1, mistura: 1 });
      const desl = S(t, T.esfria - 0.1, T.esfria + 0.3);
      fogoP.set(add3(PZ, [0, -0.012, 0]), 0.1, 0.6 * (1 - desl), t, [c.pos[0] - PZ[0], c.pos[2] - PZ[2]]);
      il.userData.setFogo(0, t);
      vapor.set(add3(PZ, [0, 0.04, 0]), lerp(0.6, 0.05, S(t, T.esfria, B.b8)), t, { alt: 0.25, abertura: 0.06, vel: 0.45, tam: 0.02 });
      const ph = (t - B.b7) * 4;
      posa(chef, CH, 0);
      // mão direita (lado do fogão): saleiro no peito, sacode sobre a frigideira em "fim", volta, deixa na bancada, apaga o fogo
      const sacode = S(t, T.fim - 0.3, T.fim - 0.05) * (1 - S(t, T.fim + 0.5, T.fim + 0.75));
      const peito = [0.22, 0.9 + 0.015 * Math.sin(ph), 0.36];
      const sobre = [0.16, 0.9 + 0.03 * Math.abs(Math.sin(t * 16)) * sacode, 0.43];
      const RESTO_S = [0.2, TOPO, 0.92];
      const tD0 = T.salga + 0.2, tD1 = T.esfria - 0.3;
      const leva = S(t, tD0, tD1);
      const knob = S(t, T.esfria - 0.25, T.esfria + 0.05) * (1 - S(t, T.esfria + 0.45, T.esfria + 0.75));
      const btn = add3(BOTAO, [0, 0.035, 0.0]);
      let mbD;
      sal.visible = true;
      if (t < tD0) {
        mbD = { local: mix3(peito, sobre, sacode) };
        depois.push(() => { sal.rotation.set(0, 0, Math.PI * 0.75 * sacode); prende(chef, 1, sal, sal.userData.pega); salPo.set(t, T.fim - 0.05, T.fim + 0.5, () => local(sal, [0, 0.1, 0]), add3(PZ, [0, 0.03, 0]), 0.004); });
      } else if (t < tD1) {
        const pNaMao = mix3(local(chef.corpo, peito), add3(RESTO_S, sub3(sal.userData.pega, [0, 0, 0])), leva);
        pNaMao[1] += 0.04 * Math.sin(Math.PI * leva);
        mbD = { mundo: pNaMao };
        depois.push(() => { sal.rotation.set(0, 0, 0); prende(chef, 1, sal, sal.userData.pega); });
      } else {
        sal.position.set(...RESTO_S); sal.rotation.set(0, 0, 0);
        const daqui = add3(RESTO_S, sal.userData.pega);
        mbD = { mundo: knob > 0.01 ? mix3(daqui, btn, S(t, tD1, T.esfria + 0.05)) : mix3(daqui, local(chef.corpo, [0.3, 0.62, 0.2]), S(t, T.esfria + 0.45, T.esfria + 0.75)) };
      }
      // mão esquerda: dedo balançando em "requeijão salga"
      const wag = S(t, T.salga - 0.65, T.salga - 0.35) * (1 - S(t, T.esfria - 0.2, T.esfria + 0.1));
      cm = {
        pos: CH, rot: 0, mb: mbD,
        ma: { local: mix3([-0.3, 0.55, 0.08], [-0.2 + 0.05 * Math.sin(t * 14) * wag, 1.1, 0.36], wag) },
        olhar: sacode > 0.3 || leva > 0.1 && leva < 0.95 ? PZ : c.pos,
      };
      indicE.visible = wag > 0.3;
    } else if (t < B.b10) {
      // ============ FORMA forrada de filme; pão sem casca apertado e pincelado; maionese, recheio, 3 camadas, fecha com pão
      sombra([-0.95, 0.95, 0.8]);
      cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: FM };
      forma.g.visible = true; forma.g.position.set(...FM);
      jc.visible = true; jc.position.set(...JC);
      poteB.visible = true; poteB.position.set(...PO); poteB.rotation.set(0, -0.6, 0); poteB.userData.tampa.visible = false;
      tigR.visible = true; tigR.position.set(...TR);
      const hF = forma.h(FM, TOPO);
      // filme: desce esticado nas duas mãos e assenta na forma (sobra nas bordas)
      const kf = S(t, B.b8 + 0.1, T.plastico + 0.2);
      filme.m.visible = true;
      filme.set([FM[0], 0, FM[2]], 0, hF, lerp(FM[1] + 0.24, FM[1] - 0.15, kf), 1, lerp(0.02, 0.25, kf), 'meio');
      const segura = t < T.plastico + 0.25;
      if (segura) {
        const sai = S(t, T.plastico + 0.05, T.plastico + 0.25);
        cm.ma = { mundo: add3(filme.borda(-1, 0), [0, 0.02 + 0.2 * sai, -0.1 * sai]) };
        cm.mb = { mundo: add3(filme.borda(1, 0), [0, 0.02 + 0.2 * sai, -0.1 * sai]) };
      }
      // estado da torta: prog por elemento
      const prog = new Array(10).fill(0);
      const yFundo = FM[1];
      // fatias da 1ª camada: uma por vez na mão
      const tF = [T.pao1 - 0.12, T.pao1 + 0.3, T.pao1 + 0.72];
      const aperta = S(t, T.apertado - 0.1, T.apertado + 0.15) * (1 - S(t, T.apertado + 0.5, T.apertado + 0.75));
      const FORA = add3(FM, [0.08, 0.3, -0.36]);
      let maoB = null;
      if (t < B.b9) {
        fatias.forEach((f, i) => {
          const t0 = tF[i];
          if (t < t0 - 0.3) return;
          f.visible = true;
          const resto = add3(FM, [(i - 1) * 0.0834, 0, 0]);
          const u = S(t, t0 - 0.3, t0);
          const p = mix3(FORA, resto, u);
          f.position.set(p[0], p[1] - 0.004 * aperta, p[2]); f.scale.set(1, 1 - 0.18 * aperta, 1);
          if (t < t0 + 0.05) maoB = add3(p, [0, 0.022, 0.0]);
          else if (t < t0 + 0.32 && i === 2) maoB = mix3(add3(resto, [0, 0.022, 0]), FORA, S(t, t0 + 0.05, t0 + 0.32));
        });
        if (t > tF[2] + 0.05 && t < T.apertado + 0.85) maoB = add3(FM, [0, 0.03 - 0.008 * aperta + 0.1 * (1 - S(t, T.apertado - 0.4, T.apertado - 0.1)) + 0.1 * S(t, T.apertado + 0.5, T.apertado + 0.85), 0]);
        // pincel com caldo: molha na jarra e passa nas fatias
        const tp0 = T.pincelado - 0.35, tp1 = T.caldo2 + 0.45;
        let mol = 0;
        if (t > tp0 - 0.1) {
          pinc.visible = true;
          const molha = S(t, tp0 - 0.1, tp0 + 0.15) * (1 - S(t, tp0 + 0.3, tp0 + 0.5));
          const passa = S(t, tp0 + 0.45, tp1);
          const vai = Math.sin(passa * Math.PI * 5);
          const pPas = add3(FM, [0.1 * vai, 0.018 + 0.004 * Math.abs(Math.cos(passa * Math.PI * 5)), 0.03 * Math.sin(passa * 9)]);
          const pJar = add3(JC, [0, 0.11, 0]);
          let ponta = mix3(add3(FM, [0.05, 0.12, -0.05]), pJar, molha);
          if (t > tp0 + 0.3) ponta = mix3(pJar, pPas, S(t, tp0 + 0.3, tp0 + 0.5));
          if (t > tp1) ponta = mix3(pPas, add3(FORA, [0, 0, 0]), S(t, tp1, tp1 + 0.3));
          pinc.rotation.set(0.25, 0, 0.12 * vai);
          pinc.position.set(...ponta); pinc.updateMatrixWorld(true);
          maoB = pega(pinc, [0, 0.14, 0]);
          depois.push(() => prende(chef, 1, pinc, [0, 0.14, 0]));
          mol = S(t, tp0 + 0.5, tp1 - 0.1);
        }
        fatias.forEach((f) => f.children[0].material.color.set('#ffffff').lerp(new THREE.Color('#f0d9a8'), mol * 0.55));
        if (t > T.pincelado) fais.set((i) => add3(FM, [0.11 * Math.sin(i * 2.1), 0.02, 0.05 * Math.cos(i * 1.3)]), 0.3 * mol, t, tela.q, 0.012);
      } else {
        // 1ª camada pronta (como bloco), maionese e recheio espalhados; corte: 3 camadas; fecha com pão
        prog[0] = 1;
        const kM = S(t, T.meiaX + 0.3, T.duas - 0.05);
        const kR = S(t, T.duas + 0.05, T.tresC - 0.1);
        prog[1] = kM; prog[2] = kR;
        const pulo = t >= B.b9b;
        if (pulo) for (let i = 3; i < 9; i++) prog[i] = 1;
        const kP = S(t, T.fecha + 0.02, T.pao2 + 0.1);
        let nTopo = 0;
        for (let i = 0; i < 9; i++) if (prog[i] >= 1) nTopo++;
        poeT(tor, FM, 0, { prog, molhado: 0.6 });
        const yTop = (() => { let y = 0; [0.013, 0.003, 0.0155, 0.013, 0.003, 0.0155, 0.013, 0.003, 0.0155].forEach((h, i) => { y += h * (prog[i] >= 1 ? 1 : i % 3 === 0 ? 0 : prog[i]); }); return y; })();
        if (!pulo) {
          // espátula com maionese (do pote), depois a colher grande com recheio (da tigela)
          const comM = t < T.duas - 0.05;
          if (comM) {
            esp.visible = true;
            const pega0 = add3(PO, [0, 0.14, 0]);
            const x = lerp(-0.11, 0.11, kM);
            const pas = add3(FM, [x, yTop + 0.01, 0.02 * Math.sin(t * 11)]);
            let pt = mix3(add3(FORA, [0, 0, 0]), pega0, S(t, B.b9, B.b9 + 0.25));
            if (t > B.b9 + 0.3) pt = mix3(pega0, pas, S(t, B.b9 + 0.3, T.meiaX + 0.32));
            espMaio.visible = kM < 0.6 && t > B.b9 + 0.2;
            esp.rotation.set(0.9, 0, -0.2); esp.position.set(...pt); esp.updateMatrixWorld(true);
            maoB = pega(esp, [0, 0.16, 0]);
            depois.push(() => prende(chef, 1, esp, [0, 0.16, 0]));
          } else {
            colS.visible = true;
            const pega0 = add3(TR, [0, 0.07, 0]);
            const x = lerp(-0.1, 0.1, kR);
            const pas = add3(FM, [x, yTop + 0.012, 0.015 * Math.sin(t * 9)]);
            let pt = mix3(pega0, pas, S(t, T.duas - 0.05, T.duas + 0.15));
            if (t > T.tresC - 0.25) pt = mix3(pas, FORA, S(t, T.tresC - 0.25, T.tresC));
            colRech.visible = kR < 0.7;
            colS.rotation.set(0.6, 0, -0.25); colS.position.set(...pt); colS.updateMatrixWorld(true);
            maoB = pega(colS, [0, 0.2, 0]);
            depois.push(() => prende(chef, 1, colS, [0, 0.2, 0]));
          }
        } else {
          // tampa de pão: na palma, desce, aperta
          tampaPao.visible = kP > 0 || t > T.fecha - 0.35;
          const resto = add3(FM, [0, yTop, 0]);
          const tp = mix3(FORA, resto, S(t, T.fecha - 0.35, T.fecha + 0.1));
          const ap = S(t, T.pao2 + 0.05, T.pao2 + 0.25);
          tampaPao.position.set(tp[0], tp[1] - 0.003 * ap, tp[2]);
          if (t > T.fecha - 0.35) maoB = add3(tp, [0, 0.03 - 0.003 * ap + 0.12 * S(t, T.pao2 + 0.35, T.pao2 + 0.7), 0]);
        }
      }
      if (!segura) cm.mb = maoB ? { mundo: maoB } : { mundo: add3(FORA, [0, 0.1, 0]) };
    } else if (t < B.b11) {
      // ============ DUENDE na bancada aponta o pote; a Bea responde calma (auréola no pote); o duende fica sem graça
      sombra([-0.8, 0.95, 0.6]);
      forma.g.visible = true; forma.g.position.set(...FM);
      poeT(tor, FM, 0, { molhado: 0.6 });
      filme.m.visible = true; filme.set([FM[0], 0, FM[2]], 0, forma.h(FM, TOPO), FM[1] - 0.2, 1, 0.5, 'meio');
      jc.visible = true; jc.position.set(...JC);
      tigR.visible = true; tigR.position.set(...TR);
      poteB.visible = true; poteB.position.set(...PO); poteB.rotation.set(0, -0.6, 0); poteB.userData.tampa.visible = false;
      const pula = 0.012 * Math.abs(Math.sin((t - T.maio4 - 0.3) * 9)) * S(t, T.maio4 + 0.3, T.maio4 + 0.4) * (1 - S(t, T.maio4 + 1.0, T.maio4 + 1.2));
      poteB.position.y += pula;
      poteB.userData.rosto.visible = t > T.maio4 + 0.2;
      const desce = S(t, T.maio4 - 0.15, T.maio4 + 0.4);
      aur.visible = t > T.maio4 - 0.15;
      aur.position.set(...add3(PO, [0, lerp(0.42, 0.21, desce) + pula + 0.006 * Math.sin(t * 3), 0])); aur.rotation.set(0.18, t * 0.8, 0);
      // a Bea: espátula no pote (pega maionese), depois deixa a espátula no pote e fala calma, olhando o duende
      posa(chef, CHT, 0);
      const deixa = S(t, T.parece - 0.4, T.parece - 0.05);
      const fala = S(t, T.parece, T.parece + 0.3);
      const nPote = add3(PO, [0.0, 0.06, 0.0]);
      const tira = 0.03 * Math.abs(Math.sin((t - B.b10) * 3.2)) * (1 - deixa);
      esp.visible = true; esp.rotation.set(0.25, 0.3, -0.15);
      esp.position.set(...add3(nPote, [0, tira, 0])); esp.updateMatrixWorld(true);
      espMaio.visible = true;
      const ph = (t - T.parece) * 3.6;
      const gesto = [0.2 + 0.04 * Math.sin(ph), 0.86 + 0.03 * Math.sin(ph * 1.6), 0.36];
      cm = {
        pos: CHT, rot: 0.08,
        mb: deixa < 1 ? { mundo: mix3(pega(esp, [0, 0.16, 0]), local(chef.corpo, [0.3, 0.62, 0.2]), deixa) } : { local: mix3([0.3, 0.6, 0.15], gesto, fala) },
        ma: { local: [-0.3, 0.55, 0.1] },
        olhar: t < T.parece ? PO : local(duende.cab.g, [0, 0, 0]),
      };
      okEm(add3(PO, [0.09, 0.14, 0.05]), pop(t, T.maio4 + 0.1, 0.35), 1.1);
      // duende: aponta bravo; depois sem graça (mãos pra trás, cabeça baixa, balança)
      const apd = S(t, T.olha - 0.05, T.olha + 0.3) * (1 - S(t, T.parece + 0.2, T.parece + 0.55));
      const semGraca = S(t, T.vila - 0.1, T.vila + 0.4);
      const balanca = 0.05 * Math.sin((t - T.vila) * 3) * semGraca;
      posa(duende, GI, -0.3 + balanca, 0.06 * semGraca);
      dm = {
        pos: GI, rot: -0.3 + balanca, incl: 0.06 * semGraca,
        ma: apd > 0.01 ? { mundo: mix3(local(duende.corpo, [-0.3, 0.6, 0.1]), add3(PO, [0.04, 0.16, 0.0]), apd * 0.9) } : { local: mix3([-0.28, 0.62, 0.12], [-0.13, 0.6, -0.22], semGraca) },
        mb: { local: mix3([0.28, 0.66, 0.14], [0.13, 0.6, -0.22], semGraca) }, aponta: apd,
        olhar: semGraca > 0.5 ? add3(GI, [-0.3, 0.0, 0.25]) : t < T.porra2 ? PO : local(chef.cab.g, [0, 0, 0]),
        expr: semGraca > 0.3 ? 'meh' : 'bravo', fala: bocaDuende(t),
      };
      chef.expressao('feliz');
    } else if (t < B.b12) {
      // ============ o frango morno (bactérias) vai pra geladeira (plano médio, porta aberta)
      sombra([2.6, 0.95, -0.2]);
      gel.abrir(0.72);
      posa(chef, CGL, 0.35);
      cm = { pos: CGL, rot: 0.35, olhar: PRAT };
      const leva = S(t, T.gel1 - 0.1, T.gel1 + 0.55), larga = S(t, T.gel1 + 0.65, T.gel1 + 0.95);
      const pb = mix3(local(chef.corpo, [0.2, 0.84, 0.42]), PRAT, leva);
      pb[1] += 0.05 * Math.sin(Math.PI * leva) * (leva < 1 ? 1 : 0);
      tigF.visible = true; tigF.position.set(...pb); tigF.rotation.set(0, 0, 0);
      const rim = pega(tigF, [-0.09, 0.072, 0.02]);
      cm.mb = { mundo: mix3(rim, local(chef.corpo, [0.3, 0.62, 0.2]), larga) };
      cm.ma = { mundo: mix3(pega(tigF, [0.0, 0.0, 0.07]), local(chef.corpo, [-0.3, 0.6, 0.2]), S(t, T.gel1 + 0.2, T.gel1 + 0.5)) };
      frango.set(local(tigF, [0, 0.012, 0]), 'monte', '#efd3a8', 18, null, 0.11);
      const frioK = S(t, T.gel1 + 0.2, T.gel1 + 0.7);
      bacs.forEach((b, i) => {
        const k = pop(t, B.b11 + 0.15 + i * 0.12, 0.4) * (1 - frioK);
        if (k <= 0.02) return;
        const a = i * 1.25 + 0.4, dd = 0.02 + 0.03 * ((i * 0.37) % 1);
        const p = local(tigF, [Math.cos(a) * dd, 0.05 + 0.012 * Math.abs(Math.sin(t * 7 + i)), Math.sin(a) * dd]);
        b.aplicar({ pos: p, s: 0.026 * k, yaw: 0.3 * Math.sin(t * 2 + i), rot: 0.2 * Math.sin(t * 6 + i), braco: 1, olhos: 'aberto', boca: 'sorri', t });
      });
      xisEm(local(tigF, [0, 0.16, 0.06]), pop(t, T.fora, 0.35) * (1 - frioK), 1.1);
      frio.set((i) => add3(PRAT, [0.1 * Math.sin(i * 2.3), 0.05 + 0.08 * ((i * 0.37) % 1), 0.06 * Math.cos(i * 1.7)]), 0.6 * frioK, t, tela.q, 0.016);
    } else if (t < B.b13) {
      // ============ 4 h de geladeira: a forma (filme dobrado por cima) na prateleira, frio, relógio
      sombra([2.8, 0.55, -0.5]);
      gel.abrir(0.72);
      forma.g.visible = true; forma.g.position.set(...add3(PRATB, [0, 0.005, 0]));
      poeT(tor, add3(PRATB, [0, 0.005, 0]), 0, { molhado: 0.6 });
      filme.m.visible = true;
      const hP = forma.h(add3(PRATB, [0, 0.005, 0]), PRATB[1]);
      filme.set([PRATB[0], 0, PRATB[2]], 0, (x, z) => Math.max(hP(x, z), Math.abs(x - PRATB[0]) < 0.12 && Math.abs(z - PRATB[2]) < 0.06 ? PRATB[1] + tor.H + 0.007 : 0), PRATB[1] - 0.2, 0.92, 0.5, 'meio');
      frio.set((i) => add3(PRATB, [0.16 * Math.sin(i * 2.3), 0.04 + 0.16 * ((i * 0.37) % 1), 0.08 * Math.cos(i * 1.7)]), 0.7, t, tela.q, 0.014);
      okEm(add3(PRATB, [0.17, 0.2, 0.08]), pop(t, T.firmar + 0.1, 0.35), 1.0);
    } else if (t < B.b14) {
      // ============ DESENFORMA na travessa; cobre de maionese; batata palha; azeitonas
      sombra([-0.95, 0.95, 0.75]);
      cm = { pos: CHT, rot: 0, semCorpo: true, maoEsc: 0.6, olhar: W0 };
      const TV = [-0.92, TOPO, 0.8];
      trav2.visible = true; trav2.position.set(...TV);
      const base = add3(TV, [0, trav2.userData.fundo, 0]);
      const kC = S(t, T.cobre - 0.1, T.batata - 0.15);
      const tq = (i) => T.batata + 0.35 + ((i * 0.618) % 1) * 0.45;
      const ta = (i) => T.azeitona + 0.05 + i * 0.1;
      poeT(tor, base, 0, { molhado: 0.6, cob: kC, palhaQ: (i) => S(t, tq(i), tq(i) + 0.25), azQ: (i) => S(t, ta(i), ta(i) + 0.22) });
      const FORA = add3(TV, [0.1, 0.34, -0.36]);
      // forma virada sobre a torta: as duas mãos levantam e tiram
      const sobe = S(t, B.b13 + 0.15, T.desenforma + 0.75);
      if (sobe < 1) {
        forma.g.visible = true;
        const fp = add3(base, [0, tor.H + 0.004 + 0.45 * sobe, -0.4 * S(t, T.desenforma + 0.3, T.desenforma + 0.75)]);
        forma.g.position.set(...fp); forma.g.rotation.set(Math.PI, 0, 0);
        cm.ma = { mundo: add3(fp, [-forma.L / 2 - 0.02, -0.06, 0]) };
        cm.mb = { mundo: add3(fp, [forma.L / 2 + 0.02, -0.06, 0]) };
      } else if (t < T.batata - 0.1) {
        // espátula cobre (de -x pra +x, em zigue-zague)
        esp.visible = true;
        const x = lerp(-0.13, 0.14, kC);
        const pas = add3(base, [x, tor.topo + 0.006, 0.05 * Math.sin(kC * Math.PI * 6)]);
        const pt = t < T.cobre - 0.1 ? mix3(FORA, pas, S(t, T.desenforma + 0.75, T.cobre - 0.1)) : t > T.batata - 0.35 ? mix3(pas, FORA, S(t, T.batata - 0.35, T.batata - 0.1)) : pas;
        esp.rotation.set(1.0, 0, -0.2); esp.position.set(...pt); esp.updateMatrixWorld(true);
        espMaio.visible = kC < 0.3;
        cm.mb = { mundo: pega(esp, [0, 0.16, 0]) };
        depois.push(() => prende(chef, 1, esp, [0, 0.16, 0]));
      } else if (t < T.azeitona - 0.2) {
        const topo = add3(base, [0, tor.topo, 0]);
        const entra = S(t, T.batata - 0.1, T.batata + 0.15), vira = S(t, T.batata + 0.15, T.batata + 0.35), sai = S(t, T.azeitona - 0.45, T.azeitona - 0.2);
        const xx = 0.07 * Math.sin((t - T.batata) * 5);
        const d = despeja(pac, 1, add3(topo, [xx, 0.12, 0]), entra, vira, sai, 2.0, [0.03, 0.12, -0.32], 0);
        cm.mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); palhaCai.set(t, T.batata + 0.25, T.azeitona - 0.45, () => AC.bicoMundo(pac), topo, 0.005); });
        fais.set((i) => add3(topo, [0.12 * Math.sin(i * 2.3), 0.01, 0.05 * Math.cos(i * 1.7)]), 0.5 * S(t, T.batata + 0.4, T.batata + 0.6), t, tela.q, 0.016);
      } else {
        // azeitonas: os dedos soltam uma a uma ao longo do topo
        const i = clamp(Math.floor((t - ta(0) + 0.05) / 0.1), 0, tor.az.length - 1);
        const a = tor.az[i].userData;
        tor.g.updateMatrixWorld(true);
        const alvo = tor.g.localToWorld(new THREE.Vector3(a.x, tor.topo + 0.078, a.z)).toArray();
        const ent = S(t, T.azeitona - 0.2, ta(0)), sai = S(t, ta(tor.az.length - 1) + 0.15, ta(tor.az.length - 1) + 0.45);
        cm.mb = { mundo: mix3(FORA, add3(alvo, [0, 0.03, -0.01]), ent * (1 - sai)) };
        indic.visible = true;
      }
    } else if (t < B.b15) {
      // ============ MESA DA CEIA: duas horas no máximo; no calorão, uma (ampulheta, termômetro, sol)
      sombra([1.45, 0.85, 0.6]);
      trav.visible = true; trav.position.set(...TRV);
      poeT(tor, add3(TRV, [0, trav.userData.fundo, 0]), 0, { molhado: 0.6, ...ESTADO_PRONTA });
      const ka = pop(t, T.duasH, 0.4);
      amp.g.visible = ka > 0.001; amp.g.position.set(...AMP); amp.g.scale.setScalar(Math.max(0.001, ka) * 1.15); amp.g.rotation.set(0, -0.1, 0);
      const um = t > T.uma - 0.1;
      amp.rotulo(um ? '1 H' : '2 H');
      if (um) amp.g.scale.multiplyScalar(1 + 0.12 * Math.sin(Math.PI * S(t, T.uma - 0.1, T.uma + 0.2)));
      amp.set(0.55 * S(t, T.duasH + 0.3, T.calorao - 0.2) + 0.45 * S(t, T.uma, T.uma + 0.55));
      const kt = pop(t, T.calorao, 0.4);
      termo.g.visible = kt > 0.001; termo.g.position.set(...THM); termo.g.scale.setScalar(Math.max(0.001, kt) * 1.1); termo.g.rotation.set(0, -0.25, 0);
      termo.set(0.15 + 0.8 * S(t, T.calorao + 0.15, T.calorao + 0.85));
      const ks = pop(t, T.calorao + 0.1, 0.4);
      sol.visible = ks > 0.001;
      if (sol.visible) { sol.position.set(...add3(THM, [-0.09, 0.4, 0])); sol.quaternion.copy(tela.q); sol.rotateZ(t * 0.7); sol.scale.setScalar(ks * 1.2); }
    } else {
      // ============ NOEL PROVA (fatia firme, ho ho ho, joinha) e FECHO (de gorro, TORTA FRIA, FALTAM 14, os dois comemorando)
      sombra([1.45, 0.85, 0.4]);
      trav.visible = true; trav.position.set(...TRV);
      const bT = add3(TRV, [-0.025, trav.userData.fundo, 0]);
      poeT(tCort, bT, 0, { molhado: 0.6, ...ESTADO_PRONTA, corte: 'fim' });
      prt.visible = true; prt.position.set(...PRF);
      // a fatia firme, em pé no pratinho, com as camadas viradas pra câmera
      poeT(fatia, add3(PRF, [0, 0.009, 0]), -Math.PI / 2 + 0.3, { molhado: 0.6, ...ESTADO_PRONTA, corte: 'fatia' });
      const fecho = t >= B.b16;
      // Noel: prova um pedaço no garfo (sobe à boca e desce), ri (barriga) e faz joinha com a esquerda
      const come = S(t, B.b15 + 0.05, B.b15 + 0.4) * (1 - S(t, B.b15 + 0.65, B.b15 + 1.0));
      const ho = S(t, T.ho - 0.1, T.ho + 0.15) * (1 - S(t, T.essa - 0.2, T.essa + 0.1));
      const barriga = 0.012 * Math.abs(Math.sin((t - T.ho) * 12)) * ho;
      const jo = fecho ? 0 : S(t, T.aguenta - 0.25, T.aguenta + 0.1);
      if (!fecho) {
        posa(noel, CN, -0.3, 0.04);
        garfoN.visible = true;
        const boca = local(noel.cab.g, [0, -0.3, 0.7]);
        const naMesa = add3(PRF, [0.05, 0.07, 0.03]);
        const tip = mix3(naMesa, boca, come);
        const dMesa = new THREE.Vector3(0.15, 0.75, -0.65).normalize(), dBoca = new THREE.Vector3(0.15, -0.55, 0.82).normalize();
        const dir = dMesa.clone().lerp(dBoca, come).normalize();
        garfoN.position.set(...tip); garfoN.quaternion.setFromUnitVectors(UP, dir); garfoN.updateMatrixWorld(true);
        pedaco.g.visible = t < B.b15 + 0.55;
        pedaco.g.position.set(0, 0.008, 0.0); pedaco.g.rotation.set(0, 0, 0); pedaco.g.scale.set(1.4, 0.45, 1.4);
        nm = {
          pos: CN, rot: -0.3, incl: 0.04 - 0.05 * ho,
          mb: { mundo: pega(garfoN, [0, 0.32, 0]) }, ma: { local: mix3([-0.3, 0.62, 0.12], [-0.26, 1.12 + 0.02 * Math.sin(t * 6), 0.32], jo) },
          olhar: come > 0.3 || t > T.essa - 0.2 ? c.pos : PRF, expr: 'feliz', fala: bocaNoel(t), bob: barriga, jo,
        };
      } else {
        const fe = S(t, B.b16 + 0.1, B.b16 + 0.5);
        nm = {
          pos: [2.0, 0, -0.26], rot: -0.3, ma: { local: mix3([-0.3, 0.62, 0.12], [-0.4, 1.3 + 0.04 * Math.sin(t * 7), 0.2], fe) }, mb: { local: mix3([0.3, 0.62, 0.12], [0.4, 1.3 + 0.04 * Math.sin(t * 7 + 1), 0.2], fe) },
          olhar: t < T.agora ? local(chef.cab.g, [0, 0, 0]) : c.pos, expr: 'feliz', fala: 0, bob: 0.008 * Math.abs(Math.sin(t * 6)) * fe,
        };
        // duende na mesa, pulando de alegria
        const pul = 0.03 * Math.abs(Math.sin((t - B.b16) * 7)) * S(t, B.b16 + 0.1, B.b16 + 0.3);
        dm = { pos: add3(GN2, [0, pul, 0]), rot: 0.35, ma: { local: [-0.36, 1.25, 0.15] }, mb: { local: [0.36, 1.25, 0.15] }, olhar: c.pos, expr: 'feliz', fala: 0 };
        // a Bea de gorro
        gor.visible = true; copa.forEach((o) => (o.visible = false));
        const ph = (t - B.b16) * 4;
        const ab = S(t, B.b16 + 0.05, B.b16 + 0.4);
        const maoD = [0.2 + 0.04 * Math.sin(ph), 0.86 + 0.03 * Math.sin(ph * 1.6), 0.36];
        cm = { pos: CM, rot: 0, ma: { local: mix3([-0.3, 0.55, 0.08], [-0.26, 0.66, 0.3], ab) }, mb: { local: mix3([0.3, 0.55, 0.08], maoD, ab) }, olhar: t < T.parabens + 0.4 ? TRV : c.pos };
        if (t > T.faltam) {
          const ap = S(t, T.faltam + 0.1, T.faltam + 0.5);
          cm.mb = { local: mix3(maoD, [0.4, 1.12 + 0.02 * Math.sin(t * 6), 0.3], ap) };
          indic.visible = ap > 0.4;
        }
        if (t > T.parabens) conf.set([1.4, 2.1, 0.35], T.parabens + 0.05, t);
      }
    }

    // ---------------- personagens
    const piscar = (who, fase, sem) => { const cb = who.cab; if (sem || !cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + fase) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.roll) chef.corpo.rotation.z = cm.roll;
      if (cm.cabRoll) chef.cab.g.rotation.z = cm.cabRoll;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.6 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      for (const [dd, i] of [[indic, 1], [indicE, 0]]) {
        if (!dd.visible) continue;
        const br = chef.bracos[i];
        dd.quaternion.setFromUnitVectors(UP, br.mao.position.clone().sub(br.cot.position).normalize());
      }
      if (cm.semCorpo) gor.visible = false;
      piscar(chef, 0.7, cm.semPiscar);
      falar(chef, bocaBea(t));
    }
    const boneco = (who, st, dedoAp, fase) => {
      who.g.visible = !!st;
      if (!st) return;
      who.expressao(st.expr ?? 'feliz'); who.cab.sorriso.scale.setScalar(1);
      who.bracos.forEach((br) => br.mao.scale.setScalar(0.72));
      posa(who, st.pos, st.rot ?? 0, st.incl ?? 0);
      if (st.bob) { who.corpo.position.y = st.bob; who.g.updateMatrixWorld(true); } else who.corpo.position.y = 0;
      if (st.olhar) olha(who, st.olhar); else who.cab.g.rotation.set(0, 0, 0);
      who.maos({ a: st.ma ?? null, b: st.mb ?? null });
      const k = clamp(st.aponta ?? 0);
      dedoAp.visible = k > 0.01;
      if (dedoAp.visible) {
        const br = who.bracos[st.bracoAp ?? (who === noel ? 1 : 0)];
        dedoAp.position.copy(br.mao.position);
        dedoAp.quaternion.setFromUnitVectors(FZ, br.mao.position.clone().sub(br.cot.position).normalize());
        dedoAp.scale.setScalar(Math.max(0.001, k) * 1.5);
        br.mao.scale.setScalar(0.72 * (1 - 0.7 * k));
      }
      piscar(who, fase, false);
      falar(who, st.fala ?? 0);
    };
    boneco(noel, nm, apN, 1.9);
    boneco(duende, dm, apD, 0.4);
    polN.visible = !!nm && (nm.jo ?? 0) > 0.4;
    for (const f of depois) f();

    // ---------------- placas presas à tela (entre 11% e 30% da altura; uma por vez)
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.torta2 - 0.1, T.torta2 + 0.6);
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
    if (t < T.quinze - 0.3) lin(plPressao, T.tres1 - 0.05, T.quinze - 0.35, [T.tres1 - 0.05, T.louro - 0.1, T.pimenta - 0.1]);
    else if (t < B.b6) comRel(pl15, T.quinze - 0.25, T.guarda - 0.1, [T.quinze - 0.25], T.quinze - 0.2, 0.25 * S(t, T.quinze, T.caldo1), '15 MIN');
    else if (t < B.b7 + 0.2) lin(plRef, T.meia - 0.1, B.b7 + 0.1, [T.meia - 0.1, T.trezentos - 0.05, T.um - 0.05], 0.5, 0.92);
    else if (t < B.b8) lin(plSal, T.sal - 0.05, B.b8 - 0.1, [T.sal - 0.05, T.salga - 0.4], 0.5, 0.74);
    else if (t < B.b9) lin(plPao, T.filme - 0.1, B.b9 - 0.08, [T.filme - 0.1, T.apertado - 0.1], 0.5, 0.9);
    else if (t < B.b10) lin(plMont, T.meiaX, B.b10 - 0.1, [T.meiaX, T.duas, T.tresC], 0.5, 0.72);
    else if (t >= B.b11 && t < B.b12) lin(plFrio, B.b11, B.b12 - 0.05, [B.b11], 0.5, 0.9);
    else if (t >= B.b12 && t < B.b13) comRel(pl4h, T.quatro - 0.05, B.b13 - 0.08, [T.quatro - 0.05], T.quatro, 4 * S(t, T.quatro + 0.2, T.firmar + 0.2), '4 H');
    else if (t >= B.b14 && t < B.b15) lin(plMesa, T.duasH - 0.1, B.b15 - 0.1, [T.duasH - 0.1, T.calorao - 0.05], 0.5, 0.7);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.2, 0.74, plNome.userData.larg, 0.3);
    const kf = t < T.faltam + 0.05 ? 0 : pop(t, T.faltam + 0.05, 0.45);
    plFaltam.visible = kf > 0.002;
    if (plFaltam.visible) tela.pin(plFaltam, 0.5, 0.2, 0.58, plFaltam.userData.larg, 0.4, kf);
  }

  return { camera, atualizar, rotulos: [] };
}
