# A17-A19 singularity loop: "The climb" (design)

**v03 (frames every 0.5 s, 1:58-2:30):**
- For 12 s one mind sits beside a small chart that barely moves (18 px type). The ring and the chart never touch.
- The y axis jumps at 15.4, 17.5 and 21.9 s, and each jump crushes the curve into the floor, so the growth reads as a restart.

## Process
- **Concept 1, "Altimeter":** a full-frame chart with no ring, a constant-rate pull-back and minds as dots on the curve.
  - *Geoff:* a constant zoom makes a self-similar curve, so the growth looks steady. The loop is lost.
  - *Viewer:* "is everything sinking?"
- **Concept 2, "Vortex"** (Runner-up): *Geoff:* the radius can't be read and time is hidden; it's a cliché. *Viewer:* "beautiful, but what grew?"
- **Revision (pick 1, take 2's loop):** the camera rate is locked to the generations, so it accelerates. The ring rides the curve's head (one lap = one generation), and minds are born there and fall away like exhaust. The camera stops early, so the last doublings rocket up a static frame.
- **Critique 2:**
  - *Geoff:* "×524,288" is false precision, so values are rounded. An unnumbered band dodges the question, so the limit is drawn at the low end of the estimates and the hatch above it is marked unknown. Type was 18 px, now ≥28 px.
  - *Viewer:* "what's the ring?" One tag explains it. At most 8 minds are drawn.

## The picture
One full-frame linear chart on true black. x: time since the loop starts (0-3 months, fixed). y: effective computing power of the same chips (× start; "× today" was wrong, the loop is undated). A 1-2-5 gridline ladder streams down faster and faster.

## Beats
Times: L13 seconds (`vo/P1/words.json`) and Section A (L13 = 118.755, `sectionA/timeline.json`).

| L13 | Sec A | Word | On screen |
|---|---|---|---|
| 0.00 | 1:58.76 | "Each" | Cut from the A16 hall. Generation 1 is already up: a large mind (R 260), its searches flooding. |
| 0.16-5.62 | 1:58.92 | "generation… find" | The y axis and title draw, then the x axis (1 s each). |
| 6.26 | 2:05.02 | "Say" | The mind snaps to the origin (×1 at 40%, yMax 2.5, R 110). The ring forms and the comet starts: "one lap = one generation's work". |
| 7.54 | 2:06.30 | "month" | "generation 1 · 1 month" |
| 9.60 | 2:08.36 | "twice" | Lap done: the head is at (4 weeks, **×2**). Held 2.3 s. |
| 11.86 | 2:10.62 | "successor" | Generation 2 is born at the head, with a relay from generation 1. |
| 12.26-14.32 | 2:11.02 | "finds… weeks" | **The pull-back starts and never stops until 22.5.** "2 weeks" on "couple"; **×4** on "weeks". |
| 15.30 | 2:14.06 | "People" | Generation 3. Each lap is now 0.92× the last (0.80 → 0.21 s). |
| 16.10-20.96 | 2:14.86 | "loop… software" | ×8, ×32 on "singularity", ×260, ×4,100. Labels race: 3½ days → 2½ hours → 10 minutes. The curve becomes a wall at 2 months. "same chips" in the y title flashes steel on "hardware" (19.68). |
| 21.40-22.50 | 2:20.16 | "it runs until" | The camera runs ahead, the gridlines streak, and the limit line and hatch slide in from the top to 87% height. |
| 22.19-22.88 | 2:20.94 | — | On the static frame the head rockets from ×66,000 (6%) to 520,000 (46%). Last label: "9 seconds". |
| 23.30 | 2:22.06 | "limits" | **Slam.** The curve bends to 0.99 of the limit and stops dead in 4 frames. The ring flattens on the line, the comet slows to a lap every 1.8 s, and the minds drop to 1×. |
| 23.30-27.14 | 2:22.06 | "chips… held back by the" | **Held 3.8 s:** the whole curve, flat then wall then knee. The head creeps right along the limit. Label: "limit of what these chips can do: unknown / drawn at ×1 million, the low end of published estimates". |
| 27.14 | 2:25.90 | "physical" | Hard cut to the A20 towers (as in v03). |

## Numbers (sources)
- **Halving:** the narration's month → couple of weeks. Generation k takes 28 days/2^k, so the labels run 1 month … 9 s.
- **Curve:** v03's `wOf`, w = 8(1−1/v) + 0.6(−ln(1−u)−u), u = v/C, C = 10⁶. Values are rounded to 2 significant figures.
- **Limit ×1 million:** the low end of Forethought's 6-16 orders of magnitude, via sectionA_v2_plan.md. **Verify on the page before lock.**
- **Flag:** halving is the fast end of the research range.
- **Caption** (28 px, 2 lines): "Illustrative model, not a forecast: each improvement takes half as long as the last (the fast end of estimates). Where the limit lies is unknown. After Forethought (Eth & Davidson 2025), Epoch."
- **Dashes:** all dashed (nothing measured); no today marker (undated).

## Motion and colour
- **Minds:** a shared clock follows the generation rate (1× → 4× cap), so the searches snap faster in sync, then drop to 1× at the slam. Hairline links form and break.
- **Ring:** snaps to each newborn in 4 frames. The comet's trail grows with speed until it blurs into a ring.
- **Colours:** #000 black; INKS on minds; comet INKS[6]; curve lime INKS[1] on a black keyline.
- **Limit:** steel (neutral). The head is the only pure white (the one hard light). No glow; no ember (no people).

## Continuity
- **In:** cut from the real hall; frame 0 is alive. **Inside:** one shot; x is fixed and yMax only grows, so nothing jumps or reverses.
- **Out:** cut on "physical"; the steel limit hands over to the towers' grey concrete. The planned fab bay isn't in public/.

## Build spec
Rewrite `motion/src/sectionA/FeedbackLoop.tsx` in place: A17-loop, 651 frames, Canvas 2D (no three.js), with text in ChartKit `Svg`/`Tag`.
1. **Reuse:** `buildMind`/`drawMind`/`INKS` (Neural.tsx), the Minds.tsx links, and v03's `hash`/`snap`, comet trail, `theta` precompute and `wOf`.
2. **Landings (×2^j):** 9.60, 14.32, 16.10, 16.84, 17.51, 18.14, 18.71, 19.24, 19.72, 20.17, 20.58, 20.96, 21.30, 21.62, 21.92, 22.19, 22.44, 22.67, 22.88.
3. **Head:** log2 v (k) is linear within each lap, then u = 0.524 → 0.99 over 22.88-23.30 (4-frame stop). Tabulate per frame; smooth 0.3 s.
4. **Camera:** log2 yMax = max(log2 2.5, k + log2 1.25) until 21.40. Then a cubic Hermite to log2 1.15e6 at 22.50, with the start slope matched and an end slope of 0.
5. **Comet:** θ = 2π·k. After 23.30, add a lap every 1.8 s.
6. **Minds and gridlines:** each mind is R 110·√(h/0.8), where h is its height. Draw the newest 8; older ones become 4 px squares. Gridline labels fade in at heights 0.08-0.16.
7. **CPU:** ~0.3 s a frame: 1-2 min at concurrency 4 (idle), ~4 min (busy). Test stills at 6, 14, 20, 22.6 and 24 s.

## Runner-up
**Vortex.** The loop itself is the chart: a spiral whose radius is effective compute on a linear scale. Each lap is one generation, twice as wide and half as long as the last. The camera pulls back without a break (Powers of Ten), so old laps shrink into the core, until the spiral fills a square die outline and stops.
It is more vivid, but time is invisible, a radius can't be read, and it looks like a hyperspace cliché, so it fails Geoff's chart rules.
