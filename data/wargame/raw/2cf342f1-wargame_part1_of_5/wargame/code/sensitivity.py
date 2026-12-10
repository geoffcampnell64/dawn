"""One-at-a-time sensitivity on the weakest ASSUMED parameters. n=2000 per arm."""
import importlib, json, copy, numpy as np
import params as P, model as M
BASE = {k: copy.deepcopy(getattr(P, k)) for k in dir(P) if k.isupper()}
def run(label, patch):
    for k, v in BASE.items(): setattr(P, k, copy.deepcopy(v))
    patch(P)
    r = {a: M.simulate(M.ARMS[a], n=2000, keep=False) for a in ('NOACT', 'ACT')}
    out = {a: round(float(r[a]['all9'].mean()), 3) for a in r}
    print(f"{label:48s} NOACT {out['NOACT']:.3f}  ACT {out['ACT']:.3f}  gain {out['ACT']-out['NOACT']:+.3f}"); return out
S = {}
S['baseline'] = run('baseline', lambda p: None)
S['control hazard x0.5'] = run('control hazard x0.5', lambda p: p.CONTROL.update(h_window=0.011, h_after=0.003))
S['control hazard x1.5'] = run('control hazard x1.5', lambda p: p.CONTROL.update(h_window=0.033, h_after=0.009))
S['SI fast (median 2028)'] = run('SI fast (median 2028)', lambda p: p.SI.update(median_after=1.25))
S['SI slow (median 2031)'] = run('SI slow (median 2031)', lambda p: p.SI.update(median_after=4.25, sigma=0.6))
S['treaty hazard x0.5'] = run('treaty hazard x0.5', lambda p: p.TREATY.update(base_q=0.010))
S['A2 treaty boost 1.5 not 2.6'] = run('A2 treaty boost 1.5 not 2.6', lambda p: p.TREATY.update(A2=1.5))
S['dividend hazard x0.5'] = run('dividend hazard x0.5', lambda p: p.DIVIDEND.update(base_q=0.01))
S['populist moratorium p 0.6'] = run('populist moratorium p 0.6', lambda p: [c['eff'].update(moratorium=0.6) for c in p.DECK if c['id']=='C09'])
S['Taiwan war|quarantine 0.2'] = run('Taiwan war|quarantine 0.2', lambda p: p.TAIWAN.update(p_war=0.2))
S['misuse cat x2 (C26-C30)'] = run('misuse cat x2 (C26-C30)', lambda p: [c['cat'].update({3: c['cat'][3]*2}) for c in p.DECK if c['id'] in ('C26','C27','C28','C29','C30')])
S['A1 absorber weaker (0.4 not 0.15/0.25)'] = run('A1 absorber weaker', lambda p: [c['absorb'].update(A1=0.4) for c in p.DECK if c['id'] in ('C26','C28')])
S['systemic finance x0.5'] = run('systemic finance x0.5', lambda p: p.FIN.update(sys_base=0.02, sys_oil=0.18, sys_sov=0.12, sys_default=0.08))
S['concern base 50 (no rebase)'] = run('concern base 50', lambda p: p.CONCERN.update(base=50.0))
json.dump(S, open('results/sensitivity.json', 'w'), indent=1)
def players(p):
    # Player feedback folded in (see agents/out_*.md):
    p.TAIWAN.update(treaty=0.2)                                     # Taiwan: attestation-hub leverage lowers quarantine odds under treaty
    p.TREATY.update(base_q=0.023)                                   # Europe broker + labour constituency raise treaty odds ~15%
    p.RUSSIA_JOIN_Q = (0.04, '')                                    # Russia: wants sanctions relief / Ukraine settlement first
    p.BLOCK.update(base=0.14)                                       # US/public: preemption, on-site generation, negotiated siting
    for c in p.DECK:
        if c['id'] in ('C26', 'C28'): c['mult']['A1'] = 0.7         # rogue: verified screening deters repeat attempts
        if c['id'] == 'C13': c['p'] = 0.17                          # markets: capex cycle less smooth
        if c['id'] == 'C46': c['eff']['war_resume'] = 0.7           # Mideast: breakout dash restarts strikes
S['player-adjusted variant'] = run('player-adjusted variant', players)
json.dump(S, open('results/sensitivity.json', 'w'), indent=1)
