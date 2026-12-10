# Paste into the local Claude session (PC, in the dawn repo folder): overnight, 10–11 Dec

---

Overnight Blender job for the Dawn film. Geoff is asleep and has approved everything below. Work through it in order without stopping to ask. Commit and push after each numbered step, so the cloud session can pick up results as they land. The cloud session is building Parts One to Three tonight and will cut your coin in as soon as it appears on `main`.

Blender: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`. Quote every path. Read `docs/local_render_queue.md` and `docs/blender_brief.md` first. Never commit PNG frame sequences or EXRs.

**1. Pull and check the coin.**
- `git pull --rebase`.
- Run `-- --mode COIN-TURN --test --alpha` with `tools/coin/blender_coin.py` (new mode, already written: the P1-004 camera, the coin turning end over end at a constant 60°/s and never settling, 14 s, 336 frames). It writes 4 half-size stills to `assets/coin/checks/COIN-TURN_test_f*.png`.
- Check them yourself:
  - both faces upright when they face the lens (frames 73 and 145)
  - edge-on at frame 109
  - coin fully in frame and in focus
  - the background transparent
- Fix only API errors; don't change the motion. Commit the stills.

**2. Time one frame:** `-- --mode COIN-TURN --alpha --frames 1-1 --samples 64`. Then choose:
- 45 s or less: keep 64 samples.
- More than 45 s: use `--samples 32`. OpenImageDenoise is already on.
- Still more than 75 s: also add `sc.render.resolution_percentage = 75` for this run only, and note it.

Log the times in `docs/local_render_log.md`.

**3. Render the coin master (priority one):** `-- --mode COIN-TURN --alpha --samples <N>`, frames 1–336. It goes to `renders/coin/COIN-TURN/####.png` (RGBA). If it stops, resume with `--frames a-b`. Then encode:
- Over black: `ffmpeg -framerate 24 -i "renders/coin/COIN-TURN/%04d.png" -filter_complex "color=black:s=1920x1080:r=24[b];[b][0]overlay=shortest=1,format=yuv420p" -c:v libx264 -crf 14 "assets/coin/shots/COIN-TURN_v01.mp4"`
- With alpha: `ffmpeg -framerate 24 -i "renders/coin/COIN-TURN/%04d.png" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24 "assets/coin/shots/COIN-TURN_v01_alpha.webm"`

Commit both (check each is under 95 MB) and push straight away.

**4. Cube world lookdev stills (priority two):** this is Q1 in `docs/local_render_queue.md`.
- Write `blender/cube_world.py`, starting from `blender/cubes_tests.py`. Use three clearly different materials:
  - matte ember ceramic for physical work
  - ivory paper for thinking work
  - precise clear glass for machine work
- The split is only thinking and physical: today is 2 ivory and 6 ember cubes. The light is first light: sun +1° screen right, one hard key. No fog, no text, no ink network (Remotion adds those).
- Test at 960×540 and 16 samples. Then render S1, S2, S3, S4, S5a and S5b at 1920×1080 with the best setting under 4 minutes a frame.
- Commit JPG copies (quality 90) to `review/cubes/`. Also benchmark S2 as Cycles 64, Cycles 24 and EEVEE, and log the times.

**5. If time is left:** do Q6 steps 1–2 in the queue doc (portable rife-ncnn-vulkan and realesrgan-ncnn-vulkan from their official GitHub releases into `C:\tools\`, each tested on one clip, speeds logged).

Don't run Q2, Q3 or Q4. If something fails, log it, skip it and carry on. Finish with a 5-line summary at the top of `docs/local_render_log.md` and push.
