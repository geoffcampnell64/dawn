"""Shared helpers for the hiss survey: decode to mono 32 kHz, the 4-12 kHz energy per 0.1 s frame, and its steady floor."""
import subprocess, numpy as np
from scipy.ndimage import percentile_filter
SR = 32000; HOP = 3200; NF = 4096
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
def hf(x):
    n = (len(x) - NF) // HOP; win = np.hanning(NF).astype(np.float32); f = np.fft.rfftfreq(NF, 1 / SR); band = (f >= 4000) & (f <= 12000)
    out = np.empty(n, np.float32)
    for k in range(0, n, 2000):
        idx = np.arange(k, min(n, k + 2000))[:, None] * HOP + np.arange(NF)[None, :]
        S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2
        out[k:k + len(idx)] = S[:, band].sum(1) / (win ** 2).sum() * 2 / NF
    return 10 * np.log10(out + 1e-20)
def floor(db): return percentile_filter(db, 10, size=21, mode='nearest')
