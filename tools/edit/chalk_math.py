"""Hand-printed chalk mathematics as SVG strokes (for the A02 blackboard), from the Hershey single-stroke fonts.
A tiny layout engine (runs, superscripts, fractions, big operators with limits, roots, a box) with per-glyph jitter
(tilt, size, baseline drift, wobbly strokes) so it reads as written by hand, not typeset.
Needs: pip install Hershey-Fonts
Usage: python3 tools/edit/chalk_math.py OUT.svg"""
import math, random, sys
from HersheyFonts import HersheyFonts

random.seed(11)
_F = {}
def font(name):
    if name not in _F:
        f = HersheyFonts(); f.load_default_font(name); f.normalize_rendering(100); _F[name] = f
    return _F[name]

class Box:  # polylines in local coords (x right, y up, baseline y=0), width, ascent, descent
    def __init__(s, lines, w, a, d): s.lines, s.w, s.a, s.d = lines, w, a, d
    def moved(s, dx, dy): return [[(x + dx, y + dy) for x, y in pl] for pl in s.lines]

def glyph(fname, ch, size):
    f = font(fname); segs = list(f.lines_for_text(ch)); k = size / 100
    # join segments into polylines
    pls = []
    for (a, b) in segs:
        a = (a[0] * k, a[1] * k); b = (b[0] * k, b[1] * k)
        if pls and abs(pls[-1][-1][0] - a[0]) < 1e-6 and abs(pls[-1][-1][1] - a[1]) < 1e-6: pls[-1].append(b)
        else: pls.append([a, b])
    if not pls: return Box([], size * 0.45, 0, 0)
    xs = [x for pl in pls for x, _ in pl]; ys = [y for pl in pls for _, y in pl]
    x0 = min(xs); pls = [[(x - x0, y) for x, y in pl] for pl in pls]
    # hand: tilt, size and baseline drift
    th = math.radians(random.uniform(-3.5, 3.5)); sc = random.uniform(0.94, 1.07); dy = random.uniform(-0.035, 0.035) * size
    c, s_ = math.cos(th), math.sin(th)
    pls = [[(sc * (x * c - y * s_), sc * (x * s_ + y * c) + dy) for x, y in pl] for pl in pls]
    w = max(xs) - x0
    return Box(pls, w * sc, max(ys) * sc + dy, -min(0, min(ys)) * sc)

def T(text, size, fname='futural', gap=0.16):
    """a run of characters; ' ' = a space"""
    out, x, a, d = [], 0, 0, 0
    for ch in text:
        if ch == ' ': x += size * 0.42; continue
        g = glyph(fname, ch, size); out += g.moved(x, 0); x += g.w + size * gap * random.uniform(0.8, 1.25)
        a, d = max(a, g.a), max(d, g.d)
    return Box(out, max(0, x - size * gap * 0.3), a, d)          # keep a little of the trailing gap, as a hand does

def H(*boxes, gap=0):
    out, x, a, d = [], 0, 0, 0
    for b in boxes:
        out += b.moved(x, 0); x += b.w + gap; a, d = max(a, b.a), max(d, b.d)
    return Box(out, x - gap, a, d)

def Sp(w): return Box([], w, 0, 0)
def line(x0, y0, x1, y1, n=6):
    return [(x0 + (x1 - x0) * i / n + random.uniform(-1, 1), y0 + (y1 - y0) * i / n + random.uniform(-1.2, 1.2)) for i in range(n + 1)]
def Sup(base, sup, raise_=0.62):
    r = base.a * raise_ if base.a else 30
    g = 10
    return Box(base.lines + sup.moved(base.w + g, r), base.w + g + sup.w + 6, max(base.a, r + sup.a), base.d)
def Frac(num, den, size):
    w = max(num.w, den.w) + size * 0.3; ym = size * 0.32
    out = num.moved((w - num.w) / 2, ym + size * 0.16 + num.d) + den.moved((w - den.w) / 2, ym - size * 0.16 - den.a)
    out.append(line(0, ym, w, ym))
    return Box(out, w, ym + size * 0.16 + num.d + num.a, -(ym - size * 0.16 - den.a - den.d))
def Big(sym, lo, hi, size):
    s = glyph('mathlow', sym, size * 1.7); y = size * 0.3 - (s.a - s.d) / 2      # centre on the maths axis
    w = max(s.w, lo.w if lo else 0, hi.w if hi else 0)
    out = Box(s.lines, s.w, 0, 0).moved((w - s.w) / 2, y - 0)
    a, d = y + s.a, -(y - s.d)
    if hi: out += hi.moved((w - hi.w) / 2, a + size * 0.12 + hi.d); a += size * 0.12 + hi.d + hi.a
    if lo: out += lo.moved((w - lo.w) / 2, -d - size * 0.12 - lo.a); d += size * 0.12 + lo.a + lo.d
    return Box(out, w, a, d)
def Sqrt(x, size):
    out = x.moved(size * 0.55, 0); top = x.a + size * 0.18
    out.append(line(0, size * 0.25, size * 0.18, size * 0.33, 2) + line(size * 0.18, size * 0.33, size * 0.36, -x.d - size * 0.05, 3)[1:]
               + line(size * 0.36, -x.d - size * 0.05, size * 0.5, top, 5)[1:] + line(size * 0.5, top, size * 0.55 + x.w + size * 0.08, top, 8)[1:])
    return Box(out, size * 0.55 + x.w + size * 0.1, top + 4, x.d + size * 0.05)
def Paren(x, size, l='(', r=')'):
    L, R = glyph('futural', l, size * 1.1), glyph('futural', r, size * 1.1)
    return H(Sp(size * 0.06), L, Sp(size * 0.14), x, Sp(size * 0.14), R, Sp(size * 0.06))
def Implies(size):
    y = size * 0.32; w = size * 1.1
    return Box([line(0, y + size * 0.1, w, y + size * 0.1), line(0, y - size * 0.1, w, y - size * 0.1),
                line(w - size * 0.3, y + size * 0.3, w + size * 0.02, y, 3) + line(w + size * 0.02, y, w - size * 0.3, y - size * 0.3, 3)[1:]],
               w, y + size * 0.3, 0)
def Boxed(x, size):
    p = size * 0.35; x0, x1, y0, y1 = -p, x.w + p, -x.d - p, x.a + p
    out = x.lines + [line(x0, y0, x1, y0, 14), line(x1, y0, x1, y1, 5), line(x1, y1, x0, y1, 14), line(x0, y1, x0, y0 - 6, 5)]
    return Box([[(a + p, b) for a, b in pl] for pl in out], x.w + 2 * p, x.a + p, x.d + p)

G = lambda t, s: T(t, s, 'greek')          # greek: z=zeta x=xi r=rho y=psi p=pi G=Gamma
def half(s): return H(Sp(s * .08), Frac(T('1', s * 0.62), T('2', s * 0.62), s * 0.62), Sp(s * .08))

def formulas(S):
    s = S
    zeta_s = H(G('z', s), Paren(T('s', s), s))
    F1 = H(zeta_s, Sp(s * .3), T('=', s), Sp(s * .3), Big(';', T('n=1', s * .5), glyph('mathlow', '_', s * .55), s), Sp(s * .2),
           Frac(T('1', s), Sup(T('n', s), T('s', s * .66)), s), Sp(s * .3), T('=', s), Sp(s * .3),
           Big(':', T('p', s * .5), None, s), Sp(s * .2), Frac(T('1', s), H(T('1 - ', s), Sup(T('p', s), T('-s', s * .66))), s))
    F2 = H(G('x', s), Paren(T('s', s), s), Sp(s * .25), T('=', s), Sp(s * .25), half(s), Sp(s * .1), T('s', s), Paren(T('s - 1', s), s), Sp(s * .1),
           Sup(G('p', s), T('-s/2', s * .6)), Sp(s * .15), G('G', s), Paren(Frac(T('s', s * .75), T('2', s * .75), s * .75), s), Sp(s * .05), G('z', s), Paren(T('s', s), s),
           Sp(s * .25), T('=', s), Sp(s * .25), G('x', s), Paren(T('1 - s', s), s))
    Re = lambda: H(T('Re', s), Sp(s * .22))
    F3 = Boxed(H(G('z', s), Paren(G('r', s), s), Sp(s * .25), T('= 0,', s), Sp(s * .6), T('0 <', s), Sp(s * .2), Re(), Sp(s * .1), G('r', s), Sp(s * .2), T('< 1', s),
                 Sp(s * .5), Implies(s), Sp(s * .5), Re(), Sp(s * .1), G('r', s), Sp(s * .25), T('=', s), Sp(s * .25), half(s)), s)
    F4 = H(G('y', s), Paren(T('x', s), s), Sp(s * .25), T('= x -', s), Sp(s * .25), Big(';', G('r', s * .5), None, s), Sp(s * .15),
           Frac(Sup(T('x', s), G('r', s * .6)), G('r', s), s), Sp(s * .25), T('- log 2', s), G('p', s), Sp(s * .25), T('-', s), Sp(s * .2), half(s), Sp(s * .1),
           T('log', s), Paren(H(T('1 - ', s), Sup(T('x', s), T('-2', s * .6))), s))
    F5 = H(G('p', s), Paren(T('x', s), s), Sp(s * .25), H(T('= Li', s), Sp(s * .12)), Paren(T('x', s), s), Sp(s * .2), T('+ O', s),
           Paren(H(Sqrt(T('x', s), s), Sp(s * .2), T('log x', s)), s))
    return F1, F2, F3, F4, F5

def strip(S):
    """the critical strip sketch: axes, 0 < Re s < 1, the dashed line Re s = 1/2, the first three zeros"""
    out = []; k = S / 60
    X = lambda v: 60 * k + v * 260 * k; Y = lambda t: t * 17 * k
    out.append(line(0, 0, 480 * k, 0, 10)); out.append(line(X(0), -30 * k, X(0), 500 * k, 10))
    out.append(line(X(1), -20 * k, X(1), 480 * k, 10))
    for i in range(14):                                    # dashed Re s = 1/2
        y0 = -10 * k + i * 35 * k; out.append(line(X(.5), y0, X(.5), y0 + 20 * k, 2))
    for i in range(9): y = 20 * k + i * 52 * k + random.uniform(-6, 6) * k; out.append(line(X(0) + 6, y, X(1) - 6, y + 44 * k, 3))   # loose hatching
    zs = []
    for t in (14.13, 21.02, 25.01):
        cx, cy = X(.5), Y(t); r = 7 * k
        out.append([(cx + r * math.cos(a / 6 * math.pi), cy + r * math.sin(a / 6 * math.pi)) for a in range(13)])
        zs.append(T(f'{t:.2f}', S * .42).moved(cx + 16 * k, cy - 8 * k))
    for z in zs: out += z
    out += T('0', S * .45).moved(X(0) - 26 * k, -40 * k); out += T('1', S * .45).moved(X(1) - 6 * k, -40 * k)
    out += half(S * .7).moved(X(.5) - 10 * k, -60 * k)
    out += T('Re s', S * .42).moved(400 * k, -40 * k); out += T('Im s', S * .42).moved(X(0) + 10 * k, 480 * k)
    return Box(out, 480 * k, 500 * k, 60 * k)

def svg(placements, W, H_, path):
    ps = []
    for b, x, y in placements:                              # x, y = left and baseline in SVG coords (y down)
        for pl in b.lines:
            pts = [(x + px + random.uniform(-.6, .6), y - py + random.uniform(-.6, .6)) for px, py in pl]
            ps.append('M' + ' L'.join(f'{a:.1f} {c:.1f}' for a, c in pts))
    body = '\n'.join(f'<path d="{p}"/>' for p in ps)
    open(path, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H_}" viewBox="0 0 {W} {H_}">'
                          f'<g fill="none" stroke="#f6f4ec" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')

if __name__ == '__main__':
    F1, F2, F3, F4, F5 = formulas(62)
    st = strip(62)
    svg([(F1, 150, 500), (F2, 170, 720), (F3, 360, 935), (F4, 160, 1135), (st, 1660, 720), (F5, 1540, 1255)], 2400, 1300, sys.argv[1])
    print('ok', [round(b.w) for b in (F1, F2, F3, F4, F5)])
