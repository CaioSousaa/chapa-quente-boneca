// Culinária, Ep. 72 (Natal 2/20): rabanada. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close da rabanada encharcada pendurada no pegador, que aperta e escorre óleo no prato (poça brilhante, gotas
// em câmera lenta); plano médio dela de gorro segurando a fatia pingando longe do corpo. Série: mãos abertas (palmas pra
// fora) + piscadinha + placa 🎄 2/20 que vai pro canto. Receita: toc-toc dos pães duros e corte na diagonal; fresco x
// amanhecido no leite; leite com açúcar e ovos batidos; açúcar com canela; óleo em fogo médio e teste do cubinho (40 s);
// animação do vapor (óleo frio encharca); leite, escorre, ovo, escorre; poucas por vez, 2 min de cada lado; papel-toalha e
// açúcar com canela; cabo pra dentro, fogo: tampa e desliga, água nunca. Fecho: travessa, RABANADA, FALTAM 18.
// Regras: closes só com a mão/braço fino; objetos presos à mão; legenda a 80%; sem bebida; fogo em camadas.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop, clamp, lerp, ruido } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, garfo, cronometro } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { ilha, tabua, Frigideira55, tampaVidro, jarra, pratoPapel, Respingos } from './pecas55.js';
import {
  PaoFrances, Fatia, FatiaQuebra, PratoFundo, xicaraMedida, pinca, Fogo, gorro, maoAberta, PiscaPisca, placaSerie,
  placaTexto, Setas, corteFatia, travessa, pauCanela, cubinho, Pingos, COR, SMAX,
} from './pecas72.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['esponja', 'amanhecidos', 'velho', 'médio', 'quarenta', 'frio', 'Poucas', 'morna', 'dentro', 'Tampa', 'nunca'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
// fatia pendurada de pé: a borda da pega (+x) pra cima, a face (+y) pra câmera
const M_PEND = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
const EIXO_Y = new THREE.Vector3(0, 1, 0);
const Q_DEITA = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.6, 0));

/** Faca de pão: lâmina comprida em x (fio em y = 0, de x -0.1 a 0.1), cabo preto em +x. pega no cabo. */
function facaPao() {
  const g = grupo([malha(new THREE.BoxGeometry(0.2, 0.044, 0.003), mat('#eef2f6', { metal: 0.5, rugosidade: 0.2, emissivo: '#5a6670', brilho: 0.4 }), [0, 0.022, 0])]);
  for (let i = 0; i < 18; i++) g.add(malha(new THREE.ConeGeometry(0.0025, 0.005, 3), mat('#c5ccd4', { metal: 0.7, rugosidade: 0.25 }), [-0.095 + i * 0.011, 0.001, 0], [Math.PI, 0, 0]));
  g.add(malha(new THREE.BoxGeometry(0.1, 0.024, 0.016), mat('#1d1e22', { rugosidade: 0.6 }), [0.15, 0.02, 0]));
  g.userData.pega = [0.15, 0.02, 0];
  return g;
}
/** Prato raso branco com borda vermelha (o do gancho). */
function pratoRaso(r = 0.11) {
  const perfil = [[0, 0], [0.6, 0], [0.7, 0.008], [0.95, 0.024], [1, 0.03], [0.97, 0.032], [0.74, 0.014], [0, 0.011]].map(([a, b]) => new THREE.Vector2(a * r, b));
  const g = grupo([malha(new THREE.LatheGeometry(perfil, 32), mat('#ffffff', { rugosidade: 0.25, dupla: true }))]);
  g.add(malha(new THREE.TorusGeometry(r * 0.985, 0.0028, 4, 40), mat('#d7261e', { rugosidade: 0.4 }), [0, 0.031, 0], [Math.PI / 2, 0, 0]));
  return g;
}

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  palco.renderer.localClippingEnabled = true;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    tua: q('Tua'), apertou: q('Apertou'), escorreu: q('escorreu'), porra: q('porra'),
    trend: q('Trend'), natal: q('Natal'), eHoje: q('e hoje'), hoje: q('hoje'), rab2: q('rabanada', 2),
    tres: q('Três'), paes: q('pães'), amanhecidos: q('amanhecidos'), cada: q('cada um'), quatro: q('quatro'), fatias: q('fatias'), diagonal: q('diagonal'),
    parece: q('Parece'), velho: q('velho'), melhor: q('melhor'), fresco: q('fresco'), chupa: q('chupa'), desmancha: q('desmancha'),
    uma: q('Uma xícara'), leite2: q('leite', 2), meia1: q('meia de'), acucar1: q('açúcar'), dois: q('dois ovos'), ovos: q('ovos'), batidos: q('batidos'), noutro: q('noutro'),
    pra: q('Pra empanar'), meia2: q('meia xícara'), acucar2: q('açúcar', 2), meia3: q('meia colher'), colher: q('colher'), canela1: q('canela'),
    oleo1: q('Óleo em'), medio: q('médio'), joga: q('Joga'), cubinho: q('cubinho'), dourou: q('dourou'), quarenta: q('quarenta'), segundos: q('segundos'), ta: q('Tá no'), ponto: q('ponto'),
    frio: q('Óleo frio'), encharca: q('encharca'), vapor: q('vapor'), empurra: q('empurra'), fora: q('fora'),
    passa1: q('Passa'), leite3: q('leite', 3), escorre1: q('escorre'), bem: q('bem'), passa2: q('passa', 2), ovo: q('ovo'), escorre2: q('escorre', 2), novo: q('novo'),
    poucas: q('Poucas'), vez: q('vez'), uns: q('uns dois'), minutos: q('minutos'), cadaLado: q('cada lado'), ate: q('até dourar'), dourar: q('dourar'),
    papel: q('Papel-toalha'), ainda: q('ainda'), morna: q('morna'), acucar3: q('açúcar', 3), canela2: q('canela', 2),
    cabo: q('Cabo'), dentro: q('dentro'), pegou: q('Pegou'), tampa: q('Tampa'), desliga: q('desliga'), agua: q('Água'), nunca: q('nunca'),
    parabens: q('Parabéns'), agora: q('Agora'), fazer: q('fazer'), rab3: q('rabanada', 3),
    faltam: q('Faltam'), dezoito: q('dezoito'), segue: q('Segue'), ceia: q('ceia'),
  };
  const B = {
    s1: T.apertou - 0.15, s2: T.trend - 0.15, s3: T.tres - 0.12, s4: T.parece - 0.12, s5: T.uma - 0.12, s6: T.pra - 0.12,
    s7: T.oleo1 - 0.12, s8: T.frio - 0.12, s9: T.passa1 - 0.12, s10: T.poucas - 0.12, s11: T.papel - 0.12, s12: T.cabo - 0.12,
    s13: T.parabens - 0.12, s14: T.faltam - 0.12, fim: tempos.duracao + 0.6,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.35, 0, 0.9];
  const il = ilha({ L: 2.6 }); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);
  const BOTAO = add3(ILHA, il.userData.botao);
  // natal discreto: pisca-pisca na janela, debaixo da prateleira do fogão e debaixo do armário amarelo
  const piscas = [
    new PiscaPisca(scene, [[-2.44, 1.46, -0.93], [-2.44, 2.16, -0.93], [-2.0, 2.18, -0.93], [-1.56, 2.16, -0.93], [-1.56, 1.46, -0.93]], { n: 30, festao: 0.03 }),
    new PiscaPisca(scene, [[-0.66, 2.09, -0.76], [-0.22, 2.09, -0.76], [0.22, 2.09, -0.76], [0.66, 2.09, -0.76]], { n: 22, festao: 0.06 }),
    new PiscaPisca(scene, [[0.76, 1.76, -0.6], [1.28, 1.76, -0.6], [1.8, 1.76, -0.6], [2.32, 1.76, -0.6]], { n: 24, festao: 0.06 }),
  ];
  // posições na ilha
  const TAB = [-1.2, TOPO, 0.82];
  const tab = grupo([malha(new THREE.BoxGeometry(0.36, 0.016, 0.3), mat('#8e5a30', { rugosidade: 0.7 }), [0, 0.008, 0])]);
  for (let i = 0; i < 5; i++) tab.add(malha(new THREE.BoxGeometry(0.34, 0.0005, 0.004), mat('#6e4222', { rugosidade: 0.8 }), [0, 0.0162, -0.11 + i * 0.055]));
  tab.position.set(...TAB); scene.add(tab);
  const WD = add3(TAB, [0, 0.016, 0]);
  const CMP_F = [-0.86, TOPO, 0.86], CMP_V = [-0.64, TOPO, 0.86];
  const P_LEITE = [-0.43, TOPO, 0.86], P_OVO = [-0.2, TOPO, 0.86];
  const P_PAPEL = [0.58, TOPO, 0.9], P_ACUCAR = [0.82, TOPO, 0.9];
  const PG = [0.8, TOPO, 0.86];          // prato do gancho
  const JARRA = [0.36, TOPO, 0.95];
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CHG = [0.55, 0, 0.2];
  const gor = gorro(); chef.cab.g.add(gor);
  const maosAb = [maoAberta(-1), maoAberta(1)]; maosAb.forEach((m) => scene.add(m));

  // ---------------------------------------------------------------- objetos
  const paes = [0, 1, 2].map(() => { const p = new PaoFrances(); scene.add(p.g); return p; });
  const faca = facaPao(); faca.scale.setScalar(0.95); scene.add(faca);
  const migalhas = new Queda(scene, new THREE.IcosahedronGeometry(1, 0), mat(COR.casca, { rugosidade: 0.7 }), 12, { jit: 0.05 });
  const pratoG = pratoRaso(0.11); scene.add(pratoG);
  const mPoca = new THREE.MeshStandardMaterial({ color: COR.oleo, roughness: 0.04, metalness: 0.1, emissive: '#5a3a00', emissiveIntensity: 0.3, transparent: true, opacity: 0.88 });
  const poca = malha(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), mPoca); poca.castShadow = false; poca.renderOrder = 3; scene.add(poca);
  const fEnch = new Fatia({ seed: 3 }); fEnch.g.scale.setScalar(1.15); scene.add(fEnch.g);
  const pegador = pinca(); pegador.scale.setScalar(1.3); scene.add(pegador);
  const fioOleo = new Fio(scene, COR.oleo, { opacidade: 0.9 });
  const pingosO = new Pingos(scene, 6);
  const resp = new Respingos(scene, 18);
  // comparação
  const prF = new PratoFundo(0.095), prV = new PratoFundo(0.095); scene.add(prF.g, prV.g);
  const fQ = new FatiaQuebra(scene);
  const fV = new Fatia({ seed: 5, cor: '#e9d29b', corCasca: '#c98432' }); scene.add(fV.g);
  const migLeite = new Queda(scene, new THREE.IcosahedronGeometry(1, 0), mat('#c9b48a', { rugosidade: 0.9 }), 16, { jit: 0.05 });
  // leite, ovos, açúcar
  const prL = new PratoFundo(0.105), prO = new PratoFundo(0.105), prA = new PratoFundo(0.105); scene.add(prL.g, prO.g, prA.g);
  const gemas = [0, 1].map(() => { const m = malha(new THREE.SphereGeometry(0.013, 12, 8), mat('#ffb21f', { rugosidade: 0.25 }), [0, 0, 0], undefined, [1, 0.6, 1]); scene.add(m); return m; });
  const xicL = xicaraMedida(0.04, 0.07); scene.add(xicL);
  const xicA = xicaraMedida(0.034, 0.05); scene.add(xicA);
  const fioLeite = new Fio(scene, '#fbf8f0', { opacidade: 0.95 });
  const poAcucar = new AC.Po(scene, '#ffffff', { n: 60, nuvem: 14 });
  const poCanela = new AC.Po(scene, COR.canela, { n: 40, nuvem: 12 });
  const ovos = [new AC.Ovo(scene, 1.5), new AC.Ovo(scene, 1.5)];
  const gf = garfo(); gf.scale.setScalar(0.75); scene.add(gf);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const capCanela = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.canela, { rugosidade: 0.9 }), [0, 0.002, 0], undefined, [0.02, 0.012, 0.026]);
  colher.add(capCanela);
  const blobCanela = malha(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(COR.canela, { rugosidade: 0.95 })); blobCanela.castShadow = false; scene.add(blobCanela);
  // óleo, cubinho, timer
  const frig = new Frigideira55(); frig.g.scale.set(1.3, 1, 1.3); scene.add(frig.g);
  frig.cabo.children.forEach((m) => { m.material = mat('#c8221c', { rugosidade: 0.55 }); });
  const cub = cubinho(); scene.add(cub);
  const timer = cronometro(); timer.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; o.material.transparent = true; o.renderOrder = 12 + (o.geometry?.type === 'PlaneGeometry' ? 2 : o.geometry?.parameters?.depth < 0.02 ? 1 : 0); } }); scene.add(timer.g);
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.55, ordem: 9 });
  // fritura
  const fJ = new Fatia({ seed: 7 }); scene.add(fJ.g);
  const pingosB = new Pingos(scene, 5, '#fbf8f0'), pingosY = new Pingos(scene, 5, COR.ovo);
  const fK = [0, 1, 2].map((i) => { const f = new Fatia({ seed: 11 + i }); scene.add(f.g); return f; });
  const pratoP = pratoPapel(); pratoP.scale.setScalar(1.05); scene.add(pratoP);
  const fT = [0, 1, 2].map((i) => { const f = new Fatia({ seed: 31 + i }); scene.add(f.g); return f; });
  // segurança
  const tampa = tampaVidro(0.17); scene.add(tampa);
  const fogo = new Fogo(scene, 16);
  const jar = jarra(); jar.scale.setScalar(1.25); scene.add(jar);
  // fecho
  const trav = travessa(0.36, 0.25); scene.add(trav);
  const fF = [0, 1, 2, 3, 4].map((i) => { const f = new Fatia({ seed: 51 + i }); f.aplicar({ ovo: 1, friA: 1, friB: 1, acucar: 1 }); trav.add(f.g); return f; });
  [[-0.08, 0.004, -0.03, 0.3, 0.06], [0.07, 0.004, -0.04, -0.4, -0.05], [-0.07, 0.006, 0.05, -0.2, -0.07], [0.08, 0.006, 0.05, 0.25, 0.06], [0.0, 0.03, 0.0, 0.1, 0.0]].forEach(([x, y, z, ry, rz], i) => { fF[i].g.position.set(x, y + 0.01, z); fF[i].g.rotation.set(0, ry, rz); });
  const canela1 = pauCanela(); canela1.position.set(0.0, 0.066, 0.02); canela1.rotation.y = 0.5; trav.add(canela1);
  const conf = new Confete(scene, 140);
  // animação (palco à parte)
  const ST = [40, 0, 0];
  const SL = (p) => add3(ST, p);
  const fundoA = malha(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshBasicMaterial({ color: '#25344d', toneMapped: false }), SL([0, 1.14, -0.3]));
  scene.add(fundoA);
  const cortes = [corteFatia(0.6, 0.2), corteFatia(0.6, 0.2)];
  const Y_FRIO = 1.5, Y_QUENTE = 0.92;
  cortes[0].position.set(...SL([0, Y_FRIO, 0])); cortes[1].position.set(...SL([0, Y_QUENTE, 0]));
  scene.add(...cortes);
  const banho = [Y_FRIO, Y_QUENTE].map((y) => {
    const m = malha(new THREE.BoxGeometry(0.86, 0.13, 0.12), new THREE.MeshBasicMaterial({ color: '#ffc21a', toneMapped: false, transparent: true, opacity: 0.62, depthWrite: false }), SL([0, y - 0.075, 0.03]));
    m.renderOrder = 8; scene.add(m);
    const base = malha(new THREE.BoxGeometry(0.92, 0.025, 0.14), mat('#2b2e33', { rugosidade: 0.4, metal: 0.3 }), SL([0, y - 0.152, 0.03])); scene.add(base);
    return m;
  });
  const setaV = new Setas(scene, 14, '#ffffff', { ordem: 11 });
  const setaO = new Setas(scene, 10, '#ffb21f', { ordem: 11 });
  const bolhasA = new Nuvem(scene, 20, '#fff6d0', { opacidade: 0.85, ordem: 10 });
  const plFrio = placaTexto([['ÓLEO FRIO', '#ffffff']], { fundo: '#2f8fff', larg: 0.5, lh: 0.1 });
  const plQuente = placaTexto([['ÓLEO QUENTE', '#ffffff']], { fundo: '#e0261b', larg: 0.56, lh: 0.1 });
  scene.add(plFrio, plQuente);
  const X1 = xis(0.1); scene.add(X1);
  const X2 = xis(0.1); scene.add(X2);
  const OK1 = check(0.07); scene.add(OK1);
  // placas presas à tela
  const plSerie = placaSerie(2, false), plCanto = placaSerie(2, true);
  scene.add(plSerie, plCanto);
  const plPaes = placaTexto(['3 PÃES AMANHECIDOS'], { fundo: '#ffd23f', larg: 0.86, lh: 0.11 });
  const plLeite = placaLinhas(['1 XÍC. LEITE', '½ XÍC. AÇÚCAR', '2 OVOS'], { larg: 0.5 });
  const plAcucar = placaLinhas(['½ XÍC. AÇÚCAR', '+ ½ COL. SOPA CANELA'], { larg: 0.56 });
  const plTeste = placaTexto(['TESTE DO PÃO:', 'DOUROU EM ~40 s'], { fundo: '#ffd23f', larg: 0.66, lh: 0.1 });
  const plPoucas = placaTexto(['POUCAS POR VEZ'], { fundo: '#ffd23f', larg: 0.74, lh: 0.11 });
  const pl2min = placaTexto(['2 MIN DE CADA LADO'], { fundo: '#ffffff', larg: 0.84, lh: 0.11 });
  const plFogo = placaTexto([['FOGO NA PANELA:', '#ffffff'], ['TAMPA, NUNCA ÁGUA', '#ffd23f']], { fundo: '#e0261b', larg: 0.8, lh: 0.1 });
  const plNome = placaTexto(['RABANADA'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaTexto([['FALTAM', '#ffffff'], ['18', '#ffd23f']], { fundo: '#1e9a46', larg: 0.3, lh: 0.11, fonte: 0.7 });
  for (const p of [plPaes, plLeite, plAcucar, plTeste, plPoucas, pl2min, plFogo, plNome, plFaltam]) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, x, o = {}) => P(t, [x, 1.55, 0.45], o.d ?? 3.6, o.az ?? 0, o.el ?? 5, { ty: 0.55, empurra: 0.97, ...o });
  const PC = add3(PZ, [0, 0.03, 0]);
  const cam = roteiroCamera([
    P(0, add3(PG, [0.0, 0.1, 0.0]), 0.62, -14, 24, { ty: 0.47, empurra: 0.86, gira: 6, sobe: 2 }),     // gancho: close da fatia pingando
    MEIO(B.s1, CHG[0] + 0.05, { d: 3.4 }),                                                             // plano médio de gorro
    MEIO(B.s2, CHG[0], { d: 3.6 }),                                                                     // série (corte: sem gorro)
    P(B.s3, add3(WD, [0, 0.03, 0.01]), 0.92, 0, 58, { empurra: 0.92 }),                      // pães
    P(B.s4, [-0.75, TOPO + 0.05, 0.9], 1.04, 0, 54, { voo: 0.8, ty: 0.6 }),                                    // fresco x amanhecido
    P(B.s5, [-0.315, TOPO + 0.03, 0.86], 1.22, 0, 56, { voo: 0.7 }),                                   // leite + ovos
    P(B.s6, add3(P_ACUCAR, [-0.03, 0.03, 0]), 0.95, 0, 58, { voo: 0.9 }),                              // açúcar + canela
    { t: B.s7, voo: 0.9, de: orb(W, H, add3(PZ, [0.07, 0.0, -0.06]), 1.12, -8, 46, 40, 0.5), ate: orb(W, H, add3(PZ, [0.0, 0.02, 0.0]), 0.72, -2, 58, 40, 0.47) },   // óleo + teste
    { t: B.s8, voo: 0, de: orb(W, H, SL([0, 1.14, 0]), 2.5, 0, 4, 40, 0.5), ate: orb(W, H, SL([0, 1.14, 0]), 2.38, 1, 4, 40, 0.5) },                              // animação
    P(B.s9, [-0.315, TOPO + 0.05, 0.86], 1.22, 0, 52),                                                  // leite, ovo
    P(B.s10, PC, 0.78, 0, 60, { voo: 0.9, empurra: 0.95 }),                                           // fritura
    P(B.s11, [0.7, TOPO + 0.03, 0.9], 1.15, 0, 57),                                     // papel + açúcar
    P(B.s12, [0.17, TOPO + 0.05, 0.76], 1.32, 22, 55, { ty: 0.42 }),                                   // segurança
    MEIO(B.s13, CHG[0], { d: 3.95, ty: 0.585 }),                                                          // fecho (corte: gorro)
    MEIO(B.s14, CHG[0], { d: 3.85, ty: 0.585, voo: 0 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  const BASE = () => local(frig.g, [0, frig.nivel, 0]);
  const VAGAS = [[-0.06, -0.055, 0.25], [0.065, -0.02, -0.35], [-0.01, 0.07, 0.1]];
  const todos = [tab, faca, pratoG, poca, fEnch.g, pegador, prF.g, prV.g, fV.g, prL.g, prO.g, prA.g, ...gemas, xicL, xicA, gf, colher, blobCanela, frig.g, cub, timer.g, fJ.g,
    ...fK.map((f) => f.g), pratoP, ...fT.map((f) => f.g), tampa, jar, trav, fundoA, ...cortes, ...banho, plFrio, plQuente, X1, X2, OK1, ...paes.map((p) => p.g), ...maosAb];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const setaPadrao = () => { setaV.set([]); setaO.set([]); };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    fQ.visible = false;
    for (const f of [migalhas, migLeite]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    fioOleo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003); fioLeite.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    poAcucar.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]); poCanela.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0]);
    ovos.forEach((o) => o.set(t, 1e9, [0, 0, 0], [0, 0, 0], [0, 0, 0], 0));
    pingosO.set(t, [0, 0, 0], 0, 0); pingosB.set(t, [0, 0, 0], 0, 0); pingosY.set(t, [0, 0, 0], 0, 0);
    resp.set(t, 1e9, [0, 0, 0]);
    vapor.set([0, 0, 0], 0, t); bolhasA.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    fogo.set(t, [0, 0, 0], 0.1, 0);
    setaPadrao();
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    frig.g.visible = true; frig.g.position.set(...PZ); frig.g.rotation.set(0, 0, 0); frig.setCabo(Math.PI); frig.setOleo(0.35); frig.setBolhas(t, []);
    frig.mOleo.color.set('#f9cc4e'); frig.mOleo.opacity = 0.93; frig.mOleo.emissive.set('#6a4400'); frig.mOleo.emissiveIntensity = 0.35;
    capCanela.visible = false; gor.visible = false;
    chef.bracos.forEach((b) => { b.mao.visible = true; });
    chef.expressao('feliz'); chef.cab.sorriso.scale.set(1, 1, 1);
    tab.visible = true;
    paes.forEach((p, i) => { p.g.visible = true; p.g.position.set(...add3(WD, [0.01, 0, -0.085 + i * 0.085])); p.g.rotation.set(0, 0, 0); p.set({ separa: i === 2 && t >= B.s4 ? [1, 1, 1] : [0, 0, 0] }); });
    // o que já passou continua na bancada (nada some na troca de plano)
    if (t >= B.s5) {
      prF.g.visible = prV.g.visible = true; prF.g.position.set(...CMP_F); prV.g.position.set(...CMP_V);
      prF.liquido(0.75, COR.leite); prV.liquido(0.75, COR.leite);
      const yL = CMP_F[1] + prF.nivel;
      fQ.visible = true; fQ.aplicar({ leite: 1, corMolhado: '#bba67e' });
      for (const [f, dx, ry, rx] of [[fQ.a, 0.02, 1.2, 0.1], [fQ.b, -0.03, 1.5, 0.25]]) { f.g.scale.set(1, 1.25, 1); f.forma({ curva: 2 }); f.g.rotation.set(rx, ry, 0); f.g.position.set(CMP_F[0] + dx, yL - 0.014, CMP_F[2] + 0.01); }
      fQ.recortar();
      fV.g.visible = true; fV.aplicar({ leite: 0.5 }); fV.forma({ curva: 0 }); fV.g.rotation.set(0, Math.PI / 2 + 0.2, 0); fV.g.position.set(CMP_V[0], yL - 0.008, CMP_V[2]);
    }
    if (t >= B.s3 && t < B.s3 + 0.85) {
      // a fatia encharcada e o pegador ficam no prato do gancho enquanto a câmera voa para a tábua
      pratoG.visible = true; pratoG.position.set(...PG);
      poca.visible = true; poca.position.set(PG[0] - 0.01, PG[1] + 0.013, PG[2]); poca.scale.set(0.075, 1, 0.062);
      fEnch.g.visible = true; fEnch.g.scale.setScalar(1.2); fEnch.aplicar({ encharcado: 1 }); fEnch.forma({ curva: 2 });
      fEnch.g.rotation.set(0, 0.6, 0); fEnch.g.position.set(...add3(PG, [-0.01, 0.014, 0.0]));
      pegador.visible = true; pegador.position.set(...add3(PG, [0.075, 0.03, -0.05])); pegador.rotation.set(0, 0.6, Math.PI / 2 - 0.05); pegador.userData.abre(0.3);
    }
    prL.g.visible = prO.g.visible = t >= B.s4; prA.g.visible = t >= B.s6;
    prL.g.position.set(...P_LEITE); prO.g.position.set(...P_OVO); prA.g.position.set(...P_ACUCAR);
    prL.liquido(0); prO.liquido(0); prA.liquido(0); prA.setMonte(0); prL.setMonte(0); prO.setMonte(0);
    // estado padrão das coisas na ilha conforme o tempo (o que já foi feito continua feito)
    if (t > T.uma) prL.liquido(S(t, T.leite2 - 0.1, T.leite2 + 0.8) * 0.8, COR.leite);
    const ovoFeito = S(t, T.batidos - 0.1, T.noutro + 0.6);
    if (t > T.dois) { prO.liquido(0.55, '#fff4d6', 0.8); prO.mLiq.color.set('#fff4d6').lerp(new THREE.Color(COR.ovo), ovoFeito); prO.mLiq.opacity = lerp(0.8, 0.98, ovoFeito); }
    if (t > T.meia2) prA.setMonte(S(t, T.meia2 + 0.1, T.acucar2 + 0.5), '#ffffff');
    const misturou = S(t, T.canela1 - 0.05, T.canela1 + 0.75);
    if (t > T.canela1 - 0.1) prA.mMonte.color.set('#ffffff').lerp(new THREE.Color(COR.acucarCanela), misturou);
    const naIlha = t >= B.s3 && t < B.s8 || t >= B.s9 && t < B.s13;
    sombra(t < B.s3 || t >= B.s13 ? [0.5, 0.95, 0.6] : t >= B.s8 && t < B.s9 ? SL([0, 1, 0]) : [-0.3, 0.95, 0.75]);
    let cm = null;
    const depois = [];
    const b = BASE();
    const brilhoPisca = t >= B.s14 ? 1 : 0.55;
    piscas.forEach((p) => p.set(t, brilhoPisca, t >= B.s14 ? 1 : 0));

    if (t < B.s1) {
      // ============ GANCHO (close): a fatia encharcada pendurada no pegador; o pegador aperta, escorre um filete de óleo
      // no prato, a poça cresce brilhando e as gotas pingam em câmera lenta
      pratoG.visible = true; pratoG.position.set(...PG); fEnch.g.scale.setScalar(1.2);
      const aperto = S(t, 0.03, 0.3) * (1 - 0.6 * S(t, 1.5, 1.9));
      const segura = add3(PG, [0.07, 0.16 + 0.006 * Math.sin(t * 2.2), -0.02]);
      fEnch.g.visible = true;
      fEnch.aplicar({ encharcado: 1 });
      fEnch.forma({ curva: 5.5 + 1.2 * aperto, aperta: aperto });
      fEnch.g.rotation.set(0, 0.35, 0);
      // a fatia pende do pegador: a borda +x fica nas pontas do pegador
      fEnch.g.position.set(0, 0, 0); fEnch.g.updateMatrixWorld(true);
      const bordaW = local(fEnch.g, [fEnch.rw * 0.9, fEnch.esp * 0.5, 0]);
      fEnch.g.position.set(segura[0] - bordaW[0], segura[1] - bordaW[1], segura[2] - bordaW[2]);
      pegador.visible = true; pegador.position.set(...segura); pegador.rotation.set(0.25, 0.35, -0.28); pegador.userData.abre(0.32 * (1 - aperto) + 0.05);
      cm = { pos: [0.86, 0, 0.2], rot: -0.3, mb: { mundo: pega(pegador, pegador.userData.pega) }, olhar: PG, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        prende(chef, pegador, 1, pegador.userData.pega);
        const dpos = pegador.position.toArray();
        fEnch.g.position.set(dpos[0] - bordaW[0], dpos[1] - bordaW[1], dpos[2] - bordaW[2]);
        fEnch.g.updateMatrixWorld(true);
        const ponta = local(fEnch.g, [-fEnch.rw * 0.95, fEnch.dy(-fEnch.rw * 0.95) - 0.002, 0]);
        const chao = PG[1] + 0.012;
        poca.visible = true; poca.position.set(ponta[0], chao + 0.001, ponta[2]);
        const kp = 0.35 + 0.65 * S(t, 0.3, 1.6);
        poca.scale.set(0.055 * kp, 1, 0.045 * kp);
        fioOleo.set(t, 0.15, 1.45, ponta, [ponta[0], chao, ponta[2]], 0.0042);
        pingosO.set(t * 0.45, (i) => add3(ponta, [ruido(i, 3) * 0.012, 0, ruido(i, 4) * 0.008]), chao, S(t, 1.2, 1.5), { per: 1.1, g: 1.4, tam: 0.0065 });
        resp.set(t, 0.24, [ponta[0], chao, ponta[2]], 0.35);
      });
    } else if (t < B.s2) {
      // ============ GANCHO (plano médio, de gorro): segura a fatia pingando longe do corpo, aperta de novo e escorre
      posa(chef, CHG, 0);
      gor.visible = true;
      pratoG.visible = true; pratoG.position.set(...PG);
      poca.visible = true; poca.position.set(PG[0] - 0.01, PG[1] + 0.013, PG[2]); poca.scale.set(0.06 + 0.015 * S(t, T.apertou, T.escorreu + 0.6), 1, 0.05 + 0.012 * S(t, T.apertou, T.escorreu + 0.6));
      const desce = S(t, T.porra + 0.35, B.s2 - 0.05);
      const aperto = S(t, T.apertou, T.apertou + 0.3) * (1 - S(t, T.escorreu + 0.4, T.escorreu + 0.8));
      const segura = mix3(add3(PG, [0.12, 0.46, 0.1]), add3(PG, [0.06, 0.06, -0.02]), desce);
      fEnch.g.visible = true; fEnch.aplicar({ encharcado: 1 }); fEnch.g.scale.setScalar(2.2 - 1.0 * desce);
      fEnch.forma({ curva: 1.6 + 1.0 * aperto - 1.2 * desce, aperta: aperto });
      fEnch.g.quaternion.setFromRotationMatrix(M_PEND); fEnch.g.rotateOnWorldAxis(EIXO_Y, -0.35); if (desce > 0) fEnch.g.quaternion.slerp(Q_DEITA, desce);
      fEnch.g.position.set(0, 0, 0); fEnch.g.updateMatrixWorld(true);
      const bordaW = local(fEnch.g, [fEnch.rw * 0.9, fEnch.esp * 0.5, 0]);
      pegador.visible = true; pegador.position.set(...segura); pegador.rotation.set(0.1, -0.35, -0.12); pegador.userData.abre(0.32 * (1 - aperto) + 0.05 + 0.2 * S(t, B.s2 - 0.3, B.s2));
      cm = { pos: CHG, rot: 0, mb: { mundo: pega(pegador, pegador.userData.pega) }, ma: { local: [-0.26, 0.62, 0.16] }, olhar: t < T.apertou + 0.5 ? segura : c.pos };
      chef.expressao(t < T.porra - 0.1 ? 'meh' : 'susto');
      depois.push(() => {
        prende(chef, pegador, 1, pegador.userData.pega);
        const dpos = pegador.position.toArray();
        fEnch.g.position.set(dpos[0] - bordaW[0], dpos[1] - bordaW[1], dpos[2] - bordaW[2]);
        fEnch.g.updateMatrixWorld(true);
        const ponta = local(fEnch.g, [-fEnch.rw * 0.95, fEnch.dy(-fEnch.rw * 0.95) - 0.002, 0]);
        const chao = PG[1] + 0.013;
        fioOleo.set(t, T.apertou + 0.1, T.escorreu + 0.5, ponta, [ponta[0], chao, ponta[2]], 0.005);
        pingosO.set(t * 0.7, ponta, chao, 1 - desce, { per: 0.8, g: 2.5, tam: 0.008 });
      });
    } else if (t < B.s3) {
      // ============ SÉRIE (sem gesto, 08/12): plano médio de frente, sorrindo e falando natural; a mão direita acompanha a
      // fala de leve na altura da cintura/peito, a esquerda quase parada; tronco balançando de leve; piscadinha só no olho
      // (com a cabeça inclinada) no nome do prato. A placa entra em "Trend" e vai pro canto.
      posa(chef, CHG, 0);
      pratoG.visible = true; pratoG.position.set(...PG);
      poca.visible = true; poca.position.set(PG[0] - 0.01, PG[1] + 0.013, PG[2]); poca.scale.set(0.075, 1, 0.062);
      fEnch.g.visible = true; fEnch.g.scale.setScalar(1.2); fEnch.aplicar({ encharcado: 1 }); fEnch.forma({ curva: 2 });
      fEnch.g.rotation.set(0, 0.6, 0); fEnch.g.position.set(...add3(PG, [-0.01, 0.014, 0.0]));
      pegador.visible = true; pegador.position.set(...add3(PG, [0.075, 0.03, -0.05])); pegador.rotation.set(0, 0.6, Math.PI / 2 - 0.05); pegador.userData.abre(0.3);
      const fala = S(t, B.s2 + 0.05, T.trend + 0.45);
      const u = t - T.trend;
      const md = mix3([0.27, 0.5, 0.12], [0.22 + 0.02 * Math.sin(u * 3.1), 0.84 + 0.03 * Math.sin(u * 4.3) + 0.012 * Math.sin(u * 7.7), 0.27 + 0.015 * Math.sin(u * 2.3 + 1)], fala);
      const me = mix3([-0.27, 0.5, 0.12], [-0.25 + 0.006 * Math.sin(u * 1.7), 0.56 + 0.008 * Math.sin(u * 2.1 + 2), 0.16], fala);
      const pisca = t > T.rab2 + 0.02 && t < T.rab2 + 0.32;
      const inclina = S(t, T.rab2 - 0.06, T.rab2 + 0.1) * (1 - S(t, T.rab2 + 0.36, T.rab2 + 0.56));
      cm = { pos: CHG, rot: 0, ma: { local: me }, mb: { local: md }, olhar: c.pos,
        tronco: 0.02 * Math.sin(u * 2.2), cabZ: 0.035 * Math.sin(u * 2.2 + 0.8) - 0.175 * inclina };
      chef.expressao(pisca ? 'pisca' : 'feliz');
    } else if (t < B.s4) {
      // ============ PÃES: a mão pega um pão pela ponta e bate na tábua (toc toc); a faca corta 4 fatias na diagonal
      const pf = paes[2];
      const P0 = add3(WD, [0.01, 0, 0.085]);
      const tk = [T.paes + 0.1, T.amanhecidos + 0.05];
      const ergue = (t0) => S(t, t0 - 0.36, t0 - 0.1) * (1 - S(t, t0 - 0.07, t0));
      const lev = Math.max(ergue(tk[0]), ergue(tk[1]));
      const pegaP = S(t, B.s3 + 0.05, tk[0] - 0.35) * (1 - S(t, tk[1] + 0.2, tk[1] + 0.5));
      // gira em torno da ponta -x (que fica na tábua): a ponta +x sobe
      const ang = 0.55 * lev;
      pf.g.position.set(...P0); pf.g.rotation.set(0, 0, ang);
      pf.g.position.x += -0.082 * (1 - Math.cos(ang)); pf.g.position.y += 0.082 * Math.sin(ang);
      // cortes (depois do toc-toc)
      const ordem = [2, 1, 0];
      const tc = [T.cada + 0.2, T.quatro + 0.15, T.fatias + 0.35];
      const sep = [0, 0, 0];
      ordem.forEach((ci, k) => { sep[ci] = S(t, tc[k] + 0.32, tc[k] + 0.6); });
      pf.set({ separa: sep });
      if (t < tk[1] + 0.6) {
        if (pegaP > 0.01) {
          const pp = local(pf.g, pf.ponta);
          cm = { pos: [-1.0, 0, 0.2], rot: 0, mb: { mundo: mix3(add3(pp, [0.12, 0.22, -0.25]), add3(pp, [0.012, 0.03, 0]), pegaP) } };
        } else cm = { pos: [-1.0, 0, 0.2], rot: 0, mb: { mundo: add3(P0, [0.16, 0.25, -0.3]) } };
        tk.forEach((tq) => { if (t > tq - 0.02 && t < tq + 0.5) migalhas.set(t, tq, tq + 0.08, add3(P0, [0.06, 0.02, 0]), add3(P0, [0.09, -0.01, 0.03]), 0.004); });
      } else {
        // faca na diagonal: o plano da lâmina é o plano do corte
        const k = tc.findIndex((t0) => t < t0 + 0.55);
        const i = k < 0 ? 2 : k;
        const ci = ordem[i];
        const s = pf.cortes[ci];
        const t0 = tc[i];
        const desce = S(t, t0 - 0.05, t0 + 0.3), sobe = S(t, t0 + 0.35, t0 + 0.55);
        const prox = i < 2 ? tc[i + 1] : 1e9;
        const anda = i < 2 ? S(t, t0 + 0.4, prox - 0.08) : 0;
        const sNext = i < 2 ? pf.cortes[ordem[i + 1]] : s;
        const sAt = lerp(s, sNext, anda);
        const fim = S(t, tc[2] + 0.6, tc[2] + 0.95);
        const serra = 0.02 * Math.sin((t - t0) * 26) * desce * (1 - sobe);
        const cx = P0[0] + pf.U[0] * sAt + pf.V[0] * serra, cz = P0[2] + pf.U[2] * sAt + pf.V[2] * serra;
        const y = P0[1] + 0.075 - 0.073 * desce * (1 - sobe) + 0.12 * fim;
        faca.visible = true; faca.position.set(cx + 0.06 * fim, y, cz - 0.12 * fim); faca.rotation.set(-0.35, Math.PI / 2 - 0.95, 0, 'YXZ');
        const ent = S(t, tk[1] + 0.5, tc[0] - 0.15);
        cm = { pos: [-1.0, 0, 0.2], rot: 0, mb: { mundo: mix3(add3(P0, [0.2, 0.25, -0.3]), pega(faca, faca.userData.pega), ent) }, ma: { mundo: local(pf.g, [-0.07, 0.05, -0.012]) } };
        if (ent < 0.99) { faca.position.set(...mix3(add3(P0, [0.2, 0.2, -0.3]), faca.position.toArray(), ent)); cm.mb = { mundo: pega(faca, faca.userData.pega) }; }
        depois.push(() => prende(chef, faca, 1, faca.userData.pega));
      }
      Object.assign(cm, { olhar: P0, semCorpo: true, maoEsc: 0.45 });
    } else if (t < B.s5) {
      // ============ FRESCO x AMANHECIDO no leite: o amanhecido entra e sai firme (✓); o fresco chupa leite e desmancha (X)
      prF.g.visible = prV.g.visible = true;
      prF.g.position.set(...CMP_F); prV.g.position.set(...CMP_V);
      prF.liquido(0.75, COR.leite); prV.liquido(0.75, COR.leite);
      const yL = CMP_F[1] + prF.nivel;
      // amanhecido (mão direita)
      const dv = S(t, T.velho - 0.25, T.velho + 0.1) * (1 - S(t, T.melhor - 0.15, T.melhor + 0.25));
      const pv = add3(CMP_V, [0, yL - CMP_V[1] - 0.012 + 0.075 * (1 - dv), 0.0]);
      fV.g.visible = true; fV.aplicar({ leite: 0.5 * S(t, T.velho, T.melhor) }); fV.forma({ curva: 0 });
      fV.g.rotation.set(0, Math.PI / 2 + 0.2, 0);
      fV.g.position.set(0, 0, 0); fV.g.updateMatrixWorld(true);
      const bv = local(fV.g, fV.borda);
      fV.g.position.set(pv[0] - bv[0], pv[1] - bv[1] + fV.esp * 0.5, pv[2] - bv[2]);
      // fresco (mão esquerda): as duas metades juntas até rasgar
      const df = S(t, T.fresco - 0.2, T.fresco + 0.25);
      const sobeF = S(t, T.desmancha - 0.45, T.desmancha + 0.1);
      const rasga = S(t, T.desmancha - 0.15, T.desmancha + 0.05);
      const incha = S(t, T.chupa - 0.1, T.chupa + 0.5);
      const pf0 = add3(CMP_F, [0, yL - CMP_F[1] - 0.012 + 0.075 * (1 - df) + 0.07 * sobeF, 0]);
      fQ.visible = true;
      fQ.aplicar({ leite: incha, corMolhado: '#bba67e' });
      for (const f of [fQ.a, fQ.b]) { f.g.rotation.set(0, Math.PI / 2 - 0.2, 0); f.g.scale.set(1, 1 + 0.25 * incha, 1); f.forma({ curva: 9 * sobeF * (1 - rasga) }); }
      fQ.a.g.position.set(...pf0);
      // a metade de longe cai de volta no leite e afunda um pouco
      const cai = S(t, T.desmancha - 0.05, T.desmancha + 0.35);
      fQ.b.g.position.set(...add3(pf0, [0, -0.07 * sobeF * cai - 0.008 * cai, 0.012 * cai]));
      fQ.b.g.rotation.set(0.5 * cai, Math.PI / 2 - 0.2, 0.25 * cai);
      fQ.a.forma({ curva: 9 * sobeF });
      if (rasga < 0.5) fQ.b.forma({ curva: 9 * sobeF });
      else fQ.b.forma({ curva: 2 });
      fQ.recortar();
      const ba = local(fQ.a.g, fQ.a.borda), bvv = local(fV.g, fV.borda);
      cm = { pos: [-0.75, 0, 0.2], rot: 0, ma: { mundo: ba }, mb: { mundo: bvv }, olhar: [-0.75, TOPO, 0.86], semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        const m0 = chef.mao(0), m1 = chef.mao(1);
        fQ.a.g.position.add(V.set(m0.x - ba[0], m0.y - ba[1], m0.z - ba[2]));
        if (rasga < 0.5) fQ.b.g.position.add(V);
        fV.g.position.add(V2.set(m1.x - bvv[0], m1.y - bvv[1], m1.z - bvv[2]));
        fQ.recortar();
        if (t > T.desmancha - 0.1) migLeite.set(t, T.desmancha - 0.05, T.desmancha + 0.45, local(fQ.a.g, [0, 0, 0]), [CMP_F[0], yL, CMP_F[2] + 0.02], 0.008);
      });
      if (t > T.melhor - 0.1) marca(OK1, add3(CMP_V, [0, 0.03, 0.12]), S(t, T.melhor, T.melhor + 0.3), 1.0);
      if (t > T.desmancha - 0.1) marca(X1, add3(CMP_F, [0, 0.03, 0.12]), S(t, T.desmancha, T.desmancha + 0.3), 0.8);
    } else if (t < B.s6) {
      // ============ LEITE COM AÇÚCAR e OVOS BATIDOS
      // leite: a xícara (mão direita) entra, inclina e despeja em filete; açúcar: a xícara menor (mão esquerda) despeja o pó
      const entraL = S(t, B.s5 + 0.05, T.uma + 0.3), viraL = S(t, T.leite2 - 0.25, T.leite2 + 0.15), saiL = S(t, T.meia1 + 0.1, T.meia1 + 0.5);
      const kL = 1 - S(t, T.leite2, T.meia1 - 0.1);
      const bicoL = add3(P_LEITE, [0.04, 0.12, -0.02]);
      if (saiL < 0.99) {
        xicL.visible = true; xicL.userData.conteudo(Math.max(0.05, kL), COR.leite);
        xicL.rotation.set(0, 0.25, 1.35 * viraL * (1 - saiL));
        xicL.position.set(0, 0, 0); xicL.updateMatrixWorld(true);
        const bL = local(xicL, xicL.userData.bico);
        const alvo = mix3(add3(bicoL, [0.18, 0.2, -0.2]), bicoL, entraL * (1 - saiL));
        xicL.position.set(alvo[0] - bL[0], alvo[1] - bL[1], alvo[2] - bL[2]);
      }
      fioLeite.set(t, T.leite2 - 0.05, T.meia1 - 0.15, () => local(xicL, xicL.userData.bico), [P_LEITE[0], P_LEITE[1] + 0.02, P_LEITE[2]], 0.0055);
      const entraA = S(t, T.leite2 + 0.2, T.meia1), viraA = S(t, T.acucar1 - 0.15, T.acucar1 + 0.2), saiA = S(t, T.dois - 0.35, T.dois);
      const kA = 1 - S(t, T.acucar1, T.acucar1 + 0.55);
      const bicoA = add3(P_LEITE, [-0.03, 0.11, -0.02]);
      if (entraA > 0.01 && saiA < 0.99) {
        xicA.visible = true; xicA.userData.conteudo(Math.max(0.05, kA), '#ffffff');
        xicA.rotation.set(0, Math.PI / 2 - 0.15, 1.3 * viraA * (1 - saiA));
        xicA.position.set(0, 0, 0); xicA.updateMatrixWorld(true);
        const bA = local(xicA, xicA.userData.bico);
        const alvo = mix3(add3(bicoA, [-0.06, 0.2, -0.25]), bicoA, entraA * (1 - saiA));
        xicA.position.set(alvo[0] - bA[0], alvo[1] - bA[1], alvo[2] - bA[2]);
      }
      poAcucar.set(t, T.acucar1 - 0.02, T.acucar1 + 0.5, () => local(xicA, xicA.userData.bico), [P_LEITE[0] - 0.01, P_LEITE[1] + prL.nivel, P_LEITE[2]], 0.8);
      // ovos (dois) e o garfo batendo
      const yO = P_OVO[1] + 0.02;
      const tq = [T.dois + 0.12, T.ovos + 0.12];
      const posOvo = [(tt) => add3(P_OVO, [0.04, 0.1 + 0.08 * (1 - S(tt, T.dois - 0.45, T.dois - 0.05)), -0.02]), (tt) => add3(P_OVO, [-0.04, 0.1 + 0.08 * (1 - S(tt, T.dois - 0.2, T.ovos - 0.1)), -0.03])];
      ovos.forEach((o, i) => o.set(t, tq[i], posOvo[i], posOvo[i](tq[i]), [P_OVO[0] + (i ? -0.025 : 0.02), yO, P_OVO[2]], t > T.dois - 0.5 && t < tq[i] + 0.45 ? 1 : 0));
      const gemasK = S(t, tq[0] + 0.3, tq[0] + 0.4);
      gemas.forEach((g, i) => { const k = (i ? S(t, tq[1] + 0.3, tq[1] + 0.4) : gemasK) * (1 - ovoFeitoK(t)); g.visible = k > 0.02; g.position.set(P_OVO[0] + (i ? -0.025 : 0.02) + 0.01 * Math.sin(t * 9) * S(t, T.batidos - 0.1, T.batidos + 0.2), P_OVO[1] + prO.nivel + 0.002, P_OVO[2] + 0.005 * i); g.scale.set(k, 0.6 * k, k); });
      const bate = S(t, T.batidos - 0.2, T.batidos + 0.1) * (1 - S(t, B.s6 - 0.35, B.s6 - 0.05));
      const a = (t - T.batidos) * 15;
      if (bate > 0.01) {
        gf.visible = true;
        gf.position.set(...add3(P_OVO, [0.025 * Math.cos(a) * bate, prO.nivel - 0.002 + 0.12 * (1 - bate), 0.02 * Math.sin(a) * bate])); gf.rotation.set(-0.5, 0, -0.35);
      }
      // mãos: direita (leite, depois o garfo), esquerda (açúcar, depois o 2º ovo)
      const mb = saiL < 0.99 ? { mundo: pega(xicL, xicL.userData.pega) } : t < tq[0] + 0.2 ? { mundo: posOvo[0](t).map((v, k) => v + (k === 0 ? 0.022 : 0)) } : bate > 0.01 ? { mundo: pega(gf, [0, 0.31, 0]) } : { mundo: add3(P_OVO, [0.1, 0.22, -0.2]) };
      const ma = entraA > 0.01 && saiA < 0.99 ? { mundo: pega(xicA, xicA.userData.pega) } : t > T.dois - 0.3 && t < tq[1] + 0.25 ? { mundo: posOvo[1](t).map((v, k) => v + (k === 0 ? -0.022 : 0)) } : { mundo: add3(P_LEITE, [-0.1, 0.24, -0.22]) };
      cm = { pos: [-0.3, 0, 0.2], rot: 0, ma, mb, olhar: [-0.3, TOPO, 0.86], semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        if (saiL < 0.99) prende(chef, xicL, 1, xicL.userData.pega);
        if (entraA > 0.01 && saiA < 0.99) prende(chef, xicA, 0, xicA.userData.pega);
        if (bate > 0.01 && t > tq[0] + 0.2) prende(chef, gf, 1, [0, 0.31, 0]);
      });
    } else if (t < B.s7) {
      // ============ AÇÚCAR + CANELA: a xícara de açúcar (esquerda), a colher de canela (direita) e a mistura
      const entraA = S(t, B.s6, T.meia2 - 0.1), viraA = S(t, T.meia2 + 0.05, T.meia2 + 0.4), saiA = S(t, T.acucar2 + 0.45, T.meia3 - 0.05);
      const kA = 1 - S(t, T.meia2 + 0.2, T.acucar2 + 0.4);
      const bicoA = add3(P_ACUCAR, [-0.02, 0.11, -0.02]);
      if (saiA < 0.99) {
        xicA.visible = true; xicA.userData.conteudo(Math.max(0.05, kA), '#ffffff');
        xicA.rotation.set(0, Math.PI / 2 - 0.15, 1.3 * viraA * (1 - saiA));
        xicA.position.set(0, 0, 0); xicA.updateMatrixWorld(true);
        const bA = local(xicA, xicA.userData.bico);
        const alvo = mix3(add3(bicoA, [-0.08, 0.2, -0.25]), bicoA, entraA * (1 - saiA));
        xicA.position.set(alvo[0] - bA[0], alvo[1] - bA[1], alvo[2] - bA[2]);
      }
      poAcucar.set(t, T.meia2 + 0.15, T.acucar2 + 0.35, () => local(xicA, xicA.userData.bico), [P_ACUCAR[0], P_ACUCAR[1] + 0.02, P_ACUCAR[2]], 1.0);
      const entraC = S(t, T.acucar2, T.meia3 + 0.1), viraC = S(t, T.colher + 0.05, T.colher + 0.4);
      const mexe = S(t, T.canela1 - 0.15, T.canela1 + 0.1) * (1 - S(t, B.s7 - 0.35, B.s7 - 0.05));
      const topo = P_ACUCAR[1] + (prA.topoMonte ?? 0.02);
      blobCanela.visible = t > T.colher + 0.3;
      const kb = S(t, T.colher + 0.3, T.colher + 0.7) * (1 - misturou);
      blobCanela.position.set(P_ACUCAR[0] + 0.005, topo - 0.003, P_ACUCAR[2]); blobCanela.scale.set(0.028 * kb + 0.001, 0.012 * kb + 0.001, 0.026 * kb + 0.001);
      colher.visible = entraC > 0.01;
      capCanela.visible = viraC < 0.5;
      if (mexe > 0.01) {
        const a = (t - T.canela1) * 13;
        colher.position.set(P_ACUCAR[0] + 0.03 * Math.cos(a) * mexe, topo + 0.002 + 0.1 * (1 - mexe), P_ACUCAR[2] + 0.025 * Math.sin(a) * mexe); colher.rotation.set(-0.5, 0, -0.3);
      } else {
        const cc = mix3(add3(P_ACUCAR, [0.16, 0.24, -0.2]), add3(P_ACUCAR, [0.0, 0.085, 0.0]), entraC);
        colher.position.set(...cc); colher.rotation.set(-0.4, 0, -0.3 - 1.3 * viraC);
      }
      if (viraC > 0.2 && viraC < 0.99) poCanela.set(t, T.colher + 0.1, T.colher + 0.4, () => local(colher, [0, 0, 0]), [P_ACUCAR[0], topo, P_ACUCAR[2]], 0.7);
      const ma = saiA < 0.99 ? { mundo: pega(xicA, xicA.userData.pega) } : { mundo: add3(P_ACUCAR, [-0.16, 0.24, -0.22]) };
      const mb = entraC > 0.01 ? { mundo: pega(colher, [0, 0.13, 0]) } : { mundo: add3(P_ACUCAR, [0.16, 0.24, -0.22]) };
      cm = { pos: [0.82, 0, 0.2], rot: 0, ma, mb, olhar: P_ACUCAR, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => { if (saiA < 0.99) prende(chef, xicA, 0, xicA.userData.pega); if (entraC > 0.01) prende(chef, colher, 1, [0, 0.13, 0]); });
    } else if (t < B.s8) {
      // ============ ÓLEO EM FOGO MÉDIO + TESTE DO CUBINHO (dourou em ~40 s)
      const gira = S(t, T.medio - 0.35, T.medio + 0.25);
      il.userData.setFogo(0.5 * gira, t);
      frig.mOleo.emissiveIntensity = 0.35 + 0.25 * gira * Math.abs(Math.sin(t * 2.5));
      const maoBotao = S(t, B.s7 + 0.1, T.medio - 0.4) * (1 - S(t, T.medio + 0.35, T.medio + 0.8));
      const solta = T.cubinho + 0.15;
      const cai = S(t, solta, solta + 0.28);
      const cubP0 = add3(b, [0.02, 0.09, 0.0]);
      const cubB = add3(b, [0.02, -0.002, 0.0]);
      const dour = S(t, solta + 0.6, T.segundos + 0.5);
      cub.visible = t > T.joga - 0.5;
      cub.userData.cor(dour);
      const entraC = S(t, T.joga - 0.4, T.cubinho);
      if (t < solta) cub.position.set(...mix3(add3(cubP0, [-0.15, 0.15, -0.2]), cubP0, entraC));
      else cub.position.set(cubB[0], cubP0[1] + (cubB[1] - cubP0[1]) * cai * cai + 0.004 * Math.sin(t * 8) * S(t, solta + 0.3, solta + 0.6), cubB[2]);
      cub.rotation.set(t * 0.4, t * 0.3, 0.2);
      if (t > solta + 0.25) frig.setBolhas(t, [[0.02 / 1.3, 0, 0.018, Math.min(1, (t - solta - 0.25) * 2)]]);
      if (t > solta + 0.26 && t < solta + 0.7) resp.set(t, solta + 0.27, add3(b, [0.02, 0, 0]), 0.6);
      const mb = maoBotao > 0.01 ? { mundo: mix3(add3(BOTAO, [0.12, 0.2, -0.18]), add3(BOTAO, [0, 0.03, 0]), maoBotao) } : null;
      const ma = t > T.joga - 0.5 && t < solta + 0.5 ? { mundo: add3(t < solta ? cub.position.toArray() : add3(cubP0, [-0.03, 0.08 * S(t, solta, solta + 0.4), -0.06 * S(t, solta, solta + 0.4)]), [-0.016, 0.012, -0.006]) } : null;
      cm = { pos: [0.15, 0, 0.2], rot: 0, ma, mb, olhar: PZ, semCorpo: true, maoEsc: 0.45 };
      // timer e ✓
      const kt = S(t, solta + 0.1, solta + 0.4) * (1 - S(t, B.s8 - 0.3, B.s8 - 0.05));
      timer.g.visible = kt > 0.01;
      if (timer.g.visible) {
        const seg = Math.round(40 * S(t, solta + 0.3, T.segundos + 0.4));
        timer.set(`0:${String(seg).padStart(2, '0')}`, seg >= 40);
        tela.pin(timer.g, 0.8, 0.37, 0.26, 0.27, 0.3, kt);
      }
      if (t > T.ponto - 0.2) marca(OK1, add3(cubB, [0.05, 0.08, 0.03]), S(t, T.ponto - 0.1, T.ponto + 0.2) * (1 - S(t, B.s8 - 0.25, B.s8)), 1.0);
    } else if (t < B.s9) {
      // ============ ANIMAÇÃO: por dentro do pão. Óleo frio: setas de óleo entrando e vapor fraco (encharca, X).
      // Óleo quente: o vapor sai forte e empurra o óleo pra fora (✓).
      fundoA.visible = true; cortes.forEach((o) => { o.visible = true; }); banho.forEach((o) => { o.visible = true; });
      frig.g.visible = false; tab.visible = false; paes.forEach((p) => { p.g.visible = false; }); prL.g.visible = prO.g.visible = prA.g.visible = false;
      const u = t - B.s8;
      cortes[0].userData.encharca(0.15 + 0.7 * S(t, T.frio + 0.2, T.encharca + 0.8));
      cortes[1].userData.encharca(0.12);
      const forte = S(t, T.vapor - 0.3, T.vapor + 0.4);
      const lista = [], listaO = [];
      for (let i = 0; i < 7; i++) {
        const x = -0.24 + i * 0.08;
        const f = (u * 1.1 + i * 0.37) % 1;
        // quente: vapor forte para fora (para baixo e para os lados, atravessando o óleo)
        const L = (0.09 + 0.05 * f) * (0.55 + 0.45 * forte);
        lista.push({ de: SL([x, Y_QUENTE - 0.02 - 0.03 * f, 0.06]), dir: [x * 0.6, -1, 0], comp: L, larg: 0.009 });
        // frio: vapor fraquinho, quase nada
        lista.push({ de: SL([x, Y_FRIO - 0.02, 0.06]), dir: [0, -1, 0], comp: 0.02 + 0.01 * f, larg: 0.005 });
      }
      for (let i = 0; i < 5; i++) {
        const x = -0.2 + i * 0.1;
        const f = (u * 0.9 + i * 0.29) % 1;
        // frio: óleo entrando no pão (de baixo para dentro)
        listaO.push({ de: SL([x, Y_FRIO - 0.2 + 0.05 * f, 0.07]), dir: [0, 1, 0], comp: 0.08, larg: 0.009 });
        // quente: óleo sendo empurrado pra fora (para baixo)
        listaO.push({ de: SL([x + 0.04, Y_QUENTE - 0.13, 0.07]), dir: [0, -1, 0], comp: 0.04 * forte + 0.02 * f * forte, larg: 0.008 });
      }
      setaV.set(lista); setaO.set(listaO);
      bolhasA.set(SL([0, Y_QUENTE - 0.13, 0.08]), 0.6 + 0.4 * forte, t, { alt: 0.12, abertura: 0.3, vel: 0.8, tam: 0.014 });
      plFrio.visible = plQuente.visible = true;
      plFrio.position.set(...SL([-0.15, Y_FRIO + 0.17, 0.05])); plFrio.scale.setScalar(0.8); plFrio.quaternion.identity();
      plQuente.position.set(...SL([-0.12, Y_QUENTE + 0.17, 0.05])); plQuente.scale.setScalar(0.8); plQuente.quaternion.identity();
      if (t > T.encharca - 0.2) marca(X1, SL([0.37, Y_FRIO + 0.02, 0.08]), S(t, T.encharca, T.encharca + 0.3), 1.0);
      if (t > T.empurra - 0.2) marca(OK1, SL([0.37, Y_QUENTE + 0.02, 0.08]), S(t, T.empurra, T.empurra + 0.3), 1.4);
    } else if (t < B.s10) {
      // ============ LEITE, ESCORRE, OVO, ESCORRE: a mão segura a fatia pela borda
      const pL = add3(P_LEITE, [0, prL.nivel + 0.002, 0]), pO = add3(P_OVO, [0, prO.nivel + 0.002, 0]);
      const t1 = T.leite3 - 0.3, t2 = T.escorre1 - 0.15, t3 = T.passa2 - 0.1, t4 = T.ovo - 0.15, t5 = T.escorre2 - 0.15, t6 = B.s10 - 0.25;
      const alto = 0.085;
      let pos;
      if (t < t1) pos = mix3(add3(pL, [-0.15, 0.2, -0.15]), add3(pL, [0, alto, 0]), S(t, B.s9, t1));
      else if (t < t2) pos = add3(pL, [0, alto * (1 - S(t, t1, t1 + 0.35)) + 0.004 * Math.sin(t * 9) * S(t, t1 + 0.3, t1 + 0.4), 0]);
      else if (t < t3) pos = add3(pL, [0, alto * S(t, t2, t2 + 0.35), 0]);
      else if (t < t4) { const k = S(t, t3, t4); pos = add3(mix3(pL, pO, k), [0, alto + 0.05 * Math.sin(Math.PI * k), 0]); }
      else if (t < t5) pos = add3(pO, [0, alto * (1 - S(t, t4, t4 + 0.3)), 0]);
      else if (t < t6) pos = add3(pO, [0, alto * S(t, t5, t5 + 0.35), 0]);
      else pos = mix3(add3(pO, [0, alto, 0]), add3(pO, [0.2, alto + 0.04, -0.05]), S(t, t6, B.s10));
      const mergulhaL = S(t, t1 + 0.1, t1 + 0.35), mergulhaO = S(t, t4 + 0.1, t4 + 0.35);
      fJ.g.visible = true; fJ.aplicar({ leite: mergulhaL, ovo: mergulhaO }); fJ.forma({ curva: 1.5 + 1.5 * mergulhaL });
      fJ.g.rotation.set(0, Math.PI / 2 + 0.25, 0);
      fJ.g.position.set(0, 0, 0); fJ.g.updateMatrixWorld(true);
      const bj = local(fJ.g, fJ.borda);
      fJ.g.position.set(pos[0] - bj[0], pos[1] - bj[1], pos[2] - bj[2]);
      fJ.g.updateMatrixWorld(true);
      const bw = local(fJ.g, fJ.borda);
      cm = { pos: [-0.3, 0, 0.2], rot: 0, mb: { mundo: bw }, olhar: [-0.3, TOPO, 0.86], semCorpo: true, maoEsc: 0.45 };
      depois.push(() => {
        const m = chef.mao(1);
        fJ.g.position.add(V.set(m.x - bw[0], m.y - bw[1], m.z - bw[2])); fJ.g.updateMatrixWorld(true);
        const ponta = (i) => local(fJ.g, [-fJ.rw * (0.2 + 0.6 * ((i * 0.37) % 1)), fJ.dy(-fJ.rw * 0.5) - 0.002, (i % 2 ? 1 : -1) * 0.012]);
        const pingaL = S(t, t2 + 0.3, t2 + 0.5) * (1 - S(t, t3 - 0.1, t3 + 0.2));
        const pingaO = S(t, t5 + 0.3, t5 + 0.5) * (1 - S(t, t6, B.s10));
        pingosB.set(t, ponta, P_LEITE[1] + prL.nivel, pingaL, { per: 0.55, g: 3, tam: 0.0055 });
        pingosY.set(t, ponta, P_OVO[1] + prO.nivel, pingaO, { per: 0.55, g: 3, tam: 0.0055 });
      });
    } else if (t < B.s11) {
      // ============ POUCAS POR VEZ (3 fatias sem encostar), 2 min de cada lado: o pegador vira uma a uma
      il.userData.setFogo(0.5, t);
      const entra3 = S(t, B.s10 + 0.05, T.vez - 0.05);
      const vir = [0, 1, 2].map((i) => S(t, T.minutos + 0.1 + i * 0.55, T.minutos + 0.6 + i * 0.55));
      fK.forEach((f, i) => {
        const [x, z, ry] = VAGAS[i];
        f.g.visible = true;
        const k = vir[i];
        const tempoFrito = clamp(0.55 + 0.45 * S(t, B.s10, T.minutos));
        f.aplicar({ ovo: 1, friA: tempoFrito, friB: 0.25 * S(t, T.minutos + 0.6 + i * 0.55, B.s11) });
        f.forma({ curva: 0 });
        let p = add3(b, [x, -0.012 + 0.07 * Math.sin(Math.PI * k), z]);
        if (i === 2) p = mix3(add3(b, [x + 0.12, 0.12, z - 0.2]), p, entra3);
        f.g.position.set(...p); f.g.rotation.set(Math.PI * k, ry, 0);
        if (k > 0.5) f.g.position.y += f.esp;
      });
      const focos = VAGAS.map(([x, z], i) => [x / 1.3, z / 1.3, 0.055, i === 2 ? S(t, T.vez - 0.2, T.vez + 0.2) : 1]);
      frig.setBolhas(t, focos);
      // a mão direita põe a 3ª fatia; a esquerda vira com o pegador
      const ativa = vir.findIndex((k) => k > 0 && k < 1);
      const fi = ativa >= 0 ? ativa : vir.filter((k) => k >= 1).length;
      const alvoP = fi < 3 ? local(fK[fi].g, [fK[fi].rw * 0.75, fK[fi].esp, 0]) : add3(b, [-0.15, 0.12, -0.15]);
      const entraPeg = S(t, T.vez, T.uns);
      const sai = S(t, T.minutos + 0.65 + 2 * 0.55, T.minutos + 0.95 + 2 * 0.55);
      pegador.visible = true;
      const pp = mix3(add3(b, [-0.2, 0.2, -0.2]), add3(alvoP, [0, 0.005 + 0.06 * (ativa >= 0 ? Math.sin(Math.PI * vir[ativa]) : 0), 0]), entraPeg * (1 - sai));
      pegador.position.set(...pp); pegador.rotation.set(-0.35, 0, 0.35); pegador.userData.abre(ativa >= 0 ? 0.05 : 0.3);
      const mbK = 1 - entra3;
      cm = { pos: [0.13, 0, 0.2], rot: 0, ma: { mundo: pega(pegador, pegador.userData.pega) }, mb: t < T.vez + 0.3 ? { mundo: local(fK[2].g, fK[2].borda) } : { mundo: add3(b, [0.22, 0.26, -0.22]) }, olhar: PZ, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => prende(chef, pegador, 0, pegador.userData.pega));
      // timer de 2 min
      const kt = S(t, T.uns - 0.1, T.uns + 0.2) * (1 - S(t, B.s11 - 0.3, B.s11 - 0.05));
      timer.g.visible = kt > 0.01;
      if (timer.g.visible) { const s = Math.round(120 * S(t, T.uns, T.cadaLado)); timer.set(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, s >= 120); tela.pin(timer.g, 0.17, 0.69, 0.24, 0.27, 0.3, kt); }
    } else if (t < B.s12) {
      // ============ PAPEL-TOALHA e, ainda morna, no açúcar com canela (gruda brilhando)
      pratoP.visible = true; pratoP.position.set(...P_PAPEL);
      prA.setMonte(1, COR.acucarCanela, 0.66);
      const yPap = P_PAPEL[1] + 0.014;
      const est = { ovo: 1, friA: 1, friB: 1 };
      // duas já no papel; a terceira chega no pegador
      fT[0].g.visible = fT[1].g.visible = true;
      fT[0].aplicar(est); fT[1].aplicar(est);
      fT[0].g.position.set(...add3(P_PAPEL, [-0.03, 0.014, -0.04])); fT[0].g.rotation.set(0, 0.3, 0);
      const chega = S(t, B.s11 + 0.05, T.papel + 0.45);
      const f2 = fT[2]; f2.g.visible = true; f2.aplicar(est);
      const destino2 = add3(P_PAPEL, [0.03, 0.014 + 0.012, 0.045]);
      const pp = mix3(add3(P_PAPEL, [-0.3, 0.15, -0.1]), destino2, chega);
      pp[1] += 0.06 * Math.sin(Math.PI * chega);
      f2.g.position.set(...pp); f2.g.rotation.set(0, -0.2, 0);
      // a mão direita leva fT[1] do papel ao açúcar: deita, vira e levanta coberta
      const pegaA = S(t, T.ainda - 0.4, T.ainda - 0.05);
      const leva = S(t, T.ainda, T.morna + 0.3);
      const deita = S(t, T.morna + 0.35, T.acucar3 + 0.05);
      const vira = S(t, T.acucar3 + 0.1, T.canela2 + 0.1);
      const levanta = S(t, T.canela2 + 0.2, B.s12 - 0.05);
      const pA0 = add3(P_PAPEL, [0.02, 0.014, -0.02]);
      const pAc = [P_ACUCAR[0], P_ACUCAR[1] + (prA.topoMonte ?? 0.02) - 0.006, P_ACUCAR[2]];
      let p1 = mix3(pA0, add3(pAc, [0, 0.07, 0]), leva);
      p1[1] += 0.05 * Math.sin(Math.PI * leva);
      p1 = mix3(p1, pAc, deita);
      p1[1] += 0.03 * Math.sin(Math.PI * vira) + 0.07 * levanta;
      fT[1].g.position.set(...p1); fT[1].g.rotation.set(Math.PI * vira, 0.25, 0.25 * levanta);
      if (vira > 0.5) fT[1].g.position.y += fT[1].esp;
      fT[1].aplicar({ ...est, acucar: S(t, T.acucar3, T.canela2 + 0.3) });
      fT.forEach((f) => f.brilhar(t));
      const segura = pegaA > 0.01 ? local(fT[1].g, [fT[1].rw * 0.85, vira > 0.5 ? -fT[1].esp * 0.2 : fT[1].esp * 1.1, 0]) : null;
      pegador.visible = chega < 1 || t < T.papel + 0.9;
      const saiPeg = S(t, T.papel + 0.5, T.papel + 0.9);
      const pe = add3(local(f2.g, [f2.rw * 0.7, f2.esp, 0]), [-0.02 * saiPeg, 0.004 + 0.15 * saiPeg, -0.15 * saiPeg]);
      pegador.position.set(...pe); pegador.rotation.set(-0.35, 0, 0.35); pegador.userData.abre(chega < 0.98 ? 0.05 : 0.3);
      cm = { pos: [0.7, 0, 0.2], rot: 0, ma: pegador.visible ? { mundo: pega(pegador, pegador.userData.pega) } : { mundo: add3(P_PAPEL, [-0.2, 0.25, -0.25]) },
        mb: segura ? { mundo: mix3(add3(P_ACUCAR, [0.15, 0.25, -0.22]), segura, pegaA) } : { mundo: add3(P_ACUCAR, [0.15, 0.25, -0.22]) }, olhar: P_PAPEL, semCorpo: true, maoEsc: 0.45 };
      depois.push(() => { if (pegador.visible) prende(chef, pegador, 0, pegador.userData.pega); });
    } else if (t < B.s13) {
      // ============ SEGURANÇA: cabo pra dentro; pegou fogo? tampa (na mão) e desliga; água nunca (jarra com X)
      const gira = S(t, T.cabo + 0.05, T.dentro + 0.35);
      frig.setCabo(Math.PI + (Math.PI / 2 - 0.4) * gira);
      frig.setOleo(0.3);
      const fogoK = S(t, T.pegou, T.pegou + 0.35);
      const desliza = S(t, T.tampa - 0.1, T.tampa + 0.5);
      const desl = S(t, T.desliga - 0.1, T.desliga + 0.35);
      il.userData.setFogo(0.5 * (1 - desl), t);
      const apaga = S(t, T.tampa + 0.35, T.tampa + 0.95);
      fogo.set(t, add3(b, [0, 0.0, 0]), 0.12, fogoK * (1 - apaga), { esc: 0.55, teto: lerp(9, 0.035, desliza) });
      if (fogoK > 0.1 && apaga < 0.9) vapor.set(add3(b, [0, 0.08, 0]), 0.5 * fogoK * (1 - apaga), t, { alt: 0.3, abertura: 0.05, vel: 0.5, tam: 0.03 });
      // tampa: entra na mão esquerda pelo lado, desliza por cima
      const entraT = S(t, T.pegou + 0.2, T.tampa - 0.15);
      const sobreP = add3(PZ, [0, frig.A + 0.006, 0]);
      const ladoP = add3(sobreP, [-0.17, 0.03, 0.15]);
      const tp = desliza > 0 ? mix3(ladoP, sobreP, desliza) : mix3(add3(ladoP, [-0.12, 0.25, -0.1]), ladoP, entraT);
      tampa.visible = entraT > 0.01; tampa.position.set(...tp); tampa.scale.set(1.3, 1, 1.3); tampa.rotation.set(0, 0, 0);
      jar.visible = true;
      const jp = JARRA;
      jar.position.set(...jp);
      // mão esquerda: o cabo (gira pra dentro), depois a tampa; mão direita: o botão (desliga) e o "não" pra jarra
      let ma;
      if (t < T.dentro + 0.8) ma = { mundo: mix3(add3(PZ, [-0.25, 0.22, -0.4]), frig.pegaCabo(), S(t, B.s12, T.cabo + 0.05) * (1 - S(t, T.dentro + 0.4, T.dentro + 0.8))) };
      else if (tampa.visible) ma = t < T.tampa + 0.9 ? { mundo: add3(tp, tampa.userData.pega) } : { mundo: mix3(add3(tp, tampa.userData.pega), add3(sobreP, [-0.25, 0.25, -0.2]), S(t, T.tampa + 0.9, T.tampa + 1.3)) };
      else ma = { mundo: add3(PZ, [-0.25, 0.22, -0.4]) };
      let mb;
      if (t < T.agua - 0.3) mb = { mundo: mix3(add3(BOTAO, [0.1, 0.2, -0.15]), add3(BOTAO, [0, 0.03, 0]), S(t, T.desliga - 0.4, T.desliga - 0.1) * (1 - S(t, T.desliga + 0.45, T.desliga + 0.8))) };
      else mb = { mundo: add3(mix3(add3(BOTAO, [0.1, 0.2, -0.15]), add3(jp, [0.0, 0.36, -0.06]), S(t, T.agua - 0.3, T.agua + 0.1)), [0.035 * Math.sin((t - T.agua) * 16) * S(t, T.agua, T.agua + 0.2), 0, 0]) };
      cm = { pos: [0.21, 0, 0.2], rot: 0, ma, mb, olhar: PZ, semCorpo: true, maoEsc: 0.45 };
      if (t > T.agua - 0.2) marca(X1, add3(JARRA, [0, 0.3, 0.02]), S(t, T.agua - 0.1, T.agua + 0.2), 1.6);
      if (t < T.dentro + 0.1) marca(X2, add3(PZ, [0.04, 0.1, -0.36]), S(t, B.s12 + 0.05, B.s12 + 0.3) * (1 - S(t, T.cabo + 0.25, T.cabo + 0.45)), 0.9);
      if (t < T.pegou) marca(OK1, add3(PZ, [-0.22, 0.12, -0.1]), S(t, T.dentro + 0.2, T.dentro + 0.45) * (1 - S(t, T.pegou - 0.3, T.pegou)), 1.0);
    } else {
      // ============ FECHO (de gorro): apresenta a travessa; RABANADA; FALTAM 18 e aponta pro botão de seguir
      posa(chef, CHG, 0);
      gor.visible = true;
      frig.setCabo(Math.PI * 1.5 - 0.4);
      pratoP.visible = true; pratoP.position.set(...P_PAPEL);
      prA.setMonte(1, COR.acucarCanela, 0.66);
      jar.visible = true; jar.position.set(...JARRA);
      tampa.visible = true; tampa.position.set(...add3(PZ, [0, frig.A + 0.006, 0])); tampa.scale.set(1.3, 1, 1.3);
      trav.visible = true;
      const solta = S(t, T.faltam + 0.1, T.dezoito + 0.4);
      const sobe = S(t, B.s13, B.s13 + 0.5);
      const tp = local(chef.corpo, [-0.05 * solta, 0.99 + 0.04 * sobe, 0.46]);
      trav.position.set(...tp); trav.rotation.set(0.45, 0, 0);
      fF.forEach((f) => f.brilhar(t));
      const aponta = S(t, T.segue - 0.2, T.segue + 0.35);
      const ma = { mundo: local(trav, [-0.17 + 0.17 * solta, -0.006, 0.0]) };
      const mb = aponta > 0.01 ? { local: mix3([0.2, 0.74, 0.42], [0.44, 1.2 + 0.015 * Math.sin(t * 3), 0.28], aponta) } : { mundo: local(trav, [0.17 * (1 - solta), -0.006, 0.0]) };
      cm = { pos: CHG, rot: 0, ma, mb, olhar: c.pos };
      if (t > T.parabens + 0.1) conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.parabens + 0.2, t);
      chef.expressao(t > T.dezoito && t < T.dezoito + 0.25 ? 'pisca' : 'feliz');
    }

    // piscada normal (olhos abertos com piscadas curtas)
    const c0 = chef.cab;
    if (!(t > T.rab2 - 0.3 && t < B.s3) && c0.olhoE.visible && c0.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { c0.olhoE.scale.y = 0.12; c0.olhoD.scale.y = 0.12; }
    // pessoa
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.tronco) chef.corpo.rotation.z = cm.tronco;
      if (cm.olhar) olha(chef, cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.cabZ) chef.cab.g.rotation.z = cm.cabZ;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.58 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();

    // ---------------------------------------------------------------- placas presas à tela
    // série: entra grande no alto e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.rab2 - 0.1, T.rab2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) {
      const x = lerp(0.5, 0.2, vai), y = lerp(0.17, 0.085, vai), lf = lerp(0.86, 0.32, vai);
      tela.pin(plSerie, x, y, lf, plSerie.userData.larg, 0.3, kS);
    }
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    // medidas (uma por vez, entre 11% e 30% da altura)
    tela.janela(plPaes, t, T.tres - 0.05, B.s4 - 0.15, 0.5, 0.2, 0.82, plPaes.userData.larg, 0.3);
    const kl = t >= T.leite2 - 0.15 && t < B.s6 ? 1 : 0;
    plLeite.visible = kl > 0;
    if (plLeite.visible) { plLeite.userData.set(linhasEm(t, [T.leite2 - 0.1, T.acucar1 - 0.1, T.ovos - 0.1])); const ks = S(t, T.leite2 - 0.15, T.leite2 + 0.2) * (1 - S(t, B.s6 - 0.3, B.s6)); plLeite.visible = ks > 0.01; tela.pin(plLeite, 0.5, 0.215, 0.56, plLeite.userData.larg, 0.3, ks); }
    plAcucar.visible = t >= T.meia2 - 0.15 && t < B.s7;
    if (plAcucar.visible) { plAcucar.userData.set(linhasEm(t, [T.meia2 - 0.1, T.meia3 - 0.1])); const ks = S(t, T.meia2 - 0.15, T.meia2 + 0.2) * (1 - S(t, B.s7 - 0.3, B.s7)); plAcucar.visible = ks > 0.01; tela.pin(plAcucar, 0.5, 0.2, 0.74, plAcucar.userData.larg, 0.3, ks); }
    tela.janela(plTeste, t, T.dourou - 0.1, B.s8 - 0.15, 0.5, 0.2, 0.7, plTeste.userData.larg, 0.3);
    tela.janela(plPoucas, t, B.s10 - 0.04, B.s10 + 2.0, 0.5, 0.2, 0.7, plPoucas.userData.larg, 0.3);
    tela.janela(pl2min, t, B.s10 + 2.05, B.s11 - 0.1, 0.5, 0.2, 0.82, pl2min.userData.larg, 0.3);
    tela.janela(plFogo, t, T.pegou - 0.05, B.s13 - 0.3, 0.5, 0.21, 0.8, plFogo.userData.larg, 0.3);
    tela.janela(plNome, t, T.agora - 0.05, T.faltam - 0.1, 0.5, 0.165, 0.62, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam - 0.05, B.fim, 0.17, 0.4, 0.28, plFaltam.userData.larg, 0.3);
  }
  const ovoFeitoK = (t) => S(t, T.batidos - 0.1, T.noutro + 0.6);

  const rotulos = [
    { texto: 'toc', de: T.paes + 0.1, ate: T.paes + 0.45, alvo: add3(WD, [0.12, 0.05, 0.1]) },
    { texto: 'toc', de: T.amanhecidos + 0.05, ate: T.amanhecidos + 0.4, alvo: add3(WD, [0.14, 0.06, 0.1]) },
    { texto: 'óleo entrando', de: T.frio + 0.3, ate: T.vapor - 0.15, alvo: SL([0, Y_FRIO - 0.21, 0.07]), deslocY: 0 },
    { texto: 'vapor empurra o óleo', de: T.vapor + 0.1, ate: B.s9 - 0.2, alvo: SL([0, Y_QUENTE - 0.21, 0.07]), deslocY: 0 },
    { texto: 'fresco', de: T.parece, ate: B.s5 - 0.2, alvo: add3(CMP_F, [0, 0.13, -0.06]) },
    { texto: 'amanhecido', de: T.parece, ate: B.s5 - 0.2, alvo: add3(CMP_V, [0, 0.13, -0.06]) },
  ];
  return { camera, atualizar, rotulos };
}
