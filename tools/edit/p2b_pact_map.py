"""P2-034 Pact map ground (batch 4, 11 Dec): NASA Blue Marble (motion/public/earth/earth-blue-marble.jpg, public domain)
reprojected to a north-polar azimuthal equidistant disc (the UN-emblem view), so the whole United States and the whole of
China sit side by side across the Arctic, both upright enough to read, with Europe, India, Japan, Canada and Mexico around them.
Output motion/public/p2b/pact_azeq.jpg: K px per degree of colatitude, out to RMAX degrees from the pole, longitude 0 to the
right (screen angle = lon, counter-clockwise), darkened and cooled for overlays; the rim fades to black.
Usage: python3 -I tools/edit/p2b_pact_map.py ROOT"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(sys.argv[1]); K, RMAX = 12, 118
src = np.asarray(Image.open(ROOT / 'motion/public/earth/earth-blue-marble.jpg').convert('RGB')).astype(np.float32) / 255
H, W = src.shape[:2]; N = 2 * K * RMAX
v, u = np.mgrid[0:N, 0:N].astype(np.float32)
x, y = u - N / 2 + 0.5, (N / 2 - 0.5) - v
r = np.hypot(x, y) / K                                     # degrees from the pole
lat = 90 - r; lon = np.degrees(np.arctan2(y, x))
px = ((lon + 180) / 360 * W) % W; py = np.clip((90 - lat) / 180 * H, 0, H - 1)
# bilinear sample
x0 = np.floor(px).astype(int); y0 = np.floor(py).astype(int); fx = (px - x0)[..., None]; fy = (py - y0)[..., None]
x1 = (x0 + 1) % W; y1 = np.minimum(y0 + 1, H - 1)
img = (src[y0, x0] * (1 - fx) + src[y0, x1] * fx) * (1 - fy) + (src[y1, x0] * (1 - fx) + src[y1, x1] * fx) * fy
# grade: darker, a little cooler and flatter, so hairlines and marks read on it
lum = img @ np.array([0.299, 0.587, 0.114], np.float32)
img = 0.75 * img + 0.25 * lum[..., None]
hi = np.clip((lum - 0.42) / 0.45, 0, 1); img *= (1 - 0.5 * hi * hi * (3 - 2 * hi))[..., None]   # ice and desert brought down so marks read on them
img = np.clip(img * np.array([0.78, 0.84, 0.95], np.float32) * 0.82, 0, 1) ** 1.08
fade = np.clip((RMAX - r) / 22, 0, 1) ** 1.5
img *= fade[..., None]
Image.fromarray((img * 255).astype(np.uint8)).save(ROOT / 'motion/public/p2b/pact_azeq.jpg', quality=88)
print('pact_azeq.jpg', N, 'px', K, 'px/deg', RMAX, 'deg')
