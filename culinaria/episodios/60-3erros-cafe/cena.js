// Culinária, Ep. 60, linha D ("3 erros"), B1: 3 ERROS NO CAFÉ (coado). 100% 3D, base: modelo-curiosidade-cena.js
// (texto fixo no topo, cortes secos, macros em cenários separados) com a cozinha e as mãos do Ep. 58.
// Erro 1: água toda de uma vez (jorro grosso; dois coadores com alturas diferentes; corte com fio fino).
// Erro 2: pacote aberto o mês todo (armário ao lado do fogão aceso; abre e fecha soltando aroma; barra de aroma).
// Erro 3: pó no olho (colher montanha / quase vazia; 270 xicrinhas que se organizam pela cor, UC DAVIS · 2020;
// dentro da xícara: pó demais / pó de menos; mede sempre igual; menos pó / mais pó).
// Regras: nada de água quente, fervura, vapor ou temperatura em lugar nenhum; sem marca; sem moldura com rosto;
// objeto na mão preso pela pega DEPOIS do IK; legenda a 80%; bloco do aprendizado por 1,5 s ou mais;
// capa do Vol. 05 no lado oposto ao dela, sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, ruido } from 'anim';
import { Nuvem, ZERO } from './efeitos.js';
import { cozinha, fogao, Cozinheira, check } from './modelos.js';
import { Tela, S, janela, mix3, orb, roteiroCamera, Fio, placaLinhas } from './calmo.js';
import * as AC from './acoes.js';
import { chao, bancada, salaMacro, ceu } from './cenarios.js';
import {
  COR, xicara, capaApostila, pilula, ilha, Jarra, Coador, chaleira, Pacote, Armario, colherPo, medidor,
  Xicrinhas, CopoCorte, barraAroma, corForca, cardNumero,
} from './pecas60.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['terceiro', 'amargo', 'aguado', 'jorro', 'fio', 'fino', 'aroma', 'trinta', 'olho', 'duzentos', 'setenta', 'força', 'demais', 'menos', 'colher', 'cem', 'Mais', 'apostila', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const qf = (s, n = 1) => tempos.quando(s, n).fim;
  const FIM = tempos.duracao || tempos.palavras.at(-1).fim + 0.6;
  const T = {
    primeiro: q('primeiro'), agua: q('Água'), jorro: q('Com jorro'), altura: q('altura'), fio: q('Com fio'), vai: q('Vai em'),
    segundo: q('segundo'), armario: q('armário'), pacote: q('Pacote aberto'), abrindo: q('Abrindo'), trinta: q('trinta'), compra: q('Compra'),
    longe: q('longe'), agora: q('E agora'), olho: q('olho'), montanha: q('montanha'), outro: q('No outro'), quase: q('quase nada'),
    painel: q('painel'), duzentos: q('duzentos'), mudou: q('mudou'), forca: q('força'), casa: q('Em casa', 2), quanta: q('quanta'),
    demais: q('Pó demais'), amargo: q('amargo', 3), azedo: q('azedo'), trava: q('trava'), menos: q('Pó de menos'), aguado: q('aguado', 3),
    mede: q('Pra começar'), mesma: q('pra cada'), cem: q('cem'), amargou: q('Amargou'), menosPo: q('Menos pó'), ralo: q('ralo'), maisPo: q('Mais pó'),
    recap: q('fio fino', 3), pequeno: q('pequeno'), medido: q('medido'), essa: q('Essa'), link: q('Link'),
  };
  const A0 = q('O terceiro') - 0.05;     // corte da abertura ("Você provavelmente comete esses três erros...") para o gancho
  const B = {
    s1: T.primeiro - 0.1, s2: T.agua - 0.12, s3: T.jorro - 0.12, s4: T.fio - 0.12, s5: T.vai - 0.12, s6: T.segundo - 0.12,
    s7: T.pacote - 0.12, s8: T.abrindo - 0.12, s9: T.compra - 0.12, s10: T.agora - 0.12, s11: T.olho - 0.4, s11b: T.outro - 0.1,
    s12: T.painel - 0.12, s13: T.mudou - 0.12, s14: T.casa - 0.12, s15: T.demais - 0.12, s15b: T.menos - 0.1, s16: T.mede - 0.12,
    s17: T.amargou - 0.12, s18: T.recap - 0.12, s19: T.essa - 0.12,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9], TOPO = 0.92;
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const ESC = 1.3;                                   // escala dos objetos (a Cozinheira também é 1,3)
  const EST = [-0.62, TOPO, 0.76];                   // estação do café na ilha
  const jarra = new Jarra(); jarra.g.scale.setScalar(ESC); jarra.g.position.set(...EST); scene.add(jarra.g);
  const cd = new Coador(); cd.g.scale.setScalar(ESC); cd.g.position.set(...add3(EST, [0, jarra.H * ESC, 0])); scene.add(cd.g);
  const CT = add3(cd.g.position.toArray(), [0, cd.topo[1] * ESC, 0]);              // boca do coador
  const PONTA = add3(cd.g.position.toArray(), [0, cd.ponta[1] * ESC - 0.004, 0]); // de onde pinga
  const chef = new Cozinheira(); chef.g.scale.setScalar(ESC); scene.add(chef.g);
  const CH = [-0.1, 0, 0.24];
  const ch1 = chaleira(); ch1.scale.setScalar(ESC); scene.add(ch1);
  const ch2 = chaleira(); ch2.scale.set(-ESC, ESC, ESC); scene.add(ch2);   // espelhada: bico para +x (mão direita)
  const PK = [-1.0, TOPO, 0.74];
  const pac = new Pacote(); pac.g.scale.setScalar(ESC); scene.add(pac.g);
  const pacP = new Pacote(); pacP.g.scale.setScalar(ESC * 0.7); scene.add(pacP.g);
  const arm = new Armario(); const ARM = [-0.82, 1.55, -0.85]; arm.g.position.set(...ARM); scene.add(arm.g);
  const pacA = new Pacote(); pacA.g.scale.setScalar(ESC); scene.add(pacA.g);
  const col = colherPo(); col.scale.setScalar(ESC); scene.add(col);
  const med = medidor(); med.scale.setScalar(ESC); scene.add(med);
  const xA = xicara(); xA.scale.setScalar(ESC * 1.3); scene.add(xA);
  const xR = xicara(); xR.scale.setScalar(ESC * 1.3); scene.add(xR);
  const xS = xicara(); xS.scale.setScalar(ESC); scene.add(xS);
  const fioAgua = new Fio(scene, COR.agua, { opacidade: 0.8 });
  const fioAgua2 = new Fio(scene, COR.agua, { opacidade: 0.8 });
  const pingo = new Fio(scene, COR.cafe, { opacidade: 0.95 });
  const pingo2 = new Fio(scene, COR.cafe, { opacidade: 0.95 });
  const po = new AC.Po(scene, COR.po, { n: 60, nuvem: 0 });
  const aroma = new Nuvem(scene, 18, '#a87a52', { opacidade: 0.38, ordem: 9 });
  const respingo = new AC.Respingo(scene, COR.po, 12);
  const OK1 = check(0.08); scene.add(OK1);

  // ---------------------------------------------------------------- estúdio dos dois coadores (x 40)
  const STU = [40, 0, 0];
  scene.add(grupo([chao(10, '#ffe9cf')], STU));
  const bS = bancada(1.6); bS.scale.y = 0.75; bS.position.set(...add3(STU, [0, 0, 0.35])); scene.add(bS);
  const TOPO_S = 0.93 * 0.75;
  const E1 = add3(STU, [-0.44, TOPO_S, 0.14]), E2 = add3(STU, [0.44, TOPO_S, 0.14]);
  const jS1 = new Jarra(); jS1.g.scale.setScalar(ESC); jS1.g.position.set(...E1); scene.add(jS1.g);
  const jS2 = new Jarra(); jS2.g.scale.setScalar(ESC); jS2.g.position.set(...E2); scene.add(jS2.g);
  const cS1 = new Coador(); cS1.g.scale.setScalar(ESC); cS1.g.position.set(...add3(E1, [0, jS1.H * ESC, 0])); scene.add(cS1.g);
  const cS2 = new Coador(); cS2.g.scale.setScalar(ESC); cS2.g.position.set(...add3(E2, [0, jS2.H * ESC, 0])); scene.add(cS2.g);
  const CT1 = add3(cS1.g.position.toArray(), [0, cS1.topo[1] * ESC, 0]), CT2 = add3(cS2.g.position.toArray(), [0, cS2.topo[1] * ESC, 0]);
  const CHS = add3(STU, [0, 0, -0.26]);

  // ---------------------------------------------------------------- macros (salas separadas)
  const M1 = [60, 2, 0], M2 = [80, 2, 0], M3 = [100, 2, 0];
  for (const [p, c] of [[M1, '#fff1e2'], [M2, '#3b4a5e'], [M3, '#3b4a5e']]) { const s = salaMacro(c); s.position.set(...p); scene.add(s); }
  const cdC = new Coador({ corte: true }); cdC.g.scale.setScalar(8); cdC.g.position.set(...add3(M1, [0, -0.55, 0])); scene.add(cdC.g);
  const fioC = new Fio(scene, COR.agua, { opacidade: 0.8 });
  const pingoC = new Fio(scene, COR.cafe, { opacidade: 0.95 });
  const giro = new AC.Respingo(scene, COR.poClaro, 1);
  const grade = new Xicrinhas(scene, 270);
  const copo = new CopoCorte(scene); copo.g.position.set(...add3(M3, [0, -0.7, 0]));

  // ---------------------------------------------------------------- tela: texto fixo, contador, fonte, bloco, capa
  const tela = new Tela(W, H);
  const topo = placaLinhas(['3 ERROS NO CAFÉ'], { faixa: false, borda: '#ff3b2f', lh: 0.1, fonte: 0.62, larg: 0.62 });
  topo.userData.set([1]); scene.add(topo);
  const cont = ['1/3', '2/3', '3/3'].map((s, i) => { const p = pilula(s, i === 2 ? { fundo: '#e0261b', cor: '#ffffff', larg: 0.22, alt: 0.12 } : { larg: 0.22, alt: 0.12 }); scene.add(p); return p; });
  const pior = pilula('O 3º É O PIOR', { fundo: '#e0261b', cor: '#ffffff', larg: 0.5, alt: 0.12 }); scene.add(pior);
  const fonte = pilula('UC DAVIS · 2020', { fundo: '#ffffff', larg: 0.46, alt: 0.11 }); scene.add(fonte);
  const n270 = pilula('270 CAFÉS', { larg: 0.5, alt: 0.14 }); scene.add(n270);
  const barra = barraAroma(); scene.add(barra);
  const cards = [['#ffd23f', 1], ['#ff8a3d', 2], ['#e0261b', 3]].map(([c, n]) => { const m = cardNumero(n, c); scene.add(m); return m; });
  const bloco = placaLinhas(['1 · ÁGUA EM FIO FINO', '2 · PACOTE PEQUENO E FECHADO', '3 · PÓ MEDIDO SEMPRE IGUAL'], { faixa: false, borda: '#1b1b1b', lh: 0.085, fonte: 0.5, larg: 0.66 });
  bloco.userData.set([1, 1, 1]); scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol05.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera (cortes secos, empurrão lento)
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const MEIO = (t, o = {}) => P(t, [-0.38, 1.3, 0.55], 3.1, 12, 8, o);
  const cam = roteiroCamera([
    P(0, [-0.32, 1.3, 0.5], 4.1, 16, 9, { ty: 0.72, empurra: 0.96 }),                   // abertura: ela no jorrão, embaixo; 3 cards em cima
    P(A0, add3(CT, [0.14, 0.09, 0]), 1.38, 8, 28, { empurra: 0.94 }),                 // s0 gancho: jorrão em close
    P(B.s1, add3(EST, [0, 0.19, 0]), 1.12, -8, 5, { empurra: 0.96 }),             // s1 pinga rápido na jarra
    MEIO(B.s2),                                                                       // s2 ela vira a chaleira toda
    P(B.s3, add3(STU, [0, 1.15, 0.15]), 3.9, 0, 15, { empurra: 0.97 }),               // s3 dois coadores
    P(B.s4, add3(M1, [0, 0.0, 0]), 4.4, 0, 4, { empurra: 0.94 }),                    // s4 corte com fio fino
    MEIO(B.s5, { gira: -1 }),                                                         // s5 fio fino em círculos
    P(B.s6, add3(ARM, [0.27, -0.15, 0]), 3.45, 2, 4, { empurra: 0.97 }),             // s6 armário abre (fogão aceso embaixo)
    P(B.s7, add3(ARM, [0.0, 0.14, 0]), 0.85, 8, 4, { ty: 0.6, empurra: 0.94 }),               // s7 pacote com prendedor
    P(B.s8, add3(PK, [0.02, 0.17, 0]), 1.05, -10, 18, { ty: 0.58, empurra: 0.95 }),            // s8 abre e fecha, aroma foge
    MEIO(B.s9),                                                                       // s9 pacote pequeno fechado
    P(B.s10, add3(PK, [0.03, 0.2, 0]), 1.0, -8, 26, { empurra: 0.94 }),             // s10 colher entra no pacote
    P(B.s11, add3(PK, [0.06, 0.24, 0]), 1.0, -6, 14, { empurra: 0.96 }),            // s11 montanha
    P(B.s11b, add3(PK, [0.06, 0.24, 0]), 1.0, 6, 14, { empurra: 0.96 }),            // s11b quase nada
    P(B.s12, M2, 3.4, 0, 0, { empurra: 0.97 }),                                       // s12 270 xicrinhas
    P(B.s13, M2, 3.4, 0, 0, { empurra: 0.95 }),                                       // s13 organizam pela cor
    P(B.s14, add3(CT, [0.05, 0.03, 0]), 0.62, -14, 30, { empurra: 0.95 }),           // s14 em casa: pó e água
    P(B.s15, add3(M3, [0, -0.05, 0]), 5.3, 0, 14, { empurra: 0.97 }),                     // s15 dentro da xícara
    P(B.s15b, add3(M3, [0, -0.05, 0]), 5.3, 4, 14, { empurra: 0.97 }),
    MEIO(B.s16),                                                                      // s16 mede sempre igual
    P(B.s17, [-0.6, TOPO + 0.1, 0.96], 1.6, 0, 20, { empurra: 0.96 }),              // s17 menos pó / mais pó
    P(B.s18, add3(EST, [0.15, 0.12, 0]), 1.0, 0, 16, { ty: 0.66, empurra: 0.97 }),   // s18 fecho: xícara e jarra, bloco em cima
    P(B.s19, [0.32, 1.4, 0.5], 5.6, 0, 5, { ty: 0.5, tx: 0.5, empurra: 0.98 }),     // s19 capa
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- ajudantes de pose (do Ep. 58)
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
  /** chaleira na mão i, inclinada `incl` (rad), com o bico em `bico`; devolve o alvo da mão e a função que prende */
  const chaleiraEm = (obj, i, incl, bico) => {
    const rot = [0, 0, incl];
    obj.rotation.set(...rot); obj.position.set(0, 0, 0);
    const alvo = AC.maoParaBico(obj, rot, bico);
    return { alvo, depois: () => { obj.rotation.set(...rot); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true); prende(obj, chef, i, obj.userData.pega); } };
  };
  const bico = (obj) => AC.bicoMundo(obj);
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const BG = { coz: ceu('#9fd6ff', '#fff4e2'), estudio: ceu('#fff3df', '#ffe2c4') };
  const todos = [jarra.g, cd.g, ch1, ch2, pac.g, pacP.g, pacA.g, col, med, xA, xR, xS, OK1, chef.g, jS1.g, jS2.g, cS1.g, cS2.g, cdC.g, copo.g];

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    for (const f of [fioAgua, fioAgua2, pingo, pingo2, fioC, pingoC]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    po.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    aroma.set([0, 0, 0], 0, t);
    respingo.set(t, []); giro.set(t, []);
    grade.esconder(); copo.set(t, 0.5, 0);
    cd.boiar(t, 0); cS1.boiar(t, 0); cS2.boiar(t, 0);
    arm.abre(0);
    chef.expressao('feliz');
    scene.background = BG.coz;
    let ma = null, mb = null, olhar = null, comChef = false, semCorpo = false, maoEsc = 1;
    const depois = [];

    // jarra e coador da estação (padrão)
    jarra.g.visible = true; cd.g.visible = true;
    cd.po(0.45); cd.agua(0); jarra.nivel(0.15, COR.cafe);

    if (t < B.s3) {
      // ============ s0 a s2: o jorrão (água toda de uma vez)
      comChef = true; semCorpo = t >= A0 && t < B.s2; maoEsc = semCorpo ? 0.72 : 1;
      posa(chef, CH, 0);
      ch1.visible = true;
      const vira = 1;                                      // o jorro já está caindo no quadro 0
      const incl = 0.25 + 0.75 * vira;
      const alvoBico = add3(CT, [0.03, 0.1 - 0.02 * vira, 0]);
      const cc = chaleiraEm(ch1, 0, incl, alvoBico);
      ma = { mundo: cc.alvo };
      depois.push(() => {
        cc.depois();
        const sobe = S(t, 0.3, A0 + 1.3);
        cd.agua(0.25 + 0.72 * sobe, COR.agua); cd.po(0.45);
        cd.boiar(t, sobe, 1);
        fioAgua.set(t, -1, B.s3 + 1, bico(ch1), add3(cd.g.position.toArray(), [0, 0.012 + cd.H * ESC * (0.25 + 0.72 * sobe), 0]), 0.017);
        respingo.set(t, Array.from({ length: 16 }, (_, k) => 0.35 + k * 0.45).map((te) => ({ t: te, pos: add3(CT, [0.02 * Math.sin(te * 7), -0.012, 0.02 * Math.cos(te * 5)]), tam: 1.3 })));
        pingo.set(t, 0.5, B.s3 + 1, PONTA, add3(EST, [0, 0.006 + jarra.H * ESC * 0.85 * (0.15 + 0.5 * S(t, 0.5, B.s3)), 0]), 0.0065);
        jarra.nivel(0.15 + 0.5 * S(t, 0.5, B.s3), corForca(0.22));
      });
      chef.expressao(t < A0 ? 'susto' : t < B.s2 ? 'feliz' : 'susto');
      olhar = CT;
    } else if (t < B.s4) {
      // ============ s3: dois coadores; jorro grosso baixo (fraco) e alto (forte)
      scene.background = BG.estudio;
      comChef = true;
      posa(chef, CHS, 0);
      jS1.g.visible = jS2.g.visible = cS1.g.visible = cS2.g.visible = true;
      ch1.visible = ch2.visible = true;
      const k = S(t, B.s3, B.s3 + 0.4);
      const b1 = add3(CT1, [0.03, 0.05, 0]), b2 = add3(CT2, [-0.03, 0.22, 0]);
      const c1 = chaleiraEm(ch1, 0, 0.3 + 0.6 * k, b1);      // mão esquerda: bico para -x (coador da esquerda)
      const c2 = chaleiraEm(ch2, 1, -(0.3 + 0.6 * k), b2);   // mão direita: chaleira espelhada, bico para +x
      ma = { mundo: c1.alvo }; mb = { mundo: c2.alvo };
      depois.push(() => {
        c1.depois(); c2.depois();
        const sobe = S(t, B.s3 + 0.2, T.fio);
        cS1.agua(0.3 + 0.5 * sobe, COR.agua); cS2.agua(0.3 + 0.5 * sobe, COR.agua);
        cS1.boiar(t, 1, 0.4); cS2.boiar(t, 1, 1.4);
        fioAgua.set(t, B.s3 + 0.25, B.s4 + 1, bico(ch1), add3(cS1.g.position.toArray(), [0, 0.012 + cS1.H * ESC * (0.3 + 0.5 * sobe), 0]), 0.011);
        fioAgua2.set(t, B.s3 + 0.25, B.s4 + 1, bico(ch2), add3(cS2.g.position.toArray(), [0, 0.012 + cS2.H * ESC * (0.3 + 0.5 * sobe), 0]), 0.011);
        const nv = 0.2 + 0.45 * S(t, B.s3 + 0.5, T.fio);
        jS1.nivel(nv, corForca(0.18)); jS2.nivel(nv, corForca(0.88));
        pingo.set(t, B.s3 + 0.5, B.s4 + 1, add3(cS1.g.position.toArray(), [0, 0.008, 0]), add3(E1, [0, 0.006 + jS1.H * ESC * 0.85 * nv, 0]), 0.006);
        pingo2.set(t, B.s3 + 0.5, B.s4 + 1, add3(cS2.g.position.toArray(), [0, 0.008, 0]), add3(E2, [0, 0.006 + jS2.H * ESC * 0.85 * nv, 0]), 0.006);
      });
      olhar = add3(STU, [0, 1.2, 1]);
      jarra.g.visible = cd.g.visible = false;
    } else if (t < B.s5) {
      // ============ s4: corte do coador, fio fino, a cor desce por igual
      scene.background = null;
      jarra.g.visible = cd.g.visible = false;
      cdC.g.visible = true;
      const k = S(t, B.s4, B.s5);
      cdC.po(0.5); cdC.agua(0.5 + 0.12 * k, COR.agua);
      cdC.mPo.color.set(new THREE.Color(COR.poClaro).lerp(new THREE.Color(COR.po), 0.3 + 0.4 * Math.sin(t * 2) ** 2));
      const topoC = add3(cdC.g.position.toArray(), [0, (0.012 + cdC.H * (0.5 + 0.12 * k)) * 9, 0.15]);
      fioC.set(t, B.s4, B.s5 + 1, add3(topoC, [0.05 * Math.sin(t * 2), 1.6, 0]), topoC, 0.035);
      cdC.boiar(t, 1, 0.3);
      pingoC.set(t, B.s4 + 0.2, B.s5 + 1, add3(cdC.g.position.toArray(), [0, 0.0, 0.1]), add3(cdC.g.position.toArray(), [0, -1.2, 0.1]), 0.03);
    } else if (t < B.s6) {
      // ============ s5: fio fino, devagar, em círculos
      comChef = true;
      posa(chef, CH, 0);
      ch1.visible = true;
      const a = (t - B.s5) * 3.2;
      const alvoBico = add3(CT, [0.025 * Math.cos(a), 0.06, 0.025 * Math.sin(a)]);
      const cc = chaleiraEm(ch1, 0, 0.55, alvoBico);
      ma = { mundo: cc.alvo };
      depois.push(() => {
        cc.depois();
        cd.agua(0.45, COR.caramelo); cd.po(0.45);
        fioAgua.set(t, B.s5 + 0.15, B.s6 - 0.2, bico(ch1), add3(cd.g.position.toArray(), [0.03 * Math.cos(a), 0.012 + cd.H * ESC * 0.45, 0.03 * Math.sin(a)]), 0.0035);
        pingo.set(t, B.s5 + 0.3, B.s6 + 1, PONTA, add3(EST, [0, 0.006 + jarra.H * ESC * 0.85 * 0.4, 0]), 0.0035);
        jarra.nivel(0.4, COR.caramelo);
      });
      olhar = CT;
    } else if (t < B.s8) {
      // ============ s6-s7: o armário abre ao lado do fogão aceso; o pacote aberto com prendedor
      for (let i = 0; i < 2; i++) fg.setFogo(i, 0.7, t);
      arm.abre(S(t, B.s6 + 0.1, B.s6 + 0.8));
      pacA.g.visible = true;
      pacA.g.position.set(...add3(ARM, [0.02, arm.piso, -0.02])); pacA.g.rotation.set(0, 0.15, 0);
      pacA.aberto(0, true);
      jarra.g.visible = cd.g.visible = false;
      if (t >= B.s7) { barra.userData.set(1 + Math.floor(29 * S(t, B.s7 + 0.2, B.s8 + 2.5) * 0.35), 1); }
    } else if (t < B.s9) {
      // ============ s8: abre e fecha o pacote várias vezes; o aroma foge; a barra desce até menos de 2/3
      comChef = true; semCorpo = true; maoEsc = 0.72;
      posa(chef, [-0.95, 0, 0.24], 0);
      pac.g.visible = true; pac.g.position.set(...PK); pac.g.rotation.set(0, 0, 0);
      const ciclo = (t - B.s8) / ((B.s9 - B.s8) / 4);
      const aberto = S(Math.sin(Math.PI * ciclo) ** 2, 0.15, 0.85);
      pac.aberto(aberto, true);
      const topoP = local(pac.g, [0, pac.A + 0.01, 0]);
      maoEsc = 0.6;
      ma = { mundo: local(pac.g, [-pac.L * 0.62, pac.A * 0.3, 0.0]) };
      mb = { mundo: add3(topoP, [pac.L * ESC * 0.62, 0.0 + 0.04 * aberto, 0.0]) };
      aroma.set(add3(topoP, [0, 0.03, 0]), aberto, t, { alt: 0.42, abertura: 0.04, vel: 0.8, tam: 0.034, deriva: [0.06, 0] });
      olhar = PK;
      jarra.g.visible = cd.g.visible = false;
    } else if (t < B.s10) {
      // ============ s9: pacote pequeno, bem fechado, na ilha; check
      comChef = true;
      posa(chef, CH, 0);
      pacP.g.visible = true;
      const desce = S(t, B.s9 + 0.2, B.s9 + 1.2);
      const DEST = [0.02, TOPO, 0.7];
      const pp = mix3(local(chef.corpo, [0.32, 0.95, 0.42]), DEST, desce);
      pp[1] += 0.06 * Math.sin(Math.PI * desce);
      pacP.g.position.set(...pp); pacP.g.rotation.set(0, -0.3, 0);
      pacP.aberto(0, true);
      const solta = S(t, B.s9 + 1.3, B.s9 + 1.7);
      const PEGA_P = [pacP.L * 0.55, pacP.A * 0.55, 0];
      if (solta < 0.5) { mb = { mundo: local(pacP.g, PEGA_P) }; depois.push(() => { if (desce < 0.99) prende(pacP.g, chef, 1, PEGA_P); }); }
      okEm(add3(DEST, [0, 0.36, 0.04]), S(t, T.longe, T.longe + 0.3));
      olhar = pp;
    } else if (t < B.s12) {
      // ============ s10-s11: a colher no pacote; montanha / quase nada
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, [-0.95, 0, 0.24], 0);
      pac.g.visible = true; pac.g.position.set(...PK); pac.g.rotation.set(0, 0, 0); pac.aberto(1, false);
      col.visible = true;
      const boca = local(pac.g, [0, pac.A, 0]);
      let pc, mt;
      if (t < B.s11) { const d = S(t, B.s10 + 0.1, B.s10 + 0.7), s = S(t, B.s10 + 0.9, B.s11); pc = add3(boca, [0.01, 0.1 - 0.12 * d + 0.18 * s, 0]); mt = s > 0.1 ? 1 : 0; }
      else if (t < B.s11b) { pc = add3(boca, [0.1, 0.17, 0.01]); mt = 1; }
      else { pc = add3(boca, [0.1, 0.17, 0.01]); mt = 0.08; }
      col.position.set(...pc); col.rotation.set(-0.15, 0, 0.2);
      col.userData.monte(mt);
      mb = { mundo: local(col, col.userData.pega) };
      depois.push(() => prende(col, chef, 1, col.userData.pega));
      ma = { mundo: local(pac.g, [-pac.L * 0.62, pac.A * 0.45, 0.01]) };
      olhar = boca;
      jarra.g.visible = cd.g.visible = false;
    } else if (t < B.s14) {
      // ============ s12-s13: 270 xicrinhas; depois se organizam pela força (cor)
      scene.background = null;
      jarra.g.visible = cd.g.visible = false;
      const NC = 15, NL = 18, dx = 0.118, dy = 0.118;
      const ordena = S(t, B.s13 + 0.2, B.s13 + 2.2);
      grade.set((i) => {
        const nasce = S(t, B.s12 + 0.05 + (i % NL) * 0.03 + Math.floor(i / NL) * 0.01, B.s12 + 0.35 + (i % NL) * 0.03 + Math.floor(i / NL) * 0.01);
        if (nasce < 0.01) return null;
        const a = [((i % NC) - (NC - 1) / 2) * dx, (Math.floor(i / NC) - (NL - 1) / 2) * -dy, 0];
        const r = grade.rank[i];
        const b = [((r % NC) - (NC - 1) / 2) * dx, (Math.floor(r / NC) - (NL - 1) / 2) * -dy, 0];
        const p = mix3(a, b, S(ordena, (i % 7) * 0.05, 0.65 + (i % 7) * 0.05));
        return [M2[0] + p[0], M2[1] + p[1] + 0.02 * Math.sin(t * 2 + i), M2[2] + 0.08 * Math.sin(Math.PI * ordena) * ruido(i, 3) + (1 - nasce) * -0.5];
      }, 0.042);
    } else if (t < B.s15) {
      // ============ s14: em casa, é quanto pó (colher) vai pra quanta água (medidor)
      comChef = true; semCorpo = true; maoEsc = 0.72;
      posa(chef, CH, 0);
      col.visible = true; med.visible = true;
      med.position.set(...add3(EST, [0.24, 0, 0.06])); med.rotation.set(0, -0.5, 0);
      const vira = S(t, B.s14 + 0.3, B.s14 + 0.9);
      const pc = add3(CT, [0.02, 0.08, 0.01]);
      col.position.set(...pc); col.rotation.set(-0.15 - 1.4 * vira, 0, 0.2);
      col.userData.monte(0.5 * (1 - vira));
      mb = { mundo: local(col, col.userData.pega) };
      depois.push(() => { prende(col, chef, 1, col.userData.pega); po.set(t, B.s14 + 0.5, B.s14 + 1.1, AC.bicoMundo(col), add3(CT, [0, -0.06, 0]), 0.8); cd.po(0.45 + 0.08 * vira); });
      olhar = CT;
    } else if (t < B.s16) {
      // ============ s15: dentro da xícara: pó demais / pó de menos
      scene.background = null;
      jarra.g.visible = cd.g.visible = false;
      const forte = t < B.s15b;
      copo.set(t, forte ? 0.95 : 0.12, 1);
    } else if (t < B.s17) {
      // ============ s16: mede sempre igual (mesma colher, do mesmo jeito, mesma água)
      comChef = true;
      posa(chef, CH, 0);
      col.visible = true; med.visible = true;
      med.position.set(...add3(EST, [0.24, 0, 0.06])); med.rotation.set(0, -0.5, 0);
      const nivela = S(t, B.s16 + 0.2, B.s16 + 0.9), vira = S(t, T.mesma + 0.2, T.mesma + 0.8);
      const pc = add3(CT, [0.04, 0.1, 0.02]);
      col.position.set(...pc); col.rotation.set(-0.15 - 1.4 * vira, 0, 0.2);
      col.userData.monte(lerp1(1, 0.5, nivela) * (1 - vira));
      mb = { mundo: local(col, col.userData.pega) };
      ma = null;
      depois.push(() => { prende(col, chef, 1, col.userData.pega); po.set(t, T.mesma + 0.4, T.mesma + 1.0, AC.bicoMundo(col), add3(CT, [0, -0.06, 0]), 0.8); });
      olhar = CT;
    } else if (t < B.s18) {
      // ============ s17: amargou? menos pó (escura clareia); ralo? mais pó (clara escurece)
      jarra.g.visible = cd.g.visible = false;
      xA.visible = xR.visible = true;
      xA.position.set(-0.78, TOPO, 0.96); xR.position.set(-0.42, TOPO, 0.96);
      xA.rotation.set(0, 0.4, 0); xR.rotation.set(0, 0.4, 0);
      xA.userData.cor(corForca(1.0 - 0.5 * S(t, T.menosPo + 0.1, T.menosPo + 0.8)));
      xR.userData.cor(corForca(0.02 + 0.48 * S(t, T.maisPo + 0.1, T.maisPo + 0.8)));
    } else {
      // ============ s18-s19: serve a xícara cor de caramelo; bloco; depois aponta a capa do Vol. 05
      comChef = t >= B.s19;
      posa(chef, CH, t >= B.s19 ? 0.05 : 0);
      xS.visible = true;
      const pp = add3(EST, [0.3, 0, 0.0]);
      xS.position.set(...pp); xS.rotation.set(0, 2.6, 0); xS.userData.cor(COR.caramelo);
      jarra.nivel(0.55, COR.caramelo);
      if (t >= B.s19) {
        const aponta = S(t, B.s19 + 0.1, B.s19 + 0.6);
        mb = { local: mix3([0.3, 0.5, 0.08], [0.52, 1.36 + 0.012 * Math.sin(t * 3), 0.22], aponta) };
        jarra.g.visible = cd.g.visible = xS.visible = false;   // fora do quadro largo: nada cortado na borda
      }
      olhar = t < B.s19 ? [-0.4, 1.6, 4] : [1.2, 1.6, 3];
    }

    // pessoas
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    if (comChef) {
      chef.g.visible = true;
      if (olhar) olha(chef, olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      corpoVis(!semCorpo);
      const fino = maoEsc < 0.9 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();
    const centro = t >= B.s3 && t < B.s4 ? add3(STU, [0, 0.95, 0.3]) : t >= B.s6 && t < B.s8 ? add3(ARM, [0, 0, 0.3]) : [-0.55, 0.95, 0.65];
    sombra(centro);

    // ---------------- tela
    tela.pin(topo, 0.5, 0.068, 0.62, topo.userData.larg, 0.4);
    const iC = t < T.primeiro ? -1 : t < B.s6 ? 0 : t < B.s10 ? 1 : 2;
    cont.forEach((p, i) => { p.visible = i === iC; if (p.visible) tela.pin(p, 0.5, 0.149, 0.2, p.userData.larg, 0.4, i === iC ? 1 : 0); });
    const kp = t < A0 ? 0 : S(t, A0, A0 + 0.3) * (1 - S(t, T.primeiro - 0.3, T.primeiro));
    cards.forEach((c, i) => {
      const k = t < A0 ? 1 : 0;
      c.visible = k > 0.01;
      if (!c.visible) return;
      tela.pin(c, 0.23 + i * 0.27, 0.25 + 0.014 * Math.sin(t * 3.2 + i * 1.7), 0.23, c.userData.larg, 0.4, k * (1 + 0.07 * Math.max(0, Math.sin(t * 5 - i * 0.9))));
      c.rotateZ(0.14 * Math.sin(t * 2.4 + i * 2.1));
    });
    pior.visible = kp > 0.01; if (pior.visible) tela.pin(pior, 0.5, 0.149, 0.42, pior.userData.larg, 0.4, kp);
    tela.janela(n270, t, T.duzentos - 0.1, B.s13 + 0.1, 0.5, 0.222, 0.42, n270.userData.larg, 0.4);
    tela.janela(fonte, t, B.s12 + 0.1, B.s14 - 0.05, 0.5, 0.71, 0.4, fonte.userData.larg, 0.4);
    const kb = t >= B.s7 && t < B.s9 ? 1 : 0;
    barra.visible = kb > 0;
    if (barra.visible) {
      const ab = S(t, B.s8 + 0.2, B.s9 - 0.3);
      const dia = t < B.s8 ? 1 : 1 + Math.round(29 * ab);
      barra.userData.set(dia, 1 - 0.38 * ab);
      tela.pin(barra, 0.5, 0.258, 0.6, barra.userData.larg, 0.4);
    }
    tela.janela(bloco, t, T.recap - 0.05, T.essa - 0.05, 0.5, 0.36, 0.86, bloco.userData.larg, 0.4);
    const kc = t < T.essa + 0.15 ? 0 : pop(t, T.essa + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.8, 0.4, 0.3, capa.userData.larg, 0.3, kc);
  }

  // ---------------------------------------------------------------- rótulos amarelos
  const rotulos = [
    { texto: 'Mais fraco', de: T.altura - 0.6, ate: B.s4 - 0.1, alvo: add3(E1, [0, 0.12, 0.1]) },
    { texto: 'Mais forte', de: T.altura - 0.3, ate: B.s4 - 0.1, alvo: add3(E2, [0, 0.12, 0.1]) },
    { texto: 'Amargo', de: T.amargo - 0.05, ate: B.s15b - 0.1, alvo: add3(M3, [-0.55, 0.5, 0.4]) },
    { texto: 'Azedo', de: T.azedo - 0.05, ate: B.s15b - 0.1, alvo: add3(M3, [0.55, 0.25, 0.4]) },
    { texto: 'Trava a boca', de: T.trava - 0.05, ate: B.s15b - 0.1, alvo: add3(M3, [0, 0.0, 0.4]) },
    { texto: 'Aguado', de: T.aguado - 0.05, ate: B.s16 - 0.1, alvo: add3(M3, [0, 0.4, 0.4]) },
    { texto: '100 ml', de: T.cem - 0.05, ate: B.s17 - 0.1, alvo: add3(EST, [0.24, 0.2, 0.06]) },
    { texto: 'Menos pó', de: T.menosPo - 0.1, ate: B.s18 - 0.1, alvo: [-0.78, TOPO + 0.16, 0.96] },
    { texto: 'Mais pó', de: T.maisPo - 0.1, ate: B.s18 - 0.1, alvo: [-0.42, TOPO + 0.16, 0.96] },
  ];

  return { camera, atualizar, rotulos };
}

function lerp1(a, b, k) { return a + (b - a) * k; }
