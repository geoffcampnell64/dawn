"""Place Astra's returned motion-graphics Foley (v8) back on the film: one film-length stem from the reel WAVs, by the segment table.

  python3 -I tools/edit/astra_graphics_track.py IN_DIR MANIFEST OUT.wav [--segments CSV] [--shift JSON] [--tail 0.5] [--gain 0]

IN_DIR   the folder of WAVs Astra returned (any sub-folders are searched): <reel>_part<N>.wav as named in segments.csv
         (column part_file). Each part starts at its first segment's 2-pop (segments.csv part_start_reel_s, reel seconds), so a
         segment's sound is at [start_reel_s - part_start_reel_s, end_reel_s - part_start_reel_s] in its part. If Astra returned one
         whole-reel file instead (<reel>.wav, starting at reel 0.0), that is used. Any rate/bit depth; read through ffmpeg.
MANIFEST the film manifest the stem is for (renders/FILM/manifest_*.txt): section starts are summed from it, and each segment is
         placed at its section's start + section_in_s, so the stem follows the sections even if their order or lengths change.
         A section whose INTERNAL timing changed needs a --shift JSON {"SECTION": seconds, ...} (or {"SECTION": [[from_s, shift_s], ...]}
         for a shift that starts part-way in), or a new Astra pass for the shots that moved.
Zip 11 (batch Z11) supersedes: inside each Z11 segment's window every other segment's audio is muted, with 20 ms fades.
--batch  only these batches (comma list: PART1, PART2, BROLL, BURSTS, Z11, Z12, Z13, ROOM), e.g. one stem for the graphics and bursts, one for the B-roll beds.
--tail   seconds of ring-out kept after each segment's last frame (faded out), never into the next segment, an excluded Astra
         window or the end of the section (default 0.5; the reel gives Astra 1.0 s of black after each segment).
Checks printed: missing parts, parts shorter than the segments they hold, sound in the 2-pop lead (beep or bleed: should be
silent), peak level per segment. Writes OUT.wav (48 kHz, 24-bit, stereo) and OUT.csv (the placement log).
Reel picture offsets measured after the build (picture_offsets_*.csv next to segments.csv) are applied per segment.
Sections not in the manifest are skipped (and said so)."""
import csv, json, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); SR = 48000
args = sys.argv[1:]
def opt(k, d):
    return args[args.index(k) + 1] if k in args else d
IN, MAN, OUT = Path(args[0]), args[1], Path(args[2])
SEGS = Path(opt('--segments', ROOT / 'review/astra/v8_graphics/segments.csv'))
SHIFT = json.load(open(opt('--shift', ''))) if '--shift' in args else {}
TAIL, GAIN = float(opt('--tail', 0.5)), 10 ** (float(opt('--gain', 0)) / 20)
EXCL = {'SECTION-A': [(124.5, 1e9)], 'SECTION-C': [(6.5, 11.25), (102.3, 1e9)], 'P2B': [(304.67, 1e9)], 'P3B': [(276.2, 1e9)],
        'P4': [(76.5, 86.6)], 'P7': [(238.6, 1e9)]}

starts, t = {}, 0.0
for line in open(MAN):
    p = line.split()
    if len(p) == 3 and p[0].isupper():
        try: d = float(p[2])
        except ValueError: continue
        starts[p[0]] = (t, d); t += d
film_len = t

def shift(sec, s):
    v = SHIFT.get(sec, 0.0)
    if isinstance(v, (int, float)): return float(v)
    return sum(float(b) for a, b in v if s >= float(a))

cache = {}
def load(name):
    if name in cache: return cache[name]
    hits = sorted(IN.rglob(name))
    if not hits: cache[name] = None; return None
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(hits[0]), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    cache[name] = np.frombuffer(raw, np.float32).reshape(-1, 2); return cache[name]

rows = list(csv.DictReader(open(SEGS)))
# zip 11 supersedes: inside any Z11 segment's window (section-local), every other segment's audio is muted (20 ms fades)
SUPERSEDING = ('Z11', 'Z19')          # re-cuts: inside their windows every other segment's audio is muted
SUPER = [(r['section'], float(r['section_in_s']), float(r['section_out_s']), r['batch']) for r in rows if r.get('batch') in SUPERSEDING]
if '--batch' in args: rows = [r for r in rows if r.get('batch', 'PART1') in opt('--batch', '').split(',')]   # e.g. PART1,PART2,BURSTS or BROLL
# measured picture offsets (frames) of built reels against their source: +k = the reel shows source frame i+k at its frame i (the reel
# builder's seek dropped the first frame), so a sound synced to the reel belongs k frames later on the film
OFF = {}
for f in SEGS.parent.glob('picture_offsets_*.csv'):
    for r in csv.DictReader(open(f)): OFF[r['segment']] = int(r['picture_offset_frames'])
buf = np.zeros((int(round(film_len * SR)) + SR, 2), np.float32)
log, missing = [], set()
for i, r in enumerate(rows):
    sec = r['section']
    if sec not in starts: print('skip (section not in manifest)', r['segment'], sec); continue
    x = load(r['part_file']); p0 = float(r['part_start_reel_s'])
    if x is None:
        x = load(r['reel'] + '.wav'); p0 = 0.0
    if x is None: missing.add(r['part_file']); continue
    a_in, b_in = float(r['section_in_s']), float(r['section_out_s'])
    # ring-out: up to TAIL after the last frame, not into the next segment of this section, an excluded window or the section end
    nxt = min([float(q['section_in_s']) for q in rows if q['section'] == sec and float(q['section_in_s']) >= b_in - 1e-6 and q is not r] + [starts[sec][1]] +
              [ea for ea, eb in EXCL.get(sec, []) if ea >= b_in - 1e-6])
    tail = max(0.0, min(TAIL, nxt - b_in))
    s0 = float(r['start_reel_s']) - p0; n = int(round((b_in - a_in + tail) * SR))
    i0 = int(round(s0 * SR)); seg = x[i0:i0 + n].copy()
    short = n - len(seg)
    if short > 0: seg = np.vstack([seg, np.zeros((short, 2), np.float32)])
    if tail > 0:
        k = int(round(tail * SR)); seg[-k:] *= np.linspace(1, 0, k, dtype=np.float32)[:, None]
    if r.get('batch') != 'ROOM':                     # room tone is sliced from one continuous signal per section: joins need no de-click
        k = int(0.004 * SR); seg[:k] *= np.linspace(0, 1, k, dtype=np.float32)[:, None]      # 4 ms de-click at the head
    lead = x[max(0, i0 - int(2.0 * SR)):max(0, i0 - int(0.1 * SR))]          # the 2-pop lead, beep frame included
    lead_db = 20 * np.log10(np.abs(lead).max() + 1e-9) if len(lead) else -999
    if r.get('batch') != 'ROOM' and (r.get('batch') not in SUPERSEDING or r.get('batch') == 'Z11'):   # room tone is its own floor layer
        for ssec, wa, wb, sb in SUPER:
            if ssec != sec or sb == r.get('batch'): continue
            i0w, i1w = int(round((wa - a_in) * SR)), int(round((wb - a_in) * SR))
            lo, hi = max(0, i0w), min(len(seg), i1w)
            if lo < hi:
                env = np.ones(len(seg), np.float32); env[lo:hi] = 0; f = int(0.02 * SR)
                if lo > 0: env[max(0, lo - f):lo] = np.linspace(1, 0, lo - max(0, lo - f))
                if hi < len(seg): env[hi:hi + f] = np.linspace(0, 1, len(env[hi:hi + f]))
                seg *= env[:, None]
    at = starts[sec][0] + a_in + shift(sec, a_in) + OFF.get(r['segment'], 0) / 24; j = int(round(at * SR))
    buf[j:j + len(seg)] += GAIN * seg[:max(0, len(buf) - j)]
    pk = 20 * np.log10(np.abs(seg).max() + 1e-9)
    log.append([r['segment'], sec, a_in, b_in, round(at, 4), round(tail, 3), round(pk, 1), round(lead_db, 1), round(short / SR, 3)])
    if short > SR * 0.05: print(f"{r['segment']}: part {r['part_file']} ends {short / SR:.2f} s before the segment does")
    if lead_db > -50: print(f"{r['segment']}: sound in the 2-pop lead ({lead_db:.1f} dBFS): beep or bleed in the returned file?")
for m in sorted(missing): print('missing', m)
buf = buf[:int(round(film_len * SR))]
pk = 20 * np.log10(np.abs(buf).max() + 1e-9)
if pk > -1: print(f'warning: stem peak {pk:.1f} dBFS')
OUT.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', str(OUT)], input=buf.tobytes(), check=True)
with open(OUT.with_suffix('.csv'), 'w', newline='') as fh:
    w = csv.writer(fh); w.writerow(['segment', 'section', 'section_in_s', 'section_out_s', 'film_at_s', 'tail_s', 'peak_dbfs', 'lead_peak_dbfs', 'missing_s']); w.writerows(log)
print(OUT, round(film_len, 3), 's;', len(log), 'segments placed,', len(missing), 'parts missing; stem peak', round(pk, 1), 'dBFS')
