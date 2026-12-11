"""P2B batch 4 (11 Dec, review 7 notes) footage: trim + grade in ONE ffmpeg pass each (24 fps, 1920x1080 cover crop, true blacks,
light contrast) into motion/public/p2b/. No drones; none of these clips is used elsewhere in the film.
  work3_machines  P2-038b third beat (L57 "as machines take over that work"): an automatic box sealer taping cartons on a roller line
                  (Pixabay 8686), replacing the filling-line clip that froze on one frame
  oil_refinery    P2-039a (L57 "Some researchers call this the intelligence curse"): refinery and derrick silhouettes, flare (Pixabay 67364)
  oil_field       P2-039b (L57 "after the resource curse that leaves oil-rich countries …"): a desert oil field, gas flares (Pixabay 220153)
  civic_care      P2-043 (L59 "Anyone who wants a job is guaranteed one"): a preschool teacher at work with children (Pixabay 185023)
Credits: docs/description_credits.md (Part Two B, batch 4). Usage: python3 -I tools/edit/p2b_r8_media.py ROOT"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); B = ROOT / 'assets/broll'; OUT = ROOT / 'motion/public/p2b'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
CLIPS = {   # name: (source, in s, duration s, extra filter)
    'work3_machines': ('P2B_line3_8686.mp4', 2.6, 3.8, ''),
    'oil_refinery':   ('P2B_oil_67364.mp4', 8.0, 3.4, ''),
    'oil_field':      ('P2B_oil_220153.mp4', 2.0, 5.4, ''),
    'civic_care':     ('P2B_civic2_185023.mp4', 3.0, 5.6, ''),
}
for n, (src, t0, dur, extra) in CLIPS.items():
    vf = ','.join(x for x in ['fps=24', FIT, extra, POST] if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(B / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(OUT / f'{n}.mp4')], check=True)
    print('clip', n)
