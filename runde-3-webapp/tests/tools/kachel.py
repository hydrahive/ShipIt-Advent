"""Kachelvergleich (R-Kachel). Verallgemeinert aus R1 tests/tools/start-texture-pixels.py (Commit a0bd9ac).
Vergleicht zwei Bilder gleicher Größe in Kacheln (Standard 32×32) und meldet das Maximum der mittleren
Abweichung je Kachel – nicht den Bildmittelwert (R1-F1: Mittel 6/255, Kachel-Maximum 115/255).

  python3 tests/tools/kachel.py vorher.png nachher.png [--tile 32] [--max 20] [--roi x0,y0,x1,y1] [--heatmap out.png]
Exit 0 = Kachel-Maximum ≤ --max, 1 = darüber, 2 = Bildfehler (Größe, leeres/schwarzes Bild).
"""
import argparse, sys
from PIL import Image, ImageChops, ImageStat, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('a'); ap.add_argument('b')
ap.add_argument('--tile', type=int, default=32); ap.add_argument('--max', type=float, default=20)
ap.add_argument('--roi'); ap.add_argument('--heatmap')
o = ap.parse_args()
a, b = Image.open(o.a).convert('RGB'), Image.open(o.b).convert('RGB')
if a.size != b.size: print(f'Größe verschieden: {a.size} vs {b.size}'); sys.exit(2)
if o.roi:
    box = tuple(int(v) for v in o.roi.split(',')); a, b = a.crop(box), b.crop(box)
for name, im in (('A', a), ('B', b)):
    m = sum(ImageStat.Stat(im).mean) / 3
    if m < 3: print(f'{name}: Bild praktisch schwarz (Mittel {m:.1f})'); sys.exit(2)
diff = ImageChops.difference(a, b)
tiles = []
for y in range(0, a.height, o.tile):
    for x in range(0, a.width, o.tile):
        c = diff.crop((x, y, min(x + o.tile, a.width), min(y + o.tile, a.height)))
        tiles.append((sum(ImageStat.Stat(c).mean) / 3, x, y))
tiles.sort(reverse=True)
mean = sum(ImageStat.Stat(diff).mean) / 3
worst = tiles[0]
print(f'Bildmittel {mean:.2f}/255 · Kachel-Maximum {worst[0]:.1f}/255 bei x={worst[1]} y={worst[2]} (Kachel {o.tile}) · Grenze {o.max}')
print('Top 5:', ', '.join(f'{v:.1f}@{x},{y}' for v, x, y in tiles[:5]))
if o.heatmap:
    hm = b.copy(); d = ImageDraw.Draw(hm)
    for v, x, y in tiles:
        if v > o.max: d.rectangle((x, y, x + o.tile - 1, y + o.tile - 1), outline=(255, 0, 0), width=2)
    hm.save(o.heatmap); print('Heatmap:', o.heatmap)
sys.exit(0 if worst[0] <= o.max else 1)
