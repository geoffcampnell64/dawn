# Plan: generated satellite view of a huge special economic zone (N56, P5-004)
Status 11 Dec: **plan only, nothing generated.** G6 bans Seedream (its stills look AI-made), so this shot waits for a different,
truly photoreal model, picked by Geoff. Interim on screen now: the real Jebel Ali photo from the ISS (below).

## Where it plays
L105, P5-004, Part Five 24.80-36.00 s: "Countries that want the gains early set up **special** (26.97) economic zones, usually at
deepwater **ports** (29.37), where the rules are settled in advance, approvals take **weeks** (32.81) and the zone brings its own
**power** (34.97)." Next shot (36.00): "What those zones build first is more factories" (a factory hall going up).

## Interim (built): a real zone, real geography
`motion/public/p5/jebelali.jpg` = NASA iss073e0247372 (10 Jun 2025, public domain), a 16:9 crop of Jebel Ali port and Jebel Ali
Free Zone, Dubai; slow push into the zone, two place pins (port, free zone), the three phrase labels. Credit in the description only.
Tanger Med (Commons `PortofTangerMed1.jpg`, Adam Cli, CC BY-SA 4.0) is still queued: Commons answered 429 again today.

## Reality brief (send to Geoff before any generation)
1. Operation and place: a port-side free zone built in a few years, on the model of Jebel Ali (Dubai), Tanger Med (Morocco: port
   + four free zones, Tanger Automotive City 720 ha, ~30 km inland) and Lingang (Shanghai: Giga Shanghai, 168 working days from
   permits to power).
2. Equipment: deepwater berths with ship-to-shore gantry cranes (a 300 m ship spans ~4 crane spacings); a rectilinear grid of
   identical portal-frame halls with white or solar-covered roofs; the newest row bare steel frames with crawler cranes; a
   substation, a solar field, a battery yard, an HV line leaving the zone; truck yards and rail sidings.
3. People: none visible at satellite scale.
4. Only port, factory, power, road and rail elements; no skyline, no curved or sculpted buildings, no text on roofs.
5. Real references: the Jebel Ali ISS photo (in hand, PD), `PortofTangerMed1.jpg` (CC BY-SA, queued), Landsat/Sentinel-2 tiles of
   Jebel Ali or Lingang (NASA Earth Observatory search, PD) for colour and scale; inspo crops DC2, DC3 (refs/sheets).

## Prompt (plan version; nadir satellite view, replaces the FC09 600 m oblique of docs/future_refs_earth.md §7)
`a satellite image looking straight down at a vast new special economic zone beside a deepwater port, about 8 km across: along the
coast a long straight quay with berthed container ships and rows of ship-to-shore gantry cranes, the harbour basins dark blue;
inland a precise rectilinear grid of several hundred large identical factory halls with white and solar-panelled roofs, wide straight
roads and truck yards between the blocks, the outermost blocks still bare steel frames and cleared sand; at the edge a large solar
field, a battery yard and a high-voltage substation with a transmission line leaving across the desert; dry desert all around,
morning light from the east, short shadows, true colour, slight atmospheric haze, the look of a Landsat or Sentinel-2 true-colour
scene at 10 m per pixel, documentary realism`
- Content ref: the Jebel Ali ISS crop (scale, colour, haze, how halls and roads read from orbit). Style refs: DC2 + DC3 crops.
- Negative cues: city skyline, high-rises, curved or irregular buildings, lens flare, tilt-shift, toy-like depth of field, ships out
  of scale with cranes, text or logos on roofs, perfect CG symmetry, oversaturated colour.
- In code afterwards (never left to the model): place pins and labels; a slow push; optionally the satellite's own grid of halls
  filling in over 4 s (the zone being built), as an overlay drawn in code.

## Model and cost
- **Not Seedream** (G6). Needed: a photoreal model that takes a content reference image. Per CLAUDE.md the default still is
  Flux 3.1 ($0.03); Geoff to confirm the model before the first call. One still, max 2 retries, cap $0.10. Still first, then STOP for
  Geoff's yes; no video (motion is the code push).
- Log in `ledger/generations.csv` as P5-004 / FC09.

## Decision needed from Geoff
1. Keep the real Jebel Ali photo (honest, real geography) or replace it with the generated future zone once a model is chosen?
2. Which photoreal model replaces Seedream for this and the other future stills?
