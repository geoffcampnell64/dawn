# Local render queue (Geoff's PC, overnight)

**Why local:** Blender lives only on the PC, which also has overnight CPU hours. The cloud container already renders Remotion (code shots, charts, MINDS, paper beats, Earth cards) well, so those stay here. The PC gets only what it does better.

**PC:** Blender 5.3 (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`), Intel UHD 620, CPU rendering. Quote every path.

**Status keys:** `READY` = safe to run now, free, makes review material only. `GATED` = run only after Geoff's explicit yes on that job (it says what it needs).

**Always:** `git pull --rebase` first. Commit scripts, review stills (≤ 1920 px PNG/JPG) and encoded mp4s. Never commit PNG frame sequences or EXRs (they stay in `renders/`, which is ignored). Push to `main`. Report the time per frame for every render.

## Design principle: one kit, many shots
Build each 3D asset once as a parameterised scene, so later shots are new arguments, not new scenes:

| Kit | Shots it serves | Parameters |
|---|---|---|
| **Cube world** (`blender/cube_world.py`) | P1 Section A cubes (~34 s), P1 Section B (to 108,000, ~34 s), P5-010 (thinking cubes now glass), P7-021 (physical matched in 2041) | `--beat`, `--sun-elev`, `--counts`, `--cam`, `--frames`, `--passes` |
| **Coin** (`tools/coin/blender_coin.py`, exists) | P1-004 (done), L35 end of Part One, P2-049, the close | `--mode`, `--fps`, `--alpha` |

## Q0 · Setup and benchmark · READY
1. Run `-- --mode check` on the coin script to confirm the toolchain still works.
2. In `cube_world.py` (Q1), render one 1920×1080 frame of still S2 in three ways:
   - Cycles CPU, 64 samples + OpenImageDenoise
   - Cycles CPU, 24 samples + OpenImageDenoise
   - EEVEE (Blender 5.x, raytracing on)
3. Write the seconds per frame into `docs/local_render_log.md`.

These timings decide the overnight budget. Section A plus Section B is ~68 s, about 1,630 frames. At 60 s a frame that is ~27 h, which is too long. So the fallback order is:
1. EEVEE, if the glass looks right.
2. Cycles at 24 samples.
3. Render at 12 fps and interpolate to 24 (the camera moves slowly, so this is safe).

## Q1 · Cube world, lookdev stills · READY (stills for Geoff to judge; no animation)
Write `blender/cube_world.py`. Start from `blender/cubes_tests.py`, which has the curved Earth, the handmade-cube function and the column with the seam texture. The look rules from `docs/blender_brief.md` §1 still apply, with **these changes from Geoff's Part One notes:**

- **Three materials that differ at a glance:**
  - **Physical work:** solid **matte ember ceramic** (#B8562C base, rough 0.85, slight subsurface), handmade (edges slightly irregular, tiny chips, no two alike).
  - **Thinking work:** **ivory, like paper** (#E9E2D3, rough 0.95, faint fibre bump), equally handmade.
  - **Machine work:** **precise glass**, clear with a very slight smoke tint (IOR 1.45, crisp 3 mm bevel, perfectly identical). Nothing is emissive.
- **The split is only thinking and physical.** Today = 8 cubes: **2 ivory + 6 ember**, on a 3×3 footprint with one gap. There are no layers by profession.
- **The ink network inside the glass is NOT rendered in Blender.** Remotion draws it (the MINDS style). Blender gives:
  - an object-index mask pass for the glass cubes
  - a per-frame JSON of the projected 2D screen corners of each of the ~200 glass cubes nearest the camera (`renders/cubes/<beat>/corners.json`)

  Remotion then corner-pins a live network into each glass cube. The same goes for all labels, counters and years: Remotion draws them.
- **Light:** **first light**: the sun at +1° screen right, one hard key, long shadows to the left, a sky gradient from the physical (Nishita) sky.
  - This replaces the pre-dawn −6° in the brief, because without a key the materials read alike, which was Geoff's complaint.
  - The sundial still holds: P5 +8°, P7 +20°. The P2 night shot is cut.
- **Ground:** the dark dusty plain, #33261F near the cubes, falling to black. No fog anywhere.

**Stills** (1920×1080, Cycles 64 + OIDN, or the Q0 winner). Save them to `renders/cubes_lookdev/` and commit JPG copies to `review/cubes/`:

| ID | What | Camera |
|---|---|---|
| S1 | a single ember cube, "one trillion hours" (no text) | 35 mm, eye height 1.6 m, 4 m away |
| S2 | today: 2 ivory + 6 ember on the 3×3 footprint | 35 mm, eye height, 6 m, three-quarter view from the left |
| S3 | S2 plus one small glass cube (0.3 m) beside the ivory pair | same as S2 |
| S4 | 2030: 123 glass cubes (13 layers on a 3×3 footprint, plus 6) beside the human square | 135 mm from 200 m, low |
| S5a | 2040 as a **block**: 108,000 glass cubes = 60 × 60 × 30, exact count, with the 8 human cubes a speck at its foot | 50 mm, 400 m, low |
| S5b | 2040 as the brief's **column**: 3×3 footprint × 12,000 layers (12 km), its top in sunlight | 24 mm, looking up from the human square |

Use instancing for 108,000 (one cube mesh, geometry-nodes instances). Beyond ~300 m the column becomes one box with the seam texture. **Stop after the stills,** commit them and report. Geoff picks the materials, the light, and block or column (S5a or S5b).

## Q2 · Cube world, animatic · GATED (needs: the Section A v2 plan approved, L5 re-recorded, and Q1 picked)
After the re-record, the cloud session writes `blender/cube_timeline.json`, generated from `vo/P1/words.json`. It holds the beat times, the counts at each beat, camera keys and `--frames`. Render the continuous shot at 480p, 12 fps, 16 samples, as an animatic (`review/cubes/animatic.mp4`). It runs from Section A ("picture each trillion as a single cube") through Section B ("…more than five thousand for every person alive") as **one camera move that never goes backwards.**

## Q3 · Cube world, final frames · GATED (needs: Geoff's OK on the animatic)
Render 1080p at 24 fps (or 12 fps + RIFE if Q0 says so), with the passes beauty, glass mask, depth and corners.json. Encode to `assets/cubes/P1_cubes_v01.mp4` (crf 14) and commit the mask as a separate mp4. It will probably take 2–3 nights: run it in chunks with `--frames a-b` and resume.

## Q4 · Cube world, the returns · GATED (needs: Q3 done, and Parts 5 / Ending approved)
- **P5-010:** the same camera as the P1 "today" frame, sun +8°. The 2 ivory cubes are now glass and the 6 ember cubes are unchanged. Slow 10° orbit, 10 s.
- **P7-021:** the same camera, sun +20°. Machine physical work matches the human ember cubes (2041). 10 s.

## Q5 · Coin master turn · GATED (needs: Geoff's yes; it is the same model and camera as P1-004, with more frames, not a new angle)
Section C's coin (end of Part One) and the close need a coin that **turns and never settles**. The plan is to slow P1-004 with interpolation, which can smear the relief. A native render is cleaner:
- **Clip:** the P1-004 camera and key, the coin in the coast phase turning end over end at a constant speed, never squaring up. 12 s, rendered at **96 fps** (1,152 frames) and played at 24 fps for real slow motion.
- **Alpha:** add `--alpha` for an RGBA version, so the close can sit the coin over the NASA limb plate.
- **Output:** `assets/coin/shots/coin_turn_master_96.mp4`, plus a ProRes 4444 `.mov` with alpha.
- **One master, three uses:** each scene cuts a different stretch of it under its own grade (cold key → first sunrise → full dawn), so the coin is never the same shot twice.

## Q6 · Upscale and interpolation tools · READY (setup only), batches GATED
Real archival footage (NASA, DVIDS, Commons) is often 720p or 30 fps. Upscaling it locally saves fal SeedVR money:
1. Download the portable **rife-ncnn-vulkan** and **realesrgan-ncnn-vulkan** builds from their official GitHub releases into `C:\tools\`. They run on the Intel GPU through Vulkan.
2. Test each on one short clip from `assets/broll/` and log the seconds per frame.
3. Batches run only from a clip list the cloud session commits (`docs/upscale_list.csv`) after Geoff picks the B-roll.

## Not local (on purpose)
- Remotion shots: charts, MINDS, paper beats, the problem wall, Earth cards, the burst. These render in the cloud.
- The robot turntable (brief §3) is dropped. Geoff prefers real robots to CG stand-ins.
- Earth in Blender is dropped. The Remotion Earth is approved.
