# Prompt templates (Higgsfield)

Prompts are built from a template plus a few per-shot variables, so the shot list stores ~20 words, not 200.

## Spine suffix (append to every photoreal prompt)
`cinematic still, deep blacks, single hard light source, strong shadow shapes, precise symmetrical composition, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no text, no logos`

## Look modifiers
| Look | Modifier |
|---|---|
| A | `steel blue and graphite palette, hard raking sunlight, black sky, crisp atmosphere, engineered hardware, sense of immense scale` |
| B | `studio product render, translucent glass and machined aluminium, near monochrome, one cool cyan accent, seamless white (or black) backdrop, soft key light, macro detail` |
| E | `golden hour, low warm sun, long shadows, wide low angle, saturated but natural colour, documentary realism, people in hi-vis at true scale` |
| F | `macro biological render, teal and orange, shallow depth of field, floating particles, volumetric light, scientific illustration realism` |
| D (photo) | `heat haze, orange and amber air, teal shadows, dust, oppressive warm light` |

## Template
`[SUBJECT], [FRAMING], [LOOK MODIFIER], [SPINE SUFFIX]`
FRAMING options: `extreme wide aerial` · `wide one-point perspective` · `low angle wide, tiny human figure for scale` · `locked-off medium` · `macro close-up`
Aspect: 16:9. Generate drafts at standard resolution; upscale only the chosen take.

## Style frames (roadmap T1): run each in a cool and a warm variant
1. **Orbit (A):** `the night side of Earth from low orbit, city lights tracing coastlines, thin blue atmosphere at the limb, sunrise just breaking on the horizon` + `extreme wide` + A + spine.
   Warm variant: swap A for `sunrise gold rim light on the atmosphere, warm amber limb against black space`.
2. **Data centre hall (A/B):** `an endless data centre hall at night, rows of server racks receding to a vanishing point, cool light from the racks, one technician walking far down the aisle` + `wide one-point perspective` + A + spine.
   Warm variant: `amber safety lighting, warm haze`.
3. **Workers at a pylon (E):** `two line workers in hi-vis on the crossarm of a giant transmission tower, cables sweeping away over misty farmland` + `low angle wide, tiny human figure for scale` + E + spine.
   Cool variant: swap E for `dawn mist, steel blue palette, cold side light` (ref G7).

Pick by eye, then write the winners' exact settings (model, seed, strength) into the look bible.

## Video (HF-VIDEO)
Always image-to-video from an approved still. Motion prompt: `slow [push-in | lateral drift | orbit], steady, no camera shake, subtle natural motion only`. Generate 5–10 s and extend by chaining.
