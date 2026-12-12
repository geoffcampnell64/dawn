#!/usr/bin/env python3
"""Storyboard packs for reviewers: one contact sheet per 80 s of film (a frame every 4 s, 5x4, 320 px, timestamped) plus the
narration spoken in that window (from the pre-pacing word timings, mapped onto the 12 Dec 0424 master's section offsets).
usage: storyboard.py FILM OUTDIR
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path('/home/user/Dawn')
film, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
STEP, PER = 4.0, 20
# (part, section film start, section part start, part start, part end) on the OLD (pre-pacing) timelines
def L(P): return {l['line']: l for l in json.load(open(ROOT / f'vo/{P}/prepace/lines.json'))['lines']}
P1, P2, P3 = L('P1'), L('P2'), L('P3')
SECS = [('P1', 0.0, 0.0, 0, 43.5), ('P1', 43.5, 43.5, 43.5, 205.667), ('P1', 205.667, P1['L19']['start'], P1['L19']['start'], P1['L29']['start']),
        ('P1', 370.167, P1['L29']['start'], P1['L29']['start'], 1e9),
        ('P2', 476.167, 0, 0, P2['L47']['start']), ('P2', 698.042, P2['L47']['start'], P2['L47']['start'], 1e9),
        ('P3', 1003.417, 0, 0, P3['L75']['start']), ('P3', 1211.667, P3['L75']['start'], P3['L75']['start'], 1e9),
        ('P4', 1486.083, 0, 0, 1e9), ('P5', 1757.75, 0, 0, 1e9), ('P6', 2068.417, 0, 0, 1e9), ('P7', 2323.833, 0, 0, 1e9)]
words = []
for P, fs, ps, a, b in SECS:
    lines = json.load(open(ROOT / f'vo/{P}/prepace/lines.json'))['lines']; W = json.load(open(ROOT / f'vo/{P}/prepace/words.json'))
    for l in lines:
        if not (a <= l['start'] < b) or l['line'] in ('L15', 'L17'): continue
        for w, s, e in W[l['line']]:
            words.append((fs + l['start'] + s - ps, w))
words.sort()
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film]).decode().strip().strip(','))
n = 0; t0 = 0.0
while t0 < dur:
    ims = []
    for k in range(PER):
        t = t0 + k * STEP
        if t >= dur: break
        f = out / '_f.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', film, '-frames:v', '1', '-vf', 'scale=320:-2', str(f)], check=True)
        im = Image.open(f).convert('RGB'); d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 52, 14], fill='black'); d.text((3, 2), f'{int(t // 60)}:{int(t % 60):02d}', fill='yellow')
        ims.append(im)
    sh = Image.new('RGB', (5 * 320, 4 * 180))
    for k, im in enumerate(ims): sh.paste(im, ((k % 5) * 320, (k // 5) * 180))
    tag = f'{n:02d}_{int(t0 // 60):02d}m{int(t0 % 60):02d}s'
    sh.save(out / f'{tag}.jpg', quality=80)
    txt = ' '.join(w for t, w in words if t0 <= t < t0 + PER * STEP)
    (out / f'{tag}.txt').write_text(f'Film {int(t0//60)}:{int(t0%60):02d} to {int((t0+PER*STEP)//60)}:{int((t0+PER*STEP)%60):02d}\nNarration: {txt}\n')
    n += 1; t0 += PER * STEP
(out / '_f.jpg').unlink(missing_ok=True)
print(n, 'sheets')
