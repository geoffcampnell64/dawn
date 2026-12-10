# A15 "one AI researcher vs a person's week": design (10 Dec)

The recorded VO is "…never stops. That comes to roughly forty times a person's working week." (not the brief's "so each copy…"). Frame 0 = L11 6.94 s ("Once") = Section A 103.695 s. 11.32 s, ending on "Now".

## The picture
On true black, in two equal halves:
- **Left, a person (ember).** A pace dial (R 170, at 400,520) with an ember-gradient face and a warm-white hand, and an ember output column (x 660–740).
- **Right, the AI (ink).** The same dial at 1160,520, with a black face, a live MINDS mind inside and an INKS[1] lime hand, and an ink-web output column (x 1420–1500).
- **Hand = pace.** At ×1 the hand turns once every 4.8 s.
- **Outer week ring = shared calendar time.** Mon 09:00 sits at 12 o'clock, with 7 day ticks. The person's ring fills ember only from 9 to 17 on weekdays; the AI's ring fills solid.
- **One shared digital clock** at the top centre (mono 40 px, "Mon 09:00"). Only it time-lapses.
- **Output = hours of a top researcher's work** (pages would overclaim; A11 times tasks the same way). One shared **linear** axis zooms out in snapped steps. Hairlines every 40 h make the AI column read in person-weeks.

## Beat table (shot s; L11 s in brackets)
| t | word | on screen |
|---|---|---|
| 0.00 (6.94) | "Once" | Both hands sweep **in sync** at ×1. The mind is calm. Columns rise from 0 on a 0–4 h scale. |
| 1.84 (8.78) | "as well as the best people" | Labels appear: "one of the best researchers · ×1" and "AI researcher · ×1". Columns are equal at 0.3 h. |
| 4.32 (11.26) | "10" | The AI's pace ramps from ×1 to ×10 over 0.68 s (snap), and its label counts up. The hand and the mind accelerate together. |
| 5.00 (11.94) | "faster" | **Zoom 1**, 4 h → 40 h (0.25 s). AI 4.8 h, person 1.0 h. |
| 5.60 (12.54) | "than they do" | Clock time-lapses 10:30 → 17:00 ("the week, sped up"). At 5.95 the AI column punches out of frame; readout pins at top ("↑ 43 h"). |
| 6.34 (13.28) | "never" | Mon 17:00: the **person's hand stops** and the disc dims; label "9 to 5, Mon–Fri". **Zoom 2**, 40 → 400 h. Person 8 h, AI 75 h. |
| 6.66 (13.60) | "stops" | AI label "24/7". The week fast-forwards. |
| 6.66–8.00 | pause | Tue–Fri: four ember arcs light on the person's ring; their hand clicks ~17° a day and halts at night. The AI ring sweeps solid; its column exits again at 7.05 (400 h). |
| 7.74 (14.68) | "That" | **Zoom 3**, 400 → 1,800 h. AI 907 h. |
| 8.00–8.46 | "roughly" | Weekend: the person stays at 40 h while the AI goes from 1,040 to 1,675 h. |
| **8.46 (15.40)** | **"forty"** | The clock lands on Mon 09:00. **AI 1,675 h · ≈42 working weeks**; **person 40 h · one working week**. |
| 8.94–10.22 | "times a person's working" | Bracket: person's 14 px column = the AI's bottom 40 h block. A bold ink relay climbs block by block, counter 1 → 42. |
| 10.22 (17.16) | "week" | "≈42" lands, and the equation fades in: **10 × 168 h ÷ 40 h ≈ 42**. |
| 10.56–11.32 | hold | The payoff holds 2.86 s after "forty", with the AI still running at ×10. Cut on "Now". |

Calendar knots: 0 → Mon 09:00, 4.32 → 09:30, 5.60 → 10:30, 6.34 → 17:00, 6.66 → 18:00, 8.46 → next Mon 09:00 (each weekday window 0.22 s; nights share the rest). Integrated: person 40 h, AI 1,674.5 h = 41.9 weeks (first half-hour at ×1).

## Numbers and sources
| On screen | Source |
|---|---|
| 40 h | L11 "a person's working week", taken as a standard full-time week. **Flag:** L3 uses ~44 h (ILO), which gives ≈38×, still "roughly forty". Top researchers often work more than 40 h. |
| ×10 | Script L11. It is unsourced (docs/plan_chart_audit.md), so it is labelled an assumption. |
| 24/7, 168 h | 24 × 7. Assumes no downtime. |
| 1,675 h, ≈42 | The integral of what is shown. The steady rate is 10 × 168 ÷ 40 = 42. |
| Clock times | An illustrative time-lapse. |

Caption: "assumptions from the script: 10× the best people's speed, 24/7 · 40 h = standard week · output in hours of a top researcher's work · first half-hour at ×1 · linear axis".

## Motion and colour
- **Lockstep.** One integral, Φ(t) = ∫pace, drives both the AI hand (θ = 2π·0.21·Φ) and the mind (τ = 6 + 0.45·Φ), so they can't drift apart. This uses the p2b/Gate.tsx `tau()` time-warp.
- **Mind tempo:** epochs every 1–3 s at ×1, every 2–7 frames at ×10.
- **Hands show pace, not hours:** hour hands would spin 40+ turns/s in the fast-forward and appear to run backwards. A ×10 pace hand moves 31° a frame. Above ×3, two trailing hands at 40%/15% (no blur).
- **Zooms** hold, then snap, only ever outward and on words, with ticks cross-fading as in ChartMetr. Counters only rise.
- **Colour:** true black, no glow; ember = person, INKS = machine; labels ≥ 24 px.

## Continuity
- **In:** cut on the sentence boundary from the A14 wafer to dials already turning (mind starts at τ = 6, fully formed).
- **Out:** cut on "Now" to the A16 hall (a new idea); the ×10 hand carries motion into its dolly. Nothing reverses or returns.

## Build spec
- **Where:** replace the body of `ChartWeeks` in motion/src/sectionA/Charts.tsx and keep the export name, so `'A15-weeks'` and timeline.json stay as they are.
- **Canvas 2D, no three.js.** Reuse:
  - `buildMind(seed, 620, 1200, 60, true)` and `drawMind` (abstract/Neural.tsx), at R≈175, clipped to the dial.
  - `makeWeb`/`drawWeb`/`drawEmber`/`useCanvas` (Charts.tsx).
  - `K`/`Svg`/`Tag`/`Title` (ChartKit) and `snap`.
- **Everything is a pure function of t** (Remotion renders frames out of order):
  - `cal(t)`: piecewise-linear over the knots.
  - `paceP` = 1 during a work window, else 0.
  - `paceAI` = 1 + 9·snap((t − 4.32)/0.68).
  - Φ and the column totals W are precomputed once in `useMemo` at 1/240 s.
  - `yMax` steps 4 → 40 → 400 → 1,800 at 5.00 / 6.34 / 7.74.
- **Cost:** 272 frames, ≈0.3 s/frame/worker → ~1 min on CPU at concurrency 4. No spend.

## Runner-up: "the week ribbon"
A linear Mon→Mon axis with one playhead: the person's lane fills ember 9–17 on weekdays at height 1; the AI's ink band is 10× taller and unbroken; on "forty" both areas are cut into 40 h blocks, 1 vs 42. Most honest (area = work), best at nights, but it has no accelerating clock (Geoff's ask), the mind becomes texture, the ending is "more squares", and viewers must read area as a total. Its week ring survives.

**Iterations:** v1 (hours dials, page stacks) failed on backwards strobing, a dishonest unit and no zoom; v2 (pace dials + week strips) had too many elements; v3 folds the strips into the dial rings.
