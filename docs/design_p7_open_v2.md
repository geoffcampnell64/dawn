# P7-002 v2: the opening of Part Seven, in the film's own run threads

**Tests only. Nothing committed; `motion/src` untouched.** Geoff rejected A/B/C of `docs/design_p7_open.md` ("none of them feel intuitive"). This round reuses a picture the viewer has already learned instead of inventing one.
Scratch: `motion/scratch/p7_open2/` (`Runs.tsx` one renderer, two variants; `Root.tsx`/`index.ts` own entry; `export_runs.py` → `runs.json`).
Tests (1280×720, real card exit + L135 audio, Part 3.3–13.9 s): `review/options/p7_open/test_T1.mp4`, `test_T2.mp4`. Stills (960×540): `review/options/p7_open/T1_*.jpg`, `T2_*.jpg`, `sheet_T1.jpg`, `sheet_T2.jpg`.

## Narration (L135, Part s = word time + 3.5; vo/P7/words.json)
| Phrase | Part s |
|---|---|
| The runs that went badly in the simulation | 3.50–5.50 (under the card; it starts dissolving at 4.96, clear at 5.97) |
| mostly failed during the takeoff, | 5.58–7.42 ("takeoff" 6.70) |
| when racing labs handed control | 7.50–9.02 ("control" 8.62) |
| to systems nobody could check. | 9.06–11.10 |
| The slower failures build up over years. | 11.18–13.74 ("slower" 11.34, "years" 12.86) |
| Natural gas power plants … (next shot) | 13.90 |

## 1. The message, in one sentence
**Most of the futures that went badly broke all at once in the few takeoff years, usually because control slipped to systems nobody could check; the rest gave way one by one over the years after.**
Three ideas, in the order spoken: *where* (a burst in the takeoff), *how* (mostly loss of control), *the rest* (a slow trickle). No mechanism diagram: the words already carry the mechanism, the picture carries the shape.

## 2. Data (wargame v5, Pact arm, 10,000 runs, misuse option B, judged to 2040; `outcomes.csv.gz`)
| | Runs | Share of the 4,948 |
|---|---|---|
| Went badly by 2040 | 4,948 | 100% |
| First failure inside that run's own takeoff window (SI −1 y to SI +3 y) | 2,901 | 58.6% |
| First failure = loss of control | 2,826 | 57.1% |
| Outside the window (before: 455, after: 1,592) | 2,047 | 41.4% |

By calendar year (first failures; loss of control in brackets): 2027 516 (293) · 2028 694 (460) · **2029 711 (455)** · 2030 620 (410) · 2031 429 (279) · 2032 373 · 2033 272 · 2034 247 · 2035 200 · 2036 201 · 2037 174 · 2038 169 · 2039 162 · 2040 180.
**Calendar years work.** The earlier design needed "years after each run's superintelligence", which Geoff's viewer has never seen. On the calendar axis of P2-011 the shape is already there: a spike 2027–31 (60% of all first failures), then a long, low, even tail (~170–270 a year). The takeoff band is drawn from the data: its brightness at each date = the share of these runs inside their own takeoff window (≥50% from early 2028 to early 2032, peak 91% in mid 2030). Each thread is also brighter during its own window, so the band rises out of the threads.

## 3. What the viewer already knows
Part One's premise fans real runs out as threads; P2-011 (`src/p2a/Threads.tsx`, `review/stills/p2a_v05/r1–r6`) taught the grammar exactly: **one thread = one simulated future, leaving a "today · Dec 2026" knot, running right on a linear calendar axis; a run that fails stops there with a spark, in cyan for lost control, and the void left behind IS the count.** P7-002 is the film's last word on those runs, so it should speak that language back, not a new one.

## 4. Beat map (v0, as briefed)
| Part s | Phrase | Picture |
|---|---|---|
| 4.96–5.97 | (card dissolves) "…in the simulation" | the today knot, the axis, the head "The runs that went badly · 4,948 of 10,000" |
| 5.58–7.42 | mostly failed during the takeoff | threads race out of the knot; in the lit band most of them SNAP, a dense burst of flashes; "the takeoff" on its word |
| 7.50–9.02 | when racing labs handed control | the snapped ends are cool (lost control) or warm (war, nuclear use, seizure); on "control" warm steps back |
| 9.06–11.10 | to systems nobody could check | hold; the broken ends drop into a count by year |
| 11.18–13.74 | The slower failures build up over years | the clock runs on; the remaining threads FRAY one by one; low tail; "the slower failures · over years" |

## 5. Critiques of v0
**Naive viewer (has seen Parts One and Two).**
- "White threads from today: those are the runs again. Most of them die in the bright band. Got it." The burst is the strongest moment; nothing to learn.
- "The runs that went badly" is spoken under the card, so the head must say it again once the card clears, with "4,948 of 10,000", or the viewer thinks these are all runs.
- Blue = lost control is learned (P2-011's cut). Warm has no word in the line: without a small label it is just "the other colour".
- With 4,948 threads the bundle is a texture: when 60% are gone it only looks a bit dimmer. **The thinning does not read on its own** (confirmed in the first stills: the tone map saturated; fixed by gain, still subtle). Something has to make the count visible: either the pile (T1) or the sorted void (T2).
- Snap vs fray is a fine distinction at 720p; what reads is "dense burst, then sparse".
- Two things moving at once (flashes up top, bits falling below) split the eye in the burst.

**Strict art director.**
- Linear calendar axis, today marker, direct labels, no legend: met. Simulation: caption + "simulated →" as in P2-011 (the approved trail look, so its glow is allowed here).
- Colour roles: neutral steel/paper threads (the runs are neither machine nor human); cool = lost control (the same ink as P2-011); ember = failures people chose (war, nuclear use, seizure). Good, and it frees cyan to mean one thing.
- **Clock.** A stop-start clock (hold on "handed control") puts each idea under its phrase but then runs the "slower" tail at twice the burst's speed, which contradicts the words. A constant clock (equal years take equal time) is honest and alive, and makes the burst read as fast because it is dense. Choose the constant clock; accept that the first frays begin under "nobody could check".
- The falling ends must be sober: straight down, gravity, no bounce, no rotation. Frays must not hang in the air as confetti.
- The band must come from the data, not a box; label it once, on its word.
- Labels collide (today / the takeoff), the caption ran three lines over the year labels: fix.
- Payoff: the takeoff spike is complete by "handed control" and held through "check"; the full shape completes on "years" and holds ~0.6 s before the cut. Acceptable for a beat that hands over to the list.

## 6. Iteration (v1, what the tests show)
- Constant clock: 1.8 simulated years a second, 2027.0 at 5.50 s, 2041 at 13.28 s (the burst 2027–31.75 = 5.50–8.14 s, under "mostly failed during the takeoff, when racing labs handed").
- Snap = inside that run's own takeoff window (2,901): a flash and a hard end. Fray = outside (2,047): the last half-year of the thread thins out over 0.9 s, no flash. Both use the run's own flag, so "snap" literally is "failed during the takeoff".
- "control" (8.62): warm marks dim to 40%, "lost control" appears in cool; "slower" (11.34): warm returns.
- Head carries "The runs that went badly / 4,948 of 10,000 simulated futures · each thread ends where that run first went badly". One spoken label each: "the takeoff", "lost control", "the slower failures", "over years". Caption trimmed to two lines and carries the definitions.
- Gain lowered so density reads; band brighter; fans settle by early 2027 so early failures sit on their rows.

## 7. The two tests
**T1 · Snap and fall (as briefed).** Rows in random order. Each broken end drops (snap: straight, 0.5 s; fray: sinks, 0.65 s) into its calendar year's column below the threads; loss of control settles under people's failures. The columns build the count by year: a tall block in 2027–31, a long low tail. The bundle above thins (subtly) as the columns grow.
- Reads: the shape and the cool share are explicit (bar heights everyone can read; 2029's column is 4× 2038's; the cool part is visibly more than half the early columns).
- Costs: two pictures (threads + bars); the threads become a backdrop once the bars appear; falling bits are a busy moment in the burst.

**T2 · The cliff (strongest alternative after critique).** The critique's main finding was that the thinning of 4,948 threads cannot be seen unless the rows are ordered. P2-011 solved exactly this: lost runs at the bottom, earliest first, so **the void left behind is the count**. T2 does that with no second chart: rows sorted by first-failure date (loss of control first inside each quarter), each broken end left as a short stub on the void's edge. In the lit band the void eats more than half the bundle in two seconds (a cliff); after it, the edge creeps up slowly to the top by 2040 (all 4,948 failed). The edge is mostly cool in the cliff and more warm in the tail.
- Reads: one picture, the grammar the viewer already learned (same knot, axis and cyan as P2-011); "build up over years" is literally the void building up; "mostly" = the void is past half the height by the end of the band.
- Costs: per-year rates are read as a slope, not bars; the cool share is only an edge colour (the "lost control · first, in 2,826 of the 4,948" label carries the number).

**What the rendered tests show** (stills `T{1,2}_0560/0670/0870/1030/1290/1380.jpg` = Part 5.6 / 6.7 "takeoff" / 8.7 "control" / 10.3 "check" / 12.9 "years" / 13.8 end).
- T1: the columns read at once (spike 2027–31, cool under warm, long low tail). But the bundle above still looks full at 2035 although 72% of its runs have ended: a viewer can ask "if the threads are all still there, what fell?". The threads stop carrying meaning once the bars arrive.
- T2: the void is unmistakable by "control" (more than half the bundle gone inside the lit band), the edge is visibly cool-then-warm per step, and the slow creep to the top fills "the slower failures … over years". One flaw to fix in a build: the ~130 runs that failed in 2027 Q1 break inside the opening fan, so their stubs stack as a short ladder under the knot.
- Both: the card's Earth is still dissolving under the first beat (5.0–6.0 s), as in the earlier tests; the graphic is clear from "mostly".

**Considered and dropped.** (a) Axis in years from each run's superintelligence: sharper band, but the viewer has never seen that axis and the today knot breaks. (b) A 4,948-light grid going dark with a year counter: very intuitive "lights out", but it loses the time axis and repeats the SimGrid. (c) Stop-start clock: see §5. (d) Showing all 10,000 runs with the good ones too: the line is only about the bad runs, and P2-011 already showed the whole bundle.

## 8. Recommendation
**T2, the cliff.** It is the most intuitive because it is not new: P2-011 already taught "thread ends = run failed, the dark below = how many", and the cliff says the whole line in one shape: a steep drop inside "the takeoff", a gentle rise after it ("build up over years"), cool along the steep part ("handed control"). T1's pile is the clearer count but adds a second chart and a busy moment; keep it in reserve if Geoff wants the per-year spike to be literal (it can be added under T2's axis later, but not both in 10 s).

## Open questions for Geoff
1. T2 (cliff) or T1 (pile)?
2. Constant clock (honest, the tail starts under "nobody could check") vs a held clock on "handed control" (each idea under its phrase, but the slow tail plays fast)?
3. Keep the small "lost control · first, in 2,826 of the 4,948" number in T2, or only "lost control"?

## Reproduce
`python3 -I motion/scratch/p7_open2/export_runs.py motion/scratch/p7_open2/runs.json` (asserts 4,948 / 2,901 / 2,826). Bundle `motion/scratch/p7_open2/index.ts` with a public dir holding only `earth/` (the card's textures), render `P7v2T1` / `P7v2T2` at `--scale=0.6666667`, mux `vo/P7/L135.mp3` with a 200 ms delay (the test starts at Part 3.3 s). Bundle deleted afterwards.
