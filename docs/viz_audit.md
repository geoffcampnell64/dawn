# Data-visualization audit, whole film (11 Dec 2026, evening)

Scope: every chart, data visualization and diagram with numbers, from the opening to the coin. Method: the `dataviz` skill (form follows the data's job; emphasis over categorical; no one-bar or two-slice pie charts; thin marks; selective direct labels; one axis; sequential colour = one hue). Inputs: docs/review5_notes.md (batch 2 on: G1–G13 and Geoff's per-Part notes), the current code in motion/src, and new stills rendered from the Part entries at 960 px. Other agents are editing P1, P3B, P4, P5 and P6 now, so some times and labels will move. This is a plan only. No code was changed.

Stills used: /tmp/claude-0/s/986688174226/scratchpad/viz/out/ (new, rendered today) and review/stills/{p4_r5,p5_r5,p6_r5,p3_r5,p3b_l75,sectionC_v07,p1_rsi,p2a_v05,p2b_v05} (from the r5 builds).

Film clock (newest renders, assembly order): OPENING 0:00 · Section A 0:42 · B 3:08 · C 5:29 · P2A 7:15 · P2B 10:39 · P3A 15:25 · P3B 18:47 · P4 23:08 · P5 27:39 · P6 32:48 · P7 36:48 · end ≈ 40:38. Times below are film mm:ss (≈), with the Part-local seconds the code uses.

---

## 0. Summary

**Tally (current film: 103 inventory rows, 127 form uses, because some shots combine forms):** lines/areas 22 · maps and globes 21 · bars 18 (eleven of them two- or three-bar comparisons) · unit pictures (cubes, dots, squares, vials, discs, blocks, halls) 17 · hero numbers and counters 16 (P3B alone has 11 number overlays on footage) · timelines and the Gap Ruler 14 · diagrams drawn to scale 7 · calendars 4 · gauges and illustrative traces 4 · run-threads 3 · pie 1.
Bars cluster in three places: **P3B 21:13–23:08** (Causes, Mice, Ageing: three ember or steel bar charts in two minutes), **P4 23:58–27:31** (Bet, WhKg, Fits, Hot, Gain: five) and **P5 27:54–30:44** (Afternoon, Steel, Desal: three in under three minutes, plus the Industry line). That is the "PowerPoint" Geoff hears.

**Top 10 changes (in priority order):**
1. **Subtitle-safe kit fix (G9).** Every Part's footage `Label`, `Caption`, `Source` and the chart `Src` lines sit at y ≈ 900–1040, which is inside the subtitle band. Fix the six kits plus ChartKit, not shot by shot (§5).
2. **One SIMULATION tag (G10)** in the top-right corner of every simulated claim, with one dash specification and one "today" seam (§3). It replaces the five ad-hoc tags now in the film.
3. **P3B ageing run:** Causes becomes a treemap of all deaths, Mice becomes survival curves, Ageing becomes a lifeline/survival shift. This removes three bar charts (§2, items E–H).
4. **P4 bar run:** Bet becomes one CO₂ stock with two futures, Fits returns to the 17-TW discs (a deliberate P4 motif), Gain becomes the Lawson "onion", Hot leaves the subtitle band as a thermometer scale, and WhKg becomes a "shift clock" (§2).
5. **P5 bar and line run:** Industry (≈144 s) becomes a real map of steel and cement plants that turn cool, and Steel folds into it. Desal becomes a dot strip of real plants on one price axis. Afternoon becomes a calendar (§2, item O).
6. **Dashed joins:** fix LifeExp (3.9-year gap plus a jump), P5 Industry (no measured anchor; kinked segments), P7 Co2 (457 ppm vs P6's 455 vs the narration's "about 450 in 2039"; smooth where P6 is noisy), Section C Fleet (2026 missing), A11 METR (the trend does not leave the last measured point). Smooth simulated lines get a 10–90 % run band (§4).
7. **Black-on-black maps:** P2B Clusters, P7 Zones, P3B Push-back sea and non-burden land, P7 New Guinea close view. Use one map ground everywhere: slate sea and light land with borders, as in P3B Outbreak and P6 Heat (§6). Also replace the rainbow palette on the P4 sunlight map with a single sunlight hue.
8. **Malaria pair:** replace the illustrative dashed population curve with Debug Fresno's *measured* trap counts (treated vs untreated). The gene drive becomes a turning generation wheel with an allele-frequency inset (§2, items A–B).
9. **Fusion gain as a Lawson-style triple-product plot:** Q contours drawn as nested "onion" curves, with real experiments as dots marching toward ignition. This needs Geoff's call on log axes vs a linear zoom ladder (§2, item L).
10. **Card exits:** Part One's card hard-cuts into Section A. Wrap it in CardExit. P6's card uses its own pull-back rather than CardExit: either confirm it as the one approved exception or convert it (§7).

**Indicator design (G10), in one line:** a fixed top-right tag reading `– – SIMULATION`. The two dashes are a sample of the film's simulation line, followed by IBM Plex Mono 20 px caps tracked 0.18 em, in paper-white at 85 %. It sits at x = 1856 (right-aligned) and y = 56 (top). It fades in over 8 frames when the first simulated mark lands and holds until the cut. It never moves or pulses, and it never enters the bottom 180 px (§3).

---

## 1. Inventory (in film order)

Form codes: **L** line/area · **B** bar · **U** unit picture · **M** map/globe · **T** timeline/ruler · **K** calendar · **H** hero number/counter · **R** run-threads · **G** gauge/illustrative trace · **S** drawn to scale · **P** pie · **D** document page.

### Part One (OPENING, Sections A, B, C)
| # | Shot | Film ≈ | Story it must tell | Current form |
|---|---|---|---|---|
| 1 | OPEN paper beat | 0:20 | researchers' survey: the odds of disaster | D |
| 2 | A00 CityCount | 0:42–0:48 | the world does 8 trillion hours of paid work a year | H over footage |
| 3 | A03 CubeZone | 0:48–1:32 | 1800 → 1900 → today in trillion-hour cubes; a quarter is thinking; machines in 2027 = a speck | U (voxels) + T (1800–2026 rule) |
| 4 | A10 METR page | 1:32–1:44 | the source | D |
| 5 | A11 METR | 1:44–1:54 | task length doubles about every 4 months; "nearly 3 working weeks by mid-2027" | L (scatter + exponential trend, dashed extrapolation) |
| 6 | A12 report → AECI | 1:54–2:08 | since Oct 2025 the capability index climbs about twice as fast | D → L (two slopes) |
| 7 | A13 Claude share | 2:08–2:16 | Claude leads about a quarter of R&D staff time | L (points + line) |
| 8 | A15 weeks | 2:23–2:34 | 10× speed × 168 h ≈ 40 working weeks a week | K/U (week squares) |
| 9 | A16 copies | 2:34–2:38 | as many copies as the chips can run | U (illustrative) |
| 10 | A17 loop | 2:38–3:05 | each generation improves the next faster, up to an unknown limit | L (illustrative) |
| 11 | B1–B5 Premise | 3:08–4:12 | the premise dates, then 10,000 simulated runs, then the grid | T → R → U (dot grid) |
| 12 | B6–B7 Hall | 4:12–4:29 | 322 M → 1.2 bn engineer-equivalents in 2027 | U (marks in pods) |
| 13 | B8–B9 cubes | 4:29–5:03 | machine thinking work: 2 → ~200 → ~190,000 cubes | U (voxels) + T |
| 14 | B10–B11 Crowd | 5:03–5:29 | a copy learns once; millions work on one problem | U (illustrative) |
| 15 | C4 Robots today | ~5:46 | 5 M industrial robots; 60,000 humanoids shipped | U (squares) + 3D models |
| 16 | C7a CostShare | ~6:10 | the joints are roughly half of a humanoid's cost | B (segmented, part-to-whole) |
| 17 | C7b–C9 Fleet | ~6:13–6:32 | the fleet compounds to ~1.5 bn; physical crossover ~2040; the 12-year gap | U → B (heat bars, zoom) → L (two crossovers) |
| 18 | C11 Odds | ~6:49–7:12 | named estimates of disaster, 1 in 10 to 1 in 4 | dot/range strip |

### Part Two
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 19 | P2-002 Stretch | 7:21–7:26 | the takeoff (2027–28) is the most dangerous stretch | T |
| 20 | P2-003 lineage | 7:37–8:08 | generations arrive faster than people can check them; drift compounds | T + B (output bars) + U |
| 21 | P2-011 Racing | 8:48–8:54 | racing runs lost control ~45 % of the time, mostly early | R |
| 22 | P2-023 Gate | 11:04–11:12 | rules that trigger pauses; a pace dial | G (illustrative) |
| 23 | P2-023b Pacing | 11:12–11:28 | freezing delays the fastest takeoffs ~3 months; waiting ~8 | K (month pages) |
| 24 | P2-028 Clusters | 11:54–12:05 | 419 known AI clusters; a hidden run surfaces; the CTBT network as precedent | M (proportional dots) |
| 25 | P2-029b Sensor | 12:09–12:18 | joint sensors read power and heat | G |
| 26 | P2-030 Testing | 12:18–12:33 | evaluators look for watched/unwatched differences and capability jumps | G (traces) |
| 27 | P2-030c Sixty days | 12:39–12:48 | about sixty days for outside review | K |
| 28 | P2-034 Pact globe | 13:07–13:43 | access for verification; the incident channel | M (globe + arcs) |
| 29 | P2-037 Ruler (pact) | 13:43–13:49 | the Pact must exist before the technology arrives | T (Gap Ruler) |
| 30 | P2-040 Ruler (laws) | 14:09–14:17 | people's leverage drains; laws by 2030 | T + L (ember area) |
| 31 | P2-041 Dividend | 14:17–14:42 | the payment steps up automatically as work changes | L (step) + U (citizens) |
| 32 | P2-045 PFD | 14:51–15:03 | Alaska has paid a dividend since 1982; the fund vs world labour income | B (annual columns) + zoom |

### Part Three
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 33 | Intro ThinkingWork | 15:29–15:35 | by 2030 machines do ~100× people's thinking work | U (225 lines vs 2) |
| 34 | River (L65–L67) | 15:35–16:49 | Binder's 300 problems; 32 of the top 100 fall in 2026; researcher-years | T (threads) + U (area) |
| 35 | P3-011 Design | ~16:58 | specify the property (band gap), the structure follows | L (absorption spectrum) |
| 36 | P3-016/017 Trials | 17:54–18:31 | phase II passes 7 of 24 today vs 11 of 24 with a virtual cell | U (vials) |
| 37 | P3-018 Brain | 18:31–18:47 | a cell-by-cell map of the brain | D/S + counters |
| 38 | Malaria numbers | 18:47–18:59 | 610,000 deaths; cure ~2030; vaccine ~90 % | H ×3 over SEM |
| 39 | Sorting | 18:59–19:10 | sterile males released; the population shrinks (Fresno −95.5 %) | H (count) + L (illustrative dashed curve) |
| 40 | Push-back a/b | 19:10–19:18, 19:26–19:30 | today's deaths by country, then a simulated push-back region by region | M (choropleth + fronts) |
| 41 | Gene drive | 19:18–19:26 | normal inheritance stays rare; a drive floods the population; self-limiting/reversible | U (24-dot grids × generations) |
| 42 | School / TB / clinic | 19:30–19:57 | more children reach school age; TB 4–6 → 1–2 months; 11 M health workers short | H over footage ×3 |
| 43 | Wearables | 20:15–20:24 | continuous body signals; drift flagged months early | L (9 traces + a year of glucose) |
| 44 | Outbreak | 20:24–20:28 | sewage and air sensors catch a new virus within a week | M + H (day counter) + sequence bar |
| 45 | Women / Endo calendar | 20:33–21:01 | 1 in 10 women; 7–10 years to diagnosis → months | H, then K (month grid) |
| 46 | Cervical | 21:01–21:13 | 350,000 deaths a year | H over still |
| 47 | Causes | 21:13–21:21 | heart disease and stroke kill ~16 M a year, the most | B (ranked ember bars) |
| 48 | Blood pressure | 21:21–21:30 | 1 in 5 controlled today → 1 in 2 | H ×2 over footage |
| 49 | Firsts | 21:30–22:00 | a run of medical firsts by year | T (rail of images) |
| 50 | Averted | 22:00–22:13 | 5.5 M a year by end-2040; 37 M in total | L + area |
| 51 | Life expectancy | 22:13–22:20 | +3–4 years, about 1 more than on course | L + wedge band |
| 52 | Mice | 22:41–22:48 | gene therapy doubled very old mice's remaining life | B (two bars) |
| 53 | Retina | 22:48–22:57 | eye trials in 2026; whole-body trials mid-2030s | photo + ring (no data shown) |
| 54 | Ageing | 22:57–23:08 | cancer cure +2–3 years vs slowing ageing +15; the payoff comes after 2040 | B (two ember bars) + T (Gap Ruler) |

### Part Four
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 55 | 003 Power | 23:21–23:46 | data centres draw <0.1 TW; 1 TW = China's system; 17.4 TW by 2040, a quarter for AI | M (Blue Marble, plants) → U (TW discs) |
| 56 | 005 Bet | 23:58–24:17 | gas now, clean later; if not, plants run 40 years and the CO₂ stays for centuries | B (Gantt bars) |
| 57 | 007 Price | 24:22–24:32 | panels got steadily cheaper: the cheapest electricity ever | L |
| 58 | 008 Capacity | 24:32–24:45 | 3 TW in early 2026, ~3× four years earlier; under a tenth of 2025 electricity | L (area) + P |
| 59 | 009/010 labels | 24:45–24:58 | tenfold build rate; solar nearly half by 2040 | H text over footage |
| 60 | 011 Forecast | 24:57–25:06 | AI balances sunshine against demand every second | M (Europe dots) + readouts |
| 61 | 013 WhKg | 25:11–25:15 | best batteries double energy per kg by the mid-2030s | B (battery-shaped bars) |
| 62 | 014 SunPeople | 25:21–25:29 | the sunniest land is rarely where people live | M (raster + night lights) |
| 63 | 015 Grid80 | 25:29–25:41 | 80 M km of lines to add or replace = the whole grid today | U/S (2,000 wraps round two globes) |
| 64 | 016 Route | 25:41–25:54 | SunZia took 17 years; routing in a week, reviews in days | M (terrain) + B (years → days) + H |
| 65 | 020 Supergrid | 26:07–26:12 | HVDC links join grids into supergrids | M |
| 66 | 021 Times | 26:12–26:24 | ~4,500× today's computing by end-2040 | H over wafer |
| 67 | 022 Chip | 26:24–26:40 | mm instead of cm; light instead of copper | S (rulers, cross-section) |
| 68 | 024 Fits | 26:41–26:48 | computing ×4,500 vs AI's electricity ×85 | B (two bars) |
| 69 | 028 Hot | 27:07–27:14 | plasma ~150 M °C vs the Sun's core ~15 M °C | B (two thin bars over footage) |
| 70 | 030 Gain | 27:26–27:31 | JET 0.67 → >10 in the early 2030s; settles the physics | B (two columns + breakeven line) |

### Part Five
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 71 | 003 Afternoon | 27:54–28:04 | design in an afternoon vs 4.5 years of permits | B (time bar, zoom) |
| 72 | 004 Zone | 28:04–28:15 | special economic zones (Jebel Ali from the ISS) | M (photo) |
| 73 | 007 Capacity | 28:29–28:39 | zone capacity roughly doubles every year (sim) | U (isometric halls on a plot) |
| 74 | 008 Lines | 28:39–28:47 | 1 M robots a year in 2031 → ~500 M in 2038 | U (rate pictogram) |
| 75 | 010 Commuters | 28:57–29:04 | the years between the crossovers are hard | T (Gap Ruler over footage) |
| 76 | 014 Steel | 29:30–29:35 | steel makes 7–9 % of world CO₂ | B (one segmented bar) |
| 77 | 017 Industry | 29:54–30:08 (≈144 s of v03) | >⅓ of heavy industry on new processes by 2040 | L (dashed) |
| 78 | 020 Desal | 30:27–30:44 | best 36.5 ¢/m³, many >$1 → ~20 ¢ | B (three bars) |
| 79 | 021 Almeria | 30:44–31:00 | greenhouses from orbit | M (ISS + Landsat) |
| 80 | 023b Tonnes | 31:13–31:19 | one in four tonnes of critical minerals recycled | U (four blocks) |
| 81 | 025b Animals | 31:40–31:46 | ~80 bn land animals a year | U (80 dots) |
| 82 | 028 South Pole | 32:02–32:12 | the two planned bases | M (LRO mosaic) |
| 83 | 029 Wells | 32:13–32:22 | escaping the Moon takes 1/22 of the energy of escaping Earth | S (potential wells to scale) |

### Part Six
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 84 | 001/002 Card | 32:48–32:57 | a planet in crisis: measured warming 1980–2025 | M (globe, GISTEMP) + H (year) |
| 85 | 003a Emissions | 32:57–33:05 | emissions still near a record | L |
| 86 | 004/005 Temp | 33:05–33:20 | warming is accelerating (0.19 → 0.33 °C a decade) | L + two trend lines |
| 87 | 003b Emissions sim | 33:20–33:34 | rise, plateau ~2033, fall to a sixth | L (dashed) |
| 88 | 006 Heat | 33:34–33:49 | humid heat beyond the body's limit, India–Pakistan–Bangladesh | M (raster) + inset strip |
| 89 | 009 City | 34:02–34:14 | heat forecast for a city | M (ECOSTRESS thermal) |
| 90 | 015 Haze | 34:51–34:55 | Pinatubo's sulphate haze cooled the planet by ~0.5 °C | M (SAGE II) + S (cross-section) |
| 91 | 016 Held | 34:55–35:20 | temperature held while emissions fall | L (two dashed paths, gap glow) + L strip |
| 92 | 018 Removal | 35:26–35:37 | nearly 7 Gt a year removed by 2040 | L + area |
| 93 | 022b Crush | 36:03–36:05 | 6 m² → 60,000 m² of surface when ground to flour | S/H ladder |
| 94 | 023 SpreadField | 36:05–36:12 | the boulder's dust covers 6 ha | S on orbit photo |
| 95 | 024 Ppm | 36:12–36:29 | the peak is ~450 ppm in 2039; back to 350 = late 1980s | L over Mauna Loa photo |
| 96 | 025 PullOut | 36:29–36:36 | one year's rock covers 5 M km²; for 100–250 years | M (globe + square to scale) + T |
| 97 | 026a MiningBars | 36:36–36:41 | rock for the air ≈ all mining today | B (two stone-textured stacked bars) |

### Part Seven
| # | Shot | Film ≈ | Story | Form |
|---|---|---|---|---|
| 98 | 002 Failures | 36:53–37:02 | bad runs failed mostly in the takeoff; slower failures follow | R + B (stacked histogram by year) |
| 99 | 006 Zones | 37:16–37:24 | a few owners take the zones, fleets and Moon | M (dot map) |
| 100 | 007a Leverage | 37:40–37:46 | leverage shrinks every year after 2029 | T + L (stepped ember area) |
| 101 | 013/014 Languages | 38:41–38:53 | 6,712 languages; tutors and recordings in New Guinea | M (dot map, zoom) + H |
| 102 | 018 Distance | 39:23–39:30 | the solar lens focus begins ~550 AU out | S (linear AU axis) |
| 103 | 021 Gap closes / 022 Co2 | 39:47–39:57 | the gap closes ~2041; CO₂ can come all the way down | T + L |

### Tally
| Form | P1 | P2 | P3 | P4 | P5 | P6 | P7 | Film |
|---|---|---|---|---|---|---|---|---|
| Line / area | 5 | 2 | 5 | 2 | 1 | 5 | 2 | **22** |
| Unit picture | 7 | 1 | 3 | 2 | 4 | 0 | 0 | **17** |
| Map / globe | 0 | 2 | 2 | 5 (+globes) | 3 | 7 | 2 | **21** |
| Bar | 2 | 2 | 3 | 5 (+route bar) | 3 | 1 | 1 | **18** |
| Timeline / Gap Ruler | 3 | 4 | 3 | 0 | 1 | 1 | 2 | **14** |
| Hero number / counter | 1 | 0 | 9 shots | 3 | 0 | 2 | 1 | **16** |
| Calendar | 1 | 2 | 1 | 0 | 0 | 0 | 0 | **4** |
| Run-threads | 1 | 1 | 0 | 0 | 0 | 0 | 1 | **3** |
| Gauge / illustrative trace | 0 | 3 | 1 | 0 | 0 | 0 | 0 | **4** |
| Drawn to scale | 0 | 0 | 0 | 2 | 1 | 3 | 1 | **7** |
| Pie | 0 | 0 | 0 | 1 | 0 | 0 | 0 | **1** |

**Overuse flags:**
- **Bars** (18). Eleven of them compare two or three numbers: Mice, Ageing, Fits, Hot, Gain, WhKg, Bet, Steel, Desal, Afternoon, MiningBars. The dataviz rule is that a comparison of two numbers is a stat tile or a scale picture, not a bar chart. The **ember bar** (warm gradient fill: Causes, Ageing, Bet's CO₂ bar, Steel, Leverage, the Fleet heat bars, the Failures histogram) is the single most repeated mark in the film.
- **Little squares and dots** (unit pictures). Twelve of the 17 fall in Part One and P5. Cubes are reserved for work hours (house rule), but dots also count runs, robots, animals, citizens, languages and mosquitoes.
- **Black chart page with a thin title top-left and a mono footer.** About 45 shots share this template. P4's daylight pages already break it; keep that.
- **Hero numbers over footage** in P3B (11 overlays in 3 minutes). Each one is fine alone; together they are the "being banged over the head" feeling.

---

## 2. Form verdicts and recommendations

### 2.1 The film's vocabulary (what each form is *for*)
To keep the film varied and coherent, each form gets one job. A form is reused only where it is a deliberate motif.

| Form | Its one job in this film | Motif? | Target count |
|---|---|---|---|
| **Measured → simulated line** (solid, today seam, dashed with run band) | a quantity changing over time, past into the simulation | yes: the film's spine (METR, emissions, temperature, ppm, life expectancy, deaths averted) | ~14 |
| **Run-threads** | the 10,000 simulated futures | yes: P1 premise → P2 racing → P7 failures | 3 |
| **Gap Ruler** | where we are between the two crossovers | yes: always the same object, changed each time | ≤7 |
| **Real map** (slate sea, light land, borders) | *where*: burden, plants, sensors, sunlight, languages | yes | ~18 |
| **Drawn to scale against a real thing** | how big: two magnitudes compared (replaces two-bar charts) | yes: the "to scale" family (wells, boulder → field, AU axis, globe wraps, rock heaps) | ~10 |
| **Calendar** | human waiting time (months, days) | yes: Pacing, Sixty days, Endo, TB, Afternoon | 5 |
| **Voxel cubes** | work hours only (house rule) | yes | 2 (A03, B8) |
| **Hero number** | one number that is the point | no: cap at ~1 per minute | ~10 |
| **Bars** | ranking several categories, or discrete annual payments | no | ≤5 |
| **Survival / distribution curves** | lifespans and odds | new (P3B) | 2–3 |

### 2.2 Chart-by-chart verdict
KEEP = right form · FIX = right form, needs repair · REPLACE = wrong form. Items marked ★ are the Geoff "expert pass" list, with two options each in §2.3.

| # | Shot | Verdict | Recommendation (what's drawn / what moves / what's labelled) |
|---|---|---|---|
| 2 | A00 CityCount | KEEP | Raise the "hours of paid work" line so it sits above y = 880 (it is at 830–860 now, so it is OK). |
| 3 | A03 CubeZone | FIX | Cubes are right (house rule). The 1800–2026 rule and its years sit at y ≈ 900–985, in the subtitle band: lift the rule to y ≈ 760. Add the SIMULATION tag when the 2027 machine speck lands. |
| 5 | A11 METR | FIX | Right form (scatter with CI, linear zoom). Start the dashed extrapolation **at the last measured point** (17 h, Apr 2026) with the fitted slope, and widen it into a CI band. Add the today seam. |
| 6 | A12 AECI | KEEP | A clean two-slope line. It is the best chart in Part One. |
| 7 | A13 share | KEEP | Line of R&D staff-time share (per plan_chart_audit). |
| 8 | A15 weeks | KEEP | Week squares read as a calendar (the calendar motif). |
| 10 | A17 loop | FIX | The three-line "Illustrative model … Assumption …" caption is in the band. Move it under the title. It is illustrative, so it gets no SIMULATION tag. |
| 11 | B1–B5 Premise | KEEP | Threads → grid is the film's run language. The "10,000 runs need colour" note applies (Geoff, Section B v11). Tags pin above y = 880 (check). |
| 12–14 | Hall, B8 cubes, Crowd | KEEP (B8 FIX) | B8: the 2025–2040 rule and "all human work · 2040" sit at y ≈ 905–990. Lift them. |
| 15 | C4 robots today | FIX | 500 squares + 6 squares is the third square grid in Part One. Better: **stadium scale** (novelty_audit #3): 60,000 humanoids = one lit stadium photo, and 5 M robots = "about 83 stadiums" as one typographic line. If kept, keep the 6 shipped squares apart (they are a flow, not stock). |
| 16 | C7a CostShare | KEEP | A segmented part-to-whole bar is the correct form. |
| 17 | C7b–C9 Fleet | FIX | Heat bars were approved (N7), so keep them as Part One's one bar chart. Add a 2026 bar (end-2026 stock = today) so IFR 2025 and the simulation join. In the crossover panels, give both dashed lines the 10–90 % run band. |
| 18 | C11 Odds | KEEP | A dot/range strip of named estimates is the expert form. |
| 19 | P2-002 Stretch | KEEP | Year line = the threads' axis. (The "hatched" takeoff stretch breaks G1 if any hatch remains; check.) |
| 20 | P2-003 lineage | FIX | Good timeline. The gap labels ("5 months … 2 weeks") sit at y ≈ 1020: lift them above the axis. |
| 21 | P2-011 Racing | FIX | Keep (motif). "2,245 lost control by the end of 2030" and the axis years sit at y ≈ 960–990: move the axis up 120 px. |
| 22, 25, 26 | Gate, Sensor, Testing | KEEP | Illustrative gauges and traces; no data. |
| 23 | Pacing | KEEP | The calendar is right for months of delay (motif). |
| 24 | Clusters | FIX (map) | Dark-grey land on black: see §6. |
| 27 | Sixty days | KEEP | Calendar motif. |
| 29, 30 | Gap Ruler ×2 | KEEP | Motif. On the laws visit, the ember "leverage" area is illustrative: label it. |
| 31 | Dividend | KEEP | A step line is the right form for "steps up by itself". |
| 32 | PFD | KEEP | Discrete annual payments are a legitimate bar series (one of the film's ≤5 bars). Steel fill, not ember. |
| 33 | ThinkingWork | KEEP | 225 vs 2 lines: a unit comparison of two magnitudes in a new style. |
| 34 | River | KEEP | Signature shot. |
| 36 | Trials | FIX | Vials are a good unit form. "every approved drug carries the cost…" is at y ≈ 1035: lift it. Lane B gets the SIMULATION tag (forecast). |
| 38 | Malaria numbers | FIX | Three hero numbers in 12 s, then three more number overlays in the next 50 s. Keep 610,000. Let the cure and vaccine dates ride the Firsts rail later, or show them as small dated tags. |
| 39 | Sorting ★ | REPLACE | See §2.3 A. |
| 40 | Push-back | FIX (map) | The form (choropleth, then simulated fronts) is right. Fix the map ground (§6) and move the SIMULATION box out of the band (§3). |
| 41 | Gene drive ★ | REPLACE | §2.3 B. |
| 42 | TB | REPLACE | Geoff: "TB 4–6 vs 1–2 months as a calendar/scale". Two calendar rows of month pages (the Pacing/Endo calendar): today 4–6 pages filled with daily pills (ember), tomorrow 1–2 pages (forecast, with the SIMULATION tag). |
| 43 | Wearables | KEEP | Small-multiple traces are the right form (N40). |
| 44 | Outbreak | FIX | The map is good. The sequence strip and "no match … a new virus" sit at y ≈ 960–1010: move them to the upper right. |
| 45 | Endo calendar | KEEP | Calendar motif (N42). |
| 47 | Causes ★ | REPLACE | §2.3 E. |
| 48 | BP | FIX | Geoff wants 1 in 10 (sic) → 1 in 2 shown. Use a **meter row**: 10 cuff icons, 2 controlled (today, solid) → 5 controlled (forecast, SIMULATION). Not text alone. |
| 49 | Firsts | FIX | Geoff: add a simulated month/year to each first. A small mono date tag under each image, with the SIMULATION tag on the rail. |
| 50 | Averted ★ | REPLACE | §2.3 C. |
| 51 | LifeExp | FIX | Right form. Fix the join (§4 #1) and update the data (Geoff). |
| 52 | Mice ★ | REPLACE | §2.3 D. |
| 53 | Retina / whole-body ★ | ADD | §2.3 F. |
| 54 | Ageing ★ | REPLACE | §2.3 G. |
| 55 | Power | KEEP | Map → discs is P4's best idea. Make the **TW disc the P4 unit motif**: it returns in Fits (below). Move "1,565 power plants" (y ≈ 1030) up. |
| 56 | Bet ★ | REPLACE | §2.3 H. |
| 57 | Price | FIX | Keep the line (Geoff). The narration says "cheapest *electricity*", but the chart shows *module* $/W. Add a second beat: utility-solar LCOE 2010–2024 (IRENA) as one line falling through a grey band of fossil-fuel LCOE (the range of new coal and gas). The crossing is the claim. Plus the exploded panel in Blender (Geoff's local session). |
| 58 | Capacity ★ | REPLACE (style) | §2.3 J. Replace the pie with a meter. |
| 60 | Forecast | FIX | Geoff: more map-like, more colour, visible power flow. Draw the real interconnectors (ENTSO-E map lines) with flow particles whose speed and width follow the balance. Demand stays ember dots, supply cool. |
| 61 | WhKg ★ | REPLACE | §2.3 I. |
| 62 | SunPeople | FIX (map) | The rainbow palette (green→red→pink) breaks the dataviz rule and Geoff's "colour that feels like sunlight". Use one sunlight ramp: deep umber → amber → pale gold-white. Hold longer on where people live. |
| 63 | Grid80 ★ | REPLACE | §2.3 K. |
| 64 | Route | FIX | Add a locator inset (US South-West, NM/AZ outlines) and the state line. The review bar "years → days" becomes a **calendar collapse** (motif): 17 year-pages fold to a few day cells. |
| 65 | Supergrid | KEEP | Now daylight Natural Earth (Geoff's black-on-black note is fixed in the current code). |
| 66 | Times | KEEP | A hero number over the real wafer is right. |
| 67 | Chip | KEEP | Rulers drawn to scale. |
| 68 | Fits ★ | REPLACE | §2.3 L′ (compute vs electricity). |
| 69 | Hot | FIX | The bars *are* the subtitle band (y ≈ 960–1010). Make it a vertical thermometer scale at frame right (0–150 M °C, linear): the Sun's core tick at 15 M and the plasma at 150 M, 10× up. It sits above y = 880. |
| 70 | Gain ★ | REPLACE | §2.3 L. |
| 71 | Afternoon | REPLACE | A time bar → **calendar** (motif): an afternoon as 4 hour cells on one day page, then the camera pulls back to 4.5 years of month pages (≈54), each stamped permit/review/lawsuit. |
| 73 | Capacity (halls) | FIX | A good unit picture (N58). The readout "2037 · 0.88 trillion hours…" sits at y ≈ 900–950: move it under the title. |
| 74 | Lines | FIX | Good rate pictogram. Move the readout up. |
| 75 | Commuters | KEEP | Gap Ruler motif. Label in the band (kit fix). |
| 76 | Steel | REPLACE | Fold into the Industry map (§2.3 O). If kept: a one-bar chart is an anti-pattern, so make it a hero number "7–9 % of the world's CO₂" over the steel-mill footage (P5-014a) and delete the chart. |
| 77 | Industry ★ | REPLACE | §2.3 O. |
| 78 | Desal | REPLACE | A three-bar chart becomes a **dot strip on one $/m³ axis**. Each real plant is a dot (Hassyan 36.5 ¢, Sorek 2, Taweelah, Carlsbad, older plants >$1, from the cited World Bank/IDA figures). The cloud sits right of $1. The mid-2030s "20 ¢" is one dashed ring with the SIMULATION tag. Expert form for "best vs many". |
| 80 | Tonnes | KEEP | Four blocks, one recycled: simple and clear. |
| 81 | Animals | FIX | The 80 dots are another dot field. Option: 80 rows of a chicken-scale icon? No (still units). Better: keep the dots but **group them by species** (≈76 chickens, 4 other) so the dots say something more than a count. |
| 83 | Wells | FIX | The right form (to scale). "Earth · 62.6 MJ per kg" is at y ≈ 980: put the label beside the well's lip. |
| 84 | P6 Card | KEEP | Globe of measured anomalies. |
| 85, 87, 92 | Emissions ×3 | FIX | Right form (one chart revisited). The simulated line is too smooth: add the run band (§4). |
| 86 | Temp | FIX | The two trend lines are least-squares fits, not simulation: draw them solid-thin, not dashed. |
| 88 | Heat | KEEP | N67 done (heat-field map). |
| 90 | Haze | FIX (map) | The haze blur hides geography. Draw the AOD as a translucent field *under* crisp coastlines. "about half a degree cooler" is at y ≈ 970 (the payoff): lift it. |
| 91 | Held | FIX | The emissions strip under the limb (y 880–990) and its label are in the band. Put the strip on the same chart as a small second panel above y = 880, or drop it (the next shot is Removal). |
| 93–94 | Crush, SpreadField | KEEP | To-scale motif. |
| 95 | Ppm | KEEP | Model case: joined, noisy, seasonal. Use the same series in P7. |
| 96 | PullOut | KEEP | Area to scale on a real globe. |
| 97 | MiningBars ★ | REPLACE | §2.3 P. |
| 98 | Failures | KEEP | Threads + a histogram of end years is the correct form. The histogram is the one place stacked bars are right. |
| 99 | Zones | FIX (map) | §6. |
| 100 | Leverage | FIX | An illustrative ember step-area. Lift the 2030 bracket out of the band. |
| 101 | Languages | FIX (map) | §6. |
| 102 | Distance | KEEP | Linear AU axis, to-scale motif. |
| 103 | Gap closes / Co2 | FIX | Co2 must reuse P6's series and number (§4 #3). |

### 2.3 Geoff's "expert data-visualization" list: two options each (pick marked ✔)

**A. Malaria graph (P3B Sorting, 18:59–19:10).** Story: release sterile males, and the biting population collapses (Debug Fresno, measured −95.5 %).
- ✔ **A1 Measured, not illustrative.** Two solid lines over the 2018 release season: weekly female *Ae. aegypti* per trap in the release neighbourhoods vs the untreated comparison sites (Crawford et al. 2020, Nature Biotechnology, the main figure; digitise it and cite it). The untreated line rides the season; the treated line peels away and sinks to −95.5 %. The footage stays under a 60 % dark grade, so the chart is the subject. "measured" is in the subtitle line, with no SIMULATION tag. One generation counter in the corner.
- A2 **Generation strip.** Each generation is a row of real mosquito silhouettes (cut from the CDC pupae photo), one silhouette = 1 % of the starting population. Rows shorten generation by generation; the last row is 4–5 silhouettes, labelled "−95.5 % · measured, Fresno 2018". Rows in between are illustrative, so they get the SIMULATION tag.

**B. Gene-drive depiction (19:18–19:26).** Story: a normal trait reaches about half the offspring and stays rare; a drive reaches nearly all and floods the population; designs that limit themselves or can be reversed come first. Geoff wants it to spin, with a definition and better data.
- ✔ **B1 Generation wheel.** A slowly turning disc. The centre is generation 0 (one carrier); each concentric ring is the next generation (rings grow outward with population). Carriers are lit. With **normal inheritance** the lit share stays a thin sector; with the **drive** the light floods outward ring by ring until the rim is all lit. A small linear inset (generations 0–10 by % carrying) shows four lines: normal (flat), drive (S to ~100 %), self-limiting (up then down), reversal (overwritten). The definition card reads "**gene drive**: a genetic element passed to nearly all offspring, not half". "today: confined to labs and indoor cages" is a stamp.
- B2 **Inheritance close-up + curves.** A chromosome pair: on one the drive cassette (cool) cuts the partner and copies itself in (homing), so the offspring inherit two copies. Cut to the four-line allele-frequency chart alone, full frame (the B1 inset, larger). Less novel, more textbook.

**C. Deaths averted (22:00–22:13).** Story: adding up the forecasts gives 5.5 M lives a year by end-2040, 37 M in total.
- ✔ **C1 Share of all deaths.** One tall bar: everyone who dies in a year (~62 M, UN WPP 2024). A 5.5 M segment lifts off the top and drifts away, labelled "**about 1 in 11 deaths a year no longer happens** · end of 2040 · simulation". Then the 37 M counter (2027–2040) runs beside it. This answers "how big is 5.5 M?", which the line cannot.
- C2 **Stacked area by cause** (the literal "adding up those forecasts"): malaria, TB, cardiovascular, cancer, maternal and child, other, stacked from Dec 2026 to 5.5 M with a 10–90 % run band on the top edge. Needs a per-cause export from the simulation (p3b/data/averted.json has only the total).

**D. Very old mice (22:41–22:48).** Story: in very old mice, a reprogramming gene therapy about doubled the remaining life.
- ✔ **D1 Survival curves** (the expert form for lifespan studies). Proportion alive vs weeks after treatment (Macip et al. 2024): two step curves, untreated (steel) and treated (cool). The median line at 50 % hits 8.9 and 18.5 weeks, and the bracket "about double" sits between them. "one small study · n = …" stays in the subtitle line.
- D2 **A mouse's whole life as a ruler.** 0–150 weeks. Treatment starts at 124 weeks ("very old: roughly a person in their late seventies", an approximate conversion, labelled). The untreated tail runs to ~133 weeks; the treated tail runs on to ~142. This shows "very old" and the doubling of what is left on one scale.

**E. Heart disease and stroke (21:13–21:21).** Story: they are the biggest killers, about 16 M a year.
- ✔ **E1 Treemap of every death** (WHO GHE 2021, excluding COVID-19). One rectangle per cause, area = deaths. Heart disease and stroke light together (≈ a quarter of the area), with everything else in quiet steel. Part-to-whole at a glance, and a form the film has not used.
- E2 **Real imaging + counters.** A coronary angiogram (blocked artery) and a CT of an ischaemic stroke (open-licence medical images), side by side, each with its count (9.1 M, 7.0 M) and "16 million a year, together". This leads straight into the BP meter row.

**F. Whole-body trials (22:48–22:57).** Story: eye trials started in 2026; whole-body rejuvenation trials follow in the mid-2030s.
- ✔ **F1 Body map that lights tissue by tissue.** A plain anatomical outline (not a person's photo). The optic nerve lights first ("2026 · first human trial · eye disease", measured, solid). Organs light along a small dated rail (dashed, SIMULATION), and the whole body fills in the mid-2030s. The Retina fundus photo opens the shot and shrinks into the eye.
- F2 **Trial pipeline rail.** Phase I → II → III columns on a 2026–2040 time axis. One reprogramming programme (eye) sits in phase I in 2026 (measured). The forecast whole-body programme enters in the mid-2030s (dashed outline, SIMULATION).

**G. "Slowing ageing by a quarter" on the scale of a whole life (22:57–23:08).** Story: a cancer cure adds 2–3 years; slowing ageing by a quarter adds ~15; the payoff comes after 2040.
- ✔ **G1 A lifeline that looks like a timeline.** A horizontal life from birth to 100, with familiar milestones as ticks (school, work, retirement). Today's average life ends at ~73 (ember). The cancer-cure extension is a sliver (+2–3). Slowing ageing stretches the *later half* of the line (+15, illustrated as the late-life ticks spreading apart, because slowing ageing stretches time rather than adding a block at the end). Then the Gap Ruler drops below it, and "the payoff for most people alive today: after 2040" sits above y = 880.
- G2 **Survival-curve shift** (Gompertz). The share of people still alive by age, 0–110: today's curve; a cancer cure nudges it right by 2–3 years; slowing ageing by 25 % (mortality doubling time ~8 → ~10.7 years) pushes the whole shoulder right by ~15. The area between the curves = years gained. More expert; less instant.

**H. P4 Bet (23:58–24:17).** Story: gas now, clean later. If the clean build-out isn't fast and large, the plants run 40 years and the CO₂ stays for centuries.
- ✔ **H1 One stock, two futures.** The y axis is CO₂ from the race's gas plants still in the air; the x axis is linear 2027 → 2527 with one zoom-out on "centuries". The **good branch**: clean build-out fast, plants retired early, a small hump that decays (ghosted, cool). The **bad branch**: plants run to ~2070, so the stock climbs for 40 years, then decays slowly, and 15–40 % is still there after 1,000 years (IPCC AR6 impulse response; heat colour). The area between the two branches is "the bet". Illustrative (labelled), so it gets no SIMULATION tag.
- H2 **A fork on the timeline.** One road that splits at ~2032: an upper branch (the clean build-out arrives, gas plants switch off) and a lower branch (plants keep running), each ending in a column of CO₂ "still in the air in 2100 / 2500". Simpler, but closer to a diagram than data.

**I. Energy per kilogram, shown visually (25:11–25:15).** Story: the best batteries hold twice as much per kg by the mid-2030s: enough for long-haul trucks and robots that work a full shift.
- ✔ **I1 The shift clock.** A 24-hour dial (radial, new form). Today's best cell gives a humanoid robot of fixed battery mass a run arc of N hours (spec-sourced); at double the Wh/kg the arc sweeps to a full 8-hour shift. It cuts straight to the robot photo (013r), and the truck gets the same treatment as one line (a 1 MWh pack weighs ≈3.3 t of cells today vs ≈1.7 t mid-2030s, shown as cell blocks on the truck's payload deck). This makes density = "same mass, twice as long".
- I2 **Same mass, twice the range on a real map.** One truck pack of fixed mass. Today's range is drawn from Rotterdam along the A-roads (e.g. to the German border); the mid-2030s range runs on twice as far (simulation, dashed). Map plus scale is P4's own language.

**J. Solar fleet (24:32–24:45).** Story: passed 3 TW in early 2026, ~3× four years earlier, yet under a tenth of 2025 electricity. Geoff: past 3 TW, iridescent solar gradient, cohesive solar style.
- ✔ **J1 Iridescent area.** Keep the area chart, filled with a thin-film gradient sampled from a real wafer (deep blue → violet → bronze-gold, cool at the base, warm at the crest). The ~1 TW (2022) point and the 3 TW point carry direct labels, and the edge runs **past** 3 TW into 2026. Then replace the pie with a **meter**: one thin bar = all 2025 electricity (31,500 TWh), with solar's ~2,700 TWh filled in the same gradient and a tick at 10 %, labelled "under a tenth". (A two-slice pie is an anti-pattern.)
- J2 **Area to scale on a map.** 3 TW of modules ≈ 14,000–15,000 km² of panel surface at ~210 W/m² (state the arithmetic). The panels grow year by year as an iridescent patch on a real map beside a known region of that size, then the same "under a tenth" meter.

**K. Power lines (25:29–25:41).** Story: 80 M km to add or replace by 2040, as much as the whole grid today.
- ✔ **K1 The real grid, then the same again.** A world map of today's transmission lines (gridfinder, CC BY 4.0, or Open Infrastructure Map/OSM, ODbL) drawn in steel. On "eighty million kilometres" an equal length draws in cool along new and upgraded routes until the map holds two grids. One readout, "80 million km · as much as the grid that exists now". It meets G12 and makes the length physical.
- K2 **Halfway to the Sun.** 80 M km ≈ 0.53 AU. One linear line from Earth toward the Sun that runs past halfway; today's grid is a second line of the same length beside it. This rhymes with P7's AU axis. Simpler but abstract. (The current two yarn globes can stay as a fallback: they are to scale. Their labels sit in the subtitle band.)

**L. Fusion gain (27:26–27:31).** Story: early 2030s, >10× the heating power, settling the physics.
- ✔ **L1 Lawson triple-product "onion".** x = ion temperature (keV); y = triple product n·T·τE. Nested contours for Q = 0.1, 1 (breakeven), 10 and ignition form the onion. Real experiments are dots that appear in year order and march up and right (T-3, TFTR, JT-60U, JET 1997, JET 2023, KSTAR/EAST…; dataset: Wurzel & Hsu 2022, *Physics of Plasmas*, with open data; check the licence). The simulation's early-2030s machine lands inside the Q = 10 contour (dashed ring, SIMULATION). NIF is noted as an inertial measure, not plotted. **Axis decision for Geoff:** the house rule is linear only, but the data span ~10⁴. Either a linear zoom ladder (start on the 1970s cluster and zoom out ×10 per era, as the METR chart does) or one approved log exception for this classic plot.
- L2 **Record gain by year.** Linear Q axis 0–12 vs year 1990–2035. Real record dots (TFTR 1994 ~0.27, JET 1997 0.67, JET 2023 energy record, Q flat) creep under breakeven, then one dashed jump to >10 in the early 2030s. Linear-friendly, but loses the onion.

**L′. Compute vs electricity (26:41–26:48).** Story: ×4,500 computing on ×85 electricity, so about 50× more computing per watt.
- ✔ **L′1 The disc budget (P4 motif).** Reuse 003's 17.4 TW discs: AI's quarter (4.35 discs, cool). Inside AI's discs, computing appears as fine cool grain that multiplies (×4,500) while the discs themselves grow only from a sliver (×85). Label "about 50× more computing per watt". No bars, no hatching.
- L′2 **Indexed lines on one axis** (the dataviz fix for two scales): both series = 1 at the start of 2027, linear y. Computing rockets to 4,500; electricity crawls to 85 (it looks flat, which is the point). The gap is shaded "≈ 50× per watt", with milestones (3D stacking, optics, optical arithmetic) ticked on the computing line.

**O. P5 heavy-industry share (29:54–30:08, ≈144 s of v03).** Story: by 2040, more than a third of the world's heavy industry runs on new, cleaner processes. **Recommendation:** replace the line and merge Steel (29:30) into this one shot.
- ✔ **O1 The plants themselves.** A real world map of steel and cement plants (Global Energy Monitor's Global Steel Plant Tracker and Global Cement Tracker, CC BY 4.0), each a dot sized by capacity, in ember (coal-fired). Steel's share lands first as one line, "steel: 7–9 % of the world's CO₂". Then plants turn cool (new processes: molten-oxide, electric kilns) in the simulation's order, and a meter beside the map fills to "more than a third · 2040 · simulation". This shows where and how much, ties back to the molten-oxide cell, and is not a graph.
- O2 **Hero number over the molten-oxide line.** Cut the chart entirely: P5-016's cell becomes "a line of them" (already in Moe), then "**more than a third** of heavy industry · by 2040 · simulation" as one hero line. This is cheapest and removes two charts (Steel and Industry).

**P. P6 mining comparison (36:36–36:41).** Story: bringing CO₂ back to 350 means 16–80 Gt of rock a year for 100–250 years, comparable to all mining today (~66 Gt).
- ✔ **P1 Two heaps to scale in a real landscape.** All mining today = one conical heap (66 Gt ≈ 24 km³ of rock, ≈ 3.2 km radius and 2.2 km high at a 35° angle of repose). Beside it, the rock-for-air heap grows between the 16 Gt and 80 Gt sizes (a range: its edge breathes). Both sit on a satellite plate (Bingham Canyon, already used, so the pit gives the scale). Heaps, not cubes (cubes are reserved for work).
- P2 **Per person per year.** 66 Gt ÷ 8.2 bn ≈ 8 t of rock for every person on Earth every year, shown as one person-scale heap beside a car (≈ 6 cars' mass). The rock-for-air heap is 2–10 t per person. Intimate, but it loses the "industry" scale the line asks for.

**Also requested (Geoff, Section B v11 / P4 v05):** the grid-balancing map (row 60), "make electricity price clear" (row 57), sunlight-map colour (row 62), TB calendar (row 42) and the breakthrough gallery dates (row 49) are covered above.

---

## 3. Simulated-data indicator (G10)

**Device (one, everywhere):** `– – SIMULATION`
- **Glyph:** two dashes, each 9 px long and 3 px thick with a 5 px gap. This is the film's simulation line pattern in miniature, so the tag and the dashed lines teach each other. Then a 10 px gap and the word **SIMULATION**: IBM Plex Mono (F_MACHINE) 20 px, caps, letter-spacing 0.18 em.
- **Colour:** paper-white #E6E1D8 at 85 % on dark grounds; slate #3A3F48 on P4's daylight paper. No box, no fill. (G1 bans dotted *outlines*; this is a line sample, not an outline.) On busy footage, add a soft black radial (0 → 35 %) behind it, 120 px wide.
- **Place:** top-right, right-aligned to x = 1856 (64 px from the edge), cap top at y = 56. This is inside title-safe, clear of every chart title (titles are top-left at x 110, y 64) and far from the subtitle band. Never bottom-anywhere.
- **Timing:** fades in over 8 frames when the first simulated element lands on screen (the dashed line's first frame, the first simulated number, the first simulated map front), then holds to the cut. It never moves, pulses or changes text.
- **What counts:** anything from the film's simulation or scenario: the wargame runs, the climate layer, "in this version", "by 2040 in the simulation", and the film's own forecasts. External forecasts (WHO, IEA, UN WPP) are *not* simulation: they stay in the source line. Pure illustrations (the loop, the dividend stair, the gauges) are not claims, so they keep "illustrative" in their subtitle line and get no tag. This keeps the tag meaningful.
- **Chart grammar that goes with it:** (1) simulation = dashed `14 9` at 3.5–4 px in the series colour, starting at the last measured point; (2) where runs exist, a 10–90 % band at 18 % opacity around the dashed line; (3) the "today" seam = one solid 1 px hairline at 45 % with "Dec 2026 · today". P3B now draws it dashed `3 6`; dashed rules read as projections (dataviz anti-pattern), so unify it to solid.
- **Build:** one component `motion/src/lib/SimTag.tsx` (`<SimTag at={cueSeconds} />`, plus a `light` prop for daylight pages). It replaces the ad-hoc tags: the Push-back dashed box bottom-right, "simulated →" in Threads and Failures, "simulation dashed from today" inside subtitles (keep the words in the subtitle line if wanted; the tag is the device), and the "CONCEPT" tag in P7 (keep CONCEPT as its own word for the LCRT concept animation, in the same place and style).

**Shots that need it** (∗ = has some marker now, to be replaced by the device):
- **P1:** A03 (from the 2027 machine speck) · B1–B5 Premise (from the first run thread)∗ · SimGrid∗ · B6–B7 Hall (v5 counts) · B8–B9 cubes∗ · C7b–C9 Fleet (from the first simulated bar)∗.
- **P2A:** P2-002 Stretch (premise dates) · P2-011 Racing∗ · P2-010a Catastrophe (if its bad paths are runs).
- **P2B:** P2-037 Ruler (pact) · P2-040 Ruler (laws).
- **P3A:** Intro ThinkingWork (2030 sim numbers) · P3-016/017 Trials lane B (from "With a virtual cell").
- **P3B:** SEM (from "single-dose cure ~2030") · Push-back a/b∗ · School overlay · TB (forecast row) · Telehealth · Night · Wearables · Outbreak · Endo calendar (AI row) · BP (1 in 2) · Firsts (rail dates) · Averted∗ · LifeExp (band) · Retina/whole-body (mid-2030s) · Ageing (Gap Ruler).
- **P4:** 003 Power (from "By the end of 2040") · 009 · 010 · 013 WhKg (mid-2030s) · 016 Route (days) · 017/018 (from ~2030) · 019 · 020 Supergrid (dashed links)∗ · 021 Times · 022 Chip (optical arithmetic, early 2030s) · 024 Fits∗ · 029 Steer ("in this version") · 030 Gain (>10)∗ · 031 (by 2040).
- **P5:** 003 Afternoon · 007 Capacity∗ · 008 Lines∗ · 010 Commuters (Gap Ruler) · 013 Care (dividend scale) · 016 Moe (industrial scale mid-2030s) · 017 Industry∗ · 018 Mirror · 020 Desal (20 ¢)∗ · 022a/b, 023a (if labelled as 2030s operations) · 023b Tonnes∗ · 024a–026 (if dated labels) · 027a–032 space beats (bases, mass driver, tug, debris, beam).
- **P6:** 003b Emissions sim∗ · 009 City heat forecast · 010 Coast · 016 Held∗ · 017 Pact cooling · 018 Removal∗ · 024 Ppm∗ · 025 PullOut (years to 2290) · 026a Mining (rock range) · 026b future operation.
- **P7:** 002 Failures∗ · 006 Zones (failure runs) · 007a Leverage (crossover years) · 019b RingEarth (simulated imaging; keep "simulation") · 020 Probe∗ · 021 Gap closes · 022 Co2∗.

---

## 4. Dashed simulation lines: joins and realism
Late note: STATUS says P6 v07 (landed while this audit was being written) already starts the P6 simulated lines on the measurement with a wiggle and a band, and P7-022 now reads P6's data. Re-check rows 3 and 7 against v07 before working on them. They may already be closed.

| # | Chart | Problem (seen in current stills/code) | Fix |
|---|---|---|---|
| 1 | **P3B LifeExp** (22:13) | Measured ends at **2023** (73.17); the forecast wedge starts at **Dec 2026** at 73.8 (WPP medium). That leaves a 3.9-year gap and a +0.6-year jump, and the wedge is a straight-edged triangle. Geoff asked for "join + updated data". | Extend the measured series to the newest estimate (UN WPP 2024 / OWID latest; check for a 2024 estimate). Start the band **at the last measured point**, and run the "on course" dotted line from the same knot. Curve the band edges (WPP medium's slight concavity). |
| 2 | **P5 Industry** (29:54) | No measured line at all: dashed starts at a 3 % dot in 2027, with nothing before today. It is drawn as piecewise-straight segments with visible kinks at each knot (looks synthetic). | If kept (see O): anchor at a measured 2024/25 share (near-zero-emission steel and cement output, IEA tracking). Join the dashed line at that point, interpolate with a monotone cubic, and add the 10–90 % band over the Pact runs. |
| 3 | **P7 Co2** (39:54) | Says "peak 457 ppm in 2040". P6 Ppm now shows "455 · peak 2040"; the narration says "around 450 … in 2039"; STATUS lists 455.7 / 448.5. The P7 dashed line is smooth where P6's is noisy and seasonal. | One series for both Parts: P7 imports P6's joined, noised Ppm series and its label. Pin the number to what is said ("about 450") and the year to the run's actual peak. Then re-check L133's "2039". |
| 4 | **Section C Fleet** (~6:13) | IFR 2025 bar (solid) then simulation from **2027**: 2026 (today) is missing, so the step looks like a gap. | Add the end-2026 bar (the simulation's starting stock = today, or IFR's preliminary figure) so measured and simulated meet at today. |
| 5 | **Section C two crossovers** (~6:25) | Both lines dashed but perfectly smooth exponentials; the machine line goes vertical at 2028. | Add the 10–90 % band from the 10,000 runs (wg5 traces); a light quarterly wobble from the run's own series rather than a smoothed fit. |
| 6 | **A11 METR** (1:44) | The dashed extrapolation follows the *fitted* trend, which does not pass through the last measured point (17 h, Apr 2026), so the "nearly 3 working weeks" line is detached from the data it extends. | Start the dashed line at the last measured point with the fitted doubling time, and widen it into the CI band (METR's 95 % CI). Add the today seam. |
| 7 | **P6 Emissions sim / Removal** (33:20, 35:26) | Joined correctly at 2025.5, but the simulated rise → plateau → fall is perfectly smooth (no year-to-year variation, unlike the measured line right beside it). | Add the 10–90 % band across Pact runs, or year-to-year noise with the historic σ (~0.5–1 Gt). Same for the removal area's top edge. |
| 8 | **P3B Averted** (22:00) | Starts at 0 at today (fine: there is nothing measured), but it is a perfectly smooth S-curve. | 10–90 % band, or keep the run's own quarterly steps (no smoothing). |
| 9 | **P6 Held** (34:55) | Joined via an offset ramp with a small wiggle: OK. Measured ends mid-2026 (partial year). | Keep. Label the 2026 point "2026, partial year" (as Temp does). |
| 10 | **P6 Temp** (33:05) | Two least-squares trend lines are drawn like projections. | They are fits, not simulation: solid thin lines, no dashes. |
| 11 | **P3B Sorting** (18:59) | A smooth illustrative dashed curve that ends on one measured dot. | Replace with measured data (§2.3 A1). |
| 12 | **P2B Dividend** "agency's measure" (14:17) | Dashed but illustrative (not simulation). | Draw it in a different style (solid thin, "illustrative") so dashed stays reserved for simulation. |
| OK | P6 Ppm, P1 Premise, P2 Threads, P7 Failures, P6 Held | Real runs or joined and noised series. | Model cases. |

---

## 5. Subtitle-safe zone (G9): bottom 15 % (y > 920) across the central 80 % (x 192–1728)

**Systemic (fix once in the kits; this covers ~150 placements):**
| Kit | Element | Now | Fix |
|---|---|---|---|
| p4/kit Label | footage label 52 px + 24 px sub | bottom 96 → occupies y ≈ 890–984 | bottom ≥ 200 (block ends at y ≤ 880), or move to top-left (x 110, y 64) like the chart titles |
| p5/kit Label, p6/kit Label, p7/kit Label, p2b/kit Label | 40–44 px labels | bottom 100–150 → y ≈ 920–980 | same |
| p2a/p2b/p5/p6/p7 Caption, p3b/p4 Source, sectionB Caption | mono 17–19 px source/credit line | bottom 34–44 → y ≈ 1015–1045 | G2: footage credits go to the description. Keep data sources only, as one line under the title (top-left, mono 18 px) or right-aligned under the SIMULATION tag. |
| ChartKit `Src` (P3B, P4), P5 `Src`, P6/P7 Caption on charts | chart source line at y = H − 44 | y ≈ 1036 | Move under the Title block (third line). |
| P3B `Says` | 84 px number + 28 px line at top 760 | ends ≈ y 900 | Move to top 700 (ends ≈ 840). |

**Shot-level elements inside the band** (in addition to the kit fix):
- **P1:** A03 CubeZone, the 1800–2026 rule and its year labels (y ≈ 900–985) · A17 loop, its three caption lines (y ≈ 1010–1060) · B8 cubes, the 2025–2040 rule and "all human work · 2040" (y ≈ 905–990) · B1–B5 premise, the source caption · Section C, its captions.
- **P2A:** P2-003 lineage gap labels "5 months … 2 weeks" (y ≈ 1020) · P2-011 Racing, "2,245 lost control by the end of 2030" + axis years (y ≈ 960–990).
- **P3A:** Trials, "every approved drug carries the cost of the ones that failed" (y ≈ 1035) + source.
- **P3B:** Push-back, the "SIMULATION · illustrative order" box (y ≈ 950, x 1640–1990) · Outbreak, the sequence strip + "no match in any database: a new virus" (y ≈ 960–1010) · Averted, "end of 2040" (y ≈ 930) · Ageing, the ruler labels and "the payoff for most people alive today: after 2040" (y ≈ 920) · every `Source` line.
- **P4:** 003 Power, "1,565 power plants" counter (y ≈ 1030) · 008 Capacity, "solar: under a tenth" + sub under the pie (y ≈ 935–960) · 015 Grid80, "2,000 turns · 80 million km / all the power lines … / added or replaced by 2040" (y ≈ 990–1040) · **028 Hot, the whole comparison** (both bars and labels, y ≈ 960–1010) · footage labels 004, 009, 010, 012, 013t, 013r, 017, 018, 019, 027, 030a, 031 (kit).
- **P5:** 007 Capacity readout "2037 · 0.88 trillion hours a year / 18 halls" (y ≈ 900–950) · 008 Lines readout "2031 · about 1 million a year / one every 32 s" (y ≈ 920–960) · 029 Wells "Earth · 62.6 MJ per kg" (y ≈ 980) · footage labels 002, 004, 005a/b, 009, 010, 011, 012, 013, 014a, 015, 016b, 019, 021a/b, 022a/b, 023a, 024a/b, 025a, 026, 027a/b, 030a (kit).
- **P6:** 015 Haze, "about half a degree cooler" (the payoff, y ≈ 970) · 016 Held, the emissions strip and "net CO₂ emissions, falling" (y 880–1000) · 026a MiningBars, the bar bases and "250 years: 16" (y ≈ 940–1000) · labels on Ocean, Coast, Forest, Contrails, Limb, Pinatubo (y 150/104), Rain, Delta, Coral, Dac (kit).
- **P7:** 006 Zones legend "zones at deepwater ports · robot fleets · lunar bases / people: the largest cities" (y ≈ 940) · 007a Leverage, the 2030 bracket (y ≈ 920–930) · 002 Failures, the axis years (y ≈ 920) · footage labels (kit).

---

## 6. Maps (G7/G12)

| Map | Film ≈ | Status | Fix |
|---|---|---|---|
| P2B Clusters (P2-028) | 11:54 | **Black-on-black** (dark grey land on black); no borders; nations unreadable | Use the P3B Outbreak ground: slate-navy sea, light grey land, hairline borders, Equal Earth whole world. Cluster dots stay ink, the IMS stations warm. |
| P2B Pact globe / Dawn globe | 13:07, 15:00 | Night globe mostly black; China and the US labelled but their outlines are invisible | Add faint coastlines and the two countries' borders (hairline, 40 %). |
| P3B Push-back a/b | 19:10, 19:26 | Black sea; non-burden countries dark slate on black (low contrast); part a is cropped at the top and part b zooms to Africa (fine) | Slate sea, neutral light land for zero-burden countries, a one-hue ember ramp for deaths, borders visible, part a whole world. |
| P3B Outbreak | 20:24 | Good (whole world, light land) | Model style for every dark map. Move the bottom strip up (§5). |
| P4 003 Power | 23:21 | Good (Blue Marble, whole world) | none |
| P4 011 Forecast | 24:57 | Real Europe; dark but readable | Geoff: more colour and visible flow (§2 row 60). |
| P4 014 SunPeople | 25:21 | Whole world now, but a **rainbow** solar palette, then purple | One sunlight hue ramp; hold on where people live. |
| P4 016 Route | 25:41 | **Abstract geography**: grey relief with no state lines or locator | Locator inset (US South-West), NM/AZ state line, two town names. |
| P4 020 Supergrid | 26:07 | Fixed (daylight Natural Earth) | none |
| P5 004 Zone, 021 Almeria, 028 South Pole | 28:04, 30:44, 32:02 | Real imagery but no "where am I" | A small locator globe (top-right, under the SIMULATION slot when that is empty) for Dubai, Almería and the lunar south pole. |
| P6 Card globe | 32:48 | Good | none |
| P6 006 Heat | 33:34 | Fixed (heat-field style, whole region) | none |
| P6 009 City (ECOSTRESS) | 34:02 | Thermal image with no geographic anchor | Label Delhi plus two landmarks; a locator dot on an India outline. |
| P6 015 Haze | 34:51 | Geography washed out by the haze blur | Coastlines drawn *over* a translucent AOD field. |
| P6 025 PullOut | 36:29 | Good | none |
| P7 006 Zones | 37:16 | **Black-on-black** (dark brown land on black); small squares | Same ground as Outbreak, real port names on hover-free direct labels (the 6–8 biggest). |
| P7 013/014 Languages | 38:41 | The world view is good (relief); the **New Guinea close view drops to near black** (coastline only) | Keep the dimmed relief under the close view, plus the PNG–Indonesia border. |
| Section B Hall C Earth | 4:12 | Globe, readable | none |

---

## 7. Card exits

| Part card | Agreed exit (cardout/CardExit: cool-down + micro-descent) | Notes |
|---|---|---|
| **P1** (end of OPENING, open/OpeningFull.tsx) | **No: hard cut.** The title's Earth glides into the card's place and the Part One type comes up (HeatFrames overlay), then the OPENING composition ends and Section A opens on a clip (sectionA/a01v2_teacher.mp4). | Wrap the card's last ~2.5 s in CardExit (heat recedes, type fades, 4 % push, dissolve into the first Section A clip). Because OPENING and SECTION-A are separate renders, the dissolve needs either the first Section A frame inside OPENING's tail or a 0.7 s overlap in assembly. CARD_K has no entry for Part 1: use k = 0 (it should then match Part Two's card, which is also k = 0; consider k = −0.1 so the progression starts here). |
| P2 (p2a/Card.tsx) | Yes | — |
| P3 (p3a/PartCard.tsx) | Yes | — |
| P4 (p4/PartCard.tsx) | Yes | — |
| P5 (p5/Code.tsx PartCard) | Yes | — |
| **P6** (p6/Card.tsx) | **No: own exit.** It uses `cardStage` only. The type fades and the heat cross-fades into measured anomalies, while the camera **pulls back** into an orbit (a continuous move into P6-002), not the micro-descent. | Either Geoff confirms this as the one approved exception (it carries the measured planet, a story beat), or convert: CardExit's cool-down + micro-descent, then the anomaly globe as P6-002 with its own pull-back. |
| P7 (p7/Card.tsx) | Yes | — |

---

## 8. Suggested order of work (for the implementing agents)
1. Kit-level G9 fix + SimTag + dash/seam constants (one shared change; every Part picks it up). Owner: whoever holds `lib/`; then each Part agent swaps its ad-hoc tags.
2. Data joins (§4 #1–#6): small, high-visibility fixes.
3. Map ground unification (§6): one shared `mapGround` style (sea, land, border colours) used by P2B Clusters, P3B Push-back, P7 Zones and Languages.
4. Replacements, by Part, in Geoff-pick order: P3B (A, B, C, D, E, F, G), P4 (H, I, J, K, L, L′), P5 (O, Desal, Afternoon), P6 (P).
5. Card exits (P1 wrap; P6 decision).

Decisions needed from Geoff: (a) Lawson plot on log axes as a one-off exception, or a linear zoom ladder; (b) the P6 card exit; (c) the P5 ≈144 s pick (O1 map vs O2 hero number); (d) the per-cause averted export for C2 (otherwise C1).
