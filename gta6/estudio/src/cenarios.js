// Cenários desenhados em coordenadas do mundo (altura 854, chão dos personagens ~735).
// A parte estática é desenhada uma vez num canvas em cache; o que pisca/anima vai por cima a cada quadro.

import { hash } from './anim.js';

const CONT = '#1d1815';

function rr(x, px, py, w, h, r) { x.beginPath(); x.roundRect(px, py, w, h, r); }

function palmeira(x, px, base, alt, cor) {
  x.save();
  x.strokeStyle = cor; x.lineCap = 'round';
  x.lineWidth = 16;
  x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px + 30, base - alt * 0.5, px + 12, base - alt); x.stroke();
  const tx = px + 12, ty = base - alt;
  x.fillStyle = cor;
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI + (i / 6) * Math.PI + 0.1;
    const L = 110 + (i % 2) * 25;
    const ex = tx + Math.cos(ang) * L, ey = ty + Math.sin(ang) * L * 0.55 + 40;
    x.beginPath();
    x.moveTo(tx, ty);
    x.quadraticCurveTo((tx + ex) / 2, ty - 50 + Math.abs(Math.cos(ang)) * 20, ex, ey);
    x.quadraticCurveTo((tx + ex) / 2, ty - 20, tx, ty + 8);
    x.fill();
  }
  x.restore();
}

function janela(x, px, py, w, h, acesa) {
  rr(x, px - 6, py - 6, w + 12, h + 12, 4); x.fillStyle = '#2b1d33'; x.fill();
  const g = x.createLinearGradient(0, py, 0, py + h);
  if (acesa) { g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#f0975a'); }
  else { g.addColorStop(0, '#3a3158'); g.addColorStop(1, '#241d3a'); }
  x.fillStyle = g; x.fillRect(px, py, w, h);
  if (acesa) {
    x.fillStyle = 'rgba(120,60,60,0.35)';
    x.fillRect(px, py, w * 0.22, h); x.fillRect(px + w * 0.78, py, w * 0.22, h);
  }
  x.strokeStyle = '#2b1d33'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(px + w / 2, py); x.lineTo(px + w / 2, py + h); x.moveTo(px, py + h * 0.45); x.lineTo(px + w, py + h * 0.45); x.stroke();
  x.fillStyle = '#c9a3b4'; x.fillRect(px - 10, py + h + 6, w + 20, 8);
}

// ---------------------------------------------------------------- rua (Leonida, noite)
function desenharRua(x, L, A) {
  const ceu = x.createLinearGradient(0, 0, 0, 520);
  ceu.addColorStop(0, '#110c2b'); ceu.addColorStop(1, '#3e2770');
  x.fillStyle = ceu; x.fillRect(0, 0, L, A);
  palmeira(x, 625, 640, 420, '#180f2e');

  const predio = (px, py, w, cor1, cor2, faixa) => {
    const g = x.createLinearGradient(0, py, 0, 700);
    g.addColorStop(0, cor1); g.addColorStop(1, cor2);
    x.fillStyle = g; x.fillRect(px, py, w, 700 - py);
    x.fillStyle = faixa; x.fillRect(px, py, w, 12); x.fillRect(px, py + 22, w, 5);
    x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(px, 395, w, 10);
  };
  predio(0, 50, 615, '#7d5079', '#4c3356', '#45c2b6');
  predio(650, 20, 350, '#2e6170', '#1e3f4b', '#ff7fae');

  for (const wy of [100, 245]) for (const [i, wx] of [60, 200, 340, 480].entries()) janela(x, wx, wy, 86, 108, (i + wy) % 3 !== 1);
  for (const wy of [80, 230]) for (const wx of [700, 850]) janela(x, wx, wy, 86, 108, wx === 700 || wy === 80);

  // vitrine do café
  rr(x, 66, 462, 498, 236, 6); x.fillStyle = '#2a1c30'; x.fill();
  const vg = x.createLinearGradient(0, 472, 0, 690);
  vg.addColorStop(0, '#ffe0a3'); vg.addColorStop(1, '#ee9f5e');
  x.fillStyle = vg; x.fillRect(78, 474, 474, 214);
  x.fillStyle = 'rgba(110,55,45,0.55)';
  for (const sy of [520, 575, 630]) {
    x.fillRect(90, sy, 450, 6);
    for (let i = 0; i < 12; i++) {
      const h = 18 + hash(i + sy) * 20;
      x.fillStyle = ['rgba(160,70,90,0.6)', 'rgba(70,110,120,0.6)', 'rgba(140,90,40,0.6)'][i % 3];
      x.fillRect(100 + i * 36, sy - h, 22, h);
    }
    x.fillStyle = 'rgba(110,55,45,0.55)';
  }
  x.strokeStyle = '#2a1c30'; x.lineWidth = 8;
  x.beginPath(); x.moveTo(315, 474); x.lineTo(315, 688); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.18)';
  x.beginPath(); x.moveTo(100, 688); x.lineTo(180, 474); x.lineTo(215, 474); x.lineTo(135, 688); x.fill();

  // toldo listrado
  for (let i = 0; i < 10; i++) {
    x.fillStyle = i % 2 ? '#f6e3ea' : '#e5507c';
    x.beginPath();
    x.moveTo(60 + i * 51, 420); x.lineTo(111 + i * 51, 420);
    x.lineTo(118 + i * 52.5, 470); x.lineTo(53 + i * 52.5, 470); x.closePath(); x.fill();
  }
  for (let i = 0; i < 20; i++) {
    x.beginPath(); x.arc(53 + i * 26.25 + 13, 470, 13, 0, Math.PI, false);
    x.fillStyle = Math.floor(i / 2) % 2 ? '#f6e3ea' : '#e5507c'; x.fill();
  }

  // porta do bar (prédio 2)
  rr(x, 700, 505, 100, 192, 6); x.fillStyle = '#4a2533'; x.fill();
  x.fillStyle = '#ffb36b'; x.fillRect(716, 525, 68, 70);
  x.fillStyle = '#e9c05a'; x.beginPath(); x.arc(785, 610, 5, 0, Math.PI * 2); x.fill();
  rr(x, 850, 500, 110, 150, 6); x.fillStyle = '#20343c'; x.fill();
  x.fillStyle = '#ff6fa8'; x.fillRect(862, 512, 86, 126);
  x.fillStyle = '#1b1530'; x.font = '900 26px Montserrat'; x.textAlign = 'center';
  x.fillText('VICE', 905, 560); x.fillText('NIGHT', 905, 592);

  // banco
  x.fillStyle = '#6b3e2e';
  rr(x, 300, 610, 230, 12, 4); x.fill();
  rr(x, 292, 650, 246, 14, 4); x.fill();
  x.fillStyle = '#2b2030'; x.fillRect(310, 664, 10, 36); x.fillRect(510, 664, 10, 36);

  // vaso
  x.fillStyle = '#b4563c'; x.beginPath(); x.moveTo(590, 650); x.lineTo(640, 650); x.lineTo(632, 700); x.lineTo(598, 700); x.fill();
  x.fillStyle = '#2f6b3f';
  for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(615 + (i - 3) * 8, 630 - Math.abs(i - 3) * -4, 9, 22, (i - 3) * 0.3, 0, Math.PI * 2); x.fill(); }

  // poste
  x.fillStyle = '#1d1828'; x.fillRect(935, 360, 10, 340);
  rr(x, 915, 340, 50, 26, 8); x.fill();

  // calçada e rua
  const cg = x.createLinearGradient(0, 698, 0, 800);
  cg.addColorStop(0, '#4a3e5e'); cg.addColorStop(1, '#3a3050');
  x.fillStyle = cg; x.fillRect(0, 698, L, 102);
  x.strokeStyle = 'rgba(20,14,30,0.5)'; x.lineWidth = 2;
  for (let yy = 718; yy < 800; yy += 22) { x.beginPath(); x.moveTo(0, yy); x.lineTo(L, yy); x.stroke(); }
  for (let yy = 698, lin = 0; yy < 800; yy += 22, lin++) for (let xx = (lin % 2) * 30; xx < L; xx += 60) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx, yy + 22); x.stroke(); }
  x.fillStyle = '#2b2238'; x.fillRect(0, 800, L, 10);
  x.fillStyle = '#1a1428'; x.fillRect(0, 810, L, A - 810);
  // reflexos molhados
  const refl = (px, w, cor) => {
    const g = x.createLinearGradient(0, 700, 0, 854);
    g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(px, 700, w, 154);
  };
  refl(78, 474, 'rgba(255,190,110,0.28)');
  refl(862, 86, 'rgba(255,110,170,0.25)');
  refl(716, 68, 'rgba(255,180,110,0.22)');
}

// ---------------------------------------------------------------- oficina
function desenharOficina(x, L, A, fora) {
  x.fillStyle = '#5a636f'; x.fillRect(0, 0, L, 650);
  for (let xx = 0; xx < L; xx += 18) { x.fillStyle = xx % 36 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)'; x.fillRect(xx, 40, 9, 610); }
  x.fillStyle = '#383d46'; x.fillRect(0, 0, L, 44);
  for (let xx = 40; xx < L; xx += 180) { x.fillStyle = '#2c3038'; x.fillRect(xx, 0, 18, 650); }

  // painel de ferramentas
  rr(x, 60, 170, 300, 230, 6); x.fillStyle = '#b4885a'; x.fill();
  x.fillStyle = 'rgba(60,40,20,0.45)';
  for (let yy = 185; yy < 395; yy += 16) for (let xx = 75; xx < 350; xx += 16) { x.beginPath(); x.arc(xx, yy, 2, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#3a3b45'; x.strokeStyle = '#3a3b45'; x.lineCap = 'round';
  x.lineWidth = 12; x.beginPath(); x.moveTo(100, 210); x.lineTo(100, 330); x.stroke();
  x.beginPath(); x.arc(100, 205, 16, 0, Math.PI * 2); x.fill();
  x.lineWidth = 10; x.beginPath(); x.moveTo(170, 220); x.lineTo(170, 350); x.stroke();
  x.fillRect(150, 210, 40, 22);
  x.lineWidth = 8; x.beginPath(); x.moveTo(240, 220); x.lineTo(240, 330); x.stroke();
  x.fillStyle = '#c94a3c'; rr(x, 230, 300, 20, 50, 6); x.fill();
  x.fillStyle = '#3a3b45'; x.lineWidth = 10; x.beginPath(); x.moveTo(300, 215); x.lineTo(320, 345); x.stroke();

  // portão de enrolar com o lado de fora
  const ceu = x.createLinearGradient(0, 330, 0, 640);
  if (fora === 'fim') { ceu.addColorStop(0, '#ff7f5a'); ceu.addColorStop(1, '#ffd38a'); }
  else { ceu.addColorStop(0, '#8fd3ff'); ceu.addColorStop(1, '#e2f6ff'); }
  x.fillStyle = ceu; x.fillRect(560, 330, 360, 310);
  x.fillStyle = fora === 'fim' ? '#7a3f4e' : '#9ab3c4';
  for (const [bx, bw, bh] of [[575, 60, 150], [640, 40, 210], [690, 70, 120], [770, 50, 180], [830, 80, 140]]) x.fillRect(bx, 600 - bh, bw, bh);
  palmeira(x, 880, 610, 230, fora === 'fim' ? '#4a2335' : '#5c7d6a');
  x.fillStyle = '#9b9187'; x.fillRect(560, 600, 360, 40);
  x.fillStyle = '#8d96a2'; x.fillRect(560, 110, 360, 220);
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3;
  for (let yy = 125; yy < 330; yy += 18) { x.beginPath(); x.moveTo(560, yy); x.lineTo(920, yy); x.stroke(); }
  x.strokeStyle = '#2f333b'; x.lineWidth = 14; x.strokeRect(553, 103, 374, 545);

  // mesa
  x.fillStyle = '#4a3626'; x.fillRect(285, 606, 14, 120); x.fillRect(500, 606, 14, 120);
  rr(x, 262, 588, 276, 20, 4); x.fillStyle = '#8c6a48'; x.fill(); x.strokeStyle = CONT; x.lineWidth = 4; x.stroke();
  rr(x, 280, 552, 66, 36, 4); x.fillStyle = '#c9433a'; x.fill(); x.stroke();
  x.fillStyle = '#e0e0e0'; x.fillRect(303, 546, 20, 7);
  rr(x, 488, 556, 26, 32, 3); x.fillStyle = '#3f7ab5'; x.fill(); x.stroke();

  // pneus
  for (let i = 0; i < 3; i++) {
    x.fillStyle = '#1f1f24'; x.beginPath(); x.ellipse(70, 718 - i * 34, 52, 20, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#3a3a42'; x.beginPath(); x.ellipse(70, 714 - i * 34, 22, 7, 0, 0, Math.PI * 2); x.fill();
  }

  // chão
  const ch = x.createLinearGradient(0, 650, 0, A);
  ch.addColorStop(0, '#7b756d'); ch.addColorStop(1, '#57534d');
  x.fillStyle = ch; x.fillRect(0, 648, L, A - 648);
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 646, L, 6);
  x.fillStyle = 'rgba(20,15,10,0.22)';
  for (const [ox, oy, rw] of [[200, 790, 60], [700, 800, 90], [430, 760, 40]]) { x.beginPath(); x.ellipse(ox, oy, rw, rw * 0.25, 0, 0, Math.PI * 2); x.fill(); }

  // carro
  x.save(); x.translate(640, 738);
  x.fillStyle = '#d9534f'; x.strokeStyle = CONT; x.lineWidth = 6;
  x.beginPath();
  x.moveTo(10, -40); x.quadraticCurveTo(0, -95, 60, -100); x.lineTo(110, -100);
  x.quadraticCurveTo(150, -170, 220, -168); x.lineTo(270, -165); x.quadraticCurveTo(320, -160, 330, -100);
  x.lineTo(330, -40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#aee0f5';
  x.beginPath(); x.moveTo(135, -102); x.quadraticCurveTo(165, -155, 220, -154); x.lineTo(232, -154); x.lineTo(232, -102); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(248, -102); x.lineTo(248, -154); x.lineTo(268, -152); x.quadraticCurveTo(305, -148, 314, -102); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#ffe9a8'; rr(x, 2, -88, 26, 16, 4); x.fill(); x.stroke();
  for (const wx of [80, 270]) {
    x.fillStyle = '#1d1d22'; x.beginPath(); x.arc(wx, -38, 36, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = '#b8bec8'; x.beginPath(); x.arc(wx, -38, 15, 0, Math.PI * 2); x.fill();
  }
  x.restore();
}

// ---------------------------------------------------------------- praia ao pôr do sol
function desenharPraia(x, L, A) {
  const ceu = x.createLinearGradient(0, 0, 0, 480);
  ceu.addColorStop(0, '#2a1a52'); ceu.addColorStop(0.35, '#7d3a80'); ceu.addColorStop(0.7, '#f2795c'); ceu.addColorStop(1, '#ffc576');
  x.fillStyle = ceu; x.fillRect(0, 0, L, 480);
  const sol = x.createRadialGradient(480, 470, 20, 480, 470, 260);
  sol.addColorStop(0, 'rgba(255,230,170,0.9)'); sol.addColorStop(1, 'rgba(255,170,110,0)');
  x.fillStyle = sol; x.fillRect(0, 0, L, 480);
  x.save(); x.beginPath(); x.rect(0, 0, L, 478); x.clip();
  x.fillStyle = '#ffe7a8'; x.beginPath(); x.arc(480, 478, 70, 0, Math.PI * 2); x.fill();
  x.restore();
  for (let i = 0; i < 5; i++) {
    x.fillStyle = 'rgba(255,210,190,0.35)';
    rr(x, 80 + i * 190 + (i % 2) * 40, 120 + (i % 3) * 60, 120 + (i % 2) * 60, 16, 8); x.fill();
  }
  x.fillStyle = '#3c2252';
  for (const [bx, bw, bh] of [[20, 26, 70], [50, 18, 110], [72, 30, 60], [108, 14, 140], [126, 26, 90], [158, 20, 55]]) x.fillRect(bx, 478 - bh, bw, bh);
  const mar = x.createLinearGradient(0, 478, 0, 610);
  mar.addColorStop(0, '#7a4a86'); mar.addColorStop(1, '#2f2a5a');
  x.fillStyle = mar; x.fillRect(0, 478, L, 132);
  x.fillStyle = 'rgba(255,200,130,0.7)';
  for (let i = 0; i < 26; i++) { const w = 20 + hash(i) * 60; x.fillRect(480 - w / 2 + (hash(i + 9) - 0.5) * (60 + i * 8), 486 + i * 4.6, w, 2.5); }
  const areia = x.createLinearGradient(0, 600, 0, A);
  areia.addColorStop(0, '#efb983'); areia.addColorStop(1, '#c98b5b');
  x.fillStyle = areia;
  x.beginPath(); x.moveTo(0, 612); x.quadraticCurveTo(L / 2, 594, L, 616); x.lineTo(L, A); x.lineTo(0, A); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.5)';
  x.beginPath(); x.moveTo(0, 612); x.quadraticCurveTo(L / 2, 594, L, 616); x.lineTo(L, 622); x.quadraticCurveTo(L / 2, 602, 0, 618); x.fill();
  palmeira(x, 60, 760, 470, '#2a1534');
  palmeira(x, 890, 770, 430, '#2a1534');
  x.fillStyle = 'rgba(120,70,40,0.25)';
  for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(hash(i) * L, 640 + hash(i + 3) * 200, 2, 0, Math.PI * 2); x.fill(); }
}

// ---------------------------------------------------------------- API
export function criarCenarios(W) {
  const S = Math.max(2, (W / 480) * 1.8);
  const cache = {};
  const feito = (nome, L, A, fn) => {
    if (!cache[nome]) {
      const c = document.createElement('canvas');
      c.width = Math.ceil(L * S); c.height = Math.ceil(A * S);
      const x = c.getContext('2d');
      x.scale(S, S);
      fn(x, L, A);
      cache[nome] = c;
    }
    return cache[nome];
  };
  const LUG = {
    rua: { L: 1000, A: 854, chao: 735, fn: desenharRua },
    oficina: { L: 960, A: 854, chao: 740, fn: (x, L, A) => desenharOficina(x, L, A, 'dia') },
    oficinaFim: { L: 960, A: 854, chao: 740, fn: (x, L, A) => desenharOficina(x, L, A, 'fim') },
    praia: { L: 960, A: 854, chao: 745, fn: desenharPraia },
  };

  function desenhar(ctx, nome, t, filtro) {
    const base = nome === 'ruaCinza' ? 'rua' : nome;
    const l = LUG[base];
    const img = feito(base, l.L, l.A, l.fn);
    if (nome === 'ruaCinza') ctx.filter = 'grayscale(0.92) brightness(0.55) contrast(1.15)';
    else if (filtro) ctx.filter = filtro;
    ctx.drawImage(img, 0, 0, l.L, l.A);
    ctx.filter = 'none';
    if (base === 'rua') {
      const pisca = nome === 'ruaCinza' ? 0.15 : 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 2.3);
      ctx.save();
      ctx.font = 'italic 900 50px Montserrat'; ctx.textAlign = 'center';
      ctx.shadowColor = '#ff4f9a'; ctx.shadowBlur = 24 * pisca;
      ctx.fillStyle = `rgba(255,140,190,${0.6 + 0.4 * pisca})`;
      ctx.fillText('Café', 315, 405);
      ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 40;
      ctx.fillStyle = `rgba(255,230,160,${nome === 'ruaCinza' ? 0.2 : 0.9})`;
      ctx.beginPath(); ctx.ellipse(940, 368, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const luz = ctx.createRadialGradient(940, 380, 10, 940, 600, 260);
      luz.addColorStop(0, `rgba(255,220,150,${nome === 'ruaCinza' ? 0.05 : 0.22})`); luz.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = luz; ctx.fillRect(680, 360, 320, 494);
    }
    if (base.startsWith('oficina')) {
      ctx.save();
      ctx.strokeStyle = '#1d1815'; ctx.lineWidth = 3;
      const bal = Math.sin(t * 1.3) * 0.03;
      ctx.translate(410, 0); ctx.rotate(bal);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
      ctx.fillStyle = '#2f333b';
      ctx.beginPath(); ctx.moveTo(-36, 185); ctx.lineTo(36, 185); ctx.lineTo(16, 150); ctx.lineTo(-16, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
      const cone = ctx.createLinearGradient(0, 185, 0, 740);
      cone.addColorStop(0, 'rgba(255,236,180,0.35)'); cone.addColorStop(1, 'rgba(255,236,180,0)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(-34, 185); ctx.lineTo(34, 185); ctx.lineTo(220, 740); ctx.lineTo(-220, 740); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(0, 186, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (base === 'praia') {
      ctx.fillStyle = 'rgba(255,220,160,0.5)';
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.25 + i / 8) % 1;
        ctx.globalAlpha = Math.sin(f * Math.PI) * 0.7;
        ctx.fillRect(380 + hash(i) * 200, 500 + i * 12, 30 + hash(i + 2) * 40, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  return { desenhar, lugar: (nome) => LUG[nome === 'ruaCinza' ? 'rua' : nome] };
}

// ---------------------------------------------------------------- efeitos de tela
export function chuva(ctx, W, H, t, intens = 1) {
  if (intens <= 0) return;
  const k = W / 480;
  ctx.save();
  ctx.strokeStyle = 'rgba(210,225,255,0.55)';
  ctx.lineWidth = 1.6 * k; ctx.lineCap = 'round';
  const n = Math.round(140 * intens);
  for (let i = 0; i < n; i++) {
    const x0 = hash(i) * W * 1.2;
    const vel = 900 + hash(i + 50) * 500;
    const y = ((hash(i + 99) * H + t * vel * k) % (H + 60 * k)) - 30 * k;
    const len = (18 + hash(i + 7) * 22) * k;
    ctx.globalAlpha = 0.35 + hash(i + 3) * 0.4;
    ctx.beginPath(); ctx.moveTo(x0 - y * 0.12, y); ctx.lineTo(x0 - y * 0.12 - len * 0.12, y + len); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,235,255,0.6)'; ctx.lineWidth = 1.2 * k;
  for (let i = 0; i < Math.round(18 * intens); i++) {
    const f = (t * 2.2 + hash(i + 200)) % 1;
    const x = hash(i + 300 + Math.floor(t * 2.2 + hash(i + 200))) * W;
    const y = H * (0.86 + hash(i + 400) * 0.13);
    ctx.globalAlpha = (1 - f) * 0.7;
    ctx.beginPath(); ctx.ellipse(x, y, (4 + f * 14) * k, (1.5 + f * 4) * k, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function vinheta(ctx, W, H, forca = 0.45) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${forca})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function tingir(ctx, W, H, cor, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H); ctx.restore();
}

function coracao(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.1, y - s * 0.4, x - s * 0.5, y - s * 1.1, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.1, y - s * 0.4, x, y + s * 0.35);
  ctx.fillStyle = '#ff5d7e'; ctx.fill();
  ctx.strokeStyle = CONT; ctx.lineWidth = s * 0.16; ctx.stroke();
}

/** Corações subindo a partir de (x, y) no mundo, desde t0. */
export function coracoes(ctx, t, t0, x, y, n = 6) {
  if (t < t0) return;
  for (let i = 0; i < n; i++) {
    const nasc = t0 + i * 0.45;
    const vida = 2.4;
    const f = ((t - nasc) % (vida * 1.2)) / vida;
    if (t < nasc || f > 1) continue;
    const px = x + (hash(i) - 0.5) * 140 + Math.sin((t - nasc) * 3 + i) * 12;
    const py = y - f * 190;
    ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI);
    coracao(ctx, px, py, 14 + hash(i + 4) * 10);
    ctx.restore();
  }
}
