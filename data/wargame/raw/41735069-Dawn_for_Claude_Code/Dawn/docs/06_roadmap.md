# Roadmap (do in order; update STATUS.md after each)

| # | Task | Done when | Credits |
|---|---|---|---|
| T0 | **Setup.** Install the tools in 04_pipeline.md, `git init`, scaffold `motion/` (Remotion), add the Higgsfield and ElevenLabs MCPs | `npx remotion render` produces a 2 s test clip; `blender -b --python-expr "print(1)"` runs; ffmpeg on PATH | 0 |
| T1a | **Code style frames.** In Remotion: (1) the thinking-crossover chart P1-027 as a finished frame plus a 10 s render, (2) one CODE-ABSTRACT frame (neural constellation, P1-003). Both use tokens.json | Geoff approves or gives notes | 0 |
| T1b | **Blender style frame.** Cubes P1-007 and the coin P1-004, scripted from `data/` | Same | 0 |
| T1c | **Higgsfield style frames.** The 3 prompts × 2 variants in 05_prompt_templates.md. Geoff runs them on the web app, or the MCP with his OK | 6 frames saved in `gen/style/` | ~6–20 gens |
| T2 | **Look bible v1.** Fold Geoff's picks into 03_look_bible (rename v1). Finalise tokens.json (type, grain) | Geoff signs off | 0 |
| T3 | **2.5D test.** One approved still → depth map → 10 s push-in render on the CPU | Looks convincing at 1080p | 0 |
| T4 | **Voiceover, Part One.** ElevenLabs, paragraph by paragraph, pronunciation list applied; forced alignment; fill shot start/end times | `vo/part1.wav` + `vo/part1_alignment.json`; shot list timed | ElevenLabs chars |
| T5 | **Animatic, Part One.** One placeholder frame per shot, cut to the VO | `edit/part1_animatic.mp4`; Geoff reviews pacing | few |
| T6 | **Produce Part One.** All 41 shots by track; then edit, grade, temp music | `edit/part1_v1.mp4` | logged |
| T7 | **Pilot review.** Real hours and credits per track → plan Parts 2–7 | Plan in STATUS.md | 0 |
| T8 | Outside datasets for charts: METR, GCB, NOAA, Berkeley Earth, solar installs, Ember, IFR, WHO, UN WPP, Alaska PFD, P(doom) estimates | `data/ext/` with a source per file | 0 |

Then repeat T4–T6 for each Part. Final: music, sound, mix, captions, disclosure, upload.
