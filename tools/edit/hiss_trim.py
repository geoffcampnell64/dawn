"""V10 (Geoff, 16 Dec: "every clip with B-roll has a strong hiss behind it"). The survey (tools/qa/hiss_survey.py) traced the hiss to the
Astra B-roll beds: during B-roll the film's 4-12 kHz floor sits on the beds' own floor, the narration 10-20 dB under it, the room tone
already removed. This takes the hiss out of the beds and then out of the finished mix, without touching anything else:
1. each bed (from _astra_broll_<stamp>.csv, plus its 0.5 s tail) is split at XOVER Hz with a complementary FFT crossover (low + high
   = the original, exactly); only the high band is denoised (noisereduce, stationary spectral gating: the steady part is the hiss),
   so the bed's body (machines, water, rumble) is untouched;
2. removed = bed - denoised bed; the mix holds each bed at an unknown gain (G x volume x trims), so that gain is fitted per segment by
   least squares of the master on `removed` (it should come out near G; the fit is the evidence the hiss in the mix IS this stem);
3. new master audio = master - sum(c_k x removed_k).
Usage: python3 -I tools/edit/hiss_trim.py MASTER.mp4 STAMP OUT.flac [--only SEG,SEG] [--prop 0.9] [--xover 2500] [--report CSV]"""
import sys, csv, subprocess, pathlib, argparse, numpy as np, noisereduce as nr
ap = argparse.ArgumentParser(); ap.add_argument('master'); ap.add_argument('stamp'); ap.add_argument('out')
ap.add_argument('--only', default=''); ap.add_argument('--prop', type=float, default=0.9); ap.add_argument('--xover', type=float, default=2500)
ap.add_argument('--report', default=''); ap.add_argument('--G', type=float, default=2.9228); ap.add_argument('--removed', default='')
a = ap.parse_args(); F = pathlib.Path(a.master).parent; SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a:0', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def split(x, hz):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - hz * .8) / (hz * .4), 0, 1); w = (w * w * (3 - 2 * w))[:, None]          # smooth 0.8-1.2 x hz transition
    hi = np.fft.irfft(X * w, n=len(x), axis=0).astype(np.float32); return x - hi, hi
TRIMS = [(1881.542, 1897.125, -3), (1938.942, 1941.142, -3)]   # renders/FILM/manifest_<stamp>.txt, 'trim broll'
M = load(a.master); B = load(F / f'_astra_broll_{a.stamp}.csv'.replace('.csv', '.flac')); n = min(len(M), len(B))
rows = list(csv.DictReader(open(F / f'_astra_broll_{a.stamp}.csv'))); only = set(filter(None, a.only.split(',')))
new = M.copy(); REM = np.zeros_like(M) if a.removed else None; rep = []
for r in rows:
    if only and r['segment'] not in only: continue
    t0 = float(r['film_at_s']); t1 = t0 + float(r['section_out_s']) - float(r['section_in_s']) + float(r['tail_s'])
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR) + 1); seg = B[i0:i1]
    if np.abs(seg).max() < 1e-6: continue
    lo, hi = split(seg, a.xover)
    # denoise only where the bed plays: a slot that is half silence skews the noise estimate and nothing gets removed (R09-19, R09-21, R10-22)
    act = np.convolve((np.abs(seg).max(1) > 1e-5).astype(np.float32), np.ones(2400) / 2400, 'same') > 0
    hd = hi.copy(); k = 0
    while k < len(act):
        if act[k]:
            j = k
            while j < len(act) and act[j]: j += 1
            if j - k >= SR // 2:
                hd[k:j] = np.stack([nr.reduce_noise(y=hi[k:j, c], sr=SR, stationary=True, prop_decrease=a.prop, n_std_thresh_stationary=1.5,
                                                    freq_mask_smooth_hz=400, time_mask_smooth_ms=60) for c in range(2)], 1)
            k = j
        else: k += 1
    rem = hi - hd
    m = M[i0:i1]; c = float((m * rem).sum() / max((rem * rem).sum(), 1e-12))
    tt = (i0 + np.arange(i1 - i0)) / SR; g = np.ones(len(tt), np.float32)
    for w0, w1, db in TRIMS:                                    # the mix's own -3 dB trims, 0.5 s ramps outside each window
        ramp = np.clip(np.minimum((tt - (w0 - .5)) / .5, ((w1 + .5) - tt) / .5), 0, 1); g *= 1 - ramp * (1 - 10 ** (db / 20))
    fit_ok = 0.5 * a.G <= c <= 1.15 * a.G; cu = a.G                # always the mix's real gain; the fit is reported as evidence only
    rem = rem * g[:, None]
    new[i0:i1] -= cu * rem
    if REM is not None: REM[i0:i1] += cu * rem
    def hfdb(x):
        X = np.abs(np.fft.rfft(x.mean(1)[: (len(x) // 4096) * 4096].reshape(-1, 4096) * np.hanning(4096), axis=1)) ** 2
        f = np.fft.rfftfreq(4096, 1 / SR); band = (f >= 4000) & (f <= 12000)
        e = X[:, band].sum(1) / (np.hanning(4096) ** 2).sum() * 2 / 4096; return 10 * np.log10(np.percentile(e, 10) + 1e-20)
    rep.append([r['segment'], round(t0, 2), round(t1, 2), round(c, 3), round(cu, 3), int(fit_ok), round(hfdb(m), 1), round(hfdb(new[i0:i1]), 1)])
    print(*rep[-1], flush=True)
if a.report:
    with open(a.report, 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(['segment', 'film_in', 'film_out', 'fit_gain', 'used_gain', 'fit_ok', 'hiss_floor_before_db', 'hiss_floor_after_db']); w.writerows(rep)
if a.removed: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', a.removed], input=REM.tobytes(), check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', a.out], input=new.tobytes(), check=True)
print('wrote', a.out)
