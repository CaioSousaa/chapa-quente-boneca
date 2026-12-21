// Culinária, Natal 05/20 (Ep. 75): bombom de travessa. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close da colher arrastando a ganache empelotada e rachada (terra seca) na travessa; ela, de gorro, levanta
// a pelota na colher e encara a câmera (vira a colher e a pelota nem cai). Série: abre as mãos (tcharam) e pisca,
// selo 5/20 vai pro canto. Receita: amido no leite frio (batedor), panela com leite condensado, gemas e baunilha,
// fogo médio mexendo até engrossar, creme na travessa com filme encostado, 10 bombons um a um, chocolate picado no
// micro-ondas (potência média, 30 s), a gota d'água que empelota (X) e a colher seca (✓), creme de leite e cobertura,
// 3 h de geladeira, "isso não é pavê" (biscoito), fecho com BOMBOM DE TRAVESSA e FALTAM 15 (pisca-pisca acende).
// Regras: sem moldura/inset; nos closes só os braços entram; objetos presos à mão; legenda a 80%; placas presas à tela.
import { THREE, mat, malha, grupo, tremer } from 'lowpoly';
import { pop, clamp, lerp, entre, elastico } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check } from './modelos.js';
import { Tela, S, io, mix3, orb, roteiroCamera, Fio, Queda, placaLinhas, linhasEm, trilha } from './calmo.js';
import * as AC from './acoes.js';
import { Geladeira, MicroOndas, RelogioParede, pilula } from './pecas54.js';
import { ilha, tabua } from './pecas55.js';
import { caixinhaCreme } from './pecas65.js';
import {
  Travessa75, VAGAS_BOMBOM, batedor, Panela75, lata, TigelaVidro, TigelaChoc, Filme, tigelinha, pacoteBiscoito, pano,
  Fogo, PiscaPisca, gorroNatal, placaFaltam, visorMicro, colherServir, sousplat, maoAberta, placaSerie, placaTexto, COR,
} from './pecas75.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['empelotada', 'frio', 'filme', 'água', 'secas', 'biscoito'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const G = 5.5;

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    love: q('love'), nao0: q('Não com'), porra: q('porra'),
    trend: q('Trend'), hoje: q('hoje'), travessa1: q('travessa'),
    duas: q('Duas'), colheres: q('colheres'), amido: q('amido'), dissolvidas: q('dissolvidas'), duas2: q('duas xícaras'), frio: q('frio'),
    napanela: q('Na panela'), lata: q('lata'), tres: q('três gemas'), umacolher: q('uma colher'), baunilha: q('baunilha'),
    fogo: q('Fogo'), mexendo: q('mexendo'), engrossar: q('engrossar'),
    natravessa: q('Na travessa'), filme: q('filme'), encostado: q('encostado'), pele: q('pele'),
    dez: q('Dez'), cima: q('cima'),
    ganache: q('ganache', 2), cem: q('cem'), picado: q('picado'), micro: q('micro-ondas'), potencia: q('potência'), segundos: q('segundos'), mexendo2: q('mexendo', 2),
    das: q('das'), ehoje: q('e hoje'), bombom1: q('bombom'),
    parece: q('Parece'), gota: q('gota'), agua: q('água'), empelota: q('empelota'),
    tigela: q('Tigela'), secas: q('secas'),
    derreteu: q('Derreteu?'), mistura: q('Mistura'), caixinha: q('caixinha'), cobre: q('cobre'),
    tres3: q('Três horas'), geladeira: q('geladeira'),
    enao: q('E não'), nao2: q('não é'), pave1: q('pavê'), biscoito: q('biscoito'),
    parabens: q('Parabéns!'), agora: q('Agora'), fazer: q('fazer'),
    faltam: q('Faltam'), segue: q('Segue'),
  };
  const FIM = tempos.duracao + 0.6;
  const B = {
    s1: T.love - 0.12, s2: T.trend - 0.15, s3: T.duas - 0.15, s4: T.napanela - 0.12, s5: T.fogo - 0.12, s6: T.natravessa - 0.12,
    s7: T.dez - 0.3, s8: T.ganache - 0.12, s9: T.micro - 0.34, s10: T.parece - 0.12, s11: T.tigela - 0.12, s12: T.derreteu - 0.12,
    s12b: T.cobre - 0.2, s13: T.tres3 - 0.29, s14: T.nao2 - 0.55, s15: T.parabens - 0.15, s16: T.faltam - 0.12,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  // a geladeira fixa da cozinha sai: no lugar entra a de porta (pecas54)
  coz.g.children.forEach((o) => { if (o.position.x > 2.4 && o.position.x < 3.3 && o.position.z < -0.2) o.visible = false; });
  const fg = fogao(); scene.add(fg.g);
  const TOPO = 0.92;
  const ILHA = [-1.3, 0, 0.85];
  const il = ilha({ L: 2.0, boca: [0.6, -0.1], botaoXZ: [0.86, -0.28] }); il.position.set(...ILHA); scene.add(il);
  const PZ = add3(ILHA, [0.6, il.userData.boca[1], -0.1]);
  const WT = [-1.45, TOPO, 0.8];
  const WB = [-1.05, TOPO, 0.82];
  const CH = [-1.5, 0, 0.2];
  const MW = [-1.2, TOPO, -0.62];
  const GL = [2.86, 0, -0.66];
  const pisca = new PiscaPisca(scene, [
    [-2.47, 1.48, -0.935], [-2.475, 1.8, -0.935], [-2.45, 2.16, -0.935], [-2.2, 2.11, -0.935], [-2.0, 2.15, -0.935], [-1.8, 2.11, -0.935],
    [-1.55, 2.17, -0.935], [-1.35, 2.06, -0.965], [-1.1, 2.12, -0.965], [-0.86, 2.05, -0.965], [-0.68, 2.11, -0.965],
  ], 46);

  // ---------------------------------------------------------------- personagem
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gorro = gorroNatal(); gorro.position.set(0, 1.0, -0.07); gorro.rotation.set(-0.12, 0, 0.05); chef.cab.g.add(gorro);
  const maosAb = [maoAberta(-1), maoAberta(1)]; maosAb.forEach((m) => { m.visible = false; scene.add(m); });
  const dedoInd = chef.bracos.map((br) => { const d = malha(new THREE.CapsuleGeometry(0.016, 0.05, 3, 6).translate(0, 0.05, 0), mat('#d9a27a', { rugosidade: 0.85 })); br.mao.add(d); return d; });

  // ---------------------------------------------------------------- objetos
  const tr = new Travessa75(); tr.g.position.set(...WT); scene.add(tr.g);
  const tv = new TigelaVidro(); tv.g.scale.setScalar(1.15); scene.add(tv.g);
  const tc = new TigelaChoc(); tc.g.scale.setScalar(1.15); scene.add(tc.g);
  const pan = new Panela75(); pan.setCabo(-Math.PI / 2); scene.add(pan.g);
  const lt = lata(); lt.scale.setScalar(1.3); scene.add(lt);
  const cxc = caixinhaCreme(); cxc.scale.setScalar(1.6); scene.add(cxc);
  const tgG = tigelinha('#ffffff'); tgG.scale.setScalar(1.2); scene.add(tgG);
  const tgB = tigelinha('#fff1c9'); tgB.scale.setScalar(1.35); scene.add(tgB);
  const pote = AC.poteAcucar(); pote.scale.setScalar(1.3); scene.add(pote);
  const colA = AC.colherSopa(); colA.scale.setScalar(1.3); scene.add(colA);
  const capAmido = malha(new THREE.SphereGeometry(0.02, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 1 }), [0, 0.0, 0], undefined, [1, 0.6, 1.25]); colA.add(capAmido);
  const colB = AC.colherSopa(); colB.scale.setScalar(0.85); scene.add(colB);
  const capBaun = malha(new THREE.CircleGeometry(0.019, 14).rotateX(-Math.PI / 2), mat(COR.baunilha, { rugosidade: 0.15 }), [0, -0.003, 0], undefined, [1, 1, 1.25]); colB.add(capBaun);
  const colG = colherServir(); colG.scale.setScalar(1.5); scene.add(colG);
  const sous = sousplat(0.205); sous.position.set(WT[0], TOPO + 0.0012, WT[2]); scene.add(sous);
  const pelota = malha(tremer(new THREE.IcosahedronGeometry(1, 1), 0.3, 11), mat('#4c3326', { rugosidade: 1 }), [0, 0.006, 0], undefined, 0.019); colG.add(pelota);
  const colW = AC.colherSopa(); colW.scale.setScalar(1.4); scene.add(colW);
  const gotinhas = [[0.008, 0.002, 0.01], [-0.009, 0.001, -0.006], [0.002, 0.0015, -0.016]].map((p) => { const m = malha(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshStandardMaterial({ color: COR.agua, roughness: 0.02, transparent: true, opacity: 0.75 }), p); colW.add(m); return m; });
  const bat = batedor(); bat.scale.setScalar(1.3); scene.add(bat);
  const film = new Filme(0.34); film.g.position.set(...WT); scene.add(film.g);
  const tab = tabua(0.22, 0.16); scene.add(tab);
  const mw = new MicroOndas(); mw.g.scale.setScalar(1.2); mw.g.position.set(...MW); scene.add(mw.g);
  const visor = visorMicro(); visor.position.set(mw.L / 2 - 0.07, mw.A - 0.06, mw.P / 2 + 0.0135); visor.scale.set(0.8, 0.95, 1); mw.g.add(visor);
  const gel = new Geladeira(); gel.g.position.set(...GL); scene.add(gel.g);
  const pk = pacoteBiscoito(); pk.scale.setScalar(1.25); scene.add(pk);
  const pn = pano(); pn.scale.setScalar(1.3); scene.add(pn);
  const fogo = new Fogo(scene, 16);
  // pedaços de chocolate na tábua (mesma forma dos da tigela)
  const NP = tc.n;
  const pedTab = new THREE.InstancedMesh(tc.geoPed, tc.matPed, NP); pedTab.frustumCulled = false; pedTab.castShadow = true; scene.add(pedTab);
  const PED_TAB = Array.from({ length: NP }, (_, i) => [-0.085 + 0.17 * ((i * 0.618) % 1), 0.016 + 0.005, -0.055 + 0.11 * ((i * 0.381 + 0.17) % 1)]);
  const ORDEM_TAB = PED_TAB.map((p, i) => [p[0], i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  // gemas (3) e gota d'água
  const gemasM = [0, 1, 2].map(() => { const m = malha(new THREE.SphereGeometry(0.0145, 14, 10), mat(COR.gema, { rugosidade: 0.2 }), [0, 0, 0], undefined, [1, 0.8, 1]); scene.add(m); return m; });
  const gota = malha(new THREE.SphereGeometry(0.0075, 14, 10), new THREE.MeshStandardMaterial({ color: COR.agua, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.85, emissive: '#3f8cff', emissiveIntensity: 0.15 })); scene.add(gota);
  // efeitos
  const fioLeite = new Fio(scene, COR.leite);
  const fioLC = new Fio(scene, COR.lcond, { opacidade: 0.98 });
  const fioCreme = new Fio(scene, COR.creme, { opacidade: 0.98 });
  const fioCL = new Fio(scene, '#fbf6ea', { opacidade: 0.98 });
  const fioGan = new Fio(scene, COR.ganache, { opacidade: 0.98 });
  const fioPinga = new Fio(scene, COR.choc, { opacidade: 0.98 });
  const poAmido = new AC.Po(scene, '#ffffff', { n: 60, nuvem: 18 });
  const pingosB = new Queda(scene, new THREE.IcosahedronGeometry(1, 1), mat(COR.baunilha, { rugosidade: 0.15 }), 6, { jit: 0.01 });
  const farelos = new AC.Respingo(scene, '#4c3326', 12);
  const respAgua = new AC.Respingo(scene, '#cdeeff', 12);
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.5, ordem: 9 });
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const conf = new Confete(scene, 140);
  // placas
  const linhas = (txt, o = {}) => { const m = placaLinhas(txt, { larg: 0.6, lh: o.lh ?? 0.075, fonte: 0.6, faixa: o.faixa, vermelha: o.vermelha, borda: o.borda, corFaixa: o.corFaixa }); scene.add(m); return m; };
  const plAmido = linhas(['2 COL. SOPA AMIDO', '2 XÍC. LEITE FRIO']);
  const plPanela = linhas(['1 LATA L. CONDENSADO', '3 GEMAS', '1 COL. CHÁ BAUNILHA'], { lh: 0.062 });
  const plBomb = linhas(['10 BOMBONS'], { lh: 0.1, faixa: false });
  const plChoc = linhas(['100 g MEIO AMARGO', 'POT. MÉDIA · 30 s']);
  const plAgua = linhas(['NADA DE ÁGUA'], { lh: 0.1, vermelha: true, borda: '#e0261b', faixa: false });
  const plCreme = linhas(['1 CAIXINHA CREME DE LEITE'], { lh: 0.1, faixa: false });
  const plGel = linhas(['3 H DE GELADEIRA'], { lh: 0.1, faixa: false });
  const plPave = linhas(['PAVÊ = BISCOITO'], { lh: 0.1, faixa: false });
  const rel = new RelogioParede(0.17); rel.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; } o.renderOrder = 14; }); scene.add(rel.g);
  const plNome = placaTexto(['BOMBOM DE', 'TRAVESSA'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 }); scene.add(plNome);
  const plSerie = placaSerie(5, false), plCanto = placaSerie(5, true); scene.add(plSerie, plCanto);
  const plFaltam = placaFaltam('FALTAM', '15'); scene.add(plFaltam);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, o = {}) => P(t, [o.x ?? CH[0], 1.62, CH[2]], o.d ?? 2.35, o.az ?? 0, o.el ?? 5, { ty: 0.58, empurra: 0.98, gira: 0.6, ...o });
  const CLOSE = (t, alvo, o = {}) => P(t, alvo, o.d ?? 0.75, o.az ?? 0, o.el ?? 58, { ty: 0.55, empurra: 0.96, ...o });
  const cam = roteiroCamera([
    CLOSE(0, add3(WT, [0.0, 0.05, 0.0]), { d: 0.74, el: 60, az: -6, empurra: 0.85, gira: 5, ty: 0.55 }),
    MEIO(B.s1, { ty: 0.6, d: 2.55 }),
    MEIO(B.s2, { ty: 0.58, d: 2.8 }),
    CLOSE(B.s3, add3(WB, [0, 0.05, -0.07]), { d: 1.05, el: 60 }),
    CLOSE(B.s4, add3(PZ, [-0.04, 0.05, 0]), { d: 1.0, el: 58, voo: 0.7 }),
    CLOSE(B.s5, add3(PZ, [0, 0.05, 0]), { d: 0.72, el: 40, az: -12, voo: 0.6 }),
    CLOSE(B.s6, add3(WT, [0, 0.05, 0]), { d: 0.85, el: 58, voo: 0.8 }),
    CLOSE(B.s8, add3(WB, [0.06, 0.06, -0.06]), { d: 0.95, el: 52 }),
    P(B.s9, add3(MW, [0, 0.2, 0.25]), 1.55, -10, 10, { ty: 0.55 }),
    CLOSE(B.s10, add3(WB, [0, 0.08, 0]), { d: 0.5, el: 30, ty: 0.62 }),
    CLOSE(B.s11, add3(WB, [0, 0.12, 0]), { d: 0.72, el: 44, az: 22, ty: 0.58 }),
    CLOSE(B.s12, add3(WB, [0, 0.07, 0]), { d: 0.8, el: 56 }),
    CLOSE(B.s12b, add3(WT, [0.04, 0.05, 0]), { d: 0.85, el: 56, voo: 0.7 }),
    P(B.s13, [GL[0], 1.0, -0.55], 1.5, 0, 46, { ty: 0.55 }),
    MEIO(B.s14, { ty: 0.58, d: 2.65 }),
    MEIO(B.s15, { ty: 0.6, d: 2.6 }),
    MEIO(B.s16, { voo: 0.8, ty: 0.6, d: 3.1, tx: 0.52 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  /** gira o objeto e o põe de modo que o ponto local `p` fique em `alvo` */
  const poePonto = (obj, rot, p, alvo, ordem = 'XYZ') => {
    obj.rotation.set(rot[0], rot[1], rot[2], ordem); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true);
    const b = obj.localToWorld(V.set(...p)); obj.position.set(alvo[0] - b.x, alvo[1] - b.y, alvo[2] - b.z); obj.updateMatrixWorld(true);
  };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k, tam = 1) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k * tam)); };
  const arco = (t, t0, t1, A, Bp, alt = 0.08) => { const k = S(t, t0, t1); const p = mix3(A, Bp, k); p[1] += alt * Math.sin(Math.PI * k); return p; };
  const todos = [tv.g, tc.g, pan.g, lt, cxc, tgG, tgB, pote, colA, colB, colG, colW, bat, film.g, tab, pk, pn, gota, X1, OK1, pedTab, ...gemasM];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** mão de espera nos closes: erguida na frente do ombro, fora do quadro */
  const ESPERA = (pos, s, rot = 0) => { const lx = s * 0.36, lz = 0.42; return [pos[0] + lx * Math.cos(rot) + lz * Math.sin(rot), 1.46, pos[2] - lx * Math.sin(rot) + lz * Math.cos(rot)]; };
  // estados fixos da travessa
  const YC = tr.topoCreme(1);   // topo do creme (local)
  const ganRuim = (arr) => tr.aplicar({ creme: 1, bombons: 0, ruim: true, arrasto: arr });
  const ARR_FIM = { x: 0.105, z: 0.012 };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    tr.g.visible = true; tr.g.position.set(...WT); tr.g.rotation.set(0, 0, 0);
    mw.set(0, 0, 0); visor.userData.set(30, false);
    gel.abrir(0);
    for (const f of [fioLeite, fioLC, fioCreme, fioCL, fioGan, fioPinga]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    poAmido.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]);
    pingosB.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    farelos.set(t, []); respAgua.set(t, []);
    vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    fogo.set(add3(PZ, [0, -0.02, 0]), 0.1, 0, t);
    for (let i = 0; i < NP; i++) pedTab.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
    pedTab.instanceMatrix.needsUpdate = true;
    gorro.visible = t < B.s2 || t >= B.s15;
    maosAb.forEach((m) => { m.visible = false; });
    chef.bracos.forEach((br) => { br.mao.visible = true; });
    dedoInd.forEach((d) => { d.visible = false; });
    pisca.set(t, 0.55, t > T.faltam - 0.1 ? S(t, T.faltam - 0.1, T.faltam + 0.4) : 0);
    capAmido.visible = false; capBaun.visible = false; pelota.visible = false; gotinhas.forEach((g) => { g.visible = false; });
    chef.expressao('feliz');
    let cm = null;
    let expr = 'feliz';
    let sorrisoEsc = 1;
    const depois = [];
    sombra(t >= B.s13 && t < B.s14 ? [GL[0], 0.95, -0.5] : t >= B.s9 && t < B.s10 ? [MW[0], 0.95, -0.5] : [-1.2, 0.95, 0.6]);

    if (t < B.s2) {
      // ============ GANCHO: a colher arrasta a ganache empelotada e rachada; ela levanta a pelota e encara
      const arrK = S(t, -0.2, 1.75);
      const ax = lerp(-0.12, ARR_FIM.x, arrK), az = 0.012;
      ganRuim({ x: ax, z: az });
      const meio = t >= B.s1;
      colG.visible = true; pelota.visible = true;
      colG.scale.setScalar(meio ? 2.1 : 1.5);
      pelota.scale.setScalar(0.019 * (0.45 + 0.55 * S(t, 0.0, 1.6)));
      const ergue = S(t, 1.6, B.s1 + 0.6);
      const pBaixo = add3(WT, [ax, YC + 0.022 + 0.005 * Math.sin(t * 9) * (1 - S(t, 1.5, 1.7)), az]);
      const pAlto = add3(CH, [0.3, 1.42, 0.72]);
      const pc = mix3(pBaixo, pAlto, ergue);
      pc[1] += 0.05 * Math.sin(Math.PI * ergue);
      // no "porra" ela sacode a colher e a pelota nem sai
      const sac = t > T.porra - 0.05 && t < T.porra + 0.75 ? Math.sin((t - T.porra + 0.05) * 2 * Math.PI * 4.2) * (1 - S(t, T.porra + 0.35, T.porra + 0.75)) : 0;
      pc[1] += 0.03 * sac;
      colG.position.set(...pc);
      colG.rotation.set(lerp(0.45, 0.7, ergue) + 0.22 * sac, lerp(0, -0.55, ergue), 0);
      if (meio && t > T.porra) farelos.set(t, [{ t: T.porra + 0.12, pos: add3(pAlto, [0, -0.01, 0]), tam: 0.55 }]);
      if (t > 0.25 && t < 1.6) farelos.set(t, [{ t: 0.3, pos: add3(WT, [-0.05, YC + 0.02, 0.012]), tam: 0.7 }, { t: 0.95, pos: add3(WT, [0.03, YC + 0.022, 0.012]), tam: 0.8 }]);
      cm = { pos: CH, rot: 0, mb: { mundo: local(colG, colG.userData.pega) }, olhar: t < T.nao0 - 0.1 ? colG.position.toArray() : c.pos, semCorpo: !meio, maoEsc: meio ? 0.72 : 0.5 };
      depois.push(() => prende(chef, colG, 1, colG.userData.pega));
      expr = 'meh';
      if (meio && t > T.porra - 0.1 && t < T.porra + 0.6) cm.cabeca = [0, 0.12 * Math.sin((t - T.porra) * 18) * (1 - S(t, T.porra + 0.2, T.porra + 0.6)), 0];
    } else if (t < B.s3) {
      // ============ SÉRIE (sem gesto, usuário 08/12): fala natural de frente, a mão direita acompanha de leve na
      // altura da cintura/peito, tronco e cabeça balançam pouco; piscadinha só do olho no "bombom" (cabeça inclina de leve)
      ganRuim(ARR_FIM);
      colG.visible = true; pelota.visible = true; pelota.scale.setScalar(0.019); colG.scale.setScalar(2.1);
      colG.position.set(...add3(WT, [0.24, 0.022, 0.06])); colG.rotation.set(0.12, -0.6, 0);
      const fala = S(t, T.trend - 0.1, T.trend + 0.4) * (1 - S(t, T.travessa1 + 0.4, T.travessa1 + 0.9));
      const u = t - T.trend;
      const maoB = mix3([0.3, 0.5, 0.08], [0.27 + 0.02 * Math.sin(u * 2.3), 0.8 + 0.035 * Math.sin(u * 3.1) + 0.015 * Math.sin(u * 7.3), 0.26 + 0.02 * Math.sin(u * 1.9)], fala);
      const maoA = mix3([-0.3, 0.5, 0.08], [-0.3 + 0.01 * Math.sin(u * 1.7), 0.56 + 0.012 * Math.sin(u * 2.1 + 1), 0.12], fala);
      cm = { pos: CH, rot: 0, ma: { local: maoA }, mb: { local: maoB }, olhar: c.pos };
      const tw = T.bombom1;
      if (t > tw && t < tw + 0.3) expr = 'pisca';
      const incl = -0.15 * S(t, tw - 0.08, tw + 0.08) * (1 - S(t, tw + 0.28, tw + 0.5));
      cm.cabeca = [0.03 * Math.sin(u * 2.6), 0.04 * Math.sin(u * 1.3), 0.03 * Math.sin(u * 1.9) + incl];
      cm.tronco = 0.012 * Math.sin(u * 2.2 + 0.6);
    } else if (t < B.s4) {
      // ============ amido (2 colheradas do pote) no leite frio; o batedor dissolve
      tr.g.visible = false;
      tv.g.visible = true; tv.g.position.set(...WB); tv.g.rotation.set(0, 0, 0);
      const POTE = add3(WB, [0.1, 0, -0.24]);
      pote.visible = true; pote.position.set(...POTE);
      const BAT0 = add3(WB, [-0.08, 0.044, -0.22]);
      // colher: pote -> tigela (vira) -> pote, duas vezes; depois fica no pote
      const NOPOTE = add3(POTE, [0.0, 0.07, 0.0]), ALTO = add3(POTE, [-0.02, 0.16, 0.02]);
      const SOBRE = add3(WB, [0.03, 0.14, -0.01]);
      const c1 = [T.colheres - 0.2, T.colheres + 0.15, T.colheres + 0.45, T.colheres + 0.75], c2 = [T.amido - 0.15, T.amido + 0.1, T.amido + 0.4, T.amido + 0.7];
      const caminho = trilha([
        [B.s3, NOPOTE], [c1[0], NOPOTE], [c1[0] + 0.12, ALTO], [c1[1], SOBRE], [c1[3], SOBRE], [c1[3] + 0.25, ALTO], [c2[0] - 0.05, NOPOTE],
        [c2[0] + 0.07, ALTO], [c2[1], SOBRE], [c2[3], SOBRE], [c2[3] + 0.3, ALTO], [c2[3] + 0.55, NOPOTE],
      ]);
      const vira1 = S(t, c1[1], c1[2]) * (1 - S(t, c1[3], c1[3] + 0.2)), vira2 = S(t, c2[1], c2[2]) * (1 - S(t, c2[3], c2[3] + 0.2));
      const vira = Math.max(vira1, vira2);
      colA.visible = true; colA.position.set(...caminho(t)); colA.rotation.set(-0.35, 0, -1.45 * vira);
      capAmido.visible = (t > c1[0] + 0.1 && t < c1[1] + 0.2) || (t > c2[0] + 0.05 && t < c2[1] + 0.2);
      const solta = c2[3] + 0.6;
      const CPB = [WB[0], 0, 0.2];
      if (t < solta) { cm = { pos: [WB[0], 0, 0.2], rot: 0, mb: { mundo: local(colA, [0, 0.13, 0]) } }; depois.push(() => prende(chef, colA, 1, [0, 0.13, 0])); }
      else cm = { pos: [WB[0], 0, 0.2], rot: 0, mb: { mundo: mix3(local(colA, [0, 0.13, 0]), ESPERA(CPB, 1), S(t, solta, solta + 0.4)) } };
      const supA = add3(WB, [0, tv.ytop * 1.15 + 0.004, 0]);
      depois.push(() => {
        const cup = local(colA, [0, 0.0, 0]);
        poAmido.set(t, c1[1] + 0.12, c1[2] + 0.1, cup, supA, 1.2);
        if (t > c2[0]) poAmido.set(t, c2[1] + 0.12, c2[2] + 0.1, cup, supA, 1.2);
      });
      // batedor (mão a): pega na bancada, bate em círculos, devolve
      const pegaB = T.dissolvidas - 0.15, bate0 = T.dissolvidas + 0.4, bate1 = T.frio + 0.15, devolve = bate1 + 0.45;
      const gr = Math.min(1, S(t, c1[2], c1[2] + 0.3) * 0.5 + S(t, c2[2], c2[2] + 0.3) * 0.5) * (1 - S(t, bate0 + 0.2, bate1 - 0.2));
      const giro = (t - bate0) * 2 * Math.PI * 2.2;
      tv.aplicar({ nivel: 1, grumos: gr, giro: t > bate0 ? giro * 0.25 : 0 });
      bat.visible = true;
      const DENTRO = add3(WB, [0.03 * Math.cos(giro), 0.02, 0.03 * Math.sin(giro)]);
      if (t < pegaB) { bat.position.set(...BAT0); bat.rotation.set(0, -0.9, Math.PI / 2); }
      else if (t < bate0) { const k = S(t, pegaB + 0.1, bate0); bat.position.set(...mix3(BAT0, add3(WB, [0.03, 0.02, 0]), k)); bat.position.y += 0.12 * Math.sin(Math.PI * k); bat.rotation.set(-0.45 * k, -0.9 * (1 - k), (Math.PI / 2) * (1 - k)); }
      else if (t < bate1) { bat.position.set(...DENTRO); bat.rotation.set(-0.45, 0, 0.12 * Math.sin(giro)); }
      else { const k = S(t, bate1, devolve); bat.position.set(...mix3(add3(WB, [0.03, 0.02, 0]), BAT0, k)); bat.position.y += 0.12 * Math.sin(Math.PI * k); bat.rotation.set(-0.45 * (1 - k), -0.9 * k, (Math.PI / 2) * k); }
      const comBat = t > pegaB && t < devolve + 0.05;
      cm.ma = comBat ? { mundo: local(bat, bat.userData.pega) } : { mundo: t < pegaB ? mix3(ESPERA(CPB, -1), local(bat, bat.userData.pega), S(t, pegaB - 0.4, pegaB)) : mix3(local(bat, bat.userData.pega), ESPERA(CPB, -1), S(t, devolve, devolve + 0.4)) };
      if (comBat) depois.push(() => prende(chef, bat, 0, bat.userData.pega));
      Object.assign(cm, { olhar: WB, semCorpo: true, maoEsc: 0.5 });
    } else if (t < B.s5) {
      // ============ na panela: leite com amido (tigela), leite condensado (lata), 3 gemas (tigelinha), baunilha (colher)
      tr.g.visible = false;
      pan.g.visible = true; pan.g.position.set(...PZ); pan.g.rotation.set(0, 0, 0);
      const SUP = () => add3(PZ, [0, pan.y, 0]);
      // 1) tigela de vidro (mão a): da bancada até a beira da panela, vira
      const v0 = B.s4, v1 = T.napanela + 0.45, v2 = T.lata - 0.05, v3 = v2 + 0.35;
      const lc0 = T.lata - 0.25, lc1 = T.lata + 0.15, lc2 = T.tres - 0.35, lc3 = lc2 + 0.3;
      const g0 = T.tres - 0.45, g1 = T.tres - 0.05, g2 = T.tres + 0.55, g3 = g2 + 0.3;
      const b0 = T.umacolher - 0.25, b1 = T.umacolher + 0.25, b2 = T.baunilha + 0.45, b3 = b2 + 0.3;
      const nivelLeite = 0.42 * S(t, v1 + 0.05, v2);
      const nivelLC = 0.14 * S(t, lc1 + 0.05, lc2);
      const ng = [0, 1, 2].filter((i) => t > g1 + 0.18 * i + 0.28).length;
      pan.aplicar({ nivel: nivelLeite + nivelLC + 0.04 * (ng / 3), cor: COR.leite, brilho: 0.85, gemas: ng, baun: S(t, b1 + 0.3, b2), lc: S(t, lc1 + 0.1, lc2) });
      const chefPos = [lerp(WB[0], PZ[0] - 0.05, S(t, v0, v0 + 0.5)), 0, 0.2];
      const SAI_A = ESPERA(chefPos, -1), SAI_B = ESPERA(chefPos, 1);
      cm = { pos: chefPos, rot: 0, olhar: PZ, semCorpo: true, maoEsc: 0.5 };
      if (t < v3 + 0.05) {
        tv.g.visible = true;
        const virar = S(t, v1, v1 + 0.35) * (1 - S(t, v2, v3));
        const ALVO_B = add3(PZ, [-0.05, 0.12 + 0.03 * (1 - virar), 0]);
        const pIni = add3(WB, [0, 0, 0]);
        if (t < v1) { const k = S(t, v0, v1); tv.g.rotation.set(0, Math.PI, 0, 'YXZ'); tv.g.position.set(...mix3(pIni, add3(PZ, [-0.17, 0.1, 0]), k)); tv.g.position.y += 0.08 * Math.sin(Math.PI * k); tv.g.updateMatrixWorld(true); }
        else poePonto(tv.g, [0, Math.PI, 1.5 * virar], [-0.106, 0.086, 0], mix3(add3(PZ, [-0.17 + 0.106 * 1.15, 0.1 + 0.1, 0]), ALVO_B, virar), 'YXZ');
        if (t > v2) tv.g.position.add(V.set(...mix3([0, 0, 0], [-0.15, 0.5, -0.35], S(t, v2, v3))));
        tv.aplicar({ nivel: 1 - 0.95 * S(t, v1 + 0.1, v2) });
        cm.ma = { mundo: local(tv.g, tv.g.userData.pega) };
        depois.push(() => { prende(chef, tv.g, 0, tv.g.userData.pega); fioLeite.set(t, v1 + 0.15, v2 - 0.05, () => local(tv.g, [-0.106, 0.086, 0]), SUP(), 0.009); });
      }
      // 2) lata (mão b)
      if (t > lc0 - 0.45 && t < lc3 + 0.1) {
        lt.visible = true;
        const virar = S(t, lc0, lc1) * (1 - S(t, lc2, lc3));
        const ALVO = add3(PZ, [0.04, 0.12, 0.0]);
        poePonto(lt, [0, 0, 1.9 * virar], [-0.037, 0.08, 0], mix3(add3(PZ, [0.16, 0.12, 0]), ALVO, S(t, lc0, lc1)));
        lt.position.add(V.set(...mix3([0.15, 0.5, -0.35], [0, 0, 0], S(t, lc0 - 0.45, lc0))));
        lt.position.add(V.set(...mix3([0, 0, 0], [0.15, 0.5, -0.35], S(t, lc2 + 0.1, lc3 + 0.1))));
        cm.mb = { mundo: local(lt, lt.userData.pega) };
        depois.push(() => { prende(chef, lt, 1, lt.userData.pega); fioLC.set(t, lc1, lc2, () => local(lt, [-0.037, 0.08, 0]), SUP(), 0.008); });
      }
      // 3) tigelinha com as 3 gemas (mão a)
      if (t > g0 - 0.4 && t < g3 + 0.1) {
        tgG.visible = true;
        const virar = S(t, g0, g1) * (1 - S(t, g2, g3));
        poePonto(tgG, [0, Math.PI, 1.35 * virar], [-0.066, 0.046, 0], add3(PZ, [-0.05, 0.14 + 0.02 * (1 - virar), 0]), 'YXZ');
        tgG.position.add(V.set(...mix3([-0.15, 0.5, -0.35], [0, 0, 0], S(t, g0 - 0.4, g0))));
        tgG.position.add(V.set(...mix3([0, 0, 0], [-0.15, 0.5, -0.35], S(t, g2 + 0.05, g3 + 0.1))));
        tgG.updateMatrixWorld(true);
        cm.ma = { mundo: local(tgG, tgG.userData.pega) };
        depois.push(() => {
          prende(chef, tgG, 0, tgG.userData.pega);
          gemasM.forEach((m, i) => {
            const te = g1 + 0.18 * i;
            const LOC = [[0.01, 0.018, 0.012], [-0.012, 0.018, -0.01], [0.0, 0.022, 0.0]][i];
            if (t < te) { m.visible = true; m.position.set(...local(tgG, LOC)); return; }
            const A = local(tgG, [-0.066, 0.046, 0]), Bp = add3(PZ, [Math.cos(i * 2.1 + 0.5) * 0.04, pan.y + 0.004, Math.sin(i * 2.1 + 0.5) * 0.04]);
            const dt = t - te, dur = Math.sqrt((2 * Math.max(0.02, A[1] - Bp[1])) / G);
            if (dt > dur) return;
            m.visible = true;
            const u = dt / dur;
            m.position.set(lerp(A[0], Bp[0], u), A[1] - 0.5 * G * dt * dt, lerp(A[2], Bp[2], u));
          });
        });
      }
      // 4) colher de chá de baunilha (mão b)
      if (t > b0 - 0.4 && t < b3 + 0.1) {
        colB.visible = true;
        const virar = S(t, b1, b1 + 0.35) * (1 - S(t, b2, b3));
        capBaun.visible = t < b1 + 0.3;
        const pos = add3(PZ, [0.03, 0.12, 0.01]);
        pos[0] += lerp(0.15, 0, S(t, b0 - 0.4, b0)) + lerp(0, 0.15, S(t, b2, b3));
        pos[1] += lerp(0.5, 0, S(t, b0 - 0.4, b0)) + lerp(0, 0.5, S(t, b2, b3));
        pos[2] += lerp(-0.35, 0, S(t, b0 - 0.4, b0)) + lerp(0, -0.35, S(t, b2, b3));
        colB.position.set(...pos); colB.rotation.set(-0.9, 1.9 * virar, 0);
        cm.mb = { mundo: local(colB, [0, 0.13, 0]) };
        depois.push(() => { prende(chef, colB, 1, [0, 0.13, 0]); pingosB.set(t, b1 + 0.2, b1 + 0.6, local(colB, [0, 0, 0]), SUP(), 0.004); });
      }
      if (!cm.ma) cm.ma = { mundo: SAI_A };
      if (!cm.mb) cm.mb = { mundo: SAI_B };
    } else if (t < B.s6 + 0.05) {
      // ============ fogo médio, mexendo sempre até engrossar (batedor na mão a)
      tr.aplicar({ creme: 0, bombons: 0 });
      pan.g.visible = true; pan.g.position.set(...PZ); pan.g.rotation.set(0, 0, 0);
      const liga = S(t, T.fogo + 0.05, T.fogo + 0.45) * (1 - S(t, B.s6 - 0.25, B.s6 + 0.05));
      const mexe = S(t, T.fogo + 0.25, T.fogo + 0.75);
      const grosso = S(t, T.mexendo + 0.5, T.engrossar + 0.5);
      const corC = new THREE.Color('#f4ebd3').lerp(new THREE.Color(COR.creme), grosso);
      const giro = (t - B.s5) * 2 * Math.PI * 1.5;
      pan.aplicar({ nivel: 0.62 + 0.06 * grosso, cor: '#' + corC.getHexString(), brilho: 0.9, gemas: mexe < 0.6 ? 3 : 0, baun: 1 - mexe, lc: 1 - mexe, onda: { a: -giro, k: 0.3 + 0.7 * grosso } });
      pan.gemas.forEach((m) => m.scale.multiplyScalar(Math.max(0.05, 1 - mexe * 1.5)));
      const cp = [c.pos[0] - PZ[0], c.pos[2] - PZ[2]];
      fogo.set(add3(PZ, [0, -0.012, 0]), 0.138, 0.62 * liga, t, cp);
      bat.visible = true;
      const ENTRA = add3(PZ, [-0.2, 0.35, -0.4]);
      const dentro = add3(PZ, [0.05 * Math.cos(giro) * mexe, 0.022, 0.05 * Math.sin(giro) * mexe]);
      bat.position.set(...mix3(ENTRA, dentro, S(t, B.s5, T.fogo + 0.3)));
      bat.rotation.set(-0.5, 0, 0.15 * Math.sin(giro) * mexe);
      if (t > B.s6 - 0.35) bat.position.add(V.set(...mix3([0, 0, 0], [-0.2, 0.35, -0.4], S(t, B.s6 - 0.35, B.s6 + 0.05))));
      cm = { pos: [PZ[0] - 0.05, 0, 0.2], rot: 0, ma: { mundo: local(bat, bat.userData.pega) }, olhar: PZ, semCorpo: true, maoEsc: 0.5 };
      depois.push(() => prende(chef, bat, 0, bat.userData.pega));
      vapor.set(add3(PZ, [0, pan.y + 0.01, 0]), 0.6 * grosso * liga, t, { alt: 0.25, abertura: 0.06, tam: 0.03 });
    } else if (t < B.s8) {
      // ============ creme na travessa, filme encostado (e retirado), 10 bombons um a um
      const p0 = B.s6, p1 = T.natravessa + 0.55, p2 = T.filme + 0.1, p3 = p2 + 0.45;
      const kCreme = S(t, p1 + 0.08, p2);
      const bombs = [];
      // bombons: da tigelinha para as vagas
      const d0 = T.dez + 0.1, passo = 0.15;
      const TE = VAGAS_BOMBOM.map((_, i) => d0 + passo * i);
      const PILHA = [[0.022, 0.016, 0], [-0.022, 0.016, 0], [0, 0.016, 0.022], [0, 0.016, -0.022], [0.04, 0.032, 0.0], [-0.012, 0.032, 0.038], [-0.03, 0.032, -0.026], [0.012, 0.032, -0.04], [-0.04, 0.032, 0.012], [0.0, 0.04, 0.0]];
      tr.aplicar({ creme: kCreme, bombons: 0 });
      const chefPos = [lerp(-1.15, WT[0], S(t, p2, p2 + 0.6)), 0, 0.2];
      cm = { pos: chefPos, rot: 0, olhar: WT, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(chefPos, -1) }, mb: { mundo: ESPERA(chefPos, 1) } };
      // a panela (mão b): do fogão até a beira da travessa, vira, sai
      if (t < p3 + 0.1) {
        pan.g.visible = true;
        const leva = S(t, p0, p1);
        const virar = S(t, p1 - 0.05, p1 + 0.3) * (1 - S(t, p2, p3));
        const POS_V = add3(WT, [0.215, 0.13, 0.0]);
        const pos = mix3(PZ, POS_V, leva); pos[1] += 0.1 * Math.sin(Math.PI * leva);
        if (t > p2) { const k = S(t, p2, p3 + 0.1); pos[0] += 0.15 * k; pos[1] += 0.45 * k; pos[2] -= 0.35 * k; }
        pan.g.position.set(...pos); pan.g.rotation.set(1.25 * virar, -Math.PI / 2 * leva, 0, 'YXZ');
        pan.aplicar({ nivel: 0.68 * (1 - 0.92 * kCreme), cor: COR.creme, brilho: 0.9 });
        pan.g.updateMatrixWorld(true);
        cm.mb = { mundo: pan.pegaCabo() };
        depois.push(() => {
          prende(chef, pan.g, 1, pan.cabo.localToWorld(new THREE.Vector3(0, 0.03, pan.R + 0.15)).applyMatrix4(new THREE.Matrix4().copy(pan.g.matrixWorld).invert()).toArray());
          fioCreme.set(t, p1 + 0.12, p2 - 0.1, () => local(pan.g, [0, pan.A, pan.R]), add3(WT, [0, tr.fundo + 0.01, 0]), 0.013);
        });
      }
      // o filme (mão a): entra, deita de frente para trás, alisa; sai antes dos bombons
      const f0 = T.encostado - 0.25, f1 = T.encostado + 0.3, f2 = T.pele - 0.25, f3 = T.dez - 0.4, f4 = T.dez + 0.1;
      if (t > f0 - 0.1 && t < f4 + 0.05) {
        film.g.visible = true;
        const deita = S(t, f1, f2) * (1 - S(t, f3, f4));
        const sobe = 0.05 * (1 - S(t, f0, f1)) + 0.1 * S(t, f3 + 0.15, f4);
        const dz = -0.32 * (1 - S(t, f0 - 0.1, f1 - 0.15)) - 0.35 * S(t, f3 + 0.2, f4);
        const maoY = lerp(tr.H + 0.09, tr.H + 0.012, S(t, f1, f2)) + 0.05 * S(t, f3, f3 + 0.3);
        film.set(deita, maoY, tr, YC, sobe, dz);
        const alisa = t > f2 && t < f3 ? 0.06 * Math.sin((t - f2) * 7) : 0;
        cm.ma = { mundo: add3(WT, [alisa, maoY + sobe * 0.4 + 0.012, -0.17 + dz]) };
      }
      // a tigelinha de bombons (mão b): entra, solta um a um nas vagas, sai
      if (t > d0 - 0.6) {
        const hold = TE.map((te, i) => [te - 0.04, add3(WT, [VAGAS_BOMBOM[i][0], YC + 0.065, VAGAS_BOMBOM[i][1]])]);
        const ENTRA = add3(WT, [0.2, 0.5, -0.35]);
        const tr0 = trilha([[d0 - 0.6, ENTRA], ...hold, [TE[9] + 0.3, hold[9][1]], [TE[9] + 0.7, ENTRA]]);
        const virK = S(t, d0 - 0.25, d0 - 0.05) * (1 - S(t, TE[9] + 0.1, TE[9] + 0.4));
        poePonto(tgB, [0, 0, 0.7 * virK], [-0.066, 0.046, 0], tr0(t));
        tgB.visible = t < TE[9] + 0.8;
        if (tgB.visible) {
          cm.mb = { mundo: local(tgB, tgB.userData.pega) };
          depois.push(() => prende(chef, tgB, 1, tgB.userData.pega));
        }
        depois.push(() => {
          const arr = VAGAS_BOMBOM.map(([vx, vz], i) => {
            const te = TE[i];
            const alvo = [vx, YC - 0.006, vz];
            if (t < te - 0.1) return local(tgB, PILHA[i]).map((v, k) => v - WT[k]);
            const bico = local(tgB, [-0.06, 0.05, 0]).map((v, k) => v - WT[k]);
            if (t < te) return mix3(local(tgB, PILHA[i]).map((v, k) => v - WT[k]), bico, S(t, te - 0.1, te));
            const dt = t - te, h = Math.max(0.01, bico[1] - alvo[1]), dur = Math.sqrt((2 * h) / G);
            if (dt < dur) { const u = dt / dur; return [lerp(bico[0], alvo[0], u), bico[1] - 0.5 * G * dt * dt, lerp(bico[2], alvo[2], u)]; }
            const qk = clamp((dt - dur) / 0.12);
            return [alvo[0], alvo[1] + 0.004 * Math.sin(Math.PI * qk) * (1 - qk), alvo[2]];
          });
          tr.aplicar({ creme: 1, bombons: t > d0 - 0.6 && t < TE[9] + 0.8 ? arr : t >= TE[9] + 0.8 ? 10 : 0 });
        });
      }
    } else if (t < B.s9) {
      // ============ chocolate picado: a tábua inclina e os pedaços caem na tigela
      tr.g.visible = false;
      tc.g.visible = true; tc.g.position.set(...WB); tc.g.rotation.set(0, 0, 0);
      tab.visible = true;
      const t0 = T.cem - 0.25, t1 = T.cem + 0.35;
      const TAB0 = add3(WB, [0.17, 0, -0.2]), TAB1 = add3(WB, [0.18, 0.12, -0.02]);
      const ergue = S(t, t0, t1);
      tab.position.set(...mix3(TAB0, TAB1, ergue)); tab.position.y += 0.04 * Math.sin(Math.PI * ergue);
      tab.rotation.set(0, 0, 0.62 * ergue);
      tab.updateMatrixWorld(true);
      const r0 = t1 + 0.05, r1 = T.picado + 0.35;
      const tePed = []; ORDEM_TAB.forEach((i, k) => { tePed[i] = r0 + (r1 - r0) * (k / (NP - 1)); });
      const noTigela = [];
      const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), Pp = new THREE.Vector3();
      for (let i = 0; i < NP; i++) {
        const te = tePed[i];
        const s = TigelaChoc.tam(i) * 1.15;
        const pl = PED_TAB[i];
        let pos;
        const borda = local(tab, [-0.115, 0.02, pl[2]]);
        const alvo = local(tc.g, tc.pilha[i]);
        if (t < te) {
          const desliza = clamp((t - (te - 0.3)) / 0.3) ** 2;
          pos = local(tab, [lerp(pl[0], -0.11, desliza), pl[1] + s * 0.25, pl[2]]);
        } else {
          const dt = t - te, h = Math.max(0.02, borda[1] - alvo[1]), dur = Math.sqrt((2 * h) / G);
          if (dt >= dur) { noTigela[i] = true; continue; }
          const u = dt / dur;
          pos = [lerp(borda[0], alvo[0], u), borda[1] - 0.5 * G * dt * dt, lerp(borda[2], alvo[2], u)];
        }
        TigelaChoc.rot(i, Q); Q.premultiply(tab.quaternion);
        M4.compose(Pp.set(...pos), Q, Sc.set(s, s * 0.55, s * 0.8));
        pedTab.setMatrixAt(i, M4);
      }
      pedTab.visible = true; pedTab.instanceMatrix.needsUpdate = true;
      tc.aplicar({ picado: noTigela, derrete: 0 });
      cm = { pos: [WB[0] + 0.05, 0, 0.2], rot: 0, mb: { mundo: t < t0 ? mix3(ESPERA([WB[0] + 0.05, 0, 0.2], 1), local(tab, [0.11, 0.016, 0]), S(t, B.s8, t0)) : local(tab, [0.11, 0.016, 0]) }, olhar: WB, semCorpo: true, maoEsc: 0.5 };
      depois.push(() => { if (t >= t0) prende(chef, tab, 1, [0.11, 0.016, 0]); });
    } else if (t < B.s10) {
      // ============ micro-ondas: a tigela entra, a porta fecha, potência média 30 s, abre, mexe
      tr.g.visible = false;
      const CHM = [MW[0] + 0.58, 0, -0.2];
      tc.g.visible = true;
      const e0 = B.s9, e1 = T.micro + 0.4, p0 = e1 + 0.05, p1 = T.potencia - 0.05, p2 = p1 + 0.4, l0 = p2 + 0.05, l1 = T.segundos - 0.05, a0 = l1 - 0.25, a1 = l1 + 0.35, m0 = T.mexendo2 - 0.3, m1 = B.s10 - 0.05;
      const abre = 1 - S(t, p1, p2) + S(t, l1, a1);
      const liga = t > l0 && t < l1 ? 1 : 0;
      const giro = clamp(t - l0, 0, l1 - l0) * 1.6;
      mw.set(clamp(abre), liga, giro);
      visor.userData.set(t < l0 ? 30 : 30 * (1 - clamp((t - l0) / (l1 - l0 - 0.1))), liga > 0 || (t > l1 && t < l1 + 0.6));
      const PR = mw.centroPrato();
      const der = 0.55 * S(t, l0, l1) + 0.45 * S(t, m0 + 0.2, m1);
      const pFora = [MW[0] + 0.5, TOPO + 0.15, MW[2] + 0.12];
      const pPrato = [PR[0], PR[1] + 0.006, PR[2]];
      if (t < e1) { tc.g.position.set(...arco(t, e0 - 0.1, e1, pFora, pPrato, 0.05)); tc.g.rotation.set(0, 0, 0); }
      else { tc.g.position.set(...pPrato); tc.g.rotation.set(0, giro, 0); }
      tc.aplicar({ picado: 1, derrete: der, giro: t > m0 ? (t - m0) * 6 : 0 });
      cm = { pos: CHM, rot: -Math.PI / 2, olhar: PR, semCorpo: true, maoEsc: 0.5 };
      const portaP = () => { mw.porta.updateMatrixWorld(true); return mw.porta.localToWorld(V2.set(mw.L - 0.155, mw.A / 2, 0.05)).toArray(); };
      const FORA_A = [MW[0] + 0.62, 1.25, MW[2] + 0.05];
      if (t < e1 + 0.05) { cm.ma = { mundo: local(tc.g, tc.g.userData.pega) }; depois.push(() => { if (t < e1) prende(chef, tc.g, 0, tc.g.userData.pega); }); }
      else if (t < p2 + 0.1) cm.ma = { mundo: mix3(local(tc.g, tc.g.userData.pega), portaP(), S(t, e1 + 0.05, p0 + 0.2)) };
      else if (t < a0) cm.ma = { mundo: mix3(portaP(), FORA_A, S(t, p2 + 0.1, p2 + 0.5)) };
      else if (t < a1 + 0.05) cm.ma = { mundo: mix3(FORA_A, portaP(), S(t, a0, l1)) };
      else cm.ma = { mundo: mix3(portaP(), FORA_A, S(t, a1 + 0.05, a1 + 0.45)) };
      // colher (mão b) mexe dentro
      if (t > m0 - 0.4) {
        colW.visible = true;
        const gm = (t - m0) * 2 * Math.PI * 1.4;
        const dentro = add3(pPrato, [0.035 * Math.cos(gm), 0.05, 0.035 * Math.sin(gm)]);
        colW.position.set(...mix3(add3(pPrato, [0.4, 0.15, 0.1]), dentro, S(t, m0 - 0.4, m0 + 0.05)));
        colW.rotation.set(0, 0, 0.75);
        cm.mb = { mundo: local(colW, [0, 0.13, 0]) };
        depois.push(() => prende(chef, colW, 1, [0, 0.13, 0]));
      }
    } else if (t < B.s11) {
      // ============ a gota d'água (câmera lenta) empelota o chocolate (X)
      tr.g.visible = false;
      tc.g.visible = true; tc.g.position.set(...WB); tc.g.rotation.set(0, 0, 0);
      const tq = T.gota - 0.08, tb = T.agua + 0.02;
      const impacto = [0.012, 0.0, 0.008];
      const raio = 0.085 * S(t, tb + 0.05, T.empelota + 0.9);
      tc.aplicar({ picado: 1, derrete: 1, seize: t > tb ? { x: impacto[0] / 1.0, z: impacto[2], r: raio } : null });
      colW.visible = true; gotinhas.forEach((g) => { g.visible = true; });
      const pCol = add3(WB, [0.005, 0.2 + 0.004 * Math.sin(t * 2), -0.03]);
      colW.position.set(...pCol); colW.rotation.set(-1.05, 0, 0);
      cm = { pos: [WB[0], 0, 0.2], rot: 0, mb: { mundo: local(colW, [0, 0.13, 0]) }, olhar: WB, semCorpo: true, maoEsc: 0.5 };
      depois.push(() => {
        prende(chef, colW, 1, [0, 0.13, 0]);
        const ponta = local(colW, [0, -0.004, -0.027]);
        const sup = local(tc.g, [impacto[0], tc.ytop, impacto[2]]);
        if (t < tq) { gota.visible = true; const k = 0.35 + 0.65 * S(t, B.s10, tq); gota.position.set(ponta[0], ponta[1] - 0.006 * k, ponta[2]); gota.scale.set(k, k * (1 + 0.25 * S(t, tq - 0.4, tq)), k); }
        else if (t < tb) {
          gota.visible = true;
          const u = (t - tq) / (tb - tq);
          gota.position.set(lerp(ponta[0], sup[0], u), lerp(ponta[1] - 0.006, sup[1] + 0.006, u * u), lerp(ponta[2], sup[2], u));
          gota.scale.set(0.9, 1.25, 0.9);
        }
        respAgua.set(t, [{ t: tb, pos: sup, tam: 0.6 }]);
        if (t > T.empelota + 0.15) xisEm(add3(WB, [0.0, 0.16, 0.05]), S(t, T.empelota + 0.15, T.empelota + 0.45), 0.45);
      });
    } else if (t < B.s12) {
      // ============ tigela e colher bem secas: o pano seca a colher, a colher seca mexe (✓)
      tr.g.visible = false;
      tc.g.visible = true; tc.g.position.set(...WB); tc.g.rotation.set(0, 0, 0);
      const s0 = B.s11, s1 = T.secas - 0.35, m0 = s1 + 0.05;
      tc.aplicar({ picado: 1, derrete: 1, giro: t > m0 ? (t - m0) * 5 : 0 });
      colW.visible = true;
      const gm = (t - m0) * 2 * Math.PI * 1.2;
      const alto = add3(WB, [0.02, 0.17, -0.03]);
      const dentro = add3(WB, [0.03 * Math.cos(gm), 0.05, 0.03 * Math.sin(gm)]);
      colW.position.set(...(t < m0 ? alto : mix3(alto, dentro, S(t, m0, m0 + 0.3))));
      colW.rotation.set(t < m0 ? -0.5 : lerp(-0.5, -0.2, S(t, m0, m0 + 0.3)), 0, 0);
      cm = { pos: [WB[0], 0, 0.2], rot: 0, mb: { mundo: local(colW, [0, 0.13, 0]) }, olhar: WB, semCorpo: true, maoEsc: 0.5 };
      depois.push(() => prende(chef, colW, 1, [0, 0.13, 0]));
      // o pano (mão a) esfrega a colher duas vezes
      if (t < s1 + 0.5) {
        pn.visible = true;
        const esf = 0.5 + 0.5 * Math.sin((t - s0) * 2 * Math.PI * 1.4 - Math.PI / 2);
        const ent = S(t, s0, s0 + 0.35) * (1 - S(t, s1, s1 + 0.45));
        const pp = local(colW, [0, lerp(0.0, 0.09, esf), 0.012]);
        pn.position.set(...mix3(add3(WB, [-0.15, 0.5, -0.35]), pp, ent));
        pn.rotation.set(-0.5, 0.3, 0.2);
        cm.ma = { mundo: pn.position.toArray() };
      }
      if (t > T.secas) okEm(add3(WB, [0.06, 0.15, 0.06]), S(t, T.secas, T.secas + 0.3), 0.7);
    } else if (t < B.s13) {
      // ============ derreteu? creme de leite, mistura (ganache), cobre os bombons
      tr.aplicar({ creme: 1, bombons: 10, ganache: S(t, T.cobre + 0.2, B.s13 - 0.15) });
      tc.g.visible = true;
      const i0 = T.mistura - 0.15, i1 = i0 + 0.35, i2 = T.caixinha + 0.45, i3 = i2 + 0.3;
      const x0 = i2 + 0.1, x1 = B.s12b - 0.1;
      const leva0 = B.s12b - 0.05, leva1 = T.cobre + 0.25, sai = B.s13 - 0.1;
      const mis = S(t, x0 + 0.1, x1 - 0.1);
      const kCreme = S(t, i1 + 0.05, i2);
      // tigela: parada até a colher sair; depois vai na mão b e vira sobre a travessa
      const virar = S(t, leva1 - 0.1, leva1 + 0.25);
      if (t < leva0) { tc.g.position.set(...WB); tc.g.rotation.set(0, 0, 0); }
      else {
        const k = S(t, leva0, leva1);
        const POS_V = add3(WT, [0.13 + 0.1 * 1.15, 0.12, 0.0]);
        const pos = mix3(WB, POS_V, k); pos[1] += 0.08 * Math.sin(Math.PI * k);
        tc.g.position.set(...pos); tc.g.rotation.set(0, 0, 1.45 * virar);
      }
      tc.aplicar({ picado: 1, derrete: 1, creme: kCreme, mistura: mis, giro: t > x0 ? (t - x0) * 6 : 0, nivel: 1 - 0.85 * S(t, leva1, sai) });
      const cpg = [lerp(WB[0], -1.2, S(t, leva0, leva1)), 0, 0.2];
      cm = { pos: cpg, rot: 0, olhar: WB, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(cpg, -1) }, mb: { mundo: ESPERA(cpg, 1) } };
      // colher (mão b): mostra que derreteu (fio escorrendo), depois mistura
      if (t < leva0) {
        colW.visible = true;
        const gm = (t - x0) * 2 * Math.PI * 1.5;
        const mostra = add3(WB, [0.02, 0.16, -0.02]), dentro = add3(WB, [0.03 * Math.cos(gm), 0.05, 0.03 * Math.sin(gm)]);
        let pc;
        if (t < x0) pc = mix3(add3(WB, [0.02, 0.05, 0.0]), mostra, S(t, B.s12, B.s12 + 0.5));
        else pc = mix3(mostra, dentro, S(t, x0, x0 + 0.25));
        if (t > x1 - 0.1) pc = mix3(pc, add3(WB, [0.15, 0.5, -0.35]), S(t, x1 - 0.1, leva0));
        colW.position.set(...pc); colW.rotation.set(t < x0 ? -0.9 : -0.3, 0, 0);
        cm.mb = { mundo: local(colW, [0, 0.13, 0]) };
        depois.push(() => {
          prende(chef, colW, 1, [0, 0.13, 0]);
          if (t < x0) fioPinga.set(t, B.s12 + 0.45, T.mistura - 0.2, () => local(colW, [0, -0.006, 0]), add3(WB, [0.02, tc.ytop * 1.15, -0.02]), 0.0045);
        });
      } else {
        cm.mb = { mundo: local(tc.g, tc.g.userData.pega) };
        depois.push(() => { prende(chef, tc.g, 1, tc.g.userData.pega); fioGan.set(t, leva1, sai - 0.15, () => local(tc.g, [-0.1, 0.076, 0]), add3(WT, [0.0, YC + 0.01, 0]), 0.012); });
        cm.olhar = WT;
      }
      // caixinha de creme de leite (mão a)
      if (t > i0 - 0.45 && t < i3 + 0.1) {
        cxc.visible = true;
        const virar2 = S(t, i0, i1) * (1 - S(t, i2, i3));
        poePonto(cxc, [0, Math.PI, 1.7 * virar2], [-0.032, 0.058, 0], add3(WB, [-0.01, 0.15, 0.0]), 'YXZ');
        cxc.position.add(V.set(...mix3([-0.15, 0.5, -0.35], [0, 0, 0], S(t, i0 - 0.45, i0))));
        cxc.position.add(V.set(...mix3([0, 0, 0], [-0.15, 0.5, -0.35], S(t, i2 + 0.05, i3 + 0.1))));
        cxc.updateMatrixWorld(true);
        cm.ma = { mundo: local(cxc, cxc.userData.pega) };
        depois.push(() => { prende(chef, cxc, 0, cxc.userData.pega); fioCL.set(t, i1 - 0.05, i2 - 0.05, () => local(cxc, [-0.032, 0.058, 0]), add3(WB, [0.008, tc.ytop * 1.15, -0.004]), 0.008); });
      }
    } else if (t < B.s14) {
      // ============ três horas de geladeira: a travessa entra na prateleira, as mãos saem (relógio na tela)
      const g0 = B.s13, g1 = T.tres3 + 0.5, g2 = g1 + 0.3;
      const POS0 = [GL[0], 1.06, -0.1], POS1 = [GL[0], 0.958, -0.62];
      const k = S(t, g0, g1);
      const pos = mix3(POS0, POS1, k); pos[1] += 0.035 * Math.sin(Math.PI * k);
      tr.g.position.set(...pos);
      tr.aplicar({ creme: 1, bombons: 10, ganache: 1, raspas: 0 });
      const abre = 1.62 / 2.2;
      gel.abrir(abre);
      const CHG = [GL[0], 0, 0.05];
      const asaE = local(tr.g, tr.asa(-1)), asaD = local(tr.g, tr.asa(1));
      const FORA = (s) => [GL[0] + s * 0.25, 0.75, 0.3];
      cm = { pos: CHG, rot: Math.PI, olhar: POS1, semCorpo: true, maoEsc: 0.5 };
      cm.mb = { mundo: t < g1 ? asaE : mix3(asaE, FORA(-1), S(t, g1, g2 + 0.2)) };
      cm.ma = { mundo: t < g1 ? asaD : mix3(asaD, FORA(1), S(t, g1, g2 + 0.2)) };
    } else if (t < B.s15) {
      // ============ "isso não é pavê": o pacote de biscoito na mão, balança a cabeça
      tr.g.visible = false;
      pk.visible = true;
      const k0 = B.s14, k1 = k0 + 0.45, k2 = k1 + 0.4;
      const PK0 = add3(WT, [0.16, 0, -0.06]);
      const PK1 = add3(CH, [0.18, 1.32, 0.68]);
      const ergue = S(t, k1, k2);
      pk.position.set(...mix3(PK0, PK1, ergue)); pk.position.y += 0.05 * Math.sin(Math.PI * ergue);
      pk.rotation.set(0, -0.25 * ergue, 0.1 * ergue);
      posa(chef, CH, 0);
      const MOSTRA = mix3(local(chef.corpo, [0.3, 0.55, 0.12]), local(pk, pk.userData.pega), S(t, k0, k1));
      cm = { pos: CH, rot: 0, mb: { mundo: t < k1 ? MOSTRA : local(pk, pk.userData.pega) }, olhar: t < k1 ? PK0 : c.pos };
      if (t >= k1) depois.push(() => prende(chef, pk, 1, pk.userData.pega));
      const balanca = t > T.nao2 - 0.1 && t < T.nao2 + 0.9 ? 0.32 * Math.sin((t - T.nao2 + 0.1) * 2 * Math.PI * 2.2) * (1 - S(t, T.nao2 + 0.5, T.nao2 + 0.9)) : 0;
      cm.cabeca = [0, balanca, 0];
      expr = t < T.biscoito - 0.1 ? 'meh' : 'feliz';
      // o dedo da outra mão aponta o pacote no "biscoito"
      const ap = S(t, T.biscoito - 0.45, T.biscoito - 0.05);
      cm.ma = { mundo: mix3(local(chef.corpo, [-0.3, 0.55, 0.1]), add3(local(pk, [0, 0.06, 0.05]), [-0.08, -0.02, 0.06]), ap) };
      if (ap > 0.05) depois.push(() => apontaDedo(0, add3(local(pk, [0, 0.06, 0.03]), [0, 0, 0]), ap));
    } else {
      // ============ Parabéns (BOMBOM DE TRAVESSA) e o fecho (FALTAM 15)
      posa(chef, CH, 0);
      tr.aplicar({ creme: 1, bombons: 10, ganache: 1, raspas: 1 });
      const l0 = B.s15, l1 = l0 + 0.6, b0 = B.s16 - 0.05, b1 = b0 + 0.5;
      const MOSTRA = add3(CH, [0.02, 1.32, 0.56]);
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pos = mix3(WT, MOSTRA, sobe);
      pos[1] += 0.008 * Math.sin((t - l1) * 3) * sobe;
      tr.g.position.set(...pos); tr.g.rotation.set(0.5 * sobe, 0, 0);
      tr.g.updateMatrixWorld(true);
      const asaE = local(tr.g, tr.asa(-1)), asaD = local(tr.g, tr.asa(1));
      cm = { pos: CH, rot: 0, olhar: c.pos };
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const REP_A = local(chef.corpo, [-0.3, 0.55, 0.1]);
      cm.ma = { mundo: segura ? asaE : mix3(asaE, REP_A, solta) };
      const aponta = S(t, b1 + 0.15, b1 + 0.6);
      const DEDO = local(chef.corpo, [0.3, 1.12 + 0.012 * Math.sin(t * 6), 0.45]);
      cm.mb = { mundo: segura ? asaD : mix3(asaD, DEDO, aponta) };
      if (t < l0 + 0.05) cm.olhar = WT;
      if (aponta > 0.05) depois.push(() => apontaDedo(1, local(chef.corpo, [1.4, 1.5, 0.75]), aponta));
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      if (t > B.s16) cm.cabeca = [0, 0.08 * Math.sin((t - B.s16) * 2.5), 0];
    }

    // pessoas
    const piscar = (who, off) => { const cb = who.cab; if (!cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + off) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    chef.expressao(expr);
    chef.cab.sorriso.scale.setScalar(sorrisoEsc);
    if (expr !== 'pisca' && !(t > T.bombom1 - 0.6 && t < T.bombom1 + 0.8)) piscar(chef, 0.7);
    chef.g.visible = !!cm;
    if (cm) {
      const me = cm.maoEsc ?? 0.72;
      chef.bracos.forEach((br) => br.mao.scale.setScalar(me));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.tronco) { chef.corpo.rotation.z = cm.tronco; chef.g.updateMatrixWorld(true); }
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.cabeca) { chef.cab.g.rotation.x += cm.cabeca[0]; chef.cab.g.rotation.y += cm.cabeca[1]; chef.cab.g.rotation.z += cm.cabeca[2]; }
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      if (!cm.semCorpo) gorro.visible = gorro.visible && true;
      const fino = cm.fino ?? (me < 0.7 ? 0.55 : 1);
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();

    // placas (presas à tela, entre 11% e 30% da altura)
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.84, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.4); if (k > 0) m.userData.set(linhasEm(t, linhasT)); };
    PL(plAmido, T.duas, B.s4 - 0.1, [T.duas, T.duas2]);
    PL(plPanela, T.lata, B.s5 - 0.05, [T.lata, T.tres, T.umacolher], 0.222, 0.76);
    PL(plBomb, T.dez - 0.4, B.s8 + 0.05, [T.dez - 0.4], 0.2, 0.62);
    PL(plChoc, T.cem, B.s10 - 0.1, [T.cem, T.potencia]);
    PL(plAgua, T.agua - 0.12, B.s11 + 0.03, [T.agua - 0.12], 0.2, 0.7);
    PL(plCreme, T.caixinha, B.s13 + 0.05, [T.caixinha], 0.2, 0.86);
    PL(plGel, T.tres3, B.s14 + 0.02, [T.tres3], 0.2, 0.62, 0.42);
    PL(plPave, T.pave1 - 0.1, B.s15 - 0.1, [T.pave1 - 0.1], 0.2, 0.7);
    const kr = tela.janela(rel.g, t, T.tres3, B.s14 + 0.02, 0.85, 0.2, 0.17, 0.4, 0.4);
    if (kr > 0) rel.set(9 + 3 * S(t, T.tres3 + 0.2, T.geladeira + 0.5), (t * 40) % 60);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.215, 0.7, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam + 0.02, FIM + 1, 0.19, 0.3, 0.32, plFaltam.userData.larg, 0.3);
    // placa da série (desenho do Ep. 72): entra grande no alto com o tcharam e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.travessa1 - 0.1, T.travessa1 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
  }

  /** dedo indicador da mão i apontando para `alvo` (mundo). */
  function apontaDedo(i, alvo, k) {
    const d = dedoInd[i], m = chef.bracos[i].mao;
    d.visible = k > 0.05; d.scale.setScalar(Math.max(0.001, k));
    const pm = m.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(...alvo).sub(pm).normalize();
    const qm = m.getWorldQuaternion(new THREE.Quaternion()).invert();
    dir.applyQuaternion(qm);
    d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }

  return { camera, atualizar, rotulos: [] };
}
