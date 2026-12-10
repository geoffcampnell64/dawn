# Pipeline

## Tracks
| Track code | Made with | Output | Notes |
|---|---|---|---|
| CODE-CHART | Remotion (React), reading `data/*.csv` and `theme/tokens.json` | ProRes 4444 with alpha, or PNG sequence | One reusable component per chart type |
| CODE-ABSTRACT | Remotion + three.js or canvas shaders | Same | Particle networks, light streams, heat fields. Any length, no credits |
| CODE-TYPE | Remotion | Same | Cards, titles, lower thirds, diagrams |
| BLENDER | Blender, driven by Python scripts in `blender/` | PNG sequence | Cubes, coin, Earth, gravity wells, solar-lens zoom. EEVEE or Cycles ≤64 samples + denoise |
| HF-STILL | Higgsfield image model → 2.5D move | 4K still → depth map → camera move | Depth from Depth Anything / MiDaS on the CPU; parallax move in Remotion or Blender |
| HF-VIDEO | Higgsfield video model, image-to-video from an approved still | 5–10 s clips | Hero shots only. Chain clips last frame → first frame; slow down with RIFE interpolation |
| ARCHIVE | NASA/ESA (public domain), stock | Clips | Log the source and licence per shot |

## Workflow
1. **Style frames → look bible v1.** (roadmap T1–T2)
2. **Voice per Part:** ElevenLabs, paragraph by paragraph, using the pronunciation dictionary. Then forced alignment gives word timestamps. Write `vo/partN_alignment.json` and fill `start_sec`/`end_sec` in the shot list.
3. **Shot list per Part:** one row per shot (see `shots/part1_shots.csv`). It's the single source of truth.
4. **Animatic:** a cheap still per shot (a Higgsfield draft, a code frame or a placeholder card), cut to the voiceover with ffmpeg or Resolve. Watch it, then fix pacing before spending credits.
5. **Produce** by track, in batches. Every file is named `<shot_id>_<track>_v<nn>.<ext>`.
6. **Assemble** in DaVinci Resolve. Grade with one LUT/look for all sources, add grain, then mix.
7. **Sound:** ElevenLabs Music (themes and stems, self-serve licence OK for YouTube), ElevenLabs sound effects, mixed to about −14 LUFS.
8. **Finish:** captions from the script plus the alignment, chapters, thumbnail, AI disclosure, sources in the description.

## Folder layout (create as needed)
```
Dawn/
  CLAUDE.md  STATUS.md
  docs/ script/ data/ shots/ refs/ theme/ ledger/
  vo/                 voiceover WAVs + alignment JSON
  motion/             Remotion project (charts, abstract, type)
  blender/            .py scene scripts (+ .blend only if needed)
  gen/<shot_id>/      Higgsfield outputs (keep the chosen take + 1 alternate)
  renders/<shot_id>/  final shot renders (gitignored)
  edit/               Resolve project, exports
```

## One-time setup (Windows)
- Install: Git, Node.js LTS, Python 3.12, ffmpeg (on PATH), Blender (latest stable), DaVinci Resolve (free to start).
- Python packages, installed when a task needs them: `opencv-python`, `numpy`, `pillow`, a depth model (Depth Anything V2 small or MiDaS small; CPU is fine for stills).
- Remotion: `npx create-video@latest motion` (blank template). Rendering uses the CPU.
- MCP servers for Claude Code:
  - Higgsfield: `claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp` (needs a paid plan; MCP generations always use credits).
  - ElevenLabs (full connector, includes music): `claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp`.
- `git init`. Commit docs and code only. Put `renders/`, `gen/`, `vo/*.wav` and `edit/` in .gitignore.

## Quality checks before a shot is "done"
- Extract the first, middle and last frames at ≤1024 px and look at them.
- Every number on screen matches `data/` or the script line it cites.
- Colour axis respected (human warm, machine cool). No legends. Linear axes.
- Logged in the ledger if it cost credits.
