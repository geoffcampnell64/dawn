# A13 sources: Claude's share of the work inside Anthropic (researched 10 Dec 2026)

Chart: motion/src/sectionA/Charts.tsx `ChartShare` (composition A13-share). Two measures, drawn distinctly and never joined.

## Shown: the narrated measure (white squares + line, ink beneath)
Anthropic R&D Automation Index: share of R&D staff work time (≈15,000 tasks from weekly 20% staff samples in July 2026, weighted by person-time) on tasks at "AI leads" (AL4, Epoch AI scale: Claude does most of the task end-to-end, a person supervises).

| Date | Value | Source |
|---|---|---|
| Feb 2026 | under 1% (drawn at 0.5%) | Anthropic, "Measurements for understanding the pace of AI development inside frontier labs", 17 Sep 2026, chart alt text. https://www.anthropic.com/institute/measuring-pace-of-ai-development |
| Aug 2026 | 26% | same page, text: "Claude 'leads' 26% of Anthropic's AI R&D work" (as of August 2026) |

Same page, not drawn: share at or above "AI collaborates" >90% (Aug 2026); fully autonomous (AL5): none.
**Gap: monthly values.** Secondary coverage (origami.sa, alphasignal.ai) describes Anthropic's chart as a monthly stacked area, Aug 2025 to Aug 2026. The image is on assets.claude.com, which this session cannot reach, and no text source gives the intermediate months (one blog says "1% in March"; unverified). To add them: allow assets.claude.com (or open the page), read the months, and add them to `LEAD` in Charts.tsx; the line and ink follow. No update of the index published since (checked anthropic.com, metr.org, 10 Dec 2026).

## Shown: context, a different measure (grey hollow marks)
Share of code merged into Anthropic's codebase written by Claude (lines attributable to Claude; Anthropic calls it conservative).

| Date | Value | Source |
|---|---|---|
| Feb 2025 (before Claude Code research preview) | "low single digits" (drawn as a 1-4% range) | Anthropic, "When AI builds itself", 4 Jun 2026. https://www.anthropic.com/institute/recursive-self-improvement |
| May 2026 | "more than 80%" | same page, footnote 3 |
| Nov 2026 (not joined: counts changes to the core codebase) | "over 90% of the changes merged into Anthropic's core codebase" | Anthropic, "Introducing Claude Fable 5.2 and Claude Mythos 5.2", 9 Nov 2026. https://www.anthropic.com/claude-fable-and-mythos-5-2 |

## Headcount readout (unchanged)
≈3,800 early 2026 (Revelio Labs estimate, third-party); ≈5,300 at 30 Sep 2026 (S-1, 26 Oct 2026, via press). Company-wide, not research staff.

## Checked, not drawn (different measures, kept off the chart)
- METR, "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026", 5 Nov 2026 (https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment; PDF https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf). No share-of-work figure. Capability trend 1.9x the pre-Oct 2025 pace (95% CI 1.5-2.8x), perhaps ≈80% of it due to AI. Self-reported uplift from Slack polls, Jan 2025 to Oct 2026: ≈1.2x (Claude 3.7 Sonnet) to ≈12x (Model 4). Lines of code, PRs and usage series were seen by METR but not published.
- Anthropic, "How AI is transforming work at Anthropic", 2 Dec 2025 (https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic): 132 staff self-report using Claude in 28% of work (≈Aug 2024) and 59% (Aug 2025); productivity +20% then +50%. "Uses", not "leads".
- "When AI builds itself" (4 Jun 2026): March 2026 survey of 130 research staff, median ≈4x output with Mythos Preview; merged code per engineer ≈8x 2024 levels by Q2 2026.
- Anthropic spokesperson to Fortune, Jan 2026: 70-90% of code company-wide written by Claude (secondary; not opened).
- METR review of the Feb 2026 Risk Report's R&D section (8 May 2026): no figures.
