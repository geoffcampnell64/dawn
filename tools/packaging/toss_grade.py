"""Grade the real toss frames (renders/coin/TOSS_thumb: frame 12 = tails square, 18 = edge-on, 24 = heads square, 15 deg apart)
with the same look as coin_grade.py: frames showing tails in steel, the edge and heads frames in gold, glint on heads square.
Usage: python3 -I tools/packaging/toss_grade.py SRC_DIR OUT_DIR   (writes toss_12_g.png ... toss_24_g.png)"""
import sys, pathlib, shutil
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import coin_grade as cg
# a brighter steel than the film stills: the skulls must read at phone size (Geoff, 16 Dec)
cg.STEEL_BRIGHT = [(0.00, (8, 10, 18)), (0.30, (40, 46, 62)), (0.60, (110, 120, 142)), (0.85, (186, 196, 214)), (1.00, (236, 242, 250))]
import numpy as np, cv2
from PIL import Image
def grade_skull(i):
    """Tails frames, final master (Geoff, 16 Dec: "it doesn't quite read as skulls"). The edge-scale unsharp mask turned the
    overlapping skulls into busy texture at thumbnail size. Instead: smooth away the brushed-metal lines (bilateral), lift relief at
    the scale of a whole skull (domes bright, sockets and gaps dark), an S-curve, and dim the outer skulls so the middle ones lead."""
    im = Image.open(out / f'toss_{i}.png').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((900, 900), Image.LANCZOS)
    a = np.asarray(im.getchannel('A')); L = np.asarray(im.convert('L'), np.uint8)
    d = cv2.bilateralFilter(L, 9, 40, 9).astype(np.float32) / 255
    rel = d + 2.0 * (d - cv2.GaussianBlur(d, (0, 0), 14)); s = 1 / (1 + np.exp(-(rel - .55) * 12))
    h, w = d.shape; yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    s = s * np.where(r < .86, 1 - .45 * np.clip((r - .35) / .5, 0, 1) ** 1.5, 1.0)
    m = a > 128; lo, hi = np.percentile(s[m], [2, 99.5]); s = np.clip((s - lo) / (hi - lo), 0, 1)
    rgb = cg.gmap(s, cg.STEEL_BRIGHT); o = Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).convert('RGBA'); o.putalpha(Image.fromarray(a))
    if i == 12: o = spotlight(o)
    o.save(out / f'toss_{i}_g.png'); print(f'toss_{i} (skull grade)')
def spotlight(img, CX=.525, CY=.52, RX=.165, RY=.235, dim=.72, mix=.7):
    """Tails square only (Geoff picked S1, 16 Dec): the centre skull leads. The other skulls drop to 72 %, the centre skull's tones
    go through an S-curve (bone up, sockets down), blended 70 % with a soft elliptical mask; the coin rim is left alone."""
    A = np.asarray(img, np.float32); rgb, a = A[..., :3], A[..., 3:]; h, w = rgb.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    m = np.exp(-(((xx / w - CX) / RX) ** 2 + ((yy / h - CY) / RY) ** 2) ** 1.2)[..., None]
    rim = (np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)) > .88)[..., None]
    L = rgb.mean(-1, keepdims=True) / 255; S_ = 1 / (1 + np.exp(-(L - .45) * 9)); S_ = (S_ - S_.min()) / (S_.max() - S_.min())
    bone = S_ * np.array([238, 244, 252]) + (1 - S_) * np.array([6, 8, 14])
    o = rgb * (dim + (1 - dim) * m); o = o * (1 - m * mix) + bone * m * mix; o = np.where(rim, rgb, o)
    return Image.fromarray(np.concatenate([np.clip(o, 0, 255), a], -1).astype(np.uint8))
HERO = pathlib.Path(__file__).resolve().parents[2] / 'renders' / 'coin' / 'skull_hero' / 'skull_hero_final.png'
def hero_skull():
    """Geoff picked the re-render (16 Dec, option g: the film's raking key plus a tight spot on the centre skull). Gradient-mapping it
    to dark steel dulled it, so it is used nearly as rendered: a slight cool tint only, to sit with the other steel frames."""
    im = Image.open(HERO).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((900, 900), Image.LANCZOS)
    A = np.asarray(im, np.float32); A[..., :3] *= np.array([.94, .97, 1.0], np.float32)
    Image.fromarray(A.clip(0, 255).astype(np.uint8)).save(out / 'toss_12_g.png'); print('toss_12 (hero render)')
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
cg.SRC, cg.OUT = out, out
for i in range(12, 25):
    shutil.copy(src / f'{i}.png', out / f'toss_{i}.png')
    # tilted faces catch less of the key, so they get a gentler curve than the square ones
    if i == 12 and HERO.exists(): hero_skull()                   # face-on tails: the dedicated Blender render (tools/coin/coin_skull_hero.py)
    elif i == 12: grade_skull(i)                                # fallback: skull grade + centre-skull spotlight
    elif i < 18: cg.grade(f'toss_{i}', cg.STEEL_BRIGHT, False, 0.95)   # tilted tails keep the earlier grade (the skull grade turns them near-black)
    else: cg.grade(f'toss_{i}', cg.GOLD, i == 24, 1.12 if i in (18, 19, 24) else 1.45)
