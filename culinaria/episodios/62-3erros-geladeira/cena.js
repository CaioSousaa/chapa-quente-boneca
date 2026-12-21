// Culinária, Ep. 62, linha D ("3 erros"), B2: 3 ERROS NA GELADEIRA. 100% 3D.
// Base: cena do ep. 60 (texto fixo, contador, cortes secos, macro separado, mãos presas pela pega depois do IK).
// Cenário: cozinha-estúdio com uma geladeira aberta (x 40). Macro da listéria em x 80.
// Abertura (regra do usuário): cards 1, 2 e 3 coloridos se mexendo em cima, a boneca embaixo abrindo a geladeira
// lotada (erro 1 no quadro 0). Lições do A1: primeiro conserto aos ~12,6 s, um passo a cada 2 a 3 s.
// Sem termômetro em cena; sem marca; o botão não tem números.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Cozinheira, check, xis } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, placaLinhas } from './calmo.js';
import { sala, salaMacro, Bacterias, ceu } from './cenarios.js';
import {
  capaApostila, pilula, cardNumero, Geladeira, Potes, bandejaCarne, poteCarne, pudim, leite, frios, botao, folha,
  pessoinhas, presunto, SetasAr,
} from './pecas62.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['terceiro', 'grave', 'lotada', 'vão', 'circula', 'embalagem', 'metade', 'fechado', 'baixo', 'quente', 'quatro', 'listéria', 'Calorão', 'frio', 'papel', 'vedando', 'porta', 'apostila', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    terceiro: q('O terceiro'), primeiro: q('Primeiro'), deixa: q('Deixa um'), apertado: q('Apertado'), segundo: q('Segundo'),
    numa: q('Numa'), metade: q('metade'), pote: q('Pote fechado'), baixo: q('baixo'), assim: q('Assim'), pinga: q('pinga'),
    agora: q('E agora'), quente: q('Geladeira quente'), certo: q('O certo'), quatro: q('quatro'), acima: q('Acima'), listeria: q('listéria'),
    calorao: q('Calorão'), mais: q('Mais frio'), mexe: q('mexe'), outro: q('outro dia'), com: q('Com a porta'), folha: q('folha'),
    passa: q('passa'), nao: q('Não tá'), leite: q('Leite e'), frios: q('frios'), onde: q('onde'), espaco: q('Espaço'), essas: q('Essas'),
  };
  const B = {
    s1: T.terceiro - 0.12, s2: T.primeiro - 0.12, s3: T.deixa - 0.12, s4: T.apertado - 0.12, s5: T.segundo - 0.12, s6: T.numa - 0.12,
    s7: T.pote - 0.12, s8: T.assim - 0.12, s9: T.agora - 0.12, s10: T.quente - 0.12, s11: T.certo - 0.12, s12: T.acima - 0.12,
    s13: T.calorao - 0.12, s14: T.mais - 0.12, s15: T.com - 0.12, s17: T.leite - 0.12, s18: T.espaco - 0.12, s19: T.essas - 0.12,
  };

  // ---------------------------------------------------------------- cenário: sala com janela e geladeira aberta
  const FS = [40, 0, 0];
  scene.add(grupo([sala(6, 5, '#ffe3a6', '#e2b57f')], add3(FS, [0, 0, 1.0])));
  const JAN = add3(FS, [-1.35, 1.65, -1.48]);
  const janela = grupo([malha(new THREE.BoxGeometry(0.9, 0.75, 0.02), new THREE.MeshBasicMaterial({ color: '#8fd3ff', toneMapped: false }))], JAN);
  for (const [w, h, x, y] of [[0.98, 0.05, 0, 0.4], [0.98, 0.05, 0, -0.4], [0.05, 0.85, -0.47, 0], [0.05, 0.85, 0.47, 0], [0.03, 0.75, 0, 0]]) janela.add(malha(new THREE.BoxGeometry(w, h, 0.05), mat('#ffffff'), [x, y, 0.02]));
  const sol = malha(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false }), [0.18, 0.14, 0.015]);
  janela.add(sol);
  scene.add(janela);
  const raios = grupo([], add3(JAN, [0.18, 0.14, 0.03]));
  for (let i = 0; i < 8; i++) raios.add(malha(new THREE.BoxGeometry(0.02, 0.08, 0.01), new THREE.MeshBasicMaterial({ color: '#ffb81f', toneMapped: false }), [Math.cos(i * 0.785) * 0.2, Math.sin(i * 0.785) * 0.2, 0], [0, 0, i * 0.785 - Math.PI / 2]));
  scene.add(raios);
  const gel = new Geladeira(); gel.g.position.set(...add3(FS, [0.1, 0, -1.1])); scene.add(gel.g);
  const GP = gel.g.position.toArray();
  const PR = (i) => GP[1] + gel.PRAT[i];       // y do topo da prateleira i
  const ZF = GP[2] + 0.12;                     // z da fileira da frente
  const ZT = GP[2] - 0.12;                     // z da fileira de trás

  // ---------------------------------------------------------------- objetos
  const potes = new Potes(scene, 14);
  const setas = new SetasAr(scene, 16);
  const band = bandejaCarne(); scene.add(band);
  const poteC = poteCarne(); scene.add(poteC);
  const pud = pudim(); scene.add(pud);
  const lt = leite(); scene.add(lt);
  const fr = frios(); scene.add(fr);
  const bt = botao(); bt.position.set(...add3(GP, [0.22, 1.56, -0.265])); scene.add(bt);
  const fl = folha(); scene.add(fl);
  const pingos = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#8e1c12', { rugosidade: 0.1 }), 10, { jit: 0.01 });
  const bacG = new Bacterias(scene, 40, ['#7ed957', '#b388ff', '#ffb74d'], 0.02);
  const OK1 = check(0.07); scene.add(OK1);
  const X1 = xis(0.09); scene.add(X1);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CH = add3(FS, [-0.82, 0, -0.3]);       // em pé, à esquerda da geladeira

  // macro da listéria
  const M1 = [80, 2, 0];
  { const s = salaMacro('#3b4a5e'); s.position.set(...M1); scene.add(s); }
  const pres = presunto(1.3); pres.position.set(...add3(M1, [0, -0.2, 0])); pres.rotation.x = 1.15; scene.add(pres);
  const bacL = new Bacterias(scene, 70, ['#7ed957', '#5ccf6b', '#a6e36e'], 0.075);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = placaLinhas(['3 ERROS NA GELADEIRA'], { faixa: false, borda: '#ff3b2f', lh: 0.1, fonte: 0.6, larg: 0.66 });
  topo.userData.set([1]); scene.add(topo);
  const cont = ['1/3', '2/3', '3/3'].map((s, i) => { const p = pilula(s, i === 2 ? { fundo: '#e0261b', cor: '#ffffff', larg: 0.22, alt: 0.12 } : { larg: 0.22, alt: 0.12 }); scene.add(p); return p; });
  const grave = pilula('O 3º É O MAIS GRAVE', { fundo: '#e0261b', cor: '#ffffff', larg: 0.56, alt: 0.12 }); scene.add(grave);
  const cards = [['#ffd23f', 1], ['#ff8a3d', 2], ['#e0261b', 3]].map(([c, n]) => { const m = cardNumero(n, c); scene.add(m); return m; });
  const pess = pessoinhas(); scene.add(pess);
  const usp = pilula('PESQUISA USP · 57%', { fundo: '#ffffff', larg: 0.5, alt: 0.11 }); scene.add(usp);
  const ate4 = placaLinhas(['ATÉ 4 °C', 'FDA'], { faixa: false, borda: '#1f5fbf', lh: 0.11, fonte: 0.62, larg: 0.42 }); ate4.userData.set([1, 1]); scene.add(ate4);
  const fda = pilula('FDA', { fundo: '#ffffff', larg: 0.2, alt: 0.11 }); scene.add(fda);
  const hoje = pilula('HOJE', { fundo: '#ffffff', larg: 0.3, alt: 0.12 }); scene.add(hoje);
  const amanha = pilula('AMANHÃ', { fundo: '#ffd23f', larg: 0.34, alt: 0.12 }); scene.add(amanha);
  const bloco = placaLinhas(['1 · VÃO PRO AR FRIO', '2 · CARNE NO POTE, EMBAIXO', '3 · PORTA VEDADA'], { faixa: false, borda: '#1b1b1b', lh: 0.085, fonte: 0.5, larg: 0.66 });
  bloco.userData.set([1, 1, 1]); scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol06.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PRAT1 = add3(GP, [0, gel.PRAT[1] + 0.06, 0]);
  const cam = roteiroCamera([
    P(0, add3(GP, [-0.4, 0.95, 0.3]), 5.0, 10, 6, { ty: 0.66, empurra: 0.96 }),           // abertura: ela abre a geladeira lotada
    P(B.s1, add3(PRAT1, [0, 0.05, 0.1]), 1.1, 8, 12, { empurra: 0.92 }),                // gancho: bactéria no pote, ar quente
    P(B.s2, add3(PRAT1, [0, 0.02, 0.1]), 1.75, 0, 10, { empurra: 0.95 }),                    // lotada
    P(B.s3, add3(PRAT1, [0, 0.0, 0.05]), 1.6, 0, 38, { empurra: 0.95 }),                    // vão: setas passam (de cima)
    P(B.s4, add3(PRAT1, [0, 0.0, 0.05]), 1.6, 0, 38, { empurra: 0.95, gira: -1 }),           // apertado: setas param
    P(B.s5, add3(GP, [-0.1, gel.PRAT[0] + 0.22, 0.1]), 1.55, 10, 8, { empurra: 0.95 }),      // bandeja pingando no pudim
    P(B.s6, add3(GP, [0, 1.0, 0.2]), 2.3, 6, 6, { ty: 0.62, empurra: 0.97 }),                // pessoinhas
    P(B.s7, add3(GP, [0.05, gel.PRAT[0] + 0.2, 0.1]), 1.7, 6, 12, { empurra: 0.95 }),        // pote fechado embaixo
    P(B.s8, add3(GP, [-0.1, gel.PRAT[0] + 0.22, 0.1]), 1.45, -8, 8, { empurra: 0.95 }),       // flashback: pinga, X
    P(B.s9, add3(GP, [0, 0.95, 0.2]), 2.2, 4, 6, { empurra: 0.96 }),                         // 3/3: ar esquenta
    P(B.s10, add3(GP, [-0.5, 1.0, 0.3]), 4.3, 12, 6, { empurra: 0.97 }),                     // quente demais, ela "meh"
    P(B.s11, add3(GP, [0, 0.95, 0.2]), 2.4, 0, 6, { ty: 0.62, empurra: 0.97 }),               // ATÉ 4 °C
    P(B.s12, M1, 4.4, 0, 0, { empurra: 0.94 }),                                               // macro listéria
    P(B.s13, add3(FS, [-0.75, 1.15, -0.6]), 4.7, -8, 6, { empurra: 0.97 }),                   // calorão, geladeira cheia
    P(B.s14, add3(bt.position.toArray(), [0, 0, 0]), 0.42, 0, 4, { empurra: 0.94 }),          // botão
    P(B.s15, add3(GP, [-gel.L / 2 - 0.05, 1.02, gel.P / 2 + 0.03]), 1.15, -38, 8, { empurra: 0.95 }), // papel na borracha
    P(B.s17, add3(GP, [0.1, 1.05, 0.25]), 2.2, -26, 8, { empurra: 0.96 }),                    // leite e frios saem da porta
    P(B.s18, add3(GP, [0, 0.9, 0.2]), 2.6, 0, 6, { ty: 0.72, empurra: 0.97 }),                // fecho: bloco
    P(B.s19, add3(FS, [-0.05, 1.2, -0.5]), 4.9, 0, 5, { ty: 0.5, empurra: 0.98 }),             // capa do Vol. 06
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- ajudantes (ep. 60)
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (obj, quem, i, p) => { const g = new THREE.Vector3(...local(obj, p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const olha = (who, alvo, maxBaixo = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxBaixo, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const BG = { sala: ceu('#fff3df', '#ffe2c4') };

  // arrumações dos potes na prateleira do meio (y base = PR(1))
  const y1 = PR(1), y2 = PR(2), y0 = PR(0);
  const LOT = [-0.27, -0.135, 0, 0.135, 0.27].map((x) => [GP[0] + x, y1, ZF, 0.13, 0.11, 0.12]).concat([-0.2, -0.067, 0.067, 0.2].map((x) => [GP[0] + x, y1, ZT, 0.13, 0.13, 0.12]));
  const VAO = [-0.22, 0, 0.22].map((x) => [GP[0] + x, y1, ZF, 0.11, 0.11, 0.11]).concat([-0.11, 0.11].map((x) => [GP[0] + x, y1, ZT, 0.11, 0.13, 0.11]));
  const CHEIA = LOT.concat([-0.22, 0, 0.22].map((x) => [GP[0] + x, y2, ZF - 0.04, 0.14, 0.12, 0.14]), [[GP[0] - 0.25, y0, ZF, 0.13, 0.1, 0.12]]);
  const mixPotes = (A, Bv, k) => A.map((a, i) => (Bv[i] ? a.map((v, j) => v + (Bv[i][j] - v) * k) : k < 0.5 ? a : null));
  const trilhasAr = [-0.11, 0.11, -0.33, 0.33].map((x) => [[GP[0] + x, y1 + 0.06, GP[2] - 0.28], [GP[0] + x, y1 + 0.06, GP[2] + 0.3]]);

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    scene.background = BG.sala;
    for (const o of [band, poteC, pud, lt, fr, fl, OK1, X1, chef.g]) o.visible = false;
    potes.set([]); setas.set(t, trilhasAr, false);
    pingos.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    bacG.set(t, [0, 0, 0], 0.1, 0, () => 0); bacL.set(t, M1, 1, 0, () => 0);
    gel.abre(1); gel.calor(0);
    bt.userData.ajusta(0);
    sol.visible = raios.visible = t >= B.s13 && t < B.s14;
    chef.expressao('feliz');
    let ma = null, mb = null, olhar = null, comChef = false, semCorpo = false, maoEsc = 1, some = false;
    const depois = [];
    // estado "normal" da geladeira (depois dos consertos): potes com vão, carne no pote embaixo, pudim, leite e frios dentro
    const arrumada = () => {
      potes.set(VAO);
      poteC.visible = true; poteC.position.set(GP[0] + 0.17, y0, ZF); poteC.rotation.set(0, 0, 0);
      pud.visible = true; pud.position.set(GP[0] - 0.18, y0, ZF); pud.userData.mancha.visible = false;
      lt.visible = true; lt.position.set(GP[0] - 0.22, y2, ZT + 0.04); lt.rotation.set(0, 0, 0);
      fr.visible = true; fr.position.set(GP[0] + 0.15, y2, ZT + 0.04); fr.rotation.set(0, 0, 0);
    };

    if (t < B.s1) {
      // ============ abertura: ela abre a geladeira lotada; um pote escorrega na beira
      comChef = true;
      posa(chef, CH, 0.75);
      gel.abre(0.15 + 0.85 * S(t, 0.2, 1.1));
      potes.set(LOT.map((p, i) => (i === 0 ? [p[0], p[1], p[2] + 0.07 * S(t, 1.4, 2.6), p[3], p[4], p[5]] : p)));
      pud.visible = true; pud.position.set(GP[0] - 0.18, y0, ZF); pud.userData.mancha.visible = false;
      band.visible = true; band.position.set(GP[0] + 0.12, y2, ZF - 0.02); band.rotation.set(0, 0, 0);
      lt.visible = true; lt.position.set(...local(gel.pg, gel.binLocal(1, -0.2)));
      fr.visible = true; fr.position.set(...local(gel.pg, gel.binLocal(1, 0.12)));
      const puxador = local(gel.pg, [-gel.L / 2 + 0.06, gel.A * 0.6, 0.08]);
      if (t < 1.0) ma = { mundo: puxador }; else ma = { local: [-0.3, 1.0 + 0.25 * S(t, 1.0, 1.4), 0.3] };
      chef.expressao(t > 1.5 ? 'susto' : 'feliz');
      olhar = add3(GP, [0, y1, 0.2]);
      depois.push(() => {});
    } else if (t < B.s2) {
      // ============ gancho: close de um pote com bactéria crescendo; o ar de dentro esquenta
      potes.set(LOT); gel.calor(S(t, B.s1, B.s1 + 1.5));
      const top = add3(LOT[2].slice(0, 3), [0, 0.16, 0.06]);
      bacG.set(t, top, 0.09, 1.2, (i) => S(t, B.s1 + 0.1 + (i / 40) * 3.5, B.s1 + 0.4 + (i / 40) * 3.5));
    } else if (t < B.s3) {
      // ============ 1/3 lotada
      potes.set(LOT);
    } else if (t < B.s4) {
      // ============ deixa um vão: os potes se afastam (dois saem) e as setas de ar passam
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, add3(GP, [0, 0, 0.75]), Math.PI);
      const k = S(t, B.s3 + 0.15, B.s3 + 1.4);
      potes.set(mixPotes(LOT, VAO, k));
      setas.set(t, trilhasAr.slice(0, 2), k > 0.9);
      // a mão empurra o pote da esquerda
      mb = { mundo: add3(mixPotes(LOT, VAO, k)[2].slice(0, 3), [-0.07, 0.06, 0.0]) };
      if (k > 0.98) some = true;
      okEm(add3(GP, [0, y1 + 0.24, 0.2]), S(t, T.apertado - 0.9, T.apertado - 0.6));
    } else if (t < B.s5) {
      // ============ apertado: setas batem e param
      potes.set(LOT);
      setas.set(t, trilhasAr.slice(0, 2), true, () => 0.18);
      marca(X1, add3(GP, [0, y1 + 0.24, 0.2]), S(t, B.s4 + 0.6, B.s4 + 0.9));
    } else if (t < B.s7) {
      // ============ 2/3 bandeja do mercado pingando no pudim; depois as pessoinhas (57%)
      potes.set(VAO.slice(0, 3).map((p) => [p[0], p[1], ZT, p[3], p[4], p[5]]));
      band.visible = true; band.position.set(GP[0] - 0.15, y1, ZF); band.rotation.set(0, 0, 0);
      pud.visible = true; pud.position.set(GP[0] - 0.12, y0, ZF + 0.02); pud.userData.mancha.visible = t > B.s5 + 2.2;
      const ponta = add3(band.position.toArray(), [0.1, -0.005, 0.06]);
      pingos.set(t, B.s5 + 0.6, B.s7, ponta, add3(pud.position.toArray(), [0.015, 0.088, 0.01]), 0.004);
    } else if (t < B.s8) {
      // ============ pote fechado, na prateleira de baixo (a mão leva)
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, add3(GP, [0.05, 0, 0.72]), Math.PI);
      potes.set(VAO);
      pud.visible = true; pud.position.set(GP[0] - 0.18, y0, ZF); pud.userData.mancha.visible = false;
      const k = S(t, B.s7 + 0.1, T.baixo + 0.3);
      const p = mix3([GP[0] + 0.17, y1 + 0.02, ZF + 0.02], [GP[0] + 0.17, y0, ZF], k);
      p[1] += 0.05 * Math.sin(Math.PI * k);
      poteC.visible = true; poteC.position.set(...p); poteC.rotation.set(0, 0, 0);
      const solta = S(t, T.baixo + 0.4, T.baixo + 0.7);
      if (solta < 0.5) { mb = { mundo: local(poteC, poteC.userData.pega) }; depois.push(() => prende(poteC, chef, 1, poteC.userData.pega)); }
      else some = true;
      okEm(add3([GP[0] + 0.17, y0, ZF], [0, 0.2, 0.05]), S(t, T.baixo + 0.5, T.baixo + 0.8));
    } else if (t < B.s9) {
      // ============ flashback: o caldo pinga no pudim, X vermelho
      band.visible = true; band.position.set(GP[0] - 0.15, y1, ZF);
      pud.visible = true; pud.position.set(GP[0] - 0.12, y0, ZF + 0.02); pud.userData.mancha.visible = t > T.pinga;
      potes.set(VAO.slice(0, 3).map((p) => [p[0], p[1], ZT, p[3], p[4], p[5]]));
      pingos.set(t, B.s8 + 0.1, B.s9, add3(band.position.toArray(), [0.1, -0.005, 0.06]), add3(pud.position.toArray(), [0.015, 0.088, 0.01]), 0.004);
      marca(X1, add3(pud.position.toArray(), [0.12, 0.12, 0.05]), S(t, T.pinga + 0.2, T.pinga + 0.5), 0.8);
    } else if (t < B.s12) {
      // ============ 3/3 quente demais; depois ATÉ 4 °C (o ar volta a azular)
      arrumada();
      const kq = t < B.s11 ? S(t, B.s9 + 0.2, B.s9 + 1.6) : 1 - S(t, T.quatro, T.quatro + 0.8);
      gel.calor(kq);
      if (t >= B.s10 && t < B.s11) { comChef = true; posa(chef, CH, 0.75); chef.expressao('meh'); olhar = add3(GP, [0, 1.0, 0.2]); ma = { local: [-0.18, 1.35, 0.22] }; }
    } else if (t < B.s13) {
      // ============ macro: a listéria se multiplica no presunto
      bacL.set(t, add3(M1, [0, -0.1, 0.4]), 1.0, 0.8, (i) => S(t, B.s12 + 0.2 + (i / 70) * 3.8, B.s12 + 0.5 + (i / 70) * 3.8));
    } else if (t < B.s14) {
      // ============ calorão + geladeira cheia: sol na janela, ela abana o rosto
      comChef = true;
      posa(chef, CH, 0.4);
      potes.set(CHEIA); gel.calor(0.5);
      ma = { local: [-0.34, 1.3 + 0.04 * Math.sin(t * 10), 0.22] };
      chef.expressao('meh');
      olhar = JAN;
    } else if (t < B.s15) {
      // ============ mais frio: a mão gira o botão; depois "amanhã"
      comChef = true; semCorpo = true; maoEsc = 0.55;
      posa(chef, add3(bt.position.toArray(), [0.05, -1.6, 0.6]), Math.PI);
      potes.set(CHEIA);
      const gira = S(t, B.s14 + 0.2, B.s14 + 1.0);
      bt.userData.ajusta(gira);
      if (t < B.s14 + 1.15) mb = { mundo: local(bt, [0.01, -0.01, 0.045]) }; else some = true;
    } else if (t < B.s17) {
      // ============ porta fechada, a folha passa pela borracha: não veda
      gel.abre(0);
      comChef = true; semCorpo = true; maoEsc = 0.55;
      const borda = add3(GP, [-gel.L / 2, 1.05, gel.P / 2 + 0.03]);
      posa(chef, add3(borda, [-0.55, -1.45, 0.35]), 1.2);
      const entra = S(t, B.s15 + 0.2, T.folha + 0.6), sai = S(t, T.passa, T.passa + 1.2);
      const x = borda[0] + 0.12 * entra - 0.22 * sai;
      fl.visible = true; fl.position.set(x - 0.06, borda[1], borda[2] - 0.02); fl.rotation.set(0, 0, 0);
      mb = { mundo: [x - 0.17, borda[1] - 0.05, borda[2] + 0.01] };
    } else if (t < B.s18) {
      // ============ leite e frios saem da porta e vão pra dentro (a mão leva um de cada vez)
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, add3(GP, [0.25, 0, 0.95]), Math.PI - 0.2);
      potes.set(VAO);
      poteC.visible = true; poteC.position.set(GP[0] + 0.17, y0, ZF);
      pud.visible = true; pud.position.set(GP[0] - 0.18, y0, ZF); pud.userData.mancha.visible = false;
      const kL = S(t, B.s17 + 0.15, T.frios), kF = S(t, T.frios + 0.1, T.onde + 1.0);
      const lA = local(gel.pg, gel.binLocal(1, -0.2)), lB = [GP[0] - 0.22, y2, ZT + 0.04];
      const fA = local(gel.pg, gel.binLocal(1, 0.12)), fB = [GP[0] + 0.15, y2, ZT + 0.04];
      const pl = mix3(lA, lB, kL); pl[1] += 0.06 * Math.sin(Math.PI * kL);
      const pf = mix3(fA, fB, kF); pf[1] += 0.06 * Math.sin(Math.PI * kF);
      lt.visible = fr.visible = true; lt.position.set(...pl); fr.position.set(...pf);
      const nL = kL > 0.02 && kL < 0.98, nF = kF > 0.02 && kF < 0.98;
      if (nL) { mb = { mundo: local(lt, lt.userData.pega) }; depois.push(() => prende(lt, chef, 1, lt.userData.pega)); }
      else if (nF) { mb = { mundo: local(fr, fr.userData.pega) }; depois.push(() => prende(fr, chef, 1, fr.userData.pega)); }
      else some = true;
      okEm(add3(lB, [0.15, 0.25, 0.1]), S(t, T.onde + 1.1, T.onde + 1.4));
    } else {
      // ============ fecho e capa do Vol. 06
      arrumada();
      if (t >= B.s19) {
        comChef = true;
        posa(chef, add3(FS, [-0.62, 0, -0.1]), 0.15);
        const aponta = S(t, B.s19 + 0.1, B.s19 + 0.6);
        mb = { local: mix3([0.3, 0.5, 0.08], [0.52, 1.36 + 0.012 * Math.sin(t * 3), 0.22], aponta) };
        olhar = add3(FS, [1.0, 1.6, 3]);
      }
    }

    // pessoas
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    if (comChef) {
      chef.g.visible = !some;
      if (olhar) olha(chef, olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      corpoVis(!semCorpo);
      const fino = maoEsc < 0.9 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();
    sombra(t >= B.s12 && t < B.s13 ? M1 : add3(FS, [0, 0.9, -0.6]));

    // ---------------- tela
    tela.pin(topo, 0.5, 0.068, 0.66, topo.userData.larg, 0.4);
    const iC = t < T.primeiro ? -1 : t < B.s5 ? 0 : t < B.s9 ? 1 : 2;
    cont.forEach((p, i) => { p.visible = i === iC; if (p.visible) tela.pin(p, 0.5, 0.149, 0.2, p.userData.larg, 0.4); });
    const kg = t < B.s1 ? 0 : S(t, B.s1, B.s1 + 0.3) * (1 - S(t, T.primeiro - 0.3, T.primeiro));
    grave.visible = kg > 0.01; if (grave.visible) tela.pin(grave, 0.5, 0.149, 0.52, grave.userData.larg, 0.4, kg);
    cards.forEach((cd, i) => {
      cd.visible = t < B.s1;
      if (!cd.visible) return;
      tela.pin(cd, 0.23 + i * 0.27, 0.25 + 0.014 * Math.sin(t * 3.2 + i * 1.7), 0.23, cd.userData.larg, 0.4, 1 + 0.07 * Math.max(0, Math.sin(t * 5 - i * 0.9)));
      cd.rotateZ(0.14 * Math.sin(t * 2.4 + i * 2.1));
    });
    const kp = tela.janela(pess, t, T.numa - 0.1, B.s7 - 0.1, 0.5, 0.25, 0.8, pess.userData.larg, 0.4);
    if (kp > 0) pess.userData.set(5.72 * S(t, T.metade - 0.4, T.metade + 0.5));
    tela.janela(usp, t, T.metade - 0.2, B.s7 - 0.1, 0.5, 0.345, 0.5, usp.userData.larg, 0.4);
    tela.janela(ate4, t, T.certo + 0.2, B.s12 - 0.05, 0.5, 0.27, 0.42, ate4.userData.larg, 0.4);
    tela.janela(fda, t, B.s12 + 0.1, B.s13 - 0.05, 0.5, 0.72, 0.2, fda.userData.larg, 0.4);
    tela.janela(hoje, t, T.mexe - 0.1, T.outro, 0.5, 0.27, 0.3, hoje.userData.larg, 0.4);
    tela.janela(amanha, t, T.outro, B.s15 - 0.05, 0.5, 0.27, 0.34, amanha.userData.larg, 0.4);
    tela.janela(bloco, t, T.espaco - 0.05, B.s19 - 0.3, 0.5, 0.33, 0.86, bloco.userData.larg, 0.4);
    const kc = t < T.essas + 0.15 ? 0 : pop(t, T.essas + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.76, 0.42, 0.34, capa.userData.larg, 0.3, kc);
  }
  function okEm(p, k) { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); }

  const rotulos = [
    { texto: 'Não veda', de: T.passa + 0.6, ate: B.s17 - 0.1, alvo: add3(GP, [-gel.L / 2 - 0.12, 0.92, gel.P / 2 + 0.05]) },
  ];
  return { camera, atualizar, rotulos };
}
