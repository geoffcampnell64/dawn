# R2: the music strategy (music director, 15 Dec 2026)

One strategy, merged from the five round-1 papers and the spotting map, under the brief (docs/music_strategy/brief.md). Governing rule: everything serves the message. Times are section-local seconds from tools/music/spot/timing.py, snapped to word starts or ends; the full cue list is music/spotting_v2.csv (built by tools/music/spot/build_v2.py, which also checks the snapping and the Foley windows). Nothing here was generated or paid for.

## 1. The idea of the score

1. The score tells the argument in sound: human work is warm and acoustic, machine work is cool and electronic, and the synth that speaks for the machines grows more capable Part by Part, as the narration says the machines do.
2. It changes when the argument changes (a new cue at each turn, a new layer or colour on the sentence that carries each new step), so the viewer feels each step of the case instead of hearing one groove under everything.
3. It steps aside where a claim must stand alone: about 12 minutes of the film are dry, each silence placed on a claim, and the Section A crescendo and the final coin scene belong to the Foley.
4. Four short motifs (the coin's dawn figure, the machine cell, the human phrase, the risk rub) and one gesture, the Crossing, return changed at the points where the argument returns to them, so the viewer stays oriented without being told.
5. In the run that goes well, the machine voice ends up playing the human phrase with the cellos and the film closes on the opener's own music, warmer, with the coin still in the air, so the ending sounds like what the film argues for: machines and people in agreement.

## 2. The musical language

### Motifs and fixed prompt wording
These words go into prompts verbatim, every time the motif is asked for. Only the instrument and the named variant change. All motifs are in D.

| Name | Fixed wording (verbatim) | Means | Where it returns, changed |
|---|---|---|---|
| DAWN | "a slow rising four-note motif: D, A, B, then high D, each note held" | the coin: the film's question | each Part card (the fourth note carries the change, always in the gap after the spoken title); the Pact (P2B 64.60, horns); the Moon (P5 264.04, horn); the ending uses the opener's own audio |
| MACHINE | "a five-note cell, D E F-sharp A E, in even eighth notes, repeating against the bar so it shifts each bar" | machine work, copying, compounding | P1 on the sine; P2A copied in canon, then drifting; P2B on pizzicato in human time; P3 softened into 6/8; P4 in 5/4, where it locks to the bar (the engine); P5 in canon, 1, 2, 4 voices |
| HUMAN | "a slow three-note phrase on the cello section: a sigh down from D to A, then a lift to B, unhurried" | people, care, consent | P2A "whose intentions" (44.53); P3B school age (46.13); P7 L147, with the warm synth in unison |
| RISK | "a low semitone rub, D against E-flat, held in the double basses, with two sub-bass tones beating slowly, no melody" | loss of control | P2A dual use (169.04); P4 dirty bet (40.25); P7 L135 (reused audio) |
| CROSSING | "a warm solo cello line and a cool sine synth line rise together in slow long notes, one note per bar" plus, in Part One, "the synth climbs past the cello and above it", in the Ending, "the two lines meet and settle into one chord, neither leads" | the two crossovers, the film's spine | P1 L25 (64.60, the sine passes on "pass"); P7 L145 (196.65, one chord on "closes") |
| COIN HOLD | "one held D major chord on strings and soft organ flute stops, no vibrato, no attack, no rhythm, very quiet, sustained" | everything pauses for the coin | every coin window (SECTION-C, P2B, P3B as a suspended chord, P7) |

### The synth arc (the machines' voice)
Sophistication means timbre, not more notes: under speech the synth stays low-passed and sparse at every stage.

| Stage | Parts | Fixed wording | What a viewer hears change |
|---|---|---|---|
| 1 | One | "a single sine-wave oscillator, pure, dry, simple pulse" | one plain voice |
| 2 | Two | "an analog synth arpeggio, resonant low-pass filter slowly opening"; degraded form: "the analog arpeggio tape-warped, slowly drifting out of tune" | the tone moves by itself; in Two A it copies and drifts |
| 3 | Three | "a glassy FM bell synth and an evolving wavetable pad" | many partials, shifting: it thinks (bells only in gaps) |
| 4 | Four, Five, Six | "a modular sequencer pattern, layered sequences in canon, a granular cloud" | many voices at once; in Five doubled by struck metal; in Six it recedes to a haze |
| 5 | Ending | "a warm analog synth, slow attack, playing in unison with the cellos" | the machine plays the human phrase with the strings |

Every synth chunk carries the retro negatives (synthwave, retro 80s, chiptune, EDM, supersaw, trance, dubstep).

### Core band, one guest per Part, tempo, metre, mode
Core, heard all film: strings (arco, pizzicato, harmonics), soft pipe organ on flute stops, horns and trombones, timpani (three moments only: the P4 card, the fusion peak, the P7 swell; never in a Foley window), and the synth at its stage. Each Part adds one guest, heard only there, so a new chapter is audible without leaving the score's world.

| Part | Guest | Tempo / metre | Mode | Signature |
|---|---|---|---|---|
| One | solo cello (the person the machine overtakes) | 92 BPM, 4/4; half-time in Section C | D Dorian | pizzicato count against the sine pulse |
| Two A | bass clarinet | 120 BPM, 4/4, and free unmetered passages | D Phrygian, B-flat for risk | sub pulse, sul ponticello in gaps, the drifting copy |
| Two B | string quartet | 84 BPM, 4/4; 3/4 for the domestic half | D Mixolydian, D major; B minor for the deceptive cadence | horns and quartet, machine cell on pizzicato |
| Three | harp | 72 BPM (dotted quarter), 6/8, and free time for the proof | D Lydian (Mind), D major (medicine) | harp and FM arpeggio, violin harmonics |
| Four | tuba | 112 BPM, 5/4 | D Mixolydian, lift to A; Lydian sunrise bed | modular sequence, tuba, trombones |
| Five | vibraphone (motor off), with anvil in gaps | 120 BPM, 4/4; free time for the Moon | D Mixolydian; Lydian for the Moon | sequence and vibraphone in canon |
| Six | alto flute | 66 BPM, 3/4 | D Aeolian, to D major at the carbon peak (229.47) | low strings, alto flute, granular haze |
| Ending | none new: the solo cello returns (callback) with the stage 5 synth | free, then the opener's own tempo | D major | the opener's palette, warmed |

No two adjacent Parts share a tempo and metre. Within a Part, half-time is the only tempo relation used, and tempo or metre changes happen only between generations.

### Fixed prompt blocks
- Identity (first chunk of every cue, verbatim): "instrumental documentary underscore", "key of D", "mixed for a narrator: low and high registers, clear midrange", then the Part's row above (tempo, metre, mode, guest, stage wording).
- Under speech (every chunk that sits under words, verbatim): "very quiet, low and high registers only, nothing busy between, no melody".
- Foley bed (every chunk inside a Foley window): the COIN HOLD wording, or for the two machines "one held low note, no attack, no rhythm, sustained" (horn and organ for the actuator, horns and strings in Lydian for the solar panel).
- Negative styles on every chunk, verbatim: "piano, electric piano, Rhodes, felt piano, keys, celesta, drum kit, drums, snare, hi-hats, ticking clock, vocals, choir, humming, ooh, aah, guitar, lead guitar, trailer braams, cinematic hits, EDM, synthwave, retro 80s, chiptune, supersaw, trance, dubstep".

### Things that never change
- Root D; every cue in a mode of D, so the coin's ring and the cues agree.
- Warm acoustic for human work, cool synth for machine work, both when the picture shows both.
- The ban list (no piano or keys of any kind, drum kit, vocals, lead guitar); no ticks in the score (the Foley pass owns ticks); no exception is requested.
- Under speech: at most three layers, no melody, nothing busy in 1-4 kHz; melody, bells, anvil and motif statements only in gaps and on cards.
- No music from SECTION-A 123.0 to the section end, none in COIN-END; inside the other Foley windows only a held bed with no transient.
- Motif wordings and stage wordings, verbatim.
- The voice is always at least 20 dB clear while he speaks (section 6).

## 3. How variation and responsiveness are achieved

**One generation per idea, cut at sync words.** A cue is one idea (one movement of the argument), generated once with music_v2_5 as a composition plan, then placed so its changes land on the words. A large change (tempo, metre, a hard stop followed by a new colour) is a separate generation; the stings for five Part cards come from one motif session (one generation, about 45 s, five chunks) so they are audibly related. 32 generations cover 34 cues (P1-C2 and P2-B4 are the last chunks of P1-C1 and P2-B3, placed after a silence).

**Chunk rules (music_v2_5).**
1. Whole bars. Each chunk lasts a whole number of bars at the cue's tempo (bar lengths: 92 BPM 4/4 2.609 s, 120 4/4 2.000 s, 84 4/4 2.857 s, 84 3/4 2.143 s, 72 6/8 1.667 s, 112 5/4 2.679 s, 66 3/4 2.727 s). Free-time chunks are whole seconds. Each cue's tempo may move up to 3 BPM from its Part's tempo so that its hard syncs fall nearest to bar lines (computed by the plan builder).
2. One chunk per sync segment. A chunk starts at a sync point and carries one state: what plays, what does not, register, density and a level word ("very quiet", "full"). Processes ("swells slowly") are avoided; the change is between chunks.
3. Per-chunk instruments and absences. Positive styles name the instruments of that chunk; negative styles add that chunk's absences ("no arpeggio, no pulse, no percussion") to the fixed negative block. Globals hold only identity; tempo, mode and instruments live in the chunks (this is the fix for Vibe C, whose globals carried its arpeggio and tempo into every section).
4. Context adherence: high inside a continuing state, medium for a density step, low on a turn chunk (a new family, a stop, the Crossing, the Pact's moving bass), so the turn is real.
5. Hard and soft syncs. Entries, stops and turns are hard: each such chunk is generated with one extra bar, and the editor places its first downbeat 0.2-0.4 s before the sync word, joining it to the previous chunk on that chunk's held last bar (every chunk before a turn ends with "the last bar holds one sustained chord"). Layer and density changes inside one state are soft and may land within one bar of the word.
6. Composed endings. Every cue ends with a written decay chunk (two bars: "the texture thins to one held D and dies away") or a written stop ("the ensemble stops, no tail"); fades are only for the last half-second.
7. Conditioning for palette. After the audition, each row's winning take (its song-id and a 20-30 s range) becomes the conditioning_ref at medium strength on the first chunk of every cue that uses that palette; later cues in a Part condition on the Part's first approved cue instead. Synth chunks condition on their stage's audition take at low strength (timbre carries, notes do not). The Ending's Crossing chunk conditions on P1-B1's Crossing passage at high strength so the gesture is recognisably the same.
8. Seeds. One fixed seed per Part, logged in the plan; a retake keeps the plan and changes only the seed. Every take's song-id is saved (gen_cue.py currently discards it and still sends music_v1: fixed before any generation).
9. Free planning first. POST /v1/music/plan costs no credits: run it on two cue briefs to see how ElevenLabs itself writes v2.5 chunks before our plans are finalised.

**How often something changes.**
- A new cue only at a turn in the argument or after a silence: 40 placed cues (5 stings and one reuse included) in 43.5 minutes, one every 65 s on average.
- Inside a cue, an audible change (instrument family, density, register, silence) on a sentence that carries a new step: typically every 10-20 s, never more than one per sentence, never more than 30 s without one. 164 sync points in all.
- A new instrument at most once every 90 s, at a line gap. One big new idea per Part, at or just after its card.
- Never move on a picture cut alone.


## 4. The cue list

### Conflicts resolved
| Question | Round 1 | Decision and reason |
|---|---|---|
| Coverage | spotting map 62%, director 70-75%, music director 64%, plan v5 55-65% | **71% of the film has music present; about 2 minutes of that is a single held tone or a Foley bed, so full music is about 67%; 12 minutes are dry.** The 62% map was drawn under the old strict Foley windows (about 90 s of forced silence that the revised brief now fills with thin beds) and it skipped a dozen of the director's priority-A sync points. 75% would put music under the call to action and the plain claims. Every remaining silence sits on a claim (section 5), and the 20 dB rule keeps presence from costing the voice. |
| L7 "Machines will overtake people" | spotting: dry; director: colour change on it | The claim lands dry; the cool pulse enters 4.5 s later on "The clearest evidence" (A 50.83), so the colour code arrives with the evidence. |
| L25 numbers | director: a layer per number; spotting: drop out for the two biggest | The Crossing, then a build, then the two biggest numbers and "almost any task done at a desk" on one held note (B 79.07-98.49). |
| Foley windows | spotting and music director: music fully out around them | Revised brief: thin beds under the actuator, the solar panel and every coin, set up before and answered after (director's F rows). |
| P2A L41 | spotting: dry; director: a stamp tick on "formality"; novelty: the watched machine and a dead stop | The watched machine (63.58-85.60) with the cut on "never meant to be"; then 42 s dry through "nearly half the time". No tick. |
| P2B L47 | spotting: dry; director: remedy cue on "template" | The remedy cue enters on "useful template" and stops when Anthropic's real delay is described (32.14), so the pause is heard; music returns when the Pact is named. |
| P2B L55 | director: widen to the globe; spotting: dry | Dry: "None of it holds if it stays national" and "Almost none of this exists yet" are the conditions of the Pact and need no help. |
| P2B L61 | director: out on "supposition"; novelty: deceptive cadence | The domestic cue builds under "Suppose" and lands on B minor under "That's an enormous supposition", then decays; the coin bed fades in on "within a few years". |
| P3B tally | spotting: drop out; director: resolve on "alive" | One held note from "Adding up", opening into a warm chord on "alive" (214.14). |
| Part Four | spotting: leanest (54%); music director: fullest | L91 dry after the card, then the fullest stretch of the film (75%). |
| Pact palette | music director and novelty: brass and organ chorale; instruments: chamber strings | String quartet with horns (people agreeing, not a state ceremony); audition row 9 can overturn it. |
| Clock tick | v5 and music director: a running layer | No ticks in the score at all; the sine pulse and the pizzicato count do the clock's job; the Foley pass owns ticks. |
| Tempo | novelty: one 46-based family; music director: a grid per Part | The Part grid. Cues meet across silences or held notes, so shared multiples are not needed. |
| Ending card | spotting and music director: a sting; director: silence | Silence (3.5 s): the only card without the motif, before the recap of the failed runs. |
| Ending resolution | music director and spotting: resolve before the coin | The brief governs: the cue plays thinned under the coin and settles on "us." (245.71); silent at the cut to COIN-END (248.167). |
| Cut as decoration or wrong connotation | celesta, glass harmonica, cimbalom, bowed metal, electrical hum, heartbeat, prime-number rhythm, 7/8 rail | Out. Whale click codas (P7 L143) may go to the Foley pass if Geoff wants them; they are not score. |
| Motif sessions | music director: two | One session, for the five card stings; the Pact and Moon statements are written into their own cues. |
| Crossing | novelty: two stems | One chunk in P1-B1 and one in P7-3: no stems needed. |

### Ending, in detail (P7-3)
L145 (196.65): the Crossing returns with the solo cello and the stage 5 synth; on "closes." (202.56) they settle into one chord. L147 from "I made this film" (214.39): open strings, soft organ, the HUMAN phrase on cellos with the warm synth in unison in the gaps. On "The people whose work" (229.63) the cue hands over to OPEN_score_v3: the last 8.8 s of its run-up to the title hit (score clock about 24.4 to 33.2, exact in and out from a free onset check), with the hit cut out, so the run-up peaks on "We are still the ones deciding what comes next" (234.08-237.07). Where the opener's hit came, the coin now flips: from "and the coin is still in the air" (238.45) the cue's own last chunk takes over as a thinned COIN HOLD 8-12 dB under the coin Foley, no event on its hits, and settles on D with no attack on "us." (245.71; checked against the Foley's transients by an onset check of sfx seg5_p7.wav and moved within "closest to us" if they coincide). It has decayed to silence at 248.167. Nothing plays in COIN-END.

### The cues
Columns: start and end are section-local seconds; family and level (1 single tone to 5 full in a gap); the sync points are inside the cue. Source: every cue is its own generation except the stings (motif session), P1-C2 and P2-B4 (chunks of the cue before them) and P7-1 (an edit of approved Part Two audio). Full rows, with lines and exact words, in music/spotting_v2.csv.

### Part One

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P1-A1 | SECTION-A | 4.71-44.87 | "Count that work in hours, and ... and factories, kitchens and care homes." (L5) | weight 2 | solo cello (Part One guest) in low register, pizzicato count, low strings, organ flute pedal | The count starts from people: human work is warm, so the first thing the film counts gets the warm colour. | 15.63 "By nineteen hundred": pizzicato count doubles; 19.11 "Today": low strings widen; 39.43 "The rest is physical": thins to cello and pedal | 1 bar swell from nothing / composed decay into the 1.4 s gap |
| P1-A2 | SECTION-A | 50.83-122.40 | "The clearest evidence is a measurement. ... 40 times a person's working week." (L7-L11) | curious pulse 3 | synth stage 1 sine pulse, MACHINE cell, sub-bass, high violin harmonics; no acoustic lead | The machine colour arrives with the first evidence of machines, so the colour code is taught by the argument itself; the pulse tightens as capability compounds and stops so the crescendo owns the loop. | 50.83 "The clearest evidence": stage 1 sine pulse enters; 63.15 "A few years ago": pulse doubles as the METR curve climbs; 73.29 "AI has also started": sub-bass enters, D Dorian; 81.87 "twice as fast": cell moves up an octave; 104.14 "AI research happens": data-centre colour, wider pad; 115.35 "10 times": second sine pulse; 119.57 "40 times": full, then the composed stop | enters alone on the evidence / composed hard stop at 121.67 ("week."), silent by 122.40 |
| P1-B1 | SECTION-B | 45.31-125.72 | "country of geniuses in a data ... friction that slows any human organisation." (L23-L27) | curious pulse 3 | cool bed (sub, low-passed pad, high shimmer), synth stage 1, solo cello for the CROSSING, low strings | Awe at a country of geniuses, then the film's first crossover heard as the CROSSING: the sine climbs past the cello on "pass"; the biggest numbers land on one held note, and copies get a fast clock that the next section answers with a slow one. | 45.31 "country of geniuses": cool pad and shimmer; 60.30 "AGI": held chord, no movement; 64.60 "In the simulation": CROSSING starts, slow long notes; 66.37 "pass": the sine passes the cello; 69.70 "By the start of": a build, one layer every two bars; 79.07 "twenty thousand times": all out but one held high note; 99.86 "Even those numbers understate": pad returns, sine doubled at the octave; 118.04 "Every new copy starts": sine pulse in sixteenths, the fast clock | enters on the image, cool pad from silence / fast pulse stops dead at 125.72; the section tail is room tone |
| P1-C1 | SECTION-C | 1.40-82.94 | "slower clock. Every robot has to ... built first, and who it's for." (L29-L33) | momentum 3 | held low horn and organ pedal D (Foley bed), then pizzicato and sine pulse in half-time, low strings; at 65.05 warm strings and cool pad in one chord | Physical work gets a slower clock: still under the actuator, then half the earlier pulse rate; the two colours sound together for the first time on "two crossovers", the film's frame. | 1.40 "slower clock": held low horn and organ D, no pulse; 6.50 actuator Foley 6.5-11.25: bed holds still, no event; 13.75 "At the end of": pizzicato and sine in half-time (the slower clock); 36.42 "For the next few years": ostinato grows; 46.03 "Once robots are building": the ostinato doubles back on itself; 59.09 "billion,": peak, then release; 65.05 "So there are two crossovers": warm strings and cool pad in one held chord; 82.54 "for.": the chord releases | held bed enters on "slower" / held chord releases on "for." (82.54), decays by 82.94 |
| P1-C2 | SECTION-C | 100.14-110.71 | "Those odds are not fixed yet. ... go well, and what it took." (L35) | hold 1 | COIN HOLD: held D chord on strings and organ flute stops, no vibrato, no transients | The odds land bare, then hope re-enters with "not fixed yet" and the coin carries the line; the music sits 8-12 dB under the coin. | 100.14 "Those odds are not fixed yet": held D chord; 102.30 coin Foley 102.3-110.7: bed holds, no event | one held chord fades in on "Those odds" / decays with the coin Foley tail at the section end |

### Part Two

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P2-S | P2A | 0.00-6.43 | "Part Two. The Takeoff and the ... Two. The Takeoff and the Pact." (L37) | motif sting 5 | glassy synth (stage 2) over dark organ; bass clarinet doubles the low D | Announces the dangerous Part: the DAWN figure's fourth note falls to E-flat, so the film's question wobbles. | 3.96 gap after the title: fourth note falls to E-flat | low organ D from the cut / DAWN fourth note decays under L39 |
| P2-A1 | P2A | 6.43-38.20 | "It's twenty twenty-seven, and the most ... of people can check the last." (L39) | risk 3 | high violin harmonic on A, sub pulse, synth stage 2 MACHINE cell copied in canon, bass clarinet, sul ponticello tremolo; low D pedal throughout | The takeoff loop made audible: a model copies a model (canon), the copy drifts out of tune, and the loop speeds past what anyone can check. | 6.43 "most dangerous stretch": one high harmonic, sub pulse; 10.82 "During the takeoff": MACHINE cell enters (stage 2); 15.62 "The older model writes": second synth copies the cell one beat late; 25.56 "If its goals have drifted": the copy detunes, tape-warped, E-flat, Phrygian; 33.47 "Each generation arrives faster": cell in sixteenths, tremolo rises | one high harmonic over the card's decay / hard stop on "Researchers" (38.20), sub D fades |
| P2-A2 | P2A | 38.20-58.10 | "Researchers call a system like that ... built it, whose leaders nobody elected." (L39) | risk 2 | sub-bass D fading to room tone; HUMAN on cellos and organ; trombones and horns swell on B-flat over D | The question turns from machines to people: the HUMAN phrase asks "whose intentions", and an unresolved B-flat under "nobody elected" is power without consent. | 38.20 "Researchers call a system misaligned": sub D fades to near silence; 44.53 "Even a model that does exactly": HUMAN on cellos, free time; 50.25 "People have never agreed": low brass B-flat over D, unresolved | sub D left from the stop / stops dead on "elected." (58.10) |
| P2-A3 | P2A | 63.58-85.60 | "A system can learn to behave ... it was never meant to be." (L41) | risk 2 | synth stage 2 arpeggio, filter closed, low-middle register; sub D | The watched machine: the same figure behaves differently "when the task looked real" (it detunes), and the cut on "never meant to be" is the loss of control; the rest of L41 lands on room tone. | 63.58 "behave well only while it's being tested": clean arpeggio; 77.25 "real": the arpeggio slips out of tune; 85.60 "be.": hard cut, 30 ms | clean arpeggio enters on the second sentence / cut dead on "be." (85.60), no tail |
| P2-A4 | P2A | 127.56-209.57 | "At the end of November, Anthropic ... what once only states could do." (L43-L45) | risk 3 | sub pulse at 120, bass clarinet in gaps, low strings; from 169.04 RISK in basses with beating subs, sul ponticello tremolo, horns | Reportage for a real event (investigative pace, no melody), then the dual-use list widens: one layer per threat, so the viewer feels the list grow. | 127.56 "At the end of November": dry sub pulse; 141.76 "Days later": pulse steadies, low strings; 151.19 "Then they told the operators": pulse doubles; 169.04 "Encryption is one case": RISK enters, the turn to the wider threat; 179.69 "mirror life": sul ponticello tremolo high; 193.18 "Drone swarms": horns, low; 201.37 "Persuasion": last layer, then the stop | dry sub pulse after 9 s of silence / composed stop on "do." (209.57), L46 on room tone |
| P2-B1 | P2B | 1.36-32.14 | "useful template. A specific dangerous capability ... whenever the safety tools aren't ready." (L47) | curious pulse 2 | string quartet (Part Two B guest), horn chord, synth stage 2 with the filter half open, low D pedal still held, D Mixolydian | The first remedy gets a brighter mode at once: the problem becomes solvable; when the narration describes a real pause, the music pauses too and stays out until the Pact is named. | 1.36 "useful template": brighter mode over the old D pedal; 11.20 "The labs had every reason": horn chord; 23.83 "The harder job": quartet takes the lead, then a composed stop | enters on "useful template" / stops on "In December" (32.14): the real pause is heard as silence until the Pact |
| P2-B2 | P2B | 60.36-166.60 | "What would make the takeoff safe ... nuclear launch decisions in human hands." (L49-L53) | curious pulse 3 | horns (DAWN rising on horn choir), string quartet, MACHINE cell on pizzicato in human time, sub; 84 BPM 4/4 | The Pact is heard as the first way out: the pedal lets go; the machine cell now plays at a human pace on plucked strings; the mechanism gets precise, clear figures. | 60.36 "What would make the takeoff safe": the bass moves (pedal lets go); 64.60 "Pact.": DAWN rises on horns, peaks in the gap at 72.72; 73.99 "rests on verification": pizzicato MACHINE cell, quartet; 87.79 "If every advanced chip": texture change; 112.58 "The second requirement": horn chord, new figure; 127.96 "A lab can already prove": figure moves up a register; 148.21 "a longer list": thins to one held tone | the bass moves for the first time on L49 / thins to one held tone from 148.21, decays by 166.60 |
| P2-B3 | P2B | 210.50-296.99 | "The domestic half of the Pact ... the gains. That's an enormous supposition." (L57-L61) | weight 3 | low strings, string quartet, horns from 239.47; 3/4, 84 BPM; D major, B minor at the end | The domestic half is about people, so it is warm and in a human 3/4; Alaska opens it up; the build under "Suppose" lands on an unexpected minor chord, so the hope stays honest about how much must go right. | 210.50 "The domestic half": low strings, 3/4; 222.19 "intelligence curse": darker, cellos low; 239.47 "The package": horns enter, D major; 256.64 "An independent statistical agency": quartet alone, lighter; 270.87 "Since nineteen eighty-two, Alaska": wider, the lift; 286.58 "Suppose all of that": chorale builds; 294.74 "That's an enormous supposition": lands on B minor | low strings from silence / deceptive cadence on "supposition", decays by 296.99 |
| P2-B4 | P2B | 303.27-312.42 | "within a few years. The rest ... where the luck holds as well." (L61) | hold 1 | held D chord, Lydian colour: violin harmonics and organ flute, no transients (COIN HOLD) | Hope begins quietly under the coin as the film turns to the run that goes well; 8-12 dB under the coin, no event on its ring. | 303.27 "within a few years": bed fades in; 304.70 coin Foley 304.7-312.4: bed holds | fades in on "within a few years" / with the coin Foley tail at the section end |

### Part Three

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P3-S | P3A | 0.00-5.77 | "Part Three. The Mind. ... Part Three. The Mind." (L63) | motif sting 5 | harp (Part Three guest) and synth stage 3 FM bell over organ, D Lydian | The Mind opens in light: DAWN complete and bright for the first time. | 3.32 gap after the title: fourth note, an octave higher | from the cut / decays under L65 |
| P3-A1 | P3A | 5.77-55.69 | "In the run this film follows, ... absorb the mathematics it draws on." (L65) | wonder 3 | free time: synth stage 3 wavetable pad, violin harmonics, low organ; FM bell notes in line gaps only | Free time where the subject is open-ended mathematics; the music thins to a single note when the mathematician admits he is still absorbing the proof. | 5.77 "In the run this film follows": free-time pad; 15.71 "It has already started": a second, higher pad layer; 36.34 "The proof runs to": pad brightens; 46.35 "Five days later": second wave; 51.69 "Alpöge says": one held note | floating pad under L65 / thins to one note on "Alpöge", out by 55.69 |
| P3-A2 | P3A | 56.88-140.74 | "The researcher Damon Binder tracks the ... rare metals that industry depends on." (L67-L69) | wonder 3 | harp arpeggio in 6/8 at 72, organ swell, strings; from 86.56 MACHINE cell softened into a stage 3 FM arpeggio, low-passed | The tally of falling problems is felt (a note added each bar), then discovery machines work at a human pace: brisk curiosity, not threat. | 56.88 "Damon Binder": harp arpeggio, sparse; 66.44 "Since May": a note added each bar; 69.75 "fallen.": organ swell blooms; 86.56 "Most science": MACHINE cell in 6/8, the turn; 115.79 "In twenty twenty-nine come": glassy wavetable colour for quantum; 130.75 "Among the first results": thins | harp arpeggio from silence / composed decay on "depends on." (140.74) |
| P3-A3 | P3A | 164.34-213.49 | "A virtual cell catches most of ... the twenty thirties they become routine." (L71-L73) | wonder 3 | synth stage 3 evolving wavetable pad, harp harmonics; cellos and horn from 192.76 | Inside a cell: wonder at a simulated body, then the only warm swell in the Mind on a person who walks again. | 164.34 "A virtual cell": pad and harp harmonics; 173.33 "about half": gentle rise; 192.76 "The brain gets a map": cellos enter; 208.88 "walk again": warm swell, strings and horn | pad from nothing after the dry trial numbers / decays by the section end |
| P3-B1 | P3B | 4.04-59.58 | "A single-dose cure arrives around twenty ... new classes of antibiotics in decades." (L75) | weight 3 | cellos and horn, low strings, harp; 6/8 felt slow; D major | Medicine is human, so the warm colour leads; the swell lands on the children who reach school age, the moral centre of the story. | 4.04 "A single-dose cure": low strings; 32.41 "Gene drives": cellos; 46.13 "children reaching school age": swell; HUMAN on cellos in the gap; 48.09 "Tuberculosis follows": thins | low strings after the death toll / thins under tuberculosis, decays into the gap |
| P3-B2 | P3B | 72.57-114.17 | "By twenty thirty, anyone with a ... treated their water for a century." (L77) | wonder 2 | low strings and organ flute, faint synth stage 3 pad (AI care), one warm line on the cello section | An AI doctor is machine help for a person, so both colours sit together, very low; one warm line for the fever at three in the morning. | 72.57 "By twenty thirty, anyone": low strings and cool pad together; 86.17 "three in the morning": one warm cello line; 101.04 "Sensors": high shimmer | very low, under "By twenty thirty, anyone" / decays by "century." (114.17); L79 dry |
| P3-B3 | P3B | 142.85-234.14 | "months. Cervical cancer kills around three ... we already know how to beat." (L79-L85) | wonder 3 | strings and horn (relief); from 178.60 harp and low-passed stage 3 FM arpeggio, a light ostinato; held note 206.78-214.14 | Relief after an injustice told dry; then the run of firsts moves item to item; the tally thins to one held note and opens into a warm chord on "alive". Drop-out 154.60-178.60: L81 heart-disease numbers told plainly. | 142.85 "months.": warm chord opens (relief); 178.60 "Around twenty thirty-two": light ostinato; 184.54 "Alzheimer's": next item, new figure; 197.89 "HIV": next item; 206.78 "Adding up those forecasts": one held note; 214.14 "alive,": the note opens into a warm chord; 219.78 "Global life expectancy": soft return | warm chord opens on "months." / composed decay on "beat." (234.14) |
| P3-B4 | P3B | 265.38-284.83 | "Slowing human ageing by a quarter ... agreements were made before twenty thirty." (L87-L88) | hold 2 | strings and horn bloom, then a suspended chord on strings and organ, no transients (COIN HOLD) | Hope blooms on fifteen years of life, is held back by the caveat, and stays unresolved under the coin and "None of these cures arrives on its own"; the Engine card resolves it. | 268.26 "fifteen years of life": bloom; 275.23 after "twenty forty.": recedes to a suspended chord; 276.20 coin Foley 276.2-284.8: bed holds | enters under "Slowing human ageing" / the suspended chord ends with the coin tail at the section end |

### Part Four

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P4-S | P4 | 0.00-5.69 | "Part Four. The Engine. ... Part Four. The Engine." (L89) | motif sting 5 | tuba (Part Four guest), trombones, organ; one soft timpani note on the fourth note | The Engine card resolves Part Three's suspended chord: the cures depend on the agreements, and the build-out is what comes next. | 3.24 gap after the title: fourth note resolves the suspension, timpani | from the cut / decays before L91 |
| P4-2 | P4 | 40.25-60.66 | "The early build-out is dirty. The ... follows is fast and very large." (L93) | risk 2 | RISK in basses with beating subs, tuba low, no pulse | The dirty bet: a grinding drone for the cost of the race, gone before "the carbon stays in the air for centuries" so that claim lands alone. | 40.25 "dirty": RISK drone; 51.49 "The bet is that": drone thickens | drone on "The early build-out is dirty" / composed decay to nothing on "large." (60.66) |
| P4-3 | P4 | 71.74-135.67 | "In this version the clean build-out ... robots that work a full shift." (L95) | momentum 4 | sunrise bed: horns, strings, violin harmonics, D Lydian, no pulse (under the panel Foley); then stage 4 sequence in 5/4, tuba, trombones, D Mixolydian | The turn gets its colour at once, the panel explode is the feature, and the momentum starts with the facts of the clean build. | 71.74 "In this version the clean build-out": sunrise bed, no pulse; 76.50 panel Foley 76.5-86.6: bed holds still; 86.64 "The world's solar fleet passed": sequence and tuba (the answer); 99.80 "once robots": lift to A, denser; 120.24 "Cheap sodium batteries": strings take over, back to D | bright bed on the turn "In this version" / releases on "shift." (135.67) |
| P4-4 | P4 | 136.89-188.27 | "The grid costs almost as much ... join national grids into continental supergrids." (L97) | momentum 4 | stage 4 sequence held on one note, then full: sequence, tuba, trombones, strings; timpani none | The grid is the slow part: the drive stalls, then kicks in when superintelligence goes after the slow parts. | 136.89 "The grid costs": sequence stalls on one note; 159.37 "Superintelligence goes after the slow parts": drive kicks in; 180.82 "Robots string the lines": full | sequence stalls on a held note / decays into the gap after "supergrids." (188.27) |
| P4-5 | P4 | 206.52-235.03 | "Light replaces copper between chips, because ... today's chips throw away as heat." (L99) | curious pulse 2 | synth stage 4 sequence behind a resonant low-pass filter that slowly opens; sub | Efficiency made audible: light replacing copper sounds like a dull signal turning bright. | 206.52 "Light replaces copper": muffled sequence; 215.03 filter half open; 225.71 "Further out": filter fully open, then thins | muffled sequence on "Light" / decays on "heat." (235.03) |
| P4-6 | P4 | 236.97-276.30 | "Fusion is the longer-term prize. Its ... forties they start feeding the grid." (L101) | wonder 4 | low organ, strings, horns, faint stage 4 granular shimmer; timpani on the peak | Elemental awe for fusion, peaking where the physics is settled. | 236.97 "Fusion": low organ and strings; 252.16 "AI already steers plasma": granular shimmer; 268.43 "settles the physics": peak, timpani; 270.10 "By twenty forty": recedes | low organ and strings on "Fusion" / decays by the section end |

### Part Five

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P5-S | P5 | 0.00-5.93 | "Part Five. The Hands. ... Part Five. The Hands." (L103) | motif sting 5 | vibraphone, motor off (Part Five guest), doubled by the stage 4 sequence | DAWN in diminution, repeated as an ostinato: the motif becomes a machine part. | 3.48 gap after the title: the figure repeats as a loop | from the cut / stops before L105 |
| P5-1 | P5 | 36.85-78.75 | "What those zones build first is ... the difference between renting and owning." (L107) | momentum 4 | stage 4 sequence, vibraphone, spiccato low strings in canon (1, 2, 4 voices); one anvil hit in the gap at 69.47; warm strings at the end; 120 BPM 4/4 | Self-replication felt: each copy is a new voice entering a bar later; it ends warm on a family that can own a home. | 36.85 "more factories": one voice; 42.69 "copy of itself": vibraphone copies it a bar later; 51.02 "The copy then does the same": four voices; 69.47 gap after "a year.": anvil; 69.51 "housing": warm strings | one sequence voice on "What those zones build" / resolves warm on "owning." and stops before "Even in the runs" |
| P5-2 | P5 | 109.88-158.54 | "Heavy industry makes the basic materials ... from standard units in a factory." (L111) | momentum 3 | trombones, tuba, stage 4 sequence low, anvil in gaps only, low strings | Heat and power for heavy industry, stopping so the nerve-agent warning lands dry. | 109.88 "Heavy industry": low brass; 124.94 "A newer process": sequence enters; 140.19 "What held these processes": fuller; 154.67 "Chemical plants": thins | low brass after the dry hard years / stops before "The Pact watches them" (158.54) |
| P5-3 | P5 | 206.57-262.26 | "Robots lay high-speed rail at thousands ... water use by about thirty percent." (L115-L117) | curious pulse 2 | light stage 4 sequence and vibraphone, pizzicato, high violin harmonics | A montage of plenty moves item to item without weight. | 206.57 "high-speed rail": light pulse; 215.49 "Old phones": new figure; 226.61 "Food changes too": warmer colour; 243.53 "Meat grown from animal cells": thins to vibraphone and harmonics | light sequence on "Robots lay" / crossfades into the Moon at 264.04 |
| P5-4 | P5 | 264.04-316.55 | "In April twenty twenty-six, Artemis II ... beams solar power to the ground." (L119) | wonder 4 | free time: horn (DAWN for space), strings, organ; stage 4 sequence softly from 283.02; D Lydian | Frontier wonder: the Moon as a place where machines and people build. | 264.04 "Artemis II": horn, free time; 283.02 "those bases start an industry": soft sequence; 295.00 "electromagnetic launchers": swell; 302.07 "Reusable tugs": recedes | free time, horn / decays by the section end |

### Part Six

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P6-S | P6 | 0.00-5.69 | "Part Six. The Home. ... Part Six. The Home." (L121) | motif sting 5 | alto flute (Part Six guest) over low organ, D Aeolian | The Home opens with the DAWN figure inverted (falling): the planet is the fragile, human thing. | 3.24 gap after the title: falling fourth note | from the cut / decays under L123 |
| P6-1 | P6 | 5.69-68.59 | "All of this happens on a ... body from cooling itself by sweating." (L123-L125) | weight 2 | low strings, alto flute in gaps, faint stage 4 granular haze; 3/4 at 66, D Aeolian; cellos from 53.02 | Gravity for the planet; the music follows the emissions path (denser as they rise, thinner as they fall), then turns to the people heat endangers and stops so "in danger within hours" lands alone. Drop-out 16.58-23.74: the 1.5 degree line told plainly. | 23.74 after "above it.": re-enters with one low note (the line is crossed); 32.27 "emissions keep rising": denser; 40.51 "They level off": thinner, line descends; 53.02 "Most of the danger": cellos | sparse low strings under L123 / out on "Anyone" (68.59) |
| P6-2 | P6 | 119.10-174.09 | "The hardest decision is whether to ... else or can switch it off." (L129) | risk 2 | suspended chord on strings and organ, violin-harmonic haze, alto flute; no pulse | Moral ambiguity: the chord never resolves while cooling the planet is weighed; the haze sounds where the narration describes it. | 119.10 "The hardest decision": suspended chord; 130.54 "Mount Pinatubo": colder; 139.72 "haze": violin-harmonic haze; 168.17 "It runs under the Pact": eases, still unresolved | suspended chord on "The hardest decision" / left unresolved, decays in the gap |
| P6-3 | P6 | 194.90-258.60 | "Rain absorbs carbon dioxide and turns ... first one able to attempt it." (L131-L133) | weight 3 | low strings, alto flute, pizzicato droplets, stage 4 granular shimmer at 212.76; warm strings and horns from 222.15 | The planet's own slow cleaning is patient; grinding rock opens the texture; the carbon peak resolves the harmony, the turning point of the climate story. | 194.90 "Rain absorbs carbon dioxide": patient pulse; 198.52 "falls on rocks": pizzicato droplets; 212.76 "Grind the same rock": granular shimmer; 222.15 "In the simulation": warm strings; 229.47 "fifty-five": resolves to D major; 240.12 "grinding and spreading": low sequence returns; 248.20 "That is an industry": warm build to the end | patient pulse on "Rain absorbs" / lands on "attempt it." (258.60), decays by the section end |

### Ending

| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |
|---|---|---|---|---|---|---|---|---|
| P7-1 | P7 | 3.50-43.79 | "The runs that went badly in ... need little else to run a" (L135) | risk 2 | edit of P2-A1 drift (tape-warped cell) over P2-A4 RISK; no new generation | The bad runs rhyme with the takeoff danger: the degraded machine voice returns alone, capability without agreement. | 3.50 "The runs that went badly": degraded cell; 27.93 "A few megacorporations": RISK low | degraded synth after the silent card / out before "digital dictatorship" (43.79) |
| P7-2 | P7 | 116.64-194.81 | "Every child can have a tutor ... more are bound for interstellar space." (L141-L143) | wonder 4 | low strings and organ; from 137.35 wide strings, horns, warm synth (stage 5 colour, not yet in unison); timpani at the largest swell | Warmth for tutors and elders, then the film's widest wonder: the largest arrangement of the score lands on another world's continents, oceans and clouds. | 116.64 "Every child can have": tender; 137.35 "Researchers are already using AI": opens wide; 147.22 "On the far side of the Moon": horns; 163.43 "Further out, the Sun": build; 180.75 "continents, oceans and clouds": largest swell, timpani; 188.08 "By twenty forty, probes": recedes | tender low strings on "Every child", after the plainly spoken call to action / decays into the gap before L145 |
| P7-3 | P7 | 196.65-248.17 | "Around twenty forty, machines pass people ... with the people closest to us." (L145-L147) | ending 4 | solo cello and stage 5 warm synth (CROSSING reprise), open strings, soft organ, HUMAN on cellos with the warm synth in unison; OPEN_score_v3 passage 229.63-238.45; held D chord under the coin | The second crossover keeps the cello: machine and human voices settle into one chord; the ending lands on the opener's own music, peaks on "We are still the ones deciding", and thins under the coin to resolve warmly on the last words. | 196.65 "machines pass people in physical work too": CROSSING, the synth does not overtake; 202.56 "closes.": one chord; 214.39 "I made this film": lead-in, HUMAN on cellos; 221.02 "In the version that goes well": warmer; 229.63 "The people whose work": OPEN_score_v3 run-up (the hit cut out); 234.08 "We are still the ones deciding": the run-up's peak; 238.45 "and the coin is still in the air": thinned held chord, 8-12 dB under the coin Foley (238.6-248.1), no event on its hits; 245.71 "us.": the chord settles on D, no attack | CROSSING reprise on L145 / thinned under the coin, resolves on "us." (245.71), silent at the cut to COIN-END (248.167) |

### Coverage
| Part | Cues | Length | Music present | Share |
|---|---|---|---|---|
| One (with OPENING's existing score) | 5 | 7:35 | 5:27 | 72% |
| Two | 9 | 8:59 | 6:35 | 73% |
| Three | 8 | 8:20 | 6:13 | 75% |
| Four | 6 | 4:38 | 3:29 | 75% |
| Five | 5 | 5:19 | 3:25 | 64% |
| Six | 4 | 4:21 | 3:00 | 69% |
| Ending (with COIN-END) | 3 | 4:22 | 2:50 | 65% |
| **Film** | **40** | **43:34** | **30:59** | **71%** |

## 5. Silences
Dry means the voice on room tone, with the Foley where the picture has it. Spans of 3 s or more, section-local.

| Section | Span (s) | Words | Why |
|---|---|---|---|
| SECTION-A | 0.00-4.71 | "In an ordinary week, most adults go to work." | the opener's hit has just rung out; the plain sentence resets the ear |
| SECTION-A | 44.87-50.83 | "Machines will overtake people at thinking work first, and quickly." | the film's first claim lands alone |
| SECTION-A | 122.40-166.88 | "Now imagine ..." to the Part card | the crescendo is Foley only (brief: none from 123.0) |
| SECTION-B | 0.00-45.31 | "This film is a scenario ..." | the scenario contract is candour; mood would undercut it |
| SECTION-C | 82.94-100.14 | "Nobody can calculate the odds ... a bridge or an airliner." | the odds of disaster land bare |
| P2A | 58.10-63.58 | "The ways this goes wrong can be very hard to detect ..." | a beat of room tone after "nobody elected" |
| P2A | 85.60-127.56 | "Or the people nominally in charge ..." to "lost control nearly half the time." and 9 s after | the darkest number in the film; helplessness needs no score |
| P2A | 209.57-226.58 | "Militaries now have to decide whether a machine may choose for itself to kill ..." | the hardest moral line, alone |
| P2B | 32.14-60.36 | "In December twenty twenty-six, Anthropic delayed ..." | the real pause is heard as a pause; the Pact then enters on music |
| P2B | 166.60-210.50 | "None of it holds if it stays national ... Almost none of this exists yet ..." | the Pact's conditions, told plainly |
| P2B | 296.99-303.27 | "China would have to decide ..." | honesty after the deceptive cadence |
| P3A | 140.74-164.34 | "Biology gets its version ... fewer than three in ten drugs ..." | the trial-failure numbers land as facts |
| P3B | 0.00-4.04 | "Malaria kills around six hundred thousand people a year." | the death toll before any hope |
| P3B | 59.58-72.57 | "Ordinary care changes even more. The world is short of ..." | a reset between malaria and care; the shortage told plainly |
| P3B | 114.17-142.85 | "Women were under-studied ... told the pain is normal ..." | music would sentimentalise an injustice; relief enters on "months." |
| P3B | 154.60-178.60 | "Heart disease and stroke are the biggest killers ..." | the largest killer as plain numbers |
| P3B | 234.14-265.38 | "Ageing is the longer project ..." | the far horizon stated soberly before the bloom |
| P4 | 5.69-40.25 | "Through the twenty thirties, the limit on AI is electricity ..." | the bottleneck stated plainly after the card |
| P4 | 60.66-71.74 | "If it isn't, the ... stays in the air for centuries." | the cost of the dirty bet lands alone |
| P4 | 188.27-206.52 | "By the end of twenty forty there's ... four and a half thousand times ..." | the compute number lands before the filter opens |
| P5 | 5.93-36.85 | "Through the twenty thirties, people still do ... five years of permits ..." | the wry point about paperwork needs no help |
| P5 | 78.75-109.88 | "Even in the runs that go well ..." (L109) | the cost to working people after a minute of exhilaration |
| P5 | 158.54-206.57 | "The Pact watches them closely ... nerve agent ... About two billion people lack ..." | danger inside progress, then the water facts told plainly |
| P6 | 16.58-23.74 | "Overshooting one and a half degrees of warming is now almost certain ..." | the line is crossed in silence; one low note answers it |
| P6 | 68.59-119.10 | "Anyone without somewhere cool to go is then in danger within hours ..." through the first fixes | injustice lands; the repairs are told plainly, so the hardest decision enters fresh |
| P6 | 174.09-194.90 | "None of that removes the carbon dioxide already in the air ..." | the unresolved chord is left hanging over the cut |
| P7 | 0.00-3.50 | Ending card | the only silent card: a pause before the recap of failure |
| P7 | 43.79-116.64 | "digital dictatorship. Ordinary people have leverage ..." to "Every child" | the call to action in plain speech: the film stops performing and talks to the viewer |
| COIN-END | all (14.25 s) | the Haldane quote, the coin lands | Foley only (Geoff, twice) |

Thinned rather than silent (one held tone or a Foley bed): SECTION-B 79.07-98.49; P2B 148.21-166.60; P3A 51.69-55.69; P3B 206.78-214.14; the actuator bed (C 1.40-13.75), the solar bed (P4 71.74-86.64) and the four coin holds.

## 6. The mix

| Item | Rule |
|---|---|
| Speech spans | From vo words.json: each span runs from the first word's start minus 0.15 s to the last word's end plus 0.30 s; spans less than 1.2 s apart merge, so the music never pumps between sentences of one line. |
| Under speech | Music plus Foley momentary loudness at least 23 LU under the voice's short-term loudness (3 dB of margin on the 20 dB rule). The gain is computed every 100 ms from the measured music level, not a fixed dB, with a 150 ms look-ahead attack and a 600 ms release; the whole timeline is known, so nothing is reactive. |
| Carve | The music bus splits at 1 kHz and 4 kHz (Linkwitz-Riley). Under speech the 1-4 kHz band takes 6 dB more cut than the broadband duck; below 1 kHz and above 4 kHz only the duck applies, so the music keeps its body and air. The same envelope drives both. |
| Voice | A gentle leveller keeps the narration's short-term loudness range within about 4 LU, so quiet words never drop under the bed. Timbre untouched. |
| In gaps | Gaps of 1.2 s or more: the music rises 8-12 dB to its own level. Part cards, the Crossing, holds after a cue's last line and the P7 swell: up to 6 LU under the voice's speech level. Gaps under 1.2 s: no rise. |
| Foley windows | The bed sits 8-12 dB under the Foley's momentary level and still obeys the speech rule where he speaks. Foley hits of 2 s or less are the allowed exception; sustained Foley under speech follows the speech rule. |
| Stems | None by default: variation is written into the chunks. Six-stem separation only for a cue that fails the contrast check twice because of its pulse; the pulse (drums plus bass stems) is then lowered under speech. Reserve: 4 cues. |
| Transitions | Hard cut on a held note (30 ms) before a key claim; pedal handoff (2-4 s overlap on a shared D) inside a Part; crossfade through silence (0.5-1.5 s gap) between different tempos; Part card: sting from the cut, fourth note in the gap, next cue under its decay; Foley window: set up, hold, answer after the tail. Splices land on held notes; no reverb, time-stretch or pitch-shift (decision 5). |
| Placement | A new tools/edit/music_track.py reads music/cues.json (file, source in and out, section, section-local start, splices, gains) and writes a film-length music stem, mixed at assembly next to the Foley stem (amix, normalize=0). OPENING keeps its own mix; the stem is hard-zeroed from COIN-END's start. |
| Delivery gate | tools/edit/contrast_check.py runs on every section and on the full film (VOICE = narration stem, BACKGROUND = music plus Foley stem). Pass: no FAIL span over 2 s; short exceptions only at the listed Foley hits; median contrast 23 dB or more; worst 5% at 20 dB or more. A failing span is fixed on that cue (more duck, then a lighter chunk or a stem), never by raising the voice. Then the listening test with the loud-environment recording, then -14 LUFS integrated and -1 dBTP, and the check runs once more on the master's stems. |

## 7. Production plan

### Order of work
1. **Free preparation (code, no credits).** gen_cue.py: music_v2_5, CompositionPlan chunks, seed, conditioning_ref, save every song-id, dry by default. A plan builder that reads music/spotting_v2.csv and writes chunk lengths in whole bars from the sync words, with the fixed wording blocks. music_track.py with the ducking and carve envelope. Two free sample plans from /v1/music/plan. An onset check of OPEN_score_v3 (the ending passage) and of the coin Foley files (where their transients fall).
2. **Audition (r1_instruments.md section 6), the first paid step.** 14 generations, 200 s, about 3,000 credits, in whole-bar chunks with the fixed wordings above, played under P2A L39 through the contrast checker. Geoff marks each row A, B, C or neither; the picks lock the instrument words and become conditioning references. Read the balance before and after: this measures the real credits per minute.
3. **Pilot: the Vibe C passage again.** The motif session (1 generation) and P2-A1, P2-A2 (2 generations): P2A 0-58 under picture, mixed and checked, beside VIBE-C_v1. Geoff's yes on the method gates everything after it.
4. **The ending.** P7-3 and P7-2 (2 generations), with the OPEN_score_v3 passage; Geoff approves the landing by ear.
5. **The Parts in film order**, one batch per Part, each listed with cost per cue for Geoff's OK: One (4), Two (5 more), Three (7), Four (5), Five (4), Six (3). P7-1 is then edited from Part Two's approved audio.
6. **Mix per Part** through the contrast gate; Geoff listens per Part in picture; retakes.
7. **Assembly**: full film with Foley, delivery gate.
8. **Light Foley pass** after the music, as planned.

### Generation budget
| Item | Generations | Minutes | Credits (about 900 per minute) |
|---|---|---|---|
| Audition | 14 | 3.3 | 3,000 |
| Motif session (5 stings) | 1 | 0.9 | 800 |
| Cues: 34 placed cues (29 min placed), plus heads, composed tails and one handle bar per turn | 32 | 37.6 | 33,800 |
| Retakes (about one in three cues once) | about 10 | 11.3 | 10,200 |
| Stem separation reserve (4 cues) | 4 | 4.0 | 3,600 |
| **Total** | **about 60** | **57** | **about 51,400** |

That is 60% of the 85,000 credits, leaving about 33,600 for the Foley pass and contingency (including a 40 s generation for P7-1 if the reuse does not fit). Reused at no cost: the OPENING score, the OPEN_score_v3 passage at the end, P7-1. If the measured price is higher, the first cut is retakes (plans approved on paper first), then the three most optional cues (P1-A1, P3-B2, P5-3), which brings coverage to about 66%.

### Needs Geoff's OK
The audition batch; the pilot comparison; each Part batch (all are over 5 generations or close to it); the ending passage by ear; decisions 3 to 5 below.

## 8. Open decisions for Geoff

| # | Decision | Recommendation |
|---|---|---|
| 1 | Run the 14-generation audition (about 3,000 credits) and choose the instruments by ear | Yes, before anything else; it fixes the words every later prompt uses. |
| 2 | The ending lands on the run-up to the opener's title hit, with the hit cut out, so the coin flips where the hit was and stays in the air under the last words | Yes. The other choice, the opener's motif statement before the burst, rhymes less exactly. |
| 3 | Coverage: 71% with music present (about 67% full), 12 minutes dry, each silence on a claim | Accept. For a quieter film, P1-A1, P3-B2 and P5-3 go dry first (about 66%). |
| 4 | The Ending card is silent, the only card without the motif | Yes: it separates the ending from the Parts and sets up the recap of failure. |
| 5 | Mix processing limited to cut, place, fade, gain, EQ, compression and ducking: no reverb, time-stretch, pitch-shift or reversing | Yes: it keeps the score within the rule that only ElevenLabs makes sound; splices land on held notes instead. |
