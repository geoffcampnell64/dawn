# Film QA, Part One (film 0:00–7:56): OPENING, SECTION-A, SECTION-B, SECTION-C

Source: renders/FILM/Dawn_full_20261212_0001.mp4 (+ 960 px proxy), reviewed 12 Dec 2026. One frame per second (477 frames) on
4×3 contact sheets with the narration words under each tile, then full-size frames wherever text or a cut needed checking, and
frame-by-frame strips plus 50 ms audio windows at every join. Narration words in film time come from vo/P1/words.json with each
section's own offsets (OPENING L1 at 9.0 s, L15 33.61, L17 39.21; SECTION-A per sectionA/timeline.json audio; B = L19 at 205.667;
C = L29 at 370.167).

Severity: **A** = clearly broken · **B** = polish · **C** = taste (for Geoff).

## Issues

| Film time | Sev | What | Cause (code) | Fixed? How |
|---|---|---|---|---|
| 2:02–2:05 | A | A12 "Anthropic capability index": the "AECI points" axis label sits on source line 2 and "Dec 2026 · today" sits on the end of source line 3 ("· linear axes"); the "200" tick touches line 3 | sectionA/Charts.tsx `ChartAeci`: plot top AP.t = 250 is inside the 3-line Caption block (y 194–238) | Yes: AP.t 250 → 290, "AECI points" at AP.t − 26. Still checked |
| 2:04–2:06 | B | Same chart: "Oct 2025" break label at y 930, in the subtitle band | Charts.tsx `ChartAeci` (AP.b + 70) | Yes: AP.b 860 → 850, label at AP.b + 66 (y 916) |
| 2:32–2:42 | A | A15 "One AI researcher, one week": the shared clock ("Mon 09:29", 40 px, centred at y 222) is drawn on top of both source lines | Charts.tsx `ChartWeeks`: two long Caption lines run under the clock | Yes: the same caption text in four shorter lines that end before x ≈ 760 |
| 2:30–2:31 | A (known) | A14 PLACEHOLDER card ("real footage to find (2–3 s)", inside a working AI data centre) is in the film | Placeholder by decision (batch 3; docs/footage_requests_sectionA.md) | No: needs Geoff's footage pick |
| 2:43–2:46 | B | A16 copies: "illustrative · one square = one copy …" at y ≈ 1035 (subtitle band) | sectionA/Chips.tsx `Cap` (bottom 34) | Yes: top-left (64, 14), like A03's source line |
| 0:55–1:33 | B | A03 timeline: "a little over 1 trillion hours*" starts 24 px from the frame edge (outside title-safe); same clamp on the right | sectionA/voxelKit.tsx `Timeline` label clamp (24 / 1896) | Yes: 64 / 1856 margins (also used by B8) |
| 4:14–4:15 | A | Premise: "if the dates slip: the same story, later · illustrative" runs into "1,580 AI researchers, surveyed Dec 2024" | sectionB/Premise.tsx slip label at xp(2030), LANE[0] + 22 | Yes: moved beside the bottom lane's shifted mark (xp(2032), LANE[2] + 22), where the "2028–29 · this film's premise" label was (it fades as the marks slide) |
| 5:58–6:04 | A | Crowd: "a copy: no training" sits on the decades bar and on "decades of training (time-lapse)"; that label is at y 937 (subtitle band) | sectionB/Crowd.tsx labels (TRY + 72; copy label under the 25th network) | Yes: decades bar TRY + 22 → + 10, its label baseline TRY + 52 (917); "a copy: no training" to the right of the 25th network (its row is otherwise empty) |
| 5:21–5:30 | B | B8: the slab turns under the top source line ("… 225 trillion h a year …"), mist text on mint is hard to read | sectionA/voxelKit.tsx `Source` (no keyline) | Yes: soft black text-shadow keyline (as the Part card subtitle) |
| 7:00–7:29 | A | Fleet (robots at work bars, physical work, two crossovers, in the gap) shows simulation numbers with no SIMULATION tag, although L21 says "every number from the simulation carries this mark" (viz audit G10 lists C7b–C9) | sectionC/Fleet.tsx never mounted lib/SimTag | Yes: `<SimTag at={cIn − t0} />` from "In the simulation" to the end of the shot |
| 6:17–7:47 | B | Section C source captions at y ≈ 1012–1040 (subtitle band) on Actuator, Robots at work, Humanoids, What a humanoid costs, Fleet, The odds (viz audit G9 "Section C, its captions": not done in v08) | sectionB/kit.tsx `Caption` (bottom-left) and sectionC/ArmLine.tsx `Cap` | Yes: Actuator + Fleet `Caption under` (top-right under the tag); ArmLine/Humanoids `Cap` top-left under the title (x 110, y 184, wraps before the footage window); CostShare + Odds new `Caption top` (same place) |
| 0:00–0:43 | B | OPENING mix is much louder than the rest: integrated −16.4 LUFS vs −22.7 to −23.0 for A/B/C; the score's title hit + Part card reach −9 LUFS momentary (≈ 13 LU over the narration), then drop to digital silence 42.6–43.9 before L3 | tools/edit/mix_opening.py (score volume 1.6, limiter 0.95) | No: a mix decision (approved score), for Geoff |
| 4:26 | C | Premise → "Ten thousand runs" morph: for ≈ 0.5 s the outgoing chart's labels and the incoming title/legend overlap | sectionB/Premise.tsx / SimRuns transition | No (designed transition) |
| 3:16–3:18 | C | Loop: the moving "×130,000" label crosses its own halo ring for a moment | sectionA/FeedbackLoop.tsx | No (transient) |
| 5:30 | C | B8: the two source lines crossfade on top of each other for 0.35 s | sectionA/CubesB8.tsx `sources` | No |
| 5:59–6:01 | C | Crowd: the 25th network has snapped in but the label still says "24 AI copies" (the people side also says 24 with the trainee as the 25th) | Crowd.tsx `nShown` | No: reads as the original cohorts; Geoff's call |
| 6:05–6:06 | C | Crowd: "each new copy starts with everything learned" (lime) is still fading out for ≈ 0.8 s while "copies working together" and "hundreds shown; the line says millions" fade in | Crowd.tsx label fades (copy … mil + 1.6 vs mil + 0.8) | No |
| 7:51–7:56 | C | Part One ends on the coin turning to its skull face at the hard cut into the Part Two card (narration: "the version where those choices go well") | tools/edit/coin_c12.py (constant turn, cut 1.5 s after edge-on) | No |
| 7:00–7:05 | C | Robots bars: IFR end-2025 bar, then simulation from the 2027 slot (no 2026 bar; viz audit §4 row 4) | Fleet.tsx | No |

Notes on what was checked and is fine: narration sync (every beat within 0.5 s of its words, incl. 1800/1900/2026 counters,
METR pages, "twice as fast", the Good card highlight, "limits", premise dates, AI 2027/Futures, "unless", 10,000 runs, the tag on
"mark", AGI, 2028/2030/×840/20,000×/80 trillion/9,000, 5 million, 60,000, >97 % Chinese, joints 40–60 %, 30 million/1.5 billion,
12 years, 1 in 10 / 1 in 4, bridge/airliner); numbers against narration and the source lines; no typos found; no stray frames.
Loudest sample in this range −0.34 dBFS (true peak −0.3 dBTP) at 0:38.8 (score under the Part card); the film's +0.3 dBFS true
peak is not in 0:00–7:56.

## Joins

| Join | Picture | Audio | Verdict |
|---|---|---|---|
| OPENING → A (43.50) | One continuous teacher shot: OPENING's last 24 frames play the clip under the card dissolve, A starts it 1.0 s in. Frame-difference at the cut 1.98 vs 1.2–1.6 around it (no jump); luma ramps 70.8 → 80.5 as the dissolve ends | Score faded out by 42.6; digital silence to L3 at 43.92; no click | OK |
| A → B (205.67) | Hard cut from the cooling-tower tail to black, "This film is a scenario" fades in over ≈ 0.2 s on the first words | Silence 204.7–205.7, L19 onset clean (−59 → −32 → −20 dB per 50 ms) | OK, intended |
| B → C (370.17) | Hard cut from the crowd ("organisation.") to the steel hall on "Physical work" | L27 tail decays to silence 0.35 s before the cut, L29 onset clean | OK |
| C → P2A (476.17) | Hard cut from the turning coin to the Part Two card (heat limb) | Digital silence 474.7–477.2 across the cut; no pop | OK (coin face: see C above) |

## Scan hits in range (docs/qa_film_scan_20261212.txt)

| Hit | Film time | What it is | Verdict |
|---|---|---|---|
| freeze 136.88 (2.6 s) | 2:17–2:19 | A13 Claude-share chart building up on "Anthropic says its AI, Claude," | intended |
| freeze 141.83 (3.0 s) | 2:22–2:25 | A13 held at 26 % | intended (held chart) |
| freeze 174.54 (2.7 s) | 2:55–2:57 | loop, generation 1 on "a month … twice as efficient" (slow, small motion) | intended |
| black 205.71–210.38 (4.7 s) | 3:26–3:30 | "This film is a scenario" title on black (text-on-black reads as black) | intended |
| freeze 207.0 (2.6 s), 212.13 (5.7 s) | 3:27, 3:32–3:38 | title hold; premise 2027 mark held through the definition | intended |
| black 256.33–257.08 | 4:16 | premise morphing into the run chart (mostly black, faint content) | intended |
| freeze 259.0 (2.7 s) | 4:19–4:22 | run chart holds the typical run until "ten thousand" | intended |
| black 346.5–347.04 | 5:46.5 | B9 → Crowd push: one small network on black | intended |
| freezes 422.29, 426.63, 435.04 | 7:02, 7:06, 7:15 | Fleet bars at 30 million / 1.5 billion; Two crossovers held | intended (held charts) |
| freezes 454.46, 461.75 | 7:34, 7:42 | The odds strip held on its words | intended |
| black 468.38–469.25, 473.67–474.25 | 7:48, 7:54 | coin edge-on (dark rim only) | intended |
| silence 479.94 / black 482.54 | 8:00–8:05 | Part Two card (P2A range) | not in this range |

## Files changed (all Part One; sectionB/kit.tsx is shared only by Sections B and C)

- motion/src/sectionA/Charts.tsx (AECI plot box and labels; A15 caption lines)
- motion/src/sectionA/Chips.tsx (A16 caption top-left)
- motion/src/sectionA/voxelKit.tsx (timeline label margins; Source keyline) — used by A03 and B8
- motion/src/sectionB/Premise.tsx (slip label), motion/src/sectionB/Crowd.tsx (trainee/copy labels)
- motion/src/sectionB/kit.tsx (`Caption`: additive `top` and `maxW` props; existing modes unchanged)
- motion/src/sectionC/Fleet.tsx (SimTag, caption under), Actuator.tsx (caption under), CostShare.tsx + OddsStrip.tsx (caption top),
  ArmLine.tsx (`Cap` top-left)

`npx tsc --noEmit`: clean. Re-render jobs: 9k1_SECTION-A_v13, 9k1_SECTION-B_v15, 9k1_SECTION-C_v09 (OPENING unchanged; the
OPENING → A join is untouched: the teacher clip and its in-point are the same).

## For Geoff (C-level / decisions)

1. A14 placeholder (2:30) still needs real data-centre footage.
2. Opening loudness: −16.4 LUFS integrated vs ≈ −23 for the rest; the title/Part-card swell peaks at −9 LUFS momentary. Lower the score
   (mix_opening.py volume) or keep the hit?
3. Part One ends on the coin's skull face turning at the cut (7:55).
4. "24 AI copies" while 25 networks are on screen (5:59–6:01): keep (original cohorts) or count up to 25?
5. Robots bars: add an end-2026 bar so measured and simulated meet at today (viz audit §4.4).
6. Premise → runs morph text overlap (≈ 0.5 s, 4:26), B8's 0.35 s source-line crossfade (5:30) and the Crowd's 0.8 s label
   crossfade (6:05): leave as motion?
