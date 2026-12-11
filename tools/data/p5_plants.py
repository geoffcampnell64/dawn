"""P5-017 plant map data (viz audit O1, Geoff 11 Dec): the world's steel and cement plants, real locations, sized by capacity.

Sources (raw copies in data/raw/sfi/, downloaded 11 Dec 2026 from Zenodo):
- Cement: Spatial Finance Initiative GeoAsset, "Global database of cement production assets and upstream suppliers"
  (Tkachenko et al. 2023, Dryad doi:10.5061/dryad.6t1g1jx4f; Zenodo 8408245), CC0. Operating integrated plants (with kilns).
- Steel: Spatial Finance Initiative GeoAsset, "Global Database of Iron and Steel Production Assets" (McCarten et al., July 2021;
  Zenodo 16902623 archive copy), CC BY 4.0. Operating iron- and steel-making plants (integrated, mini-mill, DRI).
  About half carry no published capacity; those are drawn at the median capacity of their plant type (flag `e` = 1).
(Global Energy Monitor's trackers were the first choice but globalenergymonitor.org is not reachable from this environment.)

Output: motion/src/data/p5_plants.json = {"steel": [[lon, lat, Mt, e], ...], "cement": [[lon, lat, Mt], ...], totals}.
Run: python3 -I tools/data/p5_plants.py /home/user/Dawn
"""
import csv, json, statistics, sys
from pathlib import Path

import openpyxl

root = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
raw = root / 'data/raw/sfi'

cement = []
for r in csv.DictReader(open(raw / 'SFI-Global-Cement-Database-assets.csv', encoding='utf-8-sig')):
    if r['status'] != 'Operating' or r['plant_type'] != 'Integrated':
        continue
    try:
        lat, lon, cap = float(r['latitude']), float(r['longitude']), float(r['capacity'])
    except ValueError:
        continue
    if cap > 0:
        cement.append([round(lon, 2), round(lat, 2), round(cap, 2)])

ws = openpyxl.load_workbook(raw / 'SFI-Global-Steel-Database-July-2021.xlsx', read_only=True)['SFI_ALD_Steel_Database']
rows = list(ws.iter_rows(values_only=True))
R = [dict(zip(rows[0], r)) for r in rows[1:]]
TYPES = {'Integrated', 'Mini-Mill', 'Integrated and Mini-Mill', 'DRI'}
S = [r for r in R if r['status'] == 'Operating' and r['plant_type'] in TYPES and r['latitude'] is not None]
med = {t: statistics.median([r['capacity'] for r in S if r['plant_type'] == t and isinstance(r['capacity'], (int, float))]) for t in TYPES}
steel = []
for r in S:
    known = isinstance(r['capacity'], (int, float)) and r['capacity'] > 0
    cap = float(r['capacity']) if known else med[r['plant_type']]
    steel.append([round(float(r['longitude']), 2), round(float(r['latitude']), 2), round(cap, 2), 0 if known else 1])

out = {'source': 'Spatial Finance Initiative GeoAsset: cement (Tkachenko et al. 2023, CC0), iron and steel (McCarten et al. 2021, CC BY 4.0)',
       'steel_median_by_type': {k: round(v, 2) for k, v in med.items()},
       'n_steel': len(steel), 'n_steel_estimated': sum(s[3] for s in steel), 'n_cement': len(cement),
       'steel_Mt': round(sum(s[2] for s in steel), 1), 'cement_Mt': round(sum(c[2] for c in cement), 1),
       'steel': steel, 'cement': cement}
dst = root / 'motion/src/data/p5_plants.json'
dst.write_text(json.dumps(out, separators=(',', ':')))
print(dst, {k: v for k, v in out.items() if k not in ('steel', 'cement')})
