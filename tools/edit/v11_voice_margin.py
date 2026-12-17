"""Keeps a layer under the narration (V11 mix): wherever the voice is speaking, the layer's short-term level is held at least MARGIN dB below
the voice's (100 ms windows, smoothed: 30 ms down, 250 ms back up); in the gaps between lines the layer plays as made.
Usage: python3 -I tools/edit/v11_voice_margin.py VOICE.flac LAYER.flac OUT.flac [MARGIN_DB]"""
import sys, subprocess, numpy as np
SR = 48000; v_f, l_f, out = sys.argv[1:4]; M = float(sys.argv[4]) if len(sys.argv) > 4 else 8.0
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
v, x = load(v_f), load(l_f); n = min(len(v), len(x)); v, x = v[:n], x[:n]; w = SR // 10; k = n // w
db = lambda a: 10 * np.log10((a[:k * w].astype(np.float64) ** 2).reshape(k, w, 2).mean((1, 2)) + 1e-12)
vd, xd = db(v), db(x); speaking = vd > -45
g_db = np.where(speaking, np.minimum(0, (vd - M) - xd), 0.0)
sm = np.zeros(k); cur = 0.0
for i in range(k):                                     # fast down, slow up
    cur = g_db[i] if g_db[i] < cur else cur + (g_db[i] - cur) * (1 - np.exp(-0.1 / 0.25)); sm[i] = cur
g = np.repeat(10 ** (sm / 20), w); g = np.pad(g, (0, n - len(g)), 'edge'); g = np.convolve(g, np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same')
x *= g[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', out], input=x.tobytes(), check=True)
print(f'{out}: held under the voice in {100 * (sm < -0.5).mean():.1f}% of windows; deepest {sm.min():.1f} dB')
