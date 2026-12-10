# R3: Quantitative review of the wargame v4 data (10 Dec 2026)

Source: `data/wargame/v4/data/` (seed 20261203, 4,000 runs per arm). Extra runs for precision only: n = 10,000 and 20,000 (same seed), and seeds 1–3 at n = 4,000, made with `export.py` into the scratchpad. Nothing in the repo was changed apart from this file.

## 1. Three-class outcome map

Rules (Geoff, 10 Dec):
- **Goes badly wrong:**
  - loss of control (test 1; includes "for our own good" takeovers and warning shots that escalated, i.e. uncaught ones);
  - great-power war, nuclear or not (test 2);
  - nuclear use (test 9);
  - an AI-enabled power seizure (`power_seizure_q`);
  - catastrophic misuse (test 3), depending on the variant.
- **Falls short:** no bad event, but at least one counted recoverable test failed. These are moratorium or concern (test 7), financial crisis (8), no dividend by 2035, build-out (5) and climate (6).
- **Goes well:** everything else. In the base case this is exactly the 701 and 263 runs that pass all nine tests.

Caught warning shots never fail a test, so they change nothing. 73% of runs in both arms had at least one.

**Shares, % of runs (well / falls short / badly wrong)**

| Variant | ACT (Pact) | NOACT (racing) |
|---|---|---|
| **Base:** misuse ≥10k deaths/$1T is bad; crisis, late dividend and moratorium are "falls short" | **17.5 / 27.1 / 55.4** | **6.6 / 13.4 / 80.1** |
| Misuse is bad only for bio/pandemic-class cards (C26–29, C31, C33); cyber, terror and APM cards fall short | 17.5 / 30.3 / 52.2 | 6.6 / 16.3 / 77.1 |
| Misuse is never bad | 17.5 / 32.7 / 49.8 | 6.6 / 24.9 / 68.5 |
| Financial crisis not counted (counts as a pass) | 22.8 / 21.8 / 55.4 | 8.6 / 11.3 / 80.1 |
| Late dividend not counted | 19.0 / 25.6 / 55.4 | 7.1 / 12.8 / 80.1 |
| Crisis and late dividend both not counted | 24.7 / 20.0 / 55.4 | 9.4 / 10.5 / 80.1 |
| Bio-only misuse, and crisis and dividend not counted | 24.7 / 23.1 / 52.2 | 9.4 / 13.5 / 77.1 |
| (Info) moratorium or concern (test 7) also not counted | 26.7 / 17.9 / 55.4 | 10.8 / 9.1 / 80.1 |

Bad components, ACT / NOACT runs (overlapping): loss of control 1,281 / 1,807; great-power war 662 / 829 (554 / 683 non-nuclear); misuse 428 / 1,445 (184 / 1,057 bio); nuclear 390 / 550; seizure 203 / 829. The war ruling alone makes 294 ACT runs bad (7.4 points).

The base "falls short" block in ACT is 1,084 runs: test 7 in 758, crisis in 399 and late dividend in 349 (a run can have several).

The misuse choice is the only open choice that moves the badly-wrong share. The crisis and dividend choices move runs between "falls short" and "goes well".

## 2. First-failure timing (L135)

"Takeoff" is taken from the model's own high-hazard window for loss of control, **[SI − 1 y, SI + 3 y)**, which runs from automated researchers to three years after superintelligence. SI is the run's `si_year`, median 2029.2. For each badly-wrong run, the first-failure date is its earliest bad event; the median is 2030.75 in both arms.

**% of badly-wrong runs**

| First bad event... | ACT | NOACT |
|---|---|---|
| in the takeoff window [SI−1, SI+3) | **57.6** | **58.7** |
| before SI | 31.7 | 28.3 |
| before 2030 | 40.4 | 36.9 |
| before 2032 | 61.8 | 60.9 |
| after SI + 3 | 30.8 | 30.8 |
| **is loss of control** | 49.6 | **43.4** |
| is loss of control, inside the window | 37.4 | 34.3 |

In NOACT, the first bad event is misuse in 22%, war in 15%, seizure in 12% and nuclear use in 7% of badly-wrong runs.

**Verdict.**
- "Mostly failed during the takeoff" holds (about 58%), but only with this 4-year window. It fails if takeoff means "before superintelligence" (28–32%).
- "When racing labs handed control to systems nobody could check" is not the majority story. Loss of control is the first bad event in 43% of bad racing runs, and in only 34% is it the first bad event inside the window.
- Suggested line: *"In the simulation, most runs that went badly failed in the takeoff years, and losing control of the systems was the most common way."* All parts are supported in both arms.

## 3. L41 and L1

- **L41 "nearly half":** this is NOACT test 1, which is 45.2% over 2027–2040. That figure includes escalated (uncaught) warning shots, 5.9 points.
  - Inside the takeoff window the figure is 32.6% ("about a third"). Before SI it is 11.4%.
  - "Failed **at this point** nearly half the time" overstates it. Accurate options:
    - "...lost control nearly half the time" (drop "at this point"); or
    - "...failed at this point about a third of the time".
- **L1 "coin flip"** is the researchers' estimate (external). Under Geoff's rules:
  - the racing arm goes badly wrong **80%** of the time (68.5–80% across the misuse variants), well above a coin flip;
  - **the Pact arm is the one near a coin flip, at 55%** (50–55%).
  - The audits' earlier assumption that "the sim's echo of L1 is the racing arm (≥45%)" no longer holds once overlaps are counted. Geoff should see this before any "matches the coin flip" picture.

## 4. Film numbers re-checked

`film_labour_layer.py` and `recompute_aggregates.py` reproduce everything. My independent reads of the medoid (run 34) series agree.

| Film | Data | Status / rate-vs-total note |
|---|---|---|
| Thinking crossover late 2028 | 2028.80 | OK. Labour layer, not simulation output, but L25 says "In the simulation". Label it "our scenario". |
| "By 2030 their **year of thinking** fills ~120 cubes" | 123 = annualised rate at 1 Jan 2030 | **Ambiguous.** The calendar-2030 total is ~390. Also the layer treats `<year>Q1` (an end-of-March state) as 1 Jan. Read as end-of-quarter, the figures are 95 at 2030.0 and a crossover at 2028.89. Say "by the start of 2030 they work at a pace of about 120 cubes a year". |
| 108,000 cubes by 2040 | 108,204 at 1 Jan 2040 | The layer holds 2040 flat (it interpolates Q1 values only). The end-of-2040 rate is 155,000 and the calendar-2039 total is 86,000. "By 2040" means the start of 2040. |
| Physical crossover ~2041 | 2041.17 | Outside the sim horizon. Fitted robot path, human work held flat after 2040. Scenario, not sim. |
| ~2,000× compute | 2,135× (2040Q4 / 2027Q1) | OK. The base is end of Q1 2027, not "today". |
| 15 TW, ~4× now | 15.17 TW end-2040 (average power); 3.88 in 2027Q1, so 3.9× | OK. The calendar-2040 mean is 14.6. |
| 450 ppm peak | 450.02 (2040Q2), 449.93 end | OK. |
| 4.5 Gt removal a year | 4.57 Gt/yr end-2040 rate | Spoken "about four and a half" OK. On screen use 4.6 (end-2040) or 4.1 (calendar-2040 mean), not 4.5. |
| 5.5 M/yr averted at end of 2040 | 5.49 | OK (rate). |
| 37 M averted | 36.8 M cumulative (Σ rate × 0.25) | OK. |
| Net emissions ~25 Gt in 2040; 43 now | 25.1 end-2040 rate (26.6 calendar mean); 42.2 in 2027Q1 | OK if "by the end of 2040". |
| Test 2 ACT 16.6%, test 9 NOACT 13.8% (audits) | 662 and 550 of 4,000 = 16.55% and 13.75% | Rounding only; `aggregates_check.txt` prints 16.5% and 13.7%. |

**Data hygiene.** Both `timeseries_*.csv.gz` files have a stray second header at line 3,808,002 (joined gzip members): chunked reads get mixed dtypes and typed reads crash. The shipped scripts escape by luck of chunk boundaries. Read with `dtype=str` or regenerate.

## 5. Statistical precision and medoid stability

**Binomial SE, in percentage points**

| Share | n = 4,000 | 10,000 | 20,000 |
|---|---|---|---|
| NOACT goes well (6.6%) | 0.39 | 0.25 | 0.18 |
| ACT goes well (17.5%) | 0.60 | 0.38 | 0.27 |
| ACT falls short (27%) | 0.70 | 0.44 | 0.31 |
| L41 45.2% / ACT bad 55.4% | 0.79 | 0.50 | 0.35 |
| NOACT bad (80.1%) | 0.63 | 0.40 | 0.28 |

The Pact effect is estimated more tightly because the two arms share their random numbers (common random numbers):
- **goes well:** +10.9 points, SE 0.50 (0.72 if the arms were independent);
- **badly wrong:** −24.7 points, SE 0.68.

**Replications (ACT well/short/bad; NOACT well/short/bad; NOACT bad in window)**

| Set | ACT | NOACT | NOACT bad in window |
|---|---|---|---|
| Film, n = 4k | 17.5/27.1/55.4 | 6.6/13.4/80.1 | 58.7 |
| n = 10k | 18.2/26.6/55.2 | 6.6/13.4/80.0 | 57.0 |
| n = 20k | 17.4/26.7/55.9 | 6.6/13.6/79.8 | 57.7 |
| Seeds 1/2/3, n = 4k | 18.5–17.9 / 27.6–28.4 / 53.6–54.0 | 6.7–7.2 / 13.8–14.8 / 78.0–79.2 | 56.2–58.0 |

Every share is stable within ~1 point; sampling error is far below model uncertainty (sensitivities move ACT "goes well" 12–20%). 4,000 runs is enough.

**Medoid ("typical good run")**
- In 300 bootstrap resamples, run 34 stays the medoid in 52%, with 8 distinct winners. The score gap to the runner-up is small (2.48 vs 2.70).
- New medoids (n = 10k, 20k, seeds 1–3: runs 8534, 739, 732, 3246, 2615) barely move the outcome figures: 15.2–15.4 TW, 449.5–450.0 ppm, removal 4.57–4.75 Gt/yr, 36.8–38.0 M averted, ~2,100–2,300× compute, treaty 2029–30, dividend 2031–32. Run 34 sits at the low end for deaths (good-run median 37.3 M).
- The labour layer is less stable: thinking crossover 2028.57–2028.84 (still "late 2028"), 2040 cubes 108k–118k, but **2030 cubes 123–271**. That figure sits on the steep part of the ramp, so "about 120" is specific to run 34: treat it as illustrative or say "over a hundred".

Scripts (scratchpad): `classes.py`, `r3_precision.py`, `medoid_nums.py`.
