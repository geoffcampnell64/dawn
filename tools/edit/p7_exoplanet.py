"""P7-019b: the planet the solar lens images, drawn in code (14 Dec notes #13: the Kepler-186f artist's concept was cut by its frame
edge and carried its star). An Earth-like planet around another star, NOT our Earth: procedural continents (3D fractal noise on the
sphere), oceans, ice caps, deserts in the subtropics, weather (domain-warped cloud bands), a thin atmosphere at the limb, lit nearly
full (a 25 deg phase). Disc centred in a square frame with an alpha edge. Simulation stand-in, captioned as illustrative.
Usage: python3 -I tools/edit/p7_exoplanet.py ROOT -> motion/public/p7/sgl_planet.png (1024 px)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(sys.argv[1]); N = 1024; R = 0.47                       # disc radius as a fraction of the frame (centred)
rng = np.random.default_rng(186)
P = rng.permutation(256); P = np.concatenate([P, P])
G = rng.normal(size=(256, 3)); G /= np.linalg.norm(G, axis=1, keepdims=True)
def noise(x, y, z):
    """3D gradient noise (Perlin-style), arrays in, array out, about -1..1"""
    xi, yi, zi = np.floor(x).astype(int) & 255, np.floor(y).astype(int) & 255, np.floor(z).astype(int) & 255
    xf, yf, zf = x - np.floor(x), y - np.floor(y), z - np.floor(z)
    f = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    u, v, w = f(xf), f(yf), f(zf)
    def g(dx, dy, dz):
        h = P[P[P[xi + dx] + yi + dy] + zi + dz]; gr = G[h]
        return gr[..., 0] * (xf - dx) + gr[..., 1] * (yf - dy) + gr[..., 2] * (zf - dz)
    l = lambda a, b, t: a + (b - a) * t
    return l(l(l(g(0, 0, 0), g(1, 0, 0), u), l(g(0, 1, 0), g(1, 1, 0), u), v), l(l(g(0, 0, 1), g(1, 0, 1), u), l(g(0, 1, 1), g(1, 1, 1), u), v), w) * 1.6
def fbm(x, y, z, oct=6, f0=1.0):
    s, a, f = 0, 0.5, f0
    for _ in range(oct): s = s + a * noise(x * f, y * f, z * f); a *= 0.5; f *= 2.03
    return s

yy, xx = (np.mgrid[0:N, 0:N] + 0.5) / N
dx, dy = (xx - 0.5) / R, (0.5 - yy) / R
r2 = dx * dx + dy * dy; inside = r2 <= 1
dz = np.sqrt(np.clip(1 - r2, 0, 1))
# planet frame: tilt the pole 20 deg toward the viewer and turn it so no ocean basin sits dead centre
tilt, spin = np.radians(20), np.radians(40)
X = dx; Y = dy * np.cos(tilt) + dz * np.sin(tilt); Z = -dy * np.sin(tilt) + dz * np.cos(tilt)
X, Z = X * np.cos(spin) + Z * np.sin(spin), -X * np.sin(spin) + Z * np.cos(spin)
lat = np.arcsin(np.clip(Y, -1, 1))
h = fbm(X * 1.4 + 3.1, Y * 1.4 - 7.2, Z * 1.4 + 0.4, 7) + 0.18 * fbm(X * 6 + 9, Y * 6, Z * 6, 3)
land = h > 0.04                                                       # ~ two thirds ocean
moist = fbm(X * 2.2 - 4, Y * 2.2 + 5, Z * 2.2 + 1, 4)
sub = np.exp(-((np.abs(np.degrees(lat)) - 24) / 11) ** 2)            # the subtropical desert belts
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
desert = sm(0.15, 0.5, sub * 0.9 - moist * 0.8 + 0.25 * fbm(X * 9, Y * 9, Z * 9, 3))
ice = sm(66, 72, np.abs(np.degrees(lat)) + 14 * fbm(X * 4, Y * 4, Z * 4, 4))
col = np.zeros((N, N, 3))
depth = np.clip((0.04 - h) / 0.5, 0, 1)
col[...] = (np.array([18, 52, 98]) * (1 - depth[..., None]) + np.array([8, 22, 58]) * depth[..., None])
shelf = (~land) & (h > -0.02); col[shelf] = col[shelf] * 0.5 + np.array([30, 92, 120]) * 0.5
elev = np.clip((h - 0.04) / 0.45, 0, 1)[..., None]
green = np.array([52, 86, 40]) * (1 - elev) + np.array([96, 92, 64]) * elev
tan = np.array([176, 146, 98]) * (1 - elev * 0.5) + np.array([140, 108, 76]) * elev * 0.5
lc = green * (1 - desert[..., None]) + tan * desert[..., None]; col[land] = lc[land]
col = col * (1 - ice[..., None]) + np.array([226, 232, 238]) * ice[..., None]
# weather: domain-warped bands (trade-wind belts, mid-latitude storms)
wx = fbm(X * 2 + 11, Y * 2, Z * 2, 3)
cl = fbm(X * 3 + wx * 1.4, Y * 7 + wx * 0.8, Z * 3 - wx, 6)
band = 0.55 + 0.45 * np.cos(np.radians(np.degrees(lat) * 3.2))       # cloudier near 0 and 55-60 deg, clearer in the desert belts
cov = np.clip((cl + 0.18 * band - 0.04) * 2.6, 0, 1) ** 1.3
col = col * (1 - cov[..., None] * 0.92) + np.array([238, 240, 244]) * cov[..., None] * 0.92
# light: a 25 deg phase from the upper left, soft terminator, atmosphere at the limb
Lv = np.array([-np.sin(np.radians(25)), np.sin(np.radians(8)), np.cos(np.radians(25))]); Lv /= np.linalg.norm(Lv)
lam = np.clip(dx * Lv[0] + dy * Lv[1] + dz * Lv[2], 0, 1)
shade = 0.06 + 0.94 * lam ** 0.8
col = col * shade[..., None]
rim = np.clip(1 - dz, 0, 1) ** 3
col = col * (1 - 0.45 * rim[..., None]) + np.array([110, 160, 230]) * (0.55 * rim * np.clip(lam * 1.4 + 0.1, 0, 1))[..., None]
edge = np.clip((1 - np.sqrt(r2)) * N * R / 1.5, 0, 1)                 # 1.5 px antialiased edge
a = (edge * inside * 255).astype(np.uint8)
img = np.dstack([np.clip(col, 0, 255).astype(np.uint8), a])
dst = ROOT / 'motion/public/p7/sgl_planet.png'; Image.fromarray(img, 'RGBA').save(dst, optimize=True)
print(dst, dst.stat().st_size // 1024, 'KB; land', round(float(land[inside].mean()), 2), 'cloud', round(float(cov[inside].mean()), 2))
