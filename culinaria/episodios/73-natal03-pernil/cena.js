// Culinária, Ep. 73 (Natal 3/20): pernil assado. Vídeo 100% 3D com a Cozinheira de sempre.
// Gancho: close da faca cortando o pernil dourado rente ao osso; a ponta rola, o miolo está cru e sai caldo
// vermelho (seta no osso); ela tapa a boca e cobre o pernil com o pano de prato (de gorro de Papai Noel).
// Série: plano médio, mãos abertas com as palmas pra fora e piscadinha; placa 3/20 que vai pro canto.
// Receita: congelado vai pra geladeira (flash da pia com X; calendário vira 2 dias); seca e risca losangos;
// marinada no pilão (alho, sal, pimenta, laranja, limão); assadeira com cebola, louro e filme; 8 h de geladeira;
// espera o forno esquentar (termômetro sobe do azul); azeite e papel-alumínio; forno 180 °C por 3h30;
// sem papel, rega com o caldo, 240 °C por 30 min e a pele estala; teste rente ao osso (caldo claro, ✓; flash do
// vermelho com X); fatia rosadinha NO PONTO; joinha; descansa 10 min coberto; fecho de gorro com PERNIL ASSADO,
// pisca-pisca aceso e FALTAM 17. Regras: legenda a 80%; closes só com os braços finos; objetos presos à mão.
import { THREE, mat, malha, grupo, seta } from 'lowpoly';
import { pop } from 'anim';
import { Confete, Nuvem, Faiscas } from './efeitos.js';
import { fogao, cozinha, Cozinheira, xis, check, concha, garrafaAzeite, folhaLouro } from './modelos.js';
import { Tela, S, mix3, orb, enq, roteiroCamera, Queda, Fio, placaLinhas, linhasEm } from './calmo.js';
import * as AC from './acoes.js';
import { pilula, Geladeira, TermometroParede, TERMO } from './pecas54.js';
import { ilha, tabua } from './pecas55.js';
import {
  Pernil, PR, Fatia, Assadeira, FornoBancada, Pilao, maoPilao, meiaFruta, rodelaLaranja, Calendario, PiscaPisca,
  gorro, dedos, polegar, Lencol, matPano, matAluminio, matFilme, CaiFica, selo, placaSerie, placaFaltam,
  travessaOval, relogioPlaca, maoAberta, placaTexto,
} from './pecas73.js';

export const config = {
  ceu: ['#9fd6ff', '#fff4e2'],
  fov: 40,
  exposicao: 1.0,
  ambiente: 0.5,
  luz: { hemi: 0.95, ceu: 0xfff4e6, chao: 0xb08a60, sol: 2.1, corSol: 0xfff0dc, posSol: [3.5, 8, 7], extSombra: 4, preench: 0.55, corPreench: 0xe6f0ff },
  alturaLegenda: 0.8,
  destaques: ['sangrando', 'lazarento', 'geladeira', 'losangos', 'estalar', 'osso', 'rosadinho', 'dezessete'],
};

const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const V = new THREE.Vector3(), V2 = new THREE.Vector3();
const C1 = new THREE.Color(), C2 = new THREE.Color();

// estados da pele do pernil
const E = {
  cong: { cor: '#dcc6c4', rug: 0.35, gelo: 1, osso: '#f5f3ef', riscos: 0 },
  cru: { cor: '#f2c3ae', rug: 0.6, riscos: 0 },
  rsc: { cor: '#f2c3ae', rug: 0.6, riscos: 1 },
  mar: { cor: '#ee9c6e', rug: 0.22, riscos: 1, tempero: 1 },
  oleo: { cor: '#e8946a', rug: 0.1, riscos: 1, tempero: 1 },
  ass: { cor: '#e3a463', rug: 0.28, riscos: 1, aberto: 0.45, tempero: 0.4, osso: '#ecdcbc' },
  dou: { cor: '#bd6823', rug: 0.22, riscos: 1, aberto: 1, bolhas: 1, corBolha: '#eaa24a', osso: '#e6d2b0', emissivo: '#40200a', brilho: 0.15, tempero: 0.12 },
};
const mixE = (a, b, k) => {
  const r = { ...(k < 0.5 ? a : b) };
  r.cor = '#' + C1.set(a.cor).lerp(C2.set(b.cor), k).getHexString();
  for (const c of ['rug', 'riscos', 'aberto', 'bolhas', 'tempero', 'gelo', 'brilho']) r[c] = lerp(a[c] ?? 0, b[c] ?? 0, k);
  if (a.osso || b.osso) r.osso = '#' + C1.set(a.osso ?? '#efe4cf').lerp(C2.set(b.osso ?? '#efe4cf'), k).getHexString();
  return r;
};
const FC_CRU = { carne: '#cba07c', miolo: '#b3262f', mioloR: 0.74, suco: 'rgba(185,25,30,0.55)' };
const FC_ROSA = { carne: '#dcb08f', miolo: '#eaa19c', mioloR: 0.62 };

export async function montar(ctx) {
  const { palco, tempos, W, H, focarSombra } = ctx;
  const { scene } = palco;
  palco.camera.near = 0.02;
  const q = (s, n = 1) => tempos.quando(s, n).inicio;
  const T = {
    lindo: q('lindo'), sangrando: q('sangrando'), porra: q('porra'), vai: q('Vai'), ceia1: q('ceia'), seu: q('seu'), lazarento: q('lazarento'),
    trend: q('Trend'), e1: q('e hoje'), vinte: q('vinte'), receitas: q('receitas'), natal: q('Natal'), hoje: q('hoje'), pernil2: q('pernil', 2),
    pernil3: q('pernil', 3), congelado: q('congelado'), descongela: q('Descongela'), gel1: q('geladeira'), dois: q('dois dias'), dias: q('dias'),
    seca: q('Seca'), pele1: q('pele'), risca: q('risca'), losangos: q('losangos'), rasos: q('rasos'),
    marinada: q('Marinada'), doze: q('doze'), alho: q('alho'), tres1: q('três colheres'), sal: q('sal'), pimenta: q('pimenta'),
    suco: q('suco'), laranjas: q('laranjas'), dois2: q('dois limões'), limoes: q('limões'),
    quatro2: q('Quatro cebolas'), cebolas: q('cebolas'), tres3: q('três folhas'), louro: q('louro'), oito: q('oito'), gel2: q('geladeira', 2),
    sai: q('Sai'), enquanto: q('enquanto'), forno: q('forno'), esquenta: q('esquenta'), gelada: q('gelada'), igual: q('igual'),
    azeite: q('Azeite'), pele2: q('pele', 2), papel: q('papel-alumínio'), cento: q('cento'), tres4: q('três horas'), meia1: q('meia'),
    sem: q('Sem'), rega: q('rega'), caldo1: q('caldo'), meia2: q('meia hora'), duzentos: q('duzentos'), pra1: q('pra pele'), estalar: q('estalar'),
    faca: q('Faca'), rente: q('rente'), osso2: q('osso', 2), caldo2: q('caldo', 2), claro: q('claro'), pronto: q('Pronto'), sangue: q('Sangue'), volta: q('Volta'),
    parece: q('Parece'), rosadinho: q('rosadinho'), ponto: q('ponto'), teste: q('teste'), osso3: q('osso', 3),
    descansa: q('Descansa'), dez: q('dez'), minutos: q('minutos'),
    parabens: q('Parabéns'), agora: q('Agora'), fazer: q('fazer'), pernil4: q('pernil', 4),
    faltam: q('Faltam'), segue: q('Segue'), ceia2: q('ceia', 2),
  };
  const FIM = tempos.palavras[tempos.palavras.length - 1].fim + 0.6;
  const B = {
    p1: T.porra - 0.05, p2: T.trend - 0.1, p3: T.pernil3 - 0.12, p3b: T.descongela - 0.04, p3c: T.gel1 - 0.06,
    p4: T.seca - 0.12, p5: T.marinada - 0.12, p6: T.suco - 0.12, p7: T.quatro2 - 0.12, p8: T.gel2 - 0.15,
    p9: T.enquanto - 0.1, p10: T.azeite - 0.12, p11: T.cento - 0.12, p12: T.sem - 0.1, p13: T.duzentos + 0.45,
    p14: T.faca - 0.1, p14b: T.sangue - 0.06, p15: T.parece - 0.08, p16: T.teste - 0.3, p17: T.descansa - 0.1,
    p18: T.parabens + 0.27, p19: T.faltam - 0.04,
  };

  // ---------------------------------------------------------------- cozinha
  const coz = cozinha(); scene.add(coz.g);
  // tira a geladeira-caixa e o vaso da bancada direita (entram a geladeira de porta e o forno)
  coz.g.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.position;
    if (p.x > 2.38 && p.x < 3.25 && p.z > -1.0 && p.z < -0.2 && p.y > 0.3) o.visible = false;
    if (p.x > 2.05 && p.x < 2.32 && p.z > -0.92 && p.z < -0.7 && p.y > 0.9 && p.y < 1.4) o.visible = false;
  });
  const fg = fogao(); scene.add(fg.g);
  const ILHA = [-0.55, 0, 0.9];
  const il = ilha(); il.position.set(...ILHA); scene.add(il);
  il.children.slice(5).forEach((o) => (o.visible = false));   // ilha sem cooktop (é bancada de preparo)
  const TOPO = 0.92;
  const TAB = [-0.55, TOPO, 0.82], TABT = TOPO + 0.016;
  const tab = tabua(0.52, 0.36); tab.position.set(...TAB); scene.add(tab);
  const HAM_TAB = [TAB[0], TABT, TAB[2]];
  const PANP = [-0.6, TOPO, 0.82];
  const PIL = [-0.06, TOPO, 0.8];
  const BANC = 0.92;
  const GEL = [2.83, 0, -0.64];
  const FORNO = [1.12, BANC, -0.64];
  const PANB = [1.9, BANC, -0.62];
  const PIA = [-2.0, 0.8, -0.67];
  const CH = [-0.55, 0, 0.2];
  const CHP = [-0.24, 0, 0.22], CH7 = [-0.4, 0, 0.3];
  const PSI = -0.5;

  const gel = new Geladeira(); gel.g.scale.setScalar(1.1); gel.g.position.set(...GEL); scene.add(gel.g);
  gel.g.traverse((o) => { if (o.isMesh && o.material?.color?.getHexString() === 'f4fbff') { o.material = new THREE.MeshStandardMaterial({ color: '#bcd6e4', roughness: 0.5, emissive: '#2a4a5a', emissiveIntensity: 0.25, flatShading: true }); } });
  const cal = new Calendario(); cal.g.position.set(-0.42, 1.2, 0.056); gel.porta.add(cal.g);
  const PRAT = add3(GEL, [0.04, 0.95 * 1.1 + 0.007, -0.02]);   // meio da prateleira do meio
  const PRAT2 = [2.8, PRAT[1], -0.48];                         // frente da prateleira (visto pela câmera de dentro)
  const CHG = [2.8, 0, 0.3];                                  // ela, de frente para a geladeira aberta
  gel.g.traverse((o) => { if (o.isMesh && Math.abs(o.position.x + 0.22) < 1e-3 && Math.abs(o.position.y - 1.056) < 1e-3) o.visible = false; });
  const forno = new FornoBancada(); forno.g.position.set(...FORNO); scene.add(forno.g);
  const fornoW = (p) => { forno.g.updateMatrixWorld(true); return forno.g.localToWorld(V.set(...p)).toArray(); };

  const pisca = new PiscaPisca(scene, [
    [[-3.25, 2.05, -0.985], [-2.5, 2.05, -0.985], 0.06],
    [[-2.5, 2.2, -0.95], [-1.5, 2.2, -0.95], 0.07],
    [[-1.5, 2.05, -0.985], [-0.68, 2.05, -0.985], 0.06],
    [[-0.66, 2.09, -0.765], [0.66, 2.09, -0.765], 0.07],
    [[0.75, 1.745, -0.62], [2.33, 1.745, -0.62], 0.07],
  ], 14);

  const chef = new Cozinheira(); chef.g.scale.setScalar(1.3); scene.add(chef.g);
  const toque = chef.cab.g.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.42) < 1e-3);
  const gor = gorro(); gor.position.set(0, 0.3, 0); toque.add(gor);
  const copa = toque.children.filter((c, i) => i > 0 && c !== gor);
  const dedE = dedos(-1), dedD = dedos(1); chef.bracos[0].mao.add(dedE); chef.bracos[1].mao.add(dedD);
  const pol = polegar(); chef.bracos[1].mao.add(pol);
  const maosAb = [maoAberta(1), maoAberta(-1)]; maosAb.forEach((m) => scene.add(m));
  const indic = grupo([malha(new THREE.CapsuleGeometry(0.015, 0.05, 3, 6), mat('#d9a27a', { rugosidade: 0.85 }), [0, 0.06, 0])]);
  chef.bracos[1].mao.add(indic);

  // ---------------------------------------------------------------- objetos
  const A = new Pernil(0.72); scene.add(A.g);
  const Bp = new Pernil(0.45); scene.add(Bp.g);
  const fatias = [0, 1, 2, 3].map(() => { const f = new Fatia(0.45, 0.016); scene.add(f.g); return f; });
  const pan = new Assadeira(); scene.add(pan.g);
  const pil = new Pilao(); scene.add(pil.g);
  const pest = maoPilao(); scene.add(pest);
  const lar = meiaFruta(0.042); scene.add(lar);
  const lim = meiaFruta(0.032, '#4f9a2a', '#d8f0a8', '#b5d870'); scene.add(lim);
  const faca = AC.faca(); faca.scale.setScalar(1.7); scene.add(faca);
  const FACA_PEGA = [0, 0.1, 0], FACA_PONTA = [0, -0.05 * 1.7, 0];
  const colher = AC.colherSopa(); colher.scale.setScalar(1.25); scene.add(colher);
  const capSal = malha(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 0.6 }), [0, 0.002, 0], undefined, [0.02, 0.012, 0.026]);
  colher.add(capSal);
  const potSal = grupo([malha(new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.055, 0.035], [0.05, 0.036], [0.036, 0.006], [0, 0.006]].map(([r, y]) => new THREE.Vector2(r, y)), 18), mat('#e8f1f6', { rugosidade: 0.3, dupla: true }))]);
  potSal.add(malha(new THREE.SphereGeometry(0.045, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { rugosidade: 0.8 }), [0, 0.012, 0], undefined, [1, 0.35, 1]));
  scene.add(potSal);
  const az = garrafaAzeite(); scene.add(az.g);
  const AZ_PEGA = [0, 0.1, 0.0];
  const con = concha(); scene.add(con.g); con.mConteudo.color.set('#d0903a');
  const CON_PEGA = [0.02, 0.33, 0];
  const travF = travessaOval(); scene.add(travF);
  const travP = travessaOval(); scene.add(travP);
  const rodelas = [0, 1, 2, 3].map(() => { const r = rodelaLaranja(); scene.add(r); return r; });
  const loursP = [0, 1, 2].map(() => { const l = folhaLouro(0.045); scene.add(l); return l; });
  const pano = new Lencol(scene, 0.44, 0.44, matPano(), 22);
  const foil = new Lencol(scene, 0.54, 0.4, matAluminio(), 24, 0.003);
  const filme = malha(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matFilme()); filme.castShadow = false; filme.renderOrder = 7; scene.add(filme);
  const papelT = malha(new THREE.BoxGeometry(0.13, 0.003, 0.12), mat('#ffffff', { rugosidade: 0.95 })); scene.add(papelT);
  const louros = [0, 1, 2].map(() => { const l = folhaLouro(0.045); scene.add(l); return l; });
  const geoCeb = new THREE.SphereGeometry(1, 8, 6, 0, Math.PI / 2, 0, Math.PI);
  const cebolas = new CaiFica(scene, geoCeb, mat('#ffffff', { rugosidade: 0.45, dupla: true }), 16, ['#f1e6cc', '#ece0c2', '#f4ebd6', '#e6d6b4']);
  const alhos = new CaiFica(scene, new THREE.SphereGeometry(1, 8, 6), mat('#f3ead2', { rugosidade: 0.5 }), 12);
  const salPo = new Queda(scene, new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { emissivo: '#ffffff', brilho: 0.25 }), 22, { jit: 0.025 });
  const pimPo = new Queda(scene, new THREE.IcosahedronGeometry(1, 0), mat('#231c18', { rugosidade: 0.6 }), 22, { jit: 0.03 });
  const fioSuco = new Fio(scene, '#bf2a26', { opacidade: 0.88 });
  const fioClaro = new Fio(scene, '#f3d08a', { opacidade: 0.72 });
  const fioLar = new Fio(scene, '#ffa52a', { opacidade: 0.92 });
  const fioLim = new Fio(scene, '#e4f2a0', { opacidade: 0.85 });
  const fioMar = new Fio(scene, '#f0a050', { opacidade: 0.92 });
  const fioAz = new Fio(scene, '#d9c23a', { opacidade: 0.9 });
  const fioCaldo = new Fio(scene, '#d0903a', { opacidade: 0.9 });
  const fioAgua = new Fio(scene, '#cfeeff', { opacidade: 0.6 });
  const fios = [fioSuco, fioClaro, fioLar, fioLim, fioMar, fioAz, fioCaldo, fioAgua];
  const mPoca = new THREE.MeshStandardMaterial({ color: '#c2412c', roughness: 0.05, transparent: true, opacity: 0.72 });
  const poca = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), mPoca); poca.castShadow = false; scene.add(poca);
  const pocaC = malha(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f0cf8a', roughness: 0.05, transparent: true, opacity: 0.7 })); pocaC.castShadow = false; scene.add(pocaC);
  const setaV = seta({ cor: '#ff2a1a', tam: 0.13 });
  setaV.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: '#ff1e12', toneMapped: false, depthTest: false }); o.renderOrder = 11; o.castShadow = false; } }); scene.add(setaV);
  const X1 = xis(0.12); scene.add(X1);
  const OK1 = check(0.09); scene.add(OK1);
  for (const [g, cor] of [[X1, '#ff2a1a'], [OK1, '#22c84a']]) g.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, depthTest: false }); o.renderOrder = 11; o.castShadow = false; } });
  const vapor = new Nuvem(scene, 16, '#ffffff', { opacidade: 0.45, ordem: 9 });
  const frio = new Nuvem(scene, 18, '#eef8ff', { opacidade: 0.5, ordem: 9 });
  const faisc = new Faiscas(scene, 26);
  const conf = new Confete(scene, 140);
  const termo = new TermometroParede(); termo.g.scale.setScalar(0.62); scene.add(termo.g);
  const seloOK = selo('NO PONTO'); scene.add(seloOK);

  // placas presas à tela
  const plSerie = placaSerie(3, false), plCanto = placaSerie(3, true);
  const pl = (linhas, o = {}) => placaLinhas(linhas, { larg: o.larg ?? 0.62, lh: o.lh ?? 0.1, fonte: o.fonte ?? 0.62, faixa: o.faixa });
  const plDesc = pl(['DESCONGELA NA', 'GELADEIRA: ~2 DIAS']);
  const plMar1 = pl(['12 DENTES DE ALHO', '3 COL. (SOPA) DE SAL']);
  const plMar2 = pl(['SUCO DE 3 LARANJAS', '+ 2 LIMÕES']);
  const plCeb = pl(['4 CEBOLAS · 3 LOUROS', '8 H NA GELADEIRA']);
  const pl180 = pl(['180 °C · 3H30', 'COBERTO']);
  const pl240 = pl(['+30 MIN A 240 °C']);
  const plTeste = pl(['TESTE: RENTE AO OSSO'], { larg: 0.7 });
  const plDesc10 = pl(['DESCANSO 10 MIN']);
  const relog = relogioPlaca();
  const plNome = placaTexto(['PERNIL', 'ASSADO'], { fundo: '#ffffff', larg: 0.7, lh: 0.14, fonte: 0.7 });
  const plFaltam = placaFaltam('FALTAM 17');
  for (const p of [plSerie, plCanto, plDesc, plMar1, plMar2, plCeb, pl180, pl240, plTeste, plDesc10, relog, plNome, plFaltam]) scene.add(p);

  // ---------------------------------------------------------------- câmera
  const P = (t, suj, d, az, el, o = {}) => {
    const fov = o.fov ?? 40, ty = o.ty ?? 0.47, tx = o.tx ?? 0.5;
    return { t, voo: o.voo ?? 0, de: orb(W, H, suj, d, az, el, fov, ty, tx), ate: orb(W, H, o.ateSuj ?? suj, d * (o.empurra ?? 0.96), az + (o.gira ?? 1.5), el + (o.sobe ?? 0.5), fov, o.ateTy ?? ty, o.ateTx ?? tx) };
  };
  // pontos de interesse
  A.g.position.set(...HAM_TAB); A.g.rotation.set(0, PSI, 0);
  const xcA = A.uc * PR.L - PR.L / 2;
  const FACE = A.local([xcA, PR.hAx + 0.01, 0]);
  const MEIO = (t, o = {}) => P(t, [CH[0] + (o.dx ?? 0), o.y ?? 1.66, 0.3], o.d ?? 2.55, o.az ?? 0, o.el ?? 4, { ty: 0.5, ...o });
  // câmera de dentro da geladeira, olhando pra fora (ela de frente, rosto e chapéu inteiros)
  const GELIN = (t) => ({ t, voo: 0, de: enq(W, H, [2.8, 1.18, -0.94], [2.8, 1.62, 0.3], 75, 0.5, 0.5), ate: enq(W, H, [2.8, 1.18, -0.92], [2.79, 1.61, 0.3], 74, 0.5, 0.5) });
  const GELCAM = (t, o = {}) => P(t, add3(PRAT, [-0.2, 0.09, 0.06]), o.d ?? 1.4, o.az ?? -14, o.el ?? 12, { ty: 0.52, ...o });
  const planos = [
    P(0, FACE, 0.78, 48, 32, { empurra: 0.8, gira: 6, ty: 0.52 }),
    MEIO(B.p1, { az: -14, d: 3.0, dx: -0.12, y: 1.6 }),
    MEIO(B.p2, { az: 0, d: 2.85, y: 1.68 }),
    GELIN(B.p3),
    P(B.p3b, add3(PIA, [0, 0.1, 0]), 0.82, 0, 46, { ty: 0.5 }),
    P(B.p3c, [2.8, 1.3, -0.2], 0.95, -12, 4, { ty: 0.5 }),
    P(B.p4, add3(TAB, [0.03, 0.06, 0.02]), 1.25, 0, 58, { ty: 0.5 }),
    P(B.p5, add3(PIL, [-0.03, 0.08, -0.02]), 0.76, 0, 56, { ty: 0.52, empurra: 0.9, gira: 4 }),
    P(B.p6, add3(PIL, [0, 0.1, 0]), 0.62, 18, 44, { ty: 0.55 }),
    P(B.p7, add3(PANP, [0, 0.06, 0]), 1.12, 0, 56, { ty: 0.5 }),
    GELIN(B.p8),
    P(B.p9, [1.72, 1.04, -0.6], 2.25, 0, 18, { ty: 0.5 }),
    P(B.p10, add3(PANB, [-0.02, 0.06, 0]), 1.3, -10, 56, { ty: 0.5 }),
    P(B.p11, add3(FORNO, [-0.09, 0.19, 0.34]), 1.25, -18, 16, { ty: 0.5 }),
    P(B.p12, add3(FORNO, [0.06, 0.16, 0.4]), 1.25, -14, 32, { ty: 0.5, voo: 0.7 }),
    P(B.p13, add3(FORNO, [-0.09, 0.22, 0.05]), 0.72, -4, 14, { ty: 0.48, empurra: 0.88 }),
    P(B.p14, FACE, 0.62, 50, 34, { ty: 0.5 }),
    P(B.p14b, FACE, 0.6, 50, 30, { ty: 0.5, empurra: 0.92 }),
    P(B.p15, add3(HAM_TAB, [0.12, 0.03, 0.1]), 0.66, 30, 46, { ty: 0.5, empurra: 0.85 }),
    MEIO(B.p16, { az: 14, d: 3.0, y: 1.55 }),
    P(B.p17, add3(TAB, [0.03, 0.06, 0.02]), 1.25, 0, 50, { ty: 0.5 }),
    MEIO(B.p18, { az: -6, d: 3.6, y: 1.77 }),
    MEIO(B.p19, { az: -10, d: 3.6, y: 1.77, tx: 0.56, voo: 0.7 }),
  ];
  const cam = roteiroCamera(planos);
  const camera = (t) => cam(t);

  const tela = new Tela(W, H);
  const local = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V.set(...p)).toArray(); };
  const posa = (who, pos, rot, incl = 0) => { who.g.position.set(...pos); who.g.rotation.y = rot; who.andar(0, 0); who.corpo.rotation.set(incl, 0, 0); who.corpo.position.x = 0; who.g.updateMatrixWorld(true); };
  const pega = (obj, p) => { obj.updateWorldMatrix(true, true); return obj.localToWorld(V2.set(...p)).toArray(); };
  const prende = (i, obj, p) => { obj.updateWorldMatrix(true, true); const g = obj.localToWorld(new THREE.Vector3(...p)); const m = chef.mao(i); obj.position.add(m.sub(g)); obj.updateMatrixWorld(true); };
  const PB = new Set(chef.bracos.flatMap((b) => [b.sup, b.inf, b.cot, b.mao]));
  const corpoVis = (v) => chef.corpo.children.forEach((o) => { if (!PB.has(o)) o.visible = v; });
  const olha = (alvo, maxB = 0.08) => {
    const lp = chef.corpo.worldToLocal(new THREE.Vector3(...alvo));
    const hy = chef.cab.g.position.y;
    chef.cab.g.rotation.set(Math.min(maxB, -0.5 * Math.atan2(lp.y - hy, Math.hypot(lp.x, lp.z)) * 0.6), Math.max(-0.6, Math.min(0.6, Math.atan2(lp.x, lp.z))) * 0.8, 0);
  };
  const xisEm = (p, k, tam = 1) => { X1.visible = k > 0.01; X1.position.set(...p); X1.quaternion.copy(tela.q); X1.scale.setScalar(Math.max(0.001, k * tam)); };
  const okEm = (p, k, tam = 1) => { OK1.visible = k > 0.01; OK1.position.set(...p); OK1.quaternion.copy(tela.q); OK1.scale.setScalar(Math.max(0.001, k * tam)); };
  const poeP = (p, pos, rotY, e, t) => { p.g.visible = true; p.g.position.set(...pos); p.g.rotation.set(0, rotY, 0); p.g.updateMatrixWorld(true); p.aplicar({ ...e, t }); };
  const queda1 = (t, te, A0, B0) => { if (t < te) return { p: A0, k: 0 }; const h = Math.max(0.01, A0[1] - B0[1]); const dur = Math.sqrt((2 * h) / 5.5); const u = Math.min(1, (t - te) / dur); return { p: [lerp(A0[0], B0[0], u), Math.max(B0[1], A0[1] - 2.75 * (t - te) ** 2), lerp(A0[2], B0[2], u)], k: u }; };
  const hTab = (x, z) => (Math.abs(x - TAB[0]) < 0.26 && Math.abs(z - TAB[2]) < 0.18 ? TABT : TOPO);
  const hPanoA = (x, z) => { const b = hTab(x, z); const h = A.altura(x, z); return h > A.g.position.y + 0.0005 ? Math.max(b, h) : b; };
  const hPan = (pp, ham) => (x, z) => {
    const dx = Math.abs(x - pp[0]) - pan.L / 2, dz = Math.abs(z - pp[2]) - pan.P / 2;
    const fora = Math.max(dx, dz);
    const borda = pp[1] + pan.A + 0.008;
    const base = fora < 0 ? borda : Math.max(pp[1], borda - 3 * fora);
    const h = ham.altura(x, z);
    return Math.max(base, h > ham.g.position.y + 0.0005 ? h : base);
  };
  let sombraEm = null;
  const sombra = (c) => { const k = c.join(','); if (k !== sombraEm) { focarSombra(c); sombraEm = k; } };
  const todos = [A.g, Bp.g, ...fatias.map((f) => f.g), pan.g, pil.g, pest, lar, lim, faca, colher, potSal, az.g, con.g, travF, travP, ...rodelas, ...loursP, pano.m, foil.m, filme, papelT, ...louros, poca, pocaC, setaV, X1, OK1, termo.g, seloOK, gor, dedE, dedD, pol, indic];
  const placas = [plSerie, plCanto, plDesc, plMar1, plMar2, plCeb, pl180, pl240, plTeste, plDesc10, relog, plNome, plFaltam];
  const PY = 0.208;

  // ---------------------------------------------------------------- atualizar
  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    for (const o of todos) o.visible = false;
    for (const p of placas) p.visible = false;
    maosAb.forEach((m) => (m.visible = false)); chef.bracos.forEach((b) => (b.mao.visible = true));
    tab.visible = true;
    for (const f of fios) f.set(t, 1e9, 1e9, [0, 0, 0], [0, -1, 0], 0.001);
    cebolas.set(t, [], false); alhos.set(t, [], false);
    salPo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003); pimPo.set(t, 1e9, 1e9, [0, 0, 0], [0, 0, 0], 0.003);
    vapor.set([0, 0, 0], 0, t); frio.set([0, 0, 0], 0, t);
    faisc.set(() => [0, 0, 0], 0, t, tela.q);
    conf.set([0, 0, 0], 1e9, t);
    gel.abrir(0); cal.set([0, 0]);
    forno.porta_(0); forno.gradeFora(0); forno.calor(0, t); forno.visor(''); forno.gira(0, 0); forno.mVidro.opacity = 0.32;
    pan.caldo(0); pil.conteudo(0);
    copa.forEach((o) => (o.visible = true));
    chef.expressao('feliz'); chef.cab.sorriso.scale.setScalar(1);
    pisca.set(t, 0, true);
    let cm = null;
    const depois = [];
    let corte = false;

    if (t < B.p1) {
      // ============ GANCHO: a faca corta rente ao osso; a ponta rola; miolo cru e caldo vermelho; seta no osso
      sombra([-0.5, 0.95, 0.8]);
      const kc = S(t, 0.28, 1.05);
      poeP(A, HAM_TAB, PSI, { ...E.dou, corte: kc, faceCorte: FC_CRU, estala: true }, t);
      const sobe = S(t, 0.5, 1.2);
      const ponta = A.local([xcA + 0.004, lerp(0.075, 0.004, S(t, -0.25, 0.42)), 0.012 * Math.sin(t * 16) * (1 - sobe)]);
      const pw = add3(ponta, [-0.06 * sobe, 0.16 * sobe, -0.16 * sobe]);
      faca.visible = true; faca.rotation.set(0, PSI + Math.PI / 2, -0.25 * sobe);
      faca.position.set(pw[0], pw[1] - FACA_PONTA[1], pw[2]); faca.updateMatrixWorld(true);
      cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: FACE, semCorpo: true, maoEsc: 0.6 };
      depois.push(() => prende(1, faca, FACA_PEGA));
      fioSuco.set(t, 0.62, B.p1 + 1, A.local([xcA + 0.008, PR.hAx - 0.004, 0]), A.local([xcA + 0.03, 0.001, 0.0]), 0.0042);
      const kp = S(t, 0.7, 2.7);
      poca.visible = kp > 0.01; poca.position.set(...A.local([xcA + 0.028 + 0.012 * kp, 0.0012, 0.01])); poca.rotation.set(0, PSI, 0); poca.scale.set(0.01 + 0.028 * kp, 1, 0.008 + 0.02 * kp);
      vapor.set(A.local([xcA - 0.02, 0.11, 0]), 0.5, t, { alt: 0.18, abertura: 0.04, vel: 0.3, tam: 0.012 });
      const ks = t < T.sangrando - 0.1 ? 0 : pop(t, T.sangrando - 0.1, 0.4);
      if (ks > 0.002) {
        const alvo = A.local([xcA + 0.016, PR.hAx + 0.01, 0.0]);
        const dir = tela.u.clone().multiplyScalar(0.75).add(tela.r.clone().multiplyScalar(0.9)).add(new THREE.Vector3(...c.pos).sub(new THREE.Vector3(...alvo)).normalize().multiplyScalar(0.25)).normalize();
        const bob = 0.006 * Math.sin(t * 9);
        setaV.visible = true; setaV.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        setaV.position.set(...alvo).addScaledVector(dir, 0.012 + bob); setaV.scale.setScalar(ks);
      }
    } else if (t < B.p2) {
      // ============ "porra?": ela tapa a boca; pega o pano dobrado e cobre o pernil devagar; encara: "seu lazarento?"
      sombra([-0.55, 0.95, 0.6]);
      poeP(A, HAM_TAB, PSI, { ...E.dou, corte: 1, faceCorte: FC_CRU }, t);
      fioSuco.set(t, 0.62, T.vai, A.local([xcA + 0.008, PR.hAx - 0.004, 0]), A.local([xcA + 0.03, 0.001, 0.0]), 0.0042);
      poca.visible = true; poca.position.set(...A.local([xcA + 0.04, 0.0012, 0.01])); poca.rotation.set(0, PSI, 0); poca.scale.set(0.038, 1, 0.028);
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      const boca = S(t, B.p1, B.p1 + 0.22) * (1 - S(t, T.vai - 0.05, T.vai + 0.25));
      const FOLD = [-0.99, TOPO, 0.7];
      const tPega = T.vai + 0.28, tLev = tPega + 0.32, tMove = tLev + 0.38, tBaixa = tMove + 0.5;
      const topo = A.altura(HAM_TAB[0], HAM_TAB[2]);
      let pin, s = 1, esc = 0.42;
      if (t < tPega) { pin = add3(FOLD, [0, 0.004, 0]); }
      else if (t < tLev) { const k = S(t, tPega, tLev); pin = add3(FOLD, [0, 0.004 + 0.3 * k, 0]); s = 1 - k; esc = lerp(0.42, 1, k); }
      else if (t < tMove) { const k = S(t, tLev, tMove); pin = mix3(add3(FOLD, [0, 0.304, 0]), [HAM_TAB[0], TOPO + 0.31, HAM_TAB[2]], k); s = 0; esc = 1; }
      else { const k = S(t, tMove, tBaixa); pin = [HAM_TAB[0], lerp(TOPO + 0.31, topo + 0.006, k), HAM_TAB[2]]; s = k; esc = 1; }
      pano.m.visible = true; pano.setPendurado(pin, 0.12, hPanoA, s, esc);
      const quadril = (sx) => ({ local: [sx * 0.27, 0.64, 0.08] });
      const bocaL = (sx) => [sx * 0.055, 1.17, 0.27];
      let ma, mb;
      if (t < T.vai) { ma = { local: bocaL(-1) }; mb = { local: bocaL(1) }; }
      else {
        const solta = S(t, tBaixa, tBaixa + 0.35);
        const alvoPano = add3(pin, [0, 0.04, 0]);
        const kIda = S(t, T.vai, tPega);
        posa(chef, CH, 0);
        const lb = chef.corpo.worldToLocal(new THREE.Vector3(...alvoPano)).toArray();
        ma = { local: mix3(mix3(bocaL(-1), lb, kIda), quadril(-1).local, solta) };
        const aponta = S(t, T.seu + 0.05, T.seu + 0.4) * (1 - S(t, B.p2 - 0.3, B.p2));
        mb = { local: mix3(mix3(bocaL(1), quadril(1).local, S(t, T.vai, T.vai + 0.4)), [0.2, 1.12, 0.52], aponta) };
        indic.visible = aponta > 0.3;
      }
      const susto = t < T.vai + 0.1;
      cm = { pos: CH, rot: 0, ma, mb, olhar: t < T.vai ? FACE : t < tBaixa ? pin : c.pos, incl: 0.04 * S(t, T.seu, T.seu + 0.3) };
      chef.expressao(susto ? 'susto' : t > T.seu ? 'meh' : 'feliz');
      if (boca > 0.5) chef.expressao('susto');
    } else if (t < B.p3) {
      // ============ SÉRIE (gesto v2, 07/12): em "Trend" junta as mãos no peito, palmas uma para a outra; balancinho em
      // "das vinte receitas até o Natal"; em "e hoje é" ABRE até a largura dos ombros (palmas ainda uma para a outra,
      // leve overshoot); piscadinha de um olho no nome do prato, com a cabeça inclinando ~10°; depois as mãos descem
      sombra([-0.55, 0.95, 0.5]);
      poeP(A, HAM_TAB, PSI, { ...E.dou, corte: 1, faceCorte: FC_CRU }, t);
      poca.visible = true; poca.position.set(...A.local([xcA + 0.04, 0.0012, 0.01])); poca.rotation.set(0, PSI, 0); poca.scale.set(0.038, 1, 0.028);
      pano.m.visible = true; pano.setPendurado([HAM_TAB[0], A.altura(HAM_TAB[0], HAM_TAB[2]) + 0.006, HAM_TAB[2]], 0.12, hPanoA, 1, 1);
      // sem o gesto de juntar/abrir (era só do salpicão, usuário 08/12): fala natural, a mão esquerda acompanha de leve
      // na altura da cintura/peito, tronco balançando um pouco; piscadinha só do olho no nome do prato
      const fala = S(t, T.trend - 0.1, T.trend + 0.35) * (1 - S(t, T.pernil2 + 0.35, T.pernil2 + 0.75));
      const conversa = (sx) => [sx * 0.27 + 0.025 * Math.sin(t * 3.1), 0.8 + 0.045 * Math.sin(t * 4.3) + 0.02 * Math.sin(t * 7.7), 0.3 + 0.02 * Math.sin(t * 2.3)];
      const repouso = (sx) => [sx * 0.3, 0.55, 0.08];
      const pisca = t > T.pernil2 - 0.02 && t < T.pernil2 + 0.28;
      const inclina = -0.17 * S(t, T.pernil2 - 0.08, T.pernil2 + 0.08) * (1 - S(t, T.pernil2 + 0.3, T.pernil2 + 0.55));
      cm = { pos: CH, rot: 0, ma: { local: add3(repouso(-1), [0, 0.012 * Math.sin(t * 2.2), 0]) }, mb: { local: mix3(repouso(1), conversa(1), fala) }, olhar: c.pos,
        roll: 0.018 * Math.sin((t - T.trend) * 2.6), cabRoll: 0.03 * Math.sin((t - T.trend) * 2.6 + 0.8) + inclina, semPiscar: Math.abs(t - T.pernil2 - 0.13) < 0.55 };
      chef.expressao(pisca ? 'pisca' : 'feliz');
    } else if (t < B.p4) {
      if (t < B.p3b || t >= B.p3c) {
        if (t < B.p3b) {
          // ============ o pernil congelado (na travessa) entra na prateleira do meio, pelas mãos dela
          sombra([2.7, 1.0, -0.4]);
          gel.abrir(0.68);
          const entra = S(t, B.p3 + 0.15, T.congelado + 0.25), solta = S(t, T.congelado + 0.3, T.congelado + 0.7);
          const tp = mix3([2.8, 1.14, 0.0], PRAT2, entra);
          tp[1] += 0.015 * Math.sin(Math.PI * entra);
          travF.visible = true; travF.position.set(...tp); travF.rotation.set(0, 0, 0);
          poeP(A, add3(tp, [0, 0.008, 0]), 0.1, E.cong, t);
          frio.set(add3(tp, [0, 0.1, 0]), 0.8, t, { alt: 0.16, abertura: 0.12, vel: 0.3, tam: 0.03 });
          const ga = add3(tp, [0.262, 0.03, 0]), gb = add3(tp, [-0.262, 0.03, 0]);
          posa(chef, CHG, Math.PI);
          const repA = local(chef.corpo, [-0.3, 0.55, 0.08]), repB = local(chef.corpo, [0.3, 0.55, 0.08]);
          cm = { pos: CHG, rot: Math.PI, ma: { mundo: mix3(ga, repA, solta) }, mb: { mundo: mix3(gb, repB, solta) }, olhar: t < T.congelado + 0.4 ? tp : c.pos, incl: 0.1 * entra * (1 - solta) };
        } else {
          // ============ porta fechada: o calendário vira dois dias (22 -> 23 -> 24)
          sombra([2.6, 1.0, -0.2]);
          cal.set([S(t, T.dois - 0.05, T.dois + 0.35), S(t, T.dias, T.dias + 0.4)]);
        }
      } else {
        // ============ flash: pernil congelado na pia debaixo da torneira, com X
        sombra([-2.0, 0.9, -0.6]);
        poeP(A, add3(PIA, [0, 0.005, 0.01]), 0, E.cong, t);
        fioAgua.set(t, B.p3b - 0.2, B.p3c + 1, coz.bicoTorneira, A.local([0.06, PR.hAx + 0.085, 0.0]), 0.006);
        tab.visible = true;
        xisEm(add3(PIA, [0, 0.2, 0.08]), pop(t, B.p3b + 0.05, 0.3), 2.2);
      }
    } else if (t < B.p5) {
      // ============ seca a pele com papel-toalha; risca losangos rasos (os riscos aparecem atrás da faca)
      sombra([-0.55, 0.95, 0.8]);
      const pr = S(t, T.risca - 0.08, T.rasos + 0.45);
      const uk = 0.06 + 0.9 * pr;
      poeP(A, HAM_TAB, 0, { ...E.cru, riscos: t < T.risca - 0.08 ? 0 : uk }, t);
      const seca = S(t, B.p4 + 0.1, T.seca + 0.35) * (1 - S(t, T.risca - 0.45, T.risca - 0.1));
      if (t < T.risca - 0.1) {
        const u = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin((t - T.seca) * 5.5));
        const { p, n } = (() => { const ang = 0.35 * Math.sin((t - T.seca) * 3.1); return { p: A.mundo(u, ang, 0.003), n: [0, 1, 0] }; })();
        const fora = add3(HAM_TAB, [-0.25, 0.25, -0.35]);
        const pp = mix3(fora, p, seca);
        papelT.visible = true; papelT.position.set(...pp); papelT.rotation.set(0.1 * Math.sin(t * 7), 0.3, 0.12 * Math.sin(t * 5));
        cm = { pos: CH, rot: 0, ma: { mundo: add3(pp, [0, 0.03, 0]) }, olhar: HAM_TAB, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => { const m = chef.mao(0); papelT.position.set(m.x, m.y - 0.03, m.z); });
      } else {
        const zig = Math.sin(pr * Math.PI * 2 * 4.5);
        const r = PR.R * 0.8;
        const ang = Math.asin(Math.max(-0.95, Math.min(0.95, zig * 0.75)));
        const tip = A.mundo(Math.min(0.97, uk), ang, -0.004);
        const entra = S(t, T.risca - 0.1, T.risca + 0.15) * (1 - S(t, T.rasos + 0.45, T.rasos + 0.75));
        const fora = add3(tip, [0.05, 0.22, -0.3]);
        const pw = mix3(fora, tip, entra);
        faca.visible = true; faca.rotation.set(0.25, (zig > 0 ? 1 : -1) * 0.6, 0);
        faca.position.set(pw[0], pw[1] - FACA_PONTA[1], pw[2]); faca.updateMatrixWorld(true);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: HAM_TAB, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(1, faca, FACA_PEGA));
        void r;
      }
    } else if (t < B.p7) {
      // ============ marinada no pilão: alho, 3 colheres de sal, pimenta, laranja e limão espremidos por cima
      sombra([-0.2, 0.95, 0.8]);
      pil.g.visible = true; pil.g.position.set(...PIL);
      poeP(A, add3(PANP, [0, 0.008, 0]), 0, E.rsc, t);
      pan.g.visible = true; pan.g.position.set(...PANP);
      const POT = add3(PIL, [-0.15, 0, -0.1]);
      potSal.visible = true; potSal.position.set(...POT);
      // janelas de uso da mão de pilão (mão esquerda) e da mão direita
      const W1 = [T.alho + 0.02, T.tres1 - 0.12], W2 = [T.sal + 0.12, T.pimenta - 0.12];
      const tAlho = [B.p5 + 0.1, T.doze + 0.65];
      const tSal = [T.tres1 + 0.12, T.sal + 0.4];
      const tPim = [T.pimenta - 0.25, T.pimenta + 0.6];
      const amassa1 = S(t, W1[0], W1[1]), amassa2 = S(t, W2[0], W2[1]);
      let nivel = 0;
      if (t > T.doze + 0.2) nivel = 0.08 + 0.17 * amassa1;
      if (t > tSal[0]) nivel = 0.25 + 0.06 * S(t, tSal[0], tSal[1]);
      const kl = S(t, T.suco + 0.2, T.laranjas + 0.6), kli = S(t, T.dois2 + 0.15, T.limoes + 0.4);
      nivel += 0.42 * kl + 0.12 * kli;
      const cor = '#' + C1.set('#efe2b0').lerp(C2.set('#e2d296'), S(t, T.pimenta, T.pimenta + 0.5)).lerp(C2.set('#f3a53c'), kl).getHexString();
      pil.conteudo(nivel, cor);
      const fundo = [PIL[0], PIL[1] + pil.nivel, PIL[2]];
      // alhos: caem da mão e somem amassados
      if (amassa1 < 0.99) {
        const pecasAlho = Array.from({ length: 12 }, (_, i) => ({ te: T.doze + 0.05 + i * 0.05, A: add3(PIL, [0.01 * Math.sin(i), 0.2, 0.01 * Math.cos(i)]), B: add3(PIL, [0.035 * Math.sin(i * 2.4), 0.036 + 0.006 * (i % 3), 0.035 * Math.cos(i * 2.4)]), rot: [i, i * 0.7, 0.3], esc: [0.011, 0.016, 0.011].map((v) => v * (1 - amassa1)) }));
        alhos.set(t, pecasAlho, true);
      }
      // a mão de pilão descansa encostada; nas janelas a mão pega, soca e devolve
      const REST = { p: add3(PIL, [0.035, 0.034, -0.03]), r: [-0.35, 0, -0.42] };
      const usoDe = (W) => S(t, W[0], W[0] + 0.15) * (1 - S(t, W[1] - 0.15, W[1]));
      const usa = Math.max(usoDe(W1), usoDe(W2));
      const dentro = (W) => t > W[0] && t < W[1];
      const bate = dentro(W1) || dentro(W2) ? Math.abs(Math.sin((t - W1[0]) * 13)) : 0;
      const usoP = add3(fundo, [0, 0.006 + 0.07 * bate * usa, 0]);
      pest.visible = true;
      pest.position.set(...mix3(REST.p, usoP, usa)); pest.rotation.set(lerp(REST.r[0], 0.05, usa), 0, lerp(REST.r[2], -0.1, usa)); pest.updateMatrixWorld(true);
      const foraB = add3(PIL, [0.3, 0.3, -0.45]);
      const perto = (W) => S(t, W[0] - 0.3, W[0]) * (1 - S(t, W[1], W[1] + 0.3));
      const kB = Math.max(perto(W1), perto(W2));
      cm = { pos: CHP, rot: 0, olhar: PIL, semCorpo: true, maoEsc: 0.6, mb: { mundo: mix3(foraB, pega(pest, pest.userData.pega), kB) } };
      if (dentro(W1) || dentro(W2)) depois.push(() => prende(1, pest, pest.userData.pega));
      if (t < B.p6) {
        // mão direita: alho, colher de sal (3x), pimenta
        const fora = add3(PIL, [-0.25, 0.28, -0.4]);
        if (t < tAlho[1] + 0.3) {
          const k = S(t, tAlho[0], T.doze - 0.05) * (1 - S(t, tAlho[1], tAlho[1] + 0.3));
          cm.ma = { mundo: mix3(fora, add3(PIL, [0.0, 0.235, 0.0]), k) };
        } else if (t < tSal[1] + 0.35) {
          const noPote = add3(POT, [0, 0.032, 0]), noPil = add3(PIL, [-0.02, 0.12, 0.0]);
          let pos0, vira = 0, cheia = false, k0 = -1;
          if (t < tSal[0]) pos0 = mix3(add3(fora, [0.05, 0, 0]), noPote, S(t, tSal[0] - 0.4, tSal[0]));
          else if (t > tSal[1]) pos0 = mix3(noPote, fora, S(t, tSal[1], tSal[1] + 0.35));
          else {
            const u = (t - tSal[0]) / (tSal[1] - tSal[0]) * 3;
            k0 = Math.min(2, Math.floor(u)); const f = u - k0;
            const ida = f < 0.4 ? S(f, 0, 0.4) : f < 0.7 ? 1 : 1 - S(f, 0.7, 1);
            pos0 = mix3(noPote, noPil, ida);
            vira = f > 0.42 && f < 0.7 ? Math.sin(Math.PI * (f - 0.42) / 0.28) : 0;
            cheia = f < 0.5;
          }
          colher.visible = true; capSal.visible = cheia;
          colher.position.set(...pos0); colher.rotation.set(-0.5, 0, 0.35 + 1.4 * vira); colher.updateMatrixWorld(true);
          cm.ma = { mundo: pega(colher, colher.userData.pega) };
          depois.push(() => prende(0, colher, colher.userData.pega));
          if (k0 >= 0) {
            const t0 = tSal[0] + ((k0 + 0.45) / 3) * (tSal[1] - tSal[0]);
            salPo.set(t, t0, t0 + 0.2, () => local(colher, [0, 0, 0]), fundo, 0.0035);
          }
        } else if (t < tPim[1] + 0.35) {
          const k = S(t, tPim[0], tPim[0] + 0.3) * (1 - S(t, tPim[1], tPim[1] + 0.3));
          const pp = mix3(fora, add3(PIL, [0.01, 0.2, 0.01]), k);
          cm.ma = { mundo: add3(pp, [0.006 * Math.sin(t * 30) * k, 0, 0]) };
          depois.push(() => { const m = chef.mao(0); pimPo.set(t, T.pimenta, T.pimenta + 0.55, [m.x, m.y - 0.035, m.z], fundo, 0.0028); });
        } else cm.ma = { mundo: fora };
      } else {
        const fora = add3(PIL, [-0.22, 0.3, -0.42]);
        const acima = add3(PIL, [0.0, pil.nivel + 0.075, 0.0]);
        const espreme = (fr, t0, t1, fio) => {
          const k = S(t, t0 - 0.35, t0) * (1 - S(t, t1, t1 + 0.3));
          const pp = mix3(fora, acima, k);
          const aperta = t > t0 && t < t1 ? 0.5 + 0.5 * Math.sin((t - t0) * 16) : 0;
          fr.visible = k > 0.01; fr.position.set(...pp); fr.rotation.set(0.15, 0, 0.1); fr.scale.set(1 + 0.05 * aperta, 1 - 0.14 * aperta, 1 + 0.05 * aperta);
          if (k > 0.01) { fr.updateMatrixWorld(true); cm.ma = { mundo: pega(fr, fr.userData.pega) }; depois.push(() => prende(0, fr, fr.userData.pega)); }
          fio.set(t, t0 + 0.1, t1, () => local(fr, [0, -0.02, 0]), fundo, 0.004);
          return k;
        };
        const k1 = t < T.dois2 - 0.3 ? espreme(lar, T.suco + 0.15, T.laranjas + 0.55, fioLar) : 0;
        const k2 = t >= T.dois2 - 0.3 ? espreme(lim, T.dois2 + 0.05, T.limoes + 0.4, fioLim) : 0;
        if (k1 < 0.01 && k2 < 0.01) cm.ma = { mundo: fora };
      }
    } else if (t < B.p8) {
      // ============ a marinada cobre o pernil na assadeira; cebolas em quartos e louro em volta; filme por cima
      sombra([-0.6, 0.95, 0.8]);
      pan.g.visible = true; pan.g.position.set(...PANP);
      const kMar = S(t, T.quatro2 - 0.05, T.quatro2 + 0.55);
      poeP(A, add3(PANP, [0, 0.008, 0]), 0, mixE(E.rsc, E.mar, kMar), t);
      pan.caldo(0.45 * kMar, '#f0a050', 0.88);
      // pilão: entra pela direita na mão esquerda dela, inclina e derrama, sai
      const tP0 = B.p7, tP1 = T.cebolas - 0.05, tP2 = T.cebolas + 0.25;
      const vem = S(t, tP0, tP0 + 0.3) * (1 - S(t, tP1, tP2));
      const inc = S(t, tP0 + 0.25, tP0 + 0.45) * (1 - S(t, tP1 - 0.15, tP1 + 0.05));
      const pp = mix3(add3(PANP, [0.5, 0.06, -0.05]), add3(PANP, [0.13, 0.13, -0.02]), vem);
      pil.g.visible = vem > 0.01; pil.g.position.set(...pp); pil.g.rotation.set(0, 0, 1.3 * inc);
      pil.conteudo(0.8 * (1 - S(t, tP0 + 0.35, tP1)), '#f3a53c');
      cm = { pos: CH7, rot: 0, olhar: PANP, semCorpo: true, maoEsc: 0.6 };
      fioMar.set(t, tP0 + 0.4, tP1 - 0.05, () => local(pil.g, [-0.08, 0.11, 0]), A.mundo(0.45, 0.2, 0), 0.006);
      const foraA = add3(PANP, [-0.28, 0.32, -0.45]), foraB = add3(PANP, [0.3, 0.32, -0.45]);
      // cebolas em quartos (4 cebolas = 16 quartos): saem da mão direita, parada sobre a assadeira
      const vagas = Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + 0.3;
        return add3(PANP, [Math.cos(a) * 0.195, 0.03 + 0.004 * (i % 2), Math.sin(a) * 0.125]);
      });
      const MAOC = add3(PANP, [-0.05, 0.2, -0.02]);
      const tC0 = T.cebolas + 0.05, tC1 = tC0 + 15 * 0.045;
      cebolas.set(t, vagas.map((b, i) => ({ te: tC0 + i * 0.045, A: add3(MAOC, [0.01 * Math.sin(i), -0.035, 0.01 * Math.cos(i)]), B: b, rot: [0.4 * Math.sin(i), i * 1.3, Math.PI / 2 + 0.3 * Math.cos(i)], esc: [0.032, 0.03, 0.032] })), true);
      // louro: três folhas, uma por vez, da mão direita
      const vL = [add3(PANP, [-0.12, 0.13, 0.04]), add3(PANP, [0.04, 0.135, -0.03]), add3(PANP, [0.15, 0.06, 0.08])];
      const teL = [0, 1, 2].map((i) => T.louro - 0.3 + i * 0.2);
      const acimaL = (i) => add3(vL[i], [0, 0.17, -0.02]);
      const iL = t < teL[1] ? 0 : t < teL[2] ? 1 : 2;
      const maoLp = iL === 0 ? acimaL(0) : mix3(acimaL(iL - 1), acimaL(iL), S(t, teL[iL - 1] + 0.03, teL[iL] - 0.03));
      louros.forEach((l, i) => {
        if (t < teL[i]) { l.visible = t > teL[0] - 0.5 && i === iL; l.position.set(...add3(maoLp, [0, -0.025, 0])); l.rotation.set(-Math.PI / 2 + 0.15, 0, i * 1.1 + 0.4); return; }
        const { p } = queda1(t, teL[i], add3(maoLp, [0, -0.025, 0]), vL[i]);
        const q = queda1(t, teL[i], add3(acimaL(i), [0, -0.025, 0]), vL[i]);
        l.visible = true; l.position.set(...q.p); l.rotation.set(-Math.PI / 2 + 0.15, 0, i * 1.1 + 0.4);
        void p;
      });
      // filme: as duas mãos pegam a borda do lado dela e puxam até o lado da câmera
      const kF = S(t, T.oito - 0.05, T.oito + 0.55);
      const z0 = PANP[2] - pan.P / 2 - 0.02, z1 = PANP[2] + pan.P / 2 + 0.02;
      const zb = lerp(z0, z1, kF);
      const yb = PANP[1] + pan.A + 0.012 + 0.03 * (1 - kF);
      const borda = (sx) => [PANP[0] + sx * (pan.L / 2 + 0.02), yb + 0.01, zb];
      const solta = S(t, T.oito + 0.6, T.oito + 0.9);
      const vemF = S(t, teL[2] + 0.1, T.oito - 0.05);
      if (t > T.oito - 0.05) {
        filme.visible = kF > 0.01;
        filme.position.set(PANP[0], yb, (z0 + zb) / 2); filme.scale.set(pan.L + 0.06, 1, Math.max(0.001, zb - z0));
        if (kF >= 1) { filme.position.set(PANP[0], PANP[1] + pan.A + 0.012, PANP[2]); filme.scale.set(pan.L + 0.06, 1, pan.P + 0.04); }
      }
      // mão direita (ma): fora -> cebolas -> louros -> borda do filme -> fora
      let ma;
      if (t < tC1 + 0.05) ma = mix3(foraA, MAOC, S(t, T.cebolas - 0.35, T.cebolas - 0.05));
      else if (t < teL[0]) ma = mix3(MAOC, acimaL(0), S(t, tC1 + 0.05, teL[0] - 0.05));
      else if (t < teL[2] + 0.1) ma = maoLp;
      else ma = mix3(mix3(acimaL(2), borda(-1), vemF), foraA, solta);
      cm.ma = { mundo: ma };
      // mão esquerda (mb): pilão -> fora -> borda do filme -> fora
      cm.mb = { mundo: vem > 0.01 ? local(pil.g, [0.07, 0.07, 0.03]) : mix3(mix3(foraB, borda(1), vemF), foraB, solta) };
    } else if (t < B.p9) {
      // ============ 8 horas de geladeira; sai da geladeira (as mãos puxam a assadeira pelas alças)
      sombra([2.7, 1.0, -0.4]);
      gel.abrir(0.68);
      const sai = S(t, T.sai + 0.2, B.p9 + 0.05);
      const pp = mix3(PRAT2, [2.8, 1.12, 0.0], sai);
      pp[1] += 0.015 * Math.sin(Math.PI * sai);
      pan.g.visible = true; pan.g.position.set(...pp);
      poeP(A, add3(pp, [0, 0.008, 0]), 0, E.mar, t);
      pan.caldo(0.45, '#f0a050', 0.88);
      filme.visible = true; filme.position.set(pp[0], pp[1] + pan.A + 0.012, pp[2]); filme.scale.set(pan.L + 0.06, 1, pan.P + 0.04);
      const pegaA = add3(pp, [pan.L / 2 + 0.035, pan.A, 0]), pegaB = add3(pp, [-(pan.L / 2 + 0.035), pan.A, 0]);
      posa(chef, CHG, Math.PI);
      const repA = local(chef.corpo, [-0.3, 0.55, 0.08]), repB = local(chef.corpo, [0.3, 0.55, 0.08]);
      const vem = S(t, T.sai - 0.25, T.sai + 0.15);
      cm = { pos: CHG, rot: Math.PI, ma: { mundo: mix3(repA, pegaA, vem) }, mb: { mundo: mix3(repB, pegaB, vem) }, olhar: t < T.sai - 0.3 ? c.pos : pp, incl: 0.1 * vem };
    } else if (t < B.p10) {
      // ============ espera na bancada enquanto o forno esquenta; termômetro de desenho sobe do azul
      sombra([1.4, 0.95, -0.6]);
      pan.g.visible = true; pan.g.position.set(...PANB);
      poeP(A, add3(PANB, [0, 0.008, 0]), 0, E.mar, t);
      pan.caldo(0.45, '#f0a050', 0.88);
      const kq = S(t, T.forno - 0.1, T.gelada);
      forno.calor(kq, t);
      forno.gira(0, S(t, T.forno - 0.2, T.forno + 0.1));
      forno.visor(`${Math.round(lerp(25, 180, S(t, T.forno, T.gelada + 0.3)) / 5) * 5}°`);
      frio.set(add3(PANB, [0, 0.14, 0]), 0.9 * (1 - S(t, T.gelada, T.igual + 0.3)), t, { alt: 0.16, abertura: 0.12, vel: 0.3, tam: 0.035 });
      termo.g.visible = true; termo.g.position.set(...add3(PANB, [0.0, 0.42, -0.355])); termo.g.rotation.set(0, 0, 0);
      termo.set(lerp(TERMO.frio, TERMO.morno, S(t, T.enquanto, T.igual)));
    } else if (t < B.p11) {
      // ============ azeite na pele (fio da garrafa) e papel-alumínio por cima
      sombra([1.0, 0.95, -0.6]);
      pan.g.visible = true; pan.g.position.set(...PANB);
      const kO = S(t, T.azeite + 0.1, T.pele2 + 0.5);
      poeP(A, add3(PANB, [0, 0.008, 0]), 0, mixE(E.mar, E.oleo, kO), t);
      pan.caldo(0.45, '#f0a050', 0.88);
      const CHB = [2.46, 0, -0.12];
      cm = { pos: CHB, rot: -Math.PI / 2, olhar: PANB, semCorpo: true, maoEsc: 0.6 };
      const tA0 = T.azeite - 0.05, tA1 = T.papel - 0.15;
      if (t < tA1 + 0.3) {
        const k = S(t, tA0, tA0 + 0.3) * (1 - S(t, tA1, tA1 + 0.3));
        const varre = S(t, tA0 + 0.3, tA1 - 0.05);
        const alvo = A.mundo(lerp(0.2, 0.85, varre), 0.25 * Math.sin(t * 6), 0.0);
        const bico = add3(alvo, [0, 0.075, 0]);
        const rot = [0, 0, -2.3];
        az.g.visible = true; az.g.rotation.set(...rot);
        // o bico (0, 0.25, 0) fica sobre o alvo
        az.g.position.set(0, 0, 0); az.g.updateMatrixWorld(true);
        const b0 = az.g.localToWorld(V.set(...az.bico)).toArray();
        const fora = add3(PANB, [0.4, 0.3, -0.15]);
        const pos0 = mix3(add3(fora, [-b0[0], -b0[1], -b0[2]]), [bico[0] - b0[0], bico[1] - b0[1], bico[2] - b0[2]], k);
        az.g.position.set(...pos0); az.g.updateMatrixWorld(true);
        cm.ma = { mundo: pega(az.g, AZ_PEGA) };
        depois.push(() => { prende(0, az.g, AZ_PEGA); });
        fioAz.set(t, tA0 + 0.35, tA1 - 0.05, () => local(az.g, az.bico), alvo, 0.0035);
      }
      // papel-alumínio: vem esticado pelas bordas, passa por cima e assenta (dobra nas bordas da assadeira)
      const tF0 = T.papel - 0.1, tF1 = T.papel + 0.45, tF2 = T.cento - 0.25;
      if (t > tF0 - 0.3) {
        const vem = S(t, tF0 - 0.2, tF1 - 0.1), baixa = S(t, tF1 - 0.15, tF2);
        const cen = mix3(add3(PANB, [0.45, 0, 0]), PANB, vem);
        const yH = lerp(PANB[1] + 0.17, PANB[1] - 0.05, baixa);
        foil.m.visible = true; foil.set(cen, 0, hPan(PANB, A), yH, lerp(0.6, 1, baixa), 0.1 * (1 - baixa), 'borda+');
        const solta = S(t, tF2 - 0.05, tF2 + 0.2);
        const c1 = foil.canto(1, -1), c2 = foil.canto(1, 1);
        const forA = add3(PANB, [0.45, 0.35, -0.2]), forB = add3(PANB, [0.45, 0.35, 0.1]);
        if (t > tA1 + 0.2) {
          cm.ma = { mundo: mix3(mix3(forA, add3(c1, [0, 0.015, 0]), S(t, tF0 - 0.3, tF0)), forA, solta) };
          cm.mb = { mundo: mix3(mix3(forB, add3(c2, [0, 0.015, 0]), S(t, tF0 - 0.3, tF0)), forB, solta) };
        }
      }
    } else if (t < B.p13) {
      // ============ forno: a assadeira entra (grade puxada), a porta fecha; 180 °C por 3h30. Depois: abre, puxa a
      // grade, tira o papel, rega com o caldo (concha), empurra, fecha e gira o botão pra 240 °C.
      // Ela fica à direita do forno (de frente para -x): ma = mão de trás (alça, papel, botão), mb = mão da frente (porta, concha).
      sombra([1.1, 0.95, -0.5]);
      const CHF = [1.72, 0, -0.2];
      forno.calor(1, t);
      const RACK = (k) => fornoW([-0.09, 0.1175, 0.24 * k]);
      const portaEm = (pk) => { const a = 1.5 * pk; return fornoW([0.12, 0.06 + 0.29 * Math.cos(a) - 0.09 * Math.sin(a), 0.24 + 0.29 * Math.sin(a) + 0.09 * Math.cos(a)]); };
      const botao = fornoW([0.305, 0.2, 0.3]);
      const foraA = add3(FORNO, [0.75, 0.45, -0.35]), foraB = add3(FORNO, [0.72, 0.42, 0.45]);
      cm = { pos: CHF, rot: -Math.PI / 2, olhar: fornoW([-0.09, 0.15, 0.2]), semCorpo: true, maoEsc: 0.6 };
      let gk, pk, estado = E.oleo, girar = 0.6;
      if (t < B.p12) {
        const t0 = B.p11;
        const desce = S(t, t0, t0 + 0.3), empurra = S(t, t0 + 0.35, t0 + 0.85), fecha = S(t, t0 + 1.15, t0 + 1.6);
        gk = 1 - empurra; pk = 1 - fecha;
        const pp = add3(RACK(gk), [0, 0.05 * (1 - desce), 0]);
        pan.g.visible = true; pan.g.position.set(...pp);
        poeP(A, add3(pp, [0, 0.008, 0]), 0, estado, t);
        foil.m.visible = true; foil.set(pp, 0, hPan(pp, A), pp[1] - 0.05);
        const alca = add3(pp, [pan.L / 2 + 0.04, pan.A, 0]);
        const borda = add3(pp, [0.19, pan.A + 0.012, pan.P / 2 + 0.006]);
        cm.ma = { mundo: mix3(alca, foraA, S(t, t0 + 0.9, t0 + 1.2)) };
        if (t < t0 + 0.9) cm.mb = { mundo: borda };
        else if (t < t0 + 1.65) cm.mb = { mundo: mix3(borda, portaEm(pk), S(t, t0 + 0.9, t0 + 1.15)) };
        else cm.mb = { mundo: mix3(portaEm(pk), foraB, S(t, t0 + 1.65, t0 + 1.95)) };
        forno.visor('180°');
      } else {
        const tAb = [B.p12 + 0.02, B.p12 + 0.32], tPu = [tAb[1] - 0.04, tAb[1] + 0.28], tPa = [tPu[1] - 0.02, tPu[1] + 0.35];
        const tC = [tPa[1] + 0.02, T.meia2 - 0.08], tEm = [tC[1] + 0.02, tC[1] + 0.36], tFe = [tEm[1], tEm[1] + 0.38], tGi = [T.duzentos - 0.25, T.duzentos + 0.15];
        pk = S(t, tAb[0], tAb[1]) * (1 - S(t, tFe[0], tFe[1]));
        gk = S(t, tPu[0], tPu[1]) * (1 - S(t, tEm[0], tEm[1]));
        const lev = S(t, tPa[0], tPa[1]);
        girar = 0.6 + 0.4 * S(t, tGi[0], tGi[1]);
        estado = mixE(E.oleo, E.ass, S(t, B.p12, B.p12 + 0.25));
        const pp = RACK(gk);
        pan.g.visible = true; pan.g.position.set(...pp);
        poeP(A, add3(pp, [0, 0.008, 0]), 0, estado, t);
        if (lev < 0.999) {
          const cen = add3(pp, [0.25 * lev, 0, -0.1 * lev]);
          foil.m.visible = true; foil.set(cen, -0.2 * lev, hPan(pp, A), pp[1] - 0.05 + 0.5 * lev, 1, 0.12 * lev, 'borda+');
        }
        const alca = add3(pp, [pan.L / 2 + 0.04, pan.A, 0]);
        // ma (trás): alça (puxa), canto do papel (tira), alça (empurra), botão (240)
        if (t < tPu[0] - 0.25) cm.ma = { mundo: foraA };
        else if (t < tPu[1]) cm.ma = { mundo: mix3(foraA, alca, S(t, tPu[0] - 0.25, tPu[0])) };
        else if (t < tPa[1] + 0.05) { const cn = foil.canto(1, -1); cm.ma = { mundo: mix3(alca, add3(cn, [-0.01, 0.018, 0]), S(t, tPu[1], tPa[0] + 0.08)) }; }
        else if (t < tEm[0] - 0.25) cm.ma = { mundo: mix3(add3(pp, [0.53, 0.47, -0.3]), foraA, S(t, tPa[1] + 0.05, tPa[1] + 0.3)) };
        else if (t < tEm[1] + 0.05) cm.ma = { mundo: mix3(foraA, alca, S(t, tEm[0] - 0.25, tEm[0])) };
        else if (t < tGi[1] + 0.05) cm.ma = { mundo: mix3(alca, botao, S(t, tEm[1] + 0.05, tGi[0])) };
        else cm.ma = { mundo: mix3(botao, foraA, S(t, tGi[1] + 0.05, tGi[1] + 0.35)) };
        // mb (frente): porta (abre), concha, porta (fecha)
        if (t < tAb[1] + 0.05) cm.mb = { mundo: mix3(foraB, portaEm(pk), S(t, B.p12 - 0.25, tAb[0])) };
        else if (t < tC[0]) cm.mb = { mundo: mix3(portaEm(pk), foraB, S(t, tAb[1] + 0.05, tAb[1] + 0.3)) };
        else if (t < tC[1]) {
          const u = (t - tC[0]) / (tC[1] - tC[0]);
          const mergulha = Math.sin(Math.PI * Math.min(1, u / 0.3));
          const sobre = S(u, 0.32, 0.5), derrama = S(u, 0.5, 0.65) * (1 - S(u, 0.88, 1));
          const lado = add3(pp, [0.17, 0.018 + 0.09 * (1 - mergulha), 0.09]);
          const cima = add3(A.mundo(0.45, 0.0, 0.0), [0.03, 0.07, 0]);
          const cp = mix3(mix3(add3(foraB, [0, -0.05, 0]), lado, S(u, 0, 0.12)), cima, sobre);
          const cpf = mix3(cp, add3(foraB, [0, -0.05, 0]), S(u, 0.9, 1));
          con.g.visible = true; con.g.position.set(...cpf); con.g.rotation.set(0, 0, -0.35 - 0.9 * derrama); con.g.updateMatrixWorld(true);
          con.conteudo.visible = u > 0.2 && derrama < 0.5;
          cm.mb = { mundo: pega(con.g, CON_PEGA) };
          depois.push(() => prende(1, con.g, CON_PEGA));
          fioCaldo.set(t, tC[0] + 0.55 * (tC[1] - tC[0]), tC[0] + 0.86 * (tC[1] - tC[0]), () => local(con.g, [0, 0.03, 0]), A.mundo(0.45, 0.15, 0), 0.004);
        } else if (t < tFe[1] + 0.05) cm.mb = { mundo: mix3(foraB, portaEm(pk), S(t, tC[1], tFe[0])) };
        else cm.mb = { mundo: mix3(portaEm(0), foraB, S(t, tFe[1] + 0.05, tFe[1] + 0.35)) };
        forno.visor(t < tGi[0] + 0.25 ? '180°' : '240°');
      }
      forno.porta_(pk); forno.gradeFora(gk); forno.gira(0, girar);
      pan.caldo(0.55, '#d08a3a', 0.9);
    } else if (t < B.p14) {
      // ============ pela porta de vidro: 240 °C, a pele borbulha e estala
      sombra([1.7, 0.95, -0.5]);
      forno.calor(1, t); forno.visor('240°'); forno.gira(0, 1);
      forno.mVidro.opacity = 0.14;
      const pp = fornoW([-0.09, 0.118, 0]);
      pan.g.visible = true; pan.g.position.set(...pp); pan.caldo(0.55, '#c07a2e', 0.9);
      const kd = S(t, B.p13, B.p14 - 0.1);
      poeP(A, add3(pp, [0, 0.008, 0]), 0, { ...mixE(E.ass, E.dou, kd), bolhas: kd, estala: true }, t);
      faisc.set((i) => A.mundo(0.15 + 0.7 * ((i * 0.37) % 1), (((i * 0.61) % 1) - 0.5) * 1.6, 0.012), kd, t, tela.q, 0.014);
    } else if (t < B.p15) {
      if (t < B.p14b) {
        // ============ teste: a faca entra rente ao osso; sai caldo claro; ✓
        sombra([-0.5, 0.95, 0.8]);
        poeP(A, HAM_TAB, PSI, E.dou, t);
        const tip = A.mundo(0.86, 0.25, -0.035);
        const entra = S(t, T.faca + 0.1, T.rente + 0.35), sai = S(t, T.pronto + 0.3, T.pronto + 0.7);
        const acima = add3(tip, [-0.02, 0.17, -0.08]);
        const pw = mix3(mix3(add3(acima, [0, 0.1, -0.15]), acima, S(t, B.p14, T.faca + 0.1)), tip, entra);
        const pw2 = mix3(pw, add3(acima, [0, 0.12, -0.2]), sai);
        faca.visible = true; faca.rotation.set(0, PSI + Math.PI / 2, 0.15);
        faca.position.set(pw2[0], pw2[1] - FACA_PONTA[1], pw2[2]); faca.updateMatrixWorld(true);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: FACE, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(1, faca, FACA_PEGA));
        const furo = A.mundo(0.86, 0.25, 0.001);
        fioClaro.set(t, T.caldo2 - 0.1, B.p14b + 1, furo, add3(A.mundo(0.86, 1.45, 0.004), [0, -0.02, 0]), 0.0035);
        const kp = S(t, T.caldo2 + 0.1, T.pronto + 0.4);
        const pb = A.mundo(0.86, 1.5, 0.02);
        pocaC.visible = kp > 0.01; pocaC.position.set(pb[0], TABT + 0.0012, pb[2]); pocaC.rotation.set(0, PSI, 0); pocaC.scale.set(0.01 + 0.035 * kp, 1, 0.01 + 0.025 * kp);
        okEm(add3(FACE, [0.02, 0.1, 0.06]), pop(t, T.pronto, 0.4), 1.2);
        vapor.set(A.mundo(0.5, 0, 0.02), 0.45, t, { alt: 0.18, abertura: 0.06, vel: 0.3, tam: 0.012 });
      } else {
        // ============ flash: o vermelho do gancho, com X
        sombra([-0.5, 0.95, 0.8]);
        poeP(A, HAM_TAB, PSI, { ...E.dou, corte: 1, faceCorte: FC_CRU }, t);
        poca.visible = true; poca.position.set(...A.local([xcA + 0.04, 0.0012, 0.01])); poca.rotation.set(0, PSI, 0); poca.scale.set(0.038, 1, 0.028);
        fioSuco.set(t, B.p14b - 0.5, B.p15 + 1, A.local([xcA + 0.008, PR.hAx - 0.004, 0]), A.local([xcA + 0.03, 0.001, 0.0]), 0.0042);
        const kx = pop(t, T.sangue + 0.05, 0.35) * (1 + 0.12 * Math.max(0, Math.sin((t - T.volta) * 14)) * (t > T.volta ? 1 : 0));
        xisEm(A.local([xcA - 0.1, 0.16, 0.02]), kx, 0.9);
      }
    } else if (t < B.p17) {
      // ============ rosadinho no meio pode estar no ponto (fatia + selo); depois o joinha em plano médio
      sombra([-0.5, 0.95, 0.7]);
      const xcB = Bp.uc * PR.L - PR.L / 2;
      poeP(Bp, HAM_TAB, PSI, { ...E.dou, corte: 1, faceCorte: FC_ROSA, semPonta: true }, t);
      const f0 = fatias[0];
      f0.aplicar(FC_ROSA);
      // a fatia sai da face do corte, tomba pra frente e deita na tábua
      const tomba = S(t, B.p15 + 0.55, B.p15 + 1.05), corta = S(t, B.p15 + 0.05, B.p15 + 0.5);
      const dirX = new THREE.Vector3(Math.cos(PSI), 0, -Math.sin(PSI));
      const face = Bp.local([xcB + 0.008, 0, 0]);
      f0.g.visible = true;
      f0.g.rotation.set(0, PSI + Math.PI / 2, 0);
      f0.deitar(tomba);
      f0.g.position.set(face[0] + dirX.x * (PR.hAx + 0.03) * tomba, TABT, face[2] + dirX.z * (PR.hAx + 0.03) * tomba);
      if (t < B.p16) {
        const tip = Bp.local([xcB + 0.018, lerp(0.11, 0.004, corta), 0]);
        const sobe = S(t, B.p15 + 0.55, B.p15 + 0.95);
        const pw = add3(tip, [-0.03 * sobe, 0.15 * sobe, -0.15 * sobe]);
        faca.visible = true; faca.rotation.set(0, PSI + Math.PI / 2, 0);
        faca.position.set(pw[0], pw[1] - FACA_PONTA[1], pw[2]); faca.updateMatrixWorld(true);
        cm = { pos: CH, rot: 0, mb: { mundo: pega(faca, FACA_PEGA) }, olhar: HAM_TAB, semCorpo: true, maoEsc: 0.6 };
        depois.push(() => prende(1, faca, FACA_PEGA));
        const ks = t < T.ponto ? 0 : pop(t, T.ponto, 0.45);
        if (ks > 0.002) { seloOK.visible = true; seloOK.position.set(...add3(f0.g.position.toArray(), [0.07, 0.1, -0.03])); seloOK.quaternion.copy(tela.q); seloOK.scale.setScalar(0.085 * ks); }
      } else {
        const jo = S(t, B.p16 + 0.05, B.p16 + 0.4);
        cm = { pos: CH, rot: 0, ma: { local: [-0.3, 0.55, 0.08] }, mb: { local: mix3([0.3, 0.55, 0.08], [0.3, 1.14 + 0.02 * Math.sin(t * 6), 0.32], jo) }, olhar: c.pos };
        pol.visible = jo > 0.4;
      }
    } else if (t < B.p18) {
      // ============ descansa 10 minutos coberto com papel-alumínio na tábua
      sombra([-0.5, 0.95, 0.8]);
      poeP(A, HAM_TAB, 0, E.dou, t);
      const vem = S(t, B.p17 + 0.05, T.dez - 0.1), baixa = S(t, T.dez - 0.1, T.minutos + 0.15);
      const cen = mix3(add3(HAM_TAB, [0, 0, -0.42]), HAM_TAB, vem);
      foil.m.visible = true; foil.set(cen, 0, hPanoA, lerp(TABT + 0.2, TOPO - 0.05, baixa), lerp(0.6, 1, baixa), 0.09 * (1 - baixa), 'meio');
      const solta = S(t, T.minutos + 0.15, T.minutos + 0.45);
      const fA = add3(HAM_TAB, [-0.3, 0.3, -0.45]), fB = add3(HAM_TAB, [0.3, 0.3, -0.45]);
      cm = { pos: CH, rot: 0, ma: { mundo: mix3(add3(foil.borda(-1, 0), [0.02, 0.015, 0]), fA, solta) }, mb: { mundo: mix3(add3(foil.borda(1, 0), [-0.02, 0.015, 0]), fB, solta) }, olhar: HAM_TAB, semCorpo: true, maoEsc: 0.6 };
      if (vem < 0.01) { cm.ma = { mundo: fA }; cm.mb = { mundo: fB }; }
      vapor.set(add3(HAM_TAB, [0, 0.12, 0]), 0.45 * (1 - baixa), t, { alt: 0.18, abertura: 0.06, vel: 0.3, tam: 0.012 });
    } else {
      // ============ FECHO: de gorro, apresenta o pernil na travessa; PERNIL ASSADO; pisca-pisca; FALTAM 17
      sombra([-0.55, 0.95, 0.5]);
      tab.visible = false;
      // ela levanta a travessa até o peito pra mostrar; no "Faltam" devolve à ilha
      const sobeT = S(t, B.p18 + 0.15, B.p18 + 0.65) * (1 - S(t, B.p19 + 0.05, B.p19 + 0.45));
      posa(chef, CH, 0);
      const TV = mix3(TAB, local(chef.corpo, [0, 0.86, 0.47]), sobeT);
      travP.visible = true; travP.position.set(...TV);
      poeP(A, add3(TV, [-0.02, 0.008, -0.075]), 0.08, E.dou, t);
      [1, 2, 3].forEach((k, i) => {
        const f = fatias[k]; f.aplicar(FC_ROSA); f.g.visible = true; f.deitar(1);
        f.g.position.set(TV[0] - 0.12 + i * 0.115, TV[1] + 0.009 + i * 0.007, TV[2] + 0.085);
        f.g.rotation.set(0, 0.08 * (i - 1), -0.07);
      });
      rodelas.forEach((r, i) => { r.visible = true; r.position.set(TV[0] + [-0.225, -0.205, 0.215, 0.235][i], TV[1] + 0.012 + 0.002 * i, TV[2] + [0.03, -0.06, -0.06, 0.03][i]); r.rotation.set(0.04, i, 0.04); });
      loursP.forEach((l, i) => { l.visible = true; l.position.set(TV[0] + [-0.19, 0.19, 0.02][i], TV[1] + 0.016, TV[2] + [0.13, 0.13, -0.15][i]); l.rotation.set(-Math.PI / 2, 0, i * 1.7 + 0.5); });
      const bordaT = (sx) => add3(TV, [sx * 0.265, 0.03, 0]);
      gor.visible = true; copa.forEach((o) => (o.visible = false));
      if (t < B.p19) {
        const vem = S(t, B.p18 - 0.05, B.p18 + 0.15);
        cm = { pos: CH, rot: 0, ma: { mundo: bordaT(-1) }, mb: { mundo: bordaT(1) }, olhar: t < T.agora ? TV : c.pos };
        void vem;
        if (t > B.p18 + 0.1) conf.set(local(chef.corpo, [0, 1.75, 0.3]), B.p18 + 0.1, t);
      } else {
        const ap = S(t, B.p19 + 0.5, B.p19 + 0.95);
        const solta = S(t, B.p19 + 0.45, B.p19 + 0.65);
        const pulso = 0.025 * Math.sin((t - B.p19) * 5) * ap;
        const maoA = solta < 1 ? { mundo: mix3(bordaT(-1), local(chef.corpo, [-0.3, 0.55, 0.08]), solta) } : { local: [-0.3, 0.55, 0.08] };
        const maoB = ap < 0.01 ? { mundo: mix3(bordaT(1), local(chef.corpo, [0.3, 0.55, 0.08]), solta) } : { local: mix3([0.3, 0.55, 0.08], [0.27 + pulso, 1.3 + pulso, 0.44], ap) };
        cm = { pos: CH, rot: 0, ma: maoA, mb: maoB, olhar: c.pos };
        indic.visible = ap > 0.4;
        pisca.set(t, S(t, T.faltam, T.faltam + 0.5), true);
      }
    }

    // pessoas
    const piscar = () => { const cb = chef.cab; if (cm?.semPiscar || !cb.olhoE.visible || !cb.olhoD.visible) return; if ((t + 0.7) % 3.4 < 0.12) { cb.olhoE.scale.y = 0.12; cb.olhoD.scale.y = 0.12; } };
    piscar();
    chef.g.visible = !!cm;
    if (cm) {
      chef.bracos.forEach((br) => br.mao.scale.setScalar(cm.maoEsc ?? 0.72));
      posa(chef, cm.pos, cm.rot ?? 0, cm.incl ?? 0);
      if (cm.olhar) olha(cm.olhar); else chef.cab.g.rotation.set(0, 0, 0);
      if (cm.roll) chef.corpo.rotation.z = cm.roll;
      if (cm.cabRoll) chef.cab.g.rotation.z = cm.cabRoll;
      chef.maos({ a: cm.ma ?? null, b: cm.mb ?? null });
      [cm.ma, cm.mb].forEach((alvo, i) => {
        if (!alvo) return;
        const w = alvo.mundo ? new THREE.Vector3(...alvo.mundo) : chef.corpo.localToWorld(new THREE.Vector3(...alvo.local));
        const d = chef.mao(i).distanceTo(w);
        if (d > 0.012 && typeof window !== 'undefined' && window.__avisos !== false) console.warn(`alcance t=${t.toFixed(2)} mao${i} falta ${d.toFixed(3)}`);
      });
      corpoVis(!cm.semCorpo);
      const fino = (cm.maoEsc ?? 0.72) < 0.7 ? 0.6 : 1;
      chef.bracos.forEach((br) => { br.sup.scale.x = br.sup.scale.z = fino; br.inf.scale.x = br.inf.scale.z = fino; br.cot.scale.setScalar(fino); });
      if (cm.palma) chef.bracos.forEach((br) => (br.mao.scale.z *= 0.6));
      if (indic.visible) {
        const br = chef.bracos[1];
        const d = br.mao.position.clone().sub(br.cot.position).normalize();
        indic.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      }
      if (cm.semCorpo) { gor.visible = false; }
    }
    for (const f of depois) f();

    // placas e gráficos presos à tela
    // série (igual ao ep. 72): entra grande no alto e vai para o canto superior esquerdo, onde fica até o fim
    const kS = t < T.trend - 0.05 ? 0 : pop(t, T.trend - 0.05, 0.45);
    const vai = S(t, T.pernil2 - 0.1, T.pernil2 + 0.6);
    plSerie.visible = kS > 0.002 && vai < 0.98;
    if (plSerie.visible) tela.pin(plSerie, lerp(0.5, 0.2, vai), lerp(0.17, 0.085, vai), lerp(0.86, 0.32, vai), plSerie.userData.larg, 0.3, kS);
    plCanto.visible = vai >= 0.98;
    if (plCanto.visible) tela.pin(plCanto, 0.2, 0.085, 0.32, plCanto.userData.larg, 0.3);
    const lin = (p, de, ate, tl, xf = 0.5, lf = 0.86) => { const k = tela.janela(p, t, de, ate, xf, PY, lf, p.userData.larg, 0.4); if (k > 0) p.userData.set(linhasEm(t, tl)); return k; };
    lin(plDesc, T.descongela, B.p4 - 0.12, [T.descongela, T.gel1]);
    lin(plMar1, T.doze - 0.05, B.p6 - 0.1, [T.doze - 0.05, T.tres1]);
    lin(plMar2, T.suco, B.p7 - 0.1, [T.suco, T.dois2]);
    const comRel = (p, de, ate, tl, voltas, txt) => {
      lin(p, de, ate, tl, 0.385, 0.64);
      const kr = tela.janela(relog, t, tl[tl.length - 1], ate, 0.845, PY, 0.2, relog.userData.larg, 0.4);
      if (kr > 0) relog.userData.set(voltas, txt);
    };
    if (t < B.p9) comRel(plCeb, T.quatro2, B.p9 + 0.05, [T.quatro2, T.oito], 8 * S(t, T.oito + 0.2, T.sai), '8 H');
    else if (t < B.p12) comRel(pl180, T.cento, B.p12 - 0.05, [T.cento], 3.5 * S(t, T.cento + 0.3, B.p12 - 0.2), '3H30');
    else if (t < B.p14) comRel(pl240, T.meia2, B.p14 - 0.1, [T.meia2], 0.5 * S(t, T.meia2 + 0.3, B.p14 - 0.2), '30 MIN');
    else if (t < B.p17) lin(plTeste, T.faca, B.p14b - 0.05, [T.faca], 0.5, 0.86);
    else comRel(plDesc10, T.descansa - 0.05, B.p18 - 0.26, [T.descansa - 0.05], (10 / 60) * S(t, T.descansa + 0.2, B.p18 - 0.3), '10 MIN');
    tela.janela(plNome, t, B.p18 + 0.06, T.faltam - 0.05, 0.5, 0.205, 0.66, plNome.userData.larg, 0.3);
    const kf = t < T.faltam + 0.05 ? 0 : pop(t, T.faltam + 0.05, 0.45);
    plFaltam.visible = kf > 0.002;
    if (plFaltam.visible) tela.pin(plFaltam, 0.22, 0.7, 0.4, plFaltam.userData.larg, 0.4, kf);
    void corte; void FIM; void mat; void grupo; void enq; void tabua;
  }

  return { camera, atualizar, rotulos: [] };
}
