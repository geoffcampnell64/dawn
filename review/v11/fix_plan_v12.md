# V12: the fix plan (Geoff's 50 notes on V11)
Every note has a number, the cause, the fix, and the check that proves it is fixed. Nothing is marked done until its check passes; the
final page shows every check's result. Routes: **MIX** (Claude, from the layers), **EL** (ElevenLabs, generated), **ASTRA** (Astra's
approved motif bank, placed frame-exactly, or a targeted Astra regeneration), **MUSIC** (the score), **PIC** (picture re-render + splice).

## Causes found before fixing (measured)
- **The limiter pumps** at a few loud moments (3-5 dB at the held chord ~4:58 and the motor ~5:53): that is the "music dip". Fix: tame
  those peaks before the limiter. Check: limiter gain reduction under 1 dB everywhere.
- **Music covers only 74% of the film**, with 33 gaps of 4 s or more (the intelligence curse, doctors, heart disease, the park, the
  Engine and Hands openings ...). Fix: fill every gap. Check: music under 95%+ of the film, no gap over 2 s except where you asked.
- **"Keep" shots lost their sound**: when V11 went to Astra, the shots you approved (robot joints, factories building factories, the
  tentacle, the signatures, maths second half, catalyst, drug candidates, TB/flu/antibiotics, rejuvenation) became silent instead of
  keeping their V10 sound. Fix: restore their V10 sound, hiss-free. Check: each window has sound, hiss floor below -70 dB.
- **The end burst is 2.3 s late**: its tick times were on the old Part Seven clock (the narration moved +2.29 s in v8). Fix: apply the
  shift. Check: each tick within 1 frame of its picture change.

## The 50 notes
| # | Note | Route | Fix | Check |
|---|---|---|---|---|
| 1 | Cubes intro music tense, should be casual and curious | MUSIC | New curious cue (see decision A) | Listen + cue in place |
| 2 | Gap between the cubes cue and the next | MUSIC | Bridge so cues meet or crossfade | No gap over 2 s, 1:34-1:39 |
| 3 | Music under essentially the whole film (Geoff, 17 Dec) | MUSIC | Fill every gap | Coverage about 100% (the Opening keeps its own score) |
| 4 | Music dips under silent shots (the motor) | MIX | Peaks tamed before the limiter | GR < 1 dB at 5:50 |
| 5 | Music dips around the held chord | MIX | Same | GR < 1 dB at 4:58 |
| 6 | The chord starts frames after the square completes | ASTRA | Place the 4 s chord on the exact completion frame (from the picture); mute Astra's late chord | Onset within 1 frame |
| 7 | THX section: remove the node sound, crescendo a bit quieter | MIX | Mute Astra 1-14 to 1-16; crescendo -2 dB | Window silent; level -2 dB |
| 8 | Cube sounds don't land with the cubes (esp. the teal cubes) | ASTRA | Every landing frame read from the picture; blocks placed on them | Each block within 1 frame of a landing |
| 9 | Professionals passing papers and writing: missing | EL | Papers passed hand to hand + pens scribbling, panned left | Present, left-panned |
| 10 | Nothing under the humanoid joint-cost talk | ASTRA | Sound for the joints graphic (keep-shot restore + new cues) | Window has sound |
| 11 | Nothing under factories building factories / the bar graph | MIX+ASTRA | Restore V10 sound; bar graph cues | Window has sound |
| 12 | Two crossovers: 2nd should follow the yellow line, much shorter | ASTRA | 2nd crossover re-timed to the yellow line, short | Starts/ends with the yellow line |
| 13 | "Wub wub" under the odds (bridge, airliner) | MIX+EL | Remove that sound; coins flipping through the air (no landing) | Wub gone; flips present |
| 14 | Papers pouring out ("small sample of what it produces") | EL | Papers pouring | Present |
| 15 | Alignment / misalignment sounds mistimed or missing | ASTRA | Re-placed on each generation's frame | Each within 1 frame |
| 16 | Music under the tentacle: down, ease into the next cue | MUSIC | -4 dB there, crossfade out | Level and crossfade measured |
| 17 | Approval work scene: silent, needs paper | EL | Slow paperwork: pages, stamps | Present |
| 18 | "Staff read very little": random sound effects | MIX | Remove them | Window silent |
| 19 | Strings of the bad-scenario burst should continue into the next scene and the park | MUSIC | Extend that cue through the park | Continuous to the end of the park |
| 20 | Labs and governments that raced: remove the sound effects | MIX | Mute | Window silent |
| 21 | Encryption music: needs to be curious | MUSIC | Curious cue (decision A) | In place |
| 22 | The lattice is drawn on top of the paper; should be under | PIC | Fix the layer order in P2A, re-render that stretch, splice | Frame check: lattice under the paper |
| 23 | Military murmur: delete | MIX | Delete | Absent |
| 24 | Every calendar moment needs a sound (Anthropic 6 weeks; 14 days; freeze compute; 8 months; 60 days; TB 1-2 months; TB 4-6) | ASTRA | Each block landing gets a PLUCK on its frame | One sound per landing, within 1 frame |
| 25 | GPU shot: random beeps, remove | MIX | Mute | Window silent |
| 26 | Data leaving the data centre: a data stream | EL | A data-stream sound | Present |
| 27 | Music drops to zero at "the intelligence curse" | MUSIC | Fill | Music present |
| 28 | China and the race: music suddenly loud | MUSIC | Level ride / cue balance | Within 2 dB of its neighbours |
| 29 | Maths/science music repetitive, string plucks annoying | MUSIC | Replace (decision A) | In place |
| 30 | 12,000 and 35,000 years of work: no sound | ASTRA | Sound for both counters/blocks | Present on frame |
| 31 | Predictive virtual cell: sound too repetitive | ASTRA | A different, varied sound | Present, not a loop |
| 32 | The old drug-candidate sound was not reused | MIX | Restore V10's | Present, hiss-free |
| 33 | Balance the music layer to one level | MUSIC | Every cue to the same short-term loudness | All cues within 2 LU |
| 34 | "h h h" under "malaria kills ..." | MIX | Find the layer, remove it | Gone (spectrum check) |
| 35 | Mosquito graph: remove sounds (keep the map) | MIX | Mute the graph only | Graph silent, map kept |
| 36 | Music is pensive strings throughout: more curious | MUSIC | Decision A | - |
| 37 | Music goes to zero at the doctors ("short of health workers") | MUSIC | Fill | Present |
| 38 | No music under heart attack and stroke | MUSIC | Fill | Present |
| 39 | Mice vs humans bars: the longer bar's sound should last longer and go higher | ASTRA | Two sounds, the second longer and higher | Measured length and pitch |
| 40 | No music at the start of the Engine: should match the chapter's opening music | MUSIC | Fill with the chapter-opening theme | Present |
| 41 | "The early build-out is dirty": music cuts in hard and upbeat | MUSIC | Start it much earlier, faded in, or a calmer cue | Fade-in measured |
| 42 | No music under the old couple in the park | MUSIC | Fill | Present |
| 43 | No sound over whole-body rejuvenation | MIX | Restore V10's | Present |
| 44 | ~26:08: music swells on the solar panel | MUSIC | Level ride | No swell over 2 dB |
| 45 | Laser sound for the optical computing part | ASTRA/EL | A laser pulse sound on the photonics graphic | Present |
| 46 | A designed sound for reversible computing | ASTRA | Designed sound | Present |
| 47 | The Hands opening: a very loud tone | MIX | Remove / lower | Within event levels |
| 48 | No music at the start of the Hands | MUSIC | Fill | Present |
| 49 | Machine capacity for physical work: block sounds | ASTRA | BLOCK on each block | Within 1 frame |
| 50 | The humanoid production-line shot may have sound | EL | Allowed exception: production-line Foley | Present |
| 51 | City shot murmur: delete | MIX | Delete | Absent |
| 52 | World's heavy industry: the earlier sound was better | MIX | Restore V10's (hiss-free) | Present, floor below -70 dB |
| 53 | Space music is perfect | - | Untouched | Unchanged |
| 54 | Home section: the woodwind cue sucks | MUSIC | Replace (decision A) | In place |
| 55 | Weather forecasting: a different sound (ElevenLabs) | EL | New sound | Present |
| 56 | No sound effect under alkaline minerals | MIX | Mute | Window silent |
| 57 | "Superintelligent climate models": the narration sticks on "super" | EL | Re-record that line in the film's voice, same length | Length matches; no stall |
| 58 | Second carbon-dioxide-per-year appearance: remove sounds | MIX | Mute | Window silent |
| 59 | The end burst is mistimed (over the voting scene) | MIX | +2.29 s clock fix | Ticks within 1 frame |

## Decisions needed
- **A. Music.** A fully new, more curious score would cost about 37,000 credits (ElevenLabs music runs about 850 per minute; you have
  about 27,000). Options: new curious cues only where you named problems plus the gaps (about 15 minutes of music, about 13,000
  credits), or the whole score in two passes (needs more credits).
- **B. How Astra's fixes are made.** Astra's approved motif bank is code (motifs.py). I can run that code here and place each sound on
  the exact frame read from the picture: frame-exact, no new Astra session. Or send Astra a targeted report and wait for a regeneration.
