# Cubes v3, designer 3: viewer advocate and contrarian

**A first-time viewer needs four things:** one cube = a trillion hours of human work a year; today fills nearly eight; a quarter is thinking work; machines arrive as a future speck. History is optional. It earns its seconds only as a **time axis** that B's 2028/2030/2040 also land on.

## 1. History: keep 1800 spoken, run silently to today, cut 1900

| Option | Effect on flow, viewer, info and composition |
|---|---|
| Keep as now | 9 s and 4 hedged numbers before the main payoff. 1900 adds nothing that 1800 doesn't. |
| Cut entirely | Simplest, but there is no left end for a timeline, and 2026 just appears. |
| **1800, then a silent 2-s run** | Saves 3.6 s. Gives 2 history numbers and 1 hedge. The 226-year solid rail against B's 14-year dashed stub *shows* that people's work grew slowly. |

Cut S3 (1900) and S6 ("more of us"). The rolling population figure shows S6 instead. **No re-record:** every kept sentence is already in the L05 take, so this is an edit only.

**L3 (unchanged):** In an ordinary week, most of the world's adults go to work.
**L5:** Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

| | Words | Est. at 2.9 w/s |
|---|---|---|
| L3 | 12 | 4.1 s |
| L5 (sentences: 14 / 16 / 17 / 10 / 17 / 16) | 90 | 31.0 s |
| Total | 102 | 35.2 s |

**Rules check:**
- Every sentence is ≤ 17 words with ≤ 2 numbers, and each number is said once.
- No sentence opens on a date.
- No aphorism and no "not X but Y"; every sentence ends on a fact.

The cut to A10 lands at T 41.5 (was 45.2).

## 2. Cubes hidden behind cubes

**Cause:** the 2×2×2 block, a 10° pitch, and a fill order that adds back-row cubes behind front-row ones.

**Fix: a wall 4 cubes wide, 2 high and 1 deep, facing the camera.** All 8 are visible and countable.
- Columns at x −1.575, −0.525, 0.525, 1.575; rows at y 0 and 1.05.
- Fill order: the bottom row left→right, then the top row left→right. Every new cube is nearer the camera than the existing ones, or on top of them.
- 1800's partial (P1 at 0.29) stands in clear view. Today's notch (P7 at 0.745) is the top-right corner, against the sky.
- Thinking = the left column (1.91), **exactly one column in four**. It slides to x −2.875.
- The glass anchor moves to (−3.725, 0, 0.5). The glass grows away from the camera, into open ground.

**Guards:**
- An arriving cube's seams brighten from 35% to 80% and back over 0.4 s.
- A still check raycasts 25 points on each new cube at its arrival frame and fails if fewer than 90% are unoccluded.

The pitch stays at 10° and the horizon at y 304. A steeper camera would lose the sky band.

## 3. Dates and the timeline figure

**The year:**
- Top-right, right-aligned at x 1800, baseline y 196.
- Display grotesk, light weight, tabular figures, 168 px, paper #F2F2EE.
- Odometer roll when the year changes.

**Under the year, in 28 px mono:**
- A status tag: "rough estimate" (steel), "measured · ILO" (paper) or "simulation" (#8FE3FF).
- The population, rolling with the year.

B reuses this slot for 2027, late 2028, 2030 and 2040.

**The rail:**
- A hairline at y 268 from x 120 to 1800, linear from 1800 to 2040 at 7 px a year.
- Solid up to the 2026 "today" tick, then dashed, which is the house chart grammar.
- 50-year ticks.
- An ember marker for the current year; the rail behind it brightens.
- A thin ember line above the rail plots the human total from 1.3 to 7.7.
- In B, a dashed cool machine line starts at 2027 and leaves the top of the frame in 2029.

## 4. Motion (slow, no jitter)

- **Orbit:** yaw 32° → 18°, linear, already moving on the cut. The pitch is fixed, so the horizon holds and the parallax comes from the grid. B continues to 10°, then holds.
- **Rise:** d = 5.8·e^(0.0075T), reaching 7.90 at the cut, which matches B.
- **Key light:** elevation rises from 24° to 30°. The shadows shorten, like a sundial. The horizon warms 2% toward #2A1C16.
- **Objects:**
  - The cubes extrude with the token ease, no overshoot.
  - The glass ink is in 3D and parallaxes with the orbit.
  - The odometer years and the rail marker move.
  - The stars stay static.

## 5. Materials

**three.js on CPU:**
- **Light:** one hard key. Delete the cool fill and drop the hemisphere light to 0.08. A PMREM sky env map lifts the dark faces.
- **Ground:** dusty #1C1612 near the cubes, falling to ink. The shadows are currently invisible on near-black.
- **Edges:** `RoundedBoxGeometry` with radius 0.025, so the edges catch highlight lines. This is the biggest gain against the "CG box" look.
- **Ember ceramic:** roughness 0.7, a speckle roughness map and a pitted normal map, ±3% value per cube.
- **Ivory paper** (it reads as concrete now): #EFE6D3, sheen 0.3. Fine horizontal striation on the sides so it reads as **a ream of paper**.
- **Glass:** env-map reflection at opacity 0.14 with cool edges. The ink is 3D `LineSegments`/`Points` inside the volume, alive. No transmission: it doubles frame time on swangle.
- **Also:** contact-shadow decals, and 2-3% grain in the grade.

**Blender only:** subsurface ceramic, chipped edges, refractive thin-film glass, a Nishita dawn sky, GI bounce. Route: export the camera rule as JSON to a Blender script, and lay the same SVG type over the plates.

## 6. Beat table (T from the cut; re-key from words.json)

| T | Word | Picture | Type |
|---|---|---|---|
| 4.41 | *cube* | P0 extrudes | "1 cube = 1 trillion hours of work a year" |
| 7.77 | *eighteen* | Rail draws | **1800**, "rough estimate" |
| 9.77 | *one* | P1 rises to 0.29 | "≈ 1.3*"; caption C1 |
| 10.9-12.9 | (silent) | Marker 1800→2026; the wall fills to 7.745 | Year and population roll |
| 12.90 | *Today* | Block held, notch top-right | **2026**, "measured · ILO" |
| 14.90-19.46 | *billion / forty / year* | Held | The sum's terms wipe on |
| 20.90 | *eight* | Leader to the block | **≈ 7.7 trillion hours** (hold 1.6 s) |
| 24.70 | *quarter* | Left column traced | — |
| 25.94 | *thinking* | Ivory wave, then the slide | "thinking · 1.9 · 25%" |
| 31.02 | *physical* | Ember block | "physical · 5.8 · 75%" (hold 1.4 s) |
| 37.14 | *Machines* | Speck; the marker crosses onto the dashed rail | **2027**, "simulation" |
| 41.54 | (gap) | Cut to A10 | — |

## 7. Top 3 risks

1. **Continuity:** the wall, `IVORY_X`, `GLASS_ANCHOR` and the yaw all change B8-B9. Mitigation: update the shared cubeWorld.ts constants once, then check B stills at 2028, 2030 and 2040.
2. **The silent run reads as a flourish, or Geoff misses 1900.** Mitigation: the 1900 tick is visible as the marker passes, and S3's audio still exists if it has to go back in.
3. **CPU cost, and ivory that still reads as stone.** Mitigation: render the six stills first.
