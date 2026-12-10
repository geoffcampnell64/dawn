# Cubes v4 FINAL: the Decimal Plain

10 Dec 2026. Merges designer 1 (Powers of Ten) and designer 3 (Decimal Road). Nothing rendered or spent. Lookdev: `blender/cube_lookdev.py`.

## 1. Concept

**One cube is 10 m** (three storeys) and holds one trillion hours of work a year. It stands on a dark playa beside a person. The camera only rises: one continuous Powers-of-Ten pull-back from 1800 to 2040, with no cuts and no reversals.

| From | Kept |
|---|---|
| D1 | 10 m cubes, person for scale, pure zoom on one ray, linear chalk time road, a 4 km glass city one layer deep (area = count) |
| D3 | Ten-slot trays ("all human work never fills one row"), frosted chamfers, km posts and scale bar |
| D2 | **Sundial column rejected**: a compact stack hides scale. **Kept**: sun elevation is a world parameter, so later Parts return at later hours |

Geoff's notes, answered:
- **Stutter:** the camera is a formula, with no keys.
- **Wireframes:** none; the edges are real chamfers.
- **Textures:** taken from the reference sheets.
- **Scale:** four decades of zoom over area.
- **No hidden cubes:** one layer deep, growing away into empty plain.
- **Dates:** a big odometer plus ground plates.
- **Motion:** one composed law.

## 2. Layout (m; +x time runs right, +y north)

**People lanes** sit on a linear time road at 0.25 m a year:

| Lane | x | Bar |
|---|---|---|
| 1800 | 0 | 1.293 |
| 1900 | 25 | 2.140 |
| 2026 | 56.5 | 7.745 |

- Each lane is a **ten-slot basalt tray**, one cube wide and 100 m long, grooved every 10 m.
- Bars run north. Fractions are cut slices, never rounded.
- The 2026 lane follows the simulation to 9.19 in 2040.

**Machines** start at x 86.5, past a 20 m avenue. They are off the time road; their years live on the rail.
- Columns of ten make a 100 m **block**. Streets are 10 m, with a 40 m avenue every ten blocks.
- Blocks ring outward from the seed block beside the people lane.
- 108,200 cubes (csv 2040) = 1,082 blocks ≈ **4.05 × 3.4 km**.
- People stay at the city's corner, never covered.

**Shadows** fall into the 15-21.5 m lane gaps, never across another lane.

## 3. Camera: closed form, per frame

- **Fixed orientation:** 50 mm, pitch 55° down, looking north.
- **Anchor:** P = the 1800 tray corner, held at screen (0.15, 0.86) throughout.
- **Position:** `pos = P − W(t)·(50/36)·R·d`, where d is the camera ray through that pixel. This is a pure zoom about P.
- **A** (t = L05 time, L7 placed at 38.5): `log₁₀W = log₁₀38 + (t+0.5)/40`, a steady ×10 every 40 s.
- **B** (u = L25 time):
  - log₁₀W continues from A's end (462 m) as the analytic integral of a continuous rate.
  - The rate rises from 1/40 to **×10 per 3.5 s** (the leap), with a raised-cosine blend over 9.0-10.2.
  - It eases to a ×10-per-300 s drift over 12.0-13.4.
  - Velocity never jumps or reverses (`cam_width()`).
- **Keys:** bake one key per frame with LINEAR interpolation. Native 24 fps, motion blur 0.5.

| Beat | W (frame width) |
|---|---|
| A −0.5 | 38 m (cube 505 px at 1080p) |
| A 22.0 | 139 m |
| B 0 | 462 m (42 px) |
| B 9.78 | 926 m |
| B 13.0 | 6.1 km |
| B 34.7 | 7.3 km (city fills ≈ 0.82 of the width) |

## 4. Materials (lookdev variants; nothing emissive, no wireframe)

| | A Port daylight (I5, I6, I25, I31) | B Glass studio (TCR6, 8, 14, 15) | C First light (brief, C1-C4, SAS2, DOG11) |
|---|---|---|---|
| Physical | Rammed-earth terracotta #B8562C, tamping strata | Crisp matte ceramic | Unglazed handmade ceramic, slight SSS |
| Thinking | Paper ream #E9E2D3, striations | Gesso #ECE8E0 | Bone #E6D6CC |
| Machine | Optical glass, teal #3FA7C9 absorption, polished chamfer | Water-clear, **frosted chamfer** | Ink #8FE3FF tint, thin-film chamfer |
| Ground | Basalt playa #33261F, cracks at 0.5/8/120 m | Satin slate #161618 | Dusty playa #33261F |

**Shared by all three:**
- Human cubes are handmade: jitter and ±4% value. Glass cubes are identical.
- Each glass cube sits on a **frosted base plate**. Sun through 10 m of glass lights it, so the city reads as lit, tinted volume; tests without it read black.
- Glass shadows are 60% tinted-transparent.
- The ground falls to true black.

## 5. World and light

- **One Sun lamp** (0.53° disc), screen right. The physical sky (Multiple Scattering, disc off) appears only in reflections; there is no horizon in frame.
- **Sun per variant:**
  - **A:** 30°, from the south-east (three-quarter front light).
  - **B:** 40°, black studio dome.
  - **C:** 8° backlight from the north-east, long shadows toward camera-left.
- AgX, true blacks, no bloom or fog.

## 6. Dates and overlays (Remotion)

`tools/cubes/cube_timeline.py` writes `cube_timeline.json`, one row per frame:
- t, year, N_machine, the people values
- W, K, RT
- z = 0 and z = 10 m homographies
- the anchor pixel, km posts, the nearest 200 glass-cube corners

Blender and Remotion both read it, so the camera is defined once.

**Overlays:**
- **Year rail:** linear 1800-2040, 80 px mono odometer. History is solid, marked "rough estimate \*"; from Dec 2026 it is dashed #8FE3FF, "simulation".
- **Ground:** year plates on the chalk road, km posts, and an Eames scale bar relabelled each decade.
- **Labels and sources:** values written on the bars, sources on screen.
- **Network:** the MINDS network corner-pinned onto glass tops, always alive.

**Data:**
- Sources: history estimates, then ILO 2026, then `data/wargame_labour_by_year.csv` (log-interpolated).
- From B 0 the people bars ease to the simulation's values.
- **Crossing:** year 2028.8, at glass = thinking = 2.09.

## 7. Beats

| Time · word | Picture | Overlay |
|---|---|---|
| A −0.5 | Person beside the empty 1800 tray | Scale bar 10 m |
| 4.24 *cube.* | Unit cube rises | "1 cube = 1 trillion hours of work a year · 10 m" |
| 7.60 *eighteen* · 9.60 *one* | 0.29 slice | Rail; 1800; ≈ 1.3\* |
| 10.88-12.84 | 1900 bar to 2.14 | ≈ 2.1\* |
| 14.00 *Today* → 22.00 *eight* | Bar runs north to 7.745 | 2026 · **≈ 7.7 trillion hours a year** |
| 28.20 *thinking* · 33.28 *physical* | Ivory wave over 1.91 | 1.9 · 25% / 5.8 · 75% |
| L7 0.0 *Machines* | Glass speck | **2027 · simulation** |
| B 3.58 *2028.* | Glass = ivory (2.09), held 1.5 s | "passes human thinking work · late 2028" |
| 5.30 · 7.78 *120* | 1 block + 2 columns + 3 | ≈ 120 · 2030 |
| 9.78-13.0 | **The leap**: year 2030→2040 (smoothstep); blocks ring out, front in frame | km posts; **108,000** |
| 14.40 *nearly* | Leader to the people corner | "≈ 11,800× all human work" |
| 20.66 · 23.88 → 34.7 | Drift, network alive | "48 trillion full-time" · "> 5,000 per person alive" |

## 8. Render budget (Blender 5.3, Intel CPU, UHD 620)

**Frames:** 1,875 (A 1,042 + B 833).

**R1 measured here** (4-core cloud CPU, Cycles, 960×540, 24 spp + OIDN):

| Frame | Time |
|---|---|
| Near frames | 34 s |
| m6 (108,200 instances) | 97 s |
| All 18 here | ≈ 15 min (expect 25-40 min on the laptop) |

**Cycles finals** at 1440×810 would take 50 h or more: too slow.

**Plan:** EEVEE at 1440×810, scaled to 1080. 64 TAA samples, raytracing on, 100-frame resumable chunks.
- **Gate:** one EEVEE m6 frame ≤ 20 s and matching Cycles by eye, giving ≈ 10 h, one night.
- **Otherwise:** Cycles at 12 spp, with the drift at 12 fps + frame blend.

**Order:** R1, then a variant pick, then a 480p animatic, then finals.

## 9. Lookdev R1 and decisions

| Moment | Time | Content |
|---|---|---|
| m1 | A 5 | Person + cube |
| m2 | A 23 | Three lanes |
| m3 | A 35 | Split |
| m4 | B 5 | Crossing |
| m5 | B 8.5 | 2030 |
| m6 | B 20 | 2040 |

Each renders in A/B/C; review the contact sheet.

**Geoff decides:**
1. The variant per material.
2. The scale figure: a faceless steel architectural figure, or the fallback, a 40 ft container (`--scale-ref container`).
3. Whether the crossing reads at 42-60 px cubes, or A should slow to ×10 per 50 s.

## Appendix: Lookdev R2-R3 (10 Dec)

The script `blender/cube_lookdev.py` now defaults to R3: `blender -b --factory-startup -P blender/cube_lookdev.py`. That is 6 frames, Cycles at 24 spp, 960×540, about 3 min here. R2 is `-- --variants G R --out review/cubes/r2`; its cameras have since changed slightly.

| | R1 | R3 |
|---|---|---|
| Camera | Closed-form zoom, pitch 55° | Per-moment framing (target, distance, pitch 3-13°, heading, 30-40 mm). A real horizon, with the sky as clean top space for the dates. **The continuous move must be re-derived through these framings.** `cam_width()` is kept for labels only. |
| Light | Sun 30-40°, dim sky, ground falls to black | One low warm sun: 10°, 2900 K, from the WNW (screen left, slightly ahead). Long shadows run screen-right. The physical sky is seen at full strength but lights only weakly as fill, so the shadows stay true black. Aerial-perspective haze comes from the depth pass. |
| Ember | Strata bands (read as wood) | Matte unglazed ceramic, #B4441A, with mottling and grain |
| Ivory | Banded block | Twenty 0.5 m paper reams per cube, each nudged, so the ream edges read |
| Glass | Refractive, ink base plate | A Fresnel shell (clear, teal-coated reflections) over a teal absorbing volume, giving a dark core. The chamfer is frosted, so the edges are bright. Cycles' refraction went black inside 10 m bars, so the shell has no refraction. |
| Scale | Steel figure | Workers in hi-vis and a white hat, three 40 ft containers, and a 45 m pylon line running north to the horizon |
| 2040 | Flat blue tile | A low oblique from the SW at 53 m: the lanes are an ember strip near camera, and the glass runs to the horizon |

**Light linking:** the bars are lit by a twin of the sun that nothing shadows. The long shadows still fall on the ground, but never cut notches into another lane's bar.

**R2 picks:** R (low raking key) beat G (sun behind camera, shadows hidden).

**Open for R4:**
- From above, glass tops read as a blue roof (risk: "solar farm").
- At m4 the glass core is very dark.
- The pylons are small before m5.
- Mild perspective size bias between lanes (nearer lanes look larger).
