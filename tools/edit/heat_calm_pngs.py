"""P6-006 heat map, v8 (Geoff 15 Dec: "remove the flames motif but keep the vibe"): recolour the Kong et al. 2026 class PNGs from the
published fire ramp (dark red -> orange -> pale yellow, which read as flames under the old blur glow) to a calm warm ramp of one
rose-red hue that only gets lighter with more hours. The data stay exactly as published: the PNGs hold four flat class colours
(no interpolation), each mapped 1:1 to a new colour; alpha (235) and every pixel's class are unchanged.
Usage: python3 -I tools/edit/heat_calm_pngs.py   ->  motion/public/p6/kong/{world,sasia}_{1p5,2p0}_calm.png"""
from pathlib import Path
from PIL import Image
import numpy as np

D = Path(__file__).resolve().parents[2] / 'motion/public/p6/kong'
# published class colour -> calm colour (keep in step with CLASSES in motion/src/p6/Heat.tsx)
MAP = {(140, 42, 31): (0x7A, 0x32, 0x38),     # 1-50 h
       (205, 51, 19): (0xA8, 0x3C, 0x3E),     # 50-200 h
       (228, 108, 38): (0xD4, 0x5E, 0x52),    # 200-500 h
       (245, 211, 160): (0xF2, 0xA0, 0x8C)}   # 500+ h
for n in ('world_1p5', 'world_2p0', 'sasia_1p5', 'sasia_2p0'):
    a = np.array(Image.open(D / f'{n}.png').convert('RGBA'))
    out = a.copy(); hit = np.zeros(a.shape[:2], bool)
    for src, dst in MAP.items():
        m = (a[..., 0] == src[0]) & (a[..., 1] == src[1]) & (a[..., 2] == src[2]) & (a[..., 3] > 0)
        out[m, :3] = dst; hit |= m
    left = (a[..., 3] > 0) & ~hit
    assert not left.any(), f'{n}: {left.sum()} pixels with an unknown colour'
    Image.fromarray(out).save(D / f'{n}_calm.png', optimize=True)
    print(n, 'ok', int(hit.sum()), 'class pixels')
