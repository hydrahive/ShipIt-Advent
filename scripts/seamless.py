#!/usr/bin/env python3
"""Macht eine Foto-Textur kachelbar (nahtlos) – ohne numpy, nur PIL.

    python3 scripts/seamless.py <ein.png> <aus.webp> [größe=1024] [rand=0.18]

Verfahren (Standard „Offset + Kreuzblende“):
1. Quadratisch zuschneiden (Mittelausschnitt) und auf <größe> skalieren.
2. Um halbe Breite/Höhe verschieben (wrap) → die alten Kanten liegen jetzt als Kreuz in der Bildmitte,
   die neuen Bildränder sind automatisch nahtlos (sie waren vorher Bildmitte).
3. Das Kreuz in der Mitte mit einem zweiten, versetzten Ausschnitt desselben Bildes überdecken – weich ausgeblendet
   über eine Maske, die nur im Kreuzbereich deckt und zu den Rändern auf 0 geht (Ränder bleiben unverändert → kachelbar).
Ergebnis als WebP (Qualität 86).
"""
import sys
from PIL import Image, ImageFilter, ImageChops

src, dst = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
edge = float(sys.argv[4]) if len(sys.argv) > 4 else 0.18

im = Image.open(src).convert('RGB')
w, h = im.size
s = min(w, h)
im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((size, size), Image.LANCZOS)

# 2. Offset um halbe Größe
half = size // 2
off = ImageChops.offset(im, half, half)

# Pflaster: das unverschobene Bild hat seine Mitte (nahtlos) dort, wo im verschobenen Bild das Naht-Kreuz liegt.
patch = im

# 3. Maske: Kreuz um die Bildmitte (Breite ~2*edge*size), weich, an den Bildrändern exakt 0.
band = int(size * edge)
mask = Image.new('L', (size, size), 0)
px = mask.load()
for y in range(size):
    dy = abs(y - half)
    for x in range(size):
        dx = abs(x - half)
        d = min(dx, dy)                       # Abstand zum Kreuz
        v = max(0.0, 1.0 - d / band)          # 1 auf dem Kreuz, 0 ab Bandbreite
        # zu den Rändern hin ausblenden, damit die Kanten des verschobenen Bilds unverändert bleiben
        r = min(x, y, size - 1 - x, size - 1 - y) / (size * 0.08)
        px[x, y] = int(255 * v * min(1.0, r))
mask = mask.filter(ImageFilter.GaussianBlur(size * 0.01))

out = Image.composite(patch, off, mask)
out.save(dst, 'WEBP', quality=86, method=6)
print(f'{dst}: {size}x{size}, Band {band}px')
