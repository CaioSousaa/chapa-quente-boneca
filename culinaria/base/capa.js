// Cena da CAPA do ep. 53 (antes em culinaria/episodios/capa-53-pipoca-de-panela/). Ela importa a cena do episódio; para renderizar a capa (o cena-ep.js só existe durante o render):
// cd ~/Documentos/dev/tiktok-videos/culinaria/episodios/53-pipoca-de-panela && mv cena.js cena-ep.js && cp capa.js cena.js && node ../../../estudio/render.mjs . --res=1080 --quadros=<t> ; mv cena-ep.js cena.js
// O texto da capa foi posto por cima depois (Montserrat Black, branco com contorno, terço de cima).
// CAPA do ep. 53 (pipoca): a mesma cena do vídeo, sem a legenda (alturaLegenda fora da tela) e com uma câmera
// própria: a panela cheia estourando fica mais embaixo, para o texto "3 GRÃOS" caber no terço de cima.
import * as base from './cena-ep.js';
import { orb } from './calmo.js';
export const config = { ...base.config, alturaLegenda: 5 };
export function montar(ctx) {
  const r = base.montar(ctx);
  const c = orb(ctx.W, ctx.H, [-0.3, 0.956 + 0.1, -0.47], 0.82, 14, 12, 40, 0.6);
  return { ...r, camera: () => c };
}
