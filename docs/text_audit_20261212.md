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

<!-- SUMMARY -->

