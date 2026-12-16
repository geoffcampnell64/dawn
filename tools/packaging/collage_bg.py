"""Thumbnail background (16 Dec, Geoff): two heavily graded collages behind the title, the coin toss and the dawn.
Left = the worst case, graded dark pre-dawn (near-black indigo -> smoky violet -> ember). Right = the best case, graded warm dawn
(deep rose-brown -> coral -> gold -> cream). Each collage is a loose grid of feathered tiles (soft edges, so it reads as one
image at phone size), the two meet in a soft diagonal, the Earth's limb and a sunrise bloom sit across the bottom, and a dark
band at the top keeps the type readable.
Usage: python3 -I tools/packaging/collage_bg.py PLATES_DIR OUT.png [variant]"""
import sys, pathlib, numpy as np
from PIL import Image, ImageFilter, ImageDraw
P, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); VAR = sys.argv[3] if len(sys.argv) > 3 else 'a'
W, H = 1280, 720
BAD = [(0.0, (5, 4, 14)), (0.35, (28, 14, 48)), (0.62, (82, 30, 70)), (0.82, (168, 58, 44)), (1.0, (236, 140, 92))]
GOOD = [(0.0, (34, 12, 14)), (0.30, (120, 46, 40)), (0.55, (214, 104, 70)), (0.78, (246, 176, 104)), (1.0, (255, 238, 204))]

def gmap(img, stops, gamma=1.0, gain=1.0):
    L = np.asarray(img.convert('L'), np.float32) / 255
    lo, hi = np.percentile(L, [1, 99.5]); L = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1) ** gamma
    out = np.zeros(L.shape + (3,), np.float32)
    for c in range(3): out[..., c] = np.interp(L, [s[0] for s in stops], [s[1][c] for s in stops])
    return Image.fromarray(np.clip(out * gain, 0, 255).astype(np.uint8))

def cover(im, w, h, fx=.5, fy=.5):
    s = max(w / im.width, h / im.height); im = im.resize((int(im.width * s + 1), int(im.height * s + 1)), Image.LANCZOS)
    x = int((im.width - w) * fx); y = int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))

def feather(w, h, r):
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rectangle([r, r, w - r, h - r], fill=255)
    return m.filter(ImageFilter.GaussianBlur(r * .6))

def collage(tiles, stops, gamma, gain, side):
    """tiles: (file, x, y, w, h, focus_x, focus_y). Drawn in order onto black, feathered."""
    c = Image.new('RGB', (W, H), (0, 0, 0))
    for f, x, y, w, h, fx, fy in tiles:
        im = cover(Image.open(P / f).convert('RGB'), w, h, fx, fy)
        c.paste(gmap(im, stops, gamma, gain), (x, y), feather(w, h, 26))
    return c.filter(ImageFilter.GaussianBlur(1.4))   # pushed back a little, so the coin and type sit in front

bad = collage([('bad_hbomb.jpg', -20, 120, 470, 360, .5, .45), ('bad_jets.png', 380, 60, 330, 210, .6, .4),
               ('bad_military.png', 330, 250, 320, 230, .3, .4), ('bad_smog.png', -30, 430, 400, 260, .5, .5),
               ('bad_ewaste.png', 330, 450, 360, 240, .5, .6), ('bad_quarry.png', -40, -40, 460, 200, .5, .5)],
              BAD, 1.05, .92, 'L')
good = collage([('good_baby.png', 840, 90, 460, 330, .55, .45), ('good_girl.png', 600, 40, 300, 250, .35, .35),
                ('good_lab.png', 590, 270, 300, 220, .6, .4), ('good_park.png', 820, 400, 330, 220, .7, .55),
                ('good_reef.png', 1060, 380, 260, 240, .5, .5), ('good_solar.png', 600, 470, 300, 250, .5, .6),
                ('good_microscope.png', 1000, -30, 300, 160, .5, .5)],
               GOOD, .95, .92, 'R')
# soft diagonal seam: bad on the left, good on the right
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
seam = 640 + (yy - H / 2) * -0.35
m = np.clip((xx - (seam - 140)) / 280, 0, 1); m = m * m * (3 - 2 * m)
img = np.asarray(bad, np.float32) * (1 - m[..., None]) + np.asarray(good, np.float32) * m[..., None]
# the dawn: the Earth's limb drawn as a disc low in frame (centre below the bottom edge), a thin warm rim and atmosphere
PCX, PCY, PR = 660, 1745, 1130                      # limb top at y = 615
dist = np.sqrt((xx - PCX) ** 2 + (yy - PCY) ** 2)
inside = np.clip((PR - dist) / 2.0, 0, 1)[..., None]
planet = np.array([6, 6, 12], np.float32) + np.clip((PR - dist) / 400, 0, 1)[..., None] * -4
img = img * (1 - inside) + planet * inside
rim = np.exp(-((dist - PR) / 5) ** 2)[..., None] * np.array([255, 214, 160], np.float32)
atmo = np.exp(-(np.clip(dist - PR, 0, None) / 28) ** 1.3)[..., None] * (dist > PR)[..., None] * np.array([255, 120, 70], np.float32) * .55
img = img + rim * .9 + atmo
cx, cy = 700, 612; d = np.sqrt((xx - cx) ** 2 + ((yy - cy) * 2.2) ** 2)
bloom = np.exp(-(d / 300) ** 2)[..., None] * np.array([255, 178, 96], np.float32) * .75 * (1 - inside * .85)
img = img + bloom
top = np.clip(1 - yy / 330, 0, 1)[..., None] ** 1.4 * .62
img = img * (1 - top)
vig = 1 - .45 * (((xx - W / 2) / (W * .62)) ** 2 + ((yy - H * .55) / (H * .75)) ** 2)
img = img * np.clip(vig, .35, 1)[..., None]
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT); print(OUT)
