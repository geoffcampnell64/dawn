# Cubes zone FINAL: critic's review (10 Dec 2026)

The arithmetic checks out: 1.293, 2.140, 7.745, 1.911 + 5.834, d(46.6) = 7.94, horizon at y 304.

## MUST-FIX

1. **S3 states a model as fact and leaves out the unit.** Replace it with: **"By 1900, the estimate is about two cubes."** (8 words, 2 numbers)
2. **Split timing contradicts itself.** §2 has the wave at T31.5-32.2, then the slide. §6 slides at T31.5-32.4. Make §6: **"Split (T32.2-33.1, eased): FL x −0.525 → −1.825; P4 1.0 → 0.911, P7 0.745 → 0.834 over the same span."** Move the thinking label to **T33.1**.
3. **C1 is too long.** At 28 px mono, line 1 is about 120 characters, which is wider than the frame, and it gets only 5.6 s. Replace with: **"\* Rough estimate: population × 44% at work × ~3,000 h a year. Range 1.0-1.6 (1800), 1.6-2.5 (1900). / Sources: OWID population; Huberman & Minns hours, 1870-1900"**.
4. **C1b and C2 overlap at T16.0-16.6 in the same slot.** Make C2 **T16.6-28.7**.
5. **Horizon seam.** The fog (#0B0D12) is a different colour from the sky's horizon (#11151D), so the transparent sky shows a band below y 304. Set **fog colour = #11151D (18-60)** and the ground plane to ≥ 400 × 400.
6. **The glass network can't be built as written.** `buildMind` has 11 fixed clusters and 7,000 default dust points, so "6 nodes" gives about 0-2 links. Its epochs are irregular (0.45-1.3 s), and they end near 14 s (`dur = 12`). Use **`buildMind(seed, 60, 150, 120, true)`, drawn with `drawMind` into an offscreen canvas clipped to the projected hull**, and delete "6 nodes" and "every 0.5 s epoch".

## SHOULD-FIX

- **Number repeats were checked only over L1-L9.** Across L1-L13, "two" (L1), "a quarter" (L9) and "forty" (L11) also recur, each for a different fact. State that interpretation and show Geoff these three.
- **The split quietly moves 0.089 of volume from P4 to P7.** Make the move visible: stop the wave at y 1.961 and slide P4's ember cap onto P7's notch.
- **The block is complete at T16.6, about 6.6 s before "eight".** Consider easing the fill to land on *eight* (T≈23.2).
- **Add a ledger header row ("year · people · trillion h", ≥28 px).** Without it, 8.3 bn people reads like the 3.6 billion workers.
- **Recording note:** the L5 holds (1.2 s and 1.4 s) need the TTS take split at those gaps.
- **Use one ember colour.** The spec says #E0622A but CubeField.tsx uses #F06A2A; use the token.
- **CLAUDE.md says "Blender only for the cubes".** Get Geoff's OK for three.js.
- **§0 dates ILO hours Nov 2025 and employment Nov 2026.** Confirm which is right.

## Verdict

Approve after the six must-fixes. The design meets the brief, the rough estimate is honest and sourced, the timings fit, and every sentence passes the writing rules. The render plan (`--concurrency=2`, swangle) is realistic on 4 cores. Run the six stills first.
