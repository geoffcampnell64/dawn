# Cubes v4, designer 3: THE DECIMAL ROAD

10 Dec 2026. Nothing built, rendered or spent; for Geoff.

## 1. The idea: keep the cube, change the shape

The narration fixes the unit ("picture each trillion hours as a single cube"), so the cube stays. What failed is the **shape**. A compact block shrinks the 14,000× ratio, because the viewer reads it from edge lengths. The shape also decides how many powers of ten a camera has to travel, and that travel is the felt scale:

| Shape of 108,000 cubes | Its size | Linear ratio to today's human row | Decades of camera travel | Visible when framed whole? |
|---|---|---|---|---|
| Block 48³ (v03) | 48 m | 24× | 1.4 | yes, but it reads small |
| Carpet 329 × 329 | 329 m | 118× | 2.1 | yes |
| Single file | 108 km | 14,000× | 4.1 | **no** (1 m = 0.02 px) |
| **Road ten wide** | **10.8 km × 10 m** | **10,800×** | **4.0** | **yes** (1.5-1.8 px of lit glass) |

**Decision: everything is laid in rows of ten.** Each era gets a lane ten cubes wide. Lanes stand side by side, left to right in time order: **1800 · 1900 · 2026 (people) · machines**. Each lane starts at a cast **ten-slot tray** sunk into the ground, so you can see "how much of ten" with no lines drawn:

- 1800 fills 1.3 of ten slots; 1900 fills 2.1; today fills 7.7 (1.9 ivory + 5.8 ember).
- In 2040, people fill **9.2: all human work still does not fill one row of ten.**
- The machine lane fills its tray, then keeps adding rows of ten toward the horizon: 2030 is 12 rows + 3; 2040 is **10,800 rows, a glass road 10.8 km long.**

Base ten *is* Powers of Ten: a unit, a row (10), a square (100), 100 m (1,000), 1 km (10,000). The camera passes each landmark at a fixed time interval. The road is linear and honest; only the camera works in log.

**Scale references:** at eye height the cube reaches the hip, so the unit is human-sized. Remotion projects real **kilometre posts** along the road (1, 2, 5, 10 km) and an Eames-style **scale bar** that is relabelled each decade (10 m → 100 m → 1 km). No CG person (Geoff's rule on generated people). A CC0 base-mesh figure is an optional test still only.

## 2. Materials and light (nothing drawn on top)

- **Physical work, ember ceramic** (#B8562C, rough 0.85, slight SSS). Handmade: irregular edges, chips, ±3% value per cube.
- **Thinking work, ivory paper block** (#E9E2D3, rough 0.95). Ream striations on the sides, so it reads as stacked paper, not plastic.
- **Machine work, precise optical glass** (TCR refs). IOR 1.45, a faint smoke tint, identical cubes.
  - Edges show **physically**: a 3 mm *frosted* chamfer (rough 0.35) catches the key, the way machined acrylic does in TCR1/6/14.
  - **No wireframe and no edge lines.**
  - At distance the road shows as a strip of dawn sky reflected at grazing angles (Fresnel), like a river of light.
- **Ink:** Remotion corner-pins live MINDS networks into the ~200 nearest glass cubes. A bold relay snaps along the road's projected centreline to the horizon. Nothing in Blender is emissive.
- **Trays:** dark basalt-cast recesses, 2 cm deep, with 1 cm grooves between slots. The empty slots read under raking light.
- **Ground:** a dry playa that has texture at every scale, so the zoom always reads as motion:
  - pebbles (cm)
  - polygon cracks (1-5 m)
  - erosion fields (100 m)
  - tonal bands (km)

  It is dusty #33261F near the lanes and falls toward black over a radius that scales with camera height.
- **Sun +6°** (first full light, Nishita sky), from screen right, 35° right of the road axis, just out of frame. **Changed from +1°:** at +1° a 1 m cube casts a 57 m shadow, so the machine road would bury the human lanes. At +6° the shadow is 9.5 m long and falls 5.5 m sideways, so a 6 m median keeps the people lit. The road runs toward the sun side and catches its sheen.

Lane x positions (m): 1800 −40…−30 · 1900 −28…−18 · today −16…−6 · (median) · machines 0…10. Rows advance in +y, toward the horizon.

## 3. Camera: one rule for A and B, no keys to stutter

- **Fixed orientation throughout:** 35 mm, pitch 12° down, yaw −8°, no roll. The horizon sits at y ≈ 145-176 px, so the sky band carries the rail.
- **Position:** `cam(t) = P(t) − s(t)·ray`. `ray` points through the fixed pixel (1150, 800), so P always projects to the same pixel; the camera rises at 19.8°.
  - With fixed orientation, moving along `ray` is an exact uniform scaling of the world about P: a true Powers-of-Ten zoom.
- **Section A:** P trucks right along the start line: 1800 tray (x −38) → 1900 (−26) by *two* → today (−12) by *eight* → machine tray (0) at the end.
  - s = 6 → 8 → 18 → 30 m, as monotone PCHIP in log s.
  - Truck ≤ 7 px a frame.
- **Section B:** P = (0, 0, 0). **s = 30·10^(0.1·t)**, i.e. **10× every 10 s, the Eames rate**, held constant from t = 0 to 17 s.
  - A raised-cosine ramp to 0.01 decades/s over 17-19 s, then a drift. The rate is continuous, so the motion is C1.
  - Max image motion is 8.6 px a frame at 900 px from P; the compositor adds vector blur.
- **Why it cannot stutter:** pose is a closed-form function of frame number. Bake **one key per frame with LINEAR interpolation**, never sparse Bézier keys. The test fails if log s ever decreases, or its second difference spikes above 1e-4.
- v03's jumps came from the block outgrowing the frame and the camera catching up in steps. Here the camera never reacts to the content.

Projected at 1080p (checked numerically):

| t (L25) | s | Cube | Today's row | Road end |
|---|---|---|---|---|
| 0 | 30 m | 62 px | x 458-913 | — |
| 3.6 (crossing) | 69 m | 27 px | 207 px wide | — |
| 7.9 (2030) | 185 m | 10 px | — | 2030 patch ≈ 100 px |
| 19 | 1.9 km | 1 px | 7 px ember sliver | **y 245, 74 px below the horizon, 1.5 px wide: the end is visible** |
| 33 | 2.7 km | — | — | — |

## 4. Dates and timeline

- **Rail** in the sky band (y 70): linear 1800-2040, solid to 2026, dashed #8FE3FF after. It has an odometer year and a tag: "rough estimate \*", "ILO 2026" or "simulation".
- Year plates are projected at each tray's front edge.
- Whiskers (1.0-1.6, 1.6-2.5) beside the history rows.
- B's cursor runs the dashed stretch 2027 → 2040.

## 5. A to B

- A ends on P = machine tray at s = 30, with the speck in slot 1 ("2027 · simulation").
- B opens on **that exact pose, already moving**.
- People stay at the ILO 7.7 until 2030, then ease to 9.2 (2.3 ivory + 6.9 ember) through 2030-2040, labelled "simulation".
- Machine count = `sim(year)`, log-interpolated between the yearly values in `data/wargame_labour_by_year.csv`. A partial cube is a cut cube, never rounded.

## 6. Beat table (word times from the recorded takes; add the v3 holds E1-E5 to A)

| Line · time · word | Picture | Overlay |
|---|---|---|
| L5 0.00 *Count* | 1800's empty tray, camera moving | — |
| 4.24 *cube* | Unit cube extrudes in slot 1 | "1 cube = 1 trillion hours of work a year" |
| 7.60 *eighteen* | — | Rail fades in; **1800** · rough estimate |
| 9.60 *one* | Slot 2 rises to 0.3 | ≈ 1.3\*, whisker, C1 |
| 10.88 *nineteen* | Truck right; 1900's tray fills to 2.1 by *two* (12.84) | **1900** |
| 14.00 *Today* | Truck on; the year rolls | **2026** · ILO |
| 16.00 / 18.84 / 20.56 | Ember slots fill left to right | Sum terms on *billion*, *forty*, *year* |
| 22.00 *eight* | Lands at 7.7 (7 + 0.7) | **≈ 7.7 trillion hours of work a year** |
| 25.44 *more* | — | Population line |
| 28.20 *thinking* | Ivory wave over slots 1-1.9, in place | thinking 1.9 · 25% |
| 33.28 *physical* | — | physical 5.8 · 75% |
| L7 0.00 *Machines* | Glass speck in the machine tray; arrive at s = 30 | **2027** · simulation |
| L25 0.00 | Resume, moving at 0.1 decades/s | — |
| 3.58 *2028* | Glass reaches 1.9 = the ivory, side by side; held 1.5 s | "passes human thinking work · late 2028 · simulation" |
| 5.30 *2030* | Tray full; rows advance (12 + 3) | **2030** |
| 7.78 *120* | — | "≈ 123 = 12 rows of ten + 3" |
| 10.10 *2040* | Year 2030 → 2040 over 9.8-13.0. The road races out to the horizon. | Kilometre posts tick at 1, 2, 5 and 10 km |
| 13.00 *cubes* | Road ends at 10.8 km | **108,000** · 10,800 rows |
| 14.40 *nearly* | Bracket on the 9.2 human row | "≈ 11,800× all human work (2040, simulation)" |
| 17-19 | Camera eases to a drift | Scale bar "1 km" |
| 20.66 *48* · 23.88 *5,000* | Relay runs along the road | "48 trillion full-time (2,250 h)" · "> 5,000 per person alive" |
| 32.94 | Cut to B10 | — |

## 7. Blender build spec (`blender/cube_world.py --beat A|B`)

- **Driver:** `blender/cube_timeline.json`, generated from the words files: `P(t)`, `s(t)`, `N_machine(t)`, `N_people(t)`, the ivory share and the year. Camera keys are baked per frame.
- **Human cubes:** about 30 unique handmade meshes, which are cheap.
- **Machine cubes:** one Geometry Nodes object.
  - Points in rows of ten; `index < N` is visible, and the last cube is cut to its fraction.
  - The head's three rows land: a 0.4 m drop over 0.5 s.
  - **Distance LOD** uses the Active Camera node:
    - < 120 m: bevelled glass with a frosted chamfer, transmission 8
    - 120 m-1.5 km: plain box, cheaper glass
    - > 1.5 km: one box per 100 rows, glossy + smoked shader, seam bump (cubes are already < 1 px)
  - Instances stay unrealised: 108,000 instances is light for Cycles.
- **Render:** output 1920×1080, Cycles CPU at 75%, 24 spp with adaptive threshold 0.03, OIDN.
  - Bounces: total 6 / transmission 6 / glossy 3; caustics off; persistent data on.
  - Compositor vector blur instead of motion blur.
- **Passes:**
  - beauty
  - Z
  - object index (glass 1, ivory 2, ember 3, trays 4)
  - per-frame JSON: the camera K and RT, the horizon y, the corners of the 200 nearest glass cubes, the road centreline every 100 m, and the km posts
- **Budget:** A 1,131 f + B 795 f = **1,926 frames**.

  | Route | Per frame | Total |
  |---|---|---|
  | EEVEE, raytraced | ~8-15 s | ~4-8 h, one night |
  | Cycles fallback | ~30-35 s | ~16-19 h, two nights |

  - Render in 100-frame chunks (`--frames a-b`, resumable).
  - No 12 fps + RIFE: the repeating rows make RIFE warp.
- **First (READY, about 1 h):**
  - Q0 benchmark.
  - Five 960×540 stills at 32 spp: the unit cube; the split with empty slots; the crossing; the 2030 patch; the 2040 road end from 650 m.
  - A 480p EEVEE animatic of the B move.
- **Then GATED:** finals, on Geoff's yes.
