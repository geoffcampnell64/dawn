# VO re-pace (14-15 Dec 2026): staged, not swapped

Builds on `review/vo_audit/report.md`. New tool `tools/vo/pace2.py` (generalised from `repace_proto.py`) re-paced all seven Parts from the ElevenLabs originals in `vo/<P>/prepace/` into **`vo_staging/<P>/`** (same layout as `vo/<P>/`: paced line mp3s with the same names, `lines.json`, `words.json`, per-line `Lnn.words.json`, `warp.json`, plus `pace2_log.json`). **`vo/` is untouched.** No paid calls, no commits, no render jobs, no motion code changed.

## What changed

- **Pauses come from the audio.** The ElevenLabs alignment is used only to name each boundary.
- **Pause targets follow the approved rule set** (report §5):
  - sentence 450-750 ms, longer before a longer next sentence, +150 ms after a sentence with a number, cap 900 ms;
  - clause 200-420 ms;
  - mid-phrase TTS hesitations over 250 ms are closed to about 100 ms.
- **Every breath leads its phrase.**
  - Added time always goes before the breath.
  - The breath ends 50-120 ms before the onset.
  - Breaths that trailed a line are removed, or moved to lead the next line.
  - A breath taken before the last 1-3 words of a sentence is moved to the next sentence.
- **Edit hygiene.**
  - Cuts only where the 10 ms level (200 Hz high-passed) is below -50 dB across the whole crossfade, and at least 47 ms before a speech onset.
  - 10 ms equal-power crossfades.
  - Gaps are filled with the pause's own quiet stretch, looped. The take's tone is the fallback; there is never digital zero. 509 of 580 inserts use the pause's own tone.
- **A second tier, logged, for spots with no such point.** It is still quiet (below -50 dB) but only 8 ms from the edge. 88 edits use it.
- **A third tier, the "dip"**, is used only for run-on sentence ends and breaths glued to a word. It cuts at the quietest point if that point is below -38 dB. 4 edits use it (see "Listen" below): 2 run-on sentence ends and 2 line-end breaths. The dips at the two line ends are at -59 and -65 dB, so they are quiet anyway.
- **No consonants are treated as breaths.**
  - Word-final /sh/ /s/ /dz/ and aspirated /t/ look like breaths to the frame detector.
  - pace2 accepts a breath only if its peak is at most -34 dB and its median at most -38 dB.
  - It never replaces anything above -42 dB with tone. This guard caught "one at a [t]ime" in P3 L75.
- **Initials** ("I. J. Good") are not sentence ends.
- **Line layout.**
  - Each line keeps its acoustic onset where it is now, inside the paragraph window: 1.1-1.5 s between lines, 1.6-2.0 s before a topic turn (`TURNS`).
  - Fixed lines: Part titles and the line after them, and P1 L1, L3, L5 (the OPENING join), L15, L17 (cards) and L19 (card gap).
  - Copied unchanged: L1, L3, L15, L17 and the Part titles.
  - The cold open (`vo/P1/coldopen`) is not touched.
- **`warp.json` keeps the current convention:** prepace clock to new clock.
  - It holds line starts/ends, every word start/end and every splice anchor.
  - In P1-P6 every prepace word maps onto its new word exactly (0 of 6458 off by more than 5 ms). P7 has 21 words off, all in L139. On the old clock `prepace/lines.json` overlaps L137 and L139; the current `warp.json` has the same 21.
- **`lines.json` durations** are ffprobe durations, as `vo_layout.py` and `pace_all.py` use. They run about 45 ms longer than the decoded audio because of mp3 padding, which was already true.

### Today's script changes
- **P1 L19 (re-recorded 14 Dec 23:09).**
  - `gen_lines.py` wrote the raw take to `vo/P1/L19.mp3`, so a prepace copy was needed. It is staged as `vo_staging/P1/prepace/L19_d2.mp3` (+ `.words.json`), and pace2 paces from it.
  - The warp's old clock stays the M2 take (`prepace/L19.mp3`), so old-clock numbers still map. 107 of 114 words are matched by LCS. The 7 new words ("whose forecasts have mostly held so far") have no old-clock anchor.
  - Start is kept at 220.711. Duration is 40.13 s (was 40.07).
- **P3 L83.**
  - "Expert forecasts, read against this timeline, then give a string of firsts." is cut at 5.091 s of `prepace/L83.mp3`, in the pause after "firsts.". The line now starts "Around" at 0.109 s.
  - Duration is 27.10 s (was 33.18). The cut words collapse onto the new line start in `warp.json`.
  - **Motion needs one fix before P3B renders.** `motion/src/p3b/Firsts.tsx` calls `wl('L83', 'Expert' / 'timeline,' / 'read')` and will throw. `P3B.tsx` `L83_AT` should be checked too. I did not touch motion.

## Metrics: before (film v4 / current `vo/`) → after (`vo_staging/`)

Measured with the audit's detectors (`review/vo_repace/verify.py`, which uses `review/vo_audit/analysis/common.py`). Output: `metrics.json`, `exceptions.csv` (film-v4 times).

| Part | stutters | trailing breaths | sentence pause med/p90/max (ms) | clause med (ms) | clicks: steps > -30 dBFS at edits | digital-zero gaps | Part end (s) | max line-start shift (s) |
|---|---|---|---|---|---|---|---|---|
| P1 | 33 → 0 | 13 → 1* | 665/1271/1444 → 700/833/905 | 295 → 285 | 22 → 0 | 41 → 0 | 462.3 → 458.5 | -3.74 (L11) |
| P2 | 37 → 0 | 22 → 0 | 680/1197/1435 → 655/774/895 | 335 → 315 | 26 → 0 | 55 → 0 | 548.6 → 537.0 | -11.00 (L61) |
| P3 | 22 → 0 | 6 → 0 | 740/1315/1495 → 745/850/905 | 304 → 309 | 15 → 0 | 48 → 0 | 516.2 → 498.1 | -18.21 (L88; 5.1 s is the L83 cut) |
| P4 | 21 → 0 | 4 → 0 | 770/1199/1485 → 745/826/844 | 314 → 314 | 14 → 0 | 28 → 0 | 284.5 → 276.4 | -7.59 (L101) |
| P5 | 19 → 0 | 7 → 0 | 735/1365/1484 → 739/840/895 | 315 → 304 | 12 → 0 | 26 → 0 | 326.1 → 316.6 | -8.59 (L119) |
| P6 | 14 → 1† | 3 → 0 | 764/1066/1465 → 714/825/864 | 294 → 304 | 9 → 0 | 25 → 0 | 265.8 → 258.6 | -7.21 (L133) |
| P7 | 19 → 0 | 5 → 0 | 674/1140/1324 → 705/811/884 | 339 → 304 | 14 → 0 | 24 → 0 | 253.9 → 246.2 | -5.81 (L147) |

How the columns were measured:
- Stutters before and trailing breaths before are the audit's counts (`vo_suspects.csv`).
- Stutters after count any edit that cuts into sound before an onset, plus any short burst an edit split from the word it ran into.
- 46 short bursts sit next to edits but are the takes' own word-final releases. The source check shows they were followed by a pause in the original too.
- Sentence pauses over 900 ms: 5 measure 905-914 ms against an 900 ms target. That is measurement tolerance.
- Line gaps (acoustic) median 1.50-1.82 s, inside 1.1-1.5 s plus the +0.5 s at turns. Titles and the P1 opening keep their hand-set gaps.
- Two steps > -30 dBFS next to edits (P3 L69 19:10.0 and P3 L77 21:40.7) are mouth clicks in the takes themselves, at the same level in the source.
- **\*** P1 L5 "homes." (1:36.4, the end of Section A's L5): a breath-like tail glued to the word with no dip, so it cannot be separated. Probably the word's own /z/ release. Left as is.
- **†** P6 L129 "come down. Superintelligent" (38:21.1-38:21.8): the take runs the two words together. The pause is opened at a -43 dB dip, so the last 10 ms of "down" fade into the tone. It is listed for listening, not hidden.

### The film gets shorter: 66 s in total (44:46 → about 43:40)
- **Why:** pauses drop from pace.py's 875 ms median to about 700 ms, and the line gap is capped at 1.5 s, so each line ends 0.5-3 s earlier and later lines follow.
- **What this means for the picture:**
  - Cues follow `words.json`/`warp.json`.
  - Section lengths shrink: P2A/P3A frame counts already read `lines.json`.
  - Music and footage holds that are timed in absolute seconds need a check.
- **To keep the picture closer:** widen the line-gap cap, for example to 2.5 s. That breaks the approved 1.1-1.5 s rule, so it is Geoff's call.

## The six in-take hesitations (film v4) and P2 L51 / L53

| film v4 | line | was | now | spot |
|---|---|---|---|---|
| 4:40.7 | P1 L23 "to finish." | alignment misread; really the 705 ms pause after "finish." with the breath trailing | 522 ms, breath leads "Many" | 2 |
| 13:19.1 | P2 L51 "touch it." | same misread; 595 ms pause after "it." + stutter "Se-nsors" | 696 ms, breath leads "Sensors", no stutter | 5 |
| 13:59.3 / 14:00.2 | P2 L53 "a real look at it." | 795 ms breath before "it."; "it." glued to "A team" | gap before "it." closed to 100 ms (quiet cut 10 ms before "it."); 680 ms pause opened after "it." at a -46 dB dip; the breath moved there to lead "A team" | 6 |
| 27:28.0 | P4 L95 "of it." | 725 ms gap | 166 ms | 11 |
| 38:14.3 | P6 L129 "a degree." | 655 ms gap | 100 ms | 17 |
| 38:21.1 | P6 L129 "come down." | 635 ms gap, then a run-on into "Superintelligent" | 100 ms; 629 ms opened at the -43 dB dip | 18 |

What's left: "it." in L53 is still the take's own 70 ms "it". If it still sounds swallowed in spot 6, that line is the one re-record candidate (as in the audit). Spot 18 is the only other edit made in audible sound.

## Listen (director's ear)

1. **`spots.mp3`** (5 min; list in `spots.md`): 20 spots, each before → beep → after. They are the worst audit stutters (I. J. Good, "Su-perintelligence", "Si-nce", ...) plus the six hesitations. Spots 6 and 18 matter most.
2. **Other dip-tier edits:** P3 L85 (24:41.3) and P4 L99 (29:35.2). These are line-end breaths after "beat." and "heat.", cut at -59 and -65 dB and moved to lead L87 and L101.
3. **Not edited.** These mid-phrase pauses of 255-345 ms have no quiet point and are mostly natural breath pauses:
   - 5:34.1, 11:22.3 (P2 L46 "itself to [breath] kill."), 14:30.0, 18:09.7, 18:13.1, 21:07.3 ("one at a time", where the aspirated /t/ is protected), 21:59.5, 32:45.2, 39:04.6, 39:44.1, 40:50.0.
4. **Whole Parts:** `P1_new.wav` … `P7_new.wav` (16-bit, gitignored).

Section A: the L5 split (`voxelCam` `L5_SPLIT`, 573/24 s on the old take) maps to 24.417 s in the new L05, where the level is -97 dB, so it is still clean. L7-L13 move by up to -3.7 s on the Part clock; `warpA.ts` rebuilds from `lines.json`/`warp.json`.

## Swap (NOT run)

```
bash tools/vo/swap_staging.sh            # all Parts; or: bash tools/vo/swap_staging.sh P2 P3
```

What it does:
- Backs up each `vo/<P>/` to `vo/_pre_repace_1214/<P>/`. It refuses if that backup already exists.
- Moves in the staged line mp3s, their `Lnn.words.json`, `lines.json`, `words.json`, `warp.json` and `pace2_log.json`.
- Moves `vo_staging/P1/prepace/L19_d2.*` into `vo/P1/prepace/`.

Undo: `rm -r vo/<P>; mv vo/_pre_repace_1214/<P> vo/<P>`. The script was tested on a scratch copy of P1.

After the swap:
1. Fix P3B's L83 cues.
2. Re-render every section of P1-P7 (SECTION-A/B/C, P2A, P2B, P3A, P3B, P4, P5, P6, P7). OPENING and COIN-END are unchanged. The SECTION-A job copies `vo/P1/L05-L13.mp3` itself.
3. Run `assemble_film_v3.sh`.

Re-running pace2 after the swap is idempotent: `python3 -I tools/vo/pace2.py /home/user/Dawn all` writes to `vo_staging/`.

## Files
- `tools/vo/pace2.py`: the re-pacer.
- `tools/vo/swap_staging.sh`: the swap step.
- `review/vo_repace/verify.py`: the metrics.
- `review/vo_repace/make_listen.py`: the listening files.
- `metrics.json`, `exceptions.csv`, `film_v4_map.json` (film-v4 offsets taken from the audit's film map, whose scratch copy is gone).
- `spots.mp3`, `spots.md`, `P*_new.wav`.
