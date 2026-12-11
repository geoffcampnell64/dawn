"""Part Four, Review 6 data (Geoff's P4 v05 notes, batch 3). Writes:
  motion/src/p4/lawson.json         fusion triple product vs ion temperature: Q_sci contours (Wurzel & Hsu 2022 method: peaked
                                    profiles nu_T=3, nu_n=0.2, low-impurity Z_eff=1.5, Zbar=1.2, eta_abs=0.9, Bosch-Hale D-T) and
                                    the measured records (their Table 6, peak values n_i0 T_i0 tau_E*), for P4-030
  motion/public/p4/sun_world_v2.png the Global Solar Atlas map (p4/sun_world.png) recoloured to a sunlight ramp: the atlas
                                    colour is read back to a 0..1 value along its own green -> yellow -> red -> pink ramp (hue)
  motion/public/p4/sunzia_dem.png   SRTM heights (AWS Terrain Tiles, terrarium z8) over the P4-016 frame, 16-bit in R/G
  motion/public/p4/sunzia_tex.jpg   hypsometric tint x hillshade of the same, the 3D survey's ground
  motion/src/p4/routes.json         60 candidate routes (least-cost paths on slope cost, each with its own seeded cost noise)
                                    + the chosen one, in DEM pixel coordinates (0..1)
Usage: python3 -I tools/data/p4_r6_data.py ROOT"""
import io, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(sys.argv[1]); PUB = ROOT / 'motion/public'; SRC = ROOT / 'motion/src/p4'

# ---------------- 1. Lawson: contours + records ----------------
def sv(T):
    BG, mr = 34.3827, 1124656; C = [1.17302e-9, 1.51361e-2, 7.51886e-2, 4.60643e-3, 1.35e-2, -1.0675e-4, 1.366e-5]
    T = np.maximum(T, 0.2)
    th = T / (1 - T * (C[1] + T * (C[3] + T * C[5])) / (1 + T * (C[2] + T * (C[4] + T * C[6]))))
    xi = (BG ** 2 / (4 * th)) ** (1 / 3); return C[0] * th * np.sqrt(xi / (mr * T ** 3)) * np.exp(-3 * xi) * 1e-6
nn, nT = 0.2, 3.0; lB = 2 / (4 * nn + nT + 2); lK = 1 / (1 + nn + nT); Zeff, Zb, eta = 1.5, 1.2, 0.9
xs = np.linspace(0, 1, 2001)[:-1] + 0.00025
lF = lambda T0: np.trapezoid((1 - xs ** 2) ** (2 * nn) * sv(T0 * (1 - xs ** 2) ** nT) * 2 * xs, xs) / sv(T0)
EF, fc, CB, keV = 17.6e3 * 1.602e-16, 3.5 / 17.6, 5.34e-37, 1.602e-16
def ntt(T, Q):
    d = lF(T) * (fc + eta / Q) * sv(T) * EF / 4 - lB * CB * Zeff * Zb ** 2 * np.sqrt(T)
    return 1.5 * lK * (1 + Zb) * T * keV / d * T if d > 0 else None
cont = {}
for name, Q in [('0.1', 0.1), ('1', 1), ('2', 2), ('5', 5), ('10', 10), ('ign', 1e12)]:
    pts = []
    for T in np.concatenate([np.linspace(2, 10, 81), np.linspace(10.25, 60, 200)]):
        v = ntt(T, Q)
        if v is not None and v < 2.2e22: pts.append([round(float(T), 2), float('%.4g' % v)])
    cont[name] = pts
# records: Wurzel & Hsu (2022) Table 6 (tokamaks, stellarators), peak ion temperature and n_i0 T_i0 tau_E*
REC = [('T-3', 1969, 0.3, 2.0e16), ('PLT', 1976, 1.54, 3.2e18), ('Alcator C', 1984, 1.5, 1.6e20), ('JET', 1991, 18.6, 6.1e20),
       ('TFTR', 1994, 44.0, 5.3e20), ('JT-60U', 1994, 37.0, 4.7e20), ('TFTR', 1995, 43.0, 7.9e20), ('JT-60U', 1996, 45.0, 5.1e20),
       ('JET', 1997, 28.0, 4.7e20), ('DIII-D', 1997, 18.1, 3.7e20), ('JT-60U', 1998, 16.8, 5.6e20), ('W7-AS', 2002, 2.27, 1.5e19),
       ('LHD', 2008, 0.47, 5.2e19), ('KSTAR', 2014, 2.0, 9.6e18), ('C-Mod', 2016, 6.0, 6.5e19), ('ASDEX-U', 2016, 8.0, 2.2e19),
       ('EAST', 2017, 2.1, 9.6e18), ('W7-X', 2017, 3.5, 6.2e19)]
json.dump({'source': 'Wurzel & Hsu, Phys. Plasmas 29, 062103 (2022), Table 6 and Sec. IV; contours recomputed with their profile/impurity model',
           'contours': cont, 'records': [[n, y, t, v] for n, y, t, v in REC]}, open(SRC / 'lawson.json', 'w'), separators=(',', ':'))
print('lawson ok', {k: len(v) for k, v in cont.items()})

# ---------------- 2. sunlight recolour ----------------
im = np.asarray(Image.open(PUB / 'p4/sun_world.png').convert('RGBA')).astype(np.float32)
rgb, a = im[..., :3] / 255, im[..., 3]
mx, mn = rgb.max(-1), rgb.min(-1); d = np.maximum(mx - mn, 1e-6)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
h = np.where(h > 200, h - 360, h)                                     # pink/magenta (high) wraps below red
v = np.clip((165 - h) / (165 + 35), 0, 1)                            # teal-green 165 -> 0, red 0 -> 0.82, pink -35 -> 1
v = np.asarray(Image.fromarray((v * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
RAMP = [(0.0, (92, 104, 118)), (0.22, (150, 146, 128)), (0.42, (214, 190, 120)), (0.6, (246, 206, 92)), (0.78, (250, 168, 52)), (1.0, (236, 110, 38))]
out = np.zeros(im.shape, np.uint8)
for k in range(3):
    out[..., k] = np.interp(v, [t for t, _ in RAMP], [c[k] for _, c in RAMP]).astype(np.uint8)
out[..., 3] = a.astype(np.uint8)
Image.fromarray(out, 'RGBA').save(PUB / 'p4/sun_world_v2.png'); print('sun ok')

# ---------------- 3. SunZia terrain + routes ----------------
T = json.load(open(SRC / 'terrain.json'))
tx0, ty0 = int(T['X0'] // 256), int(T['Y0'] // 256)
pw, ph = 1920 / T['sx'], 1080 / T['sx']
tx1, ty1 = int((T['X0'] + pw) // 256), int((T['Y0'] + ph) // 256)
cache = ROOT / 'gen/terrain_z8'; cache.mkdir(parents=True, exist_ok=True)
mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
for ty in range(ty0, ty1 + 1):
    for tx in range(tx0, tx1 + 1):
        f = cache / f'{tx}_{ty}.png'
        if not f.exists():
            f.write_bytes(subprocess.run(['curl', '-sS', '-m', '60', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/{tx}/{ty}.png'], capture_output=True, check=True).stdout)
        t = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
ox, oy = T['X0'] - tx0 * 256, T['Y0'] - ty0 * 256
DW, DH = 640, 360                                                     # DEM grid over the frame (16:9)
gx = ox + (np.arange(DW) + 0.5) / DW * pw; gy = oy + (np.arange(DH) + 0.5) / DH * ph
GX, GY = np.meshgrid(gx, gy)
x0i, y0i = np.floor(GX).astype(int), np.floor(GY).astype(int); fx, fy = GX - x0i, GY - y0i
z = (mos[y0i, x0i] * (1 - fx) * (1 - fy) + mos[y0i, x0i + 1] * fx * (1 - fy) + mos[y0i + 1, x0i] * (1 - fx) * fy + mos[y0i + 1, x0i + 1] * fx * fy)
z = np.maximum(z, 0)
zmin, zmax = float(z.min()), float(z.max())
q = np.round((z - zmin) / (zmax - zmin) * 65535).astype(np.uint32)
dem = np.zeros((DH, DW, 3), np.uint8); dem[..., 0] = q >> 8; dem[..., 1] = q & 255
Image.fromarray(dem, 'RGB').save(PUB / 'p4/sunzia_dem.png')
# texture: hypsometric desert tint x hillshade (sun from the north-west, 40 deg up), 1920 x 1080
TW_, TH_ = 1920, 1080
zt = np.asarray(Image.fromarray(z.astype(np.float32), 'F').resize((TW_, TH_), Image.BICUBIC))
cell = 510.0 * DW / TW_ * (pw / DW)                                   # metres per texture pixel (approx., z8 at 33 N ~ 510 m/px)
dzdx = np.gradient(zt, axis=1) / (510.0 * pw / TW_); dzdy = np.gradient(zt, axis=0) / (510.0 * ph / TH_)
az, alt = np.radians(315), np.radians(40)
nx, ny, nz = -dzdx * 5.0, dzdy * 5.0, 1.0; nl = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
shade = np.clip((np.cos(alt) * np.sin(az) * nx / nl + np.cos(alt) * np.cos(az) * ny / nl + np.sin(alt) * nz / nl), 0, 1)
HY = [(900, (206, 186, 146)), (1300, (198, 172, 126)), (1700, (176, 150, 104)), (2100, (138, 132, 90)), (2500, (100, 108, 74)), (3000, (122, 112, 98)), (3600, (170, 164, 156))]
tex = np.zeros((TH_, TW_, 3), np.float32)
for k in range(3): tex[..., k] = np.interp(zt, [e for e, _ in HY], [c[k] for _, c in HY])
tex *= (0.30 + 0.95 * shade)[..., None]
noise = np.asarray(Image.fromarray((np.random.default_rng(3).random((TH_ // 4, TW_ // 4)) * 255).astype(np.uint8)).resize((TW_, TH_), Image.BICUBIC), np.float32) / 255
tex *= (0.94 + 0.12 * noise)[..., None]
Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8)).save(PUB / 'p4/sunzia_tex.jpg', quality=90)
# routes: least-cost paths on a 320 x 180 cost grid (slope + a little length), same ends as the real SunZia corridor
from skimage.graph import route_through_array
CW, CH = 320, 180
zc = np.asarray(Image.fromarray(z.astype(np.float32), 'F').resize((CW, CH), Image.BILINEAR))
sl = np.hypot(np.gradient(zc, axis=1), np.gradient(zc, axis=0)) / (510.0 * pw / CW)
merc = lambda lon, lat: (((lon + 180) / 360 * T['N'] - T['X0']) * T['sx'], ((1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * T['N'] - T['Y0']) * T['sx'])
A = merc(-105.6, 34.25); B = merc(-111.55, 32.95)
a_ = (int(A[1] / 1080 * CH), int(A[0] / 1920 * CW)); b_ = (int(B[1] / 1080 * CH), int(B[0] / 1920 * CW))
rng = np.random.default_rng(42)
def route(seed, amp):
    cost = 1 + 60 * sl ** 1.3
    if amp:
        nz_ = np.asarray(Image.fromarray((np.random.default_rng(seed).random((CH // 12, CW // 12)) * 255).astype(np.uint8)).resize((CW, CH), Image.BICUBIC), np.float32) / 255
        cost = cost * (1 + amp * nz_)
    p, _ = route_through_array(cost, a_, b_, fully_connected=True, geometric=True)
    p = np.array(p, np.float32)[::3]
    return [[round(float(c / CW), 4), round(float(r_ / CH), 4)] for r_, c in p]
R = [route(1000 + i, 1.5 + 3.0 * rng.random()) for i in range(60)]
best = route(0, 0)
json.dump({'ends': [[A[0] / 1920, A[1] / 1080], [B[0] / 1920, B[1] / 1080]], 'zmin': zmin, 'zmax': zmax, 'cands': R, 'best': best,
           'km_per_frame_width': round(510.0 * pw / 1000, 1)}, open(SRC / 'routes.json', 'w'), separators=(',', ':'))
print('terrain ok', zmin, zmax, 'frame width km', round(510.0 * pw / 1000))
