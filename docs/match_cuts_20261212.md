# Match cuts in and out of the Part cards (12 Dec, updated 14 Dec: v2 after Geoff's review)

Brief: Geoff, "anytime we can do a clever edit in or out of the chapter intro markers… the globe turns into a globe, or the circle lined
up with the globe… the coin could, through a camera shot, fade into it", and check every join in and out of the cards. Family review
(14 Dec): the coin becomes the recurring thread at chapter changes, and the film's last image is the coin landing and spinning on its
edge, cut to black before it settles.

Code: worktree `agent-aa97209cbef4b1ae1`, fast-forwarded to main `4f2540a` (all paced sections; 14 Dec action plan). The patch applies
cleanly on top (checked against 4f2540a).
Patch: `review/match_cuts/match_cuts.diff` (motion/src, tools/edit/assemble_film_v3.sh, render_queue/held/9p0_COIN-END_v01.sh and 9p1_COIN-DAWN_v01.sh, tools/coin/coin_dawn.py). Nothing committed; no code in the main tree was edited (only this doc and review/match_cuts/ are written there).
Previews: `review/match_cuts/<join>.mp4` (960x540, about 3 s each side of the join, no sound) + `<join>_sheet.jpg` (keyframes, time
from the cut). `<join>_BEFORE.mp4` is the same join cut from the current renders, for A/B. The previews were rendered just before the
merge. The merge touched none of the frames shown.

## Round 3 (14 Dec): J3 rebuilt in J2-B v3's grammar; J4-J6 and X2 judged

Geoff, on J3 (orb → globe) and the old cut it replaces: "what's with both of these sucking". J2-B v3 (dawn from orbit, with the
v3b smoothing) is approved and untouched here.

**J3 v3: the hand's light sets and the dawn breaks** (`J3_v3_dawn_into_P3.mp4`, `_BEFORE_AFTER.mp4`, `_sheet.jpg`). It uses the same
gesture as J2: the coin's lit rim becomes the limb, and the sun breaks over it. It is varied so it is not a copy:
- **Heads, not tails.** P2B's coin comes round to the hand and the sun (render 199 → 219) and hangs there. The coin no longer turns;
  the light moves.
- **0 → 0.5 s:** P2B's clip dissolves (eased) into COIN-DAWN3 frame 1. The new render is the same Blender coin
  (`tools/coin/coin_dawn3.py`: a new light and camera move only) in the same pose and light. The clip rides the plate's first
  camera move, so nothing ghosts.
- **Night crosses the hand.** The key slides round behind the coin on the right, so night crosses the hand from the left. **The orb
  in the hand holds the light longest**: the coin's own sun sets as the planet's rises.
- **The crescent forms on the rim's right shoulder** and the camera pushes it onto the Part Three limb. The comp maps the fitted rim
  (1300, 1705, R 984) onto the limb with its heat at the rim only (1291, 1670, R 942).
- **The sun breaks at +24°** (J2: at the crest), and the ignition runs mostly right to left along the limb. The card blooms in from
  the rim (`COIN_ENTER`).
- **Smoothness rules applied:** every fade is eased; no blend mode changes (the plate is screen-blended over black from its first
  frame, and the outgoing clip sits on top fading out); no blink or flash (the coin is lit, dimmed, and lit at the rim, never black).

Files: `cardout/CoinDawn3.tsx` (new), `p2b/Footage.tsx` (`Coin3`; the shot's 2-5 % push eases out over the dissolve),
`p3a/PartCard.tsx`, `cardout/variant.ts` (`j3` default `'dawn'`). New render: `render_queue/held/9p2_COIN-DAWN3_v01.sh` (1080p,
32 samples), to run after COIN-DAWN. The preview uses a 960x540, 16-sample render.

Open: the coin's crescent sits up to ~20 px above the limb on the far right for about 0.3 s before the ignition consumes it
(fine-tune RIM3 on the 1080p frames).

**The other joins, judged against that bar:**

| Join | Verdict | Why |
|---|---|---|
| J4 (P3B axis → Gap Ruler) | **keep** (round-1 build) | A real transformation of the chart's own object (the axis becomes the ruler), readable in one viewing, and it lands exactly on the card's frame 0. It is a graphic match, not a dawn, and that is right for a data Part; a rest between coin chapters. |
| J5 (P4 fusion pit → Part Five) | **plain cut** (now the default: `j5 = 'cut'`; `'heat'` keeps the old build) | The heat-vision filter plus dissolve is an effect, not a transformation. The pit has nothing that becomes the planet. The one real fix stays: the ITER time-lapse plays at 0.75, so its scene jump (source frame 151) never shows before the cut. |
| J6 (P5 orbit → Part Six) | **keep, improved (J6 v3)** (`J6_v3_orbit_into_P6*.mp4`) | It is the same Earth rig, so the climb is a true continuous camera move onto the card. In round 1 the 64° swing was packed into about 0.5 s (a whip). Now the climb starts under "ground", runs 2.6 s on a gentle S-curve, and the labels leave first. |
| X2 (Part Two card ruler → year line) | **keep** | It works inside one composition: the ruler visibly becomes the next shot's axis. Clean, and no effect. |

## J2-B v3: the rim ignites, done as a dawn from orbit (Geoff's pick, 14 Dec)

Geoff picked J2-B and asked for it to be done better. My own critique of v2 was that near edge-on there is little face to drop, so it
read as "the rim turns red and lands". v3 makes it a sunrise seen from the planet's night side.
Preview: `review/match_cuts/J2B_v3_rim_into_P2.mp4`, `J2B_v3_rim_into_P2_BEFORE_AFTER.mp4` (current film | v3) and `_sheet.jpg`.
Code: `cardout/CoinDawn.tsx` (new), `sectionC/SectionC.tsx` (j2 = 'dawn', now the default in `cardout/variant.ts`). The P2A card uses
`COIN_ENTER`, as before. New coin move: `tools/coin/coin_dawn.py` (the same Blender coin, blender_coin.py untouched, a new light and
camera only). Held job: `render_queue/held/9p1_COIN-DAWN_v01.sh` (1080p, 32 samples + denoise).

s = seconds before the cut:
- **2.5:** a cut on the coin, from c12_coin.mp4 to COIN-DAWN. Frame 1 continues C12 exactly: same camera, the coin where C12 has it,
  turning at C12's 36°/s. Edge-on still falls on "took".
- **2.5 → 0.9:** the light sets behind the coin. It starts at COIN-TURN's key position and swings round the right side, low, to
  behind. Night falls across the face as it turns its dark side (tails) to the lens. The camera pushes in and down along the coin's
  axis, with lens shift, until the lit top of the edge (the crescent) lies on the Part Two card's limb. In the comp, the fitted rim
  (centre 1289, 1885, R 1070) is carried onto the limb as it looks with heat only at the rim (1289, 1872, R 1024).
- **0.9 → 0.6:** the dark face hands over to the planet's night side (dark to dark; China's coast lights come up). The crescent stays.
- **0.78 → 0.5:** the sun breaks over the rim at one point, 4° right of the crest: a hard bead in the cards' palette (near-white core
  → amber → orange → red), flattened along the tangent, with no streaks or rings. It is gone by the cut.
- **0.65 → 0.05:** from that point the ignition runs both ways along the limb like a terminator. The card's heat rim is revealed by an
  angular wipe centred on the planet, and it consumes the coin's crescent as it goes.
- **Card 0 → 1.2 s:** the heat blooms inward from the burning limb (`COIN_ENTER`); the type arrives as on every card.

**For Geoff to decide:**
1. The dark face that turns to the lens is the tails (skulls) side, because the turn's direction is fixed by C12. Lit only by the
   environment it reads as night-side relief, not as skulls; the coin's heads face cannot be turned to the lens without reversing the
   turn.
2. A new render of the coin is needed: COIN-DAWN at 1080p (66 frames, 32 samples) before the film render. The preview uses the
   960x540, 16-sample test render.
3. The heat spreads from the sunrise point **along the rim**; the inward bloom on the card stays radial (the card's own bloom).
   Making the inward spread start from the same point would need a second Earth layer in the card's first second (CardExit); it is
   possible but not built.
4. At s ≈ 1.6 the tails face catches the key for about 0.3 s as it turns through the light, before night falls. That moment is the
   coin itself, not a graphic. Then, for about 0.5 s, the coin is lit only by the steel's sunrise reflections (env 0.4), and the comp
   lifts it ×6 so its relief sparkles like a night side instead of going to black. With the light set earlier (`--lf`), the skull
   glint gets shorter but the black stretch gets longer.
5. The coin's reeded edge reads as a beaded line in close-up. The comp blurs it into one line of light (up to 5 px) as it reaches the
   limb. At 1080p, check that it does not read as a dotted mark.

## v2 (14 Dec, after Geoff's review of the previews)

Geoff: J2 was "very weak; it needs to be way more transformative". The v1 coin rim was laid on the limb and blended across, which read
as a cross-fade. v2 makes the transformation the event: the coin's own pixels turn into the planet, in about 2.5 s, readable in one
viewing. New file `cardout/CoinMorph.tsx`. The variant is picked in `cardout/variant.ts`; the defaults are the recommendation.

| Option | What you see (s = seconds before the cut) | Preview |
|---|---|---|
| **J2-A, the face becomes the planet (recommended for Part Two)** | The coin comes round to heads (the hand and the sun) on "version" and stays. s 2.5 → 1.3: the camera pushes in as the steel heats through the cards' thermal palette. Then the face erodes by its own brightness: recesses first, then relief, then the rim. What shows through is the planet, in the same palette, its disc locked to the coin's circle. s 1.3 → 0: the planet's own camera descends from that whole-globe view onto the card's limb. The card itself is unchanged (full heat at frame 0). | `J2A_face_into_P2*.mp4`, `_sheet.jpg` |
| **J2-B, the rim ignites** | The coin hangs 10° short of edge-on. Its lit rim ignites (red-orange, everything else burns away) and sweeps down onto the horizon while the dark face drops out of frame. The rim becomes the limb, then the heat blooms inward on the card. | `J2B_rim_into_P2*.mp4` |
| **J3, the orb in the hand becomes the globe (Part Three, a variation)** | The coin comes round to the hand-and-sun face and stays under "where the luck holds as well". s 2.6 → 1.4: the camera dives at the orb the hand holds as the coin heats. The orb opens from its centre into the globe (the planet's disc locked to the orb's circle). The hand and the rays erode and fly past the lens while the globe's camera descends onto the Part Three card. It rhymes with the opening, where the camera pushes into the same sphere (P1-004a → the burst). | `J3_orb_into_P3*.mp4` |

Each option comes with `*_BEFORE_AFTER.mp4` (current film | v2, side by side) and a keyframe sheet. My pick: **J2-A + J3**. They
are one idea told twice with a different gesture: the whole face becomes the planet, then the small globe in the hand becomes the
planet. J2-B is the weaker of the two J2 options: near edge-on there is little face to drop, so it reads mostly as "the rim turns red
and lands". (`J2_coin_into_P2.mp4` and `J3_coin_into_P3.mp4` are v1, kept for reference.)

How it works (all three): the coin clips are re-timed in code as before (no new coin frames). One SVG filter maps the coin through
the cards' palette and turns pixels darker than a rising threshold transparent (`HeatErode`). The planet underneath is the next card's
Earth (`CardLead`). In A and J3 it starts as a whole-globe view (the card's face seen straight down from altitude 1.82, disc radius
440 px at frame centre), scaled with CSS so its disc sits exactly on the coin's circle, the orb's or the face's (measured: face r 333 px,
orb r 72-74 px). Then that Earth's own camera moves to the card's altitude, pitch and lens shift, so the last frame is the card's frame 0.
Risks: the orb is enlarged about ×6 before it opens (soft, but it is already heat-mapped by then). The erosion edge is luminance-keyed,
so it follows the relief: that is the point, but very dark recesses go first even at the rim.

## The ending (Geoff's decision, 14 Dec)

Order: **P7 → COIN-END → end.** COIN-END (`motion/src/ending/`, new composition, own entry) replaces the HALDANE card section and the
assembly's 2.5 s fade (`tools/edit/assemble_film_v3.sh`: order changed, the graph's hold and fade removed; the film ends on COIN-END's
own black).
- **Plate**: COIN-LAND v2 (`tools/coin/coin_land.py`, main's version, copied unchanged into the diff): the coin drops in, strikes at
  1.0 s, hops at 1.42 s, rises onto its edge at 1.66 s, then spins with a lean that keeps changing side. The render's CUT_S is 12.4 s.
- **Layout**: the coin spins in the right third. The plate slides 330 px right (coin centre ~x 1330, about 430 px tall), and its left
  520 px fade to black, so the floor's light falls away under the type. Haldane's line sits in the left column (x 150, top 330, width
  780, Newsreader italic 60 px, 4 lines, as the old card set it), with the citation at y 740 (F_MACHINE 28 px). Everything is above
  y 880.
- **Timing**: 0–5.4 s the coin alone (drop, strike, hop, the spin finds its rhythm). Quote fades in 5.4 → 6.4 s, citation 6.6 → 7.4 s.
  It holds over the spin and the wobble to **12.4 s: a hard cut to black** with the quote still up, before the coin falls either way.
  The quote is on screen 7.0 s, fully legible about 6 s (17 words). Then 2.0 s of black; the composition is 14.4 s.
- **Grade**: P7-028's dawn, a warm overlay from screen right (light from the future) that warms only what is lit, true blacks, and a
  3.5 % push toward the coin.
- **Sound**: `sfx/coin_ping_v1.mp3` (an existing take) on the strike (1.00 s) and the hop (1.42 s, −8 dB), then silence to the cut.
- **Render**: `render_queue/held/9p0_COIN-END_v01.sh` (held until renders/coin/COIN-LAND has 298 frames): PNGs →
  public/p7/coin_land.mp4 → the composition → the ping mix → renders/P7/COIN-END_v01.mp4.
- **Prototype**: `END_coin_haldane_test.mp4` + `_sheet.jpg`, built from the low-res test frames (COIN-LAND_v2test, every 4th frame
  held, so the motion strobes). It checks layout and timing only.

## How joins work, and the rule that follows

`tools/edit/assemble_film_v3.sh` concatenates the section renders end to end (10 ms audio fades, no picture transition). So every match
is built **inside the outgoing section's last frames**, and those frames end on **exactly the incoming card's frame 0**:

- `cardout/faces.ts` (new): each card's approved Earth (face, drift, span) in one place. The cards now read it (same numbers).
- `cardout/CardExit.tsx`: `CardLead` draws the next card's Earth at negative Part time in the previous section. The card drift curve
  is extended back before frame 0 at its starting rate, so A's last frame and the card's frame 0 are one continuous shot. Two optional
  card props: `enter` (heat blooms in from the rim, or the planet rises out of black) and `keep` (a layer that does not fade with the
  type, used for the ruler exits). Cards without them render exactly as before.

The narration does not move. Every change sits in the silence after a section's last word (2.0 s tails, SECTION-C 1.5 s) and before
each card line (every Part line starts at 1.0 s; P7's L135 starts at 3.5 s). Nothing new goes below y 880.

## Summary

| Join | Now | Proposed | Length | Status |
|---|---|---|---|---|
| In P1 (inside OPENING) | coin → burst → title → card, continuous | keep | – | good |
| **In P2** (SECTION-C → P2A) | coin edge-on, hard cut | **v3 (Geoff's pick, J2-B): dawn from orbit, the rim ignites from one point** (v2: J2-A, J2-B) | 2.5 s | **prototype J2-B v3** |
| **In P3** (P2B → P3A) | coin dips to black, cut | **v2: the orb in the hand becomes the globe** | 2.6 s | **prototype J3** |
| **In P4** (P3B → P4) | lifespan chart, hard cut | **the chart's year axis becomes the Gap Ruler** | 1.9 s + 0.9 s | **prototype J4** |
| **In P5** (P4 → P5) | ITER pit, hard cut | **the pit goes to heat vision and dissolves into the card** | 2.0 s | **prototype J5** |
| **In P6** (P5 → P6) | orbital limb, hard cut | **the camera climbs off low orbit onto the card** | 2.0 s | **prototype J6** |
| In P7 (P6 → P7) | placeholder, ~5.5 s without words, cut | coin lead-in (coin thread), or ground → orbit | 2 + 2 s | designed |
| Out P1 | dissolve into the teacher (continuous) | keep | – | good |
| **Out P2** | type fades, dissolve | **the Gap Ruler slides onto P2-002's year line** | ~1.5 s | **prototype X2** |
| Out P3 | dissolve into the cubes | keep (no honest match) | – | keep |
| Out P4 | dissolve into the sunset power lines | sit the footage's sunset on the limb | 1.0 s | designed |
| Out P5 | dissolve into the workers | hard cut on L105 | 0 | designed |
| Out P6 | limb → measured globe | keep (approved) | – | good |
| Out P7 | dissolve into "the runs that went badly" | the Gap Ruler becomes that chart's time axis | ~1.5 s | designed |
| **End of film** | coin falls out of frame; fade on the Haldane card | **COIN-END: the coin lands and spins, Haldane read over it, cut to black at 12.4 s** | 14.4 s | **prototype** |

## In-joins

### J2 v1 · SECTION-C → Part Two: the coin's rim becomes the limb (superseded by v2 above)
Now: C12 (`sectionC/c12_coin.mp4`) turns edge-on on "took", runs 1.5 s, then hard-cuts to the card at full heat.
Frame by frame (s = seconds before the cut):
- Up to the heads face-on (COIN-TURN render frame 73, on "version"), the clip plays as cut.
- From there, the turn **decelerates** (an exponential ease that never stops). At the cut the coin hangs 10° short of edge-on (render
  105), where it reads as a bright arc over a dark back face: the shape of the limb. Measured: the coin's arc at render 105 (≡ 249) has
  a circle-fit radius of 718 px. Part Two's limb: 1044 px, crest at (1289, 834).
- s 2.0 → 0: one eased camera move, a ×1.45 push and a tilt down, until the arc lies on the limb (same crest, same radius).
- s 1.0 → 0.25: the card's Earth rises underneath, its heat only a burning rim (heatR 0.2). The coin is screen-blended, so its black
  is see-through.
- s 0.75 → 0: the coin fades off its own rim. The last frame is the card's frame 0.
- Card 0 → 1.2 s: the heat blooms inward from that rim to the approved card (`enter = COIN_ENTER`). The type arrives as before.

Files: `cardout/CoinLead.tsx` (new: re-timing, camera, hand-over), `sectionC/SectionC.tsx` (C12), `p2a/Card.tsx`, `CardExit`, `faces.ts`.
Risk: edge-on no longer lands on "took" (the coin is still closing on it). The turn is re-timed in code from the existing clip, with a
linear blend of neighbouring frames (as coin_c12.py does). No new coin frames. The cool steel grade meets the warm limb, which reads as
dawn arriving. The coin is enlarged ×1.45 from 1080p, so it softens in the last second, under the dissolve.

### J3 v1 · P2B → Part Three: the coin's rim becomes the limb (superseded by v2 above)
Now: the coin turns past edge-on and dips to black over 1.2 s as the skulls start to come up, then a hard cut to the card.
Proposed: the same machinery as J2. Up to the hand-and-sun face (render 217, "where they do"), the coin turns exactly as coin_fit.mp4
did (now drawn from `p2b/coin.mp4` at the same 121/185 rate, in code). Then it decelerates and hangs at render 249 under "where the luck
holds as well": the coin holds while the luck holds. The 2 s tail is the camera move (×1.36 onto the Part Three limb, crest (1293, 736),
R 975) and the hand-over. No dip to black, no skulls.
Files: `p2b/Footage.tsx` (Coin), `p3a/PartCard.tsx`. Risk: low. coin_fit.mp4 is no longer read (keep the file).

### J4 · P3B → Part Four: the chart's axis becomes the Gap Ruler (prototyped)
Now: the Ageing chart ends on its own payoff ruler (2026–2046), then a hard cut to the card.
Proposed:
- s 1.9 → 1.3: everything except the year axis clears (title, bars, the today marker, the dashed payoff).
- s 1.6 → 0: the axis slides from y 760 to 810 and re-spaces from 2026–46 over x 230–1720 to the card's 2026–42 over x 160–1760. Ticks
  go from 12/6 to 14/7 px and labels from 20 to 26 px, with the keyline added. Years after 2042 slide off and fade.
- The last frame is the card's ruler on black. On the card, the ruler is already up at frame 0 (`carry`), and the planet rises out of
  black under it in 0.9 s as the heat blooms from the rim. The gap bar, brackets and crossover labels arrive as on every card.

Files: `p3b/Charts.tsx` (Ageing `end`), `p3b/P3B.tsx`, `p4/PartCard.tsx`, `type/HeatFrames.tsx` (`carry`). Risk: low.

### J5 · P4 → Part Five: the fusion pit's heat becomes the planet's (prototyped)
Now: the ITER pit time-lapse, then a hard cut. **Found:** the time-lapse has a scene jump at source frame 151 (6.3 s). At rate 1 it
fell about 2 s before the cut.
Proposed:
- The clip plays at 0.75, so the jump is never shown. The push goes from 4 % to 10 %.
- The label and the source line leave at s 2.0.
- s 2.0 → 0.9: the footage goes over to the cards' heat vision: luminance mapped through the cards' SPACE palette by an SVG filter.
- s 0.9 → 0: it dissolves into the Part Five card's frame 0 (full heat, card unchanged).

Files: `cardout/HeatLead.tsx` (new), `p4/shots.tsx` (shot 031), `p5/Code.tsx` (its face now comes from faces.ts).
Risk: on real footage the thermal look is strong. If it reads as an effect, shorten it to s 1.4 → 0.7. This shot is the pit, not
plasma, so the brief's "glow" is not in it. The heat-vision dissolve is the honest version of glow → card.

### J6 · P5 → Part Six: the camera climbs off low orbit onto the card (prototyped)
Now: the P5-032 beam over the Sahara limb from low orbit, then a hard cut to the Part Six card's limb.
Proposed:
- After "ground.", the labels leave (s 1.7 → 1.2).
- s 2.0 → 0: the camera climbs in one eased move: altitude 0.12 → 0.98, pitch 58° → 28°, heading 95° → 78°. The view turns from
  Iberia and the Sahara to the Arabian Sea, and the lens shift moves onto the card's.
- s 1.5 → 0.3: the heat blooms out of the limb on the way up.
- In the last 0.3 s the picture hands over to P6's own Globe shader at the same camera. The last frame is P6's frame 0; P6 is unchanged.

Files: `p5/Code.tsx` (Orbit), `p6/Card.tsx` (exports `CARD6_AT0`).
Risk: a 64° swing in 2 s is brisk, and most of it happens in about 0.5 s. To tune it: start the climb at s 2.6 (under "to the ground"),
use a sine ease, or keep P5's face and let P6's own pull-back do the swing.

### J7 · P6 → Part Seven (designed)
Now: the P6-026b placeholder holds through the 2 s tail. P7 opens on the card, with L135 at 3.5 s. That makes about 5.5 s without
words across the join.
- **Option A, the coin thread (recommended under the new direction).** Part Seven is "the runs that go badly, and the one that goes
  well", and the coin is its emblem. Lead in exactly as J2/J3, onto the fully risen limb (crest (1318, 354), R 682). Use the only stretch
  of COIN-TURN no scene uses yet: render frames 131–162 (the tails face turning toward edge-on), re-timed to land 10° short of
  edge-on. Needs: `LIMB[7]` in CoinLead, `enter={COIN_ENTER}` on `p7/Card`, and that stretch cut from COIN-TURN_v01 into
  public/p6 (an ffmpeg trim, no render).
- **Option B, ground → orbit (Geoff's earlier pick).** Once the still arrives, the last 2 s of P6 push back off it. The P7 card's
  Earth (CardLead) starts at altitude 0.01 over the still's latitude and climbs to the card's 1.1 in the card's first 2 s (needs an
  `enter.climb` in CardExit). The still's horizon must be level.
- Also: P7's card exit is hard-coded (E 3.2, N 5.7) from when L135 started at 1.0 s. With L135 now at 3.5 s, the type fades just as the
  voice starts. Re-check E and N against the paced line.

## Out-joins
- **Out P1:** the card dissolves into the teacher clip across the OPENING/SECTION-A boundary (one continuous shot). Keep.
- **X2 · Out P2 (prototyped):** the Gap Ruler does not fade with the type.
  - From E+0.1 to N−0.85 it slides from y 810 to 640 and re-spaces onto P2-002's year line (today → 2041 over x 210–1710), its
    ticks turning to hang 10 px down. Its labels, gap bar and brackets leave as it moves.
  - The card's dissolve then hands over to Stretch's own line in the same place. Stretch's 0.5 s draw-in is removed, because the card
    hands its line over.
  - Files: `p2a/Card.tsx` (ExitRuler), `p2a/Stretch.tsx`, `type/HeatFrames.tsx` (Ruler `morph`, `ruler={false}`), CardExit `keep`.
- **Out P3:** the cooled limb (city lights) dissolves into the green "thinking work" cubes. Shape and idea have nothing in common:
  keep the dissolve.
- **Out P4:** the card goes into power lines at sunset. During the 1 s dissolve, start the footage at ×1.08, offset so its sunset band
  sits on the limb's crest (y ~640) with its sun under the card's first light, then let it settle to its own framing over 1.5 s.
  File: `p4/shots.tsx` 002. Small gain, low risk.
- **Out P5:** Earth to construction workers has nothing to match. A hard cut on L105's first word reads better than the 1 s dissolve
  (optional).
- **Out P6:** the approved limb → measured globe. Keep.
- **Out P7:** the ruler's cursor already stops at "around 2040", and the next chart ("the runs that went badly") has a 2027–2040 time
  axis near the bottom (y ~860). Morph the card's ruler onto it as in X2 (`keep` + Ruler `morph`). Keep its labels above y 880.

## The coin as the thread through the chapters

Today the coin carries the opening (flick → burst → Part One). With this patch it also opens Part Two and Part Three. The proposal
keeps the rule: one asset, each appearance a different stretch, never the same frames twice.

| Moment | The coin | Source |
|---|---|---|
| Into Part One | flicked up, hangs; its face becomes the burst's first circle | exists (P1-004 / 004a) |
| Into Part Two | its rim lands on the limb (J2) | c12_coin.mp4, re-timed |
| Into Part Three | its rim lands on the limb (J3) | p2b/coin.mp4, re-timed |
| Into Parts Four, Five, Six | no coin: keep the data matches (axis, heat, orbit). A mantra needs rests, and these are the film's own images | – |
| Into Part Seven | its rim lands on the fully risen limb (J7 A) | COIN-TURN 131–162, the last unused stretch |
| The close (P7-028) | "the coin is still in the air": it falls out of frame edge-on | exists (render 284–335) |
| **The last image** | **it lands, spins on its edge, wobbles; cut to black** | **COIN-LAND (below)** |

**Variant B, the coin at every card** (action plan D2: "the coin returning at every chapter card"). Parts Four, Five and Six would
also enter from the coin's rim. That needs three short new renders of the same Blender model (one per card, each a 3 s move with a
different face or angle, about 72 frames each, made the same way as COIN-LAND), because there are no COIN-TURN frames left to cut. It
also gives up the axis, heat and orbit matches (J4–J6), or puts them second (the coin's rim → limb, then the ruler or the climb). My
recommendation is variant A: coin at Parts One, Two, Three and Seven and at the end, with the data matches in the middle, plus at most
the two short spoken callbacks the plan proposes (end of Part Three, end of Part Five) where the coin is absent.

So in variant A the coin opens the film, opens three chapters with the same gesture (its rim becomes the dawn limb: this is the dawn the coin
decides), stays out of the three middle chapters, and closes the film twice: still in the air, then landing. If Geoff wants the coin at
every card, the only honest source is more renders of the same Blender model (below). Re-using COIN-TURN frames would break the
no-reuse rule.

## The last image: the coin lands and spins on its edge (first proposal; superseded by "The ending" above)

**How the coin is made.** It is one Blender model, built by `tools/coin/blender_coin.py`: the approved faces become height maps and a
displaced relief, with reeded steel, the sunrise environment, the key and rim lights and the 100 mm lens. Every coin shot so far is a
render of that model with its own move: P1-004 (the flick), P1-004a (the hang), and COIN-TURN (the 14 s constant end-over-end master
that every later scene cuts a stretch from). **COIN-TURN cannot land or spin on its edge**: it only turns end over end in the air, and
all of its stretches are now in use.

**Proposal: an honest new move of the same asset.** `tools/coin/coin_land.py` (new) runs after blender_coin.py in the same Blender
call, so the model, faces, materials, lights and lens are untouched. It adds a matte near-black floor and puts the lens at floor level
(6 mm up, 0.32 m away). Blender 5.3.1 is installed here, so the move was tested.
- 0 → 1.0 s: the coin drops into frame, still turning end over end at COIN-TURN's 60°/s. It is the coin that fell out of the bottom of
  frame in P7-028. It arrives upright.
- 1.0 s: it lands on its edge, with a 14° jolt damped in 0.4 s. `sfx/coin_ping_v1.mp3` (an existing take) plays on contact.
- 1.0 → 6.9 s: it spins about the vertical at 2.6 turns/s, slowing, so heads, edge, tails, edge flicker past the lens. As the spin
  dies the lean grows (2° → 24°), so the coin swings toward the lens (heads) and away (tails), each swing quicker: the Euler's-disk
  wobble.
- 6.9 s: **a hard cut to black** while it is still wobbling. Then 2 s of black and silence, and the film ends.

**Edit.** The action plan (D7) orders it as P7-028 (the coin falls out of frame, "still in the air") → **COIN-LAND** → hard cut to
black (1.5 s) → the Haldane card on black → end. The coin is then the last *image*, and the card is the last text. If Geoff wants the
coin to be literally the last frame, swap them: Haldane → COIN-LAND → black (2 s) → end. Either way: in `assemble_film_v3.sh`, add a
`P7 COIN-LAND` section (a small Remotion composition that plays the encoded clip in P7-028's dawn grade, with coin_ping_v1 on the
contact) in that order, and replace the final 2.5 s fade with the hard cut plus the black pad. Note: the film currently ends on the
coin's skull face, a resolved image (action plan, story editor). This ending removes that.

**Cost.** Free, CPU only. Full quality is about 165 frames of Cycles at 1080p: overnight on the PC at 96 samples, about half that at
48 samples with denoising. The full render uses `--exposure -0.7` (in the test, a face square to the key blew out, as it did for
P1-004a).

**Motion test.** `review/match_cuts/END_coin_land_test.mp4` and `_sheet.jpg`: 25 % size, 8 samples, every 3rd frame held. It checks
the move only, not the look. The every-3rd sampling makes the spin strobe.

**This needs Geoff's yes**, because it is a new render of the coin (not a new design). If the rule means no new coin renders at all,
the closest honest version is **the teeter**. Continue P7-028's own clip (`p7/coin_dawn.webm`) past the frame where the coin leaves:
time-remap its approach to edge-on forward and back with a growing swing, so the coin rocks toward heads, then tails, then cut to black
on edge-on. It never touches a floor (no landing, no spin), so it reads as "balanced on a knife-edge in the air", not "landed".

## Risks and checks before merging
- Re-run the previews after any further VO change. The new timings are relative to section ends and card frame 0, so they follow
  automatically.
- Main has since added assets/mj_v9/erw_quarry.png (the P6-026b quarry still): J7 option B can be built on it once it is placed.
- `faces.ts` imports vo/P3/lines.json for Part Three's span, as the card already did through CARD_N.
- The outgoing sections now render one extra Earth in their last 0.9–2 s (cheap). No new media in public/, no paid generation.
- Not yet seen at full resolution: the coin enlarged ×1.36 / ×1.45 in the last second of J2/J3 (it sits under the dissolve).
