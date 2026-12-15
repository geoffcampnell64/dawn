# Astra 6.3 prompts for film v5 Foley (15 Dec 2026)

Three runs, each attaching ONE reel. Every reel has a sync pop before each segment, so the audio Astra returns can be lined up to
the frame. Copy everything between the lines; attach the files named under "Attach".

Ask for the same things back each time:
- one WAV per segment (48 kHz, 24-bit, exactly the segment's length);
- stems if it can;
- a preview MP4 of the reel with the new sound only.

---

## Run 1 · The coin (cold-open flip + every coin moment)

**Attach:** `coin_reel.mp4`, `coin_segments.csv`, `coin_cues.csv`. Optional: `coin_ping_v1.mp3` and the ending's audio
(`coin_end_astra_v1.wav`), so the coin sounds like the same object everywhere.

```
You are a film sound designer and an audio programmer. Make the Foley for the attached reel: five moments from a documentary where
the same coin appears. It is the film's main recurring image. The coin is a heavy steel medal, 38 mm across and 3 mm thick, about
27 g, plain milled rim, raised relief on both faces. Every sound it makes must be the sound of this one real object. You
cannot output audio directly, so make it by writing and running code (Python with numpy/scipy/soundfile, plus ffmpeg), then render,
mux onto the reel, watch and listen to your own result, and fix what is off. Do not stop to ask questions; where something is
unclear, choose the most physically realistic option and list your assumptions in your report.

THE REEL
- 24 fps, 1920x1080. Five segments in a row. Before each one there are 2.0 s of black with a one-frame white flash and a one-frame
  1 kHz beep at the very start: that "2-pop" is exactly 2.0 s before the segment's first frame. Then the segment, then 1.0 s of
  black. coin_segments.csv gives every segment's pop, start and end in reel seconds.
- Its audio track is the film's NARRATION, for reference only, so you can hear where the voice is. Never include the narration,
  the beeps or any music in what you return.
- coin_cues.csv lists the frames where the coin turns edge-on (measured from the picture). Use them to sync the spin. Fast
  events are easy to miss in video, so trust these frame numbers over your own detection.

WHAT HAPPENS, SEGMENT BY SEGMENT (segment seconds)
1. Cold open, the flip (11.4 s). At 0.50 s the coin enters from the bottom edge of the frame, flicked up off a thumb just out of
   shot: a crisp thumb-nail flick and a small metallic ring as it leaves the nail at about 0.45 s. It rises, tumbling end over
   end (the edge-on cues are each half-turn): a soft airy flutter whose rhythm follows the tumble, a faint whoosh as it rises,
   and the faint ring of the spinning metal. It slows and hangs in the air in slow motion while the narration asks its question;
   keep the hang almost silent (the tumble's flutter slowing and thinning, very low). The segment ends where a fast montage
   starts: let the coin's sound fade out by then.
2. Section C (about 10 s): the coin turns slowly in the dark, comes to an edge-on stop as the narration ends, and then
   dissolves into a dawn over the planet. A slow, quiet rotating whir, low ring as faces catch the light, and a soft, airy
   swell (not music) as it becomes the dawn.
3. End of Part Two (7.8 s): the coin is spinning; it comes face-on and flies at the camera, and its whole disc becomes a
   planet. Spin flutter speeding past the camera with a close, physical whoosh as the disc fills the frame, then a low, soft
   air tone as it becomes the planet. No impacts.
4. End of Part Three (8.6 s): the same coin turning slowly in the dark under a narrated callback. Quiet rotation, faint ring,
   nothing louder than the narration.
5. End of Part Seven (9.5 s): "the coin is still in the air": the coin appears over Earth's limb turning in the air, rises out
   of frame as the camera tilts up to the title. A quiet airborne spin and a soft whoosh as it leaves frame.

SOUND RULES
- Slow motion: the picture is often slowed. Do not pitch-shift sounds to match: every sound keeps the natural pitch and
  sharpness of a real coin; only the timing follows the picture.
- Consistency: the same coin everywhere. A thick steel disc rings high (first plate modes near 10.5 kHz and 18 kHz plus fainter
  partials); spin flutter is air moving past a disc (band-limited noise, 300 Hz-4 kHz, modulated at the tumble rate).
- Space: dry, close, a small quiet room. No reverb wash, no music, no synthetic tones, no risers.
- It sits UNDER narration: in segments 2-5 keep it in the lows (<250 Hz) and highs (>5 kHz) when words are spoken, and let it
  speak in the gaps.

LEVELS: the flick and ring in segment 1 peak near -10 dBFS; everything else -24 to -18 dBFS short-term; nothing above -1 dBTP.

DELIVERABLES
1. seg1_open.wav ... seg5_p7.wav: 48 kHz, 24-bit, stereo, each exactly its segment's length (from its first frame), sound only.
2. Stems if possible (impacts/ring, flutter/whoosh, air).
3. coin_preview.mp4: the reel with your sound only, 2-pop beeps kept.
4. cue_sheet.csv of every sound event (segment, time, type, level), the code, and a short report.

CHECKS (report the numbers): in each segment, the flick/ring/whoosh lands within one frame (42 ms) of its picture event; no clicks,
no clipping, no exact repeats; silence where the segment says silence.
```

---

## Run 2 · The crescendo (Section A: the intelligence explosion, to the end of the scene)

**Attach:** `crescendo_reel.mp4` (v2, 42.4 s, to the end of the scene), `crescendo_segments.csv`.

```
You are a film composer-sound designer and an audio programmer. Make one ORIGINAL rising sound for the attached 42.4 s segment of a
documentary (24 fps; a 2-pop 2.0 s before its first frame: a one-frame flash and beep; its audio is the narration, for reference
only, never return it). You cannot output audio directly, so build it in code (numpy/scipy), render, mux, listen, fix. Do not ask
questions; list your assumptions.

WHAT IT IS: the film's explanation of recursive self-improvement, the "intelligence explosion", and its limit. Narration (segment
seconds, from the word timings): "Each generation (3.0) then improves the next one, and each improvement (5.7) makes the following
one easier to find. Say a system (9.5) spends a month finding a way to make training twice as efficient. It hands that trick (13.9)
to its successor, which finds the next one (15.9) in a couple of weeks. In 1965 (18.6) the mathematician I. J. Good (21.3) called a
loop like this an intelligence explosion (23.6). It is the idea (25.1) behind what most people now call the singularity (27.5).
Its first stage (29.0) needs no new hardware, only better software (32.0), so it runs until it reaches the limits of the existing
chips (35.5). From then on (36.5), progress is held back by the physical (38.9) world of chips and power plants (40.6)."

WHAT IS ON SCREEN:
- 0-18 s: a swarm of coloured AI "minds" on a chart of "effective computing power of the same chips", doubling: x2 at one
  month, then the gaps shrinking.
- 18.6-28 s: I. J. Good's 1965 page; "intelligence explosion" is highlighted at about 22 s.
- 29-35.5 s: back to the chart. The curve climbs x4, then rockets almost vertically to x16,000 and beyond, and the swarm floods
  up into a ceiling labelled "limit of what these chips can do", hitting it as the narration says "chips." (35.5 s).
- 35.5-38.9 s: pressed against the ceiling, no further rise.
- 38.9 s: hard cut to real footage of power-station cooling towers ("the physical world of chips and power plants").
- 42.4 s: the scene ends (the next scene starts in silence).

THE IDEA: a convergence crescendo in the spirit of the THX "Deep Note" (many voices drifting from chaos into one huge chord), but
ORIGINAL: do not copy its pitches, chord, timbre or timeline (it is trademarked). Four movements:
1. THE LOOP (3.0-18.6 s): two low, close, slightly detuned voices at 3.0 s, near-silent. Each "generation" adds a voice at
   the narration's beats (3.0, 5.7, 9.5, 13.9, 15.9), each entering at a random pitch in a narrow mid band and gliding. A slow,
   steady build.
2. THE IDEA (18.6-28.5 s, Good's page): hold the tension rather than release it: a suspended, unresolved cluster, quieter, under
   the quote, with one small swell on "intelligence explosion" (23.6 s). Leave room for the voice.
3. THE EXPLOSION (29.0-35.5 s, the curve rockets): the real crescendo. New voices pile in at shrinking gaps (29.0, 30.7, 32.0,
   32.9, 33.6, 34.1, 34.5, 34.8, 35.0, 35.2), the cluster rises and spreads over several octaves, everything converges, and at
   35.5 s, exactly as the swarm hits the ceiling, every voice lands on one huge, open, consonant chord across five or six octaves
   (your own root and voicing). The loudest moment of the piece.
4. THE CEILING, THEN THE PHYSICAL WORLD (35.5-42.4 s): hold the chord but pressed flat (no further rise: a strained, held
   sustain) under "From then on, progress is held back". At the hard cut at 38.9 s, cut the chord off with the picture (a 30-60 ms
   fade, not a tail) and leave only a low, physical, industrial rumble (cooling towers, power plants: below 150 Hz, felt more than
   heard) that fades out by 42.2 s.
- Timbre: rich, slightly organic additive/subtractive synthesis (saws or bowed-string-like partials, slow vibrato per voice), dark
  and huge, not sci-fi beeps; no drums, no melody.

UNDER THE VOICE: the narration hardly stops, so the build lives in the lows (<250 Hz) and highs (>4 kHz), with a gentle dip
1-4 kHz whenever a word is spoken. Peaks: -8 dBFS at the 35.5 s chord, -28 dBFS at the start, nothing above -1 dBTP.

DELIVERABLES: crescendo.wav (48 kHz, 24-bit, stereo, exactly 42.4 s from the segment's first frame, music only), stems
(low bed / voices / high shimmer / rumble) if possible, a muxed preview with the narration, the code, and a report with the time of
each voice entry, the chord's arrival (target 35.5 s) and the cut (target 38.9 s).
```

---

## Run 3 · The mechanical reel (exploded solar panel + robot-joint actuator)

**Attach:** `mech_reel.mp4`, `mech_segments.csv`, `mech_cues.csv`.

```
You are a film sound designer and an audio programmer. Make the Foley for two exploded-view shots of a documentary (attached reel,
24 fps, 1920x1080; before each segment there are 2.0 s of black with a one-frame white flash and a one-frame 1 kHz beep at the very
start: that "2-pop" is exactly 2.0 s before the segment's first frame; then the segment, then 1.0 s of black). mech_segments.csv
gives each segment's pop, start and end in reel seconds. The reel's audio is the NARRATION, for reference only: never include the
narration, the beeps or any music in what you return. You cannot output audio directly, so build the sound in code (numpy/scipy/
soundfile + ffmpeg), render, mux onto the reel, watch and listen to your result, and fix what is off. Do not stop to ask questions;
choose the most physically realistic option and list your assumptions.

mech_cues.csv comes from the Blender renders' own tracking data (not from video detection): for every part, the frame it starts to
separate, the frame it moves fastest and the frame it settles, in segment seconds and frames. Trust these over your own detection.

SEGMENT 1 · A SOLAR PANEL OPENS INTO ITS LAYERS (10.08 s; on a pale chart page, the panel small at the right)
- Layers, top to bottom: tempered glass, front EVA film, the silicon cells, back EVA film, backsheet, aluminium frame, junction box.
- 0.0-1.33 s: the closed panel opens upward into its layers (each layer's start / fastest / settle frames are in the cues). Each
  layer separating: a soft, precise slide and a faint lift-off. Glass: a low smooth "shhh" with a tiny high tick as it clears the
  frame. EVA films: almost silent, a faint plastic whisper. Cells: a light, crisp brittle shimmer. Backsheet: a soft papery slide.
  Junction box: a small plastic click as it drops away (settles last, 1.33 s).
- 1.33-10.08 s: the open stack turns slowly (50 degrees over the shot) while a price chart draws on the left: only the faintest
  air/room presence, nothing that competes with the narration. Labels appear one by one from 1.6 s, every 0.42 s: no sound.
- Gentle, studio-quiet, like a premium product film.

SEGMENT 2 · A ROBOT-JOINT ACTUATOR COMES APART (4.75 s; on black, the joint large in frame)
- Parts: finned aluminium housing (the reference, it stays), frameless motor stator (copper windings) and its magnet rotor,
  strain-wave gear (wave generator, flexspline, circular spline), cross-roller output bearing and flange, absolute encoder disc and
  its circuit board, rear cover, screws, and a 21700 battery cell that slides in from the lower left.
- Narration over it (segment seconds): "the motors (0.12), gearboxes (0.88), batteries (1.76) and sensors (2.61), the factories
  that make them (3.49)...". The assembly turns slowly the whole time.
- 0.29-0.54 s: the parts start to separate along the axis (cover, output, circuit board, flexspline, circular spline, encoder,
  rotor, wave generator, stator, in that order: see the cues); fastest at 0.88-1.38 s; most settle at 1.88-2.08 s; the
  flexspline at 2.54 s; the output flange keeps drifting until 4.5 s.
- Sounds: machined-metal slides; small bearing ticks; a soft magnetic "thunk" as the rotor leaves the stator; the screws backing
  out (tiny ticks); the strain-wave gear's fine-toothed release (a light dry ratchet, very short); the encoder disc a glassy tick;
  the battery cell a smooth cylindrical slide, landing softly as it settles (2.08 s). Each sound lands on its cue frame.

RULES: dry, close, quiet, no reverb wash, no music, no whooshes bigger than the parts. The narration runs throughout: keep the sound
out of 1-4 kHz while words are spoken, and let the clearest events (the rotor's thunk, the cell landing) sit in small gaps.
Peaks around -20 dBFS (the loudest event -14 dBFS), nothing above -1 dBTP.

DELIVERABLES: seg1_panel.wav and seg2_act.wav (48 kHz, 24-bit, stereo, each exactly its segment's length from its first frame, sound
only); stems if possible (slides, ticks/clicks, air); a preview MP4 of the reel with your sound only (2-pop beeps kept); a cue
sheet of every sound event; the code; a short report with the measured offset of each event from its cue (target under one frame,
42 ms).
```
