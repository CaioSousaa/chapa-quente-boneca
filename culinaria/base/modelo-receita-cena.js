// Culinária, Ep. 53: pipoca de panela (semana decisiva, linha A, vídeo nº 4). Vídeo 100% 3D.
// Panela ALTA em corte, com tampa de vidro que veda. Escada do erro: óleo demais (um dedo de óleo, pipoca
// mole, SEM fundo queimado); abrir a tampa no estouro (placa NÃO ABRA NO ESTOURO com X; pipoca e óleo voam
// longe dela, que se protege). O jeito certo: óleo frio, uma
// colher, três grãos, tampa (placa TAMPA ANTES DE ESTOURAR), os três estouram, meia xícara de uma vez e a tampa
// DESCE logo, estoura tudo junto, sacode segurando a tampa, cabo pra dentro, água longe (X), espaçou e tira do
// fogo, abre com o rosto longe, sal no fim, queimadura, piruá, o grão como panelinha de pressão, parabéns.
// Observação: a frase dos 180 °C foi cortada do áudio (pedido do BOSS, 13/11: o dado é do grão, não do óleo);
// o áudio não tem "Um real e pouco a panela". Sem cena de termômetro.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { Confete, Jato, Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis } from './modelos.js';
import { InsetChef } from './inset.js';
import { Tela, placaLinhas, linhasEm, S, janela, mix3, orb, roteiroCamera, Fio } from './calmo.js';
import { Queda as QuedaB } from './bisteca.js';
import * as AC from './acoes.js';
import { JarraAgua, xicara } from './pecas49.js';
import { PanelaAlta, Pipocas, GraoGrande, TermometroOleo, escumadeira, pano, tigelaPipoca, montePipoca, GEO_PIPOCA, GEO_GRAO } from './pecas53.js';

export const config = {
  ceu: ['#ffe2b8', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4.5, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.575,
  destaques: ['truque', 'demais', 'murcha', 'espiar', 'voar', 'frio', 'fundo', 'três', 'ponto', 'tudo', 'novo', 'junto', 'tampa', 'dentro', 'água', 'espaçou', 'longe', 'fim', 'piruá', 'pressão', 'furo', 'parabéns'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Pipocas e gotas de óleo voando para fora da panela (câmera lenta: fator `lento`). */
class Voo {
  constructor(cena, n, geo, material, tam) {
    this.n = n; this.tam = tam;
    this.m = new THREE.InstancedMesh(geo, material, n); this.m.castShadow = false; this.m.frustumCulled = false;
    cena.add(this.m);
    this.p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + Math.sin(i * 7.1) * 0.6; return { a, v: 1.2 + 0.8 * Math.abs(Math.sin(i * 3.7)), up: 1.6 + 1.2 * Math.abs(Math.cos(i * 2.3)), t0: (i % 9) * 0.12 }; });
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler();
  }
  set(t, t0, origem, lento = 0.5, vis = 1) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i];
      const u = (t - t0 - p.t0) * lento;
      if (vis < 0.01 || u < 0 || u > 1.4) { this.M.makeScale(0, 0, 0); this.m.setMatrixAt(i, this.M); continue; }
      const x = origem[0] + Math.cos(p.a) * p.v * u, z = origem[2] + Math.sin(p.a) * p.v * u * 0.7 + 0.35 * u;
      const y = origem[1] + p.up * u - 4.9 * u * u;
      this.E.set(u * 9 + i, u * 7, 0); this.Q.setFromEuler(this.E);
      this.M.compose(new THREE.Vector3(x, Math.max(0.02, y), z), this.Q, new THREE.Vector3(this.tam, this.tam, this.tam));
      this.m.setMatrixAt(i, this.M);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

export function montar(ctx) {
  const insRef = { ins: null };
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([-0.5, 0.95, -0.5]);
  {
    const r = palco.renderer, gl = r.getContext(), px = new Uint8Array(4), render0 = r.render.bind(r);
    r.render = (s, c) => { render0(s, c); if (s === scene && insRef.ins) insRef.ins.desenhar(r); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    truque: q('truque'), mas: q('Mas tu'), demais: q('demais'), pipoca: q('A pipoca'), murcha: q('murcha'), sem: q('Sem crocância'),
    ai: q('Aí tu'), tampa1: q('tampa pra'), pode: q('Pode voar'),
    jeito: q('O jeito'), frio: q('frio'), uma: q('Uma colher'), cobrindo: q('cobrindo'), eTres: q('E três'), soTres: q('só três'),
    tampaE: q('Tampa e'), estourarem: q('estourarem'), estouraram: q('Estouraram'), ponto: q('ponto'), entra: q('Entra'), tudo: q('tudo de'),
    tampaN: q('Tampa de novo'), antes: q('antes do'), assim: q('Assim'), queimarem: q('queimarem'), sacode: q('Sacode'),
    cabo: q('Cabo'), panoW: q('pano seco'), naoSai: q('não sai'), nada: q('Nada de água'), aguaW: q('água perto'),
    espacou: q('O estouro espaçou'), tira: q('Tira do'), abre: q('Abre a tampa'), longe: q('longe'), agora: q('Agora o sal'),
    queimou: q('Queimou'), sobrou: q('Sobrou'), emGeral: q('Em geral'), cada: q('Cada grão'), estoura: q('Estoura com'),
    nove: q('nove'), seA: q('Se a casca'), furo: q('furo'), escapa: q('escapa'), parabens: q('Parabéns'),
  };
  const B = {
    h2: 1.35, mas: T.mas - 0.12, pipoca: T.pipoca - 0.2, sem: T.sem - 0.1, ai: T.ai - 0.2, pode: T.pode - 0.25,
    jeito: T.jeito - 0.15, uma: T.uma - 0.15, eTres: T.eTres - 0.2, tampaE: T.tampaE - 0.25, estouraram: T.estouraram - 0.25,
    entra: T.entra - 0.25, tampaN: T.tampaN - 0.2, assim: T.assim - 0.2, sacode: T.sacode - 0.3, cabo: T.cabo - 0.15,
    nada: T.nada - 0.25, espacou: T.espacou - 0.1, abre: T.abre - 0.12, agora: T.agora - 0.25, queimou: T.queimou - 0.15,
    sobrou: T.sobrou - 0.15, shrug: T.emGeral - 0.2, cada: T.cada - 0.2, estoura: T.estoura - 0.2, seA: T.seA - 0.2, parabens: T.parabens - 0.2,
  };

  // ---------------------------------------------------------------- mundo
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); chef.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(chef.g);
  insRef.ins = new InsetChef(palco, Cozinheira);
  const TOPO = 0.92;
  const SA = [-1.05, TOPO, -0.53];
  const PZ = [-0.3, fg.topoGrelha, -0.47];
  const BICO = coz.bicoTorneira ?? [-2.0, 1.165, -0.68];
  const pan = new PanelaAlta(); scene.add(pan.g, pan.tampa);
  const BASE = [PZ[0], PZ[1] + pan.fundo, PZ[2]];
  const TETO = pan.H + pan.alturaTampa - 0.01;
  const TAMPA_FORA = [-0.6, fg.topoGrelha + 0.004, -0.5];
  const pip = new Pipocas(scene, 90, 3);
  const garr = AC.garrafaOleo(); scene.add(garr);
  const esc = escumadeira(); scene.add(esc.g);
  const pipMurcha = montePipoca(10, 0.03, 5); pipMurcha.material.color.set('#e9c766'); scene.add(pipMurcha);
  const umaPip = malha(GEO_PIPOCA, mat('#ecc964', { rugosidade: 0.25, flatShading: true })); scene.add(umaPip);
  const term = new TermometroOleo(); scene.add(term.g);
  const colG = AC.colherSopa(); colG.scale.setScalar(1.4); scene.add(colG);
  const xic = xicara('#f2a91c'); xic.g.scale.setScalar(1.35); scene.add(xic.g);
  const panoP = pano(); scene.add(panoP);
  const jar = new JarraAgua(); jar.g.scale.setScalar(0.85); scene.add(jar.g);
  const tig = tigelaPipoca(); scene.add(tig);
  const monte = montePipoca(110, 0.11, 8); scene.add(monte);
  const piruas = new THREE.InstancedMesh(GEO_GRAO, mat('#c98a20', { rugosidade: 0.35 }), 3); scene.add(piruas);
  const queimados = new THREE.InstancedMesh(GEO_GRAO, mat('#3a2410', { rugosidade: 0.6 }), 10); scene.add(queimados);
  const grao = new GraoGrande(scene); grao.g.position.set(0, 1.3, 1.6);
  const umaVoa = malha(GEO_PIPOCA, mat('#fffaf0', { rugosidade: 0.85, flatShading: true })); scene.add(umaVoa);
  const X1 = xis(0.12); scene.add(X1);
  const conf = new Confete(scene, 130);
  {
    const M = new THREE.Matrix4();
    for (let i = 0; i < 3; i++) piruas.setMatrixAt(i, M.compose(new THREE.Vector3(-0.03 + i * 0.03, 0.012, (i % 2) * 0.02), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, 0)), new THREE.Vector3(0.009, 0.009, 0.009)));
    for (let i = 0; i < 10; i++) queimados.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(i * 2.4) * 0.04 * Math.sqrt(i / 10), 0.004, Math.sin(i * 2.4) * 0.04 * Math.sqrt(i / 10)), new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 1.3, 0)), new THREE.Vector3(0.0055, 0.0055, 0.0055)));
  }

  // partículas
  const fioOleo = new Fio(scene, '#f2c43a', { opacidade: 0.9 });
  const pingos = new QuedaB(scene, new THREE.IcosahedronGeometry(1, 0), mat('#f2c43a', { rugosidade: 0.1 }), 12, { tam: 0.004, jit: 0.02, ficam: false });
  const graosCaem = new QuedaB(scene, GEO_GRAO, mat('#f2a91c', { rugosidade: 0.35 }), 3, { tam: 0.0045, jit: 0.02, ficam: false });
  const graosXic = new QuedaB(scene, GEO_GRAO, mat('#f2a91c', { rugosidade: 0.35 }), 50, { tam: 0.0045, jit: 0.06, ficam: false });
  const sal = new QuedaB(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 70, { tam: 0.003, jit: 0.07 });
  const vooPip = new Voo(scene, 26, GEO_PIPOCA, mat('#fffaf0', { rugosidade: 0.85, flatShading: true }), 0.022);
  const vooOleo = new Voo(scene, 20, new THREE.IcosahedronGeometry(1, 0), mat('#f2c43a', { rugosidade: 0.1, emissivo: '#5a3a00', brilho: 0.3 }), 0.01);
  const vapor = new Nuvem(scene, 22, '#ffffff', { opacidade: 0.72, ordem: 9 });
  const fumaca = new Nuvem(scene, 16, '#8a8f96', { opacidade: 0.7 });
  const agua = new Jato(scene, '#9fd8f5');

  // ---------------------------------------------------------------- cozinheira e placas
  const CHF = [-0.7, 0, -0.05];
  const CHB = [-0.6, 0, -0.06];
  const CHP = [BICO[0] + 0.05, 0, -0.08];
  const rotPara = (de, alvo) => Math.atan2(alvo[0] - de[0], alvo[2] - de[2]);
  const V = new THREE.Vector3();
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pose = (pos, rot) => { chef.g.position.set(...pos); chef.g.rotation.y = rot; chef.g.updateMatrixWorld(true); chef.andar(0, 0); };
  const tela = new Tela(W, H);
  const plNao = placaLinhas(['NÃO ABRA NO ESTOURO'], { vermelha: true, borda: '#ff3b2f', corFaixa: '#ffd9d4', faixa: false, larg: 0.72, lh: 0.11, fonte: 0.6 });
  const plTampa = placaLinhas(['TAMPA ANTES DE ESTOURAR'], { faixa: false, larg: 0.78, lh: 0.11, fonte: 0.58 });
  scene.add(plNao, plTampa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, ty = 0.45, voo = 0, empurra = 0.95) => ({ t, voo, de: orb(W, H, suj, d, az, el, 40, ty), ate: orb(W, H, suj, d * empurra, az + 2, el + 1, 40, ty) });
  const PZc = add3(PZ, [0, 0.11, 0.02]);
  const cam = roteiroCamera([
    P(0, add3(PZ, [0, 0.11, 0]), 0.56, 14, 8, 0.45),
    P(B.h2, add3(PZ, [0, 0.07, 0]), 0.46, 26, 36, 0.45),
    P(B.mas, add3(PZ, [-0.04, 0.17, 0]), 0.95, 30, 18, 0.45),
    P(B.pipoca, add3(PZ, [0, 0.1, 0.02]), 0.55, 18, 30, 0.45),
    P(B.sem, add3(SA, [0.04, 0.2, 0.14]), 0.28, -50, 12, 0.45),
    P(B.ai, add3(PZ, [0, 0.16, 0]), 0.8, 30, 16, 0.5),
    P(B.pode, [-1.02, 1.12, -0.15], 3.5, 2, 8, 0.5),
    P(B.jeito, [-0.36, 1.04, -0.48], 1.1, 16, 18, 0.48),
    P(B.uma, add3(PZ, [0, 0.09, 0]), 0.72, 14, 24, 0.55),
    P(B.eTres, add3(PZ, [0, 0.05, 0]), 0.46, 40, 30, 0.45),
    P(B.tampaE, PZc, 0.72, 22, 16, 0.42),
    P(B.estouraram, add3(PZ, [0, 0.1, 0]), 0.55, 14, 10, 0.45),
    P(B.entra, add3(PZ, [0, 0.14, 0]), 0.72, 30, 30, 0.45),
    P(B.tampaN, PZc, 0.72, 22, 16, 0.42),
    P(B.assim, add3(PZ, [0, 0.1, 0]), 0.6, 14, 10, 0.45),
    P(B.sacode, [-0.6, 1.22, -0.25], 3.3, 48, 10, 0.52),
    P(B.cabo, add3(PZ, [-0.1, 0.12, 0.02]), 0.9, 55, 32, 0.45),
    P(B.nada, [-0.04, 1.06, -0.47], 1.1, -28, 18, 0.45),
    P(B.espacou, [-0.38, 1.0, -0.38], 1.15, 36, 20, 0.5),
    P(B.abre, [-0.45, 1.38, -0.3], 2.7, 76, 8, 0.5),
    P(B.agora, add3(SA, [0, 0.12, 0]), 0.68, -30, 48, 0.5),
    P(B.queimou, [BICO[0], 1.05, -0.62], 0.8, -72, 14, 0.45),
    P(B.sobrou, add3(SA, [0, 0.05, 0]), 0.5, -20, 58, 0.45),
    P(B.shrug, [-0.8, 1.3, -0.06], 3.2, 8, 6, 0.5),
    P(B.cada, add3(grao.g.position.toArray(), [0, 0.0, 0]), 0.62, 0, 4, 0.48),
    P(B.parabens, [-0.8, 1.36, -0.05], 3.4, 10, 6, 0.5),
  ]);
  const camera = (t) => cam(t);

  const so = (o, v) => { o.visible = v; };
  const todos = [garr, esc.g, pipMurcha, umaPip, term.g, colG, xic.g, panoP, jar.g, tig, monte, piruas, queimados, grao.g, umaVoa, X1];
  const xisEm = (p, k, esc2 = 1) => { so(X1, k > 0.01); X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * esc2)); };
  // tempos de estouro
  const tres = (a, b, c) => (i) => (i === 0 ? a : i === 1 ? b : i === 2 ? c : 1e9);
  const espalhado = (t0, t1, n0 = 3, extra = null) => (i) => (i < n0 && extra ? extra(i) : t0 + (t1 - t0) * (((i * 0.618) % 1) * 0.7 + (i / 90) * 0.3));

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    fioOleo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    pingos.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); graosCaem.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); graosXic.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); sal.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]);
    vooPip.set(t, 1e9, [0, 0, 0]); vooOleo.set(t, 1e9, [0, 0, 0]);
    vapor.set([0, 0, 0], 0, t); fumaca.set([0, 0, 0], 0, t);
    agua.set([0, 0, 0], [0, 0, 0], 0.01, 0, t);
    conf.set([0, 0, 0], 1e9, t);
    chef.cab.g.visible = true;
    chef.expressao('feliz');
    let ma = null, mb = null, qq = null;
    let pos = CHF, rot = rotPara(CHF, PZ);
    pan.g.position.set(...PZ); pan.g.rotation.set(0, 0, 0); pan.cabo.rotation.set(0, 0.5, 0);
    pan.tampa.position.set(...add3(PZ, pan.tampaNoLugar())); pan.tampa.rotation.set(0, 0, 0);
    let tampa = true; // tampa no lugar
    let oleo = 0.004;
    let pipE = { base: BASE, R: pan.rIn - 0.01, vis: 0, teto: TETO, chia: false };
    const grauVis = (o) => so(o, true);

    if (t < B.mas) {
      // ================================================== GANCHO: três grãos estouram e batem na tampa (sem rosto)
      chef.cab.g.visible = false;
      fg.setFogo(0, 0.5, t);
      pipE = { ...pipE, vis: 3, tp: tres(0.25, 0.95, 1.75), chia: true, monte: 0.01 };
    } else if (t < B.ai) {
      // ================================================== ERRO 1: óleo demais; pipoca encharcada e murcha
      fg.setFogo(0, 0.4, t);
      if (t < B.pipoca) {
        tampa = false;
        so(garr, true);
        const vira = S(t, T.mas - 0.1, T.mas + 0.3) * (1 - S(t, B.pipoca - 0.3, B.pipoca));
        const pg = add3(PZ, [-0.16, 0.32, 0.0]);
        garr.position.set(...pg); garr.rotation.set(0, Math.PI, -1.9 * vira);
        qq = { mundo: local(garr, [0, 0.12, 0]) };
        const sobe = S(t, T.mas + 0.2, B.pipoca - 0.2);
        oleo = 0.004 + 0.03 * sobe;
        fioOleo.set(t, T.mas + 0.25, B.pipoca - 0.25, () => local(garr, garr.userData.bico ?? [0, 0.25, 0]), add3(BASE, [0, oleo, 0]), 0.006);
      } else if (t < B.sem) {
        // pipoca boiando no óleo, mole; a escumadeira levanta e ela pinga
        tampa = false;
        oleo = 0.034;
        pipE = { ...pipE, vis: 40, tp: () => -10, murcha: 1, boia: oleo, monte: 0.02 };
        so(esc.g, true); so(pipMurcha, true);
        const sobe = S(t, T.pipoca + 0.3, T.murcha + 0.2);
        const pe = add3(BASE, [0.0, oleo + 0.004 + 0.13 * sobe, 0.0]);
        esc.g.position.set(...pe); esc.g.rotation.set(0, Math.PI, 0);
        pipMurcha.position.set(...add3(pe, [0, 0.004, 0]));
        qq = { mundo: local(esc.g, esc.pega) };
        pingos.set(t, T.murcha - 0.3, B.sem, add3(pe, [0, -0.002, 0]), add3(BASE, [0, oleo, 0]), 0.25);
      } else {
        // aperta uma pipoca entre os dedos: amassa sem estalar
        pos = CHB; rot = rotPara(CHB, SA);
        so(umaPip, true);
        const pm = add3(SA, [0.06, 0.2, 0.12]);
        const ap = S(t, T.sem + 0.3, T.sem + 1.0);
        umaPip.position.set(...add3(pm, [-0.025, 0.0, 0.03])); umaPip.scale.set(0.03 * (1 + 0.3 * ap), 0.03 * (1 - 0.6 * ap), 0.03 * (1 + 0.3 * ap));
        qq = { mundo: add3(pm, [0.025, 0.005 - 0.006 * ap, -0.01]) };
        pingos.set(t, T.sem + 0.5, B.ai, add3(pm, [-0.02, -0.01, 0.02]), add3(SA, [0.04, 0.0, 0.14]), 0.35);
        chef.expressao('meh');
      }
    } else if (t < B.jeito) {
      // ================================================== ERRO 2: abriu a tampa no estouro; voa pipoca e óleo
      fg.setFogo(0, 0.5, t);
      if (t < B.pode) {
        pipE = { ...pipE, vis: 70, tp: espalhado(T.ai - 0.6, T.ai + 3.0), monte: 0.04 };
        const k = S(t, T.tampa1 - 0.15, T.tampa1 + 0.35);
        pan.tampa.position.set(...add3(PZ, add3(pan.tampaNoLugar(), [-0.05 * k, 0.1 * k, 0.04 * k])));
        pan.tampa.rotation.set(0, 0, 0.5 * k);
        qq = { mundo: local(pan.tampa, pan.pegaTampa) };
        vooPip.set(t, T.tampa1 + 0.3, add3(PZ, [0, pan.H, 0]), 0.5, 1);
        vooOleo.set(t, T.tampa1 + 0.3, add3(PZ, [0, pan.H, 0]), 0.5, 1);
        xisEm(add3(PZ, [0.12, 0.34, 0.06]), S(t, T.ai + 0.3, T.ai + 0.6), 0.9);
      } else {
        // câmera lenta: pipoca e óleo voam longe; ela se protege atrás da tampa, longe
        tampa = false;
        pipE = { ...pipE, vis: 70, tp: espalhado(T.ai - 0.6, T.ai + 3.0), monte: 0.04 };
        vooPip.set(t, B.pode - 0.2, add3(PZ, [0, pan.H, 0]), 0.5, 1);
        vooOleo.set(t, B.pode - 0.2, add3(PZ, [0, pan.H, 0]), 0.5, 1);
        pos = [-1.45, 0, 0.15]; rot = 0.6;
        pose(pos, rot);
        const pt = local(chef.corpo, [0.0, 1.22, 0.32]);
        pan.tampa.position.set(...pt); pan.tampa.rotation.set(Math.PI / 2 - 0.2, rot, 0);
        ma = { mundo: add3(pt, [-0.06, -0.06, 0]) }; mb = { mundo: add3(pt, [0.06, -0.06, 0]) };
        chef.expressao('susto');
      }
    } else if (t < B.assim) {
      // ================================================== O JEITO CERTO
      if (t < B.uma) {
        // panela alta, fria e limpa; a tampa que veda ao lado
        tampa = false; oleo = 0;
        pos = [-1.25, 0, 0.25]; rot = rotPara(pos, PZ);
        pan.tampa.position.set(...TAMPA_FORA); pan.tampa.rotation.set(0, 0, 0);
      } else if (t < B.eTres) {
        // uma colher de óleo; a panela inclina até cobrir o fundo (ela à direita do fogão: o braço não cobre a panela)
        tampa = false;
        pan.tampa.position.set(...TAMPA_FORA);
        so(colG, true);
        const vira = S(t, T.uma - 0.05, T.uma + 0.35) * (1 - S(t, T.cobrindo - 0.2, T.cobrindo + 0.1));
        const pc = add3(PZ, [-0.02, 0.33, -0.02]);
        colG.position.set(...pc); colG.rotation.set(0.2, 0, -1.3 - 0.5 * vira);
        if (t < T.cobrindo + 0.1) qq = { mundo: local(colG, [0, 0.13, 0]) };
        fioOleo.set(t, T.uma + 0.25, T.cobrindo - 0.15, () => local(colG, [0, 0.0, 0]), add3(BASE, [0, 0.002, 0]), 0.004);
        const inc = Math.sin((t - T.cobrindo) * 7) * janela(t, T.cobrindo - 0.1, B.eTres + 0.1, 0.2);
        pan.g.rotation.set(0.08 * inc, 0, 0.1 * inc);
        if (t > T.cobrindo) qq = { mundo: local(pan.cabo, [-0.17, 0, 0]) };
        oleo = 0.004 * S(t, T.uma + 0.3, T.cobrindo);
      } else if (t < B.tampaE) {
        // três grãos, um de cada vez
        tampa = false; oleo = 0.004;
        pan.tampa.position.set(...TAMPA_FORA);
        fg.setFogo(0, 0.5, t);
        const tq = [T.eTres + 0.2, T.eTres + 0.9, T.soTres - 0.05];
        const pm = add3(PZ, [0.01, 0.26, 0.0]);
        qq = { mundo: add3(pm, [0.02, 0.02, 0]) };
        graosCaem.set(t, tq[0] - 0.05, tq[2] + 0.1, pm, add3(BASE, [0, 0.004, 0]), 0.35);
        const caiu = tq.filter((x) => t > x + 0.35).length;
        pipE = { ...pipE, vis: caiu, chia: true };
      } else if (t < B.estouraram) {
        // a tampa desce firme; placa TAMPA ANTES DE ESTOURAR
        fg.setFogo(0, 0.5, t); oleo = 0.004;
        const desce = S(t, T.tampaE - 0.15, T.tampaE + 0.35);
        pan.tampa.position.set(...mix3(TAMPA_FORA, add3(PZ, pan.tampaNoLugar()), desce).map((v, i) => (i === 1 ? v + 0.12 * Math.sin(Math.PI * desce) : v)));
        if (desce < 0.99) qq = { mundo: local(pan.tampa, pan.pegaTampa) };
        pipE = { ...pipE, vis: 3, chia: true };
      } else if (t < B.entra) {
        // câmera lenta: os três estouram em sequência e batem na tampa
        fg.setFogo(0, 0.5, t); oleo = 0.004;
        pipE = { ...pipE, vis: 3, tp: tres(T.estouraram + 0.1, T.estouraram + 0.75, T.ponto - 0.6), chia: true, monte: 0.01 };
      } else if (t < B.tampaN) {
        // a tampa abre de lado (longe do rosto); meia xícara de milho de uma vez, numa camada só
        fg.setFogo(0, 0.5, t); oleo = 0.004;
        const abre = S(t, B.entra, B.entra + 0.4);
        pan.tampa.position.set(...add3(PZ, add3(pan.tampaNoLugar(), [-0.2 * abre, 0.06 * abre, -0.04 * abre]))); pan.tampa.rotation.set(0, 0, 0.5 * abre);
        so(xic.g, true);
        const vira = S(t, T.entra, T.entra + 0.35) * (1 - S(t, T.tudo + 0.5, T.tudo + 0.8));
        const px = add3(PZ, [-0.1, 0.3, 0.0]);
        xic.g.position.set(...px); xic.g.rotation.set(0, Math.PI, -1.9 * vira); xic.enche(1 - S(t, T.entra + 0.2, T.tudo + 0.5));
        qq = { mundo: local(xic.g, xic.alca) };
        graosXic.set(t, T.entra + 0.25, T.tudo + 0.5, local(xic.g, xic.bico), add3(BASE, [0, 0.004, 0]), 0.3);
        const n = 3 + Math.floor(70 * S(t, T.entra + 0.4, T.tudo + 0.7));
        pipE = { ...pipE, vis: n, tp: tres(-10, -10, -10), monte: 0.01 };
      } else {
        // a tampa desce firme logo depois do milho, antes de qualquer estouro
        fg.setFogo(0, 0.5, t); oleo = 0.004;
        const desce = S(t, T.tampaN - 0.1, T.tampaN + 0.4);
        pan.tampa.position.set(...add3(PZ, add3(pan.tampaNoLugar(), [-0.2 * (1 - desce), 0.06 * (1 - desce), -0.04 * (1 - desce)]))); pan.tampa.rotation.set(0, 0, 0.5 * (1 - desce));
        if (desce < 0.99) qq = { mundo: local(pan.tampa, pan.pegaTampa) };
        pipE = { ...pipE, vis: 73, tp: tres(-10, -10, -10), chia: true, monte: 0.01 };
      }
    } else if (t < B.agora) {
      // ================================================== estoura junto; sacode; cabo pra dentro; água longe; espaçou; abre longe do rosto
      fg.setFogo(0, 0.5, t);
      const estouro = (i) => (i < 3 ? -10 : T.assim - 0.05 + 1.9 * (((i * 0.618) % 1) * 0.8 + (i / 90) * 0.2));
      pipE = { ...pipE, vis: 73, tp: estouro, monte: 0.05 + 0.08 * S(t, T.assim, T.assim + 2.0) };
      if (t < B.sacode) {
        if (t > T.queimarem - 0.3) {
          // flash: grãos queimados, com X
          tampa = false; pipE.vis = 0; oleo = 0.003;
          so(queimados, true); queimados.position.set(...add3(BASE, [0, 0.0, 0]));
          fumaca.set(add3(BASE, [0, 0.02, 0]), 0.8, t, { alt: 0.25, abertura: 0.05, vel: 0.5, tam: 0.02 });
          xisEm(add3(PZ, [0.0, 0.17, 0.06]), S(t, T.queimarem - 0.1, T.queimarem + 0.2), 0.8);
        }
      } else if (t < B.cabo) {
        // sacode segurando a tampa, com pano seco
        pipE.monte = 0.13;
        const sac = 0.025 * Math.sin((t - T.sacode) * 16) * janela(t, T.sacode, B.cabo - 0.2, 0.2);
        pan.g.position.set(...add3(PZ, [sac, 0, 0]));
        pan.tampa.position.set(...add3(PZ, add3(pan.tampaNoLugar(), [sac, 0, 0])));
        pipE.base = add3(BASE, [sac, 0, 0]);
        so(panoP, true);
        const pt = local(pan.tampa, pan.pegaTampa);
        panoP.position.set(...add3(pt, [0, 0.005, 0]));
        ma = { mundo: add3(pt, [0, 0.01, 0]) };
        mb = { mundo: local(pan.cabo, [-0.17, 0, 0]) };
      } else if (t < B.nada) {
        pipE.monte = 0.13;
        if (t < T.naoSai - 0.2) {
          // cabo pra dentro; pano seco na bancada
          const vira = S(t, T.cabo, T.cabo + 0.6);
          pan.cabo.rotation.set(0, 0.5 + 1.4 * vira, 0);
          if (vira < 0.99) qq = { mundo: local(pan.cabo, [-0.17, 0, 0]) };
          so(panoP, true); panoP.position.set(-0.82, TOPO + 0.006, -0.5); panoP.rotation.set(0, 0.3, 0);
        } else {
          // flash: panela sozinha soltando fumaça, com X
          pos = [-1.6, 0, 0.5]; rot = 0.4;
          pan.cabo.rotation.set(0, 1.9, 0);
          fumaca.set(add3(PZ, [0, pan.H + 0.04, 0]), 1, t, { alt: 0.45, abertura: 0.06, vel: 0.5, tam: 0.04 });
          xisEm(add3(PZ, [0.12, 0.34, 0.06]), S(t, T.naoSai, T.naoSai + 0.3), 0.9);
        }
      } else if (t < B.espacou) {
        // água longe do óleo, com X
        pan.cabo.rotation.set(0, 1.9, 0);
        pipE.monte = 0.13;
        pos = [-0.98, 0, 0.12]; rot = rotPara(pos, PZ);
        so(jar.g, true);
        const afasta = 0;
        jar.g.position.set(0.0 + 0.12 * afasta, fg.topoGrelha, -0.5 - 0.06 * afasta); jar.g.rotation.set(0, 0.5, 0); jar.enche(0.8);
        xisEm(add3(jar.g.position.toArray(), [0, 0.12, 0.08]), S(t, T.aguaW + 0.4, T.aguaW + 0.7), 0.9);
      } else if (t < B.abre) {
        // o estouro espaçou: tira do fogo (a mão gira o botão)
        pan.cabo.rotation.set(0, 1.9, 0);
        pipE.monte = 0.13;
        const ult = (i) => (i === 70 ? T.espacou + 0.3 : i === 71 ? T.espacou + 1.2 : estouro(i));
        pipE.tp = ult;
        const desl = S(t, T.tira, T.tira + 0.35);
        fg.setFogo(0, 0.5 * (1 - desl), t);
        pos = [-0.92, 0, 0.18]; rot = rotPara(pos, PZ);
        const bt = fg.bocas[0].botao;
        const vai = S(t, T.tira - 0.6, T.tira - 0.05);
        qq = { mundo: mix3(local(chef.corpo, [0.25, 0.9, 0.3]), [bt[0], bt[1], bt[2] + 0.05], vai) };
      } else {
        // abre a tampa com o lado de lá pra cima: o vapor vai pra longe do rosto
        fg.setFogo(0, 0, t);
        pan.cabo.rotation.set(0, 1.9, 0);
        pipE.monte = 0.13;
        const k = S(t, T.abre, T.abre + 0.6);
        pan.tampa.position.set(...add3(PZ, add3(pan.tampaNoLugar(), [0.03 * k, 0.12 * k, 0.07 * k]))); pan.tampa.rotation.set(0.95 * k, 0, 0);
        qq = { mundo: local(pan.tampa, add3(pan.pegaTampa, [0, 0, 0.03])) };
        vapor.set(add3(PZ, [0, pan.H, -0.04]), 0.3 + 0.9 * k, t, { alt: 0.5, abertura: 0.08, vel: 0.6, tam: 0.06, deriva: [0.05, -0.32] });
      }
    } else if (t < B.cada) {
      // ================================================== sal no fim; queimadura; piruá
      if (t < B.queimou) {
        pos = CHB; rot = rotPara(CHB, SA);
        so(tig, true); tig.position.set(...SA); so(monte, true); monte.position.set(...add3(SA, [0, 0.005, 0]));
        const pm = add3(SA, [0.02, 0.36, 0.0]);
        qq = { mundo: add3(pm, [0.01 * Math.sin(t * 7), 0, 0]) };
        sal.set(t, T.agora - 0.1, B.queimou - 0.15, add3(pm, [0, -0.03, 0]), add3(SA, [0, 0.1, 0]), 0.8);
      } else if (t < B.sobrou) {
        pos = CHP; rot = rotPara(CHP, [BICO[0], 0, -0.7]);
        const maoP = [BICO[0] + 0.01, 1.0, -0.64];
        agua.set(BICO, add3(maoP, [0, 0.03, 0]), 0.011, S(t, T.queimou - 0.05, T.queimou + 0.3), t);
        ma = { mundo: maoP };
        chef.expressao(t < T.queimou + 1.0 ? 'aperto' : 'meh');
      } else if (t < B.shrug) {
        // três piruás no fundo da tigela
        pos = CHB; rot = rotPara(CHB, SA);
        so(tig, true); tig.position.set(...SA);
        so(piruas, true); piruas.position.set(...add3(SA, [0, 0.0, 0]));
        so(monte, true); monte.position.set(...add3(SA, [0.0, -0.02, 0])); monte.scale.set(0.5, 0.3, 0.5);
      } else {
        // ela dá de ombros
        pos = [-0.82, 0, 0.12]; rot = -0.15;
        const ombro = Math.sin(Math.min(1, (t - B.shrug) / 0.5) * Math.PI) * 0 + S(t, B.shrug, B.shrug + 0.4) * (1 - S(t, B.cada - 0.4, B.cada));
        ma = { local: [-0.36, 0.95 + 0.25 * ombro, 0.2] }; mb = { local: [0.36, 0.95 + 0.25 * ombro, 0.2] };
        chef.expressao('meh');
      }
      monte.scale.set(1, 1, 1);
      if (t >= B.sobrou && t < B.shrug) monte.scale.set(0.5, 0.3, 0.5);
    } else if (t < B.parabens) {
      // ================================================== o grão é uma panelinha de pressão; estoura; com furo, o vapor escapa
      chef.g.visible = false;
      so(grao.g, true);
      if (t < B.estoura) grao.aplicar({ pressao: S(t, T.cada, T.cada + 1.5) }, t);
      else if (t < B.seA) grao.aplicar({ pressao: 1, estoura: S(t, T.nove + 0.2, T.nove + 0.9) }, t * 0.5);
      else grao.aplicar({ pressao: 0.6, racha: 1, escapa: S(t, T.furo - 0.1, T.escapa + 0.3) }, t);
    } else {
      // ================================================== parabéns: joga uma pipoca pro alto e pega com a boca
      pos = [-0.82, 0, 0.12]; rot = -0.2;
      pose(pos, rot);
      so(tig, true); so(monte, true);
      const pb = local(chef.corpo, [0.12, 0.86, 0.42]);
      tig.position.set(...pb); tig.scale.setScalar(0.7); monte.position.set(...add3(pb, [0, 0.004, 0])); monte.scale.setScalar(0.7);
      mb = { mundo: add3(pb, [0.09, 0.01, 0]) };
      const leva = S(t, T.parabens + 0.25, T.parabens + 0.75) * (1 - S(t, T.parabens + 1.25, T.parabens + 1.6));
      const pega = add3(pb, [-0.03, 0.05, 0.0]);
      const boca = local(chef.corpo, [0.02, 1.16, 0.3]);
      const mao = mix3(pega, boca, leva);
      ma = { mundo: mao };
      if (t < T.parabens + 1.2) { so(umaVoa, true); umaVoa.position.set(...add3(mao, [0.0, 0.03, 0.02])); umaVoa.scale.setScalar(0.03); umaVoa.rotation.set(t * 2, t, 0); }
      const u = t - (T.parabens + 0.75);
      chef.expressao(u > 0 && u < 0.7 ? 'aperto' : 'feliz');
      conf.set(local(chef.corpo, [0, 1.6, 0.3]), T.parabens + 1.4, t);
    }

    // panela, tampa, óleo e pipocas
    pan.setOleo(oleo);
    pan.tampa.visible = true;
    if (tampa) { /* no lugar */ }
    else if (pan.tampa.position.distanceTo(new THREE.Vector3(...add3(PZ, pan.tampaNoLugar()))) < 0.001) pan.tampa.position.set(...TAMPA_FORA);
    const naCena = !(t >= B.cada && t < B.parabens) && !(t >= B.agora && t < B.cada) && !(t >= B.parabens);
    pan.g.visible = naCena; pan.tampa.visible = naCena || (t >= B.pode && t < B.jeito);
    if (naCena) pip.set(t, pipE); else pip.set(t, { ...pipE, vis: 0 });
    if (t >= B.sem && t < B.ai) { /* close da mão: panela fora do quadro */ }
    if (chef.g.visible !== false || !(t >= B.cada && t < B.parabens)) chef.g.visible = !(t >= B.cada && t < B.parabens);
    pose(pos, rot);
    chef.maos(qq ? { qualquer: qq, a: ma, b: mb } : { a: ma, b: mb });

    // inset da Cozinheira: some quando ela já está no plano principal; senão reage à ação
    {
      const ela = (t >= B.pode && t < B.jeito) || (t >= B.sacode && t < B.cabo) || (t >= B.abre && t < B.agora) || (t >= B.shrug && t < B.cada) || t >= B.parabens;
      const R = [
        [0, 'aponta', 'feliz', -0.4], [1.35, 'joinha', 'feliz', -0.2], [B.mas, 'cabeca', 'susto', -0.3], [B.pipoca, 'careta', 'aperto', -0.3],
        [B.sem, 'nao', 'meh', 0], [B.ai, 'cabeca', 'susto', -0.3], [B.jeito, 'joinha', 'feliz', -0.2], [B.uma, 'aponta', 'feliz', -0.4],
        [B.eTres, 'aponta', 'feliz', -0.4], [B.tampaE, 'pensa', 'feliz', -0.3], [B.estouraram, 'festa', 'feliz', -0.2], [B.entra, 'aponta', 'feliz', -0.4],
        [B.tampaN, 'joinha', 'feliz', -0.2], [B.assim, 'festa', 'feliz', -0.2], [T.queimarem - 0.3, 'careta', 'aperto', -0.3], [B.cabo, 'aponta', 'feliz', -0.4],
        [T.naoSai - 0.2, 'cabeca', 'susto', -0.3], [B.nada, 'nao', 'meh', 0], [B.espacou, 'aponta', 'feliz', -0.4], [B.agora, 'prova', 'feliz', -0.2],
        [B.queimou, 'careta', 'aperto', -0.3], [B.sobrou, 'pensa', 'meh', -0.3], [B.cada, 'aponta', 'feliz', -0.4], [B.estoura, 'festa', 'feliz', -0.3], [B.seA, 'pensa', 'feliz', -0.4],
      ];
      let r0 = R[0]; for (const r of R) if (t >= r[0]) r0 = r;
      insRef.ins.set(t, { vis: !ela, pose: r0[1], expr: r0[2], olha: r0[3], cor: '#fffaf0' });
    }
    // placas (uma por vez)
    const k1 = tela.janela(plNao, t, T.ai + 0.05, B.pode - 0.25, 0.5, 0.16, 0.8, plNao.userData.larg, 0.4);
    if (k1 > 0) plNao.userData.set(linhasEm(t, [T.ai + 0.05]));
    const k2 = tela.janela(plTampa, t, T.tampaE + 0.1, B.estouraram - 0.25, 0.5, 0.16, 0.84, plTampa.userData.larg, 0.4);
    if (k2 > 0) plTampa.userData.set(linhasEm(t, [T.tampaE + 0.1]));
  }

  return { camera, atualizar, rotulos: [] };
}
