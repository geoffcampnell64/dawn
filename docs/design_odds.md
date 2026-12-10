# One language for the odds (B4-B5, C11, Part Two racing beat)

## 1. What the simulation actually says
Source: `data/wargame_round4_all_series.js` (`gates`, `n`, `nsucc`). Two paired arms of 4,000 runs on the same seeds: **ACT** (policy package) and **NOACT** (no action: racing). "Goes well" = passes **all nine gates** to 2040.

| Gate (fail rate) | ACT | NOACT | Class |
|---|---|---|---|
| 1 Control through self-improvement (loss of control incl. "for our own good"; warning-shot failures) | 32.0% | **45.2%** | skull |
| 2 No great-power war | 16.6% | 20.7% | skull |
| 3 No catastrophic misuse (≥10k deaths or ≥$1T) | 10.7% | 36.1% | skull |
| 9 No nuclear use | 9.8% | 13.8% | skull |
| 4a AI-enabled power seizure (C36) | 4.6% | 18.1% | skull |
| 4b No dividend or broad access by 2035 | 20.2% | 25.3% | edge |
| 7 No moratorium >2 yrs; US concern <60% in 2040 | 45.5% | 57.6% | edge |
| 8 No systemic financial crisis | 28.0% | 30.3% | edge |
| 6 Emissions peak by 2032, removal ≥1 Gt | 4.3% | 6.6% | edge |
| 5 Build-out reaches target | 1.2% | 1.7% | edge |
| **All nine passed** | **701 (17.5%)** | **263 (6.6%)** | hand |

Three outcome classes, one rule: **skull = can't be undone** (catastrophe, permanent loss of control, seizure of power); **edge = falls short but recoverable** (late dividend, moratorium, crash, climate miss); **hand = all nine passed**.

Only per-gate rates are stored. ACT bounds: skull 32-56% (56% if independent; failures cluster, so lower), edge 26-50%. Of the 701 good seeds, 262 also succeed with no action: the policies add 439.

**How L1 relates.** L1's "around a coin flip" is researchers' estimate of *going badly wrong*: the skull face only. The simulation's comparable number is the skull share (32-56% with action), **not** the 82.5% of runs that are not "good". The B5 grid labels all 3,299 "don't": it reads as "82% go badly", contradicting L1 and L35. Most are edge runs: gate 7 (public concern) alone fails 45.5%.

## 2. Two concepts

**A. Coin states.** Every run is a tiny coin. Hand = face-on, lit (filled ivory disc). Skull = face-on, dark (hollow steel ring). Edge = the coin seen edge-on (short horizontal dash, mist). The P1-004 coin's own three views (edge frames 108-120 exist).

**B. One strip.** A single linear 0-100% axis, stacked skull | edge | hand, reused as the C11 strip, the B5 split and the Part Two tally.

**Critique.** A keeps the liked SimGrid and the coin conceit, no legend; but at 14 px, ring vs disc reads only once sorted into blocks. B is honest and uniform, but a static bar (pattern 4) that drops the liked dots.

**Pick: A, laid out as B.** The grid *is* the strip: sort **column-major**, so each of the 100 columns is 40 runs = 1%, and the grid's x axis is a linear 0-100% scale with the same left and right edges as C11's strip (L = 220, R = 1700 at 1080p, re-centred). Skulls fill from the left (0%), as C11 measures disaster from 0; hand fills from the right; edge sits between.

**Revision 1 (data honesty).** The skull/edge split is not exported, so it must not be guessed. Block until Geoff exports two counts per arm from his sim (runs failing any of gates 1, 2, 3, 9 or C36; and the remainder). Interim: hand (701) plus one undivided mist block, "the rest: not every test passed".

**Revision 2 (coin consistency).** Edge-on must mean "neither", so the C12 coin must not freeze or end on its edge (the plan already cuts ~1.5 s after edge-on, mid-turn: keep it). Gate 3's "≥10k deaths" is below what researchers mean by "badly wrong"; skull for now, Geoff's call. Hand dots stay white ink (machine-work rule), so colour carries computing power and **shape carries outcome**. The v03 render's dots read warm/ember, against `SimRuns.tsx`'s own "white ink, no ember"; check this in the rebuilt "bend" render.

## 3. Build specs

### B4-B5 (SimRuns.tsx: `drawGrid`, `GridTags`, `makeDots`)
- `Dot.ok: boolean` → `cls: 'hand'|'edge'|'skull'` from the exported counts (seeded, rng(41) unchanged). The median ring still lands on the same hand dot.
- `dest`: column-major order. Skull k = 0…, then edge, then hand at the right. Pos = `[GX + floor(k/40)*PITCH, GY + (k%40)*PITCH]`. Keep 100×40.
- Sort on "numbers" as now. On *go well*: hand block stays lit; tag "goes well on every test · 701" over it; the ring lands on *well* as now.
- On *don't*: the others dim to 0.4 and morph. Edge dots shrink their y-radius to a dash (rx 3.4, ry 0.8). Skull dots become rings (stroke 1.2, no fill). Tags under the blocks: "goes badly wrong · n" and "falls short, recoverable · n".
- Hairline 0/50/100% ticks under the grid, mono, `K.mist`, so the axis is literal. Every dot keeps pulsing (always alive). Caption: "simulation, 4,000 runs with the policy package · classes from Geoff's model".

### C11 (OddsStrip.tsx)
- Same x scale as the grid. Lab-leader marks become **hollow rings** (skull grammar), not white squares. The 10-25% band stays.
- 50% tick gets a small half-lit coin glyph ("a coin flip", L1 callback) **only if L1's researchers are sourced on file**; otherwise plain tick.
- Bridge and airliner stay filled dots at ≈0 with sources. No sim number here: the line is about lab leaders.

### Part Two shot 011 (L41 "…raced failed at this point nearly half the time")
- Replace "coin tosses with a tally" with the same grid, re-seeded as the NOACT twins. Caption "the same 4,000 futures, no action: labs and governments race".
- On *failed*: 1,807 dots (45.2%) flip coin-style (disc → dash → ring, 0.4 s each, staggered left to right) into the left block. A grid tick lands at 45%, label "failed control of the takeoff · 1,807 of 4,000". Hold 2 s.

## 4. Narration flags and minimal fixes (writing-guide rules)
1. **L21 "We'll get to the ones that don't."** No script change. The picture fix (three states) removes the false 82% reading.
2. **L41 "nearly half".** Gate 1 in racing runs = 45.2%: OK. But 5.9 points of that are warning-shot (C35) failures; strict loss of control is 39.3%. If Geoff counts only loss of control: "…failed at this point about four times in ten." Same word count; re-record that sentence only.
3. **L1 vs L35.** These are consistent: different groups, and L35 says lab leaders are "among the most optimistic". Keep both.
4. **L21 "with different policy choices".** The 4,000 shown are one arm (ACT); the racing runs are the twin 4,000. Captions must say which; no script change.
5. Do not claim the sim "matches the coin flip" until the skull share is exported.

## 5. Decisions for Geoff
(a) Export skull/edge counts per arm (blocker). (b) Gate 3 and C36 as skull: yes/no. (c) L41 wording per flag 2. (d) Source for L1's "researchers… coin flip", which sets whether the 50% coin glyph is used.
