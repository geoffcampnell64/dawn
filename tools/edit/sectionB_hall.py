"""B6-B7 "The hall fills" (docs/design_dc.md): solve the camera of the approved hall still and write motion/src/sectionB/hall.json.
- Camera: focal from the two floor vanishing points (pod edge + overhead tray in each direction), principal point = image centre;
  pose by solvePnP on the nearest pod (5 corners, pod size fitted: 6.4 x 6.4 m, racks 2.0 m tall). Reprojection error ~1.7 px.
- Pods: a regular grid (6.4 m pods, 2.0 m aisles) registered on the nearest pod; the generated still is not a consistent grid
  beyond the first rows, so far pods are illustrative. Walls: the far walls are fitted to the visible back wall; the two near walls
  (behind the camera) and the side extents are INFERRED (flagged in hall.json).
- LEDs: small bright spots on the dark rack fronts (top-hat filter), as leds.json for the corridor.
Writes motion/public/sectionB/b07_hall.jpg (1920x1080) too. Units: metres; image coordinates at 1920x1080."""
import json, cv2, numpy as np
ROOT = '/home/user/Dawn'
SRC = f'{ROOT}/gen/sectionA/P1-A16_dc_hall_v3_0.png'
im = cv2.imread(SRC); h0, w0 = im.shape[:2]                     # 2560 x 1440
cv2.imwrite(f'{ROOT}/motion/public/sectionB/b07_hall.jpg', cv2.resize(im, (1920, 1080), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 92])

# focal from orthogonal vanishing points (2560 px image): x-dir VP (3737, 99), z-dir VP (-725, 138)
c = np.array([w0 / 2, h0 / 2]); v1 = np.array([3737, 99]) - c; v2 = np.array([-725, 138]) - c
f = float(np.sqrt(-v1 @ v2))
K = np.array([[f, 0, c[0]], [0, f, c[1]], [0, 0, 1]])
S, RH = 6.4, 2.0
obj = np.array([[0, RH, 0], [S, RH, 0], [S, 0, 0], [0, RH, -S], [0, 0, -S]], float)
img = np.array([[1169, 1085], [1893, 807], [1867, 1073], [573, 787], [600, 1053]], float)
ok, r, t = cv2.solvePnP(obj, img, K, None, flags=cv2.SOLVEPNP_SQPNP)
p, _ = cv2.projectPoints(obj, r, t, K, None); err = float(np.sqrt(((p.reshape(-1, 2) - img) ** 2).sum(1)).mean())
R, _ = cv2.Rodrigues(r); C = (-R.T @ t).ravel()
# OpenCV camera: x right, y down, z forward. Store R (world->camera rows) and C; f rescaled to 1920
k = 1920 / w0
PITCH = S + 2.0
pods = []
for i in range(-1, 7):
    for j in range(-1, 7):
        if (j < 0 and i < 2) or (i < 0 and j < 2): continue     # the floor in front of the nearest pod is empty in the still
        x0, z0 = i * PITCH, -j * PITCH
        pods.append([round(x0, 2), round(z0 - S, 2), round(x0 + S, 2), round(z0, 2)])   # [x0, z0, x1, z1] (z0 < z1)
HALL = {'x0': -11.0, 'x1': 60.0, 'z0': -62.0, 'z1': 9.5, 'h': 12.0}   # far walls at the visible back wall's base
# overhead trays (4.4 m): the two over the nearest pod back-project to z = -0.9 and x = 3.3; repeated every two pods
trays = [[[HALL['x0'], 4.4, z], [HALL['x1'], 4.4, z]] for z in (-0.9, -17.7, -34.5, -51.3)] + \
        [[[x, 4.4, HALL['z1']], [x, 4.4, HALL['z0']]] for x in (3.3, 20.1, 36.9, 53.7)]

# LEDs: bright small spots on dark surroundings
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
bg = cv2.blur(g, (21, 21)); spot = g - bg
mask = ((spot > 50) & (bg < 45)).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
leds = [[round(float(cen[q][0]) * k, 1), round(float(cen[q][1]) * k, 1), round(float(np.sqrt(st[q][4])) * k, 1)]
        for q in range(1, n) if 1 <= st[q][4] <= 40 and cen[q][1] > 0.2 * h0]
rng = np.random.default_rng(3); rng.shuffle(leds); leds = leds[:600]
out = {'note': __doc__.split('\n')[0], 'err_px_2560': round(err, 2),
       'camera': {'f': round(f * k, 2), 'cx': 960, 'cy': 540, 'C': [round(v, 4) for v in C], 'R': [[round(v, 6) for v in row] for row in R]},
       'pod': {'size': S, 'h': RH, 'pitch': PITCH}, 'pods': pods, 'hall': HALL,
       'flags': ['near walls (x0, z1) and side extents inferred, out of frame', 'far pods illustrative (generated still is not a consistent grid)'],
       'trays': trays, 'leds': leds}
json.dump(out, open(f'{ROOT}/motion/src/sectionB/hall.json', 'w'), separators=(',', ':'))
print('f', f, 'err', err, 'C', C, 'pods', len(pods), 'leds', len(leds), 'roll', np.degrees(np.arctan2(R[0][1], R[1][1])))
