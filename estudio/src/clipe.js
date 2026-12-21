// Motor dos edits de clipe: trechos do clipe oficial cortados na batida, com a letra palavra por palavra.
//
// A pasta do vídeo tem (ferramentas/clipe.py gera tudo, menos o cena.js):
//   audio.mp3          o som do TikTok (só para o pulso da faixa; o vídeo sai mudo)
//   palavras.json      [{ palavra, inicio, fim, linha, fimDeLinha }]
//   montagem.json      { fps, quadros, segmentos: [{ de, ate, efeito }] }
//   fontes/fNNNNN.jpg  o recorte 9:16 do clipe para cada quadro do vídeo
//   cena.js            exporta config (opcional), que sobrescreve o PADRAO abaixo
//
// Cada corte entra com um soco de zoom; nas batidas fortes, com borrão de zoom, giro (borrão de lado) ou
// flash. A letra fica no meio da tela, uma linha da música por vez, palavra por palavra; a última palavra
// da linha sai em itálico condensado vermelho. No rodapé, a faixa de Shepard dos vídeos de letra, menor.

import { clamp, saida, medirEnergia, criarGrao, desenharShepard } from './letra.js';

const PADRAO = {
  texto: '#FFF8F2',
  destaque: '#E3061B',
  fonte: 'Archivo',
  letra: { y: 0.6, tamanho: 64, largura: 0.78 },     // tamanho em px para 1080 de largura
  antecipa: 0.03,
  soco: 0.07,                                          // zoom na entrada de cada corte
  transicao: 0.16,                                     // borrão de zoom, giro e flash (s)
  cor: 'contrast(1.08) saturate(1.1) brightness(0.93)',
  vinheta: 0.55,
  shepard: { barras: 11, periodo: 0.42, largura: 0.3, altura: 0.02, y: 0.885, sigma: 0.19, opacidade: 0.9 },
  grao: 0.07,
};

export async function iniciar({ ep, W, H, duracao }) {
  const base = `/projeto/${ep}`;
  const palavras = await (await fetch(`${base}/palavras.json`)).json();
  const montagem = await (await fetch(`${base}/montagem.json`)).json();
  const cena = await import(`${base}/cena.js`);
  const cfg = { ...PADRAO, ...(cena.config ?? {}) };
  cfg.letra = { ...PADRAO.letra, ...(cena.config?.letra ?? {}) };
  cfg.shepard = { ...PADRAO.shepard, ...(cena.config?.shepard ?? {}) };
  const F = cfg.fonte;
  await Promise.all([document.fonts.load(`700 100px ${F}`), document.fonts.load(`italic 800 condensed 100px ${F}`)]);
  const energia = await medirEnergia(`${base}/audio.mp3`, 30);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const grao = criarGrao(ctx);
  const u = W / 1080;
  const segs = montagem.segmentos.map((s, i) => ({ ...s, i }));

  // ---- quadros do clipe: carrega o atual e já pede os próximos
  const cache = new Map();
  function carregar(k) {
    if (!cache.has(k)) {
      const img = new Image();
      img.src = `${base}/fontes/f${String(k).padStart(5, '0')}.jpg`;
      cache.set(k, img.decode().then(() => img));
      for (const c of cache.keys()) if (c < k - 3) cache.delete(c);
    }
    return cache.get(k);
  }

  function cobrir(img, escala, dx = 0) {
    const s = Math.max(W / img.width, H / img.height) * escala;
    const w = img.width * s, h = img.height * s;
    ctx.drawImage(img, (W - w) / 2 + dx, (H - h) / 2, w, h);
  }

  function desenharClipe(img, t) {
    let j = 0;
    while (j + 1 < segs.length && segs[j + 1].de <= t) j++;
    const seg = segs[j];
    const idade = t - seg.de;
    const tr = clamp(idade / cfg.transicao);
    const forca = 1 - saida(tr);
    const soco = seg.efeito === 'nenhum' ? 0 : cfg.soco * (1 - saida(idade / 0.3));
    const escala = 1 + soco + 0.03 * clamp(idade / Math.max(0.6, seg.ate - seg.de));
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    const borrao = (seg.efeito === 'zoom' || seg.efeito === 'giro') && tr < 1 ? ` blur(${(10 * forca * u).toFixed(1)}px)` : '';
    ctx.filter = cfg.cor + borrao;
    cobrir(img, escala);
    if (tr < 1 && seg.efeito === 'zoom') {
      for (let n = 1; n <= 5; n++) { ctx.globalAlpha = 0.22 * forca; cobrir(img, escala * (1 + n * 0.05 * forca)); }
    } else if (tr < 1 && seg.efeito === 'giro') {
      const lado = seg.i % 2 ? 1 : -1;
      for (let n = 1; n <= 5; n++) { ctx.globalAlpha = 0.22 * forca; cobrir(img, escala * 1.08, lado * n * W * 0.05 * forca); }
    }
    ctx.restore();
    if (tr < 1 && seg.efeito === 'flash') {
      ctx.globalAlpha = 0.8 * (1 - tr) ** 2;
      ctx.fillStyle = cfg.texto;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    // vinheta e um escuro leve atrás da letra
    const v = ctx.createRadialGradient(W / 2, H * 0.5, W * 0.35, W / 2, H * 0.5, H * 0.62);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, `rgba(0,0,0,${cfg.vinheta})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    const yl = H * cfg.letra.y;
    const g = ctx.createLinearGradient(0, yl - H * 0.14, 0, yl + H * 0.14);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, yl - H * 0.14, W, H * 0.28);
  }

  // ---- letra: uma linha da música por vez
  const FS = cfg.letra.tamanho * u;
  const limpa = (w) => w.toLowerCase().replace(/[.,;:]+$/, '');
  const linhas = [];
  for (const p of palavras) {
    if (!linhas.length || linhas.at(-1).linha !== p.linha) linhas.push({ linha: p.linha, palavras: [] });
    linhas.at(-1).palavras.push({ ...p, texto: limpa(p.palavra) });
  }
  linhas.forEach((l, i) => {
    l.inicio = l.palavras[0].inicio - cfg.antecipa;
    const ultima = l.palavras.at(-1).fim + 1.2;
    l.fim = Math.min(ultima, (linhas[i + 1]?.palavras[0].inicio ?? Infinity) - cfg.antecipa);
  });
  const fonteDe = (p, tam = FS) => (p.fimDeLinha ? `italic 800 ${tam * 1.3}px ${F}` : `700 ${tam}px ${F}`);
  const esticar = (p) => (p.fimDeLinha ? 'condensed' : 'normal');

  const layouts = new Map();
  function layout(l) {
    if (layouts.has(l)) return layouts.get(l);
    const esp = FS * 0.3;
    const rows = [[]];
    let larg = 0;
    for (const p of l.palavras) {
      ctx.font = fonteDe(p);
      ctx.fontStretch = esticar(p);
      const w = ctx.measureText(p.texto).width;
      if (rows.at(-1).length && larg + esp + w > W * cfg.letra.largura) { rows.push([]); larg = 0; }
      larg += (rows.at(-1).length ? esp : 0) + w;
      rows.at(-1).push({ p, w });
    }
    const alt = FS * 1.35;
    const topo = H * cfg.letra.y - ((rows.length - 1) * alt) / 2;
    const itens = [];
    rows.forEach((r, k) => {
      let x = W / 2 - (r.reduce((s, it) => s + it.w, 0) + esp * (r.length - 1)) / 2;
      for (const it of r) { itens.push({ ...it, x, y: topo + k * alt }); x += it.w + esp; }
    });
    layouts.set(l, itens);
    return itens;
  }

  function desenharLetra(t) {
    const l = linhas.find((x) => x.inicio <= t && t < x.fim);
    if (!l) return;
    const some = clamp((l.fim - t) / 0.12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const it of layout(l)) {
      const idade = t - (it.p.inicio - cfg.antecipa);
      if (idade < 0) continue;
      const e = saida(idade / 0.14);
      ctx.save();
      ctx.globalAlpha = e * some;
      ctx.font = fonteDe(it.p);
      ctx.fontStretch = esticar(it.p);
      const y = it.y + (1 - e) * FS * 0.35;
      if (it.p.fimDeLinha) {
        ctx.shadowColor = 'rgba(255,248,242,0.75)';
        ctx.shadowBlur = FS * 0.3;
        ctx.lineWidth = FS * 0.07;
        ctx.strokeStyle = cfg.texto;
        ctx.lineJoin = 'round';
        ctx.strokeText(it.p.texto, it.x, y);
        ctx.shadowBlur = 0;
        ctx.fillStyle = cfg.destaque;
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = FS * 0.35;
        ctx.fillStyle = cfg.texto;
      }
      ctx.fillText(it.p.texto, it.x, y);
      ctx.restore();
    }
  }

  async function quadro(t) {
    const k = clamp(Math.round(t * montagem.fps), 0, montagem.quadros - 1);
    const img = await carregar(k);
    for (let j = 1; j <= 3 && k + j < montagem.quadros; j++) carregar(k + j).catch(() => {});
    desenharClipe(img, t);
    desenharLetra(t);
    desenharShepard(ctx, W, H, cfg.shepard, t, energia(t), cfg.texto);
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
