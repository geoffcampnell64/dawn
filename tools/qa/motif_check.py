"""Checks every motif-bank demo for noise, independently of Astra's own self-check: sample peak, share of exact-zero samples, the
4-12 kHz energy per 0.1 s frame (the hiss band) and its steady floor, and spectral flatness in that band (white/pink noise is near 1,
pure tones near 0). Usage: python3 -I tools/qa/motif_check.py DIR OUT.json"""
import sys, json, glob, os, subprocess, numpy as np
D, OUT = sys.argv[1], sys.argv[2]; SR = 48000; res = {}
for f in sorted(glob.glob(os.path.join(D, '*.wav')) + glob.glob(os.path.join(D, '*.mp3'))):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); n = 4096; hop = 4800; w = np.hanning(n); fr = np.fft.rfftfreq(n, 1 / SR); b = (fr >= 4000) & (fr <= 12000)
    k = (len(x) - n) // hop
    if k < 1: continue
    S = np.abs(np.fft.rfft(np.stack([x[i * hop:i * hop + n] * w for i in range(k)]), axis=1)) ** 2 + 1e-24
    hfdb = 10 * np.log10(S[:, b].sum(1) / (w ** 2).sum() * 2 / n + 1e-24)
    act = 10 * np.log10(S.sum(1) / (w ** 2).sum() * 2 / n + 1e-24) > -80
    flat = np.exp(np.log(S[:, b]).mean(1)) / S[:, b].mean(1)
    res[os.path.basename(f)] = dict(
        dur=round(len(x) / SR, 2), peak_db=round(20 * np.log10(np.abs(x).max() + 1e-12), 1), zeros=round(float((x == 0).mean()), 3),
        hf_floor_db=round(float(np.percentile(hfdb[act], 10)) if act.any() else -240, 1), hf_median_db=round(float(np.median(hfdb[act])) if act.any() else -240, 1),
        hf_flatness=round(float(np.median(flat[act])) if act.any() else 0, 3))
json.dump(res, open(OUT, "w"), indent=1, default=float)
print(f"{'file':34}{'dur':>6}{'peak':>7}{'zeros':>7}{'HF floor':>9}{'HF med':>8}{'flat':>7}")
for k, v in res.items(): print(f"{k:34}{v['dur']:6.1f}{v['peak_db']:7.1f}{v['zeros']:7.2f}{v['hf_floor_db']:9.1f}{v['hf_median_db']:8.1f}{v['hf_flatness']:7.3f}")
