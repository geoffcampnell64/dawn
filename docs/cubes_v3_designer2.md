# Cubes v3, designer 2: the cinematic route

**v03 as watched:**
- The 2×2×2 block hides P2, P3, P6 and P7 as they arrive.
- The dates sit in a 30 px corner ledger.
- The camera barely moves, in flat light.

**Proposal:** make the cube world a place. The past stands back-left, the present in front, and a low sun rises on the right, the future side, where the machines appear.

## 1. History: keep it as a labelled estimate, staged as a journey

Each year gets its own station, and the camera travels from 1800 to today.
- **Flow:** the history becomes the shot's movement instead of a stall.
- **Understanding:** it gives the baseline, about 6× in 226 years, that L25 shatters.
- **Information:** two numbers, each marked * and backed by an on-screen method. "Estimate" is spoken twice.
- **Composition:** the stations and the horizon axis become the time axis that Section B extends.
- **Cutting it** would orphan "more of us". **Moving it** would break time order.

**Narration: the recorded takes, unchanged. No re-record.**

**L3** (12 words, 4.1 s): In an ordinary week, most of the world's adults go to work.

**L5** (110 words, 37.9 s at 2.9 w/s; the take runs 38.0 s): Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. By 1900, the estimate is about two cubes. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. The total has grown because there are more of us. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

**Rules check:**
- The longest sentence is 17 words.
- No sentence has more than 2 numbers, and each figure is said once.
- No aphorism and no "not X but Y".
- Every sentence ends on a fact.

**Edit holds, cut at existing silences:**
- New: +0.8 s after "single cube." and +0.6 s after "two cubes.".
- Kept: +1.2 s after "hours." and +1.4 s after "homes.".
- The shot runs 46.6 s.

## 2. Hidden cubes

**Cause:** the cubes are stacked and filled front-first, and the camera looks only 10° down.

**Fix:**
- **One single-layer row per date, filled left to right.** Each new cube lands at the right end of its row, the side nearest the sun and the camera. Nothing is ever stacked or placed behind.
- **Where the rows start:**

  | Year | Row starts at (x, z) |
  |---|---|
  | 2026 | (0, 0) |
  | 1900 | (−7.15, −2.5) |
  | 1800 | (−13.1, −5) |

- **Contents:**
  - 1800: 1 + 0.29.
  - 1900: 1 + 1 + 0.14.
  - 2026: 7 full + 0.745. The notch at the end shows "nearly".
- **Split:** cells 1-2 turn ivory (1 + 0.911), then slide 1.5 units toward the camera onto empty ground. The 0.089 cap moves into cell 8, which becomes 0.834.
- **Camera:** it stays in the front-right half-plane, so it always sees the front faces.
- **Guard:** every frame, the build projects each cube's and numeral's hull, and the render fails on any overlap.

## 3. Dates and the timeline

**Dates in the landscape:**
- Upright extruded numerals at each row's left end: 0.8 units tall (a cube is 1), 0.12 deep.
- Typeface: display grotesk (Inter Display class), SemiBold, tabular lining figures.
- Material: matte paper-white stone #F2F2EE with an emissive floor of 0.12, so they stay legible in shadow.
- Each writes on with a 0.5 s clip on its spoken year and casts a long shadow.
- Projected cap height: 150 px at the opening, at least 80 px at the end.

**Honesty code:**
- Measured and estimated years are solid.
- Simulated years ("2027", later 2028/2030/2040 in B) are hairline outlines in #8FE3FF.
- The * sits on the hours label: "≈ 1.3 trillion h *".

**Timeline figure: the horizon is the axis.**
- A linear hairline at y = 256 px, x 120-1800, running 1800 → 2040 at 7 px a year.
- Ticks every 10 years; labels every 50 years, plus 2040, in 28 px mono.
- An ember dot lands on each year as it is spoken.
- An ember cursor carries the year in 44 px display type. On "Today" it rolls 1900 → 2026 over 2 s while the ember line draws behind it.
- In L7 a dashed cool segment reaches 2027, following the token rule: simulation dashed from today.
- B extends it to 2040: 13 years take 91 px, against 1,582 px of human history.
- The ledger is dropped. The sum lines move to baselines 70, 140 and 196.

## 4. Motion (slow, no jitter)

One camera move, as a pure function with monotone-cubic interpolation (no overshoot):

| T (s) | On | Target (x, y, z) | Yaw | Distance |
|---|---|---|---|---|
| 0 | the cut | (−13.5, 0.5, −5) | 30° | 6.0 |
| 14.0 | "cubes." | (−7.0, 0.5, −2.5) | 22° | 7.5 |
| 23.6 | "eight" | (2.2, 0.5, 0) | 12° | 10.5 |
| 40.8 | the split hold | (3.4, 0.5, 0) | 2° | 12.0 |
| 46.6 | the cut | (4.4, 0.5, −0.5) | −4° | 12.8 |

**Camera constraints:**
- Yaw only decreases, distance and target x only increase.
- Pitch is fixed at 12°, which locks the horizon and the axis.
- No roll, no noise.
- No image point moves faster than 10 px a frame.
- 1800 leaves the frame left; the axis keeps the record.

**Objects:**
- Cubes rise over 0.8 s on the token ease, with no bounce. In the 2026 row a new cube starts every 0.75 s from "billion" and the last lands on "eight".
- The sun climbs from 5° to 7° and turns 4°, so shadows shorten from 11 to 8 units and swing.
- The dawn glow brightens.
- The ink in the glass is alive.
- Stars sit on a 3D sky sphere, so they pan correctly.
- The shadow camera snaps to its texel grid, so shadows don't shimmer.
- Optional, if the stills pass: a slow cloud shadow on the ground only.

## 5. Light and materials

**Light:**
- One hard DirectionalLight, #FFEBD8 at 3.4, 65° right of the final camera axis. Shadows stream back-left, toward the past.
- Hemisphere fill at 0.25.
- PCFSoft shadows at 4096.
- Sky dome: ink at the zenith, and a heat-red-to-gold band just above the right horizon, at most 30%. No bloom.

| Material | three.js on CPU (now) | Blender on Geoff's PC |
|---|---|---|
| Ember ceramic #F06A2A | RoundedBox with a 0.025 bevel (partial cubes get their own geometry). MeshPhysical: roughness map 0.65-0.85, clearcoat 0.1, glaze normal map, ±3% variation per cube. | Subsurface, chips, irregular hand-made edges, ember bounce light |
| Ivory paper #ECE4D2 | Roughness 1. Side normal map of stacked-sheet strata, so thinking work reads as a ream. Fibre top. Sheen 0.3, which raking light shows. | Displaced fibre, deckled edges |
| Glass + live ink | MeshPhysical without transmission: opacity 0.10, Fresnel rim, a PMREM sky env so it reflects the dawn, #8FE3FF edges. Ink canvas clipped to the hull; a sun glint. | Real transmission refracting the ink, thin film |
| Ground (playa) | #0E0E10, albedo noise, grit normal map. Dot grid only near the stations. Fog to ink. | Nishita sundial sky, ground mist, cloud shadows, motion blur |

Blender's 1,118 frames would take several nights on the UHD 620. The three.js version serves as the animatic, and both share the camera keys as JSON.

## 6. Beat table

T is seconds from the cut, from vo/P1v2/L05.words.json plus the holds.

| T (s) | Word | Picture | Type |
|---|---|---|---|
| 0.0 | the breath before "Count" | 1800 footprint drawing on; low sun off frame right | Axis at 35% |
| 4.41 | "cube." | The unit cube rises | "1 cube = 1 trillion hours of work a year" |
| 6.65 | "estimate" | — | C1: method and range |
| 8.57 | "eighteen" | **1800** writes on | 1800 dot; the key goes to the corner |
| 10.57 | "one" | Cell 2 rises to 0.29 | "≈ 1.3 trillion h *" |
| 11.85-13.81 | "nineteen"…"two" | **1900**; cells rise to 1, 1, 0.14 | "≈ 2.1 *"; cursor to 1900 |
| 15.57 | "Today" | The camera trucks right | Cursor rolls to 2026; **2026** at 17.6; C2 |
| 17.57-23.57 | "billion"…"eight" | The 2026 row fills | Sum terms on their words; ≈ 7.7 on "eight" |
| 28.21 | "more" | — | 1.0 / 1.6 / 8.3 bn people under the axis dots |
| 29.73 | "quarter" | A hairline traces cells 1-2 | — |
| 30.97 | "thinking" | Ivory wave, the pair slides forward, the cap moves into the notch | Thinking label; C3 |
| 36.05 | "physical" | — | Physical label; sum line 3 |
| 42.17 | L7 "Machines" | Glass speck at x 9.6 with a glint | Outlined **2027**, a ring, the dashed axis segment; C4 |
| 45.69 | "quickly" | The speck reaches 0.0876 | — |
| 46.57 | gap in L7 | Cut to A10 | — |

## 7. Top three risks

1. **Rebuild scope and continuity with B.** B8 must open on the new end pose, and the glass anchor moves to (9.6, 0, 0.5), growing +x, +y, −z. B9's composition has to be redone. Mitigation: shared pure functions, an end-state table, and stills at eight values of T first.
2. **The low sun reads as gloom.** Long shadows will cross the older stations. Mitigation: keep the sun at least 5° up, use the 0.25 fill and the type's emissive floor; fall back to a 12° sun.
3. **Density at 1080, and a speck of about 9 px.** Mitigation: drop the ledger, keep one ground label live at a time, hold the payoffs, give the speck a ring and a glint, and keep all type at least 28 px.
