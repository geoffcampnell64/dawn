import sys, re
sys.argv = sys.argv[:1] + sys.argv[1:]
from timing import SECTIONS
def norm(s): return re.sub(r"[^a-z0-9']", '', s.lower())
def show(sec, line, a, b):
    for k, ws in SECTIONS[sec][0]:
        if k == line:
            print(sec, line, ' '.join(f'{w}[{s:.2f}-{e:.2f}]' for w, s, e in ws if a <= s <= b))
def around(sec, t, span=3):
    for k, ws in SECTIONS[sec][0]:
        sel = [f'{w}[{s:.2f}-{e:.2f}]' for w, s, e in ws if t - span <= s <= t + span]
        if sel: print(sec, k, ' '.join(sel))
for arg in sys.argv[1:]:
    p = arg.split(':')
    if p[0] == 'at': around(p[1], float(p[2]), float(p[3]) if len(p) > 3 else 3)
    else: show(p[0], p[1], float(p[2]), float(p[3]))
