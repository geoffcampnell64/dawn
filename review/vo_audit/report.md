# VO audit: stutters, breaths, pauses (14 Dec 2026, film `Dawn_master_20261214_2000.mp4`)

Read-only audit. Nothing in `vo/`, `motion/`, `tools/` was changed. Everything here is in `review/vo_audit/`.
Method: signal analysis of all 80 line takes (pre-pace originals `vo/<P>/prepace/` vs paced `vo/<P>/`), 10/25 ms frames on a 200 Hz high-passed signal, plus chunked cross-correlation of every paced line against the film audio. Film times below come from the measured film positions.

## 1. Verdict

| Note from Geoff | Cause (measured) | Count | Fix needs a re-record? |
|---|---|---|---|
| 1. Stutters, mid- and end-of-sentence | `tools/vo/pace.py` cuts at the *aligned* word end + 60 ms. ElevenLabs alignment is 30-100 ms late, so 153 of 254 cuts land **inside the first sound of the next word**: a 5-108 ms fragment of that word plays, then 100-760 ms of inserted digital silence, then the whole word ("Su- … Superintelligence"). Also 3 cuts split a word tail, 7 split a breath, 2 split "I. J. Good", and every cut is a hard edit with no fade (12 clean-position cuts still click). Separately, 6 ElevenLabs takes put a 0.65-0.8 s pause **before the last word** of a sentence ("look at … it."), which reads as an end-of-sentence stutter. | 165 cut events + 6 TTS pre-final pauses | No (edit fix) |
| 2. Breath at the end of a sentence | In the takes the breath already sits right before the next sentence. pace.py inserts its silence **after** the breath (the cut is at aligned-end + 60 ms, and the alignment's "." spans the breath), so the breath now ends the previous sentence. | 54 at cuts + 6 at line ends = 60 | No |
| 3. Some pauses too long | ElevenLabs alignment folds each sentence pause into the "." character: sentence-final words are aligned 800 ms long (median) vs 160 ms for other words, so pace.py saw an 80 ms gap where the take already had about **575 ms**. It then added up to 760 ms on top. Result: sentence pauses median 875 ms, 78 over 1.2 s (max 1.50 s at cut points, 1.66 s as heard), often longer than the 1.25 s paragraph gap between lines. The 12 Dec pacing evaluation (`docs/pacing_eval_20261212.md:7`, "gap between sentences 0.05-0.15 s") measured the alignment, not the audio. | 88 pauses over 1.15 s | No |

**Re-records: none required.** 248 of 254 sentence boundaries have at least 20 ms below −50 dB to cut in. The 6 that don't are pace.py artefacts (I. J.) or TTS pre-final pauses that can be fixed in the edit. One optional re-record, to decide after listening to the edit fix: **P2 L53 "…a real look at it."** (14:00). The take's "it." is a 50 ms blip glued to the next sentence after a misplaced breath.

## 2. Root causes (file:line)

| # | Where | What it does | Effect |
|---|---|---|---|
| R1 | `tools/vo/gen_lines.py:94-104` (`words_from`) | A word's end is the end time of its last character, and the "." character's time span covers the pause (and the breath) that follows it. | Sentence-final words are aligned 800 ms (median, n=250) vs 160 ms for other words. Aligned gap after a sentence is 80 ms, but the real acoustic pause is 575 ms (p10 445, p90 692). |
| R2 | `tools/vo/pace.py:28-30` | `gap = next.start - e`, `extra = target - gap`. Trusts R1's gap. | About 0.3-0.76 s is added on top of a pause that already existed. Median 875 ms, max 1.5 s. |
| R3 | `tools/vo/pace.py:32` | `cut = e + min(gap, 0.06)`, i.e. aligned end + 60 ms, never checked against the audio. | 114 cuts land in the next word's onset (level at cut > −36 dB), 39 more in its onset ramp, 3 in a word tail, 7 through a breath. |
| R4 | `tools/vo/pace.py:40-43` | `atrim` + `anullsrc` + `concat`: hard cuts into **digital zero**, no fades, no room tone. | Click or step at every edit (median sample step −34 dBFS, 101 of 241 louder than −30 dBFS). About half the takes have a −50 to −58 dBFS low-frequency floor, which switches off and on at each pause. |
| R5 | `tools/vo/pace.py:27` | Sentence end = any token ending in `.?!`. | "I. J. Good" (P1 L13) gets 746 ms after "I." and 140 ms after "J.". |
| R6 | ElevenLabs v4 takes (not code) | 6 sentences carry their pause before the final word, and about 24 more have 0.3-0.6 s mid-phrase pauses (mostly with a breath). | End-of-sentence stutter feel: P1 L23 4:40.7, P2 L51 13:19.1, P2 L53 13:59.3, P4 L95 27:28.0, P6 L129 38:14.3 and 38:21.1. |
| R7 | `tools/vo/pace_all.py:19-20,80` | Line gap of 1.0 s (file) + the takes' own head/tail = 1.12-1.59 s acoustic. That is shorter than many in-line sentence pauses after R2. | The pause hierarchy is inverted: sentence pauses can be longer than paragraph pauses. |

Checked and **not** a cause:
- Line overlaps or truncation at section ends: none. Every line plays complete and once, and the film matches the vo/ files (chunk NCC ≥ 0.9).
- Time-stretching: none anywhere.
- Section joins: 10 ms fades (`assemble_film_v3.sh:28`), no VO across them.
- The Section A L5 hold (Remotion `trimBefore/trimAfter`, `SectionA.tsx:58`): its split at 26.333 s into L05 is in −97 dB silence, so it is clean.
- Paced files are bit-for-bit what pace.py's logic predicts: correlation 1.000 on all 80 lines.

## 3. Counts per Part

| Part | pace cuts | onset clipped | onset ramp | tail split | breath split | click | I. J. | trailing breath (cut) | trailing breath (line end) | pause >1.15 s | TTS mid-phrase pause | total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | 47 | 20 | 6 | 2 | 3 | 2 | 2 | 12 | 1 | 15 | 4 | 67 |
| P2 | 56 | 28 | 6 | 1 | 2 | 3 | 0 | 20 | 2 | 12 | 8 | 82 |
| P3 | 47 | 17 | 5 | 0 | 0 | 2 | 0 | 5 | 1 | 24 | 2 | 56 |
| P4 | 28 | 11 | 10 | 0 | 0 | 1 | 0 | 3 | 1 | 10 | 5 | 41 |
| P5 | 26 | 13 | 6 | 0 | 0 | 0 | 0 | 7 | 0 | 13 | 3 | 42 |
| P6 | 26 | 10 | 4 | 0 | 0 | 2 | 0 | 3 | 0 | 6 | 5 | 30 |
| P7 | 24 | 15 | 2 | 0 | 2 | 2 | 0 | 4 | 1 | 8 | 3 | 37 |
| **all** | 254 | 114 | 39 | 3 | 7 | 12 | 2 | 54 | 6 | 88 | 30 | 355 |

Confidence:
- High: onset clipped with a fragment ≥ 15 ms, tail split above −50 dB, breath split, I. J., over-long pause. Two of these were checked in the film audio itself: 28:18.2 and 14:00.2.
- Medium: onset ramp, click, TTS mid-phrase pause, line-end breath.

Full list with film time, evidence and confidence: **`vo_suspects.csv`** (355 rows).

### Breaths per Part (as heard)

| Part | leading (speech within 200 ms) | trailing at sentence/clause ends | trailing at line ends | trailing breaths created by pace.py |
|---|---|---|---|---|
| P1 | 45 | 13 | 1 | 12 |
| P2 | 45 | 20 | 2 | 20 |
| P3 | 45 | 8 | 1 | 5 |
| P4 | 18 | 5 | 1 | 3 |
| P5 | 29 | 10 | 0 | 7 |
| P6 | 21 | 8 | 0 | 3 |
| P7 | 22 | 7 | 1 | 4 |

Trailing breaths by film time (`*` = at a line end):

| Part | n | film times (mm:ss) |
|---|---|---|
| P1 | 13 | 1:36.4*, 1:42.6, 1:45.2, 1:54.7, 3:06.3, 3:11.4, 3:24.1, 3:35.5, 4:35.9, 4:52.1, 5:02.1, 6:32.9, 7:29.1 |
| P2 | 22 | 7:48.1*, 9:53.9, 10:03.2, 11:09.0, 12:14.0, 12:28.9, 12:34.2*, 12:57.1, 13:19.9, 13:34.9, 13:44.7, 13:50.2, 14:00.2, 14:06.0, 14:09.5, 14:14.3, 14:33.3, 14:44.9, 14:50.0, 14:56.2, 15:13.7, 16:46.9 |
| P3 | 6 | 19:53.2, 20:40.2, 24:41.6*, 24:56.2, 25:03.9, 25:13.1 |
| P4 | 4 | 26:34.4, 27:22.9, 29:35.7*, 29:46.5 |
| P5 | 7 | 31:04.5, 31:11.9, 31:22.2, 32:19.5, 32:34.5, 33:04.5, 33:37.1 |
| P6 | 3 | 36:04.1, 36:29.6, 38:04.7 |
| P7 | 5 | 40:38.4, 40:43.8, 40:51.8, 42:00.1, 42:35.6* |

### Worst stutters (largest fragment of the next word before the pause)

| film | Part line | boundary | fragment before pause | inserted silence |
|---|---|---|---|---|
| 28:18.2 (1698.3 s) | P4 L97 | approve. / Superintelligence | 108 ms | 140 ms |
| 18:03.1 (1083.2 s) | P3 L67 | solved. / Since | 94 ms | 680 ms |
| 32:44.5 (1964.6 s) | P5 L111 | kilns. / What | 92 ms | 220 ms |
| 17:08.2 (1028.3 s) | P3 L65 | combined. / Science | 82 ms | 520 ms |
| 25:13.1 (1513.2 s) | P3 L87 | thirties. / Slowing | 80 ms | 720 ms |
| 3:19.2 (199.2 s) | P1 L13 | I. / J. (mid-name) | 79 ms | 746 ms |
| 32:59.5 (1979.5 s) | P5 L111 | processes. / Chemical | 79 ms | 746 ms |
| 28:39.9 (1720.0 s) | P4 L97 | lines. / Robots | 78 ms | 680 ms |
| 38:21.8 (2301.8 s) | P6 L129 | down. / Superintelligent | 77 ms | 140 ms |
| 10:18.3 (618.4 s) | P2 L43 | threat. / Then | 75 ms | 140 ms |
| 38:15.0 (2295.1 s) | P6 L129 | degree. / In | 71 ms | 746 ms |
| 9:11.7 (551.8 s) | P2 L41 | be. / Or | 69 ms | 180 ms |
| 39:09.3 (2349.3 s) | P6 L131 | air. / Rain | 68 ms | 100 ms |
| 8:29.5 (509.6 s) | P2 L39 | outside. / Even | 67 ms | 220 ms |
| 15:47.3 (947.3 s) | P2 L59 | start. / Levies | 67 ms | 220 ms |
| 13:20.0 (800.0 s) | P2 L51 | it. / Sensors | 66 ms | 260 ms |
| 14:00.2 (840.2 s) | P2 L53 | it. / A | 61 ms | 746 ms |
| 27:22.9 (1643.0 s) | P4 L95 | forty. / Solar | 60 ms | 720 ms |

Other high-confidence events:
- Word tail split from its word: 2:51.2 P1 L11 "stops." (cut between /p/ and /s/), 6:19.9 P1 L29 "companies.", 13:03.8 P2 L51 "are.".
- Breath split in two by the inserted silence: 3:35.6, 5:02.1, 6:32.9, 9:54.0, 15:13.7, 40:38.5, 42:00.2.

## 4. Pauses as heard (ms; acoustic silence + breath)

| Part | rate w/s | sentence n | median | p90 | max | >1.2 s | clause n | median | p90 | mid-phrase ≥300 ms | paragraph gap median (s) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P1 | 2.84 | 61 | 820 | 1310 | 1460 | 16 | 73 | 330 | 460 | 4 | 1.21 |
| P2 | 2.89 | 74 | 790 | 1261 | 1660 | 11 | 74 | 345 | 511 | 8 | 1.27 |
| P3 | 2.79 | 60 | 945 | 1371 | 1580 | 22 | 73 | 320 | 460 | 2 | 1.27 |
| P4 | 2.70 | 37 | 850 | 1354 | 1500 | 8 | 39 | 330 | 442 | 5 | 1.29 |
| P5 | 2.73 | 34 | 1105 | 1481 | 1550 | 15 | 51 | 330 | 460 | 3 | 1.26 |
| P6 | 2.80 | 33 | 860 | 1424 | 1610 | 6 | 30 | 310 | 455 | 5 | 1.24 |
| P7 | 3.06 | 29 | 890 | 1294 | 1490 | 8 | 35 | 370 | 466 | 3 | 1.32 |

Line and section gaps (acoustic, from the film):

| gap type | median | range |
|---|---|---|
| paragraph (line to line) | 1.25 s | 1.12-1.59 s; P1 Section A 1.79 and 2.27 (hand-set) |
| topic turn (`TURNS`) | 1.87 s | 1.77-2.00 s |
| around Part titles | 3.0 s | 2.45-3.35 s |
| P6 → P7 join | 5.82 s | intended (card) |

Outliers:
- Sentence pauses > 1.2 s: 86 of 328 (they sit above the paragraph gap).
- Clause pauses: fine (median 330 ms).
- Mid-phrase pauses ≥ 0.3 s: 30, listed in the CSV as "TTS mid-phrase pause".

## 5. Rule set (research-based, tunable; all values are acoustic pause = end of audible speech to next onset, breath included)

| Boundary | Target | Variation and limits | Basis |
|---|---|---|---|
| Word, no punctuation | as recorded (median 60-80 ms). Anything > 250 ms without a breath → 100 ms. A breath before the last 1-3 words of a sentence → removed there and moved to lead the next sentence. | – | Goldman-Eisler: pauses below about 250 ms are articulatory; read speech pauses at syntactic boundaries only [1]. Campione & Véronis: read speech has a brief mode around 100-150 ms [2]. |
| Clause (`, ; : —`) | 220 + 8·n ms, n = words to the next punctuation (≤15) → 260-340 ms. Clamp to 200-420 ms. Leave alone if within 0.75-1.5 × target. | ±6 % | Medium pauses in read speech peak around 500 ms; clause pauses sit at the lower end [2]. Longer upcoming phrase → longer pause [3]. |
| Sentence (within a line) | 450 + 12·n ms, n = words in the next sentence (≤25) → 450-750 ms. +150 ms after a sentence that carries a number (house rule, 12 Dec). Hard cap 900 ms. × rate factor (2.9 / local w/s)^0.5, clamped to 0.9-1.12. | ±6 % deterministic jitter | Read-speech medium mode about 500 ms; long (>1 s) pauses are a spontaneous-speech category, absent in read speech [2]. Pause and inhalation duration grow with the length of the upcoming sentence [3][4]. Pauses shorten as speaking rate rises [5]. |
| Paragraph (between lines) | 1000 + 20·n ms acoustic (n = words in the next sentence) → 1.1-1.5 s. Topic turn +500 ms. Part title: keep 2.5 s file gap. Must stay above the longest sentence pause in the line. | ±6 % | Narration practice: about 0.5 s at sentence end, a little longer at paragraph end, longer at section end [6]. Hierarchy sentence < paragraph < section [2]. |
| Breath placement | Always right before the phrase it serves. Breath end → speech onset 50-120 ms. Silence before the breath ≥ 40 ms. Extra pause always goes **before** the breath. Never synthesise breaths: only move the take's own (the house rule against code-made sound). | – | Breath noise 200-500 ms with about 50 ms near-silent edges in read news [7]. Longer pauses are more likely to carry a breath, and breath length tracks the upcoming unit [5][7]. |
| Edit hygiene | Cut only where the 10 ms high-passed level is < −50 dBFS, inside the pause. A sentence end with no such point gets no pause. Splice with 10 ms equal-power (sin/cos) crossfades. Fill inserted time with the take's own room tone (looped, 20 ms crossfades), never digital zero. Never cut within 30 ms of a speech onset. Detect boundaries acoustically; never from TTS alignment. | – | Dialogue-editing practice: about 10 ms crossfades, room tone in gaps, leave handles so a syllable is not clipped [8][9]. |

Sources:
- [1] Goldman-Eisler's 250 ms threshold and read-speech pause placement, as discussed in Gilden & Mezaraups "Laws for pauses" (https://labs.la.utexas.edu/gilden/files/2022/04/Laws-for-Pauses.pdf) and PMC7098615 (https://pmc.ncbi.nlm.nih.gov/articles/PMC7098615).
- [2] Campione & Véronis 2002, "A large-scale multilingual study of silent pause duration", Speech Prosody (https://mail.sprosig.org/sp2002/pdf/campione-veronis.pdf): log-normal; brief < 200 ms, medium 200-1000 ms, long > 1 s; read speech is bimodal (about 150 / 500 ms).
- [3] Krivokapić 2007, "Prosodic planning: effects of phrasal length and complexity on pause duration", J. Phonetics 35:162-179 (https://dblp.uni-trier.de/rec/journals/jphonetics/Krivokapic07.html).
- [4] Fuchs, Petrone, Krivokapić & Hoole 2013, "Acoustic and respiratory evidence for utterance planning in German", J. Phonetics (https://www.phonetik.uni-muenchen.de/~hoole/pdf/fuchsetal_jphon_41_1_2013.pdf): pause, inhalation depth and duration scale with sentence length.
- [5] Werner, Trouvain & Möbius 2022, Speech Prosody (https://www.isca-archive.org/speechprosody_2022/werner22_speechprosody.html): pauses shrink with rate, and breath length tracks pause length.
- [6] Narration and public-reading pacing advice (https://www.goodreads.com/author_blog_posts/20853515-public-readings-from-a-to-z-part-5-pacing) and ACX spacing notes (https://www.acx.com/mp/blog/editing-and-spacing-with-alex-the-audio-scientist).
- [7] Trouvain, Werner & Möbius 2020, Speech Prosody (https://www.coli.uni-saarland.de/~moebius/documents/trouvain_etal_sp2020.pdf): breath noise 200-500 ms with about 50 ms edges. See also Wang et al. 2010 on breath groups (https://pmc.ncbi.nlm.nih.gov/articles/PMC2945274).
- [8] Sweetwater, "6 audio editing mistakes" (https://www.sweetwater.com/insync/6-audio-editing-mistakes/): about 10 ms crossfade starting point.
- [9] Frame.io room-tone guide (https://workflow.frame.io/guide/roomtone).

Sources [2] and [4] could not be fetched from this session; their numbers are taken from citing papers and abstracts.

## 6. Proposed fix pipeline (no re-records)

1. Replace step 2 of `pace_all.py` with an **acoustic** re-pacer (the prototype `repace_proto.py`, made production-ready).
   - Inputs: `prepace/` takes plus the script punctuation.
   - Pauses are found from the audio; the alignment is used only to name the boundary.
   - Targets follow §5, with edit hygiene as in §5.
   - Initials (`^[A-Z]\.$`) are not sentence ends.
   - TTS pre-final pauses (R6) are closed to 100 ms, with the breath moved after the final word.
2. Re-lay lines with the paragraph rule, or layout C below (cue-preserving).
3. Write `lines.json`, `words.json` and `warp.json`, warp from the prepace clock as now.
   - Words inside re-timed pauses keep their distance to the nearest speech edge.
4. Regenerate:
   - copy `vo/P1/L05..L13.mp3` into `motion/public/vo/*_paced.mp3` (`render_queue/done/9r0_SECTION-A_v16.sh`); `sectionA/warpA.ts` rebuilds from `lines.json`/`warp.json`;
   - re-render every section whose Part changed: P1 SECTION-A/B/C, P2A, P2B, P3A, P3B, P4, P5, P6, P7. OPENING and COIN-END are unaffected.
   - P2A and P3A frame counts read `L47`/`L75` start, so they follow `lines.json` automatically.
   - Then reassemble with `assemble_film_v3.sh`.
5. Listen check (in this order):
   - the 6 TTS pre-final pauses: 4:40.7, 13:19.1, 13:59.3, 27:28.0, 38:14.3, 38:21.1;
   - P2 L53 at 14:00. If "it." still sounds swallowed, it is the only re-record candidate.

## 7. Prototype: Part 2 (most events: 82)

`python3 -I review/vo_audit/repace_proto.py /home/user/Dawn P2`

Outputs:
- `P2_proto.wav`: layout C, 24-bit.
- `P2_proto_anchored.wav`: layout A.
- `P2_proto_rule.wav`: layout B.
- `P2_current.wav`: today's P2 VO, for A/B listening.
- `P2_proto/`: line wavs plus `lines.json`, `words.json`, `warp.json`.
- `P2_proto_pauses.csv`: 420 boundaries, before/after.
- `P2_proto_layout.json`.

The prototype re-timed 95 pauses:
- opened 2 sentence pauses the take ran straight through (at a quiet point);
- dropped 4 pre-final-word breaths and moved them to lead the next sentence;
- removed and moved trailing line-end breaths.

| line | stutter events now → proto | trailing breaths now → proto | sentence pause median/max now (ms) | proto | clause median now → proto (ms) | line start shift (C) s | max word shift C / A (s) |
|---|---|---|---|---|---|---|---|
| L37 | 0 → 0 | 1 → 0 | 465/465 | 465/465 | – | +0.00 | 0.00 / 0.00 |
| L39 | 4 → 0 | 0 → 0 | 624/1194 | 705/814 | 335 → 304 | +0.40 | 0.40 / 0.80 |
| L41 | 8 → 0 | 0 → 0 | 754/1395 | 594/725 | 194 → 300 | +0.82 | 0.82 / 1.65 |
| L43 | 5 → 0 | 2 → 0 | 724/1435 | 675/895 | 165 → 344 | +0.40 | 0.40 / 0.80 |
| L45 | 1 → 0 | 1 → 0 | 680/1034 | 680/785 | 355 → 355 | +0.17 | 0.17 / 0.34 |
| L46 | 0 → 0 | 0 → 0 | 565/565 | 654/654 | 425 → 300 | +0.19 | 0.19 / 0.38 |
| L47 | 1 → 0 | 3 → 0 | 885/1434 | 710/774 | 335 → 344 | +0.83 | 0.98 / 1.81 |
| L49 | 0 → 0 | 1 → 0 | 804/804 | 984/984 | 204 → 275 | −0.39 | 0.21 / 0.60 |
| L51 | 3 → 0 | 2 → 1 | 835/1275 | 685/1285 | 365 → 365 | +0.58 | 0.58 / 1.16 |
| L53 | 4 → 0 | 7 → 0 | 754/915 | 645/804 | 489 → 474 | +0.98 | 0.98 / 1.95 |
| L55 | 5 → 0 | 4 → 0 | 774/944 | 604/835 | 275 → 265 | +0.91 | 0.91 / 1.82 |
| L57 | 1 → 0 | 1 → 0 | 665/1154 | 725/744 | 505 → 365 | +0.42 | 0.42 / 0.83 |
| L59 | 5 → 0 | 0 → 0 | 705/1405 | 595/804 | 304 → 314 | +0.96 | 0.96 / 1.91 |
| L61 | 0 → 0 | 1 → 0 | 615/1375 | 715/785 | 330 → 330 | +0.26 | 0.29 / 0.55 |
| **P2** | **37 → 0** | **23 → 1** | 755 (p90 1225) | **655 (p90 797)** | 325 → 330 (p10 135 → 225) | max +0.98 | max 0.98 / 1.95 |

Notes on the table:
- Stutters → 0 is by construction: every splice is inside a pause below −50 dB, crossfaded, with room tone. The short-burst detector fell 79 → 45; the residue is natural word-final plosive releases.
- Pause measures:
  - "now" (sentence and clause medians) is measured on the paced files, with the same detector as "proto".
  - the per-Part table in §4 uses a different segmentation (s2_analyse.py).
  - the cut-point measure in §1-2 is ElevenLabs take + inserted silence.
  - Each measure is internally consistent. Medians differ by about 100 ms between them.

Layouts:

| layout | line starts | max word shift vs current `words.json` | P2 end |
|---|---|---|---|
| C (main, `P2_proto.wav`) | each line placed to minimise its max word shift; ≥ 0.7 s acoustic gap | 0.17-0.98 s per line | 548.2 s (now 548.6) |
| A (anchored) | identical to `lines.json` | 0.34-1.95 s | 548.0 s |
| B (rule) | paragraph rule | drifts up to −12 s | 535.7 s |

So the picture must follow the new `words.json`/`warp.json` either way (cue() reads them). With C, P2A/P2B lengths stay within 0.4 s.

Known limits, to listen for:
- P2 L51 13:19: the moved breath leaves one 1.29 s pause with a trailing breath.
- P2 L53 14:00: the swallowed "it.".
- Mid-phrase pauses that carry a breath are kept but tightened: 9 → 9 over 250 ms.

## 8. Files

| file | what |
|---|---|
| `report.md` | this report |
| `vo_suspects.csv` | all 355 suspect events: part, line, line_t, film_s, film_mmss, type, evidence, confidence, severity |
| `repace_proto.py` | prototype re-pacer (read-only on `vo/`) |
| `P2_proto.wav`, `P2_proto_anchored.wav`, `P2_proto_rule.wav`, `P2_current.wav` | prototype audio and the current audio for A/B |
| `P2_proto/`, `P2_proto_pauses.csv`, `P2_proto_layout.json` | prototype line files, json and before/after tables |
| `analysis/*.py` | the audit scripts. They write to the session scratchpad; set `S` in `common.py` to rerun. Order: s1 verify → s3 film map → s2 analyse → s4 events → s5/s6 P2 comparisons. |
