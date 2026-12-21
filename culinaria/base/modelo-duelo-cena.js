// Linha C (duelo), Ep. 48: ERIKA HILTON (bolo de banana) x LUCAS PAVANATO (churrasco na churrasqueira).
// 100% 3D. A Cozinheira é a jurada e a única que fala (a narração). Os bonecos não falam.
// Segue as 23 cenas do roteiro (episodios/48-duelo-bolo-x-churrasco-C/roteiro/roteiro.md), com os tempos refeitos
// pelas palavras reais do áudio (82,5 s). Equilíbrio: os dois cantos são espelhados (mesma distância, altura e
// ângulo espelhado de câmera, mesma luz), os blocos de cada lado têm ~28 s, uma gag (REPLAY) de 3,0 s por lado,
// placa fixa RECEITA DO CANAL nas cenas de preparo, placas de ingrediente na hora em que o ingrediente entra.
// Sem slogan, sem rótulo político e sem selo em cena. Personagens: culinaria/politicos (personagens.js + fichas).
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, ruido } from 'anim';
import { Cozinheira, cronometro, check, colher } from './modelos.js';
import { Politico } from './personagens.js';
import { Jato, instanciado, poe, ZERO, qEuler, canvasTex, escreve } from './efeitos.js';
import { Tela, placaLinhas, linhasEm, S, janela, mix3, orb, roteiroCamera, Fio } from './calmo.js';
import * as AC from './acoes.js';
import {
  cartaz, Forno, bancada, Liquidificador, Forma, banana, boloBanana, Churrasqueira, ChamineAcendedora, acendedor, tabua,
  BifeContra, Pegador, Vinagrete, garrafinha, pratoChurrasco, gato, bola, cercaPequena, planta, Termometro, luva, Torcida,
  pensamento, avental, apito, prancheta, RelogioCozinha,
} from './duelo.js';

const ERIKA = { nome: 'ERIKA HILTON', pele: '#c98058', formato: 'oval', cabelo: { estilo: 'longo-ondulado', cor: '#e0b673', raiz: '#5a3220' }, barba: { estilo: 'nenhuma' }, oculos: 'nenhum', sobrancelha: { cor: '#5e3a2a', grossura: 1.1 }, idade: 'adulto', batom: '#a5524a', brincos: true, calca: '#2f3542', camiseta: { numero: '50' } };
const PAVANATO = { nome: 'LUCAS PAVANATO', pele: '#dcae96', formato: 'oval', cabelo: { estilo: 'topete-lado', cor: '#4e3a30' }, barba: { estilo: 'nenhuma' }, oculos: 'nenhum', sobrancelha: { cor: '#6b4a3a', grossura: 1.0 }, idade: 'jovem', batom: null, brincos: false, calca: '#22263a' };

export const config = {
  ceu: ['#fdf1e2', '#fdf1e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [0, 8, 7], extSombra: 6, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['jurada', 'bolo', 'churrasco', 'empate', 'custo', 'tempo', 'passos'],
};
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([0, 0.8, -0.2]);
  {
    const r = palco.renderer, gl = r.getContext(), px = new Uint8Array(4), render0 = r.render.bind(r);
    r.render = (s, c) => { render0(s, c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const FIM = tempos.duracao || 82.5;
  const T = {
    eh: q('É um'), jurada: q('jurada'), camisaV: q('Camisa vermelha'), bolo1: q('bolo de banana'),
    preaq: q('Pré-aquece'), cento: q('cento'), unta: q('Unta'), forra: q('forra'), duas: q('duas bananas'),
    bate: q('Bate'), banana: q('uma banana'), ovos: q('ovos'), leite: q('leite'), acucar: q('açúcar'), manteiga: q('manteiga'), oleo: q('óleo'), farinha: q('farinha'),
    fermento: q('Fermento'), colher: q('colher'), assa: q('Assa'), gagV: q('O bolo cresce'), palito: q('Palito'), desenf: q('Desenforma'),
    camisaA: q('Camisa amarela'), churrasco1: q('churrasco'),
    arLivre: q('Ao ar'), acende: q('acende'), carvao: q('carvão'), semAlc: q('sem álcool'), espera: q('espera a brasa'),
    sal: q('Sal grosso'), contra: q('contrafilé'), dois: q('dois centímetros'), seiscentos: q('seiscentos'),
    grelha: q('Grelha e'), vira: q('vira com'), termo: q('Termômetro'), sessenta: q('sessenta'), descansa: q('descansa'),
    gagA: q('A grelha chia'), noFim: q('No fim'), tomate: q('tomate'), cebola: q('cebola'),
    julgo: q('Julgo'), custo: q('Custo', 2), tempo: q('Tempo', 2), passos: q('Passos', 2), um: q('Um a um'), eEmpate: q('é empate'), quem: q('Quem'),
  };
  // limites dos blocos (equilíbrio de tempo de tela) e das gags (3,0 s cada)
  const BLOCO_V = [T.camisaV - 0.05, T.camisaA - 0.33], BLOCO_A = [T.camisaA - 0.33, T.julgo + 0.28];
  const GAG_V = [T.gagV - 0.3, T.gagV + 2.9], GAG_A = [T.gagA - 0.04, T.gagA + 3.16]; // 3,2 s cada

  // ---------------------------------------------------------------- estúdio
  scene.add(malha(new THREE.PlaneGeometry(14, 10), mat('#ecd9bd', { rugosidade: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  // parede e céu altos (12 m): o fundo vazio nunca aparece no topo, nem nos planos abertos
  scene.add(malha(new THREE.BoxGeometry(7, 12, 0.1), mat('#f6e6cf'), [-3.5, 6, -1.6]));
  // azulejos atrás do lado vermelho
  const az = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e6c8c0'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }).tex;
  // azulejo do lado da cozinha até o alto (sem parede lisa acima dele em nenhum plano)
  az.wrapS = az.wrapT = THREE.RepeatWrapping; az.repeat.set(5, 16);
  scene.add(malha(new THREE.PlaneGeometry(3.0, 11.1), new THREE.MeshStandardMaterial({ map: az, roughness: 0.6 }), [-1.5, 6.45, -1.54]));
  // céu e plantas atrás do lado amarelo (quintal ao ar livre)
  const ceu = canvasTex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fd0ff'); g.addColorStop(1, '#e6f6ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); }).tex;
  scene.add(malha(new THREE.PlaneGeometry(7, 12), new THREE.MeshBasicMaterial({ map: ceu, toneMapped: false }), [3.5, 6, -1.6]));
  for (const [x, y, k] of [[0.7, 2.6, 1], [1.9, 3.3, 1.3], [3.0, 2.5, 0.9], [1.2, 4.2, 1.1], [2.6, 4.8, 1.2], [0.5, 5.5, 0.9], [2.0, 6.2, 1]]) {
    const n = grupo([0, 1, 2].map((i) => malha(new THREE.SphereGeometry(0.22 * k * (i === 1 ? 1.3 : 1), 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), [(i - 1) * 0.28 * k, i === 1 ? 0.08 * k : 0, 0], undefined, [1, 0.6, 0.2])));
    n.position.set(x, y, -1.55); scene.add(n);
  }
  scene.add(malha(new THREE.CircleGeometry(1.45, 28).rotateX(-Math.PI / 2), mat('#7cc75a', { rugosidade: 1 }), [1.45, 0.005, -0.5]));
  for (const [x, s] of [[0.6, 1.2], [2.6, 1.5], [3.2, 1.0]]) { const p = planta(s, x); p.position.set(x, 0, -1.35); scene.add(p); }
  const cer = cercaPequena(1.2); cer.position.set(2.45, 0, -0.55); cer.rotation.y = Math.PI / 2; scene.add(cer);
  const gt = gato(); gt.position.set(2.75, 0, -0.35); gt.rotation.y = 2.6; scene.add(gt);
  const bl = bola(); bl.position.set(2.8, 0, -0.85); scene.add(bl);

  // ---------------------------------------------------------------- lado vermelho (esquerda)
  const TOP = 0.55; // altura do tampo: cintura dos bonecos
  const BR = [-1.05, 0, 0.1];
  // bancada na altura da cintura (regra do formato, 12/11): a camisa, o número e o mapa ficam inteiros
  scene.add(grupo([bancada('#d7261e', 1.0, TOP)], BR));
  const forno = new Forno(); forno.g.position.set(-1.95, 0, -0.95); forno.g.rotation.y = 0.15; scene.add(forno.g);
  const liq = new Liquidificador(); liq.g.scale.setScalar(0.8); liq.g.position.set(...add3(BR, [0.4, TOP, 0.0])); scene.add(liq.g);
  const forma = new Forma(); scene.add(forma.g);
  const FORMA0 = add3(BR, [-0.28, TOP, 0.02]);
  const bananas = [0, 1, 2].map((i) => { const b = banana(); b.position.set(...add3(BR, [0.1 + i * 0.07, TOP, -0.15])); b.rotation.y = 0.3 * i; scene.add(b); return b; });
  const bolo = boloBanana(); bolo.scale.setScalar(0.85); bolo.position.set(...FORMA0); scene.add(bolo);
  const palito = malha(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 5), mat('#e8c98a'), [0, 0, 0]); scene.add(palito);
  const colh = colher(); colh.scale.setScalar(0.6); scene.add(colh);
  const INGR = [
    malha(new THREE.SphereGeometry(0.03, 8, 6), mat('#f6f0e2'), [0, 0, 0], undefined, [1, 1.25, 1]),
    malha(new THREE.BoxGeometry(0.04, 0.03, 0.03), mat('#ffe27a'), [0, 0, 0]),
  ];
  INGR.forEach((m) => scene.add(m));
  const bits = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 0.5 }), 40); scene.add(bits);
  const jatoV = new Jato(scene, '#fbfbf7');
  const jatoMassa = new Jato(scene, '#f1d79a');

  // ---------------------------------------------------------------- lado amarelo (direita, espelhado)
  const BY = [1.05, 0, 0.1];
  scene.add(grupo([bancada('#ffd21f', 1.0, TOP)], BY));
  const churr = new Churrasqueira(scene); churr.g.position.set(1.95, 0, -0.95); churr.g.rotation.y = -0.15; scene.add(churr.g);
  const GRELHA = (() => { churr.g.updateMatrixWorld(true); return churr.g.localToWorld(new THREE.Vector3(0, 0.95, 0)).toArray(); })();
  const chamine = new ChamineAcendedora(); scene.add(chamine.g);
  const acend = acendedor(); acend.position.set(...add3(BY, [-0.22, TOP, -0.15])); scene.add(acend);
  const tab = tabua(); tab.position.set(...add3(BY, [0.28, TOP, 0.02])); scene.add(tab);
  const bifes = [new BifeContra(), new BifeContra()]; bifes.forEach((b) => scene.add(b.g));
  const peg = new Pegador(); scene.add(peg.g);
  const term = new Termometro(); scene.add(term.g);
  const vin = new Vinagrete(); vin.g.position.set(...add3(BY, [-0.4, TOP, 0.02])); scene.add(vin.g);
  const gVin = garrafinha('#c9d6a0', 'VINAGRE'); gVin.position.set(...add3(BY, [-0.33, TOP, -0.18])); scene.add(gVin);
  const gAz = garrafinha('#d6b44a', 'AZEITE'); gAz.position.set(...add3(BY, [-0.45, TOP, -0.16])); scene.add(gAz);
  const tomate = malha(new THREE.SphereGeometry(0.035, 10, 8), mat('#e8402f'), add3(BY, [-0.2, TOP + 0.035, 0.16])); scene.add(tomate);
  const cebola = malha(new THREE.SphereGeometry(0.035, 10, 8), mat('#e9c7d8'), add3(BY, [-0.12, TOP + 0.035, 0.18])); scene.add(cebola);
  const pratoC = pratoChurrasco(); pratoC.scale.setScalar(0.85); pratoC.position.set(...add3(BY, [0.28, TOP, 0.02])); scene.add(pratoC);
  const salBits = instanciado(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.2 }), 30); scene.add(salBits);

  // plaquinhas de nome sobre a bancada, na quina de fora, longe do peito (iguais nos dois lados)
  const plaquinha = (nome, cor) => {
    const g = grupo([malha(new THREE.BoxGeometry(0.24, 0.012, 0.05), mat('#2b2b2e'), [0, 0.006, 0])]);
    const c = cartaz(0.24, 0.06, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.lineWidth = 10; x.strokeStyle = cor; x.strokeRect(5, 5, w - 10, h - 10); escreve(x, nome, w / 2, h / 2 + 3, h * 0.5, '#1b1b1b', null, 900, w * 0.88); }, 512);
    c.position.set(0, 0.04, 0); c.rotation.x = -0.35;
    g.add(c);
    scene.add(g);
    return g;
  };
  const plaqV = plaquinha('ERIKA HILTON', '#d7261e'); plaqV.position.set(...add3(BR, [-0.1, TOP, 0.32]));
  const plaqA = plaquinha('LUCAS PAVANATO', '#c9a100'); plaqA.position.set(...add3(BY, [0.1, TOP, 0.32]));

  // ---------------------------------------------------------------- centro: mesa da jurada
  const MESA = [0, 0, 0.95];
  // mesa da jurada também na altura da cintura (os três ficam atrás dela no julgamento)
  scene.add(grupo([malha(new THREE.BoxGeometry(1.5, 0.06, 0.55), mat('#c8904f', { rugosidade: 0.7 }), [0, TOP - 0.03, 0]), malha(new THREE.BoxGeometry(1.4, TOP - 0.06, 0.45), mat('#a8743f'), [0, (TOP - 0.06) / 2, 0])], MESA));
  const pratoBM = boloBanana(); pratoBM.scale.setScalar(0.62); pratoBM.position.set(...add3(MESA, [-0.19, TOP, 0.1])); scene.add(pratoBM);
  const pratoCM = pratoChurrasco(); pratoCM.scale.setScalar(0.62); pratoCM.position.set(...add3(MESA, [0.19, TOP, 0.1])); scene.add(pratoCM);
  const etiq = (txt, cor) => { const c = cartaz(0.3, 0.14, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 18); x.fill(); x.lineWidth = 10; x.strokeStyle = cor; x.stroke(); escreve(x, txt, w / 2, h / 2 + 4, h * 0.5, '#1b1b1b', null, 900, w * 0.86); }, 512); scene.add(c); return c; };
  const prV = etiq('≈R$ 10', '#d7261e'); prV.position.set(...add3(MESA, [-0.33, 0.9, 0.3]));
  const prA = etiq('≈R$ 62', '#c9a100'); prA.position.set(...add3(MESA, [0.33, 0.9, 0.3]));
  const crV = cronometro(); crV.g.position.set(...add3(MESA, [-0.33, 1.12, -0.05])); scene.add(crV.g);
  const crA = cronometro(); crA.g.position.set(...add3(MESA, [0.33, 1.12, -0.05])); scene.add(crA.g);
  const ckV = check(0.18); ckV.position.set(...add3(MESA, [-0.19, TOP + 0.36, 0.12])); scene.add(ckV);
  const ckA = check(0.18); ckA.position.set(...add3(MESA, [0.19, TOP + 0.36, 0.12])); scene.add(ckA);

  // ---------------------------------------------------------------- personagens
  const erika = new Politico(ERIKA, 'vermelha'); erika.g.position.set(BR[0], 0, -0.5); scene.add(erika.g);
  const pav = new Politico(PAVANATO, '22'); pav.g.position.set(BY[0], 0, -0.5); scene.add(pav.g);
  const avs = [erika, pav].map((p) => { const a = avental(); p.corpo.add(a); return a; });
  const luvas = [erika, pav].map((p) => p.bracos.map((b) => { const l = luva(); b.mao.add(l); l.scale.setScalar(0.001); return l; }));
  const pensV = pensamento((() => { const b = boloBanana(); b.scale.setScalar(0.72); b.rotation.x = 0.35; b.position.y = -0.04; return b; })()); scene.add(pensV);
  const pensA = pensamento((() => { const g = grupo(); const b = new BifeContra(); b.cor(0.6); b.g.scale.setScalar(1.4); g.add(b.g); g.add(malha(new THREE.BoxGeometry(0.3, 0.02, 0.18), mat('#3a3d44'), [0, -0.012, 0])); g.scale.setScalar(1.25); g.rotation.x = 0.35; return g; })()); scene.add(pensA);
  const juiz = new Cozinheira();
  const hJ = grupo([juiz.g]); scene.add(hJ);
  const prJ = prancheta(); juiz.corpo.add(prJ);
  const apJ = apito(); juiz.corpo.add(apJ);
  const torV = new Torcida(scene), torA = new Torcida(scene);
  const fumaca = instanciado(new THREE.IcosahedronGeometry(1, 1), mat('#f2f2f2', { rugosidade: 1, opacidade: 0.75, depthWrite: false }), 16); scene.add(fumaca);

  // ---------------------------------------------------------------- objetos das ações (refação "com capricho")
  // biblioteca do CEREBRO CRIATIVO (acoes.js): ingredientes, utensílios, pó, ovo que quebra, respingo, chama
  const OBJ = {
    pincel: AC.pincel(), banana: (() => { const b = AC.bananaDescascada(); b.scale.setScalar(1.6); return b; })(), leite: AC.caixaLeite(), acucar: AC.poteAcucar(), mant: AC.manteiga(),
    oleo: AC.garrafaOleo(), farinha: AC.pacoteFarinha(), lata: AC.lataFermento(), colher: AC.colherSopa(), espat: AC.espatula(),
    palito2: AC.palito(), saco: AC.sacoCarvao ? AC.sacoCarvao() : grupo([malha(new THREE.BoxGeometry(0.16, 0.2, 0.1), mat('#4a3d30', { rugosidade: 0.95 }))]),
    faca: AC.faca(), tom: AC.tomate(1.1), ceb: AC.cebola(1.1), colherV: AC.colherSopa(), cubo: AC.manteiga(),
  };
  if (!OBJ.saco.userData.pega) { OBJ.saco.userData.pega = [0, -0.06, -0.05]; OBJ.saco.userData.bico = [0.08, 0.1, 0]; }
  OBJ.cubo.scale.setScalar(0.6);
  for (const o of Object.values(OBJ)) { o.visible = false; scene.add(o); }
  const ovos = [0, 1, 2].map(() => new AC.Ovo(scene));
  const poAcucar = new AC.Po(scene, '#ffffff', { n: 50, nuvem: 8 });
  const poFarinha = new AC.Po(scene, '#fbf8f0', { n: 80, nuvem: 30 });
  const poFermento = new AC.Po(scene, '#ffffff', { n: 40, nuvem: 10 });
  const respMassa = new AC.Respingo(scene, '#f1d79a', 12);
  const fioLeite = new Fio(scene, '#fbfbf7'), fioOleo = new Fio(scene, '#f3c94a'), fioMassa = new Fio(scene, '#e9c98a', { opacidade: 1 });
  const fioVin = new Fio(scene, '#b8546a'), fioAz = new Fio(scene, '#e0c24a');
  const giro = new AC.GiroMassa(liq);
  const vaporForno = new AC.Po(scene, '#ffffff', { n: 1, nuvem: 18 });
  const copoMao = new AC.CopoLiq(); copoMao.g.scale.setScalar(0.8); copoMao.g.visible = false; scene.add(copoMao.g);
  const unto = malha(new THREE.CircleGeometry(0.15, 22).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffe27a', roughness: 0.15, transparent: true, opacity: 0, depthWrite: false }));
  unto.renderOrder = 5; scene.add(unto);
  const pratoBolo = grupo([malha(new THREE.CylinderGeometry(0.23, 0.21, 0.02, 20), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.01, 0])]); scene.add(pratoBolo);
  const quedaCarvao = AC.cubinhos(scene, ['#2a2a2a', '#3a3a3a'], 18);
  const sal = AC.salGrosso(scene, 46);
  const picTom = AC.cubinhos(scene, ['#e23b2e', '#c8281e'], 18), picCeb = AC.cubinhos(scene, ['#f2e6d6', '#e9d2c0'], 16);
  const chamaAc = new AC.Chama(scene);
  const faisca = new AC.Respingo(scene, '#ffb02e', 14);
  const bandejaB = grupo([malha(new THREE.BoxGeometry(0.28, 0.012, 0.18), mat('#f4f4f4', { rugosidade: 0.5 }), [0, 0.006, 0])]); scene.add(bandejaB);
  const pegaW = (o) => { o.updateMatrixWorld(true); return new THREE.Vector3(...(o.userData.pega ?? [0, 0, 0])).applyMatrix4(o.matrixWorld).toArray(); };
  const bicoW = (o) => AC.bicoMundo(o);
  const noMundo = (o, p) => { o.updateMatrixWorld(true); return o.localToWorld(new THREE.Vector3(...p)).toArray(); };
  // posições dos bonecos: na bancada (perto do tampo) e junto ao forno/churrasqueira (de lado, alcançam botão, porta e grelha)
  const ST_V = [BR[0], 0, -0.33], ST_A = [BY[0], 0, -0.33];
  const FO_V = [-1.42, 0, -0.5], FO_A = [1.42, 0, -0.5];

  // ---------------------------------------------------------------- câmera (planos espelhados)
  const tela = new Tela(W, H);
  const P = (t, suj, d, az, el, voo, ty = 0.5, alem) => ({ t, voo, alem, de: orb(W, H, suj, d, az, el, 40, ty), ate: orb(W, H, suj, d * 0.95, az + Math.sign(az || 1) * 2, el + 0.5, 40, ty) });
  const espelho = (p) => [-p[0], p[1], p[2]];
  const forF = (() => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(new THREE.Vector3(0, 0.45, 0.3)).toArray(); })();
  const grlF = add3(GRELHA, [0, -0.05, 0.1]);
  const midV = [-1.45, 0.95, -0.5], midA = espelho(midV);
  const KNOB_V = (() => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(new THREE.Vector3(0.18, 0.78, 0.31)).toArray(); })();
  const PORTA_V = (() => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(new THREE.Vector3(0.05, 0.55, 0.31)).toArray(); })();
  liq.g.updateMatrixWorld(true);
  const BOCA_V = liq.g.localToWorld(new THREE.Vector3(...liq.boca)).toArray();
  const POUR_V = [(BOCA_V[0] + FORMA0[0]) / 2, 0.72, (BOCA_V[2] + FORMA0[2]) / 2];
  const TAB_A = add3(BY, [0.28, TOP + 0.025, 0.02]);
  const planos = [
    P(0, [0, 0.82, 0], 8.6, 0, 8, 0, 0.52),
    P(T.eh - 0.06, [0, 0.82, 0.2], 7.8, 0, 8, 0.7, 0.52),
    // vermelho (cortes secos nos closes das ações; ver roteiro/storyboard-acoes.md)
    P(BLOCO_V[0], [BR[0] - 0.05, 1.12, -0.4], 3.4, 12, 6, 0, 0.5),
    P(13.1, KNOB_V, 1.0, -28, 10, 0, 0.5),
    P(14.2, PORTA_V, 1.6, -18, 10, 0, 0.5),
    P(15.98, add3(FORMA0, [0, 0.04, 0]), 1.05, 12, 55, 0, 0.5),
    P(18.76, add3(BOCA_V, [0, -0.08, 0]), 0.95, 12, 18, 0, 0.5),
    P(20.2, add3(BOCA_V, [0, -0.06, 0]), 0.85, 26, 26, 0, 0.5),
    P(21.65, add3(BOCA_V, [0, -0.08, 0]), 0.95, 4, 18, 0, 0.5),
    P(23.25, add3(BOCA_V, [0, -0.06, 0]), 0.85, 22, 28, 0, 0.5),
    P(24.55, add3(BOCA_V, [0, -0.08, 0]), 0.95, 8, 20, 0, 0.5),
    P(25.75, add3(BOCA_V, [0.08, -0.15, 0.05]), 1.2, 16, 26, 0, 0.5),
    P(27.4, add3(FORMA0, [0.08, 0.14, 0.02]), 1.3, -8, 16, 0, 0.5),
    P(T.assa - 0.06, midV, 3.7, -12, 10, 0, 0.48),
    P(GAG_V[0], midV, 3.7, -12, 10, 0, 0.48),
    P(33.1, PORTA_V, 1.6, -18, 10, 0, 0.5),
    P(33.8, add3(FORMA0, [0, 0.1, 0]), 1.3, 12, 36, 0, 0.5),
    P(34.74, add3(FORMA0, [0, 0.12, 0]), 1.5, 12, 28, 0, 0.5),
    P(35.4, [BR[0] + 0.02, 1.0, -0.2], 2.9, 12, 20, 0, 0.55),
    // amarelo (espelho)
    P(BLOCO_A[0], [BY[0] + 0.05, 1.12, -0.4], 3.4, -12, 6, 0, 0.5),
    P(42.34, add3(GRELHA, [0.04, 0.24, 0.06]), 1.65, 26, 18, 0, 0.5),
    P(43.5, add3(GRELHA, [0, 0.14, 0.1]), 1.35, 18, 22, 0, 0.5),
    P(44.3, [1.3, 1.0, -0.45], 3.3, -12, 8, 0, 0.5),
    P(45.6, add3(grlF, [0, 0.08, 0]), 1.55, 20, 32, 0, 0.5),
    P(46.34, add3(TAB_A, [-0.05, 0.03, 0]), 1.05, -12, 55, 0, 0.5),
    P(48.8, add3(TAB_A, [0, 0.03, 0]), 0.85, -26, 45, 0, 0.5),
    P(50.86, grlF, 1.1, 20, 32, 0, 0.5),
    P(T.termo - 0.06, add3(grlF, [0, 0.06, 0]), 1.3, 20, 22, 0, 0.5),
    P(55.1, [1.36, 0.92, -0.3], 2.85, -15, 16, 0, 0.5),
    P(GAG_A[0], midA, 3.7, 12, 10, 0, 0.48),
    P(60.0, add3(TAB_A, [-0.06, 0.04, 0.02]), 0.95, -16, 58, 0, 0.5),
    P(61.2, add3(TAB_A, [-0.06, 0.04, 0.02]), 0.9, -30, 54, 0, 0.5),
    P(62.2, add3(BY, [-0.32, TOP + 0.12, 0.02]), 0.95, 28, 24, 0, 0.5),
    P(63.0, [BY[0] - 0.02, 1.0, -0.2], 2.9, -12, 20, 0, 0.55),
    // centro
    P(BLOCO_A[1], [0, 0.95, 0.5], 4.6, 0, 8, 0, 0.62),
    P(T.custo - 0.1, [0, 0.95, 0.45], 4.4, 0, 10, 0.7, 0.62),
    P(T.tempo - 0.1, [0, 0.95, 0.45], 4.3, 0, 10, 0.7, 0.62),
    P(T.passos - 0.05, [0, 0.95, 0.5], 4.6, 0, 8, 0.7, 0.64),
    P(T.um - 0.1, [0, 0.95, 0.4], 4.4, 0, 8, 0.7, 0.62),
    P(T.quem - 0.1, [0, 0.82, 0.4], 3.9, 0, 6, 0.7, 0.5),
  ];
  const cam = roteiroCamera(planos);

  // ---------------------------------------------------------------- placas
  const PL = (linhas, o = {}) => { const p = placaLinhas(linhas, { larg: 0.62, ...o }); p.userData.n = linhas.length; scene.add(p); return p; };
  const VERM = { borda: '#d7261e', corFaixa: '#ffd9d4' }, AMAR = { borda: '#c9a100', corFaixa: '#fff2b0' };
  const SEG = { borda: '#1f8a3a', corFaixa: '#d4f5dc' };
  // letreiro da cena 2: ERIKA HILTON (vermelho) x LUCAS PAVANATO (amarelo), mesmo tamanho
  const letreiro = cartaz(0.62, 0.3, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 30); x.fill(); x.lineWidth = 12; x.strokeStyle = '#1b1b1b'; x.stroke();
    escreve(x, 'ERIKA HILTON', w / 2, h * 0.27, h * 0.2, '#d7261e', '#1b1b1b', 900, w * 0.86);
    escreve(x, 'x', w / 2, h * 0.5, h * 0.16, '#1b1b1b', null, 900);
    escreve(x, 'LUCAS PAVANATO', w / 2, h * 0.74, h * 0.2, '#ffd21f', '#1b1b1b', 900, w * 0.86);
  }, 1024, { depthTest: false });
  letreiro.renderOrder = 12; letreiro.userData.larg = 0.62; scene.add(letreiro);
  const nomeV = PL(['ERIKA HILTON'], { ...VERM, faixa: false, lh: 0.09, fonte: 0.6, larg: 0.4 });
  const nomeA = PL(['LUCAS PAVANATO'], { ...AMAR, faixa: false, lh: 0.09, fonte: 0.6, larg: 0.4 });
  const replay = PL(['▶ REPLAY'], { faixa: false, lh: 0.1, fonte: 0.66, larg: 0.36, borda: '#1b1b1b' });
  const C = 0.5;
  const T_TOM = T.noFim + 0.55, T_CEB = T.noFim + 0.85, T_VIN = T.noFim + 1.15, T_AZ = T.noFim + 1.45;
  const L = []; // [obj, de, ate, linhas(tempos) ou null, xf, yf, lf]
  const add = (linhas, de, ate, xf, yf, lf, o = {}, tl = null) => { const p = PL(linhas, o); L.push([p, de, ate, tl, xf, yf, lf]); return p; };
  // VERSÃO LIMPA (pedido do usuário, 12/11): no máximo um card por vez, nenhum por mais de ~3 s (fora o placar
  // final), nada cobrindo rosto ou comida. Ficam: letreiro dos nomes (cena 2), RECEITA DO CANAL discreta uma vez por
  // lado, a única placa de segurança fora da fala (cena 17) e o placar final.
  // Na tela só: plaquinhas de nome (3D, na bancada), UMA placa de segurança fora da fala (cena 17) e o placar,
  // um card por vez (cenas 18 a 22). Sem letreiro, sem RECEITA DO CANAL, sem card de fonte (roteiro v5, 12/11).
  add(['ESFRIE A BRASA.', 'LATA DE METAL.', 'SEM ÁGUA.'], GAG_A[1] + 0.3, GAG_A[1] + 3.3, C, 0.12, 0.56, { ...SEG, faixa: false, lh: 0.085, fonte: 0.6 });
  add(['PLACAR', 'CUSTO · TEMPO · PASSOS'], BLOCO_A[1] + 0.05, T.custo - 0.15, C, 0.14, 0.78, { faixa: false, lh: 0.09, fonte: 0.62 });
  add(['CUSTO', 'BOLO ≈R$ 10 (8 FATIAS)', 'x CHURRASCO ≈R$ 62 (2 PORÇÕES)', 'PONTO: BOLO'], T.custo - 0.1, T.tempo - 0.15, C, 0.16, 0.86, { faixa: true, lh: 0.085, fonte: 0.56 }, [-1, -1, -1, T.custo + 0.9]);
  add(['TEMPO', 'CHURRASCO ≈35 MIN', 'x BOLO ≈45 MIN', 'PONTO: CHURRASCO'], T.tempo - 0.1, T.passos - 0.15, C, 0.16, 0.86, { faixa: true, lh: 0.085, fonte: 0.56 }, [-1, -1, -1, T.tempo + 1.0]);
  add(['BOLO 1 x 1 CHURRASCO', 'EMPATE NOS PASSOS', 'EMPATE!'], T.um - 0.1, T.quem - 0.15, C, 0.15, 0.82, { faixa: true, lh: 0.09, fonte: 0.58 }, [-1, -1, T.eEmpate]);
  for (const it of L) if (!it[3]) it[3] = new Array(it[0].userData.n).fill(-1);
  // tempos do vermelho: banana entra com 2 linhas juntas
  const linhasEm2 = (t, tl) => tl.map((t0, i) => (t0 < 0 ? (i > 0 && tl[i - 1] >= 0 && t0 === -1 && tl.some((x) => x >= 0) ? S(t, tl[i - 1], tl[i - 1] + 0.3) : 1) : S(t, t0, t0 + 0.3)));

  const ITB = ['1 PRÉ-AQUECER', '2 UNTAR E FORRAR', '3 BATER', '4 FERMENTO', '5 ASSAR', '6 PALITO', '7 DESENFORMAR'];
  const ITC = ['1 ACENDER', '2 ESPERAR A BRASA', '3 SALGAR', '4 GRELHAR E VIRAR', '5 TERMÔMETRO', '6 DESCANSAR', '7 VINAGRETE'];
  const desenhaListas = (x, w, h, k) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 30); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke();
    const col = (cx, titulo, cor, itens) => {
      escreve(x, titulo, cx, h * 0.12, h * 0.075, cor, '#1b1b1b', 900, w * 0.44);
      itens.forEach((it, i) => {
        const y = h * (0.22 + i * 0.085);
        escreve(x, it, cx, y, h * 0.05, '#1b1b1b', null, 800, w * 0.44);
        const r = Math.max(0, Math.min(1, k * 7 - i)); // riscados juntos, os dois lados no mesmo passo
        if (r > 0) { x.strokeStyle = '#2fbf4f'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - w * 0.2, y); x.lineTo(cx - w * 0.2 + w * 0.4 * r, y); x.stroke(); }
      });
    };
    col(w * 0.26, 'BOLO', '#d7261e', ITB);
    col(w * 0.74, 'CHURRASCO', '#ffd21f', ITC);
    x.fillStyle = '#d0d0d0'; x.fillRect(w / 2 - 3, h * 0.08, 6, h * 0.72);
    escreve(x, 'PASSOS: 7 x 7', w / 2, h * 0.9, h * 0.07, '#1b1b1b', null, 900, w * 0.8);
  };
  const listas = cartaz(0.62, 0.5, (x, w, h) => desenhaListas(x, w, h, 0), 1024, { depthTest: false });
  let riscoAtual = -1;
  listas.renderOrder = 12; listas.userData.larg = 0.62; scene.add(listas);

  const moldura = cartaz(0.62, 1.1, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.beginPath(); x.roundRect(24, 24, w - 48, h - 48, 40); x.stroke();
    x.strokeStyle = '#1b1b1b'; x.lineWidth = 4; x.beginPath(); x.roundRect(14, 14, w - 28, h - 28, 46); x.stroke();
    x.fillStyle = '#e8402f'; x.beginPath(); x.arc(w * 0.12, h * 0.06, w * 0.03, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.9)'; for (const [a, b] of [[0.86, 0.06], [0.9, 0.06]]) { x.beginPath(); x.moveTo(w * a, h * (b - 0.012)); x.lineTo(w * (a + 0.03), h * b); x.lineTo(w * a, h * (b + 0.012)); x.fill(); }
  }, 1024, { depthTest: false, transparente: true });
  moldura.renderOrder = 13; moldura.userData.larg = 0.62; scene.add(moldura);
  // relógios de cozinha (sem números): acima do forno e na chaminé da churrasqueira, espelhados
  const relV = new RelogioCozinha(); relV.g.position.set(-1.95, 1.3, -1.52); relV.g.rotation.y = 0.15; scene.add(relV.g);
  const relA = new RelogioCozinha(); relA.g.position.set(1.95, 1.3, -1.0); relA.g.rotation.y = -0.15; scene.add(relA.g);

  // texto do topo pedido pelo usuário (12/11): preto, maiúsculo, negrito, nos planos que deixam faixa vazia em cima
  // faixa do slogan no estilo pedido pelo usuário (12/11): papel vermelho rasgado, texto branco grosso com contorno
  // preto, ESQUERDA e BOLSONARISTA em amarelo (mesmo peso aos dois lados)
  const topoTxt = cartaz(0.62, 0.62 * 210 / 1080, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    let sd = 7;
    const rnd = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const borda = (m, amp) => {
      const pts = [];
      const N = 46;
      for (let i = 0; i <= N; i++) pts.push([m + (w - 2 * m) * (i / N), m + rnd() * amp]);
      for (let k = 0; k <= 4; k++) pts.push([w - m - rnd() * amp * 0.8, m + (h - 2 * m) * (k / 4)]);
      for (let i = N; i >= 0; i--) pts.push([m + (w - 2 * m) * (i / N), h - m - rnd() * amp]);
      for (let k = 4; k >= 0; k--) pts.push([m + rnd() * amp * 0.8, m + (h - 2 * m) * (k / 4)]);
      x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath();
    };
    // papel branco por baixo (aparece nas bordas rasgadas) com sombra leve
    x.save(); x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 14; x.shadowOffsetY = 4;
    borda(14, 16); x.fillStyle = '#f4f1ec'; x.fill(); x.restore();
    // vermelho por cima, com outro rasgo
    sd = 31; borda(22, 18); x.fillStyle = '#d6141c'; x.fill();
    sd = 77; borda(30, 10); x.fillStyle = 'rgba(160,0,10,0.25)'; x.fill();
    // texto em duas linhas, segmentos com cor própria
    const linha = (segs, cy, tam) => {
      x.font = `900 ${tam}px Montserrat`; x.textBaseline = 'middle'; x.textAlign = 'left';
      const total = segs.reduce((a, [t]) => a + x.measureText(t).width, 0);
      let cx = (w - total) / 2;
      for (const [t, cor] of segs) {
        x.lineJoin = 'round'; x.lineWidth = tam * 0.16; x.strokeStyle = '#000000'; x.strokeText(t, cx, cy);
        x.fillStyle = cor; x.fillText(t, cx, cy);
        cx += x.measureText(t).width;
      }
    };
    linha([['COMIDA DA ', '#ffffff'], ['ESQUERDA', '#ffe600']], h * 0.355, h * 0.29);
    linha([['x ', '#ffffff'], ['BOLSONARISTA', '#ffe600']], h * 0.685, h * 0.29);
  }, 1080, { depthTest: false, transparente: true });
  topoTxt.renderOrder = 12; topoTxt.userData.larg = 0.62; scene.add(topoTxt);

  // ---------------------------------------------------------------- utilidades
  const V = new THREE.Vector3();
  const loc = (o, p) => { o.updateMatrixWorld(true); return o.localToWorld(V.set(...p)).toArray(); };
  function gosto(p) { p.expressao('feliz'); p.cab.olhoE.visible = false; p.cab.piscaE.visible = true; p.cab.piscaD.visible = true; }
  const LADO = { V: { p: erika, B: BR, s: 1 }, A: { p: pav, B: BY, s: -1 } };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    // padrões
    // no julgamento os dois ficam atrás da mesa, ao lado da jurada, com a camisa inteira à vista
    const noJulg = t >= BLOCO_A[1];
    erika.g.position.set(noJulg ? -0.55 : BR[0], 0, noJulg ? 0.12 : -0.5);
    pav.g.position.set(noJulg ? 0.55 : BY[0], 0, noJulg ? 0.12 : -0.5);
    for (const p of [erika, pav]) { p.expressao('feliz'); p.g.rotation.y = 0; p.andar(0, 0); }
    let mV = { a: null, b: null }, mA = { a: null, b: null };
    // aventais e luvas (iguais nos dois lados, mesmos momentos)
    const avK = [S(t, T.camisaV + 0.3, T.camisaV + 0.9), S(t, T.camisaA + 0.3, T.camisaA + 0.9)];
    avs.forEach((a, i) => { a.visible = avK[i] > 0.01; a.scale.setScalar(Math.max(0.001, avK[i])); });
    const luvaV = (t >= T.assa - 0.06 && t < BLOCO_V[1]) || (t >= T.preaq && t < T.unta) ? 1 : 0;
    const luvaA = t >= T.camisaA + 0.9 && t < BLOCO_A[1] ? 1 : 0;
    luvas[0].forEach((l) => l.scale.setScalar(Math.max(0.001, luvaV)));
    luvas[1].forEach((l) => l.scale.setScalar(Math.max(0.001, luvaA)));

    // ---- cena 1 e 2: acenam; jurada entra
    if (t < T.eh + 0.6) {
      const ac = 0.07 * Math.sin(t * 8);
      mV.a = { local: [-0.5, 1.4 + ac, 0.08] };
      mA.b = { local: [0.5, 1.4 - ac, 0.08] };
    }
    // jurada
    const JPOS = [0, 0, 0.25];
    const entra = S(t, T.eh - 0.05, T.eh + 1.6);
    hJ.visible = t >= T.eh - 0.05; hJ.quaternion.identity(); hJ.scale.setScalar(1);
    juiz.g.position.set(0, 0, 0); juiz.g.rotation.set(0, 0, 0);
    hJ.position.set(...mix3([0, 0, -1.2], JPOS, entra));
    juiz.andar(entra > 0 && entra < 1 ? t * 9 : 0, entra > 0 && entra < 1 ? 0.5 : 0);
    juiz.expressao('feliz');
    let jA = { local: [0.12, 0.95, 0.3] }, jB = { local: [-0.12, 0.95, 0.3] };
    prJ.visible = true; apJ.visible = true;
    prJ.position.set(0, 0.98, 0.33); prJ.rotation.set(-0.3, 0, 0);
    apJ.position.set(-0.32, 0.8, 0.1); apJ.rotation.set(0, 0, 0);
    // jurada no canto (presa à tela) na cena 4 e 12 (palma) e nas gags (apito)
    const cantoV = (t >= T.preaq + 0.7 && t < T.unta - 0.1) || (t >= GAG_V[0] && t < GAG_V[1]);
    const cantoA = (t >= T.arLivre + 0.7 && t < T.sal - 0.1) || (t >= GAG_A[0] && t < GAG_A[1]);
    if (cantoV || cantoA) {
      const gag = (t >= GAG_V[0] && t < GAG_V[1]) || (t >= GAG_A[0] && t < GAG_A[1]);
      juiz.g.position.set(0, -0.62, 0); juiz.g.rotation.set(0, cantoV ? 0.35 : -0.35, 0); juiz.andar(0, 0);
      // no canto do lado do forno/churrasqueira, longe do boneco (não cobre a camisa)
      tela.pin(hJ, cantoV ? 0.2 : 0.8, 1.0, 0.34, 0.75, 0.12);
      prJ.visible = false;
      if (gag) { const up = 0.04 * Math.abs(Math.sin(t * 6)); jA = { local: [0.18, 1.32 + up, 0.25] }; jB = null; apJ.position.set(0.18, 1.4 + up, 0.27); apJ.rotation.set(0, 0, 1.2); }
      else { jA = { local: [cantoV ? -0.35 : 0.35, 1.25, 0.3] }; jB = null; apJ.visible = false; }
    } else if (t >= BLOCO_V[0] && t < BLOCO_A[1]) {
      hJ.visible = false; // fora dos cantos durante o preparo
    }
    // julgamento: apito no "empate"
    if (t >= T.um - 0.1) {
      const sopra = janela(t, T.eEmpate - 0.2, T.eEmpate + 0.7, 0.15);
      if (sopra > 0.01) { jA = { local: [0.06, 1.33, 0.25] }; apJ.position.set(0.04, 1.3, 0.3); apJ.rotation.set(0, Math.PI / 2, 0); }
    }
    juiz.maos({ a: jA, b: jB });

    // ---- ações das receitas (refação "com capricho"; roteiro/storyboard-acoes.md)
    for (const p of [erika, pav]) p.cab.g.rotation.set(0, 0, 0);
    let qV = null, qA = null; // mão "qualquer" (a mais perto) de cada boneco
    const ar = (t0, t1, A, B, alt = 0.08) => AC.arco(t, t0, t1, A, B, alt);
    const em = (a, b) => t >= a && t < b;
    for (const o of [...INGR, colh, palito, tomate, cebola]) o.visible = false;
    for (const o of Object.values(OBJ)) o.visible = false;
    bits.visible = false; salBits.visible = false; jatoV.set([0, 0, 0], [0, 0, 0], 0.01, 0, t); jatoMassa.set([0, 0, 0], [0, 0, 0], 0.01, 0, t);
    // posições dos bonecos
    if (!noJulg) {
      let pV = ST_V, rV = 0, pA = ST_A, rA = 0;
      if (em(13.1, 15.98) || em(29.0, GAG_V[0]) || em(33.1, 33.8)) { pV = FO_V; rV = -Math.PI / 2; }
      if (em(T.assa - 0.06, 29.0)) { const k = S(t, T.assa, 29.0); pV = mix3(ST_V, FO_V, k); rV = -Math.PI / 2 * k; erika.andar(t * 9, k > 0 && k < 1 ? 0.5 : 0); }
      if (em(42.34, 44.3) || em(45.6, 46.34) || em(50.86, 55.1)) { pA = FO_A; rA = Math.PI / 2; }
      erika.g.position.set(...pV); erika.g.rotation.y = rV;
      pav.g.position.set(...pA); pav.g.rotation.y = rA;
      erika.g.updateMatrixWorld(true); pav.g.updateMatrixWorld(true);
    }

    // ================= BOLO (vermelho)
    // cena 4: gira o botão, a luz acende, o ponteiro sobe, ar quente, a porta fecha
    forno.gira(S(t, 13.35, 13.85));
    forno.luz(S(t, 13.6, 14.0));
    forno.set(lerp(25, 180, S(t, 14.3, 15.6)));
    const portaK = t < 14.2 ? 0 : t < 15.0 ? 0.35 * (1 - S(t, 14.45, 14.95)) : t < 28.7 ? 0 : t < 29.8 ? S(t, 28.75, 29.0) * (1 - S(t, 29.5, 29.78)) : t < 33.1 ? 0 : t < 33.8 ? S(t, 33.15, 33.35) : 0;
    forno.abre(portaK);
    forno.g.updateMatrixWorld(true);
    if (em(13.1, 14.2)) qV = forno.g.localToWorld(new THREE.Vector3(0.25, 0.83, 0.36)).toArray();
    if (em(14.2, 15.1)) qV = forno.porta.localToWorld(new THREE.Vector3(0.12, 0.44, 0.06)).toArray();
    const portaTopo = forno.g.localToWorld(new THREE.Vector3(0, 0.66, 0.34)).toArray();
    vaporForno.set(t, 14.35, 15.7, portaTopo, portaTopo, 1.4);
    if (em(13.1, 15.98)) AC.olhar(erika, KNOB_V, 0.8);
    // cena 5: pincel com manteiga em círculos (o fundo brilha) e fatias de banana uma a uma
    if (em(15.98, 17.2)) {
      OBJ.pincel.visible = true;
      const ang = (t - 16.05) * 10, r = 0.085 * S(t, 16.0, 16.3);
      OBJ.pincel.position.set(FORMA0[0] + Math.cos(ang) * r, FORMA0[1] + 0.012 + 0.006 * Math.abs(Math.sin(ang * 2)), FORMA0[2] + Math.sin(ang) * r);
      OBJ.pincel.rotation.set(0.35 * Math.sin(ang), 0, -0.35);
      qV = pegaW(OBJ.pincel);
    }
    unto.visible = t >= 16.0 && t < T.assa;
    unto.position.set(FORMA0[0], FORMA0[1] + 0.007, FORMA0[2]);
    unto.material.opacity = 0.55 * S(t, 16.1, 17.0);
    const kFat = S(t, 17.3, 18.65);
    if (em(17.2, 18.76)) {
      const i = Math.min(8, Math.floor(kFat * 9)), a = (i / 8) * Math.PI * 2, r = i === 8 ? 0 : 0.1;
      qV = [FORMA0[0] + Math.cos(a) * r, FORMA0[1] + 0.06 + 0.03 * Math.abs(Math.sin((t - 17.3) * 18)), FORMA0[2] + Math.sin(a) * r];
      AC.olhar(erika, FORMA0, 0.8);
    }
    // cena 6: cada ingrediente entra no copo, um a um
    const B = BOCA_V, fundo = add3(B, [0, -0.2, 0]), acima = add3(B, [0, 0.14, 0]), lado = add3(B, [0.2, 0.2, 0.06]);
    if (t >= 18.76 && t < 27.4) AC.olhar(erika, B, 0.9);
    // banana: chega, solta, cai, respinga
    if (em(18.76, 19.9)) {
      OBJ.banana.visible = true;
      const solta = 19.5, p0 = ar(18.8, 19.4, lado, acima, 0.06);
      const p = t < solta ? p0 : [acima[0], acima[1] - 0.5 * 5.5 * (t - solta) ** 2, acima[2]];
      OBJ.banana.position.set(p[0], Math.max(p[1], fundo[1] + 0.02), p[2]); OBJ.banana.rotation.set(0, 0.4, t < solta ? 0.2 : 0.2 + (t - solta) * 3);
      qV = t < solta ? pegaW(OBJ.banana) : acima;
    }
    // ovos: a casca bate na borda, abre em duas e a gema com a clara cai
    const TQ = [20.45, 20.9, 21.35];
    ovos.forEach((o, i) => {
      const tq = TQ[i], vis = t >= tq - 0.4 && t < tq + 0.9 ? 1 : 0;
      o.set(t, tq, (tt) => ar(tq - 0.4, tq - 0.05, lado, add3(B, [0.02, 0.05, 0]), 0.04), add3(B, [0.02, 0.05, 0]), fundo, vis);
      if (vis && t < tq + 0.3) qV = t < tq ? ar(tq - 0.4, tq - 0.05, lado, add3(B, [0.02, 0.05, 0]), 0.04) : add3(B, [0.03, 0.08, 0]);
    });
    // leite: a caixinha inclina e sai o filete branco
    const inclina = (o, t0, t1, tilt = 1.9, alvo = add3(B, [0.09, 0.08, 0])) => {
      o.visible = true;
      const p = ar(t0, t0 + 0.25, lado, alvo, 0.05);
      const k = S(t, t0 + 0.2, t0 + 0.4) * (1 - S(t, t1 - 0.2, t1));
      o.position.set(...p); o.rotation.set(0, 0, tilt * k);
      return pegaW(o);
    };
    if (em(21.65, 22.4)) qV = inclina(OBJ.leite, 21.65, 22.4);
    fioLeite.set(t, 21.88, 22.22, () => bicoW(OBJ.leite), fundo, 0.007);
    if (em(22.4, 23.25)) qV = inclina(OBJ.acucar, 22.4, 23.25, 2.0, add3(B, [0.07, 0.06, 0]));
    poAcucar.set(t, 22.62, 23.0, () => bicoW(OBJ.acucar), fundo, 0.8);
    // manteiga: o tablete chega e cai
    if (em(23.25, 23.9)) {
      OBJ.cubo.visible = true;
      const solta = 23.55, p0 = ar(23.25, 23.5, lado, acima, 0.05);
      const p = t < solta ? p0 : [acima[0], Math.max(fundo[1] + 0.03, acima[1] - 0.5 * 5.5 * (t - solta) ** 2), acima[2]];
      OBJ.cubo.position.set(...p); OBJ.cubo.rotation.set(0, 0.5, (t - 23.25) * 2);
      qV = t < solta ? pegaW(OBJ.cubo) : acima;
    }
    if (em(23.9, 24.55)) qV = inclina(OBJ.oleo, 23.9, 24.55, 1.9, add3(B, [0.07, 0.05, 0]));
    fioOleo.set(t, 24.1, 24.4, () => bicoW(OBJ.oleo), fundo, 0.005);
    if (em(24.55, 25.05)) qV = inclina(OBJ.farinha, 24.55, 25.05, 2.1, add3(B, [0.07, 0.07, 0]));
    poFarinha.set(t, 24.66, 24.98, () => bicoW(OBJ.farinha), add3(B, [0, -0.12, 0]), 1.2);
    respMassa.set(t, [{ t: 19.75, pos: add3(B, [0, -0.12, 0]), tam: 1 }, { t: 20.75, pos: add3(B, [0, -0.11, 0]), tam: 0.7 }, { t: 21.2, pos: add3(B, [0, -0.1, 0]), tam: 0.7 }, { t: 21.65, pos: add3(B, [0, -0.1, 0]), tam: 0.7 }, { t: 23.72, pos: add3(B, [0, -0.08, 0]), tam: 0.8 }]);
    // nível da massa no copo
    const lv = (a, b, d) => d * S(t, a, b);
    let nivel = lv(19.65, 19.8, 0.1) + lv(20.6, 20.75, 0.05) + lv(21.05, 21.2, 0.05) + lv(21.5, 21.65, 0.05) + lv(21.9, 22.25, 0.15) + lv(22.7, 23.05, 0.07) + lv(23.65, 23.75, 0.04) + lv(24.1, 24.4, 0.07) + lv(24.7, 25.0, 0.14);
    // tampa fecha, liga (vibra, a massa gira) e desliga
    const tampaK = t < 18.6 ? 1 : t < 25.05 ? 0 : t < 25.75 ? S(t, 25.05, 25.2) : t < 27.4 ? 1 - S(t, 25.75, 25.9) : 1;
    liq.tampa(tampaK);
    giro.set(t, janela(t, 25.22, 25.7, 0.08));
    if (em(25.05, 25.75)) qV = liq.g.localToWorld(new THREE.Vector3(0, 0.48, 0)).toArray();
    // cena 7: fermento (lata + colher de sopa), mexe, segura o copo e derrama na forma; espátula raspa
    OBJ.lata.visible = t >= 25.75 && t < 27.4;
    const LATA = add3(B, [0.16, TOP - B[1], 0.1]);
    OBJ.lata.position.set(...LATA);
    if (em(25.75, 27.4)) {
      OBJ.colher.visible = true;
      let p, rx = 0;
      if (t < 26.15) p = ar(25.8, 26.1, add3(LATA, [0, 0.18, 0]), add3(LATA, [0, 0.07, 0]), 0.02);
      else if (t < 26.45) p = ar(26.15, 26.45, add3(LATA, [0, 0.07, 0]), add3(B, [0, 0.06, 0]), 0.08);
      else if (t < 26.85) { p = add3(B, [0, 0.06, 0]); rx = Math.PI * S(t, 26.45, 26.6); }
      else { const a = (t - 26.85) * 16; p = [B[0] + Math.cos(a) * 0.03, B[1] - 0.06, B[2] + Math.sin(a) * 0.03]; }
      OBJ.colher.position.set(...p); OBJ.colher.rotation.set(rx, 0, 0.15);
      qV = pegaW(OBJ.colher);
    }
    poFermento.set(t, 26.5, 26.75, add3(B, [0, 0.05, 0]), add3(B, [0, -0.1, 0]), 0.7);
    const derrama = em(27.4, 28.46);
    for (const c of [liq.g.children[2], liq.massa, liq.tam]) c.visible = !derrama && (c !== liq.massa || nivel > 0.01);
    liq.tam.visible = !derrama && tampaK > 0.3; // aberta, a tampa sai de cena (não tapa o copo no close)
    liq.nivel(Math.max(0.001, nivel));
    copoMao.g.visible = derrama;
    let pourK = 0;
    if (derrama) {
      const base0 = liq.g.localToWorld(new THREE.Vector3(0, 0.096, 0)).toArray();
      const alvo = add3(FORMA0, [0.17, 0.14, 0]);
      const p = ar(27.42, 27.72, base0, alvo, 0.06);
      pourK = S(t, 27.7, 27.95) * (1 - S(t, 28.3, 28.46));
      copoMao.g.position.set(...p); copoMao.g.rotation.set(0, 0, 1.35 * pourK);
      copoMao.nivel(0.75 * (1 - S(t, 27.85, 28.3)) + 0.05);
      copoMao.g.updateMatrixWorld(true);
      mV.b = { mundo: pegaW(copoMao.g) };
      mV.a = { mundo: copoMao.g.localToWorld(new THREE.Vector3(-0.02, 0.12, -0.1)).toArray() };
      if (t > 28.12) {
        OBJ.espat.visible = true;
        const e = copoMao.g.localToWorld(new THREE.Vector3(-0.06 + 0.02 * Math.sin(t * 20), 0.22, 0)).toArray();
        OBJ.espat.position.set(...e); OBJ.espat.rotation.set(0, 0, 1.0);
        mV.a = { mundo: pegaW(OBJ.espat) };
      }
      AC.olhar(erika, FORMA0, 0.9);
    }
    fioMassa.set(t, 27.82, 28.3, () => bicoW(copoMao.g), add3(FORMA0, [0, 0.03, 0]), 0.024);
    // cena 8: forma vai ao forno (luvas), a porta abre e fecha
    const FORNO_IN = forno.g.localToWorld(new THREE.Vector3(0, 0.31, 0.02)).toArray();
    const repV = em(GAG_V[0], GAG_V[1]);
    let fp = FORMA0, frot = 0;
    if (em(T.assa - 0.06, GAG_V[0])) fp = ar(28.7, 29.45, FORMA0, FORNO_IN, 0.12);
    if (repV) fp = FORNO_IN;
    if (em(33.1, 33.8)) fp = ar(33.3, 33.75, FORNO_IN, FORMA0, 0.12);
    forma.g.visible = t < 34.74 + 0.66;
    forma.fatias(kFat);
    const massaF = S(t, 27.9, 28.3);
    const assada = t >= 33.1;
    forma.massaK(massaF, repV ? S(t, GAG_V[0] + 0.3, GAG_V[1] - 0.4) : assada ? 1 : S(t, 29.5, GAG_V[0]) * 0.4, repV ? 0.5 : assada ? 1 : 0);
    if (em(T.assa - 0.06, 29.5) || em(33.25, 33.8)) { mV.a = { mundo: add3(fp, [-0.16, 0.06, 0]) }; mV.b = { mundo: add3(fp, [0.16, 0.06, 0]) }; }
    // cena 10: palito entra e sai limpo; desenforma virando no prato; prova
    if (em(33.8, 34.74)) {
      OBJ.palito2.visible = true;
      const y = t < 34.25 ? lerp(0.22, 0.04, S(t, 33.95, 34.2)) : lerp(0.04, 0.24, S(t, 34.3, 34.6));
      OBJ.palito2.position.set(FORMA0[0] + 0.04, FORMA0[1] + y, FORMA0[2] + 0.02);
      OBJ.palito2.rotation.set(0, 0, 0.12);
      qV = pegaW(OBJ.palito2);
      AC.olhar(erika, OBJ.palito2.position.toArray(), 0.9);
    }
    pratoBolo.visible = t >= 34.8 && t < 35.2;
    pratoBolo.position.set(...FORMA0);
    if (em(34.74, 35.4)) {
      const sobe = S(t, 34.74, 34.9), vira = S(t, 34.9, 35.08), desce = S(t, 35.08, 35.18), sai = S(t, 35.2, 35.4);
      fp = [FORMA0[0] - 0.25 * sai, FORMA0[1] + 0.2 * sobe - 0.2 * desce + 0.08 * vira + 0.2 * sai, FORMA0[2]];
      frot = Math.PI * vira;
      mV.a = { mundo: add3(fp, [-0.16, 0.04, 0]) }; mV.b = { mundo: add3(fp, [0.16, 0.04, 0]) };
    }
    forma.g.position.set(...fp); forma.g.rotation.set(frot, 0, 0);
    if (frot > 0.5) forma.massaK(0.001, 0, 1);
    bolo.visible = t >= 35.18;
    bananas.forEach((b, i) => { b.visible = t < 17.3 + i * 0.4; });
    if (t >= 35.4 && t < BLOCO_V[1]) { mV.a = { local: [0.04, 1.3, 0.25] }; gosto(erika); }
    if (repV) erika.expressao('susto');
    // pensamento
    const pv = janela(t, T.camisaV + 1.0, T.preaq - 0.15, 0.3);
    pensV.visible = pv > 0.01; pensV.scale.setScalar(Math.max(0.001, 0.82 * pv)); pensV.position.set(BR[0] - 0.3, 1.8, -0.4); pensV.quaternion.copy(tela.q);
    const pa = janela(t, T.camisaA + 1.0, T.arLivre - 0.15, 0.3);
    pensA.visible = pa > 0.01; pensA.scale.setScalar(Math.max(0.001, 0.82 * pa)); pensA.position.set(BY[0] + 0.3, 1.8, -0.4); pensA.quaternion.copy(tela.q);

    // ================= CHURRASCO (amarelo)
    const repA = em(GAG_A[0], GAG_A[1]);
    const TOPO_CH = add3(GRELHA, [0.05, 0.3, 0]);
    chamine.g.visible = t >= 42.2 && t < 46.34;
    const despeja = S(t, 45.75, 46.25);
    chamine.g.position.set(...add3(GRELHA, [0.05 - 0.1 * despeja, 0.02 + 0.15 * Math.sin(Math.PI * despeja), 0]));
    chamine.g.rotation.set(0, 0, 1.6 * despeja);
    // cena 12: carvão do saco na chaminé; acendedor embaixo; fogo; vigia de longe; brasa vermelha com cinza
    if (em(42.34, 43.5)) {
      OBJ.saco.visible = true;
      const p = ar(42.36, 42.6, add3(TOPO_CH, [0.2, 0.15, 0.1]), add3(TOPO_CH, [0.1, 0.12, 0.02]), 0.04);
      OBJ.saco.position.set(...p); OBJ.saco.rotation.set(0, 0, 1.8 * S(t, 42.5, 42.7) * (1 - S(t, 43.3, 43.5)));
      qA = pegaW(OBJ.saco);
    }
    quedaCarvao.set(t, 42.62, 43.3, () => bicoW(OBJ.saco), add3(TOPO_CH, [0, -0.04, 0]), 0.022);
    const ACEND0 = add3(BY, [-0.22, TOP, -0.15]), ACEND1 = add3(GRELHA, [-0.13, 0.0, 0.08]);
    acend.visible = t < 45.6;
    acend.position.set(...(t < 43.5 ? ACEND0 : ar(43.52, 43.88, ACEND0, ACEND1, 0.08)));
    if (em(43.5, 44.0)) qA = add3(acend.position.toArray(), [0.03, 0.04, 0]);
    chamaAc.g.position.set(...add3(ACEND1, [0.04, 0.02, 0]));
    chamaAc.set(t, t >= 43.95 && t < 45.6 ? S(t, 43.95, 44.1) : 0);
    chamine.chama(t >= 44.1 && t < 45.75 ? S(t, 44.1, 44.35) * (1 - 0.5 * S(t, 45.0, 45.6)) : 0, t);
    if (em(44.3, 45.6)) AC.olhar(pav, GRELHA, 1);
    if (em(45.6, 46.34)) qA = noMundo(chamine.g, chamine.pega);
    const brasaK = Math.max(S(t, 45.85, 46.3), t >= 46.34 ? 1 : 0);
    churr.brasa(brasaK, S(t, 46.0, 48.0) * 0.8, t);
    // cena 13: pega o contrafilé da bandeja para a tábua; sal grosso dos dedos
    bandejaB.visible = t >= 46.0 && t < 50.86;
    const BAND = add3(BY, [0.02, TOP, -0.13]);
    bandejaB.position.set(...BAND);
    const TAB = TAB_A;
    const naGr = (i) => add3(GRELHA, [i ? 0.09 : -0.09, 0.005, 0]);
    const naTab = (i) => add3(TAB, [i ? 0.09 : -0.09, 0, 0]);
    const naBand = (i) => add3(BAND, [i ? 0.065 : -0.065, 0.012, 0]);
    bifes.forEach((b, i) => {
      let p = naTab(i), rx = 0;
      if (t < 46.34 + i * 0.45) p = naBand(i);
      else if (t < 46.8 + i * 0.45) p = ar(46.4 + i * 0.45, 46.8 + i * 0.45, naBand(i), naTab(i), 0.06);
      else if (t < 50.9 + i * 0.35) p = naTab(i);
      else if (t < 51.25 + i * 0.35) p = ar(50.9 + i * 0.35, 51.25 + i * 0.35, naTab(i), naGr(i), 0.12);
      else if (t < 55.2 + i * 0.4) p = naGr(i);
      else if (t < 55.6 + i * 0.4) p = ar(55.2 + i * 0.4, 55.6 + i * 0.4, naGr(i), naTab(i), 0.12);
      if (repA) p = naGr(i);
      // vira duas vezes (cada bife)
      const f1 = S(t, 51.75 + i * 0.2, 51.95 + i * 0.2), f2 = S(t, 52.35 + i * 0.2, 52.55 + i * 0.2);
      rx = Math.PI * (f1 + f2);
      const pulo = 0.05 * (Math.sin(Math.PI * f1) + Math.sin(Math.PI * f2));
      b.g.visible = t >= 46.0 && t < GAG_A[1] + 0.1 && !(t >= GAG_A[1]);
      b.g.position.set(p[0], p[1] + pulo, p[2]);
      b.g.rotation.set(repA ? 0 : rx, 0.1 * i, 0);
      b.cor(repA ? 0.6 : S(t, 51.3, 55.0));
      if (em(46.4 + i * 0.45, 46.8 + i * 0.45)) qA = add3(p, [0, 0.04, 0]);
    });
    const salA = (tt) => { const u = (tt - 47.4) / 3.2, lado2 = u > 0.5 ? 1 : -1; return [TAB[0] + lado2 * 0.09 + 0.04 * Math.sin(tt * 7), TAB[1] + 0.2, TAB[2] + 0.03 * Math.cos(tt * 5)]; };
    sal.set(t, 47.4, 50.6, salA, add3(TAB, [0, 0.035, 0]), 0.008);
    if (em(47.3, 50.86)) { qA = add3(salA(t), [0, 0.03, 0]); AC.olhar(pav, TAB, 0.9); }
    // cena 14: pegador leva à grelha (impacto, faíscas, fumaça) e vira duas vezes
    const pegOn = em(50.86, 52.86) || em(55.1, 56.1) || repA;
    peg.g.visible = pegOn;
    if (pegOn) {
      let alvoP = naGr(0);
      if (em(50.86, 51.6)) { const i = t < 51.25 ? 0 : 1; alvoP = bifes[i].g.position.toArray(); }
      else if (em(51.6, 52.86)) { const i = (t > 51.95 && t < 52.35) || t > 52.55 ? 1 : 0; alvoP = bifes[i].g.position.toArray(); }
      else if (em(55.1, 56.1)) { const i = t < 55.6 ? 0 : 1; alvoP = bifes[i].g.position.toArray(); }
      peg.g.position.set(...add3(alvoP, [-0.02, 0.025, 0.01])); peg.g.rotation.set(0, Math.PI * 0.8, -0.35); peg.abre(0.4 + 0.4 * Math.sin(t * 8));
      qA = noMundo(peg.g, peg.pega);
    }
    faisca.set(t, [{ t: 51.25, pos: naGr(0), tam: 1.2 }, { t: 51.6, pos: naGr(1), tam: 1.2 }, { t: 51.95, pos: naGr(0), tam: 0.8 }, { t: 52.15, pos: naGr(1), tam: 0.8 }, { t: 52.55, pos: naGr(0), tam: 0.8 }, { t: 52.75, pos: naGr(1), tam: 0.8 }]);
    // cena 15: termômetro no centro, ponteiro sobe
    term.g.visible = em(52.86, 55.1);
    if (term.g.visible) {
      const ent = S(t, 53.0, 53.4);
      term.g.position.set(...add3(naGr(1), [0, 0.02 + 0.1 * (1 - ent), 0.01]));
      term.g.rotation.set(0.1, -0.3, 0);
      term.set(lerp(20, 63, S(t, 53.4, 54.6)));
      qA = noMundo(term.g, [-0.05, 0.19, 0]);
      AC.olhar(pav, term.g.position.toArray(), 0.9);
    }
    // cena 17: faca corta tomate e cebola, pedaços caem na tigela; vinagre e azeite em filete; mexe
    const TIG = vin.g.position.toArray();
    OBJ.tom.visible = t >= 59.95 && t < 61.15;
    OBJ.tom.position.set(...add3(TAB, [-0.02, 0, 0])); OBJ.tom.scale.setScalar(Math.max(0.001, 1.1 * (1 - 0.8 * S(t, 60.3, 61.1))));
    OBJ.ceb.visible = t >= 59.95 && t < 62.15;
    OBJ.ceb.position.set(...add3(TAB, [t < 61.15 ? 0.11 : -0.02, 0, t < 61.15 ? -0.06 : 0])); OBJ.ceb.scale.setScalar(Math.max(0.001, 1.1 * (1 - 0.8 * S(t, 61.4, 62.1))));
    if (em(60.0, 62.2)) {
      OBJ.faca.visible = true;
      const base = add3(TAB, [0.02, 0.07, 0]);
      const pk = t < 61.2 ? AC.batidaFaca(t, 60.15, 61.05, base) : AC.batidaFaca(t, 61.3, 62.1, base);
      OBJ.faca.position.set(...pk); OBJ.faca.rotation.set(0, 0.2, 0);
      qA = pegaW(OBJ.faca);
      AC.olhar(pav, TAB, 0.9);
    }
    picTom.set(t, 60.4, 61.15, add3(TAB, [-0.04, 0.12, 0]), add3(TIG, [0, 0.05, 0]), 0.014);
    picCeb.set(t, 61.45, 62.2, add3(TAB, [-0.04, 0.12, 0]), add3(TIG, [0, 0.05, 0]), 0.013);
    const VIN0 = add3(BY, [-0.33, TOP, -0.18]), AZ0 = add3(BY, [-0.45, TOP, -0.16]);
    gVin.position.set(...VIN0); gAz.position.set(...AZ0); gVin.rotation.set(0, 0, 0); gAz.rotation.set(0, 0, 0);
    const garrafa = (o, o0, t0, t1) => {
      const alvo = add3(TIG, [0.15, 0.2, -0.03]);
      const p = t < t0 + 0.12 ? ar(t0 - 0.05, t0 + 0.12, o0, alvo, 0.05) : t > t1 - 0.1 ? ar(t1 - 0.1, t1 + 0.05, alvo, o0, 0.05) : alvo;
      o.position.set(...p); o.rotation.set(0, 0, 1.9 * S(t, t0 + 0.08, t0 + 0.18) * (1 - S(t, t1 - 0.15, t1 - 0.05)));
      qA = noMundo(o, [0, 0.0, 0]);
    };
    if (em(62.15, 62.65)) garrafa(gVin, VIN0, 62.2, 62.62);
    if (em(62.6, 63.0)) garrafa(gAz, AZ0, 62.62, 62.98);
    fioVin.set(t, 62.35, 62.5, () => noMundo(gVin, [0, 0.2, 0]), add3(TIG, [0, 0.04, 0]), 0.004);
    fioAz.set(t, 62.75, 62.9, () => noMundo(gAz, [0, 0.2, 0]), add3(TIG, [0, 0.04, 0]), 0.004);
    vin.itens(S(t, 60.5, 61.15), S(t, 61.55, 62.2), S(t, 62.4, 62.95));
    pratoC.visible = t >= 62.95;
    tab.visible = !pratoC.visible;
    if (t >= 63.0 && t < BLOCO_A[1]) { mA.b = { local: [-0.04, 1.3, 0.25] }; gosto(pav); }
    if (repA) pav.expressao('susto');
    // fumaça da grelha
    const fum = t >= T.grelha && t < BLOCO_A[1];
    for (let i = 0; i < 16; i++) {
      if (!fum || repA) { fumaca.setMatrixAt(i, ZERO); continue; }
      const f = (t * 0.5 + i / 16) % 1;
      poe(fumaca, i, GRELHA[0] + ruido(i, 1) * 0.15 + Math.sin(t + i) * 0.03, GRELHA[1] + 0.05 + f * 0.6, GRELHA[2] + ruido(i, 2) * 0.1, (0.03 + 0.05 * f) * (1 - f));
    }
    fumaca.instanceMatrix.needsUpdate = true;

    // gags: torcida de balõezinhos (mesma duração e mesmo desenho dos dois lados)
    torV.set(add3(forF, [0, 0.0, 0.05]), repV ? t - GAG_V[0] - 0.2 : -1);
    torA.set(add3(GRELHA, [0, 0.1, 0.05]), repA ? t - GAG_A[0] - 0.2 : -1);

    // mãos dos bonecos
    erika.maos({ a: mV.a, b: mV.b, qualquer: qV && !mV.a && !mV.b ? { mundo: qV } : null });
    pav.maos({ a: mA.a, b: mA.b, qualquer: qA && !mA.a && !mA.b ? { mundo: qA } : null });

    // ---- mesa: julgamento
    const julg = t >= BLOCO_A[1] - 0.2;
    pratoBM.visible = pratoCM.visible = julg;
    prV.visible = prA.visible = false;
    crV.g.visible = crA.g.visible = false;
    crV.set(t > T.tempo + 0.6 ? '≈45' : `${Math.round(45 * S(t, T.tempo, T.tempo + 0.6))}`);
    crA.set(t > T.tempo + 0.6 ? '≈35' : `${Math.round(35 * S(t, T.tempo, T.tempo + 0.6))}`);
    ckV.visible = t >= T.custo + 1.0 && t < T.tempo - 0.1;
    ckA.visible = t >= T.tempo + 1.2 && t < T.passos;
    for (const o of [prV, prA]) o.quaternion.copy(tela.q);
    for (const o of [ckV, ckA]) { o.rotation.set(0, t * 2, 0); }

    // placas
    for (const [o, de, ate, tl, xf, yf, lf] of L) {
      const k = tela.janela(o, t, de, ate, xf, yf, lf, o.userData.larg, 0.4);
      if (k > 0) o.userData.set(tl.map((t0, i) => (t0 === -1 ? (i > 0 && tl[i - 1] >= 0 ? S(t, tl[i - 1], tl[i - 1] + 0.3) : 1) : S(t, t0, t0 + 0.3))));
    }
    // letreiro cena 2 e nomes cena 1 e 2
    letreiro.visible = false;
    // plaquinhas: na quina de fora nos planos do forno/churrasqueira (para caberem inteiras), perto do centro nos outros
    const planoFogo = (t >= T.assa - 0.06 && t < GAG_V[1]) || (t >= GAG_A[0] && t < GAG_A[1]);
    plaqV.position.set(...add3(BR, [planoFogo ? -0.33 : -0.1, TOP, 0.32]));
    plaqA.position.set(...add3(BY, [planoFogo ? 0.33 : 0.1, TOP, 0.32]));
    // 200 a 330 px do topo (yf ≈ 0,104 a 0,172), mesmo tamanho e posição
    topoTxt.visible = t < BLOCO_V[0] || t >= T.quem - 0.1;
    if (topoTxt.visible) tela.pin(topoTxt, 0.5, 0.138, 1.0, 0.62, 0.4, 1);
    if (tela.janela(listas, t, T.passos - 0.05, T.um - 0.15, 0.5, 0.2, 0.8, 0.62, 0.4) > 0) {
      const rk = Math.round(S(t, q('sete') - 0.2, q('empate') + 0.3) * 14) / 14;
      if (rk !== riscoAtual) { riscoAtual = rk; listas.userData.ct.redesenhar((x, w, h) => desenhaListas(x, w, h, rk)); }
    }
    const mk = (t >= GAG_V[0] && t < GAG_V[1]) ? janela(t, GAG_V[0], GAG_V[1], 0.12) : (t >= GAG_A[0] && t < GAG_A[1]) ? janela(t, GAG_A[0], GAG_A[1], 0.12) : 0;
    moldura.visible = mk > 0.01;
    if (moldura.visible) tela.pin(moldura, 0.5, 0.5, 1.0, 0.62, 0.4, 1);
    relV.gira(2 * S(t, T.assa, GAG_V[1]));
    relA.gira(2 * S(t, T.espera - 0.6, T.sal) + S(t, 56.0, 56.8));
    const headV = tela.naTela(loc(erika.cab.g, [0, 1.3, 0])), headA = tela.naTela(loc(pav.cab.g, [0, 1.3, 0]));
    nomeV.visible = nomeA.visible = false;
    const rk = repV ? janela(t, GAG_V[0], GAG_V[1], 0.15) : repA ? janela(t, GAG_A[0], GAG_A[1], 0.15) : 0;
    replay.visible = false;
  }

  return { camera: cam, atualizar, rotulos: [] };
}
