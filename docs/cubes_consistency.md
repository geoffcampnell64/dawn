# Cubes: what is said vs what is shown (review 3, r3-cubes)

Geoff: "If we're going to show a partial cube, we need to also say the decimal. We can't say one thing and show another."
Scope: A03-cubezone (L5 + L7's first sentence, `CubeZone.tsx`) and B8-cubes (L25, `CubesB8.tsx`). Word times: `vo/P1v2/L05.words.json`, `vo/P1/words.json` (L7, L25). A times are comp time (L5 word time − 0.75 s, +1.21 s after the hold at "hours.").

## 1. Every number spoken over the cubes vs what v07 showed

| Comp t | Narration (exact) | v07 picture | v07 on-screen text | Mismatch |
|---|---|---|---|---|
| A 3.49 | "picture each trillion hours as a single **cube**" | 1 → 1,000 voxels = 1 cube | 1,000 · "= 1 trillion hours · 1 cube" | none (unit) |
| A 8.85 | "eighteen hundred at **a little over one cube**" | 1.293 cubes (1 cube + 3 layers) | "≈ 1.3 trillion hours *", "≈ 1.3*" | **yes**: hears 1, sees 1.3 |
| A 12.09 | "about **two** cubes" (1900) | 2.14 cubes | "≈ 2.1*" | **yes** |
| A 14.25 | "**three point six billion** people … a little over **forty** hours a week" | – | "3.6 billion people at work", "× 41 hours a week × 52 weeks" | 41 vs "a little over forty" |
| A 21.25 | "**nearly eight** trillion hours" | 7.745 cubes (7 + 7 layers) | "≈ 7.7 trillion hours", "7.7" | **yes** |
| A 27.42 | "**About a quarter** of it is mainly thinking … The rest" | 1.911 gold + 5.834 ember | "1.9 thinking + 5.8 physical", "1.9 · 25%", "5.8 · 75%" | **yes**: 1.9/5.8 never said |
| A 39.8 | "Machines will overtake people at thinking work first" | a speck < 1 voxel | "0.0007 trillion h: less than one voxel" | number not said |
| B 3.58 | "machines pass people in thinking work in **late 2028**" | 1.911 ink + up to ~670 extra voxels in flight | "people · thinking · 1.9", "machines · thinking · 1.9", readout "1.9 trillion h" | **yes** |
| B 7.78 | "fills **about 120** cubes" (2030) | 123 cubes (+ ~40 in flight) | "≈ 123 cubes", "≈ 123" | **yes** |
| B 11.44 | "fills **108,000** cubes" (2040) | 108,200 cubes | "≈ 108,000 cubes" | picture 200 over |
| B 14.62 | "**nearly 12,000** times all the work humanity does" | humans 9.19 cubes | "≈ 11,800 ×", "all human work · 9.2 in 2040" | **yes** |
| B 20.66 | "about **48 trillion** of them working full time" | – | "48 trillion" | none |
| B 23.88 | "more than **5,000** for every person alive" | – | "> 5,000 for every person alive" | none |

Also the landing bug made the held pictures worse: on every held beat the last 140 voxels (A) or up to 35% extra items (B) hung mid-air, so 1,000 looked like ~0.9 and 1.911 looked like ~2.4.

## 2. Viewer analyses (three viewers, normal speed, one viewing)

- **Casual viewer** (watches the cubes, half-listens): counts cubes, not layers. Hears "a little over one", sees one cube with a stub on top and reads "1.3": a small jolt each time. At today, hears "nearly eight", counts seven-and-a-bit. At the pass, sees two gold vs two ink blocks and reads "1.9": unsure whether it is 1.9 or 2. Takeaway: "the numbers on screen are not the ones he said".
- **Numerate viewer** (reads every label): notices 123 vs "about 120", 11,800 vs "nearly 12,000", 1.9/5.8 vs "a quarter". Fine with rounding in speech, but the screen and the voice now give two versions; trusts the film slightly less, and the decimals compete with the next sentence for attention.
- **Sceptic / fact-checker** (pauses the video): wants the exact data somewhere. Happy if the rounded figure on screen matches the voice and the exact value is cited in the source line.

Options tried against these viewers:

| Rule | Casual | Numerate | Sceptic | Cost |
|---|---|---|---|---|
| A. Say the decimals (re-record L5, L25: "one point three cubes") | ok | ok | ok | Script is locked; heavier VO; ElevenLabs spend; decimals slow the line |
| B. Keep exact partials, rounded voice (v07) | jolt | two versions | ok | the mismatch Geoff flagged |
| **C. Show what is said: whole cubes on every beat, spoken words on screen, exact data in the source line** | **clean** | **one version** | **ok (source)** | none; no re-record |

## 3. The rule (chosen: C), applied everywhere in the cube sequence

1. **On every held beat the picture is WHOLE cubes, as many as the narrator says** (rounded as spoken). A partial cube exists only while a count is running between beats, like an odometer, never on a held beat.
2. **Big on-screen numbers are the narrator's numbers, in the narrator's words** ("a little over 1", "about 2", "nearly 8", "about a quarter", "about 120 cubes", "108,000 cubes", "nearly 12,000 ×", "48 trillion", "more than 5,000"). No number that counts cubes appears unless it is spoken. Unit keys ("1 cube = 1 trillion hours", "1 voxel = 1 billion hours"), dates and the opening 1 → 1,000 voxel count (it builds the spoken unit) are definitions, not claims.
3. **The exact data lives only in the 18 px source line**, worded as the source of the rounded figure ("1.3 trillion h in 1800", "123 trillion h in 2030, 108,200 in 2040", "108,200 ÷ 9.19 = 11,800").

What v08 shows: 1800 = 1 cube (the unit cube becomes 1800's); 1900 = 2; today = 8 (2 gold "thinking" + 6 ember "physical or in person"; the sum line reads "nearly 8 trillion hours … = about a quarter thinking + the rest physical"); 2027 = a speck labelled "less than one voxel"; the pass = 2 ink cubes beside the 2 gold; 2030 = 120 cubes, readout "about 120 cubes" (hidden before "120"); 2040 = 108,000 cubes; people in 2040 = 9 cubes (2 + 7), labelled "all human work · 2040". The simulation's curve between beats is kept; a log-space correction makes each beat land on the spoken whole number (`voxelCam.ts shownMachine`).
Known small exception: the 20 px population labels under 1800/1900 ("1.0 bn people") are context for "more of us", not cube counts. Cut them if Geoff wants the rule absolute.

## 4. One switch for the wargame v5 numbers

Every number the sequence uses is in `motion/src/sectionA/cubeNumbers.ts`: people beats, today's split, 2040 people, the machine series, the pass/2030/2040 beats, ratio, full-time, per-person labels and all source lines. `CN = WARGAME_V4` (current, built). `WARGAME_V5_PENDING` holds ~200 (2030), ~190,000 (2040), ~20,000×, 80 trillion (per-person wording "more than 8,000" is a guess: check against the re-recorded L25). To switch: drop in the v5 series, fill the exact `data`/source lines, re-record L25, set `CN = WARGAME_V5_PENDING`; the beats land on the new whole numbers automatically (caps and carpet size follow `CN`).

## 5. The landing bug (fixed)

Cause: an item's drop progress was `(count − index) / ramp` (`arrive`, ramp up to 140 items) or a log ramp reaching 1.35 × count (`arriveLog`). When a count stopped on a beat, the last ramp's items stopped too: frozen mid-drop, half-scale, 0.3 cube up. Fix (`voxelWorld.ts`): each item launches when the count first passes it (inverted from a sampled table of the count) and always lands `LAND_D` = 0.45 s later. Also: the gold wave now reaches the far end of the row before the split (v07 left the last voxels 75% gold, then snapped), and the pass year is held below .8 so the big date can never freeze mid-roll. Stills after each landing beat: `review/options/cubes_v08/` (v07 before vs v08).

## 5. v5 switched (10 Dec, L25 re-take)
`CN = WARGAME_V5`. Beats: pass "in 2028" (2028.18) = 2 cubes; start of 2030 "about two hundred" = 200 whole cubes (data 224.6); 2040 "nearly a hundred and ninety thousand" = 190,000 (data 187,700); "roughly 20,000 ×" (20,400); "more than 80 trillion" (83.4); "about 9,000" (9,070). 2027 speck (A) = 6 whole voxels, labelled "a few voxels" (v5 2027 = 6.5 billion h). Population labels under 1800/1900 cut. L25 cues are phrase cues robust to digits/words (voxelCam.ts KB, sectionB/spoken.ts).
