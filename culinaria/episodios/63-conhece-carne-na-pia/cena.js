// Culinária, linha D, Ep. 63: "Você conhece alguém que deixa a carne descongelando na pia?". 100% 3D.
// Base: culinaria/base/modelo-curiosidade-cena.js + a cozinha da base (pia em SX); ajudantes dos Eps. 59 e 61.
// Cozinha em x 0 (pia, fogão, micro-ondas, geladeira) e macros (M1 corte da carne x 300, M3 corte na água quente x 360).
// Áudio de 58,3 s: o fecho segue em silêncio, com a Cozinheira apontando a capa do Vol. 06, até ~61,5 s (render --ate=61.5).
// Regras: texto fixo no topo; legenda a 80% ("merda" sai "m*rda"); carne, prato e bandeja presos à mão até soltar;
// testa franzida no problema; bloco do aprendizado inteiro de uma vez.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, lerp, pop } from 'anim';
import { Nuvem } from './efeitos.js';
import { Cozinheira, cozinha, fogao, Frigideira, cronometro, xis, SX } from './modelos.js';
import { Tela, S, orb, roteiroCamera } from './calmo.js';
import { ceu, Relogio, salaMacro, geladeiraAberta } from './cenarios.js';
import {
  topoFixo, pilula, blocoAprendi, Vermelhas, capaApostila,
  Carne, bandeja, pratoFundo, microondas, balancaCozinha, bacia, corteCarne, poca, gotinha,
} from './pecas63.js';

export const config = {
  ceu: ['#fff3df', '#fff3df'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.55,
  luz: { hemi: 1.0, ceu: 0xfff4e6, chao: 0xb0a080, sol: 2.0, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.6, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['véspera', 'geladeira', 'micro-ondas', 'congelado', 'cinquenta', 'quatro', 'suco', 'quente', 'nunca', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    cara: q('Cara'), olha: q('Olha'), certo: q('O certo'), prato: q('num prato'), meio: q('Meio quilo'), esq: q('Esqueceu'), micro: q('Micro-ondas'),
    jaVai: q('e já vai'), ou: q('Ou cozinha'), cinq: q('uns cinquenta'), faz: q('E faz'), problema: q('O problema'), mas: q('mas a parte'),
    passou: q('Passou'), suco: q('O suco'), naoE: q('E não'), casca: q('A casca'), gel: q('Geladeira na'), naPia: q('Na pia'), como: q('Como descongelar'),
  };
  const FIM = 61.5;

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  // a cozinha da base tem uma geladeira fechada em x 2,82: some, e a aberta (com prateleiras) entra no lugar
  for (const o of coz.g.children) { const p = o.position; if (p.x > 2.4 && p.x < 3.3 && p.z > -0.75 && p.y < 2.1) o.visible = false; }
  const fg = fogao(); scene.add(fg.g);
  const gel = geladeiraAberta(); gel.position.set(2.82, 0, -0.62); scene.add(gel);
  const mo = microondas(); mo.g.position.set(1.45, 0.92, -0.72); scene.add(mo.g);
  const fri = new Frigideira(); fri.g.position.set(fg.bocas[3].x, fg.topoGrelha, fg.bocas[3].z); scene.add(fri.g); fg.setFogo?.(3, 1);
  const relP = new Relogio(0.16); relP.g.position.set(SX + 0.66, 1.32, -0.97); scene.add(relP.g);
  const BG = { coz: ceu('#fff3df', '#ffe2c4'), m: ceu('#eaf6ff', '#eaf6ff'), mq: ceu('#fff1e6', '#fff1e6') };

  // pia: bandeja com a carne congelada, poça de suco
  const PIA = [SX - 0.05, 0.866, -0.64];
  const band = bandeja(); scene.add(band);
  const carneP = new Carne(0.17, 0.04, 0.12); scene.add(carneP.g);
  const suco = poca(); suco.position.set(PIA[0] + 0.05, PIA[1] + 0.003, PIA[2] + 0.02); scene.add(suco);
  const pingos = [0, 1, 2].map(() => { const g = gotinha(0.008); g.material = g.material.clone(); g.material.color.set('#d96a72'); scene.add(g); return g; });

  // geladeira: prato fundo com a carne (na prateleira de baixo)
  const prato = pratoFundo(); scene.add(prato);
  const carneG = new Carne(0.14, 0.035, 0.1); scene.add(carneG.g);
  const PRAT_GEL = add3(gel.position.toArray(), [-0.2, 0.615, 0.17]);
  // balança (meio quilo)
  const bal = balancaCozinha('500 g'); bal.position.set(1.0, 0.92, -0.6); scene.add(bal);
  const carneB = new Carne(0.15, 0.04, 0.11); carneB.g.position.set(1.0, 0.97, -0.61); scene.add(carneB.g);
  const relB = new Relogio(0.14); relB.g.position.set(1.0, 1.25, -0.96); scene.add(relB.g);
  // micro-ondas e panela
  const carneM = new Carne(0.14, 0.035, 0.1); scene.add(carneM.g);
  const carneF = new Carne(0.14, 0.03, 0.1); scene.add(carneF.g);
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const crono = cronometro(); crono.g.position.set(0.72, 1.15, -0.85); crono.g.rotation.y = -0.3; scene.add(crono.g);
  // bacia de água quente
  const BAC = [-1.0, 0.92, -0.62];
  const bac = bacia(); bac.position.set(...BAC); scene.add(bac);
  const vaporB = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.75, ordem: 9 });
  const carneQ = new Carne(0.14, 0.035, 0.1); scene.add(carneQ.g);
  const X1 = xis(0.14); scene.add(X1);

  // macros
  const M1 = [300, 2, 0], M3 = [360, 2, 0];
  [[M1, '#eaf6ff'], [M3, '#fff1e6']].forEach(([p, c]) => { const s = salaMacro(c); s.position.set(...p); scene.add(s); });
  const corte1 = corteCarne(); corte1.position.set(M1[0], M1[1] - 0.65, M1[2]); scene.add(corte1);
  const corte3 = corteCarne(); corte3.position.set(M3[0], M3[1] - 0.65, M3[2]); scene.add(corte3);
  const aguaM3 = malha(new THREE.BoxGeometry(6, 2.2, 0.05), mat('#9fd8ff', { rugosidade: 0.05, opacidade: 0.35, depthWrite: false }), [M3[0], M3[1] - 0.2, M3[2] + 0.5]);
  aguaM3.castShadow = false; scene.add(aguaM3);
  const bolhas = new Nuvem(scene, 24, '#ffffff', { opacidade: 0.8, ordem: 9 });
  const bacs = new Vermelhas(scene, 8);
  for (let k = 0; k < 8; k++) bacs.m.setColorAt(k, new THREE.Color(k % 2 ? '#7ed957' : '#5fbf3a'));

  // ---------------------------------------------------------------- Cozinheira
  const chef = new Cozinheira(); scene.add(chef.g);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = topoFixo('CARNE DESCONGELANDO NA PIA'); scene.add(topo);
  const plOntem = pilula('ONTEM À NOITE', { fundo: '#ffffff', larg: 0.42 }); scene.add(plOntem);
  const plGel = pilula('NA VÉSPERA → GELADEIRA', { fundo: '#ffd23f', larg: 0.66 }); scene.add(plGel);
  const plAnvisa = pilula('ANVISA', { fundo: '#ffffff', larg: 0.24, alt: 0.07 }); scene.add(plAnvisa);
  const plDia = pilula('500 G ≈ 1 DIA', { fundo: '#ffd23f', larg: 0.44 }); scene.add(plDia);
  const plMicro = pilula('MICRO-ONDAS → PANELA NA HORA', { fundo: '#ffd23f', larg: 0.8 }); scene.add(plMicro);
  const plMais = pilula('DIRETO DO CONGELADO: +50% DE TEMPO', { fundo: '#ffd23f', larg: 0.86 }); scene.add(plMais);
  const plUSDA = pilula('USDA', { fundo: '#ffffff', larg: 0.2, alt: 0.07 }); scene.add(plUSDA);
  const pl4 = pilula('ACIMA DE 4 °C: MULTIPLICA', { fundo: '#ffd23f', larg: 0.7 }); scene.add(pl4);
  const plQuente = pilula('ÁGUA QUENTE? NÃO', { fundo: '#ff8a80', larg: 0.5 }); scene.add(plQuente);
  const bloco = blocoAprendi([
    ['VÉSPERA: GELADEIRA, PRATO FUNDO', '#1b1b1b'],
    ['ESQUECEU? MICRO-ONDAS E PANELA', '#1b1b1b'],
    ['OU DIRETO DO CONGELADO (+50%)', '#1b1b1b'],
    ['NA PIA OU EM ÁGUA QUENTE, NUNCA', '#e0261b'],
  ]);
  scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol06.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- planos
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.95), az + (o.gira ?? 1.5), el + 0.5, fov, ty, tx) };
  };
  const NA_PIA = [SX, 0, -0.06];
  const NA_GEL = [2.1, 0, -0.45];
  const NO_MO = [1.62, 0, -0.08];
  const NO_FOG = [0.36, 0, 0.0];
  const NA_BAC = [-1.0, 0, -0.06];
  const FRENTE = [SX + 0.1, 0, 0.12];
  const FECHO = [-0.6, 0, 0.6];
  const planos = [
    [0, 'pia', 'K', 'coz', P(0, add3(PIA, [0.03, 0.08, 0]), 1.0, 55, 42, { ty: 0.55, empurra: 0.92 })],
    [1.7, 'sai', 'K', 'coz', P(1.7, [SX + 0.7, 1.0, -0.3], 3.4, -8, 10, { ty: 0.5 })],
    [T.cara, 'relogio', 'K', 'coz', P(T.cara, [SX + 0.5, 1.12, -0.8], 1.45, -14, 14, { ty: 0.5 })],
    [T.olha - 0.2, 'cima', 'K', 'coz', P(T.olha - 0.2, add3(PIA, [0, 0.03, 0]), 0.55, 0, 82, { ty: 0.5, empurra: 0.85, gira: 0 })],
    [T.certo, 'geladeira', 'K', 'coz', P(T.certo, [2.55, 0.9, -0.4], 2.3, 4, 14, { ty: 0.52 })],
    [T.prato, 'pratoGel', 'K', 'coz', P(T.prato, add3(PRAT_GEL, [0, 0.05, 0]), 0.8, -10, 24, { ty: 0.55 })],
    [T.meio, 'balanca', 'K', 'coz', P(T.meio, [1.0, 1.08, -0.75], 1.05, 0, 14, { ty: 0.5 })],
    [T.esq, 'susto', 'K', 'coz', P(T.esq, add3(NO_MO, [0, 1.3, 0.05]), 1.0, 20, 2, { ty: 0.45 })],
    [T.micro, 'micro', 'K', 'coz', P(T.micro, [1.5, 1.05, -0.55], 1.7, 58, 12, { ty: 0.52 })],
    [T.jaVai, 'panela', 'K', 'coz', P(T.jaVai, add3(fri.g.position.toArray(), [0, 0.03, 0]), 0.75, 10, 38, { ty: 0.55 })],
    [T.ou, 'direto', 'K', 'coz', P(T.ou, [fg.bocas[3].x, 1.02, fg.bocas[3].z], 1.3, -40, 42, { ty: 0.5 })],
    [T.faz, 'ombros', 'K', 'coz', P(T.faz, add3(FRENTE, [0, 1.05, 0]), 2.3, 8, 6, { ty: 0.5 })],
    [T.problema, 'testa', 'K', 'coz', P(T.problema, add3(FRENTE, [0, 1.3, 0.05]), 0.9, 6, 2, { ty: 0.45 })],
    [T.problema + 1.2, 'm1', 'M1', 'm', P(T.problema + 1.2, add3(M1, [0, 0, 0]), 4.4, 0, 6, { ty: 0.5, empurra: 0.92 })],
    [T.passou, 'm2', 'M1', 'm', P(T.passou, add3(M1, [-1.1, 0.2, 0]), 2.2, 10, 6, { ty: 0.55 })],
    [T.suco, 'suco', 'K', 'coz', P(T.suco, add3(PIA, [0.03, 0.03, 0]), 0.85, 50, 45, { ty: 0.55 })],
    [T.naoE, 'bacia', 'K', 'coz', P(T.naoE, [-1.0, 1.08, -0.55], 1.5, 75, 30, { ty: 0.5 })],
    [T.casca, 'm3', 'M3', 'mq', P(T.casca, add3(M3, [0, 0, 0]), 4.4, 0, 6, { ty: 0.5, empurra: 0.92 })],
    [T.gel, 'fecho', 'K', 'coz', P(T.gel, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3 })],
    [T.como, 'apostila', 'K', 'coz', P(T.como, add3(FECHO, [0, 0.95, 0]), 3.0, 8, 4, { ty: 0.72, tx: 0.3, empurra: 0.97 })],
  ];
  const cam = roteiroCamera(planos.map((p) => p[4]));
  const planoEm = (t) => { let i = 0; while (i < planos.length - 1 && planos[i + 1][0] <= t) i++; return i; };

  const franze = () => { const c = chef.cab; chef.expressao('meh'); c.sobE.rotation.z = 0.22; c.sobD.rotation.z = -0.22; c.sobE.position.y = 0.19; c.sobD.position.y = 0.19; c.olhoE.scale.y = c.olhoD.scale.y = 0.8; };
  const colocar = (p, rot) => { chef.g.position.set(...p); chef.g.rotation.set(0, rot, 0); chef.andar(0, 0); chef.cab.g.rotation.set(0, 0, 0); chef.g.updateMatrixWorld(true); };
  /** Objeto preso entre as duas mãos (base no ponto do mundo `p`), com as mãos nas laterais. */
  const duasMaos = (obj, p, meia) => {
    obj.position.set(...p); obj.rotation.set(0, 0, 0);
    chef.maos({ a: { mundo: [p[0] - meia, p[1] + 0.02, p[2]] }, b: { mundo: [p[0] + meia, p[1] + 0.02, p[2]] } });
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = cam(t);
    tela.atualizar(c);
    const i = planoEm(t);
    const [cut, nome, cena, bg] = planos[i];
    scene.background = BG[bg];
    focarSombra(cena === 'K' ? [0.3, 0.8, -0.5] : [M1[0], 0.8, 0]);
    const u = t - cut;

    // tela
    tela.pin(topo, 0.5, 0.072, 0.9, topo.userData.larg, 0.4);
    tela.janela(plOntem, t, T.certo + 0.1, T.prato - 0.05, 0.5, 0.17, 0.42, plOntem.userData.larg, 0.4);
    tela.janela(plGel, t, T.certo + 1.4, T.meio - 0.05, 0.5, 0.235, 0.66, plGel.userData.larg, 0.4);
    tela.janela(plAnvisa, t, T.certo + 1.6, T.meio - 0.05, 0.5, 0.29, 0.24, plAnvisa.userData.larg, 0.4);
    tela.janela(plDia, t, T.meio + 0.4, T.esq - 0.05, 0.5, 0.2, 0.44, plDia.userData.larg, 0.4);
    tela.janela(plMicro, t, T.micro + 0.4, T.ou - 0.05, 0.5, 0.2, 0.8, plMicro.userData.larg, 0.4);
    tela.janela(plMais, t, T.cinq - 0.1, T.faz - 0.05, 0.5, 0.2, 0.86, plMais.userData.larg, 0.4);
    tela.janela(plUSDA, t, T.passou + 0.1, T.suco - 0.05, 0.5, 0.17, 0.2, plUSDA.userData.larg, 0.4);
    tela.janela(pl4, t, T.passou + 0.3, T.suco - 0.05, 0.5, 0.23, 0.7, pl4.userData.larg, 0.4);
    tela.janela(plQuente, t, T.naoE + 0.5, T.casca - 0.05, 0.5, 0.2, 0.5, plQuente.userData.larg, 0.4);
    const kb = t < T.gel ? 0 : t < T.como + 0.2 ? Math.min(1, pop(t, T.gel, 0.35)) : 1 - S(t, T.como + 0.2, T.como + 0.45);
    bloco.visible = kb > 0.002;
    if (bloco.visible) tela.pin(bloco, 0.56, 0.36, 0.86, bloco.userData.larg, 0.4, kb);
    const kc = t < T.como + 0.3 ? 0 : pop(t, T.como + 0.3, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.72, 0.42 + 0.006 * Math.sin(t * 2.5), 0.4, capa.userData.larg, 0.4, kc * (1 + 0.015 * Math.sin(t * 3.1)));

    // relógio da pia: gira rápido (horas passando) depois que ela sai
    relP.hora(t < T.cara ? 2 : 2 + 1.5 * (t - T.cara));
    // bandeja na pia (depois que ela solta) e a casca esquentando com o tempo
    const naPia = !(nome === 'pia' && u < 1.0);
    band.visible = naPia || nome === 'pia';
    carneP.g.visible = band.visible;
    if (naPia) { band.position.set(...PIA); band.rotation.set(0, 0.2, 0); carneP.g.position.set(PIA[0], PIA[1] + 0.008, PIA[2]); carneP.g.rotation.set(0, 0.2, 0); }
    const kAq = S(t, 2, 40);
    carneP.estado(1 - 0.7 * kAq, kAq * 0.8);
    // suco escorrendo (na cena do suco) e pingos
    const ks = nome === 'suco' ? S(u, 0.1, 2.2) : t > T.suco ? 1 : 0;
    suco.userData.set(ks, 0.15);
    pingos.forEach((g, k) => { const f = ((u * 0.9 + k / 3) % 1); g.visible = nome === 'suco'; g.position.set(PIA[0] + 0.09 + 0.01 * k, PIA[1] + 0.04 - 0.035 * f, PIA[2] + 0.02 + 0.03 * k); });

    // geladeira: prato com carne vai pra prateleira de baixo (cena da geladeira)
    prato.visible = carneG.g.visible = false;
    // balança e relógio do "meio quilo"
    relB.hora(nome === 'balanca' ? 24 * S(u, 0.2, 2.0) : 0);
    carneB.estado(nome === 'balanca' ? 1 - S(u, 0.4, 2.0) : 1);
    // micro-ondas
    carneM.g.visible = nome === 'micro' || nome === 'susto';
    mo.g.updateMatrixWorld(true);
    const pm = mo.g.localToWorld(new THREE.Vector3(...mo.prato));
    carneM.g.position.set(pm.x, pm.y, pm.z);
    carneM.estado(nome === 'micro' ? 1 - S(u, 1.0, 3.2) : 1);
    mo.set(nome === 'micro' && u > 0.9 ? 'DESCONG.' : '0:00');
    // panela: a carne que saiu do micro-ondas cozinhando; depois o bife congelado direto
    const fp = fri.g.position.toArray();
    carneF.g.visible = nome === 'panela' || nome === 'direto';
    vapor.set(add3(fp, [0, 0.05, 0]), nome === 'panela' ? 1 : nome === 'direto' ? S(u, 1.2, 2.0) : 0, t, { alt: 0.35, abertura: 0.06, vel: 0.5, tam: 0.03 });
    crono.g.visible = nome === 'direto';
    crono.set(nome === 'direto' && t > T.cinq ? '+50%' : '0:00', t > T.cinq);
    // bacia de água quente
    vaporB.set(add3(BAC, [0, 0.1, 0]), 1, t, { alt: 0.4, abertura: 0.08, vel: 0.45, tam: 0.035 });
    carneQ.g.visible = nome === 'bacia';
    const kx = nome === 'bacia' ? pop(t, T.naoE + 0.9, 0.3) : 0;
    X1.visible = kx > 0.01; X1.scale.setScalar(Math.max(0.001, kx)); X1.position.set(BAC[0], BAC[1] + 0.32, BAC[2] + 0.1); X1.quaternion.copy(tela.q);

    // macros
    const kCasca1 = cena === 'M1' ? S(t, T.mas, T.mas + 1.6) : 0;
    corte1.userData.set(Math.max(kCasca1, nome === 'm2' ? 1 : 0), 0);
    bacs.set(t, (k) => {
      if (nome !== 'm2') return null;
      const n = 2 ** Math.min(3, Math.floor(clamp((u - 0.3) / 0.7, 0, 3)));
      if (k >= n) return null;
      const a = (k / Math.max(1, n)) * Math.PI * 2;
      return [M1[0] - 1.3 + 0.22 * Math.cos(a) * Math.min(1, n / 2), M1[1] - 0.05 + 0.22 * Math.sin(a), M1[2] + 0.12, 0.12];
    });
    const m3 = cena === 'M3';
    corte3.userData.set(m3 ? 0.35 + 0.65 * S(u, 0.2, 1.5) : 0, 0);
    aguaM3.visible = m3;
    bolhas.set(add3(M3, [0, -0.9, 0.4]), m3 ? 1 : 0, t, { alt: 2.0, abertura: 1.6, vel: 0.5, tam: 0.12 });

    // ---------------- Cozinheira
    chef.g.visible = cena === 'K';
    chef.expressao('feliz');
    if (chef.g.visible) {
      switch (nome) {
        case 'pia': {
          colocar(NA_PIA, Math.PI);
          chef.cab.g.rotation.x = 0.35;
          const desce = S(u, 0, 0.9);
          const p = [PIA[0], lerp(PIA[1] + 0.16, PIA[1], desce), PIA[2]];
          if (u < 1.0) {
            band.position.set(...p); band.rotation.set(0, 0.2, 0);
            carneP.g.position.set(p[0], p[1] + 0.008, p[2]); carneP.g.rotation.set(0, 0.2, 0);
            chef.maos({ a: { mundo: [p[0] - 0.13, p[1] + 0.015, p[2] + 0.03] }, b: { mundo: [p[0] + 0.13, p[1] + 0.015, p[2] - 0.03] } });
          } else chef.maos({ a: { local: [-0.18, 0.8, 0.3] }, b: { local: [0.18, 0.8, 0.3] } });
          break;
        }
        case 'sai': {
          const k = S(u, 0.2, 2.0);
          chef.g.position.set(SX + 1.8 * k, 0, -0.06 + 0.25 * k);
          chef.g.rotation.set(0, k < 0.05 ? Math.PI : Math.PI / 2, 0);
          chef.andar(k > 0.02 && k < 0.98 ? t * 9 : 0, 0.5); chef.cab.g.rotation.set(0, 0, 0);
          chef.maos({});
          break;
        }
        case 'relogio': case 'cima': chef.g.visible = false; break;
        case 'geladeira': case 'pratoGel': {
          colocar(NA_GEL, Math.PI / 2);
          chef.cab.g.rotation.x = 0.3;
          const k = nome === 'geladeira' ? S(u, 0.6, 2.4) : 1;
          const ini = add3(gel.position.toArray(), [-0.3, 0.95, 0.47]);
          const p = [lerp(ini[0], PRAT_GEL[0], k), lerp(ini[1], PRAT_GEL[1], k), lerp(ini[2], PRAT_GEL[2], k)];
          prato.visible = carneG.g.visible = true;
          carneG.estado(1, 0);
          carneG.g.position.set(p[0], p[1] + 0.013, p[2]);
          if (nome === 'geladeira' && k < 0.999) { prato.position.set(...p); prato.rotation.set(0, 0, 0); chef.maos({ a: { mundo: [p[0] - 0.02, p[1] + 0.02, p[2] - 0.125] }, b: { mundo: [p[0] - 0.02, p[1] + 0.02, p[2] + 0.125] } }); }
          else { prato.position.set(...PRAT_GEL); carneG.g.position.set(PRAT_GEL[0], PRAT_GEL[1] + 0.013, PRAT_GEL[2]); chef.maos({ a: { local: [-0.18, 0.8, 0.3] }, b: { local: [0.18, 0.8, 0.3] } }); }
          break;
        }
        case 'balanca': chef.g.visible = false; break;
        case 'susto': colocar(NO_MO, 0); chef.expressao('susto'); chef.maos({ a: { local: [-0.16, 1.32, 0.26] }, b: { local: [0.16, 1.32, 0.26] } }); break;
        case 'micro': {
          colocar(NO_MO, Math.PI);
          chef.cab.g.rotation.x = 0.25;
          mo.g.updateMatrixWorld(true);
          const bt = mo.g.localToWorld(new THREE.Vector3(...mo.botao)).toArray();
          const k = S(u, 0.3, 0.8) * (1 - S(u, 1.3, 1.8));
          chef.maos({ qualquer: { mundo: [bt[0], bt[1], bt[2] + 0.12 * (1 - k)] } });
          break;
        }
        case 'panela': {
          chef.g.visible = false;
          carneF.estado(0.1, 0.2); carneF.g.position.set(fp[0], fp[1] + 0.012, fp[2]);
          break;
        }
        case 'direto': {
          colocar(NO_FOG, Math.PI);
          chef.cab.g.rotation.x = 0.3;
          const solta = 0.9, cai = clamp((u - solta) / 0.28);
          const alto = add3(fp, [0.02, 0.2, 0.02]);
          carneF.estado(1, 0);
          if (u < solta) { carneF.g.position.set(...alto); chef.maos({ qualquer: { mundo: add3(alto, [0.09, 0.02, 0]) } }); }
          else { carneF.g.position.set(alto[0], lerp(alto[1], fp[1] + 0.012, cai * cai), alto[2]); chef.maos({ qualquer: { mundo: add3(alto, [0.12, 0.08, 0.08]) } }); }
          break;
        }
        case 'ombros': {
          colocar(FRENTE, 0);
          const k = S(u, 0.2, 0.7) * (1 - S(u, 3.0, 3.6));
          chef.maos({ a: { local: [-0.36, 0.78 + 0.22 * k, 0.22] }, b: { local: [0.36, 0.78 + 0.22 * k, 0.22] } });
          chef.cab.g.rotation.z = 0.12 * k;
          break;
        }
        case 'testa': colocar(FRENTE, 0); franze(); chef.maos({}); break;
        case 'suco': chef.g.visible = false; break;
        case 'bacia': {
          colocar(NA_BAC, Math.PI);
          chef.cab.g.rotation.x = 0.35;
          const desce = S(u, 0.2, 0.8) * (1 - S(u, 1.0, 1.6));
          const p = add3(BAC, [0, 0.3 - 0.12 * desce, 0.05]);
          carneQ.estado(1, 0);
          carneQ.g.position.set(...p);
          chef.maos({ a: { mundo: [p[0] - 0.09, p[1] + 0.02, p[2]] }, b: { mundo: [p[0] + 0.09, p[1] + 0.02, p[2]] } });
          if (u > 1.0) franze();
          break;
        }
        case 'fecho': colocar(FECHO, 0.25); chef.maos({ b: { local: [0.5, 1.22, 0.22] } }); break;
        case 'apostila': {
          colocar(FECHO, 0.25);
          chef.maos({ a: { local: [-0.36 + 0.07 * Math.sin(u * 8), 1.42, 0.16] }, b: { local: [0.52, 1.18 + 0.02 * Math.sin(u * 3), 0.22] } });
          chef.cab.g.rotation.z = 0.06 * Math.sin(u * 2.2);
          break;
        }
        default: colocar(FRENTE, 0);
      }
    }
  }

  const rotulos = [
    { texto: 'Prateleira de baixo', de: T.prato + 0.2, ate: T.meio - 0.1, alvo: add3(PRAT_GEL, [0, 0.1, 0]) },
    { texto: 'Meio congelado', de: T.problema + 1.5, ate: T.passou - 0.1, alvo: [M1[0], M1[1] + 0.05, M1[2] + 0.1], deslocY: 0 },
    { texto: 'Fora esquenta', de: T.mas + 0.2, ate: T.passou - 0.1, alvo: [M1[0] - 1.35, M1[1] + 0.45, M1[2] + 0.1] },
    { texto: 'Suco', de: T.suco + 0.6, ate: T.naoE - 0.1, alvo: add3(PIA, [0.08, 0.02, 0.03]) },
    { texto: 'Meio duro', de: T.casca + 1.0, ate: T.gel - 0.1, alvo: [M3[0], M3[1] + 0.05, M3[2] + 0.1], deslocY: 0 },
  ];

  return { camera: cam, atualizar, rotulos };
}
