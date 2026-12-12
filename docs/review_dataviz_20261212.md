# Data-visualisation review: render 0424 (12 Dec 2026)

**Scope.** Every chart, map with data, counter and other quantitative picture in `renders/FILM/Dawn_20261212_0424_720p.mp4` (42:44; the manifest sections sum to 42:41, not ~46 min).
**Method.** I used the `dataviz` skill (form follows job, one axis, recessive chrome, selective direct labels, colour by job, validator, anti-patterns) and the house rules in `docs/02_decisions.md` and `docs/08_chart_list.md`. I worked from the 33 contact sheets in `review/storyboard_0424/` and about 110 single frames pulled at 960 px. At that size a 20 px label (1080p) shows at 10 px, which is a fair stand-in for a phone held sideways. Narration is from the sheets' `.txt` files and `script/parts/`.
**Read-only.** I changed no code. File paths below are relative to `motion/src/`.

Film clock (manifest 0424): OPEN 0:00 · A 0:43 · B 3:26 · C 6:10 · P2A 7:56 · P2B 11:38 · P3A 16:43 · P3B 20:12 · P4 24:46 · P5 29:18 · P6 34:28 · P7 38:44 · end 42:41.

Verdicts:
- **PASS**: ship as is.
- **FIX**: a small, local change.
- **REWORK**: the chart misleads or misses its point, and it needs a redesign or a data or label correction.

---

## 1. Summary

**Top findings (details in §4, the ranked list):**
1. **Four P3B charts have no source on screen.** `p3b/Charts.tsx` puts `<Src>` (an HTML `div`) inside `<Svg>`, so it never renders. This affects Deaths averted, Life expectancy, Very old mice and Where the larger gains are. Frames 23:50, 23:55 and 24:23 confirm the source line is missing.
2. **The SIMULATION tag is applied inconsistently.** It is missing on simulated claims:
   - all of P6 (there is no `SimTag` in `p6/`);
   - most of P5 (only `Plants.tsx` has one);
   - P7 Failures, P7 CO₂ ppm and People's leverage;
   - the P3A drug-trials forecast ("11 of 24").

   It is also put on things that are not simulation. In P3B it sits on expert forecasts (TB, flu, antibiotics) and on illustrations (glucose, outbreak, endometriosis). The film's own key at 4:40 says science and medicine dates are "EXPERT FORECASTS, not simulated", and `p3b/Firsts.tsx` already has that second mark.
3. **The thinking-crossover date disagrees across the film.** Values on screen:
   - Fleet computes **2028.2** and prints it in its source line.
   - The Part cards, the P5 ruler, P7 GapCloses and `sectionA/cubeNumbers.ts` say **"late 2028"** (x = 2028.8).
   - P7 People's leverage says **"2029"**.

   The narration says "in 2028".
4. **Machine work has five different colours**, against the house rule "machine = one cool colour":
   - lime `#D4F000` (METR, AECI, the AI-researcher clock, the thinking-crossover machine line, the P5 "afternoon" bar);
   - mint `#19E3A1` (robots, machine cubes);
   - cyan `#3FA7C9` (P2A, P7);
   - an indigo-to-mint value gradient (robot bars);
   - multicolour "ink" confetti (Claude share, the "design" bar, minerals).

   Lime fails the validator's lightness band in dark mode (L 0.90). Cyan is also reused for non-machine meanings: blood pressure controlled, gene therapy, "healthy years", clean industry.
5. **Subtitle band (y > 880) intrusions.** Affected:
   - Section A charts (METR, AECI, Claude share, the AI-researcher week, the loop) and the CubeZone timeline;
   - the stadium label;
   - Fleet (robot bars' x axis, the lower panel of Two crossovers, the labels in "In the gap");
   - the bottom labels of the P3A drug trials;
   - the P3B heart and stroke labels.
6. **Dotted outlines (house-rule breach):**
   - Fleet's "0–40 million" box (`strokeDasharray="2 4"`);
   - the dotted edges of P7 Co2's drawdown band (`"3 7"`);
   - the P3B life-expectancy "on course" line (`"2 7"`).
7. **The solar panel price chart shows wrong tick labels.** The cut to the electricity chart comes mid-zoom, so at 26:04–26:05 the axis reads $0–$3 while the curve still sits on a ~$20 scale. The title ("1,100× cheaper than 1975") also refers to a year that is no longer on screen.
8. **Deaths averted puts two scales on one panel.** The 80 M bar (its own 0–80 M scale) stands at the same height as the 5.5 M curve, with no break.
9. **P6/P7 CO₂ details:**
   - Two charts share the title "Carbon dioxide put into the air each year" but end 2040 at 15 Gt (net) and 21.8 Gt (gross), unlabelled.
   - The Mauna Loa chart uses the 350 ppm line as its x axis, and data runs below it.
   - Peak "455" on screen against "457.2" in the source.
10. **Text size is below the house minimum.** `theme/tokens.json` sets 28 px at 1080p. Most ticks are 19–20 px, source lines 16–18 px, and several point-carrying labels 20–22 px mono. These include "machines: about 200 by 2030…" in Two crossovers, "37 % · simulation" on the steel meter, "1,732 lost control…" in the labs race, and "188 sites not published" in Hard to hide.

**Tally (118 depictions in the table; the purely illustrative diagrams are listed under it):** PASS 64 · FIX 46 · REWORK 8.

### 1.1 Summary table
Times are film mm:ss at the chart's final state. Sim = whether the SIMULATION tag is shown. ✔ = correct, ✘ = missing where needed, ⚠ = shown where it does not belong, n/a = not applicable.

| # | Film | Chart | File · component | Encodes | Sim | Verdict |
|---|---|---|---|---|---|---|
| 1 | 0:40 (+8:00, 16:44, 24:48, 29:20, 34:32) | Part cards' gap ruler | `type/HeatFrames.tsx`, `p7/Card.tsx` | the two crossovers on a 2026–2040 line | n/a | FIX |
| 2 | 0:52–1:32 | CubeZone 1800→2026 | `sectionA/CubeZone.tsx` | hours of paid work (1 cube = 1 trillion h), thinking share | n/a | FIX |
| 3 | 1:48–1:55 | How long a task AI can finish | `sectionA/Charts.tsx` · `ChartMetr` | METR 50% horizon, CI, fit, extrapolation | n/a | FIX |
| 4 | 2:04–2:07 | Anthropic capability index | `sectionA/Charts.tsx` | AECI points, two slopes, Oct 2025 break | n/a | FIX |
| 5 | 2:17–2:24 | Claude's share of the work | `sectionA/Charts.tsx` · `ChartShare` | % of R&D staff time Claude-led, code share, headcount | n/a | REWORK |
| 6 | 2:32–2:42 | One AI researcher, one week | `sectionA/Charts.tsx` · `ChartWeeks` | 41 h vs 1,675 h (≈42 weeks) | n/a | FIX |
| 7 | 2:48–3:20 | Effective computing power (loop) | `sectionA/FeedbackLoop.tsx` | illustrative halving-interval climb to ×1 M limit | n/a | PASS |
| 8 | 3:32–4:16 | This film is a scenario | `sectionB/Premise.tsx` | premise dates vs AI 2027, AI Impacts, Anthropic economists | n/a | PASS |
| 9 | 4:20–4:26 | AI computing power, 10,000 runs fan | `sectionB/Premise.tsx` | × today compute by outcome; typical run | ✔ | FIX |
| 10 | 4:28–4:44 | Ten thousand runs grid + key | `sectionB/SimRuns.tsx` | one dot per run by outcome; SIMULATED / EXPERT key | ✔ | PASS |
| 11 | 4:56–5:08 | Hall: ≈500 M engineer-equivalents | `sectionB/HallV3.tsx` | AI workforce mid-2027 vs US population | ✔ | PASS |
| 12 | 5:12–5:40 | Cubes 2028→2040 | `sectionA/CubesB8.tsx` | machine thinking hours vs human (voxels) | ✔ | PASS |
| 13 | 6:28 | Robots at work: >5 M | `sectionC/RobotsToday.tsx` | industrial robot stock 2026 | n/a | PASS |
| 14 | 6:32–6:38 | Humanoids shipped in 2026 | `sectionC/ArmLine.tsx` | 60,000 humanoids = a 60,000-seat stadium | n/a | FIX |
| 15 | 6:52 | What a humanoid costs | `sectionC/CostShare.tsx` | joints ≈ half of bill of materials (40–60%) | n/a | PASS |
| 16 | 7:04–7:10 | Robots at work (bars) | `sectionC/Fleet.tsx` | fleet, millions, 2025 measured → 2040 sim | ✔ | FIX |
| 17 | 7:12–7:18 | Physical work / Two crossovers | `sectionC/Fleet.tsx` | people vs machines, thinking and physical, trillion h | ✔ | FIX |
| 18 | 7:20–7:25 | In the gap: one year, 2035 | `sectionC/Fleet.tsx` | 13,450 vs 0.11 trillion h, one axis | ✔ | REWORK |
| 19 | 7:32–7:45 | The odds | `sectionC/OddsStrip.tsx` | named P(doom) ranges vs bridge and airliner | n/a | PASS |
| 20 | 8:04 | 2027 stretch ruler | `p2a/Stretch.tsx` | takeoff window on a timeline | ✔ | PASS |
| 21 | 8:08–8:52 | Generations and drift | `p2a/Takeoff.tsx` | illustrative spacing and drift | n/a | PASS |
| 22 | 9:08–9:14 | Leaked answer 59% / 17% | `p2a/Dec26.tsx` · `Leaked` | 100 tries each, two conditions | n/a | PASS |
| 23 | 9:48–9:55 | Labs and governments race | `p2a/Threads.tsx` | 10,000 run threads; 45% lose control | ✔ | FIX |
| 24 | 11:32–11:37 | Command authority HUD | `p2a/DualUseHumans.tsx` (HUD) | illustrative timer and decision ladder | n/a | PASS |
| 25 | 12:04–12:10 | Pauses / pace dial | `p2b/Gate.tsx` | illustrative | n/a | PASS |
| 26 | 12:12–12:21 | Next training run calendar | `p2b/Dec26.tsx` | ≥6 weeks; 14-day wait (day cells) | n/a | PASS |
| 27 | 12:24–12:36 | How much later the fastest takeoffs arrive | `p2b/Pacing.tsx` | about 3 and about 8 months of delay (month pages) | n/a | PASS |
| 28 | 13:04–13:10 | Hard to hide | `p2b/Map.tsx` | 418 GPU clusters, dot area = chips | n/a | FIX |
| 29 | 13:12–13:15 | A treaty that rests on evidence | `p2b/Map.tsx` | 317 CTBT IMS stations | n/a | PASS |
| 30 | 13:20–13:26 | Sensors both sides build | `p2b/Sensor.tsx` | illustrative kW and °C gauges | n/a | PASS |
| 31 | 13:48–13:58 | About sixty days | `p2b/Testing.tsx` | day cells, 60-day review | n/a | PASS |
| 32 | 14:24–14:58 | Pact globe | `p2b/PactMap.tsx` / `Globe.tsx` | access-for-verification arcs | n/a | PASS |
| 33 | 15:00–15:03 | Before it arrives | `p2b/Ruler.tsx` ('pact') | Pact ≈ none today vs superintelligence 2028–29 | ⚠ | FIX |
| 34 | 15:24–15:31 | While people still have leverage | `p2b/Ruler.tsx` ('laws') | people's vs machines' share of work hours | ✔ | FIX |
| 35 | 15:32–15:58 | A national AI dividend | `p2b/Dividend.tsx` | illustrative step payments | n/a | PASS |
| 36 | 16:08–16:13 | Alaska's dividend | `p2b/Pfd.tsx` | PFD $/person 1982–2026, nominal | n/a | PASS |
| 37 | 16:14–16:18 | A far larger resource | `p2b/Pfd.tsx` | 1 square = fund ($91.9 bn); 636 = world labour income | n/a | PASS |
| 38 | 16:52–16:58 | 2030 thinking work | `p3a/Intro.tsx` | 2 vs ~200 trillion h (cubes) | ✔ | PASS |
| 39 | 17:00–17:38 | Riemann timeline + 17,000,000 lines | `p3a/River.tsx` | 167 years; Lean line counter | n/a | PASS |
| 40 | 17:40–17:58 | The 300 most-studied open problems | `p3a/River.tsx` | threads by year posed; 95 of 300 fall, 32 of top 100 | n/a | FIX |
| 41 | 18:00–18:10 | 12,000 to 35,000 researcher-years | `p3a/Wall.tsx` | 1 figure = 1 career | n/a | PASS |
| 42 | 18:20–18:26 | The property you want | `p3a/Science.tsx` | illustrative absorption edge | n/a | PASS |
| 43 | 19:16–19:48 | Drug candidates in phase II | `p3a/Science.tsx` | 7 of 24 vs 11 of 24 (vials) | ✘ | FIX |
| 44 | 19:52–20:02 | Brain map counters | `p3a/Science.tsx` | sections, cells, cell types | n/a | PASS |
| 45 | 20:16 | Single-dose cure ~2030 | `p3b/P3B.tsx` | forecast label on SEM | n/a | PASS |
| 46 | 20:32–20:35 | Fresno 2018, measured | `p3b/Sorting.tsx` | trap counts, released vs untreated; −95.5% | n/a | PASS |
| 47 | 20:36–20:39 | Where malaria kills today | `p3b/Pushback.tsx` | deaths by country, choropleth | n/a | PASS |
| 48 | 20:40–20:42 | Pushed back, front by front | `p3b/Pushback.tsx` | simulated fronts; % of deaths cleared | ✔ | FIX |
| 49 | 20:44–20:51 | Gene drive | `p3b/GeneDrive.tsx` | carrier share by generation (model + cage data) | n/a | FIX |
| 50 | 20:52–20:58 | Children / every region cleared | `p3b/Pushback.tsx` | 25%, 54% of deaths cleared | ✔ | PASS |
| 51 | 21:04 | A cure for tuberculosis | `p3b/TbFlu.tsx` | 4–6 months vs 1–2 months (dot months) | ⚠ | FIX |
| 52 | 21:06 | Universal flu vaccine | `p3b/TbFlu.tsx` | illustrative virion | ⚠ | FIX |
| 53 | 21:08–21:11 | New classes of antibiotics | `p3b/TbFlu.tsx` | discovery years, today, forecast circles | ⚠ | FIX |
| 54 | 21:16 | 11 million health workers short | `p3b/P3B.tsx` | hero number on footage | n/a | PASS |
| 55 | 21:44–21:49 | Fasting glucose, a year | `p3b/Wearables.tsx` | illustrative trace vs 6.1 mmol/L | ⚠ | FIX |
| 56 | 21:52–21:58 | Sensors that read the sewage | `p3b/Outbreak.tsx` | real sampling sites; day-5 flag | ⚠ | FIX |
| 57 | 22:12–22:16 | 1 in 10 women | `p3b/Scans.tsx` | hero number | n/a | PASS |
| 58 | 22:20–22:30 | Waiting for a diagnosis | `p3b/EndoCalendar.tsx` | 7–10 years of month boxes vs months | ⚠ | PASS |
| 59 | 22:32–22:38 | Cervical cancer 350,000 | `p3b/Review6.tsx` | dot grid, 1 dot = 100 deaths | n/a | PASS |
| 60 | 22:44–22:54 | Heart disease and stroke | `p3b/Review6.tsx` | 9.1 M + 7.0 M = 16 M deaths | n/a | FIX |
| 61 | 22:56–23:06 | High blood pressure under control | `p3b/Review6.tsx` | 100 readings; 1 in 5 → 1 in 2 | ✔ | PASS |
| 62 | 23:08–23:36 | Expert forecasts rail | `p3b/Firsts.tsx` | dated medical firsts | n/a (expert mark) | PASS |
| 63 | 23:40–23:50 | Deaths averted | `p3b/Charts.tsx` | sim deaths averted a year; 37 M total; 80 M bar | ✔ | REWORK |
| 64 | 23:52–23:58 | Life expectancy at birth, world | `p3b/Charts.tsx` | measured to 2023, UN on course, forecast | ✔ | FIX |
| 65 | 24:00–24:06 | Where life expectancy is lowest | `p3b/Review6.tsx` | choropleth, 2023 | ✔ | PASS |
| 66 | 24:20–24:25 | Very old mice | `p3b/Charts.tsx` | remaining weeks, untreated vs gene therapy | n/a | FIX |
| 67 | 24:28–24:33 | Retina / reprogramming timeline | `p3b/Retina.tsx` | dated trials | ✔ | PASS |
| 68 | 24:36–24:46 | Where the larger gains are | `p3b/Charts.tsx` | lifelines: +2–3 vs +15 years | ✔ | FIX |
| 69 | 24:56–24:58 | Chips arrive faster than power | `p4/Charts.tsx` | lead times, years | n/a | FIX |
| 70 | 25:00–25:08 | The world's data centres | `p4/Power.tsx` | largest markets; <0.1 TW | n/a | PASS |
| 71 | 25:12 | A terawatt | `p4/Power.tsx` | 1 TW disc = China's average output | n/a | PASS |
| 72 | 25:16–25:26 | Electricity, end of 2040 | `p4/Power.tsx` | 1 disc = 1 TW: 3.5 → 17.4 TW, AI ≈ ¼ | ✔ | PASS |
| 73 | 25:36–25:55 | The bet | `p4/Charts.tsx` | CO₂ remaining from gas plants, two paths, to 2527 | n/a (illus.) | FIX |
| 74 | 26:02–26:05 | The price of a solar panel | `p4/Charts.tsx` | module $/W 1975–2025 | n/a | REWORK |
| 75 | 26:06–26:11 | The price of solar electricity | `p4/Charts.tsx` | LCOE ¢/kWh vs gas and coal band | n/a | PASS |
| 76 | 26:12–26:23 | The world's solar fleet | `p4/Charts.tsx` | installed TW + 100-cell electricity share | n/a | FIX |
| 77 | 26:36–26:42 | Balancing the grid | `p4/Grid.tsx` | illustrative flows | n/a | FIX |
| 78 | 26:52–26:55 | Energy packed into a kilogram | `p4/Charts.tsx` | 300 → 600 Wh/kg dots; shift dial | ✔ | PASS |
| 79 | 27:00–27:10 | Sunlight, and people | `p4/SunPeople.tsx` | yearly sunshine raster + night lights | n/a | PASS |
| 80 | 27:12–27:18 | Power lines | `p4/Charts.tsx` | 80 M km (+80 M existing) vs Earth–Sun 149.6 M km | n/a | PASS |
| 81 | 27:20–27:34 | A new power line (SunZia) | `p4/Grid.tsx` | 17 years vs day 7 | ✔ | PASS |
| 82 | 27:48–27:50 | Continental supergrids | `p4/Grid.tsx` | DC links today vs sim routes | ✔ | FIX |
| 83 | 27:52–27:58 | 1× → 4,500× | `p4/Chip.tsx` | computing, end of 2040 | ✔ | FIX |
| 84 | 28:24–28:27 | How it fits | `p4/Charts.tsx` | AI power ×85 (discs) vs compute ×4,556 (dots) | ✔ | FIX |
| 85 | 28:48–28:51 | Plasma thermometer | `p4/Fusion.tsx` | 150 vs 15 million °C | n/a | PASS |
| 86 | 29:04–29:09 | Fusion gain (Lawson) | `p4/Charts.tsx` | triple product vs T, log-log (approved) | ✔ | PASS |
| 87 | 29:36–29:43 | Afternoon → 4.5 years | `p5/Code.tsx` | 4 h design vs 4.5 yr EIS (zoom-out) | n/a | PASS |
| 88 | 30:08–30:18 | Machine capacity in the zones | `p5/Review5.tsx` | halls of robot work vs people's 6.8 trillion h | ✘ | FIX |
| 89 | 30:20–30:26 | Humanoid robots built | `p5/Review5.tsx` | 1 M/yr (2031) → ~500 M/yr (2038) | ✘ | FIX |
| 90 | 30:40 | Gap ruler over footage | `p5/Review5.tsx` | the two crossovers | n/a | FIX |
| 91 | 31:36–31:50 | World's steel and cement plants | `p5/Plants.tsx` | plants by capacity; share on new processes meter | ✔ | PASS |
| 92 | 32:08–32:22 | Turning seawater into fresh water | `p5/Charts.tsx` | $/m³: 36.5 ¢, >$1, ~20 ¢ (sim) | ✘ | FIX |
| 93 | 32:56–32:59 | Critical minerals, late 2030s | `p5/Charts.tsx` | 1 in 4 tonnes recycled (sim) | ✘ | FIX |
| 94 | 33:20–33:26 | Farmed land animals | `p5/Charts.tsx` | 80 dots = 80 bn animals | n/a | PASS |
| 95 | 33:56–34:02 | Lifting a tonne off the surface | `p5/Charts.tsx` | gravity wells to scale, 62.6 vs 2.8 MJ/kg | n/a | PASS |
| 96 | 34:36–34:39 | 2018 warming globe | `p6/Globe.tsx` | GISTEMP anomaly, diverging | n/a | PASS |
| 97 | 34:40–34:46 | CO₂ put into the air each year | `p6/Charts.tsx` | GCB 1850–2025 | n/a | PASS |
| 98 | 34:48–35:00 | Global surface temperature | `p6/Charts.tsx` | HadCRUT5 + two trend slopes | n/a | PASS |
| 99 | 35:04–35:22 | CO₂ emissions, simulation | `p6/Charts.tsx` | measured to 2025 + sim to 2040 (net) | ✘ | FIX |
| 100 | 35:24–35:34 | Heat the body cannot sweat away | `p6/Heat.tsx` | hours/yr beyond cooling, 1.5 vs 2 °C | n/a | PASS |
| 101 | 35:52–36:02 | Delhi neighbourhood heat | `p6/Heat.tsx` | thermal raster | n/a | FIX |
| 102 | 36:04–36:10 | Alkalinity added at the coast | `p6/Oae.tsx` | illustrative pH | n/a | PASS |
| 103 | 36:44–36:50 | Pinatubo's haze | `p6/Haze.tsx` | SAGE II optical depth + cross-section | n/a | PASS |
| 104 | 36:52–37:14 | Holding the temperature | `p6/Code.tsx` | measured + sim °C; releases inset | ✘ | REWORK |
| 105 | 37:24–37:30 | CO₂ emitted + removal | `p6/Charts.tsx` | gross emissions + removal (sim) | ✘ | FIX |
| 106 | 38:08–38:22 | CO₂ over Mauna Loa | `p6/Charts.tsx` | NOAA monthly 1958–2026 + sim to 455 ppm | ✘ | FIX |
| 107 | 38:28–38:30 | One year's rock | `p6/Weathering.tsx` | 20 bn t over 5 M km², 100–250 yr | n/a | PASS |
| 108 | 38:30–38:36 | Mining vs rock bars | `p6/Weathering.tsx` | 66 bn t mining vs 16–80 bn t rock | n/a | REWORK |
| 109 | 38:52–38:58 | The runs that went badly | `p7/Failures.tsx` | 4,948 failures by year, by type | ✘ | FIX |
| 110 | 39:12–39:18 | A few megacorporations | `p7/Code.tsx` | illustrative ownership map + Moon pie | n/a | FIX |
| 111 | 39:36–39:42 | People's leverage | `p7/Code.tsx` | illustrative shrinking area | ✘ | FIX |
| 112 | 40:40–40:46 | About 7,000 languages | `p7/Languages.tsx` | 6,712 language points | n/a | REWORK |
| 113 | 40:48 | New Guinea | `p7/Languages.tsx` | language points, zoom | n/a | PASS |
| 114 | 41:16 | Exoplanet spectrum | `p7/Space.tsx` (`RingExo` figure) | published transmission spectrum | n/a | PASS |
| 115 | 41:20–41:30 | The Sun as a telescope | `p7/Space.tsx` · `SolarLens` | 550 AU vs Voyager 170 AU, to scale | n/a | PASS |
| 116 | 41:40–41:50 | Probes / orbits | `p7/Space.tsx` · `Probes` | orbits to scale | n/a | PASS |
| 117 | 41:52–41:58 | Physical work, people and machines | `p7/Space.tsx` · `GapCloses` | sim crossover 2039.8 | ✔ | FIX |
| 118 | 42:00–42:03 | Carbon dioxide in the air | `p7/Space.tsx` · `Co2` | measured + sim ppm; 100–250-year drawdown | ✘ | REWORK |

Illustrative non-quantitative diagrams (no verdict needed):
- P2A: dual-use engine, molecules, code, list, maps, template tree.
- P2B: pact book, chip.
- P3A: quantum, catalyst, virtual cell.
- P3B: telehealth.
- P4: chip stack, photonics, reversible computing, tokamak controller.
- P5: molten oxide electrolysis.
- P7: city surveillance, frontier lab, deliberation, letter.

These carry "illustrative" labels and break no house rule, apart from the SIMULATION-tag misuse noted in §2.

---

## 2. Per-chart findings

Each entry gives the problem, then the exact fix. "Band" means the subtitle band (y > 880 at 1080p).

### Part One (Opening, Sections A–C)

**1. Part cards' gap ruler (0:40 and each Part card): FIX.**
- *Problem:* "thinking · late 2028" is placed at 2028.8. The simulation's own crossing (Fleet) is 2028.2, and the narration says "2028".
- *Fix:* Change the label to "thinking · 2028" and set x to the shared constant (§3.1) in:
  - `type/HeatFrames.tsx`;
  - `p7/Card.tsx:39`;
  - `p5/Review5.tsx:233`;
  - `sectionA/cubeNumbers.ts:38` (`passSay`).

**2. CubeZone (0:52–1:32): FIX.**
- *Good:* The form, a zoom of counted cubes, is right. The warm encoding is right (physical ember, thinking gold). Each step lands on its year word.
- *Problem 1:* The 1800–2026 axis labels and "nearly 8 trillion hours" sit at y ≈ 900, in the band.
- *Problem 2:* The source is a 16 px mono line at y ≈ 10.
- *Problem 3:* "physical or in person" is dim ember on black; it is the lowest-contrast text in the shot.
- *Fix:* In `sectionA/CubeZone.tsx`:
  - lift the timeline to y ≤ 840;
  - set "physical or in person" in `K.white`, with an ember swatch beside it.

**3. METR, "How long a task…" (1:48–1:55): FIX.**
- *Good:*
  - The linear axis zooms by working days; the house rule is honoured.
  - It shows the CI whiskers, METR's fit, the 104–158-day band and a "Dec 2026 · today" line.
  - The readout lands on "days".
- *Problem 1:* The x-axis labels (y ≈ 910) are in the band. `MP.b = 880`.
- *Problem 2:* The dashed extrapolation starts at the last measured point (Apr 2026), so it runs eight months before the today marker. That is acceptable for a trend line, but the line should read "trend, if it holds" where it starts, not only in the headline.
- *Problem 3:* The grey "generation" speckle under the curve right of today reads as data points.
- *Fix:* In `sectionA/Charts.tsx`:
  - set `MP.b` to 830;
  - drop the speckle (the `gens` web) inside the plot clip, or hold it to ≤ 15% opacity;
  - add the label "trend from Apr 2026 · if it holds" at the dash's start.

**4. AECI (2:04–2:07): FIX.**
- *Good:* An honest two-slope chart, with hollow points for models below the frontier, the Oct 2025 break and the source on screen.
- *Problem 1:* The x labels and "Oct 2025" sit at y ≈ 880–910, in the band.
- *Problem 2:* The y axis starts at about 115. That is fine for an index, but it is unstated.
- *Problem 3:* The line is lime, which breaks the machine = cool rule (§3.2).
- *Fix:* In `sectionA/Charts.tsx`:
  - raise the plot bottom to ≤ 830;
  - add "index points (not from zero)" to the subtitle;
  - recolour the line to the film's machine cool once §3.2 is decided.

**5. Claude's share of the work (2:17–2:24): REWORK.**
- *Problem 1:* The grey "code merged" series is two points (Feb 2025 "low single digits", May 2026 "over 80%") joined by a 15-month straight line. The line implies a trend with no data behind it.
- *Problem 2:* Under the white line, the "ink" area is filled with multicolour dashes. It looks like a stacked categorical breakdown that does not exist.
- *Problem 3:* Six of nine points carry numbers (1%, 3%, 12%, 14%, 22%, 26%). That is the "number on every point" anti-pattern; only 26% is spoken.
- *Problem 4:* The headcount bars ("the team also grew") are a second measure on the same panel with no axis. They read honestly because they start at zero, but they compete with the point.
- *Problem 5:* The x labels are in the band.
- *Fix:* In `sectionA/Charts.tsx` · `ChartShare`:
  - draw the grey series as two separate marked points with their dates, and no connecting path;
  - fill the area under the white line with one 10% cool wash;
  - label only "under 1% · Feb 2026" and "26% · Aug 2026";
  - give the headcount its own small panel, separated by a rule, or cut it (it is not in the narration);
  - raise `BASE` from 880 to 830.

**6. One AI researcher, one week (2:32–2:42): FIX.**
- *Good:* The colours follow the rule (ember person, cyan AI). The arithmetic is shown (10 × 168 h ÷ 40 h = 42).
- *Problem 1:* "42" is drawn twice, overlapping ("≈42" ghost plus "42" box) above the column.
- *Problem 2:* The readout says "41 h · one working week" but the reference line says "40 h = one working week".
- *Problem 3:* The output column is a rainbow stack with no meaning.
- *Problem 4:* The y ticks read 400 / 1,000 / 1,500 h, with no 0.
- *Problem 5:* "41 h", "1,675 h" and "one working week" sit at y ≈ 910–940, in the band.
- *Fix:* In `sectionA/Charts.tsx`, around `WFLOOR = 880`:
  - fade the ghost "≈42";
  - clamp the person's counter to 40 h at the end;
  - fill the column in the machine cool;
  - make the ticks 0 / 500 / 1,000 / 1,500 h;
  - set `WFLOOR` to 820.

**7. Effective computing power, the loop (2:48–3:20): PASS.** It is labelled illustrative, its axes are linear and it states its assumptions. Minor: the x labels at y ≈ 890 are in the band; raise them 20 px.

**8. "This film is a scenario" (3:32–4:16): PASS.** Its sources are on screen, it has a today marker, and the premise is labelled as the film's own. Minor: the lane descriptions are 18 px, which is too small on a phone.

**9. 10,000 runs fan (4:20–4:26): FIX.**
- *Problem 1:* The chart has a legend ("went well / fell short / went badly"), which breaks the house rule.
- *Problem 2:* The endpoint "2040 · ×3,020" does not match P4's "4,500×" and "×4,556" (end of 2040). This one is probably start of 2040.
- *Fix:* In `sectionB/Premise.tsx:339`:
  - replace the legend with three end labels at the right edge of each colour group;
  - change the endpoint label to "start of 2040 · ×3,020", or use end of 2040 to match P4.

**10–12. Grid, Hall, Cubes: PASS.**
- The SimRuns key defines the two marks the rest of the film must honour (§3.4).
- Cubes at 2040: "~840×", "roughly 20,000 × all human work" and "about 9,000 for every person alive" agree with the narration.

**14. Humanoids shipped (6:32–6:38): FIX.** "a stadium built for 60,000 people" is at y ≈ 894, in the band. Move it above the stadium in `sectionC/ArmLine.tsx`.

**15. What a humanoid costs (6:52): PASS.** It uses a meter form with a 40–60% range bracket, which is right. The ink confetti inside the bar is noise; a flat mint fill would be cleaner.

**16. Robots at work bars (7:04–7:10): FIX.**
- *Good:* The zoom-out (0–40 M, then 0–1,500 M) is the right answer to a log scale.
- *Problem 1:* The "0–40 million: the view a moment ago" box is dotted (`strokeDasharray="2 4"`), which breaks the house rule.
- *Problem 2:* The bars use an indigo-to-mint gradient by value. That is a value ramp on a single series (anti-pattern) and a second "machine" colour.
- *Problem 3:* The ticks read "1,500 m –", with a stray "–"; elsewhere the film writes "M" or "million".
- *Problem 4:* The x labels are at y ≈ 910, in the band.
- *Fix:* In `sectionC/Fleet.tsx`:
  - make the box at line 200 solid 1 px at 50% opacity;
  - fill the bars with flat `ROBOT`;
  - give simulated bars the 6/5 dashed edge already used at line 145, and keep the 2025 IFR bar solid;
  - change the ticks to "500 M / 1,000 M / 1,500 M";
  - move `PB` up 40 px.

**17. Two crossovers (7:12–7:18): FIX.**
- *Problem 1:* In the thinking panel, people are drawn ivory and machines lime. In the physical panel, people are ember and robots mint. The same entity changes colour between panels, and lime is not cool.
- *Problem 2:* The source says the crossing is at 2028.2, but the Part cards say "late 2028" (§3.1).
- *Problem 3:* The lower axis is at y ≈ 958, in the band.
- *Problem 4:* "machines: about 200 by 2030, nearly 190,000 by 2040 (off this axis)" is 20 px mono and carries the point.
- *Problem 5:* The lime flat-topped rectangle (the machine area clipped at y = 10) reads as data.
- *Fix:* In `sectionC/Fleet.tsx:39`:
  - set `IVORY` to `PEOPLE` (ember) and `MACHINE` to the film's machine cool;
  - clip the machine area with an arrow at the top edge plus the off-axis label at 26 px;
  - move both panels up 60 px.

**18. In the gap: one year, 2035 (7:20–7:25): REWORK.**
- *Problem 1:* The "design" bar has a dashed and dotted lime outline filled with rainbow ink. That is a dotted outline, and the ink fill has no meaning.
- *Problem 2:* The robot bar (0.11) is invisible. That is the point, but nothing on screen marks it.
- *Problem 3:* The labels "thinking work by machines 13,450 trillion hours" and "physical work by robots 0.11 trillion hours" are at y ≈ 930–964, in the band.
- *Fix:* In `sectionC/Fleet.tsx` around line 240:
  - draw both bars as solid machine-cool fills on one linear axis;
  - add a callout arrow at the robot bar ("0.11, too small to see");
  - lift the baseline to y ≤ 820;
  - put the values in 30 px type at the bar tops.

**19. The odds (7:32–7:45): PASS.**
- *Good:* A linear 0–100% axis, named and dated ranges, the bridge and airliner placed at about 0%, and sources on screen.
- *Minor:* The 10–25% band is filled with a vertical streak texture, which reads as hatching. Use a flat 12% fill (`sectionC/OddsStrip.tsx`).

### Part Two

**23. Labs and governments race (9:48–9:55): FIX.**
- *Problem 1:* The "today · Dec 2026" label collides with the third source line.
- *Problem 2:* "1,732 lost control…" is a 22 px counter, and the 45% hero at 9:52 is fine. Make the counter's final value match the 45.5% source (4,548 runs).
- *Fix:* In `p2a/Threads.tsx`:
  - move the source block up 20 px or wrap it into two lines;
  - set the counter text to 26 px.

**28. Hard to hide (13:04–13:10): FIX.**
- *Good:* The map ground is right (slate sea, light land).
- *Problem:* "188 sites not published" overlaps the China ring, and "a secret training run" overlaps the map's top edge. Both are 18–20 px.
- *Fix:* In `p2b/Map.tsx`:
  - move the labels off the land, with leader lines;
  - set them to ≥ 24 px.

**33. Before it arrives (15:00–15:03): FIX.**
- *Problem 1:* The "superintelligence 2028 or 2029" box is filled with confetti and a pink zigzag stroke (the "living ink" motif). The zigzag reads as a data line.
- *Problem 2:* The SIMULATION tag sits on premise dates, which are the film's assumption, not simulation output.
- *Fix:* In `p2b/Ruler.tsx`:
  - draw the ink band without the zigzag stroke (or at ≤ 20% opacity);
  - remove `SimTag` in stage 'pact', or replace it with a "this film's premise" label (already in the source).

**34. While people still have leverage (15:24–15:31): FIX.**
- *Good:* It shows two complementary shares, dashed from today and labelled directly.
- *Problem:* The same pink zigzag sits right on the crossing of the two lines, which is the chart's point.
- *Fix:* As for #33. Also mark the crossing with a ring and the label "machines do most of the work · 2028". By the film's own data the shares cross at about 2028.6.

**36, 37. Alaska and A far larger resource: PASS.**
- They are model charts: zero baseline, nominal stated, one-off payments marked, the 1 square = fund unit chart, and full sources on screen.

### Part Three A

**40. 300 open problems (17:40–17:58): FIX.**
- *Problem 1:* "previous three decades: fewer than 32" beside "since May: 32" reads as a tie.
- *Problem 2:* The thread labels are 20 px.
- *Fix:* In `p3a/River.tsx`:
  - give the comparison as a pair of bars, or state the previous-decades count as a number;
  - set the labels to ≥ 24 px.

**43. Drug candidates in phase II (19:16–19:48): FIX.**
- *Problem 1:* "11 of 24 pass · about 45% · forecast" has no forecast mark.
- *Problem 2:* "11 of 24 pass", "about 45%" and "1.5× as many new medicines" sit at y ≈ 886–952, in the band.
- *Problem 3:* The title changes mid-chart ("Every approved drug carries the cost…").
- *Fix:* In `p3a/Science.tsx`:
  - lift the lower row by 80 px;
  - add the expert-forecast mark (§3.4);
  - keep one title.

### Part Three B

**46. Fresno (20:32–20:35): PASS.** A measured chart with a CI in the source and both series labelled directly. Minor: "−95.5%" sits on the curve's rising edge; shift it left 60 px.

**48. Pushed back (20:40): FIX.** It has a legend ("mosquitoes pushed back", "release front"). Label the first cleared region directly instead (`p3b/Pushback.tsx`). The choropleth scale at 20:36 is an acceptable map exception (§3.6).

**49. Gene drive (20:44–20:51): FIX.**
- *Problem:* Four labels ("limits itself…", "second drive released", "reversed: back to wild" and the cage bracket) overlap the lines they name.
- *Fix:* In `p3b/GeneDrive.tsx`:
  - use leader lines, and place the labels in the empty band above 100% and below 25%;
  - show the 25% start line once, with the label "start: 25% carry it".

**51–53, 55, 56, 58. TB, flu, antibiotics, glucose, sewage, endometriosis: FIX (tag only).**
- *Problem:* These are expert forecasts or illustrations wearing "SIMULATION".
- *Fix:* In `p3b/TbFlu.tsx` (lines 45, 85, 115) and `p3b/P3B.tsx` (lines 53, 68, 70, 72, 81):
  - pass `label="EXPERT FORECAST"` for TB, antibiotics, endometriosis and "school age";
  - drop the tag on the illustrative flu, glucose and outbreak shots (their subtitles already say illustrative).
- *Also:* The antibiotics chart's dotted today line (`TbFlu.tsx:102`) should be solid like everywhere else.

**60. Heart disease and stroke (22:44–22:54): FIX.** "9.1 / 7.0 million deaths a year" and "16 million a year together" are at y ≈ 943–985, in the band. In `p3b/Review6.tsx`, raise both panels and the total by 110 px.

**61. Blood pressure (22:56–23:06): PASS.** A 100-reading unit grid with control counted correctly (about 50/100). Minor: the cyan "controlled" fill reuses the machine colour for a status meaning; consider white versus ember.

**63. Deaths averted (23:40–23:50): REWORK.**
- *Problem 1:* The source line does not render (it is inside `<Svg>`).
- *Problem 2:* The 80 M "deaths expected in 2040" bar uses its own scale (0–80 M over 660 px) beside a 0–5.5 M line on the same baseline. The bar looks about 1.1× the line's height, when it is 14.5×. This is a dual scale without a break.
- *Problem 3:* The area under the dashed line is a gradient ramp rather than a 10% wash.
- *Fix:* In `p3b/Charts.tsx`:
  - move `<Src>` (line 93) after `</Svg>`;
  - separate the 2040 bar with a vertical rule and the label "2040 · its own scale", or replace it with a 100% bar ("1 in 15 of the year's 80 M deaths averted");
  - use a flat 12% ember area fill.

**64. Life expectancy (23:52–23:58): FIX.**
- *Problem 1:* No source renders.
- *Problem 2:* The UN "on course" line is dotted (`"2 7"`). That is a third line style, and the dashed forecast joins this projection rather than the measured line.
- *Problem 3:* The y axis starts at about 62 years without saying so.
- *Fix:* In `p3b/Charts.tsx`:
  - move `<Src>` (line 137) after `</Svg>`;
  - draw "on course" as a solid 1 px grey line labelled "UN on course";
  - add "(axis from 60)" to the subtitle.
- *Note:* The narration (L85) calls these forecasts. The tag should be the expert mark unless the 3–4 years truly comes from the simulation.

**66. Very old mice (24:20–24:25): FIX.**
- *Problem 1:* No source renders.
- *Problem 2:* The subtitle says "birth to 150 weeks" but the axis runs 100–150.
- *Fix:* In `p3b/Charts.tsx`:
  - move `<Src>` (line 162);
  - change the subtitle to "weeks 100 to 150 of a mouse's life".

**68. Where the larger gains are (24:36–24:46): FIX.**
- *Problem 1:* No source renders.
- *Problem 2:* The "+2 to 3: curing cancer" segment is dark red on ember, nearly invisible.
- *Fix:* In `p3b/Charts.tsx`:
  - move `<Src>` (line 208);
  - draw the cancer gain as a white 2 px cap with its label at 28 px.

### Part Four

**69. Chips arrive faster than power (24:56–24:58): FIX.** An unlabelled vertical line sits at about 2.6 years. Label it, or remove it (`p4/Charts.tsx`).

**73. The bet (25:36–25:55): FIX.**
- *Problem 1:* "if the bet pays: far less" is amber `#C98A2E` on paper: contrast 2.45:1, which fails.
- *Problem 2:* The labels wear their series colours (text-in-data-colour anti-pattern).
- *Problem 3:* The unit "in years of their full output" is opaque.
- *Fix:* In `p4/Charts.tsx:117–119`:
  - set the labels in `DAY.ink`, with a short coloured key-stroke beside each;
  - change the subtitle to "CO₂ still in the air, in years' worth of the plants' emissions".

**74. The price of a solar panel (26:02–26:05): REWORK.**
- *Problem 1:* The zoom from 1975 to 2010–2025 is cut by the cross-fade to the electricity chart. In the last second, the tick set has switched to $0–$3 while `Y1` is still about 20, so the ticks mislabel the curve by up to 7×. A viewer pausing there sees $3 where the line says about $20.
- *Problem 2:* The headline cites 1975, which has left the frame.
- *Problem 3:* A grey PLACEHOLDER box fills 40% of the frame for both price charts.
- *Fix:* In `p4/Charts.tsx:141`:
  - finish the zoom before `C.and − 0.2`;
  - or switch the tick set only when `z > 0.98`;
  - or drop the rescale and hold the 1975–2025 view, adding the "$0.12 a watt" tag (simplest; it keeps the 1,100× claim visible).
  - Replace the placeholder before lock.

**76. The world's solar fleet (26:12–26:23): FIX.**
- *Problem:* The area is a rainbow gradient (deep indigo through violet and teal to yellow). It is a multi-hue ramp on one series, and the colour changes along x with no meaning.
- *Fix:* In `p4/Charts.tsx`, use one solar hue with a 10% wash for the area. Keep the 2025–26 estimates lighter and dashed, as now.

**77, 82. Balancing the grid, Continental supergrids: FIX.**
- *Problem:* Both use legend boxes.
- *Fix:* In `p4/Grid.tsx`:
  - for supergrids, label one in-service line and one dashed route on the map;
  - for the grid, label the first instance of each symbol in place and drop the panel.

**83. 1× → 4,500× (27:52–27:58): FIX.**
- *Problem:* "4,500×" here, "×4,556" in How it fits, and "×3,020 · 2040" in Section B.
- *Fix:* Use one number and one date stamp: "about 4,500× · end of 2040" in both P4 shots, and a start-of-2040 label for B (see #9).

**84. How it fits (28:24–28:27): FIX.**
- *Problem:* Two legends under the discs ("■ AI's electricity ×85" and "• computing ×4,556 · 1 dot = all of today's").
- *Fix:* In `p4/Charts.tsx`:
  - put "AI's electricity: 0.05 → 4.35 TW (×85)" above the discs;
  - put "each dot = all of today's AI computing" with a leader to one dot.

**86. Fusion gain (29:04–29:09): PASS.** This is the approved log exception. Minor: the NIF note is about 1.5:1 contrast; raise it to `DAY.mute` or drop it.

### Part Five

**88, 89. Machine capacity, Humanoid robots built (30:08–30:26): FIX.** Both subtitles say "simulation" but neither shows the tag. Add `<SimTag at={…} />` to both shots in `p5/Review5.tsx`. The forms are good: halls of machine work on people's 6.8-trillion-hour floor, and production lines at 15 a second.

**90. Gap ruler over footage (30:40): FIX.** "thinking · late 2028" (§3.1). Fix it in `p5/Review5.tsx:233`.

**92. Seawater into fresh water (32:08–32:22): FIX.**
- *Problem:* The "mid-2030s, this version" bar has no tag, and it is solid like the measured bars. The chart list says simulated bars are outlined.
- *Fix:* In `p5/Charts.tsx`:
  - give the simulated bar a dashed 6/5 edge with a 15% fill;
  - add `SimTag`;
  - move "affordable for any coastal city" up beside the value.

**93. Critical minerals (32:56–32:59): FIX.** It has no tag. The recycled block is filled with rainbow confetti. Fill it with the cool hue and add `SimTag` (`p5/Charts.tsx`).

### Part Six

**99. CO₂ emissions with simulation (35:04–35:22): FIX.**
- *Good:* The measured line is joined by the dashed simulation, there is a today line, a "simulation" label, a band, and "a third" read off a bracket.
- *Problem 1:* There is no SIMULATION tag; P6 has none anywhere.
- *Problem 2:* The dashes start at the 2025 measured point, before the Dec 2026 marker.
- *Problem 3:* The line is net emissions but is not labelled "net".
- *Fix:* In `p6/Charts.tsx`:
  - import `SimTag` from `../lib/SimTag` and add it on the "stay" cue;
  - draw 2025→2026 solid (GCB 2026 projection) or keep the dash but begin the "simulation" label at today;
  - label the end "net · 15 Gt".

**101. Delhi neighbourhood heat (35:52–36:02): FIX.** The thermal raster shows no °C scale and no visible source on the contact-sheet frames. Add a scale ramp and the ECOSTRESS source (`p6/Heat.tsx`).

**104. Holding the temperature (36:52–37:14): REWORK.**
- *Problem 1:* There is no SIMULATION tag.
- *Problem 2:* The y axis shows only "+1.5" and "+2.0 °C", with no zero and no lower tick. The 2015–2026 wiggle and the bump read larger than they are.
- *Problem 3:* An Earth-limb photograph runs through the lower third of the plot, under the x axis. Below it, a second chart (net emissions and removals) is drawn on the photo. That makes two charts, two scales and a photo in one frame.
- *Fix:* In `p6/Code.tsx`:
  - add `SimTag`;
  - extend the axis to +1.0 °C with three ticks, and say "axis from +1.0 °C";
  - move the emissions/removals strip into its own panel on plain black, or cut it (#105 shows the same thing better);
  - keep the photo as a background only above the plot or after the chart.

**105. CO₂ emitted plus removal (37:24–37:30): FIX.**
- *Problem:* The title is the same as #99, but the line now ends at 21.8 Gt (gross) where #99 ended at 15 (net), and nothing says so.
- *Fix:* In `p6/Charts.tsx`:
  - label the line "emitted (gross) · 21.8";
  - label the removal "removed · 6.8";
  - add "net 15 = 21.8 − 6.8" at the end;
  - add `SimTag`.

**106. Mauna Loa (38:08–38:22): FIX.**
- *Problem 1:* The 350 ppm reference line doubles as the x axis, with year labels on it. The 1958–1988 data run below the axis.
- *Problem 2:* The reference line is solid. The dataviz spec says reference lines are dashed and named; the house rule only bans dotted.
- *Problem 3:* There is no SIMULATION tag.
- *Problem 4:* "455" on screen against "peak 457.2 ppm" in the source.
- *Fix:* In `p6/Charts.tsx`:
  - put a true x axis at 310 ppm;
  - keep 350 as a named reference line "350 · 1988";
  - add `SimTag`;
  - write "peak about 455 ppm (457.2) in 2040" in the source.

**108. Mining vs rock (38:30–38:36): REWORK.**
- *Problem 1:* There is no title in frame.
- *Problem 2:* The bars are photo-textured (coal, ores, gravel), which reads as hatched fills and breaks the house rule.
- *Problem 3:* The whole chart sits at low contrast over a dark aerial photo.
- *Problem 4:* The 16–80 range bar is shaded in two photo textures.
- *Fix:* In `p6/Weathering.tsx`:
  - plain black ground;
  - title "Rock to bring CO₂ back to 350, against all mining today";
  - a flat grey stacked bar for mining (three greys, labelled);
  - a ranged bar (16 solid, 16–80 at 25% fill) for rock.

### Part Seven

**109. The runs that went badly (38:52–38:58): FIX.**
- *Good:* The colour logic is right: cool = loss of control (machine), warm = war, seizure or misuse (human).
- *Problem 1:* There is no SIMULATION tag.
- *Problem 2:* "today · Dec 2026" collides with the third source line.
- *Problem 3:* The today line is dotted (`"3 5"`) where other charts use solid.
- *Fix:* In `p7/Failures.tsx:164`:
  - add the tag;
  - shorten the source to two lines;
  - make the today line solid at 45%.

**110. A few megacorporations (39:12–39:18): FIX.**
- *Problem:* A legend row, a two-slice pie for "the Moon" (anti-pattern), and mint reused as a corporation colour.
- *Fix:* In `p7/Code.tsx`:
  - label the corporations in place (already done) and drop the key row;
  - replace the pie with a split bar or two labelled halves of a Moon disc;
  - use non-machine hues.

**111. People's leverage (39:36–39:42): FIX.**
- *Problem 1:* The source says "(2029, simulation)" for the thinking crossover, against 2028 elsewhere.
- *Problem 2:* The white bracket under 2027–2029 is unlabelled at its first appearance.
- *Fix:* In `p7/Code.tsx:248`:
  - write "2028";
  - label the bracket on its entrance;
  - add the tag if the line shape follows the simulation's shares, or keep "illustrative" and no tag.

**112. About 7,000 languages (40:40–40:46): REWORK.**
- *Problem 1:* The map ground is darkened Blue Marble on black, near black-on-black, which breaks the house rule.
- *Problem 2:* The headline "more than 4 in 10 are endangered" has no visual: every dot is the same orange. Chart list 08 asks for the endangered ones lit.
- *Fix:* In `p7/Languages.tsx`:
  - use the film's standard map ground (slate sea, light land; as in New Guinea at 40:48, which passes);
  - draw all 6,712 dots in grey, then light the ~44% endangered (Ethnologue/Glottolog status) in ember on "endangered".

**117. Physical work, people and machines (41:52–41:58): FIX.**
- *Problem 1:* The machines here are cyan `#3FA7C9`. In Section C the same series was mint `#19E3A1`.
- *Problem 2:* "thinking work passed · late 2028".
- *Fix:* In `p7/Space.tsx:275–277`:
  - set the colour to whichever machine hue §3.2 settles on;
  - change the date to "2028";
  - set the "machines" text in white, with a cyan key-stroke.

**118. Carbon dioxide in the air (42:00–42:03): REWORK.**
- *Problem 1:* There is no SIMULATION tag. `Co2` has none, although its caption says "dashed: this film's simulation".
- *Problem 2:* The drawdown band has dotted edges (`strokeDasharray="3 7"`), which breaks the house rule.
- *Problem 3:* The band is illustrative and must not look like the simulation.
- *Fix:* In `p7/Space.tsx:297–330`:
  - add `<SimTag at={…} />` from the dash's entrance;
  - remove the two dotted edge paths (lines 324–325) and keep the 22% fill;
  - add the label "illustrative range" inside the band.

---

## 3. Cross-film consistency

### 3.1 One set of simulation dates
| Quantity | On screen now | Where | Fix |
|---|---|---|---|
| Thinking crossover | 2028.2 · "late 2028" (x = 2028.8) · "2029" | Fleet source · Part cards, `p5/Review5`, `p7/Card`, `p7/Space`, `cubeNumbers.ts` · `p7/Code.tsx:248` | One constant (e.g. `lib/series.ts: THINK_X = 2028.2`) and one label: "2028" |
| Physical crossover | 2039.8 · "around 2040" | consistent | keep |
| Computing multiple | ×3,020 "2040" · 4,500× "end of 2040" · ×4,556 | `sectionB/Premise.tsx` · `p4/Chip.tsx` · `p4/Charts.tsx` | "about 4,500× · end of 2040" everywhere; B labelled start of 2040 |
| Machine thinking 2030 | "about 200" · source 225 | B cubes, Fleet, `p3a/Intro.tsx` | fine (narration says 200) |
| CO₂ peak | 455 · 457.2 | `p6/Charts.tsx` label vs source | "about 455 (457.2)" |
| Emissions end-2040 | 15 (net) · 21.8 (gross) | `p6/Charts.tsx`, two charts with the same title | label net and gross |

### 3.2 Colour meaning
- **Human (warm) is consistent:** ember `#E46C26`/`#DE531E` and gold `#E8A64A` for human thinking.
  - The gold is used for thinking in CubeZone, but P3A 2030 draws "all the people" (thinking work) in ember. Pick one: gold for human thinking, ember for human physical, or ember for all people.
- **Machine (cool) is not consistent:**
  - lime `#D4F000` (`INKS[1]`, Sections A and C, P5 afternoon);
  - mint `#19E3A1` (`INKS[5]`, robots and machine cubes);
  - cyan `#3FA7C9`/`#8FE3FF` (`theme/tokens.json` `machine_cool`; P2A, P5 halls, P7);
  - blue-violet ramps (Fleet bars, P4 solar fleet);
  - multicolour INKS confetti ("machine work in ink").

  Recommendation: **cyan `#3FA7C9` = machine thinking, mint `#19E3A1` = robots (machine physical)**. Both validate against ember on black: ΔE 21.0 and 16.1 under deuteranopia, normal-vision ΔE 27.5 and 32.5. Mint is slightly above the dark-mode lightness band (L 0.81), which is acceptable because it is always labelled directly.

  Retire lime for machine data. It fails the lightness band at L 0.90 and reads warm beside gold. Keep the confetti for illustrations only, never inside a data mark (Claude share, In the gap, What a humanoid costs, minerals).
- **Cyan reused for non-machine meanings:** BP "controlled" (`p3b/Review6.tsx`), "most of them healthy" and gene therapy (`p3b/Charts.tsx`), cleaner industry (`p5/Plants.tsx`), the P6 release level. Use white or a neutral for "good outcome" so cool keeps meaning machine.
- **Contrast failures on the P4 paper theme:** amber `#C98A2E` text is 2.45:1. `DAY.mute` `#7A7466` is 3.9:1, fine for ticks but not for meaning-carrying labels.

### 3.3 Axes, ticks, units, numbers
- **Today marker.** The label is written as "Dec 2026 · today" (A, P2B, P3B, P6, P7 Co2), "today · Dec 2026" (B, P2A Threads, P7 Failures) and "today" (Fleet). Its x position is 2026.92, 2026.96 or 2027.0. It is drawn solid in most charts, dashed or dotted in P7 Failures and P3B antibiotics.
  - *Fix:* one `<Today>` helper in `charts/ChartKit.tsx`: a solid 1 px line at 45%, labelled "Dec 2026 · today" at 2026.92.
- **Units of millions.** "1,500 m" (Fleet), "5 M" (P3B), "million" (most labels). Use "M" on ticks and "million" in prose labels.
- **Percent and cents spacing.** "7–9 %" and "37 %" (P5 Plants) against "26%" and "10%" elsewhere; "25 ¢" (P5 desal) against "10¢" (P4). Use no space: `26%`, `25¢`.
- **Approximation marks.** "≈", "~" and "about" are all used ("≈ 500 million", "~840×", "about 17 TW"). Use "about" in prose and "≈" only in arithmetic lines.
- **Multipliers.** Both "×85" and "4,500×" appear. Write the sign after the number when it is a quantity ("4,500×") and before it when it is a factor on a label ("×10 speed").
- **Year ranges.** "2028-29", "2028–29" and "2028 or 2029" all appear. Use an en dash, and the narration's "2028 or 2029" in headlines.
- **Baselines.** Zero baselines are used for magnitude (good). Non-zero axes are used without saying so in AECI, life expectancy, the mice chart and holding-the-temperature; each needs "(axis from …)" in its subtitle. The Mauna Loa chart puts data below its axis.
- **Tick sizes** are 19–20 px everywhere. Acceptable for ticks, but every label that carries a point must be ≥ 26 px (token min 28).

### 3.4 Simulation versus measured versus forecast
- The film's key (4:40, `sectionB/SimRuns.tsx`) defines two marks: **– – SIMULATED** and **↦ EXPERT FORECASTS**. Only the first exists as a component (`lib/SimTag.tsx`); `p3b/Firsts.tsx` hand-builds the second.
  - *Fix:* add `lib/ForecastTag.tsx` (the same metrics as `SimTag`, the ↦ glyph, the label "EXPERT FORECAST") and use it on medicine, science and space dates.
- **Tag missing:**
  - P3A trials;
  - P5 zones, humanoids, desalination, minerals;
  - P6 #99, #104, #105, #106;
  - P7 #109, #118 (and #111 if it is simulated).
- **Tag misplaced:**
  - P3B TB, flu, antibiotics, glucose, outbreak, endometriosis, school-age;
  - P2B 'pact' ruler (premise dates).
- **Simulated bars:** the chart list says "real solid, simulated outlined". This is honoured in Fleet, but not in P5 desalination or minerals.
- **Dashed joins:** the dashed simulation joins the measured line in METR (from the last point), P6 CO₂ and P7 CO₂. In life expectancy it joins the UN dotted projection rather than the measured line. The P6 CO₂ dash starts at 2025, before today.

### 3.5 Source lines
- **Position varies.** It is top-left under the subtitle in A, P2 and P4–P6, and top-right right-aligned in C, P3B and Fleet. The SIMULATION tag sits at top-right, so right-aligned sources crowd it (P7 Failures, P2A Threads). Use one position: top-left under the subtitle, max two lines, 18 px mono, `K.mist`.
- **Simulation naming varies:** "Simulation (v5)", "Simulation (Pact)", "Simulation (wargame v5)", "Pact arm", "run 4316", "typical good run (medoid)", "typical run that went well". Use one string: "This film's simulation (v5, Pact policies, typical good run) · not a forecast".
- **Sources not rendering:** four in `p3b/Charts.tsx`, because `<Src>` is inside `<Svg>`. Check the same pattern elsewhere with `grep -n "<Src" -B0 | …` before lock.

### 3.6 House-rule exceptions to approve or remove
- **Legends:**
  - Section B runs fan, P3B Pushback, P4 Grid ×2, P4 How it fits, P7 megacorporations, P4 battery keys: remove.
  - The choropleth scale ramps (malaria, life expectancy, heat, sunlight) need a legend; propose them as a second approved exception, alongside the Lawson log plot.
- **Dotted:**
  - outlines: Fleet "0–40 million" box, P7 Co2 band edges;
  - lines: life-expectancy "on course", P7 Failures and P3B antibiotics today lines.
- **Hatched or textured:** the Odds band, the P6 mining bars.
- **Black-on-black:** the languages world map.
- **Placeholders still on chart frames:** the P4 solar price pair (grey box, 40% of the frame). Other placeholders are footage slots, not charts.

---

## 4. Ranked fix list

| Rank | Fix | File(s) | Size |
|---|---|---|---|
| 1 | Render the missing sources: move `<Src>` after `</Svg>` (Deaths averted, Life expectancy, Mice, Larger gains) | `p3b/Charts.tsx:93,137,162,208` | 4 lines |
| 2 | Solar panel price: finish the zoom before the cross-fade, or switch ticks only at z > 0.98 (the ticks currently mislabel the curve) | `p4/Charts.tsx:141–149` | small |
| 3 | Add `SimTag` to every simulated claim missing it: P6 ×4, P5 ×4, P7 Failures and Co2, P3A trials | `p6/Charts.tsx`, `p6/Code.tsx`, `p5/Review5.tsx`, `p5/Charts.tsx`, `p7/Failures.tsx`, `p7/Space.tsx`, `p3a/Science.tsx` | 11 one-liners |
| 4 | Create `ForecastTag` and swap it in for P3B expert forecasts; drop tags from illustrations and premise dates | new `lib/ForecastTag.tsx`; `p3b/TbFlu.tsx`, `p3b/P3B.tsx`, `p3a/Science.tsx`, `p2b/Ruler.tsx` | small |
| 5 | Unify the thinking-crossover date and label ("2028", one constant) | `type/HeatFrames.tsx`, `p7/Card.tsx`, `p7/Space.tsx`, `p7/Code.tsx`, `p5/Review5.tsx`, `sectionA/cubeNumbers.ts`, `sectionC/Fleet.tsx` | small |
| 6 | Deaths averted: separate the 80 M bar's scale (rule plus label, or a 100% bar) | `p3b/Charts.tsx:60–92` | medium |
| 7 | Machine colour: cyan for thinking, mint for robots; retire lime from data; remove confetti from data marks | `sectionC/Fleet.tsx:39`, `sectionA/Charts.tsx` (METR, AECI, Weeks, Share), `p5/Code.tsx`, `p7/Space.tsx` | medium |
| 8 | Lift charts out of the subtitle band | `sectionA/Charts.tsx` (`MP.b`, `BASE`, `WFLOOR`), `sectionA/CubeZone.tsx`, `sectionC/ArmLine.tsx`, `sectionC/Fleet.tsx` (`PB`), `p3a/Science.tsx`, `p3b/Review6.tsx` | medium |
| 9 | P6/P7 CO₂: label net vs gross; fix the Mauna Loa axis; remove the dotted band edges | `p6/Charts.tsx`, `p7/Space.tsx:324–325` | small |
| 10 | Holding the temperature: axis from +1.0 °C; separate or cut the emissions strip on the photo | `p6/Code.tsx` | medium |
| 11 | Languages map: standard map ground and endangered dots lit | `p7/Languages.tsx` | medium |
| 12 | Claude share: drop the 15-month interpolated line, the confetti fill and the per-point numbers | `sectionA/Charts.tsx` · `ChartShare` | medium |
| 13 | In the gap 2035: solid bars, a robot callout, out of the band | `sectionC/Fleet.tsx` | small |
| 14 | Mining vs rock: title, plain fills, plain ground | `p6/Weathering.tsx` | small |
| 15 | Remove legends (runs fan, Pushback, Grid ×2, How it fits, megacorporations) and label directly | `sectionB/Premise.tsx:339`, `p3b/Pushback.tsx`, `p4/Grid.tsx`, `p4/Charts.tsx`, `p7/Code.tsx` | medium |
| 16 | Remove the dotted "0–40 million" box and the value-gradient bars | `sectionC/Fleet.tsx:145,200` | small |
| 17 | P2B ruler: remove the ink zigzag from the premise band | `p2b/Ruler.tsx` | small |
| 18 | One `<Today>` helper, one source-line position and format, unit and number spacing | `charts/ChartKit.tsx` plus each Part kit | medium, mechanical |
| 19 | One computing multiple and date stamp (×4,500 end of 2040; B = start of 2040) | `sectionB/Premise.tsx`, `p4/Chip.tsx`, `p4/Charts.tsx` | small |
| 20 | Smaller items: the "42" ghost and 41 vs 40 h (Weeks), gene-drive label collisions, P4 bet label contrast, solar fleet single hue, Odds band texture, Delhi scale ramp, the mice subtitle, cancer-gain visibility, Hard-to-hide label overlap | as listed in §2 | small each |

**Not audited:** the Section A CityCount counter (0:43–0:50) was not visible on the contact sheets and I did not extract it. Footage slots marked PLACEHOLDER are outside dataviz scope; there are 11 on screen, in P4 (×5), P5 (×4), P6 (×2) and P7 (×1).
