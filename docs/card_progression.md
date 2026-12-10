# Part cards: one journey from the first card to the last (Geoff, review 3 r3-cards)

"I like each of these, but they should gradually change from the very first one to the last one."
One number per card, **k** (Part Two 0 → Part Seven 1, even steps), drives everything in `cardout/CardExit.tsx` `cardStage()`:
- **The disc rises.** The camera climbs (alt 0.62 → 1.10 Earth radii, log-even) and tilts up off the limb (pitch 52° → 22°), so the top of the disc climbs the frame in even ~100 px steps: a sliver of limb at Part Two, most of the planet at Part Seven.
- **The hour.** The sun moves from just behind the limb (144° from the camera's ground point: first light) to late morning (64°). Under full heat it is unseen; each cool-down exit reveals a later hour of the same dawn.
Each card keeps its own face (lat, lon, heading, decl), its type and its exit timing. The heat palette and the cool-down are unchanged.

| Card | Line | k | Disc top (px from top, 1080) | Sun from camera | What changes |
|---|---|---|---|---|---|
| P2 The Takeoff and the Pact | L37 | 0.0 | 856 | 144° | Start state, unchanged: limb sliver; exit to first light behind the limb |
| P3 The Mind | L63 | 0.2 | 757 | 128° | A little more disc; exit shows a thin lit band on the limb |
| P4 The Engine | L89 | 0.4 | 660 | 112° | Disc a third up; exit: sunrise across the Sahara, terminator mid-disc |
| P5 The Hands | L103 | 0.6 | 564 | 96° | Disc half up; exit: full morning over the Mediterranean |
| P6 The Home | L121 | 0.8 | 467 | 80° | Card starts higher; the pull-back to the measured GISTEMP globe runs on from there |
| P7 The Ending | (L135) | 1.0 | 369 | 64° | End state, unchanged: most of the disc, late morning |

Renders: P2A v02 and P7 v01 already match (k = 0 and 1 are their approved numbers). New: P3A v04, P4 v02, P5 v03, P6 v03 (jobs 81-84).
Stills: `renders/check/card_progression/` (sheet_hold.jpg = the cards at 2.5 s; sheet_exit.jpg = each exit mid cool-down).
