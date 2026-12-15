# The airborne medal

The five masters and 15 matching stems are stereo 48 kHz, 24-bit PCM. Each trio sums exactly to its master. Align sample zero to the segment start in coin_segments.csv. The rolling noise is centred, with two short room reflections. Both MP4s use the source picture. The sync copy reconstructs the five 1 kHz one-frame pops at the CSV leader positions. The clean copy removes them. All coin audio excludes speech and music.

## Playback checks

I reviewed the source and rendered picture at the transitions and listened to the muxed Foley. I removed premature air before the flick, softened the planet transitions and tightened the turbulence crests. The CSV lists isolated direct levels before reflections. All times below are segment seconds. A frame is 41.67 ms.

| File | Samples/channel | Cue and measured peak | Difference | Peak / 4× true peak |
|---|---:|---|---:|---:|
| seg1_open | 547200 | Nail 0.450 to 0.4496, ring 0.450 to 0.4742 | 0.4 / 24.2 ms | −10.00 / −9.37 |
| seg2_c12 | 403584 | Dawn swell 7.830 to 7.830 | 0 ms | −23.34 / −23.34 |
| seg3_p2b | 372000 | Close pass 5.192 to 5.1972 | 5.2 ms | −19.12 / −19.06 |
| seg4_p3b | 414000 | Edge 1.875 and 6.9167, face 4.090 | under 1 ms | −28.82 / −28.81 |
| seg5_p7 | 458016 | Exit 4.317 to 4.3049 | 12.1 ms | −23.49 / −23.46 |

The 18 supplied edge frames set the flutter envelopes. The largest isolated edge peak offset is 28.8 ms. Section C lasts 8.408 s per CSV. The unseen thumb release uses the requested estimate. The face glints, dawn, and near pass are chosen visual accents on continuous motion. Part Seven has no CSV edges. The rim disappears through the bottom of the image as the camera tilts up. The pieces before and after the pass have no impact sounds.

The flick combines the provided ping attack and a high-passed sliver of the ending strike. Short filtered fragments and damped plate frequencies around 10.5 and 18 kHz give the faces a faint metallic texture. All timing follows screen motion with natural pitch. The face sounds are an interpretation of residual vibration. The narration controls midrange attenuation. I prioritized subtlety under the voice and used the requested level range as a transient guide. The loudest 100 ms stereo RMS blocks measure −30.5, −34.6, −30.6, −40.7 and −35.4 dBFS, quieter than the stated short-term range. Part Three stays especially low.

No clipping or unintended clicks heard. All 42 distinct cue times had unique 50 ms waveform hashes. The nail and steel share one timestamp. Segment 1 falls to digital silence by 10.717 s and Part Seven by 4.698 s. All masters have zero first and last samples. Empty stems represent absent sound categories.

Run python coin_foley.py INPUT_FOLDER with both reference recordings, coin_reel.mp4, coin_segments.csv and coin_cues.csv. Requires NumPy, SciPy, SoundFile and FFmpeg.
