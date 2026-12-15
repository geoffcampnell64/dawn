# Brief for the music strategy team (15 Dec 2026)

## The film
"Humanity's Coin Flip: The Dawn of the Superintelligence Era", Geoff's narrated YouTube video essay, about 43:40. One narrator throughout. Structure: cold open + Part One (sections OPENING, SECTION-A, -B, -C), Part Two "The Takeoff and the Pact" (P2A, P2B), Part Three "The Mind" (P3A, P3B), Part Four "The Engine" (P4), Part Five "The Hands" (P5), Part Six "The Home" (P6), the Ending (P7), then a final silent coin scene (COIN-END, 14.25 s). Narration text: script/parts/*.txt (lines tagged L<n>). Timing: vo/<P>/lines.json and vo/<P>/<Lnn>.words.json. Shot lists: shots/*.csv and docs/11_shot_breakdown.md (skim only what you need). Visual rule across the film: human work is warm, machine work is cool.

## The governing rule (Geoff, 15 Dec)
"Everything that we're doing with the music is in service of the message. And quality of the content." Variation, responsiveness and novelty are only good when they help the viewer understand and feel the argument. Any idea that draws attention to itself, competes with the narration or the picture, or decorates without meaning is cut. Every proposal must say how each idea serves the message.

## Where we are
- Approved strategy so far: docs/music_plan_v5.md (read it).
- Three 60 s tests were made over the Part Two opening (Part card + line L39). Plans: music/plans/vibe_A.json, vibe_B.json, vibe_C.json. Geoff picked **C (hybrid: electronic pulse for explanation, strings/organ/low brass for emotional turns)**.
- Geoff's feedback on C, verbatim: "C is my favorite, but I would like to have way more variation, and it, like, currently is way too repetitive. It's such a short thing ... it needs way more dimension. And by dimension I mean like variation. It needs to be more responsive to what's happening in the video. ... It's also okay to have, like, it be a little quieter at points. ... Think like a musical director. Think like the director."
- Geoff's touchstones (never named in prompts; the generator refuses artist names): Vox, Johnny Harris, Ezra Klein's video essays, 3Blue1Brown, Veritasium. Music is not the star; it can be quiet or absent at points.
- The cold open already has a score (music/OPEN_score_v3.mp3, ElevenLabs). The ending must rhyme with it: a new cue for L145-L147 lands on a passage of the opener's own score, a warmer, human tone for the call to action, faded out before the final coin scene. The final coin scene (COIN-END) has NO music, Foley only.
- Sound-design moments the music must leave room for: see the Foley clearance windows below. A light Foley pass (whooshes, ticks, paper, highlighter) comes after the music.

## Foley moments (Geoff, 15 Dec, revised)
Geoff: "I'm not saying there can be no music around the Foley. The Foley just has to be the center of it, and it has to complement. ... the crescendo should probably have no music around it, but the motors and actuators and the solar panel and the coin, it's fine. Let's just make sure that the Foley is a noticeable feature that happens in time with the visual, and that the music doesn't step on either of those."

Rules:
- **Crescendo (SECTION-A 124.5 to the section end): no music at all**, from 123.0 to the section end, and the cue before it ends cleanly (no music leaking into the run-up).
- **Coin, actuator and solar panel: music may play around and under them, but the Foley is the feature.** Inside each window the music thins to a sustained bed (no pulse, ticks, plucks or other transients that compete with the Foley's clicks and rings), sits clearly under the Foley (about 8-12 dB below it), makes no new musical event on a Foley hit, and may set the moment up before and answer it after (complement, not compete). The Foley stays audible and in sync with the picture.
- COIN-END (the final scene: the Haldane quote over the coin rolling and landing, 14.25 s): Foley only, no music (Geoff, confirmed twice).
| Moment | Section | Foley (section-local s) | Music |
|---|---|---|---|
| Coin flip (cold open) | OPENING | 23.6-35.0 | existing score, keep |
| Intelligence explosion crescendo | SECTION-A | 124.5 to section end | none from 123.0 |
| Actuator exploded view | SECTION-C | 6.5-11.25 | thin bed under, Foley leads |
| Coin, end of Part One | SECTION-C | 102.3-110.7 | thin bed under, Foley leads |
| Coin, Part Two | P2B | 304.7-312.4 | thin bed under, Foley leads |
| Coin, Part Three | P3B | 276.2-284.8 | thin bed under, Foley leads |
| Solar panel exploded view | P4 | 76.5-86.6 | thin bed under, Foley leads |
| Coin, Ending (L147 "the coin is still in the air", coin at 238.7) | P7 | 238.6-248.1 | thin bed under, Foley leads; the ending cue may continue and resolve on the last words (245.7) |
| Final coin scene | COIN-END | all | none |

## Voice contrast: the mix must stay clear on headphones in a loud place (Geoff, 15 Dec)
Geoff: the voice must always be easy to hear, "like the contrast guidelines for accessibility", but "not in a way where ... we're permanently limiting the loudness of the music".
- Standard: WCAG 2 success criterion 1.4.7 (Low or No Background Audio, level AAA): background sound at least **20 dB below the foreground speech**, except occasional sounds of one or two seconds. It is written for audio-only content; we adopt it as the film's audio contrast rule, the counterpart of a text contrast ratio.
- **The rule applies only while he is speaking** (gated by the word timings). In line gaps, Part cards, holds and Foley features the music is free to rise to its full musical level. That is how the music keeps its size without ever masking the voice.
- During speech, interpreted flexibly (Geoff, 15 Dec: "make sure that it isn't set too strictly"): **20 dB is the target to aim for, not a gate.** Tiers: aim for 20 dB; any stretch over 2 s under 15 dB gets a listen and a judgment call; only a stretch over 2 s under 10 dB blocks delivery. Short sounds of up to about 2 s are always fine (so the coin and explode hits still land). Designed moments (a Foley feature, a deliberate swell under a word) can be exempted by name with a reason. The music is never capped outside speech.
- **Carve, don't just turn down:** while he speaks, the music gives way in the speech-intelligibility band (about 1-4 kHz, where consonants live) more than elsewhere, so it keeps its low body and high air at a usable level. Composition helps too: under speech, prompts ask for low and high register material with no busy midrange.
- Keep the voice itself steady: a narrow loudness range for the narration, so quiet words don't drop under the bed.
- Baseline (15 Dec): the three vibe previews sat a median 14 dB (A), 18 dB (B) and 14 dB (C) under the voice, with the worst 5% at about 8-9 dB. They fail the 20 dB rule; the score mix must duck and carve harder while he speaks.
- A checker (built: tools/edit/contrast_check.py) reads the voice and the music/Foley stems, measures the contrast for every word and lists every spot under 20 dB, like a contrast checker for colours. A listening test plays the mix with a recorded loud-environment background (a real recording, used only for testing, never in the film).
- Delivery loudness stays YouTube's -14 LUFS integrated, true peak -1 dBTP.

## Synths as a theme (Geoff, 15 Dec)
Geoff: "I'm pretty into synth. I feel like there's a lot of cool electronic sounds that could be used, especially given the nature of the subject matter. Maybe that's one of the themes."
Synthesis is a first-class colour of this score, not just the pulse under explanations. One idea to test (serves the message): the synth is the voice of the machines, and its sophistication grows with their capability across the film. Simple, clean early tones (sine and basic analog, a single oscillator) in Part One; FM, wavetable and arpeggiated complexity through the takeoff and the Mind; granular and generative textures by the Engine and the Hands; and at the end, in the version that goes well, the synth plays the human motif together with the strings. The palette should draw on the wide world of electronic sound: analog and modular synths, FM bells, wavetable sweeps, granular clouds, tape-loop and degraded textures, sub-bass, arpeggiators, sequencers, the ondes Martenot, resonant filters, bit-crushed tones used sparingly.

## Tone balance (Geoff, 15 Dec, after the auditions)
Geoff: "I like the music a lot ... I want to make sure that the emotion and tone is there, but not dominant ... the music doesn't sound too pensive and sad. I think it sounds right now a little down ... it needs to have emotion and it needs to show seriousness ... some of them are not happy positive moments, but they should be balanced with positive moments ... basically unchanged ... make like 20% different."
- Keep the palette and the plan. Change about 20%, all of it in tone:
  - Every cue that is not a risk cue is clearly in a major key or a bright mode (D major, Lydian, Mixolydian), like the opener, not an ambiguous modal colour. It sits a little higher in register and a little faster (about +8% BPM). Its prompt words are warm, purposeful and hopeful rather than sighing, solemn, cold or uneasy. Its negatives include melancholy, sad, mournful, dirge, somber, minor key.
  - Risk cues stay serious and dark, but they read as serious, not mournful. They are short, and each one hands over to a brighter cue when the argument names a remedy.
  - Emotion is present but never dominant. It stays at the existing levels under the voice.
- Measured check (tools/music/mood_meter.py, a rough 0-100 valence from key, brightness, tempo and energy): the opener scores 67 and test C 63. Targets: non-risk cues 55 or more, risk cues 30-50. By runtime, at most a quarter of the scored film is risk or weight, and at least half is bright (wonder, momentum, remedies, the ending).

## Hard rules
- All music and sound effects are generated by ElevenLabs (Music API with composition plans: positive/negative global styles, sections with local styles and duration_ms). Nothing is synthesised in code. Code may only cut, place, fade, layer, duck and mix ElevenLabs files, as an editor would.
- The voice always wins: the bed sits well under the narration and ducks while he speaks.
- Current palette ban (from Geoff, 9 Dec): no piano, drum kit, vocals or lead guitar. Unpitched orchestral percussion is allowed: anvil and timpani approved (Geoff, 15 Dec: "Anvil and timpani are great."). You may argue for an exception if it truly matters, but say so explicitly.
- Budget: Geoff has about 85,000 ElevenLabs credits for all music and sound. Cost per minute of music is not yet known (being measured); design for efficiency (reuse, stems, short cues) and say how many minutes of generated music your strategy needs.
- Never read videos, audio or images; never read the full script file (only script/parts). Don't generate anything paid. Don't touch render_queue/ or motion/.

## Mix level, approved (Geoff, 15 Dec)
Music at 15 dB under the voice (median under speech), gentler 1-4 kHz carve (4:1), safety rider at 12 dB: "I'm happy with the new volume." This is the delivery setting (tools/edit/music_track.py --target 15).
