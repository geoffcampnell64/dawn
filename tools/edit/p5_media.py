"""Part Five media: trim + grade real footage in ONE ffmpeg pass each (24 fps, 1920x1080 cover crop, true blacks, light
contrast), crop/resize stills to 1920x1080 and make depth maps for the 2.5D shots. Writes motion/public/p5/.
Sources and licences: docs/sources_P5.md (P5 build section) and assets/broll/CREDITS.txt.
Usage: python3 -I tools/edit/p5_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageFilter
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
B = ROOT / 'assets/broll/P5'; OUT = ROOT / 'motion/public/p5'; OUT.mkdir(parents=True, exist_ok=True)
DEPTH_MODEL = '/tmp/claude-0/s/986688174226/scratchpad/da/model.onnx'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
# name: (source, in s, duration s, extra filter before the grade)
CLIPS = {
    'workers':   ('build/P5-002_135892.mp4', 3.0, 9.2, ''),
    'port':      ('build/P5-004_216315.mp4', 0.5, 11.6, 'eq=saturation=0.9'),
    'michoud_vac': ('nasa_michoud_vac_tl.mp4', 2.0, 11.8, ''),
    'site':      ('build/P5-009_44887.mp4', 0.0, 10.6, ''),
    'office':    ('build/P5-011_3134.mp4', 4.0, 6.8, ''),
    'courier':   ('build/P5-012b_159457.mp4', 0.0, 2.6, ''),
    'steelmill': ('build/P5-015_337950.mp4', 2.0, 6.1, 'curves=all=0/0 0.35/0.22 0.75/0.75 1/1,eq=saturation=1.15'),
    'water':     ('build/P5-019_78363.mp4', 1.0, 6.6, ''),
    'rail':      ('build/P5-022_43043.mp4', 0.0, 4.3, ''),
    'shipyard':  ('build/P5-022b_119349.mp4', 0.0, 5.2, 'curves=all=0/0 0.3/0.22 1/1'),
    'scrap':     ('build/P5-023_223170.mp4', 0.0, 5.8, ''),
    'lab':       ('build/P5-024a_262464.mp4', 1.0, 8.2, ''),
    'petri':     ('build/P5-025_262188.mp4', 0.0, 5.2, ''),
    'launch':    ('nasa_launch_causeway.mp4', 30.0, 3.9, ''),
    'orion':     ('nasa_artemis_fd6.mp4', 1150.0, 5.5, ''),
    'rassor':    ('nasa_rassor.mp4', 50.0, 3.7, ''),
}
# name: (source, depth?, crop box as fractions (x0, y0, x1, y1) or None for a centred 16:9 cover)
STILLS = {
    'technicians': ('006/MAF_20260812_CS6_SRTRing04~large.jpg', True, None),
    'south_pole':  ('nasa_lunar_south_pole.jpg', True, (0.0, 0.2, 1.0, 0.7625)),
    'almeria_iss': ('021/iss008e14686_orig.jpg', True, None),
    'almeria_eo': ('build/eo_almeria_oli2_2022144_lrg.jpg', True, (0.30, 0.05, 0.92, 0.6735)),
    'furnace':     ('build/P5-015_img647399.jpg', True, None),
    'cement':      ('build/P5-016_img6704176.jpg', True, None),
    'tanks':       ('build/P5-024_img5055929.jpg', True, None),
    'drip':        ('build/P5-026_img2382186.jpg', True, None),
    'jobfair':     ('build/jobfair_mta_53525292745.jpg', True, None),
    'units':       ('../../../gen/P5/P5-018_p5-018-units_0.jpg', False, None),
    'massdriver':  ('../../../gen/P5/P5-030_p5-030-massdriver_0.jpg', False, None),
    'tug':         ('../../../gen/P5/P5-031_p5-031-tugdepot_0.jpg', True, None),
}
for n, (src, t0, dur, extra) in CLIPS.items():
    o = OUT / f'{n}.mp4'
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    vf = ','.join(x for x in ['fps=24', FIT, extra, POST] if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(B / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(o)], check=True)
    print('clip', n)
for n, (src, depth, box) in STILLS.items():
    o = OUT / f'{n}.jpg'; p = B / src
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()) or not p.exists(): continue
    im = Image.open(p).convert('RGB'); w, h = im.size
    if box: im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h))); w, h = im.size
    k = max(1920 / w, 1080 / h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    im = im.crop(((w - 1920) // 2, (h - 1080) // 2, (w - 1920) // 2 + 1920, (h - 1080) // 2 + 1080))
    if k > 1.2: im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=2))
    lut = [max(0, min(255, round((v - 15) * 255 / 240))) for v in range(256)] * 3          # true blacks (same crush as the clips)
    im.point(lut).save(o, quality=93)
    if depth: subprocess.run(['python3', '-I', str(ROOT / 'tools/coin/depth.py'), DEPTH_MODEL, str(o), str(OUT / f'{n}_depth.png')], check=True)
    print('still', n)
