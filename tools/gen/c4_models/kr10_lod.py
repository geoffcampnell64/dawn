# KUKA KR 10 R1420 (ROS-Industrial visual meshes, assets/models/kuka_kr10r1420) -> three levels of detail for the Section C
# arm line (motion/src/sectionC/ArmLine.tsx renders them live in three.js, each arm with its own joint motion).
# Usage: python3 -I tools/gen/c4_models/kr10_lod.py ROOT      (numpy + fast-simplification)
# Output: motion/public/sectionC/kr10/kr10_lod.bin = uint32 header length, JSON header, then per mesh int16 positions (0.05 mm
# units, link frame) and uint16 triangle indices. Header: {"scale": metres per unit, "links": [...], "meshes": [[lod, link, nv, nf,
# voff, foff], ...]} (offsets in bytes from the start of the data block).
import sys, json, struct, numpy as np, fast_simplification

ROOT = sys.argv[1]
SRC = f'{ROOT}/assets/models/kuka_kr10r1420/'
OUT = f'{ROOT}/motion/public/sectionC/kr10/kr10_lod.bin'
LINKS = ['base_link', 'link_1', 'link_2', 'link_3', 'link_4', 'link_5', 'link_6']
# target triangle counts per LOD (near, middle, far)
TARGET = {'base_link': (6000, 1400, 360), 'link_5': (2700, 800, 240), 'link_6': (1484, 400, 120)}
DEF = (6500, 1600, 420)
UNIT = 5e-5

def read_stl(path):
    b = open(path, 'rb').read()
    nt = struct.unpack_from('<I', b, 80)[0]
    rec = np.frombuffer(b, dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=nt, offset=84)
    v = rec['v'].reshape(-1, 3).astype(np.float64)
    q = np.round(v / 1e-6).astype(np.int64)
    uq, inv = np.unique(q, axis=0, return_inverse=True)
    f = inv.reshape(-1, 3)
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return uq * 1e-6, f

import os
os.makedirs(os.path.dirname(OUT), exist_ok=True)
data, meshes = bytearray(), []
for li, name in enumerate(LINKS):
    v, f = read_stl(SRC + name + '.stl')
    for lod, tgt in enumerate(TARGET.get(name, DEF)):
        if len(f) > tgt:
            vv, ff = v, f
            for agg in (7, 9, 10):                  # the base has many loose parts: push harder until it reaches the target
                vv, ff = fast_simplification.simplify(np.asarray(vv, np.float32), np.asarray(ff, np.int32), target_count=tgt, agg=agg)
                if len(ff) <= tgt * 1.1: break
        else:
            vv, ff = v, f
        assert len(vv) < 65536
        vo = len(data); data += np.round(np.asarray(vv) / UNIT).astype('<i2').tobytes()
        while len(data) % 4: data += b'\0'
        fo = len(data); data += np.asarray(ff).astype('<u2').tobytes()
        while len(data) % 4: data += b'\0'
        meshes.append([lod, li, int(len(vv)), int(len(ff)), vo, fo])
        print(name, 'lod', lod, len(f), '->', len(ff))
hdr = json.dumps({'scale': UNIT, 'links': LINKS, 'meshes': meshes}).encode()
hdr += b' ' * ((4 - len(hdr) % 4) % 4)
with open(OUT, 'wb') as fh:
    fh.write(struct.pack('<I', len(hdr))); fh.write(hdr); fh.write(bytes(data))
print(OUT, os.path.getsize(OUT), 'bytes')
