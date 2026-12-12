# QA review: film 24:46–34:28 (Part Four "The Engine", Part Five "The Hands")

Film: `renders/FILM/Dawn_full_20261212_0001.mp4` (P4 1486.08–1757.75 s, P5 1757.75–2068.42 s). Method: one frame per second from the
960 px proxy (583 frames, 49 contact sheets, every sheet viewed against the narration words playing then, from vo/P4, vo/P5
words.json), full-resolution stills for every suspect, 6 fps sheets and audio sample analysis at both joins. Fixes verified with
Remotion stills from the Part-only entries; `npx tsc --noEmit` clean.

Severity: A = clearly broken · B = polish · C = taste (Geoff's call).

## Issues

| Film time | Sev | What | Cause (code) | Fixed? How |
|---|---|---|---|---|
| 25:52–25:54 | A | The bet: "then it decays slowly" is struck through by the red dashed line | `p4/Charts.tsx` Bet, label at peak +30 px | Yes: label moved to peak +95 px, under the falling line |
| 26:03–26:06 | A | Price of a panel: the "$0.34 a watt" tag at the line's head runs under the Blender panel placeholder ("$0.34 a w") | `p4/Charts.tsx` Price, plot right edge 1150 vs slot at x 1250 | Yes: plot right edge 1150 → 1030 (both panels), tag box sized to its text; the tag now ends at x ≈ 1236 |
| 27:29–27:32 | A | A new power line: the three "day" cells fold onto one spot (d1/d2/d3 overprinted; the review panel looks empty) | `p4/Grid.tsx` Route, every cell's fold target `xf` was the same x | Yes: d1–d3 land side by side, centred in the panel |
| 27:28–27:32 | A | "60 routes weighed · one chosen" runs off its 300 px box ("one ch…" lost on the terrain) | `p4/Grid.tsx` Route, box width | Yes: box 370 px |
| 31:22–31:27 | A | Molten oxide electrolysis: "oxygen out" overprints the source line | `p5/Code.tsx` Moe (x 1060, y 210) | Yes: moved to x 1120, y 262, right of the bubble column |
| 31:25–31:30 | A | "today: pilot cells only" and "mid-2030s, in this version: industrial scale" sit at y 1000, in the subtitle band | `p5/Code.tsx` Moe | Yes: both at y 858 |
| 34:20–34:22 | A | Debris: "decades of debris from earlier launches" overprints "robots capture the big pieces" (both top-left) | `p5/Debris.tsx` (kit Label at the same spot as the panel Lab) | Yes: the shared line sits low and centred across both panels (top y 822, clear of the stage drawing) |
| 33:00–33:02 | A | "precision fermentation" appears on "microbes", 1.5 s after the words; its sub-line is unreadable on the white lab wall | `p5/Footage.tsx` Lab, cue on "microbes" | Yes: cue on "Precision"; a top shade (same grammar as Floor) under the label |
| 25:50–25:54 | B | The bet: the amber "clean" fill and line run ~1.4 years past the axis end (x 2085), beyond the red one | `p4/Charts.tsx` Bet, `gEnd` unclamped | Yes: clamped to the axis end |
| 28:05–28:07 | B | Chips, stacked: the 1 mm ruler strikes through the source line | `p4/Chip.tsx` (ruler top y 160, source y 206) | Yes: black halo on the source line, the ruler passes behind it |
| 28:41–28:45 | B | lithium: white label and sub-line on white footage, sub-line illegible | `p4/shots.tsx` 027 + kit Label shade | Yes: kit `Label` gets an optional `deep` shade (same gradient, darker); used here |
| 29:10–29:17 | B | ITER: "first fusion power plants under construction by 2040" hard to read on the bright yellow hall | `p4/shots.tsx` 031 | Yes: `deep` shade (measured ~30 % darker under the label). The plate stays busy: see C list |
| 30:23–30:25 | B | Humanoid robots built: heads of the top line's robots touch the source caption | `p5/Review5.tsx` Lines (top 240) | Yes: lines start at y 262 (bottom line y 850) |
| 28:23–28:26, 28:47–28:51 | B | "×85", "×4,556" (How it fits) and "×10" (plasma) render with a heavy, fallback-looking × glyph; the same glyph in HTML text (27:55 "4,500×") is fine | Archivo × in SVG text (`charts/ChartKit` Tag, shared) | No: shared font/lib issue, probably film-wide; needs one lib-level fix |

Counts: A 8 (all fixed) · B 6 (5 fixed, 1 left: shared ×) · C 14 (below).

## Joins

| Join | Picture | Audio | Verdict |
|---|---|---|---|
| P4 → P5, 29:17.75 | ITER held 2 s after the last word (label fades 0.4 s before the end), hard cut to the P5 card globe; title fades in 29:18.1–29:18.4; card exits through CardExit into the tower clip at ~29:23 | Digital silence 29:15.7–29:18.8 on both sides of the cut (VO-only mix), "Part Five" at 29:18.75; no step or click at the cut | OK, same pattern as every Part join |
| P5 → P6, 34:28.42 | Orbit/beam shot held 2 s, hard cut to the P6 card globe, title fades in | Silence 34:26.2–34:29.5 across the cut; no click | OK |

Loudest sample in 24:46–34:28: −4.1 dBFS (26:39.6); the film's +0.3 dBFS true peak is not in this range.

## Automated scan hits in this range (docs/qa_film_scan_20261212.txt)

| Hit (s) | What it is | Verdict |
|---|---|---|
| silence 1483.9–1487.2, 1489.1–1491.9 | P4 card pre-roll and pause after "The Engine." | intended |
| freeze 1514.5 (2.7 s) | one 1 TW disc held before the 17 discs fill | intended (held chart) |
| freeze 1532.75 (3.3 s) | P4-004b placeholder (turbine stack) | intended placeholder |
| freeze 1536 (7.8 s), 1543.8 (5.8 s) | The bet, slow line build (changes below the detector threshold) | intended |
| freeze 1572.2 (4.6 s), 1580.5 (2.7 s) | solar fleet passed 3 TW, then the 2025 share grid | intended (held chart) |
| freeze 1585 (5.3 s) | robots-install-solar placeholder | intended placeholder |
| freeze 1628.7 (5.4 s), 1634.1 (3.5 s) | Power lines, Earth-to-Sun bar growing slowly | intended |
| freeze 1654.9 (2.5 s), 1659.1 (3.5 s) | transformer and solid-state placeholders | intended placeholders |
| freeze 1668.1 (2.9 s), 1704.0 (2.5 s), 1742.3 (5.8 s) | supergrid map, How it fits, Fusion gain (held) | intended |
| silence 1755.7–1758.8, 1761.0–1763.8 | P4 tail + P5 card, pause after "The Hands." | intended |
| black 1772.2 (1.6 s) | "A better factory, designed": dark ground, title and first rooms drawing on "superintelligence" | intended build |
| black 1778.1 (0.5 s), 1807.6 (0.5 s), 1817.7 (0.8 s), 1973.1 (0.25 s), 2032.8 (0.5 s) | dark charts fading in (ground breaks, capacity, robots built, minerals, wells) | intended |
| freeze 1787.9 (5.9 s) | future SEZ placeholder | intended placeholder |
| freeze 1879.4, 1882.2, 1896.2, 1904.1 | electrolysis diagram (small motion), plant map holds | intended |
| freeze 1908.1 (12.2 s) | modular chemical plant placeholder | intended placeholder (longest static stretch: C) |
| black 1926.5 (2.9 s) + freezes 1929.7–1940 | desalination chart: dark, title fades in on "Turning seawater", bars on "under forty cents" | intended build (C: near-black for ~2 s) |
| freeze 1974.4 (3.0 s) | one-in-four tonnes | intended |
| black 1999.8 (3.1 s) + freeze | farmed animals: title on "the end of factory farming", dots on "tens of billions" | intended build (C) |
| freeze 2034.0 (5.4 s) | lifting a tonne, energy well held | intended |
| freeze 2044.7 (7.0 s), 2051.8 (5.4 s) | launcher and tug placeholders | intended placeholders |
| silence 2066.2–2069.5, 2071.4–2074.3 | P5 tail + P6 card | intended |

No error among the scan hits. Placeholders (P4-004b, solar panel slot, 009, 013r, 017, 018, 019; P5-004b, 018, 030b, 031) all
carry their text, readable, and match the narration playing under them.

## C-level / taste items for Geoff

1. 29:42 "ground breaks · 4.5 years" (CEQ average, sourced) while the narration says "five years of permits, reviews and lawsuits".
2. 32:30–32:38 "North Africa to the Gulf / bare sand today, in this version lined with greenhouses" sits on the Almería (Spain) image; it can read as if the picture were North Africa.
3. 30:01–30:04 "it builds the machines / installs them / tests them / starts production" over a human electrician (stand-in clip) just before "while people set the goals".
4. 27:00–27:05 the sunlight map opens on "The grid costs almost as much as the panels", 4 s before "the sunniest land" (the approved hold).
5. 29:10–29:17 the ITER plate is busy and bright; even with the deeper shade the label is only moderately legible. A darker grade of the plate would help.
6. 33:38–33:42 "four astronauts around the Moon" / "first crewed flight there since 1972" start over the white Orion capsule; legible, busy.
7. 32:45–32:47 "cargo ships on small reactors" sub-line ("in this version") low contrast on the bright shipyard.
8. Part cards (24:46, 29:18): the Gap Ruler year labels 2035/2040 are brown on the bright globe, low contrast (shared type/HeatFrames).
9. Placeholders come in three looks: P4 kit light grey, lib Placeholder dark grey (P4-004b, 013r), P5 dark slate.
10. 31:48–32:00 the chemical-plant placeholder is static for 12 s (until the Midjourney still).
11. 34:17–34:22 the debris source caption ("Ground-laser debris removal…") sits in the left (robot) panel though it is about the right one.
12. 32:06–32:08 and 33:20–33:22: dark charts open on ~2 s of near-black with only a title before the data lands on its words.
13. 31:29 the sixth electrolysis cell sits at the frame's right edge.
14. 27:55 counter lands on "4,500×" while How it fits and its source say ×4,556 (rounding matches "roughly four and a half thousand").

## Files changed

- `motion/src/p4/Charts.tsx` (Bet label + clamp, Price plot width + tag box), `p4/Grid.tsx` (Route day cells, day box),
  `p4/Chip.tsx` (source halo), `p4/kit.tsx` (Label `deep` prop, additive), `p4/shots.tsx` (027, 031 use `deep`).
- `motion/src/p5/Code.tsx` (Moe labels), `p5/Debris.tsx`, `p5/Footage.tsx` (Lab), `p5/Review5.tsx` (Lines).
- No shared lib files touched.
- Jobs queued (not started): `render_queue/jobs/9k5_P4_v09.sh` → renders/P4/P4_v09.mp4, `render_queue/jobs/9k7_P5_v08.sh` → renders/P5/P5_v08.mp4
  (frame counts from vo/P4, vo/P5 lines.json as in 9h5/9h7; audio unchanged).
