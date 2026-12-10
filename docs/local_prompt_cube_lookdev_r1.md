# Local prompt: cube lookdev round 1 (paste into Claude Code on Geoff's PC)

---

You are on Geoff's Windows laptop (Blender 5.3, Intel CPU, UHD 620). Task: render CUBES v4 lookdev round 1 stills, commit only the JPGs, push, stop. No other code changes, no paid calls, no animation renders.

Context (read only these): `docs/cubes_v4_final.md` sections 4, 8 and 9. The script is `blender/cube_lookdev.py`. It renders single frames (6 moments × 3 variants A/B/C) to `review/cubes/r1/<moment>_<variant>.jpg` and writes `contact_sheet.jpg`.

1. `git pull` on `main`. Stop and report if it doesn't fast-forward cleanly.

2. Time one frame first, the heaviest one, m6 (108,200 glass cubes):
   ```
   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P blender/cube_lookdev.py -- --moments m6 --variants A
   ```
   Then time one light frame (`--moments m1 --variants A`). Read each `[lookdev] ... rendered in N s` line.
   - Estimate the full run as 15 × (m1 time) + 3 × (m6 time).
   - If it is over 60 min, add `--samples 16` to step 3 and note it.
   - If m6 fails (out of memory or a crash), rerun m6 with `--res 768 432` and note it.

3. Full run (about 25-40 min expected). The defaults are 960×540, Cycles CPU, 24 spp + OIDN.
   ```
   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P blender/cube_lookdev.py
   ```
   If interrupted, rerun only the missing frames with `--moments ... --variants ...`. The contact sheet is rebuilt from every JPG present.

4. EEVEE comparison for the final-render decision: one frame, into a subfolder.
   ```
   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P blender/cube_lookdev.py -- --moments m6 --variants A --engine EEVEE --samples 32 --out review/cubes/r1/eevee --no-sheet
   ```
   Note its render time. If EEVEE fails on the iGPU, note the error and skip this step.

5. Check the images without opening full-size files. Make a ≤1024 px copy of `review/cubes/r1/contact_sheet.jpg` in a temp folder outside the repo and view that.
   - Report only clear failures: a black or blank frame, a missing frame, or glass rendering as pure black.
   - Make no look judgements: Geoff picks.

6. Commit only the JPGs:
   ```
   git add review/cubes/r1/*.jpg review/cubes/r1/eevee/*.jpg
   git status --short
   ```
   Make sure nothing else is staged: no .blend, no logs, no script edits.
   - Commit message: `Cube lookdev R1: 18 stills + contact sheet (+ EEVEE m6 test)`.
   - `git push origin main`.

7. Stop, and reply to Geoff in five lines or fewer:
   - Per-frame times: m1, m6 and the mean, in Cycles; m6 in EEVEE.
   - Total wall time and any flags used (`--samples`, `--res`).
   - Any failures.
   - "Contact sheet: review/cubes/r1/contact_sheet.jpg (rows m1-m6, columns A/B/C)."
   - Decisions needed (from `docs/cubes_v4_final.md` §9): the variant per material, the scale figure vs a 40 ft container, and whether the 2028 crossing is legible.

   Add one line to `STATUS.md` only if Geoff asks. Otherwise touch no other files.
