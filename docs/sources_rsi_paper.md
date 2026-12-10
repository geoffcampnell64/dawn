# Fact-check: RSI working paper vs. script L7 and L9 (researched 10 Dec 2026)

Scope: script/parts/00_cold_open_and_part1.txt L7 and L9, data/metr_time_horizon_p50_v1_1.csv, and the claims in Jones et al. (2026) that the film might use. Research only; nothing in script/ or motion/ was changed.

Blocked hosts: darioamodei.com and www.rdworldonline.com (DNS refused by this session's network), and blog.aifutures.org (proxy 403). Amodei's own wording could not be read; see section 4.

## 0. The paper itself: public (HOLDS)

- Landing page: https://www.anthropic.com/research/working-papers/2026-04 ("The Anthropic Institute Working Paper No. 2026-04 ... Published Dec 10, 2026").
- PDF: https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf (downloaded; the text matches our local copy, including "by at least six weeks and will experiment with a 14-day waiting period").
- Plain-language summary: https://www.anthropic.com/research/acceleration-in-ai-capabilities ("Understanding the acceleration in AI capabilities", Dec 10, 2026).
- Abstract: "Absent efforts to pace AI's progress, we find that the AECI, around 186 today, exceeds 300 by the end of 2028 in 69 percent of the cases we examine."

## 1. L7: METR time horizon

| Claim | Verdict | Source and quote |
|---|---|---|
| "doubles about every three and a half months" | **Holds only as our own 2024-26 fit. METR's published figure is about 4.2 months.** | METR's data file https://metr.org/assets/benchmark_results_1_1.yaml gives `doubling_time_in_days: from_2023_on: point_estimate: 128.744` (CI 104.4-158.0), i.e. **4.2 months (3.4-5.2)**. The fit "excludes points with central estimate p50 > 16 hrs", so it leaves out Mythos Preview. Anthropic, "When AI builds itself" (https://www.anthropic.com/institute/recursive-self-improvement): "doubling roughly every four months, up from an earlier trend of doubling every seven months." Our 3.4-month figure is a least-squares fit to the 2024+ rows (docs/design_metr.md). Safer wording: "about every four months". Otherwise keep "since 2024" on screen. |
| "now it means hours" | **Holds for METR's measured values, but is at the edge.** | Latest METR measurement: Claude Mythos Preview (early), 2026-04-07, p50 = 1,045 min = **17.4 h** (CI 8.5-55 h). This is the last row in METR's YAML and in our CSV. METR (https://metr.org/time-horizons/) says "Measurements above 16 hrs are unreliable with our current task suite". The page is "LAST UPDATED September 8, 2026" with the note "Clarified that this page is no longer actively updated." METR has published **no newer official time-horizon point**. |
| Paper's "about a week of human work today for GPT-6 Astra" | **Not a METR measurement; an inference.** | Paper footnote 3: "risen from 2 seconds for GPT-2 (METR, 2025) to about a week of human work today for GPT-6 Astra, which is 16 doublings, or 80 points at 5 points per doubling." 2 s x 2^16 = 36 h, which is about one working week (40 h), not seven days. The summary page repeats it ("from about a week of human work today"). Anthropic (Jun 2026) projected: "tasks that take a skilled person days could come into range this year. In 2027, AI systems could be capable of tasks that take a person weeks." |
| "on this curve it soon means days" | **Arguably already true in working days.** | 17.4 h is about two working days, and 36 h (the paper's estimate) is about a working week. Suggested wording: "now it means a day or more of work, and on this curve it soon means weeks". If we keep "hours", we should not quote the paper's "week". |
| "5 AECI points ≈ one doubling" | **Holds (paper's own rule of thumb).** | Paper section 1: "Historically, each additional 5 points has roughly doubled that time horizon (Ho et al., 2025; METR, 2025)." |

### Possible CSV rows (data/metr_time_horizon_p50_v1_1.csv)

METR's official file (benchmark_results_1_1.yaml, 27 models) ends at the same row as our CSV, `claude_mythos_preview_early_inspect,2026-04-07,1044.780145,508.876789,3304.261235,True`, so **no official rows are missing**. One unofficial point exists, from a METR blog post, not the YAML:

```
gpt_5_6_sol,2026-07-08,678,300,2400,False
```

- Source: METR, "Summary of METR's predeployment evaluation of GPT-5.6 Sol", 26 Jun 2026, https://metr.org/blog/2026-06-26-gpt-5-6-sol/. Quote: "if we follow our standard methodology of marking cheating attempts as failures, we arrive at a 50%-Time Horizon point estimate of around 11.3hrs (95% CI: 5hrs - 40hrs) ... we do not consider any of these numbers to represent a robust measurement".
- The date is approximate (Kaplan's chart puts GPT-5.6 Sol at 2026.517, about 8 Jul 2026).
- **Recommendation: do not add it**, or show it only as a flagged hollow mark.
- METR's later posts (Mythos 5, Mythos 5.1, Opus 5.5, Mythos 5.2) give no time-horizon numbers.

## 2. L9: METR's assessment of Anthropic

Source: METR, "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026", published 5 Nov 2026, https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/

| Claim | Verdict | Quote |
|---|---|---|
| "When METR assessed Anthropic in November 2026" | **Date slightly off.** | "From August 12 to October 29, 2026, METR staff performed a high-access evaluation at Anthropic". Findings are "as of October 2026"; the report was published 5 Nov. Fix: "In a report published in November 2026, METR found..." |
| "improving about twice as fast as before" | **Holds (with wide uncertainty).** | "As of October 2026, Anthropic is likely improving the capabilities of their models on well-specified tasks at around twice the rate they did between March 2024 and October 2025. This estimate is given with high uncertainty; we would not be surprised if the true acceleration was closer to 1.3x or 3x the historical rate." AECI: "growing at an estimated 1.9x the pre-October 2025 rate [95% confidence interval: 1.5-2.8x]". Caveat: if non-Anthropic models are included, "1.4x is more accurate" is one of two readings METR gives. |
| "mostly because AI was helping to build them" | **Holds.** | "A majority of this acceleration today is likely attributable to Anthropic's extensive use of AI to do R&D, though there is significant uncertainty and other causes likely played a large role in acceleration in late 2025." Also: "We guess that a majority (perhaps ≈80%) of the current (October 2026) acceleration is due to AI." and "R&D is accelerated primarily via AI assistance rather than fully autonomous contributions". On compute: "We are confident that the acceleration was not due to an acceleration in the scaling of training compute." |
| Self-reported speedup ~1.2x to ~12x (paper) | **Holds, with a date nuance.** | METR chart caption: "rising from about 1.2x for Claude 3.7 Sonnet to about 12x for Model 4" (Jan 2025 to Oct 2026; the paper says Feb 2025). Text: "For the most capable internal model in October 2026, average self-reported uplift was ≈12x." METR calls this "only very loose evidence". |
| "Claude now leads about a quarter of its research work, up from almost none at the start of 2026" | **Holds, but the figure is as of August 2026.** It comes from Anthropic, not METR, so it should be attributed to Anthropic as it is now. | Favaro and Wright, "Measurements for understanding the pace of AI development inside frontier labs", https://www.anthropic.com/institute/measuring-pace-of-ai-development: "As of August 2026, ... Claude "leads" 26% of Anthropic's AI R&D work." Chart alt text: "Claude now leads 26% of Anthropic's model R&D tasks, up from under 1% in February 2026." It counts "R&D work", not "research" only. See also docs/sources_A13.md. |
| Claude writes >90% of code added (paper) | **Unverified here.** | The paper cites the S-1 Amendment No. 3, p. 142 (sec.gov, not fetched). Latest public Anthropic figure we could reach: "As of May 2026, more than 80% of the code we merge into Anthropic's codebase was authored by Claude" (https://www.anthropic.com/institute/recursive-self-improvement). |

## 3. AECI data: public, with per-model values (HOLDS)

Kaplan, "Measuring model capabilities for pacing the frontier", published 4 Dec 2026, https://www.anthropic.com/research/measuring-capabilities-pacing-frontier. Figure 2 ("Anthropic ECI values over time for Anthropic and OpenAI") embeds its data in the page. The table below is extracted from the page HTML; a copy is at /tmp/claude-0/s/986688174226/scratchpad/dl/kaplan_aeci.csv.

Caveats from the page:
- "Claude models are dated at internal release, except Claude 2, which is at public release."
- OpenAI values are "from public settings, so the two lines are not like-for-like."
- The paper's Fig. 1 uses "AECI scores as of 4 December 2026, the data behind Kaplan (2026). The scores in Anthropic (2026a) were updated after that date and differ slightly."

The paper's numbers check against this table: 133 (3.6 Sonnet, Oct 2024) to 186 (internal, Nov 2026); "the slope ... rises from 15.3 to 32.3 points per year"; estimated break on "3 October 2025".

| Series | Model | Date (decimal yr) | AECI |
|---|---|---|---|
| Anthropic | Claude 2 | 2023.523 (Jul 2023) | 117.0 |
| Anthropic | Claude 3 Opus | 2024.162 | 124.2 |
| Anthropic | 3.5 Sonnet | 2024.457 | 130.0 |
| Anthropic | 3.6 Sonnet | 2024.775 | 132.9 |
| Anthropic | 3.7 Sonnet | 2025.134 | 140.5 |
| Anthropic | Opus 4 | 2025.378 | 143.5 |
| Anthropic | Sonnet 4.5 | 2025.723 | 148.0 |
| Anthropic | Opus 4.5 | 2025.882 | 151.8 |
| Anthropic | Opus 4.6 | 2026.063 | 157.6 |
| Anthropic | Opus 4.7 | 2026.274 | 161.1 |
| Anthropic | Opus 4.8 | 2026.378 | 164.4 |
| Anthropic | Fable 5 | 2026.413 | 169.9 |
| Anthropic | Opus 5 | 2026.539 | 170.7 |
| Anthropic | Fable 5.1 | 2026.597 | 174.6 |
| Anthropic | Opus 5.5 | 2026.687 | 177.4 |
| Anthropic | Fable 5.2 | 2026.723 | 179.4 |
| Anthropic (other) | Opus 4.1 (no thinking) | 2025.572 | 139.4 |
| Anthropic (other) | Mythos Preview | 2026.246 | 168.0 |
| Anthropic internal | Internal model Aug 2026 | 2026.597 | 175.8 |
| Anthropic internal | Internal model Sep 2026 | 2026.731 | 181.8 |
| Anthropic internal | Internal model Nov 2026 | 2026.857 | 186.3 |
| OpenAI | GPT-4 | 2023.446 | 120.2 |
| OpenAI | GPT-4 Turbo | 2023.846 | 123.3 |
| OpenAI | GPT-4o | 2024.364 | 127.3 |
| OpenAI | o1-preview | 2024.698 | 134.4 |
| OpenAI | o1 | 2024.961 | 142.5 |
| OpenAI | o3 | 2025.287 | 148.8 |
| OpenAI | GPT-5 | 2025.597 | 151.6 |
| OpenAI | GPT-5.2 | 2025.942 | 156.4 |
| OpenAI | GPT-5.4 | 2026.172 | 160.2 |
| OpenAI | GPT-5.5 | 2026.307 | 162.6 |
| OpenAI | GPT-5.6 Sol | 2026.517 | 165.8 |
| OpenAI | GPT-6 Astra | 2026.671 | 173.6 |
| OpenAI | GPT-6.2 Astra | 2026.876 | 176.4 |

"AI R&D Risk Update: December 2026": **not found.** The paper's URL (https://anthropic.com/dec-2026-aird-risk-update) returns 404, and a web search found nothing. So we cannot chart its updated scores, the agent-team AECI, or the "factor of 2.2" figure. Use Kaplan's 4 Dec data.

The public Epoch ECI (a different scale) has Claude Fable 5.2 on top at 173 (https://epoch.ai/benchmarks, updated 10 Dec 2026).

## 4. Pacing facts (Amodei, "We Must Pace the Frontier, Part 2", Nov 2026)

**Unverified at the primary source:** darioamodei.com is blocked in this session.

What we could confirm:
- The paper (public PDF, section 8): "Anthropic, for example, recently announced that it has delayed the pretraining of its next frontier model by at least six weeks and will experiment with a 14-day waiting period before using new frontier models for capabilities research (Amodei, 2026b)."
- Anthropic's summary page: "Anthropic, for example, recently announced that it has delayed the pretraining of its next frontier model, among several other steps".
- Kaplan (4 Dec): "The proposal in Dario's recent essay, where AI companies would not use frontier-advancing internal models for research and development on AI capabilities for a set number of days after training, is a promising way of slowing the loop".
- Secondary coverage (search snippets only; hosts not fetched) agrees: the delay is "at least six weeks, from November to January", and Anthropic is testing a 14-day wait.

Verdict: **holds** on Anthropic's own published restatement. Quote Amodei directly only after someone reads https://darioamodei.com/post/we-must-pace-the-frontier-part-2.
