"""P3A wall of problems: builds the assets for motion/src/p3a/Wall.tsx.
 - hero_chalk.json : the Riemann board's chalk (tools/edit/chalk_math.py layout + a prime number line and "Riemann, 1859"),
                     as polylines in board space (2400 x 1300), grouped in writing order, with lengths (for stroke-by-stroke reveal)
 - hero_board.jpg  : the Part One board plate (sectionA/blackboard_clean.png) unwarped into board space
 - hero_light.png  : the plate's own light (sectionA/blackboard_light_a.png) unwarped into board space (mask for the chalk)
 - slates/NNN.jpg  : one slate per rank in Binder's top 300 (data/binder_problems.csv): the REAL statement of the problem in
                     hand chalk (Hershey single-stroke glyphs via chalk_math) + the year posed; unnamed ranks get only faint,
                     unreadable erased-chalk texture (never an invented problem)
 - slates.json     : rank, name, year, solved (CSV status), grid place
Usage: python3 motion/src/p3a/build/build_wall.py   (from the repo root)"""
import csv, json, math, random, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / 'tools/edit'))
import chalk_math as cm  # noqa: E402

PUB = ROOT / 'motion/public/p3a'; (PUB / 'slates').mkdir(parents=True, exist_ok=True)
OUTJ = ROOT / 'motion/src/p3a'
BW, BH = 2400, 1300
QUAD = [(0, -540), (1700, 200), (1736, 874), (0, 1030)]     # Blackboard.tsx: board corners on the 1920 x 1080 plate

def homog(src, dst):
    A, b = [], []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    h = np.linalg.solve(np.array(A, float), np.array(b, float))
    return np.array([[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]])
HB = homog([(0, 0), (BW, 0), (BW, BH), (0, BH)], QUAD)

# ---------------------------------------------------------------- hero chalk
def polylines(box, x, y, jit=0.6):
    out = []
    for pl in box.lines:
        pts = [(x + px + random.uniform(-jit, jit), y - py + random.uniform(-jit, jit)) for px, py in pl]
        out.append(pts)
    return out

def plen(pts): return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))

def hero_chalk():
    random.seed(11)
    F1, F2, F3, F4, F5 = cm.formulas(62)
    st = cm.strip(62)
    groups = []
    def add(gid, pls):
        groups.append({'id': gid, 'paths': [{'d': 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in p), 'len': round(plen(p), 1)} for p in pls if len(p) > 1]})
    add('F1', polylines(F1, 150, 500))
    add('F2', polylines(F2, 170, 720))
    add('F3', polylines(F3, 360, 935))
    # the number line with the primes on it (the question: how the primes are spread along the number line)
    x0, x1, y = 720, 1560, 330
    u = (x1 - x0 - 30) / 30
    X = lambda n: x0 + 12 + n * u
    axis = [cm.line(x0, y, x1, y, 24)]
    axis.append(cm.line(x1 - 18, y - 9, x1, y, 2) + cm.line(x1, y, x1 - 18, y + 9, 2)[1:])
    ints = [cm.line(X(n), y - 7, X(n), y + 7, 2) for n in range(0, 31) if n not in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29)]
    add('NL_axis', [[(a, b) for a, b in pl] for pl in axis + ints])
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29):
        tick = [cm.line(X(p), y - 22, X(p), y + 22, 3)]
        lab = cm.T(str(p), 30)
        add(f'P{p}', tick + [[(X(p) - lab.w / 2 + a, y + 62 - b) for a, b in pl] for pl in lab.lines])
    zero = cm.T('0', 28)
    groups[-11]['paths'] += [{'d': 'M' + ' L'.join(f'{X(0) - zero.w / 2 + a:.1f} {y + 60 - b:.1f}' for a, b in pl), 'len': round(plen(pl), 1)} for pl in zero.lines]
    add('R1859', polylines(cm.T('Riemann, 1859', 40), 1080, 486))
    add('F5', polylines(F5, 1540, 1255))
    add('strip', polylines(st, 1660, 720))
    add('F4', polylines(F4, 160, 1135))
    json.dump({'w': BW, 'h': BH, 'groups': groups}, open(OUTJ / 'hero_chalk.json', 'w'))
    print('hero chalk', [(g['id'], len(g['paths'])) for g in groups][:6], '...')

# ---------------------------------------------------------------- hero board (plate unwarped)
def unwarp(img, scale=4 / 3):
    a = np.asarray(img).astype(np.float32)
    ys, xs = np.mgrid[0:BH, 0:BW].astype(np.float32)
    P = HB @ np.stack([xs.ravel(), ys.ravel(), np.ones(xs.size, np.float32)])
    u, v = P[0] / P[2] * scale, P[1] / P[2] * scale
    chans = [map_coordinates(a[..., c] if a.ndim == 3 else a, [v, u], order=1, mode='nearest').reshape(BH, BW) for c in range(a.shape[2] if a.ndim == 3 else 1)]
    inside = ((u >= 0) & (u <= a.shape[1] - 1) & (v >= 0) & (v <= a.shape[0] - 1)).reshape(BH, BW)
    return np.stack(chans, -1), inside

def hero_board():
    plate = Image.open(ROOT / 'motion/public/sectionA/blackboard_clean.png').convert('RGB')
    b, inside = unwarp(plate)
    # the part of the board above the plate's top edge was never photographed: fill it with the board's own shadowed slate
    fill = slate_base(77, BW, BH, frame=False) * 0.55
    soft = gaussian_filter(inside.astype(np.float32), 6)[..., None]
    b = b * soft + fill * (1 - soft)
    Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(PUB / 'hero_board.jpg', quality=90)
    la = np.asarray(Image.open(ROOT / 'motion/public/sectionA/blackboard_light_a.png'))[..., 3]
    l, _ = unwarp(Image.fromarray(la))
    l = l[..., 0]
    rgba = np.zeros((BH, BW, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = np.clip(l, 0, 255).astype(np.uint8)
    Image.fromarray(rgba).resize((BW // 2, BH // 2)).save(PUB / 'hero_light.png')

# ---------------------------------------------------------------- slates
def fbm(rs, h, w, scales):
    out = np.zeros((h, w), np.float32)
    for s, a in scales:
        n = gaussian_filter(rs.standard_normal((h, w)).astype(np.float32), s)
        out += a * n / (n.std() + 1e-6)
    return out

def slate_base(seed, w, h, frame=True):
    rs = np.random.RandomState(seed)
    base = np.array([33, 37, 36], np.float32)
    cloud = fbm(rs, h, w, [(w / 10, 1.0), (w / 40, 0.5), (w / 160, 0.25)])
    dust = np.clip(cloud * 0.5 + 0.1, 0, None)
    img = base[None, None] + dust[..., None] * np.array([18, 19, 19], np.float32)
    # eraser swipes: long soft arcs of chalk dust
    sw = Image.new('L', (w, h), 0); d = ImageDraw.Draw(sw)
    for _ in range(rs.randint(5, 10)):
        cx, cy, r = rs.uniform(0, w), rs.uniform(0, h), rs.uniform(w * 0.15, w * 0.5)
        a0 = rs.uniform(0, 360)
        d.arc([cx - r, cy - r * 0.5, cx + r, cy + r * 0.5], a0, a0 + rs.uniform(40, 120), fill=int(rs.uniform(30, 70)), width=int(w * rs.uniform(0.03, 0.07)))
    sw = np.asarray(sw.filter(ImageFilter.GaussianBlur(w / 90))).astype(np.float32) / 255
    img += sw[..., None] * 30
    # fine scratches
    sc = Image.new('L', (w, h), 0); d = ImageDraw.Draw(sc)
    for _ in range(rs.randint(20, 40)):
        x, y = rs.uniform(0, w), rs.uniform(0, h); a = rs.uniform(-0.5, 0.5); L = rs.uniform(10, w * 0.08)
        d.line([(x, y), (x + L * math.cos(a), y + L * math.sin(a))], fill=int(rs.uniform(40, 110)), width=1)
    img += np.asarray(sc).astype(np.float32)[..., None] / 255 * 22
    img += rs.standard_normal((h, w, 1)).astype(np.float32) * 2.2
    if frame:                                             # a plain oak frame, lit from the upper left, with a chalk ledge
        b = max(6, int(w * 0.022)); ledge = int(b * 1.7)
        wood = np.array([86, 56, 33], np.float32)
        grain = fbm(rs, h, w, [(1.5, 1.0)]); grain = gaussian_filter(grain, (0, 18))
        m = np.zeros((h, w), bool); m[:b] = True; m[:, :b] = True; m[:, -b:] = True; m[-ledge:] = True
        wimg = wood[None, None] * (1 + 0.10 * grain[..., None])
        shade = np.ones((h, w), np.float32); shade[:b] *= 1.18; shade[:, :b] *= 1.08; shade[:, -b:] *= 0.8; shade[-ledge:] *= 0.92
        wimg *= shade[..., None]
        img[m] = wimg[m]
        img[b:b + 2, b:w - b] *= 0.55; img[b:h - ledge, b:b + 2] *= 0.6          # the inner bevel's shadow
    return np.clip(img, 0, 255)

GREEK = {'α': 'a', 'β': 'b', 'χ': 'c', 'δ': 'd', 'ε': 'e', 'φ': 'f', 'γ': 'g', 'η': 'h', 'κ': 'k', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'π': 'p', 'ρ': 'r',
         'σ': 's', 'τ': 't', 'ω': 'w', 'ξ': 'x', 'ψ': 'y', 'ζ': 'z', 'Γ': 'G', 'Δ': 'D', 'Σ': 'S', 'Ω': 'W', 'Φ': 'F', 'Θ': 'Q', 'Λ': 'L'}
MATH = {'±': '!', '×': '#', '·': '$', '≤': '&', '≥': "'", 'Π': ':', '≠': '?', '≡': '@', '∞': '_', '°': '`', '√': 'b', '⊂': 'd', '∪': 'e',
        '∩': 'g', '∈': 'h', '→': 'i', '∂': 'm', '∇': 'n', '∫': 'p', '∃': 'v', '‖': 'y', '⊥': 'z'}
PLAIN = {'−': '-', '–': '-', '—': '-', '′': "'", '’': "'", '⟨': '<', '⟩': '>'}
SUP = {'²': '2', '¹': '1', 'ⁿ': 'n', 'ᵖ': 'p', 'ᵠ': 'q', 'ⁱ': 'i', '⁰': '0', '³': '3'}
SUB = {'₀': '0', '₂': '2', '₃': '3', 'ᵢ': 'i', '₁': '1'}
ACC = {'ó': ('o', 'acute'), 'ö': ('o', 'uml'), 'ü': ('u', 'uml'), 'ő': ('o', 'dacute'), 'é': ('e', 'acute')}

def char_box(ch, s):
    if ch in GREEK: return cm.glyph('greek', GREEK[ch], s)
    if ch in MATH: return cm.glyph('mathlow', MATH[ch], s)
    if ch in PLAIN: ch = PLAIN[ch]
    if ch in ACC:
        base, kind = ACC[ch]; g = cm.glyph('futural', base, s); top = g.a + s * 0.12; cx = g.w / 2
        if kind == 'uml': marks = [[(cx - s * .14, top), (cx - s * .12, top + 3)], [(cx + s * .12, top), (cx + s * .14, top + 3)]]
        elif kind == 'acute': marks = [[(cx - s * .04, top), (cx + s * .1, top + s * .16)]]
        else: marks = [[(cx - s * .14, top), (cx - s * .04, top + s * .16)], [(cx + s * .04, top), (cx + s * .14, top + s * .16)]]
        return cm.Box(g.lines + marks, g.w, top + s * .16, g.d)
    if ch == '≅':
        g = cm.glyph('futural', '=', s); t = cm.glyph('futural', '~', s * .7)
        return cm.Box(g.lines + t.moved((g.w - t.w) / 2, s * .3), g.w, g.a + s * .3, g.d)
    if ch == '≪':
        a = cm.glyph('futural', '<', s); b = cm.glyph('futural', '<', s)
        return cm.Box(a.lines + b.moved(a.w * .55, 0), a.w * 1.55, a.a, a.d)
    if ch == '⊕':
        r = s * .32; cy = s * .32
        circ = [(r + r * math.cos(k / 10 * math.pi), cy + r * math.sin(k / 10 * math.pi)) for k in range(21)]
        return cm.Box([circ, [(0, cy), (2 * r, cy)], [(r, cy - r), (r, cy + r)]], 2 * r, cy + r, 0)
    return cm.glyph('futural', ch, s)

def tokens(text):
    """split into (char, mode) with mode 'n' | 'sup' | 'sub'"""
    out, i = [], 0
    while i < len(text):
        c = text[i]
        if c == '^' and i + 1 < len(text):
            if text[i + 1] == '(':
                depth, j = 0, i + 1
                while j < len(text):
                    depth += text[j] == '('; depth -= text[j] == ')'
                    if depth == 0: break
                    j += 1
                out += [(x, 'sup') for x in text[i + 2:j]]; i = j + 1; continue
            out.append((text[i + 1], 'sup')); i += 2; continue
        if c == '_' and i + 1 < len(text): out.append((text[i + 1], 'sub')); i += 2; continue
        if c in SUP: out.append((SUP[c], 'sup')); i += 1; continue
        if c in SUB: out.append((SUB[c], 'sub')); i += 1; continue
        out.append((c, 'n')); i += 1
    return out

def rich(toks, s, gap=0.16):
    out, x, a, d = [], 0, 0, 0
    for ch, mode in toks:
        if ch == ' ': x += s * 0.42; continue
        ss = s * 0.62 if mode != 'n' else s
        dy = s * 0.5 if mode == 'sup' else -s * 0.22 if mode == 'sub' else 0
        g = char_box(ch, ss)
        out += g.moved(x, dy); x += g.w + ss * gap * random.uniform(0.8, 1.25)
        a, d = max(a, g.a + dy), max(d, g.d - dy)
    return cm.Box(out, max(0, x), a, d)

def wrap(text, s, width):
    words = text.split(' '); lines, cur = [], []
    for w in words:
        trial = cur + [w]
        if cur and rich(tokens(' '.join(trial)), s).w > width: lines.append(' '.join(cur)); cur = [w]
        else: cur = trial
    if cur: lines.append(' '.join(cur))
    return lines

def chalk_layer(w, h, items, seed, width_k=0.075, ss=2):
    """items: list of (Box, x, baseline, size); returns float alpha (h, w) of chalk strokes, roughened"""
    im = Image.new('L', (w * ss, h * ss), 0); d = ImageDraw.Draw(im)
    for box, x, y, s in items:
        lw = max(2, int(round(s * width_k * ss)))
        for pl in box.lines:
            pts = [((x + px) * ss, (y - py) * ss) for px, py in pl]
            if len(pts) > 1: d.line(pts, fill=255, width=lw, joint='curve')
            for p in (pts[0], pts[-1]): d.ellipse([p[0] - lw / 2, p[1] - lw / 2, p[0] + lw / 2, p[1] + lw / 2], fill=255)
    a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    rs = np.random.RandomState(seed)
    grain = gaussian_filter(rs.random_sample((h, w)).astype(np.float32), 0.6)
    grain = np.clip((grain - 0.38) * 5, 0, 1)
    return np.clip(a * (0.55 + 0.45 * grain), 0, 1)

def short_statement(st):
    st = st.split(' — ')[0].strip()
    st = re.sub(r'\s*\((ETH|SETH)\)', '', st)
    return st

def make_slate(rank, name, year, statement, w=1024, h=555):
    random.seed(1000 + rank)
    img = slate_base(rank, w, h)
    b = int(w * 0.022)
    x0, x1, y0 = b + 34, w - b - 34, b + 30
    items = []
    if name:
        s1 = 46
        nb = rich(tokens(name), s1)
        if nb.w > x1 - x0:                                                   # long names: smaller, never cut
            s1 = s1 * (x1 - x0) / nb.w; nb = rich(tokens(name), s1)
        y = y0 + nb.a + 6; items.append((nb, x0, y, s1))
        s2 = 34
        lines = wrap(short_statement(statement), s2, x1 - x0)
        while len(lines) > 4: s2 *= 0.9; lines = wrap(short_statement(statement), s2, x1 - x0)
        y += s1 * 0.75 + s2 * 1.25
        for ln in lines:
            bx = rich(tokens(ln), s2); items.append((bx, x0, y, s2)); y += s2 * 1.55
        if year:
            yb = rich(tokens(str(year)), 40); items.append((yb, x1 - yb.w, h - int(b * 1.7) - 26, 40))
        a = chalk_layer(w, h, items, rank)
        col = np.array([240, 237, 228], np.float32)
        img = img + (col - img) * (a[..., None] * 0.92)
    else:
        # an unnamed rank: only the ghost of erased chalk (no text is legible, nothing is invented)
        rs = random.Random(rank)
        ghost = []
        y = y0 + 50
        while y < h - 90:
            n = rs.randint(10, 28); txt = ''.join(rs.choice('abcdefghknpqrstuvxyz=+()<>-12345') if rs.random() > 0.2 else ' ' for _ in range(n))
            bx = cm.T(txt, 36); ghost.append((bx, x0 + rs.uniform(0, 80), y, 36)); y += rs.uniform(52, 80)
        a = chalk_layer(w, h, ghost, rank, width_k=0.14)
        a = gaussian_filter(a, 5.5) * 0.30
        col = np.array([200, 202, 198], np.float32)
        img = img + (col - img) * a[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

COLS, ROWS = 20, 15
def place(rank):
    i = (rank - 1) % COLS; row = (rank - 1) // COLS
    col = COLS // 2 + ((i + 1) // 2) * (-1 if i % 2 else 1) if i else COLS // 2
    return row, col

def slates():
    rows = list(csv.DictReader(open(ROOT / 'data/binder_problems.csv')))
    out = []
    for r in rows:
        if not r['rank_2026'].strip(): continue                  # unranked (Lindelöf, density): not placed on the wall
        rank = int(r['rank_2026'])
        if rank > 300: continue
        name = r['problem'].strip(); year = r['year_posed'].strip()
        solved = r['status'].strip().startswith('solved')
        row, col = place(rank)
        w, h = (1024, 555) if name else (512, 278)
        im = make_slate(rank, name, year, r['statement'].strip(), w, h)
        im.save(PUB / 'slates' / f'{rank:03d}.jpg', quality=86)
        out.append({'rank': rank, 'name': name, 'year': year, 'solved': solved, 'row': row, 'col': col, 'w': w, 'h': h})
    json.dump(out, open(OUTJ / 'slates.json', 'w'))
    print('slates', len(out), 'named', sum(1 for o in out if o['name']), 'solved', sum(o['solved'] for o in out),
          'solved top100', sum(o['solved'] for o in out if o['rank'] <= 100))

if __name__ == '__main__':
    what = sys.argv[1:] or ['chalk', 'board', 'slates']
    if 'chalk' in what: hero_chalk()
    if 'board' in what: hero_board()
    if 'slates' in what: slates()
