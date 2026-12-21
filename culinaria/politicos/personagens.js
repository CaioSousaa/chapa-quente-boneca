// Personagens da linha "Comida de petista x bolsonarista" (12/11/2026).
// Corpo fixo nos dois lados, no mesmo estilo e nas mesmas proporções da Cozinheira:
//   lado '22': camiseta amarela com o contorno do Brasil e o número 22;
//   lado '13': camiseta vermelha com uma estrela e o número 13.
//   lado 'vermelha': camiseta vermelha sem estrela, só com o número do partido da pessoa (ficha.camiseta.numero; vazio = lisa).
// Bancada: use bancada() (tampo em CINTURA, padrão) para não cobrir a camiseta, o número nem o mapa.
// Só a cabeça muda de pessoa para pessoa. Ela sai de uma ficha (spec) que o agente de personagens escreve
// em culinaria/politicos/fichas/<slug>.json. Os campos e os valores aceitos estão em CAMPOS, logo abaixo.
// Estilo: caricatura de brinquedo (cabeça grande, olhos de desenho). Nada de traço exagerado de corpo,
// etnia ou gênero; a pessoa é reconhecida pelo cabelo, pela barba, pelos óculos e pela placa com o nome.
import { THREE, mat, malha, grupo, tremer, deformar } from 'lowpoly';
import { clamp } from 'anim';
import { canvasTex, escreve } from './efeitos.js';

export const CAMPOS = {
  nome: 'texto da placa, em maiúsculas (ex.: "FULANO")',
  pele: 'cor hex da pele',
  formato: 'oval | redondo | quadrado | fino',
  cabelo: { estilo: 'curto | lado | topete | topete-lado | longo-ondulado | careca | calvo | longo | cacheado | coque | rabo', cor: 'hex' },
  // topete-lado: cabelo curto com um topetinho baixo na frente, puxado para um lado.
  // longo-ondulado: cabelo longo e ondulado pelos lados e pelas costas, rosto livre; aceita cabelo.raiz (hex, raiz mais escura).
  barba: { estilo: 'nenhuma | bigode | cavanhaque | cheia | rala', cor: 'hex' },
  oculos: 'nenhum | aro-fino | aro-grosso',
  corOculos: 'hex',
  sobrancelha: { cor: 'hex (padrão: a do cabelo)', grossura: '0.7 a 1.6' },
  idade: 'jovem | adulto | idoso (idoso ganha rugas na testa)',
  batom: 'hex ou null',
  brincos: 'true | false',
  calca: 'hex (padrão #2f3542)',
  camiseta: { numero: "só para o lado 'vermelha': número do partido da pessoa, em texto; vazio = camiseta vermelha lisa, sem estrela" },
};

const DOWN = new THREE.Vector3(0, -1, 0);
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();

// ================================================================ estampa da camiseta
// Contorno simplificado do Brasil (longitude, latitude), só um esboço reconhecível.
const BRASIL = [[-60, 5], [-51, 4], [-50, 2], [-44, -2], [-35, -5], [-35, -9], [-39, -13], [-39.5, -18], [-41, -22], [-45, -24], [-48, -26],
  [-49, -29], [-53, -34], [-57, -30], [-54, -26], [-55, -24], [-58, -22], [-58, -20], [-60, -16], [-65, -12], [-70, -11], [-74, -7], [-73, -4],
  [-70, -4], [-69, 1], [-67, 2], [-64, 4], [-60, 5]];

function estampa(lado, numero = '') {
  const amarela = lado === '22';
  return canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = amarela ? '#ffd21f' : '#d7261e';
    x.fillRect(0, 0, w, h);
    if (lado === 'vermelha') {
      // camiseta vermelha sem estrela: só o número do partido da pessoa (ficha.camiseta.numero); vazio = lisa
      if (String(numero).trim()) escreve(x, String(numero).trim(), w * 0.5, h * 0.62, h * 0.3, '#ffffff', null, 900);
    } else if (amarela) {
      // esboço do Brasil em verde, em cima; número embaixo
      const cx = w * 0.5, cy = h * 0.36, esc = w * 0.0105;
      x.beginPath();
      BRASIL.forEach(([lo, la], i) => {
        const px = cx + (lo + 54) * esc, py = cy - (la + 14) * esc;
        if (i) x.lineTo(px, py); else x.moveTo(px, py);
      });
      x.closePath();
      x.fillStyle = '#1f9a4a'; x.fill();
      x.lineWidth = 10; x.strokeStyle = '#0e5e2c'; x.stroke();
      escreve(x, '22', cx, h * 0.78, h * 0.3, '#1d4fa8', null, 900);
    } else {
      // estrela branca em cima; número embaixo
      const cx = w * 0.5, cy = h * 0.36, R = w * 0.2, r = R * 0.42;
      x.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
        const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        if (i) x.lineTo(px, py); else x.moveTo(px, py);
      }
      x.closePath();
      x.fillStyle = '#ffffff'; x.fill();
      escreve(x, '13', cx, h * 0.78, h * 0.3, '#ffffff', null, 900);
    }
  }).tex;
}

// ================================================================ cabeça
const FORMATO = { oval: [1, 1.08, 1], redondo: [1.06, 1, 1.02], quadrado: [1.08, 1.02, 1], fino: [0.92, 1.1, 0.96] };

export function cabecaPolitico(f = {}) {
  const PELE = mat(f.pele ?? '#d9a27a', { rugosidade: 0.85 });
  const corCab = f.cabelo?.cor ?? '#3a2a20';
  const CABELO = mat(corCab, { rugosidade: 0.9 });
  const BARBA = mat(f.barba?.cor ?? corCab, { rugosidade: 0.95 });
  const PRETO = mat('#1a1210', { rugosidade: 0.5 });
  const BOCA = mat(f.batom ?? '#8e1f22', { rugosidade: 0.7 });
  const g = grupo();
  const cabeca = malha(new THREE.IcosahedronGeometry(0.62, 2), PELE);
  cabeca.scale.set(...(FORMATO[f.formato] ?? FORMATO.oval));
  g.add(cabeca);
  for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.1, 8, 6), PELE, [s * 0.62, -0.02, 0.02], undefined, [0.45, 1, 0.8]));

  // ---------------------------------------------------------------- cabelo
  const est = f.cabelo?.estilo ?? 'curto';
  const casca = (abre = 0.62, frente = 0.25) => deformar(new THREE.SphereGeometry(0.665, 16, 10, 0, Math.PI * 2, 0, Math.PI * abre), (x, y, z) => {
    let Z = z;
    if (z > frente && y < 0.42) Z = frente + (z - frente) * 0.1 - (0.42 - y) * 0.15;
    return [x * 1.03, y, Z - 0.02];
  });
  if (['curto', 'lado', 'topete', 'topete-lado', 'longo', 'coque', 'rabo'].includes(est)) g.add(malha(tremer(casca(), 0.015, 4), CABELO));
  if (est === 'lado') g.add(malha(new THREE.BoxGeometry(0.62, 0.12, 0.2), CABELO, [0.08, 0.5, 0.42], [0.5, 0, -0.18]));
  if (est === 'topete') g.add(malha(new THREE.SphereGeometry(0.28, 10, 6), CABELO, [0, 0.58, 0.32], undefined, [1.3, 0.7, 1]));
  if (est === 'calvo') {
    // careca em cima, cabelo só dos lados e atrás
    g.add(malha(new THREE.TorusGeometry(0.6, 0.09, 6, 18, Math.PI * 1.25), CABELO, [0, 0.02, -0.04], [Math.PI / 2, 0, Math.PI * 0.875]));
  }
  if (est === 'longo') g.add(malha(new THREE.CylinderGeometry(0.6, 0.66, 0.9, 14, 1, true, Math.PI * 0.3, Math.PI * 1.4), mat(corCab, { rugosidade: 0.9, dupla: true }), [0, -0.3, -0.05]));
  if (est === 'cacheado') {
    for (let i = 0; i < 46; i++) {
      const a = (i * 2.399) % (Math.PI * 2), y = 0.05 + ((i * 37) % 46) / 46 * 0.62;
      const rr = Math.sqrt(Math.max(0, 0.7 * 0.7 - y * y)) + 0.04;
      if (Math.cos(a) > 0.55 && y < 0.42) continue; // deixa o rosto livre
      g.add(malha(new THREE.IcosahedronGeometry(0.15, 0), CABELO, [Math.sin(a) * rr, y, Math.cos(a) * rr - 0.04]));
    }
  }
  if (est === 'longo-ondulado') {
    // cabelo longo e ondulado, rosto livre, em poucas massas grandes e lisas (3 tons + raiz):
    // - casca fina com a linha do cabelo em arco (risca no meio, desce pelas têmporas);
    // - a raiz e a risca são as MESMAS faces da casca separadas numa malha própria (nada sobreposto, sem manchas);
    // - duas massas laterais onduladas (tom claro, emolduram o rosto) e uma de trás (tom escuro);
    // - tudo termina acima do ombro.
    const base = new THREE.Color(corCab);
    const claro = '#' + base.clone().lerp(new THREE.Color('#ffffff'), 0.18).getHexString();
    const escuro = '#' + base.clone().multiplyScalar(0.85).getHexString();
    // casca gerada em coordenadas esféricas: em cada direção phi (0 = frente) ela desce até thetaMax(phi),
    // então a linha do cabelo é uma curva lisa (alta na risca, desce pelas têmporas, baixa nos lados e atrás).
    // A raiz (u pequeno) e a risca (|phi| pequeno, na frente) são faces da mesma superfície: sem sobreposição.
    const NP = 48, NU = 14, R = 0.665;
    const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const thetaMax = (ph) => Math.PI * (0.29 + 0.31 * ss(0, 1.8, Math.abs(ph)));
    const vtx = [];
    for (let i = 0; i <= NP; i++) {
      const ph = -Math.PI + (2 * Math.PI * i) / NP;
      for (let j = 0; j <= NU; j++) {
        const th = (j / NU) * thetaMax(ph);
        vtx.push(R * Math.sin(th) * Math.sin(ph) * 1.03, R * Math.cos(th) * 1.09, R * Math.sin(th) * Math.cos(ph) - 0.02);
      }
    }
    const iBase = [], iRaiz = [], id = (i, j) => i * (NU + 1) + j;
    for (let i = 0; i < NP; i++) for (let j = 0; j < NU; j++) {
      const ph = -Math.PI + (2 * Math.PI * (i + 0.5)) / NP;
      const raizFace = j < 4 || (Math.abs(ph) < 0.06 && j < NU - 3);
      (raizFace ? iRaiz : iBase).push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
    }
    const parte = (idx) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(vtx, 3)); b.setIndex(idx); const n = b.toNonIndexed(); n.computeVertexNormals(); return n; };
    g.add(malha(parte(iBase), mat(corCab, { rugosidade: 0.9, dupla: true })), malha(parte(iRaiz), mat(f.cabelo?.raiz ?? corCab, { rugosidade: 0.9, dupla: true })));
    const onda = (geo, amp, freq) => deformar(geo, (x, y, z) => [x + amp * Math.sin(y * freq), y, z]);
    for (const s of [-1, 1]) {
      g.add(malha(onda(new THREE.IcosahedronGeometry(0.32, 1), s * 0.04, 9), mat(claro, { rugosidade: 0.9 }), [s * 0.55, -0.18, -0.04], [0, 0, s * 0.06], [0.55, 1.45, 0.9]));
    }
    g.add(malha(onda(new THREE.IcosahedronGeometry(0.5, 1), 0.03, 8), mat(escuro, { rugosidade: 0.9 }), [0, -0.1, -0.3], undefined, [1.3, 1.16, 0.75]));
  }
  if (est === 'topete-lado') {
    // topetinho baixo na frente, puxado para um lado (risca do lado esquerdo de quem olha)
    g.add(malha(tremer(new THREE.IcosahedronGeometry(0.25, 1), 0.012, 3), CABELO, [0.06, 0.55, 0.36], [-0.35, 0, -0.22], [1.45, 0.55, 0.85]));
  }
  if (est === 'coque') g.add(malha(new THREE.SphereGeometry(0.22, 10, 8), CABELO, [0, 0.62, -0.32]));
  if (est === 'rabo') g.add(malha(new THREE.CylinderGeometry(0.16, 0.06, 0.7, 7), CABELO, [0, -0.15, -0.66], [0.25, 0, 0]));

  // ---------------------------------------------------------------- olhos, sobrancelhas e boca (iguais aos da Cozinheira)
  function olho(x, lado) {
    const o = grupo([], [x, 0.02, 0.56]);
    o.add(malha(new THREE.SphereGeometry(0.1, 8, 6), PRETO, [0, 0, 0], undefined, [0.85, 1.15, 0.5]));
    o.add(malha(new THREE.SphereGeometry(0.03, 5, 4), mat('#ffffff', { rugosidade: 0.3 }), [0.03, 0.05, 0.05]));
    return o;
  }
  const olhoE = olho(-0.22, -1), olhoD = olho(0.22, 1);
  const pisca = (x) => malha(new THREE.TorusGeometry(0.085, 0.025, 3, 8, Math.PI), PRETO, [x, -0.01, 0.57], [0.1, x > 0 ? 0.3 : -0.3, 0]);
  const piscaE = pisca(-0.22), piscaD = pisca(0.22);
  g.add(olhoE, olhoD, piscaE, piscaD);
  const gr = clamp(f.sobrancelha?.grossura ?? 1, 0.7, 1.6);
  const SOB = mat(f.sobrancelha?.cor ?? corCab, { rugosidade: 0.9 });
  const sobE = malha(new THREE.BoxGeometry(0.17, 0.035 * gr, 0.03), SOB, [-0.22, 0.18, 0.565], [0, -0.3, 0.12]);
  const sobD = malha(new THREE.BoxGeometry(0.17, 0.035 * gr, 0.03), SOB, [0.22, 0.17, 0.565], [0, 0.3, -0.12]);
  g.add(sobE, sobD);
  if (f.idade === 'idoso') for (let i = 0; i < 2; i++) g.add(malha(new THREE.BoxGeometry(0.3 - i * 0.06, 0.012, 0.02), mat('#b07a58'), [0, 0.3 + i * 0.06, 0.55 - i * 0.03], [-0.25 - i * 0.1, 0, 0]));
  for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.075, 6, 4), mat('#ff8b7a', { rugosidade: 0.9 }), [s * 0.36, -0.15, 0.46], [0, s * 0.6, 0], [1, 0.6, 0.35]));
  const sorriso = grupo([], [0.02, -0.25, 0.565], [0.3, 0, 0]);
  sorriso.add(malha(new THREE.CircleGeometry(0.14, 10, Math.PI, Math.PI), BOCA, [0, 0, 0], undefined, [1, 0.8, 1]));
  const bocaO = grupo([], [0.02, -0.28, 0.56], [0.35, 0, 0]);
  bocaO.add(malha(new THREE.CircleGeometry(0.09, 10), BOCA, [0, 0, 0], undefined, [0.8, 1.1, 1]));
  const bocaReta = malha(new THREE.BoxGeometry(0.2, 0.035, 0.03), BOCA, [0.02, -0.27, 0.56], [0.3, 0, 0]);
  g.add(sorriso, bocaO, bocaReta);

  // ---------------------------------------------------------------- barba, óculos e brincos
  const barba = f.barba?.estilo ?? 'nenhuma';
  if (barba === 'cheia' || barba === 'rala') {
    const geo = deformar(new THREE.SphereGeometry(0.645, 14, 8, -Math.PI * 0.55, Math.PI * 1.1, Math.PI * 0.64, Math.PI * 0.3), (x, y, z) => [x, y, z + 0.01]);
    g.add(malha(geo, barba === 'rala' ? mat(f.barba?.cor ?? corCab, { rugosidade: 0.95, opacidade: 0.55 }) : BARBA));
  }
  if (barba === 'bigode' || barba === 'cavanhaque' || barba === 'cheia') g.add(malha(new THREE.BoxGeometry(0.3, 0.06, 0.05), BARBA, [0.02, -0.17, 0.6], [0.2, 0, 0]));
  if (barba === 'cavanhaque') g.add(malha(new THREE.ConeGeometry(0.09, 0.16, 6), BARBA, [0.02, -0.46, 0.5], [Math.PI + 0.4, 0, 0]));
  const oc = f.oculos ?? 'nenhum';
  if (oc !== 'nenhum') {
    const esp = oc === 'aro-grosso' ? 0.028 : 0.014;
    const OC = mat(f.corOculos ?? '#1b1b1b', { rugosidade: 0.4 });
    for (const s of [-1, 1]) g.add(malha(new THREE.TorusGeometry(0.13, esp, 4, 14), OC, [s * 0.22, 0.02, 0.6]));
    g.add(malha(new THREE.BoxGeometry(0.17, esp * 1.5, esp * 1.5), OC, [0, 0.05, 0.61]));
  }
  if (f.brincos) for (const s of [-1, 1]) g.add(malha(new THREE.SphereGeometry(0.04, 6, 4), mat('#ffd36b', { rugosidade: 0.2 }), [s * 0.64, -0.14, 0.04]));

  return { g, olhoE, olhoD, piscaE, piscaD, sorriso, bocaO, bocaReta, sobE, sobD };
}

// ================================================================ bancada na altura da cintura
/** Altura da cintura do Politico (barra da camiseta). Regra do formato: a bancada para aqui e a camiseta fica inteira à vista. */
export const CINTURA = 0.4;
/** Bancada com o tampo na cintura (padrão). larg/prof em metros; pos = centro do tampo no chão [x, z]. Mesma altura nos dois lados. */
export function bancada({ larg = 1.1, prof = 0.6, altura = CINTURA, cor = '#ffffff', pos = [0, 0] } = {}) {
  return malha(new THREE.BoxGeometry(larg, altura, prof), mat(cor, { rugosidade: 0.8 }), [pos[0], altura / 2, pos[1]]);
}

// ================================================================ corpo + cabeça
export class Politico {
  /** ficha: spec da cabeça (CAMPOS); lado: '22' (amarela), '13' (vermelha com estrela) ou 'vermelha' (vermelha só com ficha.camiseta.numero). */
  constructor(ficha, lado) {
    if (lado !== '22' && lado !== '13' && lado !== 'vermelha') throw new Error(`lado deve ser '22', '13' ou 'vermelha', veio ${lado}`);
    this.ficha = ficha; this.lado = lado;
    const g = (this.g = grupo());
    const corpo = (this.corpo = grupo());
    g.add(corpo);
    const COR = lado === '22' ? '#ffd21f' : '#d7261e';
    const CAMISA = mat(COR, { rugosidade: 0.85 });
    const CALCA = mat(ficha.calca ?? '#2f3542', { rugosidade: 0.8 });
    const PELE = mat(ficha.pele ?? '#d9a27a', { rugosidade: 0.85 });
    this.pernas = [-1, 1].map((s) => {
      const piv = grupo([], [s * 0.09, 0.44, 0]);
      piv.add(malha(new THREE.CylinderGeometry(0.07, 0.062, 0.4, 7), CALCA, [0, -0.2, 0]));
      piv.add(malha(new THREE.BoxGeometry(0.11, 0.06, 0.18), mat('#1d1d22'), [0, -0.41, 0.03]));
      corpo.add(piv);
      return piv;
    });
    corpo.add(malha(new THREE.CylinderGeometry(0.21, 0.22, 0.64, 16), CAMISA, [0, 0.72, 0]));
    // estampa na frente: faixa de cilindro de 120 graus um pouco por fora do tronco
    const frente = new THREE.Mesh(new THREE.CylinderGeometry(0.2155, 0.2255, 0.5, 16, 1, true, -Math.PI / 3, (Math.PI * 2) / 3),
      new THREE.MeshStandardMaterial({ map: estampa(lado, ficha.camiseta?.numero ?? ''), roughness: 0.85 }));
    frente.position.set(0, 0.74, 0);
    corpo.add(frente);
    corpo.add(malha(new THREE.TorusGeometry(0.12, 0.025, 5, 14), mat(lado === '22' ? '#1f9a4a' : '#ffffff'), [0, 1.035, 0.02], [Math.PI / 2 + 0.15, 0, 0]));
    corpo.add(malha(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 8), PELE, [0, 1.06, 0]));
    const cab = cabecaPolitico(ficha);
    cab.g.scale.setScalar(0.36);
    cab.g.position.set(0, 1.29, 0);
    corpo.add(cab.g);
    this.cab = cab;
    // braços: manga da camiseta no ombro e no braço, antebraço de pele
    this.LA = 0.33; this.LB = 0.32;
    this.bracos = [-1, 1].map((s) => {
      const ombro = new THREE.Vector3(s * 0.24, 0.97, 0);
      const sup = malha(new THREE.CylinderGeometry(0.062, 0.055, 1, 7).translate(0, -0.5, 0), CAMISA);
      const inf = malha(new THREE.CylinderGeometry(0.045, 0.04, 1, 7).translate(0, -0.5, 0), PELE);
      const cot = malha(new THREE.IcosahedronGeometry(0.046, 1), PELE);
      const omb = malha(new THREE.IcosahedronGeometry(0.068, 1), CAMISA, ombro.toArray());
      const mao = malha(new THREE.IcosahedronGeometry(0.056, 1), PELE);
      corpo.add(sup, inf, cot, omb, mao);
      return { s, ombro, sup, inf, cot, mao, repouso: new THREE.Vector3(s * 0.3, 0.5, 0.08) };
    });
    this.maos({});
    this.expressao('feliz');
  }
  /** feliz | susto | meh | aperto | neutro */
  expressao(tipo) {
    const c = this.cab;
    const susto = tipo === 'susto', feliz = tipo === 'feliz', meh = tipo === 'meh', aperto = tipo === 'aperto';
    c.olhoE.visible = !aperto; c.olhoD.visible = !aperto && !feliz;
    c.piscaE.visible = aperto; c.piscaD.visible = aperto || feliz;
    c.olhoE.scale.y = c.olhoD.scale.y = meh ? 0.45 : 1;
    c.sorriso.visible = feliz || tipo === 'neutro';
    c.bocaO.visible = susto;
    c.bocaReta.visible = meh || aperto;
    c.sobE.position.y = susto || aperto ? 0.25 : 0.18;
    c.sobD.position.y = susto || aperto ? 0.25 : 0.17;
  }
  andar(fase, amp = 0.5) {
    const s = Math.sin(fase) * amp;
    this.pernas[0].rotation.x = s; this.pernas[1].rotation.x = -s;
    this.corpo.position.y = Math.abs(Math.cos(fase)) * amp * 0.03;
  }
  bracoLocal(i, alvo) {
    const b = this.bracos[i];
    const { LA, LB } = this;
    const d = V1.copy(alvo).sub(b.ombro);
    let dist = d.length();
    if (dist < 1e-4) { d.set(0, -1, 0); dist = 0.3; } else d.divideScalar(dist);
    dist = clamp(dist, 0.12, LA + LB - 0.003);
    const a = (LA * LA - LB * LB + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, LA * LA - a * a));
    V2.set(b.s * 0.8, -0.75, -0.35);
    V2.addScaledVector(d, -V2.dot(d));
    if (V2.lengthSq() < 1e-6) V2.set(b.s, 0, 0);
    V2.normalize();
    const E = V3.copy(b.ombro).addScaledVector(d, a).addScaledVector(V2, h);
    const M = V4.copy(b.ombro).addScaledVector(d, dist);
    b.sup.position.copy(b.ombro);
    b.sup.quaternion.setFromUnitVectors(DOWN, V5.copy(E).sub(b.ombro).normalize());
    b.sup.scale.set(1, LA, 1);
    b.inf.position.copy(E);
    b.inf.quaternion.setFromUnitVectors(DOWN, V5.copy(M).sub(E).normalize());
    b.inf.scale.set(1, LB, 1);
    b.cot.position.copy(E);
    b.mao.position.copy(M);
  }
  /** Igual à Cozinheira: { a, b, qualquer } com {local:[x,y,z]} ou {mundo:[x,y,z]}. */
  maos({ a = null, b = null, qualquer = null } = {}) {
    this.g.updateMatrixWorld(true);
    const loc = (m) => (!m ? null : m.local ? new THREE.Vector3(...m.local) : this.corpo.worldToLocal(new THREE.Vector3(...m.mundo)));
    let alvos = [loc(a), loc(b)];
    if (qualquer) {
      const p = loc(qualquer);
      alvos = p.distanceTo(this.bracos[0].ombro) < p.distanceTo(this.bracos[1].ombro) ? [p, alvos[1]] : [alvos[0], p];
    }
    this.bracos.forEach((br, i) => this.bracoLocal(i, alvos[i] ?? br.repouso));
  }
  mao(i) { return this.bracos[i].mao.getWorldPosition(new THREE.Vector3()); }
}
