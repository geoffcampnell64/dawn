# P2A_v14 QA visual triage (no code changes; no re-render needed)
Method: per-frame diff series of the whole render (160x90), phase-correlation shifts and 8-frame tiles on every flag, source-vs-render diff for footage. Verdict (a) = intended, (b) = real problem. All 27 visual flags are (a).

| flag | t (s) | shot | verdict | cause (file:line) |
|---|---|---|---|---|
| F11 | 64.4-66.7 | P2-007 Unseen | a | read-hold on "test 14 of 14: pass": camera parked CX,CY 63.05-65.33 old time (Unseen.tsx:30), pan starts after "tested"; creature still breathes |
| F13, F15 | 68.4-69.5, 73.5-74.1 | P2-007b Leaked | a | cover "December 2026" and "with a leaked answer" highlight held to be read; camera eases in/out (paperTable.tsx:35 easeInOut) |
| F38, F39 | 127.7-130.3, 131.9-133.9 | P2-013a paper+lattice | a | title held to the cut by design (Papers.tsx:118 keys, N23); d ~0.03 = lattice toy ticking |
| F47 | 204-204.8 | P2-020 feeds | a | designed hold of the presenter grid; eases out |
| F02 | 10.04 | card -> stretch | a | card dissolve ("2027" fading), no camera |
| F04 | 12.44 | Takeoff | a | creature/mind element appearing (d 0.1 -> 0.9 -> 0.2) |
| F14 | 70.67 | Leaked | a | smooth fast pan, symmetric speed bell (-8 .. -24.6 .. -9 px/frame @320), no snap |
| F17 | 76.54 | Leaked | a | camera settle onto p.34 (framing F) + ticks, constant 4.3 |
| F20-F25 | 87.7-91.6 | Approvals | a | papers landing on piles / stamping faster (designed), alternating d is the stamp cadence |
| F36 | 114.06 | Racing | a | thread nodes starting, d ~1.2 steady |
| F40, F43, F42, F45 | 134.4, 161.5, 156.8, 164.3 | paper pans | a | hold-to-hold easeInOut glides (Papers.tsx:33-36, keys 172-178); phase shifts are bell-shaped; F45 crosses a page change so phase-corr is noisy, pixel diff is monotone to peak |
| F49, F53 | 210.1, 216.0 | perdix / uncrewed | a | hard cuts (d 93 / 72) and first frames of drone.mp4 |
| F50-F52 | 211.1, 214.6, 215.4 | L46a perdix | a | handheld shake in the source: render diff equals perdix_s24.mp4 diff frame for frame (e.g. 10.1/4.7 at frame 28); s24 already midpoint-filled |
| F05, F06 | 12.96-14.96, 24.88-26.92 | Takeoff | a | false positive: slow sub-pixel camera drift, changed-pixel count rises smoothly every frame (no alternating dups). F06 end = F_OUT0 lineage lift easing (Takeoff.tsx:121) |
| F16 | 74-77.5 | Leaked | a | one frame (75.77) where the first camera segment has ended and the settle (starts 75.85) has not begun; only the ticks move. Two easeInOut keys: Dec26.tsx:110 cam |
| F42 | 156.83 | statements | a | fast glide, smooth bell (0 .. -16.6 .. -6 px/frame) |

Footage runs: park_s24 108 fr / slot 103, grid 82 / 65, drone 108 / 93, perdix_s24 140 / 139: none runs out; no end-of-clip holds in the render.
Re-render: not needed for P2A (nothing changed).
