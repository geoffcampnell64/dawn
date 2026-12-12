# QA review, Part Two (film 7:56–16:43): P2A + P2B + the Part Two card

Film: `renders/FILM/Dawn_full_20261212_0001.mp4` (P2A_v08 476.17–698.04, P2B_v08 698.04–1003.42). Method: 1 frame/s contact sheets with
the narration words for each second (vo/P2 words.json mapped to film time), plus about 60 full-res text frames, 8 fps strips at
every join, and audio RMS / sample-jump checks at the joins. Fixes verified with Remotion stills from the edited code. `tsc --noEmit`
is clean for p2a/p2b. Jobs queued: `render_queue/jobs/9k2_P2A_v09.sh` (5325 fr), `9k3_P2B_v09.sh` (7329 fr).

## Issues

| Film time | Sev | What | Cause (code) | Fixed? How |
|---|---|---|---|---|
| 16:40–16:42 (1000.8–1002.1) | A | Coin runs out 2.6 s before the end of its shot and freezes face-on on the **skulls** under "and where the luck holds as well", then dips. This breaks "never lands" and says the opposite of the line. | p2b/Footage.tsx `Coin`: the 122-frame `p2b/coin.mp4` in a 186-frame shot (the 11 Dec L61 re-take made it longer) | Yes. New `tools/edit/p2b_coin_fit.py` re-times the same graded clip to 186 frames (linear-blend in-betweens, as coin_c12 v07; only P2's render frames 163–284) → `p2b/coin_fit.mp4`. Hand face on "where they do", edge-on after "as well.", skulls only start to turn up under the dip. |
| 13:06–13:10 (786–791) | A | "Hard to hide": the label "a secret training run" and "inside a company … / … or inside a country" are dark slate over the Great Lakes clusters and half on the Atlantic (dark on dark). "188 sites not published" has Japan's ring on it and runs out onto the sea. | p2b/Map.tsx `Clusters` (labels kept their old dark ink after the G7 navy-sea restyle) | Yes. The labels sit above the hidden run, over the Arctic. The unpublished-sites label moved to the left of China's ring. All three are white with the Pact map's black halo. |
| 13:11–13:14 (791–795) | A | "A treaty that rests on evidence": the "United States" and "China" host labels are #0B1620 on the #16283A sea, so they can't be seen. China's label anchor also sat on Indochina. | p2b/Map.tsx `Clusters` | Yes. Light land-colour text with a halo, and China's anchor moved into the South China Sea. |
| 15:47–15:55 (947–955) | B | Dividend stair: "stronger wage supports" is crossed by the next step's riser, and "full dividend" sits on the top step line. | p2b/Dividend.tsx | Yes. The label is right-aligned to end before riser 2, and "full dividend" is raised 14 px. |
| 15:02–15:06 (902–906) | B | "has to be in place before" runs across the top edge of the superintelligence box. | p2b/Ruler.tsx (pact stage) | Yes. The label is moved above the box (y = Y0 − BAND.h − 58). |
| 13:01–13:02 (781–782) | B | Chip signature reads "863ba80b…863ba80b" (both halves identical). | p2b/Chip.tsx `hex()` same seed | Yes. The second half uses an offset seed. |
| 12:49–12:58 (769–778) | B | The chip photo plane's lit table ends in a hard vertical edge at x≈1520. | p2b/Chip.tsx | Yes. The plane fades to black at its right edge (82→99 %), clear of the chip. |
| 12:10–12:21 (730–741), 13:58–14:02 (838–842) | B | The Delay and METR source plates (grey shade) overlap the page edge, and "next major training run" / "each new frontier model" start on the page edge. The Delay plate touches the label below it. | p2b/Dec26.tsx (`X0` 1130, Caption maxW 760) | Yes. X0 is now 1170, the plates are max 680 wide, and the Delay plate moved to top 44. |
| 14:22–14:56 (862–896) | B | Pact map: "European Union" label has the UK's check-ring on it. | p2b/PactMap.tsx OTHERS (EU dx/dy) | Yes. The label moved to the left of the EU hub, below the header line. |
| 9:20–9:26 (560–566) | B | Approvals log shows the same decision twice on screen (e.g. "sign a 1.2 GW data-centre lease in Johor" #48230 and #48235). | p2a/Approvals.tsx row text index (random offset) | Yes. The index is `(j*5) % 12`, so any 8 rows differ. |
| 11:22–11:27 (682–687) | B | Perdix footage: the shaded DoD caption box (top-left) sits across the lead F/A-18. | p2a/Fallbacks.tsx `Autonomy` + kit Caption (G9 top-left rule) | No. This follows the film-wide caption position rule. Geoff's call (see below). |
| 15:32–15:36 (932–936) | B | Dividend opens near-empty for ~4 s (title and a faint dot grid) until the fund arrives on "dividend". This is the scan's black 932.0–937.5. | p2b/Dividend.tsx: the fund is word-locked to "dividend fund" | No. It is the timing rule of the approved design. Listed for Geoff. |
| 14:22–14:56 | C | Pact map small partner labels (Canada, Mexico, India, Japan) sit close to their own markers and flow lines. They are legible. | p2b/PactMap.tsx | No |

Checked and fine: the Racing figures (4,548 / 10,000 = 45.5 %, big "45%" on "half" at 591.5), the leaked-answer panel (59 % vs 17 % ≈ 3.5×, "more than three times"), the Alaska PFD values (1984 $331, 2022 $3,284 incl. $662), the 636 squares (counted: 635 orange + the Alaska square), the lattice/NSA/joint-statement timeline (30 Nov–5 Dec = five days), the GIUK 0/7 → 7/7 on "submarine", the Pacing 3 / 8 months, and the sixty-day calendar. I found no typos and no text in the subtitle band (y > 880) in this range. The audio peak in the range is −4.4 dBFS (830.8 s), so the film's +0.3 dBFS peak is not in Part Two.

## Joins

| Join | Picture | Audio |
|---|---|---|
| C → P2A 476.17 (Part Two card) | Section C's coin hard-cuts mid-turn to the card's Earth limb (C's exit, approved "P1 hard cut"). The card's title fades in over 0.5 s. No black gap or jump. | Section C's tail fades to −66 dB, then digital silence 474.95–476.95, and "Part Two" starts at 477.17. No click. |
| P2A → P2B 698.04 | The Handover holds on "COMMAND AUTHORITY: HUMAN → AI", then a hard cut to the Template tree. "A template" fades in at +0.5 s. No black frame. | P2A goes silent at 697.4 and L47 "The encryption" starts on the cut. No pop. |
| P2B → P3A 1003.42 | The coin dips to black (1.3 s), 0.29 s of black, then the P3 card. Intended. | Silence from 1001.4 until the P3 card's "Part Three" at 1004.5. No click. |

## Scan hits in range

| Scan hit | Verdict |
|---|---|
| silence 479.9–482.7, black 482.5–485.3, freeze 477.5 | Intended: the Part Two card's pause after "the Pact.", then the Stretch shot opening on black with its timeline. |
| freeze 609.4 (2.8 s) | Intended: the browser Security panel is held while it is read. |
| black 641.6–641.8 + freeze 641.6 (3.2 s) | Intended: the statements end, then the design engine is held on "Encryption is one case of a general problem". |
| black 648.6, 662.0, 742.4, 822.2, 965.8, 995.7 (0.4–0.7 s) | Intended: each next shot fades up from black (Mirror, dual-use list, Pacing, Proof, Alaska chart, coin). |
| freeze 782.9 (8.1 s) | Held map (chip → "Hard to hide"). The rings tick but below the freeze threshold. Intended. The labels fixed above are on this shot. |
| freezes 809–822 | Testing panels, slow traces. Intended. |
| freeze 904.2, 932.1, 937.8, 968.1 | Held Pact book, Dividend and Alaska chart builds. Intended (932–937 is the B "near-empty" item above). |
| black 932.0–937.5 | Dividend's empty opening (B above, not changed). |
| black 972.9–975.0 | "A far larger resource" opens on a single square on "An AI dividend would…". Intended build. |
| freeze 977.7 (6.2 s), 983.9 (4.1 s) | The completed Pact book, held while it is read and the checks land. Intended. |
| black 1003.2, silences 1001–1004 / 1006–1009 | P2 dip to black, then the P3 card pause. Intended. |

## For Geoff (taste, C)
- Coin ending: after the re-time the coin turns at ~40°/s (C12 turns at 36°/s). The hand-and-sun face is on "where they do", and the skull face starts to rise only as the picture dips. Check that you like the skulls turning up under the dip. It could be cut 0.5 s earlier.
- Dividend opening (15:32–15:36): ~4 s of title only before the fund appears on "dividend". You could keep it, or bring the fund in on "national".
- Perdix caption crossing the lead jet (11:23–11:27). You could keep the G9 top-left caption or drop it lower on this clip.
- Delay panel "now: January 2027" reads as if "now" were January. It means the new start of the run. It could say "starts: January 2027".
- The Pact pages carry the subtitle "this film's proposal" twice (subtitle + caption line).
- The Takeoff axis puts its "2039" and "2040" ticks side by side (8:05).
- The Global Hawk clip has a radome entering the bottom-right corner (11:28–11:31). This is in the source footage.
- The oil-field clip has a blurred roadside post passing at 15:22. This is in the source footage.

Shared/lib files: none touched. New media `motion/public/p2b/coin_fit.mp4` (P2B only). New tool `tools/edit/p2b_coin_fit.py`.
