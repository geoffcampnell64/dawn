# Blender brief (for the local session on Geoff's PC)

Blender 5.3 at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. GPU is Intel UHD 620: render with **Cycles on CPU**, low samples (32–64) + denoise, 1920×1080. Drive Blender headless: write a script in `blender/`, run `blender.exe -b -P blender/<script>.py -- <args>`, save stills to `renders/<shot>/`, look at one frame at ≤1024 px before rendering sequences. Commit scripts (not renders) and push to `main`.

Look rules (see docs/10_shot_guide.md): no glow, no bloom, no lens flare, nothing emissive except a real light source. One hard key from screen right (time runs right). Ground: dusty brown-black #33261F near the subject, falling to true black away from it. Light is reflection, never emission.

## 1. THE CUBES (P1-007/008/009, P1-028, P1-029, P2-046, P5-010, P7-021)
One cube = one trillion hours of work a year. **Every stack shares one footprint: a 3×3 square.**
- Human work today (≈8 trillion hours): a 3×3 square on the ground **with one cube missing** (8 cubes). 2040 human (≈9.2): the full 3×3 (9).
- Machine work stacks **upward on the same 3×3 footprint**: height in layers = count ÷ 9. P1-028: 120 cubes ≈ 13 layers. P1-029: 108,000 cubes = 12,000 layers. At 1 m per cube that is a 12 km column: through the clouds, to the edge of space. The script's "nearly twelve thousand times" becomes literal height.
- P1-029 shot: start at ground level on the human square (8 cubes) beside the column's base, then a long, slow tilt up the column, through cloud, until the frame is the column's top against the Earth's limb at dawn. Do not try to show 108,000 separate cubes up close in one frame: model the column as instanced cubes near camera and a textured column (cube seams as a normal/bump texture) far away.
- Materials: human = matte unglazed bone ceramic (#E6D6CC, roughness ~0.85). Thinking-work cubes slightly darker bone (#8C7A6E). Machine = dark oiled metal with a restrained thin-film sheen (bronze → magenta → indigo only at grazing angles; never green or teal; never neon). Tiny per-cube tone variation so no two cubes match.
- Floor: dusty #33261F around the base, falling to black; the floor warms (dull maroon, never red neon) under large stacks.
- Reference for what NOT to do: renders/cubes/*_v01 (three.js test). A cube-shaped block hides the scale; a tower shows it.

## 2. THE COIN (P1-004, P1-004a, P1-041, P2-011, P2-049, P7-028) — parked, do after the cubes
Model it; do not use photo depth maps (v03 depth maps rejected).
- Heads: an open hand cradling a polished sphere, posed from `refs/coin/hand_orb_stock_ref.webp` (Geoff has permission). Use a CC0 hand mesh (Blender's Human Base Meshes bundle) posed to match. The sphere is mirror-polished: it reads as light by catching the key, it does not glow.
- Tails: a crowd of overlapping human skulls receding into the field, from `refs/coin/skull_crowd_coin_ref.webp`. Use one CC0 skull scan, instanced at different rotations and scales (no two identical).
- Make the relief: render each scene orthographic as a height (Z) pass, compress it as bas-relief, and use it as real displacement on a subdivided coin face. Aged metal: dark patina in the hollows, worn bright high points, milled edge, beaded rim. Legends TBC.
- Motion (later): slow-motion flip; P7-028 pans away from it into space to the title, never showing it land.

## 3. ROBOT (background for P1-032a "Robots today", P1-034/036)
A CC0 industrial robot arm (and/or humanoid) turning slowly (one revolution per ~20 s), rendered with a transparent background (RGBA PNG sequence) so it can sit behind the chart. Same materials logic: matte dark metal, one hard key, no glow.
