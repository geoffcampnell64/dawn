"""Section-local line and word timings for the music spotting map (read-only)."""
import json, bisect
R = '/home/user/Dawn/'; FPS = 24
def LJ(p, sub=''): return {l['line']: l for l in json.load(open(R + f'vo/{p}/{sub}lines.json'))['lines']}
def WJ(p): return json.load(open(R + f'vo/{p}/words.json'))
# ---- Section A (replicates the render job's check / warpA.ts)
W1 = json.load(open(R + 'vo/P1/warp.json')); X = [p[0] for p in W1]; Y = [p[1] for p in W1]
def w1(t):
    if t <= X[0]: return Y[0] + t - X[0]
    if t >= X[-1]: return Y[-1] + t - X[-1]
    i = min(bisect.bisect_right(X, t) - 1, len(X) - 2); return Y[i] + (t - X[i]) / ((X[i + 1] - X[i]) or 1) * (Y[i + 1] - Y[i])
O = LJ('P1', 'prepace/'); N = LJ('P1'); nw = WJ('P1')
tl = json.load(open(R + 'motion/src/sectionA/timeline.json'))
au = {a['src']: a for a in tl['audio'] if not a.get('to')}
au5a = next(a for a in tl['audio'] if a.get('to'))
split = round((w1(O['L5']['start'] + 573 / FPS) - N['L5']['start']) * FPS) / FPS
a03 = next(s['at'] for s in tl['shots'] if s['src'] == 'A03-cubezone')
seg = {'L5b': (au['vo/L05v4.mp3']['at'], O['L5']['dur'] - 573 / FPS, au5a['at'] + split + 29 / FPS, N['L5']['dur'] - split)}
seg['L7'] = (au['vo/L07.mp3']['at'], O['L7']['dur'], a03 - 0.91 + nw['L5'][-1][2] + 63 / FPS, N['L7']['dur'])
prev = 'L7'
for k, f in [('L9', 'vo/L09v3.mp3'), ('L11', 'vo/L11.mp3'), ('L13', 'vo/L13v3.mp3')]:
    ps0, plen, pn0, pnlen = seg[prev]
    gap = max(au[f]['at'] - (ps0 + plen), N[k]['start'] - N[prev]['start'] - N[prev]['dur'])
    seg[k] = (au[f]['at'], O[k]['dur'], pn0 + pnlen + gap, N[k]['dur']); prev = k
def secA():
    out = []
    l3 = au['vo/L03v2.mp3']['at']
    out.append(('L3', [(w, l3 + a, l3 + b) for w, a, b in nw['L3']]))   # NB Section A plays its own L3 take (L03v2); paced words used as proxy
    ws = []
    for w, a, b in nw['L5']:
        if a < split: ws.append((w, au5a['at'] + a, au5a['at'] + b))
        else: ws.append((w, seg['L5b'][2] + a - split, seg['L5b'][2] + b - split))
    out.append(('L5', ws))
    for k in ['L7', 'L9', 'L11', 'L13']:
        n0 = seg[k][2]; out.append((k, [(w, n0 + a, n0 + b) for w, a, b in nw[k]]))
    return out
def plain(p, lines, t0):
    L = LJ(p); W = WJ(p); out = []
    for k in lines:
        s = L[k]['start'] - t0; out.append((k, [(w, s + a, s + b) for w, a, b in W[k]]))
    return out
P1 = LJ('P1'); P2 = LJ('P2'); P3 = LJ('P3')
def last_end(p): l = json.load(open(R + f'vo/{p}/lines.json'))['lines'][-1]; return round((l['start'] + l['dur'] + 2) * 24) / 24
SECTIONS = {
 'SECTION-A': (secA(), 166.875),
 'SECTION-B': (plain('P1', ['L19', 'L23', 'L25', 'L27'], P1['L19']['start']), 128.125),
 'SECTION-C': (plain('P1', ['L29', 'L31', 'L33', 'L35'], P1['L29']['start']), 110.708),
 'P2A': (plain('P2', ['L37', 'L39', 'L41', 'L43', 'L45', 'L46'], 0.0), int(P2['L47']['start'] * 24 + 0.5) / 24),
 'P2B': (plain('P2', ['L47', 'L49', 'L51', 'L53', 'L55', 'L57', 'L59', 'L61'], P2['L47']['start']), int((P2['L61']['start'] + P2['L61']['dur'] - P2['L47']['start'] + 2.0) * 24 + 0.5) / 24),
 'P3A': (plain('P3', ['L63', 'L65', 'L67', 'L69', 'L71', 'L73'], 0.0), round(P3['L75']['start'] * 24) / 24),
 'P3B': (plain('P3', ['L75', 'L77', 'L79', 'L81', 'L83', 'L85', 'L87', 'L88'], P3['L75']['start']), 284.833),
 'P4': (plain('P4', list(LJ('P4')), 0.0), last_end('P4')),
 'P5': (plain('P5', list(LJ('P5')), 0.0), last_end('P5')),
 'P6': (plain('P6', list(LJ('P6')), 0.0), last_end('P6')),
 'P7': (plain('P7', list(LJ('P7')), 0.0), last_end('P7')),
}
if __name__ == '__main__':
    import sys
    print('split', split, 'L13 ends', round(seg['L13'][2] + seg['L13'][3], 3))
    for s, (ls, D) in SECTIONS.items():
        print(f'== {s} len {D:.3f}')
        pe = 0
        for k, ws in ls:
            print(f'  {k:5s} {ws[0][1]:8.2f} {ws[-1][2]:8.2f}  gap_before {ws[0][1]-pe:5.2f}  | {" ".join(w for w,_,_ in ws[:5])} ... {" ".join(w for w,_,_ in ws[-4:])}')
            pe = ws[-1][2]
        print(f'  tail {D-pe:.2f}')
