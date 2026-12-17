"""Re-times the delivered subtitles (text and line breaks untouched) to the exact word times of the final film
(review/v12/subs/exact_words.json from tools/subs/exact_words.py). Each cue starts on the frame its first word starts and holds past
its last word; the reading rules of build_subs.py stay: at least 1.2 s on screen, at most 6.5 s, a 2-frame gap, held up to the next
cue across short pauses. Writes review/v12/subs/Dawn_v12_en.srt and .vtt and a report.
Usage: python3 -I tools/subs/retime_exact.py"""
import json, re, pathlib, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); D = ROOT / 'review' / 'v12' / 'subs'; FR = 1 / 24; FILM_END = 62783 / 24
X = json.load(open(D / 'exact_words.json')); xs = np.array([w['s'] for w in X]); xe = np.array([w['e'] for w in X])
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace('’', "'"))
ts = lambda s: sum(float(v) * k for v, k in zip(s.replace(',', '.').split(':'), (3600, 60, 1)))
def fmt(t, sep=','):
    ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}{sep}{ms % 1000:03d}'
cues = []
for b in open(ROOT / 'review' / 'v8' / 'delivery' / 'Dawn_v8_en.srt', encoding='utf-8').read().strip().split('\n\n'):
    l = b.split('\n'); a, z = l[1].split(' --> '); cues.append(dict(a=ts(a), z=ts(z), text=l[2:]))
def pick(t, tok, arr, win=0.6):                                   # the exact word nearest t whose text matches tok (digits match anything)
    j = np.flatnonzero(np.abs(arr - t) <= win)
    if not len(j): return None
    ok = [i for i in j if (not tok or re.search(r'\d', tok) or norm(X[i]['w']) == tok or norm(X[i]['w']).startswith(tok[:4]))]
    j = ok or list(j); return min(j, key=lambda i: abs(arr[i] - t))
import subprocess
_x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ROOT / 'renders/FILM/v12_stems/V12_sec.flac'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                  capture_output=True, check=True).stdout, np.float32)
_e = 20 * np.log10(np.sqrt(np.convolve(_x ** 2, np.ones(160) / 160, 'same')[::160]) + 1e-9); _on = _e > np.percentile(_e[_e > -60], 95) - 30
ONS = np.array([i for i in range(8, len(_on)) if _on[i] and not _on[i - 8:i].any()]) / 100   # voice onsets after >= 80 ms of pause
covered = lambda t: np.any(np.abs(xs - t) < 2.0)                 # is this stretch of film covered by exactly placed words?
import difflib
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def n2w(n):                                                       # integer to spoken words, as the narration says them
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10] + ('' if n % 10 == 0 else ONES[n % 10])]
    if n < 1000: return [ONES[n // 100], 'hundred'] + (n2w(n % 100) if n % 100 else [])
    for v, name in ((10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand')):
        if n >= v: return n2w(n // v) + [name] + (n2w(n % v) if n % v else [])
def spoken(tok):                                                  # a display token -> the normalised words the narrator speaks
    t = tok.replace('’', "'").strip('.,;:!?()"“”')
    m = re.fullmatch(r'\$?([\d,]+)(\.\d+)?(%|s)?', t)
    if not m: return [{'metr': 'meter'}.get(norm(tok), norm(tok))] if norm(tok) else []   # METR is said 'meter'
    ip = int(m.group(1).replace(',', '')); out = []
    if m.group(2) is None and 1100 <= ip <= 2099 and ',' not in m.group(1) and m.group(3) in (None, 's'):   # a year (or a decade: 1990s)
        hi, lo = divmod(ip, 100)
        out = n2w(ip) if 2000 <= ip <= 2009 else n2w(hi) + (['hundred'] if lo == 0 else n2w(lo) if lo >= 10 else ['oh'] + n2w(lo))
    else:
        out = n2w(ip) + (['point'] + [ONES[int(d)] for d in m.group(2)[1:]] if m.group(2) else [])
    if m.group(3) == '%': out.append('percent')
    if m.group(3) == 's': out[-1] = out[-1][:-1] + 'ies' if out[-1].endswith('y') else out[-1] + 's'
    return [norm(w) for w in out]
# word-by-word alignment of the cue text with the exact words (numbers shown as digits fall in 'replace' blocks and are spread over them)
ctok, cidx = [], []
for n, c in enumerate(cues):
    c['music'] = c['text'] == ['♪']
    if c['music']: continue
    for t in ' '.join(c['text']).split():
        for w in spoken(t): ctok.append(w); cidx.append(n)
xt = [norm(w['w']) for w in X]; m_ = [None] * len(ctok)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ctok, xt, autojunk=False).get_opcodes():
    if op == 'equal':
        for k in range(i2 - i1): m_[i1 + k] = j1 + k
    elif op == 'replace' and (j2 - j1) <= 4 * (i2 - i1) + 4:            # digits vs spelled numbers: words that match are anchored in order;
        j = j1                                                          # a number takes the word after the last anchor
        for k in range(i1, i2):
            hit = next((q for q in range(j, j2) if xt[q] == ctok[k] or (len(ctok[k]) > 3 and xt[q].startswith(ctok[k][:4]))), None)
            if hit is not None: m_[k] = hit; j = hit + 1
            elif re.search(r'\d', ctok[k]) and j < j2 and k > i1 and m_[k - 1] == j - 1: m_[k] = j; j += 1   # only right after an anchor
WH = json.load(open(ROOT / 'review' / 'v8' / 'subs' / 'whisper_words.json')); wtok, wtim = [], []
for w in WH:
    for t in spoken(w['w']): wtok.append(t); wtim.append((w['s'], w['e']))
wm = [None] * len(ctok)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ctok, wtok, autojunk=False).get_opcodes():
    if op == 'equal':
        for k in range(i2 - i1): wm[i1 + k] = j1 + k
rep = dict(start_fixed=0, start_onset=0, start_kept=0, end_fixed=0, moves=[])
first, last = {}, {}
for k, n in enumerate(cidx):
    if m_[k] is None: continue
    first.setdefault(n, (k, m_[k])); last[n] = (k, m_[k])
for n, c in enumerate(cues):
    if c['music']: continue
    ks = [k for k, q in enumerate(cidx) if q == n]
    if not ks: c['a2'] = c['a']; c['last'] = c['z'] - 0.25; rep['start_kept'] += 1; continue
    f = first.get(n); l_ = last.get(n)
    ok_first = f is not None and f[0] == ks[0] and abs(xs[f[1]] - c['a']) < 8.0     # the cue's own first word, near where it was
    if not ok_first and f is not None and n > 0 and (n - 1) in last:   # first word spelled differently (METR/Meter): the word after the last cue's
        cand = last[n - 1][1] + 1
        if cand == f[1] - (f[0] - ks[0]) and abs(xs[cand] - c['a']) < 8.0: f, ok_first = (ks[0], cand), True   # offsets must agree
    if ok_first: rep['moves'].append(xs[f[1]] - c['a']); c['a2'] = np.floor(xs[f[1]] / FR + 1e-6) * FR; rep['start_fixed'] += 1
    else:                                                         # no exact word: where speech recognition heard the cue's first word,
        t0 = wtim[wm[ks[0]]][0] if wm[ks[0]] is not None else c['a']   # put on the measured voice onset if one is within 150 ms
        k0, k1 = int((t0 - 0.15) * 100), int((t0 + 1.2) * 100)         # the voice rising out of a pause: above -35 dB after 40 ms under -42 dB
        ks_ = [k for k in range(max(4, k0), min(len(_e), k1)) if _e[k] > -35 and _e[k - 4:k].max() < -42]
        j = 0 if ks_ else None
        if j is not None: c['a2'] = np.floor(ks_[0] / 100 / FR + 1e-6) * FR; rep['start_onset'] += 1
        else: c['a2'] = np.floor(t0 / FR + 1e-6) * FR; rep['start_kept'] += 1
    ok_last = l_ is not None and l_[0] == ks[-1] and abs(xe[l_[1]] - c['z']) < 8.0
    nf = first.get(n + 1); nks = [k for k, q in enumerate(cidx) if q == n + 1]; nf = nf if (nf is not None and nks and nf[0] == nks[0]) else None
    if l_ is not None and nf is not None and l_[1] < nf[1] and nf[1] - 1 - l_[1] <= 4:   # speech runs on into the next cue: end on the word before it
        l_, ok_last = (ks[-1], nf[1] - 1), True
    if not ok_last and l_ is not None and (n + 1) in first:          # last word spelled differently: the word before the next cue's first
        cand = first[n + 1][1] - 1
        if cand >= l_[1] and abs(xe[cand] - c['z']) < 2.0: l_, ok_last = (ks[-1], cand), True
    if ok_last:                                                   # the take's word end runs into the pause after it: trim to the voice
        i0, i1 = int(xs[l_[1]] * 100), int(xe[l_[1]] * 100) + 1; v = np.flatnonzero(_e[i0:i1] > -38)
        c['last'] = (i0 + v[-1] + 1) / 100 if len(v) else xe[l_[1]]
    else: c['last'] = wtim[wm[ks[-1]]][1] if wm[ks[-1]] is not None else c['z'] - 0.25
    rep['end_fixed'] += ok_last
# cues with no exact take word, voice onset read off the narration envelope by hand (20 ms steps; old start -> measured onset)
MEASURED = {101.2: 102.16, 1181.18: 1181.75, 1439.04: 1439.14, 1767.32: 1767.41, 1772.7: 1773.12, 2597.22: 2597.66, 39.16: 39.08}
for c in cues:
    for k_, v_ in MEASURED.items():
        if abs(c['a'] - k_) < 0.02 and not np.any(np.abs(xs - c['a2']) < 0.05): c['a2'] = np.floor(v_ / FR + 1e-6) * FR; rep['measured'] = rep.get('measured', 0) + 1
for c in cues:
    if c['music']: c['a2'] = c['a']; c['last'] = c['z'] - 0.1
for n in range(1, len(cues)):
    if cues[n]['a2'] <= cues[n - 1]['a2']: rep.setdefault('order', []).append(round(cues[n]['a'], 2))
for n, c in enumerate(cues):                                      # ends: hold, gap, limits
    nxt = cues[n + 1]['a2'] if n + 1 < len(cues) else FILM_END
    z = max(c['last'] + 0.25, c['a2'] + 1.2)
    if nxt - z < 0.7: z = nxt - 2 * FR                            # short pause: stay up until the next cue
    z = min(max(min(z, c['a2'] + 6.5), c['last'] + 0.1), nxt - 2 * FR); c['z2'] = max(z, c['a2'] + 0.5)   # never off before its last word
    if c['z2'] < c['last'] - 0.05 and not c['music']: rep.setdefault('cut_short', []).append(round(c['a2'], 2))
srt = '\n\n'.join(f'{n + 1}\n{fmt(c["a2"])} --> {fmt(c["z2"])}\n' + '\n'.join(c['text']) for n, c in enumerate(cues)) + '\n'
vtt = 'WEBVTT\n\n' + '\n\n'.join(f'{fmt(c["a2"], ".")} --> {fmt(c["z2"], ".")}\n' + '\n'.join(c['text']) for c in cues) + '\n'
open(D / 'Dawn_v12_en.srt', 'w', encoding='utf-8').write(srt); open(D / 'Dawn_v12_en.vtt', 'w', encoding='utf-8').write(vtt)
m = np.array(rep['moves'])
txt = (f"{len(cues)} cues. Starts put on the exact first word: {rep['start_fixed']}; from speech recognition, put on the measured voice onset: {rep['start_onset']}; from speech recognition only (mid-phrase): {rep['start_kept']}; ends on the exact last word: {rep['end_fixed']}.\n"
       f"How far the old starts were off: median {np.median(m) * 1000:+.0f} ms, 90% within {np.percentile(np.abs(m), 90) * 1000:.0f} ms, max {np.abs(m).max() * 1000:.0f} ms.\n"
       f"Cues that end before their last word (next cue too close): {rep.get('cut_short', [])}\n"
       f"Order problems: {rep.get('order', [])}\n")
open(D / 'report.txt', 'w').write(txt); print(txt)
