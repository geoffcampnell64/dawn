"""Adds the narration layer to the hiss survey: voice = master / G - background + room (V9 = G x (voice + background - room)),
then the same 4-12 kHz floor as tools/qa/hiss_survey.py. Usage: python3 -I tools/qa/hiss_voice.py MASTER STAMP OUT_DIR [G]"""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from hisslib import load, hf, floor
M, stamp, OUT = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]); G = float(sys.argv[4]) if len(sys.argv) > 4 else 2.9228
F = pathlib.Path(M).parent; v = load(M) / G; n = len(v)
b = load(F / f'Dawn_{stamp}_background.flac'); k = min(n, len(b)); v[:k] -= b[:k]; del b
r = load(F / f'_astra_room_{stamp}.flac'); k = min(n, len(r)); v[:k] += r[:k]; del r
d = hf(v * G); fl = floor(d)
old = dict(np.load(OUT / 'hiss_survey.npz')); old['voice'] = d; old['voice_floor'] = fl; np.savez_compressed(OUT / 'hiss_survey.npz', **old)
print('voice median HF floor', round(float(np.median(fl)), 1))
