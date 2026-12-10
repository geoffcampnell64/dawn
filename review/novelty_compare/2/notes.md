# #2 Run threads on a time axis: P2-011 racing beat (L41)

**Shot:** P2-011 racing, Part Two 92.51–98.93 s (motion/src/p2a/shots.tsx, `Racing` in p2a/Diagrams.tsx). Before = renders/P2/P2A_v03.mp4 92.01–99.43 s.
**Narration (vo/P2, Part s):** In(92.56) the(92.63) simulation,(93.00) runs(93.80) where(94.03) labs(94.19) and(94.56) governments(94.67) simply(95.16) raced(95.56) lost(96.12) control(96.35) nearly(96.91) half(97.23) the(97.56) time.(97.72)

**Before:** dot grid, one dot = one run (10,000 'no action' runs); 4,548 lost runs light red left to right, then sort into a 45% bar over a 0–100% axis.
**After (after.jpg, t = 97.96 s):** every one of the 10,000 real runs as a hairline from today (Dec 2026) to the end of 2040, linear time axis. Each run that lost control stops at its real loss quarter with a cool tick; lost runs sit at the bottom, earliest first, so the void the cut threads leave is the count lost by each date (2,245 by the end of 2030; 4,548 = 45% by 2040). Shows *when* runs fail, which the grid can't.

**Motion:** "In the simulation" the threads grow out of the today line; from "runs" a pen sweeps 2027→2040 (lands on "half"), cutting each lost thread as it passes (tick flashes, then settles), so the void opens on "lost control".
Slow 3% push; bracket and "45%" snap in on "nearly half". The same bundle can return in P7 coloured by failure type (P7 opener handled elsewhere).

**Sources:** wargame v5, data/wargame/v5/data/outcomes.csv.gz, arm NOACT, `loss_of_control_q` where `loc_any_2040` = 1 (4,548 of 10,000), exported to motion/scratch/novelty2/noact_loc.json. Code only; no imagery.
**Files:** motion/scratch/novelty2/Threads.tsx (comp N2threads, frame 131).
