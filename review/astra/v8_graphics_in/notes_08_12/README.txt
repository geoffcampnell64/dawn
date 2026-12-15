V8 DOCUMENTARY FOLEY   /   UPLOADS 6–10   /   REELS 08–12

Extract all five archives into the same directory. Keep the WAV filenames and leading silence. These 14 files supplement the earlier 19. The notes and source are in the first archive. No narration, music, reference recording, leaders or preview video are included as audible content.

Audio
All 14 parts are stereo 48 kHz 24-bit PCM. Each starts at its first pop position. All 74 segment leaders and black tails are digitally silent. The 68 B-roll segments also have zero samples in their first and last six frames. Expected spans and decoded lengths match to the sample after frame rounding. Maximum file size 26,256,044 bytes. Highest sample peak -21.00 dBFS, estimated 4x true peak -20.66 dBTP. Highest B-roll sample peak -26.67 dBFS. No clipping. Each of the 56 graphics and burst cue starts had a distinct first 50 ms in the final mix. No unintended clicks heard in the sampled review.

R08
The axis draw, steel joints and other graphics use the same materials as the first batch. The humanoid follows a short port insert. The turn starts on frame 4, then 15 light contacts start with the first green ring on frame 6. The vertical axis shares the rising line's draw. The faint forecast guide and the strip fading up are silent. Gallery panels receive only the rail and camera movement. The coin sounds are short flutter contacts. Continuous flips and all text remain silent. The strip is silent by 17.9 seconds.

R09–R11
The 121 supplied shots are covered in shots.csv. R09-15 is split at its four main internal cuts, giving 125 rows. 30 rows are intentionally silent. The supplied source type is in the shot description. Treatments use synthesized, nonverbal location textures. Values are measured over each rendered layer including fades and spots, before summing the 2–3 frame transitions. Outer fades take five frames. A speech mask reduces the middle band by about 10 dB. The 41 spot entries give zero-based segment frames. Continuous textures such as welding and cooking follow action spans, not individual sparks or bubbles.

Picture decisions
R09-07 shows stacks dissolving into a shop across an extremely short window and stays silent. In R09-15 the middle scenes follow store and packaging motion. R10-20 looked static. R10-21 shows a hand pump. R10-22 shows track, a nearly still shipyard and scrap, so there is no separate shredder cycle. The distant plant in R10-19, shipyard, overhead current in R11-04 and distant contrail in R11-05 use faint levels. R11-14 has quiet underwater texture and distant clicks only during the whale shot. Silent stills and space scenes were deliberate. Source suggestions within descriptions are retained for identification. The treatment and spot columns describe what is actually audible.

R12
All six accelerating and 23 decelerating changes were checked against frame differences. New ticks use two noise excitations, tuned modes and an envelope derived from the supplied reference. The reference peak was 0.112674. Pitch varies within 1.5 percent. Each isolated peak follows its listed gain within 0.01 dB. Tails taper before the next event or hand-off. No tick on either opening, Earth hand-off or coin.

Review limits
Every reel was decoded and sampled visually. Narration previews were muxed and spot-checked by ear and picture, not watched end to end. Cues.csv lists 27 graphics groups and 29 burst events. Isolated onsets at -80 dBFS are within 18.69 ms of the selected frame for graphics and within 0.11 ms for bursts. These figures measure placement against selected frames, not independent confirmation of each sub-contact. B-roll spot timing was estimated from movements. Parts.csv contains file-level checks.

Reproduction
Place source files beside the five extracted v8_graphics_part folders. Using Python, NumPy, SciPy, Pillow, Bash and FFmpeg, run:
ffmpeg -i v8_graphics_part10/burst_tick_v1.mp3 -ar 48000 -f f32le tick.raw
mkdir -p out notes
python scan.py
python inspectshots.py
bash run
python qa.py
