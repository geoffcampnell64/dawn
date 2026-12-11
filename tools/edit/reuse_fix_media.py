"""Clip-reuse fixes (docs/audit_reuse_network.md S1, R8, R10, R12; 11 Dec): new real footage/photos replacing re-used ones.
Trim + grade in ONE ffmpeg pass (24 fps, 1920x1080 cover crop, true blacks, light contrast), same recipe as p5_media.py /
p6_erw_media.py. New file names (never overwrite a file a queued/running render may hardlink).
Usage: python3 -I tools/edit/reuse_fix_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageEnhance
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
BR = ROOT / 'assets/broll'; PUB = ROOT / 'motion/public'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
WARM = 'colorbalance=rm=0.04:gm=0.01:bm=-0.04'          # human work = warm
CLIPS = {  # out (under motion/public): (source under assets/broll, in s, duration s, extra filter)
    # P5-009 "housing and infrastructure cost 30-50 % less": apartment blocks going up under tower cranes, from the ground
    # (Pixabay 4150, MixailMixail; Geoff: high-rise, not a single-family house; no drones)
    'p5/housing.mp4': ('P5-009v2_4150.mp4', 4.0, 10.6, ''),
    # P6-025 "grinding and spreading tens of billions of tonnes of rock": articulated hauler tipping basalt in a quarry
    # (Geoff's supplied F02b, the 22.6-27.36 s shot; not used elsewhere: the crusher is 28.6, the dust 50.3, the pile still 33.5)
    'p6/erw_haul.mp4': ('incoming_geoff_11dec/F02b_erw_explainer_long.mp4', 22.8, 3.4, ''),
    # P7-007 "the economy still runs on their work": a crowded produce market from a rooftop, Vietnam (Pixabay 42932, MingMedia)
    'p7/market.mp4': ('P7-007v2_42932.mp4', 2.0, 6.6, WARM),
    # P7-026 "share in what the machines produce": three generations at one outdoor table (Pixabay 172667, Eaktas06)
    'p7/meal.mp4': ('P7-026v3_172667.mp4', 4.0, 5.2, WARM),
}
STILLS = {  # out: (source, crop box as fractions (x0, y0, x1, y1))
    # P7-005a "a modular chemical plant": a real stainless process skid (Pixabay 2147446, Bru-nO), 1280x960 -> 16:9 -> 1920
    'p7/skid.jpg': ('P7/P7-005a_pixabay_2147446_process_skid.jpg', (0.0, 0.10, 1.0, 0.85)),
}
for n, (src, t0, dur, extra) in CLIPS.items():
    o = PUB / n
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    vf = ','.join(x for x in ['fps=24', FIT, extra, POST] if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(BR / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(o)], check=True)
    print('clip', n)
LUT = [max(0, min(255, round((v - 15) * 255 / 240))) for v in range(256)] * 3          # true blacks (same crush as the clips)
for n, (src, box) in STILLS.items():
    o = PUB / n
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    im = Image.open(BR / src).convert('RGB'); w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    im = im.resize((1920, round(1920 * im.height / im.width)), Image.LANCZOS)
    t = (im.height - 1080) // 2; im = im.crop((0, t, 1920, t + 1080)).point(LUT)
    ImageEnhance.Contrast(im).enhance(1.05).save(o, quality=93)
    print('still', n)
