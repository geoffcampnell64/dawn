"""P2-038b (L57 "Ordinary people have always had leverage because the economy needed their work, and as machines take over
that work ..."): three NEW real clips (the Part One teacher / line worker / welder are no longer reused, audit R4-R6, N13).
Trim + grade in ONE ffmpeg pass each (24 fps, 1920x1080 cover crop, true blacks, light contrast) into motion/public/p2b/.
Sources (Pixabay Content License; credits in the video description): assets/broll/CREDITS.txt.
Usage: python3 -I tools/edit/p2b_work_media.py ROOT"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); B = ROOT / 'assets/broll/P2/p2b_work'; OUT = ROOT / 'motion/public/p2b'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
CLIPS = {   # name: (source, in s, duration s, extra)
    'work2_road':     ('P2B_work4_41501.mp4', 0.0, 3.4, ''),        # road crew at work, hi-vis, backhoe (Pixabay 41501)
    'work2_checkout': ('P2B_work4_159164.mp4', 0.3, 3.0, ''),       # supermarket cashiers at the tills (Pixabay 159164)
    'work2_bottling': ('P2B_work4_81241.mp4', 5.4, 3.55, ''),        # an automatic filling line, no hands (Pixabay 81241)
}
for n, (src, t0, dur, extra) in CLIPS.items():
    vf = ','.join(x for x in ['fps=24', FIT, extra, POST] if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(B / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(OUT / f'{n}.mp4')], check=True)
    print('clip', n)
