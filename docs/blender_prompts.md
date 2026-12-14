# Blender prompts for Geoff's local session (PC, Blender 5.3, CPU only)

## P4-007 · the exploded, rotating solar panel (Review 6, 11 Dec)

Paste everything below the line into the Claude Code session on the PC, opened in the `dawn` repo folder.

---

Build a short Blender animation: one crystalline-silicon solar panel, exploded into its real layers, turning slowly. It plays in
the right-hand slot of Part Four's price chart (P4-007, motion/src/p4/Charts.tsx `Price`, the grey PLACEHOLDER at x 1250, y 240,
560 × 600 px) under L95: "A solar panel is a factory product, so rising production has made panels steadily cheaper, and in
sunny places they now make the cheapest electricity there has ever been." (After the 12 Dec re-pacing: Part seconds 75.5 to 84.5, so the shot is 9.0 s; render the full 10 s for handles.)

1. `git pull`. Write the script as `tools/blender/solar_panel.py` (new file); everything is built in code, no downloads.
2. **The panel (real proportions, a 60-cell-format module scaled down to a 6 × 10 grid of half-cut cells is fine):** about
   1.76 m × 1.05 m. Layers, top to bottom, each a separate object, real order and real thicknesses (exaggerate only the gaps):
   - **Glass**: 3.2 mm tempered glass, clear with a faint green edge, slight anti-reflective blue tint, low roughness.
   - **EVA (front)**: 0.45 mm encapsulant, milky translucent (transmission ~0.9, roughness 0.6).
   - **Cells**: monocrystalline cells, 6 × 10, 2 mm gaps, each cell dark blue-black with the thin-film iridescence of a real
     wafer (deep blue → violet → teal sheen at grazing angles; use a thin-film or layer-weight Fresnel colour ramp) and
     silver busbars (9–12 thin lines per cell) plus fine fingers; tinned copper ribbons joining the cells into strings.
   - **EVA (back)**: as the front EVA.
   - **Backsheet**: 0.3 mm white polymer, matte.
   - **Frame**: anodised aluminium, silver, a 35 mm hollow profile with the real lip that holds the laminate.
   - **Junction box**: small black box on the back with three bypass-diode bumps and two cables with MC4 connectors.
3. **Exploded view:** layers separated vertically by about 12 cm each (frame stays around the glass level, junction box below the
   backsheet), all centred. A thin dashed guide line from each layer's corner to the next is NOT wanted (no dotted outlines: G1).
4. **Motion (240 frames at 24 fps, 10 s):** frames 1–36 the layers rise apart from a closed panel (ease out); then the whole
   stack turns slowly about the vertical axis, 50° over the remaining frames, camera fixed, 3/4 view from slightly above
   (elevation ~25°), so the iridescence of the cells shifts as it turns. No camera shake.
5. **Look:** neutral studio light from upper left (area light), soft fill, transparent background (Film > Transparent), render
   size 1120 × 1200 (2× the slot), EEVEE (CPU-friendly), 32 samples, filmic/AgX, slight bloom off. Colours must sit on Part
   Four's paper chart (#EFEAE0) next to the iridescent price line (deep blue #13214F → indigo #33409C → violet #5E4AB2 → teal
   #2A8FA6, thin gold #D6B25A sheen).
6. **No text in the render.** Labels are added in code (layer names landing one by one: glass, EVA, cells, EVA, backsheet, frame,
   junction box). To make that easy, also write `assets/p4/solar_panel_layers.json`: for frames 1, 120 and 240, each layer's
   screen-space centre (x, y in the 1120 × 1200 image) from the camera projection.
7. Render a check still first (frame 120) to `assets/p4/solar_panel_check.png`, look at it at full size (straight edges,
   layer order, busbars visible, glass reads as glass), then the PNG sequence to `assets/p4/solar_panel/####.png`.
8. Encode: `ffmpeg -framerate 24 -i assets/p4/solar_panel/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le assets/p4/solar_panel.mov`
   (alpha kept). Commit the script, the check still, the json and the .mov (not the PNG frames); pull with `--rebase`, push to main.
9. Report: render time per frame, any shortcut taken, and the check still.
