# OPENING v15: new cold open (L1 to "coin flip." + L2), 14 Dec

Files: `OPENING_v15_preview.mp4` (half scale, VO + fitted score + burst ticks), `coin_hang_sheet.jpg` (one frame every 0.5 s from "coin" to the burst, labelled with the word being spoken), `coldopen.diff` (motion/src + tools; applies to master a316714, checked with `git apply --cached --check`).

## Timings (opening clock, 24 fps)
| | v14 | v15 |
|---|---|---|
| coin enters ("around" cut, CUT.coin) | 24.08 s (f578) | same |
| L01 stops | runs to "there." | cut at 26.417 s (L01 17.42 s), 3-frame fade from L01 17.29 s |
| L02 starts | none | 26.583 s (f638), 0.54 s after "flip." (word end) |
| L02 split, after "lives?" | none | at L02 4.208 s, +0.5 s pause: "This" at 31.48 s |
| burst starts | 28.40 s on "well" (f682) | 34.21 s on "in (time)" (f821) |
| title cut into the Earth | 33.13 s (f795) | 38.92 s (f934) |
| L15 (title spoken) | 33.63 s | 39.42 s |
| L17 (Part One) | L15 + 5.6 = 39.21 s | L15 + 4.6 = 44.00 s |
| **OPENING length** | **1044 f = 43.50 s** | **1160 f = 48.33 s (+4.83 s)** |

The Wells lead-in (L1 = 9.0 s) and everything before the coin are unchanged. The Part One card exit (CARD_E = L17 + 2.18, A_IN, CARD_N, END = L17 + 4.3) keeps the same timing relative to L17.

## Word checks (measured on the rendered VO)
- "flip." ends at 17.04 s in words.json, but its release is audible to 17.28 s. From 17.29 s there is digital silence (−87 dB) until "This" at 17.80 s. The cut at 17.42 s and its fade both fall inside that silence, so nothing is clipped and no "Th…" leaks in.
- The audible gap from the end of "flip." to "Will" is about 0.32 s (the 0.55 s is counted from the words.json end). If it feels rushed, set `L2V.lead` to 0.75.
- "lives?" is audible to 3.86 s and "This" starts at 4.38 s (words.json: 4.08 / 4.40). The split at 4.208 s lands in digital silence, so the pause is now about 1.0 s audible (0.82 s by the word timings).
- "in" starts at 34.20 s and the burst at 34.208 s. "and it lands well." (35.12 to 36.20 s) plays over the flashes, and "well." ends 3.2 s before L15, the same gap as v14's "there.".

## Coin (open/coin_cont.mp4, 256 frames = 243 to the burst + 13 of the burst's first beat)
- The previous agent's clip had the right length (256 frames). Its code was lost, so I rebuilt `coin_remap.py` and regenerated the clip into the main tree. The result is near-identical to the previous agent's clip (mean frame difference below 0.5/255 from about 2 s on), and coin_cont_v14.mp4 is kept.
- Remap: the entry speed is kept at v14's flick (2.5x) and the deceleration shape is solved from it (P = 6.51), so the coin slows by "coin flip." and then hangs through L2 at about ¼ speed. LAST = 133, VE, TAU and the push into the 720 px circle are unchanged. Its frame 243 matches v14's frame 104 (diff 0.4/255), so the burst's first circle (burst/x_coin_end.png) still lines up.
- The 96 fps tail now starts at render frame 56 (v14: 112), because the slow part starts earlier. Re-make it with: `ffmpeg -i P1-004_v01.mp4 -vf "trim=start_frame=56:end_frame=139,setpts=PTS-STARTPTS,minterpolate=fps=96:mi_mode=mci" TAIL96.mp4`
- What the sheet shows: heads on "flip.", tails (the skulls) through "which way it lands … lives?", edge-on on "This", then the coin rolls back to heads by "voice" and is square on "in time". No repeated frames, and no interpolation artefacts in the frames checked.

## Score and SFX (tools/edit/mix_opening.py)
- The cut times now come from `L2V` and `CUT.flip` in OpeningFull, and the 22 burst ticks follow the new burst (34.75 to 38.79 s).
- Score fit: same arguments (LEAD 0.275). The script adds `title cut − (33.40 − LEAD)` = 5.79 s of the pre-burst pad by crossfading back in the score (2.5 s, equal power). It picks the jump point by matching chroma and level (27.08 → 21.28 s score clock, opening 26.8 s, just after L02 starts; match 0.95, level change under 2 dB). The burst run-up and the title hit are untouched. The hit lands at 38.96 s, 40 ms after the cut, the same offset as in v14. The fitted score is 48.33 s long, the same as the picture.
- render_queue/held/9r0_OPENING_v15.sh: its audio steps work unchanged, so I did not edit it further.

## For Geoff
- **Title hold:** with 1.0 s taken off, the title fades in on L15 (39.4 s), is fully up from 41.1 s, and starts to fade at 41.8 s, about 0.2 s after "era." ends. It is fully readable for only about 0.7 s, against 1.7 s in v14. Worth a look in the preview.
- Continuity at the join: OPENING's last frame matches teacher clip frame 23 (diff 2.6/255, about the clip's own frame-to-frame change), and SECTION-A picks the clip up at frame 24. The join stays continuous.
- `npx tsc --noEmit -p .` passes.
