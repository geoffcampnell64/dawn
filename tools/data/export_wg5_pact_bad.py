# P7-002 (src/p7/Failures.tsx, docs/design_p7_open_v2.md T1): one record per Pact run that went badly by 2040 (wargame v5, misuse option B).
# Out: {"q": first-failure quarter index from 2027Q1, "k": type (0 loss of control, 1 great-power war, 2 nuclear use,
# 3 power seizure, 4 misuse), "w": 1 if inside that run's takeoff window (SI -1 y .. SI +3 y), "s": SI year x100}.
# Run from the repo root: python3 -I tools/data/export_wg5_pact_bad.py motion/src/p7/data/wg5_pact_bad.json
import gzip, csv, json, sys
K = {'loss of control': 0, 'great-power war': 1, 'nuclear use': 2, 'power seizure': 3, 'misuse': 4}
rows = [r for r in csv.DictReader(gzip.open('data/wargame/v5/data/outcomes.csv.gz', 'rt')) if r['arm'] == 'Pact' and r['class_B_2040'] == 'badly wrong']
q, k, w, s = [], [], [], []
for r in rows:
    y, n = r['first_bad_q_B_2040'].split('Q')
    q.append((int(y) - 2027) * 4 + int(n) - 1); k.append(K[r['first_bad_type_B_2040']])
    w.append(int(r['first_bad_in_takeoff_window_B_2040'])); s.append(round(float(r['si_year']) * 100))
assert len(rows) == 4948 and sum(w) == 2901 and k.count(0) == 2826, (len(rows), sum(w), k.count(0))
json.dump({'source': 'wargame v5, Pact arm, 10,000 runs, misuse option B, judged to 2040', 'runs': 10000, 'q': q, 'k': k, 'w': w, 's': s},
          open(sys.argv[1], 'w'), separators=(',', ':'))
print(len(rows), sum(w), k.count(0), max(q))
