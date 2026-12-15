# build_p7 — Part Seven: notes 12–14, labels, whale (builder notes, 15 Dec)

Base `de9b68c`. Apply from the repo root: `git apply --binary review/build_p7/build.diff`.
- The whale clip is an `.mp4` (gitignored under `motion/public`), so it is not in the diff: copy `media/motion/public/p7/whale_calf_s24.mp4` to that path (17.7 MB).
- `build_languages_labels.diff` is kept apart on purpose (see item 5).
- No commits and no render-queue jobs. `npx tsc --noEmit -p .` is clean.
- Previews (half scale, muted): `prev_dictatorship.mp4`, `prev_sun_telescope.mp4` (P7-018 + 019b), `prev_probes.mp4`. Stills: `stills.jpg` (before | after, labelled).

## 1 · Digital dictatorship (P7-006a, `p7/Watch.tsx`)
P7-006a and 006b are now one shot, `W7(35.36)`→`W7(45.35)` (Part 36.2–46.6 s), timed with `cue()`. P7-006b (the stock control room) is gone.

| words | picture |
|---|---|
| the cut → "…everyone has said" | **A real photograph** of the Stasi Records Archive in Berlin-Lichtenberg: the "Kupferkessel" stack room in Haus 8 of the former MfS. It is a pinhole view down the aisle between the shelved files, reprojected from Maximilian Schönherr's 360° photo (Wikimedia Commons, **CC BY-SA 4.0**). A linear push of 1.00→1.06 about the aisle's vanishing point (about 1 %/s). Small caption "Stasi archive, Berlin" and a credit line, both gone by "go". |
| "and where they go" | The archive's 12 vertical lines (shelf uprights and end-panel joints, measured on the view) light up cool, and the photo dims. Each line unravels into about 35 traces: 420 people walking the record map's city, every trace live. |
| "a government that seized that record" | Every trace bends toward one point, older end first, and runs into a single cool node. Small marks flow along the traces into it. |
| "…digital dictatorship" | The streets, the blocks and the people (ember) go dark. Only the traces and the node remain. |

- Not cartoonish: no cameras, screens or rooms. All its labels were REMOVE in the audit; the credit line stays.
- Media: `tools/edit/p7_archive_media.py` makes `p7/stasi_archive.jpg` (2560×1440, about a 1.7× upsample of the 360° source, so it is soft at full size) and `data/archive_lines.json`.
- Source: https://commons.wikimedia.org/wiki/File:Archivalien_im_Depot_der_Stasiunterlagenbeh%C3%B6rde_4_%E2%80%93_360%C2%B0_Foto.jpg
- **CC BY-SA**: the attribution is on screen and in `docs/description_credits.md`.

## 2 · The Sun as a telescope (P7-018 `SolarLens`, P7-019b `RingExo`, new `p7/Lens.tsx`)

**Physics.**
- A ray passing the Sun at impact parameter b is bent by α = 4GM/(c²b): 1.75″ × (R☉/b).
- It crosses the axis at z = b/α = b²c²/(4GM) = **547 AU × (b/R☉)²** (GM☉ = 1.327e20 m³/s², R☉ = 6.957e8 m).
- So the focus is a **focal line** that starts at ~547 AU. The drawn rays b = 1.00, 1.04, 1.09, 1.15, 1.22 and 1.30 R☉ meet the axis at 547, 592, 650, 723, 814 and 924 AU.
- Rays with b < ~1.09 R☉ pass through the corona, so the usable line starts ~650 AU. The craft parks there.

**Drawing.**
- Each ray is the straight line from the limb at b to (547 b² AU, axis), and on past it. No screen point is fixed.
- Along the axis there is one linear scale per frame. It zooms out from 17,200 to 1.57 px/AU (×11,000) over ~6.4 s, from "telescope." to "than Earth is": geometric in time, smooth at both ends. (Before: ×7,500 in 3.5 s.)
- Across the axis the scale stays where the Sun's radius is 80 px.
  - At the start the picture is isotropic: true shape, and the 1.75″ bend is invisible, as it is in reality.
  - As the camera pulls out, the cross-axis stretch grows, and it is printed live ("along the axis to scale · across it stretched ×10,957 so the bend shows").
  - Straight lines stay straight under the stretch, so every frame shows the true convergence geometry.
  - The Sun is drawn as its ellipse at those scales: it starts as a disc and thins into a tall lens.
- Ruler: AU from the Sun, with linear ticks. Landmarks: Earth's orbit 1 AU, Neptune 30 AU, Voyager 1 ~173 AU (KEEP-CONTEXT).
- On "comes into focus" the focal line lights: faint from 547 to 650 AU, bright beyond. The craft appears at 650 AU.

**RingExo.**
- From 650 AU the planet's light forms an Einstein ring at b = √(650/547) = 1.09 R☉. So the ring hugs the occulted Sun at 1.09× its apparent radius (before: 5×).
- On "photograph" the ring opens into the image frame. The image (~1 km across the image plane for an Earth at 30 pc) is built **one pixel per craft position**: a 26×26 back-and-forth scan with measurement noise, and the craft's current position outlined.
- Then come four sharper passes (52, 104, 208, 416 px) and the full image by "clouds".
- The planet is drawn in code (`tools/edit/p7_exoplanet.py` → `p7/sgl_planet.png`): an Earth-like world that is not Earth, with continents, ice caps, deserts and cloud bands. Its **disc is centred in the frame at 0.8 of the frame's radius**, with no star.
- The UNSURE ring label is kept and tightened: "From ~650 AU: the planet's light, bent into a ring round the Sun".
- One added context line under the frame: "the image plane, ~1 km across · the craft records one pixel per position, over months".
- The caption marks it "Simulation, illustrative".

**Sources.**
- Turyshev & Toth, PRD 99, 024044 (2019) and PRD 103, 064076 (2021), on image recovery with the SGL.
- Turyshev et al., "Direct high-resolution imaging of Earth-like exoplanets via the solar gravitational lens", NASA NIAC Phase III final report (2020), arXiv:2002.11871.
- Helvajian et al., J. Spacecraft & Rockets 60(3) (2023): the sundiver architecture.
- The 1.75″ limb deflection: GR; measured to γ = 1 ± 2e-5 (Cassini, Bertotti et al. 2003).

## 3 · Probes (P7-020 `Probes`, new `p7/Probes.tsx`; data `p7/data/orbits.json` from `tools/edit/p7_orbits.py`)

**Frame of the shot.**
- Heliocentric, ecliptic J2000, two-body conics, seen from above.
- One linear scale per frame: 60 → 29 → 10.2 → 2.5 px/AU. The camera zooms out to fit; there is no log axis.
- The view is turned 87° so the Voyagers' way out points screen-right. This is a rotation, not a mirror.

**Clock.**
- "Dec 2026 · today", held through "In this version", with the launched probes labelled where they really are.
- It then runs (eased) to 2038.62, reached as "the late twenty thirties" ends. The solar-lens sundiver launches then.
- 2040.0 on "By twenty forty", then a slow creep.

**Drawing rules.**
- Past (before Dec 2026) is solid; plans and forecasts are dashed (house rule). The EXPERT FORECAST mark shows once the clock leaves today.
- Flybys stay as small rings: the kinks in the paths are the gravity assists.
- An arrived probe stays with its target.

| object | how | check |
|---|---|---|
| planets | JPL "Approximate Positions of the Planets" (Standish), Table 1 elements and rates, Kepler-solved each frame; orbits drawn as real ellipses; a thin one-frame streak while the clock runs | Within 0.43° of astronomy-engine (VSOP87) on 11 Apr 2030; the 0.43° is precession, J2000 → date |
| Europa Clipper | Lambert arcs: launch 14 Oct 2024 → Mars 1 Mar 2025 → **Earth 3 Dec 2026** → Jupiter 11 Apr 2030; then with Jupiter | v∞ in/out: Mars 10.23/10.13, Earth 11.36/11.60 km/s |
| JUICE | Earth–Moon 20 Aug 2024 → Venus 31 Aug 2025 → Earth 29 Sep 2026 → Earth 18 Jan 2029 → Jupiter 21 Jul 2031 (0–2-revolution Lambert, the branch with the best-matching flybys) | Venus 7.07/7.20, Earth 10.94/10.87, Earth 10.85/11.03 |
| Psyche | Electric propulsion: a shape-based low-thrust spiral between the real positions on the real dates (13 Oct 2023, Mars 23 May 2026, (16) Psyche 1 Aug 2029), then with the asteroid | Psyche's elements: JPL SBDB, epoch 13 Sep 2023 |
| Lucy | Earth 12 Dec 2024 → Donaldjohanson 20 Apr 2025 → Eurybates 12 Aug 2027 → Orus 11 Nov 2028 → Earth 26 Dec 2030 → Patroclus–Menoetius 3 Mar 2033. Asteroid elements are JPL SBDB osculating at those encounter epochs | 13.37/13.43, 5.66/5.77, 7.11/7.14, 12.39/12.51 |
| New Horizons | Lambert: Jupiter 28 Feb 2007 → Pluto 14 Jul 2015, then ballistic | 49.7 AU on 17 Apr 2021 (NASA: 50 AU) |
| Voyager 1, 2 | Straight asymptotes. V1: RA 17h13m, Dec +12.0°, 16.9 km/s, 121.6 AU at the heliopause on 25 Aug 2012. V2: RA 20h06m, Dec −57.5°, 15.2 km/s, 119.0 AU on 5 Nov 2018 | Ecliptic lon/lat: **V1 255.9°/+34.9°, V2 290.4°/−36.3°, 34.5° apart in longitude** (the old drawing had them ~180° apart). Dec 2026: 172.6 / 145.0 AU (V1 is one light-day out ~Nov 2026) |
| Dragonfly | Direct conic: launch 10 Jul 2028 → Saturn 1 Dec 2034, then with Saturn (Titan) | Any Earth flyby on the published route is not modelled |
| Uranus Orbiter and Probe | A Jupiter-assist window found by search: launch 2031.13, Jupiter 2033.21, Uranus 2043.83 | v∞ at Jupiter 7.04/7.04; C3 83 km²/s² (a study, not a mission) |
| Interstellar Probe | JHU APL concept: launch 2036, ballistic Jupiter assist (rp 1.1 RJ), C3 ≤ 300. Best: launch 2036.68, Jupiter 2037.47 | Exits at 7.25 AU/yr, 34 km/s (APL: ~7 AU/yr) |
| solar-lens test mission | Solar-sail sundiver launched 2038.62: ballistic fall to perihelion q = 0.15 AU, then out on the hyperbola with that perihelion at v∞ = 22 AU/yr | Gold, as the lens shot's light |
| "dozens more" | 30 sundivers launched 2036–2040: q 0.10–0.25 AU, v∞ 14–24 AU/yr. Revealed on "dozens", each with a faint line showing where it is bound | |

**Sources.**
- Standish, JPL SSD "Approximate Positions of the Planets".
- JPL Small-Body Database osculating elements, taken from CelestiaContent `data/asteroids.ssc`.
- Mission pages: NASA (Europa Clipper, Psyche, Lucy, New Horizons, Voyager status, Dragonfly) and ESA's JUICE timeline.
- Planetary Science Decadal Survey 2023 (Uranus Orbiter and Probe).
- McNutt et al., Interstellar Probe study report (JHU APL, 2021).
- Turyshev et al. 2020 and Helvajian et al. 2023 (sundiver perihelion 0.1–0.2 AU, ~20–25 AU/yr).
- Solvers: Lambert by universal variables with 0–2 revolutions (Curtis, alg. 5.2); universal Kepler propagation (Curtis, alg. 3.4).

**Limits.**
- JPL Horizons was not reachable from this session (host blocked). So the paths are two-body conics through the published dates, not the flown ephemerides: no deep-space manoeuvres, planets treated as points, the Earth–Moon flyby treated as Earth.
- The plan view projects the Voyagers (±35° latitude) onto the ecliptic.
- The sundiver headings follow from the launch dates; the real ones depend on the target.

## 4 · Closing shot credit (P7-028, `p7/Close.tsx`)
- The ISS caption over the title is gone.
- `docs/description_credits.md` gains: "Closing plate under the coin and the title … NASA ISS photograph iss061e123823 (Expedition 61), public domain".

## 5 · Labels (`labels_audit.csv`, P7)
- **Removed:** every P7 REMOVE row.
  - Failures 183/185.
  - Footage 15, 16, 27, 36, 49, 59, 69/70, 104–106, 119, 137/138, 147, 156, 177/178, 187, 198.
  - Code 206 (the "A few megacorporations" title), 208, 287, 288.
  - Act 78.
  - Civic 74–78 (including the Pact caption, class REMOVE), 155–159, 279–282.
  - Space 82–90, 142–144, 210, 213–215: those shots were rebuilt without them.
  - Space 289.
  - Watch 87, 92, 109.
- **Kept:**
  - The UNSURE leverage caveat (Code 289).
  - The Sun-lens ring explanation, tightened (item 2).
  - Every KEEP-CREDIT and KEEP-CONTEXT row.
  - Probe names stay at today's opening only.
- **Backdrops:** wherever only a source line or tag now remains, `Shade` (top and bottom bands) is replaced by a lighter top-only `CapShade`.
  - Shots: gas, skid, ER-2, market, lineman, school, whale, LCRT, Dextre, newborn, meal, chamber.
  - LCRT and newborn had a double Shade.
- **`Languages.tsx`** (REMOVE 185, 189, 191) is in `build_languages_labels.diff`, not in `build.diff`.
  - Line 185 sits next to the chart key (187) that another agent is fixing.
  - Apply it after that fix: three small hunks, which may need a hand merge.

## 6 · Whale (P7-015, `p7/Footage.tsx`; director's extra item)
- The eye clip with its clicks is unchanged.
- The Mauritius still is replaced by Geoff's supplied clip (YouTube 5QM4fksn2Kc, Dominica). Source window: **0:21.7–0:28.7**, the adult swimming level with the calf below.
- Its burned-in subtitles there sit at y ≈ 1210–1250, on 20.5–25.3 s and from 28.75 s (checked frame by frame on the bottom band).
  - So the 16:9 crop is the **top 1190 rows**: 2116×1190 from x 60, scaled to 1920×1080 (a 0.91× downscale).
  - No caption is in frame at any moment, and there is no logo.
  - **Watch point:** the clean stretches with no subtitle at all (1:10.75–1:17, 1:38.75–1:44) are under 6 s and show other action.
- Processing: real speed, 59.94 → 24 fps, P7 grade (colorlevels 0.04, contrast 1.04, light grain), audio dropped, no push.
- The shot uses ~6.0 s of the 7.0 s take; the rest is spare for re-pacing.
- On-screen caption: "A sperm whale and her calf, Dominica · coda type: Gero et al. 2016".
- `docs/description_credits.md` gains a supplied-clip line (fair use). The old still is marked no longer used.
- Script: `tools/edit/p7_whale_media.sh`.

## Needs a look
1. The archive photo is a ~1.7× upsample of a consumer 360° camera. It reads well at half scale and is soft at full size.
2. The trace convergence (dictatorship) reads as a starburst into the node. If it should stay more "trace-like" at the end, cap the bend weight.
3. In the probes shot, Dragonfly is drawn on a direct conic.
