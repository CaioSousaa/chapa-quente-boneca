// Renderiza um episódio: cena 3D + legenda + áudio -> mp4 9:16.
//
// Uso (na raiz do projeto ou dentro de estudio/):
//   node estudio/render.mjs <pasta-do-episodio>                 -> render/preview-480p.mp4 (ou -v2, -v3...)
//   node estudio/render.mjs <pasta> --res=1080                  -> render/final-1080p.mp4 (padrão das entregas)
//   node estudio/render.mjs <pasta> --res=4k                    -> render/final-4k.mp4 (só com aval do usuário)
//   node estudio/render.mjs <pasta> --quadros=0,3.5,12          -> PNGs em render/quadros/ para conferir a cena
//   node estudio/render.mjs <pasta> --de=20 --ate=35            -> só um trecho (render/trecho-480p.mp4)
//   --fps=30 (padrão)   --swiftshader (WebGL por software, se a GPU falhar)
//
// A pasta precisa ter audio.mp3, palavras.json (ferramentas/tempos.py) e cena.js.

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
if (!pastaArg) { console.error('uso: node estudio/render.mjs <pasta-do-episodio> [--res=480|4k] [--quadros=t1,t2] [--de= --ate=]'); process.exit(1); }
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

// ---------------------------------------------------------------- ffmpeg (o do imageio-ffmpeg, em ferramentas/.venv)
function acharFfmpeg() {
  const lib = path.join(RAIZ, 'ferramentas', '.venv', 'lib');
  for (const py of fs.existsSync(lib) ? fs.readdirSync(lib) : []) {
    const dir = path.join(lib, py, 'site-packages', 'imageio_ffmpeg', 'binaries');
    const exe = fs.existsSync(dir) && fs.readdirSync(dir).find((f) => f.startsWith('ffmpeg'));
    if (exe) return path.join(dir, exe);
  }
  return 'ffmpeg';
}
const FFMPEG = acharFfmpeg();
const info = spawnSync(FFMPEG, ['-hide_banner', '-i', path.join(pasta, 'audio.mp3')], { encoding: 'utf8' }).stderr;
const [, hh, mm, ss] = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
const duracaoAudio = Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
const ate = Number(opt('ate', String(duracaoAudio + 0.6)));

// ---------------------------------------------------------------- servidor (estudio em /, projeto em /projeto/)
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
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

// ---------------------------------------------------------------- Chromium
function acharChromium() {
  const cache = path.join(os.homedir(), '.cache', 'ms-playwright');
  const dirs = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]);
  for (const d of dirs) {
    const exe = path.join(cache, d, 'chrome-linux64', 'chrome');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('Chromium do Playwright não encontrado em ~/.cache/ms-playwright');
}
const flagsGL = args.includes('--swiftshader')
  ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  : ['--use-angle=gl-egl', '--use-gl=angle', '--ignore-gpu-blocklist', '--enable-gpu'];
// GPU NVIDIA (RTX 4050) via PRIME offload: sem isso o Chromium headless cai no SwiftShader (CPU), cerca de 160 vezes mais lento.
const envGPU = args.includes('--swiftshader') ? {} : {
  __NV_PRIME_RENDER_OFFLOAD: '1',
  __GLX_VENDOR_LIBRARY_NAME: 'nvidia',
  __EGL_VENDOR_LIBRARY_FILENAMES: '/usr/share/glvnd/egl_vendor.d/10_nvidia.json',
};
const navegador = await chromium.launch({ executablePath: acharChromium(), headless: true, args: flagsGL, env: { ...process.env, ...envGPU } });
const pagina = await navegador.newPage({ viewport: { width: 400, height: 700 } });
pagina.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || process.env.DEBUG) console.log(`[navegador:${m.type()}] ${m.text()}`); });
pagina.on('pageerror', (e) => console.log(`[navegador:erro] ${e.message}`));

const dataURLparaBuffer = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

try {
  await pagina.goto(`${ORIGEM}/index.html?ep=${encodeURIComponent(ep)}&w=${W}&h=${H}&dur=${duracaoAudio}`);
  await pagina.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 300000 });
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
      '-c:v', 'libx264', '-preset', res === '4k' ? 'slow' : 'medium', '-crf', res === '4k' ? '16' : '20', '-pix_fmt', 'yuv420p',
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
