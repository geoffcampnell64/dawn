"""
WARGAME ROUND 4 - Monte Carlo model (vectorised over runs).
Usage: python model.py            -> runs all arms, writes results/*.json and results/hist_*.npz
Common random numbers: every random draw comes from a stream named after its site (card, gate, process),
so run i sees the same dice in every arm. Differences between arms come only from the actions.
"""
import numpy as np, zlib, json, math, os, sys
import params as P

Q = int(round((P.END - P.START) / P.DT))           # 56 quarters for END=2041.0 (2027Q1..2040Q4)
YEARS = P.START + P.DT * np.arange(Q)
Q40 = int(round((2040.75 - P.START) / P.DT))        # index of 2040 Q4: terminal gates are always judged here, so a longer horizon leaves 2027-2040 results unchanged
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results')

class Streams:
    def __init__(s, n): s.n = n; s.cache = {}
    def u(s, name, shape=None):
        key = (name, shape)
        if key not in s.cache:
            rng = np.random.default_rng([P.SEED, zlib.crc32(name.encode())])
            s.cache[key] = rng.random((Q, s.n) if shape is None else shape)
        return s.cache[key]
    def z(s, name, shape=None):
        from scipy.special import ndtri
        return ndtri(np.clip(s.u(name, shape), 1e-9, 1 - 1e-9))

def interp_path(path, tau, log=True):
    ks = sorted(path); xs = np.array(ks, float); ys = np.array([path[k] for k in ks], float)
    return np.exp(np.interp(tau, xs, np.log(ys))) if log else np.interp(tau, xs, ys)

R3 = {i: {k: v[i] for k, v in P.R3_PATH.items()} for i in range(4)}   # 0 AI GW, 1 compute, 2 engineers, 3 world TW
def ai_gw(t): return interp_path(R3[0], t)
def compute(t): return interp_path(R3[1], t)
def engineers(t): return interp_path(R3[2], t)
def world_tw(t): return interp_path(R3[3], t, log=False)

def ramp(name, y, arm):
    if name not in arm: return 0.0
    a, b = (P.ACTIONS.get(name) or P.LEVERS.get(name))['ramp']
    return float(np.clip((y - a) / (b - a), 0, 1))

def qprob(p_ann): return 1 - (1 - np.clip(p_ann, 0, 0.95)) ** P.DT

def simulate(arm, n=P.N_RUNS, keep=True):
    S = Streams(n); arm = set(arm)
    # ---- per-run draws ----
    si = 2026.75 + P.SI['median_after'] * np.exp(P.SI['sigma'] * S.z('si_arrival', (n,)))
    si = np.clip(si, P.SI['min'], P.SI['max'])
    if 'R60' in arm: si = si + P.R60_SI_DELAY[0]
    tr = S.u('transparency', (n,)); trans_year = np.where(tr < P.TRANSPARENCY['never'], 9999.,
        P.TRANSPARENCY['median'] * np.exp(P.TRANSPARENCY['sigma'] * S.z('transparency_t', (n,)) / 10))
    surrogate_draw = S.u('ageing_surrogate', (n,)); gero_draw = S.u('geroprotector', (n,))
    # ---- state ----
    tau = np.full(n, P.START); blocked = np.full(n, P.BLOCK['start']); boost = np.zeros(n)
    future_slow = np.zeros((Q + 20, n)); crash_left = np.zeros(n); mor_left = np.zeros(n)
    war = np.ones(n, bool); war_q = np.zeros(n); flow = np.full(n, 0.65); hormuz_left = np.zeros(n)
    treaty = np.zeros(n, bool); treaty_y = np.full(n, np.nan); russia = np.zeros(n, bool); council = np.zeros(n, bool); council_y = np.full(n, np.nan)
    scare_left = np.zeros(n); tw = np.zeros(n, int); tw_left = np.zeros(n); tw_count = np.zeros(n)
    maim = np.zeros(n, int); maim_peak = np.zeros(n, int); caps = np.zeros(n, bool); formal = np.zeros(n, bool)
    china = np.full(n, float(P.ARMS['china0'])); ru = np.full(n, float(P.ARMS['ru_dep'])); us = np.full(n, float(P.ARMS['us_dep']))
    ftqc = np.zeros(n, bool); crqc = np.zeros(n, bool); pq = np.full(n, P.PQ['start'])
    concern = np.full(n, P.CONCERN['start']); disp = np.full(n, P.DISP['start']); yu_x = np.zeros(n)
    dividend = np.zeros(n, bool); div_y = np.full(n, np.nan); populist = np.zeros(n, bool); mor_max = np.zeros(n)
    capex = np.full(n, P.FIN['capex_ocf0']); equity = np.full(n, 100.0)
    last_crash = np.full(n, -99); last_sov = np.full(n, -99); last_default = np.full(n, -99); ncrash = np.zeros(n)
    theft_left = np.zeros(n); warned = np.zeros(n, bool); conscious = np.zeros(n, bool); ukr = np.zeros(n, bool); hot_left = np.zeros(n)
    gpwar = np.zeros(n, bool); ind_share = np.full(n, P.INDUSTRY['share0']); ppm = np.full(n, P.CLIMATE['ppm0'])
    gs_hit = np.zeros(n); heat_n = np.zeros(n); srm_cat = np.zeros(n, bool); gulf_pen = np.zeros(n, bool)
    fired = np.zeros((len(P.DECK), n), bool)
    gfail = np.zeros((n, 10), bool); gq = np.full((n, 10), -1); gcause = np.full((n, 10), '', dtype=object)
    X = {k: np.zeros((Q, n), bool) for k in ['mor_start', 'crash', 'gpwar_start']}   # export-only event logs (no random draws)
    mor_years = np.zeros(n)
    H = {k: np.zeros((Q, n), np.float32) for k in ['mor_active', 'crash_active', 'tau','ai_gw','compute','eng','elec','emis','ppm','cdr','pq','maim','concern','yu','blocked_gw',
         'capex','equity','oil','flow','china','us_dep','ru_dep','arms','treaty','council','tw','dividend','ind_share','ft_share','deaths_averted','war','si','disp']}
    drawn = np.zeros((len(P.DECK), Q, n), bool) if keep else None
    catlog = np.zeros((len(P.DECK), Q, n), bool) if keep else None
    nidx = {c['id']: i for i, c in enumerate(P.DECK)}

    def fail(g, mask, q, cause):
        if q > Q40: return            # the nine tests cover 2027Q1-2040Q4 only; later quarters are extra context
        new = mask & ~gfail[:, g]
        gfail[new, g] = True; gq[new, g] = q; gcause[new, g] = cause

    for q in range(Q):
        y = YEARS[q]
        auto = y >= si - P.AUTO_RES_LEAD[0]; post = y >= si; post2 = y >= si + 1
        expl = auto & (y < si + P.EXPLOSION_AFTER_SI[0])
        rmp = {k: ramp(k, y, arm) for k in list(P.ACTIONS) + list(P.LEVERS)}
        cond = dict(pre_SI=~post, post_SI=post, post_SI2=post2, auto_res=auto, c_gt60=concern > 60, c_gt70=concern > 70, c_lt50=concern < 50,
            disp_lo=disp < 0.5, disp_hi=disp > 0.6, dividend=dividend, y2933=np.full(n, 2029 <= y < 2034), y2027=np.full(n, y < 2028),
            warned=warned, after2030=np.full(n, y >= 2030), after2029=np.full(n, y >= 2029), capex_hi=capex > 1.0, no_war=~war, war=war,
            treaty=treaty, no_treaty=~treaty, tw_crisis=tw == 1, robots=tau >= P.INDUSTRY['robots_tau'], theft_recent=theft_left > 0,
            maim3=maim >= 3, ftqc=ftqc, pq_hi=pq >= 0.6, council=council, conscious=conscious,
            transparent_noarms=(y >= trans_year) & ~caps, no_arms=~caps, arms_ctrl=caps, hot=hot_left > 0)
        for k, v in rmp.items(): cond[k] = np.full(n, v)
        def mult(d):
            m = np.ones(n)
            for k, v in d.items():
                c = cond[k].astype(float); m *= 1 + (v - 1) * c
            return m
        # ---------- event deck ----------
        for ci, c in enumerate(P.DECK):
            yend = P.END if c['yrs'][1] >= 2041 else c['yrs'][1]   # a window ending 2041 means 'to the horizon' (identical for END=2041)
            if c['p'] <= 0 or not (c['yrs'][0] <= y < yend): continue
            p = c['p'] * c['grow'] ** max(0, y - c['yrs'][0]) * mult(c['mult'])
            d = S.u('card_' + c['id'])[q] < qprob(p)
            if c['once']: d &= ~fired[ci]
            if not d.any(): continue
            fired[ci] |= d
            if keep: drawn[ci, q] = d
            for g, pc in c['cat'].items():
                hit = d & (S.u(f'cat_{c["id"]}_{g}')[q] < pc * mult(c['absorb']))
                if hit.any():
                    fail(g, hit, q, c['id'])
                    if keep: catlog[ci, q] |= hit
                    if g == 6: srm_cat |= hit
            e = c['eff']; uE = S.u('eff_' + c['id'])[q]
            if 'concern' in e: concern[d] += e['concern']
            if 'disp' in e: disp[d] = np.minimum(1, disp[d] + e['disp'])
            if 'yu' in e: yu_x[d] += e['yu']
            if 'gs_hit' in e: gs_hit[d] += e['gs_hit']
            if 'block' in e: blocked[d] = np.minimum(0.8, blocked[d] + e['block'])
            if 'tau_loss' in e: tau[d] -= e['tau_loss']
            if 'slow' in e:
                m_, k_ = e['slow']; future_slow[q + 1:q + 1 + k_, d] += math.log(m_)
            if 'scare' in e: scare_left[d] = P.TREATY['scare_q']
            if 'theft' in e: theft_left[d] = 8
            if 'maim' in e: maim[d] = np.minimum(4, maim[d] + 1)
            if 'warning' in e: warned |= d
            if 'conscious' in e: conscious |= d
            if 'ftqc' in e: ftqc |= d
            if 'crqc' in e: crqc |= d
            if 'pq' in e: pq[d] = np.minimum(1, pq[d] + e['pq'])
            if 'ukr' in e: ukr |= d
            if 'boost' in e: boost[d] += e['boost']
            if 'breakout' in e: ru[d] += P.ARMS['breakout']; us[d] += 200
            if 'heat' in e: heat_n[d] += 1; hot_left[d & (uE < 0.2)] = 4
            if 'hormuz' in e: flow[d] = 0.3; hormuz_left[d] = 2
            if 'war_resume' in e: war |= d & (uE < e['war_resume'])
            if 'sov' in e: last_sov[d] = q
            if 'default' in e: last_default[d] = q
            if 'populist' in e: populist |= d
            if 'moratorium' in e:
                m = d & (uE < e['moratorium']) & (mor_left <= 0)
                L = P.MORATORIUM_YEARS[0][0] + (P.MORATORIUM_YEARS[0][1] - P.MORATORIUM_YEARS[0][0]) * S.u('mor_len_' + c['id'])[q]
                mor_left[m] = L[m] * 4; mor_max[m] = np.maximum(mor_max[m], L[m]); X['mor_start'][q] |= m; mor_years[m] += L[m]
                fail(7, m & (L > 2.0), q, c['id'])
                si[m & ~post] += 0.5 * L[m & ~post]
            crash_now = np.zeros(n, bool)
            if 'crash' in e: crash_now |= d
            if 'crash_trigger' in e: crash_now |= d & (uE < e['crash_trigger'])
            if crash_now.any():
                drop = P.FIN['crash_drop'][0] + (P.FIN['crash_drop'][1] - P.FIN['crash_drop'][0]) * S.u('crash_drop')[q]
                equity[crash_now] *= 1 - drop[crash_now]; capex[crash_now] -= 0.2; crash_left[crash_now] = P.SPEED['crash_quarters']
                X['crash'][q] |= crash_now; ncrash[crash_now] += 1; si[crash_now & ~post] += 0.25; concern[crash_now] += 2; last_crash[crash_now] = q
                psys = P.FIN['sys_base'] + P.FIN['sys_oil'] * (H['oil'][max(q-1,0)] > 120) + P.FIN['sys_sov'] * (q - last_sov <= 4) + P.FIN['sys_default'] * (q - last_default <= 4)
                psys = psys * np.where(post, P.FIN['sys_postSI'], 1.0)
                fail(8, crash_now & (S.u('systemic_' + c['id'])[q] < psys), q, c['id'] + '+systemic')
        # ---------- processes ----------
        u = lambda name: S.u(name)[q]
        # Iran war
        end = war & (u('iran_end') < P.IRAN['end_hazard_q'])
        if keep: drawn[nidx['C62'], q] = end
        war &= ~end; war_q += war
        if y >= 2029.0: gulf_pen |= (war_q >= 8) & ~gulf_pen if y < 2029.25 else False
        bypass = np.interp(y, [2026, 2030, 2032], [P.HORMUZ['bypass0'], P.HORMUZ['bypass_2030'], 0.6])
        target = np.where(war, P.HORMUZ['flow_war'], P.HORMUZ['flow_peace'])
        flow = np.where(hormuz_left > 0, np.minimum(flow, 0.35), flow + 0.5 * (target - flow) + 0.03 * S.z('flow_noise')[q])
        flow = np.clip(flow, 0.2, 1.0); hormuz_left -= 1
        oil = 60 + 110 * (1 - flow) * (1 - 0.5 * bypass) + 4 * S.z('oil_noise')[q]
        # Taiwan
        if True:
            pc = np.where(y < P.TAIWAN['late_from'], P.TAIWAN['p_crisis'], P.TAIWAN['p_crisis_late'])
            pc = pc * np.where(auto & ~treaty, P.TAIWAN['no_treaty_post_auto'], 1) * np.where(treaty, P.TAIWAN['treaty'], 1) * np.where(war, 1.3, 1)
            start = (tw != 1) & ~gpwar & (u('tw_crisis') < qprob(pc))
            if keep: drawn[nidx['C40'], q] = start
            L = 2 + np.floor(3 * u('tw_len')); tw[start] = 1; tw_left[start] = L[start]; tw_count += start
            future_slow[q + 1:q + 3, start] += math.log(0.7); concern[start] += 3
            tw_left[tw == 1] -= 1
            endc = (tw == 1) & (tw_left <= 0)
            pw = P.TAIWAN['p_war'] * np.where(maim >= 3, P.TAIWAN['maim3'], 1) * (1 + (P.TAIWAN['A3'] - 1) * rmp['A3'])
            towar = endc & (u('tw_war') < pw)
            tw[endc] = 2; tw[towar] = 3; scare_left[endc & ~towar] = P.TREATY['scare_q']
            newwar = towar
        # MAIM ladder
        up_h = P.MAIM['up_q'] * np.where(theft_left > 0, P.MAIM['theft'], 1) * (1 + (P.MAIM['A2'] - 1) * rmp['A2']) * (1 + (P.MAIM['R60'] - 1) * rmp['R60'])
        up_h = np.where(treaty, up_h * P.MAIM['treaty'], up_h) * auto
        up = u('maim_up') < up_h
        if keep: drawn[nidx['C49'], q] = up
        maim = np.minimum(4, maim + up); down = (~up) & (u('maim_down') < P.MAIM['down_q']); maim = np.maximum(0, maim - down)
        maim = np.where(treaty, np.minimum(maim, 1), maim)
        hit3 = up & (maim == 3); hit4 = up & (maim == 4)
        tau[hit3] -= 0.1; concern[hit3] += 3; scare_left[up & (maim >= 2)] = P.TREATY['scare_q']
        newwar = newwar | (hit3 & (u('maim3_war') < P.MAIM['p_war_rung3'])) | (hit4 & (u('maim4_war') < P.MAIM['p_war_rung4']))
        maim[hit4] = 2; maim_peak = np.maximum(maim_peak, np.where(hit4, 4, maim))
        # base great-power war hazard
        pb = P.GPWAR_BASE[0] * np.where(post & ~treaty, 2, 1)
        newwar |= u('gpwar_base') < qprob(pb)
        newwar &= ~gpwar
        if newwar.any():
            gpwar |= newwar; X['gpwar_start'][q] |= newwar; fail(2, newwar, q, 'great-power war')
            fail(9, newwar & (u('war_nuke') < P.P_NUKE_GIVEN_GPWAR[0]), q, 'war->nuclear')
            fail(8, newwar & (u('war_fin') < 0.6), q, 'war->finance')
            future_slow[q + 1:q + 9, newwar] += math.log(P.SPEED['gp_war']); concern[newwar] += 15
        # treaty, Russia, council, arms control
        h = P.TREATY['base_q'] * (1 + (P.TREATY['A2'] - 1) * rmp['A2']) * np.where(scare_left > 0, P.TREATY['scare'], 1) * np.where(post, P.TREATY['post_SI'], 1)
        h = h * np.where(tw == 1, P.TREATY['tw_crisis'], 1) * np.where(war, P.TREATY['war'], 1) * (1 + (P.TREATY['LDIV'] - 1) * rmp['LDIV'])
        newt = (~treaty) & (~gpwar) & (y >= P.TREATY['start']) & (u('treaty') < h)
        treaty |= newt; treaty_y[newt] = y
        nr = treaty & ~russia & (u('russia') < P.RUSSIA_JOIN_Q[0] * np.where(caps, 1.5, 1)); russia |= nr
        nc = treaty & ~council & (u('council') < P.COUNCIL_Q[0] * np.where(russia, 2, 1)); council |= nc; council_y[nc] = y
        cd = nc & ~dividend & (u('council_div') < P.COUNCIL_DIVIDEND_P[0]); dividend |= cd; div_y[cd] = y
        hc = P.ARMS['caps_q'] * (1 + (P.ARMS['A3'] - 1) * rmp['A3']) * np.where(treaty, P.ARMS['treaty'], 1) * np.where(ukr, P.ARMS['ukr'], 1)
        ncap = ~caps & (u('caps') < hc); caps |= ncap
        if keep: drawn[nidx['C63'], q] = ncap
        nf = caps & treaty & russia & ~formal & (u('formal') < P.ARMS['formal_q']); formal |= nf
        china += np.where(formal, 0, np.where(caps, P.ARMS['china_rate_caps'], P.ARMS['china_rate'])) * P.DT
        # control (gate 1)
        hcn = np.where(expl, P.CONTROL['h_window'], np.where(y >= si + P.EXPLOSION_AFTER_SI[0], P.CONTROL['h_after'], 0))
        hcn = hcn * np.where(treaty, P.CONTROL['treaty'], P.CONTROL['no_treaty']) * (1 + (P.CONTROL['A2'] - 1) * rmp['A2']) * (1 + (P.CONTROL['A5'] - 1) * rmp['A5'])
        hcn = hcn * np.where(expl, 1 + (P.CONTROL['R60'] - 1) * rmp['R60'], 1) * np.where(warned, P.CONTROL['warning'], 1)
        hcn = hcn * np.where(tau >= 2033, P.CONTROL['interp'], 1) * np.where(theft_left > 0, P.CONTROL['theft'], 1) * np.where(maim >= 2, P.CONTROL['maim2'], 1)
        fail(1, u('control') < hcn, q, 'loss of control')
        # dividend
        elig = (y >= 2028) & (post | (disp > 0.5)) & ~dividend
        hd = P.DIVIDEND['base_q'] * np.where(council, P.DIVIDEND['council'], 1) * np.where(concern > 60, P.DIVIDEND['concern'], 1)
        hd = hd * np.where(crash_left > 0, P.DIVIDEND['crash'], 1) * np.where(populist, P.DIVIDEND['populist'], 1)
        nd = elig & (u('dividend') < hd)
        if 'LDIV' in arm and y >= P.DIVIDEND['LDIV_date']: nd |= ~dividend
        dividend |= nd; div_y[nd] = y
        if abs(y - P.GATE4_DIVIDEND_BY) < 1e-9: fail(4, ~dividend, q, 'no dividend by 2035')
        # finance
        tgt = np.where(post2, P.FIN['post_target'], P.FIN['pre_target'])
        capex += P.FIN['relax'] * (tgt - capex); crash_left -= 1
        equity *= np.exp(np.where(post, P.FIN['eq_mu_post'], P.FIN['eq_mu_pre']) + P.FIN['eq_sig'] * S.z('equity')[q])
        # post-quantum
        pq = np.minimum(1, pq + P.DT * (np.where(post, P.PQ['rate_post_SI'], P.PQ['rate']) + P.PQ['A4'] * rmp['A4']))
        # opinion
        disp = np.minimum(1, disp + P.DT * np.where(post, P.DISP['rise_after_SI'], P.DISP['rise_pre']))
        divr = np.where(dividend, np.clip((y - np.nan_to_num(div_y, nan=y)) / P.DIVIDEND['ramp_years'], 0, 1), 0)
        ben = np.clip((tau - 2029) / 10, 0, 1) * (0.7 + 0.3 * council)
        T = P.CONCERN['base'] + P.CONCERN['disp_w'] * disp - P.CONCERN['div_w'] * divr - P.CONCERN['ben_w'] * ben
        concern += P.CONCERN['relax'] * (T - concern) + P.CONCERN['noise'] * S.z('concern_noise')[q]
        concern = np.clip(concern, 10, 95)
        yu = P.YOUTH_U['base'] + P.YOUTH_U['disp'] * disp - P.YOUTH_U['mitig'] * divr + P.YOUTH_U['crash'] * (crash_left > 0) + yu_x
        yu_x *= 0.9
        # build clock
        blk_base = P.BLOCK['base'] * (1 - 0.5 * rmp['LDIV'])
        blocked += P.BLOCK['decay'] * (blk_base - blocked)
        sp = np.where(post, P.SPEED['post_SI'], P.SPEED['pre_SI']) * (1 - P.SPEED['blocked_coef'] * blocked)
        sp = sp * np.where(crash_left > 0, P.SPEED['crash'], 1) * np.where(war, P.SPEED['war_gulf'], 1) * np.where(mor_left > 0, P.SPEED['moratorium'], 1)
        sp = sp * np.exp(future_slow[q]) * (1 + boost)
        mor_left -= 1; theft_left -= 1; scare_left -= 1; hot_left -= 1
        tau = tau + P.DT * sp
        # industry, climate
        rate = np.where(tau >= P.INDUSTRY['robots_tau'], P.INDUSTRY['si'] * P.INDUSTRY['newfrac_post'], P.INDUSTRY['nat'] * P.INDUSTRY['newfrac_pre'])
        ind_share += P.DT * rate * sp * (1 - ind_share)
        el = world_tw(tau); clean = interp_path(P.CLEAN_PATH, tau, log=False); ev = interp_path(P.EV_PATH, tau, log=False)
        Cc = P.CLIMATE; yr = y - 2026
        power = Cc['power0'] * el * (1 - clean) / (3.5 * (1 - Cc['clean0'])) * 0.99 ** yr
        ind = Cc['ind0'] * 1.015 ** yr * (1 - 0.9 * ind_share)
        trans = Cc['transport0'] * 1.01 ** yr * (1 - 0.9 * ev)
        other = Cc['other0'] * 0.985 ** yr * (1 - 0.5 * np.clip((tau - 2030) / 12, 0, 1))
        land = np.maximum(1.5, Cc['land0'] - 0.12 * yr)
        cdr = interp_path(P.CDR_PATH, tau) * np.where(treaty, 1.0, P.CDR_NO_TREATY[0])
        emis = power + ind + trans + other + land - cdr
        ppm += P.DT * (emis / Cc['gt_per_ppm'] - Cc['sink'] * (ppm - 280))
        # medicine (DERIVED from run 1)
        M = P.MED; fund = M['fund_no_div'] + (1 - M['fund_no_div']) * np.maximum(divr, council) - gs_hit
        clk = 0.4 * tau + 0.6 * (y + 0.25)   # clinical follow-up is mostly uncompressible (run 1): medicine runs on a blended clock
        r = lambda a, b: np.clip((clk - a) / (b - a), 0, 1)
        da = M['overlap'] * (M['delivery'] * fund * r(2028, 2037) + M['cardio'] * r(2030, 2040) + M['infect'] * r(2028, 2036) + M['cancer'] * r(2031, 2040))
        surrogate = surrogate_draw < 0.30 * np.where(H['tau'][min(q, 20)] >= 2031, 1, 0.6) if q >= 20 else np.zeros(n, bool)
        da += np.where(surrogate & (gero_draw < M['p_gero']), M['ageing_extra'] * np.clip((y - 2036) / 4, 0, 1), 0)
        # record
        if keep or True:
            share_blk = blocked * np.maximum(ai_gw(tau + 2) - ai_gw(tau), 1) * 1.5
            arms = np.where(formal, 2, np.where(caps, 1, 0))
            for k, v in dict(mor_active=mor_left > 0, crash_active=crash_left > 0, tau=tau, ai_gw=ai_gw(tau), compute=compute(tau), eng=engineers(tau), elec=el, emis=emis, ppm=ppm, cdr=cdr, pq=pq, maim=maim,
                    concern=concern, yu=yu, blocked_gw=share_blk, capex=capex, equity=equity, oil=oil, flow=flow, china=china, us_dep=us, ru_dep=ru, arms=arms,
                    treaty=treaty, council=council, tw=tw, dividend=dividend, ind_share=ind_share, ft_share=interp_path(P.FT_SHARE, tau, log=False),
                    deaths_averted=da, war=war, si=si, disp=disp).items():
                H[k][q] = v
    # ---------- terminal gates ----------
    fail(5, (H['ai_gw'][Q40] < P.G5_AI_GW) | (H['elec'][Q40] < P.G5_WORLD_TW), Q40, 'build-out short')
    ann = H['emis'][:Q40 + 1].reshape(14, 4, n).mean(1)                    # annual mean net emissions 2027..2040
    peak_year = 2027 + ann.argmax(0)
    fail(6, (peak_year > 2032) | (H['cdr'][Q40] < 1.0), Q40, 'emissions peak late / removal short')
    fail(7, H['concern'][Q40] >= 60, Q40, 'concern >=60 in 2040')
    all9 = ~gfail[:, 1:].any(1)
    res = dict(arm=sorted(arm), n=n, all9=all9, gfail=gfail[:, 1:], gq=gq[:, 1:], gcause=gcause[:, 1:], H=H, si=si, treaty_y=treaty_y, div_y=div_y,
               council_y=council_y, peak_year=peak_year, tw_count=tw_count, maim_peak=maim_peak, ncrash=ncrash, heat_n=heat_n, gpwar=gpwar,
               mor_max=mor_max, russia=russia, gulf_pen=gulf_pen, drawn=drawn, catlog=catlog, fired=fired, X=X, mor_years=mor_years)
    return res

ARMS = {
 'NOACT': [], 'ACT': ['A1','A2','A3','A4','A5'],
 'ACT-A1': ['A2','A3','A4','A5'], 'ACT-A2': ['A1','A3','A4','A5'], 'ACT-A3': ['A1','A2','A4','A5'], 'ACT-A4': ['A1','A2','A3','A5'], 'ACT-A5': ['A1','A2','A3','A4'],
 'ACT+R60': ['A1','A2','A3','A4','A5','R60'], 'NOACT+R60': ['R60'],
 'ACT+LDIV': ['A1','A2','A3','A4','A5','LDIV'], 'NOACT+LDIV': ['LDIV'],
}

def summarise(r):
    g = r['gfail']; n = r['n']; H = r['H']
    pct = lambda a: [float(np.percentile(a, p)) for p in (10, 50, 90)]
    yi = lambda y: int((y - P.START) / P.DT) + 3   # Q4 of year y
    s = dict(arm=r['arm'], n=n, p_all9=float(r['all9'].mean()), gate_fail={i + 1: float(g[:, i].mean()) for i in range(9)},
             p_indep=float(np.prod(1 - g.mean(0))),
             si=pct(r['si']), treaty_by_2030=float((r['treaty_y'] <= 2030.75).mean()), treaty_ever=float((~np.isnan(r['treaty_y'])).mean()),
             treaty_median=float(np.nanmedian(r['treaty_y'])) if (~np.isnan(r['treaty_y'])).any() else None,
             dividend_by_2035=float((r['div_y'] <= 2035).mean()), gpwar=float(r['gpwar'].mean()), tw_any=float((r['tw_count'] > 0).mean()))
    for k in ['tau','ai_gw','elec','emis','ppm','cdr','pq','concern','yu','deaths_averted','ind_share','china','equity','blocked_gw','oil']:
        s[k] = {y: pct(H[k][yi(y)]) for y in (2028, 2030, 2035, 2040)}
    causes = {}
    for i in range(9):
        c = r['gcause'][:, i]; vals, cnt = np.unique(c[c != ''], return_counts=True)
        causes[i + 1] = {str(v): round(int(k) / n, 4) for v, k in sorted(zip(vals, cnt), key=lambda x: -x[1])[:6]}
    s['causes'] = causes
    s['card_freq'] = {c['id']: float(r['fired'][i].mean()) for i, c in enumerate(P.DECK)} if r['fired'] is not None else {}
    return s

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    allsum = {}
    for name, arm in ARMS.items():
        keep = name in ('NOACT', 'ACT')
        r = simulate(arm, keep=keep)
        allsum[name] = summarise(r)
        print(f"{name:12s} all9={allsum[name]['p_all9']:.3f} indep={allsum[name]['p_indep']:.3f} " +
              ' '.join(f"G{k}:{v:.2f}" for k, v in allsum[name]['gate_fail'].items()))
        if keep:
            np.savez_compressed(os.path.join(OUT, f'hist_{name}.npz'), all9=r['all9'], gfail=r['gfail'], gq=r['gq'], gcause=r['gcause'].astype(str),
                si=r['si'], treaty_y=r['treaty_y'], div_y=r['div_y'], council_y=r['council_y'], peak_year=r['peak_year'], tw_count=r['tw_count'],
                maim_peak=r['maim_peak'], ncrash=r['ncrash'], drawn=r['drawn'], catlog=r['catlog'], russia=r['russia'], gulf_pen=r['gulf_pen'],
                mor_max=r['mor_max'], **{'H_' + k: v for k, v in r['H'].items()})
    json.dump(allsum, open(os.path.join(OUT, 'summary.json'), 'w'), indent=1, default=float)
