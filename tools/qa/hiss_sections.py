"""Hiss survey, the section layer: the audio inside each section render (narration plus anything the section render itself carries),
measured straight from the files named in the film manifest and placed at film time. Adds 'sections' to hiss_survey.npz.
Usage: python3 -I tools/qa/hiss_sections.py MANIFEST OUT_DIR [G]"""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from hisslib import load, hf, floor, SR
man, OUT = sys.argv[1], pathlib.Path(sys.argv[2]); G = float(sys.argv[3]) if len(sys.argv) > 3 else 2.9228
parts = []
for l in open(man):
    w = l.split()
    if len(w) == 3 and w[1].endswith('.mp4') and w[0] != 'done':
        x = load(w[1]); n = int(round(float(w[2]) * SR)); x = np.pad(x, (0, max(0, n - len(x))))[:n]; parts.append(x * G)
x = np.concatenate(parts); d = hf(x); fl = floor(d)
old = dict(np.load(OUT / 'hiss_survey.npz')); old['sections'] = d; old['sections_floor'] = fl; np.savez_compressed(OUT / 'hiss_survey.npz', **old)
print('sections median HF floor', round(float(np.median(fl)), 1))
