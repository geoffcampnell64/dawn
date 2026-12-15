# SECTION-A v18: motion-flag triage (camera jumps)

A12C (the Anthropic "AI R&D Risk Update" paper beat) starts at 84.03 s. Local time = SECTION-A time - 84.03.

- F12 (63.88, A11-metr, 0.7 s in): the chart's readout label changing value ("3 s" -> "5 s") plus a dot popping in on a black frame. Intended. No camera. No change.
- F16 (86.29) and F17 (86.92): the cover -> p.17 glide (local 2.1-3.2 s). The camera speed peaks at about 8 px/frame at 240 px wide. It is a smooth bell curve, so these are the glide's peak speed. Intended. Not retimed, because the move is tied to "crossed".
- F19 (89.29): the p.17 focus easing in from rest, with the highlighter starting. Intended; the camera speed is under 1 px/frame.
- F21 and the page jump at 91.4-91.6: a real bug. The focus group's camera (paperFocus.groupCam) was recomputed from the live base camera. While the base glided p.17 -> p.15 (7.2-8.3 s), the p.17 group's target slid into the region clamp. The camera speed fell from 84 to 17 px (at 1080p) in one frame, then rose again. Fix: the group camera is now computed from the base camera at the end of its own sweep (constant in time), through the optional `baseAt` argument of focusAt. paperFocus.tsx:117-119 (signature) and :124 (use); PaperPages.tsx:62 passes `baseAt`. p2a, p2b, open and paperTable don't pass it, so their behaviour is unchanged.
- F20 (90.54-91.25): this was the tail of a 4 s easeInOut drift (3.2 -> 7.2 s) ending in a dead stop. After the fix the camera is fully still from about 88.1 to 89.2 s and from 90.5 to 91.5 s (about 1 s each). These are read-holds between sweeps, with nothing moving. Intended. If the detector flags them again, add a 1-2 % creep to the cam keys.
- F08, F11, F15, F18 (alternating holds): the highlighter strokes on twos (hlTwos, HandHighlight). Intended; not changed.

Verified: remotion stills of frames 2060-2240, phase-correlation shift per frame. Before the fix, the second glide's speed ran 42, 42, 8, ... (a kink); after the fix it is a smooth bell with a peak of 61 px/frame. `tsc --noEmit` passes.
