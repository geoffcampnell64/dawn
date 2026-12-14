# B1 "the ruler is set" + the M2 narration (14 Dec)

## What's in this folder
| File | What |
|---|---|
| B1_ruler_preview.mp4 | SECTION-B frames 0-599 (0-25.0 s: all of B1 and 3.7 s into the hand-off), half scale, new L19 take muxed |
| B1_ruler_sheet.jpg | one frame per beat with the spoken words (beats 1-6 = B1, 7-8 = the re-cued B2-B5 for reference) |
| B1_BEFORE_AFTER.mp4 | left: SECTION-B v16 frames 0-599 (old B1), right: new. Audio track 1 = new M2 take; track 2 = the old v16 audio |
| b1_ruler.diff | all code: motion/src + tools/vo/gen_lines.py. `git apply --check` passes on main (6fee6d0) |
| ../vo/ | the new takes beside the old ones (L03, L19 paced/unpaced, old L19, old L21, L88 paced/unpaced) |

## Beats (new L19 take; SECTION-B time = seconds from L19 start = Part One 220.711 s; frame = s x 24)
| s (frame) | Word | On screen |
|---|---|---|
| 0.1 (2) | "This film is a scenario." | Black. The ruler draws left to right (1.7 s, ease-out), 2026-2042; "today · Dec 2026" tick on "scenario" (0.96). No title. |
| 3.26 (78) | "in 2027" | A pin drops on 2027 (mid-2027, slight overshoot); "automated AI researcher" at +0.3. |
| 4.58 (110) / 6.14 (147) | "AI" / "best researchers" | The mind settles in on "AI", the person on "best": same drawn height (equal skill). |
| 7.66 (184) | "within a year or two" | A soft band sweeps over 2028-29 (1.0 s). |
| 8.82 (212) / 9.38 (225) | "becomes" / "superintelligence" | The mind grows 2.4 s (ease-in-out) to 3.2x the person and drifts over the band; the person stays. "superintelligence" replaces the pin label. |
| 10.97 (263) | after "superintelligence." | Anthropic: an orange bar at end-2028 crossing a faint 50% line; source line "better than even odds by end of 2028 · Anthropic economists, Dec 2026". |
| 12.30 (295) | "follows AI 2027" | "AI 2027 · AI Futures Project" under the pin (the Anthropic line leaves). |
| 15.74 (378) | "Futures" | The AI Futures forecasters' own spread draws as a cumulative band; label "AI Futures forecasters, automated coding · 50% by 2031" on "Project," (16.86). |
| 17.26 (414) | "slips" | A faint copy of pin, band, mind and person slides 3 years right (2.2 s), same spacing; the originals step back to 35%. |
| 18.10 (434) | "most of what follows" | AI Impacts survey draws as the slow end; "1,580 AI researchers, human-level AI · 50% by 2042". Copy fades after "later." (20.5-21.8). |
| 21.30 (511) | "I built" | Hand-off (below). |

At most one label and one source line at full strength at any time; the one before recedes (45%) or leaves. No dotted outlines, no hatching; nothing below y 880 (ruler 810, year labels 874). No SIMULATION tag in B1 (premise + sourced forecasts).

## The forecasts (Geoff: "show distributions")
One shared height scale above the ruler: height = the chance the milestone has happened by that date (100% = 150 px), so each source crosses one faint even-odds line where it puts the odds at one half. The film's premise (white) sits at or before the earliest crossing.
| Shape | Figure | Source (already cited in the codebase) |
|---|---|---|
| lilac cumulative band | mean of the AI Futures team's 4 distributions for full automation of coding; crosses 50% at 2030.8 (their medians 2030.0, 2030.75, 2031.25, 2031.75) | motion/src/data/aif_dists.json (aifutures.org, served 11 Dec 2026) |
| orange bar at end-2028 | better than even by end of 2028 (one point, drawn as a bar up to 50% fading upward = "better than") | Anthropic economists, Dec 2026 (old L19, Premise v14) |
| teal ramp | 10% by 2027, 50% by 2042 (the two published points joined straight) | AI Impacts ESPAI, 1,580 researchers, Dec 2024 (Premise v14) |
Each measures its own milestone; the labels say which. No new numbers.

## Which ruler code I matched
type/HeatFrames.tsx `Ruler` (the Part cards' gap ruler): x(yr) = 160 + (yr-2026) x 100, 2026-2042, y 810; line #F5E6DE 1.5 px at 0.6; yearly ticks ±7 px (±14 every fifth year) at 0.7; labels 2026 / 2030 / 2035 / 2040, IBM Plex Mono 26 px, #A8895C, y + 64, black keyline. Drawn on in B1 (no Part-card heat bar or brackets).

## The hand-off (no cut)
Premise's own x mapping is set equal to the Part card ruler during B1 (PL19 220, X1_19 2042.4, axis y 810), and RulerSet draws through Premise's `xp`/`TY`. From "I built" (21.3): the B1 layer fades (20.8-21.6), the ruler stays, drops 30 px to the chart's axis and zooms to 2027-2040.5 with Premise's existing zoom, and dissolves into the run chart's axis (21.5-22.3); the y axis rises and the typical run lands on "2040" (23.06). So the ruler becomes the time axis.

## B2-B5 re-cued to the M2 words (look unchanged; chart #9 untouched apart from cue times)
fan on "ten thousand" (25.86); no shock flash (the line no longer says "shocks"); runs fly into the grid after "goes well." (30.0); sort on "Dates" (30.7); EXPERT FORECASTS items on "science / medicine / space", "not simulated" on "expert"; go-well split after "forecasts." (34.2); ring on "On screen" (35.08); SIMULATED card (its five areas, no longer named) on "simulation's" (36.24); ring flies on "carry" (37.16) and lands as the SIMULATION tag on "mark"; EXPERT FORECAST tag (lib/ForecastTag) under it on "this one" (39.56). L23 (the Hall) starts at 41.07.

## AGI
Not in B1. It appears where L23 says it: HallV3 lands "AGI / artificial general intelligence / definition" on the spoken "AGI" (unchanged; it reads DEFS from Premise.tsx, which stays exported).

## The narration (3 ElevenLabs calls, one take each, 345 credits; ledger rows added)
| Line | Old | New | Notes |
|---|---|---|---|
| L3 | 15.80 s (wrongly carried L5's numbers) | 3.71 s | L5 start kept (gap absorbs it). Section A still plays its own L3 take (public/vo/L03v2.mp3, 3.63 s, same words), so OPENING and Section A are unchanged. |
| L19 (M2) | L19 53.06 s + gap + L21 33.62 s | 37.56 s raw, 40.07 s paced | L21 removed from the layout (its mp3 stays on disk). Everything from L23 on moves 47.602 s earlier. |
| L88 (new, P3) | none | 6.19 s raw, 6.27 s paced | 1.0 s after L87; loudness matched to L87. |
Layout: the new takes went into vo/<P>/prepace (old pre-pace takes kept as *_v5 / L03_v4), and tools/vo/pace_all.py was rerun for P1 and P3 in a scratch copy; I copied back only lines.json, words.json, warp.json and the new takes. All other lines came out identical (P1 L13-L17 drifted 1 ms from float rounding; I kept their existing starts). warp.json is unchanged before L19 (P1) and before L88 (P3).

## Lengths (checked against the last renders)
| Comp | Before | Now |
|---|---|---|
| OPENING | 1044 fr | 1044 (unchanged) |
| SECTION-A | 4149 | 4149 (unchanged) |
| SECTION-B | 4263 | 3121 (-47.6 s) |
| SECTION-C | 2703 | 2703 (unchanged; all cues relative) |
| P3B | 6948 | 7122 (+7.25 s: gap + L88) |
Stills checked: Section A start, Section C start and robots chart, Section B into the Hall at L23, P3B at L87's end, the coin cut and the last frame.

## P3B, L88
A quiet hold on the film's coin: the approved Section C coin turn (public/sectionC/c12_coin.mp4, 8.6 s, same render, not regenerated), cut in 0.3 s before L88, no text, SIMULATION tag (it is about the runs). The Ageing chart holds 0.7 s past L87.

## Code
- New B1: motion/src/sectionB/RulerSet.tsx, wired into Premise.tsx behind `export const B1_RULER = true`. Set it to false to get the v14 ladder/calendar back for comparison (its cues fall back to "never" where the M2 take lacks the words, so it is a look reference, not timed).
- Small shared changes: abstract/Neural.tsx `drawMind` takes an optional 7-ink palette (default unchanged); tools/vo/gen_lines.py records a NEW line (no old take; loudness matched to the line before).
- `npx tsc --noEmit -p .` is clean.

## Held jobs (render_queue/held/, not queued)
9r0_OPENING_v15, 9r0_SECTION-A_v16, 9r0_SECTION-B_v17 (VO list without L21), 9r0_SECTION-C_v11, 9r0_P3B_v10 (length to the last line, L88 muxed, sectionC public dir). All need the diff applied first.

## To commit in main (already copied there, uncommitted)
script/parts/00_cold_open_and_part1.txt, script/parts/03_mind.txt; vo/P1: L03.mp3, L03.words.json, L03_v4.*, L19.mp3, L19.words.json, L19_v5.*, lines.json, words.json, warp.json, prepace/{L03.mp3, L19.mp3, L19.words.json, L19_v5.*, lines.json, words.json}; vo/P3: L88.mp3, L88.words.json, lines.json, words.json, warp.json, prepace/{L88.mp3, L88.words.json, lines.json, words.json}; ledger/generations.csv (3 rows); motion/src/lib/ForecastTag.tsx (copied from the charts diff). **Apply b1_ruler.diff in the same commit:** main's current Premise/SimRuns cue L21, which no longer exists. The other agent's review/charts/text_fixes.diff still applies after this one with `--exclude=motion/src/lib/ForecastTag.tsx` (same file).

## For Geoff
1. The forecasts: three sources on one "chance by then" scale with an even-odds line. Is that the right amount, or should the AI Impacts ramp go (it is the "AGI" survey, and AGI now waits for L23)?
2. The slip moves three years. The copy lands on the AI Futures forecasters' 50% crossing (2031). Keep three, or use two as in v14?
3. Section A plays L03v2 (same words as the new L3). Should it switch to the new take? That is a one-line timeline.json change.
4. B2-B5: "random shocks" is no longer said, so the stall flash is off. The five simulated areas now land together on "simulation's".
