// Culinária, Ep. 55: pastel de queijo na frigideira (linha A, receita). Vídeo 100% 3D.
// Regras de 17/11: sem moldura ou inset; a Cozinheira só nos momentos que contam, em plano médio (cintura
// para cima), atrás de uma bancada central com uma boca de fogo (fica de frente para a câmera); os closes de
// ação ficam limpos (comida, ferramenta entrando pela borda, ou só o braço dela); quadro 0 chamativo (close
// do pastel dourado levando a mordida, murchando com um puf de vapor e mostrando o oco). Escada do erro em
// dois ciclos (pastel de vento; queijo até a beirada que estoura), o jeito certo, teste do óleo com o
// pedacinho de massa (três estados), fritar poucos, fogo (tampa devagar, desliga, não mexe) e água com X.
// Placas: TAMPA POR PERTO e NÃO MEXE NA PANELA. Tudo preso às palavras (palavras.json).
import { THREE, mat, malha, grupo } from 'lowpoly';
import { Confete, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, garfo } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Fio } from './calmo.js';
import * as AC from './acoes.js';
import { pilula } from './pecas54.js';
import {
  Pastel, Massa, Queijos, Frigideira55, tampaVidro, ilha, ChamaOleo, Respingos, pedacinho, escumadeira, pano,
  pratoPapel, jarra, fatiaTomate, tigela, tabua, FioQueijo, COR,
} from './pecas55.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['vento', 'beirada', 'sem', 'pena', 'ponto', 'parabéns'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();

export function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([-0.5, 0.95, 0.7]);
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    aqui: q('Aqui'), abre: q('Abre'), mas: q('Mas'), queijinho: q('queijinho'), enche: q('Enche'), vira: q('vira'), so: q('só sobra'),
    ai: q('Aí'), beirada: q('beirada'), estourou: q('Estourou'), vazou: q('vazou'), espirrou: q('espirrou'), oleo1: q('óleo'), porra: q('porra'),
    coloca: q('Coloca'), sem: q('sem pena'), meio: q('meio'), mussarela: q('Mussarela'), nada: q('nada'), molhado: q('molhado'),
    deixa: q('Deixa'), dedos: q('dois dedos'), borda: q('borda limpa'), limpa: q('limpa'), dobra: q('Dobra'), aperta: q('aperta'), tirar: q('tirar'),
    fecha: q('Fecha'), garfo: q('garfo'), naoFura: q('Não fura'), sequinho: q('sequinho'),
    oleo2: q('Óleo na'), maximo: q('máximo'), metade: q('metade'),
    tampa: q('Tampa do'), lado: q('lado'), ligar: q('ligar'), fogo1: q('fogo'),
    cabo: q('Cabo'), dentro: q('dentro'), fica: q('fica'),
    teste: q('Teste'), solta: q('solta'), pedacinho: q('pedacinho'), afundou: q('Afundou'), frio: q('frio'),
    subiu: q('Subiu'), chiando: q('chiando'), bolhinha: q('bolhinha'), ponto: q('ponto'),
    escureceu: q('Escureceu'), fumaca: q('fumaça'), quente: q('Quente'),
    frita: q('Frita'), poucos: q('poucos'), dourar: q('dourar'), lados: q('lados'),
    pegou: q('Pegou'), desliza: q('Desliza'), devagar: q('devagar'), desliga: q('desliga'), naoMexe: q('não mexe'), panela: q('panela'),
    nunca: q('E nunca'), agua: q('água'), parabens: q('Parabéns'), agora: q('Agora'),
  };
  const B = {
    s1b: T.aqui - 0.1, s2: T.abre - 0.15, s3: T.mas - 0.12, s4: T.enche - 0.12, s5: T.ai - 0.12, s6: T.estourou - 0.12, s6b: T.oleo1 - 0.1,
    s7: T.coloca - 0.12, s8: T.mussarela - 0.12, s9: T.deixa - 0.15, s10: T.dobra - 0.2, s11: T.fecha - 0.15, s12: T.naoFura - 0.12,
    s13: T.oleo2 - 0.12, s14: T.tampa - 0.15, s15: T.cabo - 0.12, s16: T.teste - 0.15, s17: T.afundou - 0.1, s18: T.subiu - 0.1,
    s19: T.escureceu - 0.1, s20: T.frita - 0.12, s21: T.pegou - 0.1, s22: T.nunca - 0.06, s23: T.parabens - 0.06,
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

  const frig = new Frigideira55(); frig.g.position.set(...PZ); scene.add(frig.g);
  const tampa = tampaVidro(); scene.add(tampa);
  const LADO = [0.2, TOPO + 0.012, 0.82];
  const massa = new Massa(0.105); scene.add(massa.g);
  const queijos = new Queijos(0.105); scene.add(queijos.g);
  const pastel0 = new Pastel(0.09); scene.add(pastel0.g);           // quadro 0
  const pastelMao = new Pastel(0.075); scene.add(pastelMao.g);      // na mão (gancho)
  const pastelPan = new Pastel(0.07); scene.add(pastelPan.g);       // balão / estouro
  const pastelCru = new Pastel(0.1); scene.add(pastelCru.g);        // fechado na tábua
  const pA = new Pastel(0.058), pB = new Pastel(0.058); scene.add(pA.g, pB.g); // fritando
  const meioE = new Pastel(0.1, { metade: -1 }), meioD = new Pastel(0.1, { metade: 1 }); scene.add(meioE.g, meioD.g);
  const capaE = malha(new THREE.CircleGeometry(1, 16, Math.PI / 2, Math.PI), mat(COR.queijo, { rugosidade: 0.4, dupla: true }));
  const capaD = malha(new THREE.CircleGeometry(1, 16, -Math.PI / 2, Math.PI), mat(COR.queijo, { rugosidade: 0.4, dupla: true }));
  scene.add(capaE, capaD);
  const fioQ = new FioQueijo(scene);
  const prato0 = pratoPapel(); scene.add(prato0);
  const PRATO = [-0.36, TOPO, 0.8];
  const pratoP = pratoPapel(); scene.add(pratoP);
  const cuboSo = malha(new THREE.BoxGeometry(0.008, 0.008, 0.008), mat(COR.queijo, { rugosidade: 0.45 })); scene.add(cuboSo);
  const blob = malha(new THREE.IcosahedronGeometry(1, 2), mat(COR.queijo, { rugosidade: 0.35 })); scene.add(blob);
  const faca = AC.faca(); faca.scale.setScalar(1.3); scene.add(faca);
  const gf = garfo(); scene.add(gf);
  const panoP = pano(); scene.add(panoP);
  const colher = AC.colherSopa(); colher.scale.setScalar(1.3); scene.add(colher);
  const esc = escumadeira(); scene.add(esc);
  const tig = tigela(); scene.add(tig);
  const tomate = fatiaTomate(); scene.add(tomate);
  const jar = jarra(); scene.add(jar);
  const ped = pedacinho(); scene.add(ped);
  const bolhaAr = malha(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 })); scene.add(bolhaAr);
  const anel = malha(new THREE.RingGeometry(0.075, 0.105, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3fe07a', transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false })); anel.renderOrder = 7; scene.add(anel);
  const X1 = xis(0.1); scene.add(X1);
  const onda = malha(new THREE.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false })); onda.renderOrder = 8; onda.castShadow = false; scene.add(onda);
  const chama = new ChamaOleo(scene, 18);
  const resp = new Respingos(scene, 22);
  const vapor = new Nuvem(scene, 22, '#ffffff', { opacidade: 0.8, ordem: 9 });
  const fumaca = new Nuvem(scene, 16, '#8a8f96', { opacidade: 0.7, ordem: 9 });
  const fioOleo = new Fio(scene, '#f2c43a', { opacidade: 0.9 });
  const conf = new Confete(scene, 140);
  const plTampa = pilula('TAMPA POR PERTO', { fundo: '#ffd23f', larg: 0.78 });
  const plMexe = pilula('NÃO MEXE NA PANELA', { fundo: '#e0261b', cor: '#ffffff', larg: 0.86 });
  scene.add(plTampa, plMexe);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + 0.5, fov, ty) };
  };
  const PC = add3(PZ, [0, 0.02, 0]);
  const MEIO = (x = -0.4, d = 3.9) => [[x, 1.32, 0.5], d, 0, 5, { ty: 0.5 }];
  const close = (t) => P(t, add3(WD, [0, 0, 0.01]), 0.8, 0, 62, { ty: 0.45, empurra: 0.98 });
  const P0 = add3(WD, [0, 0.0, 0.08]);
  const cam = roteiroCamera([
    P(0, add3(P0, [0, 0.025, 0]), 0.58, 8, 16, { ty: 0.5, empurra: 0.8, gira: -8 }),
    P(B.s1b, ...MEIO(-0.4)),
    close(B.s2), close(B.s3),
    P(B.s4, PC, 0.9, 0, 40, { ty: 0.45, empurra: 0.94 }),
    close(B.s5),
    P(B.s6, PC, 0.82, 0, 36, { ty: 0.45, empurra: 0.93 }),
    P(B.s6b, ...MEIO(-0.3)),
    { t: B.s7, voo: 0, de: orb(W, H, [-0.68, 1.28, 0.5], 3.45, 0, 6, 40, 0.5), ate: orb(W, H, [-0.7, 1.27, 0.5], 3.35, 1, 6, 40, 0.5) },
    close(B.s8), close(B.s9), close(B.s10), close(B.s11), close(B.s12),
    P(B.s13, PC, 0.9, 0, 42, { ty: 0.45, empurra: 0.97 }),
    P(B.s14, ...MEIO(-0.12)),
    { t: B.s15, voo: 0, de: orb(W, H, [-0.2, 1.35, 0.55], 3.9, 0, 20, 40, 0.5), ate: orb(W, H, [-0.2, 1.35, 0.55], 3.8, 1, 20, 40, 0.5) },
    P(B.s16, add3(PC, [-0.05, 0, -0.03]), 0.95, 0, 40, { ty: 0.45, empurra: 0.96 }),
    P(B.s17, add3(PC, [-0.03, 0, -0.02]), 0.78, 0, 32, { ty: 0.45, empurra: 0.97 }),
    P(B.s18, add3(PC, [-0.03, 0, -0.02]), 0.78, 0, 34, { ty: 0.45, empurra: 0.96 }),
    P(B.s19, add3(PC, [-0.05, 0, -0.03]), 0.9, 0, 38, { ty: 0.45, empurra: 0.98 }),
    P(B.s20, [-0.22, 0.95, 0.82], 1.6, 0, 46, { ty: 0.45, empurra: 0.97 }),
    P(B.s21, ...MEIO(-0.12)),
    P(B.s22, ...MEIO(-0.05)),
    { t: B.s23, voo: 0, de: orb(W, H, [-0.4, 1.45, 0.5], 2.5, 0, 5, 40, 0.55), ate: orb(W, H, [-0.4, 1.45, 0.5], 2.4, 1, 5, 40, 0.55) },
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pose = (pos, rot) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.g.updateMatrixWorld(true); chef.andar(0, 0); chef.corpo.rotation.set(0, 0, 0); };
  const todos = [tab, frig.g, tampa, massa.g, queijos.g, pastel0.g, pastelMao.g, pastelPan.g, pastelCru.g, pA.g, pB.g, meioE.g, meioD.g, capaE, capaD, prato0, pratoP, cuboSo, blob, faca, gf, panoP, colher, esc, tig, tomate, jar, ped, bolhaAr, anel, X1];
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const PL = (p) => add3(PZ, p);

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    onda.visible = false; frig.mOleo.opacity = 0.62;
    queijos.g.scale.setScalar(1);
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    il.userData.setFogo(0, t);
    chama.set(t, [0, 0, 0], 0.1, 0);
    resp.set(t, 1e9, [0, 0, 0]);
    vapor.set([0, 0, 0], 0, t); fumaca.set([0, 0, 0], 0, t);
    fioOleo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    conf.set([0, 0, 0], 1e9, t);
    fioQ.set([0, 0, 0], [0, 0, 0], 0);
    frig.setBolhas(t, []); frig.setPontos(0); frig.setOleo(0.5); frig.setCabo(Math.PI / 2 * 0);
    frig.g.position.set(...PZ); frig.g.visible = true;
    chef.g.visible = false;
    chef.expressao('feliz');
    let pos = CH, rot = 0, ma = null, mb = null, olhar = null, depois = null, inclina = 0;
    let comChef = false;
    // estado padrão da frigideira: com óleo pela metade, cabo para dentro (-x)
    const CABO_DENTRO = Math.PI + 1.0;
    frig.setCabo(t < B.s15 ? Math.PI : CABO_DENTRO);

    if (t < B.s1b) {
      // ============ QUADRO 0: pastel dourado e gordo, mordida, murcha com puf de vapor e mostra o oco
      frig.g.visible = false;
      tab.visible = true; prato0.visible = true; prato0.position.set(...add3(W0, [0, 0.016, 0.08]));
      pastel0.g.visible = true;
      const entra = S(t, 0, 0.35);
      const morde = t > 0.45;
      const murcha = S(t, 0.5, 1.15);
      const H0 = 0.05 * (1 - 0.72 * murcha) * (1 + 0.06 * Math.sin(t * 30) * (murcha > 0 && murcha < 1 ? 1 : 0));
      pastel0.aplicar({ H: H0, frito: 1, mordida: morde, garfo: 1 });
      pastel0.g.position.set(...add3(P0, [0.12 * (1 - entra), 0.026 + 0.04 * (1 - entra), 0]));
      pastel0.g.rotation.set(0, 0.25 * (1 - entra), 0);
      if (morde) vapor.set(add3(P0, [0, 0.03, 0.07]), 1 - S(t, 1.0, 1.3), t * 1.3, { alt: 0.14, abertura: 0.012, vel: 1.8, tam: 0.011, deriva: [0, 0.05] });
    } else if (t < B.s2) {
      // ============ 1b. a Cozinheira levanta um pastel recheado e pisca
      comChef = true;
      frig.g.visible = false;
      pastelMao.g.visible = true;
      const sobe = S(t, B.s1b, B.s1b + 0.5);
      mb = { local: mix3([0.28, 0.62, 0.15], [0.3, 1.22, 0.36], sobe) };
      depois = () => { const m = chef.mao(1); pastelMao.g.position.set(m.x - 0.02, m.y + 0.02, m.z + 0.03); pastelMao.g.rotation.set(-0.3, 0.4, 0.35); };
      pastelMao.aplicar({ H: 0.03, frito: 1, garfo: 1 });
      chef.expressao('feliz');
      olhar = [-0.4, 1.6, 3.5];
    } else if (t < B.s4) {
      // ============ 2-3. a massa pronta se abre na tábua; um queijinho só, com dó
      frig.g.visible = false; tab.visible = true;
      massa.g.visible = true; massa.g.position.set(...WD); massa.g.rotation.set(0, 0, 0);
      if (t < B.s3) {
        const abre = S(t, T.abre, T.abre + 1.3);
        massa.aplicar({ dobra: 1 - abre, alt: 0.0 });
      } else {
        massa.aplicar({ dobra: 0 });
        queijos.g.visible = true; queijos.g.position.set(...WD);
        const cai = S(t, T.queijinho - 0.35, T.queijinho + 0.25);
        queijos.aplicar('um', t, () => cai, 0.3);
        queijos.g.scale.setScalar(2.6);
      }
    } else if (t < B.s5) {
      // ============ 4. pastel de vento: incha feito balão no óleo; a faca corta e mostra o oco
      const R = pastelPan.R;
      pastelPan.g.visible = true;
      const incha = S(t, B.s4 + 0.1, T.so - 0.6);
      const corta = S(t, T.so - 0.55, T.so - 0.05);
      const abre = S(t, T.so - 0.05, T.so + 0.6);
      pastelPan.aplicar({ H: 0.018 + 0.05 * incha, frito: 0.6 * incha, abre: 0.55 * abre, garfo: 1 });
      pastelPan.g.position.set(...PL([0, frig.nivel - 0.006, -R * 0.45]));
      il.userData.setFogo(0.4, t);
      frig.setBolhas(t, [[0, 0, R * 0.9, 1 - 0.5 * abre]]);
      if (abre > 0.05) { cuboSo.visible = true; cuboSo.position.set(...PL([0.01, frig.nivel + 0.004, 0.0])); }
      if (corta > 0 && abre < 0.6) {
        faca.visible = true;
        faca.position.set(...PL([0.0, frig.nivel + 0.16 - 0.12 * corta, R * 0.1]));
        faca.rotation.set(0, Math.PI / 2, Math.PI);
      }
    } else if (t < B.s6) {
      // ============ 5. queijo até a beirada
      frig.g.visible = false; tab.visible = true;
      massa.g.visible = true; massa.g.position.set(...WD); massa.aplicar({ dobra: 0 });
      queijos.g.visible = true; queijos.g.position.set(...WD);
      queijos.aplicar('beirada', t, (i) => S(t, B.s5 + 0.1 + (i / 62) * 1.1, B.s5 + 0.35 + (i / 62) * 1.1), 0.25);
    } else if (t < B.s6b) {
      // ============ 6. câmera lenta: estoura no óleo, o queijo escapa e o óleo espirra (para longe de quem cozinha)
      const R = pastelPan.R;
      pastelPan.g.visible = true;
      const abre = S(t, B.s6 + 0.15, T.vazou + 0.2);
      pastelPan.aplicar({ H: 0.03, frito: 0.7, abre: 0.22 * abre, garfo: 1 });
      pastelPan.g.position.set(...PL([0, frig.nivel - 0.006, -R * 0.45]));
      il.userData.setFogo(0.4, t);
      frig.setBolhas(t, [[0, 0, R * 0.95, 1]]);
      const sai = S(t, T.vazou - 0.1, T.espirrou + 0.1);
      blob.visible = sai > 0.01;
      blob.position.set(...PL([0, frig.nivel + 0.006, R * (0.55 + 0.4 * sai)]));
      blob.scale.set(0.03 * sai, 0.008 + 0.006 * sai, 0.022 * sai);
      resp.set(t, T.espirrou - 0.15, PL([0, frig.nivel, 0.02]), 0.5);
    } else if (t < B.s7) {
      // ============ 6b. ela dá um passo atrás, assustada
      comChef = true;
      const R = pastelPan.R;
      pastelPan.g.visible = true; pastelPan.aplicar({ H: 0.03, frito: 0.7, abre: 0.22, garfo: 1 });
      pastelPan.g.position.set(...PL([0, frig.nivel - 0.006, -R * 0.45]));
      blob.visible = true; blob.position.set(...PL([0, frig.nivel + 0.006, R * 0.95])); blob.scale.set(0.03, 0.014, 0.022);
      il.userData.setFogo(0.4, t);
      frig.setBolhas(t, [[0, 0, R * 0.95, 1]]);
      resp.set(t, B.s6b - 0.5, PL([0, frig.nivel, 0.02]), 0.6);
      const re = S(t, B.s6b, B.s6b + 0.45);
      pos = [CH[0], 0, CH[2] - 0.12 * re];
      ma = { local: mix3([-0.28, 0.62, 0.15], [-0.22, 1.2, 0.3], re) }; mb = { local: mix3([0.28, 0.62, 0.15], [0.22, 1.2, 0.3], re) };
      chef.expressao('susto');
      olhar = PZ;
    } else if (t < B.s8) {
      // ============ 7. a virada: ela despeja bastante queijo, só no meio de um disco novo
      comChef = true; frig.g.visible = false; tab.visible = true;
      massa.g.visible = true; massa.g.position.set(...WD); massa.aplicar({ dobra: 0 });
      queijos.g.visible = true; queijos.g.position.set(...WD);
      const vira = S(t, T.coloca, T.coloca + 0.45) * (1 - S(t, T.meio + 0.3, T.meio + 0.6));
      queijos.aplicar('meio', t, (i) => S(t, T.coloca + 0.3 + (i / 44) * 1.6, T.coloca + 0.55 + (i / 44) * 1.6), 0.16);
      tig.visible = true;
      const pt = add3(WD, [0.06, 0.2, 0.0]);
      pos = [-0.72, 0, 0.2];
      ma = { mundo: add3(pt, [-0.07, 0.03, -0.02]) }; mb = { mundo: add3(pt, [0.08, 0.02, -0.03]) };
      depois = () => { tig.position.set(...pt); tig.rotation.set(0, 0, -1.4 * vira); };
      chef.expressao('feliz');
      olhar = WD;
    } else if (t < B.s13) {
      // ============ 8-12. closes da tábua: mussarela em cubinho (tomate fora), borda limpa, dobra, garfo, pano
      frig.g.visible = false; tab.visible = true;
      if (t < B.s10) {
        massa.g.visible = true; massa.g.position.set(...WD); massa.aplicar({ dobra: 0 });
        queijos.g.visible = true; queijos.g.position.set(...WD);
        if (t < B.s9) {
          queijos.aplicar('meio', t);
          tomate.visible = true;
          const sai = S(t, T.nada - 0.2, T.nada + 1.0);
          tomate.position.set(...add3(WD, [0.07 + 0.03 * sai, 0.012, 0.03 - 0.13 * sai]));
          xisEm(add3(WD, [0.1, 0.05, -0.1]), S(t, T.molhado - 0.15, T.molhado + 0.15), 0.8);
        } else {
          const flash = t > T.borda + 0.15 && t < B.s10 - 0.05;
          queijos.aplicar(flash ? 'beirada' : 'meio', t);
          anel.visible = !flash && t > T.dedos - 0.2; anel.position.set(...add3(WD, [0, 0.006, 0]));
          if (flash) xisEm(add3(WD, [0, 0.05, 0.03]), S(t, T.borda + 0.2, T.borda + 0.45), 1.2);
        }
      } else if (t < B.s11) {
        // dobra e aperta; uma bolhinha de ar escapa
        massa.g.visible = true; massa.g.position.set(...WD);
        const dob = S(t, T.dobra - 0.1, T.dobra + 1.0);
        massa.aplicar({ dobra: dob, alt: 0.024 });
        queijos.g.visible = true; queijos.g.position.set(...WD); queijos.aplicar('meio', t);
        const b = S(t, T.tirar - 0.2, T.tirar + 0.35);
        if (b > 0 && b < 1) { bolhaAr.visible = true; bolhaAr.position.set(...add3(WD, [0.06, 0.02 + 0.05 * b, 0.1])); bolhaAr.scale.setScalar(0.006 + 0.01 * Math.sin(Math.PI * b)); }
      } else if (t < B.s12) {
        // o garfo aperta a borda em toda a volta
        pastelCru.g.visible = true; pastelCru.g.position.set(...WD); pastelCru.g.rotation.set(0, 0, 0);
        const g2 = S(t, T.fecha, T.garfo + 0.45);
        pastelCru.aplicar({ H: 0.026, frito: 0, garfo: g2 });
        const th = g2 * Math.PI, R = pastelCru.R;
        gf.visible = true;
        gf.position.set(...add3(WD, [Math.cos(th) * R * 0.95, 0.004 + 0.01 * Math.abs(Math.sin(t * 14)), Math.sin(th) * R * 0.95]));
        gf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.45, 0.8, -0.4).normalize());
      } else {
        // pano seco por fora (sem furar)
        pastelCru.g.visible = true; pastelCru.g.position.set(...WD); pastelCru.aplicar({ H: 0.026, frito: 0, garfo: 1 });
        panoP.visible = true;
        const bate = Math.abs(Math.sin((t - T.naoFura) * 6));
        const pp = add3(WD, [0.0, 0.034 + 0.03 * bate, 0.045]);
        panoP.position.set(...pp); panoP.rotation.set(0.12, 0, 0);
      }
    } else if (t < B.s14) {
      // ============ 13. óleo na frigideira, no máximo até a metade (linha pontilhada)
      const enche = S(t, B.s13 + 0.2, T.metade - 0.05);
      frig.setOleo(0.5 * enche);
      frig.setPontos(S(t, T.maximo - 0.2, T.maximo + 0.2));
      fioOleo.set(t, B.s13 + 0.15, T.metade - 0.1, PL([0.02, 0.5, -0.05]), PL([0, frig.nivel, 0]), 0.004);
    } else if (t < B.s16) {
      comChef = true;
      if (t < B.s15) {
        // ============ 14. ela deixa a tampa ao lado e só então gira o botão
        tampa.visible = true;
        const poe = S(t, T.tampa - 0.1, T.lado + 0.3);
        const de = local(chef.corpo, [0.18, 0.9, 0.38]);
        const tp = mix3(de, LADO, poe).map((v, k) => (k === 1 ? v + 0.06 * Math.sin(Math.PI * poe) : v));
        tampa.position.set(...tp); tampa.rotation.set(0, 0, 0);
        if (poe < 0.99) mb = { mundo: add3(tp, tampa.userData.pega) };
        const gira = S(t, T.ligar - 0.3, T.ligar + 0.4);
        if (poe >= 0.99) mb = { mundo: mix3(local(chef.corpo, [0.28, 0.66, 0.15]), BOTAO, S(t, T.antes ?? T.ligar - 0.6, T.ligar - 0.25) * (1 - S(t, T.fogo1 + 0.4, T.fogo1 + 0.7))) };
        il.userData.setFogo(0.45 * gira, t);
        chef.expressao('feliz');
        olhar = poe < 0.99 ? LADO : BOTAO;
      } else {
        // ============ 15. cabo pra dentro (sai da beira da bancada) e ela fica por perto
        tampa.visible = true; tampa.position.set(...LADO);
        il.userData.setFogo(0.45, t);
        const gira = S(t, T.cabo, T.dentro + 0.4);
        frig.setCabo(Math.PI + 1.0 * gira);
        if (gira < 0.99) ma = { mundo: frig.pegaCabo() };
        else { ma = { local: [-0.12, 0.84, 0.2] }; mb = { local: [0.12, 0.84, 0.2] }; }
        chef.expressao('feliz');
        olhar = PZ;
      }
    } else if (t < B.s20) {
      // ============ 16-19. teste do pedacinho de massa (sem termômetro)
      ped.visible = true;
      const Rp = [0.02, 0, 0.0];
      if (t < B.s17) {
        il.userData.setFogo(0.3, t);
        colher.visible = true;
        const vira = S(t, T.solta - 0.1, T.solta + 0.35);
        const cp = PL([0.0, frig.nivel + 0.05, 0.0]);
        colher.position.set(...cp); colher.rotation.set(-0.3 - 1.2 * vira, 0, 0.3);
        const cai = S(t, T.solta + 0.2, T.pedacinho + 0.2);
        ped.position.set(...mix3(add3(cp, [0, 0.008, 0]), PL([Rp[0], frig.nivel - 0.002, 0]), cai));
        ped.material.color.set(COR.cru);
      } else if (t < B.s18) {
        // afunda e fica parado no fundo (óleo frio, sem bolha)
        il.userData.setFogo(0.15, t);
        const afunda = S(t, T.afundou - 0.1, T.afundou + 0.9);
        frig.mOleo.opacity = 0.42;
        ped.position.set(...PL([Rp[0], frig.nivel - 0.002 - (frig.nivel - 0.016) * afunda, 0]));
        ped.material.color.set(COR.cru).lerp(new THREE.Color('#b08a3a'), 0.45 * afunda);
        const u = S(t, T.afundou - 0.05, T.afundou + 0.9);
        if (u > 0 && u < 1) { onda.visible = true; onda.position.set(...PL([Rp[0], frig.nivel + 0.001, 0])); onda.scale.setScalar(0.008 + 0.05 * u); onda.material.opacity = 0.8 * (1 - u); }
      } else if (t < B.s19) {
        // câmera lenta: sobe e chia, com bolhinhas
        il.userData.setFogo(0.45, t);
        const sobe = S(t, T.subiu - 0.05, T.chiando + 0.6);
        ped.position.set(...PL([Rp[0], 0.016 + (frig.nivel - 0.016) * sobe, 0]));
        ped.material.color.set(COR.cru).lerp(new THREE.Color(COR.frito), 0.4 * sobe);
        frig.setBolhas(t * 0.5, [[Rp[0], 0, 0.016, sobe]]);
      } else {
        // escurece e solta fumaça (X); a chama abaixa
        const quente = 1 - S(t, T.quente + 0.1, T.quente + 0.7) * 0.6;
        il.userData.setFogo(0.75 * quente, t);
        const esc = S(t, T.escureceu, T.escureceu + 0.8);
        ped.position.set(...PL([Rp[0], frig.nivel, 0]));
        ped.material.color.set(COR.frito).lerp(new THREE.Color('#2a1608'), esc);
        frig.setBolhas(t, [[Rp[0], 0, 0.016, 1]]);
        fumaca.set(PL([Rp[0], frig.nivel + 0.01, 0]), S(t, T.escureceu + 0.3, T.fumaca + 0.3), t, { alt: 0.3, abertura: 0.03, vel: 0.6, tam: 0.03 });
        xisEm(PL([0, frig.nivel + 0.09, 0.04]), S(t, T.fumaca - 0.1, T.fumaca + 0.2) * (1 - S(t, B.s20 - 0.25, B.s20)), 0.9);
      }
    } else if (t < B.s21) {
      // ============ 20. frita poucos: dois pastéis; a escumadeira vira um (dourado) e leva ao papel-toalha
      il.userData.setFogo(0.4, t);
      pratoP.visible = true; pratoP.position.set(...PRATO); pratoP.scale.setScalar(0.78);
      pA.g.visible = true; pB.g.visible = true;
      pA.aplicar({ H: 0.022, frito: 1, garfo: 1 }); pB.aplicar({ H: 0.022, frito: 0.85, garfo: 1 });
      pA.g.position.set(...PL([-0.005, frig.nivel - 0.004, -0.075])); pA.g.rotation.set(0, 0, 0);
      const pega = S(t, T.poucos - 0.2, T.poucos + 0.4), vira = S(t, T.poucos + 0.4, T.dourar + 0.3), leva = S(t, T.dourar + 0.4, T.lados + 0.4);
      esc.visible = true;
      const base = PL([0.0, frig.nivel + 0.004, 0.035]);
      const fora = PL([0.18, frig.nivel + 0.1, 0.12]);
      const sobre = add3(PRATO, [0, 0.03, 0]);
      let pe = mix3(fora, base, pega);
      if (vira > 0) pe = add3(base, [0, 0.07 * Math.sin(Math.PI * vira), 0]);
      if (leva > 0) pe = mix3(add3(base, [0, 0.0, 0]), sobre, leva).map((v, k) => (k === 1 ? v + 0.12 * Math.sin(Math.PI * leva) : v));
      esc.position.set(...pe); esc.rotation.set(0, -0.9, 0);
      pB.g.position.set(...add3(pe, [0, 0.004, -0.03]));
      pB.g.rotation.set(Math.PI * vira, 0, 0);
      frig.setBolhas(t, [[0, -0.075 + 0.0, 0.05, 1], [0, 0.035, 0.05, 1 - leva]]);
    } else if (t < B.s22) {
      // ============ 21. pegou fogo: desliza a tampa devagar, desliga e não mexe na panela
      comChef = true;
      tampa.visible = true;
      const desliza = S(t, T.desliza - 0.1, T.devagar + 0.7);
      const desl = S(t, T.desliga - 0.2, T.desliga + 0.4);
      const fogoK = 1 - S(t, T.devagar + 0.5, T.devagar + 1.0);
      il.userData.setFogo(0.45 * (1 - desl), t);
      chama.set(t, PL([0, frig.nivel, 0]), 0.075, fogoK * S(t, B.s21, B.s21 + 0.25));
      const sobreP = PL([0, frig.A + 0.004, 0]);
      const tp = mix3(LADO, sobreP, desliza);
      tampa.position.set(...tp);
      if (desliza < 0.99) mb = { mundo: add3(tp, tampa.userData.pega) };
      else if (t < T.naoMexe - 0.2) mb = { mundo: mix3(add3(tp, tampa.userData.pega), BOTAO, S(t, T.desliga - 0.5, T.desliga - 0.15)) };
      else { ma = { local: [-0.3, 1.18, 0.12] }; mb = { local: [0.3, 1.18, 0.12] }; }
      chef.expressao(t < T.naoMexe ? 'susto' : 'meh');
      olhar = PZ;
    } else if (t < B.s23) {
      // ============ 22. e nunca joga água: ela afasta a jarra (X)
      comChef = true;
      tampa.visible = true; tampa.position.set(...PL([0, frig.A + 0.004, 0]));
      jar.visible = true;
      const afasta = S(t, T.nunca, T.agua + 0.3);
      const jp = [0.24, TOPO, 0.72 + 0.16 * afasta];
      jar.position.set(...jp);
      pos = [CH[0] + 0.18 * afasta, 0, CH[2]];
      mb = { mundo: add3(jp, [-0.07, 0.1, -0.02]) };
      xisEm(add3(jp, [0, 0.13, 0.08]), S(t, T.agua - 0.2, T.agua + 0.1), 1.4);
      chef.expressao('meh');
      olhar = jp;
    } else {
      // ============ 23. parabéns: ela parte o pastel e o queijo puxa um fio; comemora
      comChef = true;
      frig.g.visible = false;
      meioE.g.visible = true; meioD.g.visible = true; capaE.visible = true; capaD.visible = true;
      meioE.aplicar({ H: 0.036, frito: 1, garfo: 1 }); meioD.aplicar({ H: 0.036, frito: 1, garfo: 1 });
      const parte = S(t, B.s23 + 0.2, T.agora + 0.2);
      const festa = S(t, T.agora + 0.5, T.agora + 0.9);
      const cx = local(chef.corpo, [0, 1.1, 0.42]);
      const sep = 0.01 + 0.13 * parte;
      const pe = add3(cx, [-sep, 0.05 * festa, 0.06]), pd = add3(cx, [sep, 0.05 * festa, 0.06]);
      ma = { mundo: add3(pe, [-0.04, 0, -0.02]) }; mb = { mundo: add3(pd, [0.04, 0, -0.02]) };
      depois = () => {
        const m0 = chef.mao(0), m1 = chef.mao(1);
        const a = [m0.x + 0.03, m0.y + 0.01, m0.z + 0.05], b = [m1.x - 0.03, m1.y + 0.01, m1.z + 0.05];
        meioE.g.position.set(...a); meioD.g.position.set(...b);
        meioE.g.rotation.set(-1.2, 0, 0); meioD.g.rotation.set(-1.2, 0, 0);
        // capas de queijo no corte e o fio entre elas
        const R = meioE.R;
        capaE.position.set(a[0] + 0.0005, a[1], a[2]); capaE.rotation.set(0, Math.PI / 2, 0); capaE.scale.set(R * 0.45, 0.012, 1);
        capaD.position.set(b[0] - 0.0005, b[1], b[2]); capaD.rotation.set(0, -Math.PI / 2, 0); capaD.scale.set(R * 0.45, 0.012, 1);
        const qa = add3(a, [0.002, 0.004, R * 0.05]), qb = add3(b, [-0.002, 0.004, R * 0.05]);
        fioQ.set(qa, qb, 0.016 * (1 - 0.5 * parte));
      };
      chef.expressao(festa > 0.5 ? 'feliz' : 'susto');
      conf.set(local(chef.corpo, [0, 1.7, 0.3]), T.agora + 0.5, t);
      olhar = [-0.4, 1.6, 3.5];
    }

    // cozinheira (plano médio atrás da bancada, ou só o braço nos closes da tábua)
    if (comChef) {
      chef.g.visible = true;
      pose(pos, rot);
      chef.corpo.rotation.x = inclina;
      if (olhar) {
        const lp = chef.corpo.worldToLocal(new THREE.Vector3(...olhar));
        const hy = chef.cab.g.position.y;
        chef.cab.g.rotation.set(-0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6, Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
      } else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      if (depois) depois();
    }
    // placas (uma por vez)
    tela.janela(plTampa, t, T.tampa, B.s15 - 0.15, 0.5, 0.14, 0.72, plTampa.userData.larg, 0.3);
    tela.janela(plMexe, t, T.naoMexe - 0.3, B.s22 - 0.1, 0.5, 0.14, 0.8, plMexe.userData.larg, 0.3);
  }

  return { camera, atualizar, rotulos: [] };
}
