"""Coronal atlas plates for P3-018 (Review 5 N38): the MNI152 brain point sample (motion/src/p3a/brain.json, 30k labelled points)
-> 14 coronal sections, each as two PNGs: a grey scan (sec_NN_g.png) and the cell-type atlas fill (sec_NN_c.png).
Cell classes by region (illustrative mapping, after the Allen/BICCN human atlas layout): cortex in layers L1, L2/3, L4, L5, L6
(by depth from the surface), white matter (oligodendrocytes), striatum (medium spiny neurons), thalamus, hippocampus,
cerebellum (granule cells, Purkinje layer at the surface), brainstem.  Usage: python3 tools/p3/brain_sections.py"""
import json, numpy as np
from pathlib import Path
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
from PIL import Image
R = Path(__file__).resolve().parents[2]
P = json.load(open(R / 'motion/src/p3a/brain.json'))
xyz = np.array([p[:3] for p in P]); reg = [p[3] for p in P]
CODE = {'ctx': 1, 'wm': 2, 'cb': 3, 'bs': 4, 'thal': 5, 'hip': 6, 'str': 7}
lab = np.array([CODE[r] for r in reg])
tree = cKDTree(xyz)
RES = 0.25                                   # mm per pixel
xs = np.arange(-76, 76, RES); zs = np.arange(88, -76, -RES)
X, Z = np.meshgrid(xs, zs)
# colours: machine inks (cool-led), one per class; cortex layers each their own
COL = {'L1': (245, 245, 240), 'L23': (212, 240, 0), 'L4': (255, 225, 77), 'L5': (255, 61, 127), 'L6': (122, 77, 255),
       2: (176, 196, 214), 3: (25, 227, 161), 'pk': (255, 225, 77), 4: (120, 140, 160), 5: (255, 120, 60), 6: (70, 200, 255), 7: (25, 227, 161)}
GREY = {1: 120, 2: 205, 3: 140, 4: 170, 5: 150, 6: 125, 7: 135}
YS = list(np.linspace(62, -92, 14))
rng = np.random.default_rng(3)
counts = []
for k, y0 in enumerate(YS):
    q = np.stack([X.ravel(), np.full(X.size, y0), Z.ravel()], 1)
    d, i = tree.query(q, distance_upper_bound=4.6, workers=-1)
    L = np.where(np.isfinite(d), lab[np.minimum(i, len(lab) - 1)], 0).reshape(X.shape)
    # clean: majority-ish smoothing of each label, fill holes in the mask
    mask = ndi.binary_fill_holes(ndi.binary_closing(L > 0, iterations=6)); mask = ndi.binary_opening(mask, iterations=4)
    sm = np.zeros(L.shape + (8,), np.float32)
    for c in range(1, 8): sm[..., c] = ndi.gaussian_filter((L == c).astype(np.float32), 5)
    L2 = np.where(mask, sm[..., 1:].argmax(-1) + 1, 0)
    # the interhemispheric fissure: a thin gap at the midline through cortex (stops at the white matter / corpus callosum)
    fis = (np.abs(X) < 0.9) & (L2 == 1) & (Z > -10)
    mask &= ~fis; L2 = np.where(mask, L2, 0)
    depth = ndi.distance_transform_edt(mask) * RES      # mm from the outer surface
    dwm = ndi.distance_transform_edt(L2 != 2) * RES     # mm to the nearest white matter
    frac = depth / np.maximum(1e-3, depth + dwm)         # 0 at the pial surface, 1 at the white matter
    img = np.zeros(L.shape + (4,), np.uint8); g = np.zeros(L.shape + (4,), np.uint8)
    noise = ndi.gaussian_filter(rng.random(L.shape), 1.2); noise = (noise - noise.mean()) / noise.std()
    fine = rng.random(L.shape)
    n = {}
    for c in range(1, 8):
        m = L2 == c
        if c == 1:
            for name, a, b in [('L1', 0, 0.1), ('L23', 0.1, 0.42), ('L4', 0.42, 0.52), ('L5', 0.52, 0.72), ('L6', 0.72, 9)]:
                mm = m & (frac >= a) & (frac < b); img[mm, :3] = COL[name]; n[name] = int(mm.sum())
        elif c == 3:
            pk = m & (depth < 1.0); img[m & ~pk, :3] = COL[3]; img[pk, :3] = COL['pk']
        else: img[m, :3] = COL[c]
        g[m, :3] = GREY[c]
    # texture: each "cell" a speck of slightly different brightness (spatial-transcriptomics feel, not dots on black)
    shade = np.clip(0.78 + 0.10 * noise + 0.18 * (fine - 0.5), 0.45, 1.1)
    img[..., :3] = np.clip(img[..., :3] * shade[..., None], 0, 255)
    gs = np.clip(0.85 + 0.12 * noise + 0.2 * (fine - 0.5), 0, 1.3)
    g[..., :3] = np.clip(g[..., :3] * gs[..., None], 0, 255)
    # region boundaries: thin dark lines (atlas plates)
    edge = np.zeros(L.shape, bool)
    lay = np.where(L2 == 1, 10 + np.digitize(frac, [0.1, 0.42, 0.52, 0.72]), L2)
    for dy, dx in [(0, 1), (1, 0)]:
        edge |= lay != np.roll(np.roll(lay, dy, 0), dx, 1)
    edge = ndi.binary_dilation(edge, iterations=1) & mask
    img[edge, :3] = (img[edge, :3] * 0.35).astype(np.uint8)
    img[..., 3] = np.where(mask, 255, 0); g[..., 3] = np.where(mask, 255, 0)
    outline = mask ^ ndi.binary_erosion(mask, iterations=3)
    img[outline, :3] = (230, 236, 240); g[outline, :3] = (235, 235, 235)
    hip = ndi.binary_dilation(L2 == 6, iterations=4)
    h = np.zeros(L.shape + (4,), np.uint8); h[hip] = (255, 255, 255, 255)
    out = R / 'motion/public/p3a/brain'
    Image.fromarray(h, 'RGBA').resize((608, 656), Image.LANCZOS).save(out / f'sec_{k:02d}_h.png', optimize=True)
    hy, hx = np.nonzero((L2 == 6) & (X < 0))
    hipc = [round(float(xs[int(hx.mean())]), 1), round(float(zs[int(hy.mean())]), 1)] if len(hx) > 200 else None
    for im, tag in [(img, 'c'), (g, 'g')]:
        Image.fromarray(im, 'RGBA').resize((608, 656), Image.LANCZOS).save(out / f'sec_{k:02d}_{tag}.png', optimize=True)
    counts.append({'y': round(float(y0), 1), 'px': int(mask.sum()), 'hip': hipc})
    print(k, round(y0, 1), int(mask.sum()))
json.dump({'note': 'coronal plates from tools/p3/brain_sections.py; y in MNI mm (anterior +); image 608x656 px = 152 x 164 mm', 'sections': counts}, open(R / 'motion/src/p3a/brain_sections.json', 'w'))
