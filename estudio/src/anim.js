// Funções de tempo para animar as cenas. Toda animação é função pura de t (segundos),
// para que qualquer quadro possa ser renderizado em qualquer ordem.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 0 antes de a, 1 depois de b, linear no meio. */
export const entre = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, x) => a + (b - a) * x;
export const lerp3 = (a, b, x) => [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];

export const suave = (x) => x * x * (3 - 2 * x);
export const saida = (x) => 1 - (1 - x) ** 3;
export const entrada = (x) => x ** 3;
export const vaivem = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Passa um pouco do alvo e volta (bom para "pop"). */
export const elastico = (x) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};

/** Escala de "pop": 0 antes de t0, cresce com leve passada até 1 em `dur` segundos. */
export const pop = (t, t0, dur = 0.35) => (t < t0 ? 0 : elastico(entre(t, t0, t0 + dur)));

/** Faz o objeto surgir em t0 (escala com pop) e sumir em t1 (encolhe). */
export function aparece(obj, t, t0, t1 = Infinity, { dur = 0.35, escala = 1 } = {}) {
  const s = t < t1 ? pop(t, t0, dur) : 1 - saida(entre(t, t1, t1 + 0.25));
  obj.visible = s > 0.001;
  obj.scale.setScalar(Math.max(s, 0.0001) * escala);
}

/** Move o objeto de `de` para `para` entre t0 e t1 (suave). */
export function mover(obj, t, t0, t1, de, para, curva = vaivem) {
  obj.position.set(...lerp3(de, para, curva(entre(t, t0, t1))));
}

/** Ruído determinístico em [-1, 1] para tremidas, partículas etc. */
export function ruido(i, seed = 1) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}
