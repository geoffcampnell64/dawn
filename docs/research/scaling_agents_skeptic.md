# Skeptic review: does "Evidence from scaling agents at Anthropic" (15 Dec 2026) change Dawn?

Lens: whether the source is consistent with the simulation, and which caveats must go with any number we use. Sources read: the page notes (`anthropic_scaling_agents_20261215.md`), the full report text (`anthropic_scaling_agents_report.txt`, 22 pp.), `data/wargame/v5/README.md` + `code/params.py` + `code/labour.py`, `docs/wargame_review/V5_RESULTS.md`, `data/wargame_labour_by_year.csv`, `motion/src/lib/series.ts`, `motion/src/data/aif_q35_2026.json`, `docs/rsi_paper_implications.md`, script L1–L43 (parts/00, 02), and the A12b/A13 chart code in `motion/src/sectionA/Charts.tsx`.

**Verdict: the simulation and its dates stay as they are. Cite the report only as current evidence. It is consistent with the premise: for the capability signals it is "on track", not "ahead". Its volume numbers grow far faster than the simulation's global ramp, but by the report's own account they do not measure capability, so they do not contradict the simulation. One line, L27 ("without the friction"), is now contradicted by evidence. Two figures, "200 times" and "43,000 agents", are easy to misuse.**

## 1. What the film assumes (for comparison)

| Assumption | Value | Where |
|---|---|---|
| Superintelligence (SI) year | Lognormal, median 2029.0 (p10 ≈ 2027.9, p90 ≈ 2031.0, clipped 2027.5–2036). Typical run 4316: **2028.68** | `params.py` `SI`; V5_RESULTS typical runs |
| Automated AI researchers | SI − 1 y: sim median ≈ **2028.0**; typical run ≈ **Sep 2027 (2027.68)** | `AUTO_RES_LEAD` |
| Machine thinking work | engineer-equivalents (round-3 path: 20 M in 2026, 200 M in 2027, 2 bn in 2028, on the build clock) × 8,760 h × a logistic capability ramp centred on the run's SI, width 0.3 y | `labour.py` `run_labour` |
| Machine thinking, 1 Jan 2027 | 0.0065 trillion h/yr (≈ 0.3% of human thinking work) → 0.96 by 1 Jan 2028 (≈ ×150 in 2027) | `wargame_labour_by_year.csv` |
| Thinking crossover | 2028.17 typical run (good-run median 2028.47; p10–p90 2027.74–2030.19). Charts: `THINK_X = 2028.2`, label "2028" | V5_RESULTS; `series.ts` |
| Premise (L19) | "in 2027 an AI can do the work of the best researchers … within a year or two … superintelligence"; follows AI Futures Q3.5: all six authors put SAR "likely in 2027" (stated medians May–Aug 2027); their model, conditioned on a **1.7×** AI-attributed acceleration in Nov 2026, gives a SAR median of Feb 2027 | `aif_q35_2026.json` |
| Earlier check | The RSI working paper (10 Dec) already put AECI's slope at 15.3 → 32.3 pts/yr since Oct 2025 (2.1×). Conclusion then: "SI timing consistent; no change" | `rsi_paper_implications.md` |

The simulation is not calibrated to present-day AI usage. It starts on 1 Jan 2027 with an assumed ramp. Nothing in it is a "late-2026 measurement" for the report to beat or miss.

## 2. Is the report ahead of, on, or behind the typical run for late 2026?

| Report evidence | Exact wording / figure | vs film | Why |
|---|---|---|---|
| AECI | "Claude has improved more than twice as quickly since late 2025 as in the years before" (p.2; trend fitted Jan 2024–Oct 2025). The notes' "2.2×" is a figure label | **On.** Not new evidence | It is the same index and break as the RSI paper (2.1×) and the A12b chart. It is slightly above the 1.7× that AI Futures conditioned on for its Feb 2027 SAR median, so if anything it pushes slightly earlier. The report adds: "it is hard to prove how far agents are responsible for this acceleration" (p.10–11). |
| Claude led 26% of AI R&D | "In August, Claude led 26% of our AI R&D, up from under 1% in February" (p.2) | **On.** Already in L9 and A13 | This is a share of R&D **staff time** on tasks Claude leads, with people supervising (A13 caption, from the R&D Automation Index). A straight line from <1% to 26% over Feb–Aug reaches 100% around early 2028. Any acceleration brings that into 2027. That fits the typical run (automated researchers Sep 2027) and the premise. But "leads a task" is not "as good as the best researchers". |
| Workweek-plus work | "grew from about 4% in March to about 70% in October" of output tokens (p.8) | **Not comparable** | This is a Claude-estimated share of agent team output, and "some sessions also include guidance from a person". It is not single-agent autonomy, and not a METR horizon (L7 "more than two working days" stays correct). |
| Volume | "roughly 200 times as much work in October as in March" (p.10; Fig 8: 195×) | **Ahead of the sim's growth rate, but not a capability measure** | Extrapolated back, the sim's global machine-thinking series grows at most about ×27 in any 7 months (ramp ≈ 3.3 e-folds/yr plus engineer-equivalents ×10/yr), and about ×250 across 2027. One company's internal volume grew about ×200 in 7 months of 2026. The report: "We shouldn't conclude that AI capabilities improved as fast as the volume of work grew" (p.10). Within one firm, much of the growth is adoption and moving compute onto agents ("a 500-fold increase in the hours of agent work"). That cannot continue at this pace, because compute grows about 10× a year. |
| Agents vs staff | "about 43,000 agents running at any one time, compared with about 5,300 employees" (p.2) | **Not comparable to L25's crossover** | These are instances, not people. The crossover in L25 compares global hours of thinking work. |
| Team scaling | λ "from 0.38 to 0.91" across 14 tests; antibodies "about 0.3"; microscopes "going from eight agents to 32 yielded only about 20% more observations"; "smaller teams can eventually match the performance of larger ones" | **Supports the film's bottleneck view** | Adding copies speeds up the time to a result, with diminishing returns. It does not raise the ceiling. Physical instruments cap it. This matches L13 ("held back by the physical world"). It undercuts the literal reading of L27 (§4). |

**An order-of-magnitude check (rough; do not put it on screen).** Back-extrapolated, the typical run's global machine thinking in Oct 2026 is about 2 bn person-hours/yr (≈ 0.9 M full-time equivalents, about 0.1% of human thinking work). Anthropic's 43,000 concurrent agents add up to about 0.38 bn agent-hours/yr. The report does not say how many person-hours an agent-hour is worth, but at about 5 the two figures are equal. One lab's internal platform is a small slice of global AI use. So on a *volume* basis, the sim's late-2026 starting level looks low, possibly by an order of magnitude. On the sim's early ramp, being 10× low moves the crossover only about 0.4 y earlier (to about 2027.8). That stays inside the sim's p10–p90 band. And the sim's ramp is weighted by capability (the share of work AI does at a person's level), which is exactly the quantity the report says volume overstates. So this cannot settle anything. It only means we must never call the sim "calibrated to today's usage".

**"Best researchers in 2027": conservative or aggressive?** Neither. The evidence fits the premise, and it is largely the same evidence (AECI, METR's November assessment, Anthropic's AI R&D threshold) that already drove AI Futures Q3.5 and the RSI paper. It is not an independent new confirmation. Two points of detail:
- The sim's *median* automated-researcher date (about Jan 2028) sits at the late edge of "2027". The typical run (Sep 2027) is inside it. Relative to this evidence, the sim leans slightly conservative, not aggressive.
- "Superintelligence within a year or two": the report has nothing on superintelligence. Its diminishing returns and physical bottlenecks are mild evidence against going faster than the sim. They are not evidence for going slower.

## 3. Caveats that must travel with any number (report's own wording)

| Figure | Easy misuse | Caveat to carry (exact where quoted) |
|---|---|---|
| **"200×" volume** | "AI got 200 times better / does 200 times more research" | "We shouldn't conclude that AI capabilities improved as fast as the volume of work grew" (p.10). Sequential tasks: "agents in October couldn't have done March's exact projects in an afternoon"; waiting time is not counted; much of the work is outside AI R&D. Person-time was estimated by Claude Sonnet 5.5 (median of five estimates). One company, internal. **Recommend: do not use it in narration.** If it goes on screen, write "volume of work, as estimated by Claude", never "capability". |
| **43,000 agents vs 5,300 staff** | "AIs outnumber Anthropic's staff 8 to 1", as if they were workers or minds | These are "instances of Claude" (p.1) counted "running at any one time" on the "most-used internal agent platform". About three quarters work in teams of 10+ on shared tasks. Counting agents counts processes, not people. |
| ~70% workweek-plus | "AI now does week-long tasks on its own" (that would contradict L7) | A share of **output tokens**, using Claude's time estimates; "an imperfect measure of how useful the work is, and some sessions also include guidance from a person" (p.8). Agent teams, not one agent. |
| 26% of AI R&D led by Claude | "AI does a quarter of the research" | A share of R&D staff time on tasks Claude leads, with people supervising. August figure. Already used correctly in L9 and A13. |
| AECI "more than twice as quickly" / "2.2×" | "Claude is 2.2× smarter" | A ratio of slopes on Anthropic's own composite index, not a level. "It is hard to prove how far agents are responsible for this acceleration" (p.10–11). |
| Messages/code volume, >90% of merged changes, 8× code per contributor | "productivity up 8×" | "the volume of messages and new code almost certainly overstates how much more productive agents are" (p.6). About 75% of agent code changes vs 85% of human ones are still in place after a month. |
| Team scaling (100 agents ~4×/~10× faster) | "100× the agents = 100× the speed" | λ 0.38–0.91 across 14 tests (all on Claude Fable 5.2, controlled settings); antibodies about 0.3; "smaller teams can eventually match" larger ones. |
| Fermat in 30 h, 1,000 agents | "AI proved Fermat in 30 hours" | The report says "setting a team of 1,000 agents on the task of formalizing a mathematical proof" (p.2). That is a formalisation of a known proof, and the outcome is not stated. |
| All of the above | One company's numbers presented as "AI" in general | Internal data from one developer, about its own product, unaudited. |

## 4. Recommendation

**Do not touch the simulation, its dates, `THINK_X` or any chart's series.** The report is consistent with the premise. Its capability signal is the one already priced in (RSI paper, AI Futures Q3.5). Its volume numbers measure adoption inside one firm, not the global capability ramp the sim models. Any shift it might imply (about 0.4 y earlier at most, on generous assumptions) falls inside the sim's own spread. Re-running v5 this late would buy nothing a viewer could see.

| Item | Status | Action |
|---|---|---|
| L19 premise (2027, SI within a year or two) | Defensible | Optionally cite the report next to AI Futures in the description/credits. No script change. |
| L25 / THINK_X 2028.2 / "in 2028" | Defensible | None. |
| L1 "By late 2028 … likely" | Defensible (sim median of good runs is 2028.47) | None from this source. |
| L9 "about twice as fast", "leads about a quarter" | Defensible; the report restates both | Optional: add the 15 Dec report as a second source on the A12b/A13 captions. No new number. The AECI chart's last point is "internal model, Nov 2026"; the report's 21-model plot includes Mythos 5.2. Check whether that is a newer point before any re-render. Not required. |
| L11 "hire as many copies as your chips can run" | Defensible as imagery | Do not add an on-screen implication of linear scaling. |
| L13 "held back by the physical world" | Strengthened (the microscope test) | None. |
| L23 "almost all of that country works inside the labs" | Strengthened | Possible on-screen support: "Agents now substantially outnumber employees" (card, with the instance caveat). |
| **L27 "millions of them can work on one problem without the friction that slows any human organisation"** | **Arguably out of date.** The report shows agent teams with their own friction: diminishing returns ("more agents may duplicate work, try out conflicting ideas, or spend more time coordinating"), the team that asked for permission 61,435 times in a day, and about 3,000 disputes in about 20,000 sessions. | Smallest fix (Geoff's call; the script is locked): "with far less of the friction that slows any human organisation". Otherwise leave it, since it describes systems "once these systems think better than we do". Either way, show no agent-count visual under this line. |
| L41 "staff read very little of what its own AI agents do" | Defensible; the report adds "an engineer would need over 10 workweeks to read what their agents write in one workweek" (May 2026) | Can be cited as the source on P2-009b. |
| L7 "more than two working days" (METR) | Defensible | Do not pair it with "70% workweek-plus"; they measure different things. |

Aside (not from this source): L19 says "a simulation of the years to 2040", while v5 runs to 2045 (V5_RESULTS open question 2, which window the odds use). Check that this is intended.

**Bottom line for Geoff:** the report is current evidence that the premise is on track. It does not move the timeline. Use it for colour and for L23/L41 support, keep "200×" out of the narration, and consider the one-word softening of L27.
