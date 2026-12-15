"""Voice contrast checker: is the background (music + Foley) at least 20 dB under the voice while he speaks?

The audio counterpart of a colour-contrast checker (WCAG 2, SC 1.4.7 Low or No Background Audio, AAA:
background at least 20 dB below foreground speech, except occasional sounds of 1-2 s).

Usage: python3 -I tools/edit/contrast_check.py VOICE BACKGROUND [--min 20] [--from S] [--to S]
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
    need, t0, t1 = get('--min', 20.0), get('--from', 0.0), get('--to', 0.0)
    V, B = momentary(voice, t0, t1 or None), dict((round(t, 1), m) for t, m, _ in momentary(bg, t0, t1 or None))
    loud = sorted(m for _, m, _ in V if m > -70)
    if not loud:
        print('no speech found'); return
    ref = loud[int(len(loud) * 0.9)]             # loud speech level (90th percentile of momentary loudness)
    # speech level = the voice's short-term (3 s) loudness, counted only where he is actually speaking
    speech = [(t, sv, B.get(round(t, 1), -120.0)) for t, mv, sv in V if mv > ref - 10 and sv > -70]
    bad, spans = [(t, v - b) for t, v, b in speech if v - b < need], []
    for t, c in bad:
        if spans and t - spans[-1][1] <= 0.25: spans[-1] = [spans[-1][0], t, min(spans[-1][2], c)]
        else: spans.append([t, t, c])
    cs = sorted(v - b for _, v, b in speech)
    print(f'speech windows: {len(speech)} | contrast median {cs[len(cs)//2]:.1f} dB, worst 5% {cs[len(cs)//20]:.1f} dB, '
          f'under {need:.0f} dB: {100 * len(bad) / len(speech):.1f}% of speech')
    longs = [s for s in spans if s[1] - s[0] > 2.0]
    shorts = [s for s in spans if s[1] - s[0] <= 2.0]
    print(f'FAIL spans over 2 s: {len(longs)}' + ''.join(f'\n  {s[0]:8.1f}-{s[1]:8.1f} s  worst {s[2]:5.1f} dB' for s in longs))
    print(f'short exceptions (<= 2 s): {len(shorts)}' + ''.join(f'\n  {s[0]:8.1f}-{s[1]:8.1f} s  worst {s[2]:5.1f} dB' for s in shorts[:15]))

main()
