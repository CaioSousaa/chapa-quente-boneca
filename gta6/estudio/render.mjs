// Renderiza um episódio 2D: cena chibi + legenda + áudio -> mp4 9:16.
// Adaptado do ChapaQuente/boneca/estudio/render.mjs para macOS + estilo 2D.
//
// Uso:
//   node gta6/estudio/render.mjs <pasta-do-episodio>                 -> render/preview-480p.mp4
//   node gta6/estudio/render.mjs <pasta> --res=1080                  -> render/final-1080p.mp4
//   node gta6/estudio/render.mjs <pasta> --quadros=0,3.5,12          -> PNGs em render/quadros/
//   node gta6/estudio/render.mjs <pasta> --de=20 --ate=35            -> trecho
//   --fps=30 (padrão)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ESTUDIO = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(ESTUDIO, '..');
const RES = { 480: [480, 854], 720: [720, 1280], 1080: [1080, 1920], '4k': [2160, 3840] };

const args = process.argv.slice(2);
const opt = (nome, padrao) => (args.find((a) => a.startsWith(`--${nome}=`)) ?? `=${padrao ?? ''}`).split('=')[1];
const pastaArg = args.find((a) => !a.startsWith('--'));
if (!pastaArg) { console.error('uso: node gta6/estudio/render.mjs <pasta-do-episodio> [--res=480|1080] [--quadros=t1,t2]'); process.exit(1); }
const pasta = path.resolve(process.cwd(), pastaArg);
const ep = path.relative(RAIZ, pasta);
const res = opt('res', '480');
const [W, H] = RES[res] ?? (() => { throw new Error(`resolução desconhecida: ${res}`); })();
const fps = Number(opt('fps', '30'));
const quadros = opt('quadros') ? opt('quadros').split(',').map(Number) : null;
const de = Number(opt('de', '0'));

for (const f of ['audio.mp3', 'palavras.json', 'cena.js']) {
  if (!fs.existsSync(path.join(pasta, f))) { console.error(`falta ${f} em ${ep}`); process.exit(1); }
}

// ---------------------------------------------------------------- ffmpeg
function acharFfmpeg() {
  const home = os.homedir();
  const caminhos = [
    path.join(home, 'bin', 'ffmpeg'),
    '/opt/homebrew/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
  ];
  for (const c of caminhos) { if (fs.existsSync(c)) return c; }
  return 'ffmpeg';
}
const FFMPEG = acharFfmpeg();
const info = spawnSync(FFMPEG, ['-hide_banner', '-i', path.join(pasta, 'audio.mp3')], { encoding: 'utf8' }).stderr;
const [, hh, mm, ss] = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
const duracaoAudio = Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
const ate = Number(opt('ate', String(duracaoAudio + 0.6)));

// ---------------------------------------------------------------- servidor
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const servidor = http.createServer((req, resp) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const [base, rel] = p.startsWith('/projeto/') ? [RAIZ, p.slice('/projeto'.length)] : [ESTUDIO, p];
  const arq = path.join(base, rel);
  if (!arq.startsWith(base) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { resp.writeHead(404).end(); return; }
  resp.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(arq).pipe(resp);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const ORIGEM = `http://127.0.0.1:${servidor.address().port}`;

// ---------------------------------------------------------------- Chrome (macOS)
function acharChrome() {
  const caminhos = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    path.join(os.homedir(), 'Applications', 'Google Chrome.app', 'Contents', 'MacOS', 'Google Chrome'),
  ];
  for (const c of caminhos) { if (fs.existsSync(c)) return c; }
  const cache = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(cache)) {
    const dirs = fs.readdirSync(cache).filter((d) => /^chromium/.test(d)).sort().reverse();
    for (const d of dirs) {
      for (const sub of ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux64/chrome']) {
        const exe = path.join(cache, d, sub);
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  throw new Error('Chrome não encontrado');
}

const navegador = await chromium.launch({ executablePath: acharChrome(), headless: true, args: ['--disable-gpu', '--no-sandbox'] });
const pagina = await navegador.newPage({ viewport: { width: W, height: H } });
pagina.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || process.env.DEBUG) console.log(`[nav:${m.type()}] ${m.text()}`); });
pagina.on('pageerror', (e) => console.log(`[nav:erro] ${e.message}`));

const dataURLparaBuffer = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

try {
  await pagina.goto(`${ORIGEM}/index.html?ep=${encodeURIComponent(ep)}&w=${W}&h=${H}&dur=${duracaoAudio}`);
  await pagina.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
  const erro = await pagina.evaluate(() => window.__erro);
  if (erro) throw new Error(erro);

  const dirRender = path.join(pasta, 'render');
  fs.mkdirSync(dirRender, { recursive: true });

  if (quadros) {
    const dirQ = path.join(dirRender, 'quadros');
    fs.mkdirSync(dirQ, { recursive: true });
    for (const t of quadros) {
      const png = await pagina.evaluate((tt) => window.__quadro(tt, 'image/png'), t);
      const arq = path.join(dirQ, `t${t.toFixed(2).padStart(6, '0')}.png`);
      fs.writeFileSync(arq, dataURLparaBuffer(png));
      console.log(path.relative(RAIZ, arq));
    }
  } else {
    let saida;
    if (opt('de') || opt('ate')) saida = path.join(dirRender, `trecho-${res}p.mp4`.replace('4kp', '4k'));
    else if (res === '4k') saida = path.join(dirRender, 'final-4k.mp4');
    else if (res === '1080') saida = path.join(dirRender, 'final-1080p.mp4');
    else {
      saida = path.join(dirRender, `preview-${res}p.mp4`);
      for (let v = 2; fs.existsSync(saida); v++) saida = path.join(dirRender, `preview-${res}p-v${v}.mp4`);
    }
    const ff = spawn(FFMPEG, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-ss', String(de), '-i', path.join(pasta, 'audio.mp3'),
      '-map', '0:v', '-map', '1:a', '-af', 'apad',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', saida,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.ceil((ate - de) * fps);
    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      const jpg = await pagina.evaluate((tt) => window.__quadro(tt), de + i / fps);
      if (!ff.stdin.write(dataURLparaBuffer(jpg))) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 === 0 || i === total - 1) {
        const dec = (Date.now() - t0) / 1000;
        console.log(`quadro ${i + 1}/${total} (${fmt(de + i / fps)})  ${dec.toFixed(0)} s, faltam ~${((dec / (i + 1)) * (total - i - 1)).toFixed(0)} s`);
      }
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error(`ffmpeg saiu com ${c}`)))));
    console.log(`pronto: ${path.relative(RAIZ, saida)}`);
  }
} finally {
  await navegador.close();
  servidor.close();
}
