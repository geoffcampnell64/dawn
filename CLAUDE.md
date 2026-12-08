# Dawn of the Superintelligence Era (film production)

A ~45-minute narrated YouTube video essay by Geoff. **The script is locked** (`script/`). This repo makes the visuals, sound and edit.
Read `docs/06_roadmap.md` for the current task. Read `STATUS.md` (create it if missing) to resume.

## Where things are
- `docs/01_brief.md` what the film is · `02_decisions.md` locked rules · `03_look_bible_v0.md` the look
- `docs/04_pipeline.md` tracks and tools · `05_prompt_templates.md` image/video prompts · `06_roadmap.md` tasks
- `script/parts/*.txt` the script split by Part, each line tagged `L<n>` (shots cite these)
- `shots/part1_shots.csv` shot list (one row per shot) · `data/*.csv` simulation numbers
- `refs/index.csv` reference images (ID, look, path) · `refs/sheets/*.jpg` contact sheets
- `theme/tokens.json` colours, type, motion constants · `ledger/` credit-spend log

## Token rules (strict)
- Read only the file the task needs. Never read the full script: use `script/parts/`.
- Never open original reference images. View the contact sheets, and open a single original only when asked.
- Never read `data/wargame_round4_all_series.js` whole (548 KB). Extract a series with a script if needed.
- Never read renders, video or binaries. To check a render, extract one frame at ≤1024 px and view that.
- Keep replies to Geoff short: what changed, what's next, any decision needed. Use tables for numbers.
- Update `STATUS.md` at the end of each task (5 lines max) so the next session resumes without re-reading.
- Use Sonnet for routine coding and renders. Switch to Opus for look decisions and shot breakdowns.

## Money rules
- fal.ai (images, HappyWan video) and ElevenLabs calls cost money. Ask before any batch of more than 5 generations. Target: under $20 total for generated images and video.
- Route each shot by the cheapest fit: free real footage/photos (NASA, NOAA, Pexels/Pixabay, Commons by licence) → code → generated still + 2.5D → generated video (rare: 5 s at 720p, slowed and upscaled). Blender only for the cubes.
- Log every paid generation in `ledger/generations.csv`: date, shot_id, tool, model, prompt_id, credits, kept(y/n).

## Machine
- Windows PC, **no strong GPU**. Everything must render on the CPU: Remotion, ffmpeg, Blender (EEVEE or low-sample Cycles).
- Paths contain spaces: always quote them.

## House rules (summary; full list in docs/02_decisions.md)
- Linear axes only; zoom out instead of using log scales. Measured history solid, simulation dashed from a Dec 2026 "today" marker.
- Human work = warm, machine work = cool, everywhere in the film. Label lines directly, no legends.
- Average shot 8–12 s, slow camera. Quotes are cards only, never narrated. Use "thinking work" and "physical work".
- The coin is the main recurring image; it is one asset reused, never regenerated.
