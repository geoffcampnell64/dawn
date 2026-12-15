# Score plan conventions (15 Dec; Geoff: "good to go execute", mix at 18 dB under the voice)

Binding sources, in order: docs/music_strategy/brief.md (incl. Tone balance), docs/music_strategy/r3_strategy.md (+ its tone addendum), music/spotting_v3.csv (the cue list: times, words, family, instruments, sync points, hard/soft).

## File format (one JSON per cue: music/plans/score/<cue_id>.json; tools/music/gen_cue.py reads it)
{"cue": "<cue_id>", "section": "<SECTION>", "start_s": <section-local start>, "end_s": <section-local end>, "tail_s": <written ending beyond end_s, 0-3>,
 "tone": "risk" | "serious-warm" | "bright", "model_id": "music_v2_5",
 "composition_plan": {"chunks": [ {"text": "[<short name>] {instrumental}", "duration_ms": <int>, "positive_styles": [...],
   "negative_styles": [...], "context_adherence": "high"|"medium"|"low", optional "conditioning_ref": {"song_id": "...", "range": {"start_ms": a, "end_ms": b}}, optional "condition_strength": "low"|"medium"|"high"} ]}}
- Sum of duration_ms = (end_s - start_s + tail_s) x 1000, within 50 ms. Every chunk 3000-120000 ms; at most 30 chunks; chunk boundaries at the cue's sync times (section-local time minus start_s), the first chunk "high" adherence, chunks that turn "low".
- positive_styles of every chunk start with: "instrumental", "cinematic documentary underscore", "key of D", "<BPM> BPM", "high fidelity", "restrained, mixed to leave room for a narrator", then the tone words, then the chunk's own description (instruments named, register, what is absent, dynamics).
- negative_styles always include the ban list: piano, electric piano, rhodes, keys, drum kit, drums, hi-hats, snare, vocals, choir, singing, guitar, synthwave, retro 80s, outrun, chiptune, EDM, dubstep, supersaw, trance, trailer braams. Non-risk cues add: melancholy, mournful, sad, dirge, somber, minor key. Risk cues add: horror, jump scare, mournful, dirge.

## Tone (Geoff: emotion present but not dominant; not pensive or sad; serious moments balanced by positive ones; about 20% change from the plan)
- risk (only P2-1, P2-2, P2-3, P6-2, P7-1): serious, focused, dark colour allowed, never mournful; hand over to brighter colour when a remedy is named.
- serious-warm (every cue the spotting map calls "weight", plus holds): clear major key, warm strings and organ, resolute and humane, steady; tone words "serious and warm", "resolute", "humane".
- bright (curious pulse, wonder, momentum, stings, ending): clear major key or Lydian/Mixolydian, slightly higher register, about +8% BPM over the plan, tone words "warm", "purposeful", "hopeful undertone", "curious" or "luminous" as fits.

## Conditioning on the auditions (Geoff liked them; where he has not picked, use the option named here)
Song ids are in music/aud/AUD-NN.json ("song_id"). Ranges: two-option auditions A = 0-7000 ms, B = 7000-14000 ms (AUD-07 B = 7000-15000); AUD-02 A = 0-5000, B = 5000-10000, C = 10000-15000; AUD-03 A = 0-7000, B = 7000-14000; single-option auditions (06, 14) = 0-15000.
Use on the first chunk of a cue (medium strength) for its palette; low strength for synth-stage chunks. Defaults: coin motif AUD-01 B (brighter); synth stage 1 AUD-02 A, stage 2 AUD-02 B, stage 3 AUD-02 C, stage 4 AUD-03 A, degraded AUD-03 B; human motif AUD-04 A; risk AUD-05 A; warm bed AUD-06; cool bed AUD-07 B; Part Two A AUD-08 A; Pact AUD-09 A; Mind AUD-10 A for harp+FM (brighter alternative B celesta is allowed only for a short sparkle if Geoff later approves celesta, so not now); Engine AUD-11 A; Hands AUD-12 A; Home AUD-13 A; Ending AUD-14.
The pilot P2-1 v1 exists (music/P2-1_pilot_v1.json song id); P2-1 gets a v2 plan: same structure, but chunks 3-6 (the takeoff mechanism) quieter, sparser and in a major key (curious, not ominous), and the last chunk a little louder.

## Mix target
Each cue is mixed at one fixed gain so its median under-speech contrast is 18 dB (Geoff), with the 1-4 kHz carve. Write under-speech chunks low and high in register, no busy midrange; melody and hits only in real gaps.
