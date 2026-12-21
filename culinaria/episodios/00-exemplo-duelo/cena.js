// Cena de teste da linha "Comida de petista x bolsonarista" (12/11/2026). Ela usa fichas FICTÍCIAS
// (exemplo-a e exemplo-b), só para conferir corpo, camisetas e cabeça. Um episódio de verdade carrega
// as fichas que o agente de personagens escreve em culinaria/politicos/fichas/.
// Plano 1: os dois de frente, lado a lado, com a Cozinheira (jurada) no meio e as placas de nome.
// Plano 2: close no lado amarelo. Plano 3: close no lado vermelho. Plano 4: a jurada.
import { THREE, mat, malha } from 'lowpoly';
import { Cozinheira } from './modelos.js';
import { Politico } from './personagens.js';
import { Tela, placaLinhas, orb, roteiroCamera } from './calmo.js';

const A = { nome: 'EXEMPLO A', pele: '#e0ac85', formato: 'redondo', cabelo: { estilo: 'calvo', cor: '#d8d4cc' }, barba: { estilo: 'cheia', cor: '#cfcac0' }, oculos: 'nenhum', sobrancelha: { cor: '#bdb7ac', grossura: 1.2 }, idade: 'idoso' };
const B = { nome: 'EXEMPLO B', pele: '#c98e6a', formato: 'fino', cabelo: { estilo: 'lado', cor: '#2a1c14' }, barba: { estilo: 'nenhuma' }, oculos: 'aro-fino', idade: 'jovem' };

export const config = {
  ceu: ['#fdf1e2', '#fdf1e2'],
  fov: 40,
  destaques: ['petista', 'bolsonarista'],
  alturaLegenda: 0.66,
};

export function montar({ palco, tempos, W, H }) {
  const { scene } = palco;
  const q = (p, n = 1) => tempos.quando(p, n).inicio;

  scene.add(malha(new THREE.PlaneGeometry(30, 30), mat('#e9d7bd'), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  scene.add(malha(new THREE.BoxGeometry(12, 4, 0.2), mat('#f6e6cf'), [0, 2, -2]));
  // duas bancadas, uma de cada cor
  scene.add(malha(new THREE.BoxGeometry(1.1, 0.9, 0.6), mat('#ffd21f'), [-1.1, 0.45, -0.7]));
  scene.add(malha(new THREE.BoxGeometry(1.1, 0.9, 0.6), mat('#d7261e'), [1.1, 0.45, -0.7]));

  const am = new Politico(B, '22');
  am.g.position.set(-1.1, 0, 0);
  const vm = new Politico(A, '13');
  vm.g.position.set(1.1, 0, 0);
  const chef = new Cozinheira();
  chef.g.position.set(0, 0, 0.5);
  scene.add(am.g, vm.g, chef.g);

  const tela = new Tela(W, H);
  const nomeA = placaLinhas([B.nome], { faixa: false, lh: 0.09, fonte: 0.6, larg: 0.4, borda: '#c9a100' });
  const nomeV = placaLinhas([A.nome], { faixa: false, lh: 0.09, fonte: 0.6, larg: 0.4, borda: '#d7261e' });
  scene.add(nomeA, nomeV);

  const tA = q('Do'), tV = q('Do', 2), tJ = q('E aí');
  const camera = roteiroCamera([
    { t: 0, de: orb(W, H, [0, 0.85, 0], 8.2, 0, 8, 40, 0.55), ate: orb(W, H, [0, 0.85, 0], 7.6, 0, 8, 40, 0.55) },
    { t: tA, voo: 0.7, de: orb(W, H, [-1.1, 1.15, 0], 2.6, 10, 5, 40, 0.6), ate: orb(W, H, [-1.1, 1.15, 0], 2.4, 10, 5, 40, 0.6) },
    { t: tV, voo: 0.7, de: orb(W, H, [1.1, 1.15, 0], 2.6, -10, 5, 40, 0.6), ate: orb(W, H, [1.1, 1.15, 0], 2.4, -10, 5, 40, 0.6) },
    { t: tJ, voo: 0.7, de: orb(W, H, [0, 1.15, 0.5], 2.6, 0, 5, 40, 0.6) },
  ]);

  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    const plano1 = t < tA - 0.1;
    tela.janela(nomeA, t, plano1 ? -1 : tA, plano1 ? tA - 0.1 : tV - 0.1, plano1 ? 0.22 : 0.5, 0.2, 0.36, nomeA.userData.larg, 0.4);
    if (t >= tV - 0.1 && t < tJ) tela.janela(nomeV, t, tV, tJ - 0.1, 0.5, 0.2, 0.36, nomeV.userData.larg, 0.4);
    else tela.janela(nomeV, t, -1, tA - 0.1, 0.78, 0.2, 0.36, nomeV.userData.larg, 0.4);
    nomeA.userData.set([1]); nomeV.userData.set([1]);
    am.maos({ a: { local: [-0.22, 0.95 + 0.05 * Math.sin(t * 3), 0.25] } });
    vm.maos({ b: { local: [0.22, 0.95 + 0.05 * Math.cos(t * 3), 0.25] } });
    chef.expressao(t < tJ ? 'feliz' : 'meh');
  }
  return { camera, atualizar, rotulos: [] };
}
