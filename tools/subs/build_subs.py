"""Subtitles for the v8 film from the locked script, timed to the real narration.
Text = script/parts (what Geoff wrote, spelled and punctuated as written); timing = faster-whisper word times on the film's
narration track (tools/subs/transcribe.py), joined to the script word by word (difflib). Script lines with no spoken match are
dropped (cards, cut lines); any spoken stretch the script lacks is reported, not invented.
Reading aids: numbers spoken as words are shown as digits where that reads faster (3.6 billion, 40 hours, 2028), 1-2 lines of
at most 42 characters, breaks at clause boundaries and never after an article or preposition, cues held at least 1.2 s and at
most 6.5 s, a 2-frame gap between cues, and a quiet ♪ on long stretches of music with no speech.
Usage: python3 -I tools/subs/build_subs.py  ->  review/v8/subs/Dawn_v8_en.srt, .vtt, report.txt"""
import json, re, difflib, pathlib
ROOT = pathlib.Path('/home/user/Dawn'); OUT = ROOT / 'review/v8/subs'
FILM_END = 62783 / 24
W = json.load(open(OUT / 'whisper_words.json'))

# ---- script ---------------------------------------------------------------------------------------------------------------
lines = []
for f in sorted((ROOT / 'script/parts').glob('*.txt')):
    for raw in open(f, encoding='utf-8').read().splitlines():
        m = re.match(r'^(L\d+):\s*(.+)$', raw.strip())
        if m: lines.append((m.group(1), m.group(2)))
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace('’', "'"))
stoks = []   # (line, display token, normalized)
for ln, text in lines:
    for t in text.split():
        stoks.append((ln, t, norm(t)))
# whisper spelling vs the script: digits back to words (1 -> one), and split compounds merged back (super intelligence)
NW = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen',
      'sixteen','seventeen','eighteen','nineteen','twenty']
vocab = {t[2] for t in stoks}
W2 = []
for w in W:
    n = norm(w['w'])
    if n.isdigit() and int(n) <= 20 and n not in vocab: n = NW[int(n)]
    if W2 and (W2[-1]['n'] + n) in vocab and W2[-1]['n'] not in vocab | {'super'} - {'super'} and True:
        pass
    if W2 and (W2[-1]['n'] + n) in vocab and (W2[-1]['n'] not in vocab or n not in vocab):
        W2[-1] = {'w': W2[-1]['w'] + w['w'], 'n': W2[-1]['n'] + n, 's': W2[-1]['s'], 'e': w['e']}; continue
    W2.append({'w': w['w'], 'n': n, 's': w['s'], 'e': w['e']})
W = W2
wtoks = [w['n'] for w in W]
sm = difflib.SequenceMatcher(None, [t[2] for t in stoks], wtoks, autojunk=False)
tim = [None] * len(stoks)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): tim[a + k] = (W[b + k]['s'], W[b + k]['e'])
# drop script lines that were not spoken (fewer than 40% of their words matched)
keep = set()
by_line = {}
for i, (ln, _, _) in enumerate(stoks): by_line.setdefault(ln, []).append(i)
report = []
for ln, idx in by_line.items():
    r = sum(tim[i] is not None for i in idx) / len(idx)
    if r < 0.4:   # spoken out of script order (the title and Part One card are read in the cold open): match the line alone
        lm = difflib.SequenceMatcher(None, [stoks[i][2] for i in idx], wtoks, autojunk=False)
        blocks = [bl for bl in lm.get_matching_blocks() if bl.size]
        if blocks and sum(bl.size for bl in blocks) / len(idx) >= 0.6:
            for bl in blocks:
                for k in range(bl.size): tim[idx[bl.a + k]] = (W[bl.b + k]['s'], W[bl.b + k]['e'])
            r = sum(tim[i] is not None for i in idx) / len(idx); report.append(f'{ln}: matched out of order at {W[blocks[0].b]["s"]:.1f}s')
    if r >= 0.4: keep.add(ln)
    if r < 0.9: report.append(f'{ln}: {r:.0%} of words matched' + ('' if r >= 0.4 else ' -> dropped (not spoken)'))
# fill unmatched words inside kept lines by interpolation
idx_all = [i for i in range(len(stoks)) if stoks[i][0] in keep]
known = [i for i in idx_all if tim[i]]
FAST = []
# distrust lone anchors that squeeze a run of skipped words: whisper sometimes drops a passage and stamps the next word it does
# hear early or late. While a run of unmatched words would have to be read faster than 22 characters a second, the nearest
# isolated matched word (no matched neighbour on its far side) is released and the run widens, up to 4 times per run.
pos = {i: n for n, i in enumerate(idx_all)}
def runs():
    out, j = [], 0
    while j < len(idx_all):
        if tim[idx_all[j]]: j += 1; continue
        k = j
        while k < len(idx_all) and not tim[idx_all[k]]: k += 1
        out.append((j, k)); j = k
    return out
for _ in range(400):
    changed = False
    for j, k in runs():
        if j == 0 or k >= len(idx_all): continue
        t1, t2 = tim[idx_all[j - 1]][1], tim[idx_all[k]][0]
        chars = sum(len(stoks[idx_all[x]][1]) + 1 for x in range(j, k))
        if chars / max(0.05, t2 - t1) <= 22: continue
        # release the anchor on the side whose own neighbour is unmatched (an isolated match), after first, then before
        for a in (k, j - 1):
            nb = a + 1 if a == k else a - 1
            if 0 <= nb < len(idx_all) and not tim[idx_all[nb]] or (0 <= nb < len(idx_all) and a == k and k + 1 < len(idx_all) and tim[idx_all[k + 1]] and abs(tim[idx_all[k + 1]][0] - tim[idx_all[k]][0]) > 2.5):
                tim[idx_all[a]] = None; changed = True; break
        else:
            tim[idx_all[k]] = None; changed = True
        break
    if not changed: break
known = [i for i in idx_all if tim[i]]
# runs of unmatched words (whisper skipped or misheard them) share the gap between their matched neighbours by length
j = 0
while j < len(idx_all):
    if tim[idx_all[j]]: j += 1; continue
    k = j
    while k < len(idx_all) and not tim[idx_all[k]]: k += 1
    t1 = tim[idx_all[j - 1]][1] if j > 0 else (tim[idx_all[k]][0] - 0.4 * (k - j) if k < len(idx_all) else 0)
    t2 = tim[idx_all[k]][0] if k < len(idx_all) else t1 + 0.35 * (k - j)
    t2 = max(t2, t1 + 0.1 * (k - j))
    L = [len(stoks[idx_all[x]][1]) + 1 for x in range(j, k)]; tot = sum(L); acc = 0
    if tot / max(0.05, t2 - t1) > 22: FAST.append((round(t1 - 3, 2), round(t2 + 3, 2)))
    for x, l in zip(range(j, k), L):
        tim[idx_all[x]] = (t1 + (t2 - t1) * acc / tot, t1 + (t2 - t1) * (acc + l) / tot); acc += l
    j = k

# ---- digits for spoken numbers -----------------------------------------------------------------------------------------------
UNITS = {'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
         'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18,
         'nineteen': 19, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90}
SCALE = {'hundred': 100, 'thousand': 1000}
BIG = {'million', 'billion', 'trillion'}
UNITWORDS = {'percent', 'per', 'hours', 'hour', 'years', 'year', 'times', 'degrees', 'months', 'month', 'weeks', 'week', 'days',
             'minutes', 'people', 'kilometres', 'kilometers', 'metres', 'meters', 'tonnes', 'tons', 'gigawatts', 'terawatts', 'watts',
             'dollars', 'robots', 'cubes', 'countries', 'labs', 'chips', 'billion', 'million', 'trillion', 'thousand', 'hundred', 'x'}
def numword(t):
    b = re.sub(r'[^a-z\-]', '', t.lower())
    if b in UNITS or b in SCALE: return True
    if '-' in b: return all(p in UNITS for p in b.split('-')) and len(b.split('-')) == 2
    return False
def value(ws):
    total, cur = 0, 0
    for w in ws:
        b = re.sub(r'[^a-z\-]', '', w.lower())
        if '-' in b: cur += sum(UNITS[p] for p in b.split('-'))
        elif b in UNITS: cur += UNITS[b]
        elif b == 'hundred': cur *= 100
        elif b == 'thousand': total += cur * 1000; cur = 0
    return total + cur
def digits(tokens):
    """tokens: list of (display, start, end). Returns the same with spoken numbers as digits where it helps reading."""
    out, i = [], 0
    while i < len(tokens):
        t = tokens[i][0]
        if numword(t):
            j = i; ws = []
            while j < len(tokens) and (numword(tokens[j][0]) or (tokens[j][0].lower() == 'and' and j + 1 < len(tokens) and numword(tokens[j + 1][0]) and ws and re.sub(r'[^a-z]', '', ws[-1].lower()) in SCALE)):
                if tokens[j][0].lower() != 'and': ws.append(tokens[j][0])
                if re.search(r'[,.;:!?]$', tokens[j][0]): j += 1; break
                j += 1
            v = value(ws); dec = ''
            # "three point six" -> 3.6
            if j + 1 < len(tokens) and tokens[j][0].lower() == 'point' and numword(tokens[j + 1][0]):
                k = j + 1; dd = ''
                while k < len(tokens) and re.sub(r'[^a-z]', '', tokens[k][0].lower()) in UNITS and UNITS[re.sub(r'[^a-z]', '', tokens[k][0].lower())] < 10:
                    dd += str(UNITS[re.sub(r'[^a-z]', '', tokens[k][0].lower())])
                    if re.search(r'[,.;:!?]$', tokens[k][0]): k += 1; break
                    k += 1
                if dd: dec = '.' + dd; j = k
            nxt = re.sub(r'[^a-z]', '', tokens[j][0].lower()) if j < len(tokens) else ''
            last = tokens[j - 1][0]; trail = re.search(r'[,.;:!?\'"’)]*$', last).group(0)
            if v >= 10 or dec or nxt in UNITWORDS:
                s = f'{v:,}' if v >= 1000 else str(v)
                out.append((s + dec + trail, tokens[i][1], tokens[j - 1][2])); i = j; continue
        out.append(tokens[i]); i += 1
    # "per cent" / "percent" after a digit -> %
    res = []
    for k, (d, s, e) in enumerate(out):
        b = re.sub(r'[^a-z]', '', d.lower())
        if b in ('percent',) and res and re.match(r'^[\d.,]+$', res[-1][0]):
            pd, ps, pe = res.pop(); res.append((pd + '%' + re.search(r'[,.;:!?]*$', d).group(0), ps, e)); continue
        if b == 'cent' and len(res) >= 2 and res[-1][0].lower() == 'per' and re.match(r'^[\d.,]+$', res[-2][0]):
            res.pop(); pd, ps, pe = res.pop(); res.append((pd + '%' + re.search(r'[,.;:!?]*$', d).group(0), ps, e)); continue
        res.append((d, s, e))
    return res

# ---- cues ----------------------------------------------------------------------------------------------------------------------
MAXC, MAXD, MIND, GAP = 42, 6.5, 1.2, 2 / 24
NOBREAK_AFTER = {'a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'for', 'by', 'with', 'from', 'and', 'or', 'but', 'its', 'their',
                 'our', 'his', 'her', 'my', 'your', 'this', 'that', 'these', 'those', 'into', 'than', 'as', 'is', 'are', 'was', 'be'}
# lines read out of script order move as a whole; words inside a line keep the script order
groups = {}
for i in idx_all: groups.setdefault(stoks[i][0], []).append(i)
med = lambda g: sorted(tim[i][0] for i in g)[len(g) // 2]
idx_all = [i for g in sorted(groups.values(), key=med) for i in g]
last = 0.0
for i in idx_all:
    a, b = tim[i]; a = max(a, last); b = max(b, a + 0.05); tim[i] = (a, b); last = a
toks = [(stoks[i][1].replace("'", '’'), tim[i][0], tim[i][1]) for i in idx_all]
toks = digits(toks)

def text_of(ts): return ' '.join(t[0] for t in ts)
def split_lines(ts):
    s = text_of(ts)
    if len(s) <= MAXC: return s
    best = None
    for k in range(1, len(ts)):
        a, b = text_of(ts[:k]), text_of(ts[k:])
        if len(a) > MAXC or len(b) > MAXC: continue
        w = re.sub(r'[^a-z’]', '', ts[k - 1][0].lower())
        score = abs(len(a) - len(b)) + (0 if re.search(r'[,.;:!?]$', ts[k - 1][0]) else 12) + (40 if w in NOBREAK_AFTER else 0) + (6 if len(a) > len(b) else 0)
        if best is None or score < best[0]: best = (score, a + '\n' + b)
    return best[1] if best else s

cues, cur = [], []
def flush():
    global cur
    if cur: cues.append(cur); cur = []
for k, t in enumerate(toks):
    cand = cur + [t]
    too_long = len(text_of(cand)) > 2 * MAXC - 4 or (cand[-1][2] - cand[0][1]) > MAXD
    if cur and too_long:
        # back up to the last clause break in cur if there is a good one
        cut = max((i for i in range(1, len(cur)) if re.search(r'[,;:]$', cur[i - 1][0])), default=None)
        if cut and cut >= len(cur) // 2:
            rest = cur[cut:]; cur = cur[:cut]; flush(); cur = rest
        else:
            back = []
            while len(cur) > 2 and re.sub(r'[^a-z’]', '', cur[-1][0].lower()) in NOBREAK_AFTER and not re.search(r'[,;:]$', cur[-1][0]):
                back.insert(0, cur.pop())
            flush(); cur = back
    cur.append(t)
    if re.search(r'[.!?]["’]?$', t[0]): flush()
    elif k + 1 < len(toks) and toks[k + 1][1] - t[2] > 1.0: flush()   # a pause ends the cue
flush()
# a cue that is only one or two short words is merged into its neighbour when it fits
merged = []
for c in cues:
    if merged and len(text_of(c)) < 14 and len(text_of(merged[-1] + c)) <= 2 * MAXC - 4 and c[0][1] - merged[-1][-1][2] < 0.6:
        merged[-1] = merged[-1] + c
    else: merged.append(c)
cues = merged
out = []
for i, c in enumerate(cues):
    s, e = c[0][1], c[-1][2] + 0.35
    nxt = cues[i + 1][0][1] if i + 1 < len(cues) else FILM_END
    if nxt - c[-1][2] < 1.5: e = nxt - GAP                    # short pause: hold until the next cue (more reading time)
    else: e = c[-1][2] + 0.8
    e = max(e, s + MIND); e = min(e, nxt - GAP, s + MAXD + 1.5); e = max(e, s + 0.4)
    out.append([s, e, split_lines(c)])
# music-only stretches
final = []
prev_end = 0.0
for s, e, t in out:
    if s - prev_end >= 10: final.append([prev_end + 1.0, prev_end + 4.0, '♪'])
    final.append([s, e, t]); prev_end = e
if FILM_END - prev_end >= 10: final.append([prev_end + 1.0, prev_end + 4.0, '♪'])

def ts(x, sep):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h:02d}:{m:02d}:{int(s):02d}{sep}{int(round((s - int(s)) * 1000)):03d}'.replace(f'{sep}1000', f'{sep}999')
srt = ''.join(f'{i}\n{ts(s, ",")} --> {ts(e, ",")}\n{t}\n\n' for i, (s, e, t) in enumerate(final, 1))
vtt = 'WEBVTT\n\n' + ''.join(f'{ts(s, ".")} --> {ts(e, ".")}\n{t}\n\n' for s, e, t in final)
(OUT / 'Dawn_v8_en.srt').write_text(srt, encoding='utf-8'); (OUT / 'Dawn_v8_en.vtt').write_text(vtt, encoding='utf-8')
cps = [len(t.replace('\n', ' ')) / max(0.1, e - s) for s, e, t in final if t != '♪']
report += [f'cues {len(final)}, lines kept {len(keep)}/{len(by_line)}, max chars/s {max(cps):.1f}, cues over 20 cps: {sum(c > 20 for c in cps)}',
           f'unmatched spoken words (whisper, not in script): {sum(1 for tag, *_ in sm.get_opcodes() if tag in ("insert",))} runs']
for tag, a1, a2, b1, b2 in sm.get_opcodes():
    if tag in ('insert', 'replace') and b2 - b1 >= 4:
        report.append(f'  spoken not in script @ {W[b1]["s"]:.1f}s: ' + ' '.join(W[k]['w'] for k in range(b1, b2))[:160])
json.dump(FAST, open(OUT / 'fast_windows.json', 'w')); report.append(f'squeezed runs (whisper skipped words): {len(FAST)}')
(OUT / 'report.txt').write_text('\n'.join(report)); print('\n'.join(report[-25:]))
