V8 GRAPHICS FOLEY   /   PART 1   /   REELS 01–07

Use the 19 WAVs together in one folder and preserve their names and leading silence. Each begins on the first pop position. No pop, narration, music or reference audio was copied to the WAVs. Reel 08 belongs to a separate delivery.

Picture and sound
The five supplied groups share a single renderer. Warm contacts use short wood resonances and felt damping. Machine contacts use brighter modes and a shorter, harder excitation. The minds use a D–A–E–F# glass family, slight detuning per voice, a bowed air component, and grains for large counts. The drift version lowers one partial by 50 cents. A time-varying band rejection follows the supplied word intervals. The mix leaves headroom for final balancing.

537 candidate cues plus 52 explicit exclusions across 106 segments. 516 cue groups voiced. The remaining 21 were optional, visually still, redundant, text or paper. R02-01, R02-11, R02-16, R04-03 and R05-13 are intentionally silent. The end of R03-04 is silent before section time 123.9 s. The six specialists appear as phone icons, so they have small taps. The early lattice cue still shows a paper. The later branch cue in R04-15 showed no clear motion within its search window. Repeated actions within a cue are timed from its duration and available counts, with density approximated for crowds.

Checks
All 19 files are 48 kHz stereo 24-bit integer PCM. Length error is zero samples against the rounded frame spans. All 106 leaders and tails contain only zeros. Maximum file size is 27,288,044 bytes. Highest sample peak is -19.00 dBFS and estimated 4x true peak is -18.72 dBTP. No clipping. Event boundaries have fades. The first 50 ms of the printed mix at each of the 516 group onsets gave 516 distinct hashes. Component variations use seeded random excitation, pitch and damping. No audible edit clicks were identified in the spot checks.

Sync limits
All source frames were decoded. Motion estimates use cropped grayscale frame differences at 240 by 136, with cue contact sheets and manual adjustments. 106 group starts moved from the original cue frame, by at most 12 frames. The cue sheet measures the first sample above -75 dBFS in each isolated event after speech EQ relative to its selected picture frame. All 516 are within 28.5 ms (one frame is 41.67 ms). Motion can include unrelated changes. This checks placement against the selected frame, not independent identification of each object or sub-hit. Muxed narration previews were watched and heard in samples across all seven reels, not continuously.

Files
parts.csv gives final WAV measurements. cues.csv lists voiced groups, with zero-based segment frame numbers and sample offsets from the beginning of each part. omissions.csv lists unvoiced cues. Source files are included for reuse. To reproduce, extract the five original folders beside the scripts, install NumPy, SciPy, Pillow and FFmpeg, then run python scan.py, python check.py, bash run and python qa.py in sequence. The optional bash mux creates local reference previews only. The score has one row per segment in the supplied order and one token per Astra cue. A dash leaves the cue silent.
