# Wargame v5: rebuilt model, 10,000 runs per arm, to 2045

v5 is the v4 model (`../v4/`, untouched and still verifying bit for bit) with the director's build-out call, three bug fixes, the film's Pact arm, a horizon to 2045, per-run outcome classes, misuse magnitudes, a per-run labour layer, a planned aerosol pathway and per-run seeds. Results for the film are in `docs/wargame_review/V5_RESULTS.md`.

## Reproduce

Python 3.13, numpy 2.5, scipy 1.18, pandas 3.0 (as v4). From `code/`:

```
python verify.py             # ~1 min: re-simulates all 12 arms from the seed; prints IDENTICAL per arm and REPRODUCES per typical run
python export.py             # ~3 min: writes ../data/ (master seed 20261210, 10,000 runs per arm); resumes if interrupted
python results_v5.py         # classes.csv, film_numbers.csv, medoids.csv, labour_summary.csv, aggregates.json
python sensitivity_v5.py     # ~4 min: sensitivity.csv, stability.csv (second seed 777, 2,000 runs)
python calibrate_build.py    # re-derives the build-out scale (1.0468)
python labour.py             # checks the labour layer against the v4 typical run (123 cubes, 18 M / 757 M robots)
python tables.py             # rewrites ../reference/ from params.py
```

**Per-run seeds.** Every random number is a hash of (run seed, site name, quarter), where run seed = mix(mix(master seed) + run_id) (splitmix64). A run is the same run whatever N is, whatever other runs are simulated with it, and in every arm (common random numbers, as v4). `model.simulate(model.ARMS['Pact'], run_ids=[4316])` reproduces run 4316 alone; `run_seed` is in `outcomes.csv.gz`. v4's streams (one array per site for all runs) are gone, so v5 runs are new draws: v4 run 34 is not v5 run 34.

## Files

```
code/      params.py model.py (changed)  classes.py labour.py outcomes.py export.py results_v5.py sensitivity_v5.py verify.py calibrate_build.py tables.py
data/      outcomes.csv.gz                       one row per run per arm (12 arms x 10,000), gitignored
           parts/outcomes_<ARM>_<k>.csv.gz       the same in chunks of 2,500 (export resumes from these), gitignored
           timeseries_<ARM>_<k>.csv.gz           Pact, ACT, NOACT: wide, one column per series, every quarter 2027Q1-2045Q4, gitignored
           events_<ARM>_<k>.csv.gz               every card and process event; misuse rows carry deaths, damage_tn, triggered_war, gitignored
           classes.csv  sensitivity.csv  stability.csv  film_numbers.csv  medoids.csv  labour_summary.csv  aggregates.json   (small, committed)
reference/ parameters.csv event_deck.csv tests.csv actions.csv action_effects.csv series_units.csv (from params.py)
           v4_medoid_run34_series.csv            the v4 typical run's build path: the recentring target and the robot-clock map
```
`.gitignore` gained `/data/wargame/v5/data/**/*.gz`, `/data/wargame/v5/data/*.gz` and `/data/wargame/v5/data_*/`.

## Changelog v4 -> v5 (every changed or new parameter; tag as in params.py)

| # | Change | Parameter(s) | v4 | v5 | Tag / source |
|---|---|---|---|---|---|
| run | Runs per arm, master seed | `N_RUNS`, `SEED` | 4,000; 20261203 | 10,000; 20261210 | user brief |
| run | Per-run seeds (counter-based hash) | `model.Streams`, `run_seeds` | one stream per site for all runs | one hash per (run, site, quarter) | v4 README section 9.1 |
| 4 | Horizon | `END` | 2041.0 (to 2040 Q4) | 2046.0 (to 2045 Q4) | DECISIONS 9 |
| 4 | Tests judged to | `JUDGE_END` | 2040 Q4 | 2045 Q4; dated targets keep their dates (build-out and removal 2040, emissions peak 2032); concern check moves to 2045 Q4. A 2040 window is also exported | DECISIONS 9 |
| 1 | Build-out recentring: the v4 typical run's build path (run 34, build clock 2037.745 at 2040 Q4, the 75th percentile of v4 ACT runs) becomes the median ACT run | `SPEED['scale']` via `BUILD_RECENTRE['scale']` | 1.0 | **1.0468** (every build speed x1.0468) | DERIVED from Geoff's call; calibrated by `calibrate_build.py` on ACT, 10,000 runs |
| 1 | Alternative reading kept as a sensitivity: round 3's path itself on calendar time is the median | `BUILD_RECENTRE['scale_spine']` | - | 1.3551 (sensitivity only) | DERIVED |
| 1 | Optional extra per-run build spread | `BUILD_SIGMA` | - | 0 (off) | ASSUMED |
| 2a | Bug B1: card-started great-power wars (C07, C19, C37, C48) now set the war state: nuclear roll 25%, finance roll 60%, build x0.3 for 2 y, concern +15, no treaty | `CARD_WAR_CONSEQUENCES` | False (a third of wars had no consequences) | True | R1 B1 |
| 2a | Bug B2: the war's own nuclear roll is exported (`war_nuclear`) | export | label from test 9 cause | own roll | R1 B2 |
| 2b | Dividend counted once: test 4 = power seizure only; the dividend works through public concern (test 7) and moratoria. `no_dividend_by_2035` is still exported | `DIVIDEND_IN_TEST4` | True (implicit) | False | R1 sec. 2 (82% of no-dividend runs also failed test 7) |
| 2c | Moratoria buy safety: while a national moratorium is on, control hazard x0.75 and misuse-card probability x0.85 | `MORATORIUM_SAFETY` | none | control 0.75, misuse 0.85 | ASSUMED (no empirical source; roughly the paused share of frontier compute) |
| 3 | The Pact arm = ACT + LDIV (A1-A5 + the shared-gains compact); the dividend starts in every Pact run at `PACT_DIVIDEND_START`; the LDIV levers ramp in over the 1.5 y before it | `ARMS['Pact']`, `PACT_DIVIDEND_START`, `set_pact_dividend_start()` | LDIV fixed at 2029.5 (not in the film's arm) | parameter, default 2029.5 (2029 Q3, before 2030) | ASSUMED: script L57, L137 "before 2030" |
| 6 | Misuse magnitudes: every misuse draw gets deaths and $ damage. The v4 catastrophe roll is kept, so option A = v4 test 3 | `MISUSE_FAMILY`, `MISUSE_TAIL`, `USD_PER_DEATH_T`, `CYBER`, `NONCAT` | binary | see below | mixed, see below |
| 6 | Bio tail: P(deaths > x / catastrophe) = (x/10k)^-0.62 | `MISUSE_TAIL['bio']` | - | alpha 0.62 | SOURCED Cirillo & Taleb 2020, Nature Physics 16:606 |
| 6 | Terror (non-bio) tail | `MISUSE_TAIL['terror']` | - | alpha 1.4 | SOURCED Clauset, Young & Gleditsch 2007, J Conflict Resolution 51:58 |
| 6 | Mirror life, self-replicator tails | `MISUSE_TAIL['mirror'/'apm']` | - | alpha 0.4 / 0.5 | ASSUMED |
| 6 | Damage of bio/terror events | `USD_PER_DEATH_T` | - | ~$1T per million deaths, lognormal sigma 0.7 | DERIVED from COVID-19 (~15-20M excess deaths, ~$14T); spread ASSUMED |
| 6 | Cyber / grid: damage tail above $1T alpha 1.0; deaths lognormal, median 300 / 3,000, sigma 1.5 | `CYBER` | - | as stated | ASSUMED (fat-tailed cyber losses: Eling & Wirfs 2019; Texas 2021 blackout scale) |
| 6 | Non-catastrophic draws: no deaths 60%, else log-uniform 1-9,999; damage < $1T | `NONCAT` | - | as stated | ASSUMED (reporting only) |
| 6 | Misuse consequences in the model: P(great-power war) 1% after a catastrophe, 5% if >= 1M deaths or >= $10T; concern +3 / +8; scare | `MISUSE_WAR`, `MISUSE_CONCERN` | none | as stated | ASSUMED |
| 6 | Option thresholds (post-processing) | `MISUSE_OPTIONS`, `COLLAPSE_USD_T`, `GOVERNANCE_LOSS`, `PERMANENT` | - | A 10k/$1T; B 1M/$10T; C 100M/$50T; D: war, or >= 50M deaths or $30T (governance), or >= 100M deaths or a catastrophic C31/C39 (permanent) | thresholds A-C from the brief; $50T, 50M/$30T, permanence ASSUMED |
| 9 | Planned SAI under a compact: possible from 2034 with a treaty and no war, 10%/quarter, ramps to full over 3 y; while on, unilateral C52 x0.3; at full scale heat disasters C51 x0.8; a war stops it with p 0.5 (termination shock, fails test 6) | `SAI`, C51/C52 `mult` | unilateral shock only | as stated | ASSUMED; research premise (R2 4.5, L129); Pinatubo ~0.5 C (Hansen et al. 1992) |
| 8 | Labour layer, option B: per run, ramp centred on the run's SI; robots on the run's build clock | `LABOUR`, `labour.py` | one run (medoid) | every run | v4 film layer, ASSUMED |
| 8 | Solar share of electricity = clean share x solar fraction of clean (on build clock) | `SOLAR_FRAC` | none | 0.22 (2026), 0.33, 0.47, 0.55 (2040), 0.57 (2045) | ASSUMED; 2025 anchor SOURCED (Ember: solar 6.9% of 2024 generation, ~9% 2025) |
| - | Test 4 and 7 descriptions | `GATES`, `tables.py` | - | text only | - |

Unchanged: every other v4 parameter, the 65-card deck (except the two SAI multipliers), the arms A1-A5/R60/LDIV, and v4's minor bugs B3-B6 (no outcome effect, kept for comparability).

**Bridge to v4.** With every v5 model change switched off (`sensitivity.csv`, last rows) and the 2040 window under option A, v5 gives ACT 18.1 / 26.8 / 55.1 (went well / fell short / badly wrong) against v4's 17.5 / 27.1 / 55.4. The new seed and seeding scheme move nothing beyond noise.

## Outcome classes (Geoff, 10 Dec)

- **Badly wrong:** loss of control at any time (all routes, including a takeover "for our own good"); great-power war, nuclear or not; nuclear use; an AI-enabled power seizure; misuse above the option's threshold.
- **Fell short:** none of those, but a moratorium over 2 years or concern >= 60 at the end (test 7), a systemic financial crisis (8), build-out short (5), climate (6, including an SAI termination shock), or misuse below the option's threshold that still reached >= 10k deaths or >= $1T.
- **Went well:** everything else. Caught warning shots count for nothing.
- **Misuse options:** A >= 10k deaths or $1T; **B >= 1M deaths or $10T (headline, Geoff 10 Dec)**; C >= 100M deaths or civilisational collapse (>= $50T); D bad only if it triggered a war, a lasting loss of governance, or permanent harm. Under A-C, misuse below the threshold is "fell short" if it reached >= 10k deaths **or >= $1T** (my reading: the v4 catastrophe definition; a $5T cyber attack with few deaths counts like a financial crisis), else not counted.
- **Takeoff window:** [SI - 1 y, SI + 3 y), from automated researchers to three years after superintelligence, using the run's final SI year.

## outcomes.csv.gz: new and changed columns

v4 columns are kept where they still mean the same thing (see `../v4/README.md` section 4). New or changed:

| Column | Meaning |
|---|---|
| `run_seed` | the run's 64-bit seed (unsigned) |
| `t*_pass/first_fail/cause` | judged to 2045 Q4; test 4 = power seizure only |
| `goes_well_all_tests` | all nine tests passed to 2045 (= "went well") |
| `class_A` ... `class_D` | went well / fell short / badly wrong, judged to 2045 Q4, misuse option A-D |
| `class_A_2040` ... `class_D_2040` | the same, judged to 2040 Q4 with the terminal checks at 2040 Q4 (v4 window) |
| `first_bad_q_X`, `first_bad_type_X`, `first_bad_in_takeoff_window_X` | earliest badly-wrong event under option X (to 2045); `_B_2040` versions for the 2040 window |
| `first_failure_q`, `first_failure_type`, `first_failure_in_takeoff_window` | earliest failure of any kind (bad or fell short), option B, to 2045 |
| `loc_any_2045`, `loc_in_takeoff_window_2045`, `loc_any_2040`, `loc_in_takeoff_window_2040` | loss of control any time vs in the takeoff window |
| `misuse_serious_n`, `misuse_max_deaths`, `misuse_max_damage_tn`, `misuse_total_deaths`, `misuse_worst_card` | misuse sizes |
| `misuse_bad_X_q`, `misuse_triggered_war`, `misuse_governance_loss`, `misuse_permanent_harm` | per option, and option D's three tests |
| `great_power_war_route` | `process`, `card Cxx` or `misuse Cxx` |
| `war_nuclear`, `war_non_nuclear` | from the war's own nuclear roll (fixes B2) |
| `no_dividend_by_2035`, `sai_start_q`, `sai_termination_q` | flags |
| `<series>_<year>` for 2030, 2035, 2040, 2045 | build clock, compute, AI power, engineer-equivalents, electricity, net emissions, removal, CO2 (end of Q4) |
| `compute_x_2040_vs_2027Q1`, `co2_ppm_peak` (to 2045), `co2_ppm_peak_to_2040`, `deaths_averted_cum_2027_2045_m`, `concern_2045` | extra snapshots |
| `cubes_<y>` | machine thinking, trillion hours a year, rate at 1 Jan y (end-of-(y-1)Q4 state) |
| `cubes_2030_v4conv`, `cubes_cal2030_total` | v4's convention (2030Q1 state read as 1 Jan, ramp centred 2029.5); calendar-2030 total |
| `thinking_crossover`, `physical_crossover` | year machine thinking passes human thinking work; robot work passes human physical work |
| `robots_m_<y>`, `robot_cubes_<y>` | robot fleet (millions) and robot work at 1 Jan y |
| `solar_share_<y>`, `solar_build_x_2035/2040` | solar share of electricity (end of Q4); annual solar build vs 2027 |

## Labour layer: option B (done) and option A (not done)

**B (v5):** `labour.py` runs the film's layer on every run, after the simulation. Its inputs are the run's SI year (centre of the capability ramp), its engineer-equivalent series (cubes) and its build clock (robots, solar). Nothing feeds back, so classes and odds are unchanged. The v4 typical run through this code gives 123 cubes (v4 convention), 18.3 M robots in 2035 and 757 M in 2040, as the film did.

**A (full feedback) would need:**
1. Robots and solar as state variables in `model.py`, with their own build constraints (actuators, magnets, rare earths C18, factory turnover), instead of a path on the build clock.
2. Feedbacks into the hazards: robot fleet into displacement and concern (and so moratoria and test 7), into the robot-factory mobilisation card C37 and the war hazard, into industry turnover and emissions; solar into the power-sector emissions and the electricity cap on the build clock.
3. SI timing driven by compute (v4 README section 9.6), so that a faster build gives earlier SI and a different control window.
4. New calibration targets for each feedback, which do not exist yet, and a new sensitivity sweep. All classes would move.

## Known limits (beyond v4's)

- The headline judges to 2045 Q4. Hazards after 2040 run at their late-2030s rates; medicine stops improving after 2040; human work is held flat after 2040; round 3's path ends at 2045, and no run's build clock passes it.
- Test 7's concern rule is a knife-edge: with the dividend's weight on concern at 0, almost no run goes well (`sensitivity.csv`). The dividend matters to the outcome almost entirely through this one assumed weight.
- Misuse magnitudes above the catastrophe floor are power laws from historical natural epidemics and terrorism; engineered threats may be fatter-tailed. Options B-D rarely bind (about 1% of Pact runs have a misuse event of 1 M deaths or more).
- The moratorium safety effect and the SAI pathway are ASSUMED; both are small in the results.
- The medoid (typical run) moves with N and seed (R3 section 5). V5_RESULTS gives the medians of the went-well runs next to it.
