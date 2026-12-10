# Maths v2: designer 2, "the field of 300" (L65–L67, Part time 5.8–75.3 s)

**Both concepts keep:** one continuous shot, never backwards; true black, one hard raking light, no glow; ink = machine, ember = human; the blackboard is gone. **Honesty fixes** (docs/sources_P3.md): 95 of 300 fell, 88 AI or AI-assisted (ink) and 7 by people alone (ember). By band: 5/10, 4/20, 23/70, 63/200 (5 + 4 + 23 = 32 of the top 100). The post names 48 ranked solves plus 2 unranked, so each unnamed solve is an anonymous mark inside its band, never pinned to a rank. The fifth top-10 solve is unnamed: "+1 not named". Collatz and knots are not among Binder's 56 named problems, so they don't appear.

**Real figures, all drawn in code from the CSV:** RH: zeta zeros on Re = ½ (14.13, 21.02, 25.01…) and the prime staircase. Goldbach's comet (open). ETH/SETH/P vs NP: a 3-SAT clause graph. Hadwiger: a colouring and a clique minor. Barnette: a Hamiltonian cycle on a cubic planar graph. Cycle double cover: the Petersen graph. Kakeya: a needle sweeping every direction. Sendov: a polynomial's zeros and critical points in the disc. Zauner: the d = 2 SIC tetrahedron. Mahler: the cube and octahedron polar pair. Sunflower: petals on a core. Thompson's F: a tree-pair diagram. Hot spots: eigenfunction contours. Navier–Stokes and Euler: a vorticity field, labelled illustrative. BSD: y² = x³ − x. Each carries name, year, one-line statement. The 246 ranks the post doesn't name show only their band.

## Concept 1: The Plain

**Core image.** The complex plane is laid on a black ground under a low sun. The real axis is the number line, with primes as ticks. The critical line runs to the horizon, and the real zeros stand on it as hairline posts. Cranes up: this plane is plot 1 of 300 on a vast plain, with Binder's bands as four terraces. A living MINDS network moves across it like weather. When the network solves a problem, that figure snaps from grey hairline to full ink and casts a long shadow.

**Numbers.** 1%: in ember, a sundial shadow sweeps one "year" over the plain and three anonymous plots tick. Almost a third: 95 marks. 32: the first three terraces hold and their count lands. Researcher-years: below the terraces, ember points (1 = one researcher-year) fill a linear field to 12,000, then extend to 35,000. Both are labelled as Binder's estimates for the 88.

**Feasibility.** Canvas 2D with motion/src/p3a/geom.ts projection: about 60k hairline segments plus 35k dots, roughly 0.6 s a frame, so 1,680 frames take about 20–35 min on 4 cores. Zeros via mpmath.

## Concept 2: The Rings (powers of ten)

**Core image.** Top-down. We start inside the Riemann figure and zoom out without stopping. The bands become concentric rings around it: ranks 2–10, 11–30, 31–100 and 101–300. Between the rings, minds live in the dark. Each solve is a relay path that snaps out from the network to a plot. A clock-hand sweep shows rate: one slow ember turn is one normal year (3 ticks). After May 2026 the sweep turns ink and fast.

**Verdict.** A perfect chart, but flat and diagrammatic. Easy: 2D canvas, about 0.3 s a frame.

## Pick: The Plain

Depth, light and a journey; the Rings is a better chart and a duller film.

## Geoff's critique (predicted)

1. "Weather front is mood, not truth: when did each fall?" The order should follow the real announcement dates where known.
2. "A terrace of 300 rectangles is the slates wall again."
3. "Grey hairline figures from eye height: I can't read a single problem." Hold on a few, up close.
4. "Seventeen million lines: show them, don't caption them." The Mathlib statement is real (`def RiemannHypothesis`). Show it, then the scale.
5. "A sundial year is a clever stand-in." Use a plain counter.
6. "Where's the person absorbing it?"

## Revision: The Plain v2

- **No plots or terraces.** Each problem is its figure, living on bare ground: graphs re-link, flows curl, zeros pulse. Bands are only distance from the camera: rank 1 at our feet, rank 300 at the horizon. The 246 unnamed problems are small grey hairline knots.
- **Order is real.** Named solves fall in announcement order where dated, else by rank. The unnamed solves fall last, labelled "not named in the post".
- **Proof scale.** The `RiemannHypothesis` statement types itself on the ground. Then the 17,000,000 lines appear at one pixel each, tiled beneath the critical line. The checker's ink sweep crosses all of it on "confirmed". One ember cursor reads slowly at the edge on "absorb".
- **1%:** the counter "a normal year: about 3 of 300", with three anonymous ember ticks.

| Part s | Word | Picture |
|---|---|---|
| 5.8 | "By 2030 machines" | Minds network over the black ground, alive |
| 15.0 | "mathematics" | a relay snaps down onto the number line; primes tick out |
| 16.2 | "proof can be checked" | the Lean statement types itself |
| 24.2 | "Riemann hypothesis" | the critical line runs to the horizon; the first zeros rise |
| 25.6 | "with Claude" | an ink relay joins an ember mark at the origin |
| 29.3 | "spread along the number line" | prime staircase draws, zeros added one by one (real) |
| 31.2 | "since 1859" | label "Riemann, 1859" |
| 34.3 | "seventeen million lines" | pull back over the line field; counter lands on 17,000,000 |
| 40.4 | "confirmed it within a day" | ink checker sweep, tick |
| 43.6 | "still working to absorb" | ember cursor reading; hold |
| 49.5 | "three hundred most-studied" | crane up: 299 figures appear outward by rank |
| 54.7 | "one percent" | ember counter; 3 anonymous ticks |
| 56.9 | "Since May 2026" | network flows outward; named solves snap to ink in date order, each labelled |
| 58.7 | "almost a third" | the unnamed solves land; count 95 of 300 (7 ember); hold |
| 61.5 | "thirty-two of the top hundred" | near field holds: 5 + 4 + 23 = 32; "+1 not named" |
| 64.0 | "previous three decades" | "more than 1992–2025 combined" (Binder) |
| 71.0 | "twelve thousand" | ember researcher-year field fills, linear, "estimate" |
| 72.4 | "thirty-five thousand" | field extends to 35,000, "log fit"; hold into L69 |

Feasibility: about 25–40 min CPU, figures cached.
