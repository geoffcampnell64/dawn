"""For every span the hiss check still flags, which layer carries the 4-12 kHz energy (sections = narration and anything inside the section
renders; broll after the hiss removal; gfx; music; light; foley), and how hiss-like it is: steadiness (the floor within 1 dB of the median
over the span) and spectral flatness 4-12 kHz (white or pink hiss is near-flat; speech, water and hits are not).
Usage: python3 -I tools/qa/hiss_attribute.py AFTER.flac REMOVED.flac STAMP OUT_DIR [THRESH]"""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from hisslib import load, hf, floor, HOP, SR, NF
af, remf, stamp, OUT = sys.argv[1], sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4]); TH = float(sys.argv[5]) if len(sys.argv) > 5 else -52
F = pathlib.Path('renders/FILM'); G = 2.9228
d = dict(np.load(OUT / 'hiss_survey.npz')); fa = np.load(OUT / 'hiss_compare.npz')['after']
x = load(af); A = hf(x)
win = np.hanning(NF).astype(np.float32); fr = np.fft.rfftfreq(NF, 1 / SR); band = (fr >= 4000) & (fr <= 12000)
def flat(i0, i1):
    idx = np.arange(i0, i1, 2)[:, None] * HOP + np.arange(NF)[None, :]; idx = idx[idx[:, -1] < len(x)]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1))[:, band] ** 2 + 1e-20
    return float(np.median(np.exp(np.log(S).mean(1)) / S.mean(1)))
b = load(F / f'_astra_broll_{stamp}.flac') * G; r_ = load(remf); k_ = min(len(b), len(r_)); b = b[:k_] - r_[:k_]; d['broll_after'] = hf(b); del b, r_
hot = fa > TH; i = 0; rows = []
while i < len(hot):
    if hot[i]:
        j = i
        while j < len(hot) and hot[j]: j += 1
        if (j - i) * HOP / SR >= 2:
            lv = {k: float(np.median(d[k][i:j])) for k in ['sections', 'broll_after', 'gfx', 'music', 'light', 'foley']}
            top = max(lv, key=lv.get); steady = float(np.mean(np.abs(A[i:j] - np.median(A[i:j])) < 1.0))
            rows.append((round(i * HOP / SR, 1), round(j * HOP / SR, 1), round(float(fa[i:j].max()), 1), top, round(lv[top], 1), round(steady, 2), round(flat(i, j), 3)))
        i = j
    else: i += 1
import collections; c = collections.Counter(r[3] for r in rows)
print('spans', len(rows), 'by top layer', dict(c))
for r in rows: print(*r)
np.save(OUT / 'hiss_spans_after.npy', np.array(rows, dtype=object), allow_pickle=True)
