# Curves: one language for the film's growth curves (design, 10 Dec)

Geoff: the web under The bend "lags behind the graph and doesn't move enough". Also, three rising curves (the METR chart, the loop that "quickly gets to the limits of the chips", the premise's superintelligence by 2028-29) read as the same claim told three different ways.

## What v06 showed (frames every 0.5 s)
- **The bend (B 0:00-0:45):** for the first 6 s the web is a 40 px seed at today while the line draws to 2029. It fills only on "or 2029", then sits as a sparse strip near the axis, 100-300 px below the line, with a 2 px wobble. In the zoom to 2040 it squashes into blobs on the axis.
- **The climb (A 1:58-2:30):** a lime dashed line (the same ink and dash as the METR trend) climbs to "limit of what these chips can do" in about 2 months.
- **METR (A11):** a lime line. The web sits inside the measured area, scaled with the axis, and ghost dots fill under the dashed part. Geoff liked this one.

## How the three curves relate
They measure three different things, in this order of the argument:

| | Curve | y | x | Status |
|---|---|---|---|---|
| 1 | **Capability**, A11 METR | task length AI finishes (hours to days) | calendar years, 2019-2027 | measured, then trend extrapolation |
| 2 | **The loop**, A17-A19 | what the **same chips** can do (× start) | months after the automated researcher | illustrative model |
| 3 | **Compute**, B1-B5 premise | how many **chips** (H100-equivalents, × today) | calendar years, 2027-2040 | simulation (round 4) |

The chain: (1) capability grows until AI can do a researcher's week-long tasks, the automated researcher of 2027. (2) That researcher improves the software running on a fixed stock of chips, and the gains compound until the limit of those chips. This is how superintelligence can arrive in 2028-29 while the chip count has grown only ×1.6-×3. (3) The simulation then tracks the slow, physical curve: chips grow ×1,450 by 2040 in a typical good run, which keeps raising the limit the loop ran into.

So "×1 million in weeks" (2) and "×5 by 2030" (3) don't contradict each other: one measures software on the same hardware, the other the hardware itself. The picture has to make that clear without any narration.

## Shared visual grammar
1. **Colour = which quantity**, fixed for the whole film (`motion/src/charts/curves.ts`):
   - capability = lime `INKS[1]`
   - loop = mint `INKS[5]`
   - compute = white `INKS[0]`

   No two curves share an ink.
2. **Line style = how we know it** (tokens.json `chart`):
   - solid = measured
   - dashed 12/8 = simulated or extrapolated, starting at the today marker
   - dotted 2/7 = illustrative model
3. **Axis labels name the thing, not "AI" in general:**
   - y labels sit top-left in mono, in the same place on every chart: "task length AI can finish" / "effective computing power of the same chips" / "AI chips, in H100-equivalents".
   - The title subtitle opens with the status word: "measured · trend", "illustrative model", "simulation".
4. **A recurring today marker:**
   - On dated charts it is the same steel hairline, labelled "today · Dec 2026" in mono 19-20 px at the top of the line.
   - The loop has no calendar. Its x origin gets the matching tick labelled "start: an automated AI researcher (2027 in this film's premise)", so it hooks onto the premise's 2027.
5. **One fill: the curve web.** Every machine curve gets the same living ink web, bound to its line (kit `makeCurveWeb`/`drawCurveWeb`):
   - Nodes live in (x value, depth below the line). Depth is biased to the line (d = r^1.8), so the web hugs it and thins toward the axis.
   - Positions are mapped through that frame's scales, so the web rides every zoom.
   - The web is clipped to the area under the line up to the pen, and always reaches the pen.
   - Crest relays run along the line into the pen.
   - Columns thinner than 6 px are left empty, so a zoom-out never smears the web along the axis.
   - The web's clock runs faster while the line climbs, so its activity moves with the growth, and it stays alive in every hold.

## The bend: fixes (implemented, SECTION-B v07)
- **Never lags:** the web fills exactly to the pen on every frame, from a seed at today (the pen dot shows ×1 from frame 0) through 2027, 2028, 2030 and the run to 2040. It retracts with the line on "The simulation".
- **Hugs the line:** the top row of nodes sits 2 px under the dashed line (with a black keyline), and density is highest at the line. It is no longer a strip near the axis.
- **More motion:**
  - drift and snap jumps ×1.8
  - three relays per epoch (was one)
  - two crest relays riding along the line into the pen
  - epochs of 0.6 s, with a tempo of 1.25 in holds rising to 3.6 in the 2030→2040 climb, integrated per frame so it never jumps
- **Which curve:** the y axis now reads "AI chips, in H100-equivalents, × today" (was "AI computing power"). The subtitle opens with "simulation". The today marker uses the shared tag.
- Unchanged: dates, bracket, slip ghost, the 4,000 runs (the web dims to 35% under them), the grid and the captions.

Stills checked at 191.6 s ("2028"), 209.9 s (zooming, pen ×399) and 212.0 s (2040 hold).

## Follow-ups (not done; need Geoff's OK)
- **A17-A19 loop:**
  - line lime dashed → mint dotted
  - add the x-origin tick "start: an automated AI researcher (2027 in this film's premise)"
  - subtitle "illustrative model"
  - under the head, the curve web instead of loose minds (the minds can stay as the ring's generations)
- **A11 METR:**
  - keep lime
  - replace the unlinked ghost dots under the dashed extrapolation with the curve web at reduced alpha (dashed status kept), so the "web Geoff liked" is literally the shared fill
  - subtitle "measured · trend"
- **Optional bridge (B, no narration change):** a small mint dotted spur at 2027 on the premise chart, labelled "the loop: same chips, better software (illustrative)", fading before "2028". It would only be added if the colour coding alone doesn't make the link clear in review.
