# P3A_v15 QA visual triage (no code changes; no re-render yet)
Method: per-frame diff series (YAVG of frame differences) on every flagged window, phase-correlation shifts (OpenCV, cropped regions), single frames / 4-frame tiles at <=512 px, source-vs-render diff for footage, ffprobe of the source clips. Shot boundaries evaluated from `motion/src/p3a/Science.tsx` SHOTS (quantum 115.79, cell 142.07, trials 153.85). Entry: `motion/src/p3a/P3A.tsx`. Dropout flags (F01, F03, F04, ...) ignored: section audio is narration only.
Verdict (a) = intended, (b) = real problem. 5 x (a), 1 x (b).

| flag | t (s) | shot | verdict | cause (file:line) |
|---|---|---|---|---|
| F02 | 5.75-6.17 | Part card -> ThinkingWork | a | designed dissolve: the card layer fades out over N-0.73..N+0.27 (cardout/CardExit.tsx:8, PartCard.tsx) onto the Intro "cubes" canvas, which is empty (luma 0.06, grid hint only) until the "2030" beat (Intro.tsx:183-190, T_2030). Luma falls 7.2 -> 0 by 6.03 s and sits at 0.06 until ~7.4 s: a dip through black, by design |
| F05 | 16.88-16.92 | River (Riemann label) | **b** | the "Riemann hypothesis / posed 1859 / open for 0 years" block is placed at the strand head `ya`. Before the strand starts drawing (t < R_RUN[0] = "mathematics," + 0.1) `span()` returns `[Infinity, -Infinity]` (River.tsx:179-180), so x = X(min(ya, TE)) = today, the far right. At R_RUN[0] it snaps to 1859, the far left: one-frame jump of ~1200 px (frames 405 -> 406: label x 416 -> 93 of 512). Label alpha is only ~0.18 at that frame (rOn 0.35 x River fade 0.5), so it is a flash, not a bang, but it is a real discontinuity |
| F07 | 36.29-38.88 | River, proof "17,000,000 lines of Lean" | a | the code waterfall (River.tsx:411) refills text columns every frame while the camera pushes in (River.tsx:137 key), so the frame-diff alternates (e.g. 127/159/129/162); no dup frames: phase-corr shows smooth growth -0.9 .. -2.7 px/frame, and the later 0.37/0.06 sub-pixel drift is text hinting, no zero-diff frames. Not footage |
| F13 | 115.79-117.79 | Quantum (fridge still) | a | ease-in start of a 15 s crane on a still photo (Science.tsx:171-173, easeInOut): speed rises -0.06 -> -1.8 px/frame (phase-corr, no repeated or zero steps); the sub-pixel motion + the raking-light sweep are what the detector reads as period 1.5. Already on translate3d (comment at Science.tsx:176) |
| F15 | 143.50-153.79 | Cell (cardiomyocytes footage) | a (see note) | footage. Source `assets/broll/P3A-015_17794.mp4` is 30 fps, no dups. Shipped `motion/public/p3a/clips/cells_cardiomyocytes.mp4` is 24 fps 282 fr, slowed 0.64x (docs/sources_P3.md:43), which dup-conforms at 24: diff series has a near-zero every 4-5 frames (0.03, 0.08, 0.11, 0.14). Render diff series equals that clip frame for frame (render 34.77/0.03/22.57/12.57/14.69/18.04/0.11 vs clip 35.78/0.08/23.28/13.56/15.84/19.12/0.16): render adds no holds. Science.tsx:286 plays it with OffthreadVideo, no time remap |
| F16 | 154.17-154.21 | Trials start | a | vial drop-in: the first vials arrive from x=600 with the quartic `snap` ease-out (Science.tsx:356, 0.45 s, staggered 0.05 s/vial from w71(11.7)), so the first frame of each vial covers ~30% of its travel. Vial 4 enters at ~154.17. Designed pop-in, o ramps with a |

## Notes
- F15 is (a) by the rule (render = shipped 24 fps source). It is a visible 1-in-4 hold in 10 s of beating cells, because the slow-down was a plain frame repeat. Optional polish (not required, no code change): re-conform the clip like the other `_s24` clips (implant_walk_lorach2023_s24.mp4, midpoint filled), e.g. `ffmpeg -i assets/broll/P3A-015_17794.mp4 -vf "setpts=PTS/0.64,minterpolate=fps=24:mi_mode=blend" ...`, then point Science.tsx:286 at it. Nothing else changes.
- Clips in P3A (observatory_lapalma, lab_liquid_handler, implant_*) are all 24 fps already.

## Proposed fix for the one (b)
F05, `motion/src/p3a/River.tsx:364`, in `block()`: use the strand's start year while it has not started.
```
-    const [ya, yb] = span(th, t), x = X(Math.max(th.year!, Math.min(ya, TE))), y = SY(FLAT_Y.get(th)!), sx = SX(x);
+    const [ya, yb] = span(th, t), x = X(ya === Infinity ? th.year! : Math.max(th.year!, Math.min(ya, TE))), y = SY(FLAT_Y.get(th)!), sx = SX(x);
```
Goldbach is unaffected (its nameOn/countOn are 0 until G_RUN[0], when span already starts at TE). Re-render only the River section frames 395-420 (~16.4-17.5 s) to check; P3A needs no other re-render.
