# Section C v06: opening cut list (Geoff review 3, r3-c-open / r3-c-order)
VO: L29 (`vo/P1/words.json`, line start 312.026 s on the Part One timeline = Section C frame 0, 24 fps). Code: `motion/src/sectionC/SectionC.tsx`.
Order: steel hall -> factories (yellow robots) -> actuator -> power plant -> C4 robot models (approved, unchanged).

| Shot | Part One time (s) | Section C time (s) | Length (s) | Frames | Words under it |
|---|---|---|---|---|---|
| C1 steel hall (c01_hall) | 312.026 - 314.766 | 0.00 - 2.74 | 2.74 | 0 - 66 | Physical work runs on a slower clock. |
| C3a yellow robot arms assembling (c01_build, Pixabay 141581) | 314.766 - 318.446 | 2.74 - 6.42 | 3.68 | 66 - 154 | Every robot has to be built, and so does everything behind it, |
| C2 actuator (code, three.js) | 318.446 - 323.026 | 6.42 - 11.00 | 4.58 | 154 - 264 | the motors, gearboxes, batteries and sensors, the factories that make them |
| C3b power plant (c03_power; 0.4 s dissolve into C4) | 323.026 - 327.166 | 11.00 - 15.14 | 4.14 | 264 - 363 | and the power those factories run on. At the end of 2026, |
| C4 robots today -> C12 coin | from 327.166 | from 15.14 | unchanged from v05 | 363 - end | "more than 5 million industrial robots ..." |

Notes
- The old opening shot (steel hall, 0.00-6.42 s) is split 43/57 at the start of "Every", the only clean word boundary near the 50% point (3.21 s falls inside "has"). The cut sits on the sentence break after "clock."
- Power plant cuts on "and" (end of "them"), so it lands on "and the power". v05 actually cut it on "them" (the cue `cue('L29','the',3)` matched "them"); fixed.
- Actuator now holds 1.3 s longer (through "the factories that make them"); the encoder label anchor moved to the disc's left rim so "read head" no longer touches the right frame edge (it did in v05 too).
- Stills checked at frames 20, 64, 68, 152, 158, 234, 250, 262, 268, 370. Render job: `render_queue/jobs/85_SECTION-C_v06.sh` -> `renders/P1/SECTION-C_v06.mp4`.
