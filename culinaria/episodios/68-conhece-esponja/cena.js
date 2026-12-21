// Culinária, linha D, Ep. 68: esponja de um mês. 100% 3D, abertura em cena (molde do yakisoba).
// Cena 0 (0 a ATRASO_VOZ s, sem fala): um rapaz genérico lava a louça com a esponja imunda; depois a Cozinheira
// entra e diz a 1ª linha. Os tempos das palavras ganham +ATRASO_VOZ aqui (uma vez); a mixagem atrasa o áudio igual.
// Base: culinaria/base/modelo-curiosidade-cena.js + a cozinha da base (pia em SX); ajudantes dos Eps. 59 a 63.
// Regras: texto fixo no topo; legenda a 80% ("imundo" sem censura); esponja, prato e palha presos à mão até soltar;
// a esponja sai do micro-ondas no pratinho, sem a mão; testa franzida no problema; bloco do aprendizado inteiro.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { clamp, lerp, pop } from 'anim';
import { Nuvem, Faiscas } from './efeitos.js';
import { cozinha, lixeira, xis, check, SX } from './modelos.js';
import { Tela, S, orb, roteiroCamera } from './calmo.js';
import { ceu, salaMacro } from './cenarios.js';
import {
  painel, topoFixo, pilula, blocoAprendi, Verdes, capaApostila, microondas, gotinha,
  Gente, Esponja, pratoRaso, calendarioMes, docCPF, paredePorosa, copo, meioLimao, suporte,
} from './pecas68.js';
import { escreve } from './efeitos.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['imundo', 'cpf', 'semana', 'secar', 'molhada', 'seca', 'aço', 'troca', 'bilhões', 'feder', 'link', 'bio'],
};

export const ATRASO_VOZ = 1.0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    olha: q('Olha'), mesma: q('mesma esponja'), faz: q('faz um'), cpf: q('Essa esponja'), dentro: q('Por dentro'), apto: q('apartamento'),
    certo: q('O certo'), heranca: q('Esponja não'), depois: q('Depois de'), secar: q('deixa secar'), encharcada: q('Encharcada'),
    meio: q('No meio'), nunca: q('Nunca seca'), aco: q('e nunca a'), tira: q('Tira no'), teste: q('Num teste'), spa: q('Mas não'),
    higi: q('Higienizada'), estudo: q('Um estudo'), cinq: q('cinquenta'), molho: q('E não'), feder: q('Começou'), lixo: q('Lixo na'),
    manda: q('Manda'), parabens: q('Parabéns'), como: q('Como cuidar'),
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const BG = { coz: ceu('#fff3df', '#ffe2c4'), m: ceu('#fff4dc', '#fff4dc'), m2: ceu('#eaf6ff', '#eaf6ff') };
  const PIA_Y = 0.866, PIA = [SX, PIA_Y, -0.64];
  const TAMPO = 0.92;
  const XPA = -2.85, XPB = -2.67, XPC = -2.61, XPM = -2.73;
  const mo = microondas(); mo.g.position.set(-1.15, TAMPO, -0.72); scene.add(mo.g);
  const lix = lixeira(); lix.g.scale.setScalar(3); lix.g.position.set(SX - 0.78, 0, -0.12); lix.g.rotation.y = Math.PI; scene.add(lix.g);
  const cal = calendarioMes(); cal.position.set(SX + 0.78, 1.62, -0.985); scene.add(cal);
  const sup = suporte(); sup.position.set(SX - 0.5, TAMPO, -0.78); scene.add(sup);
  const pratoL = pratoRaso(); scene.add(pratoL);                 // prato que o rapaz lava
  const pratinho = pratoRaso(0.08); scene.add(pratinho);         // pratinho do micro-ondas
  const espVelha = new Esponja({ velha: true, seed: 5 }); espVelha.g.scale.setScalar(1.7); scene.add(espVelha.g);
  const espNova = new Esponja({ seed: 2 }); scene.add(espNova.g);
  const espMicro = new Esponja({ seed: 7 }); scene.add(espMicro.g);
  const espSeca = new Esponja({ seed: 9 }); scene.add(espSeca.g);
  const espPoca = new Esponja({ velha: true, seed: 11 }); scene.add(espPoca.g);
  const espSpa = new Esponja({ velha: true, seed: 13 }); scene.add(espSpa.g);
  const espA = new Esponja({ velha: true, seed: 15 }); scene.add(espA.g);
  const espB = new Esponja({ velha: true, seed: 17 }); scene.add(espB.g);
  const espCopo = new Esponja({ velha: true, seed: 19 }); scene.add(espCopo.g);
  const cpf = docCPF(); scene.add(cpf);
  const toalha = malha(new THREE.TorusGeometry(0.03, 0.016, 8, 16), mat('#ffffff', { rugosidade: 0.9 }), [0, 0, 0], [Math.PI / 2, 0, 0]); scene.add(toalha);
  const palha = malha(tremer(new THREE.IcosahedronGeometry(0.04, 2), 0.012, 3), mat('#c9d0d8', { metal: 0.8, rugosidade: 0.35 })); scene.add(palha);
  const faiscas = new Faiscas(scene, 24);
  const fumaca = new Nuvem(scene, 14, '#9a9a9a', { opacidade: 0.75, ordem: 9 });
  const vapor = new Nuvem(scene, 14, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const fedor = new Nuvem(scene, 18, '#b6e35a', { opacidade: 0.75, ordem: 9 });
  const pocaAgua = malha(new THREE.CircleGeometry(0.11, 22).rotateX(-Math.PI / 2), mat('#9aa58a', { rugosidade: 0.1, opacidade: 0.75 })); pocaAgua.castShadow = false; scene.add(pocaAgua);
  const bacFesta = new Verdes(scene, 7);
  const chapeus = [0, 1, 2, 3, 4, 5, 6].map((k) => { const c = malha(new THREE.ConeGeometry(0.008, 0.02, 8), mat(['#ff4d6d', '#2f7fe0', '#ffd23f'][k % 3], { rugosidade: 0.5 })); scene.add(c); return c; });
  const pingos = [0, 1, 2, 3].map(() => { const g = gotinha(0.006); scene.add(g); return g; });
  const bacA = new Verdes(scene, 10), bacB = new Verdes(scene, 10);
  const igual = painel(0.08, 0.06, (x, w, h) => { escreve(x, '=', w / 2, h / 2 + 4, h * 0.9, '#1b1b1b', '#ffffff', 900); }); scene.add(igual);
  const copoS = copo(); copoS.position.set(XPA, TAMPO, -0.62); scene.add(copoS);
  const limao = meioLimao(); limao.position.set(XPB, TAMPO, -0.6); scene.add(limao);
  const X1 = xis(0.08), X2 = xis(0.08), X3 = xis(0.08), X4 = xis(0.08); scene.add(X1, X2, X3, X4);
  const OK1 = check(0.06); scene.add(OK1);

  // macros
  const M1 = [300, 2, 0], M2 = [340, 2, 0], M3 = [380, 2, 0];
  [[M1, '#fff1cf'], [M2, '#fff1cf'], [M3, '#eef6ff']].forEach(([p, c]) => { const s = salaMacro(c); s.position.set(...p); scene.add(s); });
  const par1 = paredePorosa(); par1.position.set(...M1); scene.add(par1);
  const par2 = paredePorosa(); par2.position.set(...M2); scene.add(par2);
  const bacM1 = new Verdes(scene, 18), bacM2 = new Verdes(scene, 18);
  const brilho = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.9, ordem: 9 });
  const cubo = grupo([malha(tremer(new THREE.BoxGeometry(1.4, 1.4, 1.4, 4, 4, 4), 0.05, 4), mat('#e6c443', { rugosidade: 0.95 }))]);
  const furos = new Verdes(scene, 30);
  cubo.position.set(...M3); scene.add(cubo);

  // ---------------------------------------------------------------- personagens
  const chef = (await import('./modelos.js')).Cozinheira;
  const coz1 = new chef(); scene.add(coz1.g);
  const rapaz = new Gente({ camisa: '#4f8fd6', calca: '#3b4a6b', cabelo: '#2b1a10' }); scene.add(rapaz.g);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = topoFixo('A MESMA ESPONJA FAZ UM MÊS'); scene.add(topo);
  const pl0 = pilula('ESPONJA DE 1 MÊS', { fundo: '#ffd23f', larg: 0.8, alt: 0.15 }); scene.add(pl0);
  const plTroca = pilula('TROCA TODA SEMANA', { fundo: '#ffd23f', larg: 0.6 }); scene.add(plTroca);
  const plSecar = pilula('TORCE E DEIXA SECAR', { fundo: '#ffd23f', larg: 0.62 }); scene.add(plSecar);
  const plMolhada = pilula('MOLHADA · 1 MIN', { fundo: '#ffd23f', larg: 0.5 }); scene.add(plMolhada);
  const plSeca = pilula('SECA? NUNCA. AÇO? NUNCA.', { fundo: '#ff8a80', larg: 0.7 }); scene.add(plSeca);
  const plQuente = pilula('SAI QUENTE: TIRA NO PRATINHO', { fundo: '#ffffff', larg: 0.78 }); scene.add(plQuente);
  const plUSDA = pilula('USDA', { fundo: '#ffffff', larg: 0.2, alt: 0.07 }); scene.add(plUSDA);
  const plAlemao = pilula('ESTUDO ALEMÃO, 2017', { fundo: '#ffffff', larg: 0.5, alt: 0.07 }); scene.add(plAlemao);
  const contador = painel(1.0, 0.22, () => {}, 1024, { topo: true }); scene.add(contador);
  let cAtual = -1;
  const setCont = (n) => { if (n === cAtual) return; cAtual = n; contador.userData.ct.redesenhar((x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, h * 0.3); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1b1b1b'; x.stroke(); escreve(x, `${n} BILHÕES / cm³`, w / 2, h / 2 + 4, h * 0.46, '#1b1b1b', null, 900, w * 0.9); }); };
  setCont(2);
  const visor = { at: '' };
  const bloco = blocoAprendi([
    ['TROCA TODA SEMANA', '#e0261b'],
    ['TORCE E DEIXA SECAR', '#1b1b1b'],
    ['1 MIN NO MICRO-ONDAS, SÓ MOLHADA', '#1b1b1b'],
    ['FEDEU? LIXO', '#2f7fe0'],
  ]);
  scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol06.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- posições
  const RAPAZ = [SX, 0, -0.1];                 // na pia, de frente para a pia
  const COZ_LADO = [SX - 1.05, 0, 0.2];      // à esquerda do rapaz, virada para ele (e para a câmera)
  const COZ_PIA = [SX, 0, -0.1];               // na pia (depois que o rapaz sai)
  const RAPAZ_LADO = [SX + 0.78, 0, 0.12];
  const COZ_MO = [-1.15, 0, -0.18];
  const FECHO = [-0.9, 0, 0.55];
  const PL = [SX - 0.48, 1.0, 0.09];          // prato na mão do rapaz (à esquerda dele, longe da cabeça)
  const PRATINHO = [-0.72, TAMPO, -0.62];       // pratinho fora do micro-ondas

  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.95), az + (o.gira ?? 1.5), el + 0.5, fov, ty, tx) };
  };
  const planos = [
    [0, 'abre', 'K', 'coz', P(0, add3(PL, [0, 0.12, 0]), 1.9, -12, 14, { ty: 0.55, empurra: 0.92 })],
    [T.olha, 'imundo', 'K', 'coz', P(T.olha, [SX - 0.7, 1.1, 0.0], 2.6, -10, 8, { ty: 0.5 })],
    [T.mesma, 'imundo2', 'K', 'coz', P(T.mesma, add3(PL, [0.0, 0.18, 0]), 1.2, -12, 10, { ty: 0.5 })],
    [T.faz, 'calend', 'K', 'coz', P(T.faz, [SX + 0.78, 1.6, -0.98], 0.9, 0, 0, { ty: 0.5 })],
    [T.cpf, 'cpf', 'K', 'coz', P(T.cpf, add3(PL, [0.0, 0.17, 0]), 1.15, -8, 8, { ty: 0.52 })],
    [T.dentro, 'm1', 'M1', 'm', P(T.dentro, M1, 5.4, 0, 4, { ty: 0.5, empurra: 0.8 })],
    [T.certo, 'troca', 'K', 'coz', P(T.certo, [SX - 0.65, 0.95, 0.0], 3.1, 0, 8, { ty: 0.5 })],
    [T.depois, 'torce', 'K', 'coz', P(T.depois, [SX - 0.45, 1.1, -0.35], 2.1, 55, 8, { ty: 0.5 })],
    [T.secar, 'suporte', 'K', 'coz', P(T.secar, add3(sup.position.toArray(), [0, 0.05, 0]), 0.6, 25, 30, { ty: 0.5 })],
    [T.encharcada, 'festa', 'K', 'coz', P(T.encharcada, add3(PIA, [0, 0.03, 0]), 0.55, 20, 55, { ty: 0.5 })],
    [T.meio, 'micro', 'K', 'coz', P(T.meio, [-1.15, 1.1, -0.4], 2.5, 38, 10, { ty: 0.5 })],
    [T.nunca, 'seca', 'K', 'coz', P(T.nunca, add3(mo.g.position.toArray(), [-0.06, 0.1, 0.05]), 0.95, 12, 14, { ty: 0.5 })],
    [T.aco, 'aco', 'K', 'coz', P(T.aco, add3(mo.g.position.toArray(), [-0.06, 0.1, 0.05]), 0.95, 12, 14, { ty: 0.5 })],
    [T.tira, 'pratinho', 'K', 'coz', P(T.tira, add3(PRATINHO, [0, 0.05, 0]), 0.75, 20, 32, { ty: 0.52 })],
    [T.teste, 'm2', 'M2', 'm2', P(T.teste, M2, 5.0, 0, 4, { ty: 0.5, empurra: 0.9 })],
    [T.spa, 'spa', 'K', 'coz', P(T.spa, [-2.7600000000000002, TAMPO + 0.06, -0.62], 0.75, 0, 22, { ty: 0.55 })],
    [T.higi, 'iguais', 'K', 'coz', P(T.higi, [-2.73, TAMPO + 0.1, -0.62], 1.25, 0, 18, { ty: 0.55 })],
    [T.estudo, 'm3', 'M3', 'm2', P(T.estudo, M3, 4.4, 0, 8, { ty: 0.55, empurra: 0.9 })],
    [T.molho, 'molho', 'K', 'coz', P(T.molho, [-2.7600000000000002, TAMPO + 0.06, -0.61], 1.0, 0, 20, { ty: 0.55 })],
    [T.feder, 'fede', 'K', 'coz', P(T.feder, [SX - 0.6, 0.95, -0.1], 2.3, 5, 8, { ty: 0.5 })],
    [T.manda, 'manda', 'K', 'coz', P(T.manda, [SX - 0.3, 1.0, 0.0], 2.8, 10, 6, { ty: 0.5 })],
    [T.parabens, 'fecho', 'K', 'coz', P(T.parabens, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3 })],
    [T.como, 'apostila', 'K', 'coz', P(T.como, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3, empurra: 0.97 })],
  ];
  const cam = roteiroCamera(planos.map((p) => p[4]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  const alegre = (c) => { c.expressao('feliz'); c.cab.olhoD.visible = true; c.cab.piscaD.visible = false; };
  const franze = (c) => { c.expressao('meh'); const h = c.cab; h.sobE.rotation.z = 0.22; h.sobD.rotation.z = -0.22; h.sobE.position.y = 0.19; h.sobD.position.y = 0.19; h.olhoE.scale.y = h.olhoD.scale.y = 0.8; };
  const colocar = (c, p, rot) => { c.g.visible = true; c.g.position.set(...p); c.g.rotation.set(0, rot, 0); c.andar(0, 0); c.cab.g.rotation.set(0, 0, 0); c.g.updateMatrixWorld(true); };
  const naMao = (esp, c, i, dy = -0.022) => { const m = c.mao(i); esp.g.visible = true; esp.g.position.set(m.x, m.y + dy, m.z); esp.g.rotation.set(0, c.g.rotation.y, 0); };
  /** O rapaz esfregando o prato na pia (esponja e prato presos às mãos). */
  const ROT_R = -0.64, POS_R = [SX - 0.3, 0, -0.15];
  const esfrega = (t, esp) => {
    colocar(rapaz, POS_R, ROT_R);
    rapaz.cab.g.rotation.x = 0.32;
    const a = t * 9;
    const sc = [0.04 + 0.03 * Math.cos(a), 1.035, 0.27 + 0.015 * Math.sin(a)];
    rapaz.maos({ a: { local: [-0.11, 0.99, 0.3] }, b: { local: sc } });
    rapaz.corpo.updateMatrixWorld(true);
    pratoL.visible = true; pratoL.position.copy(rapaz.corpo.localToWorld(new THREE.Vector3(0, 0.975, 0.31))); pratoL.rotation.set(-0.3, ROT_R, 0, 'YXZ');
    esp.g.visible = true; esp.g.position.copy(rapaz.corpo.localToWorld(new THREE.Vector3(sc[0], 0.99, 0.35))); esp.g.rotation.set(-0.3, ROT_R, 0, 'YXZ');
  };
  const ic = (obj, p, t0, t) => { const k = pop(t, t0, 0.3); obj.visible = t > t0 && k > 0.01; obj.position.set(...p); obj.scale.setScalar(Math.max(0.001, k)); obj.quaternion.copy(tela.q); };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, nome, cena, bg] = planos[i];
    scene.background = BG[bg];
    focarSombra(cena === 'K' ? [SX + 0.3, 0.8, -0.5] : [M1[0], 0.8, 0]);
    const u = t - cut;

    // ---------------- tela
    tela.pin(topo, 0.5, 0.072, 0.9, topo.userData.larg, 0.4);
    const k0 = t < 1.7 ? 1 : 1 - S(t, 1.7, 1.95);
    pl0.visible = k0 > 0.01; if (pl0.visible) tela.pin(pl0, 0.5, 0.42, 0.8, pl0.userData.larg, 0.4, k0);
    tela.janela(plTroca, t, T.certo + 0.4, T.depois - 0.05, 0.5, 0.2, 0.6, plTroca.userData.larg, 0.4);
    tela.janela(plSecar, t, T.depois + 0.4, T.encharcada - 0.05, 0.5, 0.2, 0.62, plSecar.userData.larg, 0.4);
    tela.janela(plMolhada, t, T.meio + 0.6, T.nunca - 0.05, 0.5, 0.2, 0.5, plMolhada.userData.larg, 0.4);
    tela.janela(plSeca, t, T.nunca + 0.3, T.tira - 0.05, 0.5, 0.2, 0.7, plSeca.userData.larg, 0.4);
    tela.janela(plQuente, t, T.tira + 0.2, T.teste - 0.05, 0.5, 0.2, 0.78, plQuente.userData.larg, 0.4);
    tela.janela(plUSDA, t, T.teste + 0.3, T.spa - 0.05, 0.5, 0.18, 0.2, plUSDA.userData.larg, 0.4);
    tela.janela(plAlemao, t, T.estudo + 0.2, T.molho - 0.05, 0.5, 0.18, 0.5, plAlemao.userData.larg, 0.4);
    const kct = tela.janela(contador, t, T.cinq - 0.2, T.molho - 0.05, 0.5, 0.25, 0.75, contador.userData.larg, 0.4);
    if (kct > 0) setCont(Math.max(2, Math.round(54 * S(t, T.cinq - 0.1, T.cinq + 1.6))));
    const kb = t < T.parabens ? 0 : t < T.como + 0.2 ? Math.min(1, pop(t, T.parabens, 0.35)) : 1 - S(t, T.como + 0.2, T.como + 0.45);
    bloco.visible = kb > 0.002;
    if (bloco.visible) tela.pin(bloco, 0.56, 0.36, 0.84, bloco.userData.larg, 0.4, kb);
    const kc = t < T.como + 0.3 ? 0 : pop(t, T.como + 0.3, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.72, 0.42 + 0.006 * Math.sin(t * 2.5), 0.4, capa.userData.larg, 0.4, kc * (1 + 0.015 * Math.sin(t * 3.1)));

    // ---------------- esconde tudo o que é por cena
    for (const e of [espVelha, espNova, espMicro, espSeca, espPoca, espSpa, espA, espB, espCopo]) e.g.visible = false;
    pratoL.visible = pratinho.visible = cpf.visible = toalha.visible = palha.visible = pocaAgua.visible = igual.visible = false;
    copoS.visible = limao.visible = nome === 'molho';
    for (const x of [X1, X2, X3, X4, OK1]) x.visible = false;
    chapeus.forEach((ch) => { ch.visible = false; });
    pingos.forEach((g) => { g.visible = false; });
    lix.tampa.rotation.z = 0;
    mo.set('0:00');
    mo.vidro.visible = !(nome === 'micro' || nome === 'seca' || nome === 'aco');

    // ---------------- macros
    const m1 = cena === 'M1';
    const bur = par1.userData.buracos;
    bacM1.set(t, M1, 0.001, 0.0, 0);
    if (m1) {
      // bactérias morando nos buracos (uma por buraco), balançando
      for (let k = 0; k < 18; k++) {
        const b = bur[k];
        const s = 0.16 * S(u, 0.1 + k * 0.05, 0.4 + k * 0.05);
        if (s < 0.003) { bacM1.m.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0)); continue; }
        bacM1.m.setMatrixAt(k, new THREE.Matrix4().compose(new THREE.Vector3(M1[0] + b[0], M1[1] + b[1] + 0.03 * Math.sin(t * 3 + k), M1[2] + b[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3 * Math.sin(t + k), k, 0)), new THREE.Vector3(s, s * 0.85, s)));
      }
      bacM1.m.instanceMatrix.needsUpdate = true;
    }
    const m2 = cena === 'M2';
    const some = m2 ? S(u, 1.2, 2.6) : 0;
    bacM2.set(t, add3(M2, [0, 0, 0.2]), 2.4, 0.18, m2 ? 1 - some : 0);
    brilho.set(add3(M2, [0, -1.2, 0.3]), m2 ? Math.max(0, Math.sin(Math.PI * clamp((u - 1.0) / 1.8))) : 0, t, { alt: 2.5, abertura: 2.2, vel: 0.5, tam: 0.18 });
    const m3 = cena === 'M3';
    cubo.rotation.set(0.35, t * 0.5, 0.1);
    furos.set(t, M3, 0.6, 0.12, m3 ? 1 : 0);

    // ---------------- personagens
    coz1.g.visible = rapaz.g.visible = false;
    alegre(coz1); alegre(rapaz);
    if (cena === 'K') {
      switch (nome) {
        case 'abre': case 'imundo2': case 'cpf': {
          esfrega(t, espVelha);
          if (nome === 'cpf') { cpf.visible = true; const p = espVelha.g.position; cpf.position.set(p.x - 0.01, p.y + 0.035, p.z - 0.075); cpf.quaternion.copy(tela.q); }
          break;
        }
        case 'imundo': {
          esfrega(t, espVelha);
          rapaz.cab.g.rotation.set(0.1, 0.35 * S(u, 1.0, 1.6), 0);
          // a Cozinheira entra pela esquerda e para ao lado dele
          const k = S(u, 0, 0.9);
          colocar(coz1, [lerp(SX - 1.4, COZ_LADO[0], k), 0, COZ_LADO[2]], Math.PI / 2 - 0.5);
          coz1.andar(k < 0.98 ? t * 9 : 0, k < 0.98 ? 0.5 : 0);
          franze(coz1);
          coz1.cab.g.rotation.set(0.15, 0.2, 0);
          coz1.maos({ b: { local: [0.42, 1.12, 0.3] } });
          break;
        }
        case 'calend': break;
        case 'troca': {
          // o rapaz joga a velha no lixo; a Cozinheira mostra a nova
          colocar(rapaz, [SX - 0.4, 0, -0.05], -1.3);
          const solta = 1.1, cai = clamp((u - solta) / 0.35);
          lix.tampa.rotation.z = 1.3 * S(u, 0.6, 0.9) * (1 - S(u, 2.4, 2.8));
          const boca = add3(lix.g.position.toArray(), [0, 0.5, 0]);
          if (u < solta) { const k = S(u, 0.1, solta); const alvo = [lerp(PL[0], boca[0] + 0.05, k), lerp(PL[1], boca[1] + 0.15, k), lerp(PL[2], boca[2], k)]; rapaz.maos({ qualquer: { mundo: alvo } }); const m = rapaz.mao(rapaz.mao(0).distanceTo(new THREE.Vector3(...alvo)) < rapaz.mao(1).distanceTo(new THREE.Vector3(...alvo)) ? 0 : 1); espVelha.g.visible = true; espVelha.g.position.set(m.x, m.y - 0.03, m.z); }
          else if (cai < 1) { espVelha.g.visible = true; espVelha.g.position.set(boca[0] + 0.05, boca[1] + 0.12 - 0.5 * cai * cai, boca[2]); rapaz.maos({}); }
          else rapaz.maos({});
          colocar(coz1, COZ_LADO, 0.55);
          coz1.maos({ b: { local: [0.3, 1.08 + 0.02 * Math.sin(t * 4), 0.34] } });
          naMao(espNova, coz1, 1, -0.02);
          break;
        }
        case 'torce': {
          colocar(coz1, [SX - 0.62, 0, -0.38], Math.PI / 2);
          coz1.cab.g.rotation.x = 0.3;
          const k = Math.max(0, Math.sin(u * 5)) * S(u, 0.2, 0.5);
          const p = [SX - 0.25, 1.0, -0.4];
          espNova.g.visible = true; espNova.g.position.set(...p); espNova.g.rotation.set(0, Math.PI, 0); espNova.aperta(k);
          coz1.maos({ a: { mundo: [p[0], p[1] + 0.02, p[2] - 0.045] }, b: { mundo: [p[0], p[1] + 0.02, p[2] + 0.045] } });
          pingos.forEach((g, n) => { const f = (u * 1.5 + n / 4) % 1; g.visible = k > 0.2; g.position.set(p[0] - 0.03 + 0.02 * n, p[1] - 0.25 * f, p[2] + 0.01); });
          break;
        }
        case 'suporte': {
          espNova.aperta(0);
          espNova.g.visible = true; espNova.g.position.copy(sup.position).add(new THREE.Vector3(0, 0.023, 0)); espNova.g.rotation.set(0, 0.2, 0);
          ic(OK1, add3(sup.position.toArray(), [0.1, 0.12, 0.05]), T.secar + 0.6, t);
          break;
        }
        case 'festa': {
          pocaAgua.visible = true; pocaAgua.position.set(PIA[0], PIA_Y + 0.002, PIA[2]);
          espPoca.g.visible = true; espPoca.g.position.set(PIA[0], PIA_Y, PIA[2]); espPoca.g.rotation.set(0, 0.4, 0);
          chapeus.forEach((ch, k) => { const a = k * 0.9 + t * 1.3; ch.visible = true; ch.position.set(PIA[0] + 0.06 * Math.cos(a), PIA_Y + 0.07 + 0.012 * Math.abs(Math.sin(t * 6 + k)), PIA[2] + 0.04 * Math.sin(a)); });
          bacFesta.set(t, add3(PIA, [0, 0.055, 0]), 0.0, 0.0, 0);
          for (let k = 0; k < 7; k++) { const a = k * 0.9 + t * 1.3; bacFesta.m.setMatrixAt(k, new THREE.Matrix4().compose(new THREE.Vector3(PIA[0] + 0.06 * Math.cos(a), PIA_Y + 0.052 + 0.012 * Math.abs(Math.sin(t * 6 + k)), PIA[2] + 0.04 * Math.sin(a)), new THREE.Quaternion(), new THREE.Vector3(0.012, 0.012, 0.012))); }
          bacFesta.m.instanceMatrix.needsUpdate = true;
          ic(X1, add3(PIA, [0.12, 0.12, 0.05]), T.encharcada + 1.2, t);
          break;
        }
        case 'micro': {
          colocar(coz1, COZ_MO, Math.PI);
          coz1.cab.g.rotation.x = 0.2;
          mo.g.updateMatrixWorld(true);
          const bt = mo.g.localToWorld(new THREE.Vector3(...mo.botao)).toArray();
          const k = S(u, 0.3, 0.8) * (1 - S(u, 1.3, 1.8));
          coz1.maos({ qualquer: { mundo: [bt[0], bt[1], bt[2] + 0.12 * (1 - k)] } });
          const pm = mo.g.localToWorld(new THREE.Vector3(...mo.prato));
          pratinho.visible = true; pratinho.position.copy(pm);
          espMicro.g.visible = true; espMicro.g.position.set(pm.x, pm.y + 0.009, pm.z);
          const s = Math.max(0, 60 - Math.floor(60 * S(u, 0.9, 3.2)));
          mo.set(u < 0.9 ? '1:00' : `0:${String(s).padStart(2, '0')}`);
          break;
        }
        case 'seca': case 'aco': {
          mo.g.updateMatrixWorld(true);
          const pm = mo.g.localToWorld(new THREE.Vector3(...mo.prato));
          pratinho.visible = true; pratinho.position.copy(pm);
          if (nome === 'seca') {
            espSeca.g.visible = true; espSeca.g.position.set(pm.x, pm.y + 0.009, pm.z); espSeca.suja(0.25 * S(u, 0.2, 1.2));
            fumaca.set([pm.x, pm.y + 0.05, pm.z], S(u, 0.3, 0.8), t, { alt: 0.14, abertura: 0.03, vel: 0.6, tam: 0.02 });
            ic(X2, [pm.x + 0.1, pm.y + 0.12, pm.z + 0.2], T.nunca + 1.0, t);
          } else {
            palha.visible = true; palha.position.set(pm.x, pm.y + 0.04, pm.z);
            faiscas.set((k) => [pm.x + 0.04 * Math.cos(k * 2.4), pm.y + 0.04 + 0.03 * Math.sin(k * 1.7), pm.z + 0.03 * Math.sin(k * 2.4)], 1, t, tela.q, 0.012);
            ic(X3, [pm.x + 0.1, pm.y + 0.12, pm.z + 0.2], T.aco + 0.6, t);
          }
          mo.set('1:00');
          break;
        }
        case 'pratinho': {
          pratinho.visible = true; pratinho.position.set(...PRATINHO);
          espMicro.g.visible = true; espMicro.g.position.set(PRATINHO[0], PRATINHO[1] + 0.009, PRATINHO[2]);
          vapor.set(add3(PRATINHO, [0, 0.05, 0]), 1, t, { alt: 0.2, abertura: 0.03, vel: 0.5, tam: 0.018 });
          break;
        }
        case 'spa': {
          espSpa.g.visible = true; espSpa.g.position.set(XPA, TAMPO, -0.62); espSpa.g.rotation.set(0, 0.2, 0);
          toalha.visible = true; toalha.position.set(XPA, TAMPO + 0.06, -0.62);
          espNova.g.visible = true; espNova.aperta(0); espNova.g.position.set(XPB, TAMPO, -0.6); espNova.g.rotation.set(0, -0.2, 0);
          break;
        }
        case 'iguais': {
          espA.g.visible = espB.g.visible = true;
          espA.g.position.set(XPA, TAMPO, -0.62); espB.g.position.set(XPC, TAMPO, -0.62);
          igual.visible = true; igual.position.set(XPM, TAMPO + 0.08, -0.6); igual.quaternion.copy(tela.q);
          break;
        }
        case 'molho': {
          espCopo.g.visible = true; espCopo.g.position.set(XPA, TAMPO + 0.05, -0.62); espCopo.g.rotation.set(0, 0, 1.2);
          ic(X4, [XPM, TAMPO + 0.2, -0.55], T.molho + 1.6, t);
          break;
        }
        case 'fede': {
          colocar(coz1, [SX - 0.4, 0, -0.1], -0.35);
          franze(coz1);
          colocar(rapaz, RAPAZ_LADO, -0.5);
          rapaz.expressao('meh');
          const boca = add3(lix.g.position.toArray(), [0, 0.5, 0]);
          const solta = T.lixo + 0.5 - cut, cai = clamp((u - solta) / 0.35);
          lix.tampa.rotation.z = 1.3 * S(u, solta - 0.5, solta - 0.2);
          coz1.maos({ b: { local: [0.04, 1.26, 0.22] }, a: u < solta ? { mundo: add3(boca, [0.12, 0.15, 0.05]) } : { local: [-0.25, 0.9, 0.3] } });
          if (u < solta) { const m = coz1.mao(0); espVelha.g.visible = true; espVelha.g.position.set(m.x, m.y - 0.03, m.z); fedor.set([m.x, m.y + 0.02, m.z], 1, t, { alt: 0.3, abertura: 0.05, vel: 0.5, tam: 0.03 }); }
          else if (cai < 1) { espVelha.g.visible = true; espVelha.g.position.set(boca[0] + 0.06, boca[1] + 0.12 - 0.5 * cai * cai, boca[2] + 0.05); fedor.set([0, 0, 0], 0, t); }
          else fedor.set([0, 0, 0], 0, t);
          break;
        }
        case 'manda': {
          colocar(coz1, [SX - 0.45, 0, 0.05], 0.3);
          coz1.maos({ b: { local: [0.3, 1.1, 0.42] } });
          colocar(rapaz, [SX + 0.35, 0, 0.0], -0.3);
          rapaz.expressao('meh');
          rapaz.maos({ a: { local: [-0.36 + 0.06 * Math.sin(t * 8), 1.35, 0.16] } });
          break;
        }
        case 'fecho': colocar(coz1, FECHO, 0.25); coz1.maos({ b: { local: [0.5, 1.22, 0.22] } }); break;
        case 'apostila': {
          colocar(coz1, FECHO, 0.25);
          coz1.maos({ a: { local: [-0.36 + 0.07 * Math.sin(u * 8), 1.42, 0.16] }, b: { local: [0.52, 1.18 + 0.02 * Math.sin(u * 3), 0.22] } });
          coz1.cab.g.rotation.z = 0.06 * Math.sin(u * 2.2);
          break;
        }
        default: break;
      }
    }
    if (nome !== 'fede') fedor.set([0, 0, 0], 0, t);
    if (nome !== 'seca') fumaca.set([0, 0, 0], 0, t);
    if (nome !== 'pratinho') vapor.set([0, 0, 0], 0, t);
    if (nome !== 'aco') faiscas.set(() => [0, -10, 0], 0, t, tela.q);
    if (nome !== 'festa') bacFesta.set(t, [0, -10, 0], 0, 0, 0);
    if (nome !== 'iguais') { bacA.set(t, [0, -10, 0], 0, 0, 0); bacB.set(t, [0, -10, 0], 0, 0, 0); }
    else { bacA.set(t, [XPA, TAMPO + 0.09, -0.6], 0.05, 0.012, 1); bacB.set(t, [XPC, TAMPO + 0.09, -0.6], 0.05, 0.012, 1); }
  }

  return { camera: cam, atualizar, rotulos: [
    { texto: 'Apartamento de bactéria', de: T.apto, ate: T.certo - 0.4, alvo: [M1[0], M1[1] + 1.4, M1[2]], deslocY: 0 },
    { texto: 'Higienizada', de: T.higi + 0.2, ate: T.estudo - 0.1, alvo: [XPA, TAMPO + 0.16, -0.62] },
    { texto: 'Sem higienizar', de: T.higi + 0.5, ate: T.estudo - 0.1, alvo: [XPC, TAMPO + 0.16, -0.62], deslocY: -0.08 * H },
    { texto: 'Água sanitária', de: T.molho + 0.4, ate: T.feder - 0.1, alvo: [XPA, TAMPO + 0.13, -0.62] },
    { texto: 'Limão', de: T.molho + 0.9, ate: T.feder - 0.1, alvo: [XPB, TAMPO + 0.08, -0.6], deslocY: -0.08 * H },
  ] };
}
