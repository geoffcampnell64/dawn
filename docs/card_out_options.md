# Part cards: the way out (Geoff, 10 Dec: "fade out of it without that hard cut")

Reel: `renders/review/CARD-OUT-TEST_v01.mp4` (job 49; `motion/src/cardout/CardOut.tsx`). Each option replays the Part Two card's exit into P2-002 (the campus), Part time 2.0 → 8.5 s, with the voice where it falls.

## The problem and the rule
The entry is one move: dawn limb, heat blooms out of it (2.6 s), type. The exit is a hard cut from near-black to a bright golden-hour aerial.

Every Part: the card line ends at E, the next starts at N = E + 2.5 s. **The exit lives inside that breath.** The type leaves first (E+0.2 → E+1.0). The new picture is settled by the first stressed word (P2: "twenty twenty-seven", N+0.4).

| Part | E → N (s) | First shot |
|---|---|---|
| P1 | L17 → L3 | classroom, teacher |
| P2 | 3.93 → 6.43 | campus aerial, low sun, high horizon |
| P3 | 3.27 → 5.77 | sunlit blackboard |
| P4 | 3.19 → 5.69 | power lines and plant at sunset |
| P5 | 3.43 → 5.93 | dockers, low sun |
| P6 | 3.19 → 5.69 | already continuous (pull-back to the measured globe) |

## Options (P2 seconds; N = 6.43)

**1 Cool-down: the entry reversed.** 4.15–4.95 the type fades. Under full heat, the sun slides to just behind the limb (unseen). 4.3–5.9 the heat recedes into the limb, centre first and edge last. The true-colour Earth returns with first light behind the limb, the image the opening's title sat on. 5.7–6.7 a slow dissolve to the shot.
*Every Part:* independent of the first shot.
*CPU:* ~0.4 s more Earth, 1 s of two layers. Negligible.

**2 Breath: through black.** The type fades. 4.35–5.55 the Earth exhales to true black, 6 frames of black, then 5.8–6.65 the shot opens on "It's".
*CPU:* the cheapest option.
*Risk:* the black is a gap (house rule: none), acceptable only as Part punctuation. It says "chapter over" rather than "the film continues".

**3 Isotherms: the shot arrives in heat and cools.** The type fades. 4.5–5.5 the heat Earth dissolves into the first shot seen through the cards' heat ramp (an SVG luminance → SPACE-palette filter). 5.35–6.95 the shot cools to true colour one isotherm at a time: sky and roofs first, shadows last.
*Risk:* it is the most designed option, and it breaks the colour rule (heat = planet) on a campus. On people (P1, P5) it reads as surveillance thermal imaging.
*CPU:* about 1.3–1.8x frame time over ~2.5 s.
*Where:* P4/P6 at most.

**4 Descent: through the card to the horizon.** 3.9–6.5 the camera keeps moving: the type swells 12% and fades as we pass it. The camera drops (altitude 0.62 → 0.15 Earth radii) and tilts down until the limb flattens onto the shot's hazy horizon. The heat cools on the way down and the city lights dim. 5.75–6.55 the shot dissolves in on the matched line, its push already running.
*Strength:* the most cinematic option: a match on shape, and the camera never stops.
*Needs:* a high horizon at low sun. P2, P4 and P5 fit; the P1 classroom and P3 blackboard don't.
*CPU:* like option 1. At low altitude the night-lights texture goes soft, so the lights are dimmed.

## Recommendation
- **Option 1 on every card (P1–P5).** The same move each time, so the cards rhyme as the opening does.
- **Option 4 as the variant for P2/P4/P5** if Geoff wants the camera to carry on.
- **P6 keeps its pull-back.**
- **Option 2** is the fallback. **Option 3** only on request.

## Knock-on edits
- **First shots start earlier.** Each first shot starts ~1 s earlier, under the dissolve. P2-002's clip is 5.04 s and its slot grows to ~5.3 s: play it at rate 0.9, or start the next shot later. Check the same for P3/P4/P5.
- **One shared exit.** A single `CardExit` (props E, N) replaces each card's bare Sequence end; the next Sequence overlaps by ~1 s.
- **P1 needs a join fix.** Section A is a separate composition, so render its first second into OPENING's tail, or join the two with ffmpeg xfade.
