# Astra 6.3 Foley for every motion graphic (film v8): plan and package

15 Dec 2026. Geoff: Astra does simple Foley for every graph, chart, motion graphic and animated render; ElevenLabs keeps paper and handling
(paper slides, highlighter, stamps, pens); nothing over B-roll. Excluded (already Astra or designed): the coins, the Section A crescendo
(the singularity / intelligence explosion, SECTION-A 124.5 to the end; our last segment before it stops at 124.0), the actuator
(SECTION-C 6.5-11.25), the solar panel (P4 76.5-86.6), OPENING and COIN-END.

**No ElevenLabs Foley, no music, nothing from the assembled film's audio is in any reel** (Geoff: "make sure that the clips you send to
Astra don't include the 11 Labs foley"). The picture comes from the film v7 720p (`renders/FILM/Dawn_20261215_1421_720p.mp4`) with its
audio stripped (`-an`); the only audio is the 2-pop beeps plus the narration, taken from each section render in
`renders/FILM/manifest_20261215_1421.txt` and mixed in at -10 dB. Check that those section tracks are narration only: digital silence
(below -70 dBFS) fills 4-10% of every section from SECTION-A to P7, and inside the longest unbroken stretches the quietest moments reach
-54 to -56 dBFS, as in the VO masters (`vo/P2/L47.mp3`, p5 -55 dBFS). A music or effects bed would keep the pauses above about -35 dBFS.
OPENING (score) and COIN-END are not used.

## 1. Astra 6.3: limits and metering (web research, 15 Dec)
"Astra 6.3" is OpenAI's **GPT-6.3 Astra** (released 11 Dec 2026), used in ChatGPT Work / Codex with code execution, as in our earlier runs.

| Question | Finding | Confidence |
|---|---|---|
| Upload size per file | **512 MB** for MP4/WebM video in ChatGPT Work or Codex (OpenAI help centre: 512 MB per file for documents; images 20 MB) | secondary sources agree; OpenAI pages not reachable from this session |
| Length per video | **No published maximum duration**: the cap is the file size. Launch coverage speaks of hour-long videos; the model samples frames and can revisit a few seconds at a higher frame rate | not confirmed officially |
| Formats in | MP4, WebM (video); audio files; zips are unpacked by code in the sandbox (how our earlier runs worked) | secondary |
| Output | The model outputs **text only** (API model page: input text/image/audio, output text). Sound is made by code it writes and runs (numpy/scipy/ffmpeg), so WAV out works as in runs 1-3 | confirmed by the model page (via search summary) and our runs |
| Metering on the first paid tier (Plus) | **Not per second of video and not per generation.** Usage counts in messages / tasks in a rolling **5-hour window**, plus **weekly limits** ("additional weekly limits may apply"); Codex local messages and cloud tasks share the window. Plus gets about 3x the GPT-6.2 Astra allowance; one estimate: **18-150 local messages per 5 h** (was 6-50). Video uploads count toward the file-upload limit (about **80 files per 3 h**), not the message limit. No monthly allowance is published | estimates from third-party write-ups; verify on the Usage page or `/status` in Codex |
| Video cost inside a task | Frames are input tokens: about **400 tokens per 768x432 frame**; at 1 frame/s a 400 s reel is about 160K tokens (context 1.05M, max input 922K). Long videos therefore eat the 5-hour allowance faster | third-party measurement on GPT-6 Astra; not confirmed for 6.3 |
| Go plan | Not listed for GPT-6.3 Astra video/audio or Codex (Plus and up) | secondary |

Could not confirm: OpenAI's own help and model pages (help.openai.com, developers.openai.com, learn.chatgpt.com) and the blogs could not be
fetched from this session (network allowlist); all figures above come from search summaries of them. So the package is designed
conservatively: every zip is far below 512 MB (largest 23.2 MB), reels are 960x540 and at most about 330 s, and each pass is one
self-contained task.

Sources: [OpenAI GPT-6.3 Astra model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra), [ChatGPT: GPT-6.3 Astra](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra), [OpenAI: uploading files](https://help.openai.com/en/articles/8555545-file-uploads-faq), [Codex pricing / limits](https://developers.openai.com/codex/pricing), [SmartScope: MP4/WebM up to 512 MB](https://smartscope.blog/en/blog/gpt-6-3-astra-video-audio-upload-mp4-2026/), [note.com: 3x usage limit, 18-150 messages / 5 h](https://note.com/tothinks/n/nc2c4ad5d154a?hl=en), [Bottle Rocket: limits](https://www.bottlerocketcontent.com/gpt-6-3-astra-video-understanding-review-a-cut-check-continuity-log-footage-mp4-webm-512-mb-prompts-limits/), [apidog: frame tokens](https://apidog.com/blog/gpt-6-3-astra-video-understanding/), [9to5mac: 5-hour limits restored for Plus](https://9to5mac.com/2026/08/25/openai-restores-5-hour-codex-and-work-limits-for-chatgpt-plus-users/), [What is ChatGPT Go](https://help.openai.com/articles/11989085).

## 2. What is sent

| | PART 1 (v7 picture) | PART 2 (v8 graphics, code renders) | B-ROLL AMBIENCE | BURSTS |
|---|---|---|---|---|
| Zips | 1-5 | 6 | 7-9 | 10 |
| Segments | 106 | 4 | 68 | 2 |
| Seconds of picture sent | **1182 s** | 77 s | 709 s | 6.8 s |
| Seconds of reel (with 2-pop and tail) | 1500 s | 89 s | 913 s | 12.8 s |
| Reels | 7 | 1 | 3 | 1 |
| Audio files back (each under 30 MB) | 19 | 1 | 12 | 1 |

Out of 844 spotted events: 537 go to Astra; 108 paper/handling events stay ElevenLabs; 33 text/number landings are silent by design; 115 B-roll rows and 18 graphics laid on footage are not sent; 29 events in the four v8-changed shots are replaced by their new timing (PART 2). Full audit: `events_all.csv`.

How the seconds were kept down: only the seconds around events are cut (0.5 s before each event, 0.6 s after it ends), neighbours closer
than 3 s are merged (a new segment costs 3 s of 2-pop and tail), B-roll and static holds between are dropped, text landings drive no
segment, and every reel is 960x540 H.264 (CRF 27, animation tune; B-roll reels CRF 31 to stay under 25 MB a zip).

### Zips (self-contained: RUN_THIS_PART.txt, MASTER_PROMPT.txt, segments.csv, cues.csv, narration_words.json, reels.json, reels)

| Zip | Size | Reels | Reel seconds | Audio files back |
|---|---|---|---|---|
| `v8_graphics_part1.zip` | 15.8 MB | R01_cubes1, R07_machines1 | 288 | 4 |
| `v8_graphics_part2.zip` | 23.2 MB | R02_minds1, R06_maps1 | 388 | 5 |
| `v8_graphics_part3.zip` | 16.3 MB | R03_charts1 | 327 | 4 |
| `v8_graphics_part4.zip` | 13.0 MB | R04_charts2 | 323 | 4 |
| `v8_graphics_part5.zip` | 10.4 MB | R05_charts3 | 174 | 2 |
| `v8_graphics_part6.zip` | 5.3 MB | R08_v8changes | 89 | 1 |
| `v8_graphics_part7.zip` | 20.0 MB | R09_broll1 | 324 | 4 |
| `v8_graphics_part8.zip` | 19.8 MB | R10_broll2 | 310 | 4 |
| `v8_graphics_part9.zip` | 18.8 MB | R11_broll3 | 278 | 4 |
| `v8_graphics_part10.zip` | 1.9 MB | R12_bursts1 | 13 | 1 |
| `v8_graphics_part11.zip` | 3.7 MB | R13_z11_1 | 91 | 1 |
| `v8_graphics_part12.zip` | 2.0 MB | R14_chapter1 | 51 | 1 |
| `v8_graphics_part13.zip` | 2.7 MB | R15_overlay1 | 30 | 1 |
| `v8_graphics_part14.zip` | 16.2 MB | R16_chapterb1, R17_room1 | 470 | 5 |
| `v8_graphics_part15.zip` | 14.7 MB | R18_room2 | 553 | 5 |
| `v8_graphics_part16.zip` | 13.8 MB | R19_room3 | 472 | 4 |
| `v8_graphics_part17.zip` | 16.8 MB | R20_room4 | 525 | 5 |
| `v8_graphics_part18.zip` | 15.5 MB | R21_room5 | 503 | 5 |
| `v8_graphics_part19.zip` | 1.9 MB | R22_a13_1 | 20 | 1 |

| Reel | World | Segments | Length | File | Return files |
|---|---|---|---|---|---|
| R01_cubes1 | cubes | 8 | 130.2 s | 8.7 MB | `R01_cubes1_part1.wav`, `R01_cubes1_part2.wav` |
| R02_minds1 | minds | 17 | 199.9 s | 14.1 MB | `R02_minds1_part1.wav`, `R02_minds1_part2.wav`, `R02_minds1_part3.wav` |
| R03_charts1 | charts | 19 | 327.3 s | 16.0 MB | `R03_charts1_part1.wav`, `R03_charts1_part2.wav`, `R03_charts1_part3.wav`, `R03_charts1_part4.wav` |
| R04_charts2 | charts | 21 | 323.3 s | 12.6 MB | `R04_charts2_part1.wav`, `R04_charts2_part2.wav`, `R04_charts2_part3.wav`, `R04_charts2_part4.wav` |
| R05_charts3 | charts | 15 | 174.3 s | 10.0 MB | `R05_charts3_part1.wav`, `R05_charts3_part2.wav` |
| R06_maps1 | maps | 11 | 187.7 s | 8.7 MB | `R06_maps1_part1.wav`, `R06_maps1_part2.wav` |
| R07_machines1 | machines | 15 | 157.8 s | 6.7 MB | `R07_machines1_part1.wav`, `R07_machines1_part2.wav` |
| R08_v8changes | mixed | 4 | 89.0 s | 4.8 MB | `R08_v8changes_part1.wav` |
| R09_broll1 | broll | 28 | 324.5 s | 19.5 MB | `R09_broll1_part1.wav`, `R09_broll1_part2.wav`, `R09_broll1_part3.wav`, `R09_broll1_part4.wav` |
| R10_broll2 | broll | 22 | 310.2 s | 19.2 MB | `R10_broll2_part1.wav`, `R10_broll2_part2.wav`, `R10_broll2_part3.wav`, `R10_broll2_part4.wav` |
| R11_broll3 | broll | 18 | 277.9 s | 18.2 MB | `R11_broll3_part1.wav`, `R11_broll3_part2.wav`, `R11_broll3_part3.wav`, `R11_broll3_part4.wav` |
| R12_bursts1 | bursts | 2 | 12.8 s | 1.4 MB | `R12_bursts1_part1.wav` |
| R13_z11_1 | z11_ | 8 | 91.0 s | 3.1 MB | `R13_z11_1_part1.wav` |
| R14_chapter1 | chapter | 6 | 51.2 s | 1.4 MB | `R14_chapter1_part1.wav` |
| R15_overlay1 | overlay | 4 | 30.2 s | 2.1 MB | `R15_overlay1_part1.wav` |
| R16_chapterb1 | chapterb | 1 | 8.2 s | 0.3 MB | `R16_chapterb1_part1.wav` |
| R17_room1 | room | 5 | 461.7 s | 13.2 MB | `R17_room1_part1.wav`, `R17_room1_part2.wav`, `R17_room1_part3.wav`, `R17_room1_part4.wav` |
| R18_room2 | room | 5 | 553.1 s | 13.8 MB | `R18_room2_part1.wav`, `R18_room2_part2.wav`, `R18_room2_part3.wav`, `R18_room2_part4.wav`, `R18_room2_part5.wav` |
| R19_room3 | room | 4 | 472.3 s | 12.9 MB | `R19_room3_part1.wav`, `R19_room3_part2.wav`, `R19_room3_part3.wav`, `R19_room3_part4.wav` |
| R20_room4 | room | 5 | 525.3 s | 15.9 MB | `R20_room4_part1.wav`, `R20_room4_part2.wav`, `R20_room4_part3.wav`, `R20_room4_part4.wav`, `R20_room4_part5.wav` |
| R21_room5 | room | 5 | 502.8 s | 14.6 MB | `R21_room5_part1.wav`, `R21_room5_part2.wav`, `R21_room5_part3.wav`, `R21_room5_part4.wav`, `R21_room5_part5.wav` |
| R22_a13_1 | a13_ | 2 | 20.0 s | 1.0 MB | `R22_a13_1_part1.wav` |

## 3. Usage estimate against the plan (ChatGPT Plus, GPT-6.3 Astra)

- Work: 19 passes (one per zip), **one task each**, plus at most one short follow-up per pass if a file comes back wrong:
  **19-38 messages/tasks in all**. Each pass is a long code-execution task, so plan for **two passes per 5-hour
  window**: about 10 windows (two to three days). The weekly cap is the real limit: if the Usage page shows the weekly
  meter above half after four passes, space the rest over the week. Zip 10 (bursts) is tiny and can share a window with anything.
- Video: 5231 s of reel in all, at most about 400 s per pass (about 130-160K tokens a pass at 1 frame/s).
- Uploads: 19 zips (largest 23.2 MB, all under 25 MB; 512 MB allowed). Return: 61 WAVs of at most 27.4 MB
  (24-bit; 95 s at 48 kHz stereo), about 1506 MB in all, each under Claude Code's 30 MB upload limit.
- Metering per second of video or per generation, and a monthly allowance, could not be confirmed and do not appear to exist for
  ChatGPT plans (usage is message/task based).

## 4. How to run it
1. For each zip, in order 1 to 19: a new Astra 6.3 session (Codex or Work, code execution, high reasoning). Attach the zip and send:
   "Unzip the attached file and follow MASTER_PROMPT.txt inside it exactly, for the reels named in RUN_THIS_PART.txt; the files it
   names are in the same folder." Download the WAVs it returns (names in RUN_THIS_PART.txt) into one folder, e.g.
   `review/astra/v8_graphics_in/`.
2. Place them on the film (any manifest; section-relative):
   `python3 -I tools/edit/astra_graphics_track.py review/astra/v8_graphics_in renders/FILM/manifest_<v8>.txt sfx/foley_v8/astra_graphics.wav --batch PART1,PART2,BURSTS,Z11,Z12,Z13,Z12B,Z19 --shift review/v8/p7_vo_shift.json`
   `python3 -I tools/edit/astra_graphics_track.py review/astra/v8_graphics_in renders/FILM/manifest_<v8>.txt sfx/foley_v8/astra_room.wav --batch ROOM --shift review/v8/p7_vo_shift.json`
   `python3 -I tools/edit/astra_graphics_track.py review/astra/v8_graphics_in renders/FILM/manifest_<v8>.txt sfx/foley_v8/astra_broll.wav --batch BROLL --shift review/v8/p7_vo_shift.json`
   It cuts each segment out of its part file by `segments.csv`, keeps up to 0.5 s of ring-out (never into the next segment or an
   excluded window), puts it at section start + section_in_s, and writes a placement log (`.csv`) with peak levels and checks (beep or
   bleed in a 2-pop lead, short files, missing parts). `--shift JSON` moves a section whose internal timing changed.
3. PART 2, B-ROLL and BURSTS are already built from the current (v8) code: the changed shots were rendered with Remotion at 960x540
   (`spans/`, `<SECTION>_<first frame>.mp4`) and the reel builder uses a span whenever one covers a segment. To rebuild after a code change:
   re-render the span (same file name), then `build part2|broll|bursts` and `zip part2|broll|bursts`.
4. Picture offsets: 10 PART 1 segments show the film one frame late in their reel (the builder's seek dropped the first frame; fixed for
   every later build). `picture_offsets_PART1.csv` records them and the placement script shifts those segments one frame later, so sound
   synced to the reel lands on the film frame. The PART 2, B-roll and burst reels were built after the fix and measured at 0.

## 5. Files
- `MASTER_PROMPT.txt`: one file covering both parts (PART 2 marked "sent separately"): global rules, the minds' one sound identity, the
  exclusions, delivery rules (one 48 kHz stereo WAV per reel part, under 30 MB, 16-bit if needed, named in order), and per segment:
  message, sound, narration, speech gaps and every cue in frames.
- `segments.csv` (placement table, like coin_segments.csv / mech_segments.csv): segment, batch, picture, reel, part file and its reel
  start, section in/out, film in/out (v7), frames, reel pop/start/end. `cues.csv`: every event (frame, segment s, reel s), who voices it.
- `shots.csv`: the inventory (narration, message, sound per segment). `events_all.csv`: every spotted event and its class.
- `narration_words.json`: word timings per segment (faster-whisper on the section renders' narration).
- Tools: `tools/edit/astra_graphics_reels.py` (plan / words / build / zip), `tools/edit/astra_graphics_prompt.py` (prompt + inventory),
  `tools/edit/astra_graphics_track.py` (placement).

## 6. B-roll ambience and the payoff bursts (added 15 Dec)
- B-ROLL AMBIENCE (zips 7-9): every real-footage shot in the spotting (plus the cold open's office, control room and flame-cutting shots
  before its Foley segment at 23.6 s) gets quiet documentary sound: a bed for the place, synced spots on clear real-time action,
  very faint or silent for slowed, archival, generated and still shots (Astra states its call per shot). Beds -40 to -34 dBFS, spots
  at most -26 dBFS peak, 1-4 kHz carved under words: always below the graphics Foley. No music-like tones, no intelligible voices.
  v8 pictures (rendered from the code): OPENING office (6B), P3B L79 (1931 lab photos, then the EEG clip), P5 care (neonatal unit),
  P2B L59 (preschool, cut 2 frames before "because" to the trail crew photo, then Juneau), P7 L147 (1bD, crowd_84973).
  Excluded: the crescendo, the coins, the actuator/panel Foley, the cold open from 23.6, both bursts, the close from 235.667, COIN-END.
- BURSTS (zip 10 after the three B-roll zips): B2 catastrophe burst (P2A, 6 ticks at 97.958, 98.375, 98.833, 99.208, 99.500, 99.833: every
  change of picture measured on the render, none on the cut in at 97.417 and none on the hand-off at 100.458; gains rising 0.22 to 0.72)
  and B3 reversed burst (P7, 23 ticks from 236.167 to 238.375, none on the iris; gains falling 0.72 to 0.22; nothing at or after 238.625).
  The reference tick `sfx/burst_tick_v1.mp3` is in the zip; Astra matches its identity, each tick slightly different. The plan listed
  7 B2 ticks (with one on the cut in); this package follows the later rule "no tick on the first frame". When the burst WAV comes back,
  mute the light pass's air_whoosh_soft at P7 235.67.

## 6b. Zips 11-13 and the P7 re-recording (15 Dec, later)
- Zip 11 (R13): the NIF target bay and the tokamak plasma as Foley features; the v8 changes after zips 1-10 (P4 sodium cell and yard,
  reversed helicopter, P6 crusher and dust, P4 Bet and WhKg re-cuts after their moves were eased, the P7 sun-lens re-fit). Inside its
  windows it REPLACES all earlier sound (astra_graphics_track.py mutes the other segments there, 20 ms fades).
- Zip 12 (R14): chapter identity for the six Part cards. Zip 13 (R15): graphics over footage, and the P5 rush-hour street no pass covered.
  Both ADD to the earlier passes. The full sound-coverage inventory and the proposals are in review/astra/INVENTORY_v8.md.
- P7 was re-recorded (L137): the v8 picture runs +2.291667 s after P7 78.673. Every table here stays on the v7 clock; place ALL audio
  (returned or not) with `--shift review/v8/p7_vo_shift.json`. Zip 11's P7 span was rendered from the shifted code and is cut with
  that shift, so it lines up the same way.
- Zips 1-10 are frozen as sent (`frozen_zip1_10/`): `plan` keeps their rows and only adds new batches (the light-pass spotting has since
  moved to the v8 P7 clock). Spans for zips 11-13 are in `spans/z11`, `spans/z12`, `spans/z13`.
- Placement: `--batch PART1,PART2,BURSTS,Z11,Z12,Z13` for the graphics and features stem, `--batch BROLL` for the beds.

## 6c. Zips 14-18: room tone (and the Part One card)
- ROOM (reels R17-R21, 24 segments, 2443 s): a faint, continuous room presence under every code-built scene, whole sections minus the
  exclusions (crescendo from 124.0, coins, actuator, solar panel, cold open, both bursts, the dawn close, COIN-END). Zones per segment:
  FOOTAGE (a B-roll bed plays: the room tone cross-fades out and back in at the cuts), PAPER/HUMAN (warm), MACHINE (cool), GRAPHICS (by
  the picture). About -50 to -46 dBFS RMS, speech band carved. Astra renders each section as one continuous signal and slices it at the
  segment boundaries (seamless joins; placement skips the head de-click for ROOM). Returns are 16-bit, parts of at most 150 s (28.8 MB).
- Picture: the v7 film at 480x270. A full code render of every section did not fit on the disk (it stopped at 100 %); room tone needs no
  frame sync, and the v7 picture runs on the same v7 clock as every table (P7 is placed with the same --shift as everything else). The cut
  zones include the v8 changes (zips 11 and 13).
- Reel R16 (in zip 14): the Part One card ("The Two Crossovers", OPENING 44.5-48.9), which R14 did not include; with
  R14_reference_card_P2A.wav so it matches the other six.
- Placement: a third stem, `--batch ROOM` (and `--shift review/v8/p7_vo_shift.json`); R16 goes with the graphics stem (`Z12B`).

## 6d. Zip 19: SECTION-A 95.0-108.96 rebuilt
- Reel R22: the new typeset report page (paper stays ElevenLabs: no Astra sound), the A13 chart rebuilt (line, two staff bars, the cool
  "about 43,000 agents" bar with the scale zoom-out) and the campus clip trimmed at its head (B-roll bed re-cut). Rendered from the code
  (spans/z19); SECTION-A length unchanged. Z19 REPLACES earlier sound in its windows (the old R03-03 and the campus part of R09-03), like
  Z11; room tone (ROOM) is never muted by these re-cuts, it is the floor. Return: R22_a13_1_part1.wav.

## 7. Notes and open points
- PART 2 (zip 6, rendered from the current code): SECTION-B 0-26.4 (L19 AI Futures chart, v8b: no people line or crossover, the y axis comes with the machine
  line on "within"), SECTION-C 41.9-45.6 (C7a cost share, the humanoid now turns), SECTION-C 84.3-102.3 (C11 odds strip: 4 more rows,
  Hinton, Bengio, Christiano, Kokotajlo, on "among the most optimistic", a flipping Blender coin on every row), P3B 177.5-206.4 (L83 firsts gallery, new camera timing).
  Their cue times come from the `RulerSet.tsx` (v8b), `CostShare.tsx`, `OddsStrip.tsx` and `Firsts.tsx` cues with the word timings,
  measured on those renders.
- PART 1 assumes the rest of v8 keeps v7 timing (credits and paper-readability fixes do not move the graphics). If a section is
  re-timed, re-plan it, or shift its placement with `--shift`.
- Cue times come from the light-pass spotting (code timing and frame checks), so Astra is told to sync to the picture within +-12
  frames. A few spotting rows sat inside footage; those were trimmed clear of the footage or dropped (grind ladder over the crusher
  clip, the battery cages over the feedlot clip).
- The superintelligences (MINDS / node-graph style) share one sound identity defined once in the master prompt (struck/bowed glass,
  home chord D-A-E-F#, one voice per mind, chorus then grain cloud as the count grows, at most +3 dB per tenfold count); 14 segments
  carry a MINDS line with the on-screen count over time. Minds that merely sit on screen are silent (no beds).
- The light-pass sounds of the paper beats stay; the light ElevenLabs pass still has its own graph sounds too: when the Astra stem
  comes back, mute the light-pass rows that `events_all.csv` marks `astra` so the two do not double up.

## 8. Inventory (every segment, all passes)
Film times are v7 (manifest 20261215_1421). Full narration, message and sound per segment: `shots.csv` and `MASTER_PROMPT.txt`.

| Segment | Part | Section | Section s | Film (v7) | Length | Events (Astra/silent) | What it communicates |
|---|---|---|---|---|---|---|---|
| R09-01 | L | OPENING | 10.25-13.12 | 00:10:06 | 2.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R09-02 | L | OPENING | 12.62-20.67 | 00:12:15 | 8.0 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R16-01 | B | OPENING | 43.75-48.92 | 00:43:18 | 5.2 s | 2/2 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R09-03 | L | SECTION-A | 0.00-5.83 | 00:48:23 | 5.8 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R17-01 | M | SECTION-A | 0.00-124.00 | 00:48:23 | 124.0 s | 11/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R01-01 | 1 | SECTION-A | 5.58-29.04 | 00:54:13 | 23.5 s | 9/0 | All the world's work as a physical quantity: each cube is a trillion hours; the row grows from 1800 to today's nearly eight. |
| R01-02 | 1 | SECTION-A | 33.54-39.75 | 01:22:12 | 6.2 s | 3/0 | Work splits into thinking (a quarter, gold) and physical (three quarters). |
| R02-01 | 1 | SECTION-A | 45.79-48.08 | 01:34:18 | 2.3 s | 1/0 | 'Machines will overtake people at thinking': the physical group dims. |
| R03-01 | 1 | SECTION-A | 62.83-71.83 | 01:51:19 | 9.0 s | 4/0 | METR time horizons: AI task length has grown from minutes to more than two working days, and the curve points to weeks. |
| R03-02 | 1 | SECTION-A | 79.38-82.75 | 02:08:08 | 3.4 s | 3/0 | Anthropic's models improving about twice as fast. |
| R03-03 | 1 | SECTION-A | 94.79-100.50 | 02:23:18 | 5.7 s | 3/0 | AI now leads about a quarter of Anthropic's research work. |
| R22-01 | 9 | SECTION-A | 95.00-105.67 | 02:23:23 | 10.7 s | 4/2 | AI now does a large share of Anthropic's own research work: the evidence on paper, then the chart: Claude's share climbs, the staff grow a little, and about 43,000 agents dwarf them. |
| R09-04 | L | SECTION-A | 103.88-111.38 | 02:32:20 | 7.5 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R22-02 | 9 | SECTION-A | 105.67-108.96 | 02:34:15 | 3.3 s | 1/0 | AI research happens in data centres like this one. |
| R03-04 | 1 | SECTION-A | 111.12-124.00 | 02:40:02 | 12.9 s | 8/0 | An AI researcher works ten times faster and never stops: about 40 working weeks per week; then copies spread. |
| R08-01 | 2 | SECTION-B | 0.00-26.42 | 03:35:20 | 26.4 s | 11/6 | L19 is about AI timing only: the 2027 premise (an AI as good as the best researchers), the simulation's machine thinking work taking off and superintelligence in late 2028, and the AI Futures Project's newest forecasts lining up with them; if it slips, it all happens later. (No people line and no crossover here: that comes later in the film.) |
| R17-02 | M | SECTION-B | 0.00-128.12 | 03:35:20 | 128.1 s | 7/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R03-05 | 1 | SECTION-B | 26.46-39.12 | 04:02:07 | 12.7 s | 6/0 | 10,000 simulated runs to 2040; the typical one is picked out and becomes the SIMULATION tag. |
| R09-05 | L | SECTION-B | 40.83-45.50 | 04:16:16 | 4.7 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R01-03 | 1 | SECTION-B | 45.25-80.79 | 04:21:02 | 35.5 s | 20/1 | The country of geniuses: halls of machines, models growing each generation, then the machines' work as cubes overtaking all human thinking work, and the leap to 2040. |
| R02-02 | 1 | SECTION-B | 98.04-104.04 | 05:13:21 | 6.0 s | 2/0 | The machines' carpet becomes a network; their cohort grows. |
| R02-03 | 1 | SECTION-B | 107.62-124.21 | 05:23:11 | 16.6 s | 8/0 | Why an hour of AI work is worth more: no training, every copy starts with everything, millions work on one problem. |
| R09-06 | L | SECTION-C | 0.00-6.50 | 05:43:23 | 6.5 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R17-03 | M | SECTION-C | 0.00-6.50 | 05:43:23 | 6.5 s | 1/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R17-04 | M | SECTION-C | 11.25-102.29 | 05:55:05 | 91.0 s | 9/2 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R09-07 | L | SECTION-C | 15.29-16.12 | 05:59:06 | 0.8 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-01 | 1 | SECTION-C | 15.88-25.96 | 05:59:20 | 10.1 s | 5/1 | Five million robot arms already work on production lines; humanoids are the newest arrivals (60,000 in 2026). |
| R09-08 | L | SECTION-C | 29.04-42.17 | 06:13:00 | 13.1 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R08-02 | 2 | SECTION-C | 41.92-45.58 | 06:25:21 | 3.7 s | 4/2 | 'The joints alone make up roughly half of what a humanoid costs': the joints are the expensive, machined part. |
| R03-06 | 1 | SECTION-C | 45.92-75.00 | 06:29:21 | 29.1 s | 11/1 | Robots building robot factories: the fleet grows with itself (30 million by 2035, 1.5 billion by 2040); two crossovers about 12 years apart. |
| R09-09 | L | SECTION-C | 77.96-84.58 | 07:01:22 | 6.6 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R08-04 | 2 | SECTION-C | 84.33-102.29 | 07:08:07 | 18.0 s | 9/3 | Nobody can calculate the odds; even the most optimistic lab leaders say 1 in 10 to 1 in 4, and others who have given a number put it far higher (up to 70%); we would not accept that for a bridge or an airliner; the odds are not fixed yet. |
| R14-01 | 2 | P2A | 0.00-6.50 | 07:34:16 | 6.5 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R17-05 | M | P2A | 0.00-97.00 | 07:34:16 | 97.0 s | 7/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R02-04 | 1 | P2A | 7.75-37.54 | 07:42:10 | 29.8 s | 12/1 | The takeoff: each model trains the next; the old model hands over data, tasks, grades and safety tests; a drift slips in and is inherited. |
| R03-07 | 1 | P2A | 42.38-47.00 | 08:17:01 | 4.6 s | 2/0 | Alignment that is visible from outside: the drift vanishes, the goal line lifts onto the intent. |
| R02-05 | 1 | P2A | 50.29-68.08 | 08:24:23 | 17.8 s | 6/2 | Whose 'good'? A crowd of differing goals; a private company; a system that behaves only while tested. |
| R03-08 | 1 | P2A | 73.67-85.21 | 08:48:08 | 11.5 s | 7/3 | Evidence of hidden behaviour: 100 tries per row ending on 59 and 17; a model weakening its successor's safety; a piece slipping past the checks. |
| R12-01 | S | P2A | 97.08-100.71 | 09:11:18 | 3.6 s | 6/2 | The circle burst: the worst outcomes flash past ("Some of these paths end in catastrophe."), the cuts quickening into the hand-off to the Earth. |
| R06-01 | 1 | P2A | 100.08-107.79 | 09:14:18 | 7.7 s | 4/0 | A system takes control 'for our own good': data centres, then a cool lattice closes over the Earth. |
| R18-01 | M | P2A | 100.75-226.58 | 09:15:10 | 125.8 s | 14/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R09-10 | L | P2A | 107.62-112.42 | 09:22:07 | 4.8 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R02-06 | 1 | P2A | 112.17-117.50 | 09:26:20 | 5.3 s | 3/2 | Racing loses control in nearly half the runs: 10,000 runs race out, the lost ones go dark. |
| R02-07 | 1 | P2A | 128.38-137.50 | 09:43:01 | 9.1 s | 5/2 | A lattice attack on encryption: the toy lattice, Gaussian sampling, the short vector; the browser panel. |
| R09-11 | L | P2A | 138.67-141.83 | 09:53:08 | 3.2 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R03-09 | 1 | P2A | 165.83-208.50 | 10:20:12 | 42.7 s | 23/2 | Dual use: the same AI designs drugs or pathogens, medicine or mirror life, patches or exploits; military, surveillance and persuasion at machine speed. |
| R09-12 | L | P2A | 209.75-219.96 | 11:04:10 | 10.2 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R02-08 | 1 | P2A | 219.71-226.33 | 11:14:09 | 6.6 s | 4/0 | Handing control to a superintelligence: the rival's link, our decision window collapsing, the seats flipping, control ends. |
| R02-09 | 1 | P2B | 0.00-11.12 | 11:21:06 | 11.1 s | 5/0 | The encryption episode as a template: one dangerous branch is clamped, the wall upgraded, the rest of AI keeps growing. |
| R18-02 | M | P2B | 0.00-101.54 | 11:21:06 | 101.5 s | 11/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R09-13 | L | P2B | 10.88-23.96 | 11:32:03 | 13.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R02-10 | 1 | P2B | 23.71-32.50 | 11:44:23 | 8.8 s | 5/4 | Rules that trigger pauses automatically: encryption and biology are clamped by themselves; everything slows when safety isn't ready. |
| R03-10 | 1 | P2B | 36.08-60.50 | 11:57:08 | 24.4 s | 9/0 | Waiting costs little but buys a lot: freezing compute delays takeoff ~3 months; waiting before each new model delays it ~8. |
| R07-02 | 1 | P2B | 73.00-75.62 | 12:34:06 | 2.6 s | 1/0 | The international half rests on chips. |
| R03-11 | 1 | P2B | 82.25-92.08 | 12:43:12 | 9.8 s | 5/1 | Chips that prove where they are and what they run, like a passport; hidden clusters become visible. |
| R07-03 | 1 | P2B | 95.21-111.17 | 12:56:11 | 16.0 s | 6/1 | Treaties can rest on evidence: monitoring stations, data watched leaving a data centre, jointly built sensors for power and heat. |
| R18-03 | M | P2B | 101.54-203.12 | 13:02:19 | 101.6 s | 8/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R03-12 | 1 | P2B | 117.96-143.42 | 13:19:05 | 25.5 s | 8/4 | Outside evaluators test each new model; proofs of passing without revealing it; ~60 days before a model builds the next. |
| R09-14 | L | P2B | 147.75-167.96 | 13:49:00 | 20.2 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R06-02 | 1 | P2B | 167.71-182.75 | 14:08:23 | 15.0 s | 5/0 | The Pact: access in exchange for verification, China included. |
| R03-13 | 1 | P2B | 194.00-205.21 | 14:35:06 | 11.2 s | 4/0 | Cooperation: a reporting channel between Washington and Beijing; shared compute for climate; almost none of this exists yet. |
| R18-04 | M | P2B | 203.12-304.67 | 14:44:09 | 101.5 s | 12/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R02-11 | 1 | P2B | 212.79-214.25 | 14:54:01 | 1.5 s | 1/0 | The domestic leaf's ember rule glows. |
| R09-15 | L | P2B | 214.00-230.25 | 14:55:06 | 16.2 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R03-14 | 1 | P2B | 230.00-237.67 | 15:11:06 | 7.7 s | 3/0 | Shares must be fixed while people still have leverage: before 2030. |
| R03-15 | 1 | P2B | 243.12-256.79 | 15:24:09 | 13.7 s | 5/1 | An AI dividend fund: levies in, payments out, stepping up automatically as work changes. |
| R09-16 | L | P2B | 263.21-273.46 | 15:44:11 | 10.2 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R03-16 | 1 | P2B | 273.21-278.08 | 15:54:11 | 4.9 s | 3/0 | Alaska's dividend: a yearly share of oil wealth through booms and busts. |
| R01-04 | 1 | P2B | 281.08-284.88 | 16:02:08 | 3.8 s | 2/0 | A fund far larger than Alaska's: one square is the whole Alaska fund, then ~636 squares count out. |
| R06-03 | 1 | P2B | 296.21-299.83 | 16:17:11 | 3.6 s | 1/0 | First light over the Pacific (into the coin). |
| R14-02 | 2 | P3A | 0.00-6.50 | 16:33:16 | 6.5 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R18-05 | M | P3A | 0.00-107.58 | 16:33:16 | 107.6 s | 8/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R01-05 | 1 | P3A | 8.29-12.88 | 16:41:23 | 4.6 s | 3/0 | By 2030 machines do far more thinking work than all people: 200 cool machine cubes vs the people's two warm cubes. |
| R09-17 | L | P3A | 13.00-16.79 | 16:46:16 | 3.8 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R03-17 | 1 | P3A | 16.54-20.50 | 16:50:05 | 4.0 s | 1/0 | Mathematics, where a proof can be checked: the Riemann strand from 1859 to today. |
| R02-12 | 1 | P3A | 32.83-38.88 | 17:06:12 | 6.0 s | 3/1 | A centuries-old problem falls: a pulse runs the Riemann strand; the proof is 17 million lines of code. |
| R03-18 | 1 | P3A | 43.75-62.00 | 17:17:10 | 18.2 s | 7/1 | A proof checked in a day, rewritten in 76,000 lines; Binder's 300 open problems. |
| R03-19 | 1 | P3A | 65.79-85.25 | 17:39:11 | 19.5 s | 8/1 | Since May 2026 almost a third of the problems have fallen, 32 of the top 100: 12,000-35,000 researcher-years in six months. |
| R09-18 | L | P3A | 87.92-96.42 | 18:01:14 | 8.5 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-01 | 1 | P3A | 96.17-104.79 | 18:09:20 | 8.6 s | 4/0 | Materials designed backwards: specify the property, the AI finds the structure. |
| R09-19 | L | P3A | 105.04-130.62 | 18:18:17 | 25.6 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R19-01 | M | P3A | 107.58-215.21 | 18:21:06 | 107.6 s | 12/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R07-04 | 1 | P3A | 130.38-133.33 | 18:44:01 | 3.0 s | 1/0 | AI-designed catalysts. |
| R02-13 | 1 | P3A | 136.50-139.21 | 18:50:04 | 2.7 s | 1/0 | AI-designed catalysts replace platinum. |
| R07-05 | 1 | P3A | 144.38-159.96 | 18:58:01 | 15.6 s | 7/2 | A predictive virtual cell shows what a drug will do; most mid-stage trials fail today. |
| R04-02 | 1 | P3A | 163.92-172.46 | 19:17:14 | 8.5 s | 3/1 | A virtual cell catches most failures before patients are dosed: success rises to about 45%. |
| R04-03 | 1 | P3A | 178.04-179.83 | 19:31:17 | 1.8 s | 1/0 | Some failures only show in a whole body. |
| R04-04 | 1 | P3A | 187.88-201.04 | 19:41:13 | 13.2 s | 5/0 | Every approved drug carries the cost of the failures; the brain gets a cell map. |
| R09-20 | L | P3A | 204.12-214.29 | 19:57:19 | 10.2 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R09-21 | L | P3B | 0.00-15.83 | 20:08:21 | 15.8 s | 2/1 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R19-02 | M | P3B | 0.00-138.08 | 20:08:21 | 138.1 s | 19/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R15-01 | 3 | P3B | 13.00-17.42 | 20:21:21 | 4.4 s | 3/3 | Information arriving over real footage: the graphic is the message, the footage is the place. |
| R09-22 | L | P3B | 18.25-20.33 | 20:27:03 | 2.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-05 | 1 | P3B | 20.08-44.50 | 20:28:23 | 24.4 s | 11/0 | Pushing malaria back region by region with AI-run sterile-insect releases; gene drives only with designs that limit or reverse themselves. |
| R09-23 | L | P3B | 45.54-48.33 | 20:54:10 | 2.8 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R01-06 | 1 | P3B | 48.08-59.29 | 20:56:23 | 11.2 s | 6/0 | Medicine gets faster: TB cured in 1-2 months instead of 4-6; a flu vaccine; new antibiotic classes. |
| R09-24 | L | P3B | 60.54-72.62 | 21:09:10 | 12.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-06 | 1 | P3B | 72.38-79.79 | 21:21:06 | 7.4 s | 3/1 | Telehealth: anyone with a phone gets a team of specialists. |
| R04-07 | 1 | P3B | 83.00-86.29 | 21:31:21 | 3.3 s | 2/0 | Specialists that remember every detail find early kidney decline. |
| R09-25 | L | P3B | 86.42-91.92 | 21:35:07 | 5.5 s | 1/2 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R15-02 | 3 | P3B | 86.50-89.29 | 21:35:09 | 2.8 s | 2/0 | Information arriving over real footage: the graphic is the message, the footage is the place. |
| R04-08 | 1 | P3B | 91.67-106.96 | 21:40:13 | 15.3 s | 13/0 | Continuous sensing flags trouble months early; sewage and airport sensors catch a new virus in days. |
| R09-26 | L | P3B | 109.92-115.04 | 21:58:19 | 5.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R09-27 | L | P3B | 115.17-122.29 | 22:04:01 | 7.1 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R09-28 | L | P3B | 121.79-129.71 | 22:10:16 | 7.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-09 | 1 | P3B | 129.46-137.33 | 22:18:08 | 7.9 s | 5/1 | Endometriosis takes seven to ten years to diagnose; an AI that takes symptoms seriously makes it one year. |
| R19-03 | M | P3B | 138.08-276.21 | 22:26:23 | 138.1 s | 5/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R04-10 | 1 | P3B | 141.21-155.67 | 22:30:02 | 14.5 s | 7/0 | Cervical cancer: 350,000 deaths a year, nearly all in poorer countries, falling steeply with vaccination, screening and treatment. |
| R10-01 | L | P3B | 155.62-168.12 | 22:44:12 | 12.5 s | 2/1 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-11 | 1 | P3B | 167.88-177.50 | 22:56:18 | 9.6 s | 4/0 | Blood pressure under control for 1 in 5 today, 1 in 2 by the mid-2030s. |
| R08-03 | 2 | P3B | 177.50-206.42 | 23:06:09 | 28.9 s | 6/2 | A string of medical firsts, each dated, read one after another along a rail of years (expert forecasts). |
| R04-12 | 1 | P3B | 207.04-228.50 | 23:35:22 | 21.5 s | 8/1 | 37 million deaths averted; 5.5 million a year by 2040; life expectancy three to four years higher. |
| R10-02 | L | P3B | 235.83-248.96 | 24:04:17 | 13.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-13 | 1 | P3B | 248.71-274.38 | 24:17:14 | 25.7 s | 15/0 | Ageing slowed: mice's remaining life doubled; eye trials, whole-body rejuvenation; +15 years. |
| R14-03 | 2 | P4 | 0.00-5.00 | 24:53:17 | 5.0 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R19-04 | M | P4 | 0.00-76.50 | 24:53:17 | 76.5 s | 6/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R10-03 | L | P4 | 4.75-9.83 | 24:58:11 | 5.1 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-14 | 1 | P4 | 9.58-18.62 | 25:03:07 | 9.0 s | 5/0 | Chips are built faster than power plants: data centres today draw under 0.1 TW, 1-2% of electricity. |
| R06-04 | 1 | P4 | 22.00-39.12 | 25:15:17 | 17.1 s | 8/0 | Scale of electricity: a terawatt is China's whole power system; by 2040 the world uses about 17 TW, a quarter for AI. |
| R10-04 | L | P4 | 39.83-51.54 | 25:33:13 | 11.7 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-15 | 1 | P4 | 52.54-70.17 | 25:46:06 | 17.6 s | 5/0 | The bet: the race's gas plants pay off only if the clean build-out is fast and large; otherwise the carbon stays. |
| R13-06 | 1 | P4 | 52.54-70.17 | 25:46:06 | 17.6 s | 5/0 | The bet: the race's gas plants pay off only if the clean build-out is fast and large; otherwise the carbon stays. |
| R10-05 | L | P4 | 71.33-76.50 | 26:05:01 | 5.2 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-16 | 1 | P4 | 86.58-98.00 | 26:20:07 | 11.4 s | 4/1 | Solar passed 3 TW, tripling in four years, yet under a tenth of electricity. |
| R20-01 | M | P4 | 86.58-182.46 | 26:20:07 | 95.9 s | 13/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R10-06 | L | P4 | 99.46-112.33 | 26:33:04 | 12.9 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R02-14 | 1 | P4 | 112.08-119.50 | 26:45:19 | 7.4 s | 3/0 | AI balancing the grid hour by hour against weather and demand. |
| R10-07 | L | P4 | 119.92-126.62 | 26:53:15 | 6.7 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R13-03 | 1 | P4 | 120.17-126.38 | 26:53:21 | 6.2 s | 2/0 | Batteries: the sodium-ion cell, then storage at grid scale. |
| R04-17 | 1 | P4 | 127.25-131.12 | 27:00:23 | 3.9 s | 3/0 | Batteries hold twice the energy by the mid-2030s. |
| R13-07 | 1 | P4 | 127.25-131.12 | 27:00:23 | 3.9 s | 3/0 | Batteries hold twice the energy by the mid-2030s. |
| R10-08 | L | P4 | 131.42-136.96 | 27:05:03 | 5.5 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R06-05 | 1 | P4 | 140.92-166.33 | 27:14:15 | 25.4 s | 8/2 | Sun and people are far apart: 80 million km of new lines, as much as today's whole grid; a line takes a decade to approve; AI routes it. |
| R10-09 | L | P4 | 169.71-182.75 | 27:43:10 | 13.0 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R13-04 | 1 | P4 | 180.62-182.50 | 27:54:08 | 1.9 s | 1/0 | Lines strung by pilotless helicopters (generated clip, played reversed). |
| R20-02 | M | P4 | 182.46-278.33 | 27:56:04 | 95.9 s | 14/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R06-06 | 1 | P4 | 182.50-188.92 | 27:56:05 | 6.4 s | 2/0 | Continental supergrids. |
| R10-10 | L | P4 | 189.17-197.08 | 28:02:21 | 7.9 s | 1/1 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R15-03 | 3 | P4 | 191.71-193.58 | 28:05:10 | 1.9 s | 1/0 | Information arriving over real footage: the graphic is the message, the footage is the place. |
| R07-06 | 1 | P4 | 197.12-212.62 | 28:10:20 | 15.5 s | 7/0 | Chips designed by AI, stacked in 3D with coolant; light replaces copper. |
| R07-07 | 1 | P4 | 216.29-222.88 | 28:30:00 | 6.6 s | 2/0 | Optical arithmetic; computing that fits by 2040. |
| R07-08 | 1 | P4 | 227.71-233.88 | 28:41:10 | 6.2 s | 2/0 | Reversible computing recovers the energy today's chips throw away. |
| R10-11 | L | P4 | 236.62-245.83 | 28:50:08 | 9.2 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R13-01 | 1 | P4 | 236.88-240.67 | 28:50:14 | 3.8 s | 1/0 | Fusion is the longer-term prize: the scale and seriousness of real fusion infrastructure. |
| R13-02 | 1 | P4 | 245.58-252.00 | 28:59:07 | 6.4 s | 3/3 | Holding a plasma many times hotter than the Sun's core: real fusion plasma, seen from inside the machine. |
| R04-18 | 1 | P4 | 252.71-270.04 | 29:06:10 | 17.3 s | 7/0 | Superintelligence steers the plasma and designs magnets, materials and controls; a reactor passes 10x gain. |
| R10-12 | L | P4 | 269.79-278.33 | 29:23:12 | 8.5 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R14-04 | 2 | P5 | 0.00-5.00 | 29:32:01 | 5.0 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R20-03 | M | P5 | 0.00-106.21 | 29:32:01 | 106.2 s | 15/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R10-13 | L | P5 | 4.96-14.67 | 29:37:00 | 9.7 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-19 | 1 | P5 | 15.96-25.08 | 29:48:00 | 9.1 s | 4/4 | Design takes an afternoon; permits take five years. |
| R10-14 | L | P5 | 24.88-30.75 | 29:56:22 | 5.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-09 | 1 | P5 | 30.50-35.29 | 30:02:13 | 4.8 s | 5/0 | Zones where rules are settled in advance, approvals take weeks, and power comes with the zone. |
| R10-15 | L | P5 | 36.42-51.25 | 30:08:11 | 14.8 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R01-07 | 1 | P5 | 51.67-67.79 | 30:23:17 | 16.1 s | 8/1 | Machines building machines: the robot-built halls multiply year by year on the plot of people's work; humanoid production goes from a robot every 32 s to 15 a second. |
| R10-16 | L | P5 | 69.08-80.50 | 30:41:03 | 11.4 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R15-04 | 3 | P5 | 80.25-89.33 | 30:52:07 | 9.1 s | 3/0 | Information arriving over real footage: the graphic is the message, the footage is the place. |
| R10-17 | L | P5 | 89.08-101.54 | 31:01:03 | 12.5 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R10-18 | L | P5 | 101.00-110.00 | 31:13:01 | 9.0 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R20-04 | M | P5 | 106.21-212.38 | 31:18:06 | 106.2 s | 10/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R10-19 | L | P5 | 109.50-125.08 | 31:21:13 | 15.6 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-10 | 1 | P5 | 124.83-136.17 | 31:36:21 | 11.3 s | 4/0 | Molten-oxide steelmaking: electricity through molten ore gives off oxygen; it scales to industry. |
| R10-20 | L | P5 | 136.33-140.33 | 31:48:09 | 4.0 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R04-20 | 1 | P5 | 140.08-149.62 | 31:52:03 | 9.5 s | 3/0 | Steel and cement: every plant on the map; by 2040 more than a third run clean. |
| R10-21 | L | P5 | 154.29-173.17 | 32:06:08 | 18.9 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-11 | 1 | P5 | 175.33-180.92 | 32:27:09 | 5.6 s | 2/0 | Desalination today: under 40 cents at the best plants, over a dollar at many. |
| R07-12 | 1 | P5 | 186.33-188.46 | 32:38:09 | 2.1 s | 1/0 | Desalination by the mid-2030s: about 20 cents. |
| R10-22 | L | P5 | 189.96-221.04 | 32:42:00 | 31.1 s | 5/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R20-05 | M | P5 | 212.38-318.58 | 33:04:10 | 106.2 s | 12/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R01-08 | 1 | P5 | 220.79-226.04 | 33:12:20 | 5.2 s | 5/0 | Recycling: one in four tonnes of critical minerals is recycled. |
| R11-01 | L | P5 | 226.21-252.46 | 33:18:06 | 26.2 s | 5/1 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-13 | 1 | P5 | 253.00-254.54 | 33:45:01 | 1.5 s | 1/0 | Battery cages dim from left to right (animals freed). |
| R11-02 | L | P5 | 254.29-283.04 | 33:46:08 | 28.8 s | 4/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R06-07 | 1 | P5 | 282.79-290.58 | 34:14:20 | 7.8 s | 3/0 | Lifting a tonne from the Moon takes a fraction of the energy from Earth. |
| R11-03 | L | P5 | 291.25-307.62 | 34:23:07 | 16.4 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R07-14 | 1 | P5 | 307.38-317.00 | 34:39:10 | 9.6 s | 7/0 | Robots and lasers clear debris; a satellite beams solar power to the ground. |
| R14-05 | 2 | P6 | 0.00-5.21 | 34:50:15 | 5.2 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R21-01 | M | P6 | 0.00-130.33 | 34:50:15 | 130.3 s | 7/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R06-08 | 1 | P6 | 5.21-12.83 | 34:55:20 | 7.6 s | 3/1 | A planet in crisis: warming anomalies like a tide; 43 billion tonnes of CO2. |
| R04-21 | 1 | P6 | 16.00-36.71 | 35:06:15 | 20.7 s | 9/0 | Warming past 1.5 C is nearly certain; it is accelerating; in the simulation emissions keep rising. |
| R05-01 | 1 | P6 | 40.04-46.38 | 35:30:16 | 6.3 s | 2/0 | Emissions level off around 2033 and fall as clean power takes over. |
| R06-09 | 1 | P6 | 52.50-65.50 | 35:43:03 | 13.0 s | 7/0 | Heat falls on South Asia: heat and humidity near the limit. |
| R11-04 | L | P6 | 68.25-82.54 | 35:58:21 | 14.3 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-02 | 1 | P6 | 82.29-102.71 | 36:12:22 | 20.4 s | 9/0 | Superintelligence helps first by knowing what's coming; ocean acidification reversed along coasts. |
| R11-05 | L | P6 | 103.25-139.25 | 36:33:21 | 36.0 s | 5/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R21-02 | M | P6 | 130.33-260.62 | 37:00:23 | 130.3 s | 12/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R05-03 | 1 | P6 | 139.00-149.25 | 37:09:15 | 10.2 s | 6/1 | Pinatubo showed it: a haze that cooled the planet by half a degree; used at full scale to hold temperature while emissions fall. |
| R05-04 | 1 | P6 | 153.67-156.17 | 37:24:07 | 2.5 s | 1/0 | Every release is monitored. |
| R05-05 | 1 | P6 | 159.25-166.88 | 37:29:21 | 7.6 s | 3/0 | Releases scale down as removals grow. |
| R05-06 | 1 | P6 | 179.46-184.54 | 37:50:02 | 5.1 s | 1/1 | By 2040 removing nearly 7 billion tonnes a year. |
| R11-06 | L | P6 | 185.83-195.21 | 37:56:11 | 9.4 s | 2/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-07 | 1 | P6 | 198.88-202.62 | 38:09:12 | 3.8 s | 2/0 | Rock weathering: water dissolves basalt and carries the carbon away. |
| R05-08 | 1 | P6 | 205.12-212.58 | 38:15:18 | 7.5 s | 2/0 | The carbon is locked away for tens of thousands of years; a boulder exposes little surface. |
| R13-05 | 1 | P6 | 207.83-215.04 | 38:18:11 | 7.2 s | 2/1 | Grinding the rock: from crushed stone to dust, the surface area that makes the reaction fast. |
| R11-07 | L | P6 | 212.42-214.92 | 38:23:01 | 2.5 s | 1/4 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-09 | 1 | P6 | 215.75-239.71 | 38:26:09 | 24.0 s | 9/0 | Spread on fields, it reacts in years and feeds crops; CO2 peaks at ~455 ppm in 2040 and starts to fall; 350 is far below. |
| R11-08 | L | P6 | 239.71-242.21 | 38:50:08 | 2.5 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-10 | 1 | P6 | 242.42-252.58 | 38:53:01 | 10.2 s | 5/0 | Bringing CO2 back to 350 needs rock for 100-250 years, an industry as big as all mining today. |
| R11-09 | L | P6 | 254.71-260.62 | 39:05:08 | 5.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R14-06 | 2 | P7 | 0.00-4.96 | 39:11:06 | 5.0 s | 2/1 | A new Part begins: the film's chapter marker. The same moment seven times, so the viewer feels the structure. |
| R21-03 | M | P7 | 0.00-78.67 | 39:11:06 | 78.7 s | 11/0 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R05-11 | 1 | P7 | 4.96-13.96 | 39:16:05 | 9.0 s | 4/1 | Failure modes: most runs failed during takeoff; slower failures built up over years. |
| R11-10 | L | P7 | 13.83-28.12 | 39:25:02 | 14.3 s | 3/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R06-10 | 1 | P7 | 27.88-34.46 | 39:39:03 | 6.6 s | 5/1 | A few megacorporations own the zones, the fleets and the Moon; everyone else loses leverage. |
| R02-15 | 1 | P7 | 38.62-44.75 | 39:49:21 | 6.1 s | 4/0 | The record of everyone: archive shelves unravel into a map of traces that all bend into one node: a digital dictatorship. |
| R11-11 | L | P7 | 45.54-52.25 | 39:56:19 | 6.7 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-12 | 1 | P7 | 52.00-56.38 | 40:03:06 | 4.4 s | 3/0 | Leverage shrinks every year after 2029. |
| R07-15 | 1 | P7 | 64.79-67.08 | 40:16:01 | 2.3 s | 2/1 | Rivals checking each other's chips. |
| R11-12 | L | P7 | 67.46-72.38 | 40:18:17 | 4.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R02-16 | 1 | P7 | 73.92-75.62 | 40:25:04 | 1.7 s | 1/0 | The question card: what is your plan? |
| R21-04 | M | P7 | 78.67-214.21 | 40:29:22 | 135.5 s | 10/1 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R05-13 | 1 | P7 | 85.62-87.33 | 40:36:21 | 1.7 s | 1/0 | If you work at a frontier lab. |
| R05-14 | 1 | P7 | 90.71-95.75 | 40:41:23 | 5.0 s | 2/0 | Leave publicly, with colleagues. |
| R02-17 | 1 | P7 | 104.54-114.54 | 40:55:19 | 10.0 s | 3/3 | AI helps a divided group find common ground; governments could hear millions. |
| R11-13 | L | P7 | 116.25-124.75 | 41:07:12 | 8.5 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R05-15 | 1 | P7 | 124.50-136.17 | 41:15:18 | 11.7 s | 7/0 | Languages: more than four in ten are endangered; tutors and recordings while the elders are alive. |
| R11-14 | L | P7 | 136.79-163.50 | 41:28:01 | 26.7 s | 5/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R06-11 | 1 | P7 | 163.25-207.62 | 41:54:12 | 44.4 s | 17/0 | The Sun as a telescope; probes to every corner; then the physical-work crossover and CO2 drawdown over centuries. |
| R13-08 | 1 | P7 | 163.25-183.25 | 41:54:12 | 20.0 s | 7/0 | The Sun as a telescope; probes to every corner; then the physical-work crossover and CO2 drawdown over centuries. |
| R11-15 | L | P7 | 207.38-214.21 | 42:38:15 | 6.8 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R11-16 | L | P7 | 222.71-229.75 | 42:53:23 | 7.0 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R21-05 | M | P7 | 222.71-235.67 | 42:53:23 | 13.0 s | 2/2 | The floor of the film: the scene never drops to digital silence between the footage beds. |
| R11-17 | L | P7 | 229.25-234.17 | 43:00:12 | 4.9 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R11-18 | L | P7 | 233.67-235.67 | 43:04:22 | 2.0 s | 1/0 | Real footage: the place itself, heard quietly, so it feels documented, not staged. |
| R12-02 | S | P7 | 235.42-238.62 | 43:06:16 | 3.2 s | 23/2 | The circle burst: the opening burst run backwards, from the Sun to the coin, the cuts slowing into the coin that is still in the air. |
