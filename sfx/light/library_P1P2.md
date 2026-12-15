# Light Foley library, P1 (Sections A-C) and P2 (P2A, P2B)

For `sfx/light/spotting_P1P2.csv`. 19 sounds, each generated once with ElevenLabs Sound Effects (one take) and reused; the edit trims, levels and repeats them (no processing that makes new sounds). Prompts describe the sound only: no music, no voices.

| sound_id | duration (s) | uses | prompt | used for |
|---|---|---|---|---|
| tick_soft | 0.5 | 52 | A single soft, dry wooden tick, like a small hardwood peg tapped once onto a felt-covered table, close-miked, very short, clean silence after. | pins, tags, labels, marks landing; pen ticks; readouts landing |
| air_whoosh | 1.5 | 37 | A soft, slow, airy whoosh, like a sheet of heavy card swept gently past a microphone, warm and smooth, fading out naturally with no hiss tail. | camera push-ins, pull-backs and trucks, map moves, swings, cut-outs lifting (its soft start) |
| paper_slide | 1.2 | 31 | A single sheet of thick paper sliding across a wooden desk and settling flat, close-miked, soft friction, quiet room. | pages on the table, paper slips, cards in, pans across papers, charter leaves opening |
| hl_stroke | 0.8 | 30 | One quick stroke of a chisel-tip highlighter pen dragged across a sheet of paper on a desk, felt tip squeak and drag, close-miked, dry. | every highlighter sweep (trim to the sweep length) |
| pulse_low | 1.2 | 28 | A soft, low, round thump-bloom, like a felt mallet gently striking a large wooden marimba bar once in a dry room, warm with a short decay. | model generations, crossings pulsing, minds and hubs appearing, rings closing |
| line_draw | 2.0 | 26 | A soft graphite pencil drawing one long, smooth, continuous line on thick paper, steady and unhurried, close-miked and clean. | chart lines, rulers, brackets, bands and hairlines drawing |
| counter_run | 2.0 | 22 | A run of tiny soft wooden clicks that starts slow and speeds up, like abacus beads flicked along a rod in quick succession, dry and close-miked, ending on one final click. | counters, day cells filling, tries ticking, cohorts doubling, feeds multiplying |
| relay_click | 1.0 | 18 | A short skittering hop of five tiny dry clicks moving from left to right, like small glass beads tapped one after another on a tabletop, delicate and close. | network relays and pulses, wire drawn block by block, clusters reporting |
| shimmer | 2.5 | 13 | A dense, soft granular shimmer, like fine sand poured slowly onto a thin sheet of glass, airy and glittering, swelling in and fading away. | 10,000 runs fanning out, lattice growing over the Earth, colour waves, glyph streams |
| clamp_snap | 0.6 | 12 | A small steel clamp snapping shut: one precise metallic clack with a short dull thud, close-miked in a quiet workshop, no echo. | clamps on branches, boxes locking, links snapping, lamp settling (quiet) |
| cube_settle | 1.5 | 11 | A heavy wooden block set down onto a felt-covered table: a soft, deep, muted thud with a brief woody resonance, close and clean. | cubes completing and landing, bars and squares settling |
| tonal_rise | 2.5 | 11 | A soft rising rush of air through a narrow gap, gently climbing in pitch and then fading, smooth and breathy, a natural sound with no melody. | bars rising, values climbing, axes zooming out, the takeoff heating |
| voxel_pour | 3.0 | 10 | Hundreds of tiny wooden beads pouring in a steady stream onto a wooden tray and settling into place, soft dense pattering, close-miked, gradually slowing to a stop. | voxels and seats filling, cubes building voxel by voxel, squares counting out |
| stamp | 0.5 | 7 | A single rubber stamp pressed firmly onto a sheet of paper on a wooden desk, a crisp papery thump, close-miked and dry. | PASSED, seals, the approvals desk (repeated), patch landing |
| scan_sweep | 1.5 | 6 | A soft electrical sweep as a bar of light passes slowly across a surface: a gentle airy hum with a faint glassy edge, smooth, fading out. | scans, the light across the chip, streams past the measuring line, the cut through the threads |
| voxel_flight | 2.5 | 4 | A flurry of many small wooden blocks tossed through the air with a soft rushing whoosh, then clattering lightly and settling onto a table, close-miked. | the cube split, the leap to 108,000 cubes, squares falling into bars, runs flying home |
| servo | 1.5 | 2 | A small industrial robot arm moving: a smooth electric servo motor whirr rising and falling in pitch, ending on a soft mechanical stop, clean and close-miked. | the code line of KUKA arms (Blender-model render) |
| type_soft | 2.0 | 2 | Soft typing on a quiet mechanical keyboard, a short burst of about twelve muted, even keystrokes, close-miked in a dry room. | rule text typing onto the card |
| pen_sign | 1.2 | 1 | A fountain pen writing a quick signature on thick paper: scratchy nib strokes and one final flick, close-miked and dry. | the two signatures on the Pact |

Total placements: 323 (render only). B-roll rows in the CSV carry sound_id "-" and are not counted.

Notes
- Graphics stay tonal and organic (wood, paper, felt, glass, air); nothing in the library is a UI bleep.
- Under speech, sounds longer than 1 s are set at -10 dB or lower in the CSV; short hits keep their level.
- Nothing is placed in the Foley windows (Section A from 124.5 s, Section C 6.5-11.25 s and from 102.3 s, P2B from 304.667 s).
