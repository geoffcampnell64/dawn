"""Coin stills graded for thumbnails so the reliefs read at phone size (16 Dec, Geoff: "more readable icons").
The renders are near-white silver, so a CSS tint flattens them. Here each one gets local contrast first (a wide unsharp mask
lifts the relief: hand, sphere, skulls), then a gradient map: heads = deep bronze -> gold -> pale champagne (the good face),
tails = near-black blue-steel -> gunmetal -> cool silver (the dark face). A thin warm rim light and one small specular glint
are added on heads only; the big soft glow lives in the HTML behind the coin, not on it.
Usage: python3 -I tools/packaging/coin_grade.py SRC_DIR OUT_DIR"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

SRC = OUT = None
if __name__ == '__main__':
    SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
GOLD = [(0.00, (40, 22, 8)), (0.30, (118, 72, 24)), (0.58, (205, 150, 62)), (0.80, (240, 204, 128)), (1.00, (255, 244, 214))]
STEEL = [(0.00, (4, 5, 9)), (0.40, (22, 26, 36)), (0.70, (62, 70, 88)), (0.90, (118, 128, 148)), (1.00, (176, 186, 204))]

def gmap(lum, stops):
    out = np.zeros(lum.shape + (3,), np.float32)
    xs = [s[0] for s in stops]
    for c in range(3):
        out[..., c] = np.interp(lum, xs, [s[1][c] for s in stops])
    return out

def grade(name, stops, glint, gamma=1.12):
    im = Image.open(SRC / f'{name}.png').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((900, 900), Image.LANCZOS)
    a = im.getchannel('A'); L = im.convert('L')
    L = L.filter(ImageFilter.UnsharpMask(radius=28, percent=170, threshold=0))   # relief: local contrast
    L = L.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))      # crisp detail
    lum = np.asarray(L, np.float32) / 255
    lo, hi = np.percentile(lum[np.asarray(a) > 128], [2, 99.5]); lum = np.clip((lum - lo) / (hi - lo), 0, 1) ** gamma
    rgb = gmap(lum, stops)
    img = Image.fromarray(rgb.clip(0, 255).astype(np.uint8), 'RGB').convert('RGBA'); img.putalpha(a)
    if glint:
        w, h = img.size
        # warm rim from the lower edge (the dawn below it)
        rim = Image.new('L', img.size, 0); d = ImageDraw.Draw(rim)
        d.ellipse([w * .02, h * .02, w * .98, h * .98], outline=255, width=max(3, w // 90))
        grad = Image.linear_gradient('L').resize(img.size)          # 0 at top, 255 at bottom
        rim = Image.fromarray((np.asarray(rim, np.float32) * np.asarray(grad, np.float32) / 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 180))
        warm = Image.new('RGBA', img.size, (255, 196, 120, 0)); warm.putalpha(rim)
        img = Image.alpha_composite(img, warm)
        # one small four-point glint on the upper-left rim
        g = Image.new('L', img.size, 0); d = ImageDraw.Draw(g); cx, cy, r = w * .2, h * .17, w * .11
        d.polygon([(cx - r, cy), (cx, cy - r * .07), (cx + r, cy), (cx, cy + r * .07)], fill=255)
        d.polygon([(cx, cy - r * .7), (cx + r * .06, cy), (cx, cy + r * .7), (cx - r * .06, cy)], fill=255)
        g = g.filter(ImageFilter.GaussianBlur(w / 400)); d2 = ImageDraw.Draw(g); d2.ellipse([cx - r * .1, cy - r * .1, cx + r * .1, cy + r * .1], fill=255)
        g = g.filter(ImageFilter.GaussianBlur(w / 900))
        white = Image.new('RGBA', img.size, (255, 250, 236, 0)); white.putalpha(g)
        img = Image.alpha_composite(img, white)
    img.save(OUT / f'{name}_g.png'); print(name)

if __name__ == '__main__':
    for n in ['a_heads_face_on', 'c_heads_three_quarter', 'g_heads_45']: grade(n, GOLD, True)
    for n in ['e_edge_on_midflip']: grade(n, GOLD, False)
    for n in ['b_tails_face_on', 'd_tails_three_quarter', 'g_tails_45']: grade(n, STEEL, False, 2.1)
