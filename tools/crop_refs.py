"""Cut each reference tile out of the contact sheets (400x260 grid) -> refs/crops/<ID>.jpg.
Removes the label box (top strip) and trims the sheet's white margins."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(sys.argv[1])
sheets = {
    'C_1': ['C1', 'C2', 'C3', 'C4'],
    'DOG_1': [f'DOG{i}' for i in range(1, 14)],
    'I_1': [f'I{i}' for i in range(1, 17)],
    'I_2': [f'I{i}' for i in range(17, 33)],
    'MIA_1': [f'MIA{i}' for i in range(1, 11)],
    'ROS_1': [f'ROS{i}' for i in range(1, 12)],
    'SAS_1': [f'SAS{i}' for i in range(1, 8)],
    'TCR_1': [f'TCR{i}' for i in range(1, 17)],
    'NEW_C5-S4': ['C5', 'C6', 'DC1', 'DC2', 'DC3', 'DC4', 'DC5', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'S1', 'S2', 'S3', 'S4'],
}
out = root / 'crops'
out.mkdir(exist_ok=True)
for name, ids in sheets.items():
    im = Image.open(root / 'sheets' / f'{name}.jpg').convert('RGB')
    cols = im.width // 400
    for k, rid in enumerate(ids):
        r, c = divmod(k, cols)
        cell = np.asarray(im.crop((c * 400, r * 260 + 28, c * 400 + 400, r * 260 + 260)))
        ink = (cell < 246).any(axis=2)
        ys, xs = np.where(ink)
        if len(ys) == 0:
            continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        Image.fromarray(cell[y0:y1, x0:x1]).save(out / f'{rid}.jpg', quality=88)
print(len(list(out.glob('*.jpg'))), 'crops')
