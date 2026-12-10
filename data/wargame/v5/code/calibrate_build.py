"""v5: calibrate the build-speed scale so the median ACT run's build clock at 2040 Q4 equals the v4 typical run's (2037.745).
ACT is the arm in which the v4 typical run sat at the 75th percentile; calibrating there keeps the Pact dividend's own build
benefit (ratepayer protection, siting consent) as a policy effect instead of absorbing it into the baseline.
    python calibrate_build.py [n] [arm] [target]     prints the scale to put in params.BUILD_RECENTRE['scale']"""
import sys, numpy as np, params as P, model as M
n = int(sys.argv[1]) if len(sys.argv) > 1 else 10000
arm = sys.argv[2] if len(sys.argv) > 2 else 'ACT'
target = float(sys.argv[3]) if len(sys.argv) > 3 else P.BUILD_RECENTRE['target_tau_2040']
P.BUILD_RECENTRE['on'] = True
def med(scale):
    P.BUILD_RECENTRE['scale'] = scale
    r = M.simulate(M.ARMS[arm], n=n, keep=False)
    return float(np.median(r['H']['tau'][M.Q40]))
lo, hi = 0.9, 1.5
for it in range(16):
    mid = 0.5 * (lo + hi); m = med(mid)
    print(f'scale {mid:.5f} -> median tau 2040Q4 {m:.4f}')
    if m < target: lo = mid
    else: hi = mid
print(f'calibrated scale = {0.5 * (lo + hi):.4f} (round to 4 dp)')
