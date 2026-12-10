"""Fit a pinhole camera (f = 1000 px, centred) to the Part One board plate: the board rectangle (aspect 2400:1300, width 1)
-> Blackboard.tsx QUAD. Writes motion/src/p3a/camfit.json (R: local->camera rows, t: board top-left in camera coords).
The fit leaves ~60 px of corner error (the plate is not an exact pinhole view); Wall.tsx blends the corners over the move."""
import json, numpy as np
from pathlib import Path
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
Q = np.array([(0, -540), (1700, 200), (1736, 874), (0, 1030)], float); asp = 1300 / 2400; F = 1000.0
C = np.array([[0, 0, 0], [1, 0, 0], [1, asp, 0], [0, asp, 0]], float)
def proj(p):
    R = Rot.from_rotvec(p[:3]).as_matrix(); pc = (R @ C.T).T + p[3:6]
    return np.stack([F * pc[:, 0] / pc[:, 2] + 960, F * pc[:, 1] / pc[:, 2] + 540], 1)
best = min((least_squares(lambda p: (proj(p) - Q).ravel(), np.array([0, ry, 0, -.4, -.4, z])) for ry in (-.5, -.8, -1.1) for z in (.4, .7, 1.0)), key=lambda r: r.cost)
R = Rot.from_rotvec(best.x[:3]).as_matrix()
print('max err', np.abs(proj(best.x) - Q).max(), proj(best.x).round())
json.dump({'f': F, 'R': R.tolist(), 't': best.x[3:6].tolist()}, open(Path(__file__).resolve().parents[1] / 'camfit.json', 'w'))
