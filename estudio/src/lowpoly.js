// Utilitários de modelagem low-poly (vindos de ferramentas/perfil-3d/src/comum.js):
// materiais chapados, geometria "feita à mão", malhas, grupos e booleanas para vistas em corte.

import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Brush, Evaluator, SUBTRACTION, ADDITION, INTERSECTION } from 'three-bvh-csg';

export { THREE };

// ---------------------------------------------------------------- aleatório
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- materiais
const cacheMat = new Map();
let ambienteAtual = null; // mapa de ambiente do palco (para envInt por material)
export function definirAmbiente(env) { ambienteAtual = env; }
/** Material chapado (flat shading). */
export function mat(cor, o = {}) {
  const chave = JSON.stringify([cor, o]);
  if (cacheMat.has(chave)) return cacheMat.get(chave);
  const m = new THREE.MeshStandardMaterial({
    color: cor,
    flatShading: true,
    roughness: o.rugosidade ?? 0.78,
    metalness: o.metal ?? 0,
    emissive: o.emissivo ?? 0x000000,
    emissiveIntensity: o.brilho ?? 1,
    transparent: o.opacidade !== undefined && o.opacidade < 1,
    opacity: o.opacidade ?? 1,
    side: o.dupla ? THREE.DoubleSide : THREE.FrontSide,
    depthWrite: o.depthWrite ?? true,
  });
  // com scene.environment o three ignora envMapIntensity; por isso o mapa vai no material
  if (o.envInt !== undefined && ambienteAtual) { m.envMap = ambienteAtual; m.envMapIntensity = o.envInt; }
  cacheMat.set(chave, m);
  return m;
}

// ---------------------------------------------------------------- geometria
/** Funde vértices (malha fechada) para que o jitter não abra buracos. */
export function soldar(geo) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

/** Desloca cada vértice um pouco: deixa a forma com cara de low-poly feito à mão. */
export function tremer(geo, amp = 0.05, seed = 1, eixos = [1, 1, 1]) {
  const g = soldar(geo);
  const r = rng(seed);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(
      i,
      p.getX(i) + (r() - 0.5) * 2 * amp * eixos[0],
      p.getY(i) + (r() - 0.5) * 2 * amp * eixos[1],
      p.getZ(i) + (r() - 0.5) * 2 * amp * eixos[2],
    );
  }
  g.computeVertexNormals();
  return g;
}

/** Aplica uma função (x,y,z)->[x,y,z] em cada vértice. */
export function deformar(geo, fn) {
  const g = soldar(geo);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const [x, y, z] = fn(v.x, v.y, v.z, i);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Torno: perfil [[r,y],...] girado com poucos segmentos. */
export function torno(perfil, segs = 12, fase = 0, abertura = Math.PI * 2) {
  return new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), segs, fase, abertura);
}

/** Tubo por pontos (curva Catmull-Rom). */
export function tubo(pontos, raio = 0.05, segs = 12, lados = 5, fechado = false) {
  const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curva, segs, raio, lados, fechado);
}

/** Cilindro entre dois pontos (para pernas, braços, cabos). */
export function haste(a, b, raio = 0.05, lados = 6, mt, raioFim) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(raioFim ?? raio, raio, len, lados, 1);
  const m = malha(g, mt);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

// ---------------------------------------------------------------- objetos
export function malha(geo, material, pos, rot, esc) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true;
  m.receiveShadow = true;
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (esc !== undefined) Array.isArray(esc) ? m.scale.set(...esc) : m.scale.setScalar(esc);
  return m;
}

export function grupo(filhos = [], pos, rot, esc) {
  const g = new THREE.Group();
  for (const f of filhos) if (f) g.add(f);
  if (pos) g.position.set(...pos);
  if (rot) g.rotation.set(...rot);
  if (esc !== undefined) Array.isArray(esc) ? g.scale.set(...esc) : g.scale.setScalar(esc);
  return g;
}

// ---------------------------------------------------------------- CSG
const avaliador = new Evaluator();
avaliador.attributes = ['position', 'normal'];
avaliador.useGroups = true;

function pincel(m) {
  // a geometria já vai em coordenadas de mundo (o resultado do three-bvh-csg sai no
  // referencial do primeiro pincel; assim tudo fica no mesmo referencial)
  m.updateWorldMatrix(true, false);
  const g = soldar(m.geometry);
  g.applyMatrix4(m.matrixWorld);
  const b = new Brush(g, m.material);
  b.updateMatrixWorld();
  return b;
}

/**
 * Operação booleana. `base` e `outros` são Meshes já posicionadas (em coordenadas de mundo,
 * sem pai). As faces do corte herdam o material de quem cortou: ótimo para vistas em corte.
 */
export function booleana(base, outros, op = 'sub') {
  const tipo = { sub: SUBTRACTION, add: ADDITION, int: INTERSECTION }[op];
  let atual = pincel(base);
  for (const o of [].concat(outros)) {
    atual = avaliador.evaluate(atual, pincel(o), tipo);
  }
  const res = new THREE.Mesh(atual.geometry, atual.material);
  res.castShadow = res.receiveShadow = true;
  return res;
}


// ---------------------------------------------------------------- peças prontas
/** Boneco da referência: cilindro (corpo) + esfera (cabeça). Pés em y = 0. */
export function boneco({ cor = '#2f6fe0', pele = '#f2c79b', altura = 1.0 } = {}) {
  const corpo = malha(new THREE.CylinderGeometry(0.17, 0.2, altura * 0.62, 10), mat(cor), [0, altura * 0.31, 0]);
  const cabeca = malha(new THREE.IcosahedronGeometry(0.17, 1), mat(pele), [0, altura * 0.62 + 0.17, 0]);
  return grupo([corpo, cabeca]);
}

/** Seta vermelha 3D apontando para baixo (-y), ponta em (0,0,0). Gire o grupo para mudar a direção. */
export function seta({ cor = '#ff4b3a', tam = 1 } = {}) {
  const m = mat(cor, { emissivo: cor, brilho: 0.25 });
  const ponta = malha(new THREE.ConeGeometry(0.22 * tam, 0.4 * tam, 4), m, [0, 0.2 * tam, 0], [Math.PI, 0, 0]);
  const haste_ = malha(new THREE.BoxGeometry(0.12 * tam, 0.55 * tam, 0.12 * tam), m, [0, 0.67 * tam, 0]);
  return grupo([ponta, haste_]);
}
