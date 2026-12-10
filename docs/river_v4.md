# Timeline River v04 (P3A, L65–L67; review 3 r3-river)

Geoff: "Really good, but a lot of the information on the page is small. Make sure it's not too messy. Do viewer analysis…"
Code: `motion/src/p3a/River.tsx`. Stills: `review/options/river/` (`v03_before_f*` vs `v04_after_f*`, P3A frame numbers; 960 px = half size, so halve every px figure below when viewing).
Viewer model: a typical YouTube viewer on a 13–15" laptop at 1080p. Reading while listening, about 3 words a second, one thing at a time; anything under ~24 px at 1080p is texture, not text.

## Narration (Part time = L65 5.773 s + word time; L67 47.302 s + word time)

L65: "By 2030 machines … [9.20] mathematics … [14.56] Levent Alpöge … [18.40] Riemann hypothesis … [22.64] prime numbers … number line … [25.80] eighteen fifty-nine. … [28.48] seventeen million lines of code that a computer can check, … confirmed it within a [35.76] day. [36.76] Alpöge says he is still working to absorb the mathematics it draws on."
L67: "… Damon Binder tracks the [2.24] three hundred most-studied open problems … in a normal year about [7.36] one percent … [9.56] Since May 2026, almost a [11.96] third … have fallen. … [14.24] thirty-two of the top hundred, more than the previous [17.20] three decades managed combined. … between [23.68] twelve thousand and [25.08] thirty-five thousand researcher-years of work."

## Iteration 1: what a viewer catches in v03

| Beat (s on screen) | On screen (px at 1080p) | Viewer catches | Problem |
|---|---|---|---|
| "mathematics" (5 s) | header 17 px, 80 chars; Goldbach/Waring 30 px; axis years 15 px | "Goldbach 1742" | header and years unreadable |
| Alpöge (4 s) | name 32 px; "released 20 Nov 2026 · Lean archive audit: arXiv…" 17 px | the name | sub-line unspoken, unreadable |
| Riemann (8 s) | name 30 px; ζ statement 24 px mono typed on; primes 15 px | "Riemann hypothesis", "1859" | statement unspoken and competes with "how primes are spread"; prime numbers too small |
| 17 million (8 s) | 46 px figure; caption 22 px; "17 strands × 1,000,000" 17 px; "✓ accepted by Lean's kernel / within a day" 30 px; "Lean FRO · Mathlib Initiative" 17 px; "Alpöge, reading" 17 px | "17,000,000", "within a day" | half the text too small; "kernel" jargon not spoken |
| 300 (7 s) | 64 px "300"; header 17 px; **36 problem names at 15 px** + 4 band counts 12 px + 18 names 10.5 px | "300", "a lot of lines" | the right column is a wall of tiny text: the "messy" Geoff saw |
| falls (5 s) | "95 of 300 …" 24 px; "88 by AI · 7 by people" 22 px; two 14 px legends; names at 24 px on a 21 px pitch (overlap) | "95", lines turning green | unspoken figures, legends, overlapping names |
| top 100 (3 s) | "32 of the top 100" 30 px; 16 px note on "1 top-ten solve…"; six rings | "32 of the top 100" | note and rings unreadable |
| three decades (4 s) | two 21 px labels | the shaded span | labels too small |
| researcher-years (8 s) | "12,000 – 35,000" 64 px; fit note 15 px; chart ticks 14 px; team label 18 px changing every frame (1,000 → 100 → 400 people); curves; hairline note 16 px | "12,000 – 35,000" | the chart is a second graphic with moving numbers; nothing below the big figure is readable |

Typical viewer's takeaway from v03: "a river of problems; Riemann solved with 17 million lines; 300 problems, about a third fell; 12,000–35,000 years". Everything else on screen was noise.

## Iteration 2: cut to what is spoken or needed, set a type scale

Type scale (`TY` in River.tsx): source 18 · labels 28 · body/titles 32 · key figures 48 · hero figures 72 px. Nothing a viewer must read is under 28 px; the source line is the only small text.

- **Cut:** the 36-name label column (only "Riemann hypothesis", the hero, stays named), band counts and the 18-name list, "origins not published", the ζ statement, "17 strands × 1,000,000", "Lean FRO · Mathlib Initiative", "88 by AI · 7 by people", both legends, the "31 + 1" note and the six rings, the iso-effort curves, the chart's tick numbers and axis title, the "1 mathematician alone" hairline.
- **Moved to the source line:** rank-order note and colour key, 32 = 31 + 1, Binder's fits for the 88, 1 dot = 10 researcher-years, the arXiv audit.
- **Rewritten in spoken words:** "Open problems in mathematics / each line starts in the year its problem was posed" (32/28); "✓ confirmed within a day / by the Lean and Mathlib teams" (48/28; names Lean, as the new L65 does); "a normal year: about 1%"; "almost a third" at the ⅓ mark; "32 of the top 100" (48); "previous three decades: fewer than 32" vs "since May: 32" (32); "12,000 to 35,000 researcher-years" (72/40).
- **Bigger:** axis years 28 px with ≥190 px spacing; primes 24 px; "since May 2026" 28 px; "Alpöge, still reading" 28 px.
- **Researcher-years simplified** to one rectangle: 100 mathematicians full time (height) × years back from today (width), dots = area. It grows to 120 years on "twelve thousand" and stretches to 350 on "thirty-five thousand"; one 32 px label that changes once ("… 120 years" → "… 120 to 350 years") instead of every frame.

## Iteration 3: check the stills, fix what still collides

- "since May 2026" fell off the bottom when the camera zooms on the falls: pinned above the sticky axis.
- "previous three decades: fewer than 32" ran into "of 300 have fallen": split onto two right-aligned lines.
- "almost a third" sat on the strip; "32 of the top 100" overlapped it: moved below.
- The rectangle's label could run off the right edge at 120 years: clamped to end at today.
- "Alpöge, still reading" sat on the river's threads: given a black plate.
- Chart moved 24 px below the axis labels.

What a viewer now catches, beat by beat: open problems as lines from the year posed → Goldbach 1742, Waring 1770 → Alpöge, with Claude → Riemann hypothesis, posed 1859, primes on the line → 17,000,000 lines a computer can check → ✓ confirmed within a day → 300 problems, a normal year 1% → 95 of 300 fallen since May 2026, almost a third → 32 of the top 100 → previous three decades fewer than 32, since May 32 → 12,000 to 35,000 researcher-years, 100 mathematicians for 120 to 350 years. Every item is spoken or is the reading key of the picture.

## L65 re-record slot (76,000 lines)

`export const L65_76K` in River.tsx (null = off). Set it to the new take's word time of "Five" ("Five days later, another team rewrote it in seventy-six thousand lines"): under "confirmed within a day" a short mint bar appears at true scale (76,000 lines = 7.6% of one 1,000,000-line strand) with "5 days later: 76,000 lines / another team's rewrite" (48/28 px). Preview: `review/options/river/v04_slot76k_preview_f1041.jpg`. After the re-record, re-sync the L65 `A + s` times that follow "day" (reader at A+36.76, caption fades) and L67's start from `vo/P3/lines.json`.

## v05: VO v5 re-take of L65 (10 Dec)
L65 is 5.93 s longer; every L65 cue now reads the take's word times (`w(word, n)` from vo/P3/L65.words.json), so a new take re-syncs. "lines of Lean, a language for proofs that a computer can check" (32 px) names Lean as spoken. `L65_76K = w('Five')`: "5 days later, another team’s rewrite:" (32 px) on "Five"; "rewrote" → "thousand" a copy of the 17 strands squeezes into one true-scale bar (76,000 = 7.6% of one 1,000,000-line strand) while the 17,000,000 dims to a ghost; "76,000 lines" (48 px) on "seventy-six"; the reader then crawls the ghost on "Alpöge". Stills: `review/options/river/v05_*` (P3A frames, half size).
