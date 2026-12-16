"""Evidence for the V10 hiss removal, for Geoff to check before V10 is built: a whole-film timeline of the hiss floor before/after with
the B-roll beds shaded; a before/after spectrogram for every bed; and listening clips (V9 / after / what was taken out) for a few beds.
Usage: python3 -I tools/qa/hiss_evidence.py V9.mp4 AFTER.flac REMOVED.flac OUT_DIR"""
import sys, csv, subprocess, pathlib, numpy as np
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
v9, af, remf, OUT = sys.argv[1], sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4]); OUT.mkdir(parents=True, exist_ok=True)
H = pathlib.Path('review/v10/hiss'); SR = 32000
cmp = np.load(H / 'hiss_compare.npz'); fb, fa = cmp['before'], cmp['after']; t = np.arange(len(fb)) * 0.1
rep = list(csv.DictReader(open(H / 'hiss_removed_by_broll.csv'))); bed = {r['segment']: r for r in csv.DictReader(open(H / 'bed_alone.csv'))}
fig, ax = plt.subplots(figsize=(16, 3.6), dpi=110)
for r in rep: ax.axvspan(float(r['film_in']) / 60, float(r['film_out']) / 60, color='#f2c27a', alpha=.18, lw=0)
ax.plot(t / 60, fb, color='#b04a3a', lw=.6, label='V9'); ax.plot(t / 60, fa, color='#2a6db0', lw=.6, label='after (V10)')
ax.set_xlim(0, t[-1] / 60); ax.set_ylim(-80, -30); ax.set_xlabel('film time (minutes)'); ax.set_ylabel('hiss floor 4-12 kHz (dB)')
ax.text(.995, .95, 'V9', color='#b04a3a', transform=ax.transAxes, ha='right', va='top', fontsize=11, weight='bold')
ax.text(.995, .82, 'after (V10)', color='#2a6db0', transform=ax.transAxes, ha='right', va='top', fontsize=11, weight='bold')
ax.text(.005, .95, 'shaded: B-roll beds', color='#9a6a20', transform=ax.transAxes, ha='left', va='top', fontsize=10)
for s in ['top', 'right']: ax.spines[s].set_visible(False)
fig.tight_layout(); fig.savefig(OUT / 'timeline.png'); plt.close(fig)
def pcm(p, t0, t1, ch=1, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(t1 - t0), '-i', str(p), '-map', '0:a:0', '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
def spec(x):
    n = 2048; hop = 512; w = np.hanning(n); k = (len(x) - n) // hop
    S = np.abs(np.fft.rfft(np.stack([x[i * hop:i * hop + n] * w for i in range(k)]), axis=1)).T
    return 20 * np.log10(S + 1e-9)
segs = [r for r in rep if bed.get(r['segment'], {}).get('drop_db', '') != '']
per = 14
for p in range(0, len(segs), per):
    chunk = segs[p:p + per]; fig, axs = plt.subplots(len(chunk), 2, figsize=(12, 1.25 * len(chunk)), dpi=90, squeeze=False)
    for i, r in enumerate(chunk):
        t0, t1 = float(r['film_in']), min(float(r['film_out']), float(r['film_in']) + 12)
        for j, src in enumerate([v9, af]):
            S = spec(pcm(src, t0, t1)); a = axs[i, j]
            a.imshow(S, origin='lower', aspect='auto', extent=[0, t1 - t0, 0, SR / 2000], vmin=-40, vmax=40, cmap='magma')
            a.set_yticks([0, 4, 8, 12, 16]); a.tick_params(labelsize=6); a.set_xticks([])
            if j == 0: a.set_ylabel(f"{r['segment']}\n{int(t0 // 60)}:{t0 % 60:04.1f}", fontsize=7)
            if i == 0: a.set_title(['V9 (kHz up the side)', 'after (V10)'][j], fontsize=9)
        b = bed[r['segment']]; axs[i, 1].text(1.01, .5, f"bed hiss\n-{b['drop_db']} dB", transform=axs[i, 1].transAxes, fontsize=7, va='center')
    fig.tight_layout(); fig.savefig(OUT / f'spectro_{p // per + 1}.jpg'); plt.close(fig)
pick = sorted(segs, key=lambda r: float(r['hiss_floor_before_db']) - float(r['hiss_floor_after_db']), reverse=True)[:5]
pick += [r for r in segs if r['segment'] == 'R10-19']
clips = []
for r in pick:
    t0 = float(r['film_in']); t1 = float(r['film_out']); m = (t0 + t1) / 2; a0, a1 = max(t0, m - 5), min(t1, m + 5)
    for tag, src, gain in [('v9', v9, 0), ('after', af, 0), ('removed', remf, 12)]:
        f = OUT / f"{r['segment']}_{tag}.mp3"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a0), '-t', str(a1 - a0), '-i', src, '-map', '0:a:0', '-af', f'volume={gain}dB,afade=t=in:d=0.05,afade=t=out:st={a1 - a0 - .05}:d=0.05',
                        '-c:a', 'libmp3lame', '-b:a', '192k', str(f)], check=True)
    clips.append((r['segment'], round(a0, 1), round(a1, 1)))
import json; json.dump(clips, open(OUT / 'clips.json', 'w')); print('clips', clips)
