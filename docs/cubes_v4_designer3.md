# Cubes v4, designer 3: THE DECIMAL ROAD

10 Dec 2026. Nothing built or spent; for Geoff.

## 1. Keep the cube, change the shape

The narration fixes the unit, so the cube stays. What failed is the **shape**: viewers read a block by its edge lengths. The shape also sets how many powers of ten the camera must travel, and that travel is the felt scale.

| 108,000 cubes as | Size | Linear ratio to today's human row | Decades of camera travel | Visible when framed whole? |
|---|---|---|---|---|
| Block 48³ (v03) | 48 m | 24× | 1.4 | yes, reads small |
| Carpet | 329 × 329 m | 118× | 2.1 | yes |
| Single file | 108 km | 14,000× | 4.1 | **no** (0.02 px) |
| **Road ten wide** | **10.8 km × 10 m** | **10,800×** | **4.0** | **yes** (1.5-1.8 px of lit glass) |

**Everything is laid in rows of ten.** Lanes ten cubes wide stand left to right in time order: **1800 · 1900 · 2026 (people) · machines**. Each starts at a cast **ten-slot tray**, so "how much of ten" reads with no drawn lines:

| Lane | Fill |
|---|---|
| 1800 | 1.3 slots |
| 1900 | 2.1 slots |
| Today | 7.7 slots (1.9 ivory + 5.8 ember) |
| People, 2040 | 9.2: **all human work never fills one row** |
| Machines, 2030 | 12 rows + 3 |
| Machines, 2040 | **10,800 rows: a glass road 10.8 km long** |

Base ten *is* Powers of Ten: a row is 10, a square 100, 100 m is 1,000, 1 km is 10,000. The road is linear; only the camera works in log.

**Scale references:**
- At eye height the cube reaches your hip.
- Remotion projects real **kilometre posts** (1, 2, 5, 10 km) and an Eames-style **scale bar** relabelled each decade.
- No CG person (Geoff's rule). A base-mesh figure is an optional test still only.

## 2. Materials and light: nothing drawn on top

- **Physical work: ember ceramic** (#B8562C, roughness 0.85, slight subsurface). Handmade: chips, irregular edges, ±3% value per cube.
- **Thinking work: ivory paper block** (#E9E2D3, roughness 0.95). Ream striations on the sides.
- **Machine work: identical optical glass** (TCR refs: IOR 1.45, faint smoke).
  - Edges show **physically**: a 3 mm *frosted* chamfer catches the key, like machined acrylic. **No wireframe.**
  - Far off, the road reflects the dawn sky at grazing angles: a river of light.
- **Ink:** Remotion corner-pins live MINDS networks into the ~200 nearest glass cubes, and runs a relay along the road's projected centreline. Nothing in Blender is emissive.
- **Trays:** basalt recesses with 1 cm grooves between the slots.
- **Ground:** a playa with texture at every scale, so the zoom always reads as motion: pebbles, polygon cracks, erosion fields, tonal bands. It is #33261F near the lanes and falls to black over a radius that scales with camera height.
- **Sun +6°** (Nishita sky), from screen right, 35° off the road axis, just out of frame. **Not +1°:** at +1° a 1 m cube throws a 57 m shadow, and the road would bury the human lanes. At +6° the shadow is 9.5 m long and falls 5.5 m sideways, so a 6 m median keeps people lit.
- **Lane x positions (m):** 1800 −40…−30 · 1900 −28…−18 · today −16…−6 · machines 0…10. The road advances in +y.

## 3. Camera: one closed-form rule, A through B

- **Fixed orientation:** 35 mm, pitch 12° down, yaw −8°, no roll. The horizon sits at y 145-176 px.
- **Position:** `cam(t) = P(t) − s(t)·ray`, where `ray` passes through the fixed pixel (1150, 800).
  - P always projects to that pixel.
  - Moving along `ray` is an exact uniform scaling of the world about P: a true Powers-of-Ten zoom.
- **Section A:** P trucks right along the start line: 1800 tray (x −38) → 1900 (−26) by *two* → today (−12) by *eight* → machine tray (0).
  - s = 6 → 8 → 18 → 30 m, as monotone PCHIP in log s.
  - Under 7 px a frame.
- **Section B:** P = origin, **s = 30·10^(0.1t): 10× every 10 s, the Eames rate**, constant for 0-17 s.
  - A raised-cosine ramp to 0.01 decades/s over 17-19 s, then a drift. Continuous rate, so the motion is C1.
  - At most 8.6 px a frame; the compositor adds vector blur.
- **Why it cannot stutter:**
  - Bake one key per frame from the formula, LINEAR interpolation.
  - v03 stepped because the camera reacted to the block outgrowing the frame. Here it never reacts to content.
  - The test fails if log s decreases or its second difference spikes.

Projected at 1080p (checked numerically):

| t (L25) | s | One cube | Notes |
|---|---|---|---|
| 0 | 30 m | 62 px | Today's row at x 458-913 |
| 3.6 (crossing) | 69 m | 27 px | — |
| 7.9 (2030) | 185 m | 10 px | The 2030 patch is about 100 px across |
| 19 | 1.9 km | 1 px | Human row is a 7 px ember sliver. **The road's end is visible** at y 245, 74 px below the horizon. |

## 4. Dates and A → B

- **Rail** in the sky band: linear 1800-2040, solid to 2026, then dashed #8FE3FF. It has an odometer year and a tag ("rough estimate \*", "ILO 2026", "simulation").
- Year plates at the tray fronts; whiskers beside the history rows.
- **A ends** on P = machine tray at s = 30, with the speck in slot 1 ("2027 · simulation"). **B opens on that exact pose, already moving.**
- People hold at 7.7 (ILO) until 2030, then ease to 9.2 (2.3 ivory + 6.9 ember), labelled "simulation".
- The machine count is `sim(year)`, log-interpolated from `data/wargame_labour_by_year.csv`. Partial cubes are cut, never rounded.

## 5. Beat table (recorded word times; add the v3 holds E1-E5 to A)

| Line · time · word | Picture | Overlay |
|---|---|---|
| L5 0.00 *Count* | 1800's empty tray, camera moving | — |
| 4.24 *cube* | Unit cube extrudes | "1 cube = 1 trillion hours of work a year" |
| 7.60 *eighteen* | — | Rail; **1800** · rough estimate |
| 9.60 *one* | Slot 2 rises to 0.3 | ≈ 1.3\*, C1 |
| 10.88-12.84 *nineteen…two* | Truck; 1900 fills to 2.1 | **1900** ≈ 2.1\* |
| 14.00 *Today* | Truck on | Year rolls to **2026** · ILO |
| 16.00-20.56 | Ember slots fill left to right | Sum terms on their words |
| 22.00 *eight* | Lands at 7.7 | **≈ 7.7 trillion hours of work a year** |
| 28.20 *thinking* | Ivory wave over slots 1-1.9, in place | thinking 1.9 · 25% |
| 33.28 *physical* | — | physical 5.8 · 75% |
| L7 0.00 *Machines* | Glass speck in the machine tray | **2027** · simulation |
| L25 0.00 | Resume, moving | — |
| 3.58 *2028* | Glass reaches 1.9, beside the ivory; held 1.5 s | "passes human thinking work · late 2028" |
| 5.30 *2030* | Tray full; rows advance | **2030** |
| 7.78 *120* | — | "≈ 123 = 12 rows of ten + 3" |
| 9.8-13.0 *2040…cubes* | Year 2030 → 2040; the road races to 10.8 km | Kilometre posts tick; **108,000** |
| 14.40 *nearly* | Bracket on the 9.2 row | "≈ 11,800× all human work (2040, simulation)" |
| 20.66 / 23.88 | Relay runs along the road | "48 trillion full-time (2,250 h)" · "> 5,000 per person alive" |
| 32.94 | Cut to B10 | — |

## 6. Blender build spec (`cube_world.py --beat A|B`)

- **Driver:** `cube_timeline.json`, generated from the words files: P, s, the counts, the ivory share and the year, per frame.
- **Human cubes:** about 30 unique handmade meshes.
- **Machine cubes:** one Geometry Nodes object.
  - Points in rows of ten; `index < N` is visible; the last cube is cut to its fraction.
  - The head's three rows drop in over 0.5 s.
  - **LOD** by distance from the Active Camera:

    | Distance | Mesh | Glass |
    |---|---|---|
    | < 120 m | Bevelled, frosted chamfer | Full |
    | 120 m-1.5 km | Plain box | Cheaper |
    | > 1.5 km | One box per 100 rows, seam bump (cubes are already < 1 px) | Glossy + smoke |

  - Instances stay unrealised.
- **Render:** 1080p output. Cycles CPU at 75%, 24 samples, adaptive threshold 0.03, OIDN. Bounces 6 / transmission 6 / glossy 3, caustics off, persistent data on, vector blur.
- **Passes for Remotion:**
  - beauty
  - Z
  - object index (glass, ivory, ember, trays)
  - per-frame JSON: camera K and RT, horizon y, the corners of the 200 nearest glass cubes, the road centreline every 100 m, the km posts
- **Budget:** 1,926 frames (A 1,131 + B 795).

  | Route | Per frame | Total |
  |---|---|---|
  | EEVEE, raytraced | ~8-15 s | ~4-8 h, one night |
  | Cycles | ~30-35 s | ~16-19 h, two nights |

  - 100-frame resumable chunks.
  - No 12 fps + RIFE: repeating rows warp.
- **First (READY, about 1 h):**
  - The Q0 benchmark.
  - Five 960×540 stills: the unit cube; the split with empty slots; the crossing; 2030; the 2040 road end.
  - A 480p animatic of the B move.
- **Finals:** GATED on Geoff's yes.
