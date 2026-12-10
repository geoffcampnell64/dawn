"""Film labour layer: thinking-work and physical-work hours, robot fleet, cube units.

NOT WARGAME OUTPUT. This is a separate layer the film built on top of the wargame's engineer-equivalent series,
reconstructed here from the film chat's script (v8.js, run as `node v8.js 2029.5 0.3 2037.6 0.74`).
Only the machine-thinking input comes from the model; everything else is an assumption listed below.

    python film_labour_layer.py [data_dir] [run_id]        (defaults: ../data, medoid 34)

Assumptions (film chat, Dec 2026):
  - 1 engineer-equivalent = an AI doing a skilled professional's work around the clock = 8,760 hours a year
  - the wargame's 2027-2040 engineer-equivalent values are read as START-OF-YEAR values: the value recorded
    for quarter <year>Q1 is used for 1 Jan <year>; between years the curve is log-linear
  - capability ramp: share of that capacity doing real professional-level work r(t) = 1 / (1 + exp(-(t - 2029.5) / 0.3))
  - human work: ~8.15 trillion hours in 2026 (Gethin & Saez hours x adults), ~9.2 trillion in 2040 (UN medium population),
    linear in between; 25% thinking work, 75% physical or in-person work
  - robots: 0.0085 trillion robot-hours in 2027, growing at rate g(t) = 0.2 + 0.74 exp(-(t - 2037.6)^2 / (2 x 2.2^2)) per year;
    each robot works 5,100 hours a year at an effectiveness rising linearly from 30% of a person (2027) to 100% (2040)
  - 1 cube = 1 trillion hours of work a year
"""
import sys, os, glob, math, numpy as np, pandas as pd
D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
def TS():   # stream both ACT time-series files
    for fp in sorted(glob.glob(os.path.join(D, 'timeseries_ACT_part*.csv.gz'))):
        yield from pd.read_csv(fp, chunksize=2_000_000)
RUN = int(sys.argv[2]) if len(sys.argv) > 2 else 34
eng = pd.concat(c[(c.run_id == RUN) & (c.series == 'eng')] for c in TS())
yv = {int(q[:4]): v for q, v in zip(eng.quarter, eng.value) if q.endswith('Q1')}
ys = np.array(sorted(yv), float); lv = np.log([yv[int(y)] for y in ys])
engAt = lambda t: math.exp(np.interp(t, ys, lv))
human = lambda t: np.interp(t, [2026, 2040], [8.15, 9.2])
r = lambda t: 1 / (1 + math.exp(-(t - 2029.5) / 0.3))
mach = lambda t: engAt(t) * 8760 * r(t) / 1e12
ct = next(t for t in np.arange(2027, 2032, 0.01) if mach(t) > 0.25 * human(t))
ca = next(t for t in np.arange(2027, 2032, 0.01) if mach(t) > human(t))
print(f'run {RUN}: thinking crossover {ct:.2f}, all-work crossover {ca:.2f}')
for y in (2027, 2028, 2029, 2030, 2035, 2040):
    print(f'  {y}: machine thinking {mach(y):,.1f} cubes (trillion hours/yr); ramp {r(y):.3f}; human thinking {0.25 * human(y):.2f}, all human {human(y):.2f}')
g = lambda t: 0.2 + 0.74 * math.exp(-((t - 2037.6) ** 2) / (2 * 2.2 ** 2))
R, t, dt, rob = 0.0085, 2027.0, 0.01, {2027: 0.0085}
while t < 2048 - 1e-9:
    R *= math.exp(g(t) * dt); t += dt
    if abs(t - round(t)) < 1e-6: rob[round(t)] = R
eff = lambda y: 0.3 + 0.7 * min(1, (y - 2027) / 13)
px = next(y for y in range(2027, 2048) if rob[y] > 0.75 * human(y))
pc = next(t for t in np.arange(2035, 2048, 0.01) if rob[int(t)] * math.exp(sum(g(int(t) + k * 0.01) * 0.01 for k in range(int(round((t - int(t)) / 0.01))))) > 0.75 * human(t))
print(f'  physical crossover: robot hours pass human physical hours at {pc:.2f} (first full year above: {px}); human work held flat after 2040')
for y in (2027, 2030, 2035, 2038, 2040, 2041):
    print(f'  {y}: robot work {rob[y]:.3f} cubes, fleet {rob[y] * 1e12 / (5100 * eff(y)) / 1e6:,.0f} million, human physical {0.75 * human(y):.2f} cubes')
