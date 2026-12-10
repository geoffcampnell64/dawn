# First badly-wrong event of every Pact run that went badly by 2040 (option B), binned by quarter relative to the run's SI year.
import gzip, csv, json, sys
def qf(q): y, k = q.split('Q'); return int(y) + (int(k) - 1) / 4
rows = [r for r in csv.DictReader(gzip.open('data/wargame/v5/data/outcomes.csv.gz', 'rt')) if r['arm'] == 'Pact' and r['class_B_2040'] == 'badly wrong']
LO, HI = -3.0, 13.0
nb = int((HI - LO) * 4)
K = {'loss of control': 'loc', 'great-power war': 'war', 'nuclear use': 'nuc', 'power seizure': 'sei', 'misuse': 'mis'}
bins = [{'d': LO + i / 4, 'loc': 0, 'war': 0, 'nuc': 0, 'sei': 0, 'mis': 0} for i in range(nb)]
before = 0; before_loc = 0; inwin = 0; loc = 0
for r in rows:
    d = qf(r['first_bad_q_B_2040']) + 0.125 - float(r['si_year'])     # quarter midpoint minus the run's SI year
    inwin += r['first_bad_in_takeoff_window_B_2040'] == '1'; loc += r['first_bad_type_B_2040'] == 'loss of control'
    i = int((d - LO) // 0.25)
    if i < 0: before += 1; before_loc += r['first_bad_type_B_2040'] == 'loss of control'; continue
    bins[min(i, nb - 1)][K[r['first_bad_type_B_2040']]] += 1
out = {'source': 'wargame v5, Pact arm, 10,000 runs, option B, judged to 2040; first badly-wrong event per run, years from the run\'s SI year (quarter midpoints)',
       'runs': 10000, 'bad': len(rows), 'in_takeoff': inwin, 'loc_first': loc, 'before_lo': before, 'before_loc': before_loc, 'lo': LO, 'hi': HI, 'bins': bins}
json.dump(out, open(sys.argv[1], 'w'))
print(len(rows), inwin, loc, before, max(b['loc'] for b in bins), max(b['loc'] + b['war'] + b['nuc'] + b['sei'] + b['mis'] for b in bins))
