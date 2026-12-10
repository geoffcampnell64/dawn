"""Check that this code reproduces the original stored results bit for bit (needs original_results/hist_*.npz)."""
import numpy as np, sys, model as M
for arm in ('ACT', 'NOACT'):
    r = M.simulate(M.ARMS[arm]); z = np.load(f'original_results/hist_{arm}.npz')
    bad = [k for k in ('all9', 'gfail', 'gq', 'si', 'treaty_y', 'div_y', 'council_y', 'peak_year', 'tw_count', 'maim_peak', 'ncrash', 'drawn', 'catlog', 'mor_max')
           if not np.array_equal(np.nan_to_num(np.asarray(r[k], float)), np.nan_to_num(np.asarray(z[k], float)))]
    bad += [k for k in r['H'] if 'H_' + k in z.files and not np.array_equal(r['H'][k], z['H_' + k])]
    bad += [] if (r['gcause'].astype(str) == z['gcause']).all() else ['gcause']
    print(arm, 'successes', int(r['all9'].sum()), 'IDENTICAL' if not bad else f'DIFFERS: {bad}')
    if bad: sys.exit(1)
