# Light Foley library, P3A-P7 (spotting_P3P7.csv)

ElevenLabs Sound Effects, one take each, reused across placements. Prompts describe the sound only (no music, no voices). Generic names where Part One/Two will need the same sound (paper_slide, highlighter, chart_draw, air_whoosh_soft, card_in, card_out), so the libraries merge. Nothing generated yet.

| sound_id | used for | ElevenLabs prompt | dur s | uses |
|---|---|---|---|---|
| cube_land | Cubes and blocks landing | A single small solid block set down onto a hard felt-covered table, a soft deep thud with a short woody knock, close and clean, no reverb. | 1.0 | 6 |
| cube_cascade | Many cubes / halls / dies settling in a run | Dozens of small wooden blocks set down one after another in quick succession on a felt table, soft muted knocks accelerating then thinning out, close, dry. | 3.0 | 7 |
| paper_slide | Paper or a card slid onto the table; maps giving way to paper | A single sheet of heavy paper slid across a wooden desk and coming to rest, soft papery hiss, close and intimate. | 1.5 | 12 |
| paper_riffle | Pages streaming, year-pages folding | A thick stack of paper pages riffled quickly under a thumb, a soft rapid flutter, close and dry. | 1.5 | 3 |
| highlighter | Rows highlighted line by line | A felt highlighter pen drawn firmly across paper in one smooth stroke, soft squeaky felt drag, close. | 1.0 | 2 |
| pen_tick | Check marks, ticks, crosses, markers landing | A quick felt-tip pen tick mark on thick paper, two short strokes, crisp and close, no room. | 0.5 | 29 |
| pen_write | Text writing itself (clauses, letters, statements) | A fountain pen writing a short line of handwriting on thick paper, gentle nib scratches, close and quiet. | 3.0 | 7 |
| chart_draw | Chart lines and traces drawing | A fine pen line drawn slowly and smoothly across paper with a faint airy breath of tone rising under it, soft, organic, no beeps. | 3.0 | 51 |
| bar_rise | Bars and gauges rising | A soft warm low tonal swell rising in pitch over a second and a half, like air through a glass tube, ending gently, no music. | 1.5 | 12 |
| swell_low | Fields lighting, colour changes, heat building, waves | A deep soft low swell of warm air and faint glassy resonance rising and fading, very gentle, no melody. | 3.0 | 30 |
| counter_tick | Counters and tallies running | A small mechanical tally counter clicking rapidly then slowing to a stop, soft dry clicks, close. | 2.5 | 9 |
| dots_flurry | Many dots / points / sites appearing | Dozens of tiny soft glass beads dropped onto felt in a scattered quick flurry, delicate muted plinks, close and dry. | 2.0 | 44 |
| dot_pop | One dot, marker or figure landing | One small soft wooden bead tapped onto a felt surface, a single gentle tonal plink with a tiny warm resonance. | 0.5 | 44 |
| air_whoosh_soft | Push-ins, pull-outs, short camera moves, panels flying | A soft slow air whoosh passing close by, like a sheet of card swung through still air, smooth and gentle, no doppler. | 1.5 | 31 |
| air_whoosh_long | Big zooms (world to city, axis zoom-outs, pull-outs into space) | A long slow deep rush of air building and receding, like wind moving through a large hall, smooth, soft, no music. | 4.0 | 14 |
| card_in | Cards and panels entering | A stiff card slid quickly onto a smooth tabletop and stopping with a soft tap, close and clean. | 0.8 | 31 |
| card_out | Cards and panels leaving | A stiff card lifted and slid away off a smooth tabletop, a short soft swish, close and clean. | 0.8 | 1 |
| scan_sweep | Scans, sweeps, passes, beams | A smooth soft electrical hum sweeping past from left to right with a faint glassy shimmer, gentle and clean, no beeps. | 2.5 | 15 |
| data_shimmer | Many threads or traces appearing, fields changing, mesh activity | A quiet granular shimmer of tiny glassy grains swelling and fading, airy and delicate, no melody. | 3.0 | 20 |
| network_pulse | Pulses running along links and lines | Soft rounded tonal pulses travelling one after another along a taut wire, gentle and organic, low level, no beeps. | 3.0 | 7 |
| stamp | Single stamp | A rubber stamp pressed firmly onto paper on a wooden desk, one soft dull thump with a papery edge, close. | 0.6 | 1 |
| stamp_run | Runs of stamps and seals | A rapid even series of about twelve soft rubber stamp hits on paper on a wooden desk, dull thumps, close and dry. | 2.5 | 3 |
| vial_clink | Glass vials sliding into a row, lifted onto shelves | Small glass vials set down one after another on a steel tray, delicate glass clinks and soft slides, close. | 2.0 | 4 |
| pill_cascade | Pills filling a calendar | A small handful of hard tablets poured into a plastic pill organiser, light rattling clicks, close. | 1.5 | 2 |
| token_stack | Cost tokens landing on stacks | Small plastic tokens dropped onto little stacks on a felt table, soft clicky clatter, close. | 1.5 | 1 |
| bubbling_flow | Liquids in diagrams: coolant, dosing, oxygen bubbles, filling tanks | Gentle water flowing through a narrow tube with small bubbles rising and popping softly, close and calm. | 4.0 | 7 |
| phone_tap | Text typed on a phone | Fingertips tapping lightly on a glass phone screen, a short burst of soft taps, close, no electronic sounds. | 1.5 | 1 |
| grit_crunch | Rock being ground finer, ore turned into a recycled bale | A short crunch of coarse stone grit pressed under a steel tool, dry and gritty, close. | 0.6 | 5 |

28 new sounds, 399 placements.

Existing file reused (no new generation): `burst_ticks_rev` = sfx/burst_tick_v2.mp3 played reversed under the reversed burst (P7 235.67, ends before the coin Foley at 238.6); if reversing a file counts as processing we do not want, use air_whoosh_soft there instead. Uses: 1.

Not in this library (B-roll, sound_id "-" in the CSV, per Geoff 15 Dec: no Foley over real footage, supplied clips or generated stills/clips). A later B-roll pass would need roughly: lab robot servo, cryocooler chuff, mosquito/release puff, HVAC hum, BP cuff pump, gas-turbine roar, robot-arm servo (solar install, humanoid, Dextre, unloading), inverter hum, truck pass/heavy haul, factory line, helicopter, construction/cranes, steelworks/pour, machining, shredder, rocket launch, rover digging, chipper, jet pass, eruption rumble, quarry hauler, whale clicks, market bustle.
