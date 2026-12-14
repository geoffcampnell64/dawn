import json, csv, sys, importlib.util
import numpy as np
from common import *
spec = importlib.util.spec_from_file_location('rp', str(ROOT / 'review/vo_audit/repace_proto.py')); rp = importlib.util.module_from_spec(spec); spec.loader.exec_module(rp)
P = 'P2'; EV = list(csv.DictReader(open('events.csv')))
cur = json.load(open(ROOT/'vo'/P/'lines.json'))['lines']; Wc = json.load(open(ROOT/'vo'/P/'words.json'))
pd = ROOT/'review/vo_audit'/f'{P}_proto'; pro = json.load(open(pd/'lines.json'))['lines']; Wp = json.load(open(pd/'words.json'))
lay = {r['line']: r for r in json.load(open(ROOT/'review/vo_audit'/f'{P}_proto_layout.json'))['rows']}
def meas(x, W):
    ps, head, tail, F = rp.analyse(x.astype(np.float64), W)
    out = {'sentence': [], 'clause': [], 'none': []}; br_tr = 0
    for p in ps:
        out[rp.punct(W[p['k']][0])].append(p['b'] - p['a'])
        if p['breath'] and (p['b'] - p['breath'][1]) > 0.2: br_tr += 1
    return out, br_tr
print('| line | stutter events now -> proto | trailing breaths now -> proto | sentence pause median/max now (ms) | proto | clause median now -> proto (ms) | mid-phrase >250 ms now -> proto | line start shift (C) s | max word shift C / A (s) |')
print('|---|---|---|---|---|---|---|---|---|')
T = np.zeros(5); allA = {'sentence': [], 'clause': []}; allB = {'sentence': [], 'clause': []}
for lc, lp in zip(cur, pro):
    lid = lc['line']
    st = sum(1 for e in EV if e['part']==P and e['line']==lid and e['type'].startswith(('stutter','breath split','mid-name')))
    trn = sum(1 for e in EV if e['part']==P and e['line']==lid and e['type'].startswith('trailing breath'))
    a, ta = meas(load(ROOT/'vo'/P/lc['file']), Wc[lid]); b, tb = meas(load(pd/lp['file']), Wp[lid])
    for k in allA: allA[k] += a[k]; allB[k] += b[k]
    f = lambda v: f"{int(np.median(v)*1000)}/{int(max(v)*1000)}" if v else '-'
    g = lambda v: f"{int(np.median(v)*1000)}" if v else '-'
    mpa = sum(1 for v in a['none'] if v > 0.25); mpb = sum(1 for v in b['none'] if v > 0.25)
    r = lay[lid]
    print(f"| {lid} | {st} -> 0 | {max(trn, ta)} -> {tb} | {f(a['sentence'])} | {f(b['sentence'])} | {g(a['clause'])} -> {g(b['clause'])} | {mpa} -> {mpb} | {r['C_shift']:+.2f} | {r['C_max_word_shift']:.2f} / {r['A_max_word_shift']:.2f} |")
    T += [st, max(trn, ta), tb, mpa, mpb]
print(f"| **P2** | {int(T[0])} -> 0 | {int(T[1])} -> {int(T[2])} | | | | {int(T[3])} -> {int(T[4])} | | |")
for k in allA:
    x, y = np.array(allA[k]) * 1000, np.array(allB[k]) * 1000
    print(f"\n{k}: now n={len(x)} median {np.median(x):.0f} p10 {np.percentile(x,10):.0f} p90 {np.percentile(x,90):.0f} max {x.max():.0f} | proto n={len(y)} median {np.median(y):.0f} p10 {np.percentile(y,10):.0f} p90 {np.percentile(y,90):.0f} max {y.max():.0f}")
