# Cubes v3, designer 2 (cinematic)

**In v03**, the block hides P2, P3, P6 and P7, the dates are a 30 px ledger, and the camera barely moves. **Proposal:** a place. The past stands back-left, the present in front, and a low sun rises on the future side, where the machines appear.

## 1. History: keep it as a labelled estimate, staged as a journey

Each year gets its own station, and the camera travels from 1800 to today.
- **Flow:** the history becomes the shot's movement.
- **Understanding:** it sets the baseline (about 6× in 226 years) that L25 shatters.
- **Information:** two starred numbers, method on screen.
- **Composition:** it creates the time axis that Section B extends.
- **Cutting it** orphans "more of us"; **moving it** breaks time order.

**Narration: the recorded takes, unchanged. No re-record.**

**L3** (12 words, 4.1 s): In an ordinary week, most of the world's adults go to work.

**L5** (110 words, 37.9 s at 2.9 w/s; the take runs 38.0 s): Count that work in hours, and picture each trillion hours as a single cube. A rough estimate puts the world's working year in 1800 at a little over one cube. By 1900, the estimate is about two cubes. Today about three point six billion people work, on average a little over forty hours a week. Over a year, that comes to nearly eight trillion hours. The total has grown because there are more of us. About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. The rest is physical or done in person, in fields and factories, kitchens and care homes.

**Rules check:** longest sentence 17 words; at most 2 numbers a sentence; each figure said once; no aphorism; every sentence ends on a fact.

**Edit holds (at existing silences):** new, +0.8 s after "single cube." and +0.6 s after "two cubes."; kept, +1.2 s after "hours." and +1.4 s after "homes.". The shot runs 46.6 s.

## 2. Hidden cubes

**Cause:** the cubes are stacked and filled front-first, and the camera looks only 10° down.

**Fix:**
- **One single-layer row per date, filled left to right.** New cubes land at the right end, nearest the sun and camera. Nothing is stacked or placed behind.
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
- **Split:** cells 1-2 turn ivory (1 + 0.911) and slide 1.5 toward the camera onto empty ground; the 0.089 cap fills cell 8 (0.834).
- **Camera:** stays front-right, so it always sees front faces.
- **Guard:** the render fails if any two projected hulls (cubes, numerals) overlap.

## 3. Dates and the timeline

**Dates in the landscape:**
- Upright extruded numerals at each row's left end, 0.8 units tall (a cube is 1): display grotesk SemiBold, tabular figures.
- Matte stone #F2F2EE with a 0.12 emissive floor, so they stay legible in shadow.
- Each writes on with its spoken year; cap height 150 px down to at least 80 px.

**Honesty code:** measured and estimated years are solid; simulated years (2027, and later in B) are #8FE3FF hairline outlines. The * sits on the hours label.

**Timeline figure: the horizon is the axis.**
- A linear hairline at y = 256 px running 1800 → 2040 (7 px a year), ticks every 10 years, 28 px labels.
- Ember dots land on their spoken years. An ember cursor carries the year at 44 px and rolls 1900 → 2026 on "Today".
- In L7 a dashed cool segment reaches 2027 (simulation is dashed from today). B extends it to 2040: 13 years in 91 px against 1,582 px of history.
- No ledger; the sum lines sit at baselines 70, 140 and 196.

## 4. Motion (slow, no jitter)

One camera move, as a pure function with monotone-cubic interpolation (no overshoot):

| T (s) | On | Target (x, y, z) | Yaw | Distance |
|---|---|---|---|---|
| 0 | the cut | (−13.5, 0.5, −5) | 30° | 6.0 |
| 14.0 | "cubes." | (−7.0, 0.5, −2.5) | 22° | 7.5 |
| 23.6 | "eight" | (2.2, 0.5, 0) | 12° | 10.5 |
| 40.8 | the split hold | (3.4, 0.5, 0) | 2° | 12.0 |
| 46.6 | the cut | (4.4, 0.5, −0.5) | −4° | 12.8 |

**Constraints:** yaw only decreases; distance and target x only increase. Pitch is fixed at 12°, locking the horizon and axis. No roll, no noise, and no point moves more than 10 px a frame. 1800 leaves frame left; the axis keeps it.

**Objects:**
- Cubes rise over 0.8 s on the token ease, with no bounce. The 2026 row adds a cube every 0.75 s from "billion" to "eight".
- The sun climbs 5° → 7°, so shadows shorten from 11 to 8 units and swing. The dawn glow brightens and the ink is alive.
- Stars sit on a 3D sphere. The shadow camera snaps to its texel grid, so shadows don't shimmer.

## 5. Light and materials

**Light:** one hard key, #FFEBD8 at 3.4, 65° right of the final axis, so shadows stream back toward the past. Fill 0.25; PCFSoft 4096. The sky dome is ink, with a heat-red-to-gold band on the right horizon at most 30%. No bloom.

| Material | three.js on CPU (now) | Blender on Geoff's PC |
|---|---|---|
| Ember ceramic #F06A2A | 0.025 rounded bevel; roughness map 0.65-0.85; clearcoat 0.1; glaze normal; ±3% per cube | Subsurface, chips, ember bounce |
| Ivory paper #ECE4D2 | Roughness 1; stacked-sheet strata on the sides (a ream); sheen 0.3 | Displaced fibre |
| Glass + live ink | No transmission: opacity 0.10, Fresnel rim, sky env reflecting the dawn, ink clipped to the hull | Transmission, thin film |
| Ground (playa) | #0E0E10, grit normal, dot grid near the stations | Nishita sundial sky, mist, motion blur |

Blender's 1,118 frames would take several nights on the UHD 620, so three.js serves as the animatic, sharing the camera keys as JSON.

## 6. Beat table

T: seconds from the cut (L05.words.json plus holds).

| T (s) | Word | Picture | Type |
|---|---|---|---|
| 0.0 | breath | 1800 footprint drawing | Axis at 35% |
| 4.41 | "cube." | The unit cube rises | Unit leader |
| 6.65 | "estimate" | — | C1: method and range |
| 8.57 | "eighteen" | **1800** writes on | 1800 dot |
| 10.57 | "one" | Cell 2 rises to 0.29 | "≈ 1.3 trillion h *" |
| 11.85-13.81 | "nineteen"…"two" | **1900**; cells rise to 1, 1, 0.14 | "≈ 2.1 *"; cursor to 1900 |
| 15.57 | "Today" | Camera trucks right | Cursor rolls; **2026** at 17.6; C2 |
| 17.57-23.57 | "billion"…"eight" | The 2026 row fills | Sum terms; ≈ 7.7 |
| 28.21 | "more" | — | 1.0/1.6/8.3 bn people on the axis |
| 29.73 | "quarter" | A hairline traces cells 1-2 | — |
| 30.97 | "thinking" | Ivory wave, pair slides, cap moves | Label; C3 |
| 36.05 | "physical" | — | Label; sum line 3 |
| 42.17 | L7 "Machines" | Glass speck, glint | Outlined **2027**, ring, dash; C4 |
| 45.69 | "quickly" | The speck reaches 0.0876 | — |
| 46.57 | gap in L7 | Cut to A10 | — |

## 7. Top three risks

1. **Rebuild and B continuity.** B8 opens on the new end pose, with the glass anchored at (9.6, 0, 0.5) growing +x, +y, −z, and B9 is recomposed. Mitigation: shared pure functions and stills at eight values of T first.
2. **The low sun reads as gloom.** Mitigation: sun at least 5°, fill and emissive floor; fall back to a 12° sun.
3. **Density at 1080; a speck of about 9 px.** Mitigation: no ledger, one ground label at a time, held payoffs, a ring and glint, type at least 28 px.
