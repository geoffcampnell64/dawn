# B6 corridor: no fog indoors. Subtract the smooth haze veil (per channel) at the far end of the aisle; keep the lamp, LEDs, rack detail.
import cv2, numpy as np, sys
src, dst, prev = sys.argv[1], sys.argv[2], sys.argv[3]
I = cv2.imread(src).astype(np.float32) / 255.0
h, w = I.shape[:2]
lx, ly = 1276, 695
Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
m = np.exp(-(((X - lx) / 560) ** 2 + ((Y - ly - 60) / 340) ** 2) * 1.5)
m = m * (1 - 0.85 * np.clip((Y - 930) / 300, 0, 1))
J = I.copy()
for c in range(3):
    op = cv2.morphologyEx(I[..., c], cv2.MORPH_OPEN, np.ones((31, 31), np.uint8))
    veil = cv2.GaussianBlur(op, (0, 0), 16)
    J[..., c] = I[..., c] - 0.97 * m * veil
J = np.clip(J, 0, 1)
L = I.mean(2, keepdims=True) * np.array([1.0, 0.97, 0.93])[None, None, :]   # the lamp, cool white (BGR)
core = np.exp(-(((X - lx) ** 2 + (Y - ly) ** 2) / (2 * 11.0 ** 2)))[..., None]
J = np.maximum(J, L * core)
J = np.clip((J - 0.012) / 0.988, 0, 1)
cv2.imwrite(dst, (J * 255).astype(np.uint8), [int(cv2.IMWRITE_JPEG_QUALITY), 95])
cv2.imwrite(prev, (np.hstack([I[450:1000, 900:1700], J[450:1000, 900:1700]]) * 255).astype(np.uint8))
