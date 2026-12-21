// Culinária, Ep. 83 (Natal 13/20 na série): chester assado. Vídeo 100% 3D com a Cozinheira de sempre, a Rena e o
// Papai Noel (natalinos.js, rig da Cozinheira). Três vozes: a boca de cada um mexe só nas palavras dele (campo "quem"
// de palavras.json); quem não fala reage.
// Gancho (Rena): close da faca cortando a coxa de um chester dourado e brilhante na travessa de Natal: perto do osso a
// carne está rosada e crua e escorre caldo rosado (seta no osso). Plano a dois: a Rena enojada aponta e cobra o Noel;
// o Noel, de luva térmica, orgulhoso e depois sem graça ("Eu tirei pela cor!").
// Série: plano médio, fala natural e piscadinha no "chester", placa 13/20 (desenho do ep. 72) que vira selo.
// Receita: congelado na embalagem entra na geladeira (calendário vira 2 dias); flash na pia com X; torneira aberta
// espirra bactérias verdes (X); liquidificador: cebola, alho, páprica, noz-moscada, suco de laranja e fio de óleo, bate;
// pitada de sal; rega por dentro e por fora, louro, filme e 6 h; forno 180 °C, tenda de papel-alumínio sem encostar,
// 1 h; sem papel, pincela manteiga e doura ~40 min (pela porta de vidro). Noel quer tirar ("Dourou!"), a Rena segura o
// braço dele ("Tira nada, velho teimoso!"); a Cozinheira faz "não" com o dedo e mostra o termômetro; termômetro na coxa
// e no peito (74 °C); descanso com vapor (20 MIN); o Noel prova a fatia suculenta ("Ho ho ho!"); fecho de gorro com
// CHESTER ASSADO (desenho do ep. 75), confete, os dois comemorando e FALTAM 7.
import { THREE, mat, malha, grupo, seta, tremer } from 'lowpoly';
import { pop, clamp, lerp } from 'anim';
import { Confete, Nuvem, Faiscas, instanciado, poe, qEuler, ZERO } from './efeitos.js';
import { cozinha, fogao, Cozinheira, xis, folhaLouro, garfo, SX } from './modelos.js';
import { Tela, S, mix3, orb, roteiroCamera, Fio, Queda, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { Geladeira } from './pecas54.js';
import { ilha, tabua } from './pecas55.js';
import { Assadeira, FornoBancada, Calendario, matAluminio, matFilme, travessaOval, rodelaLaranja, relogioPlaca } from './pecas73.js';
import { tigelinha, PiscaPisca, gorroNatal, placaFaltam, placaSerie, placaTexto } from './pecas75.js';
import { JarraMedida, potinho, saleiro, luvaTermica } from './pecas78.js';
import { Chester, PELE, mixPele, FatiaPeito, Termometro, alecrim, uvas, LiqMarinada, Germes, tendaAluminio, poca } from './pecas83.js';
import { Noel, Rena, bocaDe, falar, aberturaFala, falaBoca, polegar } from './natalinos.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['cru', 'cor', 'geladeira', 'nunca', 'lava', 'laranja', 'sal', 'louro', 'cento', 'manteiga', 'teimoso', 'termômetro', 'quatro', 'vinte', 'suculento', 'sete'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const PI = Math.PI;

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    cru: q('cru'), que: q('Que'), porra: q('porra'), noel1: q('Noel'), ue: q('Ué'), lindo: q('lindo'), eu: q('Eu'), cor1: q('cor'),
    trend: q('Trend'), chester1: q('chester'),
    descongela: q('Descongela'), geladeira1: q('geladeira'), dois: q('dois dias'), dias: q('dias'), napia: q('Na pia'), nunca: q('nunca'),
    e1: q('E não'), lava: q('lava'), agua: q('água'), espalha: q('espalha'), bacteria: q('bactéria'),
    bate: q('Bate'), duasC: q('duas cebolas'), seis1: q('seis dentes'), duasCol: q('duas colheres'), paprica: q('páprica'), noz: q('noz-moscada'),
    meio: q('meio litro'), laranja: q('laranja'), fio: q('fio'), oleo: q('óleo'),
    pouco: q('Pouco'), temperado: q('temperado'),
    rega: q('Rega'), dentro: q('dentro'), fora2: q('fora', 2), folha: q('folha'), seisH: q('seis horas'), geladeira2: q('geladeira', 2),
    forno: q('Forno'), graus1: q('graus'), papel1: q('papel-alumínio'), sem1: q('sem encostar'), umaH: q('uma hora'),
    sem2: q('Sem papel'), pincela: q('pincela'), manteiga: q('manteiga'), doura: q('doura'), quarenta: q('quarenta'),
    dourou: q('Dourou'), pode: q('Pode'), tira: q('Tira nada'), velho: q('velho'),
    parece: q('Parece'), cor2: q('cor', 2), prova: q('prova'), quem: q('quem manda'), termometro: q('termômetro'),
    setenta: q('Setenta'), coxa: q('coxa'), peito: q('peito'),
    descansa: q('Descansa'), vinte: q('vinte minutos'),
    ho: q('Ho'), suculento: q('Suculento'), osso2: q('osso', 2),
    parabens: q('Parabéns'), agora: q('Agora'), chester2: q('chester', 2), faltam: q('Faltam'), segue: q('Segue'),
  };
  const FIM = tempos.duracao + 0.6;
  const TB0 = T.oleo + 0.35;                                        // liga o liquidificador
  const B = {
    g1: T.que - 0.32, s: T.trend - 0.15, ge: T.descongela - 0.12, pi: T.napia - 0.12, la: T.e1 - 0.12,
    li: T.bate - 0.12, li2: T.noz - 0.15, sa: T.pouco - 0.12, re: T.rega - 0.12, fo: T.forno - 0.12, dr: T.sem2 - 0.12,
    br: T.dourou - 0.25, be: T.parece - 0.1, te: T.setenta - 0.25, de: T.descansa - 0.12, el: T.ho - 0.2, fe: T.parabens - 0.15, fa: T.faltam - 0.1,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  coz.g.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.position;
    if (p.x > 2.38 && p.x < 3.25 && p.z > -1.0 && p.z < -0.2 && p.y > 0.3) o.visible = false;
    if (p.x > 2.05 && p.x < 2.32 && p.z > -0.92 && p.z < -0.7 && p.y > 0.9 && p.y < 1.4) o.visible = false;
  });
  const fg = fogao(); scene.add(fg.g);
  const TOPO = 0.92;
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  il.children.slice(5).forEach((o) => (o.visible = false));
  const GL = [2.83, 0, -0.64];
  const gel = new Geladeira(); gel.g.scale.setScalar(1.1); gel.g.position.set(...GL); scene.add(gel.g);
  gel.g.traverse((o) => { if (o.isMesh && Math.abs(o.position.x + 0.22) < 1e-3 && Math.abs(o.position.y - 1.056) < 1e-3) o.visible = false; });
  const PRAT = [GL[0] + 0.02, 0.95 * 1.1 + 0.007, -0.64];
  const FORNO = [1.12, 0.92, -0.64];
  const forno = new FornoBancada(); forno.g.position.set(...FORNO); scene.add(forno.g);
  const fornoW = (p) => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(V.set(...p)).toArray(); };
  const piscas = [
    new PiscaPisca(scene, [[-2.47, 1.48, -0.935], [-2.475, 1.8, -0.935], [-2.45, 2.16, -0.935], [-2.2, 2.11, -0.935], [-2.0, 2.15, -0.935], [-1.8, 2.11, -0.935], [-1.55, 2.17, -0.935], [-1.35, 2.06, -0.965], [-1.1, 2.12, -0.965], [-0.86, 2.05, -0.965], [-0.68, 2.11, -0.965]], 46),
    new PiscaPisca(scene, [[-0.66, 2.09, -0.765], [-0.33, 2.04, -0.765], [0, 2.09, -0.765], [0.33, 2.04, -0.765], [0.66, 2.09, -0.765]], 22),
    new PiscaPisca(scene, [[0.75, 1.745, -0.62], [1.15, 1.7, -0.62], [1.55, 1.745, -0.62], [1.95, 1.7, -0.62], [2.33, 1.745, -0.62]], 22),
  ];

  // posições
  const PG = [-0.55, TOPO, 0.82];                                  // travessa do gancho
  const RG = [-0.93, 0, 0.28], NG = [-0.17, 0, 0.28];                 // gancho: Rena e Noel
  const CHS = [-0.55, 0, 0.16];                                     // Cozinheira atrás da ilha
  const WL = [-0.22, TOPO, 0.74];                                   // liquidificador
  const WP0 = [-0.98, TOPO, 0.74];                                  // assadeira (cru) no plano do sal
  const WP = [-0.62, TOPO, 0.8];                                    // assadeira da marinada
  const PANB = [1.96, TOPO, -0.6];                                  // (não usada: a assadeira fica na grade)
  const WB = [-0.55, TOPO, 0.76];                                   // assadeira dourada (briga e termômetro)
  const TH0 = [-0.3, TOPO + 0.025, 0.6];                             // termômetro deitado na ilha
  const WD = [-0.55, TOPO, 0.8];                                    // tábua do descanso
  const WF = [-0.55, TOPO, 0.74];                                   // travessa pronta
  const RB = [-0.93, 0, 0.28], NB = [-0.17, 0, 0.28];               // briga / elogio (a dois)
  const RW = [-1.38, 0, 0.3], NW = [0.28, 0, 0.3];                  // os três juntos (plano aberto)
  void PANB;

  // ---------------------------------------------------------------- personagens
  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const gorro = gorroNatal(); gorro.position.set(0, 1.0, -0.07); gorro.rotation.set(-0.12, 0, 0.05); chef.cab.g.add(gorro);
  const dedo = (cor) => malha(new THREE.CapsuleGeometry(0.016, 0.05, 3, 6).translate(0, 0.05, 0), mat(cor, { rugosidade: 0.85 }));
  const dedoC = chef.bracos.map((br) => { const d = dedo('#d9a27a'); br.mao.add(d); return d; });
  const noel = new Noel(); noel.g.scale.setScalar(1.3); scene.add(noel.g);
  const dedoN = noel.bracos.map((br) => { const d = dedo('#d9a27a'); br.mao.add(d); return d; });
  const polN = polegar(); noel.bracos[1].mao.add(polN);
  const rena = new Rena(); rena.g.scale.setScalar(1.2); scene.add(rena.g);
  const dedoR = rena.bracos.map((br) => { const d = dedo('#3a2618'); br.mao.add(d); return d; });
  const polR = polegar('#3a2618'); rena.bracos[1].mao.add(polR);
  const luva = luvaTermica(); luva.scale.setScalar(1.1); scene.add(luva);
  const abrB = aberturaFala(tempos.palavras, 'bea'), abrR = aberturaFala(tempos.palavras, 'rena');
  const bocaN = bocaDe(tempos.palavras, 'noel');

  // ---------------------------------------------------------------- objetos
  const A = new Chester(); scene.add(A.g);
  // travessa com enfeites (grupo único: sobe inteira no fecho)
  const pratoG = grupo(); scene.add(pratoG);
  const trav = travessaOval(); trav.scale.setScalar(1.25); pratoG.add(trav);
  const YT = 0.012;
  const garn = [];
  [[-0.27, 0.07], [-0.26, -0.08], [0.27, -0.03], [0.1, -0.17]].forEach(([x, z], i) => { const r = rodelaLaranja(0.034); r.position.set(x, YT + 0.002, z); r.rotation.set(0.05, i, 0.05); pratoG.add(r); garn.push(r); });
  [[-0.13, 0.165, 0.35], [0.02, -0.185, -0.15], [0.22, 0.05, 1.2]].forEach(([x, z, ry], i) => { const a = alecrim(0.12, i + 1); a.position.set(x, YT, z); a.rotation.y = ry; pratoG.add(a); garn.push(a); });
  const uvR = uvas('#5a2468'); uvR.position.set(-0.235, YT, 0.13); uvR.rotation.y = 0.5; pratoG.add(uvR); garn.push(uvR);
  const uvV = uvas('#a9c25a', 11, 5); uvV.position.set(0.2, YT, -0.12); uvV.rotation.y = -0.6; pratoG.add(uvV); garn.push(uvV);
  const fatias = [0, 1, 2, 3].map((i) => { const f = new FatiaPeito(); f.g.position.set(0.07 + 0.045 * i, YT + 0.003 + 0.0045 * i, 0.155 - 0.008 * i); f.g.rotation.set(0, 0.3 - 0.12 * i, -0.1); pratoG.add(f.g); return f; });
  const fatiaG = new FatiaPeito(0.07, 0.035, 0.01); scene.add(fatiaG.g);                       // a do garfo do Noel
  const gar = garfo(); gar.scale.setScalar(0.55); scene.add(gar);
  const GAR_PEGA = [0, 0.3, 0], GAR_PONTA = [0, 0.0, 0];
  const pan = new Assadeira(); scene.add(pan.g);
  const th = new Termometro(); th.g.scale.setScalar(1.3); scene.add(th.g);
  const faca = AC.faca(); faca.scale.setScalar(1.5); scene.add(faca);
  const pocaR = poca(); scene.add(pocaR);
  const tab = tabua(0.64, 0.46); scene.add(tab);
  const enfT = [rodelaLaranja(0.034), rodelaLaranja(0.034), alecrim(0.12, 7), alecrim(0.11, 8), uvas('#5a2468', 11, 9)];
  [[0.25, 0.012, 0.14, 0.3], [0.21, 0.012, 0.19, 1.1], [-0.2, 0.008, 0.17, 0.4], [0.24, 0.008, -0.12, -0.6], [-0.24, 0.008, -0.12, 0.9]].forEach(([x, y, z, r], i) => { enfT[i].position.set(x, 0.016 + y, z); enfT[i].rotation.y = r; tab.add(enfT[i]); });
  const liq = new LiqMarinada(); scene.add(liq.g);
  const liqR = new LiqMarinada(); scene.add(liqR.g);
  liq.ped.material.color.set('#ffffff'); liqR.ped.material.color.set('#ffffff');
  liqR.g.children.forEach((o) => { if (o !== liqR.copo) o.visible = false; });
  const BICO_R = [-0.09, 0.38, 0], PEGA_R = [0.118, 0.275, 0];
  const tgCeb = tigelinha('#ffffff'); tgCeb.scale.setScalar(1.35); scene.add(tgCeb);
  const tgAlho = tigelinha('#ffffff'); tgAlho.scale.setScalar(1.2); scene.add(tgAlho);
  const monte = (tg, geo, cor, n, s0, esc = [1, 0.7, 1]) => {
    const m = instanciado(geo, mat(cor, { rugosidade: 0.5 }), n); tg.add(m);
    const P = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = i === 0 ? 0 : 0.013 + 0.011 * (i % 3); return [Math.cos(a) * r, 0.016 + (i < 5 ? 0 : 0.011), Math.sin(a) * r, a]; });
    return (k) => { const nn = Math.round(n * clamp(k)); for (let i = 0; i < n; i++) { if (i >= nn) { m.setMatrixAt(i, ZERO); continue; } const [x, y, z, a] = P[n - 1 - i]; poe(m, i, x, y, z, s0 * esc[0], s0 * esc[1], s0 * esc[2], qEuler(0.3 * i, a, 0.2)); } m.instanceMatrix.needsUpdate = true; };
  };
  const GEO_CEB = tremer(new THREE.BoxGeometry(1, 0.7, 1, 2, 1, 2), 0.06, 3);
  const GEO_ALHO = new THREE.SphereGeometry(1, 10, 8);
  const monteCeb = monte(tgCeb, GEO_CEB, '#f3ead6', 9, 0.013);
  const monteAlho = monte(tgAlho, GEO_ALHO, '#f6efdc', 6, 0.009, [0.8, 0.75, 1.3]);
  const col = AC.colherSopa(); col.scale.setScalar(1.25); scene.add(col);
  const pap = malha(new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), mat('#c2341a', { rugosidade: 0.9 }), [0, 0.002, 0], undefined, [0.02, 0.012, 0.026]); col.add(pap);
  const potNoz = potinho(0.035, '#ffffff', '#8a5526'); potNoz.scale.setScalar(1.2); scene.add(potNoz);
  const jarra = new JarraMedida(); jarra.g.scale.setScalar(1.15); scene.add(jarra.g);
  const oleo = AC.garrafaOleo(); oleo.scale.setScalar(1.05); scene.add(oleo);
  const sal = saleiro(); sal.scale.setScalar(1.3); scene.add(sal);
  const SAL_PEGA = [0.042, 0.045, 0], SAL_BICO = [0, 0.1, 0];
  const louros = [0, 1, 2].map(() => { const l = folhaLouro(0.045); scene.add(l); return l; });
  const filmeT = tendaAluminio(matFilme(), 0.5, 0.35, 0.12); filmeT.children[0].renderOrder = 7; scene.add(filmeT);
  const tenda = tendaAluminio(matAluminio(), 0.5, 0.36, 0.13); scene.add(tenda);
  const pinc = AC.pincel(); pinc.scale.setScalar(1.3); scene.add(pinc);
  const potMant = potinho(0.045, '#ffffff', '#f2cf5a', false); potMant.scale.setScalar(1.1); scene.add(potMant);
  const POTM = [1.66, 0.92, -0.42];
  const setaO = seta({ cor: '#ff2a1a', tam: 0.1 });
  setaO.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff1e12', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 11; o.castShadow = false; } }); scene.add(setaO);
  const X1 = xis(0.1); scene.add(X1);
  X1.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false, depthTest: false, transparent: true }); o.renderOrder = 11; o.castShadow = false; } });
  // efeitos
  const fioRosa = new Fio(scene, '#d65a70', { opacidade: 0.92 });
  const fioAgua = new Fio(scene, '#8fd0f2', { opacidade: 0.85 });
  const fioSuco = new Fio(scene, '#f39a1e', { opacidade: 0.92 });
  const fioOleo = new Fio(scene, '#f3d36b', { opacidade: 0.85 });
  const fioMar = new Fio(scene, '#dc6a2e', { opacidade: 0.98 });
  const fios = [fioRosa, fioAgua, fioSuco, fioOleo, fioMar];
  fioMar.mt.roughness = 0.2;
  const quedaCeb = new Queda(scene, GEO_CEB, mat('#f3ead6', { rugosidade: 0.5 }), 9, { jit: 0.02 });
  const quedaAlho = new Queda(scene, GEO_ALHO, mat('#f6efdc', { rugosidade: 0.5 }), 6, { jit: 0.02, esc: [0.8, 0.75, 1.3] });
  const poPap = new AC.Po(scene, '#c2341a', { n: 50, nuvem: 6 });
  const poNoz = new AC.Po(scene, '#8a5526', { n: 30, nuvem: 4 });
  const poSal = new AC.Po(scene, '#ffffff', { n: 20, nuvem: 2 });
  const germ = new Germes(scene, 30);
  const vapor = new Nuvem(scene, 18, '#ffffff', { opacidade: 0.62, ordem: 9 });
  const conf = new Confete(scene, 140);
  const faisc = new Faiscas(scene, 18);
  const luzF = new THREE.PointLight('#fff1dd', 0, 1.8, 2); scene.add(luzF);
  // placas
  const pl = (linhas, o = {}) => { const m = placaLinhas(linhas, { larg: o.larg ?? 0.62, lh: o.lh ?? 0.085, fonte: 0.62, faixa: o.faixa }); scene.add(m); return m; };
  const plGel = pl(['DESCONGELA NA', 'GELADEIRA: ~2 DIAS']);
  const plLava = pl(['NÃO LAVA', 'ÁGUA ESPALHA BACTÉRIA']);
  const plMar1 = pl(['2 CEBOLAS', '6 DENTES DE ALHO', '2 COL. CHÁ PÁPRICA'], { lh: 0.072 });
  const plMar2 = pl(['+ NOZ-MOSCADA', '½ L SUCO DE LARANJA', '1 FIO DE ÓLEO'], { lh: 0.072 });
  const plSal = pl(['POUCO SAL', 'JÁ VEM TEMPERADO']);
  const plRega = pl(['REGA DENTRO E FORA', '+ FOLHA DE LOURO']);
  const plSeis = pl(['COM FILME', '6 H DE GELADEIRA']);
  const plForno = pl(['180 °C · 1 H', 'PAPEL SEM ENCOSTAR']);
  const plDoura = pl(['SEM PAPEL, MANTEIGA', '+ ~40 MIN DOURANDO']);
  const plTermo = pl(['74 °C', 'NA COXA E NO PEITO']);
  const plDesc = pl(['DESCANSA 20 MIN', 'ANTES DE CORTAR']);
  const rel = relogioPlaca(); scene.add(rel);
  const cal = new Calendario([22, 23, 24]);
  cal.g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.material.depthWrite = false; } o.renderOrder = 14; });
  cal.folhas.forEach((f, i) => f.traverse((o) => (o.renderOrder = 15 + (3 - i))));
  cal.g.userData.larg = 0.21; scene.add(cal.g);
  const plNome = placaTexto(['CHESTER', 'ASSADO'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 }); scene.add(plNome);
  const plSerie = placaSerie(13, false), plCanto = placaSerie(13, true); scene.add(plSerie, plCanto);
  const plFaltam = placaFaltam('FALTAM', '7'); scene.add(plFaltam);
  const placas = [plGel, plLava, plMar1, plMar2, plSal, plRega, plSeis, plForno, plDoura, plTermo, plDesc, rel, cal.g, plNome, plSerie, plCanto, plFaltam];

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.5, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.97), az + (o.gira ?? 1), el + (o.sobe ?? 0.5), fov, ty, tx) };
  };
  const MEIO = (t, o = {}) => P(t, [o.x ?? CHS[0], o.y ?? 1.62, o.z ?? 0.22], o.d ?? 2.35, o.az ?? 0, o.el ?? 5, { ty: 0.58, empurra: 0.98, gira: 0.6, ...o });
  const CLOSE = (t, alvo, o = {}) => P(t, alvo, o.d ?? 0.75, o.az ?? 0, o.el ?? 58, { ty: 0.55, empurra: 0.96, ...o });
  const RACK_P = fornoW([-0.09, 0.1175, 0.24]);
  const cam = roteiroCamera([
    CLOSE(0, add3(PG, [-0.09, 0.075, 0.09]), { d: 0.74, el: 32, az: -22, empurra: 0.84, gira: 5, ty: 0.52 }),
    MEIO(B.g1, { x: -0.55, y: 1.5, d: 3.9, el: 8, ty: 0.46 }),
    MEIO(B.s, { x: CHS[0], d: 2.8 }),
    P(B.ge, [GL[0], 1.1, -0.5], 1.95, -12, 24, { ty: 0.55 }),
    CLOSE(B.pi, [SX, 0.95, -0.64], { d: 0.95, el: 50 }),
    CLOSE(B.la, [SX, 0.93, -0.62], { d: 1.0, el: 36, az: 14, voo: 0.7, ty: 0.64 }),
    CLOSE(B.li, add3(WL, [0, 0.27, 0]), { d: 1.0, el: 44, az: -4 }),
    CLOSE(B.li2, add3(WL, [0, 0.27, 0]), { d: 0.95, el: 46, az: 10, voo: 0.7 }),
    MEIO(B.sa, { x: -0.48, d: 2.7 }),
    CLOSE(B.re, add3(WP, [0, 0.1, 0]), { d: 0.95, el: 48 }),
    P(B.fo, add3(RACK_P, [0.05, 0.1, 0.05]), 1.3, 22, 18, { ty: 0.5 }),
    P(B.dr, add3(RACK_P, [0.12, 0.1, 0.06]), 1.5, 14, 18, { ty: 0.52 }),
    MEIO(B.br, { x: -0.55, y: 1.5, d: 3.9, el: 8, ty: 0.46, az: 6 }),
    MEIO(B.be, { x: -0.55, y: 1.42, d: 5.0, el: 7, ty: 0.45 }),
    CLOSE(B.te, add3(WB, [-0.02, 0.1, 0.06]), { d: 0.95, el: 34, az: 24, ty: 0.64 }),
    CLOSE(B.de, add3(WD, [0, 0.08, 0]), { d: 0.85, el: 38, az: 22, empurra: 0.88, gira: 6 }),
    MEIO(B.el, { x: -0.55, y: 1.42, d: 3.9, el: 14, ty: 0.42, az: -5 }),
    MEIO(B.fe, { x: -0.55, y: 1.8, d: 4.0, el: 5, ty: 0.54 }),
    MEIO(B.fa, { x: -0.55, y: 1.42, d: 5.2, el: 7, ty: 0.45, voo: 0.8 }),
  ]);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0, fase = 0, amp = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(fase, amp); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const prende = (quem, obj, i, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = quem.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const poePonto = (obj, rot, p, alvo, ordem = 'XYZ') => {
    obj.rotation.set(rot[0], rot[1], rot[2], ordem); obj.position.set(0, 0, 0); obj.updateMatrixWorld(true);
    const b = obj.localToWorld(V.set(...p)); obj.position.set(alvo[0] - b.x, alvo[1] - b.y, alvo[2] - b.z); obj.updateMatrixWorld(true);
  };
  const PBc = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const PBn = new Set(noel.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const PBr = new Set(rena.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (who, PB, v) => who.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (who, alvo, maxB = 0.06) => {
    const lp = who.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = who.cab.g.position.y;
    who.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const ESPERA = (pos, s, rot = 0) => { const lx = s * 0.36, lz = 0.42; return [pos[0] + lx * Math.cos(rot) + lz * Math.sin(rot), 1.8, pos[2] - lx * Math.sin(rot) + lz * Math.cos(rot)]; };
  const SAI_D = [0.22, 0.5, -0.35], SAI_E = [-0.22, 0.5, -0.35];
  const todos = [A.g, pratoG, fatiaG.g, gar, pan.g, th.g, faca, pocaR, tab, liq.g, liqR.g, tgCeb, tgAlho, col, potNoz, jarra.g, oleo, sal, ...louros, filmeT, tenda, pinc, potMant, setaO, X1, luva];
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  /** travessa (e enfeites) em pos; o chester por cima. o: {rx, esc, garn, fat, ry, cz}. */
  const poePrato = (pos, o = {}) => {
    const esc = o.esc ?? 1;
    pratoG.visible = true; pratoG.position.set(...pos); pratoG.rotation.set(o.rx ?? 0, 0, 0); pratoG.scale.setScalar(esc);
    garn.forEach((g) => (g.visible = o.garn ?? true));
    fatias.forEach((f) => (f.g.visible = !!o.fat));
    pratoG.updateMatrixWorld(true);
    A.g.visible = true; A.g.position.set(...local(pratoG, [0, YT - 0.001, 0])); A.g.rotation.set(o.rx ?? 0, o.ry ?? -0.35, 0, 'XYZ'); A.g.scale.setScalar(o.cz ?? 1);
    A.g.updateMatrixWorld(true);
  };
  const poeChester = (pos, ry = -0.35, esc = 1) => { A.g.visible = true; A.g.position.set(...pos); A.g.rotation.set(0, ry, 0); A.g.scale.setScalar(esc); A.g.updateMatrixWorld(true); };
  const brilho = (k = 0.5, off = [0.15, 0.45, 0.45]) => { const p = local(A.g, off); luzF.position.set(...p); luzF.intensity = k; };
  const luvaEm = (who, i) => {
    const br = who.bracos[i];
    who.g.updateMatrixWorld(true);
    const m = br.mao.getWorldPosition(new THREE.Vector3());
    const c = br.cot.getWorldPosition(new THREE.Vector3());
    const d = m.clone().sub(c).normalize();
    let z = UP.clone().addScaledVector(d, -d.y);
    if (z.lengthSq() < 1e-4) z.set(0, 0, 1);
    z.normalize();
    const x = new THREE.Vector3().crossVectors(d, z).normalize();
    luva.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
    luva.position.copy(m).addScaledVector(d, -0.03);
    luva.visible = true;
    br.mao.visible = false;
  };

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    for (const f of fios) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    quedaCeb.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01); quedaAlho.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.01);
    poPap.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); poNoz.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]); poSal.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0]);
    germ.esconder();
    vapor.set([0, 0, 0], 0, t);
    conf.set([0, 0, 0], 1e9, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    luzF.intensity = 0;
    gorro.visible = t >= B.fe;
    dedoC.forEach((d) => (d.visible = false)); dedoN.forEach((d) => (d.visible = false)); dedoR.forEach((d) => (d.visible = false));
    polN.visible = false; polR.visible = false;
    chef.bracos.forEach((br) => (br.mao.visible = true)); noel.bracos.forEach((br) => (br.mao.visible = true));
    const kp = t > T.faltam - 0.1 ? S(t, T.faltam - 0.1, T.faltam + 0.4) : 0;
    piscas.forEach((p) => p.set(t, 0.55, kp));
    gel.abrir(0); cal.set([0, 0]);
    forno.porta_(0); forno.gradeFora(0); forno.calor(0, t); forno.visor(''); forno.gira(0, 0); forno.mVidro.opacity = 0.32;
    liq.copo.visible = true; liq.pedacos(0, 0, t); liq.liquido(0);
    pocaR.material.color.set('#d8667a');
    let cm = null, rm = null, nm = null;
    let exC = 'feliz', exR = 'feliz', exN = 'feliz';
    const depois = [];

    /** objeto que entra, inclina com o bico parado em `alvo` e sai. lado +1: vem da direita; -1: da esquerda (vira em y). */
    const despeja = (obj, bico, alvo, t0, t1, ang, lado) => {
      if (t < t0 - 0.45 || t > t1 + 0.45) return -1;
      const entra = S(t, t0 - 0.45, t0), volta = S(t, t1, t1 + 0.45);
      const vira = S(t, t0, t0 + 0.3) * (1 - S(t, t1 - 0.25, t1));
      poePonto(obj, lado > 0 ? [0, 0, ang * vira] : [0, PI, ang * vira], bico, add3(alvo, [lado * 0.06 * (1 - vira), 0.14 * (1 - vira), 0]), 'YXZ');
      const sai = lado > 0 ? SAI_D : SAI_E;
      obj.position.add(V2.set(...mix3(sai, [0, 0, 0], entra))).add(V2.set(...mix3([0, 0, 0], sai, volta)));
      obj.updateMatrixWorld(true);
      obj.visible = true;
      return vira;
    };
    const descanso = (s) => [s * 0.3, 0.55, 0.08];

    if (t < B.s) {
      // ============ GANCHO: a faca corta a coxa do chester dourado; por dentro, perto do osso, cru e rosado
      sombra([PG[0], 0.95, PG[2]]);
      poePrato(PG);
      const kab = S(t, 0.2, 0.95);
      A.aplicar({ ...PELE.dou, abre: kab, cozido: false });
      brilho(0.45);
      // poça de caldo rosado que cresce embaixo da coxa aberta
      const kp2 = S(t, 0.55, 2.4);
      pocaR.visible = kp2 > 0.01;
      if (pocaR.visible) { pocaR.position.set(...A.local([-0.05, 0.004, 0.175])); pocaR.scale.set(0.055 * kp2, 1, 0.034 * kp2); pocaR.rotation.set(0, -0.35, 0); }
      fioRosa.set(t, 0.6, B.s, () => A.local([-0.045, 0.055, 0.148]), A.local([-0.05, 0.006, 0.172]), 0.0032);
      if (t < B.g1) {
        // close: a faca (no casco da Rena) desce na junta e afasta a coxa
        faca.visible = true;
        const J = A.local([-0.03, 0.105, 0.11]);
        const desce = S(t, -0.1, 0.45), abre = S(t, 0.3, 0.95), sai = S(t, 1.05, 1.5);
        const tip = add3(J, [0.01 * abre, 0.11 * (1 - desce) - 0.055 * desce + 0.09 * sai, 0.03 * abre + 0.05 * sai]);
        poePonto(faca, [0.15 + 0.25 * abre, -0.35, -0.2 - 0.25 * sai], faca.userData.bico, tip);
        rm = { pos: add3(PG, [0.45, -PG[1], -0.42]), rot: -0.5, mb: { mundo: local(faca, faca.userData.pega) }, semCorpo: true, maoEsc: 0.42, fino: 0.3, semA: true };
        depois.push(() => prende(rena, faca, 1, faca.userData.pega));
        // seta vermelha apontando o osso cru
        const ks = t < T.cru - 0.1 ? 0 : pop(t, T.cru - 0.1, 0.35);
        setaO.visible = ks > 0.01;
        if (setaO.visible) { setaO.quaternion.identity(); setaO.position.set(...add3(A.local([-0.06, 0.09, 0.2]), [0, 0.02 + 0.008 * Math.abs(Math.sin(t * 7)), 0])); setaO.scale.setScalar(ks); }
      } else {
        // plano a dois: a Rena enojada aponta e cobra o Noel; o Noel de luva, orgulhoso e depois sem graça
        faca.visible = true; faca.rotation.set(-PI / 2, 0, PI / 2 + 0.2); faca.position.set(...add3(PG, [0.42, 0.012, 0.1]));
        const alvoC = A.local([0, 0.1, 0.05]);
        posa(rena, RG, 0.3); posa(noel, NG, -0.3);
        const rostoN = local(noel.cab.g, [0, 0, 0.2]), rostoR = local(rena.cab.g, [0, 0, 0.2]);
        // Rena
        const ap = S(t, B.g1 + 0.1, T.que + 0.1) * (1 - S(t, T.noel1 - 0.2, T.noel1 + 0.15));
        const cobra = S(t, T.noel1 - 0.2, T.noel1 + 0.2) * (1 - S(t, T.ue + 0.4, T.ue + 0.9));
        const cruz = S(t, T.ue + 0.4, T.ue + 0.95);
        const rmb = t < T.noel1 - 0.2 ? { mundo: mix3(local(rena.corpo, descanso(1)), add3(alvoC, [0, 0.25 + 0.01 * Math.sin(t * 9), 0]), ap) }
          : { local: mix3(mix3([0.3, 0.55, 0.08], [0.36, 1.0, 0.36], cobra), [-0.2, 0.9, 0.25], cruz) };
        rm = {
          pos: RG, rot: 0.3, incl: 0.05 * ap,
          ma: { local: mix3([-0.3, 0.55, 0.08], [0.2, 0.86, 0.26], cruz) }, mb: rmb,
          olhar: t < T.noel1 - 0.15 ? alvoC : rostoN,
          cabeca: t > T.porra - 0.05 && t < T.noel1 ? [0, 0.12 * Math.sin((t - T.porra) * 16) * (1 - S(t, T.porra + 0.2, T.noel1)), 0] : [0, 0, 0],
        };
        exR = 'meh';
        if (ap > 0.2) depois.push(() => apontaDedo(rena, dedoR, 1, alvoC, ap));
        // Noel
        const orgulho = S(t, T.ue - 0.1, T.ue + 0.3) * (1 - S(t, T.eu - 0.15, T.eu + 0.2));
        const mostra = S(t, T.eu - 0.15, T.eu + 0.2) * (1 - S(t, T.cor1 - 0.05, T.cor1 + 0.3));
        const ombros = S(t, T.cor1 - 0.05, T.cor1 + 0.35);
        const nma = mix3(mix3(mix3([-0.3, 0.55, 0.1], [-0.3, 1.2, 0.3], orgulho), [-0.36, 0.95, 0.42], mostra), [-0.42, 0.82, 0.25], ombros);
        const nmb = mix3([0.3, 0.6, 0.1 + 0.02 * Math.sin(t * 2)], [0.42, 0.82, 0.25], ombros);
        nm = {
          pos: NG, rot: -0.3, incl: -0.04 * orgulho, luva: true,
          ma: { local: nma }, mb: { local: nmb },
          olhar: t < T.noel1 - 0.1 ? alvoC : t < T.ue + 0.4 ? rostoR : t < T.cor1 ? c.pos : rostoR,
          cabeca: [0, 0, 0.1 * ombros * Math.sin(t * 5)],
        };
        exN = t < T.noel1 ? 'meh' : t < T.cor1 + 0.1 ? 'feliz' : 'meh';
      }
    } else if (t < B.ge) {
      // ============ SÉRIE: plano médio, fala natural (mão acompanha de leve), piscadinha no "chester"
      sombra([CHS[0], 0.95, 0.5]);
      poePrato(add3(WF, [0.42, 0, 0.0]), { esc: 0.75, garn: false });
      A.aplicar(PELE.cong);
      const fala = S(t, T.trend - 0.1, T.trend + 0.4) * (1 - S(t, T.chester1 + 0.6, T.chester1 + 1.1));
      const u = t - T.trend;
      const maoB = mix3([0.3, 0.5, 0.08], [0.27 + 0.02 * Math.sin(u * 2.3), 0.8 + 0.035 * Math.sin(u * 3.1) + 0.015 * Math.sin(u * 7.3), 0.26 + 0.02 * Math.sin(u * 1.9)], fala);
      const maoA = mix3([-0.3, 0.5, 0.08], [-0.3 + 0.01 * Math.sin(u * 1.7), 0.56 + 0.012 * Math.sin(u * 2.1 + 1), 0.12], fala);
      cm = { pos: CHS, rot: 0, ma: { local: maoA }, mb: { local: maoB }, olhar: c.pos, semPiscar: t > T.chester1 - 0.6 && t < T.chester1 + 0.8 };
      const tw = T.chester1;
      if (t > tw && t < tw + 0.3) exC = 'pisca';
      const incl = -0.15 * S(t, tw - 0.08, tw + 0.08) * (1 - S(t, tw + 0.28, tw + 0.5));
      cm.cabeca = [0.03 * Math.sin(u * 2.6), 0.04 * Math.sin(u * 1.3), 0.03 * Math.sin(u * 1.9) + incl];
      cm.tronco = 0.012 * Math.sin(u * 2.2 + 0.6);
    } else if (t < B.pi) {
      // ============ geladeira: o chester congelado (na embalagem) entra na prateleira; calendário vira 2 dias
      sombra([GL[0], 0.95, -0.5]);
      gel.abrir(0.74);
      const g0 = B.ge, g1 = T.geladeira1 + 0.55, g2 = g1 + 0.35;
      const POS0 = [GL[0], 1.16, -0.05], POS1 = PRAT;
      const k = S(t, g0, g1);
      const pos = mix3(POS0, POS1, k); pos[1] += 0.035 * Math.sin(PI * k);
      poePrato(pos, { esc: 0.75, garn: false, ry: 0 });
      A.aplicar({ ...PELE.cong, gelo: 1 });
      const CHG = [GL[0], 0, 0.05];
      const bE = local(pratoG, [-0.255, 0.03, 0]), bD = local(pratoG, [0.255, 0.03, 0]);
      const FORA = (s) => [GL[0] + s * 0.25, 0.75, 0.3];
      cm = { pos: CHG, rot: PI, olhar: POS1, semCorpo: true, maoEsc: 0.5 };
      cm.ma = { mundo: t < g1 ? bD : mix3(bD, FORA(1), S(t, g1, g2 + 0.2)) };
      cm.mb = { mundo: t < g1 ? bE : mix3(bE, FORA(-1), S(t, g1, g2 + 0.2)) };
      cal.set([S(t, T.dois - 0.05, T.dois + 0.35), S(t, T.dias, T.dias + 0.4)]);
    } else if (t < B.li) {
      // ============ pia: descongelar na pia, nunca (X); lavar espalha bactéria (torneira aberta, bactérias verdes, X)
      sombra([SX, 0.95, -0.6]);
      const PIA = [SX - 0.02, 0.811, -0.66];
      poeChester(PIA, 0.15);
      if (t < B.la) {
        A.aplicar({ ...PELE.cong, gelo: 0.7 });
        pocaR.visible = true; pocaR.material.color.set('#bfe6f5');
        pocaR.position.set(...add3(PIA, [0.03, 0.002, 0.02])); pocaR.scale.set(0.24, 1, 0.15); pocaR.rotation.set(0, 0, 0);
        xisEm(add3(PIA, [0, 0.24, 0.06]), t < T.nunca - 0.1 ? 0 : pop(t, T.nunca - 0.1, 0.35) * (1 - S(t, B.la - 0.3, B.la)), 1.3);
      } else {
        A.aplicar(PELE.cru);
        const topo = A.sup([0.05, 1, 0.1], 0.004);
        fioAgua.set(t, B.la, B.li + 1, coz.bicoTorneira, topo, 0.011);
        const ALVOS = [[SX - 0.42, 0.925, -0.55], [SX + 0.44, 0.925, -0.58], [SX - 0.38, 0.925, -0.38], [SX + 0.38, 0.925, -0.4], [SX - 0.05, 0.925, -0.36], [SX - 0.2, 0.925, -0.36], [SX + 0.18, 0.925, -0.37], [SX + 0.42, 0.925, -0.8], [SX - 0.42, 0.925, -0.82]];
        germ.set(t, T.agua + 0.05, T.bacteria + 0.4, topo, ALVOS, 0.013);
        xisEm(add3(PIA, [0, 0.26, 0.08]), t < T.bacteria ? 0 : pop(t, T.bacteria, 0.35), 1.3);
      }
    } else if (t < B.sa) {
      // ============ liquidificador: cebola, alho, páprica, noz-moscada, suco de laranja e fio de óleo; bate
      sombra([WL[0], 0.95, WL[2]]);
      liq.g.visible = true; liq.g.position.set(...WL); liq.g.rotation.set(0, 0, 0);
      const CP = [WL[0] - 0.04, 0, 0.12];
      cm = { pos: CP, rot: 0, olhar: WL, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      const tc = [T.duasC - 0.15, T.seis1 - 0.12], ta = [T.seis1 - 0.02, T.duasCol - 0.22], tp = [T.duasCol - 0.1, T.noz - 0.35];
      const tn = [T.noz - 0.05, T.meio - 0.22], ts = [T.meio - 0.1, T.fio - 0.38], to = [T.fio - 0.3, T.oleo + 0.15];
      const tb0 = TB0;
      const nC = S(t, tc[0] + 0.3, tc[1] - 0.05), nA = S(t, ta[0] + 0.3, ta[1] - 0.05);
      const nS = S(t, ts[0] + 0.3, ts[1] - 0.1), nO = S(t, to[0] + 0.3, to[1] - 0.1);
      const bate = S(t, TB0 + 0.1, TB0 + 0.9);
      liq.pedacos((14 * nC + 8 * nA) / 22, bate, t);
      liq.liquido(0.72 * nS + 0.06 * nO, S(t, tp[0] + 0.4, tp[1] - 0.1), '#f7a12c');
      const boca = add3(WL, [0, 0.135 + 0.245, 0]);
      const fundo = () => add3(WL, [0, 0.135 + 0.03 + 0.12 * nS, 0]);
      monteCeb(1 - nC); monteAlho(1 - nA);
      if (despeja(tgCeb, tgCeb.userData.bico, add3(boca, [0.04, 0.05, 0]), tc[0], tc[1], 1.45, 1) >= 0) {
        cm.mb = { mundo: local(tgCeb, tgCeb.userData.pega) };
        depois.push(() => { prende(chef, tgCeb, 1, tgCeb.userData.pega); quedaCeb.set(t, tc[0] + 0.3, tc[1] - 0.1, () => local(tgCeb, tgCeb.userData.bico), fundo(), 0.013); });
      }
      if (despeja(tgAlho, tgAlho.userData.bico, add3(boca, [-0.04, 0.05, 0]), ta[0], ta[1], 1.45, -1) >= 0) {
        cm.ma = { mundo: local(tgAlho, tgAlho.userData.pega) };
        depois.push(() => { prende(chef, tgAlho, 0, tgAlho.userData.pega); quedaAlho.set(t, ta[0] + 0.3, ta[1] - 0.1, () => local(tgAlho, tgAlho.userData.bico), fundo(), 0.01); });
      }
      pap.scale.set(0.02, 0.012 * (1 - S(t, tp[0] + 0.35, tp[1] - 0.2)) + 0.0005, 0.026);
      if (despeja(col, col.userData.bico, add3(boca, [0.03, 0.06, 0]), tp[0], tp[1], 2.1, 1) >= 0) {
        cm.mb = { mundo: local(col, col.userData.pega) };
        depois.push(() => { prende(chef, col, 1, col.userData.pega); poPap.set(t, tp[0] + 0.35, tp[1] - 0.15, local(col, col.userData.bico), fundo(), 0.9); });
      }
      potNoz.userData.conteudo.scale.y = 0.45 * (1 - 0.8 * S(t, tn[0] + 0.3, tn[1] - 0.1)) + 0.01;
      if (despeja(potNoz, potNoz.userData.bico, add3(boca, [-0.03, 0.05, 0]), tn[0], tn[1], 1.7, -1) >= 0) {
        cm.ma = { mundo: local(potNoz, potNoz.userData.pega) };
        depois.push(() => { prende(chef, potNoz, 0, potNoz.userData.pega); poNoz.set(t, tn[0] + 0.3, tn[1] - 0.1, local(potNoz, potNoz.userData.bico), fundo(), 0.7); });
      }
      jarra.nivel(0.85 * (1 - nS), '#f39a1e');
      if (despeja(jarra.g, jarra.bico, add3(boca, [0.05, 0.05, 0]), ts[0], ts[1], 1.75, 1) >= 0) {
        cm.mb = { mundo: local(jarra.g, jarra.pega) };
        depois.push(() => { prende(chef, jarra.g, 1, jarra.pega); fioSuco.set(t, ts[0] + 0.25, ts[1] - 0.15, () => local(jarra.g, jarra.bico), fundo(), 0.009); });
      }
      if (despeja(oleo, oleo.userData.bico, add3(boca, [-0.04, 0.05, 0]), to[0], to[1], 2.0, -1) >= 0) {
        cm.ma = { mundo: local(oleo, oleo.userData.pega) };
        depois.push(() => { prende(chef, oleo, 0, oleo.userData.pega); fioOleo.set(t, to[0] + 0.3, to[1] - 0.15, () => local(oleo, oleo.userData.bico), fundo(), 0.0035); });
      }
      // liga: a mão b aperta o botão
      if (t > tb0 - 0.4) {
        const bt = local(liq.g, [0, 0.06, 0.1]);
        const k = S(t, tb0 - 0.4, tb0);
        cm.mb = { mundo: mix3(ESPERA(CP, 1), add3(bt, [0.0, 0.0, 0.015 - 0.008 * S(t, tb0, tb0 + 0.12)]), k * (1 - S(t, tb0 + 0.35, tb0 + 0.7))) };
      }
    } else if (t < B.re) {
      // ============ plano médio: termina de bater; pitada de sal no copo (saleiro); dedo de "pouquinho"
      sombra([-0.5, 0.95, 0.5]);
      posa(chef, CHS, 0);
      liq.g.visible = true; liq.g.position.set(...WL); liq.g.rotation.set(0, 0, 0);
      const bate = S(t, TB0 + 0.1, TB0 + 0.9);
      liq.pedacos(1, bate, t); liq.liquido(0.78, 1, '#f7a12c');
      pan.g.visible = true; pan.g.position.set(...WP0); pan.caldo(0);
      poeChester(add3(WP0, [0, 0.008, 0]), -0.25); A.aplicar(PELE.cru);
      const S0 = add3(WL, [0.24, 0, -0.1]);
      const s0 = T.pouco - 0.05, s1 = s0 + 0.45, sh0 = s1 + 0.05, sh1 = T.temperado - 0.05, s2 = sh1 + 0.45;
      const sobre = add3(WL, [0.02, 0.5, 0.0]);
      const shake = S(t, sh0, sh0 + 0.1) * (1 - S(t, sh1 - 0.1, sh1));
      let sp;
      if (t < s0) sp = S0;
      else if (t < s1) { const k = S(t, s0, s1); sp = mix3(S0, sobre, k); sp[1] += 0.05 * Math.sin(PI * k); }
      else if (t < sh1) sp = add3(sobre, [0, 0.012 * Math.sin((t - sh0) * 26) * shake, 0]);
      else { const k = S(t, sh1, s2); sp = mix3(sobre, S0, k); sp[1] += 0.05 * Math.sin(PI * k); }
      sal.visible = true; sal.position.set(...sp); sal.rotation.set(0, 0, (2.3 + 0.25 * Math.sin((t - sh0) * 26)) * shake * 0 + 2.4 * S(t, s1 - 0.1, sh0 + 0.05) * (1 - S(t, sh1, sh1 + 0.3)) + 0.2 * Math.sin((t - sh0) * 26) * shake); sal.updateMatrixWorld(true);
      if (shake > 0.5) poSal.set(t, sh0 + 0.1, sh1 - 0.1, local(sal, SAL_BICO), add3(WL, [0, 0.29, 0]), 0.7);
      const pegou = t > s0 - 0.1 && t < s2 + 0.05;
      const repB = local(chef.corpo, descanso(1));
      cm = { pos: CHS, rot: 0, olhar: t < s1 ? c.pos : t < sh1 + 0.2 ? add3(WL, [0, 0.35, 0]) : c.pos };
      cm.mb = { mundo: pegou ? local(sal, SAL_PEGA) : mix3(repB, local(sal, SAL_PEGA), t < s0 ? S(t, B.sa, s0 - 0.1) : 1 - S(t, s2 + 0.05, s2 + 0.4)) };
      if (pegou) depois.push(() => prende(chef, sal, 1, SAL_PEGA));
      // mão a: dedo "pouquinho" (indicador pra cima, balança)
      const dd = S(t, T.pouco - 0.1, T.pouco + 0.3) * (1 - S(t, T.temperado + 0.4, B.re));
      cm.ma = { local: mix3([-0.3, 0.55, 0.1], [-0.28 + 0.02 * Math.sin(t * 9), 1.18, 0.34], dd) };
      if (dd > 0.05) depois.push(() => apontaDedo(chef, dedoC, 0, local(chef.corpo, [-0.3, 2.2, 0.5]), dd));
      cm.cabeca = [0, 0.05 * Math.sin(t * 3), 0.04 * Math.sin(t * 2.2)];
    } else if (t < B.fo) {
      // ============ rega por dentro e por fora (copo do liquidificador), louro, filme e 6 h de geladeira
      sombra([WP[0], 0.95, WP[2]]);
      liq.g.visible = true; liq.g.position.set(...WL); liq.copo.visible = false;
      pan.g.visible = true; pan.g.position.set(...WP); pan.caldo(S(t, T.rega + 0.3, T.folha) * 0.25, '#e07a3a', 0.9);
      poeChester(add3(WP, [0, 0.008, 0]), 0.0);
      const kM = S(t, T.rega + 0.1, T.folha - 0.1);
      A.aplicar(mixPele(PELE.cru, PELE.mar, kM));
      const CP = [WP[0] + 0.05, 0, 0.16];
      cm = { pos: CP, rot: 0, olhar: WP, semCorpo: true, maoEsc: 0.5, ma: { mundo: ESPERA(CP, -1) }, mb: { mundo: ESPERA(CP, 1) } };
      // rega: o copo (mão b) passa da cavidade (por dentro) ao peito e às coxas (por fora)
      const tr = [T.rega - 0.05, T.folha - 0.3];
      const percorre = S(t, T.dentro + 0.1, T.fora2 + 0.4);
      const ponto = A.local(percorre < 0.5 ? mix3([-0.17, 0.1, 0], [0.0, 0.17, 0.02], percorre * 2) : mix3([0.0, 0.17, 0.02], [-0.06, 0.13, 0.1], percorre * 2 - 1));
      liqR.pedacos(1, 1, t, 1 - 0.85 * S(t, tr[0] + 0.3, tr[1] - 0.1));
      if (despeja(liqR.g, BICO_R, add3(ponto, [0, 0.09, 0]), tr[0], tr[1], 1.9, 1) >= 0) {
        cm.mb = { mundo: local(liqR.g, PEGA_R) };
        depois.push(() => { prende(chef, liqR.g, 1, PEGA_R); fioMar.set(t, tr[0] + 0.3, tr[1] - 0.15, () => local(liqR.g, BICO_R), ponto, 0.011); });
      }
      // louro: a mão a leva três folhas e solta uma em cada ponto do chester
      const SPOT = [[0.04, 0.172, -0.02, 0.4], [-0.07, 0.15, 0.05, -0.5], [0.08, 0.15, 0.06, 1.2]];
      const tl = [T.folha - 0.1, T.folha + 0.18, T.folha + 0.42];
      if (t > tl[0] - 0.65 && t < tl[2] + 0.6) {
        const sobreF = mix3(mix3(A.local(SPOT[0]), A.local(SPOT[1]), S(t, tl[0] + 0.02, tl[1] - 0.02)), A.local(SPOT[2]), S(t, tl[1] + 0.02, tl[2] - 0.02));
        const vemL = S(t, tl[0] - 0.6, tl[0] - 0.08);
        const maoL = mix3(add3(ESPERA(CP, -1), [0, -0.1, 0]), add3(sobreF, [0.0, 0.075, 0.0]), vemL);
        cm.ma = { mundo: mix3(maoL, ESPERA(CP, -1), S(t, tl[2] + 0.1, tl[2] + 0.55)) };
        louros.forEach((lf, i) => {
          if (t >= tl[i]) return;
          lf.visible = true;
          lf.position.set(...add3(maoL, [0.006 * i - 0.006, -0.014 + 0.006 * i, 0.004 * i])); lf.rotation.set(-PI / 2 + 0.3, 0, SPOT[i][3]);
        });
      }
      louros.forEach((lf, i) => {
        if (t < tl[i]) return;
        const pos = A.local(SPOT[i]);
        const u = clamp((t - tl[i]) / 0.22);
        lf.visible = true;
        lf.position.set(...mix3(add3(pos, [-0.006 + 0.006 * i, 0.061 + 0.006 * i, 0.004 * i]), add3(pos, [0, 0.003, 0]), u * u)); lf.rotation.set(-PI / 2 + 0.3 - 0.2 * u, 0, SPOT[i][3]);
      });
      // filme por cima (mão b pela direita) e 6 h de geladeira
      const f0 = T.seisH - 0.25, f1 = f0 + 0.6;
      if (t > f0 - 0.4) {
        const k = S(t, f0, f1);
        filmeT.visible = true;
        filmeT.position.set(...add3(WP, [0.55 * (1 - k), pan.A + 0.008 + 0.2 * (1 - k), 0])); filmeT.rotation.set(0, 0, -0.25 * (1 - k)); filmeT.updateMatrixWorld(true);
        const borda = local(filmeT, [0.25, 0.01, 0]);
        cm.mb = { mundo: t < f0 ? mix3(ESPERA(CP, 1), borda, S(t, f0 - 0.4, f0)) : t < f1 ? borda : mix3(borda, ESPERA(CP, 1), S(t, f1, f1 + 0.4)) };
      }
    } else if (t < B.dr) {
      // ============ forno 180 °C; tenda de papel-alumínio sem encostar na pele; a grade entra e a porta fecha (1 h)
      sombra([1.2, 0.95, -0.5]);
      const CHF = [1.72, 0, -0.2];
      cm = { pos: CHF, rot: -PI / 2, olhar: fornoW([-0.09, 0.15, 0.2]), semCorpo: true, maoEsc: 0.6 };
      const foraA = add3(FORNO, [0.75, 0.45, -0.35]), foraB = add3(FORNO, [0.72, 0.42, 0.45]);
      const kn = [B.fo + 0.15, B.fo + 0.6];
      const giro = S(t, kn[0] + 0.15, kn[1]);
      forno.gira(0, giro);
      forno.visor(`${Math.round(lerp(25, 180, S(t, kn[0] + 0.3, T.graus1 + 0.2)) / 5) * 5}°`);
      forno.calor(S(t, kn[0] + 0.3, T.graus1 + 0.5), t);
      const tf0 = T.papel1 - 0.3, tf1 = T.sem1 + 0.15, tr0 = T.umaH - 0.35, tr1 = tr0 + 0.45, tp0 = tr1 + 0.05, tp1 = tp0 + 0.4;
      const gk = 1 - S(t, tr0, tr1), pk = 1 - S(t, tp0, tp1);
      forno.gradeFora(gk); forno.porta_(pk);
      const pp = fornoW([-0.09, 0.1175, 0.24 * gk]);
      pan.g.visible = true; pan.g.position.set(...pp); pan.caldo(0.25, '#e07a3a', 0.9);
      poeChester(add3(pp, [0, 0.008, 0]), 0); A.aplicar(PELE.mar);
      // tenda: as duas mãos trazem de fora (direita, alto), param em cima e ela assenta na borda da assadeira
      const tv0 = kn[1] + 0.4;
      const FT = add3(pp, [0.85, 0.5, 0.05]), AT = add3(pp, [0.0, pan.A + 0.16, 0]), RT = add3(pp, [0, pan.A + 0.004, 0]);
      tenda.visible = t > tv0 - 0.02;
      const kv = S(t, tv0, tf0), kd2 = S(t, tf0, tf1);
      tenda.position.set(...mix3(mix3(FT, AT, kv), RT, kd2)); tenda.rotation.set(0, 0, -0.3 * (1 - kv)); tenda.updateMatrixWorld(true);
      const cA = local(tenda, [0.25, 0.01, -0.15]), cB = local(tenda, [0.25, 0.01, 0.15]);
      const botao = fornoW([0.305, 0.2, 0.3]);
      const alca = add3(pp, [pan.L / 2 + 0.04, pan.A, 0]);
      const portaEm = (k) => { const a = 1.5 * k; return fornoW([0.12, 0.06 + 0.29 * Math.cos(a) - 0.09 * Math.sin(a), 0.24 + 0.29 * Math.sin(a) + 0.09 * Math.cos(a)]); };
      // mão a (trás): botão -> canto da tenda (fora do quadro) -> traz -> fora
      if (t < kn[1] + 0.05) cm.ma = { mundo: mix3(foraA, add3(botao, [0.02, 0, 0.03]), S(t, B.fo - 0.1, kn[0] + 0.1)) };
      else if (t < tv0) cm.ma = { mundo: mix3(add3(botao, [0.02, 0, 0.03]), cA, S(t, kn[1] + 0.05, tv0)) };
      else if (t < tf1 + 0.05) cm.ma = { mundo: cA };
      else cm.ma = { mundo: mix3(cA, foraA, S(t, tf1 + 0.05, tf1 + 0.4)) };
      // mão b (frente): canto da tenda -> alça (empurra) -> porta (fecha) -> fora
      if (t < tv0) cm.mb = { mundo: mix3(foraB, cB, S(t, tv0 - 0.45, tv0)) };
      else if (t < tf1 + 0.05) cm.mb = { mundo: cB };
      else if (t < tr0) cm.mb = { mundo: mix3(cB, alca, S(t, tf1 + 0.05, tr0 - 0.05)) };
      else if (t < tr1) cm.mb = { mundo: alca };
      else if (t < tp1 + 0.03) cm.mb = { mundo: mix3(alca, portaEm(pk), S(t, tr1, tp0 + 0.05)) };
      else cm.mb = { mundo: mix3(portaEm(0), foraB, S(t, tp1 + 0.03, tp1 + 0.35)) };
    } else if (t < B.br) {
      // ============ sem papel: abre, puxa a grade, tira a tenda, pincela manteiga, empurra, fecha; doura ~40 min
      sombra([1.2, 0.95, -0.5]);
      const CHF = [1.72, 0, -0.2];
      cm = { pos: CHF, rot: -PI / 2, olhar: fornoW([-0.09, 0.15, 0.2]), semCorpo: true, maoEsc: 0.6 };
      const foraA = add3(FORNO, [0.75, 0.45, -0.35]), foraB = add3(FORNO, [0.72, 0.42, 0.45]);
      forno.calor(1, t); forno.visor('180°'); forno.gira(0, 1);
      const ab = [B.dr + 0.02, B.dr + 0.32], pu = [ab[1], ab[1] + 0.3], tt = [pu[1] + 0.2, pu[1] + 0.6];
      const pi0 = T.pincela + 0.1, pi1 = T.doura - 0.05, em = [pi1 + 0.1, pi1 + 0.45], fe = [pi1 + 0.6, pi1 + 0.95];
      const pk = S(t, ab[0], ab[1]) * (1 - S(t, fe[0], fe[1]));
      const gk = S(t, pu[0], pu[1]) * (1 - S(t, em[0], em[1]));
      forno.porta_(pk); forno.gradeFora(gk);
      forno.mVidro.opacity = t > fe[1] ? 0.12 : 0.32;
      const pp = fornoW([-0.09, 0.1175, 0.24 * gk]);
      pan.g.visible = true; pan.g.position.set(...pp); pan.caldo(0.3, '#d0803a', 0.9);
      poeChester(add3(pp, [0, 0.008, 0]), 0);
      const kb = S(t, pi0 + 0.25, pi1);
      const kd = S(t, fe[1] + 0.05, B.br - 0.15);
      const est = kd > 0 ? mixPele(PELE.ass, PELE.dou, kd) : mixPele(PELE.mar, PELE.ass, kb);
      A.aplicar({ ...est, cc: Math.max(est.cc ?? 0, 0.9 * kb) });
      if (kd > 0.1) faisc.set((i) => A.sup([((i * 0.37) % 1) - 0.5, 1, ((i * 0.61) % 1) - 0.5], 0.01), kd, t, tela.q, 0.01);
      // tenda: sai na mão a
      const lev = S(t, tt[0], tt[1]), sai = S(t, tt[1], tt[1] + 0.4);
      tenda.position.set(...add3(pp, [0.55 * lev + 0.75 * sai, pan.A + 0.004 + 0.4 * lev + 0.3 * sai, 0.05 * lev + 0.1 * sai])); tenda.rotation.set(0, 0, -0.35 * lev); tenda.updateMatrixWorld(true);
      tenda.visible = sai < 0.999;
      const cA = local(tenda, [0.25, 0.01, 0.12]);
      const alca = add3(pp, [pan.L / 2 + 0.04, pan.A, 0]);
      const portaEm = (k) => { const a = 1.5 * k; return fornoW([0.12, 0.06 + 0.29 * Math.cos(a) - 0.09 * Math.sin(a), 0.24 + 0.29 * Math.sin(a) + 0.09 * Math.cos(a)]); };
      // mão a: alça (puxa) -> canto da tenda (tira) -> fora -> alça (empurra) -> fora
      if (t < pu[0]) cm.ma = { mundo: mix3(foraA, alca, S(t, B.dr - 0.1, pu[0])) };
      else if (t < pu[1]) cm.ma = { mundo: alca };
      else if (t < tt[0]) cm.ma = { mundo: mix3(alca, cA, S(t, pu[1], tt[0])) };
      else if (t < tt[1] + 0.4) cm.ma = { mundo: cA };
      else if (t < em[0] - 0.3) cm.ma = { mundo: mix3(cA, foraA, S(t, tt[1] + 0.4, tt[1] + 0.7)) };
      else if (t < em[1] + 0.03) cm.ma = { mundo: mix3(foraA, alca, S(t, em[0] - 0.3, em[0])) };
      else cm.ma = { mundo: mix3(alca, foraA, S(t, em[1] + 0.03, em[1] + 0.4)) };
      // mão b: porta (abre) -> pincel (manteiga, pincela) -> porta (fecha) -> fora
      potMant.visible = true; potMant.position.set(...POTM);
      const molha = add3(POTM, [0, 0.04, 0]);
      const PIN0 = add3(POTM, [0.06, 0.012, 0.08]);
      pinc.visible = true;
      let tip, rot;
      const passa = (u) => A.sup([lerp(-0.6, 0.6, 0.5 + 0.5 * Math.sin(u)), 1, 0.35 * Math.cos(u * 0.7)], 0.002);
      const pm0 = pi0 + 0.25;
      if (t < pi0 - 0.25) { tip = PIN0; rot = [0, 0, PI / 2]; }
      else if (t < pi0) { const k = S(t, pi0 - 0.25, pi0); tip = mix3(PIN0, molha, k); tip[1] += 0.06 * Math.sin(PI * k); rot = [0, 0, lerp(PI / 2, 0.2, k)]; }
      else if (t < pm0) { const k = S(t, pi0 + 0.05, pm0); tip = mix3(molha, passa(0), k); tip[1] += 0.08 * Math.sin(PI * k); rot = [0, 0, 0.35]; }
      else if (t < pi1) { tip = passa((t - pm0) * 7); rot = [0, 0, 0.35 + 0.15 * Math.sin((t - pm0) * 7)]; }
      else { const k = S(t, pi1, pi1 + 0.3); tip = mix3(passa((pi1 - pm0) * 7), PIN0, k); tip[1] += 0.08 * Math.sin(PI * k); rot = [0, 0, lerp(0.35, PI / 2, k)]; }
      poePonto(pinc, rot, [0, 0, 0], tip);
      const segura = t > pi0 - 0.3 && t < pi1 + 0.35;
      if (t < ab[1] + 0.05) cm.mb = { mundo: mix3(foraB, portaEm(pk), S(t, B.dr - 0.15, ab[0])) };
      else if (t < pi0 - 0.3) cm.mb = { mundo: mix3(portaEm(pk), local(pinc, pinc.userData.pega), S(t, ab[1] + 0.05, pi0 - 0.3)) };
      else if (segura) { cm.mb = { mundo: local(pinc, pinc.userData.pega) }; depois.push(() => prende(chef, pinc, 1, pinc.userData.pega)); }
      else if (t < fe[1] + 0.03) cm.mb = { mundo: mix3(local(pinc, pinc.userData.pega), portaEm(pk), S(t, pi1 + 0.35, fe[0] + 0.02)) };
      else cm.mb = { mundo: mix3(portaEm(0), foraB, S(t, fe[1] + 0.03, fe[1] + 0.35)) };
    } else if (t < B.be) {
      // ============ a dois (com a Cozinheira ao fundo): o Noel quer tirar, a Rena segura o braço dele
      sombra([-0.55, 0.95, 0.5]);
      pan.g.visible = true; pan.g.position.set(...WB); pan.caldo(0.35, '#c87430', 0.9);
      poeChester(add3(WB, [0, 0.008, 0]), 0); A.aplicar(PELE.dou); brilho(0.3);
      th.g.visible = true; th.set(''); poePonto(th.g, [0, 0, -PI / 2], [0, 0, 0], TH0);
      const rostoN = local(noel.cab.g, [0, 0, 0.2]), rostoR = local(rena.cab.g, [0, 0, 0.2]);
      const alca = add3(WB, [pan.L / 2 + 0.035, pan.A + 0.01, 0]);
      // Noel: "Dourou!" (braços pra cima), "Pode tirar!" (luva vai na alça), puxado de volta, sem graça
      const viva = S(t, T.dourou - 0.15, T.dourou + 0.2) * (1 - S(t, T.pode - 0.2, T.pode + 0.1));
      const vai = S(t, T.pode - 0.1, T.pode + 0.5);
      const puxa = S(t, T.tira + 0.1, T.tira + 0.55);
      const repN = local(noel.corpo, [-0.3, 0.6, 0.1]);
      const nAlvo = mix3(mix3(mix3(repN, local(noel.corpo, [-0.32, 1.35, 0.25]), viva), add3(alca, [0.02, 0.03, 0]), vai), local(noel.corpo, [-0.3, 0.85, 0.3]), puxa);
      nm = {
        pos: NB, rot: -0.35, incl: 0.1 * vai * (1 - puxa), luva: true,
        ma: { mundo: nAlvo }, mb: { local: mix3([0.3, 0.6, 0.1], [0.32, 1.35, 0.25], viva) },
        olhar: t < T.tira ? add3(WB, [0, 0.1, 0]) : rostoR,
      };
      exN = t < T.tira + 0.2 ? 'feliz' : 'meh';
      // Rena: chega perto e segura o pulso do Noel; depois balança o dedo pra ele
      const chega = S(t, T.pode + 0.2, T.tira - 0.05);
      const RP = mix3(RB, add3(RB, [0.22, 0, 0.08]), chega);
      const segura = S(t, T.tira - 0.25, T.tira + 0.1);
      const dedoV = S(t, T.velho - 0.15, T.velho + 0.2);
      const rmb = { mundo: mix3(local(rena.corpo, descanso(1)), add3(nAlvo, [-0.06, -0.01, -0.02]), segura) };
      const rma = { local: mix3([-0.3, 0.55, 0.08], [0.0 + 0.03 * Math.sin(t * 11), 1.25, 0.38], dedoV) };
      rm = { pos: RP, rot: 0.35 + 0.15 * chega, incl: 0.04 * segura, ma: rma, mb: rmb, olhar: t < T.pode ? add3(WB, [0, 0.1, 0]) : rostoN, fase: (t - T.pode) * 9, amp: 0.4 * (S(t, T.pode + 0.2, T.pode + 0.4) * (1 - S(t, T.tira - 0.3, T.tira - 0.05))) };
      exR = t < T.pode ? 'feliz' : 'meh';
      if (dedoV > 0.05) depois.push(() => apontaDedo(rena, dedoR, 0, add3(local(rena.corpo, [0.0, 1.25, 0.38]), [0, 0.5, 0]), dedoV));
      // Cozinheira ao fundo, olhando um e outro
      cm = { pos: CHS, rot: 0, ma: { local: descanso(-1) }, mb: { local: descanso(1) }, olhar: t < T.tira - 0.1 ? rostoN : rostoR };
      exC = 'meh';
    } else if (t < B.te) {
      // ============ a Cozinheira: "cor não prova nada" (dedo), "quem manda é o termômetro" (mostra); os dois olham
      sombra([-0.55, 0.95, 0.5]);
      pan.g.visible = true; pan.g.position.set(...WB); pan.caldo(0.35, '#c87430', 0.9);
      poeChester(add3(WB, [0, 0.008, 0]), 0); A.aplicar(PELE.dou); brilho(0.3);
      th.g.visible = true; th.set('');
      const pg0 = T.quem - 0.1, pg1 = pg0 + 0.35, ergue = S(t, pg1, pg1 + 0.5);
      const MOSTRA = [0.22, 1.32, 0.42];
      if (t < pg1) poePonto(th.g, [0, 0, -PI / 2], [0, 0, 0], TH0);
      else { th.g.rotation.set(0, 0, mix3([-PI / 2, 0, 0], [0.1, 0, 0], ergue)[0]); th.g.updateMatrixWorld(true); }
      const nao = S(t, T.cor2 - 0.2, T.cor2 + 0.15) * (1 - S(t, T.quem - 0.3, T.quem + 0.05));
      cm = {
        pos: CHS, rot: 0, olhar: t > pg1 + 0.3 && t < pg1 + 0.9 ? local(th.g, [0, 0.18, 0]) : c.pos,
        ma: { local: mix3([-0.3, 0.55, 0.08], [-0.24 + 0.035 * Math.sin((t - T.cor2) * 12), 1.2, 0.36], nao) },
        cabeca: [0, 0.07 * Math.sin((t - T.cor2) * 12) * nao, 0],
      };
      if (nao > 0.05) depois.push(() => apontaDedo(chef, dedoC, 0, local(chef.corpo, [-0.24, 2.2, 0.5]), nao));
      if (t < pg0) cm.mb = { local: mix3([0.3, 0.55, 0.08], [0.3, 0.6, 0.12], 1) };
      else if (t < pg1) cm.mb = { mundo: mix3(local(chef.corpo, [0.3, 0.6, 0.12]), local(th.g, [0, 0.16, 0]), S(t, pg0 - 0.2, pg1)) };
      if (t >= pg1) {
        const alvoM = local(chef.corpo, add3(MOSTRA, [0, 0.01 * Math.sin(t * 4), 0]));
        const pmao = mix3(local(th.g, [0, 0.16, 0]), alvoM, ergue);
        cm.mb = { mundo: pmao };
        depois.push(() => { th.g.position.set(0, 0, 0); th.g.updateMatrixWorld(true); prende(chef, th.g, 1, [0, 0.16, 0]); });
      }
      const rostoC = local(chef.cab.g, [0, 0, 0.2]);
      const olharTh = t > pg1 + 0.2 ? local(th.g, [0, 0.2, 0]) : rostoC;
      nm = { pos: NW, rot: -0.4, ma: { local: [-0.3, 0.62, 0.12] }, mb: { local: [0.3, 0.6, 0.1] }, olhar: olharTh, cabeca: [0.04 * Math.sin(t * 3), 0, 0] };
      exN = 'meh';
      rm = { pos: RW, rot: 0.4, ma: { local: [0.2, 0.86, 0.26] }, mb: { local: [-0.2, 0.9, 0.25] }, olhar: olharTh, cabeca: [0.05 * Math.sin(t * 2.5), 0, 0] };
      exR = 'feliz';
    } else if (t < B.de) {
      // ============ close: termômetro na coxa (74 °C) e depois no peito
      sombra([WB[0], 0.95, WB[2]]);
      pan.g.visible = true; pan.g.position.set(...WB); pan.caldo(0.35, '#c87430', 0.9);
      poeChester(add3(WB, [0, 0.008, 0]), 0); A.aplicar(PELE.dou); brilho(0.45, [0.2, 0.4, 0.5]);
      const CP = [WB[0] + 0.1, 0, 0.16];
      cm = { pos: CP, rot: 0, olhar: WB, semCorpo: true, maoEsc: 0.5, fino: 0.35, semA: true };
      const COXA = A.coxa(1, 0), PEITO = A.peito(1, 0);
      const i0 = B.te + 0.05, i1 = T.setenta + 0.3, m0 = T.peito - 0.3, m1 = T.peito + 0.15;
      const dir = new THREE.Vector3(0.15, 1, 0.35).normalize();
      const ponta = (P0, fundo) => add3(P0, [dir.x * -fundo, dir.y * -fundo, dir.z * -fundo]);
      let tp;
      if (t < i1) tp = mix3(ponta(COXA, -0.12), ponta(COXA, 0.035), S(t, i0, i1));
      else if (t < m0) tp = ponta(COXA, 0.035);
      else if (t < m1) { const k = S(t, m0, m1); tp = mix3(ponta(COXA, 0.035), ponta(PEITO, 0.035), k); tp[1] += 0.12 * Math.sin(PI * k); }
      else tp = ponta(PEITO, 0.035);
      th.g.visible = true;
      th.g.quaternion.setFromUnitVectors(UP, dir); th.g.position.set(...tp); th.g.updateMatrixWorld(true);
      const v1 = lerp(31, 74, S(t, i1 + 0.05, T.coxa + 0.1)), v2 = lerp(58, 74, S(t, m1 + 0.05, m1 + 0.5));
      th.set(t < m0 ? `${v1.toFixed(1)}°C` : t < m1 ? '' : `${v2.toFixed(1)}°C`);
      cm.mb = { mundo: local(th.g, [0, 0.13, -0.022]) };
      depois.push(() => prende(chef, th.g, 1, [0, 0.13, -0.022]));
    } else if (t < B.el) {
      // ============ descanso na tábua: vapor, brilho; relógio 20 MIN
      sombra([WD[0], 0.95, WD[2]]);
      tab.visible = true; tab.position.set(...WD); tab.rotation.set(0, 0.08, 0);
      poeChester(add3(WD, [0, 0.016, 0]), -0.35); A.aplicar(PELE.dou); brilho(0.55, [0.2, 0.4, 0.5]);
      vapor.set(A.sup([0, 1, 0], 0.02), 0.9, t, { alt: 0.3, abertura: 0.09, tam: 0.024 });
      faisc.set((i) => A.sup([((i * 0.37) % 1) - 0.5, 1, ((i * 0.61) % 1) - 0.5], 0.008), 0.6, t, tela.q, 0.011);
      // dois raminhos de alecrim e duas rodelas na tábua (enfeite): os do prato, emprestados
      pratoG.visible = false;
    } else if (t < B.fe) {
      // ============ o Noel prova a fatia suculenta ("Ho ho ho!") e faz joinha; a Cozinheira e a Rena se divertem
      sombra([-0.4, 0.95, 0.5]);
      poePrato(WF, { fat: true });
      A.aplicar({ ...PELE.dou, abre: 0.5, cozido: true }); brilho(0.5);
      faisc.set((i) => A.sup([((i * 0.37) % 1) - 0.5, 1, ((i * 0.61) % 1) - 0.5], 0.008), 0.5, t, tela.q, 0.011);
      const riso = t > T.ho - 0.05 && t < T.suculento - 0.1 ? Math.abs(Math.sin((t - T.ho) * 13)) * (1 - S(t, T.suculento - 0.4, T.suculento - 0.1)) : 0;
      const come = S(t, T.suculento - 0.25, T.suculento + 0.15) * (1 - S(t, T.suculento + 0.45, T.suculento + 0.85));
      const jo = S(t, T.osso2 - 0.4, T.osso2);
      const boca = local(noel.cab.g, [0, -0.32, 0.75]);
      const garfoBaixo = local(noel.corpo, [-0.24, 1.0, 0.38]);
      const pGarfo = mix3(garfoBaixo, add3(boca, [0, -0.03, 0.04]), come);
      gar.visible = true; poePonto(gar, [PI + 0.6, 0.35, 0], GAR_PONTA, pGarfo);
      fatiaG.g.visible = true; fatiaG.g.position.set(...add3(local(gar, [0, 0.02, 0.0]), [0, -0.01, 0])); fatiaG.g.rotation.set(1.3, 0.35, 0); fatiaG.g.scale.setScalar(t > T.suculento + 0.2 ? 0.65 : 1);
      nm = {
        pos: NB, rot: -0.3, incl: -0.06 * riso, bob: 0.02 * riso,
        ma: { mundo: local(gar, GAR_PEGA) }, mb: { local: mix3([0.3 - 0.06 * riso, 0.72, 0.28], [0.3, 1.15 + 0.015 * Math.sin(t * 7), 0.34], jo) },
        olhar: come > 0.2 ? add3(boca, [0, -0.1, 0.3]) : t < T.suculento - 0.3 ? c.pos : c.pos,
        cabeca: [-0.15 * riso, 0, 0],
      };
      depois.push(() => prende(noel, gar, 0, GAR_PEGA));
      polN.visible = jo > 0.4;
      exN = 'feliz';
      const rostoN = local(noel.cab.g, [0, 0, 0.2]);
      cm = { pos: CHS, rot: 0.1, ma: { local: [-0.3, 0.6, 0.12] }, mb: { local: [0.28, 0.7 + 0.01 * Math.sin(t * 3), 0.2] }, olhar: t < T.osso2 ? rostoN : c.pos, cabeca: [0.05 * Math.abs(Math.sin(t * 4)), 0, 0] };
      const ab = Math.abs(Math.sin((t - B.el) * 8));
      rm = { pos: RB, rot: 0.35, ma: { local: [-0.05 - 0.06 * ab, 1.0, 0.38] }, mb: { local: [0.05 + 0.06 * ab, 1.0, 0.38] }, olhar: rostoN };
    } else {
      // ============ FECHO: de gorro, ergue a travessa; CHESTER ASSADO; o Noel e a Rena comemoram; FALTAM 7
      sombra([-0.55, 0.95, 0.5]);
      posa(chef, CHS, 0);
      const l0 = B.fe, l1 = l0 + 0.6, b0 = B.fa - 0.05, b1 = b0 + 0.5;
      const MOSTRA = add3(CHS, [0.0, 1.45, 0.62]);
      const sobe = S(t, l0, l1) * (1 - S(t, b0, b1));
      const pos = mix3(WF, MOSTRA, sobe);
      pos[1] += 0.008 * Math.sin((t - l1) * 3) * sobe;
      poePrato(pos, { rx: 0.35 * sobe, fat: true });
      A.aplicar({ ...PELE.dou, abre: 0.5, cozido: true }); brilho(0.5);
      faisc.set((i) => A.sup([((i * 0.37) % 1) - 0.5, 1, ((i * 0.61) % 1) - 0.5], 0.008), 0.6, t, tela.q, 0.011);
      const bE = local(pratoG, [-0.255, 0.03, 0]), bD = local(pratoG, [0.255, 0.03, 0]);
      cm = { pos: CHS, rot: 0, olhar: t < l0 + 0.3 ? WF : c.pos };
      const segura = t < b1 + 0.05;
      const solta = S(t, b1, b1 + 0.4);
      const aponta = S(t, b1 + 0.1, b1 + 0.55);
      const DEDO = local(chef.corpo, [-0.34, 1.36 + 0.012 * Math.sin(t * 6), 0.4]);
      const REP_B = local(chef.corpo, [0.3, 0.55, 0.1]);
      cm.ma = { mundo: segura ? bE : mix3(bE, DEDO, aponta) };
      cm.mb = { mundo: segura ? bD : mix3(bD, REP_B, solta) };
      if (aponta > 0.05) depois.push(() => apontaDedo(chef, dedoC, 0, local(chef.corpo, [-0.6, 2.4, 0.6]), aponta));
      if (t > T.parabens) conf.set(local(chef.corpo, [0, 1.75, 0.35]), T.parabens + 0.1, t);
      if (t > B.fa) cm.cabeca = [0, 0.08 * Math.sin((t - B.fa) * 2.5), 0];
      // Noel: palmas e "ho ho" de barriga; joinha no "Faltam"
      const ab = Math.abs(Math.sin((t - l0) * 8));
      const jo = S(t, T.faltam - 0.2, T.faltam + 0.2);
      const rostoC = local(chef.cab.g, [0, 0, 0.2]);
      nm = {
        pos: add3(NW, [0, 0.015 * Math.abs(Math.sin((t - l0) * 5)), 0]), rot: -0.4,
        ma: { local: mix3([-0.05 - 0.06 * ab, 1.02, 0.4], [-0.3, 0.62, 0.12], jo) },
        mb: { local: mix3([0.05 + 0.06 * ab, 1.02, 0.4], [0.3, 1.15 + 0.02 * Math.sin(t * 7), 0.36], jo) },
        olhar: t < T.agora ? local(A.g, [0, 0.1, 0]) : t < T.faltam ? rostoC : c.pos,
      };
      polN.visible = jo > 0.4;
      // Rena: pulinhos, braços pra cima; joinha
      const pul = Math.abs(Math.sin((t - l0) * 5.5));
      rm = {
        pos: add3(RW, [0, 0.03 * pul, 0]), rot: 0.4,
        ma: { local: mix3([-0.32, 1.45, 0.25], [-0.3, 0.6, 0.12], jo) },
        mb: { local: [0.32, 1.45 - 0.3 * jo + 0.03 * Math.sin(t * 9), 0.25 + 0.1 * jo] },
        olhar: t < T.agora ? local(A.g, [0, 0.1, 0]) : t < T.faltam ? rostoC : c.pos,
      };
      polR.visible = jo > 0.4;
    }

    // pessoas
    const piscar = (who, off, sem) => { const cb = who.cab; if (sem || !cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + off) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    chef.expressao(exC);
    rena.expressao(exR);
    noel.expressao(exN); noel.cab.sorriso.scale.setScalar(1);
    piscar(chef, 0.7, exC === 'pisca' || cm?.semPiscar);
    piscar(rena, 1.9, false);
    piscar(noel, 1.2, false);
    falaBoca(chef, abrB(t));
    falaBoca(rena, abrR(t));
    falar(noel, bocaN(t));
    const aplica = (who, m, PB, idle) => {
      who.g.visible = !!m;
      if (!m) return;
      const me = m.maoEsc ?? 0.72;
      who.bracos.forEach((br) => br.mao.scale.setScalar(me));
      posa(who, m.pos, m.rot ?? 0, m.incl ?? 0, m.fase ?? 0, m.amp ?? 0);
      if (m.bob) { who.corpo.position.y += m.bob; who.g.updateMatrixWorld(true); }
      if (m.tronco) { who.corpo.rotation.z = m.tronco; who.g.updateMatrixWorld(true); }
      if (m.olhar) olha(who, m.olhar); else who.cab.g.rotation.set(0, 0, 0);
      if (m.cabeca) { who.cab.g.rotation.x += m.cabeca[0]; who.cab.g.rotation.y += m.cabeca[1]; who.cab.g.rotation.z += m.cabeca[2]; }
      if (idle) { who.cab.g.rotation.z += 0.025 * Math.sin(t * 1.7 + idle); who.corpo.position.y += 0.004 * Math.sin(t * 2.2 + idle); }
      who.maos({ a: m.ma ?? null, b: m.mb ?? null });
      corpoVis(who, PB, !m.semCorpo);
      const fino = m.fino ?? (me < 0.7 ? 0.55 : 1);
      who.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      if (m.semA) { const br = who.bracos[0]; [br.sup, br.inf, br.cot, br.mao].forEach((o) => o.scale.setScalar(1e-4)); }
    };
    aplica(chef, cm, PBc, cm && !cm.semCorpo ? 0.4 : 0);
    if (cm?.semCorpo) gorro.visible = false;
    aplica(noel, nm, PBn, 0.9);
    aplica(rena, rm, PBr, 1.3);
    if (nm?.luva) luvaEm(noel, 0);
    for (const f of depois) f();

    // placas (presas à tela, entre 11% e 30% da altura)
    const PL = (m, de, ate, linhasT, yf = 0.215, lf = 0.84, xf = 0.5) => { const k = tela.janela(m, t, de, ate, xf, yf, lf, m.userData.larg, 0.4); if (k > 0) m.userData.set(linhasEm(t, linhasT)); };
    const REL = (de, ate, voltas, txt) => { const kr = tela.janela(rel, t, de, ate, 0.86, 0.215, 0.2, rel.userData.larg, 0.4); if (kr > 0) rel.userData.set(voltas, txt); };
    PL(plGel, T.descongela, B.pi - 0.08, [T.descongela, T.dois - 0.2], 0.215, 0.66, 0.4);
    tela.janela(cal.g, t, T.descongela + 0.1, B.pi - 0.08, 0.86, 0.215, 0.2, cal.g.userData.larg, 0.4);
    PL(plLava, T.e1, B.li - 0.08, [T.e1, T.agua]);
    PL(plMar1, T.duasC - 0.1, B.li2 - 0.05, [T.duasC - 0.1, T.seis1, T.duasCol], 0.222, 0.76);
    PL(plMar2, T.noz - 0.05, B.sa - 0.08, [T.noz - 0.05, T.meio, T.fio - 0.1], 0.222, 0.76);
    PL(plSal, T.pouco, B.re - 0.08, [T.pouco, T.temperado - 0.3], 0.2, 0.78);
    PL(plRega, T.rega, T.seisH - 0.3, [T.rega, T.folha]);
    if (t > T.seisH - 0.3 && t < B.fo) { PL(plSeis, T.seisH - 0.25, B.fo - 0.08, [T.seisH - 0.25, T.seisH], 0.215, 0.66, 0.4); REL(T.seisH - 0.2, B.fo - 0.08, 6 * S(t, T.seisH + 0.1, T.geladeira2 + 0.5), '6 H'); }
    if (t > T.forno - 0.1 && t < B.dr) {
      PL(plForno, T.forno, B.dr - 0.08, [T.forno, T.papel1], 0.215, 0.66, 0.4);
      if (t > T.umaH - 0.4) REL(T.umaH - 0.35, B.dr - 0.08, S(t, T.umaH - 0.1, B.dr - 0.3), '1 H');
    }
    if (t > T.sem2 - 0.1 && t < B.br) {
      PL(plDoura, T.sem2, B.br - 0.08, [T.sem2, T.doura], 0.215, 0.66, 0.4);
      if (t > T.doura - 0.2) REL(T.doura - 0.15, B.br - 0.08, (40 / 60) * S(t, T.doura, B.br - 0.3), '40 MIN');
    }
    PL(plTermo, T.setenta - 0.05, B.de - 0.08, [T.setenta - 0.05, T.coxa - 0.2], 0.2, 0.7);
    if (t > B.de - 0.1 && t < B.el) { PL(plDesc, T.descansa, B.el - 0.08, [T.descansa, T.vinte + 0.4], 0.215, 0.66, 0.4); REL(T.descansa + 0.05, B.el - 0.08, (20 / 60) * S(t, T.descansa + 0.2, B.el - 0.3), '20 MIN'); }
    tela.janela(plNome, t, T.parabens + 0.05, T.faltam - 0.05, 0.5, 0.215, 0.7, plNome.userData.larg, 0.3);
    tela.janela(plFaltam, t, T.faltam + 0.02, FIM + 1, 0.19, 0.3, 0.32, plFaltam.userData.larg, 0.3);
    // placa da série (desenho do ep. 72): entra grande e vai para o canto, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.chester1 - 0.1, T.chester1 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
  }

  /** dedo indicador da mão i de `who` apontando para `alvo` (mundo). */
  function apontaDedo(who, dedos, i, alvo, k) {
    const d = dedos[i], m = who.bracos[i].mao;
    d.visible = k > 0.05; d.scale.setScalar(Math.max(0.001, k));
    const pm = m.getWorldPosition(new THREE.Vector3());
    const dir = new THREE.Vector3(...alvo).sub(pm).normalize();
    const qm = m.getWorldQuaternion(new THREE.Quaternion()).invert();
    dir.applyQuaternion(qm);
    d.quaternion.setFromUnitVectors(UP, dir);
  }

  return { camera, atualizar, rotulos: [] };
}
