"""Pull a generated plate toward the colour and feel of Geoff's reference photos (LAB mean/std transfer, partial strength).
Usage: python3 -I tools/gen/match_look.py IN OUT STRENGTH REF1 [REF2 ...]"""
import sys
import numpy as np
from PIL import Image
from skimage import color
src, out, k, refs = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4:]
a = color.rgb2lab(np.asarray(Image.open(src).convert('RGB')) / 255.0)
r = np.concatenate([color.rgb2lab(np.asarray(Image.open(f).convert('RGB')) / 255.0).reshape(-1, 3) for f in refs])
m1, s1, m2, s2 = a.reshape(-1, 3).mean(0), a.reshape(-1, 3).std(0), r.mean(0), r.std(0)
b = (a - m1) / (s1 + 1e-6) * s2 + m2
o = np.clip(color.lab2rgb(a + (b - a) * k), 0, 1)
Image.fromarray((o * 255).astype(np.uint8)).save(out, quality=94)
print('L a b means', m1.round(1), '->', m2.round(1))
