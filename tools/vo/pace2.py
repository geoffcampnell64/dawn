#!/usr/bin/env python3
"""tools/vo/pace2.py: acoustic re-pacer for the narration (14 Dec 2026). Replaces tools/vo/pace.py (step 2 of pace_all.py).

WHY (review/vo_audit/report.md): pace.py cut at ElevenLabs word timings, which run 30-100 ms late, so most cuts clipped the
onset of the next word ("Su- ... Superintelligence"); it cut into digital silence with no fades (clicks, the take's hum
switching off and on); it inserted its pause AFTER the breath (so breaths trailed the previous sentence); and it stacked that
pause on the pause the take already had, hidden inside the alignment's "." (sentence-final words are aligned ~800 ms long),
so pauses came out too long. pace2 finds every pause in the AUDIO and uses the alignment only to name the boundary.

WHAT, per line (from the ElevenLabs originals in vo/<P>/prepace/, never from the paced files):
  1. Pauses: 25 ms frames on a 200 Hz high-passed signal. Speech = > -45 dB and not breath-like, or voiced; real speech runs
     >= 60 ms. A pause = the gap between two speech runs that holds >= 30 ms below -50 dB or a breath. Breath = >= 120 ms of
     -60..-26 dB unvoiced noise, energy mostly 1-6 kHz. Each pause is named by the word boundary it overlaps; its kind comes
     from the script punctuation: sentence (. ? !), clause (, ; : -), none. Initials ("I." "J.") are not sentence ends.
     A sentence end the take ran straight through gets a pause opened at a quiet point, if it has one.
  2. Target (acoustic pause = end of audible speech -> next onset, breath included), RULES below:
       sentence  450 + 12 ms x words in the NEXT sentence, x rate factor (2.9 / local words/s)^0.5 (0.9-1.12), +-6 % jitter
                 (deterministic), clamped to 450-750 ms; +150 ms after a sentence that carries a number; cap 900 ms.
       clause    220 + 8 ms x words to the next punctuation, 200-420 ms; left alone if already 0.75-1.5 x target.
       none      left alone, unless > 250 ms (a TTS hesitation): closed to 100 ms. A breath taken before the last 1-3 words of
                 a sentence (the "look at ... it." hesitations) is removed there and moved to lead the next sentence.
  3. Rebuild: [speech decay] + room tone + [breath] + 50-120 ms + [onset]. The extra time always goes BEFORE the breath, so
     every breath leads the phrase it belongs to. Cuts only where the 10 ms high-passed level is < -50 dBFS over the whole
     crossfade, never within 30 ms of a speech onset; every join is a 10 ms equal-power (sin/cos) crossfade; inserted time is
     the take's own room tone (its quiet stretches, looped with 20 ms crossfades), never digital zero. A pause with no quiet
     point is not touched.
  4. A breath trailing the last word of a line is removed (room tone) and, if the next line has no breath of its own before
     its first word, moved to lead that line (its end 80 ms before the onset). Not across P1 Section A / card lines.
  5. Layout: every line keeps its acoustic onset where it is in the current vo/<P>/lines.json, inside the paragraph rule:
     acoustic gap between lines 1.1-1.5 s, 1.6-2.0 s before a topic turn (TURNS). Fixed (start kept): Part titles and the
     line after them, P1 L1 L3 L5 (OPENING join) L15 L17 (cards) L19 (card gap).
  6. Writes <out>/<P>/: paced line files (same names, mp3 192k), lines.json, words.json, per-line <stem>.words.json (where
     vo/<P> has one), warp.json ([prepace Part s, new Part s], line starts/ends, every word start/end and every splice anchor,
     the same convention as pace_all.py: from the PREPACE clock, vo/<P>/prepace/lines.json), pace2_log.json (every splice and
     pause before/after), and prepace/ (source files the swap must add to vo/<P>/prepace/).

SPECIAL CASES (SOURCES below):
  P1 L19  re-recorded 14 Dec 23:09 (gen_lines.py wrote the raw take to vo/P1/L19.mp3; old paced take L19_m2.mp3). The raw take
          is kept as prepace/L19_d2.mp3 (+ words) and paced from there. The warp's old clock stays the M2 take
          (prepace/L19.mp3 + prepace/words.json) so old-clock numbers in the motion code still map: words matched by LCS.
  P3 L83  first sentence "Expert forecasts, read against this timeline, then give a string of firsts." cut from the take (in the
          pause after "firsts."); the line starts "Around 2032". In the warp the cut words collapse onto the new line start.
  The cold open (vo/P1/coldopen) is not part of lines.json and is not touched. L1, L3, L15, L17 and Part titles are copied as is.

Usage: python3 -I tools/vo/pace2.py ROOT P1 [P2 ...|all] [--out vo_staging]      (never writes into vo/)
Then:  bash tools/vo/swap_staging.sh  (backs up vo/<P>, moves the staged files in).
"""
import hashlib, json, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RULES = dict(  # ms unless noted
    sent_base=450, sent_per_word=12, sent_words_cap=25, sent_min=450, sent_max=750, number_bonus=150, sent_abs_max=900,
    clause_base=220, clause_per_word=8, clause_words_cap=15, clause_min=200, clause_max=420, clause_keep=(0.75, 1.5),
    midphrase_max=250, midphrase_target=100,
    breath_pre_min=40, breath_post=(50, 120), carried_post=80,
    rate_ref=2.9, rate_exp=0.5, rate_clip=(0.9, 1.12), jitter=0.06,
    para_gap=(1100, 1500), turn_bonus=500,
    xfade=10, quiet_db=-50, loud_db=-45, onset_guard=47, decay_guard=30, edge_fade=5, relaxed_guard=8, dip_max_db=-38,
)
NUMW = set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
           'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion half percent'.split())
TURNS = {'L29', 'L33', 'L49', 'L57', 'L61', 'L75', 'L87', 'L95', 'L101', 'L109', 'L119', 'L127', 'L131', 'L141', 'L145'}
NO_PACE = {'L1', 'L3', 'L15', 'L17'}                      # score-synced opening lines and the title/Part One card lines
FIXED = {'P1': {'L1', 'L3', 'L5', 'L15', 'L17', 'L19'}}    # starts kept (OPENING join, cards); plus titles and the line after
NO_MOVE = {'P1': {'L1', 'L3', 'L5', 'L7', 'L9', 'L11', 'L13', 'L15', 'L17'}}   # Section A has its own clock: no breath moves
SOURCES = {
    ('P1', 'L19'): dict(take='L19_d2.mp3', fresh='L19.mp3'),   # 14 Dec re-record (ledger d2-L19)
    ('P3', 'L83'): dict(drop_through='firsts.'),               # first sentence cut (script change 14 Dec)
}
PARTS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']
_SOS = butter(4, 200, 'highpass', fs=SR, output='sos')
_SOS40 = butter(2, 40, 'highpass', fs=SR, output='sos')
XF = RULES['xfade'] / 1000


# ---------------------------------------------------------------- audio io
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def probe(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True, check=True).stdout.strip().strip(','))


def save(p, x, fmt='mp3'):
    p.parent.mkdir(parents=True, exist_ok=True)
    codec = ['-c:a', 'libmp3lame', '-b:a', '192k'] if fmt == 'mp3' else ['-c:a', 'pcm_s24le']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', *codec, str(p)],
                   input=np.asarray(x, np.float64).tobytes(), check=True)


# ---------------------------------------------------------------- analysis
def feats(x, win=0.025, hop=0.010):
    """frame level (dB, high-passed), breath-like and speech masks (the audit's detector)."""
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


def fine_level(x, win=0.010, hop=0.0025):
    y = sosfilt(_SOS, x); n, h = int(win * SR), int(hop * SR)
    c = np.concatenate([[0.0], np.cumsum(y ** 2)])
    i = np.arange(0, len(y) - n, h)
    return (i + n / 2) / SR, 10 * np.log10((c[i + n] - c[i]) / n + 1e-12)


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


class Take:
    """one take: frame features, the fine level envelope and the set of valid cut points."""
    def __init__(self, x):
        self.x = x; self.F = feats(x); self.Et, self.El = fine_level(x)
        q = self.El < RULES['quiet_db']; loud = self.El > RULES['loud_db']; n = len(q); h = 0.0025
        # every cut point: quiet over the whole crossfade (+-5 ms of frame centres = +-10 ms of signal), at least
        # onset_guard before the next loud frame and decay_guard after the previous one
        k = int(round(0.005 / h)); qc = np.concatenate([[0], np.cumsum(~q)])
        allq = np.zeros(n, bool); idx = np.arange(k, n - k); allq[idx] = (qc[idx + k + 1] - qc[idx - k]) == 0
        li = np.where(loud)[0]
        nxt = np.full(n, 1e9); prv = np.full(n, -1e9)
        if len(li):
            pos = np.searchsorted(li, np.arange(n)); has = pos < len(li); nxt[has] = li[pos[has]]
            pos2 = np.searchsorted(li, np.arange(n), side='right') - 1; ok2 = pos2 >= 0; prv[ok2] = li[pos2[ok2]]
        self.cut_ok = allq & ((nxt - np.arange(n)) * h >= RULES['onset_guard'] / 1000) & \
            ((np.arange(n) - prv) * h >= RULES['decay_guard'] / 1000)
        rg = RULES['relaxed_guard'] / 1000
        self.cut_relaxed = allq & ((nxt - np.arange(n)) * h >= rg) & ((np.arange(n) - prv) * h >= rg)
        self.tone = Tone(x, self.F)

    def relaxed(self, t0, t1):
        """second tier, used only where a sentence end or a TTS hesitation has no strict cut point: still quiet (< -50 dB)
        over the whole crossfade, but only 8 ms from the speech edge instead of 30 ms. Logged as 'relaxed'."""
        m = self.cut_relaxed & (self.Et >= t0) & (self.Et <= t1)
        return [float(t) for t in self.Et[m]]

    def dip(self, t0, t1):
        """third tier (run-on sentence ends only): the quietest 10 ms point in [t0, t1] -> (t, dB)."""
        m = np.where((self.Et >= t0) & (self.Et <= t1))[0]
        if not len(m): return None, 0.0
        i = m[int(np.argmin(self.El[m]))]; return float(self.Et[i]), float(self.El[i])

    def trim(self, br):
        """a breath's true extent: the 25 ms frames can count a quiet frame next to it as breath-like"""
        m = np.where((self.Et >= br[0] - 0.01) & (self.Et <= br[1] + 0.01))[0]
        rr = runs(self.El[m] > RULES['quiet_db'] - 2, 1, 2)          # the longest stretch above -52 dB is the breath
        if not rr: return br
        i, j = max(rr, key=lambda z: z[1] - z[0])
        return float(self.Et[m[i]]) - 0.005, float(self.Et[m[j - 1]]) + 0.005

    def is_breath(self, br, loose=False):
        """an inhalation, not a consonant: >= 80 ms, peak <= -34 dB and median <= -38 dB (10 ms level, 200 Hz high-passed).
        Word-final /sh/ /s/ /dz/ and aspirated /t/ look breath-like to the frame detector but are 15-20 dB louder.
        At a line end (nothing follows) a breath separated from the last word may peak at -32 dB and must have median <= -40."""
        m = (self.Et >= br[0]) & (self.Et <= br[1])
        if not (br[1] - br[0] >= 0.08 and m.any()): return False
        pk, md = self.El[m].max(), float(np.median(self.El[m]))
        return (pk <= -34 and md <= -38) or (loose and pk <= -32 and md <= -40)

    def clear(self, t0, t1, skip=None):
        """True if nothing in [t0, t1] (except the breath `skip`) is above -42 dB: a stretch that may be replaced by tone"""
        m = (self.Et >= t0) & (self.Et <= t1) & (self.El > -42)
        if skip is not None: m &= ~((self.Et >= skip[0] - 0.005) & (self.Et <= skip[1] + 0.005))
        return not m.any()

    def local_quiet(self, a, b, skip=None):
        """the longest stretch below -52 dB inside the pause [a, b] (not the breath), 10 ms trimmed each end, >= 50 ms"""
        m = (self.Et >= a) & (self.Et <= b) & (self.El < RULES['quiet_db'] - 2)
        if skip is not None: m &= ~((self.Et >= skip[0] - 0.01) & (self.Et <= skip[1] + 0.01))
        rr = runs(m, 1, 0)
        if not rr: return None
        i, j = max(rr, key=lambda z: z[1] - z[0]); u, v = self.Et[i] + 0.01, self.Et[j - 1] - 0.01
        return (float(u), float(v)) if v - u >= 0.05 else None

    def cuts(self, t0, t1):
        m = self.cut_ok & (self.Et >= t0) & (self.Et <= t1)
        return [float(t) for t in self.Et[m]]

    def level(self, t):
        return float(self.El[int(np.clip(np.searchsorted(self.Et, t), 0, len(self.El) - 1))])


class Tone:
    """the take's own room tone: its quiet stretches (< -50 dB, no breath, >= 60 ms, 20 ms trimmed off each end) whose
    level (40 Hz high-passed: the audible band) is at most 2 dB over the median stretch, so a stretch still carrying a
    voice's low-frequency tail is not used; longest first, joined and looped with 20 ms equal-power crossfades. Never
    digital zero (a take whose own floor is near zero gets its own near-zero floor)."""
    def __init__(self, x, F):
        q = (F['lev'] < RULES['quiet_db']) & ~F['breathy']
        cand = []
        for i, j in runs(q, 6, 0):
            a, b = int((F['t'][i] + 0.02) * SR), int((F['t'][j - 1] - 0.02) * SR)
            if b - a > int(0.04 * SR):
                s_ = x[a:b]; cand.append((b - a, 10 * np.log10((sosfilt(_SOS40, s_ - s_.mean()) ** 2).mean() + 1e-15), a, b))
        segs = []
        if cand:
            lim = float(np.median([c[1] for c in cand])) + 2
            for n_, lv, a, b in sorted([c for c in cand if c[1] <= lim], reverse=True):
                segs.append(x[a:b].copy())
                if sum(map(len, segs)) > 2 * SR: break
        if not segs:                                   # no quiet stretch at all: the quietest 50 ms of the take
            i = int(np.argmin(F['lev'])); a = max(int((F['t'][i] - 0.025) * SR), 0); segs = [x[a:a + int(0.05 * SR)].copy()]
        self.buf = segs[0]
        for s in segs[1:]: self.buf = xfade_cat(self.buf, s, int(0.02 * SR))
        self.buf -= self.buf.mean()

    def get(self, n, x=None, local=None):
        """n samples of room tone: looped from the pause's own quiet stretch `local` (u, v) when there is one, so the floor
        matches the audio on both sides of the edit; else the take's tone."""
        src = x[int(local[0] * SR):int(local[1] * SR)].copy() if local is not None else self.buf
        y = src.copy()
        while len(y) < n: y = xfade_cat(y, src, int(0.02 * SR))
        return y[:n]


def xfade_cat(y, s, n):
    n = min(n, len(y), len(s))
    if n < 2: return np.concatenate([y, s])
    r = np.linspace(0, np.pi / 2, n)
    return np.concatenate([y[:-n], y[-n:] * np.cos(r) + s[:n] * np.sin(r), s[n:]])


def find_pauses(tk, W):
    """acoustic pauses, each mapped to the word boundary it overlaps (k = index of the word before it)."""
    F = tk.F; t = F['t']
    sp = np.zeros(len(t), bool)
    for i, j in runs(F['speech'], 1, 2):
        if j - i >= 6: sp[i:j] = True
    seg = runs(sp)
    if not seg: return [], None, None
    head = t[seg[0][0]] - 0.0125; tail_from = t[seg[-1][1] - 1] + 0.0125
    pauses = []
    for (i0, j0), (i1, j1) in zip(seg[:-1], seg[1:]):
        a, b = t[j0 - 1] + 0.0125, t[i1] - 0.0125
        q = F['lev'][j0:i1] < RULES['quiet_db']
        br = [(t[j0 + i] - 0.0125, t[j0 + j - 1] + 0.0125) for i, j in runs(F['breathy'][j0:i1], 12, 2)]
        if q.sum() < 3 and not br: continue
        ov = lambda k: min(b, W[k][1] + 0.05) - max(a, W[k - 1][2] - 0.05)
        k = max(range(1, len(W)), key=ov)
        o_ = ov(k)
        if o_ <= 0:   # the alignment runs late (up to 0.6 s): a real pause (>= 150 ms quiet, or a breath) goes to the boundary
            k = min(range(1, len(W)), key=lambda kk: abs(W[kk][1] - b))   # whose next word starts nearest its end
            o_ = 0.001 if (q.sum() >= 15 or br) else 0.0
        brt = tk.trim(max(br, key=lambda z: z[1] - z[0])) if br else None
        pauses.append(dict(a=a, b=b, k=k - 1, ov=o_, breath=brt if brt and tk.is_breath(brt) else None))
    best = {}
    for p in pauses:      # one pause per word boundary (the longest overlapping one); others (stop closures) are left alone
        if p['ov'] > 0 and (p['k'] not in best or p['b'] - p['a'] > best[p['k']]['b'] - best[p['k']]['a']): best[p['k']] = p
    out = [p for p in pauses if best.get(p['k']) is p]
    # sentence ends the take ran straight through: open one at the LAST valid cut point between the two words (an earlier
    # quiet point can be a stop closure inside the word)
    have = {p['k'] for p in out}
    for k in range(len(W) - 1):
        if punct(W[k][0]) != 'sentence' or k in have: continue
        c = tk.cuts(W[k][2] - 0.25, W[k + 1][1] + 0.03)
        c = [u for u in c if not any(p['a'] - 0.02 < u < p['b'] + 0.02 for p in pauses)]
        if c: out.append(dict(a=c[-1], b=c[-1], k=k, ov=1, breath=None, synth=True)); continue
        # no strict point: look inside the speech run that runs on into the next word (the alignment can be 0.5 s off
        # here, so the run is found from the next word's aligned start)
        rr = [(t[i] - 0.0125, t[j - 1] + 0.0125) for i, j in runs(sp)]
        R = [r_ for r_ in rr if r_[0] <= W[k + 1][1] + 0.03 <= r_[1] + 0.03]
        if not R: continue
        lo, hi = max(R[0][0] + 0.04, W[k][1]), W[k + 1][1] + 0.03
        c = tk.relaxed(lo, hi)
        if c: out.append(dict(a=c[-1], b=c[-1], k=k, ov=1, breath=None, synth=True, tier='relaxed')); continue
        u, lv = tk.dip(lo, hi)
        if u is not None and lv < RULES['dip_max_db']:
            out.append(dict(a=u, b=u, k=k, ov=1, breath=None, synth=True, tier=f'dip {lv:.0f} dB'))
    return sorted(out, key=lambda p: p['a']), head, tail_from


# ---------------------------------------------------------------- rules
def punct(w):
    w = w.rstrip('"”’\')')
    if re.fullmatch(r'[A-Z]\.', w): return 'none'          # initials (I. J. Good)
    if re.search(r'[.?!]$', w): return 'sentence'
    if re.search(r'[,;:]$', w) or w.endswith(('—', '-')): return 'clause'
    return 'none'


def has_num(ws):
    return any(re.sub(r'[^a-z]', '', w[0].lower()) in NUMW or re.search(r'\d', w[0]) for w in ws)


def words_to(W, k, kinds):
    n = 0
    for w in W[k + 1:]:
        n += 1
        if punct(w[0]) in kinds: break
    return n


def local_rate(W, k):
    ws = W[max(0, k - 7):k + 1]
    if len(ws) < 3: return RULES['rate_ref']
    return len(ws) / max(ws[-1][1] + 0.25 - ws[0][1], 0.5)


def target(W, k, kind, d, key):
    R = RULES
    rf = float(np.clip((R['rate_ref'] / local_rate(W, k)) ** R['rate_exp'], *R['rate_clip']))
    h = int(hashlib.md5(key.encode()).hexdigest()[:8], 16) / 0xFFFFFFFF; j = 1 + R['jitter'] * (2 * h - 1)
    if kind == 'sentence':
        n = words_to(W, k, ('sentence',))
        T = (R['sent_base'] + R['sent_per_word'] * min(n, R['sent_words_cap'])) * rf * j
        T = min(max(T, R['sent_min']), R['sent_max'])
        s0 = max([i for i in range(k) if punct(W[i][0]) == 'sentence'], default=-1) + 1
        if has_num(W[s0:k + 1]): T = min(T + R['number_bonus'], R['sent_abs_max'])
        return T / 1000
    if kind == 'clause':
        n = words_to(W, k, ('sentence', 'clause'))
        T = min(max((R['clause_base'] + R['clause_per_word'] * min(n, R['clause_words_cap'])) * rf * j, R['clause_min']), R['clause_max']) / 1000
        lo, hi = R['clause_keep']
        return d if lo * T <= d <= hi * T else T
    return R['midphrase_target'] / 1000 if d * 1000 > R['midphrase_max'] else d


# ---------------------------------------------------------------- rebuild
class Builder:
    """a line as pieces: ('o', u, v) original [u, v] s, ('t', n) n s of room tone, ('c', seg) a moved breath. Touching
    original pieces merge, so every join is original<->tone inside a pause, with a 10 ms equal-power crossfade."""
    def __init__(self, tk):
        self.tk, self.pcs, self.pos = tk, [], 0.0

    def o(self, u, v):
        if v - u <= 1e-6: return
        if self.pcs and self.pcs[-1][0] == 'o' and abs(self.pcs[-1][2] - u) < 1e-9: self.pcs[-1] = ('o', self.pcs[-1][1], v)
        else: self.pcs.append(('o', u, v))

    here = None    # (a, b, breath) of the pause being rebuilt: its own quiet stretch is the room tone used there

    def t(self, n): self.pcs.append(('t', max(n, 0.015), self.tk.local_quiet(*self.here) if self.here else None))
    def c(self, seg): self.pcs.append(('c', seg))

    def render(self):
        x, tone = self.tk.x, self.tk.tone; xfn = int(round(XF * SR)); r = np.linspace(0, np.pi / 2, xfn)
        y = np.zeros(0); anchors, splices = [], []
        for pc in self.pcs:
            if pc[0] == 'o': seg = x[int(round(pc[1] * SR)):int(round(pc[2] * SR))]
            elif pc[0] == 't': seg = tone.get(int(round(pc[1] * SR)) + 2 * xfn, x, pc[2])
            else: seg = pc[1]
            n0 = len(y) / SR - (XF if len(y) else 0)
            if pc[0] == 'o': anchors += [(pc[1], n0), (pc[2], n0 + len(seg) / SR)]
            if len(y) >= xfn and len(seg) >= xfn:
                splices.append(round(n0 + XF / 2, 4))
                y[-xfn:] = y[-xfn:] * np.cos(r) + seg[:xfn] * np.sin(r); y = np.concatenate([y, seg[xfn:]])
            else: y = np.concatenate([y, seg])
        e = int(RULES['edge_fade'] / 1000 * SR)
        y[:e] *= np.linspace(0, 1, e); y[-2 * e:] *= np.linspace(1, 0, 2 * e)
        return y, np.array([a for a, _ in anchors]), np.array([b for _, b in anchors]), splices


def repace_line(x, W, key, drop_tail_breath):
    tk = Take(x); pauses, head, tail_from = find_pauses(tk, W)
    B = Builder(tk); recs, carry, cuts_used = [], None, []
    for p in pauses:
        a, b, k = p['a'], p['b'], p['k']; d = b - a; kind = punct(W[k][0]); br = p['breath']
        B.here = (a - 0.05, b + 0.05, br)
        T = target(W, k, kind, d, f'{key}{k}')
        rec = dict(k=k, after=W[k][0], before=W[k + 1][0], kind=kind, t=round(a, 3), old=round(d, 3), breath=bool(br),
                   synthetic=bool(p.get('synth')), action='kept')
        near_end = kind == 'none' and words_to(W, k, ('sentence',)) <= 3 and punct(W[min(k + words_to(W, k, ('sentence',)), len(W) - 1)][0]) == 'sentence'
        cand = tk.cuts(a, b) if not p.get('synth') else [a]
        if p.get('tier'): rec['tier'] = p['tier']
        if not cand and kind == 'sentence':
            cand = tk.relaxed(a, b)
            if cand: rec['tier'] = 'relaxed'
        if not cand and not br:
            rec['action'] = 'no quiet point: untouched'; rec['new'] = rec['old']; recs.append(rec); continue
        c1, c2 = (cand[0], cand[-1]) if cand else (None, None)
        if cand and not br: c2 = max(u for u in cand if tk.clear(c1, u))     # never replace a sound (a consonant) with tone
        if br and near_end and d * 1000 > RULES['midphrase_max']:
            # TTS hesitation before the last 1-3 words: drop the breath here (only if it sits between two cut points) and
            # carry it to the next sentence pause
            b0, b1 = br
            if not (cand and c1 < b0 - 0.005 and c2 > b1 + 0.005):
                rc = tk.relaxed(a, b); pr = [u for u in cand + rc if u < b0 - 0.005]; po = [u for u in cand + rc if u > b1 + 0.005]
                if pr and po: c1, c2 = min(pr), max(po); rec['tier'] = 'relaxed'
            if c1 is not None and c1 < b0 - 0.005 and c2 > b1 + 0.005:          # the tone may only replace silence + the breath
                ok1 = [u for u in sorted(set(cand + tk.relaxed(a, b))) if u < b0 - 0.005 and tk.clear(u, b0)]
                ok2 = [u for u in sorted(set(cand + tk.relaxed(a, b))) if u > b1 + 0.005 and tk.clear(b1, u)]
                c1, c2 = (ok1[0], ok2[-1]) if ok1 and ok2 else (None, None)
            if c1 is not None and c1 < b0 - 0.005 and c2 > b1 + 0.005:
                carry = tk.x[int((b0 - 0.01) * SR):int((b1 + 0.01) * SR)].copy()
                T = RULES['midphrase_target'] / 1000; br = None; rec['action'] = 'hesitation closed, breath moved to next sentence'
            else:
                rec['action'] = 'hesitation with breath, no quiet point around the breath: untouched'
                rec['new'] = rec['old']; recs.append(rec); continue
        elif br is None and carry is not None and kind == 'sentence':
            post = RULES['carried_post'] / 1000
            T = max(T, len(carry) / SR + post + RULES['breath_pre_min'] / 1000 + (c1 - a) + (b - c2))
            pre = T - len(carry) / SR - post - (c1 - a) - (b - c2)
            B.o(B.pos, c1); B.t(pre); B.c(carry); B.t(post); B.pos = c2; B.o(c2, b); B.pos = b
            carry = None; rec.update(action='breath moved in', new=round(T, 3)); recs.append(rec); continue
        if br:
            b0, b1 = br
            pre = [u for u in cand if u <= b0 - 0.005]; post = [u for u in cand if u >= b1 + 0.005]
            if not post:
                post = [u for u in tk.relaxed(b1 + 0.005, b - 0.008)]
                if post: rec['tier'] = 'relaxed'
            if not pre:
                pre = [u for u in tk.relaxed(a, b0 - 0.005)]
                if pre: rec['tier'] = 'relaxed'
            if not pre:                              # breath glued to the word before: the dip between them, if a real one
                u, lv = glued_dip(tk, a, b0)
                if u is not None: pre = [u]; rec['tier'] = f'glued breath, dip {lv:.0f} dB'
            if pre: pre = [u for u in pre if tk.clear(u, pre[-1])]           # replaced stretches hold no sound
            if post: post = [u for u in post if tk.clear(post[0], u)]
            gap_after = b - b1; post_t = float(np.clip(gap_after, *(np.array(RULES['breath_post']) / 1000)))
            cut_after = bool(post) and abs(gap_after - post_t) > 0.01
            post_new = post_t if cut_after else gap_after
            if pre:
                fixed = (pre[0] - a) + (b0 - pre[-1]) + (b1 - b0) + post_new
                T = max(T, fixed + 0.015, (pre[0] - a) + (b0 - pre[-1]) + 0.015 + (b1 - b0) + post_new,
                        RULES['breath_pre_min'] / 1000 + (b1 - b0) + post_new)
                y = T - fixed
                if abs(T - d) < 0.02 and not cut_after: rec['new'] = rec['old']; recs.append(rec); continue
                B.o(B.pos, pre[0]); B.t(y); B.pos = pre[-1]
                rec['action'] = 'retimed, breath leads'
            else:
                if not cut_after: rec['new'] = rec['old']; rec['action'] = 'breath glued to the word before: untouched'; recs.append(rec); continue
                T = (b1 - a) + post_new; rec['action'] = 'breath glued to the word before: tail after breath shortened'
            if cut_after:
                x_t = post_t - (post[0] - b1) - (b - post[-1])
                B.o(B.pos, post[0]); B.t(x_t); B.pos = post[-1]
            B.o(B.pos, b); B.pos = b
            rec['new'] = round(T, 3); recs.append(rec); continue
        # no breath (or dropped)
        fixed = (c1 - a) + (b - c2)
        if abs(T - d) < 0.02 or (c1 == c2 and T <= d + 0.015):
            rec['new'] = rec['old']; recs.append(rec); continue
        tone_len = max(T - fixed, 0.015)
        B.o(B.pos, c1); B.t(tone_len); B.pos = c2; B.o(c2, b); B.pos = b
        rec['action'] = rec['action'] if rec['action'] != 'kept' else 'retimed'
        rec['new'] = round(fixed + tone_len, 3); recs.append(rec)
    end = len(x) / SR; moved = None
    if drop_tail_breath and tail_from is not None:
        F = tk.F
        br = [tk.trim((F['t'][i] - 0.0125, F['t'][j - 1] + 0.0125)) for i, j in runs(F['breathy'] & (F['t'] > tail_from), 12, 2)]
        sep = lambda z: z[0] >= tail_from + 0.03 or glued_dip(tk, tail_from, z[0])[1] < RULES['quiet_db']   # not the word's own tail
        br = [z for z in br if tk.is_breath(z, loose=True) and sep(z)][:1]
        cand = [u for u in tk.cuts(tail_from, end) if br and u < br[0][0]]
        tier = None
        if br and not cand:
            u, lv = glued_dip(tk, tail_from, br[0][0])
            if u is not None: cand = [u]; tier = f'glued breath, dip {lv:.0f} dB'
        if br and cand and cand[0] > B.pos + 0.02 and tk.clear(cand[0], end, skip=br[0]):
            b0, b1 = br[0]; moved = x[int((b0 - 0.01) * SR):int((b1 + 0.01) * SR)].copy()
            B.here = (tail_from, end, br[0]); B.o(B.pos, cand[0]); B.t(end - cand[0]); B.pos = end
            recs.append(dict(k=len(W) - 1, after=W[-1][0], before='$', kind='line end', t=round(b0, 3), old=round(end - tail_from, 3),
                             new=round(end - tail_from, 3), breath=True, synthetic=False, action='trailing breath removed'))
            if tier: recs[-1]['tier'] = tier
    B.o(B.pos, end)
    y, o_, n_, splices = B.render()
    src_lev = [tk.level(u) for pc in B.pcs if pc[0] == 'o' for u in (pc[1], pc[2]) if 0.01 < u < end - 0.01]
    return dict(y=y, o=o_, n=n_, recs=recs, pcs=B.pcs, moved=moved, head=head, tk=tk, splices=splices, src_lev=src_lev,
                carry_lost=carry is not None)


def glued_dip(tk, a, b0):
    """a breath that starts right on the end of a word: the quietest point between them, if it is a real dip (< -38 dB and
    3 dB under both edges of the search window). The one edit allowed in sound: word decay -> room tone, 10 ms."""
    t0, t1 = a - 0.015, b0 + 0.02
    u, lv = tk.dip(t0, t1)
    if u is None or lv > RULES['dip_max_db'] or lv > min(tk.level(t0), tk.level(t1)) - 3: return None, 0.0
    return u, lv


def map_words(W, o_, n_, lead):
    """old take times -> new line times: 1:1 inside original audio; inside a re-timed pause a word START keeps its distance to
    the onset after the pause, a word END its distance to the offset before it."""
    def mp(t, start):
        i = int(np.searchsorted(o_, t, side='right')) - 1
        if 0 <= i < len(o_) - 1 and abs((o_[i + 1] - o_[i]) - (n_[i + 1] - n_[i])) > 1e-4:
            return max(n_[i], n_[i + 1] - (o_[i + 1] - t)) if start else min(n_[i + 1], n_[i] + (t - o_[i]))
        return float(np.interp(t, o_, n_))
    out = []
    for w in W:
        s = mp(w[1], True); e = max(mp(w[2], False), s + 0.02)
        out.append([w[0], round(s + lead, 3), round(e + lead, 3)])
    return out


# ---------------------------------------------------------------- sources
def script_text(root):
    t = {}
    for f in sorted((root / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^(L\d+):\s*(.*)', l)
            if m: t[m.group(1)] = m.group(2).strip()
    return t


def norm(s): return re.sub(r"[^a-z0-9'-]", '', s.lower())


def lcs(a, b):
    n, m = len(a), len(b); d = np.zeros((n + 1, m + 1), int)
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            d[i, j] = d[i + 1, j + 1] + 1 if a[i] == b[j] else max(d[i + 1, j], d[i, j + 1])
    out, i, j = [], 0, 0
    while i < n and j < m:
        if a[i] == b[j]: out.append((i, j)); i += 1; j += 1
        elif d[i + 1, j] >= d[i, j + 1]: i += 1
        else: j += 1
    return out


def source(root, P, l, Wpre, out):
    """-> x (take to pace), W (its words), old (prepace words, the warp's old clock), pairs (old word i -> take word j),
    off (take time + off = prepace-take time, for audio anchors; None if the take is not the prepace take), note"""
    vo, lid = root / 'vo' / P, l['line']; sp = SOURCES.get((P, lid), {}); old = Wpre[lid]
    if 'take' in sp:
        name = sp['take']; stem = Path(name).stem
        cands = [out / 'prepace' / name, vo / 'prepace' / name]
        src = next((c for c in cands if c.exists()), None)
        if src is None:                                    # first run: the raw re-record is still vo/<P>/<fresh>
            fresh = vo / sp['fresh']; fw = vo / (Path(sp['fresh']).stem + '.words.json')
            Wf = json.load(open(fw))
            txt = script_text(root)[lid]
            assert len(Wf) >= len(txt.split()) - 2 and norm(Wf[-1][0]) == norm(txt.split()[-1]), f'{lid}: {fresh} is not the raw take'
            (out / 'prepace').mkdir(parents=True, exist_ok=True)
            shutil.copy2(fresh, out / 'prepace' / name); shutil.copy2(fw, out / 'prepace' / f'{stem}.words.json')
            src = out / 'prepace' / name
        W = json.load(open(src.parent / f'{stem}.words.json'))
        pairs = lcs([norm(w[0]) for w in old], [norm(w[0]) for w in W])
        return load(src), W, old, pairs, None, f'source {src.relative_to(root)} (re-record); warp old clock = prepace/{l["file"]}, {len(pairs)}/{len(W)} words matched'
    x = load(vo / 'prepace' / l['file']); W = old
    if 'drop_through' in sp:
        k = next(i for i, w in enumerate(W) if w[0] == sp['drop_through'])
        tk = Take(x); ps, _, _ = find_pauses(tk, W)
        p = next(p for p in ps if p['k'] == k)
        lo = p['breath'][0] - 0.005 if p['breath'] else p['b']
        c = [u for u in tk.cuts(p['a'], lo) if u <= p['b'] - 0.03]
        assert c, f'{lid}: no quiet point after "{sp["drop_through"]}"'
        cut = min(c, key=lambda u: abs(u - (lo - 0.10)))      # keep ~100 ms of the take's own room before the breath/onset
        e = int(0.010 * SR); x = x[int(round(cut * SR)):].copy(); x[:e] *= np.linspace(0, 1, e)
        W = [[w[0], round(w[1] - cut, 3), round(w[2] - cut, 3)] for w in W[k + 1:]]
        pairs = [(i + k + 1, i) for i in range(len(W))]
        return x, W, old, pairs, cut, f'first sentence (through "{sp["drop_through"]}") cut at {cut:.3f} s of prepace/{l["file"]}'
    return x, W, old, [(i, i) for i in range(len(W))], 0.0, ''


# ---------------------------------------------------------------- one Part
def acoustic(y):
    F = feats(y); s = np.where(F['speech'])[0]
    return (F['t'][s[0]] - 0.0125, len(y) / SR - F['t'][s[-1]] - 0.0125) if len(s) else (0.0, 0.0)


def part(root, P, out_root):
    vo = root / 'vo' / P; out = out_root / P; out.mkdir(parents=True, exist_ok=True)
    txt = script_text(root)
    cur = json.load(open(vo / 'lines.json')); L = cur['lines']; Wc = json.load(open(vo / 'words.json'))
    Wpre = json.load(open(vo / 'prepace' / 'words.json'))
    pre = {l['line']: l for l in json.load(open(vo / 'prepace' / 'lines.json'))['lines']}
    title = lambda lid: txt.get(lid, '').startswith('Part ')
    fixed = set(FIXED.get(P, set())) | {L[0]['line']}
    for i, l in enumerate(L):
        if title(l['line']):
            fixed.add(l['line'])
            if i + 1 < len(L): fixed.add(L[i + 1]['line'])
    nomove = NO_MOVE.get(P, set()) | {l['line'] for l in L if title(l['line']) or l['line'] in NO_PACE}
    lines, log = [], dict(part=P, lines=[])
    for i, l in enumerate(L):
        lid = l['line']
        if lid in NO_PACE or title(lid) or not Wpre.get(lid):
            y = load(vo / l['file']); d = len(y) / SR
            lines.append(dict(l=l, y=y, W=Wc.get(lid, []), copy=True, o=np.array([0.0, d]), n=np.array([0.0, d]), off=0.0,
                              pairs=[(j, j) for j in range(len(Wc.get(lid, [])))], old=Wc.get(lid, []), recs=[], moved=None,
                              splices=[], src_lev=[], note='copied as is', lead=0.0, head=None, carry_lost=False))
            continue
        x, W, old, pairs, off, note = source(root, P, l, Wpre, out)
        srcf = re.search(r'source (\S+)', note); srcf = srcf.group(1) if srcf else f'vo/{P}/prepace/{l["file"]}'
        nxt = L[i + 1]['line'] if i + 1 < len(L) else None
        r = repace_line(x, W, f'{P}{lid}', drop_tail_breath=True)
        r.update(l=l, W=None, Wt=W, copy=False, off=off, src=srcf, src_off=off or 0.0, pairs=pairs, old=old, note=note, lead=0.0,
                 move_ok=lid not in nomove and nxt is not None and nxt not in nomove)
        lines.append(r)
    # moved line-end breaths lead the next line if it has no breath of its own before its first word
    for i in range(1, len(lines)):
        prv, ln = lines[i - 1], lines[i]
        if prv['copy'] or prv.get('moved') is None or not prv.get('move_ok') or ln['copy']: continue
        F = ln['tk'].F; own = runs(F['breathy'] & (F['t'] < ln['head']), 12, 2)
        if own: prv['recs'][-1]['action'] += ' (next line has its own breath)'; continue
        mv = prv['moved']; y = ln['y']; i_on = int(max(ln['head'] - RULES['carried_post'] / 1000, 0) * SR)
        pad = max(0, len(mv) + int(0.01 * SR) - i_on)
        y = np.concatenate([np.zeros(pad), y]); i_on += pad
        y[i_on - len(mv):i_on] += mv * np.hanning(len(mv)) ** 0.25
        ln['y'], ln['lead'] = y, pad / SR; ln['splices'] = [s + pad / SR for s in ln['splices']]
        prv['recs'][-1]['action'] += ', moved to lead ' + ln['l']['line']
    for ln in lines:
        if not ln['copy']: ln['W'] = map_words(ln['Wt'], ln['o'], ln['n'], ln['lead']); ln['n'] = ln['n'] + ln['lead']
        ln['hd'], ln['tl'] = acoustic(ln['y'])
    # ---- layout: keep each acoustic onset where it is now, inside the paragraph-gap window
    cur_hd = {l['line']: acoustic(load(vo / l['file']))[0] for l in L}
    starts, rows = [], []
    for i, ln in enumerate(lines):
        lid = ln['l']['line']; want = ln['l']['start'] + cur_hd[lid] - ln['hd']
        if ln['copy']: want = ln['l']['start']
        lo, hi = -1e9, 1e9
        if i:
            pe = starts[-1] + len(lines[i - 1]['y']) / SR - lines[i - 1]['tl']
            g0, g1 = (np.array(RULES['para_gap']) + (RULES['turn_bonus'] if lid in TURNS else 0)) / 1000
            lo, hi = pe + g0 - ln['hd'], pe + g1 - ln['hd']
            lo = max(lo, starts[-1] + len(lines[i - 1]['y']) / SR + 0.05)   # files never overlap
        s = want if lid in fixed else float(np.clip(want, lo, max(lo, hi)))
        if lid in fixed and i and s < starts[-1] + len(lines[i - 1]['y']) / SR:
            print(f'  !! {P} {lid}: fixed start overlaps the previous line')
        starts.append(round(s, 3))
        pe_gap = None if not i else round(s + ln['hd'] - (starts[-2] + len(lines[i - 1]['y']) / SR - lines[i - 1]['tl']), 3)
        rows.append(dict(line=lid, cur_start=ln['l']['start'], new_start=starts[-1], shift=round(starts[-1] - ln['l']['start'], 3),
                         cur_dur=ln['l']['dur'], new_dur=round(len(ln['y']) / SR, 3), acoustic_gap_before=pe_gap,
                         fixed=lid in fixed, lead_breath=round(ln['lead'], 3) or None))
    # ---- write
    newL = json.loads(json.dumps(cur)); newW = {}
    for nl, ln, s in zip(newL['lines'], lines, starts):
        nl['start'], nl['dur'] = s, round(len(ln['y']) / SR, 3)
        if ln['copy']: shutil.copy2(vo / nl['file'], out / nl['file'])
        else: save(out / nl['file'], ln['y'])
        nl['dur'] = round(probe(out / nl['file']), 3)          # as vo_layout.py / pace_all.py: the file's ffprobe duration
        newW[nl['line']] = ln['W']
        pl = vo / (Path(nl['file']).stem + '.words.json')
        if ln['copy']:
            if pl.exists(): shutil.copy2(pl, out / pl.name)
        elif pl.exists() or (vo / 'prepace' / pl.name).exists():
            (out / pl.name).write_text(json.dumps(ln['W'], separators=(',', ':')), encoding='utf-8')
    newL['note'] = (cur.get('note', '') + ' | 14 Dec re-paced (tools/vo/pace2.py): acoustic pauses from prepace/ (sentence 450-750 ms,'
                    ' +150 after a number, cap 900; clause 200-420; line gap 1.1-1.5 s, +0.5 at turns), breaths lead, 10 ms'
                    ' crossfades, room tone; P1 L19 = 14 Dec take (prepace/L19_d2.mp3); P3 L83 first sentence cut.')
    json.dump(newL, open(out / 'lines.json', 'w'), indent=1, ensure_ascii=False)
    json.dump(newW, open(out / 'words.json', 'w'), ensure_ascii=False)
    # ---- warp from the PREPACE clock (vo/<P>/prepace/lines.json + prepace takes), as pace_all.py
    pts = [(0.0, 0.0)]
    for ln, s in zip(lines, starts):
        lid = ln['l']['line']; pl = pre.get(lid, ln['l']); p0 = pl['start']
        pts += [(p0, s + ln['lead']), (p0 + pl['dur'], s + len(ln['y']) / SR)]     # a moved-in lead breath sits before p0
        if ln['off'] is not None:
            for o, n in zip(ln['o'], ln['n']): pts.append((p0 + o + ln['off'], s + n))
        for i, j in ln['pairs']:
            a, b = ln['old'][i], ln['W'][j]
            pts += [(p0 + a[1], s + b[1]), (p0 + a[2], s + b[2])]
    pts = sorted(set((round(a, 3), round(b, 3)) for a, b in pts)); mono = [pts[0]]
    for a, b in pts[1:]:
        if a > mono[-1][0] and b >= mono[-1][1]: mono.append((a, b))
    json.dump([list(p) for p in mono], open(out / 'warp.json', 'w'))
    for ln, row in zip(lines, rows):
        tl = [pc for pc in (ln['tk'].pcs if False else ln.get('pcs', [])) if pc[0] == 't']
        row.update(tone_local=sum(1 for pc in tl if pc[2] is not None), tone_take=sum(1 for pc in tl if pc[2] is None), src=ln.get('src'), src_off=ln.get('src_off'), note=ln['note'], anchors=[[round(float(a), 4), round(float(b), 4)] for a, b in zip(ln['o'], ln['n'])], pauses=ln['recs'], splices=ln['splices'], src_cut_levels_db=[round(v, 1) for v in ln['src_lev']],
                   carry_lost=ln.get('carry_lost', False))
        log['lines'].append(row)
    log['warp_points'] = len(mono); log['warp_dropped'] = len(pts) - len(mono)
    json.dump(log, open(out / 'pace2_log.json', 'w'), indent=1, ensure_ascii=False)
    cur_end = L[-1]['start'] + L[-1]['dur']; new_end = starts[-1] + len(lines[-1]['y']) / SR
    ms = max(rows, key=lambda r: abs(r['shift']))
    print(f'{P}: end {cur_end:.2f} -> {new_end:.2f} s ({new_end - cur_end:+.2f}); max line-start shift {ms["shift"]:+.3f} s ({ms["line"]}); '
          f'{sum(len(ln["splices"]) for ln in lines)} splices; warp {len(mono)} pts ({len(pts) - len(mono)} dropped)', flush=True)
    return rows


if __name__ == '__main__':
    root = Path(sys.argv[1]).resolve(); args = sys.argv[2:]
    out_root = root / (args[args.index('--out') + 1] if '--out' in args else 'vo_staging')
    assert out_root.resolve() != (root / 'vo').resolve(), 'pace2 never writes into vo/'
    ps = [a for a in args if re.fullmatch(r'P[1-7]', a)] or (PARTS if 'all' in args else [])
    if not ps: sys.exit(__doc__)
    for P in ps: part(root, P, out_root)
