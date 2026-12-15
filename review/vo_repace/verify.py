#!/usr/bin/env python3
"""Verify the staged re-pace (vo_staging/<P>/, tools/vo/pace2.py) against the current VO (vo/<P>/), with the audit's own
detectors (review/vo_audit/analysis/common.py: feats2, speech_mask, find_breaths, runs; the s5 short-burst, trailing-breath
and click measures; pace2's pause finder for the pause tables, as s6 used repace_proto's).

Per Part, before (vo/) and after (vo_staging/):
  stutters      before = the audit's stutter/breath-split/mid-name events (vo_suspects.csv); after = splices that cut into
                sound (source level > -45 dB at the cut) + short sound bursts (< 80 ms, > -40 dB) that an edit left stranded
                (a splice within 250 ms after the burst). Bursts with no edit near them are the takes' own (plosive releases).
  trailing      s5 rule (inhalations only: peak <= -34 dB, median <= -38 dB): a breath whose gap to the next sound is > 200 ms and longer than its gap to the previous speech
                (titles, copied unchanged, not counted after). A breath-like sound < 160 ms starting < 45 ms after the word is
                the word's own release (/t/, /s/, /sh/), counted apart as word_final_release.
  pauses        sentence / clause pauses (acoustic, breath included) and the line gaps.
  clicks        sample step (max |x[n]-x[n-1]|) within +-10 ms of every edit, dBFS; s5's whole-file click count.
  room tone     digital-zero runs >= 5 ms inside a line; raw (un-filtered) level step across every splice made in a pause.
  consistency   words.json = per-line words files; every word inside its file; warp(prepace word) = new word.
Film times are film v4 (Dawn_master_20261214_2000) positions of the same word, from the audit's film map (film_v4_map.json).
Usage: python3 review/vo_repace/verify.py [P1 ...]   -> review/vo_repace/metrics.json, exceptions.csv
"""
import csv, json, re, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn')
sys.path.insert(0, str(ROOT / 'review/vo_audit/analysis')); sys.path.insert(0, str(ROOT / 'tools/vo'))
import common as C          # the audit's detectors
import pace2
SR = 44100
HP40 = C.butter(2, 40, 'highpass', fs=SR, output='sos')     # room tone continuity in the audible band (the takes' floor is mostly < 30 Hz drift)
OUT = ROOT / 'review/vo_repace'
FM = json.load(open(ROOT / 'review/vo_repace/film_v4_map.json'))      # from the audit's film map (vo_suspects.csv)
SUS = list(csv.DictReader(open(ROOT / 'review/vo_audit/vo_suspects.csv')))


def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


LS = {P: {l['line']: l['start'] for l in json.load(open(ROOT / 'vo' / P / 'lines.json'))['lines']} for P in pace2.PARTS}


def film(P, lid, tc):
    """film v4 time of current in-line time tc (nearest audit event of the line; else the Part's offset)"""
    r = FM['events'].get(f'{P}/{lid}')
    if not r: return FM['part_offset'][P] + LS[P][lid] + tc
    tt, f = min(r, key=lambda z: abs(z[0] - tc)); return f - tt + tc


def mmss(s): return '' if s is None else f'{int(s // 60)}:{s % 60:04.1f}'


def to_cur(Wn, Wc, t):
    """new in-line time -> current in-line time, through the nearest matched word"""
    pairs = pace2.lcs([pace2.norm(w[0]) for w in Wc], [pace2.norm(w[0]) for w in Wn])
    if not pairs: return t
    i, j = min(pairs, key=lambda q: abs(Wn[q[1]][1] - t) if Wn[q[1]][1] <= t + 0.3 else 99)
    return Wc[i][1] + (t - Wn[j][1])


def stats(x, splices=()):
    """s5 measures on one file + edit-made bursts"""
    F = C.feats2(x.astype(np.float32)); sm0 = C.speech_mask(F); ev, _ = C.find_breaths(x.astype(np.float32), F)
    sm = np.zeros_like(sm0); rr = C.runs(sm0, 1, 1)
    for i, j in rr:
        if j - i >= 8: sm[i:j] = True
    bursts = []
    for i, j in rr:
        if j - i < 8 and F['lev'][i:j].max() > -40:
            nxt = [a for a, b in rr if a >= j and b - a >= 8]
            if nxt and (nxt[0] - j) * 0.01 >= 0.15: bursts.append((float(F['t'][i]), float(F['t'][j - 1])))
    made = [b for b in bursts if any(b[0] - 0.03 <= s <= b[1] + 0.25 for s in splices)]   # candidates; checked against the source
    trail = []
    Et, El = pace2.fine_level(x)
    def inhale(e):   # pace2's rule: word-final /sh/ /s/ /dz/ and aspirated /t/ look breath-like to s5 but are 15-20 dB louder
        m = (Et >= e['t0']) & (Et <= e['t1'])
        return m.any() and El[m].max() <= -34 and float(np.median(El[m])) <= -38
    rel = []
    for e in [e for e in ev if inhale(e)]:
        aft = F['t'][(F['t'] > e['t1']) & sm0]; bef = F['t'][(F['t'] < e['t0']) & sm]   # next sound of any length: a short
        # first syllable ("a-" of "approves") is the onset the breath leads, though s5's 80 ms speech runs skip it
        ga = float(aft[0] - e['t1']) if len(aft) else 9.0; gb = float(e['t0'] - bef[-1]) if len(bef) else 9.0
        if ga > 0.2 and gb < ga:
            if gb < 0.045 and e['t1'] - e['t0'] < 0.16: rel.append((round(e['t0'], 3), round(gb, 3), round(ga, 3)))   # word-final release/fricative
            else: trail.append((round(e['t0'], 3), round(gb, 3), round(ga, 3)))
    d = np.abs(np.diff(x)); env = np.convolve(np.abs(x), np.ones(441) / 441, 'same')
    clicks = int(((d > 0.02) & (env[1:] < 0.01)).sum())
    z = np.abs(x) < 2 ** -20; zr = [(i, j) for i, j in C.runs(z[int(0.02 * SR):-int(0.02 * SR)], int(0.005 * SR), 0)]
    sp = np.where(sm)[0]
    head = float(F['t'][sp[0]] - 0.0125) if len(sp) else 0.0; tail = float(len(x) / SR - F['t'][sp[-1]] - 0.0125) if len(sp) else 0.0
    sp_on = [float(F['t'][i]) - 0.0125 for i, j in C.runs(sm, 1, 0)]
    return dict(F=F, sm=sm, sp_on=sp_on, rel=rel, bursts=bursts, made=made, trail=trail, clicks=clicks, zero_runs=len(zr), head=head, tail=tail)


def pauses(x, W):
    tk = pace2.Take(x); ps, _, _ = pace2.find_pauses(tk, W)
    out = {'sentence': [], 'clause': [], 'none': []}
    for p in ps:
        if p.get('synth'): continue
        out[pace2.punct(W[p['k']][0])].append(p['b'] - p['a'])
    return out


def part(P):
    vo, st = ROOT / 'vo' / P, ROOT / 'vo_staging' / P
    Lc = json.load(open(vo / 'lines.json'))['lines']; Wc = json.load(open(vo / 'words.json'))
    Ln = json.load(open(st / 'lines.json'))['lines']; Wn = json.load(open(st / 'words.json'))
    log = {r['line']: r for r in json.load(open(st / 'pace2_log.json'))['lines']}
    txt = pace2.script_text(ROOT)
    M = {k: dict(before=0, after=0) for k in ['stutter', 'trailing', 'clicks_s5', 'steps_gt_-30', 'zero_runs']}
    P_b = {'sentence': [], 'clause': []}; P_a = {'sentence': [], 'clause': []}
    EX, tone_steps, gaps_b, gaps_a = [], [], [], []
    M['stutter']['before'] = sum(1 for r in SUS if r['part'] == P and r['type'].startswith(('stutter', 'breath split', 'mid-name')))
    M['trailing_audit_before'] = sum(1 for r in SUS if r['part'] == P and r['type'].startswith('trailing breath'))
    M['steps_gt_-30']['before'] = sum(1 for r in SUS if r['part'] == P and re.search(r'sample step (-?\d+) dBFS', r['evidence'])
                                      and int(re.search(r'sample step (-?\d+) dBFS', r['evidence']).group(1)) > -30)
    prev_b = prev_a = None; cons = []
    for lc, ln in zip(Lc, Ln):
        lid = lc['line']; title = txt.get(lid, '').startswith('Part ') or lid in pace2.NO_PACE
        xb = load(vo / lc['file']); xa = load(st / ln['file'])
        sp = log[lid]['splices']
        sb, sa = stats(xb), stats(xa, sp)
        M['trailing']['before'] += len(sb['trail']); M['trailing']['after'] += 0 if title else len(sa['trail'])
        M['clicks_s5']['before'] += sb['clicks']; M['clicks_s5']['after'] += sa['clicks']
        M['zero_runs']['before'] += sb['zero_runs']; M['zero_runs']['after'] += sa['zero_runs']
        def ev(t, typ, det):
            f = film(P, lid, to_cur(Wn[lid], Wc[lid], t)) if Wn.get(lid) and Wc.get(lid) else None
            EX.append(dict(part=P, line=lid, t_new=round(t, 2), part_t_new=round(ln['start'] + t, 2), film_v4=mmss(f), type=typ, detail=det))
        # stutters: a short burst next to an edit counts only if the edit separated it from the speech it ran into in the
        # source take (source gap to the next speech < 150 ms, new gap >= 150 ms); bursts the take already had are natural
        A = np.array(log[lid].get('anchors') or [[0, 0]])
        if sa['made'] and log[lid].get('src'):
            xs = load(ROOT / log[lid]['src']); off = log[lid].get('src_off') or 0.0; ss = stats(xs)
            for b in sa['made']:
                k = [i for i in range(0, len(A) - 1, 2) if A[i][1] - 1e-3 <= b[1] <= A[i + 1][1] + 1e-3]
                if not k: M['stutter']['after'] += 1; ev(b[0], 'stutter: burst in inserted tone', ''); continue
                ts = A[k[0]][0] + (b[1] - A[k[0]][1]) + off
                gs = min([o - ts for o in ss['sp_on'] if o > ts + 0.005], default=9); gn = min([o - b[1] for o in sa['sp_on'] if o > b[1] + 0.005], default=9)
                if gs < 0.15 <= gn:
                    M['stutter']['after'] += 1; ev(b[0], 'stutter: burst split from its word by an edit', f'source gap {int(gs*1000)} ms -> {int(gn*1000)} ms')
                else: M['natural_bursts'] = M.get('natural_bursts', 0) + 1
        # per-splice checks (10 ms level of the output, 200 Hz high-passed: the audit's measure)
        Et, El = pace2.fine_level(xa); hpa = C.sosfilt(pace2._SOS, xa)
        for s in sp:
            i0, i1 = int((s - 0.01) * SR), int((s + 0.01) * SR)
            stp = 20 * np.log10(np.abs(np.diff(xa[max(i0, 0):i1])).max() + 1e-12)
            if stp > -30: M['steps_gt_-30']['after'] += 1; ev(s, 'step > -30 dBFS at edit', f'{stp:.1f} dBFS')
            seg = hpa[max(int((s - 0.005) * SR), 0):int((s + 0.005) * SR)]       # exactly the 10 ms crossfade
            xl = 10 * np.log10((seg ** 2).mean() + 1e-12)
            on = [o for o in sa['sp_on'] if o > s - 0.02]       # next SPEECH onset (breaths excluded), refined on the 10 ms level
            nl = Et[(Et > s) & (El > -45) & (Et >= on[0] - 0.03)] if on else []
            dist = (nl[0] - 0.005) - (s + 0.005) if len(nl) else 9
            if xl > -45 and dist < 0.05:
                M['stutter']['after'] += 1; ev(s, 'stutter: edit in sound right before an onset', f'{xl:.0f} dB, onset {dist*1000:.0f} ms after')
            elif xl > -50: M['edits_in_sound'] = M.get('edits_in_sound', 0) + 1; ev(s, 'edit in low-level sound (dip tier)', f'{xl:.0f} dB at the crossfade')
            elif dist < 0.03: M['edits_near_onset'] = M.get('edits_near_onset', 0) + 1; ev(s, 'edit < 30 ms before an onset (quiet crossfade)', f'{dist*1000:.0f} ms')
        # room tone: every inserted stretch (between original pieces, >= 40 ms) vs the take's own floor (median of its quiet
        # frames), both 40 Hz high-passed (the audible band; the takes' floor is mostly < 30 Hz drift)
        if log[lid].get('src') and len(A) > 2:
            xs = load(ROOT / log[lid]['src']); ys = C.sosfilt(HP40, xs); ya = C.sosfilt(HP40, xa)
            Fs = pace2.feats(xs); busy = (Fs['lev'] >= -50) | Fs['breathy']
            near = np.convolve(busy.astype(float), np.ones(13), 'same') > 0            # within 60 ms of speech or breath
            qf = [(t - 0.0125, t + 0.0125) for t, nb in zip(Fs['t'], near) if not nb]   # pause centres: the take's floor
            fl = [10 * np.log10((ys[int(a * SR):int(b * SR)] ** 2).mean() + 1e-15) for a, b in qf[::3]]
            floor = float(np.median(fl)) if fl else -120
            for i in range(1, len(A) - 2, 2):
                a, b = A[i][1] + 0.015, A[i + 1][1] - 0.015
                if b - a < 0.04: continue
                seg = ya[int(a * SR):int(b * SR)]; segh = C.hp(xa[int(a * SR):int(b * SR)].astype(np.float32))
                if 10 * np.log10((segh.astype(float) ** 2).mean() + 1e-15) > -50: continue      # a moved breath sits there
                lv = 10 * np.log10((seg ** 2).mean() + 1e-15)
                if max(lv, floor) > -70: tone_steps.append(abs(lv - floor))
        for r in log[lid]['pauses']:
            if r.get('tier') and not r['action'].startswith(('kept', 'breath glued to the word before: untouched')): ev(r['t'], f"relaxed edit ({r['tier']})", f"{r['after']} / {r['before']}: {r['action']}")
            if 'untouched' in r['action'] and (r['kind'] == 'sentence' or r['old'] > 0.25):
                ev(r['t'], 'not edited', f"{r['kind']} {r['after']} / {r['before']} {int(r['old']*1000)} ms: {r['action']}")
        M['word_final_release'] = M.get('word_final_release', dict(before=0, after=0))
        M['word_final_release']['before'] += len(sb['rel']); M['word_final_release']['after'] += len(sa['rel'])
        for t0, gb, ga in ([] if title else sa['trail']):
            m = [w for w in Wn.get(lid, []) if w[1] < t0]
            ev(t0, 'trailing breath', f"after '{m[-1][0] if m else '^'}': {int(gb*1000)} ms after speech, {int(ga*1000)} ms before the next")
        if not title and Wn.get(lid):
            pb, pa = pauses(xb, Wc[lid]), pauses(xa, Wn[lid])
            for k in P_b: P_b[k] += pb[k]; P_a[k] += pa[k]
            for v in pa['sentence']:
                if v > 0.95: ev(0, 'sentence pause > 950 ms', f'{int(v*1000)} ms')
        if prev_b is not None:
            gaps_b.append(lc['start'] + sb['head'] - prev_b); gaps_a.append(ln['start'] + sa['head'] - prev_a)
        prev_b = lc['start'] + len(xb) / SR - sb['tail']; prev_a = ln['start'] + len(xa) / SR - sa['tail']
        # consistency
        d = len(xa) / SR
        if abs(d - ln['dur']) > 0.03: cons.append(f'{lid}: dur {ln["dur"]} vs decoded {d:.3f}')
        if Wn.get(lid) and (Wn[lid][-1][2] > ln['dur'] + 0.01 or Wn[lid][0][1] < 0): cons.append(f'{lid}: words outside the file')
        pl = st / (Path(ln['file']).stem + '.words.json')
        if pl.exists() and json.load(open(pl)) != Wn[lid]: cons.append(f'{lid}: per-line words file differs from words.json')
        if any(b[1] < a[1] for a, b in zip(Wn.get(lid, []), Wn.get(lid, [])[1:])): cons.append(f'{lid}: word starts not monotonic')
    # warp consistency: every prepace word maps onto its new word
    warp = np.array(json.load(open(st / 'warp.json'))); pre = {l['line']: l for l in json.load(open(vo / 'prepace/lines.json'))['lines']}
    Wp = json.load(open(vo / 'prepace/words.json')); bad = 0; nw = 0; worst = 0
    for ln in Ln:
        lid = ln['line']
        if lid not in Wp or lid not in pre or not Wn.get(lid): continue
        sp_ = pace2.SOURCES.get((P, lid), {})
        old = Wp[lid]; new = Wn[lid]
        pairs = pace2.lcs([pace2.norm(w[0]) for w in old], [pace2.norm(w[0]) for w in new]) if sp_ else list(zip(range(len(old)), range(len(new))))
        for i, j in pairs:
            nw += 1; e = abs(np.interp(pre[lid]['start'] + old[i][1], warp[:, 0], warp[:, 1]) - (ln['start'] + new[j][1]))
            worst = max(worst, e); bad += e > 0.005
    cons.append(f'warp: {bad} of {nw} word starts off by > 5 ms (worst {worst*1000:.0f} ms)')
    if not (np.all(np.diff(warp[:, 0]) > 0) and np.all(np.diff(warp[:, 1]) >= 0)): cons.append('warp NOT monotonic')
    q = lambda v: dict(n=len(v), median=int(np.median(v) * 1000), p10=int(np.percentile(v, 10) * 1000), p90=int(np.percentile(v, 90) * 1000),
                       max=int(max(v) * 1000), over_900=int(sum(1 for z in v if z > 0.9)), over_1150=int(sum(1 for z in v if z > 1.15))) if v else {}
    shifts = [l2['start'] - l1['start'] for l1, l2 in zip(Lc, Ln)]
    res = dict(part=P, metrics=M, pauses_before={k: q(v) for k, v in P_b.items()}, pauses_after={k: q(v) for k, v in P_a.items()},
               line_gaps_before=q(gaps_b), line_gaps_after=q(gaps_a),
               tone_step_db=dict(n=len(tone_steps), median=round(float(np.median(tone_steps)), 1) if tone_steps else None,
                                 max=round(float(max(tone_steps)), 1) if tone_steps else None, over_6=sum(1 for v in tone_steps if v > 6)),
               max_start_shift=round(max(shifts, key=abs), 3), end_before=round(Lc[-1]['start'] + Lc[-1]['dur'], 2),
               end_after=round(Ln[-1]['start'] + Ln[-1]['dur'], 2), consistency=cons)
    return res, EX


if __name__ == '__main__':
    ps = [a for a in sys.argv[1:] if re.fullmatch(r'P[1-7]', a)] or pace2.PARTS
    mpath = OUT / 'metrics.json'; allm = json.load(open(mpath)) if mpath.exists() else {}
    epath = OUT / 'exceptions.csv'; allx = [r for r in csv.DictReader(open(epath))] if epath.exists() else []
    for P in ps:
        r, ex = part(P); allm[P] = r; allx = [e for e in allx if e['part'] != P] + ex
        print(json.dumps({k: v for k, v in r.items()}, default=str), flush=True)
    json.dump(allm, open(mpath, 'w'), indent=1)
    allx.sort(key=lambda e: (e['part'], float(e['part_t_new'])))
    with open(epath, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['part', 'line', 't_new', 'part_t_new', 'film_v4', 'type', 'detail']); w.writeheader(); w.writerows(allx)
