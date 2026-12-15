# build_p3 · Part Three + the paper highlighting (Geoff's 14 Dec notes 12-16; decisions D3, D4 A, D10 A, D12, D14)

Base: `de9b68c` (main). In this folder: `build.diff` (git diff --binary vs base; new media included, nothing over 20 MB so `media/` is
empty), `stills.jpg` (labelled BEFORE = master 14 Dec 20:00 | AFTER = this build, half scale), `phone.jpg` (every highlighted paper
moment at 390 px wide, the phone check), three half-scale previews (`prev_coin_J3v4.mp4`, `prev_slideby_L83.mp4`,
`prev_paper_readlittle.mp4`), this file. No commits, no render-queue jobs. `npx tsc --noEmit -p .` is clean.
Sections to re-render after applying: OPENING, SECTION-A, P2A, P2B (paper + coin), P3A (labels), P3B (all P3B items).

## 1 · Highlighted text on papers, film-wide (D3)
**Where:** every paper shot uses one of four kits; all four now share `motion/src/lib/paperFocus.tsx` (new):
`open/PaperBeat.tsx` (cold open, ESPAI), `sectionA/PaperPages.tsx` (A10 METR, A12 METR report, A12c Anthropic R&D update),
`p2a/Papers.tsx` (lattice papers, the Dec 2 statements), `lib/paperTable.tsx` (P2A Leaked + ReadLittle, P2B Delay + METR). Ten shots,
32 highlighted moments. `GoodCard` (section A) is a quote card, not a paper, and is untouched.

**What it does (same look, gentler):**
- **Punch-in:** each highlight eases the camera in (1.2 s, starting 0.7 s before the pen lands; a shot that opens on a sweep starts
  still) until the lit line's x-height reaches **40 px at 1080p**, capped so the whole lit phrase stays inside the frame (or left of a
  side panel), and never more than 2.4x the shot's own framing. It holds 1.1 s after the sweep and eases back (1.0 s), or glides
  straight on to the next line when one follows. The line grows roughly where the shot already had it (30 % pull to the centre), so
  nothing whips across the frame. Pieces of one sentence lit in a quick run are one focus (no hopping from piece to piece).
- **Dim + soft:** the rest of the page and the table dim by 30 % and soften (2.2 px at 1080p) on the same envelope; the lit line(s)
  keep a sharp band with a wide feather (no hard stripe). The side panels (Leaked, ReadLittle, Delay, METR) stay untouched; their
  shade deepens slightly while the page is punched in, so page text under the panel does not compete.
- **Lift-out (4 lines):** after the sweep, the phrase rises a little off the page on a clean paper slip (Newsreader 74 px, the same
  yellow under the words), the page dims to 50 %, it holds 1.2-1.6 s, then settles back into its line. Chosen for the film's argument:
  1. A10 · METR: **"The post-2023 doubling-time is 131 days"** — the pace (everything after rests on it).
  2. A12c · Anthropic: **"we have crossed this threshold sooner—and with less generally capable AIs—than we had expected"** — the
     premise (AI already speeding up AI research), in the lab's own words.
  3. P2A ReadLittle · Anthropic: **"we read very little of our total internal traffic ourselves"** — the oversight gap that Part Two's
     risks hinge on.
  4. P2B Delay · Anthropic: **"delay this training run by at least six weeks"** — the human choice that buys time (the film's thesis:
     people use their voice in time). It rises in the pause after "security", before the camera moves to p. 21.
  Not lifted: titles and dates (already large), the Dec 2 statements (the timeline strip carries them).

**Phone check (390 px wide; pass = x-height >= 6 px on the phone ≈ 30 px at 1080p; see `phone.jpg`):**
| shot | lit line | x-height before (px @1080p) | after, at full focus | on a 390 px phone | phone |
|---|---|---|---|---|---|
| Opening | ESPAI title (2 lines) | 18 | 36 | 7.3 | pass |
| A10 | METR task paper title | 41 | 41 | 8.4 | pass |
| A10 | "The post-2023 doubling-time is 131 days" | 11 | 26 | 5.3 | pass (lift-out) |
| A12 | METR report title (3 lines) | 36 | 40 | 8.1 | pass |
| A12 | "November 5, 2026" | 15 | 36 | 7.3 | pass |
| A12c | "December 2026" (cover) | 38 | 40 | 8.1 | pass |
| A12c | cover date line | 14 | 34 | 6.8 | pass |
| A12c | "we have crossed this threshold" | 18 | 40 | 8.1 | pass |
| A12c | "sooner ... than we had expected" | 18 | 23 | 4.7 | pass (lift-out) |
| A12c | p.15 "seems likely to be substantially AI-driven" | 17 | 22 | 4.6 | fail |
| Lattice | "November 2026" | 7 | 16 | 3.3 | fail |
| Lattice | paper title (2 lines) | 12 | 24 | 4.9 | marginal |
| Statements | date + NSA | 13 | 31 | 6.3 | pass |
| Statements | OFFICE OF THE NATIONAL CYBER DIRECTOR | 13 | 31 | 6.3 | pass |
| Statements | CYBERSECURITY AND INFRASTRUCTURE SECURITY AGENCY | 13 | 27 | 5.6 | marginal |
| Statements | "do not present an immediate and widespread threat" | 13 | 21 | 4.2 | fail |
| Statements | NSA: "...immediately accelerate the transition..." | 10 | 15 | 3.1 | fail |
| Statements | "Anthropic and OpenAI" | 12 | 28 | 5.7 | marginal |
| Statements | "We have restricted access to these findings" | 12 | 28 | 5.7 | marginal |
| Statements | the nine companies | 12 | 28 | 5.7 | marginal |
| Statements | "We strongly support the" | 12 | 28 | 5.7 | marginal |
| Leaked | "December 2026" (cover) | 48 | 48 | 9.7 | pass |
| Leaked | "with a leaked answer," | 12 | 29 | 5.9 | marginal |
| Leaked | "59%" / "17%" | 12 | 29 | 5.9 | marginal |
| Leaked | the two variant names | 12 | 18 | 3.6 | fail |
| ReadLittle | "we read very little of our total internal traffic ourselves" | 11 | 16 | 3.3 | pass (lift-out) |
| Delay | "December 2026" (cover) | 46 | 46 | 9.4 | pass |
| Delay | p.20 "delay this training run by at least six weeks" | 11 | 23 | 4.6 | fail |
| Delay | p.20 "from November 2026 to January 2027 ... model weights"  | 11 | 11 | 2.3 | pass (lift-out) |
| Delay | p.21 "for the first 14 days ... we will not apply that model" | 11 | 11 | 2.3 | fail |
| METR | "team from METR now has such access" | 11 | 26 | 5.2 | marginal |
| METR | "...roughly comparable to that which an employee ... would have." | 11 | 11 | 2.3 | fail |

Summary: 32 highlighted moments in 10 shots. **Pass on a phone: 15** (11 by the punch-in alone, 4 through the lift-outs: A10 "131 days",
A12c "sooner ... than we had expected", ReadLittle, Delay). **Marginal (5-6 px): 9. Fail (< 5 px): 8.** The fails are all body-text
lines that run most of a page width, mostly in the shots whose right half is a diagram panel (Leaked, Delay p.21, METR) or a full long
sentence (Dec 2 statement, NSA release, A12c p.15, lattice "November 2026"): at 40 px x-height such a line would be ~2.5x wider than
the frame, so the focus stops where the whole lit phrase still fits (gentle, as asked) rather than panning along it. Before this
change all of them were 7-18 px (1.4-3.7 px on a phone) except the titles. If you want the fails readable too, the options are
(a) more lift-outs (each costs ~1.5 s of hold), or (b) a slow pan along the line with the pen (more motion than you asked for).
x-heights: measured on the page images (lit band), converted with each shot's page scale and camera; `phone.jpg` shows each one.

## 2 · Coin into Part Three (J3 v4 "spin"; D12; note 12)
**Before (J3 v3 "dawn"):** the coin came round to heads, decelerated and hung for ~3 s, then a face-on coin was laid onto the limb and
faded into the planet: it read as "pauses in the air, then moves down and turns into the planet".
**Now:** the coin never stops. `p2b/coin.mp4` plays at its own pace (no deceleration) until 5.2 s before the cut, where a new move of the
same Blender coin takes over mid-turn (`tools/coin/coin_spin3.py`; `blender_coin.py` untouched, nothing regenerated):
- **Hand-off (8 frames):** plate frames 1-8 repeat COIN-TURN exactly (pose, camera, key, cool rim: measured on frame 1, same bbox width
  623-1295 px, 9 px lower, corrected in the comp), so P2B's clip cross-dissolves into it with no ghost and no blend-mode change.
- **Momentum → spin:** the end-over-end flip (39.5°/s on screen) decays exponentially onto heads-square while a spin about the coin's own
  axis takes over the same rate (flip rate + spin rate = constant), so the coin comes face-on still turning (~168° of spin by the cut).
- **The whole coin flies at the lens:** distance eased in log space (smootherstep), the lens shift lagging 1 s so the coin first grows
  as a whole disc, then settles so its rim lies on the Part Three limb; its whole disc becomes the planet's disc (rim fitted on the
  render: centre 1291,1671 R 959 → limb 1291,1670 R 942, a 1.8 % correction eased in over the last 2.6 s; the reeded edge is softened by up to 3 px as it reaches the limb so it reads as one line of light).
- **Night and dawn:** the key slides behind the coin in the last 2.75 s; the top of the reeded edge catches the low sun = the lit limb.
- **Metal → planet (comp `cardout/CoinSpin3.tsx`):** over the last 1.3 s the metal erodes by its own luminance (dark recesses first,
  polished relief and rim last) while the card's night-side Earth (CardLead, heat 0) comes up under it; then J2-B's sunrise bead at +24°
  and the ignition along the limb, consuming the rim; the card blooms in from the burning rim (COIN_ENTER, unchanged).
- `cardout/variant.ts`: `j3` default `'spin'`; `'dawn'` (v3) kept for comparison.
**To do before the film render:** the preview uses a 960x540, 16-sample plate (`renders/coin/COIN-SPIN3_half`, copied to
`motion/public/p2b/coin_spin3/`, 124 PNGs, 43 MB, in build.diff; the comp scales them to full frame). Render the 1080p plate (124 frames, ~50 s/frame on 4 free cores) and copy it over the same paths:
`blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_spin3.py -- --mode none --env 0.4 --pct 100 --samples 16`
then `cp renders/coin/COIN-SPIN3/*.png motion/public/p2b/coin_spin3/`. (I did not queue it: no render-queue jobs.) The P2B clip timing
assumes the coin shot stays 185 frames; if the re-paced L61 changes it, re-run the script (SHOT in the script).

## 3 · Telehealth phone overlay (22:05; note 13)
`p3b/Night.tsx`: corners refitted from the still's own bright-screen region (lines fitted to the four straight edges, intersected):
TL (1317.0, 835.9) · TR (1504.7, 765.5) · BR (1798.0, 960.3) · BL (1601.8, 1046.7) (was 1322,818 / 1500,765 / 1790,970 / 1595,1038).
The quad is grown 3 px and clipped by the screen's own mask (`public/p3b/night_screen_mask.png`, 530x330: bright region, glyph holes
filled, soft edge kept), so it follows the rounded corners and leaves the real notch showing. Checked on 3 frames (start, middle, end of
the 1.02 → 1.57 push; `stills.jpg` row "Night", crops at 2x): no white screen shows at any edge, nothing sits on the bezel.

## 4 · Endometriosis + the consultation (22:35-22:49; note 14)
- `p3b/Review6.tsx` EndoScan: the code-drawn ultrasound is gone. Now a REAL H&E micrograph: "Endometriosis in Wall of Fallopian Tube",
  Ed Uthman, **CC BY 2.0** (Wikimedia Commons file of his Flickr original), cropped 16:9, graded slightly darker, slow push 1.00 → 1.05.
  Definition kept ("Endometriosis / tissue like the womb's lining grows outside it", the 'chocolate cyst on ultrasound' clause dropped
  as it no longer applies) over a soft dark corner; on-screen source line in the film's credit style; credit added to
  `docs/description_credits.md`. The ultrasound callouts and the "1 in 10 women" card are removed (labels audit).
  Note: Commons answered 429 (rate limit) all session, so the 1024 px Flickr copy of the same CC BY file is used (upscaled 1.9x; soft
  but fine on a slow push). Swap for the Commons original (1740 px) when it downloads, or for Nephron's "Endometriosis of the ovary"
  (CC BY-SA 3.0, 4272 px) if you prefer the ovary: `ENDO` in Review6.tsx holds the path and credit.
- `p3b/P3B.tsx`: the consultation shot is split on "and the conditions" (`WOMEN_CUT = w('L79','and') - 0.08`, ~3.3 s + 3.3 s): first
  half Pixabay 49816 as before, second half **Pixabay 94427** (faizanhanif1414: a woman and her doctor, not pregnant), conformed 25 →
  24 fps and graded to 49816 (per-channel levels to its mean/contrast) → `public/p3b/women2_s24.mp4` (145 frames). Credit plate +
  description credit.

## 5 · Medicine forecasts slide-by (23:40; note 15)
`p3b/Firsts.tsx`: the camera's SPEED is now drawn directly: a floor of 40 px/s (it never stops) plus one raised-cosine bump per gap
between cards, so velocity is smooth (zero acceleration at each card) and slows to a near-pause on every card. Pause centres sit
0.1-0.55 s after each card's word (heart card 0.3 s before) to even out the short gaps. Measured on the path: **peak 27.8 px/frame**
(was 164-179), **minimum 1.7 px/frame** (was 0), one continuous glide. The drift-in before the first card is bounded to the same peak.
The two footage panels' play windows were re-timed to the new path. Preview: `prev_slideby_L83.mp4`.

## 6 · Ageing lines (25:13; note 16, D10 A)
`p3b/Charts.tsx` Ageing: the second life is drawn identical to the first (milestones fixed, no stretch, no leader lines); the extra
years are ADDED at the end: 73.2 → 88.2 grows on "fifteen" in a lighter warm tone (#F4A35E, human years), labelled "+15 years" in the
same colour; "most of them healthy" now warm too, on "healthy". Row label "ageing slowed by a quarter" (was "...: the body reaches each
age later"). "the payoff, for most people alive today: after 2040" removed (audit); the dashed payoff segment stays.

## 7 · L83 cut sentence (D4 A)
Nothing in my shots is cued to "Expert", "forecasts", "timeline" or "firsts" any more. `Firsts.tsx`: the opening title "Expert
forecasts / read against this film's timeline" is removed (it was cued to those words and is a REMOVE in the audit); the rail draws on
from the shot's first frame into "Around"; the EXPERT FORECASTS mark is up from the line's first frame (0.3 s fade). `P3B.tsx`: the
shot still opens at `liveStart('L83') - 0.1`, i.e. on "Around 2032" once the sentence is cut (the warp in `time.ts` matches words, so
the panels keep their beats). `grep "'L83'"` now finds only `wl('L83','Around')` and `liveStart('L83')`.

## 8 · Explainer labels removed (P3A, P3B; D14)
All REMOVE rows of `review/notes_1214/labels_audit.csv` for P3A (35) and P3B (47) are removed (checked by grepping each row's text: what remains is only in comments or unrendered data). UNSURE kept: the generated-still
disclosure (P3A 18:44), "living cells: human heart-muscle cells in culture" (19:21), the endometriosis definition (22:42), the scan
callouts on the real angiogram/CT (23:17). Other UNSURE: none left in P3A/P3B. KEEP-CREDIT and KEEP-CONTEXT kept.
Backdrops that only served removed labels are gone: every `Says` (its own bottom gradient) in P3B.tsx/Review6; the TB header shade; the
catalyst header shade (P3A); the Lowest-map label chip; Alpöge's black plate. Kept backdrops still carry kept text (Pushback's top shade
→ "Where malaria kills today" + the WHO 3-in-4 line; Sorting's shade → credit + count; the cells' floor → "living cells").
Where a removed label was the only forecast marker, the EXPERT FORECAST mark now carries it (P3A quantum 2029 on its first frame; P3A
brain implants "in the 2030s: routine" on its words). Small knock-ons: Pushback part b keeps only the WHO source line; River "5 days
later, another team's rewrite" lost its trailing colon (its "76,000 lines" was removed); GeneDrive keeps its definition sentence
without the "Gene drive" title; Medical's "Resetting cells..." header keeps only its key "measured solid · forecast dashed" (the rail
below uses it).

## Checks and housekeeping
- `npx tsc --noEmit -p .` clean. `build.diff` verified with `git apply --check -R` on the build tree; base `de9b68c`. Note:
  `motion/public/p3b/women2_s24.mp4` is under the `/motion/public/**/*.mp4` ignore rule; `git apply` still creates it, but add it with
  `git add -f` if it should be tracked like the other footage.
- Coin preview `prev_coin_J3v4.mp4` = P2B's coin shot (7.7 s) + the first 2 s of P3A (the card); `prev_coin_J3v3_BEFORE.mp4` is the
  same span cut from the master for comparison. The hand-off (shot frames 61-69) shows no ghost (strip checked frame by frame).
- Slide-by preview measured: p95 24 px/frame at 1080p on the panels (path maximum 27.8), no hold frames.
- Night: `night_phone_3frames.jpg` = the phone at the start, middle and end of the push (2x crops).
- Renders used half-scale Remotion stills from a bundle with an empty public dir and a hard-linked copy of main's public (no space
  used); scratch bundles removed. `renders/coin/COIN-SPIN3_half` is in the
  worktree's ignored `renders/` only.
- Not done / for Geoff: the 1080p coin plate (above); the Commons original of the endometriosis slide (rate-limited all session);
  STATUS.md not touched (other agents are editing in parallel; one line to add on merge: "build_p3 merged: paper focus + lift-outs,
  J3 v4 spin, P3 notes 12-16, P3 labels").
