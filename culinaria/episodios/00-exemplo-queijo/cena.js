// Cena de exemplo do formato CURIOSIDADE ("Como é feito o queijo?"), criada em 10/11/2026 para testar o
// motor recuperado. Ela mostra os três jeitos de usar a Cozinheira fora da cozinha:
//   plano 1: apresentadora grande no canto de baixo à direita, num cenário pastel (pasto + queijo gigante);
//   plano 2: macro "por dentro" do leite (micelas de caseína se juntando com o coalho), sem a Cozinheira;
//   plano 3: a Cozinheira inteira ao lado do queijo, feliz, apontando.
// O texto fixo do topo ("COMO É FEITO? / QUEIJO") fica preso à tela o vídeo inteiro.
// modelos.js (Cozinheira), efeitos.js e calmo.js são cópias locais, como em todo episódio.
import { THREE, mat, malha, grupo } from 'lowpoly';
import { clamp, ruido } from 'anim';
import { Cozinheira } from './modelos.js';
import { instanciado, poe } from './efeitos.js';
import { Tela, placaLinhas, orb, roteiroCamera, S } from './calmo.js';

export const config = {
  ceu: ['#9fd3ff', '#fff3df'],
  neblina: ['#fff3df', 25, 80],
  fov: 40,
  destaques: ['queijo', 'coalho'],
  alturaLegenda: 0.66,
};

export function montar({ palco, tempos, W, H }) {
  const { scene } = palco;
  const q = (p, n = 1) => tempos.quando(p, n).inicio;

  // ---------------------------------------------------------------- cenário 1: pasto pastel com queijo gigante
  scene.add(malha(new THREE.CircleGeometry(40, 24), mat('#9bd77a'), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  for (let i = 0; i < 6; i++) {
    scene.add(malha(new THREE.SphereGeometry(4 + ruido(i) * 2, 10, 6), mat('#86c96a'), [-14 + i * 6, -2.2, -16 - ruido(i, 3) * 6]));
  }
  const queijo = grupo([], [-0.45, 0, -0.9]);
  const AMAR = mat('#f6c945', { rugosidade: 0.6 });
  // roda de queijo com uma fatia tirada (cilindro aberto de 300 graus + as duas faces do corte)
  const ang = (Math.PI * 5) / 3;
  queijo.add(malha(new THREE.CylinderGeometry(0.75, 0.75, 0.55, 28, 1, false, 0, ang), AMAR, [0, 0.28, 0]));
  for (const a of [0, ang]) {
    const face = malha(new THREE.PlaneGeometry(0.75, 0.55), mat('#ffe27a', { dupla: true }), [Math.sin(a) * 0.375, 0.28, Math.cos(a) * 0.375], [0, a - Math.PI / 2, 0]);
    queijo.add(face);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * ang, r = 0.756;
    queijo.add(malha(new THREE.CircleGeometry(0.05 + ruido(i, 5) * 0.03, 10), mat('#e2ae2a'), [Math.sin(a) * r, 0.12 + ruido(i, 9) * 0.3, Math.cos(a) * r], [0, a, 0]));
  }
  queijo.rotation.y = 0.9;
  scene.add(queijo);

  const chef = new Cozinheira();
  chef.g.position.set(0.55, 0, 0);
  chef.g.rotation.y = -0.35;
  scene.add(chef.g);

  // ---------------------------------------------------------------- cenário 2: macro do leite (longe do pasto)
  const MX = [60, 2, 0];
  scene.add(malha(new THREE.SphereGeometry(6, 24, 16), mat('#eef6ff', { dupla: true }), MX));
  const N = 140;
  const mic = instanciado(new THREE.IcosahedronGeometry(0.06, 1), mat('#fffaf0', { rugosidade: 0.4 }), N);
  scene.add(mic);
  const solto = [], grudado = [];
  for (let i = 0; i < N; i++) {
    solto.push([ruido(i, 1) * 2.4 - 1.2, ruido(i, 2) * 2.4 - 1.2, ruido(i, 3) * 1.6 - 0.8]);
    const c = i % 4; // quatro grumos de massa
    const cx = [[-0.5, 0.3, 0], [0.45, 0.4, -0.2], [-0.2, -0.45, 0.1], [0.5, -0.35, 0.2]][c];
    grudado.push([cx[0] + (ruido(i, 4) - 0.5) * 0.35, cx[1] + (ruido(i, 5) - 0.5) * 0.35, cx[2] + (ruido(i, 6) - 0.5) * 0.35]);
  }
  const gotaCoalho = malha(new THREE.SphereGeometry(0.16, 14, 10), mat('#ffd23f'), MX);
  scene.add(gotaCoalho);

  // ---------------------------------------------------------------- texto fixo no topo
  const tela = new Tela(W, H);
  const topo = placaLinhas(['COMO É FEITO?', 'QUEIJO'], { vermelha: true, faixa: false, borda: '#ff3b2f', lh: 0.1, fonte: 0.66, larg: 0.62 });
  scene.add(topo);

  // ---------------------------------------------------------------- câmera em 3 planos
  const tMacro = q('Tudo'), tVolta = q('O coalho') + 1.6;
  const suj = [chef.g.position.x, 1.2, chef.g.position.z];
  const camera = roteiroCamera([
    { t: 0, de: orb(W, H, suj, 2.95, -10, 5, 40, 0.76, 0.76), ate: orb(W, H, suj, 2.75, -10, 5, 40, 0.76, 0.76) },
    { t: tMacro, de: orb(W, H, MX, 3.2, 0, 0, 40), ate: orb(W, H, MX, 2.6, 8, 4, 40) },
    { t: tVolta, voo: 0, de: orb(W, H, [0.05, 0.75, -0.4], 5.6, -6, 10, 40, 0.58), ate: orb(W, H, [0.05, 0.75, -0.4], 5.1, -2, 10, 40, 0.58) },
  ]);

  function atualizar(t) {
    const c = camera(t);
    tela.atualizar(c);
    tela.pin(topo, 0.5, 0.12, 0.78, topo.userData.larg, 0.4);
    topo.userData.set([1, 1]);

    // Cozinheira: fala no plano 1, some no macro, aponta o queijo no plano 3
    chef.g.visible = t < tMacro || t >= tVolta;
    chef.expressao(t < q('Olha') ? 'meh' : 'feliz');
    const aponta = S(t, tVolta, tVolta + 0.6);
    chef.maos({ a: aponta > 0 ? { mundo: [0.05, 0.95 + 0.1 * aponta, -0.45] } : null });
    chef.g.rotation.y = -0.35 - 0.4 * aponta;

    // macro: micelas soltas tremendo; o coalho entra e elas se juntam em grumos
    const jun = S(t, q('corta'), q('massa') + 0.4);
    for (let i = 0; i < N; i++) {
      const a = solto[i], b = grudado[i];
      const tr = 0.03 * (1 - jun);
      poe(mic, i,
        MX[0] + a[0] + (b[0] - a[0]) * jun + Math.sin(t * 3 + i) * tr,
        MX[1] + a[1] + (b[1] - a[1]) * jun + Math.cos(t * 2.7 + i) * tr,
        MX[2] + a[2] + (b[2] - a[2]) * jun, 1);
    }
    mic.instanceMatrix.needsUpdate = true;
    const k = S(t, q('O coalho') - 0.3, q('O coalho') + 0.5);
    gotaCoalho.visible = k > 0 && jun < 0.98;
    gotaCoalho.position.set(MX[0], MX[1] + 1.6 - 1.4 * k, MX[2]);
    gotaCoalho.scale.setScalar(Math.max(0.01, 1 - clamp(jun * 1.2)));
  }

  return { camera, atualizar, rotulos: [] };
}
