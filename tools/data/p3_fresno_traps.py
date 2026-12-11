"""P3B Sorting chart: Debug Fresno 2018 measured trap counts (Crawford et al., Nature Biotechnology 38, 482-492, 2020).
Reads the paper's Source Data workbook 41587_2020_471_MOESM6_ESM.xlsx ("2018 adult trap data": every BG-Sentinel CO2 collection,
one 24 h dry-ice collection per trap per week) and writes motion/src/p3b/data/fresno2018.json: weekly mean female Ae. aegypti per
trap in the three core release (Treatment) vs the three core untreated (Control) neighbourhoods; buffers excluded; collections
excluded per the paper's Supplementary Text (trap problem flagged, or fan speed < 5 mph; missing fan speed kept).
Usage: python3 -I tools/data/p3_fresno_traps.py <MOESM6.xlsx>   (download: static-content.springer.com/esm/art%3A10.1038%2Fs41587-020-0471-x/MediaObjects/41587_2020_471_MOESM6_ESM.xlsx)
"""
import collections, datetime, json, sys
from pathlib import Path
import openpyxl

wb = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
rows = list(wb['2018 adult trap data'].iter_rows(values_only=True)); h = rows[0]; ix = {k: i for i, k in enumerate(h)}
def keep(r):
    if r[ix['TrapProblem']] != 0 or r[ix['TrapPresent']] != 1: return False
    try: return float(r[ix['FanSpeed']]) >= 5
    except (TypeError, ValueError): return True
agg = collections.defaultdict(lambda: [0, 0])
for r in rows[1:]:
    if r[ix['Site_type']] not in ('Treatment', 'Control') or not keep(r): continue
    d = r[ix['CollectionDay']]; wk = (d - datetime.timedelta(days=d.weekday())).date()
    a = agg[(r[ix['Site_type']], wk)]; a[0] += r[ix['FemaleAedesCount']]; a[1] += 1
weeks = sorted({k[1] for k in agg})
out = []
for w in weeks:
    t, c = agg.get(('Treatment', w), [0, 0]), agg.get(('Control', w), [0, 0])
    out.append({'week': str(w), 'treated': round(t[0] / t[1], 3) if t[1] else None, 'nT': t[1], 'untreated': round(c[0] / c[1], 3) if c[1] else None, 'nC': c[1]})
# best two-week window (our re-computation of the paper's metric: 1 - mean treated / mean untreated)
best = None
for i in range(len(weeks) - 1):
    T = [agg.get(('Treatment', w), [0, 0]) for w in weeks[i:i + 2]]; C = [agg.get(('Control', w), [0, 0]) for w in weeks[i:i + 2]]
    nt, nc = sum(x[1] for x in T), sum(x[1] for x in C)
    if nt < 100 or nc < 60: continue
    s = 100 * (1 - (sum(x[0] for x in T) / nt) / (sum(x[0] for x in C) / nc))
    if not best or s > best[0]: best = (round(s, 2), str(weeks[i]))
res = {'source': 'Crawford et al., Nature Biotechnology 38, 482-492 (2020), Source Data 41587_2020_471_MOESM6_ESM.xlsx (2018 adult trap data)',
       'unit': 'female Ae. aegypti per BG-Sentinel trap per 24 h CO2 collection, weekly mean (week starting Monday)',
       'releases': ['2018-04-17', '2018-10-17'], 'males_released': 14376511,
       'published_peak': {'value': 95.55, 'ci95': [93.74, 96.97], 'what': 'maximum suppression in a two-week window, aggregate treatment vs aggregate control (Supplementary Table 5)'},
       'recomputed_peak': {'value': best[0], 'window_start': best[1]}, 'weeks': out}
p = Path(__file__).resolve().parents[2] / 'motion/src/p3b/data/fresno2018.json'
p.write_text(json.dumps(res, indent=1)); print(p, res['recomputed_peak'])
