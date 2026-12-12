# QA review: Part Three (film 16:43–24:46, P3A + P3B), 12 Dec 2026

Source: `renders/FILM/Dawn_full_20261212_0001.mp4` (P3A_v10 at 1003.42 s, P3B_v07 at 1211.67 s). A frame every 1.0 s from the 960 px proxy (484 frames, 54 contact sheets), each checked against `vo/P3/*.words.json` in film time. Suspect frames were checked at full size. The joins were checked frame by frame and with 10 ms audio windows.
Severity: A = clearly broken · B = polish · C = taste.

## Issues

| Film time | Sev | What | Cause (code) | Fixed? How |
|---|---|---|---|---|
| 18:28–18:35 | A | Early targets: the leader of each new label cuts through the label above it ("more │energy", "water │cheaply"). The four-step stair also puts rows 3–4 (y 926 / 966) in the subtitle band. | `p3a/Science.tsx` Specimens: left-aligned stair, leader *i* drops to row *i* | Yes. Two staggered rows (y 846 / 886), each label centred under its own leader. No leader crosses a label any more. |
| 19:00–19:12 | A | Virtual cell captions ("living cells…", "the virtual cell…", "its predicted effect…") at y 930 / 968, inside the subtitle band. The left caption is hard to read on the bright culture. | `p3a/Science.tsx` Cell | Yes. Captions moved to y 842 / 880 and the bottom floor deepened (0.8 → 0.6 at 22 % → 0 at 36 %). |
| 20:35–20:37 | A | "Nigeria 185,000" and "DR Congo 68,000" sit on the Caribbean and northern South America. The Colombia site square shows through "68,000". | `p3b/Pushback.tsx` burden labels (plain text over the map) | Yes. Both labels now sit on the Outbreak map's label chip (`rgba(10,18,28,0.85)`, 4×8 padding, r 6). |
| 20:36–20:39 | A | "AI-run rearing + release sites / rear → sort → release" runs across Indonesia, over the sites it names. | `p3b/Pushback.tsx` `hubLab` at 62 E, 6 S | Yes. Moved to the open Pacific off Peru (86 W, 10 S) and right-aligned. Clear of land and sites. |
| 20:37–20:56 | A | Counter "today's malaria deaths in cleared land / n %" overlaps southern Australia and New Zealand. | `p3b/Pushback.tsx` counter | Yes. Counter sits on the same chip (0.92). |
| 20:50–20:53 | A | Part b title "Most of those deaths are small children" runs into the source line at top right. | `p3b/Pushback.tsx` Source at top 88 | Yes. Part b source moved to top 150, below the title line. |
| 22:44–22:51 | A | "brain starved of blood" runs over the skull rim of the CT, so part of the label can't be read. | `p3b/Review6.tsx` HeartStroke, plain `Lab` | Yes. Now on the heart label's dark chip (`rgba(0,0,0,0.75)`). |
| 23:59–24:05 | A | "here, gains several times larger" and its why-line lie over Australia, Tasmania and the islands. | `p3b/Review6.tsx` Lowest | Yes. The text block sits on the map-label chip. |
| 17:57.4 | B | River → Binder's estimate: the two titles dissolve on top of each other (~0.3 s of garbled title). | `p3a/River.tsx` `est` fade starts at B+19.92 while Binder's title leaves at B+19.6–20.2 | Yes. `est` now fades in from B+20.2 to 20.8, after Binder's title has gone. |
| 18:39–18:49 | B | "quantum computers that correct their own errors · forecast" wraps, leaving "forecast" alone on a second line. | `p3a/Science.tsx` Quantum, w 900 | Yes. Width 980, so it fits on one line. |
| 20:49.5 | B | Gene drive: "proven first · no gene drive has been released in the wild" dissolves on top of the "today: confined to labs…" box. | `p3b/GeneDrive.tsx`, box fades with `1 - proven` | Yes. The box fades out (37.75–38.05) before "proven" fades in (38.05). |
| 20:13–20:22, 20:56, 21:14–21:20 | B | `Says` mono lines ("malaria, 2024 · WHO…", "health workers short by 2030…") are faint on bright footage (SEM, nurses' caps). | `p3b/kit.tsx` Says floor 0 → 0.72 from 52 % | Yes. Floor 0 → 0.85 from 45 %. |
| all P3A shots | B | P3A source and credit lines sat at the bottom (y ≈ 1036–1058, G9 band); trials "caught on the computer" at y 900. | `p3a/Science.tsx` Source, `p3a/River.tsx` `sl`, `p3a/Intro.tsx` | Yes (coordinator request). All moved top-right, right-aligned and wrapped like P3B's kit Source (intro under the SIMULATION tag; river at top 52; trials at top 22, narrow, clear of both titles); "caught on the computer" to y 860. Checked on 16 stills across P3A. |
| 17:37.5 | B | The Goldbach figures caption shows ~1 s before Goldbach appears, while only Riemann is on screen. | `p3a/River.tsx` `sl(... T_OUT ...)` | No (minor). |
| 17:58.5–18:00.5 | B | After the river fades: ~1.5 s of nearly empty frame (title plus the fading decade band) under "Binder estimates…", before the careers key arrives. | `p3a/River.tsx` staging | No. Intended breath; could be tightened. |
| 20:12–20:22, 22:03–22:09, 20:58–21:00 | B | Low-contrast small text on bright images: the SEM credit at top right, the women clip credit (white on white), the TB subline over bright bacteria. | `p3b/kit.tsx` Source; `p3b/TbFlu.tsx` | No. Credits could go to the description (G2). Geoff's call. |
| 21:07–21:10 | B | Antibiotics timeline: the dotted "today" line splits "first │new classes in decades"; the tetracyclines leader grazes "aminoglycosides"; "glycopeptides" is crowded. | `p3b/TbFlu.tsx` Antibiotics | No (minor, readable). |

No typos found. No wrong numbers against the narration or the data: 167 / 284 years, 95 of 300, 32 of top 100, 12,000–35,000 = 300–875 careers, 7 → 11 of 24, 610,000, 1 in 10, 7–10 years, 350,000, 9.1 + 7.0 = 16 M, 1 in 5 → 1 in 2, 5.5 M / 37 M, 73.2 → +3–4 vs 75.8, 8.9 → 18.5 weeks, +15 years. No visual is more than 0.5 s off its words.

## Joins

| Join | Picture | Audio | Verdict |
|---|---|---|---|
| P3A → P3B, 20:11.67 (1211.67) | Hard cut from the walking-implant clip to the malaria SEM. No black or stray frame. | Digital silence 1210.97 → 1211.69. "Malaria" onset at 1211.74. No pop; the largest sample step (0.26) is inside speech at 1212.88. | OK |
| P3B → P4, 24:46.08 (1486.08) | Held ageing chart (2 s tail), hard cut to the Part Four card (heat Earth, title fades in). No black or stray frame. | Digital silence 1483.86 → 1487.2 (end of L87 → "Part Four"). No pop. | OK. Same as the P4 / P5 / P6 Part ends. Only P2B fades to black before its card (C, consistency). |

Loudness: the highest sample peak in 16:43–24:46 is −4.2 dBFS at 23:57.6 (L85). The film's +0.3 dBFS true peak is **not** in this range.

## Scan hits in range (docs/qa_film_scan_20261212.txt)

| Hit (s) | What it is | Verdict |
|---|---|---|
| black 1003.17–1003.46, silence 1001.24–1004.51 / 1006.56–1009.29 | P2B fade-out, then the Part Three card pause (L63 at 1004.42; 2.5 s after the title by design) | intended |
| black 1009.17–1012.46 | Intro: "in the run this film follows" alone on black, then the 2030 cubes fade in on "twenty thirty" | intended (v06 intro) |
| black 1019.96–1022.17, 1025.33–1025.71, 1039.21–1039.96, 1057.96–1058.46 | The river chart on black (fade in, Lean pan, Goldbach pull-out) | intended |
| freeze 1032.71 (2.6 s) | Riemann frame held while the prime ticks draw | intended |
| black 1078.67–1081.71, freeze 1084.71 (3.4 s) | River → researcher-years. The chart is held to the lab cut | intended (see the B item at 17:58) |
| black 1096.29–1102.5, freeze 1096.29 (4.2 s) | Inverse-design curve on black, held until "wanted" | intended |
| black 1152.38–1153.04, freeze 1158.67 (4.1 s), freeze 1177.04 (6.25 s) | Trials chart in, then held while explained ("such as an immune reaction" lands at 19:41.5) | intended (the 6 s hold is long, C) |
| black 1231.12–1231.38 | Fresno chart fades in | intended |
| black 1266.75–1267.21, freeze 1267.71 (2.75 s) | Antibiotics timeline in and held | intended |
| freeze 1282.5 (4.7 s) | Telehealth phone, the first message being typed (small changes) | intended |
| black 1300.42–1300.83, freeze 1300.79 (2.7 s) | Wearables: the watch alone on black (v07, slower by request) | intended |
| freeze 1316.42 (2.6 s) | Outbreak map held on "day 5" | intended |
| black 1337.71–1338.17, freezes 1344 / 1348.21 | Endometriosis calendar in and held | intended |
| black 1351.71–1352.0, freeze 1353.29 | Cervical dots in and held on 350,000 | intended |
| freeze 1379.08 (4.25 s) | Blood-pressure grid held at 1 in 5 until "half" | intended |
| black 1417.46–1421.96, freezes 1417.46 / 1424.33 / 1427.83 | Deaths-averted chart on black, curve drawing (thin line under the freeze threshold), held | intended |
| black 1430.33–1432.5, freeze 1433.38 | Life-expectancy chart in and held | intended |
| black 1458.04–1458.5, freeze 1459.17 | Mice chart in and held | intended |
| black 1473.92–1474.83, freezes 1475.21 / 1479.04 / 1482.21 | Ageing chart in, built, held through the 2 s Part tail | intended |
| silence 1483.86–1487.2 | End of L87 → Part Four card | intended |

None of the hits is an error.

## For Geoff (taste, C)

- 23:32: "drugs that stop cancer" is dated **Jun 2040** while the voice says "by 2040". Keep, or move it to late 2039?
- 21:22–21:34: the telehealth records are dated **Jun 2032** under "By 2030" (illustrative patient).
- 19:23–19:43 trials: lane B shows "caught on the computer: 10" plus 24 dosed, so 34 candidates, against 24 in lane A. It reads, but a sharp viewer may count.
- 19:37–19:43: the trials chart holds ~6 s with only a caption change.
- Part ends: P3B (like P4, P5, P6) hard-cuts to the next Part card. P2B alone fades to black first. Pick one convention?

## Code changed (Part files only; no shared lib/kit files touched)

`motion/src/p3a/River.tsx`, `motion/src/p3a/Science.tsx`, `motion/src/p3a/Intro.tsx`, `motion/src/p3b/Pushback.tsx`, `motion/src/p3b/Review6.tsx`, `motion/src/p3b/GeneDrive.tsx`, `motion/src/p3b/kit.tsx` (P3B's own kit). `npx tsc --noEmit` is clean. Each fix was checked on a still rendered from the Part entries.
Re-render jobs queued: `render_queue/jobs/9k3_P3A_v11.sh`, `render_queue/jobs/9k4_P3B_v08.sh`.
