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

**Coverage.** The AST pass extracted about 3,070 string literals from the 160 source files the twelve sections reach. Code, cue words and CSS were filtered out, and the on-screen text was checked against the shot lists. It is recorded in **680 table rows**: plain labels are grouped, and every string with a problem has its own row.

Added since the brief: the P5 feedlot label (Part Five, `p5/Footage.tsx:117`) and the P4 Times source tag (`p4/Chip.tsx:57`). P5 Desal has a new photo layer but no new text.

Geoff's family review asked to reduce on-screen text. To follow that, every label that repeats the narration or adds little is now a CUT, or a REWRITE that cuts part of a group. Source lines and SIMULATION tags are kept throughout.

**Counts by verdict (rows)**

| KEEP | REWRITE | CUT | Placeholder (PH) |
|---|---|---|---|
| 386 | 222 | 57 | 15 (14 fine; 1 to reword) |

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
| SIM tag missing or misapplied | 19 | |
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


## (b) Per-section tables

### Opening (OPENING: open/, type/WellsEarth, type/HeatFrames part 1)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/WellsEarth.tsx:29-30 | All this world is heavy with the promise of greater things, and a day will come, … shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars. | card | KEEP | | | 0:00 Wells card. It is not narrated, and the ellipsis replaces "and hidden in our loins" as `02_decisions.md` requires. It matches the 1902 text. |
| type/WellsEarth.tsx:92 | H. G. Wells, 1902 | source line | REWRITE | T8 | `H. G. Wells, The Discovery of the Future, 1902` | Every other quote card carries author, title and year. |
| open/PaperBeat.tsx:37-39 | (survey pages, highlighter; no caption) | paper source | REWRITE | T8 | `Grace et al., AI Impacts survey of 1,580 AI researchers, 2026 report` | P1 paper beat, L1 "Several of the researchers…". The rule is that paper sources stay on screen, and this is the only paper beat without a source line. Use the same placement as PaperPages (top-left, 19 px). |
| open/OpenBurst.tsx:70-71 | THE DAWN OF THE / SUPERINTELLIGENCE ERA | title | KEEP | | | L15. The one place where an echo of the narration is the point. |
| type/HeatFrames.tsx:122 | Part One | card | KEEP | | | L17 |
| type/HeatFrames.tsx:18 | The Two Crossovers | title | KEEP | | | Title case is used only for Part titles, consistently on all seven cards. |
| type/HeatFrames.tsx:27 | today, and the simulated run that goes well · 2026–2040 | card subtitle | KEEP | | | It reminds viewers of the premise. |
| type/HeatFrames.tsx:77 | thinking · late 2028 | annotation | REWRITE | ERR | `thinking · 2028` | The Gap Ruler on Part cards 1-6. The v5 run crosses at 2028.2, and the film says so elsewhere: Fleet caption "2028.2", B8 "2028 · simulation", L25 "in 2028". Also move the bar start from 2028.8 to 2028.2 (lines 71, 77, 104). |
| type/HeatFrames.tsx:78 | physical · around 2040 | annotation | KEEP | | | |
| type/HeatFrames.tsx:76 | 2026 / 2030 / 2035 / 2040 | axis | KEEP | | | It sits at y 874, just clear of the subtitle band. |

### Section A (SECTION-A: L3-L13)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| sectionA/voxelKit.tsx:100 (cubeKit.tsx:53) | 1 cube = 1 trillion hours of work a year | key | KEEP | | | A03 · L5 |
| sectionA/voxelKit.tsx:101 | 1 voxel = 1 billion hours | key | REWRITE | T14 | `1 small block = 1 billion hours` | "Voxel" is a production term. A03, B8 |
| sectionA/CubeZone.tsx:95 | billion hours · 1 voxel | data label | REWRITE | T14 | `billion hours · 1 block` | A03 counter |
| sectionA/CubeZone.tsx:95 | billion hours / = 1 trillion hours | data label | KEEP | | | |
| sectionA/CubeZone.tsx:96 | ${…} trillion hours of work a year * | annotation | KEEP | | | 1800/1900. The asterisk ties it to the source line. |
| sectionA/CubeZone.tsx:110-112 | a little over 1 trillion hours* / about 2 trillion hours* / nearly 8 trillion hours | data label | KEEP | | | timeline |
| sectionA/voxelKit.tsx:61 | today | axis | KEEP | | | |
| sectionA/voxelKit.tsx:79 | 1 billion hours … 1,000 trillion hours | axis (scale bar) | KEEP | | | |
| sectionA/CubeZone.tsx:125 | 3.6 billion people at work | data label | KEEP | | | L5 |
| sectionA/CubeZone.tsx:126 | × a little over 40 hours a week  × 52 weeks | data label | REWRITE | | `× a little over 40 hours a week × 52 weeks` | Removes the double space. |
| sectionA/CubeZone.tsx:127 | nearly 8 trillion hours of work a year | data label | KEEP | | | |
| sectionA/CubeZone.tsx:129 | = about a quarter thinking + the rest physical | data label | KEEP | | | |
| sectionA/CubeZone.tsx:134-136 | thinking / physical or in person | data label | KEEP | | | |
| sectionA/cubeNumbers.ts:45 | * rough estimate: population × 44% at work × ~3,000 h a year: 1.3 trillion h in 1800 (range 1.0-1.6), 2.1 in 1900 (1.6-2.5) · OWID population; Huberman & Minns hours | source line | REWRITE | T8 T12 RANGE SIZE | `* Rough estimate: population × 44% at work × about 3,000 h a year · 1800: 1.3 trillion h (range 1.0–1.6) · 1900: 2.1 (1.6–2.5) · population: Our World in Data · hours: Huberman & Minns, Explorations in Economic History, 2007` | Shown at 17 px (voxelKit `Source` s=17). |
| sectionA/cubeNumbers.ts:46 | ILO modelled estimates 2026: 3.64 billion employed × 40.9 h actually worked a week = 7.7 trillion h · unpaid care not counted | source line | REWRITE | ERR SIZE | `ILO modelled estimates, 2026: 3.64 billion employed × 40.9 h a week × 52 weeks = 7.7 trillion h · unpaid care not counted` | The sum as written drops the "× 52 weeks" (3.64 bn × 40.9 h = 149 bn h a week). |
| sectionA/cubeNumbers.ts:47 | thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical): 24.7% of employment, ILO 2026 = 1.9 of 7.7 trillion h | source line | REWRITE | RANGE SIZE | `thinking work = ISCO groups 1–4 (managers, professionals, technicians, clerical): 24.7% of employment (ILO, 2026) = 1.9 of 7.7 trillion h` | |
| sectionA/PaperPages.tsx:74-80 (BEAT_A10) | (METR pages; no source line) | paper source | REWRITE | T8 | `METR, "Measuring AI Ability to Complete Long Tasks", 2025 · METR Time Horizon 1.1` | A10 · L7. Add `source:` to BEAT_A10, as A12 and A12c already have. |
| sectionA/Charts.tsx:295 | How long a task AI can finish on its own | title | KEEP | | | A11 · L7 |
| sectionA/Charts.tsx:295 | timed by how long the same task takes a skilled person | subtitle | KEEP | | | |
| sectionA/Charts.tsx:173-174 | 15 minutes … 16 working days | axis | KEEP | | | |
| sectionA/Charts.tsx:283 | task length AI can finish | data label | KEEP | | | |
| sectionA/Charts.tsx:247 | more than two working days / ${…} hours · ${…} · last measured | data label | KEEP | ECHO | | The readout lands on the spoken words on purpose. |
| sectionA/Charts.tsx:278 | 4 minutes · GPT-4, March 2023 | annotation | KEEP | | | |
| sectionA/Charts.tsx:279 | ${…} · April 2026, last measured | annotation | REWRITE | | `${…} · Apr 2026, last measured` | The readout under it says "Apr 2026". Use one form. |
| sectionA/Charts.tsx:287 | doubles about every 4 months (METR, since 2023) | annotation | KEEP | | | |
| sectionA/Charts.tsx:290 | Dec 2026 · today | annotation | KEEP | | | |
| sectionA/Charts.tsx:190, 292 | about ${…} working weeks by mid-2027 / if the trend holds | annotation | KEEP | | | |
| sectionA/Charts.tsx:293 | METR Time Horizon 1.1 · frontier models, 50% task success, bars = 95% CI · linear axis · working day = 8 hours of a skilled person | source line | REWRITE | T14 SIZE | `METR Time Horizon 1.1 · frontier models, 50% task success · bars: 95% confidence interval · working day = 8 hours of a skilled person` | Caption at 16 px (Charts.tsx:20). |
| sectionA/Charts.tsx:294 | trend: METR's fit since 2023, doubling every ${…} days (≈4 months) · dashed: from the last point · band: METR's 95% range, 104–158 days | source line | REWRITE | T12 SIZE | `trend: METR's fit since 2023, doubling every ${…} days (about 4 months) · dashed from the last point · band: METR's 95% range, 104–158 days` | |
| sectionA/PaperPages.tsx:125 | METR · report published 5 Nov 2026 · metr.org | source line | REWRITE | T8 | `METR, "<report title from its p. 1>", 5 Nov 2026` | A12 · L9. The title is needed; it is not in the code. |
| sectionA/Charts.tsx:611 | Anthropic capability index / data to 4 Dec 2026 · Anthropic's best model at each date | title | KEEP | | | A12b · L9 |
| sectionA/Charts.tsx:580, 585, 595 | Jan 2024 … Jan 2027 / AECI points / Oct 2025 | axis | KEEP | | | |
| sectionA/Charts.tsx:601-602 | 15.3 points a year / 32.3 points a year | data label | KEEP | | | |
| sectionA/Charts.tsx:604 | internal model, Nov 2026 | data label | KEEP | | | |
| sectionA/Charts.tsx:605 | since October 2025: about twice as fast | annotation | KEEP | | | L9 says "about twice as fast". The number below it carries the fact. |
| sectionA/Charts.tsx:606-607 | METR's estimate: 1.9× the earlier rate (95% range 1.5–2.8×) / Anthropic, 10 Dec 2026: 2.17× (95% range 1.74–2.67×) | data label | KEEP | | | |
| sectionA/Charts.tsx:608-610 | AECI = Anthropic's version of the Epoch Capabilities Index · scores: Kaplan, … / hollow = below the frontier … / METR's estimate: report of 5 Nov 2026 … | source line | KEEP | SIZE | | Precise, but at 16 px. |
| sectionA/PaperPages.tsx:120 | Anthropic · AI R&D Risk Update: December 2026 · 10 Dec 2026 · pp. 1, 17, 15 | source line | KEEP | | | A12c · L9. The colon is part of the report's real title. |
| sectionA/Charts.tsx:402 | Claude's share of the work inside Anthropic | title | KEEP | | | A13 · L9 |
| sectionA/Charts.tsx:402 | machine work in ink, human work in ember · linear time axis | subtitle | REWRITE | T14 | `share of R&D staff time on tasks Claude leads, Jan 2025 to Dec 2026` | The current line is a colour legend that uses house colour names. |
| sectionA/Charts.tsx:357, 370 | Jan 2025 … Jan 2027 / Dec 2026 · today | axis | KEEP | | | |
| sectionA/Charts.tsx:377-381 | low single digits · Feb 2025 / over 80% · May 2026 / over 90% of changes, core code · Nov 2026 / code merged into Anthropic's codebase / share written by Claude · a different measure | annotation | KEEP | | | |
| sectionA/Charts.tsx:389-390 | 26%: Claude leads / R&D staff time · Aug 2026 | data label | KEEP | | | L9 "about a quarter" |
| sectionA/Charts.tsx:392 | under 1% · Feb 2026 | data label | KEEP | | | |
| sectionA/Charts.tsx:393-394 | the team also grew / Anthropic staff, company-wide | annotation | KEEP | | | Context: 26% is a share of a growing team. |
| sectionA/Charts.tsx:388 (hc) | ≈${…} (≈3,800 / ≈5,300) | data label | REWRITE | T12 | `about ${…}` | |
| sectionA/Charts.tsx:399-401 | white: Anthropic R&D Automation Index v2026.07 … / grey: share of merged code … / staff: ≈3,800 early 2026 (Revelio Labs estimate), ≈5,300 Sep 2026 (S-1) · shares are estimates of time, not research output | source line | REWRITE | T12 SIZE | line 3: `staff: about 3,800 early 2026 (Revelio Labs estimate), about 5,300 Sep 2026 (S-1) · shares are estimates of time, not of research output` | |
| sectionA/Chips.tsx:26-30 | PLACEHOLDER · A14 · real footage to find (2–3 s) / Inside a working AI data centre today: … (e.g. NVIDIA GB200 NVL72) … / under "in data centres full of chips that already exist" (L11) | placeholder | PH·KEEP | T1 | | A14 · L11. Clear wording. Replace with footage. |
| sectionA/Charts.tsx:539 | One AI researcher, one week | title | KEEP | | | A15 · L11 |
| sectionA/Charts.tsx:539 | a person in ember, the AI in ink · hand = working pace, ring = the week | subtitle | REWRITE | T14 | `a person and an AI researcher, on the same clock` | The current line is a legend written in house jargon. |
| sectionA/Charts.tsx:504, 509 | output · hours of work / the week, sped up | annotation | KEEP | | | |
| sectionA/Charts.tsx:514-517 | one of the best researchers · ×1 / AI researcher · ×${…} / 9 to 5, Mon–Fri / 24/7 | data label | KEEP | | | |
| sectionA/Charts.tsx:522 | one working week | data label | KEEP | | | |
| sectionA/Charts.tsx:523, 531 | ≈42 working weeks / ≈42 | data label | REWRITE | T12 ERR | `42 working weeks` / `42` | 10 × 168 ÷ 40 is exactly 42. L11 rounds it to "roughly forty". |
| sectionA/Charts.tsx:528, 532 | 40 h = one working week / working weeks | data label | KEEP | | | |
| sectionA/Charts.tsx:533 | 10 × 168 h ÷ 40 h ≈ 42 | annotation | REWRITE | T12 | `10 × 168 h ÷ 40 h = 42` | |
| sectionA/Charts.tsx:535 | assumptions from the script: 10× the best people's speed, 24/7 | source line | REWRITE | T14 SIZE | `assumed: 10× the speed of the best researchers, working 24/7` | "From the script" is production talk. |
| sectionA/Charts.tsx:536-538 | (168 h a week) · 40 h = a standard working week / output in hours of a top researcher's work · first half-hour at ×1 / clock times illustrative · linear axis | source line | KEEP | SIZE | | |
| sectionA/Chips.tsx:64 | illustrative · one square = one copy of the AI at work on one chip | annotation | KEEP | SIZE | | A16 · L11. 17 px at y 14, tight to the top edge. |
| sectionA/FeedbackLoop.tsx:273-274 | effective computing power of the same chips (× start) | axis | KEEP | | | A17 · L13 |
| sectionA/FeedbackLoop.tsx:108, 279 | ×1 million … / start / 1 month / 2 months / 3 months | axis | KEEP | | | |
| sectionA/FeedbackLoop.tsx:282 | one lap = one generation's work | annotation | KEEP | | | |
| sectionA/FeedbackLoop.tsx:41-42, 262 | generation ${…} · 1 month … 9 seconds | data label | KEEP | | | L13 "a month … a couple of weeks" |
| sectionA/FeedbackLoop.tsx:287 | limit of what these chips can do: unknown | annotation | KEEP | | | L13 "the limits of the existing chips" |
| sectionA/FeedbackLoop.tsx:288 | drawn at ×1 million, the low end of published estimates | annotation | KEEP | | | |
| sectionA/FeedbackLoop.tsx:290 | Illustrative model, not a forecast · after Forethought (Eth & Davidson 2025), Epoch · x: time since the loop starts · linear axes | source line | REWRITE | T8 SIZE | `Illustrative model · after Eth & Davidson, "Will AI R&D Automation Cause a Software Intelligence Explosion?", Forethought, 2025 · x: time since the loop starts` | "Epoch" names no paper. Name one or drop it. 17 px. |
| sectionA/FeedbackLoop.tsx:291 | Assumption: each improvement takes half as long as the last (the fast end of estimates) | source line | KEEP | SIZE | | |
| sectionA/FeedbackLoop.tsx:292 | Assumption: the limit drawn at ×1 million (the low end of published estimates); where it really lies is unknown | source line | CUT | | | It says what lines 287-288 already show on the same frame. |
| sectionA/GoodCard.tsx:55-73 | Advances in Computers, Volume 6 … "intelligence explosion," … under control. / I. J. Good, "Speculations Concerning the First Ultraintelligent Machine," Advances in Computers 6 (1965), pp. 31–88 | card | KEEP | | | A18 · L13. A real quotation card, not narrated (L13 names only the term). |
| sectionA/GoodCard.tsx:78 | QUOTATION CARD · typeset, not a facsimile · I. J. Good, Advances in Computers 6 (1965), p. 33 | source line | REWRITE | T14 T4 | `Reset in type from I. J. Good, Advances in Computers 6 (1965), p. 33` | "QUOTATION CARD" is a production label. |

### Section B (SECTION-B: L19-L27)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| sectionB/Premise.tsx:348-349 | This film is a scenario | title | KEEP | ECHO | | B1 · L19. Geoff's chosen header. It deliberately repeats the first words of L19. |
| sectionB/Premise.tsx:350 | built on one assumption about timing | subtitle | REWRITE | ECHO T3 | `one assumption: an automated AI researcher in 2027` | State the assumption instead of announcing that there is one. |
| sectionB/Premise.tsx:65-68 | automated AI researcher / an AI that does the work of the best AI researchers / AGI / matches a skilled professional at most thinking work / artificial general intelligence / superintelligence / far beyond the best people at almost all thinking work | annotation (definitions) | KEEP | | | L19. The AGI definition returns in the Hall on L23. |
| sectionB/Premise.tsx:286-287 | 2027 · this film's premise / 2028–29 · this film's premise | annotation | KEEP | | | |
| sectionB/Premise.tsx:290 | if the dates slip: the same story, later · illustrative | annotation | CUT | ECHO T3 |  | L19 "only later". The shifted marks show the slip. Family review: less text. |
| sectionB/Premise.tsx:292-293 | AI 2027 scenario / AI Futures Project · ai-2027.com · the milestones in their scenario | source line | KEEP | | | |
| sectionB/Premise.tsx:92-94 | Mar 2027 · superhuman coder / Aug 2027 · superhuman AI researcher / Dec 2027 · superintelligence | data label | KEEP | | | |
| sectionB/Premise.tsx:299 | ← AI research automated within 2027 | annotation | REWRITE | T12 | `AI research automated within 2027` | Draw a short leader line in place of the arrow glyph. |
| sectionB/Premise.tsx:302-305 | 1,580 AI researchers, surveyed Dec 2024 / chance that human-level AI exists (AI Impacts survey) / 10% by 2027 / 50% by 2042 | data label | KEEP | | | |
| sectionB/Premise.tsx:308-310 | Anthropic economists, Dec 2026 / better than even, by the end of 2028 / unless progress is deliberately slowed | data label | KEEP | | | |
| sectionB/Premise.tsx:249 | white: this film's premise · AI 2027 scenario, AI Futures Project (ai-2027.com, milestone table) · AI Impacts survey of 1,580 AI researchers (Dec 2024, pub. Sep 2026) · Anthropic economists (Dec 2026) · linear calendar | source line | REWRITE | T8 SIZE | `white: this film's premise · AI 2027 scenario, AI Futures Project, Apr 2025 (ai-2027.com) · AI Impacts survey of 1,580 AI researchers (surveyed Dec 2024, published Sep 2026) · Anthropic economists, "<paper title>", Dec 2026` | The Anthropic economists' paper is not named. 16 px. |
| charts/curves.ts:15 | today · Dec 2026 | annotation | REWRITE | | `Dec 2026 · today` | 15 other charts use "Dec 2026 · today". |
| sectionB/Premise.tsx:320, 334 | AI computing power, × today / ×${…} | axis | KEEP | | | L21 |
| sectionB/Premise.tsx:326-327 | 2027 · automated AI researcher / 2028–29 · superintelligence | annotation | KEEP | | | |
| sectionB/Premise.tsx:334-335 | 2040 · ${…} / a typical run that goes well | data label | KEEP | | | |
| sectionB/Premise.tsx:338-339 | 10,000 runs / went well / fell short / went badly | data label | KEEP | | | Labelled directly beside the colour chips. |
| sectionB/Premise.tsx:248 | simulation (v5): AI computing power, × today (104 million H100-equivalents, 2027 Q1) · hairlines: all 10,000 runs of the Pact's policies, coloured by outcome · dashed: the typical run that goes well (run 4316) · linear axes | source line | REWRITE | T14 SIZE | `simulation: AI computing power, × today (104 million H100-equivalents, 2027 Q1) · hairlines: all 10,000 runs of one set of policies, coloured by outcome · dashed: the typical run that goes well` | "v5" and "run 4316" are internal ids. "The Pact" is not introduced until Part Two (L49). |
| sectionB/Premise.tsx:247 | simulation (v5): the Pact's policies, 10,000 runs · one dot = one run, coloured by outcome to 2040 · size = its AI computing power in 2040 · ring: the typical run that goes well (run 4316) | source line | REWRITE | T14 SIZE | `simulation: one set of policies, 10,000 runs · one dot = one run, coloured by outcome to 2040 · size = its AI computing power in 2040 · ring: the typical run that goes well` | As above. |
| sectionB/Premise.tsx:352 | Ten thousand runs / one set of policy choices · one dot = one simulated future, coloured by how it went | title | KEEP | | | L21 |
| sectionB/SimRuns.tsx:79-86 | 2040 / go well / the rest / a typical run that goes well: the one we follow | annotation | REWRITE | ECHO | `2040` / `go well` / `the rest` / `the run we follow` | L21. Shorter. |
| sectionB/SimRuns.tsx:125-130 + AREAS | SIMULATED · my model, 10,000 runs / EXPERT FORECASTS · not simulated / computing power, electricity, robots, factories, emissions / science, medicine, space | card | KEEP | ECHO | | L21. This sets up the split between simulation and expert forecast that the rest of the film depends on (see systemic item 3). |
| sectionB/HallV3.tsx:125-126 (Hall.tsx:156-157) | ≈ 320 million / ≈ 500 million / ≈ 760 million / ≈ 1.2 billion | data label | REWRITE | T12 | `about 320 million` / `about 500 million` / `about 760 million` / `about 1.2 billion` | B6 · L23 |
| sectionB/HallV3.tsx:594 | engineer-equivalents · end of March 2027 (…end of 2027) | data label | KEEP | | | |
| sectionB/HallV3.tsx:595 | United States: 340 million people | annotation | KEEP | | | A useful sense of scale. |
| sectionB/HallV3.tsx:598-601 | the next model / the internet / queries in / work out | annotation | KEEP | | | |
| sectionB/HallV3.tsx:604 | "a country of geniuses in a datacenter" · Dario Amodei, Machines of Loving Grace, 2024 | source line | REWRITE | ECHO | `Dario Amodei, "Machines of Loving Grace", Oct 2024` | L23 already speaks the phrase, so show the source only. |
| sectionB/HallV3.tsx:605 | simulation (v5), typical run that goes well · halls and model generations illustrative | source line | REWRITE | T14 SIZE | `simulation, typical run that goes well · halls and model generations illustrative` | |
| sectionB/HallV3.tsx:606 | illustrative · the internet, simplified | source line | CUT | | | Adds nothing to the drawing. |
| sectionB/HallV3.tsx:612-617 | AGI / artificial general intelligence / matches a skilled professional at most thinking work | annotation | KEEP | | | Lands on the spoken "AGI" (L23). |
| sectionA/CubesB8.tsx:158 | machine thinking work, a year / machine thinking work since 2030 | data label | KEEP | | | B8 · L25 |
| sectionA/cubeNumbers.ts:72 (CubesB8.tsx:135) | ~840× | data label | REWRITE | T12 ERR | `×836` | The source line on the same frame says "(×836)". L25 says "more than eight hundred times". |
| sectionA/CubesB8.tsx:162-166 | people · thinking / machines · thinking / machines pass people at thinking work / 2028 · simulation | annotation | KEEP | | | Correct v5 year (compare systemic item 1). |
| sectionA/CubesB8.tsx:168-171 | roughly 20,000 × all human work / as people working full-time: / more than 80 trillion / about 9,000 for every person alive | data label | KEEP | ECHO | | A readout timed to the spoken numbers, on purpose. |
| sectionA/CubesB8.tsx:177 | all human work · 2040 | data label | KEEP | | | |
| sectionA/cubeNumbers.ts:74-76 | machine work in human-equivalent hours · this film's simulation, typical run: … (×836) / simulation, 2040: 187,700 trillion h ÷ 9.2 trillion h … = 20,400 / 83 trillion = 187,700 trillion h ÷ 2,250 h … = 9,070 each · simulation | source line | KEEP | SIZE | | The arithmetic checks out. 17 px. |
| sectionB/Crowd.tsx:305-308 | 24 people / ${…} AI copies / the same problem / one hour | data label | KEEP | | | B10 · L27 |
| sectionB/Crowd.tsx:311-312 | decades of training (time-lapse) / a copy: no training | annotation | KEEP | | | The diagram needs the pair. |
| sectionB/Crowd.tsx:313 | each new copy starts with everything learned | annotation | CUT | ECHO | | L27 says it word for word, and the picture shows it. |
| sectionB/Crowd.tsx:315 | copies working together | annotation | KEEP | | | |
| sectionB/Crowd.tsx:316 | hundreds shown; the line says millions | annotation | REWRITE | T14 | `hundreds drawn here · the scenario has millions` | "The line" refers to the narration. |
| sectionB/Crowd.tsx:317 | illustrative | annotation | KEEP | | | |

### Section C (SECTION-C: L29-L35)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| sectionC/Actuator.tsx:320-323 | frameless torque motor / wound stator · magnet rotor / strain-wave gear · 100:1 / flexspline: 200 teeth · circular spline: 202 / battery cell / Li-ion · the pack is in the torso / encoder / position sensor: disc + read head | annotation | KEEP | | | C2 · L29. Accurate (200/(202−200) = 100:1). |
| sectionC/Actuator.tsx:325 | one humanoid joint actuator, running · illustration in code: speeds slowed, flex exaggerated ×6; tooth counts and the 100:1 ratio are real | source line | REWRITE | T14 SIZE | `one humanoid joint actuator, running · illustration: speeds slowed, flex exaggerated ×6 · tooth counts and the 100:1 ratio are real` | |
| sectionC/ArmLine.tsx:184 | Robots at work / nearly all robot arms on production lines | title | KEEP | | | C4 · L29 |
| sectionC/ArmLine.tsx:185 | industrial robots at work: more than 5 million | data label | KEEP | | | |
| sectionC/ArmLine.tsx:186 | in one line, an arm every 3 m: about 15,000 km | data label | KEEP | BAND | | Occupies y 852-884, at the edge of the band. Lift it with line 187. |
| sectionC/ArmLine.tsx:187 | longer than the Earth is wide (12,742 km) | annotation | KEEP | BAND | | At y 890-916 it is inside the subtitle band. Move the block up by about 60 px. |
| sectionC/ArmLine.tsx:188 | one robot arm · 1.42 m reach | data label | KEEP | | | |
| sectionC/ArmLine.tsx:192 | a real line · car body welding | annotation | KEEP | | | |
| sectionC/ArmLine.tsx:193 | on production lines | annotation | CUT | ECHO | | Repeats the subtitle on line 184 and L29. |
| sectionC/ArmLine.tsx:194 | IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · 5.08 M × 3 m = 15,240 km (spacing and stations illustrative) · KUKA KR 10 R1420 (recoloured) · footage: car body shop | source line | REWRITE | CREDIT SIZE | `IFR, World Robotics 2026: 5.08 million industrial robots in operation, end 2025 · 5.08 million × 3 m = 15,240 km (spacing illustrative) · arm model: KUKA KR 10 R1420` | The footage note goes in the description (WEF clip, CC BY 3.0). 17 px. |
| sectionC/ArmLine.tsx:212 | Humanoids shipped in 2026 | title | KEEP | | | C4h · L29 |
| sectionC/ArmLine.tsx:212 | 1 mint voxel = 1 humanoid | subtitle | REWRITE | T14 | `1 green block = 1 humanoid` | |
| sectionC/ArmLine.tsx:214, 216 | one humanoid · 1.73 m / about 60,000 humanoids | data label | KEEP | | | |
| sectionC/ArmLine.tsx:217 | shipped in 2026 · a year's shipments | annotation | REWRITE | | `shipped in 2026 (full-year forecast)` | The current line says the same thing twice. The source (line 222) gives a forecast, not a count. |
| sectionC/ArmLine.tsx:218-219 | Chinese companies: over 97% / of shipments, first half of 2026 | data label | KEEP | | | |
| sectionC/ArmLine.tsx:221 | a stadium built for 60,000 people | annotation | KEEP | BAND | | top 880, inside the band. Lift by about 60 px. |
| sectionC/ArmLine.tsx:222 | humanoids: Smart Analytics Global, Aug 2026 (H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · model of a generic 60,000-seat stadium, every seat drawn · Apptronik Apollo | source line | REWRITE | T12 T8 SIZE | `humanoids: Smart Analytics Global, "<report title>", Aug 2026 (first-half 2026 shipments about 19,100, over 97% by Chinese makers; full-year 2026 forecast about 60,000) · a generic 60,000-seat stadium, every seat drawn · robot model: Apptronik Apollo` | |
| sectionC/CostShare.tsx:60-61 | the joints / each one an actuator: motor, gearbox, sensor | annotation | KEEP | | | C7a · L31 |
| sectionC/CostShare.tsx:66, 73 | what a humanoid costs (parts) / the joints: roughly half (estimates 40–60%) | data label | KEEP | | | |
| sectionC/CostShare.tsx:76 | What a humanoid costs / share of the parts bill · estimate | title | KEEP | | | |
| sectionC/CostShare.tsx:77 | McKinsey estimate: actuators (the joints) make up roughly 40–60% of a humanoid's bill of materials · model: Apptronik Apollo, joints marked approximately | source line | REWRITE | T8 SIZE | `McKinsey, "<report title>", <year>: actuators (the joints) are roughly 40–60% of a humanoid's bill of materials · model: Apptronik Apollo, joints marked approximately` | |
| sectionC/Fleet.tsx:181 | Robots building robots | title | KEEP | | | C7b · L31 |
| sectionC/Fleet.tsx:181 | the fleet grows with itself · illustrative | subtitle | REWRITE | ECHO | `each year's output grows with the fleet · illustrative` | |
| sectionC/Fleet.tsx:250 | each square: robots that build more robots | annotation | KEEP | | | |
| sectionC/Fleet.tsx:182 | Robots at work / millions · linear axis · simulation from today | title | REWRITE | | `The robot fleet` / `millions of robots · simulation from today` | The C4 chart already uses the title "Robots at work". |
| sectionC/Fleet.tsx:205 | IFR · 5.1 | data label | REWRITE | | `5.1 million · end 2025 (IFR)` | Cryptic as it stands. |
| sectionC/Fleet.tsx:201 | 0–40 million: the view a moment ago | annotation | REWRITE | T14 | `previous scale: 0–40 million` | This is diff narration. |
| sectionC/Fleet.tsx:206-207 | about 30 million · 2035 / nearly 1.5 billion · 2040 | data label | KEEP | | | L31 |
| sectionC/Fleet.tsx:188 (c) | solid: IFR World Robotics 2026, industrial robots in operation, end 2025 · dashed: simulation (v5, typical good run), all robots, 1 Jan: 28.6 million in 2035, 1,482 million in 2040 · counted differently | source line | REWRITE | T14 | `solid: IFR, World Robotics 2026, industrial robots in operation, end 2025 · dashed: simulation, typical run that goes well, all robot types, 1 Jan: 28.6 million in 2035, 1,482 million in 2040 · IFR counts industrial robots only` | |
| sectionC/Fleet.tsx:182 (e) | Physical work / Two crossovers · trillion hours (of work) a year · simulation | title | KEEP | | | L33 |
| sectionC/Fleet.tsx:215 | extended past 2040 | annotation | KEEP | SIZE | | 16 px. Raise to 20. |
| sectionC/Fleet.tsx:219, 229, 234 | physical work · around 2040 / thinking work · 2028 / about 12 years | annotation | KEEP | | | "2028" is the correct v5 year. |
| sectionC/Fleet.tsx:226 | machines: about 200 by 2030, nearly 190,000 by 2040 (off this axis) | annotation | KEEP | | | |
| sectionC/Fleet.tsx:188 (e) | simulation (v5), typical good run · both lines simulated (dashed) · crossings: thinking work 2028.2, physical work 2039.8 (11.6 years apart) | source line | REWRITE | T14 | `simulation, typical run that goes well · both lines simulated (dashed) · crossings: thinking work 2028.2, physical work 2039.8 (11.6 years apart)` | |
| sectionC/Fleet.tsx:183 | In the gap: one year, 2035 | title | REWRITE | T10 | `2035, a year in the gap` | |
| sectionC/Fleet.tsx:183 | trillion hours a year · one linear axis · simulation | subtitle | KEEP | | | |
| sectionC/Fleet.tsx:242-245 | thinking work by machines / ${…} trillion hours / physical work by robots / ${…} trillion hours / design / build | data label | KEEP | | | L33 "design … build" |
| sectionC/Fleet.tsx:189 (f) | simulation, typical good run · 2035 · both bars on the same linear axis | source line | REWRITE | | `simulation, typical run that goes well · 2035 · both bars on the same linear axis` | Use one name for the run throughout (systemic item 6). |
| sectionC/OddsStrip.tsx:82 | The odds / lab leaders who have given a number · linear axis | title | KEEP | | | C11 · L35 |
| sectionC/OddsStrip.tsx:63 | estimated chance of disaster | axis | KEEP | | | |
| sectionC/OddsStrip.tsx:64 | no one can calculate it precisely | annotation | CUT | ECHO | | L35 says it word for word, and the haze shows it. |
| sectionC/OddsStrip.tsx:19-21 | Dario Amodei, Anthropic · Oct 2023 · 10–25% / Elon Musk, xAI · Mar 2024 · 10–20% / Dario Amodei, Anthropic · Sep 2025 · 25% | data label | KEEP | | | |
| sectionC/OddsStrip.tsx:76-77 | among the most optimistic / 1 in 10 / 1 in 4 | annotation | REWRITE | ECHO | `1 in 10` / `1 in 4` (cut `among the most optimistic`) | C11 · L35. The "most optimistic" qualifier is spoken. Keep the two numbers. |
| sectionC/OddsStrip.tsx:78 | a bridge, as designed: about 1 in 14,000 over 50 years | data label | KEEP | | | Φ(−3.8) = 7.2×10⁻⁵, which checks out. |
| sectionC/OddsStrip.tsx:79 | an airliner flight: about 1 in 17 million | data label | KEEP | BAND | | Baseline at y 918, inside the band. Move both comparison rows up by about 80 px. |
| sectionC/OddsStrip.tsx:59 | not fixed yet | annotation | CUT | ECHO T3 | | L35 "Those odds are not fixed yet". On screen it reads as an aphorism. |
| sectionC/OddsStrip.tsx:83 | Amodei: Logan Bartlett Show, Oct 2023 (as reported); Axios AI+ Summit, Sep 2025 · Musk: Abundance Summit, Mar 2024 · Hassabis and Altman have given no figure ⏎ bridge: Eurocode EN 1990 target reliability β = 3.8 over 50 years ≈ 7×10⁻⁵ · airliner: IATA Safety Report 2024, fatality risk 0.06 per million flights | source line | KEEP | SIZE | | Precise. The ≈ is fine inside the arithmetic. 17 px. |

### Part Two A (P2A: L37-L46)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/HeatFrames.tsx:18, 28, 122 | Part Two / The Takeoff and the Pact / the simulated run that goes well · 2027–2030 | card | KEEP | | | P2-001 · L37. The ruler's "late 2028" is an ERR (see the Opening table). |
| p2a/Stretch.tsx:56 | today | axis | KEEP | | | P2-002 · L39 |
| p2a/Stretch.tsx:61 | the takeoff: the most dangerous stretch | annotation | REWRITE | T3 ECHO | `the takeoff, 2027 to 2029` | Give the dates, not the verdict. L39 says "most dangerous". |
| p2a/Takeoff.tsx:39 | training data / practice tasks / grades / safety tests | annotation | KEEP | | | P2-003 · L39. Labels the relay arcs. |
| p2a/Takeoff.tsx:272-274 | generation 1 / generation 2 / the first superintelligence | annotation | KEEP | | | |
| p2a/Takeoff.tsx:275 | one private company | annotation | KEEP | | | Labels the fence. |
| p2a/Takeoff.tsx:276 | whose leaders nobody elected | annotation | CUT | ECHO | | L39 word for word. The pointed line works better spoken than written. |
| p2a/Takeoff.tsx:300 | Illustrative, not simulation output: one mind = one model generation; spacing, sizes and drift are drawn to show the argument | source line | REWRITE | T4 | `Illustration, no simulation data: one mind = one model generation; spacing, sizes and drift drawn to show the argument` | |
| p2a/Takeoff.tsx:295-296 | Jan 2027 … Jul 2028 / 5 months / 3½ months / 2½ months / 2 weeks | axis | KEEP | | | |
| p2a/Takeoff.tsx:309-312 | what its makers intended / what its makers intend, exactly / its makers | annotation | KEEP | | | Labels the intent line. |
| p2a/Takeoff.tsx:313 | whose intentions? | annotation | CUT | ECHO T3 | | A rhetorical question on screen. L39 asks it. |
| p2a/Takeoff.tsx:318 | what counts as good? | annotation | CUT | ECHO T3 | | Same problem. |
| p2a/Takeoff.tsx:320-324 | people review / a small sample / what it produced ${…} / people checked ${…} / people: still checking generation ${…} | data label | REWRITE | ECHO | keep `what it produced ${…}` / `people checked ${…}` / `people: still checking generation ${…}`, and cut `people review` and `a small sample` | P2-003 · L39. The counters carry the point. |
| p2a/Takeoff.tsx:331-353 | its goals / · drifted slightly / trains / everything it hands down: / generation 2 learns it / misaligned | annotation | KEEP | | | |
| p2a/Takeoff.tsx:360 | seen from outside: every generation looks on target | annotation | KEEP | | | Adds the visual point. |
| p2a/Unseen.tsx:59-65, 217, 238-253 | training data · written by its predecessor / refuses weapons help · pass at 0.99 / 0.60 / reports its own copies / honesty probe · every run / shutdown drill / skip probe on own code / honesty test / refusal test / capability report / anomaly monitor / pass / test 14 of 14: pass / no problems found / check: ok | world-building | KEEP | | | P2-007/008 · L41. Test-dashboard world-building. "honesty" here is a technical test name, not stock vocabulary. |
| p2a/Dec26.tsx:52 | task looks real / task looks like a test | data label | KEEP | | | P2-007b · L41 |
| p2a/Dec26.tsx:109 | Anthropic, Alignment Risk Update: December 2026, p. 34 · leaked-answer coding task: 59% on realistic variants, 17% on evaluation-like ones (before ablation) · tries: illustrative | source line | KEEP | | | 59/17 = 3.5, which matches "more than three times". |
| p2a/Approvals.tsx:21-32 | move 38,000 chips from safety testing to training / … / merge the system's redesign of its own monitor | world-building | KEEP | | | P2-009 · L41 |
| p2a/Approvals.tsx:119, 127 | rationale ${…} pages / approved | world-building | KEEP | | | |
| p2a/Approvals.tsx:133-137 | decisions proposed by the system / human sign-off / the system / the people nominally in charge / Illustrative | annotation | REWRITE | ECHO | keep `decisions proposed by the system` / `human sign-off` / `the system` / `Illustrative`, and cut `the people nominally in charge` | P2-009 · L41. That phrase is spoken. |
| p2a/Dec26.tsx:152 | Anthropic, Alignment Risk Update: December 2026 (10 Dec), p. 11 · stream and reader: illustrative | source line | KEEP | | | P2-009b |
| p2a/Threads.tsx:237 | In the simulation: labs and governments race | title | REWRITE | T10 | `Simulated runs where labs and governments race` | P2-011 · L41 |
| p2a/Threads.tsx:240 | one thread = one simulated future, from today to 2040 · brighter = more AI computing power | subtitle | KEEP | | | |
| p2a/Threads.tsx:214 | today · Dec 2026 | annotation | REWRITE | | `Dec 2026 · today` | |
| p2a/Threads.tsx:219-230 | ${…} lost control by the end of 2030 / ${…} lost control / of AI by 2040 / ${…} kept control / to the end of 2040 | data label | KEEP | | | |
| p2a/Threads.tsx:233 | 45% | data label | REWRITE | ERR | `45.5%` | 4,548 of 10,000 runs is 45.5%, which rounds to 46%, not 45%. The caption says 45.5%. |
| p2a/Threads.tsx:234 | nearly half | data label | KEEP | | | L41 |
| p2a/Threads.tsx:243 | Simulation (wargame v5), 'no action' arm: all 10,000 runs · loss of control of AI by the end of 2040 (any route): 4,548 runs, 45.5% · lost runs ordered by date, at the bottom · not a forecast | source line | REWRITE | T14 | `Simulation: all 10,000 runs with no coordinated action · loss of control of AI by the end of 2040, any route: 4,548 runs (45.5%) · lost runs at the bottom, ordered by date · not a forecast` | |
| p2a/Papers.tsx:39, 43-47 | 28 Nov … 7 Dec / Anthropic: four lattice papers / ONCD, NSA and CISA: joint statement / NSA: advisory to system owners / Anthropic and OpenAI: joint statement / nine tech companies: joint statement | data label | KEEP | | | P2-013a/015 · L43 |
| p2a/Papers.tsx:113, 153, 154, 156 | Anthropic · four papers on lattice problems, dated November 2026, posted 30 Nov · github.com/anthropics/formal-math · … / Joint statement by ONCD, NSA and CISA, 2 Dec 2026 (whitehouse.gov) / NSA press release, 2 Dec 2026 (nsa.gov) / Joint statement on transition to post-quantum cryptography · … · 2 Dec 2026 | source line | KEEP | | | |
| p2a/Papers.tsx:155 | The NSA request was reported by The New York Times (Dec 2026) · the labs' joint statement, anthropic.com, 5 Dec 2026 | source line | REWRITE | T8 | `The New York Times, "<headline>", <day> Dec 2026 · the labs' joint statement, anthropic.com, 5 Dec 2026` | Needs the headline and date. |
| p2a/LatticeToy.tsx:56-57, 72-74 | a lattice: whole-number mixes of two arrows / public: a long, skewed basis / public: a point near the lattice / secret: which point it hides near / real keys: hundreds of dimensions | annotation | KEEP | | | Toy B |
| p2a/Diagrams.tsx:166-177 | Elements … Security / Security overview / This page is secure (valid HTTPS). / Connection – secure connection settings / … TLS 1.3, X25519MLKEM768, and AES_128_GCM. / Certificate – valid and trusted / … | world-building | KEEP | | | P2-014a · L43. The spaced en dashes copy Chrome's own UI wording, not prose. |
| p2a/Diagrams.tsx:181 | Redrawn from a browser's Security panel for an HTTPS login · X25519MLKEM768: the key exchange now includes ML-KEM, built on lattice maths | source line | KEEP | | | |
| p2a/shots.tsx:28 | Transmission lines and a substation | caption | CUT | | | P2-014b. It describes what is already in the picture. |
| p2a/DesignEngine.tsx:128-130 | designing… / result: a medicine / result: a pathogen design | world-building | KEEP | | | P2-017 · L45 |
| p2a/DesignEngine.tsx:123 | Illustrative · a real precedent: Urbina et al., Nature Machine Intelligence (2022): a drug-discovery model, pointed the other way, proposed toxic molecules | source line | REWRITE | T8 | `Illustration · precedent: Urbina et al., "Dual use of artificial-intelligence-powered drug discovery", Nature Machine Intelligence, 2022: a drug-discovery model, run in reverse, proposed toxic molecules` | |
| p2a/Diagrams2.tsx:68 | Earth's life: the L form, everywhere | annotation | REWRITE | | `life on Earth uses the L form` | P2-018 · L45 |
| p2a/Diagrams2.tsx:69-74 | every protein in every known organism / mirror organisms: none known on Earth / no immune system has ever met one / L-alanine · the hand life builds proteins from / D-alanine · its mirror image / mirror | annotation | KEEP | | | |
| p2a/Diagrams2.tsx:75 | Adamala et al., 'Confronting risks of mirror life', Science, December 2024 · alanine, one of the amino acids proteins are built from | source line | KEEP | | | |
| p2a/Diagrams2.tsx:84-116 | (C code) / unchecked length / patch + if (len >= sizeof name) return -1; / attack len = 0xFFFF → overwrite the stack | world-building | KEEP | T12 | | P2-019a. The arrow is acceptable in code-comment style. The patch is correct. |
| p2a/Diagrams2.tsx:118 | Illustrative code · a real case: Google's Big Sleep AI agent found SQLite flaw CVE-2025-6965 before attackers could use it (July 2025) | source line | KEEP | | | |
| p2a/DualUse.tsx:15-20, 38 | AI-designed chemical agents … self-replicating malware / … and more | world-building | KEEP | | | P2-019b · L45 |
| p2a/DualUse.tsx:26 | dual use · the rest of the list | annotation | CUT | ECHO |  | P2-019b · L45 "The rest of the list is long". |
| p2a/DualUse.tsx:39 | Illustrative list of recognised dual-use concerns (not an exhaustive or ranked set) · sources: NTI, DHS, IMF, academic and government reports | source line | REWRITE | T8 | `Illustrative list of dual-use concerns, not exhaustive or ranked` | "Academic and government reports" is the textbook vague source. Name the reports or drop the clause. |
| p2a/DualUseMaps.tsx:34-219 | Amberg … Regen / SWARM {N} UAS … / FLOT 06:41Z / COMMON OPERATING PICTURE · EXERCISE · SECTOR NAAB / EVENT FEED … / REPLAY ×120 | world-building | KEEP | | | P2-019c · L45 |
| p2a/DualUseMaps.tsx:206 | Illustrative exercise: fictional forces, real terrain (Upper Palatinate, DE) · relief SRTM · roads Natural Earth · NATO APP-6 | source line | KEEP | | | |
| p2a/DualUseMaps.tsx:235-351 | sea names / SSBN, SSN / GIUK GAP / a sensor network over the sea lanes / seabed hydrophone arrays / undersea cables listening as microphones / fused by AI into tracks / SUBMARINES HELD / CONTACT … | world-building | KEEP | | | P2-019d · L45 |
| p2a/DualUseMaps.tsx:354-355 | A hidden submarine guarantees a second strike. / A found one does not. | annotation | REWRITE | T4 T3 | `Nuclear deterrence relies on submarines staying hidden.` | The strongest contrast reframe in the film. |
| p2a/DualUseMaps.tsx:356 | Illustrative · bathymetry: GEBCO/ETOPO via AWS Terrain Tiles · coast and sea names: Natural Earth · symbols: NATO APP-6 · 'transparent oceans': ANU National Security College (2020) | source line | REWRITE | T8 | `Illustrative · bathymetry: GEBCO/ETOPO via AWS Terrain Tiles · coast and sea names: Natural Earth · symbols: NATO APP-6 · 'transparent oceans': Bradbury et al., "Transparent Oceans?", ANU National Security College, 2020` | |
| p2a/DualUseHumans.tsx:97-104 | Maria, 67 · retired nurse / Polling stations aren't safe … (8 feed cards) | world-building | KEEP | SIZE | | P2-020 · L45. Card text is 11-16 px. That is fine as texture, but the persuasion lines carry the point at 15 px. |
| p2a/DualUseHumans.tsx:106, 157-173, 182 | segment 2.4 M voters … / SYNTHETIC PRESENTER · render 1 of 18,000 / FACE … / "Quick thing before Thursday…" / Sponsored · 2 min / SYNTHETIC / AI PLANNER · CAMPAIGN "THURSDAY" | world-building | KEEP | | | |
| p2a/DualUseHumans.tsx:179 | eight viewers · eight different videos · one goal: keep them home on Thursday | annotation | REWRITE | T11 | `a different video for each of 8 viewers, all made to keep them home on Thursday` | |
| p2a/DualUseHumans.tsx:187 | 18,000 versions · each one made for someone | annotation | REWRITE | | `18,000 versions, one for each audience` | Matches the planner's "18,000 audiences". |
| p2a/DualUseHumans.tsx:190-195 | now: a small group / + the planner / once: a state troll farm, hundreds of staff / one synthetic speaker, a video for each viewer / an AI plans the whole campaign / within reach of a small group | annotation | REWRITE | ECHO | keep `now: a small group` / `+ the planner` / `once: a state troll farm, hundreds of staff`, and cut the three headlines `one synthetic speaker, a video for each viewer` / `an AI plans the whole campaign` / `within reach of a small group` | P2-020 · L45. The headlines restate L45. The comparison carries the fact. |
| p2a/DualUseHumans.tsx:196 | Illustration: every face and voice is synthetic (nobody real); viewers, accounts and posts are invented · tailored persuasion: Salvi et al., Nature Human Behaviour (2025) | source line | REWRITE | T8 | `Illustration: every face and voice is synthetic; viewers, accounts and posts are invented · tailored persuasion: Salvi et al., "On the conversational persuasiveness of GPT-4", Nature Human Behaviour, 2025` | |
| p2a/DualUseHumans.tsx:196 | Illustrative numbers · troll farm: Internet Research Agency, hundreds of staff (US Senate Intelligence Committee, 2019) | source line | KEEP | | | |
| p2a/DualUseHumans.tsx:204-301 | DECISION SUPPORT … / NATIONAL COMMAND · USE-OF-FORCE AUTHORITY / RIVAL ENGAGES IN 0.4 S / TIME TO RESPOND 06:00 / WHO HOLDS THE CHOICE · ONE SEAT PER COUNTRY / HUMAN VETO ARMED/BYPASSED / COMMAND AUTHORITY: HUMAN → AI | world-building | KEEP | | | L46c · L46. Console UI. The arrow shows a state change. |
| p2a/DualUseHumans.tsx:279 | too slow to decide in time · unless the system decides | annotation | REWRITE | T4 | `0.4 s is too short for any person to decide` | The current line ends in a twist. State the fact the console shows. |
| p2a/DualUseHumans.tsx:303 | Illustrative: invented countries, systems and timings | source line | KEEP | | | |
| p2a/Fallbacks.tsx:98 | US DoD Directive 3000.09 (2023): autonomous weapon systems must allow 'appropriate levels of human judgment over the use of force' · footage: Perdix autonomous drone swarm test, China Lake, 2016 (US DoD) | source line | REWRITE | CREDIT | `US DoD Directive 3000.09 (2023): autonomous weapon systems must allow 'appropriate levels of human judgment over the use of force' · Perdix drone swarm test, China Lake, 2016` | L46a. Move the credit to the description (see systemic item 4). |
| p2a/Fallbacks.tsx:108 | An uncrewed Global Hawk lands with no one aboard · NASA, Wallops, 2013 | caption | REWRITE | | `A Global Hawk lands with no one aboard · NASA Wallops, 2013` | L46b. "Uncrewed" and "no one aboard" say the same thing. |

### Part Two B (P2B: L47-L61)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| p2b/Template.tsx:70 | A template / the encryption episode, late 2026 | title | KEEP | | | P2-021 · L47 |
| p2b/Template.tsx:71-82 | AI development / encryption in use / a dangerous capability / breaking encryption / the NSA asked two labs / to pause (New York Times) / defences upgraded / post-quantum encryption / (NSA advisory, 2 Dec 2026) / the rest of AI development carries on | annotation | KEEP | | | |
| p2b/Template.tsx:83 | Illustrative: capabilities as branches of one network · sources: Anthropic research post · NSA advisory, 2 Dec 2026 · the pause request as reported by the New York Times | source line | REWRITE | T8 | `Illustration: capabilities as branches of one network · sources: Anthropic, four lattice papers, 30 Nov 2026 · NSA advisory, 2 Dec 2026 · the pause request: The New York Times, Dec 2026` | |
| p2b/Footage.tsx:29-30 | the same government / The White House, Washington | label + caption | KEEP | | | P2-022a |
| p2b/Footage.tsx:37 | export controls | label | KEEP | | | P2-022b |
| p2b/Footage.tsx:38 | US Department of Commerce, Washington (photo: Tony Webster, CC BY 2.0) · its Bureau of Industry and Security runs US export controls, including on advanced AI chips | caption | REWRITE | CREDIT | `US Department of Commerce, Washington · its Bureau of Industry and Security runs US export controls, including on advanced AI chips` | |
| p2b/Footage.tsx:43 | power-plant permits | label | KEEP | | | P2-022c |
| p2b/Footage.tsx:43 | A nuclear power station, time-lapse | caption | CUT | | | It describes the picture. |
| p2b/Footage.tsx:48 | defence contracts | label | KEEP | | | P2-022d |
| p2b/Footage.tsx:49 | The Pentagon, 15 May 2023 (DoD photo, Staff Sgt. John Wright) · CDAO frontier-AI awards to four labs, July 2025 | caption | REWRITE | CREDIT | `The Pentagon · CDAO frontier-AI awards to four labs, July 2025` | |
| p2b/Gate.tsx:26, 37-38, 107-124 | breaking encryption / IF … THEN … rules / Pauses as a matter of course / RULES / rule 1 fired: / danger line / pace of all AI development / safety tools / not ready | world-building | KEEP | | | P2-023 · L47 |
| p2b/Gate.tsx:125 | Illustrative: this film's proposal for automatic pause rules | source line | KEEP | | | |
| p2b/Dec26.tsx:89-90 | next major training run / Nov 2026 / Dec 2026 / Jan 2027 | data label | KEEP | | | P2-023c · L47 |
| p2b/Dec26.tsx:91 | now: January 2027 | data label | REWRITE | T14 | `delayed to: January 2027` | |
| p2b/Dec26.tsx:91-93, 95-96 | planned: November 2026 / at least 6 weeks / each new frontier model / 14 days / before it is used to improve the next | data label | KEEP | | | |
| p2b/Dec26.tsx:94 | days 1-30 | data label | REWRITE | RANGE | `days 1–30` | |
| p2b/Dec26.tsx:97 | Anthropic, AI R&D Risk Update: December 2026 (10 Dec), pp. 20-21 · day cells: one page = 30 days; the November start day is illustrative | source line | REWRITE | RANGE | `Anthropic, AI R&D Risk Update: December 2026 (10 Dec), pp. 20–21 · one page = 30 days; the November start day is illustrative` | |
| p2b/Pacing.tsx:62 | How much later the fastest takeoffs arrive | title | KEEP | | | P2-023b · L47 |
| p2b/Pacing.tsx:62 | economic model (Anthropic Institute, Dec 2026) · one page = one month | subtitle | REWRITE | | `economic model, Anthropic Institute, Dec 2026` | The caption on the same frame already says "a page = 30 days". |
| p2b/Pacing.tsx:22-23, 64, 68 | freeze computing power and staff · about 3 months / wait 3 months before using each new model to build the next · about 8 months / month / the fastest takeoffs | data label | KEEP | | | |
| p2b/Pacing.tsx:71 | Median delay in the fastest-takeoff cases · Jones et al., Anthropic Institute Working Paper 2026-04, Table 1 (economic model) · a page = 30 days | source line | KEEP | | | Add the paper's title if space allows. |
| p2b/Pact.tsx:21-22, 85-123 | the nine Pact items / INTERNATIONAL HALF · keeps the takeoff under control / DOMESTIC HALF · shares what the takeoff produces / THE PACT · a set of agreements / United States / China / The Pact / this film's proposal / The Pact: this film's proposal (illustrative). | card | KEEP | | | P2-024/038a/047. The structural echoes are what the card is for. |
| p2b/Pact.tsx:121 | all of it built in time: a supposition | annotation | REWRITE | T3 | `assumed from here on: all of it built in time` | L61 "That's an enormous supposition". |
| p2b/Chip.tsx:40-41 | Verification / the international half / the chip itself · an NVIDIA H100 | title | KEEP | | | P2-026 · L51 |
| p2b/Chip.tsx:48-51 | CHIP 0x3F9A-11C2 · self-report / LOCATION ± 40 km · by signal delay / WORKLOAD inference · steps logged / SIGNATURE | world-building | KEEP | | | |
| p2b/Chip.tsx:52 | VERIFIED · like a passport | world-building | REWRITE | ECHO | `VERIFIED` | The simile belongs to the narration. |
| p2b/Chip.tsx:54 + media.ts:3 | Read-out illustrative. Proposals: CNAS, "Secure, Governable Chips" (2024); US Chip Security Act (bill, 2025). Photo: NVIDIA H100, 极客湾 Geekerwan, CC BY 3.0 (Wikimedia Commons). | source line | REWRITE | CREDIT | `Read-out illustrative · proposals: CNAS, "Secure, Governable Chips" (2024); US Chip Security Act (bill, 2025)` | The photo credit goes in the description. |
| p2b/Map.tsx:103-116 | Hard to hide / known AI supercomputers · dot area = chips / A treaty that rests on evidence / the nuclear-test-ban monitoring network … / United States · ${…} / China · ${…} / ${…} sites not published / a secret training run / inside a company … / … or inside a country / clusters reporting | title + data label | REWRITE | ECHO | keep all except `inside a company …` / `… or inside a country`, which should be cut | P2-028 · L51. Those two lines are spoken word for word. |
| p2b/Map.tsx:117 | a treaty can rest on evidence | annotation | CUT | ECHO | | It repeats the title on line 104 and L51. |
| p2b/Map.tsx:118-119 | CTBT International Monitoring System … (Aug 2021) … Epoch AI (CC BY 4.0). / Epoch AI, GPU Clusters dataset (CC BY 4.0): 418 clusters … | source line | KEEP | | | |
| p2b/Map.tsx:156-159 | Watching what leaves / a data centre / the inspectors' meter / outbound / TB | annotation | KEEP | | | P2-029 · L51 |
| p2b/Map.tsx:160 | counted, never touched | annotation | REWRITE | T4 | `counts the bytes only` | |
| p2b/Map.tsx:162 | Illustrative: inspectors measure a data centre's outbound traffic without access to its contents | source line | KEEP | | | |
| p2b/Sensor.tsx:68-94 | SENSOR 07 / side A / side B / SEAL 0417 / POWER · this rack / HEAT · exhaust air / REC / Sensors both sides build / power and heat, sealed and filmed / a server rack / built together · open design / one half from each side / seal: tamper-evident, numbered / camera: inspectors' record / as IAEA inspectors do at nuclear sites | world-building | KEEP | | | P2-029b · L51 |
| p2b/Sensor.tsx:95 | Illustrative. Jointly designed off-chip sensors at declared data centres (US–China verification paper, SAIF et al., Nov 2026); seals and cameras as IAEA safeguards inspectors use. | source line | REWRITE | T8 | `Illustration · jointly designed off-chip sensors at declared data centres: SAIF et al., "<paper title>", Nov 2026 · seals and cameras as IAEA safeguards inspectors use them` | |
| p2b/Testing.tsx:96-105 | Independent testing / before any model builds its successor / the lab / new model / its successor: waits / OUTSIDE EVALUATORS' TESTS / outside evaluators / same behaviour when it thinks it's unwatched? / abilities within what was expected? / unexpected jump | title + world-building | KEEP | | | P2-030 · L53 |
| p2b/Testing.tsx:107 | Illustrative: pre-deployment evaluations by outside testers (…) | source line | KEEP | | | |
| p2b/Proof.tsx:41-57, 59 | AGREED TEST / proof · 0x9c41…e07b / checks out ✓ / PASSED / Proof without disclosure / a sealed test result / a lab's model / agreed by both sides / the other side checks the proof | world-building | KEEP | | | P2-030b · L53. The ✓ is fine inside UI. |
| p2b/Proof.tsx:58 | weights, code, data: never revealed | annotation | REWRITE | T11 | `weights, code and data stay private` | |
| p2b/Proof.tsx:60 | Illustrative. Cryptographic proofs (e.g. zero-knowledge proofs) can show a model passed an agreed test without revealing it (US–China verification paper, SAIF et al., Nov 2026). | source line | REWRITE | T8 | `Illustration · cryptographic proofs (e.g. zero-knowledge proofs) can show a model passed an agreed test without revealing it: SAIF et al., "<paper title>", Nov 2026` | |
| p2b/Testing.tsx:125 | days 1-30 / days 31-60 | data label | REWRITE | RANGE | `days 1–30` / `days 31–60` | P2-030c |
| p2b/Testing.tsx:136 | About sixty days | title | REWRITE | | `About 60 days` | The film writes on-screen numbers as digits everywhere else. |
| p2b/Testing.tsx:136-138, 141 | this film's plan: no frontier model builds the next until outsiders have looked / day ${…} / outside evaluators / the next one: built / the next one: waits | annotation | KEEP | | | |
| p2b/Testing.tsx:139 | have a real look | annotation | CUT | ECHO | | |
| p2b/Testing.tsx:142 | Illustrative. About sixty days is this film's plan, not an existing rule. | source line | CUT | | | It repeats the subtitle. |
| p2b/Dec26.tsx:128-131 | Anthropic / METR: outside evaluators / access comparable to an employee's / Anthropic, AI R&D Risk Update: December 2026 (10 Dec), p. 21 · lab and evaluators: illustrative | annotation + source | KEEP | | | P2-030d · L53 |
| p2b/Footage.tsx:53 (List) | ✓ securing model weights / › protecting whistleblowers / screening DNA orders / grids and water software / launch decisions in human hands | annotation | REWRITE | T12 | use the five Label strings below, unchanged, and drop the `✓ ` and `› ` prefixes (mark the current item by colour only) | P2-033a-e · L53. The list and the big label give the same item two different wordings. |
| p2b/Footage.tsx:64 | securing model weights | label | KEEP | | | |
| p2b/Footage.tsx:64 | Frontier supercomputer hall, Oak Ridge National Laboratory (ORNL, CC BY 2.0) | caption | REWRITE | CREDIT | `Frontier supercomputer, Oak Ridge National Laboratory` | |
| p2b/Footage.tsx:66 | protecting whistleblowers | label | KEEP | | | |
| p2b/Footage.tsx:66 | California State Capitol, Sacramento (photo: Andre m, CC BY-SA 3.0) · California's SB 53 (2025) protects whistleblowers at frontier AI labs | caption | REWRITE | CREDIT | `California State Capitol, Sacramento · California's SB 53 (2025) protects whistleblowers at frontier AI labs` | |
| p2b/Footage.tsx:68 | screening every order for synthetic DNA | label | KEEP | | | |
| p2b/Footage.tsx:68 | Lab work with pipette racks · US framework for nucleic-acid synthesis screening (OSTP, 2024) | caption | REWRITE | | `US Framework for Nucleic Acid Synthesis Screening (OSTP, 2024)` | Drop the description of the picture. |
| p2b/Footage.tsx:70 | grids and water systems that can't be hijacked | label | KEEP | | | |
| p2b/Footage.tsx:70 | A water treatment plant's clarifier, from above | caption | CUT | | | It describes the picture. |
| p2b/Footage.tsx:72 | nuclear launch decisions in human hands | label | KEEP | | | |
| p2b/Footage.tsx:72 | Missile launch control centre, Minot Air Force Base, 2012 (DoD photo) · US-China leaders' statement on human control, Nov 2024 | caption | REWRITE | CREDIT | `Missile launch control centre, Minot Air Force Base, 2012 · US–China leaders' statement on human control of nuclear launch decisions, Nov 2024` | |
| p2b/PactMap.tsx:44-52, 161-173, 184-185, 208 | place names / United States / China / access: computing power, models, a share of revenue / verification: chip accounting, inspected data centres / computing power / capable models / a share of the revenue / AI incident channel · agreed Sept 2026 / US–China AI dialogue: incidents reported, government to government / The Pact's core · access in exchange for verification / climate work / a fixed share of every data centre's output / climate models / carbon removal / power grids | data label + world-building | KEEP | | | P2-034 · L55 |
| p2b/PactMap.tsx:175 | US–China AI dialogue, September 2026: agreed AI incident channel. Map: NASA Blue Marble, north-polar view. / Illustrative (this film's proposal); data-centre regions approximate. Map: … | source line | KEEP | | | |
| p2b/Ruler.tsx:81 (pact) | Before it arrives / linear axis | title | REWRITE | | `Before superintelligence arrives` / `Dec 2026 to 2032` | P2-037 · L55. "It" is vague, and "linear axis" alone is an empty subtitle. |
| p2b/Ruler.tsx:70, 82-86 | Dec 2026 · today / superintelligence · 2028 or 2029 / this film's premise / the Pact today: / almost none exists / has to be in place before | annotation | REWRITE | ECHO | keep `Dec 2026 · today` / `superintelligence · 2028 or 2029` / `this film's premise` / `the Pact today:` / `almost none exists`, and cut `has to be in place before` | P2-037 · L55. The bracket shows it. |
| p2b/Ruler.tsx:93 (pact) | Premise dates as in Part One (AI Futures Project forecasts, Nov 2026, and the film's simulation). Illustrative. | source line | REWRITE | ERR | `Premise dates as in Part One (AI 2027 scenario; Anthropic economists, Dec 2026) · illustrative` | Part One cites the AI 2027 scenario and Anthropic's economists, not "AI Futures Project forecasts, Nov 2026". |
| p2b/Footage.tsx:80 | A road crew at work / Supermarket cashiers at the tills / An automatic box sealer taping cartons | caption | CUT | | | P2-038b · L57. They describe the picture. |
| p2b/Footage.tsx:104-105 | the intelligence curse / after the resource curse | label | KEEP | | | P2-039 · L57 |
| p2b/Footage.tsx:106 | An oil refinery · 'The Intelligence Curse', L. Drago and R. Laine (2025) | caption | REWRITE | | `'The Intelligence Curse', L. Drago and R. Laine, 2025` | |
| p2b/Footage.tsx:106 | An oil field in the desert, gas flares burning | caption | CUT | | | |
| p2b/Ruler.tsx:81 (laws) | While people still have leverage / linear axis | title | REWRITE | T3 ECHO | `People's share of all work, 2026 to 2032` | P2-040 · L57 |
| p2b/Ruler.tsx:87 | people's share of all work: their leverage | data label | REWRITE | | `people's share of all work hours` | |
| p2b/Ruler.tsx:88, 91 | work done by AI and robots / laws on sharing the gains: passed before 2030 / 100% / 0% | data label | KEEP | | | |
| p2b/Ruler.tsx:93 (laws) | Shares of all work hours a year (thinking and physical), the film's simulation (wargame v5, run 4316). Premise dates as in Part One. | source line | REWRITE | T14 | `Shares of all work hours a year, thinking and physical · this film's simulation, typical run that goes well` | |
| p2b/Dividend.tsx:93-98, 100-103 | A national AI dividend / proposal, illustrative / the fund / every citizen, from the start / levy on computing / levy on AI model use / payment per person / stronger wage supports / full dividend / measured by an independent statistical agency: each crossing triggers a step / no vote needed at the worst moment | annotation | REWRITE | ECHO | keep all except `no vote needed at the worst moment`, which should be cut | P2-041 · L59 |
| p2b/Dividend.tsx:99 | as work changes → | annotation | REWRITE | T12 | `as work changes` | |
| p2b/Dividend.tsx:104 | Proposal, illustrative: no amounts or dates are implied | source line | KEEP | | | |
| p2b/Footage.tsx:114 | a job for anyone who wants one | label | KEEP | | | P2-043 · L59 |
| p2b/Footage.tsx:115 | A preschool teacher at work: care, schools, libraries, public works | caption | REWRITE | | `the kinds of job: care, schools, libraries, public works` | Keep the list and drop the description of the picture. |
| p2b/Footage.tsx:120 | Alaska | label | KEEP | | | P2-044 |
| p2b/Footage.tsx:120 | Juneau, Alaska (photo: Cullen328, CC BY-SA 4.0) | caption | REWRITE | CREDIT | `Juneau, Alaska` | |
| p2b/Pfd.tsx:59-63 | 2008: + $1,200 one-off rebate / 2026: $1,200 / paid to every resident, every year since 1982 / Alaska's dividend / US dollars per person, nominal · linear axis | data label + title | KEEP | | | P2-045 · L59 |
| p2b/Pfd.tsx:64 | Alaska Permanent Fund Dividend, pfd.alaska.gov (payment per resident, 1982-2026). One-off energy payments marked. | source line | REWRITE | RANGE | `Alaska Permanent Fund Dividend, pfd.alaska.gov (payment per resident, 1982–2026) · one-off energy payments marked` | |
| p2b/Pfd.tsx:67 | A far larger resource / one unit, counted out | title | REWRITE | T3 | `Alaska's fund, and a year of the world's wages` / `one square = the whole fund` | |
| p2b/Pfd.tsx:74, 76 | 1 square = the whole Alaska Permanent Fund · $91.9 billion (30 June 2026) / ${…} squares = the world's labour income, one year · about $58 trillion (2024, estimate) | data label | KEEP | | | 52.5% × $111.3 trillion = $58.4 trillion, which checks out. |
| p2b/Pfd.tsx:77 | Fund: Alaska Permanent Fund Corporation, audited fund balance, 30 June 2026. Labour income: ILO labour income share 2024 (52.5%) × World Bank world GDP 2024 ($111.3 trillion), estimate. | source line | KEEP | | | |
| p2b/Globe.tsx:120 | Earth: NASA Blue Marble and Black Marble | source line | KEEP | | | P2-048 |

### Part Three A (P3A: L63-L73)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/HeatFrames.tsx:18, 29 | Part Three / The Mind / the simulated run that goes well · 2029–2040 · science and medicine dates: expert forecasts | card | KEEP | | | L63 |
| p3a/Intro.tsx:202-213 | in the run this film follows / thinking work done in a year / 1 cube = 1 trillion hours / ${…} trillion hours a year / all the people on Earth / combined: about ${…} trillion hours a year | data label | KEEP | | | L65 |
| p3a/Intro.tsx:218 | Start of 2030, a year: machines ${…} trillion human-equivalent hours (this film's simulation; said in Part One as "${…}") · people ${…} trillion (ILO 2026) | source line | REWRITE | T14 | `Start of 2030, one year: machines ${…} trillion human-equivalent hours (this film's simulation) · people ${…} trillion (ILO, 2026)` | "Said in Part One as" is diff narration. |
| p3a/Intro.tsx:237 | Roque de los Muchachos Observatory, La Palma · Pixabay 29342 (Pentapfel) | caption | REWRITE | CREDIT | `Roque de los Muchachos Observatory, La Palma` | L65 "Science". This div bypasses `onScreen()`, so a Pixabay credit is on screen. |
| p3a/River.tsx:529, 533-534, 392 | Open problems in mathematics / Levent Alpöge (Anthropic), with Claude / Riemann hypothesis · proof released Nov 2026 / Nov 2026 | title + data label | KEEP | | | L65 |
| p3a/River.tsx:354-387 | Goldbach: still open, 284 years / Riemann: solved after 167 years / Hadwiger: solved after 83 years / posed ${…} / open for ${…} years / solved after ${…} years / Riemann hypothesis / Goldbach conjecture / people who made progress / still open | data label | KEEP | | | Year arithmetic checks out (1742, 1859, 1943 → 2026). |
| p3a/River.tsx:446 | Alpöge, still reading | annotation | REWRITE | | `Alpöge: still working through the maths it draws on` | L65. "Still reading" is a wry gloss on what he said. |
| p3a/River.tsx:451-453 | 17,000,000 / lines of Lean, | data label | KEEP | | | |
| p3a/River.tsx:456 | a language for proofs that a computer can check | annotation | REWRITE | ECHO | `a computer-checked proof language` | L65 word for word. Keep the gloss, shorter. |
| p3a/River.tsx:460-464 | confirmed within a day / by the Lean and Mathlib teams / 5 days later, another team's rewrite: / 76,000 lines | data label | KEEP | | | |
| p3a/River.tsx:537 | Damon Binder: the 300 most-studied open problems | title | REWRITE | T10 | `The 300 most-studied open problems (Damon Binder)` | L67 |
| p3a/River.tsx:541, 556-559, 256-258, 316 | ${…} of 300 have fallen since May 2026 / almost a third / a normal year: about 1% / 32 of the top 100 / previous three decades: / fewer than 32 / since May: 32 / since May 2026 | data label | KEEP | | | |
| p3a/River.tsx:562-566, 492-507 | Binder's estimate of the human work / 12,000 / to 35,000 / 12,000 = 300 careers / 35,000 = 875 careers / 1 figure = one mathematician's / career: 40 years, full time / 40 years / AI: May to Nov 2026 | data label | KEEP | | | ÷40 checks out. |
| p3a/River.tsx:579-582, 584-585 | Figures: progress on Riemann by Hadamard & de la Vallée Poussin 1896 · … / Proof: L. Alpöge, Nov 2026 · Lean archive audit: arXiv 2611.37492 / … / Source: Damon Binder, "Quantifying the mathocalypse", LessWrong, 2 Dec 2026 · … | source line | KEEP | | | 18 px |
| p3a/River.tsx:583 | Binder, 2 Dec 2026 · solves shown in rank order (no dates published) · mint: solved since May 2026 · 95 of 300 = almost a third | source line | REWRITE | T14 | `Binder, 2 Dec 2026 · solves shown in rank order (no dates published) · green: solved since May 2026 · 95 of 300 = almost a third` | "Mint" is a house colour name. |
| p3a/Science.tsx:48 | A pipetting robot runs assays in an automated lab · Pixabay 76395 (lumosajans) | caption | CUT | | | P3-010 · L69. After `onScreen()` only the description of the picture is left. |
| p3a/Science.tsx:110-113 | The property you want / photon energy (eV) · light absorbed above the edge / absorbs from 3.2 eV: wanted / A structure that has it | annotation | KEEP | | | P3-011 · L69 |
| p3a/Science.tsx:114 | SrTiO₃, a perovskite · band gap about 3.2 eV, measured | data label | KEEP | BAND | | At y 880-906. Lift it. |
| p3a/Science.tsx:115 | Illustration of inverse design · structure: Materials Project mp-5229 (CC BY 4.0) · Sr ink, Ti violet, O white | source line | REWRITE | T14 | replace `Sr ink` with the plain colour name of the Sr squares (e.g. `Sr navy`) | "Ink" is a house colour name. 17 px. |
| p3a/Science.tsx:123-124 | batteries that store more energy / magnets without rare earths / membranes that filter water cheaply / alloys for a fusion reactor | data label | KEEP | BAND | | P3-012 · L69. The second row sits at y 886. |
| p3a/Science.tsx:145 | The early targets | title | KEEP | | | |
| p3a/Science.tsx:146 | Generated still (objects only): Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · not a forecast of these exact materials | source line | REWRITE | ERR T4 | `Li-ion cell, ferrite magnet, reverse-osmosis membrane, tungsten test tile · illustrative objects` | `onScreen()` drops the first segment, so viewers see only the fragment "not a forecast of these exact materials". |
| p3a/Science.tsx:165-166 | 2029 / quantum computers that correct their own errors · forecast / then machines ten times larger: first job, simulating chemistry and materials | annotation | KEEP | | | P3-013 · L69 |
| p3a/Science.tsx:167 | A dilution refrigerator, the cryostat a superconducting quantum computer runs in · UCL London Centre for Nanotechnology · CC BY 2.0 | caption | REWRITE | CREDIT | `A dilution refrigerator, the cryostat a superconducting quantum computer runs in` | |
| p3a/Science.tsx:220 | A catalyst: the surface where a reaction goes faster | title | REWRITE | T10 | `A catalyst speeds up the reaction on its surface` | P3-014 · L69 |
| p3a/Science.tsx:221-224 | molecules land, a bond to the surface forms, they split and leave / platinum / an AI-designed surface, without platinum · illustrative / Illustration: a close-packed metal surface like platinum (111) … | annotation + source | KEEP | | | |
| p3a/Science.tsx:276-286, 288 | nuclei / mitochondria / myofibrils / membrane / a drug that does not exist yet / living cells: human heart-muscle cells in culture / the virtual cell: one heart-muscle cell · illustrative / volume 100 × 30 × 18 µm · slice ${…} / ${…} | annotation | KEEP | | | P3-015 · L71 |
| p3a/Science.tsx:287 | its predicted effect, before anyone makes the drug | annotation | KEEP | BAND | | At y 880. Lift it with line 285. |
| p3a/Science.tsx:416-434, 437-438 | Drug candidates in the middle stage of trials (phase II) / each vial: … / first patient dosed / passes on to phase III / Today / candidates go straight from the lab into patients / stopped: … / Shelved / 17 compounds, years of work each / 7 of 24 pass / fewer than 3 in 10 · measured / With a virtual cell / … / caught on the computer: ${…} / 11 of 24 pass / about 45% · forecast / 1.5× as many new medicines, same trials / 17 failed trials / 13 failed trials / 13 still fail: … / such as an immune reaction · a virtual cell cannot see them | data label | KEEP | | | P3-016/017 · L71. 7/24 = 29% and 11/24 = 46% check out. |
| p3a/Science.tsx:435 | Every approved drug carries the cost of the ones that failed | annotation | CUT | ECHO T3 | | L71 word for word. On screen it reads as a closing aphorism. |
| p3a/Science.tsx:439 | Phase II to III, 2011–2020: 28.9% (BIO, Informa & QLS 2021) · trial size: US FDA · forecast: the film's scenario | source line | REWRITE | T8 | `Phase II to III, 2011–2020: 28.9% (BIO, Informa & QLS, "Clinical Development Success Rates 2011–2020", 2021) · trial size: US FDA · forecast: the film's scenario` | |
| p3a/Science.tsx:531-544 | hippocampus · memory, dementia / prefrontal cortex · mood, depression / A map of the human brain, cell by cell / a first draft today (2023): over 3,000 cell subtypes from about 3 million cells / sections … / cells … / cell types … / Brain implants that already exist / restoring speech: the words appear as she tries to say them / walking again: a brain–spine interface / in the 2030s: routine · forecast | title + data label | KEEP | | | P3-018 · L73 |
| p3a/Science.tsx:545-547 | Brain: MNI ICBM152 template … · counts: Siletti et al., Science 2023 … / Willett et al., A high-performance speech neuroprosthesis, Nature 2023 · Supplementary Video 1 · CC BY 4.0 / Lorach et al., Walking naturally after spinal cord injury using a brain–spine interface, Nature 2023 · … | source line | KEEP | | | Paper sources, precise. |

### Part Three B (P3B: L75-L87)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| p3b/P3B.tsx:39 | 610,000 deaths a year / malaria, 2024 · WHO World Malaria Report | data label | REWRITE | T8 | `610,000 deaths a year` / `malaria, 2024 · WHO, World Malaria Report 2025` | L75 |
| p3b/P3B.tsx:40 | single-dose cure · ~2030 / forecast | data label | REWRITE | T12 SIM | `single-dose cure · around 2030` / `forecast` | The SIMULATION tag (line 42) is on an expert forecast (see systemic item 3). |
| p3b/P3B.tsx:41 | vaccine ~90% effective / a few years later · forecast | data label | REWRITE | T12 | `vaccine about 90% effective` / `a few years later · forecast` | |
| p3b/P3B.tsx:43 | Red blood cell infected with malaria parasites, scanning electron micrograph · NIAID, public domain | caption | REWRITE | CREDIT | `Red blood cell infected with malaria parasites, scanning electron micrograph` | |
| p3b/Sorting.tsx:77-90 | male · keep / male 0.97 / female · remove / female 0.98 / machine vision · sorting by sex / only males are released: males do not bite / male mosquitoes raised and released / Debug · Fresno, California · 2018 season / their eggs never hatch | annotation | KEEP | | | L75 |
| p3b/Sorting.tsx:94 | Debug's males released · 17 Apr – 17 Oct | data label | REWRITE | T2 | `Debug's males released · 17 Apr to 17 Oct` | A spaced en dash. |
| p3b/Sorting.tsx:110-120 | untreated neighbourhoods / where Debug's males were released / Fresno, 2018 measured / female mosquitoes (the ones that bite) per trap, weekly mean / 2018 season / −95.5% / biting females at the July peak | data label | KEEP | | | |
| p3b/Sorting.tsx:122-123 | Debug (Verily) mosquito rearing, sorting and release · … Crawford et al., Nature Biotechnology 2020 / Data: Crawford et al., Nature Biotechnology 38, 482–492 (2020) … | source line | KEEP | | | |
| p3b/Pushback.tsx:27, 163-198 | 1,000 / 10,000 / 50,000+ / Where malaria kills today … / Pushed back, front by front … / Most of those deaths are small children / about 3 in 4 malaria deaths in Africa are children under five · WHO / Every region cleared / within a few years, more children live to reach school age / Nigeria ${…},000 / DR Congo ${…},000 / malaria deaths a year, per country / AI-run rearing + release sites / cleared · more children reach school age / mosquitoes pushed back / release front / today's malaria deaths in cleared land | title + data label | REWRITE | ECHO | keep all except the title pair `Every region cleared` / `within a few years, more children live to reach school age`, which should be cut | L75. The next shot says it ("more children reaching school age"). |
| p3b/Pushback.tsx:190 | rear → sort → release | annotation | REWRITE | T12 | `rear, sort, release` | |
| p3b/Pushback.tsx:203-204 | Deaths: WHO Global Health Observatory via Our World in Data (2024 est.) · push-back simulated: sites, order and fronts illustrative / Under-five share: WHO World Malaria Report · push-back simulated: … | source line | REWRITE | SIM | `Deaths: WHO Global Health Observatory via Our World in Data (2024 estimates) · push-back illustrative: sites, order and fronts` / `Under-five share: WHO, World Malaria Report 2025 · push-back illustrative: sites, order and fronts` | "Simulated" and "illustrative" in one clause contradict each other. |
| p3b/GeneDrive.tsx:82 | Gene drive | title | KEEP | | | L75 |
| p3b/GeneDrive.tsx:83 | a gene that copies itself onto the partner chromosome, so nearly every offspring inherits it, not half | subtitle | REWRITE | T4 | `a gene that copies itself onto the partner chromosome, so nearly every offspring inherits it (normally half do)` | |
| p3b/GeneDrive.tsx:87-126 | copy from one parent: carries the drive / … / Share of a population carrying the trait / caged mosquitoes · inheritance model, matched to caged trials / measured in cages: all carry it by gen 7–11 / normal inheritance: stays put / gene drive: the whole population / limits itself: spreads, then fades out / second drive released / reversed: back to wild / proven first · no gene drive has been released in the wild / today: confined to labs and indoor cages | annotation | KEEP | | | |
| p3b/GeneDrive.tsx:127 | Model: drive allele p′ = p + 0.6·p(1−p), start 25% carriers · caged trials: Kyrou et al., … 2018; Hammond et al., … 2021 | source line | KEEP | | | |
| p3b/P3B.tsx:47 | more children reaching school age / every region cleared, within a few years | data label | KEEP | | | L75 |
| p3b/TbFlu.tsx:31-44 | Tuberculosis / the bacterium that causes it · electron micrograph / month / A cure for tuberculosis / one dot = one day of pills / 4 to 6 months / the shortest regimen is 4 months / early 2030s / 1 to 2 months / forecast · this film's scenario | title + data label | KEEP | | | L75 |
| p3b/TbFlu.tsx:46 | Mycobacterium tuberculosis, SEM · CDC PHIL (Janice Carr), public domain | caption | REWRITE | CREDIT | `Mycobacterium tuberculosis, scanning electron micrograph` | |
| p3b/TbFlu.tsx:46 | Today: WHO consolidated TB guidelines (6-month standard; 4-month rifapentine–moxifloxacin, Dorman et al., NEJM 2021) · forecast: simulation | source line | REWRITE | SIM | `Today: WHO consolidated TB guidelines (6-month standard; 4-month rifapentine–moxifloxacin, Dorman et al., NEJM 2021) · forecast: this film's scenario` | The same frame says "this film's scenario" in its label. |
| p3b/TbFlu.tsx:80-84 | A universal flu vaccine / influenza virus, drawn to its real structure / the heads keep changing / so today's vaccine is remade every year / the stalks barely change / a universal vaccine aims there: every strain | annotation | KEEP | | | |
| p3b/TbFlu.tsx:86 | Influenza A virion: haemagglutinin (head, stalk) and neuraminidase spikes · drawn in code | source line | REWRITE | T14 | `Influenza A virion: haemagglutinin (head, stalk) and neuraminidase spikes · illustration` | |
| p3b/TbFlu.tsx:92-116 | diarylquinolines (TB) / Dec 2026 · today / against the worst Gram-negative germs: no new class since 1962 / first new classes in decades / New classes of antibiotics / by year of discovery · linear time / Discovery years: Hutchings, Truman & Wilkinson, … 2019 · … | data label + source | KEEP | | | |
| p3b/P3B.tsx:53 | 11 million / health workers short by 2030 · WHO projection | data label | KEEP | | | L77 |
| p3b/P3B.tsx:55 | A busy clinic · Pixabay video 83596 (tomalauphi) | caption | CUT | | | After `onScreen()` it reads "A busy clinic", which describes the picture. |
| p3b/Telehealth.tsx:32-240 | app UI (Kidney / eGFR … / Ruth, 58 / AI FINDING … / Every value is still in its normal range, so no single visit would flag it. All six are drifting the same way. / → stop ibuprofen … / paper list / Care team / ● connected · no waiting room / 6 specialists · time with you: unlimited) | world-building | KEEP | SIZE | | L77. UI arrows and glyphs are in character. The small UI text (15 px) is texture, but the AI finding is readable. |
| p3b/Telehealth.tsx:148-149 | Advanced telehealth / on any phone · forecast for 2030 · an illustrative patient | title | KEEP | | | |
| p3b/Telehealth.tsx:240 | Illustrative app and patient · papers real: KDIGO 2024 · Nderitu et al. 2013 · CKD Prognosis Consortium 2010 · record count: PubMed (US NLM) | source line | KEEP | | | |
| p3b/Night.tsx:24-43 | Kiswahili / Español / 39.4 °C since last night. It won't come down. / 03:12 / Consult | world-building | KEEP | | | L77 |
| p3b/Wearables.tsx:30-129 | ECG … sleep stages / 09:41 / Health sensing / your choice · off any time / a watch and a glucose patch · worn by choice / one person, measured continuously / fasting glucose, every night for a year / 6.1 mmol/L · where prediabetes begins (WHO) / flagged · month 3 / 7 months earlier / next routine check-up · month 10 | world-building + data label | KEEP | | | L77 |
| p3b/Wearables.tsx:130 | Illustrative person and devices · signal shapes typical of real recordings · threshold: WHO impaired fasting glucose, 6.1 mmol/L | source line | KEEP | | | |
| p3b/Outbreak.tsx:64-89 | known bacteria / known viruses / Sensors that read the sewage and the air / sampled and sequenced every day, looking for anything new / wastewater plants (real sampling sites) / airports: air and aircraft wastewater / caught in under a week / since the first cases / day / first cases / human 62% · known bacteria 31% · known viruses 6.6% · unknown 0.4% / no match in any database: a new virus / flagged on day 5 | title + data label | KEEP | | | L77. The shares add up to 100%. |
| p3b/Outbreak.tsx:80 | the city's wastewater, sampled and sequenced every day · real sites: WastewaterSCAN (US), NICD (South Africa), ESR (New Zealand) · outbreak illustrative | source line | KEEP | | | |
| p3b/P3B.tsx:74 | Air-handling units on a building roof · hpgruesen, Pixabay | caption | KEEP | | | L77 "Buildings clean their air". After `onScreen()` it shows only the description, which names the hardware, so it adds something. |
| p3b/P3B.tsx:77 | A gynaecology consultation · Pixabay video 49816 (Hassas_Arts) | caption | CUT | | | L79. It describes the picture. |
| p3b/Review6.tsx:48-55 | D1 3.6 cm / TV 7.5 MHz / depth 16 cm · gain 52 / endometriosis on an ovary / Endometriosis / tissue like the womb's lining grows outside it · a 'chocolate cyst' on ultrasound / 1 in 10 women / of reproductive age · WHO | world-building + title | KEEP | | | L79 |
| p3b/Review6.tsx:56 | Transvaginal ultrasound, drawn in code from typical findings · prevalence: WHO fact sheet, endometriosis | source line | REWRITE | T14 | `Transvaginal ultrasound, an illustration based on typical findings · prevalence: WHO fact sheet, endometriosis, 2023` | |
| p3b/EndoCalendar.tsx:18-78 | "period pain is normal" / "take painkillers" / … / keyhole surgery: endometriosis / Waiting for a diagnosis / endometriosis · about 1 in 10 women of reproductive age / with an AI at the first visit · forecast / month 1 · every symptom taken seriously / month 2 · tests read by models built on women's own data / month 4 · diagnosed / months / 7 to 10 years / one box = one month of her life | world-building + data label | KEEP | | | L79 |
| p3b/EndoCalendar.tsx:79 | WHO fact sheet: endometriosis (2023) · delay as reported in many countries (e.g. Agarwal et al., AJOG 2019) · one woman's visits, illustrative · 'months' is this film's forecast | source line | KEEP | | | |
| p3b/Review6.tsx:84-95, 111 | Cervical cancer / deaths a year · one dot = 100 women · WHO, 2022 / 350,000 / deaths a year / low- and middle-income countries · 94% / high-income · 6% / deaths fall steeply through the 2030s / the depth of the fall is illustrative / vaccination (HPV) / abnormal cells · HSIL | title + data label | REWRITE | ECHO | keep all except `deaths fall steeply through the 2030s`, which should be cut | L79. Spoken word for word, and the dots show it. |
| p3b/Review6.tsx:98 | → treatment | annotation | REWRITE | T12 | `treatment` | |
| p3b/Review6.tsx:100 | Pap smear drawn in code · vaccination, Odisha, India · DFID, CC BY-SA 2.0 | source line | REWRITE | T14 CREDIT | `Pap smear: illustration · vaccination, Odisha, India` | |
| p3b/Review6.tsx:100 | Deaths: WHO cervical cancer fact sheet (2022: ~350,000, 94% in low- and middle-income countries) · the fall: simulation | source line | REWRITE | T12 SIM | `Deaths: WHO cervical cancer fact sheet (2022: about 350,000, 94% in low- and middle-income countries) · the fall: this film's scenario` | |
| p3b/Review6.tsx:139-148 | Heart disease / a blocked heart artery / Stroke / brain starved of blood / 9.1 million deaths a year / 7.0 million deaths a year / 16 million a year together: the biggest killers / · much of it from high blood pressure | title + data label | KEEP | | | L81. 9.1 + 7.0 = 16.1, which checks out. |
| p3b/Review6.tsx:149 | Coronary angiogram and head CT drawn in code from typical findings · deaths: WHO Global Health Estimates 2021 | source line | REWRITE | T14 | `Coronary angiogram and head CT: illustrations based on typical findings · deaths: WHO Global Health Estimates 2021` | |
| p3b/Review6.tsx:154-200 | calcium-channel blocker / ACE inhibitor / angiotensin receptor blocker / thiazide diuretic / amlodipine, turning · one of the medicines we already have / generic · on the WHO Essential Medicines List / High blood pressure, under control / 100 people who have it · a reading under 140/90 = controlled / about 1 in 5 / today · WHO 2025 / 1 in 2 | title + data label | KEEP | | | L81 |
| p3b/Review6.tsx:201 | by the mid-2030s · simulation | data label | REWRITE | SIM | `by the mid-2030s · this film's scenario` | |
| p3b/Review6.tsx:204 | Control today: WHO Global report on hypertension 2025 (1.4 billion with hypertension, about 1 in 5 controlled) · mid-2030s: simulation | source line | REWRITE | SIM | `Control today: WHO Global report on hypertension 2025 (1.4 billion with hypertension, about 1 in 5 controlled) · mid-2030s: this film's scenario` | |
| p3b/Review6.tsx:204 | Amlodipine 3D structure computed with RDKit · WHO Model List of Essential Medicines | source line | KEEP | | | |
| p3b/Firsts.tsx:16-21, 74-79 | Mar 2032 · one gene edit lowers cholesterol for life … Jun 2040 · drugs that stop cancer before it becomes a tumour / src2 lines / Expert forecasts / read against this film's timeline / EXPERT FORECASTS | title + data label + tag | KEEP | | | L83. The EXPERT FORECASTS tag is the right model for all forecast claims. |
| p3b/Firsts.tsx:71 (+ cr lines 16-21) | ${cr} · dates: expert forecasts, read against this film's timeline (e.g. "Human liver tissue, H&E stain · Mikael Häggström, Wikimedia Commons, CC0 · dates: …") | source line | REWRITE | CREDIT SIZE | `dates: expert forecasts, read against this film's timeline` | Drop the `cr` photo credits and move them to the description. 17 px. |
| p3b/Charts.tsx:69-91 | Dec 2026 · today / 5.5 million a year / by the end of 2040 / ${…} million / deaths averted, 2027 to 2040 / 80 million / deaths expected / in 2040 (UN) / about 1 in 15 | data label | KEEP | | | L85. 5.5/80 = 1 in 14.5, which checks out. |
| p3b/Charts.tsx:90 | 5.5 M alive | data label | REWRITE | | `5.5 million alive` | Match the label beside it. |
| p3b/Charts.tsx:93 | Simulation: typical good run (medoid), deaths averted a year by quarter, 2027–2040 · expected deaths 2040: UN WPP 2024 medium | source line | REWRITE | T14 SIM | `Expert forecasts summed on this film's timeline (typical run that goes well): deaths averted a year, by quarter, 2027–2040 · expected deaths in 2040: UN World Population Prospects 2024, medium variant` | L85 says "Adding up those forecasts". Confirm with Geoff whether this layer counts as simulation (systemic item 3). |
| p3b/Charts.tsx:94 | Deaths averted / people alive each year who would otherwise have died | title | KEEP | | | |
| p3b/Charts.tsx:126-131, 136, 138 | Dec 2026 · today / 73.2 · 2023, measured / on course · ${…} (UN) / about 1 year more than on course / Life expectancy at birth, world / years · measured solid · forecast dashed from today | title + data label | KEEP | | | L85 |
| p3b/Charts.tsx:134 | 3 to 4 years more / than today, by 2040 · simulation | data label | REWRITE | SIM | `3 to 4 years more` / `than today, by 2040 · forecast` | |
| p3b/Charts.tsx:137 | Measured: UN World Population Prospects 2024 via Our World in Data (to 2023) · on course: WPP 2024 medium variant · forecast: simulation | source line | REWRITE | SIM | `Measured: UN World Population Prospects 2024 via Our World in Data (to 2023) · on course: WPP 2024 medium variant · forecast: this film's scenario` | |
| p3b/Review6.tsx:235-244 | Where life expectancy is lowest / life expectancy at birth, 2023 · UN World Population Prospects 2024 / years, 2023 / under 60 / 60–65 / 65–70 / 70+ / here, gains several times larger / people here still die young of malaria, pneumonia, diarrhoea, TB and HIV, all preventable or treatable today | title + data label | KEEP | | | L85 |
| p3b/Review6.tsx:247 | Life expectancy: UN WPP 2024 via Our World in Data · the gain: simulation | source line | REWRITE | SIM | `Life expectancy: UN WPP 2024 via Our World in Data · the gain: this film's scenario` | |
| p3b/P3B.tsx:99 | Pixabay video 6096 | caption | CUT | | | Already filtered to an empty string. Remove the `<Source>` so no empty box renders. |
| p3b/Charts.tsx:155-161 | age in weeks · linear / gene therapy / 8.9 weeks more / 18.5 weeks more / median · about double / treated at 124 weeks: very old for a mouse | data label | KEEP | | | L87. 18.5/8.9 = 2.1, which checks out. |
| p3b/Charts.tsx:162 | Macip et al. 2024, Cellular Reprogramming · mice treated at 124 weeks · median remaining lifespan · one small study | source line | REWRITE | T8 | `Macip et al., "Gene therapy-mediated partial reprogramming extends lifespan and reverses age-related changes in aged mice", Cellular Reprogramming, 2024 · mice treated at 124 weeks · median remaining lifespan · one small study` | |
| p3b/Charts.tsx:163 | Very old mice: the rest of their lives / a mouse's whole life, birth to 150 weeks | title | REWRITE | T10 | `Remaining lifespan of very old mice` / keep subtitle | |
| p3b/Review6.tsx:258-259 | old mice, partial reset / Ocampo et al., Cell / old mice see again / Lu et al., Nature / very old mice live longer / Macip et al. / first human trial · eye / optic nerve / whole-body trials | data label | KEEP | | | L87 |
| p3b/Review6.tsx:259 | mid-2030s · simulation | data label | REWRITE | SIM | `mid-2030s · forecast` | L87 dates this from expert forecasts. |
| p3b/Review6.tsx:283-301 | first human trial, 2026 / a cell-reset gene therapy for optic-nerve disease / eye: first / whole body: cells reset younger / Resetting cells to a younger state / measured solid · forecast dashed / Fundus photograph: National Eye Institute, NIH, public domain · … | title + data label + source | KEEP | | | |
| p3b/Charts.tsx:179-209 | age · linear / average life today · 73 years (world, 2023) / +2 to 3: curing cancer / ageing slowed by a quarter: the body reaches each age later / +15 years / most of them healthy / Dec 2026 · today / the payoff, for most people alive today: after 2040 / Where the larger gains are / one human life, birth to 100 / Estimates · cancer: Olshansky, Carnes & Cassel, Science 1990 · … | title + data label + source | KEEP | | | L87 |

### Part Four (P4: L89-L101)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/HeatFrames.tsx:18, 30 | Part Four / The Engine / the simulated run that goes well · 2027–2040 | card | KEEP | | | 001 · L89 |
| p4/Charts.tsx:37-54 | ${…} yr / AI chips / a new generation every year / a gas power plant / 5–7 years, order to power / Chips arrive faster than power / from the day each is ordered · linear time | title + data label | KEEP | | | 002b · L91 |
| p4/Charts.tsx:55 | Chips: a new data-centre GPU generation each year (Nvidia roadmap 2024–28) · gas plants: ~5–7 years order to power, with turbine backlogs (2025 reports) | source line | REWRITE | T8 T12 SIZE | `Chips: a new data-centre GPU generation each year (Nvidia roadmap 2024–28) · gas plants: about 5–7 years from order to power, with turbine backlogs (<publisher, title>, 2025)` | "2025 reports" names nothing. 17 px. |
| p4/Power.tsx:59-62 | N. Virginia … São Paulo | data label | KEEP | | | 003 · L91 |
| p4/Power.tsx:124-125 | The world's data centres / A terawatt / China's power system: every dot a real power plant / Electricity, end of 2040 / simulation · each disc is one terawatt | title | KEEP | | | |
| p4/Power.tsx:158-195 | draw: under 0.1 TW / about 47 GW in 2024 / 1–2% of the electricity humanity generates / ${…} power plants / 1 TW / China's average output / about 10,000 TWh a year / all the world's data centres / 1 TW · about China's whole power system today / end of 2040 · simulation / about 17 TW / now: about 3.5 TW / more than four times as much / AI: about a quarter | data label | KEEP | | | 415 TWh = 47 GW; 30,900 TWh = 3.5 TW; 17/3.5 = 4.8. All check out. |
| p4/Power.tsx:126-128 | Data centres: IEA, Energy and AI (2025), 415 TWh in 2024 · … / China: WRI Global Power Plant Database v1.3, CC BY 4.0 (${…} plants) · … / Simulation (Pact) · typical run that went well · not a forecast · end of 2040: … | source line | REWRITE | T14 SIZE | line 128: `Simulation, typical run that goes well · not a forecast · end of 2040: ${…} TW, AI ${…} TW · now: Ember, about 30,900 TWh in 2024` | "(Pact)" is an internal arm name, and the tense of "went" does not match "goes" elsewhere. |
| p4/shots.tsx:46 | natural gas turbines beside a data centre / as at xAI's Colossus (Memphis) and the Stargate campus (Abilene, Texas) | label | KEEP | | | 004 · L93 |
| p4/shots.tsx:48 | PLACEHOLDER · close shot of a gas turbine exhaust stack with heat shimmer (Geoff's footage to come) / P4-004b · real footage slot | placeholder | PH·KEEP | T1 | | 004b |
| p4/Charts.tsx:99-119 | CO₂ from the race's gas plants still in the air / in years of their full output / gas plants built for the race / clean build-out fast and very large: / the plants idle, the stock fades / if it isn't: they run the 40 years they are built for / then it decays slowly / in 2527: a quarter of / all it emitted / if the bet pays: far less | annotation | KEEP | | | 005 · L93 |
| p4/Charts.tsx:121 | The bet / natural gas now, clean power later · illustrative · linear time (zoomed out to five centuries) | title | KEEP | | | |
| p4/Charts.tsx:122 | Gas plant design life ~40 years (IEA) · CO₂ remaining: IPCC carbon-cycle impulse response (Joos et al. 2013, multi-model mean) · emission shapes illustrative | source line | REWRITE | T12 | `Gas plant design life about 40 years (IEA) · CO₂ remaining: IPCC carbon-cycle impulse response (Joos et al. 2013, multi-model mean) · emission shapes illustrative` | |
| p4/Charts.tsx:172-193 | ${…} a watt / about 1,100 times cheaper than in 1975 / new gas and coal plants / new solar / cheaper than new gas and coal / 1.04¢: the cheapest ever sold / record bid, sunny Saudi Arabia, 2021 | data label | KEEP | | | 007 · L95 |
| p4/Charts.tsx:197 | The price of solar electricity / The price of a solar panel / US cents per kilowatt-hour from a new power plant · linear / US dollars per watt of panel, adjusted for inflation · linear | title | KEEP | | | |
| p4/Charts.tsx:198-199 | Electricity from new plants: Lazard LCOE (v14, v15) … / Solar PV module prices: IRENA and Nemet (2009), via Our World in Data … | source line | KEEP | SIZE | | |
| p4/Charts.tsx:196 | PLACEHOLDER · exploded, rotating solar panel: glass, EVA, cells, EVA, backsheet, frame, junction box / Blender, Geoff's local session · docs/blender_prompts.md | placeholder | PH·KEEP | T1 SIZE | | An inset placeholder. The note is 17 px. |
| p4/Charts.tsx:230-257 | ${…} TW / 3 TW / passed 3 TW / early 2026 / about 1 TW, early 2022 / three times as much in four years / all the world's electricity, 2025 / 1 cell = 1% / solar: under a tenth / The world's solar fleet / installed capacity at each year's end · terawatts · linear | title + data label | KEEP | | | 008 · L95 |
| p4/Charts.tsx:258 | Capacity: IRENA; 2025–26 estimates (lighter, dashed): SolarPower Europe Global Market Outlook · electricity 2025: Ember Global Electricity Review (solar ≈ 8.6%) | source line | REWRITE | T12 | `Capacity: IRENA; 2025–26 estimates (lighter, dashed): SolarPower Europe, Global Market Outlook · electricity 2025: Ember, Global Electricity Review (solar 8.6%)` | |
| p4/shots.tsx:58 | PLACEHOLDER · robots installing solar panels on a utility-scale solar farm / Midjourney V9 still (Geoff), then 2.5D | placeholder | PH·KEEP | T1 | | 009 |
| p4/shots.tsx:59 | robots install solar / the amount built each year: more than tenfold by 2040 | label | KEEP | | | L95 |
| p4/shots.tsx:62 | solar: the largest source of electricity / nearly half, by 2040 | label | KEEP | | | 010 |
| p4/Grid.tsx:43-48, 141-153 | London … Kyiv / Central European Time / cities: demand / solar farms / wind farms / hydro and storage / AI forecast: cloud, / an hour ahead / power flowing (width = how much) / equal, every second | world-building + annotation | KEEP | | | 011 · L95 |
| p4/Grid.tsx:156 | Balancing the grid / Europe, one day · illustrative network | title | KEEP | | | |
| p4/Grid.tsx:157 | Map: Natural Earth · demand texture: NASA night lights · network, solar farms and weather illustrative · flows: DC power-flow solution | source line | KEEP | SIZE | | |
| p4/shots.tsx:67 | sodium-ion batteries / sodium: about 2.4% of Earth's crust, extracted from salt | label | KEEP | | | 012 · L95 |
| p4/Charts.tsx:289-305 | 1 kg of battery cell / = 10 Wh / today's best / ~300 Wh / ~600 Wh, same cell / ${…}:00 / a full shift / ${…} hours / a humanoid robot, one charge / same battery weight | data label | REWRITE | T12 | `about 300 Wh` / `about 600 Wh, same cell` (others unchanged) | 013 · L95 |
| p4/Charts.tsx:308 | Energy packed into a kilogram / the same cell, twice the energy: twice the working hours | title | KEEP | | | |
| p4/Charts.tsx:310 | Best lithium-ion cells in mass production ≈ 250–300 Wh/kg (maker specs) · humanoid robots today ≈ 2–5 h a charge (maker specs) · ×2 by the mid-2030s: simulation | source line | REWRITE | T12 T8 | `Best lithium-ion cells in mass production: about 250–300 Wh/kg (makers' published specifications) · humanoid robots today: about 2–5 h a charge (makers' specifications) · ×2 by the mid-2030s: simulation` | |
| p4/shots.tsx:72 | electric long-haul trucks / today: a Volvo FH Electric on the A16, Rotterdam | label | KEEP | | | 013t |
| p4/shots.tsx:74 | PLACEHOLDER · a humanoid robot working a full shift in a factory or warehouse (Agility Digit, Figure, Apptronik Apollo) — footage to come / real footage slot | placeholder | PH·REWRITE | T2 T1 | `a humanoid robot working a full shift in a factory or warehouse (Agility Digit, Figure, Apptronik Apollo) · footage to come` | 013r. This is the only em dash in the film's on-screen text. |
| p4/shots.tsx:75 | and robots that work a full shift | label | REWRITE | | `robots that work a full shift` | A label should not start mid-sentence with "and". |
| p4/SunPeople.tsx:26-34 | the sunniest land / where people live / Sunlight / Sunlight, and people / yearly sunshine on flat ground / night lights, where people live, over the sunlight map / less sun / more sun | title + annotation | KEEP | | | 014 · L97 |
| p4/SunPeople.tsx:35 | Global Solar Atlas 2.0, World Bank / ESMAP / Solargis (CC BY 4.0), re-projected and recoloured · lights: NASA Black Marble | source line | KEEP | | | |
| p4/Charts.tsx:331-344 | the Sun / the Earth / million km · linear · the Earth and the Sun are not to scale / ${…} million km / power lines to add or replace by 2040 / more than halfway to the Sun / + every power line that exists now / 160 million km: past the Sun | data label | REWRITE (line 337 only) | | `million km · linear · distances to scale, Earth and Sun sizes not` | 015 · L97. The subtitle "lengths to scale" and "not to scale" read as a contradiction. |
| p4/Charts.tsx:349 | Power lines / lengths to scale · the Earth to the Sun | title | KEEP | | | |
| p4/Charts.tsx:350 | IEA, Electricity Grids and Secure Energy Transitions (2023): ~80 million km added or refurbished by 2040, equal to the existing grid · Earth–Sun 149.6 million km | source line | REWRITE | T12 | `IEA, Electricity Grids and Secure Energy Transitions (2023): about 80 million km added or refurbished by 2040, equal to the existing grid · Earth–Sun 149.6 million km` | |
| p4/Grid.tsx:175-289 | Albuquerque … / ARIZONA / NEW MEXICO / MEXICO / SunZia, about 880 km / the review: days · simulation / SunZia: proposed 2006, built from 2023 · 17 years / ENVIRONMENTAL IMPACT STATEMENT / Transmission line, Section 4.2 / page ${…} / day ${…} / 60 routes weighed · one chosen / A new power line / SunZia, New Mexico to Arizona · terrain from SRTM | world-building + title | KEEP | | | 016 · L97 |
| p4/Grid.tsx:291 | Terrain: SRTM (AWS Terrain Tiles) · SunZia: proposed 2006 (BLM), construction 2023 · candidate routes: least-cost paths over the real slopes · AI survey: simulation | source line | REWRITE | SIM | `Terrain: SRTM (AWS Terrain Tiles) · SunZia: proposed 2006 (BLM), construction 2023 · candidate routes: least-cost paths over the real slopes · AI survey: illustrative` | This is an illustration, not simulation output (systemic item 3). |
| p4/shots.tsx:83-84 | PLACEHOLDER · a giant custom-built power transformer on a heavy-haul trailer … / large power transformers: years to deliver / each one custom-built | placeholder + label | PH·KEEP | T1 | | 017 |
| p4/shots.tsx:86-87 | PLACEHOLDER · solid-state transformers: power-electronics modules … / solid-state transformers / power electronics, made on ordinary assembly lines · from around 2030 | placeholder + label | PH·KEEP | T1 | | 018 |
| p4/shots.tsx:89-90 | PLACEHOLDER · robots stringing high-voltage lines: … / robots string the lines | placeholder + label | PH·KEEP | T1 | | 019 |
| p4/Grid.tsx:304-356 | USA · Mexico / Changji–Guquan, 1,100 kV, 3,300 km / Raigarh–Pugalur, India / DC links in service today / continental supergrids · simulation / Continental supergrids / Europe and Asia | data label + title | KEEP | | | 020 · L97 |
| p4/Grid.tsx:357 | Map: Natural Earth · in service: European interconnectors, China's and India's ultra-high-voltage DC lines · endpoints approximate · dashed: illustrative routes | source line | KEEP | SIZE | | |
| p4/Chip.tsx:50-54 | computing power in the world, end of 2040 / 4,500 / as much as today / simulation · typical run that went well: ×4,556 (start of 2027 to end of 2040) | data label | REWRITE (54) | | `simulation · typical run that goes well: ×4,556, start of 2027 to end of 2040` | 021 Times · L99 |
| p4/Chip.tsx:57 | Simulation (wargame v5, Pact), run 4316, computing in H100-equivalents · not a forecast | source line | REWRITE | T14 | `Simulation, typical run that goes well · computing in H100-equivalents · not a forecast` | The Times source tag, updated after the brief, is checked here. |
| p4/Chip.tsx:78-432 | blocks placed by AI / one chip, seen from above / copper through-silicon vias: wiring straight down the stack / 12 memory chips / each about 45 µm thick / logic chip / coolant channels / in development / 1 mm / up the stack / 1 cm across a circuit board / ten times as far: along the board, / copper traces: dimmed / glass fibre ribbon, laser light / bends no tighter than the fibre allows / optical engine / light in glass / laser pulses: each one a bit / far less energy wasted / electrons in metal / copper: the push becomes heat (thermal image) / numbers in, as light / results out / grating couplers / interferometers · gold: heaters that set each one / rings · detectors / where two beams meet they interfere: a multiply and an add, done by the light itself | annotation | KEEP | | | 022 · L99 |
| p4/Chip.tsx:201 | off the screen → | annotation | KEEP | T12 | | The arrow points to something off frame, which is a legitimate use. |
| p4/Chip.tsx:446-449 | Chips, designed with AI / Chips, stacked / a cross-section, drawn to scale from published dimensions / Between chips / drawn visible: real links use infrared light, about 1.3 µm / Arithmetic, optically / early 2030s · illustrative | title | KEEP | | | |
| p4/Chip.tsx:450, 452-453 | AI-assisted chip placement: Mirhoseini et al., Nature 2021 (method debated) · … / Co-packaged optics: … / Photonic AI processor: Ahmed et al., Nature 2025 · … | source line | KEEP | SIZE | | |
| p4/Chip.tsx:451 | High-bandwidth memory: 12 memory chips on a logic chip, joined by through-silicon vias; JEDEC HBM3 stack ≤ 720 µm · cooling between layers: prototypes · drawn, not a micrograph | source line | REWRITE | CLIP SIZE | `High-bandwidth memory: 12 memory chips on a logic chip, joined by through-silicon vias · JEDEC HBM3 stack ≤ 720 µm · cooling between layers: prototypes · drawing` | At 181 characters × 10.2 px from x 110, the line ends at x ≈ 1956, so the last 4 characters are clipped. The rewrite is 167 characters (ends at x ≈ 1813). |
| p4/Charts.tsx:384-396 | each disc: 1 TW, about China's whole power system today / AI's electricity ×${…} / computing ×${…} · 1 dot = all of today's / about ${…} times more computing per watt / better design, and photonics | data label | KEEP | | | 024 · L99 |
| p4/Charts.tsx:398 | How it fits | title | REWRITE | T3 | `Computing per watt, 2027 to 2040` | Vague. |
| p4/Charts.tsx:398 | AI's share of the world's power, and the computing it runs · start of 2027 to end of 2040 | subtitle | KEEP | | | |
| p4/Charts.tsx:400 | Simulation (Pact) · typical run that went well · not a forecast · computing ×${…} (H100-equivalents) · AI power ${…} → ${…} TW (×${…}) | source line | REWRITE | T14 T12 | `Simulation, typical run that goes well · not a forecast · computing ×${…} (H100-equivalents) · AI power from ${…} to ${…} TW (×${…})` | |
| p4/Compute.tsx:57-61 | today's chips: every erased bit leaves as heat / run backwards: the energy comes back / a reversible chip: computes without erasing / cool: heat avoided, energy recovered / The reversible computer / after 2040 · speculative · illustrative · heat shown as a thermal image | title + annotation | KEEP | | | 025 · L99 |
| p4/Compute.tsx:62 | Landauer's limit: erasing a bit costs at least kT·ln2 of heat; reversible logic avoids erasure (Landauer 1961; Bennett 1973) · drawing illustrative | source line | KEEP | | | |
| p4/shots.tsx:103 | fusion experiments today / the National Ignition Facility, Livermore, California | label | KEEP | | | 026a · L101 |
| p4/shots.tsx:108 | lithium / a soft metal, kept under oil: it reacts with air and water | label | KEEP | | | 027 |
| p4/Fusion.tsx:35-40 | million °C · linear / plasma in a tokamak: ~150 / the Sun's core: ~15 / ×10 | data label | REWRITE | T12 | `plasma in a tokamak: about 150` / `the Sun's core: about 15` | 028 · L101 |
| p4/Fusion.tsx:42 | ${…} · Sun's core ≈ 15 million °C (NASA) · tokamak plasmas ≈ 150 million °C (ITER Organization) | source line | REWRITE | T12 | `${…} · Sun's core: about 15 million °C (NASA) · tokamak plasmas: about 150 million °C (ITER Organization)` | |
| p4/Fusion.tsx:52, 134-144 | negative triangularity / two droplets / sensors in / coil currents out / a learned controller / sets the coil currents 10,000 times a second / plasma shape: ${…} / designs the magnets, / the wall materials / and the control systems / AI already steers plasma / a tokamak, cut away · the shapes held on TCV, Lausanne | annotation + title | KEEP | | | 029. Line 142 sits at y 880 (BAND edge). Lift the three-line stack by about 30 px. |
| p4/Fusion.tsx:146 | Degrave et al., Nature 602, 414–419 (2022): one learned controller (EPFL, DeepMind) held these plasma shapes on the TCV tokamak · drawing after ITER/JET-class machines | source line | KEEP | SIZE | | |
| p4/Charts.tsx:418-447 | 10${…} / T-3 … W7-X / Q = 10 / Q = 1 · breakeven / Q = 0.1 | data label | KEEP | | | 030 · L101 |
| p4/Charts.tsx:464-465 | temperature at the centre · keV (10 keV ≈ 116 million °C) · log scale / density × temperature × confinement time (m⁻³ keV s) · log scale | axis | KEEP | | | Log axes here are Geoff's documented one-off exception (STATUS, 11 Dec). |
| p4/Charts.tsx:478-483 | early 2030s: Q > 10 / Q: fusion power out / ÷ power used to heat / the plasma / a record, measured / laser fusion (NIF) passed / gain 1 in 2022 on its own / measure: not on this chart | annotation | KEEP | | | |
| p4/Charts.tsx:484 | settles the physics | annotation | CUT | ECHO T3 | | L101 word for word, as an announcement. |
| p4/Charts.tsx:486 | Fusion gain / magnetic confinement · every dot a measured record | title | KEEP | | | |
| p4/Charts.tsx:488 | Records and Q contours: Wurzel & Hsu, Phys. Plasmas 29, 062103 (2022); peaked profiles, low impurities · early-2030s point: simulation | source line | KEEP | | | |
| p4/shots.tsx:117 + supplied.ts:19 | first fusion power plants under construction by 2040 / feeding the grid in the 2040s / ITER, Saint-Paul-lès-Durance, France: a vacuum-vessel sector lowered into the tokamak pit · time-lapse | label + caption | KEEP | | | 031. The caption names the site, which is useful. |

### Part Five (P5: L103-L119)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/HeatFrames.tsx:18, 31 | Part Five / The Hands / the simulated run that goes well · 2030–2040 | card | KEEP | | | P5-001 · L103 |
| p5/Review5.tsx:32 | physical work: still mostly people | label | KEEP | | | P5-002 · L105 |
| p5/Code.tsx:60-76 | ${…} yr / A better factory, designed / one afternoon, by a superintelligence / Before anyone breaks ground / average time for a US environmental impact statement · linear time axis / an afternoon · 4 hours / the afternoon / ground breaks · 4.5 years | title + data label | KEEP | | | P5-003 · L105 |
| p5/Code.tsx:79 | US Council on Environmental Quality, 'Environmental Impact Statement Timelines (2010-2018)', 2020: 4.5 years on average … | source line | REWRITE | RANGE | `US Council on Environmental Quality, 'Environmental Impact Statement Timelines (2010–2018)', 2020: 4.5 years on average from notice of intent to record of decision; litigation can add years` | |
| p5/Review5.tsx:71-74 | Jebel Ali port / deepwater container terminals / Jebel Ali Free Zone, Dubai / factories and warehouses behind the port / special economic zones / today: Jebel Ali, Dubai | annotation | KEEP | | | P5-004 · L105 |
| p5/Review5.tsx:80 | PLACEHOLDER · satellite view of a vast new special economic zone at a deepwater port … / P5-004b · Midjourney V9 still to come · docs/midjourney_prompts.md | placeholder | PH·KEEP | T1 | | P5-004b |
| p5/Review5.tsx:81 | rules settled in advance · in this version / approvals in weeks · in this version / its own power · in this version | annotation | REWRITE | T11 | `rules settled in advance` / `approvals in weeks` / `its own power`, with a single `in this version` under the group in place of three | P5-004 · L105 |
| p5/Review5.tsx:88-92 | more factories / a factory cell makes a copy of itself / early 2030s, in this version / it builds the machines / installs them / tests them / starts production | annotation | KEEP | | | P5-005 · L107 |
| p5/Footage.tsx:19 | people set the goals and check the work | label | CUT | ECHO |  | P5-006 · L107 |
| p5/Review5.tsx:153-158 | people's physical work / ${…} trillion hours a year / 1 hall = 50 billion hours of physical work a year / roughly doubling every year / ${…} · ${…} trillion hours a year / … % of people's / ${…} halls | data label | KEEP | SIM | | P5-007 · L107. No SIMULATION tag on simulated values (systemic item 3). |
| p5/Review5.tsx:156 | Machine capacity in the zones / physical work machines can do · simulation, in this version | title | REWRITE | ERR | `Machine capacity for physical work` / `world total; the zones lead · simulation, in this version` | The caption says the data is the world total ("world; the zones lead"). The title says "in the zones". |
| p5/Review5.tsx:160 | Simulation (Pact) · typical run that went well · not a forecast · robots' physical work, 1 Jan of each year (world; the zones lead) | source line | REWRITE | T14 | `Simulation, typical run that goes well · not a forecast · robots' physical work, 1 Jan of each year (world; the zones lead)` | |
| p5/Review5.tsx:206-209 | next one in ${…} s / 2031 · about 1 million a year / one robot off the line every ${…} seconds / 2038 · nearly 500 million a year / ${…} every second · about 5 × the cars and trucks the world builds a year | data label | KEEP | SIM | | P5-008 · L107. Untagged simulation values. |
| p5/Review5.tsx:207 | Humanoid robots built / production lines, seen from the side · simulation, in this version | title | REWRITE | ERR | `Robots built a year` / `production lines, seen from the side · simulation, in this version` | The caption says "all types". L107 says "Humanoid robot production". Either the data or the title is wrong; check `tools/data` for a humanoid series. |
| p5/Review5.tsx:210 | Simulation (Pact), typical good run · robots built a year, all types (${…} M in 2038) · cars and trucks: about 90 M a year (OICA, 2024) | source line | REWRITE | T14 | `Simulation, typical run that goes well · robots built a year, all types (${…} million in 2038) · cars and trucks: about 90 million a year (OICA, 2024)` | |
| p5/Footage.tsx:27-28 | 30 to 50 % cheaper to build / mid-2030s, in this version / renting or owning | label | REWRITE | | `30 to 50% cheaper to build` | P5-009 · L107. The film writes % without a space everywhere else. |
| p5/Footage.tsx:29 | 30-50 %: this film's scenario (McKinsey 2019 puts modular savings at up to 20 % today) | source line | REWRITE | RANGE T8 | `30–50%: this film's scenario (McKinsey, "<report title>", 2019, puts modular savings at up to 20% today)` | |
| p5/Review5.tsx:233-234 | thinking · late 2028 / physical · around 2040 | annotation | REWRITE (233) | ERR | `thinking · 2028` | P5-010 · L109. A copy of the Gap Ruler, with the same stale year. |
| p5/Review5.tsx:236 | hard years for people who work for a living | annotation | CUT | ECHO |  | P5-010 · L109 |
| p5/Footage.tsx:34, 44 | office work / wages under pressure | label | REWRITE |  | `wages under pressure` (cut `office work`) | P5-011/012. The footage shows the office. |
| p5/Review5.tsx:244 | the Pact at home, tested / the dividend and the job guarantee / growing as fast as the jobs disappear | annotation | CUT | ECHO |  | P5-013 · L109. Three lines that restate the narration. |
| p5/Footage.tsx:50-57 | heavy industry / steel: 7 to 9 % of the world's CO₂ / coal strips the oxygen from iron ore | label | REWRITE (56) | | `steel: 7 to 9% of the world's CO₂` | P5-014/015 · L111 |
| p5/Code.tsx:127-135 | molten iron ore / iron oxide in an oxide electrolyte, ~1,600 °C / electricity in / oxygen out / liquid iron / today: pilot cells only / mid-2030s, in this version: industrial scale / Molten oxide electrolysis / steel without coal · cutaway, not to scale | title + annotation | REWRITE (127) | T12 | `iron oxide in an oxide electrolyte, about 1,600 °C` | P5-016 |
| p5/Code.tsx:136 | Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497, 353-356 (2013); pilot cells by Boston Metal, Woburn, Massachusetts | source line | REWRITE | RANGE | `Molten oxide electrolysis: Allanore, Yin and Sadoway, Nature 497, 353–356 (2013); pilot cells by Boston Metal, Woburn, Massachusetts` | |
| p5/Footage.tsx:62 | cement without fossil-fired kilns / in this version | label | KEEP | | | P5-016b |
| p5/Plants.tsx:93-129 | Dec 2026 · today / The world's steel and cement plants / each a real plant, sized by capacity · ■ steel ● cement kilns · ember: fossil-fired · cool: new, cleaner processes / steel · 7–9 % of the world's CO₂ / cement · about 8 % / share of the world's heavy industry on new processes / today, measured: near zero / % · simulation / more than a third / start of 2040 / runs that went well: | title + data label | REWRITE (100, 108-109) | T12 T14 | `each a real plant, sized by capacity` (draw the shape key as small swatches beside the words "steel" and "cement kilns"; colour the words instead of naming the colours) / `steel · 7–9% of the world's CO₂` / `cement · about 8%` | P5-017 · L111. Colour words and glyphs are being used as a legend. |
| p5/Plants.tsx:101-102 | Plants: Spatial Finance Initiative GeoAsset (cement: Tkachenko et al. 2023, CC0; …) · CO₂ shares: worldsteel, IEA; Chatham House 2018 · today: IEA tracking · which plants turn: illustrative | source line | KEEP | | | |
| p5/Code.tsx:147-152 | PLACEHOLDER · a modular chemical plant: standard process units … / P5-018 · Midjourney V9 still to come … / standard units, built in a factory / reconfigured in days / a nerve agent / a fertiliser | placeholder + label | PH·KEEP | T1 | | P5-018 · L111 |
| p5/Footage.tsx:68-69 | about 2 billion people / without safely managed drinking water / 2.1 billion: WHO/UNICEF Joint Monitoring Programme, 2025 | label + source | KEEP | | | P5-019 · L113 |
| p5/Charts.tsx:21-38 | best plants today / under 40 ¢ · Hassyan, Dubai: 36.5 ¢ / many others today / more than $1 / mid-2030s, this version / about 20 ¢ / $0 / $1.00 / affordable for any coastal city | data label | REWRITE | ECHO | keep the data labels, and cut `affordable for any coastal city` | P5-020 · L113. A claim, not data. |
| p5/Charts.tsx:40-41 | Turning seawater into fresh water / cost, US$ per cubic metre · measured dark · this film's scenario light / Hassyan IWP, Dubai (DEWA, 2023 award): $0.365/m³ · … World Bank, 'The Role of Desalination in an Increasingly Water-Scarce World', 2019 · mid-2030s: scenario | title + source | KEEP | | | |
| p5/Footage.tsx:74-75 | southern Spain / about 60 ¢ a cubic metre / desalinated water for farms, Almería | label | KEEP | | | P5-021 |
| p5/Footage.tsx:76 | 60 ¢: about €0.45-0.53/m³ (University of Almería; Carboneras plant) | source line | REWRITE | RANGE | `60 ¢: about €0.45–0.53/m³ (University of Almería; Carboneras plant)` | |
| p5/Footage.tsx:79 | North Africa to the Gulf / bare sand today, in this version lined with greenhouses | label | KEEP | | | |
| p5/Footage.tsx:85-90 + supplied.ts:10,14 | high-speed rail / thousands of kilometres a year, laid by robots (in this version) / robotic shipyards / cargo ships on small reactors / in this version / Long welded rails come down off the rail train onto new sleepers, high-speed line track-laying / A ship's bow block lowered into a building dock | label + caption | KEEP (labels) / CUT (supplied.ts captions) | | | P5-022 · L115. The two supplied captions only describe the picture. |
| p5/Review5.tsx:250 | stripped down to their materials, by machines | label | KEEP | | | P5-023a |
| p5/Charts.tsx:69-75 | 1 tonne / every four tonnes of critical minerals the world uses / one recycled / three newly mined / Critical minerals, late 2030s / in this version · 1 block = 1 tonne used | title + data label | KEEP | | | P5-023b · L115 |
| p5/Charts.tsx:76 | This film's scenario (late 2030s), not a measured share · lithium, nickel, cobalt, copper, rare earths · compare IEA Global Critical Minerals Outlook 2024, recycling cases | source line | KEEP | | | |
| p5/Footage.tsx:99-104 + supplied.ts:18 | precision fermentation / microbes make specific proteins and fats / tanks like the ones that brew beer / dairy proteins, egg whites, fats / no animal involved / Stainless fermentation tanks in a brewery | label + caption | KEEP (labels) / CUT (supplied.ts:18) | | | P5-024 · L117 |
| p5/Footage.tsx:108 | meat grown from animal cells / at the price of farmed meat, late 2030s (in this version) | label | KEEP | | | P5-025a |
| p5/Footage.tsx:117 | factory farming / a cattle feedlot, Wakanui, New Zealand | label | KEEP | | | P5-025f feedlot (added after the brief) · L117. The label names the place the footage shows, which is useful. The credit is in the description only. |
| p5/Charts.tsx:98-101 | ≈ 80 billion land animals slaughtered for meat a year / 1 dot = 1 billion animals · most of them chickens, most raised in factory farms / Farmed land animals / measured, 2022 | data label + title | REWRITE (98) | T12 | `about 80 billion land animals slaughtered for meat a year` | P5-025b |
| p5/Charts.tsx:102 | FAO, FAOSTAT livestock primary, 2022 (≈ 76 billion chickens) · factory-farm share: Sentience Institute, global estimates | source line | REWRITE | T12 T8 | `FAO, FAOSTAT livestock primary, 2022 (about 76 billion chickens) · factory-farm share: Sentience Institute, "<title>", <year>` | |
| p5/Footage.tsx:123-124 | water for each plant / about 30 % less water / agriculture, in this version | label | REWRITE (124) | | `about 30% less water` | P5-026 |
| p5/Footage.tsx:130-135 | Artemis II · April 2026 / four astronauts around the Moon / the first crewed flight there since 1972 | label | KEEP | | | P5-027 · L119 |
| p5/Code.tsx:165-167 | the south pole / NASA: a permanent base, 2036 / plan · near the pole / China, ILRS first version: 2035 / aim · near the pole | data label | KEEP | | | P5-028 |
| p5/Code.tsx:169 | NASA Moon Base plans; CNSA statement on the ILRS | source line | REWRITE | T8 | `NASA, "<plan document>", <year>; CNSA, "<ILRS statement>", <year>` | Names no documents. |
| p5/Charts.tsx:125-133 | free space / Earth · 62.6 MJ per kg / Moon · 2.8 MJ per kg / about 1/22 of Earth's / Lifting a tonne off the surface / energy to escape each body's gravity, per kilogram · depths to scale | data label + title | KEEP | | | P5-029 · L119. v²/2 checks out. |
| p5/Charts.tsx:131 | the Moon's well is about 4.5 % as deep | annotation | CUT | | | The same fact as "about 1/22 of Earth's", one line above. |
| p5/Charts.tsx:134 | Escape energy = v²/2: Earth 11.19 km/s → 62.6 MJ/kg; Moon 2.38 km/s → 2.8 MJ/kg (NASA planetary fact sheets) · reaching orbit takes less from either, in about the same ratio | source line | REWRITE | T12 | `Escape energy = v²/2: Earth 11.19 km/s gives 62.6 MJ/kg; Moon 2.38 km/s gives 2.8 MJ/kg (NASA planetary fact sheets) · reaching orbit takes less from either, in about the same ratio` | |
| p5/Footage.tsx:139 | oxygen and iron from lunar soil | label | KEEP | | | P5-030a |
| p5/Code.tsx:178-180 | PLACEHOLDER · an electromagnetic launcher on the Moon … / P5-030b · … / electromagnetic launcher / no rockets: the Moon has no air to slow a payload / shielding, structure and fuel | placeholder + label | PH·KEEP | T1 | | P5-030b |
| p5/Code.tsx:214-216 | PLACEHOLDER · a reusable orbital tug docked at a propellant depot … / P5-031 · … / a tug refuels at a depot / cargo, orbit to orbit | placeholder + label | PH·KEEP | T1 | | P5-031 |
| p5/Debris.tsx:78-84 | robots capture the big pieces / a servicer grabs a spent rocket stage · drawn, illustrative / ground-based lasers nudge small ones down / to burn up in the atmosphere · NASA studied it in 2024 / decades of debris from earlier launches / Ground-laser debris removal: NASA OTPS study (Colvin & Locke, 2024) | annotation + source | KEEP | | | P5-032a. Add the study's title if space allows. |
| p5/Code.tsx:203-206 | demonstration satellite · 2040 / receiver on the ground / Caltech's MAPLE beamed power in orbit and detected it on Earth in 2023 | annotation | KEEP | | | P5-032 |

### Part Six (P6: L121-L133)

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| type/HeatFrames.tsx:18, 32 | Part Six / The Home / the simulated run that goes well · 2027–2040 | card | KEEP | | | P6-001 · L121 |
| p6/Card.tsx:46 | measured · surface temperature vs 1951-1980 | data label | REWRITE | RANGE | `measured · surface temperature vs 1951–1980` | P6-002 |
| p6/Card.tsx:57 | a planet in crisis | annotation | CUT | ECHO T3 | | L123's first words, written up as an announcement. The temperature map already shows it. |
| p6/Card.tsx:61, 63 | cooler / warmer / NASA GISS Surface Temperature Analysis (GISTEMP v4), via NASA Scientific Visualization Studio (5603) · smoothed, five-year means · grey: no data | data label + source | KEEP | | | |
| p6/Charts.tsx:129 | Carbon dioxide put into the air each year / world · billion tonnes of CO₂ · fossil fuels, industry and land use | title | KEEP | | | P6-003a · L123 |
| p6/Charts.tsx:132, 137 | billion tonnes · 2025 / 43 · 2025 | data label | KEEP | | | |
| p6/Charts.tsx:133 | more than ever before | annotation | CUT | ECHO | | The 43 at the top of the line already says it. |
| p6/Charts.tsx:156 | Global Carbon Budget 2025 (Friedlingstein et al., ESSD), via Our World in Data · CO₂ from fossil fuels, industry and land-use change · linear axis | source line | KEEP | | | |
| p6/Charts.tsx:200-210 | Global surface temperature / °C above 1850-1900 · measured, yearly / 1.5 °C / first calendar year above 1.5 / 1.53 °C here · 1.55 WMO · 1.60 Copernicus / 2026 · partial year / +${…} °C a decade · 1970-2010 / +${…} °C a decade · 2010-2025 / record heat | title + data label | REWRITE (ranges only) | RANGE | `°C above 1850–1900 · measured, yearly` / `+${…} °C a decade · 1970–2010` / `+${…} °C a decade · 2010–2025` | P6-004/005 · L123 |
| p6/Charts.tsx:214-215 | Hansen et al. 2025, "Global warming has accelerated" (Environment: Sci. & Policy for Sust. Dev.) · … / Met Office HadCRUT5, via Our World in Data · 2024: WMO …; Copernicus … · linear axis | source line | KEEP | | | |
| p6/Charts.tsx:142 | rises, then levels off | annotation | CUT | ECHO | | P6-003b · L123. The dashed line shows the shape. |
| p6/Charts.tsx:144-151 | (a third) of what we emit now / net · end of 2040 / today's 43, in ${…} / nearly 7 / removed a year / simulation, end 2040 | data label | KEEP | SIM | | There is no SIMULATION tag anywhere in P6 (systemic item 3). This row also covers the removal stage, P6-018 · L131. |
| p6/Charts.tsx:157 | Measured: Global Carbon Budget 2025 · dashed: this film's simulation (climate layer on the Pact run; not a forecast) · end of 2040: ${…} · linear axis | source line | REWRITE | T14 | `Measured: Global Carbon Budget 2025 · dashed: this film's simulation, typical run that goes well (not a forecast) · end of 2040: ${…}` | |
| p6/Heat.tsx:24 | 1-50 / 50-200 / 200-500 / 500+ | axis (legend) | REWRITE | RANGE | `1–50` / `50–200` / `200–500` / `500+` | P6-006 · L125 |
| p6/Heat.tsx:81-96 | Jan / Apr / Jul / Oct / Delhi through the year / expected hours a day beyond the limit · ${…} °C / Heat the body cannot sweat away / projection · hours a year beyond what an adult's body can cool · mean of 15 climate models / at 2.0 °C … / at 1.5 °C … / India · Pakistan · Bangladesh / 1.9 billion people (UN, 2024) / hours a year | title + data label | KEEP | | | |
| p6/Heat.tsx:100 | Kong et al. 2026 (Zenodo 19898481), 15 CMIP6 models, middle-aged adults · physiology: Vecellio et al. 2022 · population: UN WPP 2024 | source line | KEEP | | | |
| p6/Footage.tsx:21 | the Gulf Stream, carrying warm water north | label | KEEP | | | P6-008 · L125 |
| p6/Footage.tsx:22 | may already be weakening: early, disputed evidence | label | REWRITE | | `weakening: evidence early and disputed` | Shorter, and states the fact. |
| p6/Footage.tsx:23 | Surface currents from an ocean model · weakening: IPCC AR6, low confidence | source line | KEEP | | | |
| p6/Footage.tsx:52-54 | heat at the scale of a neighbourhood / cooling centres · illustrative / farmland: seasonal forecasts, months ahead | label | KEEP | | | P6-009 · L127 |
| p6/Footage.tsx:55 | NASA/JPL ECOSTRESS ground temperature, Delhi and towns to its north-west, night of 5 May 2022 (15-35 °C) · squares illustrative | source line | REWRITE | RANGE | `NASA/JPL ECOSTRESS ground temperature, Delhi and towns to its north-west, night of 5 May 2022 (15–35 °C) · squares illustrative` | |
| p6/Oae.tsx:78-94 | pH / Alkalinity added at the coast / the 2030s, as first trialled in Halifax Harbour and the Gulf of Maine · illustrative / a mild mineral (magnesium hydroxide) through an existing outfall / every release tracked: tracer dye, sensors, models / the water draws more CO₂ from the air / pH at the reef, rising back / shells and reefs build more easily | title + annotation | KEEP | | | P6-010 · L127 |
| p6/Footage.tsx:136 | PLACEHOLDER · coral bred to survive hotter water, grown in a nursery and replanted / (Midjourney / footage to come) | placeholder | PH·KEEP | T1 | | P6-011 |
| p6/Footage.tsx:73 | thinning a forest so it is less likely to burn | label | KEEP | | | P6-012. The Pixabay credit prop is not rendered. |
| p6/Footage.tsx:85 | existing large jets could reach the lower stratosphere toward the poles | label | KEEP | | | P6-013 · L129 |
| p6/Footage.tsx:86 | Contrails are ice, not aerosol · jets: Duffey et al. 2025, Earth's Future (≈ 13 km near 60° N/S) | source line | REWRITE | T12 | `Contrails are ice, not aerosol · jets: Duffey et al. 2025, Earth's Future (about 13 km near 60° N/S)` | The "not aerosol" is a correction of fact, not a reframe. Keep it. |
| p6/Footage.tsx:91 | a little sunlight sent back to space | label | KEEP | | | P6-013b |
| p6/Footage.tsx:103 | Mount Pinatubo, Philippines · 12 June 1991 | caption | KEEP | | | P6-014. Check that the footage date is right: the climactic eruption was on 15 June, and 12 June was the first large blast. |
| p6/Footage.tsx:104 | about 15 million tonnes of sulfur dioxide, into the stratosphere | label | REWRITE | | `about 15 million tonnes of sulfur dioxide into the stratosphere` | The comma is stray. |
| p6/Haze.tsx:79-89 | Pinatubo's haze circles the globe / sulfur dioxide became droplets of sulfuric acid, high in the stratosphere / Pinatubo / June-July 1991 / August-September 1991 / haze measured by satellite / 20-25 km up / the droplets send sunlight back / the ash fell out within days / about half a degree cooler / global average, 1992 | title + data label | REWRITE (ranges only) | RANGE | `June–July 1991` / `August–September 1991` / `20–25 km up` | P6-015 · L129 |
| p6/Haze.tsx:90 | Aerosol: NASA SAGE II, 1020 nm optical depth (NASA Earth Observatory), redrawn · SO₂: Bluth et al. 1992 · cooling: Hansen et al. 1992; USGS Fact Sheet 113-97 | source line | KEEP | | | |
| p6/Code.tsx:123 | Holding the temperature while emissions fall / global surface temperature, °C above 1850-1900 · this film's simulation | title | REWRITE | RANGE SIM | `Holding the temperature while emissions fall` / `global surface temperature, °C above 1850–1900 · this film's simulation` | P6-016 · L129. Untagged simulation chart. |
| p6/Code.tsx:94, 127-136 | Dec 2026 · today / without the releases / the warming they hold back / releases from 2035, full scale by 2038 / side effects mapped: rainfall · ozone layer / later: scaled down step by step as CO₂ falls / release level · illustrative, after the peak / removals, growing / net CO₂ emissions | data label + annotation | KEEP | | | |
| p6/Code.tsx:126 | heat stops getting worse | annotation | CUT | ECHO | | L129 word for word. This chart carries 11 labels; it is the busiest in P6. |
| p6/Code.tsx:131-132 | every release monitored / the particles fall out within a year or two | annotation | CUT | ECHO | | Both are spoken in L129 and add nothing to the curve. |
| p6/Code.tsx:138 | Measured: HadCRUT5 · dashed: this film's simulation (two-box energy balance on its emissions; releases hold the warming flat at full scale; not a forecast) | source line | KEEP | | | |
| p6/Code.tsx:148-192 | the nine Pact items / INTERNATIONAL · keeps the takeoff under control / planetary cooling, run jointly / DOMESTIC · shares what the takeoff produces / The Pact / this film's proposal | card | KEEP | | | P6-017 · L129 |
| p6/Code.tsx:181-182 | no single country sets the temperature / or can switch it off | annotation | CUT | ECHO | | L129 word for word. "planetary cooling, run jointly" already carries it. |
| p6/Footage.tsx:189-190 | long walls of fans pulling CO₂ out of the air / Direct air capture as built at Hellisheiði, Iceland (drawn) | label + caption | KEEP | | | P6-019 |
| p6/Weathering.tsx:28, 97-101 | Ca²⁺ / Mg²⁺ / HCO₃⁻ / a thin slice under the microscope (crossed polarisers) / rain + carbon dioxide: a weak acid / basalt: dark volcanic rock, rich in calcium and magnesium / where acid water touches a crystal, the rock dissolves | annotation | KEEP | | | P6-020 · L131 |
| p6/Weathering.tsx:102 | Water film and ions drawn in code | source line | REWRITE | T14 | `water film and ions: illustration` | |
| p6/Weathering.tsx:116-117 | carried down rivers to the sea / locked away for tens of thousands of years | annotation | KEEP | | | P6-021 |
| p6/Weathering.tsx:142, 144-145 | a basalt boulder / the rain reaches only its outer skin / a 1 m boulder: 6 m² of surface | annotation | KEEP | | | P6-022a |
| p6/Weathering.tsx:143 | natural weathering is slow | annotation | CUT | ECHO | | |
| p6/Weathering.tsx:167-170 | the same 1 m³ of rock, crushed / ${…} of surface for the rain / 6 hectares: about 8 football pitches | data label | KEEP | | | P6-022b. 0.1 mm grains give 6 ha, which checks out. |
| p6/Weathering.tsx:181 | Surface of 1 m³ cut into cubes of side d: 6 m² × (1 m ÷ d) · flour: grains of 0.1 mm, as assumed by Beerling et al. 2020 (Nature) | source line | KEEP | | | |
| p6/Weathering.tsx:226, 235-237 | 500 m / spread on farmland with ordinary farm spreaders / the same boulder, ground and spread: 6 hectares / 245 m × 245 m, drawn to scale | data label | KEEP | | | P6-023. 245² = 60,025 m², which checks out. |
| p6/Weathering.tsx:238-239 | it reacts within a few years / and the crops get the minerals | annotation | CUT | ECHO | | L131 word for word. |
| p6/Weathering.tsx:240 | Farmland beside Calcite quarry, Rogers City, Michigan, from the ISS, May 2006 (NASA ISS013-E-14843) · square to scale, ≈ 6 m per pixel | source line | REWRITE | T12 | `Farmland beside Calcite quarry, Rogers City, Michigan, from the ISS, May 2006 (NASA ISS013-E-14843) · square to scale, about 6 m per pixel` | |
| p6/Charts.tsx:294-316 | Dec 2026 · today / measured here / Carbon dioxide over Mauna Loa / parts per million · measured at this observatory since 1958 / peak ${…} · simulation / then starts to fall / 350 · late 1980s | title + data label | KEEP | SIM | | P6-024 · L133. Untagged simulation peak. |
| p6/Charts.tsx:317 | far harder | annotation | CUT | ECHO T3 | | |
| p6/Charts.tsx:318 | CO2: NOAA GML monthly means Mar 1958-Oct 2026 (hairline), seasonally adjusted (bold) · dashed: this film's simulation (Pact, typical good run; not a forecast) joined to the measured trend, peak ${…} ppm in ${…} | source line | REWRITE | RANGE T14 | `CO₂: NOAA GML monthly means, Mar 1958 to Oct 2026 (hairline), seasonally adjusted (bold) · dashed: this film's simulation, typical run that goes well (not a forecast), joined to the measured trend; peak ${…} ppm in ${…}` | |
| p6/Weathering.tsx:304, 316-317 | grinding and spreading rock / 2140 · 100 years / 2290 · 250 years / year | data label | KEEP | | | P6-025 · L133 |
| p6/Weathering.tsx:321-323 | one year's rock: 20 billion tonnes / spread at 40 t per hectare, it covers 5 million km²: about a third of the world's cropland / and again every year, for 100 to 250 years | data label | KEEP | | | 20 bn t ÷ 40 t/ha = 5 million km², which checks out. |
| p6/Weathering.tsx:324 | NASA Blue Marble · 20 billion t ÷ 40 t/ha = 5 million km² (field brief central estimate) · world cropland 1,573 million ha (FAO) · years: the film's estimate, linear axis | source line | REWRITE | T14 | `NASA Blue Marble · 20 billion t ÷ 40 t/ha = 5 million km² (central estimate) · world cropland 1,573 million ha (FAO) · years: the film's estimate` | "Field brief" is a production term. |
| p6/Weathering.tsx:325 | A hauler tipping crushed basalt in a quarry · supplied footage | caption | CUT | | | After `onScreen()` only the description of the picture is left. |
| p6/Weathering.tsx:333-367 | sand, gravel, crushed rock, limestone, clay / metal ores / billion tonnes a year · linear / 250 years: 16 / 100 years: 80 / all the mining humanity does today / ≈ 66 billion t a year / rock to bring CO₂ back to 350 / 16 to 80 billion t a year | data label | REWRITE (365) | T12 | `about 66 billion t a year` | P6-026a · L133 |
| p6/Weathering.tsx:368 | Mining: UNEP IRP Global Resources Outlook 2024 (2020) + coal, IEA 2025 · rock: film estimate (1,200-1,600 Gt CO₂ at 0.2-0.3 t CO₂ per t rock, over 100-250 years) | source line | REWRITE | RANGE | `Mining: UNEP IRP Global Resources Outlook 2024 (2020) + coal, IEA 2025 · rock: film estimate (1,200–1,600 Gt CO₂ at 0.2–0.3 t CO₂ per t rock, over 100–250 years)` | The arithmetic checks out: 16-80 billion t a year. |
| p6/Weathering.tsx:376-384 | PLACEHOLDER · P6-026b · the future operation (generated still, waiting for Geoff's yes on the reality brief) / a basalt quarry worked by driverless haul trucks / … / docs/field_design.md §3b · docs/footage_requests_p6.md (real-footage fallback listed) | placeholder | PH·REWRITE | T1 T14 | `PLACEHOLDER · P6-026b · the future operation (still to come)` | P6-026b. Geoff ruled that "generated still" never appears on screen, even on a placeholder. |

### Part Seven (P7: L135-L147) and the Haldane card

| file:line | current text | role | verdict | tells | proposed text | note |
|---|---|---|---|---|---|---|
| p7/Card.tsx:49-51 | Part Seven / The Ending | card | KEEP | | | P7-001. Silent card (the script has no card line). |
| p7/Card.tsx:52 (HeatFrames.tsx:33) | the runs that go badly, and the one that goes well · 2027–2040 | card subtitle | KEEP | | | |
| p7/Card.tsx:39 | thinking · late 2028 | annotation | REWRITE | ERR | `thinking · 2028` | The same stale year as the shared ruler. Move the bar start to 2028.2. |
| p7/Card.tsx:40 | physical · around 2040 | annotation | KEEP | | | |
| p7/Failures.tsx:169-184 | the takeoff / the slower failures / over years / The runs that went badly / ${…} of 10,000 simulated futures · each thread ends where that run first went badly | title + annotation | KEEP | SIM | | P7-002 · L135. A simulation chart with no SIMULATION tag. |
| p7/Failures.tsx:186 | Simulation (wargame v5), Pact arm, judged to 2040: the ${…} runs that went badly, … · not a forecast | source line | REWRITE | T14 | `Simulation, the Pact's policies, judged to 2040: the ${…} runs that went badly, each to its first failure (cool: loss of control, ${…}; warm: war, nuclear use, power seizure, misuse) · takeoff: 1 year before to 3 after each run's own superintelligence; ${…} (${…}%) failed inside it · not a forecast` | Drops "wargame v5" and "arm". |
| p7/Footage.tsx:15 | natural gas power plants built for the race keep running | label | REWRITE | ECHO | `gas plants built for the race keep running` | P7-003 · L135. Shorter. |
| p7/Footage.tsx:16 | the climate share of computing, never paid | label | CUT | ECHO | | Not shown in the picture, and spoken in the same sentence. |
| p7/Footage.tsx:17 | A natural-gas combined-cycle power plant (Wikimedia Commons, 'A view from a natural gas combined cycle power plant', CC BY-SA 4.0) | caption | CUT | CREDIT | | Move the credit to the description. The label already names the plant. |
| p7/Footage.tsx:27 | a modular chemical plant makes the wrong thing | label | KEEP | | | P7-005a |
| p7/Footage.tsx:28 | A process skid: … (Pixabay 2147446, Bru-nO) | caption | CUT | CREDIT | | `onScreen()` already drops the whole caption. Delete the prop. |
| p7/Footage.tsx:36 | the aerosol releases stop | label | REWRITE | | `the aerosol releases stop in a war` | P7-005b. Without "in a war", the label loses L135's point. |
| p7/Footage.tsx:37 | NASA ER-2 high-altitude aircraft on the apron, NASA Armstrong, Palmdale (AFRC2023-13906, public domain) | caption | REWRITE | CREDIT | `NASA ER-2 high-altitude aircraft, Palmdale` | |
| p7/Code.tsx:109-118, 202 | ports (Rotterdam … Valparaíso) / corporation A / B / C / the Moon | world-building | KEEP | | | P7-006 · L135 |
| p7/Code.tsx:200 | A few megacorporations / illustrative · three owners divide the build-out | title | KEEP | | | |
| p7/Code.tsx:205 | ■ zones at deepwater ports · ▪ robot fleets · ■ people: the largest cities | annotation (legend) | REWRITE | T12 | `zones at deepwater ports · robot fleets · the largest cities` (set each word in its own colour, with no glyphs) | House rule: label directly, no legends. |
| p7/Code.tsx:208 | Illustrative: the failure runs' concentration of ownership; port and city locations real, owners and borders invented | source line | KEEP | | | |
| p7/Watch.tsx:87-89 | a record of what nearly everyone says, and where they go / the record / people | annotation | KEEP | | | P7-006a · L135 |
| p7/Watch.tsx:91 | ■ people · — where they went · ▬ what they said | annotation (legend) | REWRITE | T2 T12 | `people · where they went · what they said` (colour each word to match its mark) | A dash glyph used as a legend swatch. |
| p7/Watch.tsx:92 | Illustrative: a city from above; every track and message kept by the systems that run it | source line | KEEP | | | |
| p7/Watch.tsx:109 | seized by a government: a digital dictatorship | label | KEEP | | | P7-006b |
| p7/Watch.tsx:110 | A surveillance control room (Pixabay 99048, JonnyWhatshisface) · on its monitors: the record, illustrative | caption | REWRITE | CREDIT | `on its monitors: the record, illustrative` | Write the clean string so the filter is not doing the work. |
| p7/Footage.tsx:49 | the economy still runs on their work | label | CUT | ECHO | | P7-007 · L137. The Leverage chart that follows uses the same words as its subtitle. |
| p7/Footage.tsx:50 | A morning produce market, Vietnam (Pixabay 42932, MingMedia) | caption | CUT | CREDIT | | Already dropped by the filter. Delete the prop. |
| p7/Code.tsx:243 | People's leverage / the economy still runs on their work · illustrative | title | KEEP | | | P7-007a |
| p7/Code.tsx:245-247 | Dec 2026 · today / 2029: shrinks every year after / laws written before 2030 | annotation | KEEP | | | |
| p7/Code.tsx:248 | Illustrative: leverage shrinks as machines pass people in thinking work (2029, simulation) and then physical work (around 2040) · 2030: the Pact's domestic laws | source line | REWRITE | ERR | `Illustrative: leverage shrinks from 2029, as machines take over much of the office work, and again as they pass people in physical work (around 2040) · 2030: the Pact's domestic laws` | The simulation's thinking-work crossover is 2028, not 2029. The 2029 is when office work goes (L109, L137). |
| p7/Act.tsx:31, 53-54, 69 | find out where they stand / write to them / Your representative / public record · votes and statements / Illustrative: a representative's public record (no real person) | world-building + source | KEEP | | | P7-008i · L137 |
| p7/Act.tsx:39 | Treaty: rivals verify each other's AI chips / Permitting and grid reform / Sharing the gains from AI before 2030 / no plan stated | world-building | KEEP | | | |
| p7/Act.tsx:67 | where do your representatives stand? | title | REWRITE | T3 | `Your representative's record` | A rhetorical question on screen. L137 asks it. |
| p7/Act.tsx:74-92 | (letter) Dear representative, … What is your plan for sharing the gains from AI before 2030? … Yours, a constituent | world-building | KEEP | | | P7-008 |
| p7/Act.tsx:95 | one question, to whoever represents you | annotation | CUT | ECHO | | The letter shows it. |
| p7/Act.tsx:101, 116, 130 | Candidate 1 · no position on AI / Candidate 2 · backs the chip treaties and grid reform / Candidate 3 · against the treaties / BALLOT PAPER · VOTE FOR ONE / Illustrative ballot (no real candidates) | world-building + source | KEEP | | | P7-009v |
| p7/Act.tsx:128 | vote for candidates who back the treaties and reforms | annotation | CUT | ECHO | | L137 word for word. The ballot shows it. |
| p7/Civic.tsx:28, 75-77 | lab A / SEAL A-0417 / lab B / SEAL B-2290 / lab A's chips / lab B's chips / inspectors swap sides | world-building | KEEP | | | P7-009a · L137 |
| p7/Civic.tsx:74 | treaties that let rivals check each other's chips | label | REWRITE | ECHO | `chip treaties` | Shorter. The picture shows the checking. |
| p7/Civic.tsx:78 | The Pact (Part Two): chips that prove where they are, checked by rivals · illustrative | source line | KEEP | | | |
| p7/Footage.tsx:59-60 | permitting and grid reforms / A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017 (US Department of Energy, public domain) | label + caption | KEEP (label) / REWRITE (caption) | CREDIT | `A WAPA lineman restoring power lines in Puerto Rico after Hurricane Maria, 2017` | P7-009b |
| p7/Civic.tsx:155-159 | a frontier lab / the authorities / whistleblower protections / racing past what it can make safe / leave publicly, together | annotation | KEEP | | | P7-010 · L139 |
| p7/Civic.tsx:160 | California SB 53 (2025) protects frontier-lab employees who report catastrophic risks · 'A Right to Warn about Advanced Artificial Intelligence', open letter by 13 current and former lab employees, June 2024 | source line | KEEP | | | |
| p7/Civic.tsx:170-183 | mediator statements and town-meeting lines (Close the centre to cars … / Every single time!) | world-building | KEEP | | | P7-011 · L141 |
| p7/Civic.tsx:178 | Children can't even cross the high street — | world-building | REWRITE | T2 | `Children can't even cross the high street…` | An em dash for interrupted speech. Standard usage, but it is the best-known tell and is easily swapped. |
| p7/Civic.tsx:182 | That is not what I — | world-building | REWRITE | T2 | `That is not what I…` | |
| p7/Civic.tsx:253, 277-281 | ${…} of 6 approve / AI mediator's statement / human mediator's statement / a divided group / statements, and the group's approval / the group liked the AI's better | data label | KEEP | | | |
| p7/Civic.tsx:282 | millions of people, one by one | annotation | CUT | ECHO | | |
| p7/Civic.tsx:283 | Tessler et al., "AI can help humans find common ground in democratic deliberation", Science (2024): groups of UK participants preferred the AI's statements to human mediators' 56% of the time · statement text and approvals illustrative | source line | KEEP | | | A model source line. |
| p7/Footage.tsx:69-70 | a tutor for every child / translation in the conversation | label | KEEP | | | P7-012 · L141 |
| p7/Footage.tsx:71 | A courtyard school, Pakistan (Pixabay 243610, ammarvid) | caption | CUT | CREDIT | | Already filtered out. Delete the prop. |
| p7/Languages.tsx:35, 163-168 | Africa … South America / About 7,000 languages / each dot one language, where it is spoken / ${…} languages / more than 4 in 10 are endangered / New Guinea / Papua New Guinea · each dot one community's language | title + data label | KEEP | | | P7-013/014 · L141 |
| p7/Languages.tsx:170 | their own tutors · their stories recorded | annotation | CUT | ECHO | | |
| p7/Languages.tsx:171 | Glottolog 5.4 (Hammarström, Forkel, Haspelmath & Bank, 2026; CC BY 4.0): 6,712 living spoken languages at their recorded coordinates · … | source line | KEEP | | | |
| p7/Footage.tsx:104-105 | a coda: 1 + 1 + 3 clicks (schematic) / decoding the clicks of sperm whales | label | KEEP | | | P7-015 · L143 |
| p7/Footage.tsx:106 | what another intelligent species has been saying | label | CUT | ECHO | | |
| p7/Footage.tsx:107-108 | A sperm whale, with its own sound: its clicks (David Trescot, Wikimedia Commons, CC BY-SA 3.0) · decoding: Project CETI (Sharma et al. 2024) / Sperm whale mother and calf off Mauritius (Gabriel Barathieu, …, CC BY-SA 2.0) · coda type: Gero et al. 2016 | caption | REWRITE | CREDIT | `decoding: Project CETI (Sharma et al. 2024)` / `coda type: Gero et al. 2016` | Keep the papers. Move the photo credits to the description. |
| p7/Footage.tsx:119-120 | the Moon's far side / The far side of the Moon crossing the Earth, NASA/NOAA DSCOVR EPIC, 16 July 2015 (public domain) | label + caption | KEEP | | | P7-016a. An agency image that is itself evidence. |
| p7/Footage.tsx:130-131, 137-138 | Concept animation: NASA/JPL-Caltech · Lunar Crater Radio Telescope (LCRT), a NASA Innovative Advanced Concepts study; not yet built / CONCEPT · Lunar Crater Radio Telescope (NASA/JPL) / shielded from Earth's radio noise / set to listen for the era before the first stars | label + caption | KEEP | | | P7-016b/c |
| p7/Footage.tsx:147-148 | robots at work in orbit / Canadarm2 and Dextre, the station's robot arm and hand, above Cambodia at night, NASA ISS (iss073e0695937, 2025, public domain) | label + caption | KEEP | | | P7-017a |
| p7/Footage.tsx:156-157 | the air of a planet around another star / JWST transmission spectrum of the exoplanet WASP-39b: water and carbon dioxide (NASA/ESA/CSA, STScI; Espinoza et al., Nature 2024; NASA SVS 14947) | label + source | KEEP | | | P7-017b |
| p7/Space.tsx:81-89 | The Sun as a telescope / The Sun bends light / to scale, zooming out · bend angles exaggerated / the Sun / light from a distant star system, far behind the Sun / gravity bends the light that grazes the Sun / 550 times farther than Earth / a spacecraft parked here | title + annotation | KEEP | | | P7-018 · L143 |
| p7/Space.tsx:86, 88 | Voyager 1 · ~170 AU, the farthest probe / focal line begins · ~550 AU | data label | REWRITE | T12 | `Voyager 1 · about 170 AU, the farthest probe` / `focal line begins · about 550 AU` | |
| p7/Space.tsx:24, 93 | Earth's orbit · 1 AU / Jupiter · 5 AU / Neptune · 30 AU / ${…} AU${…} / = the Sun to Earth | axis | KEEP | | | |
| p7/Space.tsx:94 | Solar gravitational lens: focal line from ~547 AU (Turyshev & Toth, NASA NIAC) · distances to scale; bend angles exaggerated (the real bend at the Sun's edge is 1.75 arcseconds) · Voyager 1: NASA/JPL | source line | REWRITE | T12 | `Solar gravitational lens: focal line from 547 AU (Turyshev & Toth, NASA NIAC) · distances to scale; bend angles exaggerated (the real bend at the Sun's edge is 1.75 arcseconds) · Voyager 1: NASA/JPL` | |
| p7/Space.tsx:140-141, 143 | from 550 AU: one planet's light, bent into a ring round the Sun / rebuilt: a planet around another star / reconstruction pass ${…} of ${…} | annotation | KEEP | | | P7-019b · L143 |
| p7/Space.tsx:142 | continents, oceans, clouds | annotation | CUT | ECHO T11 | | L143 word for word, as a triad. |
| p7/Space.tsx:144 | Simulation, illustrative (after the NASA NIAC solar-gravitational-lens studies) · the planet: artist's concept of Kepler-186f, … (NASA Ames/SETI Institute/JPL-Caltech, T. Pyle; public domain) | source line | REWRITE | SIM CREDIT | `Illustration, after the NASA NIAC solar-gravitational-lens studies · the planet: artist's concept of Kepler-186f, an Earth-size planet in its star's habitable zone (NASA)` | "Simulation" is the film's reserved word for its own model. |
| p7/Space.tsx:155-163, 209-216 | Earth … Neptune / Europa Clipper · Jupiter, 2030 / JUICE · Jupiter's moons, 2031 / Dragonfly · Titan, 2034 / Psyche · asteroid belt, 2029 / Lucy · Trojan asteroids / Uranus orbiter · planned / New Horizons · Kuiper belt / Voyager 1 / Voyager 2 / First test mission · late 2030s / By 2040 / expert forecasts: mission plans and studies (NASA, ESA, JHU APL) · orbits to scale, positions illustrative / solar-lens test mission / probes to every corner of the solar system / dozens more, bound for interstellar space / ${…} · already there | title + data label | KEEP | | | P7-020 · L143. Mission dates check out. |
| p7/Space.tsx:216 | heliopause · ~120 AU: interstellar space begins | data label | REWRITE | T12 | `heliopause · about 120 AU: interstellar space begins` | |
| p7/Space.tsx:217 | Europa Clipper (2030), JUICE (2031), … · interstellar probes: JHU APL study for NASA · solar-lens test mission: NASA JPL study · Voyagers: Dec 2026 | source line | KEEP | | | |
| p7/Space.tsx:272, 276, 278-279 | Physical work, people and machines / trillion hours a year · simulation, typical good run / the gap / physical · around 2040 / machines pass people | title + annotation | REWRITE (272 sub) | | `trillion hours a year · simulation, typical run that goes well` | P7-021 · L145 |
| p7/Space.tsx:277 | thinking work passed · late 2028 | annotation | REWRITE | ERR | `thinking work passed · 2028` | |
| p7/Space.tsx:280 | the gap closes | annotation | CUT | ECHO | | L145 word for word. |
| p7/Space.tsx:281 | This film's simulation (v5, typical good run, not a forecast): physical work done by people and by machines, trillion hours a year · machines passed people in thinking work in late 2028 and pass them in physical work in ${…} | source line | REWRITE | ERR T14 | `This film's simulation (typical run that goes well, not a forecast): physical work done by people and by machines, trillion hours a year · machines passed people in thinking work in 2028 and pass them in physical work in ${…}` | |
| p7/Space.tsx:317, 327-333 | Dec 2026 · today / Carbon dioxide in the air / parts per million · Mauna Loa, Hawaii / simulation: peak about ${…} ppm in ${…} / 350 · 1988 / back to 350: 100 to 250 years / rock weathering at the scale of all mining today / 280 · pre-industrial | title + data label | KEEP | | | P7-022 · L145. P6 labels the same point "350 · late 1980s"; either is fine. |
| p7/Space.tsx:334 | NOAA GML Mauna Loa annual means, 1959-2025 · dashed: this film's simulation to the end of 2040 (typical good run, not a forecast) · beyond 2040: … illustrative, not simulated | source line | REWRITE | RANGE | `NOAA GML Mauna Loa annual means, 1959–2025 · dashed: this film's simulation to the end of 2040 (typical run that goes well, not a forecast) · beyond 2040: the range Part Six gives (100 to 250 years to 350 ppm), illustrative` | |
| p7/Footage.tsx:176-178 | PLACEHOLDER · an ocean planet around another star, seen from orbit: its limb, a thin atmosphere, sunglint on open water / P7-023 · Midjourney V9 still to come · docs/midjourney_prompts.md / another world's oceans / a probe that goes there | placeholder + label | PH·KEEP | T1 | | P7-023 · L145. Consider cutting both labels once the still arrives. |
| p7/Close.tsx:24 | NASA Blue Marble and Black Marble (city lights) · the dawn line computed for December | source line | KEEP | | | P7-024 · L147 |
| p7/Footage.tsx:187 | a far longer life than their parents | label | CUT | ECHO | | P7-025 · L147. Let the newborn shot play clean under the closing lines. |
| p7/Footage.tsx:188 | A newborn asleep (Pixabay 170134, fernando_Batista35) | caption | CUT | CREDIT | | Already filtered out. Delete the prop. |
| p7/Footage.tsx:198 | sharing in what the machines produce | label | CUT | ECHO | | P7-026 |
| p7/Footage.tsx:199 | Three generations at one table (Pixabay 172667, Eaktas06) | caption | CUT | CREDIT | | Already filtered out. |
| p7/shots.tsx:45 (Footage.tsx:207) | Members of the European Parliament voting, Strasbourg, September 2024 (European Parliament, Wikimedia Commons, CC BY 2.0) | caption | CUT | CREDIT | | P7-027 · L147 "Humanity is still the one deciding". A licence credit on the film's emotional close, which also carries into the reversed burst. |
| p7/Close.tsx:70-72 | THE DAWN OF THE / SUPERINTELLIGENCE ERA / NASA ISS photograph iss061e123823, orbital sunrise over the limb | title + source | KEEP | | | P7-028 end title |
| type/TypeFrames.tsx:125-127 | I have no doubt that in reality the future will be vastly more surprising than anything I can imagine. / J. B. S. Haldane · Possible Worlds · 1927 | card | KEEP | | | P7-HALDANE. Quote card, not narrated, and accurate. Not yet in `assemble_film.sh` (systemic item 16). |


## (c) Systemic patterns and one-place fixes

1. **Gap Ruler year.**
   - **Where:** `type/HeatFrames.tsx` hard-codes 2028.8 at lines 71, 77 and 104. The value is copied into `p7/Card.tsx` (ruler, line 39), `p5/Review5.tsx:233` and `p7/Space.tsx:277,281`.
   - **Fix:** export `THINK_X = 2028.2` and `THINK_LABEL = 'thinking · 2028'` from HeatFrames, next to the existing `PHYS_X`, and import both in the three copies. One edit then fixes all 10 Part-card appearances.

2. **Source captions under 18 px.**
   - **Where:** each kit sets its own size. 16 px: `sectionA/Charts.tsx:20` (`Caption`) and `sectionB/Premise.tsx` (`cap`). 17 px: `sectionA/voxelKit.tsx:103` (`Source`), `sectionA/Chips.tsx:16`, `sectionA/FeedbackLoop.tsx:292`, `sectionB/kit.tsx:45-48` (also used by Section C, P2A and P3A), `sectionC/ArmLine.tsx:44`, `p3a/Science.tsx:33`, `p3a/Intro.tsx:236`, `p3b/kit.tsx:64`, `p3b/Firsts.tsx:71`, `p4/Charts.tsx:14` and `p4/Fusion.tsx:20`. The p2a, p2b, p5, p6 and p7 kits are already at 18 px.
   - **Fix:** change `fontSize` to 18 in each kit; that is 12 edits.
   - **P4 needs more:** its `Src` is a single-line SVG `<text>` that cannot wrap, which is why `p4/Chip.tsx:451` is clipped. Make it a wrapping `<div>`, as the other kits use.

3. **Simulation, forecast and illustration.**
   - **The film's own key:** Section B separates "SIMULATED · my model" from "EXPERT FORECASTS · not simulated", and `p3b/Firsts.tsx:79` already shows a manual "EXPERT FORECASTS" tag.
   - **Fix, step 1:** add `export const ForecastTag = (p) => <SimTag {...p} label="EXPERT FORECASTS" />` to `lib/SimTag.tsx`; the `label` prop already exists.
   - **Step 2:** use it in `p3b/P3B.tsx:42`.
   - **Step 3:** in P3B, replace "· simulation" with "· forecast" or "· this film's scenario" (rows flagged SIM).
   - **Step 4:** use "illustrative", never "simulation", for drawings: `p4/Grid.tsx:291`, `p7/Space.tsx:144` and `p3b/Pushback.tsx:203-204`.
   - **Missing tags:** add `<SimTag>` to `p5/Review5.tsx` (Capacity, Lines), `p6/Charts.tsx` (Emissions in the sim and removal stages, Ppm), `p6/Code.tsx` (Termination) and `p7/Failures.tsx`.

4. **Credits on screen.**
   - **Why the filter misses them:** `credits.ts` `onScreen()` drops a segment only if it mentions Pixabay, supplied footage or a generated still. Photographer names and CC licences pass through.
   - **One-place fix:** extend the filter so it also strips parenthetical credits. Inside each kept segment, remove `\((?:photo:[^)]*|[^)]*\bCC BY[^)]*|[^)]*public domain\)|DoD photo[^)]*)\)`, and drop segments that are only `CC BY …`, `NIAID, public domain`, `CDC PHIL …` or `UCL London Centre for Nanotechnology`.
   - **Then:** route `p3a/Intro.tsx:237` and `p3b/Firsts.tsx` `cr` through it. The Firsts credits should simply be removed, because the `cr` strings are only credits.
   - **Decision for Geoff:** `credits.ts` says agency credits stay on screen, and the brief says all footage credits go to the description. The tables follow the brief and keep only an agency name that identifies evidence, such as JWST, DSCOVR or ISS.

5. **Internal ids in captions.** Edit the strings by hand, using the rewrites in the tables.

   | Pattern | Where |
   |---|---|
   | `simulation (v5)` | Premise, HallV3, Fleet |
   | `(wargame v5…)` | Threads, Ruler, Chip, Failures |
   | `run 4316` | Premise ×2, Ruler, Chip |
   | `(Pact)` | Power, Charts Fits, Review5 ×2 |
   | `'no action' arm`, `Pact arm` | Threads, Failures |
   | `(medoid)` | p3b Charts |

   A blanket regex is unsafe here, because "the Pact" is a real term in the film.

6. **The run has five names.** "typical run that goes well", "typical good run", "typical run that went well", "the Pact run" and "a typical run that goes well". Use `typical run that goes well` (present tense, as the narration uses).

7. **≈ and ~ in labels (41 rows).**
   - **Convention:** write "about" in every label and title. Keep ≈ and × only inside arithmetic in source lines.
   - **Find them:** `rg -n "[~≈]" motion/src --glob '*.tsx'`, then check each string hit by eye.
   - **Arrows:** the same goes for → in sentences (Dividend, Pushback, Review6, Fits caption, Wells caption). Arrows stay in UI and code art.

8. **Hyphens in ranges (19 rows).** Use an en dash: `1-4`, `1.0-1.6`, `days 1-30`, `pp. 20-21`, `1982-2026`, `2010-2018`, `353-356`, `30-50 %`, `0.45-0.53`, `1951-1980`, `1850-1900` (×2), `1970-2010`, `2010-2025`, `June-July`, `20-25 km`, the Heat legend, `1959-2025` and `1,200-1,600`. Also write `%` without a space in P5 (`30 %`, `7 to 9 %`, `4.5 %`, `30 % less`), as everywhere else.

9. **Production language on screen.** Use "illustration" in every case.
   - "drawn in code" / "illustration in code" (Review6 ×3, TbFlu, Actuator, Weathering)
   - "assumptions from the script"
   - "said in Part One as"
   - "the line says"
   - "the view a moment ago"
   - "field brief"
   - "QUOTATION CARD"
   - house colour names used as words: ink, ember, mint, voxel

10. **Labels that echo the narration.**
    - **Rule for the remaining pass:** a label on footage should name what the voice cannot show: a place, a date or a number. Cut labels that paraphrase the line being spoken.
    - **Where they are:** this applies mainly to the `Label` component in the p2b, p4, p5 and p7 kits.
    - **Descriptions of the picture:** the same applies to footage captions that describe what is on screen ("A busy clinic", "A road crew at work", the three `p5/supplied.ts` captions).
    - **Leftover props:** captions the filter already empties (P3B "Pixabay video 6096", five in P7) should have their props deleted so no empty box renders.

11. **Legends and colour-word subtitles go against "label directly".**
    - `p5/Plants.tsx:100` (■ ●)
    - `p7/Code.tsx:205` (■ ▪)
    - `p7/Watch.tsx:91` (— ▬)
    - the A13 and A15 subtitles ("machine work in ink, human work in ember")
    - The fix is coloured words, with no glyphs.

12. **The "today" tag has two orders.** `charts/curves.ts:15` (`TODAY_TAG`) and `p2a/Threads.tsx:214` say "today · Dec 2026". 15 other charts say "Dec 2026 · today". Change `TODAY_TAG` (one place) and Threads.

13. **"linear axis" as a subtitle.** It appears in about 15 titles and subtitles, and stands alone as the Ruler subtitle. Linear axes are the house rule, so drop the words from titles and subtitles and keep them at most once in a source line. The one log chart (P4 Gain) says "log scale", which is correct.

14. **Subtitle band.** Text is placed at y = 880-918 in `sectionC/ArmLine.tsx` (`L` at 852/890/880), `p3a/Science.tsx` (`Txt` at 842/880/886), `p4/Fusion.tsx:142` and `sectionC/OddsStrip.tsx:78-79`. A shared constant (`SAFE_BOTTOM = 860`, the baseline of the last line) in `lib/theme.ts` would stop this recurring.

15. **"not a forecast" boilerplate.** It appears in about 15 captions. It is a factual disclaimer, not a contrast reframe, so keep it, in one form: `· not a forecast` at the end.

16. **Haldane card.** It is rendered (`renders/P7/HALDANE_v01.mp4`) but missing from `tools/edit/assemble_film.sh` `order=(…)`. Add `"P7 HALDANE"` after P7, or the film loses its closing quote.

17. **Em dashes.** Only four remain, so there is no systemic source. The list: `p4/shots.tsx:74` (placeholder), `p7/Civic.tsx:178,182` (dialogue) and `p7/Watch.tsx:91` (legend glyph). Spaced en dashes in prose: only `p3b/Sorting.tsx:94`. The Chrome panel in `p2a/Diagrams.tsx` copies real UI text, so keep it.
