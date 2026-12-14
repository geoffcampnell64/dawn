# P4-007 exploded solar panel (Blender, built here): notes

Brief: docs/blender_prompt_solar_panel.md. Script: tools/blender/solar_panel.py (procedural, no downloads).

## Outputs
| file | what |
|---|---|
| assets/p4/solar_panel_check.png | check still, frame 120, 1120 x 1200 RGBA |
| assets/p4/solar_panel/0001-0252.png | PNG sequence, alpha (gitignored, stays on disk) |
| assets/p4/solar_panel.mov | ProRes 4444 + alpha, 10.5 s, 114 MB |
| assets/p4/solar_panel_layers.json | layer centres for frames 1/120/240 + every 4th frame (centre + 4 top corners), render px |
| motion/public/p4/solar_panel.webm | VP9 yuva420p (alpha_mode 1), 2.8 MB, played with `<OffthreadVideo transparent>` like P7's control room |
| motion/src/p4/solar_panel_layers.json | copy of the json, imported by Charts.tsx |
| review/p4_panel/solar_panel_preview.mp4 | over paper #EFEAE0, half size (560 x 600) |
| review/p4_panel/p4_007_price_{start,middle,end}_f*.png + p4_panel_stills_sheet.jpg | Remotion stills, --scale=0.5 (P4 frames 1869, 1979, 2100) |
| review/p4_panel/p4_panel.diff | motion/src only; checked with patch/git apply --check against main's working tree at 16:45 |

## Render
Cycles CPU (4 threads, nice 10), 32 samples, adaptive, OpenImageDenoise, AgX, film transparent. 252 frames in 64 min.

| per frame | s |
|---|---|
| mean | 15.2 |
| median | 12.3 |
| min (closed panel) | 9.5 |
| max (wide end of the turn) | 31.6 |

EEVEE was tried first: it runs headless here only on software GL (llvmpipe) and took 100 s for an empty 200 px test scene, so Cycles it is.

## Built as briefed
- Layers, top to bottom, separate objects, real thicknesses: glass 3.2 mm, EVA 0.45, 6 x 10 mono cells (156.75 mm M2 pseudo-squares, 2 mm gaps, 9 busbars, fingers, tinned bus ribbons and junction-box tails), EVA 0.45, backsheet 0.3 white; frame 1.76 x 1.05 m, 35 mm profile with lip, channel and foot (mitred corners); junction box with 3 diode bumps, 2 cables, MC4 male/female.
- Exploded 12 cm per layer (frame rides with the glass, box 12 cm under the backsheet). Frames 1-36 rise apart from the closed panel (ease out, top layer leads); then 50 deg about the vertical over frames 37-240, camera fixed at 25 deg elevation, 70 mm lens.
- Cell colour is a thin-film ramp on the palette (#13214F -> #33409C -> #5E4AB2 -> #2A8FA6 -> #D6B25A) driven by the view angle in the panel's own frame (tilt + 4-fold azimuth of the textured wafer), so it shifts from violet/teal to deep blue as it turns.

## Shortcuts and deviations
- **Timing:** the shot in code is P4 77.375-87.54 s (10.17 s, B.price -> B.fleet), not 75.5-84.5. So the render is 252 frames (240 per the brief + 12 handle frames at the same turn rate); the json still has frames 1/120/240.
- **Glass and EVA are thin-sheet shaders** (transparent + Fresnel gloss; transparent + milky scatter), not refracting solids: cells stay readable and frames stay fast. EVA films are one face each.
- **Alpha post step:** Cycles does not denoise alpha, and the films over empty background gave speckled alpha. `python3 tools/blender/solar_panel.py --alpha-fix DIR` smooths alpha only inside semi-transparent areas (premultiplied-correct; opaque edges untouched). Already applied to all frames and the check still.
- Busbars drawn 1.6 mm wide (real MBB wire ~0.35 mm) so they survive at 0.45 px/mm; fingers 2.4 mm pitch. Full cells 6 x 10, not half-cut.
- The frame's hollow chamber is not modelled (never visible: the profile is swept round a closed rectangle).
- A soft box (area light, reflections only) behind the panel gives the glass its highlight band; the rim light is hidden from reflections.
- Framing is automatic: the whole turn fits the left ~870 px of the 1120 render, leaving the right for the labels.

## In code (motion/src/p4/Charts.tsx `Price`)
- Placeholder replaced by `PanelSlot`: the webm at (1250, 240, 560 x 600) from the shot's first frame, plus `PanelLabels`.
- Labels (glass, EVA, cells, EVA, backsheet, frame, junction box) land one by one from 1.6 s into the shot, every 0.42 s (last ~4.1 s, by "steadily"), DAY.mute, mono 18 px, short solid leader with a dot. No dotted lines; lowest text ~y 700.
- They ride their layers (interpolated from the json track): each hangs off a point that stays visible all turn: the +x+y (front-right) corner for glass/EVA/cells/EVA/backsheet, the middle of the frame's right rail (glass owns the corner), the junction box's centre (label below it).
- `npx tsc --noEmit -p .` passes (against main's current motion/src).

## Needs Geoff's call
1. **Gap size.** At 12 cm the stack fills the slot's width but only about half its height (the slot is portrait, the panel wide and flat). 18 cm would fill it better and give the labels more air (37 px apart instead of 25). Re-render: SP_GAP=0.18 env var, ~65 min.
2. **Diode bumps** sit on the lid, which faces down (as on a real panel), so they are not visible from 25 deg above; the box reads as a black box with two cables and MC4 plugs.
3. **Labels ride the panel** (drift with the turn) rather than sit in a fixed column; fixed would need leaders that change length 20-150 px.
4. Panel is visible from the first frame of the shot as a closed module that springs open in 1.5 s (no fade-in).
