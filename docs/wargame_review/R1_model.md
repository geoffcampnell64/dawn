# R1: Model audit, wargame v4 (forecasting-model review, 10 Dec 2026)

Scope: v4 code, reference CSVs, original results and `outcomes.csv`, plus my own one-at-a-time runs (n = 2,000, as `sensitivity.py`).

## 1. How the model works

- **State.** About 60 vectors over runs: build clock `tau`, geopolitics (Iran/Hormuz, Taiwan, sabotage rung 0-4, war, treaty/council/caps), opinion (concern, displacement, dividend), finance, climate, plus timers.
- **Time step.** One quarter, 2027Q1-2040Q4. Superintelligence (SI) year is a per-run lognormal draw (median 2029.2, 10-90%: 2028.0-2031.6), not an output. "Automated researchers" start SI - 1 y; the high-risk window runs to SI + 3 y.
- **Event deck.** 65 cards, annual p × growth × condition multipliers → quarterly hazard. A drawn card rolls P(test fails) × absorbers and applies state effects. Cards are independent except via listed conditions.
- **Tests.** Nine pass/fail tests. Every failure is final; tests 5, 6 (partly) and 7 (partly) are a 2040Q4 snapshot. "Goes well" = all nine pass (ACT 17.5%, NOACT 6.6%).
- **Pact levers.** A1-A5 ramp in linearly (full by 2029.75) and only multiply hazards. Per `summary.json` (remove one lever, ACT goes from 17.5% to): A2 compute governance 11.6% (it carries treaty ×2.6, control ×0.85, theft ×0.35, seizure ×0.4); A4 15.2%; A5 15.3%; A1 15.6%; A3 16.8%. LDIV (outside ACT) +6.2 pp; R60 +1.0 pp.

## 2. What drives the outcome shares

ACT goes-well 17.4% at n = 2,000 baseline. Ranked by swing:

| Parameter (tag) | Change | ACT | Source |
|---|---|---|---|
| **Concern weight of the dividend `div_w`** (DERIVED, effectively ASSUMED) | 25 → 15 | **6.6** | my run |
| A2 removed entirely | - | 11.6 | summary |
| Concern baseline (DERIVED) | 45 → 50 | 12.4 | sensitivity.json |
| A2's treaty boost (ASSUMED) | 2.6 → 1.0 | 13.9 | my run |
| Treaty base hazard (ASSUMED) | ×0.5 | 14.3 | sensitivity.json |
| Control hazard (ASSUMED) | ×1.5 / ×0.5 | 14.5 / 19.9 | sensitivity.json |
| Populist moratorium p (ASSUMED) | 0.35 → 0.6 | 14.6 | sensitivity.json |
| Dividend hazard (ASSUMED) | ×0.5 | 14.8 | sensitivity.json |
| Moratorium length (ASSUMED U(1,4)) | U(1,3) | 19.1 | my run |
| Concern weight of displacement (ASSUMED) | 25 → 20 | 19.1 | my run |
| SI timing, Taiwan, war→nuclear, card wars, power-grab success | various | 16.5-18.2 | both |

**Finding.** The headline is governed by public opinion and the dividend more than by control. Test 7 is the largest failure (ACT 45.5%), and it is the most common single failure: 366 of the 1,240 ACT runs that fail exactly one test fail only test 7, against 331 for control. Every run with no dividend by 2040 ends with concern ≥ 60 (100% in both arms). So the dividend is effectively scored twice: 82% of ACT runs that fail test 4 for "no dividend" also fail test 7. SI timing barely matters (17.9% vs 17.2%), because the control window is defined relative to SI.

## 3. Weak or arbitrary assumptions (ASSUMED)

1. **ASSUMED** `CONCERN` weights (base 45, disp_w 25, div_w 25, ben_w 15) and the 60% threshold in test 7. This is the knife-edge above, and `div_w` was never sensitivity-tested.
2. **ASSUMED** The dividend as a pass/fail test (4b): a policy instrument, not an outcome. LDIV forces it in every run at 2029.5.
3. **ASSUMED** Moratoria are pure cost. A moratorium slows the build ×0.55 and fails test 7 if it lasts more than 2 y (2/3 of them do), but it buys no safety: SI and the whole control window just shift later. The model cannot express "a pause that works".
4. **ASSUMED** The control hazard (2.2%/qtr in the window, 0.6% after) is flat in capability and build speed; racing faster does not raise it.
5. **ASSUMED** The treaty is a random hazard (2%/qtr, ×2.6 under A2), yet it is the hub lever (sabotage, Taiwan, control, power grabs, removal). 93% of ACT runs get one.
6. **ASSUMED** A great-power war never ends, blocks the treaty for good, and goes nuclear 25% of the time (process wars only; see B1).
7. **ASSUMED** Systemic finance: 60% of wars cause a systemic financial crisis; C25 classical cryptanalysis breaks test 8 30% of the time.
8. **ASSUMED** C30 (non-bio AI terror): P(≥10k deaths or $1T | attempt) = 3%, while its own source note says "<1% mass casualty". It is the top ACT misuse cause (2.5%).
9. **ASSUMED** R60 raises sabotage escalation ×1.1 and delays SI by a flat 0.35 y. The sign and size are unexplained.

## 4. Bugs and inconsistencies

- **B1 (real).** Card-triggered great-power wars (C07, C19, C37, C48) fail test 2 but never set `gpwar`. So there is no nuclear roll, no 60% finance hit, no ×0.3 slowdown, no +15 concern, and the treaty stays possible. These are a third of ACT wars (5.6% of runs) and are the "war without nukes" by construction. `goes_well` is unaffected, because test 2 has already failed.
- **B2 (label).** `war_non_nuclear` is set when test 9's cause ≠ `war->nuclear`. The war's own nuclear roll is not stored, so 48 ACT and 87 NOACT runs whose test 9 had already failed on a regional card are labelled "non-nuclear war" whatever their roll was.
- **B3-B6 (minor, no outcome effect).** `gulf_pen`'s conditional only fires at 2029.0; `surrogate` at q = 20 reads `H['tau'][20]` before it is written; same-quarter order effects (C15 stress unseen by C13's systemic roll; double crashes share one drop draw); `TAIWAN['crisis_len']` unused. Hazard units mix annual (cards, Taiwan, base war) and quarterly (treaty, sabotage, control, dividend): correct but fragile.
- **Inconsistency.** A failed test changes no state (misuse adds only the card's +2 concern; loss of control nothing), so per-test marginals (45.5%, 28.0%) include behaviour after catastrophe.

## 5. Corner cases for the film's outcome classes

Applying the director's rules ("badly wrong" = tests 1, 2, 3, 9 or a C36 seizure) to `outcomes.csv`: **ACT badly wrong 55.4%, falls short 27.1%, goes well 17.5%. NOACT: 80.1% / 13.4% / 6.6%.** The Pact arm is itself above a coin flip of "badly wrong". The film should know this before L1 and L35 are paired with the simulation.

- **Benevolent takeover.** Not a mode: test 1 is one hazard. Counting all of it as badly wrong (the decision) is consistent; splitting it needs new code.
- **Caught warning shots.** They never fail a test. The 5.9 pp of NOACT test 1 failures attributed to C35 are warning shots that *escalated* into loss of control, not caught ones. So **L41's 45.2% already follows the "caught don't count" rule**; `design_odds.md`'s "about four in ten" fix rests on a misreading. In the model, caught shots *help* control: hazard ×0.75 after one is drawn. 75% of all runs and 74% of goes-well runs contain one. Undetected warning shots are not modelled.
- **Misuse magnitude.** Binary; the threshold is baked into each card's probability, and ≥10k deaths is far below researchers' "badly wrong". Misuse alone adds 5.6 pp (ACT) / 11.6 pp (NOACT) to badly wrong.
- **War without nukes.** ACT 13.9% of runs. A third of these are B1 card wars with no aftermath; process wars are permanent. Counting them as badly wrong adds 7.4 pp (ACT) beyond the other badly-wrong causes, 3.2 pp of it from card wars alone.
- **Moratorium/backlash.** "Not bad" is already true (test 7 = falls short). But 18% of goes-well runs had a moratorium of ≤ 2 y, and test 7 mixes a moratorium rule with what is really a dividend rule (concern).
- **Power-grab attempts** occur in 26% of goes-well ACT runs (all foiled).

## 6. What the nine tests miss

Gradual disempowerment or economic concentration without a "seizure"; surveillance lock-in; information-ecosystem damage (C06/C11 move only concern); cumulative sub-threshold misuse; non-great-power wars; global-South displacement; AI moral status (C38); labour (youth unemployment tracked, never tested); temperature; anything after 2040, where the control hazard keeps running.

## 7. Priorities for v5 (10,000 runs per arm)

v5 at 10k changes every count and the medoid anyway (N reshapes the streams). Keep all **parameter values** so shares move only by sampling noise (±0.4 pp).

1. **Per-run seeds (`SeedSequence.spawn`).** Runs become stable across N. *Changes the medoid and its figures (2,135×, 15.17 TW, 450 ppm, 4.57 Gt, 36.8 M), unavoidable at 10k.*
2. **Export class columns:** the three classes under the director's rules, first-failure quarter, card-war flag, the war's own nuclear roll (fixes B2), test 7 split into moratorium and concern. No number changes. (L135: 72% of loss-of-control failures fall in the takeoff window.)
3. **Misuse magnitudes:** heavy-tailed deaths/$ draws scaled so P(≥10k or ≥$1T) equals today's `cat`. Identical defaults; any threshold becomes settable.
4. **Loss-of-control modes and C35 detection,** as labels only. No number changes.
5. **Fix B1** (card wars set `gpwar`). `goes_well` and the medoid are unchanged. *Moves the test 8 and test 9 marginals (the film's 28.0% finance figure) slightly upward.*
6. **Extend sensitivity** to `div_w`, `disp_w`, the test 7 threshold, moratorium length and C30. Diagnostic only; publish the range.
7. **Sensitivity arms only (do not adopt as baseline):** moratoria with safety benefit, a capability-linked control hazard, C30 at 1%, and the concern rule split from test 7. *Each would change 701 / 45.5% / 20.2% if adopted.*
8. **Defer to v6:** state consequences after failure, wars that end, SI tied to compute. These are structural, and they change the per-test marginals.
