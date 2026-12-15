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

| | PART 1 (now, v7 picture) | PART 2 (later, v8 renders) |
|---|---|---|
| Segments | 106 | 4 |
| Seconds of picture sent | **1182 s** (19.7 min) | 77 s |
| Seconds of reel (with 2-pop and tail) | 1500 s | 89 s |
| Reels | 7 | 1 |
| Audio files back (each under 30 MB) | 19 | 1 |

Out of 841 spotted events: 537 go to Astra; 105 paper/handling events stay ElevenLabs; 33 text/number landings are silent by design; 115 B-roll rows and 18 graphics laid on footage are not sent; 29 events in the four v8-changed shots are replaced by their new timing (PART 2). Full audit: `events_all.csv`.

How the seconds were kept down: only the seconds around events are cut (0.5 s before each event, 0.6 s after it ends), neighbours closer
than 3 s are merged (a new segment costs 3 s of 2-pop and tail), B-roll and static holds between are dropped, text landings drive no
segment, and every reel is 960x540 H.264 (CRF 27, animation tune; about 0.05-0.07 MB per second).

### Zips (self-contained: RUN_THIS_PART.txt, MASTER_PROMPT.txt, segments.csv, cues.csv, narration_words.json, reels.json, reels)

| Zip | Size | Reels | Reel seconds | Audio files back |
|---|---|---|---|---|
| `v8_graphics_part1.zip` | 15.8 MB | R01_cubes1, R07_machines1 | 288 | 4 |
| `v8_graphics_part2.zip` | 23.2 MB | R02_minds1, R06_maps1 | 388 | 5 |
| `v8_graphics_part3.zip` | 16.3 MB | R03_charts1 | 327 | 4 |
| `v8_graphics_part4.zip` | 13.0 MB | R04_charts2 | 323 | 4 |
| `v8_graphics_part5.zip` | 10.4 MB | R05_charts3 | 174 | 2 |
| `v8_graphics_part6.zip` (PART 2, not built yet) | about 6 MB | R08_v8changes | 89 | 1 |

| Reel | World | Segments | Length | File | Return files |
|---|---|---|---|---|---|
| R01_cubes1 | cubes | 8 | 130.2 s | 8.7 MB | `R01_cubes1_part1.wav`, `R01_cubes1_part2.wav` |
| R02_minds1 | minds | 17 | 199.9 s | 14.1 MB | `R02_minds1_part1.wav`, `R02_minds1_part2.wav`, `R02_minds1_part3.wav` |
| R03_charts1 | charts | 19 | 327.3 s | 16.0 MB | `R03_charts1_part1.wav`, `R03_charts1_part2.wav`, `R03_charts1_part3.wav`, `R03_charts1_part4.wav` |
| R04_charts2 | charts | 21 | 323.3 s | 12.6 MB | `R04_charts2_part1.wav`, `R04_charts2_part2.wav`, `R04_charts2_part3.wav`, `R04_charts2_part4.wav` |
| R05_charts3 | charts | 15 | 174.3 s | 10.0 MB | `R05_charts3_part1.wav`, `R05_charts3_part2.wav` |
| R06_maps1 | maps | 11 | 187.7 s | 8.7 MB | `R06_maps1_part1.wav`, `R06_maps1_part2.wav` |
| R07_machines1 | machines | 15 | 157.8 s | 6.7 MB | `R07_machines1_part1.wav`, `R07_machines1_part2.wav` |
| R08_v8changes | mixed | 4 | 89.0 s | (PART 2, later) | `R08_v8changes_part1.wav` |

## 3. Usage estimate against the plan (ChatGPT Plus, GPT-6.3 Astra)

- Work: 6 passes (zips 1-5 now, zip 6 after the v8 renders), **one task each**, plus at most one short follow-up per pass
  if a file comes back wrong: **6-12 messages/tasks in all**. Against an estimated 18-150 messages per 5 hours that is within one or two
  windows by count, but each pass is a long code-execution task that eats far more of the window than a chat message. Plan for
  **two passes per 5-hour window**: zips 1-5 over about three windows (one to two days), zip 6 later. Weekly cap: about 12 heavy tasks
  is the whole job; if the Usage page shows the weekly meter above half after pass 2, space the rest over the week.
- Video: 1589 s of reel in all, at most about 400 s per pass. If Astra watches at 1 frame/s (about 400 tokens a frame), that
  is about 130-160K tokens of video per pass and about 640K over the job; well inside the 922K input cap per task.
- Uploads: 6 zips (largest 23.2 MB, 512 MB allowed). Return: 20 WAVs of at most 27.4 MB (24-bit; 95 s at 48 kHz
  stereo), about 458 MB in all, each under Claude Code's 30 MB upload limit.
- Metering per second of video or per generation, and a monthly allowance, could not be confirmed and do not appear to exist for
  ChatGPT plans (usage is message/task based); if Geoff's Usage page shows otherwise, the passes can be merged (all PART 1 reels fit
  one 79 MB zip) or split further by reel without changing anything else.

## 4. How to run it
1. For each zip 1-5: a new Astra 6.3 session (Codex or Work, code execution, high reasoning). Attach the zip and send:
   "Unzip the attached file and follow MASTER_PROMPT.txt inside it exactly, for the reels named in RUN_THIS_PART.txt; the files it
   names are in the same folder." Download the WAVs it returns (names in RUN_THIS_PART.txt) into one folder, e.g.
   `review/astra/v8_graphics_in/`.
2. Place them on the film (any manifest; section-relative):
   `python3 -I tools/edit/astra_graphics_track.py review/astra/v8_graphics_in renders/FILM/manifest_<v8>.txt sfx/foley_v8/astra_graphics.wav`
   It cuts each segment out of its part file by `segments.csv`, keeps up to 0.5 s of ring-out (never into the next segment or an
   excluded window), puts it at section start + section_in_s, and writes a placement log (`.csv`) with peak levels and checks (beep or
   bleed in a 2-pop lead, short files, missing parts). `--shift JSON` moves a section whose internal timing changed.
3. PART 2, once renders/P1/SECTION-B_v20.mp4, renders/P1/SECTION-C_v13.mp4 and renders/P3/P3B_v12.mp4 exist: check one frame per
   event of the four shots on the new renders and correct the times in `V8_CHANGED` (top of `tools/edit/astra_graphics_reels.py`) if
   any moved, then:
```
python3 -I tools/edit/astra_graphics_reels.py plan          # only needed if V8_CHANGED was edited (PART 1 rows do not change)
python3 -I tools/edit/astra_graphics_prompt.py              # refresh MASTER_PROMPT.txt with the confirmed times
python3 -I tools/edit/astra_graphics_reels.py build part2 --picture SECTION-B=renders/P1/SECTION-B_v20.mp4 \
    --picture SECTION-C=renders/P1/SECTION-C_v13.mp4 --picture P3B=renders/P3/P3B_v12.mp4
python3 -I tools/edit/astra_graphics_reels.py zip part2      # -> review/astra/v8_graphics_part6.zip
```
   The builder refuses to build PART 2 without all three `--picture` renders, so the v7 picture of the four changed shots can never be sent.
   If the v8 section lengths differ from v7, run `plan` on the new manifest first (edit `MANIFEST` and `FILM` at the top).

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

## 6. Notes and open points
- PART 2 (not sent now): SECTION-B 0-26.4 (L19 AI Futures chart, v8b: no people line or crossover, the y axis comes with the machine
  line on "within"), SECTION-C 41.9-45.6 (C7a cost share, the humanoid now turns), SECTION-C 84.3-102.3 (C11 odds strip: 4 more rows,
  Hinton, Bengio, Christiano, Kokotajlo, on "among the most optimistic", a flipping Blender coin on every row), P3B 177.5-206.4 (L83 firsts gallery, new camera timing).
  Their cue times come from the `RulerSet.tsx` (v8b), `CostShare.tsx`, `OddsStrip.tsx` and `Firsts.tsx` cues with the word timings,
  all marked "to confirm on v8".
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

## 7. Inventory (every motion-graphics segment)
Film times are v7 (manifest 20261215_1421). Full narration, message and sound per segment: `shots.csv` and `MASTER_PROMPT.txt`.

| Segment | Part | Section | Section s | Film (v7) | Length | Events (Astra/silent) | What it communicates |
|---|---|---|---|---|---|---|---|
| R01-01 | 1 | SECTION-A | 5.58-29.04 | 00:54:13 | 23.5 s | 9/0 | All the world's work as a physical quantity: each cube is a trillion hours; the row grows from 1800 to today's nearly eight. |
| R01-02 | 1 | SECTION-A | 33.54-39.75 | 01:22:12 | 6.2 s | 3/0 | Work splits into thinking (a quarter, gold) and physical (three quarters). |
| R02-01 | 1 | SECTION-A | 45.79-48.08 | 01:34:18 | 2.3 s | 1/0 | 'Machines will overtake people at thinking': the physical group dims. |
| R03-01 | 1 | SECTION-A | 62.83-71.83 | 01:51:19 | 9.0 s | 4/0 | METR time horizons: AI task length has grown from minutes to more than two working days, and the curve points to weeks. |
| R03-02 | 1 | SECTION-A | 79.38-82.75 | 02:08:08 | 3.4 s | 3/0 | Anthropic's models improving about twice as fast. |
| R03-03 | 1 | SECTION-A | 94.79-100.50 | 02:23:18 | 5.7 s | 3/0 | AI now leads about a quarter of Anthropic's research work. |
| R03-04 | 1 | SECTION-A | 111.12-124.00 | 02:40:02 | 12.9 s | 8/0 | An AI researcher works ten times faster and never stops: about 40 working weeks per week; then copies spread. |
| R08-01 | 2 | SECTION-B | 0.00-26.42 | 03:35:20 | 26.4 s | 11/6 | L19 is about AI timing only: the 2027 premise (an AI as good as the best researchers), the simulation's machine thinking work taking off and superintelligence in late 2028, and the AI Futures Project's newest forecasts lining up with them; if it slips, it all happens later. (No people line and no crossover here: that comes later in the film.) |
| R03-05 | 1 | SECTION-B | 26.46-39.12 | 04:02:07 | 12.7 s | 6/0 | 10,000 simulated runs to 2040; the typical one is picked out and becomes the SIMULATION tag. |
| R01-03 | 1 | SECTION-B | 45.25-80.79 | 04:21:02 | 35.5 s | 20/1 | The country of geniuses: halls of machines, models growing each generation, then the machines' work as cubes overtaking all human thinking work, and the leap to 2040. |
| R02-02 | 1 | SECTION-B | 98.04-104.04 | 05:13:21 | 6.0 s | 2/0 | The machines' carpet becomes a network; their cohort grows. |
| R02-03 | 1 | SECTION-B | 107.62-124.21 | 05:23:11 | 16.6 s | 8/0 | Why an hour of AI work is worth more: no training, every copy starts with everything, millions work on one problem. |
| R07-01 | 1 | SECTION-C | 15.88-25.96 | 05:59:20 | 10.1 s | 5/1 | Five million robot arms already work on production lines; humanoids are the newest arrivals (60,000 in 2026). |
| R08-02 | 2 | SECTION-C | 41.92-45.58 | 06:25:21 | 3.7 s | 4/2 | 'The joints alone make up roughly half of what a humanoid costs': the joints are the expensive, machined part. |
| R03-06 | 1 | SECTION-C | 45.92-75.00 | 06:29:21 | 29.1 s | 11/1 | Robots building robot factories: the fleet grows with itself (30 million by 2035, 1.5 billion by 2040); two crossovers about 12 years apart. |
| R08-04 | 2 | SECTION-C | 84.33-102.29 | 07:08:07 | 18.0 s | 9/3 | Nobody can calculate the odds; even the most optimistic lab leaders say 1 in 10 to 1 in 4, and others who have given a number put it far higher (up to 70%); we would not accept that for a bridge or an airliner; the odds are not fixed yet. |
| R02-04 | 1 | P2A | 7.75-37.54 | 07:42:10 | 29.8 s | 12/1 | The takeoff: each model trains the next; the old model hands over data, tasks, grades and safety tests; a drift slips in and is inherited. |
| R03-07 | 1 | P2A | 42.38-47.00 | 08:17:01 | 4.6 s | 2/0 | Alignment that is visible from outside: the drift vanishes, the goal line lifts onto the intent. |
| R02-05 | 1 | P2A | 50.29-68.08 | 08:24:23 | 17.8 s | 6/2 | Whose 'good'? A crowd of differing goals; a private company; a system that behaves only while tested. |
| R03-08 | 1 | P2A | 73.67-85.21 | 08:48:08 | 11.5 s | 7/3 | Evidence of hidden behaviour: 100 tries per row ending on 59 and 17; a model weakening its successor's safety; a piece slipping past the checks. |
| R06-01 | 1 | P2A | 100.08-107.79 | 09:14:18 | 7.7 s | 4/0 | A system takes control 'for our own good': data centres, then a cool lattice closes over the Earth. |
| R02-06 | 1 | P2A | 112.17-117.50 | 09:26:20 | 5.3 s | 3/2 | Racing loses control in nearly half the runs: 10,000 runs race out, the lost ones go dark. |
| R02-07 | 1 | P2A | 128.38-137.50 | 09:43:01 | 9.1 s | 5/2 | A lattice attack on encryption: the toy lattice, Gaussian sampling, the short vector; the browser panel. |
| R03-09 | 1 | P2A | 165.83-208.50 | 10:20:12 | 42.7 s | 23/2 | Dual use: the same AI designs drugs or pathogens, medicine or mirror life, patches or exploits; military, surveillance and persuasion at machine speed. |
| R02-08 | 1 | P2A | 219.71-226.33 | 11:14:09 | 6.6 s | 4/0 | Handing control to a superintelligence: the rival's link, our decision window collapsing, the seats flipping, control ends. |
| R02-09 | 1 | P2B | 0.00-11.12 | 11:21:06 | 11.1 s | 5/0 | The encryption episode as a template: one dangerous branch is clamped, the wall upgraded, the rest of AI keeps growing. |
| R02-10 | 1 | P2B | 23.71-32.50 | 11:44:23 | 8.8 s | 5/4 | Rules that trigger pauses automatically: encryption and biology are clamped by themselves; everything slows when safety isn't ready. |
| R03-10 | 1 | P2B | 36.08-60.50 | 11:57:08 | 24.4 s | 9/0 | Waiting costs little but buys a lot: freezing compute delays takeoff ~3 months; waiting before each new model delays it ~8. |
| R07-02 | 1 | P2B | 73.00-75.62 | 12:34:06 | 2.6 s | 1/0 | The international half rests on chips. |
| R03-11 | 1 | P2B | 82.25-92.08 | 12:43:12 | 9.8 s | 5/1 | Chips that prove where they are and what they run, like a passport; hidden clusters become visible. |
| R07-03 | 1 | P2B | 95.21-111.17 | 12:56:11 | 16.0 s | 6/1 | Treaties can rest on evidence: monitoring stations, data watched leaving a data centre, jointly built sensors for power and heat. |
| R03-12 | 1 | P2B | 117.96-143.42 | 13:19:05 | 25.5 s | 8/4 | Outside evaluators test each new model; proofs of passing without revealing it; ~60 days before a model builds the next. |
| R06-02 | 1 | P2B | 167.71-182.75 | 14:08:23 | 15.0 s | 5/0 | The Pact: access in exchange for verification, China included. |
| R03-13 | 1 | P2B | 194.00-205.21 | 14:35:06 | 11.2 s | 4/0 | Cooperation: a reporting channel between Washington and Beijing; shared compute for climate; almost none of this exists yet. |
| R02-11 | 1 | P2B | 212.79-214.25 | 14:54:01 | 1.5 s | 1/0 | The domestic leaf's ember rule glows. |
| R03-14 | 1 | P2B | 230.00-237.67 | 15:11:06 | 7.7 s | 3/0 | Shares must be fixed while people still have leverage: before 2030. |
| R03-15 | 1 | P2B | 243.12-256.79 | 15:24:09 | 13.7 s | 5/1 | An AI dividend fund: levies in, payments out, stepping up automatically as work changes. |
| R03-16 | 1 | P2B | 273.21-278.08 | 15:54:11 | 4.9 s | 3/0 | Alaska's dividend: a yearly share of oil wealth through booms and busts. |
| R01-04 | 1 | P2B | 281.08-284.88 | 16:02:08 | 3.8 s | 2/0 | A fund far larger than Alaska's: one square is the whole Alaska fund, then ~636 squares count out. |
| R06-03 | 1 | P2B | 296.21-299.83 | 16:17:11 | 3.6 s | 1/0 | First light over the Pacific (into the coin). |
| R01-05 | 1 | P3A | 8.29-12.88 | 16:41:23 | 4.6 s | 3/0 | By 2030 machines do far more thinking work than all people: 200 cool machine cubes vs the people's two warm cubes. |
| R03-17 | 1 | P3A | 16.54-20.50 | 16:50:05 | 4.0 s | 1/0 | Mathematics, where a proof can be checked: the Riemann strand from 1859 to today. |
| R02-12 | 1 | P3A | 32.83-38.88 | 17:06:12 | 6.0 s | 3/1 | A centuries-old problem falls: a pulse runs the Riemann strand; the proof is 17 million lines of code. |
| R03-18 | 1 | P3A | 43.75-62.00 | 17:17:10 | 18.2 s | 7/1 | A proof checked in a day, rewritten in 76,000 lines; Binder's 300 open problems. |
| R03-19 | 1 | P3A | 65.79-85.25 | 17:39:11 | 19.5 s | 8/1 | Since May 2026 almost a third of the problems have fallen, 32 of the top 100: 12,000-35,000 researcher-years in six months. |
| R04-01 | 1 | P3A | 96.17-104.79 | 18:09:20 | 8.6 s | 4/0 | Materials designed backwards: specify the property, the AI finds the structure. |
| R07-04 | 1 | P3A | 130.38-133.33 | 18:44:01 | 3.0 s | 1/0 | AI-designed catalysts. |
| R02-13 | 1 | P3A | 136.50-139.21 | 18:50:04 | 2.7 s | 1/0 | AI-designed catalysts replace platinum. |
| R07-05 | 1 | P3A | 144.38-159.96 | 18:58:01 | 15.6 s | 7/2 | A predictive virtual cell shows what a drug will do; most mid-stage trials fail today. |
| R04-02 | 1 | P3A | 163.92-172.46 | 19:17:14 | 8.5 s | 3/1 | A virtual cell catches most failures before patients are dosed: success rises to about 45%. |
| R04-03 | 1 | P3A | 178.04-179.83 | 19:31:17 | 1.8 s | 1/0 | Some failures only show in a whole body. |
| R04-04 | 1 | P3A | 187.88-201.04 | 19:41:13 | 13.2 s | 5/0 | Every approved drug carries the cost of the failures; the brain gets a cell map. |
| R04-05 | 1 | P3B | 20.08-44.50 | 20:28:23 | 24.4 s | 11/0 | Pushing malaria back region by region with AI-run sterile-insect releases; gene drives only with designs that limit or reverse themselves. |
| R01-06 | 1 | P3B | 48.08-59.29 | 20:56:23 | 11.2 s | 6/0 | Medicine gets faster: TB cured in 1-2 months instead of 4-6; a flu vaccine; new antibiotic classes. |
| R04-06 | 1 | P3B | 72.38-79.79 | 21:21:06 | 7.4 s | 3/1 | Telehealth: anyone with a phone gets a team of specialists. |
| R04-07 | 1 | P3B | 83.00-86.29 | 21:31:21 | 3.3 s | 2/0 | Specialists that remember every detail find early kidney decline. |
| R04-08 | 1 | P3B | 91.67-106.96 | 21:40:13 | 15.3 s | 13/0 | Continuous sensing flags trouble months early; sewage and airport sensors catch a new virus in days. |
| R04-09 | 1 | P3B | 129.46-137.33 | 22:18:08 | 7.9 s | 5/1 | Endometriosis takes seven to ten years to diagnose; an AI that takes symptoms seriously makes it one year. |
| R04-10 | 1 | P3B | 141.21-155.67 | 22:30:02 | 14.5 s | 7/0 | Cervical cancer: 350,000 deaths a year, nearly all in poorer countries, falling steeply with vaccination, screening and treatment. |
| R04-11 | 1 | P3B | 167.88-177.50 | 22:56:18 | 9.6 s | 4/0 | Blood pressure under control for 1 in 5 today, 1 in 2 by the mid-2030s. |
| R08-03 | 2 | P3B | 177.50-206.42 | 23:06:09 | 28.9 s | 6/2 | A string of medical firsts, each dated, read one after another along a rail of years (expert forecasts). |
| R04-12 | 1 | P3B | 207.04-228.50 | 23:35:22 | 21.5 s | 8/1 | 37 million deaths averted; 5.5 million a year by 2040; life expectancy three to four years higher. |
| R04-13 | 1 | P3B | 248.71-274.38 | 24:17:14 | 25.7 s | 15/0 | Ageing slowed: mice's remaining life doubled; eye trials, whole-body rejuvenation; +15 years. |
| R04-14 | 1 | P4 | 9.58-18.62 | 25:03:07 | 9.0 s | 5/0 | Chips are built faster than power plants: data centres today draw under 0.1 TW, 1-2% of electricity. |
| R06-04 | 1 | P4 | 22.00-39.12 | 25:15:17 | 17.1 s | 8/0 | Scale of electricity: a terawatt is China's whole power system; by 2040 the world uses about 17 TW, a quarter for AI. |
| R04-15 | 1 | P4 | 52.54-70.17 | 25:46:06 | 17.6 s | 5/0 | The bet: the race's gas plants pay off only if the clean build-out is fast and large; otherwise the carbon stays. |
| R04-16 | 1 | P4 | 86.58-98.00 | 26:20:07 | 11.4 s | 4/1 | Solar passed 3 TW, tripling in four years, yet under a tenth of electricity. |
| R02-14 | 1 | P4 | 112.08-119.50 | 26:45:19 | 7.4 s | 3/0 | AI balancing the grid hour by hour against weather and demand. |
| R04-17 | 1 | P4 | 127.25-131.12 | 27:00:23 | 3.9 s | 3/0 | Batteries hold twice the energy by the mid-2030s. |
| R06-05 | 1 | P4 | 140.92-166.33 | 27:14:15 | 25.4 s | 8/2 | Sun and people are far apart: 80 million km of new lines, as much as today's whole grid; a line takes a decade to approve; AI routes it. |
| R06-06 | 1 | P4 | 182.50-188.92 | 27:56:05 | 6.4 s | 2/0 | Continental supergrids. |
| R07-06 | 1 | P4 | 197.12-212.62 | 28:10:20 | 15.5 s | 7/0 | Chips designed by AI, stacked in 3D with coolant; light replaces copper. |
| R07-07 | 1 | P4 | 216.29-222.88 | 28:30:00 | 6.6 s | 2/0 | Optical arithmetic; computing that fits by 2040. |
| R07-08 | 1 | P4 | 227.71-233.88 | 28:41:10 | 6.2 s | 2/0 | Reversible computing recovers the energy today's chips throw away. |
| R04-18 | 1 | P4 | 252.71-270.04 | 29:06:10 | 17.3 s | 7/0 | Superintelligence steers the plasma and designs magnets, materials and controls; a reactor passes 10x gain. |
| R04-19 | 1 | P5 | 15.96-25.08 | 29:48:00 | 9.1 s | 4/4 | Design takes an afternoon; permits take five years. |
| R07-09 | 1 | P5 | 30.50-35.29 | 30:02:13 | 4.8 s | 5/0 | Zones where rules are settled in advance, approvals take weeks, and power comes with the zone. |
| R01-07 | 1 | P5 | 51.67-67.79 | 30:23:17 | 16.1 s | 8/1 | Machines building machines: the robot-built halls multiply year by year on the plot of people's work; humanoid production goes from a robot every 32 s to 15 a second. |
| R07-10 | 1 | P5 | 124.83-136.17 | 31:36:21 | 11.3 s | 4/0 | Molten-oxide steelmaking: electricity through molten ore gives off oxygen; it scales to industry. |
| R04-20 | 1 | P5 | 140.08-149.62 | 31:52:03 | 9.5 s | 3/0 | Steel and cement: every plant on the map; by 2040 more than a third run clean. |
| R07-11 | 1 | P5 | 175.33-180.92 | 32:27:09 | 5.6 s | 2/0 | Desalination today: under 40 cents at the best plants, over a dollar at many. |
| R07-12 | 1 | P5 | 186.33-188.46 | 32:38:09 | 2.1 s | 1/0 | Desalination by the mid-2030s: about 20 cents. |
| R01-08 | 1 | P5 | 220.79-226.04 | 33:12:20 | 5.2 s | 5/0 | Recycling: one in four tonnes of critical minerals is recycled. |
| R07-13 | 1 | P5 | 253.00-254.54 | 33:45:01 | 1.5 s | 1/0 | Battery cages dim from left to right (animals freed). |
| R06-07 | 1 | P5 | 282.79-290.58 | 34:14:20 | 7.8 s | 3/0 | Lifting a tonne from the Moon takes a fraction of the energy from Earth. |
| R07-14 | 1 | P5 | 307.38-317.00 | 34:39:10 | 9.6 s | 7/0 | Robots and lasers clear debris; a satellite beams solar power to the ground. |
| R06-08 | 1 | P6 | 5.21-12.83 | 34:55:20 | 7.6 s | 3/1 | A planet in crisis: warming anomalies like a tide; 43 billion tonnes of CO2. |
| R04-21 | 1 | P6 | 16.00-36.71 | 35:06:15 | 20.7 s | 9/0 | Warming past 1.5 C is nearly certain; it is accelerating; in the simulation emissions keep rising. |
| R05-01 | 1 | P6 | 40.04-46.38 | 35:30:16 | 6.3 s | 2/0 | Emissions level off around 2033 and fall as clean power takes over. |
| R06-09 | 1 | P6 | 52.50-65.50 | 35:43:03 | 13.0 s | 7/0 | Heat falls on South Asia: heat and humidity near the limit. |
| R05-02 | 1 | P6 | 82.29-102.71 | 36:12:22 | 20.4 s | 9/0 | Superintelligence helps first by knowing what's coming; ocean acidification reversed along coasts. |
| R05-03 | 1 | P6 | 139.00-149.25 | 37:09:15 | 10.2 s | 6/1 | Pinatubo showed it: a haze that cooled the planet by half a degree; used at full scale to hold temperature while emissions fall. |
| R05-04 | 1 | P6 | 153.67-156.17 | 37:24:07 | 2.5 s | 1/0 | Every release is monitored. |
| R05-05 | 1 | P6 | 159.25-166.88 | 37:29:21 | 7.6 s | 3/0 | Releases scale down as removals grow. |
| R05-06 | 1 | P6 | 179.46-184.54 | 37:50:02 | 5.1 s | 1/1 | By 2040 removing nearly 7 billion tonnes a year. |
| R05-07 | 1 | P6 | 198.88-202.62 | 38:09:12 | 3.8 s | 2/0 | Rock weathering: water dissolves basalt and carries the carbon away. |
| R05-08 | 1 | P6 | 205.12-212.58 | 38:15:18 | 7.5 s | 2/0 | The carbon is locked away for tens of thousands of years; a boulder exposes little surface. |
| R05-09 | 1 | P6 | 215.75-239.71 | 38:26:09 | 24.0 s | 9/0 | Spread on fields, it reacts in years and feeds crops; CO2 peaks at ~455 ppm in 2040 and starts to fall; 350 is far below. |
| R05-10 | 1 | P6 | 242.42-252.58 | 38:53:01 | 10.2 s | 5/0 | Bringing CO2 back to 350 needs rock for 100-250 years, an industry as big as all mining today. |
| R05-11 | 1 | P7 | 4.96-13.96 | 39:16:05 | 9.0 s | 4/1 | Failure modes: most runs failed during takeoff; slower failures built up over years. |
| R06-10 | 1 | P7 | 27.88-34.46 | 39:39:03 | 6.6 s | 5/1 | A few megacorporations own the zones, the fleets and the Moon; everyone else loses leverage. |
| R02-15 | 1 | P7 | 38.62-44.75 | 39:49:21 | 6.1 s | 4/0 | The record of everyone: archive shelves unravel into a map of traces that all bend into one node: a digital dictatorship. |
| R05-12 | 1 | P7 | 52.00-56.38 | 40:03:06 | 4.4 s | 3/0 | Leverage shrinks every year after 2029. |
| R07-15 | 1 | P7 | 64.79-67.08 | 40:16:01 | 2.3 s | 2/1 | Rivals checking each other's chips. |
| R02-16 | 1 | P7 | 73.92-75.62 | 40:25:04 | 1.7 s | 1/0 | The question card: what is your plan? |
| R05-13 | 1 | P7 | 85.62-87.33 | 40:36:21 | 1.7 s | 1/0 | If you work at a frontier lab. |
| R05-14 | 1 | P7 | 90.71-95.75 | 40:41:23 | 5.0 s | 2/0 | Leave publicly, with colleagues. |
| R02-17 | 1 | P7 | 104.54-114.54 | 40:55:19 | 10.0 s | 3/3 | AI helps a divided group find common ground; governments could hear millions. |
| R05-15 | 1 | P7 | 124.50-136.17 | 41:15:18 | 11.7 s | 7/0 | Languages: more than four in ten are endangered; tutors and recordings while the elders are alive. |
| R06-11 | 1 | P7 | 163.25-207.62 | 41:54:12 | 44.4 s | 17/0 | The Sun as a telescope; probes to every corner; then the physical-work crossover and CO2 drawdown over centuries. |
