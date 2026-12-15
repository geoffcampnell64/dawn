# C2 exploded actuator (Blender, final): notes

Note 2 of review/notes_1214 ("it looks like a placeholder render; I want a final version"). Script: tools/blender/actuator.py
(procedural, everything built in code, no downloads). Replaces the live three.js model in motion/src/sectionC/Actuator.tsx.

## Outputs
| file | what |
|---|---|
| assets/sectionC/actuator/0001-0122.png | PNG sequence 1920 x 1080 RGBA, alpha-fixed (gitignored; on disk in the worktree) |
| assets/sectionC/actuator.mov | ProRes 4444 + alpha: delivered as review/actuator/media/actuator.mov, copy it to that path (gitignored) |
| assets/sectionC/actuator_layers.json + motion/src/sectionC/actuator_layers.json | label track: every frame, top / bottom / front / centre of 10 parts + the cell, render px |
| motion/public/sectionC/actuator.webm | VP9 yuva420p (alpha_mode 1), played with `<OffthreadVideo transparent>` |
| review/actuator/actuator.diff | git diff --binary vs base de9b68c: .gitignore, Actuator.tsx, the json (x2), the webm, actuator.py |
| review/actuator/actuator_stills_sheet.jpg (+ actuator_{start,middle,end}.png, actuator_middle_nolabels.png) | Remotion stills, SECTION-C frames 160 / 214 / 262 (shot starts at section frame 154, ends 264), --scale=0.5 |
| review/actuator/actuator_preview.mp4 | half scale, SECTION-C frames 106-312 (2 s either side: robots building -> actuator -> power plant), 960 x 540 with the L29 narration |

## Parts (mm, real proportions: housing d 97, 88 mm long assembled)
| part | built as |
|---|---|
| output flange | clear-anodised Al, d 66, 12 x M4 load holes, 6 counterbored M3 cap screws (they fly out first) |
| cross-roller bearing | inner ring + 40 crossed rollers (+-45 deg) / outer ring d 84 with 12 holes, shown apart |
| flexspline | steel cup: hub, 0.8 mm diaphragm, 0.6 mm wall, 200-tooth rim (pitch d 54) |
| circular spline | 202 internal teeth, d 72, 12 bolt holes |
| wave generator | elliptical black-oxide cam (6 lightening holes) + thin flexible ball bearing (30 balls), hub |
| housing | graphite hard-anodised Al, 13 turned fins, stator bore d 80, cable boss + gland on top, tapped rear face |
| frameless motor | 36-slot laminated stator (18 mm stack) with 36 concentrated copper coils (enamel coat, wire-turn bump); rotor: back iron, 42 nickel-plated NdFeB arc magnets, Al web, hollow steel shaft |
| absolute encoder | 0.8 mm chrome-on-glass disc d 52: 6 Gray-code tracks + 180-line incremental track |
| encoder PCB | ring board, dark green mask, read head on the disc side; MCU, 2 SOT, 26 passives, JST-style connector, 3 gold pads |
| rear cover | graphite Al, pilot, turned step, sealed connector, 6 counterbored M3 cap screws |
| cell | 21700 Li-ion (21 x 70 mm), navy wrap, nickel caps; lies apart (the pack is in the torso) |

Strain-wave gear, not planetary: the current shot (and its labels: 100:1, 200/202 teeth) is strain-wave, so it stays.

## Motion (24 fps; shot = 110 frames, 4.58 s, + 12 handles = 122)
| shot s | what | word (cue, s into the shot) |
|---|---|---|
| 0-0.2 | assembled, camera at 0.66 of its final distance | "motors" 0.12: motor label |
| 0.2-1.75 | motor half opens to the right, outer parts first (screws, cover, PCB, disc, rotor, stator) | |
| 0.45-2.05 | gear half opens to the left (screws, flange, bearing, flexspline, circular spline, wave generator) | "gearboxes" 0.88: gear label |
| 1.0-2.0 | the cell slides in from the left along its axis | "batteries" 1.76: cell label |
| 2.05-5.08 | all apart; a slow 6 % extra spread and the turn continue (never freezes) | "sensors" 2.44: encoder label |

The assembly turns 24 -> 34 deg (axis out of the picture plane, rear toward camera) over the clip; camera 70 mm lens (24 mm
sensor height), 15 deg above, eases back 0.66 -> 1.0 by ~2.3 s. Input chain (wave generator, rotor, encoder disc) turns
0.15 rev/s, the output side 1/100 of that. Exploded span 484 mm; final offsets along the axis (mm): screws -200, flange -173,
bearing inner -158, outer -124, flexspline -102, circular spline -74, wave generator -51, housing +4, stator +60, rotor +96,
disc +117, PCB +142, cover +170, screws +200. Framing is automatic: the opened stack fills x 158-1778, y 297-830.

## Render
Cycles CPU, 20 samples (adaptive 0.02) + OpenImageDenoise, AgX Medium High Contrast, film transparent, motion blur (shutter
0.5), persistent data, then `--alpha-fix` (motion-blurred edges). Lights: key (upper right), soft fill (low left), two rims
behind, a reflection-only strip overhead; a dark studio world seen only in reflections.

| per frame (s) | measured |
|---|---|
| alone on the machine (check stills, full res) | 10.5-14.7 |
| the full run (machine shared with 2-3 other renders, load 20-28 on 4 cores) | mean 50.8, median 50.6, min 13.1, max 94.9 |

122 frames in two nice-10 processes (1-81 and 82-122), 69 min wall clock; the PNGs survived the machine restart and all
decode. 32 samples (as P4) cost 23-27 s alone with no visible gain after denoising, so 20. EEVEE not tried (software GL only,
see review/p4_panel/notes.md). Encodes: ProRes 4444 86 MB; webm VP9 alpha crf 28, 3.6 MB.

## In code (motion/src/sectionC/Actuator.tsx, v04)
- The webm full frame over black from the shot's first frame; caption kept, reworded: "one humanoid joint actuator, taken
  apart · a 3D model built to scale: tooth counts and the 100:1 ratio are real, the wave generator's ellipse is drawn ×4".
- The four labels keep their texts and still land on cue('L29', motors / gearboxes / batteries / sensors) with the same snap
  animation. They ride their parts from the json (stator top, circular spline bottom, the cell's right end, encoder disc
  top); leaders run vertically to fixed text rows (motor y 170, encoder y 330, gear y 800), so the text only slides sideways;
  the battery label sits right of the cell on a short horizontal leader (it was below the cell).
- Re-pacing: if the shot becomes longer than 121 frames the clip plays slower to fill it (playbackRate = 121 / shot frames;
  labels follow the same clip frame); if shorter it is cut. Labels always follow the word cues.
- `LABELS` switch (default true, see For Geoff 0).
- `npx tsc --noEmit -p .` passes.

## For Geoff
0. **Labels vs the 14 Dec labels audit (decision needed).** This brief said keep the four labels and the caption; main's
   labels audit (review/notes_1214/labels_audit.md, rows at 5:59-6:01) marks all four callouts and the caption REMOVE, and
   main's Actuator.tsx already has them removed. The new file has a one-line switch `const LABELS = true` (set false to follow
   the audit; the render is unaffected). See actuator_middle.png vs actuator_middle_nolabels.png. Because main changed the
   same file after the base, actuator.diff does not apply cleanly to main's Actuator.tsx: take the new file whole (it replaces
   everything); the other five files apply as they are.
1. **Liberties, stated:** the wave generator's ellipse is drawn x4 (true flex ~0.27 mm) so it reads; the input chain turns
   slowly (0.15 rev/s; a real joint motor runs 30-50 rev/s).
2. **The motor label lands while the unit is still closed** (0.12 s): it points at the housing top over the stator and rides
   the stator out. As in v03, the word comes before anything can open.
3. Explode order is the assembly order along the axis; the bearing's rings are shown apart so the crossed rollers show.
4. Look: graphite anodised housing and cover, clear-anodised flange, ground steel gear and bearing, copper coils; no ground,
   no glow, black. A silver housing is one colour change + a re-render (~25 min alone, ~70 min on the shared machine).
