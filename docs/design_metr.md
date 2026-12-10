# A11 METR task length: the living reach (design)

Geoff wants the networky fill back, "matching scale". In v01 (3e908ad) the web was fixed in screen pixels, and the audit cut it as implying "an accumulated quantity". Here the fill has an honest meaning and is locked to the data.

**v03 as rendered (1:05–1:14.7, 0.5 s frames):** the first 0.5 s is bare axes. Each stage is mostly empty black, with early points flat on the floor. The GPT-4 label collides with the 2024 points. The 2.6 s hold is a dead still (pattern 4).

## Process
**Concept 1:** v01's web under the fit to spring 2027, one web per zoom stage, cross-faded; fixed 0.6 s zooms.
**Critique:** Geoff would object that the web under the extrapolation says "measured" (pattern 5), that alpha cross-fades grey the blacks (MINDS: bursts, not fades), and that a linear-yMax zoom does most of the 27× in a few frames, with the ticks swapping halfway. A first-time viewer loses the lime fit in lime clusters and the points in the texture, and doesn't know what the fill means.
**Revision (below):** the web sits under *measured* points only, with dots under the dashed line. Six generations are locked to data scales and pop in 4-frame snaps. The data drives a log-eased zoom, gridlines ride with the data, lime is kept for the fit, and black keylines separate the marks.

## What the fill means
A point at 17 h means the frontier finishes half of 17-hour tasks; shorter lengths are within reach too. So the area under the frontier polyline is **"task lengths within reach"**: a range, not a sum (said in the caption). **Linked web = measured** (2019 → Apr 2026); **unlinked dots = extrapolated**, mirroring solid vs dashed.

## Beat table (shot 0 = L7 16.54 s = Section A 1:05.08; shot 9.60 s)
| shot s | L7 s | word | on screen |
|---|---|---|---|
| 0.00 | 16.54 | "A" | Cut from A10 (TH1.1 page, "109 → 89 days" lit). Frame 0 already shows the title, axes, minute gridlines, caption, and a dim today hairline. |
| 0.30/0.62/0.95 | 16.84–17.49 | "few years ago," | GPT-2 0.05 min, davinci-002 0.14, GPT-3.5 0.6 land on the floor. The fill is an honest hairline seam. |
| 1.55/1.75 | 18.09–18.29 | "meant tasks" | GPT-4, Mar and Nov 2023, both 4.0 min. The wedge thickens and the first clusters pop. |
| 2.18 | 18.72 | "minutes." | **"4 minutes · GPT-4, March 2023"** |
| 2.45–3.05 | 18.99–19.59 | (pause) | 2024: 7.0, 11.4, 20.3, 20.5, 38.8 min, one per 0.15 s (the GPT-4 label shifts up-left, clear of them). The o1 point (38.8 min) fills 86 % of the frame. |
| 3.25–4.27 | 19.79–20.81 | "Now it means hours." | **Zoom 1, pushed by the data:** 60 min, 2.0, 3.4, 3.7, 4.9, 5.9, 12.0, **17.4 h** arrive one every 0.145 s, the last on "hours.". Each raises yMax to value/0.86, and the frame settles at 20.3 h by 4.6. Minute clusters shrink into a floor seam as hour clusters pop in. |
| 4.35 | 20.89 | — | **"17 hours · April 2026, last measured"**. The whisker (8.5–55 h) exits the top with a chevron. |
| 5.00–5.70 | 21.54–22.24 | "And on this curve," | The fit draws solid from 2024 to Apr 2026: **"fitted to 2024–26: doubles every 3.4 months"**. |
| 5.95–6.96 | 22.49–23.50 | "it soon means days." | **Zoom 2, pulled by the dashed head** (Apr 2026 → Apr 2027), which is held at 86 % height. Its x is linear in time, so the zoom rate is constant. Dots fill beneath it. The head crosses today at 6.64 ("days."), and the line goes full with **"Dec 2026 · today"**. The day gridlines sink into frame. |
| 6.96 | 23.50 | end of "days." | Payoff: **"about 7 days by spring 2027, if the trend holds"** (30 px). The 17-hour label rides down beside it. |
| 6.96–9.60 | — | hold 2.64 s | Frame still, web alive. Cut to A12 (new idea, L9). |

## Numbers (sources)
- 18 points and CIs: `is_sota` rows of `data/metr_time_horizon_p50_v1_1.csv` (METR TH1.1), via `motion/src/data/metr.json`.
- The fit is `FIT` in Charts.tsx: least squares on log2(min) over the 13 rows from 2024 on, giving **3.39 months**. This is consistent with "about three and a half" and with A10's 109 → 89 days.
- 7 days = fit(1 Apr 2027) = 10,081 min.
- The fit at today (~79 h) is extrapolated, so it stays unlabelled. "Now … hours" rests on the Apr 2026 measurement.
- Today = `tokens.json` today_marker 2026-12.
- **Before lock:** check for METR frontier rows after Apr 2026. Any found shorten the dashed segment.

## Colour
Pure black, no glow. Fill: the MINDS inks except lime `INKS[1]`, which is the fit's (3 px on a 7 px black keyline). Base web `INKS[0]` (links 0.14, nodes 0.5); ghost dots `INKS[0]` 2 px at 35 %. Points `K.white` 10 px with a 2 px black stroke; whiskers white 45 % on black; measured edge 1 px white 30 %; labels `Tag` with a 6 px black stroke.

## Motion
`drawWeb` rules (0.6 s hold-then-snap epochs, drift, links forming and breaking), plus a bold relay across *measured* clusters every 0.8 s. Only data moves the camera (log-eased), and the x axis never moves. The gridline ladder (15/30/45 min; 1/2/4/8/16 h; 1/2/3 days; 1 week) rides in data space, with labels fading in over v/yMax 0.10–0.20, so nothing swaps.

## Build spec (ChartMetr in motion/src/sectionA/Charts.tsx; canvas 2D, no three.js)
1. Keep `PTS`, `CI`, `FIT`, `TODAY`, `useCanvas`, and the point drop-in.
2. **Gens:** Z_k = 45·3^k min, k = 0–5. Build each with `makeWeb(P.l, P.t−0.15h, P.r−P.l, 1.15h, 41+k, 1.1)`, h = P.b−P.t. Store each cluster centre as data (year, v = (P.b−cy)/h·Z_k) and each node as a pixel offset from its centre. Base nodes have offset 0.
3. **Per frame:** z = yMax(s). For each k, w_k = 1−|log3(z/Z_k)|, clamping the end generations; at most 2 are drawn. With σ = Z_k/z, node = (xp(cx), yp(cv)) + offset·σ, and size = max(1.4, w·√σ). Cluster q shows if hash(q,k) < w_k and scales 0.6 → 1 over 4 frames. Base nodes use hash(i,k).
4. `drawWeb` gets optional `place(i)` and `show(i)` callbacks; with the defaults, ChartShare and ChartWeeks are unchanged.
5. **inside:** x runs from GPT-2 to the arrived polyline head, y from the floor up to yp(poly) (linear between arrived points, with the newest segment growing over 0.12 s). **Ghost:** base nodes from LAST to the dashed head under fit(x), unlinked.
6. **yMax(s):** a monotone event list with target max(45, v/0.86), each step eased in log over 0.35 s. From 5.95 s the target is fit(head)/0.86, with head ramping LAST.x → 2027.25 (smoothstep ends).
7. Layers: gridlines, canvas, edge, whiskers, fit, dashed, points, labels, today. Caption line 2 adds "dashed and dots = extrapolation · network = task lengths within reach".
8. **CPU:** ≤8k nodes per frame (<10 ms). 230 frames take ≈1–1.5 min idle at concurrency 4, 2–3 min busy; full Section A 6.5 min (queue log 41).

## Runner-up
Restore v01: one screen-space web whose clipped top follows the curve, re-seeded denser at each zoom. It is cheap and is exactly what Geoff saw. But during each zoom the texture stays still while the curve collapses, the opposite of "matching scale", and it keeps the web under the extrapolation.
