# Music and light-Foley plan (15 Dec 2026)

## Goal
The music helps a viewer follow a 44-minute argument. It tells them how to feel about each passage, marks where a new idea starts, keeps dense explanation moving, and steps aside when a fact has to land alone. Nobody should notice it as "a soundtrack". Touchstones (never named in prompts): Vox, Johnny Harris, Veritasium, 3Blue1Brown, Ezra Klein's video essays.

## Principles
1. **The voice wins.** The bed sits about 15–18 dB under the narration and ducks while he speaks. No melody in the voice's range under speech; melody only in gaps, Part cards and holds.
2. **Music follows the argument, not the cuts.** One cue per movement (a 1–4 minute passage with one idea). Cues change at the topic turns the re-pace already marks (the longer line gaps).
3. **Silence on purpose.** Music drops out for the sharpest claims, so they land on room tone. Target: music under about 55–65% of the film.
4. **One harmonic world.** Every cue in D, so cues crossfade cleanly and the coin's ping still answers the score. Colour changes by mode: Lydian for wonder, Dorian for analysis, darker for risk.
5. **One motif.** The opener's figure returns briefly at each Part card, changing each time like the coin's light, and in full only at the end.
6. **Palette** (from the opener plus explainer textures): analog pads and arpeggios, strings, pipe organ, low brass, plucked synths, muted pizzicato, a soft clock tick, sub-bass pulse. Never piano, drum kit, vocals or guitar.
7. **Sound design keeps its moments.** Music lays out under the Astra crescendo (Section A), the coin moments and the two mechanical explodes.

## Mood families (cue library)
| Family | Use | Texture |
|---|---|---|
| Curious pulse | explanations, charts, mechanisms | plucks, arpeggio, tick, sub pulse |
| Risk | takeoff, misalignment, concentration of power, failures | low drone, tightening tick, dark pad, no melody |
| Wonder | science, medicine, space | Lydian pads, organ, slow swell |
| Momentum | Engine, Hands: power, factories, building | driving ostinato, metallic percussion, low brass |
| Weight | climate, jobs, the Home | warm sustained strings, sparse |
| Silence | key claims, sound-design moments | room tone only |

## Rough arc
Cold open (done, cinematic) → Part One: curious, building, laying out for the crescendo → Part Two: the most risk-heavy Part → Part Three: wonder → Parts Four and Five: momentum → Part Six: weight → Ending: risk, then the motif in full on the landing.

## The ending rhymes with the opening (Geoff, 15 Dec)
The last cue echoes the opener: the same key, palette and motif, so the film closes the circle. The tone changes for the call to action (L147: "the people you love", "use our voice in time"). The opener builds tension to a hit and then silence; the ending turns that warm and human, with fewer low tones and more open strings and organ. It stays open through "the coin is still in the air" and resolves on the last line, before the final coin scene, which has no music. Two ways to make the echo exact:
- **Reuse the opener's own audio:** an ElevenLabs passage from OPEN_score_v3 (its motif or title hit), re-edited into the end, with a new ElevenLabs cue leading into it. Guaranteed to rhyme.
- **New cue written to rhyme:** the motif described in the plan and played in a new tone. Freer, but the echo may be looser.
**Chosen (Geoff, 15 Dec): reuse the opener's music.** A new cue for L145–L147 lands on a passage of OPEN_score_v3.

**No music in the final coin scene (Geoff, 15 Dec).** COIN-END (the last 14.25 s) carries only its Foley (the Astra landing audio). The ending cue resolves on the last words of L147 and has faded out by the cut to the coin; music_track.py stops all music at that cut.

## Timing: plan and generate now, not after the final render
The narration is locked after the re-pace, and every cue is timed to it (lines.json, words.json), not to the cuts. Picture fixes inside a section don't move the voice, so cues stay valid. Music is mixed at film assembly (as the Foley is), so re-rendering a section never needs new music. Only a narration change would move a cue, and then only that cue is redone.

## Steps
1. Vibe tests (done; Geoff picked C, 15 Dec, but wants far more variation and responsiveness: strategy round in docs/music_strategy/): three directions on the same passage (Part Two card + L39, 0–60 s of P2A v13), under the real narration: A Score (continues the opener), B Explainer pulse, C Hybrid (pulse for explanation, the opener's strings and organ for the turns). Plans in music/plans/vibe_*.json; `tools/music/gen_cue.py` (dry by default), `tools/music/preview_vibe.sh`.
2. Spotting map: every movement of the film, with its family, in and out times, drop-outs and hits, from the narration timing.
3. Generate the cues (ElevenLabs Music, composition plans timed to the narration), then `music_track.py` builds a film-length stem mixed at assembly with ducking.
4. Light Foley after the music: a library of about 20–25 one-take ElevenLabs sounds (whooshes, ticks, paper slides, highlighter strokes, chart settles), placed from the animation timing data.

## Credits
The proxy's API key can't read the balance (it lacks user_read), and the ElevenLabs connector needs reconnecting. Geoff reads the balance before and after the vibe tests, which gives the real cost per minute of music before the full score is budgeted.
