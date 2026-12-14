# Geoff's 14 Dec notes, P1-P3 (+ the P5 items 17-18): where each one lives

Master: `renders/FILM/Dawn_master_20261214_2000.mp4` (24 fps). Film time = section start (manifest) + section time.
Frames: `review/notes_1214/frames/nNN_*.jpg` (all at most 1024 px). Read-only: no tracked file was edited.
Effort: S = under 1 h of code + one section re-render · M = half a day or a new asset · L = a day or more.

---

## 1 · Flash between steel hall and robot arms (L29) · BUG

| | |
|---|---|
| Shot | C1 steel hall → C3a robots building, `motion/src/sectionC/SectionC.tsx:90-91` (cut at `cue('L29','Every')`) |
| Narration | "Physical work runs on a slower clock." (hall) / cut on "Every robot has to be built …" |
| Stray frames | **SECTION-C_v11 frames 66 and 67** (0-based) = **master frames 8512-8513, 05:54.667 and 05:54.708**. Frame 68 is the yellow arms. |
| On screen | 2 frames of a different take: a bright warehouse with racking and tote stacks (`n01_secC_f56-80.jpg`, `n01_master_354.5.jpg`) |
| Root cause | Not a Sequence/gap problem. The **source clip has its own scene cut**: `assets/broll/C/robots_built/pixabay_141581.mp4` (25 fps, 4K) cuts from the warehouse to the arms at **8.08 s** (`n01_src141581_7.6-8.4.jpg`). `tools/edit/sectionBC_broll.py:16` trims from **8.0 s**, so `motion/public/sectionC/c01_build.mp4` frames 0-1 are the old take (`n01_c01_build_f0-4.jpg`). |
| Fix | `sectionBC_broll.py:16`: in-point 8.0 → **8.12** (keep dur 6.6; the source runs to 21.6 s). Rebuild `c01_build` (`python3 -I tools/edit/sectionBC_broll.py ROOT c01_build`), re-render SECTION-C, re-assemble. Effort **S**. |

## 2 · Motors/gearboxes exploded actuator (L29) · plan a Blender render

| | |
|---|---|
| Shot | C2 actuator, `SectionC.tsx:92` → `motion/src/sectionC/Actuator.tsx` (327 lines) |
| Film time | **05:58.33-06:02.92** (4.58 s, section frames 154-264), then C3b power plant (0.4 s dissolve) |
| Narration | "the motors, gearboxes, batteries and sensors, the factories that make them" · motors 05:58.46 · gearboxes 05:59.22 · batteries 06:00.10 · sensors 06:00.78 · "them" 06:02.64 |
| How it's made | **Live three.js in the Remotion frame** (WebGLRenderer, ACES, one hard key light + PCF shadows, 4-subframe motion blur `SUB=4`). Geometry is procedural `THREE.Shape` extrusions (gear teeth profiles, stator bore), quarter-sectioned static parts; canvas textures for the encoder disc and lamination bump. Not a still: the old generated still `public/sectionC/c02_actuator.jpg` is unused. |
| Motion | assembled hold 0-0.2 s, axial explode 0.2-1.95 s (`EX0/EX1`, `Actuator.tsx:72`), offsets per group `OFF` (`:74`, mm along the axis): output flange -72, bearing -38, gear 0, wave generator +4, housing/stator +48, rotor +100, encoder +140, rear cover +176. Wave generator turns 1 rev/s, flexspline 100:1 the other way. Battery cell slides in from the left at ~0.75-1.75 s. Camera 19° lens, rear three-quarter, dollies back 560→730 mm and drifts 4° (`:271-276`). |
| Parts shown | output flange · cross-roller bearing (44 rollers) · flexspline cup (200 teeth) in circular spline (202 teeth) · elliptical wave generator + 30-ball flexible bearing · frameless motor: 36-slot wound stator (copper) in housing + 42-magnet rotor on hollow shaft · optical encoder disc + read head · rear cover · one Li-ion cylindrical cell |
| Labels (`:320-323`, land on the words) | "frameless torque motor / wound stator · magnet rotor" · "strain-wave gear · 100:1 / flexspline: 200 teeth · circular spline: 202" · "battery cell / Li-ion · the pack is in the torso" · "encoder / position sensor: disc + read head". Caption top-right (`:325`): "one humanoid joint actuator, running · illustration in code …" |
| Layout | full frame, black ground, stack runs left-right across the middle third; labels: motor top-centre, encoder right, gear bottom-centre, battery bottom-left (`n02_actuator_0602.jpg`) |
| Plan | A `tools/blender/actuator.py` in the `solar_panel.py` mould: same part list and offsets, real materials (machined Al, copper windings, NdFeB, steel rollers), Cycles low-sample/EEVEE 110 frames (4.58 s) + 0.4 s tail; export the label anchor points per frame (or keep 2D labels at fixed screen points) and composite in Remotion over the PNG sequence. Effort **M-L**. |

## 3 · Unitree clip: swap the tray-to-box take for the motor-assembly take (L29)

| | |
|---|---|
| Shot | C5 humanoid, `SectionC.tsx:98`, plays `public/sectionC/c05_unitree_s24.mp4` (7.42 s file) |
| Film time | **06:20.75-06:27.54** (6.79 s) |
| Narration | "They matter because they can work anywhere built for people, including the factories that make more robots." (after "Humanoids are the newest arrivals …", which is the voxel stadium C4h) |
| Now | `tools/edit/supplied_11dec_media.py:44`: `F23_unitree.webm` **23.1-26.65 s** played at half speed (`setpts=PTS*2`; the source is a 2x speed-up) = the robot moving steel parts from the tray into the blue box (`n03_unitree_0624.jpg`). |
| Source | `assets/broll/incoming_geoff_11dec/F23_unitree.webm` (2560x1440, 50 fps, 44.64 s, captioned "2x speed"). Sheets: `n03_F23_unitree_every2s.jpg` (whole clip), `n03_F23_0-7.5_every0.5s.jpg`, `n03_F23_7.5-23.5_every1s.jpg`. |
| Source shots | 0.0-23.0 s: **motor assembly** (one continuous camera; the humanoid picks up and seats stator/rotor parts on a blue bench). Overlays: title "Unitree Embodied AI Model Manufactures Robots in Factory" at 0-~0.5 s; bottom caption "Real factory footage, not AI generated, 2x speed" ~0.5-4.2 s. 23.0-42.4 s: the tray-to-box shot (in use). 42.4+: Unitree end card. |
| In/out | **Use 4.6 → 8.0 s** (clean of both overlays; picks up a wound stator and seats parts on it). Played at half speed (real time) that is 6.8 s, exactly the shot. Alternatives: 8.0-11.4 s or 10.5-13.9 s (seating the rotor). The clean window is 4.5-23.0 s = 18.5 s of source = 37 s real time, so it is **long enough** (needs 3.4 s of source). |
| Fix | `supplied_11dec_media.py:44`: `23.1, 3.55` → `4.6, 3.55`; rebuild `sectionC/c05_unitree` (+ the `_s24` conform used by SectionC.tsx), re-render SECTION-C. Effort **S**. |

## 4 · Joints cost share: the bar is filled with the network motif (L31)

| | |
|---|---|
| Shot | C7a cost share, `SectionC.tsx:100` → `motion/src/sectionC/CostShare.tsx` |
| Film time | **06:33.21-06:37.50** (4.29 s) |
| Narration | "The joints alone make up roughly half of what a humanoid costs." · joints 06:33.34 · half 06:34.90 |
| Fill | `CostShare.tsx:31-34`: `makeLive([...bar's left half], 2.4, 23)` + `drawLive(...)` clipped to `x <= BAR.x + BAR.w*share`, over a 20 % mint (`INKS[5]`) rect. `makeLive/drawLive` (`sectionB/kit.tsx:68,93`) is the film's **"living web" of machine minds** (multi-ink node clusters, snapping links, a bold relay path), the superintelligence motif (`n04_costshare_0636.jpg`). |
| Fix | Replace the web with money: stacked coins / banknote engraving texture in the film's "steel = money" ink (as `p2b/Dividend.tsx` coins/notes), or line items of the parts bill (motors, gearboxes, sensors) stacking to ~50 %. Keep the bar geometry and the 40-60 % bracket. Effort **S**. |

## 5 · The glass bubble over the Earth ("takes control … nuclear weapons") (L41)

| | |
|---|---|
| Shot | P2-010a, `motion/src/p2a/shots.tsx:55` → `motion/src/p2a/Catastrophe.tsx` (Burst `:29`, Glass `:75`) |
| Film time | **09:24.05-09:34.73** (10.67 s), word-warped from an older take (anchors `shots.tsx:56-57`) |
| Narration | "Some of these paths end in catastrophe. In others, a system takes control for what it judges to be our own good, perhaps to stop countries from using nuclear weapons on each other." · Some 09:24.16 · catastrophe 09:25.60 · In 09:27.10 · takes 09:28.42 · good 09:30.74 · nuclear 09:32.94 · each 09:33.82 · other 09:34.02 |
| Part 1 (09:24.05-~09:27.2) | mini burst: one circle on black, 7 real photos cut faster (ransom screen 11 fr, stock ticker 9, empty apron/hazmat 9, gas-mask drill 8, dark city 6, missile silo 7, H-bomb 14 = 64 frames); the circle grows into the Earth's disc and hands over at "In others". |
| Part 2 (~09:27.2-09:34.73) | `<Earth>` night side (lat 38, lon 62 → +6° drift, city lights ×1.7). A cool glass sphere (radial fill, rim stroke, two highlights) **drops from above and closes 09:28.30-09:29.03** on "takes control", seam flash 0.6 s. Two warm launch arcs (Dombarovsky→Beijing, Yumen→Moscow) rise from **09:32.69 / 09:33.00**, **stop dead at 09:33.73**, a cool ring snaps round each head (0.35 s), trails turn cool and fade to the cut. No text. (`n05_catastrophe_0925-0934.jpg`) |
| Rework note | "More overarching control": e.g. the machine's control drawn over the infrastructure itself (grids, ports, satellites, launch sites lit and held in a cool lattice; the cities' lights stay warm under it), instead of one bubble + two arcs. Effort **M**. |

## 6 · Design-engine node graph frozen ("Encryption is one case … a new drug") (L45) · BUG

| | |
|---|---|
| Shot | P2-017, `p2a/shots.tsx:65` → `motion/src/p2a/DesignEngine.tsx` |
| Film time | **10:36.29-10:43.91** (7.62 s) · Encryption 10:36.40 · general 10:38.16 · drug 10:41.44 · pathogen 10:42.96 |
| Root cause | `DesignEngine.tsx:73` builds the mind with `buildMind(6262, 1500, 3000, 20, true)`: **epochs only up to ~22 s of mind time** (`abstract/Neural.tsx:74-75`). `:98` draws it with `drawMind(ctx, mind, t * (1 or 1.6), …)` where **`t` is absolute Part Two time (~172-180 s; ×1.6 = ~275-288 s)**. Past the last epoch `drawMind` (`Neural.tsx:83-88`) stays in the final epoch: no cluster moves, no yaw steps, no edge growth, searches long finished → a still image. Not a Freeze/frame-0 problem (the shot is not warped). |
| Evidence | Mean abs difference of the centre 500x500 between 10:37.5 and 10:39.5 = **0.002 grey levels** (static). Frames `n06_design_637.5/639.5/641.8.jpg`. |
| Fix | Pass shot-local time: `drawMind(ctx, mind, (t - at) * speed + 2, …)` (as `p2a/Diagrams2.tsx:147` does with `t - at + 4`), with speed integrated so the 1.6x busy phase does not jump. Effort **S**. Others with the same pattern: `p2a/Stretch.tsx:47` (`t + 8`, dur 70: fine, t ≤ ~15) and `p2a/Creature.tsx:88` (`t + 7`, dur 40) are worth a 1-minute check. |

## 7 · "A treaty can rest on evidence" map: dots in the ocean (L51)

| | |
|---|---|
| Shot | P2-028 clusters, `motion/src/p2b/Map.tsx` (`Clusters`, `:48`) |
| Film time | **13:03.79-13:16.07** · "and a treaty can rest on evidence" 13:12.12-13:13.70; stations light from "and" over ~1.5 s |
| Dots | **Real CTBT IMS facility coordinates**, not random: `data/ims_stations.csv` (317 rows, 1 dp, parsed from the CTBTO IMS map PDF Aug 2021, `data/ims_stations.SOURCE.md`) → `tools/data/export_ims_stations.py` → `motion/src/p2b/ims.json` → projected in `Map.tsx:31-36`, drawn at `:97-100`. |
| Why at sea | (a) the land fill is **world-atlas land-110m** (`Map.tsx:15,23-25`), which drops small islands, so island stations (Wake ×3, Midway, Ascension, Tristan da Cunha, Bermuda, Azores, Chatham, Diego Garcia, Kerguelen, Macquarie, Cocos …) float on blue; (b) hydroacoustic stations genuinely sit at sea; (c) 1-dp coordinates. Measured with d3 `geoContains`: **75 of 317 outside land-110m, 43 outside land-50m**. (land-10m fails `geoContains` here: winding issue, everything tests as inside.) `n07_ims_map_1315.jpg` |
| Land data in repo | `motion/node_modules/world-atlas/`: land-110m/50m/10m, countries-110m/50m/10m (Natural Earth). `motion/public/earth/earth-water.png` (1600x800 water mask), `earth-topology.png` (2048x1024). |
| Fix options | (1) Draw land from **land-50m** (or 10m with a rewind) so islands exist; bump islands with a station to a minimum radius. (2) Drop or separately mark sea stations (HA hydrophones as small rings, "at sea" in the key). (3) Snap each station to the nearest land-50m polygon if < 50 km off (rounding). Never invent positions. Effort **S**. |

## 8 · Oak Ridge Frontier supercomputer: janky 2.5D (L53)

| | |
|---|---|
| Shot | P2-033a weights, `motion/src/p2b/Footage.tsx:71-72` (`Weights` → `Still src="hall" push 0.08 drift [0.035, 0.004]`, `:18-21`) |
| Film time | **14:06.19-14:11.72** (5.53 s) under "Most people in the field would also sign a longer list. It starts with securing model weights" (label "securing model weights" at +4.1 s) |
| How 2.5D is made | `motion/src/parallax/Parallax.tsx`: **one still + one depth map, a full-screen fragment shader**. Per pixel: `p = uv - cam*(d - 0.25)`, refined by **4 fixed-point iterations** (`:21-22`), no occlusion, no inpainting, no layer split. `zoom = 1.04 + push*e`, `cam = drift*(e - 0.5)` (`:63-66`). Depth: Depth Anything V2 small (ONNX, 840 px inference, bicubic up to 2560x1440, percentile stretch) via `tools/coin/depth.py`; image `public/p2b/hall.jpg` = Commons "Frontier supercomputer (10).jpg" (ORNL, CC BY 2.0). |
| Artefact | Depth edges between the near rack tops and the ceiling cable trays/hangers are torn and serrated (iteration aliasing), background next to the rack edge stretches (rubber sheet), and the rack row's straight lines bend because its depth ramps along the row. Visible at the right of the near rack cap by 14:11.6 (`n08_ornl_crop_1to1.jpg`: 846.4 vs 851.6 s). Also `n08_ornl_846.4/849.0/851.6.jpg`, still + depth `n08_ornl_still_and_depth.jpg` (the ceiling hardware is as "near" as the racks). |
| Fix | For this shot: plain push (no parallax, as `Whistle` and the facade fix N31), or 2-3 hard layers (racks / ceiling / floor) with masks and inpainted backplates; for the shader generally: more iterations + edge-aware depth (median/bilateral, dilate near) and a smaller drift (0.035 → 0.012). Effort **S** (plain push) / **M** (layers). |

## 9 · US-China Pact map: text under the climate box, covered at once (L55)

| | |
|---|---|
| Shot | P2-034 globe, `motion/src/p2b/PactMap.tsx` (`ClimatePanel` at `:158`, panel rect x 720-1200, y 290-580) |
| Film time | shot 14:26.14-15:03.45. The glitch: **14:57.1-14:58.2**. "A fixed share of that computing goes to problems …": A 14:57.04, fixed 14:57.28, share 14:57.52 |
| Covered text | **"computing power" / "capable models" / "a share of the revenue"** with their chip/model/coin glyphs, at x 760, y 300-392 (`PactMap.tsx:167-169`): the three flow labels from the access beat (14:39-14:42). They come back at ~14:57.1, the panel fades over them 14:57.38-14:57.98, the siphon removes them by ~14:58.4. Sheet `n09_pactmap_896.5-898.5.jpg`, frames `n09_pactmap_897.45.jpg` (labels back), `897.95` (under the panel). |
| Root cause | Opacity `lab(at) * (1 - back) * (1 - siphon)` (`:168`). `back` (`:92`) hides them during the September channel beat, but `back` ramps back to 0 at `fixed - 0.4 → fixed + 0.2` while `siphon` (`:95`) only rises at `fixed + 0.3 → + 1.1`, so for ~0.6 s the labels are fully visible again. Not an older version: the same labels resurfacing. |
| Fix | Once hidden, keep them hidden: `* (1 - lab(c.sept - 0.2, 0.6))` instead of `(1 - back)`, or `* (1 - siphon) * (t < c.sept ? 1 : 0)`-style latch. Effort **S**. |

## 10 · "People's share of all work, 2026 to 2032": the superintelligence block; are the curves real? (L57)

| | |
|---|---|
| Shot | P2-040 ruler 2030, `p2b/shots.tsx:59` → `motion/src/p2b/Ruler.tsx` (stage `laws`) |
| Film time | **15:30.39-15:39.51** (9.12 s) · "The way the gains are shared has to be fixed while people still have the leverage to insist on it, which in practice means passing laws before twenty thirty." · The 15:30.61 · laws 15:37.01 · twenty thirty 15:37.81-15:38.21 |
| The block | `Ruler.tsx:17` `BAND = {x: xp(2028), w: xp(2030)-xp(2028), h: 230}`, outlined at `:78`, filled with the living web (`:35, 41-45`), labelled "superintelligence · 2028 or 2029 / this film's premise" (`:93-94`). It is the **premise uncertainty window** (arrives 2028 or 2029), so it is a box that stops at 2030 (`n10_ruler_laws_1537.jpg`). Fix: draw it as a ramp (density/height rising from 2028 to full by 2029.5) that continues to the right edge (2032), e.g. reuse `machineShare` as its envelope. Effort **S**. |
| The curves | **Actual simulation output, and one is exactly 1 − the other.** `Ruler.tsx:21-22` `LAB` = `data/wargame_labour_by_year.csv` (wargame v5 run 4316, 1 Jan values, trillion hours: human thinking + physical, machine thinking + robot physical), checked row by row for 2027-2033. `machineShare(yr) = m/(h+m)` (`:23-24`, machine hours log-linear between years, human linear). Cool line = `machineShare`; warm line = **`1 - machineShare(y)`** (`:52, 58`). So they are mirror images about 50 % by construction (two shares of one total always sum to 100 %). Before 1 Jan 2027 the curve is clamped to the 2027 value (flat from "today"). Crossing ≈ 2028.6, labelled "machines do most of the work · 2028". |
| Note | If Geoff wants two independent curves, plot hours (human flat ~8.3 tn h, machine exploding) on a zoomed-out linear axis; shares will always be inverse. |

## 11 · Alaska dividend chart: iridescent oil fill (L59)

| | |
|---|---|
| Shot | P2-045 pfd, `p2b/shots.tsx:63` → `motion/src/p2b/Pfd.tsx` |
| Film time | **16:14.99-16:28.22** (13.23 s; the chart, then "A far larger resource" squares) · "…paid every resident a yearly share of its oil wealth, through booms and busts, and it remains hugely popular there. An AI dividend would work the same way, on a resource far larger than Alaska's oil." |
| Fill | `Pfd.tsx:50` `pfdOil` vertical gradient (crude brown → black) as the area fill (`:68`), + `:56-63` `pfdSlick` filter (feTurbulence fractal noise → rainbow table: violet/blue/teal/green/gold/magenta = thin-film oil iridescence) in `screen` blend at 0.62, masked by a vertical fade, drifting left 4 px/s, + `pfdSheen` 12 px blurred rainbow stroke under the line (`:51-52, 73`). Added on Geoff's 14 Dec "oil, iridescent". (`n11_pfd_1619.jpg`) Data: `data/alaska_pfd_amount_by_year.csv`. |
| Fix | Replace the slick with money/resource: a fill of the film's steel "money" ink with a banknote guilloche / engraved line pattern, or stacked coin rows to each year's height (coin = film motif). Keep `pfdOil` only as a dark base. Effort **S**. |

## 12 · Coin → planet → "Part Three, The Mind" (J3)

| | |
|---|---|
| Join | J3, P2B end → P3A card. Coin shot P2-049 **16:47.37-16:55.09**; the J3 dawn is its last 2.5 s (**16:52.58-16:55.08**); the card from 16:55.08 (`n12_J3_join_1011-1019.jpg`). |
| Built now | **The master already has J3 v3 "dawn"** (`cardout/variant.ts` `J3 = 'dawn'` default; COIN-DAWN3 frames rendered 14 Dec 14:05, `render_queue/done/9p2_COIN-DAWN3_v01.sh`; P2B_v11 rendered 19:00). Coin hangs on heads (hand + sun), 0.5 s eased dissolve from `p2b/coin.mp4` into the Blender plate, the light slides behind the coin, the rim crescent pushed onto the Part Three limb, sun breaks at +24°, ignition runs right → left, card blooms in (`COIN_ENTER`). |
| J3 v3 files | `motion/src/cardout/CoinDawn3.tsx` (comp, `RIM3`/`LIMB3`, `TRACK`), `motion/src/p2b/Footage.tsx:136-161` (`Coin3`, push easing), `motion/src/p3a/PartCard.tsx:18` (`enter=COIN_ENTER`), `motion/src/cardout/variant.ts`, `tools/coin/coin_dawn3.py` (Blender: same coin, new light + camera), plate `motion/public/p2b/coin_dawn3/0001-0060.png` (1080p), job `render_queue/done/9p2_COIN-DAWN3_v01.sh`, doc `docs/match_cuts_20261212.md` "Round 3", preview `review/match_cuts/J3_v3_dawn_into_P3*.mp4/_sheet.jpg`. |
| J2-B (approved) files | `cardout/CoinDawn.tsx`, `tools/coin/coin_dawn.py`, plate `public/sectionC/c12_dawn/`, `sectionC/SectionC.tsx:74-88` (`CoinC12` 'dawn' + the v3b 8-frame under-then-over `C12Over`), job `9p1_COIN-DAWN_v01.sh`. Reference sheet `n12_J2_join_ref_459.5-467.5.jpg`. |
| Read | J2 turns the coin to edge-on so the rim is a thin lit arc that becomes the limb, with a short dark beat; J3 v3 keeps the coin large and face-on, so the change reads as a fade of a big coin into the planet. If "the same way as the last one" means "like J2", the closest build is J2's own mechanism on P2B's coin: turn to edge-on (heads), Blender plate via `coin_dawn.py` with the Part Three limb fit, the v3b 8-frame hand-off. Effort **M** (one Blender plate, 60 frames, + comp + P2B re-render). Worth confirming with Geoff which "last one" he means. |

## 13 · Telehealth phone at 3 a.m.: overlay off the screen (L77)

| | |
|---|---|
| Shot | Night, `motion/src/p3b/P3B.tsx` (`NIGHT_AT`) → `motion/src/p3b/Night.tsx` |
| Film time | **22:05.14-22:10.14** (5.0 s) · "They're also there at three in the morning, in any language, when a child's fever won't come down." (They're 22:04.65 … down 22:08.97) |
| Build | Generated still `public/p3b/night.png` (2560x1440, Seedream, ledger P3-029). The screen UI is HTML mapped by a **true perspective homography** (`matrix3d`, `Night.tsx:13-22`) onto the hand-set quad `Q` (`:11`), border-radius 34, under a 1.02 → 1.57x push toward the phone (`:33-38`). |
| Measured | Bright-screen mask of the still (threshold 200, largest blob, approxPolyDP): real screen corners **TL (1320, 832) · TR (1502, 766) · BR (1785, 960) · BL (1595, 1038)** vs overlay `Q` **(1322, 818) · (1500, 765) · (1790, 970) · (1595, 1038)**. TL is **14 px too high** (onto the bezel/notch), BR **10 px low, 5 px right** (onto the bezel). Area: overlay covers 55.6k of the 62.4k screen px; **6.8k px (11 %) of real white screen show** along the left long edge and the top, and **1.5k px of overlay lie on the bezel**. ×k (up to 1.57) in frame. The notch is covered. (`n13_night_still_phone_Q.jpg` = still with `Q` in red; `n13_night_master_2207_crop.jpg` = the double edge in the film) |
| Fix | Set `Q` to the fitted corners (inset 1-2 px), match the corner radius, cut the notch (or clip the overlay with the still's own bright-screen mask as a CSS mask). Effort **S**. |

## 14 · Endometriosis image provenance; women's consultation clip (L79)

| | |
|---|---|
| Endo shot | EndoScan, `P3B.tsx:82` → `p3b/Review6.tsx:30` (`EndoScan`), image from `p3b/Scans.tsx:18` `ultrasound()` |
| Film time | **22:41.67-22:49.07** (7.4 s) · "Endometriosis affects roughly one in ten women of reproductive age, often with severe pain, and in many countries" (Endometriosis 22:41.74) |
| Provenance | **Neither a photo nor generated: a procedural ultrasound drawn in code** (speckle, sector, uterus + endometrioma blobs, calipers "D1 3.6 cm", fake "TV 7.5 MHz · depth 16 cm · gain 52" readout). On-screen source: "Transvaginal ultrasound, drawn in code from typical findings". No ledger row for it (`ledger/generations.csv`). (`n14_endoscan_2244.jpg`) So it is not a real image. |
| Fix | Source a real transvaginal ultrasound of an endometrioma (Wikimedia Commons / Radiopaedia-licensed case, licence permitting), keep the labels/caliper as overlays; or a real laparoscopy still. Effort **S** once a licensed image is found. |
| Women clip | `P3B.tsx:79` `p3b/women_s24.mp4` from `assets/broll/P3B-clinic_49816.mp4` (Pixabay 49816, Hassas_Arts, 15.1 s source), **22:35.06-22:41.67 (6.61 s)** · "Women were under-studied for most of modern medicine's history, and the conditions that mainly affect them were under-funded." (`n14_women_clip_2238.jpg`). `docs/sources_P3.md:62` already flags: the patient is pregnant, a weak fit. A second clip fits: split 3.3 s + 3.3 s (cut on "and the conditions", 22:38.42). Effort **S** (+ sourcing). |

## 15 · L83 expert forecasts: the gallery jerks (L83)

| | |
|---|---|
| Shot | Firsts, `P3B.tsx` (`L83_AT`) → `motion/src/p3b/Firsts.tsx` |
| Film time | **23:39.64-24:13.92** · "Expert forecasts … a string of firsts" 23:39.74; panels arrive ~23:44.9, 23:51.4, 23:56.5, 24:02.2, 24:05.3, 24:08.6 |
| Code | `Firsts.tsx:37-40`: camera `cx` = sum over panels of `GAP(1150 px) * easeInOut((s - (t_i - 0.7)) / 0.9)`, `easeInOut = Easing.bezier(0.65, 0, 0.35, 1)` (`lib/theme.ts:11`), plus `18 px / 30 s` "never fully still" drift. So: **1150 px in 0.9 s with a steep in-out ease, then a dead hold** of 2-6 s. |
| Measured | Phase correlation on the master: moves at 23:50.0-50.8, 23:55.8-56.6, 24:01.5-02.4, 24:04.0-05.4, 24:07.8-08.7, each **peaking 164-179 px/frame** (1080p) and **0 px/frame during holds** (the 0.6 px/s drift rounds to nothing). |
| Fix | One continuous path: a monotone cubic (Fritsch-Carlson) through panel-centre keyframes at their word times, with a velocity floor (e.g. 40-60 px/s through each "pause") and 2-2.5 s transitions, so peak speed falls to ~25-30 px/frame and it never stops. Effort **S**. |

## 16 · Ageing number lines: the quarter-slower line stretches instead of extending (L87)

| | |
|---|---|
| Shot | Ageing, `P3B.tsx` (at 249.0) → `motion/src/p3b/Charts.tsx:184` |
| Film time | shot **25:13.38-25:24.74**; the stretch runs **25:15.17-25:17.27** · "Slowing human ageing by a quarter would add something like fifteen years of life, most of them healthy …" (Slowing 25:13.92, fifteen 25:16.80, healthy 25:19.16) |
| Logic | `Charts.tsx:188` `stretch(a) = a ≤ 25 ? a : 25 + (a - 25)(1 + st·15/48.2)`: every age after 25 is spread so 73.2 → 88.2; the second bar is drawn to `stretch(73.2)` (`:218-221`), its milestones 40/50/60/70 slide right with leader lines from the top bar (`:222-223`), caption "the body reaches each age later". So the **whole later life stretches** by design ("biological ages arrive later"); only the 73.2 → 88.2 tail turns cool on "healthy". (`n16_ageing_2514_2518.jpg`, top = before, bottom = after) |
| Fix | Keep the second bar identical to the first (milestones fixed) and **append** a 73.2 → 88.2 segment (cool = healthy years) with "+15 years". Effort **S**. |

## 17 · "The dividend … tested": the carer holding a man's leg (L109, Part Five)

| | |
|---|---|
| Shot | P5-013 "a carer: dividend + job guarantee (N63)", `motion/src/p5/shots.tsx` → `motion/src/p5/Review5.tsx:302-305` (`Care`) |
| Film time | **32:05.19-32:13.71** (8.51 s) |
| Narration | L109 "This is when the domestic half of the Pact is tested, because the dividend and the job guarantee have to grow as fast as the jobs disappear." (This 32:05.21, tested 32:07.57, dividend 32:08.65, disappear 32:12.05); steps "the Pact at home, tested" / "the dividend and the job guarantee" / "growing as fast as the jobs disappear" |
| Clip | `motion/public/p5/care.mp4` (8.71 s) ← `assets/broll/P5-L109_229071.mp4`, **Pixabay video 229071**, in 2.0 s, 8.7 s, warm grade (`tools/edit/p5_r5_media.py:21`): a woman in a white coat holding the leg of a man in a wheelchair (`n17_p5_care_3209.jpg`) |

## 18 · Office clips: swap intro and "mortgages" (L1 / L109)

| | Intro office (now) | "Mortgages" office (now) |
|---|---|---|
| Shot | `motion/src/open/OpeningFull.tsx:68`, seg `L1 + CUT.think → L1 + CUT.port` (`:33`) | P5-011 office, `motion/src/p5/shots.tsx:48` → `motion/src/p5/Footage.tsx:33-36` |
| Film time | **00:10.80-00:13.00** (2.2 s) | **31:52.66-31:55.25** (2.59 s, cut on "while" − 0.08) |
| Narration | L1 "machines will likely be doing more of the world's thinking work …" (machines 00:10.48, thinking 00:12.52) | L109 "From about 2029, machines take on much of the office work that pays for mortgages," (machines 31:51.91, office 31:53.31, mortgages 31:54.39) inside "the years between the two crossovers are hard …" (P5-010 commuters + Gap Ruler 31:43.31-31:52.66 before it) |
| Clip | `open/thinking_office_s24.mp4` (3.33 s) ← `assets/broll/OPEN-think_27091.mp4` (Pixabay 27091, chuduyen215, 12.5 s), in 2.0 s for 3.2 s (`tools/edit/p5_r6_media.py:41`) (`n18_open_office_0011.jpg`) | `p5/office_r7.mp4` (3.0 s, 72 frames) ← **Geoff's F35** `assets/broll/incoming_geoff_14dec/F35_office_open_plan.mov` (1280x720, 23.976 fps, 10.6 s), frames 12-84 (`tools/edit/supplied_14dec_b_media.py:17`) (`n18_p5_office_3154.jpg`) |

- The swap fits both ways on length: 27091 (3.2-3.3 s) ≥ the 2.59 s P5 slot; F35 (3.0 s cut, 10.6 s source) ≥ the 2.2 s intro slot.
- F35 is 720p, upscaled. In the cold open (the film's 2nd shot) that softness shows more than at 32 min. Pick its sharpest 2.2-3 s and keep the P5 grade off it (use the opening's grade).
- Effort **S**: point `OpeningFull.tsx:68` at an F35 cut made for the opening (opening grade), and `p5/Footage.tsx:34` at the 27091 clip (P5 grade). Re-render OPENING + P5.
