"""Exact word times for the final film: every narration take (vo/**/L*.mp3 with its ElevenLabs character-aligned .words.json) is cut into
phrases at its pauses, and each phrase is found in the V12 narration layer by cross-correlation (coarse on the envelope, then on the
waveform to the sample). Word time in the film = where its phrase sits + the word's time inside the take. Only placements that match
the audio closely (correlation >= 0.9) are kept. Writes review/v12/subs/exact_words.json [{w, s, e, line, corr}] in film order.
Usage: python3 -I tools/subs/exact_words.py"""
import json, re, glob, subprocess, pathlib, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); OUT = ROOT / 'review' / 'v12' / 'subs'; OUT.mkdir(parents=True, exist_ok=True)
SR = 8000; ER = 100                                               # waveform rate, envelope rate
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def env(x): k = SR // ER; n = len(x) // k; return np.sqrt((x[:n * k].reshape(n, k) ** 2).mean(1))
film = load(ROOT / 'renders' / 'FILM' / 'v12_stems' / 'V12_sec.flac'); fe = env(film)
edb = lambda e: np.maximum(20 * np.log10(e + 1e-9), -60.0); fdb = edb(fe)
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace('’', "'"))
whisper = json.load(open(ROOT / 'review' / 'v8' / 'subs' / 'whisper_words.json'))
wn = [norm(w['w']) for w in whisper]
def approx_time(words):                                           # where whisper heard these words (first 4 that match), or None
    key = [norm(w) for w in words[:4] if norm(w)]
    hits = [whisper[i]['s'] for i in range(len(wn) - len(key)) if wn[i:i + len(key)] == key]
    return hits
takes = {}
for wf in glob.glob(str(ROOT / 'vo' / '**' / 'L*.words.json'), recursive=True):
    if '/tests/' in wf: continue
    mp3 = wf.replace('.words.json', '.mp3')
    if not pathlib.Path(mp3).exists(): continue
    line = re.match(r'(L\d+)', pathlib.Path(mp3).name).group(1); takes.setdefault(line, []).append((mp3, wf))
for wf in glob.glob(str(ROOT / 'review' / 'v12' / 'subs' / 'takewords' / '*.json')):      # takes with no ElevenLabs word file:
    mp3 = ROOT / pathlib.Path(wf).stem.replace('_', '/', 2)                                   # word times from the take itself
    line = re.match(r'(L\d+)', mp3.name).group(1); takes.setdefault(line, []).append((str(mp3), wf))
print(sum(len(v) for v in takes.values()), 'takes for', len(takes), 'lines')
from scipy.signal import fftconvolve
def locate(seg, a0, lo_t, hi_t):                                  # best waveform match of seg inside film [lo_t, hi_t]: (corr, film time of a0)
    se = edb(env(seg)); lo = max(0, int(lo_t * ER)); hi = min(len(fe), int(hi_t * ER) + len(se))
    win = fdb[lo:hi]
    if len(win) <= len(se): return None
    t = se - se.mean(); n = len(t)                                # normalised correlation of the dB envelopes (loud music cannot win)
    s1 = fftconvolve(win, np.ones(n), 'valid'); s2 = fftconvolve(win ** 2, np.ones(n), 'valid')
    cc = fftconvolve(win, t[::-1], 'valid') / (np.sqrt(np.maximum(s2 - s1 ** 2 / n, 1e-9)) * np.linalg.norm(t) + 1e-9); best = None
    for k in np.argsort(cc)[::-1][:12]:                           # the best envelope matches, refined on the waveform
        i0 = (lo + int(k)) * (SR // ER); f = film[max(0, i0 - 400):i0 + len(seg) + 400]
        if len(f) < len(seg): continue
        r = fftconvolve(f, seg[::-1], 'valid'); j = int(np.argmax(r)); pos = max(0, i0 - 400) + j
        g = film[pos:pos + len(seg)]; corr = float(np.dot(g, seg) / (np.linalg.norm(g) * np.linalg.norm(seg) + 1e-9))
        if best is None or corr > best[0]: best = (corr, pos / SR - a0)
    return best
def trim_tail(seg):                                              # the take's word end includes the pause after it; edits shorten pauses
    k = SR // 100; n = len(seg) // k
    if n < 3: return seg
    e = 20 * np.log10(np.sqrt((seg[:n * k].reshape(n, k) ** 2).mean(1)) + 1e-9); v = np.flatnonzero(e > e.max() - 35)
    return seg[:min(len(seg), (v[-1] + 3) * k)] if len(v) else seg
def merge(ph):                                                   # a phrase under 0.5 s joins the next (or the last) one
    out = []
    for p in ph:
        if out and out[-1][-1]['e'] - out[-1][0]['s'] < 0.5: out[-1] = out[-1] + p
        else: out.append(p)
    if len(out) > 1 and out[-1][-1]['e'] - out[-1][0]['s'] < 0.5: out[-2] = out[-2] + out.pop()
    return out
found = []; cursor = 0.0
for line in sorted(takes, key=lambda s: int(s[1:])):
    best_line = []
    for mp3, wf in takes[line]:
        W = json.load(open(wf)); W = [dict(w=w[0], s=w[1], e=w[2]) if isinstance(w, list) else w for w in W]
        if not W: continue
        x = load(mp3); ph, cur = [], [W[0]]
        for a_, b_ in zip(W, W[1:]):
            if b_['s'] - a_['e'] >= 0.15 or a_['w'][-1:] in ',.;:?!': ph.append(cur); cur = [b_]   # pauses and punctuation (edits stretch pauses)
            else: cur.append(b_)
        ph.append(cur); ph = merge(ph); res = []; t_lo, t_hi = cursor - 8, cursor + 150
        for p in ph:
            a0, a1 = max(0, p[0]['s'] - 0.03), p[-1]['e'] + 0.05; seg = trim_tail(x[int(a0 * SR):int(a1 * SR)])
            if len(seg) < SR * 0.25: continue
            hit = locate(seg, a0, t_lo + (p[0]['s'] if not res else 0), t_hi)
            if hit and hit[0] >= 0.9:
                res.append((hit, p)); t_lo = p[-1]['e'] + hit[1] - 0.5; t_hi = t_lo + 30   # the next phrase follows this one
        best_line += res
    keep = []                                                     # one placement per stretch of film: the best-matching take wins
    for (corr, off), p in sorted(best_line, key=lambda r: -r[0][0]):
        a, b = p[0]['s'] + off, p[-1]['e'] + off
        if all(b <= x_ or a >= y_ for x_, y_ in keep): keep.append((a, b)); found.extend(dict(w=w['w'], s=round(w['s'] + off, 3), e=round(w['e'] + off, 3), line=line, corr=round(corr, 3)) for w in p)
    if keep: cursor = max(cursor, max(b for _, b in keep))
    print(line, f'{sum(1 for w in found if w["line"] == line)} words', f'to {cursor:.1f} s' if keep else 'NOT FOUND', flush=True)
found.sort(key=lambda w: w['s'])
# pass 2: phrases still missing (narration mixed under music or the Opening score), searched only in the gap they must sit in,
# accepted at a looser match (correlation >= 0.6; music under the voice lowers it)
order = sorted(takes, key=lambda s: int(s[1:])); added = 0
for li, line in enumerate(order):
    mine = [w for w in found if w['line'] == line]
    before = [w['e'] for w in found if order.index(w['line']) < li]; after = [w['s'] for w in found if order.index(w['line']) > li]
    g_lo = max(before) if before else 0.0; g_hi = min(after) if after else len(film) / SR
    for mp3, wf in takes[line]:
        W = json.load(open(wf)); W = [dict(w=w[0], s=w[1], e=w[2]) if isinstance(w, list) else w for w in W]
        if not W: continue
        ph, cur = [], [W[0]]
        for a_, b_ in zip(W, W[1:]):
            if b_['s'] - a_['e'] >= 0.15 or a_['w'][-1:] in ',.;:?!': ph.append(cur); cur = [b_]   # pauses and punctuation (edits stretch pauses)
            else: cur.append(b_)
        ph.append(cur); ph = merge(ph); x = None
        for p in ph:
            key = [norm(w['w']) for w in p]; mk = [norm(w['w']) for w in mine]
            if any(mk[i:i + len(key)] == key for i in range(len(mk) - len(key) + 1)): continue      # already placed
            a0, a1 = max(0, p[0]['s'] - 0.03), p[-1]['e'] + 0.05
            if x is None: x = load(mp3)
            seg = trim_tail(x[int(a0 * SR):int(a1 * SR)])
            if len(seg) < SR * 0.25: continue
            pre = [w['e'] for w in mine if w['e'] <= g_hi]; lo = g_lo; hi = g_hi
            hit = locate(seg, a0, lo - 0.5, hi + 0.5)
            if not hit or hit[0] < 0.6: continue
            a, b = p[0]['s'] + hit[1], p[-1]['e'] + hit[1]
            if any(not (b <= w['s'] or a >= w['e']) for w in found): continue                     # never over a placed word
            new_w = [dict(w=w['w'], s=round(w['s'] + hit[1], 3), e=round(w['e'] + hit[1], 3), line=line, corr=round(hit[0], 3)) for w in p]
            found.extend(new_w); mine.extend(new_w); added += len(new_w)
print('pass 2 added', added, 'words')
found.sort(key=lambda w: w['s'])
json.dump(found, open(OUT / 'exact_words.json', 'w'), indent=0)
print(len(found), 'words placed exactly;', 'whisper heard', len(whisper))
