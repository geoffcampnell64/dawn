"""Part Six rock-weathering media (P6-020..026, design B "Follow the boulder", docs/field_design.md): trim + grade footage in ONE
ffmpeg pass (24 fps, 1920x1080 cover crop, true blacks), grade stills, cut stone textures for the bars. Writes motion/public/p6/.
Sources and licences: docs/sources_P6.md (ERW section) and assets/broll/CREDITS.txt. Run render_queue/cpu_gate.sh first.
Usage: python3 -I tools/edit/p6_erw_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
B = ROOT / 'assets/broll/P6'; OUT = ROOT / 'motion/public/p6'; OUT.mkdir(parents=True, exist_ok=True)
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
CLIPS = {  # name: (source, in s, duration s, extra filter)
    'crusher': ('022/022_119924.mp4', 0.0, 6.0, 'eq=saturation=0.85'),
    # supplied ERW footage (11 Dec, source TBC): F02b explainer (52 s) and F02 spreading (7.9 s), 3840x2160 25 fps
    'erw_crusher': ('../incoming_geoff_11dec/F02b_erw_explainer_long.mp4', 28.6, 2.6, ''),   # mobile crusher in a basalt quarry, dust
    'erw_flour':   ('../incoming_geoff_11dec/F02b_erw_explainer_long.mp4', 50.3, 2.0, ''),   # gloved hands, rock dust pouring
    'erw_spread':  ('../incoming_geoff_11dec/F02_rock_dust_hands.mp4', 0.0, 3.0, ''),       # aerial: tractor spreading (NB the split files' names are swapped: content checked)
    'erw_soil':    ('../incoming_geoff_11dec/F02_spreading_aerial.mp4', 0.0, 2.68, ''),     # close-up: soil between the grass (file named 'aerial')
    # Geoff's supplied clip (11 Dec): basalt thin section under crossed polars, 488x488 circular field; kept at native size (no FIT)
    'xpl':     ('../incoming_geoff_11dec/F04_basalt_crossed_polars.mp4', 3.0, 6.0, 'NOFIT'),
}
# name: (source, crop box as fractions or None, max width (None = 1920x1080 cover), saturation, keep size)
STILLS = {
    'calcite':     ('erw/nasa_iss013e14843_calcite_quarry.jpg', (0.0, 0.0, 1.0, 2010 / 2064), 3032, 0.95),   # drop NASA's frame-number strip
    'spread_lime': ('erw/flickr_JamesAnderson95_lime_spreading_15311374726.jpg', None, None, 0.95),
    'boulder':     ('erw/pixabay_966979_basalt_boulder.jpg', (0.0, 120 / 979, 1.0, 840 / 979), None, 0.85),
    'basalt_macro': ('erw/flickr_JamesStJohn_olivine_basalt_keeler_16540711697.jpg', None, 1024, 0.9),
}
# stone textures for the bars (frames of the 4K crusher clips, Pixabay 119924/119925): (source, box in px)
TEX = {
    'stone_mine': (ROOT / 'motion/scratch/field/public/crusher24_4k.png', (2650, 1480, 3800, 2150)),
    'stone_rock': (B / 'erw/supplied_F02b_33.5s_crushed_basalt_pile.png', (1200, 700, 2400, 1900)),   # frame of supplied F02b @33.5 s
}
LUT = [max(0, min(255, round((v - 15) * 255 / 240))) for v in range(256)] * 3          # true blacks (same crush as the clips)
for n, (src, t0, dur, extra) in CLIPS.items():
    o = OUT / f'{n}.mp4'
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    vf = ','.join(x for x in ['fps=24', 'setsar=1' if extra == 'NOFIT' else FIT, '' if extra == 'NOFIT' else extra, POST] if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(B / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(o)], check=True)
    print('clip', n)
for n, (src, box, maxw, sat) in STILLS.items():
    o = OUT / f'{n}.jpg'; p = B / src
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    if not p.exists(): print('missing', p); continue
    im = Image.open(p).convert('RGB'); w, h = im.size
    if box: im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h))); w, h = im.size
    if maxw:
        if w > maxw: im = im.resize((maxw, round(h * maxw / w)), Image.LANCZOS)
    else:
        k = max(1920 / w, 1080 / h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
        im = im.crop(((w - 1920) // 2, (h - 1080) // 2, (w - 1920) // 2 + 1920, (h - 1080) // 2 + 1080))
        if k > 1.2: im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=2))
    im = ImageEnhance.Color(im).enhance(sat)
    im.point(LUT).save(o, quality=93); print('still', n, im.size)
for n, (p, box) in TEX.items():
    o = OUT / f'{n}.jpg'
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    im = ImageEnhance.Color(Image.open(p).convert('RGB').crop(box)).enhance(0.6)
    im.point(LUT).save(o, quality=90); print('tex', n, im.size)
