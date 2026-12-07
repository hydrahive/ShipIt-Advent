"""Deterministische Stuben-Texturen: python3 src/world/art/make-surfaces.py (Pillow)."""
from pathlib import Path
from random import Random
from math import sin, pi, exp, sqrt
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[3] / 'public/textures/stube'
OUT.mkdir(parents=True, exist_ok=True)
rng = Random(45812)

def noise(w, h, nx, ny):
    im = Image.new('L', (nx, ny))
    im.putdata([rng.randrange(256) for _ in range(nx*ny)])
    return list(im.resize((w, h), Image.Resampling.BICUBIC).getdata())

def save(name, w, h, px, lossless=False):
    im = Image.new('RGB', (w, h))
    im.putdata(px)
    im.save(OUT / (name + '.webp'), quality=88, lossless=lossless, method=6)

def rgb(base, variation):
    return tuple(max(0, min(255, round(c+variation*m))) for c,m in zip(base,(1,.87,.71)))

# Schmale, versetzt gestoßene Eichenbretter; die Maserung folgt der langen Achse.
w, h = 768, 1024
coarse = noise(w,h,240,12)
fine = noise(w,h,490,40)
drift = noise(w,h,26,12)
boards = [(rng.uniform(-20,23),rng.randrange(h),rng.randrange(96),rng.randrange(h)) for _ in range(8)]
color, height = [], []
for y in range(h):
    for x in range(w):
        i = y*w+x
        delta, shift, kx, ky = boards[x//96]
        u, v = x%96, (y+shift)%512
        knot = ((u-kx)/15)**2+(((y-ky+h//2)%h-h//2)/86)**2
        grain = 4*sin(u*1.6+drift[i]/29+23*exp(-knot)) - 15*exp(-4*knot)
        n = delta + (coarse[i]-128)*.17 + (fine[i]-128)*.10 + grain
        depth = 92 if u in (0,95) or v==0 else 34 if u in (1,94) or v==1 else 0
        color.append(rgb((143,95,58),n-depth))
        z = max(0,min(255,round(164+grain+(fine[i]-128)*.18-depth)))
        height.append((z,z,z))
save('eiche',w,h,color)
save('eiche-relief',w,h,height)

# Gekalkter Putz mit Wolkigkeit und feinem Korn, Karten getrennt für lineares Relief.
w = h = 512
broad, sandy = noise(w,h,11,11), noise(w,h,192,192)
base = [(a-128)*.15+(b-128)*.075+rng.gauss(0,1.3) for a,b in zip(broad,sandy)]
save('kalkputz',w,h,[rgb((184,168,143),n) for n in base])
save('kalkputz-relief',w,h,[(z,z,z) for z in [max(0,min(255,int(128+(c-128)*.56))) for c in sandy]])

# Ziegel im Läuferverband, leicht abgewitterte Kanten.
w = h = 512
mottle, grain = noise(w,h,46,46), noise(w,h,255,255)
mortar = (109,89,75)
bricks = [rng.randrange(-26,22) for _ in range(48)]
color, height = [], []
for y in range(h):
    row = y//64
    for x in range(w):
        i = y*w+x
        u, v = (x+(row%2)*64)%128, y%64
        n = (mottle[i]-128)*.102 + (grain[i]-128)*.09
        d = min(u,127-u,v,63-v)+(mottle[i]-128)*.021
        if d < 2.3:
            color.append(rgb(mortar,n*.89)); z = 66+n
        else:
            color.append(rgb((134,75,53),n+bricks[row*6+((x+(row%2)*64)//128)]-max(0,4-d)*13)); z = min(170,105+d*10)+n
        j = max(0,min(255,int(z)))
        height.append((j,j,j))
save('ziegel',w,h,color)
save('ziegel-relief',w,h,height)

# Wollteppich, gewebte Bänder und kleine geometrische Ornamente.
w,h = 768,512
fleck = noise(w,h,380,252)
color = []
for y in range(h):
    for x in range(w):
        u,v = min(x,w-1-x),min(y,h-1-y)
        e = min(u,v*1.45)
        if e < 8: c = (101,69,45)
        elif e < 13: c = (204,147,90)
        elif e < 27: c = (68,61,53) if (x+y)%23 > 11 else (159,106,65)
        elif e < 33: c = (195,132,79)
        elif e < 70: c = (152,99,65) if abs(x%40-20)+abs(y%32-16)<14 else (100,49,46)
        elif e < 76: c = (178,125,78)
        else:
            d = abs(x%128-64)+abs(y%112-56)*1.3
            c = (155,108,76) if 19<d<25 else (95,47,45) if d<30 else (114,58,50)
        color.append(rgb(c,(fleck[y*w+x]-128)*.17 + (-3 if x%3==0 else 2) + (-3 if y%3==0 else 2)))
save('wollteppich',w,h,color)
