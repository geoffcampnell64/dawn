"""Voice contrast checker: is the background (music + Foley) at least 20 dB under the voice while he speaks?

The audio counterpart of a colour-contrast checker (WCAG 2, SC 1.4.7 Low or No Background Audio, AAA:
background at least 20 dB below foreground speech, except occasional sounds of 1-2 s).

Usage: python3 -I tools/edit/contrast_check.py VOICE BACKGROUND [--target 20] [--warn 15] [--fail 10] [--from S] [--to S] [--except FILE]
Interpreted flexibly (Geoff, 15 Dec: not too strict): 20 dB is the target to aim for, not a gate. Spans over 2 s below
--warn are listed for a listen; only spans over 2 s below --fail block delivery (exit code 1). --except takes a JSON list
of [start, end, reason] spans that are exempt by design (for example a Foley feature or a deliberate musical swell under a word).
VOICE and BACKGROUND are any audio/video files on the same clock (the narration stem, and the music+Foley stem).
Measures EBU momentary loudness (400 ms window, 100 ms steps) of each with ffmpeg's ebur128 filter.
Speech level = the voice's short-term (3 s) loudness, counted where its momentary loudness is within 10 LU of its loud speech level; background = momentary loudness. Reports every span under the
minimum contrast; spans of 2 s or less are listed separately as the allowed short exceptions.
Analysis only: nothing here makes or changes sound.
"""
import re, subprocess, sys

def momentary(path, t0, t1):
    cmd = ['ffmpeg', '-hide_banner', '-nostats', '-ss', str(t0)] + (['-to', str(t1)] if t1 else []) + \
          ['-i', path, '-vn', '-af', 'ebur128=metadata=0', '-f', 'null', '-']
    err = subprocess.run(cmd, capture_output=True, text=True).stderr
    out = []
    f = lambda x: -120.0 if 'inf' in x else float(x)
    for m in re.finditer(r't:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)\s+S:\s*(-?[\d.]+|-inf)', err):
        out.append((float(m.group(1)) + t0, f(m.group(2)), f(m.group(3))))
    return out

def main():
    a = sys.argv[1:]
    voice, bg = a[0], a[1]
    get = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
    need, warn, fail, t0, t1 = get('--target', get('--min', 20.0)), get('--warn', 15.0), get('--fail', 10.0), get('--from', 0.0), get('--to', 0.0)
    exc = __import__('json').load(open(a[a.index('--except') + 1])) if '--except' in a else []
    V, B = momentary(voice, t0, t1 or None), dict((round(t, 1), m) for t, m, _ in momentary(bg, t0, t1 or None))
    loud = sorted(m for _, m, _ in V if m > -70)
    if not loud:
        print('no speech found'); return
    ref = loud[int(len(loud) * 0.9)]             # loud speech level (90th percentile of momentary loudness)
    # speech level = the voice's short-term (3 s) loudness, counted only where he is actually speaking
    speech = [(t, sv, B.get(round(t, 1), -120.0)) for t, mv, sv in V if mv > ref - 10 and sv > -70
              and not any(e[0] <= t <= e[1] for e in exc)]
    cs = sorted(v - b for _, v, b in speech)
    meet = sum(c >= need for c in cs) / len(cs)
    print(f'speech windows: {len(speech)} | contrast median {cs[len(cs)//2]:.1f} dB, worst 5% {cs[len(cs)//20]:.1f} dB, '
          f'at or above the {need:.0f} dB target: {100 * meet:.0f}% of speech')
    def spans(limit):
        out = []
        for t, v, b in speech:
            if v - b >= limit: continue
            if out and t - out[-1][1] <= 0.25: out[-1] = [out[-1][0], t, min(out[-1][2], v - b)]
            else: out.append([t, t, v - b])
        return [s for s in out if s[1] - s[0] > 2.0]
    W, F = spans(warn), spans(fail)
    print(f'listen (over 2 s under {warn:.0f} dB): {len(W)}' + ''.join(f'\n  {s[0]:8.1f}-{s[1]:8.1f} s  worst {s[2]:5.1f} dB' for s in W))
    print(f'FAIL (over 2 s under {fail:.0f} dB): {len(F)}' + ''.join(f'\n  {s[0]:8.1f}-{s[1]:8.1f} s  worst {s[2]:5.1f} dB' for s in F))
    sys.exit(1 if F else 0)

main()
