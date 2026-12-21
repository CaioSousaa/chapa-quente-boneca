// Culinária, Ep. 57: taco de carne (linha A, receita). Vídeo 100% 3D.
// Pedidos do usuário: a Cozinheira caracterizada o vídeo inteiro (sombrero preto com faixa e cordão dourados,
// bigode falso); 0 a 3,0 s ela dança (rebola) ao som da música do usuário, sem fala; em 3,0 s para, a câmera
// chega perto, ela abre os braços e acena "hola", e a voz entra. Regras de 17/11 e 18/11: sem moldura/inset,
// a Cozinheira só onde conta, closes de ação limpos, legenda a 80% (o motor mascara "porra" como "p*rra"),
// fecho com a capa do Vol. 02 no lado oposto ao dela, sem preço. Os tempos das palavras ganham +3,0 s aqui
// (uma vez só); a voz é atrasada 3,0 s na mixagem final, com a música do usuário de 0 a 3,0 s.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem, Jato } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, SX } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, Frigideira55, tigela } from './pecas55.js';
import { capaApostila } from './pecas56.js';
import { fantasia, Tortilha, PecaCarne, tiraErrada, Tiras, TiraPartida, pinca, pacote, panoDobrado, picados, limao, danca, rebola, caixaSom, banqueta, Notas, COR } from './pecas57.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['rachou', 'aguada', 'sem', 'parte', 'crua', 'link', 'bio'],
};

export const ATRASO_VOZ = 3.0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([-0.4, 0.95, 0.6]);
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    hola: q('Hola'), hoje: q('Hoje'), bora: q('Bora'), mas1: q('Mas tu dobrou'), fria: q('fria'), pacote: q('pacote'), rachou: q('Rachou'), dobra: q('na dobra'),
    entao1: q('Então aquece'), seca: q('seca'), segundos: q('segundos'), lado: q('por lado'), guarda: q('Guarda'), pano: q('pano'), macia: q('macia'),
    milho: q('A de milho'), classica: q('clássica'), trigo: q('a de trigo'), galho: q('galho'),
    fraldinha: q('Fraldinha'), tiras: q('em tiras'), contra: q('contra a fibra'), fibra: q('fibra'),
    tabua: q('Tábua'), crua: q('carne crua'), longe: q('longe'), coentro: q('coentro'),
    lava: q('Lava'), carneNao: q('e a carne'), seLava: q('se lava'),
    mas2: q('Mas tu jogou'), vez: q('de uma vez'), soltou: q('Soltou'), cinza: q('cinza'), porra: q('porra'),
    entao2: q('Então: frigideira'), quente: q('bem quente'), cabo: q('cabo'), pouca: q('pouca'),
    sal: q('Sal'), deixa: q('deixa quieta'), dourar: q('dourar'),
    parte: q('Parte'), semCrua: q('sem parte'), vermelho: q('vermelho'), sangue: q('sangue'),
    monta: q('Monta'), cebola: q('cebola', 2), coentro2: q('coentro', 2), tomate: q('tomate'), gotas: q('gotas'),
    parabens: q('Parabéns'), agora: q('Agora'), tem: q('Tem mais'), apostila: q('apostila'), link: q('Link'),
  };
  const FIMVOZ = tempos.palavras[tempos.palavras.length - 1].fim;
  const B = {
    s2: ATRASO_VOZ, s3: T.bora - 0.12, s4: T.mas1 - 0.12, s5: T.rachou - 0.12, s6: T.entao1 - 0.12, s7: T.guarda - 0.12, s8: T.milho - 0.12,
    s9: T.fraldinha - 0.12, s10: T.tabua - 0.12, s11: T.lava - 0.12, s12: T.mas2 - 0.12, s13: T.soltou - 0.12, s13b: T.cinza + 0.25,
    s14: T.entao2 - 0.12, s15: T.sal - 0.12, s16: T.parte - 0.12, s17: T.monta - 0.12, s18: T.parabens - 0.12, s19: T.tem - 0.12,
  };

  // ---------------------------------------------------------------- mundo
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const W0 = [-0.95, TOPO, 0.75];
  const tab = tabua(0.3, 0.28); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const W2 = [-0.58, TOPO, 0.78];
  const tab2 = tabua(0.26, 0.24); tab2.position.set(...W2); scene.add(tab2);
  tab2.children[0].material = mat('#7cc46b', { rugosidade: 0.7 });
  const WD2 = add3(W2, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); chef.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(chef.g);
  fantasia(chef);
  const CH = [-0.4, 0, 0.2];
  // abertura: ela dança na frente do balcão, com a caixinha de som numa banqueta à direita
  const CHF = [-0.55, 0, 1.9], ROT0 = Math.PI - 0.38;
  const banq = banqueta(); banq.scale.setScalar(1.3); banq.position.set(0.25, 0, 2.0); scene.add(banq);
  const som = caixaSom(); som.scale.setScalar(1.3); som.position.set(0.25, 0.48 * 1.3, 2.0); som.rotation.y = -0.25; scene.add(som);
  const notas = new Notas(scene, 8);

  const frig = new Frigideira55(); frig.g.position.set(...PZ); scene.add(frig.g);
  const tort = new Tortilha(0.09); scene.add(tort.g);
  const tort2 = new Tortilha(0.09); scene.add(tort2.g);
  const tacoMao = new Tortilha(0.075); scene.add(tacoMao.g);
  const carne = new PecaCarne(); scene.add(carne.g);
  const errada = tiraErrada(); scene.add(errada);
  const tiras = new Tiras(scene, 28);
  const tirasTaco = new Tiras(scene, 10);
  const partida = new TiraPartida(); scene.add(partida.g);
  const pc = pinca(); scene.add(pc);
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const pkM = pacote('milho'), pkT = pacote('trigo'); scene.add(pkM, pkT);
  const pkFrio = pacote('milho'); scene.add(pkFrio);
  const pano = panoDobrado(); scene.add(pano);
  const lim = limao(); scene.add(lim);
  const peCarne = new PecaCarne(0.1, 0.02, 0.06, 4).g; scene.add(peCarne);
  const bowlC = tigela('#e9eef2'); bowlC.scale.setScalar(1.2); scene.add(bowlC);
  const cebolaP = picados(scene, COR.cebola, 26), coentroP = picados(scene, COR.coentro, 26, true), tomateP = picados(scene, COR.tomate, 22);
  const cebolaT = picados(scene, COR.cebola, 14), coentroT = picados(scene, COR.coentro, 14, true);
  const sal = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 40, { jit: 0.05 });
  const gotas = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#d8f0a8', { rugosidade: 0.1 }), 8, { jit: 0.03 });
  const agua = new Jato(scene, '#9fd8f5');
  const espuma = new Nuvem(scene, 14, '#ffffff', { opacidade: 0.9, ordem: 9 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plTabua = pilula('TÁBUA SEPARADA', { fundo: '#ffd23f', larg: 0.74 });
  scene.add(plTabua);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol02.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.02, 0]);
  const MEIO = (t, x = -0.4, d = 4.2, o = {}) => P(t, [x, 1.38, 0.5], d, 0, 5, { ty: 0.5, ...o });
  const closeTab = (t, c = WD) => P(t, add3(c, [0, 0, 0.01]), 0.75, 0, 58, { ty: 0.45, empurra: 0.97 });
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 0.85, 0, o.el ?? 42, { ty: 0.45, empurra: o.empurra ?? 0.96 });
  const PIA = [SX, 1.0, -0.62];
  globalThis.__diagBraco = true; chef.nome = 'cozinheira';
  const cam = roteiroCamera([
    P(0, [-0.25, 1.15, 1.95], 5.2, 10, 6, { ty: 0.5, empurra: 0.96, gira: -3 }),
    P(B.s2, [-0.55, 1.45, 2.05], 4.0, 0, 4, { ty: 0.5, voo: 0.7, empurra: 0.95 }),
    closeTab(B.s3), closeTab(B.s4), P(B.s5, add3(WD, [0, 0.012, 0.02]), 0.42, 0, 28, { ty: 0.45, empurra: 0.95 }),
    closePan(B.s6), closeTab(B.s7),
    MEIO(B.s8, -0.4, 3.85),
    closeTab(B.s9),
    P(B.s10, [-0.77, TOPO, 0.77], 1.7, 0, 55, { ty: 0.45, empurra: 0.97 }),
    P(B.s11, add3(PIA, [0.1, 0.0, 0.02]), 0.95, 80, 30, { ty: 0.45, empurra: 0.97 }),
    closePan(B.s12, { d: 0.8 }), closePan(B.s13, { d: 0.75, el: 46 }),
    MEIO(B.s13b, -0.4, 3.6),
    MEIO(B.s14, -0.25, 3.6),
    closePan(B.s15, { d: 0.75, el: 48 }),
    P(B.s16, add3(PZ, [0, 0.03, 0.02]), 0.62, 0, 40, { ty: 0.5, empurra: 0.95 }),
    closeTab(B.s17),
    MEIO(B.s18, -0.4, 3.85),
    P(B.s19, [-0.4, 1.4, 0.5], 5.0, 0, 5, { ty: 0.5, tx: 0.35, empurra: 0.97 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pose = (pos, rot) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.g.updateMatrixWorld(true); chef.andar(0, 0); chef.corpo.rotation.set(0, 0, 0); chef.corpo.position.x = 0; chef.pernas.forEach((p) => (p.rotation.z = 0)); };
  const todosEsc = () => { pkM.scale.setScalar(1); pkT.scale.setScalar(1); partida.g.scale.setScalar(1); };
  const todos = [tab, tab2, frig.g, tort.g, tort2.g, tacoMao.g, carne.g, errada, partida.g, pc, faca, pkM, pkT, pkFrio, pano, lim, peCarne, bowlC, X1, OK1];
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  const CHT = [-0.95, 0, 0.2];   // na frente da tábua
  const V2 = new THREE.Vector3();
  /** ponto de pega do objeto no mundo, com a pose atual do objeto */
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  /** move o objeto para o ponto de pega cair na mão i JÁ RESOLVIDA */
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  /** nos closes de mão o corpo fica fora do quadro: some tronco, cabeça e pernas; ficam os braços */
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const topoPano = pano.children[1];
  const segura = (obj, A, maoI) => { const m = chef.mao(maoI); const d = m.clone().sub(new THREE.Vector3(...A)).normalize(); obj.position.set(...A); obj.quaternion.setFromUnitVectors(UPV, d); };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    globalThis.__t = t;
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    todosEsc();
    tab.visible = true; tab2.visible = true;
    tort.g.scale.setScalar(1); tort2.g.scale.setScalar(1); carne.g.scale.setScalar(1); errada.scale.set(1, 1, 1);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    tiras.set([0, 0, 0], 'monte', COR.crua, 0); tirasTaco.set([0, 0, 0], 'taco', COR.dourada, 0);
    for (const p of [cebolaP, coentroP, tomateP, cebolaT, coentroT]) p.set(t, [0, 0, 0], [0, 0], 1e9, 1e9, 0.01, false);
    sal.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003); gotas.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.004);
    agua.set([0, 0, 0], [0, 0, 0], 0.01, 0, t);
    espuma.set([0, 0, 0], 0, t); vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    frig.g.position.set(...PZ); frig.g.visible = true; frig.setCabo(t < B.s14 ? Math.PI : Math.PI + 1.0);
    frig.setOleo(0); frig.setBolhas(t, []); frig.mOleo.color.set('#f2c43a'); frig.mOleo.opacity = 0.62;
    chef.g.visible = false; chef.expressao('feliz');
    let pos = CH, rot = 0, ma = null, mb = null, olhar = null, depois = null, comChef = false, corpoDanca = null, maoEsc = 0.72, semCorpo = false;
    bowlC.rotation.set(0, 0, 0);

    if (t < B.s3) {
      comChef = true;
      pos = CHF;
      if (t < B.s2) {
        // ============ 0 a 3,0 s (música do usuário): ela rebola de costas/3-4, fora do balcão, ao lado da caixinha de som
        rot = ROT0;
        corpoDanca = (u) => rebola(chef, u, 1);
        chef.expressao('feliz');
        olhar = c.pos;
      } else {
        // ============ 3,0 s: para, vira para a câmera (que avança), abre os braços e acena "hola"
        const para = 1 - S(t, B.s2, B.s2 + 0.3);
        rot = ROT0 * (1 - S(t, B.s2, B.s2 + 0.6));
        corpoDanca = (u) => rebola(chef, u, para);
        const abre = S(t, B.s2 + 0.25, B.s2 + 0.85);
        const acena = t > B.s2 + 0.6 ? Math.sin((t - B.s2 - 0.6) * 12) * S(t, B.s2 + 0.6, B.s2 + 0.9) : 0;
        const ra = rebola(chef, t, para);
        ma = { local: mix3(ra.a.local, [-0.5, 1.36, 0.22], abre) };
        mb = { local: mix3(ra.b.local, [0.5 + 0.04 * acena, 1.4, 0.22 - 0.03 * acena], abre) };
        chef.expressao('feliz');
        olhar = c.pos;
      }
    } else if (t < B.s4) {
      // ============ Bora de taco macio: a tortilha macia dobra em volta das tiras, com vapor
      tort.g.visible = true; tort.g.position.set(...WD); tort.g.rotation.set(0, 0, 0);
      tiras.set(add3(WD, [0, 0.003, 0.035]), 'taco', COR.dourada, 8, null, 0.09);
      const dob = S(t, B.s3 + 0.2, B.s3 + 1.5);
      tort.aplicar({ dobra: 0.92 * dob, alt: 0.016, quente: 1 });
      vapor.set(add3(WD, [0, 0.03, 0.02]), 0.8, t, { alt: 0.2, abertura: 0.04, vel: 0.5, tam: 0.02 });
      // a mão direita levanta a borda de perto e dobra por cima das tiras
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true;
      tort.g.updateMatrixWorld(true);
      const borda = add3(tort.cima.localToWorld(V2.set(0, 0.004, -tort.R * 0.9)).toArray(), [0, 0.014, 0]);
      mb = { mundo: mix3(add3(borda, [0.03, 0.06, -0.26]), borda, S(t, B.s3, B.s3 + 0.22)) };
      olhar = WD;
    } else if (t < B.s6) {
      // ============ erro 1: a tortilha sai fria do pacote e dobra na hora; racha bem na dobra
      tort.g.visible = true;
      pkFrio.visible = t < B.s5; pkFrio.position.set(...add3(WD, [-0.05, 0.015, -0.1])); pkFrio.rotation.set(-1.35, 0, 0.15);
      if (t < B.s5) {
        const sai = S(t, B.s4 + 0.1, T.fria + 0.2);
        tort.g.position.set(...mix3(add3(WD, [-0.05, 0.03, -0.1]), add3(WD, [0, 0, 0.04]), sai));
        tort.g.rotation.set(0, Math.PI, 0);
        tort.aplicar({ dobra: 0.92 * S(t, T.pacote - 0.3, B.s5 - 0.05), alt: 0.016, quente: 0, racha: 0 });
      } else {
        tort.g.position.set(...add3(WD, [0, 0, 0.04])); tort.g.rotation.set(0, Math.PI, 0);
        tort.aplicar({ dobra: 0.92, alt: 0.016, quente: 0, racha: S(t, T.rachou - 0.05, T.rachou + 0.6) });
        xisEm(add3(WD, [0.0, 0.04, 0.04]), S(t, T.dobra, T.dobra + 0.3) * (1 - S(t, B.s6 - 0.2, B.s6)), 0.3);
      }
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true;
      tort.g.updateMatrixWorld(true);
      const ladoD = add3(local(tort.g, [-tort.R * 0.92, 0.004, 0]), [0, 0.014, 0]);
      const bordaF = add3(tort.cima.localToWorld(V2.set(0, 0.004, -tort.R * 0.9)).toArray(), [0, 0.014, 0]);
      if (t < B.s5) {
        const chega = S(t, B.s4, B.s4 + 0.25), troca = S(t, T.fria + 0.25, T.pacote - 0.35);
        mb = { mundo: mix3(mix3(add3(ladoD, [0.03, 0.06, -0.26]), ladoD, chega), bordaF, troca) };
      } else mb = { mundo: mix3(bordaF, add3(bordaF, [0.03, 0.07, -0.3]), S(t, B.s5 + 0.05, B.s5 + 0.45)) };
      olhar = WD;
    } else if (t < B.s7) {
      // ============ aquece na frigideira seca; a pinça vira e o outro lado aparece aquecido
      il.userData.setFogo(0.4, t);
      tort.g.visible = true;
      const vira = S(t, T.segundos - 0.2, T.segundos + 0.6);
      const base = PL([0, frig.nivel + 0.001, 0]);
      tort.g.position.set(...add3(base, [0, 0.07 * Math.sin(Math.PI * vira), 0]));
      tort.g.rotation.set(Math.PI * vira, 0, 0);
      tort.aplicar({ dobra: 0, quente: vira > 0.5 ? 1 : 0.3 * S(t, B.s6, T.segundos) });
      {
        const fi = Math.PI * vira, R = tort.R;
        const borda = add3(base, [0, 0.07 * Math.sin(fi) + R * Math.sin(fi) + 0.004, -R * Math.cos(fi)]);
        const vem = S(t, T.segundos - 0.8, T.segundos - 0.25), vai = S(t, T.segundos + 0.7, T.segundos + 1.1);
        const fora = add3(base, [0.03, 0.12, -0.3]);
        const ponta = vira <= 0.001 ? mix3(fora, borda, vem) : vira < 0.999 ? borda : mix3(borda, fora, vai);
        if (t > T.segundos - 0.8 && vai < 0.999) {
          comChef = true; pos = CH; maoEsc = 0.6; semCorpo = true;
          pc.visible = true; pc.position.set(...ponta); pc.rotation.set(-1.0, 0, 0); pc.userData.abre(vira > 0 && vira < 1 ? 0.05 : 0.25);
          mb = { mundo: pega(pc, [0, 0.19, 0]) };
          depois = () => prende(pc, 1, [0, 0.19, 0]);
          olhar = PZ;
        }
      }
      vapor.set(base, 0.4 * vira, t, { alt: 0.15, abertura: 0.05, vel: 0.5, tam: 0.015 });
    } else if (t < B.s8) {
      // ============ guarda num pano: as tortilhas quentes entram no pano dobrado
      pano.visible = true; pano.position.set(...WD);
      const abre = S(t, B.s7, B.s7 + 0.4) * (1 - S(t, T.macia - 0.1, T.macia + 0.4));
      pano.userData.abre(abre);
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true;
      ma = { mundo: add3(pega(topoPano, [-0.05, 0.006, 0.205]), [0, 0.012, 0]) };
      const PEGA_TT = [0, 0.004, -0.045];
      const janelas = [[B.s7 + 0.3, B.s7 + 0.85], [B.s7 + 1.05, B.s7 + 1.6]];
      const ini = (k) => add3(WD, [0.02, 0.07 + k * 0.01, -0.3]), fim = (k) => add3(WD, [0, 0.008 + k * 0.004, 0]);
      let alvoB = null;
      for (const [k, tt] of [[0, tort], [1, tort2]]) {
        const [a, b] = janelas[k];
        const entra = S(t, a, b);
        tt.g.visible = t >= a - 0.25;
        tt.g.position.set(...mix3(ini(k), fim(k), entra));
        tt.g.rotation.set(0, 0, 0); tt.g.scale.setScalar(0.9);
        tt.aplicar({ dobra: 0, quente: 1 });
        if (t >= a - 0.25 && t < b) alvoB = add3(pega(tt.g, PEGA_TT), [0, 0.012, 0]);
      }
      if (!alvoB) {
        const volta = S(t, janelas[0][1], janelas[1][0] - 0.25);
        alvoB = t < janelas[1][0] ? mix3(add3(pega(tort.g, PEGA_TT), [0, 0.012, 0]), add3(ini(1), [0, 0.016, -0.04]), volta)
                                  : mix3(add3(pega(tort2.g, PEGA_TT), [0, 0.012, 0]), add3(ini(1), [0.02, 0.05, 0]), S(t, janelas[1][1] + 0.05, janelas[1][1] + 0.45));
      }
      mb = { mundo: alvoB };
      olhar = WD;
      vapor.set(add3(WD, [0, 0.04, 0]), 0.6 * (1 - S(t, T.macia, T.macia + 0.5)), t, { alt: 0.15, abertura: 0.06, vel: 0.5, tam: 0.016 });
    } else if (t < B.s9) {
      // ============ milho e trigo: um pacote em cada mão; levanta o de trigo
      comChef = true;
      pkM.visible = true; pkT.visible = true;
      const sobe = S(t, T.trigo - 0.2, T.trigo + 0.4);
      ma = { local: [-0.3, 1.02, 0.36] };
      mb = { local: [0.3, 1.02 + 0.22 * sobe, 0.36] };
      depois = () => {
        const m0 = chef.mao(0), m1 = chef.mao(1);
        pkM.scale.setScalar(1.5); pkT.scale.setScalar(1.5);
        pkM.position.set(m0.x + 0.01, m0.y + 0.07, m0.z + 0.02); pkM.rotation.set(0, 0.15, 0.1);
        pkT.position.set(m1.x - 0.01, m1.y + 0.07, m1.z + 0.02); pkT.rotation.set(0, -0.15, -0.1 - 0.15 * Math.sin(t * 8) * sobe);
      };
      chef.expressao(t > T.galho - 0.2 ? 'feliz' : 'feliz');
      olhar = t < T.trigo ? local(chef.corpo, [-0.3, 1.1, 0.5]) : local(chef.corpo, [0.3, 1.3, 0.5]);
    } else if (t < B.s10) {
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true; olhar = WD;
      // ============ contra a fibra: as linhas da carne e a faca cortando tiras finas atravessadas; flash do corte errado
      const errou = t > T.contra - 0.15 && t < T.fibra + 0.55;
      if (!errou) {
        carne.g.visible = true; carne.g.position.set(...WD); carne.g.rotation.set(0, 0, 0); carne.g.scale.setScalar(1.3);
        const cortes = S(t, B.s9 + 0.25, T.contra - 0.2);
        carne.aplicar(cortes);
        faca.visible = true;
        const xc = carne.xCorte(cortes);
        const sobe = Math.abs(Math.sin((t - B.s9) * 7));
        faca.position.set(...add3(WD, [xc * 1.3, 0.07 + 0.025 * sobe, 0.02])); faca.rotation.set(0.75, Math.PI / 2, 0);
        mb = { mundo: pega(faca, [0, 0.1, 0]) };
        depois = () => prende(faca, 1, [0, 0.1, 0]);
      } else {
        errada.visible = true; errada.position.set(...add3(WD, [0, 0.012, 0]));
        const est = 1 + 0.25 * Math.abs(Math.sin((t - T.contra) * 6));
        errada.scale.set(est, 1, 1 / Math.sqrt(est));
        ma = { mundo: add3(WD, [-0.072 * est, 0.03, 0]) }; mb = { mundo: add3(WD, [0.072 * est, 0.03, 0]) };
        xisEm(add3(WD, [0, 0.06, 0.04]), S(t, T.contra, T.contra + 0.3), 0.9);
      }
    } else if (t < B.s11) {
      // ============ tábua e faca da carne crua longe da cebola e do coentro (faca suja indo pro coentro, com X)
      carne.g.visible = true; carne.g.position.set(...add3(WD, [0, 0, 0])); carne.aplicar(1); carne.g.scale.setScalar(0.8);
      cebolaP.set(t, add3(WD2, [-0.05, 0, 0]), [0.04, 0.04], -10, -9, 0.012);
      coentroP.set(t, add3(WD2, [0.05, 0, 0]), [0.04, 0.04], -10, -9, 0.014);
      faca.visible = true;
      const vai = S(t, T.crua, T.longe + 0.2);
      faca.position.set(...mix3(add3(WD, [0.08, 0.08, 0]), add3(WD2, [0.02, 0.08, 0]), vai)); faca.rotation.set(0, Math.PI / 2, -0.4);
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true; olhar = vai > 0.5 ? WD2 : WD;
      mb = { mundo: pega(faca, [0, 0.1, 0]) };
      depois = () => prende(faca, 1, [0, 0.1, 0]);
      xisEm(add3(WD2, [0.0, 0.08, 0.05]), S(t, T.longe + 0.1, T.longe + 0.4), 1.0);
    } else if (t < B.s12) {
      // ============ lava a mão na pia (água e espuma); a carne não se lava (X)
      comChef = true;
      pos = [SX + 0.02, 0, -0.12]; rot = Math.PI;
      const esf = Math.sin((t - B.s11) * 14);
      ma = { mundo: add3(PIA, [-0.035, 0.005 * esf, 0.03]) }; mb = { mundo: add3(PIA, [0.035, -0.005 * esf, 0.03]) };
      agua.set(coz.bicoTorneira, add3(PIA, [0, 0.02, 0]), 0.008, 1, t);
      espuma.set(add3(PIA, [0, 0.0, 0.03]), 1, t, { alt: 0.06, abertura: 0.04, vel: 0.6, tam: 0.012 });
      peCarne.visible = t > T.carneNao - 0.4; peCarne.position.set(SX - 0.45, 0.922, -0.62);
      xisEm([SX - 0.45, 1.0, -0.57], S(t, T.seLava - 0.2, T.seLava + 0.1), 1.0);
      chef.expressao('feliz');
      olhar = PIA;
    } else if (t < B.s14) {
      if (t < B.s13b) {
        // ============ erro 2: carne demais de uma vez; solta água, fica cinza e aguada
        il.userData.setFogo(0.5, t);
        frig.setOleo(0.08);
        const cai = S(t, B.s12 + 0.1, T.vez + 0.4);
        const agu = S(t, T.soltou - 0.2, T.soltou + 1.2);
        tiras.set(PL([0, frig.nivel, 0]), 'monte', new THREE.Color(COR.crua).lerp(new THREE.Color(COR.cinza), agu).getStyle(), 28, (i) => S(t, B.s12 + 0.35 + (i / 28) * 0.5, B.s12 + 0.6 + (i / 28) * 0.5), 0.1, 0.15);
        const chega = S(t, B.s12, B.s12 + 0.3), vira = S(t, B.s12 + 0.15, B.s12 + 0.5), sai = S(t, B.s12 + 1.15, B.s12 + 1.55);
        const pb = mix3(mix3(PL([0.12, 0.24, -0.34]), PL([0.11, 0.15, -0.02]), chega), PL([0.12, 0.24, -0.34]), sai);
        if (sai < 0.999) {
          comChef = true; pos = CH; maoEsc = 0.6; semCorpo = true; olhar = PZ;
          bowlC.visible = true; bowlC.position.set(...pb); bowlC.rotation.set(0, 0, 1.75 * vira * (1 - sai));
          const PEGA_C = [0.03, 0.075, -0.09];
          mb = { mundo: pega(bowlC, PEGA_C) };
          depois = () => { prende(bowlC, 1, PEGA_C); if (vira < 0.3) tirasTaco.set(local(bowlC, [0, 0.012, 0]), 'monte', COR.crua, 10, null, 0.1); };
        }
        if (agu > 0) { frig.mOleo.color.set(COR.agua); frig.mOleo.opacity = 0.75; frig.setOleo(0.08 + 0.3 * agu); frig.setBolhas(t, [[0, 0, 0.07, agu]]); }
        void cai;
      } else {
        // careta da Cozinheira
        comChef = true;
        chef.expressao('aperto');
        ma = { local: [-0.18, 1.32, 0.3] }; mb = { local: [0.18, 1.32, 0.3] };
        il.userData.setFogo(0.5, t);
        frig.mOleo.color.set(COR.agua); frig.setOleo(0.38); frig.setBolhas(t, [[0, 0, 0.07, 1]]);
        tiras.set(PL([0, frig.nivel, 0]), 'monte', COR.cinza, 28, null, 0.1);
        olhar = [-0.4, 1.7, 4];
      }
    } else if (t < B.s15) {
      // ============ frigideira bem quente, cabo pra dentro, poucas tiras (chiam)
      comChef = true;
      il.userData.setFogo(0.75, t);
      frig.setOleo(0.05);
      const gira = S(t, T.cabo - 0.15, T.cabo + 0.8);
      frig.setCabo(Math.PI + 1.0 * gira);
      if (gira < 0.99) ma = { mundo: frig.pegaCabo() };
      const poe = S(t, T.pouca - 0.3, B.s15 - 0.1);
      const nv = Math.round(6 * poe);
      tiras.set(PL([0, frig.nivel + 0.001, 0]), 'poucas', COR.crua, nv, null, 0.1);
      frig.setBolhas(t, nv > 0 ? [[0, 0, 0.06, 1]] : []);
      if (t > T.pouca - 0.7 && t < B.s15 - 0.05) {
        const vem = S(t, T.pouca - 0.7, T.pouca - 0.3), vai = S(t, B.s15 - 0.45, B.s15 - 0.05);
        const ponta = mix3(mix3(PL([0.05, 0.16, -0.3]), PL([-0.05 + 0.1 * poe, frig.nivel + 0.03, 0.0]), vem), PL([0.05, 0.16, -0.3]), vai);
        pc.visible = true; pc.position.set(...ponta); pc.rotation.set(-0.55, 0, -0.35); pc.userData.abre(0.15);
        mb = { mundo: pega(pc, [0, 0.19, 0]) };
        depois = () => prende(pc, 1, [0, 0.19, 0]);
      }
      chef.expressao('feliz');
      olhar = PZ;
    } else if (t < B.s16) {
      // ============ sal só na hora; deixa quieta até dourar
      il.userData.setFogo(0.75, t);
      frig.setOleo(0.05);
      const dour = S(t, T.deixa, T.dourar + 0.6);
      tiras.set(PL([0, frig.nivel + 0.001, 0]), 'poucas', new THREE.Color(COR.crua).lerp(new THREE.Color(COR.dourada), dour).getStyle(), 6, null, 0.1);
      frig.setBolhas(t, [[0, 0, 0.06, 1]]);
      const vem = S(t, T.sal - 0.55, T.sal - 0.15), vai = S(t, T.sal + 0.95, T.sal + 1.35);
      if (vai < 0.999) {
        comChef = true; pos = CH; maoEsc = 0.6; semCorpo = true; olhar = PZ;
        const esfrega = 0.006 * Math.sin(t * 22) * (t > T.sal - 0.15 && t < T.sal + 0.9 ? 1 : 0);
        const acima = PL([0.01 + esfrega, 0.24, -0.02]);
        mb = { mundo: mix3(mix3(PL([0.04, 0.24, -0.3]), acima, vem), PL([0.04, 0.24, -0.3]), vai) };
        depois = () => { const m = chef.mao(1); sal.set(t, T.sal - 0.1, T.sal + 0.9, [m.x, m.y - 0.035, m.z], PL([0, frig.nivel + 0.005, 0]), 0.003); };
      }
    } else if (t < B.s17) {
      // ============ parte uma tira: por dentro sem parte crua; flash da crua, com X
      il.userData.setFogo(0.5, t);
      frig.setOleo(0.05);
      tiras.set(PL([0, frig.nivel + 0.001, 0]), 'poucas', COR.dourada, 6, null, 0.1);
      partida.g.visible = true; partida.g.scale.setScalar(2.4); partida.g.position.set(...PL([0, frig.nivel + 0.013, 0.02]));
      const cru = t > T.vermelho - 0.2 && t < T.sangue - 0.15;
      partida.aplicar(S(t, T.parte, T.parte + 0.6), cru);
      {
        comChef = true; pos = CH; maoEsc = 0.6; semCorpo = true; olhar = PZ;
        const centro = PL([0, frig.nivel + 0.03, 0.02]);
        const ponta = mix3(PL([0.04, 0.14, -0.3]), centro, S(t, B.s16, B.s16 + 0.35));
        pc.visible = true; pc.position.set(...ponta); pc.rotation.set(-0.7, 0, -0.2); pc.userData.abre(0.1 + 0.6 * S(t, T.parte, T.parte + 0.6));
        mb = { mundo: pega(pc, [0, 0.19, 0]) };
        depois = () => prende(pc, 1, [0, 0.19, 0]);
      }
      if (cru) xisEm(PL([0, frig.nivel + 0.12, 0.04]), S(t, T.vermelho - 0.1, T.vermelho + 0.2), 0.8);
      else okEm(PL([0, frig.nivel + 0.12, 0.04]), t > T.sangue - 0.1 ? pop(t, T.sangue - 0.1, 0.35) : S(t, T.semCrua, T.semCrua + 0.3) * (1 - S(t, T.vermelho - 0.4, T.vermelho - 0.2)));
    } else if (t < B.s18) {
      // ============ monta: cebola e coentro, tomate e gotas de limão
      tort.g.visible = true; tort.g.position.set(...WD); tort.g.rotation.set(0, 0, 0); tort.g.scale.setScalar(1.2);
      tort.aplicar({ dobra: 0, quente: 1 });
      tiras.set(add3(WD, [0, 0.003, 0]), 'taco', COR.dourada, 9, null, 0.12);
      cebolaP.set(t, add3(WD, [0, 0.012, 0]), [0.06, 0.025], T.monta + 0.2, T.monta + 1.3, 0.008);
      coentroP.set(t, add3(WD, [0, 0.014, 0]), [0.06, 0.025], T.monta + 0.3, T.monta + 1.4, 0.01);
      tomateP.set(t, add3(WD, [0, 0.016, 0]), [0.06, 0.025], T.tomate - 0.1, T.tomate + 1.0, 0.009);
      comChef = true; pos = CHT; maoEsc = 0.6; semCorpo = true; olhar = WD;
      const fora = add3(WD, [0.05, 0.22, -0.32]);
      const salpica = (a, b) => S(t, a - 0.35, a) * (1 - S(t, b, b + 0.35));
      const kS = Math.max(salpica(T.monta + 0.2, T.monta + 1.4), salpica(T.tomate - 0.1, T.tomate + 1.0));
      const acima = add3(WD, [0.025 * Math.sin(t * 7), 0.16, -0.075 + 0.01 * Math.cos(t * 9)]);
      mb = { mundo: mix3(fora, acima, kS) };
      // limão na mão esquerda: entra pelo lado dela e espreme
      const lv = S(t, T.gotas - 0.75, T.gotas - 0.3);
      lim.visible = t > T.gotas - 0.75;
      lim.position.set(...mix3(add3(WD, [-0.04, 0.2, -0.3]), add3(WD, [0.0, 0.12, 0.01]), lv)); lim.rotation.set(Math.PI - 0.55, 0, 0.35);
      lim.scale.set(1, 1 - 0.12 * Math.max(0, Math.sin((t - T.gotas) * 8)) * (t > T.gotas - 0.1 ? 1 : 0), 1);
      if (lim.visible) {
        ma = { mundo: pega(lim, [-0.036, -0.012, 0]) };
        depois = () => { prende(lim, 0, [-0.036, -0.012, 0]); gotas.set(t, T.gotas - 0.1, T.gotas + 0.9, local(lim, [0, 0.01, 0]), add3(WD, [0, 0.02, 0]), 0.004); };
      }
    } else if (t < B.s19) {
      // ============ parabéns: ela morde o taco e comemora
      comChef = true;
      tacoMao.g.visible = true;
      const leva = S(t, B.s18 + 0.2, T.agora - 0.1) * (1 - S(t, T.agora + 0.5, T.agora + 0.9));
      mb = { mundo: mix3(local(chef.corpo, [0.28, 0.96, 0.4]), local(chef.corpo, [0.08, 1.14, 0.42]), leva) };
      const festa = S(t, T.agora + 0.6, T.agora + 1.0);
      ma = { local: mix3([-0.28, 0.6, 0.12], [-0.42, 1.38 + 0.04 * Math.sin(t * 9), 0.12], festa) };
      depois = () => {
        const m = chef.mao(1);
        tacoMao.g.position.set(m.x - 0.01, m.y + 0.03, m.z + 0.02); tacoMao.g.rotation.set(0, 0, 0.2);
        tacoMao.aplicar({ dobra: 0.85, alt: 0.022, quente: 1 });
        tirasTaco.set([m.x - 0.01, m.y + 0.03, m.z + 0.02], 'taco', COR.dourada, 8, null, 0.075);
        cebolaT.set(t, [m.x - 0.01, m.y + 0.045, m.z + 0.02], [0.04, 0.008], -10, -9, 0.006);
        coentroT.set(t, [m.x - 0.01, m.y + 0.05, m.z + 0.02], [0.04, 0.008], -10, -9, 0.007);
      };
      conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.6, t);
      chef.expressao(leva > 0.7 ? 'aperto' : 'feliz');
      olhar = [-0.4, 1.6, 4];
    } else {
      // ============ apostila: aponta para a capa do Vol. 02 (pop do outro lado) até o fim
      comChef = true;
      rot = 0.1;
      const aponta = S(t, B.s19 + 0.1, B.s19 + 0.6);
      mb = { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), [0.02, 1.7 + 0.015 * Math.sin(t * 3), 0.52], aponta) };
      chef.expressao('feliz');
      olhar = [1.2, 1.6, 3];
    }

    // cozinheira
    chef.bracos.forEach((br) => br.mao.scale.setScalar(t >= B.s11 && t < B.s12 ? 0.55 : maoEsc));
    if (comChef) {
      chef.g.visible = true;
      pose(pos, rot);
      let alvos = null;
      if (corpoDanca) alvos = corpoDanca(t);
      if (olhar) {
        const lp = chef.corpo.worldToLocal(new THREE.Vector3(...olhar));
        const hy = chef.cab.g.position.y;
        chef.cab.g.rotation.set(Math.min(0.06, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
      } else chef.cab.g.rotation.set(0, 0, 0);
      if (alvos && t < B.s2) chef.maos(alvos);
      else if (alvos) chef.maos({ a: ma ?? alvos.a, b: mb ?? alvos.b });
      else chef.maos({ a: ma, b: mb });
      corpoVis(!semCorpo);
      const fino = maoEsc < 0.7 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      if (depois) depois();
    }
    // caixinha de som e notas (só na abertura; a música para aos 3,0 s)
    const naAbertura = t < B.s3;
    banq.visible = naAbertura; som.visible = naAbertura;
    som.userData.pulsa(t, 1 - S(t, B.s2 - 0.1, B.s2 + 0.1));
    if (naAbertura) { som.updateMatrixWorld(true); notas.set(t, local(som, [0, 0.27, 0.03]), -0.9, B.s2 - 0.05, tela.q, 0.3, 1.15); }
    else notas.set(t, [0, 0, 0], 1e9, 1e9, tela.q);
    // placa e capa
    tela.janela(plTabua, t, T.tabua - 0.1, B.s11 - 0.2, 0.5, 0.14, 0.74, plTabua.userData.larg, 0.3);
    const kc = t < T.tem + 0.15 ? 0 : pop(t, T.tem + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.79, 0.38, 0.3, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
