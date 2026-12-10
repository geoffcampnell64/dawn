# Cubes zone: FINAL (L3 + L5 + the first sentence of L7), merged from designers 1-3

Lead designer's merge, 10 Dec 2026. Nothing built, recorded or spent. It goes to Geoff for approval with the narration and timings below.

**The decision in one line.** L3 becomes one short sentence with no numbers, said over three real people at work (teacher, line worker, welder). One cut follows, into a single continuous cube shot. Every number then lands in that shot, in time order: the unit cube, 1800, 1900, today (the sum in the night sky), the split, the machines. This is designer 2's order, designer 3's cuts and honesty table, and designer 1's continuity into Section B. Designer 1's footage-on-tiles idea is dropped: on a CPU it is fragile, and footage lying on a floor reads as a screen, a stand-in.

---

## 0. Research results (fetched today)

| Question | Answer | Source |
|---|---|---|
| (a) People employed worldwide, 2026 | **3.639 billion** (3,638,744 thousand). The 2027 projection is 3.672 bn. | ILO modelled estimates, Nov 2026, `EMP_2EMP_SEX_AGE_NB_A`, World (X01), age 15+. rplumber.ilo.org/data/indicator/?id=EMP_2EMP_SEX_AGE_NB_A&ref_area=X01. Matches data/ilo_employment_by_occupation_world.csv. |
| "Most adults work" | **57.8%** of people aged 15+ were employed in 2026 | ILO modelled, `EMP_2WAP_SEX_AGE_RT_A`, World |
| (b) Average weekly hours actually worked, world | **40.9 h** in 2026 (40.93; 2019 41.66, 2020 39.98, 2024 40.91, 2027 40.95). The figure covers the main job only, uses 13th ICLS definitions and counts hours actually worked. | ILO modelled estimates, Nov 2025, `HOW_2EMP_SEX_NB_A`, World |
| Cross-check: total weekly hours | **148.8 billion hours a week** in 2026. × 52 = **7.74 trillion hours a year** | ILO modelled, `HOW_2TOT_SEX_NB_A`, World |
| Our sum | 3.639 bn × 40.93 h × 52 = **7.74 trillion**. The shown terms 3.6 × 41 × 52 = 7.68, so the sky reads ≈ 7.7. | arithmetic |
| ×52 is valid | "Hours actually worked" records zero for people on leave or sick in the reference week, so the weekly mean already nets out absence. The figure omits second jobs, so 7.7 is slightly low, never high. | ILO definition |
| World population | 1800: **0.983 bn**; 1900: **1.627 bn**; 2026: **8.301 bn** (UN projection) | OWID `population` and `population-with-un-projections` (HYDE 2023, Gapminder 2022, UN WPP 2024) |
| (c) Hours per worker, history | Only 14 industrial countries have data before 1950. **1870 mean 3,131 h** a year (range 2,755-3,483); **1900 mean 2,871 h** (2,385-3,115). There is no series before 1870 and no world aggregate. | OWID `annual-working-hours-per-worker` (Huberman & Minns 2005; Penn World Table 11.0) |

**Finding 1: the "8 trillion" is really 7.7.** The old figure came from "× 44 hours", which is not ILO's number. ILO says 40.9, so the current line "a little over forty hours" was right and the sum was wrong. The narration now says "nearly eight trillion", and the sky shows the exact arithmetic, ≈ 7.7.

**Finding 2: history can be estimated, but only as a labelled rough estimate.** No source measures the world's total working hours in 1800 or 1900. The estimate below has one measured input (population), one measured proxy (hours per worker in industrial countries, 1870-1900) and one stated assumption (the share of people at work):

> world total = population × 43.8% at work (today's ILO share: 3.639 ÷ 8.301) × ~3,000 hours a year per worker (the Huberman & Minns 1870-1900 average, 2,871-3,131)

| Year | Central | Plausible range (share 39-49%, hours 2,500-3,300) | Spoken |
|---|---|---|---|
| 1800 | **1.29 trillion h** | 1.0-1.6 | "a little over one" |
| 1900 | **2.14 trillion h** | 1.6-2.5 | "about two" |
| 2026 | **7.74** (measured, ILO) | — | "nearly eight" |

The old script's "roughly one … one and a half" equals population × today's hours per head. It ignores the measured evidence that people worked much longer hours then, so it was too low. **I pick the estimate with its method shown on screen.** "Grown because there are more of us" still holds: population grew ×8.4 while hours per head fell by about 30%.

*Fallback, only if Geoff rejects any modelled history:* cut sentences S2 and S3. The ledger then shows only the measured population for 1800 and 1900, and the cubes start at today. I do not recommend the population-only cube numbers (1 and 1.5), because they are less honest than the estimate.

---

## 1. FINAL narration (TTS-ready; years as numerals)

**L3:** In an ordinary week, most of the world's adults go to work.

**L5:** Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. By 1900 it filled about two. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. The total has grown because there are more of us. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

**L7:** unchanged and not re-recorded. Its first sentence ("Machines will overtake people at thinking work first, and quickly.", recorded at 0.00-3.88 s) plays over the cube shot.

| # | Sentence (short) | Words | Numbers spoken | Est. s at 2.9 w/s | Rule check |
|---|---|---|---|---|---|
| L3 | In an ordinary week … go to work. | 12 | 0 | 4.1 | ≤35 words; ends on fact. "Most adults" = ILO 57.8%. |
| S1 | Count that work in hours … a single cube. | 14 | 0 (unit) | 4.8 | Defines the unit; no aphorism |
| S2 | A rough estimate puts … 1800 at a little over one cube. | 16 | 2 (1800, one) | 5.8* | Qualifier spoken; does not open on a date |
| S3 | By 1900 it filled about two. | 6 | 2 (1900, two) | 2.4* | Opens on a date, but the sentence before does not |
| S4 | Today about three point six billion people work … forty hours a week. | 17 | 2 | 5.9 | "Today" is not a date; ILO figures |
| S5 | Over a year, that comes to nearly eight trillion hours. | 10 | 1 | 3.4 | **"eight" is said once in L1-L9** (checked) |
| S6 | The total has grown because there are more of us. | 10 | 0 | 3.4 | A plain causal fact, carried by the population ledger |
| S7 | About a quarter … teachers, nurses, office workers and managers. | 17 | 1 | 5.9 | ILO 24.7%; real role names; no "clerks" |
| S8 | The rest is physical … kitchens and care homes. | 16 | 0 | 5.5 | Geoff's wording, kept |
| **L5 total** | | **106** | **8** | **≈37.1** | Each number is said once. No "not X but Y", no triads used for rhythm, every sentence ends on a fact. |

\*Includes about 0.3 s for each year spoken as "eighteen hundred" or "nineteen hundred". L3 + L5 = 118 words (was 134), about 41 s of speech. The VO measured 2.8-3.4 w/s, so expect it to run a little shorter.

**Cut, and why**
- **"six in ten adults"** counted the same workforce twice and was not part of the sum. It is replaced by "most of the world's adults" (ILO 57.8%).
- **"the paid work the world runs on"** was an aphorism, and wrong: ILO employment includes unpaid family workers. A caption now says that unpaid housework and care are not counted.
- **"managers, professionals, technicians and clerks"**: those are ISCO group names. The cubes no longer split by profession, but a first-time viewer still needs "thinking work" defined, so the line now names the roles that really do it by headcount (director_notes: teachers, nurses, office workers, managers). "Teachers" pays off the teacher shot. "Clerks" is dropped, which also removes the "Clark" problem in the voice.
- **Kept, with notes:** "a quarter" also appears in L9, but about a different fact. The **spoken** "three point six billion" avoids repeating the "three and a half" of L7's "three and a half months".

---

## 2. Beat table (one continuous shot after the single cut)

t is measured from the first word of L3; T from the cut into the cube world (T = t − 7.8). All times are estimates at 2.9 w/s; **re-key every "on *word*" from the new words.json**.

| T (s) | Words | Picture | Numbers in frame (sky = screen-space band above the horizon) | Camera | Light / materials |
|---|---|---|---|---|---|
| 0.0 | (cut on the breath before "Count") | Dark gridded plain, night sky with sparse stars. A hairline 1×1 footprint is already 30% drawn on the first frame and completes by T1.0. | — | On the fixed rule (below), d = 5.60 | Key light already on, from front-left and high; true blacks |
| 0.2-5.0 | S1 | On *cube* (~4.6) an **ember** cube extrudes from the footprint (0.6 s, token ease) | A leader from the cube's top corner: **"1 cube = 1 trillion hours of work a year"** (T5.0). From T14.6 it shrinks to a permanent key at bottom-right. | Rising | Matte ember ceramic |
| 5.5-11.3 | S2 | On *1800* (~8.6) the sky ledger opens. On *a little over one cube* (10.0-10.9) cube 2 rises to **0.29**, with a hairline ghost outline of the full unit. | Ledger row 1: **1800 · 1.0 bn people · ≈ 1.3\*** (the year on its word, the hours on *cube*). Caption C1 on. | Rising | — |
| 11.7-14.1 | S3 | Cube 2 fills to 1, then cube 3 rises to **0.14** (lands on *two*) | Row 2 rolls in, 1800 → **1900** (lands on its word) · **1.6 bn** · **≈ 2.1\***. Row 1 dims to 45%. | Rising | — |
| 14.6-20.5 | S4 | On *Today* the counter runs 1900 → **2026** (2.0 s, eased). Cubes fill along the history curve to **7.74**: seven full cubes plus the eighth at **0.745**, a visible notch at the back-right top. | Row 3: **2026 · 8.3 bn**, hours cell blank. Sky sum line 1 writes on in pieces: **3.6 billion workers** (on *billion*), **× 41 hours a week** (on *forty*). C1 off, C2 on. | Rising | The block's top edge sits just below the horizon |
| 20.7-24.1 | S5 | — | **× 52 weeks** (on *year*). Line 2: **≈ 7.7 trillion hours of work a year**, larger, on *eight*. A hairline leader drops from the result to the block's top (0.6 s). Row 3's hours cell gets **7.7**. | Rising | — |
| 24.1-25.3 | (hold 1.2 s) | Payoff held | — | Rising | — |
| 25.3-28.7 | S6 | — | On *more of us*, the ledger's people column (1.0 → 1.6 → 8.3 bn) brightens to 100% and gets an underline. | Rising | — |
| 29.1-35.0 | S7 | On *quarter* (~29.8) a hairline traces the **front-left column** (cube 1 + cube 5), exactly a quarter of the block's footprint. On *thinking* (~31.5) an **ivory** wave climbs that column (0.7 s), then the column slides 1.3 units left (0.9 s). | Label under the column: **thinking work · 1.9 trillion h · 25%** (T32.4). Sky line 1 dims to 40%. Caption C3 on. | Rising | Ivory paper appears |
| 35.3-40.8 | S8 | The six remaining ember cubes form an L-block | Label under it: **physical or in-person work · 5.8 trillion h · 75%** (on *physical*). Sky line 3: **= 1.9 thinking + 5.8 physical**, with each term in its own material's colour. | Rising | — |
| 40.8-42.2 | (hold 1.4 s) | Split payoff held | — | Rising | — |
| 42.2-46.1 | L7 S1 | On *Machines* a **glass speck** appears on the ground left of the ivory column and grows from edge 0.02 to **0.0876** by *quickly* (ease-out). The ink network inside is alive. | A hairline cool ring (r 26 px) draws in 0.6 s. Leader label: **machine thinking work · 2027 · simulation**. Caption C4 on. | Rising | Glass + ink appears |
| 46.6 | (gap in L7) | **Cut to A10** at L7 +4.40 s, between "quickly." (ends 3.88) and "The" (4.80) | — | d = 7.94 | — |

**Camera (three.js, one rule for the whole shot, no keys):**
- `PerspectiveCamera(fov 44° vertical, 16:9)`. Yaw 25° (looking from front-right), pitch 10° down. No roll.
- `target = (-0.6, 1.25, 0.3)`, fixed.
- `d(T) = 5.6 · exp(0.0075 · T)`, a constant exponential rise of 7.5% per 10 s (T in seconds from the cut).
- `camera.position = target + d · (0.4162, 0.1736, 0.8925)`, i.e. (sin25·cos10, sin10, cos25·cos10); then `lookAt(target)`.
- Checked by projection at 1920×1080:
  - The horizon stays at **y = 304 px** throughout. The sky band (0-304 px) carries all the sky type.
  - T0: the first cube spans x 778-1024, y 656-870.
  - T16.6: the full block spans y 355-918, below the horizon.
  - T46.6: content spans x 610-1292, y 391-829; the speck is about 15 px.
- Section B continues the same rule (§4).

**Scene layout (cube edge 1, gap 0.05, origin on the ground at the block centre; front faces toward +z):**
- Column centres: FL (-0.525, 0.525), FR (0.525, 0.525), BR (0.525, -0.525), BL (-0.525, -0.525). Bottom row y 0-1, top row y 1.05-2.05.
- **Fill order:** P0 FL-bottom, P1 FR-bottom, P2 BR-bottom, P3 BL-bottom, P4 FL-top, P5 FR-top, P6 BL-top, P7 BR-top. This order keeps every partial cube visible from front-right: 1800's partial is P1, 1900's is P2, today's notch is P7.
- After the split the ivory column (P0 + P4) sits at x centre −1.825.
- Glass anchor: the speck's front-right-bottom corner is at **(-2.675, 0, 1.025)**. It grows toward −x, −z, +y, so in Section B the glass expands back-left, away from the human cubes.

**Light:**
- One `DirectionalLight` from `target + (-6, 9, 7)` (front-left, high), intensity about 3 under ACES tone mapping, exposure 1.0.
- Shadow map 2048, PCF, orthographic shadow frustum ±6, bias −0.0005.
- Hemisphere fill 0.06; no other lights.
- Ground #10131A with the existing 7% grid. Fog #0B0D12, 18-60.
- Sky: a CSS gradient behind a transparent renderer, #0B0D12 at the top to #11151D at the horizon, plus about 400 seeded static stars (1 px, 30-60% opacity) in the sky band only.

---

## 3. People footage and the hand-over

| t (s) | Shot | Length | VO |
|---|---|---|---|
| 0.0-2.9 | **Teacher** with a class in frame, colour, real (the approved select) | 2.9 s | "In an ordinary week, most of the world's adults…" (0.4-4.5) |
| 2.9-5.4 | **Line worker**: a person on a real production line (approved select) | 2.5 s | "…go to work." |
| 5.4-7.8 | **Welder** in a black shop (Pixabay 135851, black point fixed); the arc flares at the end | 2.4 s | natural sound only |
| 7.8 | **The only cut**: hard cut into the cube world on the breath before "Count" | — | — |

- No numbers or type appear over the footage: every number lives in the cube zone, as Geoff asked.
- The order runs from thinking to physical and ends on the arc, the hardest light, so the cut lands from a black shop into black space with one hard key. The two worlds share a black point, and the first cube frame already shows the footprint drawing.
- Dropped: the Moscow commuters (Pixabay 84973, rejected) and the night-skyline plate (Pixabay 7618); the cube world's own sky carries the sum.
- The fields, factories, kitchens and care homes of S8 are not cut away to, because the cube shot never cuts.
- **Flag:** P7-007 planned to reuse "commute, line worker, teacher" takes; swap the commute for the welder.

---

## 4. Hand-overs

**To A10 (the METR paper).** Hard cut at L7 +4.40 s, in the gap. The METR page is on screen before "The clearest evidence". L7 is split in the edit only and is not re-recorded. A10's own timings are unchanged; it starts 0.40 s before "The".

**State the cube world must be left in for Section B (B8 opens on exactly this):**

| Item | End-of-A state |
|---|---|
| Camera | Same rule: d = 7.94 at the cut, yaw 25°, pitch 10°, target (-0.6, 1.25, 0.3). B8 resumes at the same pose and keeps rising at k = 0.0075. |
| Human cubes | Ivory column at x −1.825: 1 + **0.911** = 1.91. Ember L-block: five full cubes plus P7 at **0.834** = 5.83. Labelled "2026 · ILO". |
| Glass | Edge **0.0876** (0.00067 Thr = the simulation's 2027 value). Network alive, ring on. **Not past the ivory.** |
| Sky | Ledger (1800 / 1900 / 2026), sum ≈ 7.7, split line. B8 shows them at 40% as the reference. |
| Year | Ledger reads 2026; the speck is labelled 2027. B8's counter starts at 2027. |

**Notes for Section B (plan_sectionB.md B8-B9 must change):**
1. **The human cubes stay exactly as A leaves them in B8** (1.91 ivory / 5.83 ember), not "2 ivory (2.07), 6 ember". The simulation's 2027 human total (8.22) is 5% above ILO's 2027 figure (3.672 bn × 40.95 h × 52 = 7.82). Jumping to it would add half a cube between scenes for no reason.
2. The glass should equal the ivory column's volume (1.91, edge 1.24) on *late 2028*. A log-interpolated crossing at 1.91 instead of 2.07 moves by about 0.02 years, so it is still "late 2028".
3. **B9's "48 trillion full-time"** implies 2,254 h a year each. A's 41 h × 52 (2,128 h) is an *average that includes part-time work*, so the two can differ, but B9 must write its basis on screen: "full-time = 2,250 hours a year". At A's average the figure would be 50.8 trillion.
4. "Nearly 12,000×" uses the simulation's 2040 human total (9.19) and must be labelled "simulation".
5. **Camera:** k = 0.0075 cannot reach a 48³ framing in B9's 28 s. B9 must ease into a faster rise, still monotonic and never reversing.

---

## 5. On-screen captions and sources

All in the mono face, at least 28 px at 1080, steel at 70%. Captions sit at bottom-left, two lines at most, and appear only during their beat.

| ID | When (T) | Text |
|---|---|---|
| Key | 14.6 → end, bottom-right | 1 cube = 1 trillion hours of work a year |
| C1 | 9.0-14.6 | \* Rough estimate: world population × 44% at work × ~3,000 hours a year. Plausible range 1.0-1.6 (1800), 1.6-2.5 (1900). / Population: HYDE, Gapminder, UN via Our World in Data · hours: Huberman & Minns, 1870-1900 |
| C1b | 14.6-16.6 | Between dates: population-scaled, illustrative |
| C2 | 16.0-28.7 | ILO modelled estimates 2026: 3.64 billion employed; 40.9 hours actually worked a week (main job). / Hours in jobs; unpaid housework and care not counted. |
| C3 | 31.5-40.8 | Thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical) · 24.7% of employment · ILO 2026 · hours split in proportion to workers |
| C4 | 43.0-46.6 | Machine work in human-equivalent hours · this film's simulation |
| Description | — | The above, plus: 57.8% of people aged 15+ employed (ILO `EMP_2WAP_SEX_AGE_RT`, 2026); ILO `HOW_2TOT_SEX_NB` 148.8 bn hours a week. |

---

## 6. Build spec (one Remotion composition, three.js; reuse the motion/src/sectionA/CubeField.tsx rig pattern)

**Composition `CubeZoneA`.**
- 24 fps, 46.6 s = **1,118 frames**, starting at the cut. The footage is cut in kdenlive and the render is placed at t = 7.8.
- Draft at 1920×1080; master at 3840×2160.
- All motion comes from **pure functions of T**: `camPose(T)`, `fill(T)`, `year(T)`, `split(T)`, `glassEdge(T)`. The three.js render and the SVG overlay call the same functions, so the labels never drift from the 3D.
- A `KEYS` object holds the word onsets from the new words.json; the times in §2 are the defaults.

**Cubes (8 meshes plus 2 ivory overlay meshes, no instancing needed).**
- `BoxGeometry(1,1,1).translate(0,0.5,0)`, so `scale.y = h` grows a cube from the ground. Hide a cube while h < 0.002.
- Hairline seams: `EdgesGeometry`, steel #AFB7C2 at 35%.
- **Partial cubes:** while 0.02 < h < 0.98, show the full-unit ghost outline (as in CubeField) so the fraction reads as "0.29 of a cube".
- **Fill:** `N(T)` is piecewise:

  | T | N |
  |---|---|
  | to 4.6 | 0 |
  | 5.2 | 1 |
  | 10.0 | 1 |
  | 10.9 | 1.293 |
  | 11.7 | 1.293 |
  | 13.9 | 2.140 |
  | 14.6 | 2.140 |

  Then, over 14.6-16.6: `N = pop(year) × 0.4384 × h(year) / 1000`, with `year` eased 1900 → 2026 and `h` linear 3000 → 2128.
  - pop in bn (OWID): 1900 1.627, 1920 1.895, 1940 2.292, 1950 2.493, 1960 3.015, 1970 3.695, 1980 4.448, 1990 5.328, 2000 6.172, 2010 7.022, 2020 7.887, 2026 8.301.
  - The curve ends at **7.745**. Cube k height = clamp(N − k, 0, 1) in the fill order of §2.
- **Split** (T31.5-32.4, eased):
  - FL column (P0, P4) x: −0.525 → −1.825.
  - At the same time P4 height 1.0 → **0.911** and P7 0.745 → **0.834**. Equal and opposite volume, which keeps 1.911 + 5.834 = 7.745.
- **Ivory wave:** each thinking cube has an ember mesh and an ivory mesh sharing its geometry. `renderer.localClippingEnabled = true`: the ivory mesh is clipped to y < w(T) and the ember mesh to y > w(T); w runs 0 → 2.1 over T31.5-32.2.
- **Materials:**
  - **Ember ceramic:** `MeshStandardMaterial` #E0622A, roughness 0.8, metalness 0, with a seeded 512² speckle map (0.92-1.0) so it reads as ceramic rather than plastic.
  - **Ivory paper:** `MeshStandardMaterial` #ECE4D2, roughness 1.0, metalness 0, with a seeded fibre-noise map and bumpMap (scale 0.003). No specular sheen. It must read as paper under the hard light; test it first.
  - **Glass:** no transmission. `MeshBasicMaterial` #3FA7C9 at opacity 0.12, depthWrite false, plus `EdgesGeometry` lines in #8FE3FF at 90%. No bloom, no glow.
- **Glass network:**
  - A 2D canvas overlay. Each frame, project the 8 corners of the glass cube, take their convex hull, clip to it, and draw a mind with `buildMind/drawMind` from abstract/Neural.tsx: seeded, 6 nodes, 1 px links, the INKS palette. Links form and break every 0.5 s epoch, a relay snaps along one path each epoch, and nodes drift continuously ("alive all the time").
  - At A's 15 px this reads as a living glint. The same overlay scales up unchanged in B.
  - Ring: an SVG circle of r 26 px, 1.5 px stroke #8FE3FF at 70%, drawn by dashoffset.

**Sky type (SVG overlay, 1920-px coordinates, ×2 for 4K; mono face F_MACHINE):**
- **Ledger:** x 120, rows at y 92 / 132 / 172, 30 px. Columns: year | people | trillion h (\* marks the rough-estimate rows). The current row is at 100%, earlier rows at 45%. Year digits roll, with people rolling in sync through `pop(year)`.
- **Sum, line 1:** baseline y 118, x 560, 40 px, steel-light: `3.6 billion workers  ×  41 hours a week  ×  52 weeks`.
  - In a monospace face each term's x position is simply char index × 0.6 em, so there is no measuring and no reflow.
  - Each term appears with a left-to-right clip-rect wipe of 0.35 s, starting 0.05 s before its word. Operators arrive with the term that follows them.
- **Sum, line 2:** baseline y 196, x 560, 56 px, paper #F2F2EE: `≈ 7.7 trillion hours of work a year`. Leader: an SVG path from (x 760, y 214) to the projected block top-centre, drawn by dashoffset over 0.6 s.
- **Sum, line 3** (the split): baseline y 262, x 560, 36 px: `= 1.9 thinking + 5.8 physical`, with "1.9 thinking" in ivory and "5.8 physical" in #E0622A.
- **Ground labels:** placed at `camera.project()` anchors each frame, 30 px, offset 40 px below the projected bottom-front edge of their group.

**Render (4-core CPU).**
- `npx remotion still` at T = 4.8, 10.9, 16.6, 24.0, 33.0 and 46.0 first. Check them at full size: ivory versus plastic, notch visible, speck visible, type ≥ 28 px.
- Then a 48-frame segment across the split.
- Then the full render with `--concurrency=2`: `--gl=angle` on the Windows PC, `--gl=swangle` if there is no usable GPU. Expect about 1-2 s a frame at 1080 (20-40 min) and about 3-4× that at 4K.
- No `Math.random` and no clock time; use the seeded rng from abstract/Network.

---

## 7. The five biggest risks, and how the design avoids them

1. **The history numbers are modelled, not measured.**
   - The voice says "a rough estimate". Every history number carries an asterisk, and caption C1 shows the method and the range.
   - The central value comes from published inputs (OWID population; Huberman & Minns hours), not reverse-engineered to suit the story.
   - The fallback (§0) is ready if Geoff rejects any modelled history.
2. **Geoff expects "8 trillion" and sees 7.7.**
   - The narration says "nearly eight". The sky's arithmetic closes exactly (3.6 × 41 × 52 ≈ 7.7), and the notch in the block shows "nearly" physically.
   - The source of the old 8 (44 h, not ILO's figure) is explained in §0.
3. **Density: one shot carrying history, a sum, a split and machines.**
   - The sky holds at most three short lines plus the ledger, and older lines dim.
   - Only one ground label is live at a time, plus the persistent key.
   - Both payoffs are held: 1.2 s after the sum, 1.4 s after the split.
   - The footage carries no type at all, and the camera rule is slow (7.5% per 10 s).
4. **The materials fail to read: ivory as white plastic, the glass speck invisible.**
   - Ivory is fully rough with fibre and bump maps; ember has a speckle map; glass is edge lines plus a live ink overlay.
   - The speck is honest at about 15 px, so it gets a ring and a leader.
   - These are checked first, on stills, before any full render.
5. **Continuity breaks: the cut into the cubes feels like two zones, or B8 goes backwards.**
   - There is one cut, from black shop to black space. Every number sits after it.
   - The camera, cubes and speck use pure functions shared with Section B, and the end state is specified exactly (§4).
   - B8 keeps the human cubes as A left them and grows only the glass, which passes the ivory on "late 2028", never in A.
