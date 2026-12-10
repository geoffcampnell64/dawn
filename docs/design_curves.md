# Curves: one language for the film's growth curves (design, 10 Dec)

Geoff: the web under The bend lags and doesn't move enough, and three rising curves (METR, the loop that hits the chips' limit, the premise) get confused.

## What v06 showed (frames every 0.5 s)
- **The bend:** the web was a 40 px seed at today for 6 s while the line drew to 2029, filled only on "or 2029", then sat as a sparse strip 100-300 px below the line (2 px wobble), squashed into blobs on the 2040 zoom.
- **The climb** used the same lime dash as the METR trend. **METR** (liked): the web sits inside the measured area, scaled with the axis.

## How the three curves relate
They measure three different things, in this order of the argument:

| | Curve | y | x | Status |
|---|---|---|---|---|
| 1 | **Capability**, A11 METR | task length AI finishes (hours to days) | calendar years, 2019-2027 | measured, then trend extrapolation |
| 2 | **The loop**, A17-A19 | what the **same chips** can do (× start) | months after the automated researcher | illustrative model |
| 3 | **Compute**, B1-B5 premise | how many **chips** (H100-equivalents, × today) | calendar years, 2027-2040 | simulation (round 4) |

The chain: (1) capability grows until AI can do a researcher's week-long tasks, the automated researcher of 2027. (2) That researcher improves the software running on a fixed stock of chips, and the gains compound until the limit of those chips. This is how superintelligence can arrive in 2028-29 while the chip count has grown only ×1.6-×3. (3) The simulation then tracks the slow, physical curve: chips grow ×1,450 by 2040 in a typical good run, which keeps raising the limit the loop ran into.

So "×1 million in weeks" (2) and "×5 by 2030" (3) don't contradict: software on the same hardware vs the hardware itself. The picture must say so without narration.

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
   - Top-left mono y labels: "task length AI can finish" / "effective computing power of the same chips" / "AI chips, in H100-equivalents"; subtitles open with the status word ("measured · trend", "illustrative model", "simulation").
4. **A recurring today marker:**
   - Dated charts: the same steel hairline, "today · Dec 2026", mono 19-20 px at its top.
   - The undated loop: a matching origin tick, "start: an automated AI researcher (2027 in this film's premise)", hooking onto the premise's 2027.
5. **One fill: the curve web.** Every machine curve gets the same living ink web, bound to its line (kit `makeCurveWeb`/`drawCurveWeb`):
   - Nodes live in (x value, depth below the line). Depth is biased to the line (d = r^1.8), so the web hugs it and thins toward the axis.
   - Mapped through each frame's scales (rides every zoom); clipped under the line up to the pen, always reaching it.
   - Crest relays run along the line into the pen; columns under 6 px stay empty (no smear on zoom-out).
   - Its clock speeds up while the line climbs, and it stays alive in every hold.

## The bend: fixes (implemented, SECTION-B v07)
- **Never lags:** the web fills exactly to the pen on every frame, from a seed at today (the pen dot shows ×1 from frame 0) through 2027, 2028, 2030 and the run to 2040. It retracts with the line on "The simulation".
- **Hugs the line:** the top row of nodes sits 2 px under the dashed line (with a black keyline), and density is highest at the line. It is no longer a strip near the axis.
- **More motion:**
  - drift and snaps ×1.8; three relays per epoch (was one); two crest relays into the pen
  - 0.6 s epochs at tempo 1.25 in holds, rising to 3.6 in the 2030→2040 climb (integrated per frame, never jumps)
- **Which curve:** y axis "AI chips, in H100-equivalents, × today" (was "AI computing power"); subtitle opens "simulation"; shared today tag.
- Unchanged: dates, bracket, slip ghost, the 4,000 runs (web dims to 35%), grid, captions.

Stills checked: 191.6 s, 209.9 s (zooming), 212.0 s (2040 hold).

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
- **Optional bridge (B):** a short mint dotted spur at 2027 on the premise chart, "the loop: same chips, better software (illustrative)", fading before "2028"; only if colour alone doesn't carry the link.
