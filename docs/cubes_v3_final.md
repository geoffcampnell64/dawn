# Cubes v3: FINAL (merge of designers 1-3, three rounds)

10 Dec 2026. Nothing built, recorded or spent; for Geoff's approval.

**In one line:** 1800, 1900 and today become three bars on one ground line, each one cube deep, so no cube can hide another. A linear timeline rail with a large rolling year runs across the top. One slow camera move travels from the past to the present. **No re-record.**

## 1. History: keep 1800 and 1900, as an edit of the existing take

- **Flow:** the history is the camera's journey.
- **Viewer:** three bars make a trend (Geoff's A13 note), and "more of us" gets its evidence.
- **Information:** the take says "estimate" twice. Each bar adds an asterisk, a whisker and caption C1.
- **Composition:** the short bars free the top-left for the sum.

Rejected: designer 1's pickup (the recorded wording already meets the guide) and designer 3's cuts (two points make no trend).

## 2. Narration and audio edit

**L3:** In an ordinary week, most of the world's adults go to work.

**L5 (the existing take, as in script/parts):** Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. By 1900, the estimate is about two cubes. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. The total has grown because there are more of us. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

**L7, first sentence (unchanged):** Machines will overtake people at thinking work first, and quickly.

**Holds** (L05 frame, measured silence at −40 dB, added frames):

E1 frame 118 (4.71-5.15) +12 f, the unit cube · E2 250 (10.17-10.70) +10 f, 1800 · E3 329 (13.46-13.98) +24 f, the silent run to today · E4 566 (23.33-23.82) +29 f, the sum (existing) · E5 end of L5 +34 f, the split (existing).

- The shot runs 1,131 frames (47.11 s).
- In `timeline.json`, A10 and everything after it shift +46 frames.
- `cubes_zone_final.md` misquotes S3; fix it to the take.

## 3. Layout, build order, proof

One cube is one trillion hours. Cubes touch at a pitch of 1.0, so bar heights are exact. On the ground, one year is 0.045 units.

| Object | Centre x | Height |
|---|---|---|
| 1800 bar (its first cube is the unit cube) | 0.00 | 1.293 |
| 1900 bar | 4.50 | 2.140 |
| 2026 tower (ivory 0-1.911 after the split) | 10.17 | 7.745 |
| Glass: corner (11.75, 0, 0.5), grows +x +y −z | — | edge 0.02 → 0.0876 |

**Build order:**
- Cubes land only on top of their own bar.
- New bars appear only to the right of all the others.
- The split is a colour wave in place.

**Proof:**
- Every front face lies in z = +0.5, and nothing but ground decals has z > 0.5. The camera's z is always above 0.5, so a ray to any front face crosses only empty space.
- A landing cube is the top of its bar.
- Side faces stay clear: the gaps are ≥ 3.5 between bars and 1.08 to the glass, against a ray drift of ≤ 0.45 per unit of depth (yaw ≤ 24°).

**Camera.** PCHIP keys, with d interpolated in log. Pitch 8°, vertical FOV 30°, horizon at y 257.

T 0: (0.2, 0.75), d 6.5, 24° → T 10.6: (1.0, 0.85), 7.6, 23° → T 12.6: (2.4, 1.1), 10, 22.4° → T 16.1: (5.0, 2.0), 16, 20° → T 24.1: (6.0, 2.85), 23.5, 18° → T 47.1: (6.6, 2.95), 26.5, 15°. Each key gives target (x, y), d and yaw.

**Projected at 1080p:**
- Margins are ≥ 99 px.
- Motion is ≤ 4.6 px a frame.
- End frame: the bars at x 458-559 and 761-857, the tower at 1183-1284 (top y 164), the speck at 1350.

**Test (`tools/check_cubes.ts`).** It runs headless on the same pure functions, every frame of A03 and B8, and fails if:
- any of the 25 front-face rays per cube hits something else first, from arrival to 0.5 s after landing;
- more than 1 of a cube's 9 top-face rays does;
- a hull comes within 48 px of the frame edge;
- a `layout(T)` text rect overlaps a hull or another rect;
- d or target x decreases, or yaw increases;
- any corner moves more than 8 px a frame;
- any mesh has z > 0.5.

## 4. Dates and the timeline figure

**Rail (screen space, exactly linear):**
- At y 70, from x 120 to 1800, covering 1800-2040 at 7 px a year.
- It fades in at 25% on "eighteen".
- It is solid paper behind the cursor. On "Machines" it adds a dashed #8FE3FF stretch from 2026 to 2040.
- 50-year labels at 28 px; ember dots mark 1800, 1900 and 2026.

**Year:**
- 80 px mono, tabular figures, odometer roll, centred under the cursor.
- A 28 px tag below it: "rough estimate \*", "ILO 2026" or "simulation" (#8FE3FF; the year turns cool too).

**Ground plates:**
- A 40 px year under each bar.
- "≈ 1.3\*" and "≈ 2.1\*" above the history bars, with range whiskers (1.0-1.6, 1.6-2.5) beside them.
- Population (1.0 / 1.6 / 8.3 bn people) only on "more of us".

**Sum:** top-left, no more than 1,000 px wide.

## 5. Motion

- **Camera:** moving from frame 0, with no roll and no noise. It trucks through time and pulls back as the totals grow, then drifts (d +13%, yaw −3°).
- **Cubes:** each extrudes in 0.7 s on the token ease. Tower cubes land every 0.74 s.
- **Ivory wave:** 0.8 s.
- **Key light:** elevation 30° → 40° and azimuth +6°, so the shadows shorten.
- **Ink:** always alive.

## 6. Materials and light

**three.js r170 on CPU, now:**
- **Bevels:** `RoundedBoxGeometry`, radius min(0.03, h/2).
- **Ember ceramic:** #F06A2A, roughness map 0.62-0.85, pitted normal map, ±2% value per cube.
- **Ivory paper:** #ECE4D2, roughness 1, fibre bump, striated sides that read as a ream, not plastic.
- **Glass:** opacity 0.10, #8FE3FF edges, env-reflection rim. No transmission, no bloom.
- **Light:** one hard key (#FFF1E0, front-left, high) with texel-snapped PCFSoft shadows at 2048 (4096 for the master). The cool fill is deleted. Hemisphere 0.08 plus a PMREM env at 0.3 lift the dark faces; contact-shadow decals sit under the bars.
- **Ground:** a dusty #1A1511 pool fading to #070A11, with a 5% dot grid.
- **Tone:** `NeutralToneMapping`.

**Blender (Geoff's PC):** subsurface, chips, transmissive glass, GI and motion blur, using the same layout and camera exported as JSON.

## 7. Beat table (T from the cut)

| T · word | Picture | Type |
|---|---|---|
| 0.00 (cut) | 1800 footprint 30% drawn | — |
| 4.41 cube | Unit cube extrudes | "1 cube = 1 trillion hours of work a year" |
| 6.35 estimate | — | Caption C1 (method, range) |
| 8.27 eighteen | Rail; cursor at 1800 | **1800** · rough estimate |
| 10.27 one | Bar rises to 1.29 | ≈ 1.3\*, whisker |
| 11.96 nineteen | Camera trucks | **1900** |
| 13.92 two | Bar lands at 2.14 | ≈ 2.1\*, whisker |
| 14.6 (E3) | Rail draws to today | Year rolls to 2026 |
| 16.08 Today | Tower footprint | **2026** · ILO 2026; C2 |
| 18.08 billion · 20.92 forty · 22.64 year | Tower rises | Sum terms, one per word |
| 24.08 eight | Tower lands at 7.745 | **≈ 7.7 trillion hours of work a year** |
| 28.73 more | — | Population line |
| 30.25 quarter | Bracket on the bottom 1.91 | — |
| 31.49 thinking | Ivory wave | "thinking · 25%"; C3 |
| 36.57 physical | — | "physical · 75%"; "= 1.9 + 5.8" |
| 42.71 Machines | Speck grows; ring | Dashed rail; **2027** · simulation; C4 |
| 47.11 (gap) | Cut to A10 | — |

## 8. Hand-over into B8-B9

1. **`cubeWorld.ts`:**
   - The bars replace the 2×2×2 block.
   - `HUMANS_END` = {1.293, 2.140, 7.745, ivory 1.911}; the slide and the cap go.
   - `GLASS_ANCHOR` = (11.75, 0, 0.5). Cells grow +x, +y, −z, and each shell ends on visible faces.
   - `HORIZON_Y` comes from the pitch.
2. **Camera:** B8 opens on A's end pose and keeps its framing envelope (with the new `keepIn`). Yaw holds at 15°. Pitch cranes 8° → 16° over 2030-2040.
3. **Rail:** the cursor crosses the 98 px dashed stub (2027-2040) against 1,582 px of history.
4. **Late 2028:** outline the ivory segment beside the glass.
5. **Ink:** delete the human-hull punch.
6. **`plan_sectionB.md`:** update it to A's end state.

## 9. Build spec and CPU estimate

**Code:**
- `cubeWorld.ts`: `camPose(T)`; `buildScene()` split from the renderer.
- `CubeZone.tsx`: `EDITS`, `layout(T)`.
- `cubeKit.tsx`: `Rail`, `Plate`.
- `CubesB8.tsx`, `timeline.json`, and the test.

Render seven A stills and three B stills first.

| Render (swangle, concurrency 2) | 1080p | 4K |
|---|---|---|
| A03: 1,131 f at 1.5-2.5 s a frame | 15-25 min | 1-1.5 h |
| B8: 813 f at 2.5-5 s a frame | 17-34 min | 1.5-2.5 h |
| Blender EEVEE, A03 | 5-12 h | — |

## 10. What the rounds changed

- **Round 1:** designer 1's bars, designer 2's journey and take, designer 3's year and test.
- **Round 2:**
  - Geoff: a ground ruler in perspective spaced years 7-10% unevenly, so a linear rail replaced it.
  - Geoff: the first frame was dead, so the camera now moves from frame 0.
  - Viewer: "8.3 bn people" next to "3.6 billion workers" confused, so the population waits for "more of us".
  - Viewer: "Today" was overloaded, so the year roll moved into E3.
- **Round 3:** the sum's width is capped, the split labels moved left, B cranes, and the whiskers moved off the bars.
