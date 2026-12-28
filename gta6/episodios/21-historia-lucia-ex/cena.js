// EP21 — Lucia diz "eu te amo" e Jason fica quieto.
// Cada plano: lugar, câmera (chaves [t, x, y, zoom]), atores(t) com a pose de cada um, balões, pílula e efeitos.

import { desenharPersonagem, desenharChaves, topoCabeca, posMao, LUCIA, JASON } from '/src/personagem.js';
import { k, passo, clamp, lerp, piscar, olharIdle, andar, falar, camera, limitar, aplicarCamera, projetar } from '/src/anim.js';
import { criarCenarios, chuva, vinheta, tingir, coracoes } from '/src/cenarios.js';
import { pilula, balao, cartelaFinal } from '/src/ui.js';

export const config = {
  alturaLegenda: 0.76,
  destaques: ['Lucia', 'Jason', 'Leonida', 'amo', 'quieto', 'errado', 'diferente', 'peso', 'fundo', 'dificil', 'fingiu',
    'oficina', 'sim', 'mentiu', 'segura', 'desistir', 'chaves', 'embora', 'cara', 'conseguiu', 'solidao', 'afastar', 'certa'],
};

const SOLTO = [0.12, 0.15], PEITO = [0.35, 2.3], PUNHO = [0.9, 2.3], APONTA = [1.45, 0.05], NUCA = [2.3, -1.3], ABRACO = [1.55, 1.45];
const acenar = (t) => [2.0, -1.0 + Math.sin(t * 14) * 0.35];
const pulso = (t, t0, dur, amp) => (t >= t0 && t <= t0 + dur ? Math.sin(((t - t0) / dur) * Math.PI) * amp : 0);
const trabalhar = (t) => [1.0 + Math.sin(t * 9) * 0.22, 1.1];

export function montar({ W, H, vol }) {
  const cen = criarCenarios(W);
  const F = (t, faixas) => falar(vol, t, faixas);

  function ator(def, t, x) {
    const lucia = def === LUCIA;
    const seed = lucia ? 0 : 1;
    const a = { def, t, id: lucia ? 'L' : 'J', escala: 0.82, y: 735, expr: 'neutro', ordem: lucia ? 0 : 1, ...x };
    a.piscar = Math.max(piscar(t, seed), x.piscar || 0);
    a.estica = (x.estica || 0) + Math.sin(t * 2.1 + seed * 2) * 0.012;
    const idle = olharIdle(t, seed);
    const ol = x.olhar || [0, 0];
    a.olhar = [ol[0] + idle[0] * 0.3, ol[1] + idle[1] * 0.3];
    const sw = Math.sin(t * 1.4 + seed);
    a.bracoE = x.bracoE || [SOLTO[0] + sw * 0.03, SOLTO[1]];
    a.bracoD = x.bracoD || [SOLTO[0] - sw * 0.03, SOLTO[1]];
    if (a.andar) {
      const s = Math.sin(a.fase) * 0.34 * a.andar;
      if (!x.bracoE) a.bracoE = [a.bracoE[0] + s, a.bracoE[1] + 0.2];
      if (!x.bracoD) a.bracoD = [a.bracoD[0] - s, a.bracoD[1] + 0.2];
      if (x.giro === undefined && a.dir) a.giro = a.dir * 0.4 * a.andar;
    }
    a.inclina = (x.inclina || 0) + Math.sin(t * 0.9 + seed * 3) * 0.022 + Math.sin(t * 7.5) * 0.03 * (a.boca || 0);
    a.cabecaY = (x.cabecaY || 0) + Math.sin(t * 9) * 2 * (a.boca || 0);
    return a;
  }
  const L = (t, x = {}) => ator(LUCIA, t, x);
  const J = (t, x = {}) => ator(JASON, t, x);

  // ------------------------------------------------------------ planos
  const atoresAbraco = (t) => [
    L(t, {
      x: 592, y: 745, ordem: 2,
      giro: t < 59.7 ? 0.35 : -0.3,
      olhar: t < 59.7 ? [0.7, -0.1] : [-0.85, 0],
      expr: t < 59.7 ? 'triste' : t < 60.1 ? 'surpreso' : 'feliz',
      olhosFelizes: t > 61 && t < 64.2,
      lagrimas: t < 60.5 ? 0.45 : k(t, [[60.5, 0.45], [62, 0.2]]),
      rubor: t > 60.3 ? 0.4 : 0,
      bracoE: k(t, [[60.3, SOLTO], [60.7, ABRACO]]),
      inclina: k(t, [[60.3, 0], [60.8, -0.08]]),
    }),
    J(t, {
      ...andar(t, 58.4, 60.3, 100, 420, 50), y: 745,
      expr: t < 60.2 ? 'triste' : 'feliz',
      olhar: [0.85, 0], palpebra: 0.2,
      olhosFelizes: t > 61.2 && t < 64.2,
      bracoD: t < 60.25 ? undefined : k(t, [[60.25, SOLTO], [60.65, ABRACO]]),
      inclina: k(t, [[60.3, 0], [60.8, 0.08]]),
    }),
  ];

  const luciaChaves = (t) => L(t, {
    ...andar(t, 43.35, 45.0, -70, 300), y: 740,
    segura: t < 45.45 ? 'chaves' : undefined,
    bracoD: t < 45.0 ? undefined : k(t, [[45.0, SOLTO], [45.3, [2.7, 0.4]], [45.5, [1.3, -0.1]], [46.1, [0.25, 0.2]]]),
    expr: 'bravo', olhar: [0.9, 0.1], giro: t > 45 ? 0.3 : undefined,
  });
  let maoChaves = null;

  const CENAS = [
    { // 1 — "A Lucia olhou pro Jason e disse eu te amo."
      de: 0, ate: 3.4, lugar: 'rua', entra: { dur: 0.4 },
      cam: [[0, 490, 455, 1.05], [2.2, 475, 465, 1.2], [2.75, 405, 515, 1.8], [3.4, 405, 515, 1.9]],
      pilula: ['LEONIDA • AQUELA NOITE', 0.15, 2.3],
      atores: (t) => [
        L(t, {
          x: 400, expr: t < 0.4 ? 'neutro' : 'feliz',
          olhar: k(t, [[0.3, [0, 0]], [0.6, [0.9, -0.1]]]), giro: k(t, [[0.3, 0], [0.7, 0.35]]),
          bracoE: k(t, [[1.5, SOLTO], [2.0, PEITO]]), bracoD: k(t, [[1.5, SOLTO], [2.0, PEITO]]),
          rubor: k(t, [[2.3, 0], [3.0, 0.45]]), boca: F(t, [[2.45, 3.45]]), inclina: k(t, [[0.5, 0], [1.2, 0.06]]),
        }),
        J(t, {
          x: 580, olhar: k(t, [[0, [0.2, 0]], [1.0, [-0.8, 0]]]), giro: k(t, [[0.8, 0], [1.2, -0.3]]),
          palpebra: k(t, [[2.6, 0.36], [2.9, 0.05]]),
        }),
      ],
      baloes: [{ quem: 'L', de: 2.45, ate: 3.4, fimDigita: 3.3, texto: 'Eu te amo.' }],
    },
    { // 2 — "Ele ficou quieto."
      de: 3.4, ate: 4.85, lugar: 'rua',
      cam: [[3.4, 580, 515, 1.95], [4.85, 585, 510, 2.1]],
      atores: (t) => [
        L(t, { x: 400, expr: 'feliz', bracoE: PEITO, bracoD: PEITO, rubor: 0.45, olhar: [0.9, -0.1], giro: 0.35 }),
        J(t, {
          x: 580, expr: t < 3.9 ? 'surpreso' : 'serio',
          palpebra: k(t, [[3.4, 0], [3.9, 0.05], [4.3, 0.5]]),
          olhar: k(t, [[3.4, [-0.8, 0]], [4.0, [-0.8, 0]], [4.4, [0.7, 0.6]]]),
          giro: k(t, [[3.9, -0.3], [4.4, 0.3]]), inclina: k(t, [[3.9, 0], [4.4, 0.07]]),
          estica: pulso(t, 3.4, 0.3, 0.05),
        }),
      ],
      baloes: [{ quem: 'J', de: 3.95, ate: 4.85, fimDigita: 4.4, texto: '...' }],
    },
    { // 3 — "Não porque não sentia, mas porque sabia que tudo que ele tocava acabava dando errado."
      de: 4.85, ate: 10.2, lugar: 'rua', chuva: (t) => k(t, [[4.85, 0], [6.0, 1]]), vinheta: 0.55,
      cam: [[4.85, 545, 480, 1.35], [10.2, 570, 505, 1.6]],
      atores: (t) => [
        L(t, {
          x: 400, olhar: [0.9, 0], giro: 0.3, expr: t < 8 ? 'neutro' : 'triste',
          bracoE: k(t, [[4.85, PEITO], [5.4, [0.2, 0.9]]]), bracoD: k(t, [[4.85, PEITO], [5.4, [0.2, 0.9]]]),
        }),
        J(t, {
          x: 580, expr: t < 8.9 ? 'serio' : 'triste', giro: 0.2,
          olhar: k(t, [[4.85, [0.7, 0.6]], [6.6, [0.4, 0.9]], [9.0, [0.1, 0.9]]]),
          bracoD: k(t, [[6.5, SOLTO], [7.2, [0.3, 2.05]], [8.9, [0.3, 2.05]], [9.5, SOLTO]]),
          cabecaY: k(t, [[6.6, 0], [7.2, 8]]), inclina: k(t, [[6.6, 0], [7.2, 0.1], [9.2, 0.1], [9.7, 0]]),
          palpebra: k(t, [[4.85, 0.5], [9.0, 0.45], [9.6, 0.6]]), estica: k(t, [[9.2, 0], [9.6, -0.03]]),
        }),
      ],
    },
    { // 4 — flashback: "Desde o primeiro dia juntos, ela foi a única pessoa..."
      de: 10.2, ate: 16.15, lugar: 'praia', entra: { dur: 0.45, cor: '#ffffff' }, tint: ['#ffb070', 0.14], vinheta: 0.5,
      cam: [[10.2, 250, 470, 1.15], [12.3, 470, 470, 1.15], [16.15, 490, 505, 1.35]],
      pilula: ['O PRIMEIRO DIA', 10.35, 12.8],
      atores: (t) => [
        L(t, {
          ...andar(t, 10.3, 12.2, 140, 395), y: 745, expr: 'feliz',
          bracoE: t > 11.2 && t < 12.5 ? acenar(t) : undefined,
          olhar: t > 15.2 ? [0, -0.1] : [0.8, 0], giro: t > 15.2 ? 0 : t > 12.2 ? 0.3 : undefined,
          boca: t > 13 && t < 13.9 ? 0.45 + 0.35 * Math.abs(Math.sin(t * 16)) : 0,
          olhosFelizes: t > 13 && t < 13.9, inclina: t > 13 && t < 13.9 ? 0.08 : 0,
        }),
        J(t, {
          x: 560, y: 745,
          giro: t > 15.2 ? 0 : k(t, [[11.7, 0.35], [12.0, -0.35]]),
          olhar: t > 15.2 ? [0, -0.1] : k(t, [[11.7, [0.6, -0.1]], [12.0, [-0.9, 0]]]),
          expr: t < 12.4 ? 'neutro' : 'feliz', palpebra: t < 12.4 ? 0.36 : 0.2,
          rubor: k(t, [[13, 0], [14, 0.35]]),
          bracoD: t < 15.0 ? undefined : k(t, [[15.0, SOLTO], [15.5, NUCA]]),
          estica: pulso(t, 11.75, 0.3, 0.04),
        }),
      ],
      frente: (ctx, t) => coracoes(ctx, t, 14.3, 495, 380, 5),
    },
    { // 5 — "Mas o Jason carregava um peso que a Lucia nunca viu."
      de: 16.15, ate: 19.7, lugar: 'rua', chuva: 1, vinheta: 0.5,
      cam: [[16.15, 480, 440, 1.0], [19.7, 470, 430, 1.07]],
      atores: (t) => [
        L(t, { x: 610, escala: 0.8, expr: 'feliz', olhar: [-0.6, 0.1], giro: -0.25, bracoE: PEITO, bracoD: PEITO, rubor: 0.35 }),
        J(t, {
          x: 330, y: 990, escala: 1.35, costas: true,
          cabecaY: k(t, [[17.5, 0], [18.2, 14]]), inclina: k(t, [[17.5, 0], [18.2, -0.06]]), estica: k(t, [[17.5, 0], [18.3, -0.025]]),
        }),
      ],
    },
    { // 6 — "Ele sabia que se ficasse, ia arrastar ela pro fundo junto."
      de: 19.7, ate: 23.4, lugar: 'rua', chuva: 1, vinheta: (t) => k(t, [[19.7, 0.5], [23.4, 0.8]]),
      cam: [[19.7, 580, 515, 1.8], [23.4, 580, 520, 2.15]],
      atores: (t) => {
        const sacode = t > 21.4 && t < 22.6 ? Math.sin((t - 21.4) * 10) * 0.35 * Math.sin(((t - 21.4) / 1.2) * Math.PI) : 0;
        return [
          L(t, { x: 400, expr: 'feliz' }),
          J(t, {
            x: 580, expr: 'triste', palpebra: 0.45,
            olhar: k(t, [[19.7, [-0.5, 0.4]], [21.0, [-0.8, 0.1]]]), giro: -0.1 + sacode,
            lagrimas: k(t, [[21.8, 0], [22.8, 0.8]]), treme: t > 22.4 ? 0.6 : 0,
          }),
        ];
      },
    },
    { // 7 — "Então ele fez a coisa mais difícil da vida dele: fingiu que não ouviu."
      de: 23.4, ate: 28.7, lugar: 'rua', chuva: 1, vinheta: 0.55, sai: { dur: 0.35 },
      cam: [[23.4, 490, 460, 1.1], [26.5, 475, 470, 1.2], [28.7, 420, 505, 1.55]],
      atores: (t) => [
        L(t, {
          x: 400, expr: t < 27.0 ? 'neutro' : t < 27.6 ? 'surpreso' : 'triste',
          olhar: [0.9, 0], giro: 0.3, lagrimas: k(t, [[27.6, 0], [28.4, 0.9]]),
          bracoD: k(t, [[27.2, SOLTO], [27.7, [1.25, 0.15]], [28.5, [1.1, 0.3]]]), inclina: 0.05,
        }),
        J(t, {
          ...andar(t, 27.05, 28.7, 580, 900), costas: t > 26.95,
          expr: 'triste', olhar: [-0.8, 0.3], giro: -0.3, palpebra: 0.45,
          estica: pulso(t, 26.85, 0.2, -0.04),
        }),
      ],
    },
    { // 8 — "No dia seguinte ela apareceu na oficina, olhou nos olhos dele e perguntou..."
      de: 28.7, ate: 34.5, lugar: 'oficina', entra: { dur: 0.4 },
      cam: [[28.7, 480, 450, 1.0], [30.9, 440, 470, 1.12], [31.5, 300, 520, 1.85], [34.5, 305, 520, 1.95]],
      pilula: ['NO DIA SEGUINTE', 28.85, 31.0],
      atores: (t) => [
        L(t, {
          ...andar(t, 28.85, 30.85, -70, 300), y: 740,
          expr: t < 30.9 ? 'neutro' : 'triste', olhar: [0.9, -0.05], giro: t > 30.85 ? 0.3 : undefined,
          bracoE: t < 31.3 ? undefined : k(t, [[31.3, SOLTO], [31.7, PEITO]]),
          bracoD: t < 31.3 ? undefined : k(t, [[31.3, SOLTO], [31.7, PEITO]]),
          boca: F(t, [[32.05, 34.45]]), lagrimas: k(t, [[33, 0], [34.4, 0.4]]),
        }),
        J(t, {
          x: 640, y: 740, palpebra: 0.4,
          bracoD: t < 30.7 ? trabalhar(t) : k(t, [[30.7, trabalhar(30.7)], [31.1, SOLTO]]),
          giro: t < 30.7 ? 0.45 : k(t, [[30.7, 0.45], [31.0, -0.3]]),
          olhar: t < 30.7 ? [0.8, 0.5] : [-0.9, 0],
          expr: t < 30.7 ? 'serio' : t < 31.3 ? 'surpreso' : 'serio',
        }),
      ],
      baloes: [{ quem: 'L', de: 32.05, ate: 34.5, fimDigita: 34.3, texto: 'É isso mesmo que você quer?' }],
    },
    { // 9 — "Ele disse que sim. Mentiu."
      de: 34.5, ate: 36.85, lugar: 'oficina',
      cam: [[34.5, 640, 520, 1.9], [35.95, 640, 520, 1.95], [36.15, 640, 505, 2.5], [36.85, 640, 505, 2.6]],
      atores: (t) => [
        L(t, { x: 300, y: 740, expr: 'triste' }),
        J(t, {
          x: 640 + (t > 36 && t < 36.3 ? Math.sin(t * 90) * 3 : 0), y: 740, expr: 'serio', palpebra: 0.4, giro: 0.15,
          olhar: t < 36.0 ? [0.75, 0.25] : [Math.sin(t * 22) * 0.8, 0.1],
          boca: F(t, [[35.25, 35.8]]), suor: t > 36.0 ? clamp((t - 36) / 0.3) : 0,
        }),
      ],
      baloes: [{ quem: 'J', de: 35.25, ate: 36.0, fimDigita: 35.6, texto: 'Sim.' }],
    },
    { // 10 — "Porque achava que se ela fosse embora, pelo menos ia ficar segura."
      de: 36.85, ate: 40.5, lugar: 'oficina',
      cam: [[36.85, 470, 455, 1.0], [40.5, 500, 470, 1.12]],
      atores: (t) => [
        L(t, {
          ...andar(t, 37.4, 39.9, 300, -60), y: 740, costas: t > 37.35,
          expr: 'triste', lagrimas: 0.6, olhar: [0.3, 0.7],
        }),
        J(t, {
          x: 640, y: 740, expr: t < 37.5 ? 'serio' : 'triste', palpebra: 0.45,
          olhar: [-0.9, 0.1], giro: -0.35,
          bracoE: k(t, [[38.6, SOLTO], [39.1, [0.9, 0.1]], [39.9, SOLTO]]),
          inclina: k(t, [[38.7, 0], [39.2, -0.06]]),
        }),
      ],
    },
    { // 11 — "Só que a Lucia não é de desistir fácil."
      de: 40.5, ate: 43.24, lugar: 'oficina',
      cam: [[40.5, 200, 505, 1.45], [43.24, 170, 520, 1.75]],
      atores: (t) => [
        L(t, {
          ...andar(t, 40.5, 41.1, 150, 110), y: 740, costas: t < 41.3,
          expr: t < 41.3 ? 'triste' : 'bravo', olhar: [0.9, 0], giro: t > 41.3 ? 0.25 : undefined,
          bracoE: t < 41.5 ? undefined : k(t, [[41.5, SOLTO], [41.9, PUNHO]]),
          bracoD: t < 41.5 ? undefined : k(t, [[41.5, SOLTO], [41.9, PUNHO]]),
          pulo: k(t, [[42.2, 0], [42.38, -28], [42.56, 0]]),
          estica: pulso(t, 41.3, 0.2, -0.05) + pulso(t, 42.15, 0.12, -0.05) + pulso(t, 42.25, 0.2, 0.05),
          cabecaY: k(t, [[42.7, 0], [42.85, 7], [43.0, 0]]), lagrimas: 0.25,
        }),
        J(t, { x: 640, y: 740, expr: 'triste' }),
      ],
    },
    { // 12 — "Ela voltou no fim do dia, jogou as chaves na mesa e disse:"
      de: 43.24, ate: 46.75, lugar: 'oficinaFim', entra: { dur: 0.35 }, tint: ['#ff9a4a', 0.1],
      cam: [[43.24, 440, 455, 1.0], [46.75, 450, 465, 1.08]],
      pilula: ['NO FIM DO DIA', 43.4, 45.4],
      atores: (t) => [
        luciaChaves(t),
        J(t, {
          x: 640, y: 740,
          bracoD: t < 45.85 ? trabalhar(t) : SOLTO,
          pulo: k(t, [[45.85, 0], [46.0, -38], [46.2, 0]]),
          expr: t < 45.85 ? 'serio' : 'surpreso', palpebra: t < 45.85 ? 0.4 : 0,
          olhar: t < 45.85 ? [0.8, 0.5] : [-0.8, 0], giro: t < 45.85 ? 0.45 : -0.3,
        }),
      ],
      frente: (ctx, t) => {
        if (!maoChaves) maoChaves = posMao(luciaChaves(45.45), 1);
        if (t >= 45.45 && t < 45.85) {
          const u = (t - 45.45) / 0.4;
          desenharChaves(ctx, lerp(maoChaves[0], 430, u), lerp(maoChaves[1], 582, u) - Math.sin(u * Math.PI) * 110, u * 9, 0.82);
        } else if (t >= 45.85) {
          const d = t - 45.85;
          desenharChaves(ctx, 430, 582 - Math.abs(Math.sin(d * 18)) * 14 * Math.exp(-d * 7), 0.3, 0.82);
          if (d < 0.3) {
            ctx.save(); ctx.strokeStyle = '#1d1815'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - d / 0.3;
            for (const ang of [-2.4, -1.9, -1.2, -0.7]) {
              const r0 = 22 + d * 60, r1 = r0 + 14;
              ctx.beginPath(); ctx.moveTo(430 + Math.cos(ang) * r0, 582 + Math.sin(ang) * r0);
              ctx.lineTo(430 + Math.cos(ang) * r1, 582 + Math.sin(ang) * r1); ctx.stroke();
            }
            ctx.restore();
          }
        }
      },
    },
    { // 13 — "eu não vou embora. Você vai ter que me mandar embora olhando na minha cara."
      de: 46.75, ate: 51.0, lugar: 'oficinaFim', tint: ['#ff9a4a', 0.1],
      cam: [[46.75, 300, 520, 1.85], [48.2, 305, 520, 1.95], [49.5, 380, 490, 1.4], [51.0, 390, 488, 1.45]],
      atores: (t) => [
        L(t, {
          x: 300, y: 740, expr: t < 49.6 ? 'bravo' : 'triste', olhar: [0.9, -0.05], giro: 0.35,
          boca: F(t, [[46.8, 48.2], [48.28, 50.75]]), lagrimas: k(t, [[48.6, 0], [49.6, 0.75]]),
          bracoD: k(t, [[48.3, SOLTO], [48.6, APONTA], [49.6, APONTA], [49.9, PEITO]]),
          estica: pulso(t, 46.8, 0.25, 0.03), inclina: k(t, [[46.8, 0], [47.2, 0.06]]),
        }),
        J(t, { x: 560, y: 740, expr: 'triste', palpebra: 0.3, olhar: [-0.9, 0], giro: -0.3 }),
      ],
      baloes: [
        { quem: 'L', de: 46.8, ate: 48.25, fimDigita: 48.1, texto: 'Eu não vou embora.' },
        { quem: 'L', de: 48.28, ate: 51.0, fimDigita: 50.6, texto: 'Você vai ter que me mandar embora olhando na minha cara.' },
      ],
    },
    { // 14 — "E o Jason não conseguiu."
      de: 51.0, ate: 53.0, lugar: 'oficinaFim', tint: ['#ff9a4a', 0.1],
      cam: [[51.0, 560, 520, 1.9], [53.0, 560, 520, 2.15]],
      atores: (t) => [
        L(t, { x: 300, y: 740, expr: 'triste' }),
        J(t, {
          x: 560, y: 740, expr: 'triste', treme: 0.7, giro: -0.25,
          lagrimas: k(t, [[51.0, 0.2], [52.0, 0.9]]),
          olhar: k(t, [[51.0, [-0.6, 0.6]], [51.9, [-0.6, 0.6]], [52.3, [-0.85, -0.1]]]),
          palpebra: k(t, [[51, 0.45], [52.3, 0.15]]),
        }),
      ],
    },
    { // 15 — "Porque no fundo ele sabia que sem ela, Leonida era só concreto e solidão."
      de: 53.0, ate: 58.3, lugar: 'ruaCinza', chuva: 1.3, vinheta: 0.7, tint: ['#1a2440', 0.18],
      cam: [[53.0, 470, 520, 1.6], [58.3, 500, 427, 1.0]],
      atores: (t) => [
        J(t, {
          ...andar(t, 53.0, 56.5, 380, 500, 40), expr: 'triste', palpebra: 0.55, cabecaY: 8, lagrimas: 0.5,
          olhar: k(t, [[56.6, [0, 0.7]], [57.0, [-0.7, -0.3]], [57.6, [0.7, -0.3]], [58.2, [0, 0.6]]]),
        }),
      ],
      pilula: ['LEONIDA', 55.4, 58.1],
    },
    { // 16 — "Às vezes a pessoa que mais te ama é justamente a que você mais tenta afastar. Salva esse vídeo..."
      de: 58.3, ate: 66.45, lugar: 'praia', entra: { dur: 0.45 }, vinheta: 0.4,
      cam: [[58.3, 400, 470, 1.05], [60.4, 505, 480, 1.2], [66.45, 505, 520, 1.5]],
      atores: atoresAbraco,
      frente: (ctx, t) => coracoes(ctx, t, 60.7, 510, 330, 7),
      pilula: ['SALVA SE VOCÊ JÁ SENTIU ISSO', 63.9, 66.3],
    },
    { // 17 — "Será que o Jason fez a escolha certa?"
      de: 66.45, ate: 999, lugar: 'praia', vinheta: 0.4,
      cam: [[66.45, 505, 520, 1.5], [70, 505, 525, 1.6]],
      atores: atoresAbraco,
      frente: (ctx, t) => coracoes(ctx, t, 60.7, 510, 330, 7),
      tela: (ctx, t) => cartelaFinal(ctx, W, H, t, 66.5, 'O JASON FEZ A', 'ESCOLHA CERTA?'),
    },
  ];

  const val = (v, t, padrao) => (v === undefined ? padrao : typeof v === 'function' ? v(t) : v);

  function desenhar(ctx, t) {
    const sh = CENAS.find((s) => t >= s.de && t < s.ate) || CENAS[CENAS.length - 1];
    const l = cen.lugar(sh.lugar);
    const c = limitar(camera(t, sh.cam), l.L, l.A);
    const atores = sh.atores(t).sort((a, b) => a.escala - b.escala || a.ordem - b.ordem);

    ctx.save();
    aplicarCamera(ctx, c, W, H);
    cen.desenhar(ctx, sh.lugar, t);
    for (const a of atores) desenharPersonagem(ctx, a);
    sh.frente?.(ctx, t);
    ctx.restore();

    if (sh.tint) tingir(ctx, W, H, sh.tint[0], sh.tint[1]);
    chuva(ctx, W, H, t, val(sh.chuva, t, 0));
    vinheta(ctx, W, H, val(sh.vinheta, t, 0.4));

    for (const b of sh.baloes || []) {
      const a = atores.find((x) => x.id === b.quem);
      const [wx, wy] = topoCabeca(a);
      const [sx, sy] = projetar(c, W, H, wx, wy);
      balao(ctx, W, H, sx, Math.max(sy, H * 0.17), b, t);
    }
    if (sh.pilula) pilula(ctx, W, H, sh.pilula[0], t, sh.pilula[1], sh.pilula[2]);
    sh.tela?.(ctx, t);

    let escuro = 0, cor = '#000';
    if (sh.entra && t - sh.de < sh.entra.dur) { escuro = 1 - (t - sh.de) / sh.entra.dur; cor = sh.entra.cor || '#000'; }
    if (sh.sai && sh.ate - t < sh.sai.dur) escuro = Math.max(escuro, 1 - (sh.ate - t) / sh.sai.dur);
    if (escuro > 0) tingir(ctx, W, H, cor, escuro);
  }

  return { desenhar, semLegenda: (t) => t >= 66.45 };
}
