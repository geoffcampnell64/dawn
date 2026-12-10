# Cubes v4, designer 1: Powers of Ten, literally

## 1. Idea

**One cube is 10 m**, a three-storey building, and holds one trillion hours of work a year (one hour is 1 mm³, a grain of sand).

- **Opening frame:** a person beside one cube on a dark plain at low sun.
- **The camera only rises,** at a constant ×10 per fixed interval.
- **Cubes are one layer deep, so area is count.** Nothing can hide.
- **By 2040:** the machines' 108,000 cubes are a **glass city 4 km across**, and all human work is a 90 m sliver at its corner.

**Counting grammar (base ten):**
- Rows of 10 cubes; ten rows make a **block** (100 cubes, 100 m).
- 10 m lanes; a 40 m avenue every 10 blocks. 108,000 = **36 × 30 blocks**.

**Time runs right along a chalk road,** linear at 0.25 m a year:

| Year | Road x | Bar (one cube wide, running north) | Length |
|---|---|---|---|
| 1800 | 0 | 1.293 cubes | 13 m |
| 1900 | 25 | 2.140 | 21 m |
| 2026 | 56.5 | 7.745 | 77 m |

- Length is the value; fractions are cut slices. Machines grow from x 66.5 into the empty surveyed plain: the future.

## 2. Materials and light (no wireframe, nothing emissive)

| Role | Material | Read at a glance by |
|---|---|---|
| Physical | **Rammed-earth terracotta**, #B8562C, rough 0.85, ±4% per cube | Tamping strata and chips raked by the low sun |
| Thinking | **A stacked ream of paper**, #E9E2D3, rough 0.95, edge SSS | Sheet striations on the sides |
| Machine | **Optical glass**, IOR 1.5, teal absorption (#3FA7C9 at 8 m), 2 cm polished bevel, identical | Sun glints on the bevels, plus **cool tinted shadows** (shadow-ray transparent BSDF at 60%). The city lays a stained-glass pool. |
| Figure | CC0 Human Base Mesh, matte steel clay | Its 6.5 m shadow |
| Ground | Basalt playa, albedo 0.035; cracks at 0.5/8/120 m; chalk survey grid ≤ 12% | Falloff to true black at the frame edge |

**Light:** one Sun at 14° from screen right; Nishita sky seen only in reflections; AgX, true blacks. Refs I6, I25 (light), DC2, S3 (composition).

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
- Analytic per-frame pose (no Bezier keys), native 24 fps, motion blur 0.5.
- Grid lines fade by screen spacing (smoothstep 8-24 px) at constant pixel width: no moiré crawl.

Frame width W (cube size): A start 38 m (505 px) · "Today" 105 m (184 px) · split 282 m (68 px) · A end = B start 785 m (24 px) · "120" 1.35 km (14 px) · "By 2040" 2.0 km · 108,000 lands ≈ 10 km (cubes 1.9 px, blocks 21 px) · B end 12.5 km.

**Eames device (Remotion):** a frame-width readout (10 m · 100 m · 1 km · 10 km); at each decade a hairline square marks the previous frame.

## 4. Dates

**On the ground:** the road is the linear axis, with ticks every 10 years and year plates painted on it (Remotion, through the ground homography).

**On screen:** a top rail, linear 1800-2040, 80 px mono odometer; history "rough estimate \*"; dashed #8FE3FF "simulation" from 2026.

## 5. A → B

**A ends on:** the three bars (2026 = ivory 1.911 + ember 5.834), a ringed glass speck (0.88 m cube = 0.00067), W = 785 m.

**B opens on that exact frame,** relabelled 2027.

**Then:**
1. The speck grows to a full cube, then extends as a row beside the ivory. The late-2028 pass is **two equal 19.1 m lengths**.
2. Rows fill block 1, then blocks fill in square rings from the seed corner. The front stays inside the frame (at u 12.24: front 2.6 km, room 3.3 km).
3. Counts log-interpolated from `data/wargame_labour_by_year.csv`; the human bar grows to 9.19 by 2040.

## 6. Beats

t = time in `vo/P1v2/L05.words.json` (L7 is placed at 38.5). u = time in L25 (`vo/P1/words.json`).

| Time · word | Picture | Type |
|---|---|---|
| A −0.5 (cut) | Person, road, footprint drawing | |
| 4.24 *cube* | The cube rises beside the person | "1 cube = 1 trillion hours of work a year · 10 m" |
| 7.60 *eighteen* | | Plate 1800; rail; "rough estimate \*" |
| 9.60 *one* | 0.29 slice | ≈ 1.3\* |
| 10.88-12.84 | 1900 bar, 2.14 | ≈ 2.1\* |
| 14.00 *Today* | | Plate 2026; odometer |
| 16.0 · 18.84 · 20.56 | The bar extends north | 3.6 bn × 41 h × 52 |
| 22.00 *eight* | Lands at 7.745 | **≈ 7.7 trillion hours a year** |
| 25.44 *more* | | Population 1.0 / 1.6 / 8.3 bn |
| 28.20 *thinking* | Ivory wave along 19.1 m | thinking 1.9 · 25% |
| 33.28 *physical* | | physical 5.8 · 75% |
| L7 *Machines* | Glass speck, ring | "2027 · simulation" |
| 42.9 | Cut to A10 | |
| B 0-3.58 *late 2028* | Glass equals ivory | "passes human thinking · late 2028", held |
| 7.78 *120* | 123 = 1 block + 2 rows + 3 cubes | ≈ 120 · 2030 |
| 10.1-12.6 *108,000* | **The leap**: the city rings outward under the rising camera | Odometer → ≈ 108,000 · "10 km" |
| 14.4-17.8 | Leader to the human sliver | "all human work 2040 · 9.2" · ≈ 11,800× |
| 20.7 · 23.9 | Drift | "48 trillion full-time (2,250 h a year)" · "> 5,000 per person alive" |
| 26.5-34.7 | Hold, network alive | |

**Ink network:** MINDS style on the glass tops (z = 10 m), masked by the glass pass; one node per cube, block or district, whichever is ≥ 40 px, cross-faded.

## 7. Blender build spec (`cube_world.py --beat A|B`)

- **Instancing:**
  - Geometry Nodes: 108,000 points with an `order` attribute.
  - `N(frame)` from `cube_timeline.json` hides `order ≥ N` and scales the front cube along its row.
- **LOD:**
  - Bevelled proto (≈ 100 tris) at ≥ 20 px; otherwise a 12-tri proto (1.3 M tris in all).
  - Chips and displacement only at ≥ 150 px.
- **Render:** Cycles CPU, 1440×810 (scaled to 1080, the coin precedent), 16 spp adaptive, OIDN, persistent data, bounces 1/2/4 (diffuse/glossy/transmission), no caustics.
- **Passes:** beauty, index masks (glass 1, ivory 2, ember 3, figure 4), Z, and per-frame `cam.json` (matrix, W, z = 0 and z = 10 homographies, projected anchors).

**Budget:**

| Section | Frames |
|---|---|
| A | 1,042 |
| B | 833 (its 456-frame drift at 12 fps + RIFE) |
| **Total** | **≈ 1,650** |

At 25 s a frame that is ≈ 11.5 h: **one night, two with retakes**, chunked with `--frames`.

**Q0 gate:** > 30 s a frame → EEVEE on the iGPU.

**Order:** four stills, then a 480p animatic, then the final.

## 8. Risks

- **CG figure:** model-like, faceless. Fallback: a 40 ft container.
- **Glass at 2 px:** reads as glints, tinted shadow and block texture.
