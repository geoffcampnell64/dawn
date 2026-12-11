"""P2A dual-use v2 (review 7 batch 4): real map grounds for the C2 battlefield (P2-019c) and the transparent ocean (P2-019d).
Writes:
  motion/public/p2a/c2_base.jpg   1920x1080 tactical ground: SRTM relief (AWS Terrain Tiles, terrarium z11) over the Upper
                                  Palatinate (DE; NATO's Hohenfels/Grafenwoehr training area region), dark slate tint x hillshade,
                                  drainage traced from the same DEM (D8 flow accumulation after priority-flood filling, so the
                                  Naab / Vils / Regen valleys are the real ones), Natural Earth 10m highways
  motion/src/p2a/c2map.json       frame bounds (equirectangular, lon/lat linear in px) + the highway list
  motion/public/p2a/sea_base.jpg  1920x1080 bathymetric map of the GIUK gap / Norwegian Sea / Barents approach: terrarium z5
                                  (GEBCO/ETOPO bathymetry) in a Lambert azimuthal equal-area frame centred 0E 68N, depth tint x
                                  hillshade, 200/1000/2000/3000 m isobaths, Natural Earth 10m land
  motion/src/p2a/seamap.json      the projection (lon0, lat0, R px, centre px) so the shot projects lon/lat the same way
Usage: python3 -I tools/data/p2a_dualuse_data.py ROOT"""
import heapq, io, json, math, subprocess, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from skimage import measure
ROOT = Path(sys.argv[1]); PUB = ROOT / 'motion/public/p2a'; SRC = ROOT / 'motion/src/p2a'; NE = ROOT / 'gen/ne'
W, H = 1920, 1080

def tile(z, x, y):
    c = ROOT / f'gen/terrain_z{z}'; c.mkdir(parents=True, exist_ok=True); f = c / f'{x}_{y}.png'
    if not f.exists():
        f.write_bytes(subprocess.run(['curl', '-sS', '-m', '60', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], capture_output=True, check=True).stdout)
    t = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    return t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768

def merc(lon, lat, z):   # global pixel coords at zoom z (256 px tiles)
    n = 256 * 2 ** z; lat = np.clip(lat, -85, 85)
    return (np.asarray(lon) + 180) / 360 * n, (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * n

def sample(lon, lat, z):  # bilinear DEM sample at arrays of lon/lat
    px, py = merc(lon, lat, z)
    tx0, ty0, tx1, ty1 = int(px.min() // 256), int(py.min() // 256), int(px.max() // 256) + 1, int(py.max() // 256) + 1
    n = 2 ** z
    mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = tile(z, tx % n, min(max(ty, 0), n - 1))
    gx, gy = px - tx0 * 256, py - ty0 * 256
    x0, y0 = np.floor(gx).astype(int), np.floor(gy).astype(int); fx, fy = gx - x0, gy - y0
    x1, y1 = np.minimum(x0 + 1, mos.shape[1] - 1), np.minimum(y0 + 1, mos.shape[0] - 1)
    return mos[y0, x0] * (1 - fx) * (1 - fy) + mos[y0, x1] * fx * (1 - fy) + mos[y1, x0] * (1 - fx) * fy + mos[y1, x1] * fx * fy

def shade(z, cell, az=315, alt=40):
    gy, gx = np.gradient(z, cell)
    slope = np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
    a, b = np.radians(az), np.radians(alt)
    return np.clip(np.sin(b) * np.cos(slope) + np.cos(b) * np.sin(slope) * np.cos(a - aspect - np.pi / 2), 0, 1)

def lines_of(geom):
    return geom['coordinates'] if geom['type'] == 'MultiLineString' else [geom['coordinates']]

# =============================== 1. C2 battlefield ground ===============================
LON0, LON1, LAT1 = 11.55, 12.85, 49.53
KM_X = 111.32 * math.cos(math.radians(49.3)) * (LON1 - LON0)
LAT0 = LAT1 - KM_X * H / W / 110.9                                   # 16:9 in km
def c2px(lon, lat): return (np.asarray(lon) - LON0) / (LON1 - LON0) * W, (LAT1 - np.asarray(lat)) / (LAT1 - LAT0) * H
GW, GH = 960, 540                                                     # DEM grid (~100 m cells) for hydrology
lon = LON0 + (np.arange(GW) + 0.5) / GW * (LON1 - LON0); lat = LAT1 - (np.arange(GH) + 0.5) / GH * (LAT1 - LAT0)
LO, LA = np.meshgrid(lon, lat)
dem = sample(LO, LA, 11).astype(np.float64)
cell = KM_X * 1000 / GW
# priority-flood fill with epsilon so every cell drains to the frame edge
filled = dem.copy(); done = np.zeros(dem.shape, bool); pq = []
for y in range(GH):
    for x in (0, GW - 1): heapq.heappush(pq, (dem[y, x], y, x)); done[y, x] = True
for x in range(1, GW - 1):
    for y in (0, GH - 1): heapq.heappush(pq, (dem[y, x], y, x)); done[y, x] = True
NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
while pq:
    z, y, x = heapq.heappop(pq)
    for dy, dx in NB:
        yy, xx = y + dy, x + dx
        if 0 <= yy < GH and 0 <= xx < GW and not done[yy, xx]:
            done[yy, xx] = True; filled[yy, xx] = max(filled[yy, xx], z + 1e-3); heapq.heappush(pq, (filled[yy, xx], yy, xx))
# D8 receivers + accumulation (cells sorted high -> low)
pad = np.pad(filled, 1, constant_values=-1e9)
best = np.zeros(dem.shape); rcv = np.full(dem.shape, -1, np.int64)
for k, (dy, dx) in enumerate(NB):
    drop = (filled - pad[1 + dy:1 + dy + GH, 1 + dx:1 + dx + GW]) / math.hypot(dy, dx)
    ok = np.zeros(dem.shape, bool); ok[max(0, -dy):GH - max(0, dy), max(0, -dx):GW - max(0, dx)] = True
    m = (drop > best) & ok; best[m] = drop[m]
    idx = (np.arange(GH)[:, None] + dy) * GW + (np.arange(GW)[None, :] + dx); rcv[m] = idx[m]
inside = lambda i: 0 <= i // GW < GH and 0 <= i % GW < GW
acc = np.ones(GH * GW); order = np.argsort(-filled.ravel()); rv = rcv.ravel()
for i in order:
    r = rv[i]
    if r >= 0 and 0 <= r < GH * GW: acc[r] += acc[i]
acc = acc.reshape(GH, GW)
# hi-res relief for the look
HLO, HLA = np.meshgrid(LON0 + (np.arange(W) + 0.5) / W * (LON1 - LON0), LAT1 - (np.arange(H) + 0.5) / H * (LAT1 - LAT0))
hz = cv2.GaussianBlur(sample(HLO, HLA, 11).astype(np.float32), (0, 0), 1.0)
hs = shade(hz, KM_X * 1000 / W, 315, 38)
zn = np.clip((hz - 330) / (700 - 330), 0, 1)
lo, hi = np.array([42, 36, 31]), np.array([64, 58, 52])              # slate, never black: valleys ~#1e2428, ridges ~#343a3c
base = lo[None, None] * (1 - zn[..., None]) + hi[None, None] * zn[..., None]
img = base * (0.55 + 0.75 * hs[..., None])
img = np.clip(img, 0, 255).astype(np.uint8)
S = 2; big = cv2.resize(img, (W * S, H * S), interpolation=cv2.INTER_CUBIC)
# highways (Natural Earth 10m): drawn under the rivers, warm grey
roads = []
for ft in json.load(open(NE / 'ne_10m_roads.geojson'))['features']:
    for ln in lines_of(ft['geometry']):
        a = np.array(ln)
        if not ((a[:, 0] > LON0 - .2) & (a[:, 0] < LON1 + .2) & (a[:, 1] > LAT0 - .2) & (a[:, 1] < LAT1 + .2)).any(): continue
        x, y = c2px(a[:, 0], a[:, 1]); major = ft['properties'].get('type') == 'Major Highway'
        cv2.polylines(big, [np.round(np.stack([x, y], 1) * S * 16).astype(np.int32)], False, (96, 92, 84) if major else (70, 70, 66), (4 if major else 2) * S // 2 + 1, cv2.LINE_AA, shift=4)
        if major: roads.append({'n': ft['properties'].get('label') or ft['properties'].get('name'), 'pts': [[round(float(u), 1), round(float(v), 1)] for u, v in zip(x, y)]})
# drainage: each channel cell joined to its receiver; width by log accumulation (km2)
km2 = acc * cell * cell / 1e6
ys, xs = np.nonzero(km2 > 9)
for y, x in zip(ys, xs):
    r = rcv[y, x]
    if r < 0: continue
    ry, rx = divmod(int(r), GW)
    if not (0 <= ry < GH and 0 <= rx < GW): continue
    a = km2[y, x]; wdt = 1 + 2.2 * min(1, max(0, math.log10(a / 6) / math.log10(3000 / 6)))
    k = min(1, math.log10(a / 9) / 2.2); bg = np.array([60, 52, 44]); rc = np.array([178, 138, 70])
    col = tuple(float(v) for v in bg + (rc - bg) * (0.35 + 0.65 * k))           # BGR: small streams faint, rivers clear blue
    p = lambda yy, xx: (int(((xx + 0.5) / GW * W) * S * 16), int(((yy + 0.5) / GH * H) * S * 16))
    cv2.line(big, p(y, x), p(ry, rx), col, max(1, int(round(wdt * S * 0.8))), cv2.LINE_AA, shift=4)
out = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(PUB / 'c2_base.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 92])
json.dump({'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'kmW': KM_X, 'roads': roads}, open(SRC / 'c2map.json', 'w'))
print('c2 ok', round(KM_X), 'km wide', 'dem', dem.min(), dem.max(), 'max basin km2', km2.max())

# =============================== 2. the sea: GIUK gap -> Barents approach ===============================
LAM0, PHI0 = math.radians(6.0), math.radians(68.5)
R = 6371.0; KMPX = 2.45                                                # km per px  (frame ~4500 x 2540 km)
CX, CY = W / 2, H / 2 - 20
def laea(lon, lat):
    l, p = np.radians(lon) - LAM0, np.radians(lat)
    k = np.sqrt(2 / (1 + math.sin(PHI0) * np.sin(p) + math.cos(PHI0) * np.cos(p) * np.cos(l)))
    return CX + R * k * np.cos(p) * np.sin(l) / KMPX, CY - R * k * (math.cos(PHI0) * np.sin(p) - math.sin(PHI0) * np.cos(p) * np.cos(l)) / KMPX
def inv(px, py):
    x, y = (px - CX) * KMPX / R, (CY - py) * KMPX / R
    rho = np.maximum(np.hypot(x, y), 1e-12); c = 2 * np.arcsin(np.clip(rho / 2, -1, 1))
    lat = np.arcsin(np.cos(c) * math.sin(PHI0) + y * np.sin(c) * math.cos(PHI0) / rho)
    lon = LAM0 + np.arctan2(x * np.sin(c), rho * math.cos(PHI0) * np.cos(c) - y * math.sin(PHI0) * np.sin(c))
    return np.degrees(lon), np.degrees(lat)
SW, SH = 960, 540
PX, PY = np.meshgrid((np.arange(SW) + 0.5) * W / SW, (np.arange(SH) + 0.5) * H / SH)
slon, slat = inv(PX, PY)
z = sample(slon, slat, 5).astype(np.float32)
z = cv2.GaussianBlur(z, (0, 0), 0.8)
hs = shade(z, KMPX * 2000, 315, 35)
d = np.clip(-z, 0, 4500)
# depth tint (BGR): shelf teal-slate -> deep navy; never black
stops = [(0, (92, 82, 48)), (200, (88, 70, 36)), (1000, (78, 52, 22)), (2500, (64, 38, 14)), (4500, (52, 30, 10))]
tint = np.zeros(d.shape + (3,))
for (a, ca), (b, cb) in zip(stops[:-1], stops[1:]):
    m = (d >= a) & (d <= b); f = ((d - a) / (b - a))[m][:, None]
    tint[m] = np.array(ca) * (1 - f) + np.array(cb) * f
sea = tint * (0.72 + 0.5 * hs[..., None])
land = np.array([44, 46, 48]) * (0.6 + 0.6 * hs[..., None])           # dark warm grey land with relief
img = np.where((z > 0)[..., None], land, sea)
big = cv2.resize(np.clip(img, 0, 255).astype(np.uint8), (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)
# isobaths
for lev, a in [(200, 0.55), (1000, 0.4), (2000, 0.32), (3000, 0.25)]:
    for cnt in measure.find_contours(-z, lev):
        if len(cnt) < 12: continue
        pts = np.stack([(cnt[:, 1] + 0.5) * W / SW, (cnt[:, 0] + 0.5) * H / SH], 1) * 2 * 16
        ov = big.copy(); cv2.polylines(ov, [np.round(pts).astype(np.int32)], False, (150, 130, 96), 2, cv2.LINE_AA, shift=4)
        big = cv2.addWeighted(ov, a, big, 1 - a, 0)
# Natural Earth 10m land on top (crisp coast)
mask = np.zeros((H * 2, W * 2), np.uint8)
for ft in json.load(open(NE / 'ne_10m_land.geojson'))['features']:
    g = ft['geometry']
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
        ring = np.array(poly[0])
        if not ((ring[:, 1] > 50) & (ring[:, 0] > -70) & (ring[:, 0] < 80)).any(): continue
        x, y = laea(ring[:, 0], ring[:, 1])
        cv2.fillPoly(mask, [np.round(np.stack([x, y], 1) * 2 * 16).astype(np.int32)], 255, cv2.LINE_AA, shift=4)
lz = cv2.resize(cv2.GaussianBlur(np.maximum(z, 0), (0, 0), 0.6), (W * 2, H * 2)); lh = cv2.resize(hs.astype(np.float32), (W * 2, H * 2))
landc = np.stack([np.full_like(lz, 40), np.full_like(lz, 44), np.full_like(lz, 47)], -1) * (0.62 + 0.55 * lh[..., None]) + np.clip(lz / 1500, 0, 1)[..., None] * 18
m = (mask / 255.0)[..., None]
big = (big * (1 - m) + landc * m)
coast = cv2.Canny(mask, 50, 150)
big[coast > 0] = big[coast > 0] * 0.4 + np.array([130, 132, 128]) * 0.6
out = cv2.resize(np.clip(big, 0, 255).astype(np.uint8), (W, H), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(PUB / 'sea_base.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 92])
json.dump({'lon0': 6.0, 'lat0': 68.5, 'R': R, 'kmpx': KMPX, 'cx': CX, 'cy': CY}, open(SRC / 'seamap.json', 'w'))
print('sea ok', float(z.min()), float(z.max()))
