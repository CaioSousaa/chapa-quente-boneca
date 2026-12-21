// Motor dos episódios: monta o palco three.js em 9:16, carrega tempos e cena do episódio,
// e desenha cada quadro (3D + rótulos + legenda palavra por palavra) num canvas final.
//
// A cena do episódio fica em <pasta-do-episodio>/cena.js e exporta:
//   config  { ceu: [topo, horizonte], neblina: [cor, perto, longe], luz: {...}, exposicao,
//             destaques: ['palavra', ...], cartela: 'texto fixo no topo', censura: {...} }
//   montar(ctx) -> { camera: [{ t, pos, alvo, fov? }, ...] | (t) => ({ pos, alvo, fov }),
//                    atualizar(t), rotulos: [{ texto, de, ate, alvo }] }
// ctx traz THREE, palco, tempos (frases, palavras, quando) e o tamanho do quadro.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { definirAmbiente } from './lowpoly.js';

const AMARELO = '#ffd23f';
const PIXEL_SYNC = new Uint8Array(4);
const CENSURA_PADRAO = { merda: 'm*rda', porra: 'p*rra', porrinha: 'p*rrinha', porrada: 'p*rrada', caralho: 'c*ralho', cacete: 'c*cete', bosta: 'b*sta', cagada: 'c*gada' };

export const normaliza = (p) =>
  p.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------------------------------------------------------------- tempos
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
  /** n-ésima ocorrência (1 = primeira) de uma palavra ou trecho: { inicio, fim, indice }. */
  function quando(trecho, n = 1) {
    const alvo = trecho.split(/\s+/).map(normaliza);
    let achou = 0;
    for (let i = 0; i + alvo.length <= norm.length; i++) {
      if (alvo.every((w, k) => norm[i + k] === w) && ++achou === n) {
        return { inicio: palavras[i].inicio, fim: palavras[i + alvo.length - 1].fim, indice: i };
      }
    }
    throw new Error(`quando: "${trecho}" (${n}ª) não está no roteiro`);
  }
  return { palavras, frases, duracao, quando, frase: (i) => frases[i] };
}

// ---------------------------------------------------------------- céu
function texturaCeu(topo, horizonte) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 512;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, topo);
  g.addColorStop(1, horizonte);
  x.fillStyle = g;
  x.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- palco
export function criarPalco(W, H, cfg = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = cfg.exposicao ?? 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const [topo, horiz] = cfg.ceu ?? ['#5aa9f0', '#d9f1ff'];
  scene.background = texturaCeu(topo, horiz);
  if (cfg.neblina) scene.fog = new THREE.Fog(...cfg.neblina);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = cfg.ambiente ?? 0.45;
  definirAmbiente(scene.environment);

  const camera = new THREE.PerspectiveCamera(cfg.fov ?? 45, W / H, 0.05, 500);

  const L = cfg.luz ?? {};
  const hemi = new THREE.HemisphereLight(L.ceu ?? 0xdff1ff, L.chao ?? 0x7a8a5a, L.hemi ?? 1.0);
  const sol = new THREE.DirectionalLight(L.corSol ?? 0xfff1dc, L.sol ?? 2.4);
  sol.position.set(...(L.posSol ?? [12, 20, 10]));
  sol.castShadow = true;
  const mapa = W >= 1500 ? 4096 : 2048;
  sol.shadow.mapSize.set(mapa, mapa);
  const ext = L.extSombra ?? 25;
  Object.assign(sol.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 0.5, far: 120 });
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 4;
  const preench = new THREE.DirectionalLight(L.corPreench ?? 0xdfe9ff, L.preench ?? 0.6);
  preench.position.set(-10, 6, -8);
  scene.add(hemi, sol, sol.target, preench);

  return { renderer, scene, camera, hemi, sol, preench, W, H };
}

/** Faz a sombra do sol acompanhar uma região (chame no atualizar quando a cena muda de lugar). */
export function focarSombra(palco, centro) {
  const { sol } = palco;
  const c = new THREE.Vector3(...centro);
  const off = sol.position.clone().sub(sol.target.position);
  sol.target.position.copy(c);
  sol.position.copy(c).add(off);
  sol.target.updateMatrixWorld();
}

// ---------------------------------------------------------------- câmera
function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
}

/**
 * Caminho de câmera por pontos-chave { t, pos, alvo, fov?, corte? }.
 * Entre as chaves a câmera passa por uma curva suave (Catmull-Rom), sem parar em cada chave.
 * `corte: true` numa chave faz um corte seco para ela (use pouco).
 */
export function caminhoCamera(chaves) {
  const k = [...chaves].sort((a, b) => a.t - b.t);
  return (t) => {
    if (t <= k[0].t) return k[0];
    if (t >= k[k.length - 1].t) return k[k.length - 1];
    let i = 0;
    while (k[i + 1].t <= t) i++;
    const a = k[i], b = k[i + 1];
    if (b.corte) return a;
    const u = (t - a.t) / (b.t - a.t);
    const us = u * u * (3 - 2 * u) * 0.35 + u * 0.65; // um pouco de aceleração nas pontas
    // um corte seco quebra a curva: a chave do outro lado do corte não puxa a câmera
    const p0 = a.corte ? a : k[Math.max(0, i - 1)];
    const prox = k[Math.min(k.length - 1, i + 2)];
    const p3 = prox.corte ? b : prox;
    const c = (campo) => [0, 1, 2].map((e) => catmull(p0[campo][e], a[campo][e], b[campo][e], p3[campo][e], us));
    return { pos: c('pos'), alvo: c('alvo'), fov: (a.fov ?? 45) + ((b.fov ?? 45) - (a.fov ?? 45)) * us };
  };
}

// ---------------------------------------------------------------- legenda e rótulos (2D)
function textoLegenda(palavra, censura) {
  let p = palavra.replace(/^[^\wÀ-ÿ*]+|[^\wÀ-ÿ*]+$/g, '');
  const n = normaliza(p);
  if (censura[n]) p = censura[n];
  return p.charAt(0).toUpperCase() + p.slice(1);
}

/** Índices das palavras que viram amarelo: as que vêm depois de "Esse é o" / "Essa é a" / "Isso é" e os destaques. */
function indicesDestaque(palavras, destaques) {
  const norm = palavras.map((p) => normaliza(p.palavra));
  const set = new Set();
  const dest = new Set((destaques ?? []).map(normaliza));
  for (let i = 0; i < norm.length; i++) {
    if (dest.has(norm[i])) set.add(i);
    const gatilho =
      ((norm[i] === 'esse' || norm[i] === 'essa') && norm[i + 1] === 'e' && ['o', 'a'].includes(norm[i + 2])) ? i + 3
        : (norm[i] === 'isso' && norm[i + 1] === 'e') ? i + 2 : -1;
    if (gatilho < 0) continue;
    for (let j = gatilho; j < norm.length; j++) {
      set.add(j);
      if (/[.!?:]$/.test(palavras[j].palavra)) break;
    }
  }
  return set;
}

function contornado(x, texto, px, py, cor, tam, contorno) {
  x.lineJoin = 'round';
  x.miterLimit = 2;
  x.strokeStyle = 'rgba(0,0,0,0.95)';
  x.lineWidth = contorno;
  x.strokeText(texto, px, py);
  x.fillStyle = cor;
  x.fillText(texto, px, py);
}

export function criarSobreposicao(W, H, tempos, cfg, cenaRotulos, camera) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const x = canvas.getContext('2d');
  const censura = { ...CENSURA_PADRAO, ...(cfg.censura ?? {}) };
  const amarelos = indicesDestaque(tempos.palavras, cfg.destaques);
  const P = tempos.palavras;
  const v = new THREE.Vector3();

  function legenda(t) {
    let i = -1;
    for (let k = 0; k < P.length && P[k].inicio <= t; k++) i = k;
    if (i < 0) return;
    const desde = t - P[i].inicio;
    const escala = 1 + 0.18 * Math.max(0, 1 - desde / 0.09);
    const tam = Math.round(H * 0.047 * escala);
    x.font = `800 ${tam}px Montserrat`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,0,0,0.35)';
    x.shadowBlur = tam * 0.25;
    contornado(x, textoLegenda(P[i].palavra, censura), W / 2, H * (cfg.alturaLegenda ?? 0.64),
      amarelos.has(i) ? AMARELO : '#ffffff', tam, tam * 0.2);
    x.shadowBlur = 0;
  }

  function rotulos(t) {
    for (const r of cenaRotulos) {
      if (t < r.de || t > r.ate + 0.25) continue;
      const alvo = r.alvo?.isObject3D ? r.alvo.getWorldPosition(v) : v.set(...r.alvo);
      const s = v.clone().project(camera);
      if (s.z > 1) continue;
      const entradaPop = Math.min(1, (t - r.de) / 0.25);
      const c1 = 1.70158, c3 = c1 + 1, e = entradaPop - 1;
      const esc = t > r.ate ? 1 - (t - r.ate) / 0.25 : 1 + c3 * e ** 3 + c1 * e ** 2;
      if (esc <= 0) continue;
      const px = (s.x * 0.5 + 0.5) * W;
      const py = (-s.y * 0.5 + 0.5) * H + (r.deslocY ?? -H * 0.04);
      const tam = Math.round(H * 0.03);
      x.save();
      x.translate(Math.min(W * 0.88, Math.max(W * 0.12, px)), Math.max(H * 0.17, py));
      x.scale(esc, esc);
      x.font = `800 ${tam}px Montserrat`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      contornado(x, r.texto.toUpperCase(), 0, 0, AMARELO, tam, tam * 0.24);
      x.restore();
    }
  }

  function cartela() {
    if (!cfg.cartela) return;
    const tam = Math.round(H * 0.021);
    x.font = `800 ${tam}px Montserrat`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const larg = x.measureText(cfg.cartela).width + tam * 1.6;
    const y = H * 0.125;
    x.fillStyle = 'rgba(10,10,14,0.62)';
    x.beginPath();
    x.roundRect(W / 2 - larg / 2, y - tam * 0.95, larg, tam * 1.9, tam * 0.5);
    x.fill();
    x.fillStyle = '#ffffff';
    x.fillText(cfg.cartela, W / 2, y + tam * 0.05);
  }

  return {
    canvas,
    desenhar(t, fundo) {
      x.clearRect(0, 0, W, H);
      x.drawImage(fundo, 0, 0, W, H);
      rotulos(t);
      cartela();
      legenda(t);
    },
  };
}

// ---------------------------------------------------------------- episódio
export async function iniciar({ ep, W, H, duracao }) {
  await document.fonts.load('800 40px Montserrat');
  const palavras = await (await fetch(`/projeto/${ep}/palavras.json`)).json();
  const tempos = montarTempos(palavras, duracao);
  const mod = await import(`/projeto/${ep}/cena.js`);
  const cfg = mod.config ?? {};
  const palco = criarPalco(W, H, cfg);
  const cena = await mod.montar({ THREE, palco, tempos, W, H, focarSombra: (c) => focarSombra(palco, c) });
  const cam = typeof cena.camera === 'function' ? cena.camera : caminhoCamera(cena.camera);
  const sobre = criarSobreposicao(W, H, tempos, cfg, cena.rotulos ?? [], palco.camera);

  function quadro(t) {
    cena.atualizar?.(t);
    const c = cam(t);
    palco.camera.position.set(...c.pos);
    palco.camera.fov = c.fov ?? cfg.fov ?? 45;
    palco.camera.updateProjectionMatrix();
    palco.camera.lookAt(...c.alvo);
    palco.camera.updateMatrixWorld();
    palco.renderer.render(palco.scene, palco.camera);
    // GPU (RTX via PRIME/ANGLE): without syncing, the frame is sometimes read before drawing finishes and parts
    // vanish for one frame (face, hat, oil). A 1-pixel readPixels forces the GPU to finish (pilot Ep. 36, 05/11/2026).
    // The sync alone still let 1 to 3 bad frames through per video, so the frame is drawn a second time after
    // syncing (06/11/2026).
    { const gl = palco.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, PIXEL_SYNC);
      palco.renderer.render(palco.scene, palco.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, PIXEL_SYNC); }
    sobre.desenhar(t, palco.renderer.domElement);
    return sobre.canvas;
  }
  return { quadro, tempos };
}
