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
