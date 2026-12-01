#!/usr/bin/env python3
"""Leitet kachelbare Tangenten-Normalen und Roughness aus Dorf-Albedos ab (PIL)."""
from pathlib import Path
from math import sqrt
from PIL import Image, ImageChops, ImageFilter

root = Path(__file__).resolve().parents[1] / 'runde-1-diorama/public/textures/dorf'
for name, relief, base, spread in (
    ('fachwerk', 3.8, 217, 46), ('schindeldach-schnee', 4.0, 217, 54),
    ('kopfstein-schnee', 5.0, 197, 50), ('fichtenrinde', 5.5, 216, 39),
    ('schnee', 8.5, 206, -95),
):
    image = Image.open(root / f'{name}-albedo.webp').convert('L')
    w, h = image.size
    # Periodische Polsterung vor dem Glätten vermeidet neue Kanten beim Wiederholen.
    padded = Image.new('L', (w * 3, h * 3))
    for i in range(3):
        for j in range(3):
            padded.paste(image, (i * w, j * h))
    smooth = padded.filter(ImageFilter.GaussianBlur(1.25)).crop((w, h, 2 * w, 2 * h))
    def offset(dx, dy):
        return ImageChops.offset(smooth, dx, dy).tobytes()
    tl, tm, tr, ml, mr, bl, bm, br = (offset(*p) for p in
        [(1, 1), (0, 1), (-1, 1), (1, 0), (-1, 0), (1, -1), (0, -1), (-1, -1)])
    data = bytearray(w * h * 3)
    k = relief / (4 * 255)
    for i in range(w * h):
        x = -(tr[i] + 2 * mr[i] + br[i] - tl[i] - 2 * ml[i] - bl[i]) * k
        y = (bl[i] + 2 * bm[i] + br[i] - tl[i] - 2 * tm[i] - tr[i]) * k
        inv = 127.5 / sqrt(1 + x * x + y * y)
        off = 3 * i
        data[off] = round(127.5 + x * inv)
        data[off + 1] = round(127.5 + y * inv)
        data[off + 2] = round(127.5 + inv)
    Image.frombytes('RGB', (w, h), bytes(data)).save(root / f'{name}-normal.webp', quality=85, method=6)
    rough = image.point(lambda value: max(75, min(249, round(base + (value / 255 - .5) * spread))))
    rough.resize((512, 512), Image.Resampling.LANCZOS).convert('RGB').save(
        root / f'{name}-roughness.webp', quality=89, method=6)
