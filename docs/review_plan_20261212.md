# Review plan (12 Dec 2026)

Inputs: docs/research_claudisms.md, docs/research_ai_visual_tells.md, docs/pacing_eval_20261212.md, the writing guide, the dataviz skill, docs/02_decisions.md (house rules), docs/03_look_bible_v0.md.

## Phase 1 (running): paced film
Pacing remap by 5 agents -> re-render every section (~10 h) -> film v3 (paced + 3 real photos + Haldane close).

## Phase 2: review team (read-only; each writes one findings doc with timestamps, severity A/B/C, proposed fix)
Material: per-minute storyboard packs (a frame every 2 s with the narration text for that minute) + the motion source.
| # | Reviewer | Question |
|---|---|---|
| R1 | Viewer panel x3: curious general viewer; AI-literate viewer who has seen many AI-future videos; sceptical policy/economics viewer | Interest curve per 30 s, drop-off risks, novelty (fresh vs seen-before), density (too dense / too thin), confusion |
| R2 | Story editor | Is the core message clear in one sentence; do the critical ideas land (two crossovers, the gap, takeoff risk, the Pact: verification, testing, access for verification, dividend; the build-out; what viewers can do); where is the script weak and must the picture compensate |
| R3 | Data-viz auditor | Every chart through the dataviz skill + house chart rules |
| R4 | Art director | Every non-chart code visual: same family as the look bible, visually rich enough (colour, detail, motion), faithful to the facts, marries the line, compensates weak script |
| R5 | Text auditor | All on-screen text vs the Claudisms checklist + writing guide (greps over motion/src + frames) |
| R6 | AI-look auditor | AI visual tells (fonts, gradients, glow, uniform fades, Ken Burns on every still, AI-still artefacts) in code + frames |
| R7 | Captions | Burn YouTube-style captions (desktop + phone landscape) from an accurate SRT; flag text hidden by captions, busy/bright caption band, player-controls overlap |
| R8 | Transitions | Every chapter-card in/out; design match cuts: coin -> card globe (into Part Two and Part Three; the edge-on coin is already an arc), orbital limb -> card limb (into Part Six), chart axis -> the card's Gap Ruler (into Part Four), fusion glow -> card sun (into Part Five), ground -> orbit (into Part Seven) |

## Phase 3: on the paced film
A/V sync + error QA (frame every second against the word timings), as for the 12 Dec QA.

## Phase 4: one ranked fix list -> Geoff approves (taste calls marked) -> build -> re-render -> final QA -> film.

## Known up front
- Fonts: Inter / Inter Tight / JetBrains Mono / IBM Plex Mono are the "AI default" cluster (research). A film-wide type change is a big look decision: R6 will show options; Geoff decides.
- Em dashes in on-screen text in 6 files; "load-bearing", "quietly", "serves as" etc. in repo text (scope to on-screen strings).
- Feedlot clip (Geoff, 12 Dec): assets/broll/incoming_geoff_12dec/F30_wakanui_feedlot.mp4, 6 s aerial; for L117 "...factory farming, which confines tens of billions of animals..." before P5-025b Animals. Source/licence to confirm.

## Verified false positives (lead, 12 Dec)
- "Chart titles cut off at the top / left" (viewer AI): NOT in the film. The storyboard's timestamp box (top-left, 52x14 px on 320 px frames) covered the titles. Checked full frames at 17:28 ("Chips, stacked") and 17:28 old ("Levent Alpöge (Anthropic), with Claude"): intact.
- "No Part Seven title card" (viewers AI + policy): the card is there (38:44 old: "Part Seven / The Ending"); the 4 s sampling skipped its title frames.
