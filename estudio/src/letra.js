// Motor dos vídeos de letra: tipografia animada em 2D (canvas), no tempo da música, em 9:16.
//
// A pasta do vídeo tem:
//   audio.mp3       o trecho da música (só para conferir a sincronia; no TikTok entra o som do app)
//   palavras.json   [{ palavra, inicio, fim, tipo: 'linha'|'grande', tela, continua }]
//   cena.js         exporta config (opcional), que sobrescreve o PADRAO abaixo
//
// Cada "tela" é uma linha pequena que vai se completando palavra a palavra, ou uma palavra grande.
// As telas alternam as duas cores e cada uma entra subindo de baixo, por cima da anterior.
// "continua" troca o texto da última palavra da tela (sílaba que completa: wo -> woman).
// No rodapé fica a faixa da escala de Shepard: barras que andam para a direita sem parar, com a
// altura numa curva de sino (nascem e somem nas pontas) e um pouco de pulso do volume da música.

const PADRAO = {
  cores: ['#E3061B', '#FFF8F2'],   // vermelho, branco
  fonte: 'Archivo',
  entrada: 0.13,                    // duração da subida de cada tela (s)
  antecipa: 0.04,                   // a subida começa um pouco antes da palavra
  shepard: { barras: 15, periodo: 0.42, largura: 0.72, altura: 0.045, y: 0.885, sigma: 0.19 },
  grao: 0.09,
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const saida = (x) => 1 - (1 - clamp(x)) ** 3;
const mix = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- telas
function montarTelas(palavras, duracao) {
  const telas = [];
  for (const p of palavras) {
    const tela = (telas[p.tela] ??= { tipo: p.tipo, inicio: p.inicio, palavras: [] });
    if (p.continua) tela.palavras.at(-1).trocas.push({ texto: p.palavra, inicio: p.inicio });
    else tela.palavras.push({ texto: p.palavra, inicio: p.inicio, trocas: [] });
  }
  telas.forEach((tela, i) => { tela.i = i; tela.fim = telas[i + 1]?.inicio ?? duracao + 5; });
  return telas;
}

/** Texto da palavra no instante t e quando ele entrou (a última troca já feita). */
function textoEm(p, t) {
  let atual = { texto: p.texto, inicio: p.inicio };
  for (const tr of p.trocas) if (tr.inicio <= t) atual = tr;
  return atual;
}

// ---------------------------------------------------------------- volume da música (para o pulso da faixa)
async function medirEnergia(url, fps) {
  try {
    const buf = await (await fetch(url)).arrayBuffer();
    const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf);
    const dados = audio.getChannelData(0);
    const janela = Math.round(audio.sampleRate / fps);
    const rms = [];
    for (let i = 0; i < dados.length; i += janela) {
      const f = Math.min(dados.length, i + janela);
      let s = 0;
      for (let j = i; j < f; j++) s += dados[j] * dados[j];
      rms.push(Math.sqrt(s / (f - i)));
    }
    // normaliza pelo percentil 95 e suaviza: sobe na hora, desce devagar
    const ref = [...rms].sort((a, b) => a - b)[Math.floor(rms.length * 0.95)] || 1;
    let v = 0;
    const env = rms.map((r) => { const x = Math.min(1, r / ref); v = x > v ? x : v * 0.82 + x * 0.18; return v; });
    return (t) => env[clamp(Math.floor(t * fps), 0, env.length - 1)];
  } catch (e) {
    console.warn(`energia: ${e}`);
    return () => 0.6;
  }
}

// ---------------------------------------------------------------- grão (ruído fixo, deslocado a cada quadro)
function criarGrao(ctx) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const img = x.createImageData(256, 256);
  let s = 12345;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const v = s & 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return ctx.createPattern(c, 'repeat');
}

// ---------------------------------------------------------------- motor
export async function iniciar({ ep, W, H, duracao }) {
  const base = `/projeto/${ep}`;
  const palavras = await (await fetch(`${base}/palavras.json`)).json();
  const cena = await import(`${base}/cena.js`);
  const cfg = { ...PADRAO, ...(cena.config ?? {}) };
  cfg.shepard = { ...PADRAO.shepard, ...(cena.config?.shepard ?? {}) };
  const F = cfg.fonte;
  await Promise.all([
    document.fonts.load(`800 100px ${F}`),
    document.fonts.load(`italic 900 extra-condensed 100px ${F}`),
  ]);
  const energia = await medirEnergia(`${base}/audio.mp3`, 30);
  const telas = montarTelas(palavras, duracao);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const grao = criarGrao(ctx);
  const u = W / 1080; // tudo foi pensado em 1080 x 1920

  const cores = (tela) => ({ fundo: cfg.cores[tela.i % 2], tinta: cfg.cores[(tela.i + 1) % 2] });

  // ---- linha: palavras pequenas que vão aparecendo, a mais recente dentro de uma tarja
  const FS = 86 * u;
  const layouts = new Map();
  function layoutLinha(tela) {
    if (layouts.has(tela)) return layouts.get(tela);
    ctx.font = `800 ${FS}px ${F}`;
    ctx.fontStretch = 'normal';
    const esp = ctx.measureText(' ').width;
    const max = W * 0.8;
    const linhas = [[]];
    let larg = 0;
    for (const p of tela.palavras) {
      const final = p.trocas.at(-1)?.texto ?? p.texto;
      const w = ctx.measureText(final).width;
      if (linhas.at(-1).length && larg + esp + w > max) { linhas.push([]); larg = 0; }
      larg += (linhas.at(-1).length ? esp : 0) + w;
      linhas.at(-1).push({ p, w });
    }
    const alt = FS * 1.32;
    const topo = H * 0.44 - (linhas.length * alt) / 2 + alt / 2;
    const itens = [];
    linhas.forEach((ln, r) => {
      const total = ln.reduce((s, it) => s + it.w, 0) + esp * (ln.length - 1);
      let x = W / 2 - total / 2;
      for (const it of ln) { itens.push({ ...it, x, y: topo + r * alt }); x += it.w + esp; }
    });
    layouts.set(tela, itens);
    return itens;
  }

  function desenharLinha(tela, t, tinta, fundo) {
    const itens = layoutLinha(tela);
    ctx.font = `800 ${FS}px ${F}`;
    ctx.fontStretch = 'normal';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const vis = itens.filter((it) => it.p.inicio <= t);
    if (!vis.length) return;
    const atual = vis.at(-1);
    const ant = vis.at(-2);
    // tarja: desliza da palavra anterior para a atual
    const k = saida((t - atual.p.inicio) / 0.1);
    const pad = FS * 0.18;
    const caixa = (it) => ({ x: it.x - pad, y: it.y - FS * 0.62, w: ctx.measureText(textoEm(it.p, t).texto).width + pad * 2, h: FS * 1.2 });
    const b = caixa(atual);
    const a = ant ? caixa(ant) : { ...b, x: b.x + b.w / 2, w: 0 };
    ctx.fillStyle = tinta;
    ctx.beginPath();
    ctx.roundRect(mix(a.x, b.x, k), mix(a.y, b.y, k), mix(a.w, b.w, k), b.h, FS * 0.12);
    ctx.fill();
    for (const it of vis) {
      const e = saida((t - it.p.inicio) / 0.12);
      ctx.globalAlpha = e;
      ctx.fillStyle = it === atual ? fundo : tinta;
      ctx.fillText(textoEm(it.p, t).texto, it.x, it.y + (1 - e) * FS * 0.4);
    }
    ctx.globalAlpha = 1;
  }

  // ---- palavra grande: itálico condensado, ocupando a largura, com cópias vazadas que se abrem
  function desenharGrande(tela, t, tinta) {
    const p = tela.palavras[0];
    const { texto, inicio } = textoEm(p, t);
    const txt = texto.toUpperCase();
    ctx.font = `italic 900 100px ${F}`;
    ctx.fontStretch = 'extra-condensed';
    const w100 = ctx.measureText(txt).width;
    const S = Math.min((W * 0.86 * 100) / w100, W * 0.6);
    ctx.font = `italic 900 ${S}px ${F}`;
    const m = ctx.measureText(txt);
    const cy = H * 0.44;
    const idadeTela = t - tela.inicio;
    const idade = t - inicio;
    const soco = p.trocas.length && inicio > tela.inicio ? 0.1 : 0.22;
    const escala = (1 + soco * (1 - saida(idade / 0.16))) * (1 + 0.035 * clamp(idadeTela / 1.6));
    const abre = saida(idadeTela / 0.24);
    const passo = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * 1.06;

    ctx.save();
    ctx.translate(W / 2, cy);
    ctx.rotate((tela.i % 2 ? -1 : 1) * 0.045);
    ctx.scale(escala, escala);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const yb = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.strokeStyle = tinta;
    ctx.lineWidth = Math.max(1.2, S * 0.014);
    for (let n = 1; n <= 4; n++) {
      ctx.globalAlpha = (0.62 - n * 0.12) * abre;
      for (const s of [-1, 1]) ctx.strokeText(txt, 0, yb + s * n * passo * abre);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = tinta;
    ctx.fillText(txt, 0, yb);
    ctx.restore();
  }

  // ---- faixa da escala de Shepard
  function desenharShepard(t, cor) {
    const s = cfg.shepard;
    const larg = W * s.largura;
    const x0 = W / 2 - larg / 2;
    const cy = H * s.y;
    const passo = larg / s.barras;
    const bw = passo * 0.36;
    const fase = (t / s.periodo) % 1;
    const e = energia(t);
    ctx.fillStyle = cor;
    for (let k = -1; k <= s.barras; k++) {
      const pos = (k + fase) / s.barras;
      if (pos < 0 || pos > 1) continue;
      const env = Math.exp(-((pos - 0.5) ** 2) / (2 * s.sigma ** 2));
      const h = Math.max(bw, H * s.altura * env * (0.5 + 0.5 * e));
      ctx.globalAlpha = clamp(env * 1.8);
      ctx.beginPath();
      ctx.roundRect(x0 + pos * larg - bw / 2, cy - h / 2, bw, h, bw / 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function desenharTela(tela, t) {
    const { fundo, tinta } = cores(tela);
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, W, H);
    if (tela.tipo === 'linha') desenharLinha(tela, t, tinta, fundo);
    else desenharGrande(tela, t, tinta);
    desenharShepard(t, tinta);
  }

  function quadro(t) {
    let c = 0;
    while (c + 1 < telas.length && telas[c + 1].inicio - cfg.antecipa <= t) c++;
    const tela = telas[c];
    const k = c > 0 ? saida((t - (tela.inicio - cfg.antecipa)) / cfg.entrada) : 1;
    if (k < 1) {
      desenharTela(telas[c - 1], t);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, H * (1 - k), W, H * k);
      ctx.clip();
      ctx.translate(0, (1 - k) * H * 0.06);
      desenharTela(tela, t);
      ctx.restore();
    } else {
      desenharTela(tela, t);
    }
    // grão
    const f = Math.floor(t * 30);
    grao.setTransform(new DOMMatrix().translate((f * 73) % 256, (f * 151) % 256).scale(Math.max(1, u * 1.5)));
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = cfg.grao;
    ctx.fillStyle = grao;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return canvas;
  }

  return { quadro };
}
