# S2b risk arc (music_v8), 15 Dec

- Park shot (P2-010b) ends at P2A 112.145 (IN_SIM; render cut seen at 112.17). Takeover and lost-control future all sit before it.
- music/stingers_v8.json S2b@P2A is mode "arc" (tools/edit/music_track.py): fade-in 1.0 s at 96.40; swell 98.27-98.95 peaks 13.5 dB under the voice (bed +3, incl. lift); no dead stop; sustain from 100.40 at 17.0 dB under the voice, steady; 2 s fade 112.15-114.15 (ends before S3@P2A at 116.60).
- Take edit (editing only, no generation): ST-RISK-A_v1.mp3 lead-in+swell 6.16-10.05 s (cut before the take's dead stop at 10.10), then the steady rub 3.6-7.5 s looped 6x, 1.5 s phase-matched crossfades (first splice 0.45 s). Rendered stem: spectral-flux peaks only in the swell (98.3-99.5); none after 100.4, no repeated attack. Sustain breathes about 4 dB (-40..-44 dBFS) with the loop period; no jump.
- Lift: lift_db 1.5 on all stingers. Gap stingers cap bed +4.5; under-stingers S2a, S5 levelled to target then +1.5.
- Stem rebuilt: review/music/stems/music_v8.wav (2615.958 s, P7 +2.291667 shift); report music_v8.txt/.log.
- review/v8/stingers_preview.mp4 remade (17 MB, 133.6 s): picture renders/FILM/Dawn_20261215_1421_720p.mp4, narration + Foley scratchpad voice_v7.flac + foley_v7.flac, music = new stem. Clip windows (film s) recovered from the old file by picture matching: S2b is now P2A 94 to 115.145 (film 548.67-569.82); other 7 kept (16 s each). Old file overwritten.
- Contrast (voice_newclock.flac vs stem + astra_gfx_newclock.flac +3 dB, exempt: Section A crescendo, S2b swell 97.4-100.45): median 16.8 dB, 2 FAIL (1740.7-1745.2 s, 2299.1-2302.1 s; both away from S2b). 58 listen spans, one in the arc: 556.8-560.9 s worst 7.0 dB (the Astra lattice Foley over the takeover; stem alone there is median 20.6 dB, worst 5% 15.4).
- Used astra_gfx_newclock (P7-shifted) instead of the v7t file, which is 2.29 s short for P7.
