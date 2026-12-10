# Design: B6-B7 "a country of geniuses" (L23, new take) · "The hall fills"

L23 v2 runs 17.44 s; L25 starts at +17.64, so it fits. Times are seconds into L23.

**v03 (0:45-1:05):** a dim corridor, mostly black, hard-cuts to a flat box of 40 minds. The building and the minds are never linked, 40 reads as a team rather than a country, and the "start to finish" tag lands on the minds.

## Four options

**1 · The hall fills.** The approved hall still (P1-A16_dc_hall_v3, the A16 "copies" image) is traced in steel hairlines, then the photo fades. LEDs bloom into minds that pack the aisles until the walls bow; on "That changes" the walls give. *Frames:* photo → wire hall → packed aisles → open wall.

**2 · Wire town.** The campus aerial (a14) is traced into 30 wire buildings that read as a town. Minds light the blocks, then relays run down the roads to the horizon. *Frames:* campus → wire town → lit blocks → roads.

**3 · Census.** A wire corridor. An ember block of 340 marks (the US, one per million people) beside ink minds that match it, then overflow. *Frames:* wire aisle → two blocks → overflow.

**4 · Membrane.** One rack cabinet in wire. Minds swell inside like cells (MIA), the lattice stretches, and it bursts in the opening burst's geometry. *Frames:* cabinet → swelling → tear → burst.

## Geoff on each

1. "Right idea; the hall pays off the copies line. But a crowd of blobs isn't a country: what's the number? And don't burst on 'geniuses'; they're inside the labs for a year or two."
2. "Grand, but that clip has run three times already (A14, P2, card-out), and at 800 m the Minds become dots."
3. "Honest but dead, a chart. And it implies machines and people are the same unit."
4. "Beautiful, but where's the data centre? It reads like a cell dividing."

**Pick 1.**

**Revision 1.** Add the count: 1 mark = 1 million engineer-equivalents (the typical run), with a small ember tag naming the country. The walls bow while the count grows and give only on "That changes".
*Geoff:* "Edge-detected wire will look like a Photoshop filter. The next model is lost. After the break it's a mess. And Dario said millions: is 320 million honest?"

**Revision 2 (final).**
- The wire is a solved 3D model of the hall, drawn block by block in stepper snaps.
- All relays converge on one central block, where the next model grows.
- One bold relay exits to a job square, and that square match-cuts into B8.
- The caption says "work, not copies".

*Geoff:* "That's it."

## Final beats (B6+B7 become one continuous shot)

| t | Word | On screen |
|---|---|---|
| 0.00 | "Dario" | Hall still, good light, slow push (zoom about the principal point). LEDs blink in code. Source caption. |
| 4.24 | "country" | Steel-light hairlines (#AFB7C2) draw the 3D model over the photo, nearest block first, one block per 3-4 frames. |
| 5.88-7.04 | "data centre" | The photo dims to true black over 1.2 s. The camera rises until all four walls are in frame. The LEDs bloom into 319 mini-minds. Readout: **≈320 million engineer-equivalents · start of 2027**. Ember tag: "United States: 340 million people". |
| 7.12-9.84 | "first year or two… that country" | The count steps through the quarterly typical-run values 426 → 570 → 755 → 974 (a snap every ~0.55 s). New marks pack the aisles, and the wall segments bow by local density (≤3%). The readout rolls to **≈970 million · start of 2028**. |
| 9.84 | "inside the labs" | "the labs" tag on the box. Relays hop toward the centre block. |
| 11.36-12.9 | "building the next model" | All relays end at the centre. A seven-ink mind ("the next model") grows a step each 1.2 s epoch, held through the VO pause. |
| 12.92 | "That changes" | The far wall's joints snap one by one (4 frames each, staggered 60 ms) and the segments swing out on their hinges. Minds flow into the black beyond. The camera eases back 8%. |
| 13.68-15.84 | "once… professional's job" | Outflow continues and hairlines reach the frame edges. The inside stays full. |
| 16.32-17.00 | "start to finish" | One bold lime relay runs from a mind inside, through the gap, to a small square at lower right, and completes on "finish". The tag sits in clear black. Held. |
| 17.64 | (L25) | Cut. B8's glass speck sits where the square was. |

Every mind stays alive through every hold. No glow.

## "A country", honestly

| Quantity | Value | Source |
|---|---|---|
| AI workforce, start of 2027 | 319 M engineer-equivalents | `eng` series, medoid (typical run), wargame_round4_all_series.js |
| Start of 2028 | 974 M | same |
| The country | United States, 340.1 M (July 2024) | US Census Bureau Vintage 2024 (verify) |
| Dario's scale | "millions of instances" by ~2027 | *Machines of Loving Grace*, 2024 |

- In 2027 the simulation's AI workforce is about one United States. A year later it is about three, more than any country except India and China (UN WPP 2024). That growth is what presses on the walls.
- Engineer-equivalents measure work, not copies. Dario's instances run faster and never stop (L11). Caption: "simulation, typical run · 1 mark = 1 million engineer-equivalents (work, not copies) · layout illustrative".
- **No on-screen inside/outside share.** The labour CSV's machine thinking work is 2.6% of `eng` in 2028 but 322% in 2030, so the two series are not a split. The narration carries "almost all inside the labs".
- **Dependency:** B8's year counter restarts at 2027, which would go backwards after this shot's 2028 readout. Start it at 2028.0.

## Build spec

- **Source:** gen/sectionA/P1-A16_dc_hall_v3_0.png (2560×1440, approved). $0. The sectionA a14/a16 files are 5 s generated clips, and their camera motion can't be solved, so use the still. Real footage was not searched (it would need tracking). Fallback: the b06 corridor with leds.json.
- **Camera solve:**
  - Pick ~10 rack-block corners. Racks are standard 0.6 × 1.2 × 2.0 m.
  - Fit the camera with OpenCV solvePnP and write `sectionB/hall.json` (blocks, trays, walls, camera).
  - The side walls are out of frame: infer them and flag them.
  - Detect the LEDs as in leds.json.
- **Registration:** while the photo shows, the push is a pure zoom, so the wire stays locked. Once the photo has faded, the 3D camera is free.
- **Component:** `Hall.tsx` replaces Corridor + Labs, one Sequence L23→L25 (423 frames). It draws:
  - wall polylines of 12 segments each (bow, then hinge);
  - far marks as buildMind(seed, 12, 16, 40, true);
  - ~24 full minds near the camera;
  - the next model (900/1800).
  Marks are placed by Poisson disc in the aisles. Labels use ChartKit Tag/Caption. L23 cues come from vo/P1v2.
- **CPU:**
  - SECTION-B v03 rendered 3,040 frames in ~23 min (concurrency 3).
  - Estimate for this shot: 1.5-2.5 s per frame per worker, so ~4-6 min wall here, 2-3× on the Windows PC.
  - Run a 2 s test at peak density (t 9-11) first.
