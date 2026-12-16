"""Thumbnail background v7 (round 10, Geoff): v6 with a rounder sunrise arch and the fusion interior moved up and right, out from
behind the coins. Was v6 (round 9): BiRefNet cut-outs (rembg birefnet-general-lite: jets, humanoid, LUMI); the fusion
reactor seen from inside (burst x_tokamak) with the plasma keeping its own pink, blended by brightness with no visible edge; a sunrise
built from what ISS photos show (NASA: troposphere orange-red at the limb, a blue stratosphere band above it fading to black, the
sun a hard white point half hidden by the limb with spikes and bloom, faint airglow along the night limb) on a planet with real
curvature; stars that thin out and fade toward the sunrise. Was v5 (round 8): nothing behind the title but black space and a few stars; the images live in a band
from just under the title to the planet and are lit by a real sunrise on the limb. Left: Ivy Mike as the large background, the CDC
virus (lower, clear of the title) and the jets. Right: a solar farm as the large background (the film's own aerial, P4), the ITER
tokamak pit as the big reactor, the Unitree humanoid assembling a motor, the Luminous LUMI lifting a panel, and the engineer in the
rocket nozzle as a quiet detail at the edge. The sun breaks over the limb at the centre: a hot core, short rays, a horizontal
flare, the orange air layer hugging the limb with a thin blue layer above it, the glow fading along the limb away from the sun.
Usage: python3 -I tools/packaging/collage_v5.py PLATES_DIR CUT_DIR OUT.png"""
import os, sys, pathlib, numpy as np, cv2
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
# v7: the plates' own top edges (y 160 left, 200 right) now sit inside the glow dome, so feather them out
_fl = np.clip((yy - 160) / 140, 0, 1) ** 1.5; _fr = np.clip((yy - 200) / 140, 0, 1) ** 1.5
img = left * ((1 - m) * _fl)[..., None] + right * (m * _fr)[..., None]
# the fusion reactor from inside (burst x_tokamak): graded like the rest, but the plasma keeps its own pink in proportion to its
# brightness; a wide gaussian mask (no edge anywhere) blends it into the solar farm
FW_, FH_ = 520, 420; FX_, FY_ = 700, 165                            # v7: up and right, clear of the coins
tk = np.asarray(cover(Image.open(P / 'good_x_tokamak.jpg').convert('RGB'), FW_, FH_, .5, .5), np.float32)
lum = tk.mean(-1, keepdims=True) / 255; keep_t = np.clip((lum - .25) / .5, 0, 1) ** 1.2 * .8      # bright plasma keeps up to 80 % of its colour
tkg = grade(tk, GOOD, .3) * (1 - keep_t) + tk * 1.15 * keep_t
gy, gx = np.mgrid[0:FH_, 0:FW_].astype(np.float32)
fm = np.exp(-(((gx - FW_ / 2) / (FW_ * .34)) ** 2 + ((gy - FH_ / 2) / (FH_ * .36)) ** 2) ** 1.15)[..., None] * .95
img[FY_:FY_ + FH_, FX_:FX_ + FW_] = img[FY_:FY_ + FH_, FX_:FX_ + FW_] * (1 - fm) + tkg * fm
# ---------- cut-outs ----------
vir = scaled(P / 'virus_cdc.png', w=205); img = over(img, vir, 70, 300, BAD, KEEP + .15, (255, 120, 70))
# jets: a ready-made cut-out F-35A (Commons, "F-35A without background.png", US Air Force photo, public domain) flown as a pair, climbing;
# the alpha is pulled in by a pixel to drop its light fringe
f35 = np.asarray(Image.open(CUT.parent / 'cut2' / 'f35a_commons.png').convert('RGBA')).copy()
f35[..., 3] = cv2.erode(f35[..., 3], np.ones((3, 3), np.uint8)); f35 = Image.fromarray(f35); f35 = f35.crop(f35.getbbox())
def jet(w, rot=0):
    j = f35.resize((w, int(f35.height * w / f35.width)), Image.LANCZOS); return j.rotate(rot, Image.BICUBIC, expand=True) if rot else j
img = over(img, jet(150, 8), 10, 505, BAD, KEEP, (255, 110, 60))       # the wingman, further away, clear of the coin
img = over(img, jet(350, 8), -50, 545, BAD, KEEP, (255, 110, 60))      # the lead, close
hum = np.asarray(Image.open(CUT.parent / 'cut2' / 'uni_m5.png').convert('RGBA')).copy()
n_, lab_, st_, _ = cv2.connectedComponentsWithStats((hum[..., 3] > 40).astype(np.uint8))          # keep the robot, drop stray parts
big = 1 + int(np.argmax(st_[1:, 4])); hum[..., 3] = np.where(lab_ == big, hum[..., 3], 0)
hum = Image.fromarray(hum); hum = hum.crop(hum.getbbox()); hum = hum.resize((265, int(hum.height * 265 / hum.width)), Image.LANCZOS)
img = over(img, hum, 1030, 330, GOOD, KEEP, (255, 190, 120))
sol = Image.open(CUT.parent / 'cut2' / 'lumi21_crop2.png').convert('RGBA'); sa = np.asarray(sol).copy()
n_, lab_, st_, _ = cv2.connectedComponentsWithStats((sa[..., 3] > 40).astype(np.uint8)); big = 1 + int(np.argmax(st_[1:, 4])); sa[..., 3] = np.where(lab_ == big, sa[..., 3], 0)   # robot + panel, not the worker
sol = Image.fromarray(sa); sol = sol.crop(sol.getbbox()); sol = sol.resize((330, int(sol.height * 330 / sol.width)), Image.LANCZOS); img = over(img, sol, 960, 480, GOOD, KEEP + .1, (255, 200, 140))
noz = scaled(CUT / 'good_x_nozzle.png', h=125); _na = np.asarray(noz).copy(); _h, _w = _na.shape[:2]      # v7: soft vignette, no box edge
_gy, _gx = np.mgrid[0:_h, 0:_w]; _na[..., 3] = (_na[..., 3] * np.clip(np.exp(-(((_gx - _w / 2) / (_w * .42)) ** 2 + ((_gy - _h / 2) / (_h * .45)) ** 2) ** 1.5) * 1.3, 0, 1)).astype(np.uint8)
img = over(img, Image.fromarray(_na), 1150, 262, GOOD, KEEP, (255, 190, 120), op=.55)   # a quiet detail at the edge
# ---------- the band: black above, images from just under the title down to the planet ----------
# v7: the top edge is no longer flat. It follows the shape of the glow around a sunrise: an elliptical dome centred on the sun,
# highest above the sun and falling away to the sides, with a long, soft falloff (no visible line)
_ex, _ey = float(os.environ.get('RX', 1150)), float(os.environ.get('RY', 290)); _sx, _sy = 640, float(os.environ.get('APEX', 470))
_e = np.sqrt(((xx - _sx) / _ex) ** 2 + (np.clip(_sy - yy, 0, None) / _ey) ** 2)
band = np.clip((1.0 - _e) / (1.0 - float(os.environ.get('E0', .5))), 0, 1); band = (band * band * (3 - 2 * band))[..., None]
img = img * band
# ---------- planet and a sunrise as photographed from orbit ----------
TILT = np.radians(3.0)                                              # the horizon tilts a little, as in ISS frames
import os; PR = float(os.environ.get('PR', 620)); SX, SY = 640, float(os.environ.get('APEX', 540))   # v7: a rounder arch than v6 (R 900)
PCX, PCY = SX + PR * np.sin(TILT), SY + PR * np.cos(TILT)
dist = np.sqrt((xx - PCX) ** 2 + (yy - PCY) ** 2); h_ = (dist - PR)[..., None]; above = (h_ > 0)
ang = np.abs(np.arctan2(xx - PCX, PCY - yy) + TILT)                 # angle along the limb from the sun's point
near = np.exp(-(ang / 0.30) ** 2)[..., None]                       # sunlit part of the limb
far = 1 - np.exp(-(ang / 0.55) ** 2)[..., None]                    # night part of the limb
inside = np.clip(-h_ / 1.5, 0, 1)
img = img * (1 - inside)
# planet: night side, with a faint warm terminator near the sun
img += inside * (np.array([3, 4, 9], np.float32) + np.clip(1 + h_ / 60, 0, 1) * near * np.array([90, 38, 22], np.float32))
# atmosphere in layers (heights in px above the limb): orange-red troposphere, pale yellow-white, blue stratosphere, then black
hp = np.clip(h_, 0, None)
tropo = np.exp(-(hp / 9) ** 1.3) * np.array([255, 96, 34], np.float32)
whiteband = np.exp(-(((hp - 14) / 9) ** 2)) * np.array([255, 214, 150], np.float32) * .7
strato = np.exp(-(((hp - 30) / 16) ** 2)) * np.array([60, 130, 255], np.float32) * .55
fadeblue = np.exp(-(hp / 75)) * np.array([40, 70, 160], np.float32) * .25
img += above * (tropo + whiteband + strato + fadeblue) * (.12 + 1.05 * near)
# airglow: a thin, faint band floating above the night limb
img += above * np.exp(-(((hp - 22) / 3.5) ** 2)) * far * np.array([90, 160, 110], np.float32) * .18
# warm haze rising from the sunrise point
img += above * np.exp(-(hp / 140)) * near * np.array([255, 150, 80], np.float32) * .4
# the limb line itself, brightest by the sun
img += np.exp(-(h_ / 1.8) ** 2) * np.array([255, 238, 205], np.float32) * (.15 + .95 * near)
# the sun: a hard white point, half hidden by the limb (flattened), bloom, diffraction spikes and a horizontal flare
d = np.sqrt((xx - SX) ** 2 + ((yy - SY) * 1.4) ** 2); vis = np.clip((dist - PR + 3) / 6, 0, 1)
img += (np.exp(-(d / 8) ** 2) * 1400 * vis + np.exp(-(d / 45) ** 1.4) * 220 + np.exp(-(d / 180)) * 70)[..., None] * np.array([1, .94, .82], np.float32)
th = np.arctan2(yy - SY, xx - SX); dd = np.sqrt((xx - SX) ** 2 + (yy - SY) ** 2)
for a0, ln in [(-90, 55), (-45, 40), (-135, 40), (-20, 32), (-160, 32)]:
    img += (np.exp(-((th - np.radians(a0)) / 0.010) ** 2) * np.exp(-dd / ln) * (yy < SY + 2))[..., None] * np.array([255, 225, 190], np.float32) * .6
img += np.exp(-((yy - SY) / 1.8) ** 2)[..., None] * np.exp(-(np.abs(xx - SX) / 260))[..., None] * np.array([255, 205, 160], np.float32) * .7
# ---------- stars: most of them tiny and dim, thinning and fading toward the sunrise; only the darkest sky gets them ----------
rng = np.random.default_rng(11); sky = img.mean(-1)
for _ in range(1600):
    x, y = rng.uniform(0, W), rng.uniform(0, 360); xi, yi = int(x), int(y)
    if sky[yi, xi] > 10: continue
    dsun = np.hypot(x - SX, y - SY); fade = np.clip((dsun - 260) / 420, 0, 1) ** 1.5      # washed out near the sun
    if rng.uniform() > fade: continue
    b = rng.pareto(3.0) * .2 * fade                                                     # many faint, few bright
    if b < .02: continue
    col = np.array([1.0, .96, .9]) if rng.uniform() < .7 else np.array([.85, .92, 1.0])
    r = .6 + min(b, 1) * 1.1; x0, y0 = max(0, xi - 3), max(0, yi - 3)
    gy, gx = np.mgrid[y0:min(H, yi + 4), x0:min(W, xi + 4)]
    img[y0:min(H, yi + 4), x0:min(W, xi + 4)] += (np.exp(-((gx - x) ** 2 + (gy - y) ** 2) / (2 * r * r)) * 255 * min(b, 1.2))[..., None] * col
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT); print(OUT)
