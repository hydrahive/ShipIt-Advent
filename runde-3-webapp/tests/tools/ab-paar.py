#!/usr/bin/env python3
"""Verblindeter A/B-Vergleich (Lead 019): baut aus Vorher/Nachher drei Paarbilder mit Etikett A (links) und B (rechts).
Lauf 1: Nachher = A, Lauf 2: Nachher = B, Lauf 3: zufällig (Startwert = sha256 des Nachher-Bilds, vorab festgelegt).
Der Schlüssel steht nur in schluessel.json; die Bilddateien tragen keine Hinweise.
  python3 tests/tools/ab-paar.py <vorher.png> <nachher.png> <ausgabeordner>
"""
import hashlib, json, random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

vorher, nachher, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
seed = int(hashlib.sha256(nachher.read_bytes()).hexdigest()[:8], 16)
third = random.Random(seed).choice(['A', 'B'])
font = None
for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf']:
    if Path(f).exists(): font = ImageFont.truetype(f, 64); break
font = font or ImageFont.load_default()

def pair(left: Path, right: Path, name: str):
    a, b = Image.open(left).convert('RGB'), Image.open(right).convert('RGB')
    w = 960; h = round(a.height * w / a.width)
    a, b = a.resize((w, h), Image.LANCZOS), b.resize((w, h), Image.LANCZOS)
    canvas = Image.new('RGB', (2 * w + 24, h + 96), (24, 24, 24))
    canvas.paste(a, (0, 96)); canvas.paste(b, (w + 24, 96))
    d = ImageDraw.Draw(canvas)
    d.text((w // 2 - 20, 12), 'A', fill=(255, 255, 255), font=font)
    d.text((w + 24 + w // 2 - 20, 12), 'B', fill=(255, 255, 255), font=font)
    canvas.save(out / name)

key = {}
for i, nachher_ist in enumerate(['A', 'B', third], 1):
    left, right = (nachher, vorher) if nachher_ist == 'A' else (vorher, nachher)
    pair(left, right, f'ab-{i}.png')
    key[f'ab-{i}.png'] = {'nachher': nachher_ist}
key['quelle'] = {'vorher': str(vorher), 'nachher': str(nachher), 'seed': seed}
(out / 'schluessel.json').write_text(json.dumps(key, indent=1), encoding='utf-8')
print(json.dumps(key))
