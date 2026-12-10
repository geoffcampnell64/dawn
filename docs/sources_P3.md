# Part Three sources (real footage, photos, micrographs, pages), 10 Dec 2026

Scope: every R / PB shot in docs/plan_P3.md. Files in `assets/broll/P3/<shot>/`. Nothing paid, no code edited.
Score = rubric /14 from a 4-frame strip (video) or the full still. "PASS" = no hard reject and >= 11.
Blocked from this session (proxy): www.nature.com, static-content.springer.com, www.flickr.com, res.cloudinary.com, alpo.ge, openai.com, math.mit.edu, defensesindepth.bio, thumb.wikimedia.org. DVIDS API rejects the key ("API key is not in a valid format"; 57 chars, starts key-), so no DVIDS search ran. Commons API was heavily rate-limited (429, shared IP); some searches did not complete.

## 1. Shot table
| Shot | Line | Pick (file) | Source id / URL | Licence | In-out | Score | Judgement |
|---|---|---|---|---|---|---|---|
__ROWS__

## 2. The maths wall (L67, shot 008): data/binder_problems.csv
- Source: Damon Binder, "Quantifying the mathocalypse", LessWrong, posted 2 Dec 2026 (user djbinder), fetched via the LessWrong GraphQL API.
- **The post does not list all 300.** It names the 2026 top 10 (App. A table) and ranks for every AI-resolved problem with a published compute figure (App. B table), 54 ranked problems in all, plus Lindelöf and density hypotheses (unranked, settled by the RH proof). The full ranked 300 is only in his interactive tracker (defensesindepth.bio/quantifying-the-mathocalypse/interactive/), whose host is blocked here. The CSV has rows 1-300; the 246 unnamed ranks say so (status `unknown`). To fill the wall, allow that host and re-run.
- Totals the post states: 95 of the top 300 resolved since May 2026 (88 by AI or people working with AI, 7 by people alone; from ~85 separate results). By rank band, resolved since May 2026: 1-10: 5; 11-30: 4; 31-100: 23; 101-300: 63. "an unprecedented 32 of the top 100 problems have been resolved in the last six months. That is more than the number resolved from 1992 to 2025 combined." Normal rate "about 1% per year"; "almost a third of the top 300". 46 partial results on 38 still-open problems (e.g. OpenAI's Hodge for CM abelian varieties).
- Status vocabulary: the post counts accepted, machine-checked and claimed resolutions alike and does not say which applies to each problem; the CSV records "solved since May 2026" plus the direction (proved/refuted) from the linked source.
- Top 10 gap: the post says 5 of the top 10 fell, but names only four (RH 1, ETH 2, UGC 6, SETH 7). The fifth (one of P vs NP, BSD, cosmic censorship, Waring, Goldbach, Jacobian) is not named: all six left `unknown`. Note ETH was *refuted*, so P vs NP is not settled by it.
- Cross-checks: Erdős–Sós (rank 140) confirmed by erdosproblems.com/548 ("A proof of the full conjecture was given by GPT-6 Astra"). Sunflower (rank 208): OpenAI catalogue has "An exponential bound for sunflowers" (24 Nov 2026), but erdosproblems.com/20 is not yet updated (last edited 20 Oct, 0 proof claims): flag. Köthe (92) disproof confirmed by github tadamcz/koethe (GPT-6 Astra, Epoch run). 3SUM/APSP refuted: arXiv 2610.06783 (Alman, Vassilevska Williams). ETH refuted: github anthropics/formal-math `eth/` and OpenAI lean/docs/378. Epoch's FrontierMath Open Problems list (49 problems) overlaps little with Binder's 300; its one "Breakthrough" AI solve (smooth 4D Poincaré, counterexample) is not named in Binder's post.
- **Researcher-years: confirmed.** Quote: "A straight-line extrapolation suggests about 12,000 researcher-years, somewhat more than the cumulative effort on these problems over the last forty years, while a logarithmic fit, in which each further problem takes more effort than the last, suggests about 35,000." It covers the **88** problems resolved by AI or people working with AI (not all 95). L67's "researcher-years of work" matches; "the problems solved" is slightly wide (88 of 95): flag only.
- Script check L67: "about one percent" OK; "almost a third" OK; "thirty-two of the top hundred, more than the previous three decades managed combined" = post's 1992-2025 (34 years): OK.

## 3. Pages (motion/public/paper/, 1920 px wide, DPR 1)
| File | Page | Sentence to highlight | Box in the PNG (x, y, w, h; per-line rects in binder_p3_boxes.json) |
|---|---|---|---|
| binder_p3_headline.png (1920x799) | Binder post: "32 of top 100" paragraph + rates table + "almost a third" paragraph | "As we can see in the figure, an unprecedented 32 of the top 100 problems have been resolved in the last six months. That is more than the number resolved from 1992 to 2025 combined." | 589, 63, 679, 46 (2 lines) |
| same | — | "Over the past six months we've seen almost a third of the top 300 solved, which represents over 25 years of normal progress." | 589, 638, 658, 46 |
| binder_p3_researcher_years.png (1920x328) | Binder post, App.-level paragraph | the 12,000 / 35,000 researcher-years sentence above | 589, 87, 671, 98 (4 lines; first line starts x=1155) |
- The headline **chart** itself could not be captured: the post's figures are hosted on res.cloudinary.com (blocked); webfonts also blocked, so text renders in a fallback serif. Re-shoot when those hosts are allowed; the script is in the session scratchpad (Range.getBoundingClientRect method).
- **Alpöge Riemann proof page: not found.** No arXiv entry by Alpöge on RH (his arXiv list: 2608.13637 "More than two thirds of the zeta zeros...", Aug 2026; 2611.26772 3D Euler blow-up, Nov 2026). Binder links the release as alpo.ge/remark.pdf (host blocked). No Anthropic announcement page found (anthropic.com/research lists only the Aug 2026 zeta-zeros post). Related on arXiv: 2611.37492 (independent build audit of "the Alpöge Lean Archive for the Riemann Hypothesis"), 2612.08225 (Riemann Proof Atlas). No screenshot taken.
