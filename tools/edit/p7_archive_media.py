"""P7-006 (14 Dec notes #12, D9 A): the Stasi Records Archive, Berlin, as a real photograph.
Source: "Archivalien im Depot der Stasiunterlagenbehörde 4 – 360° Foto.jpg", Maximilian Schönherr, 18 Oct 2018, Wikimedia Commons,
CC BY-SA 4.0 (5376 x 2688 equirectangular, RICOH THETA V): the "Kupferkessel" stack room of the Stasi Records Archive, Haus 8, the
former Ministry for State Security, Berlin-Lichtenberg. https://commons.wikimedia.org/wiki/File:Archivalien_im_Depot_der_Stasiunterlagenbeh%C3%B6rde_4_%E2%80%93_360%C2%B0_Foto.jpg
This makes a rectilinear (pinhole) view looking down the aisle between two rows of shelved files (yaw at the door, pitch 0), so
a plain scale about the vanishing point IS a push down the aisle (a narrower field of view), and finds the shelf uprights (the
vertical lines that turn into lines of light) as segments in the view's normalised coordinates -> motion/src/p7/data/archive_lines.json.
Grade: P7 footage grade (deep blacks, slight warmth kept: the files are paper), mild unsharp mask for the ~1.7x upsample.
Usage: python3 -I tools/edit/p7_archive_media.py ROOT ORIGINAL.jpg"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
import cv2

ROOT, SRC = Path(sys.argv[1]), sys.argv[2]
OW, OH, HFOV = 2560, 1440, 84.0                 # output, horizontal field of view (deg)
YAW, PITCH = 180.0 + 1.0, -1.5                  # the aisle's vanishing point (deg in the equirect: 180 = image centre)
eq = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
EH, EW = eq.shape[:2]
f = (OW / 2) / math.tan(math.radians(HFOV / 2))
xs, ys = np.meshgrid(np.arange(OW) - OW / 2 + 0.5, np.arange(OH) - OH / 2 + 0.5)
d = np.stack([xs, -ys, np.full_like(xs, f)], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True)
p = math.radians(PITCH); cp, sp = math.cos(p), math.sin(p)
dy, dz = d[..., 1] * cp + d[..., 2] * sp, -d[..., 1] * sp + d[..., 2] * cp
lon = np.degrees(np.arctan2(d[..., 0], dz)) + YAW
lat = np.degrees(np.arcsin(np.clip(dy, -1, 1)))
mx = ((lon % 360) / 360 * EW - 0.5).astype(np.float32); my = ((90 - lat) / 180 * EH - 0.5).astype(np.float32)
view = cv2.remap(eq, mx, my, interpolation=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_WRAP)
img = Image.fromarray(np.clip(view, 0, 255).astype(np.uint8))
img = img.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
# grade: lift nothing, crush the blown ceiling a little, deepen blacks (P7 footage grade, as tools/edit p6/p7 media)
a = np.asarray(img).astype(np.float32) / 255
a = np.clip((a - 0.035) / 0.95, 0, 1) ** 1.12
a = a * np.array([1.0, 0.985, 0.95])
img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
dst = ROOT / 'motion/public/p7/stasi_archive.jpg'; img.save(dst, quality=90)
# shelf uprights and the end panels' joints: the strongest vertical edges (Sobel-x column profile peaks of this view, each kept over
# the rows where its edge is continuous; checked by eye against the view). x, top y, x, bottom y, normalised to the frame
V = [(0.203, 0.0, 1.0), (0.222, 0.0, 1.0), (0.241, 0.0, 1.0), (0.421, 0.0, 0.87), (0.430, 0.0, 0.66), (0.489, 0.0, 0.65),
     (0.615, 0.0, 0.65), (0.662, 0.0, 0.66), (0.674, 0.0, 0.88), (0.941, 0.0, 1.0), (0.958, 0.0, 1.0), (0.974, 0.0, 1.0)]
merged = [[x, y0, x, y1] for x, y0, y1 in V]
json.dump({'w': OW, 'h': OH, 'hfov': HFOV, 'lines': merged}, open(ROOT / 'motion/src/p7/data/archive_lines.json', 'w'))
print(dst, dst.stat().st_size // 1024, 'KB ·', len(merged), 'uprights')
