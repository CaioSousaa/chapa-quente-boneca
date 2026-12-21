// Culinária, Ep. 67: linguiça toscana na frigideira (receita, molde F3 com cena de diálogo). Vídeo 100% 3D.
// Cena 0 (0 a ATRASO_VOZ s): o rapaz (genérico: cabelo curto, camiseta lisa) frita com uma labareda cômica, gomos
// pretos e rachados, de braços cruzados; a fala dele ("Agora sim eu faço uma linguiça boa.") é o voz-rapaz.mp3.
// Depois a Bea: a Cozinheira abaixa o fogo; preta fora, crua dentro; truque (meia xícara de água e tampa, frigideira
// fria, fogo médio); corte transparente; pipoca de porco; o balão que racha no comprimento; destampa, rodelas na
// diagonal, doura sem sal, ponto (sem rosado; bebê de bochecha rosada); fecho com LINGUIÇA TOSCANA NA FRIGIDEIRA e a
// capa do Vol. 02. Regras: sem moldura/inset; a Cozinheira inteira só onde conta; nos closes só os braços entram; todo
// objeto se move preso à mão; legenda a 80%; sem termômetro; sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, Frigideira55, tampaVidro } from './pecas55.js';
import { capaApostila } from './pecas56.js';
import { pinca } from './pecas57.js';
import { xicara } from './pecas58.js';
import { Rapaz, Gomo, Rodelas, Fogo, Balao, GomoCorte, saleiro, bebe, seta, COR } from './pecas67.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['crua', 'tampa', 'pipoca', 'dobro', 'rosado'],
};

export const ATRASO_VOZ = 2.75;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
// a fala do rapaz (voz-rapaz.json), para a legenda da cena 0
const FALA_RAPAZ = [['Agora', 0.0, 0.56], ['sim', 0.72, 0.96], ['eu', 1.04, 1.12], ['faço', 1.2, 1.36], ['uma', 1.44, 1.52], ['linguiça', 1.6, 2.0], ['boa.', 2.16, 2.62]];

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    quer: q('Quer'), preta: q('Preta'), crua: q('crua'), vem: q('Vem'), tampa1: q('tampa.'), quatro: q('Quatro'), agua: q('água', 2),
    fogo1: q('Fogo médio,'), virando: q('virando'), vapor: q('O vapor'), nofogo: q('No fogo'), pipoca: q('pipoca'),
    esabe: q('E sabe'), atripa: q('A tripa', 2), dobro: q('dobro'), destampa: q('Destampa'), secar: q('secar'), corta1: q('Corta em'),
    fogo2: q('Fogo médio-alto'), dois: q('dois'), doura: q('Doura'), semsal: q('sem sal'), salgada: q('salgada'),
    ponto: q('Ponto'), meio: q('meio', 2), firme: q('Firme'), caldo: q('caldo'), rosadinha: q('Rosadinha'), volta: q('Volta', 2), bochecha: q('bochecha'),
    parabens: q('Parabéns'), agora: q('Agora'), apost: q('A versão'),
  };
  // a fala do rapaz entra na legenda antes da Bea
  tempos.palavras.unshift(...FALA_RAPAZ.map(([palavra, inicio, fim]) => ({ palavra, inicio, fim })));
  const B = {
    s1: ATRASO_VOZ, s2: T.preta - 0.12, s3: T.vem - 0.12, s4: T.quatro - 0.12, s5: T.fogo1 - 0.12, s6: T.vapor - 0.12, s7: T.nofogo - 0.12,
    s8: T.esabe - 0.12, s9: T.atripa - 0.12, s10: T.destampa - 0.12, s11: T.corta1 - 0.12, s12: T.fogo2 - 0.12, s13: T.doura - 0.12,
    s14: T.ponto - 0.12, s15: T.firme - 0.12, s16: T.rosadinha - 0.12, s17: T.parabens - 0.12, s18: T.apost - 0.12,
  };

  // ---------------------------------------------------------------- mundo
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  const W0 = [-0.95, TOPO, 0.75];
  const tab = tabua(0.32, 0.28); tab.position.set(...W0); scene.add(tab);
  tab.children[0].material = mat('#d9785f', { rugosidade: 0.7 });   // tábua da carne
  const WD = add3(W0, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const rap = new Rapaz(); rap.g.scale.setScalar(1.25); rap.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(rap.g);
  const CH = [-0.3, 0, 0.22], CHT = [-0.95, 0, 0.2];

  // ---------------------------------------------------------------- objetos
  const frig = new Frigideira55(); frig.g.scale.set(1.3, 1, 1.3); scene.add(frig.g);
  const RF = frig.R * 1.3;
  const tampa = tampaVidro(RF); scene.add(tampa);
  const tampaEsc = tampaVidro(RF); scene.add(tampaEsc);      // o escudo do rapaz na pipoca de porco
  const gomos = [0, 1, 2, 3].map(() => { const g = new Gomo(0.11, 0.018); scene.add(g.g); return g; });
  const gGrosso = new Gomo(0.05, 0.024); scene.add(gGrosso.g);
  const gCorte = new GomoCorte(0.11, 0.018); gCorte.g.scale.setScalar(1.6); scene.add(gCorte.g);
  const rod = new Rodelas(scene, 14);
  const rodPe = new Rodelas(scene, 8);   // o gomo ainda inteiro, como pilha de fatias de pé (encurta a cada corte)
  const fogo = new Fogo(scene, 14);
  const bal = new Balao(); scene.add(bal.g);
  const sal = saleiro(); scene.add(sal);
  const bb = bebe(); scene.add(bb);
  const bolhaBB = malha(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, depthTest: false, depthWrite: false }));
  bolhaBB.renderOrder = 11; scene.add(bolhaBB);
  bb.traverse((o) => { if (o.isMesh) { o.renderOrder = 12; o.material = o.material.clone(); o.material.depthTest = false; } });
  const st = seta(); scene.add(st);
  const pc = pinca(); scene.add(pc);
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const gf = garfo(); gf.scale.setScalar(0.8); scene.add(gf);
  const xic = xicara(); xic.scale.setScalar(1.15); scene.add(xic);
  const fioAgua = new Fio(scene, '#9fd8f5', { opacidade: 0.8 });
  const respingo = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#8a4a22', { rugosidade: 0.3 }), 24, { jit: 0.12 });
  const caldo = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat('#f3e2a8', { rugosidade: 0.1 }), 8, { jit: 0.01 });
  const fumaca = new Nuvem(scene, 16, '#7d828a', { opacidade: 0.7, ordem: 9 });
  const vapor = new Nuvem(scene, 20, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plNome = pilula('LINGUIÇA TOSCANA NA FRIGIDEIRA', { fundo: '#ffffff', larg: 0.94, alt: 0.15 });
  scene.add(plNome);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol02.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.03, 0]);
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 0.95, o.az ?? 0, o.el ?? 58, { ty: 0.47, empurra: 0.96, ...o });
  const closeTab = (t, o = {}) => P(t, add3(WD, [0, 0.04, 0]), o.d ?? 0.8, 0, o.el ?? 60, { ty: 0.47, empurra: 0.97, ...o });
  const MEIO = (t, x = -0.3, d = 3.3, o = {}) => P(t, [x, 1.3, 0.5], d, 0, o.el ?? 6, { ty: 0.5, ...o });
  const cam = roteiroCamera([
    P(0, [-0.3, 1.12, 0.62], 3.15, 0, 31, { ty: 0.5, empurra: 0.94, gira: 2 }),
    MEIO(B.s1, -0.05, 3.7),
    P(B.s2, add3(PZ, [0, 0.05, 0.02]), 0.62, 0, 30, { ty: 0.5, empurra: 0.94 }),
    MEIO(B.s3, -0.75, 3.8),
    closePan(B.s4), closePan(B.s5, { d: 1.05 }),
    P(B.s6, add3(PZ, [0, 0.05, 0]), 0.55, 0, 24, { ty: 0.5, empurra: 0.92 }),
    MEIO(B.s7, -0.45, 3.4, { el: 12 }),
    P(B.s8, add3(PZ, [0, 0.03, 0.0]), 0.55, 0, 62, { ty: 0.5, empurra: 0.93 }),
    P(B.s9, [-0.3, 1.45, 0.4], 0.95, 0, 8, { ty: 0.5, empurra: 0.95 }),
    closePan(B.s10), closeTab(B.s11, { d: 0.6, el: 50 }), closePan(B.s12, { d: 0.9 }), closePan(B.s13, { d: 0.9 }),
    closeTab(B.s14, { d: 0.6, el: 45 }), closeTab(B.s15, { d: 0.5, el: 40 }), closeTab(B.s16, { d: 0.65, el: 48 }), closePan(T.volta + 0.42, { d: 0.85 }),
    MEIO(B.s17, -0.8, 4.6),
    P(B.s18, [-0.82, 1.35, 0.45], 5.4, 0, 5, { ty: 0.5, tx: 0.4, empurra: 0.98 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PARTES = (who) => new Set(who.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const PB = PARTES(chef);
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  const BASE = () => local(frig.g, [0, 0.0095, 0]);
  const VAGAS = [[-0.035, -0.045], [0.035, -0.015], [-0.035, 0.025], [0.035, 0.055]];   // 4 gomos lado a lado
  const gomoEm = (g, p, rotY, e) => { g.g.visible = true; g.g.position.set(...p); g.g.rotation.set(0, rotY, 0); g.g.scale.setScalar(1); g.aplicar(e); };
  const despeja = (obj, i, alvo, entra, vira, sai, ang = 1.9, fora = [0.02, 0.08, -0.3], base = 0.5) => {
    const rot = [0, 0, base * (1 - vira) + ang * vira];
    const naMao = AC.maoParaBico(obj, rot, alvo);
    obj.visible = true;
    return { alvoMao: mix3(add3(naMao, fora), naMao, entra * (1 - sai)), depois: () => AC.prender(obj, chef, i, rot) };
  };
  const todos = [frig.g, tampa, tampaEsc, gGrosso.g, gCorte.g, bal.g, sal, bb, bolhaBB, st, pc, faca, gf, xic, X1, OK1, ...gomos.map((g) => g.g)];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tab.visible = true;
    rod.esconder(); rodPe.esconder(); fogo.set(t, PZ, RF, 0);
    for (const f of [respingo, caldo]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    fioAgua.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    fumaca.set([0, 0, 0], 0, t); vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    frig.g.visible = true; frig.g.position.set(...PZ); frig.setCabo(2.5); frig.setOleo(0); frig.setBolhas(t, []);
    frig.mOleo.color.set('#f2c43a'); frig.mOleo.opacity = 0.62;
    chef.expressao('feliz'); rap.expressao('feliz');
    let cm = null;    // a Cozinheira: { pos, rot, ma, mb, olhar, semCorpo, maoEsc }
    let rp = null;    // o rapaz:      { pos, rot, ma, mb, olhar }
    const depois = [];
    sombra(t >= B.s9 && t < B.s10 ? [-0.3, 1.2, 0.4] : [-0.4, 0.95, 0.6]);
    const b = BASE();
    const gomosNa = (e, n = 4, rot = 0.25, dy = (i) => 0) => gomos.forEach((g, i) => { if (i < n) gomoEm(g, add3(b, [VAGAS[i][0], dy(i), VAGAS[i][1]]), rot, e); });

    if (t < B.s1) {
      // ============ CENA 0: o rapaz, de braços cruzados, com a labareda e os gomos pretos e rachados
      il.userData.setFogo(1, t);
      frig.setOleo(0.04); frig.mOleo.color.set('#3a2010');
      fogo.set(t, add3(PZ, [0, 0.02, 0]), RF, 1);
      gomosNa({ cor: 2, racha: 1, dentro: 0 });
      fumaca.set(add3(b, [0, 0.03, -0.05]), 1, t, { alt: 0.45, abertura: 0.07, vel: 0.6, tam: 0.02 });
      respingo.set(t, 0.1, B.s1, add3(b, [0, 0.03, 0]), add3(b, [0, -0.02, 0.25]), 0.004);
      rp = { pos: [-0.6, 0, 0.3], rot: 0.3, ...Rapaz.cruzado(), olhar: c.pos };
      rap.expressao('feliz');
    } else if (t < B.s2) {
      // ============ a Cozinheira gira o botão (a labareda despenca), mão na cintura; o rapaz leva susto
      const gira = S(t, B.s1 + 0.2, B.s1 + 0.7);
      il.userData.setFogo(1 - 0.85 * gira, t);
      fogo.set(t, add3(PZ, [0, 0.02, 0]), RF, 1 - gira);
      frig.setOleo(0.04); frig.mOleo.color.set('#3a2010');
      gomosNa({ cor: 2, racha: 1, dentro: 0 });
      fumaca.set(add3(b, [0, 0.03, 0]), 1 - 0.5 * gira, t, { alt: 0.4, abertura: 0.08, vel: 0.5, tam: 0.025 });
      const CC = [0.38, 0, 0.18];
      posa(chef, CC, -0.35);
      const ap = add3(BOTAO, [-0.012 * gira, 0.035, 0.012 * gira]);
      const naCintura = S(t, B.s1 + 0.9, B.s1 + 1.3);
      cm = { pos: CC, rot: -0.35, ma: { mundo: mix3(ap, local(chef.corpo, [-0.27, 0.72, 0.1]), naCintura) }, mb: { local: [0.27, 0.72, 0.1] }, olhar: local(rap.cab.g, [0, 0, 0]) };
      rp = { pos: [-0.6, 0, 0.3], rot: 0.3, ...(t < B.s1 + 0.4 ? Rapaz.cruzado() : { a: { local: [-0.25, 1.15, 0.3] }, b: { local: [0.25, 1.15, 0.3] } }), olhar: local(chef.cab.g, [0, 0, 0]) };
      rap.expressao(t < B.s1 + 0.4 ? 'feliz' : 'susto');
      chef.expressao('meh');
    } else if (t < B.s3) {
      // ============ preta fora, crua dentro: a faca (na mão) parte um gomo
      il.userData.setFogo(0.15, t);
      frig.setOleo(0.04); frig.mOleo.color.set('#3a2010');
      const abre = S(t, T.crua - 0.2, T.crua + 0.3);
      gomosNa({ cor: 2, racha: 1, dentro: 0 }, 4);
      gomos[1].aplicar({ cor: 2, racha: 1, partir: abre, dentro: 0 });
      faca.visible = true;
      const g1 = gomos[1].g.position.toArray();
      const corte = 0.03 * Math.abs(Math.sin((t - B.s2) * 8)) * (1 - S(t, T.crua - 0.4, T.crua - 0.2));
      const pk = add3(g1, [0, 0.085 + corte + 0.04 * abre, 0]);
      faca.position.set(...mix3(add3(pk, [0.02, 0.1, -0.25]), pk, S(t, B.s2, B.s2 + 0.25))); faca.rotation.set(-0.2, 0.25 + Math.PI / 2, 0);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, [0, 0.1, 0]) }, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(chef, faca, 1, [0, 0.1, 0]));
      fumaca.set(add3(b, [0, 0.02, -0.04]), 0.4, t, { alt: 0.3, abertura: 0.05, vel: 0.4, tam: 0.014 });
    } else if (t < B.s4) {
      // ============ "Vem que eu mostro": ela levanta a xícara d'água e a tampa; o rapaz assiste
      const sobe = S(t, B.s3 + 0.1, B.s3 + 0.6);
      posa(chef, CH, 0);
      xic.visible = true; xic.rotation.set(0, 0, 0); xic.userData.agua.visible = true;
      xic.position.set(...local(chef.corpo, [0.34, 0.75 + 0.35 * sobe, 0.35]));
      tampa.visible = true; tampa.rotation.set(0.9, 0, 0.25); tampa.position.set(...local(chef.corpo, [-0.26, 0.7 + 0.25 * sobe, 0.42]));
      cm = { pos: CH, rot: 0, ma: { mundo: pega(tampa, tampa.userData.pega) }, mb: { mundo: pega(xic, xic.userData.pega) }, olhar: c.pos };
      depois.push(() => { prende(chef, xic, 1, xic.userData.pega); prende(chef, tampa, 0, tampa.userData.pega); });
      rp = { pos: [-1.3, 0, 0.24], rot: 0.4, ...Rapaz.cruzado(), olhar: local(chef.cab.g, [0, 0, 0]) };
      rap.expressao('meh');
      chef.expressao(t > T.vem + 0.35 && t < T.vem + 0.85 ? 'pisca' : 'feliz');
    } else if (t < B.s5) {
      // ============ quatro gomos inteiros na frigideira FRIA (na mão, um a um) e a meia xícara de água
      const viagens = [0, 1, 2, 3].map((i) => [B.s4 + 0.1 + i * 0.55, B.s4 + 0.55 + i * 0.55]);
      let alvo = null;
      gomos.forEach((g, i) => {
        const [a0, a1] = viagens[i];
        const pos = add3(b, [VAGAS[i][0], 0, VAGAS[i][1]]);
        if (t < a0 - 0.15) return;
        if (t < a1) {
          const k = S(t, a0 - 0.15, a1);
          gomoEm(g, mix3(add3(pos, [0.04, 0.12, -0.3]), add3(pos, [0, 0.01, 0]), k), 0.25, { cor: 0 });
          alvo = local(g.g, [0.05, 0.03, 0]);
          depois.push(() => prende(chef, g.g, 1, [0.05, 0.03, 0]));
        } else gomoEm(g, pos, 0.25, { cor: 0 });
      });
      const aW = viagens[3][1] + 0.1;
      const kA = S(t, aW + 0.3, T.agua + 0.4);
      frig.setOleo(0.25 * kA); frig.mOleo.color.set('#cfe9f2'); frig.mOleo.opacity = 0.55;
      if (alvo) cm = { pos: CH, rot: 0, mb: { mundo: alvo } };
      else if (t >= aW) {
        const entra = S(t, aW, aW + 0.3), vira = S(t, aW + 0.25, aW + 0.55) * (1 - S(t, B.s5 - 0.6, B.s5 - 0.35)), saiX = S(t, B.s5 - 0.35, B.s5 - 0.05);
        xic.userData.agua.visible = kA < 0.95;
        const d = despeja(xic, 1, add3(b, [0.05, 0.1, 0.02]), entra, vira, saiX, 1.7);
        cm = { pos: CH, rot: 0, mb: { mundo: d.alvoMao } };
        depois.push(() => { d.depois(); fioAgua.set(t, aW + 0.45, B.s5 - 0.5, () => AC.bicoMundo(xic), add3(b, [0, 0.01, 0]), 0.004); });
      } else cm = { pos: CH, rot: 0, mb: { mundo: add3(b, [0.06, 0.15, -0.3]) } };
      Object.assign(cm, { olhar: PZ, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s6) {
      // ============ fogo médio (botão), a pinça vira os gomos uma vez, a tampa desce
      const gira = S(t, B.s5 + 0.15, B.s5 + 0.6);
      il.userData.setFogo(0.5 * gira, t);
      frig.setOleo(0.25); frig.mOleo.color.set('#cfe9f2'); frig.mOleo.opacity = 0.55;
      frig.setBolhas(t, gira > 0.5 ? [[0, 0, 0.08, 0.5]] : []);
      const vira = S(t, T.virando - 0.1, T.virando + 0.6);
      gomosNa({ cor: 0.25 * vira }, 4, 0.25, (i) => 0.02 * Math.sin(Math.PI * S(t, T.virando - 0.1 + i * 0.12, T.virando + 0.25 + i * 0.12)));
      const desce = S(t, B.s6 - 0.9, B.s6 - 0.25);
      if (t < B.s5 + 0.8) {
        const ap = add3(BOTAO, [0.012 * gira, 0.035, 0.012 * gira]);
        cm = { pos: CH, rot: 0, mb: { mundo: mix3(add3(ap, [0.02, 0.12, -0.3]), ap, S(t, B.s5, B.s5 + 0.25) * (1 - S(t, B.s5 + 0.6, B.s5 + 0.8))) } };
      } else if (t < B.s6 - 0.95) {
        const k = S(t, B.s5 + 0.8, T.virando - 0.15) * (1 - S(t, T.virando + 0.85, B.s6 - 0.95));
        const ponta = add3(b, [0.0 + 0.03 * Math.sin((t - T.virando) * 4), 0.03, 0.0]);
        pc.visible = true; pc.position.set(...mix3(add3(ponta, [0.03, 0.14, -0.3]), ponta, k)); pc.rotation.set(-0.55, 0, -0.3); pc.userData.abre(0.2);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(pc, [0, 0.19, 0]) } };
        depois.push(() => prende(chef, pc, 1, [0, 0.19, 0]));
      } else {
        tampa.visible = true; tampa.rotation.set(0, 0, 0);
        tampa.position.set(...mix3(add3(b, [0.02, 0.16, -0.25]), add3(b, [0, frig.A - 0.0095 + 0.003, 0]), desce));
        cm = { pos: CH, rot: 0, mb: { mundo: mix3(pega(tampa, tampa.userData.pega), add3(b, [0.03, 0.2, -0.3]), S(t, B.s6 - 0.25, B.s6)) } };
        if (t < B.s6 - 0.25) depois.push(() => prende(chef, tampa, 1, tampa.userData.pega));
      }
      Object.assign(cm, { olhar: PZ, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s7) {
      // ============ corte transparente: o vapor cozinha o meio por igual; a tripa fica inteira
      il.userData.setFogo(0.5, t);
      frig.setOleo(0.25); frig.mOleo.color.set('#cfe9f2'); frig.mOleo.opacity = 0.55;
      frig.setBolhas(t, [[0, 0, 0.08, 0.6]]);
      tampa.visible = true; tampa.rotation.set(0, 0, 0); tampa.position.set(...add3(b, [0, frig.A - 0.0095 + 0.003, 0]));
      gCorte.g.visible = true; gCorte.g.position.set(...add3(b, [0, 0.0, 0.0])); gCorte.g.rotation.set(0, 0.15, 0);
      gCorte.aplicar(S(t, B.s6 + 0.3, B.s7 - 0.4));
      vapor.set(add3(b, [0, 0.015, 0]), 0.9, t, { alt: 0.04, abertura: 0.1, vel: 0.15, tam: 0.012 });
      okEm(add3(b, [0.1, 0.1, 0.05]), S(t, T.vapor + 1.9, T.vapor + 2.2));
    } else if (t < B.s8) {
      // ============ flash: no fogo alto ela estoura igual pipoca; o rapaz se protege atrás de uma tampa
      il.userData.setFogo(1, t);
      fogo.set(t, add3(PZ, [0, 0.02, 0]), RF, 0.85);
      frig.setOleo(0.04); frig.mOleo.color.set('#3a2010');
      gomosNa({ cor: 1.6, racha: 0.4 + 0.6 * S(t, B.s7 + 0.4, T.pipoca + 0.3), dentro: 0 }, 4, 0.25, (i) => 0.06 * Math.abs(Math.sin((t - B.s7) * 9 + i * 1.3)));
      respingo.set(t, B.s7 + 0.2, B.s8, add3(b, [0, 0.04, 0]), add3(b, [0, -0.02, 0.2]), 0.005);
      fumaca.set(add3(b, [0, 0.03, 0]), 0.8, t, { alt: 0.4, abertura: 0.08, vel: 0.6, tam: 0.025 });
      const RP = [-0.9, 0, 0.32];
      posa(rap, RP, 0.45);
      tampaEsc.visible = true; tampaEsc.rotation.set(Math.PI / 2 - 0.1, 0, 0);
      tampaEsc.position.set(...local(rap.corpo, [0, 1.22, 0.42]));
      rp = { pos: RP, rot: 0.45, a: { mundo: local(tampaEsc, [-RF * 0.9, 0, 0]) }, b: { mundo: local(tampaEsc, [RF * 0.9, 0, 0]) }, olhar: PZ };
      rap.expressao('susto');
    } else if (t < B.s9) {
      // ============ a rachadura no comprimento, destacada (seta)
      il.userData.setFogo(0.3, t);
      frig.setOleo(0.04); frig.mOleo.color.set('#3a2010');
      const g = gomos[0];
      gomoEm(g, add3(b, [0, 0, 0]), 0.0, { cor: 1.4, racha: 1, dentro: 0.2 });
      g.g.scale.setScalar(1.6);
      st.visible = true; st.position.set(...add3(b, [0, 0.06 + 0.012 * Math.sin(t * 8), 0])); st.quaternion.copy(tela.q); st.rotation.z += 0;
    } else if (t < B.s10) {
      // ============ o balão sob pressão: setas grossas em volta (o dobro), finas no comprimento; racha no comprimento
      bal.g.visible = true; bal.g.position.set(-0.3, 1.45, 0.4); bal.g.rotation.set(0, 0.35, 0);
      bal.aplicar(t, S(t, T.atripa + 1.0, T.atripa + 1.5), S(t, T.dobro - 0.1, T.dobro + 0.3));
    } else if (t < B.s11) {
      // ============ destampa (a mão tira a tampa) e a água ferve até secar
      il.userData.setFogo(0.5, t);
      const seca = S(t, T.destampa + 0.6, T.secar + 0.6);
      frig.setOleo(0.25 * (1 - seca) + 0.03); frig.mOleo.color.set('#cfe9f2').lerp(new THREE.Color('#e3b65a'), seca); frig.mOleo.opacity = 0.55;
      frig.setBolhas(t, [[0, 0, 0.08, 1 - 0.6 * seca]]);
      gomosNa({ cor: 0.6 + 0.2 * seca, dentro: 1 });
      const sobe = S(t, B.s10 + 0.1, T.destampa + 0.6);
      tampa.visible = sobe < 0.99;
      tampa.position.set(...mix3(add3(b, [0, frig.A - 0.0095 + 0.003, 0]), add3(b, [0.03, 0.18, -0.3]), sobe)); tampa.rotation.set(0, 0, 0);
      cm = { pos: CH, rot: 0, mb: tampa.visible ? { mundo: pega(tampa, tampa.userData.pega) } : { mundo: add3(b, [0.03, 0.22, -0.3]) }, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      if (tampa.visible) depois.push(() => prende(chef, tampa, 1, tampa.userData.pega));
      vapor.set(add3(b, [0, 0.01, 0]), 0.8 * (1 - seca), t, { alt: 0.2, abertura: 0.07, vel: 0.5, tam: 0.018 });
    } else if (t < B.s12) {
      // ============ corta em rodelas na diagonal (faca na mão), na tábua da carne
      const g = gomos[0];
      const cortes = S(t, B.s11 + 0.25, T.corta1 + 1.6);
      const NR = 6, XR = 0.05, WF = 0.11 / NR;      // o gomo vai de x -0.06 a +0.05 (na tábua); corta da ponta direita
      const nR = Math.floor(cortes * NR);
      g.g.visible = false;
      // a parte ainda inteira: fatias de pé, encostadas (a ponta cortada mostra o miolo)
      rodPe.set({ centro: WD, nv: NR, tripa: 0.8, dour: 0, r: 0.019, pe: true, esp: WF, pos: (i) => (i < nR ? [0, -9, 0] : add3(WD, [XR - (i + 0.5) * WF, 0, 0])) });
      // as cortadas: deitadas (fatia na diagonal), em duas fileiras à direita
      rod.set({ centro: WD, nv: nR, dour: 0, tripa: 0.8, r: 0.019, pos: (i) => add3(WD, [-0.035 + (i % 3) * 0.038, 0, i < 3 ? 0.06 : 0.1]), hq: 0 });
      faca.visible = true;
      const xc = WD[0] + XR - nR * WF - WF * 0.2;
      const pk = [xc, WD[1] + 0.085 + 0.025 * Math.abs(Math.sin((t - B.s11) * 9)), WD[2]];
      faca.position.set(...mix3(add3(pk, [0.02, 0.1, -0.25]), pk, S(t, B.s11, B.s11 + 0.25))); faca.rotation.set(-0.15, 0.7, 0);
      cm = { pos: CHT, rot: 0, mb: { mundo: pega(faca, [0, 0.1, 0]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(chef, faca, 1, [0, 0.1, 0]));
    } else if (t < B.s14) {
      // ============ rodelas numa camada (fogo médio-alto); a pinça vira; douram na própria gordura; o saleiro volta (X)
      il.userData.setFogo(0.75, t);
      frig.setOleo(0.03); frig.mOleo.color.set('#e3b65a');
      const vira = S(t, T.dois - 0.2, T.dois + 1.0);
      const dour = 0.3 + 0.4 * vira + 0.3 * S(t, B.s13, B.s14 - 0.5);
      rod.set({ centro: add3(b, [0, 0, 0]), R: 0.1, nv: 12, dour, tripa: 1 });
      frig.setBolhas(t, [[0, 0, 0.09, 0.9]]);
      if (t < B.s13) {
        const ponta = add3(b, [0.06 * Math.cos((t - T.dois) * 3), 0.02, 0.05 * Math.sin((t - T.dois) * 3)]);
        const k = S(t, T.dois - 0.5, T.dois - 0.2) * (1 - S(t, T.dois + 1.1, T.dois + 1.4));
        pc.visible = k > 0.01; pc.position.set(...mix3(add3(ponta, [0.03, 0.14, -0.3]), ponta, k)); pc.rotation.set(-0.55, 0, -0.3); pc.userData.abre(0.25);
        cm = { pos: CH, rot: 0, mb: pc.visible ? { mundo: pega(pc, [0, 0.19, 0]) } : { mundo: add3(b, [0.04, 0.2, -0.3]) } };
        if (pc.visible) depois.push(() => prende(chef, pc, 1, [0, 0.19, 0]));
      } else {
        const chega = S(t, T.semsal - 0.5, T.semsal - 0.1), volta = S(t, T.semsal + 0.3, T.salgada - 0.1);
        sal.visible = true;
        const sp = add3(b, [0.02, 0.1, 0.03]);
        sal.position.set(...mix3(add3(sp, [0.04, 0.06, -0.3]), sp, chega * (1 - volta))); sal.rotation.set(0, 0, 0.5 * chega * (1 - volta));
        cm = { pos: CH, rot: 0, mb: { mundo: pega(sal, sal.userData.pega) } };
        depois.push(() => prende(chef, sal, 1, sal.userData.pega));
        xisEm(add3(b, [0.06, 0.15, 0.05]), S(t, T.semsal, T.semsal + 0.3) * (1 - S(t, B.s14 - 0.3, B.s14)), 0.7);
      }
      Object.assign(cm, { olhar: PZ, semCorpo: true, maoEsc: 0.6 });
    } else if (t < B.s16) {
      // ============ ponto: a faca corta o pedaço mais grosso ao meio; firme, nada rosado, caldo claro
      const abre = S(t, T.meio - 0.1, T.meio + 0.4);
      gGrosso.g.visible = true; gGrosso.g.position.set(...WD); gGrosso.g.rotation.set(0, 0.3, 0); gGrosso.g.scale.setScalar(1.8);
      gGrosso.aplicar({ cor: 1, partir: abre, dentro: 1 });
      if (t < B.s15) {
        faca.visible = true;
        const pk = add3(WD, [0, 0.1 + 0.03 * Math.abs(Math.sin((t - B.s14) * 7)) * (1 - S(t, T.meio - 0.3, T.meio)) + 0.04 * abre, 0]);
        faca.position.set(...mix3(add3(pk, [0.02, 0.1, -0.25]), pk, S(t, B.s14, B.s14 + 0.25))); faca.rotation.set(-0.15, 0.3 + Math.PI / 2, 0);
        cm = { pos: CHT, rot: 0, mb: { mundo: pega(faca, [0, 0.1, 0]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(chef, faca, 1, [0, 0.1, 0]));
      } else {
        caldo.set(t, B.s15 + 0.2, B.s16 - 0.3, add3(WD, [0, 0.03, 0.02]), add3(WD, [0.01, 0.0, 0.05]), 0.0035);
        okEm(add3(WD, [0.07, 0.08, 0.03]), S(t, T.caldo, T.caldo + 0.3));
      }
    } else if (t < B.s17) {
      // ============ rosadinha? volta pra panela (X): só bochecha de neném é rosada (o bebê no balãozinho)
      il.userData.setFogo(0.6, t);
      const volta = S(t, T.volta + 0.05, T.volta + 0.5);
      const naPanela = t >= T.volta + 0.42;
      if (naPanela) rod.set({ centro: add3(b, [0, 0, 0]), R: 0.1, nv: 10, dour: 1, tripa: 1 });
      gGrosso.g.visible = true; gGrosso.g.scale.setScalar(1.8); gGrosso.g.rotation.set(0, 0.3, 0);
      gGrosso.aplicar({ cor: 0.9, partir: 1, dentro: 0 });
      const p0 = WD, p1 = add3(WD, [0.25, 0.12, -0.1]);
      const pp = mix3(p0, p1, volta); pp[1] += 0.05 * Math.sin(Math.PI * volta);
      gGrosso.g.position.set(...pp);
      if (naPanela) { gGrosso.g.position.set(...add3(b, [0.0, 0, 0.0])); gGrosso.aplicar({ cor: 0.95, partir: 0, dentro: 0.6 }); frig.setOleo(0.03); frig.mOleo.color.set('#e3b65a'); frig.setBolhas(t, [[0, 0, 0.09, 0.9]]); }
      else if (volta > 0.01) {
        pc.visible = true; pc.position.set(...add3(pp, [0, 0.03, 0])); pc.rotation.set(-0.5, 0, -0.3); pc.userData.abre(0.15);
        cm = { pos: CHT, rot: 0, mb: { mundo: pega(pc, [0, 0.19, 0]) }, olhar: WD, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => { prende(chef, pc, 1, [0, 0.19, 0]); gGrosso.g.position.copy(pc.position).add(new THREE.Vector3(0, -0.03, 0)); });
      }
      xisEm(add3(WD, [-0.07, 0.09, 0.03]), S(t, T.rosadinha + 0.1, T.rosadinha + 0.4) * (1 - S(t, T.volta + 0.3, T.volta + 0.5)), 0.6);
      // o bebê de bochecha rosada num balãozinho, no canto
      const kb = t < T.bochecha - 0.4 ? 0 : pop(t, T.bochecha - 0.4, 0.4);
      bolhaBB.visible = kb > 0.01; bb.visible = kb > 0.01;
      if (kb > 0.01) {
        tela.pin(bolhaBB, 0.72, 0.3, 0.42, 2, 0.3, kb);
        tela.pin(bb, 0.72, 0.3, 0.33, 0.2, 0.29, kb);
        bb.rotateY(0.15 * Math.sin(t * 3));
      }
    } else {
      // ============ Parabéns (LINGUIÇA TOSCANA NA FRIGIDEIRA): ela oferece a rodela no garfo, o rapaz faz joinha; a capa
      il.userData.setFogo(0.4, t);
      rod.set({ centro: add3(b, [0, 0, 0]), R: 0.1, nv: 10, dour: 1, tripa: 1 });
      const RP = [-1.28, 0, 0.26];
      posa(chef, CH, -0.35);
      posa(rap, RP, 0.35);
      if (t < B.s18) {
        const oferece = S(t, B.s17 + 0.15, B.s17 + 0.8);
        gf.visible = true;
        const ponta = mix3(local(chef.corpo, [-0.22, 0.72, 0.38]), local(chef.corpo, [-0.3, 0.88, 0.4]), oferece);
        gf.position.set(...ponta); gf.rotation.set(0.2, 0, 0.6);
        cm = { pos: CH, rot: -0.35, ma: { mundo: pega(gf, [0, 0.32, 0]) }, olhar: local(rap.cab.g, [0, 0, 0]) };
        depois.push(() => { prende(chef, gf, 0, [0, 0.32, 0]); rod.set({ centro: [0, 0, 0], nv: 11, dour: 1, tripa: 1, pos: (i) => (i < 10 ? add3(b, [Math.cos(i * 0.63) * 0.07, 0, Math.sin(i * 0.63) * 0.06]) : add3(gf.position.toArray(), [0, 0.0, 0])), hq: 0 }); });
        rp = { pos: RP, rot: 0.35, a: null, b: t > T.agora - 0.2 ? Rapaz.joinha(t) : null, olhar: gf.position.toArray() };
        rap.expressao('feliz');
        if (t > T.agora) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.2, t);
      } else {
        posa(chef, CH, 0.1);
        const aponta = S(t, B.s18 + 0.1, B.s18 + 0.6);
        cm = { pos: CH, rot: 0.1, ma: { local: [-0.3, 0.8, 0.3] }, mb: { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), add3(CH, [0.42, 1.45 + 0.015 * Math.sin(t * 3), 0.42]), aponta) }, olhar: add3(CH, [1.5, 1.6, 3]) };
        rp = { pos: RP, rot: 0.35, a: null, b: Rapaz.joinha(t), olhar: [-0.6, 1.6, 4] };
      }
    }

    // piscadas: olhos abertos, fecham por 0,12 s de vez em quando
    const piscar = (who, off) => { const c = who.cab; if (!c.olhoE.visible || !c.olhoD.visible) return; const u = (t + off) % 3.4; if (u < 0.12) { const k = 0.12; c.olhoE.scale.y = k; c.olhoD.scale.y = k; } };
    piscar(chef, 0.7); piscar(rap, 2.1);
    // pessoas
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0);
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    rap.g.visible = !!rp;
    if (rp) {
      posa(rap, rp.pos, rp.rot ?? 0);
      if (rp.olhar) olha(rap, rp.olhar, 0.25);
      rap.maos({ a: rp.a ?? null, b: rp.b ?? null });
    }
    for (const f of depois) f();
    tela.janela(plNome, t, T.parabens + 0.05, B.s18 - 0.05, 0.5, 0.115, 0.94, plNome.userData.larg, 0.3);
    const kc = t < T.apost + 0.15 ? 0 : pop(t, T.apost + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.79, 0.38, 0.3, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
