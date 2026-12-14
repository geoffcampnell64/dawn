# Visual tells, film-wide: notes (14 Dec)

**Files**
- `filmwide.diff`: 58 files (1 new: `motion/src/lib/handHighlight.tsx`). It covers motion/src, theme/tokens.json, tools/edit/assemble_film_v3.sh and tools/gen/finish_clip.py.
- It was built on main **cc7019f** (main moved on from 1c81e7a while this ran; its new p3b/P3B.tsx and Medical.tsx are included).
- `git apply --check` is clean on a `git archive cc7019f` extract. `npx tsc --noEmit -p .` is clean on the patched tree.
- Apply: `cd /home/user/Dawn && git apply review/visual_tweaks/filmwide.diff`.
- `filmwide_before_after.jpg`: 12 moments. Each pairs a renders/ frame with a still from this diff (--scale=0.5).
- Some "before" renders are 12 Dec, older than the chart build (P2B, P3A, P3B), so the chart materials differ there too. Only the listed tweak is new.

## What changed, by pick

### B1 steel (token + literals) and B3
- **Token:** `machine_cool_glow` #8FE3FF → #A6CFDD. It reaches type/TypeFrames and charts/ThinkingCrossover through `C.machine_cool_glow`.
- **The §6 sed** was run only over the non-chart files: p2a/{Approvals, Catastrophe, Dec26, Unseen, Takeoff, DualUseMaps, DualUseHumans, kit}, p2b/{kit, PactMap}, p3a/vcell, p3b/TeleOptions, p4/{Chip, Compute}, p7/{Watch, Space, Code, Civic}.
- **DRIFT** (the drifted-goal ink) #00D4FF → #3FB2D4 in p2a/kit, p2b/kit and p7/Code, so the F3 meaning stays one colour.
- **B3, Threads (P2-011):** bloom `blur(10px) @ 0.7` → `blur(6px) @ 0.28`. **Its palette is not changed**, because it is chart #23 in fixed_index (see "Needs Geoff").
- **B3, p4/Chip (light in glass, Lanes, Mesh, TSV signal):** additive halos ×0.6 (`GLOW`). The white beam cores are unchanged.
- **B3, p4/Compute (reversible chip):** cool glow ×0.6.
- **B3, p3a virtual cell (Science `Cell`, 19:08):** a new `glow` option on `drawCell` (×0.6 additive emission) and a steel scan frame. Only `Cell` passes them. The chart #43 thumbnail that reuses `drawCell` is unchanged, and the cell's own label colours are unchanged.
- **p7/Watch** has no `'lighter'` blend, so it got the steel literals only.

### A1 print inks
Not done (Geoff: NO). abstract/Neural.tsx INKS is untouched.

### C1 motion vocabulary
- `settle`, `drift`, `twos` and `useT2` were added to every Part kit: p2a, p2b, p3b, p4, p5, p6, p7, sectionB. The definitions are copied from the p6 prototype.
- p3a has no kit, so nothing was added there.
- `fade` in p3b, p4 and p5 is now `settle(u01(s, a, b))`. The timings are unchanged.

### E1 receding source line (`RECEDE`: 45 % at 3.5–4.5 s into the shot; `hold` opts out)
- **Kit Caption/Source:** p2a, p2b, p5, p6, p7 (Caption), p3b and p4 (Source), and sectionB Caption (also used by Section C).
- **Local sources:**
  - p3a/Science `Source`. It takes `since`, so a line that arrives mid-shot recedes 3.5 s after it arrives.
  - p4/Charts `Src` (and the inline grid source).
  - p4/Fusion `Src`.
  - sectionA/Charts `Caption`.
  - sectionA/voxelKit `Source`. It also takes `since`; CubeZone and CubesB8 pass it.
- **Caveat:** kit captions count from the start of their shot. A kit caption that first appears more than 4.5 s into a shot arrives already at 45 %. Pass `hold` where that matters. None was set this pass.

### C4 on twos, with C2/C3 where listed
Drawings only. Camera moves, zooms, sway and fields stay on ones.
- **P6 charts:**
  - Pens on twos: emissions history, simulation and removal, temperature, Mauna Loa.
  - C2: title, axes and the Mauna Loa photo are there at the cut.
  - C3: "measured" (emissions, temperature) and "measured here" (Mauna Loa) snap in as the pen reaches them.
- **P7:**
  - The GapCloses pen, the Co2 range and the SolarLens rays are on twos.
  - C2: SolarLens and GapCloses titles are there at the cut.
- **P3B:** the Averted and LifeExp pens are on twos. Their titles and axes were already there at the cut.
- **F9 hairline diagrams:** p2b/Template branch growth, and p4/Grid Route (candidate routes drawn in), are on twos.
- **METR (A11):** points, fit and dashed run are on twos.
- **Highlighter sweeps** are on twos in all copies.
- **Not done:** solar fleet (#76) C2/C3/C4, the life-expectancy C3 labels, and the other ~15 chart openings in §6.

### F1 hand highlighter
- `lib/handHighlight.tsx` (new) is wired into all five places that draw it: lib/paperTable (it also covers p2a/Dec26), sectionA/PaperPages, open/PaperBeat, p2a/Papers and sectionA/GoodCard (fitted to the inline span).
- Two fixes over the prototype:
  - The stroke sits 0.06 h lower (the prototype's own note).
  - The stroke's midline now covers the full old box. The prototype's chisel ends fell short of the last letters.

### G1 footage push
- **Kit default:** `Clip push` is now 0 in p2a, p2b, p3b, p4, p5, p6 and p7. The 71 explicit footage pushes were set to 0.
- **Kept:**
  - p7 whale eye (toward the eye) and WASP-39b (toward the planet).
  - p4 lines_plants and p5 highrise: they sit under the Part cards' exits (cardout/CardExit), kept as approved.
  - p4 ITER pit inside cardout/HeatLead: the match cut into the Part Five card.
  - The coin clip in P3B (a render, not footage).

### G2 plates held dead (12 of about 36)
- **The two the art review named:** Almería ISS (p5) and Pinatubo plume (p6).
- **The other ten:** p2b pentagon and capitol, p3b rbc_sem, p4 bess, p5 cement and drip, p6 delta and mj_dac, p7 gas and dextre.
- **ITER** (the art review's third) is now inside the HeatLead match cut, so it was not held (see "Needs Geoff").

### D1 grain
- **assemble_film_v3.sh (v3.2):**
  - Luma grain `noise=c0s=7:c0f=t+u` at the master encode. `FILM_GRAIN=0` turns it off; `GRAIN_S` sets the strength.
  - The master encode is now CRF 17.
  - True black stays black: the grain is masked out below luma 18 and ramps in fully by luma 36. Tested: black Y stays 16/16; mid grey gets ±7.
- **finish_clip.py:** `alls=5` → `alls=2`.

## Charts left alone (colours)
- **Rebuilt in the chart-look build or in fixed_index:**
  - p3b: Charts (#63, #64, #66, #68), Review6 (#59–#61, #65), TbFlu (#51–#53), EndoCalendar (#58), Wearables (#55), Outbreak (#56), and Medical.tsx (new in main; its `COOL #9FE8FF`).
  - p5: Charts (#92 "one recycled", #93) and Review5 (#88–#90; so p5/kit `COOL_E` stays #8FE3FF).
  - p7/Failures (#109).
  - p2b/Testing (#31): it keeps #00D4FF through a local `DRIFT`.
  - p4/Chip `Times` (#83, the 4,500× number): it keeps #8FE3FF as `TIMES_INK`.
  - p2a/Threads (#23): palette kept, bloom lowered.
- **Unsure, so left:**
  - p3a/Science `Brain` (#44): cyan outline, labels and shadowBlur.
  - The Science chart #43 lane text.
  - sectionA/Charts radial gradient (#4 area).
  - sectionA/cubeWorld `glassEdge` (the cube world).
  - sectionB/Hall and HallV3 `GLASS` (#11; Section B).
- **Applied though they are on the chart page (not rebuilt, and HUD/minds/map arcs):** p2a Takeoff (#21), DualUseHumans (#24), Dec26 labels (#26), p2b PactMap (#32), p7 Probes labels (#116). Revert any of these by reversing its hunk.

## Untouched (approved)
sectionB/RulerSet (B1), cardout/*, ending/*. No dotted outlines or hatches were added, and nothing moved below y 880.

## Needs Geoff
1. **Threads #23 palette.** The prototype's strongest fix was the steel ramp on this chart (`LUT_TRAIL` + lost/lostHi). It is a chart, so here only the bloom came down. The steel ramp is a 3-line follow-up if he wants it.
2. **ITER (art review's 3rd hold).** It now carries the HeatLead match cut, so it keeps its 0.1 push. The other option is to hold it and re-check the cut.
3. **E1 on bright plates.** At 45 % the source line almost vanishes over bright land (Almería, sheet row 10). Options: recede to 60 % on footage, or `hold` there.
4. **Bloom in Threads** changes how chart #23 reads (less halo). If "the chart looks" includes glow strength, revert that one line.
5. **Grain and the 720p file.** The grain costs bitrate in the 370 MB two-pass. The master is fine at CRF 17.
