# Cubes v3: FINAL (merge of designers 1-3, three rounds)

10 Dec 2026. Nothing built, recorded or spent; for Geoff's approval.

**In one line:** 1800, 1900 and today become three bars on one ground line, each one cube deep, so no cube can hide another. A linear timeline rail with a large rolling year runs across the top. One slow camera move travels from the past to the present. **No re-record.**

## 1. History: keep 1800 and 1900, as an edit of the existing take

- **Flow:** the history is the camera's journey.
- **Viewer:** three bars make a trend (Geoff's A13 note), and "more of us" gets its evidence.
- **Information:** the take says "estimate" twice. Each bar also gets an asterisk, a whisker and caption C1.
- **Composition:** the short bars free the top-left for the sum.

Rejected: designer 1's pickup (the recorded wording already meets the guide) and designer 3's cuts (two points make no trend).

## 2. Narration and audio edit

**L3:** In an ordinary week, most of the world's adults go to work.

**L5 (the existing take, as in script/parts):** Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. By 1900, the estimate is about two cubes. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. The total has grown because there are more of us. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

**L7, first sentence (unchanged):** Machines will overtake people at thinking work first, and quickly.

Every hold sits inside a measured silence (−40 dB), so nothing cuts into a word:

| Edit | L05 frame | Silence (s) | Hold | For |
|---|---|---|---|---|
| E1 | 118 | 4.71-5.15 | +12 f | the unit cube |
| E2 | 250 | 10.17-10.70 | +10 f | the 1800 payoff |
| E3 | 329 | 13.46-13.98 | +24 f | the silent run to today |
| E4 | 566 | 23.33-23.82 | +29 f | the sum (existing) |
| E5 | end | — | +34 f | the split (existing) |

- The shot is 1,131 frames (47.11 s).
- `timeline.json`: A10 onward shifts +46 frames.
- `cubes_zone_final.md` misquotes S3.

## 3. Layout, build order, proof

One cube is one trillion hours. Cubes touch (pitch 1.0, seams from the bevels), so bar heights are exact. On the ground, 1 year = 0.045 units.

| Object | Centre x | Height |
|---|---|---|
| 1800 bar (its first cube is the unit cube) | 0.00 | 1 + 0.293 |
| 1900 bar | 4.50 | 2 + 0.140 |
| 2026 tower (ivory 0-1.911 after the split) | 10.17 | 7 + 0.745 |
| Glass, corner at (11.75, 0, 0.5), grows +x +y −z | — | edge 0.02 → 0.0876 |

**Build order.** Cubes land only on top of their own bar. New bars appear only to the right of all others. The split is a colour wave in place.

**Proof:**
- Every front face lies in the plane z = +0.5, and nothing except ground decals has z > 0.5.
- The camera's z is always > 0.5, so rays to any front face cross only empty space.
- A landing cube is the top of its bar.
- Side faces stay clear: the gaps are at least 3.5 between bars and 1.08 to the glass, against a ray drift of at most 0.45 per unit of depth (yaw ≤ 24°).

**Camera.** PCHIP per channel, with d in log. Pitch 8°, vertical FOV 30°, horizon at y 257.

| T (s) | 0 | 10.6 | 12.6 | 16.1 | 24.1 | 47.1 |
|---|---|---|---|---|---|---|
| Target x, y | 0.2, 0.75 | 1.0, 0.85 | 2.4, 1.1 | 5.0, 2.0 | 6.0, 2.85 | 6.6, 2.95 |
| d | 6.5 | 7.6 | 10 | 16 | 23.5 | 26.5 |
| Yaw | 24° | 23° | 22.4° | 20° | 18° | 15° |

**Projected at 1080p:**
- Every object keeps at least 99 px of margin.
- The fastest point moves 4.6 px a frame.
- End frame: the bars sit at x 458-559 and 761-857, the tower at 1183-1284 (top y 164), the speck at x 1350.

**Test (`tools/check_cubes.ts`).** It runs headless on the same pure functions, every frame of A03 and B8. It fails if:
1. A front-face ray fails to hit its cube first (25 rays per cube, from arrival to 0.5 s after landing).
2. More than 1 of a cube's 9 top-face rays fails.
3. A hull is within 48 px of the frame edge.
4. A `layout(T)` text rect overlaps any hull or another rect.
5. d or target x decreases, or yaw increases.
6. Any corner moves more than 8 px a frame.
7. Any mesh has z > 0.5.

## 4. Dates and the timeline figure

**Rail** (screen space, exactly linear):
- At y 70, from x 120 to 1800, covering 1800-2040 at 7 px a year. It fades in at 25% on "eighteen".
- Solid paper behind the cursor; dashed #8FE3FF from 2026 to 2040, added on "Machines".
- 50-year labels at 28 px; ember dots mark 1800, 1900 and 2026.

**Year:**
- 80 px mono with tabular figures, rolling like an odometer, centred under the cursor (clamped to x 120-1800).
- A 28 px tag below it: "rough estimate \*" in steel, "ILO 2026" in paper, or "simulation" in #8FE3FF (the year turns cool too).

**Ground plates:**
- A 40 px year under each bar.
- "≈ 1.3\*" and "≈ 2.1\*" above the history bars, with whiskers (1.0-1.6, 1.6-2.5) beside the bars.
- The population (1.0 / 1.6 / 8.3 bn people) arrives only on "more of us".

**Sum:** top-left, at most 1,000 px wide.

## 5. Motion

- **Camera:** moving from frame 0, with no roll and no noise. It trucks through time and pulls back as the totals grow, then drifts (d +13%, yaw −3°) through the last 23 s.
- **Cubes:** each extrudes in 0.7 s on the token ease. Tower cubes come every 0.74 s.
- **Ivory wave:** climbs in 0.8 s.
- **Key light (a sundial):** elevation 30° → 40°, azimuth +6°.
- **Ink:** always alive.

## 6. Materials and light

**three.js r170 on CPU, now:**
- **Bevels:** `RoundedBoxGeometry`, radius min(0.03, h/2).
- **Ember ceramic:** #F06A2A, roughness map 0.62-0.85, pitted normal map, ±2% value per cube; the ghost outlines stay.
- **Ivory paper:** #ECE4D2, roughness 1, fibre bump. The sides are striated, so it reads as a ream, not plastic.
- **Glass:** opacity 0.10, #8FE3FF edges, an env-reflection rim, ink clipped to the hull. No transmission, no bloom.
- **Light:** one hard key (#FFF1E0, front-left, high) with texel-snapped PCFSoft shadows (2048, or 4096 for the master). The cool fill is deleted. A hemisphere light at 0.08 and a PMREM env at 0.3 lift the dark faces, and contact-shadow decals sit under the bars.
- **Ground:** a dusty #1A1511 pool fading to #070A11, with a grit normal map and a 5% dot grid. `NeutralToneMapping` keeps the ember on hue.

**Blender (Geoff's PC):** subsurface ceramic, chipped edges, transmissive glass, GI bounce and motion blur, using the same layout and camera exported as JSON.

## 7. Beat table (T from the cut)

| T | Word | Picture | Type |
|---|---|---|---|
| 0.00 | (cut) | 1800 footprint 30% drawn | — |
| 4.41 | cube | Unit cube extrudes | "1 cube = 1 trillion hours of work a year" |
| 6.35 | estimate | — | C1 (method, range) |
| 8.27 | eighteen | Rail; cursor at 1800 | **1800** · rough estimate |
| 10.27 | one | Bar rises to 1.29 | ≈ 1.3\*, whisker |
| 11.96 | nineteen | Camera trucks right | **1900** |
| 13.92 | two | Bar lands at 2.14 | ≈ 2.1\*, whisker |
| 14.6 | (E3) | Rail draws to today | Year rolls to 2026 |
| 16.08 | Today | Tower footprint | **2026** · ILO 2026; C2 |
| 18.08 | billion | Tower rises | "3.6 billion workers" |
| 20.92 | forty | — | "× 41 hours a week" |
| 22.64 | year | — | "× 52 weeks" |
| 24.08 | eight | Tower lands at 7.745 | **≈ 7.7 trillion hours of work a year** |
| 28.73 | more | — | Population line |
| 30.25 | quarter | Bracket on the bottom 1.91 | — |
| 31.49 | thinking | Ivory wave | "thinking · 25%"; C3 |
| 36.57 | physical | — | "physical · 75%"; "= 1.9 + 5.8" |
| 42.71 | Machines | Speck grows; ring | Dashed rail; **2027** · simulation; C4 |
| 47.11 | (gap) | Cut to A10 | — |

## 8. Hand-over into B8-B9

1. **`cubeWorld.ts`:**
   - The bars replace the 2×2×2 block.
   - `HUMANS_END` = {1.293, 2.140, 7.745, ivory 1.911}; the slide and the cap go.
   - `GLASS_ANCHOR` = (11.75, 0, 0.5). Cells grow +x, +y, −z, and each shell ends on the faces the camera sees.
   - `HORIZON_Y` comes from the pitch.
2. **Camera:** B8 opens on A's end pose and keeps its framing envelope, with the new `keepIn`. Yaw holds at 15°. Pitch cranes 8° → 16° over 2030-2040, so the 48³ block reads as a cube.
3. **Rail:** the cursor crosses a 98 px dashed stub (2027-2040) against 1,582 px of history. The year stays at 80 px.
4. **The late-2028 pass** outlines the ivory segment beside the glass cube.
5. **Ink:** delete the human-hull punch.
6. **`plan_sectionB.md`:** replace "2 ivory, 6 ember" with A's end state.

## 9. Build spec and CPU estimate

**Code:**
- `cubeWorld.ts`: `camPose(T)`, and `buildScene()` split from the renderer.
- `CubeZone.tsx`: the `EDITS` table and `layout(T)`.
- `cubeKit.tsx`: `Rail` and `Plate`.
- Also `CubesB8.tsx`, `timeline.json` and the test.

Render stills first: seven for A, three for B.

| Render (swangle, concurrency 2) | 1080p | 4K |
|---|---|---|
| A03: 1,131 f at 1.5-2.5 s a frame | 15-25 min | 1-1.5 h |
| B8: 813 f at 2.5-5 s a frame | 17-34 min | 1.5-2.5 h |
| Blender EEVEE, A03 | 5-12 h | — |

## 10. What the rounds changed

- **Round 1:** designer 1's bars, designer 2's journey and untouched take, designer 3's year and test.
- **Round 2 (Geoff):**
  - A ground ruler in perspective spaced years 7-10% unevenly, so a linear rail replaced it.
  - The first frame was dead, so the camera now moves from frame 0.
- **Round 2 (viewer):**
  - "8.3 bn people" beside "3.6 billion workers" confused, so the population now waits for "more of us".
  - "Today" was overloaded, so the year roll moved into E3.
- **Round 3:** the sum hit the tower, so its width is capped. The split labels hit the speck, so they moved left. B read flat, so it now cranes. The whiskers moved beside the bars.
