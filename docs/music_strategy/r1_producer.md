# R1: technical producer (15 Dec 2026)

Sources. The primary source is ElevenLabs' public OpenAPI spec, fetched with a free GET from https://api.elevenlabs.io/openapi.json on 15 Dec 2026. Everything below on endpoints and parameters comes from it. The docs site (elevenlabs.io) is blocked in this session's network, so docs, pricing and changelog facts come from search-result excerpts of the pages cited. Treat those as one step less certain. No paid call was made.

## 1. The Music API as it stands

**Endpoints.** `POST /v1/music` (compose), `/v1/music/stream`, `/v1/music/detailed` (multipart: audio plus JSON with the composition plan, song metadata, and optional word timestamps and waveform), `/v1/music/detailed/stream`, `POST /v1/music/plan` (prompt to plan), `/v1/music/upload`, `/v1/music/stem-separation`, `/v1/music/video-to-music`, and `/v1/music/finetunes` (create, list, update, delete).

**Models.** `music_v1` (the API default, now marked deprecated), `music_v2` (launched 15 Jun 2026, https://elevenlabs.io/docs/changelog/2026/6/15) and `music_v2_5` (Sep 2026, https://elevenlabs.io/blog/music-v2-5-model, https://www.digitalmusicnews.com/2026/09/14/elevenmusic-v25-launch/). The docs describe v2.5 as having the best audio quality and prompt adherence (https://elevenlabs.io/docs/overview/capabilities/music). **Our `tools/music/gen_cue.py` still sends `music_v1`, and every test so far used it.**

**Compose body.** One of `prompt` (max 4,100 chars, with `music_length_ms` 3,000 to 600,000, so 10 minutes maximum) or `composition_plan`. Other fields:
- `model_id` and `seed` (0 to 2^31-1). The spec says a seed "can help achieve more consistent results, but exact reproducibility is not guaranteed". It cannot be used with `prompt`.
- `force_instrumental`, which works with `prompt` only.
- `respect_sections_durations` (default true). It applies to v1 only; v2 and v2.5 always enforce durations.
- `store_for_inpainting`, `finetune_id` and `finetune_strength` (0 to 1), and `sign_with_c2pa`.
- `output_format` (query): mp3 up to 48 kHz/320 kbps, pcm_8000 to pcm_48000, and opus. `auto` gives mp3_48000_192 for v2 models.
- The response carries a **`song-id` header**. gen_cue.py throws it away, and every later feature (conditioning, inpainting) needs it.

**Plan shapes.** v1 uses `MusicPrompt`: positive and negative global styles (max 50 each), plus up to 30 sections, each with `section_name`, positive and negative local styles, `duration_ms` (3,000 to 120,000), lyrics `lines`, and optional `source_from` (song_id, range, negative_ranges) for inpainting. v2 and v2.5 use `CompositionPlan`, which has up to 30 `chunks`. Each chunk has:
- `text` (max 6,132 chars, optional `[Section]` name and `{inline directions}`)
- `duration_ms` (3 to 120 s)
- `positive_styles` and `negative_styles`
- **`context_adherence`** (low, medium or high, **default high**: "how much the model adheres to the context of its surrounding chunks")
- **`conditioning_ref`** (song_id plus range) with **`condition_strength`** (low to xhigh)

A chunk can also be a bare `AudioRefChunk` (song_id plus range), which drops a range of an existing song into the new one. The spec's own advice: the first chunk's styles set the genre, and early chunks should carry "at least 6-7 styles".

**Plan endpoint.** `POST /v1/music/plan` takes `prompt`, `music_length_ms`, `model_id` and an optional `source_composition_plan` to revise. The API reference says it "does not cost any credits but is subject to rate limiting" (https://elevenlabs.io/docs/api-reference/music/create-composition-plan). We can use it free to see how ElevenLabs itself writes a v2.5 plan for a brief.

**Price.** ElevenLabs' localized pricing pages list Eleven Music at about 900 credits per minute, and the API pricing page at $0.15 per minute (https://elevenlabs.io/de/pricing, https://elevenlabs.io/pricing/api). The help center says cost scales with length and number of variants (https://help.elevenlabs.io/hc/en-us/articles/37821528996497-How-much-does-Eleven-Music-cost). The API returns one variant, so expect about 900 credits per generated minute. If that holds, the 85,000 credits buy about 94 minutes of generation in total, before sound effects. Geoff's before/after balance on the three 60 s vibes (3 minutes, expected about 2,700 credits) will confirm it.

## 2. Stems, editing, extending, variations

**Stems exist.** `POST /v1/music/stem-separation` takes any audio file (multipart) and returns a ZIP. Its parameter `stem_variation_id` is `two_stems_v1` or `six_stems_v1` (the default). The spec's example output is vocals, drums, bass, guitar, piano and other. ElevenLabs' announcement prices 2 stems at half a generation's cost and 4 stems at a full generation's cost (https://elevenlabs.io/blog/eleven-music-new-tools-for-exploring-editing-and-producing-music-with-ai). The six-stem price is not documented; budget about one generation's cost (about 900 credits per minute separated).

**The catch for our palette.** The splitter is built around band instruments. With piano, guitar, kit and vocals banned, our strings, organ, pads and arpeggios will nearly all land in "other". Bass (the sub pulse and low brass) should come out as "bass", and the clock tick and plucked transients probably as "drums". So we would get three usable layers: **pulse** (drums plus bass), **bed** (other) and the full mix. That is still the most useful editing move we have: drop the pulse when an argument turns, bring it back for explanation. It is not a four-way drums/bass/pads/melody split. Separate only the cues that need it, since the cost doubles their minutes.

**Inpainting and section regeneration.** These are real but gated. Stored songs (generated with `store_for_inpainting`, or uploaded at the price of a generation) can have one section regenerated via `source_from` or `AudioRefChunk`. The docs say upload and `source_from` are "only available to enterprise clients" (https://elevenlabs.io/docs/eleven-api/guides/how-to/music/inpainting). Assume we cannot use them unless one small approved request proves otherwise.

**Extending and variations.** No dedicated extend endpoint exists. Two levers do the job:
- **`conditioning_ref`** conditions a new chunk on a range of an earlier song. This is the API form of the app's Audio Reference: roughly a 30 s reference that steers style and palette "without copying the notes" (https://elevenlabs.io/docs/overview/capabilities/music/best-practices).
- **Finetunes** train a custom model on our own files.

Both need a song_id or an upload, so gen_cue.py must start saving `song-id` now. Video-to-music, which takes up to 600 s of video and can return separate music and SFX tracks, exists but gives no key or tempo control. It is not a good fit.

## 3. Consistency between generations

ElevenLabs' best-practices guide says explicit tempo and key ("130 BPM", "in A minor") give control over timing and harmony. It says the model holds them precisely enough to layer one generation with another. It recommends constraining what matters and leaving the rest open, defining loops by exclusion ("no melody, just drums"), and never naming artists, which raises `bad_composition_plan` (https://elevenlabs.io/docs/overview/capabilities/music/best-practices, https://elevenlabs.io/docs/eleven-api/guides/how-to/music/composition-plans).

In practice, the same words in separate prompts give the same key and tempo but a different sound. For a shared palette, use:
1. One fixed style block, word for word, in every cue's first chunk.
2. A fixed seed per mood family.
3. `conditioning_ref` on an approved cue (e.g. 20 s of VIBE-C or OPEN_score_v3) at medium strength.
4. Short tag-like styles rather than sentences.

## 4. Why test C repeats

1. **The globals carry the texture.** "Plucked synth arpeggios and a soft clock tick" and "92 BPM" sit in the global styles, which apply to every section. No section has a negative local style to remove them, so the arpeggio and tick never really leave.
2. **"Restrained, mixed to leave room for a narrator" is global.** It flattens dynamics across the whole cue. Quiet moments should be written per section; the voice clearance is our mix's job.
3. **Sections are off the bar grid.** At 92 BPM a bar is 2.609 s. The sections were 6.4, 9.2, 17.9, 11.0 and 15.5 s, which is 2.5, 3.5, 6.9, 4.2 and 5.9 bars. A change that lands mid-phrase sounds wrong, so the model smooths across it.
4. **Locals describe processes, not states.** "Strings swell in slowly", "thinning to near silence" each ask for a gradual change inside one short section. A section is rendered best as one clear state: what plays, what does not, register, density and level.
5. **One key and mode throughout.** Same tempo and meter in every section, and "D major moving to D Dorian" is barely a colour change.
6. **v1 model**, without v2's per-chunk `context_adherence`.

**Practices for real contrast:**
- Use v2.5 chunks.
- Keep globals to palette and key only.
- Make every chunk a whole number of bars, preferably 4 or 8 (10.43 or 20.87 s at 92 BPM).
- Name each chunk's instruments and absences (positive: "solo sustained organ chord, no rhythm"; negative: "arpeggio, percussion, pulse").
- Give each chunk a level word: "very quiet", "full".
- Change register and density between chunks, not only harmony.
- Set `context_adherence` to low or medium on the chunks meant to turn.
- Allow one written break chunk (3 to 5 s of near silence), and use real tempo changes (half-time) at turns.

Better still, the edit supplies much of the dimension Geoff asks for: stems, drop-outs and cue changes.

## 5. Editing toolkit (ElevenLabs audio only)

**How Foley works now.** `tools/edit/foley_track.py` reads the assembly manifest and computes each section's film start. It then adds each WAV at section start plus a section-local offset into one film-length 48 kHz float buffer. `assemble_film_v3.sh` mixes that buffer with `amix normalize=0` before the two-pass loudnorm.

**Music slots in the same way.** A new `tools/edit/music_track.py` reads `music/cues.json`. Each cue gives:
- the section and section-local `at`
- the file, or stem files
- `src_in` and `src_out`
- the cue's BPM and first-downbeat offset
- fades, gain, and stem mute spans

It writes `_music_<stamp>.wav`, which becomes a third `amix` input next to Foley. Two exceptions: OPENING is skipped because its render already carries the score, and the track is hard-zeroed from COIN-END's start. A `MUSIC=0` switch mirrors `FOLEY=0`.

**Beat-aware cuts.** Bar length is 240/BPM. Snap every in, out and mute point to `downbeat0 + n*bar`. Hard cuts on a downbeat get a 20 to 40 ms equal-power fade. Cue changes at a line gap (from `vo/<P>/lines.json`, where e.g. L39 starts at 6.426 s) get a 1 to 2 bar `acrossfade` (`c1=qsin:c2=qsin`).

To lengthen a cue to the picture, repeat whole bars of its own audio, which is editing. The opener mix already does a chroma-matched crossfade (`tools/edit/mix_opening.py`). librosa is not installed; scipy and numpy are enough for an onset check of the downbeat.

**Ducking.** Do not rely only on a reactive `sidechaincompress`, as `tools/music/preview_vibe.sh` does. Build a gain envelope from the voice itself: the concatenated section audio before Foley is the narration. Take its RMS at 10 ms. Because the whole file is known, use a 150 ms look-ahead attack and a 500 ms release. Set the bed at about -16 dB under speech and let it rise about 6 dB in gaps longer than 1.2 s. Apply it in numpy as volume automation. A gentle EQ dip around 1 to 4 kHz on the bed clears the voice further.

**Layers.** Stem mute spans are gains on separate stem files with 1 to 2 beat fades. Sum the stems, never the stems plus the full mix. Lay the bed out around the Foley moments by reading foley_track.py's `SEGS` list, so the two can never collide.

**Endings and the boundary rule.**
- Write the tail into the plan ("final chord rings out and decays to silence"), which keeps it ElevenLabs audio.
- Otherwise fade on the cue's own decay.
- Cutting, looping ElevenLabs bars, fades, gain, EQ, compression and panning are editing and mixing.
- **Flag for Geoff:** reverb (`aecho`, or `afir` with an impulse response; any IR must itself be an ElevenLabs file), time-stretch and pitch-shift (`rubberband`), and reversing are processing that alters the sound. They are defensible as mixing but should be his call.
- **Not allowed:** ffmpeg sources such as `sine`, `anoisesrc`, `aevalsrc` or `afirsrc`, and numpy tones, noise or synthesized risers. A riser must be generated by ElevenLabs.

## 6. How explainer channels use music

First-hand sources are thin. No Vox editor or Veritasium interview on music turned up.

- **Johnny Harris** splits music into "feeling music" and neutral "thinking music" that lets the viewer focus on information (summary of his video "How I Use Music", https://rosetta.to/u/johnnyharris/how-i-use-music-thoughts-on-the-creative-power-of-music). This matches our C hybrid exactly.
- **Kurzgesagt** commissions a score per video from Epic Mountain "to give it a unique mood" (https://kurzgesagt.org/youtube/).
- **3Blue1Brown's** music is almost all by one composer, Vincent Rubinetti, and released as albums (https://www.3blue1brown.com/faq/). One recurring voice and palette across a body of work is the model for our "one harmonic world".
- **Veritasium**: a Descript analysis notes the music changing as a video moves from historical narrative to science explainer (https://www.descript.com/blog/article/how-to-sound-design-a-youtube-video).
- **Library practice** for narration: use stems to pull the melody back under voice-over or lift a rhythm to hit a cut (https://blog.audionetwork.com/the-edit/knowledge-base/music-for-documentary-filmmakers). Cut on the downbeat, slightly early, or on the next phrase (https://davinciresolve21.com/blog/how-to-make-a-music-edit-sound-intentional). Silence is "critical" (https://blog.frame.io/2017/05/08/edit-with-silence/).

From watching these channels (my observation, not sourced), the music changes at every topic turn, often every 30 to 90 seconds. It drops out before a key line and re-enters on the next idea. It uses short library cues cut to picture rather than continuous score.

For us: short cues of 20 to 60 s in whole bars, a stem split on the cues that need a pulse/bed switch, and frequent planned drop-outs. That gives Geoff his variation without generating more minutes.
