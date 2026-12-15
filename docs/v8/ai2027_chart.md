# AI 2027 / AI Futures Project chart under L19: review and proposal (15 Dec 2026)

This is a proposal only. No code changed and nothing rendered except single review frames.
Sketch: `docs/v8/ai2027_chart_sketch.png` (wireframe, 1920x1080).

## 1. What is on screen now (SECTION-B_v19, B1 = `motion/src/sectionB/RulerSet.tsx` inside `Premise.tsx`)

The narration is L19: "It assumes that in 2027 an AI can do the work of the best researchers, and that within a year or two it becomes a superintelligence. That timing follows AI 2027, a scenario from the AI Futures Project whose forecasts have mostly held so far, and if it slips, most of what follows still happens later."

Frames checked (seconds from the start of L19):

| t | What the viewer sees |
|---|---|
| 10.5 | A large neural "mind" and an ember person fill the top left. Pin at 2027.5, "superintelligence" band 2028-30, a small orange Anthropic bar and a "50%" hairline. The 2026-2042 ruler takes up the bottom third. |
| 13.5 | Same, plus "AI 2027 · AI Futures Project" in 19 px grey under the pin. |
| 16.5 | A purple cumulative curve "AI Futures forecasters, automated coding · 50% by 2031" crosses 50% at about 2030.8. |
| 18.4 | A teal ramp "1,580 AI researchers, human-level AI · 50% by 2042" is already drawing. It is cued on "most" and fires on "mostly" (17.0 s) instead of "most" (19.7 s). |
| 21.2 | The pin and band have slid to 2030.5 and 2031-33. The two forecast curves stay where they were. |
| 23-40 | The run chart and the grid of ten thousand runs. The EXPERT FORECAST tag first appears at 39.8 s, on another screen. |

Why it feels less relevant:
1. **It contradicts the narration.** The voice says the timing "follows AI 2027", but the only AI Futures data on screen puts its milestone at 2031. That is four years after the pin.
2. **The data is stale.** `motion/src/data/aif_dists.json` holds the team's Dec 2025 model distributions (Daniel's automated-coder median 2030.0, Eli's 2031.25). The team has revised three times since then (Apr, Aug and Nov 2026), and each revision moved its dates earlier. The curve also starts at 0 in Jan 2026, although by today 10-20% of that mass sat in 2026 and has already passed.
3. **It shows the wrong milestone.** "Automated coding" is not what L19 says ("the work of the best researchers", "superintelligence"). It is also not the film's headline claim (more thinking work than all people, late 2028).
4. **It shows sources the narration never names.** The AI Impacts survey (2042, human-level AI) and the Anthropic economists bar are not in L19. They make the chart a comparison of three organisations that the viewer cannot follow in 10 seconds.
5. **It is hard to read.** The axis is a probability on a 150 px strip, and its only label is "50%". The labels are 19-20 px mono in muted colours. The mind graphic takes most of the frame. The forecasts carry no EXPERT FORECAST mark while they are on screen.
6. **The slip beat sends the wrong message.** The pin slides to about 2030.5, close to where the stale curve crosses 50%. That suggests "the forecasters expect the slip".

## 2. What the AI Futures Project has published (sources checked 15 Dec 2026)

| Date | Publication | Figures |
|---|---|---|
| Apr 2025 | AI 2027 scenario, https://ai-2027.com/ | Scenario milestones (race ending): superhuman coder **Mar 2027**, superhuman AI researcher **Aug 2027**, superintelligent AI researcher **Nov 2027**, artificial superintelligence **Dec 2027**. The page adds: "2027 was our modal (most likely) year at the time of publication, our medians were somewhat longer"; "e.g. Eli's was 2030". |
| Apr 2025 (edited May and Dec 2025) | Timelines forecast, https://ai-2027.com/research/timelines-forecast | Superhuman coder, Eli: time-horizon-extension model median **2027** (80% CI 2025-2039); benchmarks-and-gaps model median **2028** (2025 to >2050); all-things-considered median **2030**. After the May 2025 update: 2029 and 2030. |
| 31 Dec 2025 | AI Futures Model, Dec 2025 update, https://www.lesswrong.com/posts/YABG5JmztGGPwNFq2 | New model; median-parameter superhuman coder Dec 2031. Daniel: "automated coder 2030 ... superhuman AI researcher 2031". Eli: automated-coder median mid-2032. **This is what the current chart shows.** |
| 27 Jan 2026 | Clarifying how our forecasts have changed, https://www.lesswrong.com/posts/qPco9BX5kmKCDzzW9 | TED-AI/AGI medians: Daniel Dec 2030, Eli about 2035. |
| 2 Apr 2026 | Q1 2026 Timelines Update, https://www.lesswrong.com/posts/XLLjqMxETva3ABtsK | Automated coder: Daniel late 2029 to **mid 2028**; Eli early 2032 to **mid 2030**. METR doubling time revised to 4-4.5 months. |
| 16 Aug 2026 | Q2.5 Timelines Update, https://www.lesswrong.com/posts/ZPSsmRH5oMwLPXys4 | Reality is going "about 70-90% as fast as AI 2027 predicted". Daniel: automated coder **Dec 2027**, superhuman AI researcher **Dec 2028**. |
| **10 Nov 2026** | **Q3.5 Timelines Update: "Looks Like the Intelligence Explosion Will Happen in 2027 After All"**, https://www.lesswrong.com/posts/f9PajMLmBYzmWzyDv (blog original: https://blog.aifutures.org/p/q35-timelines-update-looks-like-the) | Prompted by METR's Anthropic assessment (https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/), the update reads the current AI-driven pace as "5 months ahead of the AI 2027 scenario". **"Now, all of us forecast that Superhuman AI Researcher (SAR) will likely arrive at some point in 2027 (assuming no substantial deliberate slowdown). We also predict a 35-65% chance that Top-Expert-Dominating AI (TED-AI), AIs that can automate all white-collar work, will arrive before 2028."** SAR medians: Daniel **May 2027**, Eli **Aug 2027**, Romeo **Aug 2027**, Lukas "late-ish" 2027. Filtered model: SAR median Feb 2027. **TED-AI medians** (appendix caption): **Daniel Sep 2027, Brendan Apr 2028, Thomas Apr 2028, Eli Sep 2028, Romeo Sep 2028**. Lukas: "median of TED-AI in 2028, though probably early 2028". Romeo's 80% range for TED-AI: Aug 2027 to Jul 2037. |

Definitions (Q3.5): SAR is an AI that would be as good at research taste as a lab staffed entirely by copies of its top researcher, and that also fully automates coding. TED-AI is "AIs that are better than top human experts at virtually all tasks", "AIs that can automate all white-collar work".

The film's own numbers (v5, typical good run 4316, `docs/wargame_review/V5_RESULTS.md`; `data/wargame_labour_by_year.csv`):

| | Date |
|---|---|
| Premise: AI as good as the best researchers | 2027 (assumed) |
| Thinking crossover (machines do more thinking work than all people) | **2028.17** (early 2028). The median of good runs is 2028.47; across all Pact runs p10-p90 is 2027.74-2030.19. |
| Superintelligence in the simulation | **2028.68** (Sep 2028) |

The narration says "by late 2028" (L1) and "in 2028" (L25). Both hold for a crossover in early 2028.

Not checked directly: `blog.aifutures.org`, `aifuturesmodel.com` and the Datawrapper forecast table are blocked by this session's network. I read the same post through LessWrong's API. The Q3.5 forecast table itself (SAR medians for Brendan and Thomas, and every author's p10/p90) sits in a Datawrapper widget I could not open. Check it at https://datawrapper.dwcdn.net/e6bKu/8/ before final type.

## 3. Every honest framing, and the pick

| # | Framing | Lines up with the film? | Honest? |
|---|---|---|---|
| A | Dec 2025 model, team-mean automated-coder CDF (now on screen) | No: 50% in 2031 | Out of date by three updates; wrong milestone |
| B | AI 2027 scenario milestones (Mar/Aug/Nov/Dec 2027) | 2027 premise yes; superintelligence a year earlier than the film | Yes, if labelled "scenario". It is a story, not the authors' forecast. |
| C | Apr 2025 time-horizon-extension median 2027 | Yes | **No.** It picks the model output over the author's own all-things-considered 2030, and it is superseded. |
| D | Q1 2026 (Apr): Daniel automated coder mid 2028, Eli mid 2030 | Partly | Superseded |
| E | Q2.5 (Aug): Daniel automated coder Dec 2027, SAR Dec 2028 | Partly | Superseded |
| F | Q3.5 (Nov 2026) SAR: "all of us ... likely in 2027" | **Exactly the 2027 premise** | Yes. The latest, all-things-considered |
| G | Q3.5 TED-AI medians, Sep 2027 to Sep 2028 (five authors) | **The film's crossover (2028.2) and superintelligence (2028.7) both fall inside this range** | Yes. The latest, all-things-considered, with a stated milestone |
| H | Q3.5 "35-65% TED-AI before 2028" | Earlier than the film | Yes, but it reads as odds and the film avoids odds lines |

**Pick: F and G together, from the AI Futures Project's Q3.5 Timelines Update, 10 Nov 2026 (the authors' all-things-considered forecasts, assuming no further deliberate slowdown).**
- The 2027 premise matches their SAR forecast: all six authors expect it in 2027 (medians May-Aug 2027 where stated).
- The film's endpoint matches their TED-AI medians, Sep 2027 to Sep 2028, one per author. The simulation's thinking crossover (early 2028) is in the middle of that range, and its superintelligence (Sep 2028) is at the late end with Eli and Romeo.

Why this is the closest honest match:
- It is their newest published forecast, made a month before today.
- It uses the authors' own all-things-considered numbers, not a single model run.
- It is the milestone pair that L19 actually names: "the work of the best researchers" is SAR, and "superintelligence" or "more thinking work than all people" sits closest to TED-AI ("can automate all white-collar work").
- It makes the film look no more aggressive than the forecasters, which is the honest direction to err.

Two caveats the chart must keep:
1. TED-AI is a capability bar, not a count of hours. Label it in their words, never as "the thinking crossover".
2. The forecasts assume no further deliberate slowdown, and the spread is wide (Romeo's 80% range runs to 2037). The source line carries the first point. The slip beat carries the second.

Drop the AI Impacts survey and the Anthropic economists bar from this shot. Neither is in L19.

## 4. Proposed chart (B1, L19 0-22.5 s, then the existing hand-off)

**What it plots.** The x axis is one linear time axis, 2026.5 to 2030.5. It zooms out to 2040 on "years to 2040" (23.7 s), so the hand-off into Premise's run chart stays as it is. The today marker is at Dec 2026 ("today · Dec 2026").
- **Simulation (dashed, SIMULATION mark):** thinking work in cubes a year, on a linear y axis from 0 to 8. "people" is warm: solid to today (the measured ~2 cubes, L5), then dashed. "machines" is cool and dashed from today. It crosses the people line in 2028 and leaves the top by mid-2028, with an arrow and "about 40 cubes a year by 2029, off this scale". The open-ring crossover reads "machines do more thinking work than all people · 2028". A thin dashed tick at 2028.68 reads "superintelligence · late 2028".
- **Premise pin (white):** at 2027, "AI as good as the best researchers · 2027".
- **Expert forecast strip (purple #A07AF6, EXPERT FORECAST mark), above the plot.** The strip title reads "AI Futures Project forecasters, Nov 2026". It has two rows:
  - Row 1: a band over 2027, "AI as good as the best researchers · all six: likely in 2027".
  - Row 2: five dots, Sep 2027 · Apr 2028 ×2 · Sep 2028 ×2, joined by a hairline. Labels: "AI that can do all white-collar work · Sep 2027 – Sep 2028" and "one dot = one forecaster's median". Names stay optional, as a Geoff call like the coin-flip dots.
  - Faint vertical guides drop from the strip to the crossover and superintelligence ticks, so the eye reads the alignment.
- **Source line (top, 17 px mono, out of the subtitle band):** "simulation: the film's model, typical run that goes well (run 4316) · forecasts: AI Futures Project, "Q3.5 Timelines Update", 10 Nov 2026, each author's all-things-considered median, assuming no further deliberate slowdown · linear axes".
- Nothing sits below y 880. The year labels end at y ≈ 860.

**Animation on the words** (L19 word offsets; one new label at full strength at a time, the previous one recedes):

| Words (s) | On screen |
|---|---|
| "This film is a scenario" (0-1.0) | The axis draws on, plus the today marker and the people line (solid to today). |
| "in 2027 an AI can do the work of the best researchers" (3.1-6.2) | The pin drops on "2027", and its label lands on "best". The mind/person pair from v15 can stay small beside the pin for these 4 s if Geoff wants to keep it. It leaves on "That timing". |
| "within a year or two it becomes a superintelligence" (7.5-9.1) | The machine line draws from today on "within" and crosses the people line, then the crossover label. "superintelligence · late 2028" lands on its word. The SIMULATION mark lands with the dashed line. |
| "That timing follows AI 2027" (10.8-12.7) | The purple strip title and the EXPERT FORECAST mark come in. Row 1 (the 2027 band) lands on "2027", directly above the pin. |
| "a scenario from the AI Futures Project whose forecasts" (13.8-16.3) | Row 2's five dots drop in one by one (snap), and the guides draw down to the crossover and superintelligence ticks. |
| "have mostly held so far" (17.0-17.9) | Hold. Optionally add one small line: "reality at 70-90% of AI 2027's pace (Aug 2026), now 5 months ahead of it (Nov 2026)". |
| "if it slips, most of what follows still happens later" (19.0-21.4) | A faint copy of the machine line, crossover and superintelligence tick slides 2 years right and fades. The forecast strip stays put. |
| "I built a simulation of the years to 2040" (22.5-24.5) | The strip and labels fade. The axis zooms out to 2040 and becomes Premise's run-chart axis, as now. |

## 5. Files a later implementation would change

- `motion/src/sectionB/RulerSet.tsx`: replace the forecast layer. Remove AIF_CDF, ESPAI and ANTH and their labels. Add the people and machine lines (from `motion/src/data/labour.json`), the crossover, the superintelligence tick, the two-row AI Futures strip and the slip ghost. Re-cue (and fix the "most" vs "mostly" cue).
- `motion/src/sectionB/Premise.tsx`: change the L19 x window (PL19, X1_19) to 2026.5-2030.5 and zoom out to 2040 on "years to 2040". Show the ForecastTag and SimTag in B1, not only at "this one".
- New `motion/src/data/aif_q35_2026.json`: the Q3.5 medians, each with its source URL and date. Retire `motion/src/data/aif_dists.json` (Dec 2025).
- `motion/src/credits.ts`: add the AI Futures Q3.5 source (and the METR report, if the optional line is used).
- `motion/src/charts/P1Charts.tsx` (PremiseRuler, legacy): its subtitle "AI Futures Project forecasters, as of November 2026" is fine; update it only if that composition is still used.
