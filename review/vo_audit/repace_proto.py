#!/usr/bin/env python3
"""VO re-pacing prototype (audit, 14 Dec 2026). READ-ONLY on vo/: writes only into review/vo_audit/<P>_proto/.

Re-paces one Part from the ElevenLabs originals in vo/<P>/prepace/ by rule, instead of tools/vo/pace.py's
"cut at aligned word end + 60 ms, insert digital silence" (which clips next-word onsets, strands breaths and
double-counts pauses hidden inside the alignment's '.' character).

Per line:
  1. Find pauses ACOUSTICALLY (25 ms frames, 200 Hz high-pass): speech = > -45 dB and not breath-like, or voiced;
     real speech runs >= 60 ms; a pause = the gap between two speech runs that holds >= 30 ms below -50 dB or a breath.
     Breaths = >= 120 ms of -60..-26 dB unvoiced noise with energy mostly 1-6 kHz (< 20 % above 6 kHz).
  2. Map each pause to its word boundary (overlap with the alignment), boundary type from the script punctuation:
     sentence (. ? !), clause (, ; : -), none. Initials such as "I." "J." count as none.
  3. Target pause (ms), see RULES below: function of boundary type, length of the NEXT phrase (Krivokapic 2007;
     Fuchs et al. 2013), local speaking rate (Werner et al. 2022), a number in the previous sentence (house rule
     from 12 Dec), +-6 % deterministic jitter.
  4. Rebuild the pause as: [orig decay 40 ms] + room tone + [breath, if any] + [orig 50-120 ms before onset].
     The breath always sits right before the next phrase (leading); extra silence goes BEFORE the breath, never
     after it. Pauses with no frame below -50 dB are not touched. Every splice is inside the pause, at a quiet
     point, with a 10 ms equal-power crossfade; gaps are filled with the take's own room tone (never digital zero).
  5. A breath that trails the last word of a line is removed there and, if the next line has no breath of its
     own before its first word, moved to lead that line (80 ms before its onset).
Layout: (C, main) cue-preserving = each line placed to minimise its largest word shift vs the current words.json;
(A) anchored = every line keeps its current lines.json start; (B) rule = line gaps by the paragraph rule.
Outputs: <P>_proto.wav (C, 24-bit), <P>_proto_anchored.wav (A), <P>_proto_rule.wav (B), <P>_current.wav (as in the film now), <P>_proto/ (paced line
wavs, lines.json, words.json, warp.json from the prepace clock), <P>_proto_pauses.csv (before/after per boundary).
Usage: python3 -I review/vo_audit/repace_proto.py ROOT P2
"""
import csv, hashlib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
# ---------------- RULES (ms) ----------------
RULES = dict(
    sent_base=450, sent_per_word=12, sent_words_cap=25, sent_min=450, sent_max=800, number_bonus=150, sent_abs_max=900,
    clause_base=220, clause_per_word=8, clause_words_cap=15, clause_min=200, clause_max=420, clause_keep=(0.75, 1.5),
    midphrase_max=250, midphrase_target=100,
    breath_pre_min=40, breath_post=(50, 120),
    rate_ref=2.9, rate_exp=0.5, rate_clip=(0.9, 1.12), jitter=0.06,
    para_base=1000, para_per_word=20, turn_bonus=500, title_gap_file=2500, para_min_file=300,
    xfade=10, decay_keep=40, onset_keep=30,
)
NUMW = set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
           'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion half percent'.split())
TURNS = {'L29', 'L33', 'L49', 'L57', 'L61', 'L75', 'L87', 'L95', 'L101', 'L109', 'L119', 'L127', 'L131', 'L141', 'L145'}
NO_PACE = {'L1', 'L3', 'L15', 'L17'}
_SOS = butter(4, 200, 'highpass', fs=SR, output='sos')


def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def write_wav(p, x, bits=24):
    p.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', f'pcm_s{bits}le', str(p)],
                   input=x.astype(np.float64).tobytes(), check=True)


def feats(x, win=0.025, hop=0.010):
    y = sosfilt(_SOS, x); n, h = int(win * SR), int(hop * SR)
    fr = np.lib.stride_tricks.sliding_window_view(y, n)[::h]
    t = (np.arange(len(fr)) * h + n / 2) / SR
    lev = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    w = np.hanning(n); sp = np.abs(np.fft.rfft(fr * w, 2048)) ** 2; f = np.fft.rfftfreq(2048, 1 / SR)
    tot = sp[:, (f > 200) & (f < 16000)].sum(1) + 1e-20
    mid = sp[:, (f >= 1000) & (f < 6000)].sum(1) / tot; hi = sp[:, (f >= 6000) & (f < 16000)].sum(1) / tot
    low = sp[:, (f >= 200) & (f < 1000)].sum(1) / tot
    fr0 = np.lib.stride_tricks.sliding_window_view(x, n)[::h][:len(fr)]; fr0 = fr0 - fr0.mean(1, keepdims=True)
    F = np.fft.rfft(fr0 * w, 4096); ac = np.fft.irfft(np.abs(F) ** 2, 4096)[:, :n]; ac = ac / (ac[:, :1] + 1e-20)
    per = ac[:, int(SR / 400):int(SR / 70)].max(1)
    breathy = (lev > -60) & (lev < -26) & (mid > 0.45) & (hi < 0.20) & (per < 0.55)
    voiced = (per > 0.6) & (lev > -50) & (low > 0.3)
    speech = ((lev > -45) & ~breathy) | voiced
    return dict(t=t, lev=lev, breathy=breathy & ~voiced, speech=speech)


def runs(m, minlen=1, hole=0):
    out, i, n = [], 0, len(m)
    while i < n:
        if not m[i]: i += 1; continue
        j = i
        while True:
            while j < n and m[j]: j += 1
            k = j
            while k < n and not m[k] and k - j < hole: k += 1
            if k < n and m[k] and k - j <= hole: j = k; continue
            break
        if j - i >= minlen: out.append((i, j))
        i = j
    return out


def punct(w):
    w = w.rstrip('"”’\')')
    if re.fullmatch(r'[A-Z]\.', w): return 'none'          # initials (I. J. Good)
    if re.search(r'[.?!]$', w): return 'sentence'
    if re.search(r'[,;:]$', w) or w.endswith(('—', '-')): return 'clause'
    return 'none'


def has_num(ws):
    return any(re.sub(r'[^a-z]', '', w[0].lower()) in NUMW or re.search(r'\d', w[0]) for w in ws)


def jit(key):
    h = int(hashlib.md5(key.encode()).hexdigest()[:8], 16) / 0xFFFFFFFF
    return 1 + RULES['jitter'] * (2 * h - 1)


def analyse(x, W):
    """acoustic pauses of a take, each mapped to a word boundary."""
    F = feats(x); t = F['t']; hop = 0.010
    sp = np.zeros(len(t), bool)
    for i, j in runs(F['speech'], 1, 2):
        if j - i >= 6: sp[i:j] = True
    seg = runs(sp)
    if not seg: return [], None, None, F
    head = t[seg[0][0]] - 0.0125; tail_from = t[seg[-1][1] - 1] + 0.0125
    pauses = []
    for (i0, j0), (i1, j1) in zip(seg[:-1], seg[1:]):
        a, b = t[j0 - 1] + 0.0125, t[i1] - 0.0125
        q = F['lev'][j0:i1] < -50
        br = [(t[j0 + i] - 0.0125, t[j0 + j - 1] + 0.0125) for i, j in runs(F['breathy'][j0:i1], 12, 2)]
        if q.sum() < 3 and not br: continue
        ov = lambda k: min(b, W[k][1] + 0.05) - max(a, W[k - 1][2] - 0.05)
        k = max(range(1, len(W)), key=ov)
        if ov(k) <= 0: k = min(range(1, len(W)), key=lambda kk: abs(W[kk][1] - b))
        pauses.append(dict(a=a, b=b, k=k - 1, ov=ov(k), breath=max(br, key=lambda z: z[1] - z[0]) if br else None, quiet=int(q.sum())))
    # one pause per word boundary: the longest one that overlaps the aligned boundary; the rest (stop closures, dips) are left alone
    best = {}
    for p in pauses:
        if p['ov'] > 0 and (p['k'] not in best or p['b'] - p['a'] > best[p['k']]['b'] - best[p['k']]['a']): best[p['k']] = p
    for p in pauses: p['primary'] = best.get(p['k']) is p
    return pauses, head, tail_from, F


def phrase_len(W, k):
    n = 0
    for w in W[k + 1:]:
        n += 1
        if punct(w[0]) != 'none': break
    return n


def sentence_len(W, k):
    n = 0
    for w in W[k + 1:]:
        n += 1
        if punct(w[0]) == 'sentence': break
    return n


def local_rate(W, k):
    """words/s over the ~8 words before the boundary (alignment spans; the '.' of a sentence end is excluded)."""
    ws = W[max(0, k - 7):k + 1]
    if len(ws) < 3: return RULES['rate_ref']
    span = ws[-1][1] + 0.25 - ws[0][1]
    return len(ws) / max(span, 0.5)


def target(W, k, kind, d, P, lid):
    R = RULES
    rf = float(np.clip((R['rate_ref'] / local_rate(W, k)) ** R['rate_exp'], *R['rate_clip']))
    j = jit(f'{P}{lid}{k}')
    if kind == 'sentence':
        n = sentence_len(W, k)
        # sentence carrying a number: from the previous sentence end to k
        s0 = max([i for i in range(k) if punct(W[i][0]) == 'sentence'], default=-1) + 1
        T = min(max(R['sent_base'] + R['sent_per_word'] * min(n, R['sent_words_cap']), R['sent_min']), R['sent_max'])
        if has_num(W[s0:k + 1]): T = min(T + R['number_bonus'], R['sent_abs_max'])
        return T * rf * j / 1000
    if kind == 'clause':
        n = phrase_len(W, k)
        T = min(max(R['clause_base'] + R['clause_per_word'] * min(n, R['clause_words_cap']), R['clause_min']), R['clause_max']) * rf * j / 1000
        lo, hi = R['clause_keep']
        return d if lo * T <= d <= hi * T else T
    # none
    return R['midphrase_target'] / 1000 if d * 1000 > R['midphrase_max'] else d


class Tone:
    """the take's own room tone: its longest stretch below -50 dB (no breath), looped with 20 ms crossfades."""
    def __init__(self, x, F):
        q = (F['lev'] < -50) & ~F['breathy']
        rr = runs(q, 1, 0)
        i, j = max(rr, key=lambda z: z[1] - z[0]) if rr else (0, 0)
        a, b = int((F['t'][i] + 0.02) * SR), int((F['t'][max(j - 1, i)] - 0.02) * SR)
        self.buf = x[a:b].copy() if b - a > int(0.06 * SR) else np.zeros(int(0.1 * SR))
        self.buf -= self.buf.mean()

    def get(self, n):
        if n <= 0: return np.zeros(0)
        out, L, xf = [], len(self.buf), int(0.02 * SR)
        y = self.buf.copy()
        while len(y) < n:
            r = np.linspace(0, np.pi / 2, xf); y = np.concatenate([y[:-xf], y[-xf:] * np.cos(r) + self.buf[:xf] * np.sin(r), self.buf[xf:]])
        return y[:n]


def quiet_point(F, t0, t1, default):
    m = (F['t'] >= t0) & (F['t'] <= t1)
    if not m.any(): return default
    i = np.where(m)[0][np.argmin(F['lev'][m])]; return float(F['t'][i])


def repace_line(x, W, P, lid, drop_tail_breath):
    """returns new audio, exact old->new time anchors, per-boundary records, the trailing breath moved out (or None), head, F.
    The line is rebuilt as a list of pieces: ('o', u, v) original audio [u, v] s, or ('t', n) n s of room tone. Original pieces
    that touch are merged, so every join is original<->tone, inside a pause, with a 10 ms equal-power crossfade."""
    pauses, head, tail_from, F = analyse(x, W)
    tone = Tone(x, F); xf = RULES['xfade'] / 1000
    # a sentence end the take ran straight on from (no acoustic pause found): open one at the quietest 10 ms point between
    # the two words, if that point is below -50 dB (else leave it: cutting there would clip a word)
    have = {p['k'] for p in pauses if p['primary']}
    F10 = feats(x, win=0.010, hop=0.0025)
    for k in range(len(W) - 1):
        if punct(W[k][0]) != 'sentence' or k in have: continue
        lo, hi = W[k][2] - 0.20, W[k + 1][1]
        m = np.where((F10['t'] >= lo) & (F10['t'] <= hi))[0]
        if not len(m): continue
        qr = runs(F10['lev'][m] < -50, 2, 0)        # quiet runs (>= 5 ms); the LAST one is the gap before the next word
        if qr:                                      # (an earlier one may be a word-final stop closure: cutting there splits the word)
            i, j = qr[-1]; t = float((F10['t'][m[i]] + F10['t'][m[j - 1]]) / 2)
            pauses.append(dict(a=t - 0.002, b=t + 0.002, k=k, ov=1, breath=None, quiet=3, primary=True, synth=True))
    pauses.sort(key=lambda p: p['a'])
    pcs, recs, pos, carry = [], [], 0.0, None
    def o(u, v):
        if v - u <= 0: return
        if pcs and pcs[-1][0] == 'o' and abs(pcs[-1][2] - u) < 1e-9: pcs[-1] = ('o', pcs[-1][1], v)
        else: pcs.append(('o', u, v))
    for p in pauses:
        a, b, k = p['a'], p['b'], p['k']; d = b - a
        kind = punct(W[k][0]); T = target(W, k, kind, d, P, lid)
        rec = dict(k=k, after=W[k][0], before=W[k + 1][0], kind=kind, old=round(d, 3), breath=bool(p['breath']), breath_dropped=False,
                   breath_moved_in=False, synthetic=bool(p.get('synth')))
        if not p['primary'] or (kind != 'none' and d < 0.06 and not p['breath'] and not p.get('synth')):
            continue
        if (abs(T - d) < 0.02 and not (p['breath'] and kind == 'none' and sentence_len(W, k) <= 3)) or p['quiet'] < 3:
            rec['new'] = rec['old']; recs.append(rec); continue
        dk, ok = RULES['decay_keep'] / 1000, RULES['onset_keep'] / 1000
        if p['breath'] and kind == 'none' and sentence_len(W, k) <= 3:
            carry = p['breath']; p = dict(p, breath=None); rec['breath_dropped'] = True   # a breath before the last 1-3 words
            T = RULES['midphrase_target'] / 1000                                                 # of a sentence: moved to the next one
        elif carry is not None and not p['breath'] and kind == 'sentence':
            p = dict(p, breath=carry, carried=True); rec['breath_moved_in'] = True; carry = None
        if p['breath']:
            b0, b1 = p['breath']
            if p.get('carried'):
                post = 0.08
                c1 = a if p.get('synth') else quiet_point(F, a + 0.015, max(a + 0.025, a + min(2 * dk, d / 2)), a + min(dk, d / 3))
                c2 = b if p.get('synth') else quiet_point(F, max(c1 + 0.01, b - 2 * ok), max(c1 + 0.02, b - 0.01), b - min(ok, d / 3))
                T = max(T, (b1 - b0 + 0.02) + post + RULES['breath_pre_min'] / 1000)
                pre_gap = T - (b1 - b0 + 0.02) - post - (c1 - a) - (b - c2)
                o(pos, c1); pcs.append(('t', max(pre_gap, 0.02))); pcs.append(('c', b0 - 0.01, b1 + 0.01)); pcs.append(('t', post)); o(c2, b)
                pos = b; rec['new'] = round(T, 3); recs.append(rec); continue
            post = float(np.clip(b - b1, RULES['breath_post'][0] / 1000, RULES['breath_post'][1] / 1000))
            c1 = quiet_point(F, a + 0.02, max(a + 0.03, min(a + 2 * dk, b0 - 0.02)), a + min(dk, max((b0 - a) / 2, 0.005)))
            c1 = min(c1, b0 - 0.012)
            T = max(T, (b1 - b0 + 0.02) + post + (c1 - a) + RULES['breath_pre_min'] / 1000)
            pre_gap = T - (b1 - b0 + 0.02) - post - (c1 - a)          # tone before the breath
            tail_orig = min(post, max(b - b1 - 0.01, 0.0))
            post_gap = post - tail_orig                               # tone after the breath, if the orig gap is too short
            if pre_gap < 0: rec['new'] = rec['old']; recs.append(rec); continue
            o(pos, c1); pcs.append(('t', pre_gap)); o(b0 - 0.01, b1 + 0.01)
            if post_gap > 0.005: pcs.append(('t', post_gap)); o(b - tail_orig, b)
            else: o(b1 + 0.01, b)
            T = (c1 - a) + pre_gap + (b1 - b0 + 0.02) + max(post_gap, 0) + (tail_orig if post_gap > 0.005 else b - b1 - 0.01)
        else:
            c1 = quiet_point(F, a + 0.015, max(a + 0.025, a + min(2 * dk, d / 2)), a + min(dk, d / 3))
            c2 = quiet_point(F, max(c1 + 0.01, b - 2 * ok), max(c1 + 0.02, b - 0.01), b - min(ok, d / 3))
            if p.get('synth'): c1, c2 = a, b
            mid = T - (c1 - a) - (b - c2)
            if mid < 0.005:
                c1 = a + T * 0.45; c2 = b - T * 0.45; mid = T - (c1 - a) - (b - c2)
            o(pos, c1); pcs.append(('t', mid)); o(c2, b)
        pos = b; rec['new'] = round(T, 3); recs.append(rec)
    end = len(x) / SR; moved = None
    if drop_tail_breath and tail_from is not None:
        br = [(F['t'][i] - 0.0125, F['t'][j - 1] + 0.0125) for i, j in runs(F['breathy'] & (F['t'] > tail_from), 12, 2)]
        if br and br[0][0] - 0.01 > pos:
            b0, b1 = br[0]; moved = x[int((b0 - 0.01) * SR):int((b1 + 0.01) * SR)].copy()
            o(pos, b0 - 0.01); pcs.append(('t', end - (b0 - 0.01))); pos = end
    o(pos, end)
    # render + exact anchors
    xfn = int(round(xf * SR)); r = np.linspace(0, np.pi / 2, xfn); y = np.zeros(0); anchors = []
    for i, pc in enumerate(pcs):
        if pc[0] in 'oc':
            seg = x[int(round(pc[1] * SR)):int(round(pc[2] * SR))]
        else:
            seg = tone.get(int(round(pc[1] * SR)) + 2 * xfn)
        n0 = len(y) / SR - (xf if len(y) else 0)
        if pc[0] == 'o': anchors += [(pc[1], n0), (pc[2], n0 + len(seg) / SR)]
        if len(y) >= xfn and len(seg) >= xfn:
            y[-xfn:] = y[-xfn:] * np.cos(r) + seg[:xfn] * np.sin(r); y = np.concatenate([y, seg[xfn:]])
        else: y = np.concatenate([y, seg])
    return y, recs, moved, head, F, np.array([a_ for a_, _ in anchors]), np.array([b_ for _, b_ in anchors])


def main():
    root, P = Path(sys.argv[1]), sys.argv[2]
    vo = root / 'vo' / P; bk = vo / 'prepace'; out = root / 'review' / 'vo_audit'; od = out / f'{P}_proto'
    txt = {}
    for f in sorted((root / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^(L\d+):\s*(.*)', l)
            if m: txt[m.group(1)] = m.group(2).strip()
    cur = json.load(open(vo / 'lines.json')); L = cur['lines']; Wo = json.load(open(bk / 'words.json')); Wc = json.load(open(vo / 'words.json'))
    pre = {l['line']: l for l in json.load(open(bk / 'lines.json'))['lines']}
    lines, allrecs, moved = [], [], None
    for i, l in enumerate(L):
        lid = l['line']; x = load(bk / l['file']); W = Wo[lid]
        title = txt.get(lid, '').startswith('Part ') or lid in NO_PACE
        if title or len(W) < 2:
            y, recs, mv, head, F = x.copy(), [], None, None, None
            o_, n_ = np.array([0.0, len(x) / SR]), np.array([0.0, len(x) / SR])
        else:
            y, recs, mv, head, F, o_, n_ = repace_line(x, W, P, lid, drop_tail_breath=i < len(L) - 1)
        # a breath moved from the previous line's tail: lead this line if it has no breath of its own before speech
        lead_add = 0.0
        if moved is not None and F is not None and head is not None:
            own = runs(F['breathy'] & (F['t'] < head), 12, 2)
            if not own:
                i_on = int(max(head - 0.08, 0) * SR)
                pad = max(0, len(moved) + int(0.01 * SR) - i_on)
                y = np.concatenate([np.zeros(pad), y]); i_on += pad; lead_add = pad / SR
                y[i_on - len(moved):i_on] += moved * np.hanning(len(moved)) ** 0.25
        moved = mv
        def mp(t, start):
            # inside a re-timed pause a word START keeps its distance to the speech onset after the pause, a word END its
            # distance to the speech offset before it (ElevenLabs alignment edges sit in the pauses); elsewhere 1:1
            i = int(np.searchsorted(o_, t, side='right')) - 1
            if 0 <= i < len(o_) - 1 and abs((o_[i + 1] - o_[i]) - (n_[i + 1] - n_[i])) > 1e-4:
                return max(n_[i], n_[i + 1] - (o_[i + 1] - t)) if start else min(n_[i + 1], n_[i] + (t - o_[i]))
            return float(np.interp(t, o_, n_))
        nW = [[w[0], round(mp(w[1], True) + lead_add, 3), round(max(mp(w[2], False), mp(w[1], True) + 0.02) + lead_add, 3)] for w in W]
        lines.append(dict(line=lid, file=l['file'], y=y, W=nW, recs=recs, cur=l, pre=pre.get(lid), title=title, lead_add=lead_add,
                          o=o_, n=n_ + lead_add))
        for r in recs: allrecs.append(dict(line=lid, **r))
    # ---------- layout ----------
    def acoustic(y):
        F = feats(y); s = np.where(F['speech'])[0]
        return (F['t'][s[0]] - 0.0125, len(y) / SR - F['t'][s[-1]] - 0.0125) if len(s) else (0, 0)
    for ln in lines: ln['head'], ln['tail'] = acoustic(ln['y'])
    x0 = L[0]['start']; B, A_ = [], []
    for i, ln in enumerate(lines):
        if i == 0: B.append(x0); A_.append(L[0]['start']); continue
        prv = lines[i - 1]
        if prv['title']: g = RULES['title_gap_file'] / 1000
        else:
            n = sentence_len([['.', 0, 0]] + ln['W'], 0)
            G = (RULES['para_base'] + RULES['para_per_word'] * min(n, 25) + (RULES['turn_bonus'] if ln['line'] in TURNS else 0)) / 1000
            g = max(G - prv['tail'] - ln['head'], RULES['para_min_file'] / 1000)
        B.append(B[-1] + len(prv['y']) / SR + g)
        A_.append(max(ln['cur']['start'], A_[-1] + len(prv['y']) / SR + 0.3))
    # (C) cue-preserving: each line placed to minimise its largest word displacement vs the current words.json,
    #     never closer than 0.7 s (acoustic) to the previous line
    C = []
    for i, ln in enumerate(lines):
        cw = Wc[ln['line']]; d = [a[1] - b[1] for a, b in zip(ln['W'], cw)]
        s_opt = ln['cur']['start'] - (max(d) + min(d)) / 2 if d else ln['cur']['start']
        if i:
            prv = lines[i - 1]; lo = C[-1] + len(prv['y']) / SR - prv['tail'] - ln['head'] + 0.7
            s_opt = max(s_opt, lo)
        C.append(s_opt if i else L[0]['start'])
    # ---------- write ----------
    od.mkdir(parents=True, exist_ok=True)
    def mix(starts, name, bits=16):
        end = max(s + len(ln['y']) / SR for s, ln in zip(starts, lines)) + 1
        z = np.zeros(int(end * SR))
        for s, ln in zip(starts, lines):
            i = int(round(s * SR)); z[i:i + len(ln['y'])] += ln['y']
        write_wav(out / name, z, bits); return end
    endC = mix(C, f'{P}_proto.wav', 24); endA = mix(A_, f'{P}_proto_anchored.wav'); endB = mix(B, f'{P}_proto_rule.wav')
    zc = np.zeros(int((L[-1]['start'] + L[-1]['dur'] + 1) * SR))
    for l in L:
        y = load(vo / l['file']); i = int(round(l['start'] * SR)); zc[i:i + len(y)] += y[:len(zc) - i]
    write_wav(out / f'{P}_current.wav', zc, 16)
    newL = json.loads(json.dumps(cur)); newW = {}
    for nl, ln, s in zip(newL['lines'], lines, C):
        nl['start'], nl['dur'] = round(s, 3), round(len(ln['y']) / SR, 3); nl['file'] = Path(ln['file']).stem + '.wav'
        write_wav(od / nl['file'], ln['y']); newW[ln['line']] = ln['W']
    newL['note'] = cur.get('note', '') + ' | PROTOTYPE (review/vo_audit/repace_proto.py): acoustic re-pace from prepace/, layout C (cue-preserving).'
    json.dump(newL, open(od / 'lines.json', 'w'), indent=1, ensure_ascii=False); json.dump(newW, open(od / 'words.json', 'w'), ensure_ascii=False)
    # warp from the PREPACE clock (what vo/<P>/warp.json maps from) to layout B
    pts = [(0.0, 0.0)]
    for ln, s in zip(lines, C):
        p0 = ln['pre']['start'] if ln['pre'] else ln['cur']['start']
        for o, n in zip(ln['o'], ln['n']): pts.append((round(p0 + o, 3), round(s + n, 3)))
    pts = sorted(set(pts)); mono = [pts[0]]
    for a, b in pts[1:]:
        if a > mono[-1][0] and b >= mono[-1][1]: mono.append((a, b))
    json.dump([list(p) for p in mono], open(od / 'warp.json', 'w'))
    # ---------- reports ----------
    with open(out / f'{P}_proto_pauses.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['line', 'k', 'after', 'before', 'kind', 'breath', 'breath_dropped', 'breath_moved_in', 'synthetic', 'old', 'new']); w.writeheader()
        for r in allrecs: w.writerow({k: r[k] for k in w.fieldnames})
    rows = []
    for ln, sB, sA, sC in zip(lines, B, A_, C):
        cw = Wc[ln['line']]; nw = ln['W']
        dB = max([abs((sB + a[1]) - (ln['cur']['start'] + b[1])) for a, b in zip(nw, cw)], default=0)
        dA = max([abs((sA + a[1]) - (ln['cur']['start'] + b[1])) for a, b in zip(nw, cw)], default=0)
        dC = max([abs((sC + a[1]) - (ln['cur']['start'] + b[1])) for a, b in zip(nw, cw)], default=0)
        rows.append(dict(line=ln['line'], cur_start=ln['cur']['start'], C_start=round(float(sC), 3), C_shift=round(float(sC) - ln['cur']['start'], 3), C_max_word_shift=round(float(dC), 3), B_start=round(float(sB), 3), B_shift=round(float(sB) - ln['cur']['start'], 3),
                         B_max_word_shift=round(float(dB), 3), A_start=round(float(sA), 3), A_max_word_shift=round(float(dA), 3),
                         cur_dur=ln['cur']['dur'], new_dur=round(len(ln['y']) / SR, 3), lead_breath_moved_in=ln['lead_add'] > 0 or None))
    json.dump(dict(rows=rows, endC=endC, endB=endB, endA=endA, cur_end=L[-1]['start'] + L[-1]['dur']), open(out / f'{P}_proto_layout.json', 'w'), indent=1)
    for r in rows: print(r)
    print('end: current', round(L[-1]['start'] + L[-1]['dur'], 2), 'C', round(endC - 1, 2), 'B', round(endB - 1, 2), 'A', round(endA - 1, 2))


if __name__ == '__main__':
    main()
