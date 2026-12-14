# Stutter audit: judder, repeated and dropped frames, uneven motion (12 Dec film, re-measured on the 14 Dec paced renders)

Scope: the old master `renders/FILM/Dawn_master_20261212_0424.mp4` per section, and every paced section render: OPENING_v14_score, SECTION-A_v14, SECTION-B_v16, SECTION-C_v10, P2A_v10, P2B_v10, P3A_v12, P3B_v09, P4_v11, P5_v10, P6_v09 (and P6_v10, which came later and measures the same), P7_v11. Also all 99 video files the code uses in `motion/public`, and the 14 Dec incoming footage (F31 to F34).
Nothing existing was modified: the code is untouched, and the fixes are new `*_s24` files plus a patch, `review/stutter/use_s24.diff`. No commits were made. All ffmpeg ran at `nice -n 15` with 2 threads, one job at a time. `review/stutter/tools/yield_to_queue.sh` paused (SIGSTOP) every audit process whenever the render queue was waiting in `cpu_gate.sh`. One OOM kill hit only an audit ffmpeg (the 2x interpolation graph). That path was rewritten to stream with constant memory.

## 1. Method

- **Frame difference.** `review/stutter/tools/framediff.py` streams a video and records d[i] = mean |Y_i − Y_(i−1)| (luma, 320 px, area-scaled) for every frame. It never loads the whole file.
- **Cadence detector.** `review/stutter/tools/cadence.py` computes r = d / (running median of the 12 neighbours). An *isolated outlier* is a frame with |r−1| > 0.3 whose two neighbours are both normal. Real motion changes smoothly; sampled footage does not.
  - LOW outliers are repeated source frames: rate < 1, or a 23.976 file at 24.
  - HIGH outliers are dropped source frames: 25, 29.97 or 30 fps played at 24, or baked in with `fps=24`.
  - Outliers within 40 frames of each other are merged into runs. A run is **judder** when it has ≥ 5 events with regular spacing (share of spacings within ±1 frame of the median ≥ 0.6). "every N" is that median spacing.
  - Baseline: clean conformed clips show 0 to 8 *irregular* outliers per 200 frames from natural motion changes. Only regular runs count as judder.
- **Freezes.** ≥ 6 frames (0.25 s) with d < 0.12 straight after ≥ 24 frames of steady motion. Every candidate was checked visually (contact sheets in `review/stutter/frames/`).
- **Model.** For each clip, what Remotion's sampler does was also computed exactly. `OffthreadVideo` shows source time (startFrom + f·playbackRate)/24 (remotion 4.0.549, `get-current-time.js`), so the step is F·r/24 source frames per output frame.
- All data is in `review/stutter/data/`. Per-render event lists are in `data/new/*.cadence.json`, old-master events in `data/master_0424_cadence.json` and public-file stats in `data/public_cadence.json`.

## 2. Headline

1. **The biggest source of judder is baked into 24 fps files, not the playback rate.** Most prep scripts (`tools/edit/*_media.py`) start their filter chain with `fps=24`. On a 29.97 or 30 fps source that drops 1 frame in 5, and the 24 fps file then stutters *every 4 frames* wherever there is camera motion. On a 25 fps source it drops 1 frame per second. 41 of the 99 used files show this. In the paced renders this is the strongest, most regular judder in the film: market, school, ocean currents, solar panels, refinery, port, building site.
2. Sampled playback (rate < 1, or a non-24 source) gives the patterns the lead predicted, now measured in the renders:
   - clinic: a repeat **every 32 frames** (exact);
   - NIF: a repeat **every 6**;
   - whale eye: a repeat **every 10**, exact holds;
   - implant walk: **every 8**;
   - women and bp (29.97): a drop **every 4**;
   - welder: a repeat every 5. This file is 25 fps content padded to 29.97 with 1 duplicate in 6.
3. **No unintended freeze longer than 0.25 s.** All 34 old-master candidates and the new ones are cuts into a still card, eased settles of an animation, or design holds.
4. Fixes ready: **39 `_s24` files** in `motion/public`, all used by the patch (plus 2 copied `_s24_end.jpg` stills), and 7 for the incoming footage. The patch touches **18 source files with 40 edits**. Measured after: every regular judder run is gone, with one partial exception (NIF, §4).

## 3. Measurement: paced renders (current state)

Times are seconds into each section render. Cause abbreviations: *baked* = the 24 fps file in public was made with `fps=24` from a faster source; *sampled* = Remotion samples a non-24 source or rate < 1.

| render | time (s) | pattern | shot / file | cause | fix |
|---|---|---|---|---|---|
| OPENING_v14_score | 11.3–17.3 | drop ~every 24–28 | open/thinking_office (+ physical_flamecut ~18–22) | baked 25→24; flamecut sampled 25 | `_s24` (conform) both |
| SECTION-A_v14 | 3.7–4.9 | repeat every 5 (r 0.21) | sectionA/a02_welder | 29.97 file = 25 fps content + 1 dup in 6, sampled | `_s24` (dup removal + conform) |
| SECTION-A_v14 | 121.9–123.7 | drop every 5 | "One AI researcher" clock | intended second-hand tick | none |
| SECTION-B_v16 | 174.4–177.2 | repeat every 19 (r 0.2) | copies-of-minds crowd | code epochs (Crowd sprites) | low; see §8 |
| SECTION-C_v10 | 3.2–6.1 | drop every 2 | sectionC/c01_build | baked (`sectionBC_broll.py`, 25 fps 4K source; file drops every 3) | plan §7 |
| SECTION-C_v10 | 11.1–15.0 | drop every 4 (reg 1.0) | sectionC/c03_power | baked 29.97 | plan §7 |
| SECTION-C_v10 | 32.3–41.1 | drop every 4 | sectionC/c06_port | baked 29.97 | plan §7 |
| SECTION-C_v10 | 79.1–84.8 | drop every 4 | sectionC/c10_site | baked 29.97 | plan §7 |
| P2A_v10 | 227.1–229.4 | repeat every 6 | command board, clock 00:09 | ticking clock (intended) | none |
| P2B_v10 | 57.3–59.7 | repeat every 6 (r 0.35) | Pacing calendar | day marker jumps whole days (code) | §8 |
| P2B_v10 | 102.0–105.0 | drop every 14 | inspector's meter | code animation | low |
| P2B_v10 | 161.6–168.1 | drop every 4 | p2b/water (aerial) | baked 30 | plan §7 (no recipe in tools/) |
| P2B_v10 | 220.7–236.0 | drop every 4 | p2b/oil_refinery, oil_field, work3_machines | baked 29.97/30 | `_s24` (conform) |
| P2B_v10 | 270.8–274.8 | drop every 24 | p2b/civic_care | baked 25 | `_s24` |
| P3A_v12 | 132.0–134.2 | repeat + drop every 4 | Quantum: fridge.jpg crane | CSS `top:` pixel snapping on a still | §8 (code) |
| P3A_v12 | 199.1–203.2 | drop every 8 (reg 1.0) | brain atlas slices | slice-by-slice reveal (intended) | none |
| P3A_v12 | 213.9–221.3 | repeat every 8 | p3a/clips/implant_walk (rate 0.870) | sampled | `_s24` (mci) |
| P3B_v09 | 62.9–72.3 | **repeat every 32, exact (reg 1.0)** | p3b/clinic (25 fps at 0.93) | sampled | `_s24` (sparse) |
| P3B_v09 | 118.7–121.7 | drop every 4 | p3b/women (29.97) | sampled | `_s24` (conform 0.8×) |
| P3B_v09 | 170.5–171.5 | drop every 4 | p3b/bp (29.97) | sampled | `_s24` (conform 0.8×) |
| P3B_v09 | 190–205 | irregular repeats (small panels) | Firsts f_blood 0.553 / f_heart 0.7 | sampled (model: 102 and 72 repeats per 240 fr) | `_s24` (mci) |
| P4_v11 | 5.9–9.2 | **repeat every 3 (reg 0.96)** | p4/lines_plants | baked in the file (slowed, then `fps=24`) | plan §7 (no recipe found) |
| P4_v11 | 72.5–77.2 | drop every 4 (reg 1.0) | p4/r6_solar | baked 29.97 | `_s24` |
| P4_v11 | 79.5–84.4 | repeat every 3, exact (r 0.01) | Price chart | line head snaps to yearly points (code) | §8 |
| P4_v11 | 112.2–112.7 | drop every 4 | p4/solar_field | baked (file drops every 3) | plan §7 (now solar_field_r7: re-measure) |
| P4_v11 | 244.7–247.8 | **repeat every 6 (reg 1.0)** | p4/sup_nif (rate 0.84) | sampled + baked 23.976 | `_s24` (mci) |
| P5_v10 | 42.9–48.6 | drop every 24 | p5/factory_r6 | baked 25 | `_s24` |
| P5_v10 | 105.9–113.7 | irregular repeats ~7 | p5/care | duplicate frames inside the file | plan §7 |
| P5_v10 | 173.2–179.0 | drop every 4 | p5/water | baked 29.97 | `_s24` |
| P5_v10 | (launch, install) | drop every 4 / 24 in the files | p5/launch, p5/install_r6 | baked 30 / 25 | `_s24` |
| P6_v09/v10 | 70.8–85.0 | **drop every 4 (64 events)** | p6/ocean (Gulf Stream) | baked 30 + rate 0.97 | `_s24` (rebuilt from NASA SVS 5425) |
| P6_v09 | 112–130 | irregular drops 6–20 | forestry truck, sai_787_contrails | partly baked (contrails file: drop every 20) | plan §7 |
| P6_v09 | 221.6–223.4, 247.3–249.0 | repeats every 9.5 / 20 | erw_spread (0.85), erw_haul (0.9) | sampled + baked 25 | `_s24` |
| P7_v11 | 41.6–52.9 | drop every 4 (55 events) | p7/market | baked 29.97 | `_s24` |
| P7_v11 | 86.5–87.9 | drop every 4.5 | p7/ring | baked 30 | plan §7 |
| P7_v11 | 113.1–125.0 | drop every 4 | p7/school | baked 30 | plan §7 |
| P7_v11 | 134.9–138.7 | **repeat every 10, exact (r 0.00)** | p7/whale_eye (0.9) | sampled | `_s24` (sparse) |
| P7_v11 | 156.7–161.2 | drop every 4 | p7/wasp (NASA WASP-39 graph) | baked 29.97 + 0.97 | `_s24` (rebuilt from SVS 14947) |
| P7_v11 | 221.5–232.9 | repeats ~every 12 | p7/baby (0.83) | sampled | `_s24` (mci) |
| P7_v11 | 229–242 | drop every 25, repeat every 30 | p7/meal (0.95, baked 25) | both | `_s24` (sparse from original) |
| P7 | 26–29 | drops (irregular) | p7/er2 aircraft | baked 30 (file: drop every 4) | plan §7 |
| P7 | Watch | (file) drop every 4 | p7/control_room.webm (0.93) | baked 30 + sampled | `_s24.webm` (rebuilt with alpha) |

Per-section totals, old master vs paced render. "Regular runs" are footage judder runs. Isolated outliers include the baseline noise.

| section | old: rep / drop / regular runs | paced: rep / drop / regular runs |
|---|---|---|
| OPENING | 2 / 10 / 0 | 2 / 10 / 0 |
| SECTION-A | 16 / 35 / 1 | 24 / 30 / 1 |
| SECTION-B | 13 / 22 / 0 | 9 / 21 / 0 |
| SECTION-C | 6 / 128 / 5 | 7 / 131 / 4 |
| P2A | 26 / 47 / 1 | 21 / 52 / 1 |
| P2B | 15 / 118 / 5 | 20 / 111 / 5 |
| P3A | 15 / 73 / 1 | 41 / 56 / 4 |
| P3B | 18 / 63 / 1 | 39 / 63 / 3 |
| P4 | 64 / 88 / 4 | 59 / 92 / 5 |
| P5 | 41 / 131 / 1 | 38 / 143 / 1 |
| P6 | 23 / 111 / 2 | 22 / 105 / 1 |
| P7 | 50 / 162 / 7 | 66 / 165 / 4 |

The old master has the same causes at earlier times. The paced narration shifted shots by up to about 6 s. The rise in P3A/P3B repeats is the paced VO lengthening shots: implant walk now plays at 0.87 and clinic at 0.93. Old-master frames: `review/stutter/frames/cad_sheet_*.png`; paced: `new_sheet_*.png`.

**Freezes > 0.25 s:** none unintended. In the paced renders:
- SECTION-C 41.3 and 84.9: cuts to still cards.
- P2A 65.5, 73.1 and 85.6: graphics settling.
- P2B 280.9–288.3: end chart, 7.4 s.
- P3A 99.5–106.0: still, 6.5 s.
- P6 35.4–54.7: CO₂ chart holds 19 s (a design question, not stutter).
- P4 176.4: placeholder card.
Clips that run out are avoided everywhere: the code's rate choices already prevent held last frames, and the `_s24` files keep that.

## 4. Fix per clip and before/after

Methods (`review/stutter/tools/make_s24.py`; the job list is `tools/s24_jobs.json`):
- **conform**: every source frame, retimed to 24 fps (25→0.96×, 29.97/30→0.8×, 23.976→1.001×). No frame is dropped or invented. Used whenever the shot length allows. Slowing never runs out earlier, and each shot length was checked against the source frames available.
- **sparse**: every source frame is kept. The few extra frames a rate of 0.9–0.985 needs are motion-compensated midpoints (minterpolate mci/aobmc/bidir/vsbmc on a 4-frame window, streamed). They are inserted between the two least-moving neighbours in each equal stretch, so the drift from the even schedule stays under 1 stretch. Each insert is a 2-frame half-step instead of a full repeat.
- **mci**: a full motion-compensated retime to the target speed, for rates < 0.9.
- **from original**: where the public file was baked with `fps=24`, the `_s24` file is rebuilt from the original source with the prep script's own trim and grade. Two sources were located by frame matching (ocean: NASA SVS 5425, frame 300, correlation 0.998, standard POST grade; wasp: NASA SVS 14947, frame 60). Fixing a baked file from the baked file itself cannot restore the lost frames.
- **dups**: the welder file is 29.97 with 1 duplicate in 6. `decimate=cycle=6` gives 25 fps content, then conform.

Columns:
- "before (model)" is what Remotion's sampler produces per 240 output frames;
- "before (old file)" is the cadence measured inside the old public file;
- "after" is the `_s24` file played 1:1;
- cv is the spread of r (lower = steadier).
Repeats/drops in "after" are the irregular baseline unless noted.

| clip (motion/public) | source rate | old use | fix | speed now | before (model, per 10 s at 24 fps) | before (old file, measured) | after (_s24, measured) | frames src→out |
|---|---|---|---|---|---|---|---|---|
| open/physical_flamecut.mp4 | 25 fps | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 4 / dup 0 in 113 fr | rep 0 / drop 6 / dup 0 in 113 fr, cv 0.524 | 113→113 |
| sectionA/a20_towers.mp4 | 25 fps | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 0 / dup 0 in 125 fr | rep 0 / drop 0 / dup 0 in 125 fr, cv 0.063 | 125→125 |
| sectionA/a02_welder.mp4 | 25 fps | rate 1 | conform | 0.96x | 9 drops | rep 20 / drop 1 / dup 0 in 150 fr | rep 0 / drop 0 / dup 0 in 61 fr, cv 0.169 | 73→61 |
| sectionC/c05_unitree.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 4 / dup 0 in 171 fr | rep 0 / drop 0 / dup 0 in 178 fr, cv 0.119 | 178→178 |
| p3b/bp.mp4 | 29.97 fps | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 0 / dup 0 in 282 fr | rep 0 / drop 0 / dup 0 in 282 fr, cv 0.12 | 282→282 |
| p3b/women.mp4 | 29.97 fps | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 0 / dup 0 in 438 fr | rep 0 / drop 0 / dup 0 in 438 fr, cv 0.075 | 438→438 |
| p3b/elderly.mp4 | 23.976 fps | rate 1 | conform | 1.001x | 1 repeats | rep 0 / drop 3 / dup 0 in 317 fr | rep 0 / drop 3 / dup 0 in 317 fr, cv 0.184 | 317→317 |
| p3b/f09a.mp4 | 23.976 fps | rate 1 | conform | 1.001x | 1 repeats | rep 1 / drop 2 / dup 0 in 133 fr | rep 1 / drop 2 / dup 0 in 133 fr, cv 1.566 | 133→133 |
| p3b/f09b.mp4 | 23.976 fps | rate 1 | conform | 1.001x | 1 repeats | rep 0 / drop 1 / dup 0 in 82 fr | rep 0 / drop 1 / dup 0 in 82 fr, cv 0.493 | 82→82 |
| p3b/f09c.mp4 | 23.976 fps | rate 0.96 | sparse (+2 mci frames) | 0.96x | 10 repeats | rep 0 / drop 0 / dup 0 in 37 fr | rep 0 / drop 0 / dup 0 in 39 fr, cv 0.273 | 37→39 |
| p3b/clinic.mp4 | 25 fps | rate 0.93 | sparse (+9 mci frames) | 0.93x | 8 repeats | rep 0 / drop 0 / dup 0 in 268 fr | rep 0 / drop 0 / dup 0 in 277 fr, cv 0.162 | 268→277 |
| p2a/park.mp4 | 24 fps | rate 0.985 | sparse (+2 mci frames) | 0.985x | 4 repeats | rep 3 / drop 8 / dup 0 in 106 fr | rep 2 / drop 5 / dup 0 in 108 fr, cv 0.781 | 106→108 |
| p3b/f_blood.mp4 | 25 fps | rate 0.553205 | mci | 0.5532x | 102 repeats | rep 1 / drop 17 / dup 0 in 250 fr | rep 24 / drop 18 / dup 1 in 434 fr, cv 0.456 | 250→434 |
| p7/whale_eye.mp4 | 24 fps | rate 0.9 | sparse (+10 mci frames) | 0.9x | 24 repeats | rep 0 / drop 0 / dup 0 in 94 fr | rep 0 / drop 0 / dup 0 in 104 fr, cv 0.226 | 94→104 |
| p7/lcrt_take.mp4 | 24 fps | rate 0.95 | sparse (+8 mci frames) | 0.95x | 12 repeats | rep 3 / drop 6 / dup 0 in 154 fr | rep 1 / drop 6 / dup 0 in 162 fr, cv 0.99 | 154→162 |
| p7/wasp.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 0.97 | conform | 0.8008x | 8 repeats, 57 drops | rep 1 / drop 18 / dup 0 in 120 fr | rep 0 / drop 2 / dup 0 in 150 fr, cv 0.127 | 150→150 |
| p7/control_room.webm | 30 fps (baked: file is 24 fps, made with fps=24) | rate 0.93 | conform-alpha | 0.8x | 17 repeats, 55 drops | rep 0 / drop 22 / dup 0 in 120 fr | rep 0 / drop 3 / dup 0 in 150 fr, cv 0.151 | 150→150 |
| p3b/f_heart.mp4 | 24 fps | rate 0.7 | mci | 0.7x | 72 repeats | rep 0 / drop 0 / dup 0 in 221 fr | rep 3 / drop 4 / dup 0 in 316 fr, cv 0.748 | 221→316 |
| p3a/clips/implant_walk_lorach2023.mp4 | 24 fps | rate 0.870158 | mci | 0.8702x | 32 repeats | rep 0 / drop 8 / dup 0 in 166 fr | rep 3 / drop 4 / dup 0 in 191 fr, cv 0.499 | 166→191 |
| p7/baby.mp4 | 24 fps | rate 0.83 | mci | 0.83x | 41 repeats | rep 1 / drop 2 / dup 0 in 149 fr | rep 14 / drop 6 / dup 0 in 180 fr, cv 0.299 | 149→180 |
| p6/ocean.mp4 | 30 fps (baked: file is 24 fps, made with fps=24) | rate 0.97 | conform | 0.8x | 8 repeats, 57 drops | rep 0 / drop 57 / dup 0 in 228 fr | rep 0 / drop 0 / dup 0 in 294 fr, cv 0.01 | 294→294 |
| p4/sup_nif.mp4 | 23.976 fps (baked: file is 24 fps, made with fps=24) | rate 0.84 | mci | 0.84x | 40 repeats | rep 0 / drop 0 / dup 0 in 75 fr | rep 6 / drop 0 / dup 0 in 89 fr, cv 0.154 | 75→89 |
| p6/erw_crusher.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.8 | mci | 0.8x | 48 repeats, 7 drops | rep 1 / drop 1 / dup 0 in 62 fr | rep 1 / drop 1 / dup 0 in 78 fr, cv 0.239 | 65→78 |
| p6/erw_flour.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.8 | mci | 0.8x | 48 repeats, 7 drops | rep 0 / drop 0 / dup 0 in 48 fr | rep 0 / drop 0 / dup 0 in 52 fr, cv 0.119 | 43→52 |
| p6/erw_spread.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.85 | mci | 0.85x | 36 repeats, 8 drops | rep 0 / drop 3 / dup 0 in 72 fr | rep 0 / drop 0 / dup 0 in 85 fr, cv 0.074 | 75→85 |
| p6/erw_soil.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.9 | sparse (+4 mci frames) | 0.9x | 24 repeats, 8 drops | rep 0 / drop 2 / dup 0 in 64 fr | rep 1 / drop 1 / dup 0 in 71 fr, cv 0.435 | 67→71 |
| p6/erw_haul.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.9 | sparse (+6 mci frames) | 0.9x | 24 repeats, 8 drops | rep 1 / drop 2 / dup 0 in 82 fr | rep 0 / drop 1 / dup 0 in 91 fr, cv 0.349 | 85→91 |
| p7/meal.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 0.95 | sparse (+1 mci frames) | 0.95x | 12 repeats, 9 drops | rep 0 / drop 5 / dup 0 in 125 fr | rep 0 / drop 0 / dup 0 in 131 fr, cv 0.096 | 130→131 |
| open/thinking_office.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 3 / dup 0 in 77 fr | rep 0 / drop 0 / dup 0 in 80 fr, cv 0.017 | 80→80 |
| p2b/civic_care.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 6 / dup 0 in 134 fr | rep 0 / drop 0 / dup 0 in 140 fr, cv 0.092 | 140→140 |
| p2b/oil_field.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 16 / dup 0 in 130 fr | rep 0 / drop 0 / dup 0 in 162 fr, cv 0.048 | 162→162 |
| p2b/oil_refinery.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 20 / dup 0 in 82 fr | rep 0 / drop 0 / dup 0 in 102 fr, cv 0.056 | 102→102 |
| p2b/work3_machines.mp4 | 30 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8x | 59 drops | rep 1 / drop 11 / dup 0 in 91 fr | rep 0 / drop 1 / dup 0 in 114 fr, cv 0.314 | 114→114 |
| p4/r6_solar.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 36 / dup 0 in 156 fr | rep 0 / drop 0 / dup 0 in 195 fr, cv 0.037 | 195→195 |
| p5/factory_r6.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.96x | 9 drops | rep 1 / drop 5 / dup 0 in 192 fr | rep 1 / drop 0 / dup 0 in 200 fr, cv 0.139 | 200→200 |
| p5/water.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 24 / dup 0 in 159 fr | rep 0 / drop 0 / dup 0 in 198 fr, cv 0.124 | 198→198 |
| p7/market.mp4 | 29.97 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8008x | 59 drops | rep 0 / drop 39 / dup 0 in 159 fr | rep 0 / drop 0 / dup 0 in 198 fr, cv 0.01 | 198→198 |
| p5/install_r6.mp4 | 25 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.96x | 9 drops | rep 0 / drop 5 / dup 0 in 106 fr | rep 0 / drop 1 / dup 0 in 110 fr, cv 0.097 | 110→110 |
| p5/launch.mp4 | 30 fps (baked: file is 24 fps, made with fps=24) | rate 1 | conform | 0.8x | 59 drops | rep 0 / drop 22 / dup 0 in 94 fr | rep 0 / drop 2 / dup 0 in 117 fr, cv 0.175 | 117→117 |

Reading the "after" column:
- All rebuilt and conformed files lost their regular drop runs: market 39→0, ocean 57→0, r6_solar 36→0, oil_refinery 20→0, water 24→0, control room 22→3, wasp 18→2.
- clinic, whale_eye, f09c, meal: no repeats left (were every 32, 10, 25 and 20).
- mci clips:
  - f_heart, implant walk, erw_*: clean.
  - baby and f_blood: show weak irregular dips (r ≈ 0.6) where the interpolated frames beat against the source frames. Much milder than the old exact repeats (102 or 41 per 240).
- p4/sup_nif keeps a **regular half-step every 6 frames** (r 0.56). The NIF camera move is fast (≈30 px/frame) and minterpolate under-shoots at the phases between originals. That is still far better than the old full repeat (r ≈ 0.1–0.2), but not perfect. The source is only 3.1 s, so conforming is impossible.
- Visual checks: frames around peak motion for every mci clip, plus inserted midpoints (`review/stutter/frames/check/`).
  - No warping on the implant walker's legs and frame, the baby, NIF, the crusher, the tractor or the pouring rock dust.
  - The doubled glove edge in the flour clip is in the source; a blend version looked the same and was discarded.
  - The control room's alpha key is identical to the old file's.

## 5. Patch: `review/stutter/use_s24.diff`

Apply with `patch -p1` from the repo root (dry run OK on the current tree). It touches 18 files with 40 edits. Each usage switches to its `_s24` file with rate 1 (the `rate`/`playbackRate` prop removed), with the same in-point and the same Sequence length.

**How the in-point is computed.** Remotion shows source time t(f) = (S + f·r)/24 for composition frame f, where S = round(from·24) is *not* scaled by the rate.
- A pre-rendered file at speed r has new frame k at source time k·r/24. Playing it at rate 1 from S′ shows the same source time when **S′ = S / r**.
- Every slowed usage has S = 0, so S′ = 0. The one exception is erw_flour (from 0.3 s, S = 7 at 0.8 → S′ = 8.75, not an integer). Its `_s24` file therefore starts at the in-point (source 50.3 + 7/24 s) and the patch drops `from`.
- Conformed files keep frame k = source frame k. For 23.976 files the frame index equals the old index to within 0.001, so `from` values (f09a 0.79 / 4.12, f09b 1.1) are unchanged.
- Welder: the old `trimBefore` = 62 composition frames = 2.583 s = source frame 77.4 in the 29.97 timeline. Its `_s24` file starts at frame 77 (14 ms earlier, 0.4 frame) after duplicate removal, and the patch removes `"from": 2.6`.

**Rates computed at runtime.** Two places compute the rate in code, and the patch feeds them the new length so the formula returns exactly 1:
- `p3b/Firsts.tsx`: `len` becomes 18.0833 for f_blood (434 frames) and 13.1667 for f_heart. The formula gives min(1, max(0.8, len/(vis+0.25))) = 1. The end-frame switch moves by +0.007 and +0.024 s. The `_end.jpg` stills were copied as `f_blood_s24_end.jpg` and `f_heart_s24_end.jpg`.
- `p3a/Science.tsx`: walk `srcLen` becomes 7.9583, so (7.9583−0.05)/7.8917 > 1 → rate 1.
Both files depend on today's VO timing. If L73 or the Firsts window moves, re-run `make_s24.py` with the new rate shown in the `s24_jobs.json` notes.

**Speed changes.** Conform plays at 0.8× (bp, women, oil_field, oil_refinery, work3_machines, r6_solar, p5 water, launch, market, wasp, control_room, ocean) and 0.96× (25 fps clips). The others keep their old speed.

## 6. Not fixed yet (plans), from best to fallback

These are baked files whose recipe is not a simple prep-script row, or whose code depends on the file length. For each: rebuild from the original with `fps=24` replaced by `setpts=N/(24*TB)` (conform), or by `minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` when real speed matters, and keep the rest of the chain.

| file | measured in the file | source / note |
|---|---|---|
| sectionC c01_build, c03_power, c06_port, c10_site | drop every 3 / 4 / 4 / 4 | `tools/edit/sectionBC_broll.py`: in the CLIPS loop replace `'fps=24,scale=...'` with `'setpts=N/(24*TB),scale=...'`. `finish_clip.py` and POST unchanged (the grade comes from the refs, so it is reproducible). Section C is later. |
| p2b/water, p6/coast, p6/street, p7/ring, p7/school, p7/er2 | drop every 4 | prep not in `tools/`. Find the source by frame matching, as done for ocean/wasp (`review/stutter/data` has the method). |
| p4/lines_plants | repeat every 3 (60 in 202 fr) | slowed, then `fps=24`. Re-cut from the source with mci at the slow speed. |
| p4/sea, p2b/lab, p6/rain, sectionA a01v2_teacher, p5/steelmill | drop every 24 (25 fps) | same pattern. Low visibility (1 drop/s). |
| p6/xpl | drop every 4 | `p6_erw_media.py` 'xpl' (NOFIT). Weathering.tsx computes startFrom from a 6 s file, so use mci 30→24 at real speed (same 144 frames, no code change), or conform plus a code change. |
| p5/care, p5/ewaste | duplicate frames inside (irregular / every 2) | `mpdecimate`, then conform. |
| p5/sup_hull | 9 exact duplicates | source F17 has dups. `mpdecimate`, then conform. |
| p6/sai_787_contrails | drop every 20 | 25 fps-like. Conform. |

## 7. Incoming footage (14 Dec): conversion plan, measured

`tools/edit/supplied_14dec_media.py` (written by the integration session at 01:49) already plays every frame. But two of the four files contain **duplicate frames**, so "every frame" still stutters:

| file | measured | plan | made (assets/broll/incoming_geoff_14dec/) |
|---|---|---|---|
| F32_quincy_server_aisle (25 fps, 4.0 s) | 15 duplicates, 4 per 25 frames (content ≈ 21.25 fps), at frames 4,17,21,25,29,42,46,50,54,67,71,75,79,92,96 | drop the duplicates: `select='not(eq(n,4)+eq(n,17)+...)'`, then conform. For the 100-frame (4.17 s) A14 shot use the duplicate-free file with 15 mci midpoints. `a14_quincy` currently keeps the dups (a hitch every ~6 frames, measured repeat every 4 at r 0.06). | `F32_..._s24.mp4` (85 fr, 1.13×), `_s24rt.mp4` (96 fr, real time), **`_s24_100fr.mp4` (100 fr = a14_quincy timing, 0.96×; measured clean)** |
| F31_pbs_terra (23.976, 9.0 s) | 15 duplicates in the thermal part (frames 8,13,18,32,37,51,56,61,75,80,85,99,104,105,109; content ≈ 21 fps); none after the cut at 114 | `sup_stack_thermal` uses frames 3–114: add `*not(eq(n,8)+...+eq(n,109))` to its select, then conform (97 frames), or sparse mci back to 112 frames | `F31_..._s24.mp4` (201 fr, duplicates removed), `_s24rt.mp4` (215 fr, real time, 14 mci) |
| F33 / F34 toledo ice (30 fps, 7 s) | clean 30 fps | conform (0.8×, 8.75 s). This is what `sub_ice` does. mci only if real speed matters (slow ice: no need) | `F33_..._s24.mp4`, `F34_..._s24.mp4` (210 fr each) |
| gen P4-009 robots_kling4 (supplied_14dec) | not measured (render pending) | mci at 0.69× of a generated clip. Expect the beat pattern seen on NIF if the motion is fast; check P4_v12 at P4-009 | none |

## 8. Stepped animation in code that reads as stutter

| where | what | measured | suggestion |
|---|---|---|---|
| `p4/Charts.tsx:146` (Price) | `pts = PR.filter(x <= end)`: the line head and price tag jump from yearly point to yearly point | P4_v11 79.5–81.2 s: exact hold every 3 frames | append an interpolated head `[end, lerp]`, as Capacity does (`Charts.tsx:219`) |
| `p4/Charts.tsx:156` (electricity `ser()`) | same pattern, 13 yearly points | P4_v11 81.3–84.4 s: drop every 3 | same fix |
| `p3a/Science.tsx:157` (Quantum) | crane via CSS `top: y` on a 3264×4352 image. Chrome snaps to whole pixels, so the slow ease ends step | P3A_v12 132–134 s: repeat/drop every 4 | `transform: translate3d(0, ${y}px, 0)` |
| `p2b/kit.tsx:61` | still pan/zoom via `left/top/width` | (same risk) | transform scale/translate |
| `p2b/Pacing.tsx:18,33,65` | calendar front marker moves in whole days (`Math.floor(days)`) | P2B_v10 57.3–59.7 s: repeat every 6 | fractional days for the marker; keep the cells discrete |
| `p7/Space.tsx:131` | ring texture `hash(a, floor(t*6))`: 6 Hz shimmer on a moving ring | not separable | `floor(t*24)`, or a smooth noise |
| `sectionA/Chips.tsx:46`, `p4/Chip.tsx:74` | 8 Hz epochs (`floor(s*8)`); block drop-in jitter for 0.18 s | brief | fine if intended |
| `p2b/Chip.tsx:21`, `p3b/Outbreak.tsx:62`, `p2b/Sensor.tsx:40` | readouts and letters at 12 / 9 / 6 Hz | text only | fine |
| `sectionB/Hall.tsx:188`, CrowdV11 epochs, clocks, P3A atlas slices | deliberate steps | SECTION-B 174 s: repeat every 19 | fine |

## 9. Remaining risks

- The 0.8× conform clips run 20% slower than before. That is natural slow motion; check crowds (market) and the WASP-39 graph, which now ends earlier in its own animation within the 5.1 s shot. Where real speed matters, swap in mci (`make_s24.py --mode mci --speed 1`).
- NIF keeps a half-step every 6 frames (see §4). baby and f_blood show weak mci beat dips.
- The `_s24` files for Firsts and Science walk are tied to today's VO timing.
- Queued renders (SECTION-A_v15, P2A_v11, P4_v12, P5_v11 with the 14 Dec assets) are not measured. Run `framediff.py` + `cadence.py` on them. The 14 Dec assets with duplicates (F31/F32) will show up there.
- Detector limits: a single 25→24 drop per second is hard to see in a < 3 s shot, and small moving areas (Firsts panels) dilute the signal. The model column covers those.
- `motion/public/sectionC/c10_site.mp4` was a 48-byte file on 12 Dec 07:11 while another session was writing Section C. It is fine now (measured), but worth a glance.

Tools (all new, `review/stutter/tools/`):
- `framediff.py` and `cadence.py`: measure;
- `public_report.py`: scan the public files;
- `make_s24.py`, `run_s24.py` and `s24_jobs.json`: make the media;
- `before_after.py` and `table_md.py`: the stats;
- `gen_diff.py`: the patch;
- `yield_to_queue.sh`, `pipeline*.sh` and `scan_public.sh`: orchestration.
