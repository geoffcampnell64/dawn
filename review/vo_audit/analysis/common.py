"""Shared helpers for the VO audit (read-only on the project)."""
import json, re, subprocess
from pathlib import Path
import numpy as np

ROOT = Path('/home/user/Dawn')
S = Path('/tmp/claude-0/s/986688174226/scratchpad/vo_audit')
CACHE = S / 'pcm'; CACHE.mkdir(parents=True, exist_ok=True)
SR = 44100
PARTS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']
# pace_all.py constants
BASE, NUM, MAX = 0.30, 0.55, 0.80
NO_PACE = {'L1', 'L3', 'L15', 'L17'}
NUMW = set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
           'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion half percent'.split())


def load(path, sr=SR):
    path = Path(path)
    key = CACHE / (re.sub(r'[^A-Za-z0-9_.-]', '_', str(path.relative_to(ROOT) if str(path).startswith(str(ROOT)) else path)) + f'.{sr}.npy')
    if key.exists() and key.stat().st_mtime >= path.stat().st_mtime:
        return np.load(key)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy(); np.save(key, x); return x


def script_text():
    t = {}
    for f in sorted((ROOT / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^(L\d+):\s*(.*)', l)
            if m: t[m.group(1)] = m.group(2).strip()
    return t


def pace_cuts(ws):
    """Exactly pace.py's cut logic with pace_all.py's constants -> list of (k, cut_s, add_s, gap_s)."""
    out, has = [], False
    for k, (t, s, e) in enumerate(ws):
        if re.sub(r'[^a-z]', '', t.lower()) in NUMW or re.search(r'\d', t): has = True
        if k < len(ws) - 1 and re.search(r'[.?!]["”’]?$', t):
            gap = ws[k + 1][1] - e
            target = min(MAX, BASE + (NUM if has else 0.0))
            extra = max(0.0, target - gap)
            if extra > 0.02:
                out.append((k, e + min(gap, 0.06), extra, gap))
            has = False
    return out


def paced(P, lid, txt):
    return not (lid in NO_PACE or txt.get(lid, '').startswith('Part '))


def rms_db(x, sr=SR, win=0.010, hop=0.005):
    n, h = int(win * sr), int(hop * sr)
    if len(x) < n: return np.array([-120.0])
    fr = np.lib.stride_tricks.sliding_window_view(x, n)[::h]
    return 10 * np.log10((fr.astype(np.float64) ** 2).mean(1) + 1e-12)


def frame_feats(x, sr=SR, win=0.025, hop=0.010):
    """per frame: level dB, high-band (1-6 kHz) fraction, periodicity (max normalised autocorr for F0 70-400 Hz),
    spectral flatness. Frame centre times returned."""
    n, h = int(win * sr), int(hop * sr)
    if len(x) < n: return None
    fr = np.lib.stride_tricks.sliding_window_view(x, n)[::h].astype(np.float64)
    t = (np.arange(len(fr)) * h + n / 2) / sr
    lev = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    w = np.hanning(n)
    nf = 2048
    sp = np.abs(np.fft.rfft(fr * w, nf)) ** 2
    f = np.fft.rfftfreq(nf, 1 / sr)
    tot = sp[:, (f > 80) & (f < 10000)].sum(1) + 1e-20
    hb = sp[:, (f >= 1000) & (f <= 6000)].sum(1) / tot
    lb = sp[:, (f >= 80) & (f < 1000)].sum(1) / tot
    flat = np.exp(np.log(sp[:, (f > 300) & (f < 8000)] + 1e-20).mean(1)) / (sp[:, (f > 300) & (f < 8000)].mean(1) + 1e-20)
    # periodicity via autocorrelation of the frame (FFT based)
    frc = fr - fr.mean(1, keepdims=True)
    F = np.fft.rfft(frc * w, 2 * nf)
    ac = np.fft.irfft(np.abs(F) ** 2, 2 * nf)[:, :n]
    ac = ac / (ac[:, :1] + 1e-20)
    lo, hi = int(sr / 400), int(sr / 70)
    per = ac[:, lo:min(hi, n - 1)].max(1)
    return dict(t=t, lev=lev, hb=hb, lb=lb, per=per, flat=flat)


def mmss(s):
    s = max(0, s); return f'{int(s // 60)}:{s % 60:06.3f}'


from scipy.signal import butter, sosfilt
_SOS = butter(4, 200, 'highpass', fs=SR, output='sos')
def hp(x): return sosfilt(_SOS, x.astype(np.float64)).astype(np.float32)


def feats2(x, sr=SR, win=0.025, hop=0.010):
    """frame features on the 200 Hz high-passed signal: lev, band fractions, periodicity, flatness."""
    y = hp(x); n, h = int(win * sr), int(hop * sr)
    fr = np.lib.stride_tricks.sliding_window_view(y, n)[::h].astype(np.float64)
    t = (np.arange(len(fr)) * h + n / 2) / sr
    lev = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    w = np.hanning(n); nf = 2048
    sp = np.abs(np.fft.rfft(fr * w, nf)) ** 2; f = np.fft.rfftfreq(nf, 1 / sr)
    tot = sp[:, (f > 200) & (f < 16000)].sum(1) + 1e-20
    mid = sp[:, (f >= 1000) & (f < 6000)].sum(1) / tot
    hi = sp[:, (f >= 6000) & (f < 16000)].sum(1) / tot
    low = sp[:, (f >= 200) & (f < 1000)].sum(1) / tot
    m = (f > 300) & (f < 8000)
    flat = np.exp(np.log(sp[:, m] + 1e-20).mean(1)) / (sp[:, m].mean(1) + 1e-20)
    # periodicity on the raw (not HP) frame for F0 70-400 Hz
    fr0 = np.lib.stride_tricks.sliding_window_view(x.astype(np.float64), n)[::h][:len(fr)]
    fr0 = fr0 - fr0.mean(1, keepdims=True)
    F = np.fft.rfft(fr0 * w, 2 * nf); ac = np.fft.irfft(np.abs(F) ** 2, 2 * nf)[:, :n]; ac = ac / (ac[:, :1] + 1e-20)
    per = ac[:, int(sr / 400):int(sr / 70)].max(1)
    return dict(t=t, lev=lev, mid=mid, hi=hi, low=low, flat=flat, per=per)


def runs(mask, minlen=1, maxhole=0):
    """[(i,j)) runs of True, holes <= maxhole frames bridged."""
    out = []; i = 0; n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while True:
                while j < n and mask[j]: j += 1
                k = j
                while k < n and not mask[k] and k - j < maxhole: k += 1
                if k < n and mask[k] and k - j <= maxhole: j = k; continue
                break
            if j - i >= minlen: out.append((i, j))
            i = j
        else: i += 1
    return out


def speech_mask(F):
    """speech = above -45 dB HP and not breath-like, or voiced (periodicity > .6, > -50 dB, low band)."""
    bl = (F['lev'] < -26) & (F['mid'] > 0.45) & (F['hi'] < 0.20) & (F['per'] < 0.55)
    return ((F['lev'] > -45) & ~bl) | ((F['per'] > 0.6) & (F['lev'] > -50) & (F['low'] > 0.3))


def breath_mask(F):
    return ((F['lev'] > -60) & (F['lev'] < -26) & (F['mid'] > 0.45) & (F['hi'] < 0.20) & (F['per'] < 0.55)
            & (F['flat'] > 0.03))


def find_breaths(x, F=None):
    """breath events: runs >= 120 ms of breath-like frames that are not speech; returns list of dict(t0,t1,lev)."""
    F = F or feats2(x)
    bm = breath_mask(F) & ~((F['per'] > 0.6) & (F['lev'] > -50) & (F['low'] > 0.3))
    ev = []
    for i, j in runs(bm, minlen=12, maxhole=2):
        ev.append(dict(t0=float(F['t'][i] - 0.0125), t1=float(F['t'][j - 1] + 0.0125), lev=float(F['lev'][i:j].max()),
                       mid=float(F['mid'][i:j].mean()), hi=float(F['hi'][i:j].mean())))
    return ev, F
