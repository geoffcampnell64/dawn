"""Thumbnail background v4 (round 7: Unitree frame assembling the motor, no tray; fusion and nozzle swapped, fusion brighter;
the Luminous LUMI robot from a press photo holding a panel (side view); black at the top for the type, colour strongest at the
bottom like a real sunrise). Based on v3: (16 Dec, round 6 notes: no baby; every image and cut-out graded but keeping some of its own colour; virus top-left as the
unmistakable CDC SARS-CoV-2 illustration (public domain), jets bottom-left; on the right the two robots at work, the nozzle engineer
and fusion only; a smoother vertical gradient into space). Based on v2: (16 Dec, Geoff's notes): cut-out subjects, not squares; the worst case on the left is mostly Ivy Mike
with the film's jets cut out across it and a real virus micrograph; the best case on the right is the film's own motifs: the
Unitree humanoid at work over its parts tray, the solar-install robot holding a panel, the engineer standing in the rocket
nozzle (burst), fusion as glowing light (tokamak plasma, W7-X), medicine (cell culture, brain scan) and the baby; then a band
of dark space above a real-looking planet limb with a thin atmosphere and the sunrise.
Cut-outs: rembg isnet-general-use + alpha matting (humanoid, nozzle engineer), a colour key for the jets (clean blue sky) and
for the solar robot + its panel (yellow body + navy cells, connected components touching the robot).
Usage: python3 -I tools/packaging/collage_v2.py PLATES_DIR CUT_DIR OUT.png"""
import sys, pathlib, numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw
P, CUT, OUT = (pathlib.Path(a) for a in sys.argv[1:4]); W, H = 1280, 720
BAD = [(0.0, (4, 3, 10)), (0.35, (30, 12, 44)), (0.62, (92, 30, 62)), (0.84, (196, 70, 44)), (1.0, (252, 170, 110))]
GOOD = [(0.0, (30, 12, 16)), (0.32, (118, 48, 42)), (0.58, (218, 112, 72)), (0.8, (248, 184, 112)), (1.0, (255, 242, 214))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

KEEP = 0.4   # share of each image's own colour kept under the grade
def gmap(rgb, stops, gamma=1.0):
    L = rgb.astype(np.float32).mean(-1) / 255; L = np.clip(L, 0, 1) ** gamma
    out = np.zeros(L.shape + (3,), np.float32)
    for c in range(3): out[..., c] = np.interp(L, [s[0] for s in stops], [s[1][c] for s in stops])
    return out
def cover(im, w, h, fx=.5, fy=.5):
    s = max(w / im.width, h / im.height); im = im.resize((int(im.width * s + 1), int(im.height * s + 1)), Image.LANCZOS)
    x = int((im.width - w) * fx); y = int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))
def over(base, rgba, x, y, mix_grade=None, stops=None, keep=0.0, rim=None, op=1.0):
    """Composite an RGBA cut-out at (x,y); grade it (keep = share of its own colour kept) and add a rim light."""
    a = np.asarray(rgba, np.float32); rgb, al = a[..., :3], a[..., 3:] / 255 * op
    if stops:
        tint = np.array([1.0, .80, .62], np.float32) if stops is GOOD else np.array([.85, .62, .78], np.float32)   # one light for each side
        rgb = gmap(rgb, stops) * (1 - keep) + rgb.mean(-1, keepdims=True) * tint * keep * 1.1 + (rgb - rgb.mean(-1, keepdims=True)) * keep * .5
    if rim is not None:   # light from the side of the scene it faces: brighten the alpha edge
        e = np.asarray(Image.fromarray((al[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(2)), np.float32)[..., None] / 255
        rgb = rgb + e * np.array(rim, np.float32) * 0.5
    h, w = al.shape[:2]; x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return base
    sub = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x))
    base[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - al[sub]) + rgb[sub] * al[sub]; return base
def soft_panel(base, im, x, y, w, h, stops, op, r=60, fx=.5, fy=.5):
    t = cover(im, w, h, fx, fy); m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).ellipse([r * 1.1, r * 1.1, w - r * 1.1, h - r * 1.1], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(r)); rgba = Image.fromarray(np.dstack([gmap(np.asarray(t), stops).clip(0, 255).astype(np.uint8), np.asarray(m)]))
    return over(base, rgba, x, y, op=op)
def scaled(p, w=None, h=None):
    im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox())
    s = (w / im.width) if w else (h / im.height); return im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)

# ---------- sky: two graded halves meeting in a soft diagonal ----------
img = np.zeros((H, W, 3), np.float32)
seam = 660 + (yy - H / 2) * -0.3; m = np.clip((xx - (seam - 150)) / 300, 0, 1); m = m * m * (3 - 2 * m)
# LEFT: Ivy Mike fills it
mike = cover(Image.open(P / 'bad_hbomb.jpg').convert('RGB'), 860, 720, .5, .42)
mk = np.asarray(mike, np.float32); left = np.zeros_like(img); left[:, :860] = gmap(mk, BAD, 1.05) * (1 - KEEP * .7) + mk * KEEP * .7
# RIGHT: warm dawn sky, graded medicine/fusion panels as soft light
right = np.zeros_like(img)
sky = np.clip(1 - yy / 620, 0, 1)[..., None] ** 1.2; right += np.array([70, 26, 40]) * sky + np.array([235, 130, 80]) * (1 - sky)   # dawn sky: rose above, coral-gold low
# fusion: the plasma rings as glows (screened)
for f, x, y, w, op in []:
    t = np.asarray(cover(Image.open(P / f).convert('RGB'), w, w), np.float32); d = np.sqrt((np.mgrid[0:w, 0:w][1] - w / 2) ** 2 + (np.mgrid[0:w, 0:w][0] - w / 2) ** 2)
    mask = np.clip(1 - d / (w / 2), 0, 1)[..., None] ** .9 * op; g = np.clip((gmap(t, GOOD) * (1 - KEEP) + t * KEEP) * 1.7, 0, 255)   # brighter
    sub = right[y:y + w, x:x + w]; hh, ww = sub.shape[:2]; right[y:y + hh, x:x + ww] = 255 - (255 - sub) * (1 - g[:hh, :ww] / 255 * mask[:hh, :ww])
img = left * (1 - m[..., None]) + right * m[..., None]
PCX, PCY, PR = 660, 1745, 1130                                   # limb top at y = 615
dist = np.sqrt((xx - PCX) ** 2 + (yy - PCY) ** 2)
space = np.clip((dist - PR) / 150, 0, 1)[..., None]               # 0 at the limb -> 1 150 px above: dark space band
vert = (np.clip((yy - 40) / 520, 0, 1) ** 1.35)[..., None]                       # black at the top -> full colour low
img = img * (0.10 + 0.90 * vert)
# sunrise air: a warm band hugging the limb across the whole width (deep red on the left, orange-gold on the right)
air = np.exp(-(np.clip(dist - PR, 0, None) / 120) ** 1.2)[..., None]
hue = np.clip(xx / W, 0, 1)[..., None]; airc = np.array([150, 30, 60], np.float32) * (1 - hue) + np.array([255, 140, 60], np.float32) * hue
img = img + air * airc * .55
# fusion (brighter, after the darkening so it glows): the tokamak plasma screened in, centre right of the seam
FX, FY, FW = 585, 205, 270
t = np.asarray(cover(Image.open(P / 'good_x_tokamak.jpg').convert('RGB'), FW, FW), np.float32); gy, gx = np.mgrid[0:FW, 0:FW]
fm = np.clip(1 - np.sqrt((gx - FW / 2) ** 2 + (gy - FW / 2) ** 2) / (FW / 2), 0, 1)[..., None] ** .8
fg = np.clip((gmap(t, GOOD) * (1 - KEEP) + t * KEEP) * 1.35, 0, 255)
img[FY:FY + FW, FX:FX + FW] = 255 - (255 - img[FY:FY + FW, FX:FX + FW]) * (1 - fg / 255 * fm)
# ---------- cut-outs ----------
# jets: rembg cut (bad_jets.png in CUT), caption strip removed, blue sky spill pulled out of the edge pixels
jets = Image.open(CUT / 'bad_jets.png').convert('RGBA'); jw, jh = jets.size; jets = jets.crop((0, 0, jw, int(jh * .86))); jets = jets.crop(jets.getbbox())
ja = np.asarray(jets, np.float32).copy(); edge = (ja[..., 3] > 5) & (ja[..., 3] < 250)
gray = ja[..., :3].mean(-1, keepdims=True); ja[..., :3] = np.where(edge[..., None], gray, ja[..., :3])          # despill: edges to grey
ja[..., 3] = np.clip((ja[..., 3] - 60) * 1.4, 0, 255)                                                           # tighten the matte
jets = Image.fromarray(ja.astype(np.uint8)); jets = jets.resize((330, int(330 * jets.height / jets.width)), Image.LANCZOS)
img = over(img, jets, -30, 470, stops=BAD, keep=KEEP, rim=(255, 110, 60))
# virus (top left): the CDC SARS-CoV-2 illustration (Alissa Eckert & Dan Higgins, CDC, public domain), already cut out
vir = scaled(P / 'virus_cdc.png', w=250); img = over(img, vir, 60, 70, stops=BAD, keep=KEEP + .15, rim=(255, 120, 70))
# humanoid at work over its tray (Unitree, F23 36 s), right side, rim-lit by the sunrise
hum = np.asarray(Image.open(CUT / 'uni_m5.png').convert('RGBA')).copy()          # F23 5 s: both hands seating parts on the motor
hum[..., 3] = np.clip((hum[..., 3].astype(np.float32) - 90) * 1.6, 0, 255).astype(np.uint8)
hum = Image.fromarray(hum); hum = hum.crop(hum.getbbox()); s_ = 270 / hum.width; hum = hum.resize((270, int(hum.height * s_)), Image.LANCZOS)
img = over(img, hum, 1012, 238, stops=GOOD, keep=KEEP, rim=(255, 190, 120))
# the solar-install robot with its panel (top-down, so it reads as a flat icon), lower right
sol = scaled(CUT / 'lumi21_full.png', w=300); img = over(img, sol, 1030, 470, stops=GOOD, keep=KEEP + .1, rim=(255, 200, 140))   # Luminous LUMI, Goorambat (press photo, Luminous / create digital)
# the engineer in the rocket nozzle (burst), centre right
noz = scaled(CUT / 'good_x_nozzle.png', h=215); img = over(img, noz, 770, 175, stops=GOOD, keep=KEEP, rim=(255, 190, 120))
# ---------- space and the planet ----------
inside = np.clip((PR - dist) / 1.5, 0, 1)[..., None]
lit = np.clip(1 - (xx - 700) ** 2 / 900 ** 2, 0, 1)[..., None] * np.clip(1 - (PR - dist) / 90, 0, 1)[..., None]
planet = np.array([5, 6, 12], np.float32) + lit * np.array([60, 34, 30], np.float32)
img = img * (1 - inside) + planet * inside
img += np.exp(-((dist - PR) / 3.2) ** 2)[..., None] * np.array([255, 226, 180], np.float32) * .95                 # rim
img += (np.exp(-(np.clip(dist - PR, 0, None) / 22) ** 1.2) * (dist > PR))[..., None] * np.array([90, 150, 255], np.float32) * .28   # thin blue air
cx, cy = 700, 612; d = np.sqrt((xx - cx) ** 2 + ((yy - cy) * 2.4) ** 2)
img += np.exp(-(d / 230) ** 2)[..., None] * np.array([255, 180, 100], np.float32) * .85                           # sunrise

Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT); print(OUT)
