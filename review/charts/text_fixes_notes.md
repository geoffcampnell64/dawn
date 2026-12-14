# Text and accuracy fixes for the 54 FIX/REWORK charts: notes

Files: `text_fixes.diff` (motion/src only, applies to master 328684b), `fixed/` (54 stills at the index frames, 960 px, plus 3 checks), `fixed_index.json` (A applied / B left out, per chart), `optional_style_changes.md` (the B list, opt-in).

## Rule used
Applied: text, numbers, units, tick text, source lines, data-mark positions where a number was wrong (shared `THINK_X = 2028.2` / `THINK_LABEL = '2028'` in `lib/series.ts`), SIMULATION and EXPERT FORECAST marks per decisions_20261214_text §3 (new `lib/ForecastTag.tsx`), bug fixes, text moved out of the subtitle band or out of overlaps, wrong axis ranges, and the text-audit rewrites. Left out: colours, fills, gradients, glows, removed signature elements, legends that are part of a design, line/bar styles, washes and changes of form. The machine colour constants (`MACHINE_THINK`, `MACHINE_PHYS`) were dropped from `series.ts`.

## Approved look changes (Geoff, 14 Dec), built in
1. **#76 The world's solar fleet:** the area is a monocrystalline panel surface: chamfered deep blue-black cells, faint silver busbars, light backsheet gaps, one cell = 2 years wide and as tall in px, grid anchored on the axes. The old iridescent gradient is screened over the cells as the light; 2025-26 estimates use the same cells at half strength. Revealed by the existing area clip as the curve draws. Extra still: `fixed/076_P4_Charts_end.jpg` (end of shot). The estimates' line stays dashed as before (it is the line, not the fill).
2. **#92 Turning seawater into fresh water:** bars are seawater side-on in a glass tank (measured rows deep and dark, the scenario row clear and light, each lighter at its surface), a faint meniscus line, a slow caustic shimmer (fixed-seed feTurbulence moved by Part time, 7 px/s), the "more than $1" bar fading into darkness. No SIMULATION mark (§3: a scenario assumption); source says "this film's scenario". Extra still 3 s earlier (`092_..._minus3s.jpg`; 3 s later is already the next shot).
3. **#93 Critical minerals:** three dark raw-ore blocks (grain, fractured faces, a few nickel/cobalt glints, lit from the top left); the recycled tonne a compacted bale of copper-wire bits, battery-foil flakes and board chips in the old inks under the old cool tint. No SIMULATION mark (§3: the source calls it this film's scenario).
4. **#99 CO₂ emissions, simulation:** a faint ember-to-smoke haze rising at 5 px/s under the line, density keyed to each year's emissions, fainter on the simulated part. Extra still 3 s earlier (`099_..._minus3s.jpg`; 3 s later is already the next shot).
5. **#108 Mining vs rock:** old style kept (terrain, photo-textured bars, 16-80 range). Contrast only: a feathered backdrop scrim (desaturate + darken) behind the plot, a light edge and lift on the bars (coal lifted more, it vanished on the scrim), brighter axis, ticks and mono labels. Measured on the still: axis label about 10:1, category names 14:1 or more, tick numbers about 8.6:1.
6. **#112 About 7,000 languages:** the old map and one-ink dots, lifted 20% together (CSS brightness on the map layer). The black sea stays black because the grade never lifts blacks (tokens.json); land and dots are brighter.

## Could not be separated cleanly (smallest version taken)
- **#18 In the gap:** the planned callout ("0.11 trillion hours, too small to see") points at a solid robot bar. With the old look the robot "bar" is the old base line, so the leader and arrowhead now point at that line. Values at bar tops kept.
- **#34 Leverage shares:** the crossing label keeps its leader; the planned ring and dot on the crossing are left out. The old zigzag relay stroke is back and can pass near the label.
- **#60 Heart and stroke:** the planned 82% panel scale is left out. The numbers and the total are nudged up 10-20 px instead, so the total clears the band.
- **#63 Deaths averted:** the "2040 · its own scale" label is kept without the separating rule. The 2040 bar's top moves 170 -> 230 to make room for the label.
- **#68 Where the larger gains are:** the label is now 28 px. The cancer-gain mark stays the old dark-red block, which is still almost invisible on the ember bar. Making it visible needs a colour change (planned: a white cap), so it is in the opt-in list. This is an accuracy concern; worth a decision.
- **#74 Solar panel price:** the planned fix removed the mid-shot rescale (a change of form). It is kept here. The real fault was ticks above the shrinking axis piling up at the clamp, so those ticks are now dropped, and the source keeps "axis rescaled to 2010–2025".
- **#84 How it fits:** the legend row stays. Its text carries the planned numbers ("AI's electricity: 0.05 → 4.35 TW (×85)"; "computing: about 4,500× · 1 dot = all of today's AI computing") at 26 px. "· end of 2040" is dropped to fit; the year counter shows 2040.
- **#104 Holding the temperature:** old look kept (photo, strip, axis from +1.1 °C, so the subtitle says "+1.1", not the planned "+1.0"). The strip and its labels move up 40 px, out of the band. "the particles fall out within a year or two" is cut by the text audit rather than moved.
- **#108:** the planned one-line title ran off the right edge at 60 px. It is split: title "Rock to bring CO₂ back to 350", subtitle "against all mining today · billion tonnes a year · linear".
- **#110 Megacorporations:** the planned fix dropped the key row and redrew the Moon. Here the key row stays, with the text audit's rewrite (no ■ ▪ glyphs, "the largest cities"), and "A"/"C" sit on the Moon's existing diagonal split.
- **#77 Grid and #82 Supergrids:** every planned change was a legend/key removal, so these two charts are unchanged.
- **#9 runs fan:** only "start of 2040" applies. The other Premise.tsx edits in the planned set (the "This film is a scenario" subtitle, premise-lane caption, "if the dates slip" cut, arrow glyph) belong to shot B1, which another agent is redesigning, so they are left out.

## Calls worth a look
- **#55 glucose, #56 sewage sensors, #52 flu:** the planned set removed their SIMULATION marks as illustrations; kept. Under §3 a dated medical claim ("by the mid-2030s") could instead carry EXPERT FORECAST.
- **#101 Delhi heat:** the added 15-35 °C ramp approximates NASA's PIA24987 colour bar by eye. Check it against the raster's real palette before lock.
- **#99 / #105:** 2025 -> today is drawn solid (GCB's year-ahead estimate) so the dash starts at the today marker, per the house rule. That is a line-style change, applied as an accuracy fix.
- **#16:** the kept old look has dashed simulated-bar edges and a dotted previous-scale box (house rule on dotted outlines); see the opt-in list.
- **Text-audit edits outside the 54 charts** came with the planned diff and stay in: DualUseHumans, Takeoff, p2b Footage and Testing, p7 Act, Hall/HallV3, p3b Review6 Meds. Drop those hunks if the text edits are not approved.
- **#3:** the planned label 'trend from Apr 2026 · if it holds' was clipped at the plot's right edge; it is now 'trend from Apr 2026' (the payoff line already says 'if the trend holds').
- **#6:** with the planned floor lift, the dial labels, '24/7' and '40 h = one working week' collided; the dial labels are re-spaced and the 40 h label sits under its dashed line.
- **× glyph:** in the narrator type the multiplication sign renders as a small star-like mark at 26-30 px (#84 key, also in the current version). Worth a font check.
- **#112:** the source caption at top 214 overlaps the map's Arctic relief in both the current and the fixed stills (not changed here).
