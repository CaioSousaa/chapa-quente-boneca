// Culinária, Ep. 66: pizza de frigideira (receita, molde da pipoca). Vídeo 100% 3D.
// Quadro 0: a espátula levanta a pizza e o fundo está preto, soltando fumaça, com o queijo cru por cima.
// Erro 1: fogo alto (queimou embaixo, crua no meio, queijo sem derreter). Massa (farinha, fermento, sal, óleo,
// água), amassa, abre. Fogo médio, fio de óleo, cabo pra dentro. Truque: doura um lado sem nada e vira; o recheio
// vai no lado dourado. Erro 2: molho demais (encharcou, fatia mole). Três colheres de molho, muçarela e presunto,
// tampa e fogo baixo: o vapor derrete o queijo. Fecho com o quadro PIZZA DE FRIGIDEIRA e a capa do Vol. 05.
// Regras: sem moldura/inset; a Cozinheira inteira só no gancho, careta, fogo médio, virada e fecho; nos closes
// só os braços entram; todo objeto se move preso à mão já resolvida; legenda a 80%; "porra" sai "p*rra"; sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, concha } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, Frigideira55, tigela, tampaVidro, FioQueijo } from './pecas55.js';
import { capaApostila } from './pecas56.js';
import { xicara } from './pecas58.js';
import { Pizza, Coberturas, Massa, rolo, monte, COR } from './pecas66.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['queimou', 'vira', 'encharcou', 'vapor'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();

/** metal turner: blade flat at the origin (toward +z), handle up and back (-z). pega at the handle end. */
function virador() {
  const g = grupo();
  g.add(malha(new THREE.BoxGeometry(0.075, 0.003, 0.085), mat('#c9d0d8', { metal: 0.6, rugosidade: 0.3 }), [0, 0.0015, 0.035]));
  const cabo = malha(new THREE.CylinderGeometry(0.006, 0.007, 0.2, 8), mat('#1d1e22', { rugosidade: 0.6 }), [0, 0.06, -0.08], [-Math.PI / 2 + 0.55, 0, 0]);
  g.add(cabo);
  g.userData.pega = [0, 0.1, -0.15];
  return g;
}

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    facil: q('fácil'), mas1: q('Mas tu meteu'), queimou: q('Queimou'), porra: q('porra'),
    massa: q('Massa'), xicara1: q('xícara'), cha: q('colher de chá'), fermento: q('fermento'), pitada: q('pitada'),
    oleo1: q('Uma colher de sopa'), agua: q('água'), amassa: q('Amassa'), lisa: q('lisa'), abre: q('Abre'), tamanho: q('tamanho'),
    fogo2: q('Fogo médio'), fio: q('fio'), cabo: q('cabo'), truque: q('O truque'), doura: q('doura'),
    soltou: q('Soltou'), vira: q('Vira'), parece: q('Parece'), dourado2: q('já dourado'),
    mas2: q('Mas tu afogou'), encharcou: q('Encharcou'), tres: q('Três'), cento: q('Cento'), recheio: q('recheio', 2),
    tampa: q('Tampa'), abaixa: q('abaixa'), vapor: q('vapor'), parabens: q('Parabéns'), agora: q('Agora'), tem: q('Tem mais'),
  };
  const B = {
    s0b: T.facil - 0.1, s1: T.mas1 - 0.12, s2: T.queimou - 0.12, s2b: T.porra - 0.7, s3: T.massa - 0.12, s4: T.oleo1 - 0.12,
    s5: T.amassa - 0.12, s6: T.abre - 0.12, s7: T.fogo2 - 0.12, s8: T.truque - 0.12, s9: T.soltou - 0.12, s10: T.parece - 0.12,
    s11: T.mas2 - 0.12, s12: T.encharcou - 0.12, s13: T.tres - 0.12, s14: T.cento - 0.12, s15: T.tampa - 0.12, s16: T.parabens - 0.12, s17: T.tem - 0.12,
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
  const tab = tabua(0.36, 0.3); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CH = [-0.3, 0, 0.22], CHT = [-0.95, 0, 0.2];

  // ---------------------------------------------------------------- objetos
  const frig = new Frigideira55(); frig.g.scale.set(1.3, 1, 1.3); scene.add(frig.g);
  const RF = frig.R * 1.3;
  const pz = new Pizza(0.125); scene.add(pz.g);
  const tampa = tampaVidro(RF); scene.add(tampa);
  const queijo = new Coberturas(scene, 70, COR.queijoCru, 'tira');
  const presunto = new Coberturas(scene, 16, COR.presunto, 'cubo');
  const queijoTig = new Coberturas(scene, 30, COR.queijoCru, 'tira');
  const presTig = new Coberturas(scene, 12, COR.presunto, 'cubo');
  const ms = new Massa(0.125); scene.add(ms.g);
  const rl = rolo(); scene.add(rl);
  const tig = tigela('#e9eef2'); tig.scale.setScalar(1.7); scene.add(tig);
  const mFar = monte(); tig.add(mFar);
  const tigQ = tigela('#ffd23f'); scene.add(tigQ);
  const tigP = tigela('#7cc46b'); scene.add(tigP);
  const xic = xicara(); xic.scale.setScalar(1.15); scene.add(xic);
  const oleo = AC.garrafaOleo(); scene.add(oleo);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const capMolho = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.molho, { rugosidade: 0.3 }), [0, 0.002, 0], undefined, [0.018, 0.01, 0.022]);
  const capPo = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }), [0, 0.002, 0], undefined, [0.016, 0.01, 0.02]);
  colher.add(capMolho, capPo);
  const faca = AC.faca(); faca.scale.setScalar(1.4); scene.add(faca);
  const vir = virador(); scene.add(vir);
  const cncR = concha(); const cnc = cncR.g; cncR.mConteudo.color.set(COR.molho); scene.add(cnc);
  const fioQ = new FioQueijo(scene);
  const farPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { rugosidade: 1 }), 50, { jit: 0.03 });
  const salPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 20, { jit: 0.015 });
  const pingos = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat(COR.molho, { rugosidade: 0.3 }), 16, { jit: 0.02 });
  const fioOleo = new Fio(scene, '#f2c43a', { opacidade: 0.9 });
  const fioAgua = new Fio(scene, '#9fd8f5', { opacidade: 0.75 });
  const fioMolho = new Fio(scene, COR.molho, { opacidade: 0.98 });
  const fumaca = new Nuvem(scene, 16, '#9aa0a8', { opacidade: 0.6, ordem: 9 });
  const vapor = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  const plNome = pilula('PIZZA DE FRIGIDEIRA', { fundo: '#ffffff', larg: 0.9, alt: 0.16 });
  scene.add(plNome);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol05.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.03, 0]);
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 0.95, o.az ?? 0, o.el ?? 60, { ty: 0.47, empurra: 0.96, ...o });
  const closeTab = (t, o = {}) => P(t, add3(WD, [0, 0.05, 0]), o.d ?? 0.95, 0, o.el ?? 62, { ty: 0.47, empurra: 0.97, ...o });
  const MEIO = (t, x = -0.3, d = 3.3, o = {}) => P(t, [x, 1.3, 0.5], d, 0, o.el ?? 6, { ty: 0.5, ...o });
  const cam = roteiroCamera([
    P(0, add3(PZ, [0, 0.09, 0.04]), 0.72, 0, 12, { ty: 0.52, empurra: 0.85, gira: 3 }),
    MEIO(B.s0b, -0.3, 3.2),
    P(B.s1, add3(PZ, [0.05, 0.05, -0.05]), 1.1, 0, 38, { ty: 0.5, empurra: 0.96 }),
    P(B.s2, add3(PZ, [0, 0.05, 0.02]), 0.7, 0, 22, { ty: 0.5, empurra: 0.95 }),
    MEIO(B.s2b, -0.3, 3.2),
    closeTab(B.s3), closeTab(B.s4), closeTab(B.s5, { d: 0.8 }), P(B.s6, add3(WD, [0.2, 0.05, 0.0]), 1.45, 0, 60, { ty: 0.47, empurra: 0.97 }),
    MEIO(B.s7, -0.3, 3.1, { el: 12 }),
    closePan(B.s8), closePan(B.s9),
    MEIO(B.s10, -0.3, 2.9, { el: 16 }),
    closePan(B.s11, { d: 0.85 }),
    P(B.s12, add3(PZ, [0, 0.08, 0.02]), 0.7, 0, 20, { ty: 0.5, empurra: 0.95 }),
    closePan(B.s13, { d: 0.85 }), closePan(B.s14), closePan(B.s15, { d: 1.0, el: 48 }),
    MEIO(B.s16, -0.3, 3.2, { el: 10 }),
    P(B.s17, [-0.3, 1.35, 0.45], 4.4, 0, 5, { ty: 0.5, tx: 0.36, empurra: 0.98 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (pos, rot, incl = 0) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.andar(0, 0); chef.corpo.rotation.set(incl, 0, 0); chef.corpo.position.x = 0; chef.g.updateMatrixWorld(true); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const pegaFrig = () => frig.cabo.localToWorld(V.set(0, 0.012, frig.R + 0.17)).toArray();
  const prendeFrig = (i) => { frig.g.updateMatrixWorld(true); const g = new THREE.Vector3(...pegaFrig()); const m = chef.mao(i); frig.g.position.add(m.sub(g)); frig.g.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const olha = (alvo) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(0.06, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  const BASE = () => local(frig.g, [0, 0.0095, 0]);       // fundo da frigideira (onde a pizza assenta)
  const despeja = (obj, i, alvo, entra, vira, sai, ang = 1.9, fora = [0.02, 0.08, -0.3], base = 0.5, deAbs = null) => {
    const rot = [0, 0, base * (1 - vira) + ang * vira];
    const naMao = AC.maoParaBico(obj, rot, alvo);
    obj.visible = true;
    return { alvoMao: mix3(deAbs ?? add3(naMao, fora), naMao, entra * (1 - sai)), depois: () => AC.prender(obj, chef, i, rot) };
  };
  const todos = [frig.g, pz.g, tampa, ms.g, rl, tig, tigQ, tigP, xic, oleo, colher, faca, vir, cnc, X1, OK1, chef.g];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** a pizza na frigideira (posição/rotação no mundo a partir da base da frigideira) */
  const pizzaEm = (p, e, rot = [0, 0, 0]) => { pz.g.visible = true; pz.g.position.set(...p); pz.g.rotation.set(...rot); pz.fatiaG.position.set(0, 0, 0); pz.fatiaG.rotation.set(0, 0, 0); pz.aplicar(e); pz.g.updateMatrixWorld(true); };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tab.visible = true;
    for (const k of [queijo, presunto, queijoTig, presTig]) k.esconder();
    for (const f of [farPo, salPo, pingos]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    for (const f of [fioOleo, fioAgua, fioMolho]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    fioQ.set([0, 0, 0], [0, 0.001, 0], 0);
    fumaca.set([0, 0, 0], 0, t); vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    frig.g.visible = true; frig.g.position.set(...PZ); frig.g.rotation.set(0, 0, 0); frig.setCabo(2.5); frig.setOleo(0); frig.setBolhas(t, []);
    capMolho.visible = false; capPo.visible = false;
    colher.scale.setScalar(1.3);
    xic.userData.agua.material.color.set('#9fd8f5');
    chef.expressao('feliz');
    let pos = CH, rot = 0, ma = null, mb = null, olhar = null, maoEsc = 0.72, semCorpo = false;
    const depois = [];
    sombra(t >= B.s3 && t < B.s7 ? [-0.95, 0.95, 0.7] : [-0.4, 0.95, 0.6]);

    if (t < B.s0b) {
      // ============ QUADRO 0: a espátula (na mão) levanta a pizza: fundo preto, fumaça, queijo cru por cima
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.9, t);
      const b = BASE();
      const lev = S(t, 0.05, 1.0);
      const ang = 1.0 * lev;
      // gira em torno da borda de trás (a da frente sobe pra câmera ver o fundo)
      const r = pz.r;
      // gira em torno da borda de trás: o centro fica em borda + (0, r sen, r cos)
      pizzaEm(add3(b, [0, r * Math.sin(ang), -r + r * Math.cos(ang)]), { fundo: 'queimado', massa: 0.1, molho: 1, queijo: 0 }, [-ang, 0, 0]);
      if (ang < 0.25) queijo.set({ centro: local(pz.g, [0, pz.topo() - 0.003, 0]), R: 0.1, nv: 40 });
      fumaca.set(add3(b, [0, 0.02, -0.08]), 0.8, t, { alt: 0.3, abertura: 0.05, vel: 0.5, tam: 0.014 });
      vir.visible = true;
      const vp = local(pz.g, [0, -0.002, 0.06]);
      vir.position.set(...vp); vir.rotation.set(-ang, 0, 0);
      mb = { mundo: pega(vir, vir.userData.pega) };
      depois.push(() => { prende(vir, 1, vir.userData.pega); });
      olhar = PZ;
    } else if (t < B.s1) {
      // ============ "fácil, prática e diferente": ela com a frigideira na mão (pelo cabo), piscando
      pos = CH;
      posa(pos, rot);
      const pf = local(chef.corpo, [0.12, 0.9, 0.5]);
      frig.g.position.set(...pf); frig.setCabo(2.5); frig.g.updateMatrixWorld(true);
      mb = { mundo: pegaFrig() };
      ma = { local: [-0.3, 0.86 + 0.04 * Math.sin(t * 6), 0.3] };
      depois.push(() => { prendeFrig(1); pizzaEm(BASE(), { fundo: 'queimado', massa: 0.1, molho: 1, queijo: 0 }); queijo.set({ centro: local(pz.g, [0, pz.topo() - 0.003, 0]), R: 0.1, nv: 40 }); });
      chef.expressao('feliz');
      olhar = c.pos;
    } else if (t < B.s2) {
      // ============ erro 1: a mão gira o botão até o máximo e a chama sobe alta
      pos = CH; maoEsc = 0.6; semCorpo = true;
      const gira = S(t, T.mas1 + 0.2, T.mas1 + 0.8);
      il.userData.setFogo(0.35 + 0.65 * gira, t);
      pizzaEm(BASE(), { fundo: 'cru', massa: 0, molho: 1, queijo: 0 });
      queijo.set({ centro: local(pz.g, [0, pz.topo() - 0.003, 0]), R: 0.1, nv: 40 });
      const ap = add3(BOTAO, [0.012 * gira, 0.035, 0.012 * gira]);
      mb = { mundo: mix3(add3(ap, [0.02, 0.1, -0.3]), ap, S(t, B.s1, B.s1 + 0.3) * (1 - S(t, B.s2 - 0.5, B.s2 - 0.1))) };
      fumaca.set(add3(BASE(), [0, 0.01, 0]), 0.5 * S(t, T.mas1 + 1.0, B.s2), t, { alt: 0.25, abertura: 0.07, vel: 0.5, tam: 0.02 });
      olhar = BOTAO;
    } else if (t < B.s2b) {
      // ============ a faca (na mão) corta; a espátula levanta a fatia: fundo preto, miolo cru, queijo sem derreter
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.3, t);
      const b = BASE();
      pizzaEm(b, { fundo: 'queimado', massa: 0.05, molho: 1, queijo: 0 });
      const lev = S(t, T.queimou + 1.0, T.queimou + 1.8);
      // a fatia sobe na espátula, de lado, mostrando as camadas
      pz.fatiaG.position.set(0.03 * lev, 0.08 * lev, 0.05 * lev); pz.fatiaG.rotation.set(0, -0.5 * lev, 0.25 * lev);
      pz.g.updateMatrixWorld(true);
      queijo.set({ centro: local(pz.g, [0, pz.topo() - 0.003, 0]), R: 0.1, nv: 50 });
      fumaca.set(add3(b, [0, 0.01, -0.06]), 0.5, t, { alt: 0.25, abertura: 0.06, vel: 0.5, tam: 0.013 });
      if (t < T.queimou + 0.95) {
        faca.visible = true;
        const corte = Math.abs(Math.sin((t - B.s2) * 7));
        const a = t < T.queimou + 0.45 ? 0 : Math.PI / 4;
        const pk = add3(b, [Math.cos(a) * 0.06, 0.06 + 0.03 * corte, -Math.sin(a) * 0.06]);
        faca.position.set(...mix3(add3(pk, [0.02, 0.1, -0.28]), pk, S(t, B.s2, B.s2 + 0.25))); faca.rotation.set(-0.2, a + Math.PI / 2, 0);
        mb = { mundo: pega(faca, [0, 0.1, 0]) };
        depois.push(() => prende(faca, 1, [0, 0.1, 0]));
      } else {
        vir.visible = true;
        const sl = local(pz.fatiaG, [0.05, -0.003, -0.02]);
        vir.position.set(...sl); vir.rotation.set(0, -0.5 * lev - 0.3, 0.25 * lev);
        mb = { mundo: pega(vir, vir.userData.pega) };
        depois.push(() => prende(vir, 1, vir.userData.pega));
        xisEm(add3(b, [-0.06, 0.12, 0.06]), S(t, B.s2b - 1.0, B.s2b - 0.7), 0.7);
      }
      olhar = PZ;
    } else if (t < B.s3) {
      // ============ careta (p*rra)
      pos = CH;
      il.userData.setFogo(0.3, t);
      pizzaEm(BASE(), { fundo: 'queimado', massa: 0.05, molho: 1, queijo: 0 });
      ma = { local: [-0.18, 1.32, 0.3] }; mb = { local: [0.18, 1.32, 0.3] };
      fumaca.set(add3(BASE(), [0, 0.01, 0]), 0.6, t, { alt: 0.3, abertura: 0.07, vel: 0.5, tam: 0.02 });
      chef.expressao('aperto');
      olhar = [-0.4, 1.7, 4];
    } else if (t < B.s5) {
      // ============ massa: farinha (xícara), fermento (colher de chá), sal (pitada); óleo (garrafa) e água aos poucos (xícara)
      pos = CHT; maoEsc = 0.6; semCorpo = true;
      tig.visible = true; tig.position.set(...WD); tig.rotation.set(0, 0, 0);
      const boca = add3(WD, [0, 0.13, 0]);
      const kF = S(t, T.xicara1 - 0.1, T.xicara1 + 0.8);
      const kA = S(t, T.agua - 0.6, T.agua + 1.1);
      mFar.visible = kA < 0.9; mFar.position.set(0, 0.012, 0); mFar.scale.set(0.05 * Math.max(0.05, kF), 0.035 * Math.max(0.05, kF) * (1 - 0.5 * kA), 0.05 * Math.max(0.05, kF));
      ms.g.visible = kA > 0.4; ms.g.position.set(...add3(WD, [0, 0.012, 0])); ms.g.scale.setScalar(0.85); ms.aplicar({ lisa: 0, aperta: 0.3 * (1 - kA) });
      const fora = [0.03, 0.08, -0.3];
      if (t < T.cha - 0.25) {
        const entra = S(t, B.s3 + 0.1, B.s3 + 0.45), vira = S(t, T.xicara1 - 0.3, T.xicara1 + 0.05) * (1 - S(t, T.cha - 0.8, T.cha - 0.55)), sai = S(t, T.cha - 0.55, T.cha - 0.25);
        xic.userData.agua.material.color.set('#ffffff'); xic.userData.agua.visible = kF < 0.9;
        const d = despeja(xic, 1, add3(boca, [0.03, 0.02, 0]), entra, vira, sai, 1.8, fora, 0);
        mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); farPo.set(t, T.xicara1 - 0.05, T.xicara1 + 0.7, () => AC.bicoMundo(xic), add3(WD, [0, 0.04, 0]), 0.005); });
      } else if (t < T.pitada - 0.3) {
        // colher de chá com fermento
        const u0 = T.cha - 0.25, u1 = T.pitada - 0.3, u = (t - u0) / (u1 - u0);
        const vira = S(u, 0.5, 0.7);
        colher.visible = true; colher.scale.setScalar(0.95); capPo.visible = vira < 0.5;
        const cc = mix3(add3(boca, [0.03, 0.08, -0.28]), add3(boca, [0.0, 0.0, 0.0]), S(u, 0, 0.35) * (1 - S(u, 0.85, 1)));
        colher.position.set(...cc); colher.rotation.set(-0.4, 0, -0.3 - 1.4 * vira);
        mb = { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => { prende(colher, 1, [0, 0.13, 0]); if (vira > 0.2 && vira < 0.95) farPo.set(t, u0 + 0.5 * (u1 - u0), u0 + 0.75 * (u1 - u0), local(colher, [0, 0, 0]), add3(WD, [0, 0.05, 0]), 0.003); });
      } else if (t < B.s4) {
        // pitada de sal: os dedos esfregam por cima
        const k = S(t, T.pitada - 0.3, T.pitada) * (1 - S(t, B.s4 - 0.35, B.s4));
        const esf = 0.005 * Math.sin(t * 24);
        mb = { mundo: mix3(add3(boca, [0.03, 0.12, -0.3]), add3(boca, [0.01 + esf, 0.08, -0.01]), k) };
        depois.push(() => { const m = chef.mao(1); salPo.set(t, T.pitada + 0.05, B.s4 - 0.3, [m.x, m.y - 0.03, m.z], add3(WD, [0, 0.05, 0]), 0.0025); });
      } else if (t < T.agua - 0.6) {
        // fio de óleo
        const entra = S(t, B.s4, B.s4 + 0.35), vira = S(t, B.s4 + 0.3, B.s4 + 0.6) * (1 - S(t, T.agua - 1.3, T.agua - 1.0)), sai = S(t, T.agua - 1.0, T.agua - 0.6);
        const rotO = [0, 0, 0.5 + 1.5 * vira];
        const naMao = AC.maoParaBico(oleo, rotO, add3(boca, [0.02, 0.05, 0]));
        oleo.visible = true;
        mb = { mundo: mix3(add3(naMao, fora), naMao, entra * (1 - sai)) };
        depois.push(() => { AC.prender(oleo, chef, 1, rotO); fioOleo.set(t, B.s4 + 0.5, T.agua - 1.2, () => AC.bicoMundo(oleo), add3(WD, [0, 0.05, 0]), 0.0025); });
      } else {
        // água aos poucos
        const entra = S(t, T.agua - 0.6, T.agua - 0.3), vira = S(t, T.agua - 0.35, T.agua - 0.05) * (1 - S(t, B.s5 - 0.6, B.s5 - 0.35)), sai = S(t, B.s5 - 0.35, B.s5 - 0.05);
        xic.userData.agua.visible = kA < 0.9;
        const d = despeja(xic, 1, add3(boca, [0.03, 0.02, 0]), entra, vira * (0.75 + 0.15 * Math.sin(t * 5)), sai, 1.6, fora, 0);
        mb = { mundo: d.alvoMao };
        depois.push(() => { d.depois(); fioAgua.set(t, T.agua - 0.15, B.s5 - 0.5, () => AC.bicoMundo(xic), add3(WD, [0, 0.04, 0]), 0.003); });
      }
      olhar = WD;
    } else if (t < B.s6) {
      // ============ amassa até ficar lisa, sem esperar crescer: as duas mãos apertam a bola
      pos = CHT; maoEsc = 0.6; semCorpo = true;
      ms.g.visible = true; ms.g.position.set(...add3(WD, [0, 0, 0])); ms.g.scale.setScalar(1);
      const ap = 0.5 + 0.5 * Math.sin((t - B.s5) * 9);
      const lisa = S(t, T.lisa - 0.2, T.lisa + 0.3);
      ms.aplicar({ lisa, aperta: ap });
      const topoB = add3(WD, [0, 0.06 * (0.75 - 0.3 * ap) * 2 + 0.01, 0]);
      ma = { mundo: add3(topoB, [-0.065, -0.02, -0.02]) }; mb = { mundo: add3(topoB, [0.065, -0.02, -0.02]) };
      olhar = WD;
    } else if (t < B.s7) {
      // ============ abre fininha com o rolo (nas duas mãos), do tamanho da frigideira (ao lado)
      pos = CHT; maoEsc = 0.6; semCorpo = true;
      ms.g.visible = true; ms.g.position.set(...WD); ms.g.scale.setScalar(1);
      const ab = S(t, B.s6 + 0.2, T.tamanho + 0.2);
      ms.aplicar({ lisa: 1, abre: Math.max(0.03, ab) });
      frig.g.position.set(...add3(WD, [0.36, -0.016, 0.02])); frig.setCabo(0.6);
      const ida = 0.06 * Math.sin((t - B.s6) * 6);
      rl.visible = true; rl.position.set(...add3(WD, [0, 0.008 + 0.04 * (1 - ab) * 0.6 + 0.022, ida])); rl.rotation.set(0, 0, 0);
      ma = { mundo: pega(rl, rl.userData.pegas[0]) }; mb = { mundo: pega(rl, rl.userData.pegas[1]) };
      if (t > T.tamanho + 0.3) okEm(add3(WD, [0.2, 0.12, 0.05]), S(t, T.tamanho + 0.3, T.tamanho + 0.6));
      olhar = WD;
    } else if (t < B.s8) {
      // ============ fogo médio (botão), um fio de óleo (garrafa) e o cabo pra dentro (a mão gira o cabo)
      pos = CH;
      const gira = S(t, B.s7 + 0.3, B.s7 + 0.8);
      il.userData.setFogo(0.5 * gira, t);
      const kC = S(t, T.cabo - 0.1, T.cabo + 0.6);
      frig.setCabo(1.6 + 0.9 * kC); frig.setOleo(0.03 * S(t, T.fio, T.fio + 0.8));
      const ap = add3(BOTAO, [0.012 * gira, 0.035, 0.012 * gira]);
      if (t < T.fio - 0.45) mb = { mundo: mix3(local(chef.corpo, [0.3, 0.6, 0.15]), ap, S(t, B.s7, B.s7 + 0.3)) };
      else if (t < T.cabo - 0.35) {
        const entra = S(t, T.fio - 0.45, T.fio - 0.15), vira = S(t, T.fio - 0.15, T.fio + 0.15) * (1 - S(t, T.cabo - 0.75, T.cabo - 0.55)), sai = S(t, T.cabo - 0.55, T.cabo - 0.35);
        const rotO = [0, 0, 0.5 + 1.5 * vira];
        const naMao = AC.maoParaBico(oleo, rotO, PL([0.02, 0.08, 0]));
        oleo.visible = true;
        mb = { mundo: mix3(add3(naMao, [0.04, 0.0, -0.25]), naMao, entra * (1 - sai)) };
        depois.push(() => { AC.prender(oleo, chef, 1, rotO); fioOleo.set(t, T.fio, T.cabo - 0.7, () => AC.bicoMundo(oleo), PL([0, 0.012, 0]), 0.0025); });
      } else {
        frig.g.updateMatrixWorld(true);
        mb = { mundo: mix3(add3(pegaFrig(), [0.05, 0.08, -0.15]), pegaFrig(), S(t, T.cabo - 0.35, T.cabo - 0.1) * (1 - S(t, T.cabo + 0.7, T.cabo + 1.0))) };
      }
      chef.expressao('feliz');
      olhar = t < T.fio - 0.4 ? BOTAO : PZ;
    } else if (t < B.s10) {
      // ============ o truque: as duas mãos põem a massa sem nada; balança (a massa solta), a espátula vira: dourado
      pos = CH; maoEsc = 0.6; semCorpo = true;
      il.userData.setFogo(0.5, t);
      frig.setOleo(0.03);
      const sac = t >= B.s9 && t < T.vira - 0.35 ? Math.sin((t - B.s9) * 16) : 0;
      frig.g.position.set(...PL([0.014 * sac, 0, 0]));
      frig.g.updateMatrixWorld(true);
      const b = BASE();
      const entra = S(t, B.s8 + 0.1, B.s8 + 1.0);
      const fl = S(t, T.vira - 0.15, T.vira + 0.85);
      const dour = S(t, B.s8 + 1.0, B.s9);
      const fundo = dour > 0.6 ? 'dourado' : 'cru';
      // a massa: entra nas duas mãos (das bordas), assenta, desliza, e vira com a espátula (meia volta em arco)
      const pIni = add3(b, [0.0, 0.1, -0.28]);
      let p = mix3(pIni, add3(b, [0.008 * sac, 0, 0]), entra);
      const sobe = 0.12 * Math.sin(Math.PI * fl);
      p = add3(p, [0, sobe, 0]);
      pizzaEm(p, { fundo, massa: 0.3 + 0.5 * dour, molho: 0, queijo: 0, semFatia: false }, [Math.PI * fl, 0, 0]);
      if (fl > 0.5) pz.g.position.y += pz.H.HF + pz.H.HM;
      bolhasMassa(t, b, entra > 0.99 && fl < 0.01);
      if (entra < 0.999) {
        ma = { mundo: local(pz.g, [-pz.r * 0.95, 0.012, 0]) }; mb = { mundo: local(pz.g, [pz.r * 0.95, 0.012, 0]) };
      }
      const O = add3(b, [0.08, 0.22, -0.3]);    // ponto de espera da mão direita (no alto do quadro)
      const tSolta = T.vira - 0.8;
      if (t >= B.s9 && t < tSolta) {
        // a mão direita no cabo balança a frigideira
        mb = { mundo: mix3(O, pegaFrig(), S(t, B.s9, B.s9 + 0.2)) };
        if (t > B.s9 + 0.2) depois.push(() => prendeFrig(1));
      } else if (t >= tSolta && t < T.vira - 0.55) {
        mb = { mundo: mix3(pegaFrig(), O, S(t, tSolta, T.vira - 0.55)) };
      } else if (t >= T.vira - 0.55) {
        // a espátula entra na mão, a partir do ponto de espera, e vira a massa
        vir.visible = true;
        const vp = local(pz.g, [0, fl > 0.5 ? 0.015 : -0.002, -0.03]);
        vir.position.set(...vp); vir.rotation.set(-0.2 * Math.sin(Math.PI * fl), 0, 0);
        const k1 = S(t, T.vira - 0.55, T.vira - 0.35), k2 = S(t, T.vira - 0.35, T.vira - 0.17), kS = S(t, B.s10 - 0.4, B.s10 - 0.05);
        const atras = new THREE.Vector3(0, 0.004, -0.17);          // atrás da borda da massa, na altura dela
        vir.position.add(atras.clone().multiplyScalar(1 - k2));
        const alvoP = pega(vir, vir.userData.pega);
        vir.position.add(new THREE.Vector3(...O).sub(new THREE.Vector3(...alvoP)).multiplyScalar(Math.max(1 - k1, kS)));
        mb = { mundo: pega(vir, vir.userData.pega) };
        depois.push(() => prende(vir, 1, vir.userData.pega));
      }
      if (fl > 0.97) okEm(add3(b, [0.09, 0.1, 0.05]), S(t, T.vira + 0.9, T.vira + 1.2));
      olhar = PZ;
    } else if (t < B.s11) {
      // ============ a virada: o lado dourado pra cima; ela aponta (o recheio vai nele)
      pos = CH;
      il.userData.setFogo(0.4, t);
      frig.setOleo(0.03);
      pizzaEm(add3(BASE(), [0, pz.H.HF + pz.H.HM, 0]), { fundo: 'dourado', massa: 0.8, molho: 0, queijo: 0 }, [Math.PI, 0, 0]);
      const aponta = S(t, B.s10 + 0.2, B.s10 + 0.6);
      mb = { mundo: mix3(local(chef.corpo, [0.3, 0.6, 0.15]), PL([0.05, 0.2, -0.05]), aponta) };
      okEm(PL([0.12, 0.16, 0.06]), S(t, T.dourado2, T.dourado2 + 0.3));
      chef.expressao('feliz');
      olhar = t < T.dourado2 - 0.8 ? c.pos : PZ;
    } else if (t < B.s13) {
      const b = BASE();
      il.userData.setFogo(0.4, t);
      pos = CH; maoEsc = 0.6; semCorpo = true;
      if (t < B.s12) {
        // ============ erro 2: a concha (na mão) afoga no molho, que escorre pela borda
        const alto = S(t, B.s11 + 0.35, B.s12 - 0.1);
        pizzaEm(b, { fundo: 'dourado', massa: 0.8, molho: Math.min(1, alto * 1.4), molhoAlto: alto, queijo: 0 });
        cnc.visible = true;
        const vira = S(t, B.s11 + 0.2, B.s11 + 0.5);
        const cp = add3(b, [-0.04, 0.08, 0.0]);
        cnc.position.set(...mix3(add3(cp, [0.03, 0.1, -0.28]), cp, S(t, B.s11, B.s11 + 0.25))); cnc.rotation.set(0, 0, -(0.35 + 1.3 * vira));
        mb = { mundo: pega(cnc, [0.02, 0.34, 0]) };
        depois.push(() => { prende(cnc, 1, [0.02, 0.34, 0]); fioMolho.set(t, B.s11 + 0.35, B.s12 - 0.15, () => local(cnc, [0.045, 0.035, 0]), add3(b, [0, pz.topo(alto), 0]), 0.008); });
        pingos.set(t, B.s11 + 0.8, B.s12 + 0.3, add3(b, [pz.r + 0.002, pz.topo(1), 0.02]), add3(b, [pz.r + 0.01, 0.0, 0.02]), 0.005);
      } else {
        // ============ encharcou: a fatia levantada (na espátula) dobra mole e pinga molho
        pizzaEm(b, { fundo: 'cru', massa: 0.15, molho: 1, molhoAlto: 1, queijo: 0 });
        const lev = S(t, B.s12 + 0.2, B.s12 + 1.0);
        pz.fatiaG.position.set(0.02 * lev, 0.13 * lev, 0.06 * lev); pz.fatiaG.rotation.set(0.35 * lev, -1.0 * lev, -0.6 * lev);
        pz.g.updateMatrixWorld(true);
        vir.visible = true;
        const sl = local(pz.fatiaG, [0.03, -0.003, -0.012]);
        vir.position.set(...mix3(add3(sl, [0.02, 0.1, -0.25]), sl, S(t, B.s12, B.s12 + 0.2))); vir.rotation.set(0.3 * lev, -1.0 * lev - 0.3, -0.3 * lev);
        mb = { mundo: pega(vir, vir.userData.pega) };
        depois.push(() => prende(vir, 1, vir.userData.pega));
        pingos.set(t, B.s12 + 0.9, B.s13, () => local(pz.fatiaG, [pz.r * 0.92, 0, 0.04]), add3(b, [0.06, pz.topo(1), 0.02]), 0.005);
        xisEm(add3(b, [-0.06, 0.15, 0.06]), S(t, T.encharcou + 1.2, T.encharcou + 1.5), 0.7);
      }
      olhar = PZ;
    } else if (t < B.s16) {
      // ============ três colheres de molho (camada fina), muçarela e presunto (tigelas na mão), tampa e fogo baixo
      pos = CH; maoEsc = 0.6; semCorpo = true;
      const b = BASE();
      const passos = [B.s13 + 0.15, B.s13 + 0.85, B.s13 + 1.55];
      const nM = passos.filter((p0) => t > p0 + 0.45).length;
      const espalha = S(t, B.s13 + 2.0, B.s14 - 0.1);
      const molho = Math.min(0.88, 0.25 * nM + 0.13 * espalha * 3) / 0.88;
      const derrete = S(t, T.vapor - 0.3, B.s16 - 0.3);
      pizzaEm(b, { fundo: 'dourado', massa: 0.8, molho: t < B.s13 + 0.6 ? 0 : molho, queijo: derrete });
      const top = add3(b, [0, pz.topo(0), 0]);
      const fogo = t < T.abaixa + 0.4 ? 0.4 : 0.15;
      il.userData.setFogo(fogo, t);
      const caiQ = (i) => S(t, B.s14 + 0.4 + (i / 70) * 0.8, B.s14 + 0.65 + (i / 70) * 0.8);
      const caiP = (i) => S(t, T.recheio - 0.2 + (i / 16) * 0.5, T.recheio + 0.05 + (i / 16) * 0.5);
      if (t >= B.s14) {
        queijo.set({ centro: add3(top, [0, -0.001, 0]), R: 0.098, queda: caiQ, derrete, hq: 0.14 });
        presunto.set({ centro: add3(top, [0, 0.002, 0]), R: 0.09, queda: caiP, hq: 0.14 });
      }
      if (t < B.s14) {
        // colher de molho, três vezes, e espalha
        const k = passos.findIndex((p0, i) => t < (passos[i + 1] ?? B.s13 + 2.0));
        const p0 = passos[Math.max(0, k)];
        const u = (t - p0) / 0.7;
        colher.visible = true; capMolho.visible = u < 0.55 && t < B.s13 + 2.0;
        let cc;
        if (t < B.s13 + 2.0) cc = mix3(add3(top, [0.03, 0.1, -0.28]), add3(top, [0.0, 0.04, 0.0]), S(u, 0, 0.4) * (1 - S(u, 0.85, 1.1)));
        else cc = add3(top, [0.05 * Math.cos((t - B.s13) * 8), 0.006, 0.05 * Math.sin((t - B.s13) * 8)]);
        colher.position.set(...cc); colher.rotation.set(-0.45, 0, t < B.s13 + 2.0 ? -0.3 - 1.0 * S(u, 0.45, 0.7) : -0.3);
        mb = { mundo: pega(colher, [0, 0.13, 0]) };
        depois.push(() => prende(colher, 1, [0, 0.13, 0]));
      } else if (t < B.s15) {
        const tq = [B.s14 + 0.05, B.s14 + 1.35], tp = [T.recheio - 0.55, T.recheio + 0.7];
        const usa = t < tq[1] + 0.3 ? [tigQ, tq, queijoTig] : [tigP, tp, presTig];
        const [tg, [a, z], conteudo] = usa;
        const entra = S(t, a, a + 0.3), sai = S(t, z, z + 0.3), vira = S(t, a + 0.3, a + 0.6) * (1 - sai);
        const acima = add3(top, [0.04, 0.1, -0.02]);
        tg.visible = t < z + 0.3;
        tg.position.set(...mix3(add3(acima, [0.03, 0.04, -0.3]), acima, entra * (1 - sai))); tg.rotation.set(0, 0, 1.6 * vira);
        mb = { mundo: pega(tg, [0.03, 0.075, -0.09]) };
        depois.push(() => { prende(tg, 1, [0.03, 0.075, -0.09]); if (vira < 0.3) conteudo.set({ centro: local(tg, [0, 0.012, 0]), R: 0.05 }); });
      } else {
        // tampa (na mão) desce; a mão vai ao botão e abaixa; o vapor derrete o queijo
        const desce = S(t, B.s15 + 0.1, T.tampa + 0.6);
        tampa.visible = true;
        tampa.position.set(...mix3(add3(b, [0.02, 0.16, -0.25]), add3(b, [0, frig.A - 0.0095 + 0.003, 0]), desce));
        tampa.rotation.set(0, 0, 0);
        if (t < T.abaixa - 0.25) { mb = { mundo: pega(tampa, tampa.userData.pega) }; depois.push(() => prende(tampa, 1, tampa.userData.pega)); }
        else {
          const gira = S(t, T.abaixa + 0.05, T.abaixa + 0.4);
          const ap = add3(BOTAO, [0.012 * (1 - gira), 0.035, 0.012 * (1 - gira)]);
          mb = { mundo: mix3(pega(tampa, tampa.userData.pega), ap, S(t, T.abaixa - 0.25, T.abaixa + 0.05)) };
          if (t > T.abaixa + 0.7) mb = { mundo: mix3(ap, add3(ap, [0.02, 0.1, -0.3]), S(t, T.abaixa + 0.7, T.abaixa + 1.0)) };
        }
        vapor.set(add3(b, [0, 0.03, 0]), 0.9 * S(t, T.tampa + 0.5, T.vapor), t, { alt: 0.04, abertura: 0.09, vel: 0.15, tam: 0.016 });
      }
      olhar = PZ;
    } else {
      // ============ Parabéns: a espátula levanta uma fatia com fio de queijo (fundo dourado); comemora; a capa do Vol. 05
      pos = CH;
      il.userData.setFogo(0, t);
      const b = BASE();
      pizzaEm(b, { fundo: 'dourado', massa: 0.85, molho: 1, queijo: 1 });
      presunto.set({ centro: add3(b, [0, pz.topo(0) + 0.002, 0]), R: 0.09 });
      if (t < B.s17) {
        posa(pos, rot);
        const lev = S(t, B.s16 + 0.2, B.s16 + 1.0);
        const alto = local(chef.corpo, [0.16, 1.0, 0.42]);
        const base = add3(b, [0, 0.0, 0]);
        pz.fatiaG.position.set(...mix3([0, 0, 0], pz.g.worldToLocal(new THREE.Vector3(...alto)).toArray(), lev));
        pz.fatiaG.rotation.set(0, -0.6 * lev, 0);
        pz.g.updateMatrixWorld(true);
        vir.visible = true;
        const sl = local(pz.fatiaG, [0.03, -0.003, -0.012]);
        vir.position.set(...sl); vir.rotation.set(0, -0.6 * lev - 0.3, 0);
        mb = { mundo: pega(vir, vir.userData.pega) };
        depois.push(() => {
          prende(vir, 1, vir.userData.pega);
          if (lev > 0.05) { fioQ.set(local(pz.fatiaG, [0.02, 0.01, -0.005]), add3(base, [0.02, pz.topo(0), -0.005]), 0.0055 * (1 - 0.4 * lev)); }
        });
        const festaK = S(t, T.agora + 0.2, T.agora + 0.6);
        ma = { local: mix3([-0.3, 0.8, 0.3], [-0.42, 1.4 + 0.04 * Math.sin(t * 9), 0.15], festaK) };
        if (t > T.agora) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.2, t);
        chef.expressao('feliz');
        olhar = lev < 0.9 ? PZ : c.pos;
      } else {
        rot = 0.1;
        posa(pos, rot);
        const aponta = S(t, B.s17 + 0.1, B.s17 + 0.6);
        mb = { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), add3(CH, [0.42, 1.45 + 0.015 * Math.sin(t * 3), 0.42]), aponta) };
        ma = { local: [-0.3, 0.8, 0.3] };
        chef.expressao('feliz');
        olhar = add3(CH, [1.5, 1.6, 3]);
      }
    }

    // a Cozinheira
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    chef.g.visible = true;
    posa(pos, rot);
    if (olhar) olha(olhar); else chef.cab.g.rotation.set(0, 0, 0);
    chef.maos({ a: ma, b: mb });
    corpoVis(!semCorpo);
    const fino = maoEsc < 0.7 ? 0.72 : 1;
    chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    for (const f of depois) f();
    tela.janela(plNome, t, T.parabens + 0.05, B.s17 - 0.05, 0.5, 0.115, 0.9, plNome.userData.larg, 0.3);
    const kc = t < T.tem + 0.15 ? 0 : pop(t, T.tem + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.79, 0.38, 0.3, capa.userData.larg, 0.3, kc);
  }
  /** bolinhas na massa enquanto doura */
  function bolhasMassa(t, b, on) { frig.setBolhas(t, on ? [[0, 0, 0.09, 0.6]] : []); }

  return { camera, atualizar, rotulos: [] };
}
