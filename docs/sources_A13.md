# A13 sources: Claude's share of the work inside Anthropic (researched 10 Dec 2026)

Chart: motion/src/sectionA/Charts.tsx `ChartShare` (composition A13-share). Two measures, drawn distinctly and never joined.

## Shown: the narrated measure (white squares + line, ink beneath)
Anthropic R&D Automation Index: share of R&D staff work time (≈15,000 tasks from weekly 20% staff samples in July 2026, weighted by person-time) on tasks at "AI leads" (AL4, Epoch AI scale: Claude does most of the task end-to-end, a person supervises).

Monthly series read from Anthropic's chart "Claude now leads 26% of model R&D work" (image on the page above, assets.claude.com/31704b29...png, 1920x1230; "Source: Anthropic R&D Automation Index v2026.07", AL4 = "AI leads", vertical bars = 90% measurement intervals). Read 10 Dec 2026.

| Month | AL4 share (drawn) | How read | 90% interval (read from pixels, about +-0.5 pt) |
|---|---|---|---|
| Aug-Dec 2025 | 0 | no AL4 band visible | - |
| Jan 2026 | 0.3 | hairline only; value not readable, "under 1%" | - |
| Feb 2026 | 0.5 | hairline only; page text "under 1% in February 2026" | - |
| Mar 2026 | 1% | printed label | 0.3-2.9 |
| Apr 2026 | 3% | printed label | 0.9-5.1 |
| May 2026 | 12% | printed label | 8.3-16.4 |
| Jun 2026 | 14% | printed label | 10.7-17.8 |
| Jul 2026 | 22% | printed label | 16.7-26.8 |
| Aug 2026 | 26% | printed label + page text | 21.3-32.5 |

Labels are exact as printed; the Jan/Feb heights and the interval ends are pixel readings (scale 6.9 px per point), not published numbers. The same chart shows AL3+ ("collaborates" or more) rising from about 4% (Aug 2025) to about 96% (Aug 2026): not drawn.

## Shown: context, a different measure (grey hollow marks)
Share of code merged into Anthropic's codebase written by Claude (lines attributable to Claude; Anthropic calls it conservative).

| Date | Value | Source |
|---|---|---|
| Feb 2025 (before Claude Code research preview) | "low single digits" (drawn as a 1-4% range) | Anthropic, "When AI builds itself", 4 Jun 2026. https://www.anthropic.com/institute/recursive-self-improvement |
| May 2026 | "more than 80%" | same page, footnote 3 |
| Nov 2026 (not joined: counts changes to the core codebase) | "over 90% of the changes merged into Anthropic's core codebase" | Anthropic, "Introducing Claude Fable 5.2 and Claude Mythos 5.2", 9 Nov 2026. https://www.anthropic.com/claude-fable-and-mythos-5-2 |

## Headcount readout (v8, 15 Dec: 3,800 replaced)
≈2,900 Feb 2026 and ≈5,300 at 30 Sep 2026. Company-wide, not research staff. The Anthropic Institute, "Evidence from scaling agents at Anthropic", 15 Dec 2026: "about 5,300 employees this fall" (p. 3); Fig. 1 (p. 4) shows employees at 2.7x fall 2025, the trend fitted to the counts on 30 Sep 2025 and 30 Sep 2026 (a straight line on its log axis). So 30 Sep 2025 ≈ 5,300 / 2.7 ≈ 1,960, and mid-Feb 2026 (0.38 y on) ≈ 1,963 x 2.7^0.38 ≈ 2,860 (Feb 1-28: 2,750-2,970) -> "about 2,900". The earlier ≈3,800 "early 2026" (Revelio Labs, third-party) would need ~1.9x growth in 4-5 months and then only 1.4x in the next 7, which the report's "on-trend increase in employee headcount" (p. 3) does not support. ≈5,300 also matches the S-1 (26 Oct 2026, via press).
Agents (v8): about 43,000 agents running at any one time on the most-used internal agent platform, Oct 2026 (same report, p. 3). Instances, not workers; drawn as a cool bar on the same linear scale (zoomed out).

## Checked, not drawn (different measures, kept off the chart)
- METR, "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026", 5 Nov 2026 (https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment; PDF https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf). No share-of-work figure. Capability trend 1.9x the pre-Oct 2025 pace (95% CI 1.5-2.8x), perhaps ≈80% of it due to AI. Self-reported uplift from Slack polls, Jan 2025 to Oct 2026: ≈1.2x (Claude 3.7 Sonnet) to ≈12x (Model 4). Lines of code, PRs and usage series were seen by METR but not published.
- Anthropic, "How AI is transforming work at Anthropic", 2 Dec 2025 (https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic): 132 staff self-report using Claude in 28% of work (≈Aug 2024) and 59% (Aug 2025); productivity +20% then +50%. "Uses", not "leads".
- "When AI builds itself" (4 Jun 2026): March 2026 survey of 130 research staff, median ≈4x output with Mythos Preview; merged code per engineer ≈8x 2024 levels by Q2 2026.
- Anthropic spokesperson to Fortune, Jan 2026: 70-90% of code company-wide written by Claude (secondary; not opened).
- METR review of the Feb 2026 Risk Report's R&D section (8 May 2026): no figures.
