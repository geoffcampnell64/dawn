# Space future clips: reference packs and generation breakdowns (11 Dec 2026)

Companion to `docs/future_clips_plan.md` (same FCxx IDs) and `docs/future_refs_earth.md`. **Research only.** Nothing was generated, rendered or edited; `motion/` and `script/` were not touched. Every still still needs Geoff's OK on its reality brief, then still → STOP → video only on his yes for that clip (CLAUDE.md protocol 7).

**How this was researched.** I used web search for facts. From this sandbox, files download only from NASA (images-api, www.nasa.gov, science.nasa.gov, SVS), arXiv and Wikimedia Commons (heavily rate-limited; two files are queued in `refs/future/commons_queue_space.txt` for `tools/source/commons_fetch.sh`). esa.int, jpl.nasa.gov, ntrs.nasa.gov, caltech.edu, jhuapl.edu, astroscale.com, lroc and company sites are blocked, so their material is **cited, not downloaded**. Saved files are in `refs/future/<clip>/`, each folder with a `SOURCES.txt` (title, credit, licence, page). Image, PDF and TIF files there are git-ignored. Downloads are reference data only; nothing in them was executed.

**Licence key.** `ON-SCREEN OK` means public domain (NASA, NASA SVS, JPL images credited "NASA/JPL-Caltech"), CC0, CC BY or CC BY-SA, with a credit in the end card. NASA's media guidelines still apply: no logos, and no implied endorsement. `ASK` means company renders hosted by NASA (e.g. SpaceX), ESA images under the ESA Standard Licence, or press kits; a monetised film needs written clearance. `REF ONLY` means all rights reserved, arXiv-licence figures, or an unknown licence: inspiration only, never in the film.

**Narration times** are Part seconds from the current `vo/P5|P7/lines.json` + `words.json`. P7 times are ~2.5 s later than the plan's (L143 now starts at 125.34 s). Current shot slots come from `motion/src/p5|p7/shots.tsx`.

---

## 0. Summary

### 0.1 Where real imagery can replace generation
| Clip | Words (time) | Real material found | Licence | Verdict |
|---|---|---|---|---|
| FC22 Artemis II | "carried four astronauts around the Moon" (257.2–263.3) | Already real (launch + Orion cam). Better "around the Moon" frames: **Earthset art002e021278**, art002e009289 (limb + tiny Earth), art002e021169 (crescent Moon + crescent Earth) | PD | **Real. No generation.** Optional swap for the Orion clip |
| FC23 base | "NASA plans a permanent base…" (263.8–272.6) | **NASA Moon Base hero render** (`moon-background.png`): south-pole terrain with base lights and a crescent Earth. NASA User's Guide spread (pp. 2–3) | PD (NASA, no other credit shown; confirm) | **Yes for the "NASA plans" beat** (label it "NASA concept"). The "start an industry" beat (273.5–276.3) still needs our generated base |
| FC24 O₂ + iron | 281.9–285.1 | **NASA FSP + ISRU render** (7680×4320, Nov 2026): fission radiators, ISRU box, cables, base. IPEx (bucket drums) test photos | PD | **Yes, a strong option** ("NASA concept"); otherwise generate |
| FC25 mass driver | 285.2–292.1 | NASA Ames 1975 painting AC75-1923 (mass-driver track) | PD | Archival only (painted, with stars). **Generate** |
| FC26 tug + depot | 292.4–297.6 | Real approaches: Cygnus iss071e418230, Dragon iss072e005655 (PD). The SpaceX depot render is ASK | PD / ASK | **Generate** (the real photos are refs or a "today" insert) |
| FC27 debris | 297.7–301.0 | **ADRAS-J photo of the H-IIA upper stage** on Commons, "ADRAS-J Phase I.png", Astroscale, **CC BY-SA 4.0** (per Commons; queued) | ON-SCREEN OK (attribution, SA) | **Yes: 1.5 s real "today: inspection"**, then the generated capture |
| FC28 SBSP | 301.1–305.7 | Caltech SSP concept figure (arXiv 2401.15267, CC BY 4.0, a diagram); NASA OTPS diagrams (PD) | ON-SCREEN OK | No photoreal real image exists. **Generate** |
| FC35 far-side radio | 135.0–143.3 | **Chang'e-4 first far-side panorama** and Yutu-2 photos (CNSA/CLEP, **CC BY 4.0**); **LCRT concept diagram** (NASA/JPL, PD); FARSIDE report art (REF ONLY) | ON-SCREEN OK | Real far-side surface + the LCRT diagram can carry "far side … shielded"; **the telescope itself: generate** (two options, §9) |
| FC36 orbital assembly | 143.4–151.1 | JWST segments (PD), OSAM-1 arm (PD), Dextre (in film) | PD | "Today" inserts only. **Generate** the assembly |
| FC37 interstellar probe | 173.1–178.0 | None (APL art is on a blocked host; REF ONLY) | – | **Generate** |
| FC38 SGL 550 AU | 151.2–168.9 | Hubble ring (in film); NASA SGL diagram (Commons PD, queued) | PD | Keep. Optional generated sailcraft (§11) |

### 0.2 Corrections to `future_clips_plan.md` found while researching
1. **FC25 ref is wrong.** "NASA Ames AC75-1086" is the **torus-colony interior**, not a mass driver (saved as `NOTMASSDRIVER_…`). The mass-driver painting is **ARC-1975-AC75-1923**.
2. **FC23 basis is out of date.** The 2020 "Artemis Base Camp" has been superseded by NASA's **Moon Base** programme (Ignition event 24 Mar 2026; User's Guide Apr/Jul 2026; update 7 Nov 2026). It has 3 phases: Phase 3 (2032+) brings semi-permanent habitats, a **fission surface power station**, pressurised rovers and ~38 t of cargo a year. Gateway is effectively cancelled.
3. **FC27 capture point is wrong.** ADRAS-J2 will grab the H-IIA stage's **payload adapter ring** (top end; ADRAS-J confirmed it intact), not the ring around the engine nozzle.
4. **FC28 context.** ESA SOLARIS was not pursued as planned (ESA lead, Euronews Oct 2025). The near-term demos are JAXA OHISAMA (LEO, 2 m² panel) and Aetherflux (LEO, IR laser, 2026), plus Caltech's 2023 MAPLE (the first power beamed to Earth).
5. **Look A says "crisp atmosphere".** That is wrong in vacuum. Use **Look A-vac** (below) for every Moon/orbit prompt.
6. **Earth at the pole.** From the south pole, Earth is never more than ~7° above the horizon. NASA's own Moon Base renders put it high in the sky (artistic licence); ours must not.
7. **FC35 physics.** The far side **never sees Earth**, and LuSEE-Night observes **at night**. A sunlit far-side frame must have no Earth and no stars. A night frame may show the Milky Way, with the hardware in silhouette.
8. **P7-020 covers two ideas:** the SGL test mission (168.9–172.9) and the interstellar probe (173.1–178.0). Consider splitting it (§10, §11).

### 0.3 Cost (nothing spent)
| Set | Stills (1 take / cap) | Video | Expected | Worst case at caps |
|---|---|---|---|---|
| Batch M (Moon): FC23, FC24, FC25, FC35 | 4 × $0.03 | – | $0.12 | $0.36 |
| Batch O (orbit): FC26, FC27, FC28, FC36, FC37 | 5 × $0.03 | – | $0.15 | $0.45 |
| FC26 docking video (only after Geoff's yes on the still) | – | $0.15 | $0.15 | $0.25 |
| Optional: FC35 second option, FC38 sailcraft, FC24 if the NASA render is not used | 3 × $0.03 | – | $0.09 | $0.27 |
| **All** | | | **≈ $0.51** | **≈ $1.33** |
Each batch is ≤ 5 generations (money rule). Every still costs ≤ $0.10 (Seedream 5.5 edit at $0.03, max 2 retries) and every video ≤ $0.25 (HappyWan $0.13 + finishing $0.02, one Seedance Flash retake). Log each call in `ledger/generations.csv`.

---

## 1. Space physics sheet (checks every space prompt and every result)

| Topic | Fact | Consequence for the frame |
|---|---|---|
| Sun at the lunar south pole | Never more than **~1.5° above or below the horizon** (SVS 4944); it circles the horizon once a lunar day | Light is always horizontal. Shadow length = height ÷ tan(elevation): a 10 m mast at 1.5° casts a **~380 m** shadow; a 4 m habitat casts ~150 m. Crater floors (PSRs) are pure black |
| Earth from the south pole | Hangs near the horizon toward 0° longitude, bobbing within **~±7°** (libration); it can sit below the horizon | Earth is low and small. Its **lit side must face the same direction the sunlight in the frame comes from** |
| Earth's size from the Moon | **1.9°** wide (3.7× the Sun's 0.53°) | With a 40° horizontal FOV (≈ 50 mm full-frame) Earth is **~1/20 of the frame width** (~90 px of 1920). A big Earth needs telephoto compression, so a distant foreground |
| Stars | Invisible in any exposure set for sunlit regolith, hardware or Earth | **"pure black sky, no stars"** for every sunlit frame. Exceptions: the far-side **night** (§8A) and **550 AU** (§11), where the light level is about that of full moonlight |
| Lunar shadows | Hard-edged and black, but with a faint fill from sunlit regolith nearby (Apollo photos) | No soft or blue shadows. No haze; distant hills are as sharp as near ones (no aerial perspective) |
| Lunar dust | Moves on clean ballistic arcs and falls at once. No billowing clouds | No "dust plumes" hanging in the air. Any dust is a code overlay, falling fast |
| Orbit (LEO 400–600 km) | Earth fills the lower frame with a curved limb and a **thin blue-white airglow line**. In 5 s the ground below drifts ~5° (≈1.1°/s at nadir) | In video the Earth drifts visibly while the clouds keep their shape. Spacecraft relative motion is centimetres per second |
| GEO (≈36,000 km) | Earth is a **full disc ~17° wide** | SBSP in GEO shows the whole Earth as a disc, not a limb |
| Cislunar / Earth–Moon L1 | Earth ~2.2°, Moon ~3.4° | From L1 the Moon looks *bigger* than the Earth |
| Thrusters in vacuum | RCS plumes are nearly invisible; main engines show no flame trail | **No flames, no exhaust trails, no sparks, no explosions** |
| Microwave/laser power beams | Invisible | Never a visible "death ray". The beam is drawn in code, as now |
| Mirrors in space | Reflect black sky | Segmented mirrors look **dark**, with highlights only where they reflect lit hardware |
| Lens | Anamorphic flare is "camera", not physics | Keep flares minimal. No blooming sun star-bursts unless the sun is in frame |
| Sound | Silence in vacuum | Edit note: impacts and whooshes are music/design, never diegetic "space noise" |

**Look A-vac** (replaces Look A's modifier for vacuum scenes): `steel blue and graphite palette, hard raking sunlight, pure black sky, airless vacuum clarity with no haze, engineered hardware, sense of immense scale`
**SPINE** (unchanged): `cinematic still, deep blacks, single hard light source, strong shadow shapes, precise symmetrical composition, generous negative space, high dynamic range, fine film grain, 35mm anamorphic, no text, no logos`
**VAC-TAIL** (append to every sunlit space prompt): `, no stars, no atmosphere glow on the Moon, no lens flare, no flames, no people`

**Style crops to send** (from `refs/crops/`, as Seedream style refs, max 2 per shot):
- **SAS6**: lunar terminator light, black space. Use it for every Moon shot.
- **SAS1**: real-looking ISS arrays at the limb, hard sun. Use it for every orbit shot.
- **SAS4**: truss hardware in hard light (iSAT).
- **TCR16**: truss on black (iSAT backplane).
- **Do not send SAS3/SAS5/SAS7** as style refs: their sci-fi pods are copied into the hardware (that is why the current `p5/tug.jpg` looks like an ATV/Dragon).
- Add **one PD content ref** (listed per clip) only for hardware shape.
- Then run `tools/gen/match_look.py` (strength 0.5) against the same crops.

---

## 2. FC22 Artemis II (real, no generation)
**Words:** "In April 2026, Artemis II carried four astronauts around the Moon, the first crewed flight there since 1972." 255.3–263.0 (slots P5-027a launch 255.15–258.65, P5-027b Orion 258.65–263.75). Folder `refs/future/fc22_artemis2/`.

| Source | Licence | Use |
|---|---|---|
| art002e021278 "A Breathtaking Earthset from Orion" (6 Apr 2026) | PD, ON-SCREEN OK | Strongest single "around the Moon" frame (echoes Apollo 8). Option: swap it for the Orion-cam clip at "around the Moon" (259.2) with a slow 2.5D push |
| art002e009289 "A Setting Earth" | PD | Limb fills the frame, tiny Earth: the truest scale reference for FC23 too |
| art002e021169 crescent Moon + crescent Earth | PD | A lesson in phase pairing |
| art002e012216 near side / far side transition | PD | Can also open FC35 ("on the far side of the Moon") |
| Existing: `p5/launch.mp4`, `p5/orion.mp4` (flight day 6) | PD | Keep |
**Decision for Geoff:** keep the Orion clip, or use the Earthset still (2.5D) for 258.65–263.75. Cost $0.

---

## 3. FC23 ★ South-pole base becomes an industry
**Words:** "NASA plans a permanent base near the lunar south pole by 2036, and China aims to finish the first version of its own research station there by 2035." 263.8–272.6 (slot P5-028, LRO map). Then **"In this version those bases start an industry,"** 273.46–276.3 (inside P5-029 wells 273.35–281.85). Folder `refs/future/fc23_southpole_base/`.

### 3.1 Studies and plans
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| NASA Unveils Plan to Establish America's First Moon Base (2 pp) | NASA · Mar 2026 | https://www.nasa.gov/wp-content/uploads/2026/03/building-the-moon-base.pdf (saved) | Phase 1 (–2029): up to 25 missions, MoonFall hopper drones, RHU night-survival demos. Phase 2 (2029–32): solar + RTG power stations, ~60 t over 24 landings. Phase 3 (2032+): semi-permanent habitation modules, **fission surface power station**, pressurised rovers, up to 38 t/yr |
| Moon Base User's Guide: Architecture Resources (16 pp) | NASA · Apr/Jul 2026 | https://www.nasa.gov/wp-content/uploads/2026/04/moon-base-architecture-users-guide.pdf (saved) | Official layout render (pp. 2–3): rigid + inflatable cylindrical habitats on legs, **blue vertical solar masts**, Starship HLS and Blue Moon landers on separate pads, LTVs, a pressurised rover, **cables lying on the regolith**. Lighting: "low-angle sunlight and deep shadowed regions" |
| NASA Moon Base pages | NASA · 2026 | https://www.nasa.gov/moonbase · https://www.nasa.gov/moonbase-environment-visualization/ | Elements: CLPS, IPEx, LTVs, MoonFall, Pressurized Rover, VIPER. Site: Shackleton rim / Connecting Ridge |
| Vertical Solar Array Technology (VSAT) | NASA STMD · 2022–24 | https://www.nasa.gov/technology/nasa-industry-to-mature-vertical-solar-array-technologies-for-lunar-surface/ | Masts deploy **up to ~10 m (32 ft)** and retract (an earlier Langley sizing was 16 m). Astrobotic, Honeybee (Blue Origin) and Lockheed; thermal-vacuum tests in 2024 |
| Earth and Sun from the Moon's South Pole (SVS 4944); South Pole Illumination (SVS 5228, 4770) | NASA SVS | https://svs.gsfc.nasa.gov/4944 · /5228 · /4770 (stills saved) | Sun within 1.5° of the horizon; Earth near 0° longitude, low; Mons Malapert ~85 mi away in the Earth direction |
| Artemis Base Camp concept (superseded) | NASA · 2020 | https://blogs.nasa.gov/artemis/2020/10/28/lunar-living-nasas-artemis-base-camp-concept/ | Foundation habitat for 4 people, LTV, "mobile home" pressurised rover |
| ESA Moon Village habitat (SOM + ESA CDF) | ESA · 2019–21 | https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Moon_habitat_blueprint_at_Venice_Biennale · https://esa.int/ESA_Multimedia/Images/2021/06/Model_of_settlement_at_Shackleton_crater_rim | Semi-inflatable 4-storey shells on the Shackleton rim, > 58 t each. Licence ASK |
| China ILRS basic model (2035) | CNSA | (press renders) | Licence unclear: REF ONLY |

### 3.2 Official renders, diagrams, photos
| File (saved) | What | Licence | On screen? |
|---|---|---|---|
| `nasa_moonbase_hero_moon-background.png` | South-pole terrain at night-side light, base lights, crescent Earth | PD (NASA) | **Yes**, as "NASA concept" for 263.8–272.6 (an alternative to the LRO map); confirm credit |
| `nasa_ug_moonbase_spread_p2-3.jpg` | Official Moon Base layout | PD | Ref only (text overlaid; Earth too high) |
| `nasa_stmd-exteriorlunarbase-2026-0521.png` | STMD base: bucket-drum excavators, VSAT masts, inflatables | PD | Ref (stars visible: wrong) |
| `svs_*` (5 stills) | Truth for sun/Earth/shadow geometry | PD | Ref (SVS clips could be b-roll) |
| `nasa_PIA12077.jpg`, `nasa_GSFC…e002006.jpg` | South-polar topography, LRO oblique | PD | Ref |
| `nasa_LRC-2011-00022.jpg` (X-Hab), `nasa_jsc2026e418559.jpg` (Pegasus LTV) | Real habitat and rover hardware | PD | Ref |

### 3.3 Inspo frames (real photography)
1. `inspo/nasa_as08-14-2383.jpg`: Apollo 8 Earthrise, the true small Earth ~5° above a lunar horizon.
2. `inspo/nasa_as15-85-11437.jpg`: Apollo 15 Hadley, true surface light, black sky, no stars, rover for scale.
3. `fc22_artemis2/nasa_art002e009289.jpg`: Artemis II, terrain detail with a tiny Earth.
4. `fc23_southpole_base/svs_shackleton_earth.0001_print.jpg`: the geometry (telephoto).
5. `inspo/nasa_GSFC_20171208_Archive_e000496.png`: LRO Earthrise, Earth over a rugged horizon.

### 3.4 Generation breakdown (not executed)
**Reality brief (5 lines)**
1. NASA Moon Base, Phase 3 (2032+), on the Shackleton rim / Connecting Ridge at the lunar south pole (NASA User's Guide 2026); China ILRS nearby by 2035.
2. Equipment: white rigid cylindrical habitat modules on legs, half-banked with regolith for shielding; ~10 m vertical solar-array masts on the ridge; landers on cleared pads far from the habitats behind a blast berm; a large-wheeled pressurised rover; surface power cables.
3. People: none in shot (no generated people). Crews work inside or in suits by the rover; the base is mostly run remotely.
4. Only base hardware: no domes, no greenhouses, no glass, no towers with lights, no flags.
5. Sources: NASA Moon Base User's Guide pp. 2–3, NASA STMD 2026 render, SVS 4944/5228, LRO topography.

**Still prompt**
`the first permanent base on the sunlit ridge beside Shackleton crater at the Moon's south pole, seen from two kilometres away: three long white cylindrical habitat modules on short legs, half-banked with grey regolith, a row of six slender vertical solar-array masts about ten metres tall with tall narrow panels facing the sun, white power cables lying across the regolith between them, a tall lander standing on a flat cleared landing pad far behind a low regolith blast berm, a large-wheeled pressurised rover parked by the habitats, the sun exactly on the horizon at the far left so every mast and boulder throws a razor-sharp black shadow hundreds of metres long to the right, the interior of Shackleton crater in total black shadow across the right foreground, its far rim catching a thin line of light, the Earth small and low on the horizon as a half-lit disc lit from the left, about one twentieth of the frame width, low angle wide, hardware tiny against the terrain,` + **Look A-vac** + **SPINE** + **VAC-TAIL** + `, no domes, no greenhouses`
- Refs: crop **SAS6** (light) + content ref `svs_sp_illum_2deg_print.jpg` (PD terrain). Optionally swap in `nasa_moonbase_hero…png` for the horizon line.
- Motion: **2.5D only**: lateral drift with layers (foreground rim, base, far ridge, sky) and code-added faint regolith glints. No video.
- Edit: run 273.35–≈276.4 before the wells chart, captioned "illustration · in this version · after NASA Moon Base (2026)".

**Physics/realism checks:** sun on the horizon (not overhead); shadows parallel and very long; crater interior black; **Earth low (≤ 7° up), small, lit on the same side as the terrain**; no stars, haze or blue tint; habitats not domes; masts vertical; cables lie on the ground (no sag in the air); landers ≥ ~1 km from the habitats.
**Cost:** $0.03 (cap $0.09).

---

## 4. FC24 Oxygen and iron from lunar soil
**Words:** "Machines extract oxygen and iron from the lunar soil," 281.94–285.12 (slot P5-030a, real RASSOR). Folder `refs/future/fc24_lunar_isru/`.

### 4.1 Studies
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| ISRU Pilot Excavator (IPEx) | NASA KSC · 2022–26 | https://www.nasa.gov/ipex/ · TRL5 design: https://ntrs.nasa.gov/citations/20240008162 | 30 kg class, **counter-rotating bucket drums** (hollow cylinders), digs **10,000 kg** of regolith to feed an ISRU pilot plant making **1,000 kg O₂**. A Moon Base element |
| Molten Regolith Electrolysis / GaLORE | NASA KSC · 2020–22 | images.nasa.gov (saved) | Regolith melted at **~1,600 °C**; O₂ at the anode; molten Fe-Si metal at the cathode. A refractory-lined reactor |
| Blue Alchemist | Blue Origin + NASA Tipping Point · 2023–25 | https://www.blueorigin.com/news/blue-alchemist-hits-major-milestone-toward-permanent-sustainable-lunar-infrastructure | MRE at 1,600 °C makes O₂, iron, aluminium, silicon, solar cells and wire. CDR 2025; vacuum demo 2026. REF ONLY |
| ESA oxygen plant (FFC/Metalysis molten-salt) | ESA ESTEC · 2020 | https://www.esa.int/Enabling_Support/Space_Engineering_Technology/ESA_opens_oxygen_plant_making_air_out_of_moondust | Regolith in a basket in **950 °C molten CaCl₂** (stays solid); 96% of O₂ in 50 h; **metal-alloy by-product**. Image "Oxygen and metal from lunar regolith": ESA, ASK |
| Carbothermal Reduction Demo (CaRD) | NASA JSC/Sierra Space · 2024–25 | images.nasa.gov jsc2025e075711 (saved) | Concentrated solar heat plus carbon |
| Fission Surface Power + ISRU (render) | NASA · Nov 2026 | saved `nasa_srd-fsp-isru02b_2026-11.jpg` | **Tall white vertical radiator wings**, ISRU box on legs, a cable snaking to the base ~1 km away |

### 4.2 Renders and photos
| File | Licence | On screen? |
|---|---|---|
| `nasa_srd-fsp-isru02b_2026-11.jpg` | PD (NASA) | **Yes: the best no-cost option** ("NASA concept"); 2.5D push; Earth high (artistic) |
| `nasa_ipex-*.png` renders, `nasa_KSC-20240830-PH-FMX01_0027.jpg` (IPEx testbed) | PD | Ref; the test photo could be "today" |
| MRE/GaLORE lab photos, RASSOR (in film) | PD | "Today" refs |

### 4.3 Inspo
`inspo/nasa_as15-85-11437.jpg` (rover in real light) · `nasa_srd-fsp-isru02b_2026-11.jpg` · `nasa_KSC-20240830-PH-FMX01_0027.jpg` (bucket drums) · `svs_southpole.0002_print.jpg` (shadows).

### 4.4 Generation breakdown (only if Geoff prefers a generated plant over the NASA render)
**Reality brief:**
1. An ISRU pilot plant at the Moon Base (NASA IPEx → ISRU Pilot Plant: 10 t regolith → 1 t O₂); a molten-regolith-electrolysis reactor (Blue Alchemist / NASA MRE).
2. Equipment: a wheeled excavator with counter-rotating bucket drums dumping into a hopper; a sealed box reactor with white radiators; spherical O₂ tanks in MLI; cast metal ingots (Fe-Si) as the by-product; power by cable from masts or a fission unit.
3. Remote-operated; no people.
4. Only these units plus cables: no pipes to nowhere, no glowing open crucibles.
5. Sources: NASA IPEx, NASA FSP+ISRU render (Nov 2026), ESA 2020 plant.

**Still prompt:** `a lunar oxygen-and-iron plant at the Moon's south pole, ground level: in the foreground a low four-wheeled excavator with two counter-rotating bucket drums dusted grey, tipping regolith into the square hopper of a sealed white box-shaped molten-regolith electrolysis reactor about four metres wide, two tall flat white radiator panels standing edge-on beside it, a row of four white insulated spherical oxygen tanks on a steel skid, a short neat stack of dull dark-grey metal ingots on a low pallet, thick white power cables lying across the regolith toward tall vertical solar-array masts in the distance, the sun on the horizon at the left, every object throwing a long black shadow to the right, medium wide at 1.5 metres height,` + Look A-vac + SPINE + VAC-TAIL + `, no glowing lava, no smoke`
- Refs: **SAS6** + content `nasa_srd-fsp-isru02b_2026-11.jpg` (PD).
- Motion: 2.5D, with code dust falling *fast and straight* from the drums.
- **Checks:** no open molten metal; ingots dull, not glowing; drums are hollow cylinders with scoop slots (not tank treads); tank lettering absent; shadows match FC23's sun side.
- **Cost:** $0 with the NASA render; else $0.03 (cap $0.09).

---

## 5. FC25 ★ Lunar mass driver
**Words:** "and electromagnetic launchers throw the material into space without rockets, where it becomes shielding, structure and fuel." 285.15–292.14 (slot P5-030b; code capsules on `RAIL`). Folder `refs/future/fc25_mass_driver/`.

### 5.1 Studies
| Title | Org · year | URL | Facts |
|---|---|---|---|
| Space Settlements: A Design Study (SP-413) | NASA Ames/Stanford · 1975 (pub. 1977) | https://ntrs.nasa.gov/citations/19770014162 | Lunar launcher: maglev **buckets driven by a linear synchronous motor**, **~10 km track at 288 m/s² (~29 g)**, the track shaped to the lunar curve; ~192 MW of the base's 200 MW; **two launchers** so one works through the night |
| Space Resources and Space Settlements (SP-428), mass-driver papers | NASA Ames · 1979 | https://ntrs.nasa.gov/citations/19790024059 · /19790024061 | Track length = f(bucket mass, launch speed, acceleration); buckets decelerate and recirculate, the payload flies on |
| Mass Driver 1 | Kolm & O'Neill, MIT · 1977 | https://en.wikipedia.org/wiki/Mass_Driver_1 | A real bench prototype: a ring-coil guideway; "a lunar mass driver several km long … 600,000 t/yr to L5" |
| Electromagnetic launch of lunar material (Snow & Kolm) | 1993 | https://ntrs.nasa.gov/api/citations/19930007725/downloads/19930007725.pdf | **Capacitor banks dominate** the mass and cost |
| Heppenheimer, lunar mass driver | 1991 | https://ntrs.nasa.gov/api/citations/19910073677/downloads/19910073677.pdf | Track on **piles driven into the regolith**; catcher at L2; 3–4 launches per second |
| Wright, Kuznetsov, Kloesel: lunar EM launch for ISRU | NASA · 2011 | https://ntrs.nasa.gov/api/citations/20110007073/downloads/20110007073.pdf | Modern restatement |
**Arithmetic:** lunar escape speed is 2.38 km/s, and length = v²/2a. At 30 g that is ~10 km (SP-413); at 100 g ~2.9 km; at 1,000 g ~0.3 km. "Several kilometres" is the honest phrase.

### 5.2 Renders
| File | Licence | On screen? |
|---|---|---|
| `nasa_ARC-1975-AC75-1923.jpg`: 1975 study painting, the track running off left past dish mirrors, lander, habitats | PD | Archival option ("the 1975 NASA idea"); painted, with stars |
| `nasa_ARC-1978-AC78-0330-1.jpg`: Guidice, lunar base with a launch streak | PD | Archival |
| Commons "Lunar mass driver.webp" (CC0, Wikideas1) | CC0 | REF ONLY (looks AI-made; not grounded) |

### 5.3 Inspo
`svs_sp_illum_2deg_print.jpg` (raking pole light) · `inspo/nasa_as08-14-2383.jpg` · Apollo 15 Hadley panorama S71-43943 (https://images.nasa.gov/details/S71-43943) · the current `motion/public/p5/massdriver.jpg` composition (one-point, keep).

### 5.4 Generation breakdown
**Reality brief:**
1. An electromagnetic mass driver after NASA SP-413/SP-428 and Kolm–O'Neill's Mass Driver 1, built at the south-pole base to launch packed regolith toward a catcher in space.
2. Equipment: a dead-straight, perfectly level guideway of identical ring-shaped drive coils on piers driven into the regolith (taller where the ground dips); buckets ride inside the coils and decelerate at the end while the payload canister flies on; long capacitor-bank housings; power from solar masts or fission.
3. No people; automated loading.
4. Only the track, coils, piers, capacitor housings, loader/hopper and canisters.
5. Sources: SP-413 ch. 5 and appendix, SP-428, Mass Driver 1 photos, Ames AC75-1923.

**Still prompt:** `a lunar mass driver near the Moon's south pole: a dead-straight electromagnetic launch track several kilometres long running to the vanishing point, a continuous row of identical ring-shaped drive coils about two metres across mounted on steel piers driven into the regolith, the piers growing taller where the ground dips so the track stays perfectly level, a long low row of capacitor-bank housings beside the first kilometre, a loading station with a regolith hopper and small cylindrical payload canisters at the near end, tall vertical solar-array masts along a ridge behind, the sun on the horizon at the left so the coils cast a long comb of black shadows across the grey regolith, wide one-point perspective from two metres above the regolith, track centred,` + Look A-vac + SPINE + VAC-TAIL
- Refs: **SAS6** + content `nasa_ARC-1975-AC75-1923.jpg` (PD, layout only).
- Motion: 2.5D. Keep the code capsules (a real 2.4 km/s payload would be invisible, so a code streak is honest). **Update the `RAIL` pixel coordinates** after regenerating (plan note).
- **Checks:** perfectly straight and level; coils identical and evenly spaced; no flames or rocket; no Earth on the line of fire (leave Earth out to avoid errors); no sci-fi city.
- **Cost:** $0.03 (cap $0.09).

---

## 6. FC26 ★ Reusable tug at a propellant depot (still + 5 s video)
**Words:** "Reusable tugs, refuelled at depots in space, haul cargo from orbit to orbit," 292.42–297.58 (slot P5-031; current `p5/tug.jpg` is wrong: an ATV/Dragon look-alike). Folder `refs/future/fc26_tug_depot/`.

### 6.1 Studies and programmes
| Title | Org · year | URL | Facts |
|---|---|---|---|
| Starship HLS propellant transfer / depot | SpaceX for NASA HLS · 2024–26 | https://images.nasa.gov/details/11%2014%2024%20fuel%20depot (SpaceX render) | Depot = a long Starship (9 m × ~50 m); tankers dock tail-to-tail. The ship-to-ship demo status in late 2026 is **unverified** (conflicting reports): do not claim it in a caption |
| LOXSAT (Eta Space / Rocket Lab, NASA Tipping Point) | 2026 | images.nasa.gov CSN_1518 (saved) | A real cryogenic-fluid-management demo: tank in MLI, small satellite bus |
| NASA cryogenic fluid management | NASA MSFC/GRC | MSFC 2SC tests (images.nasa.gov 2SC-*) | Depots need **sunshields, MLI, radiators**, low boil-off |
| Impulse Space Helios / Mira | Impulse · 2024–26 | https://www.impulsespace.com/updates/impulse-space-unveils-design-specifications-for-helios | Helios: methalox kick stage, **one Deneb engine**, up to ~4–5 t LEO→GEO in < 24 h. Mira: ~300 kg, "dishwasher-sized". REF ONLY |
| Northrop Grumman MEV-1 | 2020 | (press) | A real tug docked to Intelsat 901 in GEO. ASK |
| 1971 Orbital Propellant Depot | NASA MSFC | images.nasa.gov 9902019 (saved) | Archival |

### 6.2 Photos and renders
| File | Licence | On screen? |
|---|---|---|
| `nasa_iss071e418230.jpg` Cygnus approach; `inspo/nasa_iss072e005655.jpg` Dragon approach | PD | **Yes, as "today"**; refs for real approach framing |
| `nasa_HLS_fuel_depot_2024-11.jpg`, `nasa_HLS_orion_transfer_2024-11.jpg` | **ASK** (SpaceX) | Ref only |
| `nasa_CSN_1518.jpg` LOXSAT | PD | Ref (real MLI tank) |

### 6.3 Inspo
`inspo/nasa_S65-63113.jpg` (Gemini 7 from Gemini 6: one hard sun, black space, Earth limb) · `nasa_s66-46124.jpg` (Agena from Gemini 10) · `nasa_iss071e418230.jpg` · `inspo/nasa_iss035e008716.jpg` (limb + airglow).

### 6.4 Generation breakdown
**Reality brief:**
1. Orbital logistics in LEO: a cryogenic propellant depot (NASA CFM / LOXSAT, Starship depot) refuels a reusable transfer stage (Impulse Helios-type, MEV-type) that hauls cargo LEO→GEO/lunar orbit.
2. Equipment: depot = a long cylindrical tank stack in white MLI with a flat sunshield, edge-on radiator panels and a docking port on its axis. Tug = a compact stage with one engine bell, two rectangular solar wings and a docking adapter on its nose, approaching along the depot's axis at centimetres per second.
3. No crew.
4. Only these two craft and Earth.
5. Sources: NASA CFM, LOXSAT photo, Impulse Helios spec, real Cygnus/Dragon approach photos.

**Still prompt:** `in low Earth orbit, a reusable orbital tug approaching a propellant depot along its long axis: the depot a long cylindrical stack of cryogenic tanks wrapped in white multi-layer insulation, a flat sunshield panel on its sunward side, folded radiator panels edge-on to the sun and a round docking port at its near end, the tug a compact stage with a single engine bell at its rear, two rectangular solar wings and a docking adapter on its nose, thirty metres from the port and perfectly aligned with it, hard sunlight from the left, the curved daylit Earth filling the lower third with a thin blue-white line of atmosphere at the limb, medium wide,` + Look A-vac (drop "pure black sky" → keep `black space`) + SPINE + VAC-TAIL
- Refs: **SAS1** + content `nasa_iss071e418230.jpg` (PD, real approach light and hardware texture).
- **Motion prompt (video, only after Geoff's yes on the still):** `the small tug moves very slowly and steadily toward the docking port of the large depot, closing less than a metre, both craft stay rigid and keep their shapes, the Earth below drifts steadily from right to left while its clouds keep their shapes, steady camera, no camera shake, no thruster flames, no sparks, no explosions, subtle natural motion only`
- **Checks:** the tug is not Dragon/ATV/Shuttle-shaped; the engine bell points away from the depot; one sun with consistent shadows; Earth's curvature right for LEO (limb arc, thin atmosphere); **in the video, Earth drifts but clouds don't morph**, panels don't bend, no plumes.
- **Cost:** still $0.03 (cap $0.09) + video $0.15 (cap $0.25).

---

## 7. FC27 ★ Robots clear debris
**Words:** "robots clear away decades of debris from earlier launches," 297.66–301.02 (slot P5-032, code dots). Folder `refs/future/fc27_debris/`.

### 7.1 Missions
| Title | Org · year | URL | Facts |
|---|---|---|---|
| ADRAS-J (inspection) | Astroscale / JAXA CRD2 · 2024 | JAXA press 30 Jul 2024 https://global.jaxa.jp/press/2024/07/20240730-1_e.html | Target: the **H-IIA second stage** (launched 2009), **~11 m × 4 m, ~3 t**, ~600 km. Fixed-point hold at ~50 m (23 May 2024), fly-around 15–16 Jul 2024. **Payload adapter intact = the future grapple point** |
| ADRAS-J2 (capture + deorbit) | Astroscale / JAXA · contract Aug 2024, to Mar 2029 | https://www.space.com/astroscale-contract-adras-space-junk-removal | **Robotic arm** grabs the stage and drags it down to burn up |
| ELSA-d | Astroscale · 2021 | (press, ASK) | Servicer ~175 kg + client ~17 kg; **magnetic docking plate** capture |
| ClearSpace-1 | ESA / ClearSpace · retargeted 2024 | https://www.esa.int/Space_Safety/ClearSpace-1 | Target **PROBA-1** (small box); **four-armed** capture; tumble up to 3°/s; launch now ~2030 (Jul 2026 slides) |
| RemoveDEBRIS | SSTL/Surrey · 2018 | images.nasa.gov iss056e025305 (saved) | Net and harpoon demos |

### 7.2 Photos
| File | Licence | On screen? |
|---|---|---|
| Commons **"ADRAS-J Phase I.png"** (the real in-orbit photo of the H-IIA stage) | **CC BY-SA 4.0** (Astroscale, per Commons) | **Yes**: 1.5 s "today: inspection, 2024". Queued in `commons_queue_space.txt`; verify the file page's licence before use |
| `nasa_iss056e025305.jpg` RemoveDEBRIS | PD | "Today" option |
| `nasa_s125e006948.jpg` Hubble grapple (STS-125) | PD | Inspo/light ref |

### 7.3 Inspo
`nasa_s125e006948.jpg` · `inspo/nasa_S65-63113.jpg` · `nasa_iss056e025305.jpg` · the ADRAS-J photo (when fetched).

### 7.4 Generation breakdown
**Reality brief:**
1. Active debris removal after Astroscale ADRAS-J2 (JAXA CRD2 phase II, ~2027–29): capture of the 2009 H-IIA upper stage at ~600 km.
2. Equipment: a box-shaped servicer with two solar wings extends a single multi-joint robotic arm; the end-effector closes on the stage's **payload adapter ring at its top end**. The stage is a 4 m × 11 m cylinder with an LE-5B engine nozzle at the far end, tumbling slowly.
3. No crew.
4. Only the two objects; debris is sparse (no junk cloud).
5. Sources: ADRAS-J photos 2024 (colour/texture of the stage), JAXA CRD2 press, STS-125 grapple photos.

**Still prompt:** `in orbit above the daylit Earth, a servicing satellite captures a derelict rocket upper stage: the spent stage a four-metre-wide, eleven-metre-long cylinder with weathered sun-faded insulation, an engine nozzle at its far end and a round payload adapter ring at its near end, turning slowly; the servicer a box-shaped spacecraft with two rectangular solar wings, extending one long white robotic arm whose end-effector is closing around the payload adapter ring, hard sunlight from the upper left, the curved Earth below with a thin blue line of atmosphere at the limb, black space above, medium wide,` + Look A-vac + SPINE + VAC-TAIL + `, no debris cloud`
- Refs: **SAS1** + content: the ADRAS-J photo (CC BY-SA; for the colour of the stage) or `nasa_s125e006948.jpg` (PD).
- Motion: **2.5D only** (arms deform in video).
- **Checks:** the grasp point is the **adapter ring, not the nozzle**; the arm has a believable 6–7 joint layout, no hands; stage colour matches the ADRAS-J photo; sparse surroundings; one sun.
- **Cost:** $0.03 (cap $0.09); the real photo $0.

---

## 8. FC28 ★ Space-based solar power demonstration
**Words:** "and by 2040 a demonstration satellite beams solar power to the ground." 301.1–305.74 (slot P5-032; the code beam and receiver ring stay). Folder `refs/future/fc28_sbsp/`.

### 8.1 Studies
| Title | Org · year | URL | Facts |
|---|---|---|---|
| Space-Based Solar Power (OTPS) | NASA · Jan 2024 | https://www.nasa.gov/wp-content/uploads/2024/01/otps-sbsp-report-final-tagged-approved-1-8-24-tagged-v2.pdf (saved) | Two 2 GW GEO designs. **RD1 Innovative Heliostat Swarm**: reflectors focus on a concentrator; 11.5 km² of panels; 6 km ground rectenna. **RD2 Mature Planar Array**: **flat panels, PV facing away from Earth, RF emitters facing Earth**; 19 km²; 5 rectennas of 4 km. More expensive than terrestrial alternatives |
| SSPD-1 / MAPLE | Caltech · 2023–24 | arXiv 2401.15267 (CC BY 4.0, saved) | 6U payload, a 32-element flexible phased array at ~10 GHz; **power beamed to Earth and detected** (2023). Fig. 1: Caltech's concept of **kilometre-scale arrays of identical tiles** (PV + RF in each tile) |
| Caltech SSPP concept | Caltech | (news; blocked) | **60 m × 60 m deployable modules** of thin tiles flying in formation (supports the plan's 60 m figure) |
| JAXA OHISAMA | JAXA / J-spacesystems · 2025–26 | (press) | ~180 kg satellite at ~400–450 km; a **2 m² (70 cm × 2 m) panel** with PV on one face, transmitter on the other; target ~1 kW to the Usuda 64 m dish. Still in progress (IAC 2026) |
| Aetherflux demo | Aetherflux · 2026 | https://techcrunch.com/2025/04/02/space-solar-startup-aetherflux-raises-50m-to-launch-first-space-demo-in-2026 | LEO, Apex bus, **infrared laser**, 10 m ground spot |
| CASSIOPeiA | Space Solar (UK) | (REF ONLY) | Helical PV stack between two ~1.7–2 km reflectors |
| ESA SOLARIS | ESA · 2022–24 | https://www.esa.int/Enabling_Support/Space_Engineering_Technology/SOLARIS | Not pursued as planned (Euronews Oct 2025) |

### 8.2 Diagrams
`otps_fig6-024/025/026.jpg` (NASA PD; ON-SCREEN OK as diagrams) · `sspd1_paper_page-01.jpg` Fig. 1 (CC BY 4.0, credit Caltech). Neither is photoreal.

### 8.3 Inspo
`inspo/nasa_iss035e008716.jpg` (night side, airglow) · crop SAS1 (arrays at the limb) · `motion/public/p7/epic_earth.jpg` (DSCOVR full disc, in film) · `inspo/nasa_S65-63113.jpg`.

### 8.4 Generation breakdown
**Reality brief:**
1. A 2040 SBSP demonstrator after Caltech SSPP (60 m tile modules) and NASA OTPS RD2 (planar array), following MAPLE (2023), OHISAMA and Aetherflux.
2. Equipment: one flat square module ~60 m across of thousands of identical thin tiles, held taut by four diagonal deployable booms from a small central bus; PV faces the Sun, the phased-array transmitter faces Earth.
3. No crew.
4. Only the array and Earth; the beam is invisible (code draws it).
5. Sources: OTPS RD2, Caltech Fig. 1, OHISAMA panel.

**Orbit choice (Geoff):** (a) **high orbit**: Earth as a full half-lit disc below (correct for an operational-style SBSP), or (b) **LEO**: Earth's limb (correct for OHISAMA/Aetherflux-type demos). Recommend (a): it reads instantly as "the whole planet".

**Still prompt (a):** `a space solar power demonstration satellite in high orbit: a flat square array about sixty metres across made of thousands of identical thin square tiles, held taut by four diagonal deployable booms from a small central spacecraft bus, the upper face of dark blue solar cells tilted toward hard sunlight from the upper left, the lower face a fine grid of small transmitter antennas facing the Earth, far below the whole Earth as a disc, half in daylight and half in night with faint city lights along the terminator, black space, wide view from beside and below the array,` + Look A-vac + SPINE + VAC-TAIL + `, no visible beam`
- Refs: **SAS1** + content: `motion/public/p7/epic_earth.jpg` (NASA PD) for the Earth disc.
- Motion: 2.5D; keep the existing code beam and receiver ring.
- **Checks:** tiles tile (square grid, no gaps or overlaps); the PV side faces the sunlight; **no visible beam**; does not look like the ISS; Earth's terminator consistent with the sun direction (sun upper left → Earth lit on its left).
- **Cost:** $0.03 (cap $0.09).

---

## 9. FC35 ★ Far-side radio telescope (Geoff's "the radio one")
**Words:** "On the far side of the Moon, shielded from Earth's radio noise," 135.02–138.62 (P7-016a EpicMoon, real DSCOVR). **"a telescope is set to listen for the era before the first stars formed."** 138.70–143.34 (P7-016b, generated LuSEE-style still). Folder `refs/future/fc35_farside_radio/`.

### 9.1 Studies (with diagrams)
| Title | Org · year | URL | Visual facts |
|---|---|---|---|
| **LuSEE-Night** (Bale et al.) | UC Berkeley / DOE-BNL / NASA CLPS CS-3 · 2023 | https://arxiv.org/abs/2301.10345 (saved; CAD Fig. 1) | **The telescope "set to listen".** A ~1 m × 1 m deck, ~70 cm tall, mounted **on top of a Firefly Blue Ghost lander**. **Four 3 m BeCu "stacer" whips (≈1 cm tubes)** form two crossed ~6 m dipoles on a **motorised carousel**; horizontal + some vertical solar cells; ~40 kg battery; a south-facing radiator that must see dark sky. **Works through the lunar night**, after the lander shuts down, for up to 2 years. Site ~25.5° S, 177.8° W (far side; from a National Academies slide, so verify). Launch slipped to ~2027 (reported) |
| **FARSIDE** Probe Study Final Report (Burns et al.) | NASA Probe study, CU Boulder/JPL · 2019 | https://science.nasa.gov/wp-content/uploads/2023/04/FARSIDE_FinalRpt-2019-Nov8.pdf (saved; cover + figures rendered) | **128 antenna nodes over a 10 km disc**, 8 spokes forming **4 "petals"**. Each node is a 5×5×10 cm box with a **100 m dipole embedded in a ribbon tether** + a 5 m STACER dipole at right angles. Laid by a **tethered rover** (one petal per lunar day). Base station on a **Blue Moon-class lander (~4 m wide, 6 m tall)** with MMRTGs |
| **Lunar Crater Radio Telescope (LCRT)** NIAC Ph I/II (Bandyopadhyay, JPL) | NASA NIAC · 2020–24 | https://ntrs.nasa.gov/citations/20250001334 · https://www.jpl.nasa.gov/news/lunar-crater-radio-telescope-illuminating-the-cosmic-dark-ages | **Wire-mesh parabolic dish inside a far-side crater**, a **receiver suspended at the focus** by cables from the rim, **DuAxel rovers** anchoring wires. Phase I: 1 km dish in a 3–5 km crater. **Phase II: 350 m dish in a 1.3 km crater** |
| **FarView** NIAC Phase II final report (Burns et al.) | NASA NIAC · Jan 2026 | https://arxiv.org/abs/2601.16170 (saved) | **100,000 crossed dipoles over 200 km²**, built on the Moon from regolith-derived aluminium |
| Chang'e-4 / Queqiao / NCLE; Longjiang-2; Hongmeng (DSL) | CNSA · 2019– | Commons (saved) | A real far-side lander (2019) with a low-frequency spectrometer; Hongmeng = a planned lunar-orbit array |
| ROLSES-1 on IM-1 | NASA · 2024 | https://arxiv.org/abs/2503.09842 | The first lunar-surface radio spectrometer (near the south pole); it detected Earth's human-made radio noise, which is the reason for going to the far side |

### 9.2 Diagrams and photos ("I know there are diagrams")
| File | What | Licence | On screen? |
|---|---|---|---|
| `commons_LCRT_Niac2020_bandyopadhyay_PD.jpg` | **LCRT labelled diagram**: crater, 1 km mesh, suspended receiver, DuAxel rovers, Earth-noise shadow schematic | PD (NASA/JPL) | **Yes**: a 2 s diagram beat, or the content ref |
| `commons_LCRT_lift_wire_deployment_PD.png` | LCRT deployment options (top-down / bottom-up / hybrid) | PD | Yes (diagram) |
| `farside_rpt_page-01.jpg` (cover: rover + lander), `-23` (rover), `-28` (lander + base station), `-31/-35` (deployment storyboards) | FARSIDE art | REF ONLY (ask CU/JPL) | No |
| `lusee_paper_page-1/2.jpg` | LuSEE-Night CAD | REF ONLY | No (redraw in code if wanted) |
| `commons_ChangE4_first_farside_panorama_CNSA_ccby4.jpg`, `commons_Yutu2_leaving_ChangE4_CNSA_ccby4.jpg`, `commons_ChangE4_PCAM_CNSA_Gill_ccby2.png` | **Real far-side surface and a real far-side lander** | CC BY 4.0 / CC BY 2.0 | **Yes**: the strongest real "far side" frames |
| `fc22_artemis2/nasa_art002e012216.jpg` | Artemis II view across to the far side | PD | Yes |

### 9.3 Inspo
Chang'e-4 panorama · Yutu-2 leaving Chang'e-4 · Arecibo/FAST photos for the dish-in-a-bowl read (Commons, by licence) · `inspo/nasa_as15-85-11437.jpg` · DSCOVR far side (in film).

### 9.4 Generation breakdown: two options (Geoff picks one; same cost)

**Option A: LuSEE-Night at night (truth today; "set to listen").**
- **Reality brief:**
  1. NASA/DOE LuSEE-Night on Firefly Blue Ghost Mission 2, far side ~25° S, 178° W; it observes the Dark Ages through the lunar night.
  2. Equipment: a 1 m instrument deck with four thin 3 m whip antennas in a cross on a carousel, atop a gold-foil four-legged lander ~2 m tall; solar panels; a radiator facing the dark sky.
  3. No people.
  4. Only the lander and payload.
  5. Sources: Bale et al. 2023 Fig. 1; Chang'e-4 PCAM photo for real far-side lander scale.
- **Still prompt:** `on the far side of the Moon during the lunar night, a small four-legged robotic lander wrapped in gold foil stands on a flat grey plain, on its top deck a square instrument box with four very thin three-metre whip antennas spread in a flat cross, the lander and antennas seen as dark silhouettes against a sky full of stars with the Milky Way arching across it, the ground lit only by faint starlight, no Earth in the sky, no sun, no moonlight, long-exposure astrophotography realism, low angle wide, symmetrical,` + `steel blue and graphite palette, airless vacuum clarity, engineered hardware` + SPINE (minus "single hard light source" → `very low light`) + `, no lens flare, no people`
- Physics: stars **are** correct here (no sunlit surface in frame); **no Earth** (far side); antennas ~1 cm thick, so hair-thin; no glow on the lander except perhaps a tiny status LED (omit).

**Option B: the Lunar Crater Radio Telescope (the future, "in this version"; the cinematic one).**
- **Reality brief:**
  1. The NASA NIAC LCRT (JPL, Phase II): a 350 m wire-mesh reflector in a ~1.3 km far-side crater.
  2. Equipment: a fine metal-wire mesh forming a parabola inside the bowl; a small receiver cabin suspended at the focus by three cables to anchors on the rim; DuAxel rovers anchored at the rim.
  3. No people.
  4. Only the crater, mesh, cables, receiver and rovers.
  5. Sources: JPL/NASA LCRT diagram (PD), NIAC Phase II report.
- **Still prompt:** `on the far side of the Moon, a radio telescope built inside a bowl-shaped crater about one kilometre across: a vast parabolic dish of fine metal wire mesh about three hundred and fifty metres wide hanging inside the crater, so fine it reads as a faint silver grid catching the low sun, a small receiver cabin suspended high above the centre of the mesh by three thin cables strung to anchor points on the crater rim, small two-wheeled rovers anchored at the rim, the sun low on the horizon at the left so the crater's right inner wall is lit and the left wall is in deep black shadow, no Earth in the sky, wide aerial view from three hundred metres above the crater rim,` + Look A-vac + SPINE + VAC-TAIL
- Physics: **no Earth** (far side); no stars (sunlit); the mesh is see-through (regolith visible through it); cables straight (no gravity sag visible at this scale is acceptable; slight catenary is fine); the receiver small relative to the dish.
- Refs (A or B): **SAS6** + content `commons_LCRT_Niac2020_bandyopadhyay_PD.jpg` (B) or `commons_ChangE4_PCAM_CNSA_Gill_ccby2.png` (A, CC BY 2.0: used as a ref only, fine).
- Motion: 2.5D (B: slow push toward the receiver; A: slow push, stars fixed; **no twinkle, no star motion**, since the sky turns only ~0.5°/h).
- **Suggested edit:** 135.0–138.6 real Chang'e-4 panorama or DSCOVR (as now) → 138.7–143.3 the generated telescope. Optionally flash the LCRT diagram for ~1.5 s.
- **Cost:** $0.03 per option (cap $0.09).

---

## 10. FC36 Robots assemble a telescope in orbit
**Words:** "Robots assemble telescopes in orbit large enough to study the air of planets around other stars and look for the chemistry of life." 143.42–151.10 (P7-017a Dextre 143.25–146.55, P7-017b WASP-39b 146.55–151.05). Folder `refs/future/fc36_orbital_assembly/`.

### 10.1 Studies
| Title | Org · year | URL | Facts |
|---|---|---|---|
| **In-Space Assembled Telescope (iSAT) Study Final Report** | NASA ExEP (chartered by P. Hertz) · Jul 2019 | https://science.nasa.gov/astrophysics/programs/exep/technology/in-space-assembly/isat_study/ (report, storyboard and one-pager saved) | Reference: a **20 m filled-aperture, segmented, off-axis UV/vis/NIR telescope**, non-cryogenic, with a coronagraph. **Robotic arms** berth cargo vehicles, unload and place modules. Primary mirror delivered as **"rafts" of 7 hexagonal segments**; a **hexagonal backplane truss**; a **modular sunshade**; assembled in cislunar space, then moved to **Sun–Earth L2** |
| iSAT ConOps storyboard | JPL/Caltech (Mukherjee, Mick, Backus) · 2019 | same page | © all rights reserved: **REF ONLY**. Shows walking arms on a truss, gold sunshade, cylinder cargo carriers |
| Mukherjee et al., IAC-19 | 2019 | same page | Design study |
| Habitable Worlds Observatory | NASA · 2040s | https://science.nasa.gov/astrophysics/programs/habitable-worlds-observatory/ | ~6 m+ segmented; designed for robotic servicing at L2 |
| JWST primary | NASA | images.nasa.gov GSFC…e000440 (saved) | 18 hexagonal segments, 1.32 m flat-to-flat, gold-coated beryllium |
| OSAM-1 | NASA GSFC · 2024 | images.nasa.gov (saved) | A real space-robot arm (white MLI, 7 joints) |

### 10.2 Inspo
`fc36_orbital_assembly/nasa_GSFC_20171208_Archive_e000440.jpg` (JWST segments) · `nasa_GSFC_20241004_OSAM1_064451.jpg` · `fc27_debris/nasa_s125e006948.jpg` (Hubble in orbit) · Dextre (in film) · crop **TCR16** (truss on black).

### 10.3 Generation breakdown
**Reality brief:**
1. Robotic assembly of a 20 m segmented space telescope after NASA iSAT (2019), in cislunar space before its move to Sun–Earth L2; HWO-class science.
2. Equipment: a hexagonal composite backplane truss; hexagonal mirror segments installed as 7-segment rafts; a long white multi-joint robot arm that walks end-over-end on the truss; a cargo carrier berthed; sunshade layers behind.
3. No crew.
4. Only the mirror, truss, arm, cargo carrier and sunshade.
5. Sources: iSAT report and storyboard, JWST segment photos, OSAM-1 arm.

**Still prompt:** `a twenty-metre segmented space telescope being assembled by robots in deep space: a primary mirror of identical hexagonal segments, about two thirds complete with a gap of seven missing segments, mounted on a dark hexagonal composite truss, the finished segments dark like black glass reflecting empty space with thin bright edges, a long white multi-jointed robotic arm anchored to the truss holding a cluster of seven hexagonal segments just above the gap, a cylindrical cargo carrier berthed at the edge of the truss, layers of gold and silver sunshade film behind, hard sunlight from the side, the Moon small and grey in the far distance, black space, wide,` + Look A-vac + SPINE + VAC-TAIL
- Refs: **SAS4** + **TCR16**; content `nasa_GSFC_20171208_Archive_e000440.jpg` (PD, segment geometry).
- Motion: 2.5D with a code glint sweeping the segments. Dextre (real, "today") can stay before it (Geoff's call).
- **Checks:** hexagons, not round or pentagons; **mirrors look dark** (reflect black space); the arm has joints but no hands; it does not copy the JWST sunshield kite shape; Moon small (cislunar), Earth optional and tiny.
- **Cost:** $0.03 (cap $0.09).

---

## 11. FC37 Interstellar probe (and the SGL test mission)
**Words:** "In the simulation, the first test mission sets out in the late 2030s," 168.94–≈172.9, "and before 2040 the first probe designed for interstellar space is on its way." 173.1–177.98 (slot P7-020, 168.75–178.45; current still looks like Cassini/Voyager). L145 "can one day be followed by a probe that goes there" 189.25–195.37 (P7-023 exolimb, keep). Folders `refs/future/fc37_interstellar_probe/`, `fc38_sgl_550au/`.

### 11.1 Studies
| Title | Org · year | URL | Facts |
|---|---|---|---|
| **Interstellar Probe Mission Concept Report** ("Humanity's Journey to Interstellar Space") | JHU/APL for NASA Heliophysics · 13 Dec 2021 | https://interstellarprobe.jhuapl.edu (blocked here; mirror on kiss.caltech.edu, also blocked) | **~860 kg**; SLS-class launch + **Jupiter gravity assist**; **5–10 au/yr** (~7 au/yr baseline); VLISM in 12–24 yr; design life **50 years**, to **1,000 au**; **two Next-Gen RTGs** (> 300 W after 50 yr); **X-band, large fixed dish** (an APL 2021 slide says 5 m; *verify against the MCR*) |
| Brandt et al., "Interstellar Probe: Humanity's exploration of the Galaxy Begins" | Acta Astronautica 199 (2022) 364–373 | https://doi.org/10.1016/j.actaastro.2022.07.011 | Payload, trajectory, ops |
| McNutt et al., "Interstellar probe – Destination: Universe!" | Acta Astronautica 196 (2022) 13–28 | (journal) | Mission overview |
| **SGL Focus mission** NIAC Phase II final report (Turyshev et al.) | NASA NIAC / JPL · 2020 | https://arxiv.org/abs/2002.11871 (saved) | **Smallsats < 100 kg with solar sails** spiral in to a **0.1–0.25 AU perihelion**, then leave at **15–25 AU/yr**; focal line beyond **~548 AU**; a **meter-class telescope + solar coronagraph** points back at the Sun; ~1-year integrations for a megapixel image. Phase III awarded |
| Friedman, Turyshev et al., tech-demo mission | 2021 | https://arxiv.org/abs/2107.11473 (saved) | > 20 AU/yr; a low-cost demo = "the first test mission" |

### 11.2 Inspo
`nasa_PIA22190.jpg` (New Horizons at 44 AU: one hard point sun) · `nasa_ARC-1983-AC83-0351.jpg` (Pioneer 10 looking back at a tiny Sun) · Juno crescent-Jupiter frames (images.nasa.gov "Juno crescent Jupiter", PD) · `nasa_PIA17460.jpg` (heliosphere, for a code overlay) · Voyager "Pale Blue Dot" PIA00452.

### 11.3 Generation breakdown: probe
**Reality brief:**
1. NASA/APL Interstellar Probe (2021 concept), launched in the late 2030s; shown just after its Jupiter gravity assist, on its way out.
2. Equipment: a compact body with a large dish (several metres) pointed back toward the Sun and Earth; two RTGs on short booms; a long magnetometer boom; thin wire antennas.
3. No crew.
4. Only the probe, Jupiter and the Sun.
5. Sources: APL MCR (cited), Brandt 2022, New Horizons as a design cousin.

**Still prompt:** `a deep-space probe leaving the solar system just after passing Jupiter: a compact spacecraft body in gold foil with a large white dish antenna several metres across facing away from us toward a tiny brilliant point of sunlight, two cylindrical radioisotope generators with dark cooling fins on short booms, a long thin magnetometer boom and two hair-thin wire antennas, the probe seen small and rim-lit from behind, its near side in deep shadow, the thin bright crescent of Jupiter large in the background on the sun side, black space, wide,` + Look A-vac + SPINE + `, no flames, no lens flare, no people`
- Refs: **SAS1** (light); content `nasa_PIA22190.jpg` (PD).
- Motion: 2.5D drift (the code Sun stays).
- **Checks:** Jupiter's crescent faces the Sun point; the dish points toward the Sun side (Earth is near the Sun from out there); exactly 2 RTGs; it must not look like Cassini (no big gold cylinder plus probe) or Voyager (no single 3.7 m dish on a decagon bus). Stars: none (Jupiter and probe exposure).
- **Cost:** $0.03 (cap $0.09).

### 11.4 Optional FC38: SGL test mission sailcraft (168.9–172.9)
**Reality brief:**
1. The NIAC SGL Focus mission tech demo (Turyshev/Friedman).
2. A < 100 kg smallsat on a large square solar sail on four booms, diving toward the Sun to ~0.2 AU.
3. No crew.
4. The craft and the Sun only.
5. arXiv 2002.11871 / 2107.11473.

**Prompt:** `a small spacecraft on a huge square silver solar sail held by four thin booms, diving close past the Sun, the sail glowing white-hot silver in intense sunlight, the Sun's limb filling one edge of the frame with a dark-filtered disc, black space, wide,` + Look A-vac + SPINE + `, no flames`.
- **Check:** the sail is flat and taut, the craft tiny. $0.03.
- **Physics note for the existing 550 AU beats:** at 550 AU the Sun is a star-like point (~3.5″) about as bright as the full Moon seen from Earth, so a craft there is **lit like a moonlit landscape and the Milky Way is visible**. That is the one orbit scene where stars belong.

---

## 12. Batches for later (each needs Geoff's OK on its reality brief first)
| Batch | Shots | Count | Expected | Cap |
|---|---|---|---|---|
| M (Moon) | FC23 base, FC25 mass driver, FC35 (A or B), FC24 only if the NASA render is not used | 3–4 | $0.09–0.12 | $0.36 |
| O (orbit) | FC26 tug still, FC27 debris, FC28 SBSP, FC36 assembly, FC37 probe | 5 | $0.15 | $0.45 |
| V | FC26 docking video, after Geoff's yes on the FC26 still | 1 | $0.15 | $0.25 |
| Opt | FC35 other option, FC38 sailcraft | 2 | $0.06 | $0.18 |
Before each batch, show Geoff each still prompt, the exact words with timings (above) and the cost. Free actions first: fetch the Commons queue (`tools/source/commons_fetch.sh refs/future/commons_queue_space.txt`), and decide on the NASA renders for FC23/FC24 and the CC BY Chang'e-4 frames for FC35.

## FC27 addendum: NASA OTPS, "Exploring the Use of a Ground-Based Laser System to Deorbit Small Orbital Debris" (Colvin & Locke, May 2024; supplied by Geoff)
- Risk: ~20,000 tracked debris pieces; up to 100 million untracked; 1–10 cm debris ~20× more likely to strike the ISS than tracked debris.
- OTPS cost-benefit studies (2023, 2024): the two most cost-effective remediation methods use ground- or space-based lasers; laser remediation "may be among the most valuable of all actions considered".
- Reference concept: detect → acquire → hand over → a ground laser (~16 kJ, 10 ns pulses, 3–5 m aperture, sited a few km above sea level) ablates a surface so the debris' orbit drops (from 425 km) and it re-enters sooner; 90% risk reduction with a 5 m aperture.
- Experts: technically feasible; demonstrations possible with existing laser/beam-director tech; gaps: realistic test data, find/fix/handover of cm debris, system modelling.
- Real imagery (NASA, public domain): Goddard's Laser Ranging Facility directing a laser at the Lunar Reconnaissance Orbiter (green beam into the night sky); AFRL Starfire Optical Range telescope (check terms); NIF photo is CC BY-NC-SA (not usable).
- Visual idea for "robots clear away decades of debris": two methods in one beat: a robot servicer grabbing a derelict rocket stage (ADRAS-J real photo) for big objects, and a ground laser beam nudging the small ones down to burn up.
