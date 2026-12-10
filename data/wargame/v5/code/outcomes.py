"""v5: one row per run from a model.simulate() result (used by export.py and verify.py)."""
import numpy as np, pandas as pd
import params as P, model as M, classes as K, labour as LB

QL = [f"{int(y)}Q{i % 4 + 1}" for i, y in enumerate(M.YEARS)]
def qlab(q): return QL[q] if 0 <= q < len(QL) else ''
def ylab(y): return '' if np.isnan(y) else qlab(int(round((y - P.START) / P.DT)))
CID = [c['id'] for c in P.DECK]; CI = {c: i for i, c in enumerate(CID)}
CLS = np.array(['went well', 'fell short', 'badly wrong'])
def first_q(mask2d):
    any_ = mask2d.any(0); return np.where(any_, mask2d.argmax(0), -1)
def qi(y): return int(round((y + 0.75 - P.START) / P.DT))      # Q4 index of year y

def build(r, arm, seed):
    n, H, X, dr = r['n'], r['H'], r['X'], r['drawn']
    gq, gc = r['gq'], r['gcause'].astype(str)
    df = pd.DataFrame({'run_id': r['run_ids'], 'master_seed': seed, 'run_seed': r['run_seed'].astype(np.uint64), 'arm': arm})
    for g in range(9): df[f't{g+1}_pass'] = (~r['gfail'][:, g]).astype(int)
    for g in range(9): df[f't{g+1}_first_fail'] = [qlab(q) for q in gq[:, g]]
    for g in range(9): df[f't{g+1}_cause'] = gc[:, g]
    df['goes_well_all_tests'] = r['all9'].astype(int)
    # ---- classes (headline: option B, judged to 2045) ----
    for win in ('2045', '2040'):
        for o in K.OPTIONS:
            c = K.classify(r, o, win); sfx = '' if win == '2045' else '_2040'
            df[f'class_{o}{sfx}'] = CLS[c['cls']]
            if win == '2045' or o == 'B':
                df[f'first_bad_q_{o}{sfx}'] = [qlab(q) for q in c['first_bad_q']]
                df[f'first_bad_type_{o}{sfx}'] = c['first_bad_type']
                df[f'first_bad_in_takeoff_window_{o}{sfx}'] = c['first_bad_in_window'].astype(int)
            if o == 'B' and win == '2045':
                df['first_failure_q'] = [qlab(q) for q in c['first_fail_q']]
                df['first_failure_type'] = c['first_fail_type']
                y = P.START + P.DT * np.maximum(c['first_fail_q'], 0)
                df['first_failure_in_takeoff_window'] = ((c['first_fail_q'] >= 0) & (y >= r['si'] - P.AUTO_RES_LEAD[0]) & (y < r['si'] + P.EXPLOSION_AFTER_SI[0])).astype(int)
    a, w = K.loc_window(r); a40, w40 = K.loc_window(r, M.Q40)
    df['loss_of_control_q'] = [qlab(q) for q in gq[:, 0]]
    df['loss_of_control_route'] = np.where(gq[:, 0] < 0, '', np.where(gc[:, 0] == 'C35', 'warning shot escalated (C35)', 'background hazard'))
    df['loc_any_2045'] = a.astype(int); df['loc_in_takeoff_window_2045'] = w.astype(int)
    df['loc_any_2040'] = a40.astype(int); df['loc_in_takeoff_window_2040'] = w40.astype(int)
    c35, c35x = dr[CI['C35']], r['catlog'][CI['C35']]
    df['warning_shots_n'] = c35.sum(0); df['warning_shots_caught_n'] = (c35 & ~c35x).sum(0); df['warning_shots_uncaught_n'] = c35x.sum(0)
    # ---- misuse ----
    drawn, serious, bad = K.misuse_masks(r)
    d0, u0 = np.nan_to_num(r['mis_d']), np.nan_to_num(r['mis_u'])
    df['misuse_attempts_n'] = drawn.sum((0, 1)); df['misuse_serious_n'] = serious.sum((0, 1))
    df['misuse_max_deaths'] = d0.max((0, 1)).round(0); df['misuse_max_damage_tn'] = u0.max((0, 1)).round(4)
    df['misuse_total_deaths'] = d0.sum((0, 1)).round(0)
    k = d0.max(1).argmax(0); df['misuse_worst_card'] = np.where(drawn.any((0, 1)), np.array(P.MISUSE_CARDS)[k], '')
    for o in K.OPTIONS: df[f'misuse_bad_{o}_q'] = [qlab(q) for q in first_q(bad[o].any(0))]
    df['misuse_triggered_war'] = r['mis_w'].any((0, 1)).astype(int)
    df['misuse_governance_loss'] = (drawn & ((d0 >= P.GOVERNANCE_LOSS['deaths']) | (u0 >= P.GOVERNANCE_LOSS['usd_t']))).any((0, 1)).astype(int)
    df['misuse_permanent_harm'] = (drawn & (d0 >= P.PERMANENT['deaths'])).any((0, 1)) | \
        np.vstack([serious[P.MISUSE_CARDS.index(c)].any(0) for c in P.PERMANENT['cards']]).any(0)
    df['misuse_permanent_harm'] = df['misuse_permanent_harm'].astype(int)
    # ---- war, nuclear, seizure ----
    df['great_power_war_q'] = [qlab(q) for q in gq[:, 1]]
    df['great_power_war_route'] = np.where(gq[:, 1] < 0, '', np.where(r['war_route'] != '', r['war_route'], 'card ' + gc[:, 1]))
    war = gq[:, 1] >= 0
    df['war_nuclear'] = (war & r['war_nuke']).astype(int); df['war_non_nuclear'] = (war & ~r['war_nuke']).astype(int)
    df['nuclear_use_q'] = [qlab(q) for q in gq[:, 8]]
    df['nuclear_use_route'] = np.where(gq[:, 8] < 0, '', np.where(gc[:, 8] == 'war->nuclear', 'great-power war went nuclear', 'regional / false warning card ' + gc[:, 8]))
    df['taiwan_crises_n'] = r['tw_count'].astype(int); df['maim_peak_rung'] = r['maim_peak']
    df['power_seizure_q'] = [qlab(q) for q in r['seize_q']]; df['power_grab_attempts_n'] = dr[CI['C36']].sum(0)
    # ---- moratoria, concern, finance ----
    df['moratorium_first_q'] = [qlab(q) for q in first_q(X['mor_start'])]
    df['moratoria_n'] = X['mor_start'].sum(0); df['moratorium_years_total'] = np.round(r['mor_years'], 3)
    df['moratorium_longest_years'] = np.round(r['mor_max'], 3)
    conc = H['concern']
    df['concern_gt60_quarters'] = (conc > 60).sum(0)
    for nm, q in (('2031Q1', 16), ('2040', M.Q40), ('2045', M.QJ)): df[f'concern_{nm}'] = np.round(conc[q], 3)
    df['crash_first_q'] = [qlab(q) for q in first_q(X['crash'])]; df['crashes_n'] = r['ncrash'].astype(int)
    df['financial_crisis_q'] = [qlab(q) for q in gq[:, 7]]; df['financial_crisis_cause'] = gc[:, 7]
    # ---- milestones ----
    df['si_year'] = np.round(r['si'], 4)
    df['treaty_q'] = [ylab(y) for y in r['treaty_y']]; df['council_q'] = [ylab(y) for y in r['council_y']]
    df['dividend_start_q'] = [ylab(y) for y in r['div_y']]; df['no_dividend_by_2035'] = r['nodiv35'].astype(int)
    df['sai_start_q'] = [ylab(y) for y in r['sai_y']]; df['sai_termination_q'] = [qlab(q) for q in first_q(X['sai_term'])]
    df['emissions_peak_year'] = r['peak_year']
    df['cards_drawn'] = dr[:, :M.Q40 + 1].sum((0, 1))
    # ---- series snapshots (end of Q4 of the year; rates annualised) ----
    for y in (2030, 2035, 2040, 2045):
        q = qi(y)
        for nm, k in (('build_clock', 'tau'), ('compute_h100e', 'compute'), ('ai_power_gw', 'ai_gw'), ('engineer_equivalents', 'eng'),
                      ('world_electricity_tw', 'elec'), ('net_emissions_gt', 'emis'), ('carbon_removal_gt', 'cdr'), ('co2_ppm', 'ppm')):
            df[f'{nm}_{y}'] = H[k][q]
    df['compute_x_2040_vs_2027Q1'] = H['compute'][M.Q40] / H['compute'][0]
    df['co2_ppm_peak'] = H['ppm'][:M.QJ + 1].max(0); df['co2_ppm_peak_q'] = [qlab(q) for q in H['ppm'][:M.QJ + 1].argmax(0)]
    df['co2_ppm_peak_to_2040'] = H['ppm'][:M.Q40 + 1].max(0)
    df['deaths_averted_rate_2040_m'] = H['deaths_averted'][M.Q40]
    df['deaths_averted_cum_2027_2040_m'] = H['deaths_averted'][:M.Q40 + 1].sum(0) * P.DT
    df['deaths_averted_cum_2027_2045_m'] = H['deaths_averted'][:M.QJ + 1].sum(0) * P.DT
    df['industry_new_process_share_2040'] = H['ind_share'][M.Q40]; df['post_quantum_share_2040'] = H['pq'][M.Q40]
    # ---- labour layer, option B (per run, no feedback) ----
    lab = LB.run_labour(H['eng'], H['tau'], H['elec'], r['si'], M.YEARS)
    return pd.concat([df.copy(), pd.DataFrame({k_: v for k_, v in lab.items()}, index=df.index)], axis=1)

def events(r, arm):
    dr, cl = r['drawn'], r['catlog']
    ev = []
    for ci, c in enumerate(CID):
        qq, ii = np.nonzero(dr[ci])
        if not len(qq): continue
        hit = cl[ci][qq, ii]; tests = ','.join(str(g) for g in sorted(P.DECK[ci]['cat']))
        e = pd.DataFrame({'run_id': r['run_ids'][ii], 'arm': arm, 'quarter': [QL[q] for q in qq], 'event': c, 'broke_test': np.where(hit, tests, '')})
        if c in P.MISUSE_CARDS:
            mi = P.MISUSE_CARDS.index(c)
            e['deaths'] = r['mis_d'][mi][qq, ii].round(0); e['damage_tn'] = r['mis_u'][mi][qq, ii].astype(float).round(5)
            e['triggered_war'] = r['mis_w'][mi][qq, ii].astype(int)
        ev.append(e)
    for k_, name in (('mor_start', 'MORATORIUM_START'), ('crash', 'MARKET_CRASH'), ('gpwar_start', 'GREAT_POWER_WAR_START'),
                     ('sai_start', 'SAI_COMPACT_START'), ('sai_term', 'SAI_TERMINATION_SHOCK'), ('misuse_war', 'MISUSE_TRIGGERED_WAR')):
        qq, ii = np.nonzero(r['X'][k_])
        ev.append(pd.DataFrame({'run_id': r['run_ids'][ii], 'arm': arm, 'quarter': [QL[q] for q in qq], 'event': name, 'broke_test': ''}))
    return pd.concat(ev).sort_values(['run_id', 'quarter', 'event'], kind='stable')

def timeseries(r, arm):
    H = r['H']; n = r['n']; Qn = len(QL)
    d = {'run_id': np.tile(r['run_ids'], Qn), 'arm': arm, 'quarter': np.repeat(QL, n)}
    for k_ in H: d[k_] = H[k_].reshape(-1)
    return pd.DataFrame(d)
