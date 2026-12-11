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
| A2 | Activity growth (energy services) | 1.4 %/yr today, ramping to 2.4 %/yr by 2032 | IEA Global Energy Review 2025: demand +2.2 % in 2024; the run's electricity grows 4x to 2040 (L91), so the rebound is assumed to lift demand growth by ~1 point |
| A3 | Intensity, today's trend | −0.7 %/yr | Energy Institute Statistical Review 2025: CO2 per unit of energy fell ~0.5-1 %/yr 2015-24 |
| A4 | Switch to clean supply | logistic, midpoint 2038.6, width 1.4 y, removes up to 89 % | the run's build clock reaches robot-built industry (tau 2031.75) in early 2033; the wargame's clean-electricity path reaches 95 % around 2041. **Fitted** (with A2) so CO2 peaks in 2039 (L133) |
| A5 | Land use | 4.35 Gt, −0.2 Gt/yr from 2029, floor 1.5 | GCB 2025; robotic forestry (L127) |
| A6 | Removal | run 4316's own path (0 → 6.77 Gt/yr at the end of 2040) | unchanged: "nearly seven billion tonnes" (L131) holds |
| A7 | Carbon cycle | Joos et al. 2013 impulse response (multi-model mean), driven by GCB emissions 1850-2025, scaled ×0.85 so 2000-2025 matches Mauna Loa, offset to 427.35 ppm (2025 mean) | Joos et al. 2013 ACP; NOAA GML. Lands at 430.4 ppm in Oct 2026 vs 430.0 measured (seasonally adjusted) |
| A8 | Temperature | two-box energy balance: C 8, Cd 100 W yr m⁻² K⁻¹, λ 1.31 (ECS 3 °C), γ 0.9; starts at 1.39 °C (mid-2025) warming 0.027 °C/yr | Geoffroy et al. 2013 J. Climate (structure); IPCC AR6 (ECS 3, F2x 3.93); Forster et al. 2025 ESSD (human-induced 1.36 °C in 2024, 0.27 °C/decade, ERF 2.97 W m⁻²) |
| A9 | Forcings | CO2 5.35 ln(C/278); other GHG + ozone 1.60 W m⁻² (+0.012/yr, −0.25 as fossil methane goes); tropospheric aerosol −0.90 W m⁻² × fossil burning × 0.98ʸ (unmasking as coal and oil fall) | Myhre et al. 1998; Forster et al. 2025 |
| A10 | Stratospheric aerosol (SAI) | the run's level (starts 2034.75, full scale end 2037); at full scale the releases cancel the warming tendency (temperature held) | wargame params.SAI; L129 "enough to stop the rise in temperature" |

## Key numbers (built: path A)
| | |
|---|---|
| Gross emissions | 43.3 (2025) → 45.0 (2030) → **peak 45.6 Gt in 2032-33** (plateau ~45 from 2030 to 2034) → 43.7 (2035) → 21.9 (2039) → 16.1 (2040) |
| End of 2040 | gross 13.9, removal 6.8, **net 7.1 Gt/yr** (≈ a sixth of 2025's 43.35) |
| Year 2040 (calendar) | gross 16.1, net 10.2 |
| CO2 | 438 (2030), 450 (2035), **peak 455.7 ppm in 2039 (Q1)**, 454.5 at the end of 2040 |
| Temperature, end of 2040 | **1.88 °C without SAI**, **1.70 °C with SAI** (held from ~2037); without the aerosol unmasking it would be 1.71 / 1.66 |
| SAI forcing | −0.72 W m⁻² at the end of 2040 (Pinatubo peaked near −3 W m⁻² for a few months) |

**Conflict with L133 (locked):** the script says CO2 peaks "at around four hundred and fifty parts per million in 2039". With a
realistic carbon cycle, any path that rises into the 2030s peaks at ≈ 455-457 ppm: v1's 448.5 came from a first-order sink that
keeps absorbing as if emissions never fell. Path A keeps the **year 2039** and ≈ 456 ppm ("around 450" holds only loosely). The P6
Mauna Loa chart shows the run's own value (455.7) in the caption, "450" big on screen as narrated.
**Alternative B (gentler fall, documented, not built):** same rise, switch midpoint 2039.5 / width 1.8 / 86 %: net 15.0 Gt at the end
of 2040, CO2 peak 457 ppm in 2040. Needs L133 re-recorded ("…around four hundred and fifty-five… in 2040"). Path A's fall (−32 Gt in
seven years) is steep; B is the more conservative world if Geoff prefers it.

## L123 replacement for the last three sentences (draft; script not edited)
> In the simulation, emissions keep rising for several years, as cheap energy, new data centres and new factories pull demand up.
> They level off around 2033 and then fall fast, as clean power from robot-built factories takes over.
> By the end of 2040, net emissions have fallen to about a sixth of what we emit now.

Optional with the tonnage (adds a sentence): "…By the end of 2040, net emissions are down to about seven billion tonnes a year. That
is about a sixth of what we emit now." (Caution: L131 then says "nearly seven billion tonnes" removed, the same number twice.)
For path B: "…have fallen to about fifteen billion tonnes a year, about a third of what we emit now."

## Other places that use these numbers
| Where | Uses | Status |
|---|---|---|
| P6-003b/018 Emissions (`p6/Charts.tsx`) | net, removal | rebuilt on v2 |
| P6-024 Ppm over Mauna Loa (`p6/Charts.tsx`) | ppm, peak | reads v2 (peak 455.7 in 2039; join offset now ~0.4 ppm) |
| P6-016 cooling chart (`p6/Code.tsx`) | temp_sim (with/without SAI) | rebuilt on v2 |
| P7-022 Co2 (`p7/Space.tsx`, P7 agent) | `p7/data/climate.json` sim ppm | data patched to v2; its label "simulation: peak at the end of 2040" and the arrow from a hard-coded 450 should read the data (peak 2039, 454.5 at the end of 2040) |
| L133 (script) | 450 ppm in 2039 | see conflict above |
| L131 | removal ~7 Gt by 2040 | unchanged |
| L91/L93 (P4) | 17 TW by 2040; dirty early build-out | consistent (v2's rise is that build-out) |
| `motion/src/data/wg4.json` emis/ppm bands | wargame bands (v1) | used only by `charts/ChartKit.tsx` style sheets, not in the film |
| `data/wargame/v5/data/film_numbers.csv`, `docs/wargame_review/V5_RESULTS.md` | wargame's own net 2040 / ppm peak | wargame outputs, unchanged; v2 would fail the wargame's own test 6 ("peak after 2032") if fed back |
