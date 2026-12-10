"""Parse M / CAP / IND / SCI / D capability records from the reports into records.json (id, name, window, codes, p_by_2040)."""
import re, json, sys
D = '/home/claude/in_reports/'
recs = []
def codes(s): return sorted(set(re.findall(r'\b(EXP|CLIN|REG|CAP|HANDS|DATA|SOC|PHYS|TURN|INST|NAT|THINK)\b', s)))
def win(s):
    s = s.strip()
    m = re.search(r'P≈\s*(\d+)(?:–(\d+))?%', s)
    p = None
    if m: p = (int(m.group(1)) + int(m.group(2) or m.group(1))) / 200
    if 'never' in s: p = 0.5
    for w in ['27-30', '31-35', '36-40', '2027-30', '2031-35', '2036-40']:
        if s.startswith(w): return w[-5:], p
    if s.startswith('>40'): return '>40', p
    if s.startswith('now'): return 'now', p
    return 'unk', p if p is not None else 0.2
for line in open(D + 'r1.md'):
    if re.match(r'^M\d{3}\|', line):
        f = line.strip().split('|'); w, p = win(f[9]); recs.append(dict(id=f[0], name=f[1], kind='MED', window=w, codes=codes(f[7]), p=p))
for line in open(D + 'r2.md'):
    if re.match(r'^CAP-\d+ \|', line):
        f = [x.strip() for x in line.split('|')]; w, p = win(f[8]); recs.append(dict(id=f[0], name=f[1], kind='SEC', window=w, codes=codes(f[6]), p=p, stab=f[9]))
for line in open(D + 'r3.md'):
    if re.match(r'^D-\d+ \|', line):
        f = [x.strip() for x in line.split('|')]; w, p = win(f[8]); recs.append(dict(id=f[0], name=f[1], kind='DEF', window=w, codes=codes(f[6]), p=p))
for fn, kind in [('ind.txt', 'IND'), ('sci.txt', 'SCI')]:
    for line in open(D + fn):
        if re.match(r'^(IND|SCI)-[A-Z]+-\d+ \|', line):
            f = [x.strip() for x in line.split('|')]; w, p = win(f[9]); recs.append(dict(id=f[0], name=f[1], kind=kind, window=w, codes=codes(f[7]), p=p))
json.dump(recs, open('/home/claude/work/results/records.json', 'w'), indent=0)
from collections import Counter
print(len(recs), Counter(r['kind'] for r in recs), Counter(r['window'] for r in recs))
