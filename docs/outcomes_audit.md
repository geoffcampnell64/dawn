# Outcomes audit: what the film says about odds vs what the simulation measures (10 Dec 2026)

Sources: script/parts, wargame_round4_all_series.js (extracted), design_odds.md, plan_chart_audit.md, SimGrid (commit b94167a, `motion/src/charts/SimGrid.tsx`, now `sectionB/SimRuns.tsx`).

## 1. Every outcome claim in the film

| Line | Claim | Source | Number |
|---|---|---|---|
| L1 | Researchers who studied it longest: chance of "going badly wrong" ≈ coin flip | External, **unsourced in repo** | ~50% bad |
| L21 | ~4,000 runs, "different policy choices"; "the ones that don't" | Sim | 4,000 per arm; 3,299 not-good (82.5%) |
| L35 | Lab leaders' disaster estimates 1-in-10 to 1-in-4 | External, unsourced | 10-25% bad |
| L41 | Racing runs "failed at this point nearly half the time" | Sim, NOACT gate 1 | 45.2% (39.3% strict loss of control + 5.9% warning-shot) |
| L135 | Bad runs "mostly failed during the takeoff, when racing labs handed control" | Sim | **Not supported** (see 2) |

P1-024 v01 labels 3,299 dots "don't": against L1 that reads as 82% go badly. This is the core of the confusion.

## 2. What the simulation measures vs what the narration implies

- **Two arms, 4,000 runs each, same seeds:** ACT (the Pact) and NOACT (racing). Other policies exist only as variants and sensitivity runs.
- **Nine pass/fail tests to 2040.** "Good" = all nine passed: ACT **701 (17.5%)**, NOACT **263 (6.6%)** (ACT 12.4-19.9% across sensitivities).
- **The tests mix two kinds of failure.**

| Kind | Tests (ACT fail / NOACT fail) |
|---|---|
| Can't be undone | 1 Control 32.0/45.2 · 2 Great-power war 16.6/20.7 · 3 Misuse ≥10k deaths or $1T 10.7/36.1 · 9 Nuclear use 9.8/13.8 · C36 Power seizure 4.6/18.1 |
| Recoverable | 7 Moratorium / public concern 45.5/57.6 · 8 Financial crisis 28.0/30.3 · 4b No dividend by 2035 20.2/25.3 · 6 Climate 4.3/6.6 · 5 Build-out 1.2/1.7 |

- Only per-test rates are stored, not overlaps, so the "can't be undone" share is **32-74%** with action (56% if independent; probably lower, as failures cluster) and ≥45% without (80% if independent).
- The biggest failure in both arms is test 7, not control. No timing is stored, so L41 "at this point" and L135 "during the takeoff" can't be checked; L135's "racing labs" doesn't fit ACT runs.
- The `odds` series (17.8% rising to 100%) is conditional on the typical run's history; the README says ignore it.
- The grid's dots are synthetic: values from the 10/50/90 bands, outcomes assigned at random in the real ratio.

## 3. Gaps vs decisions

**Genuine data gaps (Geoff exports from the sim, both arms):**
1. A per-run table (seed, arm, nine pass/fails, cause, first-failure quarter). This closes 2-4.
2. Counts per arm: irreversible / recoverable only / all passed (the blocker).
3. First-failure quarter, to check L41/L135 and time the grid.
4. Optional: each run's 2040 computing power, so the heat is real.
5. Not sim: named, dated estimates for L1 and L35. The only survey on file (data/raw/ESPAI2024_aiimpacts.pdf) gives a **5% median** for extremely bad outcomes, which does not support L1.

**Decisions only (no data needed):** which tests count as "badly wrong"; whether "goes well" means all nine tests passed; whether a moratorium counts as a failure at all; L41 and L135 wording; the grid's colour.

## 4. Recommended framework (one for the whole film)

The film uses three classes everywhere, always with the arm named:

| Class | Rule | ACT (the Pact) | NOACT (racing) |
|---|---|---|---|
| **Goes well** | All nine tests passed | 701 (17.5%) | 263 (6.6%) |
| **Falls short** | No irreversible failure, at least one recoverable test failed | 82.5% minus badly wrong (export) | (export) |
| **Goes badly wrong** | Control lost, great-power war, nuclear use, mass-casualty misuse or AI-enabled seizure | ≥32% (export) | ≥45% (export) |

L1's "coin flip" stays the **researchers'** estimate of *goes badly wrong*: it matches the third class only, never the 82.5%. The sim's echo is the racing arm (≥45% badly wrong); the Pact moves runs into the other two classes. Don't claim a match until export 2 exists.

**Yes/no decisions for Geoff**
1. Use these three classes and names film-wide?
2. "Goes well" = all nine tests passed?
3. Count loss of control, including takeovers "for our own good", as badly wrong?
4. Count warning-shot failures (C35) as badly wrong?
5. Count misuse at ≥10k deaths or $1T as badly wrong (rather than falls short)?
6. Count great-power war without nuclear use as badly wrong?
7. Count a moratorium or high public concern (test 7) as "falls short"?
8. Will you export the per-run table (gap 1) for both arms?
9. Keep L41 "nearly half" (45.2%, which includes warning shots)?
10. Re-record L135 if the timing export doesn't show most failures in the takeoff?
11. Show the racing twin grid in Part Two (L41)?
12. Keep L1's coin flip only with named sources on screen?
13. Keep the original ember heat look for the grid, as an exception to the white-ink rule for computing power?

## 5. How the heat-map grid should show the classes

Keep the liked P1-023 grid: 100×40 ember dots on black (ref DOG12), flickering while the year runs 2027-2040.

- **Decided:** a dot stops flickering when its outcome is fixed: at its first-failure quarter if exported (a visible wave in the takeoff years), else all at 2040, captioned.
  - Goes well: a steady, full glow, no flicker (lit coin face).
  - Falls short: dims to a short low ember dash (coin on edge).
  - Goes badly wrong: goes out and leaves a hollow steel ring (dark coin face).
  - Shape carries the class; no legend needed.
- **Sort** (P1-024): column-major into one linear 0-100% strip: badly wrong left, falls short middle, goes well right; 0/50/100 ticks (50% = L1's coin flip). Typical good run ringed as in v01. Blocks labelled with counts and arm; "don't" replaced by the two named classes.
- **Reuse:** same seeds as the racing twin for L41 (more go out) and L135.
- **Interim, until the export:** two states: 701 steady; 3,299 dim to mist, "not every test passed". No rings, never "don't".
