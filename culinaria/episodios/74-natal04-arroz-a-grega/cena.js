// Culinária, Ep. 74 (Natal 4/20): arroz à grega. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close do bloco de arroz empapado que sai inteiro grudado na colher, passas secas quicando no prato como
// pedrinha e o bloco batendo no prato (toc); plano médio de gorro: ela vira a colher de cabeça pra baixo e o bloco
// não cai. Série: mãos abertas (🫸🫷) + piscadinha + selo 4/20 que vai pro canto. Receita: chaleira apitando; flash da
// água fria da torneira empapando (X); fogo baixo, azeite, cebola/cenoura/pimentão, sal, 2 min; azeite e arroz cru
// (fino, translúcido) mexido até brilhar; água fervendo + louro, fogo médio, não mexe (X na colher); água no nível
// do arroz com furinhos, fogo baixo, tampa entreaberta; fogo desligado, passas, tampa, 5 min, passas inchando no
// vapor; garfo solta, tira o louro, salsinha. "Odeia passa?" (separa no pratinho, dá de ombros, BRIGA NOS
// COMENTÁRIOS); fecho de gorro com a travessa, ARROZ À GREGA, FALTAM 16 e o dedo pro botão de seguir.
// Regras: sem moldura/inset; nos closes só o braço fino entra; objetos presos à mão; legenda a 80%; sem preço.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, entre, lerp, ruido, pop } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, colher as colherPau, garfo, folhaLouro } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Queda, Fio, placaLinhas, linhasEm, trilha } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tampaVidro } from './pecas55.js';
import { Panela74, BlocoPapa, Travessa74, prato, Xicara74, TigelaVeg, chaleira, Apito, FogoBoca, gorro, PiscaPisca, placaSerie, placaTexto, maoAberta72, maoAponta, estrela, Fios, GRAO, GEO_PASSA, GEO_PASSA_LISA, COR } from './pecas74.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['empapado', 'pedra', 'fervendo', 'brilhar', 'desligado', 'vapor', 'comentários'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const CUBO = new THREE.BoxGeometry(1, 1, 1);
/** sobe em [a, a+s], fica, desce em [b-s, b] */
const vai = (t, a, b, s = 0.35) => S(t, a, a + s) * (1 - S(t, b - s, b));
const dur = (t, a, b) => clamp(t - a, 0, Math.max(0, b - a));

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    empapado: q('empapado'), uva: q('uva-passa'), pedra: q('pedra?'), que: q('Que'), porra: q('porra'), essa: q('essa,'), filho: q('filho'), deus: q('Deus?'),
    trend: q('Trend'), das: q('das'), natal: q('Natal,'), eHoje: q('e hoje'), hoje: q('hoje'), arroz2: q('arroz', 2), grega2: q('grega', 2),
    quatro: q('Quatro'), fervendo1: q('fervendo'), agua2: q('Água', 2), fria: q('fria'), empapa: q('empapa.'),
    fogo1: q('Fogo'), baixo1: q('baixo,'), colher1: q('colher'), azeite1: q('azeite:'), cebola: q('cebola,'), cenoura: q('cenoura'),
    pimentao: q('pimentão'), cubinhos: q('cubinhos,'), com1: q('com'), cha: q('chá'), sal: q('sal.'), dois: q('Dois'), minutos1: q('minutos.'),
    mais1: q('Mais'), azeite2: q('azeite', 2), duas: q('duas'), arroz3: q('arroz', 3), mexe1: q('Mexe'), brilhar: q('brilhar.'),
    entra1: q('Entra'), folha: q('folha'), louro1: q('louro.'), fogo2: q('Fogo', 2), medio: q('médio'), nao1: q('não mexe'),
    agua4: q('Água', 4), baixou: q('baixou'), arroz4: q('arroz', 4), fogo3: q('Fogo', 3), baixo2: q('baixo', 2), tampa1: q('tampa'),
    entreaberta: q('entreaberta,'), secar: q('secar.'), parece: q('Parece'), passa1: q('passa'), fogo4: q('fogo', 4), desligado: q('desligado:'),
    xicara1: q('xícara,'), tampa2: q('tampa', 2), cinco: q('cinco'), incha: q('Incha'), vapor: q('vapor.'),
    solta: q('Solta'), garfo: q('garfo,'), tira: q('tira'), louro2: q('louro', 2), salsinha: q('salsinha'), cima: q('cima.'),
    odeia: q('Odeia'), passa2: q('passa?'), faz: q('Faz'), embrapa: q('Embrapa'), leva: q('leva.'), aBriga: q('A briga'), comentarios: q('comentários.'),
    parabens: q('Parabéns!'), agora: q('Agora'), fazer: q('fazer'), arroz5: q('arroz', 5), faltam: q('Faltam'), dezesseis: q('dezesseis.'), segue: q('Segue'), ceia: q('ceia.'),
  };
  const B = {
    s1: T.que - 0.1, s2: T.trend - 0.12, s3: T.quatro - 0.25, s4: T.agua2 - 0.08, s5: T.fogo1 - 0.12, s6: T.cebola - 0.3, s7: T.com1 - 0.1,
    s8: T.mais1 - 0.12, s9: T.mexe1 - 0.12, s10: T.entra1 - 0.12, s11: T.fogo2 - 0.12, s12: T.agua4 - 0.12, s13: T.tampa1 - 0.3,
    s14: T.parece - 0.12, s15: T.xicara1 - 0.38, s16: T.incha - 0.3, s17: T.solta - 0.2, s18: T.odeia - 0.12, s19: T.aBriga - 0.2,
    s20: T.parabens - 0.12, s21: T.faltam - 0.1,
  };
  const FIM = tempos.duracao + 0.6;

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const TOPO = 0.92;
  const PZ = add3(ILHA, [0.48, il.userData.boca[1], -0.12]);   // panela na boca da ilha
  const BOT = add3(ILHA, [0.66, TOPO + 0.045, -0.32]);           // botão do fogo
  const PW = (p) => add3(PZ, p);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CH = [-0.3, 0, 0.22];
  // pisca-pisca na parede do fundo (festão abaixo da prateleira) e em volta da janela
  const festao = [];
  for (let i = 0; i <= 12; i++) { const x = -1.75 + i * 0.21; festao.push([x, 2.03 - 0.07 * Math.sin(Math.PI * ((i % 2) ? 1 : 0) * 0.5) * (i % 2), -0.975]); }
  const pisca = new PiscaPisca(scene, festao, 34);
  const pisca2 = new PiscaPisca(scene, [[-2.43, 1.42, -0.93], [-2.43, 2.15, -0.93], [-2.0, 2.2, -0.93], [-1.57, 2.15, -0.93], [-1.57, 1.42, -0.93]], 24);
  // gorro por cima do chapéu (mesmo referencial do toque)
  const gor = gorro(); gor.position.set(0, 0.42, -0.04); gor.rotation.x = -0.12; chef.cab.g.add(gor);
  // mãos espalmadas do gesto da série
  const maosAb = [maoAberta72(1), maoAberta72(-1)];   // mãos do Ep. 72; lado trocado para o polegar ficar pra câmera com as palmas uma pra outra (gesto v2)
  maosAb.forEach((m) => { m.visible = false; scene.add(m); });
  const maoAp = maoAponta(); maoAp.visible = false; chef.corpo.add(maoAp);

  // ---------------------------------------------------------------- objetos
  const pot = new Panela74(); scene.add(pot.g);
  const pot2 = new Panela74(); scene.add(pot2.g);   // o do flash da torneira
  const fogo = new FogoBoca(scene, 18);
  const fogoCh = new FogoBoca(scene, 14);
  const ch = chaleira(); scene.add(ch);
  const apito = new Apito(scene);
  const KB = [0.3, fg.topoGrelha, -0.47];
  // gancho: prato, bloco, colher, passas secas
  const HP = [-0.62, TOPO, 0.72];
  const PS = add3(HP, [0, 0.011, 0]);
  const pratoH = prato(0.125); pratoH.position.set(...add3(HP, [0, 0.003, 0])); scene.add(pratoH);
  const poca = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ece8da', roughness: 0.08, transparent: true, opacity: 0.78 }), add3(PS, [0.012, 0.0015, 0.01]), undefined, [0.085, 1, 0.075]);
  poca.castShadow = false; scene.add(poca);
  const bloco = new BlocoPapa();
  const colH = colherPau(); colH.scale.setScalar(0.85);
  const holder = grupo([colH, bloco.g]); scene.add(holder);
  const HA = new THREE.Vector3(0, Math.sin(0.35), -Math.cos(0.35)).normalize();   // eixo do cabo no referencial do holder
  const GRIP = HA.clone().multiplyScalar(0.4 * 0.85).toArray();
  const nPH = 5;
  const passasH = new THREE.InstancedMesh(GEO_PASSA, mat(COR.passaSeca, { rugosidade: 0.85 }), nPH);
  passasH.castShadow = true; passasH.frustumCulled = false; scene.add(passasH);
  const tocs = [0, 1, 2, 3].map(() => { const e = estrela('#ffffff', 6); scene.add(e); return e; });
  // receita
  const tig = new TigelaVeg(); scene.add(tig.g);
  const BW = [-0.37, TOPO, 0.8];
  const colOleo = AC.colherSopa(); colOleo.scale.setScalar(1.4); scene.add(colOleo);
  const capOleo = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f2c43a', { rugosidade: 0.1 }), [0, 0.002, 0], undefined, [0.018, 0.008, 0.022]);
  colOleo.add(capOleo);
  const colSal = AC.colherSopa(); colSal.scale.setScalar(1.0); scene.add(colSal);
  const capSal = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 0.6, emissivo: '#ffffff', brilho: 0.15 }), [0, 0.002, 0], undefined, [0.017, 0.009, 0.021]);
  colSal.add(capSal);
  const colP = colherPau(); colP.scale.setScalar(0.6); scene.add(colP);
  const PEGA_P = [0, 0.4, 0];
  const xA = new Xicara74('arroz'); xA.g.scale.setScalar(1.15); scene.add(xA.g);
  const xP = new Xicara74('passa'); xP.g.scale.setScalar(1.15); scene.add(xP.g);
  const lou = folhaLouro(0.05); scene.add(lou);
  const tampa = tampaVidro(0.158); scene.add(tampa);
  const gf = garfo(); gf.scale.setScalar(0.9); scene.add(gf);
  const tra = new Travessa74(); scene.add(tra.g);
  const pratinho = prato(0.085, '#f4f4f4'); scene.add(pratinho);
  pratinho.add(malha(new THREE.TorusGeometry(0.083, 0.004, 5, 32), mat('#2f9e4f', { rugosidade: 0.4 }), [0, 0.021, 0], [Math.PI / 2, 0, 0]));
  const passasPr = new THREE.InstancedMesh(GEO_PASSA_LISA, mat(COR.passaDourada, { rugosidade: 0.16, emissivo: '#4a2a00', brilho: 0.35 }), 3);
  passasPr.frustumCulled = false; scene.add(passasPr);
  const colL = AC.colherSopa(); colL.scale.setScalar(1.35); scene.add(colL);
  const passaColher = malha(GEO_PASSA_LISA, mat(COR.passaDourada, { rugosidade: 0.16, emissivo: '#4a2a00', brilho: 0.35 }), [0, 0, 0], undefined, [0.011, 0.0085, 0.014]); scene.add(passaColher);
  // partículas
  const qArroz = new Queda(scene, GRAO, mat(COR.cru, { rugosidade: 0.4 }), 110, { jit: 0.035, esc: [0.85, 1, 0.85] });
  const qPassa = new Queda(scene, GEO_PASSA, mat(COR.passaDouradaSeca, { rugosidade: 0.8 }), 26, { jit: 0.05, esc: [1, 0.72, 1.3] });
  const qVeg = [COR.cebola, COR.cenouraViva, COR.pimentaoVivo].map((c) => new Queda(scene, CUBO, mat(c, { rugosidade: 0.4 }), 24, { jit: 0.035 }));
  const qSal = new Queda(scene, CUBO, mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 40, { jit: 0.03 });
  const qSalsa = new Queda(scene, CUBO, mat('#ffffff', { rugosidade: 0.6 }), 44, { jit: 0.05, cores: [COR.salsa, COR.salsa2], esc: [1, 0.3, 0.8] });
  const fioOleo = new Fio(scene, COR.oleo, { opacidade: 0.88 });
  const fioAgua = new Fio(scene, '#d4ecf8', { opacidade: 0.72 });
  const fioTorn = new Fio(scene, '#b9e0f6', { opacidade: 0.78 });
  const vapor = new Nuvem(scene, 26, '#ffffff', { opacidade: 0.38, ordem: 9 });
  const vaporCh = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const faisc = new Faiscas(scene, 26, '#fffbe0');
  const conf = new Confete(scene, 150);
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#e8160c', toneMapped: false, depthTest: false }); o.renderOrder = 12; } });
  const fios = new Fios(scene, 4);
  tampa.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.transparent) { o.material.opacity = 0.5; o.material.color.set('#cfeeff'); }
    else if (o.geometry.type === 'TorusGeometry') o.material = mat('#aab3bd', { metal: 0.5, rugosidade: 0.3 });
    else if (o.geometry.type === 'CylinderGeometry') { o.material = mat('#c9d0d8', { metal: 0.6, rugosidade: 0.25 }); o.scale.set(0.8, 0.55, 0.8); o.position.y -= 0.005; }
  });
  const toalha = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#ffffff' : '#d7261e'; x.fillRect(i * 32, j * 32, 32, 32); }
    x.fillStyle = 'rgba(215,38,30,0.35)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 32, 0, 32, 256); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.003, 0.34), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }));
    m.receiveShadow = true; return m;
  })();
  scene.add(toalha);
  // placas presas à tela
  const PL = (linhas, o = {}) => { const m = placaLinhas(linhas, { larg: 0.78, lh: 0.11, fonte: 0.58, ...o }); scene.add(m); return m; };
  const pl = {
    agua: PL(['4 XÍC. DE ÁGUA', 'FERVENDO']),
    azeite: PL(['FOGO BAIXO', '1 COL. (SOPA) DE AZEITE']),
    veg: PL(['1 CEBOLA', '1 CENOURA', '1 PIMENTÃO VERMELHO'], { lh: 0.095 }),
    sal: PL(['1½ COL. (CHÁ) DE SAL', '2 MIN']),
    arroz: PL(['+1 COL. DE AZEITE', '2 XÍC. DE ARROZ']),
    mexe: PL(['MEXE 1 MIN', 'ATÉ BRILHAR']),
    agua2: PL(['4 XÍC. DE ÁGUA FERVENDO', '1 FOLHA DE LOURO']),
    medio: PL(['FOGO MÉDIO', 'NÃO MEXE']),
    tampa: PL(['FOGO BAIXO', 'TAMPA ENTREABERTA']),
    passa: PL(['PASSA COM O', 'FOGO DESLIGADO']),
    passa2: PL(['1 XÍC. DE PASSAS', '5 MIN TAMPADO']),
  };
  const PLT = [
    [pl.agua, T.quatro + 0.05, B.s4 + 0.25, [T.quatro + 0.05, T.fervendo1]],
    [pl.azeite, T.fogo1 + 0.05, B.s6 - 0.08, [T.fogo1 + 0.05, T.colher1]],
    [pl.veg, B.s6 + 0.1, B.s7 - 0.08, [T.cebola - 0.05, T.cenoura - 0.05, T.pimentao - 0.05]],
    [pl.sal, T.com1, B.s8 - 0.08, [T.com1, T.dois]],
    [pl.arroz, T.mais1, B.s9 - 0.08, [T.mais1, T.duas]],
    [pl.mexe, T.mexe1, B.s10 - 0.08, [T.mexe1, T.brilhar - 0.3]],
    [pl.agua2, T.entra1, B.s11 - 0.08, [T.entra1, T.folha]],
    [pl.medio, T.fogo2, B.s12 - 0.1, [T.fogo2, T.nao1]],
    [pl.tampa, T.fogo3, B.s14 - 0.08, [T.fogo3, T.tampa1]],
    [pl.passa, T.passa1 - 0.1, B.s15 - 0.05, [T.passa1 - 0.1, T.fogo4]],
    [pl.passa2, T.xicara1 - 0.2, T.incha + 0.15, [T.xicara1 - 0.2, T.cinco]],
  ];
  const plSerie = placaSerie(4, false), plCanto = placaSerie(4, true);   // mesmo desenho do Ep. 72
  scene.add(plSerie, plCanto);
  const plBriga = pilula('BRIGA NOS COMENTÁRIOS', { fundo: '#ffd23f', larg: 0.9, alt: 0.15 }); scene.add(plBriga);
  const plNome = placaTexto(['ARROZ', 'À GREGA'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 }); scene.add(plNome);
  const plFaltam = pilula('FALTAM 16', { fundo: '#d7261e', cor: '#ffffff', larg: 0.62, alt: 0.17 }); scene.add(plFaltam);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const PC = PW([0, 0.06, 0]);
  const closePan = (t, o = {}) => P(t, add3(PC, [o.dx ?? 0, 0, o.dz ?? 0]), o.d ?? 0.95, o.az ?? 0, o.el ?? 58, { ty: 0.6, empurra: 0.95, voo: 0.75, ...o });
  const cam = roteiroCamera([
    P(0, add3(PS, [0.0, 0.07, 0.0]), 0.62, -16, 24, { ty: 0.52, empurra: 0.86, gira: 6 }),          // A: gancho, close do bloco
    P(B.s1, [-0.27, 1.62, 0.35], 2.6, -6, 4, { ty: 0.5, empurra: 0.95 }),                             // B: plano médio de gorro
    P(B.s2, [-0.3, 1.5, 0.22], 3.9, 0, 4, { ty: 0.56, empurra: 0.96, gira: 0 }),                      // C: série
    P(B.s3, add3(KB, [-0.1, 0.14, 0]), 1.0, 30, 16, { ty: 0.62, empurra: 0.9 }),                      // D: chaleira
    P(B.s4, [-2.0, 0.93, -0.66], 0.8, 10, 45, { ty: 0.6, empurra: 0.9 }),                             // E: flash da torneira
    closePan(B.s5, { dx: 0.05, voo: 0 }),                                                             // F1: fogo baixo + azeite
    P(B.s6, PW([-0.15, 0.05, 0]), 1.05, 0, 55, { ty: 0.6, voo: 0.75, empurra: 0.96 }),                // F2: cubinhos
    closePan(B.s7, { d: 0.88 }),                                                                      // F3: sal + 2 min
    closePan(B.s8, { d: 0.92 }),                                                                      // G1: azeite + arroz
    closePan(B.s9, { d: 0.62, el: 62 }),                                                              // G2: mexe até brilhar
    closePan(B.s10, { d: 1.12, el: 50, dx: 0.05, voo: 0.9 }),                                         // H1: água + louro
    closePan(B.s11, { d: 0.98, dx: 0.04 }),                                                           // H2: fogo médio, não mexe
    closePan(B.s12, { d: 0.78, el: 70 }),                                                             // I1: água baixou, furinhos
    closePan(B.s13, { d: 0.98, el: 56 }),                                                             // I2: tampa entreaberta
    closePan(B.s14, { d: 1.02, el: 55, dx: 0.06 }),                                                   // J1: tira a tampa, desliga
    closePan(B.s15, { d: 0.92 }),                                                                     // J2: passas, tampa, 5 min
    P(B.s16, PW([0.0, 0.058, 0.07]), 0.34, 0, 56, { ty: 0.5, voo: 0.9, empurra: 0.9 }),               // J3: passas inchando
    closePan(B.s17, { d: 0.88, voo: 0 }),                                                             // K: garfo, louro, salsinha (corte limpo: a mão da tampa não entra no zoom)
    P(B.s18, [-0.45, 1.62, 0.45], 2.3, 0, 8, { ty: 0.5, empurra: 0.97 }),                             // L1: odeia passa
    P(B.s19, [-0.4, 1.7, 0.4], 3.3, 0, 5, { ty: 0.5, voo: 0.7 }),                                     // L2: dá de ombros
    P(B.s20, [-0.32, 1.77, 0.3], 3.6, 0, 3, { ty: 0.5, empurra: 0.97 }),                              // M: parabéns
    P(B.s21, [-0.3, 1.77, 0.3], 3.8, -3, 3, { ty: 0.5, tx: 0.58, voo: 0.75 }),                        // N: faltam 16
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- utilidades
  const tela = new Tela(W, H);
  const W3 = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (pos, rot, incl = 0) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.andar(0, 0); chef.corpo.rotation.set(incl, 0, 0); chef.corpo.position.x = 0; chef.g.updateMatrixWorld(true); };
  const prende = (obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o) && !maosAb.includes(o) && o !== maoAp) o.visible = v; });
  const olha = (alvo, maxB = 0.06) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, chef.cab.g.rotation.z);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const FORA_D = PW([0.12, 0.38, -0.36]), FORA_E = PW([-0.2, 0.38, -0.36]);
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const Q = (x, y, z, ordem = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, ordem));

  // ---------------------------------------------------------------- linha do tempo da panela
  const QV = 0.22;
  const VEG = [[T.cebola - 0.1, T.cebola + 0.6], [T.cenoura - 0.05, T.cenoura + 0.55], [T.pimentao - 0.05, T.cubinhos + 0.25]];
  const ARZ = [T.duas - 0.05, T.arroz3 + 0.35];
  const AG = [T.entra1 + 0.3, T.folha - 0.15];
  const PSS = [T.xicara1 - 0.15, T.xicara1 + 0.55];
  const estado = (t) => ({
    oleo: S(t, T.azeite1 - 0.1, T.azeite1 + 0.6),
    veg: VEG.map(([a, b]) => entre(t, a + QV, b + QV)),
    murcha: S(t, T.dois - 0.1, B.s8 + 0.2),
    arroz: entre(t, ARZ[0] + 0.2, ARZ[1] + 0.2),
    brilho: S(t, T.mexe1 + 0.5, T.brilhar + 0.4),
    mexe: 2.6 * dur(t, T.dois, B.s8 - 0.1) + 2.9 * dur(t, T.mexe1 + 0.15, T.entra1 - 0.2),
    agua: S(t, AG[0] + 0.15, AG[1] + 0.2) * (1 - S(t, T.agua4 - 0.05, T.arroz4 + 0.45)),
    ferve: S(t, AG[0] + 0.15, AG[0] + 0.7) * (1 - 0.6 * S(t, T.agua4, T.arroz4 + 0.4)),
    furos: S(t, T.baixou - 0.1, T.arroz4 + 0.5) * (1 - 0.55 * S(t, T.secar - 0.2, T.secar + 0.5)) * (1 - S(t, T.garfo - 0.3, T.garfo + 0.3)),
    cozido: 0.8 * S(t, AG[1], T.secar + 0.4) + 0.2 * S(t, T.incha - 0.2, T.vapor + 0.4),
    passas: entre(t, PSS[0] + 0.2, PSS[1] + 0.2),
    incha: S(t, T.incha - 0.15, T.vapor + 0.45),
    solto: S(t, T.garfo - 0.4, T.tira),
    salsa: entre(t, T.salsinha + 0.2, T.cima + 0.4),
  });
  const nivelFogo = (t) => Math.max(0, 0.32 * S(t, T.baixo1 - 0.15, T.baixo1 + 0.25) + 0.3 * S(t, T.medio - 0.1, T.medio + 0.3) - 0.32 * S(t, T.baixo2 - 0.1, T.baixo2 + 0.3) - 0.3 * S(t, T.desligado - 0.1, T.desligado + 0.35));
  const KNOBS = [[B.s5 - 0.2, T.baixo1 + 0.4], [T.medio - 0.55, T.medio + 0.4], [T.baixo2 - 0.55, T.baixo2 + 0.4], [T.desligado - 0.55, T.desligado + 0.45]];
  /** mão no botão do fogo (null se não for hora) */
  const maoBotao = (t) => {
    for (const [a, b] of KNOBS) if (t > a && t < b) {
      const k = vai(t, a, b, 0.28);
      const gira = 0.006 * Math.sin((t - a) * 9) * k;
      return { mundo: mix3(FORA_D, add3(BOT, [0.012 + gira, 0.028, 0.012]), k) };
    }
    return null;
  };

  // ---------------------------------------------------------------- gancho: bloco na colher, passas quicando
  colH.position.set(0, 0, 0); colH.rotation.set(-Math.PI / 2 + 0.35, 0, 0);
  bloco.g.position.set(0, -0.006, 0);
  const altA = trilha([[-0.35, 0.0], [0.6, 0.11], [2.15, 0.11], [2.5, 0.0], [2.58, 0.0], [2.78, 0.045], [3.0, 0.0], [3.08, 0.0], [3.6, 0.11]]);
  const KNOCK = [2.5, 3.0];
  const YAW_A = Math.PI / 2 - 0.35;
  const poseA = (t) => {
    const h = altA(t);
    const wob = 0.16 * Math.sin(t * 21) * vai(t, 0.95, 1.85, 0.2);
    const pos = add3(PS, [0, 0.006 + h, 0]);
    return { pos, q: Q(wob * 0.4, YAW_A, wob, 'YXZ') };
  };
  const QAX = new THREE.Quaternion();
  const poseB = (t) => {
    const flip = Math.PI * S(t, T.porra - 0.1, T.porra + 0.35);
    const sacode = 0.022 * Math.sin((t - T.essa) * 26) * vai(t, T.essa, T.filho + 0.25, 0.12);
    const pos = [-0.27, 1.36 + sacode, 0.9];
    QAX.setFromAxisAngle(HA, flip);
    return { pos, q: Q(0, -Math.PI / 2, 0).multiply(QAX) };
  };
  const matPose = (p) => new THREE.Matrix4().compose(new THREE.Vector3(...p.pos), p.q, new THREE.Vector3(1, 1, 1));
  const REL = [0.26, 0.4, 0.6, 0.84, 1.22];
  const VEL = [[0.2, 0.12], [-0.21, 0.1], [0.08, 0.24], [-0.14, -0.15], [0.25, -0.06]];
  const raioPrato = (x, z) => Math.hypot(x - HP[0], z - HP[2]);
  const chao = (x, z) => { const r = raioPrato(x, z); return r < 0.08 ? PS[1] : r < 0.125 ? lerp(PS[1], HP[1] + 0.025, (r - 0.08) / 0.045) : TOPO + 0.003; };
  const BLK = new THREE.Matrix4().makeTranslation(0, -0.006, 0);
  /** posição e impactos de cada passa (simulação determinística a 240 Hz) */
  const simPassa = (i, t) => {
    const te = REL[i];
    if (t < te) { const M = matPose(poseA(t)).multiply(BLK); return { p: new THREE.Vector3(...bloco.vagasPassa[i]).applyMatrix4(M).toArray(), imp: [], voa: 0 }; }
    const p = new THREE.Vector3(...bloco.vagasPassa[i]).applyMatrix4(matPose(poseA(te)).multiply(BLK));
    const v = new THREE.Vector3(VEL[i][0], 0.25, VEL[i][1]);
    const imp = [];
    const dt = 1 / 240, g = 7;
    let tt = te, rol = 0;
    const tf = Math.min(t, B.s2 + 1);
    while (tt < tf) {
      const prev = tt; tt += dt;
      for (const kt of KNOCK) if (prev < kt && tt >= kt && raioPrato(p.x, p.z) < 0.12 && Math.abs(v.y) < 0.05) v.y = 0.55 + 0.1 * ruido(i, 3);
      v.y -= g * dt;
      p.addScaledVector(v, dt);
      rol += v.length() * dt;
      const ch0 = chao(p.x, p.z) + 0.006;
      if (p.y < ch0) {
        p.y = ch0;
        if (v.y < -0.25) imp.push([tt, p.toArray()]);
        if (v.y < -0.08) { v.y = -v.y * 0.58; v.x *= 0.82; v.z *= 0.82; } else { v.y = 0; v.x *= 0.95; v.z *= 0.95; }
      }
    }
    return { p: p.toArray(), imp, voa: rol };
  };
  const posePassasH = (t) => {
    const imps = [];
    for (let i = 0; i < nPH; i++) {
      const s = simPassa(i, t);
      const M = new THREE.Matrix4().compose(new THREE.Vector3(...s.p), Q(s.voa * 60 + i, i * 1.3, s.voa * 40), new THREE.Vector3(0.0085, 0.006, 0.011));
      passasH.setMatrixAt(i, M);
      imps.push(...s.imp);
    }
    passasH.instanceMatrix.needsUpdate = true;
    return imps;
  };

  // ---------------------------------------------------------------- objetos que a mão leva (poses)
  // tigela dos cubinhos: pega na borda -x (rot y = PI), despeja para +x sobre a panela
  const QY_PI = Q(0, Math.PI, 0);
  const POUR_T = PW([-0.15, 0.135, 0.0]);
  const poseTig = (t) => {
    const k = S(t, B.s6 + 0.12, B.s6 + 0.5) * (1 - S(t, T.cubinhos + 0.55, T.cubinhos + 1.05));
    const tilt = k * (0.65 + 0.6 * entre(t, T.cebola - 0.15, T.cubinhos + 0.2));
    const pos = mix3(BW, POUR_T, k);
    return { pos, q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -tilt).multiply(QY_PI), k };
  };
  const bicoTig = (t) => { const p = poseTig(t); return new THREE.Vector3(...tig.g.userData.bico).applyQuaternion(p.q).add(new THREE.Vector3(...p.pos)).toArray(); };
  // xícara (arroz / passas): pega na alça +x, despeja pelo lado -x
  const poseXic = (t, a, b, alvo, tilt0, tilt1, p0, p1) => {
    const k = vai(t, a, b, 0.45);
    const tilt = k * lerp(tilt0, tilt1, entre(t, p0, p1)) * S(t, a + 0.3, a + 0.6);
    return { pos: mix3(FORA_D, alvo, k), q: Q(0, 0, tilt), k };
  };
  const bicoXic = (x, pose) => new THREE.Vector3(...x.g.userData.bico).multiplyScalar(1.15).applyQuaternion(pose.q).add(new THREE.Vector3(...pose.pos)).toArray();
  const XA_ALVO = PW([0.085, 0.215, -0.01]), XP_ALVO = PW([0.07, 0.2, 0.0]);
  const poseXA = (t) => poseXic(t, ARZ[0] - 0.55, B.s9 + 0.25, XA_ALVO, 0.6, 1.75, ARZ[0], ARZ[1]);
  const poseXP = (t) => poseXic(t, PSS[0] - 0.5, PSS[1] + 0.55, XP_ALVO, 0.7, 1.9, PSS[0], PSS[1]);

  const todos = [toalha, pot.g, pot2.g, ch, pratoH, poca, holder, passasH, tig.g, colOleo, colSal, colP, xA.g, xP.g, lou, tampa, gf, tra.g, pratinho, passasPr, colL, passaColher, X1, ...tocs];

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const qd of [qArroz, qPassa, qSal, qSalsa, ...qVeg]) qd.esconder();
    fios.esconder();
    for (const f of [fioOleo, fioAgua, fioTorn]) f.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    vapor.set([0, 0, 0], 0, t); vaporCh.set([0, 0, 0], 0, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    apito.set(t, 0);
    fogoCh.set(t, [0, 0, 0], 0.07, 0);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    // pisca-pisca sempre aceso (no fecho, festa)
    const festa = S(t, T.faltam - 0.1, T.faltam + 0.4);
    pisca.set(t, 1, festa); pisca2.set(t, 1, festa);
    // panela (a partir da receita fica sempre na boca da ilha)
    const e = estado(t);
    const nf = nivelFogo(t);
    il.userData.setFogo(nf, t, false);
    fogo.set(t, PW([0, -0.014, 0]), pot.R * 0.9, t >= B.s5 ? nf : 0);
    if (t >= B.s5) { pot.g.visible = true; pot.g.position.set(...PZ); pot.aplicar(e, t); }
    // chaleira no fogão do fundo (fora da cena de despejar)
    ch.visible = true; ch.position.set(...KB); ch.rotation.set(0, 0, 0); ch.userData.tampa.position.y = 0;
    // a folha de louro boia na panela entre cair e sair
    const louNaPanela = t > T.louro1 + 0.3 && t < T.louro2 + 0.05;
    if (louNaPanela) { lou.visible = true; lou.position.set(...PW([0.045, pot.topo() + 0.0025 + 0.002 * Math.sin(t * 7) * e.ferve, -0.035])); lou.rotation.set(-Math.PI / 2, 0, 0.6); }
    chef.expressao('feliz');
    gor.visible = t < B.s2 || t >= B.s20;
    maosAb.forEach((m) => { m.visible = false; });
    maoAp.visible = false;
    chef.cab.g.rotation.z = 0;
    chef.cab.sorriso.scale.setScalar(1);
    let cm = null;
    let piscadela = false;
    const depois = [];

    if (t < B.s2) {
      // ============ GANCHO: prato com o resto da papa, passas secas quicando
      sombra(t < B.s1 ? HP : [-0.35, 0.95, 0.5]);
      pratoH.visible = true; poca.visible = true; toalha.visible = true; toalha.position.set(...add3(HP, [0, -0.0005, 0]));
      holder.visible = true; passasH.visible = true;
      const imps = posePassasH(t);
      if (t < B.s1) {
        // close: a colher levanta o bloco inteiro (grudado); passas caem e quicam como pedra; o bloco bate no prato
        const p = poseA(t);
        holder.position.set(...p.pos); holder.quaternion.copy(p.q);
        cm = { pos: CH, rot: 0, ma: { mundo: W3(holder, GRIP) }, olhar: PS, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(holder, 0, GRIP));
        // fios de goma entre o bloco e o prato quando ele sai (e quando volta e sai de novo)
        const h = altA(t);
        const gruda = (t < 1.0 || (t > 3.02 && t < 3.6)) && h < 0.095;
        const FP = [[-0.03, 0.004, 0.02], [0.028, 0.004, 0.018], [0.0, 0.004, -0.03], [0.04, 0.006, -0.01]];
        depois.push(() => FP.forEach((fp, i) => {
          const A = W3(bloco.g, fp);
          if (gruda) fios.set(i, A, add3(PS, [fp[0] * 1.3, 0.001, fp[2] * 1.3]), 0.0042 * (1 - h / 0.1) * (1 - 0.25 * i / 3));
          else if (h > 0.05 && t < 2.3) fios.set(i, A, add3(A, [0, -0.012 - 0.006 * (i % 2), 0]), 0.0035);
          else fios.set(i, A, A, 0);
        }));
        // "toc": estrelinha branca em cada pancada (passa no prato e bloco no prato)
        const ev = [...imps, ...KNOCK.map((kt) => [kt, add3(PS, [-0.06, 0.004, 0.05])])].filter(([ti]) => t >= ti && t < ti + 0.2).slice(0, tocs.length);
        ev.forEach(([ti, pp], j) => { const s = tocs[j]; s.visible = true; s.position.set(...add3(pp, [0, 0.012, 0])); s.quaternion.copy(tela.q); const u = (t - ti) / 0.2; s.scale.setScalar(Math.max(0.001, 0.016 * Math.sin(Math.PI * u) * (1 + 0.5 * u))); s.material.opacity = 1 - u * 0.6; });
      } else {
        // plano médio: vira a colher de cabeça pra baixo; o bloco não cai; ela encara a câmera
        posa(CH, 0);
        const p = poseB(t);
        holder.position.set(...p.pos); holder.quaternion.copy(p.q);
        cm = { pos: CH, rot: 0, mb: { mundo: W3(holder, GRIP) }, ma: { local: mix3([-0.3, 0.5, 0.08], [-0.27, 0.62, 0.2], S(t, T.filho - 0.3, T.filho + 0.1)) }, olhar: t < T.filho - 0.1 ? p.pos : c.pos };
        depois.push(() => prende(holder, 1, GRIP));
        chef.expressao(t < T.porra + 0.1 ? 'susto' : 'meh');
      }
    } else if (t < B.s3) {
      // ============ SÉRIE: mãos abertas (palmas pra fora) e piscadinha; o bloco ficou no prato com a colher em pé
      sombra([-0.35, 0.95, 0.5]);
      pratoH.visible = true; poca.visible = true; holder.visible = true; passasH.visible = true; toalha.visible = true; toalha.position.set(...add3(HP, [0, -0.0005, 0]));
      posePassasH(t);
      holder.position.set(...add3(PS, [0, 0.006, 0])); holder.quaternion.identity();
      colH.position.set(0.004, 0.026, 0); colH.rotation.set(0.12, 0.3, 0.1);
      posa(CH, 0);
      // frase da série sem gesto (sem-gesto.md, 08/12): fala natural, a mão direita acompanha de leve na altura do
      // peito e a esquerda quase parada na cintura; tronco balança de leve; piscadinha de ~0,3 s em "arroz" com a cabeça
      // inclinada (só o olho); piscadas naturais fora dela
      const kF = S(t, B.s2 + 0.05, T.trend + 0.35) * (1 - S(t, B.s3 - 0.4, B.s3 - 0.02));
      const u = t - T.trend;
      const fala = [0.24 + 0.02 * Math.sin(u * Math.PI * 2 * 1.1), 0.74 + 0.03 * Math.sin(u * Math.PI * 2 * 1.7 + 0.5), 0.3 + 0.015 * Math.sin(u * Math.PI * 2 * 0.9 + 1.2)];
      const cint = [-0.26, 0.58 + 0.012 * Math.sin(u * Math.PI * 2 * 1.3 + 1), 0.18];
      const piscaK = t > T.arroz2 - 0.02 && t < T.arroz2 + 0.28;
      const inclina = S(t, T.arroz2 - 0.1, T.arroz2 + 0.08) * (1 - S(t, T.arroz2 + 0.3, T.arroz2 + 0.55));
      cm = { pos: CH, rot: 0, ma: { local: mix3([-0.27, 0.5, 0.12], cint, kF) }, mb: { local: mix3([0.27, 0.5, 0.12], fala, kF) }, olhar: c.pos, balanco: 0.015 * Math.sin(u * Math.PI * 2 * 0.9) * kF };
      chef.cab.g.rotation.z = 0.02 * Math.sin(u * Math.PI * 2 * 0.9 + 0.8) * kF - 0.17 * inclina;
      piscadela = piscaK;
      chef.expressao(piscaK ? 'pisca' : 'feliz');
    } else if (t < B.s4) {
      // ============ CHALEIRA APITANDO no fogão do fundo (fogo alto em línguas)
      sombra(KB);
      const trem = 0.002 * Math.sin(t * 47);
      ch.position.set(KB[0] + trem, KB[1], KB[2]); ch.userData.tampa.position.y = 0.004 * Math.abs(Math.sin(t * 38));
      fogoCh.set(t, add3(KB, [0, -0.026, 0]), 0.072, 0.9);
      const bico = W3(ch, ch.userData.bico);
      vaporCh.set(add3(bico, [-0.01, 0.005, 0]), 1, t, { alt: 0.22, abertura: 0.015, vel: 1.6, tam: 0.032, deriva: [-0.14, 0.02] });
      apito.set(t, S(t, B.s3 + 0.1, B.s3 + 0.4), add3(bico, [0.0, 0.03, 0.01]), tela.q);
    } else if (t < B.s5) {
      // ============ FLASH: água fria da torneira no arroz cru -> papa (X)
      sombra([-2.0, 0.85, -0.66]);
      const SK = [-2.0, 0.81, -0.66];
      pot2.g.visible = true; pot2.g.position.set(...SK);
      const ag = S(t, B.s4 + 0.1, T.empapa);
      pot2.aplicar({ arroz: 1, agua: 0.4 * ag, turva: S(t, B.s4 + 0.3, T.empapa), papa: S(t, T.fria - 0.3, T.empapa), ferve: 0 }, t);
      fioTorn.set(t, B.s4 + 0.02, B.s5 + 0.4, coz.bicoTorneira, add3(SK, [0, pot2.topo(), -0.015]), 0.007);
      xisEm(add3(SK, [0.0, 0.2, 0.04]), S(t, T.fria - 0.12, T.fria + 0.15), 1.15);
    } else if (t < B.s18) {
      // ============ RECEITA na panela (closes: só o braço fino entra)
      sombra(PZ);
      cm = { pos: CH, rot: 0, olhar: PZ, semCorpo: true, maoEsc: 0.6 };
      const topoW = () => PW([0, pot.topo(), 0])[1];
      const botao = maoBotao(t);
      if (botao) cm.mb = botao;
      // tigela dos cubinhos (fica na bancada à esquerda até a vez dela)
      if (t < B.s8) {
        tig.g.visible = true;
        const p = poseTig(t);
        tig.g.position.set(...p.pos); tig.g.quaternion.copy(p.q);
        tig.set(VEG.map(([a, b]) => 1 - entre(t, a, b)));
        if (t > B.s6 - 0.3 && t < T.cubinhos + 1.4) {
          const pega = W3(tig.g, tig.g.userData.pega);
          const chega = S(t, B.s6 - 0.3, B.s6 + 0.12) * (1 - S(t, T.cubinhos + 1.05, T.cubinhos + 1.4));
          cm.ma = { mundo: mix3(FORA_E, pega, chega) };
          if (p.k > 0.001) depois.push(() => prende(tig.g, 0, tig.g.userData.pega));
        }
        VEG.forEach(([a, b], k) => qVeg[k].set(t, a, b, (te) => bicoTig(te), PW([-0.01, pot.fundo + 0.008, 0]), 0.0105));
      }
      // colher de azeite (F1 com a direita; G1 com a esquerda)
      const azeite = (tA, mao, lado) => {
        const a = tA - 0.75, b = tA + 1.05;
        if (t < a || t > b) return;
        const k = vai(t, a, b, 0.42);
        const vira = S(t, tA - 0.12, tA + 0.2) * (1 - S(t, b - 0.42, b - 0.2));
        colOleo.visible = true; capOleo.visible = vira < 0.5;
        colOleo.position.set(...mix3(lado > 0 ? FORA_D : FORA_E, PW([0.01 * lado, pot.topo() + 0.12, 0.01]), k));
        colOleo.rotation.set(-0.4, 0, lado * (-0.3 - 1.25 * vira));
        cm[mao] = { mundo: W3(colOleo, [0, 0.13, 0]) };
        depois.push(() => { prende(colOleo, mao === 'ma' ? 0 : 1, [0, 0.13, 0]); fioOleo.set(t, tA + 0.05, tA + 0.6, W3(colOleo, [0, 0, 0]), PW([0.01, pot.fundo + 0.004, 0]), 0.0032); });
      };
      azeite(T.azeite1, 'mb', 1);
      azeite(T.azeite2, 'ma', -1);
      // colher de pau mexendo (2 min; até brilhar)
      const mexer = (a, b, mao, raio, vel) => {
        if (t < a || t > b) return;
        const k = vai(t, a, b, 0.4);
        const ang = (t - a) * vel;
        const fundoP = PW([Math.cos(ang) * raio, pot.topo() + 0.004, Math.sin(ang) * raio * 0.8]);
        colP.visible = true;
        colP.position.set(...mix3(mao === 'ma' ? FORA_E : FORA_D, fundoP, k));
        colP.rotation.set(-0.45, 0.2 * Math.sin(ang), 0.15 * Math.cos(ang));
        cm[mao] = { mundo: W3(colP, PEGA_P) };
        depois.push(() => prende(colP, mao === 'ma' ? 0 : 1, PEGA_P));
      };
      mexer(T.dois - 0.3, B.s8 + 0.15, 'mb', 0.055, 2.6);
      mexer(T.mexe1 - 0.2, T.entra1 - 0.05, 'mb', 0.06, 2.9);
      // sal (colher de chá, mão esquerda)
      if (t > T.com1 - 0.25 && t < T.dois + 0.05) {
        const a = T.com1 - 0.25, b = T.dois + 0.05;
        const k = vai(t, a, b, 0.4);
        const vira = S(t, T.cha, T.sal - 0.1);
        colSal.visible = true; capSal.visible = vira < 0.55;
        colSal.position.set(...mix3(FORA_E, PW([-0.02, pot.topo() + 0.11, 0.0]), k));
        colSal.rotation.set(-0.4, 0, 0.3 + 1.3 * vira);
        cm.ma = { mundo: W3(colSal, [0, 0.13, 0]) };
        depois.push(() => { prende(colSal, 0, [0, 0.13, 0]); qSal.set(t, T.sal - 0.3, T.sal + 0.45, W3(colSal, [0, 0, 0]), PW([0, pot.topo() + 0.002, 0]), 0.0024); });
      }
      // xícara de arroz cru (direita)
      if (t > ARZ[0] - 0.55 && t < B.s9 + 0.25) {
        const p = poseXA(t);
        xA.g.visible = true; xA.g.position.set(...p.pos); xA.g.quaternion.copy(p.q);
        xA.set(1 - entre(t, ARZ[0], ARZ[1]));
        cm.mb = { mundo: W3(xA.g, xA.g.userData.pega) };
        depois.push(() => prende(xA.g, 1, xA.g.userData.pega));
        qArroz.set(t, ARZ[0], ARZ[1], (te) => bicoXic(xA, poseXA(te)), PW([0, pot.fundo + 0.012, 0]), 1);
      }
      // brilho dos grãos
      if (t > T.brilhar - 0.35 && t < B.s10 + 0.3) {
        const k = vai(t, T.brilhar - 0.35, B.s10 + 0.3, 0.3);
        faisc.set((i) => PW(pot.pontoGrao(i * 79 + 13)).map((v, j) => v + (j === 1 ? 0.004 : 0)), k, t, tela.q, 0.011);
      }
      // chaleira despejando a água fervendo (direita)
      const CA = [AG[0] - 0.6, AG[1] + 0.55];
      if (t > CA[0] && t < CA[1]) {
        const k = vai(t, CA[0], CA[1], 0.5);
        const tilt = 0.85 * S(t, AG[0] - 0.15, AG[0] + 0.15) * (1 - S(t, AG[1] - 0.05, AG[1] + 0.25));
        ch.position.set(...mix3(add3(FORA_D, [0.1, 0.05, 0]), PW([0.13, 0.17, -0.02]), k)); ch.rotation.set(0, 0, -tilt);
        cm.mb = { mundo: W3(ch, ch.userData.pega) };
        depois.push(() => { prende(ch, 1, ch.userData.pega); fioAgua.set(t, AG[0], AG[1], W3(ch, ch.userData.bico), PW([-0.01, pot.topo(), 0]), 0.0055); });
      }
      // folha de louro (esquerda): segura pelo cabinho, solta na palavra
      const LA = [T.folha - 0.55, T.louro1 + 0.3];
      if (t > LA[0] && t < LA[1] + 0.4) {
        const solta = T.louro1 - 0.02;
        const alto = PW([-0.02, 0.2, -0.03]);
        if (t < solta) {
          const k = S(t, LA[0], LA[0] + 0.45);
          lou.visible = true; lou.position.set(...mix3(FORA_E, alto, k)); lou.rotation.set(0.25, 0.3, -Math.PI / 2 + 0.25);
          cm.ma = { mundo: W3(lou, [-0.05, 0, 0]) };
          depois.push(() => prende(lou, 0, [-0.05, 0, 0]));
        } else if (t < T.louro1 + 0.3) {
          const u = entre(t, solta, T.louro1 + 0.3);
          lou.visible = true;
          lou.position.set(...mix3(alto, PW([0.045, pot.topo() + 0.0025, -0.035]), u * u));
          lou.rotation.set(lerp(0.25, -Math.PI / 2, u), lerp(0.3, 0, u), lerp(-Math.PI / 2 + 0.25, 0.6, u));
          cm.ma = { mundo: mix3(add3(alto, [-0.05, 0.03, 0]), FORA_E, S(t, solta + 0.05, solta + 0.5)) };
        } else cm.ma = { mundo: mix3(add3(alto, [-0.05, 0.03, 0]), FORA_E, S(t, solta + 0.05, solta + 0.5)) };
      }
      // "não mexe mais": a colher de pau chega, leva um X e vai embora (esquerda)
      if (t > T.nao1 - 0.55 && t < B.s12 + 0.1) {
        const a = T.nao1 - 0.55, b = B.s12 + 0.1;
        const k = S(t, a, a + 0.45) * (1 - S(t, T.nao1 + 0.35, b));
        colP.visible = true;
        colP.position.set(...mix3(FORA_E, PW([-0.03, pot.topo() + 0.05, -0.01]), k));
        colP.rotation.set(-0.45, 0, 0.25);
        cm.ma = { mundo: W3(colP, PEGA_P) };
        depois.push(() => { prende(colP, 0, PEGA_P); xisEm(W3(colP, [0, 0.1, 0.02]), S(t, T.nao1 - 0.08, T.nao1 + 0.15) * (1 - S(t, b - 0.35, b)), 1.3); });
      }
      // tampa: entreaberta (I2), sai (J1), volta fechada (J2), sai de novo (K)
      const TP = pot.H + 0.004;
      const tampaPos = (fecha) => PW([0, TP + 0.002, fecha ? 0 : -0.045]);
      const tampaRot = (fecha) => (fecha ? [0, 0, 0] : [-0.07, 0, 0]);
      const tampaFora = add3(FORA_D, [0.05, 0.05, 0]);
      const mexeTampa = (a, b, de, para, rotDe, rotPara, mao) => {
        if (t <= a || t >= b) return false;
        const u = S(t, a + 0.3, b - 0.3);
        const sobe = 0.06 * Math.sin(Math.PI * u);
        tampa.visible = true; tampa.position.set(...add3(mix3(de, para, u), [0, sobe, 0])); tampa.rotation.set(...mix3(rotDe, rotPara, u));
        const chega = S(t, a, a + 0.3) * (1 - S(t, b - 0.3, b));
        const pega = W3(tampa, tampa.userData.pega);
        cm[mao] = { mundo: mix3(mao === 'ma' ? FORA_E : FORA_D, pega, chega) };
        return true;
      };
      const T_I2 = [T.tampa1 - 0.4, T.entreaberta + 0.6], T_J1 = [B.s14 + 0.05, T.passa1 - 0.25], T_J2 = [T.tampa2 - 0.35, T.cinco + 0.2], T_K = [B.s17 + 0.02, T.garfo - 0.1];
      let tampaEm = null;
      if (t > T_I2[1] && t < T_J1[0]) tampaEm = false;
      if (t > T_J2[1] && t < T_K[0]) tampaEm = true;
      if (tampaEm !== null) { tampa.visible = true; tampa.position.set(...tampaPos(tampaEm)); tampa.rotation.set(...tampaRot(tampaEm)); }
      mexeTampa(T_I2[0], T_I2[1], tampaFora, tampaPos(false), [0, 0, 0.2], tampaRot(false), 'mb');
      mexeTampa(T_J1[0], T_J1[1], tampaPos(false), tampaFora, tampaRot(false), [0, 0, 0.2], 'mb');
      mexeTampa(T_J2[0], T_J2[1], add3(FORA_E, [0, 0.05, 0]), tampaPos(true), [0, 0, -0.2], tampaRot(true), 'ma');
      mexeTampa(T_K[0], T_K[1], tampaPos(true), add3(FORA_E, [0, 0.05, 0]), tampaRot(true), [0, 0, -0.2], 'ma');
      // xícara de passas (esquerda)
      if (t > PSS[0] - 0.5 && t < PSS[1] + 0.55) {
        const p = poseXP(t);
        xP.g.visible = true; xP.g.position.set(...p.pos); xP.g.quaternion.copy(p.q);
        xP.set(1 - entre(t, PSS[0], PSS[1]));
        cm.mb = { mundo: W3(xP.g, xP.g.userData.pega) };
        depois.push(() => prende(xP.g, 1, xP.g.userData.pega));
        qPassa.set(t, PSS[0], PSS[1], (te) => bicoXic(xP, poseXP(te)), PW([0, pot.fundo + 0.04, 0]), 0.0058);
      }
      // garfo solta os grãos (direita)
      if (t > T.garfo - 0.7 && t < T.tira + 0.4) {
        const a = T.garfo - 0.7, b = T.tira + 0.4;
        const k = vai(t, a, b, 0.4);
        const ciclo = Math.max(0, Math.sin((t - T.garfo + 0.3) * 9));
        const x = 0.05 * Math.sin((t - a) * 2.2);
        gf.visible = true;
        gf.position.set(...mix3(FORA_D, PW([x, pot.topo() - 0.004 + 0.03 * ciclo, 0.0]), k));
        gf.rotation.set(-0.55 + 0.35 * ciclo, 0, -0.15);
        cm.mb = { mundo: W3(gf, [0, 0.32, 0]) };
        depois.push(() => prende(gf, 1, [0, 0.32, 0]));
      }
      // tira o louro (esquerda)
      if (t > T.tira - 0.2 && t < T.salsinha + 0.4) {
        const pega = PW([0.045 - 0.04, pot.topo() + 0.004, -0.035]);
        const chega = S(t, T.tira - 0.2, T.louro2 - 0.05);
        const leva = S(t, T.louro2 + 0.05, T.salsinha + 0.4);
        const m = mix3(mix3(FORA_E, pega, chega), FORA_E, leva);
        cm.ma = { mundo: m };
        if (t > T.louro2 + 0.05) { lou.visible = true; lou.position.set(...add3(m, [0.04, -0.012, 0])); lou.rotation.set(-Math.PI / 2 + 0.9 * leva, 0, 0.6); }
      }
      // salsinha (direita, pitada)
      if (t > T.salsinha - 0.35 && t < B.s18 - 0.05) {
        const k = vai(t, T.salsinha - 0.35, B.s18 - 0.05, 0.35);
        const esf = 0.006 * Math.sin(t * 30);
        const m = mix3(FORA_D, PW([0.01 + esf, 0.2, 0.0]), k);
        cm.mb = { mundo: m };
        qSalsa.set(t, T.salsinha + 0.0, T.cima + 0.1, add3(m, [0, -0.03, 0]), PW([0, pot.topo() + 0.003, 0]), 0.006);
      }
      // vapor
      const vp = Math.max(0.9 * e.ferve, 0.55 * S(t, AG[1], AG[1] + 1) * (1 - S(t, T.passa1, T.desligado + 1)), 0.35 * (t > T.solta - 0.2 ? 1 : 0));
      if (tampaEm === false) vapor.set(PW([0, pot.H + 0.01, pot.R - 0.03]), 0.7, t, { alt: 0.22, abertura: 0.05, vel: 0.6, tam: 0.026 });
      else if (tampaEm !== true && vp > 0.02) vapor.set(PW([0, pot.topo() + 0.01, 0]), vp, t, { alt: 0.28, abertura: 0.08, vel: 0.5, tam: 0.026 });
      else if (tampaEm === true && t > T.incha - 0.4) vapor.set(PW([0, pot.topo() + 0.01, 0]), 0.5, t, { alt: 0.07, abertura: 0.08, vel: 0.9, tam: 0.022 });
    } else {
      // ============ FECHO: odeia passa / parabéns / faltam 16 (plano médio)
      sombra([-0.4, 0.95, 0.5]);
      posa(CH, 0);
      pot.g.visible = true;
      const TPW = [-0.5, TOPO, 0.72];
      tra.g.visible = true; tra.g.position.set(...TPW); tra.g.quaternion.identity();
      const LW = (p) => chef.corpo.localToWorld(new THREE.Vector3(...p)).toArray();
      /** gira o objeto e o põe com o ponto local `pt` em `alvo` (mundo) */
      const poeObj = (obj, rot, pt, alvo) => { obj.rotation.set(...rot); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true); const o = W3(obj, pt); obj.position.set(alvo[0] - o[0], alvo[1] - o[1], alvo[2] - o[2]); obj.updateMatrixWorld(true); };
      // as 3 passas que ela separa (início de cada ida)
      const TR = [T.odeia + 0.1, T.faz + 0.15, T.embrapa - 0.05];
      const sh = S(t, T.aBriga - 0.2, T.aBriga + 0.3), des = S(t, T.comentarios + 0.3, B.s20 - 0.05), ombro = sh * (1 - des);
      // pratinho: na mão esquerda na altura do peito (L); pousado na bancada no fecho
      pratinho.visible = true;
      if (t < B.s20) { pratinho.position.set(...mix3([-0.72, 1.3 + 0.005 * Math.sin(t * 2.3), 0.62], [-0.78, 1.4, 0.56], ombro)); pratinho.rotation.set(0.25 * (1 - ombro), 0, 0.12 * ombro); }
      else { pratinho.position.set(-0.82, TOPO, 0.74); pratinho.rotation.set(0, 0, 0); }
      const PEGA_PR = [-0.083, 0.016, 0];
      const fora = TR.map((t0, i) => (t >= t0 + 0.35 ? i : -1)).filter((i) => i >= 0);
      tra.setPassas(fora);
      passasPr.visible = true;
      if (t < B.s20) {
        // "Odeia passa?": colher na mão direita, três idas da travessa ao pratinho; depois dá de ombros
        const ROT = [-0.55, 0, -0.5];
        const repouso = [-0.3, 1.1, 0.68];
        const ativo = TR.findIndex((t0) => t > t0 - 0.05 && t < t0 + 1.08);
        if (ativo >= 0) {
          const t0 = TR[ativo];
          const pegaW = tra.g.localToWorld(new THREE.Vector3(...tra.pPas[ativo].p)).toArray();
          const sobre = W3(pratinho, [0.015 * (ativo - 1), 0.07, 0.008 * ativo]);
          const vaiP = S(t, t0 - 0.05, t0 + 0.32), volta = S(t, t0 + 0.35, t0 + 0.8), torna = S(t, t0 + 0.95, t0 + 1.08);
          const p = mix3(mix3(mix3(repouso, add3(pegaW, [0, 0.002, 0]), vaiP), sobre, volta), repouso, torna);
          p[1] += 0.05 * Math.sin(Math.PI * volta);
          const inclina = S(t, t0 + 0.8, t0 + 0.92) * (1 - S(t, t0 + 0.95, t0 + 1.08));
          poeObj(colL, [ROT[0] - 0.8 * inclina, 0, ROT[2]], [0, 0, 0], add3(p, [0, 0.006, 0]));
        } else {
          poeObj(colL, ROT, [0, 0, 0], add3(repouso, [0, 0.006, 0]));
          const gripRest = W3(colL, [0, 0.13, 0]);
          poeObj(colL, ROT, [0, 0.13, 0], mix3(gripRest, LW([0.46, 0.98, 0.22]), ombro));
        }
        colL.visible = true;
        cm = { pos: CH, rot: 0, olhar: t < T.faz - 0.1 ? TPW : c.pos, mb: { mundo: W3(colL, [0, 0.13, 0]) }, ma: { mundo: W3(pratinho, PEGA_PR) } };
        depois.push(() => { prende(colL, 1, [0, 0.13, 0]); prende(pratinho, 0, PEGA_PR); });
        chef.cab.g.rotation.z = 0.18 * ombro;
        chef.expressao(t < T.faz ? 'meh' : 'feliz');
      }
      // passas: na colher (presas à ponta) ou no pratinho (depois de a mão e o pratinho estarem resolvidos)
      depois.push(() => {
        for (let i = 0; i < 3; i++) {
          const t0 = TR[i];
          const cai = [0.018 * (i - 1), 0.016, 0.012 * (i % 2)];
          let p = null;
          if (t >= t0 + 0.35 && t < t0 + 0.8) { passaColher.visible = true; passaColher.position.set(...W3(colL, [0, 0.008, 0])); passaColher.rotation.set(0.2, i, 0.1); }
          else if (t >= t0 + 0.8 && t < t0 + 0.98) { const u = entre(t, t0 + 0.8, t0 + 0.98); p = mix3(W3(colL, [0, 0.008, 0]), W3(pratinho, cai), u * u); }
          else if (t >= t0 + 0.98) p = W3(pratinho, cai);
          passasPr.setMatrixAt(i, p ? new THREE.Matrix4().compose(new THREE.Vector3(...p), Q(0.2, i * 2, 0.1), new THREE.Vector3(0.011, 0.0085, 0.014)) : new THREE.Matrix4().makeScale(0, 0, 0));
        }
        passasPr.instanceMatrix.needsUpdate = true;
      });
      if (t >= B.s20) {
        // fecho de gorro: levanta a travessa (ARROZ À GREGA), confete; depois pousa e aponta pro botão de seguir
        passaColher.visible = false;
        const sobe = S(t, B.s20 + 0.1, T.agora - 0.05) * (1 - S(t, T.faltam - 0.05, T.faltam + 0.5));
        const alto = [-0.33, 1.24, 0.6];
        tra.g.position.set(...mix3(TPW, alto, sobe));
        tra.g.quaternion.copy(Q(0.32 * sobe, 0, 0));
        const bordaE = W3(tra.g, [-0.165, 0.02, 0]), bordaD = W3(tra.g, [0.165, 0.02, 0]);
        const solta = S(t, T.faltam + 0.45, T.faltam + 0.85);
        const LW = (p) => chef.corpo.localToWorld(new THREE.Vector3(...p)).toArray();
        const balanca = 0.025 * Math.sin((t - T.faltam) * 7) * S(t, T.dezesseis, T.dezesseis + 0.3);
        cm = {
          pos: CH, rot: 0, olhar: t < T.agora - 0.1 ? alto : c.pos,
          ma: { mundo: mix3(bordaE, LW([-0.3, 0.5, 0.08]), solta) },
          mb: { mundo: mix3(bordaD, LW([0.33 + balanca, 1.2 + balanca, 0.34]), solta) },
          aponta: S(t, T.faltam + 0.6, T.faltam + 0.85),
        };
        if (t > T.agora) conf.set([-0.33, 1.95, 0.6], T.agora + 0.1, t);
        chef.expressao('feliz');
      }
    }

    // pessoas
    const pis = chef.cab;
    if (!piscadela && !(t > T.arroz2 - 0.6 && t < T.arroz2 + 0.6) && pis.olhoE.visible && pis.olhoD.visible && (t + 0.7) % 3.4 < 0.12) { pis.olhoE.scale.y = 0.12; pis.olhoD.scale.y = 0.12; }
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      chef.corpo.rotation.z = cm.balanco ?? 0;
      const zc = chef.cab.g.rotation.z;
      if (cm.olhar) olha(cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.cab.g.rotation.z = zc;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      // gesto da série: mãos espalmadas no lugar das bolinhas
      const abre = cm.abre ?? 0;
      const balanca = 0.12 * Math.sin((t - T.trend) * 13) * S(t, T.trend + 0.3, T.trend + 0.6) * (1 - S(t, T.natal - 0.3, T.natal));
      maosAb.forEach((m, i) => {
        m.visible = abre > 0.05;
        if (!m.visible) return;
        const br = chef.bracos[i];
        m.position.copy(chef.mao(i)); m.quaternion.copy(tela.q);
        if (cm.palmasJuntas) m.rotateY(i === 0 ? 1.25 : -1.25);   // palmas viradas uma pra outra (🫸🫷)
        else m.rotateZ((i === 0 ? 1 : -1) * (0.18 + balanca));
        m.scale.setScalar(1.25 * (0.6 + 0.4 * abre));
        m.userData.abrir(abre);
        br.mao.visible = abre < 0.3;
      });
      if (!abre) chef.bracos.forEach((br) => { br.mao.visible = true; });
      // apontando pro botão de seguir (canto direito)
      if ((cm.aponta ?? 0) > 0.01) {
        const br = chef.bracos[1];
        maoAp.visible = true; br.mao.visible = cm.aponta < 0.5;
        maoAp.position.copy(br.mao.position);
        maoAp.rotation.set(0, -0.2, 0.75);
        maoAp.scale.setScalar(Math.max(0.001, 1.3 * cm.aponta));
      }
    }
    for (const f of depois) f();

    // placas presas à tela
    for (const [m, de, ate, linhas] of PLT) {
      const k = tela.janela(m, t, de, ate, 0.5, linhas.length > 2 ? 0.215 : 0.205, linhas.length > 2 ? 0.74 : 0.8, m.userData.larg, 0.4);
      if (k > 0) m.userData.set(linhasEm(t, linhas));
    }
    // selo da série: entra grande com a frase e vai pro canto de cima
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vaiS = S(t, T.hoje - 0.15, T.hoje + 0.55);
    plSerie.visible = kS > 0.002 && vaiS < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vaiS), lerp(0.17, 0.085, vaiS), lerp(0.86, 0.32, vaiS), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vaiS >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    tela.janela(plBriga, t, T.aBriga - 0.05, B.s20 - 0.05, 0.5, 0.175, 0.86, plBriga.userData.larg, 0.35);
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.215, 0.7, plNome.userData.larg, 0.35);
    tela.janela(plFaltam, t, T.faltam + 0.3, FIM + 1, 0.27, 0.205, 0.44, plFaltam.userData.larg, 0.35);
  }

  return { camera, atualizar, rotulos: [] };
}
