# Sound plan (effects), intro first

## Principles
- **Restrained and hyper-real.** Every sound is a little closer and cleaner than life, and every sound earns its place. Silence is a tool: the loudest moment in the intro is the silence after the title.
- **Four layers, always in this order of priority:** the voice, then the music, then ambience (a bed per place), then foley and signature sounds. The voice always wins: music and effects duck under it.
- **Signature sounds recur like the coin does.** One asset reused, never regenerated. **The coin's ping is the film's sound motif.** It's tuned to the score's root note, so the music can answer it.
- **Graphics get tonal, organic sounds, never UI bleeps.** Charts breathe rather than beep.

## The coin (its own design)
| Moment | Sound |
|---|---|
| Flick | a thumbnail flick and a bright **ping**: steel ringing with a long shimmering decay (the motif) |
| Each rotation in slow motion | a soft, airy **whoosh** with a slight Doppler shift, one per half-turn. Generated once, then re-timed in code to the coin's actual rotation, so it is frame-exact and slows as the coin slows |
| It slows edge-on (P1-004a, "the version that goes well") | the whooshes stretch apart; under them a low **sub-bass hum**, the coin hanging |
| It never lands | **no landing sound, ever.** At P1-041 ("the coin is already in the air") the ping's tail sustains under the line and never resolves |

## Intro cue sheet (P1-001 to P1-020)
| Shot | Effects (music in docs/intro_plan.md §4) |
|---|---|
| Wells over the limb | a near-silent deep room tone; one glassy shimmer as the passage fades to its first line |
| Burst (18 circles, 3 s) | 18 tiny real sounds, one per circle, each matched to its image: a cell, a wafer, a turbine hub, a radio dish, a petri-dish clink, reactor hum… Clipped to 4 frames each, so the burst plays as a sound montage |
| Night Earth | a low airy tone, almost nothing |
| Control room (P1-003) | room tone and HVAC; **keys and mouse clicks synced to his hands**; crane beeps muffled through the glass |
| The quay (P1-003a) | port ambience; a crane motor; a container clank; **a robot's servo whirr beside human footsteps** (the changeover in sound) |
| Coin (P1-004/004a) | as above |
| Work montage (5 × 3 s) | each shot a hard-cut slice of its world: cab motor and radio, a hospital monitor beep and soft steps, combine engine and grain hiss, keyboards and murmur, kitchen sizzle, a pan and a ticket printer |
| Person moment (P1-006) | near silence: wind on the hull, one distant gull |
| The field (P1-007–009) | wind over the desert; a soft deep **settle** as each tile lands; history marked by faint ticks |
| Paper beats | a paper slide on the table, a page riffle, a scalpel cut, the cut-out lifting (a soft air whoosh) |
| Ember charts | almost silent: a soft, low tonal swell as values rise |
| A2b machine charts | a quiet granular shimmer (data); a small **click per relay hop** |
| Network shots (P1-015a, 016, 017) | a dense shimmer that thickens; the ring (P1-017) whooshes faster and faster, then cuts |
| Data campus (P1-018) | low electrical hum; distant cooling-tower roar |
| Title | a sub-bass swell and one low hit on "Era", then **total silence** |
| Part card | the music's single tone only |

## Sourcing and cost
- **ElevenLabs Sound Effects v3** (works on the current connector): about **55 credits (about 1¢) per sound**, generated **one take at a time** and kept as a reusable library in `sfx/`. Loops for ambiences (`loop: true`). The intro needs about 30–35 sounds, so about **2,000 credits**.
- **Made in code (free):** anything tonal or synced to picture: chart swells, relay clicks, the tuned ping's sustain, re-timing the coin whooshes and the burst hits to frames.
- **Mix:** voice at -16 LUFS; music and effects duck under the voice automatically. Effects sit low; ambience is felt more than heard.

## First step
Generate **the coin set (3 sounds: flick and ping, rotation whoosh, sub hum)**, about 165 credits, and put them on the old coin placeholder so you can hear the idea in picture before the whole library is generated.
