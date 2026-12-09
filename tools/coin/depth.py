"""Depth map for 2.5D shots: Depth Anything V2 small (ONNX, CPU). Writes a 16-bit-ish grey PNG, white = near.
Usage: python3 -I depth.py MODEL IN.jpg OUT.png"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
m, src, out = sys.argv[1:4]
img = Image.open(src).convert('RGB'); w, h = img.size
k = 840 / max(w, h); W, H = int(w * k) // 14 * 14, int(h * k) // 14 * 14
a = (np.asarray(img.resize((W, H), Image.BICUBIC), np.float32) / 255 - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
d = ort.InferenceSession(m).run(None, {'pixel_values': a.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
d = np.asarray(Image.fromarray(d).resize((w, h), Image.BICUBIC))
lo, hi = np.percentile(d, 1), np.percentile(d, 99.5); d = np.clip((d - lo) / (hi - lo), 0, 1)
d = nd.gaussian_filter(d, 2)  # soft edges: fewer tearing artifacts when the camera moves
Image.fromarray((d * 255).astype(np.uint8)).save(out); print('ok', w, h)
