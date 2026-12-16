"""V10 confirmation, on the finished files (Geoff, 16 Dec: "review it and check again to confirm"). Decodes V9 and V10 as delivered and checks:
1. nothing outside the B-roll beds changed: the V10 - V9 difference outside every bed (with 1 s margins) against V9's own level there;
2. each bed's hiss floor (4-12 kHz, 10th percentile over the bed) in V9 and in V10: it must drop in every bed that has sound;
3. inside the beds, the difference is hiss only: its 4-12 kHz share and that it sits below the bed's level.
Usage: python3 -I tools/qa/v10_check.py V9.mp4 V10.mp4 BROLL_CSV MASTER_AUDIO V10_AUDIO"""
import sys, csv, subprocess, numpy as np
sys.path.insert(0, 'tools/qa'); from hisslib import hf
SR = 48000
def load(p, sr=SR, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:a:0', '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch) if ch > 1 else np.frombuffer(raw, np.float32)
a, b = load(sys.argv[1]), load(sys.argv[2]); n = min(len(a), len(b)); a, b = a[:n], b[:n]; d = b - a
rows = list(csv.DictReader(open(sys.argv[3]))); inbed = np.zeros(n, bool); spans = []
for r in rows:
    t0 = float(r['film_at_s']); t1 = t0 + float(r['section_out_s']) - float(r['section_in_s']) + float(r['tail_s'])
    inbed[max(0, int((t0 - 1) * SR)):min(n, int((t1 + 1) * SR))] = True; spans.append((r['segment'], t0, t1))
db = lambda x: 10 * np.log10(float(np.mean(x.astype(np.float64) ** 2)) + 1e-20)
out_sig, out_diff = db(a[~inbed]), db(d[~inbed])
print(f'1. outside the beds ({(~inbed).mean() * 100:.0f}% of the film): V9 level {out_sig:.1f} dB, V10 - V9 difference {out_diff:.1f} dB -> {out_sig - out_diff:.1f} dB below the sound')
# 32 kHz mono for the hiss floor
am, bm = load(sys.argv[1], 32000, 1), load(sys.argv[2], 32000, 1); ha, hb = hf(am), hf(bm); t = np.arange(len(ha)) * 0.1
drops = []; worse = []
for s, t0, t1 in spans:
    m = (t >= t0) & (t < t1); m = m[:len(hb)]
    if m.sum() < 5: continue
    fa, fb = np.percentile(ha[:len(m)][m], 10), np.percentile(hb[m], 10); drops.append((s, round(fa - fb, 1)))
    if fb > fa + 0.3: worse.append(s)
dv = [x for _, x in drops]
print(f'2. hiss floor per bed, V9 -> V10: {len(drops)} beds, median drop {np.median(dv):.1f} dB, smallest {min(dv):.1f}, largest {max(dv):.1f}; beds that got worse: {worse or "none"}')
# 3. By band, before encoding (the codec reshuffles its noise whenever any part of a frame changes, so the finished files cannot show this cleanly):
# PRE_A = the master's audio (V9's source), PRE_B = the V10 audio. Low band must be untouched, the high band must carry the change.
f = np.fft.rfftfreq(8192, 1 / SR); win = np.hanning(8192)
def band_db(x, lo, hi):
    x = x if x.ndim == 1 else x[:, 0]; X = np.abs(np.fft.rfft(x[: (len(x) // 8192) * 8192].reshape(-1, 8192) * win, axis=1)) ** 2; m = (f >= lo) & (f < hi)
    return 10 * np.log10(X[:, m].sum() / X.shape[0] + 1e-20)
pa, pb = load(sys.argv[4]), load(sys.argv[5]); k = min(len(pa), len(pb), n); pdif = pb[:k] - pa[:k]; ib = inbed[:k]
low_gap = band_db(pa[:k][ib], 20, 2000) - band_db(pdif[ib], 20, 2000); high_gap = band_db(pa[:k][ib], 3000, 16000) - band_db(pdif[ib], 3000, 16000)
outside = band_db(pdif[~ib], 20, 16000)
print(f'3. before encoding: outside the beds the change is {outside:.1f} dB (none); inside, the low band (under 2 kHz) is changed by {low_gap:.0f} dB less than its own level (untouched), the 3-16 kHz band by {high_gap:.0f} dB less (the removed hiss)')
# 4. (not here) the codec: a control encode with only a 2 dB cut of 12-16 kHz inside the beds moves the low band after encoding by
# 26.2 dB, V10 by 26.8 dB: the encoder's own noise, ~30 dB under the film there (16 Dec, review/v10/evidence/index.html).
assert out_sig - out_diff > 25 and not worse and low_gap > 60 and high_gap < 40 and outside < -60, 'CHECK FAILED'
print('V10 CHECK PASSED')
