import csv, re
from timing import SECTIONS
R = '/home/user/Dawn/'
LEN = {'OPENING': 48.96, 'COIN-END': 14.25, **{k: v[1] for k, v in SECTIONS.items()}}
ORDER = ['OPENING','SECTION-A','SECTION-B','SECTION-C','P2A','P2B','P3A','P3B','P4','P5','P6','P7','COIN-END']
PART = {'OPENING':'Part One','SECTION-A':'Part One','SECTION-B':'Part One','SECTION-C':'Part One','P2A':'Part Two','P2B':'Part Two',
        'P3A':'Part Three','P3B':'Part Three','P4':'Part Four','P5':'Part Five','P6':'Part Six','P7':'Ending','COIN-END':'Ending'}
WIN = {'SECTION-A':[(123.0, 1e9)], 'SECTION-C':[(5.0,12.25),(100.8,111.7)], 'P2B':[(303.2,313.4)], 'P3B':[(274.7,285.8)], 'P4':[(75.0,87.6)], 'P7':[(237.1,1e9)]}
# cue_id, section, start, end, family, intensity, in, out, dropouts[(a,b,reason)], short (what is said), mood word, notes
C = [
('P1-A1','SECTION-A',0.42,46.29,'curious pulse',2,'1.5 s fade','1.4 s fade',[], 'A week of work, counted as cubes of hours',
 'Soft plucks and a slow tick count the hours as the cubes stack, stepping up a notch at 1800, 1900 and today, then clearing so "Machines will overtake people" lands dry.'),
('P1-A2','SECTION-A',71.28,122.40,'curious pulse',4,'1.5 s fade','2.0 s fade',[], 'AI starts speeding up its own research; copies that never stop',
 'Enters after the METR line, the pulse tightens and climbs through "ten times faster" and "forty times a working week", and is fully out before "Now imagine" so the crescendo owns the explosion.'),
('P1-B1','SECTION-B',40.15,128.12,'curious pulse',3,'1.5 s fade','2.5 s fade',[(79.07,91.85,'the 20,000-times and 9,000-per-person numbers land on room tone')],
 'Country of geniuses; machines pass people at thinking work',
 'Comes in after the plain scenario statement, grows with the hours chart, steps aside for the two biggest numbers, then returns warmer for "an hour of their work is worth far more".'),
('P1-C1','SECTION-C',13.09,84.32,'momentum',3,'1.5 s fade','2.0 s fade',[], 'Robots and their supply chains; the two crossovers',
 'A slower clock tick and low ostinato start after the actuator explode, build with the robot fleet, open into a held strings and organ chord on "So there are two crossovers", and clear before the odds.'),
('P2-S','P2A',0.00,6.43,'motif sting',2,'hard','2.0 s crossfade',[], 'Part Two card',
 'The opener\'s figure once, low and darkened, over the Part Two card, handing straight into the takeoff drone.'),
('P2-A1','P2A',3.96,59.30,'risk',2,'2.0 s crossfade','2.5 s fade',[], 'The takeoff: each model trains the next; misalignment',
 'Low drone and a slow tick under the takeoff mechanism; the tick tightens at "Each generation arrives faster" and the pad darkens on "whose leaders nobody elected", then stops so the ways it goes wrong land dry.'),
('P2-A2','P2A',118.28,210.87,'risk',3,'1.5 s fade','2.5 s fade',[], 'The encryption scare; dual use (pathogens, mirror life, drones)',
 'A tense pulse tells the encryption episode like a news story and thickens through the dual-use list, then stops so the line about machines choosing to kill lands dry.'),
('P2-B1','P2B',58.26,167.97,'curious pulse',3,'2.0 s fade','2.5 s fade',[], 'The Pact is named; chip verification and independent testing',
 'Music returns when the Pact is named (a warm organ chord in the 2 s gap), then a steady explainer pulse carries chip verification and testing and stops before "None of it holds if it stays national".'),
('P2-B2','P2B',208.72,286.58,'weight',2,'2.0 s fade','3.0 s fade',[], 'The domestic half: the intelligence curse, the dividend, Alaska',
 'Warm, sparse strings for who keeps the gains, a small lift at the Alaska example, then out so "That\'s an enormous supposition" and the coin land on their own.'),
('P3-S','P3A',0.00,5.77,'motif sting',2,'hard','2.0 s crossfade',[], 'Part Three card',
 'The figure in a bright Lydian colour on organ and glassy synth, flowing into the mathematics cue.'),
('P3-A1','P3A',3.32,86.56,'wonder',3,'2.0 s crossfade','1.2 s crossfade',[], 'The Riemann proof; a third of open problems fall',
 'Lydian pads and organ for the proof, with a slow swell at "open since 1859" and again at "thirty-two of the top hundred".'),
('P3-A2','P3A',85.36,142.07,'curious pulse',3,'1.2 s crossfade','2.5 s fade',[], 'Robot labs, designed materials, quantum computers',
 'Plucks and arpeggio for self-driving labs and materials designed backwards; the pulse quickens at the quantum computers, then out so the drug-trial numbers land dry.'),
('P3-B1','P3B',4.04,60.94,'weight',2,'3.0 s fade','1.4 s crossfade',[], 'Malaria pushed back; TB and flu next',
 'Warm strings rise only after the death toll, and open up on "more children reaching school age".'),
('P3-B2','P3B',59.58,115.48,'wonder',2,'1.4 s crossfade','2.5 s fade',[], 'A team of specialists in every phone',
 'A tender, very low texture for the doctor at three in the morning and the health sensors; it clears before the women\'s health and heart-disease figures.'),
('P3-B3','P3B',177.27,236.09,'wonder',3,'2.0 s fade','2.5 s fade',[(206.78,219.78,'the tally of lives saved, 37 million deaths averted, lands on room tone')],
 'Gene edits, Alzheimer\'s, diabetes, HIV; the lives saved',
 'Organ and strings build through the list of cures, step aside for the tally, return softly for the life-expectancy gain, and leave ageing and "None of these cures arrives on its own" dry.'),
('P4-S','P4',0.00,5.69,'motif sting',2,'hard','2.0 s fade',[], 'Part Four card',
 'The figure on low brass with a metallic pulse, then out so the power problem is told plainly.'),
('P4-1','P4',87.88,189.61,'momentum',3,'2.0 s fade','2.5 s fade',[], 'Solar, batteries and the grid get built',
 'The panel explode marks the turn; the driving ostinato starts as it clears, on the solar fleet numbers, and carries the grid build to "continental supergrids".'),
('P4-2','P4',235.03,278.33,'wonder',3,'1.5 s fade','3.0 s fade',[], 'Fusion, the longer-term prize',
 'Organ and a slow swell for fusion, peaking gently at "which settles the physics".'),
('P5-S','P5',0.00,5.93,'motif sting',2,'hard','2.0 s fade',[], 'Part Five card',
 'The figure in muted pizzicato and metal, then out so the permits problem is told plainly.'),
('P5-1','P5',35.58,80.52,'momentum',4,'1.0 s fade','2.5 s fade',[], 'Factories that copy themselves',
 'An ostinato that doubles its pattern as capacity doubles, peaking at "nearly five hundred million a year", then out for the hard years for workers.'),
('P5-2','P5',108.65,158.54,'momentum',3,'2.0 s fade','2.0 s fade',[], 'Clean steel and cement',
 'Low brass and a metallic pulse for heavy industry, stopping before the nerve-agent warning so it lands dry.'),
('P5-3','P5',205.33,264.04,'curious pulse',2,'1.5 s fade','1.8 s crossfade',[], 'Rail, recycling, new food',
 'A light plucked pulse for rail, recycling and precision fermentation, after the water prices are told plainly.'),
('P5-4','P5',262.26,318.58,'wonder',3,'1.8 s crossfade','3.0 s fade',[], 'The Moon becomes an industry',
 'Lydian pads and organ for the lunar base, with a swell at the electromagnetic launchers.'),
('P6-S','P6',0.00,5.69,'motif sting',2,'hard','2.0 s crossfade',[], 'Part Six card',
 'The figure on warm low strings, the heaviest colour so far, flowing into the climate cue.'),
('P6-1','P6',3.24,53.02,'weight',2,'2.0 s crossfade','2.5 s fade',[(16.58,23.95,'1.5 degrees of warming is now almost certain')], 'A planet in crisis; the emissions path',
 'Sparse low strings for the state of the climate, out for the 1.5-degree line, then following the emissions curve up and down; out before the heat danger.'),
('P6-2','P6',117.78,175.94,'risk',2,'2.0 s fade','1.8 s crossfade',[], 'The hardest decision: cooling the planet',
 'A held, uneasy pad for aerosol injection, a cold high tone for Pinatubo\'s haze, easing as the safeguards are listed.'),
('P6-3','P6',174.09,260.62,'weight',3,'1.8 s crossfade','3.0 s fade',[], 'Ground rock pulls carbon down; the centuries-long job',
 'A slow, patient pulse for rock weathering; warm strings take over for the 455 ppm peak and land on "the first one able to attempt it".'),
('P7-S','P7',0.00,3.50,'motif sting',2,'hard','1.5 s fade',[], 'The Ending card',
 'The figure once more, hollow and dark, over "The Ending" card, then silence for the failures.'),
('P7-1','P7',95.33,196.65,'wonder',4,'2.0 s fade','1.8 s crossfade',[], 'Tutors, languages, whales, the Sun as a telescope',
 'After the plainly spoken call to action, wonder returns: tender for tutors and languages, opening wide for the whales, the far-side telescope and the Sun\'s focus.'),
('P7-END','P7',194.81,237.07,'ending',3,'1.8 s crossfade','2.5 s fade',[], 'The gap closes; why I made this film',
 'A new warm lead-in (open strings, organ, few low tones) under L145 and the start of L147 lands on a passage of OPEN_score_v3 around "The people whose work the machines take over" and resolves on "what comes next.", fully out before the coin.'),
]
W = {s: [w for _, ws in v[0] for w in ws] for s, v in SECTIONS.items()}
LN = {s: [(k, ws[0][1], ws[-1][2]) for k, ws in v[0]] for s, v in SECTIONS.items()}
def first(s, t, e=1e9): return ' '.join(w for w, a, b in [x for x in W[s] if t - 0.005 <= x[1] < e - 0.01][:6]) or '(Part card, no narration)'
def last(s, t, b0=-1): return ' '.join(w for w, a, b in [x for x in W[s] if b0 < x[1] and x[2] <= t + 0.005][-6:]) or '(Part card, no narration)'
def lines(s, a, b):
    ks = [k for k, x, y in LN[s] if y > a + 0.3 and x < b - 0.3]
    if not ks: return 'card (no VO)'
    return ks[0] + ('-' + ks[-1] if len(ks) > 1 else '')
def fmt(t): m, s = divmod(t, 60); return f'{int(m)}:{int(s):02d}'
bounds = {s: set([round(w[1], 2) for w in W[s]] + [round(w[2], 2) for w in W[s]] + [0.0, round(LEN[s], 2)]) for s in W}
err = []
rows = []
for c in C:
    cid, s, a, b, fam, it, fi, fo, dr, short, notes = c
    for x in [a, b] + [v for d in dr for v in d[:2]]:
        if round(x, 2) not in bounds[s]: err.append((cid, 'unsnapped', x))
    for wa, wb in WIN.get(s, []):
        if a < wb and b > wa: err.append((cid, 'in Foley window', wa, wb))
    L = b - a
    if fam != 'motif sting' and not 30 <= L <= 245: err.append((cid, 'length', round(L, 2)))
    rows.append(dict(cue_id=cid, section=s, start_s=f'{a:.2f}', end_s=f'{b:.2f}', first_words=first(s, a, b), last_words=last(s, b, a - 0.005), lines=lines(s, a, b),
        family=fam, intensity=it, **{'in': fi, 'out': fo}, dropouts='; '.join(f'{x:.2f}-{y:.2f}: {r}' for x, y, r in dr), notes=notes))
print('ERRORS', err)
with open(R + 'music/spotting_v1.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
# coverage: union per section, net of dropouts
def union(iv):
    iv = sorted(iv); out = []
    for a, b in iv:
        if out and a <= out[-1][1]: out[-1][1] = max(out[-1][1], b)
        else: out.append([a, b])
    return sum(b - a for a, b in out)
cov = {}
for s in ORDER:
    iv = []
    for c in C:
        if c[1] != s: continue
        segs = [(c[2], c[3])]
        for x, y, _ in c[8]:
            segs = [p for a, b in segs for p in ([(a, x), (y, b)] if a < x < b else [(a, b)])]
        iv += segs
    cov[s] = union(iv)
gen = sum(c[3] - c[2] for c in C)
OPEN_MUSIC = 43.0   # assumption: OPEN_score_v3 (42.8 s) as edited into the OPENING; not measured
tot = sum(LEN[s] for s in ORDER)
parts = {}
for s in ORDER: p = PART[s]; parts.setdefault(p, [0, 0, 0]); parts[p][0] += LEN[s]; parts[p][1] += cov[s] + (OPEN_MUSIC if s == 'OPENING' else 0); parts[p][2] += sum(1 for c in C if c[1] == s)
print('generate', round(gen, 2), 's =', round(gen / 60, 2), 'min; cues', len(C))
print('new music net', round(sum(cov.values()), 1), 'film', round(tot, 2), 'pct new', round(100 * sum(cov.values()) / tot, 1), 'pct incl opener', round(100 * (sum(cov.values()) + OPEN_MUSIC) / tot, 1))
for p, (l, m, n) in parts.items(): print(p, n, round(l, 1), round(m, 1), round(100 * m / l, 1))
import json; json.dump(dict(C=[list(c[:8]) + [c[8], c[9], c[10]] for c in C], cov=cov, parts=parts, gen=gen, tot=tot, LEN=LEN), open('summary.json', 'w'))
