# Design: the premise, B1-B5 (L19-L21) · "The bend"

One continuous shot from the Part One card to the corridor (B6).
- The two dates land large on their words.
- The typical run's computing power bends upward under them.
- On L21 the same curve runs to 2040 while the axis zooms out, so the stretch that looked steep at the dates flattens to a sliver.
- On "4,000" the curve becomes 4,000 runs, and those runs drop into the approved SimGrid.

**What v03 does (from frames every 0.5 s, 0:00-0:45):**
- The dates sit in 30 px labels on small boxes, and the 2030-36 half of the axis stays empty.
- At 0:22.6 there is a hard cut to a dim ember grid that restarts at "2027", with a lifted #050405 black. Its years replay time the ruler covered.

Times: absolute Part One seconds (current `vo/P1/lines.json` + `words.json`), SECTION-B render time in brackets. `plan_sectionB.md` is ~1.7 s late against this VO.

## Beats

| Time | Word | On screen |
|---|---|---|
| 185.34 (0.0) | "The premise" | Already up: linear axis 2026.5-2032.5 with yearly ticks; a hairline at "Dec 2026 · today"; y axis "AI computing power, × today", 0-6; a small living ink mind at today on ×1. |
| 188.40 (3.1) | "2027" | **2027** (140 px) snaps in over its tick, with "an automated AI researcher" (36 px). The pen sets off: the typical run, dashed, from today. |
| 189.80 (4.5) | "super-" | "superintelligence" and a bracket over 2028-2030. |
| 190.90 (5.6) | "2028" | **2028** (140 px). The pen is at 2028 (×1.6). |
| 192.10-192.96 (6.8-7.6) | "or 2029" | "–29" snaps on to make **2028–29**. The pen reaches 2030 (×5.2) and the curve visibly bends under the bracket. Living ink fills the area under the curve. |
| 193.66-198.36 | "That matches… November 2026" | 5 s hold: dates and bend, alive. |
| 198.90-202.98 (13.6-17.6) | "all put… 2027" | The forecasters' bracket draws under the axis across 2027 (reuse the v03 code). |
| 203.96 (18.6) | "slip" | A dashed mist ghost of the marks and the curve slides 2 years right into the empty space. The main curve stays put. |
| 206.90 (21.6) | "later" | "if the dates slip: much the same, two years later · illustrative". The ghost fades by 208.5. |
| 207.95-211.20 (22.6-25.9) | "From that starting point… to 2040" | The pen resumes. The x window grows to 2040.5 and the y axis zooms out continuously, keeping the pen near 55% height. Grid labels compress and swap (×10, ×100, ×1,000, ×2,000). A readout rides the pen from ×5 to **×1,450**, landing on "2040" (210.85). The 2027-30 stretch flattens into the baseline. Date labels shrink to 64/28 px. |
| 211.20-216.1 | "and ran it…" | Held 4.9 s: "2040 · ×1,450 · a typical run that goes well". |
| 212.47 (27.1) | "4,000" | "4,000 runs". 4,000 white hairlines (α 0.06) draw from today to 2040 in four waves. Their envelope is the real 10-90% band, ×928-×2,298 in 2040. The typical run stays bold and dashed on top; the ink under it dims to 35%. |
| 215.73 (30.4) | "shocks" | Each hairline makes a hold-then-snap kink (4 frames). |
| 216.99-218.2 (31.6-32.9) | "The simulation covers" | Each run's 2040 end flies, staggered, into the 100×40 grid as a dot; hairlines retract, axes fade; title "About four thousand runs". |
| 217.75-233.74 | areas → "don't" | SimRuns as approved: the five areas on their words; "expert forecasts, not simulated" (224.83); the sort (227.89); "go well · 701 of 4,000" (230.77); the ring (231.15); "don't" dims (232.67). Ring held 2.6 s; cut to B6. |

## Numbers on screen

| Shown | Value | Source |
|---|---|---|
| 2027; 2028–29 | premise | script L19 |
| Forecasters: 2027 | **unverified** | plan_sectionB note 1; blocks the bracket only |
| ×1.6 / ×5.2 / ×1,450 (2028/2030/2040) | 1.62 / 5.18 / 1,451.9 | data/wargame_medoid_quarterly.csv, `compute_multiple_vs_2027` |
| Fan ×928-×2,298 (2040) | compute s10/s90 ÷ 104,047,536 | wargame_round4_all_series.js (also motion/src/data/wg4.json) |
| 4,000; 701 | `n`, `nsucc` | all_series.js |

Caption: "simulation (round 4): typical good run, 104 million → 151 billion H100-equivalents, start 2027 → 2040; spread = 10-90% of 4,000 runs; single lines illustrative (per-run traces not stored)". "× today" uses the 2027 Q1 base, one month after the marker. The typical run's superintelligence arrives at 2029.5 (medoid), inside the bracket.

The slip ghost stays labelled illustrative. The simulation's "SI slow (median 2031)" test supports it: 17.2% good runs against 17.4% (`sens`). Machine thinking hours stay out of this shot; they are the B8-B9 payoff.

## Motion and colour

- **Machine = inks.** Under the curve, the living ink web (kit `drawLive`; a bold relay hops along the curve each epoch), alive in every hold.
- **Simulation dashed from today.** The typical run is white, 4 px, dash 12/8.
- **Neutral elements** (axes, dates, brackets) are steel-light hairlines with white type. No ember: nothing here is human work.
- **Grid dots move from ember to white ink**, with size and brightness carrying compute. The approved grid used ember for a machine quantity. *Geoff to confirm.*
- True black, no glow. A slow push (+4%) toward the pen. Zooms go outward only.
- **In from the card.** The first frame already holds the axis. With the "Descent" card-out, the Earth's limb lands on the axis hairline; otherwise a 12-frame dissolve. Never black.
- **Out to B6.** The ring holds, then a cut to the corridor. Optional: the grid dissolves into the rack LEDs (`leds.json`).

## Build spec

- **New `sectionB/Premise.tsx`**: one Sequence, `lineStart('L19')` to `lineStart('L23')`, replacing `Ruler` and `SimRuns` in `B_SHOTS`.
- **Reuse:**
  - `kit.tsx`: `cue`, `useT`, `useCanvas`, `makeLive`/`drawLive`, `Caption`, easings.
  - `ChartKit`: `Svg`, `Tag`, `Title`, `K`.
  - `Ruler.tsx`: the forecaster bracket.
  - `SimRuns.tsx`: `ratio()`, the dots (`rng(41)`, so the ring lands on the same dot), sort, ring and dim. Refactor these into `drawGrid(ctx, T, dots, morph)`.
- **Data:** `wg4.json` `compute` (s10/s50/s90/medoid, quarterly) is already present. Base = `medoid[0]`.
- **Scales**, as functions of T:
  - Pen year: 2027@188.40, 2028@190.90, 2030@192.96, hold, 2040@211.20.
  - `x1`: 2032.5 to 2040.5 over 207.95-211.2.
  - `yMax = max(6, pen value / 0.55)`.
  - Grid labels: 1-2-5 steps, fading over 0.3 s.
- **Ink web:** normalized data space (u = year, v = fraction of curve height), mapped each frame so it compresses with the zoom (A11 note).
- **Fan:** 57-point polylines, one batched path per wave, with a quantile jitter on "shocks". **Morph:** each endpoint eases to `pos(dest)`, staggered 0.004 × index.
- **Canvas 2D only, no three.js.**
- **CPU:** 1,162 frames at about 80 ms, and about 200 ms during the fan (≈230k segments). SECTION-B v03 rendered 126 s in 23 min, so expect B1-B5 to take 10-12 min on an idle machine. Test stills at 192.96, 211.5 and 214.0 first, then the 211-219 s clip.

## How it was chosen

Geoff's patterns found four problems in A's first pass, all fixed:
- It stopped at ×5 → continue the same curve to 2040 with outward zooms.
- The 10 s forecaster hold could go static → living web, relay and bracket.
- The grid was ember → ink.
- The 3 s run had no held payoff → a 4.9 s hold.

First-time viewer: "× what?" is answered by "× today" and the caption; "4,000 lines are noise" by the bold typical run on top.

**Runner-up, B, "Year blocks."** Fourteen year columns, each a block of living ink whose area is that year's compute (unit = 2027), would stand under the big dates. The camera pulls back as 2040 reaches 1,452 units, then each block splits into slivers that fall into the grid. Vivid and MINDS-native, but it lost:
- It is B9's Powers-of-Ten unit count two minutes early, which spends that payoff.
- Area reads worse than height.
- The pull-back shrinks the dates exactly when they must be unambiguous.
