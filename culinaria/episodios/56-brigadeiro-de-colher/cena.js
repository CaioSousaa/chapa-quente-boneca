// Culinária, Ep. 56: brigadeiro de colher (linha A, receita). Vídeo 100% 3D.
// Regras de 17/11 e 18/11: sem moldura/inset; a Cozinheira só onde conta (abertura de frente chupando a colher,
// careta da pedra, virada mexendo, cabo e criança, tira ainda mole, fecho e apostila), closes de ação limpos;
// legenda a 80% (o motor mascara "merda" como "m*rda"); fecho com a capa do Vol. 04 (pop no lado oposto ao da
// boneca, sem preço). O áudio começa aos 0,5 s do vídeo: aqui os tempos das palavras ganham +0,5 s UMA vez
// (palavras.json e audio.mp3 ficam como estão; o atraso da voz é aplicado na mixagem final). O vídeo vai até
// 61,5 s: depois da última palavra ela segue apontando para a capa, em silêncio.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Fio, Queda } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import { ilha, tabua, tigela } from './pecas55.js';
import { Panela56, espatula, lata, Tigelinha, PratoBrig, Pingos, BolhaDoce, Crianca, capaApostila, COR } from './pecas56.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['pedra', 'caminho', 'mole', 'link', 'bio'],
};

export const ATRASO_VOZ = 0.5;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0);

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([-0.4, 0.95, 0.6]);
  // a voz entra 0,5 s depois do quadro 0 (uma vez só)
  for (const p of tempos.palavras) { p.inicio += ATRASO_VOZ; p.fim += ATRASO_VOZ; }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    calma: q('Calma'), isso: q('Isso'), vem: q('Vem'), mas: q('Mas tu'), alto: q('fogo alto'), desgrudar: q('desgrudar'),
    queimou: q('Queimou'), pedra: q('pedra'), colher: q('a colher fica'), pe: q('pé'),
    duas: q('Duas'), cacau: q('cacau'), agua: q('água'), vira: q('vira pasta'),
    junta: q('Junta'), lata: q('lata'), manteiga: q('e uma colher'),
    certo: q('O certo'), panela: q('panela de fundo'), baixo: q('fogo baixo'), mexendo: q('mexendo'),
    cabo: q('Cabo'), crianca: q('criança'), teste: q('Teste'), passa: q('passa'), fundo: q('no fundo'),
    caminho: q('O caminho'), fecha: q('fecha'), ponto: q('Tá no ponto'), ficou: q('Ficou'), desgrudou: q('desgrudou'), passou: q('Passou'),
    parece: q('Parece'), tira: q('tira'), mole: q('mole'), esfriando: q('Esfriando'), firma: q('firma'),
    mais: q('Mais'), creme: q('creme'), fora: q('fora do fogo'), cuidado: q('Cuidado'), doce: q('doce quente'), queima: q('queima'),
    parabens: q('Parabéns'), agora: q('Agora'), essa: q('Essa'), apostila: q('apostila'), link: q('Link'),
  };
  const B = {
    s2: T.isso - 0.12, s3: T.vem - 0.12, s4: T.mas - 0.12, s5: T.queimou - 0.12, s5b: T.pedra - 0.5, s5c: T.pe - 0.23, s6: T.duas - 0.12,
    s7: T.junta - 0.12, s8: T.certo - 0.12, s8b: T.panela - 0.2, s9: T.cabo - 0.12, s10: T.teste - 0.12, s11: T.caminho - 0.12,
    s12: T.ficou - 0.12, s13: T.parece - 0.12, s14: T.esfriando - 0.12, s15: T.mais - 0.12, s16: T.cuidado - 0.12,
    s17: T.parabens - 0.12, s18: T.essa - 0.12,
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
  const tab = tabua(0.3, 0.28); tab.position.set(...W0); scene.add(tab);
  const WD = add3(W0, [0, 0.016, 0]);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); chef.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(chef.g);
  const CH = [-0.4, 0, 0.2];
  const crianca = new Crianca(); crianca.g.scale.setScalar(0.78); scene.add(crianca.g);

  const pan = new Panela56(); scene.add(pan.g);
  const esp = espatula(); scene.add(esp);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const blobColher = malha(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: COR.brig, roughness: 0.12 }));
  blobColher.castShadow = false; colher.add(blobColher); blobColher.position.set(0, -0.002, 0); blobColher.scale.set(0.024, 0.013, 0.03);
  const lt = lata(); scene.add(lt);
  const tgz = new Tigelinha(); scene.add(tgz.g);
  const prato = new PratoBrig(); scene.add(prato.g);
  const tigBrig = tigela('#ffffff'); scene.add(tigBrig);
  const doceTig = malha(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: COR.brig, roughness: 0.15 }), [0, 0.04, 0], undefined, [0.08, 0.025, 0.08]);
  tigBrig.add(doceTig);
  const manteiga = malha(new THREE.BoxGeometry(0.03, 0.018, 0.022), mat(COR.manteiga, { rugosidade: 0.4 })); scene.add(manteiga);
  const caixinha = grupo([malha(new THREE.BoxGeometry(0.05, 0.08, 0.035), mat('#ffffff', { rugosidade: 0.5 }), [0, 0.04, 0]), malha(new THREE.BoxGeometry(0.052, 0.025, 0.037), mat('#3f8cff'), [0, 0.04, 0])]);
  scene.add(caixinha);
  const X1 = xis(0.1); scene.add(X1);
  const OK1 = check(0.07); scene.add(OK1);
  const pingos = new Pingos(scene, 6);
  const bolha = new BolhaDoce(scene, 14);
  const vapor = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.75, ordem: 9 });
  const fumaca = new Nuvem(scene, 16, '#5a5f66', { opacidade: 0.75, ordem: 9 });
  const fio = new Fio(scene, COR.leite, { opacidade: 0.95 });
  const fioAgua = new Fio(scene, '#9fd8f5', { opacidade: 0.8 });
  const fioCreme = new Fio(scene, COR.creme, { opacidade: 0.95 });
  const po = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat(COR.cacau, { rugosidade: 1 }), 50, { jit: 0.025 });
  const conf = new Confete(scene, 140);
  const plQuente = pilula('DOCE QUENTE QUEIMA', { fundo: '#e0261b', cor: '#ffffff', larg: 0.86 });
  scene.add(plQuente);
  // capa do Vol. 04 (assíncrona: o motor espera o montar)
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol04.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const PC = add3(PZ, [0, 0.02, 0]);
  const MEIO = (t, x = -0.4, d = 3.9, o = {}) => P(t, [x, 1.32, 0.5], d, 0, 5, { ty: 0.5, ...o });
  const closeTab = (t) => P(t, add3(WD, [0, 0, 0.01]), 0.75, 0, 58, { ty: 0.45, empurra: 0.98 });
  const closePan = (t, o = {}) => P(t, PC, o.d ?? 0.85, 0, o.el ?? 42, { ty: 0.45, empurra: o.empurra ?? 0.96 });
  const cam = roteiroCamera([
    P(0, [-0.4, 1.74, 0.3], 2.25, 0, 2, { ty: 0.47, empurra: 0.93 }),
    P(B.s2, [-0.38, 1.72, 0.35], 2.0, 6, 3, { ty: 0.47, empurra: 0.95 }),
    MEIO(B.s3, -0.3),
    closePan(B.s4, { d: 0.95, empurra: 0.92 }),
    P(B.s5, PC, 0.7, 0, 70, { ty: 0.45, empurra: 0.95 }),
    P(B.s5b, [-0.4, 1.0, 0.66], 0.78, 0, 30, { ty: 0.47, empurra: 0.95 }),
    MEIO(B.s5c, -0.4, 3.6),
    closeTab(B.s6),
    closePan(B.s7),
    closePan(B.s8, { d: 0.95 }),
    MEIO(B.s8b, -0.22),
    MEIO(B.s9, -0.32),
    closePan(B.s10, { d: 0.75, el: 48 }),
    closePan(B.s11, { d: 0.7, el: 50, empurra: 0.94 }),
    closePan(B.s12, { d: 0.8, el: 40 }),
    P(B.s13, [-0.2, 1.38, 0.45], 3.0, 0, 8, { ty: 0.5 }),
    closeTab(B.s14),
    closeTab(B.s15),
    closePan(B.s16, { d: 0.95, el: 38 }),
    MEIO(B.s17, -0.35, 3.3),
    P(B.s18, [-0.15, 1.3, 0.5], 3.2, 0, 5, { ty: 0.5, tx: 0.36, empurra: 0.94 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pose = (pos, rot) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.g.updateMatrixWorld(true); chef.andar(0, 0); chef.corpo.rotation.set(0, 0, 0); };
  const todos = [tab, pan.g, esp, colher, lt, tgz.g, prato.g, tigBrig, manteiga, caixinha, X1, OK1, crianca.g];
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k)); };
  const PL = (p) => add3(PZ, p);
  /** objeto com a "ponta" em A e o cabo apontando para a mão já resolvida */
  const segura = (obj, A, maoI) => { const m = chef.mao(maoI); const d = m.clone().sub(new THREE.Vector3(...A)).normalize(); obj.position.set(...A); obj.quaternion.setFromUnitVectors(UPV, d); };
  const LC = 0.13 * 1.3;    // colher: da concha à pegada
  const LE = 0.26;          // espátula: da lâmina à pegada
  const dirN = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    il.userData.setFogo(0, t);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    pingos.set(t, [0, 0, 0], 0);
    bolha.set(t, 1e9, [0, 0, 0], 0);
    vapor.set([0, 0, 0], 0, t); fumaca.set([0, 0, 0], 0, t);
    fio.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01); fioAgua.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01); fioCreme.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    po.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    conf.set([0, 0, 0], 1e9, t);
    pan.g.position.set(...PZ); pan.g.visible = true; pan.setCabo(t < B.s9 ? Math.PI : Math.PI + 1.0);
    pan.aplicar({ nivel: 0.55, brilho: 0.8 });
    chef.g.visible = false; chef.expressao('feliz');
    let pos = CH, rot = 0, ma = null, mb = null, olhar = null, depois = null, comChef = false;

    if (t < B.s3) {
      // ============ 1-2. ABERTURA: de frente, chupando a colher (0,5 s mudo); tira a colher cheia, "calma"
      comChef = true;
      pose(pos, rot);
      const M = local(chef.corpo, [0.012, 1.195, 0.19]);
      const sai = S(t, ATRASO_VOZ + 0.02, ATRASO_VOZ + 1.15);
      const B0 = mix3(M, add3(M, [0.06, -0.03, 0.2]), sai);
      const D = dirN(0.15, -0.55, 0.8).lerp(dirN(0.05, -0.7, -0.62), sai).normalize();
      const mao = add3(B0, D.clone().multiplyScalar(LC).toArray());
      mb = { mundo: mao };
      const calma = S(t, T.calma + 0.5, T.calma + 1.4);
      ma = { local: mix3([-0.28, 0.6, 0.12], [-0.33, 1.22, 0.34], calma) };
      colher.visible = true;
      depois = () => { segura(colher, B0, 1); };
      if (sai > 0.6) pingos.set(t, add3(B0, [0, -0.008, 0.012]), S(t, ATRASO_VOZ + 0.8, ATRASO_VOZ + 1.2), 0.3, 0.005);
      chef.expressao(t < ATRASO_VOZ + 0.4 ? 'susto' : t < ATRASO_VOZ + 1.2 ? 'meh' : 'feliz');
      olhar = [-0.4, 1.6, 4];
    } else if (t < B.s4) {
      // ============ 3. "Vem aprender": chama com a mão e olha para o fogão
      comChef = true;
      const chama = Math.sin((t - B.s3) * 9) * 0.5 + 0.5;
      mb = { local: [0.3, 1.1 + 0.03 * chama, 0.26 + 0.12 * chama] };
      chef.expressao('feliz');
      olhar = t < B.s3 + 0.7 ? [-0.4, 1.6, 4] : PZ;
    } else if (t < B.s5) {
      // ============ 4. o erro: fogo alto (o botão vai ao máximo) e a massa sai do fundo em bloco
      const alto = S(t, T.alto - 0.5, T.alto + 0.3);
      il.userData.setFogo(0.35 + 0.65 * alto, t);
      const bloco = S(t, T.desgrudar - 0.1, T.desgrudar + 1.1);
      pan.aplicar({ nivel: 0.42, cor: COR.brigClaro, brilho: 0.4, bloco });
      esp.visible = true;
      const lam = PL([0.0, pan.topo(0.42) + 0.07 * bloco - 0.004, -0.02]);
      esp.position.set(...lam); esp.quaternion.setFromUnitVectors(UPV, dirN(0.0, 0.85, -0.5));
      fumaca.set(PL([0, pan.topo(0.42), 0]), 0.6 * alto, t, { alt: 0.3, abertura: 0.04, vel: 0.5, tam: 0.03 });
    } else if (t < B.s5b) {
      // ============ 5a. queimou o fundo (preto, fumaça)
      pan.aplicar({ nivel: 0, queimado: 1 });
      fumaca.set(PL([0, pan.fundo + 0.01, 0]), 0.8, t, { alt: 0.35, abertura: 0.05, vel: 0.45, tam: 0.035 });
    } else if (t < B.s6) {
      // ============ 5b. frio virou pedra: a colher fica em pé; ela bate na colher e faz careta
      comChef = true;
      pan.g.visible = false;
      prato.g.visible = true; const pp = [-0.4, TOPO, 0.66]; prato.g.position.set(...pp); prato.aplicar(1, true);
      colher.visible = true;
      const bate = S(t, T.colher - 0.1, T.colher + 0.2) * (1 - S(t, T.colher + 0.35, T.colher + 0.6));
      const bal = 0.04 * Math.sin((t - T.colher) * 30) * Math.exp(-3 * Math.max(0, t - T.colher - 0.2)) * (t > T.colher + 0.2 ? 1 : 0);
      const base = add3(pp, [0, prato.topo(1) - 0.01, 0]);
      colher.position.set(...base); colher.rotation.set(bal, 0, 0.05 + bal * 0.5);
      const topoC = add3(base, [0.012, LC, 0]);
      mb = { mundo: mix3(add3(topoC, [0.08, 0.04, 0.02]), add3(topoC, [0.012, -0.01, 0.02]), bate) };
      chef.expressao(t > T.pe - 0.3 ? 'aperto' : 'meh');
      olhar = pp;
    } else if (t < B.s7) {
      // ============ 6. duas colheres de cacau, um fio de água e mistura até virar pasta (close limpo)
      pan.g.visible = false; tab.visible = true;
      tgz.g.visible = true; tgz.g.position.set(...WD);
      const c1 = S(t, B.s6 + 0.15, B.s6 + 0.95), c2 = S(t, B.s6 + 1.05, B.s6 + 1.85);
      const pasta = S(t, T.vira - 0.35, T.vira + 0.6);
      tgz.aplicar(0.5 * c1 + 0.5 * c2 + 0.15 * S(t, T.agua - 0.2, T.agua + 0.5), pasta);
      colher.visible = true;
      const sobre = add3(WD, [0.0, 0.11, 0.0]);
      if (t < B.s6 + 1.95) {
        const k = t < B.s6 + 1.0 ? c1 : c2;
        colher.position.set(...sobre); colher.rotation.set(0.3 - 1.4 * Math.sin(Math.PI * k), 0, 0.35);
        po.set(t, B.s6 + 0.25, B.s6 + 1.8, add3(sobre, [0, -0.01, 0.01]), add3(WD, [0, 0.02, 0]), 0.003);
      } else if (t < T.vira - 0.4) {
        colher.position.set(...add3(sobre, [0.09, 0.05, 0])); colher.rotation.set(0, 0, 0.6);
        fioAgua.set(t, T.agua - 0.35, T.agua + 0.45, add3(WD, [-0.05, 0.22, 0.02]), add3(WD, [0, 0.02, 0]), 0.003);
      } else {
        const a = (t - T.vira) * 9;
        colher.position.set(...add3(WD, [0.022 * Math.cos(a), 0.022, 0.022 * Math.sin(a)])); colher.rotation.set(0.25, 0, 0.35);
      }
    } else if (t < B.s8) {
      // ============ 7. pasta + leite condensado na panela; a manteiga cai por cima (close limpo, fogo desligado)
      const enche = S(t, T.junta + 0.1, T.manteiga - 0.2);
      pan.aplicar({ nivel: 0.12 + 0.36 * enche, cor: new THREE.Color(COR.pasta).lerp(new THREE.Color('#8a5a3a'), enche).getStyle(), brilho: 0.7 });
      lt.visible = t < T.manteiga - 0.25;
      const vira = S(t, T.junta - 0.1, T.junta + 0.3) * (1 - S(t, T.manteiga - 0.35, T.manteiga));
      lt.position.set(...PL([-0.06, 0.2, -0.02])); lt.rotation.set(0, 0, -2.0 * vira);
      fio.set(t, T.junta + 0.15, T.manteiga - 0.35, () => local(lt, [0.036, 0.08, 0]), PL([0, pan.topo(0.12 + 0.36 * enche), 0]), 0.006);
      const cai = S(t, T.manteiga, T.manteiga + 0.45);
      manteiga.visible = t > T.manteiga - 0.05;
      manteiga.position.set(...PL([0.02, pan.topo(0.48) + 0.012 + 0.2 * (1 - cai * cai), 0.01]));
      manteiga.scale.set(1, 1 - 0.3 * S(t, T.manteiga + 0.5, B.s8), 1);
    } else if (t < B.s9) {
      if (t < B.s8b) {
        // ============ 8a. flash: o fogo alto do erro, com X
        il.userData.setFogo(1, t);
        pan.aplicar({ nivel: 0.5, brilho: 0.6 });
        xisEm(PL([0, 0.12, 0.08]), S(t, B.s8 + 0.15, B.s8 + 0.45), 1.3);
      } else {
        // ============ 8b. a virada: panela de fundo grosso, fogo baixo, mexendo em círculos sem parar
        comChef = true;
        il.userData.setFogo(0.25, t);
        const a = (t - B.s8b) * 5.5;
        pan.aplicar({ nivel: 0.5, brilho: 0.8, mexe: a * 0.15 });
        const lam = PL([0.045 * Math.cos(a), pan.topo(0.5), 0.045 * Math.sin(a)]);
        const D = dirN(-0.12, 0.8, -0.45);
        mb = { mundo: add3(lam, D.clone().multiplyScalar(LE).toArray()) };
        esp.visible = true;
        depois = () => segura(esp, lam, 1);
        chef.expressao('feliz');
        olhar = PZ;
      }
    } else if (t < B.s10) {
      // ============ 9. cabo pra dentro; a criança sai da cozinha com carinho
      comChef = true;
      il.userData.setFogo(0.25, t);
      const gira = S(t, T.cabo - 0.05, T.cabo + 1.0);
      pan.setCabo(Math.PI + 1.0 * gira);
      if (gira < 0.99) ma = { mundo: pan.pegaCabo() };
      else ma = { local: mix3([-0.28, 0.6, 0.12], [-0.5, 1.05, 0.25], S(t, T.cabo + 1.0, T.cabo + 1.4)) };
      crianca.g.visible = true;
      const sai = S(t, T.crianca + 0.2, B.s10 + 0.1);
      crianca.g.position.set(-0.85 - 0.95 * sai, 0, -0.12);
      crianca.g.rotation.y = sai > 0.02 ? -Math.PI / 2 : 0.3;
      crianca.g.updateMatrixWorld(true);
      crianca.andar(sai > 0.02 && sai < 0.99 ? t * 10 : 0, 0.5);
      crianca.corpo.rotation.set(0, 0, 0);
      crianca.maos({ b: { local: [0.28, 1.25 + 0.05 * Math.sin(t * 12), 0.12] } });
      crianca.expressao('feliz');
      chef.expressao('feliz');
      olhar = t < T.crianca ? PZ : [-1.3, 1.1, -0.1];
    } else if (t < B.s13) {
      // ============ 10-12. teste da espátula: o caminho abre; fecha sozinho (no ponto); ou fica aberto e sai em bloco (passou)
      il.userData.setFogo(0.25, t);
      esp.visible = true;
      const D = dirN(0.0, 0.85, -0.5);
      if (t < B.s11) {
        const passa = S(t, T.passa - 0.15, T.fundo + 0.45);
        pan.aplicar({ nivel: 0.5, brilho: 0.8, caminho: passa });
        const lam = PL([-0.085 + 0.17 * passa, pan.topo(0.5) - 0.006, 0]);
        esp.position.set(...lam); esp.quaternion.setFromUnitVectors(UPV, D);
      } else if (t < B.s12) {
        const fecha = S(t, T.caminho + 0.1, T.ponto - 0.1);
        pan.aplicar({ nivel: 0.5, brilho: 0.85, caminho: 1 - fecha });
        esp.position.set(...PL([0.06, pan.topo(0.5) + 0.03, 0])); esp.quaternion.setFromUnitVectors(UPV, D);
        okEm(PL([0, 0.12, 0.06]), pop(t, T.ponto, 0.35) * (1 - S(t, B.s12 - 0.2, B.s12)));
      } else {
        const bloco = S(t, T.desgrudou - 0.2, T.desgrudou + 0.8);
        pan.aplicar({ nivel: 0.42, cor: COR.brigClaro, brilho: 0.4, caminho: 1, bloco });
        const lam = PL([0.0, pan.topo(0.42) + 0.07 * bloco - 0.004, -0.02]);
        esp.position.set(...lam); esp.quaternion.setFromUnitVectors(UPV, dirN(0.0, 0.85, -0.5));
        xisEm(PL([0, 0.15, 0.08]), S(t, T.passou - 0.15, T.passou + 0.15), 1.2);
      }
    } else if (t < B.s14) {
      // ============ 13. parece estranho, mas tira do fogo ainda mole (desliga e levanta a espátula escorrendo)
      comChef = true;
      const desl = S(t, T.tira - 0.4, T.tira + 0.3);
      il.userData.setFogo(0.25 * (1 - desl), t);
      pan.aplicar({ nivel: 0.5, brilho: 0.9 });
      if (t < T.tira + 0.45) mb = { mundo: mix3(local(chef.corpo, [0.28, 0.66, 0.15]), BOTAO, S(t, T.tira - 0.9, T.tira - 0.4) * (1 - S(t, T.tira + 0.3, T.tira + 0.6))) };
      const sobe = S(t, T.tira + 0.3, T.mole + 0.3);
      const lam = PL([0, pan.topo(0.5) - 0.004 + 0.14 * sobe, -0.01]);
      const D = dirN(-0.12, 0.8, -0.45);
      ma = { mundo: add3(lam, D.clone().multiplyScalar(LE).toArray()) };
      esp.visible = true;
      depois = () => segura(esp, lam, 0);
      if (sobe > 0.3) pingos.set(t, add3(lam, [0, -0.002, 0]), sobe, Math.max(0.02, 0.14 * sobe - 0.01), 0.006);
      chef.expressao('meh');
      olhar = PZ;
    } else if (t < B.s15) {
      // ============ 14. esfriando, ele firma (prato, close limpo)
      pan.g.visible = false; tab.visible = true;
      prato.g.visible = true; prato.g.position.set(...WD);
      const firme = S(t, B.s14 + 0.2, T.firma + 0.5);
      prato.aplicar(firme);
      vapor.set(add3(WD, [0, 0.03, 0]), 1 - firme, t, { alt: 0.18, abertura: 0.03, vel: 0.5, tam: 0.018 });
    } else if (t < B.s16) {
      // ============ 15. mais cremoso: creme de leite com a panela já fora do fogo (na tábua)
      tab.visible = true;
      pan.g.position.set(...WD);
      const cr = S(t, T.creme - 0.3, T.fora);
      pan.aplicar({ nivel: 0.5 + 0.05 * cr, cor: new THREE.Color(COR.brig).lerp(new THREE.Color(COR.brigClaro), 0.6 * cr).getStyle(), brilho: 0.9 });
      const entra = S(t, T.creme - 1.0, T.creme - 0.6), sai = S(t, T.fora + 0.35, T.fora + 0.75);
      caixinha.visible = entra > 0.01 && sai < 0.99;
      const vira = S(t, T.creme - 0.6, T.creme - 0.25) * (1 - S(t, T.fora + 0.1, T.fora + 0.4));
      caixinha.position.set(...add3(WD, [-0.04, 0.17 + 0.25 * (1 - entra) + 0.25 * sai, 0.0])); caixinha.rotation.set(0, 0, -1.9 * vira);
      fioCreme.set(t, T.creme - 0.3, T.fora, () => local(caixinha, [0.025, 0.08, 0]), add3(WD, [0, pan.topo(0.55), 0]), 0.004);
    } else if (t < B.s17) {
      // ============ 16. cuidado: a bolha de doce quente estoura e respinga na bancada, longe de qualquer mão
      il.userData.setFogo(0.25, t);
      pan.aplicar({ nivel: 0.5, brilho: 0.85 });
      bolha.set(t, T.queima, PL([0.02, pan.topo(0.5), 0.02]), TOPO + 0.008);
      vapor.set(PL([0, pan.topo(0.5), 0]), 0.6, t, { alt: 0.2, abertura: 0.04, vel: 0.5, tam: 0.02 });
    } else if (t < B.s18) {
      // ============ 17. parabéns: colherada cremosa da tigela e comemora
      comChef = true;
      pan.g.visible = false;
      tigBrig.visible = true; const pt = [-0.25, TOPO, 0.64]; tigBrig.position.set(...pt);
      colher.visible = true;
      const pega = S(t, B.s17 + 0.1, B.s17 + 1.0), sobe = S(t, B.s17 + 1.0, T.agora + 0.2);
      const B0 = mix3(add3(pt, [0, 0.06 - 0.015 * Math.sin(Math.PI * pega), 0]), local(chef.corpo, [0.14, 1.12, 0.36]), sobe);
      const D = dirN(0.05, 0.75, -0.6).lerp(dirN(0.05, -0.7, -0.62), sobe).normalize();
      mb = { mundo: add3(B0, D.clone().multiplyScalar(LC).toArray()) };
      depois = () => segura(colher, B0, 1);
      const festa = S(t, T.agora - 0.1, T.agora + 0.4);
      ma = { local: mix3([-0.28, 0.6, 0.12], [-0.42, 1.38 + 0.04 * Math.sin(t * 9), 0.12], festa) };
      conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora, t);
      chef.expressao('feliz');
      olhar = sobe > 0.5 ? [-0.4, 1.6, 4] : pt;
    } else {
      // ============ 18. apostila: ela aponta para a capa do Vol. 04 (pop do outro lado) e segue apontando até o fim
      comChef = true;
      pan.g.visible = false;
      rot = 0.2;
      const aponta = S(t, B.s18 + 0.1, B.s18 + 0.6);
      mb = { mundo: mix3(local(chef.corpo, [0.28, 0.6, 0.12]), [0.02, 1.7 + 0.015 * Math.sin(t * 3), 0.52], aponta) };
      chef.expressao('feliz');
      olhar = [1.2, 1.6, 3];
    }

    // cozinheira (plano médio atrás da bancada); mão menor no close da pedra
    chef.bracos.forEach((br) => br.mao.scale.setScalar(t >= B.s5b && t < B.s5c ? 0.42 : 0.72));
    if (comChef) {
      chef.g.visible = true;
      pose(pos, rot);
      if (olhar) {
        const lp = chef.corpo.worldToLocal(new THREE.Vector3(...olhar));
        const hy = chef.cab.g.position.y;
        chef.cab.g.rotation.set(-0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6, Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
      } else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      if (depois) depois();
    }
    // placa e capa
    tela.janela(plQuente, t, T.doce - 0.2, B.s17 - 0.2, 0.5, 0.14, 0.8, plQuente.userData.larg, 0.3);
    const kc = t < T.essa + 0.15 ? 0 : pop(t, T.essa + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.74, 0.38, 0.38, capa.userData.larg, 0.3, kc);
  }

  return { camera, atualizar, rotulos: [] };
}
