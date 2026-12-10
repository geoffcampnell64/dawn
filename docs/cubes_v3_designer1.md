# Cubes v3, designer 1: the clearest chart in 3D

The cubes become a bar chart standing on a ruler. Every bar is one cube deep, so every cube is visible, and the camera makes one move.

## 1. History: keep, as dated bars on a timeline

1800 and 1900 each get their own bar at their true position on a ground ruler. They are no longer stacked into the 2026 block.

- **Flow.** They give a left-to-right read (short bar, short bar, tower), and the same axis then carries the machines.
- **Viewer.** Three points make a trend (A13 note).
- **Information.** The two estimates are flagged three ways: the spoken "rough estimate", an asterisk, and an error whisker (1.0-1.6 and 1.6-2.5).
- **Composition.** Empty sky top-left for the sum; the right third is kept for the machine.
- **Not cut:** S6 would lose its evidence. **Not moved:** that would be a cut-and-return.

**Narration.** Only S3 changes from the current recording, so one pickup is needed.

| # | Text | Words |
|---|---|---|
| L3 | In an ordinary week, most of the world's adults go to work. | 12 |
| S1 | Count that work in hours, and picture each trillion hours as a single cube. | 14 |
| S2 | A rough estimate puts the world's working year in 1800 at a little over one cube. | 16 |
| S3 | **By 1900 it was about two cubes.** | 7 |
| S4 | Today about three point six billion people work, on average a little over forty hours a week. | 17 |
| S5 | Over a year, that comes to nearly eight trillion hours. | 10 |
| S6 | The total has grown because there are more of us. | 10 |
| S7 | About a quarter of it is mainly thinking, the work of teachers, nurses, office workers and managers. | 17 |
| S8 | The rest is physical or done in person, in fields and factories, kitchens and care homes. | 16 |

**Total 119 words, about 42 s at 2.9 w/s** (the recorded L5 runs 37.9 s). Rules check: every sentence is 35 words or fewer with at most 2 numbers, each number is said once, there is no aphorism or "not X but Y", and every sentence ends on a fact.

## 2. Cubes hidden behind cubes: fixed by layout

- **Layout.** Each bar is a 1×1 column, one cube deep, with its front face at z +0.5. Nothing is ever placed in front of that plane.
- **Positions.** The ruler runs at 0.045 units a year: 1800 at x 0, 1900 at x 4.5, 2026 at x 10.17. The glass slot is at x 10.92-11.92.
- **Build order.** New cubes land only on top of their column, and new columns appear only to the right.
- **The split is a stacked bar, in place.** The bottom 1.91 turns ivory and the top 5.83 stays ember. Nothing slides.
- **Glass beside the tower, from the same ground.** A hairline at height 1.91 runs from the ivory/ember boundary across to the glass, so heights compare directly.
- **Section B.** The glass grows from a speck (edge = ∛v) to a full cube, then as a bar (height = v) past 1.91 (*late 2028*) and 7.74, then extends only back and to the right.
- **Camera.** Yaw 14°, pitch 6°, 26° FOV. The long lens keeps bar heights honest.
- **Projection check (1080p, final pose):** tower y 115-832, horizon y 301, x > 1550 empty.

## 3. Dates and timeline

- **Ruler.** The ground line at z +1.0 is the timeline figure.
  - Steel-light, 1.5 px, ticks every 10 and 50 years.
  - It draws forward with the story: 1800→1900 on "By", 1900→2026 on "Today".
  - It ends at a hard "today" end-cap. Simulation years never get ground positions.
- **Date plates** sit under each bar, anchored to its tick.
  - The year is mono with tabular figures, **96 px**, paper colour, rolled in on its spoken word.
  - Below it, at 30 px in steel: "1.0 bn people", "1.6 bn", "8.3 bn".
  - The value sits above each bar top, at 36 px.
- **Machine years.** A 96 px counter in #8FE3FF above the glass, tagged "simulation". In B a linear 1800-2040 strip sits under it, dashed after today, and its cursor crawls the last 6%. That sliver is the point.
- The sky ledger is dropped.

## 4. Motion

- **Camera.** One smoothstep move from L5 5.16 to 17.5: target (0.3, 0.9, 0)→(6.4, 3.0, 0), d 8→27 (exponential).
  - It opens close on the unit cube (about 400 px tall), then trucks right and pulls back as time advances.
  - It then drifts: d +3% and yaw 14→17° over the remaining 25 s.
- **Objects.** Token-ease extrusions with no overshoot; the ruler, years, whiskers and ivory wave all draw on.
- **Light.** The key's azimuth drifts 6° over the shot, so shadows creep.
- **Ink.** Always alive; nothing else wiggles.

## 5. Materials

**Three.js on CPU, achievable now:**
- **Ember ceramic:** #F06A2A, roughness 0.75 with a seeded roughness map, the existing speckle, ±2% hue per cube.
- **Bevels:** `RoundedBoxGeometry` with radius 0.025, catching the key as highlight lines. The biggest lift.
- **Ivory paper:** albedo capped at about 0.8 so it never clips, roughness 1, fibre map plus bump.
- **Glass:** basic material in machine-cool at 0.10, #8FE3FF edges, a cheap fresnel rim, and live ink clipped to the hull. No glow.
- **One key light:** PCFSoft shadows, contact-shadow quads, a light pool on the #070A11 ground.
- **Tone mapping:** `NeutralToneMapping` in place of ACES, so the ember stays on hue.

**Blender only:** true glass, subsurface ceramic, chipped edges, real ambient occlusion, a sundial sky.

## 6. Beat table (L5 clock; T = L5 + 0.17, or + 1.38 after 23.58)

| L5 s | Word | Picture |
|---|---|---|
| 0.0 | Count | Ruler stub and 1800 footprint drawing |
| 4.24 | cube | The unit cube extrudes at 1800, with the unit leader |
| 5.16 | rough | Camera move starts; method caption |
| 7.60 | eighteen | The **1800** plate appears |
| 9.60 | one | The bar grows to 1.29; "≈ 1.3\*" and its whisker |
| 10.72 | By | The ruler draws to 1900 |
| 10.88-12.84 | nineteen…two | The **1900** plate; the bar rises to 2.14 |
| 14.00 | Today | The ruler reaches the end-cap; the **2026** plate appears |
| 16.00 | billion | The tower starts rising; "3.6 billion workers" |
| 18.84 | forty | "× 41 hours a week"; "× 52 weeks" on *year* |
| 22.00 | eight | Tower lands at 7.74; "≈ 7.7 trillion hours of work a year" |
| 23.6 | — | Hold 1.2 s |
| 25.44 | more | The people lines brighten and are underlined |
| 26.96 | quarter | A bracket marks the bottom 1.91 |
| 28.20 | thinking | The ivory wave climbs; the "thinking work · 1.9 · 25%" label |
| 33.28 | physical | The "physical · 5.8 · 75%" label; "= 1.9 + 5.8" |
| 37.9 | — | Hold 1.4 s |
| L7 Machines | — | Glass speck with ring; **2027 · simulation** |
| L7 gap | — | Cut to A10 |

## 7. Top 3 risks

1. **The estimate bars read as measured.** Covered by voice, asterisks, whiskers and caption.
2. **Too much like a chart for "more motion and material".** A cube is about 90 px wide. Covered by the close opening, bevels and the light drift.
3. **Section B needs a rebuild:** the stacked tower, the glass growth and a camera that pans right.
