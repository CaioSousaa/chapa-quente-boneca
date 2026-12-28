// Boneco chibi articulado no estilo @ecoemcena. Origem nos pés; unidade local = raio da cabeça (100).
// desenharPersonagem(ctx, ator) — ator: { def, x, y, escala, t, ...pose }
// pose: andar(0..1) fase | pulo estica | bracoE/bracoD [ombro, cotovelo] | inclina cabecaY giro |
//       olhar [x,y] palpebra piscar | expr boca olhosFelizes treme | lagrimas suor rubor | costas | segura

const CONT = '#1d1815';
const R = 100;
const TAU = Math.PI * 2;

export const LUCIA = {
  nome: 'lucia', saia: true, penteado: 'chanel', sardas: true, ruborBase: 0.22, palpebra: 0.02,
  pele: '#f7dcc5', peleSombra: '#e8bfa2',
  cabelo: '#a9472a', cabeloEsc: '#7a2f19', cabeloClaro: '#c9643c', sobrancelha: '#6b2c1a',
  casaco: '#e88aa8', casacoEsc: '#c2668a', camisa: '#fbf7f2', calca: '#2a2c46', saiaCor: '#262a45', sapato: '#3b2a26',
  olho: { rx: 0.2, ry: 0.245, iris: '#24407a', irisClaro: '#6f9be0', cilios: true },
};
export const JASON = {
  nome: 'jason', saia: false, penteado: 'espetado', sardas: false, ruborBase: 0, palpebra: 0.36,
  pele: '#f0d0b2', peleSombra: '#dcae8c',
  cabelo: '#1f1b1b', cabeloEsc: '#0c0a0a', cabeloClaro: '#4a4242', sobrancelha: '#1a1515',
  casaco: '#3f8d59', casacoEsc: '#2a6a40', camisa: '#f3f1ea', calca: '#272832', sapato: '#1d1a1a',
  olho: { rx: 0.17, ry: 0.205, iris: '#2b1f19', irisClaro: '#6b5244', cilios: false },
};

function membro(ctx, pts, larg, cor) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = CONT; ctx.lineWidth = larg + 12; ctx.stroke();
  ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke();
}

function circulo(ctx, x, y, r, cor, lw = 6) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = cor; ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = lw; ctx.stroke();
}

function trapezio(ctx, topo, base, lt, lb, r) {
  ctx.beginPath();
  ctx.moveTo(-lt + r, topo);
  ctx.lineTo(lt - r, topo);
  ctx.quadraticCurveTo(lt, topo, lt + 2, topo + r);
  ctx.lineTo(lb, base - r * 0.6);
  ctx.quadraticCurveTo(lb, base, lb - r * 0.6, base);
  ctx.lineTo(-lb + r * 0.6, base);
  ctx.quadraticCurveTo(-lb, base, -lb, base - r * 0.6);
  ctx.lineTo(-lt - 2, topo + r);
  ctx.quadraticCurveTo(-lt, topo, -lt + r, topo);
  ctx.closePath();
}

function gota(ctx, x, y, s, cor) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.7);
  ctx.bezierCurveTo(x + s * 0.4, y - s * 0.9, x + s, y - s * 0.3, x + s, y + s * 0.2);
  ctx.arc(x, y + s * 0.2, s, 0, Math.PI);
  ctx.bezierCurveTo(x - s, y - s * 0.3, x - s * 0.4, y - s * 0.9, x, y - s * 1.7);
  ctx.fillStyle = cor; ctx.fill();
  ctx.strokeStyle = '#2f6fa8'; ctx.lineWidth = 2.5; ctx.stroke();
}

// ---------------------------------------------------------------- olhos
function olho(ctx, d, cx, cy, rx, ry, lidI, lidO, a, s) {
  const o = d.olho;
  const fechado = (a.piscar || 0) > 0.75;
  ctx.lineCap = 'round';
  if (a.olhosFelizes) {
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy + ry * 0.25);
    ctx.quadraticCurveTo(cx, cy - ry * 0.8, cx + rx, cy + ry * 0.25);
    ctx.strokeStyle = CONT; ctx.lineWidth = 6.5; ctx.stroke();
    return;
  }
  if (fechado) {
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy + 2);
    ctx.quadraticCurveTo(cx, cy + ry * 0.5, cx + rx, cy + 2);
    ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
    if (o.cilios) {
      ctx.beginPath(); ctx.moveTo(cx + s * rx * 0.9, cy + 4); ctx.lineTo(cx + s * rx * 1.25, cy - 2); ctx.stroke();
    }
    return;
  }
  const pisc = a.piscar || 0;
  lidI = Math.max(lidI, pisc); lidO = Math.max(lidO, pisc);

  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); ctx.clip();
  const look = a.olhar || [0, 0];
  const ir = rx * (o.cilios ? 0.8 : 0.72);
  const ix = cx + look[0] * rx * 0.42, iy = cy + look[1] * ry * 0.36 + ry * 0.1;
  const gr = ctx.createRadialGradient(ix, iy + ir * 0.4, ir * 0.1, ix, iy, ir * 1.15);
  gr.addColorStop(0, o.irisClaro); gr.addColorStop(1, o.iris);
  ctx.beginPath(); ctx.ellipse(ix, iy, ir, ir * 1.08, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
  ctx.beginPath(); ctx.ellipse(ix, iy + ir * 0.08, ir * 0.52, ir * 0.58, 0, 0, TAU); ctx.fillStyle = '#0d0a09'; ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ix + ir * 0.36, iy - ir * 0.4, ir * 0.33, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(ix - ir * 0.38, iy + ir * 0.42, ir * 0.15, 0, TAU); ctx.fill();
  if ((a.lagrimas || 0) > 0.05) {
    ctx.globalAlpha = Math.min(0.55, a.lagrimas);
    ctx.fillStyle = '#9fd6ff';
    ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.85, rx * 1.1, ry * 0.4, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (lidI > 0.01 || lidO > 0.01) {
    const yTop = cy - ry - 3;
    const yI = cy - ry + 2 * ry * lidI, yO = cy - ry + 2 * ry * lidO;
    const xI = cx - s * rx * 1.15, xO = cx + s * rx * 1.15;
    ctx.beginPath();
    ctx.moveTo(xI, yTop); ctx.lineTo(xO, yTop); ctx.lineTo(xO, yO); ctx.lineTo(xI, yI); ctx.closePath();
    ctx.fillStyle = d.pele; ctx.fill();
    ctx.beginPath(); ctx.moveTo(xI, yI); ctx.lineTo(xO, yO);
    ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = CONT; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
  if (o.cilios) {
    const ly = cy - ry + 2 * ry * lidO;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx + s * rx * 0.72, Math.max(ly, cy - ry * 0.7)); ctx.lineTo(cx + s * rx * 1.18, Math.max(ly, cy - ry * 0.7) - ry * 0.28);
    ctx.moveTo(cx + s * rx * 0.95, Math.max(ly + ry * 0.3, cy - ry * 0.3)); ctx.lineTo(cx + s * rx * 1.36, Math.max(ly + ry * 0.3, cy - ry * 0.3) - ry * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

const SOBR = {
  neutro: [0, 0], feliz: [-5, -3], triste: [-13, 6], bravo: [11, -9], surpreso: [-16, -13], serio: [5, 1],
};
const LIDS = {
  neutro: [0, 0], feliz: [0, 0], triste: [0, 0.16], bravo: [0.26, 0.05], surpreso: [-1, -1], serio: [0.08, 0.08],
};

function rosto(ctx, d, a, g) {
  const expr = a.expr || 'neutro';
  const ex = 36, ey = 8;
  const o = d.olho;
  const rx = o.rx * R * (expr === 'surpreso' ? 1.1 : 1), ry = o.ry * R * (expr === 'surpreso' ? 1.12 : 1);

  const rub = (d.ruborBase || 0) + (a.rubor || 0);
  if (rub > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(0.65, rub);
    ctx.fillStyle = '#ff8c8c';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(g + s * 54, 36, 17, 9, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (d.sardas) {
    ctx.fillStyle = '#c4876a';
    for (const s of [-1, 1]) for (const [dx, dy] of [[40, 30], [50, 36], [60, 30], [46, 41]]) {
      ctx.beginPath(); ctx.arc(g + s * dx, dy, 2.3, 0, TAU); ctx.fill();
    }
  }

  const base = a.palpebra ?? d.palpebra;
  const [li, lo] = LIDS[expr] || [0, 0];
  for (const s of [-1, 1]) {
    const lidI = li < 0 ? 0 : Math.max(0, base + li), lidO = lo < 0 ? 0 : Math.max(0, base + lo);
    olho(ctx, d, g + s * ex, ey, rx, ry, lidI, lidO, a, s);
  }

  const [bi, bo] = a.sobrancelha || SOBR[expr] || [0, 0];
  const by = ey - ry - 15;
  ctx.strokeStyle = d.sobrancelha; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(g + s * (ex - 14), by + bi);
    ctx.lineTo(g + s * (ex + 15), by + bo);
    ctx.stroke();
  }

  const mx = g * 1.05, my = 52;
  const ab = Math.max(a.boca || 0, expr === 'surpreso' ? 0.3 : 0);
  ctx.strokeStyle = CONT; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (ab > 0.06) {
    const w = 7 + 9 * ab, h = 4 + 18 * ab;
    ctx.beginPath();
    if (expr === 'feliz') {
      ctx.moveTo(mx - w * 1.5, my - 2);
      ctx.quadraticCurveTo(mx, my - 6, mx + w * 1.5, my - 2);
      ctx.quadraticCurveTo(mx + w * 1.2, my + h * 1.6, mx, my + h * 1.6);
      ctx.quadraticCurveTo(mx - w * 1.2, my + h * 1.6, mx - w * 1.5, my - 2);
    } else {
      ctx.ellipse(mx, my + h * 0.3, w, h, 0, 0, TAU);
    }
    ctx.fillStyle = '#5b1f22'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(mx, my + h * 1.25, w * 0.9, h * 0.6, 0, 0, TAU);
    ctx.fillStyle = '#e0727a'; ctx.fill();
    ctx.restore();
    ctx.lineWidth = 4.5; ctx.stroke();
  } else {
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (a.treme) {
      ctx.moveTo(mx - 12, my + 4);
      for (let i = 1; i <= 6; i++) ctx.lineTo(mx - 12 + i * 4, my + 4 + (i % 2 ? -3 : 3) * a.treme * Math.sin((a.t || 0) * 40 + i));
    } else if (expr === 'feliz') {
      ctx.moveTo(mx - 15, my - 2); ctx.quadraticCurveTo(mx, my + 13, mx + 15, my - 2);
    } else if (expr === 'triste') {
      ctx.moveTo(mx - 12, my + 7); ctx.quadraticCurveTo(mx, my - 4, mx + 12, my + 7);
    } else if (expr === 'bravo') {
      ctx.moveTo(mx - 11, my + 5); ctx.quadraticCurveTo(mx, my - 2, mx + 11, my + 5);
    } else if (expr === 'serio') {
      ctx.moveTo(mx - 8, my + 2); ctx.quadraticCurveTo(mx, my, mx + 8, my + 2);
    } else {
      ctx.moveTo(mx - 9, my + 1); ctx.lineTo(mx + 9, my + 1);
    }
    ctx.stroke();
  }

  const lag = a.lagrimas || 0;
  if (lag > 0.15) {
    for (const s of [-1, 1]) {
      const x = g + s * ex + s * rx * 0.35, y0 = ey + ry * 0.9;
      ctx.save(); ctx.globalAlpha = Math.min(1, lag);
      ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + s * 2, y0 + 26 * lag); ctx.stroke();
      for (let i = 0; i < 2; i++) {
        const f = (((a.t || 0) * 0.85 + i * 0.5 + (s > 0 ? 0.27 : 0)) % 1);
        ctx.globalAlpha = Math.min(1, lag) * (1 - f);
        gota(ctx, x + s * 3, y0 + 12 + f * 70, 5, '#a6dcff');
      }
      ctx.restore();
    }
  }
  if (a.suor) {
    ctx.save(); ctx.globalAlpha = a.suor;
    gota(ctx, g + 82, -34 + ((a.t || 0) * 30 % 25), 7, '#c4e8ff');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- cabelo
function chanel(ctx, d, g, costas) {
  const topo = -0.15 * R, rr = 1.12 * R, bot = 0.42 * R, gx = g * 0.4;
  ctx.beginPath();
  ctx.moveTo(-rr, bot - 10);
  ctx.lineTo(-rr, topo);
  ctx.arc(0, topo, rr, Math.PI, 0);
  ctx.lineTo(rr, bot - 10);
  ctx.quadraticCurveTo(rr, bot, rr - 10, bot);
  if (costas) {
    ctx.lineTo(-rr + 10, bot);
  } else {
    ctx.lineTo(0.76 * R + gx, bot);
    ctx.lineTo(0.76 * R + gx, -0.1 * R);
    ctx.quadraticCurveTo(0.74 * R + gx, -0.3 * R, 0.58 * R + gx, -0.34 * R);
    ctx.lineTo(-0.58 * R + gx, -0.34 * R);
    ctx.quadraticCurveTo(-0.74 * R + gx, -0.3 * R, -0.76 * R + gx, -0.1 * R);
    ctx.lineTo(-0.76 * R + gx, bot);
    ctx.lineTo(-rr + 10, bot);
  }
  ctx.quadraticCurveTo(-rr, bot, -rr, bot - 10);
  ctx.closePath();
  const gr = ctx.createLinearGradient(0, -1.3 * R, 0, bot);
  gr.addColorStop(0, d.cabeloClaro); gr.addColorStop(0.45, d.cabelo); gr.addColorStop(1, d.cabeloEsc);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.25; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(gx * 0.5, topo, rr * 0.8, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ctx.restore();
  if (!costas) {
    ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = CONT; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx - 0.18 * R, -0.36 * R); ctx.quadraticCurveTo(gx - 0.22 * R, -0.6 * R, gx - 0.12 * R, -0.85 * R);
    ctx.moveTo(gx + 0.3 * R, -0.36 * R); ctx.quadraticCurveTo(gx + 0.33 * R, -0.58 * R, gx + 0.26 * R, -0.8 * R);
    ctx.stroke(); ctx.restore();
  }
}

const SPK = [0.12, 0.8, 0.35, 0.95, 0.2, 0.7, 0.5, 0.9, 0.3, 0.85, 0.15, 0.6, 0.4, 0.75, 0.25, 0.65];
function espinhos(ctx, d) {
  const N = 15;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const ang = Math.PI * (0.86 + 1.28 * (i / N));
    const ponta = i % 2 === 1;
    const r = ponta ? R * (1.3 + 0.16 * SPK[i]) : R * 0.98;
    const aa = ang + (ponta ? 0.06 * (SPK[(i + 5) % 16] - 0.5) : 0);
    const x = Math.cos(aa) * r, y = -0.08 * R + Math.sin(aa) * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.lineTo(0, 0.3 * R);
  ctx.closePath();
  ctx.fillStyle = d.cabelo; ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke();
}

function franja(ctx, d, g) {
  const gx = g * 0.45;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.97, 0, 0, TAU); ctx.clip();
  const zz = [[1.05, -0.02], [0.84, -0.36], [0.72, -0.17], [0.52, -0.44], [0.36, -0.22], [0.17, -0.47], [0.0, -0.27],
    [-0.19, -0.45], [-0.35, -0.2], [-0.54, -0.43], [-0.7, -0.15], [-0.86, -0.37], [-1.05, -0.02]];
  ctx.beginPath();
  ctx.moveTo(-1.2 * R, -1.2 * R); ctx.lineTo(1.2 * R, -1.2 * R);
  for (const [x, y] of zz) ctx.lineTo(x * R + gx * (1 - Math.abs(x) * 0.5), y * R);
  ctx.closePath();
  const gr = ctx.createLinearGradient(0, -R, 0, -0.2 * R);
  gr.addColorStop(0, d.cabeloClaro); gr.addColorStop(1, d.cabelo);
  ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.97, 0, 0, TAU);
  ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke();
}

function cabeca(ctx, d, a) {
  const costas = !!a.costas;
  const g = (a.giro || 0) * 24;
  if (d.penteado === 'espetado') espinhos(ctx, d);
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.97, 0, 0, TAU);
  if (costas) {
    ctx.fillStyle = d.cabelo;
  } else {
    const gr = ctx.createRadialGradient(-25 + g, -30, 10, 0, 0, R * 1.05);
    gr.addColorStop(0, d.pele); gr.addColorStop(0.8, d.pele); gr.addColorStop(1, d.peleSombra);
    ctx.fillStyle = gr;
  }
  ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke();
  if (!costas) rosto(ctx, d, a, g);
  if (d.penteado === 'chanel') chanel(ctx, d, g, costas);
  else if (!costas) franja(ctx, d, g);
}

// ---------------------------------------------------------------- props
function chaves(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#d9b23a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.stroke();
  ctx.strokeStyle = CONT; ctx.lineWidth = 3;
  for (const [ang, cor] of [[0.6, '#f2cf55'], [1.4, '#c9ced6']]) {
    ctx.save(); ctx.rotate(ang);
    ctx.beginPath(); ctx.roundRect(6, -5, 26, 10, 3); ctx.fillStyle = cor; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
export function desenharChaves(ctx, x, y, ang = 0, esc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(esc, esc); chaves(ctx, 0, 0); ctx.restore();
}

// ---------------------------------------------------------------- corpo inteiro
function geometriaBraco(a1, a2, s) {
  const sh = [s * 38, -224];
  const el = [sh[0] + s * Math.sin(a1) * 56, sh[1] + Math.cos(a1) * 56];
  const a3 = a1 - a2;
  const hd = [el[0] + s * Math.sin(a3) * 50, el[1] + Math.cos(a3) * 50];
  return [sh, el, hd];
}

export function desenharPersonagem(ctx, a) {
  const d = a.def;
  const e = a.escala ?? 1;
  const ap = a.andar || 0, fase = a.fase || 0;
  const costas = !!a.costas;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.scale(e, e);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  ctx.save();
  ctx.globalAlpha = 0.3 * (1 - Math.min(1, -(a.pulo || 0) / 120));
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(0, 2, 64, 12, 0, 0, TAU); ctx.fill();
  ctx.restore();

  ctx.translate(0, a.pulo || 0);
  const est = a.estica || 0;
  ctx.scale(1 - est * 0.6, 1 + est);

  const bob = -Math.abs(Math.sin(fase)) * 9 * ap;
  const quadril = d.saia ? -80 : -94;

  for (const s of [-1, 1]) {
    const lift = Math.max(0, Math.sin(fase) * s) * 20 * ap;
    const fx = s * 21, fy = -10 - lift;
    membro(ctx, [[s * 18, quadril + bob], [fx, fy]], 16, d.calca);
    ctx.beginPath(); ctx.ellipse(fx + s * 5, fy + 2, 19, 10, 0, 0, TAU);
    ctx.fillStyle = d.sapato; ctx.fill();
    ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
  }

  ctx.translate(0, bob);

  if (d.saia) {
    trapezio(ctx, -132, -70, 46, 62, 10);
    ctx.fillStyle = d.saiaCor; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let yy = -122, lin = 0; yy < -72; yy += 12, lin++) for (let xx = -60 + (lin % 2) * 6; xx < 62; xx += 13) {
      ctx.beginPath(); ctx.arc(xx, yy, 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = CONT; ctx.lineWidth = 6; ctx.stroke();
  }

  const topo = -240, base = d.saia ? -118 : -86;
  const lt = 46, lb = d.saia ? 52 : 56;
  trapezio(ctx, topo, base, lt, lb, 18);
  const gc = ctx.createLinearGradient(-lb, 0, lb, 0);
  gc.addColorStop(0, d.casacoEsc); gc.addColorStop(0.28, d.casaco); gc.addColorStop(0.72, d.casaco); gc.addColorStop(1, d.casacoEsc);
  ctx.fillStyle = gc; ctx.fill();
  ctx.save(); ctx.clip();
  const gz = (a.giro || 0) * 8;
  if (!costas) {
    ctx.fillStyle = d.camisa;
    ctx.fillRect(-13 + gz, topo, 26, base - topo);
    ctx.strokeStyle = CONT; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-13 + gz, topo); ctx.lineTo(-13 + gz, base);
    ctx.moveTo(13 + gz, topo); ctx.lineTo(13 + gz, base);
    ctx.moveTo(-13 + gz, topo + 2); ctx.lineTo(-27 + gz, topo + 44); ctx.lineTo(-13 + gz, topo + 70);
    ctx.moveTo(13 + gz, topo + 2); ctx.lineTo(27 + gz, topo + 44); ctx.lineTo(13 + gz, topo + 70);
    ctx.stroke();
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#000';
    ctx.fillRect(13 + gz, topo, 9, base - topo);
    ctx.globalAlpha = 1;
  } else {
    ctx.strokeStyle = CONT; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, base - 36); ctx.lineTo(0, base); ctx.stroke();
    ctx.fillStyle = d.casacoEsc; ctx.fillRect(-30, topo, 60, 14);
  }
  ctx.restore();
  ctx.strokeStyle = CONT; ctx.lineWidth = 7; ctx.stroke();

  const maos = {};
  for (const s of [-1, 1]) {
    const [a1, a2] = (s < 0 ? a.bracoE : a.bracoD) || [0.12, 0.15];
    const [sh, el, hd] = geometriaBraco(a1, a2, s);
    membro(ctx, [sh, el, hd], 25, d.casaco);
    circulo(ctx, hd[0], hd[1], 12.5, d.pele, 5.5);
    maos[s] = hd;
  }
  if (a.segura === 'chaves') chaves(ctx, maos[1][0] + 6, maos[1][1] + 8);

  ctx.save();
  ctx.translate(0, -228);
  ctx.rotate(a.inclina || 0);
  ctx.translate(0, -84 + (a.cabecaY || 0));
  cabeca(ctx, d, a);
  ctx.restore();

  ctx.restore();
}

/** Ponto acima da cabeça (mundo) para ancorar balões. */
export function topoCabeca(a) {
  const e = a.escala ?? 1;
  return [a.x + Math.sin(a.inclina || 0) * 300 * e, a.y + ((a.pulo || 0) - 445) * e];
}

/** Posição da mão (mundo) — s = -1 esquerda da tela, 1 direita. */
export function posMao(a, s) {
  const e = a.escala ?? 1;
  const [a1, a2] = (s < 0 ? a.bracoE : a.bracoD) || [0.12, 0.15];
  const hd = geometriaBraco(a1, a2, s)[2];
  return [a.x + hd[0] * e, a.y + ((a.pulo || 0) + hd[1]) * e];
}
