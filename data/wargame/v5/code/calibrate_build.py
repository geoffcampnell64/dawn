"""v5: calibrate SPEED scale so the median Pact run's build clock at 2040 Q4 equals the v4 typical run's (2037.745).
    python calibrate_build.py [n]      prints the scale to put in params.BUILD_RECENTRE['scale']"""
import sys, numpy as np, params as P, model as M
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10000
target = P.BUILD_RECENTRE['target_tau_2040']
def med(scale):
    P.BUILD_RECENTRE['scale'] = scale
    r = M.simulate(M.ARMS['Pact'], n=n, keep=False)
    return float(np.median(r['H']['tau'][M.Q40]))
lo, hi = 0.95, 1.10
for it in range(14):
    mid = 0.5 * (lo + hi); m = med(mid)
    print(f'scale {mid:.5f} -> median tau 2040Q4 {m:.4f}')
    if m < target: lo = mid
    else: hi = mid
print(f'calibrated scale = {0.5 * (lo + hi):.4f} (round to 4 dp)')
