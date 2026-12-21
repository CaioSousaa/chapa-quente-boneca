// Culinária, linha B (curiosidade), Ep. 47: "De onde vem o leite". 100% 3D, fora da cozinha.
// Segue o plano de 15 cenas do roteiro (pasta compartilhada curiosidade/leite/roteiro.md), com os tempos
// refeitos pelas palavras reais do áudio (71,0 s). Cortes secos de 1 a 2 s entre planos fixos com um
// empurrão lento; texto fixo no topo o vídeo inteiro ("COMO É FEITO? / LEITE"); placa de cada cena logo abaixo.
// Cenários separados no espaço: estúdio da caixinha (x 0), pasto (40), ordenha e curral (80), estrada (120),
// laticínio (160), laboratório (180), processo e envase (200), despensa (220) e 7 macros "por dentro" (300+).
// A Cozinheira só apresenta: roupa de fazenda (F1) ou de laticínio (F2, máscara sobe na sala estéril); fica
// no canto (presa à tela), entra no cenário ou some nos macros. Modelo: 00-exemplo-queijo.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { Cozinheira, cronometro } from './modelos.js';
import { instanciado, poe, ZERO, qEuler } from './efeitos.js';
import { Tela, placaLinhas, S, janela, mix3, orb, roteiroCamera } from './calmo.js';
import { Vaca, vestir } from './vaca.js';
import {
  ceu, cartaz, Caixa, chao, morro, arvore, cerca, capinzal, cocho, bebedouro, balde, copoLeite, Ordenhadeira, Jarra, Tanque,
  TuboLeite, Relogio, caminhao, porteira, fachada, sala, bancada, TuboEnsaio, suporteTubos, tiraTeste, garrafa, Trocador,
  saquinho, geladeiraAberta, calendarioCurto, TuboQuente, Esteira, prateleira, Folhinha, carimbo, marcaProibido, paginaLei,
  prancheta, termometroMao, Bacterias, salaMacro,
} from './cenarios.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 6, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.66,
  destaques: ['caixinha', 'Girolando', 'capim', 'tanque', 'quatro', 'testada', 'gotinhas', 'pasteurizado', 'longa', 'meses', 'geladeira', 'cru', 'proibido', 'água'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  // GPU (RTX por PRIME/ANGLE): um readPixels de 1 pixel força o desenho a terminar antes da leitura do quadro.
  {
    const r = palco.renderer, gl = r.getContext(), px = new Uint8Array(4), render0 = r.render.bind(r);
    r.render = (s, c) => { render0(s, c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const FIM = tempos.duracao || 71.0;
  const T = {
    olha: q('Olha'), tudo: q('Tudo'), geral: q('geralmente'), giro: q('Girolando'), mistura: q('mistura'), holandesa: q('Holandesa'),
    comida: q('Comida'), silagem: q('silagem'), cocho: q('cocho'),
    brasil: q('No Brasil'), seis: q('seis'), ordenhado: q('Ordenhado'), tanque: q('tanque'), quatro: q('quatro graus'), tres: q('três horas'),
    aCada: q('A cada dois'), maximo: q('máximo'), caminhao: q('caminhão-tanque'), recolhe: q('recolhe'),
    laticinio: q('No laticínio'), cada: q('cada carga'), testada: q('testada'), ate: q('até pra'), antib: q('antibiótico'),
    ai: q('Aí'), quebrada: q('quebrada'), gotinhas: q('gotinhas'), pra: q('pra nata'),
    saquinho: q('O de saquinho'), pasteur: q('pasteurizado'), setenta: q('setenta'), quinze: q('quinze'), dura: q('Dura'),
    longa: q('O longa'), cento: q('cento'), envasado: q('envasado'),
    porIsso: q('Por isso'), meses: q('meses'), fora: q('fora da'),
    abriu: q('Abriu'), vira: q('Vira leite'), geladeira2: q('geladeira e'), prazo: q('prazo'),
    eCru: q('E leite cru'), pode: q('Pode'), salmo: q('salmonela'), listeria: q('listéria'),
    vender: q('Vender'), proibido: q('proibido'), mil: q('mil'),
    ePra: q('E, pra'), bebe: q('bebe'), quatroAgua: q('quatro de'), agua: q('água'),
  };

  // ---------------------------------------------------------------- cenários (origens)
  const CX = [0, 0, 0], PS = [40, 0, 0], OR = [80, 0, 0], ES = [120, 0, 0], LA = [160, 0, 0], LB = [180, 0, 0], TR = [200, 0, 0], DS = [220, 0, 0];
  const MX = [1, 2, 3, 4, 5, 6, 7].map((i) => [300 + i * 25, 2, 0]);
  const BG = {
    estudio: ceu('#fff3df', '#ffe2c4'), amanhecer: ceu('#8fc9ff', '#ffd6a0'), dia: ceu('#8fd0ff', '#e6f6ff'),
    interior: ceu('#eef3f6', '#eef3f6'), frio: ceu('#9db7d9', '#cfe0f2'), sol: ceu('#ff8a4a', '#ffd27a'),
  };

  // estúdio da caixinha: caixa cortada com um pasto e uma vaca por dentro
  scene.add(grupo([chao(16, '#ffe9cf')], CX));
  const cx0 = new Caixa(0.6, 1.1, { cortada: true });
  cx0.g.position.set(...CX);
  scene.add(cx0.g);
  const mini = grupo([], add3(CX, [0, 0.013, 0]));
  mini.add(malha(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24), mat('#7cc75a', { rugosidade: 1 }), [0, 0.01, 0]));
  mini.add(malha(new THREE.SphereGeometry(0.14, 10, 8), mat('#69b84a', { rugosidade: 1 }), [-0.12, 0.0, -0.16], undefined, [1, 0.6, 1]));
  const capMini = capinzal(50, 0.26, 3); capMini.scale.setScalar(0.25); capMini.position.y = 0.02; mini.add(capMini);
  const arvMini = arvore(0.12, 2); arvMini.position.set(0.16, 0.02, -0.14); mini.add(arvMini);
  const vMini = new Vaca('girolando', 4); vMini.g.scale.setScalar(0.22); vMini.g.position.set(-0.02, 0.02, 0.04); vMini.g.rotation.y = 1.2; mini.add(vMini.g);
  scene.add(mini);

  // pasto
  const pasto = grupo([chao(18, '#7cc75a')], PS);
  for (const [r, x, z] of [[9, -14, -22], [12, 6, -28], [8, 20, -20], [10, -26, -12]]) pasto.add(morro(r, '#69b84a', [x, -1, z]));
  for (const [x, z, s] of [[-6, -7, 1.4], [5, -9, 1.7], [9, -5, 1.2], [-9, -4, 1.0]]) { const a = arvore(s, x); a.position.set(x, 0, z); pasto.add(a); }
  const cer = cerca(14, 12); cer.position.set(0, 0, -3.2); pasto.add(cer);
  const cap = capinzal(500, 9, 7); pasto.add(cap);
  scene.add(pasto);
  const vG = new Vaca('girolando', 2); vG.g.position.set(...PS); vG.g.rotation.y = Math.PI / 2; scene.add(vG.g);
  const vGi = new Vaca('gir', 5); vGi.g.rotation.y = Math.PI / 2; scene.add(vGi.g);
  const vH = new Vaca('holandesa', 8); vH.g.rotation.y = Math.PI / 2; scene.add(vH.g);
  const mais = grupo([malha(new THREE.BoxGeometry(0.36, 0.1, 0.1), mat('#ffd23f', { emissivo: '#ffd23f', brilho: 0.3 })), malha(new THREE.BoxGeometry(0.1, 0.36, 0.1), mat('#ffd23f', { emissivo: '#ffd23f', brilho: 0.3 }))]);
  scene.add(mais);
  const coc = cocho(); coc.position.set(...add3(PS, [-3.2, 0, 0.4])); scene.add(coc);
  const fibras = instanciado(new THREE.ConeGeometry(0.012, 0.22, 3), mat('#4fae35', { rugosidade: 0.9 }), 24); scene.add(fibras);
  const beb = bebedouro(); beb.position.set(...add3(PS, [1.55, 0, 0])); beb.rotation.y = Math.PI / 2; scene.add(beb);
  const mesa = grupo([malha(new THREE.CylinderGeometry(0.35, 0.4, 0.5, 10), mat('#9a6a3a', { rugosidade: 0.9 }), [0, 0.25, 0])], add3(PS, [-2.6, 0, 2.4])); scene.add(mesa);
  const copo = copoLeite(); copo.position.set(...add3(PS, [-2.6, 0.5, 2.4])); scene.add(copo);
  const baldes = [0, 1, 2, 3].map((i) => { const b = balde('#9fdcff'); b.position.set(...add3(PS, [-1.95 + (i % 2) * 0.36, 0, 2.55 - Math.floor(i / 2) * 0.36])); scene.add(b); return b; });

  // ordenha / curral
  scene.add(grupo([sala(7, 5.2, '#eef3f6', '#b9c2c9')], OR));
  for (const z of [-0.65, 0.65]) scene.add(malha(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), mat('#c9d0d8', { metal: 0.5 }), add3(OR, [0, 1.0, z]), [0, 0, Math.PI / 2]));
  const vO = new Vaca('girolando', 3); vO.g.position.set(...OR); vO.g.rotation.y = Math.PI / 2; scene.add(vO.g);
  const ord = new Ordenhadeira(scene);
  const estrado = malha(new THREE.BoxGeometry(0.5, 0.8, 0.5), mat('#d9e1e7'), add3(OR, [-2.0, 0.4, 1.5])); scene.add(estrado);
  const jarra = new Jarra(); jarra.g.position.set(...add3(OR, [-2.0, 0.8, 1.5])); scene.add(jarra.g);
  const tuboL = new TuboLeite(scene); tuboL.g.position.set(...add3(OR, [1.4, 1.25, 1.2]));
  const tanque = new Tanque(); tanque.g.position.set(...add3(OR, [2.4, 0, -1.0])); scene.add(tanque.g);
  const rel = new Relogio(0.32); rel.g.position.set(...add3(OR, [0.6, 1.9, -2.53])); scene.add(rel.g);
  const bal = balde('#fbfbf7', 0.36); bal.position.set(...add3(OR, [-1.6, 0, 1.0])); scene.add(bal);
  const marca = marcaProibido(); marca.position.set(...add3(OR, [-1.6, 0.2, 1.165])); scene.add(marca);
  const car = carimbo(); scene.add(car);
  const lei = paginaLei(); lei.position.set(...add3(OR, [-2.4, 1.55, -2.48])); scene.add(lei);

  // estrada
  const est = grupo([chao(18, '#86c95e'), malha(new THREE.BoxGeometry(34, 0.02, 3), mat('#c99a62', { rugosidade: 1 }), [0, 0.01, 0])], ES);
  for (const [x, z, s] of [[-8, -6, 1.6], [6, -7, 1.9], [14, 6, 1.4], [-14, 7, 1.7], [24, -6, 1.5]]) { const a = arvore(s, x); a.position.set(x, 0, z); est.add(a); }
  const port = porteira(); port.position.set(-1.2, 0, -2.4); est.add(port);
  const cerE = cerca(10, 9); cerE.position.set(-7, 0, -2.4); est.add(cerE);
  scene.add(est);
  const cam1 = caminhao(); cam1.rotation.y = Math.PI / 2; scene.add(cam1);
  const tqF = new Tanque(); tqF.g.scale.setScalar(0.7); tqF.g.position.set(...add3(ES, [-4.6, 0, -3.6])); scene.add(tqF.g);
  const mangueira = malha(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), mat('#2b2f36', { rugosidade: 0.6 })); scene.add(mangueira);

  // laticínio (fachada) e laboratório
  scene.add(grupo([chao(14, '#cfd6dc'), fachada()], LA));
  scene.add(grupo([sala(6, 4.5, '#f4f7f9', '#d9e1e7')], LB));
  const banc = bancada(2.4); banc.position.set(...add3(LB, [0, 0, -1.6])); scene.add(banc);
  const sup = suporteTubos(8); sup.g.position.set(...add3(LB, [-0.6, 0.93, -1.6])); scene.add(sup.g);
  const tuboH = new TuboEnsaio(); tuboH.g.scale.setScalar(1.6); tuboH.g.position.set(...add3(LB, [0.15, 0.93, -1.5])); scene.add(tuboH.g);
  const tira = tiraTeste(); tira.position.set(...add3(LB, [0.6, 1.11, -1.55])); tira.rotation.x = -0.15; scene.add(tira);
  const porta = grupo([malha(new THREE.BoxGeometry(1.1, 2.1, 0.06), mat('#b9d4e6', { rugosidade: 0.4 }), [0.55, 1.05, 0])], add3(LB, [1.0, 0, -2.2]), [0, -1.3, 0]);
  scene.add(porta);
  scene.add(malha(new THREE.BoxGeometry(1.15, 2.15, 0.02), mat('#5f6f7a'), add3(LB, [1.55, 1.07, -2.2])));

  // processo: garrafas, trocador, cronômetro, tubulação quente e envase
  scene.add(grupo([sala(12, 5, '#f4f7f9', '#d9e1e7')], add3(TR, [2.5, 0, 0])));
  const bG = bancada(1.4); bG.position.set(...add3(TR, [-2.5, 0, -1.2])); scene.add(bG);
  const gar1 = garrafa(true); gar1.position.set(...add3(TR, [-2.7, 0.93, -1.2])); scene.add(gar1);
  scene.add(malha(new THREE.BoxGeometry(1.2, 0.9, 0.04), mat('#2f7fe0', { rugosidade: 0.6 }), add3(TR, [-2.5, 1.38, -1.5])));
  const gar2 = garrafa(false); gar2.position.set(...add3(TR, [-2.3, 0.93, -1.2])); scene.add(gar2);
  const troc = new Trocador(scene); troc.g.position.set(...add3(TR, [0, 0, -1.4]));
  const crono = cronometro(); crono.g.scale.setScalar(2.2); crono.g.position.set(...add3(TR, [1.7, 1.5, -2.38])); scene.add(crono.g);
  const tq = new TuboQuente(); tq.g.position.set(...add3(TR, [3.6, 0, -1.6])); scene.add(tq.g);
  const estr = new Esteira(scene); estr.g.position.set(...add3(TR, [6.2, 0, -0.9]));
  const vidro = malha(new THREE.BoxGeometry(4.2, 2.6, 0.03), mat('#cfe9f6', { rugosidade: 0.05, opacidade: 0.25, depthWrite: false }), add3(TR, [6.2, 1.3, 0.2]));
  vidro.renderOrder = 7; vidro.castShadow = false; scene.add(vidro);
  scene.add(malha(new THREE.BoxGeometry(4.3, 0.12, 0.1), mat('#9aa2ab'), add3(TR, [6.2, 2.6, 0.2])));

  // despensa: geladeira, prateleira, caixinhas
  scene.add(grupo([sala(7, 4.5, '#fff6ea', '#e3d2b8')], DS));
  const gel = geladeiraAberta(); gel.position.set(...add3(DS, [-1.3, 0, -1.6])); scene.add(gel);
  const saq = saquinho(); saq.position.set(...add3(DS, [-1.3, 1.07, -1.55])); scene.add(saq);
  const cal = calendarioCurto(); cal.position.set(...add3(DS, [-0.75, 1.3, -1.25])); cal.rotation.y = -0.35; scene.add(cal);
  const prat = prateleira(); prat.position.set(...add3(DS, [1.3, 0, -1.9])); scene.add(prat);
  const cxP = new Caixa(0.16, 0.3); cxP.g.position.set(...add3(DS, [1.05, 0.625, -1.85])); scene.add(cxP.g);
  const folh = new Folhinha(); folh.g.position.set(...add3(DS, [1.55, 0.625, -1.88])); scene.add(folh.g);
  const bD = bancada(1.6); bD.position.set(...add3(DS, [1.0, 0, -0.7])); bD.rotation.y = 0; scene.add(bD);
  const cxA = new Caixa(0.16, 0.3); scene.add(cxA.g);
  const bicho = grupo([malha(new THREE.CapsuleGeometry(0.03, 0.05, 4, 8), mat('#6fd24a', { rugosidade: 0.5 })), malha(new THREE.SphereGeometry(0.012, 6, 4), mat('#ffffff'), [-0.014, 0.035, 0.025]), malha(new THREE.SphereGeometry(0.012, 6, 4), mat('#ffffff'), [0.014, 0.035, 0.025]), malha(new THREE.SphereGeometry(0.006, 5, 4), mat('#1b1b1b'), [-0.014, 0.036, 0.035]), malha(new THREE.SphereGeometry(0.006, 5, 4), mat('#1b1b1b'), [0.014, 0.036, 0.035])]);
  scene.add(bicho);
  const cxL = new Caixa(0.2, 0.38); cxL.g.position.set(...add3(DS, [2.6, 0.93, -0.75])); cxL.g.rotation.y = -Math.PI / 2; scene.add(cxL.g);
  const aviso = cartaz(0.17, 0.12, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f7fe0'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#1b1b1b'; x.font = `800 ${Math.round(h * 0.17)}px Montserrat`; x.textAlign = 'center'; x.fillText('APÓS ABERTO,', w / 2, h * 0.32); x.fillText('CONSUMIR EM...', w / 2, h * 0.55); x.fillText('MANTER NA', w / 2, h * 0.75); x.fillText('GELADEIRA', w / 2, h * 0.93); }, 512);
  aviso.position.set(...add3(DS, [2.6, 0.93 + 0.2, -0.75 + 0.113])); scene.add(aviso);

  // macros
  const salas = [['#d9f5c8'], ['#d6ecff'], ['#fff6e0'], ['#ffdcc0'], ['#fff1e2'], ['#bfe3ff'], ['#fff5e6']].map(([c], i) => { const s = salaMacro(c); s.position.set(...MX[i]); scene.add(s); return s; });
  // M1 fibras de capim e dentes
  const fib = instanciado(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), mat('#4fae35', { rugosidade: 0.7 }), 40); scene.add(fib);
  const dentes = [0, 1].map((i) => { const d = malha(new THREE.BoxGeometry(2.6, 0.6, 1.2), mat('#fbf7ea', { rugosidade: 0.5 })); scene.add(d); return d; });
  // M2, M4, M5, M7 bactérias
  const bacFrio = new Bacterias(scene, 40, ['#7ed957', '#b388ff', '#ffb74d']);
  const bacCalor = new Bacterias(scene, 40, ['#7ed957', '#b388ff', '#ff8a80']);
  const bacUHT = new Bacterias(scene, 44, ['#7ed957', '#b388ff', '#8d6e63']);
  const estouro = instanciado(new THREE.IcosahedronGeometry(1, 0), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.6 }), 60); scene.add(estouro);
  const flash = malha(new THREE.SphereGeometry(6.5, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.BackSide, toneMapped: false, depthWrite: false }), MX[4]);
  scene.add(flash);
  const gotasLimpas = instanciado(new THREE.IcosahedronGeometry(1, 2), mat('#ffffff', { rugosidade: 0.15 }), 18); scene.add(gotasLimpas);
  const bacCru = new Bacterias(scene, 36, ['#ff6f91', '#9575cd']);
  const salmo = malha(new THREE.CapsuleGeometry(0.06, 0.24, 4, 8), mat('#ff6f91'), MX[6]); scene.add(salmo);
  const liste = malha(new THREE.CapsuleGeometry(0.05, 0.18, 4, 8), mat('#9575cd'), MX[6]); scene.add(liste);
  // M3 glóbulos de gordura e a fenda
  const gBig = instanciado(new THREE.IcosahedronGeometry(1, 2), mat('#ffe58a', { rugosidade: 0.25 }), 7); scene.add(gBig);
  const gPeq = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#ffe58a', { rugosidade: 0.25 }), 70); scene.add(gPeq);
  for (const s of [-1, 1]) scene.add(malha(new THREE.BoxGeometry(0.3, 2.2, 1.6), mat('#9aa2ab', { metal: 0.4 }), add3(MX[2], [0, s * 1.2, 0])));
  // M6 caixinha em corte com leite
  const cxM = new Caixa(0.6, 1.1, { cortada: true }); cxM.g.position.set(...add3(MX[5], [0, -2, 0])); scene.add(cxM.g);
  scene.add(malha(new THREE.BoxGeometry(0.57, 0.85, 0.57), mat('#fff1cc', { rugosidade: 0.35 }), add3(MX[5], [0, -2 + 0.44, 0])));

  // ---------------------------------------------------------------- Cozinheira (dois figurinos)
  const mk = (roupa) => {
    const c = new Cozinheira();
    const r = vestir(c, roupa);
    const h = grupo([c.g]);
    scene.add(h);
    const props = { prancheta: prancheta(), termometro: termometroMao(), carimbo: carimbo() };
    for (const p of Object.values(props)) { p.visible = false; c.corpo.add(p); }
    return { c, h, r, props };
  };
  const F1 = mk('fazenda'), F2 = mk('laticinio');
  const POSE = {
    cruzados: { a: [0.12, 0.88, 0.22], b: [-0.12, 0.84, 0.24] },
    aponta: { a: [0.5, 1.15, 0.28] },
    prancheta: { a: [0.11, 0.93, 0.3], b: [-0.11, 0.93, 0.3], prop: 'prancheta', pp: [0, 1.0, 0.34] },
    mao: { a: [0.5, 0.98, 0.25] },
    acena: { b: [-0.36, 1.42, 0.16], acena: true },
    touca: { a: [0.14, 1.48, 0.12] },
    termometro: { a: [0.2, 1.02, 0.32], prop: 'termometro', pp: [0.2, 1.1, 0.34] },
    carimbo: { a: [0.2, 0.98, 0.33], prop: 'carimbo', pp: [0.2, 0.93, 0.36] },
    neutro: {},
  };
  function posar(F, pose, t) {
    const P = POSE[pose] ?? {};
    for (const [k, p] of Object.entries(F.props)) p.visible = P.prop === k;
    if (P.prop) { const p = F.props[P.prop]; p.position.set(...P.pp); p.rotation.set(P.prop === 'carimbo' ? 0 : -0.25, 0, 0); }
    const loc = (v) => (v ? { local: v } : null);
    let b = P.b;
    if (P.acena) b = [P.b[0] + 0.08 * Math.sin(t * 9), P.b[1], P.b[2]];
    F.c.maos({ a: loc(P.a), b: loc(b) });
  }
  const tela = new Tela(W, H);

  // ---------------------------------------------------------------- planos (cortes secos)
  const PL = (t, suj, d, az, el, ty = 0.47, alem) => ({ t, voo: 0, alem, de: orb(W, H, suj, d, az, el, 40, ty), ate: orb(W, H, suj, d * 0.93, az + 2, el + 0.5, 40, ty) });
  const udder = add3(OR, [-0.32, 0.5, 0]);
  const planos = [
    // 1 caixinha
    [0, 'CX', 'estudio', PL(-1, add3(CX, [0, 0.42, 0]), 2.0, 16, 10, 0.5)],
    [1.8, 'CX', 'estudio', PL(1.8, add3(CX, [0, 0.12, 0.02]), 0.62, 14, 12, 0.5)],
    [3.6, 'CX', 'estudio', { t: 3.6, voo: 0, alem: 0, de: orb(W, H, add3(CX, [0, 0.1, 0.02]), 0.95, 8, 10, 40, 0.5), ate: orb(W, H, add3(CX, [0, 0.09, 0.02]), 0.14, 6, 4, 40, 0.5) }],
    // 2 pasto
    [T.tudo, 'PS', 'amanhecer', PL(T.tudo, add3(PS, [0.55, 0.85, 0.3]), 6.6, 0, 7, 0.5)],
    [T.geral, 'PS', 'amanhecer', PL(T.geral, add3(PS, [0.55, 1.0, 0]), 2.3, 18, 8, 0.5)],
    [T.mistura, 'PS', 'amanhecer', PL(T.mistura, add3(PS, [0, 0.85, 0.3]), 4.4, 0, 8, 0.5)],
    [T.holandesa + 0.25, 'PS', 'amanhecer', PL(T.holandesa + 0.25, add3(PS, [0, 0.85, 0.3]), 3.9, 0, 8, 0.5)],
    // 3 comida
    [T.comida, 'PS', 'amanhecer', PL(T.comida, add3(PS, [1.0, 0.4, 0.05]), 1.4, 40, 16, 0.5)],
    [T.silagem, 'PS', 'amanhecer', PL(T.silagem, add3(PS, [-3.2, 0.5, 0.4]), 1.6, 8, 32, 0.5)],
    [T.cocho - 0.25, 'M1', null, PL(T.cocho - 0.25, MX[0], 3.2, 0, 0, 0.5)],
    // 4 produção
    [T.brasil, 'OR', 'interior', PL(T.brasil, add3(udder, [0, -0.08, 0]), 1.5, 0, 2, 0.5)],
    [T.seis - 0.4, 'OR', 'interior', PL(T.seis - 0.4, add3(OR, [-2.0, 1.02, 1.5]), 1.35, 0, 10, 0.5)],
    // 5 tanque
    [T.ordenhado, 'OR', 'interior', PL(T.ordenhado, add3(OR, [1.4, 1.25, 1.2]), 1.1, 0, 6, 0.5)],
    [T.tanque, 'OR', 'interior', PL(T.tanque, add3(OR, [2.4, 0.85, -0.5]), 1.5, 0, 6, 0.5)],
    [T.quatro, 'M2', null, PL(T.quatro, MX[1], 3.0, 0, 0, 0.5)],
    [T.tres, 'OR', 'interior', PL(T.tres, add3(OR, [0.6, 1.8, -2.5]), 1.4, 0, 0, 0.5)],
    // 6 caminhão
    [T.aCada, 'ES', 'dia', PL(T.aCada, add3(ES, [-1, 1.0, 0]), 10, 32, 8, 0.5)],
    [T.maximo, 'ES', 'dia', PL(T.maximo, add3(ES, [-3.8, 0.9, -2.4]), 3.0, 40, 16, 0.5)],
    [T.caminhao + 0.3, 'ES', 'dia', { t: T.caminhao + 0.3, voo: 0, de: orb(W, H, add3(ES, [1.5, 0.5, 0]), 13, 10, 62, 40, 0.5), ate: orb(W, H, add3(ES, [2.5, 0.5, 0]), 12.5, 12, 64, 40, 0.5) }],
    // 7 laticínio, teste
    [T.laticinio, 'LA', 'dia', PL(T.laticinio, add3(LA, [0, 1.7, 0]), 11, 0, 6, 0.5)],
    [T.cada, 'LB', 'interior', PL(T.cada, add3(LB, [0.75, 1.15, -1.4]), 3.4, 0, 10, 0.5)],
    [T.ate, 'LB', 'interior', PL(T.ate, add3(LB, [0.15, 1.05, -1.5]), 0.5, 0, 6, 0.5)],
    [T.antib, 'LB', 'interior', PL(T.antib, add3(LB, [0.6, 1.11, -1.55]), 0.75, 0, 6, 0.36)],
    // 8 homogeneização
    [T.ai, 'M3', null, PL(T.ai, MX[2], 3.6, 0, 0, 0.5)],
    [T.quebrada, 'M3', null, PL(T.quebrada, add3(MX[2], [0.6, 0, 0]), 2.6, 30, 8, 0.5)],
    [T.pra, 'TR', 'interior', PL(T.pra, add3(TR, [-2.5, 1.08, -1.2]), 1.25, 0, 6, 0.48)],
    // 9 pasteurizado
    [T.saquinho, 'TR', 'interior', PL(T.saquinho, add3(TR, [0, 0.8, -1.4]), 2.4, 14, 8, 0.5)],
    [T.pasteur, 'M4', null, PL(T.pasteur, MX[3], 3.0, 0, 0, 0.5)],
    [T.setenta, 'TR', 'interior', PL(T.setenta, add3(TR, [0, 0.8, -1.4]), 1.7, -14, 6, 0.5)],
    [T.quinze, 'TR', 'interior', PL(T.quinze, add3(TR, [1.7, 1.5, -2.38]), 1.2, 0, 0, 0.5)],
    [T.dura, 'DS', 'interior', PL(T.dura, add3(DS, [-1.1, 1.1, -1.5]), 2.0, 6, 6, 0.5)],
    // 10 longa vida
    [T.longa, 'TR', 'interior', PL(T.longa, add3(TR, [3.6, 0.85, -1.6]), 2.8, 0, 4, 0.5)],
    [T.cento, 'M5', null, PL(T.cento, MX[4], 3.0, 0, 0, 0.5)],
    [T.envasado - 0.55, 'TR', 'interior', PL(T.envasado - 0.55, add3(TR, [6.6, 1.15, -0.5]), 3.2, 0, 6, 0.5)],
    // 11 meses
    [T.porIsso, 'DS', 'interior', PL(T.porIsso, add3(DS, [1.3, 0.85, -1.85]), 1.7, 0, 6, 0.5)],
    [T.fora - 0.2, 'M6', null, PL(T.fora - 0.2, add3(MX[5], [0, -1.5, 0]), 2.5, 28, 18, 0.5)],
    // 12 abriu
    [T.abriu, 'DS', 'interior', PL(T.abriu, add3(DS, [0.97, 1.27, -0.68]), 0.6, 14, 14, 0.5)],
    [T.vira + 0.45, 'DS', 'interior', PL(T.vira + 0.45, add3(DS, [-0.2, 1.1, -1.1]), 3.0, 6, 8, 0.5)],
    [T.geladeira2 + 0.5, 'DS', 'interior', PL(T.geladeira2 + 0.5, add3(DS, [2.6, 1.13, -0.65]), 0.5, 0, 0, 0.38)],
    // 13 leite cru
    [T.eCru, 'ORF', 'frio', PL(T.eCru, add3(OR, [-1.6, 0.35, 1.0]), 1.2, 14, 30, 0.5)],
    [T.pode, 'M7', null, PL(T.pode, MX[6], 3.0, 0, 0, 0.5)],
    [T.salmo + 0.8, 'M7', null, PL(T.salmo + 0.8, add3(MX[6], [0.3, 0, 0]), 2.0, 28, 8, 0.5)],
    // 14 proibido
    [T.vender, 'ORF', 'frio', PL(T.vender, add3(OR, [-1.6, 0.3, 1.1]), 1.0, 12, 18, 0.5)],
    [T.desde ?? q('desde'), 'ORF', 'frio', PL(q('desde'), add3(OR, [-2.4, 1.55, -2.48]), 1.75, 0, 0, 0.5)],
    [q('sessenta'), 'ORF', 'frio', PL(q('sessenta'), add3(OR, [-2.4, 1.8, -2.48]), 1.2, 0, 0, 0.5)],
    // 15 fecho
    [T.ePra, 'PS2', 'sol', PL(T.ePra, add3(PS, [1.2, 0.8, 0.4]), 5.4, 0, 6, 0.5)],
    [T.bebe + 0.2, 'PS2', 'sol', PL(T.bebe + 0.2, add3(PS, [-2.3, 0.45, 2.35]), 3.0, 4, 18, 0.5)],
    [T.agua - 0.2, 'CX', 'estudio', PL(T.agua - 0.2, add3(CX, [0, 0.55, 0]), 2.5, 16, 8, 0.5)],
  ];
  const cam = roteiroCamera(planos.map((p) => p[3]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  // texto fixo no topo e placas das cenas
  const topo = placaLinhas(['COMO É FEITO?', 'LEITE'], { vermelha: true, faixa: false, borda: '#ff3b2f', lh: 0.1, fonte: 0.66, larg: 0.62 });
  scene.add(topo);
  const PLc = (l) => { const p = placaLinhas(l, { larg: 0.62, faixa: true }); p.userData.n = l.length; scene.add(p); return p; };
  const placas = [
    [PLc(['GIR + HOLANDESA', '= GIROLANDO']), T.giro - 0.1, T.comida - 0.05],
    [PLc(['CAPIM + SILAGEM', '+ RAÇÃO']), T.comida, T.brasil - 0.05],
    [PLc(['≈ 6,5 L POR VACA/DIA', 'MÉDIA BRASIL']), T.brasil, T.ordenhado - 0.05],
    [PLc(['4 °C', 'EM ATÉ 3 H']), T.tanque, T.aCada - 0.05],
    [PLc(['COLETA:', 'NO MÁXIMO 48 H']), T.aCada, T.laticinio - 0.05],
    [PLc(['CADA CARGA', 'É TESTADA']), T.laticinio, T.ai - 0.05],
    [PLc(['HOMOGENEIZAÇÃO']), T.ai, T.saquinho - 0.05],
    [PLc(['PASTEURIZADO:', '~72 °C / 15 s']), T.saquinho, T.longa - 0.05],
    [PLc(['LONGA VIDA:', '+130 °C POR SEGUNDOS']), T.longa, T.porIsso - 0.05],
    [PLc(['MESES FECHADO']), T.porIsso, T.abriu - 0.05],
    [PLc(['ABRIU? GELADEIRA.', 'SIGA A CAIXA']), T.abriu, T.eCru - 0.05],
    [PLc(['LEITE CRU:', 'RISCO']), T.eCru, T.vender - 0.05],
    [PLc(['PROIBIDO', 'DESDE 1969']), T.vender, T.ePra - 0.05],
    [PLc(['1 L DE LEITE', '≈ 4 L DE ÁGUA']), T.ePra, FIM + 1],
  ];

  // ---------------------------------------------------------------- Cozinheira por plano
  // modo: 'canto' (presa à tela, cintura para cima, no canto de baixo à direita) ou 'cena' (no cenário)
  function chefEm(t, cena) {
    const i = planoEm(t);
    const cut = planos[i][0];
    if (cena === 'PS' && i === 3) return { F: F1, modo: 'cena', anda: [add3(PS, [3.4, 0, 1.3]), add3(PS, [1.5, 0, 1.0])], t0: cut, dur: 1.6, pose: 'aponta', rot: -1.0 };
    if (cena === 'PS' && (i === 7 || i === 8)) return { F: F1, modo: 'canto', pose: 'cruzados', aceno: true };
    if (cena === 'OR' && (i === 10 || i === 11)) return { F: F1, modo: 'canto', pose: 'prancheta' };
    if (cena === 'OR' && i === 12) return { F: F1, modo: 'canto', pose: 'cruzados' };
    if (cena === 'OR' && i === 13) return { F: F1, modo: 'canto', pose: 'aponta' };
    if (cena === 'OR' && i === 15) return { F: F1, modo: 'canto', pose: 'mao' };
    if (cena === 'ES' && i === 16) return { F: F1, modo: 'canto', pose: 'acena' };
    if (cena === 'ES' && i === 17) return { F: F1, modo: 'canto', pose: 'acena', sai: S(t, cut + 0.2, cut + 1.0) };
    if (cena === 'LB' && i === 20) return { F: F2, modo: 'cena', anda: [add3(LB, [1.45, 0, -2.0]), add3(LB, [1.2, 0, -1.0])], t0: cut, dur: 1.5, pose: 'touca', rot: -0.3 };
    if (cena === 'TR' && i === 25) return { F: F2, modo: 'canto', pose: 'aponta' };
    if ((cena === 'TR' || cena === 'DS') && i >= 26 && i <= 30 && i !== 27) return { F: F2, modo: 'canto', pose: 'termometro' };
    if (cena === 'TR' && i === 31) return { F: F2, modo: 'canto', pose: 'neutro', masc: S(t, cut + 0.2, cut + 1.1) };
    if (cena === 'TR' && i === 33) return { F: F2, modo: 'cena', anda: [add3(TR, [7.3, 0, -0.1]), add3(TR, [7.3, 0, -0.1])], t0: cut, dur: 1, pose: 'neutro', rot: -0.4, masc: 1 };
    if (cena === 'DS' && i === 34) return { F: F2, modo: 'canto', pose: 'cruzados', espera: true };
    if (cena === 'DS' && i === 37) return { F: F2, modo: 'canto', pose: 'aponta' };
    if (cena === 'ORF' && i === 39) return { F: F1, modo: 'canto', pose: 'neutro', seria: true };
    if (cena === 'ORF' && (i === 42 || i === 43 || i === 44)) return { F: F1, modo: 'canto', pose: 'carimbo', seria: true };
    if (cena === 'PS2' && i === 45) return { F: F1, modo: 'cena', anda: [add3(PS, [3.6, 0, 1.6]), add3(PS, [2.0, 0, 1.1])], t0: cut, dur: 1.5, pose: 'neutro', rot: -0.15 };
    return null;
  }

  // ---------------------------------------------------------------- atualizar
  const V = new THREE.Vector3();
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, cena, bg] = planos[i];
    scene.background = bg ? BG[bg] : BG.estudio;
    const centro = { CX, PS, PS2: PS, OR, ORF: OR, ES, LA, LB, TR, DS }[cena] ?? [0, 0, 0];
    focarSombra([centro[0], 0.8, centro[2]]);
    const u = t - cut;

    // texto fixo no topo, sempre
    tela.pin(topo, 0.5, 0.068, 0.6, topo.userData.larg, 0.4);
    topo.userData.set([1, 1]);
    for (const [p, de, ate] of placas) {
      const k = tela.janela(p, t, de, ate, 0.5, 0.2, 0.72, p.userData.larg, 0.4);
      if (k > 0) p.userData.set(new Array(p.userData.n).fill(1));
    }

    // ---------------- caixinha (C1 e fecho)
    vMini.anima(t, 0.8, 1);
    const fecha = S(t, T.quatroAgua, T.agua + 0.5);
    cx0.fecha(fecha);
    mini.visible = fecha < 0.98;

    // ---------------- pasto
    const fus = S(t, T.holandesa + 0.3, T.comida - 0.2);
    const naComp = t >= T.mistura && t < T.comida;
    vG.g.visible = !(naComp && fus < 0.5);
    vG.g.scale.setScalar(naComp ? Math.max(0.001, S(t, T.holandesa + 0.5, T.comida - 0.15)) : 1);
    vG.g.position.set(...PS);
    const comendo = t >= T.comida && t < T.silagem;
    const bebendo = t >= T.ePra;
    vG.anima(t, comendo ? 1 : bebendo ? S(t, T.ePra + 0.2, T.ePra + 0.8) * 0.85 : 0.75 + 0.2 * Math.sin(t * 0.7), 2);
    vGi.g.visible = vH.g.visible = naComp && fus < 0.98;
    const gap = lerp(0.62, 0, fus);
    vGi.g.position.set(PS[0] - gap, 0, PS[2]); vGi.g.rotation.y = 0.12;
    vH.g.position.set(PS[0] + gap, 0, PS[2]); vH.g.rotation.y = -0.12;
    vG.g.rotation.y = naComp ? 0 : Math.PI / 2;
    for (const v of [vGi, vH]) v.g.scale.setScalar(Math.max(0.001, (1 - fus) * 0.8));
    vGi.anima(t, 0.2, 5); vH.anima(t, 0.2, 8);
    vGi.g.position.x -= 0.0; vH.g.position.x += 0.0;
    mais.visible = naComp && fus < 0.6;
    mais.position.set(PS[0], 1.3, PS[2] + 0.9);
    mais.scale.setScalar(Math.max(0.001, 1 - fus * 1.6));
    mais.quaternion.copy(tela.q);
    // capim sendo arrancado (perto da boca)
    const boca = vG.bocaMundo();
    for (let k = 0; k < 24; k++) {
      if (!comendo) { fibras.setMatrixAt(k, ZERO); continue; }
      const f = (t * 1.3 + k / 24) % 1;
      const a = k * 2.4;
      const p = [boca[0] + 0.05 + Math.cos(a) * 0.06 * (1 - f), lerp(0.05, boca[1], f * f), boca[2] + Math.sin(a) * 0.08 * (1 - f)];
      poe(fibras, k, p[0], p[1], p[2], 1, 1 - f * 0.6, 1, qEuler(0.3 * Math.sin(k), k, 0.4 * f));
    }
    fibras.instanceMatrix.needsUpdate = true;
    beb.visible = t >= T.ePra;
    copo.visible = mesa.visible = t >= T.bebe;
    baldes.forEach((b, k) => { const s = S(t, T.quatroAgua - 0.25 + k * 0.18, T.quatroAgua + k * 0.18); b.visible = s > 0.01 && t < T.agua + 2; b.scale.setScalar(Math.max(0.001, s)); });

    // ---------------- ordenha
    ord.visible = t >= T.brasil && t < T.ordenhado;
    if (ord.visible) {
      const sobe = S(t, T.brasil + 0.2, T.brasil + 1.3);
      const base = add3(udder, [0, -0.38 + 0.18 * sobe, 0.15]);
      ord.coletor.position.set(...base);
      vO.g.updateMatrixWorld(true);
      vO.tetos.forEach((tt, k) => {
        const pt = tt.getWorldPosition(V).toArray();
        const ini = add3(base, [(k % 2 ? 0.05 : -0.05), 0.02, k < 2 ? 0.05 : -0.05]);
        const p = mix3(ini, add3(pt, [0, -0.05, 0]), sobe);
        ord.teteiras[k].position.set(...p);
        ord.liga(add3(p, [0, -0.1, 0]), add3(base, [0, 0.02, 0]), k, 0.007);
      });
      ord.liga(add3(base, [0, -0.08, 0]), add3(OR, [-0.32, 1.7, 0.9]), 4, 0.012);
    }
    vO.anima(t, 0.2, 3);
    jarra.enche(S(t, T.seis - 0.3, T.dia ?? q('dia') + 0.4));
    tuboL.set(t, t >= T.ordenhado ? 1 : 0);
    tanque.set(lerp(35, 4, S(t, T.tanque + 0.3, T.quatro + 0.1)));
    rel.hora(3 * S(t, T.tres, T.tres + 0.8));
    // curral frio: balde, carimbo e marca
    const bate = S(t, T.vender + 0.2, T.vender + 0.55);
    car.visible = t >= T.vender - 0.1 && t < q('desde');
    car.position.set(OR[0] - 1.6, 0.2, OR[2] + 1.17 + 0.3 * (1 - bate));
    car.rotation.set(Math.PI / 2, 0, 0);
    marca.visible = t >= T.vender + 0.5;

    // ---------------- estrada
    const chega = S(t, T.aCada - 0.6, T.maximo - 0.1), vai = S(t, T.caminhao + 0.3, T.laticinio + 0.2);
    cam1.position.set(ES[0] - 14 + 13 * chega + 7 * vai, 0, ES[2]);
    const tqv = add3(ES, [-4.6 + 0.5, 0.6, -3.6 + 0.4]);
    const trasCam = [cam1.position.x - 2.7, 0.8, ES[2] - 0.62];
    const liga = S(t, T.maximo + 0.1, T.maximo + 0.7);
    const fimM = mix3(add3(trasCam, [0.4, -0.3, -0.6]), tqv, liga);
    mangueira.visible = t >= T.maximo && t < T.caminhao + 0.3;
    {
      const A = new THREE.Vector3(...trasCam), B = new THREE.Vector3(...fimM);
      mangueira.position.copy(A).add(B).multiplyScalar(0.5);
      mangueira.scale.set(1, A.distanceTo(B), 1);
      mangueira.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
    }

    // ---------------- laboratório
    tuboH.cor(new THREE.Color('#fbfbf7').lerp(new THREE.Color('#c79be6'), S(t, T.ate + 0.25, T.ate + 0.7)));
    porta.rotation.y = -1.3 + 0.0;

    // ---------------- processo
    troc.set(t, t >= T.setenta ? 1 : 0.2);
    crono.set(`0:${String(Math.min(15, Math.floor(15 * S(t, T.quinze, T.quinze + 1.0)))).padStart(2, '0')}`);
    tq.brilho(S(t, T.longa, T.longa + 0.8));
    estr.set(t);

    // ---------------- despensa
    folh.folha(5.2 * S(t, T.porIsso + 0.2, T.fora));
    // caixinha do "abriu?": no balcão; a tampa pula, o bicho espia; depois vai para a geladeira
    const pop = S(t, T.abriu + 0.1, T.abriu + 0.3);
    const vaiGel = S(t, T.vira + 0.6, T.geladeira2 + 0.2);
    const pBal = add3(DS, [0.95, 0.93, -0.75]), pGel = add3(DS, [-1.3, 1.07, -1.55]);
    const pc = mix3(pBal, pGel, vaiGel);
    pc[1] += 0.3 * Math.sin(Math.PI * vaiGel);
    cxA.g.position.set(...pc);
    cxA.g.rotation.y = 0.3;
    cxA.tampa.position.set(cxA.bico.x, cxA.bico.y + 0.08 * pop, cxA.bico.z + 0.04 * pop);
    cxA.tampa.rotation.set(0.9 * pop, 0, 0.66);
    bicho.visible = pop > 0.5 && vaiGel < 0.05;
    cxA.g.updateMatrixWorld(true);
    const pb = cxA.g.localToWorld(V.copy(cxA.bico)).toArray();
    bicho.position.set(pb[0], pb[1] + 0.02 + 0.02 * S(t, T.abriu + 0.3, T.abriu + 0.6), pb[2]);
    bicho.quaternion.copy(tela.q);
    saq.visible = t < T.longa;
    cal.visible = t < T.longa;

    // ---------------- macros
    // M1 fibras trituradas entre dois dentes
    const m1 = cena === 'M1';
    dentes.forEach((d, k) => { d.visible = m1; const ab = 0.55 + 0.35 * Math.abs(Math.sin(u * 6)); d.position.set(MX[0][0], MX[0][1] + (k ? ab : -ab), MX[0][2]); });
    for (let k = 0; k < 40; k++) {
      if (!m1) { fib.setMatrixAt(k, ZERO); continue; }
      const pedaco = 1 + Math.floor(clamp(u / 0.9) * 3);
      const L = 1.6 / pedaco;
      const x = -1.4 + (k % 10) * 0.31 + ruido(k, 1) * 0.05, z = Math.floor(k / 10) * 0.25 - 0.4;
      poe(fib, k, MX[0][0] + x, MX[0][1] + ruido(k, 2) * 0.3, MX[0][2] + z, 1, L, 1, qEuler(Math.PI / 2 + ruido(k, 3) * 0.6, 0, ruido(k, 4) * 0.8));
    }
    fib.instanceMatrix.needsUpdate = true;
    // M2 bactérias desacelerando no frio
    bacFrio.set(t, MX[1], 1.4, cena === 'M2' ? lerp(3, 0.15, clamp(u / 0.9)) : 0, () => (cena === 'M2' ? 1 : 0));
    // M3 glóbulos grandes passam pela fenda e saem em gotinhas
    for (let k = 0; k < 7; k++) {
      if (cena !== 'M3') { gBig.setMatrixAt(k, ZERO); continue; }
      const x = -2.2 + ((u * 1.1 + k * 0.45) % 3.0);
      if (x > 0) { gBig.setMatrixAt(k, ZERO); continue; }
      poe(gBig, k, MX[2][0] + x, MX[2][1] + ruido(k, 1) * 0.6, MX[2][2] + ruido(k, 2) * 0.4, 0.42 * (1 - 0.6 * clamp((x + 0.4) / 0.4)));
    }
    gBig.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < 70; k++) {
      if (cena !== 'M3') { gPeq.setMatrixAt(k, ZERO); continue; }
      const g0 = k % 7, x = -2.2 + ((u * 1.1 + g0 * 0.45) % 3.0);
      if (x <= 0) { gPeq.setMatrixAt(k, ZERO); continue; }
      const a = ruido(k, 3) * Math.PI, sp = Math.min(1, x * 1.2);
      poe(gPeq, k, MX[2][0] + x * 0.9, MX[2][1] + ruido(g0, 1) * 0.6 + Math.sin(a) * 0.5 * sp, MX[2][2] + ruido(g0, 2) * 0.4 + Math.cos(a) * 0.4 * sp, 0.09);
    }
    gPeq.instanceMatrix.needsUpdate = true;
    // M4 bactérias estourando com o calor
    const m4 = cena === 'M4';
    bacCalor.set(t, MX[3], 1.4, 1.5, (k) => (m4 ? 1 - clamp((u - 0.1 - Math.abs(ruido(k, 7)) * 1.0) / 0.15) : 0));
    for (let k = 0; k < 60; k++) {
      const b = k % 40, tb = 0.1 + Math.abs(ruido(b, 7)) * 1.0, f = (u - tb) / 0.3;
      if (!m4 || f < 0 || f > 1) { estouro.setMatrixAt(k, ZERO); continue; }
      const a = k * 2.4, d = 0.15 + 0.3 * f;
      const ctr = [MX[3][0] + Math.cos(ruido(b, 1) * Math.PI) * Math.cos(ruido(b, 2) * Math.PI) * 1.4 * Math.cbrt(Math.abs(ruido(b, 3))), MX[3][1] + Math.sin(ruido(b, 2) * Math.PI) * 1.1 * Math.cbrt(Math.abs(ruido(b, 3))), MX[3][2]];
      poe(estouro, k, ctr[0] + Math.cos(a) * d, ctr[1] + Math.sin(a) * d, ctr[2], 0.03 * (1 - f));
    }
    estouro.instanceMatrix.needsUpdate = true;
    // M5 flash do UHT: tudo some
    const m5 = cena === 'M5';
    const fl = m5 ? Math.exp(-((u - 0.6) ** 2) / 0.05) : 0;
    flash.material.opacity = 0.95 * fl;
    bacUHT.set(t, MX[4], 1.4, 1.2, (k) => (m5 ? (u < 0.6 ? 1 : 0) : 0));
    for (let k = 0; k < 18; k++) {
      const a = S(u, 0.75, 1.2);
      if (!m5 || a <= 0.01) { gotasLimpas.setMatrixAt(k, ZERO); continue; }
      const b = k * 2.39996;
      poe(gotasLimpas, k, MX[4][0] + Math.cos(b) * (0.4 + 0.9 * Math.abs(ruido(k, 1))), MX[4][1] + Math.sin(b) * 0.9 * Math.abs(ruido(k, 2)) + 0.05 * Math.sin(t * 2 + k), MX[4][2] + ruido(k, 3) * 0.4, 0.18 * a * (0.6 + 0.4 * Math.abs(ruido(k, 4))));
    }
    gotasLimpas.instanceMatrix.needsUpdate = true;
    // M7 leite cru: bastões nadando e os dois destacados
    const m7 = cena === 'M7';
    bacCru.set(t, MX[6], 1.5, 1.4, () => (m7 ? 1 : 0));
    salmo.visible = liste.visible = m7;
    salmo.position.set(MX[6][0] - 0.15 + 0.06 * Math.sin(t * 2), MX[6][1] + 0.35, MX[6][2] + 0.6); salmo.rotation.set(0, 0, 1.1 + 0.3 * Math.sin(t * 3));
    liste.position.set(MX[6][0] + 0.25, MX[6][1] - 0.35 + 0.08 * Math.sin(t * 2.4), MX[6][2] + 0.6); liste.rotation.set(0, 0, -0.8 + 0.3 * Math.sin(t * 2.7));

    // ---------------- Cozinheira
    for (const F of [F1, F2]) F.h.visible = false;
    const ce = chefEm(t, cena);
    if (ce) {
      const { F } = ce;
      F.h.visible = true;
      F.r.mascara(ce.masc ?? 0);
      F.c.expressao(ce.seria ? 'meh' : 'feliz');
      F.c.cab.g.rotation.set(ce.aceno ? 0.12 * Math.max(0, Math.sin(t * 5)) : 0, 0, 0);
      if (ce.modo === 'canto') {
        F.c.g.position.set(0, -0.62 + (ce.espera ? 0.01 * Math.abs(Math.sin(t * 6)) : 0), 0);
        F.c.g.rotation.set(0, -0.35, 0);
        F.c.andar(0, 0);
        const xf = 0.8 + 0.6 * (ce.sai ?? 0);
        tela.pin(F.h, xf, 1.0, 0.36, 0.75, 0.12);
      } else {
        const k = clamp((t - ce.t0) / ce.dur);
        const p = mix3(ce.anda[0], ce.anda[1], k);
        F.h.position.set(...p);
        F.h.quaternion.identity();
        F.h.scale.setScalar(1);
        F.c.g.position.set(0, 0, 0);
        const dir = Math.atan2(ce.anda[1][0] - ce.anda[0][0], ce.anda[1][2] - ce.anda[0][2]);
        F.c.g.rotation.set(0, k < 1 ? dir : ce.rot, 0);
        F.c.andar(k < 1 ? t * 9 : 0, k < 1 ? 0.5 : 0);
      }
      F.c.g.updateMatrixWorld(true);
      posar(F, ce.modo === 'cena' && clamp((t - ce.t0) / ce.dur) < 1 ? 'neutro' : ce.pose, t);
    }
  }

  // ---------------------------------------------------------------- rótulos amarelos
  const rotulos = [
    { texto: 'Girolando', de: T.giro - 0.1, ate: T.mistura - 0.05, alvo: vG.cab },
    { texto: 'Gir', de: T.mistura + 0.1, ate: T.holandesa + 0.3, alvo: vGi.cab },
    { texto: 'Holandesa', de: T.holandesa - 0.1, ate: T.holandesa + 0.3, alvo: vH.cab },
    { texto: 'Girolando', de: T.holandesa + 0.6, ate: T.comida - 0.05, alvo: vG.cab },
    { texto: 'Nata', de: T.pra + 0.1, ate: T.saquinho - 0.1, alvo: add3(TR, [-2.7, 1.12, -1.2]) },
    { texto: 'Uniforme', de: T.pra + 0.3, ate: T.saquinho - 0.1, alvo: add3(TR, [-2.3, 1.07, -1.2]) },
    { texto: 'Salmonela', de: T.salmo - 0.1, ate: T.vender - 0.1, alvo: salmo },
    { texto: 'Listéria', de: T.listeria - 0.1, ate: T.vender - 0.1, alvo: liste },
  ];

  return { camera: cam, atualizar, rotulos };
}
