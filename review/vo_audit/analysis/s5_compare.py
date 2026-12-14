import json, sys
import numpy as np
from common import *
P = sys.argv[1]
cur = json.load(open(ROOT / 'vo' / P / 'lines.json'))['lines']; Wc = json.load(open(ROOT / 'vo' / P / 'words.json'))
pd = ROOT / 'review/vo_audit' / f'{P}_proto'; pro = json.load(open(pd / 'lines.json'))['lines']; Wp = json.load(open(pd / 'words.json'))
def stats(x, W):
    F = feats2(x); sm0 = speech_mask(F); ev, _ = find_breaths(x, F)
    sm = np.zeros_like(sm0); frag = 0
    rr = runs(sm0, 1, 1)
    for k, (i, j) in enumerate(rr):
        if j - i >= 8: sm[i:j] = True
    for k, (i, j) in enumerate(rr):     # isolated short sound bursts with >= 150 ms non-speech after them
        if j - i < 8 and F['lev'][i:j].max() > -40:
            nxt = [a for a, b in rr if a >= j and b - a >= 8]
            if nxt and (nxt[0] - j) * 0.01 >= 0.15: frag += 1
    tr = ld = 0; brs = []
    for e in ev:
        aft = F['t'][(F['t'] > e['t1']) & sm]; bef = F['t'][(F['t'] < e['t0']) & sm]
        ga = float(aft[0] - e['t1']) if len(aft) else 9.0; gb = float(e['t0'] - bef[-1]) if len(bef) else 9.0
        if ga > 0.2 and gb < ga: tr += 1; brs.append(round(e['t0'], 2))
        elif ga <= 0.2: ld += 1
    # step discontinuities: |x[n]-x[n-1]| > 0.05 where the local level is low (in pauses)
    d = np.abs(np.diff(x)); env = np.convolve(np.abs(x), np.ones(441) / 441, 'same')
    clicks = int(((d > 0.02) & (env[1:] < 0.01)).sum())
    return frag, tr, ld, clicks, brs
tot = np.zeros(4, int); totp = np.zeros(4, int)
for lc, lp in zip(cur, pro):
    a = stats(load(ROOT / 'vo' / P / lc['file']), Wc[lc['line']]); b = stats(load(pd / lp['file']), Wp[lp['line']])
    tot += a[:4]; totp += b[:4]
    print(lc['line'], 'current frag/trail/lead/clicks', a[:4], ' proto', b[:4], 'proto trailing at', b[4])
print('TOTAL current', tot, 'proto', totp)
