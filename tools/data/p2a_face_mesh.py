"""P2A-020 synthetic presenter: the MediaPipe canonical face model (Apache-2.0, google-ai-edge/mediapipe,
modules/face_geometry/data/canonical_face_model.obj: an average face, not any person) -> motion/src/p2a/faceMesh.json.
Opens the mouth and eyes (drops the triangles inside the inner-lip and eye rings) and precomputes a jaw weight per vertex.
Usage: python3 -I tools/data/p2a_face_mesh.py ROOT   (source cached at gen/face/canonical_face_model.obj)"""
import json, sys
from pathlib import Path
import numpy as np
ROOT = Path(sys.argv[1])
V, F = [], []
for l in open(ROOT / 'gen/face/canonical_face_model.obj'):
    p = l.split()
    if p and p[0] == 'v': V.append([float(x) for x in p[1:4]])
    if p and p[0] == 'f': F.append([int(x.split('/')[0]) - 1 for x in p[1:4]])
V, F = np.array(V), np.array(F)
LIP_IN = {78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 95, 88, 178, 87, 14, 317, 402, 318, 324}
EYE_L = {33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246}
EYE_R = {263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466}
keep = [f for f in F if not (set(f) <= LIP_IN or set(f) <= EYE_L or set(f) <= EYE_R)]
LOWER = {95, 88, 178, 87, 14, 317, 402, 318, 324, 146, 91, 181, 84, 17, 314, 405, 321, 375}
UPPER = {191, 80, 81, 82, 13, 312, 311, 310, 415, 185, 40, 39, 37, 0, 267, 269, 270, 409, 61, 291, 78, 308}
mouthY, chinY = -4.3, -9.4
w = np.zeros(len(V))
for i, (x, y, z) in enumerate(V):
    if i in UPPER: continue
    if y < mouthY + 0.15:
        k = np.clip((mouthY + 0.15 - y) / (mouthY - chinY), 0, 1) ** 0.35
        w[i] = k * np.clip(1 - (abs(x) - 3.5) / 3.5, 0, 1)
    if i in LOWER: w[i] = max(w[i], 0.85)
eye = lambda s: V[list(s)].mean(0).round(3).tolist()
json.dump({'v': V.round(3).ravel().tolist(), 'f': np.array(keep).ravel().tolist(), 'jaw': w.round(3).tolist(),
           'eyeL': eye(EYE_L), 'eyeR': eye(EYE_R), 'mouth': V[[13, 14]].mean(0).round(3).tolist()}, open(ROOT / 'motion/src/p2a/faceMesh.json', 'w'))
print(len(V), 'verts', len(keep), 'tris of', len(F))
