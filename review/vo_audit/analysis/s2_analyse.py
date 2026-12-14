"""Per-cut, per-breath and per-pause analysis of every paced VO line (read-only)."""
import json, re
import numpy as np
from common import *
txt = script_text()
CUTS, BREATHS, PAUSES, LINES = [], [], [], []

def lev_at(Fl, Ft, t):  # HP level (10 ms) at time t from a fine envelope
    i = int(np.clip(np.searchsorted(Ft, t), 0, len(Ft) - 1)); return float(Fl[i])

def punct(w):
    w = w.rstrip('"”’\')')
    if re.search(r'[.?!]$', w): return 'sentence'
    if re.search(r'[,;:]$', w) or w.endswith('—') or w.endswith('-'): return 'clause'
    return 'none'

for P in PARTS:
    vo = ROOT / 'vo' / P; bk = vo / 'prepace'
    L = json.load(open(vo / 'lines.json'))['lines']; Wn = json.load(open(vo / 'words.json')); Wo = json.load(open(bk / 'words.json'))
    for li, l in enumerate(L):
        lid = l['line']; xo = load(bk / l['file']); xp = load(vo / l['file'])
        # ---------- cuts (in the original) ----------
        Fo = feats2(xo, win=0.010, hop=0.0025); Fo25 = feats2(xo); smo = speech_mask(Fo25); bro, _ = find_breaths(xo, Fo25)
        cuts = pace_cuts(Wo[lid]) if (paced(P, lid, txt) and Wo.get(lid)) else []
        shift = 0.0
        for k, c, a, g in cuts:
            w, nx = Wo[lid][k], Wo[lid][k + 1]
            lc = lev_at(Fo['lev'], Fo['t'], c)
            win = (Fo['t'] >= w[2] - 0.10) & (Fo['t'] <= nx[1] + 0.10)
            tt, ll = Fo['t'][win], Fo['lev'][win]
            iv = int(np.argmin(ll)); tv, lv = float(tt[iv]), float(ll[iv])
            # quiet stretch (< -50 dB HP) around the valley
            q = ll < -50; qr = [(tt[i], tt[j - 1]) for i, j in runs(q, 1, 1)]
            qlen = max([b - a_ for a_, b in qr], default=0.0)
            after = np.where((tt > tv) & (ll > -36))[0]; on = float(tt[after[0]]) if len(after) else float(nx[1])
            before = np.where((tt < tv) & (ll > -36))[0]; off = float(tt[before[-1]]) if len(before) else float(tt[0])
            snd = np.where((tt > tv) & (ll > max(lv + 20, -55)))[0]; snd_on = float(tt[snd[0]]) if len(snd) else on
            br = [b for b in bro if b['t1'] > off - 0.02 and b['t0'] < on + 0.02]
            inbr = any(b['t0'] - 0.01 <= c <= b['t1'] + 0.01 for b in br)
            if c > on + 0.005: kind = 'clipped next-word onset'
            elif c < off - 0.005: kind = 'clipped word tail'
            elif inbr: kind = 'cut through breath'
            elif lc > -50: kind = 'cut in low-level sound'
            else: kind = 'clean'
            frag = round(max(0.0, c - on), 3)
            ib = np.where((Fo25['t'] < tv) & (Fo25['t'] > tv - 2.0) & smo)[0]; off2 = float(Fo25['t'][ib[-1]] + 0.0125) if len(ib) else tv
            ia = np.where((Fo25['t'] > tv) & (Fo25['t'] < tv + 2.0) & smo)[0]; on2 = float(Fo25['t'][ia[0]] - 0.0125) if len(ia) else tv
            orig_pause = on2 - off2
            brpos = ''
            for b in br:
                if b['t1'] <= c + 0.01: brpos = 'breath before cut (trailing)'
                elif b['t0'] >= c - 0.01: brpos = brpos or 'breath after cut (leading)'
                else: brpos = 'breath split by cut'
            CUTS.append(dict(P=P, line=lid, k=k, word=w[0], next=nx[0], w_end=w[2], n_start=nx[1], gap_align=round(g, 3), cut=round(c, 3),
                             add=round(a, 3), lev_cut=round(lc, 1), valley_t=round(tv, 3), valley_db=round(lv, 1), quiet_ms=round(qlen * 1000),
                             ac_off=round(off, 3), ac_on=round(on, 3), snd_on=round(snd_on, 3), ac_gap=round(on - off, 3), frag=frag, orig_pause=round(orig_pause, 3), paced_pause=round(orig_pause + a, 3), ac_off2=round(off2, 3), kind=kind, breath=brpos,
                             paced_t=round(c + shift, 3), part_t=round(l['start'] + c + shift, 3)))
            shift += a
        # ---------- breaths in the paced file (as heard) ----------
        F = feats2(xp); sm0 = speech_mask(F); ev, _ = find_breaths(xp, F)
        sm = np.zeros_like(sm0)
        for i_, j_ in runs(sm0, 1, 1):
            if j_ - i_ >= 8: sm[i_:j_] = True      # real speech: runs >= 80 ms (onset fragments and clicks do not count)
        frs = [(float(F['t'][i_]), float(F['t'][j_ - 1])) for i_, j_ in runs(sm0, 1, 1) if j_ - i_ < 8]
        W = Wn[lid]
        for e in ev:
            aft = F['t'][(F['t'] > e['t1']) & sm]; bef = F['t'][(F['t'] < e['t0']) & sm]
            ga = float(aft[0] - e['t1']) if len(aft) else 9.0; gb = float(e['t0'] - bef[-1]) if len(bef) else 9.0
            mid = (e['t0'] + e['t1']) / 2
            prv = [w for w in W if w[1] < mid]; nxt = [w for w in W if w[1] >= mid]
            # word the breath sits inside (alignment), if any
            pw = prv[-1] if prv else None
            bt = punct(pw[0]) if pw else 'line start'
            if not nxt: bt = 'line end'
            cls = 'leading' if ga <= 0.20 else ('trailing' if gb <= ga else 'isolated')
            BREATHS.append(dict(P=P, line=lid, t0=round(e['t0'], 3), t1=round(e['t1'], 3), dur=round(e['t1'] - e['t0'], 3), lev=round(e['lev'], 1),
                                gap_before=round(gb, 3), gap_after=round(ga, 3), prev=pw[0] if pw else '^', next=nxt[0][0] if nxt else '$',
                                boundary=bt, cls=cls, part_t=round(l['start'] + e['t0'], 3)))
        # ---------- pauses in the paced file (non-speech runs >= 40 ms; breath counts as pause) ----------
        ns = ~sm; pr = [(float(F['t'][i] - 0.005), float(F['t'][j - 1] + 0.005)) for i, j in runs(ns, 4, 0)]
        sp = [i for i in range(len(F['t'])) if sm[i]]
        head = float(F['t'][sp[0]] - 0.0125) if sp else 0; tail = float(len(xp) / SR - F['t'][sp[-1]] - 0.0125) if sp else 0
        LINES.append(dict(P=P, line=lid, start=l['start'], dur=l['dur'], head=round(head, 3), tail=round(tail, 3),
                          words=len(W), rate=round(len(W) / max(1e-3, (W[-1][2] - W[0][1])), 2) if W else 0))
        pcut = [cc['paced_t'] for cc in CUTS if cc['P'] == P and cc['line'] == lid]
        for a_, b_ in pr:
            if a_ < head + 0.02 or b_ > len(xp) / SR - tail - 0.02: continue
            qq = (F['t'] >= a_) & (F['t'] <= b_) & (F['lev'] < -50)
            if qq.sum() < 3 and not any(e['t0'] >= a_ - 0.02 and e['t1'] <= b_ + 0.02 for e in ev): continue
            cand = [k for k in range(1, len(W)) if W[k - 1][1] < a_ + 0.10]
            if not cand: continue
            ov = lambda k: min(b_, W[k][1] + 0.05) - max(a_, W[k - 1][2] - 0.05)
            j_ = max(range(1, len(W)), key=ov)
            if ov(j_) <= 0: j_ = min(cand, key=lambda k: abs(W[k][1] - b_))
            bk_ = j_ - 1; best = round(W[j_][1] - b_, 3)
            bt = punct(W[bk_][0])
            # phrase length after the pause (words to next punctuation)
            n = 0
            for w in W[bk_ + 1:]:
                n += 1
                if punct(w[0]) != 'none': break
            hasbr = any(e['t0'] >= a_ - 0.02 and e['t1'] <= b_ + 0.02 for e in ev)
            PAUSES.append(dict(P=P, line=lid, t0=round(a_, 3), dur=round(b_ - a_, 3), after=W[bk_][0], before=W[bk_ + 1][0], boundary=bt,
                               next_phrase_words=n, breath=hasbr, pace_cut=any(a_ - 0.05 <= c <= b_ + 0.05 for c in pcut), frags=sum(1 for f0, f1 in frs if a_ <= f0 and f1 <= b_),
                               part_t=round(l['start'] + a_, 3), dist=round(best, 3)))
    print(P, 'done', flush=True)
json.dump(dict(cuts=CUTS, breaths=BREATHS, pauses=PAUSES, lines=LINES), open(S / 'analysis.json', 'w'))
from collections import Counter
print(Counter(c['kind'] for c in CUTS)); print(Counter(c['breath'] for c in CUTS))
print(Counter((b['cls'], b['boundary']) for b in BREATHS))
