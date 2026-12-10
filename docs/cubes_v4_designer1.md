# Cubes v4, designer 1: Powers of Ten, literally

11 Dec 2026. A proposal only: nothing built or spent.

## 1. Idea

**One cube is 10 m**, a three-storey building, and holds one trillion hours of work a year (one hour is 1 mm³, a grain of sand).

- **Opening frame:** a person stands beside one cube on a dark plain at low sun, two long shadows side by side.
- **The camera only rises,** at a constant ×10 per fixed interval.
- **Cubes are one layer deep, so area is count.** Nothing can hide behind anything.
- **By 2040:** the machines' 108,000 cubes are a **glass city 4 km across**, and all human work is a 90 m sliver at its corner.

**Counting grammar (base ten):**
- Rows of 10 cubes; ten rows make a **block** (100 cubes, 100 m).
- 10 m lanes between blocks; a 40 m avenue every 10 blocks.
- 108,000 is exactly **36 × 30 blocks**. Each power of ten reveals the next unit.

**Time runs right along a chalk road,** linear at 0.25 m a year:

| Year | Road x | Bar (one cube wide, running north) | Length |
|---|---|---|---|
| 1800 | 0 | 1.293 cubes | 13 m |
| 1900 | 25 | 2.140 | 21 m |
| 2026 | 56.5 | 7.745 | 77 m |

- Length is the value. Fractions are cut slices, never rounded.
- Machines start beside today (x 66.5) and grow north and east into the empty, surveyed plain: the future.

## 2. Materials and light (no wireframe, nothing emissive)

| Role | Material | Read at a glance by |
|---|---|---|
| Physical | **Rammed-earth terracotta**, #B8562C, rough 0.85, ±4% per cube | Tamping strata and chips raked by the low sun |
| Thinking | **A stacked ream of paper**, #E9E2D3, rough 0.95, edge SSS | Sheet striations on the sides |
| Machine | **Optical glass**, IOR 1.5, teal absorption (#3FA7C9 at 8 m), 2 cm polished bevel, identical | Sun glints on the bevels, plus **cool tinted shadows** (shadow-ray transparent BSDF at 60%). The city lays a stained-glass pool. |
| Scale figure | CC0 Human Base Mesh, matte steel clay, static | Its 6.5 m shadow |
| Ground | Basalt playa, albedo 0.035; cracks at 0.5 m, 8 m and 120 m (scale cues at every power); chalk survey grid ≤ 12% | Compositor falloff to true black at the frame edge |

**Light:**
- One Sun at 14°, from screen right; shadows fall left.
- A Nishita sky, seen only in reflections.
- AgX, with crushed blacks.
- Light refs: I6, I25. Composition refs: DC2, S3.

## 3. Camera: one law, no keys

**The rig:**
- 50 mm, pitch 70° down, fixed orientation.
- The camera flies along **one straight ray** from the anchor: the 1800 cube base, held at screen (0.18, 0.80).
- `pos = anchor − D(t)·r̂`, with W = D/1.389. It is a pure zoom about a fixed point: no rotation, no truck.

**The rate:**
- **A:** W = 38 · 10^((t+0.5)/33) m, a constant ×10 every 33 s.
- **B:** log-rate r(u):
  - It starts at A's rate, so the velocity matches across the gap.
  - A cosine blend over 9.0-10.2 takes it to **×10 per 4 s (the leap)**.
  - A blend over 12.2-13.6 takes it down to a drift of ×10 per 300 s.
  - log W = ∫r, so the velocity never jumps or reverses.

**Anti-stutter:**
- Analytic per-frame pose; no Bezier keys.
- Native 24 fps.
- Motion blur 0.5.
- Grid lines fade by screen spacing (smoothstep 8-24 px) at a constant pixel width, so there is no moiré crawl.
- OIDN with guides.

| Beat | W | One cube |
|---|---|---|
| A start | 38 m | 505 px |
| "Today" | 105 m | 184 px |
| Split | 282 m | 68 px |
| A end = B start | 785 m | 24 px |
| "120" | 1.35 km | 14 px |
| "By 2040" | 2.0 km | 10 px |
| 108,000 lands | ≈ 10 km | 1.9 px (blocks 21 px) |
| B end | 12.5 km | the city fills 33% of the width |

**Eames device (Remotion):**
- A frame-width readout: 10 m · 100 m · 1 km · 10 km.
- At each decade, a hairline square marks the previous frame.

## 4. Dates

**On the ground:** the road is the linear axis, with ticks every 10 years and year plates painted on it (Remotion, through the ground homography).

**On screen:**
- A top rail, linear 1800-2040, with an 80 px mono odometer.
- History is tagged "rough estimate \*".
- From 2026 the rail is dashed #8FE3FF and tagged "simulation".

## 5. A → B

**A ends on:**
- The three bars, with 2026 split into ivory 1.911 and ember 5.834.
- A ringed glass speck: a 0.88 m cube, 0.00067 of a cube.
- W = 785 m.

**B opens on that exact frame,** relabelled 2027.

**Then:**
1. The speck grows to a full cube, then extends as a row beside the ivory. The late-2028 pass is **two equal 19.1 m lengths**.
2. Rows fill block 1, then blocks fill in square rings from the seed corner. The front stays inside the frame (at u 12.24: front 2.6 km, room 3.3 km).
3. Counts are log-interpolated from `data/wargame_labour_by_year.csv`.
4. The human bar grows to 9.19 (simulation) by 2040.

## 6. Beats

t = time in `vo/P1v2/L05.words.json` (L7 is placed at 38.5). u = time in L25 (`vo/P1/words.json`).

| Time · word | Picture | Type |
|---|---|---|
| A −0.5 (cut) | Person, road, shadows; footprint drawing | — |
| 4.24 *cube* | The cube rises beside the person | "1 cube = 1 trillion hours of work a year · 10 m" |
| 7.60 *eighteen* | — | Plate 1800; rail; "rough estimate \*" |
| 9.60 *one* | 0.29 slice | ≈ 1.3\* |
| 10.88-12.84 | 1900 bar, 2.14 | ≈ 2.1\* |
| 14.00 *Today* | — | Plate 2026; odometer |
| 16.0 · 18.84 · 20.56 | The bar extends north | 3.6 bn × 41 h × 52 |
| 22.00 *eight* | Lands at 7.745 | **≈ 7.7 trillion hours a year** |
| 25.44 *more* | — | Population 1.0 / 1.6 / 8.3 bn |
| 28.20 *thinking* | Ivory wave along 19.1 m | thinking 1.9 · 25% |
| 33.28 *physical* | — | physical 5.8 · 75% |
| L7 *Machines* | Glass speck, ring | "2027 · simulation" |
| 42.9 | Cut to A10 | — |
| B 0-3.58 *late 2028* | Glass equals ivory | "passes human thinking · late 2028", held |
| 7.78 *120* | 123 = 1 block + 2 rows + 3 cubes | ≈ 120 · 2030 |
| 10.1-12.6 *108,000* | **The leap**: the city rings outward under the rising camera | Odometer → ≈ 108,000 · "10 km" |
| 14.4-17.8 | Leader to the human sliver | "all human work 2040 · 9.2" · ≈ 11,800× |
| 20.7 · 23.9 | Drift | "48 trillion full-time (2,250 h a year)" · "> 5,000 per person alive" |
| 26.5-34.7 | Hold; network alive | — |

**Ink network:**
- MINDS style, drawn on the glass tops (z = 10 m) and masked by the glass pass.
- Its own powers of ten: one node per cube, then per block, then per district, whichever is ≥ 40 px, cross-faded across 2×.

## 7. Blender build spec (`cube_world.py --beat A|B`)

- **Scene:** a flat 200 km plane, one Sun, Nishita sky, Cycles on CPU.
- **Instancing:**
  - Geometry Nodes: 108,000 points with an `order` attribute.
  - `N(frame)` from `cube_timeline.json` hides `order ≥ N` and scales the front cube along its row.
  - Human bars: 11 handmade meshes.
- **LOD:**
  - Bevelled proto (≈ 100 tris) at ≥ 20 px; otherwise a 12-tri proto (1.3 M tris in all).
  - Chips and displacement only at ≥ 150 px.
  - Clip planes 0.01 D to 100 D.
- **Render settings:**
  - 1440×810, scaled to 1080 on encode (the coin precedent).
  - 16 spp adaptive, OIDN, persistent data.
  - Bounces: diffuse 1, glossy 2, transmission 4; no caustics.
  - Motion blur.
- **Passes:**
  - Beauty (16-bit PNG).
  - Index masks: glass 1, ivory 2, ember 3, figure 4.
  - Z.
  - Per-frame `cam.json`: the matrix, W, the z = 0 and z = 10 homographies, and projected anchors for plates, bar ends and block centres.

**Budget:**

| Section | Frames |
|---|---|
| A | 1,042 |
| B | 833 (its 456-frame drift at 12 fps + RIFE) |
| **Total** | **≈ 1,650** |

At 25 s a frame that is ≈ 11.5 h: **one night, two with retakes**, chunked with `--frames`.

**Q0 gate:** three test frames. If > 30 s a frame, switch to EEVEE on the iGPU.

**Order of work:** stills (person, split, pass, city), then a 480p animatic, then the final.

## 8. Risks

- **A CG figure:** it is model-like and has no face. The fallback is a 40 ft container (12.2 m).
- **Glass at 2 px:** it reads as glints, tinted shadow and block texture. The label carries the number.
- **An empty right side at the end of A:** it is meant: the surveyed future.
