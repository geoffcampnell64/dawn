# Wargame v5 results (10 Dec 2026)

Model and changelog: `data/wargame/v5/README.md`. Master seed 20261210, 10,000 runs per arm, quarterly 2027 Q1 to 2045 Q4. `python verify.py` reproduces every class share and every typical run from the seed. Tables come from `data/wargame/v5/data/*.csv`.

- **Arms.** Pact = ACT + the AI dividend (A1–A5 + LDIV), dividend from 2029 Q3. ACT = A1–A5 (v4's film arm). NOACT = racing.
- **Headline.** Misuse option B. Tests judged to 2045 Q4. The 2040 rows use the v4 window.
- **Shares.** % of runs, ± one binomial standard error.

## What changed v4 → v5 and why

| Change | Why | Effect on the headline |
|---|---|---|
| 10,000 runs per arm, new seed, each run seeded on its own | v4 runs changed identity whenever the run count changed. Any v5 run can now be replayed alone. | Noise only. With all v5 changes off, ACT matches v4 within 0.6 pts. |
| Horizon to 2045 | Catches the physical crossover. Shows failures that come after 2040. | Pact "badly wrong" rises from 49.5% to 56.6%. Of the runs added, 41% lose control after 2040; the rest are later wars, nuclear use and seizures. |
| Build-out recentred | Geoff: the v4 typical run's build-out is the realistic median. It was the 75th percentile of ACT runs. All build speeds ×1.047. | Odds barely move (<0.4 pts). The typical Pact run builds faster: 17 TW, not 15 TW. |
| Every great-power war has consequences | In v4, a third of wars (those started by cards) had no nuclear risk, finance shock or slowdown. | Classes unchanged, because a war already counts as badly wrong. Nuclear and finance failures rise. |
| Dividend counted once | v4 failed a run for having no dividend (test 4), then again through public concern (test 7). The dividend now counts only through concern. | ACT "went well" rises 2.8 pts. Pact is unaffected, because it always has a dividend. |
| Moratoria buy some safety | In v4 a pause only cost time. Now, while it lasts, the control hazard is ×0.75 and misuse ×0.85 (ASSUMED). | About 0.3 pts less "badly wrong". |
| Pact arm = ACT + dividend before 2030 | The film's Pact includes the dividend (L49–61, L137). v4's film numbers came from ACT, without it. | "Went well" +1.2 pts (to 2045), +4.5 pts (to 2040). "Badly wrong" unchanged. |
| Misuse sizes | Every misuse event now has deaths and damage, so the "badly wrong" threshold is a choice. Geoff chose B: ≥1M deaths or ≥$10T. | Pact "badly wrong" 56.6% under B vs 62.7% under A (≥10k deaths). |
| Per-run classes and timing | Every run carries its class, first failure, and whether it fell in the takeoff window. | Used for L41 and L135 below. |
| Labour layer per run (option B) | Cubes, robots and solar now come from each run's own SI year and build-out, not one fitted run. Nothing feeds back into the odds. | Gives distributions for L25, L31, L33 and L95. |
| Planned aerosols (SAI) | L129's compact had no model counterpart. It now starts from 2034 under a treaty, and a war can stop it (termination shock). | +0.3 pts "went well" (fewer unilateral shocks). |
| Misuse can trigger war; concern reacts to size | v4 misuse changed almost nothing after it happened. | <0.2 pts. |

## Outcome classes

### Classes, misuse option B (headline), % of runs ± SE

| Arm | Judged to | Went well | Fell short | Badly wrong |
|---|---|---|---|---|
| Pact | 2045 | 17.8 ± 0.4 | 25.6 ± 0.4 | 56.6 ± 0.5 |
| Pact | 2040 | 25.0 ± 0.4 | 25.5 ± 0.4 | 49.5 ± 0.5 |
| ACT | 2045 | 16.6 ± 0.4 | 26.5 ± 0.4 | 56.9 ± 0.5 |
| ACT | 2040 | 20.6 ± 0.4 | 29.6 ± 0.5 | 49.8 ± 0.5 |
| NOACT | 2045 | 4.7 ± 0.2 | 18.6 ± 0.4 | 76.8 ± 0.4 |
| NOACT | 2040 | 7.7 ± 0.3 | 22.8 ± 0.4 | 69.5 ± 0.5 |
| ACT+R60 | 2045 | 17.6 ± 0.4 | 28.9 ± 0.5 | 53.5 ± 0.5 |
| ACT+R60 | 2040 | 21.8 ± 0.4 | 32.4 ± 0.5 | 45.8 ± 0.5 |
| Pact+R60 | 2045 | 18.9 ± 0.4 | 27.9 ± 0.5 | 53.2 ± 0.5 |
| Pact+R60 | 2040 | 26.5 ± 0.4 | 28.0 ± 0.5 | 45.4 ± 0.5 |
| NOACT+LDIV | 2045 | 5.1 ± 0.2 | 18.6 ± 0.4 | 76.2 ± 0.4 |
| NOACT+LDIV | 2040 | 10.5 ± 0.3 | 20.7 ± 0.4 | 68.8 ± 0.5 |
| NOACT+R60 | 2045 | 5.0 ± 0.2 | 20.8 ± 0.4 | 74.2 ± 0.4 |
| NOACT+R60 | 2040 | 8.2 ± 0.3 | 25.6 ± 0.4 | 66.3 ± 0.5 |
| ACT-A1 | 2045 | 14.0 ± 0.3 | 28.7 ± 0.5 | 57.2 ± 0.5 |
| ACT-A1 | 2040 | 18.6 ± 0.4 | 31.3 ± 0.5 | 50.1 ± 0.5 |
| ACT-A2 | 2045 | 11.2 ± 0.3 | 19.7 ± 0.4 | 69.2 ± 0.5 |
| ACT-A2 | 2040 | 13.6 ± 0.3 | 24.4 ± 0.4 | 62.0 ± 0.5 |
| ACT-A3 | 2045 | 15.8 ± 0.4 | 25.2 ± 0.4 | 58.9 ± 0.5 |
| ACT-A3 | 2040 | 19.8 ± 0.4 | 28.4 ± 0.5 | 51.8 ± 0.5 |
| ACT-A4 | 2045 | 13.9 ± 0.3 | 28.3 ± 0.5 | 57.8 ± 0.5 |
| ACT-A4 | 2040 | 17.9 ± 0.4 | 31.5 ± 0.5 | 50.6 ± 0.5 |
| ACT-A5 | 2045 | 14.1 ± 0.3 | 24.1 ± 0.4 | 61.8 ± 0.5 |
| ACT-A5 | 2040 | 18.4 ± 0.4 | 27.4 ± 0.5 | 54.3 ± 0.5 |

### Misuse options A-D (sensitivity), % went well / fell short / badly wrong, SE ≤ 0.5

| Arm | Judged to | A ≥10k deaths or $1T | B ≥1M or $10T (headline) | C ≥100M or collapse | D recoverability |
|---|---|---|---|---|---|
| Pact | 2045 | 17.8 / 19.5 / 62.7 | 17.8 / 25.6 / 56.6 | 17.8 / 25.9 / 56.2 | 17.8 / 25.6 / 56.6 |
| Pact | 2040 | 25.0 / 20.6 / 54.4 | 25.0 / 25.5 / 49.5 | 25.0 / 25.8 / 49.2 | 25.0 / 25.6 / 49.3 |
| ACT | 2045 | 16.6 / 20.5 / 62.9 | 16.6 / 26.5 / 56.9 | 16.6 / 26.9 / 56.5 | 16.6 / 26.6 / 56.9 |
| ACT | 2040 | 20.6 / 24.8 / 54.7 | 20.6 / 29.6 / 49.8 | 20.6 / 29.9 / 49.5 | 20.6 / 29.8 / 49.7 |
| NOACT | 2045 | 4.7 / 7.2 / 88.1 | 4.7 / 18.6 / 76.8 | 4.7 / 19.5 / 75.9 | 4.7 / 19.1 / 76.2 |
| NOACT | 2040 | 7.7 / 12.7 / 79.6 | 7.7 / 22.8 / 69.5 | 7.7 / 23.5 / 68.8 | 7.7 / 23.2 / 69.1 |

## Sensitivity

### Sensitivity, option B, judged to 2045: went well / fell short / badly wrong (%)

| Change (one at a time) | Pact | ACT | NOACT | Pact to 2040 |
|---|---|---|---|---|
| v5 baseline | 17.8 / 25.6 / 56.6 | 16.6 / 26.5 / 56.9 | 4.7 / 18.6 / 76.8 | 25.0 / 25.5 / 49.5 |
| dividend counted twice (v4 rule: test 4 needs a dividend by 2035) | 17.8 / 25.6 / 56.6 | 13.8 / 29.3 / 56.9 | 3.8 / 19.5 / 76.8 | 25.0 / 25.5 / 49.5 |
| dividend weight on concern 25 -> 15 | 12.4 / 30.9 / 56.6 | 10.5 / 32.6 / 56.9 | 2.4 / 20.8 / 76.8 | 14.7 / 35.8 / 49.5 |
| dividend weight on concern 25 -> 0 (off) | 0.0 / 43.4 / 56.6 | 0.0 / 43.1 / 56.9 | 0.0 / 23.2 / 76.8 | 0.0 / 50.5 / 49.5 |
| concern rebase off (baseline 45 -> 50) | 16.4 / 27.0 / 56.6 | 14.8 / 28.2 / 56.9 | 3.8 / 19.4 / 76.8 | 21.6 / 29.0 / 49.5 |
| moratorium safety effect off | 17.8 / 25.4 / 56.9 | 16.6 / 26.3 / 57.2 | 4.6 / 18.3 / 77.1 | 25.0 / 25.4 / 49.7 |
| moratorium safety doubled (control x0.5, misuse x0.7) | 17.8 / 25.7 / 56.5 | 16.6 / 26.7 / 56.7 | 4.7 / 18.8 / 76.5 | 25.0 / 25.7 / 49.3 |
| build-out recentring off (scale 1.0) | 17.7 / 25.6 / 56.7 | 16.4 / 26.6 / 57.0 | 4.6 / 18.6 / 76.8 | 24.8 / 25.7 / 49.5 |
| build-out: round 3 spine on calendar time is the median (scale 1.3551) | 18.1 / 25.5 / 56.4 | 16.9 / 26.4 / 56.7 | 4.8 / 18.6 / 76.6 | 25.7 / 25.1 / 49.2 |
| card-started wars without consequences (v4 bug kept) | 17.8 / 25.6 / 56.6 | 16.6 / 26.5 / 56.9 | 4.7 / 18.6 / 76.8 | 25.0 / 25.5 / 49.5 |
| misuse never triggers war | 17.8 / 25.6 / 56.6 | 16.6 / 26.6 / 56.8 | 4.7 / 18.8 / 76.6 | 25.0 / 25.6 / 49.4 |
| planned SAI pathway off | 17.5 / 25.9 / 56.6 | 16.3 / 26.8 / 56.9 | 4.6 / 18.6 / 76.8 | 24.6 / 25.9 / 49.5 |
| Pact dividend starts 2028.0 | 18.1 / 25.3 / 56.6 | - | - | 25.4 / 25.1 / 49.5 |
| Pact dividend starts 2029.0 | 17.9 / 25.5 / 56.6 | - | - | 25.1 / 25.4 / 49.5 |
| Pact dividend starts 2030.5 | 17.6 / 25.6 / 56.7 | - | - | 24.6 / 25.8 / 49.6 |
| Pact dividend starts 2032.0 | 17.4 / 25.8 / 56.8 | - | - | 24.1 / 26.3 / 49.7 |
| all v5 model changes off (v4 rules, new seed, 2040 window = v4 comparison) | 17.4 / 25.8 / 56.8 | 13.5 / 29.4 / 57.2 | 3.7 / 19.4 / 76.9 | 24.4 / 25.9 / 49.7 |

### Stability: second master seed (777, 2,000 runs) vs main (20261210, 10,000), option B

| Arm | Main to 2045 | Seed 777 to 2045 | Shift in badly wrong (pts) | Main to 2040 | Seed 777 to 2040 |
|---|---|---|---|---|---|
| Pact | 17.8 / 25.6 / 56.6 | 16.9 / 24.4 / 58.6 | +2.0 (SE at n = 2,000 ≈ 1.1) | 25.0 / 25.5 / 49.5 | 24.1 / 25.2 / 50.6 |
| ACT | 16.6 / 26.5 / 56.9 | 15.9 / 25.4 / 58.8 | +1.9 (SE at n = 2,000 ≈ 1.1) | 20.6 / 29.6 / 49.8 | 20.4 / 28.8 / 50.8 |
| NOACT | 4.7 / 18.6 / 76.8 | 4.7 / 18.6 / 76.7 | -0.1 (SE at n = 2,000 ≈ 1.1) | 7.7 / 22.8 / 69.5 | 8.5 / 22.2 / 69.3 |

## Film line table

Film arm in v5 = Pact. v4 figures are the film's current numbers (v4 ACT, typical run 34; classes with v4's misuse rule A, to 2040). Unless stated, v5 figures are the Pact typical good run 4316, with the median of the 1,782 Pact runs that went well in brackets. Suggested wording follows the film's writing guide and changes only the words the new number forces. Sentences that already held three numbers are split.

| Line | Figure | v4 | v5 | Δ | Old wording | Suggested wording | Reason |
|---|---|---|---|---|---|---|---|
| L1 | Coin flip: Pact ≈ coin flip, racing much worse? | Bad: ACT 55.4%, NOACT 80.1% | Bad: Pact 56.6%, NOACT 76.8% (to 2040: 49.5%, 69.5%) | +1.2 / −3.3 | "...put the chance of it going badly wrong at around a coin flip." | No change | The coin flip is the researchers' estimate. The sim agrees: Pact about a coin flip, racing three in four. |
| L21 | Runs and horizon | "about four thousand", "to 2040" | 10,000 per arm, to 2045 | — | "From that starting point I built a simulation of the years to 2040 and ran it about four thousand times, with different policy choices and random shocks." | "From that starting point I built a simulation of the years to 2045 and ran it ten thousand times, with different policy choices and random shocks." | New run count and horizon. Ten thousand runs is per policy arm. |
| L25 | Thinking crossover | late 2028 (2028.80) | early 2028: 2028.17 (median 2028.47) | −0.6 y | "In the simulation, machines pass people in thinking work in late 2028." | "In the simulation, machines pass people in thinking work in early 2028." | The typical Pact run reaches superintelligence earlier (2028.7 vs 2029.5). The median of good runs is mid-2028. |
| L25 | Cubes, yearly rate at 1 Jan 2030 | 123 (v4 read the end-of-March value as 1 Jan) | 225 (median 174); calendar-2030 total 412 | +102 | "By 2030 their year of thinking fills about a hundred and twenty cubes." | "By the start of 2030 their year of thinking fills about two hundred cubes." | Earlier SI and correct timing. This figure is unstable: it sits on the steep part of the ramp. Pact p10–p90 across all runs is 1 to 487. |
| L25 | Cubes at 1 Jan 2040 | 108,204 | 187,715 (median 188,663) | +73% | "By 2040 it fills a hundred and eight thousand cubes." | "By 2040 it fills about a hundred and ninety thousand cubes." | Faster build-out: recentring plus the Pact's siting gains. |
| L25 | × all human work in 2040 | ~11,760 | ~20,400 | +73% | "That is nearly twelve thousand times all the work humanity does that year." | "That is about twenty thousand times all the work humanity does that year." | Follows from the cubes. |
| L25 | Full-time people needed | 48 trillion, >5,000 per person | 83 trillion, ~9,100 per person | +73% | "Doing that much with people would take about forty-eight trillion of them working full time, more than five thousand for every person alive." | "Doing that much with people would take about eighty trillion of them working full time, about nine thousand for every person alive." | Follows from the cubes (2,250 h per worker, 9.2 billion people). |
| L31 | Robot fleet | 18 M (2035), 750 M (2040) | 28.6 M, 1,482 M (median 35.9 M, 1,488 M) | ×1.6, ×2.0 | "In the simulation the fleet reaches about eighteen million by 2035 and about seven hundred and fifty million by 2040, close to the point where robots do more physical work than people." | "In the simulation the fleet reaches about thirty million by 2035. By 2040 it passes one and a half billion, just past the point where robots do more physical work than people." | Robots now run on each run's build clock. The typical Pact run builds faster and crosses over in late 2039. |
| L33 | Physical crossover | 2041.17 | 2039.79 (median 2039.76); gap from thinking 11.6 y | −1.4 y | "So there are two crossovers, about twelve years apart: thinking work first, and physical work around 2041." | "So there are two crossovers, about twelve years apart: thinking work first, and physical work around 2040." | The crossover now falls inside the horizon in every Pact run (p10–p90: 2039.2–2042.0). |
| L41 | Racing: loss of control | 45.2% to 2040; 32.6% in takeoff window | 51.1% to 2045; 45.5% to 2040; 32.1% in window | +5.9 (to 2045) | "In the simulation, runs where labs and governments simply raced failed at this point nearly half the time." | "In the simulation, runs where labs and governments simply raced lost control about half the time." | With the horizon to 2045 it is about half. "At this point" (the takeoff window) is about a third. |
| L49–61 | Pact includes a dividend legislated before 2030 | Film arm ACT had no dividend lever; typical run's dividend 2031 Q3 | Pact dividend starts 2029 Q3 in every Pact run; typical run 2029 Q3 | — | "...passing laws before 2030." | No change | The claim now matches the model. The dividend adds 1.2 pts "went well" (to 2045), 4.5 pts (to 2040). |
| L85 | Deaths averted | 36.8 M; 5.49 M/yr | 38.3 M (median 39.0); 5.57 M/yr | +1.5 M | "...something like thirty-seven million deaths are averted." | No change | Within "something like". |
| L91 | Electricity 2040 | 15.2 TW, 3.9× now, AI ~21% | 17.4 TW (median 17.3), 4.5×, AI 25% | +2.2 TW | "By the end of 2040, in the simulation, the world uses about fifteen terawatts of electricity, roughly four times what it uses now. About a fifth of it goes to AI." | "By the end of 2040, in the simulation, the world uses about seventeen terawatts of electricity. That is more than four times what it uses now. About a quarter of it goes to AI." | Build-out recentred, plus the Pact's faster siting. In ACT the median run is still 15.2 TW. |
| L95 | Solar | Not modelled (film: ~tenfold, nearly half) | Solar share 49% (median 49%); build ×14.3 vs 2027 (median 13.5) | — | "In the simulation, once robots take over the installation, the amount built each year grows about tenfold by 2040, and solar becomes the world's largest source of electricity, supplying nearly half of it." | "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040. Solar becomes the world's largest source of electricity, supplying nearly half of it." | Now computed per run. The solar path is ASSUMED, fitted to "nearly half" in v4's typical run, so it is not independent evidence. |
| L99 | Compute growth to 2040 | 2,135× | 4,556× (median 4,469×) | ×2.1 | "By the end of 2040 there's about two thousand times as much computing power in the world as there is today." | "By the end of 2040 there's about four and a half thousand times as much computing power in the world as there is today." | The typical run is 1.3 build-years ahead of v4 run 34, and compute doubles in about that time. In ACT the median run is 2,133×. |
| L123 | Net emissions 2040 | 25.1 Gt | 18.1 Gt (median 18.3); 2030 42.0, 2035 36.7 | −7.0 Gt | "By 2040 net emissions have fallen only to about twenty-five billion tonnes, still more than half of what we emit now." | "By 2040 net emissions have fallen only to about eighteen billion tonnes. That is still more than two fifths of what we emit now." | Faster clean build-out and more removal. "Near today's level until the early 2030s" still holds. |
| L129 | Aerosols under the Pact | Only a unilateral shock (test 6) | Planned compact in 87% of Pact runs by 2045, 62% by end of 2036; median start 2035.5; typical run starts 2034 Q4, full scale 2037 Q4; termination shock 3.9% | — | "In this version it's used at full scale..." | No change | Now in the model. |
| L131 | Removal 2040 | 4.57 Gt/yr | 6.77 Gt/yr (median 6.7) | +2.2 Gt | "By 2040 the world in the simulation is removing about four and a half billion tonnes of it a year." | "By 2040 the world in the simulation is removing nearly seven billion tonnes of it a year." | Removal runs on the build clock. |
| L133 | CO2 peak | 450.0 ppm, 2040 Q2, levels off | 448.5 ppm, 2039 Q1, then falls (436 ppm by end 2045) | −1.5 ppm | "...to peak at around four hundred and fifty parts per million in 2040, where it levels off." | "...to peak at around four hundred and fifty parts per million in 2039, after which it starts to fall." | The 2045 horizon shows the fall. |
| L135 | Bad runs fail in the takeoff; loss of control most common | 57.6% (ACT) / 58.7% (NOACT) in window; loss of control first in 49.6% / 43.4% | Option B, to 2045: 51.2% (Pact) / 54.4% (NOACT) in window; loss of control first in 55.1% / 52.1%. To 2040: 58.6% / 60.1%. Option A to 2045: Pact 48.4% | −6.4 / −4.3 | Accepted R3 line: "In the simulation, most runs that went badly failed in the takeoff years, and losing control of the systems was the most common way." | "In the simulation, about half the runs that went badly failed in the takeoff years, and losing control of the systems was the most common way." | Failures after 2040 dilute the takeoff share to about half. Loss of control is still the most common first failure. |
| L137 | Dividend before 2030 | Typical run 2031 Q3 | 2029 Q3 | — | "...sharing the gains from AI before 2030?" | No change | Now consistent. |
| Climate (charts) | Peak ppm; Gt | 450.0 ppm; emissions 25.1, removal 4.57 Gt | 448.5 ppm; emissions 18.1, removal 6.77 Gt | see L123, L131, L133 | — | — | — |

## Typical runs

Medoid by the 16 v4 features, among runs that went well ("good") and among all runs ("all"). The medoid moves with seed and N, so the film table also gives medians of the Pact runs that went well.

### Typical runs (medoids, 16 v4 features): milestones

| | Pact good (run 4316) | Pact all (run 7451) | ACT good (run 4316) | ACT all (run 5924) | NOACT good (run 2552) | NOACT all (run 1928) |
|---|---|---|---|---|---|---|
| SI year | 2028.68 | 2029.29 | 2028.68 | 2028.83 | 2028.65 | 2029.18 |
| Treaty | 2029Q3 | 2029Q3 | 2029Q3 | 2030Q1 | 2031Q1 | 2031Q2 |
| Dividend start | 2029Q3 | 2029Q3 | 2031Q2 | 2032Q3 | 2031Q1 | 2033Q2 |
| SAI compact start | 2034Q4 | 2036Q3 | 2034Q4 | 2036Q2 | 2035Q1 | 2036Q2 |
| Class (B, to 2045) | went well | went well | went well | fell short | went well | badly wrong |
| First failure | none | none | none | misuse (below threshold) 2040Q3 | none | loss of control 2030Q2 |

### Typical runs: key series (end of year; cubes and robots at 1 Jan)

| Series | Year | Pact good (run 4316) | Pact all (run 7451) | ACT good (run 4316) | ACT all (run 5924) | NOACT good (run 2552) | NOACT all (run 1928) |
|---|---|---|---|---|---|---|---|
| Build clock | 2030 | 2029.7 | 2029.9 | 2029.7 | 2030.4 | 2030.3 | 2030.1 |
| Build clock | 2035 | 2034.3 | 2034.6 | 2033.9 | 2033.5 | 2034.4 | 2033.3 |
| Build clock | 2040 | 2039.1 | 2038.4 | 2038.3 | 2037.7 | 2038.1 | 2037.6 |
| Build clock | 2045 | 2043.5 | 2043.0 | 2042.5 | 2042.0 | 2042.0 | 2041.7 |
| Compute, billion H100e | 2030 | 1.0 | 1.2 | 1.0 | 1.8 | 1.6 | 1.4 |
| Compute, billion H100e | 2035 | 26.9 | 35.3 | 21.8 | 16.5 | 29.4 | 13.6 |
| Compute, billion H100e | 2040 | 476 | 333 | 309 | 218 | 268 | 208 |
| Compute, billion H100e | 2045 | 2,058 | 1,769 | 1,576 | 1,391 | 1,396 | 1,281 |
| World electricity, TW | 2030 | 4.9 | 5.0 | 4.9 | 5.3 | 5.2 | 5.1 |
| World electricity, TW | 2035 | 9.5 | 10.0 | 9.1 | 8.6 | 9.7 | 8.2 |
| World electricity, TW | 2040 | 17.4 | 16.3 | 16.1 | 15.1 | 15.7 | 15.0 |
| World electricity, TW | 2045 | 24.0 | 23.1 | 22.5 | 21.8 | 21.9 | 21.4 |
| Net emissions, Gt/yr | 2030 | 42.0 | 42.0 | 42.0 | 41.9 | 42.0 | 42.0 |
| Net emissions, Gt/yr | 2035 | 36.7 | 35.6 | 37.4 | 38.1 | 36.4 | 38.6 |
| Net emissions, Gt/yr | 2040 | 18.1 | 21.6 | 22.4 | 25.3 | 23.5 | 25.6 |
| Net emissions, Gt/yr | 2045 | 2.3 | 3.8 | 5.0 | 6.2 | 6.1 | 7.0 |
| Removal, Gt/yr | 2030 | 0.06 | 0.07 | 0.06 | 0.11 | 0.05 | 0.05 |
| Removal, Gt/yr | 2035 | 1.34 | 1.66 | 1.14 | 0.91 | 1.44 | 0.79 |
| Removal, Gt/yr | 2040 | 6.77 | 5.63 | 5.42 | 4.52 | 5.03 | 4.42 |
| Removal, Gt/yr | 2045 | 12.92 | 12.17 | 11.63 | 11.07 | 11.08 | 10.71 |
| CO2, ppm | 2030 | 437.2 | 437.2 | 437.2 | 437.2 | 437.2 | 437.2 |
| CO2, ppm | 2035 | 446.3 | 446.0 | 446.5 | 446.3 | 446.2 | 446.7 |
| CO2, ppm | 2040 | 447.5 | 447.6 | 448.8 | 449.8 | 448.5 | 450.3 |
| CO2, ppm | 2045 | 436.2 | 437.4 | 439.3 | 441.6 | 440.1 | 442.8 |
| Cubes (trillion h/yr) | 2030 | 225 | 143 | 218 | 399 | 434 | 293 |
| Cubes (trillion h/yr) | 2040 | 187,715 | 140,221 | 132,174 | 96,034 | 113,823 | 92,768 |
| Cubes (trillion h/yr) | 2045 | 993,388 | 889,552 | 783,380 | 684,249 | 703,497 | 636,210 |
| Robots, million | 2035 | 28.6 | 43.1 | 21.6 | 22.0 | 33.3 | 14.0 |
| Robots, million | 2040 | 1,482 | 1,152 | 1,088 | 758 | 928 | 725 |
| Robots, million | 2045 | 4,958 | 4,465 | 3,956 | 3,476 | 3,570 | 3,239 |
| Solar share | 2030 | 16% | 17% | 16% | 18% | 18% | 17% |
| Solar share | 2035 | 33% | 34% | 31% | 30% | 33% | 29% |
| Solar share | 2040 | 49% | 47% | 46% | 44% | 46% | 44% |
| Solar share | 2045 | 55% | 55% | 54% | 54% | 54% | 54% |
| Thinking / physical crossover | | 2028.17 / 2039.79 | 2028.71 / 2040.39 | 2028.17 / 2040.53 | 2028.26 / 2041.21 | 2028.10 / 2040.81 | 2028.43 / 2041.46 |
| CO2 peak (ppm, quarter) | | 448.5 2039Q1 | 448.1 2039Q2 | 449.2 2039Q3 | 449.8 2040Q2 | 448.8 2039Q4 | 450.4 2040Q2 |
| Compute 2040 / 2027 Q1 | | 4,556x | 3,448x | 2,961x | 2,071x | 2,553x | 1,984x |
| Deaths averted 2027-40 (M) | | 38.3 | 38.9 | 37.6 | 37.2 | 38.2 | 35.9 |

## Labour layer (option B, per run, no feedback)

### Labour layer (option B), all runs: p10 / p50 / p90

| Series | Pact | ACT | NOACT |
|---|---|---|---|
| Cubes, yearly rate at 1 Jan 2030 | 0.86 / 157 / 487 | 0.84 / 151 / 467 | 0.82 / 149 / 461 |
| Cubes 2030, v4 convention | 90.1 / 277 / 689 | 86.4 / 262 / 646 | 84.1 / 258 / 637 |
| Cubes, calendar-2030 total | 17.1 / 462 / 1,181 | 15.7 / 427 / 1,117 | 15.2 / 415 / 1,101 |
| Cubes, rate at 1 Jan 2040 | 66,770 / 145,200 / 253,700 | 47,880 / 100,000 / 174,400 | 42,530 / 89,960 / 161,900 |
| Cubes, rate at 1 Jan 2045 | 582,100 / 850,600 / 1,152,000 | 386,900 / 664,100 / 896,500 | 328,600 / 624,200 / 853,000 |
| Thinking crossover (year) | 2027.74 / 2028.49 / 2030.19 | 2027.74 / 2028.49 / 2030.21 | 2027.74 / 2028.49 / 2030.21 |
| Physical crossover (year) | 2039.17 / 2040.32 / 2042.01 | 2039.91 / 2041.18 / 2042.99 | 2040.08 / 2041.46 / 2043.33 |
| Robots 1 Jan 2035 (M) | 11.7 / 25.7 / 61.0 | 10.5 / 18.9 / 42.4 | 10.0 / 17.5 / 39.5 |
| Robots 1 Jan 2040 (M) | 447 / 1,191 / 1,826 | 250 / 798 / 1,398 | 199 / 696 / 1,314 |
| Robots 1 Jan 2045 (M) | 2,968 / 4,279 / 5,705 | 2,310 / 3,377 / 4,498 | 2,122 / 3,180 / 4,290 |
| Solar share of electricity, end 2030 | 0.15 / 0.17 / 0.19 | 0.15 / 0.17 / 0.18 | 0.15 / 0.17 / 0.18 |
| Solar share, end 2035 | 0.27 / 0.32 / 0.36 | 0.26 / 0.30 / 0.34 | 0.25 / 0.30 / 0.33 |
| Solar share, end 2040 | 0.42 / 0.47 / 0.51 | 0.40 / 0.44 / 0.48 | 0.39 / 0.44 / 0.48 |
| Solar share, end 2045 | 0.53 / 0.55 / 0.56 | 0.52 / 0.54 / 0.55 | 0.52 / 0.53 / 0.55 |
| Solar built per year, 2040 vs 2027 (x) | 8.7 / 12.7 / 16.2 | 7.4 / 10.9 / 14.0 | 7.0 / 10.5 / 13.7 |

## Other figures used on screen (Pact, to 2045; % of runs)

| Figure | v4 (ACT, to 2040) | v5 Pact | v5 ACT | v5 NOACT |
|---|---|---|---|---|
| Test 7: moratorium > 2 y or concern ≥ 60 at the end | 45.5 | 33.4 | 38.8 | 46.8 |
| Test 8: systemic financial crisis | 28.0 | 35.3 | 35.1 | 37.6 |
| No dividend by 2035 (now a flag, not a failure) | 20.2 | 0.0 | 21.0 | 30.4 |
| Great-power war (all now with consequences) | 16.6 | 20.0 | 20.3 | 25.6 |
| ... of which started by a card / by misuse | 5.6 (card, no consequences) | 7.8 / 0.1 | 7.8 / 0.1 | 8.6 / 0.8 |
| Nuclear use (test 9) | 9.8 | 13.5 | 13.5 | 18.9 |
| Loss of control any time / in takeoff window | 32.0 / — | 36.4 / 22.6 | 36.8 / 22.8 | 51.1 / 32.1 |
| Misuse ≥ 10k deaths or $1T (option A) | 10.7 | 15.0 | 14.9 | 51.2 |
| Misuse ≥ 1M deaths or $10T (option B) | — | 1.0 | 1.0 | 4.4 |
| Misuse ≥ 100M deaths or $50T (option C) | — | 0.1 | 0.1 | 0.6 |
| Misuse that triggered a war / governance loss / permanent harm (option D) | — | 0.2 / 0.2 / 0.7 | 0.2 / 0.2 / 0.7 | 0.9 / 0.9 / 1.5 |
| First badly-wrong event: loss of control / war / nuclear / seizure / misuse (share of bad runs, B) | — | 55 / 26 / 11 / 7 / 1 | 55 / 26 / 11 / 7 / 1 | 52 / 19 / 9 / 17 / 2 |

Test 8 and test 9 rise because card-started wars now carry a finance and a nuclear roll, and because hazards run to 2045.

## Open questions for Geoff

| # | Question | Options |
|---|---|---|
| 1 | Build-out recentring was calibrated on ACT, where v4's typical run sat at the 75th percentile. The film's Pact runs then build faster: 17 TW, 4,500× compute. | (a) Keep, and update L91, L99 and L131. (b) Recalibrate so the typical Pact good run matches v4 (about 15 TW, 2,000×). (c) Use the other reading, "round 3's path on calendar time is the median": Pact median build clock 2042.0 at end-2040, about 22 TW. |
| 2 | Which window do the film's odds use? | To 2045 (v5 horizon): Pact 17.8 / 25.6 / 56.6. To 2040 (L21 "years to 2040"): 25.0 / 25.5 / 49.5. |
| 3 | Test 7 decides "went well". With the dividend's assumed weight on concern set to zero, no run goes well. | Keep, and treat as an ASSUMED knife-edge (as in the README). Or source the weight. |
| 4 | Cubes at 2030 and the thinking crossover depend on the typical run's SI year. | Keep the typical run's figures, or use the good-run medians (174 cubes, mid-2028). |
