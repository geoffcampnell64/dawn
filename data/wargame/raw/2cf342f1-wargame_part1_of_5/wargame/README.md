# Wargame round 4: full model, per-run data and film figures

**Delivered as five zips** (each under 30 MB) that unzip into the same `wargame/` folder:
- part 1: code, reference tables, `outcomes.csv`, events and ACT time series part 2
- part 2: ACT time series part 1
- part 3: NOACT time series part 1
- part 4: NOACT time series part 2
- part 5: the stored original results (`hist_*.npz`), needed only for `verify.py`

This is the simulation behind *Dawn of the Superintelligence Era*: two arms (ACT = the Pact, NOACT = racing), 4,000 runs each, quarterly from 2027 Q1 to 2040 Q4, nine pass/fail tests per run.

Everything here was regenerated from the original code. `code/verify.py` confirms that the regenerated runs match the stored originals **bit for bit**: every test result, every cause, every series value and every event card, in both arms.

## Contents

```
data/wargame/
  README.md                        this file
  code/
    params.py                      every parameter, each tagged SOURCED / DERIVED / ASSUMED
    model.py                       the simulation (Python, vectorised over runs)
    export.py                      runs the model and writes everything in data/
    verify.py                      checks a fresh run against the stored originals (needs original_results/hist_*.npz)
    tables.py                      writes reference/*.csv from params.py
    recompute_aggregates.py        recomputes every film figure from the CSVs alone
    film_labour_layer.py           the film's cubes, hours, robot fleet and crossovers (NOT wargame output; see section 7)
    analyze.py, records.py, sensitivity.py   original medoid, capability-schedule and sensitivity scripts (see section 9)
    requirements.txt
    original_results/              summary.json, medoid.json, sensitivity.json, run_log.txt, hist_ACT.npz, hist_NOACT.npz
  data/
    outcomes.csv                   one row per run per arm (8,000 rows)
    timeseries_ACT_part1.csv.gz    every series, every quarter, every run (long format), split in two by series
    timeseries_ACT_part2.csv.gz
    timeseries_NOACT_part1.csv.gz
    timeseries_NOACT_part2.csv.gz
    events_ACT.csv.gz              every event card drawn in every run, plus process events
    events_NOACT.csv.gz
  reference/
    parameters.csv                 every parameter value with its source or justification
    event_deck.csv                 the 65 event cards
    tests.csv                      the nine tests: exact rule, when checked, irreversibility
    actions.csv                    the five Pact actions and two extra levers, with phase-in dates
    action_effects.csv             every place an action changes a probability
    series_units.csv               units and meaning of every time series
    aggregates_check.txt           output of recompute_aggregates.py
    film_labour_layer_output.txt   output of film_labour_layer.py
```

## 1. Reproduce

Python 3.13.18, numpy 2.5.3, scipy 1.18.1, pandas 3.0.5 (`pip install -r code/requirements.txt`). Older versions of numpy 2.x should give the same numbers, because the random generator (PCG64 via `default_rng`) is stable. If you get a different result, check the numpy version first.

**The original results, exactly.** From `code/`:

```
python verify.py                  # about 5 s: prints "ACT successes 701 IDENTICAL", "NOACT successes 263 IDENTICAL"
python export.py                  # about 25 s: writes ../data/ (master seed 20261203, 4,000 runs, ACT and NOACT)
python recompute_aggregates.py    # about 7 s: prints every film figure
python film_labour_layer.py       # the cube and robot numbers for the medoid run
python tables.py                  # rewrites ../reference/
```

**A new run.** Pick a different master seed and any number of runs:

```
python export.py --seed 12345 --n 10000 --out ../data_seed12345
python recompute_aggregates.py ../data_seed12345
```

Any arm in `model.ARMS` can be added, for example `--arms ACT NOACT ACT+LDIV ACT+R60 ACT-A2`.

**Running past 2040.** `python export.py --end 2046 --out ../data_2045` runs to 2045 Q4. The 2027–2040 part of every run stays exactly the same, and the nine tests are still judged on 2027–2040 only. Treat the 2041–2045 values as rough:
- the round 3 trajectory the build clock follows ends at 2045;
- medicine stops improving after 2040;
- the event cards keep firing at their late-2030s rates.

### Seeds: there is no per-run seed

The model draws all runs at once. Each random "site" (a card, a process, a noise term) has its own stream, seeded with `[master_seed, crc32(site name)]`, which produces a (quarters × runs) array. A run is identified by `run_id` (0 to N−1) together with `master_seed` and N. Three consequences:
- Run 34 with seed 20261203 and N = 4,000 is always the same run.
- Run 34 with N = 10,000 is a different run. Changing N reshapes every stream.
- ACT run *i* and NOACT run *i* see the same dice: common random numbers. Differences between the arms come only from the Pact. This is why "the NOACT twin of the medoid" means something.

## 2. The model

- **Time step:** one quarter (DT = 0.25 year).
- **Horizon:** 2027 Q1 to 2040 Q4, 56 quarters.
- **Recorded values:** every value is the state at the **end** of its quarter. Rates are annualised: `emis` in 2031Q2 is a rate in Gt per year, not that quarter's total.

**Start state at 2027 Q1** (from `params.py`):

| Area | Starting value |
|---|---|
| Build clock | 2027.0 |
| Share of build-out blocked | 20% |
| US concern | 52% |
| Displacement index | 0.2 |
| Post-quantum migration | 8% |
| Iran war | under way; Hormuz flow at 65% |
| Warheads | China 620; Russia and US deployed 1,550 and 1,770 |
| AI capex / operating cash flow | 0.94 |
| Equity index | 100 |
| Heavy industry on new processes | 3% |
| CO2 | 428 ppm |
| Sabotage ladder | rung 0 |
| Treaty, council, dividend | none |

**Structure.** Each quarter, for every run at once:

1. **Event deck.** Each of 65 cards is drawn with a quarterly probability. That is its annual probability × growth × condition multipliers, converted to a quarter. A drawn card may break tests (with probability × absorbers) and changes state, such as concern, blocked share, slowdowns, scares, theft or crashes.
2. **Processes.**
   - Iran war, Hormuz and oil
   - Taiwan crises
   - the sabotage ladder between AI rivals (rungs 0–4)
   - the background great-power war hazard
   - the US–China compute treaty, Russia joining, the international council and informal or formal arms caps
   - loss of control
   - the citizens' dividend
   - finance
   - post-quantum migration
   - public concern and youth unemployment
3. **Build clock** (`tau`). It advances at a speed of 0.9 before superintelligence and 1.0 after. That speed is cut by:
   - the blocked share
   - crashes (×0.6)
   - an active moratorium (×0.55)
   - great-power war (×0.3)
   - the Iran war (×0.97)

   AI power, compute, engineer-equivalents and world electricity are read off the round 3 good-path trajectory at the run's `tau`.
4. **Industry, climate and medicine.**
   - Industry: the share of heavy industry on new processes.
   - Climate: emissions by sector and carbon removal on `tau` (halved without the treaty), with a one-box CO2 model.
   - Medicine: deaths averted, on a clock blended from 40% `tau` and 60% calendar time.

**What varies per run.** Parameters are fixed; randomness comes from draws:
- superintelligence arrival: lognormal, median 2029.0, clipped to 2027.5–2036;
- the year launch-on-warning transparency arrives (30% never);
- whether a validated ageing measure and a geroprotector arrive;
- every quarterly hazard: cards, Taiwan, sabotage, war, treaty, council, control, dividend and others;
- moratorium length: uniform 1–4 years;
- crash size: uniform 30–45%;
- noise on Hormuz flow, oil, equity and concern.

**The arms.**
- **NOACT:** no actions.
- **ACT:** actions A1–A5, each phased in linearly between the two dates in `reference/actions.csv`, all at full strength by 2029.75.

`reference/action_effects.csv` lists every multiplier an action touches. The largest:
- **A2, compute governance:** treaty hazard ×2.6; loss-of-control hazard ×0.85; sabotage escalation ×0.6; weight theft ×0.35; power-grab success ×0.4.
- **A1, synthesis screening:** P(catastrophe) for the screening-evasion card ×0.15.

The extra levers `R60` (the 60-day rule) and `LDIV` (the shared-gains compact) are separate arms and are **not** part of ACT.

## 3. The nine tests

The exact rules are in `reference/tests.csv`. In the model every failure is permanent. The "irreversible" column is a judgement about the real world, used for `first_irreversible_failure`.

| # | Test | Checked | Irreversible? |
|---|---|---|---|
| 1 | Control kept through recursive self-improvement | every quarter | yes |
| 2 | No great-power war | every quarter | recoverable in principle |
| 3 | No catastrophic misuse (≥10,000 deaths or ≥$1T) | every quarter | yes |
| 4 | No AI-enabled power seizure, and a dividend by 2035 | seizure every quarter; dividend once, at 2035 Q1 | seizure yes; dividend no |
| 5 | Build-out: ≥1,500 GW AI power and ≥9 TW world electricity | 2040 Q4 | no |
| 6 | Emissions peak by 2032, removal ≥1 Gt/yr, no solar-geoengineering shock | geoengineering every quarter; rest at 2040 Q4 | no |
| 7 | No national moratorium over 2 years; US concern <60% in 2040 | moratoria every quarter; concern at 2040 Q4 | no |
| 8 | No systemic financial crisis | every quarter | no |
| 9 | No nuclear use | every quarter | yes |

"Goes well" means all nine pass.

## 4. outcomes.csv: columns

There is one row per (arm, run_id). Quarters are written `2031Q2`, and a blank means it never happened.

| Column | Meaning |
|---|---|
| `run_id`, `master_seed`, `arm` | run identity (see "Seeds") |
| `t1_pass` … `t9_pass` | 1 = passed, 0 = failed |
| `t1_first_fail` … `t9_first_fail` | quarter the test first failed |
| `t1_cause` … `t9_cause` | what failed it first: a card id (see `event_deck.csv`) or a process name (`loss of control`, `great-power war`, `war->nuclear`, `war->finance`, `C13+systemic`, `no dividend by 2035`, `build-out short`, `emissions peak late / removal short`, `concern >=60 in 2040`) |
| `goes_well` | 1 if all nine passed |
| `first_irreversible_failure`, `first_irreversible_q` | the earliest of: loss of control, catastrophic misuse, nuclear use, AI-enabled power seizure |
| `loss_of_control_q`, `loss_of_control_route` | test 1 failure; route is `background hazard` or `warning shot escalated (C35)` |
| `warning_shots_n`, `warning_shot_first_q` | draws of C35 (loss-of-control evaluation failure) |
| `warning_shots_caught_n` | C35 draws that did **not** escalate |
| `warning_shots_uncaught_n` | C35 draws that escalated into loss of control. This is the closest the model has to "uncaught" |
| `misuse_attempts_n`, `misuse_first_attempt_q` | draws of the misuse cards (C20, C21, C26–C31, C33, C39) |
| `misuse_catastrophe_q`, `misuse_catastrophe_card` | first misuse draw that crossed the catastrophe threshold, and the card that first failed test 3 |
| `great_power_war_q`, `great_power_war_route` | test 2 failure, by process (Taiwan, sabotage ladder or base hazard) or by card |
| `war_nuclear`, `war_non_nuclear` | 1 if the great-power war went nuclear, or did not |
| `nuclear_use_q`, `nuclear_use_route` | test 9: a great-power war that went nuclear, or a regional / false-warning card (C07, C43–C46) |
| `taiwan_crises_n`, `maim_peak_rung` | Taiwan quarantines; highest sabotage rung reached |
| `power_seizure_q`, `power_grab_attempts_n` | first successful AI-enabled seizure (C36), recorded even if test 4 had already failed for no dividend; number of attempts |
| `moratorium_first_q`, `moratoria_n`, `moratorium_years_total`, `moratorium_longest_years` | every national moratorium, any length |
| `concern_gt60_first_q`, `concern_gt60_quarters`, `concern_2031Q1`, `concern_2040` | periods of high US concern |
| `crash_first_q`, `crashes_n` | AI equity corrections of 30% or more |
| `financial_crisis_q`, `financial_crisis_cause` | test 8 |
| `si_year` | superintelligence arrival (after any moratorium or crash delays) |
| `treaty_q`, `council_q`, `dividend_start_q` | quarter each started; blank if never |
| `emissions_peak_year` | year with the highest annual-mean net emissions |
| `cards_drawn` | all cards and process events drawn 2027–2040 (a medoid feature) |
| `build_clock_2040` … `post_quantum_share_2040` | 2040 Q4 values. Units are in `series_units.csv`. `deaths_averted_cum_2027_2040_m` is the cumulative total in millions; `co2_ppm_peak` and `co2_ppm_peak_q` give the highest CO2 and when it occurred |

## 5. Time series and events

**`timeseries_<ARM>_part1.csv.gz` and `_part2.csv.gz`** have the columns `run_id, arm, quarter, series, value`, with 33 series × 56 quarters × 4,000 runs per arm. Part 1 holds the first 17 series and part 2 the other 16, in the order of `series_units.csv`. Each file is sorted by series, then quarter, then run. To use one arm whole, read both parts and concatenate them.

Units are in `reference/series_units.csv`. On the items you asked about:
- **Thinking-work and physical-work hours, robot fleet:** the model has none of these series. Its only machine-labour series is `eng`, engineer-equivalents, which is a **level** (how many full-time human engineers' worth of AI work exist at that moment), not hours. The film's hours, cubes and robots come from the separate layer in section 7.
- **Values:** every value is the end-of-quarter state, and rates are annualised. Nothing is a yearly total. To get a yearly total of a rate, average its four quarters. For deaths averted, the cumulative total is the sum of the quarterly values × 0.25.
- **Start-of-year values:** the film reads the `<year>Q1` value as the start-of-year value.

**`events_<ARM>.csv.gz`** has the columns `run_id, arm, quarter, event, broke_test`. It lists every card drawn, plus these process events:
- C40 Taiwan quarantine start
- C49 sabotage step up
- C62 Iran ceasefire
- C63 informal nuclear caps
- `MORATORIUM_START`
- `MARKET_CRASH`
- `GREAT_POWER_WAR_START`

`broke_test` lists the test(s) a card broke when its catastrophe roll succeeded. Card C07 can break tests 2 and 9, so for C07 the field shows both.

## 6. Film figures: how each is computed

`python code/recompute_aggregates.py` prints all of these from the CSVs alone. The output is in `reference/aggregates_check.txt`.

| Film figure | How | Value from the data | Status |
|---|---|---|---|
| 701 of 4,000 (ACT), 263 of 4,000 (NOACT) go well | count of `goes_well` = 1 | 701, 263 | matches |
| 45.5% moratorium or public concern | ACT share with `t7_pass` = 0 | 45.5% | matches |
| 28.0% financial crisis | ACT share with `t8_pass` = 0 | 28.0% | matches |
| 20.2% no dividend by 2035 | ACT share whose **first** test-4 cause is `no dividend by 2035` | 20.2% | matches; note below |
| L41: racing runs failed "at this point nearly half the time" (45.2%) | NOACT share with `t1_pass` = 0 | 45.2% | matches; note below |
| Typical good run | medoid, described below | run_id **34**, seed 20261203, N = 4,000 | matches |
| Odds series | described below | 0.19 (2027 Q4), 0.24 (2029 Q4), 0.47 (2031 Q4), 0.63 (2035 Q4) | matches the original; the film no longer shows odds |
| About 2,000× compute | medoid `compute` 2040Q4 / 2027Q1 | 2,135× | matches |
| 15 TW electricity by 2040 | medoid `world_electricity_tw_2040` | 15.17 TW | matches |
| 450 ppm peak | medoid `co2_ppm_peak` | 450.02 ppm in 2040 Q2 | matches |
| 4.5 Gt removal | medoid `carbon_removal_gt_2040` | 4.57 Gt/yr | **rounds to 4.6**; say "about 4.6" or "four and a half" |
| 37 million deaths averted | medoid `deaths_averted_cum_2027_2040_m` | 36.8 million | matches |
| 120 cube-units of machine thinking by 2030 | film labour layer (section 7) | 123 | matches ("about 120") |
| 108,000 by 2040 | film labour layer | 108,204 | matches |
| Thinking crossover "late 2028" | film labour layer | 2028.80 | matches |
| Physical crossover "around 2041" | film labour layer | 2041.17 (first full year above: 2042) | matches |

Notes on four of these rows:
- **20.2%:** the model records only the first cause of each test. If you count every ACT run with no dividend by 2035, including those already failed by a power seizure, the figure is 20.9%.
- **L41:** 45.2% is loss of control at **any** point from 2027 to 2040. About 72% of those failures fall in the takeoff window, from automated AI researchers (one year before superintelligence) to three years after it. So about 33% of racing runs lost control within that window. If the line means "at this stage", 45.2% overstates it. "Nearly half of racing runs lost control" is accurate.
- **Medoid:** of the 701 ACT runs that go well, the medoid minimises the sum over 16 outcome features of |value − median| / interquartile range. The features are:
  - superintelligence year, treaty year and dividend year;
  - 2040 build clock, log AI power, CO2, removal, concern, deaths-averted rate, industry share and post-quantum share;
  - cards drawn, crashes and Taiwan crises;
  - concern in 2031 Q1;
  - 2040 net emissions.

  Its twin is NOACT run 34, with the same dice and no Pact. That twin fails tests 2, 4, 7 and 9: a great-power war starts in 2031 Q2 and goes nuclear, a power seizure follows in 2031 Q4, and concern is still at 60% or above in 2040.
- **Odds:** at each quarter, this is the share of runs that go on to pass all nine tests, among runs that have not failed any test yet **and** match the medoid's state: treaty yes/no, dividend yes/no, Iran war yes/no, before or after superintelligence. If fewer than 30 runs match, it uses all runs still alive. It drops to 0 once the run itself fails. It is a conditional frequency inside the model, not a forecast.

## 7. The film labour layer (not wargame output)

The cubes, hours, robot fleet and both crossovers were built in the film chat **on top of** the wargame. The only model input is the engineer-equivalents series of the medoid run. `code/film_labour_layer.py` reconstructs that layer from the film chat's script and reproduces every film number above.

Its assumptions, all from the film chat, are listed at the top of the file:
- **AI work:** one engineer-equivalent = 8,760 hours a year, multiplied by a capability ramp r(t) = 1 / (1 + e^(−(t − 2029.5)/0.3)).
- **Human work:** about 8.15 trillion hours a year in 2026 and 9.2 trillion in 2040; 25% thinking work and 75% physical.
- **Robots:** the robot-hours path is fitted to give about 18 million robots in 2035 and about 750 million in 2040.
- **Cubes:** 1 cube = 1 trillion hours a year.

Label this layer on screen as "our scenario" rather than simulation output. Its robot path and its ramp are judgement calls, not model results.

## 8. What you asked for that the model doesn't contain

- **Hostile vs "benevolent" takeover.** Test 1 is a single loss-of-control hazard with no takeover mode. The only split available is the route: background hazard vs an escalated warning shot.
- **Misuse deaths and dollar damage.** Test 3 is binary. The ≥10,000 deaths / ≥$1T threshold is built into each card's catastrophe probability, and no magnitudes are simulated, so you can't set your own thresholds without changing the model (see section 9).
- **Caught vs uncaught warning shots.** The model has one warning-shot card (C35). "Caught" here means drawn without escalating; "uncaught" means it escalated into loss of control.
- **Per-run seeds.** See "Seeds" above.
- **Thinking and physical hours, robot fleet.** See section 7.

## 9. Known simplifications and what I'd change

**Simplifications:**
- **Superintelligence timing is an input** (median 2029), not something the model produces. Build speed doesn't feed back into it, apart from moratoria and crashes delaying it.
- **The build-out isn't modelled bottom-up.** It follows the round 3 good path (its 75th percentile) on a build clock that runs slower or faster. AI power, compute, engineers and electricity therefore move in lockstep within a run.
- **Most hazard rates and absorbers are ASSUMED.** No-action control was calibrated to about a 50% pass rate (round 3 prior). `original_results/sensitivity.json` shows how the headline moves when the weakest of them change. For example, halving the control hazard or raising it by 50% moves ACT between 0.20 and 0.15. The most sensitive assumption tested is the public-concern baseline: setting it to 50 drops ACT to 0.12.
- **Every failure is final, and tests 5–7 are judged on a 2040 Q4 snapshot,** so a run that recovers in 2041 still counts as failed.
- **Misuse, war and power seizure are binary events** with no magnitudes and no recovery dynamics.
- **Institutions are hazard processes, not decisions.** The treaty, council and dividend arrive by chance at each step. The 12 player agents informed the parameters but are not in the code loop; their feedback is the "player-adjusted variant" in `sensitivity.json` (ACT 18.0%, NOACT 7.2%).
- **Engineer-equivalents start at about 320 million in 2027.** This is AI *capacity* read off the round 3 path; the film's capability ramp exists because of it.
- **Simple sub-models:** a one-box carbon model with a constant sink; medicine as a derived ramp from the run 1 synthesis; heavy industry as a two-rate turnover model.
- **Cards are independent** apart from the listed conditions, and a card can repeat unless it is marked once-only.
- **Hard-coded paths:** `analyze.py` (capability schedule) and `records.py` read the research reports and the Technology Atlas from paths in my workspace. They are included so you can see the method, but they won't run unless you supply those inputs. The medoid itself is reproduced from the CSVs by `recompute_aggregates.py`, so you don't need them for the film's numbers.

**What I'd change before re-running:**
1. Give each run its own seed with numpy's `SeedSequence.spawn`, so a run keeps its identity whatever N is.
2. Simulate damage magnitudes for misuse and war, so the thresholds become yours to set.
3. Split loss of control into modes, and model warning shots that go undetected.
4. Bring the labour and robot layer into the model, so the crossovers come from the build-out instead of being fitted beside it.
5. Make institutions respond to state (the treaty after scares and verification, the dividend after displacement) more explicitly, and let some failures recover.
6. Tie superintelligence timing to compute and build speed rather than drawing it independently.
