# Narration pacing evaluation (12 Dec 2026, master 0424)

Data: vo/*/lines.json + words.json for every line (table: tools output in this doc's numbers), silencedetect on the master (-38 dB, >=0.3 s).

## Findings
1. Speed: 2.7-3.3 words/s on every line (~175-190 wpm). Fast for a dense explainer (typical 140-165 wpm). Fastest: P5 L109 3.36, P2 L61 3.31, P4 L93 3.30.
2. Sentences run together inside each line: the gap between sentences averages 0.05-0.15 s on most lines (e.g. P5 L111 0.05, P4 L95 0.10, P2 L41 0.08). This is the main digestion problem: a number lands and the next sentence starts before it can sink in.
3. Paragraph gaps are uniform: 0.7 s everywhere in Parts 2-7, 0.4 s in Part One. No rhythm: a topic turn gets the same breath as a continuation.
4. Densest lines (numbers per line): P1 L25 16 in 34 s, P1 L5 15 in 38 s, P3 L75 14 in 58 s, P6 L133 14 in 36 s, P5 L107 11 in 41 s, P3 L67 10 in 28 s.
5. Long silences (>2.5 s): only the Part cards (3.3 s + 2.7 s around each Part title, intended), the P6->P7 join (5.7 s, over the rock-weathering placeholder then the P7 card) and before the final title (5.3 s, intended). No accidental dead air.

## Proposal
- B (recommended): pauses inside lines with tools/vo/pace.py (0.45 s after each sentence, 0.70 s after a sentence that carries a number, capped 0.9 s) + paragraph gaps 1.2 s by default, 1.6-2.5 s at topic turns and where a chart payoff needs to land. About +3.5 min (film ~46.5 min). No re-recording: the takes are cut at sentence ends and words.json is shifted, so cue()-timed shots follow automatically.
- A (lighter): paragraph gaps only. About +1 min.
- Not recommended: slowing the voice (time-stretch artefacts) or re-recording (credits, voice drift).
- Work: hard-coded shot times must be re-mapped (p5 84, p2b 57, p6 55, p3b 52, p7 12, p2a 8, p4 4; Section A and P3A timelines) with an old->new time warp; then every section re-renders (~8-10 h queue) and the film is reassembled.
- A/B samples: review/pacing/A_now_*.mp3 vs B_with_pauses_*.mp3 (P4 L95 +4.0 s, P5 L111 +3.3 s).

## Middle ground (Geoff, 12 Dec: max ~2.5 min added)
294 sentence boundaries in the narration, 134 of them after a sentence that carries a number. Added time by setting:
| sentence pause (plain / with number) | added |
|---|---|
| 0.45 / 0.70 (B) | +120 s |
| 0.35 / 0.60 | +92 s |
| 0.30 / 0.55 (C, proposed) | +78 s |
| 0 / 0.55 (numbers only) | +54 s |
Paragraph gaps 0.7 -> 1.0 s (Part One 0.4 -> 1.0), ~12 topic turns at 1.6 s: about +36 s.
Proposed C total: about +1:55 (film ~44:40). Samples: review/pacing/C_middle_*.mp3.
