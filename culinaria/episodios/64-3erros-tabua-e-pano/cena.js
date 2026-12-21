// Culinária, Ep. 64, linha D ("3 erros"), B3: 3 ERROS NA TÁBUA E NO PANO. 100% 3D, na cozinha do ep. 60.
// Abertura (regra do usuário): cards 1, 2 e 3 coloridos se mexendo em cima, a boneca embaixo cortando tomate na
// tábua velha riscada (erro 1 no quadro 0). Lições do A1: primeiro conserto aos ~14,8 s, um passo a cada 2 a 3 s.
// Macro do sulco em x 60; mão sempre segurando o que se move (preso pela pega depois do IK). Sem marca.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { pop } from 'anim';
import { Jato, Nuvem } from './efeitos.js';
import { cozinha, fogao, Cozinheira, check, xis, lixeira, Frigideira, SX } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, placaLinhas } from './calmo.js';
import * as AC from './acoes.js';
import { salaMacro, Bacterias, ceu } from './cenarios.js';
import { capaApostila, pilula, cardNumero, ilha, tabua, frango, prato, saladeira, esponja, pano, casinhas, sulcoCorte } from './pecas64.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['terceiro', 'grave', 'salada', 'risco', 'lixo', 'sulco', 'tudo', 'cinquenta', 'Sete', 'louça', 'bancada', 'semana', 'frango', 'Metade', 'Duas', 'faca', 'fogo', 'detergente', 'apostila', 'link', 'bio'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3();

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    terceiro: q('O terceiro'), primeiro: q('Primeiro'), risco: q('Risco que'), lixo: q('pro lixo'), sulco: q('O sulco'), segundo: q('Segundo'),
    pia: q('Pia'), mesa: q('mesa'), louca: q('louça'), num: q('Num estudo'), quem: q('quem'), sete: q('Sete'),
    uma: q('Uma esponja'), outra: q('outra pra bancada'), troca: q('Troca'), agora: q('E agora'), mesma: q('A mesma tábua'),
    tomate: q('tomate'), metade: q('Metade'), duas: q('Duas'), outraT: q('outra pra legume'), carne: q('A carne deixa'), faca: q('faca'),
    frango2: q('O frango'), salada: q('A salada'), so: q('Só tem'), agua: q('Água'), antes: q('antes'), riscada: q('Tábua riscada'), essas: q('Essas'),
  };
  const B = {
    s1: T.terceiro - 0.12, s2: T.primeiro - 0.12, s3: T.risco - 0.12, s4: T.sulco - 0.12, s5: T.segundo - 0.12, s6: T.pia - 0.1,
    s7: T.num - 0.12, s8: T.sete - 0.12, s9: T.uma - 0.12, s10: T.troca - 0.12, s11: T.agora - 0.12, s12: T.mesma - 0.12, s13: T.metade - 0.12,
    s14: T.duas - 0.12, s15: T.carne - 0.12, s16: T.frango2 - 0.12, s16b: T.salada - 0.08, s17: T.so - 0.12, s18: T.riscada - 0.12, s19: T.essas - 0.12,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9], TOPO = 0.92;
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  const BD = [-0.45, TOPO, 0.72];                    // tábua principal
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const CH = [-0.32, 0, 0.2];
  const tbV = tabua({ riscada: true }); scene.add(tbV);                                   // velha, riscada
  const tbR = tabua({ cor: '#e8402f', L: 0.3, P: 0.22 }); scene.add(tbR);                 // carne crua
  const tbG = tabua({ cor: '#58b85a', L: 0.3, P: 0.22 }); scene.add(tbG);                 // legume e pronto
  const tbU = tabua({ cor: '#e2b77e', L: 0.32, P: 0.22 }); scene.add(tbU);                 // a única (lisa)
  const fr = frango(); scene.add(fr);
  const tm = AC.tomate(1.0); scene.add(tm);
  const fc = AC.faca(); fc.scale.setScalar(1.3); scene.add(fc);
  const esA = esponja('#ffd23f'); scene.add(esA);
  const esB = esponja('#3fb5ff'); scene.add(esB);
  const esN = esponja('#ffd23f'); scene.add(esN);
  const pn = pano(); scene.add(pn);
  const pr = prato(); scene.add(pr);
  const sal = saladeira(); scene.add(sal);
  const lx = lixeira(); lx.g.scale.setScalar(2.2); lx.g.position.set(...add3(BD, [0.55, 0, -0.02])); scene.add(lx.g);
  const frig = new Frigideira(); frig.oleo.visible = false; frig.g.position.set(-0.3, 0.956, -0.47); scene.add(frig.g);
  const bac = new Bacterias(scene, 30, ['#7ed957', '#5ccf6b', '#a6e36e'], 0.007);
  const bacT = new Bacterias(scene, 14, ['#7ed957', '#5ccf6b'], 0.007);
  const agua = new Jato(scene, '#9fd8f5');
  const espuma = new Nuvem(scene, 14, '#ffffff', { opacidade: 0.9, ordem: 9 });
  const OK1 = check(0.07); scene.add(OK1);
  const X1 = xis(0.08); scene.add(X1);

  // macro do sulco
  const M1 = [60, 2, 0];
  { const s = salaMacro('#3b4a5e'); s.position.set(...M1); scene.add(s); }
  const sul = sulcoCorte(); sul.position.set(...add3(M1, [0, -0.2, 0.3])); scene.add(sul);
  const bacS = new Bacterias(scene, 26, ['#7ed957', '#5ccf6b', '#a6e36e'], 0.06);
  const gotas = new Bacterias(scene, 6, ['#a3542a'], 0.05);

  // ---------------------------------------------------------------- tela
  const tela = new Tela(W, H);
  const topo = placaLinhas(['3 ERROS NA TÁBUA E NO PANO'], { faixa: false, borda: '#ff3b2f', lh: 0.1, fonte: 0.56, larg: 0.72 });
  topo.userData.set([1]); scene.add(topo);
  const cont = ['1/3', '2/3', '3/3'].map((s, i) => { const p = pilula(s, i === 2 ? { fundo: '#e0261b', cor: '#ffffff', larg: 0.22, alt: 0.12 } : { larg: 0.22, alt: 0.12 }); scene.add(p); return p; });
  const grave = pilula('O 3º É O MAIS GRAVE', { fundo: '#e0261b', cor: '#ffffff', larg: 0.56, alt: 0.12 }); scene.add(grave);
  const cards = [['#ffd23f', 1], ['#ff8a3d', 2], ['#e0261b', 3]].map(([c, n]) => { const m = cardNumero(n, c); scene.add(m); return m; });
  const c53 = casinhas(53); scene.add(c53);
  const c10 = casinhas(10); scene.add(c10);
  const est = pilula('ESTUDO · 53 CASAS', { fundo: '#ffffff', larg: 0.5, alt: 0.11 }); scene.add(est);
  const semana = pilula('TODA SEMANA', { fundo: '#ffd23f', larg: 0.42, alt: 0.12 }); scene.add(semana);
  const usda = pilula('USDA', { fundo: '#ffffff', larg: 0.22, alt: 0.11 }); scene.add(usda);
  const bloco = placaLinhas(['1 · TÁBUA RISCADA, FORA', '2 · UM PANO PRA CADA COISA', '3 · TÁBUA SÓ PRA CARNE CRUA'], { faixa: false, borda: '#1b1b1b', lh: 0.085, fonte: 0.5, larg: 0.68 });
  bloco.userData.set([1, 1, 1]); scene.add(bloco);
  const texCapa = await new THREE.TextureLoader().loadAsync('/projeto/apostilas/site/public/img/capa-vol06.jpg');
  texCapa.colorSpace = THREE.SRGBColorSpace;
  const capa = capaApostila(texCapa); scene.add(capa);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1), el + 0.5, fov, ty, tx) };
  };
  const MEIO = (t, o = {}) => P(t, [-0.35, 1.25, 0.5], 3.5, 8, 8, o);
  const B0 = add3(BD, [0, 0.03, 0]);
  const PIA = [SX, 0.95, -0.7];
  const cam = roteiroCamera([
    P(0, [-0.42, 0.98, 0.7], 2.9, 6, 22, { ty: 0.7, empurra: 0.96 }),          // abertura: cards em cima, ela cortando na tábua riscada
    P(B.s1, B0, 0.9, 6, 36, { empurra: 0.94 }),                                // gancho: frango e tomate na mesma tábua
    P(B.s2, B0, 0.75, 0, 58, { empurra: 0.94 }),                               // 1/3 riscos
    P(B.s3, B0, 0.9, 0, 50, { empurra: 0.95 }),                                // esponja não tira
    P(T.lixo - 0.25, add3(BD, [0.15, 0.18, 0]), 2.1, -6, 26, { empurra: 0.96 }), // vai pro lixo
    P(B.s4, M1, 4.2, 0, 4, { empurra: 0.94 }),                                 // macro do sulco
    P(B.s5, add3(BD, [0.05, 0.03, 0]), 1.45, 6, 34, { empurra: 0.95 }),        // 2/3 o pano de tudo
    P(B.s6, add3(BD, [0.05, 0.03, 0]), 1.45, 6, 34, { empurra: 0.95, gira: -1 }),                                // pia, mesa e louça
    MEIO(B.s7, { ty: 0.8 }),                                                  // 53 casas
    MEIO(B.s8, { ty: 0.72, gira: -1 }),                                        // 7 em 10
    P(B.s9, add3(BD, [-0.04, 0.03, 0]), 1.45, 0, 38, { empurra: 0.95 }),                               // duas esponjas
    P(B.s10, add3(BD, [0.28, 0.2, 0]), 2.0, -6, 30, { empurra: 0.95 }),        // troca toda semana
    P(B.s11, B0, 0.8, 0, 44, { empurra: 0.94 }),                               // 3/3 frango cru
    P(B.s12, B0, 0.8, 6, 40, { empurra: 0.95 }),                               // faca: frango e tomate
    MEIO(B.s13, { ty: 0.72 }),                                                 // metade
    P(B.s14, add3(BD, [0.04, 0.03, 0]), 1.8, 0, 40, { empurra: 0.96 }),       // duas tábuas
    P(B.s15, B0, 0.6, 0, 36, { empurra: 0.93 }),                               // macro: bactéria na tábua e na faca
    P(B.s16, [-0.3, 1.0, -0.47], 0.95, 0, 34, { empurra: 0.95 }),              // frango vai pro fogo
    P(B.s16b, add3(BD, [0.05, 0.05, 0]), 0.8, 0, 36, { empurra: 0.95 }),       // a salada não
    P(B.s17, add3(PIA, [0, 0.05, 0.15]), 1.0, 0, 40, { empurra: 0.95 }),       // água quente e detergente
    P(B.s18, add3(BD, [0.04, 0.05, 0]), 1.8, 0, 30, { ty: 0.7, empurra: 0.96 }), // fecho: bloco
    P(B.s19, [-0.2, 1.3, 0.5], 4.4, 0, 5, { ty: 0.5, empurra: 0.98 }),         // capa
  ]);
  const camera = (t) => cam(t);

  // ---------------------------------------------------------------- ajudantes
  const local = (obj, p) => { obj.updateMatrixWorld(true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (obj, quem, i, p) => { const g = new THREE.Vector3(...local(obj, p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PARTES_BRACO = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PARTES_BRACO.has(o)) o.visible = v; });
  const olha = (who, alvo, maxBaixo = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxBaixo, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const marca = (obj, p, k, tam = 1) => { obj.visible = k > 0.01; obj.position.set(...p); obj.quaternion.copy(tela.q); obj.scale.setScalar(Math.max(0.001, k * tam)); };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const BG = ceu('#9fd6ff', '#fff4e2');
  const todos = [tbV, tbR, tbG, tbU, fr, tm, fc, esA, esB, esN, pn, pr, sal, OK1, X1, chef.g];
  const ponF = add3(BD, [-0.07, 0.02, 0]), ponT = add3(BD, [0.08, 0.02, 0.01]);
  /** faca na mão direita (1) cortando em `alvo` (batidas rápidas) */
  const faca = (t, alvo, ativo = true) => {
    fc.visible = true;
    const bat = ativo ? 0.035 * Math.abs(Math.sin(t * 9)) : 0.05;
    fc.rotation.set(0, -0.3, 0);
    fc.position.set(...add3(alvo, [0, 0.07 + bat, 0]));
    return { mundo: local(fc, fc.userData.pega), depois: () => prende(fc, chef, 1, fc.userData.pega) };
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    scene.background = BG;
    for (const o of todos) o.visible = false;
    for (let i = 0; i < 4; i++) fg.setFogo(i, 0, t);
    bac.set(t, [0, 0, 0], 0.1, 0, () => 0); bacT.set(t, [0, 0, 0], 0.1, 0, () => 0); bacS.set(t, M1, 1, 0, () => 0); gotas.set(t, M1, 1, 0, () => 0);
    agua.set([0, 0, 0], [0, 0, 0], 0.01, 0, t); espuma.set([0, 0, 0], 0, t);
    lx.tampa.rotation.z = 0; lx.g.visible = (t >= T.lixo - 0.5 && t < B.s4) || (t >= B.s10 && t < B.s11);
    chef.expressao('feliz');
    let ma = null, mb = null, olhar = null, comChef = false, semCorpo = false, maoEsc = 1, some = false;
    const depois = [];
    const naTabua = (tb, p = BD) => { tb.visible = true; tb.position.set(...p); tb.rotation.set(0, 0, 0); };

    if (t < B.s1) {
      // ============ abertura: ela corta o tomate na tábua riscada
      comChef = true;
      posa(chef, CH, 0);
      naTabua(tbV);
      tm.visible = true; tm.position.set(...ponT);
      const fa = faca(t, ponT); mb = { mundo: fa.mundo }; depois.push(fa.depois);
      ma = { mundo: add3(ponT, [-0.06, 0.04, 0]) };
      olhar = ponT;
    } else if (t < B.s2) {
      // ============ gancho: frango e tomate na mesma tábua; a bactéria vai do frango pra faca e pro tomate
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      naTabua(tbU);
      fr.visible = true; fr.position.set(...ponF);
      tm.visible = true; tm.position.set(...ponT);
      const u = (t - B.s1) / (B.s2 - B.s1);
      const alvo = mix3(ponF, ponT, S(u, 0.35, 0.55));
      const fa = faca(t, alvo); mb = { mundo: fa.mundo }; depois.push(fa.depois);
      bac.set(t, add3(ponF, [0, 0.04, 0]), 0.04, 1, () => 1);
      bacT.set(t, add3(ponT, [0, 0.05, 0]), 0.03, 1, (i) => S(u, 0.55 + i * 0.02, 0.6 + i * 0.02));
    } else if (t < B.s3) {
      // ============ 1/3 tábua cheia de risco fundo
      naTabua(tbV);
    } else if (t < B.s4) {
      // ============ a esponja passa e o risco fica; tábua pro lixo (a mão leva)
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      if (t < T.lixo - 0.2) {
        naTabua(tbV);
        esA.visible = true;
        const p = add3(BD, [0.09 * Math.sin((t - B.s3) * 6), 0.02, 0.03 * Math.cos((t - B.s3) * 6)]);
        esA.position.set(...p); esA.rotation.set(0, 0.3, 0);
        mb = { mundo: local(esA, esA.userData.pega) }; depois.push(() => prende(esA, chef, 1, esA.userData.pega));
      } else {
        const k = S(t, T.lixo - 0.2, T.lixo + 0.7);
        tbV.visible = true;
        const boca = add3(lx.g.position.toArray(), [0, 0.38, 0]);
        const p = mix3(BD, add3(boca, [-0.02, 0.05, 0]), k); p[1] += 0.18 * Math.sin(Math.PI * k);
        tbV.position.set(...p); tbV.rotation.set(0, 0, -1.3 * k);
        lx.tampa.rotation.z = 1.4 * S(t, T.lixo - 0.3, T.lixo);
        if (k < 0.97) { mb = { mundo: local(tbV, tbV.userData.pega) }; depois.push(() => prende(tbV, chef, 1, tbV.userData.pega)); }
        else tbV.visible = false;
        marca(OK1, add3(boca, [0, 0.18, 0.05]), S(t, T.lixo + 0.6, T.lixo + 0.9));
      }
    } else if (t < B.s5) {
      // ============ macro: o caldo desce no sulco e as bactérias ficam lá
      const u = t - B.s4;
      gotas.set(t, add3(M1, [0, 0.6 - ((u * 0.9) % 0.7), 0.3]), 0.12, 0.2, () => 1);
      bacS.set(t, add3(M1, [0, -0.32, 0.4]), 0.18, 0.7, (i) => S(t, B.s4 + 0.3 + i * 0.05, B.s4 + 0.6 + i * 0.05));
    } else if (t < B.s9) {
      // ============ 2/3 o mesmo pano: na pia, na mesa e na louça; depois as casinhas
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      naTabua(tbU);
      pr.visible = true; pr.position.set(...add3(BD, [0.27, 0, 0.02]));
      pn.visible = true;
      let p;
      if (t < B.s6) p = add3(BD, [-0.05, 0.03 + 0.02 * Math.sin(t * 4), 0]);
      else if (t < T.mesa - 0.05) p = add3(BD, [-0.2 + 0.05 * Math.sin(t * 9), 0.025, 0.0]);
      else if (t < T.louca - 0.05) p = add3(BD, [0.0 + 0.06 * Math.sin(t * 9), 0.03, 0.0]);
      else p = add3(BD, [0.27 + 0.03 * Math.sin(t * 9), 0.025, 0.02]);
      pn.position.set(...p);
      mb = { mundo: local(pn, pn.userData.pega) }; depois.push(() => prende(pn, chef, 1, pn.userData.pega));
      if (t >= B.s7) { comChef = true; semCorpo = false; maoEsc = 1; posa(chef, CH, 0); pn.visible = false; mb = null; chef.expressao('meh'); olhar = [-0.3, 1.5, 4]; }
    } else if (t < B.s10) {
      // ============ duas esponjas: amarela na louça, azul na bancada
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      pr.visible = true; pr.position.set(...add3(BD, [0.12, 0, 0.02]));
      esA.visible = true; esB.visible = true;
      const kA = S(t, B.s9 + 0.1, B.s9 + 0.6), kB = S(t, T.outra - 0.1, T.outra + 0.4);
      esA.position.set(...add3(BD, [0.12 + 0.03 * Math.sin(t * 8) * kA, 0.016 + 0.08 * (1 - kA), 0.02])); esA.rotation.set(0, 0.2, 0);
      esB.position.set(...add3(BD, [-0.2 + 0.05 * Math.sin(t * 8) * kB, 0.0 + 0.08 * (1 - kB), -0.02])); esB.rotation.set(0, -0.2, 0);
      mb = { mundo: local(esA, esA.userData.pega) }; ma = { mundo: local(esB, esB.userData.pega) };
      depois.push(() => { prende(esA, chef, 1, esA.userData.pega); prende(esB, chef, 0, esB.userData.pega); });
      marca(OK1, add3(BD, [-0.05, 0.22, 0.05]), S(t, T.outra + 0.6, T.outra + 0.9));
    } else if (t < B.s11) {
      // ============ troca toda semana: a esponja velha vai pro lixo, a nova entra
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      const boca = add3(lx.g.position.toArray(), [0, 0.38, 0]);
      const k = S(t, B.s10 + 0.05, B.s10 + 0.8);
      esA.visible = k < 0.97;
      const p = mix3(add3(BD, [0.1, 0.02, 0]), add3(boca, [0, 0.04, 0]), k); p[1] += 0.1 * Math.sin(Math.PI * k);
      esA.position.set(...p);
      lx.tampa.rotation.z = 1.4 * S(t, B.s10, B.s10 + 0.3) * (1 - S(t, B.s10 + 0.9, B.s10 + 1.1));
      if (esA.visible) { mb = { mundo: local(esA, esA.userData.pega) }; depois.push(() => prende(esA, chef, 1, esA.userData.pega)); }
      const kn = pop(t, B.s10 + 0.9, 0.4);
      esN.visible = kn > 0.01; esN.position.set(...add3(BD, [0.1, 0.0, 0])); esN.scale.setScalar(Math.max(0.001, kn));
    } else if (t < B.s13) {
      // ============ 3/3 frango cru na tábua; a mesma faca vai pro tomate
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      naTabua(tbU);
      fr.visible = true; fr.position.set(...ponF);
      tm.visible = t >= B.s12; tm.position.set(...ponT);
      const alvo = t < B.s12 ? ponF : mix3(ponF, ponT, S(t, T.tomate - 0.5, T.tomate));
      const fa = faca(t, alvo); mb = { mundo: fa.mundo }; depois.push(fa.depois);
      bac.set(t, add3(ponF, [0, 0.04, 0]), 0.04, 1, () => 1);
      bacT.set(t, add3(ponT, [0, 0.05, 0]), 0.03, 1, (i) => S(t, T.tomate + i * 0.05, T.tomate + 0.2 + i * 0.05));
      if (t < B.s12) ma = { mundo: add3(ponF, [-0.07, 0.04, 0]) };
    } else if (t < B.s14) {
      // ============ metade das casas: ela, preocupada
      comChef = true;
      posa(chef, CH, 0);
      naTabua(tbU);
      fr.visible = true; fr.position.set(...ponF); tm.visible = true; tm.position.set(...ponT);
      chef.expressao('meh'); olhar = [-0.3, 1.5, 4];
    } else if (t < B.s15) {
      // ============ duas tábuas: vermelha pra carne crua, verde pra legume e pronto
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, CH, 0);
      const kR = S(t, B.s14 + 0.1, B.s14 + 0.8), kG = S(t, T.outraT - 0.4, T.outraT + 0.3);
      const pR = mix3(add3(BD, [-0.14, 0.12, -0.15]), add3(BD, [-0.14, 0, 0]), kR);
      const pG = mix3(add3(BD, [0.22, 0.12, -0.15]), add3(BD, [0.22, 0, 0]), kG);
      tbR.visible = tbG.visible = true; tbR.position.set(...pR); tbG.position.set(...pG);
      fr.visible = kR > 0.95; fr.position.set(...add3(BD, [-0.14, 0.02, 0]));
      tm.visible = kG > 0.95; tm.position.set(...add3(BD, [0.22, 0.02, 0]));
      if (kR < 0.98) { ma = { mundo: local(tbR, [-0.15, 0.01, 0]) }; depois.push(() => prende(tbR, chef, 0, [-0.15, 0.01, 0])); }
      if (kG < 0.98) { mb = { mundo: local(tbG, tbG.userData.pega) }; depois.push(() => prende(tbG, chef, 1, tbG.userData.pega)); }
      marca(OK1, add3(BD, [0.04, 0.22, 0.05]), S(t, T.outraT + 0.8, T.outraT + 1.1));
    } else if (t < B.s16) {
      // ============ macro: bactéria do frango na tábua e na lâmina da faca
      naTabua(tbU);
      fr.visible = true; fr.position.set(...ponF);
      fc.visible = true; fc.position.set(...add3(BD, [0.03, 0.01, 0.02])); fc.rotation.set(-Math.PI / 2, 0, 0.6);
      bac.set(t, add3(ponF, [0.02, 0.025, 0]), 0.05, 0.8, () => 1);
      bacT.set(t, add3(BD, [0.06, 0.03, 0.05]), 0.035, 0.8, (i) => S(t, T.faca - 0.3 + i * 0.04, T.faca + i * 0.04));
    } else if (t < B.s16b) {
      // ============ o frango vai pro fogo: as bactérias somem
      for (let i = 0; i < 1; i++) fg.setFogo(0, 0.8, t);
      fr.visible = true; fr.position.set(-0.3, 0.97, -0.47);
      bac.set(t, [-0.3, 1.01, -0.47], 0.05, 1.2, (i) => 1 - S(t, B.s16 + 0.3 + i * 0.03, B.s16 + 0.5 + i * 0.03));
    } else if (t < B.s17) {
      // ============ a salada, não: o tomate vai cru com as bactérias
      sal.visible = true; sal.position.set(...add3(BD, [0.05, 0, 0]));
      tm.visible = true; tm.position.set(...add3(BD, [0.05, 0.05, 0]));
      bacT.set(t, add3(BD, [0.05, 0.1, 0]), 0.04, 1, () => 1);
      marca(X1, add3(BD, [0.2, 0.2, 0.05]), S(t, T.salada + 0.4, T.salada + 0.7));
    } else if (t < B.s18) {
      // ============ só tem uma: água quente e detergente antes do tomate
      comChef = true; semCorpo = true; maoEsc = 0.6;
      posa(chef, [SX + 0.1, 0, -0.05], Math.PI);
      const pb = add3(PIA, [0, 0.0, 0.05]);
      tbU.visible = true; tbU.position.set(...pb); tbU.rotation.set(0.25, 0, 0);
      const ligado = t >= T.agua - 0.2 && t < T.antes + 0.4;
      agua.set(coz.bicoTorneira, add3(pb, [0, 0.03, -0.04]), 0.008, ligado ? 1 : 0, t);
      espuma.set(add3(pb, [0, 0.03, 0]), t >= T.agua + 0.3 ? 0.7 : 0, t, { alt: 0.06, abertura: 0.07, vel: 0.4, tam: 0.02 });
      esA.visible = t >= T.agua;
      esA.position.set(...add3(pb, [0.06 * Math.sin(t * 7), 0.03, 0.02])); esA.rotation.set(0.25, 0, 0);
      if (esA.visible) { mb = { mundo: local(esA, esA.userData.pega) }; depois.push(() => prende(esA, chef, 1, esA.userData.pega)); }
      else some = true;
      marca(OK1, add3(pb, [0, 0.2, 0.05]), S(t, T.antes + 0.5, T.antes + 0.8));
    } else {
      // ============ fecho (duas tábuas) e capa do Vol. 06
      naTabua(tbR, add3(BD, [-0.14, 0, 0])); naTabua(tbG, add3(BD, [0.22, 0, 0]));
      fr.visible = true; fr.position.set(...add3(BD, [-0.14, 0.02, 0]));
      tm.visible = true; tm.position.set(...add3(BD, [0.22, 0.02, 0]));
      esN.visible = true; esN.scale.setScalar(1); esN.position.set(...add3(BD, [0.45, 0, 0.12]));
      if (t >= B.s19) {
        comChef = true;
        posa(chef, CH, 0.05);
        const aponta = S(t, B.s19 + 0.1, B.s19 + 0.6);
        mb = { local: mix3([0.3, 0.5, 0.08], [0.52, 1.36 + 0.012 * Math.sin(t * 3), 0.22], aponta) };
        olhar = [1.2, 1.6, 3];
      }
    }

    // pessoas
    chef.bracos.forEach((br) => br.mao.scale.setScalar(maoEsc));
    if (comChef) {
      chef.g.visible = !some;
      if (olhar) olha(chef, olhar); else chef.cab.g.rotation.set(0, 0, 0);
      chef.maos({ a: ma, b: mb });
      corpoVis(!semCorpo);
      const fino = maoEsc < 0.9 ? 0.72 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
    }
    for (const f of depois) f();
    sombra(t >= B.s4 && t < B.s5 ? M1 : [-0.5, 0.95, 0.5]);

    // ---------------- tela
    tela.pin(topo, 0.5, 0.068, 0.72, topo.userData.larg, 0.4);
    const iC = t < T.primeiro ? -1 : t < B.s5 ? 0 : t < B.s11 ? 1 : 2;
    cont.forEach((p, i) => { p.visible = i === iC; if (p.visible) tela.pin(p, 0.5, 0.149, 0.2, p.userData.larg, 0.4); });
    const kg = t < B.s1 ? 0 : S(t, B.s1, B.s1 + 0.3) * (1 - S(t, T.primeiro - 0.3, T.primeiro));
    grave.visible = kg > 0.01; if (grave.visible) tela.pin(grave, 0.5, 0.149, 0.52, grave.userData.larg, 0.4, kg);
    cards.forEach((cd, i) => {
      cd.visible = t < B.s1;
      if (!cd.visible) return;
      tela.pin(cd, 0.23 + i * 0.27, 0.25 + 0.014 * Math.sin(t * 3.2 + i * 1.7), 0.23, cd.userData.larg, 0.4, 1 + 0.07 * Math.max(0, Math.sin(t * 5 - i * 0.9)));
      cd.rotateZ(0.14 * Math.sin(t * 2.4 + i * 2.1));
    });
    const k53 = tela.janela(c53, t, B.s7 + 0.1, B.s8 - 0.05, 0.5, 0.34, 0.8, c53.userData.larg, 0.4);
    if (k53 > 0) c53.userData.set(38 * S(t, T.quem, T.quem + 1.6));
    tela.janela(est, t, B.s7 + 0.2, B.s8 - 0.05, 0.5, 0.55, 0.5, est.userData.larg, 0.4);
    const k10 = tela.janela(c10, t, B.s8 + 0.05, B.s9 - 0.05, 0.5, 0.28, 0.8, c10.userData.larg, 0.4);
    if (k10 > 0) c10.userData.set(7 * S(t, B.s8 + 0.3, B.s8 + 1.4));
    const k10b = t >= B.s13 && t < B.s14;
    if (k10b) { c10.visible = true; tela.pin(c10, 0.5, 0.28, 0.8, c10.userData.larg, 0.4); c10.userData.set(5 * S(t, B.s13 + 0.2, B.s13 + 1.2)); }
    tela.janela(semana, t, T.troca, B.s11 - 0.05, 0.5, 0.27, 0.42, semana.userData.larg, 0.4);
    tela.janela(usda, t, B.s15 + 0.1, B.s16 - 0.05, 0.5, 0.72, 0.22, usda.userData.larg, 0.4);
    tela.janela(bloco, t, T.riscada - 0.05, B.s19 - 0.3, 0.5, 0.33, 0.88, bloco.userData.larg, 0.4);
    const kc = t < T.essas + 0.15 ? 0 : pop(t, T.essas + 0.15, 0.45);
    capa.visible = kc > 0.002;
    if (capa.visible) tela.pin(capa, 0.78, 0.42, 0.32, capa.userData.larg, 0.3, kc);
  }

  const rotulos = [
    { texto: 'Carne crua', de: T.duas + 0.6, ate: B.s15 - 0.1, alvo: add3(BD, [-0.14, 0.05, 0.08]) },
    { texto: 'Legume e pronto', de: T.outraT + 0.2, ate: B.s15 - 0.1, alvo: add3(BD, [0.22, 0.05, 0.08]) },
    { texto: 'Louça', de: T.uma + 0.3, ate: B.s10 - 0.1, alvo: add3(BD, [0.12, 0.06, 0.05]) },
    { texto: 'Bancada', de: T.outra + 0.1, ate: B.s10 - 0.1, alvo: add3(BD, [-0.2, 0.06, 0.05]) },
  ];
  return { camera, atualizar, rotulos };
}
