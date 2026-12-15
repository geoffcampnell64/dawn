# render_check.py - automatic QA for rendered film sections

    python3 -I tools/qa/render_check.py <section.mp4> <SECTION_ID> <out_dir> [--expect-frames N] [--allow allow.json]

Needs ffmpeg and numpy. Decodes 240x135 grey video and 16 kHz mono audio (about 100 s for a 110 s section).
Writes `<out_dir>/<ID>_qa.json`, `<ID>_qa.md` and one 5-frame strip JPG per flag (each frame 320 px wide,
centred on the moment). Exit code 1 if any non-allowed flag, else 0.

`allow.json`: `[[start_s, end_s, "reason"], ...]`. Flags overlapping a window stay in the report, marked
`allowed: reason`, and are not counted in `n_flags`.

## Flags (type/label)
- integrity/frame_count, no_audio, av_duration: frames differ from --expect-frames; no audio stream; audio and video duration differ by more than 1 frame.
- short_shot: interior shot shorter than 12 frames (cut = frame diff far above the diff distribution and 3x its neighbours).
- flash/flash_frame: one frame unlike both neighbours while the neighbours match each other. flash/luma_spike: mean luma jumps >45 for one frame.
- black/black_frames: run of frames with mean luma <3 and max <24 (a dark but lit scene is not flagged).
- freeze/freeze: 8+ identical frames inside a moving shot (motion before and after, no cut).
- stutter/twos_like: isolated duplicate frames at period about 2 over <2 s, likely a deliberate "on twos" stroke.
  stutter_alternating: same, longer or irregular, period <2.6. stutter_dup_frames: a hold every N frames (e.g. 25->24 conform). Detail gives period, regularity, span.
- jerk/motion_jump: global translation (FFT phase correlation) jumps >3x the local median and >2 px/frame at 240 px, not at a cut. Zoom is not measured directly. Animated charts/UI where elements appear can false-positive: check the strip.
- audio_click: sample step >30 dB above local (+-10 ms) high-passed RMS and >0.05 FS.
- audio_dropout: 0.25 s or longer of digital silence with sound (> -50 dBFS median) on both sides. Gated narration pauses also trigger this.
- audio_level_jump: 50 ms RMS changes >10 dB within 100 ms, not near a cut. To ignore speech syllables it must also hold: 0.5 s medians either side differ >14 dB and both sides louder than -36 dBFS.

Thresholds are constants/literals in the script; tuned on SECTION-C_v12 (16 flags).
