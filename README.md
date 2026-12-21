# Chapa Quente: a Cozinheira 3D

Code for the Chapa Quente recipe videos with the 3D Cozinheira (the doll), copied from `tiktok-videos/`. Media (audio, renders, mp4) is left out.

## Layout

- `estudio/`: the render engine. `src/motor.js` is the Three.js engine and `render.mjs` renders a scene with Playwright (Chromium) to mp4.
- `culinaria/base/`: shared modules. The `Cozinheira` class lives in `modelos.js`. `LEIAME.md` explains how to start an episode from these files.
- `culinaria/episodios/`: one folder per episode, with its scene (`cena.js`), parts (`pecasNN.js`), script and timing files. The Natal episodes (71–90) carry the latest `modelos.js`.
- `culinaria/politicos/`: characters for the duel line.
- `culinaria/*.md`: production prompts and rules.
- `nessa-cidade/`: scripts for the 2D "Nessa cidade" series. `vingadores-doutor-destino/` holds the research on X reactions to Vingadores: Doutor Destino (`pesquisa.md`) and four scripts (`roteiros.md`, narration in `fala-0N.txt`).

## Setup

```bash
cd estudio
npm install
```

Chromium comes from `~/.cache/ms-playwright` (playwright-core 1.56.1).
