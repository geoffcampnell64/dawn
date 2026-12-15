# R3: the score strategy (music director, round 3, 15 Dec 2026)

Final, revised strategy. Binding: docs/music_strategy/brief.md. It accepts every finding of r2_critique.md except where a line below says why not. Times are section-local seconds from tools/music/spot/timing.py, snapped to word starts or ends. The full cue list is music/spotting_v3.csv, built and checked by tools/music/spot/build_v3.py (a copy of build_v2.py). Its checks pass: snapping, no music in the crescendo, Foley windows, every chunk at least 3 s, at most 3 hard syncs per cue, every gap statement in a real gap, no 0-3 s holes between cues. Nothing was generated.

The audition picks slot in by role. "[AUD-08 pick]" means the option Geoff marks in row 8. Its words go into the prompt, and its span of music/aud/AUD-08.mp3 (song id in AUD-08.json, span from the plan's duration_ms) becomes the conditioning reference. If Geoff marks "neither", the row's r3 wording is used with no reference.

## 1. What changed from round 2, and why

| # | Change | Why |
|---|---|---|
| 1 | The 23 LU follower and the median and worst-5% gates are gone. The mix now follows the brief's tiers: aim for 20 dB, listen under 15, block only under 10 dB for more than 2 s. It sets one static offset per cue, carves 1-4 kHz, ramps slowly and lifts only in real gaps. | The follower capped the music for 99% of its time and flattened written swells. Geoff liked test C at a 14 dB median. |
| 2 | Six Foley features are named exemptions, plus three Foley-only windows. The Foley plays at its designed level and the music thins under it. | Without exemptions, the coin was ducked 23 dB under the voice. |
| 3 | Motif and synth statements moved into the 16 real gaps inside sections (1.65-2.4 s without speech), the 6 card gaps and the section joins. Anything else sits under speech in the low register. 14 optional edit holds (section 4) would add room. | After padding, 99% of cue time was speech. Most of r2's detail was inaudible. |
| 4 | 40 cues and 164 syncs became 32 cues from 29 generations. There are 41 hard syncs (32 entries, 5 cuts, 4 splices) and 114 soft ones. Every chunk is at least 3 s. | 17 r2 chunks were illegal. The held bar before every turn created a phrase-hold-phrase loop, so that rule is dropped. |
| 5 | Cut as decorative: the 30 s change rule; the literal syncs (A 81.87, 115.35; P3-A2 66.44; P6 198.52 droplets and 139.72 haze; the P4-5 filter); the sul ponticello under lists; the meanings claimed for metric locking and per-Part modes. Modes stay as colour only. | Governing rule: nothing that only decorates. |
| 6 | Timpani, anvil and bells play only in card gaps of 2.45 s, where they ring out before the next word. | The r2 anvil and timpani rang into words. |
| 7 | The four sparse stretches are fixed (section 3.4). Micro-dropouts became pedal handoffs (P2-1/P2-2, P3-1/P3-2, P7-2/P7-3). P6's 7 s drop-out became one held note. | They read as audio faults or sags. |
| 8 | One rule for remedies: each remedy gets its brighter colour as it is named (P2-4, P2-5, P5 water, P6 L127). | r2 scored some remedies and left others dry. |
| 9 | The synth arc is defined by what a viewer hears: one voice, a copy, interlocking voices, a self-organising cloud (three forms in Four, Five and Six), then joining the human phrase. Each stage is audible outside its sting, every sting carries its stage, and the ondes Martenot gets a 7 s audition for stage 5. | Stages differed only in carved upper partials, and the ondes was dropped without a reason. |
| 10 | The Ending card plays DAWN's first three notes with no fourth: the question left open. | A silent card after five stings read as a dropout. |
| 11 | The ending uses OPEN_score_v3 audio directly. P7-3 is generated in its measured tempo and key. P7-1 is a new 44 s generation conditioned on the pilot. | OPEN has no song id; loops of an 8 s drift were weak. |
| 12 | Stale facts are fixed. The auditions are done (v2.5, song ids saved). gen_cue.py takes model_id and params from the plan. References are the 5-7 s audition options. There is no motif session: each sting is the first chunk of its Part's cue, or a chunk placed separately. The stem reserve is dropped. A paid pilot comes first. | The critique's stale-facts list. |

## 2. The mix: a bed under the voice at a musical level

### 2.1 Levels (measured as contrast_check measures them: the voice's short-term loudness minus the music and Foley's momentary loudness, in dB)

| State | Level | How |
|---|---|---|
| Under speech | Aim 20 dB. Typical 15-20. A span under 15 for more than 2 s gets a listen and a judgment call. Only a span under 10 for more than 2 s blocks delivery. | One static gain per cue, set after the carve so that the cue's median under-speech contrast is 20 dB. No follower, so written swells and decays keep their shape. |
| Carve | The 1-4 kHz band takes 9 dB more than the rest while he speaks. | The music bus is split at 1 and 4 kHz (Linkwitz-Riley), with the same envelope on the middle band. The carve leads: consonants get their band, while the low body and the air above 4 kHz stay at the cue's level. The carve is expected to buy about 2-4 dB of measured contrast (measured in the pilot) and much more intelligibility. |
| Ceiling (accidents only) | Where contrast would stay under 12 dB for more than 1 s, a slow rider pulls the music down to 12 dB. Attack 1 s, release 2.5 s, at most 6 dB. | It never acts on the 12-20 dB range, so a written swell under a word survives and is judged by ear. |
| Speech envelope | Spans run from each word's start minus 0.2 s to its end plus 0.3 s. Spans less than 1.65 s apart merge, so ordinary line gaps of 1.1-1.5 s stay steady: no pumping. | Ramps are slow and cosine-shaped: down over 0.6 s, finishing 0.1 s before the first word (the timeline is known); back up over 1.5 s. |
| Real gaps, 1.65-2.4 s (16 in the film) | +3 dB, carve released. Ramps of 0.4 s up (from the word end plus 0.1 s) and 0.4 s down (finished 0.15 s before the next word). | This is where the G statements live (section 3). |
| Card gaps, section joins, edit holds (2.4 s or more) | Rises to the cue's own level, 8-12 dB over its under-speech level, carve off. Ramps of 0.6 s. | Stings, the Ending card, the Crossing reprise. |
| Outside speech, no Foley | The music is never capped. | Per the brief. |
| Foley features (named below) | The Foley plays at its designed level from sfx/foley_v5, as Geoff approved it, and is not ducked. The music thins to a held bed (written into the chunk) at a fixed gain 8-12 dB under the Foley's median momentary level. Under speech the carve stays on. The gain does not move inside the window, so nothing happens on a Foley hit. | The Foley is the feature: the music sets it up before, holds under it and answers after. |
| Voice | A gentle leveller holds the narration's short-term loudness range to about 4 LU, so quiet words never drop under the bed. | Unchanged from r2. |
| Delivery | -14 LUFS integrated, -1 dBTP (brief). | assemble_film_v3.sh still normalises to -16 LUFS / -1.5 dBTP and must change at delivery. |

Composition does half the work. The under-speech block, verbatim in every chunk under words: "very quiet, low register and a faint airy shimmer high above, nothing in the middle register, no attacks". In HUMAN chunks, add "the melody only in the low cellos". Melody, bells and struck percussion go only in gaps.

### 2.2 Exemptions (contrast_check --except)

The format is the one the checker reads: a JSON list of [start, end, reason], on the clock of the files checked. The master below is in **section-local time**, one list per section. Each list is written verbatim to music/contrast_except/<SECTION>.json and used when a section's stems are checked.

```json
{
 "OPENING":   [[23.6, 35.0, "Foley feature: cold-open coin flip (existing mix, no new music)"]],
 "SECTION-A": [[124.5, 166.875, "Foley feature: intelligence explosion crescendo, no music"]],
 "SECTION-C": [[6.5, 11.25, "Foley feature: actuator exploded view, thin bed under"],
               [102.3, 110.7, "Foley feature: coin, end of Part One, thin bed under"]],
 "P2B":       [[304.7, 312.4, "Foley feature: coin, Part Two, thin bed under"]],
 "P3B":       [[276.2, 284.8, "Foley feature: coin, Part Three, thin bed under"]],
 "P4":        [[76.5, 86.6, "Foley feature: solar panel exploded view, thin bed under"]],
 "P7":        [[238.6, 248.1, "Foley feature: coin, Ending, thin bed resolving on the last words"]],
 "COIN-END":  [[0.0, 14.25, "Final coin scene: Foley only, no music"]]
}
```

The six named Foley-feature exemptions are the actuator, the three mid-film coins, the panel and the Ending coin. The other three entries cover windows with no music at all, where only the Foley would trip the checker. **Conversion:** tools/edit/music_track.py reads the assembly manifest the same way foley_track.py does (lines of "SECTION path duration" in film order, OPENING first). It sets start(section) to the sum of the durations before that section, then writes music/contrast_except_film.json as a flat list [[start + a, start + b, "SECTION: reason"], ...] for the full-film check. With today's lengths SECTION-C starts at film 343.96 s, so the actuator span becomes [350.46, 355.21]. Any further exemption, such as a designed swell, is added by name only after Geoff's listen.

**Gate:** `contrast_check.py VOICE BACKGROUND --target 20 --warn 15 --fail 10 --except <file>` runs per section and on the full film. Only a FAIL blocks. Every listen span is heard: it is either fixed on that cue (a lower offset, then a lighter chunk) or exempted by name. Then comes the loud-environment test on earbuds, then the master, then the check once more on the master's stems.

## 3. The cue list

### 3.1 Rules every cue follows

- **Chunks:** music_v2_5 composition plans. Each chunk is one state: what plays, what does not, register and a level word. Globals hold identity only. Chunk lengths are whole bars at the cue's tempo, nudged by up to 3 BPM to fit; free-time chunks are whole seconds. Every chunk is at least 3 s (checked). Context adherence is high within a state, medium for a density step and low on a turn.
- **Soft sync (S):** a chunk boundary rounded to the nearest bar, so it lands within half a bar of its word.
- **Gap statement (G):** a soft boundary at the start of a real gap. It rounds to the bar line at or up to 0.4 s after the gap starts, never before it, so the statement is heard in the clear and does not cover the last word.
- **Hard sync (H):** the editor places, splices or cuts audio. That covers every entry, five cuts (P1-3, P2-2, P2-4, P6-1, P7-1) and four splices (P4-1 69.99, P5-2 166.77, P7-3 229.63 and 238.45). Splices land on held chords, with no reverb, time-stretch or pitch-shift.
- **Nothing rings into a word.** Timpani (P2 and P4 cards), the anvil (P5 card) and bells (P3 card) strike only at the start of a card gap and ring out at least 0.5 s before the next word. Under speech, pizzicato and sequences are soft textures, not events.
- **No 1-2 s holes.** Cues either join by a pedal handoff on a held chord or are at least 3 s apart, with the silence placed on a claim (checked).
- **Endings:** a written decay or a written stop in the last chunk. The editor fades only the last 0.3 s.
- **Conditioning:** the first chunk of each cue is conditioned at medium strength on its palette's audition pick (a 5-7 s span). Later cues in a Part condition on the Part's first approved cue. Synth-led chunks condition on the stage's pick at low strength. P7-1 conditions on the pilot.
- **Takes:** every take gets a tempo and onset map (tools/music/analyse.py, section 5) before cutting. Soft syncs must land within a bar, G statements inside their gaps, and no struck attack may fall within 0.5 s of a word.
- **Unchanged from r2 section 2:** root D, the ban list (no exception requested), the core band, one guest per Part, the motif wordings (with the RISK change below), the COIN HOLD wording and the negative block. Note-level words do not make the notes. Motif identity comes from conditioning on AUD-01 (DAWN), AUD-04 (HUMAN) and AUD-05 (RISK).
- **RISK, new wording (so it survives earbuds and a bus):** "a semitone rub, D against E-flat, in double basses and cellos in their middle register, with a thin, very high glassy synth pair a semitone apart beating slowly above, no melody".

### 3.2 Motifs and the synth: where each can be heard

| Motif | In the clear (real gap or card) | Under speech, low register | Room added by a hold |
|---|---|---|---|
| DAWN (the coin's question) | Cards P2A 3.96 (fourth note to E-flat), P3A 3.32 (octave up), P4 3.24 (resolves), P5 3.48 (loop), P6 3.24 (falling); Ending card P7 0.00 (three notes, no fourth); the Moon P5 262.26 | The Pact, P2B 64.60, low horns | HD3, HD11 |
| HUMAN (people, consent) | none | P2A 44.53 ("whose intentions"), P3B 40.45 (children), P7 214.39 (with the warm synth in unison) | HD6 |
| RISK | none | P2A 169.04, P4 40.25, P7 27.93 | none |
| MACHINE cell | A 71.28 (the sine alone), C 34.65 (half-time), P2B 58.26 (the arpeggio alone) | P2A 10.82 and its copy at 15.62; P2B 73.99 (pizzicato, human time); P3A 86.56 (FM, with harp); P5 36.85 (canon) | HD10 |
| CROSSING | P7 194.81 (cello and warm synth alone) | B 58.94: both lines below 1 kHz, the sine climbing from under the cello past it within a bar of "pass" | HD1, HD14 |
| Two colours in one chord | C 63.25, before "So there are two crossovers" | none | none |
| COIN HOLD | (Foley windows) | C 100.14, P2B 303.27, P3B 275.23 (suspended), P7 238.45 (resolves) | HD7 |

| Part | Synth stage, as heard | In the clear | Under speech (below 1 kHz or air above 4 kHz) |
|---|---|---|---|
| One | 1: one voice, a pure sine | A 71.28; C 34.65 | The sine pulse; the Crossing's sine (P1-3) |
| Two | 2: a copy: the analog arpeggio copied in canon, the copy drifting | P2A card 3.96; P2B 58.26 | The cell and its copy in the low-middle register (P2-1); the watched arpeggio slipping (P2-2); the remedy synth (P2-4) |
| Three | 3: interlocking voices: FM bells and a wavetable pad interlocking with the harp | P3A card 3.32; P3-6 tail after 234.14 (gone before "Ageing") | The pad's air (P3-1); the FM arpeggio with the harp (P3-2, P3-6) |
| Four | 4a: a cloud that locks into a driving 5/4 sequence (the engine) | P4 card 3.24; P4 235.03 (the cloud blooming before "Fusion") | The low sequence with tuba (P4-1 from 94.72) |
| Five | 4b: the sequence copies itself, 1, 2 and 4 voices, doubled by vibraphone | P5 card 3.48 | The canon (P5-1); the light pulse (P5-2); the sequence under the Moon (P5-3) |
| Six | 4c: a wide self-organising cloud that gathers into a chord | P6 card 3.24; P6 80.73 (the cloud and alto flute) | The cloud under the remedies; it gathers into D major at the carbon peak (P6-3, 229.47) |
| Ending | 5: the warm synth joins the human phrase | P7 194.81 | Joins low at P7 116.64; in unison with the cellos on HUMAN at 214.39 |

### 3.3 The 32 cues

There are 32 cues from 29 generations. The P2, P3 and P6 stings are the first chunk of their cue. P4-S and P5-S are chunks of P4-1 and P5-1, placed separately. The coin holds P1-5 and P2-7 share one COIN generation. The total is 35.9 minutes of first takes, of which the pilot is 63 s. Music is present in 77.7% of the film: 33.8 of 43.6 minutes, including the opener's own score. The music under speech sits about 20 dB down, so most of that presence is quiet. Instruments, exact words and sync wording are in music/spotting_v3.csv (its hard_soft and holds columns are new).

**Part One**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P1-1 | SECTION-A 4.71-44.87 | "Count that work in hours, and ... and factories, kitchens and care homes." (L5) | weight 2 | The count starts from people: human work gets the warm colour first, so the machine colour that follows is learned by contrast. | 4.71 H; 19.11 S; 39.43 S | new, 47 |
| P1-2 | SECTION-A 50.83-121.67 | "The clearest evidence is a measurement. ... 40 times a person's working week." (L7-L11) | curious pulse 3 | The machine colour arrives with the first evidence of machines; the cell is heard alone once, in the only real gap of L7-L11; the pulse stops so the crescendo owns the loop. | 50.83 H; 63.15 S; 71.28 G; 104.14 S; 118.03 S | new, 74 |
| P1-3 | SECTION-B 22.50-125.72 | "I built a simulation of the ... friction that slows any human organisation." (L19-L27) | curious pulse 3 | The simulation is a machine, so its plainest voice enters on "I built a simulation"; awe at a country of geniuses; the CROSSING: the sine climbs from below the cello past it; the biggest numbers on one held low note; copies get a fast clock. | 22.50 H; 45.31 S; 58.94 S; 69.70 S; 79.07 S; 99.86 S; 118.04 S; 125.72 H | new, 107 |
| P1-4 | SECTION-C 1.40-82.94 | "slower clock. Every robot has to ... built first, and who it's for." (L29-L33) | momentum 3 | Physical work gets a slower clock: still under the actuator, then half the earlier pulse; the slower clock is heard alone in a gap; the two colours sound together, first in the clear, on "two crossovers", the film's frame. | 1.40 H; 6.50 F; 13.75 S; 34.65 G; 46.03 S; 59.09 S; 63.25 G | new, 88 |
| P1-5 | SECTION-C 100.14-110.71 | "Those odds are not fixed yet. ... go well, and what it took." (L35) | hold 1 | The odds land bare, then hope re-enters with "not fixed yet" and the coin carries the line; the bed sits 8-12 dB under the coin. | 100.14 H; 102.30 F | chunk of COIN |

**Part Two**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P2-1 | P2A 0.00-59.30 | "Part Two. The Takeoff and the ... built it, whose leaders nobody elected." (L37-L39) | risk 3 | The PILOT. The dangerous Part opens with the coin's question wobbling (fourth note to E-flat, in the card gap); the takeoff loop is heard as a copy of a copy that drifts; then the question turns to people: HUMAN asks "whose intentions", and an unresolved B-flat sits under "nobody elected". | 0.00 H; 3.96 G; 10.82 S; 15.62 S; 25.56 S; 33.47 S; 38.20 S; 44.53 S; 50.25 S | new, 63 |
| P2-2 | P2A 58.10-85.60 | "The ways this goes wrong can ... it was never meant to be." (L41) | risk 2 | The watched machine: the same figure behaves differently "when the task looked real" (it slips out of tune); the cut on "never meant to be" is the loss of control, and the darkest number lands on room tone. | 58.10 H; 63.58 S; 77.25 S; 85.60 H | new, 31 |
| P2-3 | P2A 127.56-209.57 | "At the end of November, Anthropic ... what once only states could do." (L43-L45) | risk 3 | Reportage for a real event (investigative pace, no melody); then the dual-use list widens one layer per threat, so the viewer feels the list grow. | 127.56 H; 141.76 S; 151.19 S; 169.04 S; 193.18 S; 201.37 S | new, 86 |
| P2-4 | P2B 1.36-32.14 | "useful template. A specific dangerous capability ... whenever the safety tools aren't ready." (L47) | curious pulse 2 | Rule for the whole film: a remedy gets a brighter colour when it is named. The first one is a template, so the brighter mode arrives at once and stops when the narration describes a real pause. | 1.36 H; 11.20 S; 23.83 S; 32.14 H | new, 34 |
| P2-5 | P2B 58.26-166.60 | "What would make the takeoff safe ... nuclear launch decisions in human hands." (L49-L53) | curious pulse 3 | The Pact is the first way out: the machine voice is heard alone in the clear as the question is asked; DAWN rises in the low horns as the Pact is named; the machine cell now plays at a human pace on plucked strings. | 58.26 HG; 64.60 S; 73.99 S; 112.58 S; 148.21 S | new, 115 |
| P2-6 | P2B 208.72-298.11 | "The domestic half of the Pact ... supposition. China would have to decide" (L57-L61) | weight 3 | The domestic half is about people, so it is warm and in a human 3/4; Alaska opens it up; the build under "Suppose" starts in the clear and lands on an unexpected minor chord, so the hope stays honest about how much must go right. | 208.72 HG; 222.19 S; 239.47 S; 256.64 S; 270.87 S; 284.83 G; 294.74 S | new, 96 |
| P2-7 | P2B 303.27-312.42 | "within a few years. The rest ... where the luck holds as well." (L61) | hold 1 | Hope begins quietly under the coin as the film turns to the run that goes well; 8-12 dB under the coin, no event on its ring. | 303.27 H; 304.70 F | chunk of COIN |

**Part Three**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P3-1 | P3A 0.00-56.88 | "Part Three. The Mind. In the ... absorb the mathematics it draws on." (L63-L65) | wonder 3 | The Mind opens in light: DAWN complete and an octave higher, its bells rung only in the card gap; then free time for open-ended mathematics, thinning to one note when the mathematician admits he is still absorbing the proof. | 0.00 H; 3.32 G; 15.71 S; 36.34 S; 46.35 S; 51.69 S | new, 61 |
| P3-2 | P3A 56.88-140.74 | "The researcher Damon Binder tracks the ... rare metals that industry depends on." (L67-L69) | wonder 3 | Falling problems are counted with a bloom on "fallen."; then discovery machines work at a human pace: brisk curiosity, not threat. | 56.88 H; 69.75 S; 86.56 S; 115.79 S; 130.75 S | new, 90 |
| P3-3 | P3A 164.34-215.21 | "A virtual cell catches most of ... the twenty thirties they become routine." (L71-L73) | wonder 3 | Inside a cell: wonder at a simulated body, then the only warm swell in the Mind on a person who walks again. | 164.34 H; 173.33 S; 192.76 S; 208.88 S | new, 57 |
| P3-4 | P3B 4.04-59.58 | "A single-dose cure arrives around twenty ... new classes of antibiotics in decades." (L75) | weight 3 | Medicine is human, so the warm colour leads; HUMAN sounds low under the children who reach school age, the moral centre of the story. | 4.04 H; 32.41 S; 40.45 S; 48.09 S | new, 62 |
| P3-5 | P3B 72.57-154.60 | "By twenty thirty, anyone with a ... fall steeply through the twenty thirties." (L77-L79) | wonder 2 | An AI doctor is machine help for a person, so both colours sit together; the injustice to women is told over one neutral held note (no sentiment); relief opens on "months.". | 72.57 H; 86.17 S; 114.17 S; 142.85 S | new, 89 |
| P3-6 | P3B 178.60-234.14 | "Around twenty thirty-two a single gene ... we already know how to beat." (L83-L85) | wonder 3 | The run of firsts moves item to item; the tally thins to one held note and opens into a warm chord on "alive", the payoff of the medicine story. | 178.60 H; 206.78 S; 214.14 S; 219.78 S | new, 62 |
| P3-7 | P3B 265.38-284.83 | "Slowing human ageing by a quarter ... agreements were made before twenty thirty." (L87-L88) | hold 2 | Hope blooms on fifteen years of life, is held back by the caveat, and stays unresolved under the coin and "None of these cures arrives on its own". | 265.38 H; 275.23 S; 276.20 F | new, 26 |

**Part Four**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P4-S | P4 0.00-5.69 | "Part Four. The Engine. ... Part Four. The Engine." (L89) | motif sting 5 | The Engine card resolves Part Three's suspended chord: the cures depend on the agreements, and the build-out is what comes next; the sequence says the engine is a machine. | 0.00 H; 3.24 G | chunk of P4-1 |
| P4-1 | P4 40.25-188.27 | "The early build-out is dirty. The ... join national grids into continental supergrids." (L93-L97) | momentum 4 | The bet in one movement: a grinding drone for the dirty build-out, gone so the cost lands alone; the clean turn opens in the clear; the panel explode is the feature; the build-out then gathers momentum, stalls at the grid and kicks in when superintelligence goes after the slow parts. Drop-out 60.66-69.99: "If it isn't, the carbon stays in the air for centuries" lands alone. | 40.25 H; 51.49 S; 69.99 HG; 76.50 F; 86.64 S; 94.72 S; 120.24 S; 136.89 S; 159.37 S; 180.82 S | new, 153 |
| P4-2 | P4 225.71-278.33 | "Further out, after twenty forty, is ... forties they start feeding the grid." (L99-L101) | wonder 4 | From the far horizon of efficiency to the far horizon of energy: the fusion bed opens in the clear before "Fusion", and the peak is written where the physics is settled. | 225.71 H; 235.03 G; 252.16 S; 262.19 S; 270.10 S | new, 59 |

**Part Five**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P5-S | P5 0.00-5.93 | "Part Five. The Hands. ... Part Five. The Hands." (L103) | motif sting 5 | The Hands: DAWN in diminution, repeated as an ostinato, so the motif becomes a machine part; one anvil strike for making things, in the clear. | 0.00 H; 3.48 G | chunk of P5-1 |
| P5-1 | P5 36.85-78.75 | "What those zones build first is ... the difference between renting and owning." (L107) | momentum 4 | Self-replication felt: each copy is a new voice a bar later; it ends warm on a family that can own a home. | 36.85 H; 42.69 S; 51.02 S; 69.51 S | new, 55 |
| P5-2 | P5 109.88-262.26 | "Heavy industry makes the basic materials ... water use by about thirty percent." (L111-L117) | momentum 3 | Heat and power for heavy industry, stopping so the nerve-agent warning lands dry; then the water remedy gets its brighter colour (the film's remedy rule); a montage of plenty moves item to item without weight. Drop-out 158.54-166.77: "The Pact watches them closely ... nerve agent" lands dry. | 109.88 H; 124.94 S; 140.19 S; 154.67 S; 166.77 H; 173.06 S; 206.57 S; 226.61 S | new, 153 |
| P5-3 | P5 262.26-318.58 | "In April twenty twenty-six, Artemis II ... beams solar power to the ground." (L119) | wonder 4 | Frontier wonder: DAWN, the film's question, is stated in the clear as the film reaches the Moon, a place machines and people build together. | 262.26 HG; 283.02 S; 295.00 S; 302.07 S | new, 63 |

**Part Six**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P6-1 | P6 0.00-68.59 | "Part Six. The Home. All of ... body from cooling itself by sweating." (L121-L125) | weight 2 | The Home opens with DAWN falling: the planet is the fragile, human thing; the music follows the emissions path (one held note as the 1.5 degree line is crossed, denser as emissions rise, thinner as they fall), then turns to the people heat endangers. | 0.00 H; 3.24 G; 16.58 S; 32.27 S; 40.51 S; 53.02 S; 68.59 H | new, 70 |
| P6-2 | P6 80.73-174.09 | "Superintelligence helps first with knowing what's ... else or can switch it off." (L127-L129) | risk 2 | The remedies get their brighter colour as they are named (the film's remedy rule); then moral ambiguity: the chord never resolves while cooling the planet is weighed. | 80.73 HG; 119.10 S; 130.54 S; 168.17 S | new, 100 |
| P6-3 | P6 194.90-260.62 | "Rain absorbs carbon dioxide and turns ... first one able to attempt it." (L131-L133) | weight 3 | The planet's own slow cleaning is patient; the machines grinding rock bring the cloud in; the cloud gathers into D major at the carbon peak, the turning point of the climate story. | 194.90 H; 212.76 S; 222.15 S; 229.47 S; 248.20 S | new, 72 |

**Ending**

| Cue | Section, s | Words (lines) | Family | For the message | Syncs (H hard, S soft, G real gap, F Foley, R resolution) | Source, generated s |
|---|---|---|---|---|---|---|
| P7-1 | P7 0.00-43.79 | "The runs that went badly in ... need little else to run a" (L135) | risk 2 | The question is asked and left open (no fourth note) before the recap of failure; the bad runs rhyme with the takeoff: the degraded machine voice returns alone, capability without agreement. | 0.00 HG; 3.50 S; 27.93 S; 43.79 H | new, 45 |
| P7-2 | P7 95.33-194.81 | "Beyond all of that, superintelligence will ... more are bound for interstellar space." (L141-L143) | wonder 4 | The argument turns from what to do to what life can be: warmth for tutors and elders, then the film's widest wonder, written to peak on another world's continents, oceans and clouds. | 95.33 HG; 116.64 S; 137.35 S; 147.22 S; 163.43 S; 180.75 S; 188.08 S | new, 106 |
| P7-3 | P7 194.81-248.17 | "Around twenty forty, machines pass people ... with the people closest to us." (L145-L147) | ending 4 | The second crossover keeps the cello: machine and human voices settle into one chord; the machine voice plays the human phrase with the cellos; the ending lands on the opener's own music, peaks on "We are still the ones deciding", and thins under the coin to resolve on the last words. | 194.81 HG; 202.56 S; 214.39 S; 221.02 S; 229.63 H; 238.45 H; 238.60 F; 244.91 R | new, 52 |

### 3.4 The sparse stretches the critique found, and every remaining dry span

| Critique's stretch | Fix |
|---|---|
| SECTION-A 122.40 to SECTION-B 45.31 (90 s with no score) | P1-3 now enters at B 22.50 on "I built a simulation". What remains is the crescendo Foley (42 s, a feature) and B 0-22.50, the scenario contract told with candour. |
| P7 43.79-116.64 (73 s) | P7-2 enters in the gap at 95.33, before "Beyond all of that". |
| P6 68.59-119.10 (50 s) | P6-2 enters in the gap at 80.73 with the remedies (the remedy rule). |
| P5 158.54-206.57 (48 s) | P5-2 returns at 166.77 under the water facts. |

| Dry span (section-local) | Length | Why it is dry |
|---|---|---|
| SECTION-A 121.67 to SECTION-B 22.50 | 68 s, of which 42 s is the crescendo Foley | No music in the crescendo (brief); then candour for the scenario contract |
| SECTION-C 82.94-100.14 | 17 s | The odds of disaster land bare |
| P2A 85.60-127.56 | 42 s | The darkest number, "lost control nearly half the time": helplessness needs no score |
| P2A 209.57 to P2B 1.36 | 18 s | Machines that may choose to kill, alone |
| P2B 32.14-58.26 | 26 s | A real pause, heard as a pause |
| P2B 166.60-208.72 | 42 s | The Pact's conditions ("Almost none of this exists yet"), told plainly |
| P3A 140.74-164.34 | 24 s | Drug-trial failures as facts |
| P3B 59.58-72.57 | 13 s | The shortage of carers, plainly |
| P3B 154.60-178.60 | 24 s | The biggest killers as plain numbers |
| P3B 234.14-265.38 | 31 s | Ageing stated soberly before the bloom |
| P4 5.69-40.25 | 35 s | The power bottleneck, plainly, after the card |
| P4 60.66-69.99 | 9 s | The cost of the dirty bet lands alone |
| P4 188.27-225.71 | 37 s | The compute and efficiency numbers, plainly |
| P5 5.93-36.85 | 31 s | The wry point about permits needs no help |
| P5 78.75-109.88 | 31 s | The hard years for working people, after a minute of exhilaration |
| P5 158.54-166.77 | 8 s | The nerve-agent warning lands dry |
| P6 68.59-80.73 | 12 s | "In danger within hours" lands alone |
| P6 174.09-194.90 | 21 s | The unresolved chord hangs, then the carbon already in the air, plainly |
| P7 43.79-95.33 | 52 s | The call to action in plain speech: the film stops performing and talks to the viewer |
| Short, designed: A 0-4.71 and 44.87-50.83; the B/C join (3.8 s, the fast clock stops, then the slow one); P2B 298.11-303.27; the P3A/P3B join (4 s) | 4-6 s each | The opener's hit rings out; the first claim alone; one clock answers the other; honesty after the cadence; the death toll before hope |

## 4. Edit holds (candidates: each needs Geoff's OK)

A hold is a short picture hold with room tone after the word, at a turn. Each one changes the picture and the film's length, so it needs a re-render of its section and an entry in vo/<P>/lines.json "holds". After that, timing.py and build_v3.py are rerun and the chunk lengths recomputed before that Part's batch is planned. The strategy works without any of them: every statement listed under "adds" is already placed under speech in the low register, or in a shorter real gap.

| Hold | Section | After the word ending at (s) | Words | Length | Gap becomes | Cue | What it adds |
|---|---|---|---|---|---|---|---|
| HD1 | SECTION-B | 63.34 | "...call that point AGI, artificial general intelligence." | 2.0 s | 3.26 s | P1-3 | The Crossing starts in the clear, so the sine is heard passing the cello before "machines pass people" |
| HD2 | P2A | 58.10 | "...whose leaders nobody elected." | 2.0 s | 3.20 s | P2-1 | The unresolved B-flat over D alone: power without consent |
| HD3 | P2B | 72.72 | "...a domestic half, which shares what the takeoff produces." | 2.0 s | 3.27 s | P2-5 | DAWN on horns completes in the clear: the Pact as the answer to the coin |
| HD4 | P2B | 296.62 | "That's an enormous supposition." | 2.0 s | 2.37 s | P2-6 | The B minor chord rings alone, so the hope stays honest |
| HD5 | P3A | 55.69 | "...still working to absorb the mathematics it draws on." | 1.5 s | 2.69 s | P3-1 | The stage 3 bells hang over the unfinished proof |
| HD6 | P3B | 48.08 | "...as more children reaching school age." | 2.5 s | 2.51 s | P3-4 | HUMAN on cellos completes in the clear: the moral centre of the medicine story |
| HD7 | P3B | 275.23 | "...arrive until after twenty forty." | 1.5 s | 2.77 s | P3-7 | The bloom recedes to the suspended chord before the coin, a held breath |
| HD8 | P4 | 69.99 | "...the carbon stays in the air for centuries." | 1.5 s | 3.25 s | P4-1 | The claim lands, then the sunrise bed opens alone: the turn to the clean build-out |
| HD9 | P4 | 270.06 | "...which settles the physics." | 2.0 s | 2.04 s | P4-2 | The fusion peak in the clear |
| HD10 | P5 | 69.47 | "...nearly five hundred million a year." | 2.5 s | 2.54 s | P5-1 | The four-voice canon alone: self-replication felt |
| HD11 | P5 | 262.26 | "...cuts water use by about thirty percent." | 1.5 s | 3.28 s | P5-3 | The horn states DAWN complete before the Moon |
| HD12 | P6 | 233.41 | "...four hundred and fifty-five ... and then start to fall." | 2.0 s | 2.74 s | P6-3 | The cloud gathers into D major alone: the turning point of the climate story |
| HD13 | P7 | 183.26 | "...make out its continents, oceans and clouds." | 2.5 s | 2.58 s | P7-2 | The film's widest swell in the clear (a soft timpani could ring here) |
| HD14 | P7 | 203.41 | "...the gap this film has lived in closes." | 2.0 s | 2.51 s | P7-3 | The second Crossing's one chord rings alone: machine and human voices agree |

All 14 add 27.5 s. The recommended six (HD1, HD3, HD6, HD12, HD13, HD14) add 13 s and carry the film's spine: the Crossing, the Pact, the human centre, the climate turn, the widest wonder and the agreement.

## 5. The ending

**The passage, found by ear.** Use OPEN_score_v3.mp3 audio directly in the edit; no song id is needed. Find the run-up into the opener's title hit: its last phrase before the hit (r2's estimate is score clock 24.4-33.2 s, under the cold-open coin flip), with the hit itself cut out. The out point is the last sample about 60 ms before the hit's onset. The in point is a bar line at the start of that phrase. The out point is placed on 238.45 ("and the coin"), so the P7 coin flips where the opener's hit was. That puts the in point near 229.63 ("The people whose work") and the run-up's peak under "We are still the ones deciding what comes next" (234.08-237.07). If the phrase is longer or shorter than 8.8 s, the out point stays fixed and the in point moves to the bar line nearest a word start between 228.6 and 230.3. Geoff approves the landing by ear.

**Measuring key and tempo (free, standard analysis).** A new tools/music/analyse.py, using librosa (pip install, local) on OPEN_score_v3.mp3, prints JSON to music/analysis/:
- **Tempo:** `librosa.beat.beat_track` (BPM and beat times), checked against the median inter-beat interval inside the passage. If the opener is rubato, report the passage's local tempo.
- **Key:** the mean `chroma_cqt` over the passage, correlated with the 24 Krumhansl-Kessler major and minor profiles. Report the best key and its margin over the runner-up. If the margin is small, decide by ear against a D drone.
- **Onsets:** `librosa.onset.onset_detect` (backtracked) for the in point, the out point and the hit's attack. Run the same on sfx/foley_v5/seg5_p7.wav to find the coin's transients.

The same tool maps every generated take.

**How P7-3 is generated to meet it.**
- 194.81-214.39 stays in D, the film's root: the Crossing reprise in the gap, and one chord on "closes.".
- From 214.39 every chunk is written in the opener's measured tempo (whole bars) and key. If the opener is not in D, the 214.39 chunk is written "in the key of X" and HUMAN is stated there.
- The chunk from 221.02 thins onto the chord the passage starts on. It names the opener's instruments as heard and ends exactly on a bar line at the in point, so the 1-2 s crossfade joins two held chords of the same harmony (a pedal handoff).
- The verified take must be within 1 BPM, in the same key, with its bar line within 50 ms of the splice. Otherwise it gets one retake. If no take blends, an upload of OPEN_score_v3 as a reference is the fallback, not the plan.

**Under the P7 coin.** From 238.45 the cue's own COIN HOLD chunk (in the opener's key, "held tonic chord on strings and organ flute stops, no vibrato, no attack, no rhythm, very quiet", low context adherence) replaces the hit. It sits thinned 8-12 dB under the coin Foley, with its gain frozen inside the window and no event on the coin's hits (the coin is at 238.7).

**Resolution and the cut.** The last chunk starts at 244.91 ("people closest to us") and settles onto the tonic with no attack. It is resolved by "us." (245.71) and has decayed to silence by 248.1, with the editor's fade over 247.8-248.1 if needed. If a coin transient falls within 0.3 s of 244.91, the boundary moves to 244.55 or 244.67 ("with", "the"); the chunk stays at least 3 s. The music stem is hard-zeroed from COIN-END's start (248.167). COIN-END has Foley only.

## 6. Production plan

### Step 0: free preparation (no credits)
1. tools/music/plan_v3.py: turns spotting_v3.csv into music/plans/v3/<cue>.json, with whole-bar chunks, the fixed wording blocks, the picks' words and references, and a logged seed. Dry-run each plan through gen_cue.py, which only prints without --go.
2. tools/music/analyse.py: measure OPEN_score_v3, pick the ending passage by ear, and map the coin Foley.
3. tools/edit/music_track.py: placement, static offsets, carve, lifts, the ceiling, the Foley freeze, the exemption files and film-time conversion.
4. Re-read the Foley windows from the current renders. Lock the picture of each section before its batch's chunk lengths are paid for (SECTION-A times come from picture).
5. Geoff's audition picks: rows 01, 02, 04 and 08 before the pilot, the rest before each Part.

### Step 1: the paid pilot, before any other generation
P2-1, the Part Two opening (P2A 0-59.30: card sting, the takeoff copy and drift, the written stop, HUMAN in the low cellos, the B-flat), is one generation of 63 s.
- **Price:** Geoff reads his balance just before and just after, with nothing else running. Credits per minute = the difference divided by 1.05, logged in ledger/generations.csv. A hint only: tonight's roughly 6,000 credits for about 6.3 minutes of vibes and auditions points to about 950 per minute, if nothing else was billed.
- **Method:** chunk landings on the onset map; the fourth note inside the card gap; the mix rendered at medians of 17 and 20 dB and run through contrast_check with no FAIL; Geoff on earbuds with the loud-environment recording, beside VIBE-C at its 14 dB.
- **Message:** the drift and HUMAN heard under speech.

Geoff's yes on the method gates everything after it.

### Steps 2-8: batches, each listed with its cost per cue for Geoff's OK

| Step | Batch | Generations | Minutes | Credits at 900/min | at 1,800/min |
|---|---|---|---|---|---|
| 1 | Pilot P2-1 | 1 | 1.05 | 950 | 1,890 |
| 2 | Ending: P7-3, P7-2, P7-1, plus the 7 s ondes Martenot audition (stage 5) | 4 | 3.50 | 3,150 | 6,300 |
| 3 | Part Two: P2-2 to P2-6 | 5 | 6.03 | 5,430 | 10,860 |
| 4 | Part One: P1-1 to P1-4, plus the COIN generation | 5 | 5.88 | 5,290 | 10,590 |
| 5 | Part Three: P3-1 to P3-7 | 7 | 7.45 | 6,710 | 13,410 |
| 6 | Part Four: P4-1 (with P4-S), P4-2 | 2 | 3.53 | 3,180 | 6,360 |
| 7 | Part Five: P5-1 (with P5-S), P5-2, P5-3 | 3 | 4.52 | 4,070 | 8,130 |
| 8 | Part Six: P6-1 to P6-3 | 3 | 4.03 | 3,630 | 7,260 |
| | **First takes** | **30** | **36.0** | **32,400** | **64,800** |

The ending comes second because it is the riskiest landing and the film's close. Part Two comes before Part One because both the pilot and P7-1 condition on it. After each batch, each Part is mixed and checked, and Geoff listens in picture.

### Budget, with retakes at the opener's real rate
The opener needed three takes for one keeper (OPEN_score_v1-v3), so this rate is two retakes per cue. Inpainting is enterprise-only, so a retake is a whole generation. About 79,000 credits remain. 4,000 are kept for the Foley pass and voice pickups, leaving 75,000 for music.

| | 900/min | 1,800/min |
|---|---|---|
| First takes (36.0 min) | 32,400 | 64,800 |
| Retakes at the opener's rate (72.0 min) | 64,800 | 129,600 |
| **Total** | **97,200** | **194,400** |
| Fits 75,000? | No, over by 22,200 | No |
| Retake minutes affordable after the first takes | 47.3 (1.3 per minute) | 5.7 (0.16 per minute) |
| Largest first-take plan that fits at the opener's rate | 27.8 min | 13.9 min |

**Cut order** (applied in this order until plan × price × measured takes-per-keeper fits what is left):

| Cut | Saves | What it costs |
|---|---|---|
| Steady chunks over 20 s generated at 16 s, then lengthened by whole-bar repeats in the edit (26 chunks) | 4.7 min | Less development inside long under-speech states |
| P3-5 (AI care and the relief) | 1.5 min | P3B 59.58-178.60 goes dry |
| P5-2 after 206.57 (rail, recycling, food) | 0.9 min | Plenty told plainly up to the Moon |
| P1-1 (the warm count) | 0.8 min | The colour code is taught by the machine colour alone |
| P2-4 (the template remedy) | 0.6 min | The remedy rule starts at the Pact |
| Entries back to r2 (P1-3 to 45.31, P6-2 to 119.10, P7-2 to 116.64, P4-2 to 235.03) | 1.5 min | Three of the critique's sparse stretches return |

The lean plan is about 26 min (some savings overlap). At 900 per minute it costs 23,400 in first takes and 70,200 with the opener's retake rate, which fits. At 1,800 per minute it costs 46,800 and leaves 28,200 for retakes: 15.7 min, or 0.6 per minute. The opener's rate does not fit any useful plan at that price. Retakes are released Part by Part from the measured rate, never in advance.

### Needs Geoff's OK
- The audition picks.
- The pilot spend, then his yes on the method.
- Each batch above (all are 5 generations or close to it).
- The ending passage and landing, by ear.
- Any edit hold.
- Applying the cut order.
- Any exemption beyond the nine above.

## 7. Decisions for Geoff

| # | Decision | Recommendation |
|---|---|---|
| 1 | Audition picks (A, B or neither per row): rows 01, 02, 04 and 08 now, the rest before each Part | Pick by ear now. "Neither" keeps the r3 wording with no reference. |
| 2 | Run the pilot: P2-1, 63 s, about 950-1,900 credits, reading the balance before and after | Yes. Nothing else is generated until it is judged. |
| 3 | Under-speech level: the pilot at a 17 dB and a 20 dB median, beside VIBE-C at 14 | 20 dB with the carve, unless 17 sounds clearly better on earbuds and still leaves no listen span. |
| 4 | Edit holds | Approve HD1, HD3, HD6, HD12, HD13 and HD14 (+13 s). The other eight only where the picture wants the pause anyway. |
| 5 | Spending rule once the pilot measures the price | At 1,100 per minute or less: the full plan, retakes released per Part. Above that: the cut order down to 26 min, with retakes capped at what the remaining 75,000 allows. |


## Addendum, 15 Dec: tone balance (Geoff)
Geoff liked the auditions and wants the plan basically unchanged, with about 20% change and less pensive or sad overall. The rule is in brief.md ("Tone balance"). Measured on the auditions (tools/music/mood_meter.py): the darker first choices were the coin motif A (42), warm bed (44), cool bed A (30), the Mind A (46) and synth ladder II A (48). Brighter alternatives scored higher: coin motif B (49), the Pact A/B (62/71), the Mind B (70), the Engine B (63), the Home A (64). Where Geoff has not picked, a non-risk cue takes the brighter option. Every non-risk prompt gets the warm/hopeful wording, clear major key, +8% BPM and the sad-negatives list; risk cues keep their colour but lose "mournful" words. Each generated cue is measured before it is mixed; a non-risk cue under 55 is regenerated or replaced.
