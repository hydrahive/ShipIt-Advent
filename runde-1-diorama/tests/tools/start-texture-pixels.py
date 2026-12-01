"""Compare fixed GPU camera views before and after the globe round trip."""
from pathlib import Path
import sys
from PIL import Image, ImageChops, ImageStat

root = Path(sys.argv[1])
for pose in ('totale', 'fenster', 'baum'):
    a, b = [Image.open(root / f'{phase}-{pose}.png').convert('L')
            for phase in ('start', 'rueckkehr')]
    mean_a, mean_b = (ImageStat.Stat(im).mean[0] for im in (a, b))
    mae = ImageStat.Stat(ImageChops.difference(a, b)).mean[0]
    print(f'{pose}: Mittel {mean_a:.2f} → {mean_b:.2f}; Pixeldifferenz {mae:.2f}/255')
    # Snow, flicker and the time-based film grain continue during the round trip.
    assert 8 < mean_a < 180 and 8 < mean_b < 180, f'{pose}: kein gültiges Farbbild'
    assert mae <= 8, f'{pose}: Pixeldifferenz {mae:.2f} über Budget'

# Kritischer Fensterbereich der fest eingerahmten 1280×720-Aufnahme.
# Full-frame Mittelwerte allein verdecken einzelne weiße Baumkronen.
roi = (335, 116, 1061, 693)
a, b = [Image.open(root / f'{phase}-fenster.png').convert('RGB').crop(roi)
        for phase in ('start', 'rueckkehr')]
diff = ImageChops.difference(a, b)
worst = max((sum(ImageStat.Stat(diff.crop((x, y, min(x + 32, a.width), min(y + 32, a.height)))).mean) / 3, x, y)
            for y in range(0, a.height, 32) for x in range(0, a.width, 32))
def green(image):
    pixels = image.get_flattened_data() if hasattr(image, "get_flattened_data") else image.getdata()
    # G above the red-blue midpoint also counts green foliage under blue moonlight.
    return sum(g >= r + 5 and 2 * g >= r + b + 5 for r, g, b in pixels) / (image.width * image.height)

green_a, green_b = green(a), green(b)
print(f'Fenster: max. Kachel-MAE {worst[0]:.2f}/255 bei ({worst[1]+roi[0]}, {worst[2]+roi[1]}); Grünanteil {green_a:.2%} → {green_b:.2%}')
assert worst[0] <= 12, f'Fensterkachel verändert sich zu stark: {worst}'
assert min(green_a, green_b) > .005 and abs(green_a - green_b) <= .015, 'Grüne Kronen fehlen oder ändern sich zu stark'
