"""Part Five, Review 5 media (11 Dec): the new real footage and the Jebel Ali photo, trimmed and graded the same way as
tools/edit/p5_media.py (one ffmpeg pass per clip: 24 fps, 1920x1080 cover crop, true blacks, light contrast). Writes motion/public/p5/.
Sources and licences: docs/sources_P5.md ("Review 5" section) and assets/broll/CREDITS.txt.
Usage: python3 -I tools/edit/p5_r5_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageEnhance
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
A = ROOT / 'assets/broll'; OUT = ROOT / 'motion/public/p5'; OUT.mkdir(parents=True, exist_ok=True)
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
WARM = 'colorbalance=rm=0.04:bm=-0.04'                     # people shots lean warm (house rule: warm = human)
# name: (source under assets/broll, in s, duration s, extra filter before the grade). Durations cover the shot + 0.2 s, so no clip
# ever runs out and freezes (N62).
CLIPS = {
    'highrise':  ('P5-002r5_37179.mp4', 0.3, 9.5, WARM),                  # N55 P5-002: crew fitting facade panels on a tower going up
    'hall':      ('P5-005r5_40298.mp4', 9.0, 7.4, ''),                    # N57 P5-005a: precast factory hall frame going up, mobile crane
    'install':   ('P5-005r5_40054.mp4', 9.0, 4.4, ''),                    # N57 P5-005b: rigging heavy work on a chain hoist in a hall
    'commuters': ('P5-L109_36510.mp4', 0.4, 7.0, WARM),                   # N61 P5-010: commuters in a station corridor
    'courier2':  ('P5/build/P5-012b_159457.mp4', 1.6, 6.5, ''),           # N62 P5-012: the same courier clip, trimmed to cover the shot (12 Dec pacing: 6.25 s shot; in-point 2.0 -> 1.6, source ends 8.13)
    'care':      ('P5-L109_229071.mp4', 2.0, 8.7, WARM),                  # N63 P5-013: a carer helps a man in a wheelchair
    'ewaste':    ('P5-023r5_140076.mp4', 1.0, 5.6, ''),                   # G3 P5-023a: shredded circuit boards (replaces the drone shot)
}
for n, (src, t0, dur, extra) in CLIPS.items():
    o = OUT / f'{n}.mp4'
    if (ONLY and n not in ONLY) or (not ONLY and o.exists()): continue
    vf = ','.join(x for x in ['fps=24', FIT, extra, POST] if x)
    tmp = o.with_name(o.stem + '.part.mp4')         # write aside, then rename: render bundles hold hard links to the old file
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(A / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(tmp)], check=True)
    tmp.replace(o)
    print('clip', n)

# N56 P5-004: Jebel Ali port and its free zone (JAFZA) from the ISS, 10 June 2025 (NASA iss073e0247372, public domain).
# A 16:9 crop around the port basins and the zone's grid, kept at 2880 px wide so the slow push stays sharp; light dehaze.
o = OUT / 'jebelali.jpg'
if (not ONLY and not o.exists()) or 'jebelali' in ONLY:
    im = Image.open(A / 'P5/004/iss073e0247372_orig.jpg').convert('RGB'); w, h = im.size
    x0, x1, y0 = 0.13 * w, 0.67 * w, 0.47 * h; y1 = y0 + (x1 - x0) * 9 / 16
    im = im.crop((int(x0), int(y0), int(x1), int(y1))).resize((2880, 1620), Image.LANCZOS)
    lut = [max(0, min(255, round((v - 38) * 255 / 200))) for v in range(256)] * 3       # lift the haze floor, keep highlights
    im = ImageEnhance.Color(im.point(lut)).enhance(1.12)
    im.save(o, quality=93); print('still jebelali', im.size)
