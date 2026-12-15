"""Section-local mix windows for tools/edit/assemble_film_v3.sh (v3.7): per-window stem trims and contrast-check exceptions.

  python3 -I tools/edit/mix_windows.py trims  MANIFEST TRIMS.json STEM   -> prints the ffmpeg filter fragment for STEM (or nothing)
  python3 -I tools/edit/mix_windows.py except MANIFEST EXCEPT.json OUT.json -> writes contrast_check.py --except (film seconds)

TRIMS.json: a list of [stem, section, from_s, to_s, dB, note?] in section-local time on the film's own clock (the manifest's: v8 for
the v8 film); stem = gfx | broll | room (the Astra stems). Each trim holds its full dB over [from_s, to_s] and ramps in/out over FADE
(0.5 s) OUTSIDE the window, so the window itself is fully trimmed; overlapping trims multiply. The gain is evaluated every 10 ms.
EXCEPT.json: a list of [section, from_s, to_s, reason] (section-local), or [start_s, end_s, reason] (film time, passed through).
Sections not in the manifest are skipped (and said so, on stderr)."""
import json, re, sys

FADE = 0.5
mode, man = sys.argv[1], sys.argv[2]
starts, t = {}, 0.0
for line in open(man):
    p = line.split()
    if len(p) == 3 and re.fullmatch(r'[A-Z0-9-]+', p[0]):
        try: d = float(p[2])
        except ValueError: continue
        starts[p[0]] = (t, d); t += d

def film(sec, a, b, what):
    if sec not in starts: print(f'mix_windows: {what}: section {sec} not in the manifest, skipped', file=sys.stderr); return None
    s0, d = starts[sec]
    if not (0 <= a < b <= d): print(f'mix_windows: {what}: {sec} {a}-{b} outside the section (0-{d})', file=sys.stderr)
    return s0 + a, s0 + b

if mode == 'trims':
    stem, terms = sys.argv[4], []
    for row in json.load(open(sys.argv[3])):
        st, sec, a, b, db = row[:5]
        if st != stem: continue
        w = film(sec, float(a), float(b), f'trim {st}')
        if not w: continue
        k = 10 ** (float(db) / 20)
        terms.append(f'(1+({k:.6f}-1)*min(clip((t-{w[0] - FADE:.4f})/{FADE},0,1),clip(({w[1] + FADE:.4f}-t)/{FADE},0,1)))')
        print(f'trim {st} {sec} {a}-{b} {db:+} dB (film {w[0]:.3f}-{w[1]:.3f}, {FADE} s ramps outside){" : " + row[5] if len(row) > 5 else ""}', file=sys.stderr)
    if terms: print("asetnsamples=n=480,volume='" + '*'.join(terms) + "':eval=frame")
elif mode == 'except':
    out = []
    for row in json.load(open(sys.argv[3])):
        if isinstance(row[0], str):
            w = film(row[0], float(row[1]), float(row[2]), 'except')
            if w: out.append([round(w[0], 3), round(w[1], 3), f'{row[0]} {row[1]}-{row[2]}: {row[3]}'])
        else: out.append(row)
    json.dump(out, open(sys.argv[4], 'w'), indent=1)
    for e in out: print(f'except {e[0]:.3f}-{e[1]:.3f} s: {e[2]}', file=sys.stderr)
else: sys.exit(__doc__)
