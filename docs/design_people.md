# Design: people and minds, the film's art system + B10-B11 (L27) · "Papers and relays"

**v03 (frames every 0.5 s, Section B 1:40-2:07):** the "crowd of ordinary professionals" (1:43-1:58) is 60 white node blobs, the network Geoff rejected. At 1:42.5 an unscaled relay slashes the frame. The person is only a tiny bar and label (1:54.5). The zoom-out (2:01.5-2:06) reads as a radial burst, not a cohort: specks invisible, crowd a grey smudge. Labels 20-26 px (tokens minimum 28).

## 1. The art system (whole film)

### People: "figures" (ember, curves, ease)
- **Shape:** circle head (0.22 h), dome shoulders (0.55 h wide), seated at a desk or standing on a ground line. No face or fingers; one capsule arm appears only to reach, write or hand over. **Curves only, no corners.** Seeded variation (height ±8%, shoulders ±12%): no two alike, like the minds.
- **Colour and light:** flat ember fill (kit `EMBER[1]`→`[3]`), a 2 px `EMBER[4]` rim top-left from the one hard light, no outlines. Props: 2 px ivory `#F5E6DE`, steel hairlines.
- **The brain, folded in:** in learning beats the head fills with ember from the bottom up: solid, never nodes.
- **Motion: people ease, never snap.** Breathing (1.5% scale, 0.25 Hz), heads dip to write and turn in 0.4 s to hand over. Alive in every frame.
- **Messages travel slowly and only to neighbours.** A *paper* (ivory, 18×24 px, three ember lines of writing): the giver reaches (0.35 s), it changes hands, the receiver reads (0.6 s): about 1 hop/s. *Speech*: three ivory dots arcing between adjacent heads (0.8 s). Nothing human crosses the frame instantly.
- **Distance:** under 20 px tall, a figure becomes a **round** ember dot.
- **Who:** mono role labels from Geoff's kept list: teacher, nurse, office worker, manager.

### Machines: MINDS (inks, squares, snap), unchanged
`buildMind`/`drawMind`: seven INKS, hairlines forming and breaking, crisp **square** nodes, 4-frame snaps, no glow. Relays: 0.07-0.09 s a hop over any distance. Far away: a **square** speck.

### Sharing a frame
1. **Materials never mix:** no ink in a figure, no ember in a mind; neutral elements are steel hairlines.
2. **Equal footing:** compared figures and minds share one box height.
3. **Ground:** people on a steel ground line in the lower third; minds float above.
4. **One clock, two grammars:** people ease on continuous time, minds snap on epochs.
5. **Handovers:** a paper touching a mind becomes a relay square, and vice versa (P2).
6. **Counting:** "1 figure = N" when it stands for many; otherwise "illustrative". Labels ≥28 px.

### When each appears
- **Real people get real footage.** Figures appear **only in abstract scenes** comparing or counting people: B10-B11, A15 (its ember dial gains a seated figure), P2-024/025, P2-041 (citizens), P7-011 ("hear millions one by one"). They replace `plan_film_wide.md`'s "ember dots". Never generated. Minds appear only when the line is about machine thinking.

## 2. Two concepts, critiqued as Geoff

**A · Brain glyphs.** Solid ember brains in profile beside minds, envelopes arcing between them.
*Geoff:* "A brain next to a network is two brains; which is the human? It's a stand-in: a brain isn't a nurse, and it can't hand anyone a paper." **Rejected**; its head-fill survives.

**B · The desk row.** Figures at one long desk, each under its mind.
*Geoff, pass 1:* "Eight isn't a crowd. Floating papers are magic; hand them over. Who are these people? Where is 'think better'?"
→ **Rev 1:** the row runs off both edges (a sample of a large crowd); papers go hand to hand with arms; role labels; a **problem** (hairline square, 12×12 cells) on "Once"; minds step up on "think better"; learning uses the head-fill.
*Geoff, pass 2:* "The cells imply an unsourced ratio. Don't let the zoom erase the people. Is it one shot, alive to the end?"
→ **Rev 2:** mind blocks vary in size, captioned "worth per hour: not measured"; the camera scales about the ground row so people stay figures (~33 px); a paper is still in transit at the cut ("friction"); one continuous shot from B9's cube. **Picked.**

## 3. The L27 sequence (Rev 2)

Seconds from the L27 start (Part One 4:45.3), from `vo/P1/words.json` via `cue()`. (`plan_sectionB.md` B10 cues are 0.3-0.7 s off.)

| s (Part One) | Words | Picture | Payoff · caption |
|---|---|---|---|
| 0.00 (4:45.3) | "Even those numbers understate the change," | B9's block, alive; push into one glass cube until its face network fills frame. Relay widths scale with the camera (fixes the 1:42.5 slash). | Continuous from B9. |
| 2.40 (4:47.7) | "because counting in hours" | The face network snaps into a row of minds (full inks, 240 px apart, off both edges), a steel "1 h" tick under each. | "illustrative" (always) |
| 4.14 (4:49.4) | "treats a superintelligence" | Label: "a superintelligence, counted in hours". | |
| 5.80-7.30 (4:51.1-4:52.6) | "as a very large crowd of ordinary professionals." | Figures ease up onto the desk, **one under each mind**, a steel "=" per pair; role labels on "ordinary". Papers start passing. | **1-for-1**, held to 8.28. "1 figure = 1 professional · 1 mind = 1 AI copy · an hour each" |
| 8.28 (4:53.6) | "Once" | The problem (12×12 hairline cells) draws top-centre. | "the problem" |
| 9.00-10.16 (4:54.3) | "these systems think better than we do," | Every mind snaps up: 1.3× size, 2.5× neurons, 1.6× faster epochs. | |
| 10.66-13.42 (4:55.9-4:58.7) | "an hour of their work is worth far more than an hour of ours." | A steel hour arc sweeps once. Each person finishes a page; one ember cell fills per person. On "worth" (12.00) each mind's bold relay snaps to the problem and fills 3-6 cells in its ink. | Held to 14.5. "worth per hour: not measured" |
| 14.64-16.94 (4:59.9-5:02.2) | "They skip the decades of training a person needs." | **Learning.** On "skip" a new pair opens at right: a small figure with an empty head over an ember bar, "decades of training (time-lapse)", drawing slowly as the head fills. On "decades" (15.22) a copy of the neighbour mind snaps in, in 4 frames. | "a copy: no training". Head only ~60% full at the cut. |
| 17.96-20.40 (5:03.2-5:05.7) | "Every new copy starts with everything the last one learned," | **Communication.** The first mind finds a new bold path; on "copy" (18.16) every mind shows it on the same frame. Copies double each 0.6 s epoch above the row. Person 1 writes the finding down and hands it on; it reaches person 3 by 20.4. | "shared at once" over the minds · "hand to hand" under the paper |
| 21.00 (5:06.3) | "and millions of them" | **Zoom-out** about the ground row's centre to 1/6 over 1.4 s. Copies become 4,200 flickering square specks, 8-12 px, filling the sky. | "thousands shown; the line says millions" |
| 22.34-22.98 (5:07.6-5:08.3) | "can work on one problem" | Relays hop speck to speck toward the problem (short hops, no radial spokes); arrivals land together and the remaining cells fill on one frame. | **Problem solved**, held. |
| 22.98-25.64 (5:08.3-5:10.9) | "without the friction that slows any human organisation." | The people row, small but still figures, keeps working; the paper waits, then moves from person 3 to 4. | Alive to the cut, 26.76 (5:12.0, L29). |

No number the script doesn't say; ratios, time-lapse and "millions" are captioned.

## 4. Build spec

- **New `motion/src/abstract/People.tsx`** (Canvas 2D, film-wide): `buildPerson(seed)`, `drawPerson(ctx, p, s, x, y, h, {headFill, arm, lod})`, `drawPaper`, `paperHop(t, a, b)` (reach, transfer, read), `drawSpeech`; eases via kit `smooth`.
- **Rewrite `sectionB/Crowd.tsx`** (same `{t0}` contract, `cue()` keys); drop the white one-ink crowd. Reuse `buildMind`/`drawMind` (8 visible minds, 300+500 points, stepping to 750+1,200); copies share the parent's seed and `s`, so the shared path lands on the same frame for free (as in v03); v03's speck field and synchronised arrivals, with bigger specks and hop relays; `drawEmber` for the training bar.
- **Camera:** one Canvas 2D transform (no three.js) scaling about (W/2, ground y); nothing goes backwards.
- **CPU:** ≤20,000 mind points, 4,200 specks, ~20 figures a frame, like v03's crowd. 642 frames; v03's Section B (3,030 frames) took 23 min at concurrency 3, so ~5-6 min behind `cpu_gate.sh`. Test 2 s at "copy" and "millions" first.
- **Cost:** $0.
