# QA review: P6 + P7 (film 34:28–42:41), 12 Dec 2026

Source: `renders/FILM/Dawn_full_20261212_0001(_960).mp4`. P6 = film 2068.42–2323.83 (P6_v07), P7 = 2323.83–2561.33 (P7_v08).
Method: 1 frame/s contact sheets (494 frames, every sheet viewed), 86 full-res checks against `vo/P6|P7/words.json`, transitions at 8 fps, audio decoded and measured (sample and 4x true peak, ebur128).
Fixes verified with stills from the Part entries (`npx remotion` bundle + renderStill); `npx tsc --noEmit` is clean.

## Issues

Severity: A = clearly broken, B = polish. Times are film mm:ss.

| Time | Sev | What | Cause | Fixed? How |
|---|---|---|---|---|
| 34:29–34:32 | A | P6 card shows "physical · 2041" (the film now says around 2040), and the ruler's year labels sit at y ≈ 954, in the subtitle band | P6_v07 was bundled before the shared `type/HeatFrames` update (PHYS_X 2039.8, ruler at 810, CardSub) | Re-render only (job 9k8). The subtitle line was already in v07. |
| 35:40–35:48, 36:15–36:42, 37:31–38:05, 38:24 | A | Footage labels in the subtitle band (y ≈ 900–980): Gulf Stream ×2, forest, jets, limb, Pinatubo ×2, fans, rain/basalt/dissolve, rivers/locked away, boulder ×3, spreaders, "it reacts…", crops, "grinding and spreading rock" | G9 was never ported to `p6/kit.tsx` (Label, Caption and Shade still sat at the bottom) | `p6/kit`: Label top-left (110, 64) with `top` to stack a second line; Caption top-left (110, 180) with `top`/`w`; Shade darkens the top (all as in p7/kit). Stacks set in Footage.tsx and Weathering.tsx; top-left Labs moved from (64, 56) to (110, 64). |
| whole P6 | B | Every P6 source line at y ≈ 1015–1045 (subtitle band) | Same as above (kit Caption) | Same kit fix. Per-shot `top`/`w` where the picture needed it (Card w 720, Spread top 206, PullOut top 204 w 560 on the globe, Ppm w 1300). |
| 35:20–35:35 | A | Heat map: the "Delhi through the year" inset and its months (y 730–960) in the subtitle band | `Heat.tsx` iy = 800 | iy = 700 |
| 36:43–36:47 | A | Haze: the payoff "about half a degree cooler" and "the ash fell out within days" in the band (y ≈ 890–940) | `Haze.tsx` map 1440×720, YG 900 | Map 1320×660 (ML 60), cross-section XL 1500 / XR 1816 / YG 830 |
| 36:48–37:13 | A | Held: emissions strip, "falling" and "removals, growing" at y 880–1000 | `Code.tsx` Termination EY 850–950 | Strip EY 770–850; plot P.t 200→280 (under the source line); the step-down inset moved above the limb (IY 466) so it no longer sits on the strip |
| 34:37–35:19, 37:20–37:30 | B | Emissions and Temperature charts: x-axis years at y ≈ 880–900; the source line would collide with "Dec 2026 · today" | `Charts.tsx` P = t 230, b 860 | P = t 290, b 830 |
| 37:57–37:59 | A | Crusher: the 1 m → flour size scale (labels to y ≈ 945) in the band | `Weathering.tsx` Crush y = 905 | y = 800 |
| 38:00–38:05 | B | Calcite plate: "500 m" scale bar at y 944–970 | SpreadField | Bar at 852, label at 834 |
| 38:28–38:30 | A | Year of rock: "2140 · 100 years" and "2290 · 250 years" at y ≈ 924 | PullOut ry = 880 | ry = 820; year text gets a dark stroke where it crosses the globe |
| 38:31–38:35 | B | Mining bars: base and "0" at y ≈ 937; "sand, gravel, crushed rock, clay" touches the "20" tick | MiningBars base 930; label at the block's midpoint | base 850 / top 360; the first label sits at 33 Gt, inside its block |
| 35:40–35:48 | B | Gulf Stream source line unreadable on the snow (after the lift) | Bright top of the clip | Second Shade |
| 36:15–36:23 | B | Forest label low contrast on misty forest | Bright clip | Second Shade. Better, but still the weakest label in P6. |
| 39:42–39:45 | A | Inform: the source line ("Illustrative: a representative's public record…") is lost under the paper card | `Act.tsx` card top 210 scaled to ~197, caption at 186–210 | Card top 236, pen tip +26 |
| 39:48–39:49 | A | Treaty: the source line crosses the treaty frame's left border | Caption x 110 vs frame x 140 | `p7/kit` Caption gets an optional `left` (additive); Treaty caption left 160, top 186 |
| 40:02–40:11 | A | Frontier lab: the two-line source line overlaps "a frontier lab" and the building's roof | `Civic.tsx` Lab139 caption at 180, roof at 210 | Caption top 92 (this shot has no title) |
| 41:30–41:37 | A | Sun-lens ring/planet: the source line overlaps the reconstruction frame and the planet's top | `Space.tsx` RingExo picture 1280×720 from y 200 (×1.05 zoom) | 1120×630 centred at y 575 (ring and Sun disc moved with it) |
| 41:57–42:00 | A | CO₂ in the air: the source line's second line overlaps "Dec 2026 · today" | `Space.tsx` Co2 P.t 270 | P.t 300 |
| 42:00 | B | "rock weathering at the scale of all mining today" is only visible for ~0.3 s before the cut | Fade to "down" + 0.3 | Fades in on "brought" (+0.2 → +0.8) |
| 41:04–41:09 | B | LCRT source line unreadable on the bright regolith | Clip brightness | Second Shade |
| 42:15–42:20 | B | "a far longer life than their parents" barely readable on the white blanket | Clip brightness | Second Shade (checked: readable) |
| 38:49–38:57 | B | Failures: the two-line source line is crowded against "today · Dec 2026" (no overlap) | Failures caption top 146 | Not changed |
| 41:14–41:18 | B | WASP-39b: the source line runs inside the NASA figure's frame and crosses one error bar | Caption over the SVS clip | Not changed (moving the clip would reframe the NASA figure) |
| 38:36–38:43 | B | P6-026b placeholder footnote at y ≈ 907 | Placeholder layout | Not changed (placeholder) |

Placeholders, text checked and present: P6-011 coral (36:09–36:14), P6-026b future operation (38:36–38:43, three lines on their words), P7-023 ocean planet (42:01–42:06).

## Scan hits in range (docs/qa_film_scan_20261212.txt)

- **Black frames, all intended.** Each is a hard cut into a chart that builds on black, checked at 8 fps: 34:37.3, 34:44.6, 38:36.0, 39:35.5 (0.9 s, the leverage chart starts as a single bar), 41:30.3 and 41:50.2. 36:48 is also one black frame, haze into Held.
- **Freezes, all intended.** Held or slowly building charts and maps: 34:38.8, 34:47.8, 35:02–35:19, 36:49–37:13, 37:21–37:30, 38:14, 39:15.8, 39:39.1, 41:38.9, 41:52.6. Placeholders: 36:09.2, 38:40.4, 42:01.1. 40:12.5 is the common-ground group sitting idle for ~4 s under "Beyond all of that…" (see the taste list).
- **Silences, intended.** 34:26–34:29 and 34:31–34:34 are the P6 card pauses. 38:41.7–38:47.4 is the end of P6 into the P7 card (L135 starts 3.5 s in, by design).

## Joins and audio

- **P6→P7 (38:43.8).** Hard cut from the P6-026b placeholder to the P7 card, with no black gap. The audio is digital silence on both sides, so there is no pop. The card fades in and leaves by its CardExit.
- **Ending (42:31–42:41).** The VO ends at 42:39.3 ("making it so"), followed by 2 s of digital silence. Nothing is cut off. The picture ends on the full title over the limb.
- **True peak.** The +0.3 dBFS peak is not in this range. The highest true peak here is −4.1 dBTP, at 37:53.0 (VO, L131).
- **Whale clicks (P7-015, 40:51.7–40:55.6).** The clip plays at −29.2 LUFS (sfx.json −7 dB) with a −10 dBTP peak, about 6 LU under the VO (−23 LUFS). The window measures −22.0 LUFS, against −22.7 for the VO alone. The clicks are clearly audible and stay under the voice, with no clipping. Level is OK.

## Taste items for Geoff (C)

1. **The ending.** The title is fully up for only ~2 s, then the film stops with no fade. Hold it longer, fade out, or leave room for a YouTube end screen?
2. **P6 card exit.** P6 still uses its own pull-back rather than CardExit (viz audit §7, still undecided).
3. **The whale's coda marks.** The schematic marks start at "clicks" (40:55.4), just as the real clicks end. You could start the marks on the real clicks, or let the clip run longer.
4. **Common ground (40:12–40:16).** The group sits idle with "…" for ~4 s under "Beyond all of that, superintelligence will be used for things that simply make life richer".
5. **Low-contrast footage credits.** These are on bright sky and clouds (gas plant 38:58, ER-2 39:09, Dextre 41:10). Readable but faint. Footage credits could go to the description (G2).
6. **P7 card subtitle.** "…goes well · 2027–2040" ends over the bright orange limb.
7. **Peak CO₂ figures.** P7-022 says "peak 457 ppm in 2040" (the data), while P6 shows 455 as narrated. They are consistent with P6's caption (457.2), but there are two different numbers on screen.

## Files changed

- P6: `motion/src/p6/kit.tsx`, `Footage.tsx`, `Weathering.tsx`, `Charts.tsx`, `Code.tsx`, `Haze.tsx`, `Heat.tsx`, `Card.tsx`.
- P7: `motion/src/p7/kit.tsx` (Caption `left`, additive), `Space.tsx`, `Civic.tsx`, `Act.tsx`, `Footage.tsx`.
- No shared lib/kit files were touched.
- Jobs: `render_queue/jobs/9k8_P6_v08.sh` (6130 fr) and `9k9_P7_v09.sh` (NF from lines.json, 5700 fr).
