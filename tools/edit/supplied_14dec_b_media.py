"""14 Dec (b): Geoff's three supplied clips -> motion/public/p5/ (one ffmpeg pass each; 24 fps by playing every frame, so no dropped
or repeated frames; P5's grade: true blacks, light contrast; 1920x1080 cover).
  office_r7.mp4   F35 open-plan office (23.976 fps, 720p), replaces P5-011's office (Geoff: "I'll find another office clip")
  unload.mp4      F36 a robot unloading a shipping container onto a conveyor (25 fps, 4K): P5-011b, L109 "while robots are still too
                  few to change most physical jobs"
  meat_pan.mp4    F37 cultured meat (24 fps, 720p): the raw cultured fillet in a pan (source 14.0-17.8 s, one continuous shot);
                  the top-right brand mark is cropped out (top 12 %, right 12 %). P5-025a2, L117 "reaches the price of farmed meat"
Usage: python3 -I tools/edit/supplied_14dec_b_media.py ROOT [name ...]"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
SRC = ROOT / 'assets/broll/incoming_geoff_14dec'; PUB = ROOT / 'motion/public/p5'; PUB4 = ROOT / 'motion/public/p4'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
GRAIN = 'noise=alls=4:allf=t'
JOBS = {  # name: (source, first frame, frame count, crop before the fit)
    'office_r7': ('F35_office_open_plan.mov', 12, 72, ''),
    'unload':    ('F36_robot_unloading_container.mp4', 65, 100, ''),
    'meat_pan':  ('F37_cultured_meat.mp4', 336, 91, 'crop=iw*0.88:ih*0.88:0:ih*0.12,'),
    # F38 a humanoid robot carrying a tote in a logistics warehouse (30 fps, 720p; the source's title card and corner logo are left
    # out: frames from 4.2 s, crop off the left 16 % and bottom 16 %). P4-013r, L95 "and robots that work a full shift" (the slot's
    # placeholder). 90 frames played at 24 fps = 3.75 s for a 2.8 s shot.
    'digit_shift': ('F38_humanoid_warehouse_tote.mp4', 126, 90, 'crop=iw*0.84:ih*0.84:iw*0.16:0,'),
}
for name, (src, f0, n, crop) in JOBS.items():
    if ONLY and name not in ONLY: continue
    out = (PUB4 if name == 'digit_shift' else PUB) / f'{name}.mp4'; tmp = out.with_name(out.stem + '.part.mp4')
    vf = f"select=between(n\\,{f0}\\,{f0 + n - 1}),setpts=N/(24*TB),{crop}{FIT},{POST},{GRAIN}"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(SRC / src), '-an', '-vf', vf, '-r', '24', '-c:v', 'libx264', '-crf', '16',
                    '-preset', 'medium', '-pix_fmt', 'yuv420p', str(tmp)], check=True)
    tmp.replace(out); print(out.name)
