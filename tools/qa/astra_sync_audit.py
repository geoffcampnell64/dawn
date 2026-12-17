"""Astra timing audit (V11): sound onsets in the raw Astra layer against visual events in the V11 picture.
Visual events: frame-to-frame change (mean abs difference, 192x108 grey) per frame; an event = a local rise in change. Audio onsets: positive
spectral flux in 10 ms hops. Per Part: the best overall lag (cross-correlation of the two event trains within +-1.5 s). Per onset: the
distance to the nearest visual event within +-0.75 s. Writes review/v11/check/astra_sync.json and prints a summary.
Usage: python3 -I tools/qa/astra_sync_audit.py"""
import json, subprocess, numpy as np
ROOT = '/home/user/Dawn'; FPS = 24; W, H = 192, 108
shots = json.load(open(f'{ROOT}/review/v11/scenes/shots.json'))
proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/renders/FILM/Dawn_v11_picture.mp4', '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
chg = [0.0]; prev = None; fs = W * H                                # streamed: one frame at a time (the whole film does not fit in memory)
while True:
    b = proc.stdout.read(fs * 240)
    if not b: break
    f = np.frombuffer(b, np.uint8)[: len(b) // fs * fs].reshape(-1, H, W).astype(np.float32)
    if prev is not None: f = np.concatenate([prev[None], f])
    chg += list(np.abs(np.diff(f, axis=0)).mean((1, 2))); prev = f[-1]
chg = np.array(chg)
vt = np.arange(len(chg)) / FPS
rise = np.r_[0, np.diff(chg)]; ve = (rise > np.maximum(0.15, 3 * np.median(np.abs(rise)))) & (chg > 0.2)
cut = chg > 25                                                       # hard cuts: not sound events for graphics
vev = vt[ve & ~cut]
SR = 16000; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{ROOT}/renders/FILM/v11_stems/V11_astra.flac', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
hop, n = 160, 1024; k = (len(a) - n) // hop; win = np.hanning(n); flux = np.zeros(k); lvl = np.zeros(k); prevS = None
for c in range(0, k, 20000):                                          # STFT in chunks, keeping only flux and level
    idx = np.arange(c, min(k, c + 20000))[:, None] * hop + np.arange(n)[None, :]
    Sc = np.log1p(np.abs(np.fft.rfft(a[idx] * win, axis=1)) * 100); P = (np.expm1(Sc) / 100) ** 2
    lvl[c:c + len(idx)] = 10 * np.log10(P.mean(1) + 1e-18)
    D = np.diff(np.vstack([prevS[None] if prevS is not None else Sc[:1], Sc]), axis=0); flux[c:c + len(idx)] = np.maximum(D, 0).sum(1); prevS = Sc[-1]
at = np.arange(k) * hop / SR
thr = np.median(flux[lvl > -70]) * 4 if (lvl > -70).any() else 1e9
pk = [i for i in range(1, k - 1) if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1] and lvl[i] > -70]
aon = []; last = -1
for i in pk:
    if at[i] - last > 0.06: aon.append(at[i]); last = at[i]
aon = np.array(aon)
def part_of(t): return max((s for s in shots if s['t0'] <= t), key=lambda s: s['t0'])
res = {'parts': {}, 'onsets': []}
for p in range(8):
    t0 = min(s['t0'] for s in shots if s['id'].startswith(f'{p}-')); t1 = max(s['t1'] for s in shots if s['id'].startswith(f'{p}-'))
    ao = aon[(aon >= t0) & (aon < t1)]; vo = vev[(vev >= t0 - 2) & (vev < t1 + 2)]
    if len(ao) < 5: res['parts'][p] = dict(onsets=int(len(ao))); continue
    lags = np.arange(-1.5, 1.5001, 1 / FPS); score = [np.sum(np.min(np.abs((ao[:, None] + L) - vo[None, :]), axis=1) < 0.5 / FPS) for L in lags]
    best = float(lags[int(np.argmax(score))]); base = int(score[len(lags) // 2])
    res['parts'][p] = dict(onsets=int(len(ao)), best_lag_s=round(-best, 3), matched_at_best=int(max(score)), matched_at_zero=base)
for t in aon:
    near = vev[np.abs(vev - t) <= 0.75]; d = float(near[np.argmin(np.abs(near - t))] - t) if len(near) else None
    s = part_of(t); res['onsets'].append(dict(t=round(float(t), 3), shot=s['id'], d=None if d is None else round(d, 3)))
json.dump(res, open(f'{ROOT}/review/v11/check/astra_sync.json', 'w'), indent=0)
ds = np.array([o['d'] for o in res['onsets'] if o['d'] is not None]); nn = sum(1 for o in res['onsets'] if o['d'] is None)
print(f'{len(aon)} Astra onsets, {len(vev)} visual events')
for p, v in res['parts'].items(): print('Part', p, v)
print(f'nearest visual event: within 1 frame {np.mean(np.abs(ds) <= 1.5 / FPS) * 100:.0f}%, within 3 frames {np.mean(np.abs(ds) <= 3.5 / FPS) * 100:.0f}%, '
      f'median offset {np.median(ds) * 1000:+.0f} ms (visual minus sound); no visual event within 0.75 s: {nn}')
