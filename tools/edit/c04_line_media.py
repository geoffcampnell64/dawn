"""Section C, C4 arm line (src/sectionC/ArmLine.tsx): the real-footage window, v08b. Replaces Pixabay 141581 (the same clip as C3a;
film rule: no clip used twice anywhere). Source: Wikimedia Commons "Documentary - The Fourth Industrial Revolution.webm" (CC BY 3.0;
1080p transcode, 25 fps), trimmed with stream copy to assets/broll/C/robots_line/commons_4IR_345-375.webm (original 344.81-375.0 s).
Two real car body-shop shots (no captions or logos in these ranges):
  A  21.30-24.92 s (orig 366.1-369.7): yellow spot-welding robots behind the cell guarding, rack focus from sparks to sharp arms
  B  10.92-12.64 s (orig 355.7-357.5): high view down a body-shop line, car bodies between rows of yellow robots
Played A then B, slowed to 0.83x (5.34 s -> 6.43 s; the C4 line shot is 6.29 s) with frame blending to 24 fps, graded once here
(slight lift, a touch less green, as the other Section C plates); the component's CSS grade (contrast/saturate/brightness) stays.
Credit: description only (docs/description_credits.md). Writes motion/public/sectionC/c04_line.mp4.
Usage: python3 -I tools/edit/c04_line_media.py ROOT"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1])
SRC = ROOT / 'assets/broll/C/robots_line/commons_4IR_345-375.webm'
OUT = ROOT / 'motion/public/sectionC/c04_line.mp4'
SLOW = 0.83
CUTS = [(21.30, 24.92), (10.92, 12.64)]
parts = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[p{i}];' for i, (a, b) in enumerate(CUTS))
fc = (parts + ''.join(f'[p{i}]' for i in range(len(CUTS))) + f'concat=n={len(CUTS)}:v=1:a=0,setpts=PTS/{SLOW},'
      'framerate=fps=24:interp_start=0:interp_end=255:scene=100,'
      'colorbalance=gm=-0.03:gh=-0.02,colorlevels=rimin=0.03:gimin=0.03:bimin=0.03,'
      'scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[v]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(SRC), '-filter_complex', fc, '-map', '[v]', '-an',
                '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-r', '24', str(OUT)], check=True)
print(OUT)
