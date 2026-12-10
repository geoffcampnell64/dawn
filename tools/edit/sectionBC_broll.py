"""Part One Sections B/C real B-roll: trim, 24 fps, 1080p, grade toward the look (finish_clip.py), crush the black point.
Sources in assets/broll/ (Pixabay, credits in assets/broll/CREDITS.txt). Usage: python3 -I tools/edit/sectionBC_broll.py ROOT [clip ...]"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); SRC = ROOT / 'assets' / 'broll'; OUT = ROOT / 'motion' / 'public' / 'sectionC'; OUT.mkdir(parents=True, exist_ok=True)
R = lambda *n: [str(ROOT / 'refs' / 'crops' / f'{x}.jpg') for x in n]
#   out            source            in(s)  dur(s)  refs                 strength  shot / line
CLIPS = [
    ('c01_hall',    'BC_88220.mp4',    2.0,  7.0,  R('SAS2', 'S1'),     0.35),   # C1 "Physical work runs on a slower clock": factory hall, people small
    ('c03_power',   'BC_121849.mp4',   2.0,  4.5,  R('I6', 'I9'),       0.30),   # C3 "the factories ... and the power those factories run on": power plant at sunset (alt: BC_10447 steelworks 10-14.5 s)
    ('c06_frame',   'BC_109166.mp4',  20.0,  6.2,  R('I6', 'I9'),       0.35),   # C6 "supply chains ... take years to expand": steel frame, crews in hi-vis
    ('c10_site',    'BC_41826.mp4',    3.0,  5.8,  R('I6', 'I4'),       0.35),   # C10 "what gets built first and who it's for": site, people small
]
# C5: real humanoid in a space built for people (US Navy SAFFiR walking a ship passageway, public domain). The usable take is
# 3.9 s (30.2-34.1 s); slowed to 0.62x with motion interpolation to fill the line.
SLOW = {'c05_saffir': ('COMMONS_SAFFiR_1080p.webm', 30.2, 3.9, 0.62, R('SAS2', 'S1'), 0.25)}
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'          # true blacks (never lifted)
ONLY = sys.argv[2:]
for out, (name, t0, dur, sp, refs, k) in SLOW.items():
    if ONLY and out not in ONLY: continue
    tmp, dst = OUT / f'_{out}.mp4', OUT / f'{out}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(SRC / name), '-an',   # -t on the input: cut before slowing
                    '-vf', f'setpts=PTS/{sp},minterpolate=fps=24:mi_mode=mci,scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-crf', '12', str(tmp)], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'tools' / 'gen' / 'finish_clip.py'), str(tmp), str(dst), str(k), *refs], check=True, capture_output=True)
    tmp.unlink(); print(dst.name)
for out, name, t0, dur, refs, k in CLIPS:
    if ONLY and out not in ONLY: continue
    tmp, dst = OUT / f'_{out}.mp4', OUT / f'{out}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', str(SRC / name), '-t', str(dur), '-an',
                    '-vf', 'fps=24,scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-crf', '12', str(tmp)], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'tools' / 'gen' / 'finish_clip.py'), str(tmp), str(dst), str(k), *refs], check=True, capture_output=True)
    tmp.unlink()
    fixed = OUT / f'_{out}_post.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(dst), '-vf', POST, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(fixed)], check=True)
    fixed.replace(dst); print(dst.name)
