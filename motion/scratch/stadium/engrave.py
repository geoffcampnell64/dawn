# Line-screen "engraving" of a turntable render (RGBA): horizontal lines whose thickness follows darkness, plus the silhouette contour.
import sys, numpy as np
from PIL import Image, ImageFilter
src, dst, ink = sys.argv[1], sys.argv[2], tuple(int(sys.argv[3][i:i+2], 16) for i in (0, 2, 4))
K = 2                                                   # upscale for crisp lines
im = Image.open(src).convert('RGBA'); im = im.resize((im.width * K, im.height * K), Image.LANCZOS)
a = np.asarray(im).astype(float) / 255; A = a[..., 3]
lum = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2])
m = A > 0.5; lo, hi = np.percentile(lum[m], 3), np.percentile(lum[m], 97)
dark = np.clip(1 - (lum - lo) / (hi - lo + 1e-6), 0, 1) ** 0.9
H, W = A.shape; P = 5 * K / 2 * 2                       # line period (px)
yy = np.arange(H)[:, None] + 0 * np.arange(W)[None, :]
d = np.abs(((yy + 0.5) % P) - P / 2)                    # distance from the band centre
half = 0.35 + dark * (P / 2 - 0.4)                      # half thickness
line = np.clip(half - d + 0.5, 0, 1) * (A > 0.3)
# contour from the alpha edge
e = np.asarray(Image.fromarray((A * 255).astype(np.uint8)).filter(ImageFilter.FIND_EDGES)).astype(float) / 255
e = np.asarray(Image.fromarray((np.clip(e * 3, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(float) / 255
alpha = np.clip(np.maximum(line, e), 0, 1)
out = np.zeros((H, W, 4), np.uint8); out[..., 0], out[..., 1], out[..., 2] = ink; out[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(out).resize((im.width // K, im.height // K), Image.LANCZOS).save(dst)
