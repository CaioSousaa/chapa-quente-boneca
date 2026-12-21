// Culinária, Ep. 54: "Posso deixar o arroz na panela até o outro dia?" (linha B, curiosidade). Vídeo 100% 3D.
// Estrutura de câmera da referência (docs/estrutura-referencia-arroz-guardado.md), com a NOSSA Cozinheira, a
// nossa cozinha e o nosso estilo: panela no fogão com relógio na parede; corte da panela em "raio X" frontal;
// zoom num esporo; termômetro de parede só com faixas; relógio que corre da noite à manhã; chama com X; abelha
// no copo (analogia); mesa; frigideira de cima; sofá; preto e branco; vapor; pote raso; geladeira; micro-ondas;
// fecho que recua até a casa por fora. Placas: só ESPORO, ESQUENTAR?, ARROZ FRITO e VIROSE? (uma por vez).
// Todos os cortes e ações estão presos às palavras (palavras.json): o vídeo se ajusta ao áudio.
import { THREE, mat, malha, grupo, rng } from 'lowpoly';
import { Nuvem } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, colher } from './modelos.js';
import { InsetChef } from './inset.js';
import { Tela, S, janela, mix3, orb, roteiroCamera } from './calmo.js';
import * as AC from './acoes.js';
import {
  PanelaArroz, EsporosPequenos, Bolhas, Toxina, TermometroParede, TERMO, RelogioParede, tique, JanelaRedonda,
  Geladeira, MicroOndas, mesa, cadeira, prato, Copo, sofa, manta, PoteRaso, FrigideiraArroz, pilula, fachada, matArroz,
} from './pecas54.js';
import { Bacteria, EsporoGrande, Abelha, Avo, vestir, sentar, cinza } from './gente54.js';

export const config = {
  ceu: ['#ffc9a0', '#fff1dc'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 5, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['dormiu', 'sozinho', 'esporos', 'casca', 'acordam', 'vinte', 'minutos', 'festa', 'toxina', 'esquentar', 'veneno', 'vômito', 'frito', 'virose', 'cheiro', 'simples', 'raso', 'dia', 'vez', 'atendimento'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const rotPara = (de, alvo) => Math.atan2(alvo[0] - de[0], alvo[2] - de[2]);

export function montar(ctx) {
  const insRef = { ins: null };
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  focarSombra([0.5, 0.95, 0.4]);
  {
    const r = palco.renderer, gl = r.getContext(), px = new Uint8Array(4), render0 = r.render.bind(r);
    r.render = (s, c) => { render0(s, c); if (s === scene && insRef.ins) insRef.ins.desenhar(r); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  }
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const P_ = tempos.palavras;
  const FIM = P_[P_.length - 1].fim;
  const T = {
    naoDormiu: q('Não dormiu'), parece: q('Parece'), mas1: q('Mas o arroz'), esporos: q('esporos'), bacteria: q('bactéria'),
    esporoE: q('Esporo é'), casca: q('casca'), eO: q('e o cozimento'), cozimento: q('cozimento'), naoDa: q('não dá'),
    quando: q('Quando a'), esfria: q('esfria'), acordam: q('acordam'),
    entre: q('Entre'), graus: q('graus'), dobrar: q('dobrar'), vinte: q('vinte'),
    uma: q('Uma noite'), festa: q('festa'), eEnq: q('E enquanto'), solta: q('solta uma'), toxina: q('toxina'),
    ah: q('Ah'), esquentar: q('esquentar'), oCalor: q('O calor'), mata: q('mata'), masA: q('mas a toxina'), aguenta: q('aguenta o calor'),
    eComo: q('É como'), tirar: q('tirar'), depois: q('depois que'), soltou: q('soltou'), veneno: q('veneno'),
    ai: q('Aí vêm'), enjoo: q('enjoo'), eVomito: q('e vômito'), emGeral: q('em geral'),
    arrozFrito: q('Arroz frito'), naoSalva: q('não salva'), aToxina: q('a toxina aguenta a frigideira'), frigideira: q('frigideira'),
    como: q('Como passa'), confundir: q('confundir'), virose: q('virose'), eCheiro: q('E cheiro'), teste: q('teste'),
    oCerto: q('O certo'), simples: q('simples'),
    naoDeixe: q('Não deixe'), esfriando: q('esfriando'),
    espalhe: q('Espalhe'), raso: q('raso'), leve: q('e leve'), geladeira: q('geladeira'), umaHora: q('uma hora'),
    la: q('Lá'), guarde: q('guarde'), umDia: q('um dia', 2),
    naHora: q('Na hora'), esquente: q('esquente'), umaVez: q('uma vez'), bem: q('bem quente'), inteiro: q('inteiro'),
    dor: q('Dor forte'), sinais: q('sinais'), procure: q('procure'),
  };
  // cortes (o visual pode começar ~0,1 a 0,3 s antes da palavra)
  const B = {
    s2: T.parece - 0.12, s3: T.mas1 - 0.1, micro: T.esporoE - 0.15, s3c: T.eO - 0.12,
    s4: T.quando - 0.12, s4b: T.acordam - 0.3, s5: T.entre + 0.45, s6: T.uma - 0.12, s6b: T.eEnq - 0.12,
    s7: T.ah - 0.15, s7b: T.oCalor - 0.12, s8: T.eComo - 0.12, s9: T.ai - 0.12, s10: T.arrozFrito - 0.12,
    s11: T.como - 0.12, s11b: T.eCheiro - 0.12, s12: T.oCerto - 0.12, s13: T.naoDeixe - 0.12,
    s14: T.espalhe - 0.15, s14b: T.geladeira - 0.25, s15: T.la - 0.12, s16: T.naHora - 0.12, s16b: T.bem - 0.12, s17: T.dor - 0.12,
  };

  // ---------------------------------------------------------------- mundo
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  // a parte direita da cozinha original (bancada, armário alto, geladeira, vaso e relógio pequeno) sai:
  // no lugar entram a nossa geladeira com porta, uma bancada curta com o micro-ondas e a janela redonda.
  {
    const bx = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
    coz.g.updateMatrixWorld(true);
    coz.g.traverse((o) => {
      if (!o.isMesh) return;
      bx.setFromObject(o); bx.getCenter(c); bx.getSize(sz);
      if (c.x > 0.71 && c.x < 3.3 && sz.x < 2.5 && sz.z < 2.5 && c.y < 3.0) o.visible = false;
      if (o.geometry?.parameters?.width === 14 && o.geometry.parameters.height === 10) {
        // chão só dentro da casa (a frente vira jardim no fecho)
        o.scale.y = 0.45; o.position.z = 0.85; o.material.map.repeat.set(28, 9);
      }
    });
  }
  const extra = grupo();
  extra.add(malha(new THREE.BoxGeometry(6.8, 1.6, 0.1), mat('#ffd98e', { rugosidade: 0.9 }), [0, 4.0, -1.05]));
  for (const s of [-1, 1]) extra.add(malha(new THREE.BoxGeometry(0.1, 1.6, 4.2), mat('#ffe3a6', { rugosidade: 0.9 }), [s * 3.35, 4.0, 1.0]));
  scene.add(extra);
  const bancadaD = grupo();
  bancadaD.add(malha(new THREE.BoxGeometry(0.66, 0.78, 0.62), mat('#33b5a5', { rugosidade: 0.6 }), [1.91, 0.47, -0.69]));
  bancadaD.add(malha(new THREE.BoxGeometry(0.62, 0.7, 0.02), mat('#3fc7b6', { rugosidade: 0.55 }), [1.91, 0.47, -0.375]));
  bancadaD.add(malha(new THREE.SphereGeometry(0.018, 6, 4), mat('#f3d36b', { metal: 0.3 }), [2.14, 0.7, -0.355]));
  bancadaD.add(malha(new THREE.BoxGeometry(0.68, 0.06, 0.71), mat('#f7f2ea', { rugosidade: 0.45 }), [1.91, 0.89, -0.655]));
  scene.add(bancadaD);
  const gel = new Geladeira(); gel.g.position.set(1.15, 0, -0.66); scene.add(gel.g);
  const micro = new MicroOndas(); micro.g.position.set(1.91, 0.92, -0.66); scene.add(micro.g);
  const jr = new JanelaRedonda(0.21); jr.g.position.set(2.3, 2.05, -0.997); scene.add(jr.g);
  const PZ = [0.3, fg.topoGrelha, -0.47];
  const botoes = fg.g.children.filter((o) => Math.abs(o.position.y - 0.775) < 1e-3 && o.position.z > -0.3);
  const relogio = new RelogioParede(0.17); relogio.g.position.set(0.3, 1.6, -0.982); scene.add(relogio.g);
  const termo = new TermometroParede(); termo.g.position.set(-0.08, 1.55, -0.99); scene.add(termo.g);
  const termoMini = new TermometroParede(true); scene.add(termoMini.g);
  const pan = new PanelaArroz(); scene.add(pan.g);
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); chef.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(chef.g);
  const avo = new Avo(); avo.g.scale.setScalar(1.2); avo.bracos.forEach((b) => b.mao.scale.setScalar(0.72)); scene.add(avo.g);
  insRef.ins = new InsetChef(palco, Cozinheira);

  // sala de jantar, sala de estar
  const MESA = [0.9, 0, 1.2];
  const mesaG = mesa(1.3, 0.72, 0.78); mesaG.position.set(...MESA); scene.add(mesaG);
  const TOPO_M = 0.786;
  const cad1 = cadeira('#e8402f'); cad1.position.set(0.56, 0, 0.52); const cad2 = cadeira('#3fbf5f'); cad2.position.set(1.24, 0, 0.52); scene.add(cad1, cad2);
  const prato1 = prato(); prato1.position.set(0.56, TOPO_M, 1.02); const prato2 = prato(); prato2.position.set(1.24, TOPO_M, 1.02); scene.add(prato1, prato2);
  const montinho = () => { const m = malha(new THREE.SphereGeometry(0.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matArroz(10), [0, 0.008, 0], undefined, [1, 0.5, 1]); return m; };
  const arroz1 = montinho(); prato1.add(arroz1); const arroz2 = montinho(); prato2.add(arroz2);
  const colher1 = AC.colherSopa(); colher1.scale.setScalar(1.3); const colher2 = AC.colherSopa(); colher2.scale.setScalar(1.2); scene.add(colher1, colher2);
  const copo = new Copo(); copo.g.position.set(0.9, TOPO_M, 1.42); scene.add(copo.g);
  const copo2 = new Copo(0.035, 0.1, 0.7); scene.add(copo2.g);
  const sof = sofa(); sof.position.set(-2.85, 0, 1.5); sof.rotation.y = Math.PI / 2; scene.add(sof);
  const man = manta(); scene.add(man);
  const salaDeco = grupo();
  salaDeco.add(malha(new THREE.BoxGeometry(0.03, 0.62, 0.86), mat('#c98a4b'), [-3.29, 1.55, 1.5]));
  salaDeco.add(malha(new THREE.BoxGeometry(0.02, 0.52, 0.76), mat('#8fd3ff'), [-3.275, 1.55, 1.5]));
  salaDeco.add(malha(new THREE.ConeGeometry(0.16, 0.22, 3), mat('#5cbf5c'), [-3.26, 1.42, 1.38]), malha(new THREE.SphereGeometry(0.06, 10, 8), mat('#ffd23f'), [-3.26, 1.68, 1.7]));
  salaDeco.add(malha(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), mat('#2b2e33'), [-2.95, 0.75, 0.55]), malha(new THREE.ConeGeometry(0.2, 0.25, 12, 1, true), mat('#fff3b8', { emissivo: '#ffd27a', brilho: 0.5, dupla: true }), [-2.95, 1.55, 0.55]));
  scene.add(salaDeco);
  // pote raso, frigideira, copo da abelha
  const pote = new PoteRaso(); scene.add(pote.g);
  const frig = new FrigideiraArroz(); scene.add(frig.g);
  const colherPau = colher(); scene.add(colherPau);
  const colherAb = AC.colherSopa(); colherAb.scale.setScalar(1.4); scene.add(colherAb);
  // fachada (só no fecho)
  const casa = fachada({ zf: 3.1, jx: MESA[0], jy: 1.5, jl: 1.1, ja: 1.05 }); scene.add(casa);
  // estúdio preto e branco
  const EST = [0, 0, -30];
  const estudio = grupo();
  {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a3a3a'); gr.addColorStop(0.7, '#9a9a9a'); gr.addColorStop(1, '#c9c9c9'); x.fillStyle = gr; x.fillRect(0, 0, 16, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    estudio.add(malha(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), add3(EST, [0, 3, -1.2])));
    estudio.add(malha(new THREE.PlaneGeometry(8, 6), mat('#b5b5b5', { rugosidade: 1 }), add3(EST, [0, 0, 1.6]), [-Math.PI / 2, 0, 0]));
  }
  scene.add(estudio);
  // palco "micro" (zoom no esporo): grãos de arroz gigantes num fundo claro
  const MS = [0, 1.3, -60];
  const microG = grupo();
  {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const gr = x.createRadialGradient(128, 128, 10, 128, 128, 140); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f2dfb8'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    microG.add(malha(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), add3(MS, [0, 0, -0.9])));
    const r = rng(31);
    const GRAO = new THREE.CapsuleGeometry(0.07, 0.24, 4, 10);
    const mG = matArroz(1.2);
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = 0.3 + r() * 0.35;
      const p = add3(MS, [Math.cos(a) * d * 0.75, Math.sin(a) * d * 1.25, -0.25 - r() * 0.45]);
      microG.add(malha(GRAO, mG, p, [r() * 3, r() * 3, r() * 3]));
    }
  }
  scene.add(microG);
  const esporoG = new EsporoGrande(); esporoG.g.position.set(...MS); esporoG.g.scale.setScalar(0.12); scene.add(esporoG.g);
  const abelha = new Abelha(); scene.add(abelha.g);
  const gotaRoxa = malha(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#a35cff', emissive: '#8a3cff', emissiveIntensity: 0.9, roughness: 0.3 })); gotaRoxa.castShadow = false; scene.add(gotaRoxa);
  const brilhoRoxo = malha(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: '#c08cff', transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false })); brilhoRoxo.castShadow = false; brilhoRoxo.renderOrder = 9; scene.add(brilhoRoxo);

  // conteúdo da face do corte (coordenadas locais da panela)
  const r0 = rng(54);
  const pontosEsp = Array.from({ length: 12 }, (_, i) => pan.naFace(((i * 0.618) % 1) * 0.9 + 0.05, 0.12 + ((i * 0.381 + 0.2) % 1) * 0.78, 0.0035));
  const esp = new EsporosPequenos(pan.g, pontosEsp);
  const bacs = Array.from({ length: 30 }, () => { const b = new Bacteria(); pan.g.add(b.g); return b; });
  const posBac = Array.from({ length: 30 }, (_, i) => pan.naFace(((i * 0.7548 + 0.11) % 1) * 0.92 + 0.04, ((i * 0.5698 + 0.37) % 1) * 0.86 + 0.07, 0.0045));
  const posTopo = Array.from({ length: 30 }, () => { const a = r0() * Math.PI * 2, d = Math.sqrt(r0()) * (pan.rIn - 0.02); return [Math.cos(a) * d, pan.hR + 0.012, Math.sin(a) * d]; });
  const bacsDiv = Array.from({ length: 8 }, () => { const b = new Bacteria(); pan.g.add(b.g); return b; });
  const bolhas = new Bolhas(pan.g, 24);
  const tox = new Toxina(scene);
  const X1 = xis(0.22); scene.add(X1);
  const vapor = new Nuvem(scene, 24, '#ffffff', { opacidade: 0.7, ordem: 9 });
  const fumacaR = new Nuvem(scene, 10, '#b98cff', { opacidade: 0.55, ordem: 9 });

  // placas (só as quatro do roteiro, uma por vez)
  const plEsporo = pilula('ESPORO', { fundo: '#ffd23f', larg: 0.5 });
  const plEsq = pilula('ESQUENTAR?', { fundo: '#ffd23f', larg: 0.66 });
  const plFrito = pilula('ARROZ FRITO', { fundo: '#e0261b', cor: '#ffffff', larg: 0.7 });
  const plVirose = pilula('VIROSE?', { fundo: '#e0261b', cor: '#ffffff', larg: 0.52 });
  scene.add(plEsporo, plEsq, plFrito, plVirose);

  // luzes (para a noite que vira manhã e o fim de tarde)
  const luzes = [];
  scene.traverse((o) => { if (o.isLight) luzes.push({ o, i: o.intensity, c: o.color.clone() }); });
  const NOITE = new THREE.Color('#6f86d6'), MANHA = new THREE.Color('#ffd9a0'), TARDE = new THREE.Color('#ffb070');
  const luz = (k, cor) => { for (const l of luzes) { l.o.intensity = l.i * k; l.o.color.copy(l.c); if (cor) l.o.color.lerp(cor.c, cor.k); } };

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.45, tx = o.tx ?? 0.5;
    const de = orb(W, H, suj, d, az, el, fov, ty, tx);
    const ate = o.ate ? orb(W, H, o.ate.suj ?? suj, o.ate.d ?? d, o.ate.az ?? az, o.ate.el ?? el, o.ate.fov ?? fov, o.ate.ty ?? ty, o.ate.tx ?? tx) : orb(W, H, suj, d * (o.empurra ?? 0.97), az + 1, el + 0.5, fov, ty, tx);
    return { t, voo: o.voo ?? 0, de, ate };
  };
  const PZc = add3(PZ, [0, 0.07, 0]);
  const FACE = (u, v) => add3(PZ, pan.naFace(u, v, 0.004));
  const ESP_ZOOM = add3(PZ, pontosEsp[4]);
  const DIV = FACE(0.5, 0.5);
  const cam = roteiroCamera([
    { t: 0, voo: 0, de: { pos: [-2.6, 1.7, 2.0], alvo: [1.0, 1.35, -0.8], fov: 48 }, ate: { pos: [-2.5, 1.7, 1.9], alvo: [1.0, 1.35, -0.8], fov: 48 } },
    P(B.s2, PZc, 0.92, 0, 6, { ty: 0.32 }),
    P(B.s3, PZc, 0.92, 0, 6, { ty: 0.32, empurra: 0.96 }),
    P(B.micro, MS, 1.0, 0, 3, { ty: 0.4, empurra: 0.82 }),
    P(B.s3c, PZc, 0.92, 0, 6, { ty: 0.32, empurra: 0.97 }),
    P(B.s4, [-0.3, 1.3, -0.6], 4.4, 0, 3, { ty: 0.47, empurra: 1 }),
    P(B.s4b, MS, 1.0, 0, 3, { ty: 0.42, empurra: 0.95 }),
    P(B.s5, DIV, 0.27, 0, 2, { ty: 0.4, empurra: 0.95 }),
    P(B.s6, [-0.15, 1.32, -0.6], 3.8, 0, 3, { ty: 0.26, empurra: 1 }),
    P(B.s6b, PZc, 0.56, 0, 6, { ty: 0.32, empurra: 0.95 }),
    P(B.s7, [0.15, 1.5, -0.05], 3.4, 60, 8, { ty: 0.42 }),
    P(B.s7b, PZc, 0.92, 0, 6, { ty: 0.32, empurra: 0.97 }),
    P(B.s8, [0.9, 0.88, 1.42], 0.52, 0, 28, { ty: 0.38, empurra: 1 }),
    P(B.s9, [0.22, 1.3, 0.8], 4.1, 0, 6, { ty: 0.45 }),
    { t: B.s10, voo: 0, de: { pos: [0.3, 2.45, -0.3], alvo: [0.3, 0.95, -0.33], fov: 40 }, ate: { pos: [0.3, 2.38, -0.3], alvo: [0.3, 0.95, -0.33], fov: 40 } },
    P(B.s11, [-2.6, 1.25, 1.5], 3.2, 90, 7, { ty: 0.5 }),
    P(B.s11b, [-0.12, 1.35, -0.35], 3.8, 40, 10, { ty: 0.52 }),
    P(B.s12, add3(EST, [0, 1.4, 0]), 2.8, 0, 4, { ty: 0.47, empurra: 0.9 }),
    P(B.s13, [0.45, 1.3, -0.5], 3.4, -30, 6, { ty: 0.47 }),
    P(B.s14, [-1.0, 0.94, -0.62], 1.25, 0, 72, { ty: 0.45, empurra: 0.97 }),
    { t: B.s14b, voo: 0, de: { pos: [1.15, 1.06, -0.8], alvo: [1.15, 1.5, 0.5], fov: 70 }, ate: { pos: [1.15, 1.06, -0.78], alvo: [1.15, 1.48, 0.5], fov: 68 } },
    { t: B.s15, voo: 0, de: { pos: [-0.5, 1.6, 3.2], alvo: [1.2, 1.3, -0.8], fov: 60 }, ate: { pos: [-0.45, 1.6, 3.1], alvo: [1.2, 1.3, -0.8], fov: 59 } },
    P(B.s16, [1.62, 1.3, -0.3], 5.0, 0, 6, { ty: 0.43, empurra: 0.99 }),
    P(B.s16b, [0.6, 1.25, 0.9], 3.2, 0, 26, { ty: 0.5, empurra: 0.97 }),
    { t: B.s17, voo: 0, de: { pos: [0.9, 1.42, 2.95], alvo: [0.9, 1.15, 0.7], fov: 56 }, ate: { pos: [0.55, 2.35, 12.5], alvo: [0.45, 2.45, 2.0], fov: 40 } },
  ]);
  // o recuo do fecho: parado até "sinais", depois sai pela janela
  const camera = (t) => {
    if (t >= B.s17) {
      const k = S(t, T.sinais - 0.2, tempos.duracao + 0.7);
      const de = { pos: [0.9, 1.42, 2.95], alvo: [0.9, 1.15, 0.7] }, ate = { pos: [0.55, 2.35, 12.5], alvo: [0.45, 2.45, 2.0] };
      const pz = de.pos[2] + (ate.pos[2] - de.pos[2]) * k;
      // passa pelo vão da janela (x 0,35..1,45; y 0,98..2,02) em z = 3,1
      return { pos: [de.pos[0] + (ate.pos[0] - de.pos[0]) * k, de.pos[1] + (ate.pos[1] - de.pos[1]) * k * k, pz], alvo: mix3(de.alvo, ate.alvo, k), fov: 56 - 16 * Math.min(1, k * 2) };
    }
    return cam(t);
  };

  const tela = new Tela(W, H);
  const V = new THREE.Vector3();
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const pose = (who, pos, rot) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.g.updateMatrixWorld(true); who.andar(0, 0); who.corpo.rotation.set(0, 0, 0); };
  const panL = (p) => local(pan.g, p);
  const todos = [mesaG, cad1, cad2, prato1, prato2, colher1, colher2, copo.g, copo2.g, sof, man, salaDeco, pote.g, frig.g, colherPau, colherAb, casa, estudio, microG, esporoG.g, abelha.g, gotaRoxa, brilhoRoxo, X1, termoMini.g, avo.g];

  // estado das bactérias na panela
  const esconderBacs = () => { for (const b of bacs) b.g.visible = false; for (const b of bacsDiv) b.g.visible = false; };
  const mostrarBacs = (t, n, o = {}) => {
    bacs.forEach((b, i) => {
      if (i >= n) { b.g.visible = false; return; }
      const nasce = o.nasce ? o.nasce(i) : 1;
      const p = o.topo ? posTopo[i] : posBac[i];
      b.aplicar({
        pos: [p[0] + 0.0015 * Math.sin(t * 2 + i), p[1] + (o.pula ? 0.004 * Math.abs(Math.sin(t * 7 + i)) : 0), p[2]],
        s: (o.s ?? 0.006) * nasce * (1 - (o.some ?? 0)), rot: 0.4 * Math.sin(i * 2.1) + (o.danca ? 0.25 * Math.sin(t * 8 + i) : 0),
        yaw: o.topo ? -Math.PI / 2 + 0.3 * Math.sin(i) : 0, braco: o.danca ? 0.7 + 0.3 * Math.sin(t * 9 + i) : 0.35,
        chapeu: !!o.chapeu, cinza: o.cinza ?? 0, olhos: 'aberto', boca: o.boca ?? 'sorri', t,
      });
    });
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const m of mesaG.userData.toalha) m.visible = true;
    pote.g.scale.setScalar(1); pote.g.rotation.set(0, 0, 0); termo.g.visible = true;
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    vapor.set([0, 0, 0], 0, t); fumacaR.set([0, 0, 0], 0, t);
    tox.set([0, 0, 0], 0, t, 0);
    esp.set(t, 0); bolhas.set(t, 0, [0, 0, 0, 0, 0]);
    esconderBacs();
    luz(t < B.s6 ? 0.88 : 1, t < B.s6 ? { c: NOITE, k: 0.2 } : null);
    extra.visible = true;
    const noite = t < B.s7 ? 1 : 0;
    coz.janela.set(noite); jr.set(noite, 0.5);
    relogio.set(t < B.s6 ? 22.2 + (t / 3600) * 40 : 7.1, 12 + (t % 60));
    termo.set(TERMO.morno);
    gel.abrir(0); micro.set(0, 0, 0);
    const close = (t >= B.s2 && t < B.s4) || (t >= B.s5 && t < B.s6) || (t >= B.s6b && t < B.s7) || (t >= B.s7b && t < B.s8) || (t >= B.s10 && t < B.s11);
    for (const b of botoes) b.visible = !close;
    // panela no fogão, inteira, tampada
    pan.g.visible = true; pan.g.position.set(...PZ); pan.g.rotation.set(0, 0, 0);
    pan.setCorte(0); pan.setVerde(0); pan.tampaNoLugar(); pan.tampa.visible = true;
    // cozinheira
    let quem = chef;
    chef.g.visible = true;
    vestir(chef, {}); cinza(chef.g, false);
    chef.expressao('feliz');
    let pos = [-0.2, 0, 0.0], rot = 0, ma = null, mb = null, qq = null, sentada = 0, inclina = 0, olhar = null, depois = null;
    let ins = { vis: false };
    const prender = (obj, mao, off = [0, 0, 0]) => { const p = add3(mao, off); obj.position.set(...p); };

    if (t < B.s2) {
      // ============ 1. GANCHO: à noite, ela tampa a panela e encara a panela, desconfiada; o relógio dá um tique
      pos = [0.72, 0, -0.04]; rot = rotPara(pos, PZ);
      pose(chef, pos, rot);
      const tampa = S(t, 0.1, 0.95);
      const noLugar = panL(add3([0, pan.H + 0.004, 0], pan.pegaTampa));
      const naMao = local(chef.corpo, [-0.18, 0.95, 0.32]);
      const alvoT = mix3(naMao, noLugar, tampa).map((v, k) => (k === 1 ? v + 0.08 * Math.sin(Math.PI * tampa) : v));
      if (t < 1.05) {
        qq = { mundo: alvoT };
        depois = () => {
          // a tampa fica presa à mão que a segura (a mais perto do alvo)
          const h0 = chef.mao(0), h1 = chef.mao(1), A = new THREE.Vector3(...alvoT);
          const h = h0.distanceTo(A) < h1.distanceTo(A) ? h0 : h1;
          const hl = pan.g.worldToLocal(h.clone());
          pan.tampa.position.set(hl.x - pan.pegaTampa[0], hl.y - pan.pegaTampa[1], hl.z - pan.pegaTampa[2]);
          pan.tampa.rotation.set(0, 0, -0.25 * (1 - tampa));
        };
      } else {
        // depois de tampar: mãos na cintura, desconfiada
        ma = { local: [-0.25, 0.74, 0.08] }; mb = { local: [0.25, 0.74, 0.08] };
      }
      chef.expressao(t < 1.2 ? 'feliz' : 'meh');
      olhar = PZ;
      relogio.set(22.2, tique(t, T.naoDormiu, 10));
      termo.g.visible = false;
    } else if (t < B.s4) {
      // ============ 2-3. RAIO X: o corte abre; esporos; zoom no esporo; o fogo não mata os esporos
      quem = null;
      if (t < B.micro) {
        pan.setCorte(S(t, B.s2 + 0.05, B.s2 + 1.2));
        if (t >= B.s3) {
          esp.set(t, (i) => S(t, T.esporos - 0.25 + i * 0.08, T.esporos + 0.15 + i * 0.08));
          mostrarBacs(t, 5, { nasce: (i) => S(t, T.bacteria - 0.25 + i * 0.2, T.bacteria + 0.2 + i * 0.2) });
        }
        ins = t < B.s3 ? { vis: true, pose: 'aponta', expr: 'feliz', olha: -0.4 } : { vis: true, pose: 'cabeca', expr: 'susto', olha: -0.3 };
      } else if (t < B.s3c) {
        // o esporo de perto: a bactéria dormindo numa casca grossa
        pan.g.visible = false;
        microG.visible = true; esporoG.g.visible = true;
        esporoG.aplicar({ racha: 0, acorda: 0, t });
        esporoG.g.rotation.set(0, 0.15 * Math.sin(t * 0.8), 0.04 * Math.sin(t * 1.1));
        ins = { vis: true, pose: 'pensa', expr: 'feliz', olha: -0.3 };
      } else {
        // fogo aceso: ferve; as bactérias soltas perdem a cor e somem; os esporos ficam (e brilham)
        pan.setCorte(1);
        const fogo = S(t, B.s3c, B.s3c + 0.6);
        fg.setFogo(3, 0.12 * fogo, t);
        bolhas.set(t, S(t, B.s3c + 0.5, B.s3c + 1.2), [-pan.rIn + 0.012, pan.rIn - 0.012, pan.fundo + 0.006, pan.hR - 0.002, 0.005]);
        esp.set(t, 1, S(t, T.naoDa + 0.2, T.naoDa + 0.7));
        const some = S(t, T.naoDa + 0.1, B.s4 - 0.1);
        mostrarBacs(t, 5, { cinza: S(t, T.naoDa - 0.3, T.naoDa + 0.3), some });
        ins = { vis: true, pose: 'cabeca', expr: 'susto', olha: -0.3 };
      }
    } else if (t < B.s5) {
      if (t < B.s4b) {
        // ============ 4. ESFRIA: fogo apagado, termômetro desce do vermelho para a faixa do meio; ela boceja encostada
        termo.set(TERMO.fogo + (TERMO.morno - TERMO.fogo) * S(t, B.s4 + 0.1, T.esfria + 0.5));
        pos = [-0.6, 0, 0.08]; rot = 0.35;
        inclina = -0.06;
        ma = { local: [0.04, 1.17, 0.3] }; mb = { local: [0.45, 0.95, -0.15] };
        chef.expressao('susto');
        olhar = [-0.5, 1.8, 3];
      } else {
        // insert: um esporo trinca e sai a bactéria verde, espreguiçando
        quem = null; pan.g.visible = false;
        microG.visible = true; esporoG.g.visible = true;
        esporoG.aplicar({ racha: S(t, T.acordam - 0.25, T.acordam + 0.5), acorda: S(t, T.acordam, T.acordam + 1.3), t });
        esporoG.g.rotation.set(0, 0, 0);
        ins = { vis: true, pose: 'boceja', expr: 'susto', olha: -0.3 };
      }
    } else if (t < B.s6) {
      // ============ 5. MULTIPLICA: close do corte, a bactéria se divide (câmera lenta), depois em quatro e em oito
      quem = null;
      pan.setCorte(1);
      esp.set(t, 1);
      const c0 = pan.naFace(0.5, 0.5, 0.006);
      const G = [
        [[0, 0]],
        [[-0.02, 0], [0.02, 0]],
        [[-0.032, 0.015], [0.032, 0.015], [-0.032, -0.015], [0.032, -0.015]],
        [[-0.036, 0.017], [-0.012, 0.017], [0.012, 0.017], [0.036, 0.017], [-0.036, -0.017], [-0.012, -0.017], [0.012, -0.017], [0.036, -0.017]],
      ];
      const SC = [0.014, 0.012, 0.0097, 0.0068];
      // filho j da geração g+1 vem do pai j % n
      const pai = (g, j) => { const n = G[g].length; return g === 2 ? (j % 4 < 2 ? Math.floor(j / 4) * 2 + (j % 4 >= 2 ? 1 : 0) : 0) : j % n; };
      const ev = [B.s5 + 0.1, B.s5 + 2.3, B.s5 + 3.15];
      const dur = [2.0, 0.9, 0.9];
      let g = 0; for (let i = 0; i < 3; i++) if (t >= ev[i] + dur[i] * 0.5) g = i + 1;
      const div = g < 3 ? clamp01((t - ev[g]) / dur[g]) : 0;
      const ger = G[g], prox = G[Math.min(3, g + 1)];
      bacsDiv.forEach((b, j) => {
        if (j >= ger.length * (div > 0.5 ? 2 : 1)) { b.g.visible = false; return; }
        let p, s = SC[g], est = 0;
        if (g < 3 && div > 0 && div <= 0.5) { p = ger[j]; est = 0.7 * S(div, 0, 0.5); }
        else if (g < 3 && div > 0.5) {
          const pj = j < ger.length ? j : j - ger.length;
          const alvo = prox[j < ger.length ? pj : pj + ger.length] ?? prox[j];
          p = mix3([...ger[pj], 0], [...alvo, 0], S(div, 0.5, 1)).slice(0, 2);
          s = SC[g] + (SC[g + 1] - SC[g]) * S(div, 0.5, 1);
          est = 0.7 * (1 - S(div, 0.5, 1));
        } else p = ger[j];
        b.aplicar({ pos: [c0[0] + p[0], c0[1] + p[1], c0[2]], s, rot: 0.05 * Math.sin(t * 3 + j), estica: est, braco: 0.35 + 0.25 * Math.sin(t * 5 + j), olhos: 'aberto', boca: est > 0.3 ? 'o' : 'sorri', t });
      });
      void pai;
      // termômetro pequeno no canto de cima: pisca na faixa do meio
      termoMini.g.visible = true;
      termoMini.set(TERMO.morno, t > T.entre ? 0.5 + 0.5 * Math.sin(t * 9) : 0);
      tela.pin(termoMini.g, 0.1, 0.17, 0.09, 0.11, 0.08);
      ins = { vis: true, pose: 'conta', expr: 'meh', olha: -0.2 };
    } else if (t < B.s7) {
      quem = null;
      pan.setCorte(1);
      esp.set(t, 1);
      if (t < B.s6b) {
        // ============ 6. A NOITE: relógio corre da noite à manhã; o verde cresce na panela (com chapéu de festa)
        const k = S(t, B.s6 + 0.15, T.festa + 0.5);
        relogio.set(22.2 + 8.9 * k, (t * 300) % 60);
        luz(0.62 + 0.4 * k, { c: k < 0.5 ? NOITE : MANHA, k: k < 0.5 ? 0.55 * (1 - 2 * k) : 0.35 * (2 * k - 1) });
        coz.janela.set(1 - k); jr.set(1 - k, k);
        termo.set(TERMO.morno);
        pan.setVerde(0.6 * k);
        mostrarBacs(t, 4 + Math.floor(26 * S(t, B.s6 + 0.3, T.festa + 0.3)), { s: 0.0075, chapeu: t > T.festa - 0.4, danca: t > T.festa - 0.4 });
        ins = { vis: true, pose: 'dorme', expr: 'reza', olha: 0, roupa: { touca: true }, zzz: true };
      } else {
        // close: elas soltam uma nuvenzinha roxa (a toxina)
        relogio.set(7.1, 10);
        luz(1, { c: MANHA, k: 0.35 });
        coz.janela.set(0); jr.set(0, 1);
        pan.setVerde(0.6);
        mostrarBacs(t, 30, { s: 0.0062, chapeu: true, danca: true });
        const kt = S(t, T.toxina - 0.3, T.toxina + 0.9);
        tox.set(panL(pan.naFace(0.5, 0.62, 0.012)), 0.045 * kt, t, kt);
        ins = { vis: true, pose: 'dorme', expr: 'reza', olha: 0, roupa: { touca: true }, zzz: true };
      }
    } else if (t < B.s8) {
      if (t < B.s7b) {
        // ============ 7. ESQUENTAR?: de manhã ela entra de roupão, bocejando, e acende o fogo
        vestir(chef, { roupao: true });
        luz(1, { c: MANHA, k: 0.3 });
        const anda = S(t, B.s7, B.s7 + 1.0);
        pos = [-0.42 + 0.52 * anda, 0, 0.14]; rot = anda < 0.99 ? Math.PI / 2 : 1.05;
        if (anda < 0.99) chef.andar(t * 9, 0.45);
        const liga = S(t, T.esquentar - 0.2, T.esquentar + 0.4);
        fg.setFogo(3, 0.55 * S(t, T.esquentar + 0.2, T.esquentar + 0.5), t);
        if (anda > 0.5) qq = { mundo: mix3(local(chef.corpo, [0.25, 0.85, 0.3]), add3(fg.bocas[3].botao, [0, 0, 0.04]), liga * (1 - S(t, T.esquentar + 0.6, T.esquentar + 1.0))) };
        chef.expressao(t < T.ah + 0.3 ? 'aperto' : 'meh');
        if (t < B.s7 + 0.9) ma = { local: [0.04, 1.17, 0.3] };
        olhar = anda < 0.99 ? [2.5, 1.6, 0.14] : fg.bocas[3].botao;
      } else {
        // raio X com chama: as bactérias perdem a cor e somem; a nuvem roxa fica; X vermelho cai
        quem = null;
        pan.setCorte(1); esp.set(t, 1); pan.setVerde(0.6 * (1 - S(t, T.mata, T.mata + 1.2)));
        fg.setFogo(3, 0.12, t);
        bolhas.set(t, 1, [-pan.rIn + 0.012, pan.rIn - 0.012, pan.fundo + 0.006, pan.hR - 0.002, 0.005]);
        mostrarBacs(t, 30, { s: 0.0062, cinza: S(t, T.mata - 0.1, T.mata + 0.5), some: S(t, T.mata + 0.4, T.mata + 1.8) });
        tox.set(panL(pan.naFace(0.5, 0.62, 0.012)), 0.045, t, 1);
        const cai = S(t, T.aguenta - 0.1, T.aguenta + 0.35);
        if (cai > 0) {
          X1.visible = true;
          X1.position.set(...add3(PZ, [0, 0.07 + 0.5 * (1 - cai), 0.16]));
          X1.quaternion.copy(tela.q);
          X1.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * cai + 0.15 * Math.sin(Math.PI * S(t, T.aguenta + 0.35, T.aguenta + 0.6))));
        }
        ins = { vis: true, pose: 'cruza', expr: 'meh', olha: -0.2, roupa: { roupao: true } };
      }
    } else if (t < B.s9) {
      // ============ 8. ABELHA: a abelha no copo solta a gota roxa; ela tira a abelha com a colher; a gota fica brilhando
      mesaG.visible = true; copo.g.visible = true; colherAb.visible = true;
      for (const m of mesaG.userData.toalha) m.visible = false;
      pan.g.visible = true;
      pos = [0.9, 0, 0.68]; rot = 0;
      const sup = add3(copo.g.position.toArray(), copo.superficie);
      const tira = S(t, B.s8 + 1.45, B.s8 + 2.95);
      const subiu = S(t, B.s8 + 2.6, B.s8 + 3.4);
      const pAb = tira < 0.3 ? add3(sup, [0, 0.012, 0]) : mix3(add3(sup, [0, 0.012, 0]), add3(sup, [0.025, 0.05, 0.015]), S(tira, 0.3, 1));
      const pVoa = add3(pAb, [-0.01 * subiu, 0.012 * subiu + 0.004 * Math.sin(t * 5) * subiu, 0.006 * subiu]);
      abelha.g.visible = true;
      abelha.aplicar({ pos: pVoa, s: 0.02, yaw: -0.4, voa: subiu > 0.05 ? 1 : 0, acena: subiu, t });
      // gota roxa: sai do ferrão, cai e se espalha brilhando
      const solta = S(t, B.s8 + 0.05, B.s8 + 1.4);
      const pG = mix3(add3(sup, [-0.018, 0.008, 0]), add3(sup, [-0.008, -0.03, 0]), solta);
      gotaRoxa.visible = true; brilhoRoxo.visible = solta > 0.5;
      gotaRoxa.position.set(...pG); gotaRoxa.scale.setScalar(0.006 + 0.004 * solta);
      brilhoRoxo.position.set(...pG); brilhoRoxo.scale.setScalar((0.02 + 0.005 * Math.sin(t * 6)) * S(solta, 0.5, 1) * (1 + 0.35 * S(t, T.veneno - 0.3, T.veneno + 0.4)));
      // colher: entra no copo e tira a abelha
      const pC = mix3(add3(sup, [0.05, 0.09, 0.03]), add3(sup, [0.0, -0.002, 0]), S(t, B.s8 + 0.9, B.s8 + 1.45));
      const pC2 = tira > 0.3 ? mix3(add3(sup, [0, -0.002, 0]), add3(sup, [0.025, 0.04, 0.015]), S(tira, 0.3, 1)) : pC;
      colherAb.position.set(...pC2); colherAb.rotation.set(-0.5, 0, 0.3);
      mb = { mundo: local(colherAb, [0, 0.13, 0]) };
      chef.expressao(t < B.s8 + 1.45 ? 'susto' : 'feliz');
      olhar = sup;
      ins = t < B.s8 + 1.45 ? { vis: true, pose: 'cabeca', expr: 'susto', olha: -0.3 } : t < B.s8 + 3.0 ? { vis: true, pose: 'joinha', expr: 'feliz', olha: -0.3 } : { vis: true, pose: 'aponta', expr: 'meh', olha: -0.35 };
    } else if (t < B.s10) {
      // ============ 9. SINTOMAS: à mesa, enjoo; cobre a boca e se curva; a avó traz um copo d'água
      mesaG.visible = true; cad1.visible = true; cad2.visible = true; prato1.visible = true; arroz1.visible = false;
      pos = [0.56, 0, 0.52]; rot = 0; sentada = 1;
      const enj = S(t, T.enjoo - 0.25, T.enjoo + 0.3), boca = S(t, T.eVomito - 0.2, T.eVomito + 0.3);
      chef.expressao(boca > 0.5 ? 'aperto' : enj > 0.3 ? 'meh' : 'feliz');
      ma = { local: mix3([-0.28, 0.6, 0.12], [-0.08, 0.72, 0.27], enj) };
      mb = { local: mix3([0.28, 0.6, 0.12], [0.05, 1.18, 0.3], boca) };
      inclina = 0.12 * boca;
      // avó entra pela esquerda com o copo
      const vem = S(t, T.emGeral - 0.5, T.emGeral + 0.8);
      avo.g.visible = t > T.emGeral - 0.55;
      const pa = [-1.05 + 0.9 * vem, 0, 0.8];
      pose(avo, pa, vem < 0.99 ? Math.PI / 2 : 0.7);
      if (vem < 0.99 && vem > 0.01) avo.andar(t * 9, 0.4);
      avo.expressao(vem > 0.5 ? 'susto' : 'feliz');
      copo2.g.visible = true;
      const pCopo = vem < 0.99 ? local(avo.corpo, [0.0, 0.98, 0.38]) : mix3(local(avo.corpo, [0.0, 0.98, 0.38]), [0.3, TOPO_M, 1.02], S(t, T.emGeral + 0.8, T.emGeral + 1.4));
      copo2.g.position.set(...add3(pCopo, [0, pCopo[1] > TOPO_M + 0.01 ? -0.05 : 0, 0]));
      if (vem < 0.99) avo.maos({ a: { mundo: add3(pCopo, [-0.035, 0.03, 0]) }, b: { mundo: add3(pCopo, [0.035, 0.03, 0]) } });
      else avo.maos({ qualquer: { mundo: add3(pCopo, [0.0, 0.05, -0.03]) } });
      olhar = [0.3, 1.0, 2.5];
    } else if (t < B.s11) {
      // ============ 10. ARROZ FRITO: frigideira de cima, salteia; a chama sobe; a nuvem roxa sobe e volta para o arroz
      quem = null; pan.g.visible = false;
      frig.g.visible = true; frig.g.position.set(...PZ); frig.g.rotation.set(0, -Math.PI / 4, 0);
      const sal = (t - B.s10) * 1.25;
      frig.set(t, (sal % 1));
      frig.g.position.y = PZ[1] + 0.01 * Math.max(0, Math.sin(sal * Math.PI * 2));
      fg.setFogo(3, 0.35 + 0.3 * S(t, T.naoSalva - 0.2, T.naoSalva + 0.4), t);
      const sobe = S(t, T.aToxina - 0.3, T.aToxina + 0.5) * (1 - S(t, T.frigideira - 0.2, T.frigideira + 0.6));
      tox.set(add3(PZ, [0.01, 0.03 + 0.16 * sobe, 0]), 0.05, t, 1);
      ins = { vis: true, pose: 'dedo', expr: 'meh', olha: -0.25 };
    } else if (t < B.s12) {
      if (t < B.s11b) {
        // ============ 11. VIROSE?: no sofá, com manta, coça a cabeça
        pan.g.visible = false;
        sof.visible = true; man.visible = true; salaDeco.visible = true;
        pos = [-2.72, 0, 1.5]; rot = Math.PI / 2; sentada = 1;
        man.position.set(-2.42, 0.6, 1.5); man.rotation.set(0, Math.PI / 2, 0);
        const coca = S(t, T.como + 0.2, T.como + 0.6);
        mb = { local: mix3([0.28, 0.66, 0.2], [0.3, 1.36 + 0.025 * Math.sin(t * 16), 0.05], coca) };
        ma = { local: [-0.18, 0.66, 0.36] };
        chef.expressao('meh');
        olhar = [-0.5, 1.6, 1.5];
      } else {
        // ela cheira a panela (restos verdes) e faz cara de "parece ok"; a nuvem roxa continua ali
        pan.setVerde(0.45);
        pan.tampa.position.set(-0.42, 0.0, 0.05); pan.tampa.rotation.set(0, 0, 0);
        const p0 = add3(PZ, [-0.75, 0, 0]);
        pan.tampa.position.copy(new THREE.Vector3(...pan.g.worldToLocal(new THREE.Vector3(-0.98, 0.925, -0.6)).toArray()));
        mostrarBacs(t, 12, { s: 0.005, topo: true });
        pos = [-0.28, 0, -0.28]; rot = Math.PI / 2 - 0.6;
        const cheira = S(t, T.eCheiro, T.eCheiro + 0.6);
        inclina = 0.2 * cheira;
        ma = { mundo: panL(pan.alca(-1)) };
        mb = { local: mix3([0.28, 0.6, 0.12], [0.34, 1.12, 0.26], S(t, T.teste - 0.2, T.teste + 0.3)) };
        chef.expressao(t > T.teste - 0.2 ? 'feliz' : 'reza');
        tox.set(add3(PZ, [0, pan.hR + 0.06 + 0.01 * Math.sin(t * 2), 0]), 0.05, t, 1);
        olhar = add3(PZ, [0, 0.1, 0]);
        void p0;
      }
    } else if (t < B.s13) {
      // ============ 12. PRETO E BRANCO: "o certo é simples" (estúdio cinza, ela aponta para a câmera)
      pan.g.visible = false;
      estudio.visible = true;
      pos = add3(EST, [0, 0, 0]); rot = 0;
      const ap = S(t, T.simples - 0.4, T.simples + 0.2);
      mb = { local: mix3([0.28, 0.6, 0.12], [0.22, 1.06, 0.4], ap) };
      chef.expressao('feliz');
      olhar = add3(EST, [0, 1.6, 3]);
      cinza(chef.g, true);
    } else if (t < B.s14) {
      // ============ 13. NÃO DEIXE ESFRIANDO NA PANELA: ela tira a panela do fogão logo depois de pronta (vapor)
      pan.tampa.visible = false;
      pan.g.rotation.set(0, Math.PI / 2, 0);
      relogio.set(19.6, tique(t, T.esfriando, 20));
      pos = [0.7, 0, -0.38]; rot = -Math.PI / 2 + 0.25;
      const ergue = S(t, T.naoDeixe + 0.1, T.naoDeixe + 1.1);
      const pp = add3(PZ, [0.08 * ergue, 0.13 * ergue, 0.05 * ergue]);
      pan.g.position.set(...pp);
      fg.setFogo(3, 0.5 * (1 - S(t, T.naoDeixe + 0.2, T.naoDeixe + 0.5)), t);
      ma = { mundo: panL([-(pan.R + 0.026), pan.H * 0.78, 0]) }; mb = { mundo: panL([pan.R + 0.026, pan.H * 0.78, 0]) };
      vapor.set(add3(pp, [0, pan.hR + 0.01, 0]), 1, t, { alt: 0.5, abertura: 0.06, vel: 0.55, tam: 0.05 });
      olhar = pp;
    } else if (t < B.s15) {
      if (t < B.s14b) {
        // ============ 14. POTE RASO: espalha em camada fina (câmera lenta), vapor sobe, o termômetro pequeno desce para o azul
        pan.g.visible = false;
        pote.g.visible = true; pote.g.position.set(-1.0, 0.92, -0.62); pote.tampa.visible = false;
        const esp2 = S(t, T.espalhe - 0.1, T.raso + 0.9);
        pote.set(esp2, 1);
        colherPau.visible = true;
        const pc = add3(pote.g.position.toArray(), [-0.08 + 0.16 * esp2 + 0.02 * Math.sin(t * 4), 0.03, 0.03 * Math.sin(t * 3)]);
        pos = [-1.0, 0, 0.08]; rot = Math.PI;
        const dirC = new THREE.Vector3(0.15, 0.75, 0.6).normalize();
        mb = { mundo: add3(pc, dirC.clone().multiplyScalar(0.38).toArray()) };
        colherPau.position.set(...pc);
        depois = () => {
          // a colher vai da mão até o arroz (o cabo termina na mão)
          const h = chef.mao(1).sub(new THREE.Vector3(...pc));
          colherPau.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), h.normalize());
        };
        vapor.set(add3(pote.g.position.toArray(), [0, 0.04, 0]), 1 - 0.6 * S(t, T.leve - 0.2, B.s14b), t, { alt: 0.3, abertura: 0.09, vel: 0.6, tam: 0.02 });
        termoMini.g.visible = true;
        termoMini.set(TERMO.morno + (TERMO.frio - TERMO.morno) * S(t, T.raso + 0.2, B.s14b));
        tela.pin(termoMini.g, 0.1, 0.17, 0.09, 0.11, 0.08);
        ins = { vis: true, pose: 'aponta', expr: 'feliz', olha: -0.35 };
      } else {
        // o pote entra na geladeira
        pan.g.visible = false;
        gel.abrir(1);
        pote.g.visible = true; pote.tampa.visible = true; pote.set(1, 1);
        const entra = S(t, T.geladeira, T.umaHora + 0.3);
        const pp = mix3([1.15, 1.1, 0.14], [1.15, 0.962, -0.4], entra);
        pote.g.position.set(...pp);
        pos = [1.15, 0, 0.46 - 0.16 * entra]; rot = Math.PI;
        ma = { mundo: add3(pp, [0.15, 0.03, 0.02]) }; mb = { mundo: add3(pp, [-0.15, 0.03, 0.02]) };
        olhar = pp;
      }
    } else if (t < B.s16) {
      // ============ 15. GELADEIRA: a porta fecha com o pote dentro; a lua passa na janela e vira sol
      pan.g.visible = true;
      pote.g.visible = true; pote.tampa.visible = true; pote.set(1, 1); pote.g.position.set(1.12, 0.958, -0.62);
      const fecha = S(t, T.la - 0.05, T.la + 0.9);
      gel.abrir(1 - fecha);
      const ceu = S(t, T.guarde - 0.2, T.umDia + 0.6);
      jr.set(1 - S(ceu, 0.45, 0.6), ceu); coz.janela.set(1 - ceu);
      luz(0.75 + 0.25 * ceu, { c: ceu < 0.5 ? NOITE : MANHA, k: ceu < 0.5 ? 0.4 * (1 - 2 * ceu) : 0.3 * (2 * ceu - 1) });
      relogio.set(21 + 10 * ceu, (t * 120) % 60);
      pos = [0.62, 0, 0.25]; rot = -0.5;
      { const px = gel.puxador(); const omb = [pos[0], 1.26, pos[2]]; if (fecha < 0.98 && Math.hypot(px[0] - omb[0], px[1] - omb[1], px[2] - omb[2]) < 0.8) mb = { mundo: px }; }
      chef.expressao(fecha > 0.9 ? 'feliz' : 'feliz');
      olhar = [1.15, 1.2, -0.3];
    } else if (t < B.s17) {
      if (t < B.s16b) {
        // ============ 16. MICRO-ONDAS: o pote entra, o prato gira com a luz acesa; sai fumegando por igual
        pan.g.visible = true;
        pote.g.visible = true; pote.tampa.visible = false; pote.set(1, 1);
        const L0 = B.s16 + 1.25, L1 = B.s16b - 0.05;
        const abre1 = S(t, B.s16 - 0.1, B.s16 + 0.2) * (1 - S(t, B.s16 + 1.0, B.s16 + 1.3));
        const abre2 = 0;
        const liga = S(t, L0, L0 + 0.15) * (1 - S(t, L1 - 0.1, L1));
        const giro = 1.8 * (Math.min(t, L1) - L0) * (t > L0 ? 1 : 0);
        micro.set(Math.max(abre1, abre2), liga, giro);
        const cp = micro.centroPrato();
        const entra = S(t, B.s16 + 0.0, B.s16 + 1.2);
        const pp = mix3(add3(cp, [-0.1, 0.02, 0.45]), add3(cp, [0, 0.006, 0]), entra);
        pote.g.position.set(...pp); pote.g.rotation.set(0, entra >= 1 ? giro : 0, 0);
        pote.g.scale.setScalar(0.72);
        if (abre2 > 0.3) vapor.set(add3(cp, [0, 0.03, 0.12]), abre2, t, { alt: 0.35, abertura: 0.1, vel: 0.6, tam: 0.04 });
        pos = [1.2, 0, 0.2]; rot = 0.45;
        if (entra < 0.7) mb = { mundo: add3(pp, [0.08, 0.03, 0.05]) };
        olhar = null;
      } else {
        // à mesa: a colher no meio do arroz, sai vapor (quente por inteiro)
        mesaG.visible = true; cad1.visible = true;
        pote.g.visible = true; pote.tampa.visible = false; pote.set(1, 1); pote.g.scale.setScalar(0.8); pote.g.position.set(0.6, TOPO_M, 1.04);
        colher1.visible = true;
        const fura = S(t, T.bem - 0.05, T.bem + 0.4);
        const pc = add3(pote.g.position.toArray(), [0.0, 0.11 - 0.07 * fura, 0.0]);
        colher1.position.set(...pc); colher1.rotation.set(0.1, 0, 0);
        pos = [0.56, 0, 0.52]; rot = 0; sentada = 1;
        mb = { mundo: local(colher1, [0, 0.13, 0]) };
        vapor.set(add3(pote.g.position.toArray(), [0, 0.04, 0]), 0.5 + 0.5 * S(t, T.bem + 0.2, T.inteiro), t, { alt: 0.4, abertura: 0.05, vel: 0.7, tam: 0.045 });
        olhar = pote.g.position.toArray();
      }
    } else {
      // ============ 17. FECHO: ela e a avó comem o arroz reaquecido; a câmera recua e sai pela janela; a casa ao entardecer
      extra.visible = false; casa.visible = true;
      casa.userData.brilho.material.opacity = 0;
      mesaG.visible = true; cad1.visible = true; cad2.visible = true; prato1.visible = true; prato2.visible = true; arroz1.visible = true; arroz2.visible = true;
      colher1.visible = true; colher2.visible = true;
      const tarde = S(t, T.sinais, FIM);
      luz(1 - 0.15 * tarde, { c: TARDE, k: 0.45 * tarde });
      coz.janela.set(0); jr.set(0, 0.8);
      pos = [0.56, 0, 0.52]; rot = 0; sentada = 1;
      avo.g.visible = true;
      pose(avo, [1.24, 0, 0.52], 0); sentar(avo, 1);
      const ciclo = (u) => Math.max(0, Math.sin(u * Math.PI));
      const c1 = ciclo(((t - B.s17) * 0.75) % 1), c2 = ciclo(((t - B.s17) * 0.75 + 0.5) % 1);
      const pc1 = mix3(add3(prato1.position.toArray(), [0.03, 0.03, 0]), local(chef.corpo, [0.03, 1.15, 0.3]), c1);
      const pc2 = mix3(add3(prato2.position.toArray(), [-0.03, 0.03, 0]), local(avo.corpo, [-0.03, 1.15, 0.3]), c2);
      colher1.position.set(...pc1); colher1.rotation.set(-1.2, 0, 0);
      colher2.position.set(...pc2); colher2.rotation.set(-1.2, 0, 0);
      mb = { mundo: add3(pc1, [0.02, 0.0, -0.02]) };
      avo.maos({ a: { mundo: add3(pc2, [-0.02, 0, -0.02]) } });
      avo.expressao(c2 > 0.7 ? 'reza' : 'feliz');
      chef.expressao(c1 > 0.7 ? 'reza' : 'feliz');
    }

    // cozinheira (mão menor nos closes, para não ficar gigante na frente da câmera)
    { const perto = (t >= B.s8 && t < B.s9) || (t >= B.s14 && t < B.s14b); const pov = t >= B.s14b && t < B.s15; chef.bracos.forEach((br) => br.mao.scale.setScalar(pov ? 0.4 : perto ? 0.5 : 0.72)); }
    if (quem === null) chef.g.visible = false;
    else {
      pose(chef, pos, rot);
      if (sentada) sentar(chef, sentada);
      if (t >= B.s7 && t < B.s7b) { const anda = S(t, B.s7, B.s7 + 1.0); if (anda < 0.99) chef.andar(t * 9, 0.45); }
      chef.corpo.rotation.x = inclina;
      if (olhar) {
        chef.g.updateMatrixWorld(true);
        const lp = chef.corpo.worldToLocal(new THREE.Vector3(...olhar));
        const hy = chef.cab.g.position.y;
        chef.cab.g.rotation.set(-0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6, Math.max(-0.7, Math.min(0.7, Math.atan2(lp.x, lp.z))) * 0.8, 0);
      } else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos(qq ? { qualquer: qq, a: ma, b: mb } : { a: ma, b: mb });
      if (depois) depois();
    }
    insRef.ins.set(t, { ...ins, cor: '#fffaf0' });

    // placas (uma por vez)
    tela.janela(plEsporo, t, T.esporoE - 0.05, B.s3c - 0.15, 0.5, 0.15, 0.5, plEsporo.userData.larg, 0.3);
    tela.janela(plEsq, t, T.esquentar - 0.1, T.mata + 0.4, 0.5, 0.15, 0.62, plEsq.userData.larg, 0.3);
    tela.janela(plFrito, t, T.arrozFrito - 0.05, B.s11 - 0.2, 0.5, 0.15, 0.66, plFrito.userData.larg, 0.3);
    tela.janela(plVirose, t, T.confundir - 0.4, B.s11b - 0.3, 0.5, 0.15, 0.5, plVirose.userData.larg, 0.3);
  }

  return { camera, atualizar, rotulos: [] };
}

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
