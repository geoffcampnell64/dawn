# V11 notes (Geoff's TV watch-through, 16 Dec). Batch 1: 0:00 to 14:26
Shot IDs: review/v11/scenes/shots.json (scene list artifact). "At" = the narration phrase the cue lands on (word timings give the frame).
Status key: KEEP = keep the sound, remove its hiss in the mix · REDO / NEW = Astra · ME = Claude (code, mix, picture) · EL = ElevenLabs.

## Rules for the Astra master prompt (every scene)
- Animated / graphics scenes: NEVER white noise, fans, hum, room tone, air, hiss or any steady background bed. Silence between events is true silence.
- B-roll: NEVER fans, hiss, steam, whooshing or ambient noise floor. Foley of what is on screen only, in sync with its motion and speed.
- Every sound follows the motion on screen: its timing, its speed, and how much is moving (more objects = more layers, not more volume).
- House palette for graphics: clean, pure-tone plucks, bops and ticks; satisfying, never rough. No charcoal/scratch "drawing" sounds.
- Graph rules: a line rising linearly rises in pitch linearly; an exponential rise rises in pitch exponentially ("whoop"). Line drawing = a clean, pure drawing tone. Pins/points landing = tonal plucks. Graph slides = a light slide.

## Motif library (one family each, reused everywhere)
| Motif | Sound | Used for |
|---|---|---|
| BLOCK | Wooden block set down on a table. SMALL block (light) and BIG block (heavier, different), plus a deeper BIGGEST "bonk" for the full big stack | Every cube scene, the cube built on the internet |
| NODE | The superintelligence node graph: a little alien, shifting and re-forming, pure tones, small beeps, thoughts, tick-ticks; modern, not musical, never dial-up. Scales with how many nodes and how much they move | Every node-graph / AI-mind shot |
| GROW | Pure-tone "bong" pulses rising in pitch each time the central intelligence grows | Country of geniuses circle |
| GOOD / BAD | GOOD: a deepening near-gong tone series, resolving and satisfying. BAD: the menacing version ("dong dong dong", villain). Variants: crystal, biological, computer, military, mini | Alignment / misalignment and every good/bad pairing |
| SERVER | Server-room computing: beeps, bloops, blips of machines running. NO fans, NO hum, NO white noise | Data centres, server racks, computers, verification |
| PAPER | Pages shuffled, passed, stacked, dropped; pen scribbles; rubber stamp | Paper scenes, people at work, officials |
| HIGHLIGHT | A new, quieter highlighter-on-paper take, synced to each stroke (replaces all current highlighter sounds) | Every highlighter shot |
| PLUCK | Clean pure-tone pluck / plop for any item landing on a graph, map, grid or calendar | Everywhere |

## Not Astra (Claude / ElevenLabs)
- ME picture: glitch 10:04-10:07 (2-12): the camera glide snaps vertical then horizontal then resumes. Cause (found): motion/src/p2a/Papers.tsx, the two strokes on "do not present an immediate and widespread threat" (W43 127.5 and 128.4) still use the camera punch-in; its release overlaps the glide to the NSA page (keys W43 129.53 -> 130.83). Fix: NOPUNCH on both (as the v8 survey did for the others), check the NSA strokes too, render only that stretch, splice the GOP.
- ME narration: a stray "uh" after "...have had a real look at it." (2-30, 13:43.5): a ~100 ms burst at about -22 dB between the lines. Fix in the remix: a 0.2 s soft gate on the narration layer; before/after clip for Geoff. No new generation.
- ME bursts: both bursts go back to the code-placed ElevenLabs ticks (sfx/burst_tick_v*), not Astra.
- ME THX crescendo: the file itself (sfx/foley_v5/crescendo.wav, unchanged since v7) wobbles about +-3 dB at its top, under the narration. Fix in the remix: a slow gain ride so it holds steady at the top, then its own decay.
- ME hiss: remove it from every KEEP sound and from the chapter/planet whoosh in Part Two (the hiss after "the Takeoff and the Pact" narration; the loud whoosh + hiss as the heat pulls off the planet into the date line).
- EL music: the music under the cubes (1-03) is too emotional for an informative stretch. Regenerate more casual, same family as its Part; reference = the music under the METR paper (1-04). Note: needs the full ElevenLabs connector (this one has no music generation).
- EL music: the music under the encryption stretch (2-09 to 2-12, "a new way to attack ... the math") is too menacing; regenerate.

## Per shot
| Shot | At | Status | Brief |
|---|---|---|---|
| 0-02 | "By late 2028" | NEW | Gentle office background |
| 0-03 | "every person on Earth combined" | NEW | Port hum through a closed window, quiet office work |
| 0-04 | plasma cutter | KEEP | |
| 0-05 | "Several of the researchers" | REDO | HIGHLIGHT + paper shuffle synced to the strokes; quieter than now |
| 0-06 | coin flip | KEEP | |
| chapter cards | all | KEEP | |
| 1-02 | "most of the world's adults go to work" | REDO | Classroom: remove the whistle at its start; grade 1-2 classroom sound. Sewing: a better sewing machine. Welding: KEEP |
| 1-03 | cubes, "picture each trillion" | REDO | BLOCK: small block for every cube, starting slow and accelerating to a crescendo; the full big block lands with BIG. Same sounds every time. Yellow dots appearing: SMALL block, not accelerating. Remove the hiss under all of it |
| 1-04 to 1-05 | METR "how long a task AI can finish on its own" | NEW | NODE, quiet and subtle behind the graph; data points land as pure-tone PLUCK (not highlighter-like) |
| 1-06 to 1-08 | Anthropic capability index | REDO | A new motif for the lines (now too like the highlighter). Claude to propose: suggestion = a rising pure-tone sweep per line, pitch following the line |
| 1-09 to 1-10 | "Claude now leads about a quarter" bar chart | REDO | SERVER, starting slow and ramping to a fast (not absurd) pace, instead of the shimmer |
| 1-11 to 1-12 | data centre shot | NEW | SERVER at a steady pace |
| 1-13 | "one AI researcher, one week" clock | NEW | A clock motif: the hand ticks, faster as it spins faster; output stacking up (PAPER stacking). KEEP the zip on the yellow zigzag line |
| 1-13 | "as many copies as the chips can run" | NEW | Shimmer + SERVER, expanding outward from the central node |
| 1-14 to 1-16 | THX scene, "effective computing power on the same chips" | NEW | NODE over the individual instances (the crescendo itself: KEEP, see ME) |
| 1-17 | AI Futures Project / scenario premise | REDO | Clean line-drawing tone; exponential "whoop"; pins = PLUCK; graph slide = light slide |
| 1-17 | "I built a simulation of the years to 2040" | REDO | Same whoop drawing sound; then the many runs: diffuse, branching off, many lines at once |
| 1-17 | "ten thousand times", grid of runs | REDO | Clean plucks/tones/bops like 10,000 small balls dropping, tick tick tick: pleasing |
| 1-18 | "country of geniuses in a data centre" | REDO | Opens on SERVER; NODE when the nodes appear, scaled to their motion and number; GROW each time the central circle grows |
| 1-18 | cube built on the internet | REDO | BLOCK; a generic clean internet/connection sound as it connects |
| 1-18 | cubes 2028 to 2040 | REDO | SMALL then BIG as small cubes form big ones; once zoomed out, BIG only (thousands landing); the full stack lands with the deepest BIGGEST bonk; then NODE over it, tracking the node motion |
| 1-18 | crowd of professionals vs 24 AI copies | REDO | People (pan LEFT): papers passed, scribbles. AIs (pan RIGHT): NODE scaled to count. Balanced. When work starts both dip a little; each output dot on the grid = PLUCK. Doublings: NODE accelerates with each doubling and the big group. Task complete: one pure, satisfying chord held while the finished square holds |
| 1-19 | "Physical work runs on a slower clock" | REDO | Metal shop / fabrication: welding, light hammering, a crane |
| 1-20 to 1-21 | "Every robot has to be built" robot arms | REDO | Motors, actuators, zips, parts coming together; no fans, hiss, whoosh, steam |
| 1-21 | actuator pulled apart | REDO | Actuator zips, ticks, in time with the animation |
| 1-22 | "the power those factories run on" | REDO | No significant B-roll sound |
| 1-22 | "5 million industrial robots" welding | REDO | Robot actuation + small welding zips; on the zoom-out to the long line: actuators only (not working), scaled to the nearest arms |
| 1-23 | humanoid turning, then the stadium | NEW | A humanoid sound distinct from the arms (one deeper, one lighter). Stadium: sparse at first, more and more layered as it fills |
| 1-24 | Unitree assembling the motor | REDO | Actuator Foley and assembly; a satisfying, real landing as the part drops in |
| 1-24 | port shot | REDO | A working port, pleasing |
| 1-25 | robot joints | KEEP | |
| 1-25 | factories building factories | KEEP | |
| 1-26 | "robots have just started doing more physical work" graph | REDO | Not charcoal: clean drawing tone that tracks the rise (exponential whoop) |
| 1-26 | 2035, a year in the gap | REDO | NODE tracking the visuals |
| 1-26 | foundation, "think much more than we can build" | REDO | Concrete truck, pump truck, concrete work; at the end the excavator: equipment rolling. No hiss/hum/fans |
| 2-01 | "the odds of getting through that gap" odds chart | REDO | "The sound of statistics": pure-tone ticks through probabilities; coins flipping = very gentle whooshes; drops = PLUCK |
| 2-01 | number / date line | REDO | PLUCK on the line; NODE scaled to activity; papers dropping out of the node things = PAPER stacking/dropping |
| 2-01 | misalignment generations ("generation 1 has it...") | REDO | BAD: a deepening, menacing series as it accelerates away from alignment |
| 2-01 | brought back into alignment | REDO | A small, simple GOOD series |
| 2-01 | many lines, "never decided what counts as good" | REDO | Many variants of the tone at once: so many ways it could go |
| 2-01 | box drawn, "belongs to the private company" | REDO | Related to BAD, ambiguous; the NODE work still audible underneath |
| 2-02 | tentacle, behaving or not | KEEP | |
| 2-03 | "weaken the safety work on its own successor" | REDO | BAD each time it touches a variable on the box; escaping into the other server: sneaky, spy-like, still BAD |
| 2-03 | "the people nominally in charge" | REDO | PAPER: stacking, scribbling, rubber stamps, accelerating with the rate of incoming papers |
| 2-04 | "staff read very little of what their agents do" | REDO | Information pouring in fast |
| 2-06 | "takes control for what it judges to be our good" | REDO | BAD motif, coordinated (not random) as each line, graph and node arrives |
| 2-07 | park | REDO | Nature and people milling about: apathetic, neither happy nor upset |
| 2-08 | labs racing, failed half the time | REDO | Clean drawing tone; "failed nearly half the time" = an aggressive cutting sound, clean style, unsatisfying |
| 2-09 to 2-12 | lattice animation | REDO | Plucks, dots and tones as crystal tones |
| 2-10 | "your bank login" | REDO | Computer beeps (SERVER, small, no room sound) |
| 2-11 | "power grid controls" | REDO | Electrical substation hum (allowed here: electrical hum, no white noise or fans) |
| 2-13 | drug design, purple blob | REDO | NODE then GOOD while designing the drug; BAD for the pathogen |
| 2-13 | mirror life | REDO | Crystal or biological GOOD (normal molecule) and BAD (mirror) |
| 2-13 | vulnerabilities / attacks | REDO | Computer GOOD and BAD, placed on the finds |
| 2-13 | "the rest of the list is long" dual-use list | REDO | A somber bed |
| 2-14 | "Drone swarms could fight faster" | REDO | Drones (drone hum allowed), in sync with the movement |
| 2-14 | "networks of sensors ... every submarine" | REDO | Sonar ping |
| 2-15 | "Persuasion and fake video" | REDO | One fake talking head (a wah-wah of a fake voice), more layers as more heads appear; heads landing = BAD pure-tone plucks |
| 2-16 | jets | REDO | Fighter jets passing, distant (telephoto); jet whoosh allowed here |
| 2-16 | Global Hawk landing | REDO | Similar, closer, a smaller turbojet |
| 2-16 to 2-18 | militaries deciding | REDO | Military GOOD/BAD; headquarters planning murmur first, then more somber and BAD, accelerating with the events on screen; a cue on every significant event |
| 2-19 to 2-22 | alignment / misalignment | REDO | GOOD and BAD |
| 2-23 | tree of abilities | REDO | Crystal GOOD "dunk dunk" as it grows, in time; the encryption arm grows with crystal BAD; "pause it": a small shield-like "chink" as the blocker drops; the same for the wall; "the rest carried on": AI activity clearly ticking in the background |
| 2-23 | "The harder job is writing rules" | REDO | The same AI activity as the previous scene, in time |
| 2-24 | needle swings left, everything slows | REDO | A "wah" drawing down, everything into slow motion |
| 2-24/2-25 | calendar blocks | REDO | Small satisfying pure tones |
| 2-26 | pages stacking under "the pact" | REDO | PAPER shuffling |
| 2-27 | AI chip, verification | REDO | Faint SERVER |
| 2-28 | world map, "hard to hide a secret training run" | REDO | A larger SERVER, in time with the different runs; dots dropping as "treaties can rest on evidence" = GOOD |
| 2-29 | "data leaving a data centre" | REDO | SERVER and data streaming past |
| 2-29 | "sensors that both sides built together", server rack | REDO | SERVER beeps; Foley for the rest of the movement |
| 2-29 | the two needles | REDO | A sound behind each needle measuring how hard its server is running |
| 2-29/2-30 | outside evaluators, the sine wave (same behaviour unwatched) | REDO | GOOD as a long rising-falling tone; when it breaks off, BAD going "whoop whoop" |
| 2-30 | abilities jumping, yellow line | REDO | A rising tone on each tick up, jumping quickly on the unexpected jumps |
| 2-30 | "pass a test without revealing the model", "passed" | REDO | Rubber stamp |
| 2-31/2-32 | Oak Ridge computers | REDO | SERVER beeps |
| 2-33 | synthetic DNA capping | (none) | Fine as is: no sound needed |
| 2-34 | "software running grids and water systems" | REDO | A water treatment plant (the real sound of one, not a generic whoosh) |
| 2-35 | "nuclear launch decisions in human hands" | REDO | Murmured military talk in the background |
| 2-36 | "access for the exchange of verification" | REDO | GOOD exchange: information and value passing back and forth, scaled to the activity |


## Batch 2: 14:26 to 25:02 (Geoff, 16 Dec)
Not Astra:
- ME picture: the trail-work shot (2-45, "work gives people more than an income") is too low quality. Upscale it with careful 2.5D motion (hair and fine detail are risky) OR replace it with a better real shot. Claude to propose.
- EL / mix: the music swell under the globe shot (2-48, "Suppose all of that gets built") comes in oddly a second after the shot starts. Re-time or regenerate.
- Mix: the globe shot (2-48) gets no sound effects at all: music only (remove the drawing sound).
- Mix: KEEP-checks for white noise: catalyst atoms (3-05), tuberculosis / flu / antibiotics (3-19), eye disease and rejuvenation trial (3-34).

| Shot | At | Status | Brief |
|---|---|---|---|
| 2-36 | "opened a channel for reporting AI incidents" | NEW | Diplomats on the phone, mumbled ("wah wah"), unintelligible; fades out as the narration moves on |
| 2-36 | "before superintelligence arrives" graph (simplified nodes) | REDO | A very gentle NODE; GOOD pure-tone dots, bops and boops for the activity |
| 2-38 | "Ordinary people have always had leverage", construction site | NEW | Construction site, in time with the activity (no hiss) |
| 2-39 | grocery store | NEW | Grocery store sounds |
| 2-40 | "as machines take over that work", label printer | NEW | A small label-printer sound |
| 2-43 | people's share of all work 2026-2032 | REDO | The house graph sounds: pure tone, following the lines |
| 2-43 | AI dividend fund | REDO | Money flowing into and out of the coffers, scaling with the line graph below |
| 2-43 | "levies on computing and on the use of AI models" | REDO | A very gentle background NODE beep-boop |
| 2-44 | "Anyone who wants a job is guaranteed one" | NEW | Daycare / elementary school, first shot |
| 2-46/2-47 | Alaska oil dividend | REDO | GOOD money sound, tracking the data |
| 2-47 | "a resource far larger" cube drop | REDO | Money (GOOD or neutral) in time with the 636 cubes dropping, building with them |
| 2-47 | signatures landing on the Pact | KEEP | The whole scene's sound |
| 3-01 | the mine / big cube area | REDO | BIG (not the biggest) for every cube landing, then for the many more |
| 3-01 | math: primes along the number line | REDO | Pure-tone PLUCK on each prime as it drops (Geoff confirmed); everything else pure tone, not pen or charcoal |
| 3-01 | "17 million lines to 76,000" | REDO | A condensing sound as it collapses |
| 3-01 | second half of the math | KEEP | |
| 3-02 | "laboratories where robots run experiments", micropipette | REDO | Pipette actuation, zips and clicks in time |
| 3-03 | "materials can be designed backwards" | REDO | As the graph rises, a pure tone like light rising; the crystal builds with crystal "tink tink" |
| 3-04 | "quantum computers that correct their own errors" | NEW | A quantum version of SERVER running in the background |
| 3-05 | catalyst atoms | KEEP | Check for white noise |
| 3-06 | "predictive virtual cell" | REDO | Remove the white noise and whooshing: regenerate the scene |
| 3-07 | drug candidates in mid-stage trials | KEEP | |
| 3-08/3-09 | brain scan, brain implant, walking again | KEEP | |
| 3-11 to 3-13 | Debug, mosquitoes on screen | REDO | An annoying mosquito whine, scaled to how close and how many |
| 3-14 | population graph up then down | REDO | Pure-tone graph, not drawing |
| 3-15/3-16 | gene drive / mosquitoes pushed back | REDO | House graph sounds following the trend. Claude to propose the push-back sound: suggestion = the mosquito whine thinning and falling in pitch as the area recedes, each cleared patch a soft GOOD tone |
| 3-19 | tuberculosis, flu, antibiotics | KEEP | Check for white noise |
| 3-20 | doctor in China | REDO | A gentle, quiet clinic murmur, matched to the little activity on screen |
| 3-21/3-22 | telehealth | REDO | Message "bing-bong" only when the phone shows activity; graphs land with a medical PLUCK variant; follow each graph as it is focused |
| 3-22 | "read the whole medical literature" | REDO | Pages rustling, far more as it zooms out |
| 3-23 | "sensors ... measuring sewage and air" | REDO | A data-stream motif, plus PLUCK on each dot |
| 3-24 | "Buildings clean their air" | REDO | An air-handling system running (hum / air allowed here) |
| 3-25/3-26 | doctor at the screen | REDO | Very gentle equipment beeps and boops |
| 3-28/3-29 | endometriosis timeline | REDO | Keep the idea, more pure tone; when the final square lights up (now shorter), a happy "bing" |
| 3-29 | cervical cancer | REDO | Generic pure-tone dots; vaccination, screening, treatment; the deaths shrinking through the 2030s: a dot-disappearing sound |
| 3-30 | heart disease and stroke line | REDO | A heartbeat heard through a stethoscope, in the background |
| 3-30 | "Affordable medicines we already have" | REDO | No sound effects |
| 3-31 | "under control for only about one person in five" | REDO | Neutral-good beep-boops as those dots land; "now one in two": happier, the rest land |
| 3-32 | deaths averted graph | REDO | House graph sounds, pure tone |
| 3-33 | "Ageing is the longer project" | REDO | A park; an older couple talking, unintelligible murmur |
| 3-34 | gene therapy in mice, life extension | REDO | House graph sounds, medical variant |
| 3-34 | eye disease and whole-body rejuvenation trial | KEEP | Check for white noise |
| 4-01 | after the Engine card, power lines | NEW | Electrical hum under the power lines (allowed) |

## Batch 3: 25:02 to the end (Geoff, 16 Dec: "apply everything I've said to the rest; assume every Astra shot is bad, especially graphs and animations; B-roll matters less")
Claude's draft from the rules above. Every graphics or animation sound is REDO under the house rules, and ALL B-roll is REDO too (Geoff, quiz). Any shot in the whole film Geoff did not mark KEEP is REDO.
New motif: ELEC = an electrical version of the pure-tone family, pleasant to listen to (not buzzy): used on every electricity graph.

| Shot | At | Status | Brief |
|---|---|---|---|
| 4-01 | "chips can be built faster than the power plants" | REDO | One computer beep or boop per chip as it lands (one each, not a stream); a different, distinct sound for each power plant |
| 4-01, 4-15, 4-16, 4-22 and every electricity graph | electricity graphs | REDO | ELEC: lines draw with an ELEC tone that follows the shape (linear / exponential rules), points land as ELEC plucks |
| 4-02 to 4-04 | the dirty early build-out: gas turbines, coal | REDO | Foley of what is on screen only (a turbine only if one is visibly running); no hiss, fans or steam |
| 4-05/4-06 | solar price graph | REDO | House graph: the falling price as a falling pure tone, points as PLUCK |
| 4-07/4-08 | robots installing solar (LUMI), solar fields | REDO | LUMI actuators and the panel set down (as 1-24); fields: no bed |
| 4-09 | AI forecasting weather and demand | REDO | NODE, gentle, with ELEC |
| 4-10 to 4-14 | sodium batteries, trucks | REDO | Batteries: ELEC charge-up tones; trucks: real truck Foley, no hiss |
| 4-17 | "a single new line can take a decade to approve" | REDO | PAPER (approvals, stamps), slow |
| 4-18 to 4-21 | transformers, robots stringing lines | REDO | Electrical hum allowed on transformers; robot actuators on the line-stringing |
| 4-23/4-24 | photonics, reversible computing | REDO | SERVER (quiet) with clean pure-tone light pulses |
| 4-25 to 4-31 | fusion | REDO | Plasma: a deep, rhythmic, pulsing warble ("bwah-bwah-bwah"), smooth and powerful, NOT electrical static or crackle (Geoff); no hiss, no whoosh. Graphs ELEC; AI steering plasma = NODE + GOOD; reactor footage: Foley of what is visible |
| 5-01 to 5-02 | Part Five, "design a better factory" | REDO | NODE then BLOCK-like assembly ticks as the factory forms |
| 5-03 to 5-05 | special zones at deepwater ports | REDO | Port Foley (as 1-24); approvals in weeks = PAPER stamp, quick |
| 5-06 to 5-08 | factory cell copies itself | REDO | Robot actuators building; each copy lands with BIG; capacity growth as an exponential whoop |
| 5-09 | housing and infrastructure costs fall | REDO | House graph, a falling tone |
| 5-10 to 5-14 | the hard years, mortgages, competing for work | REDO | Somber, sparse; people murmuring (unintelligible), no bed |
| 5-15 to 5-20 | steel, molten oxide electrolysis, cement, modular chemical plants | REDO | Industrial Foley in time with the footage (no steam, no hiss): molten pour, electrode ELEC hum, modules locking into place with BIG |
| 5-21 to 5-24 | drinking water, desalination, farms | REDO | Water: clean flowing water (allowed), not a noise bed; drip irrigation drips |
| 5-25 to 5-28 | rail, shipyards, phone recycling | REDO | Robot rail laying, shipyard welding, phones stripped: small clicks and parts sorted |
| 5-29 to 5-36 | food: fermentation tanks, cultivated meat, crops | REDO | Tanks: gentle liquid; lab: SERVER-light beeps; crops: no bed |
| 5-37 to 5-44 | Moon: Artemis, base, launchers, tugs, debris lasers | REDO | The film convention for space (Apollo footage, First Man): indistinct radio and mission-control chatter, the short Quindar beeps that open and close each Apollo transmission, suit breathing where a person is on screen; machines heard through contact (muffled, low), never as open-air sound: the excavator, the launcher thump, the tug thrusters as a felt low pulse; ELEC pulses on the launcher and lasers. Launch footage (Artemis II): the roar heard from a distance |
| 6-01 to 6-03 | climate: heat, the Atlantic current | REDO | House graph sounds; a slowing current = a slowing tone |
| 6-04 to 6-06 | knowing what is happening, coral, forestry | REDO | NODE gentle; coral: soft water; forestry robots: actuators |
| 6-07 to 6-12 | solar geoengineering, Pinatubo, the haze | REDO | Somber and careful; the aerosol spread as a slow widening tone; runs under the Pact = GOOD |
| 6-13 to 6-24 | carbon removal, rock weathering, ppm graph | REDO | Fans on the air-capture walls allowed (they are on screen); rain, rivers, sea: real but clean; rock ground fine: a grinding then fine sifting; ppm graph: the peak then fall as a tone that turns down |
| 7-01 to 7-06 | the runs that went badly | REDO | BAD in all its variants: gas plants running on, the chemical plant, the war, megacorporations owning everything (BAD + money), the record of everyone (SERVER turned BAD) |
| 7-07 to 7-13 | what you can do | REDO | Very sparse; PAPER for writing to representatives; GOOD plucks on the list |
| 7-14 to 7-21 | tutors, languages, whales, the far-side telescope, orbital telescopes, the Sun as a lens | REDO | Gentle wonder: whale clicks (real), telescope instruments, pure tones; music leads |
| 7-22 to 7-27 | the close | KEEP music | Music only, no effects (the film's quietest beat), then the Coin End as is |

## Decisions (quiz, 16 Dec)
- ELEC = soft current pulses: pure-tone ticks and pulses like current flowing, pitch following the line; clean, light, never buzzy.
- Bursts: the earlier ElevenLabs burst ticks (sfx/burst_tick_v*), placed by code. Not Astra.
- Music: no new music. Re-edit the existing score: calmer passages under the cubes (1-03) and the encryption stretch (2-09 to 2-12); fix the globe swell timing (2-48).
- Astra: one muted video per Part (8 files), the same master prompt, a cue sheet per Part. Keeper windows marked "leave silent".
- The close (7-22 to 7-27): music only, then the Coin End as is.
- Balance: effects and music at even weight under the narration (the reference clips set the exact numbers).
- Trail-work shot (2-45): replace it with a better free real shot of people doing meaningful work (picture fix, before Astra).

## Picture fixes: DONE (16 Dec) -> renders/FILM/Dawn_v11_picture.mp4 (62,783 frames, decode clean, no full re-encode)
V10's AV1 copied bit for bit except four chunks (keyframe to keyframe), re-encoded with the film's own settings (SVT-AV1 1.7, preset 6,
1000 kb/s VBR, 10-bit, 161-frame GOP); pieces cut by exact frame count, joined as raw AV1 (OBU) and re-timestamped by frame number.
| Fix | Film | Frames | Source |
|---|---|---|---|
| Paper glide (2-12) | 597.000-610.417 s | 14328-14649 | P2A re-rendered (motion/src/p2a/Papers.tsx: NOPUNCH on the two "do not present" strokes) |
| Trail work (2-45) | chunk 945.875-952.500 s, shot 947.29-949.92 | 22701-22859 (shot 22735-22797) | Geoff's CCC trail video at 119.0 s (two crew clearing brush), 1.08x left-anchored zoom crops out the CCC logo, 3% push; neighbours from the master |
| Steel (5-16) | 1884.875-1898.292 s, shot 1887.79-1896.83 | 45237-45558 (shot 45307-45523) | Geoff's steel video at 439.0 s (the furnace tapping, caption-free 435-455.9 s), 3% push; neighbours from the master |
Checks: every copied stretch identical to V10 (0.00); joins 0.26-0.33 (invisible); the decode is clean.
Credits needed from Geoff: the source and licence of the CCC trail video (California Conservation Corps) and of the steel video. The old trail credit (Grand Canyon Conservancy / L. Cisneros) comes out.
