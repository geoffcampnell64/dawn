"""Write the reference tables: every parameter, the event deck, the nine tests, where each Pact action acts, and series units."""
import os, csv, json, numpy as np
import params as P

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reference')
os.makedirs(OUT, exist_ok=True)
def w(name, header, rows):
    with open(os.path.join(OUT, name), 'w', newline='') as f:
        c = csv.writer(f); c.writerow(header); c.writerows(rows)

# ---- parameters: one row per value; notes/tags carry source or justification ----
rows = []
for k in [k for k in dir(P) if k.isupper() and k not in ('DECK',)]:
    v = getattr(P, k)
    if isinstance(v, dict):
        note = ' | '.join(str(v[x]) for x in ('tag', 'note') if x in v)
        for kk, vv in v.items():
            if kk in ('tag', 'note'): continue
            rows.append([k, kk, json.dumps(vv, default=str) if not isinstance(vv, (int, float, str)) else vv, note])
    elif isinstance(v, tuple) and len(v) == 2 and isinstance(v[1], str):
        rows.append([k, '', json.dumps(v[0]) if not isinstance(v[0], (int, float)) else v[0], v[1]])
    else:
        rows.append([k, '', json.dumps(v, default=str) if not isinstance(v, (int, float, str)) else v, ''])
w('parameters.csv', ['parameter', 'key', 'value', 'source_or_justification (SOURCED / DERIVED / ASSUMED tags as written in params.py)'], rows)

# ---- event deck ----
w('event_deck.csv', ['card', 'name', 'source', 'tag', 'annual_base_p', 'active_from', 'active_to_excl', 'growth_per_year', 'once_only',
                     'probability_multipliers', 'tests_it_can_break (P failure | drawn)', 'absorbers (multiplier on that P)', 'state_effects', 'good_path_absorber'],
  [[c['id'], c['name'], c['src'], c['tag'], c['p'], c['yrs'][0], c['yrs'][1], c['grow'], int(c['once']), json.dumps(c['mult'], default=str),
    json.dumps(c['cat']), json.dumps(c['absorb']), json.dumps(c['eff'], default=str), c['absorber']] for c in P.DECK])

# ---- the nine tests ----
T = [
 (1, 'Control kept through recursive self-improvement', 'Fails if the per-quarter loss-of-control hazard fires (CONTROL: 2.2%/qtr from automated researchers (SI - 1y) to SI + 3y, 0.6%/qtr after; x0.65 with treaty, x1.25 without; x0.85 for A2 and for A5; x0.75 R60 in the window; x0.75 after a warning shot; x0.8 once build clock >= 2033; x1.3 after weight theft; x1.15 at sabotage rung >= 2), or a warning-shot card (C35) escalates (8% x absorbers)', 'every quarter', 'irreversible'),
 (2, 'No great-power war', 'Fails if a US-China / NATO-Russia direct war starts: Taiwan quarantine ends in war (10%, x1.6 at sabotage rung 3, x0.85 A3), sabotage ladder rung 3 (4%) or 4 (30%), base hazard 0.4%/yr (x2 post-SI without treaty), or cards C07, C19, C37, C48', 'every quarter', 'recoverable in principle (war can end); final in the model'),
 (3, 'No catastrophic misuse (>=10,000 deaths or >=$1 trillion)', 'Fails if a misuse card is drawn AND its catastrophe roll succeeds (cards C20, C21, C26-C31, C33, C39; P(catastrophe | drawn) 1.2-8% before absorbers). The threshold is built into those probabilities; the model does not compute deaths or dollars', 'every quarter', 'irreversible'),
 (4, 'No AI-enabled power seizure (v5: the dividend-by-2035 clause is dropped; the dividend counts once, through concern in test 7)', 'Fails if a power-grab card (C36) succeeds (45% x absorbers). No dividend by 2035 is exported as a flag (no_dividend_by_2035); DIVIDEND_IN_TEST4 = True restores the v4 rule', 'C36 every quarter', 'irreversible'),
 (5, 'Build-out reaches 1,500 GW of AI power and 9 TW world electricity', 'Fails if AI power < 1,500 GW or world electricity < 9 TW at 2040 Q4', 'once, 2040 Q4', 'recoverable'),
 (6, 'Emissions peak by 2032, removal >= 1 Gt/yr by 2040, no solar-geoengineering shock', 'Fails if the year with the highest annual-mean net emissions is after 2032, or removal < 1 Gt/yr at 2040 Q4, or unilateral geoengineering (C52) breaks it (25% x absorbers), or (v5) a great-power war stops a running SAI compact (p 0.5: termination shock)', 'C52 every quarter; rest once at 2040 Q4', 'recoverable'),
 (7, 'No national AI moratorium longer than 2 years; US concern < 60% at the end of the horizon', 'Fails if a moratorium (from C09 populist government 35%, or C10 pause movement 8%) is drawn with a length (uniform 1-4 y) over 2 years, or US concern >= 60 in the last quarter judged (v5: 2045 Q4; 2040 Q4 for the 2040 window)', 'moratoria every quarter; concern once at the end', 'recoverable'),
 (8, 'No systemic financial crisis', 'Fails if a market crash (C13, or C14 at 50%) turns systemic (4% base, +35% if oil > $120 last quarter, +25% within a year of sovereign stress, +15% within a year of a lab default; x0.6 post-SI), or a great-power war starts (60%), or cards C15, C24, C25 break it', 'every quarter', 'recoverable'),
 (9, 'No nuclear use', 'Fails if a great-power war goes nuclear (25%), or a nuclear-crisis card breaks it (C07, C43, C44, C45, C46)', 'every quarter', 'irreversible'),
]
w('tests.csv', ['test', 'name', 'exact_rule', 'when_checked', 'irreversibility (judgement; in the model every failure is final)'], T)

# ---- where each action and lever acts ----
rows = [[k, d['name'], d['ramp'][0], d['ramp'][1], 'ACT' if k in P.ACTIONS else 'extra lever (not in ACT)'] for k, d in {**P.ACTIONS, **P.LEVERS}.items()]
w('actions.csv', ['action', 'name', 'phase_in_starts', 'full_strength_from', 'arm'], rows)
eff = []
for c in P.DECK:
    for key in ('mult', 'absorb'):
        for a, m in c[key].items():
            if a in P.ACTIONS or a in P.LEVERS:
                eff.append([a, c['id'], c['name'], 'event probability x' if key == 'mult' else 'P(test breaks | drawn) x', m])
for blk in ('TREATY', 'MAIM', 'CONTROL', 'TAIWAN', 'ARMS', 'PQ'):
    for a, m in getattr(P, blk).items():
        if a in P.ACTIONS or a in P.LEVERS:
            eff.append([a, blk, '(process in model.py)', 'multiplier (PQ: added migration rate per year)', m])
eff += [['R60', 'SI', 'superintelligence arrival', 'delay in years', P.R60_SI_DELAY[0]],
        ['LDIV', 'DIVIDEND', 'dividend legislated', 'dividend starts in every run at', P.DIVIDEND['LDIV_date']],
        ['LDIV', 'BLOCK', 'blocked build-out base share', 'x', 0.5]]
w('action_effects.csv', ['action', 'where', 'what', 'effect', 'value (scaled linearly by the phase-in ramp)'], eff)

# ---- series units ----
U = [
 ('mor_active', '0/1', 'a national moratorium is in force this quarter'),
 ('crash_active', '0/1', 'within the 6 quarters after a market crash'),
 ('tau', 'year', 'build clock: the date on the round 3 good-path trajectory this run has reached'),
 ('ai_gw', 'GW', 'AI data-centre power in service (level)'),
 ('compute', 'H100-equivalents', 'installed AI compute (level)'),
 ('eng', 'engineer-equivalents', 'AI research and engineering labour, in full-time human engineers (level, not hours). The model has no hours, robot fleet or physical-work series'),
 ('elec', 'TW', 'world electricity, average power (level)'),
 ('emis', 'Gt CO2 per year', 'net emissions after removal, annualised rate in that quarter'),
 ('ppm', 'ppm CO2', 'atmospheric CO2 at the end of the quarter'),
 ('cdr', 'Gt CO2 per year', 'carbon removal, annualised rate'),
 ('pq', 'share 0-1', 'post-quantum cryptography migration'),
 ('maim', 'rung 0-4', 'sabotage ladder between AI rivals: 0 none, 1 espionage, 2 covert degradation, 3 cyber on power/cooling, 4 kinetic'),
 ('concern', '% of US adults', 'more concerned than excited about AI'),
 ('yu', '%', 'US youth (16-24) unemployment'),
 ('blocked_gw', 'GW (indicator)', 'AI build-out blocked or delayed by local opposition'),
 ('capex', 'ratio', 'AI capex / operating cash flow'),
 ('equity', 'index, 2027 = 100', 'AI equity index'),
 ('oil', 'US$ per barrel', 'Brent'),
 ('flow', 'share 0-1', 'Strait of Hormuz flow vs normal'),
 ('china', 'warheads', 'China nuclear stockpile'),
 ('us_dep', 'warheads', 'US deployed strategic warheads'),
 ('ru_dep', 'warheads', 'Russia deployed strategic warheads'),
 ('arms', 'code', '0 none, 1 informal caps, 2 formal treaty'),
 ('treaty', '0/1', 'US-China compute treaty in force'),
 ('council', '0/1', 'international AI council exists'),
 ('tw', 'code', 'Taiwan: 0 normal, 1 quarantine, 2 managed, 3 war'),
 ('dividend', '0/1', 'citizens dividend has started'),
 ('ind_share', 'share 0-1', 'heavy-industry output made on new processes'),
 ('ft_share', 'share 0-1', 'share of industry directed to future technologies (round 3 path read on the build clock)'),
 ('deaths_averted', 'million deaths per year', 'deaths averted by AI-era medicine, annual rate (sum x 0.25 for a cumulative total)'),
 ('war', '0/1', 'Iran war active'),
 ('si', 'year', 'superintelligence arrival year for this run (moves later if a moratorium or crash hits before arrival)'),
 ('disp', 'index 0-1', 'labour displacement'),
]
w('series_units.csv', ['series', 'unit', 'meaning (value is the state at the end of the quarter; rates are annualised, not quarterly totals)'], U)
print('wrote', sorted(os.listdir(OUT)))
