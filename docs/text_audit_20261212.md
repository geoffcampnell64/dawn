# On-screen text audit, 12 Dec 2026

Read-only audit of every string the film shows. No code was changed.
Inputs: `docs/research_claudisms.md` (tell ids T1-T14), the narration writing guide, `CLAUDE.md`, `docs/02_decisions.md`, `script/parts/*.txt`.

**Scope.** These are the compositions the film is assembled from (`tools/edit/assemble_film.sh`): OPENING, SECTION-A, SECTION-B, SECTION-C, P2A, P2B, P3A, P3B, P4, P5, P6 and P7. The audit also covers the Haldane card (`P7-HALDANE`, TypeFrames `haldane`), which is rendered but not yet in the assembly list. Strings were pulled from the code with an AST pass (JSX text, string props, template literals). Only components that are actually reached from a section's shot list are included.

These were skipped as unused: SectionA `CityCount`, `Blackboard` and `CubeField`; `HallAC`; p2a `ApprovalLog`, `RacingGrid`, `Lattice`, `Crowd`, `Control`, `SwarmSea`, `Rivals` and `Tested`; p2b `PactGlobe`; p3a `Wall`; p3b `Causes`, `Codes` and `TeleOptions`; p6 `Ruler2290`, `Grind`, `Coast`, `Rain`, `Delta`, `Spread` and `Mine`; p7 `Drift`, `Question`, `Elder` and `Ring`. The old versions (`*V09`, `*V11`, `HallV3` variant E) were also skipped, along with code comments, shader source, CSS and cue words.

**How to read the tables.** Columns: file:line | current text | role | verdict | tells | proposed text | note. Each note starts with the shot id and the narration line (Lnn) the string sits under.

The rewrites are exact strings to paste in. `${…}` means "keep the existing code expression".

Rows of plain, correct world-building or data labels are grouped into ranges. For example, map place names are one row.

**Tell codes**

| Code | Meaning |
|---|---|
| T1 | leftover scaffolding |
| T2 | em dash or spaced dash |
| T3 | announcing importance, or an aphorism |
| T4 | contrast reframe |
| T5 | Claude stock word |
| T8 | vague source |
| T10 | colon or formulaic title |
| T11 | triad or fragment chain |
| T12 | Unicode symbol or arrow (≈ ~ → ✓ ■) |
| T13 | inconsistent case |
| T14 | diff narration, internal ids or production jargon |
| ECHO | repeats the narration word for word with no added value |
| CREDIT | footage or photo credit on screen |
| SIM | SIMULATION tag missing or wrongly applied |
| BAND | text in the subtitle band (y > ~880) |
| SIZE | under 18 px |
| CLIP | clipped |
| RANGE | hyphen used in a number range |
| ERR | factual or labelling error |

Verdicts are KEEP, REWRITE or CUT. Placeholder frames are marked **PH** in the verdict column and counted separately.

## (a) Summary

**Coverage.** The AST pass extracted about 3,070 string literals from the 160 source files the twelve sections reach. Code, cue words and CSS were filtered out, and the on-screen text was checked against the shot lists. It is recorded in **681 table rows**: plain labels are grouped, and every string with a problem has its own row.

Added since the brief: the P5 feedlot label (Part Five, `p5/Footage.tsx:117`) and the P4 Times source tag (`p4/Chip.tsx:57`). P5 Desal has a new photo layer but no new text.

Geoff's family review asked to reduce on-screen text. To follow that, every label that repeats the narration or adds little is now a CUT, or a REWRITE that cuts part of a group. Source lines and SIMULATION tags are kept throughout.

**Counts by verdict (rows)**

| KEEP | REWRITE | CUT | Placeholder (PH) |
|---|---|---|---|
| 387 | 222 | 57 | 15 (14 fine; 1 to reword) |

- About 18 REWRITE rows are partial cuts ("keep X, cut Y").
- In total about 85 individual strings leave the screen. Most are narration echoes, descriptions of the footage, and photo credits.

**Counts by tell (rows flagged)**

| Tell | Rows | Notes |
|---|---|---|
| ECHO (repeats narration) | 60 | |
| T12 Unicode (≈ ~ → ✓ ■) | 41 | |
| T14 diff narration, internal ids, jargon | 40 | |
| SIZE under 18 px | 35 | most are source lines at 16-17 px |
| CREDIT on screen | 27 | |
| T8 vague source | 25 | |
| SIM tag missing or misapplied | 20 | |
| RANGE (hyphen in a range) | 19 | |
| T3 announcing or aphorism | 16 | |
| T1 placeholder | 15 | |
| ERR | 14 | |
| T4 contrast reframe | 7 | |
| BAND (subtitle band) | 7 | |
| T10 colon title | 5 | |
| T2 dash | 5 | Only 1 true em dash in the film's on-screen text (a placeholder). 2 more are em dashes for interrupted speech, 1 is a dash used as a legend glyph, and 1 is a spaced en dash in a date range. |
| T11 triad | 4 | |
| CLIP | 1 | |
| T5 Claude stock words | 0 | |
| T13 Title Case | 0 | Title Case is used only for the seven Part titles, consistently. |

The T5 grep found no real hits. "honesty probe", "leverage" and "grain" are all literal uses. The text is already free of word-level tells. What remains is rhetorical moves (echo, announcement, contrast) and production residue (v5, run 4316, "drawn in code", "the line says").

**The 10 most important fixes**

1. **Stale crossover year (ERR).** The Gap Ruler reads "thinking · late 2028" and draws its bar from 2028.8. It appears on every Part card (`type/HeatFrames.tsx:71,77,104`) and in three copies: `p7/Card.tsx:39`, `p5/Review5.tsx:233` and `p7/Space.tsx:277,281`. The v5 run crosses at 2028.2, and the film says "2028" elsewhere (L25, B8, Fleet). Change the label to `thinking · 2028` and start the bar at 2028.2.
2. **Missing SIMULATION tags (house rule).** No tag appears anywhere in P6: emissions (simulated stage and removals), the ppm peak, and the held-temperature chart. It is also missing from P5 machine capacity, P5 robots built, and P7 failure runs.
3. **Simulation and forecast labels are mixed up in Part Three B.** The Section B key says science and medicine are "EXPERT FORECASTS · not simulated", and L83 and L85 say "forecasts". But P3B puts the SIMULATION tag on the malaria cure and vaccine (`P3B.tsx:42`) and labels 9 health claims "simulation". "Simulation" is also used for illustrations (`p4/Grid.tsx:291`, `p7/Space.tsx:144`, `p3b/Pushback.tsx:203`). Geoff needs to decide. The proposal is a FORECAST variant of the tag, as Firsts already does.
4. **Credits on screen.**
   - A Pixabay credit renders on screen at `p3a/Intro.tsx:237`. That div bypasses `onScreen()`.
   - 26 more rows carry photographer and CC licence credits: P2B footage, P3A cryostat, P3B Firsts and micrographs, P7 whales and the European Parliament vote that closes the film.
   - Move them to the description. Note that `credits.ts` currently keeps agency credits on screen, and the brief says all footage credits go to the description. Geoff needs to choose one rule.
5. **Labelling errors in P5 (ERR).**
   - The title "Machine capacity in the zones" sits over world data (`Review5.tsx:156`).
   - The title "Humanoid robots built" sits over an "all types" series (`Review5.tsx:207`).
   - Either the data or the title is wrong. L107 says humanoid.
6. **Narration echoes cut (family review).** Examples:
   - P7 close: "a far longer life than their parents" and "sharing in what the machines produce".
   - P6 cooling chart: 4 labels cut, leaving 7.
   - Odds strip: "no one can calculate it precisely" and "not fixed yet".
   - Takeoff: "whose intentions?", "what counts as good?" and "whose leaders nobody elected".
   - Trials: "Every approved drug carries the cost…".
   - Gain chart: "settles the physics".
7. **Text in the subtitle band.**
   - Odds strip: the airliner line has its baseline at y 918 (`OddsStrip.tsx:79`).
   - Arm line: lines at y 890 and 880 (`ArmLine.tsx:187,221`).
   - P3A Science: text at y 880-886 (lines 114, 123, 287).
   - Fusion: a label at y 880 (`Fusion.tsx:142`).
8. **Smaller factual fixes (ERR).**
   - 45% should be 45.5% (`Threads.tsx:233`).
   - The ILO sum drops "× 52 weeks" (`cubeNumbers.ts:46`).
   - "~840×" should be ×836 (`cubeNumbers.ts:72`).
   - "≈42" is exactly 42 (`sectionA/Charts.tsx:523,531,533`).
   - The Leverage caption puts the thinking crossover in 2029 (`p7/Code.tsx:248`).
   - The P2B Ruler cites "AI Futures Project forecasts, Nov 2026", which does not match Part One's sources (`Ruler.tsx:93`).
   - The filter strips part of a caption and leaves the fragment "not a forecast of these exact materials" (`p3a/Science.tsx:146`).
9. **Internal ids and run names in captions.**
   - Internal ids: "(v5)", "wargame v5", "run 4316", "(Pact)", "'no action' arm", "medoid".
   - The run is called four different things: "typical run that goes well", "typical good run", "typical run that went well" and "the Pact run".
   - Use one phrase: `typical run that goes well`.
   - Section B also mentions "the Pact's policies" before L49 introduces the Pact.
10. **Vague or missing sources (25).**
    - No source line at all: the opening survey pages and the A10 METR pages.
    - Missing titles: "Epoch", McKinsey (twice), "2025 reports", "academic and government reports", the NYT headline, the SAIF verification paper (twice), the Anthropic economists' paper, the 5 Nov METR report, Smart Analytics, Sentience Institute, NASA and CNSA plans.
    - Where the title was not in the code, the rewrite shows it as `"<title>"` for whoever has the PDF to fill in.

**Factual and labelling ERRORs (14 rows)**

- Gap Ruler "late 2028": HeatFrames ×1 (Part cards 1-6), P7 card, P5 Commuters, P7 Space label and its caption.
- P7 Leverage caption: 2029 given as the crossover year.
- Racing: "45%".
- ILO sum without "× 52 weeks".
- "~840×" against ×836.
- "≈42" for an exact 42.
- P5 capacity title (zones vs world).
- P5 robots-built title (humanoid vs all types).
- P2B Ruler premise source.
- P3A Science.tsx:146 orphaned fragment.
- To verify, not counted as errors: the Pinatubo date (12 June vs the climactic eruption on 15 June), and the humanoid figure, which the source gives as a forecast.

Also clipped: `p4/Chip.tsx:451`. The single-line 17 px source runs to x ≈ 1956.


