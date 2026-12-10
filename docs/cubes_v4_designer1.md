# Cubes v4, designer 1: Powers of Ten (Eames), literally

11 Dec 2026. A proposal only: nothing built, rendered or spent.

## 1. The idea

**One cube is 10 m on a side**, the size of a three-storey building, and holds one trillion hours of work a year (so one hour is 1 mm³, a grain of sand). The first frame shows **a person standing beside one cube** on a dark plain at low sun, the person's long shadow beside the cube's. From there the camera only ever rises, at a constant ×10 per fixed interval. Nothing hides behind anything, because **every cube sits on the ground, one layer deep**. Area is count. By 2040 the machines' 108,000 cubes have become **a glass city 4 km across**, and every human hour that year is a 90 m sliver at its corner.

**Counting grammar (base ten, like Eames's decades):** cubes stand in rows of 10, ten rows make a **block** (100 cubes, 100 m square, with 10 m lanes between blocks), and every tenth lane is a 40 m avenue (a 10,000-cube district). 108,000 cubes is exactly **36 × 30 blocks**. Each power of ten in the camera reveals the next unit of the count.

**Time runs right along a chalk road** at a linear 0.25 m a year (one cube width is 40 years): 1800 at x 0, 1900 at x 25, 2026 at x 56.5. Each year's work is a bar running north from the road, one cube wide, so **length is the value**. The bars are 1800 = 1.293 (13 m), 1900 = 2.140 (21 m) and 2026 = 7.745 (77 m), with the fractions as cut slices, never rounded. The machine lot starts beside today's bar (x 66.5) and grows north and east into the empty, surveyed plain, which is the future.

## 2. Materials and light (no wireframe, no emission, no glow)

| Role | Material | What makes it read at a glance |
|---|---|---|
| Physical work | **Rammed-earth terracotta**, #B8562C, roughness 0.85, ±4% value per cube | Fine horizontal tamping strata (4 cm, bump) and chipped edges, which the low sun rakes |
| Thinking work | **A stacked ream of paper**, #E9E2D3, roughness 0.95, slight SSS at the edges | Sheet striations on the sides and a soft fibre top: it reads as paper, not plastic |
| Machine work | **Optical glass**, IOR 1.5, teal absorption (#3FA7C9 at 8 m depth), 2 cm polished bevel, every cube identical | Sun glints on the bevels (real reflection); **tinted shadows** (Light Path "Is Shadow Ray" → transparent BSDF in machine_cool at 60%), so the city lays a cool stained-glass pool on the ground |
| Scale figure | CC0 Blender Human Base Mesh, standing, matte steel-light clay (an architect's model figure) | Static; its 6.5 m shadow carries it |
| Ground | Dark basalt playa, albedo 0.035, Voronoi cracks at 0.5 m, 8 m and 120 m (scale cues at every power); chalk survey grid in paper white at ≤12% | Compositor radial falloff to true black at the frame edge (a vignette, not fog) |

**Light:** one Sun at 14° elevation from screen right (the key; disc 0.53°), so shadows fall left at 4× the height. A Nishita sky is seen only in the glass reflections. AgX, crushed true blacks. These are refs E (I6, I25) for the light and DC2/S3 aerials for the composition.

## 3. The camera: one law, no keys

The camera has a fixed orientation (50 mm, pitch 70° down, no yaw or roll). It flies along **one straight ray away from the anchor**, which is the base of the 1800 cube, held at screen (0.18, 0.80). Position = anchor − D(t) · r̂, and the frame width W = D/1.389. It never rotates and never trucks: it is a pure zoom about a fixed point.

- **Section A:** W(t) = 38 · 10^((t+0.5)/33) m. That is a constant ×10 every 33 s, from 38 m to 785 m.
- **Section B:** the log-rate r(u) starts at A's rate (×10 per 33 s, so the velocity is continuous across the films' gap). A cosine blend over 9.0-10.2 takes it to **×10 per 4 s, the leap**. A blend over 12.2-13.6 takes it down to a drift of ×10 per 300 s. log W is the integral of r, so the velocity never jumps and never goes negative.
- **Why the old shot stuttered, and the fixes:**
  - Blender computes every frame from the same analytic law (no keyframes, no Bezier).
  - Native 24 fps.
  - Motion blur 0.5.
  - Grid lines fade by their screen spacing (opacity = smoothstep(8 px, 24 px)), and line widths are held constant in pixels, so there is no moiré crawl.
  - OIDN with albedo and normal guides.

| | W | One cube |
|---|---|---|
| A start | 38 m | 505 px |
| "Today" | 105 m | 184 px |
| Split | 282 m | 68 px |
| A end / B start | 785 m | 24 px |
| "120" | 1.35 km | 14 px |
| "By 2040" | 2.0 km | 10 px |
| "cubes" (108,000) | ≈10 km | 1.9 px, blocks 21 px |
| B end | ≈12.5 km | the city ≈ 33% of the width |

A Remotion readout gives the frame width ("10 m · 100 m · 1 km · 10 km", the Eames device). At each decade a hairline square marks the previous frame and fades as it shrinks.

## 4. Dates and timeline

- The chalk road on the ground is the linear time axis, with tick marks every 10 years and **year plates painted on it** (Remotion corner-pins them through the ground-plane homography).
- Top rail: linear, 1800-2040, with a mono 80 px odometer under the cursor. History rows are tagged "rough estimate \*". It is **dashed #8FE3FF from 2026**, and anything after that is tagged "simulation".
- In Section B, the machine lot's plate rolls with the year.

## 5. How A and B connect

A ends with the 1800/1900/2026 bars (2026 split into ivory 1.911 and ember 5.834), the glass speck (an 0.88 m cube = 0.00067 cubes, ringed) and W = 785 m. **B opens on that exact frame**, relabelled 2027, at the same velocity. In B the human bar grows with the simulation to 9.19 by 2040.

**Machine fill order:**
1. The speck grows as a cube to the full 10 m.
2. It then extends as row 1, beside the ivory, so the late-2028 pass is two equal 19.1 m lengths, 10 m apart.
3. Rows fill into block 1.
4. Blocks fill in square rings outward from the seed corner. The front stays compact and always inside the frame (checked at 12.24 s: front 2.6 km, room 3.3 km).
5. The count is log-interpolated from `data/wargame_labour_by_year.csv`.

## 6. Beat table

t = time in `vo/P1v2/L05.words.json` (L7 is placed at t 38.5); u = time in L25 (`vo/P1/words.json`).

| Time · word | Picture | Type (Remotion) |
|---|---|---|
| A t −0.5 (cut) | Plain, road, person, long shadow; footprint 30% drawn | — |
| 4.24 *cube* | The cube rises from the ground beside the person (0.7 s) | "1 cube = 1 trillion hours of work a year" · "10 m" |
| 7.60 *eighteen* | — | Plate 1800; rail; "rough estimate \*", C1 |
| 9.60 *one* | 0.29 slice extends north | ≈ 1.3\* |
| 10.88 *nineteen* · 12.84 *two* | 1900 bar rises 2.14 | 1900 · ≈ 2.1\* |
| 14.00 *Today* | — | Plate 2026; cursor rolls |
| 16.00 · 18.84 · 20.56 | The bar extends north, one cube a beat | 3.6 billion × 41 h × 52 |
| 22.00 *eight* | Lands at 7.745 (notch 0.745) | **≈ 7.7 trillion hours a year** |
| 25.44 *more* | — | Population 1.0 / 1.6 / 8.3 bn |
| 26.96 *quarter* · 28.20 *thinking* | Ivory wave runs along the first 19.1 m (0.8 s) | thinking 1.9 · 25% |
| 33.28 *physical* | — | physical 5.8 · 75% · "= 1.9 + 5.8" |
| L7 *Machines* (38.5) | Glass speck at the seed; ring | "2027 · simulation" |
| 42.9 | Cut to A10 | — |
| B u 0.0 | A's last frame, relabelled 2027 | — |
| 1.04-3.58 *late 2028* | Glass reaches 19.1 m beside the ivory | "passes human thinking · late 2028 · simulation", held |
| 7.78 *120* | 123 = 1 block + 2 rows + 3 cubes | ≈ 120 cubes · 2030 |
| 10.1-12.6 *By 2040 … 108,000* | **The leap**: the city grows ring by ring under the rising camera, landing on ",000" | Odometer → **≈ 108,000** · "10 km" |
| 14.40-17.84 *12,000 times* | Leader to the human sliver | "all human work 2040 · 9.2" · ≈ 11,800× |
| 20.66 *48* · 23.88 *5,000* | Hold, drift | "48 trillion full-time (2,250 h a year)" · "> 5,000 per person alive" |
| 26.5-34.7 | Ink network runs the avenues, always alive | — |

**Ink:** a MINDS network on the glass tops (the plane z = 10 m), masked by the glass pass. It has its own powers of ten: one node per cube while a cube is ≥ 40 px, then per block, then per district, cross-faded across 2×.

## 7. Blender build spec (`blender/cube_world.py --beat A|B`)

- **Scene:** a flat 200 km plane (curvature is irrelevant at 12 km), one Sun, Nishita sky, Cycles CPU.
- **Instancing:** Geometry Nodes.
  - One point cloud of 108,000 + 10 cells with a `order` attribute.
  - A frame-driven `N(frame)` (read from `cube_timeline.json`) hides `order ≥ N` and scales the front cube along its row.
  - Human bars are 11 handmade meshes; slices are scaled cubes, never rounded.
- **LOD:**
  - The bevelled proto (≈100 tris) is used while a cube is ≥ 20 px; otherwise a 12-tri proto (108,000 × 12 = 1.3 M tris).
  - Displacement and chips only while a cube is ≥ 150 px.
- **Clip planes** scale with D: start 0.01 D, end 100 D.
- **Render:**
  - 1440×810, 16 spp adaptive, OIDN, persistent data.
  - Bounces: diffuse 1, glossy 2, transmission 4; caustics off.
  - Motion blur on; AgX.
  - The encode scales to 1080 (the coin precedent).
- **Passes:**
  - Beauty (16-bit PNG).
  - Object index masks: glass 1, ivory 2, ember 3, figure 4.
  - Z.
  - `cam.json` per frame: the matrix, W, the ground-plane and z = 10 m homographies, and projected anchors for the plates, bar ends and block/district centres. Remotion uses the same law; the JSON verifies it.

**Frame budget:**

| Section | Frames |
|---|---|
| A | 1,042 |
| B | 833 (its 456-frame drift-hold at 12 fps, then RIFE: 1.7 s a frame on the iGPU) |
| **Total to render** | **≈ 1,650** |

At the 25 s/frame target that is ≈ 11.5 h: **one night, two with retakes**, run in chunks with `--frames a-b`.

**Gate (Q0):** three test frames (A t 4, B u 3.6, B u 13). If > 30 s/frame, switch to EEVEE on the iGPU (raytraced glass) and recheck.

**Then:**
1. Stills S1-S4 at 960 px for Geoff: the person and cube, the split, the pass, the city.
2. A 480p, 12 fps animatic of both sections.
3. Final.

## 8. Risks

- **A CG figure:** it is model-like, static, never a face. The fallback is a 40 ft shipping container (12.2 m).
- **Glass at 2 px:** it reads as glints, tinted shadows and block texture, which is the point. The label carries the count.
- **An empty right side at the end of A:** that is intentional, the future. The survey grid keeps it alive.
