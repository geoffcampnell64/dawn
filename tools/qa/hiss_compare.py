"""Before/after hiss check over the whole film: the steady 4-12 kHz floor of two versions of the audio (tools/qa/hisslib.py), every
span where the floor stays above THRESH dB for 2 s or more, and the per-B-roll-segment change. Writes hiss_compare.npz and prints spans.
Usage: python3 -I tools/qa/hiss_compare.py BEFORE AFTER OUT_DIR [THRESH]"""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from hisslib import load, hf, floor, HOP, SR
b, af, OUT = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]); TH = float(sys.argv[4]) if len(sys.argv) > 4 else -52
fb = floor(hf(load(b))); fa = floor(hf(load(af))); np.savez_compressed(OUT / 'hiss_compare.npz', before=fb, after=fa)
def spans(f):
    hot = f > TH; out = []; i = 0
    while i < len(hot):
        if hot[i]:
            j = i
            while j < len(hot) and hot[j]: j += 1
            if (j - i) * HOP / SR >= 2: out.append((round(i * HOP / SR, 1), round(j * HOP / SR, 1), round(float(f[i:j].max()), 1)))
            i = j
        else: i += 1
    return out
sb, sa = spans(fb), spans(fa)
print(f'floor above {TH} dB for 2 s or more: before {len(sb)} spans, {sum(e - s for s, e, _ in sb):.0f} s; after {len(sa)} spans, {sum(e - s for s, e, _ in sa):.0f} s')
for s in sa: print('after still above:', s)
print('median floor before', round(float(np.median(fb)), 1), 'after', round(float(np.median(fa)), 1))
