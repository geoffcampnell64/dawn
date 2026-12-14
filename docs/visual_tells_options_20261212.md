# Visual tells: slight-tweak options (12 Dec 2026, finished 14 Dec)

Geoff's brief: "evaluate multiple ways that we can avoid the visual giveaways without majorly modifying or appending any plans, just like slight tweaks in visual language." Type families are handled by the font panel, so this doc covers size and weight only.

**Scope and overlap.** Two reviews finished after this brief, and this doc does not repeat them.
- `docs/review_art_20261212.md` (art review) covers which shots break the film's family. Examples: the navy HUDs, the neon floods, the 3D avatars, the stock people, the "falling code" wall, and holding three plates dead.
- `docs/review_dataviz_20261212.md` (dataviz review) covers chart correctness. That means machine colour (retiring lime, removing confetti from data marks), legends, the Today helper, source-line position, text size against the 28 px token, and the subtitle band.

This doc covers what neither of them does: **motion language** (easing, stagger, holds, on-twos timing), **surface** (grain, bloom, ink chroma, the highlighter), **camera on stills**, and a **text-reduction mechanism**. Where a finding overlaps, I point to the other review.

**Method.**
- **Live code.** I grepped the 182 source files the 12 film compositions actually import (esbuild metafiles from each entry; dead variants excluded). I used the research doc's patterns plus an HSV scan of every hard-coded colour.
- **Frames.** I read all 33 contact sheets (641 tiles, one every 4 s) of `Dawn_20261212_0424_720p`.
- **Cuts.** ffmpeg scene detection, at 12 fps and 128 px, threshold 0.28.
- **Prototypes.** Built in the worktree `agent-abbdf09d55fa4e5cf` against the main tree's `motion/src` as of 12 Dec 07:08. Every touched file is unchanged in main since then, and `patch --dry-run -p1` applies cleanly.

---

## 1. What is present: quantified audit

Shot times are film times in the 0424 cut. "Files" means live files only.

| # | Tell (research rank) | Code evidence | Frame evidence | Verdict |
|---|---|---|---|---|
| T1 | **One easing for everything** (#3) | `smooth` (smoothstep) is called 546× in 84 files. The p3b/p4/p5 kit `fade` is a **linear** `interpolate`: 367 calls in 29 files. 41 of the 48 raw `interpolate` calls have no easing. The house `ease` (expo-out, `lib/theme.ts`) is used 5×. `spring()` is never used. `snap` exists in 4 kits but is used sparingly. | Every label, panel and title in P3B–P7 arrives on one of two curves. Whole frames dissolve in and out (4:16, 7:52, 12:40, 15:32). | **Present, film-wide.** Highest value per effort. |
| T2 | **Opacity-only fade-in, and nothing simply there at the cut** (#3) | 229 `opacity` values are driven by `fade/u01/smooth` (70 files). Only 15 entrances add any motion. Titles fade in at `at → at+0.4` on almost every chart (`Head … o={fade(s, at, at + 0.4)}`). | About 120 chart shots open on a 0.3–0.5 s fade from black into the title and axes. | **Present.** The "fade-up with a 30 px rise" variant is *absent* (good). |
| T3 | **Fixed index stagger** (#3) | 28 time-staggers by index (`i * 0.07`, `i * 0.12`, …) in 20 files. Most staggers are already cued to words. | Visible in P2B Pact rows, P2A dual-use list, the P3B trials grid. | **Mild.** Most builds already follow word cues. |
| T4 | **Neon cyan on black** (#1, #6) | Neon-cyan literals (HSV 175–205°, S ≥ 0.35, V ≥ 0.75), excluding the house `#3FA7C9`: **about 109 hits in 45 files**. Main values: `#8FE3FF` 28 (= token `machine_cool_glow`), `#9FE8FF` 19, `rgb(143,227,255)` 15, `#00D4FF`/`rgb(0,212,255)` 11. Worst files: `p4/Chip` 16, `p2a/DualUseMaps` 12, `p3a/Science` 11, `p2a/Catastrophe` 7, `p2a/Takeoff` 7. | **14 shots**: 2:32–2:43 the AI-researcher week, 9:48–9:55 labs race, 11:07 / 11:11 / 11:32 HUDs, 13:32–13:43 testing sine, 14:24–14:59 Pact map arcs, 19:08–19:48 virtual cell, 24:20 gene-therapy bar, 27:52 "1× → 4,500×", 28:12–28:39 light in glass / reversible, 28:48 plasma, 36:04 OAE, 39:18 record map. | **Present.** The HUD shots are in the art review (§4, fix #9). This doc tones the colour family-wide. |
| T5 | **Purple / violet** (#1) | 17 hits in 13 files. The big one is the **seven-ink set** (`abstract/Neural.tsx` INKS, which includes violet `#7A4DFF`, hot pink `#FF3D7F` and acid lime `#D4F000`), imported by **38 live files**. The P4 solar ramp (`SOL`: deep blue → indigo → violet) is in 4 files. | **About 6 shots** with violet as a dominant hue: 7:04 robot bars, 26:12–26:23 solar fleet, 28:48 plasma, 29:04 Lawson plot, 39:12 megacorp floods, 18:24 lattice. The ink confetti appears in about 11 more (see T7). | **Present but specific.** No purple-gradient titles or cards. |
| T6 | **Glow, bloom, glass** (#6) | 15 additive `'lighter'` composites (10 files). 7 `feGaussianBlur` (5 files). 2 `shadowBlur` (`p3a/Science`). Coloured `textShadow` glows in 2 files (`type/TypeFrames` 50–60 px cyan and ember halos). The `Threads` labs race bloom is `blur(10px)` at 0.7. `backdropFilter` is used once, and it is a paper depth of field, not glass. **No drop-shadow filters.** The 47 `textShadow` are almost all black legibility shadows. | **About 8 shots**: labs race, 19:08 virtual cell, 28:12–28:39 chip light and heat, 28:48 plasma, 11:07 battle map, TypeFrames numbers. Part cards (F7) are an approved heat-limb look. | **Present, localised.** |
| T7 | **Particle / plexus / "AI mind" clusters** (#5) | Seven-ink neuron clusters in 38 files. Node-link "plexus" in Hall, Fusion controller, the P3A lattice. No glowing brains. `Math.random` = **0** (all seeded). | **About 11 cluster shots (about 3.5 min)**: 2:48–3:20, 4:56–5:08, 5:36–6:08, 7:00, 7:20, 8:08–9:00, 9:08–9:19, 10:44, 11:40–11:51, 12:04. **About 5 plexus shots**: 5:44, 4:56, 18:24, 28:52–29:03, 13:16. | **Sanctioned** (decisions, 7 Dec: "abstract visuals allowed: particle networks"). Tone it; don't remove it. The dataviz review (#7, #12) removes confetti from *data* marks; this doc leaves the minds as minds. |
| T8 | **Tiny mono labels** (#8) | Font sizes below 18 px: **169 sites in 39 files** (worst: `p3b/Telehealth` 27, `p2a/DualUseMaps` 26, `p3b/TeleOptions` 25, `p2a/DualUseHumans` 20, `sectionA/Charts` 9). 18–27 px: 859 sites. ≥ 28 px: 476. Every kit's source `Caption` is 17–19 px mono. | About 120 chart shots carry a 1–3-line 18 px mono source line. Telehealth (21:24–21:32) and the HUDs are unreadable at 480 px. | **Present.** Sizes are owned by the dataviz review (#10) and art review (§5). This doc adds a mechanism (§2-E) and a measured warning: bumping the size alone breaks layouts. |
| T9 | **Over-labelling and corner labels** (#10) | `SimTag` 43 uses in 23 files (Geoff G10; keep). `Caption` 131 uses. Most chart frames carry title + mono subtitle + a 1–3-line source line + SimTag + a today label + ticks + 3–6 labels, which is **10–14 text items**. | Labs race (9:48): 12 items. Testing (13:28–13:56): about 14. Handover (11:32): about 30. Drug trials (19:16–19:48): about 25. | **Present.** It is the family-review point "reduce visual complexity and text"; see §4. |
| T10 | **Slow push on every still and clip** (#18) | **106 moves**: Clip 73 (72 pushed 2–6%, 1 locked), Still25 21 (all pushed 5–10%), Push 6, Parallax 6. **Every one is a push-in.** There are 0 pull-outs, 0 motivated pans and 62 centred origins. The push sits on top of footage that already moves. | Every footage and plate shot in P2B–P7. | **Present, film-wide.** The art review names three plates to hold; this doc gives the rule and the kit change. |
| T11 | **Uniform shot length** (#19) | n/a | 232 detected cuts (an undercount: cuts on black are missed). Median 6.7 s, mean 11.1 s, spread from under 2 s (15) to over 60 s (4); no spike. The opening runs fast (mean 3.8 s). | **Absent.** If anything the risk runs the other way: long continuous diagram shots (Section B, 43 s mean). No action. |
| T12 | **No common grain or grade** (#14 / look bible "one grain pass") | Generated clips get grain (`tools/gen/finish_clip.py`, `noise=alls=5`). Stock carries its own grain. Code graphics, about half the film, are perfectly clean. There is no film-wide pass in `tools/edit/assemble_film.sh`. | Hard cuts from grainy stock into clean vector charts (e.g. 35:36 → 35:44, 24:16 → 24:20). | **Present.** It is a look-bible rule that was never built. |
| T13 | **Perfect "UI" highlighter** | Six copies of the highlighter, each a rounded rectangle with uniform alpha swept on `easeInOut` (`lib/paperTable`, `sectionA/PaperPages`, `open/PaperBeat`, `p2a/Papers`, `sectionA/GoodCard`, `p2a/Dec26` via paperTable). | All paper beats (F5): 0:20, 1:36–2:20, 3:04, 9:04, 9:56–10:43, 12:12, 14:00. | **Present.** Small, but the paper beats are the film's "evidence" device, so a mechanical highlighter undercuts them. |

**Clear (nothing to do):** Math.random flicker, drop-shadow filters, glass panels, gradient-clipped text, emoji and icon sets, `linear-gradient(135deg)` titles (the 2 hits are both in the Telehealth phone mock-ups, already in art review fix #17), Recharts/Chart.js styling, glowing brains, and uniform cut rhythm.

---

## 2. Options per tell (2–4 slight tweaks each)

Effort: **S** < 1 h · **M** half a day · **L** a day or more. Risk = the chance it changes something Geoff already approved, or breaks a layout.

### A. Seven-ink minds (T5, T7)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **A1 Print-ink tone** *(prototyped)* | One array in `abstract/Neural.tsx`. The same seven roles and indices, at 15–25% less chroma, and violet `#7A4DFF` moved to cobalt `#5F78C9`. The clusters read as risograph or screen-print ink instead of RGB neon. It propagates to all 38 files. | S | Low: the hues stay distinguishable. The old set is kept as `INKS_NEON`. |
| A2 Cluster subset | Cluster colours cycle through 4 inks (white, lime, mint, cobalt) instead of 6; the labels keep their index colours. | S | Med: fewer lineage colours in Takeoff, where lineages are told apart by ink. |
| A3 Density cap | Lower `nDust` (the 7,000 specks per mind) by 40% in the group shots, so the minds read as shapes, not sparkle. | S | Low–med: the motion stays, but the look is sparser. |
| A4 Riso misregistration | Draw each cluster's dust layer with a 1 px offset per ink, a print artefact. | M | Med: it can read as a chromatic-aberration filter if overdone. |

### B. Neon cyan → steel (T4)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **B1 Token and literals to steel-ice** *(prototyped in P2A)* | `machine_cool_glow` `#8FE3FF` → `#A6CFDD` (S 44% → 25%). Replace the literals `#8FE3FF`→`#A6CFDD`, `#9FE8FF`/`#9FEFFF`→`#B4D6E2`, `#E8FBFF`→`#E6EFF2`, `rgb(143,227,255)`→`166,207,221`. Keep `#3FA7C9` (the house machine colour). | S (sed) | Low: same lightness, so contrast is unchanged. |
| **B2 Drift ink toned** *(prototyped)* | `p2a/kit` `DRIFT` `#00D4FF` → `#3FB2D4`. It still belongs to none of the seven inks, so it keeps its F3 meaning. | S | Low. |
| B3 Ramp rebuild for density fields | `Threads` `LUT_TRAIL` stops halve their chroma (prototyped). The same applies to `p4/Chip` and the `p3a/Science` virtual cell. | S per file | Low. |
| B4 Shift `#3FA7C9` itself to `#4E9BB5` | The whole machine axis gets slightly cooler and greyer. | S | **High**: it touches every machine mark and Geoff's colour axis. Ask first. |

### C. Motion language (T1, T2, T3)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **C1 Four named curves per kit** *(prototyped in `p6/kit`)* | `snap` for stated things (numbers, ticks, markers; 3–5 frames), `settle` for things that land and stay (cubic out, 6–10 frames), `drift` for camera and fields (smoothstep), `twos` for drawings. Then **retire the linear `fade`** in p3b/p4/p5 (one line each: `fade = (s,a,b) => settle(u01(s,a,b))`). | S per kit (plus 1 line for the linear kits) | Low: the timings are unchanged and only the curve shape moves. |
| **C2 There at the cut** *(prototyped)* | A chart's title, axes and frame are present on frame 0 of the shot. Only the data draws. The rule: `Head`/`Axes` drop `o={fade(at, at+0.4)}` when the previous shot is a hard cut. | S per shot | Low. Leave the fade where the shot comes out of a dissolve (Part cards). |
| **C3 Stagger by meaning** *(prototyped once)* | A label is timed by the mark it names, not by a clock or an index. In P6-003a "measured" appears when the pen reaches 1990: `o={snap(u01(head, 1986, 1990))}`. Apply the same to lists keyed to words: they mostly are already. | S per shot | Low. |
| **C4 On twos for drawn builds** *(prototyped)* | Diagram and line *drawing* advances in 2-frame steps (`twos(s)`), so it reads as drawn by hand. Camera, fields and minds stay on ones. Candidates: chart pen draws (P3B, P6, P7), the hairline diagrams (F9: Template, SolarLens, Route), the paper highlighter sweep. | S per shot | Low–med: it looks wrong on camera moves and big pans, so never use it there. |

### D. Grain and halation (T12)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **D1 One luma grain at assembly** *(prototyped)* | `tools/edit/assemble_film.sh` adds `noise=c0s=7:c0f=t+u` to each section's encode. True black stays black (the house rule), so the grain lives in lines, fills, plates and footage. This is the look bible's "one grain pass". | S | Low. YouTube softens it; encode at CRF 17 (the patch does this). Turn finish_clip's own `alls=5` down to 2 so generated clips don't carry double grain. |
| D2 Halation, opt-in | `HALATION=0.35`: a warm bloom from highlights above 78%. It ties the stock and the plates together. | S | **Med**: it warms cool (machine) highlights. Barely visible on the wafer test. Use it per section (footage-heavy P5/P6), not film-wide. |
| D3 Grain in Remotion | A seeded noise canvas in each Part root, on twos. This allows per-shot control. | M | Low, but it costs render time on every frame. D1 is cheaper. |

### E. Text: read once, then recede (T8, T9)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **E1 Receding source line** *(prototyped in `p2a/kit`)* | The kit `Caption` drops to 45% opacity 3.5–4.5 s into the shot (`RECEDE`). The held frame then carries two text tiers instead of four. `hold` opts out. One edit per kit (p2a, p2b, p5, p6, p7, p3b/p4 `Source`, sectionB). | S per kit | Low: the source is still on screen, and the G9 position is untouched. |
| E2 Labels expire after their beat | The same curve on any label the VO has already said (e.g. "people review a small sample"), down to 40% once the next label lands. | S per shot | Low. |
| E3 Size bump alone | **Tested and rejected as a blanket change.** At 20 px the 2-line sources in P2-011 and P2-007b reflow into the "today" label and the "task looks real" label (see the 12 Dec renders, not kept). Raise the size only together with a one-line trim of the source text, shot by shot (dataviz review §3.5). | M | High as a blanket change. |
| E4 Ticks thinned | Three ticks per axis (start, today, end) instead of every 25 years. | S per chart | Low. It overlaps dataviz §3.3; coordinate. |

### F. Hand-made highlighter (T13)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **F1 Chisel-tip stroke** *(prototyped, `lib/handHighlight.tsx`)* | A parallelogram with chisel-cut ends, edges wobbling by 1–2 px, a rise of about 0.2°, a darker overlap where the pen lands and lifts, two faint felt streaks, and a pen ease (fast off, slowing into the stop). Same colour and multiply blend. Seeded, so it is deterministic. Wired into `lib/paperTable`. | S, then S per copy for the other five | Low. |
| F2 Overlap only | Keep the box and add only the darker landing and lift ends. | S | Low; a smaller gain. |
| F3 Underline, not highlight, on the "machine" pages | A hand-drawn ember underline on headlines, keeping the highlighter for body text. | S | Med: it changes the F5 device. |

### G. Camera on stills and clips (T10)
| Option | What changes | Effort | Risk |
|---|---|---|---|
| **G1 Rule: footage gets no added push** *(3 prototyped calls)* | Real video already moves, so `Clip push={0}` is the default. Keep a push only where it is motivated (toward the named detail). That is 72 call sites, done per Part. | S per Part | Low. |
| **G2 Rule: one in three plates held dead** *(prototyped: Pinatubo, Almería ISS)* | `Push k0===k1`, `Still25 push={0} drift={[0,0]}`. Hold the strongest plates; the art review names Almería, Pinatubo and ITER. | S | Low. |
| G3 Vary the direction | The remaining stills alternate a slow pull-out (`k0 1.10 → k1 1.04`) or a lateral pan toward the detail (`dx`), so not everything zooms into the centre. | S per shot | Low. |
| G4 Cut instead of drift | Long plates (> 8 s) become two locked framings of the same plate with a hard cut between them (a wide, then the detail). | M | Low–med: it changes the shot count. |

---

## 3. Prototypes rendered (before/after in `review/visual_tweaks/`)

| File | Tweak | Shot | Notes |
|---|---|---|---|
| `A_print_inks_P2-003_takeoff_crop.png` | A1 + B2 | P2-003 takeoff (about 8:24) | The minds stay vivid but stop buzzing; violet → cobalt is visible in the left cluster. The drift line is still clearly "not an ink". |
| `A_B_P2-007b_leaked_full.png` | A1 + B1 + E1 | P2-007b leaked answer (about 9:08) | The creature's neon tips are toned; the source line has receded. |
| `B_E_steel_cyan_and_receding_source_P2-011_racing.png` | B1 + B3 + E1 | P2-011 labs race (about 9:50) | **The strongest single fix.** The thread field reads as steel or long-exposure instead of a neon HUD. Bloom is cut from 0.7 to 0.28 with a 6 px blur. |
| `F_hand_highlighter_P2-007b_crop.png` | F1 | P2-007b page 34 (full-res crop) | Chisel ends and an uneven edge. The stroke sits 1–2 px high and could be nudged down by 0.06 h. |
| `C_motion_vocab_onTwos_P6-003a_before_after.mp4` | C1–C4 | P6-003a CO₂ history (34:38, the first 4 s) | Before: title and axes fade in from black, and the pen draws on a smoothstep. After: the frame is there at the cut; the pen draws on twos with a settle ease; "measured" lands when the pen passes 1990; "43" snaps. *Note:* `settle` front-loads a long draw. For draws over 3 s use a gentler exponent (`1 - (1-t)^2`). |
| `D_grain_halation_{footage,minds,co2chart,wafer-overlay}_before_after.mp4`, `…wafer-overlay_crop2x.png` | D1 + D2 | 35:36 footage, 8:36 minds, 34:46 chart, 27:56 wafer + "4,500×" | Made with ffmpeg on the 0424 film (no re-render). Grain is clearly visible on footage and lines. On a true-black chart it shows only in the strokes (intended). Halation at 0.35 is subtle. |

**Not rendered, but in the diff:** G1/G2 (three call edits) and the grain pass in `assemble_film.sh`. These are trivial or use ffmpeg directly. Renders used: 2 bundles × 2 entries, 7 stills, 2 clips of 96 frames at 0.5 scale.

**Not prototyped:** A2–A4, B4, D3, E2–E4, F2–F3, G3–G4.

---

## 4. Family review: less complexity, less on-screen text

The family's note matches T9. The film's frames typically stack 10–14 text items. The cheapest cut takes **time** away from text rather than deleting it, so nothing Geoff approved is lost:

1. **Receding source line** (E1): every kit, one edit each. The held frame loses its two smallest tiers.
2. **Expiring labels** (E2): once the VO has said a label and the next beat lands, the label drops to 40%. It works best in the dense builds: Testing (13:28), drug trials (19:16), the dividend (15:40), Handover (11:32).
3. **Subtitle line only when the VO doesn't say it.** About a third of the `Head sub=` lines restate the title or the narration (e.g. "one thread = one simulated future…" while the VO explains it). Drop the sub on those shots, or recede it with the source.
4. **One idea per frame in the four densest shots.** Handover (11:32), drug trials (19:16–19:48), Telehealth (21:24–21:32) and Testing panels (13:28–13:56) each hold 2–4 panels at once. Hold each panel alone for its beat, then reveal the comparison. This changes the timing, not the design.
5. **Reduce sparkle.** A3 (40% less dust per mind) and the bloom cut (B3) lower the visual noise in about 15 shots without changing a single composition.
6. **Don't bump the type size wholesale** (E3, tested). Fewer words first, then larger text, per the dataviz review §3.5.

## 5. Family review: plain charts (bars and up-and-to-the-right curves)

The plain ones on the sheets:
- **Curves:** CO₂ 34:40, temperature 34:48, life expectancy 23:52, deaths averted 23:40, solar fleet 26:12, Alaska dividend 16:08.
- **Bars:** robots at work 7:04, mice 24:20, larger gains 24:36, seawater 32:12, breaks ground 29:40.

Correctness fixes for several of these are in dataviz review §2 and §4 (#6 deaths averted, #9 CO₂, #13, solar single hue). The following make them *more effective* inside the house style:

1. **End on the number, big** (the CO₂ "43" pattern). Every rising curve ends with its endpoint value at 56–64 px in narrator type, *snapped* on the word. Today several end on a 20–22 px mono label (life expectancy "73.2 · 2023", solar "passed 3 TW").
2. **Give the curve a yardstick it can beat.** One hairline reference the viewer already knows:
   - "all of Germany's electricity" across the solar fleet;
   - "the year you were born" on CO₂;
   - "1950" on life expectancy.

   The curve crossing the hairline is the moment (C3: the label lands when the pen crosses).
3. **Use the house zoom-out as the reveal** (linear axes, the decisions rule). Start the axis so that the last decade runs off the top, hold, then zoom out on the key word. This is already done in Section A's cubes; it fits CO₂, solar and compute.
4. **Show the change, not the series.** For "up and to the right" lines whose argument is a ratio, end on a bracket between the start and end values with the multiple ("×7 since 1950"). For bars, highlight the one bar the VO names and grey the rest (dataviz skill: "highlight one, grey the rest"). Robots at work and seawater are the clearest cases.
5. **Bars as units where the unit matters.** The film's own idiom of cubes and discs (1 cube = 1 trillion hours; 1 disc = 1 TW) beats plain bars for counts of things. Mice weeks, seawater cents and "years to permit" (29:40) could be rows of small unit squares in the same ink, drawn on twos (C4).
6. **Draw it like a hand.** C1–C4 on every chart: frame at the cut, pen on twos, labels timed by the pen. That is the difference between "animated PowerPoint" and a drawn argument, for zero design change.

---

## 6. Recommended package, and order

**Film-wide (do in this order; each step is independent and can be reverted alone):**

| Step | Change | Where | Effort | Approval |
|---|---|---|---|---|
| 1 | **D1 grain at assembly** (FILM_GRAIN on by default, strength 7, CRF 17). Set `finish_clip.py` `alls=5` → `alls=2`. | `tools/edit/assemble_film.sh` (patch), `tools/gen/finish_clip.py:13` | S | none (look bible rule) |
| 2 | **B1 steel-ice token and literals** + **B3 bloom 0.7 → 0.28** | `theme/tokens.json`; sed over `motion/src` (below); `p2a/Threads.tsx`, `p4/Chip.tsx`, `p3a/Science.tsx` blur/alpha | S | none (stays inside "cool = machine") |
| 3 | **A1 print-ink INKS** | `abstract/Neural.tsx` (one array) | S | Geoff glance: the minds are an approved look C |
| 4 | **C1 motion vocabulary + linear `fade` retired** | add `settle/drift/twos/useT2` to every Part kit (copy from `p6/kit`); in `p3b/kit.tsx:12`, `p4/kit.tsx:19`, `p5/kit.tsx:18` make `fade = (s,a,b) => settle(u01(s,a,b))` | S | none |
| 5 | **E1 receding source line** | each kit's `Caption`/`Source`: wrap opacity in `RECEDE(useCurrentFrame()/FPS)` (copy from `p2a/kit`) | S | Geoff OK (G9 source lines were his call; the position is unchanged) |
| 6 | **F1 hand highlighter** in all six copies | replace the rounded `div` with `<HandHighlight>` in `lib/paperTable` (done), `sectionA/PaperPages:13-16`, `open/PaperBeat:23-26`, `p2a/Papers:22-25`, `sectionA/GoodCard:41` (CSS background → component) | S each | none |

**Per shot (after the film-wide steps):**
- **C2 + C3 + C4** on chart openings and draws: start with the P6/P7 CO₂ and temperature charts, life expectancy, solar fleet, METR and the F9 hairline diagrams (about 25 shots, about 10 min each).
- **G1** `push={0}` on Clip calls (72 sites; skip the few with a motivated origin). **G2** one in three plates held dead (the art review's three first). **G3** pull-outs and pans on the rest.
- **E2** expiring labels on the four densest builds (§4).
- **§5 chart moves** on the plain charts, coordinated with dataviz review items #6, #9 and #13.

**Exact code for each change.** The prototype diff is at `review/visual_tweaks/prototype.diff` and applies with `cd /home/user/Dawn && patch -p1 < review/visual_tweaks/prototype.diff`, once the current renders are done. It contains:
- `abstract/Neural.tsx`: INKS → print inks (`INKS_NEON` kept).
- `theme/tokens.json`: `machine_cool_glow` → `#A6CFDD`.
- `p2a/*.tsx`: the neon literals toned (sed below); `kit.tsx` DRIFT `#3FB2D4` and the `RECEDE` Caption; `Threads.tsx` steel `LUT_TRAIL` and bloom 6 px / 0.28.
- `lib/handHighlight.tsx` (new) and `lib/paperTable.tsx` wiring.
- `p6/kit.tsx`: `settle`, `drift`, `twos`, `useT2`. `p6/Charts.tsx` Emissions history: Head and axes at the cut, pen on twos with settle, labels snap/settle, "measured" timed by the pen.
- `p6/Footage.tsx` Pinatubo held; `p5/Footage.tsx` Almería ISS held; `p4/shots.tsx` ITER `push={0}`.
- `tools/edit/assemble_film.sh`: grain (and opt-in halation) at assembly.

**The film-wide sed for step 2** (run in `motion/src`; the patch applies it to `p2a` only):
```
sed -i -E "s/#8FE3FF/#A6CFDD/gI; s/#9FE8FF/#B4D6E2/gI; s/#9FEFFF/#B4D6E2/gI; s/#7FE3FF/#A6CFDD/gI; s/#E8FBFF/#E6EFF2/gI; \
  s/143, ?227, ?255/166,207,221/g; s/159, ?232, ?255/180,214,226/g; s/0, ?212, ?255/63,178,212/g; s/#00D4FF/#3FB2D4/gI" $(grep -rlE "8FE3FF|9FE8FF|9FEFFF|7FE3FF|E8FBFF|00D4FF|143, ?227, ?255|159, ?232, ?255|0, ?212, ?255" --include=*.ts* .)
```
After the sed, glance at `p4/Chip` (28:12–28:39), `p3a/Science` (19:08) and `p7/Watch` (39:18). They also use `'lighter'` additive blends, so lower those blends' alpha by about 40% there.

**What not to do:**
- Don't remove the seven-ink minds, the SimTag, the Part-card heat limb or the paper beats. They are approved identity.
- Don't apply on-twos to camera moves.
- Don't bump text sizes without trimming the text first.
- Don't turn halation on film-wide without a look at the cool-line shots.

**Re-render cost.** Steps 2–6 touch P1–P7 source, so the next scheduled re-render of each Part picks them up. Step 1 needs only a re-assembly (ffmpeg, about 15 min on 4 cores).
