"""Part Four, Review 5 data (N43, N46, N48). Writes:
  motion/src/p4/china_plants.json   [lon, lat, MW] for every Chinese plant in the WRI Global Power Plant Database v1.3 (CC BY 4.0)
  motion/src/p4/europe_dots_v2.json [lon, lat, light] dots on land for ALL of Europe (-25..45 E, 34..71.5 N), light from NASA night lights
  motion/public/p4/sun_world.png    whole-world plate carree (1800x900): Global Solar Atlas GHI (p4/ghi.png, re-projected from its own
                                    graticule) on land; land the atlas does not cover (beyond ~60N / ~55S) in the atlas's lowest colour
  motion/public/p4/lights_world.png whole-world plate carree (1800x900) night lights (public/earth/earth-night.jpg, NASA), land only
Usage: python3 -I tools/data/p4_r5_data.py ROOT GPPD_CSV"""
import csv, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT, GPPD = Path(sys.argv[1]), sys.argv[2]
SRC, PUB = ROOT / 'motion/src/p4', ROOT / 'motion/public'

# 1. China's plants
rows = [r for r in csv.DictReader(open(GPPD)) if r['country'] == 'CHN']
pl = sorted([[round(float(r['longitude']), 3), round(float(r['latitude']), 3), round(float(r['capacity_mw']))] for r in rows], key=lambda p: -p[2])
json.dump(pl, open(SRC / 'china_plants.json', 'w'), separators=(',', ':'))
print('china plants', len(pl), sum(p[2] for p in pl) / 1e6, 'TW')

# land mask (white = water) and night lights, both whole-world equirectangular
water = np.asarray(Image.open(PUB / 'earth/earth-water.png').convert('L'), dtype=np.float32) / 255
night = np.asarray(Image.open(PUB / 'earth/earth-night.jpg').convert('L'), dtype=np.float32) / 255
def samp(img, lon, lat):
    h, w = img.shape
    x = np.clip(((lon + 180) / 360 * w).astype(int), 0, w - 1); y = np.clip(((90 - lat) / 180 * h).astype(int), 0, h - 1)
    return img[y, x]

# 2. Europe dots: constant ~0.42 deg lon at 45N, rows spaced to look even in Mercator
dots = []
lat = 34.0
while lat <= 71.5:
    step = 0.42 * np.cos(np.radians(45)) / np.cos(np.radians(lat))
    lons = np.arange(-25, 45, step)
    lats = np.full_like(lons, lat)
    land = samp(water, lons, lats) < 0.5
    # light: max of a 3x3 neighbourhood in the night image (small towns should not vanish between samples)
    li = np.max([samp(night, lons + dx * step / 3, lats + dy * 0.1) for dx in (-1, 0, 1) for dy in (-1, 0, 1)], axis=0)
    for lo, la, ok, l in zip(lons, lats, land, li):
        if ok: dots.append([round(float(lo), 2), round(float(la), 2), round(float(l), 3)])
    lat += 0.42 * np.cos(np.radians(lat)) / np.cos(np.radians(45)) * 0.72
# match the light scale of the first dot map (europe_dots.json, -10..32 E, 35..61.4 N) by quantiles, so the shot's thresholds hold
old = np.array([d[2] for d in json.load(open(SRC / 'europe_dots.json'))])
inside = np.array([d[2] for d in dots if -10.1 <= d[0] <= 32 and 35 <= d[1] <= 61.4])
qs = np.linspace(0, 100, 101); src_q, dst_q = np.percentile(inside, qs), np.percentile(old, qs)
for d in dots: d[2] = round(float(np.interp(d[2], src_q, dst_q)), 3)
json.dump(dots, open(SRC / 'europe_dots_v2.json', 'w'), separators=(',', ':'))
print('europe dots', len(dots))

# 3. whole-world sunlight + lights rasters
OW, OH = 1800, 900
lon = (np.arange(OW) + 0.5) / OW * 360 - 180; lat = 90 - (np.arange(OH) + 0.5) / OH * 180
LON, LAT = np.meshgrid(lon, lat)
land = samp(water, LON, LAT) < 0.5
ghi = np.asarray(Image.open(PUB / 'p4/ghi.png').convert('RGB'))
gh, gw = ghi.shape[:2]
# the atlas image's own geometry, fitted to the land mask (IoU 0.93): its graticule labels sit 5 deg west / 1.75 deg north
ML, MA = LON - 5.0, (LAT + 1.75) / 1.015
px = 90 + (ML + 165) * 3.4394
LATS, PYS = [60, 45, 30, 15, 0, -15, -30, -45, -60], [128, 200, 258, 312, 365, 415, 470, 530, 590]
py = np.interp(-MA, [-l for l in LATS], PYS, left=np.nan, right=np.nan)
gx = ((px - 62) * (gw / (1225 - 62))).round(); gy = ((py - 122) * (gh / (582 - 122))).round()
ok = np.isfinite(gy) & (gx >= 0) & (gx < gw) & (gy >= 0) & (gy < gh)
col = np.zeros((OH, OW, 3), np.uint8)
gxi, gyi = np.where(ok, gx, 0).astype(int), np.where(ok, gy, 0).astype(int)
col[ok] = ghi[gyi[ok], gxi[ok]]
has = ok & (col.sum(axis=2) > 60)
LOW = np.array([96, 196, 170], np.uint8)          # the atlas's lowest band (teal-green), for land beyond its coverage
out = np.zeros((OH, OW, 4), np.uint8)
out[land & has, :3] = col[land & has]; out[land & ~has, :3] = LOW
# no seam at the atlas's edge: missing land fades from the atlas colour near its edge (averaged along the edge, so single
# pixels and border lines do not streak) to LOW over ~10 deg
def edgecols(first):
    ec = np.full((OW, 3), np.nan, np.float32); ey = np.full(OW, -1)
    for x in range(OW):
        idx = np.where(has[:, x])[0]
        if len(idx):
            e = idx[0] + 4 if first else idx[-1] - 4; ey[x] = idx[0] if first else idx[-1]; ec[x] = col[e, x]
    k = 61; pad = np.pad(ec, ((k // 2, k // 2), (0, 0)), mode='wrap'); ok_ = ~np.isnan(pad[:, 0])
    num = np.convolve(np.where(ok_, pad[:, 0], 0), np.ones(k), 'valid'); den = np.convolve(ok_.astype(float), np.ones(k), 'valid')
    sm = np.stack([np.convolve(np.where(ok_, pad[:, c], 0), np.ones(k), 'valid') / np.maximum(den, 1) for c in range(3)], 1)
    return sm, ey
for first in (True, False):
    sm, ey = edgecols(first)
    for x in range(OW):
        if ey[x] < 0 or not (54 <= abs(90 - (ey[x] + 0.5) / OH * 180) <= 62): continue      # only at the atlas's real edge
        for y in (range(ey[x] - 1, -1, -1) if first else range(ey[x] + 1, OH)):
            if land[y, x] and not has[y, x]:
                u = min(1.0, abs(y - ey[x]) / 50); out[y, x, :3] = (sm[x] * (1 - u) + LOW * u).astype(np.uint8)
out[land, 3] = 255
# soften the filled land only (normalised blur over land), so the fill has no blocks
from PIL import ImageFilter
m = Image.fromarray((land * 255).astype(np.uint8)); bl = lambda im: np.asarray(im.filter(ImageFilter.GaussianBlur(14)), np.float32)
rgbm = np.stack([bl(Image.fromarray((out[..., c] * land).astype(np.uint8))) for c in range(3)], -1); den = bl(m)[..., None]
fill = land & ~has; out[fill, :3] = np.clip(rgbm[fill] / np.maximum(den[fill], 1) * 255, 0, 255).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(PUB / 'p4/sun_world.png')
nl = np.asarray(Image.open(PUB / 'earth/earth-night.jpg').convert('RGB').resize((OW, OH), Image.LANCZOS))
lo = np.zeros((OH, OW, 4), np.uint8); lo[..., :3] = nl; lo[..., 3] = 255
Image.fromarray(lo, 'RGBA').save(PUB / 'p4/lights_world.png')
print('rasters ok', int(has.sum()), int((land & ~has).sum()))

# 4. a light sea layer (DAY.sea, alpha = the water mask): laid over NASA Blue Marble so the oceans read bright, not navy
wm = Image.open(PUB / 'earth/earth-water.png').convert('L').resize((4096, 2048), Image.BILINEAR)
sea = Image.new('RGBA', wm.size, (185, 207, 221, 0)); sea.putalpha(wm.point(lambda v: int(v * 0.78)))
sea.save(PUB / 'p4/sea_world.png'); print('sea ok')
