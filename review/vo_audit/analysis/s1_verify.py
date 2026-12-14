import json, sys
import numpy as np
from common import *
txt = script_text()
rows = []
for P in PARTS:
    vo = ROOT / 'vo' / P; bk = vo / 'prepace'
    L = json.load(open(vo / 'lines.json'))['lines']; Lo = {l['line']: l for l in json.load(open(bk / 'lines.json'))['lines']}
    W = json.load(open(vo / 'words.json')); Wo = json.load(open(bk / 'words.json'))
    for l in L:
        lid = l['line']; f = l['file']
        x = load(vo / f); xo = load(bk / f) if (bk / f).exists() else None
        cuts = pace_cuts(Wo.get(lid, [])) if (paced(P, lid, txt) and Wo.get(lid)) else []
        exp = (len(xo) / SR + sum(c[2] for c in cuts)) if xo is not None else None
        # check reconstruction: build expected from xo and compare correlation
        cc = None
        if xo is not None:
            pieces, prev = [], 0
            for k, c, a, g in cuts:
                i = int(round(c * SR)); pieces += [xo[prev:i], np.zeros(int(round(a * SR)), np.float32)]; prev = i
            pieces.append(xo[prev:]); y = np.concatenate(pieces)
            n = min(len(y), len(x)); cc = float(np.dot(y[:n], x[:n]) / np.sqrt(np.dot(y[:n], y[:n]) * np.dot(x[:n], x[:n]) + 1e-12))
        nf = np.percentile(rms_db(xo if xo is not None else x), 5)
        rows.append(dict(P=P, line=lid, file=f, start=l['start'], dur=l['dur'], real=len(x) / SR, pre=None if xo is None else len(xo) / SR,
                         exp=exp, ncuts=len(cuts), add=sum(c[2] for c in cuts), corr=cc, floor_db=float(nf), Lo_start=Lo.get(lid, {}).get('start')))
        r = rows[-1]
        print(f"{P} {lid:5} {f:12} start {r['start']:8.3f} (pre {r['Lo_start']}) dur {r['dur']:7.3f} real {r['real']:7.3f} pre {r['pre'] or 0:7.3f} exp {r['exp'] or 0:7.3f} cuts {r['ncuts']:2} corr {cc if cc is None else round(cc,3)} floor {nf:6.1f}")
json.dump(rows, open(S / 'lines_meta.json', 'w'), indent=0)
