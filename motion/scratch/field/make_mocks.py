"""SCRATCH still mocks for docs/field_design.md (recommended sequence B+, key frames). Not film shots.
Plates are real (Flickr CC BY 2.0, Pixabay CL, NASA PD); every mark drawn here is code. Mock values are labelled as such.
Usage: python3 -I motion/scratch/field/make_mocks.py /home/user/Dawn  ->  review/options/field/M1..M4_*.jpg"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance

ROOT = Path(sys.argv[1]); PUB = ROOT / 'motion/scratch/field/public'; OUT = ROOT / 'review/options/field'; OUT.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080
WHITE, MIST, CREST, GOLD, EMBER, STEEL, INK = (245, 230, 222), (168, 137, 92), (245, 211, 160), (232, 166, 74), (240, 106, 42), (175, 183, 194), (11, 13, 18)
ARCH = str(ROOT / 'motion/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')
MONO = str(ROOT / 'edit/fonts/IBMPlexMono-Regular.ttf')

def arch(size, wght=250):
    f = ImageFont.truetype(ARCH, size); f.set_variation_by_axes([wght, 125]); return f
def mono(size): return ImageFont.truetype(MONO, size)

def cover(path, cx=0.5, cy=0.5, zoom=1.0):
    im = Image.open(path).convert('RGB'); k = max(W / im.width, H / im.height) * zoom
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = round((im.width - W) * cx), round((im.height - H) * cy); return im.crop((x, y, x + W, y + H))

def grade(im, sat=0.85, con=1.12, bright=0.92, warm=0.0):
    im = ImageEnhance.Color(im).enhance(sat); im = ImageEnhance.Contrast(im).enhance(con); im = ImageEnhance.Brightness(im).enhance(bright)
    a = np.asarray(im).astype(np.float32) / 255
    a = np.clip((a - 0.035) / 0.965, 0, 1)                                  # crush the black point slightly, never lift
    if warm: a = a * np.array([1 + 0.10 * warm, 1 + 0.02 * warm, 1 - 0.12 * warm])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def shade(im, left=0.0, top=0.45, bottom=0.6):
    a = np.asarray(im).astype(np.float32); y = np.linspace(0, 1, H)[:, None]; x = np.linspace(0, 1, W)[None, :]
    m = 1 - top * np.clip(1 - y / 0.22, 0, 1) - bottom * np.clip((y - 0.78) / 0.22, 0, 1) - left * np.clip(1 - x / 0.5, 0, 1)
    return Image.fromarray(np.clip(a * np.clip(m, 0, 1)[..., None], 0, 255).astype(np.uint8))

def grain(im, s=5):
    n = np.random.default_rng(7).normal(0, s, (H, W, 1)); return Image.fromarray(np.clip(np.asarray(im).astype(np.float32) + n, 0, 255).astype(np.uint8))

def caption(d, t):
    d.text((110, H - 58), t, font=mono(17), fill=(150, 132, 112))
def tag(d, t):  # the mock's own banner, top-right, so nobody mistakes it for a final frame
    f = mono(18); w = d.textlength(t, font=f); d.rectangle((W - 72 - w, 34, W - 48, 64), fill=(0, 0, 0, 150)); d.text((W - 60 - w, 40), t, font=f, fill=(170, 160, 150))

# ---------------------------------------------------------------- M1 182.9 s "rocks like basalt it slowly dissolves them"
def m1():
    im = Image.new('RGB', (W, H), INK)
    rock = Image.open(PUB / 'basalt_hand_flickr.jpg').convert('RGB'); k = 1220 / rock.height
    rock = grade(rock.resize((round(rock.width * k), 1220), Image.LANCZOS), sat=0.7, con=1.25, bright=0.95)
    im.paste(rock, (640, -70))
    a = np.asarray(im).astype(np.float32); x = np.linspace(0, 1, W)[None, :, None]   # one hard light from the right: darken the left edge
    im = Image.fromarray(np.clip(a * (0.55 + 0.45 * np.clip((x - 0.33) / 0.4, 0, 1)), 0, 255).astype(np.uint8))
    im = shade(im, top=0.3, bottom=0.55)
    # the loupe: a pore edge on the rock, magnified into the inset (final: the real thin section, XPL)
    px, py, pr = 1180, 455, 70; ix, iy, ir = 470, 470, 270
    src = rock.crop((px - 640 - pr, py + 70 - pr, px - 640 + pr, py + 70 + pr)).resize((2 * ir, 2 * ir), Image.LANCZOS)
    src = ImageEnhance.Contrast(src).enhance(1.15)
    mask = Image.new('L', (2 * ir, 2 * ir), 0); ImageDraw.Draw(mask).ellipse((0, 0, 2 * ir - 1, 2 * ir - 1), fill=255)
    im.paste(src, (ix - ir, iy - ir), mask)
    d = ImageDraw.Draw(im, 'RGBA')
    d.ellipse((px - pr, py - pr, px + pr, py + pr), outline=CREST + (230,), width=2)
    d.ellipse((ix - ir, iy - ir, ix + ir, iy + ir), outline=CREST + (230,), width=2)
    for s in (-1, 1):  # tangent hairlines from the loupe to the inset
        ang = math.atan2(py - iy, px - ix) + s * math.pi / 2
        d.line((ix + ir * math.cos(ang), iy + ir * math.sin(ang), px + pr * math.cos(ang), py + pr * math.sin(ang)), fill=CREST + (140,), width=1)
    # the reaction at the grain surface: a water film along an edge in the inset, ions leaving with it (code)
    rng = np.random.default_rng(3)
    path = [(ix - 210 + t * 420, iy + 60 + 70 * math.sin(t * 3.2)) for t in np.linspace(0, 1, 40)]
    d.line(path, fill=(143, 227, 255, 160), width=3)                                     # rainwater film
    for j, (name, col) in enumerate([('Ca', WHITE), ('Mg', WHITE), ('HCO3', CREST), ('Ca', WHITE), ('HCO3', CREST)]):
        t = 0.12 + j * 0.18; x0, y0 = path[int(t * 39)]; x1, y1 = x0 + 18 + rng.uniform(0, 14), y0 - 34 - rng.uniform(0, 26)
        d.ellipse((x1 - 5, y1 - 5, x1 + 5, y1 + 5), fill=col + (235,)); d.text((x1 + 9, y1 - 14), name, font=mono(19), fill=col); d.text((x1 + 11 + d.textlength(name, font=mono(19)), y1 - 20), '-' if name == 'HCO3' else '2+', font=mono(13), fill=col)
    d.text((ix - ir + 6, iy + ir + 22), 'rain, made slightly acidic by CO₂, dissolves the', font=mono(21), fill=WHITE)
    d.text((ix - ir + 6, iy + ir + 50), 'calcium and magnesium minerals at the surface', font=mono(21), fill=WHITE)
    d.text((ix - ir + 6, iy + ir + 84), 'final inset: real basalt thin section (Commons, CC BY 4.0)', font=mono(17), fill=MIST)
    d.text((110, 96), 'Basalt', font=arch(60), fill=WHITE)
    d.text((112, 172), 'dark volcanic rock, rich in calcium and magnesium', font=mono(22), fill=MIST)
    caption(d, 'Vesicular basalt, hand specimen (James St. John, Flickr, CC BY 2.0) · ions and water film drawn in code')
    tag(d, 'MOCK M1 · 182.9 s · "...rocks like basalt it slowly dissolves them"')
    return grain(im)

# ---------------------------------------------------------------- M2 196.3 s "Grind the same rock as fine as flour"
def m2():
    im = grade(cover(PUB / 'crusher24_4k.png', cx=0.5, cy=0.55), sat=0.75, con=1.15, bright=0.85, warm=0.15)
    im = shade(im, left=0.8, top=0.55, bottom=0.75); d = ImageDraw.Draw(im, 'RGBA')
    V = 1.0                                                       # the boulder: one cubic metre of basalt (≈ 2.9 t)
    steps = [('the 1 m boulder', 1.0), ('10 cm', 0.10), ('1 cm', 0.01), ('1 mm', 1e-3), ('flour, 0.1 mm', 1e-4)]
    x0, y0, dx = 110, 820, 330
    d.line((x0, y0, x0 + dx * 4, y0), fill=WHITE + (120,), width=1)
    for i, (lab, g) in enumerate(steps):
        area = 6 * V / g; x = x0 + dx * i; on = i == 4
        d.ellipse((x - 6, y0 - 6, x + 6, y0 + 6), fill=(CREST if on else WHITE) + (255,))
        d.text((x - 4, y0 - 44), lab, font=mono(22), fill=CREST if on else WHITE)
        d.text((x - 4, y0 + 18), f'{float(f"{area:.2g}"):,.0f} m²', font=mono(22), fill=CREST if on else MIST)
    d.text((110, 560), 'the same boulder, ground to flour', font=mono(22), fill=MIST)
    d.text((106, 590), f'{float(f"{6 * V / 1e-4:.2g}"):,.0f} m²', font=arch(110, 300), fill=CREST)
    d.text((112, 722), 'of surface for the rain: 6 hectares, about 8 football pitches', font=mono(24), fill=WHITE)
    d.text((110, 96), 'Grind it', font=arch(60), fill=WHITE)
    d.text((112, 172), 'the surface grows as the grains shrink', font=mono(22), fill=MIST)
    caption(d, 'Crushing plant discharge, a working quarry (Pixabay 119924) · surface of 1 m³ cut into cubes of side d = 6 m ÷ d (arithmetic; flour = P80 100 µm, Beerling et al. 2020)')
    tag(d, 'MOCK M2 · 196.3 s · "Grind the same rock as fine as flour"')
    return grain(im)

# ---------------------------------------------------------------- M3 224.4 s "tens of billions of tonnes of rock a year"
def ortho(plate, lat0, lon0, R, cx, cy):
    E = np.asarray(Image.open(plate).convert('RGB')).astype(np.float32); eh, ew = E.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); x = (xx - cx) / R; y = -(yy - cy) / R; rho2 = x * x + y * y; inside = rho2 <= 1
    z = np.sqrt(np.clip(1 - rho2, 0, 1)); p0, l0 = math.radians(lat0), math.radians(lon0)
    lat = np.arcsin(np.clip(z * math.sin(p0) + y * math.cos(p0), -1, 1))
    lon = l0 + np.arctan2(x, z * math.cos(p0) - y * math.sin(p0))
    u = ((lon / (2 * math.pi) + 0.5) % 1) * (ew - 1); v = (0.5 - lat / math.pi) * (eh - 1)
    img = E[v.astype(int), u.astype(int)]; light = 0.35 + 0.65 * np.clip(0.75 * x + 0.35 * y + 0.55 * z, 0, 1)  # one hard sun, upper right
    img = img * light[..., None] * inside[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

def laea_inv(xk, yk, lat0, lon0, Rk=6371.0):  # inverse Lambert azimuthal equal-area (km in the tangent plane -> deg)
    x, y = xk / Rk, yk / Rk; rho = math.hypot(x, y)
    if rho == 0: return lat0, lon0
    c = 2 * math.asin(rho / 2); p0 = math.radians(lat0)
    lat = math.asin(math.cos(c) * math.sin(p0) + y * math.sin(c) * math.cos(p0) / rho)
    lon = math.radians(lon0) + math.atan2(x * math.sin(c), rho * math.cos(p0) * math.cos(c) - y * math.sin(p0) * math.sin(c))
    return math.degrees(lat), math.degrees(lon)

def ortho_fwd(lat, lon, lat0, lon0, R, cx, cy):
    p, l, p0, l0 = map(math.radians, (lat, lon, lat0, lon0))
    x = math.cos(p) * math.sin(l - l0); y = math.cos(p0) * math.sin(p) - math.sin(p0) * math.cos(p) * math.cos(l - l0)
    return cx + R * x, cy - R * y

def m3():
    LAT0, LON0, R, CX, CY = 32, -88, 520, 1250, 590
    im = grade(ortho(ROOT / 'motion/public/earth/earth-blue-marble.jpg', LAT0, LON0, R, CX, CY), sat=0.55, con=1.1, bright=0.9, warm=0.35)
    GT, RATE = 20e9, 40.0                                  # docs/field_brief_reality.md §3 central: ~20 Gt/yr in 2040 (range 11-47); 40 t/ha (Beerling et al. 2020)
    km2 = GT / RATE / 100; side = math.sqrt(km2)            # 7.5 million km² -> 2,739 km a side
    sq_lat, sq_lon = 40.0, -97.0
    pts = []
    for e in range(4):
        for t in np.linspace(0, 1, 30, endpoint=False):
            s = [(-1 + 2 * t, -1), (1, -1 + 2 * t), (1 - 2 * t, 1), (-1, 1 - 2 * t)][e]
            la, lo = laea_inv(s[0] * side / 2, s[1] * side / 2, sq_lat, sq_lon); pts.append(ortho_fwd(la, lo, LAT0, LON0, R, CX, CY))
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    od.polygon(pts, fill=GOLD + (70,)); od.line(pts + [pts[0]], fill=(0, 0, 0, 160), width=6); od.line(pts + [pts[0]], fill=CREST + (255,), width=3)
    im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
    d = ImageDraw.Draw(im, 'RGBA')
    fx, fy = ortho_fwd(38.0, -100.9, LAT0, LON0, R, CX, CY)  # the Kansas field of the L131 shot, now a point
    d.ellipse((fx - 3, fy - 3, fx + 3, fy + 3), fill=WHITE + (255,)); d.line((fx, fy, fx - 90, fy - 120, fx - 330, fy - 120), fill=WHITE + (200,), width=1)
    d.text((fx - 330, fy - 152), 'the field from L131', font=mono(20), fill=WHITE)
    d.text((110, 96), 'Tens of billions of tonnes a year', font=arch(60), fill=WHITE)
    d.text((112, 172), "one year's rock, spread as thick as on a farm today, covers this much land", font=mono(22), fill=MIST)
    # the years: one sweep of the fill per year; 2040 -> 2140 -> 2290 (linear)
    y0, xa, xb = 975, 110, 1700; xp = lambda yr: xa + (yr - 2040) / 250 * (xb - xa)
    d.line((xa, y0, xp(2140), y0), fill=CREST + (255,), width=3)
    for x in np.arange(xp(2140), xb, 18): d.line((x, y0, min(x + 9, xb), y0), fill=CREST + (200,), width=3)
    for yr, lab in [(2040, '2040'), (2140, '2140 · 100 years'), (2290, '2290 · 250 years')]:
        d.line((xp(yr), y0 - 9, xp(yr), y0 + 9), fill=WHITE, width=2); d.text((xp(yr) - (0 if yr == 2040 else 80), y0 - 42), lab, font=mono(20), fill=WHITE)
    d.ellipse((xp(2052) - 7, y0 - 7, xp(2052) + 7, y0 + 7), fill=EMBER + (255,)); d.text((xp(2052) + 12, y0 + 12), 'year 12 of the sweep', font=mono(18), fill=MIST)
    caption(d, f'NASA Blue Marble (public domain), re-toned · area: {GT/1e9:.0f} billion t ÷ {RATE:.0f} t/ha = {km2/1e6:.1f} million km² (field brief central · ≈ 1/3 of world cropland, FAO)')
    tag(d, 'MOCK M3 · 224.4 s · "...tens of billions of tonnes of rock a year"')
    return grain(im, 4)

# ---------------------------------------------------------------- M4 230.3 s "an industry the size of all the mining humanity does today"
def m4():
    im = grade(cover(ROOT / 'motion/public/p6/bingham.jpg', cx=0.55, cy=0.5, zoom=1.05), sat=0.7, con=1.1, bright=0.75, warm=0.25)
    im = shade(im, left=0.9, top=0.4, bottom=0.6); im = ImageEnhance.Brightness(im).enhance(0.75)
    def tex(path, box, size, **g):  # a uniform patch of real stone, scaled to fill one bar
        t = Image.open(PUB / path).convert('RGB').crop(box); k = max(size[0] / t.width, size[1] / t.height)
        t = t.resize((max(size[0], round(t.width * k)), max(size[1], round(t.height * k))), Image.LANCZOS).crop((0, 0) + size)
        return grade(t, **g)
    base, top_px, GT_MAX = 900, 300, 90.0; ppg = (base - top_px) / GT_MAX
    MINING = [('sand, gravel, crushed rock, limestone, clay', 45, ('px_gravel_plant.jpg', (100, 240, 500, 390))), ('metal ores', 10, ('px_gravel_plant.jpg', (650, 270, 950, 390))), ('coal', 9, ('px_gravel_plant.jpg', (380, 300, 640, 400)))]   # MOCK (UNEP IRP GRO 2024, 2020 split, to verify)
    ROCK = (16, 80)                                                                                                                      # field brief §3: 350 ppm path, 16-32 Gt/yr over 250 yr to 40-80 over 100 yr
    d = ImageDraw.Draw(im, 'RGBA'); bx, bw = 210, 190
    y = base
    for i, (lab, gt, tx) in enumerate(MINING):
        h = gt * ppg; box = (bx, round(y - h), bx + bw, round(y))
        im.paste(tex(tx[0], tx[1], (bw, box[3] - box[1]), sat=0.6, con=1.1, bright=1.0 - 0.25 * i, warm=0.3), box[:2])
        d = ImageDraw.Draw(im, 'RGBA'); d.line((bx, y - h, bx + bw, y - h), fill=INK + (255,), width=2)
        d.text((bx + bw + 16, y - h / 2 - 12), f'{lab}', font=mono(19), fill=WHITE); y -= h
    d.text((bx, y - 70), 'all mining today', font=mono(24), fill=WHITE); d.text((bx, y - 40), '≈ 64 billion t a year (MOCK)', font=mono(22), fill=MIST)
    rx = 980; lo, hi = ROCK
    im.paste(tex('crusher24_4k.png', (1500, 1650, 2700, 2160), (bw, base - round(base - hi * ppg)), sat=0.5, con=1.25, bright=1.0), (rx, round(base - hi * ppg)))
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle((rx, round(base - hi * ppg), rx + bw, round(base - lo * ppg)), fill=(0, 0, 0, 120))   # the uncertain upper part, dimmed
    for yy in range(round(base - hi * ppg), round(base - lo * ppg), 14): d.line((rx, yy, rx + bw, yy), fill=CREST + (90,), width=1)
    d.line((rx - 14, base - hi * ppg, rx - 14, base - lo * ppg), fill=CREST, width=2)
    d.text((rx, base - hi * ppg - 70), 'rock ground and spread', font=mono(24), fill=CREST); d.text((rx, base - hi * ppg - 40), 'tens of billions of t a year', font=mono(22), fill=MIST)
    d.line((140, base, 1300, base), fill=WHITE + (200,), width=2)
    for g in (0, 20, 40, 60, 80):  # linear
        yy = base - g * ppg; d.line((140, yy, 150, yy), fill=WHITE, width=1); d.text((60, yy - 12), f'{g}', font=mono(18), fill=MIST)
    d.text((60, top_px - 50), 'billion tonnes a year · linear', font=mono(18), fill=MIST)
    d.text((110, 96), 'The size of all mining today', font=arch(60), fill=WHITE)
    caption(d, 'Bingham Canyon from the ISS (NASA iss015e29867) · bars filled with real stone (Pixabay 2698868, 119924) · MOCK values: UNEP IRP GRO 2024; film estimate')
    tag(d, 'MOCK M4 · 230.3 s · "...an industry the size of all the mining humanity does today"')
    return grain(im, 4)

for name, f in [('M1_basalt_dissolves', m1), ('M2_grind_to_flour', m2), ('M3_a_year_of_rock', m3), ('M4_size_of_all_mining', m4)]:
    f().save(OUT / f'{name}.jpg', quality=88); print(OUT / f'{name}.jpg')
