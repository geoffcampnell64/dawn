# Part One chart and number audit (12 Dec 2026)

Standard: docs/director_notes.md. Data checked: data/wargame_labour_by_year.csv (= motion/src/data/labour.json), metr_time_horizon_p50_v1_1.csv (= metr.json, SOTA rows only), wg4.json, the wargame JS (the `eng` and `compute` series, read by script). "Sim" = the typical good run (medoid).

## 1. Numbers spoken in Part One

| Claim | Status | Evidence | Fix |
|---|---|---|---|
| 3.5 bn × ~44 h × 52 wk ≈ 8 trillion h (L3) | Arithmetic OK; inputs unsourced | 3.5e9×44×52 = 8.01e12. Sim 2027 human total = 2.055+6.164 = 8.22 Thr. No ILO file in repo for 3.5 bn, "six in ten", or 44 h | Source the ILO figures on screen. 52 paid weeks with no leave overstates a little; "something like" covers it |
| 1 cube in 1800, 1.5 in 1900 (L5) | Unsourced | No historical hours data in repo. Also, 1800 work was mostly unpaid farm and household work, but L3 defines the cubes as "paid work" | Find a source (e.g. population × participation × hours) or label it "rough estimate". Define "work" the same way in every year |
| "About a quarter" thinking | Partly sourced | Sim 2027: 2.055/8.22 = 25.0%. ILO: managers + professionals + technicians = 20.1%; the clerk share is not published (plan §5) | Caption ILO 2023. Label clerks "estimate" until the ILOSTAT figure lands |
| METR doubling ~3.5 months (L7) | OK only for the recent window | My log-linear fit of the SOTA points: since 2024 3.4 mo; since 2025 3.7 mo; since 2023 4.1 mo; since 2019 6.0 mo | The window must be on screen. A11 says "since 2024" (good); old P1 Metr caption lacks it |
| "few minutes" → "hours" → "soon days" | OK; "days" is an extrapolation | GPT-4 (Mar 2023) 4.0 min; latest (Apr 2026) 1,045 min = 17 h, CI 8.5–55 h | Keep "if the trend holds"; show the CI (see A11) |
| "about twice as fast" (L9) | Can't verify | The plan cites METR ≈1.9× (1.3–3×); the report is not in the repo | Put the report in the repo; show the range |
| Claude leads "about a quarter" | Can't verify in repo; date off | The plan says 26% in **Aug** 2026 (<1% in Feb), and the share is of **staff time on R&D tasks**. A13 caption says "November 2026" | Caption "Aug 2026 · share of R&D staff time on tasks Claude leads" |
| 10× faster → "roughly 40×" a week (L11) | Arithmetic OK; the 10× is unsourced | 10 × 168/40 = 42 | Source the 10×, or caption it "assumption" |
| AI Futures "all put… 2027" (L19) | Can't verify | No document in repo | Paper beat must show it |
| 4,000 runs (L21) | Can't verify from data | Only hard-coded (SimGrid N=4000, NS=701); per-run traces aren't stored | Ask the modeller for the run log |
| Thinking crossover "late 2028" | Depends on reading the data | Annual values: 2028 machine 0.057 vs human 2.07; 2029 4.98 vs 2.09. If the values are **annual totals**, the crossover is in 2029: a smooth exponential gives about Q2 2029. "Late 2028" (2028.83 in TwoCrossovers) only results if the values are read as start-of-year rates and interpolated on a log scale | Get the modeller to confirm what the column measures, or export the quarterly series. Otherwise say "in 2029" |
| 120 cubes by 2030 | OK | 2030 = 123.0 Thr | — |
| 108,000 by 2040 | OK | 2040 = 108,200 Thr | — |
| "nearly 12,000×" humanity's work | OK | 108,200 / (2.298+6.893) = 11,772 | — |
| "48 trillion people" full time | Minor mismatch | 108.2e15 h ÷ 2,288 h (L3's 44×52) = 47.3 tn. 48 tn implies 2,254 h/yr | Say "about forty-seven", or state the full-time hours used |
| ">5,000 per person alive" | Can't verify | Needs the 2040 population; none in repo. With ~9.2 bn (UN WPP, external) it is ≈5,100; with today's 8.2 bn ≈5,800 | Add UN WPP to data/ |
| >5 m industrial robots end 2026 | Can't verify | No IFR file (08_chart_list cites IFR; there is no data/ext). Sim fleet 2027 = 5.6 m, which is consistent | Add the IFR stock to data/ |
| 60,000 humanoids 2026, "almost all Chinese" | Unsourced | No file | Source it or cut it |
| Joints ≈ half humanoid cost (L31) | Unsourced | — | Source it or cut it |
| 18 m by 2035; 750 m by 2040 | OK | 18.3; 755.8 | — |
| "close to the point" robots out-work people (2040) | Weak | 2040 robot 3.86 vs human 6.89 Thr (56%) | Acceptable only because the crossing is ~1 yr later |
| Physical crossover ~2041 | OK as a run-rate; the annual totals cross in **2042** | 2041 robot 6.44 < human 6.93; 2042 9.21 > 6.97; interpolated crossing 2041.2 | Caption "late 2041/2042 by annual totals" or confirm the column meaning |
| Simulation "of the years to 2040" (L21) vs crossover 2041 | **Mismatch** | The labour CSV runs to 2045, and machine-thinking is blank after 2040, which suggests the series was extended | Label 2041–45 as "extended beyond the simulation", or change L21 |
| "about twelve years apart" | OK | 2028.83 → 2041.2 = 12.4 (with annual totals ≈ mid-2029 → 2042 ≈ 12.6) | — |
| Lab leaders 1-in-10 to 1-in-4; L1 "coin flip" | Unsourced | No estimate list in repo | Named, dated estimates on screen |
| Runs chart "2,000× today's computing by 2040" | Borderline | Medoid 2040.75/2027.0 = 2,135; at 2040.0 = 1,452. The base is Q1 2027, not "today" | Say "by the end of 2040, vs 2027" |

## 2. Chart forms

| Chart | Status | Problem | Honest form |
|---|---|---|---|
| A11 METR (Charts.tsx) | Mostly OK | The dashed trend starts from the single latest point (Apr 2026, 17 h, CI up to 55 h), not from a fitted line, so it inherits that point's luck. There is no "today" marker, so Apr→Dec 2026 is unmeasured but is drawn as part of the curve. The ink fill under the line implies an accumulated quantity | Run the dashed trend from the fitted line (≥2024). Draw CI whiskers. Add a "today" marker and "last measurement Apr 2026". Use a line only |
| A13 ChartShare | **Mismatch with plan** | It is still a fixed 100% bar (the form the director forbids) | Rebuild as the plan says, but see the next row |
| A13 planned stacked staff bars | **Denominator error** | 26% is a share of **R&D** staff time, but the bar height is **company-wide** headcount (third-party Q1 figure vs S-1 30 Sep, set against an Aug share). The "Claude-led" part is still **people's** supervising time, so inking it as machine work mislabels it | Show a share of R&D staff time only (Feb <1% → Aug 26%) on a 0–100% axis, labelled as such, with no headcount. Or source the R&D headcount |
| A15 / FortyWeeks | OK | 40 squares vs 42 | Caption "≈42 = 10× speed × 168 h ÷ 40 h · assumption" |
| TwiceAsFast | Risk | Bare 1-vs-2 bars, with no range | Add the 1.3–3× whisker and the METR source |
| ResearchShare (old) | Deceptive | Fixed 100% bar | Retire |
| PremiseRuler | Misattribution | The subtitle credits AI Futures for "superintelligence 2028 or 2029", which is the film's premise | Label that bar "this film's premise" |
| Runs | OK | Linear axis, 10–90% band | The note says "starting point, today"; it should say "2027" |
| SimGrid | Implies data it doesn't have | Each dot's value is synthetic, and outcomes are assigned at random | On screen: "illustrative: values drawn from the simulation's 10–90% range; per-run data not stored" |
| P1-027 thinking crossover (planned) | Design note | On one linear axis the human line (2 Thr) vanishes beside 108,000 | Zoom out in steps, like the METR chart. Mark the crossing per the data finding above |
| P1-028/029 cubes | OK | Cube counts match | Label "simulation" |
| P1-032a / P1-036 robot bars | Risk | 60k humanoids **shipped** (a flow) drawn inside a fleet **stock** bar. The real 2026 IFR bar sits next to simulated bars. 5.6 m is invisible beside 750 m on a linear axis | Use separate labelled marks for the shipments. Draw real bars solid and simulated ones outlined. Zoom out in steps |
| PhysicalCrossover | Fix | No y-axis ticks. People are dashed and robots solid (dashes read as projection, but both are simulated). Runs to 2045 | Add y ticks (Thr/yr). Draw both lines dashed, since both are simulated (house rule: measured solid, simulation dashed), with colour per the rule. Shade 2041–45 as extended |
| TwoCrossovers | Depends on data | A=2028.83 rests on the log-interpolation reading | Follow the confirmed column meaning |
| Odds | Unsourced | A band with no names. "Bridge/airliner ≈ 0" has no figure | A dot strip of named estimates. Source the aviation risk |

## 3. On-screen captions needed
1. L3/L5 sum and cubes: "ILO, World Employment and Social Outlook (2025): employment, hours; ISCO groups 1–4 2023 (clerks estimated)". 1800/1900: "[source], estimate".
2. A11: "METR Time Horizon 1.1 (metr.org), frontier models, 50% success, 95% CI; trend fitted since 2024; dashed = extrapolation".
3. A12/TwiceAsFast: "METR assessment of Anthropic, Nov 2026: ≈1.9× (1.3–3×)".
4. A13: "Anthropic, 'Measurements for understanding the pace of AI development…', Aug 2026: share of R&D staff time on tasks Claude leads".
5. A15: "Assumption: 10× human speed, 168 h/week".
6. PremiseRuler/P1-022: "AI Futures Project, Nov 2026" (researcher only).
7. All sim charts: "Simulation (Geoff's wargame, round 4), typical good run; not a forecast".
8. Robots: "IFR World Robotics (stock, end 2026)"; "[tracker], humanoid shipments 2026"; "simulation" for 2027+.
9. L25 people-equivalents: "at 2,288 h/yr; UN WPP 2040 population".
10. Odds: named, dated sources for each estimate.

## 4. Top 5 risks
1. **Crossover dates rest on an unstated reading of the data.** If the CSV values are annual totals, thinking crosses in 2029 (not late 2028) and physical in 2042. L1, L25, L33 and two charts all depend on this.
2. **A13**: the built chart is still a 100% bar, and the planned fix mixes R&D share with company headcount and inks people's time as machine work.
3. **The horizon contradiction**: the narration says the sim runs to 2040, but the 2041 crossover and the 2041–45 chart data lie beyond it.
4. **Unsourced external figures**: 1800/1900 cubes, ILO inputs, the 10× speed, humanoids, joint cost, robot stock, P(doom) range, AI Futures, METR 1.9×. None is in the repo.
5. **The METR extrapolation** starts from one high point with a wide CI, and the 3.5-month rate holds only from 2024 on. Both need showing on screen.
