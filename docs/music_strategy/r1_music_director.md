# R1: Music director's proposal, a musical language for C (15 Dec 2026)

Governing rule: every musical idea below serves the message. Each one says, in a phrase, what it does for the viewer. Anything that would draw attention to itself is cut.

## 1. Why C sounds repetitive, and the fix

From music/plans/vibe_C.json:

| Cause in C's plan | Effect |
|---|---|
| "92 BPM" and "D major moving to D Dorian" sit in the global styles | Every section inherits one tempo and one key feel; the model holds a single groove for 60 s |
| Global styles list both palettes (pulse and strings, organ, brass) | Every section blends the same colours; locals only nudge the mix |
| One generation for the whole minute | The model smooths its five sections into one continuous texture |
| Locals describe gradual changes ("swell in slowly", "thinning") | No event is sharp enough to be heard as a response to a sentence |
| Something always sounds, at one level | No contrast, so nothing lands |

Principles that fix it:
1. **Globals carry identity only** (instrumental, mix room for a narrator, the bans). Tempo, metre, key, mode and instruments live in each section's local styles. *Serves the message:* each idea gets its own sound.
2. **One generation per idea, not per minute.** A cue changes when the argument changes. When the change is large (tempo, metre, a hard stop) it is a separate generation joined in the edit. *Serves:* the music turns when the argument turns.
3. **Events land on sentences.** Section boundaries sit 0.2 to 0.4 s before the sentence start from words.json, at a rate of one event every 8 to 15 s (the shot rate), never on every sentence. *Serves:* the viewer feels each step of the argument.
4. **Silence and a single tone are dynamic levels**, used deliberately. *Serves:* the sharpest claims land on room tone.
5. **One rhythmic source at a time.** Layers that overlap a rhythmic cue are unmetered (drones, pads, stingers), so separate generations never fight. *Serves:* clarity under the voice.

## 2. Thematic material

Four ideas, each tied to the film's argument and to the warm human / cool machine rule. Every motif is written in fixed prompt words (instrument, register, contour, rhythm, pitch names) and reused verbatim, so separate generations share contour and colour even when notes drift.

| Motif | Prompt wording (core, never changed) | Means |
|---|---|---|
| **Dawn** (coin) | "a slow rising four-note figure, D, A, B, then the high D, each note held" | The coin in the air; the film's question |
| **Machine** | "a five-note cell on a glassy plucked synth, even eighth notes, repeating against a four-beat bar so it shifts each bar" | Machine work, copying, compounding |
| **Human** | "a slow three-note phrase on cellos and soft organ, a sigh down from D to A, then a lift to B" | People, voice, care, consent |
| **Risk** | "a low semitone rub, D against E-flat in the basses, under a soft clock tick" plus a B-flat major chord over a D pedal | Loss of control; no melody |

Coherence guarantee: one **motif session** per half of the film, a single generation (about 90 s) stating each motif in six to eight short sections, each in a different Part's colour. From it the edit cuts the Part card stingers and motif returns. Because they come from one generation, they are audibly related. The ending reuses OPEN_score_v3 itself, as decided.

How they develop (*serves:* the music tells the film's story in miniature):

| Part | Dawn | Machine | Human | Risk |
|---|---|---|---|---|
| One | card: on pizzicato, plain | appears, grows, outruns | viola, thinning as machines pass people | hint at L35 (the odds) |
| Two A | card: fourth note falls a semitone, unresolved | copies itself in canon, then drifts out of tune | answers alone at "whose intentions" | full |
| Two B (Pact) | rises again on low brass | same cell on pizzicato strings, in human time | organ chorale under it | fades |
| Three | glass and harp, Lydian, complete | gentle arpeggio serving discovery | warm strings for medicine | absent until L88 |
| Four | low brass, bright | driving ostinato with metal | rare | brief, on gas (L93) |
| Five | horn for space (L119) | moves to struck metal and spiccato: machines become physical | solo cello at L109 (hard on workers) | absent |
| Six | strings, slow 3/4 | almost absent | full, the Part's main voice | weather drone at L123 to L125 |
| Ending | the opener's own passage, warm | last echo at L141 | carries L147 | recap at L135, then gone |

## 3. Variation tools and Part palettes

Tools, each with its job:
- **Instrumentation:** cool synth for machine content, strings and organ for human content, both when the picture shows both. *Serves:* hears what the picture shows.
- **Register:** high and thin for uncertainty, low for weight, middle stays clear of the voice. *Serves:* mood without melody under speech.
- **Tempo and metre grid:** 60, 72, 84, 96, 112, 120 BPM; 4/4 for explanation, 6/8 for wonder, 7/8 for the engine, 3/4 for home. *Serves:* each Part moves at the pace of its idea.
- **Mode within D:** Ionian human, Dorian analysis, Lydian wonder, Mixolydian momentum, Phrygian and the flat sixth (B-flat) for risk; brief lifts to A or G for one passage. *Serves:* colour changes without breaking the one-world crossfades and the coin's pitch.
- **Density ladder:** single tone, drone, sparse bed, moving bed, full. *Serves:* the intensity follows the stakes.
- **Stops:** hard cut to room tone before a key claim. *Serves:* the fact lands alone.
- **Risers and releases:** a tremolo or filter rise into a turn, a held release after. *Serves:* signals "this matters" without volume.
- **Cadence budget:** half cadences (open) for questions, deceptive (to B-flat) for risk, plagal organ "amen" for human resolutions, a full close only twice: the Pact (L49) and L147. *Serves:* resolution means something when it comes.

Part signatures, so each chapter has its own colour (and the score stays novel over 44 minutes without leaving C's hybrid):

| Part | Signature colour | Tempo / metre | Mode | Typical density |
|---|---|---|---|---|
| One, Two Crossovers | "counting": pizzicato, soft tick, plucked synth | 96, 4/4 | D Dorian | sparse to moving; out for the crescendo |
| Two A, Takeoff | "cold air": sul ponticello strings, bowed metal, sub pulse | 120 pulse, free sections at 60 | Phrygian, B-flat | wide range, many stops |
| Two B, Pact | "the table": low brass and organ chorale, machine cell on pizzicato | 84, 4/4 then 3/4 at L57 | G and D Mixolydian | moving, warm |
| Three, Mind | "light": harp, glass arpeggios, string harmonics, organ swells | 72, 6/8 | D Lydian | moving, bright, warm in medicine |
| Four, Engine | "current": synth bass and low brass ostinato, struck steel, electrical hum | 112, 7/8 | D Mixolydian, lift to A | fullest Part |
| Five, Hands | "workshop": spiccato and col legno strings, metal, horn | 120, 4/4; open and free at L119 | D Mixolydian, Ionian for space | driving, one full stop |
| Six, Home | "weather": sustained strings, low organ, airy pads | 66, 3/4 | D minor colour to D major at L133 | sparse, warm |
| Ending | recap of Two's cold air, then the opener's palette, warmer | free, then the opener's tempo | D | near silent, then full, then out |

How it stays novel for 44 minutes: no two adjacent Parts share a tempo, metre or signature colour; every motif return is transformed (instrument, mode or ending changed); and cadences vary by meaning. Novelty is always tied to a change in the argument, never added for its own sake. The arranger's catalogue (r1_novelty.md) can slot into these Part colours.

## 4. Dynamics map

Levels: 0 silence or room tone, 1 single tone, 2 sparse, 3 moving bed, 4 full under voice (still ducked), 5 full in a gap or card. Times are Part-local (vo lines.json).

| Passage | Level | Why |
|---|---|---|
| Cold open (done) | 2 to 5 | existing score |
| Part One L19 to L27 | 2 to 3 | explanation; clear charts |
| Section A crescendo (out 123.0 to section end) | 0 | Astra Foley owns it |
| Section C actuator explode, coin (out 5.0 to 12.25, 100.8 to 111.7) | 0 | Foley owns them |
| L29 to L33 | 3 | physical work, slower clock |
| L35 "the odds" | 1 | a fact that must land |
| P2 card, L39 | 5, then 1 to 4, then 0 to 3 | see section 6 |
| L41 to L46 | 0 to 2 | the heaviest claims; "lost control nearly half the time" and L46 on room tone |
| L47 to L61 Pact | 3, peak 4 at L49 and L59 | the film's turn to hope |
| Part Three | 3 to 4, 5 at card and at "almost a third have fallen" | wonder; the brightest stretch so far |
| L88 | 1 | the warning that cures need agreements |
| Part Four | 4, with drops at L93 (gas) and the explode at 76.5 to 86.6 | momentum is the film's loudest |
| Part Five | 4, then 1 at L109, then 3 to 4, wide at L119 | the human cost interrupts the build |
| Part Six | 2 to 3 | weight; the planet carries it |
| Ending L135 | 1 to 2 | recap of failure |
| L137 to L139 | 0 | the call to act, voice alone |
| L141 to L143 | 3 | richness, whales, telescope |
| L145 to L147 | 3 to 5, resolved on "deciding what comes next" (236.2), out by 237.1 | the circle closes; the coin and "the coin is still in the air" then play on voice and Foley alone |

Overall: music under about 64% of the film, quietest in Part Two A and the call to act, fullest in Four and Five, warmest at the end.

## 5. How cues connect

| Join | Use | Serves |
|---|---|---|
| Hard cut to room tone | before a key claim (L41's control, L46, L88, L137) | the claim stands alone |
| Pedal handoff | the outgoing cue's held D becomes the incoming cue's first note (2 to 4 s overlap) | continuity inside a Part |
| Crossfade through silence | between cues of different tempo: fade out, 0.5 to 1.5 s gap, enter | no tempo clash |
| Riser into a turn | the 1.6 s topic-turn gap holds a short rise, released on the next line | marks a new idea |
| Part card | 1 s of silence, then the Dawn stinger in the new Part's colour after the spoken title, the new cue entering under its decay | each chapter opens like a page |
| Foley windows | the cue's own composed ending, decayed 1.5 s before the window; a fresh entry at least 1 s after (section 5a) | the coin and the explodes punctuate the argument |

### 5a. Shaping cues around the Foley clearance windows

Rules (from the brief's window table): the music is fully out from each window's start to its end, finishes at least 1.5 s before the Foley run-up, and re-enters at least 1 s after the tail. How the score does that:
- **Composed endings, not editor fades.** The cue before a window is generated with a last section that resolves and decays ("the texture thins to one held D and dies away"), timed so the decay ends at the window start. A fade over a busy bed sounds like a mistake; a composed ending sounds like a full stop. *Serves:* the coin reads as punctuation, not an interruption.
- **No pedal carried across a window,** and no riser into one: the Foley builds its own run-up.
- **Fresh entry after.** The next cue starts soft and new (a single tone or the Part's signature colour), so the window works as a chapter break. *Serves:* the viewer hears that the argument has moved on.

| Window (section-local) | Before | After |
|---|---|---|
| SECTION-A 123.0 to end | Part One's build resolves by 123.0; the Foley crescendo carries the energy the music started | Section B enters on its own, soft |
| SECTION-C 5.0 to 12.25 (actuator) | silence from the section start | enters at 12.25 with the Machine cell on struck metal, a preview of Part Five |
| SECTION-C 100.8 to 111.7 (coin) | Part One's last cue ends on an open half cadence by 100.8 | nothing until any music after 111.7 |
| P2B 303.2 to 313.4 (coin) | the Pact cue's cadence lands and decays by 303.2 | soft re-entry only if narration continues |
| P3B 274.7 to 285.8 (coin) | the medicine cue decays by 274.7 | soft re-entry only if narration continues |
| P4 75.0 to 87.6 (solar explode) | gas drone ends by about 73.5 | ostinato from 87.6 (see section 6) |
| P7 237.1 to 249.1 (coin) | the ending cue resolves on "deciding what comes next" (236.2), gone by 237.1 | none; COIN-END is Foley only |

Note: the P7 window means the ending resolves about 10 s before L147's last word, not on it as music_plan_v5 says. Voice and coin Foley carry "the coin is still in the air ... use our voice in time" alone, which I think is stronger. Carrying music through it would need a designed hand-over and Geoff's approval.

## 6. Examples

### Part Two opening, 0 to 62 s (two generations plus one stinger)

| Time | Sentence | Music | Level | Serves |
|---|---|---|---|---|
| 0.0 to 6.4 | card, L37 (1.0 to 3.9) | low organ D pedal; at 3.9 the Dawn stinger (cold air colour) with its fourth note falling to E-flat | 5 | the coin is in the air, and wobbling |
| 6.43 | "most dangerous stretch comes first" | a single high string harmonic on A, one tick per second | 1 | danger stated plainly |
| 10.82 | "trained mostly by the one before it" | Machine cell enters on glassy synth | 2 | the machine loop begins |
| 15.62 | the list (data, tasks, grades, tests) | a second synth copies the cell one beat late, in canon; muted pizzicato doubles | 3 | a model copying a model |
| 25.56 | "drift is built into everything" | the copy detunes; one cell note slips to E-flat; harmony to Phrygian | 3 | the drift is heard |
| 33.47 | "faster than any team can check" | cell doubles to sixteenths, string tremolo rises | 4 | acceleration |
| 38.0 | "misaligned ... not visible from outside" | hard stop; a fading sub D, then room tone | 1 to 0 | the invisible problem lands |
| 44.53 | "whose intentions those are" | Human phrase on cellos and soft organ, slow, free time | 2 | the question turns to people |
| 50.25 | "nobody elected" | low brass swells on B-flat over the D: a deceptive turn | 3 | power without consent |
| 58.1 to 62 | into L41 | release to one low D, fading | 1 | L41 starts near silent |

Generation 1, 38.2 s (cut dead at 38.0):
```json
{"positive_global_styles":["instrumental documentary underscore","sparse, mixed well under a narrator","cool electronic colours"],
 "negative_global_styles":["piano","drum kit","vocals","choir","guitar","lead melody","EDM","trailer braams"],
 "sections":[
  {"section_name":"Pedal","positive_local_styles":["a low pipe organ D pedal, very soft, no rhythm"],"duration_ms":6400},
  {"section_name":"Danger","positive_local_styles":["one high string harmonic on A","a soft clock tick at 60 BPM","near silence"],"duration_ms":4400},
  {"section_name":"Loop","positive_local_styles":["120 BPM, D Dorian","a five-note cell on a glassy plucked synth, even eighth notes, repeating against a four-beat bar so it shifts each bar"],"duration_ms":4800},
  {"section_name":"Copy","positive_local_styles":["a second plucked synth repeats the same cell one beat later, in canon","muted pizzicato doubles it","low string pedal on D"],"duration_ms":9900},
  {"section_name":"Drift","positive_local_styles":["the copy slowly detunes","one note of the cell slips down to E-flat","D Phrygian, uneasy"],"duration_ms":7900},
  {"section_name":"Faster","positive_local_styles":["the cell doubles into sixteenth notes","string tremolo crescendo","tension, no hit"],"duration_ms":4800}]}
```
Generation 2, 24 s, unmetered: sections "a single sub-bass D fading to near silence" (6.5 s), "slow three-note phrase on cellos and soft organ, a sigh down from D to A, then a lift to B, free time" (5.7 s), "soft low brass swell on a B-flat major chord over a held D, unresolved" (7.9 s), "release to one low D, fading out" (3.9 s). The stinger comes from the motif session.

### Part Three, wonder: L67 to L69 (57 to 141 s)

| Time | Sentence | Music | Serves |
|---|---|---|---|
| 57.0 | Binder's three hundred problems | harp and glass arpeggio, 72 BPM 6/8, D Lydian, sparse | curiosity |
| 65.9 | "almost a third of them have fallen" | each bar adds a note to the arpeggio; at 69.9 a 0.5 s gap lets an organ swell bloom | the scale of the change is felt |
| 70.4 | "thirty-two of the top hundred" | strings sustain the swell, then thin | the fact rests |
| 87.0 | robot labs, L69 | the Machine cell returns, softened into the 6/8 arpeggio under warm strings | machines working for discovery |

### Part Four, momentum: L93 to L95 (40 to 136 s)

| Time | Sentence | Music | Serves |
|---|---|---|---|
| 40.0 | "The early build-out is dirty" | grinding low drone, the risk rub, slow | the cost of the race |
| about 69 | end of L93, "stays in the air for centuries" | the drone's composed ending decays to nothing by 73.5 | the dirty build is left hanging |
| 72.0 to 87.6 | "solar leads it", the panel explode (Foley 76.5 to 86.6) | no music: voice, then the explode Foley | the explode itself is the turn from dirty to clean |
| 87.6 | "three terawatts" | fresh entry: synth bass and tick, 112 BPM 7/8, building in two bars to the full ostinato: low brass, struck steel, D Mixolydian | momentum starts with the clean build |
| 99.3 | "once robots take over the installation" | lift to A, density up | growth speeds up |
| 120.1 to 135.4 | batteries, the night | strings take over, back to D, release | the day's power carried into the night |

## 7. Minutes of generated music

| Item | Minutes |
|---|---|
| Placed new music (One 2.5, Two 4.5, Three 5, Four 3.5, Five 3.5, Six 2.5, Ending 2) | 23.5 |
| Handles and tails (+15%) | 3.5 |
| Two motif sessions | 3 |
| Retakes (about one in four cues) | 6 |
| **Total to generate** | **about 36** |
| Reused, not generated | cold open score, the opener passage at the ending |

That is roughly 60 to 80 generations, mostly 20 to 60 s. Short stingers come from the motif sessions rather than separate calls, which avoids per-call minimums. If the measured cost per minute puts 36 minutes over budget, the first cut is retakes (approve plans on paper first), then lower placed music to about 55% of the film by lengthening the silences, which the message tolerates better than repeated cues.
