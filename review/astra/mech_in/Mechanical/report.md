# Exploded views • Foley mix

The clean preview contains Foley only. The sync preview adds two regenerated one-frame 1 kHz pops at reel frames 0 and 314. The narration controls a dip in the speech band. Each three-stem set sums exactly to its master. WAVs are stereo 48 kHz 24-bit PCM, aligned to segment start. I used the CSV durations for the masters (483,984 and 228,000 samples per channel) and whole video frames for reel placement.

The panel peaks at −22.00 dBFS (−21.91 dBTP), the actuator at −14.00 dBFS (−13.99 dBTP), measured with 4× interpolation. On playback I varied the short resonances and contact noise to distinguish the plastic stop, steel rollers and battery landing. I kept the turning air very low and left the labels silent.

The glass shares front EVA timing. Screw ticks follow cover travel. I placed the magnetic breakaway and encoder tick at their fastest frames, the ratchet at the flexspline speed peak and battery landing at frame 50. Internal tooth and roller timings are estimates. The frame and housing are stationary references. Slides use independent shaped friction noise. Brief damped modes and contact noise provide the clicks. Run python mechanical.py beside the input CSVs and original mech_reel.mp4.

## Timing measurements

Signed offsets in milliseconds for isolated sounds. Release and settle use the first and last samples above one 24-bit step. Motion and tick peaks use maximum absolute amplitude. The largest error was 10.58 ms against a 41.67 ms frame. The cue sheet also gives times, isolated event levels and stems.

| Segment | Part | Event | Frame | Offset ms |
|---|---|---|---:|---:|
| 1 | eva_front | travel · release | 0 | 0.041667 |
| 1 | cells | travel · release | 0 | 0.041667 |
| 1 | eva_back | travel · release | 0 | 0.083333 |
| 1 | backsheet | travel · release | 0 | 0.0625 |
| 1 | jbox | travel · release | 0 | 0.083333 |
| 1 | glass | travel · release | 0 | 0.020833 |
| 1 | eva_front | travel · fastest | 1 | -2.104167 |
| 1 | cells | travel · fastest | 1 | -1.854167 |
| 1 | eva_back | travel · fastest | 1 | -3.6875 |
| 1 | backsheet | travel · fastest | 1 | -4.041667 |
| 1 | glass | travel · fastest | 1 | -0.895833 |
| 1 | glass | glass clears lip · peak | 1 | 2.25 |
| 1 | cells | cell edge · peak | 2 | 0.291667 |
| 1 | jbox | travel · fastest | 3 | -0.25 |
| 1 | cells | cell edge · peak | 4 | 0.291667 |
| 1 | cells | cell edge · peak | 7 | 0.979167 |
| 1 | eva_front | travel · settle | 20 | -0.895833 |
| 1 | glass | travel · settle | 20 | -0.583333 |
| 1 | cells | travel · settle | 24 | -0.729167 |
| 1 | eva_back | travel · settle | 28 | -1.333333 |
| 1 | backsheet | travel · settle | 28 | -0.8125 |
| 1 | jbox | travel · settle | 32 | -0.916667 |
| 1 | jbox | plastic stop · peak | 32 | 0.833333 |
| 2 | cell | travel · release | 0 | 0.166667 |
| 2 | out | travel · release | 7 | 0.25 |
| 2 | cover | travel · release | 7 | 0.458333 |
| 2 | screws | thread release · peak | 7 | 0.395833 |
| 2 | cover | lip unseats · peak | 7 | 0.375 |
| 2 | pcb | travel · release | 8 | 0.9375 |
| 2 | fs | travel · release | 9 | 0.5 |
| 2 | screws | thread release · peak | 9 | 0.4375 |
| 2 | out | roller contact · peak | 9 | 0.666667 |
| 2 | cs | travel · release | 10 | 0.354167 |
| 2 | enc | travel · release | 10 | 0.333333 |
| 2 | rotor | travel · release | 11 | 0.458333 |
| 2 | wg | travel · release | 12 | 0.645833 |
| 2 | screws | thread release · peak | 12 | 0.916667 |
| 2 | stator | travel · release | 13 | 0.458333 |
| 2 | screws | thread release · peak | 16 | 0.895833 |
| 2 | out | roller contact · peak | 18 | 1.0625 |
| 2 | cover | travel · fastest | 21 | -2.291667 |
| 2 | screws | thread release · peak | 21 | 0.75 |
| 2 | pcb | travel · fastest | 22 | 1.083333 |
| 2 | enc | travel · fastest | 23 | -0.541667 |
| 2 | enc | encoder edge · peak | 23 | 0.291667 |
| 2 | cell | travel · fastest | 24 | 10.583333 |
| 2 | rotor | travel · fastest | 25 | 1.916667 |
| 2 | rotor | magnetic breakaway · peak | 25 | 1.666667 |
| 2 | stator | travel · fastest | 26 | 2.645833 |
| 2 | out | travel · fastest | 27 | -5.875 |
| 2 | screws | thread release · peak | 27 | 0.583333 |
| 2 | out | roller contact · peak | 27 | 0.833333 |
| 2 | out | roller contact · peak | 30 | 0.333333 |
| 2 | fs | travel · fastest | 31 | 5.208333 |
| 2 | fs | tooth release · peak | 31 | 0.458333 |
| 2 | fs | tooth release · peak | 31.264 | 1.625 |
| 2 | fs | tooth release · peak | 31.48 | 0.479167 |
| 2 | fs | tooth release · peak | 31.672 | 0.458333 |
| 2 | fs | tooth release · peak | 31.84 | 0.25 |
| 2 | cs | travel · fastest | 32 | -3.4375 |
| 2 | fs | tooth release · peak | 32.032 | 1.0 |
| 2 | fs | tooth release · peak | 32.272 | 0.458333 |
| 2 | fs | tooth release · peak | 32.584 | 0.541667 |
| 2 | fs | tooth release · peak | 32.992 | 1.083333 |
| 2 | wg | travel · fastest | 33 | -4.708333 |
| 2 | out | roller contact · peak | 37 | 0.3125 |
| 2 | wg | travel · settle | 45 | -0.645833 |
| 2 | wg | wave generator stop · peak | 45 | 0.8125 |
| 2 | stator | travel · settle | 46 | -0.854167 |
| 2 | rotor | travel · settle | 48 | -1.0 |
| 2 | out | roller contact · peak | 48 | 0.333333 |
| 2 | cs | travel · settle | 49 | -0.6875 |
| 2 | enc | travel · settle | 49 | -0.979167 |
| 2 | cell | travel · settle | 50 | -0.833333 |
| 2 | cover | travel · settle | 50 | -0.833333 |
| 2 | pcb | travel · settle | 50 | -0.833333 |
| 2 | cell | battery seat · peak | 50 | 0.9375 |
| 2 | fs | travel · settle | 61 | -0.833333 |
| 2 | fs | spline settles · peak | 61 | 0.291667 |
| 2 | out | roller contact · peak | 64 | 0.3125 |
| 2 | out | roller contact · peak | 87 | 0.1875 |
| 2 | out | travel · settle | 108 | -0.916667 |
| 2 | out | roller contact · peak | 108 | 0.3125 |
