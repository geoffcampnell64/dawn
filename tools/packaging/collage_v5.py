"""Thumbnail background v5 (round 8, Geoff): nothing behind the title but black space and a few stars; the images live in a band
from just under the title to the planet and are lit by a real sunrise on the limb. Left: Ivy Mike as the large background, the CDC
virus (lower, clear of the title) and the jets. Right: a solar farm as the large background (the film's own aerial, P4), the ITER
tokamak pit as the big reactor, the Unitree humanoid assembling a motor, the Luminous LUMI lifting a panel, and the engineer in the
rocket nozzle as a quiet detail at the edge. The sun breaks over the limb at the centre: a hot core, short rays, a horizontal
flare, the orange air layer hugging the limb with a thin blue layer above it, the glow fading along the limb away from the sun.
Usage: python3 -I tools/packaging/collage_v5.py PLATES_DIR CUT_DIR OUT.png"""
import sys, pathlib, numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw
P, CUT, OUT = (pathlib.Path(a) for a in sys.argv[1:4]); W, H = 1280, 720
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
BAD = [(0.0, (4, 3, 10)), (0.35, (30, 12, 44)), (0.62, (92, 30, 62)), (0.84, (196, 70, 44)), (1.0, (252, 170, 110))]
GOOD = [(0.0, (30, 12, 16)), (0.32, (118, 48, 42)), (0.58, (218, 112, 72)), (0.8, (248, 184, 112)), (1.0, (255, 242, 214))]
KEEP = 0.4
def gmap(rgb, stops):
    L = np.clip(rgb.astype(np.float32).mean(-1) / 255, 0, 1); out = np.zeros(L.shape + (3,), np.float32)
    for c in range(3): out[..., c] = np.interp(L, [s[0] for s in stops], [s[1][c] for s in stops])
    return out
def grade(rgb, stops, keep=KEEP):
    rgb = rgb.astype(np.float32); m = rgb.mean(-1, keepdims=True)
    tint = np.array([1.0, .80, .62], np.float32) if stops is GOOD else np.array([.85, .62, .78], np.float32)
    return gmap(rgb, stops) * (1 - keep) + m * tint * keep * 1.1 + (rgb - m) * keep * .5
def cover(im, w, h, fx=.5, fy=.5):
    s = max(w / im.width, h / im.height); im = im.resize((int(im.width * s + 1), int(im.height * s + 1)), Image.LANCZOS)
    x = int((im.width - w) * fx); y = int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))
def over(base, rgba, x, y, stops, keep=KEEP, rim=None, op=1.0):
    a = np.asarray(rgba, np.float32); rgb, al = grade(a[..., :3], stops, keep), a[..., 3:] / 255 * op
    if rim is not None:
        e = np.asarray(Image.fromarray((al[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(2)), np.float32)[..., None] / 255
        rgb = rgb + e * np.array(rim, np.float32) * .5
    h, w = al.shape[:2]; x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    sub = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x))
    base[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - al[sub]) + rgb[sub] * al[sub]; return base
def scaled(p, w=None, h=None):
    im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox()); s = (w / im.width) if w else (h / im.height)
    return im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
def matte(p, lift=90):
    a = np.asarray(Image.open(p).convert('RGBA')).copy(); a[..., 3] = np.clip((a[..., 3].astype(np.float32) - lift) * 1.6, 0, 255).astype(np.uint8)
    im = Image.fromarray(a); return im.crop(im.getbbox())

# ---------- the two large backgrounds, meeting in a soft diagonal ----------
left = np.zeros((H, W, 3), np.float32); right = np.zeros((H, W, 3), np.float32)
mk = np.asarray(cover(Image.open(P / 'bad_hbomb.jpg').convert('RGB'), 820, 560, .5, .35), np.float32)
left[160:720, :820] = grade(mk, BAD, .3) * 1.05
sf = np.asarray(cover(Image.open(P / 'good_solarfield.png').convert('RGB'), 820, 520, .5, .6), np.float32)
sf = np.asarray(Image.fromarray(sf.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), np.float32)
right[200:720, 460:1280] = grade(sf, GOOD, .3) * .78
seam = 640 + (yy - H / 2) * -0.3; m = np.clip((xx - (seam - 160)) / 320, 0, 1); m = m * m * (3 - 2 * m)
img = left * (1 - m[..., None]) + right * m[..., None]
# the big reactor: the ITER tokamak pit (P4), as a feathered panel in the right half
it = cover(Image.open(P / 'good_iter.png').convert('RGB'), 380, 300, .55, .45); fm = Image.new('L', it.size, 0)
ImageDraw.Draw(fm).ellipse([45, 40, 335, 260], fill=255); fm = np.asarray(fm.filter(ImageFilter.GaussianBlur(38)), np.float32)[..., None] / 255
ix, iy = 700, 255; img[iy:iy + 300, ix:ix + 380] = img[iy:iy + 300, ix:ix + 380] * (1 - fm * .9) + grade(np.asarray(it), GOOD, .45) * 1.15 * fm * .9
# ---------- cut-outs ----------
vir = scaled(P / 'virus_cdc.png', w=205); img = over(img, vir, 70, 300, BAD, KEEP + .15, (255, 120, 70))
jets = Image.open(CUT / 'bad_jets.png').convert('RGBA'); jw, jh = jets.size; jets = jets.crop((0, 0, jw, int(jh * .86))); jets = jets.crop(jets.getbbox())
ja = np.asarray(jets, np.float32).copy(); edge = (ja[..., 3] > 5) & (ja[..., 3] < 250)
ja[..., :3] = np.where(edge[..., None], ja[..., :3].mean(-1, keepdims=True), ja[..., :3]); ja[..., 3] = np.clip((ja[..., 3] - 60) * 1.4, 0, 255)
jets = Image.fromarray(ja.astype(np.uint8)); jets = jets.resize((330, int(330 * jets.height / jets.width)), Image.LANCZOS)
img = over(img, jets, -30, 480, BAD, KEEP, (255, 110, 60))
hum = matte(CUT / 'uni_m5.png'); hum = hum.resize((250, int(hum.height * 250 / hum.width)), Image.LANCZOS)
img = over(img, hum, 1040, 335, GOOD, KEEP, (255, 190, 120))
sol = scaled(CUT / 'lumi21_full.png', w=310); img = over(img, sol, 985, 470, GOOD, KEEP + .1, (255, 200, 140))
noz = scaled(CUT / 'good_x_nozzle.png', h=150); img = over(img, noz, 1190, 335, GOOD, KEEP, (255, 190, 120), op=.55)   # a quiet detail at the edge
# ---------- the band: black above, images from just under the title down to the planet ----------
band = np.clip((yy - 245) / 170, 0, 1); band = (band * band * (3 - 2 * band))[..., None]
img = img * band
# ---------- planet and a real sunrise ----------
PCX, PCY, PR, SX, SY = 640, 1745, 1130, 640, 615
dist = np.sqrt((xx - PCX) ** 2 + (yy - PCY) ** 2); above = dist > PR
ang = np.abs(np.arctan2(xx - PCX, PCY - yy))                       # angle along the limb from the sun's point
along = np.exp(-(ang / 0.33) ** 2)[..., None]                       # the glow fades along the limb away from the sun
h_ = np.clip(dist - PR, 0, None)[..., None]
air_o = np.exp(-(h_ / 16) ** 1.1) * above[..., None] * np.array([255, 120, 40], np.float32) * (.35 + .9 * along)   # orange layer
air_b = np.exp(-(((h_ - 34) / 18) ** 2)) * above[..., None] * np.array([70, 140, 255], np.float32) * .35 * (.4 + .6 * along)  # thin blue above it
haze = np.exp(-(h_ / 110)) * above[..., None] * np.array([255, 150, 80], np.float32) * .45 * along                # warm haze rising
img = img * (1 - np.clip((PR - dist) / 1.5, 0, 1)[..., None])
planet = np.array([4, 5, 10], np.float32) + np.clip(1 - (PR - dist) / 70, 0, 1)[..., None] * along * np.array([70, 30, 20], np.float32)
img += planet * np.clip((PR - dist) / 1.5, 0, 1)[..., None]
img += air_o + air_b + haze
img += np.exp(-((dist - PR) / 2.2) ** 2)[..., None] * np.array([255, 236, 200], np.float32) * (.25 + .9 * along)   # limb line
d = np.sqrt((xx - SX) ** 2 + (yy - SY) ** 2)
img += (np.exp(-(d / 9) ** 2)[..., None] * 900 + np.exp(-(d / 60) ** 1.5)[..., None] * 140) * np.array([1, .93, .8], np.float32)   # the sun's core + bloom
img += np.exp(-((yy - SY) / 2.2) ** 2)[..., None] * np.exp(-(np.abs(xx - SX) / 300))[..., None] * np.array([255, 200, 150], np.float32) * .55   # flare
th = np.arctan2(yy - SY, xx - SX)
for a0 in np.radians([-90, -60, -120, -35, -145, -20, -160]):                                                           # short rays
    img += (np.exp(-((th - a0) / 0.014) ** 2) * np.exp(-d / 70) * (yy < SY))[..., None] * np.array([255, 210, 160], np.float32) * .4
# ---------- stars in the black above (only where it is dark) ----------
rng = np.random.default_rng(7); dark = (img.mean(-1) < 18)
for _ in range(260):
    x, y = int(rng.uniform(0, W)), int(rng.uniform(0, 330)); b = rng.uniform(.15, .9) ** 2.2
    if not dark[y, x]: continue
    r = 1 + (b > .45); img[max(0, y - r + 1):y + r, max(0, x - r + 1):x + r] += 255 * b
    if b > .6:   # a few twinkle with a small cross
        for k in range(1, 6): f = 255 * b * (1 - k / 6) * .5; img[y, max(0, x - k)] += f; img[y, min(W - 1, x + k)] += f; img[max(0, y - k), x] += f; img[min(H - 1, y + k), x] += f
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT); print(OUT)
