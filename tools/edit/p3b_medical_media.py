"""P3B medical imaging (Geoff 14 Dec: the code-drawn angiogram, head CT and dot body were "false renderings").
Prepares real images (Wikimedia Commons, PD / CC0 / CC BY / CC BY-SA; originals in assets/stills/medical/, credits in
docs/description_credits.md) and the whole-body imaging options for the Body shot into motion/public/p3b/med/.
  heart   L81 "Heart disease": a real coronary angiogram (cropped, graded; the narrowing's position -> med/meta.json)
  stroke  L81 "and stroke": a real head CT of an ischaemic stroke (cropped, graded; the infarct's position -> med/meta.json)
  body_a  L87 whole body, option (a): a real whole-body image, "aged" and "young" grades + a geodesic wave map from the eye
  body_b  option (b): a projection radiograph rendered from BodyParts3D anatomy (Blender thickness passes,
          tools/edit/p3b_body_passes_blender.py), bone density + contrast as the "aged" / "young" grade, same wave map
  body_c  option (c): an anatomical-atlas plate (Albinus 1747, public domain) treated as an imaging plate, same wave map
The wave map is the geodesic distance from one eye through the body silhouette (so the reset runs down the neck, arms and legs
rather than jumping gaps), stored 16-bit in the R (high) and G (low) bytes of an RGB PNG; the silhouette is in B.
Usage: python3 -I tools/edit/p3b_medical_media.py ROOT [part ...]"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
SRC = ROOT / 'assets/stills/medical'; OUT = ROOT / 'motion/public/p3b/med'; OUT.mkdir(parents=True, exist_ok=True)
META = OUT / 'meta.json'; meta = json.loads(META.read_text()) if META.exists() else {}
want = lambda k: not ONLY or k in ONLY

def save(a, name):
    Image.fromarray(np.clip(np.asarray(a) * 255 + 0.5, 0, 255).astype(np.uint8)).save(OUT / name, optimize=True); print(OUT / name)

def savej(a, name):
    Image.fromarray(np.clip(np.asarray(a) * 255 + 0.5, 0, 255).astype(np.uint8)).save(OUT / name, quality=93); print(OUT / name)

def geodesic(mask, seed, step=4):
    """distance (px of the full-res mask) from `seed` (x, y) through `mask`, by 8-neighbour min-plus relaxation at 1/step res"""
    h, w = mask.shape; m = np.asarray(Image.fromarray(mask.astype(np.uint8) * 255).resize((w // step, h // step), Image.BILINEAR)) > 40
    D = np.full(m.shape, np.inf, np.float32); sx, sy = int(seed[0] / step), int(seed[1] / step); D[sy, sx] = 0
    nb = [(dy, dx, np.hypot(dy, dx)) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
    for it in range(4000):
        P = np.pad(D, 1, constant_values=np.inf); new = D.copy()
        for dy, dx, c in nb: new = np.minimum(new, P[1 + dy:1 + dy + D.shape[0], 1 + dx:1 + dx + D.shape[1]] + c)
        new[~m] = np.inf
        if np.array_equal(new, D): break
        D = new
    D[~np.isfinite(D)] = D[np.isfinite(D)].max() if np.isfinite(D).any() else 0
    big = np.asarray(Image.fromarray(D * step).resize((w, h), Image.BILINEAR), np.float32)
    return big

def wavemap(name, mask, seed):
    D = geodesic(mask, seed); dmax = float(D[mask].max()); q = np.clip(D / dmax * 65535, 0, 65535).astype(np.uint16)
    rgb = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (mask * 255).astype(np.uint8)], -1)
    Image.fromarray(rgb).save(OUT / name, optimize=True); print(OUT / name, 'dmax', round(dmax)); return dmax

def tint(g, rgb):          # grey (H, W) in 0..1 -> RGB with a tint
    return np.clip(g[..., None] * np.array(rgb, np.float32)[None, None], 0, 1)

def grain(shape, k, seed):
    r = np.random.default_rng(seed); n = r.normal(0, 1, shape).astype(np.float32)
    return np.asarray(Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)), np.float32) / 128 - 1

AGED, YOUNG = (1.0, 0.93, 0.84), (0.86, 0.96, 1.0)   # warm-grey, dimmer = aged; clean cool-white = young (the reset is the
                                                     # film's cool "forecast" colour, as on the rail)
# ---------------------------------------------------------------- heart / stroke panels (800 x 600 on screen, written at 2x)
def panel(src, box, lesion, levels, tint_rgb, red_marks=False, vignette=0.35, unsharp=0.3, edge=0):
    """crop `box` (x0, y0, x1, y1, source px; 4:3) -> 1600 x 1200 grey, levels (black, white, gamma), soft vignette, tint.
    red_marks: the publisher's red arrow / asterisk are painted out (cv2 inpaint) before the grade. Returns the lesion in panel px."""
    import cv2
    im = cv2.imread(str(src), cv2.IMREAD_COLOR)
    if red_marks:
        b, g, r = [im[..., k].astype(int) for k in range(3)]
        m = ((r > 120) & (r - g > 60) & (r - b > 60)).astype(np.uint8) * 255
        m = cv2.dilate(m, np.ones((5, 5), np.uint8)); im = cv2.inpaint(im, m, 6, cv2.INPAINT_TELEA)
    gr = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    if edge: gr = gr[edge:-edge, edge:-edge]; box = tuple(v - edge for v in box); lesion = (lesion[0] - edge, lesion[1] - edge)   # drop the frame line
    x0, y0, x1, y1 = box; px, py = max(0, -x0), max(0, -y0)                 # a box past the image edge is padded with black
    gr = np.pad(gr, ((py, max(0, y1 - gr.shape[0])), (px, max(0, x1 - gr.shape[1]))))[y0 + py:y1 + py, x0 + px:x1 + px]
    gr = cv2.bilateralFilter(gr, 5, 0.06, 3)                                  # soften the source's JPEG blocks before upscaling
    gr = cv2.resize(gr, (1600, 1200), interpolation=cv2.INTER_LANCZOS4)
    if unsharp: gr = np.clip(gr + unsharp * (gr - cv2.GaussianBlur(gr, (0, 0), 3)), 0, 1)
    lo, hi, gam = levels; gr = np.clip((gr - lo) / (hi - lo), 0, 1) ** gam
    yy, xx = np.mgrid[0:1200, 0:1600]; d = np.hypot((xx - 800) / 800, (yy - 600) / 600)
    gr = gr * (1 - vignette * np.clip((d - 0.55) / 0.75, 0, 1) ** 1.5)
    k = 1600 / (x1 - x0); lx, ly = (lesion[0] - x0) * k / 2, (lesion[1] - y0) * k / 2
    return tint(gr, tint_rgb), (round(lx, 1), round(ly, 1))
IMG_TINT = (0.94, 0.98, 1.0)      # imaging: neutral grey, a breath cool (machine-made pictures)

# Heart: "Coronary angiography of a patient with STEMI being treated with primary PCI, showing partial occlusion of left circumflex
# coronary artery" (Todt et al. 2012, BMC Cardiovascular Disorders 12:9, CC BY 2.0, via Wikimedia Commons), 470 x 446. The
# occlusion is where the journal's red arrow points (painted out with its asterisk); our ring marks it instead.
if want('heart'):
    f = 'Coronary_angiography_of_a_STEMI_patient,_showing_partial_occlusion_of_left_circumflex_coronary_artery.jpg'
    img, les = panel(SRC / f, (0, 30, 470, 382), (231, 226), (0.10, 0.84, 1.3), IMG_TINT, red_marks=True)
    savej(img, 'heart_angiogram.jpg')
    meta['heart'] = {'file': 'p3b/med/heart_angiogram.jpg', 'lesion': les, 'r': 34,
                     'src': 'coronary angiogram of a heart attack (STEMI)',
                     'credit': 'Todt T, Maret E, Alfredsson J, Janzon M, Engvall J, Swahn E (2012), BMC Cardiovascular Disorders 12:9, CC BY 2.0, via Wikimedia Commons'}

# Stroke: "CT scan of the brain with an MCA infarct" by Lucien Monfils (CC BY-SA 4.0, via Wikimedia Commons; the edited version
# made for the Anatomist app), 2000 x 2502: an axial head CT with a large right middle-cerebral-artery infarct (the dark territory
# on the image's left, the patient's right) pressing the ventricles across. The whole head is shown on the CT's own black, set
# right of centre so the label sits in the black beside the infarct.
if want('stroke'):
    W2 = round(2502 * 4 / 3); x0 = -(W2 - 2000) // 2 - 350
    img, les = panel(SRC / 'CT_Brain_MCA_Infarct.jpg', (x0, 0, x0 + W2, 2502), (522, 1084), (0.09, 0.92, 1.05), IMG_TINT, vignette=0.0, unsharp=0.0, edge=12)
    savej(img, 'stroke_ct.jpg'); k = 600 / 2502
    meta['stroke'] = {'file': 'p3b/med/stroke_ct.jpg', 'lesion': les, 'r': 90, 'rx': round(313 * k), 'ry': round(688 * k), 'rot': 13,
                      'src': 'head CT of an ischaemic stroke (MCA infarct)',
                      'credit': 'CT scan of the brain with an MCA infarct, Lucien Monfils, CC BY-SA 4.0, via Wikimedia Commons'}

# ---------------------------------------------------------------- body (a): a real whole-body image
# "Whole-body projectional radiograph in a major trauma case" (Lodox Statscan; Evangelopoulos, Deyle, Zimmermann, Exadaktylos 2009,
# J Trauma Manag Outcomes, CC BY 2.0, via Wikimedia Commons), 1200 x 2675. The body is cut out of the trolley and sheets by its
# own silhouette (blurred threshold, largest part, holes filled) and set on black; aged = flat, dim, warm-grey; young = full
# contrast, cool-white. (The patient's leads, the metal on the right hip and both femur fractures stay: it is a trauma scan.)
BODY_A = {'file': 'Whole_body_radiograph_in_trauma.jpg', 'box': (150, 70, 1080, 2650), 'eye': (533, 130), 'thr': 0.34}
if want('body_a'):
    import cv2
    c = BODY_A; g = cv2.imread(str(SRC / c['file']), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    x0, y0, x1, y1 = c['box']; g = g[y0:y1, x0:x1]; k = 1600 / (y1 - y0); w = round((x1 - x0) * k)
    g = cv2.resize(g, (w, 1600), interpolation=cv2.INTER_AREA); pad = (800 - w) // 2
    g = np.pad(g, ((0, 0), (pad, 800 - w - pad)))
    m = (cv2.GaussianBlur(g, (0, 0), 5) > c['thr']).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    ff = (1 - m).astype(np.uint8); cv2.floodFill(ff, None, (0, 0), 2); mask = ff != 2
    soft = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 2.5)
    lv = lambda a, lo, hi, gam: np.clip((a - lo) / (hi - lo), 0, 1) ** gam
    young = tint(lv(g, 0.30, 0.95, 1.1) * soft, YOUNG); aged = tint(lv(g, 0.22, 1.10, 1.35) * 0.82 * soft, AGED)
    eye = ((c['eye'][0] - x0) * k + pad, (c['eye'][1] - y0) * k)
    save(young, 'body_a_young.png'); save(aged, 'body_a_aged.png'); dmax = wavemap('body_a_wave.png', mask, eye)
    meta['body_a'] = {'w': 800, 'h': 1600, 'eye': eye, 'dmax': dmax, 'src': 'whole-body radiograph of a trauma patient (Lodox)',
                      'credit': 'Evangelopoulos DS, Deyle S, Zimmermann H, Exadaktylos AK (2009), J Trauma Manag Outcomes, CC BY 2.0, via Wikimedia Commons'}

# ---------------------------------------------------------------- body (b): BodyParts3D projection radiograph
if want('body_b'):
    import imageio.v3 as iio
    P = SRC / 'body_bp3d'
    def rd(n):
        a = np.asarray(iio.imread(P / f'{n}.exr')); return a.reshape(a.shape[-3], a.shape[-2], -1)[..., 0].astype(np.float32)
    A = {n: rd(n) for n in ['skin', 'bone', 'cart', 'lung', 'heart', 'organ', 'eye']}
    N = {k: v / max(1e-6, float(np.percentile(v[v > 0], 99.5))) for k, v in A.items()}
    def xray(bone, soft, gam):
        mu = soft * N['skin'] - 0.5 * N['lung'] + bone * N['bone'] + 0.35 * N['cart'] + 0.06 * N['heart'] + 0.04 * N['organ']
        g = 1 - np.exp(-np.clip(mu, 0, None) * 1.5); return np.clip(g / (1 - np.exp(-1.5 * 1.7)), 0, 1) ** gam
    mask = A['skin'] > 0.02 * A['skin'].max()
    young = tint(xray(1.25, 0.62, 1.05), YOUNG)
    aged = tint(np.clip(xray(0.62, 0.62, 1.35) * 0.80 + 0.035 * grain(mask.shape, 1, 7) * mask, 0, 1), AGED)
    ys, xs = np.nonzero(A['eye'] > 0.3 * A['eye'].max()); eye = (float(xs[xs < A['eye'].shape[1] / 2].mean()), float(ys.mean()))
    save(young, 'body_b_young.png'); save(aged, 'body_b_aged.png')
    dmax = wavemap('body_b_wave.png', mask, eye)
    meta['body_b'] = {'w': mask.shape[1], 'h': mask.shape[0], 'eye': eye, 'dmax': dmax, 'src': 'whole-body radiograph rendered from BodyParts3D anatomy (DBCLS)',
                      'credit': 'Whole-body radiograph rendered from BodyParts3D (DBCLS, CC BY-SA 2.1 JP) via the human-body atlas meshes (CC BY-SA 4.0)'}

# ---------------------------------------------------------------- body (c): a coronal MRI-like section of the same anatomy
# The BodyParts3D meshes cut by coronal planes (cut_<y0>.npz), even-odd filled per structure, given T1-weighted grey levels (fat
# bright, muscle dark grey, cortical bone black with bright marrow, lungs black, liver mid grey, eyes dark) with MRI texture, a coil
# bias field and Rician noise. The slice follows the body: through the eyes for the head, mid-trunk for the torso and thighs,
# further back for the shins. "Aged": thinner muscle (sarcopenia: more fat between the fibres), more noise, warm-grey and dimmer;
# "young": full muscle, clean, cool-white.
if want('body_c'):
    import cv2
    H, W = 1600, 800; S = H / 1.78; P = SRC / 'body_bp3d'
    PL = [-0.155, -0.130, -0.120, -0.090, -0.060, -0.040]
    def fill(a):
        x0 = a[:, 0] * S + W / 2; y0 = (1.72 - a[:, 1]) * S; x1 = a[:, 2] * S + W / 2; y1 = (1.72 - a[:, 3]) * S
        m = np.zeros((H, W + 1), np.int32)
        lo = np.ceil(np.minimum(y0, y1) - 0.5).astype(int); hi = np.ceil(np.maximum(y0, y1) - 0.5).astype(int)
        for k in np.nonzero(hi > lo)[0]:
            rows = np.arange(max(lo[k], 0), min(hi[k], H)); yc = rows + 0.5
            np.add.at(m, (rows, np.clip(np.ceil(x0[k] + (yc - y0[k]) * (x1[k] - x0[k]) / (y1[k] - y0[k]) - 0.5).astype(int), 0, W)), 1)
        c = np.cumsum(m, 1); ok = (c[:, -1] % 2 == 0)[:, None]                 # rows with unbalanced crossings (open mesh) dropped
        return ((c[:, :W] % 2) * ok).astype(bool)
    def masks(y0):
        Z = np.load(P / f'cut_{y0:+.3f}.npz'); G = {}
        for key in Z.files:
            g = key.split('|')[1]; G[g] = G.get(g, np.zeros((H, W), bool)) | fill(Z[key])
        return G
    MS = {y: masks(y) for y in PL}
    blur = lambda a, r: cv2.GaussianBlur(a.astype(np.float32), (0, 0), r)
    def tex(r, a, seed):
        b = blur(np.random.default_rng(seed).normal(0, 1, (H, W)), r); return 1 + a * b / max(1e-6, float(b.std()))
    TX = {k: tex(*v) for k, v in {'fat': (3, 0.035, 1), 'mus': (1.5, 0.10, 2), 'org': (2.5, 0.05, 3), 'gut': (2, 0.25, 4), 'lung': (3, 0.4, 5),
                                  'brain': (2.5, 0.05, 6), 'bone': (2.5, 0.1, 7), 'marrow': (2, 0.08, 8)}.items()}
    morph = lambda m, op, k: cv2.morphologyEx(m.astype(np.uint8), op, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))) > 0
    def t1(M, mus_k):
        z = lambda k: M.get(k, np.zeros((H, W), bool))
        any_ = z('skin') | z('muscle') | z('bone') | z('organ') | z('lung') | z('brain') | z('gut') | z('heart')
        ff = (~any_).astype(np.uint8); cv2.floodFill(ff, None, (0, 0), 2); solid = ff != 2       # the section's outline, holes filled
        img = np.where(solid, 0.80 * TX['fat'], 0.0)
        def put(m, v):
            nonlocal img; img = np.where(m, v, img)
        mus = morph(z('muscle'), cv2.MORPH_CLOSE, 7)
        mus = morph(mus, cv2.MORPH_DILATE, mus_k) if mus_k > 0 else morph(mus, cv2.MORPH_ERODE, -mus_k) if mus_k < 0 else mus
        put(mus & solid, 0.30 * TX['mus']); put(z('organ'), 0.46 * TX['org']); put(z('gut'), 0.36 * TX['gut']); put(z('heart'), 0.10)
        put(z('lung'), 0.03 * TX['lung']); put(z('brain'), 0.50 * TX['brain']); put(z('csf'), 0.06); put(z('eye'), 0.10)
        bone = z('bone'); put(bone, 0.05 * TX['bone']); put(morph(bone, cv2.MORPH_ERODE, 7), 0.72 * TX['marrow']); put(z('cart'), 0.18)
        return img, solid
    KEYS = [(2.0, -0.155), (1.47, -0.155), (1.40, -0.090), (0.62, -0.090), (0.48, -0.050), (0.10, -0.050), (0.04, -0.090), (-1.0, -0.090)]
    zr = 1.72 - (np.arange(H) + 0.5) / S; ysl = np.interp(-zr, [-k[0] for k in KEYS], [k[1] for k in KEYS])
    def body(mus_k, noise, seed):
        IM = {y: t1(MS[y], mus_k) for y in PL}; out = np.zeros((H, W), np.float32); sil = np.zeros((H, W), np.float32)
        p = np.array(PL)
        for r in range(H):
            i = min(max(int(np.searchsorted(p, ysl[r])), 1), len(p) - 1); a, b = p[i - 1], p[i]; u = (ysl[r] - a) / (b - a)
            out[r] = IM[a][0][r] * (1 - u) + IM[b][0][r] * u; sil[r] = IM[a][1][r] * (1 - u) + IM[b][1][r] * u
        rng = np.random.default_rng(seed)
        bias = 1 + 0.10 * cv2.resize(blur(np.random.default_rng(9).normal(0, 1, (H // 16, W // 16)), 3) / 0.25, (W, H))
        out = blur(out, 0.9) * bias
        out = np.sqrt((out + rng.normal(0, noise, (H, W))) ** 2 + rng.normal(0, noise, (H, W)) ** 2)   # Rician, as magnitude MRI
        keep = blur(morph(sil > 0.5, cv2.MORPH_DILATE, 9), 3)                 # true black ground: no noise floor off the body
        return np.clip(out * keep, 0, 1), sil > 0.5
    yg, mask = body(2, 0.022, 11); ag, _ = body(-3, 0.045, 12)
    save(tint(yg, YOUNG), 'body_c_young.png'); save(tint(ag * 0.86, AGED), 'body_c_aged.png')
    eye = tuple(meta['body_b']['eye']) if 'body_b' in meta else (373.7, 172.7)
    dmax = wavemap('body_c_wave.png', mask, eye)
    meta['body_c'] = {'w': W, 'h': H, 'eye': eye, 'dmax': dmax, 'src': 'coronal MRI-like section computed from BodyParts3D anatomy (DBCLS)',
                      'credit': 'Coronal MRI-like section computed from BodyParts3D (DBCLS, CC BY-SA 2.1 JP) via the human-body atlas meshes (CC BY-SA 4.0)'}

META.write_text(json.dumps(meta, indent=1)); print(META)
