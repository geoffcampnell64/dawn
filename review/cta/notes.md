# CTA option B: L137 and L147 re-takes in Part Seven (14 Dec)

L137 is the option B take. L147 is **Geoff's rewrite, take M1** ("the people I love ... starting with the people closest to us"); the ctaB1 take of L147 was replaced mid-task.

This was done in an agent worktree. Nothing is committed and nothing is queued. To bring it into main: `git apply review/cta/cta.diff`. The diff was made against main's current files (motion/src/p7 is at a316714; vo/P7 includes the M1 L147 take and L147_ctaB1.*) and checked with `git apply --check`. A copy with the diff applied matched the worktree byte for byte. The diff is binary, so it carries the mp3s. It touches only motion/src/p7/{Act,Close,Code,Footage,shots}.tsx and vo/P7. It does not touch main's uncommitted ending/CoinLandEnd.tsx.

## 1. VO layout (vo/P7)
- **prepace/** holds the new raw takes as the originals: L137 (38.191 s) and L147 M1 (31.869 s). The 12 Dec raw takes are kept as `prepace/L137_v6.*` and `prepace/L147_v6.*`, the same pattern P1 used for L19_v5. vo/P7/L147_ctaB1.* is left as the coordinator saved it.
- **prepace/lines.json:** only the `dur` of L137 and L147 changed, plus a note. The other lines' starts stay put, because this file is the old timeline that warp.json maps from (the same approach as the 14 Dec L19 and L88 changes). In **prepace/words.json**, the L137 and L147 entries are the new raw words.
- I re-ran the film's pacing for P7 only, with `pace_all.part(root, 'P7', write=True)` (0.30/0.55 s pauses, 0.8 s cap), in a scratch copy. Only lines.json, words.json, warp.json and the paced L137 and L147 mp3 and .words.json files were copied back.

| line | start (s) | dur (s) | change |
|---|---|---|---|
| L135 | 3.500 | 42.344 | none |
| L137 | 46.844 | 33.332 -> **39.941** | new take |
| L139 | 81.177 -> 87.786 | 9.482 | start +6.609 |
| L141 | 92.259 -> 98.868 | 41.404 | start +6.609 |
| L143 | 134.663 -> 141.272 | 59.376 | start +6.609 |
| L145 | 195.640 -> 202.249 | 16.953 | start +6.609 |
| L147 | 213.593 -> 220.202 | 34.351 -> **33.672** | new take (M1) |

Part Seven grows from 249.9 s to 255.9 s, which is **6141 frames**.

**Other lines are unchanged.** The mp3 and words files of L135, L139, L141, L143 and L145 are byte-identical to HEAD. Their words.json entries and durations are identical; only their starts move, by a constant 6.609 s. The new warp gives exactly the old values plus 0 before L137 and exactly plus 6.609 s across L139-L145. So every hard-coded `W7(...)` number still lands. None of them sits inside L137 or L147, except two fallbacks in Act.tsx that never fire.

## 2. Cues
**L137**
- Every L137 cue word still exists. Leverage uses `shrinks/every/after/twenty-nine/time/before/laws/written`; Act uses `learning/vote/candidates/back/treaties/that/permitting/write/question/what..twenty`; Civic uses `treaties/rivals/check/chips`; Footage uses `work/grid`; shots uses `and`. There are no sfx on L137 or L147.
- "use it" appeared only in a Code.tsx comment, which is updated. The Leverage shot runs from "and that leverage" to just before "Start", so "The time to use your voice is before the laws are written" plays on it, with the bracket on "before / laws".
- I removed Code.tsx's old `Question` card. It was dead code but still imported, and it cued `'Consider'`, a word no take has had since 11 Dec (3), so it would have thrown if it were ever used.
- **New last sentence** ("Then talk about it with the people closest to you, ...", 81.54-86.78 s): it gets no picture or text of its own. The beat's last shot holds through it to the L139 cut at 87.63 s. That shot is the question card, or the letter when the flag is off.

**L147 (take M1)** cue changes, in shots.tsx and Close.tsx:

| cut | was | now | Part s |
|---|---|---|---|
| P7-024 dawn | line start | unchanged; holds through "the people I love ... the people you love. In the version that goes well," | 220.04 |
| P7-025 newborn | "child" -0.29 | unchanged | 229.07 |
| P7-026 meal | first "people" -0.31 | first "people" **after "parents"** -0.31. The first "people" is now "the people I love", which would have broken the cut order. | 236.49 |
| P7-027 chamber | "Humanity" -0.17 | **"We"** (after "produce") -0.17. "Humanity" is gone and would have thrown. | 241.13 |
| coin | "coin" -0.11 | unchanged | 245.93 |
| tilt up | from "lands" | unchanged; "use our voice in time" (250.1-251.3) plays during the tilt as the coin leaves frame | 248.14 |
| title | "making" | **"people" (closest to us)**, the first "people" after "lands". "making" is gone and would have thrown. | 252.62 |

- The clip lengths still fit. The newborn shot is 7.42 s against a 7.50 s clip. The meal shot is 4.64 s against a 5.46 s clip. The coin clip is 6.0 s and the coin is out of frame before it ends.
- **The chamber is now 1.84 s** (it was 2.86 s), because "We are still" comes closer to "coin" than "Humanity is still" did. The burst still starts on "comes next", as before.
- The title is fully up 1.45 s before the Part ends (it was 1.1 s).

## 3. Question card (`QUESTION_CARD` in motion/src/p7/Act.tsx, default `true`)
- The card reads "What is your plan for sharing the gains from AI before 2030?" on black. It uses the narrator type (Archivo, weight 250, width 118 %, 104 px), left-aligned at x 150 like the P7 card. The text is INK #F5E6DE, with "2030?" in ember. Each word appears on its spoken word, with a slow 3 % push. The text sits at y 340-670, so nothing is below y 880. There is no kicker or source line, so no other new text.
- Timeline: the letter ("Dear representative,", with the step strip "3 · write to them") runs 73.51-76.09 s. The card cuts in 0.25 s before "what" (76.34 s) and holds through the last sentence to 87.63 s.
- With `QUESTION_CARD = false`, the beat goes back to v11: the letter writes the question and holds, with its signature, through the last sentence. I checked that path with a still. The shot id is `P7-008q question card` in shots.tsx `L137_ROWS`.

## 4. Checks and renders
- `npx tsc --noEmit -p .` is clean.
- `review/cta/stills.jpg` has 10 half-scale stills, each labelled with its words and frame: "use your voice", the letter, the question card, the new last sentence, the flag-off letter, "the people I love", "We are still", "coin", "use our voice in time", and "people closest to us".
- `review/cta/P7_cta_preview.mp4` is half scale, P7 frames 1124-6093 (46.84-253.87 s, from the start of L137 to the end of L147). It has the new paced VO and the P7 sfx muxed in, mixed the same way as the render job.

## 5. Render job
- `render_queue/held/9s0_P7_v12.sh` is a copy of done/9m5_P7_v11.sh with the version bumped to v12 and a new header. Frame count and VO mux come from vo/P7/lines.json, so **apply cta.diff in main before releasing it**. It is held, not queued.
- There is one extra line in the job's public subset: `p6/stone_rock.jpg`. P7-022's stone texture (src/p7/Space.tsx Co2) is a 404 under the v11 job's subset (p7, earth, plates, burst). I saw the 404 in this preview too, so the stone pattern is missing from the preview; the v12 job fixes it.

## Open points for Geoff
- The letter now has only about 2.6 s on screen before the card. The other option is to drop the letter when the card is on.
- The question card holds for about 11.5 s, including about 5 s under "Then talk about it ...". If that is too static, set the flag off to hold on the letter instead.
- The chamber is 1.84 s (see above).
