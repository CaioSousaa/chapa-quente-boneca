// Cena de exemplo do motor: mostra o contrato de cena.js (config + montar) e os recursos básicos:
// cenário contínuo, vista em corte, boneco, seta vermelha, rótulo amarelo e câmera por pontos-chave.
// Para rodar, copie para esta pasta um audio.mp3 e o palavras.json correspondente (ferramentas/tempos.py).
// O texto usa palavras do Ep. 01 de culinária ("Mas", "proporção").
import { THREE, mat, malha, grupo, tremer, boneco, seta, booleana } from 'lowpoly';
import { aparece, entre, ruido } from 'anim';

export const config = {
  ceu: ['#4fa3f0', '#d8f0ff'],
  neblina: ['#d8f0ff', 30, 90],
  fov: 40,
  destaques: [],
};

export function montar({ palco, tempos }) {
  const { scene } = palco;
  const q = tempos.quando;

  // chão de grama low-poly
  const chao = malha(tremer(new THREE.PlaneGeometry(120, 120, 40, 40), 0.15, 2, [1, 0, 1]), mat('#79c24a'), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  scene.add(chao);

  // casa em corte: caixa de parede menos a frente
  const parede = malha(new THREE.BoxGeometry(6, 3, 5), mat('#f1ede4'), [0, 1.5, 0]);
  const vazio = malha(new THREE.BoxGeometry(5.6, 2.8, 5), mat('#d9d2c5'), [0, 1.6, 0.4]);
  const casa = booleana(parede, vazio);
  scene.add(casa);
  const telhado = malha(new THREE.ConeGeometry(4.6, 1.8, 4), mat('#c0533a'), [0, 3.9, 0], [0, Math.PI / 4, 0]);
  scene.add(telhado);

  // fogão e panela
  const fogao = malha(new THREE.BoxGeometry(1.4, 1, 1), mat('#ffffff'), [1, 0.5, -1.5]);
  const panela = malha(new THREE.CylinderGeometry(0.45, 0.4, 0.45, 10), mat('#e2463a'), [1, 1.25, -1.5]);
  scene.add(fogao, panela);

  const pessoa = boneco({ cor: '#f0a020' });
  pessoa.position.set(-0.6, 0, -1.2);
  scene.add(pessoa);

  const s = seta();
  scene.add(s);

  // vapor: bolinhas que sobem em loop (posição só depende de t)
  const vapor = Array.from({ length: 8 }, (_, i) => {
    const b = malha(new THREE.IcosahedronGeometry(0.12, 0), mat('#ffffff', { opacidade: 0.8 }));
    scene.add(b);
    return b;
  });

  const mas1 = q('Mas', 1).inicio;
  return {
    camera: [
      { t: 0, pos: [10, 7, 14], alvo: [0, 1.5, 0], fov: 40 },
      { t: 3, pos: [5, 4, 9], alvo: [0.5, 1.2, -1], fov: 38 },
      { t: mas1, pos: [3, 2.8, 4], alvo: [1, 1.2, -1.5], fov: 36 },
      { t: mas1 + 3, pos: [1.6, 2.2, 1.5], alvo: [1, 1.2, -1.5], fov: 34 },
      { t: 14, pos: [-3, 3.5, 6], alvo: [0, 1.2, -1], fov: 40 },
    ],
    atualizar(t) {
      aparece(s, t, mas1, mas1 + 3);
      s.position.set(1, 1.6 + Math.sin(t * 6) * 0.08, -1.5);
      vapor.forEach((b, i) => {
        const f = (t * 0.6 + i / vapor.length) % 1;
        b.position.set(1 + ruido(i) * 0.2, 1.5 + f * 1.6, -1.5 + ruido(i, 2) * 0.2);
        b.scale.setScalar(0.6 + f);
      });
    },
    rotulos: [{ texto: 'Proporção', de: q('proporção').inicio - 0.2, ate: q('proporção').fim + 1.5, alvo: panela }],
  };
}
