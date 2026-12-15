"""Build the light-pass mute list for film v8 (read by tools/sfx/light_track.py --mute), so Astra's Foley and the ElevenLabs
light pass never double up and text lands silent everywhere (review/astra/INVENTORY_v8.md, proposal 3; README 6, 7).

  python3 -I tools/sfx/build_light_mute_v8.py [OUT.csv] [--shift review/v8/p7_vo_shift.json] [--with-part2]

Rows muted (keys = section, event, light_pass_sound, as light_track.py matches them against sfx/light/spotting_*.csv):
  1. every review/astra/v8_graphics/events_all.csv row of class `astra` (Astra's graphics pass voices it);
  2. every row of class `silent-text` (the 33 text-landing ticks: text is silent, the voice says it);
  3. the P7 air_whoosh_soft on the iris into the reversed burst (v7 clock 235.667 s; the spotting is on the v8 P7 clock, so it is
     looked up at 235.667 + the P7 shift), which Astra's B3 burst now voices (README 6).
  --with-part2 also mutes class `v8-part2` (the PART 2 zip-6 cues Astra voices: SECTION-B ruler, C7a, C11 odds strip, P3B firsts).
  Off by default: not decided yet.
Checks (exit 1 on failure): every key matches a spotting row; the SINGULARITY marker_write row (SECTION-A 151.13, Geoff's force) is
NOT muted. Writes OUT (default review/astra/v8_graphics/light_mute_v8.csv) and prints the counts."""
import csv, glob, json, sys
from pathlib import Path

ROOT = Path('/home/user/Dawn')
a = sys.argv[1:]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
pos = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--shift',))]
OUT = Path(pos[0]) if pos else ROOT / 'review/astra/v8_graphics/light_mute_v8.csv'
SHIFT = json.load(open(opt('--shift', ROOT / 'review/v8/p7_vo_shift.json')))
CLASSES = ['astra', 'silent-text'] + (['v8-part2'] if '--with-part2' in a else [])
WHOOSH_V7 = ('P7', 235.667, 'air_whoosh_soft')

def shift(sec, s):
    v = SHIFT.get(sec, 0.0)
    return float(v) if isinstance(v, (int, float)) else sum(float(b) for f, b in v if s >= float(f))

key = lambda sec, ev, snd: (sec.strip(), ev.strip(), snd.strip())
spot = []
for f in sorted(glob.glob(str(ROOT / 'sfx/light/spotting_*.csv'))):
    spot += [dict(r, _file=Path(f).name) for r in csv.DictReader(open(f))]
spot_keys = {}
for r in spot: spot_keys.setdefault(key(r['section'], r['event'], r['sound_id']), []).append(r)

rows, seen = [], set()
for r in csv.DictReader(open(ROOT / 'review/astra/v8_graphics/events_all.csv')):
    if r['class'] not in CLASSES: continue
    k = key(r['section'], r['event'], r['light_pass_sound'])
    if k in seen: continue                              # one key mutes every spotting row it matches
    seen.add(k); rows.append([*k, r['section_s'], r['class']])
sec, t7, snd = WHOOSH_V7
t8 = t7 + shift(sec, t7)
hit = [r for r in spot if r['section'].strip() == sec and r['sound_id'].strip() == snd and abs(float(r['time_s']) - t8) < 0.05]
if len(hit) != 1: sys.exit(f'P7 whoosh: expected 1 spotting row at {t8:.2f} s (v8 clock), found {len(hit)}')
k = key(hit[0]['section'], hit[0]['event'], hit[0]['sound_id'])
if k not in seen: seen.add(k); rows.append([*k, hit[0]['time_s'], 'burst-B3 (Astra voices the reversed burst; v7 235.667)'])

bad = [r for r in rows if tuple(r[:3]) not in spot_keys]
if bad: sys.exit(f'{len(bad)} mute keys match no spotting row, e.g. {bad[0][:3]}')
sing = [k for k in seen if k[0] == 'SECTION-A' and k[2] == 'marker_write' and 'SINGULARITY' in k[1]]
if sing: sys.exit('the SINGULARITY marker_write row would be muted: it must stay (Geoff, 15 Dec)')
if not any(r['section'].strip() == 'SECTION-A' and r['sound_id'].strip() == 'marker_write' and 'SINGULARITY' in r['event'] for r in spot):
    print('warning: no SINGULARITY marker_write row in the spotting')

OUT.parent.mkdir(parents=True, exist_ok=True)
with open(OUT, 'w', newline='') as fh:
    w = csv.writer(fh); w.writerow(['section', 'event', 'light_pass_sound', 'section_s', 'class']); w.writerows(rows)
n_spot = sum(len(spot_keys[tuple(r[:3])]) for r in rows)
by = {c: sum(1 for r in rows if r[4] == c) for c in dict.fromkeys(r[4] for r in rows)}
print(f'{OUT}: {len(rows)} keys ({", ".join(f"{c} {n}" for c, n in by.items())}) -> {n_spot} of {len(spot)} spotting rows muted; '
      f'SINGULARITY marker_write kept; P7 whoosh at {t8:.3f} s (v8 clock)')
