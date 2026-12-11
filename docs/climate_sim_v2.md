# Film climate simulation v2 (Review 5, N65/N66) — 11 Dec 2026

Code: `tools/climate/sim_v2.py` (`--write` → `data/climate_sim_v2.csv`, patches `motion/src/p6/data/climate.json` `sim` + `temp_sim`,
`motion/src/p7/data/climate.json` `sim`). `motion/scripts/build-data.mjs` no longer patches these keys (a rebuild cannot undo v2).
v1 (wargame run 4316's own `emis`/`ppm`) stays in `data/wargame_medoid_quarterly.csv`.

## Why
Geoff: the simulated line did not start at the end of the measured line (v1 started 2027 Q1 at 42.2 vs 43.35 measured for 2025),
dipped, then flattened at once. v2 starts exactly on the 2025 measurement and follows the shape Geoff asked for: gross emissions keep
rising for the first years (Jevons-style rebound: cheap energy, AI data centres, new factories), level off in the early-to-mid 2030s,
then fall as clean supply built by robot-built industry takes over.

## Model (a layer on the wargame film run, Pact run 4316; no feedback into the odds)
| # | Piece | Value | Source / basis |
|---|---|---|---|
| A1 | Start | 43.35 Gt CO2 in 2025 (fossil 39.0 + land use 4.35), placed at mid-2025 | Global Carbon Budget 2025 (Friedlingstein et al., ESSD) via OWID |
| A2 | Activity growth (energy services) | 1.4 %/yr today, ramping to 2.46 %/yr by 2032 | IEA Global Energy Review 2025: demand +2.2 % in 2024; the run's electricity grows 4x to 2040 (L91), so the rebound is assumed to lift demand growth by ~1 point |
| A3 | Intensity, today's trend | −0.7 %/yr | Energy Institute Statistical Review 2025: CO2 per unit of energy fell ~0.5-1 %/yr 2015-24 |
| A4 | Switch to clean supply | logistic, midpoint 2039.5, width 1.8 y, removes up to 86 % (**path B**, Geoff 11 Dec) | the run's build clock reaches robot-built industry (tau 2031.75) in early 2033; the wargame's clean-electricity path reaches 95 % around 2041. Fitted with A2 so gross emissions rise, level off in the early-to-mid 2030s and net reaches ~15 Gt at the end of 2040 |
| A5 | Land use | 4.35 Gt, −0.2 Gt/yr from 2029, floor 1.5 | GCB 2025; robotic forestry (L127) |
| A6 | Removal | run 4316's own path (0 → 6.77 Gt/yr at the end of 2040) | unchanged: "nearly seven billion tonnes" (L131) holds |
| A7 | Carbon cycle | Joos et al. 2013 impulse response (multi-model mean), driven by GCB emissions 1850-2025, scaled ×0.85 so 2000-2025 matches Mauna Loa, offset to 427.35 ppm (2025 mean) | Joos et al. 2013 ACP; NOAA GML. Lands at 430.4 ppm in Oct 2026 vs 430.0 measured (seasonally adjusted) |
| A8 | Temperature | two-box energy balance: C 8, Cd 100 W yr m⁻² K⁻¹, λ 1.31 (ECS 3 °C), γ 0.9; starts at 1.39 °C (mid-2025) warming 0.027 °C/yr | Geoffroy et al. 2013 J. Climate (structure); IPCC AR6 (ECS 3, F2x 3.93); Forster et al. 2025 ESSD (human-induced 1.36 °C in 2024, 0.27 °C/decade, ERF 2.97 W m⁻²) |
| A9 | Forcings | CO2 5.35 ln(C/278); other GHG + ozone 1.60 W m⁻² (+0.012/yr, −0.25 as fossil methane goes); tropospheric aerosol −0.90 W m⁻² × fossil burning × 0.98ʸ (unmasking as coal and oil fall) | Myhre et al. 1998; Forster et al. 2025 |
| A10 | Stratospheric aerosol (SAI) | the run's level (starts 2034.75, full scale end 2037); at full scale the releases cancel the warming tendency (temperature held) | wargame params.SAI; L129 "enough to stop the rise in temperature" |

## Key numbers (built: path B, chosen by Geoff 11 Dec)
| | |
|---|---|
| Gross emissions | 43.3 (2025) → 44.9 (2030) → **peak 45.4 Gt in 2032-33** (plateau ~45 from 2030 to 2034) → 44.1 (2035) → 29.7 (2039) → 24.3 (2040) |
| End of 2040 | gross 21.8, removal 6.8 ("nearly seven" holds), **net 15.0 Gt/yr** (35 % of 2025's 43.35: about a third) |
| Year 2040 (calendar) | gross 24.3, net 18.4 |
| CO2 | 438 (2030), **peak 457.2 ppm in 2040 (Q2)**, then falls: 457.0 at the end of 2040 (inside the film's window it is only just turning), 451.1 by mid-2045 |
| Temperature, end of 2040 | **1.86 °C without SAI**, **1.70 °C with SAI** (held from ~2037); 2.00 / 1.70 by mid-2045 |
| Range band (p10-p90 of 100 runs: switch midpoint ±0.7 y, rebound 2.0-2.9 %/yr, depth 80-90 %, carbon cycle ±5 %, ECS 2.5-3.6 °C) | net end of 2040 ≈ 11-20 Gt; CO2 at the end of 2040 ≈ 455-459 ppm; written to `data/climate_sim_v2.csv` (`*_p10/_p90`) and `climate.json` `sim_band`/`temp_band` |

Path A (built first, superseded): switch midpoint 2038.6 / width 1.4 / 89 %: net 7.1 Gt at the end of 2040, CO2 peak 455.7 ppm in 2039.

## Wording (drafts; script not edited)
**L123, last three sentences (path B):**
> In the simulation, emissions keep rising for several years, as cheap energy, new data centres and new factories pull demand up.
> They level off around 2033, then fall as clean power from robot-built factories takes over.
> By the end of 2040, net emissions have fallen to about a third of what we emit now.

With the tonnage instead of the last sentence: "By the end of 2040, net emissions are down to about fifteen billion tonnes a year. That is about a third of what we emit now."

**L133, first sentence:**
> In the simulation, together with falling emissions, that's enough for the concentration of carbon dioxide to peak at around four hundred and fifty-five parts per million in 2040, and then start to fall.

(The peak is 457.2; "around four hundred and fifty-five" is the nearer round figure. Inside the chart window, which ends with 2040, the fall is only just visible; it is clear by 2045.)

## Other places that use these numbers
| Where | Uses | Status |
|---|---|---|
| P6-003b/018 Emissions (`p6/Charts.tsx`) | net, removal | rebuilt on v2 |
| P6-024 Ppm over Mauna Loa (`p6/Charts.tsx`) | ppm, peak | reads v2 (peak 455.7 in 2039; join offset now ~0.4 ppm) |
| P6-016 cooling chart (`p6/Code.tsx`) | temp_sim (with/without SAI) | rebuilt on v2 |
| P7-022 Co2 (`p7/Space.tsx`) | `p7/data/climate.json` sim ppm | data patched to v2 path B; label and arrow now read the data ("simulation: peak 457 ppm in 2040"; arrow from the end-2040 value); measured yearly means at mid-year so the dashed line starts on the last measurement |
| L133 (script) | 450 ppm in 2039 | path B: 457 in 2040: redraft above |
| L131 | removal ~7 Gt by 2040 | unchanged |
| L91/L93 (P4) | 17 TW by 2040; dirty early build-out | consistent (v2's rise is that build-out) |
| `motion/src/data/wg4.json` emis/ppm bands | wargame bands (v1) | used only by `charts/ChartKit.tsx` style sheets, not in the film |
| `data/wargame/v5/data/film_numbers.csv`, `docs/wargame_review/V5_RESULTS.md` | wargame's own net 2040 / ppm peak | wargame outputs, unchanged; v2 would fail the wargame's own test 6 ("peak after 2032") if fed back |
