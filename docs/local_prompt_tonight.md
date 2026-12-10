# Paste into the local Claude session (PC, in the dawn repo folder)

---

Tonight's job is the local render queue in `docs/local_render_queue.md`. Run **only the jobs marked READY:** Q0 (setup and benchmark), Q1 (cube world lookdev stills) and Q6 step 1–2 (tool setup and test). Do not run any GATED job.

1. `git pull --rebase`. Read `docs/local_render_queue.md`, `docs/blender_brief.md` §1 and `blender/cubes_tests.py`.
2. **Q1:** write `blender/cube_world.py` to the Q1 spec. The three materials must read as different at a glance. The ink network and all text are **not** rendered in Blender. Test at 960×540 and 16 samples first. Look at each test still at ≤1024 px and fix framing and exposure (no blown ivory, no crushed ember) before the full stills.
3. **Q0:** benchmark S2 at 1920×1080 as Cycles 64, Cycles 24 and EEVEE. Write the times to `docs/local_render_log.md`.
4. Render S1, S2, S3, S4, S5a and S5b at 1920×1080 with the best-looking setting that takes under 4 minutes a frame. Commit JPG copies (quality 90) to `review/cubes/`.
5. **Q6:** download the rife-ncnn-vulkan and realesrgan-ncnn-vulkan portable builds (official GitHub releases only) to `C:\tools\`. Test each on one clip from `assets/broll/` and log the speeds.
6. Commit the scripts, review stills and log, then push to `main`. Then **stop**. Geoff will judge the stills before any animation.

If something fails, note it in the log, skip it and carry on with the rest.
