"""Crop guide: python3 -I gta6/ferramentas/guia_recortes.py <episode dir> <out.jpg>. One thumbnail per clip with the 9:16 window drawn, to check centering and stray text before rendering."""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
RAIZ = Path('/home/caio/Documentos/dev/tiktok-videos/gta6')
ep = Path(sys.argv[1]); c = json.loads((ep / 'itens.json').read_text())
lst = []
def add(nome, cl):
    lst.append((nome, cl))
for i, cl in enumerate(c.get('abertura', [])): add(f'ab{i}', cl)
for it in c['itens']:
    ms = it.get('mapa'); ms = ms if isinstance(ms, list) else ([ms] if ms else [])
    for j, m in enumerate(ms): add(f"{it['gatilho'][:6]}-m{j}", m)
    for j, cl in enumerate(it['clipes']): add(f"{it['gatilho'][:6]}-{j}", cl)
for j, cl in enumerate(c['fecho']['clipes']): add(f'fe{j}', cl)
tiles = []
tmp = Path(sys.argv[2]).with_suffix('.tmp.png')
for nome, cl in lst:
    f = RAIZ / (cl.get('fonte') or c['fonte'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(cl['t'] + 0.8), '-i', str(f), '-frames:v', '1', '-vf', 'scale=384:216', str(tmp)], check=True)
    im = Image.open(tmp).convert('RGB'); d = ImageDraw.Draw(im)
    topo = cl.get('corte_topo', c.get('corte_topo', 0) if not cl.get('fonte') else 0) / 1080 * 216
    base = cl.get('corte_base', c.get('corte_base', 0) if not cl.get('fonte') else 0) / 1080 * 216
    h = 216 - topo - base; w = h * 9 / 16; x = cl.get('x', 0.5) * 384
    d.rectangle([x - w / 2, topo, x + w / 2, 216 - base], outline=(255, 255, 0), width=2)
    d.text((4, 4), f"{nome} t{cl['t']} x{cl.get('x', .5)}", fill=(255, 255, 0))
    tiles.append(im)
cols = 6; rows = (len(tiles) + cols - 1) // cols
out = Image.new('RGB', (384 * cols, 216 * rows))
for k, im in enumerate(tiles): out.paste(im, ((k % cols) * 384, (k // cols) * 216))
out.save(sys.argv[2], quality=80)
print(len(tiles), 'clipes')
