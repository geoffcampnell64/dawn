# Blender brief (for the local session on Geoff's PC)

Blender 5.3 at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. GPU is Intel UHD 620: render with **Cycles on CPU**, low samples (32–64) + denoise, 1920×1080. Drive Blender headless: write a script in `blender/`, run `blender.exe -b -P blender/<script>.py -- <args>`, save stills to `renders/<shot>/`, look at one frame at ≤1024 px before rendering sequences. Commit scripts (not renders) and push to `main`.

Look rules (see docs/10_shot_guide.md): no glow, no bloom, no lens flare, nothing emissive except a real light source. One hard key from screen right (time runs right). Ground: dusty brown-black #33261F near the subject, falling to true black away from it. Light is reflection, never emission.

## 1. THE CUBES: a sundial for the film (P1-007/008/009, P1-028, P1-029, P2-046, P5-010, P7-021)
Direction: the cubes live in ONE place, a vast dark plain at the edge of dawn, and every time the film returns to them the sun has moved. They are the film's scale bar and its sundial. One cube = one trillion hours of work a year (script L5, L25). Cube = 1 m.

**The idea in one image (P1-029):** at ground level the human cubes stand in pre-dawn shadow. The machine column on the same footprint rises 12 km, and its top is already in direct sunlight: at 12 km the horizon dips ~3.5°, so the top sees the sun minutes before the ground does. That is physically true, and it is the film's argument: the machines are already in the sunrise; we are still in the dark.

**Counts (all on one 3×3 footprint, height = count ÷ 9):**
- Today's human work ≈ 8 cubes: the 3×3 square with **one missing**. 2 of the 8 are thinking work (L5: "about a quarter"), 6 physical.
- P1-008 history, four footprints left → right (time runs right): 1800 = 1 cube · 1900 = 1½ (a cube and a half-cube) · today = 8 · 2040 = 9.2 (full square + a 0.2 slice). Honest fractions as cut cubes, never rounded.
- P1-028 (L25, 2030): machine 120 = 13 full layers + 3 cubes. Seen from ~200 m on a long lens, beside the human square.
- P1-029 (L25, 2040): machine 108,000 = 12,000 layers = 12 km. Human 9.2. Ratio ≈ 11,740, the script's "nearly twelve thousand times".

**World:** a dark dusty plain (volcanic playa, DOG11 ground #33261F near the cubes, falling to black with distance), horizon on the lower third, no other objects. The sky *is* the master gradient: Blender's physical sky (Nishita) with the sun below the horizon, screen right, graded toward DOG11: black zenith → dusty indigo → a thin crimson band → orange at the horizon. No sun disc until late; no bloom, no flare, no fake glow. Atmospheric perspective only where physically real (mist pass in the compositor).

**Light by Part (the sundial):**
| Shot | Hour | Sun | Look |
|---|---|---|---|
| P1-007/008/009 | pre-dawn | −6° | cubes lit only by the sky; a warm rim on right edges |
| P1-028/029 | pre-dawn | −4° | ground in shadow; the column's upper reach in direct copper light |
| P2-046 | deepest night | −18° | stars; the column a silhouette against a faint maroon horizon |
| P5-010 | morning | +5° | first direct light on the ground, long hard shadows to the left |
| P7-021 | sunrise complete | +15° | warm light across the plain; the matched physical cubes |

**Materials:**
- Human: unglazed bone ceramic (#E6D6CC; thinking cubes darker #8C7A6E), matte, a touch of subsurface, and **made by hand**: very slightly irregular edges, tiny chips. Human work is imperfect; no two human cubes alike.
- Machine: perfect, identical precision. Dark anodised metal / basalt glass, crisp small bevel, restrained thin film only at grazing angles (bronze → magenta → indigo; never green, never neon). The column's faces mirror the sky, so it carries the Terra gradient by reflection, not paint.
- From far, the column's cube seams are a bump texture of fine lines: you can see it is made of cubes but you cannot count them. That is the point.

**Camera (one move per shot, slow, locked otherwise):**
- P1-007/009: 35 mm at standing eye height (1.6 m), 6 m from the human square; the cubes reach hip height, they feel like ours. Slow 10° orbit.
- P1-008: 50 mm, low, the four footprints left to right; crane up 2 m.
- P1-028: 135 mm from ~200 m: human square and 13-layer column compressed together on the horizon.
- P1-029 (the reveal, 18 s, longer than average on purpose): starts at eye height on the human square in shadow; tilts and cranes up the column continuously: indigo shadow → a cloud deck passes → the line where sunlight hits the column → copper-lit column → the top against the curved limb of the Earth at dawn. Final frame rhymes with the title plate (P1-019): limb across the lower frame, black above.
- P5-010 / P7-021: return to the exact P1-007 camera position (a rhyme) at later hours.

**Rendering (Intel UHD 620 laptop):** Cycles on CPU, 64 samples + OpenImageDenoise, adaptive sampling. Physical sky (cheap). Instanced cubes within ~300 m of camera; beyond that one tall box with the seam bump texture and the same shader. Clouds as one or two noise-textured planes, not volumes. Test first: three stills at 960×540, 32 samples: (a) ground square pre-dawn, (b) mid-column at the sunlight line, (c) the top with the limb. Then an animatic of the P1-029 move at 480p, 12 fps. Final 1080p renders overnight; save the .blend and scripts in `blender/`.
- Reference for what not to do: renders/cubes/*_v01 (three.js test): a cube-shaped block hides the scale.

## 2. THE COIN (P1-004, P1-004a, P1-041, P2-011, P2-049, P7-028) — parked, do after the cubes
Model it; do not use photo depth maps (v03 depth maps rejected).
- Heads: an open hand cradling a polished sphere, posed from `refs/coin/hand_orb_stock_ref.webp` (Geoff has permission). Use a CC0 hand mesh (Blender's Human Base Meshes bundle) posed to match. The sphere is mirror-polished: it reads as light by catching the key, it does not glow.
- Tails: a crowd of overlapping human skulls receding into the field, from `refs/coin/skull_crowd_coin_ref.webp`. Use one CC0 skull scan, instanced at different rotations and scales (no two identical).
- Make the relief: render each scene orthographic as a height (Z) pass, compress it as bas-relief, and use it as real displacement on a subdivided coin face. Aged metal: dark patina in the hollows, worn bright high points, milled edge, beaded rim. Legends TBC.
- Motion (later): slow-motion flip; P7-028 pans away from it into space to the title, never showing it land.

## 3. ROBOT (background for P1-032a "Robots today", P1-034/036)
A CC0 industrial robot arm (and/or humanoid) turning slowly (one revolution per ~20 s), rendered with a transparent background (RGBA PNG sequence) so it can sit behind the chart. Same materials logic: matte dark metal, one hard key, no glow.
