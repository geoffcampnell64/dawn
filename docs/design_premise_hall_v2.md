# Design review v2: "The bend" (B1-B5) and "The hall" (B6-B7) · 10 Dec

Geoff's Review 3 notes (r3-premise, r3-hall). Current state: SECTION-B v09 (frames checked: premise at 2.0, 4.2, 7.9, 13.0, 19.6, 26.4, 29.5, 33.5 s; hall at L23 +2.0, 5.5, 10.0, 12.3, 14.2, 17.3 s).
**Options only. Nothing in `motion/src` was changed.** The mocks are in `motion/scratch/premise_hall_v2/` (its own entry point, not in the film's Root). Stills are 960×540 in `review/options/premise_hall/`.

## Narration and word timings

Absolute Part One seconds come from `vo/P1/lines.json` + `words.json`. L23 uses the new take, `vo/P1v2/L23.words.json`, with times in seconds into L23.

**L19** (starts 185.34, 22.2 s): "The premise of this film is an automated AI researcher in **2027** and super-intelligence by **2028** or **2029**. That matches the AI Futures Project, whose forecasters, as of November 2026, all put the first superhuman AI researcher somewhere in 2027. If the dates **slip**, most of what follows still happens, only **later**."

| word | 2027 | super- | 2028 | 2029 | That matches | Nov 2026 | 2027 (forecast) | slip | later |
|---|---|---|---|---|---|---|---|---|---|
| s into L19 | 3.06 | 4.46 | 5.56 | 6.76 | 8.32 | 11.78 | 16.76 | 18.62 | 21.56 |

**L21** (starts 207.95, 25.8 s): "From that starting point, I built a simulation of the years to **2040** and ran it about **4,000** times, with different policy choices and random **shocks**. **The simulation** covers computing power, electricity, robots, factories and emissions. Dates for science… this timeline. The numbers that follow come from a **typical run**, among the ones that go **well**, we'll get to the ones that **don't**."

| word | 2040 | 4,000 | shocks | The simulation | computing power | typical run | go well | don't |
|---|---|---|---|---|---|---|---|---|
| s into L21 | 2.90 | 4.52 | 7.78 | 9.04 | 9.80 | 21.24 | 22.82 | 24.72 |

**L23 v2** (starts 233.74, 17.44 s): "Dario Amodei, who runs Anthropic, describes where this leads as a **country** of geniuses in a **data centre**. For the **first year or two**, almost all of that country **works inside the labs**, **building the next model**. **That changes** once these systems can do a **skilled professional's job** from **start to finish**."

| word | country | data centre | first year or two | works inside the labs | building the next model | That changes | professional's job | start | finish |
|---|---|---|---|---|---|---|---|---|---|
| s into L23 | 4.24 | 5.88 | 7.40-8.04 | 9.84-10.64 | 11.36-11.92 | 12.92 | 15.20-15.84 | 16.32 | 17.00 |

Each still is timed to these words:

| Still | Time | Moment |
|---|---|---|
| Prem*_f192 | L19 +8.0 s | just after "2029", before "That matches" |
| Prem*_f528 | L19 +22.0 s | just after "only later" |
| Prem*_f739 | L21 +8.2 s | just after "random shocks" |
| Hall*_f298 | L23 +12.4 s | the pause after "the next model" |
| Hall*_f350 | L23 +14.6 s | "these systems can" |
| Hall*_f415 | L23 +17.3 s | just after "finish" |

---

# 1 · The bend (B1-B5, L19-L21, 48.4 s)

## What the viewer must take away
This is the film's premise, not a prediction:
- an automated AI researcher in **2027**;
- superintelligence in **2028-29**;
- if those dates slip, the same story arrives later.

The author then simulated the years to 2040 about **4,000 times**. Each run is a different future, and the film follows **a typical run that goes well**. That is all. In 48 s the viewer can absorb two dates, one caveat, one picture of "many futures" and one highlighted path. Nothing else needs to be on screen. The chip count ("×5 by 2030") is never spoken in L19. "Computing power" is first said at L21 +9.8 s, after the fan has drawn.

## Critique 1: data-visualisation designer
- **Too many things to read in the time.** At "2029" (192 s) v09 shows about 17 text items:
  - the title and its subtitle
  - the y label and the today tag
  - the band tag and "this film's premise"
  - 2 descriptors, 2 big dates, the ×5.2 readout
  - the lens title, its subtitle and 3 lens axis labels
  - a 2-line caption and the tick labels

  The dates land 3.7 s apart, and while the narration runs a viewer reads about 3 words a second. At most the two big dates get read.
- **Two charts with different units, both rising to the right.** The lens plots weeks against "× the same chips"; the main chart plots years against "× today in H100-equivalents". Side by side, viewers compare them as if they share a scale. That is the confusion design_curves.md set out to prevent.
- **The quantity under the dates isn't the one being talked about.** At "2028 or 2029" the eye goes to the ×5.2 chip curve and its blooming minds, not to "superintelligence". The bloom lands on exactly the word where the dates need full attention.
- **The 8-10 s forecaster sentence has no picture.** The bracket was dropped as unverified, so it is a hold. That's acceptable, but keep it calm; it does not need another chart.
- **What works and must stay:**
  - the 4,000 white runs, which are what Geoff likes;
  - the outward zoom to 2040;
  - the bold typical run on top;
  - the hand-off into the SimGrid.

## Critique 2: art director
- **A box inside a chart is a dashboard device, not a film frame.** It breaks one idea per shot and the composed, generous-negative-space spine of the look bible.
- **The ink web under the curve confetti-fills the lower half.** Inks are right for machine work, but density turns them to noise. Keep a few living minds and put them where they mean something.
- **Three tiers of mono text plus a 2-line caption.** Captions should be one line. Drop the title and subtitle; the narrator says "The premise".
- **Colour bookkeeping.** `curves.ts` says the loop is mint dotted, but `CLIMB.ink` (as rendered in A17-A19) is lime dashed, which is capability's ink. Whatever the climb ships as in A17-A19, the premise must echo it. The mocks use lime dotted as a stand-in.
- **No breaches** of linear axes, dashed-from-today or direct labels. Keep the +4% push and the outward-only zoom.

## Options

**A · Timeline, then the fan** · stills: `PremA_f192.jpg`, `PremA_f528.jpg`, `PremA_f739.jpg`
- *Idea:*
  - L19 is a bare year line with two events: 2027 and the 2028-29 bracket, each with a small living mind. The climb is a lime dotted stretch of the line itself, from 2027 to 2029.5 ("the climb (shown earlier) · illustrative").
  - "slip" slides mist copies two years right.
  - On L21 the line drops to become the x axis, a linear y axis rises out of it, and the 4,000 white runs grow from 2027 to 2040. The dates shrink to two mono tags on the axis.
- *Fixes:* no second graph and no box; one quantity on screen at a time; 6 text items at the dates; the singularity link is kept as a stretch of the timeline, not a chart; the liked white lines become the payoff.
- *Risk:* there is no rising curve in L19, so the "bend" arrives only on L21. The 10 s forecaster hold rests on two living minds and the lime stretch, which may feel quiet. The minds must stay alive (director's notes).

**B · One curve (v09, subtracted)** · stills: `PremB_f192.jpg`, `PremB_f528.jpg`, `PremB_f739.jpg`
- *Idea:* keep v09's chart, but show only the white dashed typical run, the two dates, the bracket and one living mind riding the head. Remove the lens, band, field and title. "slip" ghosts the curve two years right. L21 runs as in v09.
- *Fixes:* the busy-ness and the box; the cheapest edit to v09 (deletions).
- *Risk:* the chip quantity is still on screen under the dates without being narrated, and "×5" next to "superintelligence" invites "only ×5?". The singularity link is just a mind, and Geoff already said the premise isn't cohesive with the singularity.

**C · Into the distance** · stills: `PremC_f192.jpg`, `PremC_f528.jpg`, `PremC_f739.jpg`
- *Idea:* one-point perspective. Years run left to right, parallel to the screen, so the front row stays linear. Each of the 4,000 runs sits at its own depth, sorted by 2040 outcome, so the runs recede as white lines going off into the distance. The dates are thin planes standing across every future. The typical run steps back into its place among them on "4,000".
- *Fixes:* takes literally the thing Geoff liked; 4,000 reads as 4,000 separate futures rather than a grey band.
- *Risk:*
  - It is a 3D chart: values on back rows can't be read, and the art director allows it only with x parallel to the screen.
  - The L19 planes read weakly before the runs exist (see f192).
  - The SimGrid hand-off needs a new move (e.g. turning to look end-on at the 2040 face).
  - It is the heaviest to render.

**Recommendation: A.** It answers "too busy" and "no second graph in a box" in full, and keeps the white lines as the payoff. If Geoff wants more "distance", borrow C's depth only on "4,000 times": a slow 3-4° tilt as the fan draws.

---

# 2 · The hall (B6-B7, L23, 17.44 s)

## What the viewer must take away
1. **Scale:** AI working in data centres adds up to a country, about 320 million engineer-equivalents in 2027 and nearly 1 billion by 2028 (the US has 340 million people).
2. **Inward:** for a year or two almost all that work goes into the labs' own next model, so the work converges.
3. **Outward:** once AI can do a whole professional job, the work flows out to the rest of the world. That is the cable, and it hands off to B8's speck.

Each beat needs one focal point: count, then model, then cable.

## Critique 1: data-visualisation designer
- **No figure and ground.** Every pod is filled with all seven inks at full brightness. The relays, the only marks that show "work converging", use the same inks over that field and vanish. The next model is a ~30 px blob, and its label sits on top of it (v09 at 12.3 s).
- **Labels miss their targets.** "the labs" points to the corner of a different hall at 12.3 s.
- **Two contradictory "out" gestures:**
  - the fibre bundle shoots straight off the left edge, to nowhere;
  - the "start to finish" relay cuts straight across the hall, over the model, to the right.

  The inward and outward stories cross.
- **The count reads, mostly.** It rolls 430, 570, 760, 970 million in 1.65 s (7.6-9.25 s), so only "≈970 million" is legible. That is acceptable, since 970 is the number that matters.

## Critique 2: art director
- The wire campus is grand and on-look (look A). The full-saturation dot field is glitter, not deep blacks: inks belong to minds, but at this density they stop reading as minds.
- **The outgoing pipe must be a cable, as Geoff asked:**
  - one smooth curve with weight;
  - constant thickness;
  - a black keyline;
  - steel strands;
  - sparse pulses that accelerate;
  - a destination.

  A straight ruled bundle reads as a diagram.
- Three ideas in one shot is acceptable here because the sentence has three, so long as the camera stays continuous and each beat has a single focal point.
- Slow camera: v09's rise (6.95-9.9 s) is already quick, so add no extra moves.

## Options

**HA · Quiet field, bright core** · stills: `HallA_f298.jpg`, `HallA_f350.jpg`, `HallA_f415.jpg`
- *Idea:* v09's risen camera.
  - From "inside the labs" the field calms to a low-contrast ink texture.
  - A cleared court at the hall's centre holds the next model, large, on a black keyline. Relays are the only bright marks, and they converge on it.
  - On "That changes" one fibre cable leaves the near-right wall, curves round the hall, passes through the job square (B8's speck stays at 1540,591) and runs on off-frame.
- *Fixes:* figure and ground; a single "out" gesture; the cable as Geoff described it.
- *Risk:* a calmer field weakens "a country". The halls and the count must carry the scale, and "off-frame" is not yet "the rest of the world".

**HB · Plan** · stills: `HallB_f298.jpg`, `HallB_f350.jpg`, `HallB_f415.jpg`
- *Idea:* a top-down map. The 13 halls are a grid, labelled "inside the labs". The cable leaves the campus edge in an S-curve, crosses black and plugs into a warm field labelled "outside the labs" (warm = human).
- *Fixes:* inside versus outside becomes a literal left/right layout, very readable.
- *Risk:*
  - Flat: it loses the grand 3D hall that Geoff liked.
  - At plan scale the ink field averages to a beige texture that reads warm, which breaks the colour rule.
  - The warm field reads as noise, not "the world".

**HC · Two scales, to Earth** · stills: `HallC_f298.jpg`, `HallC_f350.jpg`, `HallC_f415.jpg`
- *Idea:* close on hall 0 for "inside the labs, building the next model": solid black pods, minds as a dim layer, the court and a large model. On "That changes" a high pull-back reveals the campus, and the cable runs from the model through the job square, up and over the horizon to Earth's warm limb (heat = planet; final would use the heat-vision Earth of the Part cards).
- *Fixes:* the strongest separation of the model; the cable literally "connects to the rest of the world".
- *Risk:* rise → push in → pull back is three camera moves in 17 s, and the in-then-out can feel like a cut-and-return. The limb crowds the readout, which should fade on "That changes".

**Recommendation: HA with HC's ending.**
- Keep v09's single rise and HA's quiet field, court and converging relays.
- On "That changes", extend the existing 8% ease-back upward so Earth's warm limb enters at the top of frame.
- The one cable curves from the opened wall through the job square and over the horizon.

That is one rise and one ease-back, with no reversal. Fix "the labs" so it sits on hall 0 and keep "the next model" off the mind.

---

## Notes
- **Amodei:** Geoff reports the name is still pronounced wrong. Takes A, B and C are already in `vo/P1v2` (docs/amodei_takes.md). The hall's cue times must be re-read from whichever take he picks.
- **Build cost:** both picks reuse existing code: Premise's fan and grid, Hall's camera, sites and relays. Neither needs a paid generation.
- **Webpack cache:** the scratch bundle cleared Remotion's webpack cache, so the next film bundle starts cold. That is slower once, not broken. The scratch bundles were deleted.
