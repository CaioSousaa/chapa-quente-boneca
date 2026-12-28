// Tempo e movimento: quadros-chave, piscar, olhar, caminhada, fala e câmera 2D.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const suave = (u) => u * u * (3 - 2 * u);
export const suave2 = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const saida = (u) => 1 - Math.pow(1 - u, 3);
export const volta = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/** Interpola quadros-chave [[t, v], ...]; v pode ser número ou array. */
export function k(t, pares, ease = suave2) {
  if (t <= pares[0][0]) return pares[0][1];
  for (let i = 0; i < pares.length - 1; i++) {
    const [t0, v0] = pares[i], [t1, v1] = pares[i + 1];
    if (t < t1) {
      const u = ease((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], u)) : lerp(v0, v1, u);
    }
  }
  return pares[pares.length - 1][1];
}

/** Valor discreto: [[t, valor], ...] → último cujo t já passou. */
export function passo(t, pares) {
  let v = pares[0][1];
  for (const [ti, vi] of pares) if (t >= ti) v = vi;
  return v;
}

/** 0..1, pulso curto de piscada em intervalos irregulares. */
export function piscar(t, seed = 0) {
  const per = 3.1;
  const tt = t + seed * 1.37;
  const i = Math.floor(tt / per);
  const local = tt - i * per - (0.3 + hash(i + seed * 13) * (per - 0.8));
  if (local < 0 || local > 0.17) return 0;
  return Math.sin((local / 0.17) * Math.PI);
}

/** Pequenas mudanças de direção do olhar a cada ~1.6 s. */
export function olharIdle(t, seed = 0) {
  const per = 1.6;
  const f = t / per + seed * 0.37;
  const i = Math.floor(f);
  const p = (n) => [(hash(n * 3 + seed) - 0.5) * 0.5, (hash(n * 5 + seed + 2) - 0.5) * 0.3];
  const a = p(i), b = p(i + 1);
  const u = suave(clamp((f - i - 0.85) / 0.15));
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
}

/** Caminhada de x0 a x1 entre t0 e t1 → { x, fase, andar }. */
export function andar(t, t0, t1, x0, x1, passada = 52) {
  if (t <= t0) return { x: x0, fase: 0, andar: 0 };
  if (t >= t1) return { x: x1, fase: 0, andar: 0 };
  const u = (t - t0) / (t1 - t0);
  const uu = 0.82 * u + 0.18 * suave(u);
  const x = lerp(x0, x1, uu);
  return { x, fase: (Math.abs(x - x0) / passada) * Math.PI, andar: clamp(Math.min(u, 1 - u) * 10), dir: Math.sign(x1 - x0) };
}

/** Abertura da boca a partir do volume da voz, só dentro das faixas de fala. */
export function falar(vol, t, faixas) {
  for (const [de, ate] of faixas) {
    if (t >= de && t <= ate) return clamp((vol(t) - 0.1) * 1.8);
  }
  return 0;
}

// ---------------------------------------------------------------- câmera
/** chaves: [[t, x, y, zoom], ...] no espaço do mundo (480×854 = zoom 1). */
export function camera(t, chaves) {
  const v = k(t, chaves.map((c) => [c[0], [c[1], c[2], c[3]]]), suave2);
  return { x: v[0] + Math.sin(t * 0.8) * 1.6, y: v[1] + Math.sin(t * 1.1 + 1) * 1.2, z: v[2] };
}

export function limitar(c, larg, alt) {
  const hw = 240 / c.z, hh = 427 / c.z;
  c.x = clamp(c.x, hw, larg - hw);
  c.y = clamp(c.y, hh, alt - hh);
  return c;
}

export function aplicarCamera(ctx, c, W, H) {
  const s = (c.z * W) / 480;
  ctx.translate(W / 2, H / 2);
  ctx.scale(s, s);
  ctx.translate(-c.x, -c.y);
}

export function projetar(c, W, H, x, y) {
  const s = (c.z * W) / 480;
  return [W / 2 + (x - c.x) * s, H / 2 + (y - c.y) * s];
}
