"""P3-018 brain atlas points: the MNI ICBM152 2009a template (bundled with nilearn; McConnell Brain Imaging Centre, free use
with acknowledgement) -> ~26k points inside the brain, each tagged with a coarse region (white matter, cortex, cerebellum,
hippocampus, striatum, thalamus, brainstem). Coordinates in mm (MNI). Writes motion/src/p3a/brain.json."""
import json, os, numpy as np, nibabel as nib
from nilearn import datasets
D = os.path.dirname(datasets.__file__) + '/data/'
gm = nib.load(D + 'mni_icbm152_gm_tal_nlin_sym_09a_converted.nii.gz'); wm = nib.load(D + 'mni_icbm152_wm_tal_nlin_sym_09a_converted.nii.gz')
G, Wm, A = gm.get_fdata(), wm.get_fdata(), gm.affine
rs = np.random.RandomState(4)
pts = []
idx = np.argwhere((G + Wm) > 0.5)
sel = idx[rs.choice(len(idx), 30000, replace=False)]
xyz = (A @ np.c_[sel, np.ones(len(sel))].T).T[:, :3] + rs.uniform(-0.9, 0.9, (len(sel), 3))
for (i, j, k), (x, y, z) in zip(sel, xyz):
    g, w = G[i, j, k], Wm[i, j, k]
    if z < -22 and y < -42: r = 'cb'
    elif abs(x) < 14 and y < -14 and z < -10: r = 'bs'
    elif w > g: r = 'wm'
    elif 18 < abs(x) < 36 and -42 < y < -8 and -22 < z < -2: r = 'hip'
    elif 9 < abs(x) < 30 and -6 < y < 24 and -6 < z < 20: r = 'str'
    elif abs(x) < 19 and -34 < y < -4 and -4 < z < 18: r = 'thal'
    else: r = 'ctx'
    pts.append([round(float(x), 1), round(float(y), 1), round(float(z), 1), r])
json.dump(pts, open(os.path.join(os.path.dirname(__file__), '..', 'brain.json'), 'w'), separators=(',', ':'))
from collections import Counter; print(Counter(p[3] for p in pts))
