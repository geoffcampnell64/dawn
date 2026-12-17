"""Subtitle sync against the real narration of the final film: for every cue, the true speech onset near its start and the true speech
end near its end, from the V12 narration layer (10 ms envelope; an onset = the voice rising out of a pause of at least 80 ms).
Usage: python3 -I tools/subs/sync_audit.py SRT [--fix OUT.srt]"""
import sys, re, subprocess, numpy as np
SR = 16000; H = 160
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '/home/user/Dawn/renders/FILM/v12_stems/V12_sec.flac', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, np.float32)
e = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(H) / H, 'same')[::H]) + 1e-9)       # 10 ms frames
peak = np.percentile(e[e > -60], 95); on = e > peak - 30                                     # voiced (within 30 dB of the voice's loud level)
# onsets: voiced after >= 8 frames unvoiced; offsets: unvoiced for >= 8 frames after voiced
ons, offs = [], []
run = 0
for i in range(1, len(on)):
    if not on[i]: run += 1
    else:
        if run >= 8: ons.append(i)
        run = 0
    if on[i - 1] and not on[i] and np.all(~on[i:i + 8]): offs.append(i)
ons, offs = np.array(ons) / 100, np.array(offs) / 100
ts = lambda s: sum(float(v) * k for v, k in zip(s.replace(',', '.').split(':'), (3600, 60, 1)))
fmt = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'
src = open(sys.argv[1], encoding='utf-8').read().strip().split('\n\n'); cues = []
for b in src:
    l = b.split('\n'); a, z = l[1].split(' --> '); cues.append([l[0], ts(a), ts(z), l[2:]])
ds, de = [], []
for c in cues:
    if c[3] == ['♪']: continue
    j = np.argmin(np.abs(ons - c[1])); d = ons[j] - c[1]
    if abs(d) <= 0.35: ds.append(d); c.append(ons[j])
    else: c.append(None)
    k = np.argmin(np.abs(offs - c[2])); de.append(offs[k] - c[2])
ds, de = np.array(ds), np.array(de)
print(f'{len(cues)} cues; starts at a pause: {len(ds)}; start error vs the voice: median {np.median(ds) * 1000:+.0f} ms, '
      f'|err| 90% {np.percentile(np.abs(ds), 90) * 1000:.0f} ms, max {np.abs(ds).max() * 1000:.0f} ms')
print(f'cue end vs nearest voice end: median {np.median(de) * 1000:+.0f} ms')
if '--fix' in sys.argv:
    out = sys.argv[sys.argv.index('--fix') + 1]; FR = 1 / 24; moved = 0
    for i, c in enumerate(cues):
        if len(c) > 4 and c[4] is not None:
            new = np.floor(c[4] / FR) * FR                                           # the frame the voice starts in
            if abs(new - c[1]) > 0.02: moved += 1
            c[1] = new
            if i > 0 and cues[i - 1][2] > new - 2 * FR: cues[i - 1][2] = new - 2 * FR   # keep the 2-frame gap
    for c in cues:
        if c[2] < c[1] + 1.0: c[2] = c[1] + 1.0
    open(out, 'w', encoding='utf-8').write('\n\n'.join(f'{i + 1}\n{fmt(c[1])} --> {fmt(c[2])}\n' + '\n'.join(c[3]) for i, c in enumerate(cues)) + '\n')
    print(f'wrote {out}: {moved} cue starts moved onto the frame the voice starts')
