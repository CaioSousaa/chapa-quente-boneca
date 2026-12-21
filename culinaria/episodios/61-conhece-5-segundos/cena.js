// Culinária, linha D, Ep. 61: "Você conhece alguém que acredita na regra dos cinco segundos?". 100% 3D.
// Base: culinaria/base/modelo-curiosidade-cena.js (cortes secos, empurrão lento, Tela.pin no topo); ajudantes do Ep. 59.
// Cenários separados: cozinha (K, x 0), chão sujo (SUJ, x 150), placar de comidas (PL, x 120), grade do teste (G, x 30),
// chãos comparados (C, x 60), balança (BAL, x 90) e macros (M1 x 300, M2 x 340, M3 x 380).
// Regras: texto fixo no topo; legenda a 80%; o cronômetro e a melancia seguem a mão; ninguém come nada do chão;
// testa franzida no problema; bloco do aprendizado inteiro de uma vez; capa do Vol. 06 no fim.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, pop } from 'anim';
import { Cozinheira, lixeira, cronometro, xis } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera } from './calmo.js';
import { ceu, sala, Relogio, salaMacro } from './cenarios.js';
import { escreve } from './efeitos.js';
import {
  painel, topoFixo, pilula, blocoAprendi, Verdes, capaApostila,
  fatiaMelancia, balaGoma, fatiaPao, amostra, chaoPiso, Barra, Balanca, gotinha,
} from './pecas61.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['relógio', 'comida', 'chão', 'sujo', 'úmida', 'tempo', 'segundo', 'umidade', 'carpete', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const UP = new THREE.Vector3(0, 1, 0);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    cara: q('Cara'), olha: q('Olha'), certo: q('O certo'), quem: q('Quem manda'), sujo: q('Quanto mais sujo'), umida: q('E quanto'),
    faz: q('E faz'), problema: q('O problema'), univ: q('Uma universidade'), foram: q('Foram'), casos: q('Em alguns'), menos: q('menos de'),
    perna: q('Bactéria não'), carona: q('Ela pega'), naoE: q('E não'), passou: q('Passou'), maisT: q('Mais tempo'), masA: q('Mas a comida'),
    entao: q('Então'), salve: q('Não tem segundo'), so: q('Não é só'), tem: q('Tem mais'),
  };

  // ---------------------------------------------------------------- cenários
  const K = [0, 0, 0], G = [30, 0, 0], C = [60, 0, 0], BAL = [90, 0, 0], PL = [120, 0, 0], SUJ = [150, 0, 0];
  const M1 = [300, 2, 0], M2 = [340, 2, 0], M3 = [380, 2, 0];
  const BG = { coz: ceu('#fff3df', '#ffe2c4'), estudio: ceu('#fff6ea', '#f3dfc2'), lab: ceu('#eef6fb', '#d9ecf6'), m: ceu('#fff4dc', '#fff4dc') };

  // cozinha
  scene.add(grupo([sala(7, 5, '#fff1e0', '#e6d3b8')], K));
  scene.add(chaoPiso(7, 5, 'piso', 9));
  const balcao = grupo([malha(new THREE.BoxGeometry(2.2, 0.9, 0.6), mat('#e8dcc8', { rugosidade: 0.7 }), [0, 0.45, 0]), malha(new THREE.BoxGeometry(2.25, 0.05, 0.65), mat('#ffffff', { rugosidade: 0.4 }), [0, 0.92, 0])], [0, 0, -2.1]);
  scene.add(balcao);
  const lix = lixeira(); lix.g.scale.setScalar(3); lix.g.position.set(0.95, 0, -0.9); lix.g.rotation.y = Math.PI; scene.add(lix.g);
  const MEL_CHAO = [0.18, 0, 0.42];
  const melChao = fatiaMelancia(1.5); melChao.position.set(...MEL_CHAO); melChao.rotation.set(-Math.PI / 2, 0, 0.5); scene.add(melChao);
  const melMao = fatiaMelancia(1.15); scene.add(melMao);
  const respingo = gotinha(0.012); scene.add(respingo);

  // chão sujo
  scene.add(grupo([sala(4, 3, '#f7efe4', '#e2d4bf')], SUJ));
  const ladrilho = amostra('piso', 1.0); ladrilho.position.set(...SUJ); scene.add(ladrilho);
  const manchas = [];
  for (let i = 0; i < 9; i++) { const m = malha(new THREE.CircleGeometry(0.05 + 0.03 * ((i * 7) % 3), 10).rotateX(-Math.PI / 2), mat('#8a6a4a', { rugosidade: 1, opacidade: 0.75 })); m.position.set(SUJ[0] - 0.38 + ((i * 37) % 9) * 0.095, 0.022, SUJ[2] - 0.38 + ((i * 53) % 9) * 0.095); m.castShadow = false; scene.add(m); manchas.push(m); }
  const bacSuj = new Verdes(scene, 26);

  // placar das comidas
  scene.add(grupo([sala(4, 3, '#fff6ea', '#e9dcc6')], PL));
  const ped = (x) => { const p = malha(new THREE.CylinderGeometry(0.12, 0.13, 0.25, 14), mat('#ffffff', { rugosidade: 0.5 }), [PL[0] + x, 0.125, PL[2] + 0.05]); scene.add(p); return p; };
  const xsPL = [-0.45, -0.15, 0.15, 0.45];
  xsPL.forEach(ped);
  const melPL = fatiaMelancia(1.3); melPL.position.set(PL[0] - 0.45, 0.25, PL[2]); melPL.scale.setScalar(1.0); melPL.rotation.y = 0.2; scene.add(melPL);
  const gotasPL = [0, 1, 2].map((i) => { const g = gotinha(0.018); g.position.set(PL[0] - 0.5 + i * 0.05, 0.62 + (i % 2) * 0.04, PL[2] + 0.05); scene.add(g); return g; });
  const pao1 = fatiaPao(false); pao1.position.set(PL[0] - 0.15, 0.25, PL[2]); scene.add(pao1);
  const pao2 = fatiaPao(true); pao2.position.set(PL[0] + 0.15, 0.25, PL[2]); scene.add(pao2);
  const bala = balaGoma(); bala.scale.setScalar(1.5); bala.position.set(PL[0] + 0.45, 0.25, PL[2]); scene.add(bala);
  const barMel = new Barra('#ff4f5e'); barMel.g.position.set(PL[0] - 0.45, 0, PL[2] - 0.3); barMel.g.scale.set(1.6, 1, 1); scene.add(barMel.g);
  const barBala = new Barra('#ffb020'); barBala.g.position.set(PL[0] + 0.45, 0, PL[2] - 0.3); barBala.g.scale.set(1.6, 1, 1); scene.add(barBala.g);
  const coroa = grupo([0, 1, 2, 3, 4].map((i) => malha(new THREE.ConeGeometry(0.025, 0.07, 4), mat('#ffd23f', { metal: 0.4, rugosidade: 0.3 }), [Math.cos(i * 1.256) * 0.06, 0.035, Math.sin(i * 1.256) * 0.06])));
  coroa.add(malha(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 12, 1, true), mat('#ffd23f', { metal: 0.4, rugosidade: 0.3, dupla: true })));
  scene.add(coroa);

  // grade do teste: 4 comidas × 4 chãos
  scene.add(grupo([sala(5, 4, '#f2f7fb', '#dfe7ee')], G));
  const tiposChao = ['inox', 'piso', 'madeira', 'carpete'];
  const gradeItens = [];
  tiposChao.forEach((tp, r) => {
    for (let c = 0; c < 4; c++) {
      const a = amostra(tp, 0.3); a.position.set(G[0] - 0.54 + c * 0.36, 0, G[2] - 0.7 + r * 0.36); scene.add(a);
      const f = [() => fatiaMelancia(0.7), () => fatiaPao(false), () => fatiaPao(true), () => balaGoma()][c]();
      f.position.set(G[0] - 0.54 + c * 0.36, 0.02, G[2] - 0.7 + r * 0.36);
      if (c === 0) f.rotation.set(-Math.PI / 2, 0, 0.3);
      scene.add(f); gradeItens.push(f);
    }
  });
  const contador = painel(1.0, 0.22, () => {}, 1024, { topo: true });
  let contAtual = -1;
  const setContador = (n) => {
    if (n === contAtual) return; contAtual = n;
    contador.userData.ct.redesenhar((x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.3); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke();
      escreve(x, `${n.toLocaleString('pt-BR')} MEDIÇÕES`, w / 2, h / 2 + 4, h * 0.46, '#1b1b1b', null, 900, w * 0.9);
    });
  };
  setContador(0);
  scene.add(contador);

  // chãos comparados
  scene.add(grupo([sala(5, 4, '#fff6ea', '#eadfcc')], C));
  const xsC = [-0.48, -0.16, 0.16, 0.48];
  const corC = { inox: '#9fb2c2', piso: '#c9c9c2', madeira: '#c08a52', carpete: '#7a8fc2' };
  const ordemC = ['piso', 'inox', 'madeira', 'carpete'];
  const alvoC = { piso: 0.95, inox: 0.9, madeira: 0.55, carpete: 0.12 };
  const barrasC = ordemC.map((tp, i) => {
    const a = amostra(tp, 0.28); a.position.set(C[0] + xsC[i], 0, C[2] + 0.3); scene.add(a);
    const b = new Barra(corC[tp]); b.g.position.set(C[0] + xsC[i], 0, C[2] - 0.1); b.g.scale.set(1.6, 1, 1); scene.add(b.g);
    return b;
  });
  const plPassou = pilula('PASSOU MENOS', { fundo: '#ffd23f', larg: 0.44, alt: 0.1 }); plPassou.material.depthTest = true; scene.add(plPassou);

  // balança
  scene.add(grupo([sala(4, 3, '#f6f1ff', '#e3dcef')], BAL));
  const balanca = new Balanca(); balanca.g.position.set(...BAL); balanca.g.scale.setScalar(1.6); scene.add(balanca.g);
  const relB = new Relogio(0.2); scene.add(relB.g);
  const gotaB = gotinha(0.11); scene.add(gotaB);
  const pisoB = amostra('piso', 0.32); scene.add(pisoB);

  // macros
  [[M1, '#fff4dc'], [M2, '#eaf6ff'], [M3, '#eaf6ff']].forEach(([p, c]) => { const s = salaMacro(c); s.position.set(...p); scene.add(s); });
  const ladM1 = amostra('piso', 5); ladM1.position.set(M1[0], M1[1] - 1.1, M1[2]); scene.add(ladM1);
  const bacM1 = new Verdes(scene, 22);
  const ladM2 = amostra('piso', 6); ladM2.position.set(M2[0], M2[1] - 1.3, M2[2]); scene.add(ladM2);
  const melM2 = fatiaMelancia(9); scene.add(melM2);
  const bacM2 = new Verdes(scene, 16);
  const cronM2 = pilula('0,8 s', { fundo: '#ffffff', larg: 0.3, alt: 0.1 }); scene.add(cronM2);
  const ladM3 = amostra('piso', 6); ladM3.position.set(M3[0], M3[1] - 1.3, M3[2]); scene.add(ladM3);
  const gotaM3 = gotinha(0.35); scene.add(gotaM3);
  const bacM3 = new Verdes(scene, 1);
  const melM3 = fatiaMelancia(7); melM3.position.set(M3[0] + 0.85, M3[1] - 1.28, M3[2] - 0.2); melM3.rotation.set(-Math.PI / 2, 0, -0.3); scene.add(melM3);

  // ---------------------------------------------------------------- Cozinheira e o cronômetro
  const chef = new Cozinheira(); scene.add(chef.g);
  const crono = cronometro(); scene.add(crono.g);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = topoFixo('REGRA DOS 5 SEGUNDOS'); scene.add(topo);
  const plRel = pilula('ESQUECE O RELÓGIO', { fundo: '#ffd23f', larg: 0.6 }); scene.add(plRel);
  const plPouco = pilula('5 SEGUNDOS = POUCO?', { fundo: '#ffffff', larg: 0.62 }); scene.add(plPouco);
  const plFonte = pilula('RUTGERS (EUA)', { fundo: '#ffffff', larg: 0.4, alt: 0.08 }); scene.add(plFonte);
  const plMenos = pilula('MENOS DE 1 SEGUNDO', { fundo: '#ffd23f', larg: 0.6 }); scene.add(plMenos);
  const plSujo = pilula('+ SUJO = + BACTÉRIA', { fundo: '#ffd23f', larg: 0.6 }); scene.add(plSujo);
  const plUmida = pilula('+ ÚMIDA = + SUJEIRA', { fundo: '#ffd23f', larg: 0.6 }); scene.add(plUmida);
  const plSemPerna = pilula('SEM PERNA: VAI NA ÁGUA', { fundo: '#ffd23f', larg: 0.66 }); scene.add(plSemPerna);
  const bloco = blocoAprendi([
    ['ESQUECE OS 5 SEGUNDOS', '#e0261b'],
    ['CHÃO SUJO = MAIS BACTÉRIA', '#1b1b1b'],
    ['COMIDA ÚMIDA PEGA MAIS', '#1b1b1b'],
    ['PODE PASSAR EM MENOS DE 1 S', '#2f7fe0'],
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
  const POS = [-0.2, 0, 0];            // a Cozinheira de pé, ao lado da melancia
  const LIXP = [0.55, 0, -0.9];        // ao lado da lixeira (de lado)
  const FECHO = [-0.95, 0, -0.6];
  const rosto = add3(POS, [0, 1.3, 0.05]);
  const planos = [
    [0, 'abre', 'K', 'coz', P(0, [0.0, 0.4, 0.25], 3.0, 14, 18, { ty: 0.55, empurra: 0.93 })],
    [1.9, 'crono', 'K', 'coz', P(1.9, add3(POS, [0.3, 0.97, 0.31]), 0.5, 10, 4, { ty: 0.5 })],
    [T.cara, 'cara', 'K', 'coz', P(T.cara, rosto, 1.05, 8, 3, { ty: 0.45 })],
    [T.olha - 0.25, 'cima', 'K', 'coz', P(T.olha - 0.25, add3(MEL_CHAO, [0, 0.05, 0]), 0.55, 0, 80, { ty: 0.5, empurra: 0.85, gira: 0 })],
    [T.certo, 'joga', 'K', 'coz', P(T.certo, add3(POS, [0.1, 1.0, 0]), 2.6, 12, 6, { ty: 0.48 })],
    [T.quem, 'quem', 'K', 'coz', P(T.quem, add3(MEL_CHAO, [0, 0.06, 0]), 0.9, 15, 32, { ty: 0.55 })],
    [T.sujo, 'sujo', 'SUJ', 'estudio', P(T.sujo, add3(SUJ, [0, 0.05, 0]), 1.7, 0, 52, { ty: 0.55, empurra: 0.88 })],
    [T.umida, 'placar', 'PL', 'estudio', P(T.umida, add3(PL, [0, 0.4, -0.1]), 3.4, 0, 22, { ty: 0.5 })],
    [T.umida + 2.1, 'placarM', 'PL', 'estudio', P(T.umida + 2.1, add3(PL, [-0.35, 0.4, 0]), 1.3, 10, 18, { ty: 0.55 })],
    [T.faz, 'ombros', 'K', 'coz', P(T.faz, add3(POS, [0, 1.05, 0]), 2.2, -10, 5, { ty: 0.5 })],
    [T.problema, 'testa', 'K', 'coz', P(T.problema, rosto, 0.9, 6, 2, { ty: 0.45 })],
    [T.problema + 1.4, 'm1', 'M1', 'm', P(T.problema + 1.4, M1, 4.2, 0, 22, { ty: 0.55, empurra: 0.9 })],
    [T.univ, 'grade', 'G', 'lab', P(T.univ, add3(G, [0, 0.05, -0.15]), 2.5, 0, 50, { ty: 0.55, empurra: 0.92 })],
    [T.foram, 'gradeP', 'G', 'lab', P(T.foram, add3(G, [-0.2, 0.05, -0.3]), 1.5, 20, 35, { ty: 0.6 })],
    [T.casos, 'm2', 'M2', 'm', P(T.casos, add3(M2, [0, -0.8, 0]), 4.6, 0, 12, { ty: 0.55 })],
    [T.perna, 'm3', 'M3', 'm', P(T.perna, add3(M3, [0.0, -1.0, 0]), 3.8, 0, 16, { ty: 0.55 })],
    [T.naoE, 'chaos', 'C', 'estudio', P(T.naoE, add3(C, [0, 0.5, 0.1]), 3.6, 0, 16, { ty: 0.5 })],
    [T.passou + 0.3, 'carpete', 'C', 'estudio', P(T.passou + 0.3, add3(C, [0.32, 0.3, 0.15]), 1.9, -12, 16, { ty: 0.55 })],
    [T.maisT, 'balanca', 'BAL', 'estudio', P(T.maisT, add3(BAL, [0, 0.95, 0]), 5.4, 0, 8, { ty: 0.5 })],
    [T.entao, 'lixo', 'K', 'coz', P(T.entao, add3(LIXP, [0.25, 0.85, 0]), 2.2, 14, 10, { ty: 0.5 })],
    [T.so, 'fecho', 'K', 'coz', P(T.so, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3 })],
    [T.tem, 'apostila', 'K', 'coz', P(T.tem, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3, empurra: 0.97 })],
  ];
  const cam = roteiroCamera(planos.map((p) => p[4]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  const franze = () => { const c = chef.cab; chef.expressao('meh'); c.sobE.rotation.z = 0.22; c.sobD.rotation.z = -0.22; c.sobE.position.y = 0.19; c.sobD.position.y = 0.19; c.olhoE.scale.y = c.olhoD.scale.y = 0.8; };
  const colocar = (p, rot) => { chef.g.position.set(...p); chef.g.rotation.set(0, rot, 0); chef.andar(0, 0); chef.cab.g.rotation.set(0, 0, 0); chef.g.updateMatrixWorld(true); };
  /** O cronômetro preso na mão b (pela base), virado como o corpo. */
  const cronoNaMao = () => {
    const m = chef.mao(1);
    crono.g.quaternion.copy(chef.g.quaternion);
    crono.g.position.set(m.x, m.y + 0.105, m.z + 0.01);
  };
  const VOO = { p0: null };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, nome, cena, bg] = planos[i];
    scene.background = BG[bg];
    const centro = { K, G, C, BAL, PL, SUJ, M1, M2, M3 }[cena];
    focarSombra([centro[0], 0.8, centro[2] - 0.5]);
    const u = t - cut;

    // tela
    tela.pin(topo, 0.5, 0.072, 0.9, topo.userData.larg, 0.4);
    tela.janela(plRel, t, T.certo + 0.5, T.quem - 0.05, 0.5, 0.2, 0.6, plRel.userData.larg, 0.4);
    tela.janela(plSujo, t, T.sujo + 0.4, T.umida - 0.05, 0.5, 0.2, 0.6, plSujo.userData.larg, 0.4);
    tela.janela(plUmida, t, T.umida + 0.6, T.faz - 0.05, 0.5, 0.2, 0.6, plUmida.userData.larg, 0.4);
    tela.janela(plPouco, t, T.faz + 0.5, T.problema - 0.05, 0.5, 0.2, 0.62, plPouco.userData.larg, 0.4);
    tela.janela(plFonte, t, T.univ + 0.2, T.casos - 0.05, 0.5, 0.17, 0.4, plFonte.userData.larg, 0.4);
    tela.janela(plMenos, t, T.menos - 0.1, T.perna - 0.05, 0.5, 0.2, 0.6, plMenos.userData.larg, 0.4);
    tela.janela(plSemPerna, t, T.perna + 0.4, T.naoE - 0.05, 0.5, 0.2, 0.66, plSemPerna.userData.larg, 0.4);
    const kct = tela.janela(contador, t, T.foram + 0.1, T.casos - 0.05, 0.5, 0.25, 0.7, contador.userData.larg, 0.4);
    if (kct > 0) setContador(Math.round(2560 * S(t, T.foram + 0.2, T.foram + 2.2) / 10) * 10);
    const kb = t < T.so ? 0 : t < T.tem + 0.2 ? Math.min(1, pop(t, T.so, 0.35)) : 1 - S(t, T.tem + 0.2, T.tem + 0.45);
    bloco.visible = kb > 0.002;
    if (bloco.visible) tela.pin(bloco, 0.56, 0.36, 0.82, bloco.userData.larg, 0.4, kb);
    const kc = t < T.tem + 0.3 ? 0 : pop(t, T.tem + 0.3, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.72, 0.42, 0.4, capa.userData.larg, 0.4, kc);

    // cozinha: melancia no chão (até ir para a mão na cena do lixo) e respingo
    melChao.visible = nome !== 'lixo' && t < T.entao;
    respingo.visible = false;
    lix.tampa.rotation.z = 1.3 * (nome === 'lixo' ? S(u, 0.3, 0.7) : 0);

    // chão sujo: manchas e bactérias aumentam
    const ks = cena === 'SUJ' ? S(u, 0.2, 2.0) : 0;
    manchas.forEach((m, k) => { m.visible = cena === 'SUJ' && ks > k / 9; });
    bacSuj.set(t, add3(SUJ, [0, 0.08, 0]), 0.42, 0.035, cena === 'SUJ' ? ks : 0);

    // placar
    const kpl = cena === 'PL' ? S(u + (nome === 'placarM' ? 2.1 : 0), 0.3, 1.6) : 0;
    barMel.set(0.05 + 0.85 * kpl); barBala.set(0.05 + 0.3 * kpl);
    coroa.visible = cena === 'PL' && kpl > 0.6;
    coroa.position.set(PL[0] - 0.45, 0.25 + 0.2 + 0.03 * Math.sin(t * 3), PL[2]);
    gotasPL.forEach((g, k) => { g.position.y = 0.35 + ((t * 0.3 + k * 0.33) % 1) * -0.08 + 0.04; });

    // grade
    gradeItens.forEach((f) => { f.visible = cena === 'G'; });

    // chãos comparados
    const kc2 = cena === 'C' ? S(t, T.naoE + 0.2, T.naoE + 1.6) : 0;
    barrasC.forEach((b, k) => b.set(0.02 + alvoC[ordemC[k]] * kc2 * (ordemC[k] === 'madeira' ? 1 + 0.25 * Math.sin(t * 4) : 1)));
    const kp = cena === 'C' && t > T.passou ? Math.min(1, pop(t, T.passou, 0.3)) : 0;
    plPassou.visible = kp > 0.01;
    plPassou.position.set(C[0] + 0.48, 0.32, C[2] + 0.0); plPassou.quaternion.copy(tela.q); plPassou.scale.setScalar(Math.max(0.001, kp));

    // balança: empatada, e no "Mas a comida e o chão" pende um pouco para a gota e o piso
    const ang = cena === 'BAL' ? 0.14 * S(t, T.masA + 0.3, T.masA + 1.3) : 0;
    balanca.inclina(ang);
    balanca.g.updateMatrixWorld(true);
    const pE = balanca.pratos[0].getWorldPosition(new THREE.Vector3()), pD = balanca.pratos[1].getWorldPosition(new THREE.Vector3());
    relB.g.position.set(pE.x, pE.y + 0.25, pE.z); relB.hora(t * 0.5);
    pisoB.position.set(pD.x, pD.y + 0.03, pD.z);
    gotaB.position.set(pD.x, pD.y + 0.16, pD.z);

    // macros
    bacM1.set(t, add3(M1, [0, -0.85, 0]), 1.4, 0.18, cena === 'M1' ? 1 : 0);
    // M2: melancia desce devagar e toca o piso em ~0,8 s; as bactérias sobem pra ela logo
    const m2 = cena === 'M2';
    const desce = m2 ? clamp(u / 0.8) : 0;
    melM2.visible = m2;
    melM2.position.set(M2[0], M2[1] - 1.27 + 1.6 * (1 - desce) ** 2, M2[2]); melM2.rotation.set(-Math.PI / 2, 0, 0.3);
    bacM2.set(t, add3(M2, [0, -1.15 + 0.35 * S(u, 0.7, 1.6), 0]), 1.1, 0.15, m2 ? 1 : 0);
    cronM2.visible = m2;
    if (m2) { cronM2.userData.ct.redesenhar((x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, h * 0.3); x.fill(); x.lineWidth = 6; x.strokeStyle = '#1b1b1b'; x.stroke(); escreve(x, `${Math.min(0.8, u).toFixed(1).replace('.', ',')} s`, w / 2, h / 2 + 2, h * 0.5, '#1b1b1b', null, 900); }); tela.pin(cronM2, 0.8, 0.26, 0.26, cronM2.userData.larg, 0.4); }
    // M3: a gota desliza do piso até a melancia com a bactéria em cima (carona)
    const m3 = cena === 'M3';
    const kg = m3 ? S(u, 0.4, 3.2) : 0;
    gotaM3.visible = m3;
    const gp = [M3[0] - 0.75 + 1.25 * kg, M3[1] - 1.18 + 0.28 * S(kg, 0.75, 1), M3[2] - 0.1];
    gotaM3.position.set(...gp);
    bacM3.set(t, add3(gp, [0, 0.45, 0]), 0.001, 0.2, m3 ? 1 : 0);

    // ---------------- Cozinheira
    chef.g.visible = cena === 'K';
    crono.g.visible = false;
    melMao.visible = false;
    chef.expressao('feliz');
    if (chef.g.visible) {
      switch (nome) {
        case 'abre': case 'crono': case 'cara': {
          colocar(POS, 0.15);
          chef.cab.g.rotation.x = nome === 'cara' ? 0.05 : 0.35;
          chef.maos({ b: { local: [0.3, 0.86, 0.3] } });
          crono.g.visible = true; cronoNaMao();
          crono.set(`0:0${Math.min(5, 1 + Math.floor(t * 0.9))}`, t > 4.4);
          if (nome === 'cara') { chef.expressao('feliz'); }
          break;
        }
        case 'cima': colocar(POS, 0.15); chef.maos({}); break;
        case 'joga': {
          colocar(POS, 0.15);
          const solta = 0.9;
          if (u < solta) {
            const k = S(u, 0.1, solta);
            chef.maos({ b: { local: [0.25 + 0.05 * k, 1.0 + 0.45 * k, 0.32 - 0.38 * k] } });
            crono.g.visible = true; cronoNaMao(); crono.set('0:05', true);
            VOO.p0 = crono.g.position.clone();
          } else {
            chef.maos({ b: { local: [0.3, 1.4, -0.02] } });
            const d = u - solta;
            if (VOO.p0 && d < 1.2) {
              crono.g.visible = true;
              crono.g.position.set(VOO.p0.x + 1.6 * d, VOO.p0.y + 2.2 * d - 4.9 * d * d, VOO.p0.z - 1.0 * d);
              crono.g.rotation.set(6 * d, 0, 9 * d);
            }
          }
          break;
        }
        case 'quem': colocar(POS, 0.15); chef.maos({}); break;
        case 'ombros': {
          colocar(POS, 0.15);
          const k = S(u, 0.2, 0.7) * (1 - S(u, 2.6, 3.3));
          chef.maos({ a: { local: [-0.36, 0.78 + 0.22 * k, 0.22] }, b: { local: [0.36, 0.78 + 0.22 * k, 0.22] } });
          chef.cab.g.rotation.z = 0.12 * k;
          break;
        }
        case 'testa': colocar(POS, 0.15); franze(); chef.maos({}); break;
        case 'lixo': {
          colocar(LIXP, Math.PI / 2);
          chef.expressao('meh');
          chef.cab.g.rotation.x = 0.3;
          const solta = T.salve + 0.4 - cut, cai = clamp((u - solta) / 0.32);
          const mao = [0, 0.82, 0.42];
          chef.maos({ b: { local: u < solta ? mao : [0.1, 0.86, 0.32] } });
          melMao.visible = cai < 1;
          if (u < solta) { const m = chef.mao(1); melMao.position.set(m.x + 0.03, m.y - 0.05, m.z); melMao.rotation.set(0, Math.PI / 2, 0); }
          else { chef.corpo.updateMatrixWorld(true); const p0 = chef.corpo.localToWorld(new THREE.Vector3(...mao)); melMao.position.set(p0.x + 0.03, p0.y - 0.05 - 0.6 * cai * cai, p0.z); melMao.rotation.set(0.6 * cai, Math.PI / 2, 0); }
          break;
        }
        case 'fecho': colocar(FECHO, 0.25); chef.maos({ b: { local: [0.5, 1.22, 0.22] } }); break;
        case 'apostila': {
          colocar(FECHO, 0.25);
          chef.maos({ a: u < 1.6 ? { local: [-0.36 + 0.07 * Math.sin(u * 10), 1.42, 0.16] } : null, b: { local: [0.52, 1.18, 0.22] } });
          break;
        }
        default: colocar(POS, 0.15);
      }
    }
  }

  const rotulos = [
    { texto: 'Comida', de: T.quem + 0.4, ate: T.sujo - 0.1, alvo: add3(MEL_CHAO, [0, 0.08, 0]) },
    { texto: 'Chão', de: T.quem + 1.0, ate: T.sujo - 0.1, alvo: add3(MEL_CHAO, [-0.22, 0.0, 0.08]), deslocY: 0 },
    { texto: 'Melancia', de: T.umida + 0.3, ate: T.faz - 0.1, alvo: [PL[0] - 0.45, 0.48, PL[2]] },
    { texto: 'Bala de goma', de: T.umida + 1.0, ate: T.umida + 2.05, alvo: [PL[0] + 0.45, 0.42, PL[2]] },
    ...ordemC.map((tp, k) => ({ texto: tp === 'inox' ? 'Inox' : tp === 'piso' ? 'Piso' : tp === 'madeira' ? 'Madeira' : 'Carpete', de: T.naoE + 0.3 + k * 0.25, ate: T.passou + 0.25, alvo: [C[0] + xsC[k], 0.03, C[2] + 0.3], deslocY: 0.035 * H })),
    { texto: 'Tempo', de: T.maisT + 0.3, ate: T.entao - 0.1, alvo: add3(BAL, [-0.6, 0.85, 0]) },
    { texto: 'Comida e chão', de: T.masA + 0.2, ate: T.entao - 0.1, alvo: add3(BAL, [0.42, 0.85, 0]) },
  ];

  return { camera: cam, atualizar, rotulos };
}
