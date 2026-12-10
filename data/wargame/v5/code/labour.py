"""v5 labour layer, option B: the film's cubes, robots and solar share computed PER RUN from that run's own SI year and build clock.
Nothing here feeds back into the simulation or the odds (option A would; see ../README.md).

Assumptions (v4 film layer, film chat Dec 2026, now per run):
  - machine thinking = engineer-equivalents x 8,760 h x r(t); r(t) = 1/(1+exp(-(t - SI)/0.3)) with SI = the run's own SI year
    (v4 used 2029.5 for every run, which was the v4 typical run's SI, 2029.495)
  - times: the model records end-of-quarter states. v5 reads the value at 1 Jan Y as the end-of-(Y-1)Q4 state, log-linear between
    quarter ends. (v4 read the <Y>Q1 value, an end-of-March state, as 1 Jan; that convention is also reported, as *_v4conv.)
  - human work 8.15 trillion h (2026) -> 9.2 trillion h (2040), linear, flat after 2040; 25% thinking, 75% physical
  - robots: v4 grew robot-hours on the calendar, R(t) = 0.0085 exp(int g), g(s) = 0.2 + 0.74 exp(-(s-2037.6)^2/(2*2.2^2)),
    fitted to the v4 typical run. v5 runs the same growth on each run's BUILD CLOCK: R = 0.0085 exp(Gcal(t34(tau_run(t)))), where
    t34(.) inverts the v4 typical run's build clock. The v4 typical run therefore reproduces the v4 fleet exactly, and a faster or
    slower build-out gives proportionally earlier or later robots. Robot 5,100 h/yr; effectiveness 30% of a person in 2027 -> 100% in 2040.
  - solar share of electricity = clean share (model, on tau) x SOLAR_FRAC (on tau, ASSUMED; params.py). Build rate = d(solar TW)/dt
    + solar TW / 30 y (constant capacity factor, so the multiple vs 2027 does not depend on it)
  - 1 cube = 1 trillion hours of work a year
"""
import os, math, numpy as np, pandas as pd
from scipy.special import erf
import params as P
L = P.LABOUR
HERE = os.path.dirname(os.path.abspath(__file__))

def human(t): return np.interp(t, [2026, 2040], [L['human_2026'], L['human_2040']])
def g_cal(s): return 0.2 + 0.74 * np.exp(-((s - 2037.6) ** 2) / (2 * 2.2 ** 2))
def G_cal(t):   # integral of g_cal from 2027 to t (closed form)
    c = 0.74 * 2.2 * math.sqrt(math.pi / 2)
    F = lambda x: 0.2 * x + c * erf((x - 2037.6) / (2.2 * math.sqrt(2)))
    return F(np.asarray(t, float)) - F(2027.0)

# v4 typical run's build clock -> monotone map calendar <-> tau
_ref = pd.read_csv(os.path.join(HERE, '..', 'reference', 'v4_medoid_run34_series.csv'))
_t34 = np.concatenate([[2027.0], 2027.0 + 0.25 * np.arange(1, len(_ref) + 1)])
_tau34 = np.maximum.accumulate(np.concatenate([[2027.0], _ref['tau'].values]))
_sl = (_tau34[-1] - _tau34[-9]) / 2.0
_t34 = np.concatenate([_t34, _t34[-1] + np.arange(1, 41) * 0.25]); _tau34 = np.concatenate([_tau34, _tau34[-1] + _sl * np.arange(1, 41) * 0.25])
_tau34 = _tau34 + 1e-9 * np.arange(len(_tau34))       # strictly increasing for the inverse
def t_of_tau34(tau): return np.interp(tau, _tau34, _t34)

def _interp_cols(tq, V, T, log=False):
    """V (Q, n) at times tq -> values at times T (len m) for every run: (m, n)."""
    idx = np.clip(np.searchsorted(tq, T) - 1, 0, len(tq) - 2); w = np.clip((T - tq[idx]) / (tq[idx + 1] - tq[idx]), 0, 1)[:, None]
    A, B = V[idx], V[idx + 1]
    return np.exp(np.log(A) * (1 - w) + np.log(B) * w) if log else A * (1 - w) + B * w

def run_labour(eng, tau, elec, si, years):
    """eng, tau, elec: (Q, n) end-of-quarter values; si: (n,); years: (Q,) quarter starts. Returns dict of per-run arrays + series."""
    import model as M
    tq = np.concatenate([[years[0]], years + 0.25])                 # time of each recorded value (end of quarter); prepend the start
    eng0 = M.engineers(np.array([2027.0]))[0]
    E = np.vstack([np.full((1, eng.shape[1]), eng0), eng]).astype(float)
    TAU = np.maximum.accumulate(np.vstack([np.full((1, tau.shape[1]), 2027.0), tau]).astype(float), axis=0)
    r = lambda t: 1 / (1 + np.exp(-(t[:, None] - si[None, :]) / L['ramp_width']))
    mach = lambda T: _interp_cols(tq, E, T, log=True) * L['hours_per_eng'] * r(T) / 1e12
    out = {}
    for y in (2028, 2029, 2030, 2035, 2040, 2045):
        out[f'cubes_{y}'] = mach(np.array([float(y)]))[0]                 # yearly rate at 1 Jan y
    qi = int(round((2030 - years[0]) / 0.25))                              # v4 convention: <2030>Q1 value read as 1 Jan 2030, ramp centred 2029.5
    out['cubes_2030_v4conv'] = eng[qi] * L['hours_per_eng'] / (1 + np.exp(-(2030 - 2029.5) / L['ramp_width'])) / 1e12
    T = np.arange(2030.0, 2031.0001, 0.01); out['cubes_cal2030_total'] = mach(T).mean(0)
    T = np.arange(2027.0, 2036.0, 0.01); MT = mach(T) > L['think_share'] * human(T)[:, None]
    out['thinking_crossover'] = np.where(MT.any(0), T[MT.argmax(0)], np.nan)
    # robots on the build clock
    T = np.arange(2027.0, 2046.0001, 0.01); TT = _interp_cols(tq, TAU, T)
    Rr = L['robot_r0'] * np.exp(G_cal(t_of_tau34(TT)))
    PX = Rr > (1 - L['think_share']) * human(T)[:, None]
    out['physical_crossover'] = np.where(PX.any(0), T[PX.argmax(0)], np.nan)
    eff = lambda y: L['robot_eff0'] + (1 - L['robot_eff0']) * min(1, (y - 2027) / 13)
    for y in (2030, 2035, 2040, 2045):
        k = min(len(T) - 1, int(round((y - 2027.0) / 0.01)))
        out[f'robots_m_{y}'] = Rr[k] * 1e12 / (L['robot_hours'] * eff(y)) / 1e6        # fleet at 1 Jan y, millions
        out[f'robot_cubes_{y}'] = Rr[k]
    # solar
    clean = np.interp(tau, sorted(P.CLEAN_PATH), [P.CLEAN_PATH[k] for k in sorted(P.CLEAN_PATH)])
    frac = np.interp(tau, sorted(P.SOLAR_FRAC), [P.SOLAR_FRAC[k] for k in sorted(P.SOLAR_FRAC)])
    share = clean * frac; stw = share * elec
    s0 = P.CLEAN_PATH[2026] + (P.CLEAN_PATH[2030] - P.CLEAN_PATH[2026]) / 4; s0 *= P.SOLAR_FRAC[2026] + (P.SOLAR_FRAC[2030] - P.SOLAR_FRAC[2026]) / 4
    s0 = s0 * M.world_tw(np.array([2027.0]))[0]
    qy = lambda y: int(round((y + 0.75 - years[0]) / 0.25))                  # Q4 index of year y
    def build(y):
        prev = s0 if y == 2027 else stw[qy(y - 1)]
        return (stw[qy(y)] - prev) + stw[qy(y) - 3:qy(y) + 1].mean(0) / 30
    for y in (2030, 2035, 2040, 2045):
        out[f'solar_share_{y}'] = share[qy(y)] if qy(y) < len(share) else np.full(share.shape[1], np.nan)
    out['solar_build_x_2040'] = build(2040) / build(2027)
    out['solar_build_x_2035'] = build(2035) / build(2027)
    return out

if __name__ == '__main__':
    # check: the v4 typical run (run 34) through this layer reproduces the v4 film numbers
    import model as M
    ref = _ref; yrs = 2027.0 + 0.25 * np.arange(len(ref))
    o = run_labour(ref[['eng']].values, ref[['tau']].values, ref[['elec']].values, np.array([2029.495]), yrs)
    for k, v in o.items(): print(f'{k:24s} {float(v[0]):,.3f}')
