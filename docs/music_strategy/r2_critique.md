# R2 critique: what is wrong with the music strategy before money is spent (15 Dec 2026)

Reviewed: r2_strategy.md and music/spotting_v2.csv, against brief.md (the 15 Dec revision). Evidence comes from vo/*/words.json through tools/music/spot/timing.py, from tools/edit/contrast_check.py, from ledger/generations.csv and from music/plans/aud/. Nothing was generated.

## The finding that changes most of the rest

The mix rule and the narration's pacing combine so that the music almost never plays above its ducked level. Speech spans are padded 0.15 s before and 0.30 s after each word and merged when less than 1.2 s apart (section 6). The re-paced VO uses line gaps of 1.1-1.5 s (vo/*/lines.json note). After padding, nearly every line gap falls under 1.2 s and merges. I ran the strategy's own span rule over all 40 cues:

| Measure | Result |
|---|---|
| Cue time that counts as speech | 99% |
| Gaps of 1.2 s or more inside cues | 9, totalling 15.5 s (five of them are the card stings) |
| Raw word gaps of 1.0 s or more inside cues | 27; 1.65 s or more: 6; 2.5 s or more: none |

So for about 30 of the 31 scored minutes the music sits at the 23 LU duck plus an extra 6 dB cut in 1-4 kHz. Everything the strategy puts "in gaps" lands under speech: the melodies, bells, anvil and motif statements, and the rise of 8-12 dB. That includes HUMAN at P3-B1 46.13 ("age." ends 48.08, "Tuberculosis" starts 48.09), the DAWN peak at P2-B2 72.72 (a 1.27 s gap), the anvil at P5-1 69.47 (it lands on "By" at 69.51) and both Crossings (P1-B1 64.60, P7-3 196.65). Most of the variation Geoff asked for would therefore be inaudible in practice.

## 1. Geoff, the filmmaker

**Does it honour the flexible contrast rule? No. It brings the hard gate back in four places.**
- Section 6 sets a continuous target: music plus Foley "at least 23 LU under" the voice, with the gain recalculated every 100 ms. Since 99% of cue time is speech, this limits the music's level permanently, which is exactly what Geoff said he did not want ("not in a way where we're permanently limiting the loudness of the music").
- The delivery gate requires a median of 23 dB or more and the worst 5% at 20 dB or more. Under that gate, 95% of speech must clear 20 dB. The brief only blocks spans over 2 s below 10 dB, and asks for a listen below 15 dB. The checker already implements those tiers and exits with an error only at 10 dB.
- "Things that never change" says "The voice is always at least 20 dB clear while he speaks." That makes 20 dB a floor, when the brief calls it a target.
- No exemptions are named. The brief and the tool's `--except` option both allow designed moments, yet the strategy writes "sustained Foley under speech follows the speech rule". All six Foley features happen under narration: the actuator runs under "the motors, gearboxes, batteries and sensors", every coin window runs under words (C 102.3-110.7 to 109.62, P2B to 312.42, P3B to 284.83, P7 to 245.71), and the panel is under P4-3, which is 100% speech. The coin would be ducked 23 dB under the voice, and the bed 8-12 dB below that again. The result is the reverse of "the Foley must be the feature".
- The comparison that matters: Geoff liked C at a median of 14 dB and asked for more dimension, not less volume. A 23 dB target is 9 dB quieter than the test he liked.

**Decorative rather than meaningful.**
- The rule "never more than 30 s without an audible change" (section 3) produces change because time has passed, not because the argument turned. That contradicts the governing rule.
- Several sync points simply illustrate numbers or words under speech: P1-A2 81.87 (an octave jump on "twice as fast"), 115.35 (a second pulse on "10 times"), P3-A2 66.44 (a note added each bar), P6-3 198.52 (pizzicato "droplets" on "falls on rocks"), P4-5 (a filter opening for "light replaces copper"). At -23 dB nobody hears them. If they were audible, they would draw attention to themselves.
- Some devices exist only on paper: the MACHINE cell "shifts against the bar" in 4/4 and 6/8 and "locks" in 5/4, and every Part has its own mode. Under a ducked bed no listener will hear either, and a text prompt cannot control a cell at note level.
- The six Part guests (bass clarinet, quartet, harp, tuba, vibraphone, alto flute) are fine as variety. Only the solo cello and the quartet carry a claimed meaning that a viewer could hear.
- The brief named the ondes Martenot in the synth palette. The strategy drops it without giving a reason, although it is the electronic instrument closest to a singing voice: an exact fit for "the machine plays the human phrase".

**Budget: is 57 min and 51,400 credits justified?** The plan is affordable only if the price really is 900 credits per minute. That price is still unmeasured: the ledger shows the 14 auditions already ran (15 Dec, music_v2_5) with "no cost header". At twice the price, the plan costs about 103k and exceeds the 85k. The Foley pass does not limit the budget, since the ledger's sound-generation rows cost 17 credits each.

The value is the weak point. About 30% of generated minutes are overhead (29 min placed, 37.6 generated). The retake allowance of "one in three cues once" is contradicted by the only precedent: the opener needed three takes (OPEN_score_v1-v3). Many of the credits would also buy detail placed under speech, where it cannot be heard.

A leaner plan with the same message would cost about 40k:
- about 30 cues: drop P1-A1, P3-B2 and P5-3 (the strategy's own cut list), plus P2-B1 and P4-5, and merge P4-3 with P4-4;
- the syncs that matter, about 90;
- retakes released Part by Part from the measured rate;
- no stem reserve, since our palette lands mostly in "other" (r1_producer section 2).

That is about 43 generated minutes, roughly 39k credits.

**Stale facts in the strategy.** Section 7 treats the audition as the next paid step, but it has already run. Chunk rule 8 says gen_cue.py discards song-ids, but it now saves them and the audition used v2.5. Chunk rule 7 plans to condition on "a 20-30 s range" of each audition take, but the takes are 14-15 s with options of 5-7 s each (music/plans/aud), so a reference can be at most 7 s.

## 2. A first-time viewer on headphones on a bus

**What survives the bus.** Bus noise is concentrated in the low frequencies. Under speech, the strategy keeps "low and high registers" and carves 1-4 kHz. In practice the low body is masked by the engine, and much of the "high" material the prompts ask for sits inside the carved band: violin harmonics around A6 are near 1.8 kHz, and sul ponticello tremolo sits mostly at 2-6 kHz. On ordinary earbuds without noise cancelling, the score under speech is close to inaudible. Meanwhile the RISK motif lives in the double basses and in sub-bass beats, which earbuds barely reproduce, so P2-A4 169.04, P4-2 40.25 and P7-1 27.93 will not read as risk.

**Where it distracts.**
- The anvil at P5 69.47 rings into "By the mid-twenty thirties".
- Timpani falls under words: P4-6 268.43 "settles the physics" and P7-2 180.75 "continents, oceans and clouds".
- The sul ponticello tremolo at P2-A4 179.69 sits in the consonant band during the fastest list in the film.
- At P4-3 86.64, the sequence and tuba enter 40 ms after the panel Foley window closes, on the narrator's first syllable: three events within 50 ms.

**Where it confuses.**
- Micro dropouts sound like audio faults: P3-A1 to P3-A2 has 1.2 s of nothing (55.69 to 56.88), P4-3 to P4-4 also 1.2 s (135.67 to 136.89), and P7-2 to P7-3 has 1.84 s.
- P2A stops and starts within seconds: out at 58.10, back at 63.58, out at 85.60.
- The Ending card is the only silent card after five cards with stings, so it can read as a dropout rather than a statement.

**Where it is too sparse.**

| Span | Length | Comment |
|---|---|---|
| SECTION-A 122.40 to SECTION-B 45.31 | about 90 s with no score | Crescendo Foley, then L19 dry, at minute 5-6, where YouTube retention matters most. |
| P7 43.79-116.64 | 73 s | The call to action can be dry, but the argument turns at "Beyond all of that" (97.12) and music arrives 19.5 s later, mid-paragraph on "Every child". |
| P6 68.59-119.10 | 50 s | Includes L127's remedies ("Superintelligence helps first", 82.47) told dry, while P2-B1 gives the first remedy "a brighter mode". The film is inconsistent about remedies. |
| P5 158.54-206.57 | 48 s | The water remedy (166.77, "About two billion") is told dry. |

**Do the synth stages read?** Only on paper. Timbre (sine, analog, FM, wavetable, granular) lives in upper partials, which are carved and ducked under speech. The only places a stage is clearly heard are the card stings, and P4-S and P6-S have no synth at all. Stage 4 also runs across Four, Five and Six (about 14 minutes) and "recedes to a haze" in Six, so the viewer hears no growth for the second half of the arc.

**One film?** Mostly yes: the root of D, the core band and the DAWN figure on every card hold it together. The risks are six guests, six tempo and metre grids, each Part conditioned only on its own first cue (so the palette drifts from Part to Part), and an ending that splices v2.5 audio into the opener's v1 audio.

## 3. The mixer and producer

**Can v2.5 deliver it?**
- **Chunk minimum.** Chunks must be 3-120 s (r1_producer). 17 sync segments are under 3 s, including P5-1 69.47-69.51 (0.04 s), P1-C1 82.54-82.94 (0.4 s), P3-B4 275.23-276.20 (0.97 s), P4-6 268.43-270.10 (1.67 s), P1-B1 64.60-66.37 (1.77 s), P3-B1 46.13-48.09 (1.96 s) and P2-B3 294.74-296.99 (2.25 s, the deceptive cadence). build_v2.py checks the snapping and the Foley windows but not this minimum.
- **The Crossing cannot happen as written.** It asks for "one note per bar" at 92 BPM (2.6 s a bar), yet the sine must pass the cello on "pass" 1.77 s after the start, which is inside the first note. This is the film's spine.
- **Note-level wording.** Wording such as "D, A, B, then high D" or "D E F-sharp A E against the bar" will not be followed note by note. Motif identity has to come from conditioning, and the references are at most 7 s long.
- **The motif session.** One 45 s generation with five palettes (stage 2 synth with bass clarinet, harp with FM, tuba with timpani, vibraphone, alto flute) will bleed from chunk to chunk at the default context adherence. Separate short generations cost the same per minute.
- **The opener splice.** OPEN_score_v3 has no saved song-id (generated on music_v1 on 9 Dec, before song-ids were kept, and there is no .json beside it), so nothing can be conditioned on it. Its key and tempo are not verified; the plan checks only onsets.
- **Seeds.** A fixed seed only helps when the plan is identical. It gives no consistency across different cues.
- **Written endings and composed hard stops.** These are unproven on v2.5. P1-A2's stop must be fully silent before 123.0.

**Where it will need retakes.** Long cues with many hard syncs (P2-B2 106 s with 7 syncs; P3-B3 91 s; P2-B3 87 s; P1-C1 81 s with a Foley bed in its first chunk). Any chunk that must stay transient-free right after a pulse chunk. The B minor landing. The two Crossings. Inpainting is enterprise-only, so a single bad chunk costs the whole cue.

**Are 40 cues and 164 sync points practical?** 40 cues, yes. 164 syncs, not as specified. The CSV does not say which syncs are hard and which are soft, and every hard sync becomes a splice on a held bar with no reverb to hide it (decision 5). The rule that every chunk before a turn ends on a held chord also creates a new repetition: phrase, hold, phrase, hold, every 10-20 s. A leaner version keeps:
- each cue's entry and exit on its claim;
- one or two internal turns per cue;
- the Foley set-ups and answers;
- the card stings;
- the two Crossings and the ending.

That is about 80-90 syncs and roughly half the splices.

**Is the ducking sound?** It is not.
1. A follower recalculated every 100 ms holds the music at a fixed 23 LU under the voice, which flattens every swell written under speech (P3-B1 46.13, P4-6 268.43, P7-2 180.75). A static under-speech offset per cue, plus a ceiling, keeps the written shape.
2. The carve is applied on top of a full broadband duck. The brief's "carve, don't just turn down" means the carve should buy back broadband level.
3. With 99% of cue time counted as speech, the music never comes up between lines. If the gap rule were loosened, the 600 ms release inside 1.2-1.6 s gaps would pump. A steady bed under lines, with real rises only in designed holds, is the sound design.

**Timing risks.**
- SECTION-A sync times are derived from the picture (motion/src/sectionA/timeline.json plus a warp model), so they move if the picture is re-timed. Picture must be locked before chunk lengths are paid for.
- Generated tempo and chunk starts need a beat and onset map for each take before cutting.
- The Foley windows should be re-read from the current renders, after the 15 Dec VO re-pace.

## 4. The ten changes, ranked

| # | Change | Reason | Concrete edit |
|---|---|---|---|
| 1 | Replace the 23 LU follower and the median and 5% gates with the brief's tiers | It re-imposes the hard gate and caps the music for 99% of its time | Section 6: target 20 dB measured, reached mainly by carving (broadband duck about 17-18 dB, 1-4 kHz band about 24-26 dB), a static offset per cue with a ceiling, not a 100 ms follower. Delivery gate: only the checker's FAIL (over 2 s under 10 dB) blocks; spans under 15 dB get a listen. Delete "always at least 20 dB clear" from section 2. |
| 2 | Name the six Foley features as exemptions | Without them, the coin is ducked 23 dB under the voice | Write music/contrast_except.json for C 6.5-11.25, C 102.3-110.7, P2B 304.7-312.4, P3B 276.2-284.8, P4 76.5-86.6 and P7 238.6-248.1 (reason: Foley feature). Set the Foley about 12-15 dB under the voice with a listen, and the bed 8-12 dB under the Foley. Delete "sustained Foley under speech follows the speech rule". |
| 3 | Create real gaps and move every melodic event into them | The span rule leaves 15.5 s of gaps in 31 minutes | Ask for 12-15 edit holds of 1.5-3 s at turns (lines.json "holds"): B after "intelligence." 63.34 (start the Crossing at "AGI" 60.30 so "pass" gets 2 bars), P2A after "elected." 58.10, P2B after "produces." 72.72, P3B after "age." 48.08, P5 after "a year.", P4 after "settles the physics", P7 after "closes." 203.41, and others. Shorten the span padding to 0.05/0.20 s, merge below 0.8 s, release 250 ms. Re-lock picture, then rebuild the CSV. |
| 4 | Make every plan legal and labelled before building | 17 chunks are under the 3 s minimum and no sync is labelled | build_v2.py: enforce chunks of 3 s or more, add a hard/soft/gap column, cap hard syncs at 3 per cue. Fix P5-1 69.47/69.51, P1-C1 82.54, P3-B4 275.23, P4-6 268.43, P3-B1 46.13 and the B minor chunk at P2-B3 294.74 (3 s or more, decaying into the dry). |
| 5 | Measure the price, then gate spending | 900 credits a minute is unmeasured, and the one precedent took 3 takes | Read account usage now (the audition has run). Music cap 45k. Generate the ending and Part One first, measure the retake rate, then release the remaining Parts. Drop the 3,600 stem reserve. State the lean alternative: about 30 cues, about 43 generated minutes, about 39k. |
| 6 | Pilot what can fail, on the target device | P2A 0-58 is 100% speech, with no Foley and no gap | Add P2B 286-312 (deceptive cadence into the coin) to the pilot. Judge on earbuds with the loud-environment recording at two duck depths (20 and 23 dB), beside VIBE-C at its 14 dB. |
| 7 | Make the synth arc audible | Stages differ in upper partials, which are carved and ducked, and two stings lack a synth | Give every sting its Part's synth stage, including P4-S and P6-S. Define the stages by what can be heard: one voice, a copy, interlocking voices, a self-organising cloud, then joining the human phrase. Give stage 4 distinct forms in Five and Six. Add the ondes Martenot to stage 5's audition. Use under-speech words that survive the carve ("airy shimmer above the voice", "sub only"). |
| 8 | Cut the paper-only and literal devices | They are decorative, and they cost syncs and splices | Delete the 30 s change rule. Remove syncs at P1-A2 81.87 and 115.35, P3-A2 66.44, P6-3 198.52 and P4-5 215.03. Drop the claimed meaning of the per-Part modes and the cell's metric locking. Replace the sul ponticello under P2-A4's list with a sub-free low bed. |
| 9 | Rebalance silences and remove the micro dropouts | Long sags and dropouts that sound like faults | P7-2 starts at "Beyond all of that" (97.12). A quiet bed for P6 L127 from 82.47 and for P5's water facts from 166.77 (extend P5-3). Merge P4-3 and P4-4 into one generation. Pedal handoffs at P3-A1/A2 and P7-2/3. Replace the silent Ending card with DAWN's first three notes and no fourth: the question left open. |
| 10 | Secure the ending and the film's unity | OPEN_score_v3 has no song-id, and each Part conditions only on itself | Check the opener's key and tempo. Test one /v1/music/upload of OPEN_score_v3 so P7-3 can use it as an AudioRefChunk and be composed into and out of it. Add one film-wide core-band reference at low strength to every cue. Generate P7-1 as a 40 s cue conditioned on P2-A1 rather than looping an 8 s drift. Generate the five stings separately. |
