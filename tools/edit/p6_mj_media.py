"""P6 Midjourney V9 stills (Geoff, 14 Dec): Lanczos cover to 1920x1080, optional light unsharp mask, P6 still grade (saturation +
true-black LUT, as tools/edit/p6_erw_media.py), Depth Anything V2 small depth map for 2.5D. Writes motion/public/p6/<name>.jpg + _depth.png.
Usage: python3 -I p6_mj_media.py ROOT MODEL [--nosharp] [--out DIR]"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
ROOT = Path(sys.argv[1]); MODEL = sys.argv[2]
SHARP = '--nosharp' not in sys.argv
OUT = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else ROOT / 'motion/public/p6'
# name: (source in assets/mj_v9, saturation, vertical crop anchor 0..1)
STILLS = {'mj_coral': ('coral_nursery.png', 0.92, 0.5), 'mj_quarry': ('erw_quarry.png', 0.9, 0.5), 'mj_dac': ('dac_fans.png', 0.9, 0.5)}
LUT = [max(0, min(255, round((v - 15) * 255 / 240))) for v in range(256)] * 3          # P6 true blacks (same crush as the clips)
for n, (src, sat, ay) in STILLS.items():
    im = Image.open(ROOT / 'assets/mj_v9' / src).convert('RGB'); w, h = im.size
    k = max(1920 / w, 1080 / h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    x0, y0 = (w - 1920) // 2, round((h - 1080) * ay); im = im.crop((x0, y0, x0 + 1920, y0 + 1080))
    if SHARP: im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=3))   # light: x1.32 Lanczos only
    im = ImageEnhance.Color(im).enhance(sat).point(LUT)
    o = OUT / f'{n}.jpg'; im.save(o, quality=94); print('still', n, im.size)
    subprocess.run(['python3', '-I', str(ROOT / 'tools/coin/depth.py'), MODEL, str(o), str(OUT / f'{n}_depth.png')], check=True)
