#!/usr/bin/env python3
"""Automatic QA for a rendered film section. See tools/qa/README.md.
usage: python3 -I render_check.py <section.mp4> <SECTION_ID> <out_dir> [--expect-frames N] [--allow allow.json]"""
import argparse, json, os, re, subprocess, sys
import numpy as np

W, H, SR = 240, 135, 16000
EPS = 0.15          # mean abs luma diff below this = identical frame (0..255 scale)
MIN_SHOT = 12

def run(cmd):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

def decode(path):
    info = run(["ffmpeg", "-hide_banner", "-i", path]).stderr.decode(errors="replace")
    m = re.search(r"([\d.]+) fps", info)
    fps = float(m.group(1)) if m else 24.0
    has_audio = "Audio:" in info
    v = run(["ffmpeg", "-v", "error", "-i", path, "-an", "-vf", f"scale={W}:{H}:flags=area,format=gray",
             "-f", "rawvideo", "-"]).stdout
    fr = np.frombuffer(v, np.uint8)
    fr = fr[: len(fr) // (W * H) * W * H].reshape(-1, H, W)
    a = run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]).stdout
    au = np.frombuffer(a[: len(a) // 2 * 2], np.int16).astype(np.float32) / 32768 if has_audio else np.zeros(0, np.float32)
    return fr, au, fps, has_audio

def runs(mask, minlen=1):
    """(start, end_inclusive) of True runs of length >= minlen."""
    m = np.concatenate([[0], mask.astype(np.int8), [0]]); e = np.diff(m)
    s, t = np.where(e == 1)[0], np.where(e == -1)[0] - 1
    return [(int(a), int(b)) for a, b in zip(s, t) if b - a + 1 >= minlen]

def local_med(x, i, r=12):
    w = np.concatenate([x[max(0, i - r):i], x[i + 1:i + r + 1]]); w = w[np.isfinite(w)]
    return np.median(w) if len(w) else np.nan

def phase_speed(fr):
    win = (np.hanning(H)[:, None] * np.hanning(W)[None]).astype(np.float32)
    n = len(fr) - 1; sp = np.full(n, np.nan); conf = np.zeros(n)
    for s in range(0, n, 128):
        A = np.fft.rfft2(fr[s:s + 129].astype(np.float32) * win)
        R = A[1:] * np.conj(A[:-1]); R /= np.abs(R) + 1e-3 * np.abs(R).mean() + 1e-9
        r = np.fft.irfft2(R, s=(H, W)); k = r.reshape(len(r), -1).argmax(1)
        dy, dx = np.divmod(k, W); dy = np.where(dy > H // 2, dy - H, dy); dx = np.where(dx > W // 2, dx - W, dx)
        sp[s:s + len(r)] = np.hypot(dx, dy); conf[s:s + len(r)] = r.reshape(len(r), -1).max(1)
    return sp, conf

def analyse(fr, au, fps, has_audio, expect):
    flags = []
    def add(kind, label, f0, f1=None, detail="", t0=None, t1=None):
        t0 = f0 / fps if t0 is None else t0; t1 = (f1 if f1 is not None else f0) / fps if t1 is None else t1
        flags.append(dict(type=kind, label=label, frame=int(f0), start_s=round(t0, 3), end_s=round(t1, 3), detail=detail))
    n = len(fr); vdur = n / fps; f32 = fr.astype(np.float32)
    # 1 integrity
    if expect is not None and n != expect: add("integrity", "frame_count", 0, detail=f"{n} frames, expected {expect}")
    if not has_audio or len(au) == 0: add("integrity", "no_audio", 0, detail="no audio stream")
    else:
        adur = len(au) / SR
        if abs(adur - vdur) > 1 / fps: add("integrity", "av_duration", 0, detail=f"video {vdur:.3f}s audio {adur:.3f}s")
    if n < 3: return flags, {}
    d = np.abs(np.diff(f32, axis=0)).mean((1, 2))                 # d[i]: frame i -> i+1
    d2 = np.abs(f32[2:] - f32[:-2]).mean((1, 2))                  # d2[i]: frame i -> i+2
    luma = f32.mean((1, 2))
    # 2 cuts, flashes
    med = np.median(d); mad = np.median(np.abs(d - med)) * 1.4826 + 0.05
    nb = np.maximum(np.r_[0, d[:-1]], np.r_[d[1:], 0])
    cut = (d > med + 10 * mad) & (d > 10) & (d > 3 * nb)
    flash = np.zeros(n, bool)
    for i in range(1, n - 1):                                      # frame i unlike both neighbours, which are alike
        if d[i - 1] > 8 and d[i] > 8 and d2[i - 1] < 0.4 * min(d[i - 1], d[i]): flash[i] = True
    # a flash makes two big diffs; treat them as a flash, not as cuts
    for i in np.where(flash)[0]: cut[i - 1] = cut[i] = False; add("flash", "flash_frame", i, detail=f"d_prev={d[i-1]:.1f} d_next={d[i]:.1f} d_skip={d2[i-1]:.1f}")
    bigd = (d > 8) & (d > 3 * nb)                                  # also catch flashes with 3 big diffs missed above
    cuts = np.where(cut)[0]
    near_cut = np.zeros(n + 5, bool)
    for c in cuts: near_cut[max(0, c - 2):c + 4] = True
    bounds = [-1] + list(cuts) + [n - 1]
    for a, b in zip(bounds[1:-2], bounds[2:-1]):                   # interior shots only
        if b - a < MIN_SHOT: add("short_shot", "short_shot", a + 1, b, detail=f"{b-a} frames")
    # 3 black / luma spike / freeze
    fmax = f32.reshape(n, -1).max(1)
    for a, b in runs((luma < 3) & (fmax < 24), 2): add("black", "black_frames", a, b, detail=f"{b-a+1} frames, luma {luma[a:b+1].mean():.1f}")
    for i in range(5, n - 5):
        nbm = np.median(np.r_[luma[i-5:i-1], luma[i+2:i+6]])
        if abs(luma[i] - nbm) > 45 and not flash[i] and abs(luma[i + 1] - nbm) < 20 and luma[i] >= 8:
            add("flash", "luma_spike", i, detail=f"luma {luma[i]:.0f} vs {nbm:.0f}")
    zero = d < EPS
    for a, b in runs(zero, 7):                                     # >=8 identical frames a..b+1
        if luma[a] < 8: continue
        pre, post = d[max(0, a - 24):a], d[b + 1:b + 25]
        if len(pre) >= 6 and len(post) >= 6 and np.median(pre) > 0.8 and np.median(post) > 0.8 and not cut[max(0, a - 1)] and not cut[min(n - 2, b + 1)]:
            add("freeze", "freeze", a, b + 1, detail=f"{b-a+2} identical frames ({(b-a+2)/fps:.2f}s) in moving shot")
    # 4 stutter: isolated zero diffs inside moving stretches
    WN = 48; cz = np.r_[0, np.cumsum(zero)]; mask = np.zeros(len(d), bool)
    for s in range(0, len(d) - WN):
        nz = cz[s + WN] - cz[s]; seg = d[s:s + WN]
        if 3 <= nz <= 0.6 * WN and np.median(seg[~zero[s:s + WN]]) > 0.8 and not cut[s:s + WN].any():
            zr = runs(zero[s:s + WN])
            if max(b - a + 1 for a, b in zr) <= 2: mask[s:s + WN] = True
    for a, b in runs(mask):
        zp = np.where(zero[a:b + 1])[0] + a
        if len(zp) < 3: continue
        gaps = np.diff(zp); per = float(np.median(gaps)); reg = float(np.mean(np.abs(gaps - per) <= 1))
        span = b - a + 1
        lab = "twos_like" if (1.6 <= per <= 2.4 and span < 2 * fps) else ("stutter_alternating" if per < 2.6 else "stutter_dup_frames")
        add("stutter", lab, a, b + 1, detail=f"period {per:.1f} frames, regularity {reg:.0%}, {len(zp)} holds over {span/fps:.2f}s")
    # 5 jerk
    sp, conf = phase_speed(fr); sp[zero] = 0; conf[zero] = 1; sp[conf < 0.1] = np.nan
    last = -99
    for i in range(1, len(sp) - 1):
        if not np.isfinite(sp[i]) or near_cut[i] or flash[i:i + 2].any() or i - last < 12: continue
        m = local_med(sp, i)
        if np.isfinite(m) and sp[i] > 3 * m and sp[i] - m > 2 and conf[i] > 0.15:
            last = i; add("jerk", "motion_jump", i, i + 1, detail=f"{sp[i]:.1f} px/frame vs local median {m:.1f}")
    # 6 audio
    if len(au) > SR:
        hp = np.diff(au, prepend=au[0]); c2 = np.r_[0, np.cumsum(hp.astype(np.float64) ** 2)]
        N = 160; idx = np.arange(N, len(hp) - N)
        loc = np.sqrt((c2[idx + N + 1] - c2[idx - N] - hp[idx] ** 2) / (2 * N)) + 1e-6
        hit = idx[(np.abs(hp[idx]) > loc * 31.6) & (np.abs(hp[idx]) > 0.05)]
        lastc = -SR
        for k in hit:
            if k - lastc > 0.05 * SR and not near_cut[min(int(k / SR * fps), len(near_cut) - 1)]:
                add("audio_click", "click", k / SR * fps, detail=f"{20*np.log10(abs(hp[k])/loc[k-N]):.0f} dB over local HP rms", t0=k / SR, t1=k / SR)
            lastc = k
        sil = np.abs(au) <= 2 / 32768; blk = SR // 100
        rms10 = np.sqrt(np.convolve(au ** 2, np.ones(blk) / blk, "same")[::blk] + 1e-12)  # 10 ms
        for a, b in runs(sil, int(0.25 * SR)):
            if a < SR or b > len(au) - SR: continue
            pre, post = rms10[max(0, a // blk - 50):a // blk], rms10[b // blk + 1:b // blk + 51]
            if np.median(pre) > 10 ** (-50 / 20) and np.median(post) > 10 ** (-50 / 20):
                add("audio_dropout", "dropout", a / SR * fps, detail=f"{(b-a+1)/SR:.2f}s digital silence", t0=a / SR, t1=(b + 1) / SR)
        hop = SR // 20; nfr = len(au) // hop
        db = 20 * np.log10(np.sqrt((au[:nfr * hop].reshape(nfr, hop) ** 2).mean(1)) + 1e-5)
        k = 10; lastj = -9
        while k < nfr - 11:   # speech syllables swing 10+ dB, so also require the 0.5 s medians either side to differ
            step = db[k + 1] - db[k - 1]
            before, after = np.median(db[k - 10:k]), np.median(db[k + 1:k + 11])
            fi = min(int(k * 0.05 * fps), len(near_cut) - 1)
            if abs(step) > 10 and abs(after - before) > 14 and min(before, after) > -36 and not near_cut[fi] and k - lastj > 10:
                lastj = k; add("audio_level_jump", "level_jump", k * 0.05 * fps, detail=f"{step:+.0f} dB in 100 ms ({before:.0f} -> {after:.0f} dBFS sustained)", t0=k * 0.05, t1=k * 0.05 + 0.1)
            k += 1
    stats = dict(frames=n, fps=fps, video_s=round(vdur, 3), audio_s=round(len(au) / SR, 3), cuts=[int(c) for c in cuts], median_diff=float(med))
    return flags, stats

def strip(path, t, out, fps):
    t0 = max(0.0, t - 2 / fps)
    run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t0:.3f}", "-i", path, "-an", "-frames:v", "5",
         "-vf", "scale=320:-2,tile=5x1:padding=2", "-q:v", "5", out])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("section"); ap.add_argument("out")
    ap.add_argument("--expect-frames", type=int); ap.add_argument("--allow")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    fr, au, fps, has_audio = decode(a.video)
    flags, stats = analyse(fr, au, fps, has_audio, a.expect_frames)
    allow = json.load(open(a.allow)) if a.allow else []
    flags.sort(key=lambda f: f["start_s"])
    for i, f in enumerate(flags, 1):
        f["id"] = f"{a.section}_F{i:02d}"; f["allowed"] = None
        for s, e, why in allow:
            if f["start_s"] <= e and f["end_s"] >= s: f["allowed"] = why; break
        if f["type"] != "integrity":
            f["strip"] = f"{f['id']}_{f['label']}.jpg"
            strip(a.video, (f["start_s"] + f["end_s"]) / 2 if f["end_s"] - f["start_s"] < 1 else f["start_s"], os.path.join(a.out, f["strip"]), fps)
    live = [f for f in flags if not f["allowed"]]
    res = dict(section=a.section, video=a.video, stats=stats, n_flags=len(live), n_allowed=len(flags) - len(live), flags=flags)
    json.dump(res, open(os.path.join(a.out, f"{a.section}_qa.json"), "w"), indent=1)
    md = [f"# QA {a.section}", f"{stats.get('frames')} frames @ {fps:g} fps, video {stats.get('video_s')}s, audio {stats.get('audio_s')}s, "
          f"{len(stats.get('cuts', []))} cuts. Flags: {len(live)} (+{len(flags)-len(live)} allowed).", "",
          "| id | time s | type/label | detail | strip |", "|---|---|---|---|---|"]
    for f in flags:
        tag = f"{f['type']}/{f['label']}" + (f" [allowed: {f['allowed']}]" if f["allowed"] else "")
        md.append(f"| {f['id']} | {f['start_s']:.2f}-{f['end_s']:.2f} | {tag} | {f['detail']} | {f.get('strip','')} |")
    open(os.path.join(a.out, f"{a.section}_qa.md"), "w").write("\n".join(md) + "\n")
    print(f"{a.section}: {len(live)} flags, {len(flags)-len(live)} allowed -> {a.out}")
    return 1 if live else 0

if __name__ == "__main__":
    sys.exit(main())
