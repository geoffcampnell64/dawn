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
- Route each shot by the cheapest fit: free real footage/photos (NASA, NOAA, Pixabay, Commons by licence; Pexels is closed to new signups, never ask for a key) → code → generated still + 2.5D → generated video (rare: 5 s at 720p, slowed and upscaled). Blender only for the cubes.
- Sound effects come only from ElevenLabs Sound Effects (one take each, reused from `sfx/`); never synthesise sound in code. Music: ElevenLabs (full connector).
- Log every paid generation in `ledger/generations.csv`: date, shot_id, tool, model, prompt_id, credits, kept(y/n).

## Generation protocol (from the P1-003 test)
1. Real first: search real photos (tools/source/openverse.py, NASA) and use one as the shot (+2.5D) if its licence allows. No generation.
2. Ground every generation in Geoff's references by default: crop the closest 1–2 tiles from refs/sheets/ into refs/crops/ and send them as style refs (Seedream 5.5 edit, flat $0.03; Flux edit bills the refs too). Add a real content photo (Openverse) only when needed. After generating, run tools/gen/match_look.py (strength 0.5) against the same crops. The prompt states real-world facts from them (straight desks, real layouts, scale); never invent shapes (no "curved desk").
3. One still per shot (Flux 3.1, $0.03). Check it at full size (straight lines, hands, text, scale). Max 2 retries. No model comparisons.
4. Screens, UI and data are never left to the model: render them in code into the still before any motion.
5. Motion defaults to 2.5D in code. Generated video only where a subject must really move: one HappyWan 5 s 720p (~$0.13), then RIFE + upscale + our grade and grain.
6. Whenever Geoff decides on a shot (a still, a clip, a B-roll pick, a motion), show the exact narration it plays under, with its word timings, next to the option.
7. Still first, then STOP. Every video clip is Geoff's call: show him the still AND the exact motion prompt, and generate only after his explicit yes for that clip (never chain still → video in one step; he judges industry and infrastructure realism and the look). Before generating, list the batch with a cost per shot; caps: $0.10 per still shot, $0.25 per video shot.

## Reality brief (industry, infrastructure, technology shots)
Before any still of industry or technology, send Geoff a 5-line brief and wait for his OK: (1) the real operation and a named place it happens, (2) the real equipment: type, how it is mounted or moves, how it holds the load, (3) what people really do there: position, PPE, safety rules (exclusion zones, never under or touching a suspended load), (4) only objects that belong there (no invented props), (5) a real reference photo or source. No free-standing robots on carts, no machines doing tasks no industry does.

## Machine
- Windows PC, **no strong GPU**. Everything must render on the CPU: Remotion, ffmpeg, Blender (EEVEE or low-sample Cycles).
- Paths contain spaces: always quote them.

## House rules (summary; full list in docs/02_decisions.md)
- Linear axes only; zoom out instead of using log scales. Measured history solid, simulation dashed from a Dec 2026 "today" marker.
- Human work = warm, machine work = cool, everywhere in the film. Label lines directly, no legends.
- Average shot 8–12 s, slow camera. Quotes are cards only, never narrated. Use "thinking work" and "physical work".
- The coin is the main recurring image; it is one asset reused, never regenerated.
