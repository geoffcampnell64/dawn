# Film-wide look pass, follow-up (14 Dec): RECEDE timing, bright plates, five ambient clips

**Files**
- `filmwide_followup.diff`: 68 files, motion/src (66) + tools/edit/p6_mj_media.py + tools/edit/supplied_14dec_media.py.
- Built on main **faf877c** (contains 16173b5). `git apply --check` is clean on a `git archive` extract of faf877c. The 68 files in main's working tree are byte-identical to faf877c. `npx tsc --noEmit -p .` is clean on the patched tree.
- Apply: `cd /home/user/Dawn && git apply review/visual_tweaks/filmwide_followup.diff`
- The media are already in main's motion/public (see Task 2). `followup_stills.jpg`: 20 pairs, renders/ frame on the left and this diff (--scale=0.5) on the right.

## Task 1: RECEDE

### 1. Counted from first appearance
- **Every kit's Caption/Source** now takes `since` = seconds since the line first appeared, on the caller's clock (e.g. `since={s - at - 0.3}`). This covers p2a, p2b, p5, p6, p7 Caption, p3b and p4 Source, sectionB Caption (and so Section C), and the local p3a/Science Source, p4/Charts Src, sectionA/Charts Caption and sectionA/voxelKit Source.
  - Without `since`, the clock is the shot's (its Sequence's), which is correct for a line on screen from the cut.
  - Timing: full strength, hold 3.5 s, then ease down to the receded level by 4.5 s after the line appears. `hold` still opts out.
  - p3b/p4 Source: the built-in 0.3–0.9 s fade-in also runs on that clock, so a late line fades in when it arrives.
  - `useCurrentFrame()` is now called unconditionally (it used to sit behind `hold ?`).
- **Call sites (about 95):**
  - Every `o={fade/u01/smooth(u01)/a(...)}` ramp now passes `since` = clock minus the ramp start (75 of them, done by script).
  - The irregular ones were done by hand: o={head}, {ax*L}, {mac}, {rise}, {k0}, {light}, {capB}, {intro ? …}, p2a Papers' timed captions, Pfd's second chart (inside the zIn block), Hall's VR C line and Corridor's line that appears on "Dario".
  - **Text swaps count as a new appearance.** A line whose text changes mid-shot comes back at full strength. This covers p2a DualUseHumans, p2b Globe, PactMap, Map, Work and Pumpjack, p3b Review6 ×2, TbFlu and Sorting, p4 solar price, p6 PullOut and Temp/Hansen, p7 Whale and Common.
  - p3b's swap times are in P3B's "old" seconds (useS), so they can be off by the pacing warp, a few %.
- **Checked (stills, rows 1–3 of the sheet).** k = the recede factor (1 = full strength, 0.45 = fully receded on a chart):

| caption (shot) | appears | old k (+1 s after it appears) | new k (+1 s) | new k later |
|---|---|---|---|---|
| P5 Afternoon "US Council on Environmental Quality…" (10.7 s) | +6.2 s | 0.45 (arrived receded) | 1.0 | 0.51 at +4.3 s (shot ends at +4.4 s) |
| P7 Common "Tessler et al.…" (21.1 s) | +7.0 s | 0.45 | 1.0 | 0.45 at +5 s |
| P6 IntoStone "Water film and ions drawn in code" (7.3 s) | +3.65 s | ~0.4 (receded while fading in) | 1.0 | 1.0 at +3.5 s (never recedes before the cut) |

The renders/ "before" frames predate E1 (no recede at all), so the old k column is computed, not shown.

### 2. Bright plates: 60 %
- `RECEDE(sec, plate)`: footage and photo plates recede to 60 %, charts and black grounds to 45 %. Each kit Caption/Source takes a `plate` prop. It is set by hand on lines whose ground is a Clip, Still25 or Push, or a full-frame photo.
  - Where a line swaps between footage and a chart, `plate` follows the swap (Review6 ×2, TbFlu, Sorting, PullOut).
- **Plates (about 70 lines):**
  - p2a: grid, Perdix, Global Hawk.
  - p2b: all 9 Footage lines.
  - p3a: lab robot, specimens still, cryostat, the two BCI videos.
  - p3b: all P3B.tsx plates, the vaccination photo, the BP clip, TB SEM, mosquito sorting.
  - p4: ITER pit, plasma clip.
  - p5: Site, Water, Almería ISS, South Pole.
  - p6: Ocean, ECOSTRESS, Coast, Contrails, Spread, Dac, IntoStone macro, Crush, SpreadField, the PullOut hauler, quarry.
  - p7: all 16 Footage lines, the control room, the ISS sunrise.
  - Section B Corridor, Section C clips.
- **Left at 45 % (judged not a bright plate):**
  - Globes and maps: Blue Marble globes, p2a maps, the P7 dawn globe.
  - Framed photos on black: p3b Retina/Medical panels, the Debris split.
  - MiningBars over 55 % Bingham with a scrim.
  - Threads (#23) is untouched apart from the shared timing.
- **Almería** (row 7): the source line sits at 60 % over the greenhouses. It reads, though "60 ¢: about" still fights the brightest white blocks. `hold` there remains an option.

## Task 2: five ambient clips (G1: Clip, no added push)
Prep was done in each Part's media script. Every frame is played at 24 fps (setpts, -r 24), with a 1920×1080 cover, the Part grade and grain alls=2 (as tools/gen/finish_clip.py; the assembly adds the rest).

| shot | file (main public) | clip frames | shot frames | fit |
|---|---|---|---|---|
| P6-011 coral (Footage Coral) | p6/mj_coral.mp4 | 145 | 134 | fits |
| P6-019 fans (Footage Dac) | p6/mj_dac.mp4 | 121 | 88 | fits |
| P6-026b quarry (Weathering FutureSlot) | p6/mj_quarry.mp4 (r2, frames 0–143 only) | 144 | was 187 → **137** | **shot start trimmed** |
| P5-030b mass driver (Code MassDriver) | p5/lunar_massdriver.mp4 | 193 | 169 | fits |
| P5-018 mirror (Code Mirror) | p5/chem_mirror.mp4 + p5/chem_mirror_hold.jpg | 193 (plays 0–155) | 323 | **mirrored half held** |

- **Grades:**
  - P6 clips (`p6_mj_media.py ROOT --clips`): the still's saturation (0.9 / 0.92) plus the P6 footage grade from p6_erw_media.
  - P5 clips (`supplied_14dec_media.py ROOT lunar_massdriver_clip chem_mirror_clip`): G_P5.
- **Quarry: start trimmed, no hold.**
  - The 6 s take is shorter than the 7.8 s shot, and a held last frame would freeze the Part's silent close. So the cut moved from "and a civilisation" to "and robot-built industry" (`QUARRY_CUT = cue('L133','robot-built') - 0.3`, in p6/shots.tsx).
  - The shot is now 5.7 s and plays every frame up to 136. MiningBars, complete by "today,", holds 2.1 s longer (row 12).
  - The SIMULATION mark is kept, but it now shows from the cut, not from the word "civilisation" (which now falls in the bars shot). The lateral truck on the still is gone.
- **Mirror: frame held for the mirrored half.**
  - The take orbits slowly right. A playing mirror would slide the plant into and out of the centre line, so the mirrored halves hold the take's **frame 155**, the split's last frame (tPact + 0.8 s).
  - That frame is re-cropped 30 px, because the seam has drifted 30 px by then; this puts the seam back on the centre line (`chem_mirror_hold.jpg`).
  - The whole plant plays the take from frame 0, cropped like the old still so frame 0's seam is centred (×1.0583, crop 105,31; measured within 2 px of chem_mirror.jpg).
  - The pedestal rise is removed (G1). During the 1.2 s dissolve the left half ghosts by up to 30 px (row 18).
  - "A nerve agent" / "a fertiliser" are unchanged (row 20). `img` still forces the old single-picture behaviour.
- **Old stills:** mj_*.jpg, lunar_massdriver.jpg and chem_mirror.jpg remain in public and are no longer referenced.

## Process notes
- **Disk:** about 1 GB was free at the end.
  - `bundle()` copies public (4.6 GB) and filled the disk once (ENOSPC). The partial bundle was deleted at once.
  - Stills were then rendered from a bundle made with an empty publicDir, with `bundle/public` symlinked to main's public afterwards. That costs 59 MB and is worth reusing.
- No commits, no queue jobs. Scratch is deleted.

## Needs Geoff
1. **Quarry:** OK to move the P6-026a/b cut to "and robot-built industry"? The alternative is a 1.8 s held last frame in the silence.
2. **Mirror:** a held mirrored frame (chosen) vs letting the mirror play (the halves drift by about 4 px/s).
3. **Almería at 60 %:** fine, or `hold` it?
4. **Text swaps** now count as a new appearance (back to full strength). Say if a swapped line should stay receded.
