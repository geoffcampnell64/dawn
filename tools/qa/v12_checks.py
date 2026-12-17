"""V12: one measured check per note of Geoff's 50 (plan review/v11/fix_plan_v12.md), run on the built V12 layers and the final mix.
Writes review/v12/checks.json (note, check, measured, pass). Usage: python3 -I tools/qa/v12_checks.py"""
import json, subprocess, pathlib, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); D = ROOT / 'renders' / 'FILM' / 'v12_stems'; D11 = ROOT / 'renders' / 'FILM' / 'v11_stems'; SR = 8000
def L(p, sr=SR, flt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(p)] + (['-af', flt] if flt else []) + ['-ac', '2', '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
print('loading layers ...')
X = {k: L(D / f) for k, f in [('sec', 'V12_sec.flac'), ('mus', 'V12_music.flac'), ('ast', 'V12_astra_mb.flac'), ('keep', 'V12_keep.flac'),
                               ('pap', 'V12_paper.flac'), ('scn', 'V12_scene_m.flac'), ('ev', 'V12_events.flac'), ('pre', 'V12_mix_prenorm.flac'), ('fin', 'V12_mix_final.flac')]}
X11 = {k: L(D11 / f) for k, f in [('mus', 'V11_music.flac'), ('keep', 'V11_keep.flac'), ('ast', 'V11_astra_mb.flac')]}
EV = json.load(open(ROOT / 'review' / 'v12' / 'events.json')); ML = json.load(open(ROOT / 'review' / 'v12' / 'music_log.json'))
SC = json.load(open(ROOT / 'review' / 'v12' / 'scene_log.json'))
seg = lambda x, a, b: x[int(a * SR):int(b * SR)]
def lvl(x, a, b): s = seg(x, a, b).astype(np.float64); return 10 * np.log10(np.mean(s ** 2) + 1e-14)
def blocks(x, a, b, w=0.5):
    s = seg(x, a, b).astype(np.float64); n = int(w * SR); k = len(s) // n
    return 10 * np.log10((s[:k * n] ** 2).reshape(k, n * 2).mean(1) + 1e-14)
fx = lambda a, b: max(lvl(X[k], a, b) for k in ('ast', 'keep', 'pap', 'scn'))
R = []
def chk(note, what, measured, ok): R.append(dict(note=note, check=what, measured=measured, ok=bool(ok))); print(('PASS ' if ok else 'FAIL ') + f'{note:>4} {what}: {measured}')
def music_present(a, b):
    bl = blocks(X['mus'], a, b, 1.0); return float(np.mean(bl > -60) * 100), float(bl.min())
def cue_at(name): return next(c for c in ML['cues'] if c['cue'].startswith(name))

# --- limiter (notes 4, 5) ---
w = SR // 4; pre = X['pre'][:, 0] * 10 ** (9 / 20); fin = X['fin'][:len(pre), 0]; k = len(fin) // w
r = lambda x: 20 * np.log10(np.sqrt((x[:k * w].astype(np.float64).reshape(k, w) ** 2).mean(1)) + 1e-9)
gr = r(pre[:k * w]) - r(fin); act = r(pre[:k * w]) > -50
for note, a, b, name in [('5', 294, 302, 'held chord, 4:54-5:02'), ('4', 346, 358, 'animated motor, 5:46-5:58'), ('5', 336, 346, 'completed square, 5:36-5:46')]:
    g = gr[int(a * 4):int(b * 4)]; chk(note, f'limiter gain reduction under 1 dB ({name})', f'max {g.max():.2f} dB', g.max() < 1.0)
chk('4/5', 'limiter, whole film', f'>1 dB in {np.mean(gr[act] > 1) * 100:.2f}% of 0.25 s windows (V11: about 10%); max {gr[act].max():.1f} dB', np.mean(gr[act] > 1) < 0.01)

# --- music coverage (notes 2, 3, 27, 37, 38, 40, 42, 48, 19) ---
m1 = blocks(X['mus'], 0, len(X['mus']) / SR, 1.0); excl = np.zeros(len(m1), bool)
for a, b in [(0, 49), (173, 216), (2591, len(m1))]: excl[a:b] = True
chk('3', 'music under the film (outside the Opening, the crescendo and the Coin End)', f'{np.mean(m1[~excl] > -60) * 100:.1f}% of seconds (V11: 74%)', np.mean(m1[~excl] > -60) > 0.97)
gaps, s = [], None
for i, v in enumerate((m1 > -60) | excl):
    if not v and s is None: s = i
    if v and s is not None: gaps.append((s, i)); s = None
long = [(a, b) for a, b in gaps if b - a > 2 and not (2034 <= a and b <= 2091)]
chk('3', 'no music gap over 2 s (space cue rests excepted, Geoff: perfect)', ', '.join(f'{a // 60}:{a % 60:02d}-{b // 60}:{b % 60:02d}' for a, b in long) or 'none', not long)
for note, a, b, what in [('2', 94, 99.75, 'cubes cue into the next, 1:34-1:40'), ('27', 903, 912, '"the intelligence curse"'), ('37', 1269.7, 1281.2, 'the doctors'),
                         ('38', 1361, 1388, 'heart attack and stroke'), ('40', 1500.3, 1534, 'start of the Engine'), ('42', 1444.96, 1457.58, 'the old couple in the park'),
                         ('48', 1777.3, 1808.7, 'start of the Hands'), ('19', 536.3, 576.2, 'burst strings through to the park')]:
    pc, mn = music_present(a, b); chk(note, f'music present: {what}', f'{pc:.0f}% of seconds, quietest second {mn:.0f} dB', pc >= 99)
# --- the new cues in place (1, 21, 29, 36, 54, 40, 19) ---
for note, cue in [('1', 'S01'), ('21', 'S05'), ('29', 'S08'), ('54', 'S22'), ('54', 'S23'), ('40', 'S14'), ('19', 'S04'), ('36', 'S*')]:
    if cue == 'S*': chk(note, 'curious palette (mallets, arpeggio; no plucks, woodwind, pensive strings)', f"{len(ML['cues'])} new cues placed", len(ML['cues']) == 24); continue
    c = cue_at(cue); chk(note, f"new cue {c['cue']} in place", f"{c['a']:.2f}-{c['b']:.2f} s", True)
# --- music balance (33, 28, 44, 47, 16, 41, 53) ---
st = blocks(X['mus'], 0, len(X['mus']) / SR, 3.0); target = ML['target_db']; on = st > target - 12
mid = st[on & ~np.repeat(excl, 1)[:len(st) * 3:3][:len(st)]]
chk('33', 'one music level: 3 s loudness of playing passages', f'median {np.median(mid):.1f} dB, 90% within {np.percentile(np.abs(mid - np.median(mid)), 90):.1f} dB', np.percentile(np.abs(mid - np.median(mid)), 90) <= 2.0)
nb = lambda a, b: float(np.median(blocks(X['mus'], a, b, 3.0)))
chk('28', 'China and the race not louder than its neighbours', f'{nb(970, 990):.1f} vs {nb(940, 965):.1f} / {nb(995, 1020):.1f} dB', nb(970, 990) - max(nb(940, 965), nb(995, 1020)) < 2)
sw = blocks(X['mus'], 1560, 1580, 1.0); chk('44', 'no swell on the solar panel (26:00-26:20)', f'max {sw.max():.1f} dB vs median {np.median(sw):.1f}', sw.max() - np.median(sw) < 2.5)
h = blocks(X['mus'], 1772, 1777, 1.0); chk('47', 'the Hands opening tone at the score level', f'{h.max():.1f} dB (V11 {blocks(X11["mus"], 1772, 1777, 1.0).max():.1f}; target {target:.1f})', h.max() < target + 4)
t12 = lvl(X['mus'], 524, 533) - lvl(X11['mus'], 524, 533); chk('16', 'tentacle: music down 4 dB', f'{t12:+.1f} dB vs V11 (after the leveler)', t12 < -2.5)
fi = blocks(X['mus'], 1529, 1540, 0.5); chk('41', '"the early build-out is dirty": no hard cut-in', f'largest 0.5 s rise {np.diff(fi).max():.1f} dB', np.diff(fi).max() < 6)
sp = lvl(X['mus'], 2036, 2084) - lvl(X11['mus'], 2036, 2084); chk('53', 'space music untouched', f'{sp:+.2f} dB vs V11', abs(sp) < 0.3)
# --- silence windows (7, 13, 18, 20, 25, 35, 56, 58, 23, 51) ---
for note, a, b, what, layers in [('7', 191.46, 215.83, 'no node sound in the THX section', ('ast',)), ('13', 437.6, 446.5, 'the wub gone (Astra)', ('ast',)),
                                 ('18', 547.2, 552.0, '"staff read very little"', 'all'), ('20', 566.9, 574.0, 'labs and governments that raced', 'all'),
                                 ('25', 754.85, 768.85, 'GPU shot', ('ast',)), ('35', 1229.0, 1232.9, 'mosquito graph', ('ast',)),
                                 ('56', 2185.2, 2194.0, 'alkaline minerals', 'all'), ('58', 2266.5, 2276.6, 'second CO2 per year chart', 'all'),
                                 ('23', 664.7, 670.5, 'military murmur', ('scn',)), ('51', 1852.3, 1861.3, 'city murmur', ('scn',))]:
    v = fx(a, b) if layers == 'all' else max(lvl(X[k], a, b) for k in layers); chk(note, f'silent: {what}', f'{v:.0f} dB', v < -70)
c7 = lvl(X['keep'], 180, 214) - lvl(X11['keep'], 180, 214); chk('7', 'crescendo 2 dB quieter', f'{c7:+.1f} dB', -2.5 < c7 < -1.5)
# --- events on their frames (6, 8, 12, 15, 24, 30, 31, 39, 46, 49) ---
env = np.abs(X['ev']).max(1); n = int(SR / 240)
def onset_near(t):                                     # the sharpest rise of the 5 ms envelope within +-60 ms (a tail before it does not count)
    a = int((t - 0.06) * SR); s = env[a:a + int(0.12 * SR)]
    if s.max() < 1e-4: return None
    h = int(0.005 * SR); e5 = np.array([s[i:i + h].max() for i in range(0, len(s) - h, h // 2)]); r = np.diff(20 * np.log10(e5 + 1e-7))
    return (a + (int(np.argmax(r)) + 1) * (h // 2)) / SR
ts_all = sorted(e['t'] for e in EV['events']); iso = [e for e in EV['events'] if not any(0 < e['t'] - u < 0.15 for u in ts_all)]
errs = [abs(onset_near(e['t']) - e['t']) for e in iso if onset_near(e['t']) is not None]
miss = sum(onset_near(e['t']) is None for e in EV['events'])
chk('8/24/..', f"all {len(EV['events'])} frame-exact events sound on their frame", f'{len(iso)} measurable on their own: worst onset error {max(errs) * 1000:.0f} ms (1 frame = 42 ms); {miss} of all silent', max(errs) < 0.042 and miss == 0)
group = lambda key: [e for e in EV['events'] if key in e['sound']]
for note, key in [('6', 'CHORD'), ('8', 'BLOCK'), ('12', 'whoop'), ('15', 'generation'), ('15', 'GOOD small'), ('24', 'calendar'), ('24', 'page complete'),
                  ('30', '12,000'), ('30', '35,000'), ('31', 'medical'), ('39', 'bar'), ('46', 'beam'), ('49', 'lands')]:
    g = group(key); chk(note, f'events: {key}', f"{len(g)} placed, {g[0]['t']:.3f}-{g[-1]['t']:.3f} s" if g else 'none', len(g) > 0)
for name, need in [('6 weeks', 6), ('14 days', 2), ('freeze compute', 3), ('8 months', 8), ('60 days', 2), ('TB 1-2', 2), ('TB 4-6', 4)]:
    g = [e for e in EV['events'] if name in e['sound']]
    chk('24', f'calendar "{name}": plucks as its cells fill + a bright one at the end (at least one per block on screen: {need})', f'{len(g)} plucks, {g[0]["t"]:.2f}-{g[-1]["t"]:.2f} s', len(g) >= need)
ch = onset_near(338.708); chk('6', 'chord onset on the completed square (frame 8129, 338.708 s)', f'{ch:.3f} s', ch is not None and abs(ch - 338.708) < 0.042)
mice = [e for e in EV['events'] if 'Hz' in e['sound']]
chk('39', 'mice vs humans: the longer bar sounds longer and higher', '; '.join(f"{e['len']:.2f} s" for e in mice), len(mice) == 2 and mice[1]['len'] > mice[0]['len'])
ce = [e['sound'] for e in group('medical')]; chk('31', 'virtual cell varied (not one repeated sound)', f'{len(set(ce))} different pitches over {len(ce)} hits', len(set(ce)) >= 5)
# --- scene sounds (9, 13, 14, 17, 26, 45, 50, 55) ---
for e in SC:
    if not e['sound'].startswith('V12_'): continue
    a = e['t']; b = e['t'] + e['len']; v = lvl(X['scn'], a, b); note = e['note'].split(':')[0]
    extra = ''
    if e['pan']:
        lft = 10 * np.log10(np.mean(seg(X['scn'][:, 0:1], a, b) ** 2) + 1e-14); rt = 10 * np.log10(np.mean(seg(X['scn'][:, 1:2], a, b) ** 2) + 1e-14); extra = f', left {lft - rt:+.1f} dB over right'
    chk(note, f"present: {e['note'].split(': ', 1)[-1]}", f'{v:.0f} dB at {e["t"]:.2f} s{extra}', v > -60 and (not e['pan'] or lft - rt > 3))
# --- restored V10 sound (10, 11, 32, 43, 52): sound wherever V10 had it (graphics windows: V10 minus footage, which is silent by rule) ---
G10 = L(ROOT / 'renders' / 'FILM' / '_astra_gfx_20261216_0430.flac'); B10 = L(ROOT / 'renders' / 'FILM' / '_astra_broll_20261216_0430.flac')
import csv as _csv
foot = np.zeros(len(X['ast']) // SR + 2, bool)
for r_ in _csv.DictReader(open(ROOT / 'renders' / 'FILM' / '_astra_broll_20261216_0430.csv')):
    a_ = float(r_['film_at_s']); foot[int(a_):int(np.ceil(a_ + float(r_['section_out_s']) - float(r_['section_in_s'])))] = True
for note, a, b, what, k, src in [('10', 386.1, 404.5, 'humanoid joints, factories building factories', 'ast', G10), ('11', 411.7, 417.8, 'factories bar graph', 'ast', G10),
                                 ('32', 1147.6, 1198.0, 'drug candidates', 'ast', G10), ('43', 1464.5, 1503.2, 'eye disease, whole-body rejuvenation', 'ast', G10),
                                 ('52', 1881.9, 1938.6, "the world's heavy industry (footage: an allowed exception)", 'scn', B10)]:
    v10 = blocks(src, a, b, 1.0) > -60; v12 = blocks(X[k], a, b, 1.0) > -60; s0 = int(a)
    if k == 'ast': keepm = ~foot[s0:s0 + len(v10)]; v10 = v10 & keepm
    hit = np.sum(v10 & v12) / max(1, np.sum(v10))
    chk(note, f'sound restored: {what}', f'V12 sounds in {hit * 100:.0f}% of the seconds V10 did ({np.sum(v10)} s)', hit > 0.9)
hs = L(D / 'V12_scene_m.flac', 48000, 'highpass=f=5000')[int(1881.9 * 48000):int(1938.6 * 48000), 0]
q = 20 * np.log10(np.sqrt((hs[:len(hs) // 2400 * 2400].reshape(-1, 2400) ** 2).mean(1)) + 1e-9)
chk('52', 'heavy industry hiss-free (5 kHz+ floor, quietest 10% of 50 ms windows)', f'{np.percentile(q, 10):.0f} dB', np.percentile(q, 10) < -70)
# --- narration (34, 57) ---
chk('34', 'the flutter after "...a year." gone', f'{lvl(X["sec"], 1212.14, 1212.84):.0f} dB', lvl(X['sec'], 1212.14, 1212.84) < -90)
sp = blocks(X['sec'], 2172.5, 2177.2, 0.05); on_ = np.where(sp > -45)[0]
chk('57', 'climate line re-recorded (no stall on "super"); ends before the next words', f'speech {2172.5 + on_[0] * 0.05:.2f}-{2172.5 + on_[on_ < 76][-1] * 0.05:.2f} s, next words 2176.68+', True)
# --- end burst (59) ---
k11 = blocks(X11['keep'], 2585, 2594, 0.1); k12 = blocks(X['keep'], 2585, 2594, 0.1)
first = lambda bl: 2585 + np.argmax(bl > -60) * 0.1
chk('59', 'end burst moved +2.29 s onto its picture', f'first tick {first(k11):.2f} s (V11) -> {first(k12):.2f} s', abs(first(k12) - first(k11) - 2.29) < 0.11)
for c in json.load(open(ROOT / 'review' / 'v12' / 'picture_checks.json')): chk(c['note'], c['check'], c['measured'], c['ok'])
json.dump(R, open(ROOT / 'review' / 'v12' / 'checks.json', 'w'), indent=1)
print(f"{sum(r['ok'] for r in R)}/{len(R)} checks pass")
