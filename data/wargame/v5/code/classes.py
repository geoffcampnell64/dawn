"""v5: the film's three outcome classes (Geoff's rules, 10 Dec 2026), from a model.simulate() result.

Badly wrong: loss of control (any route, incl. a takeover 'for our own good'), great-power war (nuclear or not), nuclear use,
             an AI-enabled power seizure, or misuse above the chosen threshold (options A-D).
Fell short:  none of those, but a recoverable failure: moratorium > 2 y or concern >= 60 at the end (test 7), systemic financial
             crisis (8), build-out short (5), climate (6, incl. an SAI termination shock), misuse >= 10k deaths or >= $1T that is
             below the option's bad threshold, and (only if DIVIDEND_IN_TEST4) no dividend by 2035.
Went well:   everything else. Caught warning shots count for nothing.
Misuse options (post-processing): A >= 10k deaths or $1T; B >= 1M deaths or $10T (headline, Geoff 10 Dec); C >= 100M deaths or
civilisational collapse (>= $50T); D recoverability: bad only if it triggered a war, a lasting loss of governance, or permanent harm.
Windows: '2045' judges 2027Q1-2045Q4 (v5 headline); '2040' judges 2027Q1-2040Q4 with the terminal checks at 2040 Q4 (v4 window).
"""
import numpy as np, params as P
import model as M
OPTIONS = ['A', 'B', 'C', 'D']
BAD_TYPES = ['misuse', 'loss of control', 'power seizure', 'great-power war', 'nuclear use']   # tie order within a quarter
BIG = 10 ** 6

def misuse_masks(r):
    """(K, Q, n) masks: any draw, 'serious' (>= 10k deaths or >= $1T), and bad under each option."""
    d, u, w = r['mis_d'], r['mis_u'], r['mis_w']
    drawn = np.isfinite(d); d0 = np.nan_to_num(d); u0 = np.nan_to_num(u)
    serious = drawn & ((d0 >= 1e4) | (u0 >= 1.0))
    bad = {}
    for k, (dt, ut) in P.MISUSE_OPTIONS.items():
        bad[k] = drawn & ((d0 >= dt) | (u0 >= ut))
    perm_card = np.zeros(d.shape, bool)
    for c in P.PERMANENT['cards']: perm_card[P.MISUSE_CARDS.index(c)] = True
    bad['D'] = drawn & (w | (d0 >= P.GOVERNANCE_LOSS['deaths']) | (u0 >= P.GOVERNANCE_LOSS['usd_t']) | (d0 >= P.PERMANENT['deaths'])
                        | (perm_card & serious))
    return drawn, serious, bad

def _firstq(mask_kqn, qmax):
    m = mask_kqn[:, :qmax + 1].any(0)
    return np.where(m.any(0), m.argmax(0), BIG)

def classify(r, option='B', window='2045'):
    """Returns dict of per-run arrays: cls (0 well, 1 short, 2 bad), first_bad_q/type, first_bad_in_window, first_fail_q/type."""
    qmax = M.QJ if window == '2045' else M.Q40
    n = r['n']; gq = r['gq']; gc = r['gcause'].astype(str); gf = r['gfail']
    q_ = lambda g: np.where((gq[:, g - 1] >= 0) & (gq[:, g - 1] <= qmax), gq[:, g - 1], BIG)
    drawn, serious, bad = misuse_masks(r)
    ev = {'misuse': _firstq(bad[option], qmax), 'loss of control': q_(1),
          'power seizure': np.where((r['seize_q'] >= 0) & (r['seize_q'] <= qmax), r['seize_q'], BIG),
          'great-power war': q_(2), 'nuclear use': q_(9)}
    B = np.vstack([ev[k] for k in BAD_TYPES])
    fbq = B.min(0); fbt = np.array(BAD_TYPES)[B.argmin(0)]; isbad = fbq < BIG
    # recoverable failures
    sh = {}
    sh['misuse (below threshold)'] = _firstq(serious & ~bad[option], qmax)
    sh['financial crisis'] = q_(8)
    if window == '2045':
        sh['build-out short'] = q_(5); sh['climate'] = q_(6)
        sh['moratorium or concern'] = q_(7)
    else:
        t = r['term40']
        sh['build-out short'] = np.where(t['t5'], M.Q40, BIG)
        hz6 = (gq[:, 5] >= 0) & (gq[:, 5] <= M.Q40) & np.isin(gc[:, 5], ['C52', 'SAI termination shock'])
        sh['climate'] = np.where(hz6, gq[:, 5], np.where(t['t6'], M.Q40, BIG))
        mor = (gq[:, 6] >= 0) & (gq[:, 6] <= M.Q40) & ~np.char.startswith(gc[:, 6], 'concern')
        sh['moratorium or concern'] = np.where(mor, gq[:, 6], np.where(t['t7'], M.Q40, BIG))
    if P.DIVIDEND_IN_TEST4[0]:
        sh['no dividend by 2035'] = np.where(np.char.startswith(gc[:, 3], 'no dividend'), gq[:, 3], BIG)
    SK = list(sh); S = np.vstack([sh[k] for k in SK]); isshort = (S.min(0) < BIG) & ~isbad
    A_ = np.vstack([B, S]); allk = np.array(BAD_TYPES + SK)
    ffq = A_.min(0); fft = np.where(ffq < BIG, allk[A_.argmin(0)], '')
    yb = P.START + P.DT * np.where(isbad, fbq, 0)
    inwin = isbad & (yb >= r['si'] - P.AUTO_RES_LEAD[0]) & (yb < r['si'] + P.EXPLOSION_AFTER_SI[0])
    cls = np.where(isbad, 2, np.where(isshort, 1, 0))
    return dict(cls=cls, first_bad_q=np.where(isbad, fbq, -1), first_bad_type=np.where(isbad, fbt, ''), first_bad_in_window=inwin,
                first_fail_q=np.where(ffq < BIG, ffq, -1), first_fail_type=fft, short_any={k: sh[k] < BIG for k in SK},
                bad_any={k: ev[k] < BIG for k in BAD_TYPES})

def loc_window(r, qmax=None):
    """Loss of control any time (to qmax) and inside the takeoff window [SI-1, SI+3)."""
    qmax = M.QJ if qmax is None else qmax
    g = r['gq'][:, 0]; anyt = (g >= 0) & (g <= qmax); y = P.START + P.DT * np.maximum(g, 0)
    inw = anyt & (y >= r['si'] - P.AUTO_RES_LEAD[0]) & (y < r['si'] + P.EXPLOSION_AFTER_SI[0])
    return anyt, inw
