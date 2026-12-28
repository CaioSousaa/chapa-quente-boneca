// Motor 2D dos episódios chibi. Mesmo contrato do motor do ChapaQuente:
// o episódio exporta config + montar(ctx) e este módulo devolve quadro(t) para o render.mjs capturar.
// montar recebe { tempos, W, H, vol } — vol(t) é o volume da narração (0..1), usado na boca.
// A cena devolve { desenhar(ctx, t), semLegenda?(t) }.

const AMARELO = '#ffb627';
export const normaliza = (p) => p.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function montarTempos(palavras, duracao) {
  const frases = [];
  let atual = null;
  palavras.forEach((p, i) => {
    if (!atual) atual = { i: frases.length, palavras: [], inicio: p.inicio };
    atual.palavras.push(i);
    if (/[.!?]$/.test(p.palavra) || i === palavras.length - 1) {
      atual.fim = p.fim;
      atual.texto = atual.palavras.map((k) => palavras[k].palavra).join(' ');
      frases.push(atual);
      atual = null;
    }
  });
  const norm = palavras.map((p) => normaliza(p.palavra));
  function quando(trecho, n = 1) {
    const alvo = trecho.split(/\s+/).map(normaliza);
    let achou = 0;
    for (let i = 0; i + alvo.length <= norm.length; i++) {
      if (alvo.every((w, k) => norm[i + k] === w) && ++achou === n)
        return { inicio: palavras[i].inicio, fim: palavras[i + alvo.length - 1].fim, indice: i };
    }
    throw new Error(`quando: "${trecho}" (${n}ª) não está no roteiro`);
  }
  return { palavras, frases, duracao, quando };
}

async function carregarVolume(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  const audio = await new OfflineAudioContext(1, 44100, 44100).decodeAudioData(buf);
  const dados = audio.getChannelData(0);
  const passo = Math.round(audio.sampleRate / 100);
  const n = Math.floor(dados.length / passo);
  const rms = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = i * passo; j < (i + 1) * passo; j++) s += dados[j] * dados[j];
    rms[i] = Math.sqrt(s / passo);
  }
  const ref = Array.from(rms).sort((a, b) => a - b)[Math.floor(n * 0.97)] || 1;
  const env = new Float32Array(n);
  let v = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.min(1, rms[i] / ref);
    v += (x - v) * (x > v ? 0.65 : 0.3);
    env[i] = v;
  }
  return (t) => {
    const f = t * 100, i = Math.floor(f);
    if (i < 0 || i >= n - 1) return 0;
    return env[i] + (env[i + 1] - env[i]) * (f - i);
  };
}

function criarLegenda(W, H, tempos, cfg) {
  const P = tempos.palavras;
  const destaques = new Set((cfg.destaques || []).map(normaliza));
  const limpa = (p) => p.replace(/^[^\wÀ-ÿ*]+|[^\wÀ-ÿ*]+$/g, '').toUpperCase();

  const grupos = [];
  const grupoDe = [];
  let g = [];
  P.forEach((p, i) => {
    const txt = [...g, i].map((k) => limpa(P[k].palavra)).join(' ');
    if (g.length && (g.length >= 3 || p.inicio - P[i - 1].fim > 0.35 || txt.length > 16)) { grupos.push(g); g = []; }
    g.push(i);
    grupoDe[i] = grupos.length;
    if (/[.!?:,]$/.test(p.palavra)) { grupos.push(g); g = []; }
  });
  if (g.length) grupos.push(g);

  return function desenharLegenda(ctx, t) {
    let i = -1;
    for (let k = 0; k < P.length && P[k].inicio <= t; k++) i = k;
    if (i < 0 || t > P[i].fim + 0.6) return;
    const grupo = grupos[grupoDe[i]];
    const tam = Math.round(H * 0.044);
    ctx.save();
    ctx.font = `900 ${tam}px Montserrat`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const esp = tam * 0.3;
    const itens = grupo.map((k) => ({ k, txt: limpa(P[k].palavra), w: 0 }));
    itens.forEach((it) => { it.w = ctx.measureText(it.txt).width; });
    const linhas = [[]];
    let largAtual = 0;
    for (const it of itens) {
      if (largAtual + it.w > W * 0.86 && linhas[linhas.length - 1].length) { linhas.push([]); largAtual = 0; }
      linhas[linhas.length - 1].push(it);
      largAtual += it.w + esp;
    }
    const y0 = H * (cfg.alturaLegenda ?? 0.76) - ((linhas.length - 1) * tam * 1.1) / 2;
    linhas.forEach((lin, li) => {
      const total = lin.reduce((s, it) => s + it.w, 0) + esp * (lin.length - 1);
      let x = (W - total) / 2;
      const y = y0 + li * tam * 1.1;
      for (const it of lin) {
        const falado = it.k <= i;
        const destaque = destaques.has(normaliza(it.txt));
        const desde = t - P[it.k].inicio;
        const esc = it.k === i ? 1 + 0.14 * Math.max(0, 1 - desde / 0.12) : 1;
        ctx.save();
        ctx.translate(x + it.w / 2, y);
        ctx.scale(esc, esc);
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = tam * 0.25; ctx.shadowOffsetY = tam * 0.06;
        ctx.strokeStyle = falado ? '#000' : 'rgba(0,0,0,0.55)';
        ctx.lineWidth = tam * 0.2;
        ctx.strokeText(it.txt, -it.w / 2, 0);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = !falado ? 'rgba(200,200,212,0.75)' : destaque ? AMARELO : '#ffffff';
        ctx.fillText(it.txt, -it.w / 2, 0);
        ctx.restore();
        x += it.w + esp;
      }
    });
    ctx.restore();
  };
}

export async function iniciar({ ep, W, H, duracao }) {
  await document.fonts.load('900 40px Montserrat');
  await document.fonts.load('italic 900 40px Montserrat');
  const palavras = await (await fetch(`/projeto/${ep}/palavras.json`)).json();
  const tempos = montarTempos(palavras, duracao);
  const vol = await carregarVolume(`/projeto/${ep}/audio.mp3`);
  const mod = await import(`/projeto/${ep}/cena.js`);
  const cfg = mod.config || {};

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const cena = await mod.montar({ tempos, W, H, vol });
  const legenda = criarLegenda(W, H, tempos, cfg);

  function quadro(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    cena.desenhar(ctx, t);
    ctx.restore();
    if (!cena.semLegenda?.(t)) legenda(ctx, t);
    return canvas;
  }
  return { quadro, tempos };
}
