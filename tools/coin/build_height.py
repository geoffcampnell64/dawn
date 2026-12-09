"""Coin face height maps for Blender: Hi3D relief (broad, correct shape) + fine detail from the face design itself.
The face images are evenly lit, so their luminance carries the fine detail (rays, creases, cracks) the relief model softens.
height = smooth(relief) + K * highpass(luminance), inside the coin field; outside the field = 0 (the rim is modelled in Blender).
Writes assets/coin/height_<side>.png (16-bit) and a relit preview next to the design for checking.
Usage: python3 -I tools/coin/build_height.py ROOT [K]"""
import sys
import numpy as np
import OpenEXR
from PIL import Image
from scipy import ndimage as nd
ROOT = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else 0.35
N = 2048; yy, xx = np.mgrid[0:N, 0:N]; r = np.hypot(xx - N / 2, yy - N / 2) / (N / 2)

def field_mask(lum):
    # the coin's inner field: inside the raised rim (found from the design: the rim is the bright ring near the edge)
    prof = [lum[(r > a) & (r < a + 0.005)].mean() for a in np.arange(0.80, 0.99, 0.005)]
    edge = 0.80 + 0.005 * int(np.argmax(prof))           # brightest ring = rim crest
    return np.clip((edge - 0.035 - r) / 0.01, 0, 1), edge

def side(s):
    rel = list(OpenEXR.File(f'{ROOT}/gen/coin/COIN_relief_{s}_0.exr').channels().values())[0].pixels[..., 0].astype(np.float64)
    lum = np.asarray(Image.open(f'{ROOT}/assets/coin/face_{s}_v2.png').convert('L').resize((N, N)), np.float64) / 255
    m, edge = field_mask(lum)
    base = nd.gaussian_filter(rel, 1.5)
    inner = base[m > 0.5]; base = (base - np.percentile(inner, 1)) / (np.percentile(inner, 99.5) - np.percentile(inner, 1) + 1e-9)
    detail = nd.gaussian_filter(lum, 1.6) - nd.gaussian_filter(lum, 8)   # line-scale detail only (drops the metal grain)
    h = np.clip((base + K * detail / (np.std(detail[m > 0.5]) * 4 + 1e-9)) * m, 0, None)
    h = h / h.max()
    Image.fromarray((h * 65535).astype(np.uint16)).save(f'{ROOT}/assets/coin/height_{s}.png')
    if s == 'heads':  # the sphere (a circle in the design, measured): the highest point of the relief, and mirror-polished
        cx, cy, rad = 0.677 * N, 0.273 * N, 0.104 * N
        d = np.hypot(xx - cx, yy - cy) / rad
        dome = np.where(d < 1, 0.82 + 0.18 * np.sqrt(np.clip(1 - d ** 2, 0, 1)), 0)
        h = np.maximum(h, dome); h = h / h.max()
        Image.fromarray((h * 65535).astype(np.uint16)).save(f'{ROOT}/assets/coin/height_{s}.png')
        pm = np.clip((1.0 - d) / 0.04, 0, 1)
        Image.fromarray((pm * 255).astype(np.uint8)).save(f'{ROOT}/assets/coin/polish_heads.png')
    # relit preview: raking light from upper left, to compare with the design
    gy, gx = np.gradient(nd.gaussian_filter(h, 0.8) * 60)
    nrm = np.dstack([-gx, -gy, np.ones_like(h)]); nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
    L = np.array([-0.5, -0.5, 0.7]); L /= np.linalg.norm(L)
    shade = np.clip((nrm @ L) * 0.85 + 0.1, 0, 1) * (0.25 + 0.75 * (r < edge + 0.01))
    prev = np.hstack([lum, shade, h])
    Image.fromarray((prev * 255).astype(np.uint8)).resize((1536, 512)).save(f'{ROOT}/gen/coin/check_height_{s}.jpg', quality=88)
    print(s, 'rim crest at r =', round(edge, 3), 'field radius =', round(edge - 0.035, 3), '|', round(edge, 3), 'field coverage', round(float(m.mean()), 3))

for s in ['heads', 'tails']: side(s)
