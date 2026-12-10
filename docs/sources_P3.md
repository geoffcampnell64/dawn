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

## P3A builder (L63-L73, motion/src/p3a/): sources used on screen
| Shot | Line | Source | Licence | Notes |
|---|---|---|---|---|
| P3-001 card | L63 | earth/Earth.tsx (NASA Blue/Black Marble) + type/HeatFrames | PD (NASA) | reused approved Part card, Africa face |
| L65-L67 wall | L65 | sectionA/blackboard_clean.png (Part One plate) + tools/edit/chalk_math.py | own | chalk writes itself; prime number line and "Riemann, 1859" added |
| L65 caption | L65 | L. Alpöge release alpo.ge/remark.pdf (via Binder's link; host blocked) · arXiv 2611.37492 (audit of the Lean archive) | caption only | no real page in motion/public/paper/ for the proof, so no paper beat |
| L67 wall | L67 | D. Binder, "Quantifying the mathocalypse", LessWrong 2 Dec 2026 (re-read via the LessWrong GraphQL API by P3A); data/binder_problems.csv | caption | 48 ranked, CSV-solved problems ticked in ink; "+ 47 more" = 95 − 48 (post's total); 32 of top 100 = 19 named + 13; 12,000 / 35,000 researcher-years (straight-line / log fit, for the 88 AI or AI-assisted) |
| P3-010 lab | L69 | Pixabay video 76395 (lumosajans), automated liquid handling | Pixabay CL | **also used by P2A (P2-017)**: one of the two should switch; no other real robot-lab clip found on Pixabay |
| P3-011 design | L69 | SrTiO3 cubic perovskite, Materials Project mp-5229 | CC BY 4.0 | band gap ~3.2 eV (measured, literature); illustration of inverse design |
| P3-012 specimens | L69 | generated still, Seedream 5.5 ($0.03), reality brief in docs/reality_briefs_overnight.md | own (paid) | objects only |
| P3-013 quantum | L69 | assets/broll/P3/013/ucl_lcn_dilution_fridge_ccby2.jpg (UCL London Centre for Nanotechnology) | CC BY 2.0 | crane down the cryostat; "2029" forecast label |
| P3-014 catalyst | L69 | code, close-packed (111) surface | own | illustrative, no specific catalyst |
| P3-015 cell | L71 | Pixabay video 17794 (ChristianZ001), beating human cardiomyocytes, phase contrast | Pixabay CL | slowed 0.64x; may overlap P3-037 "hearts regrown" in p3b: check |
| P3-016+017 trials | L71 | BIO, Informa Pharma Intelligence & QLS, "Clinical Development Success Rates 2011-2020" (2021): phase II→III 28.9%; rare disease 44.6% (figure from docs/plan_P3.md, not re-verified here) | caption | 45 = forecast (dashed, ink) |
| P3-018 brain | L73 | MNI ICBM152 2009a template (bundled with nilearn; McConnell Brain Imaging Centre) · Siletti et al., Science 2023 (cell atlas, "over 3,000 subtypes, ~3 million cells") | free with acknowledgement / caption | points coloured by region-based class mix: illustrative |
| P3-019 implants | L73 | Willett et al. 2023, Metzger et al. 2023, Lorach et al. 2023 (Nature) as captions only | — | the CC BY Nature videos could not be fetched (nature.com and springer hosts blocked; DVIDS key rejected): shown as an illustration on the brain map instead |
