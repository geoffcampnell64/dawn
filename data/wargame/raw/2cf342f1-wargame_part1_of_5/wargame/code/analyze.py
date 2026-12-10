"""Pick the typical successful run (medoid), its matched NO-ACTION run, schedule capabilities, write tables."""
import numpy as np, json, os, math
import params as P
from model import YEARS, Q, OUT

def load(name):
    z = np.load(os.path.join(OUT, f'hist_{name}.npz'), allow_pickle=True)
    return {k: z[k] for k in z.files}
A, N = load('ACT'), load('NOACT')
n = len(A['all9'])
COMP = dict(THINK=1.0, EXP=.8, DATA=.8, CAP=.6, HANDS=.6, PHYS=.5, INST=.4, TURN=.4, REG=.3, SOC=.3, CLIN=.2, NAT=.1)
TCONV = {'27-30': 2029.0, '31-35': 2033.0, '36-40': 2038.0, '>40': 2046.0, 'now': 2027.0}
recs = json.load(open(os.path.join(OUT, 'records.json')))
atlas = json.load(open('/home/claude/work/r3b/res2_base.json'))['done']
tm = json.load(open('/home/claude/in_pdf/technology-map.json'))['nodes']
atlas_dates = np.array(sorted(v[0] for v in atlas.values()))
atlas_p = {k: (1.0 if tm[k]['window'] != 'Open' else (0.8 if tm[k]['profile'] == 'D' else 0.3)) for k in atlas}

def schedule(tau_hist, idx):
    """pass quarter (or -1) for each record for run idx, on a blended clock (DERIVED: bottleneck compressibility)."""
    rng = np.random.default_rng([P.SEED, idx])
    out = {}
    for r in recs:
        w = np.mean([COMP[c] for c in r['codes']]) if r['codes'] else 0.5
        if r['window'] == 'unk':
            if rng.random() > (r['p'] or 0.2): out[r['id']] = -1; continue
            T = rng.uniform(2030, 2040)
        else:
            if r['p'] is not None and rng.random() > r['p']: out[r['id']] = -1; continue
            T = TCONV[r['window']] + rng.normal(0, 1.0)
        clk = w * tau_hist + (1 - w) * (YEARS + 0.25)
        hit = np.nonzero(clk >= T)[0]
        out[r['id']] = int(hit[0]) if len(hit) else -1
    return out

def atlas_count(tau):  # expected atlas capabilities passed (after physics haircut) at build-clock tau
    return sum(p for k, p in atlas_p.items() if atlas[k][0] <= tau)

# ---------- medoid ----------
succ = np.nonzero(A['all9'])[0]
H = lambda D, k: D['H_' + k]
def feats(D, idx):
    t = np.nan_to_num(D['treaty_y'][idx], nan=2041.5); d = np.nan_to_num(D['div_y'][idx], nan=2041.5)
    cols = [D['si'][idx], t, d, H(D, 'tau')[-1, idx], np.log(H(D, 'ai_gw')[-1, idx]), H(D, 'ppm')[-1, idx], H(D, 'cdr')[-1, idx],
            H(D, 'concern')[-1, idx], H(D, 'deaths_averted')[-1, idx], H(D, 'ind_share')[-1, idx], H(D, 'pq')[-1, idx],
            D['drawn'][:, :, idx].sum((0, 1)), D['ncrash'][idx], D['tw_count'][idx], H(D, 'concern')[16, idx], H(D, 'emis')[-1, idx]]
    return np.vstack(cols).T
KEYS = ['SI arrival', 'treaty year', 'dividend year', 'build clock 2040', 'log AI GW 2040', 'CO2 ppm 2040', 'removal 2040', 'concern 2040', 'deaths averted 2040',
        'industry new-process share 2040', 'PQ 2040', 'cards drawn', 'crashes', 'Taiwan crises', 'concern 2031', 'net emissions 2040']
F = feats(A, succ)
med = np.median(F, 0); iqr = np.subtract(*np.percentile(F, [75, 25], 0)); iqr[iqr == 0] = 1
score = np.abs((F - med) / iqr).sum(1)
mi = int(succ[np.argmin(score)])
rank_pct = float((score < score.min() + 1e-9).mean())

# running odds: P(all nine | alive at t and same treaty/dividend/war/SI status as the run)
def running_odds(D, idx):
    gq = D['gq']; fq = np.where(gq < 0, 999, gq).min(1)
    out = []
    for q in range(Q):
        alive = fq > q
        same = alive & (H(D, 'treaty')[q] == H(D, 'treaty')[q, idx]) & (H(D, 'dividend')[q] == H(D, 'dividend')[q, idx]) & \
               (H(D, 'war')[q] == H(D, 'war')[q, idx]) & ((YEARS[q] >= D['si']) == (YEARS[q] >= D['si'][idx]))
        if fq[idx] <= q: out.append(0.0); continue
        out.append(float(D['all9'][same].mean()) if same.sum() > 30 else float(D['all9'][alive].mean()) if alive.any() else 0.0)
    return out
odds_A, odds_N = running_odds(A, mi), running_odds(N, mi)
sched_A, sched_N = schedule(H(A, 'tau')[:, mi], mi), schedule(H(N, 'tau')[:, mi], mi)

def qlabel(q): return f"{int(YEARS[q])} Q{q % 4 + 1}"
def run_table(D, idx, odds, sched):
    rows = []
    for q in range(Q):
        ev = [P.DECK[c]['name'] + (' [GATE HIT]' if D['catlog'][c, q, idx] else '') for c in range(len(P.DECK)) if D['drawn'][c, q, idx] and P.DECK[c]['id'] != 'C51']
        if D['drawn'][[c['id'] for c in P.DECK].index('C51'), q, idx]: ev.append('wet-bulb heat disaster')
        failed = [g + 1 for g in range(9) if 0 <= D['gq'][idx, g] <= q]
        g = lambda k: float(H(D, k)[q, idx])
        rows.append(dict(q=qlabel(q), events=ev, failed=failed, odds=round(odds[q], 3), tau=round(g('tau'), 2), ai_gw=round(g('ai_gw')),
            compute_h100e=g('compute'), engineers=g('eng'), world_tw=round(g('elec'), 2), ppm=round(g('ppm'), 1), net_emis=round(g('emis'), 1), cdr=round(g('cdr'), 2),
            pq=round(g('pq') * 100), maim=int(g('maim')), concern=round(g('concern')), youth_u=round(g('yu'), 1), blocked_gw=round(g('blocked_gw')),
            capex_ocf=round(g('capex'), 2), equity=round(g('equity')), oil=round(g('oil')), hormuz=round(g('flow') * 100), china_w=round(g('china')),
            us_dep=round(g('us_dep')), ru_dep=round(g('ru_dep')), arms=['none', 'informal caps', 'formal'][int(g('arms'))], treaty=bool(g('treaty')),
            council=bool(g('council')), taiwan=['normal', 'QUARANTINE', 'managed', 'war'][int(g('tw'))], dividend=bool(g('dividend')),
            iran_war=bool(g('war')), deaths_averted_m=round(g('deaths_averted'), 2), ind_share=round(g('ind_share') * 100), ft_share=round(g('ft_share') * 100),
            atlas=round(atlas_count(g('tau'))), records=sum(1 for v in sched.values() if 0 <= v <= q)))
    return rows
TA, TN = run_table(A, mi, odds_A, sched_A), run_table(N, mi, odds_N, sched_N)

# ---------- actor era table (compute share, available %, engineers, industry share) ----------
AV = {'US': {2027: .30, 2028: .20, 2030: .25, 2035: .30, 2040: .30}, 'China': {2027: .60, 2028: .50, 2030: .30, 2035: .25, 2040: .20},
      'Gulf': {2027: .55, 2028: .50, 2030: .40, 2035: .35, 2040: .30}, 'Europe': {2027: .30, 2028: .30, 2030: .40, 2035: .50, 2040: .55},
      'Russia': {2027: .10, 2030: .2, 2035: .35, 2040: .50}}
IND40 = dict(US=.35, China=.45, Gulf=.40, Europe=.40, India=.40, JapanKorea=.40, Canada=.38, Taiwan=.35, Russia=.30, Brazil_GS=.40)
ERAS = {'2027': (2027, 2028), '2028': (2028, 2029), '2029-30': (2029, 2031), '2031-34': (2031, 2035), '2035-40': (2035, 2041)}
def actor_table(D, idx):
    tau = H(D, 'tau')[:, idx]; pen = bool(D['gulf_pen'][idx])
    s40 = dict(P.SHARE_2040)
    if pen:
        cut = s40['Gulf'] * (1 - P.GULF_WAR_PENALTY[0]); s40['Gulf'] -= cut
        for k, f in [('India', .35), ('Europe', .25), ('Canada', .2), ('JapanKorea', .2)]: s40[k] += cut * f
    out = {}
    for era, (a, b) in ERAS.items():
        qs = [q for q in range(Q) if a <= YEARS[q] < b]; q = qs[-1]; f = np.clip((tau[q] - 2027) / 13, 0, 1)
        sh = {k: P.SHARE_2027[k] + f * (s40[k] - P.SHARE_2027[k]) for k in s40}; tot = sum(sh.values()); sh = {k: v / tot for k, v in sh.items()}
        av = {k: float(np.interp(YEARS[q], list(AV.get(k, AV['Gulf'] if k in ('India', 'Brazil_GS', 'Canada') else AV['Europe']).keys()),
                                 list(AV.get(k, AV['Gulf'] if k in ('India', 'Brazil_GS', 'Canada') else AV['Europe']).values()))) for k in sh}
        ft = float(H(D, 'ft_share')[q, idx])
        out[era] = {k: dict(compute_share=round(sh[k] * 100, 1), available_pct=round(av[k] * 100), engineers=float(H(D, 'eng')[q, idx] * sh[k]),
                            industry_future_pct=round(ft * IND40[k] / 0.38 * 100)) for k in sh}
    return out, pen

eraA, penA = actor_table(A, mi); eraN, penN = actor_table(N, mi)
def era_caps(sched, D, idx):
    res = {}
    names = {r['id']: (r['kind'], r['name']) for r in recs}
    for era, (a, b) in ERAS.items():
        qs = [q for q in range(Q) if a <= YEARS[q] < b]
        got = [k for k, v in sched.items() if v in qs]
        res[era] = dict(n=len(got), by_kind={k: sum(1 for g in got if names[g][0] == k) for k in ['MED', 'SCI', 'IND', 'SEC', 'DEF']},
                        items=[f"{g} {names[g][1]}" for g in got],
                        atlas_end=round(atlas_count(float(H(D, 'tau')[qs[-1], idx]))))
    return res
capsA, capsN = era_caps(sched_A, A, mi), era_caps(sched_N, N, mi)

# divergence summary for matched NO-ACTION run
nfail = {g + 1: (qlabel(int(N['gq'][mi, g])), str(N['gcause'][mi, g])) for g in range(9) if N['gq'][mi, g] >= 0}
medoid = dict(index=mi, n_success=int(len(succ)), keys=KEYS, medoid_feats=dict(zip(KEYS, map(float, F[np.argmin(score)]))),
              success_median=dict(zip(KEYS, map(float, med))), noaction_failures=nfail, noaction_all9=bool(N['all9'][mi]),
              gulf_penalty=dict(ACT=penA, NOACT=penN), si=float(A['si'][mi]), treaty_y=float(A['treaty_y'][mi]), council_y=float(A['council_y'][mi]),
              div_y=float(A['div_y'][mi]), russia=bool(A['russia'][mi]),
              noaction=dict(si=float(N['si'][mi]), treaty_y=float(N['treaty_y'][mi]), div_y=float(N['div_y'][mi])))
# population view: how do the NO-ACTION twins of ACTION successes fare?
tw_ok = float(N['all9'][succ].mean()); tw_gate = {g + 1: float(N['gfail'][succ, g].mean()) for g in range(9)}
medoid['twins'] = dict(n=int(len(succ)), twin_all9=tw_ok, twin_gate_fail=tw_gate)
json.dump(dict(medoid=medoid, quarters_ACT=TA, quarters_NOACT=TN, eras_ACT=eraA, eras_NOACT=eraN, caps_ACT=capsA, caps_NOACT=capsN),
          open(os.path.join(OUT, 'medoid.json'), 'w'), indent=1, default=float)
print(json.dumps(medoid, indent=1, default=float))
