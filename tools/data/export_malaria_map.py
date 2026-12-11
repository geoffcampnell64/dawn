"""WHO malaria deaths per country (2024 estimates, via Our World in Data) -> motion/src/p3b/data/malaria2024.json, keyed by the
world-atlas countries-50m name, for the P3B L75 push-back map. Source CSV: data/raw/owid/number-of-deaths-from-malaria-who.csv
(OWID grapher 'number-of-deaths-from-malaria-who', WHO Global Health Observatory). Run: python3 -I tools/data/export_malaria_map.py ROOT"""
import csv, json, sys
from pathlib import Path
ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
FIX = {'Cape Verde': 'Cabo Verde', 'Central African Republic': 'Central African Rep.', "Cote d'Ivoire": "Côte d'Ivoire",
       'Democratic Republic of Congo': 'Dem. Rep. Congo', 'Dominican Republic': 'Dominican Rep.', 'East Timor': 'Timor-Leste',
       'Equatorial Guinea': 'Eq. Guinea', 'Eswatini': 'eSwatini', 'Sao Tome and Principe': 'São Tomé and Principe',
       'Solomon Islands': 'Solomon Is.', 'South Sudan': 'S. Sudan'}
atlas = json.load(open(ROOT / 'motion/node_modules/world-atlas/countries-50m.json'))['objects']['countries']['geometries']
ids = {g['properties']['name']: g['properties']['name'] for g in atlas}
out, world, skipped = {}, 0, []
for r in csv.DictReader(open(ROOT / 'data/raw/owid/number-of-deaths-from-malaria-who.csv')):
    if r['year'] != '2024': continue
    if r['code'] == 'OWID_WRL': world = int(float(r['estimated_number_of_malaria_deaths'])); continue
    if r['code'].startswith(('OWID', 'WHO')) or not r['code']: continue
    n = FIX.get(r['entity'], r['entity']); d = int(float(r['estimated_number_of_malaria_deaths']))
    if n in ids: out[n] = d
    else: skipped.append((r['entity'], d))
json.dump({'year': 2024, 'world': world, 'source': 'WHO Global Health Observatory via Our World in Data', 'deaths': out},
          open(ROOT / 'motion/src/p3b/data/malaria2024.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'countries; world', world, '; not in atlas:', skipped)
