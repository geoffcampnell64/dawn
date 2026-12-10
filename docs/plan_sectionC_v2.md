# Section C v2: L29–L31 opening re-plan (Geoff's notes a–d, 10 Dec)

Plan only. Times: from L29 start (Part One 5:12.0, `vo/P1/words.json`), absolute in brackets. Sources: `docs/sources_C.md`; strip `gen/broll/review_C_new.jpg`.

## What changes
| Note | v02 (watched 0:00–1:00) | v2 |
|---|---|---|
| (a) | Opens on the steel hall | Robots being built → power plant → steel hall |
| (b) | C4 squares only | Spinning arm and humanoid over their cohorts |
| (c) | C5 = SAFFiR (2015, dark, tethered) | Modern humanoid working on a production line (Geoff sourcing, see below) |
| (d) | C6 skyscraper frame | Container terminal |

## Shot order (recommended, A)
| # | Rel (abs) | Narration | Picture | Source |
|---|---|---|---|---|
| C1 | 0.00–6.42 (5:12.0–5:18.4) | "Physical work runs on a slower clock. Every robot has to be built, and so does everything behind it, the" | **Robots being built**: arms or humanoids on their own assembly line; locked or slow push | Geoff-sourced (none licensable found). Interim: Pixabay 141581 (real floor, yellow arms in cells) |
| C2 | 6.42–9.74 (5:18.4–5:21.8) | "motors, gearboxes, batteries and sensors," | Actuator v03, unchanged | CODE |
| C3 | 9.74–12.68 (5:21.8–5:24.7) | "the factories that make them and the power those factories run on." | Power plant at sunset (c03_power) | REAL, in hand |
| C3b | 12.68–15.14 (5:24.7–5:27.2) | "At the end of 2026, more" | **Steel hall** (c01_hall) moved here; 0.4 s dissolve under the chart title | REAL, in hand |
| C4 | 15.14–28.54 (5:27.2–5:40.6) | "…than 5 million industrial robots … Chinese companies." | Unit chart + spinning models (below) | CODE |
| C5 | 28.54–34.75 (5:40.6–5:46.8) | "They matter because they can work anywhere built for people, including the factories that make more robots." | **Modern humanoid on a production line**, locked | Geoff-sourced |
| C6 | 34.75–40.35 (5:46.8–5:52.4) | "For the next few years, those supply chains set the pace, and they take years to expand." | **Container terminal aerial**, slow push; cut on "joints" | Pixabay 23008 (alt 29021) |

Note (a): Geoff's order puts power before the hall, so the hall lands under "At the end of 2026, more", the last real image before the count. C3/C3b are 2.9 and 2.5 s (short for the 8–12 s rule).
**Option B**: move the actuator to C7 ("The joints alone", 40.35) and hold C1 to 9.74 (9.7 s; a line fitting motors and gearboxes says the parts list itself). Geoff's call.

## C4: chart with spinning models (note b)
Timing: squares fill 15.42–16.72 (as now). Arm rises 18.28→19.14 ("nearly … robot arms"), then spins. Humanoid rises 21.42→22.24 ("Humanoids"); its 6 squares land under it on "60" (23.68); China on "Chinese" (27.26). Both spin to the cut.

Layout: grid shrinks to CELL 24 (600×480, x 200–800, y 470–950); humanoid squares x 1300–1444, y 926. Each model floats centred over its cohort, bases level, 30 px above the grid top; a 30% ink hairline drops to the cohort; no ground shadow.

Scale, honestly: the squares are counts, so the models cannot be to their scale. The two models share **one scale, 170 px/m**: arm ~1.5 m in its ready pose (255 px; typical 10–20 kg payload, ~1.4 m reach, the bulk of the stock), humanoid 1.7 m (290 px; Walker S / H1 class). Tags: "one robot arm · ~1.5 m", "one humanoid · ~1.7 m", mono "same scale · one square = 10,000 robots". The contrast does the work: a wall of squares under a familiar machine, a sliver under the newcomer.

Models (three.js primitives, no downloads; rendered per frame like `Actuator.tsx`):
- **Arm**: 6-axis, FANUC/KUKA proportions, no logos: base Ø0.45 m, J1 turret, shoulder housing, 0.75 m lower arm, elbow, 0.65 m upper arm, J4–J6 wrist, flange + plain gripper. Ready pose J2 +20°, J3 −35°, J5 −50°. Matte safety yellow `#E3B30F` (roughness 0.9, metalness 0); motor caps and hose graphite `#2A2C30`.
- **Humanoid**: 1.7 m, generic: rounded-box torso, capsule limbs, graphite joint rings, mitten hands, head with dark visor band. Working pose: knees 8°, elbows 40°, hands at waist. Cool grey `#C9CED6`.
- **Light, camera**: one hard key upper left front (directional 2.2, self-shadowing), ambient 0.12, no rim, glow or reflections. FOV 18°, tilted down 8°. Matte: the spin reads as form, not shine.
- **Spin**: turntable, 1 rev per 16 s, constant; humanoid phase +90°. No joint motion (reads as a demo).
- Yellow breaks "machines in ink" on purpose (Geoff's ask: recognisable outside industry); the only warm hue in C4.

## C5 humanoid (note c)
A 2024–26 humanoid doing a real task on a running line, real factory, ≥6 s clean, ≥1080p, no overlays, no CG/AI, real speed; Chinese-made (UBTech/AgiBot/Unitree) also backs "almost all by Chinese companies". Exact search instructions: `docs/sources_C.md`. Fallback: a second take of the C1 clip; never SAFFiR, never generated.

## C6 bottleneck (note d)
Pixabay 23008 (4K, 20 s): drone push over Kwai Chung terminal, Hong Kong; stacks fill frame, quay cranes over berthed ships. Use 3.0–8.6 s, grade cool and down (daylight). Reads as a pipeline: every box waits its turn at a crane. Alt 29021 (60 s, ground, locked): straddle carrier between full stacks: more queue, less scale.

## Build (when approved)
`RobotsToday.tsx` (layout + two three.js models), `SectionC.tsx` (new order), `sectionBC_broll.py` (c01_build, c06_port).
