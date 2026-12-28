// Elementos de tela: pílula do topo, balão de fala digitando, cartela final.

import { clamp, volta } from './anim.js';

const CONT = '#1d1815';

/** Pílula escura com texto branco no topo (ex.: "NO DIA SEGUINTE"). */
export function pilula(ctx, W, H, texto, t, de, ate) {
  if (t < de || t > ate) return;
  const ent = clamp((t - de) / 0.3), sai = clamp((ate - t) / 0.3);
  const esc = 0.6 + 0.4 * volta(ent);
  const tam = Math.round(H * 0.027);
  ctx.save();
  ctx.globalAlpha = Math.min(ent * 1.5, sai);
  ctx.font = `900 ${tam}px Montserrat`;
  const larg = ctx.measureText(texto).width + tam * 1.6;
  ctx.translate(W / 2, H * 0.115);
  ctx.scale(esc, esc);
  ctx.fillStyle = 'rgba(18,16,22,0.85)';
  ctx.beginPath(); ctx.roundRect(-larg / 2, -tam * 0.95, larg, tam * 1.9, tam * 0.95); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, tam * 0.05);
  ctx.restore();
}

function quebrar(ctx, texto, max) {
  const linhas = [];
  let cur = '';
  for (const w of texto.split(' ')) {
    const tst = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(tst).width > max && cur) { linhas.push(cur); cur = w; } else cur = tst;
  }
  if (cur) linhas.push(cur);
  return linhas;
}

/** Balão branco com rabicho apontando para (sx, sy) em tela; o texto aparece letra a letra até fimDigita. */
export function balao(ctx, W, H, sx, sy, b, t) {
  if (t < b.de || t > b.ate) return;
  const ent = clamp((t - b.de) / 0.18), sai = clamp((b.ate - t) / 0.2);
  const rev = clamp((t - b.de) / Math.max(0.01, (b.fimDigita ?? b.de + 0.6) - b.de));
  const n = Math.max(1, Math.round(b.texto.length * rev));
  const vis = b.texto.slice(0, n);
  const tam = Math.round(H * 0.03);
  ctx.save();
  ctx.font = `800 ${tam}px Montserrat`;
  const linhas = quebrar(ctx, vis, W * 0.62);
  const lh = tam * 1.22;
  const larg = Math.max(tam * 2.4, ...linhas.map((l) => ctx.measureText(l).width)) + tam * 1.3;
  const alt = linhas.length * lh + tam * 0.8;
  let bx = sx - larg / 2;
  bx = clamp(bx, W * 0.04, W * 0.96 - larg);
  const by = Math.max(H * 0.03, sy - alt - tam * 0.9);
  const tx = clamp(sx, bx + tam, bx + larg - tam);
  ctx.globalAlpha = Math.min(ent, sai);
  const esc = 0.7 + 0.3 * volta(ent);
  ctx.translate(tx, by + alt); ctx.scale(esc, esc); ctx.translate(-tx, -(by + alt));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = CONT; ctx.lineWidth = tam * 0.14; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(bx, by, larg, alt, tam * 0.7);
  ctx.moveTo(tx - tam * 0.45, by + alt);
  ctx.lineTo(tx + tam * 0.15, by + alt + tam * 0.75);
  ctx.lineTo(tx + tam * 0.35, by + alt);
  ctx.fill(); ctx.stroke();
  ctx.fillRect(tx - tam * 0.4, by + alt - tam * 0.12, tam * 0.7, tam * 0.2);
  ctx.fillStyle = CONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  linhas.forEach((l, i) => ctx.fillText(l, bx + larg / 2, by + tam * 0.4 + lh * (i + 0.5)));
  ctx.restore();
}

/** Pergunta final em duas linhas + botões SIM / NÃO. */
export function cartelaFinal(ctx, W, H, t, t0, linha1, linha2) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.4);
  ctx.save();
  ctx.globalAlpha = u * 0.55; ctx.fillStyle = '#0b0912'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  const tam = Math.round(H * 0.045);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${tam}px Montserrat`;
  ctx.lineJoin = 'round';
  const linha = (txt, y, cor, d) => {
    const v = clamp((t - t0 - d) / 0.35);
    if (v <= 0) return;
    ctx.save(); ctx.translate(W / 2, y); const e = volta(v); ctx.scale(e, e);
    ctx.strokeStyle = '#000'; ctx.lineWidth = tam * 0.22; ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = cor; ctx.fillText(txt, 0, 0);
    ctx.restore();
  };
  linha(linha1, H * 0.19, '#ffffff', 0.1);
  linha(linha2, H * 0.19 + tam * 1.2, '#ffb627', 0.3);
  const botao = (txt, x, cor, d) => {
    const v = clamp((t - t0 - d) / 0.35);
    if (v <= 0) return;
    const bw = W * 0.3, bh = H * 0.062;
    ctx.save(); ctx.translate(x, H * 0.74); const e = volta(v) * (1 + 0.03 * Math.sin((t - t0) * 6)); ctx.scale(e, e);
    ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.004; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 ${Math.round(bh * 0.5)}px Montserrat`;
    ctx.fillText(txt, 0, bh * 0.03);
    ctx.restore();
  };
  botao('SIM', W * 0.31, '#2f8cff', 0.6);
  botao('NÃO', W * 0.69, '#ff3b5c', 0.75);
  ctx.restore();
}
