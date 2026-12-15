# QA SECTION-C
2657 frames @ 24 fps, video 110.708s, audio 110.699s, 11 cuts. Flags: 16 (+0 allowed).

| id | time s | type/label | detail | strip |
|---|---|---|---|---|
| SECTION-C_F01 | 3.30-3.40 | audio_level_jump/level_jump | -16 dB in 100 ms (-17 -> -32 dBFS sustained) | SECTION-C_F01_level_jump.jpg |
| SECTION-C_F02 | 7.38-7.42 | jerk/motion_jump | 3.0 px/frame vs local median 0.5 | SECTION-C_F02_motion_jump.jpg |
| SECTION-C_F03 | 11.00-11.10 | audio_level_jump/level_jump | -17 dB in 100 ms (-20 -> -36 dBFS sustained) | SECTION-C_F03_level_jump.jpg |
| SECTION-C_F04 | 15.79-17.92 | stutter/stutter_alternating | period 1.5 frames, regularity 75%, 5 holds over 2.12s | SECTION-C_F04_stutter_alternating.jpg |
| SECTION-C_F05 | 16.08-16.12 | jerk/motion_jump | 2.2 px/frame vs local median 0.0 | SECTION-C_F05_motion_jump.jpg |
| SECTION-C_F06 | 35.08-36.43 | audio_dropout/dropout | 1.34s digital silence | SECTION-C_F06_dropout.jpg |
| SECTION-C_F07 | 52.29-52.33 | jerk/motion_jump | 3.0 px/frame vs local median 0.0 | SECTION-C_F07_motion_jump.jpg |
| SECTION-C_F08 | 56.92-56.96 | jerk/motion_jump | 9.0 px/frame vs local median 0.0 | SECTION-C_F08_motion_jump.jpg |
| SECTION-C_F09 | 57.62-57.67 | jerk/motion_jump | 11.0 px/frame vs local median 0.0 | SECTION-C_F09_motion_jump.jpg |
| SECTION-C_F10 | 63.23-65.06 | audio_dropout/dropout | 1.83s digital silence | SECTION-C_F10_dropout.jpg |
| SECTION-C_F11 | 67.05-67.15 | audio_level_jump/level_jump | +11 dB in 100 ms (-35 -> -20 dBFS sustained) | SECTION-C_F11_level_jump.jpg |
| SECTION-C_F12 | 69.00-69.10 | audio_level_jump/level_jump | -20 dB in 100 ms (-19 -> -34 dBFS sustained) | SECTION-C_F12_level_jump.jpg |
| SECTION-C_F13 | 82.92-84.34 | audio_dropout/dropout | 1.42s digital silence | SECTION-C_F13_dropout.jpg |
| SECTION-C_F14 | 88.65-88.75 | audio_level_jump/level_jump | +12 dB in 100 ms (-32 -> -18 dBFS sustained) | SECTION-C_F14_level_jump.jpg |
| SECTION-C_F15 | 90.75-90.85 | audio_level_jump/level_jump | -18 dB in 100 ms (-20 -> -34 dBFS sustained) | SECTION-C_F15_level_jump.jpg |
| SECTION-C_F16 | 108.33-108.38 | jerk/motion_jump | 2.2 px/frame vs local median 0.0 | SECTION-C_F16_motion_jump.jpg |
SECTION-C v13 review (16 Dec): frame count OK. F04 (15.8-17.9) footage dissolve, same as v12; F08/F09 robot-fleet chart rescale as the 2030 bar lands (designed zoom-out, unchanged since v7); others small chart landings. No action. Note: strip times vs ffmpeg -ss looked offset on this section; treat strip content, not times, as the reference.
