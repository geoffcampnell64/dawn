"""Part One Sections B/C real B-roll: trim, 24 fps, 1080p, grade toward the look (finish_clip.py), crush the black point.
Sources in assets/broll/ (Pixabay, credits in assets/broll/CREDITS.txt). Usage: python3 -I tools/edit/sectionBC_broll.py ROOT [clip ...]"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); SRC = ROOT / 'assets' / 'broll'; OUT = ROOT / 'motion' / 'public' / 'sectionC'; OUT.mkdir(parents=True, exist_ok=True)
R = lambda *n: [str(ROOT / 'refs' / 'crops' / f'{x}.jpg') for x in n]
#   out            source            in(s)  dur(s)  refs                 strength  shot / line
CLIPS = [
    # 12 Dec paced narration: c03_power 4.5 -> 4.8 s, c06_port 5.6 -> 5.9 s, c10_site 5.8 -> 6.1 s (their shots got longer: 4.54 incl. dissolve, 5.66, 5.89 s)
    ('c01_hall',    'BC_88220.mp4',    2.0,  7.0,  R('SAS2', 'S1'),     0.35),   # C1 "Physical work runs on a slower clock": factory hall, people small
    ('c03_power',   'BC_121849.mp4',   2.0,  4.8,  R('I6', 'I9'),       0.30),   # C3 "the factories ... and the power those factories run on": power plant at sunset (alt: BC_10447 steelworks 10-14.5 s)
    ('c06_port',    'C/bottleneck/pixabay_23008.mp4', 3.0, 5.9, R('I6', 'I9'), 0.35),   # C6 "supply chains set the pace ...": Kwai Chung container terminal, drone push (v2 note d; was c06_frame BC_109166 skyscraper)
    ('c10_site',    'BC_41826.mp4',    3.0,  6.1,  R('I6', 'I4'),       0.35),   # C10 "what gets built first and who it's for": site, people small
    # C3a "the factories that make them": yellow robot arms assembling (Pixabay 141581). Was the C1 Geoff-sourced slot; Geoff kept
    # it (v04 review: "we don't have to refind the very first shot"), so no placeholder label. Same take and grade as before.
    # 14 Dec note 1: the source has its own scene cut at 8.08 s (warehouse take -> arms); in at 8.0 left 2 stray warehouse frames
    # (SECTION-C 5:54.67). In-point 8.12 starts clean on the arms (source runs to 21.6 s, dur unchanged).
    ('c01_build',   'C/robots_built/pixabay_141581.mp4', 8.12, 6.6, R('SAS2', 'S1'), 0.30),
]
# Pre-grade before the reference transfer (clip -> ffmpeg filters). C6 is hazy daylight: cooler and down (plan_sectionC_v2.md).
PRE = {'c06_port': 'eq=brightness=-0.05:saturation=0.82:gamma=0.92,colorbalance=rs=-0.04:gs=-0.01:bs=0.05:rm=-0.03:bm=0.03'}

# ---- Geoff-sourced slots (docs/plan_sectionC_v2.md C5; C1 was kept as c01_build above) -----------------------------------------------------------------
# Paths are relative to assets/. While a slot's source is NOT under incoming/, the cut shows it with its placeholder label
# (this script writes motion/src/sectionC/slots.json, which SectionC.tsx reads). TO SWAP IN GEOFF'S CLIP: drop it in
# assets/incoming/, change that ONE line below to ('incoming/<file>', <in s>, <dur s>), then run
#   python3 -I tools/edit/sectionBC_broll.py /home/user/Dawn c05_humanoid
# The label disappears by itself. Shot length: C5 6.21 s (keep dur >= this).
SLOTS = {
    'c05_humanoid': ('broll/C/robots_built/pixabay_141581.mp4', 14.6, 6.4),   # C5 humanoid on a line. Interim: 141581, a second take (never SAFFiR, never generated)
}
LABELS = {'c05_humanoid': ('HUMANOID ON LINE: Geoff sourcing', 'interim: Pixabay 141581, second take (no humanoid)')}
import json
(ROOT / 'motion' / 'src' / 'sectionC' / 'slots.json').write_text(json.dumps(
    {k: (None if src.startswith('incoming/') else {'label': LABELS[k][0], 'note': LABELS[k][1]}) for k, (src, _, _) in SLOTS.items()}, indent=1) + '\n')

# C5 (v1, dropped in v2): real humanoid in a space built for people (US Navy SAFFiR walking a ship passageway, public domain). The usable take is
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
CLIPS += [(k, Path('..') / src, t0, dur, R('SAS2', 'S1'), 0.30) for k, (src, t0, dur) in SLOTS.items()]
for out, name, t0, dur, refs, k in CLIPS:
    if ONLY and out not in ONLY: continue
    tmp, dst = OUT / f'_{out}.mp4', OUT / f'{out}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', str(SRC / name), '-t', str(dur), '-an',
                    '-vf', ','.join(filter(None, [PRE.get(out), 'fps=24,scale=1920:1080:flags=lanczos'])), '-c:v', 'libx264', '-crf', '12', str(tmp)], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'tools' / 'gen' / 'finish_clip.py'), str(tmp), str(dst), str(k), *refs], check=True, capture_output=True)
    tmp.unlink()
    fixed = OUT / f'_{out}_post.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(dst), '-vf', POST, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(fixed)], check=True)
    fixed.replace(dst); print(dst.name)
