# v8 paper survey: every paper / document beat (list and proposals only, nothing changed)

Source: Geoff's v8 note on paper movements (docs/v8/notes_geoff.md). Film times come from the v7 film (renders/FILM/manifest_20261215_1421.txt). Section starts in the film: OPENING 0, SECTION-A 48.958, P2A 454.667, P2B 681.250, P3B 1208.875, P6 2090.625, P7 2351.250. I checked frames of renders/FILM/Dawn_20261215_1421_720p.mp4 at 960 px. Contact sheet: docs/v8/paper_sheet.jpg (B01-B25, one frame each at the moment the title should be read). Stroke list: sfx/light/highlighter_strokes.csv.

**How it was measured.** Stroke times, groups, punch-in factors and lift windows come from the code itself. I bundled the real components with esbuild against a stub of `remotion` and logged `groupLines` and `focusAt` from lib/paperFocus. The P2 word cues come from vo/P2 lines.json and words.json through `pcue` and `cue`. Section A uses its own warp clock (`compClock`, sectionA/warpA.ts). The OPENING clock is `L1 = 8.5`, and the paper segment runs from 20.417 to 24.083. Cap heights are read from the frames (960 px frame x 2 = 1080p px). Reading-time rule: 0.3 s per title word + 1 s, counted from the moment the title is fully legible. Legible here means a cap height of about 30 px or more at 1080p. A phone needs about 36 px or more for comfort; below 24 px a phone viewer cannot read the text.

## What the shared focus layer does now (lib/paperFocus.tsx), and why it reads as "too dramatic"
- **Punch-in.** Each highlight pushes the camera in until the lit line reaches 40 px x-height. The cap is KMAX = 2.4x the shot's own framing, and the push takes 1.2 s. Measured in v7:
  - A12 date: 2.2 to 5.1
  - Statements header: 1.62 to 3.9
  - Lattice date: 1.2 to 2.85
  - A10 TH1.1 line: 1.42 to 3.47
  - A12c p.17: 2.05 to 4.63
  - Opening: 1.3 to 2.2

  When the push lands on a date, the camera crops the TITLE out of frame (A12, A12c cover, lattice, government statement).
- **Dim and blur.** The rest of the page is dimmed 30 % and blurred 2.2 px.
- **Lift-outs.** Four lines get a lift-out (A10 TH1.1, A12c p.17, P2A p.11, P2B p.20). Each slip rises after the sweep and must fall before the next lead-in or the shot's end, so it is fully up for only:

  | Lift | Fully up | Notes |
  |---|---|---|
  | A10 TH1.1 | **0.22 s** | |
  | A12c p.17 | **0.20 s** | |
  | P2B p.20 | 0.8 s | starts after the narrator has moved on |
  | P2A p.11 | 1.1 s | falls into the hard cut half-faded (frame 552.0) |

  These are the "clip raising off the page" moments. In three of them the line under the slip is already readable on the page (32-40 px cap at the punch).

## Global proposal G (TONE DOWN, applies to every beat that uses the focus layer: B01-B19)
1. `motion/src/lib/paperFocus.tsx`:
   - `const RISE = 1.2, LEAD = 0.7, HOLD = 1.1, FALL = 1.0, GAP = 1.3, KMAX = 2.4` becomes `RISE = 1.6, LEAD = 1.0, HOLD = 1.1, FALL = 1.3, GAP = 1.3, KMAX = 1.6`.
   - `XH = 40, DIM = 0.3, BLUR = 2.2` becomes `XH = 34, DIM = 0.18, BLUR = 1.0`.

   The result is a gentle push of at most 1.6x, slower in and out, with a lighter dim. Stroke timings do not change; on-screen stroke lengths (px) get shorter.
2. **Per-stroke "no punch".** `FLine.xh` already lets a stroke override its x-height. Expose it as a `NOPUNCH = 999` constant, and add `xh?: number` to the `Hl` types in sectionA/PaperPages.tsx and p2a/Papers.tsx (lib/paperTable `PaperHl` already has it). A stroke with `xh: NOPUNCH` lights in place at the shot's framing, so the title stays in frame. Use it on every date and header stroke listed below.
3. **Lift-out rule.**
   - Allowed only when the lit line stays under about 24 px cap at the focused camera.
   - It must stay fully up for at least 0.3 s per word + 1 s, or until the cut.
   - It must never fade into a hard cut: pass the shot end (`end`) to `PaperTable`.
   - In `groupLines`, attach a lift to the FIRST group that contains `lf.y`, not the last one (the P2B lift attached to the wrong, later group).
   - Add `FLift.early?: boolean` so a lift can rise with the sweep (`g.t0`) instead of after it.

   Only B11 keeps a lift.

## Beats and proposed fixes (25 beats)
Counts: 25 beats. **KEEP 10, TONE DOWN 2, REVERT LIFT 3, READABILITY FIX 10.** B01-B19 also get the global tone-down G. "Legible" counts from the moment the title is fully readable. "Need" is the reading time (0.3 s per word + 1 s).

| Beat | Section · local (s) · film (s) | Document (title · source · date) | Motion now (v7) | Title: cap px at 1080 · legible vs need | Date | Mark | Proposed fix (plain words · code) |
|---|---|---|---|---|---|---|---|
| B01 | OPENING · 20.42-24.08 · 20.42-24.08 | "Advanced AI according to 1,580 researchers: uncertain, unsafe, and sooner than we thought" · Grace et al. (AI Impacts survey) · September 2026 | Three pages slide/push 1.0 to 1.55; the focus punch on the title goes to k 2.2 in 1.2 s; dim and blur; two sweeps | ~18 px for the first 0.6 s, then ~40 px · legible ~3.1 s (from ~21.0), need 5.2 s (14 words) | "September 2026" ~24 px after the punch, ~12 px before | READABILITY FIX (+G) | Open already framed on the page head (title, authors, date), then a slow push only, with no punch and no dim. Gains ~0.9 s of legible title. The cut is locked on "Several" and the coin on "around", so 3.7 s is the ceiling unless the paper shot starts in the pause before "Several" (check L01 words). **open/PaperBeat.tsx**: `k = 1.0 + 0.55*u` becomes `k = 1.55 + 0.12*u`, with `O`/`tx`/`ty` re-centred on page y 200-420 (title to date). Drop the focus: use `base` instead of `focusAt(...)`, or give both LINES `xh: NOPUNCH`. |
| B02 | SECTION-A · 50.71-58.04 · 99.67-107.00 | "Measuring AI Ability to Complete Long Software Tasks" · METR · 19 Mar 2025 (not shown) | Pile on the table, framed on the title (k 2.1 to 2.28); two sweeps; mild focus (k ~2.2) | ~72 px from frame 1 · legible 7.3 s, need 3.4 s | **Not on screen** (no source line on this beat) | READABILITY FIX (date) | Motion is fine; show the date. **sectionA/PaperPages.tsx** `BEAT_A10`: add `source: 'METR · Measuring AI Ability to Complete Long Tasks · 19 Mar 2025 · Time Horizon 1.1 · 29 Jan 2026 · metr.org'` (dates to verify against the pages). |
| B03 | SECTION-A · 59.64-63.17 · 108.60-112.13 | METR "Time Horizon 1.1" post (29 Jan 2026): "The post-2023 doubling-time is 131 days" | Camera moves to the TH1.1 page; punch 1.42 to 3.47 (2.4x); **lift-out** fully up 0.22 s (rises at film 110.85; the cut at 112.13 comes while it falls) | Line on the page at the punch ~36-40 px: already readable · slip text 7 words (need 3.1 s), fully up 0.22 s | Post date not on screen (see B02 source) | REVERT LIFT | Remove the slip; the line reads on the page. With G the punch reaches ~k 2.3 (cap ~28 px). **PaperPages.tsx** `BEAT_A10`: delete `lifts: [...]`. |
| B04 | SECTION-A · 73.29-79.87 · 122.25-128.83 | "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026" · METR · 5 Nov 2026 | Framed on the title (k 2.05 to 2.22); three title sweeps; the **date punch goes 2.2 to 5.1** and crops the title out (frame 127.25) | ~72 px · legible ~3.9 s before the crop, need 4.3 s (11 words) | "November 5, 2026" lit; ~28 px unpunched, ~64 px punched | TONE DOWN | Light the date in place so the title stays in frame to the cut (6.6 s). **PaperPages.tsx** `METR1` date stroke: `hl(wA12, {x: 952, y: 776, ..., xh: NOPUNCH})` (add `xh?` to `Hl`). |
| B05 | SECTION-A · 84.04-85.45 · 133.00-134.41 | "AI R&D Risk Update: December 2026" · Anthropic · 10 Dec 2026 (cover) | "December 2026" lit at 0.26; the date-line stroke punches to k 2.86 at 0.96 (only the date in frame, 134.3); glide to p.17 from 1.41 | ~52 px · legible ~1.0 s, need 2.8 s | "December 10, 2026" ~20 px, ~44 px punched | READABILITY FIX | No punch on the cover. Hold the cover (title + date) to ~2.0 s, glide to p.17 2.0-3.2, and light "we have crossed this threshold" on "threshold" instead of "crossed". **PaperPages.tsx**: both `AR1` strokes `xh: NOPUNCH`. `BEAT_A12C.cam`: `at(wA12c(1.5), ...)` becomes `at(wA12c(2.1), ...)` and `at(wA12c(2.9), ...)` becomes `at(wA12c(3.2), ...)`. `AR17` first stroke: `t: 2.10` becomes `t: 2.83`. **Stroke S12 moves ~+0.7 s.** |
| B06 | SECTION-A · 85.45-92.30 · 134.41-141.26 | Same report, p.17: "we have crossed this threshold sooner—and with less generally capable AIs—than we had expected" | Punch 2.05 to 4.63 on "crossed"; **lift-out** after "expected": fully up **0.20 s** (140.51-140.71) | Line on the page at the punch ~32 px: readable · slip 16 words (need 5.8 s), up 0.2 s | Source line (date) top-left | REVERT LIFT | Remove the slip; the highlighted line on the page carries it (with G, ~k 2.9, cap ~28 px). **PaperPages.tsx** `BEAT_A12C`: delete `lifts`. |
| B07 | SECTION-A · 92.30-94.99 · 141.26-143.95 | Same report, p.15: "the acceleration we observe in late 2026 seems likely to be substantially AI-driven" | Glide to p.15; punch 2.05 to 2.76 (1.35x) | ~32 px · on screen 2.7 s | Source line | KEEP | Only G. |
| B08 | SECTION-A · 142.50-152.99 · 191.46-201.95 | "Speculations Concerning the First Ultraintelligent Machine" · I. J. Good · Advances in Computers 6 (1965), typeset quotation card | Flat page, slow camera (k 1.30 to 1.70) from title to the passage; one sweep; no focus layer | ~32 px · legible ~3.3 s, need 2.8 s | "Academic Press, 1965" ~20 px header + caption | KEEP | None (it does not use paperFocus). |
| B09 | P2A · 67.42-70.05 · 522.08-524.72 | "Alignment Risk Update: December 2026" · Anthropic · 10 Dec 2026 (cover) | Cover at k 1.18; "December 2026" lit with no punch; camera to p.34 from 70.05 | ~56 px · legible 2.6 s, need 2.5 s | "December 10, 2026" ~24 px | KEEP | Optional: the top-right caption lies over white page text until the panel shade comes in (unreadable at 523.3). Start `Caption` with `shade`, or fade it in with `panel`. |
| B10 | P2A · 71.35-79.47 · 526.0-534.14 | Same report, p.34 (59% vs 17%) | Punch 1.18 to 2.31-2.40 on "leaked answer", "59%", "17%", then 1.47 | Lines ~24-36 px · no title on this page (shown in B09) | Caption | TONE DOWN | G only (max k ~1.9). |
| B11 | P2A · 92.46-97.39 · 547.12-552.06 | Same report, p.11: "we read very little of our total internal traffic ourselves" | Page at k 1.02; punch to 1.43 only (long line in an 880 px region); **lift-out** fully up 1.1 s (550.58-551.68), half-faded at the hard cut (frame 552.0) | Line on the page ~20 px: **too small for a phone**, so the lift is justified · slip 10 words (need 4.0 s), up 1.1 s | Caption (10 Dec) | READABILITY FIX (keep lift, retime) | Raise the slip with the sweep (94.3) and hold it to the cut with no fall: ~2.8 s up, the most the shot allows (VO "Some" at 97.51). **p2a/Dec26.tsx** `ReadLittle`: `lifts={[{..., early: true}]}`, pass `end={at + dur}` to `PaperTable` (add `dur` to the props). **paperFocus.groupLines**: `early` rises at `g.t0`; `tOut` = shot end. |
| B12 | P2A · 119.46-136.13 · 574.12-590.80 | "Galactic quasi-polynomial quantum algorithms for integral and module lattices" · Anthropic (formal-math repo) · November 2026 | Pile at k 0.62 to 1.2 (settle); the date punch 1.2 to 2.85 crops the title (582.7); title punch to 2.47 from 131.3 | ~16 px at the base framing; ~44 px punched · legible ~4.5 s, only from 586.3; need 3.7 s | "November 2026" ~36 px punched | READABILITY FIX (+ no date punch) | Settle on the page head (title + "Anthropic" + date) at a readable scale, so the title is legible from the settle (~10 s) and the date lights in place. **p2a/Papers.tsx** `PaperLattice` cam: the keyframes from `W43(106.93)` go from k 1.2 to k ~2.0, centred on page y ~460 (title to date), within region x < 1400. The "November 2026" stroke gets `xh: NOPUNCH`. |
| B13 | P2A · 141.63-~151.4 · 596.29-~606.1 | "Joint Statement on Recent Advances in Cryptographic Cybersecurity Capabilities" · ONCD, NSA, CISA (whitehouse.gov) · 2 Dec 2026 | Header strokes punch 1.62 to 3.4-3.9; the **title sits under the header, cropped and dimmed** (601.5); then down to "do not present..." (punch 2.6) | Title ~36 px but never fully in frame · need 4.0 s (10 words) | "December 2, 2026" lit, ~40 px | READABILITY FIX | Frame the header block and title together and light the date and agencies in place. **Papers.tsx** `PaperStatements` cam keyframes at `W43(120.83)` / `W43(125.43)`: `y: GY0 + 175/185, k: 1.62` becomes `y: GY0 + ~300, k: ~1.5`. Header strokes (date, NSA, ONCD, CISA) get `xh: NOPUNCH`. |
| B14 | P2A · ~151.4-~157.6 · ~606.1-612.3 | "NSA Advises Immediate Transition to Post-Quantum Cryptography to Protect National Security Systems" · NSA press release · Dec. 2, 2026 | Pan to the NSA page (k 1.55); one 2.7 s sweep; punch to 2.34 | ~40 px · ~5 s, need 5.2 s | "Dec. 2, 2026" ~20 px, grey (date also in the caption) | KEEP | G only. |
| B15 | P2A · ~157.6-~163.9 · ~612.3-618.6 | "Joint statement from Anthropic and OpenAI on recent advances in cryptography" · anthropic.com · Dec 5, 2026 | The camera lands on the body line (page y 1026); punch 1.55 to 3.6-3.7; **title and date never in frame** | Title not shown | Only in the caption | READABILITY FIX | Land on the title (page y ~320-400), the date (y ~735) and "Anthropic and OpenAI" (y 1026) in one frame, then move down to "restricted access". **Papers.tsx**: the cam keyframes at `W43(137.53)`/`W43(140.2)` get `y: LY + ~690*LK, k: ~1.45`. |
| B16 | P2A · ~163.9-168.92 · ~618.6-623.59 | "Joint statement on transition to post-quantum cryptography" · Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI, Oracle (anthropic.com) · Dec 2, 2026 | Lands on the company names (page y 976); punch to 3.72; **title and date never in frame** | Title not shown | Only in the caption | READABILITY FIX | One framing with the title (y ~320-400), date (y ~735), names (976-1066) and "We strongly support" (1116). **Papers.tsx**: the cam keyframes at `W43(143.75)`/`W43(147.45)` get `y: RY + ~740*RK, k: ~1.4`; strokes gentle (G). |
| B17 | P2B · 32.04-33.51 · 713.29-714.76 | "AI R&D Risk Update: December 2026" · Anthropic · 10 Dec 2026 (cover, again) | Cover at k 1.0 (no punch); "December 2026" lit; glide to p.20 from 33.51 | ~48 px · legible ~1.5 s, need 2.8 s (already seen at B05) | "December 10, 2026" ~20 px | READABILITY FIX | Hold the cover 0.45 s longer; the first p.20 stroke (34.56) still lands after the camera. **p2b/Dec26.tsx** `Delay` cam: `{t: onP20 - 0.55, ...FC}` becomes `{t: onP20 - 0.1, ...FC}` and `{t: onP20, ...F20}` becomes `{t: onP20 + 0.45, ...F20}`. |
| B18 | P2B · 33.51-45.04 · 714.76-726.29 | Same report pp. 20-21: "delay this training run by at least six weeks…", "for the first 14 days…" | Punch 1.1 to 2.2 on the first line, then none (groups wider than the region); **lift-out** of "delay this training run by at least six weeks" fully up 0.8 s (721.09-721.89), after the narrator has moved on to "fourteen days" (wrong group: `groupLines` attaches it to the last group on p.20) | Lines ~20-24 px · the calendar panel carries "six weeks" and "14 days" | Caption | REVERT LIFT | Remove the slip; the highlight and the calendar tell it. **p2b/Dec26.tsx** `Delay`: delete `lifts`. (The `groupLines` attach fix in G covers any future lift.) |
| B19 | P2B · 142.92-148.01 · 824.17-829.26 | Same report p.21: "A team from METR now has such access…" | k 1.1, no punch possible: the first group joins a 20 px "A" at the end of one line with the next line, and the second stroke spans the full 1300 px line | Lit line ~17 px: **unreadable on a phone** | Caption | READABILITY FIX | Drop the lone "A" stroke so "team from METR now has such access" is one 574 px group. It then gets a gentle punch (k ~1.76, cap ~26 px). Shorten the second stroke to the spoken words "roughly comparable to that which an employee". **p2b/Dec26.tsx** `Metr`: delete `{x: 1521, y: 956, w: 20, ...}`; trim the third stroke's `x`/`w` (measure from the page). **Stroke S52 removed.** |
| B20 | P2B · 60.96-73.52 (+210.02-214.25, 286.02-296.72) · 742.21-754.77 (+891.27, 967.27) | "THE PACT — a set of agreements" (the film's own charter card) | Flat card, light only | ~60 px · ~12 s | n/a (fiction) | KEEP | None. |
| B21 | P3B · ~82.7 (telehealth) · ~1291.6 | Real citations (KDIGO 2024 etc.) as lines in a clinical UI | UI motion: citation chips lift to the records | Small chips; not a paper page | In chips | KEEP | Out of scope (UI, not a page). Listed so nothing is missed. |
| B22 | P6 · 168.08-175.72 · 2258.70-2266.35 | The Pact charter, two leaves (fiction) | Flat leaves, one light; clause written in | Headings ~30 px · 7.6 s | n/a | KEEP | None. |
| B23 | P7 · 59.28-63.17 · 2410.53-2414.42 | "Your representative · public record" (illustrative) | Card slides in, flat | ~40 px · 3.9 s | n/a | KEEP | None. |
| B24 | P7 · 63.17-65.31 · 2414.42-2416.56 | Ballot paper (illustrative) | Slides in, marked, folded into the box | ~36 px · 2.1 s | n/a | KEEP | None. |
| B25 | P7 · 72.10-74.41 · 2423.35-2425.66 | Letter to a representative (illustrative) | Slides in; the question is written | ~30 px | n/a | KEEP | None. |

Not a paper beat: the cold open's Wells line (OPENING 0-10.5, type/WellsEarth) gets a light sweep at 5.3-6.9 s of its own clock. It is a light on typeset words, not a pen on paper, so it is left out of the stroke list. Add it to the stroke list only if Geoff wants a sound on it.

## Highlighter strokes (54, from the code's own timing; also sfx/light/highlighter_strokes.csv)
- `start_s` is section-local (OPENING clock for the cold open; SECTION-A on its paced warp clock; P2A = Part Two seconds; P2B = Part Two seconds - 226.601). `film_s` adds the section's film start.
- The pen advances on twos (`hlTwos`), so the first ink can appear up to 2 frames (0.083 s) after `start_s`. Sweeps start fast and ease into the stop (`penEase`). Put the sound's attack on `start_s`.
- `px` is the stroke length on screen at 1080p at mid-sweep in v7 (camera punch included). Global fix G shortens most of these.
- Timing changes from the fixes: **S12 moves ~+0.7 s (B05)** and **S52 is removed (B19)**. Every other start and duration is unchanged.
- Strokes that run straight on (gap of 0.1 s or less, or overlapping) can share one sound: S01/S02 (cold open, overlapping by 0.16 s), S06-S08 (METR report title), S13/S14, S15/S16, S20/S21, S32/S33, S34/S35, S37/S38, S39/S40, S45/S46, S47/S48, S50/S51, and S52/S53.

| # | section | beat | start_s (section) | dur_s | film_s | px (v7) | text | change from fixes |
|---|---|---|---|---|---|---|---|---|
| S01 | OPENING | open survey (PaperBeat) | 20.917 | 0.80 | 20.917 | 1699 | Advanced AI according to 1,580 researchers: uncertain, unsafe, and (title l.1) | px ~1300 after fix B01 |
| S02 | OPENING | open survey (PaperBeat) | 21.557 | 0.80 | 21.557 | 645 | sooner than we thought (title l.2) | px ~500 after fix B01 |
| S03 | SECTION-A | A10-paper | 53.280 | 1.26 | 102.239 | 1104 | Measuring AI Ability to (METR title l.1) |  |
| S04 | SECTION-A | A10-paper | 54.439 | 1.20 | 103.398 | 1579 | Complete Long Software Tasks (METR title l.2) |  |
| S05 | SECTION-A | A10-paper | 60.589 | 1.10 | 109.548 | 1511 | The post-2023 doubling-time is 131 days (METR TH1.1 post) | px shrinks (punch capped) |
| S06 | SECTION-A | A12-paper (METR report) | 75.092 | 0.45 | 124.050 | 1497 | Independent Assessment (METR report title l.1) |  |
| S07 | SECTION-A | A12-paper (METR report) | 75.542 | 0.45 | 124.500 | 1476 | of AI R&D Acceleration at (title l.2) |  |
| S08 | SECTION-A | A12-paper (METR report) | 75.992 | 0.50 | 124.950 | 1571 | Anthropic in October 2026 (title l.3) |  |
| S09 | SECTION-A | A12-paper (METR report) | 77.201 | 0.55 | 126.159 | 716 | November 5, 2026 (METR report date) | px ~300 after fix B04 (no punch) |
| S10 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 84.299 | 0.60 | 133.257 | 648 | December 2026 (cover title, AI R&D Risk Update) |  |
| S11 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 84.999 | 0.40 | 133.957 | 561 | December 10, 2026 (cover date) | px ~200 after fix B05 (no punch) |
| S12 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 86.149 | 0.75 | 135.107 | 1112 | we have crossed this threshold (p.17) | MOVES if fix B05 adopted: start on "threshold" (about +0.7 s); recompute |
| S13 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 89.799 | 0.60 | 138.757 | 825 | sooner—and with less generally capable (p.17) |  |
| S14 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 90.399 | 0.45 | 139.357 | 581 | AIs—than we had expected. (p.17) |  |
| S15 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 92.499 | 0.80 | 141.457 | 1439 | the acceleration we observe in late 2026 seems likely to be substantially (p.15) |  |
| S16 | SECTION-A | A12-paper (Anthropic R&D Risk Update) | 93.299 | 0.25 | 142.257 | 222 | AI-driven, (p.15) |  |
| S17 | SECTION-A | A18-good (I. J. Good card) | 146.884 | 1.25 | 195.842 | 560 | “intelligence explosion,” (I. J. Good, 1965, p. 33; typeset card) |  |
| S18 | P2A | P2-007b leaked answer | 67.837 | 0.55 | 522.503 | 680 | December 2026 (Alignment Risk Update cover) |  |
| S19 | P2A | P2-007b leaked answer | 72.907 | 0.50 | 527.573 | 563 | with a leaked answer, (p.34) |  |
| S20 | P2A | P2-007b leaked answer | 75.067 | 0.25 | 529.733 | 139 | 59% (p.34) |  |
| S21 | P2A | P2-007b leaked answer | 75.307 | 0.25 | 529.973 | 121 | 17% (p.34) |  |
| S22 | P2A | P2-007b leaked answer | 76.817 | 0.60 | 531.483 | 660 | more realistic deployment-like variants, (p.34) |  |
| S23 | P2A | P2-007b leaked answer | 77.627 | 0.50 | 532.293 | 560 | less realistic evaluation-like ones). (p.34) |  |
| S24 | P2A | P2-009b read very little | 94.298 | 0.90 | 548.965 | 873 | and we read very little of our total internal traffic ourselves. (p.11) |  |
| S25 | P2A | P2-013a paper+lattice | 128.016 | 0.70 | 582.683 | 388 | November 2026 (lattice paper date) | px smaller after fix B12 (no punch) |
| S26 | P2A | P2-013a paper+lattice | 131.314 | 0.85 | 585.981 | 1329 | Galactic quasi-polynomial quantum algorithms (title l.1) |  |
| S27 | P2A | P2-013a paper+lattice | 132.144 | 0.60 | 586.811 | 897 | for integral and module lattices (title l.2) |  |
| S28 | P2A | P2-015 statements | 141.773 | 0.45 | 596.440 | 509 | December 2, 2026 (ONCD/NSA/CISA statement date) | px smaller after fix B13 (no punch) |
| S29 | P2A | P2-015 statements | 142.763 | 0.50 | 597.430 | 1024 | NATIONAL SECURITY AGENCY | px smaller after fix B13 (no punch) |
| S30 | P2A | P2-015 statements | 143.807 | 0.70 | 598.474 | 1313 | OFFICE OF THE NATIONAL CYBER DIRECTOR | px smaller after fix B13 (no punch) |
| S31 | P2A | P2-015 statements | 145.647 | 0.90 | 600.314 | 1787 | CYBERSECURITY AND INFRASTRUCTURE SECURITY AGENCY | px smaller after fix B13 (no punch) |
| S32 | P2A | P2-015 statements | 148.615 | 0.90 | 603.282 | 1084 | do not present an immediate and widespread threat to that |  |
| S33 | P2A | P2-015 statements | 149.515 | 0.35 | 604.182 | 273 | cryptography. |  |
| S34 | P2A | P2-015 statements | 152.167 | 2.70 | 606.834 | 1488 | NSA advises National Security Systems (NSS) owners, operators, and vendors to immediately accelerate the (NSA release) |  |
| S35 | P2A | P2-015 statements | 154.967 | 0.70 | 609.634 | 663 | transition to post-quantum cryptography (PQC). (NSA release) |  |
| S36 | P2A | P2-015 statements | 160.538 | 0.60 | 615.205 | 572 | Anthropic and OpenAI (labs statement, 5 Dec) | px smaller after fixes B15/B16 (reframed) |
| S37 | P2A | P2-015 statements | 162.218 | 0.25 | 616.885 | 246 | We have (labs statement) | px smaller after fixes B15/B16 (reframed) |
| S38 | P2A | P2-015 statements | 162.468 | 0.60 | 617.135 | 895 | restricted access to these findings, (labs statement) | px smaller after fixes B15/B16 (reframed) |
| S39 | P2A | P2-015 statements | 164.844 | 0.50 | 619.511 | 1012 | Amazon, Anthropic, Apple, Cloudflare, (companies statement) | px smaller after fixes B15/B16 (reframed) |
| S40 | P2A | P2-015 statements | 165.344 | 0.55 | 620.011 | 1176 | Google, Meta, Microsoft, OpenAI, and Oracle: (companies statement) | px smaller after fixes B15/B16 (reframed) |
| S41 | P2A | P2-015 statements | 166.824 | 0.45 | 621.491 | 649 | We strongly support the (companies statement) | px smaller after fixes B15/B16 (reframed) |
| S42 | P2B | P2-023c delay + 14-day wait | 32.242 | 0.55 | 713.492 | 655 | December 2026 (AI R&D Risk Update cover) |  |
| S43 | P2B | P2-023c delay + 14-day wait | 34.563 | 0.55 | 715.813 | 456 | delay this training run (p.20) |  |
| S44 | P2B | P2-023c delay + 14-day wait | 36.363 | 0.50 | 717.613 | 441 | by at least six weeks, (p.20) |  |
| S45 | P2B | P2-023c delay + 14-day wait | 37.373 | 0.30 | 718.623 | 181 | from November (p.20) |  |
| S46 | P2B | P2-023c delay + 14-day wait | 37.673 | 0.40 | 718.923 | 227 | 2026 to January 2027, (p.20) |  |
| S47 | P2B | P2-023c delay + 14-day wait | 38.223 | 0.40 | 719.473 | 249 | strengthen the security (p.20) |  |
| S48 | P2B | P2-023c delay + 14-day wait | 38.623 | 0.50 | 719.873 | 403 | measures protecting its model weights (p.20) |  |
| S49 | P2B | P2-023c delay + 14-day wait | 41.416 | 0.55 | 722.666 | 464 | for the first 14 days after training each model (p.21) |  |
| S50 | P2B | P2-023c delay + 14-day wait | 42.156 | 0.70 | 723.406 | 509 | we will not apply that model to research aimed at (p.21) |  |
| S51 | P2B | P2-023c delay + 14-day wait | 42.856 | 0.60 | 724.106 | 561 | improving the capabilities of future frontier AI models. (p.21) |  |
| S52 | P2B | P2-030d METR access | 143.087 | 0.12 | 824.337 | 24 | A (end of line, p.21) | REMOVED if fix B19 adopted |
| S53 | P2B | P2-030d METR access | 143.187 | 0.75 | 824.437 | 397 | team from METR now has such access (p.21) |  |
| S54 | P2B | P2-030d METR access | 144.967 | 0.85 | 826.217 | 888 | and systems roughly comparable to that which an employee assessing risk would have. (p.21) |  |
