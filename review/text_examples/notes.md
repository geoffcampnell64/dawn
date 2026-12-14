# Text edits on the busiest scenes (text_audit_20261212)

BEFORE = current code (HEAD, rendered from a clean export). AFTER = the same frame with only the text-audit rewrites and cuts for that shot. Stills are at half scale (960 px). Times are section seconds in the current composition.

| NN | Shot | Comp · time | What changed |
|---|---|---|---|
| 01 | B1 "This film is a scenario" | SECTION-B · 53.9 s | Subtitle "built on one assumption about timing" → "one assumption: an automated AI researcher in 2027". "if the dates slip: the same story, later · illustrative" cut. "← AI research automated within 2027" loses the arrow glyph; a short leader line replaces it (not visible at this frame). Source: "Apr 2025 (ai-2027.com)", "surveyed Dec 2024, published Sep 2026", "Anthropic economists, Dec 2026". The audit's "<paper title>" placeholder is not filled because the title is unknown. |
| 02 | B6 The hall of AI researchers | SECTION-B · 102.0 s | "≈ 320 million / ≈ 500 million / ≈ 760 million / ≈ 1.2 billion" → "about …". Source "simulation (v5), …" → "simulation, typical run that goes well · …". At another moment the Amodei source shows only the attribution, "Dario Amodei, "Machines of Loving Grace", Oct 2024". "illustrative · the internet, simplified" cut. |
| 03 | P2-003 The people who review | P2A · 26.0 s | "people review" and "a small sample" cut; the counters stay. Source "Illustrative, not simulation output: …" → "Illustration, no simulation data: …". Elsewhere in the same shot, "whose leaders nobody elected", "whose intentions?" and "what counts as good?" are cut. |
| 04 | P2-020 The campaign planner | P2A · 212.8 s | "18,000 versions · each one made for someone" → "18,000 versions, one for each audience". The headline "within reach of a small group" is cut, as are the other two headlines, "one synthetic speaker, …" and "an AI plans the whole campaign". Earlier in the shot, "eight viewers · eight different videos · one goal: …" → "a different video for each of 8 viewers, all made to keep them home on Thursday". The Salvi et al. source gets the paper title. |
| 05 | P2-030 About sixty days | P2B · 145.6 s | Title "About sixty days" → "About 60 days". "days 1-30 / 31-60" now use en dashes. "have a real look" cut. Source "Illustrative. About sixty days is this film's plan, not an existing rule." cut (it repeats the subtitle). |
| 06 | P2-033 The list (grids and water) | P2B · 166.5 s | The list items now use the five big Label strings unchanged. The ✓ and › glyphs are gone; colour marks the current item. The caption "A water treatment plant's clarifier, from above" is cut. |
| 07 | High blood pressure, under control | P3B · 183.0 s | "by the mid-2030s · simulation" → "by the mid-2030s · this film's scenario". The source line changes the same way ("mid-2030s: this film's scenario"). |
| 08 | P7-008 Your representative | P7 · 64.0 s | Title "where do your representatives stand?" → "Your representative's record". In the same sequence, "one question, to whoever represents you" (the letter) and "vote for candidates who back the treaties and reforms" (the ballot) are cut. |

Files touched for these eight:
- `sectionB/Premise.tsx` (B1 lines only)
- `sectionB/HallV3.tsx` and `sectionB/Hall.tsx`
- `p2a/Takeoff.tsx`
- `p2a/DualUseHumans.tsx` (the planner only, not the HUD)
- `p2b/Testing.tsx`
- `p2b/Footage.tsx` (the list and the Water caption)
- `p3b/Review6.tsx` (the BP lines)
- `p7/Act.tsx`

These edits are included in `review/charts/planned_fixes.diff`. None of the eight shots is a FIX or REWORK chart, so the AFTER stills show only the text changes.
