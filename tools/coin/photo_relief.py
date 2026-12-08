"""Turn the two reference photos into coin height maps (white = high), plus a polish mask for the ball of light.
Depth: Depth Anything V2 small (ONNX, CPU). Usage: python3 -I photo_relief.py MODEL OUTDIR"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
from scipy import ndimage as nd

MODEL, OUT = sys.argv[1], sys.argv[2]
REF = '/home/user/Dawn/refs/coin/'
sess = ort.InferenceSession(MODEL)
S = 1024; C = S / 2; R = S / 2 - 8

def depth(img, long=770):
    w, h = img.size; k = long / max(w, h)
    W, H = int(w * k) // 14 * 14, int(h * k) // 14 * 14
    a = np.asarray(img.convert('RGB').resize((W, H), Image.BICUBIC), np.float32) / 255
    a = (a - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = sess.run(None, {'pixel_values': a.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    return np.asarray(Image.fromarray(d).resize(img.size, Image.BICUBIC))  # relative inverse depth: higher = nearer

yy, xx = np.mgrid[0:S, 0:S]; rr = np.hypot(xx - C + 0.5, yy - C + 0.5)
def frame(field):
    """field: emblem heights 0..1 inside the inner disc. Adds base, raised rim, bevel, beads. Returns 0..255."""
    h = np.full((S, S), 70.0)
    inner = rr < R * 0.84
    h[inner] = 70 + field[inner] * 150
    h[(rr >= R * 0.9) & (rr < R)] = 205
    h[(rr >= R * 0.875) & (rr < R * 0.9)] = 120
    for i in range(140):
        a = i / 140 * 2 * np.pi; bx, by = C + np.cos(a) * R * 0.86, C + np.sin(a) * R * 0.86
        h[np.hypot(xx - bx, yy - by) < R * 0.009] = 170
    h[rr >= R] = 0
    h = nd.gaussian_filter(h, 1.2)
    return h

def norm(a, m):
    lo, hi = np.percentile(a[m], 2), np.percentile(a[m], 99.5)
    return np.clip((a - lo) / (hi - lo + 1e-6), 0, 1)

# ---------- HEADS: the open hand with the ball of light ----------
hand = Image.open(REF + 'hand_orb_stock_ref.webp').convert('RGB')
d = depth(hand)
lum = np.asarray(hand.convert('L'), np.float32) / 255
# crop around hand + ball, framed so the wrist runs out of the coin at lower left (no straight cut edge inside the disc)
cxh, cyh, side = 300, 232, 430
n_ = int(R * 1.68)
def crop(a, fill):
    pad = np.pad(a, 300, mode='constant', constant_values=fill)
    return np.asarray(Image.fromarray(pad.astype(np.float32)).crop((cxh - side // 2 + 300, cyh - side // 2 + 300, cxh + side // 2 + 300, cyh + side // 2 + 300)).resize((n_, n_), Image.BICUBIC))
dc, lc = crop(d, float(d.min())), crop(lum, 0.0)
t = np.percentile(d, 58); m = dc > t
m = nd.binary_opening(m, iterations=3); m = nd.binary_fill_holes(m)
lab, n = nd.label(m); keep = np.argsort(nd.sum(m, lab, range(1, n + 1)))[::-1][:2] + 1; m = np.isin(lab, keep)
# a struck relief: rounded shoulder from the silhouette + the depth model's forms + the photo's own light
edge = np.clip(nd.distance_transform_edt(m) / 28, 0, 1); shoulder = np.sin(edge * np.pi / 2)
hh = (0.42 * shoulder + 0.4 * norm(dc, m) + 0.25 * norm(nd.gaussian_filter(lc, 2), m)) * m
# the ball: brightest compact blob -> a true dome, the highest point on the coin
ball = nd.binary_opening(lc > 0.93, iterations=4); lab, n = nd.label(ball)
if n:
    k = np.argmax(nd.sum(ball, lab, range(1, n + 1))) + 1; by, bx = nd.center_of_mass(lab == k); br = np.sqrt((lab == k).sum() / np.pi) * 1.05
    yy2, xx2 = np.mgrid[0:hh.shape[0], 0:hh.shape[1]]; q = 1 - ((xx2 - bx) ** 2 + (yy2 - by) ** 2) / br ** 2
    dome = np.sqrt(np.clip(q, 0, 1)); hh = np.maximum(hh, (q > 0) * (0.75 + 0.25 * dome)); ballmask = q > 0
else: ballmask = np.zeros_like(m)
# fine skin detail from the photo itself, only on the subject
detail = (lc - nd.gaussian_filter(lc, 3)) * 0.35
hh = np.clip(hh + detail * m * ~ballmask, 0, 1); hh = nd.gaussian_filter(hh, 1.0)
field = np.zeros((S, S)); o = int(C - hh.shape[0] / 2); field[o:o + hh.shape[0], o:o + hh.shape[1]] = hh
Hh = frame(field)
pol = np.zeros((S, S)); pol[o:o + hh.shape[0], o:o + hh.shape[1]] = ballmask
Image.fromarray(Hh.astype(np.uint8)).save(OUT + '/heads_height.png')
Image.fromarray((pol * 255).astype(np.uint8)).save(OUT + '/heads_polish.png')

# ---------- TAILS: the crowd of skulls, taken from the coin photo ----------
sk = Image.open(REF + 'skull_crowd_coin_ref.webp').convert('RGB')
cx, cy, cr = 758, 1048, 400  # inner field of the photographed coin (inside its rim)
sq = sk.crop((cx - cr, cy - cr, cx + cr, cy + cr))
d = depth(sq, 700); l = np.asarray(sq.convert('L'), np.float32) / 255
n_ = int(R * 1.68); dz = np.asarray(Image.fromarray(d).resize((n_, n_), Image.BICUBIC)); lz = np.asarray(Image.fromarray(l).resize((n_, n_), Image.BICUBIC))
yy2, xx2 = np.mgrid[0:n_, 0:n_]; disc = np.hypot(xx2 - n_ / 2, yy2 - n_ / 2) < n_ / 2
# depth model gives the big forms; the photo's own light and patina give the carved detail
base = norm(nd.gaussian_filter(dz, 2), disc)
det = norm(lz, disc) - nd.gaussian_filter(norm(lz, disc), 6)
ts = np.clip(0.75 * base + 0.9 * det + 0.1, 0, 1) * disc
field = np.zeros((S, S)); o = int(C - n_ / 2); field[o:o + n_, o:o + n_] = ts
Image.fromarray(frame(field).astype(np.uint8)).save(OUT + '/tails_height.png')

# ---------- quick flat preview: one raking light, aged metal (dark recesses) ----------
def shade(hm, polish=None):
    h = nd.gaussian_filter(hm.astype(np.float32), 1.0)
    gy, gx = np.gradient(h); nx, ny = -gx * 0.06, -gy * 0.06; nz = np.ones_like(h); L = np.array([0.62, -0.5, 0.6]); L /= np.linalg.norm(L)
    dif = np.clip((nx * L[0] + ny * L[1] + nz * L[2]) / np.sqrt(nx ** 2 + ny ** 2 + 1), 0, 1)
    cav = np.clip((h - nd.gaussian_filter(h, 8)) / 20 + 0.5, 0, 1)  # patina: recesses dark, high points worn bright
    v = (18 + 235 * dif ** 1.5) * (0.55 + 0.45 * cav)
    if polish is not None: v = np.where(polish > 0, 70 + 185 * dif ** 3, v)  # mirror ball: black except where it catches the key
    rgb = np.stack([v * 1.0, v * 0.95, v * 0.86], -1); rgb[hm == 0] = [10, 8, 7]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
def patina(hm):
    h = hm.astype(np.float32); cav = np.clip((h - nd.gaussian_filter(h, 8)) / 18 + 0.5, 0, 1)
    v = (0.42 + 0.58 * cav) * 255; v[hm == 0] = 0
    return Image.fromarray(v.astype(np.uint8))
for k in ('heads', 'tails'): patina(np.asarray(Image.open(OUT + f'/{k}_height.png'))).save(OUT + f'/{k}_patina.png')
a = shade(np.asarray(Image.open(OUT + '/heads_height.png')), pol); b = shade(np.asarray(Image.open(OUT + '/tails_height.png')))
sheet = Image.new('RGB', (2200, 1150), (10, 8, 7)); sheet.paste(a, (60, 60)); sheet.paste(b, (1116, 60)); sheet.save(OUT + '/faces_v03_preview.png')
print('ok')
